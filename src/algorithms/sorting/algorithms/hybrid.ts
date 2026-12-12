import type { SortArray } from '../instrumented';
import type { AlgoGen, Ops } from '../types';
import {
  binaryInsertionRange,
  heapRange,
  insertionRange,
  reverseRange,
} from './helpers';
import { hoarePartition } from './quick';

const INTRO_INSERTION_THRESHOLD = 16;

/**
 * Introsort (Musser): median-of-three quicksort that switches to heapsort once recursion exceeds
 * 2·log2(n), and to insertion sort for partitions of 16 or fewer elements.
 */
export function* introSort<T>(a: SortArray<T>): AlgoGen {
  const n = a.length;
  if (n < 2) return;
  function* sort(lo: number, hi: number, depth: number): AlgoGen {
    if (hi - lo <= INTRO_INSERTION_THRESHOLD) {
      yield* insertionRange(a, lo, hi);
    } else if (depth === 0) {
      yield* heapRange(a, lo, hi);
    } else {
      const p = yield* hoarePartition(a, lo, hi - 1);
      yield sort(lo, p + 1, depth - 1);
      yield sort(p + 1, hi, depth - 1);
      return;
    }
    yield* a.markSorted(lo, hi);
  }
  yield sort(0, n, 2 * Math.floor(Math.log2(n)));
}

const MIN_MERGE = 32;

/** Timsort's minimum run length: n itself below 32, otherwise a value in [16, 32]. */
export function minRunLength(length: number): number {
  let n = length;
  let r = 0;
  while (n >= MIN_MERGE) {
    r |= n & 1;
    n >>= 1;
  }
  return n + r;
}

/**
 * Timsort (Peters): find natural runs (reversing strictly descending ones), extend short runs to
 * minrun with binary insertion, and merge runs from a stack that maintains Timsort's length
 * invariants. Merges copy the smaller run into a temporary buffer. Galloping mode is omitted.
 */
export function* timSort<T>(a: SortArray<T>): AlgoGen {
  const n = a.length;
  if (n < 2) return;
  const tmp = a.buffer(Math.ceil(n / 2));
  const runBase: number[] = [];
  const runLen: number[] = [];

  function* countRunAndMakeAscending(lo: number): Ops<number> {
    let runHi = lo + 1;
    if (runHi === n) return 1;
    if ((yield* a.cmp(runHi++, lo)) < 0) {
      while (runHi < n && (yield* a.cmp(runHi, runHi - 1)) < 0) runHi++;
      yield* reverseRange(a, lo, runHi);
    } else {
      while (runHi < n && (yield* a.cmp(runHi, runHi - 1)) >= 0) runHi++;
    }
    return runHi - lo;
  }

  function* mergeLo(
    base1: number,
    len1: number,
    base2: number,
    len2: number,
  ): Ops {
    tmp.visualBase = base1;
    for (let k = 0; k < len1; k++) yield* tmp.set(k, yield* a.get(base1 + k));
    let i = 0;
    let j = base2;
    let dest = base1;
    const end2 = base2 + len2;
    while (i < len1 && j < end2) {
      if ((yield* a.cmpWith(j, tmp, i)) < 0)
        yield* a.set(dest++, yield* a.get(j++));
      else yield* a.set(dest++, yield* tmp.get(i++));
    }
    while (i < len1) yield* a.set(dest++, yield* tmp.get(i++));
  }

  function* mergeHi(
    base1: number,
    len1: number,
    base2: number,
    len2: number,
  ): Ops {
    tmp.visualBase = base2;
    for (let k = 0; k < len2; k++) yield* tmp.set(k, yield* a.get(base2 + k));
    let i = base1 + len1 - 1;
    let j = len2 - 1;
    let dest = base2 + len2 - 1;
    while (i >= base1 && j >= 0) {
      if ((yield* a.cmpWith(i, tmp, j)) > 0)
        yield* a.set(dest--, yield* a.get(i--));
      else yield* a.set(dest--, yield* tmp.get(j--));
    }
    while (j >= 0) yield* a.set(dest--, yield* tmp.get(j--));
  }

  function* mergeAt(k: number): Ops {
    const base1 = runBase[k];
    const len1 = runLen[k];
    const base2 = runBase[k + 1];
    const len2 = runLen[k + 1];
    runLen[k] = len1 + len2;
    runBase.splice(k + 1, 1);
    runLen.splice(k + 1, 1);
    if ((yield* a.cmp(base2 - 1, base2)) <= 0) return;
    if (len1 <= len2) yield* mergeLo(base1, len1, base2, len2);
    else yield* mergeHi(base1, len1, base2, len2);
  }

  function* mergeCollapse(): Ops {
    while (runLen.length > 1) {
      let k = runLen.length - 2;
      if (
        (k > 0 && runLen[k - 1] <= runLen[k] + runLen[k + 1]) ||
        (k > 1 && runLen[k - 2] <= runLen[k - 1] + runLen[k])
      ) {
        if (runLen[k - 1] < runLen[k + 1]) k--;
      } else if (runLen[k] > runLen[k + 1]) {
        return;
      }
      yield* mergeAt(k);
    }
  }

  const minRun = minRunLength(n);
  let lo = 0;
  while (lo < n) {
    let len = yield* countRunAndMakeAscending(lo);
    if (len < minRun) {
      const forced = Math.min(n - lo, minRun);
      yield* binaryInsertionRange(a, lo, lo + len, lo + forced);
      len = forced;
    }
    runBase.push(lo);
    runLen.push(len);
    yield* mergeCollapse();
    lo += len;
  }
  while (runLen.length > 1) {
    let k = runLen.length - 2;
    if (k > 0 && runLen[k - 1] < runLen[k + 1]) k--;
    yield* mergeAt(k);
  }
}
