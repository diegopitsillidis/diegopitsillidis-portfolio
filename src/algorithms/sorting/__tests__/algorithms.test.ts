import { runAlgorithm } from '../driver';
import { DISTRIBUTIONS, generateInput } from '../input';
import { SortArray } from '../instrumented';
import { ALGORITHMS, getAlgorithm, type AlgorithmInfo } from '../registry';
import { createRng } from '../rng';
import type { OpCounters, SortOp } from '../types';

interface Tagged {
  readonly key: number;
  readonly order: number;
}

const byNumber = (n: number) => n;
const OP_LIMIT = 3_000_000;

/** Largest n each algorithm is exercised with in property tests. */
function testCap(info: AlgorithmInfo): number {
  if (info.id === 'bogo') return 6;
  if (info.id === 'stooge') return 40;
  return 160;
}

function sortWith<T>(
  info: AlgorithmInfo,
  items: readonly T[],
  key: (t: T) => number,
) {
  const array = SortArray.from(items, key, 12345);
  const ops: SortOp[] = [];
  const stream = runAlgorithm(info.sort, array);
  for (let step = stream.next(); !step.done; step = stream.next()) {
    ops.push(step.value);
    if (ops.length > OP_LIMIT)
      throw new Error(`${info.name} exceeded ${OP_LIMIT} operations`);
  }
  return { result: array.snapshot(), counters: array.counters, ops };
}

function sortNumbers(info: AlgorithmInfo, values: readonly number[]) {
  return sortWith(info, values, byNumber);
}

function reference(values: readonly number[]): number[] {
  return values.slice().sort((x, y) => x - y);
}

function randomInts(seed: number, n: number, lo: number, hi: number): number[] {
  const random = createRng(seed);
  return Array.from(
    { length: n },
    () => lo + Math.floor(random() * (hi - lo + 1)),
  );
}

const EDGE_CASES: ReadonlyArray<readonly number[]> = [
  [],
  [7],
  [2, 1],
  [1, 2],
  [3, 3, 3, 3, 3],
  [5, -1, 0, -1, 5, 3],
  [-3, -10, -7, -10],
  [0, 0, 1, 0],
];

describe.each(ALGORITHMS.map((info) => [info.name, info] as const))(
  '%s',
  (_name, info) => {
    const cap = testCap(info);

    test('sorts edge cases', () => {
      for (const values of EDGE_CASES) {
        if (values.length > cap) continue;
        expect(sortNumbers(info, values).result).toEqual(reference(values));
      }
    });

    test.each(DISTRIBUTIONS.map((d) => [d.id] as const))(
      'sorts the %s distribution',
      (distribution) => {
        for (const n of new Set(
          [3, 8, 17, 64, cap].map((size) => Math.min(size, cap)),
        )) {
          const values = generateInput(distribution, n, n * 31 + 7);
          expect(sortNumbers(info, values).result).toEqual(reference(values));
        }
      },
    );

    test('sorts many seeded random arrays with negatives and duplicates', () => {
      for (let seed = 1; seed <= 40; seed++) {
        const n = 1 + ((seed * 7) % cap);
        const values = randomInts(seed, n, -20, 20);
        expect(sortNumbers(info, values).result).toEqual(reference(values));
      }
    });

    test('counters match the emitted operation stream', () => {
      const values = randomInts(99, Math.min(cap, 50), 1, 30);
      const { counters, ops } = sortNumbers(info, values);
      const tally: OpCounters = {
        comparisons: 0,
        swaps: 0,
        writes: 0,
        reads: 0,
      };
      for (const op of ops) {
        if (op.type === 'compare') tally.comparisons++;
        else if (op.type === 'swap') tally.swaps++;
        else if (op.type === 'write' || op.type === 'auxWrite') tally.writes++;
        else if (op.type === 'read' || op.type === 'auxRead') tally.reads++;
      }
      expect(tally).toEqual(counters);
    });

    test('emits only in-range main-array indices', () => {
      const n = Math.min(cap, 40);
      const { ops } = sortNumbers(info, randomInts(5, n, 1, 10));
      const inRange = (i: number) => i >= 0 && i < n;
      for (const op of ops) {
        if (op.type === 'compare') {
          expect(op.i === -1 || inRange(op.i)).toBe(true);
          expect(op.j === -1 || inRange(op.j)).toBe(true);
        } else if (op.type === 'swap') {
          expect(inRange(op.i) && inRange(op.j)).toBe(true);
        } else if (op.type === 'write' || op.type === 'read') {
          expect(inRange(op.i)).toBe(true);
        } else if (op.type === 'sorted') {
          expect(op.from >= 0 && op.to <= n && op.from < op.to).toBe(true);
        }
      }
    });

    if (info.stable) {
      test('is stable', () => {
        for (let seed = 1; seed <= 12; seed++) {
          const keys = randomInts(
            seed * 13,
            Math.min(cap, 20 + seed * 9),
            -4,
            4,
          );
          const items: Tagged[] = keys.map((key, order) => ({ key, order }));
          const { result } = sortWith(info, items, (t) => t.key);
          for (let i = 1; i < result.length; i++) {
            expect(result[i - 1].key).toBeLessThanOrEqual(result[i].key);
            if (result[i - 1].key === result[i].key) {
              expect(result[i - 1].order).toBeLessThan(result[i].order);
            }
          }
        }
      });
    }
  },
);

