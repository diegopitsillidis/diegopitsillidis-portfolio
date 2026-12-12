import { BENCH_SIZES } from '../../algorithms/sorting/bench/protocol';
import {
  DISTRIBUTIONS,
  type Distribution,
} from '../../algorithms/sorting/input';
import { ALGORITHMS } from '../../algorithms/sorting/registry';
import type { AlgorithmId } from '../../algorithms/sorting/types';
import {
  DEFAULT_SETTINGS,
  MAX_SIZE,
  MIN_SIZE,
  type VisSettings,
} from './settings';

export type Mode = 'single' | 'race' | 'benchmark';

/** Everything a shared link restores. Selections live here so a link reproduces the exact view. */
export interface ShareState {
  readonly mode: Mode;
  readonly settings: VisSettings;
  readonly single: AlgorithmId;
  readonly race: readonly AlgorithmId[];
  readonly bench: readonly AlgorithmId[];
  readonly benchN: number;
}

export const MAX_RACERS = 6;

export const DEFAULT_SHARE_STATE: ShareState = {
  mode: 'single',
  settings: DEFAULT_SETTINGS,
  single: 'quickHoare',
  race: ['bubble', 'insertion', 'shell', 'mergeTopDown', 'quickHoare'],
  bench: [
    'insertion',
    'shell',
    'heap',
    'mergeTopDown',
    'quickHoare',
    'tim',
    'radixLsd',
  ],
  benchN: 10_000,
};

const MODES: readonly Mode[] = ['single', 'race', 'benchmark'];
const IDS = new Set<string>(ALGORITHMS.map((a) => a.id));
const DIST_IDS = new Set<string>(DISTRIBUTIONS.map((d) => d.id));

const isId = (value: string): value is AlgorithmId => IDS.has(value);

function ids(raw: string | null, max: number): AlgorithmId[] | null {
  if (!raw) return null;
  const list = [
    ...new Set(
      raw
        .split(',')
        .map((s) => s.trim())
        .filter(isId),
    ),
  ].slice(0, max);
  return list.length > 0 ? list : null;
}

function int(raw: string | null): number | null {
  if (raw === null || !/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) ? n : null;
}

/** Reads a query string such as `?sv=race&algos=bubble,heap&n=128`. Invalid values fall back to defaults. */
export function parseShareState(search: string): ShareState {
  const p = new URLSearchParams(search);
  const d = DEFAULT_SHARE_STATE;
  const modeRaw = p.get('sv');
  const mode = MODES.includes(modeRaw as Mode) ? (modeRaw as Mode) : d.mode;

  const size = int(p.get('n'));
  const seed = int(p.get('seed'));
  const speedRaw = Number(p.get('speed'));
  const distRaw = p.get('dist');
  const settings: VisSettings = {
    distribution:
      distRaw && DIST_IDS.has(distRaw)
        ? (distRaw as Distribution)
        : d.settings.distribution,
    size:
      size !== null && size >= MIN_SIZE && size <= MAX_SIZE
        ? size
        : d.settings.size,
    seed: seed ?? d.settings.seed,
    speed:
      p.has('speed') &&
      Number.isFinite(speedRaw) &&
      speedRaw >= 0 &&
      speedRaw <= 1
        ? speedRaw
        : d.settings.speed,
  };

  const algo = p.get('algo');
  const benchN = int(p.get('bn'));
  return {
    mode,
    settings,
    single: algo && isId(algo) ? algo : d.single,
    race: ids(p.get('algos'), MAX_RACERS) ?? d.race,
    bench: ids(p.get('bench'), ALGORITHMS.length) ?? d.bench,
    benchN:
      benchN !== null && (BENCH_SIZES as readonly number[]).includes(benchN)
        ? benchN
        : d.benchN,
  };
}

/** Builds the query string for the current view. Only values that differ from the defaults are written. */
export function serializeShareState(state: ShareState): string {
  const d = DEFAULT_SHARE_STATE;
  const p = new URLSearchParams();
  p.set('sv', state.mode);
  const s = state.settings;
  if (state.mode !== 'benchmark') {
    if (s.size !== d.settings.size) p.set('n', String(s.size));
    if (s.speed !== d.settings.speed)
      p.set('speed', String(Math.round(s.speed * 1000) / 1000));
  }
  if (s.distribution !== d.settings.distribution) p.set('dist', s.distribution);
  if (s.seed !== d.settings.seed) p.set('seed', String(s.seed));
  if (state.mode === 'single') p.set('algo', state.single);
  if (state.mode === 'race') p.set('algos', state.race.join(','));
  if (state.mode === 'benchmark') {
    p.set('bench', state.bench.join(','));
    if (state.benchN !== d.benchN) p.set('bn', String(state.benchN));
  }
  return `?${p.toString().replace(/%2C/g, ',')}`;
}
