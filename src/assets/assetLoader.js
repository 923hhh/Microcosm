import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  createLeafCardTexture,
  createPineBoughTexture,
  createWaterNormalTexture,
  createSoftParticleTexture,
} from '../textures/proceduralTextures.js';

function hash2D(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Generates a crisp 4-layer diorama cutaway strata texture blending real soil grit
 * with distinct topsoil root layer, clay loam, cobble/gravel band, and deep wet bedrock.
 */
function createDioramaCutawayTexture() {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const hCanvas = document.createElement('canvas');
  hCanvas.width = w;
  hCanvas.height = h;
  const hCtx = hCanvas.getContext('2d');

  // 1. Top dark humus/peat layer (0% - 18%)
  const topGrad = ctx.createLinearGradient(0, 0, 0, h * 0.20);
  topGrad.addColorStop(0, '#1e1610');
  topGrad.addColorStop(1, '#362619');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, w, h * 0.20);

  // 2. Warm earthy clay loam band (18% - 44%)
  const loamGrad = ctx.createLinearGradient(0, h * 0.17, 0, h * 0.45);
  loamGrad.addColorStop(0, '#583b25');
  loamGrad.addColorStop(0.5, '#68452b');
  loamGrad.addColorStop(1, '#47301e');
  ctx.fillStyle = loamGrad;
  ctx.fillRect(0, h * 0.17, w, h * 0.28);

  // 3. Gravel & river cobble band background (44% - 76%)
  ctx.fillStyle = '#24201c';
  ctx.fillRect(0, h * 0.44, w, h * 0.32);

  // 4. Deep damp slate/basalt bedrock (76% - 100%)
  const baseGrad = ctx.createLinearGradient(0, h * 0.74, 0, h);
  baseGrad.addColorStop(0, '#262320');
  baseGrad.addColorStop(1, '#121112');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, h * 0.74, w, h * 0.26);

  // Heightmap base for soil strata
  hCtx.fillStyle = '#484848';
  hCtx.fillRect(0, 0, w, h);
  hCtx.fillStyle = '#282828';
  hCtx.fillRect(0, h * 0.44, w, h * 0.32);

  // Subtle wavy stratum boundaries
  ctx.fillStyle = 'rgba(18, 13, 9, 0.48)';
  hCtx.fillStyle = '#222222';
  for (let x = 0; x < w; x += 6) {
    const wave1 = Math.sin(x * 0.015) * 6 + Math.cos(x * 0.04) * 3;
    ctx.fillRect(x, h * 0.17 + wave1, 7, 4);
    ctx.fillRect(x, h * 0.44 + wave1 * 0.8, 7, 4);
    ctx.fillRect(x, h * 0.75 - wave1 * 0.7, 7, 5);
    hCtx.fillRect(x, h * 0.17 + wave1, 7, 4);
    hCtx.fillRect(x, h * 0.44 + wave1 * 0.8, 7, 5);
  }

  // Dense tightly-packed river cobbles & gravel stones inside 44% - 75% band with 3D heightmap crowns
  for (let i = 0; i < 940; i++) {
    const cx = hash2D(i, 1.1) * w;
    const cy = h * (0.455 + hash2D(i, 2.3) * 0.285);
    const rx = 4 + hash2D(i, 3.7) * 13;
    const ry = rx * (0.54 + hash2D(i, 4.9) * 0.34);
    const rot = hash2D(i, 5.3) * Math.PI;
    const shade = 64 + Math.floor(hash2D(i, 6.7) * 86);
    const warm = Math.floor(hash2D(i, 7.9) * 16);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    const g = ctx.createRadialGradient(-rx * 0.25, -ry * 0.25, 1, 0, 0, rx);
    g.addColorStop(0, `rgb(${shade + warm + 24}, ${shade + warm + 18}, ${shade + 12})`);
    g.addColorStop(1, `rgb(${shade - 24}, ${shade - 26}, ${shade - 22})`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    hCtx.save();
    hCtx.translate(cx, cy);
    hCtx.rotate(rot);
    const hg = hCtx.createRadialGradient(0, 0, 1, 0, 0, rx);
    hg.addColorStop(0, '#f0f0f0');
    hg.addColorStop(1, '#323232');
    hCtx.fillStyle = hg;
    hCtx.beginPath();
    hCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    hCtx.fill();
    hCtx.restore();
  }

  // Fine mineral sand & soil grit across all strata
  for (let i = 0; i < 2200; i++) {
    const sx = hash2D(i, 9.1) * w;
    const sy = hash2D(i, 10.3) * h;
    const sz = 1 + hash2D(i, 11.7) * 2.2;
    const lum = 40 + Math.floor(hash2D(i, 12.9) * 78);
    ctx.fillStyle = `rgba(${lum + 8}, ${lum + 3}, ${lum}, 0.36)`;
    ctx.fillRect(sx, sy, sz, sz);
    const hl = 95 + Math.floor(hash2D(i, 13.4) * 70);
    hCtx.fillStyle = `rgba(${hl}, ${hl}, ${hl}, 0.28)`;
    hCtx.fillRect(sx, sy, sz, sz);
  }

  // Delicate dark-umber hair roots confined subtly to the top 0% - 16% humus rim
  ctx.strokeStyle = 'rgba(84, 58, 36, 0.38)';
  for (let i = 0; i < 42; i++) {
    let rx = (hash2D(i, 14.3) * 0.94 + 0.03) * w;
    let ry = hash2D(i, 15.1) * 14 + 2;
    ctx.lineWidth = 0.6 + hash2D(i, 16.7) * 0.8;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    const segs = 3 + Math.floor(hash2D(i, 17.2) * 3);
    for (let s = 0; s < segs; s++) {
      rx += (hash2D(i + s * 3, 18.4) - 0.5) * 16;
      ry += 6 + hash2D(i + s * 5, 19.1) * 10;
      if (ry > h * 0.16) break;
      ctx.lineTo(rx, ry);
    }
    ctx.stroke();
  }

  // Convert height canvas to crisp tangent-space normal map via Sobel operator
  const hSrc = hCtx.getImageData(0, 0, w, h).data;
  const nCanvas = document.createElement('canvas');
  nCanvas.width = w;
  nCanvas.height = h;
  const nCtx = nCanvas.getContext('2d');
  const nImg = nCtx.createImageData(w, h);
  const strength = 3.2;
  const sampleH = (x, y) => {
    const wx = ((x % w) + w) % w;
    const wy = Math.max(0, Math.min(h - 1, y));
    return hSrc[(wy * w + wx) * 4] / 255;
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = sampleH(x + 1, y) - sampleH(x - 1, y);
      const dy = sampleH(x, y + 1) - sampleH(x, y - 1);
      const nx = -dx * strength;
      const ny = dy * strength;
      const nz = 1.0;
      const invLen = 1.0 / Math.hypot(nx, ny, nz);
      const idx = (y * w + x) * 4;
      nImg.data[idx] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      nImg.data[idx + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      nImg.data[idx + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      nImg.data[idx + 3] = 255;
    }
  }
  nCtx.putImageData(nImg, 0, 0);

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const normalMap = new THREE.CanvasTexture(nCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.ClampToEdgeWrapping;
  normalMap.colorSpace = THREE.NoColorSpace;
  normalMap.anisotropy = 8;

  return { map, normalMap };
}

function createSculptedRockGeometry(seed = 1.7) {
  const geo = new THREE.IcosahedronGeometry(0.5, 2);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;

  const rockNoise = (x, y, z) => {
    const a = Math.sin(x * 5.1 + y * 3.3 + seed) * Math.cos(z * 5.4 - x * 2.1);
    const b = Math.sin(z * 8.3 + y * 7.1 - seed * 2.1) * Math.cos(x * 7.9 + y * 3.7);
    const strata = Math.sin(y * 11.0 + x * 2.5 - z * 1.9) * 0.05;
    const ridge = 1.0 - Math.abs(Math.sin(x * 3.8 - z * 4.1 + y * 2.4));
    return a * 0.16 + b * 0.07 + strata + (ridge - 0.5) * 0.18;
  };

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const n = rockNoise(x, y, z);
    const disp = 1.0 + n;
    // Broaden lower flanks for natural embedded granite profile
    const baseBroaden = y < 0 ? 1.0 + Math.min(0.28, -y * 0.55) : 1.0 - y * 0.18;
    x *= disp * 1.38 * baseBroaden;
    z *= disp * 1.24 * baseBroaden;
    y *= disp * 0.84;

    if (y < -0.16) {
      y = -0.16 + (y + 0.16) * 0.25;
    }

    pos.setXYZ(i, x, y, z);
    uv.setXY(i, x * 1.15 + z * 0.55 + 0.5, y * 1.15 + z * 0.35 + 0.5);
  }

  geo.computeBoundingBox();
  const box = geo.boundingBox;
  const sizeY = Math.max(0.0001, box.max.y - box.min.y);
  const cx = (box.min.x + box.max.x) * 0.5;
  const cz = (box.min.z + box.max.z) * 0.5;
  const minY = box.min.y;

  const invY = 1.0 / sizeY;
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const nx = (pos.getX(i) - cx) * invY;
    const ny = (pos.getY(i) - minY) * invY;
    const nz = (pos.getZ(i) - cz) * invY;
    pos.setXYZ(i, nx, ny, nz);

    // Subtle vertical crevice AO & sun-bleached granite ridge variation
    const shade = 0.62 + Math.min(0.38, Math.pow(ny, 0.75) * 0.38);
    colors[i * 3] = shade * 0.98;
    colors[i * 3 + 1] = shade * 1.0;
    colors[i * 3 + 2] = shade * 1.02;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

export async function loadTerrariumAssets(renderer, onProgress) {
  const manager = new THREE.LoadingManager();
  manager.onProgress = (_url, loaded, total) => {
    if (onProgress && total > 0) {
      onProgress(Math.min(99, Math.round((loaded / total) * 100)));
    }
  };

  const texLoader = new THREE.TextureLoader(manager);
  const rgbeLoader = new RGBELoader(manager);
  const gltfLoader = new GLTFLoader(manager);

  function loadTex(url, srgb, repeatX = 1, repeatY = 1) {
    return new Promise((resolve) => {
      texLoader.load(
        url,
        (t) => {
          t.wrapS = THREE.RepeatWrapping;
          t.wrapT = THREE.RepeatWrapping;
          t.repeat.set(repeatX, repeatY);
          t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
          t.anisotropy = 8;
          resolve(t);
        },
        undefined,
        () => resolve(null)
      );
    });
  }

  async function loadPBRSet(id, repeatX = 1, repeatY = 1) {
    const base = `./assets/textures/${id}`;
    const [map, normalMap, roughnessMap] = await Promise.all([
      loadTex(`${base}/diff.webp`, true, repeatX, repeatY),
      loadTex(`${base}/nor_gl.webp`, false, repeatX, repeatY),
      loadTex(`${base}/rough.webp`, false, repeatX, repeatY),
    ]);
    return { map, normalMap, roughnessMap };
  }

  function loadHDRI(url) {
    return new Promise((resolve) => {
      rgbeLoader.load(
        url,
        (hdrTex) => {
          const pmrem = new THREE.PMREMGenerator(renderer);
          pmrem.compileEquirectangularShader();
          const envMap = pmrem.fromEquirectangular(hdrTex).texture;
          hdrTex.dispose();
          pmrem.dispose();
          resolve(envMap);
        },
        undefined,
        () => resolve(null)
      );
    });
  }

  function loadGLTF(id) {
    return new Promise((resolve) => {
      gltfLoader.load(
        `./assets/models/${id}/${id}_1k.gltf`,
        (gltf) => resolve(gltf.scene),
        undefined,
        () => resolve(null)
      );
    });
  }

  const [
    envMap,
    walnut,
    forestFloor,
    cliffSide,
    cobble,
    planks,
    roofTiles,
    bark,
    fernModel,
    mossModel,
  ] = await Promise.all([
    loadHDRI('./assets/hdri/studio_small_09_1k.hdr'),
    loadPBRSet('black_walnut_veneer_01', 4, 3),
    loadPBRSet('forest_floor', 5, 4),
    loadPBRSet('cliff_side', 4, 4),
    loadPBRSet('cobblestone_02', 2, 1),
    loadPBRSet('brown_planks_05', 2, 2),
    loadPBRSet('clay_roof_tiles_02', 2, 2),
    loadPBRSet('bark_brown_02', 2, 3),
    loadGLTF('fern_02'),
    loadGLTF('moss_01'),
  ]);

  const models = {
    fern: fernModel,
    moss: mossModel,
  };

  function cloneNormalizedModel(key, targetHeight = 1.0, cloneMaterials = false, castShadow = true) {
    const src = models[key];
    if (!src) return null;

    const clone = src.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const scale = size.y > 0.0001 ? targetHeight / size.y : 1.0;
    clone.scale.setScalar(scale);

    // Recompute centered position resting cleanly on y = 0
    clone.updateMatrixWorld(true);
    const scaledBox = new THREE.Box3().setFromObject(clone);
    const scaledCenter = new THREE.Vector3();
    scaledBox.getCenter(scaledCenter);
    clone.position.x -= scaledCenter.x;
    clone.position.z -= scaledCenter.z;
    clone.position.y -= scaledBox.min.y;

    const wrapper = new THREE.Group();
    wrapper.add(clone);

    wrapper.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = castShadow;
        child.receiveShadow = true;
        if (cloneMaterials && child.material) {
          child.material = child.material.clone();
        }
      }
    });
    return wrapper;
  }

  if (onProgress) onProgress(100);

  const cutaway = createDioramaCutawayTexture();
  const rockGeometry = createSculptedRockGeometry();

  const sharedResources = new Set([rockGeometry]);
  for (const mdl of Object.values(models)) {
    if (!mdl) continue;
    mdl.traverse((child) => {
      if (child.geometry) sharedResources.add(child.geometry);
      if (child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        for (const m of mats) if (m) sharedResources.add(m);
      }
    });
  }

  return {
    envMap,
    pbr: {
      walnut,
      forestFloor,
      cliffSide,
      cobble,
      planks,
      roofTiles,
      bark,
    },
    rockGeometry,
    cutawayStrataMap: cutaway.map,
    cutawayStrataNormalMap: cutaway.normalMap,
    leafCard: createLeafCardTexture(),
    pineBoughCard: createPineBoughTexture(),
    waterNormal: createWaterNormalTexture(),
    softGlow: createSoftParticleTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)'),
    cloneNormalizedModel,
    hasModel: (k) => Boolean(models[k]),
    isSharedResource: (res) => sharedResources.has(res),
  };
}
