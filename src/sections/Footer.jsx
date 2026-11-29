import { profile } from '../data/profile.js';

export default function Footer() {
  const year = new Date().getFullYear();

  const toTop = (e) => {
    e.preventDefault();
    if (window.__lenis) window.__lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="footer">
      <div className="shell footer__inner">
        <div>
          <p className="footer__name">{profile.name}</p>
          <p className="eyebrow">{profile.role}</p>
        </div>

        <nav className="footer__socials" aria-label="Social links">
          {profile.socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener">{s.label}</a>
          ))}
        </nav>

        <div className="footer__end">
          <a className="footer__top" href="#home" onClick={toTop}>Back to top ↑</a>
          <p className="eyebrow">© {year} {profile.name}</p>
        </div>
      </div>
    </footer>
  );
}
