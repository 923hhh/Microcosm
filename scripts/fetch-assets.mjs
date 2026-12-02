import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(process.cwd(), 'public', 'assets');

const HDRI_IDS = ['studio_small_09'];

const TEXTURE_IDS = [
  'black_walnut_veneer_01',
  'excavated_soil_wall',
  'forest_floor',
  'cliff_side',
  'cobblestone_02',
  'brown_planks_05',
  'clay_roof_tiles_02',
  'bark_brown_02',
];

const MODEL_IDS = [
  'boulder_01',
  'coast_rocks_01',
  'fern_02',
  'moss_01',
  'pine_tree_01',
  'island_tree_01',
  'jacaranda_tree',
  'dead_tree_trunk',
  'desk_lamp_arm_01',
  'binder_notebook',
];

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function downloadFile(url, destPath) {
  try {
    const stat = await fs.stat(destPath);
    if (stat.size > 0) return stat.size;
  } catch {
    // file missing, proceed to download
  }
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed download ${url}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length === 0) throw new Error(`Empty download for ${url}`);
  await fs.writeFile(destPath, buf);
  return buf.length;
}

function pickFirstMap(obj, candidates) {
  for (const k of candidates) {
    if (obj[k]) return obj[k];
  }
  return null;
}

async function fetchHDRI(id) {
  const data = await fetchJson(`https://api.polyhaven.com/files/${id}`);
  const info = data?.hdri?.['1k']?.hdr;
  if (!info?.url) throw new Error(`No 1k hdr found for ${id}`);
  const dest = path.join(ROOT, 'hdri', `${id}_1k.hdr`);
  const bytes = await downloadFile(info.url, dest);
  return { id, bytes };
}

async function fetchTextureSet(id) {
  const data = await fetchJson(`https://api.polyhaven.com/files/${id}`);
  const diffNode = pickFirstMap(data, ['Diffuse', 'diff', 'col', 'albedo']);
  const norNode = pickFirstMap(data, ['nor_gl', 'nor_dx', 'Normal']);
  const roughNode = pickFirstMap(data, ['Rough', 'rough']);

  const jobs = [
    ['diff', diffNode?.['1k']?.jpg?.url || diffNode?.['1k']?.png?.url],
    ['nor_gl', norNode?.['1k']?.jpg?.url || norNode?.['1k']?.png?.url],
    ['rough', roughNode?.['1k']?.jpg?.url || roughNode?.['1k']?.png?.url],
  ];

  let totalBytes = 0;
  for (const [kind, url] of jobs) {
    if (!url) throw new Error(`Missing 1k ${kind} url for texture ${id}`);
    const ext = url.endsWith('.png') ? 'png' : 'jpg';
    const dest = path.join(ROOT, 'textures', id, `${kind}.${ext}`);
    totalBytes += await downloadFile(url, dest);
  }
  return { id, bytes: totalBytes };
}

async function fetchModel(id) {
  const data = await fetchJson(`https://api.polyhaven.com/files/${id}`);
  const gltfEntry = data?.gltf?.['1k']?.gltf;
  if (!gltfEntry?.url) {
    throw new Error(`No 1k gltf found for model ${id}`);
  }

  const baseDir = path.join(ROOT, 'models', id);
  let totalBytes = 0;
  totalBytes += await downloadFile(gltfEntry.url, path.join(baseDir, `${id}_1k.gltf`));

  const includes = gltfEntry.include || {};
  for (const [relPath, incInfo] of Object.entries(includes)) {
    if (!incInfo?.url) continue;
    totalBytes += await downloadFile(incInfo.url, path.join(baseDir, relPath));
  }
  return { id, files: 1 + Object.keys(includes).length, bytes: totalBytes };
}

async function main() {
  console.log('Downloading CC0 Poly Haven 1K assets to', ROOT);

  for (const id of HDRI_IDS) {
    const res = await fetchHDRI(id);
    console.log(`[HDRI] ${res.id}: ${(res.bytes / 1024).toFixed(1)} KB`);
  }

  for (const id of TEXTURE_IDS) {
    const res = await fetchTextureSet(id);
    console.log(`[TEX]  ${res.id}: ${(res.bytes / 1024).toFixed(1)} KB`);
  }

  for (const id of MODEL_IDS) {
    try {
      const res = await fetchModel(id);
      console.log(`[MOD]  ${res.id} (${res.files} files): ${(res.bytes / 1024).toFixed(1)} KB`);
    } catch (err) {
      console.warn(`[WARN] Model ${id} skipped: ${err.message}`);
    }
  }

  console.log('All Poly Haven downloads finished cleanly.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
