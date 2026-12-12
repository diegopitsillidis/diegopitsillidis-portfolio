import { Link } from 'react-router-dom';
import { CONTACT_EMAIL, CV_PATH, LINKEDIN_URL } from '../../content/site';

export default function SiteFooter() {
  return (
    <footer className="site-footer on-ink">
      <div className="site-footer__inner">
        <p className="site-footer__line">
          Diego Pitsillidis, software engineer in Limassol, Cyprus.
        </p>
        <ul className="site-footer__links">
          <li>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </li>
          <li>
            <a href="https://github.com/diegopitsillidis" rel="noopener noreferrer" target="_blank">
              GitHub
            </a>
          </li>
          <li>
            <a href={LINKEDIN_URL} rel="noopener noreferrer" target="_blank">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={CV_PATH} download>
              CV (PDF)
            </a>
          </li>
          <li>
            <Link to="/projects">Lab</Link>
          </li>
        </ul>
        <p className="site-footer__fine tabular">© {new Date().getFullYear()} Diego Pitsillidis</p>
      </div>
    </footer>
  );
}
