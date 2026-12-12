import type { SortArray } from '../instrumented';
import type { AlgoGen, Ops } from '../types';
import { mergeThroughAux } from './helpers';

/** Top-down merge sort: recursively sort both halves, then merge them through an n-sized buffer. */
export function* mergeSortTopDown<T>(a: SortArray<T>): AlgoGen {
  const aux = a.buffer(a.length, 0);
  function* sort(lo: number, hi: number): AlgoGen {
    if (hi - lo < 2) return;
    const mid = (lo + hi) >>> 1;
    yield sort(lo, mid);
    yield sort(mid, hi);
    yield* mergeThroughAux(a, aux, lo, mid, hi);
  }
  yield sort(0, a.length);
}

/** Bottom-up merge sort: merge runs of width 1, 2, 4, … across the whole array. */
export function* mergeSortBottomUp<T>(a: SortArray<T>): AlgoGen {
  const n = a.length;
  const aux = a.buffer(n, 0);
  for (let width = 1; width < n; width *= 2) {
    for (let lo = 0; lo + width < n; lo += 2 * width) {
      yield* mergeThroughAux(
        a,
        aux,
        lo,
        lo + width,
        Math.min(lo + 2 * width, n),
      );
    }
  }
}

/**
 * Natural merge sort: detect existing ascending runs and merge neighbouring runs pass by pass.
 * Already-sorted input costs a single scan of n - 1 comparisons.
 */
export function* naturalMergeSort<T>(a: SortArray<T>): AlgoGen {
  const n = a.length;
  const aux = a.buffer(n, 0);
  function* runEnd(start: number): Ops<number> {
    let end = start + 1;
    while (end < n && (yield* a.cmp(end - 1, end)) <= 0) end++;
    return end;
  }
  for (;;) {
    let merges = 0;
    let lo = 0;
    while (lo < n) {
      const mid = yield* runEnd(lo);
      if (mid >= n) break;
      const hi = yield* runEnd(mid);
      yield* mergeThroughAux(a, aux, lo, mid, hi);
      merges++;
      lo = hi;
    }
    if (merges === 0) return;
  }
}
