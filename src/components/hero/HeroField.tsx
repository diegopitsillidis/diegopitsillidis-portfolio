import { useEffect, useRef, useState } from 'react';
import { ParticleEngine, isWebGL2Supported, type EngineStats } from './particleEngine';
import { buildCycle, rasterizeText, type Band, type Beat, type TextRaster } from './choreography';
import { scatterFormation } from './formations';
import { IS_DEV } from '../../config';

const DISPLAY_FONT = '"Mona Sans Variable", "Mona Sans", system-ui, sans-serif';

interface HudState {
  label: string;
  stats: EngineStats | null;
}

function pickTexSize(width: number): number {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const lowPower = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) < 4;
  if (width < 720 || lowPower) return 256; // 65,536 particles
  return 512; // 262,144 particles
}

function nameLines(aspect: number): string[] {
  return aspect < 0.85 ? ['Diego', 'Pitsillidis'] : ['Diego Pitsillidis'];
}

interface Props {
  /** element that receives pointer interaction (the whole hero, so copy stays clickable) */
  interactionRef: React.RefObject<HTMLElement | null>;
}

/**
 * Real-time GPU particle field. Purely decorative (aria-hidden): the hero's copy is real
 * HTML laid over it, so content, LCP and accessibility never depend on WebGL.
 */
