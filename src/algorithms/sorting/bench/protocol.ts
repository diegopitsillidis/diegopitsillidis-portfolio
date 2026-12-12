import type { Distribution } from '../input';
import type { AlgorithmId, OpCounters } from '../types';

export const BENCH_SIZES: readonly number[] = [1_000, 10_000, 100_000];

export interface BenchRequest {
  readonly type: 'run';
  readonly ids: readonly AlgorithmId[];
  readonly n: number;
  readonly distribution: Distribution;
  readonly seed: number;
}

export type BenchRow =
  | {
      readonly id: AlgorithmId;
      readonly status: 'ok';
      readonly medianMs: number;
      readonly runs: number;
      readonly counters: OpCounters;
      readonly ops: number;
    }
  | {
      readonly id: AlgorithmId;
      readonly status: 'skipped';
      readonly reason: string;
    }
  | {
      readonly id: AlgorithmId;
      readonly status: 'timeout';
      readonly limitMs: number;
    };

export type BenchMessage =
  | { readonly type: 'started'; readonly id: AlgorithmId }
  | { readonly type: 'row'; readonly row: BenchRow }
  | { readonly type: 'done' };
