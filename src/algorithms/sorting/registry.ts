import {
  bubbleSort,
  cocktailShakerSort,
  combSort,
  gnomeSort,
  oddEvenSort,
} from './algorithms/exchange';
import {
  binaryInsertionSort,
  insertionSort,
  shellSort,
} from './algorithms/insertion';
import {
  cycleSort,
  doubleSelectionSort,
  heapSort,
  pancakeSort,
  selectionSort,
} from './algorithms/selection';
import {
  mergeSortBottomUp,
  mergeSortTopDown,
  naturalMergeSort,
} from './algorithms/merge';
import {
  quickSort3Way,
  quickSortDualPivot,
  quickSortHoare,
  quickSortLomuto,
} from './algorithms/quick';
import { introSort, timSort } from './algorithms/hybrid';
import {
  bucketSort,
  countingSort,
  radixSortLsd,
  radixSortMsd,
} from './algorithms/distribution';
import { bitonicSort } from './algorithms/network';
import { bogoSort, stoogeSort } from './algorithms/impractical';
import type { SortAlgorithm } from './driver';
import type { AlgorithmId, Family } from './types';

export interface AlgorithmInfo {
  readonly id: AlgorithmId;
  readonly name: string;
  readonly family: Family;
  readonly best: string;
  readonly average: string;
  readonly worst: string;
  readonly space: string;
  readonly stable: boolean;
  readonly inPlace: boolean;
  /** True for comparison sorts; false for sorts that index by integer keys. */
  readonly comparison: boolean;
  readonly description: string;
  /** Largest n shown in the animation (pathological algorithms only). */
  readonly maxVisualN?: number;
  /** Largest n the benchmark will attempt; 0 means never benchmarked. */
  readonly maxBenchN?: number;
  readonly sort: SortAlgorithm;
}

/** Quadratic algorithms are benchmarked up to this n (beyond it a run takes minutes). */
export const QUADRATIC_BENCH_CAP = 10_000;

const N2 = 'O(n²)';
const NLOGN = 'O(n log n)';

