import { useId } from 'react';
import {
  formatOpsPerFrame,
  opsPerFrameFromSlider,
} from '../../algorithms/sorting/engine/speed';
import {
  DISTRIBUTIONS,
  type Distribution,
} from '../../algorithms/sorting/input';
import { nextSeed } from '../../algorithms/sorting/rng';
import { ShuffleIcon } from './icons';
import { MAX_SIZE, MIN_SIZE, type VisSettings } from './settings';

interface SettingsPanelProps {
  readonly settings: VisSettings;
  readonly onChange: (settings: VisSettings) => void;
  /** Shown under the size slider, e.g. when an algorithm caps n. */
  readonly sizeNote?: string;
}

const SPEED_STEPS = 1000;

export default function SettingsPanel({
  settings,
  onChange,
  sizeNote,
}: SettingsPanelProps) {
  const id = useId();
  const opsPerFrame = opsPerFrameFromSlider(settings.speed);
  return (
    <div className="sv-settings">
      <div className="sv-field">
        <label htmlFor={`${id}-dist`} className="sv-label">
          Input
        </label>
        <div className="sv-row">
          <select
            id={`${id}-dist`}
            className="sv-select"
            value={settings.distribution}
            onChange={(e) =>
              onChange({
                ...settings,
                distribution: e.target.value as Distribution,
              })
            }
          >
            {DISTRIBUTIONS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="sv-button"
            onClick={() =>
              onChange({ ...settings, seed: nextSeed(settings.seed) })
            }
          >
            <ShuffleIcon />
            <span>New input</span>
          </button>
        </div>
        <span className="sv-hint sv-mono">seed {settings.seed}</span>
      </div>
      <div className="sv-field">
        <label htmlFor={`${id}-size`} className="sv-label">
          Size{' '}
          <output htmlFor={`${id}-size`} className="sv-mono sv-value">
            n = {settings.size}
          </output>
        </label>
        <input
          id={`${id}-size`}
          className="sv-range"
          type="range"
          min={MIN_SIZE}
          max={MAX_SIZE}
          step={1}
          value={settings.size}
          onChange={(e) =>
            onChange({ ...settings, size: Number(e.target.value) })
          }
        />
        {sizeNote ? <span className="sv-hint">{sizeNote}</span> : null}
      </div>
      <div className="sv-field">
        <label htmlFor={`${id}-speed`} className="sv-label">
          Speed{' '}
          <output htmlFor={`${id}-speed`} className="sv-mono sv-value">
            {formatOpsPerFrame(opsPerFrame)}
          </output>
        </label>
        <input
          id={`${id}-speed`}
          className="sv-range"
          type="range"
          min={0}
          max={SPEED_STEPS}
          step={1}
          value={Math.round(settings.speed * SPEED_STEPS)}
          aria-valuetext={formatOpsPerFrame(opsPerFrame)}
          onChange={(e) =>
            onChange({
              ...settings,
              speed: Number(e.target.value) / SPEED_STEPS,
            })
          }
        />
        <span className="sv-hint">
          Log scale. Every algorithm gets the same operation budget per frame.
        </span>
      </div>
    </div>
  );
}
