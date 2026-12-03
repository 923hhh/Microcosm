import * as THREE from 'three';

const CLOUD_VERTEX_SHADER = `
  varying vec3 vWorldPos;

  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const CLOUD_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uSeed;
  uniform int uSteps;
  uniform float uDayFactor;
  uniform float uStormAmount;
  uniform float uLightning;
  uniform vec3 uCloudPos;
  uniform vec3 uCloudSize;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uCloudBaseCol;
  uniform vec3 uCloudShadowCol;

  varying vec3 vWorldPos;

  float hash31(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3D(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);

    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

    float nx00 = mix(n000, n100, u.x);
    float nx10 = mix(n010, n110, u.x);
    float nx01 = mix(n001, n101, u.x);
    float nx11 = mix(n011, n111, u.x);

    float nxy0 = mix(nx00, nx10, u.y);
    float nxy1 = mix(nx01, nx11, u.y);
    return mix(nxy0, nxy1, u.z);
  }

  float fbm3D(vec3 p) {
    float val = 0.0;
    float amp = 0.58;
    val += amp * noise3D(p);
    p = p * 2.12 + vec3(1.7, 3.1, 2.3);
    amp *= 0.44;
    val += amp * noise3D(p);
    return val;
  }

  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  float cloudShapeSDF(vec3 p, float seed) {
    // p in normalized box [-0.5, 0.5]^3 with seed-varied asymmetrical billowing lobes
    float sx = sin(seed * 2.1) * 0.05;
    float sy = cos(seed * 1.7) * 0.04;
    float d = length((p - vec3(sx * 0.4, 0.04 + sy * 0.4, 0.0)) / vec3(0.24, 0.26, 0.25)) - 1.0;
    float dL = length((p - vec3(-0.20 + sx * 0.3, -0.02 - sy * 0.3, 0.04)) / vec3(0.19, 0.18, 0.21)) - 1.0;
    float dR = length((p - vec3(0.22 - sx * 0.3, -0.01 + sy * 0.4, -0.03)) / vec3(0.18, 0.19, 0.20)) - 1.0;
    float dTopL = length((p - vec3(-0.08 + sx, 0.16 + sy * 0.5, -0.03)) / vec3(0.16, 0.19, 0.17)) - 1.0;
    float dTopR = length((p - vec3(0.12 + sx * 0.5, 0.13 - sy * 0.4, 0.05)) / vec3(0.15, 0.18, 0.16)) - 1.0;
    float dTailL = length((p - vec3(-0.33, -0.07, 0.01)) / vec3(0.12, 0.12, 0.14)) - 1.0;
    float dTailR = length((p - vec3(0.34, -0.06, 0.02)) / vec3(0.11, 0.12, 0.13)) - 1.0;

    d = smin(d, dL, 0.22);
    d = smin(d, dR, 0.22);
    d = smin(d, dTopL, 0.20);
    d = smin(d, dTopR, 0.20);
    d = smin(d, dTailL, 0.18);
    d = smin(d, dTailR, 0.18);

    // Flatten cloud underside gently for authentic cumulus shelf
    float flatBottom = smoothstep(-0.08, -0.26, p.y);
    d += flatBottom * 0.45;
    // Soft fade near box edges so volume never clips sharply
    vec3 edgeDist = vec3(0.5) - abs(p);
    float edgeFade = min(min(edgeDist.x, edgeDist.y), edgeDist.z);
    d += (1.0 - smoothstep(0.01, 0.09, edgeFade)) * 0.85;
    return d;
  }

  float cloudDensity(vec3 p, float t, float seed) {
    float sdf = cloudShapeSDF(p, seed);
    float baseMask = smoothstep(0.14, -0.42, sdf);
    if (baseMask <= 0.002) return 0.0;

    vec3 nPos = p * vec3(5.6, 6.2, 5.6) + vec3(t * 0.09, t * 0.02, seed * 7.13);
    float f = fbm3D(nPos);
    float eroded = baseMask - (1.0 - f) * 0.46;
    return max(0.0, eroded) * (1.28 + uStormAmount * 0.42);
  }

  void main() {
    vec3 rdWorld = normalize(vWorldPos - cameraPosition);
    vec3 ro = (cameraPosition - uCloudPos) / uCloudSize;
    vec3 localDir = rdWorld / uCloudSize;

    vec3 safeDir = vec3(
      abs(localDir.x) < 0.00001 ? 0.00001 : localDir.x,
      abs(localDir.y) < 0.00001 ? 0.00001 : localDir.y,
      abs(localDir.z) < 0.00001 ? 0.00001 : localDir.z
    );
    vec3 invDir = 1.0 / safeDir;

    vec3 t0 = (vec3(-0.5) - ro) * invDir;
    vec3 t1 = (vec3(0.5) - ro) * invDir;
    vec3 tmin = min(t0, t1);
    vec3 tmax = max(t0, t1);

    float tNear = max(max(tmin.x, tmin.y), max(tmin.z, 0.0));
    float tFar = min(min(tmax.x, tmax.y), tmax.z);
    if (tFar <= tNear) discard;

    float totalDist = tFar - tNear;
    float stepLenWorld = totalDist / float(max(uSteps, 1));
    float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + uTime * 3.1) * 43758.5453);

    vec3 sunN = normalize(uSunDir);
    vec3 lightStepLocal = (sunN / uCloudSize) * 0.11;
    float cosTheta = dot(rdWorld, sunN);
    float hgPhase = 0.08 + 0.62 * pow(clamp(cosTheta * 0.5 + 0.5, 0.0, 1.0), 6.0);

    vec3 lightAccum = vec3(0.0);
    float trans = 1.0;

    for (int i = 0; i < 14; i++) {
      if (i >= uSteps) break;
      float t = tNear + (float(i) + jitter * 0.85) * stepLenWorld;
      vec3 p = ro + t * localDir;
      float dens = cloudDensity(p, uTime, uSeed);

      if (dens > 0.004) {
        float lMask1 = smoothstep(0.16, -0.40, cloudShapeSDF(p + lightStepLocal, uSeed));
        float lMask2 = smoothstep(0.16, -0.40, cloudShapeSDF(p + lightStepLocal * 2.2, uSeed));
        float lDens = (lMask1 + lMask2 * 0.65) * (0.88 + uStormAmount * 0.35);
        float lightTrans = exp(-lDens * 2.15);
        float heightGrad = smoothstep(-0.28, 0.28, p.y);

        vec3 litCol = mix(
          uCloudShadowCol,
          uCloudBaseCol,
          clamp(lightTrans * 0.78 + heightGrad * 0.26, 0.0, 1.0)
        );
        litCol += uSunColor * hgPhase * lightTrans * uDayFactor * 0.48;
        litCol += vec3(0.75, 0.90, 1.28) * uLightning * (0.40 + 0.60 * dens) * 1.45;

        float stepSigma = dens * stepLenWorld * 3.8;
        float stepTrans = exp(-stepSigma);
        lightAccum += trans * litCol * (1.0 - stepTrans);
        trans *= stepTrans;
        if (trans < 0.025) break;
      }
    }

    float alpha = clamp(1.0 - trans, 0.0, 1.0);
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(lightAccum / max(alpha, 0.001), alpha);
  }
`;

