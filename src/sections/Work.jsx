import { useEffect, useRef } from 'react';
import { featured } from '../data/projects.js';
import { gsap, reveal } from '../lib/motion.js';

const BASE = import.meta.env.BASE_URL;

function Card({ project, index }) {
  return (
    <article className="work-card" data-reveal style={{ '--i': index }}>
      <div className="work-card__media">
        <picture>
          <source srcSet={`${BASE}img/work/${project.image}.avif`} type="image/avif" />
          <source srcSet={`${BASE}img/work/${project.image}.webp`} type="image/webp" />
          <img
            src={`${BASE}img/work/${project.image}.jpg`}
            width="960"
            height="470"
            loading="lazy"
            decoding="async"
            alt={`${project.title} interface`}
          />
        </picture>
      </div>

      <div className="work-card__body">
        <div className="work-card__top">
          <span className="eyebrow eyebrow--accent">{project.kind}</span>
          <span className="eyebrow">{project.org} · {project.year}</span>
        </div>

        <h3 className="work-card__title">{project.title}</h3>
        <p className="work-card__blurb">{project.blurb}</p>

        {project.metric && (
          <p className="work-card__metric">
            <strong>{project.metric.value}</strong>
            <span>{project.metric.label}</span>
          </p>
        )}

        <ul className="work-card__points">
          {project.points.map((p) => <li key={p}>{p}</li>)}
        </ul>

        <ul className="work-card__stack">
          {project.stack.map((s) => <li className="tag" key={s}>{s}</li>)}
        </ul>

        {project.href && (
          <a className="btn btn--ghost" href={project.href} target="_blank" rel="noopener">
            Visit project
          </a>
        )}
      </div>
    </article>
  );
}

export default function Work() {
  const root = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      reveal('[data-reveal]', { scope: root.current, start: 'top 80%', stagger: 0.1 });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="section work" id="work" ref={root}>
      <div className="shell">
        <div className="section-head">
          <h2 className="section-title">Selected work</h2>
          <span className="eyebrow">04 — Things I shipped</span>
        </div>

        <div className="work__list">
          {featured.map((p, i) => <Card key={p.id} project={p} index={i} />)}
        </div>
      </div>
    </section>
  );
}
