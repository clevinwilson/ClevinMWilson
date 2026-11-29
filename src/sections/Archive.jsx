import { useEffect, useRef, useState } from 'react';
import { archive } from '../data/projects.js';
import { gsap, reveal, revealBatch } from '../lib/motion.js';

const BASE = import.meta.env.BASE_URL;

function Detail({ project, onClose }) {
  const dialog = useRef(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return undefined;
    if (!d.open) d.showModal();          // native dialog: Esc + focus trap free
    const onCancel = () => onClose();
    d.addEventListener('close', onCancel);
    return () => d.removeEventListener('close', onCancel);
  }, [onClose]);

  if (!project) return null;

  return (
    <dialog className="sheet" ref={dialog} aria-labelledby="sheet-title">
      <div className="sheet__inner">
        <button className="sheet__close" onClick={() => dialog.current?.close()} aria-label="Close">
          ✕
        </button>

        <picture>
          <source srcSet={`${BASE}img/work/${project.image}.avif`} type="image/avif" />
          <source srcSet={`${BASE}img/work/${project.image}.webp`} type="image/webp" />
          <img
            src={`${BASE}img/work/${project.image}.jpg`}
            width="960" height="470" decoding="async"
            alt={`${project.title} interface`}
          />
        </picture>

        <div className="sheet__body">
          <span className="eyebrow">{project.year}</span>
          <h3 id="sheet-title">{project.title}</h3>
          <p>{project.blurb}</p>
          <ul className="sheet__stack">
            {project.stack.map((s) => <li className="tag" key={s}>{s}</li>)}
          </ul>
          {project.href && (
            <a className="btn" href={project.href} target="_blank" rel="noopener">
              {project.href.includes('github.com') ? 'View source' : 'Visit site'}
            </a>
          )}
        </div>
      </div>
    </dialog>
  );
}

export default function Archive() {
  const root = useRef(null);
  const [open, setOpen] = useState(null);
  const lastTrigger = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      reveal('[data-reveal]', { scope: root.current, start: 'top 82%' });
      revealBatch('[data-tile]', { y: 30, stagger: 0.05, max: 6, scope: root.current });
    }, root);
    return () => ctx.revert();
  }, []);

  const close = () => {
    setOpen(null);
    lastTrigger.current?.focus();      // put focus back where it came from
  };

  return (
    <section className="section archive" id="archive" ref={root}>
      <div className="shell">
        <div className="section-head">
          <h2 className="section-title">Archive</h2>
          <span className="eyebrow">05 — Earlier builds</span>
        </div>

        <p className="lede" data-reveal>
          Eleven projects from before the AI work, kept because the fundamentals
          still hold up.
        </p>

        <ul className="tiles">
          {archive.map((p) => (
            <li key={p.id} data-tile>
              <button
                className="tile"
                onClick={(e) => { lastTrigger.current = e.currentTarget; setOpen(p); }}
                aria-haspopup="dialog"
              >
                <span className="tile__media">
                  <picture>
                    <source srcSet={`${BASE}img/work/${p.image}.avif`} type="image/avif" />
                    <source srcSet={`${BASE}img/work/${p.image}.webp`} type="image/webp" />
                    <img
                      src={`${BASE}img/work/${p.image}.jpg`}
                      width="960" height="470"
                      loading="lazy" decoding="async"
                      alt={`${p.title} interface`}
                    />
                  </picture>
                </span>
                <span className="tile__meta">
                  <span className="tile__title">{p.title}</span>
                  <span className="tile__year eyebrow">{p.year}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {open && <Detail project={open} onClose={close} />}
    </section>
  );
}
