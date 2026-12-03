import * as THREE from 'three';
import {
  TANK_WIDTH,
  TANK_DEPTH,
  TANK_HALF_W,
  TANK_HALF_D,
  PLINTH_TOP_Y,
} from '../scene/terrariumTank.js';

export const OASIS_WATER_Y = 0.98;
const MAX_RIPPLES = 8;

export const DESERT_CAMERA_PRESETS = {
  overview: {
    label: '全景 · 红岩绿洲',
    pos: new THREE.Vector3(-4.25, 4.85, 8.85),
    target: new THREE.Vector3(0.05, 1.55, 0.12),
  },
  oasis: {
    label: '特写 · 月牙泉营地',
    pos: new THREE.Vector3(2.95, 2.55, 4.15),
    target: new THREE.Vector3(0.75, 1.15, 0.95),
  },
  arch: {
    label: '特写 · 红砂岩拱门',
    pos: new THREE.Vector3(0.45, 2.75, 3.65),
    target: new THREE.Vector3(-1.45, 1.92, -1.05),
  },
  caravan: {
    label: '特写 · 沙丘驼队',
    pos: new THREE.Vector3(-3.35, 2.65, 3.85),
    target: new THREE.Vector3(-0.75, 1.38, 0.25),
  },
};

function hash2(x, z) {
  const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function gaussian(dx, dz, sx, sz) {
  return Math.exp(-(dx * dx) / (2 * sx * sx) - (dz * dz) / (2 * sz * sz));
}

// Signed crescent depression centered around (1.18, 0.85)
function crescentOasisDepth(x, z) {
  const dOuter = Math.hypot((x - 1.18) * 1.08, (z - 0.85) * 1.28);
  const dInner = Math.hypot((x - 0.84) * 1.18, (z - 0.62) * 1.38);
  const outerPool = THREE.MathUtils.smoothstep(0.92, 0.16, dOuter);
  const innerHorn = THREE.MathUtils.smoothstep(0.62, 0.14, dInner);
  return Math.max(0, outerPool - innerHorn * 0.72);
}

export function getDesertHeight(x, z) {
  let h = 1.24;
  // Sweeping S-curved wind-carved sand dune ridges
  const dune1 = Math.sin(x * 0.95 + Math.sin(z * 0.85) * 0.8) * 0.20;
  const dune2 = Math.cos(z * 1.15 - x * 0.45) * 0.13;
  // Sharp wind-sculpted dune crest highlight
  const ridge = (1.0 - Math.abs(Math.sin(x * 0.82 - z * 0.52 + 0.5))) * 0.22;
  h += dune1 + dune2 + ridge;

  // Back-left elevated red sandstone canyon plateau
  h += gaussian(x + 2.05, z + 1.45, 1.45, 1.05) * 0.96;
  // Back-right tall golden mega-dune
  h += gaussian(x - 2.15, z + 1.55, 1.45, 1.15) * 0.80;
  // Front-left rolling camel caravan dune
  h += gaussian(x + 2.15, z - 1.15, 1.25, 0.95) * 0.24;

  // Keep dunes cleanly above OASIS_WATER_Y outside the crescent basin
  h = Math.max(h, OASIS_WATER_Y + 0.15);

  // Carve the crescent moon oasis spring basin cleanly below OASIS_WATER_Y
  const oasis = crescentOasisDepth(x, z);
  if (oasis > 0.01) {
    h = THREE.MathUtils.lerp(h, 0.70, Math.min(1, oasis * 1.55));
  }
  // Gentle flat camp terrace beside the oasis for the nomad tent & campfire
  const campFlat = gaussian(x + 0.22, z - 1.38, 0.72, 0.55);
  h = THREE.MathUtils.lerp(h, 1.20, campFlat * 0.78);

  return THREE.MathUtils.clamp(h, 0.66, 2.52);
}

function createWindRippleNormalTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;
      // Silky asymmetric aeolian sand ripples
      const phase = u * 18.0 + Math.sin(v * 3.0) * 1.6 + Math.cos(u * 4.0 + v * 2.0) * 0.7;
      const slopeX = Math.cos(phase) * 0.45 + Math.cos(phase * 2.0) * 0.16;
      const slopeY = Math.sin(v * 3.0) * 0.12 + (hash2(x * 0.5, y * 0.5) - 0.5) * 0.08;
      const nx = -slopeX;
      const ny = -slopeY;
      const nz = 1.0;
      const inv = 1 / Math.hypot(nx, ny, nz);
      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      img.data[idx + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      img.data[idx + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 6);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createRedRockStrataTexture() {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const bands = [
    '#9a3f24',
    '#bd5832',
    '#d97b42',
    '#873520',
    '#c76335',
    '#e29456',
    '#a64628',
    '#7c301c',
  ];
  for (let y = 0; y < h; y++) {
    const t = (y / h) * bands.length;
    const i0 = Math.floor(t) % bands.length;
    const wave = Math.sin(y * 0.09) * 14;
    ctx.fillStyle = bands[i0];
    ctx.fillRect(0, y, w, 2);
    if (y % 7 === 0) {
      ctx.fillStyle = `rgba(48, 18, 10, ${0.14 + Math.abs(Math.sin(y * 0.13)) * 0.16})`;
      ctx.fillRect(0, y + wave * 0.05, w, 2);
    }
  }
  for (let i = 0; i < 1600; i++) {
    const sx = hash2(i, 1.7) * w;
    const sy = hash2(i, 2.9) * h;
    ctx.fillStyle = `rgba(255, 215, 170, ${0.05 + hash2(i, 4.1) * 0.10})`;
    ctx.fillRect(sx, sy, 4 + hash2(i, 5.2) * 14, 1.5);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createDesertCutawayTextures() {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const eCanvas = document.createElement('canvas');
  eCanvas.width = w;
  eCanvas.height = h;
  const eCtx = eCanvas.getContext('2d');
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  // 1. Fine golden desert sand (0% - 28%)
  const g1 = ctx.createLinearGradient(0, 0, 0, h * 0.29);
  g1.addColorStop(0, '#e8be76');
  g1.addColorStop(1, '#cf944e');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, w, h * 0.29);

  // 2. Banded terracotta red sandstone (28% - 58%)
  const g2 = ctx.createLinearGradient(0, h * 0.27, 0, h * 0.59);
  g2.addColorStop(0, '#a84f2c');
  g2.addColorStop(0.5, '#8c3b20');
  g2.addColorStop(1, '#6c2c1a');
  ctx.fillStyle = g2;
  ctx.fillRect(0, h * 0.27, w, h * 0.32);

  // Sedimentary stripes inside red sandstone
  for (let i = 0; i < 16; i++) {
    const sy = h * (0.29 + (i / 16) * 0.28);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(232, 138, 76, 0.22)' : 'rgba(54, 18, 10, 0.26)';
    ctx.fillRect(0, sy, w, 4);
  }

  // 3. Underground Aquifer Water Vein (58% - 74%) — luminous cyan-teal seam!
  const g3 = ctx.createLinearGradient(0, h * 0.57, 0, h * 0.75);
  g3.addColorStop(0, '#1e4a58');
  g3.addColorStop(0.45, '#2fa8bd');
  g3.addColorStop(0.7, '#1d7588');
  g3.addColorStop(1, '#1a3642');
  ctx.fillStyle = g3;
  ctx.fillRect(0, h * 0.57, w, h * 0.18);

  // Emissive map for the glowing aquifer vein (so you see where the oasis water comes from!)
  const eg = eCtx.createLinearGradient(0, h * 0.58, 0, h * 0.74);
  eg.addColorStop(0, '#000000');
  eg.addColorStop(0.42, '#2cd8ec');
  eg.addColorStop(0.65, '#1998b0');
  eg.addColorStop(1, '#000000');
  eCtx.fillStyle = eg;
  eCtx.fillRect(0, h * 0.58, w, h * 0.16);

  // Porous wet gravel pockets inside aquifer
  for (let i = 0; i < 240; i++) {
    const ax = hash2(i, 1.4) * w;
    const ay = h * (0.60 + hash2(i, 2.8) * 0.12);
    const r = 3 + hash2(i, 3.6) * 9;
    ctx.fillStyle = 'rgba(130, 240, 250, 0.25)';
    ctx.beginPath();
    ctx.ellipse(ax, ay, r * 1.4, r * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Deep impermeable desert shale bedrock (74% - 100%)
  const g4 = ctx.createLinearGradient(0, h * 0.73, 0, h);
  g4.addColorStop(0, '#362a26');
  g4.addColorStop(1, '#181314');
  ctx.fillStyle = g4;
  ctx.fillRect(0, h * 0.73, w, h * 0.27);

  // Subtle wavy stratum boundaries
  ctx.fillStyle = 'rgba(28, 16, 10, 0.35)';
  for (let x = 0; x < w; x += 6) {
    const wv = Math.sin(x * 0.014) * 6 + Math.cos(x * 0.032) * 3;
    ctx.fillRect(x, h * 0.28 + wv, 7, 4);
    ctx.fillRect(x, h * 0.58 - wv * 0.7, 7, 4);
    ctx.fillRect(x, h * 0.74 + wv * 0.6, 7, 5);
  }

  // Fine mineral sand grit
  for (let i = 0; i < 2200; i++) {
    const sx = hash2(i, 7.1) * w;
    const sy = hash2(i, 8.3) * h;
    ctx.fillStyle = `rgba(255, 224, 175, ${0.06 + hash2(i, 9.2) * 0.16})`;
    ctx.fillRect(sx, sy, 2, 2);
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const emissiveMap = new THREE.CanvasTexture(eCanvas);
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.ClampToEdgeWrapping;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 8;

  return { map, emissiveMap };
}

const OASIS_WATER_VERTEX = `
  attribute float aDepth;
  uniform float uTime;
  uniform vec4 uRipples[${MAX_RIPPLES}];
  varying vec2 vUv;
  varying float vDepth;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vDepth = aDepth;
    vec3 pos = position;
    float w = sin(pos.x * 7.0 + uTime * 2.1) * 0.004 + cos(pos.z * 8.2 - uTime * 1.7) * 0.003;
    for (int i = 0; i < ${MAX_RIPPLES}; i++) {
      vec4 rp = uRipples[i];
      float age = uTime - rp.z;
      if (age >= 0.0 && age < 3.6 && rp.w > 0.0) {
        float d = length(pos.xz - rp.xy);
        float front = age * 1.15;
        float ring = exp(-pow((d - front) * 4.5, 2.0)) * sin((d - front) * 26.0);
        w += ring * exp(-age * 0.85) * rp.w * 0.012;
      }
    }
    pos.y += w * smoothstep(0.0, 0.08, aDepth);
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const OASIS_WATER_FRAGMENT = `
  uniform float uTime;
  uniform float uDayFactor;
  uniform float uFreeze;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uSkyColor;
  uniform sampler2D uNormalMap;

  varying vec2 vUv;
  varying float vDepth;
  varying vec3 vWorldPos;

  void main() {
    float edgeMask = smoothstep(0.002, 0.055, vDepth);
    if (edgeMask < 0.01) discard;

    vec2 uv1 = vWorldPos.xz * 0.55 + vec2(uTime * 0.03, uTime * 0.02);
    vec2 uv2 = vWorldPos.xz * 0.78 - vec2(uTime * 0.025, -uTime * 0.03);
    vec3 n1 = texture2D(uNormalMap, uv1).xyz * 2.0 - 1.0;
    vec3 n2 = texture2D(uNormalMap, uv2).xyz * 2.0 - 1.0;
    vec3 N = normalize(vec3((n1.x + n2.x) * 0.22, 1.0, (n1.y + n2.y) * 0.22));

    vec3 V = normalize(cameraPosition - vWorldPos);
    float fres = 0.10 + 0.65 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.4);

    vec3 shallowCol = mix(vec3(0.05, 0.24, 0.28), vec3(0.16, 0.82, 0.76), uDayFactor);
    vec3 deepCol = mix(vec3(0.02, 0.12, 0.20), vec3(0.06, 0.54, 0.62), uDayFactor);
    vec3 springCol = mix(shallowCol, deepCol, smoothstep(0.03, 0.26, vDepth));
    vec3 iceCol = vec3(0.75, 0.89, 0.96) * mix(0.3, 1.0, uDayFactor);
    vec3 base = mix(springCol, iceCol, uFreeze * 0.68);

    vec3 H = normalize(normalize(uSunDir) + V);
    float spec = pow(max(dot(N, H), 0.0), 96.0) * (0.2 + 1.2 * uDayFactor);

    vec3 col = mix(base, uSkyColor, fres * 0.52) + uSunColor * spec;
    gl_FragColor = vec4(col, edgeMask * 0.88);
  }
`;

export function createDesertWorld({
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
  group.name = 'DesertWorld';

  const ownedTextures = [];
  const clickableObjects = [];

  const windUniforms = {
    uTime: { value: 0 },
    uWind: { value: new THREE.Vector2(0.22, 0.05) },
  };
  const seasonTerrainUniforms = {
    uSnow: { value: 0 },
    uAutumn: { value: 0 },
    uSpring: { value: 0 },
  };

  // =========================================================================
  // 1. SILKY WIND-RIPPLED SAND DUNES & AQUIFER CUTAWAY
  // =========================================================================
  const innerW = TANK_WIDTH - 0.04;
  const innerD = TANK_DEPTH - 0.04;
  const segX = 80;
  const segZ = 64;

  const duneGeo = new THREE.PlaneGeometry(innerW, innerD, segX, segZ);
  duneGeo.rotateX(-Math.PI / 2);
  const dPos = duneGeo.attributes.position;
  const dCol = new Float32Array(dPos.count * 3);

  const cGoldSand = new THREE.Color('#eab76b');
  const cWarmOchre = new THREE.Color('#d28945');
  const cOasisBank = new THREE.Color('#6a8e4a');
  const cWetSand = new THREE.Color('#9e7444');
  const cRedBase = new THREE.Color('#b45432');
  const cTmp = new THREE.Color();

  for (let i = 0; i < dPos.count; i++) {
    const x = dPos.getX(i);
    const z = dPos.getZ(i);
    const y = getDesertHeight(x, z);
    dPos.setY(i, y);

    const oasis = crescentOasisDepth(x, z);
    const canyonBlend = gaussian(x + 2.05, z + 1.45, 1.45, 1.05);
    cTmp.copy(cGoldSand).lerp(cWarmOchre, THREE.MathUtils.clamp((y - 1.0) * 0.55, 0, 0.72));
    cTmp.lerp(cRedBase, THREE.MathUtils.clamp(canyonBlend * 0.95, 0, 0.85));
    if (oasis > 0.02) {
      const bankRing = Math.sin(THREE.MathUtils.clamp(oasis * 2.2, 0, 1) * Math.PI);
      cTmp.lerp(cOasisBank, bankRing * 0.78);
      cTmp.lerp(cWetSand, THREE.MathUtils.smoothstep(oasis, 0.35, 0.85) * 0.7);
    }
    const grain = 0.94 + hash2(x * 8.1, z * 8.1) * 0.12;
    cTmp.multiplyScalar(grain);
    dCol[i * 3] = cTmp.r;
    dCol[i * 3 + 1] = cTmp.g;
    dCol[i * 3 + 2] = cTmp.b;
  }
  duneGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 3));
  duneGeo.computeVertexNormals();

  const rippleNormalTex = createWindRippleNormalTexture();
  ownedTextures.push(rippleNormalTex);

  const duneMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    normalMap: rippleNormalTex,
    normalScale: new THREE.Vector2(0.36, 0.36),
    roughness: 0.84,
    metalness: 0.04,
  });
  duneMat.onBeforeCompile = (shader) => {
    shader.uniforms.uDesertSnow = seasonTerrainUniforms.uSnow;
    shader.uniforms.uDesertAutumn = seasonTerrainUniforms.uAutumn;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vDesWPos;\nvarying vec3 vDesWNorm;`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vDesWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vDesWNorm = normalize(mat3(modelMatrix) * objectNormal);`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uDesertSnow;
        uniform float uDesertAutumn;
        varying vec3 vDesWPos;
        varying vec3 vDesWNorm;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.08, 0.93, 0.82), uDesertAutumn * 0.55);
        float snowMask = smoothstep(0.52, 0.88, vDesWNorm.y) * smoothstep(1.06, 1.48, vDesWPos.y) * uDesertSnow;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.95, 0.99), snowMask * 0.86);`
      );
  };

  const duneMesh = new THREE.Mesh(duneGeo, duneMat);
  duneMesh.receiveShadow = true;
  duneMesh.name = 'DesertDunes';
  group.add(duneMesh);

  // 4-Layer Cutaway Skirts with Glowing Cyan Underground Aquifer Vein
  const desertCutaway = createDesertCutawayTextures();
  ownedTextures.push(desertCutaway.map, desertCutaway.emissiveMap);
  const cutawayMat = new THREE.MeshStandardMaterial({
    map: desertCutaway.map,
    emissiveMap: desertCutaway.emissiveMap,
    emissive: new THREE.Color('#32e4f8'),
    emissiveIntensity: 0.85,
    normalMap: assets.cutawayStrataNormalMap,
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughness: 0.86,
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
      const topY = getDesertHeight(x, z);
      verts.push(x, topY, z, x, PLINTH_TOP_Y, z);
      uvs.push(t * 1.3, 1, t * 1.3, 0);
    }
    for (let i = 0; i < steps; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      if (flipWinding) indices.push(a, c, b, b, c, d);
      else indices.push(a, b, c, b, d, c);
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
  // 2. RED SANDSTONE CANYON MESA, ARCH & HOODOOS
  // =========================================================================
  const strataTex = createRedRockStrataTexture();
  ownedTextures.push(strataTex);
  const redRockMat = new THREE.MeshStandardMaterial({
    map: strataTex,
    normalMap: assets.pbr.cliffSide.normalMap,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughness: 0.88,
    metalness: 0.03,
  });
  redRockMat.onBeforeCompile = (shader) => {
    shader.uniforms.uRockSnow = seasonTerrainUniforms.uSnow;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vRockWNorm;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvRockWNorm = normalize(mat3(modelMatrix) * objectNormal);`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uRockSnow;\nvarying vec3 vRockWNorm;`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float cap = smoothstep(0.62, 0.90, vRockWNorm.y) * uRockSnow;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.96, 1.0), cap * 0.85);`
      );
  };

  const canyonGroup = new THREE.Group();
  canyonGroup.name = 'RedRockCanyon';
  canyonGroup.userData.interactable = 'arch';

  // Iconic Natural Red Sandstone Arch (Monument Valley / Delicate Arch silhouette)
  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.45, getDesertHeight(-2.45, -1.15) - 0.15, -1.15),
    new THREE.Vector3(-2.22, 2.75, -1.28),
    new THREE.Vector3(-1.38, 3.16, -1.35),
    new THREE.Vector3(-0.55, 2.68, -1.25),
    new THREE.Vector3(-0.28, getDesertHeight(-0.28, -1.12) - 0.18, -1.12),
  ]);
  const archGeo = new THREE.TubeGeometry(archCurve, 30, 0.30, 9, false);
  const aPos = archGeo.attributes.position;
  for (let i = 0; i < aPos.count; i++) {
    const vx = aPos.getX(i);
    const vy = aPos.getY(i);
    const vz = aPos.getZ(i);
    const strataStep = Math.sin(vy * 14.0) * 0.032 + Math.cos(vx * 5.2 + vz * 4.8) * 0.04;
    aPos.setXYZ(i, vx + strataStep, vy + strataStep * 0.35, vz + strataStep);
  }
  archGeo.computeVertexNormals();
  const archMesh = new THREE.Mesh(archGeo, redRockMat);
  archMesh.castShadow = true;
  archMesh.receiveShadow = true;
  canyonGroup.add(archMesh);

  // Terraced Red Mesa Buttes & Desert Hoodoos
  const mesaSpecs = [
    [-2.58, -1.82, 0.82, 1.38, 0.68, 7],
    [-1.78, -2.02, 0.72, 1.15, 0.56, 7],
    [-2.85, -0.52, 0.58, 0.88, 0.46, 6],
    [0.25, -1.85, 0.64, 0.92, 0.52, 7],
    [-0.78, -2.05, 0.52, 0.72, 0.44, 6],
  ];
  for (const [mx, mz, rBot, hVal, rTop, seg] of mesaSpecs) {
    const mGeo = new THREE.CylinderGeometry(rTop, rBot, hVal, seg, 4);
    const mp = mGeo.attributes.position;
    for (let i = 0; i < mp.count; i++) {
      const px = mp.getX(i);
      const py = mp.getY(i);
      const pz = mp.getZ(i);
      const step = 1.0 + Math.sin(py * 12.0) * 0.08 + Math.cos(px * 6.0 - pz * 5.0) * 0.06;
      mp.setXYZ(i, px * step, py, pz * step);
    }
    mGeo.computeVertexNormals();
    const mm = new THREE.Mesh(mGeo, redRockMat);
    mm.position.set(mx, getDesertHeight(mx, mz) + hVal * 0.38, mz);
    mm.castShadow = true;
    mm.receiveShadow = true;
    canyonGroup.add(mm);
  }

  // Scattered red sandstone boulders
  const rockSpecs = [
    [-1.95, 0.22, 0.38, 0.4],
    [-1.12, -0.45, 0.32, 1.8],
    [0.12, -0.62, 0.36, 0.9],
    [2.52, -0.58, 0.44, 2.2],
    [2.48, 1.65, 0.34, 1.2],
    [-2.65, 1.45, 0.42, 0.7],
    [0.62, 1.82, 0.24, 2.6],
  ];
  const rockInst = new THREE.InstancedMesh(assets.rockGeometry, redRockMat, rockSpecs.length);
  rockInst.castShadow = true;
  rockInst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < rockSpecs.length; i++) {
    const [rx, rz, sc, ry] = rockSpecs[i];
    dummy.position.set(rx, getDesertHeight(rx, rz) - sc * 0.25, rz);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(sc * 1.15, sc * 0.82, sc);
    dummy.updateMatrix();
    rockInst.setMatrixAt(i, dummy.matrix);
  }
  rockInst.instanceMatrix.needsUpdate = true;
  canyonGroup.add(rockInst);
  group.add(canyonGroup);
  clickableObjects.push(canyonGroup);

  // =========================================================================
  // 3. CRESCENT MOON OASIS SPRING (月牙泉)
  // =========================================================================
  const ripples = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0, 0, -99, 0));
  let rippleIdx = 0;
  let elapsed = 0;

  function addRipple(x, z, strength = 1.0) {
    ripples[rippleIdx].set(x, z, elapsed, strength);
    rippleIdx = (rippleIdx + 1) % MAX_RIPPLES;
  }

  const oasisUniforms = {
    uTime: { value: 0 },
    uDayFactor: { value: 1 },
    uFreeze: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.4) },
    uSunColor: { value: new THREE.Color('#fff1d2') },
    uSkyColor: { value: new THREE.Color('#89b8e8') },
    uNormalMap: { value: assets.waterNormal },
    uRipples: { value: ripples },
  };
  const oasisMat = new THREE.ShaderMaterial({
    vertexShader: OASIS_WATER_VERTEX,
    fragmentShader: OASIS_WATER_FRAGMENT,
    uniforms: oasisUniforms,
    transparent: true,
    depthWrite: false,
  });
  const oasisGeo = new THREE.PlaneGeometry(2.35, 2.05, 48, 42);
  oasisGeo.rotateX(-Math.PI / 2);
  oasisGeo.translate(1.18, OASIS_WATER_Y, 0.85);
  const oPos = oasisGeo.attributes.position;
  const oDepths = new Float32Array(oPos.count);
  for (let i = 0; i < oPos.count; i++) {
    oDepths[i] = OASIS_WATER_Y - getDesertHeight(oPos.getX(i), oPos.getZ(i));
  }
  oasisGeo.setAttribute('aDepth', new THREE.BufferAttribute(oDepths, 1));
  const oasisMesh = new THREE.Mesh(oasisGeo, oasisMat);
  oasisMesh.name = 'CrescentOasis';
  oasisMesh.renderOrder = 3;
  oasisMesh.userData.skipGTAO = true;
  oasisMesh.userData.interactable = 'oasis';
  group.add(oasisMesh);
  clickableObjects.push(oasisMesh);

  // =========================================================================
  // 4. DATE PALMS, GOLDEN POPULUS (胡杨), CACTI & SPRING WILDFLOWER SUPERBLOOM
  // =========================================================================
  const floraGroup = new THREE.Group();
  floraGroup.name = 'DesertFlora';

  const palmTrunkMat = new THREE.MeshStandardMaterial({
    map: assets.pbr.bark.map,
    normalMap: assets.pbr.bark.normalMap,
    color: '#8f6c48',
    roughness: 0.9,
  });
  const frondMat = new THREE.MeshStandardMaterial({
    color: '#468c3e',
    roughness: 0.62,
    side: THREE.DoubleSide,
  });
  frondMat.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = windUniforms.uTime;
    shader.uniforms.uWindVec = windUniforms.uWind;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float uWindTime;\nuniform vec2 uWindVec;`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float tip = clamp(position.z / 0.72, 0.0, 1.0);
        float t2 = tip * tip;
        transformed.x += (sin(uWindTime * 2.8 + position.z * 5.0) * 0.045 + uWindVec.x * 0.22) * t2;
        transformed.y += (cos(uWindTime * 2.4 + position.z * 4.0) * 0.035 - length(uWindVec) * 0.08) * t2;`
      );
  };

  // Sculpted curved arched palm frond geometry
  const frondShape = new THREE.Shape();
  frondShape.moveTo(0, 0);
  frondShape.quadraticCurveTo(0.11, 0.24, 0.07, 0.52);
  frondShape.lineTo(0, 0.74);
  frondShape.lineTo(-0.07, 0.52);
  frondShape.quadraticCurveTo(-0.11, 0.24, 0, 0);
  const frondGeo = new THREE.ShapeGeometry(frondShape, 8);
  frondGeo.rotateX(Math.PI / 2);
  const fPos = frondGeo.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const z = fPos.getZ(i);
    const x = fPos.getX(i);
    const droop = -z * z * 0.36 + z * 0.16;
    const vFold = -Math.abs(x) * 0.28;
    fPos.setY(i, droop + vFold);
  }
  frondGeo.computeVertexNormals();

  const dateMat = new THREE.MeshStandardMaterial({ color: '#d4822a', roughness: 0.48 });
  const palmSpecs = [
    [1.92, 0.12, 1.48, 0.22, 0.4],
    [2.24, 0.72, 1.18, 0.26, 1.8],
    [1.95, 1.56, 1.32, 0.20, 3.2],
    [0.52, 0.36, 1.24, 0.24, 4.9],
    [0.92, 1.66, 1.02, 0.18, 2.5],
    [1.32, -0.04, 1.12, 0.22, 0.9],
  ];

  for (const [px, pz, height, lean, rotY] of palmSpecs) {
    const pGroup = new THREE.Group();
    const baseY = getDesertHeight(px, pz) - 0.04;
    pGroup.position.set(px, baseY, pz);
    pGroup.rotation.y = rotY;

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(lean * 0.45, height * 0.48, 0),
      new THREE.Vector3(lean, height, 0),
    ]);
    const tGeo = new THREE.TubeGeometry(curve, 12, 0.046, 7, false);
    // Taper trunk upward
    const tp = tGeo.attributes.position;
    for (let i = 0; i < tp.count; i++) {
      const t = THREE.MathUtils.clamp(tp.getY(i) / height, 0, 1);
      const center = curve.getPointAt(t);
      const scale = THREE.MathUtils.lerp(1.25, 0.58, t);
      tp.setXYZ(
        i,
        center.x + (tp.getX(i) - center.x) * scale,
        tp.getY(i),
        center.z + (tp.getZ(i) - center.z) * scale
      );
    }
    tGeo.computeVertexNormals();
    const trunk = new THREE.Mesh(tGeo, palmTrunkMat);
    trunk.castShadow = true;
    pGroup.add(trunk);

    const crown = new THREE.Group();
    crown.position.set(lean, height, 0);
    for (let f = 0; f < 9; f++) {
      const fm = new THREE.Mesh(frondGeo, frondMat);
      fm.rotation.y = (f / 9) * Math.PI * 2;
      fm.rotation.x = (f % 2 === 0 ? -0.18 : 0.08);
      fm.scale.setScalar(0.82 + (f % 3) * 0.12);
      fm.castShadow = true;
      crown.add(fm);
    }
    // Hanging golden date clusters
    for (let d = 0; d < 3; d++) {
      const dm = new THREE.Mesh(new THREE.SphereGeometry(0.045, 7, 6), dateMat);
      const a = (d / 3) * Math.PI * 2;
      dm.position.set(Math.cos(a) * 0.07, -0.06, Math.sin(a) * 0.07);
      dm.scale.set(0.75, 1.35, 0.75);
      crown.add(dm);
    }
    pGroup.add(crown);
    floraGroup.add(pGroup);
  }

  // 2 Desert Populus Euphratica (胡杨) turning radiant golden-amber in Autumn
  const populusFoliageMat = new THREE.MeshStandardMaterial({
    color: '#6ca042',
    roughness: 0.72,
  });
  const populusSpots = [
    [0.32, 0.08, 0.92],
    [2.28, 1.25, 0.85],
  ];
  for (const [hx, hz, sc] of populusSpots) {
    const hg = new THREE.Group();
    hg.position.set(hx, getDesertHeight(hx, hz) - 0.03, hz);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.038 * sc, 0.068 * sc, 0.62 * sc, 7), palmTrunkMat);
    tr.position.y = 0.31 * sc;
    tr.rotation.z = 0.12;
    hg.add(tr);
    for (let c = 0; c < 5; c++) {
      const ang = (c / 5) * Math.PI * 2;
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24 * sc, 1), populusFoliageMat);
      puff.position.set(Math.cos(ang) * 0.16 * sc, (0.64 + (c % 2) * 0.12) * sc, Math.sin(ang) * 0.16 * sc);
      puff.scale.set(1.15, 0.78, 1.05);
      puff.castShadow = true;
      hg.add(puff);
    }
    floraGroup.add(hg);
  }

  // Clickable Saguaro & Barrel Cacti with Day Desert Flowers / Night 昙花一现!
  const cactusMat = new THREE.MeshStandardMaterial({ color: '#3f7f44', roughness: 0.76 });
  const cactiList = [];
  const cactusSpots = [
    [-1.45, 1.32, 0.72, true],
    [-2.42, 0.68, 0.62, true],
    [-0.95, -0.05, 0.56, true],
    [2.62, -1.18, 0.64, true],
    [-1.85, 1.82, 0.38, false], // Barrel cactus
    [0.05, 0.65, 0.34, false],
  ];

  cactusSpots.forEach(([cx, cz, h, isSaguaro], idx) => {
    const cg = new THREE.Group();
    cg.position.set(cx, getDesertHeight(cx, cz) - 0.02, cz);
    cg.rotation.y = idx * 1.3;
    cg.userData.interactable = 'cactus';
    cg.userData.cactusIndex = idx;

    let bloomY = h;
    if (isSaguaro) {
      const mainStem = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, h * 0.75, 6, 10), cactusMat);
      mainStem.position.y = h * 0.45;
      mainStem.castShadow = true;
      cg.add(mainStem);
      for (const side of [-1, 1]) {
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, h * 0.30, 5, 8), cactusMat);
        arm.position.set(side * 0.11, h * (side > 0 ? 0.52 : 0.42), 0);
        arm.rotation.z = side * -0.18;
        const elbow = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.11, 7), cactusMat);
        elbow.rotation.z = Math.PI / 2;
        elbow.position.set(side * 0.06, h * (side > 0 ? 0.38 : 0.28), 0);
        cg.add(arm, elbow);
      }
      bloomY = h * 0.88;
    } else {
      const barrel = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), cactusMat);
      barrel.scale.set(1.0, 0.85, 1.0);
      barrel.position.y = 0.10;
      barrel.castShadow = true;
      cg.add(barrel);
      bloomY = 0.22;
    }

    // Blossom crown (scales up dramatically when clicked or in Spring; turns luminous white 昙花 at night!)
    const flowerGroup = new THREE.Group();
    flowerGroup.position.set(0, bloomY, 0);
    const petalMat = new THREE.MeshStandardMaterial({
      color: '#ff5c7c',
      emissive: new THREE.Color('#ff5c7c'),
      emissiveIntensity: 0.2,
      roughness: 0.4,
      side: THREE.DoubleSide,
    });
    const petalGeo = new THREE.ConeGeometry(0.032, 0.085, 5);
    petalGeo.rotateX(Math.PI * 0.38);
    petalGeo.translate(0, 0.02, 0.035);
    for (let p = 0; p < 7; p++) {
      const pm = new THREE.Mesh(petalGeo, petalMat);
      pm.rotation.y = (p / 7) * Math.PI * 2;
      flowerGroup.add(pm);
    }
    const stamen = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 6, 6),
      new THREE.MeshBasicMaterial({ color: '#ffe570' })
    );
    stamen.position.y = 0.02;
    flowerGroup.add(stamen);
    flowerGroup.scale.setScalar(0.01);
    cg.add(flowerGroup);

    floraGroup.add(cg);
    clickableObjects.push(cg);
    cactiList.push({
      group: cg,
      flowerGroup,
      petalMat,
      bloomTimer: 0,
      isNightBloom: false,
    });
  });

  // Oasis Reeds & Grass Tufts ringing the Crescent Spring
  const REED_COUNT = 120;
  const reedGeo = new THREE.PlaneGeometry(0.042, 0.34, 1, 4);
  reedGeo.translate(0, 0.17, 0);
  const reedMat = new THREE.MeshStandardMaterial({ color: '#589444', side: THREE.DoubleSide, roughness: 0.72 });
  const reedInst = new THREE.InstancedMesh(reedGeo, reedMat, REED_COUNT);
  let rPlaced = 0;
  for (let attempt = 0; attempt < 900 && rPlaced < REED_COUNT; attempt++) {
    const rx = 0.0 + hash2(attempt, 1.3) * 2.45;
    const rz = -0.25 + hash2(attempt, 2.7) * 2.15;
    const od = crescentOasisDepth(rx, rz);
    if (od > 0.04 && od < 0.32) {
      dummy.position.set(rx, getDesertHeight(rx, rz) - 0.02, rz);
      dummy.rotation.set((hash2(attempt, 3) - 0.5) * 0.25, hash2(attempt, 4) * Math.PI * 2, (hash2(attempt, 5) - 0.5) * 0.25);
      dummy.scale.setScalar(0.7 + hash2(attempt, 6) * 0.7);
      dummy.updateMatrix();
      reedInst.setMatrixAt(rPlaced++, dummy.matrix);
    }
  }
  reedInst.count = rPlaced;
  reedInst.instanceMatrix.needsUpdate = true;
  floraGroup.add(reedInst);

  // Spring Desert Wildflower Superbloom (170 colorful instanced flowers!)
  const FLOWER_COUNT = 170;
  const wfGeo = new THREE.ConeGeometry(0.042, 0.03, 6);
  wfGeo.rotateX(Math.PI);
  wfGeo.translate(0, 0.032, 0);
  const wfMat = new THREE.MeshStandardMaterial({ roughness: 0.55 });
  const wildflowerInst = new THREE.InstancedMesh(wfGeo, wfMat, FLOWER_COUNT);
  const wfPalette = ['#ffca3a', '#ff7096', '#b87cff', '#ff8e42', '#fff0a8'];
  const wfData = [];
  const wfCol = new THREE.Color();
  for (let i = 0; i < FLOWER_COUNT; i++) {
    const wx = (hash2(i, 11.1) * 2 - 1) * 3.15;
    const wz = (hash2(i, 12.2) * 2 - 1) * 2.35;
    const wy = getDesertHeight(wx, wz);
    const valid = wy > OASIS_WATER_Y + 0.06 && crescentOasisDepth(wx, wz) < 0.36;
    wfData.push({ x: wx, y: wy, z: wz, valid, sc: 0.7 + hash2(i, 13.3) * 0.65 });
    wfCol.set(wfPalette[i % wfPalette.length]);
    wildflowerInst.setColorAt(i, wfCol);
    dummy.position.set(wx, wy, wz);
    dummy.scale.setScalar(valid ? 1 : 0.001);
    dummy.updateMatrix();
    wildflowerInst.setMatrixAt(i, dummy.matrix);
  }
  wildflowerInst.instanceMatrix.needsUpdate = true;
  if (wildflowerInst.instanceColor) wildflowerInst.instanceColor.needsUpdate = true;
  floraGroup.add(wildflowerInst);
  group.add(floraGroup);

  // =========================================================================
  // 5. NOMAD BEDOUIN TENT & INTERACTIVE CAMPFIRE
  // =========================================================================
  const campGroup = new THREE.Group();
  const tentX = -0.32;
  const tentZ = 1.42;
  const tentY = getDesertHeight(tentX, tentZ);
  campGroup.position.set(tentX, tentY, tentZ);
  campGroup.rotation.y = 0.52;
  campGroup.userData.interactable = 'camp';

  // Woven striped nomad tent canopy
  const tentCanvas = document.createElement('canvas');
  tentCanvas.width = 256;
  tentCanvas.height = 256;
  const tCtx = tentCanvas.getContext('2d');
  const stripes = ['#7e2422', '#e8d8be', '#2e2624', '#c9943c', '#7e2422', '#e8d8be'];
  for (let i = 0; i < stripes.length; i++) {
    tCtx.fillStyle = stripes[i];
    tCtx.fillRect(0, (i / stripes.length) * 256, 256, 256 / stripes.length + 1);
  }
  const tentTex = new THREE.CanvasTexture(tentCanvas);
  tentTex.colorSpace = THREE.SRGBColorSpace;
  ownedTextures.push(tentTex);

  const tentMat = new THREE.MeshStandardMaterial({
    map: tentTex,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });
  const tentGeo = new THREE.ConeGeometry(0.52, 0.44, 4, 1, true);
  tentGeo.rotateY(Math.PI / 4);
  const tentRoof = new THREE.Mesh(tentGeo, tentMat);
  tentRoof.position.y = 0.36;
  tentRoof.scale.set(1.22, 1.0, 0.95);
  tentRoof.castShadow = true;
  campGroup.add(tentRoof);

  // Wooden support poles & Persian carpet
  const poleMat = new THREE.MeshStandardMaterial({ color: '#5c3c22', roughness: 0.88 });
  for (const [px, pz] of [[-0.36, -0.28], [0.36, -0.28], [-0.36, 0.28], [0.36, 0.28]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.28, 6), poleMat);
    pole.position.set(px, 0.14, pz);
    campGroup.add(pole);
  }
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.015, 0.42),
    new THREE.MeshStandardMaterial({ color: '#9c2d28', roughness: 0.92 })
  );
  rug.position.set(0.08, 0.01, 0.12);
  campGroup.add(rug);

  // Hanging warm brass lantern
  const lanternMat = new THREE.MeshStandardMaterial({
    color: '#ffda85',
    emissive: new THREE.Color('#ff9d2e'),
    emissiveIntensity: 1.5,
    roughness: 0.25,
  });
  const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), lanternMat);
  lantern.position.set(0.28, 0.26, 0.26);
  campGroup.add(lantern);

  // Clay water amphorae next to tent
  const clayMat = new THREE.MeshStandardMaterial({ color: '#b5633c', roughness: 0.78 });
  for (const [ax, az, sc] of [[-0.44, 0.14, 1.0], [-0.36, 0.26, 0.78]]) {
    const jar = new THREE.Mesh(new THREE.SphereGeometry(0.055 * sc, 9, 8), clayMat);
    jar.scale.set(0.85, 1.35, 0.85);
    jar.position.set(ax, 0.065 * sc, az);
    campGroup.add(jar);
  }

  // Stone-ring Campfire right in front of the tent
  const fireGroup = new THREE.Group();
  fireGroup.position.set(0.56, 0.02, 0.12);
  fireGroup.userData.interactable = 'campfire';
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#6b5c50', roughness: 0.9 });
  for (let s = 0; s < 8; s++) {
    const a = (s / 8) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.036, 0), stoneMat);
    st.position.set(Math.cos(a) * 0.12, 0.02, Math.sin(a) * 0.12);
    fireGroup.add(st);
  }
  for (let l = 0; l < 3; l++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.18, 6), poleMat);
    log.rotation.set(0.3, (l / 3) * Math.PI, Math.PI / 2 - 0.25);
    log.position.y = 0.035;
    fireGroup.add(log);
  }

  const flameOuter = new THREE.Mesh(
    new THREE.ConeGeometry(0.068, 0.22, 8),
    new THREE.MeshBasicMaterial({ color: '#ff6a18', transparent: true, opacity: 0.88 })
  );
  flameOuter.position.y = 0.12;
  const flameInner = new THREE.Mesh(
    new THREE.ConeGeometry(0.038, 0.14, 7),
    new THREE.MeshBasicMaterial({ color: '#fff08a', transparent: true, opacity: 0.95 })
  );
  flameInner.position.y = 0.10;
  const fireLight = new THREE.PointLight('#ff9432', 2.2, 4.8, 1.5);
  fireLight.position.set(0, 0.32, 0);
  fireGroup.add(flameOuter, flameInner, fireLight);
  campGroup.add(fireGroup);

  group.add(campGroup);
  clickableObjects.push(campGroup, fireGroup);

  let manualFireOverride = null; // null = auto (lit at dusk/night), true = forced on, false = off
  let fireBurst = 0;

  // Rising glowing campfire embers
  const EMBER_COUNT = 36;
  const emberPos = new Float32Array(EMBER_COUNT * 3);
  const emberData = [];
  const fireWorldPos = new THREE.Vector3();
  campGroup.updateMatrixWorld(true);
  fireGroup.getWorldPosition(fireWorldPos);
  for (let i = 0; i < EMBER_COUNT; i++) {
    emberData.push({ age: Math.random(), vx: (Math.random() - 0.5) * 0.18, vz: (Math.random() - 0.5) * 0.18, vy: 0.45 + Math.random() * 0.4 });
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const emberMat = new THREE.PointsMaterial({
    map: assets.softGlow,
    color: '#ffaa38',
    size: 0.075,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const emberPoints = new THREE.Points(emberGeo, emberMat);
  group.add(emberPoints);

  // =========================================================================
  // 6. ABUNDANT DESERT WILDLIFE (3 Camels, 3 Fennec Foxes, 2 Soaring Eagles,
  //    4 Sand Lizards, 4 Oasis Fish, 8 Butterflies/Dragonflies & Fireflies)
  // =========================================================================
  const faunaGroup = new THREE.Group();
  faunaGroup.name = 'DesertFauna';

  // 6a. 3-Camel Caravan trekking along the golden dune ridge
  const camelMat = new THREE.MeshStandardMaterial({ color: '#cfa062', roughness: 0.78 });
  const saddleColors = ['#b8292f', '#25708a', '#d49a2a'];
  const camelCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-2.65, 0, 1.55),
      new THREE.Vector3(-1.45, 0, 0.72),
      new THREE.Vector3(-0.42, 0, -0.25),
      new THREE.Vector3(0.95, 0, -1.02),
      new THREE.Vector3(2.35, 0, -1.45),
      new THREE.Vector3(2.65, 0, -0.35),
      new THREE.Vector3(1.55, 0, -0.45),
      new THREE.Vector3(-0.35, 0, 0.35),
      new THREE.Vector3(-1.85, 0, 1.75),
    ],
    true
  );

  const camels = [];
  for (let i = 0; i < 3; i++) {
    const cg = new THREE.Group();
    cg.userData.interactable = 'camel';
    cg.userData.camelIndex = i;
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), camelMat);
    body.scale.set(0.72, 0.85, 1.38);
    body.position.y = 0.22;
    body.castShadow = true;
    const hump = new THREE.Mesh(new THREE.SphereGeometry(0.072, 9, 8), camelMat);
    hump.scale.set(0.8, 1.05, 1.0);
    hump.position.set(0, 0.31, -0.01);
    const saddle = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.08, 0.14),
      new THREE.MeshStandardMaterial({ color: saddleColors[i], roughness: 0.82 })
    );
    saddle.position.set(0, 0.30, -0.01);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.042, 0.19, 7), camelMat);
    neck.position.set(0, 0.30, 0.15);
    neck.rotation.x = 0.55;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.058, 0.11), camelMat);
    head.position.set(0, 0.38, 0.22);
    cg.add(body, hump, saddle, neck, head);

    const legs = [];
    const legGeo = new THREE.CylinderGeometry(0.014, 0.011, 0.20, 6);
    legGeo.translate(0, -0.10, 0);
    for (const [lx, lz] of [[-0.048, 0.09], [0.048, 0.09], [-0.048, -0.09], [0.048, -0.09]]) {
      const lm = new THREE.Mesh(legGeo, camelMat);
      lm.position.set(lx, 0.19, lz);
      cg.add(lm);
      legs.push(lm);
    }
    cg.scale.setScalar(i === 0 ? 1.04 : 0.92);
    faunaGroup.add(cg);
    clickableObjects.push(cg);
    camels.push({ group: cg, legs, neck, head, t: (0.12 - i * 0.042 + 1) % 1, hopBoost: 0 });
  }

  // Fading sandy camel footprints left along the caravan trail
  const FOOTPRINT_COUNT = 28;
  const footprintGeo = new THREE.CircleGeometry(0.036, 8);
  footprintGeo.rotateX(-Math.PI / 2);
  const footprintMat = new THREE.MeshBasicMaterial({
    color: '#7c5328',
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const footprintInst = new THREE.InstancedMesh(footprintGeo, footprintMat, FOOTPRINT_COUNT);
  const footprints = Array.from({ length: FOOTPRINT_COUNT }, () => ({ x: 0, y: -10, z: 0, age: 99 }));
  let fpCursor = 0;
  let fpTimer = 0;
  for (let i = 0; i < FOOTPRINT_COUNT; i++) {
    dummy.position.set(0, -10, 0);
    dummy.scale.setScalar(0.001);
    dummy.updateMatrix();
    footprintInst.setMatrixAt(i, dummy.matrix);
  }
  footprintInst.instanceMatrix.needsUpdate = true;
  faunaGroup.add(footprintInst);

  // 6b. 3 Adorable Fennec Foxes with oversized perked ears!
  const foxMat = new THREE.MeshStandardMaterial({ color: '#e6c594', roughness: 0.72 });
  const earInnerMat = new THREE.MeshStandardMaterial({ color: '#d89b84', roughness: 0.75 });
  const foxes = [];
  const foxHomes = [
    { cx: 0.15, cz: 0.55, r: 0.42, speed: 0.58 },
    { cx: -1.15, cz: -0.68, r: 0.48, speed: 0.48 },
    { cx: 2.15, cz: 0.08, r: 0.38, speed: 0.64 },
  ];
  for (let i = 0; i < foxHomes.length; i++) {
    const fg = new THREE.Group();
    fg.userData.interactable = 'fox';
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), foxMat);
    body.scale.set(0.78, 0.76, 1.35);
    body.position.y = 0.085;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.040, 8, 8), foxMat);
    head.position.set(0, 0.12, 0.072);
    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.048, 6), foxMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 0.112, 0.115);
    // Signature big triangular fennec ears!
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.072, 4), earInnerMat);
      ear.position.set(sx * 0.032, 0.165, 0.068);
      ear.rotation.z = -sx * 0.38;
      fg.add(ear);
    }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.13, 6), foxMat);
    tail.rotation.x = -Math.PI * 0.62;
    tail.position.set(0, 0.09, -0.105);
    fg.add(body, head, snout, tail);
    faunaGroup.add(fg);
    clickableObjects.push(fg);
    foxes.push({ group: fg, tail, ...foxHomes[i], phase: i * 2.2, hop: 0 });
  }

  // 6c. 2 Soaring Desert Eagles / Hawks circling above the Red Sandstone Arch
  const eagleMat = new THREE.MeshStandardMaterial({ color: '#5c3c24', roughness: 0.7, side: THREE.DoubleSide });
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0.02);
  wingShape.quadraticCurveTo(0.11, 0.05, 0.24, -0.01);
  wingShape.quadraticCurveTo(0.13, -0.07, 0, -0.05);
  wingShape.closePath();
  const eagleWingGeo = new THREE.ShapeGeometry(wingShape);
  eagleWingGeo.rotateX(-Math.PI / 2);

  const eagles = [];
  for (let i = 0; i < 2; i++) {
    const eg = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.16, 6), eagleMat);
    body.rotation.x = Math.PI / 2;
    const wL = new THREE.Mesh(eagleWingGeo, eagleMat);
    const wR = new THREE.Mesh(eagleWingGeo, eagleMat);
    wR.scale.x = -1;
    eg.add(body, wL, wR);
    eg.scale.setScalar(i === 0 ? 1.12 : 0.92);
    faunaGroup.add(eg);
    eagles.push({
      group: eg,
      wL,
      wR,
      cx: i === 0 ? -0.85 : 0.65,
      cz: i === 0 ? -0.85 : -0.35,
      rx: i === 0 ? 1.45 : 1.15,
      rz: i === 0 ? 1.05 : 0.85,
      by: i === 0 ? 3.72 : 3.42,
      speed: i === 0 ? 0.44 : -0.52,
      phase: i * 3.1,
    });
  }

  // 6d. 4 Little Sand Lizards darting on warm rocks & dunes
  const lizardMat = new THREE.MeshStandardMaterial({ color: '#a88c4a', roughness: 0.55 });
  const lizards = [];
  const lizSpots = [
    [-1.78, 0.35],
    [0.52, 1.72],
    [2.32, 1.48],
    [-0.72, 1.78],
  ];
  for (let i = 0; i < lizSpots.length; i++) {
    const lg = new THREE.Group();
    const lBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.065, 4, 6), lizardMat);
    lBody.rotation.x = Math.PI / 2;
    const lTail = new THREE.Mesh(new THREE.ConeGeometry(0.010, 0.095, 5), lizardMat);
    lTail.rotation.x = -Math.PI / 2;
    lTail.position.z = -0.075;
    lg.add(lBody, lTail);
    faunaGroup.add(lg);
    lizards.push({ group: lg, bx: lizSpots[i][0], bz: lizSpots[i][1], phase: i * 1.9 });
  }

  // 6e. 4 Tiny Turquoise Oasis Spring Fish inside the Crescent Pool
  const oasisFish = [];
  const ofMat = new THREE.MeshStandardMaterial({ color: '#ff8a4c', roughness: 0.3 });
  const ofGeo = new THREE.ConeGeometry(0.016, 0.068, 6);
  ofGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 4; i++) {
    const fm = new THREE.Mesh(ofGeo, ofMat);
    faunaGroup.add(fm);
    oasisFish.push({ mesh: fm, phase: i * 1.55, rad: 0.24 + (i % 2) * 0.14 });
  }

  // 6f. 8 Oasis Dragonflies/Butterflies + Night Oasis Fireflies
  const bugs = [];
  const bugColors = ['#ffd858', '#68e8ff', '#ff92b4', '#b8ff70'];
  for (let i = 0; i < 8; i++) {
    const bg = new THREE.Group();
    const bm = new THREE.MeshBasicMaterial({ color: bugColors[i % bugColors.length], side: THREE.DoubleSide });
    const wL = new THREE.Mesh(new THREE.PlaneGeometry(0.042, 0.022), bm);
    wL.position.x = 0.021;
    const wR = new THREE.Mesh(new THREE.PlaneGeometry(0.042, 0.022), bm);
    wR.position.x = -0.021;
    bg.add(wL, wR);
    faunaGroup.add(bg);
    bugs.push({ group: bg, wL, wR, phase: i * 0.92, r: 0.45 + (i % 4) * 0.25 });
  }

  // Night Oasis Fireflies
  const FF_COUNT = 28;
  const ffPos = new Float32Array(FF_COUNT * 3);
  const ffData = [];
  for (let i = 0; i < FF_COUNT; i++) {
    ffData.push({
      bx: 0.95 + (Math.random() - 0.5) * 2.2,
      by: 1.25 + Math.random() * 0.95,
      bz: 0.85 + (Math.random() - 0.5) * 1.8,
      phase: Math.random() * Math.PI * 2,
    });
  }
  const ffGeo = new THREE.BufferGeometry();
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
  const ffMat = new THREE.PointsMaterial({
    map: assets.softGlow,
    color: '#ffe875',
    size: 0.11,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const ffPoints = new THREE.Points(ffGeo, ffMat);
  faunaGroup.add(ffPoints);
  group.add(faunaGroup);

  // =========================================================================
  // 7. WEATHER PARTICLES: WIND-BLOWN SAND STREAMERS, SANDSTORM & OASIS MIST
  // =========================================================================
  const SAND_PARTICLE_COUNT = 260;
  const sandPos = new Float32Array(SAND_PARTICLE_COUNT * 3);
  const sandData = [];
  for (let i = 0; i < SAND_PARTICLE_COUNT; i++) {
    const sx = (Math.random() * 2 - 1) * 3.32;
    const sz = (Math.random() * 2 - 1) * 2.52;
    const sy = 1.15 + Math.random() * 3.2;
    sandData.push({ x: sx, y: sy, z: sz, speed: 1.2 + Math.random() * 1.8, phase: Math.random() * Math.PI * 2 });
    sandPos[i * 3] = sx;
    sandPos[i * 3 + 1] = sy;
    sandPos[i * 3 + 2] = sz;
  }
  const sandGeo = new THREE.BufferGeometry();
  sandGeo.setAttribute('position', new THREE.BufferAttribute(sandPos, 3));
  const sandMat = new THREE.PointsMaterial({
    map: assets.softGlow,
    color: '#efc482',
    size: 0.14,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const sandPoints = new THREE.Points(sandGeo, sandMat);
  sandPoints.renderOrder = 6;
  group.add(sandPoints);

  // Swirling Sandstorm Billow Sprites (only during 沙尘暴 — no fog!)
  const mistSprites = [];
  for (let i = 0; i < 12; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: assets.softGlow,
        color: '#e5b878',
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      })
    );
    sp.position.set((hash2(i, 1) * 2 - 1) * 2.4, 1.55 + (i % 3) * 0.72, (hash2(i, 2) * 2 - 1) * 1.6);
    sp.scale.set(2.4, 1.4, 1);
    sp.renderOrder = 6;
    sp.userData = { bx: sp.position.x, by: sp.position.y, bz: sp.position.z, phase: i * 0.85, skipGTAO: true };
    group.add(sp);
    mistSprites.push(sp);
  }

  // Rare Desert Rainshower Streaks & Desert Rainbow Arc (for 大漠骤雨 — triggers instant wildflower bloom!)
  const DESERT_RAIN_COUNT = 190;
  const dRainPos = new Float32Array(DESERT_RAIN_COUNT * 6);
  const dRainDrops = [];
  for (let i = 0; i < DESERT_RAIN_COUNT; i++) {
    dRainDrops.push({
      x: (Math.random() * 2 - 1) * 3.25,
      y: 1.2 + Math.random() * 3.2,
      z: (Math.random() * 2 - 1) * 2.45,
      speed: 5.2 + Math.random() * 1.8,
    });
  }
  const dRainGeo = new THREE.BufferGeometry();
  dRainGeo.setAttribute('position', new THREE.BufferAttribute(dRainPos, 3));
  const dRainMat = new THREE.LineBasicMaterial({
    color: '#d8f0ff',
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  const dRainLines = new THREE.LineSegments(dRainGeo, dRainMat);
  dRainLines.visible = false;
  group.add(dRainLines);

  const dRainbowGeo = new THREE.TorusGeometry(2.25, 0.14, 8, 40, Math.PI * 0.82);
  const dRainbowMat = new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0.0 } },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float b = vUv.y;
        vec3 col = vec3(1.0, 0.34, 0.28);
        col = mix(col, vec3(1.0, 0.72, 0.25), smoothstep(0.12, 0.32, b));
        col = mix(col, vec3(0.42, 0.90, 0.56), smoothstep(0.32, 0.58, b));
        col = mix(col, vec3(0.32, 0.72, 1.0), smoothstep(0.58, 0.84, b));
        float a = sin(clamp(b, 0.0, 1.0) * 3.14159) * smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x) * uOpacity;
        if (a < 0.005) discard;
        gl_FragColor = vec4(col, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const dRainbow = new THREE.Mesh(dRainbowGeo, dRainbowMat);
  dRainbow.position.set(0.35, 1.38, -0.45);
  dRainbow.rotation.set(0, -0.35, Math.PI * 0.09);
  dRainbow.renderOrder = 7;
  dRainbow.userData.skipGTAO = true;
  dRainbow.visible = false;
  group.add(dRainbow);

  // Subtle Sunset Warm Horizon Glow behind the Red Sandstone Arch
  const sunsetGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: assets.softGlow,
      color: '#ff9648',
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sunsetGlow.position.set(-1.35, 2.55, -2.05);
  sunsetGlow.scale.set(4.8, 2.8, 1);
  sunsetGlow.userData.skipGTAO = true;
  group.add(sunsetGlow);

  // =========================================================================
  // 8. WEATHER, SAND WIND BRUSH & INTERACTIVE RAYCASTING
  // =========================================================================
  let currentWeather = 'clear';
  let weatherDim = 0;
  let windBrushMode = false;
  let isBrushing = false;
  let windTarget = new THREE.Vector2(0.22, 0.05);
  let swirlEnergy = 0;
  let brushSandBoost = 0;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0, time: 0 };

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
    windTarget.x = THREE.MathUtils.clamp(windTarget.x + dx * 0.022, -1.8, 1.8);
    windTarget.y = THREE.MathUtils.clamp(windTarget.y + dy * 0.022, -1.8, 1.8);
    if (Math.hypot(dx, dy) > 2) {
      brushSandBoost = Math.min(1.0, brushSandBoost + 0.16);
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

    setPointer(e);
    raycaster.setFromCamera(pointer, camera);

    const celHits = raycaster.intersectObjects([celestialSystem.sunGroup, celestialSystem.moonGroup], true);
    if (celHits.length) {
      celestialSystem.pulse();
      celestialSystem.triggerShootingStar();
      soundscape.playChime();
      onFeedback('大漠星河澄澈，一道流星划过夜空');
      return;
    }

    const hits = raycaster.intersectObjects(clickableObjects, true);
    if (!hits.length) return;

    let rootObj = hits[0].object;
    while (rootObj && !rootObj.userData.interactable && rootObj.parent) rootObj = rootObj.parent;
    const kind = rootObj ? rootObj.userData.interactable : '';
    const atmo = getAtmosphereState ? getAtmosphereState() : { nightWeight: 0 };

    if (kind === 'campfire' || kind === 'camp') {
      const currentlyLit = manualFireOverride !== null ? manualFireOverride : atmo.nightWeight > 0.35;
      manualFireOverride = !currentlyLit;
      if (manualFireOverride) fireBurst = 1.0;
      soundscape.playCabinLatch();
      onFeedback(manualFireOverride ? '点燃绿洲篝火，暖光映亮游牧帐篷与火星' : '轻熄营地篝火，大漠重归静谧');
    } else if (kind === 'cactus') {
      const idx = rootObj.userData.cactusIndex ?? 0;
      const c = cactiList[idx];
      if (c) {
        c.bloomTimer = 9.0;
        c.isNightBloom = atmo.nightWeight > 0.45;
      }
      soundscape.playBloom();
      onFeedback(atmo.nightWeight > 0.45 ? '夜色下触发「昙花一现」，圣洁白花幽光绽放！' : '仙人掌顶绽放明艳沙漠花朵！');
    } else if (kind === 'oasis') {
      addRipple(hits[0].point.x, hits[0].point.z, 1.1);
      soundscape.playPlop();
      onFeedback('轻点月牙绿洲泉眼，清澈泉水荡起碧波');
    } else if (kind === 'camel') {
      for (const cm of camels) cm.hopBoost = 1.0;
      soundscape.playChime();
      onFeedback('驼铃清脆，沙丘驼队轻快前行');
    } else if (kind === 'fox') {
      for (const fx of foxes) fx.hop = 1.0;
      soundscape.playBloom();
      onFeedback('大耳耳廓狐竖起双耳，轻盈跃过金沙');
    } else if (kind === 'arch') {
      brushSandBoost = 0.85;
      soundscape.playSwirl();
      onFeedback('微风拂过红砂岩拱门，细沙簌簌流泻');
    }
  }

  domElement.addEventListener('pointerdown', onPointerDown);
  domElement.addEventListener('pointermove', onPointerMove);
  domElement.addEventListener('pointerup', onPointerUp);

  // =========================================================================
  // 9. UPDATE LOOP & WORLD PLUGIN INTERFACE
  // =========================================================================
  let lastSpringKey = -1;
  const tmpPos = new THREE.Vector3();
  const tmpNext = new THREE.Vector3();

  let desertRainBloom = 0;
  let oasisRainRipTimer = 0;

  function updateWeather(dt, atmo) {
    const isWindySand = currentWeather === 'rain'; // 流沙微风
    const isSandstorm = currentWeather === 'storm'; // 沙尘暴
    const isDesertRain = currentWeather === 'special'; // 大漠骤雨
    const targetDim = isSandstorm ? 0.56 : isWindySand ? 0.14 : isDesertRain ? 0.16 : 0.0;
    weatherDim += (targetDim - weatherDim) * Math.min(1, dt * 2.5);

    return {
      currentWeather,
      isRaining: isDesertRain,
      isSnowing: false,
      isStorm: isSandstorm,
      weatherDim,
      lightningFlash: 0,
      windStrength: isSandstorm ? 3.2 : isWindySand ? 1.85 : isDesertRain ? 1.35 : 1.0 + swirlEnergy * 1.5,
    };
  }

  function update(dt, atmo, weatherState) {
    elapsed += dt;
    swirlEnergy = Math.max(0, swirlEnergy - dt * 0.45);
    brushSandBoost = Math.max(0, brushSandBoost - dt * 0.55);
    fireBurst = Math.max(0, fireBurst - dt * 0.75);

    const isSandstorm = weatherState.currentWeather === 'storm';
    const isWindySand = weatherState.currentWeather === 'rain';
    const isDesertRain = weatherState.currentWeather === 'special';
    desertRainBloom += ((isDesertRain ? 1.0 : 0.0) - desertRainBloom) * Math.min(1, dt * (isDesertRain ? 1.8 : 0.35));

    const baseWindX = isSandstorm ? 1.55 : isWindySand ? 0.72 : 0.20 + Math.sin(elapsed * 0.4) * 0.08;
    const decay = Math.exp(-dt * 1.5);
    windTarget.x = THREE.MathUtils.lerp(baseWindX, windTarget.x, decay);
    windTarget.y = THREE.MathUtils.lerp(0.04, windTarget.y, decay);
    windUniforms.uTime.value = elapsed;
    windUniforms.uWind.value.lerp(windTarget, Math.min(1, dt * 5.0));

    // Seasonal terrain, Populus euphratica & wildflower superbloom (Spring OR 大漠骤雨!)
    seasonTerrainUniforms.uSnow.value = atmo.snowAmount;
    seasonTerrainUniforms.uAutumn.value = atmo.weights.autumn;
    seasonTerrainUniforms.uSpring.value = Math.max(atmo.weights.spring, desertRainBloom);

    // Populus foliage shifts from spring green -> summer emerald -> radiant golden autumn -> bare pale winter
    cTmp
      .set('#6ca848')
      .lerp(new THREE.Color('#f4a826'), atmo.weights.autumn * 0.95)
      .lerp(new THREE.Color('#d2dce6'), atmo.weights.winter * 0.72);
    populusFoliageMat.color.copy(cTmp);

    const bloomWeight = Math.max(atmo.weights.spring, desertRainBloom);
    const springAmt = Math.round(bloomWeight * 40);
    if (springAmt !== lastSpringKey) {
      lastSpringKey = springAmt;
      const wfScale = THREE.MathUtils.smoothstep(bloomWeight, 0.12, 0.72);
      wildflowerInst.visible = wfScale > 0.02;
      if (wildflowerInst.visible) {
        for (let i = 0; i < FLOWER_COUNT; i++) {
          const d = wfData[i];
          dummy.position.set(d.x, d.y, d.z);
          dummy.rotation.set(0, i * 0.8, 0);
          dummy.scale.setScalar(d.valid ? d.sc * wfScale : 0.001);
          dummy.updateMatrix();
          wildflowerInst.setMatrixAt(i, dummy.matrix);
        }
        wildflowerInst.instanceMatrix.needsUpdate = true;
      }
    }

    // Sunset warm mirage glow behind red rock arch
    sunsetGlow.material.opacity = THREE.MathUtils.clamp(atmo.duskGlow * (1 - atmo.nightWeight * 0.75) * 0.42, 0, 0.36);

    // Desert rain streaks & rainbow arc during 大漠骤雨
    dRainLines.visible = isDesertRain;
    if (isDesertRain) {
      const rArr = dRainGeo.attributes.position.array;
      for (let i = 0; i < DESERT_RAIN_COUNT; i++) {
        const d = dRainDrops[i];
        d.y -= d.speed * dt;
        d.x += 0.25 * dt;
        if (d.y < getDesertHeight(d.x, d.z)) {
          d.y = 4.35 + Math.random() * 0.25;
          d.x = (Math.random() * 2 - 1) * 3.25;
          d.z = (Math.random() * 2 - 1) * 2.45;
        }
        const idx = i * 6;
        rArr[idx] = d.x;
        rArr[idx + 1] = d.y;
        rArr[idx + 2] = d.z;
        rArr[idx + 3] = d.x - 0.02;
        rArr[idx + 4] = d.y + 0.15;
        rArr[idx + 5] = d.z;
      }
      dRainGeo.attributes.position.needsUpdate = true;
      oasisRainRipTimer -= dt;
      if (oasisRainRipTimer <= 0) {
        addRipple(1.18 + (Math.random() - 0.5) * 0.9, 0.85 + (Math.random() - 0.5) * 0.7, 0.65);
        oasisRainRipTimer = 0.24;
      }
    }
    const targetDRainbow = isDesertRain ? (1 - atmo.nightWeight * 0.7) * 0.36 : 0;
    dRainbowMat.uniforms.uOpacity.value += (targetDRainbow - dRainbowMat.uniforms.uOpacity.value) * Math.min(1, dt * 2.5);
    dRainbow.visible = dRainbowMat.uniforms.uOpacity.value > 0.008;

    // Aquifer cutaway gentle aquatic pulse
    cutawayMat.emissiveIntensity = 0.62 + Math.sin(elapsed * 1.8) * 0.18 + atmo.nightWeight * 0.55;

    // Oasis spring water shader
    oasisUniforms.uTime.value = elapsed;
    oasisUniforms.uDayFactor.value = atmo.dayFactor;
    oasisUniforms.uFreeze.value = atmo.freezeAmount * 0.75;
    oasisUniforms.uSunDir.value.copy(atmo.sunDir);
    oasisUniforms.uSunColor.value.copy(atmo.sunColor);
    oasisUniforms.uSkyColor.value.copy(atmo.skyColor);

    // Campfire & Lantern illumination
    const fireLit = manualFireOverride !== null ? manualFireOverride : atmo.nightWeight > 0.32;
    flameOuter.visible = fireLit;
    flameInner.visible = fireLit;
    if (fireLit) {
      const flk = 0.88 + Math.sin(elapsed * 16.0) * 0.14 + Math.cos(elapsed * 23.0) * 0.08 + fireBurst * 0.45;
      flameOuter.scale.set(0.95 + Math.sin(elapsed * 11) * 0.1, flk, 0.95 + Math.cos(elapsed * 13) * 0.1);
      flameInner.scale.set(0.9, flk * 0.95, 0.9);
      fireLight.intensity = (1.8 + atmo.nightWeight * 1.5 + fireBurst * 1.2) * flk;
      lanternMat.emissiveIntensity = 1.1 + atmo.nightWeight * 1.2;
    } else {
      fireLight.intensity = 0;
      lanternMat.emissiveIntensity = 0.15;
    }

    emberPoints.visible = fireLit;
    if (fireLit) {
      emberMat.opacity = 0.82;
      const eArr = emberGeo.attributes.position.array;
      for (let i = 0; i < EMBER_COUNT; i++) {
        const ed = emberData[i];
        ed.age += dt * (0.65 + fireBurst * 0.8);
        if (ed.age > 1) ed.age -= 1;
        eArr[i * 3] = fireWorldPos.x + ed.vx * ed.age + windUniforms.uWind.value.x * ed.age * 0.35;
        eArr[i * 3 + 1] = fireWorldPos.y + 0.12 + ed.vy * ed.age;
        eArr[i * 3 + 2] = fireWorldPos.z + ed.vz * ed.age + windUniforms.uWind.value.y * ed.age * 0.35;
      }
      emberGeo.attributes.position.needsUpdate = true;
    }

    // Cactus blossoms (spring bloom + clickable day flower / nighttime glowing 昙花一现)
    for (const c of cactiList) {
      c.bloomTimer = Math.max(0, c.bloomTimer - dt);
      const springBloom = atmo.weights.spring * 0.72;
      const activeBloom = c.bloomTimer > 0 ? Math.min(1, c.bloomTimer * 0.8) : 0;
      const targetScale = Math.max(springBloom, activeBloom * 1.35);
      c.flowerGroup.scale.setScalar(Math.max(0.001, targetScale));
      if (c.isNightBloom && c.bloomTimer > 0) {
        c.petalMat.color.set('#fff9ee');
        c.petalMat.emissive.set('#e8f6ff');
        c.petalMat.emissiveIntensity = 1.65;
      } else {
        c.petalMat.color.set('#ff5c7c');
        c.petalMat.emissive.set('#ff6884');
        c.petalMat.emissiveIntensity = 0.18 + atmo.nightWeight * 0.35;
      }
    }

    // Animate 3-Camel Caravan along dune curve
    for (const cm of camels) {
      cm.hopBoost = Math.max(0, cm.hopBoost - dt * 1.2);
      cm.t = (cm.t + dt * (0.018 + cm.hopBoost * 0.024)) % 1;
      camelCurve.getPointAt(cm.t, tmpPos);
      camelCurve.getPointAt((cm.t + 0.01) % 1, tmpNext);
      const cy = getDesertHeight(tmpPos.x, tmpPos.z);
      const ny = getDesertHeight(tmpNext.x, tmpNext.z);
      cm.group.position.set(tmpPos.x, cy + Math.sin(cm.hopBoost * Math.PI) * 0.06, tmpPos.z);
      tmpNext.y = ny;
      cm.group.lookAt(tmpNext);
      const stride = Math.sin(elapsed * 4.5 + cm.t * 25.0);
      cm.legs[0].rotation.x = stride * 0.38;
      cm.legs[3].rotation.x = stride * 0.38;
      cm.legs[1].rotation.x = -stride * 0.38;
      cm.legs[2].rotation.x = -stride * 0.38;
      cm.head.rotation.x = Math.sin(elapsed * 4.5 + cm.t * 25.0) * 0.08;
    }

    // Stamp & gradually wind-erase sandy camel footprints behind the lead camel
    fpTimer -= dt;
    if (fpTimer <= 0 && camels.length) {
      fpTimer = 0.42;
      const lead = camels[0].group.position;
      const side = (fpCursor % 2 === 0 ? 1 : -1) * 0.045;
      const fx = lead.x + side;
      const fz = lead.z + (fpCursor % 2 === 0 ? -0.02 : 0.02);
      const fy = getDesertHeight(fx, fz) + 0.012;
      footprints[fpCursor] = { x: fx, y: fy, z: fz, age: 0 };
      fpCursor = (fpCursor + 1) % FOOTPRINT_COUNT;
    }
    let fpDirty = false;
    for (let i = 0; i < FOOTPRINT_COUNT; i++) {
      const fp = footprints[i];
      if (fp.age < 12) {
        fp.age += dt * (isSandstorm ? 2.5 : 1.0);
        const fade = Math.max(0.001, 1 - fp.age / 12);
        dummy.position.set(fp.x, fp.y, fp.z);
        dummy.rotation.set(0, i * 0.5, 0);
        dummy.scale.setScalar(fade);
        dummy.updateMatrix();
        footprintInst.setMatrixAt(i, dummy.matrix);
        fpDirty = true;
      }
    }
    if (fpDirty) footprintInst.instanceMatrix.needsUpdate = true;

    // Animate 3 Fennec Foxes
    for (const fx of foxes) {
      fx.hop = Math.max(0, fx.hop - dt * 1.6);
      const ang = elapsed * fx.speed + fx.phase;
      const x = fx.cx + Math.cos(ang) * fx.r;
      const z = fx.cz + Math.sin(ang * 1.3) * fx.r * 0.8;
      const nx = fx.cx + Math.cos(ang + 0.08) * fx.r;
      const nz = fx.cz + Math.sin((ang + 0.08) * 1.3) * fx.r * 0.8;
      const y = Math.max(OASIS_WATER_Y + 0.03, getDesertHeight(x, z));
      fx.group.position.set(x, y + Math.abs(Math.sin(elapsed * 6.5 + fx.phase)) * 0.025 + fx.hop * 0.09, z);
      fx.group.lookAt(nx, y, nz);
      fx.tail.rotation.y = Math.sin(elapsed * 7.0 + fx.phase) * 0.28;
    }

    // Animate 2 Soaring Eagles
    for (const eg of eagles) {
      const a = elapsed * eg.speed + eg.phase;
      const ex = eg.cx + Math.cos(a) * eg.rx;
      const ez = eg.cz + Math.sin(a) * eg.rz;
      const ey = eg.by + Math.sin(a * 2.0) * 0.16;
      const nx = eg.cx + Math.cos(a + eg.speed * 0.1) * eg.rx;
      const nz = eg.cz + Math.sin(a + eg.speed * 0.1) * eg.rz;
      eg.group.position.set(ex, ey, ez);
      eg.group.lookAt(nx, ey, nz);
      const flap = Math.sin(elapsed * 3.8 + eg.phase) * 0.26;
      eg.wL.rotation.z = flap;
      eg.wR.rotation.z = -flap;
    }

    // Animate Sand Lizards, Oasis Fish, Butterflies & Night Fireflies
    for (const lz of lizards) {
      const dash = Math.sin(elapsed * 0.9 + lz.phase);
      const lx = lz.bx + Math.sin(elapsed * 0.7 + lz.phase) * 0.24;
      const lzPos = lz.bz + Math.cos(elapsed * 0.5 + lz.phase) * 0.16;
      lz.group.position.set(lx, getDesertHeight(lx, lzPos) + 0.015, lzPos);
      lz.group.rotation.y = Math.atan2(Math.cos(elapsed * 0.7 + lz.phase) * 0.24, -Math.sin(elapsed * 0.5 + lz.phase) * 0.16);
      lz.group.scale.z = 0.95 + Math.abs(dash) * 0.12;
    }

    for (const ofish of oasisFish) {
      const a = elapsed * 0.85 + ofish.phase;
      const fx = 1.24 + Math.cos(a) * ofish.rad;
      const fz = 0.92 + Math.sin(a * 1.4) * ofish.rad * 0.72;
      ofish.mesh.position.set(fx, OASIS_WATER_Y - 0.07, fz);
      ofish.mesh.lookAt(
        1.24 + Math.cos(a + 0.12) * ofish.rad,
        OASIS_WATER_Y - 0.07,
        0.92 + Math.sin((a + 0.12) * 1.4) * ofish.rad * 0.72
      );
    }

    const bugVis = atmo.dayFactor > 0.25 && !isSandstorm;
    for (const bg of bugs) {
      bg.group.visible = bugVis;
      if (!bugVis) continue;
      const a = elapsed * 1.25 + bg.phase;
      const bx = 1.15 + Math.cos(a) * bg.r;
      const bz = 0.85 + Math.sin(a * 1.4) * bg.r * 0.85;
      const by = OASIS_WATER_Y + 0.24 + Math.sin(elapsed * 3.2 + bg.phase) * 0.14;
      bg.group.position.set(bx, by, bz);
      bg.group.rotation.y = -a;
      const flap = Math.sin(elapsed * 22 + bg.phase) * 0.65;
      bg.wL.rotation.z = flap;
      bg.wR.rotation.z = -flap;
    }

    const ffVis = THREE.MathUtils.smoothstep(atmo.nightWeight, 0.35, 0.75) * (1 - (isSandstorm ? 0.9 : 0));
    ffPoints.visible = ffVis > 0.02;
    if (ffPoints.visible) {
      ffMat.opacity = ffVis * (0.65 + Math.sin(elapsed * 3.0) * 0.25);
      const arr = ffGeo.attributes.position.array;
      for (let i = 0; i < FF_COUNT; i++) {
        const d = ffData[i];
        arr[i * 3] = d.bx + Math.sin(elapsed * 0.9 + d.phase) * 0.25;
        arr[i * 3 + 1] = d.by + Math.cos(elapsed * 1.2 + d.phase) * 0.16;
        arr[i * 3 + 2] = d.bz + Math.sin(elapsed * 0.7 + d.phase) * 0.22;
      }
      ffGeo.attributes.position.needsUpdate = true;
    }

    // Wind-blown golden sand streamers & sandstorm clouds
    const sandOpacity = isSandstorm
      ? 0.82
      : isWindySand
      ? 0.45
      : Math.max(brushSandBoost * 0.65, swirlEnergy * 0.55);
    sandPoints.visible = sandOpacity > 0.03;
    if (sandPoints.visible) {
      sandMat.opacity = sandOpacity;
      sandMat.size = isSandstorm ? 0.24 : 0.13;
      const sArr = sandGeo.attributes.position.array;
      const vx = (isSandstorm ? 3.8 : isWindySand ? 1.85 : 1.1) + windUniforms.uWind.value.x * 1.4;
      const vz = windUniforms.uWind.value.y * 1.2;
      for (let i = 0; i < SAND_PARTICLE_COUNT; i++) {
        const sd = sandData[i];
        sd.x += vx * sd.speed * 0.42 * dt;
        sd.z += vz * dt;
        sd.y += Math.sin(elapsed * 2.5 + sd.phase) * 0.22 * dt;
        if (sd.x > 3.35) sd.x = -3.35;
        if (sd.x < -3.35) sd.x = 3.35;
        if (sd.z > 2.55) sd.z = -2.55;
        if (sd.z < -2.55) sd.z = 2.55;
        sArr[i * 3] = sd.x;
        sArr[i * 3 + 1] = THREE.MathUtils.clamp(sd.y, 1.05, 4.55);
        sArr[i * 3 + 2] = sd.z;
      }
      sandGeo.attributes.position.needsUpdate = true;
    }

    // Sandstorm billowing haze (only during 沙尘暴 — no fog!)
    for (const sp of mistSprites) {
      sp.visible = isSandstorm;
      if (!isSandstorm) continue;
      const ud = sp.userData;
      sp.material.color.set('#d99d56').multiplyScalar(0.35 + 0.65 * atmo.dayFactor);
      sp.material.opacity = 0.28 + Math.sin(elapsed * 2.4 + ud.phase) * 0.08;
      sp.position.x = ((ud.bx + elapsed * 1.45 + 3.2) % 6.4) - 3.2;
      sp.position.y = ud.by + Math.sin(elapsed * 1.8 + ud.phase) * 0.18;
    }

    return {
      seasonChanged: false,
      cabinLightsOn: fireLit,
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
    id: 'desert',
    group,
    cameraPresets: DESERT_CAMERA_PRESETS,
    meta: {
      biomeId: 'desert',
      cameraPresets: Object.entries(DESERT_CAMERA_PRESETS).map(([key, v]) => ({ key, label: v.label })),
      weatherLabels: {
        clear: '烈日晴空',
        rain: '流沙微风',
        storm: '沙尘暴',
        special: '大漠骤雨',
        winterRain: '寒风扬沙',
        winterStorm: '大漠风沙',
        winterSpecial: '大漠骤雨',
      },
      swirlLabel: '༄ 拂起沙风',
      brushLabel: '༄ 划风扬沙',
      toolsHint: '划风笔刷扬起金沙 · 点篝火点亮营地 · 点仙人掌赏花（夜晚昙花一现） · 大漠骤雨瞬间催开沙漠花海',
      seasonNames: {
        spring: '春 · 雨后沙漠花海',
        summer: '夏 · 炽烈金沙',
        autumn: '秋 · 金色胡杨落日',
        winter: '冬 · 红岩大漠初雪',
      },
      weatherNames: {
        clear: '烈日晴空',
        rain: '流沙微风',
        storm: '狂卷沙尘暴',
        special: '大漠骤雨 · 沙漠花海',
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
      brushSandBoost = 0.85;
      windTarget.set(1.45, 0.25);
    },
    setWindBrushMode: (on) => {
      windBrushMode = Boolean(on);
      if (!windBrushMode && isBrushing) {
        isBrushing = false;
        controls.enabled = true;
      }
    },
    isWindBrushMode: () => windBrushMode,
    clearManualLightOverride: () => {
      manualFireOverride = null;
    },
    feedFish: () => {},
    dispose,
  };
}
