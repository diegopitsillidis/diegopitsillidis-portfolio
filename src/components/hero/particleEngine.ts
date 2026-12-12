import { IS_DEV } from '../../config';

/**
 * GPU particle field (WebGL2).
 *
 * Particle state lives entirely on the GPU in two ping-ponged pairs of RGBA32F textures
 * (position + colour, velocity + per-particle seed). One full-screen pass integrates
 * every particle per frame with multiple render targets; a second pass draws one point
 * per particle, fetching its state by gl_VertexID. The CPU only uploads a new target
 * formation when the choreography moves on.
 */

const QUAD_VS = /* glsl */ `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const SIM_FS = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uPos;
uniform sampler2D uVel;
uniform sampler2D uTarget;
uniform float uTime;
uniform float uDt;
uniform float uNoise;
uniform float uSpring;
uniform float uDamping;
uniform vec3 uPointer;     // xy world position, z strength 0..1
uniform vec2 uPointerVel;  // world units / second
uniform vec3 uImpulse;     // xy world position, z strength
layout(location = 0) out vec4 oPos;
layout(location = 1) out vec4 oVel;

// Divergence-free flow: the curl of an analytic scalar potential.
vec2 flow(vec2 p, float t) {
  float a = 1.7, b = 2.3, k = 3.1, l = 2.6;
  float s1 = sin(p.x * a + t * 0.31), c1 = cos(p.x * a + t * 0.31);
  float s2 = sin(p.y * b - t * 0.23), c2 = cos(p.y * b - t * 0.23);
  float c3 = cos(p.x * k - p.y * l + t * 0.47);
  float s4 = sin(p.y * 4.7 + t * 0.61), c4 = cos(p.y * 4.7 + t * 0.61);
  float c5 = cos(p.x * 5.3 - t * 0.53);
  float dx = a * c1 * c2 + 0.45 * k * c3 + 0.22 * 5.3 * c5 * s4;
  float dy = -b * s1 * s2 - 0.45 * l * c3 + 0.22 * 4.7 * sin(p.x * 5.3 - t * 0.53) * c4;
  return vec2(dy, -dx);
}

void main() {
  ivec2 uv = ivec2(gl_FragCoord.xy);
  vec4 P = texelFetch(uPos, uv, 0);
  vec4 V = texelFetch(uVel, uv, 0);
  vec4 T = texelFetch(uTarget, uv, 0);
  float seed = V.w;
  vec3 p = P.xyz;
  vec3 v = V.xyz;

  vec3 acc = (T.xyz - p) * uSpring * mix(0.55, 1.45, seed);
  acc.xy += flow(p.xy * 1.2 + seed * 0.2, uTime) * uNoise * mix(0.4, 1.6, seed);
  acc.z += sin(uTime * 0.9 + seed * 6.2831) * uNoise * 0.35;

  vec2 d = p.xy - uPointer.xy;
  float r2 = dot(d, d);
  float fall = exp(-r2 / 0.03) * uPointer.z;
  vec2 dir = d * inversesqrt(r2 + 1e-5);
  acc.xy += dir * fall * 7.0 + vec2(-d.y, d.x) * fall * 26.0 + uPointerVel * fall * 7.0;

  vec2 di = p.xy - uImpulse.xy;
  float ri2 = dot(di, di);
  acc.xy += di * inversesqrt(ri2 + 1e-4) * uImpulse.z * exp(-ri2 / 0.12);

  v += acc * uDt;
  v *= pow(uDamping, uDt * 60.0);
  p += v * uDt;

  float colour = mix(P.w, T.w, 1.0 - pow(0.9, uDt * 60.0));
  oPos = vec4(p, colour);
  oVel = vec4(v, seed);
}
`;

const DRAW_VS = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uPos;
uniform sampler2D uVel;
uniform int uTexSize;
uniform float uAspect;
uniform float uPointSize;
uniform vec2 uTilt;
uniform float uAlpha;
out vec4 vColour;

const vec3 BONE = vec3(0.925, 0.906, 0.871);
const vec3 ULTRA = vec3(0.47, 0.53, 1.0);
const vec3 HOT = vec3(1.0, 0.42, 0.3);

