import { createRng } from './rng';
import type { OpCounters, Ops, SortOp } from './types';

export type KeyFn<T> = (item: T) => number;

const AUX_READ: SortOp = Object.freeze({ type: 'auxRead' });
const AUX_WRITE: SortOp = Object.freeze({ type: 'auxWrite' });

/** State shared by a main array and every auxiliary buffer it allocates. */
interface Tracker {
  readonly counters: OpCounters;
  readonly random: () => number;
}

const identity: KeyFn<number> = (n) => n;

/**
 * An array whose every comparison, read, write and swap is counted and emitted as an
 * operation. Algorithms use it through `yield*`, e.g.
 * `if ((yield* a.cmp(i, j)) > 0) yield* a.swap(i, j);`
 *
 * Elements are ordered by `key`, so the same algorithm can sort plain numbers (visualisation)
 * or tagged records (stability tests). A comparison counts once and is not also counted as reads;
 * `reads` counts values copied out of an array into a local variable.
 *
 * The same class backs auxiliary buffers (`buffer`, `counter`): their operations are counted the
 * same way but are emitted as `auxRead` / `auxWrite`, since the renderer only shows the main array.
 */
export class SortArray<T> {
  /** For auxiliary buffers that mirror a main-array range: main index of aux index 0. */
  visualBase: number | null;

  private readonly data: T[];
  private readonly tracker: Tracker;
  private readonly isAux: boolean;
  readonly key: KeyFn<T>;

  private constructor(
    data: T[],
    key: KeyFn<T>,
    tracker: Tracker,
    isAux: boolean,
    visualBase: number | null,
  ) {
    this.data = data;
    this.key = key;
    this.tracker = tracker;
    this.isAux = isAux;
    this.visualBase = visualBase;
  }

  /** Creates the main (visible) array. The input is copied. `seed` drives `random()`. */
  static from<T>(
    items: readonly T[],
    key: KeyFn<T>,
    seed = 0x2f3fe0,
  ): SortArray<T> {
    const tracker: Tracker = {
      counters: { comparisons: 0, swaps: 0, writes: 0, reads: 0 },
      random: createRng(seed),
    };
    return new SortArray(items.slice(), key, tracker, false, null);
  }

  get length(): number {
    return this.data.length;
  }

  get counters(): Readonly<OpCounters> {
    return this.tracker.counters;
  }

  /** Deterministic pseudo-random number in [0, 1) (random pivots, shuffles). Not an operation. */
  random(): number {
    return this.tracker.random();
  }

  /** Uncounted copy of the contents, for callers outside the algorithm (tests, verification). */
  snapshot(): T[] {
    return this.data.slice();
  }

  /** Comparator result (<0, 0, >0) of a[i] against a[j]. */
  *cmp(i: number, j: number): Ops<number> {
    this.tracker.counters.comparisons++;
    yield { type: 'compare', i: this.visual(i), j: this.visual(j) };
    return this.key(this.data[i]) - this.key(this.data[j]);
  }

  /** Comparator result of a[i] against a held value. `hint` is an optional main index to highlight with i. */
  *cmpValue(i: number, value: T, hint = -1): Ops<number> {
    this.tracker.counters.comparisons++;
    yield { type: 'compare', i: this.visual(i), j: hint };
    return this.key(this.data[i]) - this.key(value);
  }

  /** Comparator result of a[i] against other[j], for another array sharing this array's tracker. */
  *cmpWith(i: number, other: SortArray<T>, j: number): Ops<number> {
    this.tracker.counters.comparisons++;
    yield { type: 'compare', i: this.visual(i), j: other.visual(j) };
    return this.key(this.data[i]) - this.key(other.data[j]);
  }

  *get(i: number): Ops<T> {
    this.tracker.counters.reads++;
    yield this.isAux ? AUX_READ : { type: 'read', i };
    return this.data[i];
  }

  *set(i: number, value: T): Ops {
    this.tracker.counters.writes++;
    yield this.isAux ? AUX_WRITE : { type: 'write', i, value: this.key(value) };
    this.data[i] = value;
  }

  *swap(i: number, j: number): Ops {
    this.tracker.counters.swaps++;
    if (this.isAux) {
      yield AUX_WRITE;
    } else {
      yield { type: 'swap', i, j };
    }
    const t = this.data[i];
    this.data[i] = this.data[j];
    this.data[j] = t;
  }

  /** Marks main indices [from, to) as in their final position (free renderer hint). */
  *markSorted(from: number, to: number): Ops {
    if (!this.isAux && to > from) yield { type: 'sorted', from, to };
  }

  /** Highlights a pivot position, or clears it with -1 (free renderer hint). */
  *markPivot(i: number): Ops {
    if (!this.isAux) yield { type: 'pivot', i };
  }

  /** Allocates an auxiliary buffer of elements (contents start undefined until written). */
  buffer(size: number, visualBase: number | null = null): SortArray<T> {
    return new SortArray(
      new Array<T>(size),
      this.key,
      this.tracker,
      true,
      visualBase,
    );
  }

  /** Allocates an auxiliary array of integers initialised to 0 (counts, bucket offsets). */
  counter(size: number): SortArray<number> {
    return new SortArray(
      new Array<number>(size).fill(0),
      identity,
      this.tracker,
      true,
      null,
    );
  }

  private visual(i: number): number {
    if (!this.isAux) return i;
    return this.visualBase === null ? -1 : this.visualBase + i;
  }
}
