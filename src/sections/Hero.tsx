import { useRef } from 'react';
import { Link } from 'react-router-dom';
import HeroField from '../components/hero/HeroField';
import Icon from '../components/layout/Icon';

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);

  return (
    <section ref={heroRef} className="hero on-ink" aria-labelledby="hero-title">
      <HeroField interactionRef={heroRef} />
      <div className="hero__copy">
        <h1 id="hero-title" className="hero__title">
          Diego Pitsillidis builds websites that bring Cyprus businesses customers.
        </h1>
        <p className="hero__lede">
          Websites and Shopify stores, designed, built and grown by one engineer in Limassol. I build them the way I
          build software in .NET, Angular and React: tested, measured and finished properly.
        </p>
        <div className="hero__actions">
          <Link to="/#contact" className="btn btn--accent">
            Start a project <Icon name="arrow-right" />
          </Link>
          <Link to="/#work" className="btn btn--ghost-bone">
            See the work
          </Link>
        </div>
      </div>
    </section>
  );
}
