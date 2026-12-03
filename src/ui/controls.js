import { formatHour } from '../scene/atmosphere.js';

const ICON_SOUND_OFF = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;
const ICON_SOUND_ON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
const ICON_CAMERA = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;
const ICON_EYE = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
const ICON_PLAY = `<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
const ICON_PAUSE = `<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`;
const ICON_WEATHER = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`;
const ICON_SLIDERS = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>`;

const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const SEASON_COLORS = [
  [240, 178, 198], // 春
  [110, 192, 110], // 夏
  [232, 140, 66],  // 秋
  [156, 208, 242], // 冬
];

function lerpSeasonColor(progress) {
  const p = ((progress % 4) + 4) % 4;
  const i0 = Math.floor(p) % 4;
  const i1 = (i0 + 1) % 4;
  const t = p - Math.floor(p);
  const c0 = SEASON_COLORS[i0];
  const c1 = SEASON_COLORS[i1];
  const r = Math.round(c0[0] + (c1[0] - c0[0]) * t);
  const g = Math.round(c0[1] + (c1[1] - c0[1]) * t);
  const b = Math.round(c0[2] + (c1[2] - c0[2]) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

export function createControlsHUD({
  root,
  initialState,
  onBiomeChange,
  onTimeChange,
  onTimePlayToggle,
  onSeasonChange,
  onSeasonProgressChange,
  onWeatherChange,
  onCameraPreset,
  onWindSwirl,
  onWindBrushToggle,
  onAutoDriftToggle,
  onRoomModeToggle,
  onGlassToggle,
  onDofToggle,
  onQualityToggle,
  onSoundToggle,
}) {
  const initBiome = initialState.biome || 'valley';
  root.innerHTML = `
    <div class="bare-title">微界</div>

    <div class="biome-switcher" id="biome-switcher" role="tablist" aria-label="生态箱切换">
      <button class="biome-btn ${initBiome === 'valley' ? 'active' : ''}" data-biome="valley">山谷</button>
      <button class="biome-btn ${initBiome === 'ocean' ? 'active' : ''}" data-biome="ocean">海洋</button>
      <button class="biome-btn ${initBiome === 'desert' ? 'active' : ''}" data-biome="desert">沙漠</button>
      <button class="biome-btn ${initBiome === 'galaxy' ? 'active' : ''}" data-biome="galaxy">银河</button>
    </div>

    <div class="top-capsule">
      <button class="cap-icon-btn" id="btn-sound" title="自然声景开关">${ICON_SOUND_OFF}</button>
      <span class="cap-sep"></span>
      <button class="cap-icon-btn" id="btn-cam-menu" title="切换机位视角">${ICON_CAMERA}</button>
      <span class="cap-sep"></span>
      <button class="cap-icon-btn" id="btn-zen" title="纯享模式 (快捷键 H)">${ICON_EYE}</button>
    </div>

    <div class="float-popover cam-popover" id="cam-popover">
      <button class="pop-item active" data-cam="overview">全景 · 书桌生态</button>
      <button class="pop-item" data-cam="waterfall">特写 · 群峰飞瀑</button>
      <button class="pop-item" data-cam="cabin">特写 · 林间小屋</button>
      <button class="pop-item" data-cam="swamp">特写 · 幽静沼泽</button>
    </div>

    <div class="toast-pill" id="toast-pill"></div>

    <div class="float-popover weather-popover" id="weather-popover">
      <button class="pop-item active" data-weather="clear" id="btn-clear">晴朗</button>
      <button class="pop-item" data-weather="rain" id="btn-rain">细雨</button>
      <button class="pop-item" data-weather="storm" id="btn-storm">雷雨</button>
      <button class="pop-item" data-weather="special" id="btn-special">太阳雨</button>
    </div>

    <div class="float-popover tools-popover" id="tools-popover">
      <div class="pop-section">
        <button class="pop-action" id="btn-swirl">༄ 轻晃微风</button>
        <button class="pop-action" id="btn-wind-brush">༄ 划风笔刷</button>
        <button class="pop-action" id="btn-drift">↻ 展陈缓游</button>
        <button class="pop-action active" id="btn-glass">玻璃壁</button>
        <button class="pop-action ${initialState.dofEnabled === false ? '' : 'active'}" id="btn-dof">微距景深</button>
        <button class="pop-action ${initialState.qualityMode === 'high' ? 'active' : ''}" id="btn-quality">${
          initialState.qualityMode === 'high' ? '画质 · 高清' : initialState.qualityMode === 'low' ? '画质 · 节能' : '画质 · 流畅'
        }</button>
      </div>
      <div class="pop-hint" id="tools-hint">
        外环轮回四季 · 内环调节昼夜 · 点击果树摇落果实 · 双击湖面撒鱼食
      </div>
    </div>

    <div class="mini-dock">
      <button class="cap-icon-btn" id="btn-weather-menu" title="天气设置">${ICON_WEATHER}</button>
      <span class="cap-sep"></span>
      <button class="cap-icon-btn" id="btn-tools-menu" title="环境与画质工具">${ICON_SLIDERS}</button>
    </div>

    <div class="cycle-dial" id="cycle-dial" title="拖动外环轮回四季 · 拖动内环调节昼夜">
      <svg class="cycle-svg" viewBox="0 0 124 124" aria-hidden="true">
        <defs>
          <linearGradient id="diurnal-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f2c47d" stop-opacity="0.72" />
            <stop offset="48%" stop-color="#6ca0d2" stop-opacity="0.48" />
            <stop offset="100%" stop-color="#2b3f70" stop-opacity="0.72" />
          </linearGradient>
        </defs>

        <!-- Outer 4-Season Cyclic Track -->
        <circle cx="62" cy="62" r="49" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="3.2" />
        <path d="M 75.5 14.9 A 49 49 0 0 1 109.1 48.5" fill="none" stroke="rgba(240,178,198,0.42)" stroke-width="2.4" stroke-linecap="round" />
        <path d="M 109.1 75.5 A 49 49 0 0 1 75.5 109.1" fill="none" stroke="rgba(110,192,110,0.42)" stroke-width="2.4" stroke-linecap="round" />
        <path d="M 48.5 109.1 A 49 49 0 0 1 14.9 75.5" fill="none" stroke="rgba(232,140,66,0.42)" stroke-width="2.4" stroke-linecap="round" />
        <path d="M 14.9 48.5 A 49 49 0 0 1 48.5 14.9" fill="none" stroke="rgba(156,208,242,0.42)" stroke-width="2.4" stroke-linecap="round" />

        <!-- Inner 24h Diurnal Track -->
        <circle cx="62" cy="62" r="31" fill="none" stroke="url(#diurnal-grad)" stroke-width="2.4" />
        <circle cx="62" cy="31" r="1.4" fill="rgba(255,235,190,0.65)" />
        <circle cx="93" cy="62" r="1.3" fill="rgba(232,154,102,0.55)" />
        <circle cx="62" cy="93" r="1.4" fill="rgba(148,182,235,0.65)" />
        <circle cx="31" cy="62" r="1.3" fill="rgba(220,174,132,0.55)" />

        <!-- Orbiting Indicators -->
        <circle id="season-knob" cx="62" cy="13" r="4.6" fill="#f0b2c6" stroke="#101318" stroke-width="1.4" />
        <circle id="time-knob" cx="62" cy="31" r="4.1" fill="#fff1cc" stroke="#101318" stroke-width="1.3" />
      </svg>

      <button class="cycle-season-lbl active" data-season="spring" style="left:62px;top:11px;" title="春 · 落樱">春</button>
      <button class="cycle-season-lbl" data-season="summer" style="left:113px;top:62px;" title="夏 · 浓翠">夏</button>
      <button class="cycle-season-lbl" data-season="autumn" style="left:62px;top:113px;" title="秋 · 红枫">秋</button>
      <button class="cycle-season-lbl" data-season="winter" style="left:11px;top:62px;" title="冬 · 覆雪">冬</button>

      <button class="cycle-center-btn" id="btn-play" title="点击开启 / 暂停昼夜四季轮回">
        <span class="cycle-time-text" id="time-label">10:30</span>
        <span class="cycle-play-icon" id="play-icon">${ICON_PLAY}</span>
      </button>
    </div>

    <button class="zen-restore" id="btn-zen-restore" title="显示界面 (H)">${ICON_EYE}</button>
  `;

  const cycleDial = root.querySelector('#cycle-dial');
  const seasonKnob = root.querySelector('#season-knob');
  const timeKnob = root.querySelector('#time-knob');
  const seasonBtns = Array.from(root.querySelectorAll('.cycle-season-lbl'));
  const timeLabel = root.querySelector('#time-label');
  const playBtn = root.querySelector('#btn-play');
  const playIcon = root.querySelector('#play-icon');
  const biomeBtns = Array.from(root.querySelectorAll('.biome-btn'));
  const clearBtn = root.querySelector('#btn-clear');
  const rainBtn = root.querySelector('#btn-rain');
  const stormBtn = root.querySelector('#btn-storm');
  const specialBtn = root.querySelector('#btn-special');
  const toolsHintEl = root.querySelector('#tools-hint');
  const soundBtn = root.querySelector('#btn-sound');
  const camMenuBtn = root.querySelector('#btn-cam-menu');
  const camPopover = root.querySelector('#cam-popover');
  const weatherMenuBtn = root.querySelector('#btn-weather-menu');
  const weatherPopover = root.querySelector('#weather-popover');
  const toolsMenuBtn = root.querySelector('#btn-tools-menu');
  const toolsPopover = root.querySelector('#tools-popover');
  const zenBtn = root.querySelector('#btn-zen');
  const zenRestoreBtn = root.querySelector('#btn-zen-restore');
  const swirlBtn = root.querySelector('#btn-swirl');
  const windBrushBtn = root.querySelector('#btn-wind-brush');
  const driftBtn = root.querySelector('#btn-drift');
  const glassBtn = root.querySelector('#btn-glass');
  const dofBtn = root.querySelector('#btn-dof');
  const qualityBtn = root.querySelector('#btn-quality');
  const toastPill = root.querySelector('#toast-pill');

  let currentHour = initialState.hour ?? 10.5;
  let currentSeasonProgress = initialState.seasonProgress ?? 0.0;
  let lastWinterWeatherState = false;
  let dialMode = initialState.biome === 'galaxy' ? 'cosmic' : 'earth';

  const EARTH_DIAL_LABELS = [
    { text: '春', title: '春 · 落樱' },
    { text: '夏', title: '夏 · 浓翠' },
    { text: '秋', title: '秋 · 红枫' },
    { text: '冬', title: '冬 · 覆雪' },
  ];
  const COSMIC_DIAL_LABELS = [
    { text: '奇', title: '奇 · 宇宙奇点 (0亿年)' },
    { text: '炽', title: '炽 · 星云混沌 (4亿年)' },
    { text: '星', title: '星 · 银河成型 (46亿年)' },
    { text: '今', title: '今 · 此刻太阳系 (138亿年)' },
  ];

  function formatCosmicAge(progress) {
    const p = ((progress % 4) + 4) % 4;
    let gy = 0;
    if (p <= 1.0) {
      gy = p * 4.0;
    } else if (p <= 2.0) {
      gy = 4.0 + (p - 1.0) * 42.0;
    } else if (p <= 3.0) {
      gy = 46.0 + (p - 2.0) * 92.0;
    } else {
      gy = 138.0 * (1.0 - (p - 3.0));
    }
    return gy < 1 ? `${(gy * 10).toFixed(0)}千万年` : `${Math.round(gy)}亿年`;
  }

  let toastTimer = null;
  function showToast(msg) {
    toastPill.textContent = msg;
    toastPill.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastPill.classList.remove('visible');
    }, 2200);
  }

  function closeAllPopovers(except = null) {
    [
      [camPopover, camMenuBtn],
      [weatherPopover, weatherMenuBtn],
      [toolsPopover, toolsMenuBtn],
    ].forEach(([pop, btn]) => {
      if (pop !== except) {
        pop.classList.remove('open');
        btn.classList.remove('active');
      }
    });
  }

  function togglePopover(pop, btn) {
    closeAllPopovers(pop);
    const open = pop.classList.toggle('open');
    btn.classList.toggle('active', open);
  }

  let activeWeatherLabels = {
    clear: '晴朗',
    rain: '细雨',
    storm: '雷雨',
    special: '太阳雨',
    winterRain: '飘雪',
    winterStorm: '暴雪',
    winterSpecial: '晴雪日晕',
  };

  function syncWeatherSeasonLabels(seasonProgress, force = false) {
    const p = ((seasonProgress % 4) + 4) % 4;
    const isWinter = p > 2.45 && p < 3.55;
    if (force || isWinter !== lastWinterWeatherState) {
      lastWinterWeatherState = isWinter;
      clearBtn.textContent = activeWeatherLabels.clear;
      rainBtn.textContent = isWinter && activeWeatherLabels.winterRain ? activeWeatherLabels.winterRain : activeWeatherLabels.rain;
      stormBtn.textContent = isWinter && activeWeatherLabels.winterStorm ? activeWeatherLabels.winterStorm : activeWeatherLabels.storm;
      specialBtn.textContent = isWinter && activeWeatherLabels.winterSpecial ? activeWeatherLabels.winterSpecial : activeWeatherLabels.special;
    }
  }

  function setWorldMeta({ biomeId, cameraPresets, weatherLabels, toolsHint, swirlLabel, brushLabel, dialMode: nextDialMode }) {
    dialMode = nextDialMode || (biomeId === 'galaxy' ? 'cosmic' : 'earth');
    const lblSet = dialMode === 'cosmic' ? COSMIC_DIAL_LABELS : EARTH_DIAL_LABELS;
    seasonBtns.forEach((btn, idx) => {
      if (lblSet[idx]) {
        btn.textContent = lblSet[idx].text;
        btn.title = lblSet[idx].title;
      }
    });
    cycleDial.title =
      dialMode === 'cosmic'
        ? '拖动外环演化宇宙纪元（奇点→当下138亿年）· 点击中心播放演化史'
        : '拖动外环轮回四季 · 拖动内环调节昼夜';
    timeKnob.style.display = dialMode === 'cosmic' ? 'none' : '';

    if (biomeId) {
      biomeBtns.forEach((b) => b.classList.toggle('active', b.dataset.biome === biomeId));
    }
    if (cameraPresets && cameraPresets.length) {
      camPopover.innerHTML = cameraPresets
        .map((p, i) => `<button class="pop-item ${i === 0 ? 'active' : ''}" data-cam="${p.key}">${p.label}</button>`)
        .join('');
    }
    if (weatherLabels) {
      activeWeatherLabels = { ...activeWeatherLabels, ...weatherLabels };
      syncWeatherSeasonLabels(currentSeasonProgress, true);
      weatherPopover.querySelectorAll('.pop-item').forEach((b) => {
        b.classList.toggle('active', b.dataset.weather === 'clear');
      });
    }
    if (toolsHint && toolsHintEl) toolsHintEl.textContent = toolsHint;
    if (swirlLabel) swirlBtn.textContent = swirlLabel;
    if (brushLabel) windBrushBtn.textContent = brushLabel;
    windBrushBtn.classList.remove('active');
    updateTimeDisplay(currentHour, playBtn.classList.contains('playing'), currentSeasonProgress);
  }

  function updateTimeDisplay(hour, isPlaying, seasonProgress = currentSeasonProgress) {
    currentHour = ((hour % 24) + 24) % 24;
    currentSeasonProgress = ((seasonProgress % 4) + 4) % 4;

    timeLabel.textContent = dialMode === 'cosmic' ? formatCosmicAge(currentSeasonProgress) : formatHour(currentHour);
    playIcon.innerHTML = isPlaying ? ICON_PAUSE : ICON_PLAY;
    playBtn.classList.toggle('playing', isPlaying);

    // Position orbiting Time bead on inner ring (r=31, 12:00 at top -90deg, clockwise)
    const tAng = ((currentHour - 12.0) / 24.0) * Math.PI * 2 - Math.PI / 2;
    timeKnob.setAttribute('cx', (62 + Math.cos(tAng) * 31).toFixed(2));
    timeKnob.setAttribute('cy', (62 + Math.sin(tAng) * 31).toFixed(2));
    const isDay = currentHour >= 6.0 && currentHour <= 18.5;
    timeKnob.setAttribute('fill', isDay ? '#ffe7a6' : '#9cc0f2');

    // Position orbiting Season/Cosmic bead on outer ring (r=49, top -90deg, clockwise)
    const sAng = (currentSeasonProgress / 4.0) * Math.PI * 2 - Math.PI / 2;
    seasonKnob.setAttribute('cx', (62 + Math.cos(sAng) * 49).toFixed(2));
    seasonKnob.setAttribute('cy', (62 + Math.sin(sAng) * 49).toFixed(2));
    seasonKnob.setAttribute('fill', dialMode === 'cosmic' ? '#92c8ff' : lerpSeasonColor(currentSeasonProgress));

    const nearestIdx = Math.round(currentSeasonProgress) % 4;
    seasonBtns.forEach((btn, idx) => btn.classList.toggle('active', idx === nearestIdx));
    syncWeatherSeasonLabels(currentSeasonProgress);
  }

  // Interactive radial drag on Concentric Cycle Dial
  let dragTarget = null;
  let dragMoved = false;
  let prevAngle = 0;

  function getDialCoords(e) {
    const rect = cycleDial.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width * 0.5);
    const dy = e.clientY - (rect.top + rect.height * 0.5);
    const rad = Math.hypot(dx, dy);
    // Clockwise from 12 o'clock (-PI/2) in [0, 2*PI)
    const cwAngle = ((Math.atan2(dy, dx) + Math.PI / 2) + Math.PI * 2) % (Math.PI * 2);
    return { rad, cwAngle };
  }

  cycleDial.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    if (e.target.closest('.cycle-center-btn') || e.target.closest('.cycle-season-lbl')) return;

    const { rad, cwAngle } = getDialCoords(e);
    if (rad < 20) return;

    dragMoved = false;
    prevAngle = cwAngle;
    dragTarget = dialMode === 'cosmic' || rad > 38 ? 'season' : 'time';
    cycleDial.setPointerCapture(e.pointerId);

    if (dragTarget === 'season') {
      const p = (cwAngle / (Math.PI * 2)) * 4;
      if (onSeasonProgressChange) onSeasonProgressChange(p, true);
      updateTimeDisplay(currentHour, playBtn.classList.contains('playing'), p);
    } else if (dragTarget === 'time') {
      const nextH = ((cwAngle / (Math.PI * 2)) * 24 + 12) % 24;
      onTimeChange(nextH);
      updateTimeDisplay(nextH, playBtn.classList.contains('playing'), currentSeasonProgress);
    }
  });

  cycleDial.addEventListener('pointermove', (e) => {
    if (!dragTarget) return;
    e.stopPropagation();
    dragMoved = true;
    const { cwAngle } = getDialCoords(e);

    let dAng = cwAngle - prevAngle;
    if (dAng > Math.PI) dAng -= Math.PI * 2;
    if (dAng < -Math.PI) dAng += Math.PI * 2;
    prevAngle = cwAngle;

    if (dragTarget === 'season') {
      const p = (cwAngle / (Math.PI * 2)) * 4;
      if (onSeasonProgressChange) onSeasonProgressChange(p, true);
      updateTimeDisplay(currentHour, playBtn.classList.contains('playing'), p);
    } else if (dragTarget === 'time') {
      const dHours = (dAng / (Math.PI * 2)) * 24;
      const nextH = (((currentHour + dHours) % 24) + 24) % 24;
      const nextSeason = (((currentSeasonProgress + (dHours / 24) * 0.25) % 4) + 4) % 4;
      onTimeChange(nextH);
      if (onSeasonProgressChange) onSeasonProgressChange(nextSeason, true);
      updateTimeDisplay(nextH, playBtn.classList.contains('playing'), nextSeason);
    }
  });

  function endDialDrag(e) {
    if (!dragTarget) return;
    if (cycleDial.hasPointerCapture(e.pointerId)) {
      cycleDial.releasePointerCapture(e.pointerId);
    }
    dragTarget = null;
    dragMoved = false;
  }

  cycleDial.addEventListener('pointerup', endDialDrag);
  cycleDial.addEventListener('pointercancel', endDialDrag);

  seasonBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const season = btn.dataset.season;
      const idx = SEASONS.indexOf(season);
      onSeasonChange(season);
      updateTimeDisplay(currentHour, playBtn.classList.contains('playing'), idx);
    });
  });

  playBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const playing = onTimePlayToggle();
    updateTimeDisplay(currentHour, playing, currentSeasonProgress);
    if (dialMode === 'cosmic') {
      showToast(playing ? '开启宇宙演化史：奇点大爆炸 → 当下 138 亿年' : '已暂停宇宙演化');
    } else {
      showToast(playing ? '开启昼夜与四季自动轮回' : '已暂停轮回');
    }
  });

  weatherPopover.querySelectorAll('.pop-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      weatherPopover.querySelectorAll('.pop-item').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      onWeatherChange(btn.dataset.weather);
      closeAllPopovers();
    });
  });

  biomeBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const targetBiome = btn.dataset.biome;
      if (btn.classList.contains('active')) return;
      closeAllPopovers();
      if (onBiomeChange) onBiomeChange(targetBiome);
    });
  });

  camPopover.addEventListener('click', (e) => {
    const btn = e.target.closest('.pop-item');
    if (!btn) return;
    camPopover.querySelectorAll('.pop-item').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    onCameraPreset(btn.dataset.cam);
    closeAllPopovers();
  });

  camMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePopover(camPopover, camMenuBtn);
  });

  weatherMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePopover(weatherPopover, weatherMenuBtn);
  });

  toolsMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePopover(toolsPopover, toolsMenuBtn);
  });

  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.float-popover') && !e.target.closest('.cap-icon-btn')) {
      closeAllPopovers();
    }
  });

  swirlBtn.addEventListener('click', () => {
    onWindSwirl();
    showToast('微风轻晃生态箱');
  });

  windBrushBtn.addEventListener('click', () => {
    if (!onWindBrushToggle) return;
    const active = onWindBrushToggle();
    windBrushBtn.classList.toggle('active', active);
    showToast(active ? '划风笔刷已开启：直接拖动即可拂风起浪' : '已切回视角旋转模式');
  });

  driftBtn.addEventListener('click', () => {
    const active = onAutoDriftToggle();
    driftBtn.classList.toggle('active', active);
    showToast(active ? '开启展陈慢速环游' : '已暂停展陈环游');
  });

  glassBtn.addEventListener('click', () => {
    const visible = onGlassToggle();
    glassBtn.classList.toggle('active', visible);
  });

  dofBtn.addEventListener('click', () => {
    const active = onDofToggle();
    dofBtn.classList.toggle('active', active);
  });

  function syncQualityDisplay(mode) {
    const isHigh = mode === 'high';
    const isLow = mode === 'low';
    qualityBtn.classList.toggle('active', isHigh);
    qualityBtn.textContent = isHigh ? '画质 · 高清' : isLow ? '画质 · 节能' : '画质 · 流畅';
  }

  qualityBtn.addEventListener('click', () => {
    if (!onQualityToggle) return;
    const mode = onQualityToggle();
    syncQualityDisplay(mode);
    const msg =
      mode === 'high'
        ? '已切换：高清光学渲染'
        : mode === 'low'
        ? '已切换：极致节能模式'
        : '已切换：流畅均衡模式';
    showToast(msg);
  });

  soundBtn.addEventListener('click', () => {
    const on = onSoundToggle();
    soundBtn.classList.toggle('active', on);
    soundBtn.innerHTML = on ? ICON_SOUND_ON : ICON_SOUND_OFF;
    showToast(on ? '自然声景已开启' : '声景已静音');
  });

  function toggleZenMode() {
    const hidden = root.classList.toggle('zen-hidden');
    if (hidden) closeAllPopovers();
  }

  zenBtn.addEventListener('click', toggleZenMode);
  zenRestoreBtn.addEventListener('click', toggleZenMode);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'h' || e.key === 'H') {
      toggleZenMode();
    }
  });

  updateTimeDisplay(currentHour, initialState.isPlaying, currentSeasonProgress);

  return {
    updateTimeDisplay,
    syncQualityDisplay,
    setWorldMeta,
    showToast,
  };
}
