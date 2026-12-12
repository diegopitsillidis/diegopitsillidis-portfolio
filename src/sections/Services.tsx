import { Link } from 'react-router-dom';
import Icon from '../components/layout/Icon';
import type { ContactTopic } from './ContactSection';

interface Offer {
  name: string;
  forWho: string;
  deliverables: string[];
  included: string[];
  promise: string;
  topic: ContactTopic;
}

const offers: Offer[] = [
  {
    name: 'The Launch Build',
    forWho: 'For businesses that need a new website or Shopify store that looks credible and actually sells.',
    deliverables: [
      'A custom-designed website or Shopify store, built and launched on your domain.',
      'Mobile-first and fast, with SEO foundations from day one: clean structure, structured data, sitemap, page speed.',
      'Analytics and conversion tracking set up, so you can see what is working.',
      'Everything in your name: the domain, the accounts and the code.',
    ],
    included: [
      'Google Business Profile set up or cleaned up',
      'A recorded walkthrough showing how to edit your own content',
      '30 days of post-launch fixes',
    ],
    promise:
      'You approve a working design preview before the full build starts. If it still isn’t right after revisions, you can walk away and pay only for the preview.',
    topic: 'A new website',
  },
  {
    name: 'The Growth Sprint',
    forWho: 'For businesses whose site already exists but doesn’t bring in enough enquiries or sales.',
    deliverables: [
      'A technical SEO audit, with the fixes made for you, not just a PDF listing them.',
      'A keyword and content plan built around how your customers actually search.',
      'Google and Meta ads set up with proper conversion tracking.',
      'A plain-English report every month: what was done, what moved, what comes next.',
    ],
    included: [
      'Landing-page changes and A/B tests where the data points to them',
      'Review-request emails for happy customers',
      'Search Console and analytics dashboards you can read',
    ],
    promise: 'No ad spend goes live without your approval, and budgets are capped. Month to month, with no lock-in.',
    topic: 'SEO & ads',
  },
];

const steps = [
  { title: 'Call', text: 'A 20-minute call about your business, your customers and what a win looks like.' },
  { title: 'Preview', text: 'You see a working design early, not a surprise at the end.' },
  { title: 'Build', text: 'I handle design, development, hosting, SEO and tracking. You send content and answer questions.' },
  { title: 'Launch & grow', text: 'Go live, measure, and improve what the numbers point to.' },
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
            Most small-business sites look fine and do nothing. I build sites the way I build software: fast, measured,
            and finished properly. Then I help you get people to them. You get one person who owns the whole job, from
            the first design to the ad account.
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
              <p className="offer__promise">{offer.promise}</p>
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
            I take on a few projects at a time so each one gets my full attention. Tell me your timeline and I’ll
            tell you honestly when I can start.
          </p>
          <Link to="/#contact" className="btn btn--bone btn--lg">
            Start a project <Icon name="arrow-right" />
          </Link>
        </div>
      </div>
    </section>
  );
}
