import * as THREE from 'three';
import { WATER_LEVEL, SWAMP_LEVEL } from './terrain.js';

export function createWeatherSystem(assets, waterSystem) {
  const group = new THREE.Group();
  group.name = 'WeatherSystem';

  // 1. Rain streaks inside the Wardian glass case
  const RAIN_COUNT = 260;
  const rainGeo = new THREE.BufferGeometry();
  const rainPos = new Float32Array(RAIN_COUNT * 6);
  const rainDrops = [];
  for (let i = 0; i < RAIN_COUNT; i++) {
    rainDrops.push({
      x: (Math.random() * 2 - 1) * 3.25,
      y: 1.05 + Math.random() * 3.3,
      z: (Math.random() * 2 - 1) * 2.45,
      speed: 5.0 + Math.random() * 2.4,
    });
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: '#cde3f7',
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.visible = false;
  group.add(rainLines);

  // 2. Seasonal Drifting Motes (Snowflakes / Spring Petals / Autumn Leaves / Summer Pollen)
  const MOTE_COUNT = 180;
  const moteGeo = new THREE.BufferGeometry();
  const motePos = new Float32Array(MOTE_COUNT * 3);
  const motes = [];
  for (let i = 0; i < MOTE_COUNT; i++) {
    motes.push({
      x: (Math.random() * 2 - 1) * 3.2,
      y: 1.1 + Math.random() * 3.3,
      z: (Math.random() * 2 - 1) * 2.4,
      phase: Math.random() * 10,
      speed: 0.25 + Math.random() * 0.42,
    });
  }
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({
    map: assets.softGlow,
    color: '#ffffff',
    size: 0.08,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const motePoints = new THREE.Points(moteGeo, moteMat);
  group.add(motePoints);

  // 3. Layered Valley & Swamp Mist Sprites
  const mistSprites = [];
  const mistSpecs = [
    [2.58, SWAMP_LEVEL + 0.16, 0.32, 1.55, 0.56],
    [2.75, SWAMP_LEVEL + 0.20, 0.12, 1.4, 0.52],
    [-0.18, 1.54, -0.74, 1.15, 0.48],
    [0.32, WATER_LEVEL + 0.16, 1.02, 1.35, 0.50],
  ];
  for (let i = 0; i < mistSpecs.length; i++) {
    const [mx, my, mz, sx, sy] = mistSpecs[i];
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: assets.softGlow,
        color: '#dde9f0',
        transparent: true,
        opacity: 0.05,
        depthWrite: false,
      })
    );
    sp.position.set(mx, my, mz);
    sp.scale.set(sx, sy, 1);
    sp.userData = { bx: mx, by: my, bz: mz, phase: i * 1.3 };
    group.add(sp);
    mistSprites.push(sp);
  }

  let currentWeather = 'clear';
  let swirlTimer = 0;
  let cloudShowerTimer = 0;
  let lightningFlash = 0;
  let nextLightningCountdown = 3.5;
  let elapsed = 0;
  let rippleCooldown = 0;

  function setWeather(mode) {
    currentWeather = mode;
  }

  function triggerWindSwirl() {
    swirlTimer = 3.6;
  }

  function triggerCloudShower() {
    cloudShowerTimer = 2.6;
  }

  function update(dt, { weights, snowAmount, nightWeight }) {
    elapsed += dt;
    if (swirlTimer > 0) swirlTimer = Math.max(0, swirlTimer - dt);
    if (cloudShowerTimer > 0) cloudShowerTimer = Math.max(0, cloudShowerTimer - dt);

    const isWinterWeather = snowAmount > 0.45;
    const isRaining = (currentWeather === 'rain' || currentWeather === 'storm' || cloudShowerTimer > 0) && !isWinterWeather;
    const isSnowing = (currentWeather === 'rain' || currentWeather === 'storm' || cloudShowerTimer > 0) && isWinterWeather;
    const isStorm = currentWeather === 'storm';

    if (isStorm) {
      nextLightningCountdown -= dt;
      if (nextLightningCountdown <= 0) {
        lightningFlash = 1.0;
        nextLightningCountdown = 3.2 + Math.random() * 5.0;
      }
    }
    lightningFlash = Math.max(0, lightningFlash - dt * 3.8);

    const swirlBoost = swirlTimer > 0 ? Math.sin((swirlTimer / 3.6) * Math.PI) * 2.8 : 0;
    const windStrength = (isStorm ? 2.4 : currentWeather === 'rain' ? 1.45 : 1.0) + swirlBoost;

    rainLines.visible = isRaining;
    if (isRaining) {
      const len = isStorm ? 0.24 : 0.16;
      const windTilt = isStorm ? -0.08 : -0.025;
      const attr = rainGeo.attributes.position;
      rippleCooldown -= dt;

      for (let i = 0; i < RAIN_COUNT; i++) {
        const d = rainDrops[i];
        d.y -= dt * d.speed * (isStorm ? 1.35 : 1.0);
        d.x += dt * windTilt * 3.5;
        if (d.y < WATER_LEVEL) {
          if (rippleCooldown <= 0 && Math.random() < 0.16) {
            waterSystem.addRipple(d.x, d.z, 0.36);
            rippleCooldown = 0.08;
          }
          d.y = 4.15 + Math.random() * 0.25;
          d.x = (Math.random() * 2 - 1) * 3.25;
          d.z = (Math.random() * 2 - 1) * 2.45;
        }
        const idx = i * 6;
        rainPos[idx] = d.x;
        rainPos[idx + 1] = d.y;
        rainPos[idx + 2] = d.z;
        rainPos[idx + 3] = d.x - windTilt;
        rainPos[idx + 4] = d.y + len;
        rainPos[idx + 5] = d.z;
      }
      attr.needsUpdate = true;
    }

    let moteOpacity = 0;
    let fallSpeedMul = 1;
    if (isSnowing) {
      moteMat.color.set('#f2f8ff');
      moteMat.size = 0.09;
      moteOpacity = isStorm ? 0.92 : 0.78;
      fallSpeedMul = isStorm ? 1.8 : 1.1;
    } else if (weights.winter > 0.45) {
      moteMat.color.set('#eef5fc');
      moteMat.size = 0.08;
      moteOpacity = 0.48 + (swirlBoost > 0.1 ? 0.4 : 0);
      fallSpeedMul = 0.75;
    } else if (weights.spring > 0.4) {
      moteMat.color.set('#f9c2d6');
      moteMat.size = 0.068;
      moteOpacity = 0.45 + (swirlBoost > 0.1 ? 0.4 : 0);
      fallSpeedMul = 0.65;
    } else if (weights.autumn > 0.4) {
      moteMat.color.set('#df7132');
      moteMat.size = 0.082;
      moteOpacity = 0.58 + (swirlBoost > 0.1 ? 0.35 : 0);
      fallSpeedMul = 0.85;
    } else {
      moteMat.color.set('#f5eba4');
      moteMat.size = 0.052;
      moteOpacity = 0.22 + (swirlBoost > 0.1 ? 0.5 : 0);
      fallSpeedMul = 0.35;
    }

    moteMat.opacity = Math.min(0.95, moteOpacity * (1 - (isRaining ? 0.45 : 0)));
    motePoints.visible = moteMat.opacity > 0.03;
    if (motePoints.visible) {
      const attr = moteGeo.attributes.position;
      for (let i = 0; i < MOTE_COUNT; i++) {
        const m = motes[i];
        m.y -= dt * m.speed * fallSpeedMul;
        if (swirlBoost > 0.1) {
          const angle = dt * swirlBoost * 1.4;
          const nx = m.x * Math.cos(angle) - m.z * Math.sin(angle);
          const nz = m.x * Math.sin(angle) + m.z * Math.cos(angle);
          m.x = THREE.MathUtils.clamp(nx, -3.25, 3.25);
          m.z = THREE.MathUtils.clamp(nz, -2.45, 2.45);
          m.y += dt * swirlBoost * 0.28;
        } else {
          m.x += Math.sin(elapsed * 1.4 + m.phase) * dt * 0.16 * windStrength;
          m.z += Math.cos(elapsed * 1.1 + m.phase) * dt * 0.11 * windStrength;
        }
        if (m.y < WATER_LEVEL + 0.02 || m.y > 4.45) {
          m.y = 4.2 - Math.random() * 0.35;
          m.x = (Math.random() * 2 - 1) * 3.2;
          m.z = (Math.random() * 2 - 1) * 2.4;
        }
        attr.setXYZ(i, m.x, m.y, m.z);
      }
      attr.needsUpdate = true;
    }

    const mistBase =
      currentWeather === 'mist'
        ? 0.34
        : currentWeather === 'rain' || currentWeather === 'storm'
        ? 0.18
        : 0.04 + nightWeight * 0.05;
    for (const sp of mistSprites) {
      sp.position.x = sp.userData.bx + Math.sin(elapsed * 0.35 + sp.userData.phase) * 0.18;
      sp.position.z = sp.userData.bz + Math.cos(elapsed * 0.28 + sp.userData.phase) * 0.12;
      sp.material.opacity = mistBase * (0.85 + Math.sin(elapsed * 0.6 + sp.userData.phase) * 0.15);
    }

    const weatherDim =
      currentWeather === 'storm' ? 0.85 : currentWeather === 'rain' ? 0.55 : currentWeather === 'mist' ? 0.32 : 0.0;

    return {
      weatherDim,
      windStrength,
      lightningFlash,
      isRaining,
      isStorm,
      isSnowing,
      currentWeather,
    };
  }

  return {
    group,
    setWeather,
    triggerWindSwirl,
    triggerCloudShower,
    update,
    getWeather: () => currentWeather,
  };
}
