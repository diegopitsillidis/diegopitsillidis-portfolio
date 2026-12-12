import { runAlgorithm } from '../driver';
import { SortArray } from '../instrumented';
import type { AlgorithmInfo } from '../registry';
import type { OpCounters, Ops, SortOp } from '../types';

export const MARK_COMPARE = 1;
export const MARK_WRITE = 2;
export type MarkKind = typeof MARK_COMPARE | typeof MARK_WRITE;

/** How many of the most recent visible operations stay highlighted. */
const RECENT_CAPACITY = 12;

/**
 * Drives one algorithm over one input, applying its operation stream to a render copy of the
 * values. Framework-free: the animation loop calls `advance(budget)`, renderers read the state.
 */
export class SortRunner {
  readonly info: AlgorithmInfo;
  /** Render copy of the keys, updated only from the operation stream. */
  readonly values: Float64Array;
  /** 1 where the algorithm has marked an index as final. */
  readonly sorted: Uint8Array;
  readonly maxValue: number;
  pivot = -1;
  /** Costed operations executed so far (comparisons + swaps + writes + reads). */
  ops = 0;
  /** Animated time spent running, accounted by the scheduler. */
  elapsedMs = 0;
  done = false;

  private readonly array: SortArray<number>;
  private readonly stream: Ops;
  private pending: SortOp | null = null;
  private readonly recentKind = new Uint8Array(RECENT_CAPACITY);
  private readonly recentI = new Int32Array(RECENT_CAPACITY);
  private readonly recentJ = new Int32Array(RECENT_CAPACITY);
  private recentHead = 0;
  private recentCount = 0;

  constructor(info: AlgorithmInfo, input: readonly number[]) {
    this.info = info;
    this.values = Float64Array.from(input);
    this.sorted = new Uint8Array(input.length);
    this.maxValue = input.reduce((max, v) => (v > max ? v : max), 1);
    this.array = SortArray.from(input, (v: number) => v);
    this.stream = runAlgorithm(info.sort, this.array);
    this.pullFreeOps();
  }

  get size(): number {
    return this.values.length;
  }

  get counters(): Readonly<OpCounters> {
    return this.array.counters;
  }

  /** Executes up to `budget` costed operations (plus any free markers between them). Returns ops executed. */
  advance(budget: number): number {
    let spent = 0;
    while (spent < budget && !this.done) {
      const op = this.pending ?? this.next();
      this.pending = null;
      if (op === null) break;
      if (this.apply(op)) spent++;
    }
    if (spent > 0) this.pullFreeOps();
    this.ops += spent;
    return spent;
  }

  /** Visits the highlighted recent operations, oldest first. */
  forEachRecent(visit: (kind: MarkKind, i: number, j: number) => void): void {
    for (let k = 0; k < this.recentCount; k++) {
      const slot =
        (this.recentHead - this.recentCount + k + RECENT_CAPACITY) %
        RECENT_CAPACITY;
      visit(
        this.recentKind[slot] as MarkKind,
        this.recentI[slot],
        this.recentJ[slot],
      );
    }
  }

  private next(): SortOp | null {
    const result = this.stream.next();
    if (result.done) {
      this.finish();
      return null;
    }
    return result.value;
  }

  /** Applies free markers eagerly so completion is detected as soon as the last costed op runs. */
  private pullFreeOps(): void {
    while (!this.done && this.pending === null) {
      const op = this.next();
      if (op === null) return;
      if (op.type === 'pivot' || op.type === 'sorted') this.apply(op);
      else this.pending = op;
    }
  }

  private finish(): void {
    this.done = true;
    this.sorted.fill(1);
    this.pivot = -1;
    this.recentCount = 0;
  }

  private remember(kind: MarkKind, i: number, j: number): void {
    this.recentKind[this.recentHead] = kind;
    this.recentI[this.recentHead] = i;
    this.recentJ[this.recentHead] = j;
    this.recentHead = (this.recentHead + 1) % RECENT_CAPACITY;
    this.recentCount = Math.min(RECENT_CAPACITY, this.recentCount + 1);
  }

  /** Returns true when the op is costed. */
  private apply(op: SortOp): boolean {
    switch (op.type) {
      case 'compare':
        this.remember(MARK_COMPARE, op.i, op.j);
        return true;
      case 'read':
        this.remember(MARK_COMPARE, op.i, -1);
        return true;
      case 'swap': {
        const t = this.values[op.i];
        this.values[op.i] = this.values[op.j];
        this.values[op.j] = t;
        this.remember(MARK_WRITE, op.i, op.j);
        return true;
      }
      case 'write':
        this.values[op.i] = op.value;
        this.remember(MARK_WRITE, op.i, -1);
        return true;
      case 'auxRead':
      case 'auxWrite':
        return true;
      case 'pivot':
        this.pivot = op.i;
        return false;
      case 'sorted':
        this.sorted.fill(1, op.from, op.to);
        return false;
    }
  }
}

/** Finish places for a race: runners ranked by total operations (all lanes share one ops/frame budget). */
export function racePlaces(
  runners: readonly SortRunner[],
): Map<SortRunner, number> {
  const finished = runners.filter((r) => r.done).sort((x, y) => x.ops - y.ops);
  const places = new Map<SortRunner, number>();
  finished.forEach((runner, index) => {
    const previous = finished[index - 1];
    places.set(
      runner,
      previous && previous.ops === runner.ops
        ? (places.get(previous) ?? index + 1)
        : index + 1,
    );
  });
  return places;
}
