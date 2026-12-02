import * as THREE from 'three';

function createMoonTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#dde5f4';
  ctx.fillRect(0, 0, size, size);

  // Subtle lunar maria & micro craters
  const spots = [
    [90, 95, 36, 0.14],
    [145, 118, 28, 0.12],
    [115, 156, 22, 0.11],
    [172, 82, 18, 0.10],
    [72, 145, 16, 0.09],
  ];
  for (const [cx, cy, r, a] of spots) {
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    g.addColorStop(0, `rgba(110, 124, 152, ${a})`);
    g.addColorStop(1, 'rgba(110, 124, 152, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCelestial(assets) {
  const group = new THREE.Group();
  group.name = 'CelestialSystem';

  // 1. Miniature Sun Orb + Radial Corona + Warm Sky PointLight
  const sunGroup = new THREE.Group();
  sunGroup.name = 'CelestialOrb';

  const sunMat = new THREE.MeshStandardMaterial({
    color: '#fff4cf',
    emissive: new THREE.Color('#ffda82'),
    emissiveIntensity: 2.2,
    roughness: 0.2,
    transparent: true,
    opacity: 1.0,
  });
  const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 24), sunMat);
  sunMesh.name = 'CelestialOrb';
  sunMesh.userData.kind = 'sun';
  sunGroup.add(sunMesh);

  const sunCorona = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: assets.softGlow,
      color: '#ffd782',
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sunCorona.scale.setScalar(0.88);
  sunGroup.add(sunCorona);

  const sunOrbLight = new THREE.PointLight('#ffe2a0', 1.6, 8.5, 1.5);
  sunGroup.add(sunOrbLight);
  group.add(sunGroup);

  // 2. Miniature Moon Orb + Cool Halo + Soft Rim Light
  const moonGroup = new THREE.Group();
  moonGroup.name = 'CelestialOrb';

  const moonMat = new THREE.MeshStandardMaterial({
    map: createMoonTexture(),
    color: '#e8efff',
    emissive: new THREE.Color('#afc6f8'),
    emissiveIntensity: 1.35,
    roughness: 0.55,
    transparent: true,
    opacity: 1.0,
  });
  const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 24), moonMat);
  moonMesh.name = 'CelestialOrb';
  moonMesh.userData.kind = 'moon';
  moonGroup.add(moonMesh);

  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: assets.softGlow,
      color: '#b7ccff',
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  moonHalo.scale.setScalar(0.72);
  moonGroup.add(moonHalo);

  const moonOrbLight = new THREE.PointLight('#a7c2ff', 0.9, 7.5, 1.6);
  moonGroup.add(moonOrbLight);
  group.add(moonGroup);

  // 3. Subtle Upper-Glass Twinkling Starfield at Night
  const STAR_COUNT = 60;
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(STAR_COUNT * 3);
  const starCol = new Float32Array(STAR_COUNT * 3);
  const starSeeds = [];
  const tmpCol = new THREE.Color();

  for (let i = 0; i < STAR_COUNT; i++) {
    const sx = (Math.random() * 2 - 1) * 3.22;
    const sy = 3.42 + Math.random() * 1.25;
    const sz = -2.42 + Math.random() * 3.4;
    starPos[i * 3] = sx;
    starPos[i * 3 + 1] = sy;
    starPos[i * 3 + 2] = sz;

    tmpCol.setHSL(0.58 + (Math.random() - 0.5) * 0.14, 0.35, 0.85 + Math.random() * 0.15);
    starCol[i * 3] = tmpCol.r;
    starCol[i * 3 + 1] = tmpCol.g;
    starCol[i * 3 + 2] = tmpCol.b;
    starSeeds.push(Math.random() * Math.PI * 2);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));

  const starMat = new THREE.PointsMaterial({
    map: assets.softGlow,
    size: 0.065,
    vertexColors: true,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const stars = new THREE.Points(starGeo, starMat);
  group.add(stars);

  let pulseTimer = 0;
  let elapsed = 0;

  function pulse() {
    pulseTimer = 1.0;
  }

  function update(dt, { hour, dayFactor, nightWeight, weatherDim }) {
    elapsed += dt;
    if (pulseTimer > 0) pulseTimer = Math.max(0, pulseTimer - dt * 1.4);
    const bounce = 1 + Math.sin(pulseTimer * Math.PI) * 0.24;

    const clearMul = 1 - weatherDim * 0.72;

    // Solar arc: 05:30 -> 19:00
    const sunProgress = (hour - 5.5) / 13.5; // 0 -> 1
    const sunVis = sunProgress > 0 && sunProgress < 1 ? Math.sin(sunProgress * Math.PI) : 0;
    sunGroup.visible = sunVis > 0.02;
    if (sunGroup.visible) {
      const sx = THREE.MathUtils.lerp(-2.65, 2.65, sunProgress);
      const sy = 3.35 + Math.sin(sunProgress * Math.PI) * 1.06;
      sunGroup.position.set(sx, sy, -1.72);
      sunGroup.scale.setScalar(bounce);

      const golden = Math.pow(1 - Math.sin(sunProgress * Math.PI), 1.6);
      const sunHue = new THREE.Color('#fff1c4').lerp(new THREE.Color('#ff9648'), golden * 0.85);
      sunMat.emissive.copy(sunHue);
      sunMat.opacity = Math.min(1, sunVis * 1.8) * clearMul;
      sunMat.emissiveIntensity = (1.9 + dayFactor * 0.6 + pulseTimer * 0.8) * clearMul;
      sunCorona.material.color.copy(sunHue);
      sunCorona.material.opacity = 0.52 * Math.min(1, sunVis * 1.6) * clearMul;
      sunOrbLight.intensity = 1.65 * Math.min(1, sunVis * 1.5) * clearMul;
    }

    // Lunar arc: 18:30 -> 06:30 (wraps midnight)
    const nightHour = hour >= 18.5 ? hour - 18.5 : hour + 5.5;
    const moonProgress = nightHour / 12.0; // 0 -> 1 across night
    const moonVis = moonProgress > 0 && moonProgress < 1 ? Math.sin(moonProgress * Math.PI) : 0;
    moonGroup.visible = moonVis > 0.02 && nightWeight > 0.05;
    if (moonGroup.visible) {
      const mx = THREE.MathUtils.lerp(-2.55, 2.55, moonProgress);
      const my = 3.38 + Math.sin(moonProgress * Math.PI) * 1.02;
      moonGroup.position.set(mx, my, -1.72);
      moonGroup.rotation.y = elapsed * 0.06;
      moonGroup.scale.setScalar(bounce);

      const fade = Math.min(1, moonVis * 1.8) * Math.min(1, nightWeight * 1.4) * clearMul;
      moonMat.opacity = fade;
      moonMat.emissiveIntensity = (1.25 + pulseTimer * 0.8) * fade;
      moonHalo.material.opacity = 0.36 * fade;
      moonOrbLight.intensity = 0.95 * fade;
    }

    // Twinkling upper-glass stars at night
    const starVis = THREE.MathUtils.clamp((nightWeight - 0.25) / 0.55, 0, 1) * (1 - weatherDim * 0.85);
    stars.visible = starVis > 0.03;
    if (stars.visible) {
      starMat.opacity = starVis * (0.72 + Math.sin(elapsed * 2.2) * 0.16);
    }
  }

  return {
    group,
    sunGroup,
    moonGroup,
    pulse,
    update,
  };
}
