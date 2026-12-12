import type { SortArray } from './instrumented';
import type { AlgoGen, Ops, SortOp } from './types';

export type SortAlgorithm = <T>(a: SortArray<T>) => AlgoGen;

function isOp(step: SortOp | AlgoGen): step is SortOp {
  return 'type' in step;
}

/**
 * Runs an algorithm as a flat stream of operations. Nested generators yielded by the algorithm
 * (its recursive calls) are executed on an explicit stack, so per-operation cost is O(1)
 * regardless of recursion depth.
 */
export function* runAlgorithm<T>(
  sort: SortAlgorithm,
  array: SortArray<T>,
): Ops {
  const stack: AlgoGen[] = [sort(array)];
  while (stack.length > 0) {
    const result = stack[stack.length - 1].next();
    if (result.done) {
      stack.pop();
    } else if (isOp(result.value)) {
      yield result.value;
    } else {
      stack.push(result.value);
    }
  }
}
