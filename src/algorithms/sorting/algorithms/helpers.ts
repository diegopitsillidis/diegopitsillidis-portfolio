import type { SortArray } from '../instrumented';
import type { Ops } from '../types';

/** Straight insertion sort of [lo, hi), shifting larger elements right. Stable. */
export function* insertionRange<T>(
  a: SortArray<T>,
  lo: number,
  hi: number,
): Ops {
  for (let i = lo + 1; i < hi; i++) {
    const value = yield* a.get(i);
    let j = i - 1;
    while (j >= lo && (yield* a.cmpValue(j, value, j + 1)) > 0) {
      yield* a.set(j + 1, yield* a.get(j));
      j--;
    }
    if (j + 1 !== i) yield* a.set(j + 1, value);
  }
}

/**
 * Binary insertion sort of [lo, hi) where [lo, start) is already sorted. Finds each insertion
 * point with an upper-bound binary search (keeps equal keys in order), then shifts. Stable.
 */
export function* binaryInsertionRange<T>(
  a: SortArray<T>,
  lo: number,
  start: number,
  hi: number,
): Ops {
  for (let i = Math.max(start, lo + 1); i < hi; i++) {
    const value = yield* a.get(i);
    let left = lo;
    let right = i;
    while (left < right) {
      const mid = (left + right) >>> 1;
      if ((yield* a.cmpValue(mid, value, i)) > 0) right = mid;
      else left = mid + 1;
    }
    for (let j = i; j > left; j--) yield* a.set(j, yield* a.get(j - 1));
    if (left !== i) yield* a.set(left, value);
  }
}

/** Restores the max-heap property below `root` for a heap stored in [base, base + size). */
export function* siftDown<T>(
  a: SortArray<T>,
  base: number,
  root: number,
  size: number,
): Ops {
  let parent = root;
  for (;;) {
    let child = 2 * parent + 1;
    if (child >= size) return;
    if (child + 1 < size && (yield* a.cmp(base + child, base + child + 1)) < 0)
      child++;
    if ((yield* a.cmp(base + parent, base + child)) >= 0) return;
    yield* a.swap(base + parent, base + child);
    parent = child;
  }
}

/** Heapsort of [lo, hi): Floyd's bottom-up heap construction, then repeated extract-max. */
export function* heapRange<T>(a: SortArray<T>, lo: number, hi: number): Ops {
  const size = hi - lo;
  for (let root = Math.floor(size / 2) - 1; root >= 0; root--)
    yield* siftDown(a, lo, root, size);
  for (let end = size - 1; end > 0; end--) {
    yield* a.swap(lo, lo + end);
    yield* a.markSorted(lo + end, lo + end + 1);
    yield* siftDown(a, lo, 0, end);
  }
}

/** Reverses [lo, hi) with swaps. */
export function* reverseRange<T>(a: SortArray<T>, lo: number, hi: number): Ops {
  for (let i = lo, j = hi - 1; i < j; i++, j--) yield* a.swap(i, j);
}

/**
 * Stable merge of the sorted runs [lo, mid) and [mid, hi) through `aux`, an auxiliary buffer
 * indexed like the main array (visualBase 0). Copies the range out, then merges back, taking
 * from the left run on ties.
 */
export function* mergeThroughAux<T>(
  a: SortArray<T>,
  aux: SortArray<T>,
  lo: number,
  mid: number,
  hi: number,
): Ops {
  for (let k = lo; k < hi; k++) yield* aux.set(k, yield* a.get(k));
  let i = lo;
  let j = mid;
  for (let k = lo; k < hi; k++) {
    if (i >= mid) yield* a.set(k, yield* aux.get(j++));
    else if (j >= hi) yield* a.set(k, yield* aux.get(i++));
    else if ((yield* aux.cmp(j, i)) < 0) yield* a.set(k, yield* aux.get(j++));
    else yield* a.set(k, yield* aux.get(i++));
  }
}

/** Smallest power of two strictly less than n (n >= 2). */
export function powerOfTwoBelow(n: number): number {
  let k = 1;
  while (k * 2 < n) k *= 2;
  return k;
}
