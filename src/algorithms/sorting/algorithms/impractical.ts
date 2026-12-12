import type { SortArray } from '../instrumented';
import type { AlgoGen, Ops } from '../types';

/** Stooge sort: sort the first 2/3, the last 2/3, then the first 2/3 again. O(n^2.71). */
export function* stoogeSort<T>(a: SortArray<T>): AlgoGen {
  function* sort(i: number, j: number): AlgoGen {
    if ((yield* a.cmp(i, j)) > 0) yield* a.swap(i, j);
    const size = j - i + 1;
    if (size <= 2) return;
    const third = Math.floor(size / 3);
    yield sort(i, j - third);
    yield sort(i + third, j);
    yield sort(i, j - third);
  }
  if (a.length > 1) yield sort(0, a.length - 1);
}

function* isSorted<T>(a: SortArray<T>): Ops<boolean> {
  for (let i = 1; i < a.length; i++)
    if ((yield* a.cmp(i - 1, i)) > 0) return false;
  return true;
}

/** Bogosort: shuffle (Fisher–Yates) until sorted. Expected O(n·n!) — only for tiny n. */
export function* bogoSort<T>(a: SortArray<T>): AlgoGen {
  while (!(yield* isSorted(a))) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(a.random() * (i + 1));
      if (j !== i) yield* a.swap(i, j);
    }
  }
}
