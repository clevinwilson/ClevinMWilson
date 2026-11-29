#!/usr/bin/env node
/**
 * Rebuilds everything in public/img from the sources in assets/images and the
 * raw photo at the repo root.
 *
 *   node scripts/images.mjs
 *
 * Produces, for each image, an AVIF (smallest, via macOS `sips`), a WebP
 * (via sharp, the practical fallback) and keeps a JPEG for the oldest
 * browsers. EXIF is dropped on the way through, so camera originals never
 * leak location data into the build.
 */
import sharp from 'sharp';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdir, stat, rm } from 'node:fs/promises';
import path from 'node:path';

const run = promisify(execFile);
const root = path.resolve(import.meta.dirname, '..');
const SRC = path.join(root, 'src-photos');
const OUT = path.join(root, 'public', 'img');

const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
const size = async (p) => (await stat(p).catch(() => ({ size: 0 }))).size;

/** macOS sips is the only AVIF encoder on this machine. */
async function avif(from, to, quality = 65) {
  try {
    await run('sips', ['-s', 'format', 'avif', '-s', 'formatOptions', String(quality), from, '--out', to]);
    return true;
  } catch {
    return false;
  }
}

async function convert(src, outDir, name, width, { alpha = false, q = 72 } = {}) {
  await mkdir(outDir, { recursive: true });
  const base = path.join(outDir, name);

  const pipeline = sharp(src).rotate().resize({ width, withoutEnlargement: true });

  // WebP keeps alpha and is the workhorse fallback.
  await pipeline.clone().webp({ quality: q, effort: 6 }).toFile(`${base}.webp`);

  // A flattened JPEG for the last-resort case; pointless for cut-outs.
  if (!alpha) {
    await pipeline.clone().jpeg({ quality: q, mozjpeg: true, progressive: true }).toFile(`${base}.jpg`);
  }

  // AVIF needs a real file on disk for sips, so go via the WebP we just wrote.
  const tmp = `${base}.tmp.png`;
  await pipeline.clone().png({ compressionLevel: 9 }).toFile(tmp);
  const ok = await avif(tmp, `${base}.avif`, q - 5);
  await rm(tmp, { force: true });

  const sizes = [
    ok ? `avif ${kb(await size(`${base}.avif`))}` : 'avif —',
    `webp ${kb(await size(`${base}.webp`))}`,
    !alpha ? `jpg ${kb(await size(`${base}.jpg`))}` : null,
  ].filter(Boolean);
  console.log(`  ${name.padEnd(18)} ${width}px  ${sizes.join('  ')}`);
}

// ---------------------------------------------------------------- the photo
// Produced by scripts/cutout.swift from the raw camera file.
const HERO = path.join(root, '.cache', 'clevin-hero.png');

// ------------------------------------------------------- project screenshots
const WORK = [
  ['learnwise.png', 'learnwise'],
  ['Fliqcart.jpg', 'fliqcart'],
  ['moviefliq.jpg', 'moviefliq'],
  ['achivianode.jpg', 'achivia'],
  ['olxreact.jpg', 'olx'],
  ['applestorenode.jpg', 'applestore-node'],
  ['disneyreact.jpg', 'disney'],
  ['netflixreact.jpg', 'netflix'],
  ['applestorereact.jpg', 'applestore-react'],
  ['ghfnode.jpg', 'ghf'],
  ['dreamhaulage1.jpg', 'dreamhaulage'],
];

console.log('\nhero');
if (await size(HERO)) {
  await convert(HERO, path.join(OUT, 'hero'), 'clevin-hero', 1200, { alpha: true, q: 74 });
  await convert(HERO, path.join(OUT, 'hero'), 'clevin-hero-sm', 600, { alpha: true, q: 74 });
} else {
  console.log('  skipped — run: swift scripts/cutout.swift clevin-new.jpg .cache/clevin-hero.png 2.5 g');
}

console.log('\nwork');
for (const [file, name] of WORK) {
  const src = path.join(SRC, file);
  if (!(await size(src))) { console.log(`  ${name}: missing ${file}`); continue; }
  await convert(src, path.join(OUT, 'work'), name, 960, { q: 70 });
}

// Device screens: small, square-ish textures for the 3D laptop/tablet/phone.
console.log('\ndevice screens');
for (const [file, name] of [['learnwise.png', 'screen-laptop'], ['Fliqcart.jpg', 'screen-tablet'], ['moviefliq.jpg', 'screen-phone']]) {
  const src = path.join(SRC, file);
  if (!(await size(src))) continue;
  await mkdir(path.join(OUT, 'screen'), { recursive: true });
  const out = path.join(OUT, 'screen', `${name}.webp`);
  await sharp(src).resize({ width: 1024 }).webp({ quality: 78, effort: 6 }).toFile(out);
  console.log(`  ${name.padEnd(18)} webp ${kb(await size(out))}`);
}

console.log('\ndone\n');
