import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { damp3 } from './damp.js';
import { getActs } from '../lib/useScrollProgress.js';

/**
 * Scroll owns the camera; each object owns only its own idle motion.
 *
 * The camera never goes inside the tool sphere. Flying through the centre
 * sounds good and looks wrong: logos balloon past the near plane and the
 * section's text becomes unreadable behind them. Closing from 12 to 7.6
 * against a radius of 5 gives the sense of moving in while keeping the
 * whole cloud in frame.
 */
export default function Rig({ pointer }) {
  const { camera } = useThree();
  // Carried velocity, one slot per axis, for the smooth-damp.
  const vel = useRef(new Float32Array(3));

  useFrame((_, dt) => {
    const { hero, tools, devices } = getActs();
    const d = Math.min(dt, 0.1);

    let x = 0;
    let y = 0;
    let z = 8;

    if (devices > 0 && devices < 1) {
      z = 7.8 - Math.sin(devices * Math.PI) * 1.2;
      y = -0.15;
      x = Math.sin(devices * Math.PI) * 0.5;
    } else if (tools > 0 && tools < 1) {
      z = 11 - tools * 3.2;                 // 11 -> 7.8, stays outside r=3.9
      y = Math.sin(tools * Math.PI) * 0.35;
      x = Math.sin(tools * Math.PI) * 0.4;
    } else {
      z = 8 - hero * 0.6;
    }

    const px = x + pointer.current.x * 0.4;
    const py = y + pointer.current.y * -0.26;

    damp3(camera.position, [px, py, z], 0.3, d, vel.current);
    camera.lookAt(0, 0, 0);
  });

  return null;
}
