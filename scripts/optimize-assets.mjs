// Converts Poly Haven JPG textures in public/assets to compact WebP files.
// Usage: node scripts/optimize-assets.mjs   (run after scripts/fetch-assets.mjs)
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(process.cwd(), 'public', 'assets');

// Per-map settings: roughness / ARM maps are low-frequency, so they are halved in size.
function settingsFor(fileName) {
  const n = fileName.toLowerCase();
  if (n.includes('rough') || n.includes('_arm')) return { quality: 72, size: 512 };
  if (n.includes('nor')) return { quality: 86, size: 1024 };
  return { quality: 80, size: 1024 };
}

async function walk(dir) {
  const out = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

async function convert(jpgPath) {
  const { quality, size } = settingsFor(path.basename(jpgPath));
  const webpPath = jpgPath.replace(/\.jpe?g$/i, '.webp');
  const before = (await fs.stat(jpgPath)).size;
  await sharp(jpgPath)
    .resize({ width: size, height: size, fit: 'inside', withoutEnlargement: true })
    .webp({ quality, effort: 6 })
    .toFile(webpPath);
  const after = (await fs.stat(webpPath)).size;
  await fs.unlink(jpgPath);
  return { before, after };
}

async function rewriteGltf(gltfPath) {
  const json = JSON.parse(await fs.readFile(gltfPath, 'utf8'));
  let changed = false;
  for (const img of json.images || []) {
    if (img.uri && /\.jpe?g$/i.test(img.uri)) {
      img.uri = img.uri.replace(/\.jpe?g$/i, '.webp');
      img.mimeType = 'image/webp';
      changed = true;
    }
  }
  if (changed) await fs.writeFile(gltfPath, JSON.stringify(json, null, 2));
  return changed;
}

async function main() {
  const files = await walk(ROOT);
  let totalBefore = 0;
  let totalAfter = 0;
  let count = 0;
  for (const f of files) {
    if (!/\.jpe?g$/i.test(f)) continue;
    const { before, after } = await convert(f);
    totalBefore += before;
    totalAfter += after;
    count++;
    console.log(`${path.relative(ROOT, f)}: ${(before / 1024).toFixed(0)} KB -> ${(after / 1024).toFixed(0)} KB`);
  }
  for (const f of files) {
    if (f.endsWith('.gltf') && (await rewriteGltf(f))) {
      console.log(`rewrote image URIs in ${path.relative(ROOT, f)}`);
    }
  }
  console.log(
    `Converted ${count} images: ${(totalBefore / 1048576).toFixed(2)} MB -> ${(totalAfter / 1048576).toFixed(2)} MB`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
