import { useId } from 'react';
import { runsFor, skipReason } from '../../algorithms/sorting/bench/benchCore';
import {
  BENCH_SIZES,
  type BenchRow,
} from '../../algorithms/sorting/bench/protocol';
import {
  DISTRIBUTIONS,
  type Distribution,
} from '../../algorithms/sorting/input';
import { getAlgorithm } from '../../algorithms/sorting/registry';
import type { AlgorithmId } from '../../algorithms/sorting/types';
import AlgorithmChecklist from './AlgorithmChecklist';
import { formatCount, formatMs } from './format';
import { useBenchmark } from './hooks/useBenchmark';
import type { VisSettings } from './settings';

interface BenchmarkViewProps {
  readonly settings: VisSettings;
  readonly onSettingsChange: (settings: VisSettings) => void;
  readonly selected: readonly AlgorithmId[];
  readonly onSelectedChange: (ids: AlgorithmId[]) => void;
  readonly n: number;
  readonly onNChange: (n: number) => void;
}

type OkRow = Extract<BenchRow, { status: 'ok' }>;

export default function BenchmarkView({
  settings,
  onSettingsChange,
  selected,
  onSelectedChange,
  n,
  onNChange,
}: BenchmarkViewProps) {
  const id = useId();
  const { state, supported, start, cancel } = useBenchmark();
  const running = state.status === 'running';
  const okRows = state.rows
    .filter((row): row is OkRow => row.status === 'ok')
    .sort((x, y) => x.medianMs - y.medianMs);
  const otherRows = state.rows.filter((row) => row.status !== 'ok');
  const slowest = okRows.reduce((max, row) => Math.max(max, row.medianMs), 0);
  const ran = state.request;

  const run = () =>
    start({
      type: 'run',
      ids: selected,
      n,
      distribution: settings.distribution,
      seed: settings.seed,
    });

  return (
    <div className="sv-view">
      <p className="sv-hint">
        Runs un-animated in a Web Worker on one shared input. Every algorithm is
        timed through the same instrumented code as the animation (each
        comparison and write passes through a counting generator), so absolute
        times include that overhead; compare them relative to each other. Median
        of up to {runsFor(n)} runs (fewer once an algorithm has used 2 s).
        Quadratic algorithms are skipped above n = 10,000, and any single run is
        stopped after 8 s.
      </p>
      <AlgorithmChecklist
        legend="Algorithms"
        selected={selected}
        onChange={onSelectedChange}
        unavailable={(info) =>
          info.maxBenchN === 0 ? 'not benchmarked' : null
        }
      />
      <div className="sv-settings sv-settings--bench">
        <div className="sv-field">
          <label htmlFor={`${id}-n`} className="sv-label">
            Array size
          </label>
          <select
            id={`${id}-n`}
            className="sv-select"
            value={n}
            onChange={(e) => onNChange(Number(e.target.value))}
          >
            {BENCH_SIZES.map((size) => (
              <option key={size} value={size}>
                n = {formatCount(size)}
              </option>
            ))}
          </select>
        </div>
        <div className="sv-field">
          <label htmlFor={`${id}-dist`} className="sv-label">
            Input
          </label>
          <select
            id={`${id}-dist`}
            className="sv-select"
            value={settings.distribution}
            onChange={(e) =>
              onSettingsChange({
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
        </div>
        <div className="sv-field sv-field--action">
          {running ? (
            <button type="button" className="sv-button" onClick={cancel}>
              Cancel
            </button>
          ) : (
            <button
              type="button"
              className="sv-button sv-button--primary"
              onClick={run}
              disabled={!supported || selected.length === 0}
            >
              Run benchmark
            </button>
          )}
        </div>
      </div>
      {!supported ? (
        <p className="sv-notice">
          This browser can’t run Web Workers, so the benchmark is unavailable.
        </p>
      ) : null}
      {selected.some((sid) => skipReason(getAlgorithm(sid), n) !== null) ? (
        <p className="sv-hint">
          Some selected algorithms will be skipped at n = {formatCount(n)}.
        </p>
      ) : null}
      <p className="sv-status" aria-live="polite">
        {running
          ? `Running ${state.current ? getAlgorithm(state.current).name : '…'} (${state.rows.length + 1} of ${ran?.ids.length ?? 0})`
          : state.status === 'done' && ran
            ? `Finished ${state.rows.length} of ${ran.ids.length} at n = ${formatCount(ran.n)}.`
            : ''}
      </p>
      {okRows.length > 0 ? (
        <table className="sv-bench">
          <caption className="sv-visually-hidden">
            Median time per algorithm, fastest first
          </caption>
          <thead>
            <tr>
              <th scope="col">Algorithm</th>
              <th scope="col">Median time</th>
              <th scope="col" className="sv-num">
                Comparisons
              </th>
              <th scope="col" className="sv-num">
                Total ops
              </th>
            </tr>
          </thead>
          <tbody>
            {okRows.map((row) => (
              <tr key={row.id}>
                <th scope="row">{getAlgorithm(row.id).name}</th>
                <td>
                  <div className="sv-bench-bar">
                    <span
                      className="sv-bench-fill"
                      style={{
                        width: `${slowest > 0 ? Math.max(0.5, (row.medianMs / slowest) * 100) : 0}%`,
                      }}
                    />
                    <span className="sv-mono">{formatMs(row.medianMs)}</span>
                  </div>
                </td>
                <td className="sv-num sv-mono">
                  {formatCount(row.counters.comparisons)}
                </td>
                <td className="sv-num sv-mono">{formatCount(row.ops)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
      {otherRows.length > 0 ? (
        <ul className="sv-skipped">
          {otherRows.map((row) => (
            <li key={row.id}>
              <span>{getAlgorithm(row.id).name}</span>{' '}
              <span className="sv-hint">
                {row.status === 'skipped'
                  ? row.reason
                  : `stopped: one run exceeded ${row.limitMs / 1000} s`}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
