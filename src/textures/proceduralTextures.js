import * as THREE from 'three';

function createCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function hash2D(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x, y, octaves = 4) {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * valueNoise(x * freq, y * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return val;
}

function toTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true, wrapClamp = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = wrapClamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = wrapClamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a tangent-space normal map from a grayscale height canvas using a 3x3 Sobel filter.
 */
function heightCanvasToNormalTexture(heightCanvas, strength = 2.4, opts = {}) {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d');
  const srcData = srcCtx.getImageData(0, 0, w, h).data;

  const outCanvas = createCanvas(w, h);
  const outCtx = outCanvas.getContext('2d');
  const outImg = outCtx.createImageData(w, h);
  const out = outImg.data;

  const sample = (x, y) => {
    const cx = ((x % w) + w) % w;
    const cy = ((y % h) + h) % h;
    return srcData[(cy * w + cx) * 4] / 255.0;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1.0 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * w + x) * 4;
      out[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      out[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      out[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      out[idx + 3] = 255;
    }
  }
  outCtx.putImageData(outImg, 0, 0);
  return toTexture(outCanvas, { ...opts, srgb: false });
}

export function createWalnutTextures() {
  const size = 512;
  const colorCanvas = createCanvas(size, size);
  const roughCanvas = createCanvas(size, size);
  const heightCanvas = createCanvas(size, size);
  const cCtx = colorCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');
  const hCtx = heightCanvas.getContext('2d');

  const cImg = cCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);
  const hImg = hCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const warp = fbm(u * 4.2, v * 1.3, 4) * 0.45;
      const ring = Math.sin((u * 15 + warp * 13) * Math.PI);
      const grain = 0.5 + 0.5 * ring;
      const pores = valueNoise(u * 120, v * 22);
      const tone = Math.min(1, Math.max(0, grain * 0.72 + pores * 0.28));

      const r = Math.round(48 + tone * 52);
      const g = Math.round(29 + tone * 32);
      const b = Math.round(18 + tone * 19);

      const idx = (y * size + x) * 4;
      cImg.data[idx] = r;
      cImg.data[idx + 1] = g;
      cImg.data[idx + 2] = b;
      cImg.data[idx + 3] = 255;

      const rough = Math.round(112 + (1 - tone) * 68);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;

      const hv = Math.round(tone * 200);
      hImg.data[idx] = hv;
      hImg.data[idx + 1] = hv;
      hImg.data[idx + 2] = hv;
      hImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  hCtx.putImageData(hImg, 0, 0);

  return {
    map: toTexture(colorCanvas, { repeatX: 2, repeatY: 1, srgb: true }),
    roughnessMap: toTexture(roughCanvas, { repeatX: 2, repeatY: 1, srgb: false }),
    normalMap: heightCanvasToNormalTexture(heightCanvas, 1.2, { repeatX: 2, repeatY: 1 }),
  };
}

export function createGeologicalCutawayTextures() {
  const w = 1024;
  const h = 512;
  const colorCanvas = createCanvas(w, h);
  const heightCanvas = createCanvas(w, h);
  const ctx = colorCanvas.getContext('2d');
  const hCtx = heightCanvas.getContext('2d');

  const img = ctx.createImageData(w, h);
  const hImg = hCtx.createImageData(w, h);

  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const wave = fbm(nx * 6.0, ny * 3.0, 4) * 0.08;
      const depth = Math.min(1, Math.max(0, ny + wave));
      const grit = fbm(nx * 34.0, ny * 34.0, 5);
      const pebble = valueNoise(nx * 54, ny * 36) > 0.77 ? 1 : 0;

      let r, g, b;
      if (depth < 0.14) {
        r = 46 + grit * 24;
        g = 36 + grit * 18;
        b = 25 + grit * 12;
      } else if (depth < 0.42) {
        const t = (depth - 0.14) / 0.28;
        r = 74 + t * 22 + grit * 28;
        g = 51 + t * 10 + grit * 18;
        b = 33 + grit * 14;
      } else if (depth < 0.72) {
        const t = (depth - 0.42) / 0.30;
        r = 90 - t * 22 + grit * 34 + pebble * 30;
        g = 74 - t * 18 + grit * 30 + pebble * 26;
        b = 56 - t * 8 + grit * 24 + pebble * 22;
      } else {
        const strata = Math.sin(depth * 52 + nx * 10) * 10;
        r = 48 + grit * 24 + strata + pebble * 18;
        g = 50 + grit * 24 + strata + pebble * 18;
        b = 55 + grit * 26 + strata + pebble * 20;
      }

      const idx = (y * w + x) * 4;
      img.data[idx] = Math.min(255, Math.max(0, r));
      img.data[idx + 1] = Math.min(255, Math.max(0, g));
      img.data[idx + 2] = Math.min(255, Math.max(0, b));
      img.data[idx + 3] = 255;

      const hv = Math.min(255, Math.max(0, 85 + grit * 110 + pebble * 60));
      hImg.data[idx] = hv;
      hImg.data[idx + 1] = hv;
      hImg.data[idx + 2] = hv;
      hImg.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  hCtx.putImageData(hImg, 0, 0);

  // Organic root tendrils near top soil layer
  ctx.strokeStyle = 'rgba(132, 95, 58, 0.68)';
  for (let i = 0; i < 48; i++) {
    let rx = (hash2D(i, 1.3) * 0.94 + 0.03) * w;
    let ry = hash2D(i, 7.1) * 44 + 6;
    ctx.lineWidth = 1.1 + hash2D(i, 3.7) * 2.5;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    const segs = 5 + Math.floor(hash2D(i, 9.2) * 5);
    for (let s = 0; s < segs; s++) {
      rx += (hash2D(i + s * 3, 2.4) - 0.5) * 34;
      ry += 14 + hash2D(i + s * 5, 6.1) * 22;
      ctx.lineTo(rx, ry);
    }
    ctx.stroke();
  }

  return {
    map: toTexture(colorCanvas, { repeatX: 1, repeatY: 1, srgb: true }),
    normalMap: heightCanvasToNormalTexture(heightCanvas, 2.6, { repeatX: 1, repeatY: 1 }),
  };
}

export function createRockTextures() {
  const size = 512;
  const colorCanvas = createCanvas(size, size);
  const heightCanvas = createCanvas(size, size);
  const roughCanvas = createCanvas(size, size);
  const cCtx = colorCanvas.getContext('2d');
  const hCtx = heightCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  const cImg = cCtx.createImageData(size, size);
  const hImg = hCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const strata = Math.sin(v * 26 + fbm(u * 4, v * 4, 3) * 6.5) * 0.5 + 0.5;
      const n1 = fbm(u * 10, v * 10, 5);
      const crack = Math.abs(fbm(u * 14 + 3.1, v * 14 + 7.4, 4) - 0.5) * 2.0;
      const fissure = Math.pow(Math.min(1, crack * 2.3), 0.7);
      const lichen = Math.max(0, fbm(u * 7 + 2.3, v * 7 + 8.1, 3) - 0.58) * 2.3;

      const base = (58 + n1 * 68 + strata * 26) * (0.62 + 0.38 * fissure);
      const r = base * (1 - lichen * 0.4) + lichen * 54;
      const g = base * (1 - lichen * 0.22) + lichen * 76;
      const b = base * (1 - lichen * 0.5) + lichen * 36;

      const idx = (y * size + x) * 4;
      cImg.data[idx] = Math.min(255, Math.max(0, r));
      cImg.data[idx + 1] = Math.min(255, Math.max(0, g));
      cImg.data[idx + 2] = Math.min(255, Math.max(0, b));
      cImg.data[idx + 3] = 255;

      const hv = Math.min(255, Math.max(0, (n1 * 0.65 + strata * 0.35) * fissure * 245));
      hImg.data[idx] = hv;
      hImg.data[idx + 1] = hv;
      hImg.data[idx + 2] = hv;
      hImg.data[idx + 3] = 255;

      const rv = Math.min(255, Math.max(95, 210 - strata * 35 - fissure * 30));
      rImg.data[idx] = rv;
      rImg.data[idx + 1] = rv;
      rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  hCtx.putImageData(hImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  return {
    map: toTexture(colorCanvas, { repeatX: 2, repeatY: 2, srgb: true }),
    normalMap: heightCanvasToNormalTexture(heightCanvas, 3.6, { repeatX: 2, repeatY: 2 }),
    roughnessMap: toTexture(roughCanvas, { repeatX: 2, repeatY: 2, srgb: false }),
  };
}

export function createBarkTextures() {
  const size = 512;
  const colorCanvas = createCanvas(size, size);
  const heightCanvas = createCanvas(size, size);
  const roughCanvas = createCanvas(size, size);
  const cCtx = colorCanvas.getContext('2d');
  const hCtx = heightCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  const cImg = cCtx.createImageData(size, size);
  const hImg = hCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const ridge = Math.sin(u * 42 + fbm(u * 8, v * 3, 4) * 7.0) * 0.5 + 0.5;
      const grain = fbm(u * 26, v * 8, 4);
      const barkH = Math.pow(ridge * 0.68 + grain * 0.32, 1.35);

      const r = 34 + barkH * 66;
      const g = 25 + barkH * 47;
      const b = 18 + barkH * 34;

      const idx = (y * size + x) * 4;
      cImg.data[idx] = Math.round(r);
      cImg.data[idx + 1] = Math.round(g);
      cImg.data[idx + 2] = Math.round(b);
      cImg.data[idx + 3] = 255;

      const hv = Math.round(barkH * 255);
      hImg.data[idx] = hv;
      hImg.data[idx + 1] = hv;
      hImg.data[idx + 2] = hv;
      hImg.data[idx + 3] = 255;

      const rv = Math.round(235 - barkH * 45);
      rImg.data[idx] = rv;
      rImg.data[idx + 1] = rv;
      rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  hCtx.putImageData(hImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  return {
    map: toTexture(colorCanvas, { repeatX: 2, repeatY: 3, srgb: true }),
    normalMap: heightCanvasToNormalTexture(heightCanvas, 3.8, { repeatX: 2, repeatY: 3 }),
    roughnessMap: toTexture(roughCanvas, { repeatX: 2, repeatY: 3, srgb: false }),
  };
}

export function createCobblestoneTextures() {
  const size = 512;
  const colorCanvas = createCanvas(size, size);
  const heightCanvas = createCanvas(size, size);
  const roughCanvas = createCanvas(size, size);
  const ctx = colorCanvas.getContext('2d');
  const hCtx = heightCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  ctx.fillStyle = '#383531';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#1d1d1d';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#ededed';
  rCtx.fillRect(0, 0, size, size);

  const rows = 9;
  const rowH = size / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 7 + (r % 2);
    const colW = size / cols;
    const offset = (r % 2) * (colW * 0.48);
    for (let c = -1; c <= cols; c++) {
      const jitterW = (hash2D(c, r) - 0.5) * 10;
      const sx = c * colW + offset + 4;
      const sy = r * rowH + 4;
      const sw = Math.max(14, colW - 8 + jitterW);
      const sh = rowH - 8;

      const shade = 86 + Math.floor(hash2D(c * 3.1, r * 5.7) * 58);
      const warm = Math.floor(hash2D(r, c) * 18);

      const grad = ctx.createRadialGradient(
        sx + sw * 0.45,
        sy + sh * 0.4,
        2,
        sx + sw * 0.5,
        sy + sh * 0.5,
        Math.max(sw, sh) * 0.7
      );
      grad.addColorStop(0, `rgb(${shade + warm + 18}, ${shade + warm + 14}, ${shade + 6})`);
      grad.addColorStop(1, `rgb(${shade + warm - 18}, ${shade + warm - 22}, ${shade - 24})`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, 9);
      ctx.fill();

      const hGrad = hCtx.createRadialGradient(
        sx + sw * 0.5,
        sy + sh * 0.5,
        2,
        sx + sw * 0.5,
        sy + sh * 0.5,
        Math.max(sw, sh) * 0.68
      );
      hGrad.addColorStop(0, '#f2f2f2');
      hGrad.addColorStop(1, '#585858');
      hCtx.fillStyle = hGrad;
      hCtx.beginPath();
      hCtx.roundRect(sx, sy, sw, sh, 9);
      hCtx.fill();

      rCtx.fillStyle = `rgb(${155 + (c % 3) * 15}, ${155 + (c % 3) * 15}, ${155 + (c % 3) * 15})`;
      rCtx.beginPath();
      rCtx.roundRect(sx, sy, sw, sh, 9);
      rCtx.fill();
    }
  }

  return {
    map: toTexture(colorCanvas, { repeatX: 2, repeatY: 1, srgb: true }),
    normalMap: heightCanvasToNormalTexture(heightCanvas, 4.0, { repeatX: 2, repeatY: 1 }),
    roughnessMap: toTexture(roughCanvas, { repeatX: 2, repeatY: 1, srgb: false }),
  };
}

export function createTimberAndShingleTextures() {
  const w = 512;
  const h = 512;
  const tCanvas = createCanvas(w, h);
  const thCanvas = createCanvas(w, h);
  const tCtx = tCanvas.getContext('2d');
  const thCtx = thCanvas.getContext('2d');

  tCtx.fillStyle = '#3b2617';
  tCtx.fillRect(0, 0, w, h);
  thCtx.fillStyle = '#202020';
  thCtx.fillRect(0, 0, w, h);

  const planks = 7;
  const pH = h / planks;
  for (let i = 0; i < planks; i++) {
    const tone = 0.82 + hash2D(i, 4.1) * 0.34;
    tCtx.fillStyle = `rgb(${Math.round(112 * tone)}, ${Math.round(76 * tone)}, ${Math.round(48 * tone)})`;
    tCtx.fillRect(0, i * pH + 2, w, pH - 4);
    thCtx.fillStyle = '#c8c8c8';
    thCtx.fillRect(0, i * pH + 2, w, pH - 4);

    tCtx.strokeStyle = 'rgba(34, 20, 11, 0.45)';
    thCtx.strokeStyle = '#8e8e8e';
    tCtx.lineWidth = 2;
    thCtx.lineWidth = 2;
    for (let g = 0; g < 11; g++) {
      const gy = i * pH + 5 + (g / 11) * (pH - 10);
      tCtx.beginPath();
      thCtx.beginPath();
      const c1 = gy + (hash2D(g, i) - 0.5) * 6;
      const c2 = gy - (hash2D(i, g) - 0.5) * 6;
      tCtx.moveTo(0, gy);
      tCtx.bezierCurveTo(w * 0.33, c1, w * 0.66, c2, w, gy);
      tCtx.stroke();
      thCtx.moveTo(0, gy);
      thCtx.bezierCurveTo(w * 0.33, c1, w * 0.66, c2, w, gy);
      thCtx.stroke();
    }
  }

  // Cedar roof shingles with stepped bottom shadow bevels
  const sCanvas = createCanvas(w, h);
  const shCanvas = createCanvas(w, h);
  const sCtx = sCanvas.getContext('2d');
  const shCtx = shCanvas.getContext('2d');
  sCtx.fillStyle = '#241a14';
  sCtx.fillRect(0, 0, w, h);
  shCtx.fillStyle = '#181818';
  shCtx.fillRect(0, 0, w, h);

  const sRows = 10;
  const sCols = 11;
  const rH = h / sRows;
  const cW = w / sCols;
  for (let r = 0; r < sRows; r++) {
    const off = (r % 2) * (cW * 0.5);
    for (let c = -1; c <= sCols; c++) {
      const v = 54 + Math.floor(hash2D(c * 2.7, r * 3.3) * 38);
      const sx = c * cW + off + 1.5;
      const sy = r * rH + 1.5;
      const sw = cW - 3;
      const sh = rH - 3;

      const g = sCtx.createLinearGradient(0, sy, 0, sy + sh);
      g.addColorStop(0, `rgb(${v + 12}, ${v + 4}, ${v - 2})`);
      g.addColorStop(1, `rgb(${v + 24}, ${v + 12}, ${v + 4})`);
      sCtx.fillStyle = g;
      sCtx.fillRect(sx, sy, sw, sh);

      const hg = shCtx.createLinearGradient(0, sy, 0, sy + sh);
      hg.addColorStop(0, '#707070');
      hg.addColorStop(1, '#ececec');
      shCtx.fillStyle = hg;
      shCtx.fillRect(sx, sy, sw, sh);
    }
  }

  return {
    timberMap: toTexture(tCanvas, { repeatX: 1, repeatY: 1, srgb: true }),
    timberNormal: heightCanvasToNormalTexture(thCanvas, 2.2, { repeatX: 1, repeatY: 1 }),
    shingleMap: toTexture(sCanvas, { repeatX: 2, repeatY: 2, srgb: true }),
    shingleNormal: heightCanvasToNormalTexture(shCanvas, 3.2, { repeatX: 2, repeatY: 2 }),
  };
}

export function createTerrainDetailTextures() {
  const size = 512;
  const colorCanvas = createCanvas(size, size);
  const heightCanvas = createCanvas(size, size);
  const roughCanvas = createCanvas(size, size);
  const cCtx = colorCanvas.getContext('2d');
  const hCtx = heightCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  const cImg = cCtx.createImageData(size, size);
  const hImg = hCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const n = fbm(u * 20, v * 20, 5);
      const speck = valueNoise(u * 90, v * 90);
      const tone = Math.round(205 + (n * 0.7 + speck * 0.3) * 50);

      const idx = (y * size + x) * 4;
      cImg.data[idx] = tone;
      cImg.data[idx + 1] = tone;
      cImg.data[idx + 2] = tone;
      cImg.data[idx + 3] = 255;

      const hv = Math.round((n * 0.75 + speck * 0.25) * 255);
      hImg.data[idx] = hv;
      hImg.data[idx + 1] = hv;
      hImg.data[idx + 2] = hv;
      hImg.data[idx + 3] = 255;

      const rv = Math.round(195 + (1 - n) * 55);
      rImg.data[idx] = rv;
      rImg.data[idx + 1] = rv;
      rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  hCtx.putImageData(hImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  return {
    map: toTexture(colorCanvas, { repeatX: 7, repeatY: 5, srgb: true }),
    normalMap: heightCanvasToNormalTexture(heightCanvas, 2.5, { repeatX: 7, repeatY: 5 }),
    roughnessMap: toTexture(roughCanvas, { repeatX: 7, repeatY: 5, srgb: false }),
  };
}

/**
 * 512x512 alpha-cutout deciduous leaf-sprig cluster texture (neutral white/light gray
 * so InstancedMesh instanceColor tints smoothly across Spring, Summer, Autumn, Winter).
 */
export function createLeafCardTexture() {
  const size = 512;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  // Subtle branching twiglets
  ctx.strokeStyle = 'rgba(130, 118, 102, 0.92)';
  ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(256, 488);
  ctx.quadraticCurveTo(252, 300, 256, 110);
  ctx.stroke();

  const branches = [
    [255, 360, 130, 260],
    [257, 340, 382, 240],
    [255, 250, 115, 165],
    [257, 230, 396, 150],
    [256, 175, 180, 88],
    [256, 165, 336, 86],
  ];
  ctx.lineWidth = 3.2;
  for (const [x1, y1, x2, y2] of branches) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function drawLeaf(cx, cy, angle, len, wid, shade) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    const grad = ctx.createLinearGradient(0, 0, 0, -len);
    grad.addColorStop(0, `rgb(${Math.round(205 * shade)}, ${Math.round(208 * shade)}, ${Math.round(202 * shade)})`);
    grad.addColorStop(0.6, `rgb(${Math.round(244 * shade)}, ${Math.round(246 * shade)}, ${Math.round(240 * shade)})`);
    grad.addColorStop(1, `rgb(${Math.round(255 * shade)}, ${Math.round(255 * shade)}, ${Math.round(250 * shade)})`);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-wid, -len * 0.28, -wid * 0.88, -len * 0.76, 0, -len);
    ctx.bezierCurveTo(wid * 0.88, -len * 0.76, wid, -len * 0.28, 0, 0);
    ctx.fill();

    // Delicate center vein
    ctx.strokeStyle = `rgba(${Math.round(170 * shade)}, ${Math.round(175 * shade)}, ${Math.round(165 * shade)}, 0.55)`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(0, -len * 0.85);
    ctx.stroke();

    ctx.restore();
  }

  // Paint 84 lush overlapping botanical leaves with dark interior core & bright outer canopy
  for (let i = 0; i < 84; i++) {
    const t = i / 84;
    const radial = Math.pow(hash2D(i, 2.7), 0.72);
    const ringR = 14 + radial * 172;
    const ringA = hash2D(i, 8.9) * Math.PI * 2;
    const lx = 256 + Math.cos(ringA) * ringR * 1.05;
    const ly = 248 + Math.sin(ringA) * ringR * 0.95 - t * 20;
    const leafAngle = ringA + Math.PI / 2 + (hash2D(i, 5.1) - 0.5) * 0.95;
    const len = 46 + hash2D(i, 3.3) * 32;
    const wid = len * (0.44 + hash2D(i, 6.7) * 0.14);
    const depthAO = 0.56 + 0.44 * radial;
    const shade = depthAO * (0.84 + hash2D(i, 9.4) * 0.16);
    drawLeaf(lx, ly, leafAngle, len, wid, shade);
  }

  return toTexture(canvas, { wrapClamp: true, srgb: true });
}

/**
 * 512x512 alpha-cutout evergreen pine bough sprig texture.
 */
export function createPineBoughTexture() {
  const size = 512;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  function drawTwig(x1, y1, x2, y2, needleCount) {
    ctx.strokeStyle = '#3f2c1e';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const dx = x2 - x1;
    const dy = y2 - y1;
    const baseAngle = Math.atan2(dy, dx);
    for (let i = 0; i < needleCount; i++) {
      const t = i / needleCount;
      const bx = x1 + dx * t;
      const by = y1 + dy * t;
      for (const side of [-1, 1]) {
        const na = baseAngle + side * (0.48 + hash2D(i, side + 5) * 0.62);
        const nLen = 38 + hash2D(i * 3, side + 9) * 38;
        const gShade = (0.58 + 0.42 * t) * (0.74 + hash2D(i * 7, side + 2) * 0.26);
        ctx.strokeStyle = `rgb(${Math.round(145 * gShade)}, ${Math.round(205 * gShade)}, ${Math.round(152 * gShade)})`;
        ctx.lineWidth = 3.3;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(na) * nLen, by + Math.sin(na) * nLen);
        ctx.stroke();
      }
    }
  }

  drawTwig(256, 480, 256, 44, 68);
  drawTwig(256, 390, 88, 224, 42);
  drawTwig(256, 380, 424, 214, 42);
  drawTwig(256, 300, 96, 150, 36);
  drawTwig(256, 290, 416, 140, 36);
  drawTwig(256, 200, 140, 82, 28);
  drawTwig(256, 190, 372, 76, 28);

  return toTexture(canvas, { wrapClamp: true, srgb: true });
}

