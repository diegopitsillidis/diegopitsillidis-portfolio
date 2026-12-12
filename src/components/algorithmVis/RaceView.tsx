import { useMemo, useRef } from 'react';
import { MAX_RACERS } from './shareState';
import { racePlaces } from '../../algorithms/sorting/engine/runner';
import { opsPerFrameFromSlider } from '../../algorithms/sorting/engine/speed';
import { generateInput } from '../../algorithms/sorting/input';
import {
  getAlgorithm,
  type AlgorithmInfo,
} from '../../algorithms/sorting/registry';
import type { AlgorithmId } from '../../algorithms/sorting/types';
import AlgorithmChecklist from './AlgorithmChecklist';
import BarCanvas from './BarCanvas';
import CounterGrid from './CounterGrid';
import { ordinal } from './format';
import { useInView } from './hooks/useInView';
import { useSortPlayback, type Lane } from './hooks/useSortPlayback';
import Legend from './Legend';
import PlaybackControls from './PlaybackControls';
import SettingsPanel from './SettingsPanel';
import type { VisSettings } from './settings';

interface ViewProps {
  readonly settings: VisSettings;
  readonly onSettingsChange: (settings: VisSettings) => void;
  readonly autoPlay: boolean;
  readonly selected: readonly AlgorithmId[];
  readonly onSelectedChange: (ids: AlgorithmId[]) => void;
}

const MIN_RACERS = 2;

function capReason(info: AlgorithmInfo, size: number): string | null {
  return info.maxVisualN !== undefined && size > info.maxVisualN
    ? `needs n ≤ ${info.maxVisualN}`
    : null;
}

export default function RaceView({
  settings,
  onSettingsChange,
  autoPlay,
  selected,
  onSelectedChange,
}: ViewProps) {
  const racers = selected
    .map(getAlgorithm)
    .filter((info) => capReason(info, settings.size) === null);
  const racerKey = racers.map((info) => info.id).join(',');
  const lanes = useMemo<Lane[]>(() => {
    const input = generateInput(
      settings.distribution,
      settings.size,
      settings.seed,
    );
    return racerKey === ''
      ? []
      : racerKey
          .split(',')
          .map((id) => ({ info: getAlgorithm(id as AlgorithmId), input }));
  }, [racerKey, settings.distribution, settings.size, settings.seed]);
  const rootRef = useRef<HTMLDivElement>(null);
  const visible = useInView(rootRef);
  const ready = lanes.length >= MIN_RACERS;
  const playback = useSortPlayback(
    lanes,
    opsPerFrameFromSlider(settings.speed),
    autoPlay && ready,
    visible,
  );
  const places = racePlaces(playback.runners);
  const finishOrder = playback.runners
    .filter((runner) => places.has(runner))
    .sort((x, y) => (places.get(x) ?? 0) - (places.get(y) ?? 0));

  return (
    <div ref={rootRef} className="sv-view">
      {!ready ? (
        <p className="sv-notice">
          Pick at least {MIN_RACERS} algorithms that support n = {settings.size}{' '}
          to race.
        </p>
      ) : (
        <>
          <p className="sv-hint">
            Same input, same {lanes[0].input.length} values, same operation
            budget per frame for every lane, so finishing order is decided
            purely by how many operations each algorithm needs.
          </p>
          <PlaybackControls playback={playback} />
          <ol className="sv-lanes">
            {playback.runners.map((runner) => {
              const place = places.get(runner);
              return (
                <li
                  key={runner.info.id}
                  className={runner.done ? 'sv-lane sv-lane--done' : 'sv-lane'}
                >
                  <div className="sv-lane-head">
                    <span className="sv-lane-name">{runner.info.name}</span>
                    <span className="sv-mono sv-lane-complexity">
                      {runner.info.average}
                    </span>
                    {place !== undefined ? (
                      <span className="sv-place sv-mono">{ordinal(place)}</span>
                    ) : null}
                  </div>
                  <BarCanvas
                    runner={runner}
                    bus={playback.bus}
                    label={`${runner.info.name} lane`}
                    className="sv-canvas--lane"
                  />
                  <CounterGrid runner={runner} compact />
                </li>
              );
            })}
          </ol>
          <Legend />
        </>
      )}
      <AlgorithmChecklist
        defaultOpen={!ready}
        legend="Racers"
        selected={selected}
        onChange={onSelectedChange}
        max={MAX_RACERS}
        unavailable={(info) => capReason(info, settings.size)}
      />
      <SettingsPanel settings={settings} onChange={onSettingsChange} />

      <p className="sv-visually-hidden" aria-live="polite">
        {ready && playback.allDone
          ? `Race finished. ${finishOrder.map((r) => `${ordinal(places.get(r) ?? 0)} ${r.info.name}`).join(', ')}.`
          : ''}
      </p>
    </div>
  );
}
