import {
  barsFormation,
  bottomUpMergeSortPasses,
  generateMaze,
  mazeFormation,
  shuffledValues,
  solveMaze,
} from './formations';

describe('bottomUpMergeSortPasses', () => {
  test('ends sorted and takes ceil(log2 n) passes', () => {
    for (const n of [1, 2, 7, 24, 48, 100]) {
      const input = shuffledValues(n, n * 13);
      const passes = bottomUpMergeSortPasses(input);
      expect(passes[passes.length - 1]).toEqual([...input].sort((a, b) => a - b));
      expect(passes.length - 1).toBe(n <= 1 ? 0 : Math.ceil(Math.log2(n)));
    }
  });

  test('each pass leaves runs of width 2^k sorted', () => {
    const passes = bottomUpMergeSortPasses(shuffledValues(48, 3));
    passes.forEach((arr, pass) => {
      const width = 2 ** pass;
      for (let lo = 0; lo < arr.length; lo += width) {
        const run = arr.slice(lo, lo + width);
        expect(run).toEqual([...run].sort((a, b) => a - b));
      }
    });
  });
});

describe('maze', () => {
  test('is a perfect maze: every cell reachable from the start', () => {
    const maze = generateMaze(17, 9, 42);
    for (let cell = 0; cell < 17 * 9; cell++) {
      expect(solveMaze(maze, 0, cell).length).toBeGreaterThan(0);
    }
  });

  test('BFS path is contiguous and goes from start to goal', () => {
    const maze = generateMaze(12, 8, 5);
    const path = solveMaze(maze, 0, 12 * 8 - 1);
    expect(path[0]).toBe(0);
    expect(path[path.length - 1]).toBe(12 * 8 - 1);
    for (let i = 1; i < path.length; i++) {
      const d = Math.abs(path[i] - path[i - 1]);
      expect(d === 1 || d === 12).toBe(true);
    }
  });

  test('formation stays inside its region', () => {
    const region = { minX: -1, maxX: 1, minY: -0.5, maxY: 0.5 };
    const { data } = mazeFormation(4096, region, 0.1, 9);
    for (let i = 0; i < 4096; i++) {
      expect(data[i * 4]).toBeGreaterThanOrEqual(region.minX - 0.02);
      expect(data[i * 4]).toBeLessThanOrEqual(region.maxX + 0.02);
      expect(data[i * 4 + 1]).toBeGreaterThanOrEqual(region.minY - 0.02);
      expect(data[i * 4 + 1]).toBeLessThanOrEqual(region.maxY + 0.02);
    }
  });
});

describe('barsFormation', () => {
  test('a particle keeps its bar value across orders, so only x changes', () => {
    const region = { minX: -1, maxX: 1, minY: 0, maxY: 1 };
    const order = shuffledValues(16, 1);
    const a = barsFormation(2048, order, region, () => 0);
    const b = barsFormation(2048, [...order].sort((x, y) => x - y), region, () => 0);
    for (let i = 0; i < 2048; i++) expect(a[i * 4 + 1]).toBeCloseTo(b[i * 4 + 1]);
  });
});
