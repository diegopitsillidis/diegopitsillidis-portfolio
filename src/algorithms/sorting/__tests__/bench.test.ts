import {
  benchmarkAlgorithm,
  runBenchmark,
  skipReason,
} from '../bench/benchCore';
import type { BenchMessage } from '../bench/protocol';
import { generateInput } from '../input';
import { getAlgorithm, QUADRATIC_BENCH_CAP } from '../registry';

describe('benchmark core', () => {
  test('reports the median time, counters and op total', () => {
    let tick = 0;
    const clock = () => (tick += 1);
    const input = generateInput('random', 200, 5);
    const row = benchmarkAlgorithm(getAlgorithm('heap'), input, 3, clock);
    expect(row.status).toBe('ok');
    if (row.status !== 'ok') return;
    expect(row.runs).toBe(3);
    expect(row.medianMs).toBeGreaterThan(0);
    const c = row.counters;
    expect(row.ops).toBe(c.comparisons + c.swaps + c.writes + c.reads);
  });

  test('skips quadratic algorithms above their cap and impractical ones always', () => {
    expect(skipReason(getAlgorithm('bubble'), QUADRATIC_BENCH_CAP)).toBeNull();
    expect(skipReason(getAlgorithm('bubble'), QUADRATIC_BENCH_CAP + 1)).toMatch(
      /skipped above/,
    );
    expect(skipReason(getAlgorithm('bogo'), 1000)).toMatch(/Impractical/);
    expect(skipReason(getAlgorithm('mergeTopDown'), 100_000)).toBeNull();
  });

  test('abandons runs that exceed the time limit', () => {
    let tick = 0;
    const clock = () => (tick += 1000);
    const row = benchmarkAlgorithm(
      getAlgorithm('bubble'),
      generateInput('reversed', 500, 1),
      1,
      clock,
      5,
    );
    expect(row.status).toBe('timeout');
  });

  test('runBenchmark posts started/row per algorithm then done', () => {
    const messages: BenchMessage[] = [];
    runBenchmark(
      {
        type: 'run',
        ids: ['insertion', 'stooge'],
        n: 1000,
        distribution: 'nearlySorted',
        seed: 1,
      },
      (m) => messages.push(m),
    );
    expect(messages.map((m) => m.type)).toEqual([
      'started',
      'row',
      'started',
      'row',
      'done',
    ]);
    const rows = messages.filter(
      (m): m is Extract<BenchMessage, { type: 'row' }> => m.type === 'row',
    );
    expect(rows[0].row.status).toBe('ok');
    expect(rows[1].row.status).toBe('skipped');
  });
});
