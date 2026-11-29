import { useEffect } from 'react';
import { gsap, ScrollTrigger } from './motion.js';

/**
 * Scroll state shared with the 3D canvas.
 *
 * Held in a plain module object rather than React state so the render loop
 * can read it every frame without causing a re-render.
 *
 * `acts` is the important part. Each 3D element is tied to a real section
 * of the page rather than a guessed fraction of total scroll: the page is
 * over twelve thousand pixels tall, so "the hero occupies the first 13%"
 * is wrong by a factor of one and a half, and objects linger into the
 * sections below. Measuring the sections themselves cannot drift.
 */
const state = {
  current: 0,
  velocity: 0,
  acts: { hero: 0, tools: 0, devices: 0 },
};

export function getScrollProgress() {
  return state;
}

export function getActs() {
  return state.acts;
}

/** The sections each 3D act is pinned to, and where it starts and ends. */
const ACTS = [
  { key: 'hero', selector: '.hero', start: 'top top', end: 'bottom top' },
  { key: 'tools', selector: '#stack-stage', start: 'top bottom', end: 'bottom top' },
  { key: 'devices', selector: '#experience', start: 'top bottom', end: 'bottom top' },
];

export function useScrollProgressDriver() {
  useEffect(() => {
    const triggers = [
      ScrollTrigger.create({
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate(self) {
          state.current = self.progress;
          state.velocity = self.getVelocity();
        },
      }),
    ];

    for (const act of ACTS) {
      const el = document.querySelector(act.selector);
      if (!el) continue;
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: act.start,
          end: act.end,
          onUpdate(self) { state.acts[act.key] = self.progress; },
          onLeave() { state.acts[act.key] = 1; },
          onLeaveBack() { state.acts[act.key] = 0; },
        })
      );
    }

    return () => triggers.forEach((t) => t.kill());
  }, []);
}

/** Linear ramp between two scroll positions, clamped at both ends. */
export function band(p, from, to) {
  if (to === from) return 0;
  return gsap.utils.clamp(0, 1, (p - from) / (to - from));
}
