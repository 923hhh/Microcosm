import * as THREE from 'three';
import {
  TANK_WIDTH,
  TANK_DEPTH,
  TANK_HALF_W,
  TANK_HALF_D,
  PLINTH_TOP_Y,
} from './terrariumTank.js';

export { TANK_WIDTH, TANK_DEPTH, TANK_HALF_W, TANK_HALF_D, PLINTH_TOP_Y };

export const WATER_LEVEL = 1.04;
export const SWAMP_LEVEL = 1.00;

// Sloped rapids chute centerline from mountain gorge -> alpine lake
export const STREAM_POINTS = [
  new THREE.Vector2(-0.18, -0.78),
  new THREE.Vector2(-0.12, -0.35),
  new THREE.Vector2(0.00, 0.12),
  new THREE.Vector2(0.14, 0.56),
  new THREE.Vector2(0.32, 1.02),
];

// Curving dirt footpath from miniature cottage (-2.08, 0.42) -> lakeside wooden dock (-0.32, 1.56)
export const TRAIL_POINTS = [
  new THREE.Vector2(-1.82, 0.56),
  new THREE.Vector2(-1.45, 0.92),
  new THREE.Vector2(-1.02, 1.24),
  new THREE.Vector2(-0.62, 1.44),
  new THREE.Vector2(-0.32, 1.56),
];

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function gaussian(dx, dz, sx, sz) {
  return Math.exp(-(dx * dx) / (2 * sx * sx) - (dz * dz) / (2 * sz * sz));
}

function distToPolyline(x, z, pts) {
  let minSq = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const abx = b.x - a.x;
    const abz = b.y - a.y;
    const apx = x - a.x;
    const apz = z - a.y;
    const lenSq = abx * abx + abz * abz;
    const t = lenSq > 1e-6 ? Math.max(0, Math.min(1, (apx * abx + apz * abz) / lenSq)) : 0;
    const cx = a.x + abx * t;
    const cz = a.y + abz * t;
    const dx = x - cx;
    const dz = z - cz;
    const dSq = dx * dx + dz * dz;
    if (dSq < minSq) minSq = dSq;
  }
  return Math.sqrt(minSq);
}

export function distanceToStream(x, z) {
  return distToPolyline(x, z, STREAM_POINTS);
}

export function distanceToTrail(x, z) {
  return distToPolyline(x, z, TRAIL_POINTS);
}

function hash2(x, z) {
  const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x, z) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2D(x, z, octaves = 4) {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * (valueNoise2D(x * freq, z * freq) * 2 - 1);
    freq *= 2.04;
    amp *= 0.5;
  }
  return val;
}

function ridgedNoise2D(x, z) {
  let sum = 0;
  let amp = 0.55;
  let freq = 1.0;
  let weight = 1.0;
  for (let i = 0; i < 4; i++) {
    let n = 1.0 - Math.abs(valueNoise2D(x * freq, z * freq) * 2 - 1);
    n = n * n * weight;
    weight = Math.max(0.15, Math.min(1.0, n * 1.6));
    sum += n * amp;
    freq *= 2.15;
    amp *= 0.48;
  }
  return sum;
}

/**
 * Deterministic ridged alpine mountain + meadow + lake + swamp heightfield.
 */
