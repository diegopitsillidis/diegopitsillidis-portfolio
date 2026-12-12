import type { SortArray } from '../instrumented';
import type { AlgoGen } from '../types';
import { powerOfTwoBelow } from './helpers';

/**
 * Bitonic sort generalised to any n (H. W. Lang): sort the halves in opposite directions, then
 * bitonic-merge using the largest power of two below the length. A fixed comparison network:
 * the same comparisons happen whatever the input.
 */
export function* bitonicSort<T>(a: SortArray<T>): AlgoGen {
  function* merge(lo: number, n: number, ascending: boolean): AlgoGen {
    if (n < 2) return;
    const m = powerOfTwoBelow(n);
    for (let i = lo; i < lo + n - m; i++) {
      const c = yield* a.cmp(i, i + m);
      if (ascending ? c > 0 : c < 0) yield* a.swap(i, i + m);
    }
    yield merge(lo, m, ascending);
    yield merge(lo + m, n - m, ascending);
  }
  function* sort(lo: number, n: number, ascending: boolean): AlgoGen {
    if (n < 2) return;
    const m = n >> 1;
    yield sort(lo, m, !ascending);
    yield sort(lo + m, n - m, ascending);
    yield merge(lo, n, ascending);
  }
  yield sort(0, a.length, true);
}
