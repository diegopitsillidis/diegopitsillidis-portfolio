import { useMemo, useRef } from 'react';
import { opsPerFrameFromSlider } from '../../algorithms/sorting/engine/speed';
import { generateInput } from '../../algorithms/sorting/input';
import { getAlgorithm, visualSize } from '../../algorithms/sorting/registry';
import type { AlgorithmId } from '../../algorithms/sorting/types';
import AlgorithmDetails from './AlgorithmDetails';
import AlgorithmSelect from './AlgorithmSelect';
import BarCanvas from './BarCanvas';
import CounterGrid from './CounterGrid';
import Legend from './Legend';
import { formatCount, formatSeconds } from './format';
import { useInView } from './hooks/useInView';
import { useSortPlayback, type Lane } from './hooks/useSortPlayback';
import PlaybackControls from './PlaybackControls';
import SettingsPanel from './SettingsPanel';
import type { VisSettings } from './settings';

interface ViewProps {
  readonly settings: VisSettings;
  readonly onSettingsChange: (settings: VisSettings) => void;
  readonly autoPlay: boolean;
  readonly algorithmId: AlgorithmId;
  readonly onAlgorithmChange: (id: AlgorithmId) => void;
}

export default function SingleView({
  settings,
  onSettingsChange,
  autoPlay,
  algorithmId,
  onAlgorithmChange,
}: ViewProps) {
  const info = getAlgorithm(algorithmId);
  const n = visualSize(info, settings.size);
  const lanes = useMemo<Lane[]>(
    () => [
      { info, input: generateInput(settings.distribution, n, settings.seed) },
    ],
    [info, n, settings.distribution, settings.seed],
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const visible = useInView(rootRef);
  const playback = useSortPlayback(
    lanes,
    opsPerFrameFromSlider(settings.speed),
    autoPlay,
    visible,
  );
  const runner = playback.runners[0];
  const sizeNote =
    n < settings.size ? `${info.name} is capped at n = ${n}.` : undefined;

  return (
    <div ref={rootRef} className="sv-view">
      <div className="sv-top">
        <AlgorithmSelect value={algorithmId} onChange={onAlgorithmChange} />
        <AlgorithmDetails info={info} />
      </div>
      <BarCanvas
        runner={runner}
        bus={playback.bus}
        label={`${info.name} sorting ${n} bars`}
        className="sv-canvas--single"
      />
      <Legend />
      <PlaybackControls playback={playback} />
      <CounterGrid runner={runner} />
      <SettingsPanel
        settings={settings}
        onChange={onSettingsChange}
        sizeNote={sizeNote}
      />
      <p className="sv-visually-hidden" aria-live="polite">
        {runner.done
          ? `${info.name} finished: ${formatCount(runner.counters.comparisons)} comparisons, ` +
            `${formatCount(runner.ops)} operations, ${formatSeconds(runner.elapsedMs)}.`
          : ''}
      </p>
    </div>
  );
}