export function getTerrainHeight(x, z) {
  // Base undulating alpine floor
  let h = 1.24 + fbm2D(x * 0.48 + 2.1, z * 0.48 - 1.3, 3) * 0.14;

  // 1. Twin/Triple Jagged Ridged Alpine Mountain Peaks across the Back (z < -0.2)
  const warpX = fbm2D(x * 0.55 + 1.2, z * 0.55 - 2.1, 2) * 0.34;
  const warpZ = fbm2D(x * 0.55 - 3.4, z * 0.55 + 0.9, 2) * 0.34;
  const ridgedRaw = ridgedNoise2D((x + warpX) * 0.68 + 4.3, (z + warpZ) * 0.68 + 1.8);
  const ridged = Math.pow(Math.max(0, ridgedRaw), 1.32);
  const leftMainPeak = gaussian(x + 1.32, z + 1.62, 1.02, 0.85) * (1.26 + ridged * 1.28);
  const rightMainPeak = gaussian(x - 1.72, z + 1.48, 0.96, 0.84) * (1.12 + ridged * 1.18);
  const farLeftCrag = gaussian(x + 2.85, z + 1.45, 0.70, 0.80) * (0.78 + ridged * 0.68);
  const centerBridgeRidge = gaussian(x + 0.08, z + 2.12, 0.86, 0.52) * (0.86 + ridged * 0.62);
  const hPeak = leftMainPeak + rightMainPeak + farLeftCrag + centerBridgeRidge;
  const terrace = Math.sin(hPeak * 12.0 + ridged * 2.2) * 0.042 * smoothstep(0.35, 1.15, hPeak);
  h += hPeak + terrace;

  // 2. Carve Central Mountain Waterfall Gorge & Cascade Shelf
  const gorgeMask = gaussian(x + 0.18, z + 1.25, 0.44, 0.55);
  h -= gorgeMask * 0.78;
  // Cascade drop ledge around (-0.18, -0.78)
  const ledgeMask = gaussian(x + 0.18, z + 0.80, 0.34, 0.28);
  h = h * (1 - ledgeMask * 0.65) + 1.48 * (ledgeMask * 0.65);

  // Sloped rapids chute carving from (-0.18, -0.78) -> lake (0.32, 1.02)
  const streamDist = distanceToStream(x, z);
  const rapidsCarve = 1 - smoothstep(0.14, 0.46, streamDist);
  const rapidsProgress = smoothstep(-0.82, 1.02, z);
  const rapidsTargetY = THREE.MathUtils.lerp(1.42, WATER_LEVEL - 0.14, rapidsProgress);
  h = h * (1 - rapidsCarve * 0.72) + Math.min(h, rapidsTargetY) * (rapidsCarve * 0.72);

  // 3. Left Meadow Cottage Terrace around (-2.08, 0.42)
  const cottageMask = smoothstep(0.28, 0.82, gaussian(x + 2.08, z - 0.42, 0.72, 0.62));
  h = h * (1 - cottageMask) + 1.38 * cottageMask;

  // Gentle dirt footpath indentation
  const trailDist = distanceToTrail(x, z);
  const trailMask = 1 - smoothstep(0.06, 0.16, trailDist);
  h -= trailMask * 0.025;

  // 4. Front-Right Crystal Alpine Lake Basin reaching all the way to front glass (z = +2.70)
  const lakeDx = (x - 0.96) / 1.65;
  const lakeDz = (z - 1.92) / 1.22;
  const lakeWarp = fbm2D(x * 1.1 + 7.2, z * 1.1 - 3.4, 2) * 0.14;
  const lakeDist = Math.hypot(lakeDx, lakeDz) + lakeWarp;
  const lakeCarve = 1 - smoothstep(0.32, 1.05, lakeDist);
  h -= lakeCarve * 0.78;

  // 5. Far-Right Quiet Swamp Cove around (2.45, 0.32) safely inset from right glass wall
  const swampDx = (x - 2.45) / 0.76;
  const swampDz = (z - 0.32) / 0.72;
  const swampDist = Math.hypot(swampDx, swampDz);
  const swampCarve = 1 - smoothstep(0.32, 1.02, swampDist);
  h -= swampCarve * 0.56;

  return Math.max(PLINTH_TOP_Y + 0.16, h);
}

export function getBiomeWeights(x, z) {
  const h = getTerrainHeight(x, z);
  const streamDist = distanceToStream(x, z);
  const trailDist = distanceToTrail(x, z);
  const lakeDist = Math.hypot((x - 0.96) / 1.65, (z - 1.92) / 1.22);
  const swampDist = Math.hypot((x - 2.45) / 0.76, (z - 0.32) / 0.72);

  const mountain = smoothstep(-0.15, -1.65, z) * smoothstep(1.35, 2.25, h);
  const swamp = 1 - smoothstep(0.45, 1.12, swampDist);
  const lake = 1 - smoothstep(0.55, 1.15, lakeDist);
  const stream = 1 - smoothstep(0.18, 0.52, streamDist);
  const trail = 1 - smoothstep(0.06, 0.15, trailDist);
  const meadow = Math.max(0, 1 - mountain * 0.85 - swamp * 0.9 - lake * 0.9) * smoothstep(WATER_LEVEL - 0.02, WATER_LEVEL + 0.18, h);

  return { mountain, swamp, lake, stream, trail, meadow, height: h };
}

