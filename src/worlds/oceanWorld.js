import * as THREE from 'three';
import {
  TANK_WIDTH,
  TANK_DEPTH,
  TANK_HALF_W,
  TANK_HALF_D,
  PLINTH_TOP_Y,
} from '../scene/terrariumTank.js';

export const OCEAN_WATER_Y = 3.82;
const MAX_RIPPLES = 8;

export const OCEAN_CAMERA_PRESETS = {
  overview: {
    label: '全景 · 珊瑚海缸',
    pos: new THREE.Vector3(-4.25, 4.95, 8.85),
    target: new THREE.Vector3(0.05, 1.95, 0.05),
  },
  reef: {
    label: '特写 · 礁石拱门',
    pos: new THREE.Vector3(-0.35, 2.55, 4.15),
    target: new THREE.Vector3(-1.55, 1.65, -0.55),
  },
  wreck: {
    label: '特写 · 沉船宝箱',
    pos: new THREE.Vector3(3.45, 2.65, 3.85),
    target: new THREE.Vector3(1.55, 1.48, 0.10),
  },
  jelly: {
    label: '特写 · 深蓝水母',
    pos: new THREE.Vector3(-2.65, 3.25, 4.55),
    target: new THREE.Vector3(0.15, 2.65, -0.10),
  },
};

