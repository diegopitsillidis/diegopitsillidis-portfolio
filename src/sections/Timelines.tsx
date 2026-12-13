import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/layout/Icon';
import { usePrefersReducedMotion } from '../components/algorithmVis/hooks/usePrefersReducedMotion';

const MONTHS = 12;

interface Lane {
  id: 'generated' | 'engineered';
  name: string;
  /** Visits from Google per month, launch day first (illustrative). */
  visits: number[];
  /** What happened, keyed by the month it happened in. */
  events: { month: number; text: string }[];
}

const lanes: Lane[] = [
  {
    id: 'generated',
    name: 'Generated in an afternoon',
    visits: [0, 34, 27, 21, 16, 12, 10, 8, 6, 5, 4, 3, 2],
    events: [
      { month: 0, text: 'Launch day. It looks finished.' },
      { month: 1, text: 'Google has indexed 3 of 14 pages. No sitemap was ever submitted.' },
      { month: 3, text: 'On a phone it takes 6.8 s to load. Most visitors leave first.' },
      { month: 6, text: 'Two enquiries arrive. Nothing is tracked, so nobody knows from where.' },
      { month: 9, text: 'Every page title reads “Home”. Google has nothing to rank.' },
      { month: 12, text: 'Almost no traffic, and nothing on the site says why.' },
    ],
  },
  {
    id: 'engineered',
    name: 'Built by a software engineer',
    visits: [0, 41, 78, 130, 196, 262, 331, 398, 470, 538, 601, 664, 720],
    events: [
      { month: 0, text: 'Launch day. It looks finished too.' },
      { month: 1, text: 'All 14 pages indexed, with a sitemap and structured data.' },
      { month: 3, text: 'Loads in 1.2 s on a phone. Every enquiry is tracked to its source.' },
      { month: 6, text: 'Each page targets a real search, like “dentist Limassol”.' },
      { month: 9, text: 'Search Console flags a broken link. Fixed the same week.' },
      { month: 12, text: 'Steady enquiries from Google, measured every month.' },
    ],
  },
];

const PEAK = Math.max(...lanes.flatMap((l) => l.visits));

/** Chart coordinates: x 0–120, y 0–40 (top is high traffic). */
function point(month: number, value: number): [number, number] {
  return [month * (120 / MONTHS), 38 - (value / PEAK) * 34];
}

function linePath(values: number[]): string {
  return values.map((v, m) => `${m === 0 ? 'M' : 'L'}${point(m, v).join(' ')}`).join(' ');
}

function areaPath(values: number[]): string {
  return `${linePath(values)} L120 40 L0 40 Z`;
}

function eventAt(lane: Lane, month: number) {
  return [...lane.events].reverse().find((e) => e.month <= month) ?? lane.events[0];
}

/** Scroll position through the pinned track, mapped to a month (0 = launch day). */
function useScrollMonth(trackRef: React.RefObject<HTMLElement | null>, enabled: boolean): number {
  const [month, setMonth] = useState(enabled ? 0 : MONTHS);

  useEffect(() => {
    if (!enabled) {
      setMonth(MONTHS);
      return;
    }
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const rect = track.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const progress = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 1;
      // Hold launch day briefly at the start and the final month at the end.
      const eased = Math.min(1, Math.max(0, (progress - 0.06) / 0.86));
      setMonth(Math.round(eased * MONTHS));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [trackRef, enabled]);

  return month;
}

/** Counts toward the target over ~420ms so month changes read as movement, not a swap. */
function useTween(target: number, enabled: boolean): number {
  const [shown, setShown] = useState(target);
  const fromRef = useRef(target);

  useEffect(() => {
    if (!enabled) {
      setShown(target);
      fromRef.current = target;
      return;
    }
    const from = fromRef.current;
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, (now - start) / 420);
      const eased = 1 - Math.pow(1 - t, 4);
      const value = Math.round(from + (target - from) * eased);
      fromRef.current = value;
      setShown(value);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, enabled]);

  return shown;
}

