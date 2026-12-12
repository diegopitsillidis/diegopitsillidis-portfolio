/** Starts the benchmark worker, or returns null where Web Workers are unavailable. */
export function createBenchWorker(): Worker | null {
  if (typeof Worker === 'undefined') return null;
  return new Worker(new URL('./bench.worker.ts', import.meta.url), {
    type: 'module',
  });
}
