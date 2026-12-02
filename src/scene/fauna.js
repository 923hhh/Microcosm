import * as THREE from 'three';
import { getTerrainHeight, WATER_LEVEL, SWAMP_LEVEL } from './terrain.js';

function createKoiBodyGeometry() {
  const pts = [
    new THREE.Vector2(0.0, -0.042),
    new THREE.Vector2(0.008, -0.030),
    new THREE.Vector2(0.014, -0.010),
    new THREE.Vector2(0.018, 0.010),
    new THREE.Vector2(0.016, 0.028),
    new THREE.Vector2(0.008, 0.040),
    new THREE.Vector2(0.0, 0.046),
  ];
  const geo = new THREE.LatheGeometry(pts, 10);
  geo.rotateX(Math.PI / 2);
  geo.scale(0.82, 1.0, 1.0);
  return geo;
}

function createButterflyWingGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.016, 0.020, 0.030, 0.016, 0.025, 0.002);
  shape.bezierCurveTo(0.021, -0.004, 0.023, -0.014, 0.012, -0.018);
  shape.bezierCurveTo(0.005, -0.020, 0.002, -0.009, 0, 0);
  const geo = new THREE.ShapeGeometry(shape);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function createBirdWingGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.010);
  shape.quadraticCurveTo(0.036, 0.014, 0.058, -0.004);
  shape.quadraticCurveTo(0.032, -0.016, 0, -0.014);
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

