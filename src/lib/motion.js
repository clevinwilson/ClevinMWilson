import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** iOS Safari refreshes on URL-bar collapse, which jumps mid-scroll. */
ScrollTrigger.config({ ignoreMobileResize: true });

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Rough proxy for "this device will struggle with WebGL". */
export function canRender3D() {
  if (typeof window === 'undefined') return false;
  if (prefersReducedMotion()) return false;
  if (navigator.connection?.saveData) return false;
  if (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory < 4) return false;
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Resolve targets inside a given root. gsap.context scopes selector strings
 * used directly by gsap methods, but not ones passed through a helper like
 * this, so the scope has to be applied by hand or every section ends up
 * animating every other section's elements.
 */
function query(targets, scope) {
  if (typeof targets !== 'string') return gsap.utils.toArray(targets);
  const root = scope ?? document;
  return Array.from(root.querySelectorAll(targets));
}

/**
 * Fade-and-rise reveal. Elements start visible in CSS; this hides them only
 * once it is certain the tween will run.
 */
export function reveal(targets, { y = 28, stagger = 0.06, scope, trigger, start = 'top 85%', delay = 0 } = {}) {
  const els = query(targets, scope);
  if (!els.length) return null;

  if (prefersReducedMotion()) {
    gsap.set(els, { opacity: 1, y: 0 });
    return null;
  }

  return gsap.fromTo(
    els,
    { opacity: 0, y },
    {
      opacity: 1,
      y: 0,
      duration: 0.85,
      ease: 'power3.out',
      stagger,
      delay,
      scrollTrigger: {
        trigger: trigger ?? scope ?? els[0],
        start,
        once: true,
        fastScrollEnd: true,
      },
      onStart() { gsap.set(els, { willChange: 'transform, opacity' }); },
      onComplete() { gsap.set(els, { willChange: 'auto' }); },
    }
  );
}

/** Same idea, batched, for grids where one trigger should cover many cards. */
export function revealBatch(selector, { y = 34, stagger = 0.07, max = 8, scope } = {}) {
  const els = query(selector, scope);
  if (!els.length) return;

  if (prefersReducedMotion()) {
    gsap.set(els, { opacity: 1, y: 0 });
    return;
  }

  gsap.set(els, { opacity: 0, y });
  ScrollTrigger.batch(els, {
    start: 'top 88%',
    once: true,
    batchMax: max,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger,
        overwrite: true,
      }),
  });
}


export { gsap, ScrollTrigger };
