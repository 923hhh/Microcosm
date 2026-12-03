import * as THREE from 'three';
import {
  getTerrainHeight,
  getBiomeWeights,
  distanceToTrail,
  distanceToStream,
  WATER_LEVEL,
  SWAMP_LEVEL,
} from './terrain.js';

function seededRand(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const DECIDUOUS_PALETTES = {
  spring: [new THREE.Color('#4f8a36'), new THREE.Color('#68a044'), new THREE.Color('#3b6e29')],
  summer: [new THREE.Color('#2d5e24'), new THREE.Color('#3c752d'), new THREE.Color('#214a1b')],
  autumn: [new THREE.Color('#c85224'), new THREE.Color('#db9024'), new THREE.Color('#9e2f1e')],
  winter: [new THREE.Color('#cfdbe6'), new THREE.Color('#bac8d6'), new THREE.Color('#e2ebf3')],
};

const CHERRY_PALETTES = {
  spring: [new THREE.Color('#efb2c6'), new THREE.Color('#f5cad8'), new THREE.Color('#df92ad')],
  summer: [new THREE.Color('#3a732f'), new THREE.Color('#4a8739'), new THREE.Color('#2d5d24')],
  autumn: [new THREE.Color('#d25a2c'), new THREE.Color('#e29232'), new THREE.Color('#b43a26')],
  winter: [new THREE.Color('#d6e1eb'), new THREE.Color('#c3d0dc'), new THREE.Color('#e8eff6')],
};

const GRASS_SEASON_COLORS = {
  spring: new THREE.Color('#4a7a2e'),
  summer: new THREE.Color('#326022'),
  autumn: new THREE.Color('#866528'),
  winter: new THREE.Color('#5a6252'),
};

function createTaperedTubeGeometry(curve, tubularSegments, rStart, rEnd, radialSegments = 6) {
  const geo = new THREE.TubeGeometry(curve, tubularSegments, 1, radialSegments, false);
  const pos = geo.attributes.position;
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const ringVerts = radialSegments + 1;

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    const radius = THREE.MathUtils.lerp(rStart, rEnd, Math.pow(t, 0.85));
    const center = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    for (let j = 0; j < ringVerts; j++) {
      const idx = i * ringVerts + j;
      const v = (j / radialSegments) * Math.PI * 2;
      const sin = Math.sin(v);
      const cos = -Math.cos(v);
      pos.setXYZ(
        idx,
        center.x + radius * (cos * N.x + sin * B.x),
        center.y + radius * (cos * N.y + sin * B.y),
        center.z + radius * (cos * N.z + sin * B.z)
      );
    }
  }
  geo.computeVertexNormals();
  return geo;
}

