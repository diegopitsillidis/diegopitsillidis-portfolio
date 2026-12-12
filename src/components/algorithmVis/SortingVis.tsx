import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import BenchmarkView from './BenchmarkView';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import RaceView from './RaceView';
import type { VisSettings } from './settings';
import { parseShareState, serializeShareState, type Mode } from './shareState';
import SingleView from './SingleView';
import type { AlgorithmId } from '../../algorithms/sorting/types';
import { LinkIcon } from './icons';
import './SortingVis.css';

const MODES: ReadonlyArray<{ readonly id: Mode; readonly label: string }> = [
  { id: 'single', label: 'Single' },
  { id: 'race', label: 'Race' },
  { id: 'benchmark', label: 'Benchmark' },
];

/** Sorting algorithm visualiser: animate one algorithm, race several, or benchmark them. */
export default function SortingVis() {
  const id = useId();
  // A shared link (?sv=race&algos=…) restores the exact view; otherwise the defaults apply.
  const [initial] = useState(() =>
    parseShareState(
      typeof window === 'undefined' ? '' : window.location.search,
    ),
  );
  const [mode, setMode] = useState<Mode>(initial.mode);
  const [settings, setSettings] = useState<VisSettings>(initial.settings);
  const [single, setSingle] = useState<AlgorithmId>(initial.single);
  const [race, setRace] = useState<readonly AlgorithmId[]>(initial.race);
  const [bench, setBench] = useState<readonly AlgorithmId[]>(initial.bench);
  const [benchN, setBenchN] = useState(initial.benchN);
  const [copied, setCopied] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (copied === 'idle') return;
    const timer = window.setTimeout(() => setCopied('idle'), 2400);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const shareUrl = () => {
    const query = serializeShareState({
      mode,
      settings,
      single,
      race,
      bench,
      benchN,
    });
    return `${window.location.origin}${window.location.pathname}${query}#sorting`;
  };

  const copyLink = async () => {
    const url = shareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied('copied');
    } catch {
      setCopied('failed');
    }
    // keep the address bar in step, so the page itself can be bookmarked or shared from the browser
    window.history.replaceState(window.history.state, '', url);
  };
  const reducedMotion = usePrefersReducedMotion();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Tabs follow the WAI-ARIA pattern: one tab stop, arrow keys move focus and selection together.
  const onTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const last = MODES.length - 1;
    const targets: Record<string, number> = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    const target = targets[event.key] ?? null;
    if (target === null) return;
    event.preventDefault();
    setMode(MODES[target].id);
    tabRefs.current[target]?.focus();
  };

  const viewProps = {
    settings,
    onSettingsChange: setSettings,
    autoPlay: !reducedMotion,
  };

  return (
    <div className="sv">
      <div className="sv-tabbar">
        <div className="sv-tabs" role="tablist" aria-label="Visualiser mode">
          {MODES.map((m, index) => (
            <button
              key={m.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${m.id}`}
              aria-selected={mode === m.id}
              tabIndex={mode === m.id ? 0 : -1}
              className="sv-tab"
              onClick={() => setMode(m.id)}
              onKeyDown={(e) => onTabKeyDown(e, index)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="sv-share"
          onClick={() => void copyLink()}
        >
          <LinkIcon />
          <span>{copied === 'copied' ? 'Link copied' : 'Copy link'}</span>
        </button>
        <span className="sv-visually-hidden" role="status" aria-live="polite">
          {copied === 'copied'
            ? 'Link to this view copied'
            : copied === 'failed'
              ? 'Could not copy; the link is now in the address bar'
              : ''}
        </span>
      </div>
      <div
        role="tabpanel"
        aria-labelledby={`${id}-tab-${mode}`}
        className="sv-panel"
      >
        {mode === 'single' ? (
          <SingleView
            {...viewProps}
            algorithmId={single}
            onAlgorithmChange={setSingle}
          />
        ) : null}
        {mode === 'race' ? (
          <RaceView {...viewProps} selected={race} onSelectedChange={setRace} />
        ) : null}
        {mode === 'benchmark' ? (
          <BenchmarkView
            settings={settings}
            onSettingsChange={setSettings}
            selected={bench}
            onSelectedChange={setBench}
            n={benchN}
            onNChange={setBenchN}
          />
        ) : null}
      </div>
    </div>
  );
}
