import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import Knot from './Knot.jsx';
import ToolCloud from './ToolCloud.jsx';
import Devices from './Devices.jsx';
import Rig from './Rig.jsx';
import { getActs } from '../lib/useScrollProgress.js';

const BASE = import.meta.env.BASE_URL;

/**
 * One persistent canvas behind the whole page. Mounting and unmounting a
 * canvas per section would thrash WebGL contexts, so instead each piece of
 * geometry hides itself when its scroll window is not active.
 */
export default function Scene() {
  const pointer = useRef({ x: 0, y: 0 });
  const wrap = useRef();
  const [running, setRunning] = useState(true);
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Stop rendering entirely once the page scrolls past everything 3D, and
  // whenever the tab is hidden.
  useEffect(() => {
    let raf;
    const check = () => {
      const { hero, tools, devices } = getActs();
      // Nothing is on screen once every act has finished, so stop rendering.
      const live = hero < 1 || (tools > 0 && tools < 1) || (devices > 0 && devices < 1);
      setRunning(live && !document.hidden);
      // Only take pointer events while the cloud is up, otherwise the canvas
      // would swallow clicks meant for the page.
      setInteractive(tools > 0.02 && tools < 0.98);
      raf = requestAnimationFrame(check);
    };
    raf = requestAnimationFrame(check);
    const onVis = () => setRunning(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <div
      ref={wrap}
      className="scene"
      aria-hidden="true"
      style={{ pointerEvents: interactive ? 'auto' : 'none' }}
    >
      <Canvas
        dpr={[1, 1.75]}
        frameloop={running ? 'always' : 'never'}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'low-power',
          preserveDrawingBuffer: false,
        }}
        camera={{ fov: 42, position: [0, 0, 8], near: 0.1, far: 100 }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault());
        }}
      >
        <ambientLight intensity={0.55} color="#1a0e2e" />
        <directionalLight position={[3, 4, 5]} intensity={1.6} color="#ffffff" />
        <pointLight position={[-4, -2, 3]} intensity={28} color="#5e82ee" distance={22} />
        <pointLight position={[4, 2, -3]} intensity={16} color="#8e43e7" distance={20} />

        <Rig pointer={pointer} />

        <Suspense fallback={null}>
          <Knot pointer={pointer} />
          <ToolCloud />
          <Devices base={BASE} />
        </Suspense>
      </Canvas>
    </div>
  );
}
