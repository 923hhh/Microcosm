import * as THREE from 'three';

export const TANK_WIDTH = 7.0;
export const TANK_DEPTH = 5.4;
export const TANK_HALF_W = TANK_WIDTH / 2;   // 3.5
export const TANK_HALF_D = TANK_DEPTH / 2;   // 2.7
export const PLINTH_TOP_Y = 0.28;
export const TANK_HEIGHT = 4.60;             // Glass walls y = 0.28 -> 4.88

const GLASS_PANE_VERTEX = `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalW;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const GLASS_PANE_FRAGMENT = `
  uniform float uDayFactor;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalW;

  void main() {
    vec3 N = normalize(vNormalW);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float NdotV = clamp(abs(dot(N, V)), 0.0, 1.0);

    // Ultra-clear museum glass Fresnel: near 99% invisible straight-on, crisp sheen at grazing angles
    float fres = 0.008 + 0.22 * pow(1.0 - NdotV, 4.2);
    float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
    float edgeRim = 1.0 - smoothstep(0.0, 0.018, edgeDist);

    vec3 R = reflect(-V, N);
    vec3 sunN = normalize(uSunDir);
    float sunSpec = pow(max(dot(R, sunN), 0.0), 56.0) * (0.24 + 0.76 * uDayFactor);

    vec3 glassTint = mix(vec3(0.76, 0.90, 0.88), vec3(0.42, 0.88, 0.78), edgeRim * 0.65);
    vec3 col = glassTint * mix(0.26, 0.90, uDayFactor) + uSunColor * sunSpec * 0.48;
    float alpha = clamp(fres + edgeRim * 0.14 + sunSpec * 0.22, 0.0, 0.34);

    gl_FragColor = vec4(col, alpha);
  }
`;

const GLASS_WEATHER_VERTEX = `
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const GLASS_WEATHER_FRAGMENT = `
  uniform float uTime;
  uniform float uRain;
  uniform float uMist;
  uniform float uFreeze;
  uniform float uDayFactor;
  uniform vec3 uSunColor;
  uniform vec2 uPaneScale;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  float gHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float gNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(gHash(i), gHash(i + vec2(1.0, 0.0)), u.x),
      mix(gHash(i + vec2(0.0, 1.0)), gHash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float rainLayer(vec2 st, float t) {
    vec2 grid = vec2(15.0, 5.2);
    vec2 uv = st * grid;
    vec2 id = floor(uv);
    float colShift = gHash(vec2(id.x, 7.1));
    uv.y += t * (0.48 + colShift * 0.42) + colShift * 13.0;

    vec2 cellId = floor(uv);
    vec2 f = fract(uv) - 0.5;
    float rnd = gHash(cellId);
    if (rnd < 0.52) return 0.0;

    float px = (gHash(cellId + vec2(3.7, 1.9)) - 0.5) * 0.48
             + sin(uv.y * 5.0 + rnd * 12.0) * 0.07;
    float py = (fract(t * 0.25 + rnd * 5.3) - 0.5) * 0.35;

    vec2 d = f - vec2(px, py);
    d.y *= 1.55;
    float beadRim = smoothstep(0.095, 0.055, length(d)) * 0.55;
    float beadGlint = smoothstep(0.042, 0.008, length(d - vec2(-0.018, 0.024))) * 0.95;

    // Whisper-thin wet streak above falling bead
    float trailX = smoothstep(0.032, 0.0, abs(f.x - px));
    float trailY = smoothstep(py, py + 0.52, f.y) * step(py, f.y);
    float trail = trailX * trailY * (1.0 - smoothstep(0.14, 0.54, f.y - py)) * 0.16;

    return clamp(beadRim + beadGlint + trail, 0.0, 1.0);
  }

  void main() {
    if (uRain < 0.008 && uMist < 0.008) discard;

    vec2 st = vUv * uPaneScale;
    float r1 = rainLayer(st, uTime);
    float r2 = rainLayer(st * 1.48 + vec2(3.1, 5.7), uTime * 0.85);
    float dropMask = clamp((r1 * 0.80 + r2 * 0.50) * uRain, 0.0, 1.0);

    // Subtle perimeter condensation & frost near the outer frame only
    float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
    float perim = 1.0 - smoothstep(0.0, 0.14, edgeDist);
    float mistTex = 0.55 + 0.45 * gNoise(st * 3.8 + vec2(uTime * 0.02, -uTime * 0.01));
    float edgeMist = perim * mistTex * (uMist * 0.18 + uFreeze * 0.15);

    float alpha = clamp(dropMask * 0.22 + edgeMist, 0.0, 0.38);
    if (alpha < 0.01) discard;

    vec3 dropCol = mix(vec3(0.45, 0.58, 0.72), vec3(0.92, 0.97, 1.0) * mix(vec3(1.0), uSunColor, 0.35), uDayFactor);
    vec3 mistCol = mix(vec3(0.28, 0.36, 0.46), vec3(0.84, 0.90, 0.95), uDayFactor);
    vec3 col = mix(mistCol, dropCol, clamp(dropMask / max(dropMask + edgeMist, 0.001), 0.0, 1.0));

    gl_FragColor = vec4(col, alpha);
  }
`;