export default function HeroField({ interactionRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hud, setHud] = useState<HudState>({ label: '', stats: null });
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = interactionRef.current;
    if (!canvas || !host) return;
    if (!isWebGL2Supported()) {
      setSupported(false);
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rect = canvas.getBoundingClientRect();
    let engine: ParticleEngine;
    try {
      engine = new ParticleEngine(canvas, {
        texSize: pickTexSize(rect.width),
        onStats: (stats) => setHud((h) => ({ ...h, stats })),
      });
    } catch {
      setSupported(false);
      return;
    }

    let disposed = false;
    let raster: TextRaster | null = null;
    let beats: Beat[] = [];
    let beatIndex = 0;
    let beatClock = 0;
    let cycle = 0;
    let visible = true;

    const size = () => {
      const r = canvas.getBoundingClientRect();
      return { width: r.width, height: r.height };
    };

    /** Free vertical band for the art: below the fixed header, above the hero copy. */
    const band = (): Band => {
      const r = canvas.getBoundingClientRect();
      const toWorld = (px: number) => -((px / r.height) * 2 - 1);
      const header = document.querySelector('.site-header__bar')?.getBoundingClientRect();
      const copy = host.querySelector('.hero__copy')?.getBoundingClientRect();
      // The header is fixed, so compare it with the hero's document position, not its viewport
      // position: after a refresh while scrolled down the hero's top is far above the viewport.
      const heroDocTop = r.top + window.scrollY;
      const topPx = header ? Math.min(r.height * 0.3, Math.max(0, header.bottom - heroDocTop)) : r.height * 0.08;
      const bottomPx = copy ? Math.min(r.height, copy.top - r.top) : r.height * 0.6;
      return { top: toWorld(topPx), bottom: toWorld(Math.max(bottomPx, topPx + 120)) };
    };
    const cycleFor = (n: number) => buildCycle(engine.count, engine.getAspect(), band(), raster as TextRaster, n);

    const applySize = () => {
      const { width, height } = size();
      engine.resize(width, height, Math.min(window.devicePixelRatio || 1, 2));
    };

    const showBeat = (index: number) => {
      const beat = beats[index];
      if (!beat) return;
      const formation = beat.build();
      engine.setFormation(formation.data, beat.turbulence);
      setHud((h) => ({ ...h, label: formation.label }));
    };

    const rebuild = (keepBeat: boolean) => {
      if (!raster) return;
      raster = rasterizeText(nameLines(engine.getAspect()), DISPLAY_FONT);
      beats = cycleFor(cycle);
      if (!keepBeat) {
        beatIndex = 0;
        beatClock = 0;
      }
      showBeat(Math.min(beatIndex, beats.length - 1));
    };

    applySize();
    // start as a tight core so the first frames never wash over the copy
    engine.seed(scatterFormation(engine.count, 1, 1, 0.06));

    const unsubscribeFrame = engine.onFrame((dt) => {
      if (beats.length === 0) return;
      beatClock += dt;
      if (beatClock >= beats[beatIndex].hold) {
        beatClock = 0;
        beatIndex += 1;
        if (beatIndex >= beats.length) {
          cycle += 1;
          beatIndex = 0;
          beats = cycleFor(cycle);
        }
        showBeat(beatIndex);
      }
    });

    // never let a slow font hold the intro: fall back to whatever face is ready after 1.2s
    const fontsReady = Promise.race([
      document.fonts?.load ? document.fonts.load(`760 100px ${DISPLAY_FONT}`).catch(() => undefined) : undefined,
      new Promise((resolve) => window.setTimeout(resolve, 1200)),
    ]);

    void fontsReady.then(() => {
      if (disposed) return;
      raster = rasterizeText(nameLines(engine.getAspect()), DISPLAY_FONT);
      beats = cycleFor(cycle);
      if (IS_DEV) {
        // dev-only: ?beat=N jumps straight to a formation for inspection
        const requested = Number(new URLSearchParams(window.location.search).get('beat'));
        if (Number.isInteger(requested) && requested > 0) beatIndex = Math.min(requested, beats.length - 1);
      }
      if (reducedMotion) {
        const first = beats[0].build();
        engine.seed(first.data);
        engine.settle(1);
        setHud({ label: first.label, stats: null });
        return;
      }
      showBeat(beatIndex);
      // only run while the hero is on screen (the page may have loaded scrolled down)
      syncRunning();
    });

    // interaction --------------------------------------------------------
    let lastMove = { x: 0, y: 0, t: 0 };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      engine.setPointer(x, y, r.width, r.height);
      const now = performance.now();
      const dt = Math.max(8, now - lastMove.t) / 1000;
      if (lastMove.t) engine.pointerVelocity((x - lastMove.x) / dt, (y - lastMove.y) / dt, r.width, r.height);
      lastMove = { x, y, t: now };
    };
    const onLeave = () => {
      engine.releasePointer();
      lastMove.t = 0;
    };
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('a, button, input, textarea, select')) return;
      const r = canvas.getBoundingClientRect();
      engine.burst(e.clientX - r.left, e.clientY - r.top, r.width, r.height);
    };
    if (!reducedMotion) {
      host.addEventListener('pointermove', onMove);
      host.addEventListener('pointerleave', onLeave);
      host.addEventListener('pointerdown', onDown);
    }

    // lifecycle -----------------------------------------------------------
    let resizeTimer = 0;
    const resizeObserver = new ResizeObserver(() => {
      applySize();
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => rebuild(true), 160);
    });
    resizeObserver.observe(canvas);

    const syncRunning = () => {
      if (reducedMotion || !raster) return;
      if (visible && document.visibilityState === 'visible') engine.start();
      else engine.stop();
    };
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncRunning();
    });
    intersection.observe(canvas);
    document.addEventListener('visibilitychange', syncRunning);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      engine.stop();
      setSupported(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    return () => {
      disposed = true;
      window.clearTimeout(resizeTimer);
      unsubscribeFrame();
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', syncRunning);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      host.removeEventListener('pointerdown', onDown);
      engine.dispose();
    };
  }, [interactionRef]);

  return (
    <>
      <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" data-supported={supported} />
      {supported && (
        <div className="hero-hud" aria-hidden="true">
          <span className="hero-hud__row">
            <span className="hero-hud__key">sim</span>
            <span>
              {hud.stats
                ? `${hud.stats.particles.toLocaleString('en-US')} particles · WebGL2`
                : 'WebGL2 · GPGPU · RGBA32F ping-pong'}
            </span>
          </span>
          <span className="hero-hud__row">
            <span className="hero-hud__key">now</span>
            <span className="hero-hud__label">{hud.label}</span>
          </span>
        </div>
      )}
    </>
  );
}
