import * as THREE from 'three';
import { createTerrain } from '../scene/terrain.js';
import { createWaterSystem } from '../scene/water.js';
import { createClouds } from '../scene/clouds.js';
import { createSunbeams } from '../scene/sunbeams.js';
import { createCabinAndBridge } from '../scene/cabin.js';
import { createFlora } from '../scene/flora.js';
import { createFauna } from '../scene/fauna.js';
import { createWeatherSystem } from '../scene/weather.js';
import { createInteractor } from '../interaction/interactor.js';

export const VALLEY_CAMERA_PRESETS = {
  overview: {
    label: '全景 · 书桌生态',
    pos: new THREE.Vector3(-4.15, 4.95, 8.85),
    target: new THREE.Vector3(0.10, 1.65, 0.15),
  },
  waterfall: {
    label: '特写 · 群峰飞瀑',
    pos: new THREE.Vector3(-1.15, 3.05, 4.15),
    target: new THREE.Vector3(0.05, 1.45, 0.20),
  },
  cabin: {
    label: '特写 · 林间小屋',
    pos: new THREE.Vector3(-1.05, 2.65, 3.95),
    target: new THREE.Vector3(-0.98, 1.32, 1.08),
  },
  swamp: {
    label: '特写 · 幽静沼泽',
    pos: new THREE.Vector3(3.45, 2.75, 2.85),
    target: new THREE.Vector3(2.45, 1.08, 0.35),
  },
};

