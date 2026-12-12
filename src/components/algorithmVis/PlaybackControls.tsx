import type { SortPlayback } from './hooks/useSortPlayback';
import { PauseIcon, PlayIcon, ResetIcon, StepIcon } from './icons';

interface PlaybackControlsProps {
  readonly playback: SortPlayback;
}

export default function PlaybackControls({ playback }: PlaybackControlsProps) {
  const { playing, allDone, toggle, step, reset } = playback;
  const playLabel = playing ? 'Pause' : allDone ? 'Replay' : 'Play';
  return (
    <div className="sv-controls" role="group" aria-label="Playback">
      <button
        type="button"
        className="sv-button sv-button--primary"
        onClick={toggle}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
        <span>{playLabel}</span>
      </button>
      <button
        type="button"
        className="sv-button"
        onClick={step}
        disabled={allDone}
      >
        <StepIcon />
        <span>Step</span>
      </button>
      <button type="button" className="sv-button" onClick={reset}>
        <ResetIcon />
        <span>Reset</span>
      </button>
    </div>
  );
}
