import * as THREE from 'three';

const SEASONS = ['spring', 'summer', 'autumn', 'winter'];

export function getPeriodLabel(hour) {
  const h = ((hour % 24) + 24) % 24;
  if (h < 4.5) return '静谧深夜';
  if (h < 6.5) return '破晓微光';
  if (h < 9.0) return '清晨朝露';
  if (h < 12.0) return '明媚上午';
  if (h < 14.5) return '通透正午';
  if (h < 17.2) return '午后暖阳';
  if (h < 19.2) return '琥珀黄昏';
  if (h < 21.0) return '暮色初垂';
  return '月夜星河';
}

export function formatHour(hour) {
  const hNorm = ((hour % 24) + 24) % 24;
  const hh = Math.floor(hNorm);
  const mm = Math.floor((hNorm - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function createAtmosphere(scene) {
  // High-contrast sunlit directional key light with crisp tight shadow frustum
  const sunLight = new THREE.DirectionalLight('#fff5e4', 3.4);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 32;
  sunLight.shadow.camera.left = -4.8;
  sunLight.shadow.camera.right = 4.8;
  sunLight.shadow.camera.top = 4.8;
  sunLight.shadow.camera.bottom = -4.8;
  sunLight.shadow.bias = -0.00035;
  sunLight.shadow.normalBias = 0.015;
  scene.add(sunLight);

  const moonLight = new THREE.DirectionalLight('#7fa4d8', 0.35);
  moonLight.castShadow = false;
  scene.add(moonLight);

  // Earthy bounce hemisphere + intentionally low ambient to preserve rich miniature shadows
  const hemiLight = new THREE.HemisphereLight('#a9cde8', '#221b14', 0.32);
  scene.add(hemiLight);

  const ambientLight = new THREE.AmbientLight('#cfd6e0', 0.04);
  scene.add(ambientLight);

  const bgColor = new THREE.Color('#191714');
  scene.background = bgColor;
  const fog = new THREE.FogExp2('#191714', 0.004);
  scene.fog = fog;

  let targetSeason = 'spring';
  let seasonProgress = 0.0; // Continuous cyclic [0, 4): 0=spring, 1=summer, 2=autumn, 3=winter
  let targetSeasonProgress = 0.0;
  const weights = { spring: 1, summer: 0, autumn: 0, winter: 0 };
  let snowAmount = 0;
  let freezeAmount = 0;
  let roomMode = 'studio';
  let biomeMode = 'valley';

  const sunDir = new THREE.Vector3();
  const sunDirNorm = new THREE.Vector3();
  const moonDir = new THREE.Vector3();
  const skyColor = new THREE.Color();

  const noonSunCol = new THREE.Color('#fff5e6');
  const goldenSunCol = new THREE.Color('#ff9a52');
  const sunColor = new THREE.Color();
  const daySkyBase = new THREE.Color('#97c1e2');
  const winterSkyTint = new THREE.Color('#c2d4e2');
  const daySky = new THREE.Color();
  const duskSky = new THREE.Color('#d47f52');
  const nightSky = new THREE.Color('#0c121e');
  const lightningCol = new THREE.Color('#dce9ff');
  const groundDay = new THREE.Color('#221b14');
  const groundNight = new THREE.Color('#0d1016');
  const bgGalleryDark = new THREE.Color('#080a0f');
  const bgGalleryDay = new THREE.Color('#12161e');
  const bgStudioDark = new THREE.Color('#07080c');
  const bgStudioDay = new THREE.Color('#161310');

  const outWeights = { spring: 1, summer: 0, autumn: 0, winter: 0 };
  const outState = {
    hour: 10.5,
    weights: outWeights,
    snowAmount: 0,
    freezeAmount: 0,
    sunElevation: 0,
    dayFactor: 1,
    nightWeight: 0,
    duskGlow: 0,
    skyColor,
    sunDir: sunDirNorm,
    sunColor,
    moonDir,
    targetSeason: 'spring',
    seasonProgress: 0,
  };

  function setSeason(season) {
    const idx = SEASONS.indexOf(season);
    if (idx !== -1) {
      targetSeason = season;
      targetSeasonProgress = idx;
      seasonProgress = idx;
    }
  }

  function setSeasonProgress(progress, immediate = false) {
    const wrapped = ((progress % 4) + 4) % 4;
    targetSeasonProgress = wrapped;
    if (immediate) seasonProgress = wrapped;
    targetSeason = SEASONS[Math.round(wrapped) % 4];
  }

  function setRoomMode(mode) {
    roomMode = mode;
  }

  function setBiome(biome) {
    biomeMode = biome || 'valley';
    if (biomeMode === 'ocean') {
      noonSunCol.set('#eefaff');
      goldenSunCol.set('#ffaa70');
      daySkyBase.set('#69c8e6');
      winterSkyTint.set('#9fd4e8');
      groundDay.set('#0e2d3b');
      groundNight.set('#05121d');
    } else if (biomeMode === 'desert') {
      noonSunCol.set('#fff1d2');
      goldenSunCol.set('#ff8838');
      daySkyBase.set('#89b8e8');
      winterSkyTint.set('#c4d2e0');
      groundDay.set('#4a2f19');
      groundNight.set('#141016');
    } else if (biomeMode === 'galaxy') {
      noonSunCol.set('#8ea8e8');
      goldenSunCol.set('#7a88cc');
      daySkyBase.set('#10172b');
      winterSkyTint.set('#0e1528');
      groundDay.set('#080b16');
      groundNight.set('#04060d');
    } else {
      noonSunCol.set('#fff5e6');
      goldenSunCol.set('#ff9a52');
      daySkyBase.set('#97c1e2');
      winterSkyTint.set('#c2d4e2');
      groundDay.set('#221b14');
      groundNight.set('#0d1016');
    }
  }

  function update(dt, hour, weatherDim = 0, lightningFlash = 0) {
    const lerpRate = Math.min(1, dt * 2.4);
    const delta = ((targetSeasonProgress - seasonProgress + 6) % 4) - 2;
    seasonProgress = (((seasonProgress + delta * Math.min(1, dt * 2.8)) % 4) + 4) % 4;

    const idx0 = Math.floor(seasonProgress) % 4;
    const idx1 = (idx0 + 1) % 4;
    const frac = seasonProgress - Math.floor(seasonProgress);
    const smoothT = 0.5 - 0.5 * Math.cos(frac * Math.PI);
    for (let i = 0; i < 4; i++) {
      const val = (i === idx0 ? 1 - smoothT : 0) + (i === idx1 ? smoothT : 0);
      weights[SEASONS[i]] = val;
      outWeights[SEASONS[i]] = val;
    }

    const targetSnow = weights.winter;
    snowAmount += (targetSnow - snowAmount) * lerpRate;
    freezeAmount += (weights.winter * 0.88 - freezeAmount) * lerpRate;

    const sunAngle = ((hour - 6.0) / 24.0) * Math.PI * 2;
    const sunElevation = Math.sin(sunAngle);
    const sunAzimuth = Math.cos(sunAngle);

    sunDir.set(-sunAzimuth * 10 - 2.5, Math.max(-4, sunElevation * 11), 5.0 + Math.abs(sunAzimuth) * 2.2);
    sunLight.position.copy(sunDir);
    sunDirNorm.copy(sunDir).normalize();

    moonLight.position.set(sunAzimuth * 10 + 2, Math.max(2.5, -sunElevation * 11), 5.5);
    moonDir.copy(moonLight.position).normalize();

    const dayFactor = THREE.MathUtils.clamp((sunElevation + 0.12) / 0.85, 0, 1);
    const nightWeight = 1 - dayFactor;
    const dawnDusk =
      Math.exp(-Math.pow((hour - 6.3) / 1.4, 2)) +
      Math.exp(-Math.pow((hour - 18.4) / 1.5, 2));
    const duskGlow = THREE.MathUtils.clamp(nightWeight * 0.95 + dawnDusk * 0.5, 0, 1);

    sunColor.copy(noonSunCol).lerp(goldenSunCol, THREE.MathUtils.clamp(dawnDusk * 0.95, 0, 1));
    sunLight.color.copy(sunColor);

    const weatherMul = 1 - weatherDim * 0.52;
    if (biomeMode === 'galaxy') {
      sunLight.intensity = 0.28 + dayFactor * 0.18;
      moonLight.intensity = 0.22;
      hemiLight.color.set('#385296');
      hemiLight.groundColor.set('#080c18');
      hemiLight.intensity = 0.48;
      ambientLight.intensity = 0.14;
      bgColor.set('#05070e');
      fog.density = 0.002;
      fog.color.copy(bgColor);
    } else {
      sunLight.intensity = dayFactor * (3.6 - weights.winter * 0.35) * weatherMul + lightningFlash * 2.6;
      moonLight.intensity = (0.10 + nightWeight * 0.42) * (1 - weatherDim * 0.35) + lightningFlash * 1.4;

      daySky.copy(daySkyBase).lerp(winterSkyTint, weights.winter * 0.5);

      skyColor
        .copy(nightSky)
        .lerp(daySky, dayFactor)
        .lerp(duskSky, THREE.MathUtils.clamp(dawnDusk * 0.65, 0, 1))
        .multiplyScalar(1 - weatherDim * 0.35);

      if (lightningFlash > 0.01) {
        skyColor.lerp(lightningCol, Math.min(0.75, lightningFlash));
      }

      hemiLight.color.copy(skyColor);
      hemiLight.groundColor.copy(groundDay).lerp(groundNight, nightWeight * 0.8);
      hemiLight.intensity = (0.10 + dayFactor * 0.30) * (1 - weatherDim * 0.22) + lightningFlash * 0.9;
      ambientLight.intensity = 0.03 + dayFactor * 0.03;

      if (roomMode === 'gallery') {
        bgColor.copy(bgGalleryDark).lerp(bgGalleryDay, dayFactor * 0.35);
        fog.density = 0.004;
      } else {
        bgColor.copy(bgStudioDark).lerp(bgStudioDay, dayFactor * 0.85);
        fog.density = 0.004 + weatherDim * 0.003;
      }
      fog.color.copy(bgColor);
    }

    outState.hour = hour;
    outState.snowAmount = snowAmount;
    outState.freezeAmount = freezeAmount;
    outState.sunElevation = sunElevation;
    outState.dayFactor = dayFactor;
    outState.nightWeight = nightWeight;
    outState.duskGlow = duskGlow;
    outState.targetSeason = targetSeason;
    outState.seasonProgress = seasonProgress;
    return outState;
  }

  return {
    setSeason,
    setSeasonProgress,
    setRoomMode,
    setBiome,
    update,
    getSeason: () => targetSeason,
    getSeasonProgress: () => seasonProgress,
  };
}
