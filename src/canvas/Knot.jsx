import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { getActs } from '../lib/useScrollProgress.js';
import { envelope, setOpacity } from './bands.js';

/**
 * The hero object: a torus knot in the brand violet, lit so it reads as
 * glossy against the near-black page rather than flat. It belongs to the
 * hero alone and is switched off the moment that band ends.
 */
export default function Knot({ pointer }) {
  const group = useRef();
  const mesh = useRef();
  const tilt = useRef({ x: 0, y: 0 });

  useFrame((_, dt) => {
    const g = group.current;
    const m = mesh.current;
    if (!g || !m) return;

    const t = getActs().hero;
    // The hero starts fully visible, so only fade at the tail.
    const alpha = t >= 1 ? 0 : Math.min(1, (1 - t) / 0.3);

    g.visible = alpha > 0.01;
    if (!g.visible) return;
    setOpacity(g, alpha);
    const d = Math.min(dt, 0.1);
    const k = 1 - Math.exp(-7 * d);

    tilt.current.x += (pointer.current.y * 0.26 - tilt.current.x) * k;
    tilt.current.y += (pointer.current.x * 0.38 - tilt.current.y) * k;

    m.rotation.y += d * 0.22;
    m.rotation.x += d * 0.08;

    // Parked behind the arch panel on the right, which is translucent, so
    // the knot reads as the soft violet glow inside the frame rather than
    // as a separate object. Negative z keeps it behind the portrait.
    //
    // x is the arch's centre in world units: the frame sits at about 78%
    // across the viewport, and at this depth the camera sees roughly 6.1
    // units either side of centre. Scale is held under the frame's width so
    // the knot does not spill out past its edges.
    g.position.set(3.4 + t * 0.7, 0.15 - t * 2.4, -2.0);
    g.scale.setScalar(0.82 * (1 - t * 0.3));
    g.rotation.x = tilt.current.x * 0.4;
    g.rotation.y = tilt.current.y * 0.5;
  });

  return (
    <group ref={group} position={[2.9, 0, 0]}>
      <mesh ref={mesh}>
        <torusKnotGeometry args={[1.0, 0.32, 200, 32, 2, 3]} />
        <meshPhysicalMaterial
          color="#8e43e7"
          roughness={0.28}
          metalness={0.12}
          clearcoat={0.6}
          clearcoatRoughness={0.25}
        />
      </mesh>
    </group>
  );
}
