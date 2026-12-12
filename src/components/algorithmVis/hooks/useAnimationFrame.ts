import { useEffect, useRef } from 'react';
import { FRAME_MS } from '../../../algorithms/sorting/engine/speed';

/**
 * Calls `onFrame(frameMs)` on every animation frame while `enabled`. The latest callback is read
 * through a ref, so the loop never runs a stale closure and is not restarted on every render.
 */
export function useAnimationFrame(
  onFrame: (frameMs: number) => void,
  enabled: boolean,
): void {
  const callbackRef = useRef(onFrame);
  useEffect(() => {
    callbackRef.current = onFrame;
  });

  useEffect(() => {
    if (!enabled || typeof requestAnimationFrame === 'undefined') return;
    let handle = 0;
    let last: number | null = null;
    const tick = (now: number) => {
      const frameMs = last === null ? FRAME_MS : now - last;
      last = now;
      callbackRef.current(frameMs);
      handle = requestAnimationFrame(tick);
    };
    handle = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(handle);
  }, [enabled]);
}
