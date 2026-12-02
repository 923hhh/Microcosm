import * as THREE from 'three';
import { getTerrainHeight, WATER_LEVEL } from './terrain.js';

function createRowboatGeometry() {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: '#cc8f2c', roughness: 0.62 });
  const deckMat = new THREE.MeshStandardMaterial({ color: '#452c19', roughness: 0.84 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#6b4728', roughness: 0.72 });

  const makeBoatPath = (scaleW, scaleL) => {
    const sh = new THREE.Shape();
    sh.moveTo(0, -0.145 * scaleL);
    sh.quadraticCurveTo(0.066 * scaleW, -0.04 * scaleL, 0.062 * scaleW, 0.06 * scaleL);
    sh.quadraticCurveTo(0.050 * scaleW, 0.12 * scaleL, 0, 0.145 * scaleL);
    sh.quadraticCurveTo(-0.050 * scaleW, 0.12 * scaleL, -0.062 * scaleW, 0.06 * scaleL);
    sh.quadraticCurveTo(-0.066 * scaleW, -0.04 * scaleL, 0, -0.145 * scaleL);
    return sh;
  };

  // Solid lower hull base
  const baseGeo = new THREE.ExtrudeGeometry(makeBoatPath(0.95, 0.96), {
    depth: 0.015,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.005,
    bevelThickness: 0.006,
  });
  baseGeo.rotateX(Math.PI / 2);
  baseGeo.translate(0, 0.010, 0);
  const baseMesh = new THREE.Mesh(baseGeo, hullMat);
  baseMesh.castShadow = true;
  group.add(baseMesh);

  // True hollow curved hull side walls & gunwales
  const wallShape = makeBoatPath(1.0, 1.0);
  const innerHole = new THREE.Path();
  innerHole.moveTo(0, -0.118);
  innerHole.quadraticCurveTo(0.050, -0.032, 0.047, 0.048);
  innerHole.quadraticCurveTo(0.038, 0.098, 0, 0.118);
  innerHole.quadraticCurveTo(-0.038, 0.098, -0.047, 0.048);
  innerHole.quadraticCurveTo(-0.050, -0.032, 0, -0.118);
  wallShape.holes.push(innerHole);

  const wallGeo = new THREE.ExtrudeGeometry(wallShape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelSegments: 1,
    bevelSize: 0.003,
    bevelThickness: 0.003,
  });
  wallGeo.rotateX(Math.PI / 2);
  wallGeo.translate(0, 0.038, 0);
  const wallMesh = new THREE.Mesh(wallGeo, hullMat);
  wallMesh.castShadow = true;
  group.add(wallMesh);

  // Dark walnut top gunwale trim rim + dark inner floorboards
  const rimGeo = new THREE.ExtrudeGeometry(wallShape, { depth: 0.004, bevelEnabled: false });
  rimGeo.rotateX(Math.PI / 2);
  rimGeo.translate(0, 0.041, 0);
  const rimMesh = new THREE.Mesh(rimGeo, trimMat);

  const floorGeo = new THREE.ExtrudeGeometry(makeBoatPath(0.72, 0.78), { depth: 0.004, bevelEnabled: false });
  floorGeo.rotateX(Math.PI / 2);
  floorGeo.translate(0, 0.015, 0);
  const floorMesh = new THREE.Mesh(floorGeo, deckMat);

  // 2 slender cross-thwart benches
  const seat1 = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.006, 0.022), trimMat);
  seat1.position.set(0, 0.031, -0.028);
  const seat2 = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.006, 0.022), trimMat);
  seat2.position.set(0, 0.031, 0.036);

  // 2 miniature resting wooden oars
  for (const side of [-1, 1]) {
    const oarGroup = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.14, 5), trimMat);
    shaft.rotation.x = Math.PI / 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.002, 0.036), trimMat);
    blade.position.z = 0.075;
    oarGroup.add(shaft, blade);
    oarGroup.position.set(side * 0.028, 0.036, 0.008);
    oarGroup.rotation.set(0.06, side * 0.08, side * 0.12);
    group.add(oarGroup);
  }

  group.add(rimMesh, floorMesh, seat1, seat2);
  return group;
}

