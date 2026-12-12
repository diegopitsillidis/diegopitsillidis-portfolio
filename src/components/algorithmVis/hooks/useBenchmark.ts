import { useCallback, useEffect, useRef, useState } from 'react';
import { createBenchWorker } from '../../../algorithms/sorting/bench/createBenchWorker';
import type {
  BenchMessage,
  BenchRequest,
  BenchRow,
} from '../../../algorithms/sorting/bench/protocol';
import type { AlgorithmId } from '../../../algorithms/sorting/types';

export interface BenchmarkState {
  readonly status: 'idle' | 'running' | 'done';
  readonly rows: readonly BenchRow[];
  readonly current: AlgorithmId | null;
  readonly request: BenchRequest | null;
}

const IDLE: BenchmarkState = {
  status: 'idle',
  rows: [],
  current: null,
  request: null,
};

/** Runs benchmarks in a Web Worker so the page never blocks; cancelling terminates the worker. */
export function useBenchmark() {
  const [state, setState] = useState<BenchmarkState>(IDLE);
  const workerRef = useRef<Worker | null>(null);
  const supported = typeof Worker !== 'undefined';

  const stopWorker = useCallback(() => {
    workerRef.current?.terminate();
    workerRef.current = null;
  }, []);

  const start = useCallback(
    (request: BenchRequest) => {
      stopWorker();
      const worker = createBenchWorker();
      if (!worker) return;
      workerRef.current = worker;
      setState({ status: 'running', rows: [], current: null, request });
      worker.onmessage = (event: MessageEvent<BenchMessage>) => {
        const message = event.data;
        if (message.type === 'started') {
          setState((s) => ({ ...s, current: message.id }));
        } else if (message.type === 'row') {
          setState((s) => ({ ...s, rows: [...s.rows, message.row] }));
        } else {
          setState((s) => ({ ...s, status: 'done', current: null }));
          stopWorker();
        }
      };
      worker.postMessage(request);
    },
    [stopWorker],
  );

  const cancel = useCallback(() => {
    stopWorker();
    setState((s) => ({
      ...s,
      status: s.rows.length > 0 ? 'done' : 'idle',
      current: null,
    }));
  }, [stopWorker]);

  useEffect(() => stopWorker, [stopWorker]);

  return { state, supported, start, cancel };
}