describe('operation counts', () => {
  const sorted = Array.from({ length: 50 }, (_, i) => i + 1);
  const reversed = sorted.slice().reverse();
  const n = sorted.length;

  test.each(['insertion', 'bubble', 'gnome', 'mergeNatural', 'tim'] as const)(
    '%s does n - 1 comparisons and no moves on sorted input',
    (id) => {
      const { counters } = sortNumbers(getAlgorithm(id), sorted);
      expect(counters.comparisons).toBe(n - 1);
      expect(counters.swaps + counters.writes).toBe(0);
    },
  );

  test('bubble sort swaps once per inversion on reversed input', () => {
    const { counters } = sortNumbers(getAlgorithm('bubble'), reversed);
    expect(counters.swaps).toBe((n * (n - 1)) / 2);
    expect(counters.comparisons).toBe((n * (n - 1)) / 2);
  });

  test('selection sort always does n(n-1)/2 comparisons and at most n-1 swaps', () => {
    for (const input of [sorted, reversed, randomInts(3, n, 1, 100)]) {
      const { counters } = sortNumbers(getAlgorithm('selection'), input);
      expect(counters.comparisons).toBe((n * (n - 1)) / 2);
      expect(counters.swaps).toBeLessThanOrEqual(n - 1);
    }
  });

  test('cycle sort writes each misplaced element exactly once', () => {
    const input = generateInput('random', n, 77);
    const misplaced = input.filter((v, i) => v !== i + 1).length;
    expect(sortNumbers(getAlgorithm('cycle'), input).counters.writes).toBe(
      misplaced,
    );
  });

  test('binary insertion uses O(n log n) comparisons on reversed input', () => {
    const { counters } = sortNumbers(getAlgorithm('binaryInsertion'), reversed);
    expect(counters.comparisons).toBeLessThanOrEqual(
      n * Math.ceil(Math.log2(n)),
    );
  });

  test.each(['counting', 'radixLsd', 'radixMsd'] as const)(
    '%s makes no element comparisons',
    (id) => {
      const { counters } = sortNumbers(
        getAlgorithm(id),
        randomInts(8, 200, 0, 999),
      );
      expect(counters.comparisons).toBe(0);
      expect(counters.reads).toBeGreaterThan(0);
      expect(counters.writes).toBeGreaterThan(0);
    },
  );

  test('bitonic sort does the same comparisons for every input', () => {
    const counts = [sorted, reversed, randomInts(4, n, 1, 9)].map(
      (input) =>
        sortNumbers(getAlgorithm('bitonic'), input).counters.comparisons,
    );
    expect(new Set(counts).size).toBe(1);
  });

  test('n log n sorts do far fewer comparisons than quadratic ones on random input', () => {
    const input = generateInput('random', 400, 1);
    const merge = sortNumbers(getAlgorithm('mergeTopDown'), input).counters
      .comparisons;
    const insertion = sortNumbers(getAlgorithm('insertion'), input).counters
      .comparisons;
    expect(merge).toBeLessThan(400 * Math.log2(400));
    expect(insertion).toBeGreaterThan(merge * 5);
  });
});

describe('registry', () => {
  test('has unique ids and complete metadata', () => {
    const ids = ALGORITHMS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ALGORITHMS.length).toBeGreaterThanOrEqual(20);
    for (const info of ALGORITHMS) {
      expect(info.description.length).toBeGreaterThan(10);
      expect(
        info.best && info.average && info.worst && info.space,
      ).toBeTruthy();
    }
  });
});