export function createValleyWorld({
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
  group.name = 'ValleyWorld';

  const terrainSystem = createTerrain(assets);
  const waterSystem = createWaterSystem(assets);
  const cloudsSystem = createClouds(assets);
  const sunbeamsSystem = createSunbeams();
  const cabinSystem = createCabinAndBridge(assets);
  const floraSystem = createFlora(assets);
  const faunaSystem = createFauna(assets, floraSystem.lilyPadPositions);
  const weatherSystem = createWeatherSystem(assets, waterSystem);

  group.add(
    terrainSystem.group,
    waterSystem.group,
    cloudsSystem.group,
    sunbeamsSystem.group,
    cabinSystem.group,
    floraSystem.group,
    faunaSystem.group,
    weatherSystem.group
  );

  const waterExtraHideList = [
    floraSystem.grassMesh,
    floraSystem.detailDecorGroup,
    weatherSystem.group,
    sunbeamsSystem.group,
  ];

  const interactor = createInteractor({
    domElement,
    camera,
    controls,
    waterSystem,
    cloudsSystem,
    celestialSystem,
    weatherSystem,
    cabinSystem,
    floraSystem,
    faunaSystem,
    terrainSystem,
    soundscape,
    getAtmosphereState,
    onFeedback,
  });

  let lastSeasonKey = '';
  let latestWeatherState = {
    currentWeather: 'clear',
    isRaining: false,
    isSnowing: false,
    isStorm: false,
    weatherDim: 0,
    lightningFlash: 0,
    windStrength: 1,
  };

  function updateWeather(dt, atmo) {
    latestWeatherState = weatherSystem.update(dt, {
      weights: atmo.weights,
      snowAmount: atmo.snowAmount,
      nightWeight: atmo.nightWeight,
    });
    return latestWeatherState;
  }

  function update(dt, atmo, weatherState) {
    const seasonSignature = `${atmo.weights.spring.toFixed(2)}_${atmo.weights.summer.toFixed(2)}_${atmo.weights.autumn.toFixed(2)}_${atmo.weights.winter.toFixed(2)}_${atmo.snowAmount.toFixed(2)}`;
    const seasonChanged = seasonSignature !== lastSeasonKey;
    if (seasonChanged) {
      terrainSystem.updateSeason(atmo.weights, atmo.snowAmount);
      lastSeasonKey = seasonSignature;
    }

    terrainSystem.update(dt, {
      dayFactor: atmo.dayFactor,
      freezeAmount: atmo.freezeAmount,
      sunColor: atmo.sunColor,
    });

    waterSystem.update(dt, {
      freezeAmount: atmo.freezeAmount,
      dayFactor: atmo.dayFactor,
      skyColor: atmo.skyColor,
      sunDir: atmo.sunDir,
      sunColor: atmo.sunColor,
      moonDir: atmo.moonDir,
    });

    cloudsSystem.update(dt, {
      hour: atmo.hour,
      dayFactor: atmo.dayFactor,
      isRaining: weatherState.isRaining,
      isStorm: weatherState.isStorm,
      lightningFlash: weatherState.lightningFlash,
      sunDir: atmo.sunDir,
      sunColor: atmo.sunColor,
    });

    sunbeamsSystem.update(dt, {
      hour: atmo.hour,
      dayFactor: atmo.dayFactor,
      weatherDim: weatherState.weatherDim,
      sunDir: atmo.sunDir,
    });

    cabinSystem.update(dt, {
      nightWeight: atmo.nightWeight,
      snowAmount: atmo.snowAmount,
      freezeAmount: atmo.freezeAmount,
      windStrength: weatherState.windStrength,
      waterSystem,
    });

    floraSystem.update(dt, {
      weights: atmo.weights,
      snowAmount: atmo.snowAmount,
      nightWeight: atmo.nightWeight,
      windStrength: weatherState.windStrength,
      sunDir: atmo.sunDir,
    });

    faunaSystem.update(dt, {
      weights: atmo.weights,
      nightWeight: atmo.nightWeight,
      freezeAmount: atmo.freezeAmount,
      waterSystem,
    });

    return {
      seasonChanged,
      cabinLightsOn: cabinSystem.isLightsOn(),
    };
  }

  function renderPrePass(renderer, scene, cam, glassGroup) {
    waterSystem.renderWaterPasses(renderer, scene, cam, glassGroup, cloudsSystem.group, waterExtraHideList);
  }

  function setQuality(mode) {
    waterSystem.setQuality(mode);
    cloudsSystem.setQuality(mode);
  }

  function resize(w, h, dpr) {
    waterSystem.resize(w, h, dpr);
  }

  function dispose() {
    interactor.dispose();
    if (waterSystem.dispose) waterSystem.dispose();
    const isShared = assets.isSharedResource || ((r) => r === assets.rockGeometry);
    group.traverse((obj) => {
      if (obj.geometry && !isShared(obj.geometry)) {
        obj.geometry.dispose();
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m && m.dispose && !isShared(m)) m.dispose();
        }
      }
    });
  }

  return {
    id: 'valley',
    group,
    cameraPresets: VALLEY_CAMERA_PRESETS,
    meta: {
      biomeId: 'valley',
      cameraPresets: Object.entries(VALLEY_CAMERA_PRESETS).map(([key, v]) => ({ key, label: v.label })),
      weatherLabels: {
        clear: '晴朗',
        rain: '细雨',
        storm: '雷雨',
        special: '太阳雨',
        winterRain: '飘雪',
        winterStorm: '暴雪',
        winterSpecial: '晴雪日晕',
      },
      swirlLabel: '༄ 轻晃微风',
      brushLabel: '༄ 划风笔刷',
      toolsHint: '外环轮回四季 · 内环调节昼夜 · 点击果树摇落果实 · 双击湖面撒鱼食',
      seasonNames: {
        spring: '春 · 落樱生息',
        summer: '夏 · 浓翠萤火',
        autumn: '秋 · 红枫流波',
        winter: '冬 · 瑞雪冰瀑',
      },
      weatherNames: {
        clear: '晴朗通透',
        rain: '细雨/飘雪',
        storm: '雷雨/暴雪',
        special: '太阳雨 · 彩虹',
      },
    },
    updateWeather,
    update,
    renderPrePass,
    setQuality,
    resize,
    setWeather: (w) => weatherSystem.setWeather(w),
    triggerWindSwirl: () => weatherSystem.triggerWindSwirl(),
    setWindBrushMode: (on) => interactor.setWindBrushMode(on),
    isWindBrushMode: () => interactor.isWindBrushMode(),
    clearManualLightOverride: () => cabinSystem.clearManualLightOverride(),
    feedFish: (x, z) => faunaSystem.feedFishAt(x, z, 5),
    dispose,
  };
}
