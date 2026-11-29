import { useEffect, useRef } from 'react';
import { profile } from '../data/profile.js';
import { gsap, reveal, prefersReducedMotion } from '../lib/motion.js';

function Counter({ value, suffix, label }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (prefersReducedMotion()) {
      el.textContent = `${value}${suffix}`;
      return undefined;
    }
    const obj = { n: 0 };
    const tween = gsap.to(obj, {
      n: value,
      duration: 1.6,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate() { el.textContent = `${Math.round(obj.n)}${suffix}`; },
    });
    return () => {
      // Killing the tween leaves its ScrollTrigger behind, which under
      // StrictMode's double-invoke quietly doubles every trigger on the page.
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [value, suffix]);

  return (
    <div className="stat">
      <span className="stat__value" ref={ref}>0{suffix}</span>
      <span className="stat__label">{label}</span>
    </div>
  );
}

export default function About() {
  const root = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      reveal('[data-reveal]', { scope: root.current, start: 'top 75%' });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="section about" id="about" ref={root}>
      <div className="shell">
        <div className="section-head">
          <h2 className="section-title">About</h2>
          <span className="eyebrow">01 — Who I am</span>
        </div>

        <div className="about__grid">
          <p className="about__lede" data-reveal>{profile.summary}</p>

          <div className="about__side">
            <dl className="about__facts" data-reveal>
              <div><dt>Based in</dt><dd>{profile.location}</dd></div>
              <div><dt>Email</dt><dd><a href={`mailto:${profile.email}`}>{profile.email}</a></dd></div>
              <div><dt>Languages</dt><dd>English, Malayalam, Hindi</dd></div>
            </dl>

            <div data-reveal>
              <a className="btn btn--ghost" href={`${import.meta.env.BASE_URL}${profile.resume}`} download>
                Download résumé
              </a>
            </div>
          </div>
        </div>

        <div className="stats" data-reveal>
          {profile.stats.map((s) => <Counter key={s.label} {...s} />)}
        </div>

        <div className="about__edu" data-reveal>
          <h3 className="eyebrow eyebrow--accent">Education</h3>
          <ul className="edu">
            {profile.education.map((e) => (
              <li key={e.degree}>
                <span className="edu__degree">{e.degree}</span>
                <span className="edu__school">{e.school}</span>
                <span className="edu__period eyebrow">{e.period}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
