import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import './styles/main.css';
import { loadTerrariumAssets } from './assets/assetLoader.js';
import { createTerrain } from './scene/terrain.js';
import { createStudioRoom } from './scene/studioRoom.js';
import { createTerrariumTank } from './scene/terrariumTank.js';
import { createWaterSystem } from './scene/water.js';
import { createClouds } from './scene/clouds.js';
import { createCelestial } from './scene/celestial.js';
import { createSunbeams } from './scene/sunbeams.js';
import { createCabinAndBridge } from './scene/cabin.js';
import { createFlora } from './scene/flora.js';
import { createFauna } from './scene/fauna.js';
import { createAtmosphere } from './scene/atmosphere.js';
import { createWeatherSystem } from './scene/weather.js';
import { createInteractor } from './interaction/interactor.js';
import { createSoundscape } from './audio/soundscape.js';
import { createControlsHUD } from './ui/controls.js';

const TiltShiftVignetteShader = {
  uniforms: {
    tDiffuse: { value: null },
    uResolution: { value: new THREE.Vector2(1280, 800) },
    uDofStrength: { value: 1.0 },
    uFocusY: { value: 0.48 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uDofStrength;
    uniform float uFocusY;
    varying vec2 vUv;

    void main() {
      vec4 base = texture2D(tDiffuse, vUv);
      float bandDist = abs(vUv.y - uFocusY);
      float blurAmt = smoothstep(0.24, 0.50, bandDist) * uDofStrength;

      vec3 col = base.rgb;
      if (blurAmt > 0.005) {
        vec2 texel = (blurAmt * 2.3) / max(uResolution, vec2(1.0));
        vec3 acc = base.rgb * 0.20;
        acc += texture2D(tDiffuse, vUv + vec2(texel.x, 0.0)).rgb * 0.10;
        acc += texture2D(tDiffuse, vUv - vec2(texel.x, 0.0)).rgb * 0.10;
        acc += texture2D(tDiffuse, vUv + vec2(0.0, texel.y)).rgb * 0.10;
        acc += texture2D(tDiffuse, vUv - vec2(0.0, texel.y)).rgb * 0.10;
        acc += texture2D(tDiffuse, vUv + vec2(texel.x * 0.707, texel.y * 0.707)).rgb * 0.10;
        acc += texture2D(tDiffuse, vUv + vec2(-texel.x * 0.707, texel.y * 0.707)).rgb * 0.10;
        acc += texture2D(tDiffuse, vUv + vec2(texel.x * 0.707, -texel.y * 0.707)).rgb * 0.10;
        acc += texture2D(tDiffuse, vUv + vec2(-texel.x * 0.707, -texel.y * 0.707)).rgb * 0.10;
        col = acc;
      }

      float vigDist = length((vUv - vec2(0.5)) * vec2(1.0, 0.85));
      col *= 1.0 - smoothstep(0.36, 0.88, vigDist) * 0.20;

      gl_FragColor = vec4(col, base.a);
    }
  `,
};

const CAMERA_PRESETS = {
  overview: {
    pos: new THREE.Vector3(-4.15, 4.95, 8.85),
    target: new THREE.Vector3(0.10, 1.65, 0.15),
  },
  waterfall: {
    pos: new THREE.Vector3(-1.15, 3.05, 4.15),
    target: new THREE.Vector3(0.05, 1.45, 0.20),
  },
  cabin: {
    pos: new THREE.Vector3(-1.05, 2.65, 3.95),
    target: new THREE.Vector3(-0.98, 1.32, 1.08),
  },
  swamp: {
    pos: new THREE.Vector3(3.45, 2.75, 2.85),
    target: new THREE.Vector3(2.45, 1.08, 0.35),
  },
};

async function init() {
  const canvas = document.getElementById('terrarium-canvas');
  const hudRoot = document.getElementById('hud-root');
  const loadingOverlay = document.getElementById('loading-overlay');
  const loadingBarFill = document.getElementById('loading-bar-fill');
  const loadingPct = document.getElementById('loading-pct');

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  const assets = await loadTerrariumAssets(renderer, (pct) => {
    if (loadingBarFill) loadingBarFill.style.width = `${pct}%`;
    if (loadingPct) loadingPct.textContent = `${pct}%`;
  });

  const scene = new THREE.Scene();

  if (assets.envMap) {
    scene.environment = assets.envMap;
  } else {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  }
  scene.environmentIntensity = 0.45;

  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 80);
  camera.position.copy(CAMERA_PRESETS.overview.pos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(CAMERA_PRESETS.overview.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 2.6;
  controls.maxDistance = 17.5;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.minPolarAngle = 0.14;
  controls.update();

  // Post-processing: RenderPass -> GTAOPass -> UnrealBloomPass -> OutputPass
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const gtaoPass = new GTAOPass(scene, camera, window.innerWidth, window.innerHeight);
  gtaoPass.output = GTAOPass.OUTPUT.Default;
  gtaoPass.blendIntensity = 0.85;
  gtaoPass.updateGtaoMaterial({
    radius: 0.24,
    distanceExponent: 1.4,
    thickness: 1.0,
    scale: 0.85,
    samples: 12,
  });
  // Exclude sprites (smoke, mist, pollen), skipGTAO water surfaces, and depthWrite-off transparent meshes from AO G-buffer
  gtaoPass.overrideVisibility = function () {
    const cache = this._visibilityCache;
    this.scene.traverse((object) => {
      cache.set(object, object.visible);
      if (object.isPoints || object.isLine || object.isSprite || (object.userData && object.userData.skipGTAO)) {
        object.visible = false;
      } else if (object.isMesh && object.material) {
        const mats = Array.isArray(object.material) ? object.material : [object.material];
        if (mats.some((m) => m && m.transparent && m.depthWrite === false)) {
          object.visible = false;
        }
      }
    });
  };
  composer.addPass(gtaoPass);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.20,
    0.35,
    0.94
  );
  composer.addPass(bloomPass);

  const tiltShiftPass = new ShaderPass(TiltShiftVignetteShader);
  const initBuf = new THREE.Vector2();
  renderer.getDrawingBufferSize(initBuf);
  tiltShiftPass.uniforms.uResolution.value.copy(initBuf);
  composer.addPass(tiltShiftPass);

  composer.addPass(new OutputPass());

  // Build world subsystems
  const studioRoom = createStudioRoom(assets);
  const terrariumTank = createTerrariumTank(assets);
  const terrainSystem = createTerrain(assets);
  const waterSystem = createWaterSystem(assets);
  waterSystem.resize(window.innerWidth, window.innerHeight, renderer.getPixelRatio());
  const cloudsSystem = createClouds(assets);
  const celestialSystem = createCelestial(assets);
  const sunbeamsSystem = createSunbeams();
  const cabinSystem = createCabinAndBridge(assets);
  const floraSystem = createFlora(assets);
  const faunaSystem = createFauna(assets, floraSystem.lilyPadPositions);
  const atmosphere = createAtmosphere(scene);
  const weatherSystem = createWeatherSystem(assets, waterSystem);
  const soundscape = createSoundscape();

  scene.add(studioRoom.group);
  scene.add(terrariumTank.group);
  scene.add(terrainSystem.group);
  scene.add(waterSystem.group);
  scene.add(cloudsSystem.group);
  scene.add(celestialSystem.group);
  scene.add(sunbeamsSystem.group);
  scene.add(cabinSystem.group);
  scene.add(floraSystem.group);
  scene.add(faunaSystem.group);
  scene.add(weatherSystem.group);

  const isMobile =
    /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (window.innerWidth <= 768 && navigator.maxTouchPoints > 0);

  let hour = 10.5;
  let seasonProgress = 0.0;
  let isPlayingTime = false;
  let roomMode = 'studio';
  let dofEnabled = !isMobile;
  let qualityMode = isMobile ? 'low' : 'balanced';
  let userPinnedQuality = false;
  let interactor = null;
  let hud = null;
  let latestAtmo = atmosphere.update(0.016, hour, 0, 0);
  const waterExtraHideList = [
    floraSystem.grassMesh,
    floraSystem.detailDecorGroup,
    weatherSystem.group,
    sunbeamsSystem.group,
  ];

  tiltShiftPass.uniforms.uDofStrength.value = dofEnabled ? 1.0 : 0.0;

  function setQuality(mode, isManual = false) {
    if (isManual) userPinnedQuality = true;
    qualityMode = mode === 'high' ? 'high' : mode === 'low' ? 'low' : 'balanced';
    const isHigh = qualityMode === 'high';
    const isLow = qualityMode === 'low';
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio, isHigh ? 1.5 : isLow ? 1.0 : 1.25);
    const halfW = Math.max(2, Math.floor(w * 0.5));
    const halfH = Math.max(2, Math.floor(h * 0.5));
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h);
    composer.setSize(w, h);
    gtaoPass.enabled = isHigh;
    if (isHigh) {
      gtaoPass.setSize(halfW, halfH);
      gtaoPass.updateGtaoMaterial({ samples: 8 });
      gtaoPass.updatePdMaterial({ samples: 8 });
    }
    bloomPass.enabled = !isLow;
    if (!isLow) bloomPass.setSize(halfW, halfH);
    waterSystem.setQuality(qualityMode);
    waterSystem.resize(w, h, dpr);
    cloudsSystem.setQuality(qualityMode);
    tiltShiftPass.uniforms.uResolution.value.set(Math.max(2, Math.floor(w * dpr)), Math.max(2, Math.floor(h * dpr)));
    if (hud && hud.syncQualityDisplay) hud.syncQualityDisplay(qualityMode);
    return qualityMode;
  }
  let lastSeasonKey = '';
  let camAnim = null;
  let frameCount = 0;
  let lastShadowHour = -99;
  let isPaused = false;
  let isContextLost = false;
  let rafId = null;

  // Rolling FPS monitor for automatic quality adaptation
  let fpsWindowFrames = 0;
  let fpsWindowStart = performance.now();
  let lowFpsStreak = 0;
  let highFpsStreak = 0;
  let highHintShown = false;

  controls.autoRotate = false;
  controls.autoRotateSpeed = 0.35;

  controls.addEventListener('start', () => {
    camAnim = null;
    if (controls.autoRotate) {
      controls.autoRotate = false;
      const dBtn = hudRoot.querySelector('#btn-drift');
      if (dBtn) dBtn.classList.remove('active');
    }
  });

  hud = createControlsHUD({
    root: hudRoot,
    initialState: { hour, seasonProgress, isPlaying: isPlayingTime, qualityMode, dofEnabled },
    onTimeChange(nextHour) {
      hour = nextHour;
      cabinSystem.clearManualLightOverride();
      hud.updateTimeDisplay(hour, isPlayingTime, seasonProgress);
    },
    onTimePlayToggle() {
      isPlayingTime = !isPlayingTime;
      if (isPlayingTime) cabinSystem.clearManualLightOverride();
      hud.updateTimeDisplay(hour, isPlayingTime, seasonProgress);
      return isPlayingTime;
    },
    onSeasonChange(season) {
      atmosphere.setSeason(season);
      const names = { spring: '春 · 落樱生息', summer: '夏 · 浓翠萤火', autumn: '秋 · 红枫流波', winter: '冬 · 瑞雪冰瀑' };
      hud.showToast(`季节已切换：${names[season]}`);
    },
    onSeasonProgressChange(nextProgress, immediate = false) {
      seasonProgress = ((nextProgress % 4) + 4) % 4;
      atmosphere.setSeasonProgress(seasonProgress, immediate);
    },
    onWeatherChange(weather) {
      weatherSystem.setWeather(weather);
      const names = { clear: '晴朗通透', rain: '细雨/飘雪', storm: '雷雨/暴雪', mist: '空谷薄雾' };
      hud.showToast(`天气已切换：${names[weather]}`);
    },
    onCameraPreset(key) {
      const preset = CAMERA_PRESETS[key];
      if (!preset) return;
      camAnim = {
        pos: preset.pos.clone(),
        target: preset.target.clone(),
      };
    },
    onWindSwirl() {
      weatherSystem.triggerWindSwirl();
      soundscape.playSwirl();
    },
    onWindBrushToggle() {
      if (!interactor) return false;
      const next = !interactor.isWindBrushMode();
      interactor.setWindBrushMode(next);
      return next;
    },
    onAutoDriftToggle() {
      controls.autoRotate = !controls.autoRotate;
      return controls.autoRotate;
    },
    onRoomModeToggle() {
      roomMode = roomMode === 'studio' ? 'gallery' : 'studio';
      studioRoom.setRoomMode(roomMode);
      atmosphere.setRoomMode(roomMode);
      return roomMode;
    },
    onGlassToggle() {
      return terrariumTank.setGlassVisible(!terrariumTank.isGlassVisible());
    },
    onDofToggle() {
      dofEnabled = !dofEnabled;
      tiltShiftPass.uniforms.uDofStrength.value = dofEnabled ? 1.0 : 0.0;
      return dofEnabled;
    },
    onQualityToggle() {
      const next = qualityMode === 'balanced' ? 'high' : qualityMode === 'high' ? 'low' : 'balanced';
      return setQuality(next, true);
    },
    onSoundToggle() {
      return soundscape.setEnabled(!soundscape.isEnabled());
    },
  });

  window.__TERRARIUM__ = {
    setSeason: (s) => atmosphere.setSeason(s),
    setSeasonProgress: (p) => {
      seasonProgress = ((p % 4) + 4) % 4;
      atmosphere.setSeasonProgress(seasonProgress, true);
      hud.updateTimeDisplay(hour, isPlayingTime, seasonProgress);
    },
    setHour: (h) => {
      hour = h;
      hud.updateTimeDisplay(hour, isPlayingTime, seasonProgress);
    },
    setWeather: (w) => weatherSystem.setWeather(w),
    setPreset: (k) => {
      const preset = CAMERA_PRESETS[k];
      if (preset) {
        camera.position.copy(preset.pos);
        controls.target.copy(preset.target);
        controls.update();
      }
    },
    feedFish: (x = 0.95, z = 1.85) => faunaSystem.feedFishAt(x, z, 5),
    setQuality,
    getRenderStats: () => {
      const prevAuto = renderer.info.autoReset;
      renderer.info.autoReset = false;
      renderer.info.reset();
      waterSystem.renderWaterPasses(
        renderer,
        scene,
        camera,
        terrariumTank.glassGroup,
        cloudsSystem.group,
        waterExtraHideList
      );
      composer.render();
      const stats = {
        qualityMode,
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
        dpr: renderer.getPixelRatio(),
      };
      renderer.info.autoReset = prevAuto;
      return stats;
    },
  };

  setQuality(qualityMode);

  interactor = createInteractor({
    domElement: renderer.domElement,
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
    getAtmosphereState: () => latestAtmo,
    onFeedback: (msg) => hud.showToast(msg),
  });

  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const halfW = Math.max(2, Math.floor(w * 0.5));
    const halfH = Math.max(2, Math.floor(h * 0.5));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
    if (qualityMode === 'high') gtaoPass.setSize(halfW, halfH);
    if (qualityMode !== 'low') bloomPass.setSize(halfW, halfH);
    waterSystem.resize(w, h, renderer.getPixelRatio());
    const dpr = renderer.getPixelRatio();
    tiltShiftPass.uniforms.uResolution.value.set(Math.max(2, Math.floor(w * dpr)), Math.max(2, Math.floor(h * dpr)));
    fpsWindowFrames = 0;
    fpsWindowStart = performance.now();
  });

  // Pause rendering & Web Audio cleanly when tab is hidden; resume without dt spike
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      isPaused = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      soundscape.setPaused(true);
    } else {
      isPaused = false;
      clock.getDelta();
      fpsWindowFrames = 0;
      fpsWindowStart = performance.now();
      soundscape.setPaused(false);
      if (!isContextLost && rafId === null) {
        rafId = requestAnimationFrame(animate);
      }
    }
  });

  // Graceful WebGL context loss & automatic restoration
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    isContextLost = true;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    hud.showToast('图形上下文暂时中断，正在尝试恢复…');
  });

  canvas.addEventListener('webglcontextrestored', () => {
    isContextLost = false;
    setQuality(qualityMode);
    renderer.shadowMap.needsUpdate = true;
    clock.getDelta();
    hud.showToast('图形上下文已恢复');
    if (!isPaused && rafId === null) {
      rafId = requestAnimationFrame(animate);
    }
  });

  // Fade out loading overlay cleanly
  if (loadingOverlay) {
    loadingOverlay.classList.add('hidden');
  }

  const clock = new THREE.Clock();

  function animate() {
    if (isPaused || isContextLost) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());

    // Lightweight rolling FPS monitor for adaptive quality
    fpsWindowFrames++;
    const nowMs = performance.now();
    const spanMs = nowMs - fpsWindowStart;
    if (spanMs >= 1600) {
      const avgFps = (fpsWindowFrames * 1000) / spanMs;
      fpsWindowFrames = 0;
      fpsWindowStart = nowMs;

      if (!userPinnedQuality) {
        if (avgFps < 34) {
          lowFpsStreak++;
          highFpsStreak = 0;
          if (lowFpsStreak >= 2 && qualityMode !== 'low') {
            const nextTier = qualityMode === 'high' ? 'balanced' : 'low';
            setQuality(nextTier, false);
            lowFpsStreak = 0;
            hud.showToast(
              nextTier === 'low'
                ? '帧率偏低，已自动切换至「画质 · 节能」'
                : '帧率偏低，已自动切换至「画质 · 流畅」'
            );
          }
        } else if (avgFps >= 56 && qualityMode === 'balanced' && !isMobile && !highHintShown) {
          highFpsStreak++;
          lowFpsStreak = 0;
          if (highFpsStreak >= 3) {
            highHintShown = true;
            hud.showToast('运行流畅，可在工具栏切换「画质 · 高清」');
          }
        } else {
          lowFpsStreak = 0;
        }
      }
    }

    if (isPlayingTime) {
      const dHour = dt * 0.9;
      hour = (hour + dHour) % 24;
      seasonProgress = (seasonProgress + (dHour / 24.0) * 0.35) % 4;
      atmosphere.setSeasonProgress(seasonProgress, true);
    }

    const weatherState = weatherSystem.update(dt, {
      weights: latestAtmo.weights,
      snowAmount: latestAtmo.snowAmount,
      nightWeight: latestAtmo.nightWeight,
    });

    latestAtmo = atmosphere.update(dt, hour, weatherState.weatherDim, weatherState.lightningFlash);
    if (isPlayingTime || Math.abs(seasonProgress - latestAtmo.seasonProgress) > 0.0005) {
      seasonProgress = latestAtmo.seasonProgress;
      hud.updateTimeDisplay(hour, isPlayingTime, seasonProgress);
    } else {
      seasonProgress = latestAtmo.seasonProgress;
    }

    const seasonSignature = `${latestAtmo.weights.spring.toFixed(2)}_${latestAtmo.weights.summer.toFixed(2)}_${latestAtmo.weights.autumn.toFixed(2)}_${latestAtmo.weights.winter.toFixed(2)}_${latestAtmo.snowAmount.toFixed(2)}`;
    const seasonChanged = seasonSignature !== lastSeasonKey;
    if (seasonChanged) {
      terrainSystem.updateSeason(latestAtmo.weights, latestAtmo.snowAmount);
      lastSeasonKey = seasonSignature;
    }

    terrainSystem.update(dt, {
      dayFactor: latestAtmo.dayFactor,
      freezeAmount: latestAtmo.freezeAmount,
      sunColor: latestAtmo.sunColor,
    });

    scene.environmentIntensity = 0.14 + latestAtmo.dayFactor * 0.46;

    studioRoom.updateAtmosphere({
      hour: latestAtmo.hour,
      sunElevation: latestAtmo.sunElevation,
      duskGlow: latestAtmo.duskGlow,
      stormDim: weatherState.weatherDim,
      cabinLightsOn: cabinSystem.isLightsOn(),
    });

    terrariumTank.updateRim(latestAtmo.nightWeight);
    terrariumTank.updateWeather(dt, {
      ...weatherState,
      freezeAmount: latestAtmo.freezeAmount,
      dayFactor: latestAtmo.dayFactor,
      sunColor: latestAtmo.sunColor,
      sunDir: latestAtmo.sunDir,
    });

    waterSystem.update(dt, {
      freezeAmount: latestAtmo.freezeAmount,
      dayFactor: latestAtmo.dayFactor,
      skyColor: latestAtmo.skyColor,
      sunDir: latestAtmo.sunDir,
      sunColor: latestAtmo.sunColor,
      moonDir: latestAtmo.moonDir,
    });

    cloudsSystem.update(dt, {
      hour: latestAtmo.hour,
      dayFactor: latestAtmo.dayFactor,
      isRaining: weatherState.isRaining,
      isStorm: weatherState.isStorm,
      lightningFlash: weatherState.lightningFlash,
      sunDir: latestAtmo.sunDir,
      sunColor: latestAtmo.sunColor,
    });

    celestialSystem.update(dt, {
      hour: latestAtmo.hour,
      dayFactor: latestAtmo.dayFactor,
      nightWeight: latestAtmo.nightWeight,
      weatherDim: weatherState.weatherDim,
    });

    sunbeamsSystem.update(dt, {
      hour: latestAtmo.hour,
      dayFactor: latestAtmo.dayFactor,
      weatherDim: weatherState.weatherDim,
      sunDir: latestAtmo.sunDir,
    });

    cabinSystem.update(dt, {
      nightWeight: latestAtmo.nightWeight,
      snowAmount: latestAtmo.snowAmount,
      freezeAmount: latestAtmo.freezeAmount,
      windStrength: weatherState.windStrength,
      waterSystem,
    });

    floraSystem.update(dt, {
      weights: latestAtmo.weights,
      snowAmount: latestAtmo.snowAmount,
      nightWeight: latestAtmo.nightWeight,
      windStrength: weatherState.windStrength,
      sunDir: latestAtmo.sunDir,
    });

    faunaSystem.update(dt, {
      weights: latestAtmo.weights,
      nightWeight: latestAtmo.nightWeight,
      freezeAmount: latestAtmo.freezeAmount,
      waterSystem,
    });

    soundscape.update(dt, {
      nightWeight: latestAtmo.nightWeight,
      weights: latestAtmo.weights,
      isRaining: weatherState.isRaining,
      isStorm: weatherState.isStorm,
      freezeAmount: latestAtmo.freezeAmount,
      cabinLightsOn: cabinSystem.isLightsOn(),
      cameraPos: camera.position,
      glassVisible: terrariumTank.isGlassVisible(),
    });

    if (camAnim) {
      const alpha = Math.min(1, dt * 4.5);
      camera.position.lerp(camAnim.pos, alpha);
      controls.target.lerp(camAnim.target, alpha);
      if (camera.position.distanceTo(camAnim.pos) < 0.02) {
        camAnim = null;
      }
    }

    controls.update();
    if (
      frameCount === 0 ||
      Math.abs(hour - lastShadowHour) > 0.02 ||
      seasonChanged ||
      (frameCount % 4 === 0)
    ) {
      renderer.shadowMap.needsUpdate = true;
      lastShadowHour = hour;
    }
    frameCount++;
    waterSystem.renderWaterPasses(
      renderer,
      scene,
      camera,
      terrariumTank.glassGroup,
      cloudsSystem.group,
      waterExtraHideList
    );
    composer.render();
  }

  rafId = requestAnimationFrame(animate);
}

init();
