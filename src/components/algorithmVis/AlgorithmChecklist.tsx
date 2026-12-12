import {
  algorithmsByFamily,
  getAlgorithm,
  type AlgorithmInfo,
} from '../../algorithms/sorting/registry';
import type { AlgorithmId } from '../../algorithms/sorting/types';

interface AlgorithmChecklistProps {
  readonly legend: string;
  readonly selected: readonly AlgorithmId[];
  readonly onChange: (selected: AlgorithmId[]) => void;
  readonly max?: number;
  /** Returns why an algorithm can't be picked right now, or null. */
  readonly unavailable?: (info: AlgorithmInfo) => string | null;
  readonly defaultOpen?: boolean;
}

const GROUPS = algorithmsByFamily();

/** Multi-select of algorithms grouped by family, as native checkboxes inside a disclosure. */
export default function AlgorithmChecklist({
  legend,
  selected,
  onChange,
  max,
  unavailable,
  defaultOpen = false,
}: AlgorithmChecklistProps) {
  const chosen = new Set(selected);
  const full = max !== undefined && chosen.size >= max;
  const toggle = (id: AlgorithmId, on: boolean) =>
    onChange(on ? [...selected, id] : selected.filter((other) => other !== id));
  const names = selected.map((id) => getAlgorithm(id).name);
  return (
    <details className="sv-picker" open={defaultOpen}>
      <summary className="sv-picker-summary">
        <span className="sv-label">{legend}</span>
        <span className="sv-picker-names">
          {names.length > 0 ? names.join(', ') : 'None selected'}
        </span>
        <span className="sv-mono sv-value">
          {chosen.size}
          {max !== undefined ? ` / ${max}` : ''}
        </span>
      </summary>
      <fieldset className="sv-checklist">
        <legend className="sv-visually-hidden">{legend}</legend>
        <div className="sv-checklist-groups">
          {GROUPS.map(({ family, algorithms }) => (
            <div
              key={family}
              className="sv-checklist-group"
              role="group"
              aria-label={family}
            >
              <span className="sv-checklist-family" aria-hidden="true">
                {family}
              </span>
              {algorithms.map((info) => {
                const checked = chosen.has(info.id);
                const reason = unavailable?.(info) ?? null;
                return (
                  <label
                    key={info.id}
                    className="sv-check"
                    title={reason ?? undefined}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!checked && (full || reason !== null)}
                      onChange={(e) => toggle(info.id, e.target.checked)}
                    />
                    <span>{info.name}</span>
                    {reason ? (
                      <span className="sv-check-note">{reason}</span>
                    ) : null}
                  </label>
                );
              })}
            </div>
          ))}
        </div>
      </fieldset>
    </details>
  );
}