void main() {
  ivec2 uv = ivec2(gl_VertexID % uTexSize, gl_VertexID / uTexSize);
  vec4 P = texelFetch(uPos, uv, 0);
  vec4 V = texelFetch(uVel, uv, 0);
  vec3 p = P.xyz;

  float cy = cos(uTilt.x), sy = sin(uTilt.x);
  p = vec3(cy * p.x + sy * p.z, p.y, -sy * p.x + cy * p.z);
  float cx = cos(uTilt.y), sx = sin(uTilt.y);
  p = vec3(p.x, cx * p.y - sx * p.z, sx * p.y + cx * p.z);

  float persp = 2.6 / (2.6 - p.z);
  gl_Position = vec4(p.x * persp / uAspect, p.y * persp, 0.0, 1.0);

  float speed = length(V.xyz);
  gl_PointSize = uPointSize * persp * mix(0.8, 1.35, V.w);

  vec3 base = P.w < 1.0 ? mix(BONE, ULTRA, P.w) : mix(ULTRA, HOT, P.w - 1.0);
  base = mix(base, ULTRA, smoothstep(0.15, 1.1, speed) * 0.75);
  vColour = vec4(base, uAlpha * (0.65 + 0.35 * V.w));
}
`;

const DRAW_FS = /* glsl */ `#version 300 es
precision mediump float;
in vec4 vColour;
out vec4 oColour;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = dot(c, c);
  if (d > 0.25) discard;
  float a = vColour.a * (1.0 - smoothstep(0.12, 0.25, d));
  oColour = vec4(vColour.rgb * a, a);
}
`;

export interface EngineStats {
  fps: number;
  frameMs: number;
  particles: number;
}

export interface EngineOptions {
  texSize: number;
  onStats?: (stats: EngineStats) => void;
}

interface PingPong {
  pos: WebGLTexture;
  vel: WebGLTexture;
  fbo: WebGLFramebuffer;
}

export function isWebGL2Supported(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    const ok = !!gl && !!gl.getExtension('EXT_color_buffer_float');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('createShader failed');
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile error: ${log ?? 'unknown'}`);
  }
  return shader;
}