const SEASON_GROUND_PALETTES = {
  spring: {
    meadow: new THREE.Color('#4f7b33'),
    meadowWarm: new THREE.Color('#6f993e'),
    cliff: new THREE.Color('#979a96'),
    moss: new THREE.Color('#3b622a'),
    shore: new THREE.Color('#73664e'),
    trail: new THREE.Color('#7f6142'),
    swamp: new THREE.Color('#314028'),
    underwater: new THREE.Color('#364743'),
  },
  summer: {
    meadow: new THREE.Color('#386228'),
    meadowWarm: new THREE.Color('#507b31'),
    cliff: new THREE.Color('#8e918e'),
    moss: new THREE.Color('#2f5324'),
    shore: new THREE.Color('#6b5f49'),
    trail: new THREE.Color('#775a3d'),
    swamp: new THREE.Color('#2a3721'),
    underwater: new THREE.Color('#31413f'),
  },
  autumn: {
    meadow: new THREE.Color('#7c612c'),
    meadowWarm: new THREE.Color('#9c5b29'),
    cliff: new THREE.Color('#928b83'),
    moss: new THREE.Color('#4e542a'),
    shore: new THREE.Color('#6e5c42'),
    trail: new THREE.Color('#6e5138'),
    swamp: new THREE.Color('#3c3723'),
    underwater: new THREE.Color('#383b34'),
  },
  winter: {
    meadow: new THREE.Color('#535c4b'),
    meadowWarm: new THREE.Color('#626758'),
    cliff: new THREE.Color('#8a919b'),
    moss: new THREE.Color('#3e4a3d'),
    shore: new THREE.Color('#565550'),
    trail: new THREE.Color('#5b4c3c'),
    swamp: new THREE.Color('#323932'),
    underwater: new THREE.Color('#2c3840'),
  },
};

const SNOW_COLOR = new THREE.Color('#e6eef6');