export function createFauna(assets, lilyPadPositions) {
  const group = new THREE.Group();
  group.name = 'FaunaGroup';

  // 1. 6 Sculpted Koi / Trout swimming inside the crystal turquoise lake
  const lakeLoopCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0.45, WATER_LEVEL - 0.16, 1.55),
      new THREE.Vector3(1.15, WATER_LEVEL - 0.18, 1.45),
      new THREE.Vector3(1.75, WATER_LEVEL - 0.20, 1.88),
      new THREE.Vector3(1.45, WATER_LEVEL - 0.22, 2.38),
      new THREE.Vector3(0.65, WATER_LEVEL - 0.20, 2.28),
      new THREE.Vector3(0.28, WATER_LEVEL - 0.16, 1.88),
    ],
    true
  );

  const fishColors = ['#e87846', '#f2efe6', '#d8613a', '#e8aa54', '#c95c48', '#f0dcd0'];
  const fishBodyGeo = createKoiBodyGeometry();
  const tailGeo = new THREE.BufferGeometry();
  tailGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([0, 0, -0.040, 0, 0.020, -0.068, 0, -0.018, -0.068], 3)
  );
  tailGeo.computeVertexNormals();

  const fishList = [];
  for (let i = 0; i < 6; i++) {
    const fGroup = new THREE.Group();
    const swimUniforms = {
      uSwimTime: { value: i * 1.7 },
    };
    const mat = new THREE.MeshStandardMaterial({
      color: fishColors[i],
      roughness: 0.30,
      metalness: 0.08,
    });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uSwimTime = swimUniforms.uSwimTime;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uSwimTime;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float tailFlex = smoothstep(0.036, -0.044, position.z);
          transformed.x += sin(position.z * 52.0 - uSwimTime) * tailFlex * 0.0095;`
        );
    };

    const finMat = new THREE.MeshStandardMaterial({
      color: '#ffe8d8',
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    });

    const body = new THREE.Mesh(fishBodyGeo, mat);
    const tail = new THREE.Mesh(tailGeo, finMat);
    const dorsal = new THREE.Mesh(new THREE.PlaneGeometry(0.024, 0.012), finMat);
    dorsal.rotation.y = Math.PI / 2;
    dorsal.position.set(0, 0.020, 0.0);

    fGroup.add(body, tail, dorsal);
    const startT = i / 6;
    const startPt = lakeLoopCurve.getPointAt(startT);
    const lat = ((i % 3) - 1) * 0.10;
    startPt.x += lat;
    fGroup.position.copy(startPt);

    fGroup.userData = {
      t: startT,
      speed: 0.026 + (i % 3) * 0.008,
      scatterTimer: 0,
      lateralOffset: lat,
      tail,
      swimUniforms,
      pos: startPt.clone(),
      vel: new THREE.Vector3(0.08, 0, 0.05),
      eatCooldown: 0,
    };
    group.add(fGroup);
    fishList.push(fGroup);
  }

  // Floating Golden Koi Food Pellets
  const foodPellets = [];
  const pelletGeo = new THREE.SphereGeometry(0.015, 7, 5);
  const pelletMat = new THREE.MeshStandardMaterial({
    color: '#f7ca68',
    emissive: new THREE.Color('#d88b22'),
    emissiveIntensity: 0.35,
    roughness: 0.45,
  });

  function feedFishAt(x, z, count = 4) {
    const cx = THREE.MathUtils.clamp(x, 0.22, 1.92);
    const cz = THREE.MathUtils.clamp(z, 1.24, 2.38);
    for (let i = 0; i < count; i++) {
      if (foodPellets.length >= 18) {
        const oldest = foodPellets.shift();
        group.remove(oldest);
      }
      const px = THREE.MathUtils.clamp(cx + (Math.random() - 0.5) * 0.22, 0.18, 1.96);
      const pz = THREE.MathUtils.clamp(cz + (Math.random() - 0.5) * 0.20, 1.22, 2.40);
      if (getTerrainHeight(px, pz) > WATER_LEVEL - 0.08) continue;
      const pellet = new THREE.Mesh(pelletGeo, pelletMat);
      pellet.scale.set(1, 0.72, 1);
      pellet.position.set(px, WATER_LEVEL - 0.004, pz);
      pellet.userData = { age: 0, px, pz };
      group.add(pellet);
      foodPellets.push(pellet);
    }
    // Calm koi scatter so they immediately notice food
    for (const f of fishList) {
      f.userData.scatterTimer = Math.min(f.userData.scatterTimer, 0.25);
    }
  }

  // 2. 3 Free-Roaming Songbirds with Autonomous Soaring, Banking & Perch-Hopping AI
  const birdPerches = [
    new THREE.Vector3(-2.05, 2.08, 0.42), // Cottage roof ridge
    new THREE.Vector3(-0.22, 1.11, 1.66), // Lakeside dock
    new THREE.Vector3(1.62, 1.72, 0.42),  // Right cherry crown
    new THREE.Vector3(-2.52, 1.78, 0.86), // Left cherry crown
    new THREE.Vector3(-1.75, 2.38, -1.12), // Left ridge pine
    new THREE.Vector3(1.85, 2.28, -1.08),  // Right ridge pine
    new THREE.Vector3(-1.42, 1.44, 1.98),  // Meadow boulder
    new THREE.Vector3(2.62, 1.74, 1.22),   // Right shore tree
  ];
  const birdColors = ['#c46a45', '#678eb4', '#d49d46'];
  const darkEyeMat = new THREE.MeshStandardMaterial({ color: '#141518', roughness: 0.2 });
  const beakMat = new THREE.MeshStandardMaterial({ color: '#d8a64e', roughness: 0.5 });
  const birdWingGeo = createBirdWingGeometry();
  const birds = [];

  function pickAirTarget(out) {
    const ax = (Math.random() * 2 - 1) * 2.75;
    const az = (Math.random() * 2 - 1) * 1.95;
    const minY = getTerrainHeight(ax, az) + 0.55;
    const ay = THREE.MathUtils.clamp(Math.max(minY, 2.15 + Math.random() * 1.45), 2.05, 3.65);
    out.set(ax, ay, az);
    return out;
  }

  function pickFreePerch(excludeIdx = -1) {
    const taken = new Set(birds.map((b) => b.userData.perchIdx));
    const candidates = [];
    for (let p = 0; p < birdPerches.length; p++) {
      if (p !== excludeIdx && !taken.has(p)) candidates.push(p);
    }
    if (!candidates.length) return (excludeIdx + 1) % birdPerches.length;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  for (let i = 0; i < 3; i++) {
    const bGroup = new THREE.Group();
    const plumMat = new THREE.MeshStandardMaterial({ color: birdColors[i], roughness: 0.72, side: THREE.DoubleSide });
    const breastMat = new THREE.MeshStandardMaterial({ color: '#cfc5b6', roughness: 0.78 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), plumMat);
    body.scale.set(0.92, 0.88, 1.42);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 8), breastMat);
    head.position.set(0, 0.021, 0.028);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.018, 5), beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.020, 0.048);

    const tailFeather = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.005, 0.036), plumMat);
    tailFeather.position.set(0, 0.006, -0.046);
    tailFeather.rotation.x = 0.26;

    // Articulated hinged wings (folded when perched, briskly flapping/gliding in flight)
    const wingR = new THREE.Group();
    wingR.position.set(0.018, 0.012, 0.0);
    const wingRMesh = new THREE.Mesh(birdWingGeo, plumMat);
    wingR.add(wingRMesh);

    const wingL = new THREE.Group();
    wingL.position.set(-0.018, 0.012, 0.0);
    const wingLMesh = new THREE.Mesh(birdWingGeo, plumMat);
    wingLMesh.scale.x = -1;
    wingL.add(wingLMesh);

    wingR.rotation.z = -1.15;
    wingL.rotation.z = 1.15;

    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 6, 6), darkEyeMat);
      eye.position.set(s * 0.013, 0.025, 0.038);
      bGroup.add(eye);
    }

    bGroup.add(body, head, beak, tailFeather, wingL, wingR);
    bGroup.scale.setScalar(0.72);

    // Start 2 birds immediately soaring freely in mid-air and 1 perched on dock (taking off shortly)
    const startSoaring = i < 2;
    const startPos = startSoaring
      ? new THREE.Vector3(i === 0 ? -0.95 : 1.05, i === 0 ? 2.68 : 2.48, i === 0 ? -0.15 : 0.35)
      : birdPerches[1].clone();
    bGroup.position.copy(startPos);

    bGroup.userData = {
      state: startSoaring ? 'soaring' : 'perched',
      perchIdx: i === 2 ? 1 : i,
      pos: startPos.clone(),
      vel: startSoaring ? new THREE.Vector3(i === 0 ? 0.65 : -0.58, 0.08, 0.35) : new THREE.Vector3(),
      target: pickAirTarget(new THREE.Vector3()),
      waypointTimer: 1.8 + i * 0.9,
      soarTimer: 7.5 + i * 3.0,
      perchTimer: 2.5,
      phase: i * 2.1,
      wingL,
      wingR,
    };
    group.add(bGroup);
    birds.push(bGroup);
  }

  // 3. Detailed Notched-Wing Butterflies above left & right meadows
  const wingGeo = createButterflyWingGeometry();
  const butterflyColors = ['#f6cb64', '#f4a27e', '#b9d6f4'];
  const butterflies = [];
  for (let i = 0; i < 6; i++) {
    const bf = new THREE.Group();
    const bMat = new THREE.MeshStandardMaterial({
      color: butterflyColors[i % butterflyColors.length],
      side: THREE.DoubleSide,
      roughness: 0.55,
    });
    const wR = new THREE.Mesh(wingGeo, bMat);
    const wL = new THREE.Mesh(wingGeo, bMat);
    wL.scale.x = -1;
    bf.add(wL, wR);
    bf.userData = {
      cx: i < 3 ? -1.8 + i * 0.5 : 1.5 + (i - 3) * 0.45,
      cz: i < 3 ? 0.8 + i * 0.35 : 0.45 + (i - 3) * 0.35,
      phase: i * 1.4,
      wL,
      wR,
    };
    group.add(bf);
    butterflies.push(bf);
  }

  // 4. Swamp Frogs on Lily Pads in the right swamp cove
  const frogMat = new THREE.MeshStandardMaterial({ color: '#4c8840', roughness: 0.45 });
  const frogs = [];
  for (let i = 0; i < Math.min(2, lilyPadPositions.length); i++) {
    const [lx, lz] = lilyPadPositions[i];
    const frog = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), frogMat);
    torso.scale.set(1.05, 0.68, 1.32);
    frog.add(torso);
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.SphereGeometry(0.012, 7, 6), frogMat);
      leg.scale.set(0.7, 0.75, 1.45);
      leg.position.set(s * 0.018, -0.004, -0.012);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 6), darkEyeMat);
      eye.position.set(s * 0.011, 0.013, 0.018);
      frog.add(leg, eye);
    }
    frog.position.set(lx, SWAMP_LEVEL + 0.024, lz);
    frog.rotation.y = i * 2.1;
    frog.userData = {
      home: new THREE.Vector3(lx, SWAMP_LEVEL + 0.024, lz),
      hopT: 0,
      hopping: false,
    };
    group.add(frog);
    frogs.push(frog);
  }

  // 5. Nighttime Fireflies pulsing over swamp & meadow
  const FIREFLY_COUNT = 44;
  const fireflyGeo = new THREE.BufferGeometry();
  const fireflyPos = new Float32Array(FIREFLY_COUNT * 3);
  const fireflySeeds = [];
  for (let i = 0; i < FIREFLY_COUNT; i++) {
    const inSwamp = i < 22;
    const bx = inSwamp ? 1.8 + Math.random() * 1.45 : -2.8 + Math.random() * 4.8;
    const bz = inSwamp ? -0.35 + Math.random() * 1.3 : 0.1 + Math.random() * 1.8;
    const by = 1.25 + Math.random() * 0.85;
    fireflySeeds.push({ bx, by, bz, phase: Math.random() * 12, speed: 0.8 + Math.random() * 0.9 });
  }
  fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
  const fireflyMat = new THREE.PointsMaterial({
    map: assets.softGlow,
    color: '#d8ff7a',
    size: 0.10,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const fireflyPoints = new THREE.Points(fireflyGeo, fireflyMat);
  group.add(fireflyPoints);

  let fireflyBoost = 0;
  let elapsed = 0;
  const brushPos = new THREE.Vector3(0, -100, 0);
  const brushDir = new THREE.Vector2(0, 0);
  let brushEnergy = 0;

  function applyWindBrush(worldPoint, dirX = 0, dirZ = 0, strength = 1.0) {
    if (!worldPoint) return;
    brushPos.copy(worldPoint);
    const len = Math.hypot(dirX, dirZ);
    if (len > 0.001) {
      brushDir.set(dirX / len, dirZ / len);
    }
    brushEnergy = Math.min(1.4, Math.max(brushEnergy, strength));
    if (strength > 0.7) {
      fireflyBoost = Math.max(fireflyBoost, 0.45);
    }
  }

  function scatterFish() {
    for (const f of fishList) {
      f.userData.scatterTimer = 1.8;
    }
  }

  function disturbBirds() {
    for (const b of birds) {
      const ud = b.userData;
      if (ud.state !== 'soaring') {
        ud.state = 'soaring';
        ud.soarTimer = 7.0 + Math.random() * 5.0;
        ud.waypointTimer = 2.0 + Math.random() * 2.0;
        ud.vel.set((Math.random() - 0.5) * 0.85, 0.92, (Math.random() - 0.5) * 0.85);
        pickAirTarget(ud.target);
      }
    }
  }

  function disturbFrogs() {
    for (const fr of frogs) {
      fr.userData.hopping = true;
      fr.userData.hopT = 0;
    }
  }

  function wakeFireflies() {
    fireflyBoost = 1.0;
  }

  const tmpPos = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();
  const desiredVel = new THREE.Vector3();
  const bDesired = new THREE.Vector3();
  const bPrevVel = new THREE.Vector3();
  const bCross = new THREE.Vector3();

  function update(dt, { weights, nightWeight, freezeAmount, waterSystem = null }) {
    elapsed += dt;
    fireflyBoost = Math.max(0, fireflyBoost - dt * 0.45);
    brushEnergy *= Math.exp(-dt * 2.8);

    // Update floating food pellets
    for (let i = foodPellets.length - 1; i >= 0; i--) {
      const p = foodPellets[i];
      p.userData.age += dt;
      if (p.userData.age > 22 || freezeAmount > 0.72) {
        group.remove(p);
        foodPellets.splice(i, 1);
        continue;
      }
      const wY = waterSystem && waterSystem.getWaveSample
        ? waterSystem.getWaveSample(p.userData.px, p.userData.pz).height
        : 0;
      p.position.y = WATER_LEVEL - 0.004 + wY;
    }

    for (const f of fishList) {
      f.visible = freezeAmount < 0.72;
      if (!f.visible) continue;
      const ud = f.userData;
      if (ud.scatterTimer > 0) {
        ud.scatterTimer = Math.max(0, ud.scatterTimer - dt);
      }
      if (ud.eatCooldown > 0) {
        ud.eatCooldown = Math.max(0, ud.eatCooldown - dt);
      }

      const boost = ud.scatterTimer > 0 ? 2.6 : 1.0;
      ud.t = (ud.t + dt * ud.speed * boost) % 1.0;
      lakeLoopCurve.getPointAt(ud.t, tmpPos);
      tmpPos.x += ud.lateralOffset;

      let targetPellet = null;
      let bestDistSq = 3.2;
      if (foodPellets.length > 0 && ud.scatterTimer <= 0.1 && ud.eatCooldown <= 0) {
        for (const p of foodPellets) {
          const dx = p.position.x - ud.pos.x;
          const dz = p.position.z - ud.pos.z;
          const dSq = dx * dx + dz * dz;
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            targetPellet = p;
          }
        }
      }

      if (targetPellet) {
        tmpPos.set(targetPellet.position.x, WATER_LEVEL - 0.11, targetPellet.position.z);
        if (bestDistSq < 0.011) {
          const idx = foodPellets.indexOf(targetPellet);
          if (idx !== -1) {
            group.remove(targetPellet);
            foodPellets.splice(idx, 1);
          }
          if (waterSystem && waterSystem.addRipple) {
            waterSystem.addRipple(targetPellet.position.x, targetPellet.position.z, 0.45);
          }
          ud.eatCooldown = 0.6;
        }
      }

      desiredVel.subVectors(tmpPos, ud.pos);
      const dist = desiredVel.length();
      const targetSpeed = (targetPellet ? 0.42 : 0.24) * boost;
      if (dist > 0.001) {
        desiredVel.multiplyScalar(targetSpeed / dist);
      }
      ud.vel.lerp(desiredVel, Math.min(1, dt * (targetPellet ? 4.8 : 3.2)));
      ud.pos.addScaledVector(ud.vel, dt);

      // Keep koi safely inside deeper lake water
      ud.pos.x = THREE.MathUtils.clamp(ud.pos.x, 0.14, 2.02);
      ud.pos.z = THREE.MathUtils.clamp(ud.pos.z, 1.18, 2.44);
      const bedY = getTerrainHeight(ud.pos.x, ud.pos.z);
      ud.pos.y = THREE.MathUtils.clamp(ud.pos.y, bedY + 0.045, WATER_LEVEL - 0.08);

      f.position.copy(ud.pos);
      if (ud.vel.lengthSq() > 0.0001) {
        tmpLook.copy(ud.pos).add(ud.vel);
        f.lookAt(tmpLook);
      }

      const swimRate = (targetPellet ? 13.5 : 9.5) * boost;
      ud.swimUniforms.uSwimTime.value += dt * swimRate;
      ud.tail.rotation.y = Math.sin(ud.swimUniforms.uSwimTime.value) * 0.34;
    }

    for (const b of birds) {
      const ud = b.userData;
      if (ud.state === 'soaring') {
        ud.waypointTimer -= dt;
        ud.soarTimer -= dt;
        if (ud.waypointTimer <= 0 || ud.pos.distanceToSquared(ud.target) < 0.16) {
          pickAirTarget(ud.target);
          ud.waypointTimer = 2.2 + Math.random() * 2.4;
        }
        if (ud.soarTimer <= 0 || nightWeight > 0.65) {
          ud.perchIdx = pickFreePerch(ud.perchIdx);
          ud.state = 'landing';
        } else {
          bDesired.subVectors(ud.target, ud.pos);
          const dLen = bDesired.length();
          if (dLen > 0.001) bDesired.multiplyScalar(1.15 / dLen);
          if (brushEnergy > 0.15 && ud.pos.distanceTo(brushPos) < 1.5) {
            bDesired.x += brushDir.x * brushEnergy * 0.65;
            bDesired.z += brushDir.y * brushEnergy * 0.65;
          }
          bPrevVel.copy(ud.vel);
          ud.vel.lerp(bDesired, Math.min(1, dt * 2.4));
          ud.pos.addScaledVector(ud.vel, dt);

          ud.pos.x = THREE.MathUtils.clamp(ud.pos.x, -3.05, 3.05);
          ud.pos.z = THREE.MathUtils.clamp(ud.pos.z, -2.25, 2.25);
          const minAirY = getTerrainHeight(ud.pos.x, ud.pos.z) + 0.30;
          ud.pos.y = THREE.MathUtils.clamp(ud.pos.y, minAirY, 3.82);

          b.position.copy(ud.pos);
          if (ud.vel.lengthSq() > 0.0001) {
            tmpLook.copy(ud.pos).add(ud.vel);
            b.lookAt(tmpLook);
            bCross.crossVectors(bPrevVel, ud.vel);
            b.rotateZ(THREE.MathUtils.clamp(-bCross.y * 4.5, -0.52, 0.52));
          }
          // Natural burst flapping + outstretched soaring glides
          const glideMask = Math.max(0.18, 0.5 + 0.5 * Math.sin(elapsed * 1.7 + ud.phase));
          const flap = Math.sin(elapsed * 22 + ud.phase) * 0.72 * glideMask;
          ud.wingR.rotation.z = flap;
          ud.wingL.rotation.z = -flap;
        }
      } else if (ud.state === 'landing') {
        const perch = birdPerches[ud.perchIdx];
        bDesired.subVectors(perch, ud.pos);
        const dist = bDesired.length();
        if (dist < 0.055) {
          ud.state = 'perched';
          ud.pos.copy(perch);
          ud.vel.set(0, 0, 0);
          ud.perchTimer = (nightWeight > 0.65 ? 8.0 : 3.5) + Math.random() * 4.0;
          b.position.copy(perch);
          b.rotation.set(0, Math.random() * Math.PI * 2, 0);
          ud.wingR.rotation.z = -1.15;
          ud.wingL.rotation.z = 1.15;
        } else {
          const approachSpeed = Math.min(0.95, 0.35 + dist * 1.2);
          bDesired.multiplyScalar(approachSpeed / dist);
          ud.vel.lerp(bDesired, Math.min(1, dt * 4.2));
          ud.pos.addScaledVector(ud.vel, dt);
          b.position.copy(ud.pos);
          if (ud.vel.lengthSq() > 0.0001) {
            tmpLook.copy(ud.pos).add(ud.vel);
            b.lookAt(tmpLook);
          }
          const flap = Math.sin(elapsed * 24 + ud.phase) * 0.58 * Math.min(1, dist * 3.0);
          ud.wingR.rotation.z = flap;
          ud.wingL.rotation.z = -flap;
        }
      } else {
        // Perched: subtle hop/look-around, spontaneously takes off unless deep night
        const perch = birdPerches[ud.perchIdx];
        b.position.y = perch.y + Math.abs(Math.sin(elapsed * 2.2 + ud.phase)) * 0.004;
        b.rotation.set(0, Math.sin(elapsed * 0.8 + ud.phase) * 0.65, 0);
        ud.wingR.rotation.z = -1.15;
        ud.wingL.rotation.z = 1.15;

        ud.perchTimer -= dt;
        if (ud.perchTimer <= 0 && nightWeight <= 0.65) {
          ud.state = 'soaring';
          ud.soarTimer = 6.5 + Math.random() * 6.0;
          ud.waypointTimer = 1.8 + Math.random() * 2.2;
          ud.pos.copy(perch);
          ud.vel.set((Math.random() - 0.5) * 0.75, 0.85, (Math.random() - 0.5) * 0.75);
          pickAirTarget(ud.target);
        }
      }
    }

    const warmDay = (weights.spring + weights.summer) * (1 - nightWeight) * (1 - freezeAmount);
    for (const bf of butterflies) {
      bf.visible = warmDay > 0.25;
      if (!bf.visible) continue;
      const t = elapsed * 1.4 + bf.userData.phase;
      let bx = bf.userData.cx + Math.sin(t * 0.7) * 0.34;
      let by = 1.52 + Math.sin(t * 1.9) * 0.14;
      let bz = bf.userData.cz + Math.cos(t * 0.85) * 0.30;
      if (brushEnergy > 0.05) {
        const dB = Math.hypot(bx - brushPos.x, bz - brushPos.z);
        if (dB < 1.1) {
          const w = (1 - dB / 1.1) * brushEnergy;
          bx += brushDir.x * w * 0.25;
          bz += brushDir.y * w * 0.25;
          by += w * 0.16;
        }
      }
      bf.position.set(bx, by, bz);
      bf.rotation.y = Math.atan2(Math.cos(t * 0.7), -Math.sin(t * 0.85));
      const flap = Math.sin(elapsed * 18 + bf.userData.phase) * 0.85;
      bf.userData.wL.rotation.z = -flap;
      bf.userData.wR.rotation.z = flap;
    }

    for (const fr of frogs) {
      fr.visible = freezeAmount < 0.45;
      if (!fr.visible) continue;
      if (fr.userData.hopping) {
        fr.userData.hopT += dt * 1.8;
        if (fr.userData.hopT >= 1) {
          fr.userData.hopping = false;
          fr.position.copy(fr.userData.home);
        } else {
          const arc = Math.sin(fr.userData.hopT * Math.PI);
          fr.position.set(
            fr.userData.home.x + arc * 0.12,
            fr.userData.home.y + arc * 0.15,
            fr.userData.home.z
          );
        }
      }
    }

    const warmSeason = Math.max(0.15, weights.spring * 0.7 + weights.summer * 1.0 + weights.autumn * 0.35);
    const ffIntensity = Math.min(1, (nightWeight * warmSeason + fireflyBoost * 0.85) * (1 - freezeAmount * 0.85));
    fireflyPoints.visible = ffIntensity > 0.04;
    if (fireflyPoints.visible) {
      fireflyMat.opacity = ffIntensity * (0.65 + Math.sin(elapsed * 3.1) * 0.25);
      const posAttr = fireflyGeo.attributes.position;
      for (let i = 0; i < FIREFLY_COUNT; i++) {
        const s = fireflySeeds[i];
        const t = elapsed * s.speed + s.phase;
        let fx = s.bx + Math.sin(t * 0.9) * 0.22;
        let fy = s.by + Math.sin(t * 1.4) * 0.12;
        let fz = s.bz + Math.cos(t * 0.8) * 0.22;
        if (brushEnergy > 0.05) {
          const dB = Math.hypot(fx - brushPos.x, fz - brushPos.z);
          if (dB < 1.15) {
            const w = (1 - dB / 1.15) * brushEnergy;
            fx += brushDir.x * w * 0.28;
            fz += brushDir.y * w * 0.28;
            fy += w * 0.18;
          }
        }
        posAttr.setXYZ(i, fx, fy, fz);
      }
      posAttr.needsUpdate = true;
    }
  }

  return {
    group,
    scatterFish,
    feedFishAt,
    applyWindBrush,
    disturbBirds,
    disturbFrogs,
    wakeFireflies,
    update,
  };
}