export function createCabinAndBridge(assets) {
  const group = new THREE.Group();
  group.name = 'CabinAndBridge';

  // 1. True Miniature Cottage tucked in the left meadow among trees (-2.08, y, 0.42)
  const cx = -2.08;
  const cz = 0.42;
  const baseY = getTerrainHeight(cx, cz);

  const cabinGroup = new THREE.Group();
  cabinGroup.name = 'ValleyCabin';
  cabinGroup.position.set(cx, baseY - 0.03, cz);
  cabinGroup.rotation.y = 0.56;
  cabinGroup.scale.setScalar(0.56);

  const cobbleMat = new THREE.MeshStandardMaterial({
    map: assets.pbr.cobble.map,
    normalMap: assets.pbr.cobble.normalMap,
    normalScale: new THREE.Vector2(1.2, 1.2),
    roughnessMap: assets.pbr.cobble.roughnessMap,
    roughness: 0.9,
  });

  const stoneTrimMat = new THREE.MeshStandardMaterial({ color: '#6b6760', roughness: 0.86 });

  const timberMat = new THREE.MeshStandardMaterial({
    map: assets.pbr.planks.map,
    normalMap: assets.pbr.planks.normalMap,
    normalScale: new THREE.Vector2(1.1, 1.1),
    roughnessMap: assets.pbr.planks.roughnessMap,
    roughness: 0.84,
    color: '#a38264',
  });

  const darkBeamMat = new THREE.MeshStandardMaterial({ color: '#312015', roughness: 0.86 });
  const shutterMat = new THREE.MeshStandardMaterial({ color: '#394f40', roughness: 0.8 });

  const roofMat = new THREE.MeshStandardMaterial({
    map: assets.pbr.roofTiles.map,
    normalMap: assets.pbr.roofTiles.normalMap,
    normalScale: new THREE.Vector2(1.2, 1.2),
    roughnessMap: assets.pbr.roofTiles.roughnessMap,
    roughness: 0.88,
    color: '#6b5344',
  });

  // Foundation & Timber Walls
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.26, 0.98), cobbleMat);
  foundation.position.y = 0.08;
  foundation.castShadow = true;
  foundation.receiveShadow = true;
  cabinGroup.add(foundation);

  const walls = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.56, 0.84), timberMat);
  walls.position.y = 0.49;
  walls.castShadow = true;
  walls.receiveShadow = true;
  cabinGroup.add(walls);

  for (const px of [-0.52, 0.52]) {
    for (const pz of [-0.42, 0.42]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.59, 0.075), darkBeamMat);
      post.position.set(px, 0.49, pz);
      post.castShadow = true;
      cabinGroup.add(post);
    }
  }

  const gableShape = new THREE.Shape();
  gableShape.moveTo(-0.52, 0);
  gableShape.lineTo(0.52, 0);
  gableShape.lineTo(0, 0.44);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.82, bevelEnabled: false });
  gableGeo.translate(0, 0.77, -0.41);
  const gableMesh = new THREE.Mesh(gableGeo, timberMat);
  gableMesh.castShadow = true;
  cabinGroup.add(gableMesh);

  // Pitched Roof + Snow Cap
  const roofSlopeLen = 0.86;
  const roofWidth = 1.14;
  const roofAngle = Math.atan2(0.44, 0.52);

  const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(roofSlopeLen, 0.055, roofWidth), roofMat);
  roofLeft.position.set(-0.32, 0.99, 0);
  roofLeft.rotation.z = roofAngle;
  roofLeft.castShadow = true;
  roofLeft.receiveShadow = true;
  const roofRight = new THREE.Mesh(new THREE.BoxGeometry(roofSlopeLen, 0.055, roofWidth), roofMat);
  roofRight.position.set(0.32, 0.99, 0);
  roofRight.rotation.z = -roofAngle;
  roofRight.castShadow = true;
  roofRight.receiveShadow = true;
  const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.09, roofWidth + 0.06), darkBeamMat);
  ridgeBeam.position.set(0, 1.22, 0);
  cabinGroup.add(roofLeft, roofRight, ridgeBeam);

  const snowMat = new THREE.MeshStandardMaterial({
    color: '#e6eef6',
    roughness: 0.9,
    transparent: true,
    opacity: 0.0,
  });
  const snowLeft = new THREE.Mesh(new THREE.BoxGeometry(roofSlopeLen + 0.02, 0.045, roofWidth + 0.02), snowMat);
  snowLeft.position.set(-0.32, 1.03, 0);
  snowLeft.rotation.z = roofAngle;
  const snowRight = new THREE.Mesh(new THREE.BoxGeometry(roofSlopeLen + 0.02, 0.045, roofWidth + 0.02), snowMat);
  snowRight.position.set(0.32, 1.03, 0);
  snowRight.rotation.z = -roofAngle;
  cabinGroup.add(snowLeft, snowRight);

  // Stone Chimney
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.05, 0.22), cobbleMat);
  chimney.position.set(-0.34, 0.95, -0.22);
  chimney.castShadow = true;
  chimney.name = 'CabinChimney';
  const chimneyRim = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.06, 0.27), stoneTrimMat);
  chimneyRim.position.set(-0.34, 1.49, -0.22);
  chimneyRim.name = 'CabinChimney';
  const chimneyPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.06, 0.12, 10),
    new THREE.MeshStandardMaterial({ color: '#9c523b', roughness: 0.85 })
  );
  chimneyPot.position.set(-0.34, 1.56, -0.22);
  chimneyPot.name = 'CabinChimney';
  cabinGroup.add(chimney, chimneyRim, chimneyPot);

  // Glowing Windows & Front Porch
  const windowGlowMat = new THREE.MeshStandardMaterial({
    color: '#ffe2ad',
    emissive: new THREE.Color('#ffaa44'),
    emissiveIntensity: 0.0,
    roughness: 0.2,
  });

  function buildWindow(x, y, z, rotY) {
    const wGroup = new THREE.Group();
    wGroup.position.set(x, y, z);
    wGroup.rotation.y = rotY;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.045), darkBeamMat);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.19), windowGlowMat);
    pane.position.z = 0.025;
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.21, 0.05), darkBeamMat);
    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.018, 0.05), darkBeamMat);
    const shutterL = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.24, 0.024), shutterMat);
    shutterL.position.set(-0.185, 0, 0.014);
    const shutterR = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.24, 0.024), shutterMat);
    shutterR.position.set(0.185, 0, 0.014);
    wGroup.add(frame, pane, mullionV, mullionH, shutterL, shutterR);
    return wGroup;
  }

  cabinGroup.add(buildWindow(0.22, 0.50, 0.43, 0));
  cabinGroup.add(buildWindow(0.53, 0.50, 0.04, Math.PI / 2));
  cabinGroup.add(buildWindow(-0.53, 0.50, 0.06, -Math.PI / 2));

  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.38, 0.048), darkBeamMat);
  doorPanel.position.set(-0.18, 0.40, 0.425);
  cabinGroup.add(doorPanel);

  const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.07, 0.36), timberMat);
  porchDeck.position.set(-0.04, 0.20, 0.59);
  porchDeck.castShadow = true;
  const awning = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.04, 0.42), roofMat);
  awning.position.set(-0.04, 0.72, 0.59);
  awning.rotation.x = 0.28;
  awning.castShadow = true;
  cabinGroup.add(porchDeck, awning);

  for (const px of [-0.45, 0.37]) {
    const pPost = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.48, 0.046), darkBeamMat);
    pPost.position.set(px, 0.45, 0.74);
    cabinGroup.add(pPost);
  }

  const lanternMat = new THREE.MeshStandardMaterial({
    color: '#ffdf9e',
    emissive: new THREE.Color('#ff9d3b'),
    emissiveIntensity: 0.0,
  });
  const lanternCore = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.065, 8), lanternMat);
  lanternCore.position.set(-0.34, 0.58, 0.70);
  cabinGroup.add(lanternCore);

  const hearthLight = new THREE.PointLight('#ff9d42', 0, 3.2, 1.8);
  hearthLight.position.set(0.15, 0.55, 0.85);
  cabinGroup.add(hearthLight);

  // Miniature stacked firewood pile tucked beside right cabin wall
  const splitWoodMat = new THREE.MeshStandardMaterial({ color: '#8f6944', roughness: 0.88 });
  const woodShelf = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.34), darkBeamMat);
  woodShelf.position.set(0.62, 0.07, 0.04);
  cabinGroup.add(woodShelf);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3 - (row === 2 ? 1 : 0); col++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.11, 6), splitWoodMat);
      log.rotation.z = Math.PI / 2;
      log.position.set(0.62, 0.10 + row * 0.040, -0.05 + col * 0.068 + row * 0.025);
      log.castShadow = true;
      cabinGroup.add(log);
    }
  }

  group.add(cabinGroup);

  // 4 irregular stone stepping flagstones leading from cottage porch onto dirt footpath
  const flagCoords = [
    [-1.82, 0.64, 0.068, 0.3],
    [-1.72, 0.74, 0.062, 1.1],
    [-1.61, 0.83, 0.066, 2.0],
    [-1.50, 0.90, 0.058, 0.7],
  ];
  for (const [fx, fz, rad, ry] of flagCoords) {
    const fy = getTerrainHeight(fx, fz);
    const flag = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.12, 0.018, 7), stoneTrimMat);
    flag.position.set(fx, fy + 0.006, fz);
    flag.scale.set(1.25, 1, 0.88);
    flag.rotation.y = ry;
    flag.receiveShadow = true;
    group.add(flag);
  }

  // 2. Chimney Smoke Puffs + Interactive Smoke Rings
  const smokeOrigin = new THREE.Vector3();
  const smokePuffs = [];
  const puffMat = new THREE.SpriteMaterial({
    map: assets.softGlow,
    color: '#e8edf2',
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  for (let i = 0; i < 12; i++) {
    const s = new THREE.Sprite(puffMat.clone());
    s.userData = { age: (i / 12) * 3.6, driftX: (Math.random() - 0.5) * 0.06 };
    group.add(s);
    smokePuffs.push(s);
  }

  const smokeRings = [];
  const ringGeo = new THREE.TorusGeometry(0.055, 0.016, 8, 18);
  ringGeo.rotateX(Math.PI / 2);

  function emitSmokeRing() {
    chimneyPot.getWorldPosition(smokeOrigin);
    const mat = new THREE.MeshBasicMaterial({
      color: '#f2f5f8',
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, mat);
    ring.position.copy(smokeOrigin).add(new THREE.Vector3(0, 0.05, 0));
    ring.userData = { age: 0 };
    group.add(ring);
    smokeRings.push(ring);
  }

  // 3. Irregular Natural River-Slate Stepping Stones Crossing the Mountain Rapids near (0.00, y, 0.12)
  const wetSlateMat = new THREE.MeshStandardMaterial({ color: '#6a6f6e', roughness: 0.42 });
  const stepCoords = [
    [-0.14, 0.10, 0.4],
    [-0.03, 0.14, 1.3],
    [0.08, 0.12, 2.2],
    [0.19, 0.16, 0.9],
  ];
  for (const [sx, sz, ry] of stepCoords) {
    const sy = getTerrainHeight(sx, sz);
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.044, 0), wetSlateMat);
    st.position.set(sx, Math.max(sy + 0.018, 1.19), sz);
    st.scale.set(1.25, 0.52, 0.95);
    st.rotation.set(0.08 * Math.sin(ry), ry, 0.06 * Math.cos(ry));
    st.castShadow = true;
    st.receiveShadow = true;
    group.add(st);
  }

  // 4. Tiny Weathered Wooden Lakeside Dock + Moored Yellow Rowboat (Weatherglass hero detail!)
  const bridgeGroup = new THREE.Group();
  bridgeGroup.name = 'Footbridge';
  bridgeGroup.position.set(-0.28, WATER_LEVEL + 0.045, 1.58);
  bridgeGroup.rotation.y = 0.28;

  // 4 timber pilings anchored into lakebed with dark wet waterline moss collars
  const wetMossMat = new THREE.MeshStandardMaterial({ color: '#284421', roughness: 0.30 });
  for (const px of [-0.14, 0.14]) {
    for (const pz of [-0.08, 0.24]) {
      const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.48, 7), darkBeamMat);
      pile.position.set(px, -0.18, pz);
      pile.castShadow = true;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.030, 0.06, 8), wetMossMat);
      collar.position.set(px, -0.045, pz);
      bridgeGroup.add(pile, collar);
    }
  }
  // Dock stringers & planks
  for (const sx of [-0.12, 0.12]) {
    const str = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.026, 0.44), darkBeamMat);
    str.position.set(sx, -0.01, 0.08);
    bridgeGroup.add(str);
  }
  for (let i = 0; i < 7; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.016, 0.048), timberMat);
    plank.position.set(0, 0.01, -0.10 + i * 0.062);
    plank.castShadow = true;
    plank.receiveShadow = true;
    bridgeGroup.add(plank);
  }

  // Tiny weathered dock lantern post + hanging swaying warm lantern
  const dockBrassMat = new THREE.MeshStandardMaterial({
    color: '#b69252',
    metalness: 0.85,
    roughness: 0.28,
  });
  const lanternPost = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.28, 7), darkBeamMat);
  lanternPost.position.set(-0.14, 0.14, 0.24);
  lanternPost.castShadow = true;
  const lanternArm = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.085), darkBeamMat);
  lanternArm.position.set(-0.14, 0.27, 0.27);
  lanternArm.castShadow = true;
  bridgeGroup.add(lanternPost, lanternArm);

  const dockLanternPivot = new THREE.Group();
  dockLanternPivot.position.set(-0.14, 0.26, 0.305);

  const lanternWire = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.032, 6), dockBrassMat);
  lanternWire.position.y = -0.016;
  const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.02, 8), dockBrassMat);
  lanternCap.position.y = -0.034;
  const dockLanternMat = new THREE.MeshStandardMaterial({
    color: '#ffe3a8',
    emissive: new THREE.Color('#ffaa3b'),
    emissiveIntensity: 0.0,
    roughness: 0.18,
  });
  const dockLanternCore = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.014, 0.036, 8), dockLanternMat);
  dockLanternCore.position.y = -0.056;
  const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.022, 0.010, 8), dockBrassMat);
  lanternBase.position.y = -0.076;

  const dockLight = new THREE.PointLight('#ffa040', 0, 2.2, 1.8);
  dockLight.position.set(0, -0.056, 0);

  const dockHaloMat = new THREE.SpriteMaterial({
    map: assets.softGlow,
    color: '#ffba66',
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const dockHalo = new THREE.Sprite(dockHaloMat);
  dockHalo.position.set(0, -0.056, 0);
  dockHalo.scale.set(0.24, 0.24, 1);

  dockLanternPivot.add(lanternWire, lanternCap, dockLanternCore, lanternBase, dockLight, dockHalo);
  bridgeGroup.add(dockLanternPivot);

  // Tiny moored yellow rowboat floating beside the dock
  const boat = createRowboatGeometry();
  boat.position.set(0.24, -0.035, 0.26);
  boat.rotation.y = 0.65;
  bridgeGroup.add(boat);
  group.add(bridgeGroup);

  const boatAnchorLocal = new THREE.Vector3(0.24, 0, 0.26);
  const boatWorldPos = new THREE.Vector3();

  let manualLightOverride = null;
  let lightsOn = false;
  let elapsed = 0;
  let boatRockTimer = 0;

  function toggleLights() {
    lightsOn = !lightsOn;
    manualLightOverride = lightsOn;
    return lightsOn;
  }

  function rockBoat() {
    boatRockTimer = 2.4;
  }

  function update(dt, { nightWeight = 0, snowAmount = 0, windStrength = 1, freezeAmount = 0, waterSystem = null }) {
    elapsed += dt;
    if (boatRockTimer > 0) boatRockTimer = Math.max(0, boatRockTimer - dt);

    if (manualLightOverride === null) {
      lightsOn = nightWeight > 0.26;
    } else {
      lightsOn = manualLightOverride;
    }

    const flicker = 0.92 + Math.sin(elapsed * 9.5) * 0.04 + Math.sin(elapsed * 23.0) * 0.04;
    const glowPower = lightsOn ? (1.7 + nightWeight * 1.3) * flicker : 0.0;

    windowGlowMat.emissiveIntensity = glowPower;
    lanternMat.emissiveIntensity = lightsOn ? 1.9 * flicker : 0.0;
    hearthLight.intensity = lightsOn ? 2.2 * flicker : 0.0;

    dockLanternMat.emissiveIntensity = lightsOn ? (2.6 + nightWeight * 1.4) * flicker : 0.0;
    dockLight.intensity = lightsOn ? 1.55 * flicker : 0.0;
    dockHaloMat.opacity = lightsOn ? 0.36 * flicker : 0.0;
    dockLanternPivot.rotation.z = windStrength * (0.045 + Math.sin(elapsed * 2.4) * 0.065);
    dockLanternPivot.rotation.x = windStrength * Math.cos(elapsed * 1.9) * 0.045;

    snowMat.opacity = Math.min(0.95, snowAmount * 1.1);

    // Gentle boat bobbing & real wave + click-ripple buoyancy
    const rockAmp = (1 - freezeAmount * 0.8) * (0.025 + boatRockTimer * 0.14);
    let waveHeight = Math.sin(elapsed * 2.1) * 0.004 * (1 - freezeAmount);
    let slopeX = 0;
    let slopeZ = 0;
    if (waterSystem && waterSystem.getWaveSample) {
      bridgeGroup.updateMatrixWorld(true);
      boatWorldPos.copy(boatAnchorLocal).applyMatrix4(bridgeGroup.matrixWorld);
      const w = waterSystem.getWaveSample(boatWorldPos.x, boatWorldPos.z);
      waveHeight = w.height;
      slopeX = w.slopeX;
      slopeZ = w.slopeZ;
    }
    boat.position.y = -0.035 + waveHeight * 1.65;
    boat.rotation.z = THREE.MathUtils.clamp(-slopeX * 0.35 + Math.sin(elapsed * 2.8) * rockAmp, -0.32, 0.32);
    boat.rotation.x = THREE.MathUtils.clamp(slopeZ * 0.35 + Math.cos(elapsed * 2.3) * rockAmp * 0.6, -0.28, 0.28);

    // Chimney smoke puffs
    chimneyPot.getWorldPosition(smokeOrigin);
    const smokeIntensity = (lightsOn ? 0.36 : 0.18) * (1 + snowAmount * 0.6);
    for (const s of smokePuffs) {
      s.userData.age += dt * 0.68;
      if (s.userData.age > 3.6) s.userData.age -= 3.6;
      const t = s.userData.age / 3.6;
      s.position.set(
        smokeOrigin.x + t * 0.24 * windStrength + Math.sin(elapsed * 1.5 + t * 4) * 0.03,
        smokeOrigin.y + 0.04 + t * 0.85,
        smokeOrigin.z + s.userData.driftX * t * 2.2
      );
      const scale = 0.08 + t * 0.24;
      s.scale.set(scale, scale, 1);
      s.material.opacity = Math.sin(t * Math.PI) * smokeIntensity;
    }

    for (let i = smokeRings.length - 1; i >= 0; i--) {
      const r = smokeRings[i];
      r.userData.age += dt;
      const t = r.userData.age / 2.4;
      if (t >= 1) {
        group.remove(r);
        r.material.dispose();
        smokeRings.splice(i, 1);
        continue;
      }
      r.position.y += dt * 0.45;
      r.position.x += dt * 0.10 * windStrength;
      const s = 1 + t * 1.6;
      r.scale.set(s, s, s);
      r.material.opacity = (1 - t) * 0.75;
    }
  }

  return {
    group,
    cabinGroup,
    chimney,
    chimneyRim,
    bridgeGroup,
    toggleLights,
    emitSmokeRing,
    rockBoat,
    update,
    isLightsOn: () => lightsOn,
    clearManualLightOverride: () => {
      manualLightOverride = null;
    },
  };
}
