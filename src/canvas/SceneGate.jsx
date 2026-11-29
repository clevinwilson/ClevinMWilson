import { Suspense, lazy, useEffect, useState } from 'react';
import { canRender3D } from '../lib/motion.js';

const Scene = lazy(() => import('./Scene.jsx'));

/**
 * Keeps the entire 3D bundle out of the critical path. The chunk is only
 * requested once the browser is idle, and never at all on a device that
 * would struggle with it or a visitor who has asked for less motion.
 */
export default function SceneGate() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!canRender3D()) return undefined;
    const idle =
      window.requestIdleCallback ?? ((fn) => window.setTimeout(fn, 300));
    const cancel =
      window.cancelIdleCallback ?? window.clearTimeout;
    const handle = idle(() => setShow(true), { timeout: 2500 });
    return () => cancel(handle);
  }, []);

  if (!show) return <div className="scene scene--static" aria-hidden="true" />;

  return (
    <Suspense fallback={<div className="scene scene--static" aria-hidden="true" />}>
      <Scene />
    </Suspense>
  );
}
