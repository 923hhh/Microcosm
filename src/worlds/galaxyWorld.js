import * as THREE from 'three';
import {
  TANK_WIDTH,
  TANK_DEPTH,
  PLINTH_TOP_Y,
} from '../scene/terrariumTank.js';

export const GALAXY_CAMERA_PRESETS = {
  overview: {
    label: '全景 · 银河太阳系',
    pos: new THREE.Vector3(-4.15, 4.95, 8.85),
    target: new THREE.Vector3(0.0, 2.28, 0.0),
  },
  sun: {
    label: '聚焦 · 太阳与日珥',
    focusKey: 'sun',
    pos: new THREE.Vector3(0.0, 3.15, 2.25),
    target: new THREE.Vector3(0.0, 2.38, 0.0),
  },
  earth: {
    label: '聚焦 · 地球与月球',
    focusKey: 'earth',
    pos: new THREE.Vector3(0.95, 2.85, 1.85),
    target: new THREE.Vector3(0.95, 2.38, 0.0),
  },
  jupiter: {
    label: '聚焦 · 木星与大红斑',
    focusKey: 'jupiter',
    pos: new THREE.Vector3(1.85, 2.95, 2.45),
    target: new THREE.Vector3(1.74, 2.38, 0.0),
  },
  saturn: {
    label: '聚焦 · 土星光环',
    focusKey: 'saturn',
    pos: new THREE.Vector3(2.35, 3.05, 2.85),
    target: new THREE.Vector3(2.16, 2.38, 0.0),
  },
  andromeda: {
    label: '聚焦 · 仙女座星系',
    focusKey: 'andromeda',
    pos: new THREE.Vector3(-1.35, 4.18, 0.15),
    target: new THREE.Vector3(-2.35, 3.62, -1.52),
  },
  sombrero: {
    label: '聚焦 · 草帽星系',
    focusKey: 'sombrero',
    pos: new THREE.Vector3(1.38, 4.12, 0.22),
    target: new THREE.Vector3(2.35, 3.68, -1.48),
  },
  whirlpool: {
    label: '聚焦 · 涡状星系',
    focusKey: 'whirlpool',
    pos: new THREE.Vector3(-1.32, 2.12, 3.12),
    target: new THREE.Vector3(-2.32, 1.38, 1.52),
  },
  orion: {
    label: '聚焦 · 猎户座星云',
    focusKey: 'orion',
    pos: new THREE.Vector3(1.32, 2.08, 3.08),
    target: new THREE.Vector3(2.28, 1.38, 1.48),
  },
};