export const ALGORITHMS: readonly AlgorithmInfo[] = [
  {
    id: 'bubble',
    name: 'Bubble sort',
    family: 'Exchange',
    best: 'O(n)',
    average: N2,
    worst: N2,
    space: 'O(1)',
    stable: true,
    inPlace: true,
    comparison: true,
    description:
      'Repeatedly swaps adjacent out-of-order pairs; stops early after a pass with no swaps.',
    maxBenchN: QUADRATIC_BENCH_CAP,
    sort: bubbleSort,
  },
  {
    id: 'cocktail',
    name: 'Cocktail shaker sort',
    family: 'Exchange',
    best: 'O(n)',
    average: N2,
    worst: N2,
    space: 'O(1)',
    stable: true,
    inPlace: true,
    comparison: true,
    description:
      'Bubble sort in both directions, so small elements near the end move left quickly.',
    maxBenchN: QUADRATIC_BENCH_CAP,
    sort: cocktailShakerSort,
  },
  {
    id: 'oddEven',
    name: 'Odd–even sort',
    family: 'Exchange',
    best: 'O(n)',
    average: N2,
    worst: N2,
    space: 'O(1)',
    stable: true,
    inPlace: true,
    comparison: true,
    description:
      'Alternates compare-swaps on odd and even adjacent pairs; every pair in a pass is independent.',
    maxBenchN: QUADRATIC_BENCH_CAP,
    sort: oddEvenSort,
  },
  {
    id: 'comb',
    name: 'Comb sort',
    family: 'Exchange',
    best: NLOGN,
    average: '≈ n log n (empirical)',
    worst: N2,
    space: 'O(1)',
    stable: false,
    inPlace: true,
    comparison: true,
    description:
      'Bubble sort over a shrinking gap (÷1.3) that clears small values stuck at the end early.',
    sort: combSort,
  },
  {
    id: 'gnome',
    name: 'Gnome sort',
    family: 'Exchange',
    best: 'O(n)',
    average: N2,
    worst: N2,
    space: 'O(1)',
    stable: true,
    inPlace: true,
    comparison: true,
    description:
      'Walks forward while ordered and swaps backward otherwise, like insertion sort done with swaps.',
    maxBenchN: QUADRATIC_BENCH_CAP,
    sort: gnomeSort,
  },
  {
    id: 'insertion',
    name: 'Insertion sort',
    family: 'Insertion',
    best: 'O(n)',
    average: N2,
    worst: N2,
    space: 'O(1)',
    stable: true,
    inPlace: true,
    comparison: true,
    description:
      'Takes each element and shifts larger ones right until its slot opens up; excellent on nearly sorted data.',
    maxBenchN: QUADRATIC_BENCH_CAP,
    sort: insertionSort,
  },
  {
    id: 'binaryInsertion',
    name: 'Binary insertion sort',
    family: 'Insertion',
    best: NLOGN,
    average: N2,
    worst: N2,
    space: 'O(1)',
    stable: true,
    inPlace: true,
    comparison: true,
    description:
      'Insertion sort that binary-searches the slot: O(n log n) comparisons but still O(n²) moves.',
    maxBenchN: QUADRATIC_BENCH_CAP,
    sort: binaryInsertionSort,
  },
  {
    id: 'shell',
    name: 'Shell sort (Ciura)',
    family: 'Insertion',
    best: NLOGN,
    average: '≈ O(n^1.3)',
    worst: 'unknown (Ciura gaps)',
    space: 'O(1)',
    stable: false,
    inPlace: true,
    comparison: true,
    description:
      'Gapped insertion sort over Ciura’s empirical gap sequence, finishing with a plain insertion pass.',
    sort: shellSort,
  },
  {
    id: 'selection',
    name: 'Selection sort',
    family: 'Selection',
    best: N2,
    average: N2,
    worst: N2,
    space: 'O(1)',
    stable: false,
    inPlace: true,
    comparison: true,
    description:
      'Scans the unsorted part for its minimum and swaps it to the front: always n(n−1)/2 comparisons, at most n−1 swaps.',
    maxBenchN: QUADRATIC_BENCH_CAP,
    sort: selectionSort,
  },
  {
    id: 'doubleSelection',
    name: 'Double selection sort',
    family: 'Selection',
    best: N2,
    average: N2,
    worst: N2,
    space: 'O(1)',
    stable: false,
    inPlace: true,
    comparison: true,
    description:
      'Finds both the minimum and the maximum in each pass and places them at both ends.',
    maxBenchN: QUADRATIC_BENCH_CAP,
    sort: doubleSelectionSort,
  },
  {
    id: 'cycle',
    name: 'Cycle sort',
    family: 'Selection',
    best: N2,
    average: N2,
    worst: N2,
    space: 'O(1)',
    stable: false,
    inPlace: true,
    comparison: true,
    description:
      'Counts each element’s final rank and rotates permutation cycles, writing every element at most once.',
    maxBenchN: QUADRATIC_BENCH_CAP,
    sort: cycleSort,
  },
  {
    id: 'pancake',
    name: 'Pancake sort',
    family: 'Selection',
    best: N2,
    average: N2,
    worst: N2,
    space: 'O(1)',
    stable: false,
    inPlace: true,
    comparison: true,
    description:
      'Only allowed to reverse prefixes: flips the maximum to the top, then down to its final place.',
    maxBenchN: QUADRATIC_BENCH_CAP,
    sort: pancakeSort,
  },
  {
    id: 'heap',
    name: 'Heapsort',
    family: 'Selection',
    best: NLOGN,
    average: NLOGN,
    worst: NLOGN,
    space: 'O(1)',
    stable: false,
    inPlace: true,
    comparison: true,
    description:
      'Builds a max-heap in place, then repeatedly swaps the root to the end and sifts down.',
    sort: heapSort,
  },
  {
    id: 'mergeTopDown',
    name: 'Merge sort (top-down)',
    family: 'Merge',
    best: NLOGN,
    average: NLOGN,
    worst: NLOGN,
    space: 'O(n)',
    stable: true,
    inPlace: false,
    comparison: true,
    description:
      'Recursively sorts each half, then merges the two halves through an auxiliary buffer.',
    sort: mergeSortTopDown,
  },
  {
    id: 'mergeBottomUp',
    name: 'Merge sort (bottom-up)',
    family: 'Merge',
    best: NLOGN,
    average: NLOGN,
    worst: NLOGN,
    space: 'O(n)',
    stable: true,
    inPlace: false,
    comparison: true,
    description:
      'Merges runs of width 1, 2, 4, … iteratively, with no recursion.',
    sort: mergeSortBottomUp,
  },
  {
    id: 'mergeNatural',
    name: 'Natural merge sort',
    family: 'Merge',
    best: 'O(n)',
    average: NLOGN,
    worst: NLOGN,
    space: 'O(n)',
    stable: true,
    inPlace: false,
    comparison: true,
    description:
      'Merges the ascending runs already present in the input, so presorted data costs one scan.',
    sort: naturalMergeSort,
  },
  {
    id: 'quickLomuto',
    name: 'Quicksort (Lomuto)',
    family: 'Quicksort',
    best: NLOGN,
    average: NLOGN,
    worst: N2,
    space: 'O(log n) expected',
    stable: false,
    inPlace: true,
    comparison: true,
    description:
      'Random pivot, Lomuto partition (CLRS); simple, but many duplicate keys push it toward O(n²).',
    sort: quickSortLomuto,
  },
  {
    id: 'quickHoare',
    name: 'Quicksort (Hoare, median-of-3)',
    family: 'Quicksort',
    best: NLOGN,
    average: NLOGN,
    worst: N2,
    space: 'O(log n) expected',
    stable: false,
    inPlace: true,
    comparison: true,
    description:
      'Two inward-moving scanners swap misplaced pairs around a median-of-three pivot; fewer swaps than Lomuto.',
    sort: quickSortHoare,
  },
  {
    id: 'quick3Way',
    name: '3-way quicksort (Dijkstra)',
    family: 'Quicksort',
    best: 'O(n)',
    average: NLOGN,
    worst: N2,
    space: 'O(log n) expected',
    stable: false,
    inPlace: true,
    comparison: true,
    description:
      'Partitions into less / equal / greater, so inputs with few distinct keys sort in near-linear time.',
    sort: quickSort3Way,
  },
  {
    id: 'quickDualPivot',
    name: 'Dual-pivot quicksort',
    family: 'Quicksort',
    best: NLOGN,
    average: NLOGN,
    worst: N2,
    space: 'O(log n) expected',
    stable: false,
    inPlace: true,
    comparison: true,
    description:
      'Yaroslavskiy’s scheme from Java 7: two pivots split the range into three parts per pass.',
    sort: quickSortDualPivot,
  },
  {
    id: 'intro',
    name: 'Introsort',
    family: 'Hybrid',
    best: NLOGN,
    average: NLOGN,
    worst: NLOGN,
    space: 'O(log n)',
    stable: false,
    inPlace: true,
    comparison: true,
    description:
      'Quicksort that falls back to heapsort when recursion gets too deep and to insertion sort for small ranges (C++ std::sort).',
    sort: introSort,
  },
  {
    id: 'tim',
    name: 'Timsort',
    family: 'Hybrid',
    best: 'O(n)',
    average: NLOGN,
    worst: NLOGN,
    space: 'O(n)',
    stable: true,
    inPlace: false,
    comparison: true,
    description:
      'Finds natural runs, extends short ones with binary insertion, and merges them under stack invariants (Python, Java objects). No galloping here.',
    sort: timSort,
  },
  {
    id: 'counting',
    name: 'Counting sort',
    family: 'Distribution',
    best: 'O(n + k)',
    average: 'O(n + k)',
    worst: 'O(n + k)',
    space: 'O(n + k)',
    stable: true,
    inPlace: false,
    comparison: false,
    description:
      'Counts each integer key, prefix-sums the counts into positions, and scatters elements stably. k = key range.',
    sort: countingSort,
  },
  {
    id: 'radixLsd',
    name: 'Radix sort (LSD, base 10)',
    family: 'Distribution',
    best: 'O(d·n)',
    average: 'O(d·n)',
    worst: 'O(d·n)',
    space: 'O(n)',
    stable: true,
    inPlace: false,
    comparison: false,
    description:
      'One stable counting pass per decimal digit, from least to most significant. d = number of digits.',
    sort: radixSortLsd,
  },
  {
    id: 'radixMsd',
    name: 'Radix sort (MSD, base 10)',
    family: 'Distribution',
    best: 'O(n)',
    average: 'O(d·n)',
    worst: 'O(d·n)',
    space: 'O(n)',
    stable: true,
    inPlace: false,
    comparison: false,
    description:
      'Distributes by the most significant digit, then recurses into each of the ten buckets.',
    sort: radixSortMsd,
  },
  {
    id: 'bucket',
    name: 'Bucket sort',
    family: 'Distribution',
    best: 'O(n)',
    average: 'O(n)',
    worst: N2,
    space: 'O(n)',
    stable: true,
    inPlace: false,
    comparison: true,
    description:
      'Scatters keys into about n/8 equal-width buckets, then insertion-sorts each bucket.',
    sort: bucketSort,
  },
  {
    id: 'bitonic',
    name: 'Bitonic sort',
    family: 'Network',
    best: 'O(n log² n)',
    average: 'O(n log² n)',
    worst: 'O(n log² n)',
    space: 'O(1)',
    stable: false,
    inPlace: true,
    comparison: true,
    description:
      'A fixed sorting network (generalised to any n): identical comparisons for every input, ideal for parallel hardware.',
    sort: bitonicSort,
  },
  {
    id: 'stooge',
    name: 'Stooge sort',
    family: 'Impractical',
    best: 'O(n^2.71)',
    average: 'O(n^2.71)',
    worst: 'O(n^2.71)',
    space: 'O(log n)',
    stable: false,
    inPlace: true,
    comparison: true,
    description:
      'Sorts the first two thirds, the last two thirds, then the first two thirds again. Capped at n = 64.',
    maxVisualN: 64,
    maxBenchN: 0,
    sort: stoogeSort,
  },
  {
    id: 'bogo',
    name: 'Bogosort',
    family: 'Impractical',
    best: 'O(n)',
    average: 'O(n·n!)',
    worst: 'unbounded',
    space: 'O(1)',
    stable: false,
    inPlace: true,
    comparison: true,
    description:
      'Shuffles until the array happens to be sorted. Capped at n = 7, where it already needs thousands of shuffles.',
    maxVisualN: 7,
    maxBenchN: 0,
    sort: bogoSort,
  },
];

export const FAMILIES: readonly Family[] = [
  'Exchange',
  'Insertion',
  'Selection',
  'Merge',
  'Quicksort',
  'Hybrid',
  'Distribution',
  'Network',
  'Impractical',
];

const BY_ID = new Map<AlgorithmId, AlgorithmInfo>(
  ALGORITHMS.map((info) => [info.id, info]),
);

export function getAlgorithm(id: AlgorithmId): AlgorithmInfo {
  const info = BY_ID.get(id);
  if (!info) throw new Error(`Unknown sorting algorithm: ${id}`);
  return info;
}

export function algorithmsByFamily(): ReadonlyArray<{
  readonly family: Family;
  readonly algorithms: AlgorithmInfo[];
}> {
  return FAMILIES.map((family) => ({
    family,
    algorithms: ALGORITHMS.filter((a) => a.family === family),
  }));
}

/** The n an algorithm can actually animate at, given the requested size. */
export function visualSize(info: AlgorithmInfo, requested: number): number {
  return info.maxVisualN === undefined
    ? requested
    : Math.min(requested, info.maxVisualN);
}
