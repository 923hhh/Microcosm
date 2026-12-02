import * as THREE from 'three';

const BEAM_VERTEX = `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const BEAM_FRAGMENT = `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  uniform float uIntensity;
  uniform vec3 uColor;
  uniform float uTime;

  void main() {
    if (uIntensity < 0.005) discard;
    float edgeFade = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), 2.2);
    float vertFade = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.68, vUv.y);
    float shimmer = 0.85 + 0.15 * sin(vUv.x * 18.0 + uTime * 0.65);
    float alpha = edgeFade * vertFade * shimmer * uIntensity;
    if (alpha < 0.003) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export function createSunbeams() {
  const group = new THREE.Group();
  group.name = 'VolumetricSunbeams';

  const uniforms = {
    uIntensity: { value: 0.0 },
    uColor: { value: new THREE.Color('#ffdfa8') },
    uTime: { value: 0.0 },
  };

  const mat = new THREE.ShaderMaterial({
    vertexShader: BEAM_VERTEX,
    fragmentShader: BEAM_FRAGMENT,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const beamTargets = [
    new THREE.Vector3(-0.20, 2.55, -0.75), // Gorge waterfall shaft
    new THREE.Vector3(-1.85, 2.35, 0.35),  // Cottage meadow shaft
    new THREE.Vector3(0.95, 2.25, 1.25),   // Turquoise lake shaft
  ];

  const beams = [];
  const upVec = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < beamTargets.length; i++) {
    const geo = new THREE.CylinderGeometry(0.24 + i * 0.04, 0.72 + i * 0.08, 3.6, 18, 1, true);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(beamTargets[i]);
    group.add(mesh);
    beams.push(mesh);
  }

  let elapsed = 0;

  function update(dt, { hour, dayFactor, weatherDim, sunDir }) {
    elapsed += dt;
    uniforms.uTime.value = elapsed;

    const goldenHour =
      Math.exp(-Math.pow((hour - 7.0) / 1.6, 2)) +
      Math.exp(-Math.pow((hour - 17.3) / 1.5, 2));

    const beamPower = dayFactor * (0.042 + goldenHour * 0.055) * (1 - weatherDim * 0.88);
    uniforms.uIntensity.value = beamPower;
    uniforms.uColor.value.set('#fff2d4').lerp(new THREE.Color('#ffb86b'), Math.min(0.85, goldenHour * 0.85));

    group.visible = beamPower > 0.005;
    if (group.visible && sunDir) {
      const q = new THREE.Quaternion().setFromUnitVectors(upVec, sunDir.clone().normalize());
      for (const b of beams) {
        b.quaternion.copy(q);
      }
    }
  }

  return {
    group,
    update,
  };
}
