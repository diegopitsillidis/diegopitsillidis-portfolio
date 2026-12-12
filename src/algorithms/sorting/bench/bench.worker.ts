import { runBenchmark } from './benchCore';
import type { BenchMessage, BenchRequest } from './protocol';

interface WorkerScope {
  onmessage: ((event: MessageEvent<BenchRequest>) => void) | null;
  postMessage(message: BenchMessage): void;
}

const scope = self as unknown as WorkerScope;

scope.onmessage = (event) => {
  runBenchmark(event.data, (message) => scope.postMessage(message));
};
