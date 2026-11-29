import { useEffect, useRef, useState } from 'react';
import { profile } from '../data/profile.js';

const LINKS = [
  { href: '#about', label: 'About' },
  { href: '#stack', label: 'Stack' },
  { href: '#experience', label: 'Experience' },
  { href: '#work', label: 'Work' },
  { href: '#contact', label: 'Contact' },
];

export default function Nav() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const bar = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 80);
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (bar.current) {
        bar.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const go = (e, href) => {
    e.preventDefault();
    setOpen(false);
    const target = document.querySelector(href);
    if (!target) return;
    if (window.__lenis) window.__lenis.scrollTo(target, { offset: -70 });
    else target.scrollIntoView({ behavior: 'smooth' });
    history.replaceState(null, '', href);
  };

  return (
    <header className={`nav${solid ? ' is-solid' : ''}`}>
      <div className="nav__inner shell">
        <a
          className="nav__brand"
          href="#home"
          onClick={(e) => go(e, '#home')}
          aria-label={`${profile.name}, back to top`}
        >
          Clevin
        </a>

        <nav className={`nav__links${open ? ' is-open' : ''}`} aria-label="Primary">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={(e) => go(e, l.href)}>
              {l.label}
            </a>
          ))}
          <a className="nav__resume" href={`${import.meta.env.BASE_URL}${profile.resume}`} download>
            Résumé
          </a>
        </nav>

        <button
          className={`nav__burger${open ? ' is-open' : ''}`}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          <span /><span />
        </button>
      </div>
      <div className="nav__progress" ref={bar} aria-hidden="true" />
    </header>
  );
}