export function createClouds() {
  const group = new THREE.Group();
  group.name = 'TerrariumClouds';

  const cloudSpecs = [
    { x: -1.65, y: 3.98, z: -0.95, scale: 1.05, size: [1.58, 0.96, 1.06], speed: 0.11, phase: 0.4, seed: 1.2 },
    { x: -0.15, y: 4.06, z: 0.15, scale: 0.90, size: [1.36, 0.84, 0.96], speed: 0.14, phase: 2.1, seed: 3.7 },
    { x: 1.55, y: 4.00, z: -0.45, scale: 1.12, size: [1.68, 0.98, 1.08], speed: 0.09, phase: 4.3, seed: 6.4 },
  ];

  const sharedUniforms = {
    uTime: { value: 0 },
    uSteps: { value: 7 },
    uDayFactor: { value: 1.0 },
    uStormAmount: { value: 0.0 },
    uLightning: { value: 0.0 },
    uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.4) },
    uSunColor: { value: new THREE.Color('#fff5e6') },
    uCloudBaseCol: { value: new THREE.Color('#f7f7f5') },
    uCloudShadowCol: { value: new THREE.Color('#7a8da8') },
  };

  const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
  const clouds = [];

  for (let i = 0; i < cloudSpecs.length; i++) {
    const spec = cloudSpecs[i];
    const mat = new THREE.ShaderMaterial({
      vertexShader: CLOUD_VERTEX_SHADER,
      fragmentShader: CLOUD_FRAGMENT_SHADER,
      uniforms: {
        ...sharedUniforms,
        uSeed: { value: spec.seed },
        uCloudPos: { value: new THREE.Vector3(spec.x, spec.y, spec.z) },
        uCloudSize: {
          value: new THREE.Vector3(
            spec.size[0] * spec.scale,
            spec.size[1] * spec.scale,
            spec.size[2] * spec.scale
          ),
        },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
    });

    const mesh = new THREE.Mesh(unitBoxGeo, mat);
    mesh.name = 'TerrariumCloud';
    mesh.renderOrder = 6;
    mesh.userData = {
      skipGTAO: true,
      baseX: spec.x,
      baseY: spec.y,
      baseZ: spec.z,
      baseScale: spec.scale,
      baseSize: spec.size,
      speed: spec.speed,
      phase: spec.phase,
      pulse: 0,
      mat,
    };
    mesh.position.set(spec.x, spec.y, spec.z);
    mesh.scale.set(
      spec.size[0] * spec.scale,
      spec.size[1] * spec.scale,
      spec.size[2] * spec.scale
    );

    group.add(mesh);
    clouds.push(mesh);
  }

  let elapsed = 0;
  const dayCloudCol = new THREE.Color('#f8f9fb');
  const duskCloudCol = new THREE.Color('#f5ba88');
  const nightCloudCol = new THREE.Color('#414f6b');
  const stormCloudCol = new THREE.Color('#3b4250');

  const dayShadowCol = new THREE.Color('#7a8da8');
  const duskShadowCol = new THREE.Color('#7a5b68');
  const nightShadowCol = new THREE.Color('#192130');
  const stormShadowCol = new THREE.Color('#1f242d');

  function pulseCloud(cloudMesh) {
    let curr = cloudMesh;
    while (curr && !curr.userData.baseScale && curr.parent) {
      curr = curr.parent;
    }
    if (curr && curr.userData) {
      curr.userData.pulse = 1.0;
    }
  }

  function update(dt, { hour, dayFactor, isRaining, isStorm, lightningFlash = 0, sunDir, sunColor }) {
    elapsed += dt;
    sharedUniforms.uTime.value = elapsed;
    sharedUniforms.uDayFactor.value = dayFactor;
    sharedUniforms.uLightning.value = lightningFlash;
    if (sunDir) sharedUniforms.uSunDir.value.copy(sunDir).normalize();
    if (sunColor) sharedUniforms.uSunColor.value.copy(sunColor);

    const targetStorm = isStorm ? 1.0 : isRaining ? 0.55 : 0.0;
    sharedUniforms.uStormAmount.value += (targetStorm - sharedUniforms.uStormAmount.value) * Math.min(1, dt * 2.0);

    const dawnDusk =
      Math.exp(-Math.pow((hour - 6.3) / 1.4, 2)) +
      Math.exp(-Math.pow((hour - 18.3) / 1.5, 2));
    const duskT = Math.min(0.78, dawnDusk * 0.78);

    sharedUniforms.uCloudBaseCol.value
      .copy(nightCloudCol)
      .lerp(dayCloudCol, dayFactor)
      .lerp(duskCloudCol, duskT);

    sharedUniforms.uCloudShadowCol.value
      .copy(nightShadowCol)
      .lerp(dayShadowCol, dayFactor)
      .lerp(duskShadowCol, duskT);

    if (isStorm) {
      sharedUniforms.uCloudBaseCol.value.lerp(stormCloudCol, 0.78);
      sharedUniforms.uCloudShadowCol.value.lerp(stormShadowCol, 0.82);
    } else if (isRaining) {
      sharedUniforms.uCloudBaseCol.value.lerp(stormCloudCol, 0.45);
      sharedUniforms.uCloudShadowCol.value.lerp(stormShadowCol, 0.52);
    }

    const weatherScale = isStorm ? 1.18 : isRaining ? 1.10 : 1.0;

    for (const c of clouds) {
      const ud = c.userData;
      if (ud.pulse > 0) {
        ud.pulse = Math.max(0, ud.pulse - dt * 1.8);
      }
      const driftX = Math.sin(elapsed * ud.speed + ud.phase) * 0.55;
      const bobY = Math.cos(elapsed * 0.5 + ud.phase) * 0.04;
      const px = THREE.MathUtils.clamp(ud.baseX + driftX, -2.55, 2.55);
      const py = ud.baseY + bobY;
      const pz = ud.baseZ;

      const bounce = 1 + Math.sin(ud.pulse * Math.PI) * 0.16;
      const s = ud.baseScale * weatherScale * bounce;
      const sx = ud.baseSize[0] * s;
      const sy = ud.baseSize[1] * s;
      const sz = ud.baseSize[2] * s;

      c.position.set(px, py, pz);
      c.scale.set(sx, sy, sz);
      ud.mat.uniforms.uCloudPos.value.set(px, py, pz);
      ud.mat.uniforms.uCloudSize.value.set(sx, sy, sz);
    }
  }

  function setQuality(mode) {
    sharedUniforms.uSteps.value = mode === 'high' ? 10 : mode === 'low' ? 5 : 7;
  }

  return {
    group,
    clouds,
    pulseCloud,
    setQuality,
    update,
  };
}
