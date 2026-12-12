import type { SortRunner } from '../../algorithms/sorting/engine/runner';
import { formatCount, formatSeconds } from './format';

interface CounterGridProps {
  readonly runner: SortRunner;
  readonly compact?: boolean;
}

/** Live operation counters for one run. Re-rendered by the playback hook's throttled UI tick. */
export default function CounterGrid({
  runner,
  compact = false,
}: CounterGridProps) {
  const c = runner.counters;
  const items: Array<[string, string]> = compact
    ? [
        ['ops', formatCount(runner.ops)],
        ['compares', formatCount(c.comparisons)],
        ['swaps + writes', formatCount(c.swaps + c.writes)],
        ['time', formatSeconds(runner.elapsedMs)],
      ]
    : [
        ['Comparisons', formatCount(c.comparisons)],
        ['Swaps', formatCount(c.swaps)],
        ['Writes', formatCount(c.writes)],
        ['Reads', formatCount(c.reads)],
        ['Total ops', formatCount(runner.ops)],
        ['Animated time', formatSeconds(runner.elapsedMs)],
      ];
  return (
    <dl
      className={compact ? 'sv-counters sv-counters--compact' : 'sv-counters'}
    >
      {items.map(([label, value]) => (
        <div key={label} className="sv-counter">
          <dt>{label}</dt>
          <dd className="sv-mono">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
