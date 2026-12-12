import { clientProjects } from '../content/site';
import Icon from '../components/layout/Icon';

export default function Work() {
  return (
    <section id="work" className="section work" aria-labelledby="work-title">
      <div className="section__inner">
        <header className="section__head">
          <h2 id="work-title" className="section__title">
            Live sites, built for real businesses
          </h2>
          <p className="section__intro">
            A heritage tannery, a SaaS launch and a direct-to-consumer store.
            Different buyers, different stacks. Each one is live and taking
            customers today.
          </p>
        </header>

        <ol className="work__list">
          {clientProjects.map((project) => (
            <li key={project.id} className="work__item">
              <div className="work__head">
                <a
                  className="work__domain"
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.name}: visit ${project.domain} (opens in a new tab)`}
                >
                  <span className="work__domain-text">
                    {project.domain.replace(/\.[a-z]+$/, '')}
                    <wbr />
                    {project.domain.match(/\.[a-z]+$/)?.[0]}
                  </span>
                  <span className="work__domain-icon">
                    <Icon name="arrow-up-right" size={28} />
                  </span>
                </a>
                <figure className="work__shots">
                  <img
                    className="work__shot work__shot--desktop"
                    src={`/work/${project.id}-desktop.webp`}
                    alt={`${project.name} home page on a desktop screen`}
                    width={1200}
                    height={750}
                    loading="lazy"
                    decoding="async"
                  />
                  <img
                    className="work__shot work__shot--mobile"
                    src={`/work/${project.id}-mobile.webp`}
                    alt={`${project.name} home page on a phone`}
                    width={480}
                    height={1039}
                    loading="lazy"
                    decoding="async"
                  />
                </figure>
              </div>
              <div className="work__body">
                <p className="work__meta">
                  <span className="work__name">{project.name}</span>
                  <span className="work__kind">{project.kind}</span>
                </p>
                <p className="work__summary">{project.summary}</p>
                <ul className="work__points">
                  {project.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <ul className="work__stack" aria-label="Stack">
                  {project.stack.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
