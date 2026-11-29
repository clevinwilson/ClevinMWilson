import { useEffect, useRef } from 'react';
import { groups, resolve } from '../data/tools.js';
import { gsap, reveal, revealBatch } from '../lib/motion.js';

function Chip({ slug }) {
  const item = resolve(slug);
  if (!item) return null;
  return (
    <li className="chip" data-chip>
      {item.svg ? (
        <span
          className="chip__icon"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: item.svg }}
        />
      ) : (
        <span className="chip__dot" aria-hidden="true" />
      )}
      <span>{item.name}</span>
    </li>
  );
}

/**
 * The resume's seven skill groups. The 3D cloud behind this section is the
 * cinematic version; this is the one you can actually read and scan.
 */
export default function Stack() {
  const root = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      reveal('[data-reveal]', { scope: root.current, start: 'top 78%' });
      revealBatch('[data-chip]', { y: 18, stagger: 0.02, max: 14, scope: root.current });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="section stack" id="stack" ref={root}>
      <div className="shell">
        <div className="section-head">
          <h2 className="section-title">Stack</h2>
          <span className="eyebrow">02 — What I build with</span>
        </div>

        <p className="lede stack__intro" data-reveal>
          Thirty-odd tools, but these are the ones I reach for without thinking.
        </p>

        {/* Empty on purpose. The 3D cloud is drawn on the canvas behind this
            block, and giving it real space is what keeps it from sitting on
            top of the chip grid below. */}
        <div className="stack__stage" id="stack-stage" aria-hidden="true">
          <span className="stack__hint eyebrow">Hover a logo</span>
        </div>

        <div className="stack__groups">
          {groups.map((g) => (
            <section className="group" key={g.title}>
              <h3 className="group__title eyebrow eyebrow--accent">{g.title}</h3>
              <ul className="group__items">
                {g.items.map((slug) => <Chip key={slug} slug={slug} />)}
              </ul>
              {g.note && <p className="group__note">{g.note}</p>}
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
