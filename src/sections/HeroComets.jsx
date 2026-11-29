import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/motion.js';

/**
 * Each comet enters at the left around mid height and streaks up and to the
 * right, leaving through the top. `angle` is negative because a negative CSS
 * rotation turns counter-clockwise, which is what sends it upward.
 */
// `speed` is seconds for a full crossing, so a bigger number is slower.
// `length` is the tail in pixels and `head` its thickness; the bright point
// at the front is sized off `head`, so it shrinks with the rest.
const COMETS = [
  { start: 58, angle: -21, length: 210, speed: 11, gap: 1.8, delay: 0.6, alpha: 1, head: 1.9 },
  { start: 74, angle: -27, length: 150, speed: 8.5, gap: 2.6, delay: 3.1, alpha: 0.8, head: 1.6 },
  { start: 43, angle: -15, length: 260, speed: 14, gap: 3.2, delay: 6.4, alpha: 0.62, head: 1.4 },
];

/**
 * Two or three comets crossing the sky behind the wordmark.
 *
 * The travel direction and the trail have to agree, so each comet is a
 * rotated wrapper with the moving part nested inside it. GSAP composes
 * transforms as translate-then-rotate, so animating x on the rotated element
 * itself would slide it horizontally while the tail pointed somewhere else.
 * Nesting puts the translation inside the rotated frame, and the comet
 * travels exactly along its own tail.
 */
export default function HeroComets() {
  const host = useRef(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return undefined;
    if (prefersReducedMotion()) return undefined;

    const ctx = gsap.context(() => {
      const movers = el.querySelectorAll('[data-comet]');

      const build = () => {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        // Long enough to clear the far corner whatever the aspect ratio.
        const travel = Math.hypot(w, h) + 400;

        movers.forEach((node, i) => {
          const c = COMETS[i % COMETS.length];
          gsap.killTweensOf(node);
          gsap.set(node, { x: -c.length - 80, opacity: 0 });

          gsap
            .timeline({ repeat: -1, repeatDelay: c.gap, delay: c.delay })
            .to(node, { opacity: c.alpha, duration: c.speed * 0.08, ease: 'none' }, 0)
            .to(node, { x: travel, duration: c.speed, ease: 'none' }, 0)
            .to(node, { opacity: 0, duration: c.speed * 0.14, ease: 'none' }, c.speed * 0.86);
        });
      };

      build();
      const ro = new ResizeObserver(build);
      ro.observe(el);
      return () => ro.disconnect();
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div className="hero__sky" ref={host} aria-hidden="true">
      {COMETS.map((c, i) => (
        <span
          className="hero__comet"
          key={i}
          style={{ top: `${c.start}%`, transform: `rotate(${c.angle}deg)` }}
        >
          <span
            className="hero__comet-body"
            data-comet=""
            style={{ '--len': `${c.length}px`, '--head': `${c.head}px` }}
          />
        </span>
      ))}
    </div>
  );
}
