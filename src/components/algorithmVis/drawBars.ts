import {
  MARK_COMPARE,
  type SortRunner,
} from '../../algorithms/sorting/engine/runner';

export interface BarPalette {
  readonly bar: string;
  readonly compare: string;
  readonly write: string;
  readonly pivot: string;
  readonly sorted: string;
}

/** Fallbacks match the site tokens; used when a variable is missing (e.g. in tests). */
const FALLBACK: BarPalette = {
  bar: '#0E0F12',
  compare: '#2F3FE0',
  write: '#E0442A',
  pivot: '#C98A00',
  sorted: '#127A5C',
};

/** Reads the palette from the site's CSS custom properties, so colours have one source of truth. */
export function readPalette(element: Element): BarPalette {
  const style = getComputedStyle(element);
  const read = (name: string, fallback: string) =>
    style.getPropertyValue(name).trim() || fallback;
  return {
    bar: read('--ink', FALLBACK.bar),
    compare: read('--accent', FALLBACK.compare),
    write: read('--hot', FALLBACK.write),
    pivot: read('--pivot', FALLBACK.pivot),
    sorted: read('--ok', FALLBACK.sorted),
  };
}

const BAR = 0;
const SORTED = 1;
const COMPARE = 2;
const WRITE = 3;
const PIVOT = 4;

/**
 * Draws the runner's values as bars filling a canvas of `width` x `height` device pixels.
 * Bars are grouped by colour so each fillStyle is set once per frame.
 */
export function drawBars(
  ctx: CanvasRenderingContext2D,
  runner: SortRunner,
  palette: BarPalette,
  width: number,
  height: number,
  pixelRatio: number,
  states: Uint8Array,
): void {
  ctx.clearRect(0, 0, width, height);
  const n = runner.size;
  if (n === 0 || width === 0) return;
  for (let i = 0; i < n; i++) states[i] = runner.sorted[i] === 1 ? SORTED : BAR;
  runner.forEachRecent((kind, i, j) => {
    const state = kind === MARK_COMPARE ? COMPARE : WRITE;
    if (i >= 0 && i < n) states[i] = state;
    if (j >= 0 && j < n) states[j] = state;
  });
  if (runner.pivot >= 0 && runner.pivot < n) states[runner.pivot] = PIVOT;

  const slot = width / n;
  const gap = slot >= 4 * pixelRatio ? Math.max(1, Math.round(pixelRatio)) : 0;
  const topPad = Math.round(4 * pixelRatio);
  const usable = height - topPad;
  const colors = [
    palette.bar,
    palette.sorted,
    palette.compare,
    palette.write,
    palette.pivot,
  ];
  for (let state = 0; state < colors.length; state++) {
    ctx.fillStyle = colors[state];
    for (let i = 0; i < n; i++) {
      if (states[i] !== state) continue;
      const x = Math.round(i * slot);
      const w = Math.max(1, Math.round((i + 1) * slot) - x - gap);
      const h = Math.max(
        1,
        Math.round((runner.values[i] / runner.maxValue) * usable),
      );
      ctx.fillRect(x, height - h, w, h);
    }
  }
}
