import { createRng } from './rng';

export type Distribution =
  | 'random'
  | 'nearlySorted'
  | 'reversed'
  | 'fewUnique'
  | 'sawtooth'
  | 'organPipe';

export const DISTRIBUTIONS: ReadonlyArray<{
  readonly id: Distribution;
  readonly label: string;
}> = [
  { id: 'random', label: 'Random' },
  { id: 'nearlySorted', label: 'Nearly sorted' },
  { id: 'reversed', label: 'Reversed' },
  { id: 'fewUnique', label: 'Few unique' },
  { id: 'sawtooth', label: 'Sawtooth' },
  { id: 'organPipe', label: 'Organ pipe' },
];

const FEW_UNIQUE_LEVELS = 5;
const SAWTOOTH_TEETH = 4;

function shuffle(values: number[], random: () => number): void {
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const t = values[i];
    values[i] = values[j];
    values[j] = t;
  }
}

/**
 * Generates `n` positive integers (1..n) with the given shape. The same (distribution, n, seed)
 * always yields the same array, so races and benchmarks are reproducible.
 */
export function generateInput(
  distribution: Distribution,
  n: number,
  seed: number,
): number[] {
  const random = createRng(seed);
  const ascending = Array.from({ length: n }, (_, i) => i + 1);
  switch (distribution) {
    case 'random':
      shuffle(ascending, random);
      return ascending;
    case 'nearlySorted': {
      const swaps = Math.max(1, Math.round(n / 20));
      const reach = Math.max(2, Math.round(n / 32));
      for (let s = 0; s < swaps && n > 1; s++) {
        const i = Math.floor(random() * n);
        const j = Math.min(n - 1, i + 1 + Math.floor(random() * reach));
        const t = ascending[i];
        ascending[i] = ascending[j];
        ascending[j] = t;
      }
      return ascending;
    }
    case 'reversed':
      return ascending.reverse();
    case 'fewUnique':
      return ascending.map(() =>
        Math.max(
          1,
          Math.round(
            ((Math.floor(random() * FEW_UNIQUE_LEVELS) + 1) * n) /
              FEW_UNIQUE_LEVELS,
          ),
        ),
      );
    case 'sawtooth': {
      const tooth = Math.max(1, Math.ceil(n / SAWTOOTH_TEETH));
      return ascending.map((_, i) =>
        Math.max(1, Math.round((((i % tooth) + 1) / tooth) * n)),
      );
    }
    case 'organPipe': {
      const half = Math.ceil(n / 2);
      return ascending.map((_, i) => {
        const rank = i < half ? i : n - 1 - i;
        return Math.max(1, Math.round(((rank + 1) / half) * n));
      });
    }
  }
}