function link(gl: WebGL2RenderingContext, vs: string, fs: string): WebGLProgram {
  const program = gl.createProgram();
  if (!program) throw new Error('createProgram failed');
  const v = compile(gl, gl.VERTEX_SHADER, vs);
  const f = compile(gl, gl.FRAGMENT_SHADER, fs);
  gl.attachShader(program, v);
  gl.attachShader(program, f);
  gl.bindAttribLocation(program, 0, 'aPos');
  gl.linkProgram(program);
  gl.deleteShader(v);
  gl.deleteShader(f);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Program link error: ${gl.getProgramInfoLog(program) ?? 'unknown'}`);
  }
  return program;
}

function uniforms(gl: WebGL2RenderingContext, program: WebGLProgram, names: string[]) {
  const map: Record<string, WebGLUniformLocation | null> = {};
  for (const name of names) map[name] = gl.getUniformLocation(program, name);
  return map;
}

export class ParticleEngine {
  readonly count: number;
  private readonly gl: WebGL2RenderingContext;
  private readonly size: number;
  private readonly simProgram: WebGLProgram;
  private readonly drawProgram: WebGLProgram;
  private readonly simU: Record<string, WebGLUniformLocation | null>;
  private readonly drawU: Record<string, WebGLUniformLocation | null>;
  private readonly quadVao: WebGLVertexArrayObject;
  private readonly pointsVao: WebGLVertexArrayObject;
  private readonly quadBuffer: WebGLBuffer;
  private readonly target: WebGLTexture;
  private state: [PingPong, PingPong];
  private readonly onStats?: (stats: EngineStats) => void;

  private raf = 0;
  private running = false;
  private lastTime = 0;
  private time = 0;
  private aspect = 1;
  private noise = 0.9;
  private noiseFloor = 0.07;
  private pointer = { x: 0, y: 0, strength: 0, targetStrength: 0, vx: 0, vy: 0 };
  private impulse = { x: 0, y: 0, strength: 0 };
  private tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  private statsAccum = { frames: 0, ms: 0, since: 0 };
  private frameListeners = new Set<(dt: number) => void>();

  constructor(private readonly canvas: HTMLCanvasElement, options: EngineOptions) {
    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: true,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
      // dev only: lets screenshot tooling read the canvas; production keeps the faster default
      preserveDrawingBuffer: IS_DEV,
    });
    if (!gl) throw new Error('WebGL2 unavailable');
    if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('EXT_color_buffer_float unavailable');
    this.gl = gl;
    this.size = options.texSize;
    this.count = this.size * this.size;
    this.onStats = options.onStats;

    this.simProgram = link(gl, QUAD_VS, SIM_FS);
    this.drawProgram = link(gl, DRAW_VS, DRAW_FS);
    this.simU = uniforms(gl, this.simProgram, [
      'uPos', 'uVel', 'uTarget', 'uTime', 'uDt', 'uNoise', 'uSpring', 'uDamping', 'uPointer', 'uPointerVel', 'uImpulse',
    ]);
    this.drawU = uniforms(gl, this.drawProgram, ['uPos', 'uVel', 'uTexSize', 'uAspect', 'uPointSize', 'uTilt', 'uAlpha']);

    const quadVao = gl.createVertexArray();
    const quadBuffer = gl.createBuffer();
    const pointsVao = gl.createVertexArray();
    if (!quadVao || !quadBuffer || !pointsVao) throw new Error('GL allocation failed');
    this.quadVao = quadVao;
    this.quadBuffer = quadBuffer;
    this.pointsVao = pointsVao;
    gl.bindVertexArray(quadVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    this.target = this.createTexture(null);
    this.state = [this.createPingPong(), this.createPingPong()];
  }

  /** Initial positions (and colours); velocities are zeroed and seeded. */
  seed(positions: Float32Array): void {
    const gl = this.gl;
    const vel = new Float32Array(this.count * 4);
    for (let i = 0; i < this.count; i++) vel[i * 4 + 3] = Math.random();
    for (const pp of this.state) {
      this.upload(pp.pos, positions);
      this.upload(pp.vel, vel);
    }
    this.upload(this.target, positions);
    gl.bindTexture(gl.TEXTURE_2D, null);
  }

  setFormation(data: Float32Array, turbulence = 0.55): void {
    this.upload(this.target, data);
    this.noise = Math.max(this.noise, turbulence);
  }

  resize(width: number, height: number, dpr: number): void {
    const w = Math.max(1, Math.round(width * dpr));
    const h = Math.max(1, Math.round(height * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.aspect = width / Math.max(1, height);
  }

  getAspect(): number {
    return this.aspect;
  }

  /** Pointer in CSS pixels relative to the canvas. */
  setPointer(x: number, y: number, width: number, height: number): void {
    const wx = ((x / width) * 2 - 1) * this.aspect;
    const wy = -((y / height) * 2 - 1);
    this.pointer.x = wx;
    this.pointer.y = wy;
    this.pointer.targetStrength = 1;
    this.tilt.tx = ((x / width) - 0.5) * 0.32;
    this.tilt.ty = ((y / height) - 0.5) * 0.22;
  }

  pointerVelocity(vx: number, vy: number, width: number, height: number): void {
    this.pointer.vx = (vx / width) * 2 * this.aspect;
    this.pointer.vy = -(vy / height) * 2;
  }

  releasePointer(): void {
    this.pointer.targetStrength = 0;
    this.tilt.tx = 0;
    this.tilt.ty = 0;
  }

  burst(x: number, y: number, width: number, height: number): void {
    this.impulse.x = ((x / width) * 2 - 1) * this.aspect;
    this.impulse.y = -((y / height) * 2 - 1);
    this.impulse.strength = 38;
    this.noise = Math.max(this.noise, 0.35);
  }

  onFrame(listener: (dt: number) => void): () => void {
    this.frameListeners.add(listener);
    return () => this.frameListeners.delete(listener);
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.statsAccum = { frames: 0, ms: 0, since: this.lastTime };
    this.raf = requestAnimationFrame(this.loop);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  /** Advance the simulation without animation (used for reduced motion / settling). */
  settle(steps: number): void {
    this.noise = 0;
    this.noiseFloor = 0;
    for (let i = 0; i < steps; i++) this.step(1 / 60);
    this.draw();
  }

  dispose(): void {
    this.stop();
    const gl = this.gl;
    for (const pp of this.state) {
      gl.deleteTexture(pp.pos);
      gl.deleteTexture(pp.vel);
      gl.deleteFramebuffer(pp.fbo);
    }
    gl.deleteTexture(this.target);
    gl.deleteProgram(this.simProgram);
    gl.deleteProgram(this.drawProgram);
    gl.deleteVertexArray(this.quadVao);
    gl.deleteVertexArray(this.pointsVao);
    gl.deleteBuffer(this.quadBuffer);
    this.frameListeners.clear();
  }

  private loop = (now: number) => {
    if (!this.running) return;
    const frameStart = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    for (const listener of this.frameListeners) listener(dt);
    this.step(dt);
    this.draw();
    this.reportStats(now, performance.now() - frameStart);
    this.raf = requestAnimationFrame(this.loop);
  };

  private reportStats(now: number, cpuMs: number): void {
    const s = this.statsAccum;
    s.frames += 1;
    s.ms += cpuMs;
    if (now - s.since >= 500) {
      this.onStats?.({
        fps: (s.frames * 1000) / (now - s.since),
        frameMs: s.ms / s.frames,
        particles: this.count,
      });
      this.statsAccum = { frames: 0, ms: 0, since: now };
    }
  }

  private step(dt: number): void {
    const gl = this.gl;
    this.time += dt;
    // ease turbulence back to its floor, pointer strength towards its target
    this.noise += (this.noiseFloor - this.noise) * (1 - Math.pow(0.975, dt * 60));
    this.pointer.strength += (this.pointer.targetStrength - this.pointer.strength) * (1 - Math.pow(0.85, dt * 60));
    this.pointer.vx *= Math.pow(0.85, dt * 60);
    this.pointer.vy *= Math.pow(0.85, dt * 60);
    this.impulse.strength *= Math.pow(0.8, dt * 60);
    this.tilt.x += (this.tilt.tx - this.tilt.x) * (1 - Math.pow(0.95, dt * 60));
    this.tilt.y += (this.tilt.ty - this.tilt.y) * (1 - Math.pow(0.95, dt * 60));

    const [read, write] = this.state;
    gl.useProgram(this.simProgram);
    gl.bindFramebuffer(gl.FRAMEBUFFER, write.fbo);
    gl.viewport(0, 0, this.size, this.size);
    gl.disable(gl.BLEND);
    this.bindTex(0, read.pos, this.simU.uPos);
    this.bindTex(1, read.vel, this.simU.uVel);
    this.bindTex(2, this.target, this.simU.uTarget);
    gl.uniform1f(this.simU.uTime, this.time);
    gl.uniform1f(this.simU.uDt, dt);
    gl.uniform1f(this.simU.uNoise, this.noise);
    gl.uniform1f(this.simU.uSpring, 16);
    gl.uniform1f(this.simU.uDamping, 0.885);
    gl.uniform3f(this.simU.uPointer, this.pointer.x, this.pointer.y, this.pointer.strength);
    gl.uniform2f(this.simU.uPointerVel, this.pointer.vx, this.pointer.vy);
    gl.uniform3f(this.simU.uImpulse, this.impulse.x, this.impulse.y, this.impulse.strength);
    gl.bindVertexArray(this.quadVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.state = [write, read];
  }

  private draw(): void {
    const gl = this.gl;
    const current = this.state[0];
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.blendEquation(gl.FUNC_ADD);
    gl.useProgram(this.drawProgram);
    this.bindTex(0, current.pos, this.drawU.uPos);
    this.bindTex(1, current.vel, this.drawU.uVel);
    gl.uniform1i(this.drawU.uTexSize, this.size);
    gl.uniform1f(this.drawU.uAspect, this.aspect);
    const dpr = this.canvas.width / Math.max(1, this.canvas.clientWidth || this.canvas.width);
    // keep visual density similar across particle counts and screen sizes
    const density = Math.sqrt(262144 / this.count);
    gl.uniform1f(this.drawU.uPointSize, Math.max(1, 1.35 * dpr * density));
    gl.uniform2f(this.drawU.uTilt, this.tilt.x, this.tilt.y);
    gl.uniform1f(this.drawU.uAlpha, Math.min(0.9, 0.42 * density));
    gl.bindVertexArray(this.pointsVao);
    gl.drawArrays(gl.POINTS, 0, this.count);
    gl.bindVertexArray(null);
  }

  private bindTex(unit: number, tex: WebGLTexture, loc: WebGLUniformLocation | null): void {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(loc, unit);
  }

  private createTexture(data: Float32Array | null): WebGLTexture {
    const gl = this.gl;
    const tex = gl.createTexture();
    if (!tex) throw new Error('createTexture failed');
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, this.size, this.size);
    if (data) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.size, this.size, gl.RGBA, gl.FLOAT, data);
    return tex;
  }

  private createPingPong(): PingPong {
    const gl = this.gl;
    const pos = this.createTexture(null);
    const vel = this.createTexture(null);
    const fbo = gl.createFramebuffer();
    if (!fbo) throw new Error('createFramebuffer failed');
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, pos, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, vel, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error('Float framebuffer incomplete');
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { pos, vel, fbo };
  }

  private upload(tex: WebGLTexture, data: Float32Array): void {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.size, this.size, gl.RGBA, gl.FLOAT, data);
  }
}
