import type { SortArray } from '../instrumented';
import type { AlgoGen } from '../types';
import { binaryInsertionRange, insertionRange } from './helpers';

export function* insertionSort<T>(a: SortArray<T>): AlgoGen {
  yield* insertionRange(a, 0, a.length);
}

export function* binaryInsertionSort<T>(a: SortArray<T>): AlgoGen {
  yield* binaryInsertionRange(a, 0, 1, a.length);
}

/** Ciura's empirically optimal gaps, extended by a factor of 2.25 for larger arrays. */
export function ciuraGaps(n: number): number[] {
  const gaps = [1, 4, 10, 23, 57, 132, 301, 701];
  while (gaps[gaps.length - 1] * 2.25 < n)
    gaps.push(Math.floor(gaps[gaps.length - 1] * 2.25));
  return gaps.filter((gap) => gap < n).reverse();
}

/** Shell sort: gapped insertion sort over decreasing Ciura gaps, ending with gap 1. */
export function* shellSort<T>(a: SortArray<T>): AlgoGen {
  const n = a.length;
  for (const gap of ciuraGaps(n)) {
    for (let i = gap; i < n; i++) {
      const value = yield* a.get(i);
      let j = i;
      while (j >= gap && (yield* a.cmpValue(j - gap, value, j)) > 0) {
        yield* a.set(j, yield* a.get(j - gap));
        j -= gap;
      }
      if (j !== i) yield* a.set(j, value);
    }
  }
}
