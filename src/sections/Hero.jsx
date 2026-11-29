import { useEffect, useRef } from 'react';
import { profile } from '../data/profile.js';
import { gsap, prefersReducedMotion } from '../lib/motion.js';
import HeroComets from './HeroComets.jsx';

const BASE = import.meta.env.BASE_URL;

/**
 * Scales the wordmark so it touches both gutters at any viewport width.
 *
 * The subtlety: applying the scale changes the element's height, which
 * changes the page height, which fires a ResizeObserver watching the body,
 * which reapplies the scale. That loop runs every frame and starves
 * everything else. So only react when the available WIDTH actually changes.
 */
function useEdgeToEdge(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    let lastWidth = -1;
    let frame = 0;

    const fit = () => {
      const parent = el.parentElement;
      if (!parent) return;
      const available = parent.clientWidth;
      if (available === lastWidth || available === 0) return;
      lastWidth = available;

      el.style.setProperty('--fit', '1');
      const natural = el.scrollWidth;
      if (natural > 0) {
        el.style.setProperty('--fit', (available / natural).toFixed(4));
      }
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    };

    let ro;
    // Measuring before the webfont resolves gives fallback metrics and the
    // fit visibly jumps, so wait for it, but never forever.
    Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise((r) => setTimeout(r, 900)),
    ]).then(() => {
      fit();
      // Watch the line box, not the body, and only for width.
      ro = new ResizeObserver(schedule);
      if (el.parentElement) ro.observe(el.parentElement);
    });

    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', schedule);
      ro?.disconnect();
    };
  }, [ref]);
}

export default function Hero() {
  const root = useRef(null);
  const photo = useRef(null);
  const line1 = useRef(null);
  const line2 = useRef(null);

  useEdgeToEdge(line1);
  useEdgeToEdge(line2);

  useEffect(() => {
    const el = root.current;
    if (!el) return undefined;

    let cancelled = false;
    // An empty context up front, then ctx.add() for the real work. The
    // timeline is built after a promise resolves, and anything created in an
    // async callback escapes gsap.context() unless it is added explicitly.
    // Without this, React StrictMode's double-invoke leaves an orphaned
    // tween that cleanup cannot reach, and the wordmark stays parked
    // off-screen behind its overflow:hidden line box.
    const ctx = gsap.context(() => {}, el);

    const build = () => {
      if (cancelled) return;

      ctx.add(() => {
        if (prefersReducedMotion()) {
          gsap.set(
            [photo.current, line1.current, line2.current, ...el.querySelectorAll('[data-hero-fade]')],
            { opacity: 1, y: 0, clearProps: 'transform,filter' }
          );
          return;
        }

        const lowMemory =
          typeof navigator.deviceMemory === 'number' && navigator.deviceMemory < 4;

        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

        // A real perspective dolly, not a scale fake. translateZ under a
        // perspective gives genuine foreshortening, which is what reads as
        // somebody walking toward you; scale alone reads as a zoom.
        tl.fromTo(
          photo.current,
          {
            z: -1150,
            yPercent: 10,
            opacity: 0,
            filter: lowMemory ? 'none' : 'blur(16px)',
          },
          { z: 0, yPercent: 0, opacity: 1, duration: 1.6, overwrite: 'auto' }
        )
          .to(
            photo.current,
            { filter: 'blur(0px)', duration: 1.05, ease: 'power2.out' },
            '<0.12'
          )
          .fromTo(
            [line1.current, line2.current],
            { yPercent: 108 },
            { yPercent: 0, duration: 1.15, stagger: 0.085, overwrite: 'auto' },
            0.18
          )
          .fromTo(
            el.querySelectorAll('[data-hero-fade]'),
            { y: 22, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.7, stagger: 0.05, overwrite: 'auto' },
            0.62
          );
      });
    };

    // Never let a slow font response leave the hero invisible.
    Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise((r) => setTimeout(r, 900)),
    ]).then(build);

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, []);

  return (
    <section className="hero" id="home" ref={root}>
      {/* Before .hero__inner, so the comets pass behind the wordmark. */}
      <HeroComets />

      <div className="hero__inner shell">
        <div className="hero__col">
          <p className="eyebrow hero__eyebrow" data-hero-fade>{profile.role}</p>

          <h1 className="hero__name" aria-label={profile.name}>
            <span className="hero__line"><span ref={line1}>{profile.first}</span></span>
            <span className="hero__line">
              <span ref={line2}>
                {profile.last}<span className="hero__dot">.</span>
              </span>
            </span>
          </h1>

          <p className="hero__sub" data-hero-fade>
            <span className="hero__plus" aria-hidden="true">+</span>
            <span>
              {profile.tagline[0]}
              <br />
              <span className="hero__sub-dim">{profile.tagline[1]}</span>
            </span>
          </p>

          <div className="hero__actions">
            <a className="btn hero__cta" href="#work" data-hero-fade>
              Explore my work
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 4v15m0 0 6-6m-6 6-6-6" stroke="currentColor" strokeWidth="2"
                  strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
            <p className="hero__where" data-hero-fade>
              Based in <strong>{profile.location}</strong>
            </p>
          </div>
        </div>

        <div className="hero__stage">
          <div className="hero__frame">
            {/* The blur lives on its own layer rather than on .hero__frame.
                backdrop-filter creates a stacking context that flattens 3D
                transforms in its subtree, which would silently kill the
                photo's translateZ dolly. */}
            <span className="hero__glass" aria-hidden="true" />
            <picture>
              <source srcSet={`${BASE}img/hero/clevin-hero.avif`} type="image/avif" />
              <img
                ref={photo}
                className="hero__photo"
                src={`${BASE}img/hero/clevin-hero.webp`}
                width="1200"
                height="1166"
                alt="Clevin M Wilson"
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          </div>
        </div>
      </div>

      <p className="hero__vertical eyebrow" aria-hidden="true">
        {profile.location} · {profile.timezone}
      </p>
    </section>
  );
}
