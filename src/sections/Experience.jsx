import { useEffect, useRef } from 'react';
import { experience } from '../data/experience.js';
import { gsap, reveal, prefersReducedMotion } from '../lib/motion.js';

export default function Experience() {
  const root = useRef(null);
  const line = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      reveal('[data-reveal]', { scope: root.current, start: 'top 75%', stagger: 0.12 });

      if (!prefersReducedMotion() && line.current) {
        gsap.fromTo(
          line.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: root.current,
              start: 'top 70%',
              end: 'bottom 80%',
              scrub: 0.8,
            },
          }
        );
      }
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="section experience" id="experience" ref={root}>
      <div className="shell">
        <div className="section-head">
          <h2 className="section-title">Experience</h2>
          <span className="eyebrow">03 — Where I have worked</span>
        </div>

        <div className="timeline">
          <span className="timeline__rule" ref={line} aria-hidden="true" />

          {experience.map((job) => (
            <article className="job" key={job.company} data-reveal>
              <span className={`job__marker${job.current ? ' is-current' : ''}`} aria-hidden="true" />
              <header className="job__head">
                <h3 className="job__company">{job.company}</h3>
                <p className="job__role">{job.role}</p>
                <p className="job__period eyebrow">{job.period}</p>
              </header>

              <ul className="job__points">
                {job.points.map((p) => <li key={p}>{p}</li>)}
              </ul>

              <ul className="job__stack">
                {job.stack.map((s) => <li className="tag" key={s}>{s}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
