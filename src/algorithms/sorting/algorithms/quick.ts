import type { SortArray } from '../instrumented';
import type { AlgoGen, Ops } from '../types';

/** Lomuto partition of [lo, hi] around a[hi]; returns the pivot's final index. */
function* lomutoPartition<T>(
  a: SortArray<T>,
  lo: number,
  hi: number,
): Ops<number> {
  yield* a.markPivot(hi);
  let store = lo;
  for (let j = lo; j < hi; j++) {
    if ((yield* a.cmp(j, hi)) < 0) {
      if (store !== j) yield* a.swap(store, j);
      store++;
    }
  }
  if (store !== hi) yield* a.swap(store, hi);
  yield* a.markPivot(-1);
  return store;
}

/** Randomized quicksort (CLRS): random pivot swapped to the end, Lomuto partition. */
export function* quickSortLomuto<T>(a: SortArray<T>): AlgoGen {
  function* sort(lo: number, hi: number): AlgoGen {
    if (lo >= hi) {
      yield* a.markSorted(lo, hi + 1);
      return;
    }
    const r = lo + Math.floor(a.random() * (hi - lo + 1));
    if (r !== hi) yield* a.swap(r, hi);
    const p = yield* lomutoPartition(a, lo, hi);
    yield* a.markSorted(p, p + 1);
    yield sort(lo, p - 1);
    yield sort(p + 1, hi);
  }
  yield sort(0, a.length - 1);
}

/** Orders a[lo] <= a[mid] <= a[hi] with at most three compare-swaps. */
export function* medianOfThree<T>(
  a: SortArray<T>,
  lo: number,
  mid: number,
  hi: number,
): Ops {
  if ((yield* a.cmp(mid, lo)) < 0) yield* a.swap(mid, lo);
  if ((yield* a.cmp(hi, lo)) < 0) yield* a.swap(hi, lo);
  if ((yield* a.cmp(hi, mid)) < 0) yield* a.swap(hi, mid);
}

/**
 * Hoare partition of [lo, hi] around the median of a[lo], a[mid], a[hi]. Returns j such that
 * every element of [lo, j] is <= every element of [j + 1, hi].
 */
export function* hoarePartition<T>(
  a: SortArray<T>,
  lo: number,
  hi: number,
): Ops<number> {
  const mid = (lo + hi) >>> 1;
  if (hi - lo >= 2) yield* medianOfThree(a, lo, mid, hi);
  yield* a.markPivot(mid);
  const pivot = yield* a.get(mid);
  let i = lo - 1;
  let j = hi + 1;
  for (;;) {
    do i++;
    while ((yield* a.cmpValue(i, pivot)) < 0);
    do j--;
    while ((yield* a.cmpValue(j, pivot)) > 0);
    if (i >= j) {
      yield* a.markPivot(-1);
      return j;
    }
    yield* a.swap(i, j);
  }
}

/** Quicksort with Hoare's partition scheme and a median-of-three pivot. */
export function* quickSortHoare<T>(a: SortArray<T>): AlgoGen {
  function* sort(lo: number, hi: number): AlgoGen {
    if (lo >= hi) {
      yield* a.markSorted(lo, hi + 1);
      return;
    }
    const p = yield* hoarePartition(a, lo, hi);
    yield sort(lo, p);
    yield sort(p + 1, hi);
  }
  yield sort(0, a.length - 1);
}

/** Dijkstra's 3-way partitioning quicksort: <, =, > regions, so duplicates are handled in linear time. */
export function* quickSort3Way<T>(a: SortArray<T>): AlgoGen {
  function* sort(lo: number, hi: number): AlgoGen {
    if (lo >= hi) {
      yield* a.markSorted(lo, hi + 1);
      return;
    }
    const r = lo + Math.floor(a.random() * (hi - lo + 1));
    if (r !== lo) yield* a.swap(r, lo);
    const pivot = yield* a.get(lo);
    let lt = lo;
    let gt = hi;
    let i = lo + 1;
    while (i <= gt) {
      const c = yield* a.cmpValue(i, pivot, lt);
      if (c < 0) yield* a.swap(lt++, i++);
      else if (c > 0) yield* a.swap(i, gt--);
      else i++;
    }
    yield* a.markSorted(lt, gt + 1);
    yield sort(lo, lt - 1);
    yield sort(gt + 1, hi);
  }
  yield sort(0, a.length - 1);
}

/**
 * Yaroslavskiy's dual-pivot quicksort (as in Java 7+): pivots taken from the tertiles, three
 * partitions (< p, p..q, > q).
 */
export function* quickSortDualPivot<T>(a: SortArray<T>): AlgoGen {
  function* sort(lo: number, hi: number): AlgoGen {
    if (lo >= hi) {
      yield* a.markSorted(lo, hi + 1);
      return;
    }
    const third = Math.floor((hi - lo) / 3);
    if (third > 0) {
      yield* a.swap(lo, lo + third);
      yield* a.swap(hi, hi - third);
    }
    if ((yield* a.cmp(lo, hi)) > 0) yield* a.swap(lo, hi);
    const p = yield* a.get(lo);
    const q = yield* a.get(hi);
    yield* a.markPivot(lo);
    let l = lo + 1;
    let g = hi - 1;
    let k = l;
    while (k <= g) {
      if ((yield* a.cmpValue(k, p, lo)) < 0) {
        if (k !== l) yield* a.swap(k, l);
        l++;
      } else if ((yield* a.cmpValue(k, q, hi)) >= 0) {
        while (k < g && (yield* a.cmpValue(g, q, hi)) > 0) g--;
        yield* a.swap(k, g);
        g--;
        if ((yield* a.cmpValue(k, p, lo)) < 0) {
          if (k !== l) yield* a.swap(k, l);
          l++;
        }
      }
      k++;
    }
    l--;
    g++;
    if (l !== lo) yield* a.swap(lo, l);
    if (g !== hi) yield* a.swap(hi, g);
    yield* a.markPivot(-1);
    yield* a.markSorted(l, l + 1);
    yield* a.markSorted(g, g + 1);
    yield sort(lo, l - 1);
    yield sort(l + 1, g - 1);
    yield sort(g + 1, hi);
  }
  yield sort(0, a.length - 1);
}
