import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger, prefersReducedMotion } from './motion.js';

/**
 * One Lenis instance for the whole page, with GSAP owning the single
 * animation frame that Lenis, ScrollTrigger and the 3D canvas all share.
 *
 * Lenis wraps native scroll rather than transforming a wrapper, so
 * position: sticky, anchor jumps and find-in-page keep working.
 */
export function useLenis() {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false, // leave mobile on native momentum
      autoRaf: false,   // GSAP drives it
    });

    window.__lenis = lenis;

    const onScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onScroll);

    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Lenis keeps its own scroll position, so a native hash jump desyncs it.
    const jumpToHash = () => {
      const { hash } = window.location;
      if (!hash || hash.length < 2) return;
      const target = document.querySelector(hash);
      if (target) lenis.scrollTo(target, { immediate: true });
    };
    window.addEventListener('hashchange', jumpToHash);
    requestAnimationFrame(jumpToHash);

    return () => {
      window.removeEventListener('hashchange', jumpToHash);
      gsap.ticker.remove(tick);
      lenis.off('scroll', onScroll);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);
}
