import { forwardRef, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/**
 * Two small helpers that drei also provides. Implementing them here keeps
 * drei out of the bundle entirely, which is worth ~70 KB gzipped on a
 * chunk that is already the heaviest thing the site loads.
 */

/** A box with bevelled edges. three ships the geometry; this just wraps it. */
export const RoundedBox = forwardRef(function RoundedBox(
  { args = [1, 1, 1], radius = 0.05, steps = 4, children, ...props },
  ref
) {
  const geometry = useMemo(() => {
    const [w, h, d] = args;
    // The geometry breaks if the radius exceeds half the smallest side.
    const r = Math.min(radius, Math.min(w, h, d) / 2 - 0.001);
    return new RoundedBoxGeometry(w, h, d, steps, Math.max(r, 0.001));
  }, [args[0], args[1], args[2], radius, steps]);

  return (
    <mesh ref={ref} geometry={geometry} {...props}>
      {children}
    </mesh>
  );
});

/** A group that always turns to face the camera. */
export function Billboard({ children, ...props }) {
  const group = useRef();
  useFrame(({ camera }) => {
    if (group.current) group.current.quaternion.copy(camera.quaternion);
  });
  return (
    <group ref={group} {...props}>
      {children}
    </group>
  );
}

export { THREE };
