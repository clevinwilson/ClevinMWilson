import { useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { RoundedBox } from './primitives.jsx';
import * as THREE from 'three';
import { getActs } from '../lib/useScrollProgress.js';
import { envelope, setOpacity } from './bands.js';

const BODY = {
  color: '#16181a',
  roughness: 0.35,
  metalness: 0.45,
  clearcoat: 0.8,
  clearcoatRoughness: 0.3,
};

function useScreen(url) {
  const tex = useLoader(THREE.TextureLoader, url);
  return useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, [tex]);
}

function Screen({ width, height, url, inset = 0.045, z = 0.041 }) {
  const map = useScreen(url);
  return (
    <mesh position={[0, 0, z]}>
      <planeGeometry args={[width - inset * 2, height - inset * 2]} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  );
}

/** Laptop: a base and a lid in a hinge group, so the lid can open. */
function Laptop({ screen }) {
  const W = 3.1;
  const H = 2.0;

  return (
    <group>
      {/* base */}
      <RoundedBox args={[W, 0.08, 2.1]} radius={0.035} smoothness={3} position={[0, -0.04, 1.05]}>
        <meshPhysicalMaterial {...BODY} />
      </RoundedBox>
      {/* trackpad hint */}
      <mesh position={[0, 0.005, 1.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.0, 0.68]} />
        <meshPhysicalMaterial color="#1f2325" roughness={0.5} />
      </mesh>
      {/* lid */}
      <group rotation={[-0.3, 0, 0]}>
        <RoundedBox args={[W, H, 0.08]} radius={0.035} smoothness={3} position={[0, H / 2, 0]}>
          <meshPhysicalMaterial {...BODY} />
        </RoundedBox>
        <group position={[0, H / 2, 0.042]}>
          <Screen width={W} height={H} url={screen} />
        </group>
        {/* accent rim so the silhouette reads against the dark page */}
        <mesh position={[0, H / 2, -0.045]}>
          <planeGeometry args={[W * 1.004, H * 1.004]} />
          <meshBasicMaterial color="#8e43e7" transparent opacity={0.22} />
        </mesh>
      </group>
    </group>
  );
}

function Tablet({ screen }) {
  const W = 1.9;
  const H = 2.6;
  return (
    <group>
      <RoundedBox args={[W, H, 0.075]} radius={0.09} smoothness={4}>
        <meshPhysicalMaterial {...BODY} />
      </RoundedBox>
      <group position={[0, 0, 0.039]}>
        <Screen width={W} height={H} url={screen} inset={0.1} z={0.001} />
      </group>
      <mesh position={[0, 0, -0.042]}>
        <planeGeometry args={[W * 1.01, H * 1.01]} />
        <meshBasicMaterial color="#8e43e7" transparent opacity={0.2} />
      </mesh>
    </group>
  );
}

function Phone({ screen }) {
  const W = 1.0;
  const H = 2.05;
  return (
    <group>
      <RoundedBox args={[W, H, 0.07]} radius={0.13} smoothness={5}>
        <meshPhysicalMaterial {...BODY} />
      </RoundedBox>
      <group position={[0, 0, 0.036]}>
        <Screen width={W} height={H} url={screen} inset={0.055} z={0.001} />
      </group>
      {/* notch */}
      <RoundedBox args={[0.3, 0.07, 0.02]} radius={0.03} smoothness={3} position={[0, H / 2 - 0.1, 0.045]}>
        <meshBasicMaterial color="#0b0d0e" />
      </RoundedBox>
      <mesh position={[0, 0, -0.04]}>
        <planeGeometry args={[W * 1.02, H * 1.02]} />
        <meshBasicMaterial color="#8e43e7" transparent opacity={0.2} />
      </mesh>
    </group>
  );
}

/**
 * The three devices hand off to each other across the work section: the
 * laptop rotates in, the tablet takes over, then the phone.
 */
export default function Devices({ base }) {
  const group = useRef();
  const laptop = useRef();
  const tablet = useRef();
  const phone = useRef();

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;

    const t = getActs().devices;
    const alpha = envelope(t, 0.12);

    g.visible = alpha > 0.01;
    if (!g.visible) return;

    const time = state.clock.elapsedTime;

    // Three overlapping windows, each device peaking in turn.
    const stage = t * 3;
    const place = (ref, index) => {
      const node = ref.current;
      if (!node) return;
      const local = stage - index;                 // its own 0..1 window
      const near = 1 - Math.abs(local - 0.5) * 1.9;
      const vis = Math.max(0, Math.min(1, near));
      node.visible = vis > 0.02;
      if (!node.visible) return;

      // Sit right of centre so the project copy on the left stays clear.
      node.position.x = 3.5 + (local - 0.5) * 2.4;
      node.position.y = Math.sin(time * 0.5 + index) * 0.14 - (1 - vis) * 0.5;
      node.rotation.y = -0.55 + (local - 0.5) * 1.3 + Math.sin(time * 0.3 + index) * 0.05;
      node.rotation.x = 0.07 + Math.sin(time * 0.4 + index * 2) * 0.03;
      node.scale.setScalar(0.52 + vis * 0.26);
      setOpacity(node, Math.min(1, vis * 1.5) * alpha);
    };

    place(laptop, 0);
    place(tablet, 1);
    place(phone, 2);
  });

  return (
    <group ref={group}>
      <group ref={laptop} position={[3.5, -0.5, 0]}>
        <Laptop screen={`${base}img/screen/screen-laptop.webp`} />
      </group>
      <group ref={tablet} position={[3.5, 0, 0]}>
        <Tablet screen={`${base}img/screen/screen-tablet.webp`} />
      </group>
      <group ref={phone} position={[3.5, 0, 0]}>
        <Phone screen={`${base}img/screen/screen-phone.webp`} />
      </group>
    </group>
  );
}