function hash2(x, z) {
  const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function gaussian(dx, dz, sx, sz) {
  return Math.exp(-(dx * dx) / (2 * sx * sx) - (dz * dz) / (2 * sz * sz));
}

export function getSeabedHeight(x, z) {
  // Base white coral sand lagoon floor
  let h = 0.86;
  // Soft underwater current ripples
  h += Math.sin(x * 3.8 + z * 1.6) * 0.024 + Math.cos(z * 5.2 - x * 1.4) * 0.016;
  // Left terraced coral reef outcrop
  const reefMain = gaussian(x + 1.95, z + 0.65, 1.25, 1.18) * 0.96;
  const reefStep = Math.floor(reefMain * 4.5) * 0.08 + reefMain * 0.65;
  h += reefStep;
  // Back-left limestone ridge
  h += gaussian(x + 2.45, z + 1.65, 1.05, 0.85) * 0.58;
  // Right sandbank cradling the sunken shipwreck
  h += gaussian(x - 1.85, z + 0.35, 1.35, 1.15) * 0.48;
  // Back-center reef slope
  h += gaussian(x - 0.15, z + 2.15, 1.85, 0.72) * 0.42;
  // Subtle sandy basin dip in foreground center
  h -= gaussian(x - 0.05, z - 1.15, 1.35, 0.95) * 0.14;
  return THREE.MathUtils.clamp(h, 0.68, 2.08);
}

function createMarineCutawayTextures() {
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

  // 1. Bright ivory coral sand (0% - 26%)
  const sandGrad = ctx.createLinearGradient(0, 0, 0, h * 0.27);
  sandGrad.addColorStop(0, '#ebe2cc');
  sandGrad.addColorStop(1, '#d5c6a8');
  ctx.fillStyle = sandGrad;
  ctx.fillRect(0, 0, w, h * 0.27);

  // 2. Crushed shell & coral gravel band (26% - 56%)
  const shellGrad = ctx.createLinearGradient(0, h * 0.25, 0, h * 0.57);
  shellGrad.addColorStop(0, '#b5a289');
  shellGrad.addColorStop(0.5, '#9d8c78');
  shellGrad.addColorStop(1, '#736a60');
  ctx.fillStyle = shellGrad;
  ctx.fillRect(0, h * 0.25, w, h * 0.32);

  // 3. Porous marine limestone (56% - 78%)
  const limeGrad = ctx.createLinearGradient(0, h * 0.55, 0, h * 0.79);
  limeGrad.addColorStop(0, '#5a6266');
  limeGrad.addColorStop(1, '#363f46');
  ctx.fillStyle = limeGrad;
  ctx.fillRect(0, h * 0.55, w, h * 0.24);

  // 4. Deep oceanic basalt bedrock (78% - 100%)
  const basGrad = ctx.createLinearGradient(0, h * 0.77, 0, h);
  basGrad.addColorStop(0, '#222b33');
  basGrad.addColorStop(1, '#0e141a');
  ctx.fillStyle = basGrad;
  ctx.fillRect(0, h * 0.77, w, h * 0.23);

  hCtx.fillStyle = '#555555';
  hCtx.fillRect(0, 0, w, h);

  // Wavy stratum interfaces
  ctx.fillStyle = 'rgba(28, 36, 42, 0.32)';
  for (let x = 0; x < w; x += 6) {
    const wave = Math.sin(x * 0.014) * 7 + Math.cos(x * 0.036) * 3;
    ctx.fillRect(x, h * 0.26 + wave, 7, 4);
    ctx.fillRect(x, h * 0.56 - wave * 0.8, 7, 4);
    ctx.fillRect(x, h * 0.78 + wave * 0.6, 7, 5);
  }

  // Crushed shells, coral pebbles & fossils in middle band
  for (let i = 0; i < 820; i++) {
    const cx = hash2(i, 1.3) * w;
    const cy = h * (0.26 + hash2(i, 2.7) * 0.30);
    const rx = 3 + hash2(i, 3.9) * 11;
    const ry = rx * (0.45 + hash2(i, 4.3) * 0.4);
    const rot = hash2(i, 5.1) * Math.PI;
    const tint = hash2(i, 6.2);
    const r = Math.round(tint > 0.7 ? 228 : 176 + tint * 50);
    const g = Math.round(tint > 0.7 ? 196 : 162 + tint * 45);
    const b = Math.round(tint > 0.7 ? 185 : 145 + tint * 40);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    hCtx.save();
    hCtx.translate(cx, cy);
    hCtx.rotate(rot);
    hCtx.fillStyle = '#dcdcdc';
    hCtx.beginPath();
    hCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    hCtx.fill();
    hCtx.restore();
  }

  // Fine sand grain
  for (let i = 0; i < 2000; i++) {
    const sx = hash2(i, 8.1) * w;
    const sy = hash2(i, 9.4) * h;
    const sz = 1 + hash2(i, 10.2) * 2.2;
    const lum = 100 + Math.floor(hash2(i, 11.5) * 110);
    ctx.fillStyle = `rgba(${lum}, ${lum - 4}, ${lum - 10}, 0.28)`;
    ctx.fillRect(sx, sy, sz, sz);
  }

  // Sobel normal map
  const hSrc = hCtx.getImageData(0, 0, w, h).data;
  const nCanvas = document.createElement('canvas');
  nCanvas.width = w;
  nCanvas.height = h;
  const nCtx = nCanvas.getContext('2d');
  const nImg = nCtx.createImageData(w, h);
  const sampleH = (x, y) => {
    const wx = ((x % w) + w) % w;
    const wy = Math.max(0, Math.min(h - 1, y));
    return hSrc[(wy * w + wx) * 4] / 255;
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = sampleH(x + 1, y) - sampleH(x - 1, y);
      const dy = sampleH(x, y + 1) - sampleH(x, y - 1);
      const nx = -dx * 2.8;
      const ny = dy * 2.8;
      const inv = 1 / Math.hypot(nx, ny, 1);
      const idx = (y * w + x) * 4;
      nImg.data[idx] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      nImg.data[idx + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      nImg.data[idx + 2] = Math.round((inv * 0.5 + 0.5) * 255);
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

function createFishBodyGeometry(length = 0.14, height = 0.055, width = 0.026) {
  const pts = [
    new THREE.Vector2(0.0, -length * 0.52),
    new THREE.Vector2(width * 0.45, -length * 0.36),
    new THREE.Vector2(width * 0.92, -length * 0.10),
    new THREE.Vector2(width * 1.0, length * 0.14),
    new THREE.Vector2(width * 0.72, length * 0.36),
    new THREE.Vector2(0.0, length * 0.50),
  ];
  const geo = new THREE.LatheGeometry(pts, 10);
  geo.rotateX(Math.PI / 2);
  geo.scale(1.0, height / Math.max(0.001, width * 2), 1.0);
  return geo;
}

const OCEAN_SURFACE_VERTEX = `
  uniform float uTime;
  uniform float uWaveAmp;
  uniform float uFreeze;
  uniform vec4 uRipples[${MAX_RIPPLES}];

  varying vec3 vWorldPos;
  varying vec2 vUv;
  varying float vCrest;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float dampen = 1.0 - uFreeze * 0.72;
    float w1 = sin(pos.x * 2.15 + uTime * 1.75 + pos.z * 1.05) * 0.036;
    float w2 = cos(pos.z * 2.85 - uTime * 1.45 + pos.x * 0.85) * 0.026;
    float w3 = sin((pos.x - pos.z) * 4.4 + uTime * 2.6) * 0.012;
    float swell = (w1 + w2 + w3) * uWaveAmp * dampen;

    float rip = 0.0;
    for (int i = 0; i < ${MAX_RIPPLES}; i++) {
      vec4 rp = uRipples[i];
      float age = uTime - rp.z;
      if (age >= 0.0 && age < 4.5 && rp.w > 0.0) {
        float d = length(pos.xz - rp.xy);
        float front = age * 1.65;
        float ring = exp(-pow((d - front) * 3.2, 2.0)) * sin((d - front) * 20.0);
        rip += ring * exp(-age * 0.65) * rp.w * 0.026;
      }
    }

    pos.y += swell + rip;
    vCrest = clamp((swell + rip) * 8.0 + 0.35, 0.0, 1.5);
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const OCEAN_SURFACE_FRAGMENT = `
  uniform float uTime;
  uniform float uDayFactor;
  uniform float uNightBio;
  uniform float uAutumnTint;
  uniform float uWinterTint;
  uniform float uFreeze;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uSkyColor;
  uniform sampler2D uNormalMap;

  varying vec3 vWorldPos;
  varying vec2 vUv;
  varying float vCrest;

  void main() {
    vec2 uv1 = vWorldPos.xz * 0.24 + vec2(uTime * 0.032, uTime * 0.021);
    vec2 uv2 = vWorldPos.xz * 0.38 - vec2(uTime * 0.026, -uTime * 0.034);
    vec3 n1 = texture2D(uNormalMap, uv1).xyz * 2.0 - 1.0;
    vec3 n2 = texture2D(uNormalMap, uv2).xyz * 2.0 - 1.0;
    vec3 N = normalize(vec3((n1.x + n2.x) * 0.28, 1.0, (n1.y + n2.y) * 0.28));

    vec3 V = normalize(cameraPosition - vWorldPos);
    float NdotV = clamp(abs(dot(N, V)), 0.0, 1.0);
    float fres = 0.08 + 0.72 * pow(1.0 - NdotV, 3.6);

    vec3 tropical = vec3(0.08, 0.68, 0.78);
    vec3 goldenSea = vec3(0.16, 0.62, 0.66);
    vec3 arcticSea = vec3(0.10, 0.42, 0.66);
    vec3 shallowCol = mix(tropical, goldenSea, uAutumnTint * 0.6);
    shallowCol = mix(shallowCol, arcticSea, uWinterTint * 0.75);

    vec3 nightCol = vec3(0.02, 0.09, 0.19);
    vec3 baseCol = mix(nightCol, shallowCol, uDayFactor);

    vec3 sunN = normalize(uSunDir);
    vec3 H = normalize(sunN + V);
    float spec = pow(max(dot(N, H), 0.0), 110.0) * (0.25 + 1.35 * uDayFactor);
    float moonSpec = pow(max(dot(N, normalize(vec3(-0.3, 0.8, 0.4) + V)), 0.0), 64.0) * (1.0 - uDayFactor) * 0.55;

    // Surface foam glints on high wave crests + nighttime Blue Tears bioluminescence
    float foam = smoothstep(0.92, 1.35, vCrest) * 0.42;
    vec3 blueTears = vec3(0.08, 0.85, 1.0) * smoothstep(0.62, 1.25, vCrest) * uNightBio * 0.95;

    vec3 col = mix(baseCol, uSkyColor * 1.08, fres * 0.65);
    col += uSunColor * spec * 1.35 + vec3(0.55, 0.78, 1.0) * moonSpec;
    col = mix(col, vec3(0.88, 0.97, 1.0), foam * (0.35 + 0.65 * uDayFactor));
    col += blueTears;

    // Subtle frosty sheen along edges in deep winter
    float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
    float edgeLine = 1.0 - smoothstep(0.0, 0.025, edgeDist);
    col += vec3(0.45, 0.90, 1.0) * edgeLine * 0.35;

    float alpha = clamp(0.32 + fres * 0.42 + foam * 0.25 + spec * 0.35 + uFreeze * 0.14, 0.26, 0.84);
    gl_FragColor = vec4(col, alpha);
  }
`;

const WATER_WALL_VERTEX = `
  uniform float uTime;
  uniform float uWaveAmp;
  uniform float uFreeze;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec3 pos = position;
    vec4 wp0 = modelMatrix * vec4(pos, 1.0);
    if (uv.y > 0.96) {
      float dampen = 1.0 - uFreeze * 0.72;
      float w1 = sin(wp0.x * 2.15 + uTime * 1.75 + wp0.z * 1.05) * 0.036;
      float w2 = cos(wp0.z * 2.85 - uTime * 1.45 + wp0.x * 0.85) * 0.026;
      pos.y += (w1 + w2) * uWaveAmp * dampen;
    }
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATER_WALL_FRAGMENT = `
  uniform float uTime;
  uniform float uDayFactor;
  uniform float uNightBio;
  uniform float uAutumnTint;
  uniform float uWinterTint;
  uniform float uMist;
  uniform vec3 uSunColor;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    float hNorm = clamp(vUv.y, 0.0, 1.0);
    vec3 topDay = mix(vec3(0.10, 0.68, 0.78), vec3(0.18, 0.56, 0.64), uAutumnTint * 0.55);
    topDay = mix(topDay, vec3(0.10, 0.44, 0.68), uWinterTint * 0.72);
    vec3 botDay = mix(vec3(0.02, 0.16, 0.32), vec3(0.02, 0.11, 0.25), uWinterTint * 0.65);

    vec3 topNight = vec3(0.03, 0.16, 0.30);
    vec3 botNight = vec3(0.01, 0.05, 0.13);

    vec3 dayCol = mix(botDay, topDay, pow(hNorm, 0.75)) * mix(vec3(1.0), uSunColor, 0.16);
    vec3 nightCol = mix(botNight, topNight, pow(hNorm, 0.8));
    vec3 col = mix(nightCol, dayCol, uDayFactor);

    // Subtle descending underwater shafts along glass wall
    float shaft = pow(abs(sin(vWorldPos.x * 3.8 + vWorldPos.z * 2.7 + uTime * 0.85)), 3.0);
    col += vec3(0.16, 0.48, 0.56) * shaft * smoothstep(0.15, 0.96, hNorm) * (0.14 + 0.35 * uDayFactor);

    // Blue tears glow near top waterline at night
    float bio = smoothstep(0.84, 0.99, hNorm) * (0.55 + 0.45 * sin(vWorldPos.x * 5.0 + uTime * 2.1)) * uNightBio;
    col += vec3(0.10, 0.88, 1.0) * bio * 0.65;

    // Bright meniscus rim at the water-glass boundary
    float meniscus = smoothstep(0.965, 0.998, hNorm);
    col = mix(col, vec3(0.74, 0.96, 1.0) * mix(0.45, 1.05, uDayFactor), meniscus * 0.72);

    float baseAlpha = mix(0.26, 0.14, hNorm) + uMist * 0.16 + meniscus * 0.36;
    gl_FragColor = vec4(col, clamp(baseAlpha, 0.12, 0.68));
  }
`;

const GODRAY_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const GODRAY_FRAGMENT = `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uColor;
  uniform float uPhase;
  varying vec2 vUv;

  void main() {
    float edgeX = smoothstep(0.0, 0.35, vUv.x) * smoothstep(1.0, 0.65, vUv.x);
    float fadeY = smoothstep(0.0, 0.55, vUv.y) * smoothstep(1.0, 0.84, vUv.y);
    float shimmer = 0.62 + 0.38 * sin(vUv.x * 11.0 + uTime * 1.45 + uPhase);
    float a = edgeX * fadeY * shimmer * uOpacity;
    if (a < 0.005) discard;
    gl_FragColor = vec4(uColor, a);
  }
`;

export function createOceanWorld({
  assets,
  domElement,
  camera,
  controls,
  celestialSystem,
  soundscape,
  getAtmosphereState,
  onFeedback,
}) {
  const group = new THREE.Group();
  group.name = 'OceanWorld';

  const ownedTextures = [];
  const clickableObjects = [];

  // Shared caustic + current uniforms injected into underwater materials
  const causticUniforms = {
    uTime: { value: 0 },
    uDayFactor: { value: 1 },
    uNightBio: { value: 0 },
    uSunColor: { value: new THREE.Color('#eefaff') },
  };
  const swayUniforms = {
    uTime: { value: 0 },
    uCurrent: { value: new THREE.Vector2(0.18, 0.04) },
  };

  function injectUnderwaterCaustics(mat, strength = 0.42) {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uCausticTime = causticUniforms.uTime;
      shader.uniforms.uCausticDay = causticUniforms.uDayFactor;
      shader.uniforms.uCausticBio = causticUniforms.uNightBio;
      shader.uniforms.uCausticSun = causticUniforms.uSunColor;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vOceanWPos;`)
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>\nvOceanWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uCausticTime;
          uniform float uCausticDay;
          uniform float uCausticBio;
          uniform vec3 uCausticSun;
          varying vec3 vOceanWPos;`
        )
        .replace(
          '#include <dithering_fragment>',
          `#include <dithering_fragment>
          vec2 cp = vOceanWPos.xz * 2.35 + vec2(vOceanWPos.y * 0.45);
          float c1 = sin(cp.x * 2.2 + uCausticTime * 1.45 + sin(cp.y * 1.9 - uCausticTime * 1.1));
          float c2 = cos(cp.y * 2.5 - uCausticTime * 1.25 + cos(cp.x * 2.1 + uCausticTime * 0.95));
          float caust = pow(clamp(1.0 - abs(c1 + c2) * 0.55, 0.0, 1.0), 3.2);
          float depthFade = smoothstep(0.65, 3.4, vOceanWPos.y + 0.5);
          gl_FragColor.rgb += uCausticSun * vec3(0.45, 0.92, 1.0) * caust * ${strength.toFixed(2)} * uCausticDay * depthFade;
          gl_FragColor.rgb += vec3(0.05, 0.55, 0.85) * caust * 0.16 * uCausticBio;`
        );
    };
  }

  // =========================================================================
  // 1. SEABED TERRAIN + 4-LAYER MARINE GEOLOGICAL CUTAWAY
  // =========================================================================
  const innerW = TANK_WIDTH - 0.04;
  const innerD = TANK_DEPTH - 0.04;
  const segX = 76;
  const segZ = 60;

  const seabedGeo = new THREE.PlaneGeometry(innerW, innerD, segX, segZ);
  seabedGeo.rotateX(-Math.PI / 2);
  const posAttr = seabedGeo.attributes.position;
  const colArr = new Float32Array(posAttr.count * 3);
  const cSand = new THREE.Color('#efe4ca');
  const cSandDeep = new THREE.Color('#cbb996');
  const cReefRock = new THREE.Color('#6f7b72');
  const cTmp = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = getSeabedHeight(x, z);
    posAttr.setY(i, y);

    const rockBlend = THREE.MathUtils.smoothstep(y, 1.24, 1.72);
    const shade = 0.88 + hash2(x * 7.3, z * 7.3) * 0.16;
    cTmp.copy(cSand).lerp(cSandDeep, THREE.MathUtils.clamp((1.05 - y) * 1.4, 0, 1));
    cTmp.lerp(cReefRock, rockBlend * 0.82);
    cTmp.multiplyScalar(shade);
    colArr[i * 3] = cTmp.r;
    colArr[i * 3 + 1] = cTmp.g;
    colArr[i * 3 + 2] = cTmp.b;
  }
  seabedGeo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
  seabedGeo.computeVertexNormals();

  const seabedMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    normalMap: assets.pbr.cliffSide.normalMap,
    normalScale: new THREE.Vector2(0.42, 0.42),
    roughness: 0.86,
    metalness: 0.02,
  });
  injectUnderwaterCaustics(seabedMat, 0.56);

  const seabedMesh = new THREE.Mesh(seabedGeo, seabedMat);
  seabedMesh.receiveShadow = true;
  seabedMesh.name = 'OceanSeabed';
  group.add(seabedMesh);

  // Geological Cutaway Skirts (white coral sand -> shells -> limestone -> basalt)
  const marineStrata = createMarineCutawayTextures();
  ownedTextures.push(marineStrata.map, marineStrata.normalMap);
  const cutawayMat = new THREE.MeshStandardMaterial({
    map: marineStrata.map,
    normalMap: marineStrata.normalMap,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughness: 0.88,
    metalness: 0.04,
  });

  function buildCutawaySkirt(isXAxis, fixedCoord, flipWinding) {
    const steps = isXAxis ? segX : segZ;
    const halfSpan = (isXAxis ? innerW : innerD) * 0.5;
    const verts = [];
    const uvs = [];
    const indices = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const coord = -halfSpan + t * halfSpan * 2;
      const x = isXAxis ? coord : fixedCoord;
      const z = isXAxis ? fixedCoord : coord;
      const topY = getSeabedHeight(x, z);
      verts.push(x, topY, z, x, PLINTH_TOP_Y, z);
      uvs.push(t * 1.4, 1, t * 1.4, 0);
    }
    for (let i = 0; i < steps; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      if (flipWinding) {
        indices.push(a, c, b, b, c, d);
      } else {
        indices.push(a, b, c, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, cutawayMat);
    m.receiveShadow = true;
    return m;
  }

  group.add(
    buildCutawaySkirt(true, innerD * 0.5, false),
    buildCutawaySkirt(true, -innerD * 0.5, true),
    buildCutawaySkirt(false, innerW * 0.5, true),
    buildCutawaySkirt(false, -innerW * 0.5, false)
  );

  // =========================================================================
  // 2. LEFT CORAL REEF ARCH & SCULPTED LIMESTONE OUTCROPS
  // =========================================================================
  const reefRockMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    normalMap: assets.pbr.cliffSide.normalMap,
    normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: assets.pbr.cliffSide.roughnessMap,
    color: '#7a8a84',
    roughness: 0.85,
    metalness: 0.04,
  });
  injectUnderwaterCaustics(reefRockMat, 0.44);

  const reefGroup = new THREE.Group();
  reefGroup.name = 'CoralReefArch';

  // Sculpted natural coral reef arch spanning (-2.55, -0.45) to (-0.55, -0.95)
  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.55, getSeabedHeight(-2.55, -0.35) - 0.12, -0.35),
    new THREE.Vector3(-2.30, 2.38, -0.58),
    new THREE.Vector3(-1.55, 2.74, -0.82),
    new THREE.Vector3(-0.78, 2.32, -0.92),
    new THREE.Vector3(-0.55, getSeabedHeight(-0.55, -0.95) - 0.14, -0.95),
  ]);
  const archGeo = new THREE.TubeGeometry(archCurve, 28, 0.29, 10, false);
  const aPos = archGeo.attributes.position;
  const aCols = new Float32Array(aPos.count * 3);
  for (let i = 0; i < aPos.count; i++) {
    const vx = aPos.getX(i);
    const vy = aPos.getY(i);
    const vz = aPos.getZ(i);
    const bump =
      Math.sin(vx * 7.5 + vy * 6.2) * 0.048 +
      Math.cos(vz * 8.4 - vy * 5.1) * 0.036;
    aPos.setXYZ(i, vx + bump, vy + bump * 0.75, vz + bump);
    const s = 0.72 + THREE.MathUtils.clamp((vy - 1.1) * 0.22, 0, 0.35);
    aCols[i * 3] = s * 0.94;
    aCols[i * 3 + 1] = s * 1.0;
    aCols[i * 3 + 2] = s * 0.96;
  }
  archGeo.setAttribute('color', new THREE.BufferAttribute(aCols, 3));
  archGeo.computeVertexNormals();
  const archMesh = new THREE.Mesh(archGeo, reefRockMat);
  archMesh.castShadow = true;
  archMesh.receiveShadow = true;
  reefGroup.add(archMesh);

  // Supporting reef boulders & limestone ledges (instanced using shared rockGeometry)
  const reefRockSpecs = [
    [-2.55, -0.25, 0.78, 0.4, 0.05],
    [-2.15, -1.42, 0.95, 1.3, 0.02],
    [-1.25, -1.65, 0.85, 2.2, 0.0],
    [-0.55, -1.05, 0.72, 0.9, 0.0],
    [-2.68, 0.85, 0.62, 1.7, -0.05],
    [-1.78, 0.62, 0.48, 2.6, -0.04],
    [0.52, -1.78, 0.74, 0.6, 0.0],
    [2.45, -1.55, 0.82, 2.1, 0.0],
    [2.65, 1.35, 0.56, 1.1, -0.05],
    [-0.25, 1.72, 0.36, 0.5, -0.06],
    [0.92, 1.85, 0.32, 2.4, -0.05],
  ];
  const reefRocksInst = new THREE.InstancedMesh(assets.rockGeometry, reefRockMat, reefRockSpecs.length);
  reefRocksInst.castShadow = true;
  reefRocksInst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < reefRockSpecs.length; i++) {
    const [rx, rz, sc, ry, yOff] = reefRockSpecs[i];
    dummy.position.set(rx, getSeabedHeight(rx, rz) - sc * 0.28 + yOff, rz);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(sc * 1.15, sc * 0.95, sc * 1.05);
    dummy.updateMatrix();
    reefRocksInst.setMatrixAt(i, dummy.matrix);
  }
  reefRocksInst.instanceMatrix.needsUpdate = true;
  reefGroup.add(reefRocksInst);
  group.add(reefGroup);

  // =========================================================================
  // 3. VIBRANT CORAL GARDEN, SWAYING ANEMONES, KELP FOREST & GIANT CLAM
  // =========================================================================
  const coralGroup = new THREE.Group();
  coralGroup.name = 'CoralGarden';

  // 3a. Branching Staghorn Corals
  const stagMat = new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0.05 });
  const stagPalette = ['#ff6b7a', '#ff9248', '#d46ef0', '#3cd6c4', '#ffbe4f', '#f45d9b'];
  const stagSpots = [
    [-2.25, -0.42, 0.44, 0],
    [-1.72, -0.82, 0.50, 1],
    [-1.12, -1.28, 0.46, 2],
    [-2.48, 0.48, 0.42, 3],
    [-1.85, 0.38, 0.38, 4],
    [-0.65, -0.78, 0.42, 5],
    [0.35, -1.55, 0.40, 0],
    [2.32, -1.28, 0.46, 1],
    [2.45, 1.05, 0.40, 3],
    [-1.42, 2.66, 0.34, 5, true], // Perched atop the arch!
    [-1.88, 2.52, 0.32, 4, true],
    [-1.08, 2.56, 0.30, 0, true],
    [-2.18, 1.15, 0.38, 2],
    [-1.32, 0.88, 0.36, 0],
    [0.82, -1.32, 0.38, 4],
    [2.12, 0.35, 0.36, 5],
    [0.12, 1.55, 0.32, 1],
  ];
  const branchGeo = new THREE.CylinderGeometry(0.016, 0.038, 0.26, 7);
  branchGeo.translate(0, 0.13, 0);
  const tipGeo = new THREE.SphereGeometry(0.022, 6, 6);

  for (const spot of stagSpots) {
    const [cx, cz, sc, cIdx, onArch] = spot;
    const baseY = onArch ? cz : getSeabedHeight(cx, cz) - 0.02;
    const realZ = onArch ? -0.78 : cz;
    const cMat = stagMat.clone();
    cMat.color.set(stagPalette[cIdx % stagPalette.length]);
    cMat.emissive.set(stagPalette[cIdx % stagPalette.length]);
    cMat.emissiveIntensity = 0.06;

    const cluster = new THREE.Group();
    cluster.position.set(cx, baseY, realZ);
    cluster.scale.setScalar(sc * 2.1);
    cluster.userData.interactable = 'coral';
    for (let b = 0; b < 6; b++) {
      const ang = (b / 6) * Math.PI * 2 + hash2(cx, b) * 0.4;
      const tilt = 0.22 + hash2(b, cz) * 0.42;
      const stem = new THREE.Mesh(branchGeo, cMat);
      stem.rotation.set(Math.cos(ang) * tilt, ang, Math.sin(ang) * tilt);
      stem.scale.setScalar(0.75 + hash2(b + 2, cx) * 0.45);
      const tip = new THREE.Mesh(tipGeo, cMat);
      tip.position.y = 0.26;
      stem.add(tip);
      // Fork sub-branch
      const sub = new THREE.Mesh(branchGeo, cMat);
      sub.position.y = 0.12;
      sub.rotation.set(0.45, b * 1.1, 0.25);
      sub.scale.setScalar(0.58);
      stem.add(sub);
      cluster.add(stem);
    }
    coralGroup.add(cluster);
    clickableObjects.push(cluster);
  }

  // 3b. Table/Plate Corals & Brain Dome Corals
  const plateGeo = new THREE.CylinderGeometry(0.24, 0.06, 0.06, 14);
  const plateSpots = [
    [-2.05, -0.15, 1.15, '#e87fa8'],
    [-1.42, -0.58, 1.05, '#59d2ba'],
    [-2.52, -1.05, 1.25, '#f2a756'],
    [-0.75, -1.35, 1.10, '#c27ce6'],
    [2.15, -1.48, 1.00, '#e87fa8'],
  ];
  for (const [px, pz, sc, hex] of plateSpots) {
    const pMat = new THREE.MeshStandardMaterial({
      color: hex,
      roughness: 0.65,
      emissive: new THREE.Color(hex),
      emissiveIntensity: 0.05,
    });
    const m = new THREE.Mesh(plateGeo, pMat);
    m.position.set(px, getSeabedHeight(px, pz) + 0.05, pz);
    m.scale.set(sc, sc * 0.85, sc * 0.9);
    m.rotation.set((hash2(px, pz) - 0.5) * 0.22, hash2(pz, px) * 3, (hash2(px, 2) - 0.5) * 0.2);
    m.castShadow = true;
    m.receiveShadow = true;
    coralGroup.add(m);
  }

  const brainGeo = new THREE.SphereGeometry(0.18, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62);
  const brainSpots = [
    [-1.92, 0.08, 1.15, '#d6b446'],
    [-1.18, 0.22, 0.95, '#e06482'],
    [0.25, -1.18, 1.05, '#68c87a'],
    [2.38, 0.58, 0.92, '#d89b44'],
    [-2.35, 1.22, 0.88, '#9e7ce8'],
  ];
  for (const [bx, bz, sc, hex] of brainSpots) {
    const bMat = new THREE.MeshStandardMaterial({
      color: hex,
      roughness: 0.72,
      normalMap: assets.pbr.cliffSide.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
    });
    const m = new THREE.Mesh(brainGeo, bMat);
    m.position.set(bx, getSeabedHeight(bx, bz) - 0.02, bz);
    m.scale.set(sc * 1.1, sc * 0.82, sc);
    m.receiveShadow = true;
    coralGroup.add(m);
  }

  // 3c. Golden & Magenta Tube Sponges
  const tubeGeo = new THREE.CylinderGeometry(0.036, 0.046, 0.30, 10, 1, true);
  tubeGeo.translate(0, 0.15, 0);
  const tubeSpots = [
    [-2.32, -0.78, '#f0b83c'],
    [-0.95, -0.45, '#e04c9a'],
    [2.52, -0.92, '#f0b83c'],
  ];
  for (const [tx, tz, hex] of tubeSpots) {
    const tMat = new THREE.MeshStandardMaterial({
      color: hex,
      roughness: 0.7,
      side: THREE.DoubleSide,
      emissive: new THREE.Color(hex),
      emissiveIntensity: 0.08,
    });
    const baseY = getSeabedHeight(tx, tz) - 0.02;
    for (let k = 0; k < 4; k++) {
      const m = new THREE.Mesh(tubeGeo, tMat);
      const a = (k / 4) * Math.PI * 2;
      m.position.set(tx + Math.cos(a) * 0.06, baseY, tz + Math.sin(a) * 0.06);
      m.scale.setScalar(0.7 + k * 0.2);
      m.rotation.set(Math.cos(a) * 0.15, a, Math.sin(a) * 0.15);
      coralGroup.add(m);
    }
  }

  // 3d. Swaying Sea Anemones (Home to Clownfish!) with GPU current sway
  const anemoneHomes = [
    new THREE.Vector3(-1.55, getSeabedHeight(-1.55, 0.42), 0.42),
    new THREE.Vector3(-2.12, getSeabedHeight(-2.12, 0.18), 0.18),
    new THREE.Vector3(-1.05, getSeabedHeight(-1.05, -0.22), -0.22),
  ];
  const anemoneMats = [];
  const tentacleGeo = new THREE.CylinderGeometry(0.008, 0.020, 0.24, 6, 5);
  tentacleGeo.translate(0, 0.12, 0);
  const anemoneColors = ['#ff7eb8', '#68f0d8', '#ffa864'];

  anemoneHomes.forEach((home, idx) => {
    const aMat = new THREE.MeshStandardMaterial({
      color: anemoneColors[idx],
      emissive: new THREE.Color(anemoneColors[idx]),
      emissiveIntensity: 0.22,
      roughness: 0.42,
    });
    aMat.onBeforeCompile = (shader) => {
      shader.uniforms.uSwayTime = swayUniforms.uTime;
      shader.uniforms.uCurrent = swayUniforms.uCurrent;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\nuniform float uSwayTime;\nuniform vec2 uCurrent;`)
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float bend = clamp(position.y / 0.24, 0.0, 1.0);
          float b2 = bend * bend;
          transformed.x += (sin(uSwayTime * 2.4 + position.y * 8.0) * 0.035 + uCurrent.x * 0.12) * b2;
          transformed.z += (cos(uSwayTime * 2.1 + position.y * 7.0) * 0.035 + uCurrent.y * 0.12) * b2;`
        );
    };
    anemoneMats.push(aMat);

    const aGroup = new THREE.Group();
    aGroup.position.copy(home);
    aGroup.userData.interactable = 'anemone';
    const baseFoot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), aMat);
    baseFoot.scale.set(1.2, 0.55, 1.2);
    aGroup.add(baseFoot);

    for (let t = 0; t < 18; t++) {
      const ring = t < 7 ? 0.04 : 0.085;
      const ang = (t / (t < 7 ? 7 : 11)) * Math.PI * 2 + idx;
      const tent = new THREE.Mesh(tentacleGeo, aMat);
      tent.position.set(Math.cos(ang) * ring, 0.02, Math.sin(ang) * ring);
      tent.rotation.set(Math.sin(ang) * 0.42, 0, -Math.cos(ang) * 0.42);
      tent.scale.setScalar(0.85 + (t % 3) * 0.16);
      aGroup.add(tent);
    }
    coralGroup.add(aGroup);
    clickableObjects.push(aGroup);
  });

  // 3e. Instanced Swaying Kelp & Seagrass Forest (210 blades)
  const KELP_COUNT = 210;
  const kelpGeo = new THREE.PlaneGeometry(0.085, 1.0, 1, 8);
  kelpGeo.translate(0, 0.5, 0);
  const kPos = kelpGeo.attributes.position;
  for (let i = 0; i < kPos.count; i++) {
    const y = kPos.getY(i);
    const taper = 1.0 - y * 0.68;
    const wave = Math.sin(y * Math.PI * 2.5) * 0.022;
    kPos.setX(i, kPos.getX(i) * taper + wave);
  }
  kelpGeo.computeVertexNormals();

  const kelpMat = new THREE.MeshStandardMaterial({
    color: '#2c9a6e',
    emissive: new THREE.Color('#0c3b2a'),
    emissiveIntensity: 0.12,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  kelpMat.onBeforeCompile = (shader) => {
    shader.uniforms.uSwayTime = swayUniforms.uTime;
    shader.uniforms.uCurrent = swayUniforms.uCurrent;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float uSwayTime;\nuniform vec2 uCurrent;`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float h = clamp(position.y, 0.0, 1.0);
        float h2 = h * h;
        vec3 instW = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float ph = instW.x * 1.9 + instW.z * 2.3;
        transformed.x += (sin(uSwayTime * 1.55 + ph + h * 3.4) * 0.11 + uCurrent.x * 0.34) * h2;
        transformed.z += (cos(uSwayTime * 1.25 + ph + h * 2.8) * 0.09 + uCurrent.y * 0.34) * h2;`
      );
  };

  const kelpInst = new THREE.InstancedMesh(kelpGeo, kelpMat, KELP_COUNT);
  const kelpClusters = [
    [-2.85, -1.65, 0.65, 1.65],
    [-2.92, 0.35, 0.55, 1.35],
    [-2.62, 1.65, 0.65, 1.10],
    [-0.15, -2.05, 0.85, 1.55],
    [1.15, -2.02, 0.72, 1.45],
    [2.85, -1.35, 0.58, 1.60],
    [2.82, 0.78, 0.58, 1.25],
    [0.55, 1.88, 0.52, 0.62],
  ];
  const kCol = new THREE.Color();
  for (let i = 0; i < KELP_COUNT; i++) {
    const cl = kelpClusters[i % kelpClusters.length];
    const ang = hash2(i, 1.9) * Math.PI * 2;
    const rad = Math.sqrt(hash2(i, 3.1)) * cl[2];
    const kx = THREE.MathUtils.clamp(cl[0] + Math.cos(ang) * rad, -3.28, 3.28);
    const kz = THREE.MathUtils.clamp(cl[1] + Math.sin(ang) * rad, -2.48, 2.48);
    const ky = getSeabedHeight(kx, kz) - 0.03;
    const maxH = Math.min(cl[3] * (0.55 + hash2(i, 4.7) * 0.62), OCEAN_WATER_Y - ky - 0.32);

    dummy.position.set(kx, ky, kz);
    dummy.rotation.set(0, hash2(i, 6.1) * Math.PI * 2, 0);
    dummy.scale.set(0.85 + hash2(i, 7.2) * 0.55, Math.max(0.28, maxH), 1);
    dummy.updateMatrix();
    kelpInst.setMatrixAt(i, dummy.matrix);

    kCol.setHSL(0.38 + (hash2(i, 8.8) - 0.5) * 0.09, 0.56, 0.32 + hash2(i, 9.2) * 0.16);
    kelpInst.setColorAt(i, kCol);
  }
  kelpInst.instanceMatrix.needsUpdate = true;
  if (kelpInst.instanceColor) kelpInst.instanceColor.needsUpdate = true;
  coralGroup.add(kelpInst);

  // 3f. Giant Fluted Clam with Luminous Pearl (Foreground left lagoon edge)
  const clamGroup = new THREE.Group();
  clamGroup.position.set(-0.92, getSeabedHeight(-0.92, 1.18) + 0.02, 1.18);
  clamGroup.rotation.y = 0.55;
  clamGroup.userData.interactable = 'clam';
  const shellMat = new THREE.MeshStandardMaterial({ color: '#d8ceb8', roughness: 0.68 });
  const shellGeo = new THREE.SphereGeometry(0.19, 12, 8, 0, Math.PI, 0, Math.PI * 0.65);
  const lowerShell = new THREE.Mesh(shellGeo, shellMat);
  lowerShell.rotation.x = Math.PI * 0.85;
  lowerShell.scale.set(1.2, 0.52, 1.0);
  const upperShellPivot = new THREE.Group();
  const upperShell = new THREE.Mesh(shellGeo, shellMat);
  upperShell.rotation.x = -Math.PI * 0.18;
  upperShell.scale.set(1.2, 0.52, 1.0);
  upperShellPivot.add(upperShell);
  const clamMantleMat = new THREE.MeshStandardMaterial({
    color: '#2ad6c8',
    emissive: new THREE.Color('#19a8cc'),
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  const mantle = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), clamMantleMat);
  mantle.scale.set(1.3, 0.35, 0.85);
  mantle.position.y = 0.03;
  const pearl = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 12, 10),
    new THREE.MeshStandardMaterial({
      color: '#fff8ec',
      emissive: new THREE.Color('#ffe8c4'),
      emissiveIntensity: 0.45,
      roughness: 0.12,
      metalness: 0.2,
    })
  );
  pearl.position.set(0, 0.06, 0.02);
  clamGroup.add(lowerShell, upperShellPivot, mantle, pearl);
  coralGroup.add(clamGroup);
  clickableObjects.push(clamGroup);
  group.add(coralGroup);

  // =========================================================================
  // 4. RIGHT SUNKEN WOODEN SHIPWRECK & TREASURE CHEST
  // =========================================================================
  const wreckGroup = new THREE.Group();
  const wreckBaseY = getSeabedHeight(1.78, -0.35);
  wreckGroup.position.set(1.78, wreckBaseY + 0.04, -0.35);
  wreckGroup.rotation.set(0.08, -0.58, -0.22);
  wreckGroup.userData.interactable = 'wreck';

  const hullWoodMat = new THREE.MeshStandardMaterial({
    map: assets.pbr.planks.map,
    normalMap: assets.pbr.planks.normalMap,
    roughnessMap: assets.pbr.planks.roughnessMap,
    color: '#5a4534',
    roughness: 0.86,
  });
  injectUnderwaterCaustics(hullWoodMat, 0.35);

  const brassWreckMat = new THREE.MeshStandardMaterial({
    color: '#b89448',
    roughness: 0.38,
    metalness: 0.78,
  });

  // Curved timber hull body + stern deck
  const hullGeo = new THREE.CylinderGeometry(0.32, 0.46, 1.65, 10, 1, false, 0, Math.PI);
  hullGeo.rotateZ(Math.PI / 2);
  hullGeo.rotateX(Math.PI);
  hullGeo.scale(1.0, 0.92, 0.92);
  const hullMesh = new THREE.Mesh(hullGeo, hullWoodMat);
  hullMesh.position.y = 0.24;
  hullMesh.castShadow = true;
  hullMesh.receiveShadow = true;
  wreckGroup.add(hullMesh);

  // Deck planking & raised stern poop deck
  const deckMesh = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.07, 0.62), hullWoodMat);
  deckMesh.position.set(0, 0.30, 0);
  const sternBox = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.64), hullWoodMat);
  sternBox.position.set(0.46, 0.46, 0);
  wreckGroup.add(deckMesh, sternBox);

  // Exposed curved hull ribs on broken bow
  for (let r = 0; r < 5; r++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.022, 6, 12, Math.PI * 0.85), hullWoodMat);
    rib.position.set(-0.62 + r * 0.22, 0.28, 0);
    rib.rotation.y = Math.PI / 2;
    rib.rotation.z = Math.PI * 0.58;
    wreckGroup.add(rib);
  }

  // Brass portholes along stern
  for (let p = 0; p < 2; p++) {
    const ph = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 14), brassWreckMat);
    ph.position.set(0.35 + p * 0.20, 0.46, 0.325);
    wreckGroup.add(ph);
  }

  // Broken main mast + yardarm + tattered translucent sail
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.044, 1.38, 8), hullWoodMat);
  mast.position.set(-0.12, 0.92, 0);
  mast.rotation.z = 0.16;
  const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.020, 0.82, 7), hullWoodMat);
  yard.position.set(-0.20, 1.24, 0);
  yard.rotation.set(0.25, 0.3, Math.PI / 2 + 0.14);
  const sailMat = new THREE.MeshStandardMaterial({
    color: '#c8ccb8',
    transparent: true,
    opacity: 0.68,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });
  const sailGeo = new THREE.PlaneGeometry(0.58, 0.44, 6, 4);
  const sPos = sailGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    sPos.setZ(i, Math.sin(sPos.getX(i) * 5.0) * 0.06);
  }
  sailGeo.computeVertexNormals();
  const sail = new THREE.Mesh(sailGeo, sailMat);
  sail.position.set(-0.20, 1.02, 0.05);
  sail.rotation.y = 0.3;
  wreckGroup.add(mast, yard, sail);

  // Miniature wooden helm wheel & glowing brass stern lantern + sunken anchor
  const helm = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.013, 6, 12), brassWreckMat);
  helm.position.set(0.22, 0.72, 0);
  helm.rotation.y = Math.PI / 2;
  const sternLantern = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.048, 0),
    new THREE.MeshStandardMaterial({
      color: '#ffe498',
      emissive: new THREE.Color('#ffaa32'),
      emissiveIntensity: 1.2,
      roughness: 0.2,
    })
  );
  sternLantern.position.set(0.76, 0.56, 0);
  const anchorGroup = new THREE.Group();
  anchorGroup.position.set(-0.78, 0.02, 0.42);
  anchorGroup.rotation.set(0.45, 0.5, 0.28);
  const ironMat = new THREE.MeshStandardMaterial({ color: '#39414a', roughness: 0.65, metalness: 0.72 });
  const aShank = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.34, 6), ironMat);
  const aCross = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.16, 6), ironMat);
  aCross.rotation.z = Math.PI / 2;
  aCross.position.y = 0.10;
  const aFluke = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.015, 6, 12, Math.PI), ironMat);
  aFluke.rotation.z = Math.PI;
  aFluke.position.y = -0.07;
  anchorGroup.add(aShank, aCross, aFluke);
  wreckGroup.add(helm, sternLantern, anchorGroup);

  group.add(wreckGroup);
  clickableObjects.push(wreckGroup);

  // Sunken Open Treasure Chest spilling gold coins & pearls
  const chestGroup = new THREE.Group();
  const chestY = getSeabedHeight(1.22, 0.92);
  chestGroup.position.set(1.22, chestY + 0.02, 0.92);
  chestGroup.rotation.y = -0.72;
  chestGroup.userData.interactable = 'chest';

  const chestBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.28), hullWoodMat);
  chestBody.position.y = 0.11;
  const chestTrim = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.30), brassWreckMat);
  chestTrim.position.y = 0.21;
  const chestLidPivot = new THREE.Group();
  chestLidPivot.position.set(0, 0.22, -0.14);
  chestLidPivot.rotation.x = -0.68;
  const chestLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.42, 10, 1, false, 0, Math.PI),
    hullWoodMat
  );
  chestLid.rotation.z = Math.PI / 2;
  chestLid.position.set(0, 0, 0.14);
  chestLidPivot.add(chestLid);

  const goldMat = new THREE.MeshStandardMaterial({
    color: '#ffd24a',
    emissive: new THREE.Color('#c88212'),
    emissiveIntensity: 0.42,
    roughness: 0.22,
    metalness: 0.88,
  });
  const coinPile = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), goldMat);
  coinPile.scale.set(1.15, 0.48, 0.78);
  coinPile.position.set(0, 0.20, 0.01);
  chestGroup.add(chestBody, chestTrim, chestLidPivot, coinPile);

  // Scattered coins on sand outside chest
  const coinGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.008, 8);
  for (let c = 0; c < 9; c++) {
    const cm = new THREE.Mesh(coinGeo, goldMat);
    cm.position.set((hash2(c, 1) - 0.5) * 0.48, 0.01, 0.18 + hash2(c, 2) * 0.22);
    cm.rotation.set(0.1, c, 0.1);
    chestGroup.add(cm);
  }
  const chestGlowLight = new THREE.PointLight('#ffcf68', 0.45, 2.2, 1.8);
  chestGlowLight.position.set(0, 0.35, 0.08);
  chestGroup.add(chestGlowLight);
  group.add(chestGroup);
  clickableObjects.push(chestGroup);

  // =========================================================================
  // 5. ABUNDANT MARINE WILDLIFE (Clownfish, Schools, Sea Turtle, Manta Ray,
  //    Bioluminescent Jellyfish, Seahorses, Starfish, Reef Crabs)
  // =========================================================================
  const faunaGroup = new THREE.Group();
  faunaGroup.name = 'MarineFauna';

  const fishTailGeo = new THREE.BufferGeometry();
  fishTailGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([0, 0, -0.055, 0, 0.036, -0.098, 0, -0.034, -0.098], 3)
  );
  fishTailGeo.computeVertexNormals();

  // Food pellets dropped on double-click
  const foodPellets = [];
  const foodGeo = new THREE.SphereGeometry(0.026, 8, 6);
  const foodMat = new THREE.MeshStandardMaterial({
    color: '#ffdf88',
    emissive: new THREE.Color('#ffb838'),
    emissiveIntensity: 0.45,
    roughness: 0.4,
  });

  function spawnFoodAt(x, z, count = 6) {
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(foodGeo, foodMat);
      const fx = THREE.MathUtils.clamp(x + (Math.random() - 0.5) * 0.65, -2.9, 2.9);
      const fz = THREE.MathUtils.clamp(z + (Math.random() - 0.5) * 0.65, -2.1, 2.1);
      m.position.set(fx, OCEAN_WATER_Y - 0.06, fz);
      faunaGroup.add(m);
      foodPellets.push({
        mesh: m,
        vy: -0.14 - Math.random() * 0.08,
        life: 11.0,
        eaten: false,
      });
    }
  }

  // 5a. 4 Clownfish darting playfully around the sea anemones
  const clownBodyGeo = createFishBodyGeometry(0.14, 0.064, 0.028);
  const clownFish = [];
  const clownMat = new THREE.MeshStandardMaterial({ color: '#ff6618', roughness: 0.32 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 });
  const darkFinMat = new THREE.MeshStandardMaterial({ color: '#1b1614', roughness: 0.4, side: THREE.DoubleSide });

  for (let i = 0; i < 4; i++) {
    const fg = new THREE.Group();
    const body = new THREE.Mesh(clownBodyGeo, clownMat);
    const s1 = new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.008, 6, 12), stripeMat);
    s1.scale.set(0.95, 1.35, 1.0);
    s1.position.z = 0.022;
    const s2 = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.007, 6, 12), stripeMat);
    s2.scale.set(0.9, 1.3, 1.0);
    s2.position.z = -0.018;
    const tail = new THREE.Mesh(fishTailGeo, clownMat);
    const dorsal = new THREE.Mesh(new THREE.PlaneGeometry(0.004, 0.022), darkFinMat);
    dorsal.position.set(0, 0.036, 0);
    fg.add(body, s1, s2, tail, dorsal);
    const home = anemoneHomes[i % anemoneHomes.length];
    fg.position.copy(home).add(new THREE.Vector3(0, 0.25, 0));
    faunaGroup.add(fg);
    clownFish.push({
      mesh: fg,
      tail,
      home,
      phase: i * 1.65,
      speed: 1.45 + (i % 2) * 0.35,
      radius: 0.22 + (i % 2) * 0.14,
      dartBoost: 0,
    });
  }

  // 5b. 18 Schooling Reef Fish (10 Royal Blue Tangs + 8 Golden Yellow Tangs)
  const schoolBodyGeo = createFishBodyGeometry(0.16, 0.088, 0.024);
  const blueTangMat = new THREE.MeshStandardMaterial({ color: '#1c6ef2', roughness: 0.28, metalness: 0.1 });
  const yellowTailMat = new THREE.MeshStandardMaterial({ color: '#ffe135', roughness: 0.3, side: THREE.DoubleSide });
  const yellowTangMat = new THREE.MeshStandardMaterial({ color: '#ffd028', roughness: 0.3, metalness: 0.08 });
  const coralFishMat = new THREE.MeshStandardMaterial({ color: '#ff7d68', roughness: 0.32 });

  const schoolFish = [];
  for (let i = 0; i < 18; i++) {
    const isBlue = i < 10;
    const isCoral = i >= 15;
    const fg = new THREE.Group();
    const bMat = isBlue ? blueTangMat : isCoral ? coralFishMat : yellowTangMat;
    const tMat = isBlue ? yellowTailMat : bMat;
    const body = new THREE.Mesh(schoolBodyGeo, bMat);
    const tail = new THREE.Mesh(fishTailGeo, tMat);
    fg.add(body, tail);
    fg.scale.setScalar(isBlue ? 0.92 + (i % 3) * 0.12 : 0.85 + (i % 3) * 0.10);

    const startAng = (i / 18) * Math.PI * 2;
    const pos = new THREE.Vector3(
      Math.cos(startAng) * 1.45,
      2.15 + (i % 5) * 0.26,
      Math.sin(startAng) * 1.05
    );
    fg.position.copy(pos);
    faunaGroup.add(fg);

    schoolFish.push({
      mesh: fg,
      tail,
      flock: isBlue ? 0 : 1,
      pos,
      vel: new THREE.Vector3(Math.cos(startAng + 1.5), 0, Math.sin(startAng + 1.5)).multiplyScalar(0.55),
      offset: new THREE.Vector3(
        (hash2(i, 1.1) - 0.5) * 0.72,
        (hash2(i, 2.2) - 0.5) * 0.42,
        (hash2(i, 3.3) - 0.5) * 0.65
      ),
      phase: i * 0.9,
    });
  }

  // 5c. Graceful Sculpted Sea Turtle cruising through the reef arch
  const turtleGroup = new THREE.Group();
  turtleGroup.userData.interactable = 'turtle';
  const shellGreenMat = new THREE.MeshStandardMaterial({ color: '#4c7548', roughness: 0.46, metalness: 0.06 });
  const shellRimMat = new THREE.MeshStandardMaterial({ color: '#8ea668', roughness: 0.52 });
  const turtleSkinMat = new THREE.MeshStandardMaterial({ color: '#6b8e58', roughness: 0.58 });

  const carapace = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), shellGreenMat);
  carapace.scale.set(0.92, 0.62, 1.28);
  const plastron = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.05, 12), shellRimMat);
  plastron.scale.set(0.95, 1.0, 1.25);
  plastron.position.y = -0.01;
  const tHead = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), turtleSkinMat);
  tHead.scale.set(0.88, 0.78, 1.28);
  tHead.position.set(0, 0.02, 0.31);
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#101418', roughness: 0.2 });
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 6), eyeMat);
    eye.position.set(sx * 0.048, 0.036, 0.355);
    turtleGroup.add(eye);
  }
  const flipperGeo = new THREE.BoxGeometry(0.28, 0.022, 0.095);
  flipperGeo.translate(0.12, 0, 0);
  const flipperL = new THREE.Mesh(flipperGeo, turtleSkinMat);
  flipperL.position.set(0.14, 0.01, 0.14);
  const flipperR = new THREE.Mesh(flipperGeo, turtleSkinMat);
  flipperR.scale.x = -1;
  flipperR.position.set(-0.14, 0.01, 0.14);
  const rearFlipGeo = new THREE.BoxGeometry(0.13, 0.018, 0.068);
  const rearL = new THREE.Mesh(rearFlipGeo, turtleSkinMat);
  rearL.position.set(0.11, -0.01, -0.22);
  rearL.rotation.y = -0.6;
  const rearR = new THREE.Mesh(rearFlipGeo, turtleSkinMat);
  rearR.position.set(-0.11, -0.01, -0.22);
  rearR.rotation.y = 0.6;
  turtleGroup.add(carapace, plastron, tHead, flipperL, flipperR, rearL, rearR);
  turtleGroup.scale.setScalar(1.08);
  faunaGroup.add(turtleGroup);
  clickableObjects.push(turtleGroup);

  const turtleCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-1.48, 1.95, -0.78), // glides cleanly through the reef arch!
      new THREE.Vector3(-0.35, 2.35, 0.85),
      new THREE.Vector3(1.45, 2.72, 1.15),
      new THREE.Vector3(2.25, 2.95, -0.35),
      new THREE.Vector3(0.85, 2.85, -1.55),
      new THREE.Vector3(-1.15, 2.35, -1.65),
    ],
    true
  );
  let turtleT = 0.15;

  // 5d. Elegant Gliding Manta Ray in the upper lagoon
  const mantaGroup = new THREE.Group();
  mantaGroup.userData.interactable = 'manta';
  const mantaWingShape = new THREE.Shape();
  mantaWingShape.moveTo(0, 0.22);
  mantaWingShape.quadraticCurveTo(0.16, 0.14, 0.44, -0.02);
  mantaWingShape.quadraticCurveTo(0.22, -0.14, 0, -0.24);
  mantaWingShape.quadraticCurveTo(-0.22, -0.14, -0.44, -0.02);
  mantaWingShape.quadraticCurveTo(-0.16, 0.14, 0, 0.22);
  const mantaGeo = new THREE.ShapeGeometry(mantaWingShape, 12);
  mantaGeo.rotateX(-Math.PI / 2);
  const mantaUniforms = { uTime: { value: 0 } };
  const mantaMat = new THREE.MeshStandardMaterial({
    color: '#2c4a6b',
    roughness: 0.36,
    metalness: 0.12,
    side: THREE.DoubleSide,
  });
  mantaMat.onBeforeCompile = (shader) => {
    shader.uniforms.uMantaTime = mantaUniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float uMantaTime;`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float span = abs(position.x) / 0.44;
        transformed.y += sin(uMantaTime * 2.4 - span * 2.6) * span * span * 0.11;`
      );
  };
  const mantaBody = new THREE.Mesh(mantaGeo, mantaMat);
  const mantaTail = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.012, 0.38, 6), mantaMat);
  mantaTail.rotation.x = Math.PI / 2;
  mantaTail.position.set(0, 0, -0.36);
  mantaGroup.add(mantaBody, mantaTail);
  faunaGroup.add(mantaGroup);
  clickableObjects.push(mantaGroup);

  const mantaCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-2.1, 3.15, 1.35),
      new THREE.Vector3(0.4, 3.28, 1.48),
      new THREE.Vector3(2.3, 3.18, 0.45),
      new THREE.Vector3(1.5, 3.30, -1.35),
      new THREE.Vector3(-1.2, 3.22, -1.25),
    ],
    true
  );
  let mantaT = 0.62;

  // 5e. 6 Translucent Bioluminescent Jellyfish (clickable for neon pulse!)
  const jellyList = [];
  const jellySpecs = [
    [-0.15, 2.72, 0.55, '#4ee8ff', 1.05],
    [0.72, 3.05, -0.58, '#c678ff', 0.92],
    [-0.95, 3.12, 1.15, '#ff7ec6', 0.85],
    [1.82, 2.68, 1.25, '#58ffd8', 0.88],
    [-2.05, 2.95, -0.25, '#78b8ff', 0.78],
    [0.28, 2.38, -1.22, '#ff98b8', 0.82],
  ];
  const bellGeo = new THREE.SphereGeometry(0.13, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56);

  jellySpecs.forEach(([jx, jy, jz, hex, sc], idx) => {
    const jg = new THREE.Group();
    jg.position.set(jx, jy, jz);
    jg.scale.setScalar(sc);
    jg.userData.interactable = 'jellyfish';
    jg.userData.jellyIndex = idx;

    const jMat = new THREE.MeshPhysicalMaterial({
      color: hex,
      emissive: new THREE.Color(hex),
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.62,
      roughness: 0.15,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const bell = new THREE.Mesh(bellGeo, jMat);
    bell.userData.skipGTAO = true;
    jg.add(bell);

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false })
    );
    core.position.y = 0.03;
    jg.add(core);

    const tentacles = [];
    const tMat = new THREE.MeshBasicMaterial({
      color: hex,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    for (let t = 0; t < 5; t++) {
      const ang = (t / 5) * Math.PI * 2;
      const len = 0.24 + (t % 2) * 0.10;
      const tm = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.001, len, 5), tMat);
      tm.position.set(Math.cos(ang) * 0.05, -len * 0.5 + 0.02, Math.sin(ang) * 0.05);
      jg.add(tm);
      tentacles.push(tm);
    }

    faunaGroup.add(jg);
    clickableObjects.push(jg);
    jellyList.push({
      group: jg,
      bell,
      mat: jMat,
      tentacles,
      basePos: new THREE.Vector3(jx, jy, jz),
      phase: idx * 1.25,
      pulseBoost: 0,
    });
  });

  // 5f. 3 Cute Seahorses bobbing near the kelp
  const seahorseList = [];
  const seahorseSpots = [
    [-2.52, 1.95, 1.32, '#f0b248'],
    [2.52, 1.85, 0.85, '#e87654'],
    [-2.58, 2.25, -1.25, '#e8c456'],
  ];
  const shBodyGeo = new THREE.TorusGeometry(0.055, 0.018, 6, 12, Math.PI * 1.25);
  for (let i = 0; i < seahorseSpots.length; i++) {
    const [sx, sy, sz, hex] = seahorseSpots[i];
    const shGroup = new THREE.Group();
    const sMat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.5 });
    const torso = new THREE.Mesh(shBodyGeo, sMat);
    torso.rotation.z = -0.6;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), sMat);
    head.position.set(0.02, 0.068, 0);
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.010, 0.042, 6), sMat);
    snout.rotation.z = -Math.PI / 2;
    snout.position.set(0.055, 0.064, 0);
    shGroup.add(torso, head, snout);
    shGroup.position.set(sx, sy, sz);
    faunaGroup.add(shGroup);
    seahorseList.push({ mesh: shGroup, bx: sx, by: sy, bz: sz, phase: i * 2.1 });
  }

  // 5g. 4 Reef Starfish & 3 Scuttling Reef Crabs on white coral sand
  const starSpots = [
    [-0.45, 1.55, '#e84e3c', 0.14],
    [0.58, 1.32, '#f09236', 0.12],
    [-1.45, 1.65, '#3b8ce6', 0.13],
    [2.05, 1.62, '#e65a88', 0.12],
  ];
  for (const [sx, sz, hex, rad] of starSpots) {
    const sg = new THREE.Group();
    const sMat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.72 });
    const armGeo = new THREE.ConeGeometry(rad * 0.24, rad, 5);
    armGeo.rotateX(Math.PI / 2);
    armGeo.translate(0, 0, rad * 0.42);
    for (let a = 0; a < 5; a++) {
      const arm = new THREE.Mesh(armGeo, sMat);
      arm.rotation.y = (a / 5) * Math.PI * 2;
      sg.add(arm);
    }
    sg.position.set(sx, getSeabedHeight(sx, sz) + 0.018, sz);
    sg.rotation.y = sx * 3.0;
    faunaGroup.add(sg);
  }

  const crabList = [];
  const crabMat = new THREE.MeshStandardMaterial({ color: '#d84c34', roughness: 0.45 });
  const crabConfigs = [
    { cx: 0.15, cz: 0.85, range: 0.55, speed: 0.65 },
    { cx: 0.88, cz: 1.58, range: 0.42, speed: 0.52 },
    { cx: -0.68, cz: 0.52, range: 0.38, speed: 0.74 },
  ];
  for (let i = 0; i < crabConfigs.length; i++) {
    const cg = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), crabMat);
    shell.scale.set(1.25, 0.55, 0.92);
    cg.add(shell);
    for (const sx of [-1, 1]) {
      const claw = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), crabMat);
      claw.position.set(sx * 0.068, 0.01, 0.052);
      cg.add(claw);
    }
    faunaGroup.add(cg);
    crabList.push({ mesh: cg, ...crabConfigs[i], phase: i * 2.4 });
  }

  // 5h. Interactive Color-Changing & Ink-Puffing Reef Octopus (小章鱼!)
  const octoGroup = new THREE.Group();
  const octoBaseX = 0.25;
  const octoBaseZ = -0.32;
  const octoBaseY = getSeabedHeight(octoBaseX, octoBaseZ) + 0.12;
  octoGroup.position.set(octoBaseX, octoBaseY, octoBaseZ);
  octoGroup.userData.interactable = 'octopus';

  const octoPalette = ['#e8584a', '#9c52e8', '#22b8c8', '#f0a438', '#e64c96'];
  let octoColorIdx = 0;
  const octoMat = new THREE.MeshStandardMaterial({
    color: octoPalette[0],
    emissive: new THREE.Color(octoPalette[0]),
    emissiveIntensity: 0.14,
    roughness: 0.36,
    metalness: 0.05,
  });
  const octoHead = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), octoMat);
  octoHead.scale.set(0.95, 1.18, 1.05);
  octoHead.position.y = 0.09;
  octoHead.rotation.x = -0.22;
  octoGroup.add(octoHead);

  for (const sx of [-1, 1]) {
    const eWhite = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 8, 8),
      new THREE.MeshStandardMaterial({ color: '#fff8ee', roughness: 0.2 })
    );
    eWhite.position.set(sx * 0.068, 0.055, 0.092);
    const ePupil = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), eyeMat);
    ePupil.position.set(sx * 0.072, 0.055, 0.114);
    octoGroup.add(eWhite, ePupil);
  }

  const octoArms = [];
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2;
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.01, 0),
      new THREE.Vector3(Math.cos(ang) * 0.14, -0.04, Math.sin(ang) * 0.14),
      new THREE.Vector3(Math.cos(ang) * 0.24, -0.02, Math.sin(ang) * 0.24),
      new THREE.Vector3(Math.cos(ang) * 0.28, 0.04, Math.sin(ang) * 0.28),
    ]);
    const armMesh = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 10, 0.018, 6, false), octoMat);
    octoGroup.add(armMesh);
    octoArms.push(armMesh);
  }
  faunaGroup.add(octoGroup);
  clickableObjects.push(octoGroup);

  // Expanding swirling dark-indigo ink cloud sprites emitted when Octopus is startled!
  const inkPuffs = [];
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: assets.softGlow,
        color: '#1b1330',
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      })
    );
    sp.visible = false;
    sp.renderOrder = 8;
    sp.userData.skipGTAO = true;
    faunaGroup.add(sp);
    inkPuffs.push({ sprite: sp, age: 99, vx: 0, vy: 0, vz: 0 });
  }
  let octoStartle = 0;

  group.add(faunaGroup);

  // =========================================================================
  // 6. 80% FULL CRYSTAL OCEAN VOLUME (Surface + 4 Side Walls + God Rays + Ice)
  // =========================================================================
  const ripples = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0, 0, -99, 0));
  let rippleIdx = 0;
  let elapsed = 0;

  function addRipple(x, z, strength = 1.0) {
    ripples[rippleIdx].set(x, z, elapsed, strength);
    rippleIdx = (rippleIdx + 1) % MAX_RIPPLES;
  }

  const surfaceUniforms = {
    uTime: { value: 0 },
    uWaveAmp: { value: 1.0 },
    uFreeze: { value: 0 },
    uDayFactor: { value: 1.0 },
    uNightBio: { value: 0.0 },
    uAutumnTint: { value: 0.0 },
    uWinterTint: { value: 0.0 },
    uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.4) },
    uSunColor: { value: new THREE.Color('#eefaff') },
    uSkyColor: { value: new THREE.Color('#69c8e6') },
    uNormalMap: { value: assets.waterNormal },
    uRipples: { value: ripples },
  };

  const surfaceGeo = new THREE.PlaneGeometry(innerW, innerD, 64, 48);
  surfaceGeo.rotateX(-Math.PI / 2);
  surfaceGeo.translate(0, OCEAN_WATER_Y, 0);
  const surfaceMat = new THREE.ShaderMaterial({
    vertexShader: OCEAN_SURFACE_VERTEX,
    fragmentShader: OCEAN_SURFACE_FRAGMENT,
    uniforms: surfaceUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const surfaceMesh = new THREE.Mesh(surfaceGeo, surfaceMat);
  surfaceMesh.name = 'OceanSurface';
  surfaceMesh.renderOrder = 6;
  surfaceMesh.userData.skipGTAO = true;
  surfaceMesh.userData.interactable = 'surface';
  group.add(surfaceMesh);
  clickableObjects.push(surfaceMesh);

  // Four Side Water-Column Cross-Section Walls (seabed -> OCEAN_WATER_Y)
  const wallUniforms = {
    uTime: { value: 0 },
    uWaveAmp: { value: 1.0 },
    uFreeze: { value: 0 },
    uDayFactor: { value: 1.0 },
    uNightBio: { value: 0.0 },
    uAutumnTint: { value: 0.0 },
    uWinterTint: { value: 0.0 },
    uMist: { value: 0.0 },
    uSunColor: { value: new THREE.Color('#eefaff') },
  };
  const wallMat = new THREE.ShaderMaterial({
    vertexShader: WATER_WALL_VERTEX,
    fragmentShader: WATER_WALL_FRAGMENT,
    uniforms: wallUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
  });

  function buildWaterSideWall(isXAxis, fixedCoord, flipWinding) {
    const steps = isXAxis ? 48 : 36;
    const halfSpan = (isXAxis ? innerW : innerD) * 0.5;
    const verts = [];
    const uvs = [];
    const indices = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const coord = -halfSpan + t * halfSpan * 2;
      const x = isXAxis ? coord : fixedCoord;
      const z = isXAxis ? fixedCoord : coord;
      const botY = getSeabedHeight(x, z) - 0.01;
      verts.push(x, OCEAN_WATER_Y, z, x, botY, z);
      uvs.push(t, 1, t, 0);
    }
    for (let i = 0; i < steps; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      if (flipWinding) {
        indices.push(a, c, b, b, c, d);
      } else {
        indices.push(a, b, c, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    const m = new THREE.Mesh(geo, wallMat);
    m.renderOrder = 7;
    m.userData.skipGTAO = true;
    return m;
  }

  group.add(
    buildWaterSideWall(true, innerD * 0.5 - 0.004, false),
    buildWaterSideWall(true, -innerD * 0.5 + 0.004, true),
    buildWaterSideWall(false, innerW * 0.5 - 0.004, true),
    buildWaterSideWall(false, -innerW * 0.5 + 0.004, false)
  );

  // Volumetric Underwater Tyndall Light Shafts (God Rays)
  const godRayGroup = new THREE.Group();
  const godRays = [];
  const raySpecs = [
    [-1.45, 2.48, -0.45, 0.95, 2.75, 0.18, 0.0],
    [-0.45, 2.45, 0.35, 1.15, 2.85, -0.25, 1.3],
    [0.65, 2.48, -0.35, 1.05, 2.75, 0.35, 2.7],
    [1.65, 2.52, 0.42, 0.92, 2.65, -0.42, 4.1],
    [0.05, 2.50, -1.05, 1.10, 2.68, 0.65, 5.2],
  ];
  for (const [rx, ry, rz, rw, rh, rotY, phase] of raySpecs) {
    const rUniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 0.16 },
      uColor: { value: new THREE.Color('#9af0ff') },
      uPhase: { value: phase },
    };
    const rMat = new THREE.ShaderMaterial({
      vertexShader: GODRAY_VERTEX,
      fragmentShader: GODRAY_FRAGMENT,
      uniforms: rUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(rw, rh), rMat);
    m.position.set(rx, ry, rz);
    m.rotation.set(0, rotY, -0.18);
    m.renderOrder = 5;
    m.userData.skipGTAO = true;
    godRayGroup.add(m);
    godRays.push(rUniforms);
  }
  group.add(godRayGroup);

  // Winter Floating Sea-Ice Floes on OCEAN_WATER_Y
  const iceFloesGroup = new THREE.Group();
  const iceMat = new THREE.MeshPhysicalMaterial({
    color: '#e2f4ff',
    roughness: 0.18,
    metalness: 0.04,
    clearcoat: 0.9,
    transparent: true,
    opacity: 0.92,
  });
  const iceFloes = [];
  const floeSpecs = [
    [-2.1, -1.2, 0.58],
    [-0.9, 1.45, 0.52],
    [0.45, -1.42, 0.62],
    [1.85, 1.25, 0.56],
    [2.15, -0.85, 0.48],
    [-1.95, 0.72, 0.44],
    [0.15, 0.28, 0.42],
  ];
  for (let i = 0; i < floeSpecs.length; i++) {
    const [ix, iz, rad] = floeSpecs[i];
    const fGeo = new THREE.CylinderGeometry(rad, rad * 0.86, 0.11, 9);
    const fp = fGeo.attributes.position;
    for (let k = 0; k < fp.count; k++) {
      const fx = fp.getX(k);
      const fz = fp.getZ(k);
      const ang = Math.atan2(fz, fx);
      const jag = 0.82 + 0.24 * Math.sin(ang * 3.0 + i * 1.9) + 0.12 * Math.cos(ang * 5.0 - i);
      fp.setX(k, fx * jag);
      fp.setZ(k, fz * jag);
    }
    fGeo.computeVertexNormals();
    const fm = new THREE.Mesh(fGeo, iceMat);
    fm.position.set(ix, OCEAN_WATER_Y + 0.02, iz);
    fm.rotation.y = i * 1.1;
    fm.castShadow = true;
    iceFloesGroup.add(fm);
    iceFloes.push({ mesh: fm, bx: ix, bz: iz, phase: i * 1.4 });
  }
  iceFloesGroup.visible = false;
  group.add(iceFloesGroup);

  // =========================================================================
  // 7. PARTICLES: BUBBLES, CORAL SPAWN, BLUE TEARS SPARKS & SURFACE RAIN
  // =========================================================================
  const BUBBLE_COUNT = 120;
  const bubblePos = new Float32Array(BUBBLE_COUNT * 3);
  const bubbleData = [];
  for (let i = 0; i < BUBBLE_COUNT; i++) {
    const isVent = i < 45;
    const bx = isVent ? (i % 2 === 0 ? 1.22 : -1.55) + (Math.random() - 0.5) * 0.45 : (Math.random() * 2 - 1) * 3.1;
    const bz = isVent ? (i % 2 === 0 ? 0.92 : -0.55) + (Math.random() - 0.5) * 0.45 : (Math.random() * 2 - 1) * 2.3;
    const minY = getSeabedHeight(bx, bz) + 0.08;
    const by = minY + Math.random() * (OCEAN_WATER_Y - minY - 0.1);
    bubbleData.push({
      x: bx,
      y: by,
      z: bz,
      bx,
      bz,
      speed: 0.24 + Math.random() * 0.36,
      wobble: Math.random() * Math.PI * 2,
      burst: false,
      vy: 0,
    });
    bubblePos[i * 3] = bx;
    bubblePos[i * 3 + 1] = by;
    bubblePos[i * 3 + 2] = bz;
  }
  const bubbleGeo = new THREE.BufferGeometry();
  bubbleGeo.setAttribute('position', new THREE.BufferAttribute(bubblePos, 3));
  const bubbleMat = new THREE.PointsMaterial({
    map: assets.softGlow,
    color: '#d8f8ff',
    size: 0.09,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const bubblePoints = new THREE.Points(bubbleGeo, bubbleMat);
  bubblePoints.renderOrder = 8;
  group.add(bubblePoints);

  function burstBubblesAt(wx, wy, wz, count = 24, downward = false) {
    let spawned = 0;
    for (let i = 0; i < BUBBLE_COUNT && spawned < count; i++) {
      const b = bubbleData[i];
      if (!b.burst || spawned < 6) {
        b.x = wx + (Math.random() - 0.5) * 0.36;
        b.y = wy + (Math.random() - 0.5) * 0.14;
        b.z = wz + (Math.random() - 0.5) * 0.36;
        b.burst = true;
        b.vy = downward ? -(0.55 + Math.random() * 0.45) : 0.72 + Math.random() * 0.55;
        spawned++;
      }
    }
  }

  // Bioluminescent Blue Tears & Spring Coral Spawning Glow Motes
  const MOTE_COUNT = 110;
  const motePos = new Float32Array(MOTE_COUNT * 3);
  const moteData = [];
  for (let i = 0; i < MOTE_COUNT; i++) {
    const mx = (Math.random() * 2 - 1) * 3.2;
    const mz = (Math.random() * 2 - 1) * 2.4;
    const my = 1.05 + Math.random() * (OCEAN_WATER_Y - 1.15);
    moteData.push({ x: mx, y: my, z: mz, phase: Math.random() * Math.PI * 2, speed: 0.08 + Math.random() * 0.14 });
    motePos[i * 3] = mx;
    motePos[i * 3 + 1] = my;
    motePos[i * 3 + 2] = mz;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({
    map: assets.softGlow,
    color: '#3cf0ff',
    size: 0.11,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const motePoints = new THREE.Points(moteGeo, moteMat);
  motePoints.renderOrder = 8;
  group.add(motePoints);

  // Above-surface Rain Drops (y = 3.82 .. 4.82)
  const RAIN_COUNT = 180;
  const rainPos = new Float32Array(RAIN_COUNT * 3);
  const rainVel = new Float32Array(RAIN_COUNT);
  for (let i = 0; i < RAIN_COUNT; i++) {
    rainPos[i * 3] = (Math.random() * 2 - 1) * 3.28;
    rainPos[i * 3 + 1] = OCEAN_WATER_Y + Math.random() * 0.98;
    rainPos[i * 3 + 2] = (Math.random() * 2 - 1) * 2.48;
    rainVel[i] = 2.6 + Math.random() * 1.4;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.PointsMaterial({
    map: assets.softGlow,
    color: '#d4ecff',
    size: 0.08,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const rainPoints = new THREE.Points(rainGeo, rainMat);
  rainPoints.visible = false;
  group.add(rainPoints);

  // =========================================================================
  // 8. WEATHER, CURRENT BRUSH & INTERACTIVE RAYCASTING
  // =========================================================================
  let currentWeather = 'clear';
  let weatherDim = 0;
  let lightningFlash = 0;
  let stormTimer = 4.0;
  let windBrushMode = false;
  let isBrushing = false;
  let currentTarget = new THREE.Vector2(0.18, 0.04);
  let swirlEnergy = 0;
  let rainRippleTimer = 0;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0, time: 0 };
  let lastClickTime = 0;

  function setPointer(e) {
    const rect = domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function onPointerDown(e) {
    downPos = { x: e.clientX, y: e.clientY, time: performance.now() };
    if (windBrushMode && e.button === 0) {
      isBrushing = true;
      controls.enabled = false;
    }
  }

  function onPointerMove(e) {
    if (!isBrushing) return;
    const dx = e.movementX || 0;
    const dy = e.movementY || 0;
    currentTarget.x = THREE.MathUtils.clamp(currentTarget.x + dx * 0.018, -1.6, 1.6);
    currentTarget.y = THREE.MathUtils.clamp(currentTarget.y + dy * 0.018, -1.6, 1.6);
    if (Math.hypot(dx, dy) > 4) {
      setPointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObject(surfaceMesh, false);
      if (hits.length) {
        addRipple(hits[0].point.x, hits[0].point.z, 0.72);
      }
    }
  }

  function onPointerUp(e) {
    if (isBrushing) {
      isBrushing = false;
      controls.enabled = true;
      return;
    }
    const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    if (dist > 8 || performance.now() - downPos.time > 400) return;

    const now = performance.now();
    const isDouble = now - lastClickTime < 320;
    lastClickTime = now;

    setPointer(e);
    raycaster.setFromCamera(pointer, camera);

    // Check celestial click
    const celHits = raycaster.intersectObjects([celestialSystem.sunGroup, celestialSystem.moonGroup], true);
    if (celHits.length) {
      celestialSystem.pulse();
      celestialSystem.triggerShootingStar();
      soundscape.playChime();
      onFeedback('轻触海天星月，波面泛起粼粼微光');
      return;
    }

    const hits = raycaster.intersectObjects(clickableObjects, true);
    if (!hits.length) return;

    // Prefer creatures/props over the top water surface if hit behind surface
    let chosen = hits[0];
    for (const h of hits) {
      let cur = h.object;
      while (cur && !cur.userData.interactable && cur.parent) cur = cur.parent;
      if (cur && cur.userData.interactable && cur.userData.interactable !== 'surface') {
        chosen = h;
        break;
      }
    }

    let rootObj = chosen.object;
    while (rootObj && !rootObj.userData.interactable && rootObj.parent) rootObj = rootObj.parent;
    const kind = rootObj ? rootObj.userData.interactable : 'surface';

    if (kind === 'octopus') {
      octoColorIdx = (octoColorIdx + 1) % octoPalette.length;
      octoMat.color.set(octoPalette[octoColorIdx]);
      octoMat.emissive.set(octoPalette[octoColorIdx]);
      octoStartle = 1.0;
      inkPuffs.forEach((p, idx) => {
        p.age = 0;
        p.sprite.position.copy(octoGroup.position).add(new THREE.Vector3(0, 0.08, 0));
        const a = (idx / inkPuffs.length) * Math.PI * 2;
        p.vx = Math.cos(a) * 0.28 + (Math.random() - 0.5) * 0.14;
        p.vy = 0.24 + Math.random() * 0.22;
        p.vz = Math.sin(a) * 0.28 + (Math.random() - 0.5) * 0.14;
        p.sprite.visible = true;
      });
      burstBubblesAt(octoGroup.position.x, octoGroup.position.y + 0.12, octoGroup.position.z, 14, false);
      soundscape.playPlop();
      onFeedback('小章鱼受惊瞬间拟态变色，并喷出一团墨云躲闪！');
    } else if (kind === 'jellyfish') {
      const idx = rootObj.userData.jellyIndex ?? 0;
      if (jellyList[idx]) jellyList[idx].pulseBoost = 1.0;
      burstBubblesAt(chosen.point.x, chosen.point.y, chosen.point.z, 14, false);
      soundscape.playBloom();
      onFeedback('水母绽放脉冲荧光，照亮幽蓝水柱');
    } else if (kind === 'chest' || kind === 'wreck') {
      burstBubblesAt(chosen.point.x, chosen.point.y + 0.12, chosen.point.z, 32, false);
      soundscape.playPlop();
      onFeedback(kind === 'chest' ? '轻叩沉船宝箱，一串金光大气泡咕噜升起' : '轻触沉船遗骸，深海气泡沿桅杆上升');
    } else if (kind === 'turtle' || kind === 'manta') {
      burstBubblesAt(chosen.point.x, chosen.point.y, chosen.point.z, 16, false);
      soundscape.playChime();
      onFeedback(kind === 'turtle' ? '海龟轻拍前鳍，优雅穿过珊瑚拱门' : '蝠鲼舒展双翼，在浅海光柱中滑翔');
    } else if (kind === 'anemone' || kind === 'coral' || kind === 'clam') {
      for (const cf of clownFish) cf.dartBoost = 1.0;
      burstBubblesAt(chosen.point.x, chosen.point.y + 0.1, chosen.point.z, 18, false);
      soundscape.playBloom();
      onFeedback(kind === 'clam' ? '巨砗磲轻合贝壳，珍珠微光闪烁' : '轻拂海葵与珊瑚，小丑鱼灵动钻出嬉戏');
    } else if (kind === 'surface') {
      addRipple(chosen.point.x, chosen.point.z, isDouble ? 1.25 : 0.95);
      if (isDouble) {
        spawnFoodAt(chosen.point.x, chosen.point.z, 7);
        soundscape.playFeed();
        onFeedback('撒下浮游饵料，热带鱼群蜂拥聚拢抢食');
      } else {
        burstBubblesAt(chosen.point.x, OCEAN_WATER_Y - 0.08, chosen.point.z, 20, true);
        soundscape.playPlop();
        onFeedback('轻点海面激起波浪与下降气泡幕（双击可投喂鱼群）');
      }
    }
  }

  domElement.addEventListener('pointerdown', onPointerDown);
  domElement.addEventListener('pointermove', onPointerMove);
  domElement.addEventListener('pointerup', onPointerUp);

  // =========================================================================
  // 9. UPDATE LOOP & WORLD PLUGIN INTERFACE
  // =========================================================================
  const tmpTarget = new THREE.Vector3();
  const tmpDir = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();

  function updateWeather(dt, atmo) {
    const isRaining = currentWeather === 'rain' || currentWeather === 'storm';
    const isStorm = currentWeather === 'storm';
    const isBioTide = currentWeather === 'special';
    const targetDim = isStorm ? 0.62 : isRaining ? 0.26 : isBioTide ? 0.24 : 0.0;
    weatherDim += (targetDim - weatherDim) * Math.min(1, dt * 2.5);

    if (isStorm) {
      stormTimer -= dt;
      if (stormTimer <= 0) {
        lightningFlash = 1.0;
        stormTimer = 3.2 + Math.random() * 4.5;
      }
    }
    lightningFlash = Math.max(0, lightningFlash - dt * 4.2);

    // Surface rain drops
    rainPoints.visible = isRaining;
    if (isRaining) {
      rainMat.opacity = isStorm ? 0.72 : 0.45;
      const rArr = rainGeo.attributes.position.array;
      for (let i = 0; i < RAIN_COUNT; i++) {
        rArr[i * 3 + 1] -= rainVel[i] * dt * (isStorm ? 1.4 : 1.0);
        if (rArr[i * 3 + 1] < OCEAN_WATER_Y) {
          rArr[i * 3] = (Math.random() * 2 - 1) * 3.28;
          rArr[i * 3 + 1] = OCEAN_WATER_Y + 0.92 + Math.random() * 0.14;
          rArr[i * 3 + 2] = (Math.random() * 2 - 1) * 2.48;
        }
      }
      rainGeo.attributes.position.needsUpdate = true;

      rainRippleTimer -= dt;
      if (rainRippleTimer <= 0) {
        addRipple((Math.random() * 2 - 1) * 2.8, (Math.random() * 2 - 1) * 2.0, isStorm ? 0.95 : 0.55);
        rainRippleTimer = isStorm ? 0.18 : 0.36;
      }
    }

    return {
      currentWeather,
      isRaining,
      isSnowing: false,
      isStorm,
      weatherDim,
      lightningFlash,
      windStrength: isStorm ? 2.4 : isRaining ? 1.45 : 1.0 + swirlEnergy * 1.4,
    };
  }

  function update(dt, atmo, weatherState) {
    elapsed += dt;
    swirlEnergy = Math.max(0, swirlEnergy - dt * 0.42);
    const currentDecay = Math.exp(-dt * 1.4);
    currentTarget.x = THREE.MathUtils.lerp(0.18 + Math.sin(elapsed * 0.35) * 0.12, currentTarget.x, currentDecay);
    currentTarget.y = THREE.MathUtils.lerp(0.04 + Math.cos(elapsed * 0.28) * 0.08, currentTarget.y, currentDecay);
    swayUniforms.uTime.value = elapsed;
    swayUniforms.uCurrent.value.lerp(currentTarget, Math.min(1, dt * 5.0));

    const isBioTide = weatherState.currentWeather === 'special';
    const nightBio = Math.max(THREE.MathUtils.smoothstep(atmo.nightWeight, 0.25, 0.82), isBioTide ? 0.96 : 0.0);
    causticUniforms.uTime.value = elapsed;
    causticUniforms.uDayFactor.value = atmo.dayFactor * (1 - weatherState.weatherDim * 0.45);
    causticUniforms.uNightBio.value = nightBio;
    causticUniforms.uSunColor.value.copy(atmo.sunColor);

    const waveAmp = weatherState.isStorm ? 2.35 : weatherState.isRaining ? 1.45 : isBioTide ? 1.32 : 1.0 + swirlEnergy * 0.8;
    surfaceUniforms.uTime.value = elapsed;
    surfaceUniforms.uWaveAmp.value += (waveAmp - surfaceUniforms.uWaveAmp.value) * Math.min(1, dt * 3.0);
    surfaceUniforms.uFreeze.value = atmo.weights.winter * 0.55;
    surfaceUniforms.uDayFactor.value = atmo.dayFactor;
    surfaceUniforms.uNightBio.value = nightBio;
    surfaceUniforms.uAutumnTint.value = atmo.weights.autumn;
    surfaceUniforms.uWinterTint.value = atmo.weights.winter;
    surfaceUniforms.uSunDir.value.copy(atmo.sunDir);
    surfaceUniforms.uSunColor.value.copy(atmo.sunColor);
    surfaceUniforms.uSkyColor.value.copy(atmo.skyColor);

    wallUniforms.uTime.value = elapsed;
    wallUniforms.uWaveAmp.value = surfaceUniforms.uWaveAmp.value;
    wallUniforms.uFreeze.value = surfaceUniforms.uFreeze.value;
    wallUniforms.uDayFactor.value = atmo.dayFactor;
    wallUniforms.uNightBio.value = nightBio;
    wallUniforms.uAutumnTint.value = atmo.weights.autumn;
    wallUniforms.uWinterTint.value = atmo.weights.winter;
    wallUniforms.uMist.value = 0.0;
    wallUniforms.uSunColor.value.copy(atmo.sunColor);

    // God rays
    const rayAlpha = (0.04 + atmo.dayFactor * 0.16) * (1 - weatherState.weatherDim * 0.55);
    for (const r of godRays) {
      r.uTime.value = elapsed;
      r.uOpacity.value = rayAlpha;
      r.uColor.value.set('#8ef2ff').lerp(atmo.sunColor, 0.45).lerp(new THREE.Color('#4278b8'), atmo.nightWeight * 0.7);
    }

    // Winter floating sea-ice floes
    const winterVis = THREE.MathUtils.smoothstep(atmo.weights.winter, 0.18, 0.78);
    iceFloesGroup.visible = winterVis > 0.02;
    if (iceFloesGroup.visible) {
      for (const floe of iceFloes) {
        floe.mesh.scale.setScalar(winterVis);
        floe.mesh.position.y = OCEAN_WATER_Y + 0.015 + Math.sin(elapsed * 1.4 + floe.phase) * 0.022;
        floe.mesh.rotation.z = Math.sin(elapsed * 1.1 + floe.phase) * 0.04;
      }
    }

    // Anemone & Clam subtle glow at night
    for (const am of anemoneMats) {
      am.emissiveIntensity = 0.16 + nightBio * 0.72;
    }
    upperShellPivot.rotation.x = -0.18 - Math.sin(elapsed * 0.65) * 0.12;
    clamMantleMat.emissiveIntensity = 0.35 + nightBio * 0.85;
    chestGlowLight.intensity = 0.32 + nightBio * 0.85 + Math.sin(elapsed * 2.5) * 0.08;

    // Food pellets sinking
    for (let i = foodPellets.length - 1; i >= 0; i--) {
      const fp = foodPellets[i];
      fp.life -= dt;
      fp.mesh.position.y = Math.max(getSeabedHeight(fp.mesh.position.x, fp.mesh.position.z) + 0.06, fp.mesh.position.y + fp.vy * dt);
      fp.mesh.position.x += swayUniforms.uCurrent.value.x * dt * 0.18;
      if (fp.eaten || fp.life <= 0) {
        faunaGroup.remove(fp.mesh);
        foodPellets.splice(i, 1);
      }
    }

    // Animate Clownfish around anemones
    for (const cf of clownFish) {
      cf.dartBoost = Math.max(0, cf.dartBoost - dt * 0.8);
      cf.phase += dt * cf.speed * (1 + cf.dartBoost * 1.8);
      const nx = cf.home.x + Math.cos(cf.phase) * cf.radius;
      const nz = cf.home.z + Math.sin(cf.phase * 1.5) * cf.radius * 0.85;
      const ny = cf.home.y + 0.22 + Math.sin(cf.phase * 2.0) * 0.09 + cf.dartBoost * 0.14;
      tmpLook.set(nx, ny, nz);
      cf.mesh.lookAt(tmpLook);
      cf.mesh.position.lerp(tmpLook, Math.min(1, dt * 6));
      cf.tail.rotation.y = Math.sin(elapsed * 14 + cf.phase) * 0.38;
    }

    // Animate Schooling Reef Fish (follow flocks or rush to food pellets!)
    const f0Center = new THREE.Vector3(
      Math.cos(elapsed * 0.38) * 1.55 + swayUniforms.uCurrent.value.x * 0.35,
      2.35 + Math.sin(elapsed * 0.72) * 0.28,
      Math.sin(elapsed * 0.44) * 1.15 + swayUniforms.uCurrent.value.y * 0.35
    );
    const f1Center = new THREE.Vector3(
      -Math.cos(elapsed * 0.32 + 1.2) * 1.45 + swayUniforms.uCurrent.value.x * 0.35,
      1.85 + Math.cos(elapsed * 0.65) * 0.25,
      Math.sin(elapsed * 0.52 + 0.7) * 1.08 + swayUniforms.uCurrent.value.y * 0.35
    );

    for (const sf of schoolFish) {
      let targetFood = null;
      if (foodPellets.length > 0) {
        let bestDist = 99;
        for (const fp of foodPellets) {
          const d = sf.pos.distanceTo(fp.mesh.position);
          if (d < bestDist) {
            bestDist = d;
            targetFood = fp;
          }
        }
        if (targetFood && bestDist < 0.12) {
          targetFood.eaten = true;
        }
      }

      if (targetFood) {
        tmpTarget.copy(targetFood.mesh.position);
      } else {
        tmpTarget.copy(sf.flock === 0 ? f0Center : f1Center).add(sf.offset);
      }
      tmpDir.subVectors(tmpTarget, sf.pos);
      const dist = tmpDir.length();
      if (dist > 0.001) {
        tmpDir.divideScalar(dist);
        const speed = targetFood ? 1.45 : 0.75;
        sf.vel.lerp(tmpDir.multiplyScalar(speed), Math.min(1, dt * 3.2));
      }
      sf.pos.addScaledVector(sf.vel, dt);
      sf.pos.x = THREE.MathUtils.clamp(sf.pos.x, -3.1, 3.1);
      sf.pos.z = THREE.MathUtils.clamp(sf.pos.z, -2.25, 2.25);
      const minFloor = getSeabedHeight(sf.pos.x, sf.pos.z) + 0.18;
      sf.pos.y = THREE.MathUtils.clamp(sf.pos.y, minFloor, OCEAN_WATER_Y - 0.22);

      sf.mesh.position.copy(sf.pos);
      tmpLook.copy(sf.pos).add(sf.vel);
      sf.mesh.lookAt(tmpLook);
      sf.tail.rotation.y = Math.sin(elapsed * (targetFood ? 18 : 11) + sf.phase) * 0.36;
    }

    // Animate Sea Turtle along reef arch spline
    turtleT = (turtleT + dt * 0.042) % 1;
    const tPos = turtleCurve.getPointAt(turtleT);
    const tNext = turtleCurve.getPointAt((turtleT + 0.01) % 1);
    turtleGroup.position.copy(tPos);
    turtleGroup.lookAt(tNext);
    const flap = Math.sin(elapsed * 2.6);
    flipperL.rotation.z = flap * 0.42;
    flipperR.rotation.z = -flap * 0.42;
    flipperL.rotation.y = Math.cos(elapsed * 2.6) * 0.22;
    flipperR.rotation.y = -Math.cos(elapsed * 2.6) * 0.22;

    // Animate Manta Ray gliding smoothly
    mantaUniforms.uTime.value = elapsed;
    mantaT = (mantaT + dt * 0.036) % 1;
    const mPos = mantaCurve.getPointAt(mantaT);
    const mNext = mantaCurve.getPointAt((mantaT + 0.01) % 1);
    mantaGroup.position.copy(mPos);
    mantaGroup.lookAt(mNext);

    // Animate Bioluminescent Jellyfish
    for (const jf of jellyList) {
      jf.pulseBoost = Math.max(0, jf.pulseBoost - dt * 0.9);
      const pulse = Math.sin(elapsed * 2.2 + jf.phase);
      jf.group.position.set(
        jf.basePos.x + Math.sin(elapsed * 0.42 + jf.phase) * 0.16 + swayUniforms.uCurrent.value.x * 0.22,
        jf.basePos.y + Math.sin(elapsed * 0.85 + jf.phase) * 0.14 + pulse * 0.03,
        jf.basePos.z + Math.cos(elapsed * 0.38 + jf.phase) * 0.14 + swayUniforms.uCurrent.value.y * 0.22
      );
      const sq = 1.0 + pulse * 0.11;
      jf.bell.scale.set(sq, 1.0 - pulse * 0.10, sq);
      jf.mat.emissiveIntensity = 0.35 + nightBio * 1.45 + jf.pulseBoost * 2.2;
      jf.tentacles.forEach((tm, idx) => {
        tm.rotation.z = Math.sin(elapsed * 2.6 + jf.phase + idx) * 0.14 + swayUniforms.uCurrent.value.x * 0.22;
      });
    }

    // Animate Seahorses & Reef Crabs
    for (const sh of seahorseList) {
      sh.mesh.position.y = sh.by + Math.sin(elapsed * 1.4 + sh.phase) * 0.08;
      sh.mesh.rotation.y = Math.sin(elapsed * 0.6 + sh.phase) * 0.55;
    }
    for (const cb of crabList) {
      const cx = cb.cx + Math.sin(elapsed * cb.speed + cb.phase) * cb.range;
      const cz = cb.cz + Math.cos(elapsed * cb.speed * 0.5 + cb.phase) * 0.12;
      cb.mesh.position.set(cx, getSeabedHeight(cx, cz) + 0.025, cz);
      cb.mesh.rotation.z = Math.sin(elapsed * 9 + cb.phase) * 0.08;
    }

    // Animate Reef Octopus & startled ink cloud
    octoStartle = Math.max(0, octoStartle - dt * 0.85);
    const octoLift = Math.sin(octoStartle * Math.PI) * 0.34 + Math.sin(elapsed * 1.8) * 0.035;
    octoGroup.position.set(
      octoBaseX + Math.sin(elapsed * 0.45) * 0.14,
      octoBaseY + octoLift,
      octoBaseZ + Math.cos(elapsed * 0.38) * 0.12
    );
    octoGroup.rotation.y = Math.sin(elapsed * 0.5) * 0.45 + octoStartle * 1.2;
    octoHead.scale.set(0.95 + Math.sin(elapsed * 3.2) * 0.06, 1.18 - Math.sin(elapsed * 3.2) * 0.07, 1.05);
    octoMat.emissiveIntensity = 0.14 + nightBio * 0.55 + octoStartle * 0.65;
    octoArms.forEach((arm, idx) => {
      arm.rotation.x = Math.sin(elapsed * 3.6 + idx * 0.9) * (0.12 + octoStartle * 0.25);
      arm.rotation.z = Math.cos(elapsed * 3.1 + idx * 0.7) * (0.12 + octoStartle * 0.25);
    });
    for (const puff of inkPuffs) {
      if (puff.age >= 2.6) {
        puff.sprite.visible = false;
        continue;
      }
      puff.age += dt;
      const t = puff.age / 2.6;
      puff.sprite.position.x += (puff.vx + swayUniforms.uCurrent.value.x * 0.35) * dt;
      puff.sprite.position.y += puff.vy * dt * (1 - t * 0.5);
      puff.sprite.position.z += (puff.vz + swayUniforms.uCurrent.value.y * 0.35) * dt;
      const sc = 0.18 + t * 0.72;
      puff.sprite.scale.set(sc, sc, 1);
      puff.sprite.material.opacity = Math.sin(t * Math.PI) * 0.68;
    }

    // Rising Bubbles
    const bArr = bubbleGeo.attributes.position.array;
    for (let i = 0; i < BUBBLE_COUNT; i++) {
      const b = bubbleData[i];
      if (b.burst) {
        b.y += b.vy * dt;
        b.vy += 0.95 * dt; // buoyancy turns downward splashes back upward!
        b.x += swayUniforms.uCurrent.value.x * dt * 0.35;
        if (b.y >= OCEAN_WATER_Y - 0.05) {
          b.burst = false;
          b.x = b.bx;
          b.z = b.bz;
          b.y = getSeabedHeight(b.bx, b.bz) + 0.08;
        }
      } else {
        b.y += b.speed * dt;
        b.x += (Math.sin(elapsed * 2.4 + b.wobble) * 0.06 + swayUniforms.uCurrent.value.x * 0.25) * dt;
        b.z += (Math.cos(elapsed * 2.0 + b.wobble) * 0.05 + swayUniforms.uCurrent.value.y * 0.25) * dt;
        if (b.y >= OCEAN_WATER_Y - 0.05) {
          b.x = b.bx + (Math.random() - 0.5) * 0.25;
          b.z = b.bz + (Math.random() - 0.5) * 0.25;
          b.y = getSeabedHeight(b.x, b.z) + 0.06;
        }
      }
      bArr[i * 3] = b.x;
      bArr[i * 3 + 1] = b.y;
      bArr[i * 3 + 2] = b.z;
    }
    bubbleGeo.attributes.position.needsUpdate = true;

    // Nighttime Blue Tears sparks OR Spring Coral Spawn pearls
    const springSpawn = atmo.weights.spring;
    const moteVis = Math.max(nightBio * 0.95, springSpawn * 0.65);
    motePoints.visible = moteVis > 0.04;
    if (motePoints.visible) {
      moteMat.opacity = moteVis * 0.82;
      if (nightBio > springSpawn * 0.8) {
        moteMat.color.set('#3cf0ff');
      } else {
        moteMat.color.set('#ffb8c8');
      }
      const mArr = moteGeo.attributes.position.array;
      for (let i = 0; i < MOTE_COUNT; i++) {
        const md = moteData[i];
        md.y += md.speed * dt;
        md.x += (Math.sin(elapsed + md.phase) * 0.08 + swayUniforms.uCurrent.value.x * 0.18) * dt;
        if (md.y > OCEAN_WATER_Y - 0.08) md.y = 1.05;
        if (md.x > 3.2) md.x = -3.2;
        if (md.x < -3.2) md.x = 3.2;
        mArr[i * 3] = md.x;
        mArr[i * 3 + 1] = md.y;
        mArr[i * 3 + 2] = md.z;
      }
      moteGeo.attributes.position.needsUpdate = true;
    }

    return {
      seasonChanged: false,
      cabinLightsOn: nightBio > 0.4,
    };
  }

  function dispose() {
    domElement.removeEventListener('pointerdown', onPointerDown);
    domElement.removeEventListener('pointermove', onPointerMove);
    domElement.removeEventListener('pointerup', onPointerUp);
    controls.enabled = true;
    for (const tex of ownedTextures) tex.dispose();
    const isShared = assets.isSharedResource || ((r) => r === assets.rockGeometry);
    group.traverse((obj) => {
      if (obj.geometry && !isShared(obj.geometry)) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m && m.dispose && !isShared(m)) m.dispose();
        }
      }
    });
  }

  return {
    id: 'ocean',
    group,
    cameraPresets: OCEAN_CAMERA_PRESETS,
    meta: {
      biomeId: 'ocean',
      cameraPresets: Object.entries(OCEAN_CAMERA_PRESETS).map(([key, v]) => ({ key, label: v.label })),
      weatherLabels: {
        clear: '澄澈晴海',
        rain: '海面阵雨',
        storm: '热带风暴',
        special: '荧光海潮',
        winterRain: '海面阵雨',
        winterStorm: '极寒风暴',
        winterSpecial: '蓝眼泪潮',
      },
      swirlLabel: '༄ 搅动洋流',
      brushLabel: '༄ 拨动洋流',
      toolsHint: '单击海面起浪 · 双击投喂鱼群 · 点章鱼拟态吐墨 · 点宝箱冒气泡 · 点水母荧光脉冲',
      seasonNames: {
        spring: '春 · 珊瑚产卵微光',
        summer: '夏 · 澄澈热带礁',
        autumn: '秋 · 金潮暖流',
        winter: '冬 · 极寒蓝海与浮冰',
      },
      weatherNames: {
        clear: '澄澈晴海',
        rain: '海面阵雨',
        storm: '热带风暴',
        special: '荧光海潮 · 蓝眼泪',
      },
    },
    updateWeather,
    update,
    renderPrePass: () => {},
    setQuality: () => {},
    resize: () => {},
    setWeather: (w) => {
      currentWeather = w;
    },
    triggerWindSwirl: () => {
      swirlEnergy = 1.0;
      currentTarget.set((Math.random() > 0.5 ? 1 : -1) * 1.15, (Math.random() - 0.5) * 0.65);
      addRipple((Math.random() - 0.5) * 2.0, (Math.random() - 0.5) * 1.4, 1.15);
      burstBubblesAt(0, 1.5, 0, 22, false);
    },
    setWindBrushMode: (on) => {
      windBrushMode = Boolean(on);
      if (!windBrushMode && isBrushing) {
        isBrushing = false;
        controls.enabled = true;
      }
    },
    isWindBrushMode: () => windBrushMode,
    clearManualLightOverride: () => {},
    feedFish: (x = 0.0, z = 0.25) => spawnFoodAt(x, z, 7),
    dispose,
  };
}
