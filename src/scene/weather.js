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

  // 3. Panoramic Sunshower Rainbow Arc (appears vividly during 太阳雨 without any fog!)
  const rainbowArcGeo = new THREE.TorusGeometry(2.35, 0.16, 8, 44, Math.PI * 0.86);
  const rainbowArcMat = new THREE.ShaderMaterial({
    uniforms: {
      uOpacity: { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float band = vUv.y;
        vec3 col = vec3(1.0, 0.30, 0.25);
        col = mix(col, vec3(1.0, 0.68, 0.22), smoothstep(0.10, 0.28, band));
        col = mix(col, vec3(0.98, 0.94, 0.30), smoothstep(0.28, 0.44, band));
        col = mix(col, vec3(0.32, 0.88, 0.48), smoothstep(0.44, 0.60, band));
        col = mix(col, vec3(0.26, 0.72, 1.0), smoothstep(0.60, 0.78, band));
        col = mix(col, vec3(0.56, 0.42, 0.96), smoothstep(0.78, 0.95, band));
        float radialFade = sin(clamp(band, 0.0, 1.0) * 3.14159);
        float endFade = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
        float a = radialFade * endFade * uOpacity;
        if (a < 0.005) discard;
        gl_FragColor = vec4(col, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const rainbowArc = new THREE.Mesh(rainbowArcGeo, rainbowArcMat);
  rainbowArc.position.set(0.05, 1.32, -0.35);
  rainbowArc.rotation.set(0, -0.22, Math.PI * 0.07);
  rainbowArc.renderOrder = 7;
  rainbowArc.userData.skipGTAO = true;
  rainbowArc.visible = false;
  group.add(rainbowArc);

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
    const isSunshower = currentWeather === 'special';
    const isRaining = (currentWeather === 'rain' || currentWeather === 'storm' || isSunshower || cloudShowerTimer > 0) && !isWinterWeather;
    const isSnowing = (currentWeather === 'rain' || currentWeather === 'storm' || isSunshower || cloudShowerTimer > 0) && isWinterWeather;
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
    const windStrength = (isStorm ? 2.4 : currentWeather === 'rain' ? 1.45 : isSunshower ? 1.18 : 1.0) + swirlBoost;

    rainLines.visible = isRaining;
    if (isRaining) {
      rainMat.color.set(isSunshower ? '#fff2cc' : '#cde3f7');
      rainMat.opacity = isSunshower ? 0.34 : 0.42;
      const len = isStorm ? 0.24 : isSunshower ? 0.14 : 0.16;
      const windTilt = isStorm ? -0.08 : -0.025;
      const attr = rainGeo.attributes.position;
      rippleCooldown -= dt;

      for (let i = 0; i < RAIN_COUNT; i++) {
        const d = rainDrops[i];
        d.y -= dt * d.speed * (isStorm ? 1.35 : isSunshower ? 0.85 : 1.0);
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
      moteMat.color.set(isSunshower ? '#fff8e2' : '#f2f8ff');
      moteMat.size = isSunshower ? 0.075 : 0.09;
      moteOpacity = isStorm ? 0.92 : isSunshower ? 0.72 : 0.78;
      fallSpeedMul = isStorm ? 1.8 : isSunshower ? 0.65 : 1.1;
    } else if (isSunshower) {
      // Sparkling golden sunlit raindrop glints
      moteMat.color.set('#ffeaa6');
      moteMat.size = 0.068;
      moteOpacity = 0.56;
      fallSpeedMul = 0.42;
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

    moteMat.opacity = Math.min(0.95, moteOpacity * (1 - (isRaining && !isSunshower ? 0.45 : 0)));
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

    // Vivid panoramic rainbow arc during 太阳雨 (Sunshower)
    const targetRainbow = isSunshower ? (1 - nightWeight * 0.65) * 0.42 : 0.0;
    rainbowArcMat.uniforms.uOpacity.value += (targetRainbow - rainbowArcMat.uniforms.uOpacity.value) * Math.min(1, dt * 3.0);
    rainbowArc.visible = rainbowArcMat.uniforms.uOpacity.value > 0.008;
    if (isSunshower && waterSystem.boostRainbow) {
      waterSystem.boostRainbow();
    }

    const weatherDim =
      currentWeather === 'storm' ? 0.85 : currentWeather === 'rain' ? 0.52 : 0.0;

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
