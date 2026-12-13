import { CV_PATH, LINKEDIN_URL, skills } from '../content/site';
import Icon from '../components/layout/Icon';

export default function AboutSection({ headingLevel = 2 }: { headingLevel?: 1 | 2 }) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="section__inner about__grid">
        <figure className="about__portrait">
          <img
            src="/images/profile.jpg"
            alt="Diego Pitsillidis"
            width={520}
            height={520}
            loading="lazy"
            decoding="async"
          />
        </figure>
        <div className="about__text">
          <Heading id="about-title" className="section__title">
            Software should be correct first, then fast, then beautiful, and good work doesn’t stop at the first.
          </Heading>
          <p>
            Full-stack software developer with a First Class Honours degree in Computer Application Development. Day-to-day
            work spans .NET, Angular, React and AWS: production systems built with test-driven development and CI/CD
            pipelines that won’t ship broken code.
          </p>
          <p>
            Alongside that: building and running websites for businesses in Cyprus, so what happens after launch is
            familiar too: rankings, ad accounts and conversion rates.
          </p>
          <dl className="about__skills">
            {skills.map((s) => (
              <div key={s.group} className="about__skill-row">
                <dt>{s.group}</dt>
                <dd>{s.items.join('\u00a0· ')}</dd>
              </div>
            ))}
          </dl>
          <div className="about__actions">
            <a className="btn btn--ink" href={CV_PATH} download>
              Download CV <Icon name="download" />
            </a>
            <a className="btn btn--ghost-ink" href={LINKEDIN_URL} rel="noopener noreferrer" target="_blank">
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
