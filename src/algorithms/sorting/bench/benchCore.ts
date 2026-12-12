import { runAlgorithm } from '../driver';
import { generateInput } from '../input';
import { SortArray } from '../instrumented';
import { getAlgorithm, type AlgorithmInfo } from '../registry';
import type { BenchMessage, BenchRequest, BenchRow } from './protocol';

/** A single run is abandoned after this long (e.g. quicksort variants on degenerate inputs). */
export const RUN_TIME_LIMIT_MS = 8_000;
const CLOCK_CHECK_INTERVAL = 4096;
/** Once an algorithm has used this much time, no further repeat runs are started. */
const REPEAT_BUDGET_MS = 2_000;

/** Maximum repeat runs per algorithm (fewer for slow ones, see REPEAT_BUDGET_MS). */
export function runsFor(n: number): number {
  return n >= 100_000 ? 3 : 5;
}

export function skipReason(info: AlgorithmInfo, n: number): string | null {
  if (info.maxBenchN === undefined || n <= info.maxBenchN) return null;
  if (info.maxBenchN === 0) return 'Impractical at any benchmark size';
  return `${info.worst} — skipped above n = ${info.maxBenchN.toLocaleString('en-US')}`;
}

function median(values: number[]): number {
  const sorted = values.slice().sort((x, y) => x - y);
  const mid = sorted.length >> 1;
  return sorted.length % 2 === 1
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

function isSortedAscending(values: readonly number[]): boolean {
  for (let i = 1; i < values.length; i++)
    if (values[i - 1] > values[i]) return false;
  return true;
}

/**
 * Times the same instrumented generator code the animation uses, draining it without rendering.
 * Every algorithm pays the same per-operation overhead, so the comparison is consistent.
 */
export function benchmarkAlgorithm(
  info: AlgorithmInfo,
  input: readonly number[],
  runs: number,
  now: () => number = () => performance.now(),
  timeLimitMs = RUN_TIME_LIMIT_MS,
): BenchRow {
  const reason = skipReason(info, input.length);
  if (reason !== null) return { id: info.id, status: 'skipped', reason };
  const times: number[] = [];
  let last: SortArray<number> | null = null;
  let ops = 0;
  for (let run = 0; run < runs; run++) {
    const array = SortArray.from(input, (v: number) => v);
    const stream = runAlgorithm(info.sort, array);
    const start = now();
    let count = 0;
    let step = stream.next();
    while (!step.done) {
      const type = step.value.type;
      if (type !== 'pivot' && type !== 'sorted') count++;
      if (count % CLOCK_CHECK_INTERVAL === 0 && now() - start > timeLimitMs) {
        return { id: info.id, status: 'timeout', limitMs: timeLimitMs };
      }
      step = stream.next();
    }
    times.push(now() - start);
    if (!isSortedAscending(array.snapshot()))
      throw new Error(`${info.name} produced unsorted output`);
    last = array;
    ops = count;
    if (times.reduce((sum, t) => sum + t, 0) > REPEAT_BUDGET_MS) break;
  }
  const counters = last
    ? { ...last.counters }
    : { comparisons: 0, swaps: 0, writes: 0, reads: 0 };
  return {
    id: info.id,
    status: 'ok',
    medianMs: median(times),
    runs: times.length,
    counters,
    ops,
  };
}

/** Runs a whole benchmark request, reporting progress through `post`. */
export function runBenchmark(
  request: BenchRequest,
  post: (message: BenchMessage) => void,
): void {
  const input = generateInput(request.distribution, request.n, request.seed);
  const runs = runsFor(request.n);
  for (const id of request.ids) {
    post({ type: 'started', id });
    post({
      type: 'row',
      row: benchmarkAlgorithm(getAlgorithm(id), input, runs),
    });
  }
  post({ type: 'done' });
}