export function createTerrain(assets) {
  const group = new THREE.Group();
  group.name = 'TerrainGroup';

  const segX = 140;
  const segZ = 108;
  const geo = new THREE.PlaneGeometry(TANK_WIDTH, TANK_DEPTH, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, getTerrainHeight(x, z));
  }
  geo.computeVertexNormals();

  const colors = new Float32Array(pos.count * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: assets.pbr.forestFloor.map,
    normalMap: assets.pbr.forestFloor.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: assets.pbr.forestFloor.roughnessMap,
    roughness: 0.92,
    metalness: 0.02,
  });

  const terrainUniforms = {
    uCliffMap: { value: assets.pbr.cliffSide.map },
    uCliffNormalMap: { value: assets.pbr.cliffSide.normalMap },
    uSnow: { value: 0.0 },
    uTime: { value: 0.0 },
    uDayFactor: { value: 1.0 },
    uFreeze: { value: 0.0 },
    uSunColor: { value: new THREE.Color('#fff5e6') },
  };

  // Slope-blended Triplanar granite cliff PBR shader + triplanar normals + wet shore + riverbed caustics + snow
  terrainMat.onBeforeCompile = (shader) => {
    shader.uniforms.uCliffMap = terrainUniforms.uCliffMap;
    shader.uniforms.uCliffNormalMap = terrainUniforms.uCliffNormalMap;
    shader.uniforms.uSnow = terrainUniforms.uSnow;
    shader.uniforms.uTime = terrainUniforms.uTime;
    shader.uniforms.uDayFactor = terrainUniforms.uDayFactor;
    shader.uniforms.uFreeze = terrainUniforms.uFreeze;
    shader.uniforms.uSunColor = terrainUniforms.uSunColor;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying float vRockSlope;
        varying float vSnowUp;
        varying float vWorldY;
        varying vec3 vTerrainWorldPos;
        varying vec3 vTerrainWorldNormal;
        varying vec3 vViewAxisX;
        varying vec3 vViewAxisY;
        varying vec3 vViewAxisZ;`
      )
      .replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
        vRockSlope = 1.0 - smoothstep(0.56, 0.80, objectNormal.y);
        vSnowUp = smoothstep(0.42, 0.78, objectNormal.y);
        vWorldY = position.y;
        vTerrainWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
        vTerrainWorldNormal = normalize(mat3(modelMatrix) * objectNormal);
        vViewAxisX = (viewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz;
        vViewAxisY = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
        vViewAxisZ = (viewMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D uCliffMap;
        uniform sampler2D uCliffNormalMap;
        uniform float uSnow;
        uniform float uTime;
        uniform float uDayFactor;
        uniform float uFreeze;
        uniform vec3 uSunColor;
        varying float vRockSlope;
        varying float vSnowUp;
        varying float vWorldY;
        varying vec3 vTerrainWorldPos;
        varying vec3 vTerrainWorldNormal;
        varying vec3 vViewAxisX;
        varying vec3 vViewAxisY;
        varying vec3 vViewAxisZ;

        float terrainCaustic(vec2 p, float t) {
          vec2 uv1 = p * 2.45 + vec2(t * 0.34, -t * 0.27);
          vec2 uv2 = p * 3.15 + vec2(-t * 0.26, t * 0.31);
          float c1 = sin(uv1.x * 3.2 + sin(uv1.y * 2.7 + t * 0.9))
                   * cos(uv1.y * 3.4 - cos(uv1.x * 2.3 - t * 0.8));
          float c2 = sin(uv2.x * 3.7 - cos(uv2.y * 2.9 + t * 1.1))
                   * cos(uv2.y * 2.8 + sin(uv2.x * 3.1 + t * 0.7));
          float web = 1.0 - abs(c1 + c2) * 0.5;
          return pow(clamp(web, 0.0, 1.0), 4.2);
        }`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        #ifdef USE_MAP
          ${assets.pbr.cliffSide.map ? `vec3 triW = pow(abs(normalize(vTerrainWorldNormal)), vec3(4.0));
          triW /= max(triW.x + triW.y + triW.z, 0.0001);
          vec3 cx = texture2D(uCliffMap, vTerrainWorldPos.zy * 0.78).rgb;
          vec3 cy = texture2D(uCliffMap, vTerrainWorldPos.xz * 0.78).rgb;
          vec3 cz = texture2D(uCliffMap, vTerrainWorldPos.xy * 0.78).rgb;
          vec3 cliffTri = cx * triW.x + cy * triW.y + cz * triW.z;
          float fissure = pow(0.5 + 0.5 * sin(vTerrainWorldPos.y * 16.0 + vTerrainWorldPos.x * 3.2), 3.0);
          vec3 alpineGranite = mix(vec3(0.24, 0.25, 0.27), vec3(0.74, 0.75, 0.74) * cliffTri * 1.45, 0.35 + 0.65 * (1.0 - fissure * 0.55));
          diffuseColor.rgb = mix(diffuseColor.rgb, alpineGranite, vRockSlope * 0.92);` : ''}
        #endif
        float drySnowMask = smoothstep(1.06, 1.18, vWorldY);
        float wetShoreMask = (1.0 - smoothstep(${(WATER_LEVEL - 0.04).toFixed(2)}, ${(WATER_LEVEL + 0.11).toFixed(2)}, vWorldY)) * smoothstep(${(WATER_LEVEL - 0.25).toFixed(2)}, ${(WATER_LEVEL - 0.03).toFixed(2)}, vWorldY);
        diffuseColor.rgb *= mix(1.0, 0.50, wetShoreMask);
        float subDepth = max(0.0, ${WATER_LEVEL.toFixed(2)} - vWorldY);
        float subMask = smoothstep(0.01, 0.08, subDepth) * (1.0 - smoothstep(0.45, 0.95, subDepth));
        float cWeb = terrainCaustic(vTerrainWorldPos.xz * 1.15, uTime);
        diffuseColor.rgb += diffuseColor.rgb * uSunColor * cWeb * subMask * (0.15 + 0.72 * uDayFactor) * (1.0 - uFreeze * 0.88);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.95, 0.98), uSnow * vSnowUp * drySnowMask * 0.88);`
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        ${assets.pbr.cliffSide.normalMap ? `if (vRockSlope > 0.02) {
          vec3 triNW = pow(abs(normalize(vTerrainWorldNormal)), vec3(4.0));
          triNW /= max(triNW.x + triNW.y + triNW.z, 0.0001);
          vec3 nX = texture2D(uCliffNormalMap, vTerrainWorldPos.zy * 0.78).xyz * 2.0 - 1.0;
          vec3 nY = texture2D(uCliffNormalMap, vTerrainWorldPos.xz * 0.78).xyz * 2.0 - 1.0;
          vec3 nZ = texture2D(uCliffNormalMap, vTerrainWorldPos.xy * 0.78).xyz * 2.0 - 1.0;
          vec3 worldBump = vec3(
            nY.x * triNW.y + nZ.x * triNW.z,
            nX.y * triNW.x + nZ.y * triNW.z,
            nX.x * triNW.x + nY.y * triNW.y
          ) * 1.35 * vRockSlope;
          vec3 viewBump = worldBump.x * vViewAxisX + worldBump.y * vViewAxisY + worldBump.z * vViewAxisZ;
          normal = normalize(normal + viewBump);
        }` : ''}`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        float wetRoughMask = (1.0 - smoothstep(${(WATER_LEVEL - 0.04).toFixed(2)}, ${(WATER_LEVEL + 0.11).toFixed(2)}, vWorldY));
        roughnessFactor = mix(roughnessFactor, 0.18, wetRoughMask * (1.0 - uFreeze));`
      );
  };

  const terrainMesh = new THREE.Mesh(geo, terrainMat);
  terrainMesh.receiveShadow = true;
  terrainMesh.castShadow = true;
  terrainMesh.name = 'TerrainSurface';
  group.add(terrainMesh);

  // 4-Layer Geological Cutaway Skirt Walls (humus topsoil, clay loam, river cobbles, bedrock)
  const cutawayMat = new THREE.MeshStandardMaterial({
    map: assets.cutawayStrataMap,
    normalMap: assets.cutawayStrataNormalMap || assets.pbr.soilWall.normalMap,
    normalScale: new THREE.Vector2(1.45, 1.45),
    roughness: 0.88,
    metalness: 0.03,
  });

  function buildSkirt(samples, getPoint, reverseWinding) {
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const { x, z } = getPoint(t);
      const topY = getTerrainHeight(x, z);
      positions.push(x, topY, z);
      positions.push(x, PLINTH_TOP_Y, z);

      // Three.js CanvasTexture uses flipY = true: v = 1.0 is topsoil/roots (topY), v = 0.0 is bedrock (PLINTH_TOP_Y)
      uvs.push(t * 2.2, 1.0);
      uvs.push(t * 2.2, 0.0);
    }

    for (let i = 0; i < samples; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      if (reverseWinding) {
        indices.push(a, c, b, b, c, d);
      } else {
        indices.push(a, b, c, b, d, c);
      }
    }

    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    sGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    sGeo.setIndex(indices);
    sGeo.computeVertexNormals();

    const mesh = new THREE.Mesh(sGeo, cutawayMat);
    mesh.receiveShadow = true;
    mesh.castShadow = false;
    return mesh;
  }

  group.add(buildSkirt(segX, (t) => ({ x: -TANK_HALF_W + t * TANK_WIDTH, z: TANK_HALF_D }), false));
  group.add(buildSkirt(segX, (t) => ({ x: -TANK_HALF_W + t * TANK_WIDTH, z: -TANK_HALF_D }), true));
  group.add(buildSkirt(segZ, (t) => ({ x: -TANK_HALF_W, z: -TANK_HALF_D + t * TANK_DEPTH }), false));
  group.add(buildSkirt(segZ, (t) => ({ x: TANK_HALF_W, z: -TANK_HALF_D + t * TANK_DEPTH }), true));

  // Sculpted 3D alpine granite outcrops sunken cleanly into mountain flanks & waterfall gorge walls
  const cragSpecs = [
    [-1.42, -1.55, 0.36, 0.4, 1.05],
    [-1.08, -1.32, 0.32, 1.7, 1.02],
    [-1.78, -1.24, 0.34, 2.5, 1.04],
    [-0.54, -1.08, 0.34, 0.8, 1.12],
    [0.18, -1.02, 0.32, 2.2, 1.10],
    [1.68, -1.42, 0.36, 1.1, 1.05],
    [1.32, -1.18, 0.32, 2.9, 1.02],
    [2.05, -1.16, 0.34, 0.5, 1.04],
    [-2.75, -1.38, 0.34, 1.9, 1.05],
    [-2.35, -1.12, 0.30, 0.2, 1.00],
    [-0.68, -1.58, 0.32, 2.7, 1.06],
    [0.56, -1.62, 0.32, 1.4, 1.06],
    [0.05, -1.98, 0.34, 2.1, 1.05],
    [2.65, -0.95, 0.30, 0.9, 1.02],
    [-1.15, -0.78, 0.28, 1.3, 1.00],
    [0.98, -0.74, 0.28, 2.4, 1.00],
  ];
  const cragMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    normalMap: assets.pbr.cliffSide.normalMap,
    normalScale: new THREE.Vector2(1.4, 1.4),
    roughnessMap: assets.pbr.cliffSide.roughnessMap,
    color: '#5a5d5c',
    roughness: 0.90,
    metalness: 0.04,
  });
  const cragInstanced = new THREE.InstancedMesh(assets.rockGeometry, cragMat, cragSpecs.length);
  cragInstanced.castShadow = true;
  cragInstanced.receiveShadow = true;
  const cragDummy = new THREE.Object3D();
  for (let i = 0; i < cragSpecs.length; i++) {
    const [cx, cz, th, ry, yStretch] = cragSpecs[i];
    const cy = getTerrainHeight(cx, cz);
    cragDummy.position.set(cx, cy - th * 0.72, cz);
    cragDummy.rotation.set(0.05, ry, -0.04);
    cragDummy.scale.set(th * 1.12, th * yStretch, th * 0.95);
    cragDummy.updateMatrix();
    cragInstanced.setMatrixAt(i, cragDummy.matrix);
  }
  cragInstanced.instanceMatrix.needsUpdate = true;
  group.add(cragInstanced);

  // Smooth river & lakebed pebbles confined strictly inside lakebed and stream chute
  const pebbleGeo = new THREE.IcosahedronGeometry(0.044, 1);
  const pebbleMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.58,
    metalness: 0.03,
  });
  const PEBBLE_COUNT = 160;
  const pebbleMesh = new THREE.InstancedMesh(pebbleGeo, pebbleMat, PEBBLE_COUNT);
  pebbleMesh.castShadow = false;
  pebbleMesh.receiveShadow = true;

  const pDummy = new THREE.Object3D();
  const pCol = new THREE.Color();
  let pPlaced = 0;
  let pAttempt = 0;
  const rand = (s) => {
    const v = Math.sin(s * 91.7 + 13.3) * 43758.5453;
    return v - Math.floor(v);
  };

  while (pPlaced < PEBBLE_COUNT && pAttempt < 6000) {
    pAttempt++;
    const px = -0.8 + rand(pAttempt * 1.9) * 3.8;
    const pz = -0.75 + rand(pAttempt * 3.7) * 3.35;
    const sDist = distanceToStream(px, pz);
    const py = getTerrainHeight(px, pz);
    if (py > WATER_LEVEL - 0.02 && sDist > 0.22) continue;

    pDummy.position.set(px, py - 0.012, pz);
    pDummy.rotation.set(rand(pAttempt * 5.1) * 0.5, rand(pAttempt * 7.3) * Math.PI * 2, rand(pAttempt * 2.9) * 0.5);
    const sc = 0.42 + rand(pAttempt * 11.7) * 0.92;
    pDummy.scale.set(sc * (0.9 + rand(pAttempt) * 0.4), sc * 0.45, sc * (0.85 + rand(pAttempt + 3) * 0.4));
    pDummy.updateMatrix();
    pebbleMesh.setMatrixAt(pPlaced, pDummy.matrix);

    const baseShade = 0.24 + rand(pAttempt * 13.1) * 0.16;
    pCol.setRGB(baseShade + 0.02, baseShade + 0.015, baseShade);
    pebbleMesh.setColorAt(pPlaced, pCol);
    pPlaced++;
  }
  pebbleMesh.count = pPlaced;
  pebbleMesh.instanceMatrix.needsUpdate = true;
  if (pebbleMesh.instanceColor) pebbleMesh.instanceColor.needsUpdate = true;
  group.add(pebbleMesh);

  // Precompute static vertex metadata for fast seasonal coloring
  const norm = geo.attributes.normal;
  const meta = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ny = norm.getY(i);
    const w = getBiomeWeights(x, z);
    const noise = fbm2D(x * 1.9 + 4.1, z * 1.9 - 2.7, 3) * 0.5 + 0.5;
    meta.push({ x, y, z, ny, w, noise });
  }

  const tmpColor = new THREE.Color();
  const cMeadow = new THREE.Color();
  const cCliff = new THREE.Color();
  const cSwamp = new THREE.Color();
  const gMeadow = new THREE.Color();
  const gMeadowWarm = new THREE.Color();
  const gCliff = new THREE.Color();
  const gMoss = new THREE.Color();
  const gShore = new THREE.Color();
  const gTrail = new THREE.Color();
  const gSwamp = new THREE.Color();
  const gUnder = new THREE.Color();

  function updateSeason(weights, snowAmount) {
    terrainUniforms.uSnow.value = snowAmount;
    const colAttr = geo.attributes.color;
    const pSp = SEASON_GROUND_PALETTES.spring;
    const pSu = SEASON_GROUND_PALETTES.summer;
    const pAu = SEASON_GROUND_PALETTES.autumn;
    const pWi = SEASON_GROUND_PALETTES.winter;

    const mixPalette = (key, out) => {
      out.setRGB(
        pSp[key].r * weights.spring +
          pSu[key].r * weights.summer +
          pAu[key].r * weights.autumn +
          pWi[key].r * weights.winter,
        pSp[key].g * weights.spring +
          pSu[key].g * weights.summer +
          pAu[key].g * weights.autumn +
          pWi[key].g * weights.winter,
        pSp[key].b * weights.spring +
          pSu[key].b * weights.summer +
          pAu[key].b * weights.autumn +
          pWi[key].b * weights.winter
      );
      return out;
    };

    mixPalette('meadow', gMeadow);
    mixPalette('meadowWarm', gMeadowWarm);
    mixPalette('cliff', gCliff);
    mixPalette('moss', gMoss);
    mixPalette('shore', gShore);
    mixPalette('trail', gTrail);
    mixPalette('swamp', gSwamp);
    mixPalette('underwater', gUnder);

    for (let i = 0; i < meta.length; i++) {
      const m = meta[i];
      const slopeSteepness = 1 - smoothstep(0.50, 0.84, m.ny);

      cMeadow.copy(gMeadow).lerp(gMeadowWarm, m.noise);
      cCliff.copy(gCliff).lerp(gMoss, smoothstep(0.68, 0.90, m.ny) * 0.55);

      tmpColor.copy(cMeadow).lerp(cCliff, Math.min(1, slopeSteepness * 0.95));

      // Dirt footpath blending
      if (m.w.trail > 0.02 && m.y > WATER_LEVEL + 0.04) {
        tmpColor.lerp(gTrail, m.w.trail * 0.85);
      }

      // Swamp cove mud & moss
      cSwamp.copy(gSwamp).lerp(gMoss, m.noise * 0.35);
      tmpColor.lerp(cSwamp, m.w.swamp * 0.88);

      // Wet shoreline sand/pebbles & lakebed
      if (m.y < WATER_LEVEL + 0.10) {
        const wetT = 1 - smoothstep(WATER_LEVEL - 0.14, WATER_LEVEL + 0.10, m.y);
        tmpColor.lerp(gShore, wetT * 0.72);
      }
      if (m.y < WATER_LEVEL - 0.05) {
        const subT = 1 - smoothstep(WATER_LEVEL - 0.42, WATER_LEVEL - 0.05, m.y);
        tmpColor.lerp(gUnder, subT * 0.75);
      }

      // Snow accumulation on upward-facing dry surfaces in winter
      if (snowAmount > 0.005 && m.y > WATER_LEVEL + 0.04) {
        const upMask = smoothstep(0.54, 0.88, m.ny);
        const dryMask = smoothstep(WATER_LEVEL + 0.04, WATER_LEVEL + 0.18, m.y);
        const patch = smoothstep(0.16, 0.72, m.noise + 0.28);
        const snowT = Math.min(0.95, snowAmount * upMask * dryMask * patch * 1.15);
        tmpColor.lerp(SNOW_COLOR, snowT);
      }

      colAttr.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b);
    }
    colAttr.needsUpdate = true;
  }

  function update(dt, { dayFactor = 1, freezeAmount = 0, sunColor } = {}) {
    terrainUniforms.uTime.value += dt;
    terrainUniforms.uDayFactor.value = dayFactor;
    terrainUniforms.uFreeze.value = freezeAmount;
    if (sunColor) {
      terrainUniforms.uSunColor.value.copy(sunColor);
    }
  }

  updateSeason({ spring: 1, summer: 0, autumn: 0, winter: 0 }, 0);

  return {
    group,
    mesh: terrainMesh,
    updateSeason,
    update,
  };
}
