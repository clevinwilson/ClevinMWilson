import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard } from './primitives.jsx';
import { cloudItems, fibonacciSphere } from '../data/tools.js';
import { svgTexture, wordTexture, labelTexture } from './textures.js';
import { getActs } from '../lib/useScrollProgress.js';
import { envelope } from './bands.js';

const RADIUS = 3.9;
const LOGO = 0.58;

function Logo({ item, position, onHover, hovered }) {
  const ref = useRef();
  const scale = useRef(1);

  const texture = useMemo(
    () => (item.kind === 'word' ? wordTexture(item.name) : svgTexture(item.slug, item.svg)),
    [item]
  );

  useFrame((_, dt) => {
    const m = ref.current;
    if (!m) return;
    const target = hovered ? 1.35 : 1;
    const k = 1 - Math.exp(-10 * Math.min(dt, 0.1));
    scale.current += (target - scale.current) * k;
    m.scale.setScalar(scale.current);
  });

  const size = item.kind === 'word' ? LOGO * 1.5 : LOGO;

  return (
    <Billboard position={position}>
      <mesh
        ref={ref}
        onPointerOver={(e) => { e.stopPropagation(); onHover(item); }}
        onPointerOut={(e) => { e.stopPropagation(); onHover(null); }}
      >
        <planeGeometry args={[size, size]} />
        <meshBasicMaterial map={texture} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </Billboard>
  );
}

/**
 * The name of whatever is hovered, drawn onto a canvas texture. drei's
 * <Text> would do this too, but it pulls in a full SDF text engine for
 * what is one short string.
 */
function HoverLabel({ name }) {
  const texture = useMemo(() => labelTexture(name), [name]);
  const aspect = texture.image.width / texture.image.height;
  return (
    <Billboard position={[0, -RADIUS - 0.9, 0]}>
      <mesh>
        <planeGeometry args={[1.5 * aspect, 1.5]} />
        <meshBasicMaterial map={texture} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </Billboard>
  );
}

/**
 * Every tool on the resume, spread evenly over a sphere that turns slowly
 * while the camera closes in on it.
 *
 * The camera deliberately stops just short of the surface rather than
 * passing through the middle: inside the sphere individual logos blow up
 * to fill the screen and the whole thing reads as broken rather than
 * designed, and it buries the text of the section it sits behind.
 */
export default function ToolCloud({ onHoverChange }) {
  const group = useRef();
  const [hovered, setHovered] = useState(null);

  const positions = useMemo(() => fibonacciSphere(cloudItems.length, RADIUS), []);

  const handleHover = (item) => {
    setHovered(item);
    onHoverChange?.(item);
  };

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;

    const t = getActs().tools;
    const alpha = envelope(t, 0.22);

    g.visible = alpha > 0.01;
    if (!g.visible) {
      if (hovered) handleHover(null);
      return;
    }

    g.rotation.y += Math.min(dt, 0.1) * 0.08;
    g.rotation.x = Math.sin(state.clock.elapsedTime * 0.12) * 0.07;

    // Sit in the right third rather than across the column of text.
    g.position.x = 1.6;
    g.position.y = 0.2;

    // Cap the alpha so section copy stays readable through the cloud.
    const a = alpha;
    g.traverse((child) => {
      if (child.material && 'opacity' in child.material) child.material.opacity = a;
    });
  });

  return (
    <group ref={group}>
      {cloudItems.map((item, i) => (
        <Logo
          key={item.slug}
          item={item}
          position={positions[i]}
          onHover={handleHover}
          hovered={hovered?.slug === item.slug}
        />
      ))}
      {hovered && <HoverLabel name={hovered.name} />}
    </group>
  );
}
