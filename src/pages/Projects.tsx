import { lazy, Suspense, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CV_PATH, labProjects, type LabProject } from '../content/site';
import Icon from '../components/layout/Icon';
import AngularPathfindingEmbed from '../components/projects/AngularPathfinding';
import Minesweeper from '../components/projects/Minesweeper';
import ChatGPTChat from '../components/ChatGPTChat';
import { usePageMeta } from '../usePageMeta';

const SortingVis = lazy(() => import('../components/algorithmVis/SortingVis'));

const demos: Record<string, ReactNode> = {
  sorting: (
    <Suspense fallback={<div className="lab__loading">Loading the visualizer…</div>}>
      <SortingVis />
    </Suspense>
  ),
  pathfinding: <AngularPathfindingEmbed />,
  chatgpt: <ChatGPTChat />,
  minesweeper: <Minesweeper />,
};

function LabEntry({ project }: { project: LabProject }) {
  return (
    <section id={project.id} className="lab__entry" aria-labelledby={`${project.id}-title`}>
      <header className="lab__entry-head">
        <h2 id={`${project.id}-title`} className="lab__entry-title">
          {project.title}
        </h2>
        <p className="lab__entry-summary">{project.summary}</p>
        <ul className="lab__entry-stack" aria-label="Stack">
          {project.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </header>
      <div className="lab__demo">{demos[project.id]}</div>
    </section>
  );
}

export default function Projects() {
  usePageMeta({
    title: 'Lab: Sorting & Pathfinding Visualizers | Diego Pitsillidis',
    description:
      'Interactive sorting algorithm visualizer with race mode and benchmarks, an Angular pathfinding visualizer (A*, Dijkstra, JPS), a RAG chatbot on AWS Lambda, and a test-driven Minesweeper.',
    path: '/projects',
  });

  return (
    <div className="lab page-offset">
      <header className="lab__intro">
        <div className="section__inner">
          <h1 className="lab__title">Lab</h1>
          <p className="section__intro">
            Working software, not screenshots. Every piece here runs in your browser: change the inputs, race the
            algorithms, read the numbers.
          </p>
          <nav className="lab__toc" aria-label="Lab projects">
            {labProjects.map((p) => (
              <a key={p.id} href={`#${p.id}`}>
                {p.title}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <div className="section__inner lab__entries">
        {labProjects.map((p) => (
          <LabEntry key={p.id} project={p} />
        ))}
      </div>
      <section className="section lab-close on-ink" aria-labelledby="lab-close-title">
        <div className="section__inner">
          <h2 id="lab-close-title" className="section__title">
            Client sites are built the same way.
          </h2>
          <p className="section__intro">
            Tested, measured and finished properly, in React or on Shopify. See the sites already live, or start yours.
          </p>
          <div className="lab-close__actions">
            <Link to="/#contact" className="btn btn--accent btn--lg">
              Start a project <Icon name="arrow-right" />
            </Link>
            <Link to="/#work" className="btn btn--ghost-bone btn--lg">
              See the client work
            </Link>
            <a href={CV_PATH} download className="btn btn--ghost-bone btn--lg">
              Download CV <Icon name="download" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
