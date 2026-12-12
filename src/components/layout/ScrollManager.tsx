import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Scrolls to the hash target after navigation, or to the top on a plain route change. */
export default function ScrollManager() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }
    const id = decodeURIComponent(hash.slice(1));
    let tries = 0;
    let timer = 0;
    const attempt = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ block: 'start' });
        return;
      }
      if (tries++ < 20) timer = window.setTimeout(attempt, 50);
    };
    attempt();
    return () => window.clearTimeout(timer);
    // key: re-scroll when the same hash is linked again (e.g. an offer button while already at #contact)
  }, [pathname, hash, key]);

  return null;
}
