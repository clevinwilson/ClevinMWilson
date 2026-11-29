/**
 * Helpers for turning an act's 0..1 progress into something an object can
 * use. The acts themselves come from real section positions, see
 * lib/useScrollProgress.js.
 */

/**
 * Opacity envelope: fades up over the first `edge` of the act and back down
 * over the last `edge`, so nothing pops in or lingers into the next section.
 * Returns 0 outside the act entirely.
 */
export function envelope(t, edge = 0.18) {
  if (t <= 0 || t >= 1) return 0;
  return Math.min(1, Math.min(t, 1 - t) / edge);
}

/** Walks a subtree making every material transparent at the given alpha. */
export function setOpacity(root, alpha) {
  root.traverse((child) => {
    const mat = child.material;
    if (!mat) return;
    const list = Array.isArray(mat) ? mat : [mat];
    for (const m of list) {
      if (!('opacity' in m)) continue;
      m.transparent = true;
      m.opacity = alpha;
      m.depthWrite = alpha > 0.95;
    }
  });
}