function createCurvedGrassBladeGeometry() {
  const segs = 2;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const width = 0.0086 * (1 - t * 0.92);
    const y = t * 0.088;
    const archZ = t * t * 0.026;
    positions.push(-width, y, archZ);
    positions.push(width, y, archZ);
    uvs.push(0, t);
    uvs.push(1, t);
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createCurvedCardGeometry(w, h, bend = 0.04) {
  const geo = new THREE.PlaneGeometry(w, h, 2, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const nx = x / (w * 0.5);
    const ny = y / (h * 0.5);
    pos.setZ(i, -(nx * nx + ny * ny * 0.6) * bend);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createFlora(assets) {
  const group = new THREE.Group();
  group.name = 'FloraGroup';

  const barkMat = new THREE.MeshStandardMaterial({
    map: assets.pbr.bark.map,
    normalMap: assets.pbr.bark.normalMap,
    normalScale: new THREE.Vector2(1.3, 1.3),
    roughnessMap: assets.pbr.bark.roughnessMap,
    roughness: 0.92,
  });

  const deciduousSprigs = [];
  const orchardFruits = [];
  const pineBoughs = [];

  function buildMiniatureDeciduous(x, z, scale = 0.56, seed = 1, isCherry = false) {
    const y = getTerrainHeight(x, z);
    const tree = new THREE.Group();
    tree.position.set(x, y - 0.04, z);

    const leanX = (seededRand(seed) - 0.5) * 0.14 * scale;
    const leanZ = (seededRand(seed + 1) - 0.5) * 0.14 * scale;
    const trunkTop = new THREE.Vector3(leanX, 0.56 * scale, leanZ);
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(leanX * 0.4, 0.28 * scale, leanZ * 0.4),
      trunkTop,
    ]);
    const trunkMesh = new THREE.Mesh(
      createTaperedTubeGeometry(trunkCurve, 8, 0.068 * scale, 0.036 * scale, 6),
      barkMat
    );
    trunkMesh.castShadow = true;
    tree.add(trunkMesh);

    const limbCount = 4;
    for (let i = 0; i < limbCount; i++) {
      const ang = (i / limbCount) * Math.PI * 2 + seededRand(seed + i * 3) * 0.55;
      const reach = (0.30 + seededRand(seed + i * 7) * 0.12) * scale;
      const lift = (0.28 + seededRand(seed + i * 11) * 0.14) * scale;
      const tip = trunkTop.clone().add(new THREE.Vector3(Math.cos(ang) * reach, lift, Math.sin(ang) * reach));
      const limbCurve = new THREE.CatmullRomCurve3([trunkTop, tip]);
      const limbMesh = new THREE.Mesh(
        createTaperedTubeGeometry(limbCurve, 5, 0.030 * scale, 0.011 * scale, 5),
        barkMat
      );
      limbMesh.castShadow = true;
      tree.add(limbMesh);

      for (let c = 0; c < 18; c++) {
        const ox = (seededRand(seed + i * 29 + c * 3) - 0.5) * 0.36 * scale;
        const oy = (seededRand(seed + i * 37 + c * 5) - 0.38) * 0.26 * scale;
        const oz = (seededRand(seed + i * 41 + c * 7) - 0.5) * 0.36 * scale;
        deciduousSprigs.push({
          pos: tip.clone().add(new THREE.Vector3(ox, oy, oz)).add(tree.position),
          rotX: (seededRand(seed + c * 11 + i) - 0.5) * 1.15,
          rotY: seededRand(seed + c * 13 + i) * Math.PI * 2,
          rotZ: (seededRand(seed + c * 17 + i) - 0.5) * 0.9,
          scale: (0.28 + seededRand(seed + c * 23) * 0.14) * scale,
          colorIdx: (i + c) % 3,
          isCherry,
          phase: seededRand(seed + i + c * 2) * Math.PI * 2,
        });
      }

      // Hang 2-3 glossy orchard fruits / berries along outer canopy of non-cherry trees
      if (!isCherry) {
        const fruitPerLimb = seededRand(seed + i * 19) > 0.35 ? 2 : 1;
        for (let f = 0; f < fruitPerLimb; f++) {
          const fa = ang + (seededRand(seed + i * 43 + f * 17) - 0.5) * 1.1;
          const fr = (0.14 + seededRand(seed + i * 53 + f * 23) * 0.14) * scale;
          const fy = (-0.05 + seededRand(seed + i * 61 + f * 31) * 0.14) * scale;
          orchardFruits.push({
            pos: tip
              .clone()
              .add(new THREE.Vector3(Math.cos(fa) * fr, fy, Math.sin(fa) * fr))
              .add(tree.position),
            scale: (0.017 + seededRand(seed + i * 71 + f * 13) * 0.008) * (scale / 0.58),
            kind: (seed + i + f) % 3, // 0: crimson apple, 1: golden-blush peach/persimmon, 2: orchard red
          });
        }
      }
    }
    group.add(tree);
  }

  function buildMiniaturePine(x, z, scale = 0.58, seed = 10) {
    const y = getTerrainHeight(x, z);
    const tree = new THREE.Group();
    tree.position.set(x, y - 0.05, z);

    const hScale = scale * (0.82 + seededRand(seed * 3.1) * 0.42);
    const wScale = scale * (0.86 + seededRand(seed * 5.7) * 0.34);
    const swayX = (seededRand(seed) - 0.5) * 0.11 * hScale;
    const swayZ = (seededRand(seed + 4) - 0.5) * 0.08 * hScale;
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(swayX * 0.4, 0.5 * hScale, swayZ * 0.4 + 0.02 * hScale),
      new THREE.Vector3(swayX, 1.02 * hScale, swayZ + 0.03 * hScale),
    ]);
    const trunk = new THREE.Mesh(
      createTaperedTubeGeometry(trunkCurve, 7, 0.046 * wScale, 0.011 * wScale, 5),
      barkMat
    );
    trunk.castShadow = true;
    tree.add(trunk);

    // Organic, asymmetrical alpine conifer whorls with wind gaps & irregular limb reach
    for (let tier = 0; tier < 6; tier++) {
      const t = 0.18 + tier * 0.152 + (seededRand(seed + tier * 7) - 0.5) * 0.03;
      const pt = trunkCurve.getPointAt(THREE.MathUtils.clamp(t, 0.12, 0.98)).add(tree.position);
      const tierNorm = tier / 5;
      const boughCount = 8 - Math.floor(tier * 0.55);
      const boughBase = (0.43 - tier * 0.048) * wScale;

      for (let b = 0; b < boughCount; b++) {
        // Natural wind-carved branch gaps in mid-tiers
        if (tier > 0 && tier < 5 && seededRand(seed + tier * 17 + b * 11) < 0.16) continue;
        const angJitter = (seededRand(seed + tier * 13 + b * 5) - 0.5) * 0.38;
        const ang = (b / boughCount) * Math.PI * 2 + tier * 0.78 + angJitter;
        const reachMod = 0.78 + seededRand(seed + tier * 19 + b * 3) * 0.44;
        const boughScale = boughBase * reachMod;
        pineBoughs.push({
          pos: pt.clone().add(new THREE.Vector3(Math.cos(ang) * boughScale * 0.19, (seededRand(b + tier) - 0.5) * 0.02, Math.sin(ang) * boughScale * 0.19)),
          rotY: -ang + Math.PI / 2,
          pitch: 0.68 + (seededRand(seed + tier * 10 + b) - 0.5) * 0.28,
          scale: boughScale,
          phase: seed + tier + b,
          tierNorm,
        });
      }
      // Crown tip / inner tuft
      pineBoughs.push({
        pos: pt.clone(),
        rotY: tier * 1.3 + seededRand(seed + tier) * 0.8,
        pitch: 0.26 + (seededRand(seed + tier * 3) - 0.5) * 0.14,
        scale: boughBase * (0.85 + seededRand(seed + tier * 9) * 0.22),
        phase: seed + tier,
        tierNorm: Math.min(1, tierNorm + 0.1),
      });
    }
    group.add(tree);
  }

  // 12 Miniature Deciduous & Cherry Trees framing cottage, meadows, and lakeshore
  const deciduousSpecs = [
    [-2.75, 0.15, 0.68, 11, false],
    [-2.52, 0.86, 0.58, 19, true],   // Pink cherry near cottage
    [-1.45, 0.22, 0.62, 27, false],
    [-2.92, 1.48, 0.55, 33, false],
    [-1.85, 1.52, 0.52, 41, false],
    [-0.95, 0.45, 0.54, 49, false],
    [1.05, 0.18, 0.56, 57, false],
    [1.62, 0.42, 0.62, 65, true],    // Pink cherry on right meadow
    [2.65, 1.25, 0.58, 73, false],
    [2.18, -0.25, 0.55, 81, false],
    [-2.85, -0.65, 0.60, 89, false],
    [2.95, -0.82, 0.52, 97, false],
  ];
  for (const [tx, tz, sc, sd, cherry] of deciduousSpecs) {
    buildMiniatureDeciduous(tx, tz, sc, sd, cherry);
  }

  // 32 Miniature Alpine Conifers (tall ridge spruces + 8 dwarf young pines)
  const pineCoords = [
    [-2.95, -1.85, 0.64], [-2.55, -1.25, 0.56], [-2.12, -1.92, 0.72], [-1.75, -1.15, 0.58],
    [-1.42, -2.25, 0.62], [-0.95, -1.10, 0.52], [-0.72, -1.95, 0.66], [-0.45, -1.35, 0.48],
    [0.25, -1.55, 0.52], [0.58, -1.05, 0.58], [0.88, -1.98, 0.68], [1.12, -0.75, 0.54],
    [1.38, -1.92, 0.64], [1.88, -1.12, 0.56], [2.25, -1.82, 0.66], [2.52, -0.88, 0.54],
    [2.95, -1.62, 0.62], [-3.12, -0.15, 0.52], [-2.35, -0.45, 0.46], [0.75, -0.32, 0.48],
    [1.52, -0.38, 0.50], [-1.62, -0.58, 0.46], [2.85, -0.25, 0.48], [-0.62, -2.35, 0.56],
    [-2.68, -0.85, 0.34], [-1.22, -0.82, 0.38], [0.42, -0.78, 0.32], [1.82, -0.68, 0.36],
    [2.42, -1.32, 0.40], [-1.92, -1.58, 0.42], [1.05, -1.45, 0.35], [-0.15, -1.90, 0.44],
  ];
  for (let i = 0; i < pineCoords.length; i++) {
    const [px, pz, psc] = pineCoords[i];
    buildMiniaturePine(px, pz, psc, 110 + i * 7);
  }

  const dummy = new THREE.Object3D();

  const leafUniforms = {
    uTime: { value: 0 },
    uWind: { value: 1.0 },
    uWinterShrink: { value: 1.0 },
  };
  const leafCardGeo = createCurvedCardGeometry(1.0, 1.0, 0.08);
  const leafCardMat = new THREE.MeshStandardMaterial({
    map: assets.leafCard,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.78,
  });
  leafCardMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = leafUniforms.uTime;
    shader.uniforms.uWind = leafUniforms.uWind;
    shader.uniforms.uWinterShrink = leafUniforms.uWinterShrink;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uWind;
        uniform float uWinterShrink;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        transformed *= uWinterShrink;
        #ifdef USE_INSTANCING
          vec4 iOrigin = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float lPhase = iOrigin.x * 3.7 + iOrigin.z * 2.9 + iOrigin.y * 4.3;
          float lSway = sin(uTime * 1.9 + lPhase) * 0.045 * uWind;
          float lc = cos(lSway);
          float ls = sin(lSway);
          transformed.yz = mat2(lc, -ls, ls, lc) * transformed.yz;
          transformed.xz = mat2(lc, -ls * 0.5, ls * 0.5, lc) * transformed.xz;
        #endif`
      );
  };
  const leafInstanced = new THREE.InstancedMesh(leafCardGeo, leafCardMat, deciduousSprigs.length);
  leafInstanced.castShadow = true;
  leafInstanced.receiveShadow = true;
  for (let i = 0; i < deciduousSprigs.length; i++) {
    const sp = deciduousSprigs[i];
    dummy.position.copy(sp.pos);
    dummy.rotation.set(sp.rotX, sp.rotY, sp.rotZ);
    dummy.scale.setScalar(sp.scale);
    dummy.updateMatrix();
    leafInstanced.setMatrixAt(i, dummy.matrix);
  }
  leafInstanced.instanceMatrix.needsUpdate = true;
  leafInstanced.name = 'DeciduousCanopy';
  group.add(leafInstanced);

  // Glossy seasonal orchard fruits hanging among deciduous canopies (single InstancedMesh)
  const fruitUniforms = {
    uTime: { value: 0 },
    uWind: { value: 1.0 },
    uFruitScale: { value: 0.88 },
  };
  const fruitGeo = new THREE.SphereGeometry(1.0, 9, 7);
  const fruitMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.26,
    metalness: 0.05,
  });
  fruitMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = fruitUniforms.uTime;
    shader.uniforms.uWind = fruitUniforms.uWind;
    shader.uniforms.uFruitScale = fruitUniforms.uFruitScale;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uWind;
        uniform float uFruitScale;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        transformed *= uFruitScale;
        #ifdef USE_INSTANCING
          vec4 fOrigin = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float fPhase = fOrigin.x * 3.7 + fOrigin.z * 2.9 + fOrigin.y * 4.3;
          float fSway = sin(uTime * 1.9 + fPhase) * 0.04 * uWind;
          transformed.x += fSway * 0.4;
        #endif`
      );
  };
  const fruitInstanced = new THREE.InstancedMesh(fruitGeo, fruitMat, Math.max(1, orchardFruits.length));
  fruitInstanced.name = 'OrchardFruits';
  fruitInstanced.castShadow = false;
  fruitInstanced.receiveShadow = true;
  for (let i = 0; i < orchardFruits.length; i++) {
    const fr = orchardFruits[i];
    dummy.position.copy(fr.pos);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(fr.scale, fr.scale * 0.92, fr.scale);
    dummy.updateMatrix();
    fruitInstanced.setMatrixAt(i, dummy.matrix);
  }
  fruitInstanced.instanceMatrix.needsUpdate = true;
  group.add(fruitInstanced);

  const fallingFruits = [];
  const fallingFruitGeo = new THREE.SphereGeometry(0.019, 8, 6);
  const fallingFruitMats = [
    new THREE.MeshStandardMaterial({ color: '#d93d32', roughness: 0.26, metalness: 0.05 }),
    new THREE.MeshStandardMaterial({ color: '#ec9234', roughness: 0.28, metalness: 0.04 }),
    new THREE.MeshStandardMaterial({ color: '#f07c6a', roughness: 0.28, metalness: 0.04 }),
  ];

  const pineUniforms = {
    uTime: { value: 0 },
    uWind: { value: 1.0 },
  };
  const pineCardGeo = createCurvedCardGeometry(1.0, 1.0, 0.07);
  const pineCardMat = new THREE.MeshStandardMaterial({
    map: assets.pineBoughCard,
    alphaTest: 0.36,
    side: THREE.DoubleSide,
    roughness: 0.86,
    color: '#ffffff',
  });
  pineCardMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = pineUniforms.uTime;
    shader.uniforms.uWind = pineUniforms.uWind;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uWind;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec4 pOrigin = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float pPhase = pOrigin.x * 3.1 + pOrigin.z * 2.7 + pOrigin.y * 3.9;
          float pSway = sin(uTime * 1.6 + pPhase) * 0.03 * uWind;
          float pc = cos(pSway);
          float ps = sin(pSway);
          transformed.yz = mat2(pc, -ps, ps, pc) * transformed.yz;
        #endif`
      );
  };
  const pineInstanced = new THREE.InstancedMesh(pineCardGeo, pineCardMat, pineBoughs.length);
  pineInstanced.castShadow = true;
  pineInstanced.receiveShadow = true;
  for (let i = 0; i < pineBoughs.length; i++) {
    const pb = pineBoughs[i];
    dummy.position.copy(pb.pos);
    dummy.rotation.set(0, pb.rotY, 0);
    dummy.rotateX(pb.pitch);
    dummy.scale.setScalar(pb.scale);
    dummy.updateMatrix();
    pineInstanced.setMatrixAt(i, dummy.matrix);
  }
  pineInstanced.instanceMatrix.needsUpdate = true;
  group.add(pineInstanced);

  // 2. Real Photoscanned GLTF Ferns (`fern_02`) & Moss Cushions (`moss_01`) + Sculpted Swamp Driftwood
  const detailDecorGroup = new THREE.Group();
  detailDecorGroup.name = 'FloraDetailDecor';
  group.add(detailDecorGroup);

  const fernLocations = [
    [-0.68, -0.62, 0.22], [0.38, -0.56, 0.24], [-0.52, 0.35, 0.20], [0.48, 0.36, 0.22],
    [-2.42, 0.22, 0.20], [-1.72, 0.25, 0.18], [1.95, 0.05, 0.24], [2.15, 0.78, 0.22],
    [2.92, 0.62, 0.22], [2.78, -0.15, 0.20], [-1.25, 1.72, 0.19], [2.35, 1.48, 0.21],
  ];
  const fernClones = [];
  for (let i = 0; i < fernLocations.length; i++) {
    const [fx, fz, fh] = fernLocations[i];
    if (distanceToStream(fx, fz) < 0.44) continue;
    const fy = getTerrainHeight(fx, fz);
    if (fy < WATER_LEVEL + 0.01) continue;
    const f = assets.cloneNormalizedModel('fern', fh, false, false);
    if (f) {
      f.position.set(fx, fy - 0.02, fz);
      f.rotation.y = i * 1.4;
      detailDecorGroup.add(f);
      fernClones.push(f);
    }
  }

  const mossLocations = [
    [-0.48, -0.35, 0.12], [0.32, -0.25, 0.11], [-2.58, 0.65, 0.12],
    [2.12, 0.42, 0.14], [2.85, 0.22, 0.12], [0.68, 0.86, 0.11],
  ];
  for (let i = 0; i < mossLocations.length; i++) {
    const [mx, mz, mh] = mossLocations[i];
    const my = getTerrainHeight(mx, mz);
    const m = assets.cloneNormalizedModel('moss', mh, false, false);
    if (m) {
      m.position.set(mx, my - 0.015, mz);
      m.rotation.y = i * 1.9;
      detailDecorGroup.add(m);
    }
  }

  // Lightweight sculpted gnarled driftwood log resting in the right swamp cove (~320 tris vs 101K raw scan)
  const driftwoodGroup = new THREE.Group();
  const mainLogCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 0.02, -0.04),
    new THREE.Vector3(-0.04, 0.055, 0.02),
    new THREE.Vector3(0.14, 0.095, -0.02),
    new THREE.Vector3(0.28, 0.14, 0.04),
  ]);
  const mainLog = new THREE.Mesh(createTaperedTubeGeometry(mainLogCurve, 12, 0.042, 0.018, 7), barkMat);
  mainLog.castShadow = true;
  mainLog.receiveShadow = true;
  driftwoodGroup.add(mainLog);
  const snag1Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.05, 0.065, 0.01),
    new THREE.Vector3(0.12, 0.14, 0.08),
  ]);
  const snag1 = new THREE.Mesh(createTaperedTubeGeometry(snag1Curve, 6, 0.018, 0.006, 5), barkMat);
  const snag2Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0.045, 0.01),
    new THREE.Vector3(-0.15, 0.11, -0.07),
  ]);
  const snag2 = new THREE.Mesh(createTaperedTubeGeometry(snag2Curve, 6, 0.016, 0.005, 5), barkMat);
  driftwoodGroup.add(snag1, snag2);
  driftwoodGroup.position.set(2.55, SWAMP_LEVEL - 0.08, 0.18);
  driftwoodGroup.rotation.set(0.12, 0.85, 0.15);
  group.add(driftwoodGroup);

  // 3. ~4,600 Ultra-Fine Short Velvety Grass Blades with Backlit Subsurface Scattering (SSS)
  const GRASS_COUNT = 4600;
  const bladeGeo = createCurvedGrassBladeGeometry();

  const grassUniforms = {
    uTime: { value: 0 },
    uWind: { value: 1.0 },
    uSeasonCol: { value: new THREE.Color('#4a7a2e') },
    uSnow: { value: 0.0 },
    uSunDir: { value: new THREE.Vector3(0.5, 0.8, 0.4) },
    uBrushPos: { value: new THREE.Vector3(0, -100, 0) },
    uBrushDir: { value: new THREE.Vector2(0, 0) },
    uBrushStrength: { value: 0.0 },
  };

  const grassMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.82,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  grassMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = grassUniforms.uTime;
    shader.uniforms.uWind = grassUniforms.uWind;
    shader.uniforms.uSeasonCol = grassUniforms.uSeasonCol;
    shader.uniforms.uSnow = grassUniforms.uSnow;
    shader.uniforms.uSunDir = grassUniforms.uSunDir;
    shader.uniforms.uBrushPos = grassUniforms.uBrushPos;
    shader.uniforms.uBrushDir = grassUniforms.uBrushDir;
    shader.uniforms.uBrushStrength = grassUniforms.uBrushStrength;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uWind;
        uniform vec3 uBrushPos;
        uniform vec2 uBrushDir;
        uniform float uBrushStrength;
        varying float vHeightNorm;
        varying vec3 vGrassWorldPos;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vHeightNorm = clamp(position.y / 0.088, 0.0, 1.0);
        vec4 instPos = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float gust = sin(uTime * 2.1 + instPos.x * 2.6 + instPos.z * 1.9) * 0.5 + 0.5;
        float sway = (sin(uTime * 3.3 + instPos.x * 4.8) * 0.018 + gust * 0.016) * uWind;
        transformed.x += sway * vHeightNorm * vHeightNorm;
        transformed.z += cos(uTime * 2.7 + instPos.z * 4.2) * 0.010 * uWind * vHeightNorm * vHeightNorm;
        vec2 toBlade = instPos.xz - uBrushPos.xz;
        float bDist = length(toBlade);
        float bMask = smoothstep(0.95, 0.05, bDist) * uBrushStrength;
        if (bMask > 0.001) {
          vec2 partDir = toBlade / max(bDist, 0.02);
          vec2 bend = partDir * 0.028 + uBrushDir * 0.065;
          transformed.xz += bend * bMask * vHeightNorm * vHeightNorm;
          transformed.y -= 0.018 * bMask * vHeightNorm * vHeightNorm;
        }
        vGrassWorldPos = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uSeasonCol;
        uniform float uSnow;
        uniform vec3 uSunDir;
        varying float vHeightNorm;
        varying vec3 vGrassWorldPos;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 baseTint = uSeasonCol * (0.40 + 0.68 * pow(vHeightNorm, 0.72));
        vec3 viewD = normalize(cameraPosition - vGrassWorldPos);
        float sss = pow(max(dot(viewD, -normalize(uSunDir)), 0.0), 3.0) * vHeightNorm * (1.0 - uSnow);
        baseTint += uSeasonCol * vec3(0.45, 0.60, 0.18) * sss * 0.75;
        vec3 snowTip = mix(baseTint, vec3(0.88, 0.93, 0.98), uSnow * smoothstep(0.32, 1.0, vHeightNorm) * 0.85);
        diffuseColor.rgb *= snowTip;`
      );
  };

  const grassMesh = new THREE.InstancedMesh(bladeGeo, grassMat, GRASS_COUNT);
  grassMesh.receiveShadow = true;

  const grassTint = new THREE.Color();
  let placed = 0;
  let clumpAttempts = 0;

  while (placed < GRASS_COUNT && clumpAttempts < 9000) {
    clumpAttempts++;
    const gx = (seededRand(clumpAttempts * 1.7) * 2 - 1) * 3.38;
    const gz = (seededRand(clumpAttempts * 3.1 + 5) * 2 - 1) * 2.58;

    // Skip cottage footprint, dirt footpath, and rapids chute
    if (Math.hypot(gx + 2.08, gz - 0.42) < 0.55) continue;
    if (distanceToTrail(gx, gz) < 0.14) continue;
    if (distanceToStream(gx, gz) < 0.24) continue;

    const w = getBiomeWeights(gx, gz);
    if (w.height < WATER_LEVEL + 0.03) continue;

    const hx = getTerrainHeight(gx + 0.07, gz);
    const hz = getTerrainHeight(gx, gz + 0.07);
    const slope = Math.hypot(hx - w.height, hz - w.height) / 0.07;
    if (slope > 0.78) continue;

    const clumpTint = 0.78 + seededRand(clumpAttempts * 13.7) * 0.34;
    const clumpSize = 5 + Math.floor(seededRand(clumpAttempts * 19.3) * 5);

    for (let b = 0; b < clumpSize && placed < GRASS_COUNT; b++) {
      const ang = seededRand(clumpAttempts * 7 + b * 3.1) * Math.PI * 2;
      const rad = seededRand(clumpAttempts * 11 + b * 5.3) * 0.058;
      const bx = THREE.MathUtils.clamp(gx + Math.cos(ang) * rad, -3.42, 3.42);
      const bz = THREE.MathUtils.clamp(gz + Math.sin(ang) * rad, -2.62, 2.62);
      const by = getTerrainHeight(bx, bz);
      if (by < WATER_LEVEL + 0.02) continue;

      dummy.position.set(bx, by - 0.01, bz);
      dummy.rotation.set(
        (seededRand(clumpAttempts + b * 2.1) - 0.5) * 0.24,
        ang + (seededRand(b * 9.7) - 0.5) * 0.8,
        (seededRand(clumpAttempts + b * 4.7) - 0.5) * 0.24
      );
      const s = 0.58 + seededRand(clumpAttempts * 3 + b * 7.1) * 0.62;
      dummy.scale.set(s, s * (0.76 + w.meadow * 0.35), s);
      dummy.updateMatrix();
      grassMesh.setMatrixAt(placed, dummy.matrix);

      grassTint.setRGB(clumpTint, clumpTint * (0.96 + seededRand(b) * 0.08), clumpTint * 0.92);
      grassMesh.setColorAt(placed, grassTint);
      placed++;
    }
  }
  grassMesh.count = placed;
  grassMesh.instanceMatrix.needsUpdate = true;
  if (grassMesh.instanceColor) grassMesh.instanceColor.needsUpdate = true;
  group.add(grassMesh);

  // 4. Right Swamp Cove Reeds, Lily Pads & Multi-Petal Lotus Blooms
  const reedMat = new THREE.MeshStandardMaterial({ color: '#456430', roughness: 0.85 });
  const cattailHeadMat = new THREE.MeshStandardMaterial({ color: '#583722', roughness: 0.92 });
  const reedTufts = [
    [2.12, 0.12], [2.25, 0.65], [2.98, 0.32], [2.85, -0.05], [2.52, 0.82],
  ];
  for (let i = 0; i < reedTufts.length; i++) {
    const [rx, rz] = reedTufts[i];
    const ry = Math.max(SWAMP_LEVEL - 0.10, getTerrainHeight(rx, rz));
    for (let k = 0; k < 5; k++) {
      const ox = rx + (seededRand(i * 10 + k) - 0.5) * 0.16;
      const oz = rz + (seededRand(i * 15 + k) - 0.5) * 0.16;
      const h = 0.24 + seededRand(i * 20 + k) * 0.20;
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.011, h, 5), reedMat);
      stalk.position.set(ox, ry + h * 0.42, oz);
      stalk.rotation.z = (seededRand(i + k) - 0.5) * 0.26;
      stalk.castShadow = false;
      group.add(stalk);
      if (k % 2 === 0) {
        const head = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.07, 7), cattailHeadMat);
        head.position.set(ox, ry + h * 0.78, oz);
        head.rotation.z = stalk.rotation.z;
        group.add(head);
      }
    }
  }

  // 6 shallow-shore sedge tufts along lake banks softening land-to-water transition
  const shoreSedges = [
    [-0.55, 1.38], [0.58, 1.02], [1.92, 1.25], [2.35, 1.72], [-0.12, 2.02], [2.18, 2.28],
  ];
  for (let s = 0; s < shoreSedges.length; s++) {
    const [sx, sz] = shoreSedges[s];
    const sy = Math.max(WATER_LEVEL - 0.06, getTerrainHeight(sx, sz));
    for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * Math.PI * 2 + seededRand(s * 7 + k);
      const ox = sx + Math.cos(ang) * 0.04;
      const oz = sz + Math.sin(ang) * 0.04;
      const bh = 0.09 + seededRand(s * 11 + k) * 0.08;
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.006, bh, 4), reedMat);
      blade.position.set(ox, sy + bh * 0.42, oz);
      blade.rotation.set((seededRand(k + 3) - 0.5) * 0.45, ang, (seededRand(s + k) - 0.5) * 0.45);
      group.add(blade);
    }
  }

  const lilyPadPositions = [
    [2.38, 0.36, 0.11],
    [2.68, 0.44, 0.12],
    [2.52, 0.16, 0.10],
    [2.78, 0.22, 0.11],
  ];
  const lilyPadMat = new THREE.MeshStandardMaterial({ color: '#3f6e34', roughness: 0.52 });
  const petalMat = new THREE.MeshStandardMaterial({ color: '#f7c1d0', roughness: 0.48, side: THREE.DoubleSide });
  const stamenMat = new THREE.MeshStandardMaterial({ color: '#f2c84b', roughness: 0.5 });
  const lotusFlowers = [];
  for (let i = 0; i < lilyPadPositions.length; i++) {
    const [lx, lz, rad] = lilyPadPositions[i];
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 0.012, 16, 1, false, 0, Math.PI * 1.82), lilyPadMat);
    pad.position.set(lx, SWAMP_LEVEL + 0.008, lz);
    pad.rotation.y = i * 1.3;
    pad.receiveShadow = true;
    group.add(pad);

    if (i < 2) {
      const lotus = new THREE.Group();
      lotus.position.set(lx, SWAMP_LEVEL + 0.014, lz);
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), stamenMat);
      center.position.y = 0.012;
      lotus.add(center);
      for (let p = 0; p < 8; p++) {
        const pa = (p / 8) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.036, 5), petalMat);
        petal.position.set(Math.cos(pa) * 0.018, 0.015, Math.sin(pa) * 0.018);
        petal.rotation.z = -Math.cos(pa) * 0.72;
        petal.rotation.x = Math.sin(pa) * 0.72;
        lotus.add(petal);
      }
      group.add(lotus);
      lotusFlowers.push(lotus);
    }
  }

  // 5. Wildflowers & Night-Glowing Mushrooms (with serene bloom animation & pollen bursts)
  const dynamicPlantsGroup = new THREE.Group();
  group.add(dynamicPlantsGroup);

  const glowMushrooms = [];
  const sproutingPlants = [];
  const bloomMotes = [];
  const flowerColors = ['#f6d458', '#e99eb6', '#b7a9f2', '#f7f3eb'];
  const flowerStemGeo = new THREE.CylinderGeometry(0.003, 0.005, 0.058, 4);
  const flowerPetalGeo = new THREE.SphereGeometry(0.010, 6, 5);
  const flowerCoreGeo = new THREE.SphereGeometry(0.007, 6, 6);
  const flowerPetalMats = new Map(
    flowerColors.map((hex) => [hex, new THREE.MeshStandardMaterial({ color: hex, roughness: 0.55 })])
  );
  const mushroomStemGeo = new THREE.CylinderGeometry(0.006, 0.010, 0.044, 6);
  const mushroomCapGeo = new THREE.SphereGeometry(0.026, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const mushroomStemMat = new THREE.MeshStandardMaterial({ color: '#d7dfd9', roughness: 0.7 });

  function spawnBloomMotes(x, y, z, colorHex) {
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: assets.softGlow,
          color: colorHex,
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      sp.position.set(x + (Math.random() - 0.5) * 0.04, y + 0.04, z + (Math.random() - 0.5) * 0.04);
      sp.scale.setScalar(0.036);
      sp.userData = {
        age: 0,
        vx: (Math.random() - 0.5) * 0.09,
        vy: 0.14 + Math.random() * 0.12,
        vz: (Math.random() - 0.5) * 0.09,
      };
      dynamicPlantsGroup.add(sp);
      bloomMotes.push(sp);
    }
  }

  function spawnWildflower(x, z, colorHex, animate = false) {
    const y = getTerrainHeight(x, z);
    if (y < WATER_LEVEL + 0.02) return;
    const fGroup = new THREE.Group();
    fGroup.position.set(x, y - 0.008, z);
    const stem = new THREE.Mesh(flowerStemGeo, reedMat);
    stem.position.y = 0.028;
    fGroup.add(stem);

    let pMat = flowerPetalMats.get(colorHex);
    if (!pMat) {
      pMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.55 });
      flowerPetalMats.set(colorHex, pMat);
    }
    for (let p = 0; p < 5; p++) {
      const pa = (p / 5) * Math.PI * 2;
      const pet = new THREE.Mesh(flowerPetalGeo, pMat);
      pet.scale.set(1.2, 0.45, 0.8);
      pet.position.set(Math.cos(pa) * 0.011, 0.058, Math.sin(pa) * 0.011);
      pet.rotation.y = -pa;
      fGroup.add(pet);
    }
    const core = new THREE.Mesh(flowerCoreGeo, stamenMat);
    core.position.y = 0.060;
    fGroup.add(core);

    if (animate) {
      fGroup.scale.setScalar(0.01);
      sproutingPlants.push({ mesh: fGroup, t: 0 });
      spawnBloomMotes(x, y, z, colorHex);
    }
    dynamicPlantsGroup.add(fGroup);
  }

  function spawnGlowMushroom(x, z, animate = false) {
    const y = getTerrainHeight(x, z);
    if (y < WATER_LEVEL + 0.01) return;
    const mGroup = new THREE.Group();
    mGroup.position.set(x, y - 0.008, z);
    const stem = new THREE.Mesh(mushroomStemGeo, mushroomStemMat);
    stem.position.y = 0.022;
    const capMat = new THREE.MeshStandardMaterial({
      color: '#8cf4de',
      emissive: new THREE.Color('#42e3c2'),
      emissiveIntensity: 0.1,
      roughness: 0.35,
    });
    const cap = new THREE.Mesh(mushroomCapGeo, capMat);
    cap.position.y = 0.044;
    mGroup.add(stem, cap);

    if (animate) {
      mGroup.scale.setScalar(0.01);
      sproutingPlants.push({ mesh: mGroup, t: 0 });
      spawnBloomMotes(x, y, z, '#70f5d8');
    }
    dynamicPlantsGroup.add(mGroup);
    glowMushrooms.push({ mat: capMat, phase: Math.random() * 6 });
  }

  for (let i = 0; i < 12; i++) {
    const fx = -2.9 + seededRand(i * 4.1) * 5.6;
    const fz = 0.1 + seededRand(i * 7.3) * 2.1;
    if (getTerrainHeight(fx, fz) > WATER_LEVEL + 0.05 && distanceToTrail(fx, fz) > 0.16) {
      spawnWildflower(fx, fz, flowerColors[i % flowerColors.length], false);
    }
  }
  const initialMushrooms = [
    [-2.42, 0.18], [-1.52, 0.34], [2.15, 0.12], [2.85, 0.68], [0.55, 0.48],
  ];
  for (const [mx, mz] of initialMushrooms) {
    spawnGlowMushroom(mx, mz, false);
  }

  // 6. Floating Autumn Maple Leaves Drifting on the Lake Surface
  const autumnLeaves = [];
  const mapleColors = ['#c94222', '#df7624', '#e8a228', '#a62a1d'];
  const mapleGeo = new THREE.CircleGeometry(0.026, 5);
  mapleGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < 8; i++) {
    const leaf = new THREE.Mesh(
      mapleGeo,
      new THREE.MeshStandardMaterial({ color: mapleColors[i % mapleColors.length], roughness: 0.72, side: THREE.DoubleSide })
    );
    leaf.userData = {
      cx: 0.95 + (seededRand(i * 3.3) - 0.5) * 1.4,
      cz: 1.85 + (seededRand(i * 6.7) - 0.5) * 0.85,
      phase: i * 1.2,
    };
    leaf.position.set(leaf.userData.cx, WATER_LEVEL + 0.008, leaf.userData.cz);
    leaf.visible = false;
    group.add(leaf);
    autumnLeaves.push(leaf);
  }

  function plantAt(point, isNight) {
    const cx = THREE.MathUtils.clamp(point.x, -3.35, 3.35);
    const cz = THREE.MathUtils.clamp(point.z, -2.55, 2.55);
    if (isNight) {
      spawnGlowMushroom(cx, cz, true);
      return 'mushroom';
    }
    const col = flowerColors[Math.floor(Math.random() * flowerColors.length)];
    spawnWildflower(cx, cz, col, true);
    return 'flower';
  }

  function applyWindBrush(worldPoint, dirX = 0, dirZ = 0, strength = 1.0) {
    if (!worldPoint) return;
    grassUniforms.uBrushPos.value.copy(worldPoint);
    const len = Math.hypot(dirX, dirZ);
    if (len > 0.001) {
      grassUniforms.uBrushDir.value.set(dirX / len, dirZ / len);
    }
    grassUniforms.uBrushStrength.value = Math.min(1.35, Math.max(grassUniforms.uBrushStrength.value, strength));

    if (strength > 0.65 && Math.random() < 0.36 && bloomMotes.length < 48) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: assets.softGlow,
          color: '#f8d2df',
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
        })
      );
      sp.position.set(
        worldPoint.x + (Math.random() - 0.5) * 0.24,
        worldPoint.y + 0.08,
        worldPoint.z + (Math.random() - 0.5) * 0.24
      );
      sp.scale.setScalar(0.032);
      sp.userData = {
        age: 0,
        vx: (len > 0.001 ? dirX / len : (Math.random() - 0.5)) * 0.35 + (Math.random() - 0.5) * 0.12,
        vy: 0.16 + Math.random() * 0.14,
        vz: (len > 0.001 ? dirZ / len : (Math.random() - 0.5)) * 0.35 + (Math.random() - 0.5) * 0.12,
      };
      dynamicPlantsGroup.add(sp);
      bloomMotes.push(sp);
    }
  }

  const FRUIT_SEASON_COLORS = {
    spring: [new THREE.Color('#f28f7e'), new THREE.Color('#e8685c'), new THREE.Color('#f4b266')],
    summer: [new THREE.Color('#d94638'), new THREE.Color('#92ba46'), new THREE.Color('#eb8244')],
    autumn: [new THREE.Color('#cc2e22'), new THREE.Color('#eb8824'), new THREE.Color('#e24e2b')],
    winter: [new THREE.Color('#b63834'), new THREE.Color('#c84e42'), new THREE.Color('#a4302c')],
  };

  let currentWinterWeight = 0;

  function shakeTreeAt(worldPoint, waterSystem = null) {
    if (!worldPoint) return 0;
    if (currentWinterWeight > 0.55) {
      spawnBloomMotes(worldPoint.x, worldPoint.y, worldPoint.z, '#e8f4ff');
      return 0;
    }
    let dropped = 0;
    // Find up to 4 nearest fruits to the clicked canopy point and drop them with bounce physics
    const nearby = orchardFruits
      .map((fr) => ({ fr, dSq: fr.pos.distanceToSquared(worldPoint) }))
      .filter((item) => item.dSq < 0.72)
      .sort((a, b) => a.dSq - b.dSq)
      .slice(0, 4);

    const spawnList = nearby.length > 0 ? nearby.map((n) => n.fr) : [];
    for (let i = 0; i < spawnList.length && fallingFruits.length < 24; i++) {
      const fr = spawnList[i];
      const mat = fallingFruitMats[fr.kind % fallingFruitMats.length];
      const mesh = new THREE.Mesh(fallingFruitGeo, mat);
      mesh.position.copy(fr.pos);
      mesh.scale.set(1.0, 0.92, 1.0);
      mesh.userData = {
        vx: (Math.random() - 0.5) * 0.42,
        vy: 0.18 + Math.random() * 0.22,
        vz: (Math.random() - 0.5) * 0.42,
        age: 0,
        bounces: 0,
        waterSystem,
      };
      dynamicPlantsGroup.add(mesh);
      fallingFruits.push(mesh);
      dropped++;
    }

    // Also flutter 6 celebratory leaves/petals from the shaken canopy
    spawnBloomMotes(worldPoint.x, worldPoint.y, worldPoint.z, dropped > 0 ? '#f6a26c' : '#f4c0d2');
    return dropped;
  }

  let elapsed = 0;
  let lastFloraSeasonSig = '';
  const cDec = [new THREE.Color(), new THREE.Color(), new THREE.Color()];
  const cChr = [new THREE.Color(), new THREE.Color(), new THREE.Color()];
  const cFruit = [new THREE.Color(), new THREE.Color(), new THREE.Color()];
  const tmpCol = new THREE.Color();
  const pineCol = new THREE.Color();
  const pineDark = new THREE.Color('#1a361e');
  const pineTip = new THREE.Color('#39693d');
  const pineSnow = new THREE.Color('#bfd3e2');

  function mixPalette(pal, idx, weights, out) {
    const sp = pal.spring[idx];
    const su = pal.summer[idx];
    const au = pal.autumn[idx];
    const wi = pal.winter[idx];
    out.setRGB(
      sp.r * weights.spring + su.r * weights.summer + au.r * weights.autumn + wi.r * weights.winter,
      sp.g * weights.spring + su.g * weights.summer + au.g * weights.autumn + wi.g * weights.winter,
      sp.b * weights.spring + su.b * weights.summer + au.b * weights.autumn + wi.b * weights.winter
    );
  }

  function update(dt, { weights, snowAmount, nightWeight, windStrength = 1, sunDir }) {
    elapsed += dt;
    grassUniforms.uTime.value = elapsed;
    grassUniforms.uWind.value = windStrength;
    grassUniforms.uSnow.value = snowAmount;
    grassUniforms.uBrushStrength.value *= Math.exp(-dt * 3.2);
    if (sunDir) grassUniforms.uSunDir.value.copy(sunDir);

    currentWinterWeight = weights.winter;
    leafUniforms.uTime.value = elapsed;
    leafUniforms.uWind.value = windStrength;
    leafUniforms.uWinterShrink.value = Math.max(0.15, 1 - weights.winter * 0.85);
    fruitUniforms.uTime.value = elapsed;
    fruitUniforms.uWind.value = windStrength;
    const fruitScale = weights.spring * 0.78 + weights.summer * 0.98 + weights.autumn * 1.18;
    fruitUniforms.uFruitScale.value = fruitScale;
    fruitInstanced.visible = fruitScale > 0.06;
    pineUniforms.uTime.value = elapsed;
    pineUniforms.uWind.value = windStrength;

    grassUniforms.uSeasonCol.value.setRGB(
      GRASS_SEASON_COLORS.spring.r * weights.spring +
        GRASS_SEASON_COLORS.summer.r * weights.summer +
        GRASS_SEASON_COLORS.autumn.r * weights.autumn +
        GRASS_SEASON_COLORS.winter.r * weights.winter,
      GRASS_SEASON_COLORS.spring.g * weights.spring +
        GRASS_SEASON_COLORS.summer.g * weights.summer +
        GRASS_SEASON_COLORS.autumn.g * weights.autumn +
        GRASS_SEASON_COLORS.winter.g * weights.winter,
      GRASS_SEASON_COLORS.spring.b * weights.spring +
        GRASS_SEASON_COLORS.summer.b * weights.summer +
        GRASS_SEASON_COLORS.autumn.b * weights.autumn +
        GRASS_SEASON_COLORS.winter.b * weights.winter
    );

    const floraSig = `${weights.spring.toFixed(2)}_${weights.summer.toFixed(2)}_${weights.autumn.toFixed(2)}_${weights.winter.toFixed(2)}_${snowAmount.toFixed(2)}`;
    if (floraSig !== lastFloraSeasonSig) {
      lastFloraSeasonSig = floraSig;
      for (let k = 0; k < 3; k++) {
        mixPalette(DECIDUOUS_PALETTES, k, weights, cDec[k]);
        mixPalette(CHERRY_PALETTES, k, weights, cChr[k]);
        mixPalette(FRUIT_SEASON_COLORS, k, weights, cFruit[k]);
      }

      for (let i = 0; i < deciduousSprigs.length; i++) {
        const sp = deciduousSprigs[i];
        tmpCol.copy(sp.isCherry ? cChr[sp.colorIdx] : cDec[sp.colorIdx]);
        leafInstanced.setColorAt(i, tmpCol);
      }
      if (leafInstanced.instanceColor) leafInstanced.instanceColor.needsUpdate = true;

      for (let i = 0; i < orchardFruits.length; i++) {
        fruitInstanced.setColorAt(i, cFruit[orchardFruits[i].kind]);
      }
      if (fruitInstanced.instanceColor) fruitInstanced.instanceColor.needsUpdate = true;

      for (let i = 0; i < pineBoughs.length; i++) {
        const pb = pineBoughs[i];
        pineCol.copy(pineDark).lerp(pineTip, pb.tierNorm ?? 0.5).lerp(pineSnow, snowAmount * 0.65);
        pineInstanced.setColorAt(i, pineCol);
      }
      if (pineInstanced.instanceColor) pineInstanced.instanceColor.needsUpdate = true;

      const fernWinter = Math.max(0.42, 1 - weights.winter * 0.58);
      for (let i = 0; i < fernClones.length; i++) {
        fernClones[i].scale.setScalar(fernWinter);
      }

      const bloomVis = Math.max(0.01, weights.spring * 0.8 + weights.summer * 1.1 + weights.autumn * 0.25);
      for (const f of lotusFlowers) {
        f.visible = bloomVis > 0.12;
        f.scale.setScalar(bloomVis);
      }
    }

    for (const gm of glowMushrooms) {
      const pulse = 0.78 + Math.sin(elapsed * 2.4 + gm.phase) * 0.22;
      gm.mat.emissiveIntensity = (0.08 + nightWeight * 1.55) * pulse;
    }

    // Elastic bloom sprouting animation for newly planted flowers/mushrooms
    for (let i = sproutingPlants.length - 1; i >= 0; i--) {
      const sp = sproutingPlants[i];
      sp.t = Math.min(1, sp.t + dt * 1.6);
      const p = sp.t;
      const elastic = p === 1 ? 1 : 1 - Math.pow(2, -10 * p) * Math.cos((p * 10 - 0.75) * ((2 * Math.PI) / 3));
      sp.mesh.scale.setScalar(Math.max(0.01, elastic));
      if (sp.t >= 1) sproutingPlants.splice(i, 1);
    }

    // Drifting bloom pollen / luminescent spore motes
    for (let i = bloomMotes.length - 1; i >= 0; i--) {
      const m = bloomMotes[i];
      m.userData.age += dt;
      const t = m.userData.age / 1.25;
      if (t >= 1) {
        dynamicPlantsGroup.remove(m);
        m.material.dispose();
        bloomMotes.splice(i, 1);
        continue;
      }
      m.position.x += m.userData.vx * dt;
      m.position.y += m.userData.vy * dt;
      m.position.z += m.userData.vz * dt;
      m.material.opacity = (1 - t) * 0.9;
    }

    // Gravity + bounce physics for shaken falling orchard fruits
    for (let i = fallingFruits.length - 1; i >= 0; i--) {
      const m = fallingFruits[i];
      const ud = m.userData;
      ud.age += dt;
      if (ud.age > 14.0) {
        dynamicPlantsGroup.remove(m);
        fallingFruits.splice(i, 1);
        continue;
      }
      if (ud.age > 12.5) {
        const fade = Math.max(0.01, (14.0 - ud.age) / 1.5);
        m.scale.set(fade, fade * 0.92, fade);
      }
      if (ud.bounces < 3) {
        ud.vy -= 3.2 * dt;
        m.position.x = THREE.MathUtils.clamp(m.position.x + ud.vx * dt, -3.35, 3.35);
        m.position.z = THREE.MathUtils.clamp(m.position.z + ud.vz * dt, -2.55, 2.55);
        m.position.y += ud.vy * dt;
        const groundY = getTerrainHeight(m.position.x, m.position.z);
        const surfY = Math.max(groundY, WATER_LEVEL - 0.01);
        if (m.position.y <= surfY + 0.018) {
          m.position.y = surfY + 0.018;
          if (groundY < WATER_LEVEL - 0.02 && ud.bounces === 0 && ud.waterSystem && ud.waterSystem.addRipple) {
            ud.waterSystem.addRipple(m.position.x, m.position.z, 0.55);
          }
          ud.vy = -ud.vy * 0.36;
          ud.vx *= 0.52;
          ud.vz *= 0.52;
          ud.bounces++;
        }
      }
    }

    // Floating autumn maple leaves drifting gently on lake surface
    const showMaple = weights.autumn > 0.28 && snowAmount < 0.35;
    for (const leaf of autumnLeaves) {
      leaf.visible = showMaple;
      if (!showMaple) continue;
      const ph = leaf.userData.phase;
      leaf.position.set(
        leaf.userData.cx + Math.sin(elapsed * 0.25 + ph) * 0.14,
        WATER_LEVEL + 0.008,
        leaf.userData.cz + Math.cos(elapsed * 0.22 + ph) * 0.10
      );
      leaf.rotation.y = elapsed * 0.3 + ph;
    }
  }

  return {
    group,
    grassMesh,
    detailDecorGroup,
    leafInstanced,
    fruitInstanced,
    lilyPadPositions,
    plantAt,
    shakeTreeAt,
    applyWindBrush,
    update,
  };
}
