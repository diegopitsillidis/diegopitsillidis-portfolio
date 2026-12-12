import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FrameBus } from '../../../algorithms/sorting/engine/frameBus';
import { SortRunner } from '../../../algorithms/sorting/engine/runner';
import {
  BudgetAccumulator,
  clampFrameMs,
} from '../../../algorithms/sorting/engine/speed';
import type { AlgorithmInfo } from '../../../algorithms/sorting/registry';
import { useAnimationFrame } from './useAnimationFrame';

export interface Lane {
  readonly info: AlgorithmInfo;
  readonly input: readonly number[];
}

export interface SortPlayback {
  readonly runners: readonly SortRunner[];
  readonly bus: FrameBus;
  readonly playing: boolean;
  readonly allDone: boolean;
  readonly toggle: () => void;
  readonly step: () => void;
  readonly reset: () => void;
}

function createRunners(lanes: readonly Lane[]): SortRunner[] {
  return lanes.map((lane) => new SortRunner(lane.info, lane.input));
}

/** React state for counters is refreshed at most this often while animating; canvases redraw every frame. */
const UI_REFRESH_MS = 100;

/**
 * Owns one SortRunner per lane and the requestAnimationFrame loop that advances them all with
 * the same operation budget per frame. Lanes must be memoised by the caller; a new lanes array
 * starts a new run (auto-playing when `autoPlay`), `reset` restarts the same lanes paused, and
 * toggling after completion replays them.
 */
export function useSortPlayback(
  lanes: readonly Lane[],
  opsPerFrame: number,
  autoPlay: boolean,
  visible: boolean,
): SortPlayback {
  const [run, setRun] = useState(() => ({
    lanes,
    runners: createRunners(lanes),
  }));
  const [playing, setPlaying] = useState(autoPlay);
  const [, setUiTick] = useState(0);
  const bus = useMemo(() => new FrameBus(), []);

  // New lanes start a new run. Adjusted during render (not in an effect) so no stale frame shows.
  if (run.lanes !== lanes) {
    setRun({ lanes, runners: createRunners(lanes) });
    setPlaying(autoPlay);
  }
  const runners = run.runners;

  const budget = useRef(new BudgetAccumulator());
  const opsPerFrameRef = useRef(opsPerFrame);
  const lastUiRefresh = useRef(0);
  useEffect(() => {
    opsPerFrameRef.current = opsPerFrame;
  }, [opsPerFrame]);
  useEffect(() => {
    budget.current.reset();
    bus.emit();
  }, [runners, bus]);

  const allDone = runners.every((runner) => runner.done);

  const onFrame = useCallback(
    (frameMs: number) => {
      const ops = budget.current.take(opsPerFrameRef.current, frameMs);
      const dt = clampFrameMs(frameMs);
      let finishedNow = false;
      let remaining = 0;
      for (const runner of runners) {
        if (runner.done) continue;
        const used = runner.advance(ops);
        // A lane that finishes mid-frame is only charged for the part of the frame it used.
        runner.elapsedMs += ops === 0 ? dt : dt * (used / ops);
        if (runner.done) finishedNow = true;
        else remaining++;
      }
      bus.emit();
      const now =
        typeof performance === 'undefined' ? Date.now() : performance.now();
      if (finishedNow || now - lastUiRefresh.current >= UI_REFRESH_MS) {
        lastUiRefresh.current = now;
        setUiTick((t) => t + 1);
      }
      if (remaining === 0) setPlaying(false);
    },
    [runners, bus],
  );

  const restart = useCallback((play: boolean) => {
    setRun((current) => ({
      lanes: current.lanes,
      runners: createRunners(current.lanes),
    }));
    setPlaying(play);
  }, []);

  const toggle = useCallback(() => {
    if (runners.every((runner) => runner.done)) restart(true);
    else setPlaying((p) => !p);
  }, [runners, restart]);

  const step = useCallback(() => {
    setPlaying(false);
    for (const runner of runners) runner.advance(1);
    bus.emit();
    setUiTick((t) => t + 1);
  }, [runners, bus]);

  const reset = useCallback(() => restart(false), [restart]);

  useAnimationFrame(onFrame, playing && visible && !allDone);

  return {
    runners,
    bus,
    playing: playing && !allDone,
    allDone,
    toggle,
    step,
    reset,
  };
}
