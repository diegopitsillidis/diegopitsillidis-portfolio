import { Link } from 'react-router-dom';
import { labProjects } from '../content/site';
import Icon from '../components/layout/Icon';

export default function LabTeaser() {
  return (
    <section id="lab" className="section lab-teaser" aria-labelledby="lab-title">
      <div className="section__inner">
        <header className="section__head section__head--split">
          <h2 id="lab-title" className="section__title">
            The lab: engineering you can run, not just read about
          </h2>
          <Link to="/projects" className="btn btn--ink">
            Open the lab <Icon name="arrow-right" />
          </Link>
        </header>

        <div className="lab-teaser__grid">
          {labProjects.map((p, i) => (
            <Link key={p.id} to={`/projects#${p.id}`} className={`lab-teaser__item lab-teaser__item--${i}`}>
              <h3 className="lab-teaser__title">{p.title}</h3>
              <p className="lab-teaser__summary">{p.summary}</p>
              <ul className="lab-teaser__facts">
                {p.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <span className="lab-teaser__go">
                Try it <Icon name="arrow-right" size={16} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
