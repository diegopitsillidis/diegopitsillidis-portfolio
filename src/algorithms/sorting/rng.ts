/** Mulberry32: a small, fast, seedable PRNG returning floats in [0, 1). */
export function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Derives a fresh seed from the previous one (for "new input"). */
export function nextSeed(seed: number): number {
  return Math.floor(createRng(seed ^ 0x9e3779b9)() * 0xffffffff) >>> 0;
}
