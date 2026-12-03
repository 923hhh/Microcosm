import * as THREE from 'three';

const BACKDROP_VERTEX = `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const BACKDROP_FRAGMENT = `
  uniform vec3 uCenterCol;
  uniform vec3 uEdgeCol;
  varying vec3 vWorldPos;

  void main() {
    vec3 dir = normalize(vWorldPos - vec3(0.0, 2.2, 0.0));
    float elev = clamp((dir.y + 0.12) * 1.4, 0.0, 1.0);
    float centerGlow = exp(-pow(dir.x * 1.15, 2.0) - pow((dir.y - 0.14) * 1.65, 2.0));
    vec3 col = mix(uEdgeCol, uCenterCol, clamp(centerGlow * 0.92 + elev * 0.14, 0.0, 1.0));
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createStudioRoom(assets) {
  const group = new THREE.Group();
  group.name = 'StudioTable';

  // Rich dark espresso-walnut gallery table (top at y = 0.0) fading cleanly into peripheral studio shadow
  const deskMat = new THREE.MeshStandardMaterial({
    map: assets.pbr.walnut.map,
    normalMap: assets.pbr.walnut.normalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: assets.pbr.walnut.roughnessMap,
    roughness: 0.56,
    metalness: 0.04,
    color: new THREE.Color('#463222'),
  });

  const tableUniforms = {
    uEdgeFadeCol: { value: new THREE.Color('#0c0a08') },
    uNightGlow: { value: 0.0 },
  };
  deskMat.onBeforeCompile = (shader) => {
    shader.uniforms.uEdgeFadeCol = tableUniforms.uEdgeFadeCol;
    shader.uniforms.uNightGlow = tableUniforms.uNightGlow;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vTableWorldPos;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vTableWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uEdgeFadeCol;
        uniform float uNightGlow;
        varying vec3 vTableWorldPos;`
      )
      .replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
        float gCab = exp(-dot(vTableWorldPos.xz - vec2(-1.9, 2.9), vTableWorldPos.xz - vec2(-1.9, 2.9)) * 0.42);
        float gDock = exp(-dot(vTableWorldPos.xz - vec2(-0.2, 3.2), vTableWorldPos.xz - vec2(-0.2, 3.2)) * 0.48);
        gl_FragColor.rgb += vec3(0.32, 0.17, 0.06) * (gCab * 0.48 + gDock * 0.55) * uNightGlow;
        float rDist = length(vTableWorldPos.xz * vec2(0.92, 1.15));
        float edgeFade = smoothstep(4.2, 9.6, rDist);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uEdgeFadeCol, edgeFade);`
      );
  };

  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(52.0, 0.36, 42.0), deskMat);
  tableTop.position.set(0, -0.18, -1.0);
  tableTop.receiveShadow = true;
  group.add(tableTop);

  // Seamless Warm Museum Gallery Backdrop Dome
  const backdropUniforms = {
    uCenterCol: { value: new THREE.Color('#342d26') },
    uEdgeCol: { value: new THREE.Color('#0b0a09') },
  };
  const backdropMat = new THREE.ShaderMaterial({
    vertexShader: BACKDROP_VERTEX,
    fragmentShader: BACKDROP_FRAGMENT,
    uniforms: backdropUniforms,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const backdropDome = new THREE.Mesh(new THREE.SphereGeometry(42, 32, 20), backdropMat);
  backdropDome.name = 'GalleryBackdrop';
  backdropDome.userData.skipGTAO = true;
  group.add(backdropDome);

  let currentMode = 'studio';
  let currentBiome = 'valley';
  const studioBase = new THREE.Color('#463222');
  const galleryBase = new THREE.Color('#25272b');
  const dayCenter = new THREE.Color('#362e26');
  const dayEdge = new THREE.Color('#0b0a09');
  const nightCenter = new THREE.Color('#131926');
  const nightEdge = new THREE.Color('#05070c');
  const galaxyCenter = new THREE.Color('#070b18');
  const galaxyEdge = new THREE.Color('#020307');
  const galleryCenter = new THREE.Color('#20232b');

  function setRoomMode(mode) {
    currentMode = mode;
    deskMat.color.copy(mode === 'studio' ? studioBase : galleryBase);
  }

  function setBiome(biome) {
    currentBiome = biome || 'valley';
  }

  function updateAtmosphere({ sunElevation, stormDim = 0, cabinLightsOn = false }) {
    if (currentBiome === 'galaxy') {
      const base = currentMode === 'studio' ? studioBase : galleryBase;
      deskMat.color.copy(base).multiplyScalar(0.46);
      tableUniforms.uNightGlow.value += (0.18 - tableUniforms.uNightGlow.value) * 0.15;
      backdropUniforms.uCenterCol.value.copy(galaxyCenter);
      backdropUniforms.uEdgeCol.value.copy(galaxyEdge);
      tableUniforms.uEdgeFadeCol.value.copy(galaxyEdge);
      return;
    }

    const dayFactor = Math.max(0, Math.min(1, (sunElevation + 0.15) / 0.85));
    const dim = 1 - stormDim * 0.35;
    const base = currentMode === 'studio' ? studioBase : galleryBase;
    deskMat.color.copy(base).multiplyScalar((0.55 + dayFactor * 0.45) * dim);

    const targetNightGlow = cabinLightsOn ? (1 - dayFactor * 0.8) : 0.0;
    tableUniforms.uNightGlow.value += (targetNightGlow - tableUniforms.uNightGlow.value) * 0.15;

    const activeDayCenter = currentMode === 'studio' ? dayCenter : galleryCenter;
    backdropUniforms.uCenterCol.value
      .copy(nightCenter)
      .lerp(activeDayCenter, dayFactor)
      .multiplyScalar(dim);
    backdropUniforms.uEdgeCol.value
      .copy(nightEdge)
      .lerp(dayEdge, dayFactor * 0.75)
      .multiplyScalar(dim);
    tableUniforms.uEdgeFadeCol.value.copy(backdropUniforms.uEdgeCol.value);
  }

  return {
    group,
    setRoomMode,
    setBiome,
    updateAtmosphere,
  };
}