export function createTerrariumTank(assets) {
  const group = new THREE.Group();
  group.name = 'TerrariumTank';

  // 1. Oiled Dark Walnut Plinth (y = 0.0 -> 0.28)
  const plinthW = TANK_WIDTH + 0.44;
  const plinthD = TANK_DEPTH + 0.44;

  const walnutMat = new THREE.MeshStandardMaterial({
    map: assets.pbr.walnut.map,
    normalMap: assets.pbr.walnut.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: assets.pbr.walnut.roughnessMap,
    color: '#75563d',
    roughness: 0.44,
    metalness: 0.06,
  });

  const plinthLower = new THREE.Mesh(
    new THREE.BoxGeometry(plinthW + 0.14, 0.12, plinthD + 0.14),
    walnutMat
  );
  plinthLower.position.y = 0.06;
  plinthLower.castShadow = true;
  plinthLower.receiveShadow = true;
  group.add(plinthLower);

  const plinthUpper = new THREE.Mesh(
    new THREE.BoxGeometry(plinthW, 0.16, plinthD),
    walnutMat
  );
  plinthUpper.position.y = 0.20;
  plinthUpper.castShadow = true;
  plinthUpper.receiveShadow = true;
  group.add(plinthUpper);

  // 2. Antique Brushed Brass Wardian Frame + Turned Corner Finials
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#c4a462',
    roughness: 0.26,
    metalness: 0.88,
  });

  const glassGroup = new THREE.Group();
  const halfW = TANK_HALF_W + 0.025;
  const halfD = TANK_HALF_D + 0.025;
  const topY = PLINTH_TOP_Y + TANK_HEIGHT;
  const botY = PLINTH_TOP_Y + 0.02;
  const railT = 0.068;

  // Bottom & top brass frame rails
  for (const ry of [botY, topY]) {
    const rF = new THREE.Mesh(new THREE.BoxGeometry(TANK_WIDTH + 0.12, railT, railT), brassMat);
    rF.position.set(0, ry, halfD);
    rF.castShadow = true;
    const rB = new THREE.Mesh(new THREE.BoxGeometry(TANK_WIDTH + 0.12, railT, railT), brassMat);
    rB.position.set(0, ry, -halfD);
    const rL = new THREE.Mesh(new THREE.BoxGeometry(railT, railT, TANK_DEPTH + 0.12), brassMat);
    rL.position.set(-halfW, ry, 0);
    const rR = new THREE.Mesh(new THREE.BoxGeometry(railT, railT, TANK_DEPTH + 0.12), brassMat);
    rR.position.set(halfW, ry, 0);
    glassGroup.add(rF, rB, rL, rR);
  }

  // 4 vertical brass corner posts + turned finials
  const postCenterY = PLINTH_TOP_Y + TANK_HEIGHT / 2;
  for (const sx of [-halfW, halfW]) {
    for (const sz of [-halfD, halfD]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, TANK_HEIGHT + 0.04, 12), brassMat);
      post.position.set(sx, postCenterY, sz);
      post.castShadow = true;
      glassGroup.add(post);

      // Decorative collar & spherical corner finial on top (Weatherglass signature)
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.06, 14), brassMat);
      collar.position.set(sx, topY + 0.01, sz);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12), brassMat);
      finial.position.set(sx, topY + 0.09, sz);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.075, 10), brassMat);
      spire.position.set(sx, topY + 0.165, sz);
      glassGroup.add(collar, finial, spire);
    }
  }

  // Subtle brass nameplate on front plinth
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.075, 0.03), brassMat);
  plaque.position.set(0, 0.19, plinthD / 2 + 0.012);
  group.add(plaque);

  // 3. Luminous Emerald Cut-Glass Top Edge (inside top brass border)
  const emeraldEdgeMat = new THREE.MeshPhysicalMaterial({
    color: '#5adcb9',
    emissive: new THREE.Color('#259c7f'),
    emissiveIntensity: 0.42,
    transparent: true,
    opacity: 0.68,
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 1.0,
  });
  const eY = topY - 0.055;
  const eThick = 0.045;
  const eF = new THREE.Mesh(new THREE.BoxGeometry(TANK_WIDTH - 0.02, 0.06, eThick), emeraldEdgeMat);
  eF.position.set(0, eY, halfD - 0.032);
  const eB = new THREE.Mesh(new THREE.BoxGeometry(TANK_WIDTH - 0.02, 0.06, eThick), emeraldEdgeMat);
  eB.position.set(0, eY, -halfD + 0.032);
  const eL = new THREE.Mesh(new THREE.BoxGeometry(eThick, 0.06, TANK_DEPTH - 0.02), emeraldEdgeMat);
  eL.position.set(-halfW + 0.032, eY, 0);
  const eR = new THREE.Mesh(new THREE.BoxGeometry(eThick, 0.06, TANK_DEPTH - 0.02), emeraldEdgeMat);
  eR.position.set(halfW - 0.032, eY, 0);
  glassGroup.add(eF, eB, eL, eR);

  // 4. Museum Ultra-Clear Single-Sided Fresnel Glass Walls (FrontSide culls rear inner glass film)
  const glassPaneUniforms = {
    uDayFactor: { value: 1.0 },
    uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.4) },
    uSunColor: { value: new THREE.Color('#fff5e6') },
  };
  const glassPaneMat = new THREE.ShaderMaterial({
    vertexShader: GLASS_PANE_VERTEX,
    fragmentShader: GLASS_PANE_FRAGMENT,
    uniforms: glassPaneUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
  });

  const fbPlaneGeo = new THREE.PlaneGeometry(TANK_WIDTH, TANK_HEIGHT);
  const lrPlaneGeo = new THREE.PlaneGeometry(TANK_DEPTH, TANK_HEIGHT);

  const frontGlass = new THREE.Mesh(fbPlaneGeo, glassPaneMat);
  frontGlass.position.set(0, postCenterY, halfD - 0.008);

  const backGlass = new THREE.Mesh(fbPlaneGeo, glassPaneMat);
  backGlass.position.set(0, postCenterY, -halfD + 0.008);
  backGlass.rotation.y = Math.PI;

  const leftGlass = new THREE.Mesh(lrPlaneGeo, glassPaneMat);
  leftGlass.position.set(-halfW + 0.008, postCenterY, 0);
  leftGlass.rotation.y = -Math.PI / 2;

  const rightGlass = new THREE.Mesh(lrPlaneGeo, glassPaneMat);
  rightGlass.position.set(halfW - 0.008, postCenterY, 0);
  rightGlass.rotation.y = Math.PI / 2;

  for (const gp of [frontGlass, backGlass, leftGlass, rightGlass]) {
    gp.renderOrder = 10;
    gp.userData.skipGTAO = true;
  }
  glassGroup.add(frontGlass, backGlass, leftGlass, rightGlass);

  // Weather-reactive sliding raindrops & frame-edge condensation panes
  const glassWeatherUniforms = {
    uTime: { value: 0 },
    uRain: { value: 0 },
    uMist: { value: 0 },
    uFreeze: { value: 0 },
    uDayFactor: { value: 1 },
    uSunColor: { value: new THREE.Color('#fff5e6') },
  };
  function createWeatherPaneMat(scaleX, scaleY) {
    const mat = new THREE.ShaderMaterial({
      vertexShader: GLASS_WEATHER_VERTEX,
      fragmentShader: GLASS_WEATHER_FRAGMENT,
      uniforms: {
        ...glassWeatherUniforms,
        uPaneScale: { value: new THREE.Vector2(scaleX, scaleY) },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    return mat;
  }

  const frontBackGeo = new THREE.PlaneGeometry(TANK_WIDTH - 0.08, TANK_HEIGHT - 0.08);
  const sideGeo = new THREE.PlaneGeometry(TANK_DEPTH - 0.08, TANK_HEIGHT - 0.08);
  const wFront = new THREE.Mesh(frontBackGeo, createWeatherPaneMat(TANK_WIDTH * 0.42, TANK_HEIGHT * 0.42));
  wFront.position.set(0, postCenterY, halfD - 0.026);
  const wBack = new THREE.Mesh(frontBackGeo, createWeatherPaneMat(TANK_WIDTH * 0.42, TANK_HEIGHT * 0.42));
  wBack.position.set(0, postCenterY, -halfD + 0.026);
  const wLeft = new THREE.Mesh(sideGeo, createWeatherPaneMat(TANK_DEPTH * 0.42, TANK_HEIGHT * 0.42));
  wLeft.position.set(-halfW + 0.026, postCenterY, 0);
  wLeft.rotation.y = Math.PI / 2;
  const wRight = new THREE.Mesh(sideGeo, createWeatherPaneMat(TANK_DEPTH * 0.42, TANK_HEIGHT * 0.42));
  wRight.position.set(halfW - 0.026, postCenterY, 0);
  wRight.rotation.y = Math.PI / 2;

  for (const wp of [wFront, wBack, wLeft, wRight]) {
    wp.renderOrder = 11;
    wp.userData.skipGTAO = true;
    glassGroup.add(wp);
  }

  group.add(glassGroup);

  let glassVisible = true;

  function setGlassVisible(visible) {
    glassVisible = visible;
    glassGroup.visible = visible;
    return glassVisible;
  }

  function setBiomeStyle(biome) {
    if (biome === 'ocean') {
      emeraldEdgeMat.color.set('#56d3f5');
      emeraldEdgeMat.emissive.set('#1a85ba');
    } else if (biome === 'desert') {
      emeraldEdgeMat.color.set('#e8ba74');
      emeraldEdgeMat.emissive.set('#a86826');
    } else if (biome === 'galaxy') {
      emeraldEdgeMat.color.set('#96b2ff');
      emeraldEdgeMat.emissive.set('#3d5be0');
    } else {
      emeraldEdgeMat.color.set('#5adcb9');
      emeraldEdgeMat.emissive.set('#259c7f');
    }
  }

  function updateRim(nightWeight) {
    emeraldEdgeMat.emissiveIntensity = 0.34 + (1 - nightWeight) * 0.24;
  }

  function updateWeather(
    dt,
    { isRaining = false, isStorm = false, isSnowing = false, freezeAmount = 0, dayFactor = 1, sunColor, sunDir, disableGlassDrops = false } = {}
  ) {
    glassWeatherUniforms.uTime.value += dt;
    const rate = Math.min(1, dt * 1.8);
    const targetRain = !disableGlassDrops && isRaining && !isSnowing ? (isStorm ? 1.0 : 0.62) : 0.0;
    const targetMist = !disableGlassDrops && isSnowing ? 0.35 : !disableGlassDrops ? freezeAmount * 0.18 : 0.0;
    glassWeatherUniforms.uRain.value += (targetRain - glassWeatherUniforms.uRain.value) * rate;
    glassWeatherUniforms.uMist.value += (targetMist - glassWeatherUniforms.uMist.value) * rate;
    glassWeatherUniforms.uFreeze.value = freezeAmount;
    glassWeatherUniforms.uDayFactor.value = dayFactor;
    if (sunColor) {
      glassWeatherUniforms.uSunColor.value.copy(sunColor);
      glassPaneUniforms.uSunColor.value.copy(sunColor);
    }
    glassPaneUniforms.uDayFactor.value = disableGlassDrops ? 0.04 : dayFactor;
    if (sunDir) glassPaneUniforms.uSunDir.value.copy(sunDir).normalize();
  }

  return {
    group,
    glassGroup,
    setGlassVisible,
    setBiomeStyle,
    updateRim,
    updateWeather,
    isGlassVisible: () => glassVisible,
  };
}
