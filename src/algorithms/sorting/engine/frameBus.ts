/** Minimal pub-sub used to tell imperative renderers (canvases) that runner state changed. */
export class FrameBus {
  private readonly listeners = new Set<() => void>();

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  emit(): void {
    this.listeners.forEach((listener) => listener());
  }
}
