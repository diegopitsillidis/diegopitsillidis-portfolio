/**
 * Formation generators for the hero particle field.
 *
 * A formation is a Float32Array of RGBA texels, one per particle:
 *   r,g,b = target position in world space (y in [-1, 1], x in [-aspect, aspect], small z)
 *   a     = colour channel: 0 = bone, 1 = ultramarine, 2 = vermilion
 *
 * Every generator is pure and deterministic for a given seed so the same particle
 * keeps the same "identity" across formations (e.g. a bar's particles stay in that bar
 * while the bars are being merge-sorted).
 */

export interface Region {
  /** world-space bounds the formation must fit inside */
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface Formation {
  data: Float32Array;
  label: string;
}

export const COLOR_BONE = 0;
export const COLOR_ACCENT = 1;
export const COLOR_HOT = 2;

/** Small, fast, seedable PRNG (mulberry32). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Per-particle stable random in [0, 1): the same index always yields the same values. */
function hash01(i: number, salt: number): number {
  let h = Math.imul(i ^ (salt * 0x9e3779b1), 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export function scatterFormation(count: number, aspect: number, seed = 1, spread = 1.4): Float32Array {
  const rnd = mulberry32(seed);
  const out = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const angle = rnd() * Math.PI * 2;
    const radius = Math.sqrt(rnd()) * spread;
    out[i * 4] = Math.cos(angle) * radius * aspect;
    out[i * 4 + 1] = Math.sin(angle) * radius;
    out[i * 4 + 2] = (rnd() - 0.5) * 0.6;
    out[i * 4 + 3] = COLOR_BONE;
  }
  return out;
}

/**
 * Point cloud sampled from rasterised text. `points` are pixel centres of filled
 * pixels in a w×h raster; they get mapped into `region` preserving aspect ratio.
 */
export function pointCloudFormation(
  count: number,
  points: Float32Array,
  rasterWidth: number,
  rasterHeight: number,
  region: Region,
  accentShare = 0.05,
): Float32Array {
  const out = new Float32Array(count * 4);
  const pointCount = points.length / 2;
  if (pointCount === 0) return out;

  const regionW = region.maxX - region.minX;
  const regionH = region.maxY - region.minY;
  const scale = Math.min(regionW / rasterWidth, regionH / rasterHeight);
  const offsetX = region.minX + (regionW - rasterWidth * scale) / 2;
  const offsetY = region.maxY - (regionH - rasterHeight * scale) / 2;
  const jitter = scale * 0.9;

  for (let i = 0; i < count; i++) {
    const p = Math.floor(hash01(i, 11) * pointCount);
    const px = points[p * 2] + (hash01(i, 12) - 0.5) * jitter / scale;
    const py = points[p * 2 + 1] + (hash01(i, 13) - 0.5) * jitter / scale;
    out[i * 4] = offsetX + px * scale;
    out[i * 4 + 1] = offsetY - py * scale;
    out[i * 4 + 2] = (hash01(i, 14) - 0.5) * 0.05;
    out[i * 4 + 3] = hash01(i, 15) < accentShare ? COLOR_ACCENT : COLOR_BONE;
  }
  return out;
}

/** Fisher–Yates permutation of 0..n-1. */
export function shuffledValues(n: number, seed: number): number[] {
  const rnd = mulberry32(seed);
  const values = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

/**
 * The array state after each pass of a bottom-up merge sort (widths 1, 2, 4, ...).
 * Returns every snapshot including the initial input; the last snapshot is sorted.
 */
export function bottomUpMergeSortPasses(input: readonly number[]): number[][] {
  const passes: number[][] = [input.slice()];
  let src = input.slice();
  const n = src.length;
  for (let width = 1; width < n; width *= 2) {
    const dst = new Array<number>(n);
    for (let lo = 0; lo < n; lo += 2 * width) {
      const mid = Math.min(lo + width, n);
      const hi = Math.min(lo + 2 * width, n);
      let i = lo;
      let j = mid;
      let k = lo;
      while (i < mid && j < hi) dst[k++] = src[i] <= src[j] ? src[i++] : src[j++];
      while (i < mid) dst[k++] = src[i++];
      while (j < hi) dst[k++] = src[j++];
    }
    src = dst;
    passes.push(src.slice());
  }
  return passes;
}

/**
 * Bars formation. Particle i belongs to a fixed bar *value* (chosen proportionally to
 * bar area so density is even); `order` says at which slot each value currently sits.
 * Morphing between two orders therefore moves whole bars sideways, which is exactly
 * what a sorting pass looks like.
 */
export function barsFormation(
  count: number,
  order: readonly number[],
  region: Region,
  color: (value: number, slot: number) => number,
): Float32Array {
  const bars = order.length;
  const out = new Float32Array(count * 4);
  const slotOf = new Array<number>(bars);
  order.forEach((value, slot) => {
    slotOf[value] = slot;
  });

  const regionW = region.maxX - region.minX;
  const regionH = region.maxY - region.minY;
  const slotW = regionW / bars;
  const barW = slotW * 0.62;
  const heightOf = (value: number) => ((value + 1) / bars) * regionH;

  // cumulative area table so particle → value is proportional to bar height
  const cumulative = new Float64Array(bars);
  let total = 0;
  for (let v = 0; v < bars; v++) {
    total += v + 1;
    cumulative[v] = total;
  }

  for (let i = 0; i < count; i++) {
    const target = hash01(i, 21) * total;
    let lo = 0;
    let hi = bars - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cumulative[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    const value = lo;
    const slot = slotOf[value];
    const x = region.minX + slot * slotW + (slotW - barW) / 2 + hash01(i, 22) * barW;
    const y = region.minY + hash01(i, 23) * heightOf(value);
    out[i * 4] = x;
    out[i * 4 + 1] = y;
    out[i * 4 + 2] = (hash01(i, 24) - 0.5) * 0.04;
    out[i * 4 + 3] = color(value, slot);
  }
  return out;
}

export interface Maze {
  cols: number;
  rows: number;
  /** walls[cell] bit flags: 1 = north, 2 = east, 4 = south, 8 = west */
  walls: Uint8Array;
}

const NORTH = 1;
const EAST = 2;
const SOUTH = 4;
const WEST = 8;

/** Iterative recursive-backtracker (randomised DFS) perfect maze. */
export function generateMaze(cols: number, rows: number, seed: number): Maze {
  const rnd = mulberry32(seed);
  const walls = new Uint8Array(cols * rows).fill(NORTH | EAST | SOUTH | WEST);
  const visited = new Uint8Array(cols * rows);
  const stack: number[] = [0];
  visited[0] = 1;
  const moves: Array<[number, number, number, number]> = [
    [0, -1, NORTH, SOUTH],
    [1, 0, EAST, WEST],
    [0, 1, SOUTH, NORTH],
    [-1, 0, WEST, EAST],
  ];
  while (stack.length > 0) {
    const cell = stack[stack.length - 1];
    const cx = cell % cols;
    const cy = Math.floor(cell / cols);
    const options: Array<[number, number, number]> = [];
    for (const [dx, dy, wall, opposite] of moves) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      const next = ny * cols + nx;
      if (!visited[next]) options.push([next, wall, opposite]);
    }
    if (options.length === 0) {
      stack.pop();
      continue;
    }
    const [next, wall, opposite] = options[Math.floor(rnd() * options.length)];
    walls[cell] &= ~wall;
    walls[next] &= ~opposite;
    visited[next] = 1;
    stack.push(next);
  }
  return { cols, rows, walls };
}

/** BFS shortest path between two cells; returns the cell sequence or [] if unreachable. */
export function solveMaze(maze: Maze, start: number, goal: number): number[] {
  const { cols, rows, walls } = maze;
  const prev = new Int32Array(cols * rows).fill(-1);
  const queue = new Int32Array(cols * rows);
  let head = 0;
  let tail = 0;
  queue[tail++] = start;
  prev[start] = start;
  while (head < tail) {
    const cell = queue[head++];
    if (cell === goal) break;
    const x = cell % cols;
    const y = Math.floor(cell / cols);
    const neighbours: Array<[number, number]> = [
      [NORTH, y > 0 ? cell - cols : -1],
      [EAST, x < cols - 1 ? cell + 1 : -1],
      [SOUTH, y < rows - 1 ? cell + cols : -1],
      [WEST, x > 0 ? cell - 1 : -1],
    ];
    for (const [wall, next] of neighbours) {
      if (next < 0 || walls[cell] & wall || prev[next] !== -1) continue;
      prev[next] = cell;
      queue[tail++] = next;
    }
  }
  if (prev[goal] === -1) return [];
  const path: number[] = [];
  for (let c = goal; c !== start; c = prev[c]) path.push(c);
  path.push(start);
  return path.reverse();
}

interface Segment {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  color: number;
}

function segmentsFormation(count: number, segments: Segment[], pathShare: number, thickness: number): Float32Array {
  const out = new Float32Array(count * 4);
  const wallSegs = segments.filter((s) => s.color !== COLOR_HOT);
  const pathSegs = segments.filter((s) => s.color === COLOR_HOT);
  const pick = (list: Segment[]) => {
    const lengths = list.map((s) => Math.hypot(s.x1 - s.x0, s.y1 - s.y0));
    const cumulative = new Float64Array(list.length);
    let total = 0;
    lengths.forEach((len, k) => {
      total += len;
      cumulative[k] = total;
    });
    return { cumulative, total };
  };
  const walls = pick(wallSegs);
  const path = pick(pathSegs);

  for (let i = 0; i < count; i++) {
    const usePath = pathSegs.length > 0 && hash01(i, 31) < pathShare;
    const list = usePath ? pathSegs : wallSegs;
    const table = usePath ? path : walls;
    if (list.length === 0) continue;
    const t = hash01(i, 32) * table.total;
    let lo = 0;
    let hi = list.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (table.cumulative[mid] < t) lo = mid + 1;
      else hi = mid;
    }
    const s = list[lo];
    const u = hash01(i, 33);
    const dx = s.x1 - s.x0;
    const dy = s.y1 - s.y0;
    const len = Math.hypot(dx, dy) || 1;
    const offset = (hash01(i, 34) - 0.5) * thickness * (usePath ? 1.6 : 1);
    out[i * 4] = s.x0 + dx * u + (-dy / len) * offset;
    out[i * 4 + 1] = s.y0 + dy * u + (dx / len) * offset;
    out[i * 4 + 2] = (hash01(i, 35) - 0.5) * 0.04;
    out[i * 4 + 3] = s.color;
  }
  return out;
}

/** Maze walls plus its BFS solution path drawn in vermilion. */
export function mazeFormation(count: number, region: Region, cellSize: number, seed: number): Formation {
  const regionW = region.maxX - region.minX;
  const regionH = region.maxY - region.minY;
  const cols = Math.max(4, Math.floor(regionW / cellSize));
  const rows = Math.max(3, Math.floor(regionH / cellSize));
  const cs = Math.min(regionW / cols, regionH / rows);
  const ox = region.minX + (regionW - cols * cs) / 2;
  const oy = region.maxY - (regionH - rows * cs) / 2;
  const maze = generateMaze(cols, rows, seed);
  const segments: Segment[] = [];
  const X = (c: number) => ox + c * cs;
  const Y = (r: number) => oy - r * cs;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const w = maze.walls[r * cols + c];
      if (w & NORTH) segments.push({ x0: X(c), y0: Y(r), x1: X(c + 1), y1: Y(r), color: COLOR_BONE });
      if (w & WEST) segments.push({ x0: X(c), y0: Y(r), x1: X(c), y1: Y(r + 1), color: COLOR_BONE });
      if (r === rows - 1 && w & SOUTH) segments.push({ x0: X(c), y0: Y(r + 1), x1: X(c + 1), y1: Y(r + 1), color: COLOR_BONE });
      if (c === cols - 1 && w & EAST) segments.push({ x0: X(c + 1), y0: Y(r), x1: X(c + 1), y1: Y(r + 1), color: COLOR_BONE });
    }
  }

  const path = solveMaze(maze, 0, cols * rows - 1);
  const centre = (cell: number): [number, number] => [X((cell % cols) + 0.5), Y(Math.floor(cell / cols) + 0.5)];
  for (let k = 1; k < path.length; k++) {
    const [x0, y0] = centre(path[k - 1]);
    const [x1, y1] = centre(path[k]);
    segments.push({ x0, y0, x1, y1, color: COLOR_HOT });
  }

  return {
    data: segmentsFormation(count, segments, 0.16, cs * 0.06),
    label: `maze ${cols}×${rows} · randomized DFS · BFS path ${path.length} cells`,
  };
}
