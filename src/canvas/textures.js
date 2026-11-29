import * as THREE from 'three';

/**
 * Turns the inline SVG logos into GPU textures.
 *
 * Each logo is drawn onto a transparent square canvas with a little padding,
 * then handed to three as a CanvasTexture. Rasterising once at module level
 * and caching by slug keeps this off the hot path.
 */
const cache = new Map();
const SIZE = 256;

function blankTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 2;
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function makeTexture(draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  draw(ctx, canvas);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** A word mark, for the tools that have no logo anywhere. */
export function wordTexture(label, color = '#b388f5') {
  const key = `word:${label}`;
  if (cache.has(key)) return cache.get(key);

  const tex = makeTexture((ctx) => {
    const pad = 18;
    let fontSize = 54;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Shrink until it fits the square.
    do {
      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      if (ctx.measureText(label).width <= SIZE - pad * 2) break;
      fontSize -= 2;
    } while (fontSize > 14);

    ctx.strokeStyle = 'rgba(179, 136, 245, 0.55)';
    ctx.lineWidth = 3;
    const w = Math.min(SIZE - pad, ctx.measureText(label).width + 34);
    const h = fontSize + 30;
    const x = (SIZE - w) / 2;
    const y = (SIZE - h) / 2;
    const r = h / 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = 'rgba(19, 22, 23, 0.85)';
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.fillText(label, SIZE / 2, SIZE / 2 + 1);
  });

  cache.set(key, tex);
  return tex;
}

/**
 * Rasterises an SVG string. The decode is async, so this returns a texture
 * immediately and fills it in when the image is ready.
 */
export function svgTexture(slug, svg) {
  const key = `svg:${slug}`;
  if (cache.has(key)) return cache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cache.set(key, tex);

  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const pad = SIZE * 0.1;
    const box = SIZE - pad * 2;
    const scale = Math.min(box / img.width, box / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.drawImage(img, (SIZE - w) / 2, (SIZE - h) / 2, w, h);
    tex.needsUpdate = true;
  };
  img.onerror = () => {
    // Leave the texture transparent rather than throwing; one missing logo
    // should not take the scene down.
    tex.needsUpdate = true;
  };
  img.src = url;

  return tex;
}

export function disposeTextures() {
  for (const tex of cache.values()) tex.dispose();
  cache.clear();
}

export { blankTexture };

/**
 * A wide label strip for the hovered tool's name. Sized to the text rather
 * than squeezed into a square, so long names stay readable.
 */
export function labelTexture(label, color = '#dddddd') {
  const key = `label:${label}`;
  if (cache.has(key)) return cache.get(key);

  const H = 96;
  const font = '500 44px Jost, system-ui, -apple-system, sans-serif';

  const measure = document.createElement('canvas').getContext('2d');
  measure.font = font;
  const W = Math.ceil(measure.measureText(label).width) + 72;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(label, W / 2, H / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}
