import { useEffect, useRef } from 'react';
import type { FrameBus } from '../../algorithms/sorting/engine/frameBus';
import type { SortRunner } from '../../algorithms/sorting/engine/runner';
import { drawBars, readPalette } from './drawBars';

interface BarCanvasProps {
  readonly runner: SortRunner;
  readonly bus: FrameBus;
  readonly label: string;
  readonly className?: string;
}

/**
 * Canvas bar chart for one runner. Sized from its CSS box via ResizeObserver, scaled by
 * devicePixelRatio, and redrawn whenever the frame bus fires.
 */
export default function BarCanvas({
  runner,
  bus,
  label,
  className,
}: BarCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const states = new Uint8Array(runner.size);
    let palette = readPalette(canvas);
    let pixelRatio = 1;
    const draw = () =>
      drawBars(
        ctx,
        runner,
        palette,
        canvas.width,
        canvas.height,
        pixelRatio,
        states,
      );
    const resize = () => {
      pixelRatio = window.devicePixelRatio || 1;
      const width = Math.round(canvas.clientWidth * pixelRatio);
      const height = Math.round(canvas.clientHeight * pixelRatio);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      palette = readPalette(canvas);
      draw();
    };
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    observer?.observe(canvas);
    resize();
    const unsubscribe = bus.subscribe(draw);
    return () => {
      unsubscribe();
      observer?.disconnect();
    };
  }, [runner, bus]);

  return (
    <canvas
      ref={canvasRef}
      className={`sv-canvas ${className ?? ''}`}
      role="img"
      aria-label={label}
    />
  );
}