function LaneView({ lane, month, animate }: { lane: Lane; month: number; animate: boolean }) {
  const count = useTween(lane.visits[month], animate);
  const event = eventAt(lane, month);
  const [x, y] = point(month, lane.visits[month]);

  return (
    <div className={`lane lane--${lane.id}`}>
      <div className="lane__head">
        <h3 className="lane__name">{lane.name}</h3>
        <p className="lane__count">
          <span className="lane__number tabular">{count.toLocaleString('en-GB')}</span>
          <span className="lane__unit">visits from Google</span>
        </p>
      </div>
      <div className="lane__chart" style={{ '--reveal': `${(month / MONTHS) * 100}%` } as React.CSSProperties}>
        <svg viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <path className="lane__area" d={areaPath(lane.visits)} />
          <path className="lane__line" d={linePath(lane.visits)} vectorEffect="non-scaling-stroke" />
        </svg>
        <span
          className="lane__head-dot"
          style={{ '--x': (x / 120) * 100, '--y': (y / 40) * 100 } as React.CSSProperties}
          aria-hidden="true"
        />
      </div>
      <p key={event.text} className="lane__event">
        {event.text}
      </p>
    </div>
  );
}

export default function Timelines() {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const month = useScrollMonth(trackRef, !reduced);

  return (
    <section id="why" className="timelines on-ink" aria-labelledby="timelines-title">
      <div className="section__inner">
        <header className="timelines__head">
          <h2 id="timelines-title" className="section__title">
            Anyone can generate a website now. The problems show up months later, when nobody finds it.
          </h2>
          <p className="section__intro">
            Two sites for the same Limassol business, launched the same day. Both look finished. Scroll through their
            first year.
          </p>
        </header>
      </div>

      <div ref={trackRef} className={`timelines__track${reduced ? ' timelines__track--static' : ''}`}>
        <div className="timelines__stage">
          <div className="section__inner timelines__board">
            <div className="timelines__clock" aria-hidden="true">
              <span className="timelines__month tabular">
                {month === 0 ? 'Launch day' : `Month ${String(month).padStart(2, '0')}`}
              </span>
              <ol className="timelines__ticks">
                {Array.from({ length: MONTHS + 1 }, (_, m) => (
                  <li key={m} className={m <= month ? 'is-past' : undefined} />
                ))}
              </ol>
            </div>

            <div className="timelines__lanes" aria-hidden="true">
              {lanes.map((lane) => (
                <LaneView key={lane.id} lane={lane} month={month} animate={!reduced} />
              ))}
            </div>

            <p className="timelines__note">Illustrative figures for a small business. Not client data.</p>
          </div>
        </div>
      </div>

      {/* The scrubbed board is decorative; this is the same story as text. */}
      <div className="sr-only">
        {lanes.map((lane) => (
          <div key={lane.id}>
            <h3>{lane.name}</h3>
            <ol>
              {lane.events.map((e) => (
                <li key={e.month}>
                  {e.month === 0 ? 'Launch day' : `Month ${e.month}`}: {e.text}
                </li>
              ))}
            </ol>
            <p>
              Visits from Google in month 12: {lane.visits[MONTHS]}.
            </p>
          </div>
        ))}
      </div>

      <div className="section__inner timelines__verdict">
        <p className="timelines__verdict-line">Both looked finished on launch day.</p>
        <p className="timelines__verdict-text">
          The difference is underneath: how Google reads the site, how fast it loads on a phone, and what gets measured.
          That is software engineering, and it is how every website here is built, for businesses in Limassol and across
          Cyprus.
        </p>
        <div className="timelines__actions">
          <Link to="/#contact" className="btn btn--accent btn--lg">
            Start a project <Icon name="arrow-right" />
          </Link>
          <Link to="/#work" className="btn btn--ghost-bone btn--lg">
            See the live sites
          </Link>
        </div>
      </div>
    </section>
  );
}
