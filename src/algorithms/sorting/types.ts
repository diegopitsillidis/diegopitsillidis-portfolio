/**
 * Operation events emitted by an instrumented sort.
 *
 * "Costed" operations (compare, swap, write, read, auxRead, auxWrite) each count as exactly
 * one unit of work and increment exactly one counter. Markers (pivot, sorted) are free hints
 * for the renderer.
 *
 * Indices refer to the main array. `-1` means "no visible index" (for example a comparison
 * against a value held in a local variable, or against an auxiliary buffer).
 */
export type SortOp =
  | { readonly type: 'compare'; readonly i: number; readonly j: number }
  | { readonly type: 'swap'; readonly i: number; readonly j: number }
  | { readonly type: 'write'; readonly i: number; readonly value: number }
  | { readonly type: 'read'; readonly i: number }
  | { readonly type: 'auxRead' }
  | { readonly type: 'auxWrite' }
  | { readonly type: 'pivot'; readonly i: number }
  | { readonly type: 'sorted'; readonly from: number; readonly to: number };

export type SortOpType = SortOp['type'];

/** A generator that emits operations and finally returns `R` (used for helpers such as partition). */
export type Ops<R = void> = Generator<SortOp, R, undefined>;

/**
 * An algorithm body. Besides operations it may yield a nested `AlgoGen` to recurse: the driver
 * runs nested generators on an explicit stack, so recursion depth never adds per-operation
 * overhead (a `yield*` chain costs O(depth) per resumed operation) and cannot overflow the call stack.
 */
export type AlgoGen = Generator<SortOp | AlgoGen, void, undefined>;

export interface OpCounters {
  comparisons: number;
  swaps: number;
  writes: number;
  reads: number;
}

export type Family =
  | 'Exchange'
  | 'Insertion'
  | 'Selection'
  | 'Merge'
  | 'Quicksort'
  | 'Hybrid'
  | 'Distribution'
  | 'Network'
  | 'Impractical';

export type AlgorithmId =
  | 'bubble'
  | 'cocktail'
  | 'oddEven'
  | 'comb'
  | 'gnome'
  | 'insertion'
  | 'binaryInsertion'
  | 'shell'
  | 'selection'
  | 'doubleSelection'
  | 'cycle'
  | 'pancake'
  | 'heap'
  | 'mergeTopDown'
  | 'mergeBottomUp'
  | 'mergeNatural'
  | 'quickLomuto'
  | 'quickHoare'
  | 'quick3Way'
  | 'quickDualPivot'
  | 'intro'
  | 'tim'
  | 'counting'
  | 'radixLsd'
  | 'radixMsd'
  | 'bucket'
  | 'bitonic'
  | 'stooge'
  | 'bogo';