function hash2(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

// ============================================================================
// CUSTOM HUBBLE-GRADE PINPOINT STARLIGHT SHADER (multi-size + twinkle + Big Bang expansion!)
// ============================================================================
const STARFIELD_VERTEX = `
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  uniform float uExpand;
  uniform float uPixelRatio;
  uniform float uBrightness;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vColor = color;
    // Smooth logarithmic spiral swirl during Big Bang contraction/expansion
    float swirl = (1.0 - uExpand) * 4.2;
    float cs = cos(swirl);
    float sn = sin(swirl);
    vec3 p = position * uExpand;
    vec3 swirled = vec3(p.x * cs - p.z * sn, p.y, p.x * sn + p.z * cs);

    vec4 mvPos = modelViewMatrix * vec4(swirled, 1.0);
    gl_Position = projectionMatrix * mvPos;

    vTwinkle = 0.78 + 0.22 * sin(uTime * 2.6 + aPhase);
    float distAtten = 280.0 / max(1.2, -mvPos.z);
    gl_PointSize = clamp(aSize * distAtten * uPixelRatio * (0.75 + 0.25 * uExpand), 1.4, 24.0);
  }
`;

const STARFIELD_FRAGMENT = `
  uniform float uBrightness;
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec2 d = gl_PointCoord - vec2(0.5);
    float r2 = dot(d, d);
    if (r2 > 0.25) discard;
    // Crisp white-hot stellar core + gossamer colored corona halo
    float core = exp(-r2 * 44.0);
    float halo = exp(-r2 * 9.5) * 0.58;
    float alpha = (core + halo) * vTwinkle * uOpacity;
    vec3 col = mix(vColor, vec3(1.0, 0.99, 0.96), clamp(core * 0.85, 0.0, 1.0)) * uBrightness;
    gl_FragColor = vec4(col, alpha);
  }
`;

// Feathered additive solar-storm plasma shockwave shader
const CME_WAVE_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CME_WAVE_FRAGMENT = `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0 || r < 0.25) discard;
    float ang = atan(p.y, p.x);
    float wisp = 0.65 + 0.35 * sin(ang * 9.0 + uTime * 3.0) * cos(ang * 5.0 - uTime * 2.2);
    float rim = exp(-pow((r - 0.86) * 11.0, 2.0));
    float trail = smoothstep(0.32, 0.86, r) * (1.0 - smoothstep(0.86, 1.0, r)) * 0.42;
    float a = (rim + trail) * wisp * uOpacity;
    vec3 col = mix(vec3(1.0, 0.48, 0.14), vec3(1.0, 0.92, 0.65), rim);
    gl_FragColor = vec4(col, a);
  }
`;

// Feathered volumetric comet tail shader
const COMET_TAIL_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const COMET_TAIL_FRAGMENT = `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    float along = 1.0 - vUv.y; // 0 at coma -> 1 at tip
    float edge = sin(vUv.x * 3.14159);
    float streak = 0.72 + 0.28 * sin(vUv.x * 22.0 + uTime * 5.0);
    float a = pow(1.0 - along, 1.65) * pow(edge, 1.4) * streak * 0.52;
    if (a < 0.01) discard;
    vec3 col = mix(vec3(0.85, 0.98, 1.0), vec3(0.28, 0.72, 1.0), along);
    gl_FragColor = vec4(col, a);
  }
`;

function createStarChartBaseTexture() {
  const w = 1024;
  const h = 768;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, w * 0.64);
  bg.addColorStop(0, '#0d1324');
  bg.addColorStop(0.55, '#070a14');
  bg.addColorStop(1, '#030408');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.5;

  ctx.strokeStyle = 'rgba(202, 168, 102, 0.22)';
  ctx.lineWidth = 1.4;
  for (const r of [90, 170, 250, 330, 410]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(130, 178, 255, 0.12)';
  ctx.lineWidth = 1;
  for (let a = 0; a < 12; a++) {
    const ang = (a / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * 65, cy + Math.sin(ang) * 65);
    ctx.lineTo(cx + Math.cos(ang) * 440, cy + Math.sin(ang) * 440);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(220, 186, 118, 0.34)';
  for (let d = 0; d < 72; d++) {
    const ang = (d / 72) * Math.PI * 2;
    const r0 = d % 6 === 0 ? 316 : 323;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
    ctx.lineTo(cx + Math.cos(ang) * 334, cy + Math.sin(ang) * 334);
    ctx.stroke();
  }
  for (let i = 0; i < 360; i++) {
    const sx = hash2(i, 1.7) * w;
    const sy = hash2(i, 2.9) * h;
    const r = 0.6 + hash2(i, 3.8) * 1.4;
    ctx.fillStyle = `rgba(185, 212, 255, ${0.15 + hash2(i, 4.9) * 0.36})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createPlanetTexture(kind) {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (kind === 'mercury') {
    ctx.fillStyle = '#9a958d';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 180; i++) {
      const cx = hash2(i, 1.1) * w;
      const cy = hash2(i, 2.2) * h;
      const r = 3 + hash2(i, 3.3) * 16;
      ctx.fillStyle = `rgba(72, 68, 64, ${0.22 + hash2(i, 4.4) * 0.30})`;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(205, 198, 188, 0.22)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  } else if (kind === 'venus') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ead4a6');
    g.addColorStop(0.3, '#dca965');
    g.addColorStop(0.55, '#f2d89f');
    g.addColorStop(0.8, '#cc904c');
    g.addColorStop(1, '#e8cb96');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      ctx.fillStyle = `rgba(255, 242, 206, ${0.08 + Math.abs(Math.sin(y * 0.08)) * 0.14})`;
      ctx.fillRect(0, y, w, 2.5);
    }
  } else if (kind === 'earth') {
    const og = ctx.createLinearGradient(0, 0, 0, h);
    og.addColorStop(0, '#1854a4');
    og.addColorStop(0.5, '#0e4596');
    og.addColorStop(1, '#164d98');
    ctx.fillStyle = og;
    ctx.fillRect(0, 0, w, h);

    const blobs = [
      [110, 96, 68, 42, '#438f48'],
      [148, 152, 42, 48, '#559c44'],
      [272, 92, 86, 44, '#4c8e48'],
      [288, 146, 52, 46, '#c8a662'],
      [378, 108, 72, 40, '#448a44'],
      [412, 174, 38, 28, '#be8c4c'],
    ];
    for (const [bx, by, rx, ry, col] of blobs) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(bx, by, rx, ry, 0.25, 0, Math.PI * 2);
      ctx.fill();
      for (let k = 0; k < 6; k++) {
        ctx.beginPath();
        ctx.ellipse(
          bx + (hash2(bx, k) - 0.5) * rx * 1.1,
          by + (hash2(by, k + 3) - 0.5) * ry * 1.1,
          rx * 0.42,
          ry * 0.45,
          k,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
    ctx.fillStyle = '#eff6ff';
    ctx.fillRect(0, 0, w, 16);
    ctx.fillRect(0, h - 16, w, 16);
  } else if (kind === 'earthClouds') {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const cx = hash2(i, 7.1) * w;
      const cy = 18 + hash2(i, 8.2) * (h - 36);
      const rx = 18 + hash2(i, 9.3) * 44;
      const ry = 4 + hash2(i, 10.4) * 10;
      const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
      cg.addColorStop(0, 'rgba(255,255,255,0.65)');
      cg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'mars') {
    const mg = ctx.createLinearGradient(0, 0, 0, h);
    mg.addColorStop(0, '#c8643a');
    mg.addColorStop(0.5, '#d87040');
    mg.addColorStop(1, '#a84c28');
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 110; i++) {
      const cx = hash2(i, 1.4) * w;
      const cy = 20 + hash2(i, 2.6) * (h - 40);
      const r = 6 + hash2(i, 3.8) * 26;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(116, 44, 22, 0.30)' : 'rgba(232, 134, 82, 0.24)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 1.4, r * 0.7, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f2e8df';
    ctx.fillRect(0, 0, w, 13);
    ctx.fillRect(0, h - 11, w, 11);
  } else if (kind === 'jupiter') {
    const bands = [
      '#c8a982', '#e8d6b8', '#b86842', '#eddcc0', '#d18e5a',
      '#f2e4cc', '#a85a38', '#e5cfa8', '#c6824e', '#e2d2b8',
    ];
    for (let y = 0; y < h; y++) {
      const idx = Math.floor((y / h) * bands.length) % bands.length;
      ctx.fillStyle = bands[idx];
      ctx.fillRect(0, y, w, 2);
      if (y % 4 === 0) {
        ctx.fillStyle = `rgba(255, 244, 225, ${0.08 + Math.abs(Math.sin(y * 0.14)) * 0.12})`;
        ctx.fillRect(0, y, w, 2);
      }
    }
    const grs = ctx.createRadialGradient(w * 0.62, h * 0.64, 3, w * 0.62, h * 0.64, 32);
    grs.addColorStop(0, '#c84226');
    grs.addColorStop(0.65, '#df633c');
    grs.addColorStop(1, 'rgba(218, 146, 98, 0)');
    ctx.fillStyle = grs;
    ctx.beginPath();
    ctx.ellipse(w * 0.62, h * 0.64, 34, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'saturn') {
    const bands = ['#d8c494', '#efe0b8', '#c9b07e', '#f5e8c6', '#bfa472', '#e8d8ae', '#d4bc8c'];
    for (let y = 0; y < h; y++) {
      const idx = Math.floor((y / h) * bands.length) % bands.length;
      ctx.fillStyle = bands[idx];
      ctx.fillRect(0, y, w, 2);
    }
  } else if (kind === 'uranus') {
    const ug = ctx.createLinearGradient(0, 0, 0, h);
    ug.addColorStop(0, '#a8ecf0');
    ug.addColorStop(0.5, '#76d4e0');
    ug.addColorStop(1, '#98e6ee');
    ctx.fillStyle = ug;
    ctx.fillRect(0, 0, w, h);
  } else if (kind === 'neptune') {
    const ng = ctx.createLinearGradient(0, 0, 0, h);
    ng.addColorStop(0, '#2a56c8');
    ng.addColorStop(0.45, '#1d44b8');
    ng.addColorStop(0.75, '#3468e0');
    ng.addColorStop(1, '#1e3fa8');
    ctx.fillStyle = ng;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(180, 220, 255, 0.34)';
    for (let i = 0; i < 16; i++) {
      ctx.fillRect(hash2(i, 1) * w, 30 + hash2(i, 2) * (h - 60), 32 + hash2(i, 3) * 60, 4);
    }
  } else {
    ctx.fillStyle = '#cfcfcc';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = 'rgba(110, 112, 118, 0.25)';
      ctx.beginPath();
      ctx.arc(hash2(i, 3) * w, hash2(i, 4) * h, 4 + hash2(i, 5) * 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSaturnRingTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  for (let x = 0; x < size; x++) {
    const t = x / size;
    let alpha = 0;
    let col = [232, 212, 170];
    if (t > 0.08 && t < 0.22) {
      alpha = 0.24 + Math.sin(t * 90) * 0.06;
      col = [180, 165, 138];
    } else if (t >= 0.22 && t < 0.62) {
      alpha = 0.78 + Math.sin(t * 140) * 0.14;
      col = [245, 228, 188];
    } else if (t >= 0.62 && t < 0.69) {
      alpha = 0.06;
      col = [78, 72, 64];
    } else if (t >= 0.69 && t < 0.94) {
      alpha = 0.60 + Math.cos(t * 160) * 0.12;
      col = [224, 206, 170];
    }
    ctx.fillStyle = `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${alpha.toFixed(3)})`;
    ctx.fillRect(x, 0, 2, 32);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const SUN_VERTEX = `
  varying vec3 vNormal;
  varying vec3 vPos;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SUN_FRAGMENT = `
  uniform float uTime;
  uniform float uStorm;
  varying vec3 vNormal;
  varying vec3 vPos;

  float sHash(vec3 p) {
    return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
  }
  float sNoise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    float n000 = sHash(i);
    float n100 = sHash(i + vec3(1,0,0));
    float n010 = sHash(i + vec3(0,1,0));
    float n110 = sHash(i + vec3(1,1,0));
    float n001 = sHash(i + vec3(0,0,1));
    float n101 = sHash(i + vec3(1,0,1));
    float n011 = sHash(i + vec3(0,1,1));
    float n111 = sHash(i + vec3(1,1,1));
    return mix(
      mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
      mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
      u.z
    );
  }

  void main() {
    vec3 p = normalize(vPos) * 4.5;
    float g1 = sNoise(p + vec3(uTime * 0.25, -uTime * 0.18, uTime * 0.15));
    float g2 = sNoise(p * 2.4 - vec3(uTime * 0.35, uTime * 0.22, 0.0));
    float gran = g1 * 0.6 + g2 * 0.4;

    vec3 deepOrange = vec3(0.95, 0.30, 0.05);
    vec3 brightGold = vec3(1.0, 0.78, 0.24);
    vec3 hotWhite = vec3(1.0, 0.98, 0.88);
    vec3 col = mix(deepOrange, brightGold, smoothstep(0.24, 0.72, gran));
    col = mix(col, hotWhite, smoothstep(0.68, 0.94, gran) * (0.68 + uStorm * 0.45));

    float limb = 1.0 - clamp(abs(vNormal.z), 0.0, 1.0);
    col += vec3(1.0, 0.56, 0.16) * pow(limb, 2.2) * (0.65 + uStorm * 0.7);
    gl_FragColor = vec4(col * (1.28 + uStorm * 0.42), 1.0);
  }
`;

export function createGalaxyWorld({
  assets,
  domElement,
  camera,
  controls,
  soundscape,
  onFeedback,
}) {
  const group = new THREE.Group();
  group.name = 'GalaxyWorld';

  const ownedTextures = [];
  const clickableObjects = [];
  const focusTargets = {};
  const starMaterials = [];

  const SOLAR_CENTER = new THREE.Vector3(0, 2.38, 0.0);

  function createStarPointMaterial(brightness = 1.15, opacity = 0.95) {
    const mat = new THREE.ShaderMaterial({
      vertexShader: STARFIELD_VERTEX,
      fragmentShader: STARFIELD_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uExpand: { value: 1.0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
        uBrightness: { value: brightness },
        uOpacity: { value: opacity },
      },
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    starMaterials.push(mat);
    return mat;
  }

  // =========================================================================
  // 1. OBSIDIAN STAR-CHART PEDESTAL BASE PLATE (y = 0.28 -> 0.42)
  // =========================================================================
  const innerW = TANK_WIDTH - 0.06;
  const innerD = TANK_DEPTH - 0.06;
  const chartTex = createStarChartBaseTexture();
  ownedTextures.push(chartTex);

  const baseMat = new THREE.MeshStandardMaterial({
    map: chartTex,
    emissiveMap: chartTex,
    emissive: new THREE.Color('#6b8ce8'),
    emissiveIntensity: 0.42,
    roughness: 0.35,
    metalness: 0.32,
  });
  const baseSideMat = new THREE.MeshStandardMaterial({
    color: '#0a0e1a',
    roughness: 0.5,
    metalness: 0.45,
  });
  const basePlate = new THREE.Mesh(
    new THREE.BoxGeometry(innerW, 0.14, innerD),
    [baseSideMat, baseSideMat, baseMat, baseSideMat, baseSideMat, baseSideMat]
  );
  basePlate.position.set(0, PLINTH_TOP_Y + 0.07, 0);
  basePlate.receiveShadow = true;
  group.add(basePlate);

  const brassAstrolabe = new THREE.Mesh(
    new THREE.TorusGeometry(2.38, 0.011, 8, 96),
    new THREE.MeshStandardMaterial({
      color: '#cfa963',
      emissive: new THREE.Color('#6e5120'),
      emissiveIntensity: 0.32,
      roughness: 0.28,
      metalness: 0.88,
    })
  );
  brassAstrolabe.rotation.x = Math.PI / 2;
  brassAstrolabe.position.set(0, PLINTH_TOP_Y + 0.18, 0);
  group.add(brassAstrolabe);

  // =========================================================================
  // 2. TRUE BIG BANG SINGULARITY (ONE PURE PINPOINT -> SHOCKWAVE -> ACCRETION DISK)
  // =========================================================================
  const singularityGroup = new THREE.Group();
  singularityGroup.position.copy(SOLAR_CENTER);

  // 2a. Pure single pinpoint of infinite density (literally ONE tiny brilliant point + crisp diffraction glint!)
  const singPointMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
    },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        // Razor-sharp white-hot pinpoint core
        float core = exp(-r * r * 180.0);
        // Subtle fine 4-point diffraction micro-glint
        float glintH = exp(-abs(p.y) * 48.0) * exp(-abs(p.x) * 6.5) * 0.55;
        float glintV = exp(-abs(p.x) * 48.0) * exp(-abs(p.y) * 6.5) * 0.55;
        float halo = exp(-r * r * 22.0) * 0.35;
        float pulse = 0.92 + 0.08 * sin(uTime * 11.0);
        float a = clamp((core + glintH + glintV + halo) * pulse * uOpacity, 0.0, 1.0);
        if (a < 0.005) discard;
        vec3 col = mix(vec3(0.76, 0.90, 1.0), vec3(1.0, 0.99, 0.95), clamp(core + halo, 0.0, 1.0)) * 1.6;
        gl_FragColor = vec4(col, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const singPointPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), singPointMat);
  singPointPlane.userData.skipGTAO = true;
  singularityGroup.add(singPointPlane);

  // 2b. Expanding 3D Big Bang Shockwave & Primordial Fireball Shell (erupts at t = 0.02 -> 0.36!)
  const bangShellMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uOpacity: { value: 0 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uProgress;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;
      void main() {
        float fres = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.2);
        float turb = 0.65 + 0.35 * sin(vLocalPos.x * 9.0 + uTime * 3.0) * cos(vLocalPos.y * 8.0 - uTime * 2.4) * sin(vLocalPos.z * 7.0);
        // Cools from blinding white -> molten gold -> fiery orange -> cosmic CMB magenta-violet!
        vec3 hotCol = vec3(1.0, 0.96, 0.85);
        vec3 midCol = vec3(1.0, 0.56, 0.18);
        vec3 coolCol = vec3(0.58, 0.28, 0.95);
        vec3 col = mix(hotCol, midCol, smoothstep(0.0, 0.45, uProgress));
        col = mix(col, coolCol, smoothstep(0.45, 1.0, uProgress));
        float a = (fres * 0.85 + 0.12) * turb * uOpacity;
        if (a < 0.005) discard;
        gl_FragColor = vec4(col * 1.35, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const bangShell = new THREE.Mesh(new THREE.SphereGeometry(1.0, 32, 24), bangShellMat);
  bangShell.userData.skipGTAO = true;
  singularityGroup.add(bangShell);

  // 2c. 1,400 Radial Big Bang Fireball Ejecta Particles (blast outward in 3D during inflation!)
  const BANG_PARTICLE_COUNT = 1400;
  const bangPos = new Float32Array(BANG_PARTICLE_COUNT * 3);
  const bangCol = new Float32Array(BANG_PARTICLE_COUNT * 3);
  const bangSz = new Float32Array(BANG_PARTICLE_COUNT);
  const bangPh = new Float32Array(BANG_PARTICLE_COUNT);
  const cFire1 = new THREE.Color('#fff5d4');
  const cFire2 = new THREE.Color('#ff7a30');
  const cFire3 = new THREE.Color('#b662ff');
  const cFireTmp = new THREE.Color();
  for (let i = 0; i < BANG_PARTICLE_COUNT; i++) {
    const th = hash2(i, 1.3) * Math.PI * 2;
    const ph = Math.acos(2 * hash2(i, 2.7) - 1);
    const rad = 0.45 + Math.pow(hash2(i, 3.9), 0.65) * 2.55;
    bangPos[i * 3] = rad * Math.sin(ph) * Math.cos(th);
    bangPos[i * 3 + 1] = rad * Math.cos(ph) * 0.68;
    bangPos[i * 3 + 2] = rad * Math.sin(ph) * Math.sin(th) * 0.82;
    const tCol = hash2(i, 4.8);
    cFireTmp.copy(cFire1).lerp(cFire2, Math.min(1, tCol * 1.4)).lerp(cFire3, Math.max(0, tCol * 1.5 - 0.5));
    bangCol[i * 3] = cFireTmp.r;
    bangCol[i * 3 + 1] = cFireTmp.g;
    bangCol[i * 3 + 2] = cFireTmp.b;
    bangSz[i] = 0.018 + Math.pow(hash2(i, 5.6), 2.4) * 0.052;
    bangPh[i] = hash2(i, 6.4) * Math.PI * 2;
  }
  const bangGeo = new THREE.BufferGeometry();
  bangGeo.setAttribute('position', new THREE.BufferAttribute(bangPos, 3));
  bangGeo.setAttribute('color', new THREE.BufferAttribute(bangCol, 3));
  bangGeo.setAttribute('aSize', new THREE.BufferAttribute(bangSz, 1));
  bangGeo.setAttribute('aPhase', new THREE.BufferAttribute(bangPh, 1));
  const bangParticlesMat = createStarPointMaterial(1.45, 0.0);
  const bangParticles = new THREE.Points(bangGeo, bangParticlesMat);
  singularityGroup.add(bangParticles);

  // 2d. Swirling Golden Protoplanetary Solar Accretion Disk (condenses at t = 0.48 -> 0.86 before planets form!)
  const protoDiskMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0 || r < 0.06) discard;
        float ang = atan(p.y, p.x);
        float spiral = 0.55 + 0.45 * sin(ang * 3.0 - r * 14.0 + uTime * 2.6);
        float rings = 0.72 + 0.28 * cos(r * 28.0 - uTime * 1.4);
        float radial = smoothstep(0.06, 0.22, r) * (1.0 - smoothstep(0.45, 1.0, r));
        float a = radial * spiral * rings * uOpacity;
        if (a < 0.005) discard;
        vec3 col = mix(vec3(1.0, 0.84, 0.42), vec3(0.88, 0.44, 0.16), r);
        gl_FragColor = vec4(col, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const protoDisk = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.8), protoDiskMat);
  protoDisk.rotation.set(-Math.PI / 2 + 0.14, 0, -0.06);
  protoDisk.userData.skipGTAO = true;
  singularityGroup.add(protoDisk);

  // Primordial cosmic web clouds (visible in 炽 · Cosmic Dawn!)
  const primordialClouds = [];
  const primSpecs = [
    [0, 0, 0, 3.0, '#ff5aa8', 0.22],
    [-0.95, 0.32, -0.5, 2.4, '#5e8eff', 0.20],
    [0.95, -0.25, 0.45, 2.5, '#ff9e42', 0.20],
    [0.15, 0.42, 0.75, 2.2, '#aa5cff', 0.18],
  ];
  for (const [px, py, pz, sc, hex, op] of primSpecs) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: assets.softGlow,
        color: hex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    sp.position.set(px, py, pz);
    sp.scale.setScalar(sc);
    sp.userData = { baseOpacity: op, baseScale: sc, skipGTAO: true };
    singularityGroup.add(sp);
    primordialClouds.push(sp);
  }

  singularityGroup.visible = false;
  group.add(singularityGroup);

  // =========================================================================
  // 3. HUBBLE-GRADE MILKY WAY BARRED SPIRAL GALAXY (6,600 multi-size stars)
  // =========================================================================
  const milkyWayGroup = new THREE.Group();
  milkyWayGroup.position.copy(SOLAR_CENTER);
  milkyWayGroup.rotation.set(0.24, 0.0, -0.14);

  const MW_STAR_COUNT = 6600;
  const mwPos = new Float32Array(MW_STAR_COUNT * 3);
  const mwCol = new Float32Array(MW_STAR_COUNT * 3);
  const mwSizes = new Float32Array(MW_STAR_COUNT);
  const mwPhases = new Float32Array(MW_STAR_COUNT);

  const cCoreGold = new THREE.Color('#ffe8b6');
  const cMidBlue = new THREE.Color('#78bcff');
  const cOuterViolet = new THREE.Color('#b486ff');
  const cPinkNeb = new THREE.Color('#ff7ec4');
  const cTmp = new THREE.Color();

  for (let i = 0; i < MW_STAR_COUNT; i++) {
    const isHalo = i >= 5200;
    let x, y, z;
    if (isHalo) {
      x = (hash2(i, 1.2) * 2 - 1) * 3.18;
      y = (hash2(i, 2.3) * 2 - 1) * 1.98;
      z = (hash2(i, 3.4) * 2 - 1) * 2.38;
      cTmp.setHSL(0.57 + (hash2(i, 4.5) - 0.5) * 0.24, 0.42, 0.80 + hash2(i, 5.6) * 0.2);
      mwSizes[i] = 0.018 + Math.pow(hash2(i, 6.7), 3.0) * 0.055;
    } else {
      const arm = i % 4;
      const frac = Math.pow(hash2(i, 1.5), 0.88);
      const r = 0.16 + frac * 2.95;
      const spiralAng = (arm / 4) * Math.PI * 2 + r * 1.68;
      const spread = (hash2(i, 2.7) - 0.5) * (0.55 + frac * 0.65);
      // Slight barred core elongation near center
      const barStretch = r < 0.7 ? 1.25 : 1.0;
      x = Math.cos(spiralAng + spread) * r * barStretch;
      z = Math.sin(spiralAng + spread) * r * 0.80;
      y = (hash2(i, 3.9) - 0.5) * (0.42 * (1 - frac * 0.62));

      cTmp.copy(cCoreGold).lerp(arm % 2 === 0 ? cMidBlue : cOuterViolet, THREE.MathUtils.clamp(frac * 1.2, 0, 1));
      if (hash2(i, 8.1) > 0.92 && frac > 0.25) cTmp.lerp(cPinkNeb, 0.72); // H-II star-forming pink knots!
      mwSizes[i] = 0.016 + Math.pow(hash2(i, 7.2), 2.8) * 0.058;
    }
    mwPos[i * 3] = x;
    mwPos[i * 3 + 1] = y;
    mwPos[i * 3 + 2] = z;
    mwCol[i * 3] = cTmp.r;
    mwCol[i * 3 + 1] = cTmp.g;
    mwCol[i * 3 + 2] = cTmp.b;
    mwPhases[i] = hash2(i, 9.4) * Math.PI * 2;
  }
  const mwGeo = new THREE.BufferGeometry();
  mwGeo.setAttribute('position', new THREE.BufferAttribute(mwPos, 3));
  mwGeo.setAttribute('color', new THREE.BufferAttribute(mwCol, 3));
  mwGeo.setAttribute('aSize', new THREE.BufferAttribute(mwSizes, 1));
  mwGeo.setAttribute('aPhase', new THREE.BufferAttribute(mwPhases, 1));
  const mwMat = createStarPointMaterial(1.25, 0.92);
  const mwStars = new THREE.Points(mwGeo, mwMat);
  milkyWayGroup.add(mwStars);

  // Subtle gossamer translucent spiral arm nebula dust (low opacity so stars stay razor crisp!)
  const nebulaSprites = [];
  const mwClouds = [
    [-1.25, 0.04, -0.62, 2.4, 0.95, '#3b5cd8', 0.11],
    [1.32, -0.04, 0.62, 2.5, 0.95, '#7c3ed4', 0.10],
    [-0.95, 0.10, 0.95, 2.0, 0.85, '#2ea4e8', 0.10],
    [1.05, -0.08, -0.92, 2.1, 0.85, '#c84a98', 0.10],
  ];
  for (const [nx, ny, nz, sx, sy, hex, op] of mwClouds) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: assets.softGlow,
        color: hex,
        transparent: true,
        opacity: op,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    sp.position.set(nx, ny, nz);
    sp.scale.set(sx, sy, 1);
    sp.userData = { baseOpacity: op, skipGTAO: true };
    milkyWayGroup.add(sp);
    nebulaSprites.push(sp);
  }
  group.add(milkyWayGroup);

  // =========================================================================
  // 4. HERO CENTERPIECE: THE COMPLETE SOLAR SYSTEM (Sun + All 8 Planets!)
  // =========================================================================
  const solarGroup = new THREE.Group();
  solarGroup.position.copy(SOLAR_CENTER);
  solarGroup.rotation.set(0.14, 0, -0.06);
  group.add(solarGroup);

  // 4a. The Sun (Animated Plasma Shader + 3D Looping Solar Prominences + Soft Corona)
  const sunUniforms = { uTime: { value: 0 }, uStorm: { value: 0 } };
  const sunMat = new THREE.ShaderMaterial({
    vertexShader: SUN_VERTEX,
    fragmentShader: SUN_FRAGMENT,
    uniforms: sunUniforms,
  });
  const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(0.27, 32, 24), sunMat);
  sunMesh.name = 'Sun';
  sunMesh.userData = { focusKey: 'sun', title: '太阳 · 太阳系中心恒星（表面约 5500°C）', zoomDist: 1.35 };
  solarGroup.add(sunMesh);
  clickableObjects.push(sunMesh);
  focusTargets.sun = { obj: sunMesh, zoomDist: 1.42, yLift: 0.38, title: sunMesh.userData.title };

  // 3D Looping Glowing Solar Prominence Magnetic Arcs!
  const promMat = new THREE.MeshBasicMaterial({
    color: '#ff9a2e',
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const promArcs = [];
  for (let i = 0; i < 4; i++) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.008, 8, 24, Math.PI), promMat);
    const phi = (i / 4) * Math.PI * 2 + 0.4;
    arc.position.set(Math.cos(phi) * 0.24, (i % 2 === 0 ? 1 : -1) * 0.06, Math.sin(phi) * 0.24);
    arc.rotation.set(0.4 * i, -phi + Math.PI / 2, -Math.PI / 2);
    arc.userData.skipGTAO = true;
    sunMesh.add(arc);
    promArcs.push(arc);
  }

  const sunCoronaInner = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: assets.softGlow,
      color: '#ffcf64',
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sunCoronaInner.scale.setScalar(1.02);
  sunCoronaInner.userData.skipGTAO = true;
  sunMesh.add(sunCoronaInner);

  const sunCoronaOuter = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: assets.softGlow,
      color: '#ff7b24',
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sunCoronaOuter.scale.setScalar(1.78);
  sunCoronaOuter.userData.skipGTAO = true;
  sunMesh.add(sunCoronaOuter);

  const solarLight = new THREE.PointLight('#fff1d0', 4.8, 13.0, 1.15);
  solarGroup.add(solarLight);

  // Feathered Additive Solar Storm Coronal Shockwave Discs
  const cmeWaves = [];
  for (let i = 0; i < 3; i++) {
    const cmeMat = new THREE.ShaderMaterial({
      vertexShader: CME_WAVE_VERTEX,
      fragmentShader: CME_WAVE_FRAGMENT,
      uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const wMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), cmeMat);
    wMesh.rotation.x = -Math.PI / 2;
    wMesh.userData = { phase: i / 3, skipGTAO: true };
    wMesh.visible = false;
    solarGroup.add(wMesh);
    cmeWaves.push(wMesh);
  }

  // 4b. All 8 Major Planets (Mercury, Venus, Earth+Clouds+Moon, Mars, Jupiter+Moons, Saturn+Rings+Titan, Uranus+Ring, Neptune)
  const planetSpecs = [
    { key: 'mercury', name: '水星 · 距日最近的岩质行星', r: 0.048, orbit: 0.48, speed: 1.55, tilt: 0.03, spin: 0.5, phase: 0.4, zoomDist: 0.62 },
    { key: 'venus', name: '金星 · 炽热浓云的晨昏启明星', r: 0.068, orbit: 0.68, speed: 1.15, tilt: 3.09, spin: -0.25, phase: 2.1, zoomDist: 0.68 },
    { key: 'earth', name: '地球与月球 · 蔚蓝生命摇篮', r: 0.086, orbit: 0.94, speed: 0.85, tilt: 0.41, spin: 1.35, phase: 0.9, zoomDist: 0.72, hasMoon: true, hasClouds: true, hasAtmo: '#56b4ff', hasAurora: true },
    { key: 'mars', name: '火星 · 赤色沙海与奥林帕斯山', r: 0.064, orbit: 1.20, speed: 0.66, tilt: 0.44, spin: 1.2, phase: 3.8, zoomDist: 0.68 },
    { key: 'jupiter', name: '木星 · 太阳系巨无霸与大红斑', r: 0.185, orbit: 1.74, speed: 0.38, tilt: 0.05, spin: 2.2, phase: 5.1, zoomDist: 1.08, hasGalilean: true, hasAurora: true },
    { key: 'saturn', name: '土星 · 璀璨冰晶光环与卡西尼环缝', r: 0.155, orbit: 2.16, speed: 0.28, tilt: 0.46, spin: 1.9, phase: 1.7, zoomDist: 1.18, hasSaturnRing: true, hasAurora: true },
    { key: 'uranus', name: '天王星 · 躺着公转的青蓝冰巨星', r: 0.108, orbit: 2.50, speed: 0.20, tilt: 1.68, spin: -1.4, phase: 4.3, zoomDist: 0.88, hasUranusRing: true },
    { key: 'neptune', name: '海王星 · 深蓝风暴边缘行星', r: 0.105, orbit: 2.78, speed: 0.15, tilt: 0.49, spin: 1.5, phase: 2.9, zoomDist: 0.88 },
  ];

  const planets = [];
  const orbitLines = [];
  const auroraMeshes = [];

  for (const spec of planetSpecs) {
    const orbitPts = [];
    for (let s = 0; s <= 96; s++) {
      const a = (s / 96) * Math.PI * 2;
      orbitPts.push(new THREE.Vector3(Math.cos(a) * spec.orbit, 0, Math.sin(a) * spec.orbit * 0.88));
    }
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPts);
    const baseOrbitOpacity = spec.key === 'earth' ? 0.34 : 0.15;
    const orbitLine = new THREE.Line(
      orbitGeo,
      new THREE.LineBasicMaterial({
        color: spec.key === 'earth' ? '#6cc8ff' : '#8da8d8',
        transparent: true,
        opacity: baseOrbitOpacity,
        depthWrite: false,
      })
    );
    orbitLine.userData.baseOpacity = baseOrbitOpacity;
    solarGroup.add(orbitLine);
    orbitLines.push(orbitLine);

    const pPivot = new THREE.Group();
    const pTex = createPlanetTexture(spec.key);
    ownedTextures.push(pTex);
    const pMat = new THREE.MeshStandardMaterial({
      map: pTex,
      roughness: spec.key === 'earth' ? 0.42 : 0.72,
      metalness: 0.06,
      emissive: new THREE.Color(spec.key === 'earth' ? '#0e284c' : '#141422'),
      emissiveIntensity: 0.28,
    });
    const pMesh = new THREE.Mesh(new THREE.SphereGeometry(spec.r, 28, 22), pMat);
    pMesh.rotation.z = spec.tilt;
    pMesh.userData = { focusKey: spec.key, title: spec.name, zoomDist: spec.zoomDist };
    pPivot.add(pMesh);

    // Separate rotating 3D cloud shell for Earth!
    let cloudMesh = null;
    if (spec.hasClouds) {
      const cTex = createPlanetTexture('earthClouds');
      ownedTextures.push(cTex);
      cloudMesh = new THREE.Mesh(
        new THREE.SphereGeometry(spec.r * 1.035, 24, 18),
        new THREE.MeshStandardMaterial({
          map: cTex,
          transparent: true,
          opacity: 0.78,
          roughness: 0.8,
          depthWrite: false,
        })
      );
      pMesh.add(cloudMesh);
    }

    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(Math.max(spec.r * 1.9, 0.16), 10, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitSphere.userData = { focusKey: spec.key, title: spec.name, zoomDist: spec.zoomDist };
    pPivot.add(hitSphere);
    clickableObjects.push(hitSphere);

    let moonPivot = null;
    if (spec.hasAtmo) {
      const atmoMesh = new THREE.Mesh(
        new THREE.SphereGeometry(spec.r * 1.11, 22, 16),
        new THREE.MeshBasicMaterial({
          color: spec.hasAtmo,
          transparent: true,
          opacity: 0.20,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      atmoMesh.userData.skipGTAO = true;
      pPivot.add(atmoMesh);
    }
    if (spec.hasMoon) {
      moonPivot = new THREE.Group();
      const mTex = createPlanetTexture('moon');
      ownedTextures.push(mTex);
      const moonMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.026, 12, 10),
        new THREE.MeshStandardMaterial({ map: mTex, roughness: 0.85 })
      );
      moonMesh.position.set(0.165, 0.015, 0);
      moonPivot.add(moonMesh);
      pPivot.add(moonPivot);
    }

    let galileanPivot = null;
    if (spec.hasGalilean) {
      galileanPivot = new THREE.Group();
      const io = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), new THREE.MeshStandardMaterial({ color: '#f0cf68', roughness: 0.7 }));
      io.position.set(0.28, 0.02, 0);
      const europa = new THREE.Mesh(new THREE.SphereGeometry(0.020, 8, 8), new THREE.MeshStandardMaterial({ color: '#dce8f5', roughness: 0.4 }));
      europa.position.set(-0.35, -0.02, 0.08);
      galileanPivot.add(io, europa);
      pPivot.add(galileanPivot);
    }

    let titanPivot = null;
    if (spec.hasSaturnRing) {
      const ringTex = createSaturnRingTexture();
      ownedTextures.push(ringTex);
      const rGeo = new THREE.RingGeometry(spec.r * 1.32, spec.r * 2.52, 72);
      const rPos = rGeo.attributes.position;
      const rUv = rGeo.attributes.uv;
      for (let k = 0; k < rPos.count; k++) {
        const rad = Math.hypot(rPos.getX(k), rPos.getY(k));
        const u = (rad - spec.r * 1.32) / (spec.r * 2.52 - spec.r * 1.32);
        rUv.setXY(k, THREE.MathUtils.clamp(u, 0, 1), 0.5);
      }
      const rMat = new THREE.MeshStandardMaterial({
        map: ringTex,
        transparent: true,
        opacity: 0.94,
        side: THREE.DoubleSide,
        roughness: 0.48,
        emissive: new THREE.Color('#7a6540'),
        emissiveIntensity: 0.28,
      });
      const sRing = new THREE.Mesh(rGeo, rMat);
      sRing.rotation.x = Math.PI / 2;
      pMesh.add(sRing);

      // Orbiting orange moon Titan!
      titanPivot = new THREE.Group();
      const titan = new THREE.Mesh(
        new THREE.SphereGeometry(0.026, 10, 8),
        new THREE.MeshStandardMaterial({ color: '#e6a856', roughness: 0.6 })
      );
      titan.position.set(spec.r * 3.05, 0.03, 0);
      titanPivot.add(titan);
      pPivot.add(titanPivot);
    }

    if (spec.hasUranusRing) {
      const uRing = new THREE.Mesh(
        new THREE.RingGeometry(spec.r * 1.38, spec.r * 1.72, 40),
        new THREE.MeshBasicMaterial({
          color: '#a8f0ff',
          transparent: true,
          opacity: 0.36,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      uRing.rotation.x = Math.PI / 2;
      pMesh.add(uRing);
    }

    if (spec.hasAurora) {
      const au = new THREE.Mesh(
        new THREE.TorusGeometry(spec.r * 0.56, spec.r * 0.11, 8, 24),
        new THREE.MeshBasicMaterial({
          color: spec.key === 'earth' ? '#4cff9c' : '#88a8ff',
          transparent: true,
          opacity: 0.0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      au.rotation.x = Math.PI / 2;
      au.position.y = spec.r * 0.93;
      au.userData.skipGTAO = true;
      pMesh.add(au);
      auroraMeshes.push(au);
    }

    solarGroup.add(pPivot);
    planets.push({
      spec,
      pivot: pPivot,
      mesh: pMesh,
      cloudMesh,
      moonPivot,
      galileanPivot,
      titanPivot,
      angle: spec.phase,
    });
    focusTargets[spec.key] = { obj: pPivot, zoomDist: spec.zoomDist, yLift: spec.zoomDist * 0.30, title: spec.name, radius: spec.r };
  }

  // 4c. Instanced Asteroid Belt between Mars & Jupiter (260 rocky bodies)
  const ASTEROID_COUNT = 260;
  const astGeo = new THREE.DodecahedronGeometry(0.017, 0);
  const astMat = new THREE.MeshStandardMaterial({ color: '#9c9286', roughness: 0.88, metalness: 0.12 });
  const asteroidBelt = new THREE.InstancedMesh(astGeo, astMat, ASTEROID_COUNT);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < ASTEROID_COUNT; i++) {
    const a = hash2(i, 1.3) * Math.PI * 2;
    const rad = 1.36 + hash2(i, 2.5) * 0.22;
    const ay = (hash2(i, 3.7) - 0.5) * 0.10;
    dummy.position.set(Math.cos(a) * rad, ay, Math.sin(a) * rad * 0.88);
    dummy.rotation.set(i, i * 0.7, i * 1.3);
    const sc = 0.50 + hash2(i, 4.9) * 1.1;
    dummy.scale.set(sc * 1.2, sc * 0.8, sc);
    dummy.updateMatrix();
    asteroidBelt.setMatrixAt(i, dummy.matrix);
  }
  asteroidBelt.instanceMatrix.needsUpdate = true;
  solarGroup.add(asteroidBelt);

  // 4d. Orbiting Halley Comet with Feathered Shader Plasma Tail
  const cometGroup = new THREE.Group();
  const cometCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.026, 10, 8),
    new THREE.MeshBasicMaterial({ color: '#ecfbff' })
  );
  const cometGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: assets.softGlow,
      color: '#6ce8ff',
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  cometGlow.scale.setScalar(0.22);
  const cometTailMat = new THREE.ShaderMaterial({
    vertexShader: COMET_TAIL_VERTEX,
    fragmentShader: COMET_TAIL_FRAGMENT,
    uniforms: { uTime: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const tailGeo = new THREE.PlaneGeometry(0.12, 0.64);
  tailGeo.rotateX(Math.PI / 2);
  tailGeo.translate(0, 0, 0.32);
  const tailPlane1 = new THREE.Mesh(tailGeo, cometTailMat);
  tailPlane1.userData.skipGTAO = true;
  const tailPlane2 = new THREE.Mesh(tailGeo, cometTailMat);
  tailPlane2.rotation.z = Math.PI / 2;
  tailPlane2.userData.skipGTAO = true;
  cometGroup.add(cometCore, cometGlow, tailPlane1, tailPlane2);
  solarGroup.add(cometGroup);

  // Subtle 3D Golden Targeting Reticle around whichever Planet/Galaxy is zoomed in!
  const reticleRing = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.0, 48),
    new THREE.MeshBasicMaterial({
      color: '#f2ca78',
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  reticleRing.visible = false;
  reticleRing.userData.skipGTAO = true;
  group.add(reticleRing);

  // =========================================================================
  // 5. 4 HUBBLE-GRADE ZOOMABLE NEIGHBORING GALAXIES & NEBULAE (各个星系可放大!)
  // =========================================================================
  const subGalaxies = [];

  function buildHubbleSpiralGalaxy({ key, title, homePos, tilt, radius, arms, count, coreCol, armCol1, armCol2, hasCompanion = false, isSombrero = false }) {
    const g = new THREE.Group();
    g.position.copy(homePos);
    g.rotation.set(tilt[0], tilt[1], tilt[2]);

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    const c0 = new THREE.Color(coreCol);
    const c1 = new THREE.Color(armCol1);
    const c2 = new THREE.Color(armCol2);
    const cH2 = new THREE.Color('#ff72b8');
    const ct = new THREE.Color();

    for (let i = 0; i < count; i++) {
      // Exponential radial concentration creates a naturally luminous gossamer galactic core (NO giant opaque ball!)
      const isBulge = i < count * 0.34;
      let x, y, z, frac;
      if (isBulge) {
        const br = Math.pow(hash2(i, 1.2), 1.9) * radius * 0.44;
        const th = hash2(i, 2.3) * Math.PI * 2;
        const ph = Math.acos(2 * hash2(i, 3.4) - 1);
        x = br * Math.sin(ph) * Math.cos(th);
        y = br * Math.cos(ph) * (isSombrero ? 0.56 : 0.36);
        z = br * Math.sin(ph) * Math.sin(th);
        frac = br / radius;
        ct.copy(c0).lerp(c1, frac * 0.45);
        sizes[i] = 0.015 + Math.pow(hash2(i, 5.1), 2.2) * 0.036;
      } else {
        frac = 0.14 + Math.pow(hash2(i, 1.9), 0.85) * 0.86;
        const r = frac * radius;
        const armIdx = i % arms;
        const wind = isSombrero ? 3.8 : 4.8;
        const scatter = (hash2(i, 2.8) - 0.5) * (isSombrero ? 1.45 : 0.68 + frac * 0.52);
        const ang = (armIdx / arms) * Math.PI * 2 + r * wind + scatter;
        const ySpread = isSombrero ? 0.06 * (1 - frac * 0.4) : 0.045 * (1 - frac * 0.6);
        x = Math.cos(ang) * r;
        y = (hash2(i, 3.7) - 0.5) * ySpread;
        z = Math.sin(ang) * r;
        ct.copy(c0).lerp(armIdx % 2 === 0 ? c1 : c2, THREE.MathUtils.clamp((frac - 0.12) * 1.25, 0, 1));
        if (!isSombrero && hash2(i, 7.7) > 0.93) ct.lerp(cH2, 0.72);
        sizes[i] = 0.014 + Math.pow(hash2(i, 5.9), 2.8) * 0.044;
      }

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      colors[i * 3] = ct.r;
      colors[i * 3 + 1] = ct.g;
      colors[i * 3 + 2] = ct.b;
      phases[i] = hash2(i, 8.8) * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    const mat = createStarPointMaterial(1.32, 0.94);
    const pts = new THREE.Points(geo, mat);
    g.add(pts);

    // Delicate soft inner core haze (small & translucent — never looks like a hard ball!)
    const coreGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: assets.softGlow,
        color: coreCol,
        transparent: true,
        opacity: 0.44,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    coreGlow.scale.setScalar(radius * 0.48);
    coreGlow.userData.skipGTAO = true;
    g.add(coreGlow);

    // Iconic dark equatorial dust lane for Sombrero Galaxy (M104)
    if (isSombrero) {
      const dustRing = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.68, radius * 1.04, 56),
        new THREE.MeshBasicMaterial({
          color: '#1e100a',
          transparent: true,
          opacity: 0.68,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      dustRing.rotation.x = Math.PI / 2;
      g.add(dustRing);
    }

    // Companion dwarf galaxy NGC 5195 for Whirlpool (M51)
    if (hasCompanion) {
      const compPos = new Float32Array(260 * 3);
      const compCol = new Float32Array(260 * 3);
      const compSz = new Float32Array(260);
      const compPh = new Float32Array(260);
      const cComp = new THREE.Color('#ffdca4');
      for (let i = 0; i < 260; i++) {
        const cr = Math.pow(hash2(i, 3.1), 1.7) * 0.22;
        const a = hash2(i, 4.2) * Math.PI * 2;
        compPos[i * 3] = radius * 1.02 + Math.cos(a) * cr;
        compPos[i * 3 + 1] = (hash2(i, 5.3) - 0.5) * 0.04;
        compPos[i * 3 + 2] = 0.14 + Math.sin(a) * cr;
        compCol[i * 3] = cComp.r;
        compCol[i * 3 + 1] = cComp.g;
        compCol[i * 3 + 2] = cComp.b;
        compSz[i] = 0.015 + hash2(i, 6.4) * 0.028;
        compPh[i] = i;
      }
      const cGeo = new THREE.BufferGeometry();
      cGeo.setAttribute('position', new THREE.BufferAttribute(compPos, 3));
      cGeo.setAttribute('color', new THREE.BufferAttribute(compCol, 3));
      cGeo.setAttribute('aSize', new THREE.BufferAttribute(compSz, 1));
      cGeo.setAttribute('aPhase', new THREE.BufferAttribute(compPh, 1));
      g.add(new THREE.Points(cGeo, mat));
    }

    const collider = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 0.95, 10, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    collider.userData = { focusKey: key, title, zoomDist: 1.38 };
    g.add(collider);
    clickableObjects.push(collider);

    group.add(g);
    subGalaxies.push({ group: g, pts, mat, coreGlow, homePos: homePos.clone(), spin: isSombrero ? 0.14 : 0.22 });
    focusTargets[key] = { obj: g, zoomDist: 1.38, yLift: 0.36, title, radius: radius * 0.72 };
  }

  // 1) Andromeda Galaxy (M31)
  buildHubbleSpiralGalaxy({
    key: 'andromeda',
    title: '仙女座星系 M31 · 距银河系 254 万光年的巨型旋涡星系',
    homePos: new THREE.Vector3(-2.35, 3.62, -1.52),
    tilt: [0.58, 0.25, -0.42],
    radius: 0.74,
    arms: 2,
    count: 1500,
    coreCol: '#fff0cc',
    armCol1: '#6eb8ff',
    armCol2: '#b28cff',
  });

  // 2) Sombrero Galaxy (M104)
  buildHubbleSpiralGalaxy({
    key: 'sombrero',
    title: '草帽星系 M104 · 耀眼星系核与标志性暗尘埃环',
    homePos: new THREE.Vector3(2.35, 3.68, -1.48),
    tilt: [0.22, -0.35, 0.26],
    radius: 0.66,
    arms: 2,
    count: 1300,
    coreCol: '#fff4d8',
    armCol1: '#f0ba6a',
    armCol2: '#8ec0ff',
    isSombrero: true,
  });

  // 3) Whirlpool Galaxy (M51 + NGC 5195)
  buildHubbleSpiralGalaxy({
    key: 'whirlpool',
    title: '涡状星系 M51 · 经典双旋臂与伴星系潮汐桥',
    homePos: new THREE.Vector3(-2.32, 1.38, 1.52),
    tilt: [0.85, 0.35, 0.22],
    radius: 0.60,
    arms: 2,
    count: 1400,
    coreCol: '#ffead8',
    armCol1: '#42e8ff',
    armCol2: '#e268ff',
    hasCompanion: true,
  });

  // 4) Orion Nebula & Newborn Star Nursery (M42)
  const orionHome = new THREE.Vector3(2.28, 1.38, 1.48);
  const orionGroup = new THREE.Group();
  orionGroup.position.copy(orionHome);
  const orionLayers = [
    [0, 0, 0, 1.25, '#d83a96', 0.28],
    [-0.22, 0.16, 0.14, 0.92, '#42b8ff', 0.26],
    [0.22, -0.12, -0.12, 0.88, '#ff9c3c', 0.24],
    [-0.08, -0.16, 0.18, 0.78, '#9848ff', 0.24],
    [0.04, 0.05, 0.06, 0.42, '#fff0e6', 0.42],
  ];
  const orionSprites = [];
  for (const [ox, oy, oz, sc, hex, op] of orionLayers) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: assets.softGlow,
        color: hex,
        transparent: true,
        opacity: op,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    sp.position.set(ox, oy, oz);
    sp.scale.setScalar(sc);
    sp.userData = { baseOpacity: op, skipGTAO: true };
    orionGroup.add(sp);
    orionSprites.push(sp);
  }
  const oStarCount = 620;
  const oPos = new Float32Array(oStarCount * 3);
  const oCol = new Float32Array(oStarCount * 3);
  const oSz = new Float32Array(oStarCount);
  const oPh = new Float32Array(oStarCount);
  for (let i = 0; i < oStarCount; i++) {
    const rad = Math.pow(hash2(i, 1.1), 1.35) * 0.58;
    const th = hash2(i, 2.2) * Math.PI * 2;
    const ph = Math.acos(2 * hash2(i, 3.3) - 1);
    oPos[i * 3] = rad * Math.sin(ph) * Math.cos(th);
    oPos[i * 3 + 1] = rad * Math.cos(ph);
    oPos[i * 3 + 2] = rad * Math.sin(ph) * Math.sin(th);
    cTmp.setHSL(0.56 + (hash2(i, 4.4) - 0.5) * 0.48, 0.72, 0.82);
    oCol[i * 3] = cTmp.r;
    oCol[i * 3 + 1] = cTmp.g;
    oCol[i * 3 + 2] = cTmp.b;
    oSz[i] = 0.016 + Math.pow(hash2(i, 5.5), 2.4) * 0.048;
    oPh[i] = hash2(i, 6.6) * Math.PI * 2;
  }
  const oGeo = new THREE.BufferGeometry();
  oGeo.setAttribute('position', new THREE.BufferAttribute(oPos, 3));
  oGeo.setAttribute('color', new THREE.BufferAttribute(oCol, 3));
  oGeo.setAttribute('aSize', new THREE.BufferAttribute(oSz, 1));
  oGeo.setAttribute('aPhase', new THREE.BufferAttribute(oPh, 1));
  orionGroup.add(new THREE.Points(oGeo, createStarPointMaterial(1.35, 0.94)));
  const orionHit = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 10, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  orionHit.userData = { focusKey: 'orion', title: '猎户座大星云 M42 · 恒星诞生的绚烂星云摇篮', zoomDist: 1.38 };
  orionGroup.add(orionHit);
  clickableObjects.push(orionHit);
  group.add(orionGroup);
  focusTargets.orion = { obj: orionGroup, zoomDist: 1.38, yLift: 0.34, title: orionHit.userData.title, radius: 0.52 };

  // =========================================================================
  // 6. COSMIC WEATHER EFFECTS: METEOR SHOWER & STARDUST BRUSH
  // =========================================================================
  const METEOR_COUNT = 24;
  const meteorPos = new Float32Array(METEOR_COUNT * 6);
  const meteors = [];
  for (let i = 0; i < METEOR_COUNT; i++) {
    meteors.push({
      x: (Math.random() * 2 - 1) * 3.1,
      y: 1.2 + Math.random() * 3.2,
      z: (Math.random() * 2 - 1) * 2.3,
      vx: 3.2 + Math.random() * 2.2,
      vy: -(1.4 + Math.random() * 1.1),
      vz: (Math.random() - 0.5) * 1.2,
    });
  }
  const meteorGeo = new THREE.BufferGeometry();
  meteorGeo.setAttribute('position', new THREE.BufferAttribute(meteorPos, 3));
  const meteorMat = new THREE.LineBasicMaterial({
    color: '#d8f4ff',
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const meteorLines = new THREE.LineSegments(meteorGeo, meteorMat);
  meteorLines.visible = false;
  group.add(meteorLines);

  const DUST_COUNT = 96;
  const dustPos = new Float32Array(DUST_COUNT * 3);
  const dustData = Array.from({ length: DUST_COUNT }, () => ({ x: 0, y: -20, z: 0, vx: 0, vy: 0, vz: 0, life: 0 }));
  let dustCursor = 0;
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    map: assets.softGlow,
    color: '#a8e4ff',
    size: 0.11,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  group.add(dustPoints);

  function spawnStardust(pt, vx = 0, vy = 0) {
    for (let k = 0; k < 3; k++) {
      const d = dustData[dustCursor];
      d.x = pt.x + (Math.random() - 0.5) * 0.25;
      d.y = pt.y + (Math.random() - 0.5) * 0.25;
      d.z = pt.z + (Math.random() - 0.5) * 0.25;
      d.vx = vx + (Math.random() - 0.5) * 0.35;
      d.vy = vy + (Math.random() - 0.5) * 0.35;
      d.vz = (Math.random() - 0.5) * 0.35;
      d.life = 1.0;
      dustCursor = (dustCursor + 1) % DUST_COUNT;
    }
  }

  // =========================================================================
  // 7. CLICK-TO-ZOOM TRACKING & COSMIC INTERACTION
  // =========================================================================
  let currentWeather = 'clear';
  let windBrushMode = false;
  let isBrushing = false;
  let swirlEnergy = 0;
  let elapsed = 0;

  let activeFocusKey = null;
  let focusDesiredOffset = new THREE.Vector3(0, 0.55, 1.45);
  let focusReturningOverview = false;
  const focusWorldPos = new THREE.Vector3();
  const prevFocusPos = new THREE.Vector3();
  let hasPrevFocus = false;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const dragHit = new THREE.Vector3();
  let downPos = { x: 0, y: 0, time: 0 };

  function focusOn(key, announce = true) {
    if (!key || key === 'overview' || !focusTargets[key]) {
      activeFocusKey = null;
      hasPrevFocus = false;
      focusReturningOverview = true;
      reticleRing.visible = false;
      if (announce) onFeedback('已返回「全景 · 银河太阳系」');
      return;
    }
    const t = focusTargets[key];
    activeFocusKey = key;
    focusReturningOverview = false;
    hasPrevFocus = false;
    t.obj.getWorldPosition(focusWorldPos);
    const dir = camera.position.clone().sub(focusWorldPos);
    if (dir.lengthSq() < 0.01) dir.set(0.3, 0.4, 1);
    dir.normalize();
    focusDesiredOffset.copy(dir).multiplyScalar(t.zoomDist);
    focusDesiredOffset.y = Math.max(t.yLift, focusDesiredOffset.y);
    if (announce) onFeedback(`已放大聚焦 · ${t.title}（点空白处或按 Esc 返回全景）`);
  }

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
    } else if (activeFocusKey) {
      focusReturningOverview = false;
    }
  }

  function onPointerMove(e) {
    if (!isBrushing) return;
    setPointer(e);
    raycaster.setFromCamera(pointer, camera);
    dragPlane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()).negate(), SOLAR_CENTER);
    if (raycaster.ray.intersectPlane(dragPlane, dragHit)) {
      spawnStardust(dragHit, (e.movementX || 0) * 0.02, -(e.movementY || 0) * 0.02);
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
    const hits = raycaster.intersectObjects(clickableObjects, false);
    if (hits.length) {
      const key = hits[0].object.userData.focusKey;
      if (key) {
        focusOn(key, true);
        soundscape.playBloom();
        return;
      }
    }
    if (activeFocusKey) {
      focusOn('overview', true);
      soundscape.playChime();
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Escape' && activeFocusKey) {
      focusOn('overview', true);
    }
  }

  domElement.addEventListener('pointerdown', onPointerDown);
  domElement.addEventListener('pointermove', onPointerMove);
  domElement.addEventListener('pointerup', onPointerUp);
  window.addEventListener('keydown', onKeyDown);

  // =========================================================================
  // 8. UPDATE LOOP (WITH BIG BANG SINGULARITY -> PRESENT DAY 138亿年 EVOLUTION!)
  // =========================================================================
  function updateWeather() {
    const isSolarStorm = currentWeather === 'storm';
    const isMeteor = currentWeather === 'rain';
    const isNebulaSurge = currentWeather === 'special';
    return {
      currentWeather,
      isRaining: false,
      isSnowing: false,
      isStorm: isSolarStorm,
      weatherDim: 0,
      lightningFlash: 0,
      windStrength: isSolarStorm ? 2.2 : isMeteor ? 1.5 : isNebulaSurge ? 1.3 : 1.0,
      disableGlassDrops: true,
    };
  }

  function update(dt, atmo, weatherState) {
    elapsed += dt;
    swirlEnergy = Math.max(0, swirlEnergy - dt * 0.45);

    const isMeteor = weatherState.currentWeather === 'rain';
    const isSolarStorm = weatherState.currentWeather === 'storm';
    const isNebulaSurge = weatherState.currentWeather === 'special';

    // Cosmic Timeline Progress:
    // 0.00 = 奇 · 单一奇点 (pure pinpoint in dark void!)
    // 0.02..0.34 = 大爆炸暴胀 (shockwave sphere + 1,400 radial fireball particles)
    // 0.28..0.58 = 炽 · 宇宙黎明与第一代恒星点燃
    // 0.50..0.78 = 星 · 银河旋臂与邻近星系凝聚 + 原始太阳星云盘
    // 0.72..1.00 = 今 · 太阳点燃 + 八大行星依次凝结成型 -> 当下 138 亿年!
    const rawP = atmo.seasonProgress;
    const cosmicT = rawP <= 3.0 ? rawP / 3.0 : Math.max(0, 1.0 - (rawP - 3.0));

    // Stage envelopes
    const pointVis = 1.0 - THREE.MathUtils.smoothstep(cosmicT, 0.05, 0.16);
    const bangProg = THREE.MathUtils.clamp((cosmicT - 0.015) / 0.34, 0, 1);
    const bangVis = Math.sin(bangProg * Math.PI) * (cosmicT > 0.01 && cosmicT < 0.38 ? 1 : 0);
    const primordialVis = Math.sin(THREE.MathUtils.clamp((cosmicT - 0.12) / 0.52, 0, 1) * Math.PI);
    const galaxyAppear = THREE.MathUtils.smoothstep(cosmicT, 0.16, 0.42);
    const galaxyExpand = THREE.MathUtils.smoothstep(cosmicT, 0.08, 0.72);
    const protoDiskVis = Math.sin(THREE.MathUtils.clamp((cosmicT - 0.48) / 0.42, 0, 1) * Math.PI);
    const sunAppear = THREE.MathUtils.smoothstep(cosmicT, 0.62, 0.80);

    // 1. Update Singularity Pinpoint, Big Bang Shockwave, Ejecta & Protoplanetary Disk
    singularityGroup.visible = pointVis > 0.01 || bangVis > 0.01 || primordialVis > 0.01 || protoDiskVis > 0.01;
    if (singularityGroup.visible) {
      // Pure single pinpoint always faces camera!
      singPointPlane.visible = pointVis > 0.01;
      singPointPlane.lookAt(camera.position);
      const pinScale = 0.65 + (1.0 - pointVis) * 1.4; // tiny crisp point at t=0, flashes bright right as bang starts!
      singPointPlane.scale.setScalar(pinScale);
      singPointMat.uniforms.uTime.value = elapsed;
      singPointMat.uniforms.uOpacity.value = pointVis;

      // 3D Expanding Big Bang Shockwave Shell
      bangShell.visible = bangVis > 0.01;
      bangShell.scale.setScalar(0.05 + Math.pow(bangProg, 0.72) * 2.85);
      bangShellMat.uniforms.uTime.value = elapsed;
      bangShellMat.uniforms.uProgress.value = bangProg;
      bangShellMat.uniforms.uOpacity.value = bangVis * 0.72;

      // Radial Fireball Ejecta Particles
      bangParticles.visible = bangVis > 0.01;
      bangParticlesMat.uniforms.uTime.value = elapsed;
      bangParticlesMat.uniforms.uExpand.value = 0.02 + Math.pow(bangProg, 0.68) * 1.05;
      bangParticlesMat.uniforms.uOpacity.value = bangVis * 0.95;

      // Protoplanetary Accretion Disk swirling at center before planets condense
      protoDisk.visible = protoDiskVis > 0.01;
      protoDisk.scale.setScalar(0.35 + protoDiskVis * 0.75);
      protoDiskMat.uniforms.uTime.value = elapsed;
      protoDiskMat.uniforms.uOpacity.value = protoDiskVis * 0.52;

      for (const pc of primordialClouds) {
        pc.visible = primordialVis > 0.01;
        pc.material.opacity = pc.userData.baseOpacity * primordialVis;
        pc.scale.setScalar(pc.userData.baseScale * (0.28 + cosmicT * 1.25));
      }
    }

    // 2. Update Milky Way & Galaxy Starlight Shaders (ZERO stars visible at pure Singularity t=0!)
    const surgeMul = isNebulaSurge ? 1.55 : 1.0;
    const starExpandVal = 0.02 + galaxyExpand * 0.98;
    for (const sm of starMaterials) {
      if (sm === bangParticlesMat) continue;
      sm.uniforms.uTime.value = elapsed;
      sm.uniforms.uExpand.value = starExpandVal;
      sm.uniforms.uOpacity.value = galaxyAppear * 0.94;
      sm.uniforms.uBrightness.value = 1.22 * surgeMul;
    }

    const orbitMul = 1.0 + swirlEnergy * 2.4;
    milkyWayGroup.visible = galaxyAppear > 0.01;
    milkyWayGroup.rotation.y += dt * 0.032 * orbitMul;
    for (const sp of nebulaSprites) {
      sp.material.opacity = sp.userData.baseOpacity * galaxyAppear * galaxyExpand * (isNebulaSurge ? 2.1 : 1.0) * (0.9 + Math.sin(elapsed * 1.4) * 0.12);
    }

    // Neighboring galaxies condense & drift smoothly outward during Galactic Era
    const subGalAppear = THREE.MathUtils.smoothstep(cosmicT, 0.34, 0.66);
    for (const sg of subGalaxies) {
      sg.group.visible = subGalAppear > 0.01;
      sg.group.position.lerpVectors(SOLAR_CENTER, sg.homePos, galaxyExpand);
      sg.group.scale.setScalar(Math.max(0.02, subGalAppear));
      sg.pts.rotation.y += dt * sg.spin * orbitMul;
      sg.coreGlow.material.opacity = 0.42 * subGalAppear * (isNebulaSurge ? 1.5 : 1.0);
    }
    orionGroup.visible = subGalAppear > 0.01;
    orionGroup.position.lerpVectors(SOLAR_CENTER, orionHome, galaxyExpand);
    orionGroup.scale.setScalar(Math.max(0.02, subGalAppear));
    orionGroup.rotation.y += dt * 0.08;
    for (const osp of orionSprites) {
      osp.material.opacity = Math.min(0.75, osp.userData.baseOpacity * subGalAppear * (isNebulaSurge ? 1.85 : 1.0));
    }

    // 3. Solar System Birth: Sun ignites first, then all 8 planets condense sequentially!
    solarGroup.visible = sunAppear > 0.01;
    sunMesh.scale.setScalar(Math.max(0.001, sunAppear));
    const orbitFade = THREE.MathUtils.smoothstep(cosmicT, 0.72, 0.94);
    for (const ol of orbitLines) {
      ol.material.opacity = ol.userData.baseOpacity * orbitFade;
    }

    sunUniforms.uTime.value = elapsed;
    sunUniforms.uStorm.value += ((isSolarStorm ? 1.0 : 0.0) - sunUniforms.uStorm.value) * Math.min(1, dt * 3.0);
    const stormAmt = sunUniforms.uStorm.value;
    sunMesh.rotation.y += dt * 0.22;
    sunCoronaInner.scale.setScalar((1.02 + stormAmt * 0.32 + Math.sin(elapsed * 3.4) * 0.04) * sunAppear);
    sunCoronaOuter.scale.setScalar((1.78 + stormAmt * 0.72 + Math.cos(elapsed * 2.2) * 0.07) * sunAppear);
    promMat.opacity = (0.55 + stormAmt * 0.42 + Math.sin(elapsed * 4.2) * 0.12) * sunAppear;
    for (let i = 0; i < promArcs.length; i++) {
      promArcs[i].scale.setScalar(0.95 + Math.sin(elapsed * 2.6 + i * 1.5) * 0.15 + stormAmt * 0.32);
    }
    solarLight.intensity = (4.6 + stormAmt * 2.2) * sunAppear + bangVis * 7.5 + pointVis * 1.6;

    for (const wMesh of cmeWaves) {
      wMesh.visible = stormAmt > 0.04 && sunAppear > 0.5;
      if (!wMesh.visible) continue;
      const p = (elapsed * 0.52 + wMesh.userData.phase) % 1.0;
      wMesh.scale.setScalar(0.8 + p * 5.8);
      wMesh.material.uniforms.uTime.value = elapsed;
      wMesh.material.uniforms.uOpacity.value = Math.sin(p * Math.PI) * 0.68 * stormAmt;
    }
    for (const au of auroraMeshes) {
      au.material.opacity = (0.08 + stormAmt * 0.82 + (isNebulaSurge ? 0.22 : 0)) * sunAppear;
    }

    // Sequentially condense each of the 8 planets as cosmicT advances from 0.70 -> 0.96!
    for (let idx = 0; idx < planets.length; idx++) {
      const p = planets[idx];
      const pStart = 0.68 + (idx / planets.length) * 0.20;
      const pScale = THREE.MathUtils.smoothstep(cosmicT, pStart, pStart + 0.10);
      p.pivot.visible = pScale > 0.01;
      p.pivot.scale.setScalar(Math.max(0.001, pScale));

      const localSlow = activeFocusKey === p.spec.key ? 0.26 : 1.0;
      p.angle += dt * p.spec.speed * 0.35 * orbitMul * localSlow;
      p.pivot.position.set(
        Math.cos(p.angle) * p.spec.orbit,
        0,
        Math.sin(p.angle) * p.spec.orbit * 0.88
      );
      p.mesh.rotation.y += dt * p.spec.spin * 0.65;
      if (p.cloudMesh) p.cloudMesh.rotation.y += dt * 0.28;
      if (p.moonPivot) p.moonPivot.rotation.y += dt * 1.6;
      if (p.galileanPivot) p.galileanPivot.rotation.y += dt * 1.1;
      if (p.titanPivot) p.titanPivot.rotation.y += dt * 0.72;
    }
    const beltAppear = THREE.MathUtils.smoothstep(cosmicT, 0.76, 0.92);
    asteroidBelt.visible = beltAppear > 0.01;
    asteroidBelt.scale.setScalar(Math.max(0.001, beltAppear));
    asteroidBelt.rotation.y += dt * 0.065 * orbitMul;

    // Halley Comet appears once Solar System stabilizes
    const cometAppear = THREE.MathUtils.smoothstep(cosmicT, 0.84, 0.96);
    cometGroup.visible = cometAppear > 0.01;
    cometGroup.scale.setScalar(Math.max(0.001, cometAppear));
    cometTailMat.uniforms.uTime.value = elapsed;
    const ca = elapsed * 0.42;
    cometGroup.position.set(Math.cos(ca) * 2.45 + 0.65, Math.sin(ca + 0.4) * 0.58, Math.sin(ca) * 1.45);
    cometGroup.lookAt(0, 0, 0);

    // Perseid Meteor Shower weather (英仙流星雨)
    meteorLines.visible = isMeteor;
    if (isMeteor) {
      const arr = meteorGeo.attributes.position.array;
      for (let i = 0; i < METEOR_COUNT; i++) {
        const m = meteors[i];
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.z += m.vz * dt;
        if (m.x > 3.25 || m.y < 0.55 || Math.abs(m.z) > 2.45) {
          m.x = -3.1 + Math.random() * 2.2;
          m.y = 3.2 + Math.random() * 1.45;
          m.z = (Math.random() * 2 - 1) * 2.2;
        }
        const idx = i * 6;
        arr[idx] = m.x;
        arr[idx + 1] = m.y;
        arr[idx + 2] = m.z;
        arr[idx + 3] = m.x - m.vx * 0.095;
        arr[idx + 4] = m.y - m.vy * 0.095;
        arr[idx + 5] = m.z - m.vz * 0.095;
      }
      meteorGeo.attributes.position.needsUpdate = true;
    }

    // Stardust brush particles
    const dArr = dustGeo.attributes.position.array;
    for (let i = 0; i < DUST_COUNT; i++) {
      const d = dustData[i];
      if (d.life > 0) {
        d.life = Math.max(0, d.life - dt * 0.45);
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.z += d.vz * dt;
        dArr[i * 3] = d.x;
        dArr[i * 3 + 1] = d.y;
        dArr[i * 3 + 2] = d.z;
      } else {
        dArr[i * 3 + 1] = -20;
      }
    }
    dustGeo.attributes.position.needsUpdate = true;

    // Smooth camera zoom, orbital tracking & subtle 3D targeting reticle
    if (activeFocusKey && focusTargets[activeFocusKey]) {
      const ft = focusTargets[activeFocusKey];
      ft.obj.getWorldPosition(focusWorldPos);
      if (hasPrevFocus) {
        const dx = focusWorldPos.x - prevFocusPos.x;
        const dy = focusWorldPos.y - prevFocusPos.y;
        const dz = focusWorldPos.z - prevFocusPos.z;
        camera.position.x += dx;
        camera.position.y += dy;
        camera.position.z += dz;
        controls.target.x += dx;
        controls.target.y += dy;
        controls.target.z += dz;
      }
      prevFocusPos.copy(focusWorldPos);
      hasPrevFocus = true;

      reticleRing.visible = true;
      reticleRing.position.copy(focusWorldPos);
      reticleRing.lookAt(camera.position);
      reticleRing.scale.setScalar((ft.radius || 0.25) * 1.95 * (1 + Math.sin(elapsed * 3.0) * 0.04));

      const alpha = Math.min(1, dt * 4.2);
      controls.target.lerp(focusWorldPos, alpha);
      const desiredCam = focusWorldPos.clone().add(focusDesiredOffset);
      if (camera.position.distanceTo(desiredCam) > 0.06 && !controls.autoRotate) {
        const curDist = camera.position.distanceTo(focusWorldPos);
        if (curDist > ft.zoomDist * 1.25) {
          camera.position.lerp(desiredCam, alpha);
        }
      }
    } else if (focusReturningOverview) {
      reticleRing.visible = false;
      const ov = GALAXY_CAMERA_PRESETS.overview;
      const alpha = Math.min(1, dt * 4.2);
      camera.position.lerp(ov.pos, alpha);
      controls.target.lerp(ov.target, alpha);
      if (camera.position.distanceTo(ov.pos) < 0.04) {
        focusReturningOverview = false;
      }
    }

    return {
      seasonChanged: false,
      cabinLightsOn: true,
    };
  }

  function resize(_w, _h, dpr) {
    const clamped = Math.min(dpr || 1, 1.5);
    for (const sm of starMaterials) {
      sm.uniforms.uPixelRatio.value = clamped;
    }
  }

  function dispose() {
    domElement.removeEventListener('pointerdown', onPointerDown);
    domElement.removeEventListener('pointermove', onPointerMove);
    domElement.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('keydown', onKeyDown);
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
    id: 'galaxy',
    group,
    cameraPresets: GALAXY_CAMERA_PRESETS,
    meta: {
      biomeId: 'galaxy',
      dialMode: 'cosmic',
      cameraPresets: Object.entries(GALAXY_CAMERA_PRESETS).map(([key, v]) => ({ key, label: v.label })),
      weatherLabels: {
        clear: '深空静谧',
        rain: '英仙流星雨',
        storm: '太阳风暴',
        special: '星云极辉',
        winterRain: '英仙流星雨',
        winterStorm: '太阳风暴',
        winterSpecial: '星云极辉',
      },
      swirlLabel: '༄ 加速星轨',
      brushLabel: '༄ 划动星尘',
      toolsHint: '点击八大行星或四周星系即可平滑放大追踪 · 外环滑动演化「奇点大爆炸 → 当下138亿年」',
      seasonNames: {
        spring: '奇 · 宇宙奇点大爆炸 (0亿年)',
        summer: '炽 · 星云混沌与暴胀 (4亿年)',
        autumn: '星 · 银河与星系成型 (46亿年)',
        winter: '今 · 此刻太阳系 (138亿年)',
      },
      weatherNames: {
        clear: '深空静谧',
        rain: '英仙流星雨',
        storm: '太阳风暴 · 日冕抛射',
        special: '星云极辉',
      },
    },
    focusTarget: (key) => focusOn(key, true),
    updateWeather,
    update,
    renderPrePass: () => {},
    setQuality: () => {},
    resize,
    setWeather: (w) => {
      currentWeather = w;
    },
    triggerWindSwirl: () => {
      swirlEnergy = 1.0;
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
    feedFish: () => {},
    dispose,
  };
}
