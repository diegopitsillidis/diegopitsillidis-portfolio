import {
  COLOR_ACCENT,
  COLOR_BONE,
  COLOR_HOT,
  Formation,
  Region,
  barsFormation,
  bottomUpMergeSortPasses,
  mazeFormation,
  pointCloudFormation,
  shuffledValues,
} from './formations';

export interface Beat {
  /** seconds to hold this formation before moving on */
  hold: number;
  /** extra turbulence injected when the beat starts */
  turbulence: number;
  build: () => Formation;
}

export interface TextRaster {
  points: Float32Array;
  width: number;
  height: number;
}

/** Rasterise text with the display face and return filled pixel centres. */
export function rasterizeText(lines: string[], fontFamily: string, weight = 760): TextRaster {
  const fontPx = 220;
  const lineHeight = fontPx * 0.92;
  const canvas = document.createElement('canvas');
  const measure = canvas.getContext('2d');
  if (!measure) return { points: new Float32Array(), width: 1, height: 1 };
  measure.font = `${weight} ${fontPx}px ${fontFamily}`;
  const textWidth = Math.max(...lines.map((l) => measure.measureText(l).width));
  const pad = fontPx * 0.08;
  canvas.width = Math.ceil(textWidth + pad * 2);
  canvas.height = Math.ceil(lineHeight * lines.length + pad * 2);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { points: new Float32Array(), width: 1, height: 1 };
  ctx.font = `${weight} ${fontPx}px ${fontFamily}`;
  ctx.letterSpacing = `${-fontPx * 0.03}px`;
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'alphabetic';
  lines.forEach((line, i) => {
    ctx.fillText(line, pad, pad + fontPx * 0.8 + i * lineHeight);
  });
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const step = 2;
  const pts: number[] = [];
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      if (data[(y * width + x) * 4 + 3] > 140) pts.push(x + 0.5, y + 0.5);
    }
  }
  return { points: new Float32Array(pts), width, height };
}

/** Vertical band (world units, y up) left free for the art between the header and the copy. */
export interface Band {
  top: number;
  bottom: number;
}

export function formationRegion(aspect: number, band: Band): Region {
  const height = band.top - band.bottom;
  const padY = height * 0.08;
  const halfW = aspect * (aspect < 0.85 ? 0.88 : 0.86);
  return { minX: -halfW, maxX: halfW, minY: band.bottom + padY, maxY: band.top - padY };
}

/**
 * One cycle of the hero: the name, a real bottom-up merge sort of shuffled bars
 * (one formation per pass), then a randomized-DFS maze with its BFS solution.
 */
export function buildCycle(count: number, aspect: number, band: Band, nameRaster: TextRaster, cycle: number): Beat[] {
  const region = formationRegion(aspect, band);
  const portrait = aspect < 0.85;
  const bars = portrait ? 24 : 48;
  const seed = 7 + cycle * 101;
  const passes = bottomUpMergeSortPasses(shuffledValues(bars, seed));
  const sortRegion = region;

  const beats: Beat[] = [
    {
      hold: 7,
      turbulence: 0.6,
      build: () => ({
        data: pointCloudFormation(count, nameRaster.points, nameRaster.width, nameRaster.height, region),
        label: `text raster → ${count.toLocaleString('en-US')} spring targets`,
      }),
    },
  ];

  passes.forEach((order, pass) => {
    const last = pass === passes.length - 1;
    const width = 2 ** pass;
    beats.push({
      hold: pass === 0 ? 2.4 : last ? 2.6 : 1.15,
      turbulence: pass === 0 ? 0.5 : 0.12,
      build: () => ({
        data: barsFormation(count, order, sortRegion, (_value, slot) => {
          if (last) return COLOR_ACCENT;
          if (pass === 0) return COLOR_BONE;
          return Math.floor(slot / width) % 2 === 0 ? COLOR_ACCENT : COLOR_BONE;
        }),
        label:
          pass === 0
            ? `${bars} values, Fisher–Yates shuffled`
            : `bottom-up merge sort · pass ${pass}/${passes.length - 1} · run width ${Math.min(width, bars)}`,
      }),
    });
  });

  beats.push({
    hold: 6.5,
    turbulence: 0.55,
    build: () => mazeFormation(count, region, Math.max(0.1, (region.maxY - region.minY) / (portrait ? 7 : 6)), seed),
  });

  return beats;
}

export { COLOR_HOT };
