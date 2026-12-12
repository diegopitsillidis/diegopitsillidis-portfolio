import { useId } from 'react';
import { algorithmsByFamily } from '../../algorithms/sorting/registry';
import type { AlgorithmId } from '../../algorithms/sorting/types';

interface AlgorithmSelectProps {
  readonly value: AlgorithmId;
  readonly onChange: (id: AlgorithmId) => void;
}

const GROUPS = algorithmsByFamily();

export default function AlgorithmSelect({
  value,
  onChange,
}: AlgorithmSelectProps) {
  const id = useId();
  return (
    <div className="sv-field">
      <label htmlFor={id} className="sv-label">
        Algorithm
      </label>
      <select
        id={id}
        className="sv-select sv-select--wide"
        value={value}
        onChange={(e) => onChange(e.target.value as AlgorithmId)}
      >
        {GROUPS.map(({ family, algorithms }) => (
          <optgroup key={family} label={family}>
            {algorithms.map((info) => (
              <option key={info.id} value={info.id}>
                {info.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}