/**
 * 512x512 alpha-cutout arching fern frond texture.
 */
export function createFernFrondTexture() {
  const size = 512;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  // Central rachis stem
  ctx.strokeStyle = '#4e7a34';
  ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(256, 496);
  ctx.quadraticCurveTo(252, 260, 256, 28);
  ctx.stroke();

  const pairs = 20;
  for (let i = 0; i < pairs; i++) {
    const t = i / (pairs - 1);
    const y = 456 - t * 405;
    const envelope = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.92);
    const pinnaLen = 18 + envelope * 155;
    const pinnaW = 9 + envelope * 14;
    const tone = 0.78 + t * 0.22;

    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(256, y);
      ctx.rotate(side * (1.28 - t * 0.35));
      ctx.fillStyle = `rgb(${Math.round(175 * tone)}, ${Math.round(224 * tone)}, ${Math.round(145 * tone)})`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-pinnaW * 0.5, -pinnaLen * 0.28, -pinnaW * 0.4, -pinnaLen * 0.78, 0, -pinnaLen);
      ctx.bezierCurveTo(pinnaW * 0.4, -pinnaLen * 0.78, pinnaW * 0.5, -pinnaLen * 0.28, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  }

  return toTexture(canvas, { wrapClamp: true, srgb: true });
}

/**
 * 512x512 100% seamlessly tileable multi-harmonic capillary wave normal map.
 */
