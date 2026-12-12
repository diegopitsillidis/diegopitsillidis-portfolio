import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Icon from './Icon';

const links = [
  { to: '/#work', label: 'Work' },
  { to: '/projects', label: 'Lab' },
  { to: '/#services', label: 'Services' },
  { to: '/about', label: 'About' },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="site-header on-ink" data-open={open}>
      <div className="site-header__bar">
        <Link to="/" className="site-header__mark" aria-label="Diego Pitsillidis, home">
          <span className="site-header__mark-name">Diego Pitsillidis</span>
        </Link>

        <nav className="site-header__nav" aria-label="Primary">
          {links.map((l) =>
            l.to.includes('#') ? (
              <Link key={l.to} to={l.to} className="site-header__link">
                {l.label}
              </Link>
            ) : (
              <NavLink key={l.to} to={l.to} className="site-header__link">
                {l.label}
              </NavLink>
            ),
          )}
          <Link to="/#contact" className="btn btn--bone btn--sm">
            Start a project
          </Link>
        </nav>

        <button
          type="button"
          className="site-header__toggle"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          <Icon name={open ? 'close' : 'menu'} size={22} />
        </button>
      </div>

      <nav id="mobile-nav" className="site-header__mobile" aria-label="Mobile" hidden={!open}>
        {links.map((l) => (
          <Link key={l.to} to={l.to} className="site-header__mobile-link">
            {l.label}
          </Link>
        ))}
        <Link to="/#contact" className="site-header__mobile-link site-header__mobile-link--cta">
          Start a project <Icon name="arrow-right" />
        </Link>
      </nav>
    </header>
  );
}
