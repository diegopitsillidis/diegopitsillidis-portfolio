import { Link } from 'react-router-dom';
import Icon from '../components/layout/Icon';
import type { ContactTopic } from './ContactSection';

interface Offer {
  name: string;
  forWho: string;
  deliverables: string[];
  included: string[];
  topic: ContactTopic;
}

const offers: Offer[] = [
  {
    name: 'The Launch Build',
    forWho: 'For a new website or Shopify store that looks credible and sells.',
    deliverables: [
      'A custom React website or Shopify store, launched on your domain.',
      'Fast on phones, with SEO built in: structure, structured data, sitemap.',
      'Analytics and conversion tracking from day one.',
      'You own everything: domain, accounts and code.',
    ],
    included: [
      'Google Business Profile set up',
      'A video walkthrough for editing your content',
      '30 days of post-launch fixes',
    ],
    topic: 'A new website',
  },
  {
    name: 'The Growth Sprint',
    forWho: 'For a site that exists but brings in too few enquiries or sales.',
    deliverables: [
      'A technical SEO audit, with the fixes made, not just listed.',
      'A keyword plan built on how your customers search.',
      'Google and Meta ads with proper conversion tracking.',
      'A plain-English report every month.',
    ],
    included: [
      'Landing-page A/B tests where the data points',
      'Review requests to happy customers',
      'Dashboards you can actually read',
    ],
    topic: 'SEO & ads',
  },
];

const steps = [
  { title: 'Call', text: '20 minutes on your business and what a win looks like.' },
  { title: 'Design', text: 'A working design early. No surprises at the end.' },
  { title: 'Build', text: 'Development, hosting, SEO and tracking, handled.' },
  { title: 'Launch & grow', text: 'Go live, measure, improve.' },
];

export default function Services() {
  return (
    <section id="services" className="section services on-accent" aria-labelledby="services-title">
      <div className="section__inner">
        <header className="section__head">
          <h2 id="services-title" className="section__title">
            Need a website that brings in customers? Hire the engineer who built these.
          </h2>
          <p className="section__intro">
            Fast, measured sites, then the SEO and ads that bring people to them. One person owns the whole job, from first
            design to ad account.
          </p>
        </header>

        <div className="services__offers">
          {offers.map((offer) => (
            <article key={offer.name} className="offer">
              <h3 className="offer__name">{offer.name}</h3>
              <p className="offer__for">{offer.forWho}</p>
              <h4 className="offer__label">What you get</h4>
              <ul className="offer__list">
                {offer.deliverables.map((d) => (
                  <li key={d}>
                    <Icon name="check" size={16} />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
              <h4 className="offer__label">Also included</h4>
              <ul className="offer__list offer__list--quiet">
                {offer.included.map((d) => (
                  <li key={d}>
                    <Icon name="check" size={16} />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
              <Link
                to={{ pathname: '/', hash: '#contact' }}
                state={{ topic: offer.topic }}
                className="btn btn--bone offer__cta"
              >
                Ask about {offer.name} <Icon name="arrow-right" />
              </Link>
            </article>
          ))}
        </div>

        <ol className="services__steps" aria-label="How a project runs">
          {steps.map((s, i) => (
            <li key={s.title} className="services__step">
              <span className="services__step-index tabular" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="services__step-title">{s.title}</h3>
              <p className="services__step-text">{s.text}</p>
            </li>
          ))}
        </ol>

        <div className="services__close">
          <p className="services__capacity">
            Only a few projects run at a time. Share your timeline for an honest start date.
          </p>
          <Link to="/#contact" className="btn btn--bone btn--lg">
            Start a project <Icon name="arrow-right" />
          </Link>
        </div>
      </div>
    </section>
  );
}