export function createWaterNormalTexture() {
  const size = 512;
  const hCanvas = createCanvas(size, size);
  const ctx = hCanvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const TWO_PI = Math.PI * 2;

  // Deterministic integer-harmonic wave components for zero wrap-around seams
  const waves = [
    [2, 1, 0.35, 0.22],
    [1, -3, 0.72, 0.18],
    [4, 3, 1.45, 0.14],
    [-5, 2, 2.15, 0.12],
    [7, -5, 0.92, 0.09],
    [-8, -6, 2.85, 0.08],
    [11, 8, 1.15, 0.06],
    [-13, 10, 2.35, 0.05],
    [17, -12, 0.55, 0.04],
  ];

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      let h = 0;
      for (let i = 0; i < waves.length; i++) {
        const [kx, ky, phase, amp] = waves[i];
        h += Math.sin(TWO_PI * (kx * u + ky * v) + phase) * amp;
      }
      const val = Math.min(255, Math.max(0, Math.round(128 + h * 118)));
      const idx = (y * size + x) * 4;
      img.data[idx] = val;
      img.data[idx + 1] = val;
      img.data[idx + 2] = val;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return heightCanvasToNormalTexture(hCanvas, 2.8, { repeatX: 3, repeatY: 3 });
}

export function createSoftParticleTexture(innerColor = 'rgba(255,255,255,1)', outerColor = 'rgba(255,255,255,0)') {
  const size = 128;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.45, innerColor.replace(',1)', ',0.45)'));
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createAllTextures() {
  return {
    walnut: createWalnutTextures(),
    cutaway: createGeologicalCutawayTextures(),
    rock: createRockTextures(),
    bark: createBarkTextures(),
    cobble: createCobblestoneTextures(),
    wood: createTimberAndShingleTextures(),
    terrainDetail: createTerrainDetailTextures(),
    leafCard: createLeafCardTexture(),
    pineBoughCard: createPineBoughTexture(),
    fernFrondCard: createFernFrondTexture(),
    softGlow: createSoftParticleTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)'),
  };
}
