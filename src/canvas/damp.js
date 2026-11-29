/**
 * Critically-damped smoothing toward a target, the same algorithm maath's
 * easing.damp3 uses, so the camera feel is unchanged.
 *
 * This exists so the project does not depend on `maath` for one function.
 * maath declares a hard peer dependency on `@types/three`, which pulls in a
 * physics engine, a tween library, meshoptimizer and fflate. npm 11 skipped
 * those when writing the lock file and npm 10 in CI insisted on them, so
 * `npm ci` failed on a lock that installed perfectly well locally. Removing
 * the dependency removes the disagreement.
 *
 * Standard smooth-damp (Game Programming Gems 4, as used by Unity's
 * Mathf.SmoothDamp): approaches the target without overshoot, and is
 * framerate independent because `smoothTime` is in seconds rather than
 * being a per-frame fraction.
 */
function dampScalar(current, target, smoothTime, dt, vel, i) {
  const omega = 2 / Math.max(smoothTime, 1e-4);
  const x = omega * dt;
  // Cheap approximation of exp(-x), accurate enough over a frame.
  const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);

  const change = current - target;
  const temp = (vel[i] + omega * change) * dt;
  vel[i] = (vel[i] - omega * temp) * exp;

  let out = target + (change + temp) * exp;
  // Stop a sign flip from overshooting past the target.
  if (target - current > 0 === out > target) {
    out = target;
    vel[i] = 0;
  }
  return out;
}

/**
 * Damps a Vector3-like toward `[x, y, z]`, in place.
 *
 * @param {{x:number,y:number,z:number}} current  mutated
 * @param {number[]} target
 * @param {number} smoothTime  roughly the seconds to reach the target
 * @param {number} dt          frame delta, in seconds
 * @param {Float32Array} vel   3 slots of carried velocity, one per axis
 */
export function damp3(current, target, smoothTime, dt, vel) {
  current.x = dampScalar(current.x, target[0], smoothTime, dt, vel, 0);
  current.y = dampScalar(current.y, target[1], smoothTime, dt, vel, 1);
  current.z = dampScalar(current.z, target[2], smoothTime, dt, vel, 2);
}
