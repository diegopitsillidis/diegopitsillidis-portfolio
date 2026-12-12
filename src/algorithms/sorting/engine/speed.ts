/** Speed is an operation budget per 60 Hz frame, mapped from a 0..1 slider on a log scale. */
export const MIN_OPS_PER_FRAME = 0.25;
export const MAX_OPS_PER_FRAME = 20_000;
export const FRAME_MS = 1000 / 60;
/** Frames longer than this (tab switches, debugger pauses) are clamped so runs don't jump. */
const MAX_FRAME_MS = 50;

const LOG_MIN = Math.log(MIN_OPS_PER_FRAME);
const LOG_RANGE = Math.log(MAX_OPS_PER_FRAME) - LOG_MIN;

export function opsPerFrameFromSlider(t: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  return Math.exp(LOG_MIN + clamped * LOG_RANGE);
}

export function sliderFromOpsPerFrame(ops: number): number {
  const clamped = Math.min(MAX_OPS_PER_FRAME, Math.max(MIN_OPS_PER_FRAME, ops));
  return (Math.log(clamped) - LOG_MIN) / LOG_RANGE;
}

export function formatOpsPerFrame(ops: number): string {
  if (ops < 1) return `1 op / ${Math.round(1 / ops)} frames`;
  const rounded = ops < 10 ? Math.round(ops * 10) / 10 : Math.round(ops);
  return `${rounded.toLocaleString('en-US')} ops / frame`;
}

/**
 * Turns elapsed time into whole operations to execute. The budget scales with the frame's
 * duration (normalised to 60 Hz) so speed is the same on 60 Hz and 120 Hz displays, and the
 * fractional remainder carries over, so budgets below one op per frame still progress.
 */
export class BudgetAccumulator {
  private carry = 0;

  take(opsPerFrame: number, frameMs: number): number {
    const dt = Math.min(MAX_FRAME_MS, Math.max(0, frameMs));
    this.carry += opsPerFrame * (dt / FRAME_MS);
    const whole = Math.floor(this.carry);
    this.carry -= whole;
    return whole;
  }

  reset(): void {
    this.carry = 0;
  }
}

/** Clamps a raw frame duration the same way the accumulator does (for elapsed-time accounting). */
export function clampFrameMs(frameMs: number): number {
  return Math.min(MAX_FRAME_MS, Math.max(0, frameMs));
}
