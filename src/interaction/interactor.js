import * as THREE from 'three';
import { getBiomeWeights, WATER_LEVEL } from '../scene/terrain.js';

export function createInteractor({
  domElement,
  camera,
  controls = null,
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
}) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downX = 0;
  let downY = 0;
  let windBrushMode = false;
  let isBrushingDrag = false;
  let lastBrushPoint = null;
  let lastHoverMs = 0;
  let lastWaterBrushMs = 0;
  let lastTouchLakeMs = 0;

  function setPointerNdc(e) {
    const rect = domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
  }

  function runWindBrush(e, strength, allowWaterRipple) {
    setPointerNdc(e);
    const hits = raycaster.intersectObjects(
      [terrainSystem.mesh, waterSystem.streamMesh, waterSystem.swampMesh],
      false
    );
    if (!hits.length) return;

    const hit = hits[0];
    const pt = hit.point;
    let dirX = 0.0;
    let dirZ = 0.0;
    if (lastBrushPoint) {
      dirX = pt.x - lastBrushPoint.x;
      dirZ = pt.z - lastBrushPoint.z;
    }
    if (!lastBrushPoint) {
      lastBrushPoint = pt.clone();
    } else {
      lastBrushPoint.copy(pt);
    }

    floraSystem.applyWindBrush(pt, dirX, dirZ, strength);
    faunaSystem.applyWindBrush(pt, dirX, dirZ, strength);

    const now = performance.now();
    if (allowWaterRipple && now - lastWaterBrushMs >= 120) {
      if (hit.object === waterSystem.streamMesh || hit.object === waterSystem.swampMesh || pt.y < WATER_LEVEL + 0.03) {
        waterSystem.addRipple(pt.x, pt.z, 0.42);
        lastWaterBrushMs = now;
      }
    }
  }

  function onPointerDown(e) {
    downX = e.clientX;
    downY = e.clientY;
    if (e.button === 0 && (windBrushMode || e.shiftKey)) {
      isBrushingDrag = true;
      lastBrushPoint = null;
      if (controls) controls.enabled = false;
      runWindBrush(e, 1.15, true);
    }
  }

  function onPointerMove(e) {
    if (isBrushingDrag && (e.buttons & 1) === 1) {
      runWindBrush(e, 1.15, true);
      return;
    }
    const now = performance.now();
    if (e.buttons === 0 && now - lastHoverMs >= 45) {
      lastHoverMs = now;
      runWindBrush(e, 0.42, false);
    }
  }

  function onPointerCancel() {
    isBrushingDrag = false;
    lastBrushPoint = null;
    if (controls) controls.enabled = true;
  }

  function onPointerUp(e) {
    const wasBrushing = isBrushingDrag;
    isBrushingDrag = false;
    lastBrushPoint = null;
    if (controls) controls.enabled = true;

    if (e.button !== 0 && e.pointerType !== 'touch') return;
    const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
    const tapTolerance = e.pointerType === 'touch' ? 12 : 6;
    if (wasBrushing && dist > tapTolerance) return;
    if (dist > tapTolerance) return;

    setPointerNdc(e);

    const targets = [
      celestialSystem.group,
      cloudsSystem.group,
      waterSystem.icicleGroup,
      waterSystem.waterfallGroup,
      waterSystem.streamMesh,
      waterSystem.swampMesh,
      cabinSystem.chimney,
      cabinSystem.chimneyRim,
      cabinSystem.cabinGroup,
      cabinSystem.bridgeGroup,
      floraSystem.fruitInstanced,
      floraSystem.leafInstanced,
      terrainSystem.mesh,
    ].filter(Boolean);

    const hits = raycaster.intersectObjects(targets, true);
    if (!hits.length) return;

    const hit = hits[0];
    const obj = hit.object;
    const pt = hit.point;
    const atmo = getAtmosphereState();

    // 0. Clicked Miniature Sun or Moon
    if (obj.name === 'CelestialOrb' || isDescendant(obj, celestialSystem.group)) {
      celestialSystem.pulse();
      const isNight = atmo.nightWeight > 0.35;
      if (isNight && celestialSystem.triggerShootingStar) {
        celestialSystem.triggerShootingStar();
        soundscape.playChime();
        onFeedback('星河掠过一道流星，快许个愿吧');
      } else {
        soundscape.playBloom();
        if (waterSystem.boostRainbow) waterSystem.boostRainbow();
        onFeedback('暖阳轻颤，瀑雾间映出一抹微虹');
      }
      return;
    }

    // 1. Clicked Floating Cloud
    if (obj.name === 'TerrariumCloud' || isDescendant(obj, cloudsSystem.group)) {
      cloudsSystem.pulseCloud(obj);
      weatherSystem.triggerCloudShower();
      if (waterSystem.boostRainbow) waterSystem.boostRainbow();
      soundscape.playSwirl();
      onFeedback('轻触云团，飘落一阵山谷微雨');
      return;
    }

    // 2. Clicked Winter Waterfall Icicles
    if (obj.name === 'WaterfallIcicle') {
      if (waterSystem.shatterIcicles()) {
        soundscape.playChime();
        onFeedback('冰凌清脆碎落，水花四溅');
        return;
      }
    }

    // 3. Clicked Waterfall / Rapids
    if (obj.name === 'WaterfallRibbon') {
      const mode = waterSystem.toggleWaterfallFlow();
      if (waterSystem.boostRainbow) waterSystem.boostRainbow();
      const labels = ['细流涓涓', '常态飞瀑', '奔涌急流'];
      soundscape.playPlop();
      onFeedback(`瀑布水流切换：${labels[mode]}`);
      return;
    }

    // 4. Clicked Chimney
    if (obj === cabinSystem.chimney || obj === cabinSystem.chimneyRim || obj.name === 'CabinChimney') {
      cabinSystem.emitSmokeRing();
      soundscape.playSwirl();
      onFeedback('石烟囱噗地吐出一个烟圈');
      return;
    }

    // 5. Clicked Cottage
    if (isDescendant(obj, cabinSystem.cabinGroup)) {
      const isOn = cabinSystem.toggleLights();
      soundscape.playCabinLatch();
      onFeedback(isOn ? '小屋壁炉与暖黄窗灯已点亮' : '小屋灯光已熄灭');
      return;
    }

    // 6. Clicked Lakeside Dock / Yellow Boat
    if (isDescendant(obj, cabinSystem.bridgeGroup)) {
      cabinSystem.rockBoat();
      waterSystem.addRipple(-0.08, 1.82, 1.0);
      faunaSystem.feedFishAt(0.28, 1.78, 4);
      faunaSystem.disturbBirds();
      soundscape.playFeed();
      onFeedback('小船轻晃，岸边撒下鱼食吸引锦鲤游来');
      return;
    }

    // 6.5 Clicked Deciduous Tree Canopy or Orchard Fruit -> shake down bouncing fruits!
    if (obj === floraSystem.fruitInstanced || obj === floraSystem.leafInstanced) {
      const dropped = floraSystem.shakeTreeAt ? floraSystem.shakeTreeAt(pt, waterSystem) : 0;
      faunaSystem.disturbBirds();
      if (dropped > 0) {
        soundscape.playBloom();
        onFeedback(`轻晃果树，${dropped} 颗熟果叮咚落入草丛`);
      } else if (atmo.snowAmount > 0.5) {
        soundscape.playSwirl();
        onFeedback('轻拂冬枝，枝头积雪簌簌飘落');
      } else {
        soundscape.playSwirl();
        onFeedback('轻拂花树，阵阵落樱随风飘散');
      }
      return;
    }

    // 7. Clicked Crystal Alpine Lake (touch double-tap feeds koi just like desktop dblclick)
    if (obj === waterSystem.streamMesh) {
      const now = performance.now();
      if (e.pointerType === 'touch' && now - lastTouchLakeMs < 360) {
        lastTouchLakeMs = 0;
        faunaSystem.feedFishAt(pt.x, pt.z, 5);
        waterSystem.addRipple(pt.x, pt.z, 0.75);
        soundscape.playFeed();
        onFeedback('撒下一把鱼食，锦鲤正聚拢而来');
        return;
      }
      if (e.pointerType === 'touch') lastTouchLakeMs = now;
      waterSystem.addRipple(pt.x, pt.z, 1.25);
      faunaSystem.scatterFish();
      soundscape.playPlop();
      onFeedback('湖面泛起涟漪，惊散了游鱼');
      return;
    }

    // 8. Clicked Swamp Cove
    if (obj === waterSystem.swampMesh) {
      waterSystem.addRipple(pt.x, pt.z, 1.15);
      waterSystem.burstSwampBubbles();
      faunaSystem.disturbFrogs();
      faunaSystem.wakeFireflies();
      soundscape.playPlop();
      onFeedback('沼泽湾咕嘟冒出气泡，唤醒萤火虫与青蛙');
      return;
    }

    // 9. Clicked Terrain
    if (obj === terrainSystem.mesh) {
      const w = getBiomeWeights(pt.x, pt.z);
      if (w.height < WATER_LEVEL + 0.02) {
        waterSystem.addRipple(pt.x, pt.z, 1.0);
        soundscape.playPlop();
        onFeedback('浅滩水面荡起微澜');
        return;
      }
      const isNight = atmo.nightWeight > 0.35;
      const planted = floraSystem.plantAt(pt, isNight);
      if (isNight) {
        faunaSystem.wakeFireflies();
      }
      soundscape.playBloom();
      onFeedback(planted === 'mushroom' ? '夜色中悄然长出一株荧光菇' : '草坡上悄然绽放一朵微缩野花');
    }
  }

  function isDescendant(node, parent) {
    let curr = node;
    while (curr) {
      if (curr === parent) return true;
      curr = curr.parent;
    }
    return false;
  }

  function onDoubleClick(e) {
    setPointerNdc(e);
    const hits = raycaster.intersectObjects([waterSystem.streamMesh], false);
    if (!hits.length) return;
    const pt = hits[0].point;
    faunaSystem.feedFishAt(pt.x, pt.z, 5);
    waterSystem.addRipple(pt.x, pt.z, 0.75);
    soundscape.playFeed();
    onFeedback('撒下一把鱼食，锦鲤正聚拢而来');
  }

  domElement.addEventListener('pointerdown', onPointerDown);
  domElement.addEventListener('pointermove', onPointerMove);
  domElement.addEventListener('pointerup', onPointerUp);
  domElement.addEventListener('pointercancel', onPointerCancel);
  domElement.addEventListener('dblclick', onDoubleClick);

  return {
    setWindBrushMode(next) {
      windBrushMode = Boolean(next);
      if (!windBrushMode && controls) {
        controls.enabled = true;
      }
      domElement.style.cursor = windBrushMode ? 'crosshair' : '';
      return windBrushMode;
    },
    isWindBrushMode: () => windBrushMode,
    dispose() {
      domElement.removeEventListener('pointerdown', onPointerDown);
      domElement.removeEventListener('pointermove', onPointerMove);
      domElement.removeEventListener('pointerup', onPointerUp);
      domElement.removeEventListener('pointercancel', onPointerCancel);
      domElement.removeEventListener('dblclick', onDoubleClick);
    },
  };
}
