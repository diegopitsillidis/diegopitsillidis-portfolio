import { racePlaces, SortRunner } from '../engine/runner';
import {
  BudgetAccumulator,
  FRAME_MS,
  MAX_OPS_PER_FRAME,
  MIN_OPS_PER_FRAME,
  opsPerFrameFromSlider,
  sliderFromOpsPerFrame,
} from '../engine/speed';
import { DISTRIBUTIONS, generateInput } from '../input';
import { ALGORITHMS, getAlgorithm, visualSize } from '../registry';

describe('SortRunner', () => {
  test.each(ALGORITHMS.map((info) => [info.name, info] as const))(
    '%s: applying the op stream to the render copy yields the sorted array',
    (_name, info) => {
      const input = generateInput('random', visualSize(info, 48), 3);
      const runner = new SortRunner(info, input);
      while (!runner.done) runner.advance(1000);
      expect(Array.from(runner.values)).toEqual(
        input.slice().sort((x, y) => x - y),
      );
      expect(Array.from(runner.sorted).every((flag) => flag === 1)).toBe(true);
      const c = runner.counters;
      expect(runner.ops).toBe(c.comparisons + c.swaps + c.writes + c.reads);
    },
  );

  test('advance(1) executes exactly one costed operation', () => {
    const runner = new SortRunner(getAlgorithm('bubble'), [3, 2, 1]);
    expect(runner.advance(1)).toBe(1);
    expect(runner.counters.comparisons).toBe(1);
    expect(runner.advance(1)).toBe(1);
    expect(runner.counters.swaps).toBe(1);
    expect(Array.from(runner.values)).toEqual([2, 3, 1]);
  });

  test('detects completion as soon as the last operation runs', () => {
    const runner = new SortRunner(getAlgorithm('insertion'), [1, 2, 3]);
    runner.advance(1);
    expect(runner.done).toBe(false);
    runner.advance(1);
    runner.advance(1);
    runner.advance(1);
    expect(runner.done).toBe(true);
    expect(runner.ops).toBe(4);
  });

  test('an empty input is done immediately', () => {
    expect(new SortRunner(getAlgorithm('mergeTopDown'), []).done).toBe(true);
  });

  test('tracks recent operations for highlighting', () => {
    const runner = new SortRunner(getAlgorithm('bubble'), [2, 1, 3]);
    runner.advance(2);
    const seen: Array<[number, number, number]> = [];
    runner.forEachRecent((kind, i, j) => seen.push([kind, i, j]));
    expect(seen).toEqual([
      [1, 0, 1],
      [2, 0, 1],
    ]);
  });
});

describe('racePlaces', () => {
  test('ranks finished runners by operations, sharing places on ties', () => {
    const input = generateInput('random', 32, 9);
    const [bubble, insertion, heap, twin] = (
      ['bubble', 'insertion', 'heap', 'heap'] as const
    ).map((id) => new SortRunner(getAlgorithm(id), input));
    heap.advance(Infinity);
    const partial = racePlaces([bubble, insertion, heap, twin]);
    expect(partial.get(heap)).toBe(1);
    expect(partial.has(bubble)).toBe(false);
    for (const runner of [bubble, insertion, twin]) runner.advance(Infinity);
    const places = racePlaces([bubble, insertion, heap, twin]);
    expect(places.get(twin)).toBe(places.get(heap));
    const byOps = [bubble, insertion, heap].sort((x, y) => x.ops - y.ops);
    const placeOf = (r: SortRunner) => places.get(r) ?? 0;
    expect(placeOf(byOps[0])).toBeLessThan(placeOf(byOps[1]));
    expect(placeOf(byOps[1])).toBeLessThan(placeOf(byOps[2]));
  });
});

describe('speed', () => {
  test('slider maps logarithmically across the full range and round-trips', () => {
    expect(opsPerFrameFromSlider(0)).toBeCloseTo(MIN_OPS_PER_FRAME);
    expect(opsPerFrameFromSlider(1)).toBeCloseTo(MAX_OPS_PER_FRAME);
    expect(
      opsPerFrameFromSlider(0.5) / opsPerFrameFromSlider(0.25),
    ).toBeCloseTo(opsPerFrameFromSlider(0.75) / opsPerFrameFromSlider(0.5));
    expect(sliderFromOpsPerFrame(opsPerFrameFromSlider(0.42))).toBeCloseTo(
      0.42,
    );
  });

  test('budget accumulator scales with frame time and carries fractions', () => {
    const acc = new BudgetAccumulator();
    expect(acc.take(100, FRAME_MS)).toBe(100);
    expect(acc.take(100, FRAME_MS * 2)).toBe(200);
    let total = 0;
    for (let i = 0; i < 8; i++) total += acc.take(0.25, FRAME_MS);
    expect(total).toBe(2);
    expect(acc.take(100, 10_000)).toBeLessThanOrEqual(300);
  });
});

describe('generateInput', () => {
  test.each(DISTRIBUTIONS.map((d) => [d.id] as const))(
    '%s is deterministic and positive',
    (distribution) => {
      const a = generateInput(distribution, 100, 42);
      expect(a).toEqual(generateInput(distribution, 100, 42));
      expect(a).toHaveLength(100);
      expect(a.every((v) => Number.isInteger(v) && v >= 1 && v <= 100)).toBe(
        true,
      );
    },
  );

  test('different seeds give different random arrays', () => {
    expect(generateInput('random', 50, 1)).not.toEqual(
      generateInput('random', 50, 2),
    );
  });

  test('reversed is strictly descending', () => {
    expect(generateInput('reversed', 5, 0)).toEqual([5, 4, 3, 2, 1]);
  });
});
