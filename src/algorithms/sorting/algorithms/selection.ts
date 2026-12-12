import type { SortArray } from '../instrumented';
import type { AlgoGen } from '../types';
import { heapRange, reverseRange } from './helpers';

/** Selection sort: find the minimum of the unsorted suffix and swap it into place. */
export function* selectionSort<T>(a: SortArray<T>): AlgoGen {
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    yield* a.markPivot(min);
    for (let j = i + 1; j < n; j++) {
      if ((yield* a.cmp(j, min)) < 0) {
        min = j;
        yield* a.markPivot(min);
      }
    }
    if (min !== i) yield* a.swap(i, min);
    yield* a.markSorted(i, i + 1);
  }
  yield* a.markPivot(-1);
}

/** Double selection sort: each pass places both the minimum and the maximum. */
export function* doubleSelectionSort<T>(a: SortArray<T>): AlgoGen {
  let lo = 0;
  let hi = a.length - 1;
  while (lo < hi) {
    let min = lo;
    let max = lo;
    for (let i = lo + 1; i <= hi; i++) {
      if ((yield* a.cmp(i, min)) < 0) min = i;
      else if ((yield* a.cmp(i, max)) > 0) max = i;
    }
    if (min !== lo) yield* a.swap(lo, min);
    if (max === lo) max = min;
    if (max !== hi) yield* a.swap(hi, max);
    yield* a.markSorted(lo, lo + 1);
    yield* a.markSorted(hi, hi + 1);
    lo++;
    hi--;
  }
}

/**
 * Cycle sort: rotates each cycle of the permutation into place, writing every element at most
 * once (the theoretical minimum number of writes).
 */
export function* cycleSort<T>(a: SortArray<T>): AlgoGen {
  const n = a.length;
  for (let start = 0; start < n - 1; start++) {
    let item = yield* a.get(start);
    let pos = start;
    for (let i = start + 1; i < n; i++)
      if ((yield* a.cmpValue(i, item)) < 0) pos++;
    if (pos === start) {
      yield* a.markSorted(start, start + 1);
      continue;
    }
    while ((yield* a.cmpValue(pos, item)) === 0) pos++;
    let displaced = yield* a.get(pos);
    yield* a.set(pos, item);
    item = displaced;
    while (pos !== start) {
      pos = start;
      for (let i = start + 1; i < n; i++)
        if ((yield* a.cmpValue(i, item)) < 0) pos++;
      while ((yield* a.cmpValue(pos, item)) === 0) pos++;
      displaced = yield* a.get(pos);
      yield* a.set(pos, item);
      item = displaced;
    }
    yield* a.markSorted(start, start + 1);
  }
}

/** Pancake sort: flip the maximum to the front, then flip it to the end of the unsorted prefix. */
export function* pancakeSort<T>(a: SortArray<T>): AlgoGen {
  for (let size = a.length; size > 1; size--) {
    let max = 0;
    for (let i = 1; i < size; i++) if ((yield* a.cmp(i, max)) > 0) max = i;
    if (max !== size - 1) {
      if (max > 0) yield* reverseRange(a, 0, max + 1);
      yield* reverseRange(a, 0, size);
    }
    yield* a.markSorted(size - 1, size);
  }
}

export function* heapSort<T>(a: SortArray<T>): AlgoGen {
  yield* heapRange(a, 0, a.length);
}
