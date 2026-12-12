import type { SortArray } from '../instrumented';
import type { AlgoGen } from '../types';

/** Bubble sort with early exit; each pass stops at the last swap of the previous pass. */
export function* bubbleSort<T>(a: SortArray<T>): AlgoGen {
  let bound = a.length;
  while (bound > 1) {
    let lastSwap = 0;
    for (let i = 1; i < bound; i++) {
      if ((yield* a.cmp(i - 1, i)) > 0) {
        yield* a.swap(i - 1, i);
        lastSwap = i;
      }
    }
    yield* a.markSorted(lastSwap, bound);
    bound = lastSwap;
  }
}

/** Bidirectional bubble sort: alternating forward and backward passes with shrinking bounds. */
export function* cocktailShakerSort<T>(a: SortArray<T>): AlgoGen {
  let lo = 0;
  let hi = a.length - 1;
  while (lo < hi) {
    let last = lo;
    for (let i = lo; i < hi; i++) {
      if ((yield* a.cmp(i, i + 1)) > 0) {
        yield* a.swap(i, i + 1);
        last = i;
      }
    }
    yield* a.markSorted(last + 1, hi + 1);
    hi = last;
    if (lo >= hi) break;
    last = hi;
    for (let i = hi; i > lo; i--) {
      if ((yield* a.cmp(i - 1, i)) > 0) {
        yield* a.swap(i - 1, i);
        last = i;
      }
    }
    yield* a.markSorted(lo, last);
    lo = last;
  }
}

/** Odd–even transposition sort: alternate passes over odd and even adjacent pairs until clean. */
export function* oddEvenSort<T>(a: SortArray<T>): AlgoGen {
  const n = a.length;
  let sorted = false;
  while (!sorted) {
    sorted = true;
    for (let start = 1; start >= 0; start--) {
      for (let i = start; i + 1 < n; i += 2) {
        if ((yield* a.cmp(i, i + 1)) > 0) {
          yield* a.swap(i, i + 1);
          sorted = false;
        }
      }
    }
  }
}

const COMB_SHRINK = 1.3;

/** Comb sort: bubble sort over a gap that shrinks by 1.3 until a clean gap-1 pass. */
export function* combSort<T>(a: SortArray<T>): AlgoGen {
  const n = a.length;
  let gap = n;
  let swapped = true;
  while (gap > 1 || swapped) {
    gap = Math.max(1, Math.floor(gap / COMB_SHRINK));
    swapped = false;
    for (let i = 0; i + gap < n; i++) {
      if ((yield* a.cmp(i, i + gap)) > 0) {
        yield* a.swap(i, i + gap);
        swapped = true;
      }
    }
  }
}

/** Gnome sort: step forward while ordered, otherwise swap and step back. */
export function* gnomeSort<T>(a: SortArray<T>): AlgoGen {
  let i = 0;
  while (i < a.length) {
    if (i === 0 || (yield* a.cmp(i - 1, i)) <= 0) {
      i++;
    } else {
      yield* a.swap(i - 1, i);
      i--;
    }
  }
}
