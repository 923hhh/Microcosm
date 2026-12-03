export function createSoundscape() {
  let ctx = null;
  let masterGain = null;
  let masterGlassFilter = null;
  let waterGain = null;
  let rainGain = null;
  let windGain = null;
  let hearthGain = null;
  let enabled = false;
  let cricketTimer = 0;

  function initAudio() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0;
    masterGain.connect(ctx.destination);

    masterGlassFilter = ctx.createBiquadFilter();
    masterGlassFilter.type = 'lowpass';
    masterGlassFilter.frequency.value = 14000;
    masterGlassFilter.Q.value = 0.65;
    masterGlassFilter.connect(masterGain);

    // Create 3-second looping filtered pink-ish noise buffer
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      output[i] = (b0 + b1 + b2 + white * 0.12) * 0.45;
    }

    function createLoop(filterType, freq, q) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.value = freq;
      filter.Q.value = q;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(masterGlassFilter);
      src.start();
      return gain;
    }

    waterGain = createLoop('bandpass', 640, 0.7);
    rainGain = createLoop('highpass', 1800, 0.5);
    windGain = createLoop('lowpass', 360, 1.4);
    hearthGain = createLoop('bandpass', 1100, 1.8);
  }

  function setEnabled(next) {
    enabled = next;
    if (enabled) {
      initAudio();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume();
      }
    }
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(enabled ? 0.36 : 0.0, ctx.currentTime, 0.25);
    }
    return enabled;
  }

  function playTone(freqStart, freqEnd, duration, type = 'sine', vol = 0.12) {
    if (!enabled || !ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playPlop() {
    playTone(260, 560, 0.14, 'sine', 0.14);
  }

  function playCabinLatch() {
    playTone(190, 120, 0.09, 'triangle', 0.12);
  }

  function playChime() {
    playTone(980, 1320, 0.28, 'sine', 0.08);
  }

  function playSwirl() {
    playTone(180, 320, 0.38, 'sine', 0.07);
  }

  const pentatonicNotes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  let noteIdx = 0;
  function playBloom() {
    const f = pentatonicNotes[noteIdx % pentatonicNotes.length];
    noteIdx++;
    playTone(f, f * 1.02, 0.34, 'sine', 0.075);
  }

  function playFeed() {
    playTone(580, 920, 0.09, 'sine', 0.06);
    setTimeout(() => playTone(740, 1120, 0.09, 'sine', 0.05), 75);
    setTimeout(() => playTone(880, 1280, 0.11, 'sine', 0.045), 150);
  }

  function update(dt, { nightWeight, weights, isRaining, isStorm, freezeAmount, cabinLightsOn, cameraPos = null, glassVisible = true, biome = 'valley' }) {
    if (!enabled || !ctx) return;
    const now = ctx.currentTime;

    let waterfallProx = 1.0;
    let cabinProx = 1.0;
    let glassCutoff = biome === 'ocean' ? 2800 : 16000;

    if (cameraPos) {
      const distCenter = Math.hypot(cameraPos.x, cameraPos.y - 1.6, cameraPos.z);
      if (glassVisible) {
        const t = Math.max(0, Math.min(1, (distCenter - 4.5) / 9.0));
        glassCutoff = biome === 'ocean' ? 2600 - t * 1400 : 14500 - t * 12400;
      }

      const dWf = Math.hypot(cameraPos.x + 0.1, cameraPos.y - 1.6, cameraPos.z + 0.35);
      waterfallProx = Math.max(0.55, Math.min(1.85, 6.2 / Math.max(2.0, dWf)));

      const dCb = Math.hypot(cameraPos.x + 2.08, cameraPos.y - 1.5, cameraPos.z - 0.42);
      cabinProx = Math.max(0.45, Math.min(2.2, 5.8 / Math.max(1.8, dCb)));
    }

    if (masterGlassFilter) {
      masterGlassFilter.frequency.setTargetAtTime(glassCutoff, now, 0.25);
    }

    if (biome === 'galaxy') {
      // Ethereal deep-space cosmic hum + crystalline harmonic star chimes
      waterGain.gain.setTargetAtTime(0.0, now, 0.3);
      rainGain.gain.setTargetAtTime(0.015, now, 0.3);
      windGain.gain.setTargetAtTime(isStorm ? 0.26 : 0.10, now, 0.35);
      hearthGain.gain.setTargetAtTime(0.0, now, 0.25);
      cricketTimer -= dt;
      if (cricketTimer <= 0) {
        const note = pentatonicNotes[Math.floor(Math.random() * pentatonicNotes.length)];
        playTone(note * 0.5, note * 0.504, 0.95, 'sine', 0.032);
        cricketTimer = isStorm ? 0.8 + Math.random() * 1.1 : 1.8 + Math.random() * 2.6;
      }
      return;
    }

    if (biome === 'ocean') {
      // Deep aquatic reef rumble + gentle surface wash + sporadic underwater bubble blops
      waterGain.gain.setTargetAtTime(0.18 + (isStorm ? 0.14 : 0), now, 0.3);
      rainGain.gain.setTargetAtTime(isRaining ? 0.12 : 0.02, now, 0.3);
      windGain.gain.setTargetAtTime(isStorm ? 0.24 : 0.14, now, 0.3);
      hearthGain.gain.setTargetAtTime(0.0, now, 0.25);
      cricketTimer -= dt;
      if (cricketTimer <= 0) {
        const baseF = 240 + Math.random() * 260;
        playTone(baseF, baseF * 1.9, 0.08, 'sine', 0.028);
        cricketTimer = 1.2 + Math.random() * 2.4;
      }
      return;
    }

    if (biome === 'desert') {
      // Airy dry dune breeze + warm oasis campfire crackle + clear desert night crickets
      waterGain.gain.setTargetAtTime(0.03, now, 0.3);
      rainGain.gain.setTargetAtTime(isStorm ? 0.22 : isRaining ? 0.10 : 0.0, now, 0.3);
      windGain.gain.setTargetAtTime(isStorm ? 0.38 : isRaining ? 0.22 : 0.12, now, 0.3);
      hearthGain.gain.setTargetAtTime(cabinLightsOn ? 0.09 : 0.0, now, 0.25);
      if (nightWeight > 0.4 && !isStorm) {
        cricketTimer -= dt;
        if (cricketTimer <= 0) {
          playTone(3200, 3480, 0.055, 'sine', 0.02);
          cricketTimer = 1.4 + Math.random() * 2.4;
        }
      }
      return;
    }

    // Waterfall & stream volume attenuated by distance + freeze
    const waterLevel = 0.24 * (1 - freezeAmount * 0.55) * waterfallProx;
    waterGain.gain.setTargetAtTime(waterLevel, now, 0.25);

    // Rain patter
    const rainLevel = isRaining ? (isStorm ? 0.32 : 0.18) : 0.0;
    rainGain.gain.setTargetAtTime(rainLevel, now, 0.25);

    // Breeze
    const windLevel = isStorm ? 0.28 : 0.08;
    windGain.gain.setTargetAtTime(windLevel, now, 0.3);

    // Hearth crackle boosted smoothly as camera leans toward the cottage
    const hearthLevel = cabinLightsOn ? (0.04 + weights.winter * 0.08) * cabinProx : 0.0;
    hearthGain.gain.setTargetAtTime(hearthLevel, now, 0.25);

    // Subtle summer/spring night cricket chirps
    const warmNight = nightWeight * (weights.summer + weights.spring * 0.6) * (1 - freezeAmount);
    if (warmNight > 0.35 && !isStorm) {
      cricketTimer -= dt;
      if (cricketTimer <= 0) {
        playTone(3400, 3650, 0.055, 'sine', 0.022);
        cricketTimer = 1.6 + Math.random() * 2.4;
      }
    }
  }

  function setPaused(paused) {
    if (!ctx) return;
    if (paused && ctx.state === 'running') {
      ctx.suspend().catch(() => {});
    } else if (!paused && enabled && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  return {
    setEnabled,
    setPaused,
    isEnabled: () => enabled,
    playPlop,
    playCabinLatch,
    playChime,
    playSwirl,
    playBloom,
    playFeed,
    update,
  };
}
