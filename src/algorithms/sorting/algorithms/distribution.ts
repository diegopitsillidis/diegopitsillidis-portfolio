import type { SortArray } from '../instrumented';
import type { AlgoGen, Ops } from '../types';
import { insertionRange } from './helpers';

interface KeyRange {
  readonly min: number;
  readonly max: number;
}

/** One read per element to find the integer key range (min and max are bookkeeping, not element comparisons). */
function* keyRange<T>(a: SortArray<T>): Ops<KeyRange> {
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < a.length; i++) {
    const k = a.key(yield* a.get(i));
    if (k < min) min = k;
    if (k > max) max = k;
  }
  return { min, max };
}

/**
 * Stable distribution of [lo, hi) by `bucketOf` into `buckets` buckets: count, prefix-sum,
 * scatter into `out` (in input order), copy back. Returns the counter array, which then holds
 * each bucket's end offset relative to lo.
 */
function* distribute<T>(
  a: SortArray<T>,
  out: SortArray<T>,
  lo: number,
  hi: number,
  buckets: number,
  bucketOf: (key: number) => number,
): Ops<SortArray<number>> {
  const count = a.counter(buckets);
  for (let i = lo; i < hi; i++) {
    const b = bucketOf(a.key(yield* a.get(i)));
    yield* count.set(b, (yield* count.get(b)) + 1);
  }
  let running = 0;
  for (let b = 0; b < buckets; b++) {
    const c = yield* count.get(b);
    yield* count.set(b, running);
    running += c;
  }
  for (let i = lo; i < hi; i++) {
    const value = yield* a.get(i);
    const b = bucketOf(a.key(value));
    const pos = yield* count.get(b);
    yield* count.set(b, pos + 1);
    yield* out.set(lo + pos, value);
  }
  for (let i = lo; i < hi; i++) yield* a.set(i, yield* out.get(i));
  return count;
}

/** Counting sort over the integer key range: stable, no element comparisons. */
export function* countingSort<T>(a: SortArray<T>): AlgoGen {
  const n = a.length;
  if (n < 2) return;
  const { min, max } = yield* keyRange(a);
  yield* distribute(a, a.buffer(n), 0, n, max - min + 1, (k) => k - min);
}

const RADIX = 10;

/** LSD radix sort, base 10: one stable counting pass per decimal digit, least significant first. */
export function* radixSortLsd<T>(a: SortArray<T>): AlgoGen {
  const n = a.length;
  if (n < 2) return;
  const { min, max } = yield* keyRange(a);
  const out = a.buffer(n);
  for (let exp = 1; Math.floor((max - min) / exp) > 0; exp *= RADIX) {
    yield* distribute(
      a,
      out,
      0,
      n,
      RADIX,
      (k) => Math.floor((k - min) / exp) % RADIX,
    );
  }
}

/** MSD radix sort, base 10: distribute by the most significant digit, then recurse into each bucket. */
export function* radixSortMsd<T>(a: SortArray<T>): AlgoGen {
  const n = a.length;
  if (n < 2) return;
  const { min, max } = yield* keyRange(a);
  const out = a.buffer(n);
  let topExp = 1;
  while (Math.floor((max - min) / topExp) >= RADIX) topExp *= RADIX;
  function* sort(lo: number, hi: number, exp: number): AlgoGen {
    if (hi - lo < 2 || exp < 1) {
      yield* a.markSorted(lo, hi);
      return;
    }
    const ends = yield* distribute(
      a,
      out,
      lo,
      hi,
      RADIX,
      (k) => Math.floor((k - min) / exp) % RADIX,
    );
    let start = 0;
    for (let d = 0; d < RADIX; d++) {
      const end = yield* ends.get(d);
      yield sort(lo + start, lo + end, Math.floor(exp / RADIX));
      start = end;
    }
  }
  yield sort(0, n, topExp);
}

const BUCKET_TARGET_SIZE = 8;

/**
 * Bucket sort: scatter elements into about n/8 equal-width key buckets (stable), then
 * insertion-sort each bucket in place.
 */
export function* bucketSort<T>(a: SortArray<T>): AlgoGen {
  const n = a.length;
  if (n < 2) return;
  const { min, max } = yield* keyRange(a);
  const buckets = Math.max(1, Math.floor(n / BUCKET_TARGET_SIZE));
  const width = max - min + 1;
  const ends = yield* distribute(a, a.buffer(n), 0, n, buckets, (k) =>
    Math.floor(((k - min) * buckets) / width),
  );
  let start = 0;
  for (let b = 0; b < buckets; b++) {
    const end = yield* ends.get(b);
    yield* insertionRange(a, start, end);
    yield* a.markSorted(start, end);
    start = end;
  }
}
