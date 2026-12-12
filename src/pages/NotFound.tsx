import { Link } from 'react-router-dom';
import { usePageMeta } from '../usePageMeta';

export default function NotFound() {
  usePageMeta({ title: 'Page not found | Diego Pitsillidis', description: 'This page does not exist.', path: '/404', noindex: true });
  return (
    <section className="section not-found page-offset">
      <div className="section__inner">
        <h1 className="section__title">That page doesn’t exist.</h1>
        <p className="section__intro">The link may be old, or the address mistyped.</p>
        <Link to="/" className="btn btn--ink">
          Back to the home page
        </Link>
      </div>
    </section>
  );
}
