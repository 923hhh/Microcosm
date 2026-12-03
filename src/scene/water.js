import * as THREE from 'three';
import { getTerrainHeight, WATER_LEVEL, SWAMP_LEVEL, TANK_HALF_D } from './terrain.js';

const MAX_RIPPLES = 8;

const LAKE_VERTEX_SHADER = `
  attribute float aDepth;
  uniform float uTime;
  uniform float uFlowSpeed;
  uniform float uFreeze;
  uniform float uIsSwamp;
  uniform vec4 uRipples[${MAX_RIPPLES}];
  uniform mat4 uTextureMatrix;

  varying float vDepth;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec4 vMirrorCoord;

  void main() {
    vUv = uv;
    vDepth = aDepth;

    vec3 pos = position;
    float shoreMask = smoothstep(0.0, 0.14, aDepth) * (1.0 - uFreeze * 0.88);
    float swellAmp = mix(0.0042, 0.0020, uIsSwamp);
    float wv = sin(pos.x * 6.5 - uTime * 2.05 * uFlowSpeed + pos.z * 4.2) * swellAmp
             + cos(pos.z * 8.4 + uTime * 1.55 * uFlowSpeed) * (swellAmp * 0.55);

    float rippleLift = 0.0;
    for (int i = 0; i < ${MAX_RIPPLES}; i++) {
      vec4 rp = uRipples[i];
      float age = uTime - rp.z;
      if (age >= 0.0 && age < 4.5 && rp.w > 0.0) {
        float dist = length(pos.xz - rp.xy);
        float front = age * 1.45;
        float ring = exp(-pow((dist - front) * 3.8, 2.0)) * sin((dist - front) * 24.0);
        rippleLift += ring * exp(-age * 0.72) * rp.w * 0.008;
      }
    }

    pos.y += (wv + rippleLift) * shoreMask;

    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    vMirrorCoord = uTextureMatrix * wp;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const LAKE_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uFlowSpeed;
  uniform float uFreeze;
  uniform float uDayFactor;
  uniform float uIsSwamp;
  uniform float uMirrorValid;
  uniform vec2 uResolution;
  uniform vec3 uSunDir;
  uniform vec3 uMoonDir;
  uniform vec3 uSunColor;
  uniform vec3 uSkyColor;
  uniform vec4 uRipples[${MAX_RIPPLES}];
  uniform sampler2D uNormalMap;
  uniform sampler2D tRefraction;
  uniform sampler2D tReflection;

  varying float vDepth;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec4 vMirrorCoord;

  float hash21(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float causticPattern(vec2 p, float t) {
    vec2 uv1 = p * 2.45 + vec2(t * 0.34, -t * 0.27);
    vec2 uv2 = p * 3.15 + vec2(-t * 0.26, t * 0.31);
    float c1 = sin(uv1.x * 3.2 + sin(uv1.y * 2.7 + t * 0.9))
             * cos(uv1.y * 3.4 - cos(uv1.x * 2.3 - t * 0.8));
    float c2 = sin(uv2.x * 3.7 - cos(uv2.y * 2.9 + t * 1.1))
             * cos(uv2.y * 2.8 + sin(uv2.x * 3.1 + t * 0.7));
    float web = 1.0 - abs(c1 + c2) * 0.5;
    return pow(clamp(web, 0.0, 1.0), 4.2);
  }

  void main() {
    if (vDepth < 0.004) discard;

    float t = uTime;
    float spd = uFlowSpeed * (1.0 - uFreeze * 0.78);
    float shoreTame = smoothstep(0.004, 0.11, vDepth);
    float roughnessScale = mix(0.26, 0.18, uIsSwamp) * (1.0 - uFreeze * 0.70) * (0.35 + 0.65 * shoreTame);

    // Two opposing normal layers for natural crossing wavelets
    vec2 nUv1 = vWorldPos.xz * vec2(0.46, 0.42) + vec2(t * 0.042 * spd, t * 0.026 * spd);
    vec2 nUv2 = vWorldPos.xz * vec2(0.84, 0.78) + vec2(-t * 0.032 * spd, t * 0.048 * spd);
    vec3 tn1 = texture2D(uNormalMap, nUv1).xyz * 2.0 - 1.0;
    vec3 tn2 = texture2D(uNormalMap, nUv2).xyz * 2.0 - 1.0;
    vec2 grad = (tn1.xy * 0.58 + tn2.xy * 0.42) * roughnessScale;

    // Gentle concentric ripples around rapids plunge mouth
    vec2 mouthPos = vec2(0.32, 1.05);
    float mouthDist = length(vWorldPos.xz - mouthPos);
    if (mouthDist < 0.95 && uIsSwamp < 0.5) {
      vec2 radialDir = (vWorldPos.xz - mouthPos) / max(mouthDist, 0.001);
      float mouthEnv = exp(-mouthDist * 3.2) * (1.0 - uFreeze * 0.80);
      float mouthSlope = cos(mouthDist * 28.0 - t * 6.8 * spd) * mouthEnv * 0.24;
      grad += radialDir * mouthSlope;
    }

    // Analytical circular ripple gradient + localized crest dispersion factor
    float rippleEnergy = 0.0;
    for (int i = 0; i < ${MAX_RIPPLES}; i++) {
      vec4 rp = uRipples[i];
      float age = t - rp.z;
      if (age >= 0.0 && age < 4.5 && rp.w > 0.0) {
        vec2 delta = vWorldPos.xz - rp.xy;
        float dist = length(delta);
        if (dist > 0.002 && dist < 3.2) {
          float front = age * 1.45;
          float env = exp(-pow((dist - front) * 3.4, 2.0)) * exp(-age * 0.68) * rp.w * (1.0 - uFreeze * 0.85);
          float slope = cos((dist - front) * 24.0) * env * 0.48;
          grad += (delta / dist) * slope;
          rippleEnergy += env;
        }
      }
    }

    vec3 N = normalize(vec3(-grad.x, 1.0, -grad.y));
    vec3 V = normalize(cameraPosition - vWorldPos);
    float NdotV = clamp(dot(N, V), 0.02, 1.0);

    // 1. Screen-space Refraction + Chromatic Ripple Shimmer
    vec2 screenUv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
    float refrStrength = (0.024 + clamp(vDepth * 0.045, 0.0, 0.032)) * (1.0 - uFreeze * 0.72) * shoreTame;
    vec2 refrOffset = N.xz * refrStrength;
    float dispScale = min(0.09, rippleEnergy * 0.065);
    vec2 uvR = clamp(screenUv + refrOffset * (1.0 + dispScale), vec2(0.003), vec2(0.997));
    vec2 uvG = clamp(screenUv + refrOffset, vec2(0.003), vec2(0.997));
    vec2 uvB = clamp(screenUv + refrOffset * (1.0 - dispScale), vec2(0.003), vec2(0.997));

    vec3 refracted = vec3(
      texture2D(tRefraction, uvR).r,
      texture2D(tRefraction, uvG).g,
      texture2D(tRefraction, uvB).b
    );

    // 2. Underwater Caustics projected onto refracted riverbed
    float cMask = smoothstep(0.015, 0.14, vDepth) * (1.0 - smoothstep(0.45, 1.15, vDepth));
    float caust = causticPattern(vWorldPos.xz * 1.1 + N.xz * 0.12, t * spd);
    refracted += refracted * uSunColor * caust * cMask * (0.14 + 0.56 * uDayFactor) * (1.0 - uFreeze * 0.88) * (1.0 - uIsSwamp * 0.55);

    // 3. Beer-Lambert Exponential Depth Absorption + Internal Volume Scatter
    vec3 sigma = mix(vec3(2.85, 0.82, 0.56), vec3(3.15, 1.38, 1.72), uIsSwamp);
    float opticalDist = max(0.0, vDepth) * 1.80 / max(0.28, NdotV);
    vec3 transmittance = exp(-sigma * opticalDist);

    vec3 scatterDay = mix(vec3(0.055, 0.275, 0.325), vec3(0.065, 0.215, 0.170), uIsSwamp);
    vec3 scatterNight = mix(vec3(0.010, 0.042, 0.068), vec3(0.012, 0.036, 0.032), uIsSwamp);
    vec3 scatterCol = mix(scatterNight, scatterDay * mix(vec3(1.0), uSunColor, 0.35), uDayFactor);
    vec3 underwaterCol = refracted * transmittance + scatterCol * (1.0 - transmittance);

    // 4. Planar Mirrored Scene Reflection (Peaks, Clouds, Cabin, Moon, Trees)
    vec3 R = reflect(-V, N);
    float skyFallbackLum = mix(0.06, 0.45, uDayFactor);
    vec3 skyFallback = uSkyColor * (0.45 + 0.55 * clamp(R.y, 0.0, 1.0)) * skyFallbackLum;
    vec3 mirrorCol = skyFallback;

    if (uMirrorValid > 0.5 && vMirrorCoord.w > 0.001) {
      vec2 mirUv = vMirrorCoord.xy / vMirrorCoord.w + N.xz * (0.075 * (1.0 - uFreeze * 0.65));
      float mirValidEdge = smoothstep(0.0, 0.04, mirUv.x) * smoothstep(1.0, 0.96, mirUv.x)
                         * smoothstep(0.0, 0.04, mirUv.y) * smoothstep(1.0, 0.96, mirUv.y);
      vec3 texMirror = texture2D(tReflection, clamp(mirUv, vec2(0.003), vec2(0.997))).rgb;
      mirrorCol = mix(skyFallback, texMirror, mirValidEdge);
    }

    // 5. Physical Schlick Fresnel (water F0 = 0.02, IOR = 1.333)
    float fresnel = 0.02 + 0.98 * pow(1.0 - NdotV, 5.0);
    fresnel = clamp(fresnel * mix(1.0, 0.80, uIsSwamp), 0.02, 0.86);

    vec3 waterCol = mix(underwaterCol, mirrorCol, fresnel);

    // 6. GGX Sun & Moon Specular Glints (triggers subtle UnrealBloom on bright highlights)
    vec3 Ls = normalize(uSunDir);
    vec3 Hs = normalize(V + Ls);
    float NdotHs = max(dot(N, Hs), 0.0);
    float sunSpec = (pow(NdotHs, 320.0) * 1.95 + pow(NdotHs, 48.0) * 0.08) * uDayFactor * smoothstep(0.02, 0.22, Ls.y);
    waterCol += uSunColor * sunSpec * (1.0 - uFreeze * 0.55);

    vec3 Lm = normalize(uMoonDir);
    vec3 Hm = normalize(V + Lm);
    float NdotHm = max(dot(N, Hm), 0.0);
    float moonSpec = (pow(NdotHm, 240.0) * 0.88 + pow(NdotHm, 36.0) * 0.05) * (1.0 - uDayFactor);
    waterCol += vec3(0.76, 0.88, 1.10) * moonSpec * (1.0 - uFreeze * 0.50);

    // 7. Delicate Cellular Plunge Pool Whitewater & Subtle Shore Meniscus
    float shoreFoamNoise = vnoise(vWorldPos.xz * 22.0 + t * 0.35);
    float shoreFoam = smoothstep(0.026, 0.006, vDepth) * smoothstep(0.54, 0.84, shoreFoamNoise) * 0.28 * (1.0 - uIsSwamp * 0.65);
    vec2 mDelta = vWorldPos.xz - mouthPos;
    float mAng = atan(mDelta.y, mDelta.x);
    float radialTendrils = vnoise(vec2(mAng * 4.5, mouthDist * 14.0 - t * 3.8 * spd));
    float boilChurn = vnoise(vWorldPos.xz * 26.0 - vec2(t * 0.35, t * 2.8 * spd)) * 0.62
                    + vnoise(vWorldPos.xz * 44.0 + vec2(-t * 0.4, t * 1.9 * spd)) * 0.38;
    float plungeMask = exp(-mouthDist * 4.6) * smoothstep(0.28, 0.82, boilChurn * 0.72 + radialTendrils * 0.34);
    float plungeFoam = plungeMask * 0.68 * (1.0 - uIsSwamp);
    float foamMask = clamp((shoreFoam + plungeFoam) * (1.0 - uFreeze * 0.82), 0.0, 0.82);
    vec3 foamCol = vec3(0.86, 0.94, 0.98) * mix(0.25, 0.96, uDayFactor) * mix(vec3(1.0), uSunColor, 0.22);
    waterCol = mix(waterCol, foamCol, foamMask);

    // 8. Translucent Crystalline Winter Ice Crust
    if (uFreeze > 0.01) {
      float iceNoise = vnoise(vWorldPos.xz * 8.5) * 0.6 + vnoise(vWorldPos.xz * 22.0) * 0.4;
      float veins = pow(1.0 - abs(vnoise(vWorldPos.xz * 14.0) * 2.0 - 1.0), 5.0);
      vec3 iceTint = mix(vec3(0.62, 0.78, 0.88), vec3(0.86, 0.94, 0.99), veins) * mix(0.28, 0.96, uDayFactor);
      float iceCover = uFreeze * smoothstep(0.004, 0.035, vDepth) * (0.42 + 0.32 * iceNoise + 0.26 * veins);
      waterCol = mix(waterCol, iceTint + vec3(0.22) * pow(NdotHs, 64.0) * uDayFactor, clamp(iceCover, 0.0, 0.82));
    }

    float edgeAlpha = smoothstep(0.004, 0.016, vDepth);
    gl_FragColor = vec4(waterCol, edgeAlpha);
  }
`;

const FRONT_CUTAWAY_VERTEX = `
  attribute float aSpan;
  uniform float uTime;

  varying vec2 vUv;
  varying float vSpan;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vSpan = aSpan;
    vec3 pos = position;
    if (uv.y > 0.95 && aSpan > 0.02) {
      pos.y += sin(pos.x * 7.5 + uTime * 2.2) * 0.0045;
    }
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FRONT_CUTAWAY_FRAGMENT = `
  uniform float uTime;
  uniform float uDayFactor;
  uniform float uFreeze;
  uniform vec2 uResolution;
  uniform vec3 uSunColor;
  uniform sampler2D uNormalMap;
  uniform sampler2D tRefraction;

  varying vec2 vUv;
  varying float vSpan;
  varying vec3 vWorldPos;

  float cHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    if (vSpan < 0.006) discard;

    // Sample refracted scene behind aquarium glass cross-section smoothly without noisy edge artifacts
    vec2 screenUv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
    vec2 waveN = texture2D(uNormalMap, vec2(vWorldPos.x * 0.55 + uTime * 0.04, vWorldPos.y * 1.4 - uTime * 0.03)).xy * 2.0 - 1.0;
    float safeMask = smoothstep(0.02, 0.16, vSpan) * smoothstep(0.04, 0.16, vUv.y) * smoothstep(1.0, 0.94, vUv.y);
    vec2 refrUv = clamp(screenUv + waveN * 0.006 * safeMask * (1.0 - uFreeze * 0.8), vec2(0.003), vec2(0.997));
    vec3 refrCol = texture2D(tRefraction, refrUv).rgb;

    // Silky glacial emerald-teal optical depth volume
    float localDepth = mix(0.72, 0.18, pow(vUv.y, 0.72)) * clamp(vSpan * 1.65, 0.25, 1.0);
    vec3 transmittance = exp(-vec3(2.85, 0.82, 0.56) * localDepth);
    vec3 bodyDay = mix(vec3(0.022, 0.14, 0.20), vec3(0.065, 0.34, 0.40), pow(vUv.y, 0.65));
    vec3 bodyNight = vec3(0.008, 0.036, 0.058);
    vec3 bodyCol = mix(bodyNight, bodyDay * mix(vec3(1.0), uSunColor, 0.25), uDayFactor);

    vec3 col = mix(refrCol * transmittance + bodyCol * (1.0 - transmittance), bodyCol, 0.24);
    col *= mix(0.72, 1.0, smoothstep(0.0, 0.12, vUv.y));

    // Subtle descending underwater caustic light shafts
    float ray1 = sin(vWorldPos.x * 8.5 + uTime * 1.4) * cos(vWorldPos.x * 5.2 - uTime * 1.1);
    float ray = pow(abs(ray1), 2.8) * smoothstep(0.18, 0.94, vUv.y);
    col += uSunColor * vec3(0.09, 0.22, 0.26) * ray * uDayFactor * (1.0 - uFreeze * 0.85);

    // Fine suspended micro-bubbles
    vec2 bCell = floor(vec2(vWorldPos.x * 48.0, vWorldPos.y * 48.0 - uTime * 0.7));
    float bRnd = cHash(bCell);
    float bubble = step(0.992, bRnd) * smoothstep(0.24, 0.92, vUv.y) * (1.0 - uFreeze);
    col += vec3(0.32, 0.52, 0.58) * bubble * mix(0.25, 0.55, uDayFactor);

    // Glass-water meniscus TIR band + crisp water-line edge matching horizontal lake
    float tirBand = smoothstep(0.88, 0.935, vUv.y) * (1.0 - smoothstep(0.95, 0.98, vUv.y));
    col *= mix(1.0, 0.68, tirBand * 0.75);

    float meniscus = smoothstep(0.955, 0.996, vUv.y);
    vec3 menCol = mix(vec3(0.12, 0.22, 0.28), vec3(0.56, 0.84, 0.90), uDayFactor);
    col = mix(col, menCol, meniscus * 0.74);

    if (uFreeze > 0.01) {
      vec3 iceLip = mix(vec3(0.24, 0.34, 0.42), vec3(0.76, 0.87, 0.94), uDayFactor);
      col = mix(col, iceLip, uFreeze * smoothstep(0.76, 0.99, vUv.y) * 0.82);
    }

    float edgeAlpha = smoothstep(0.006, 0.024, vSpan);
    gl_FragColor = vec4(col, edgeAlpha);
  }
`;

const WATERFALL_LIQUID_VERTEX = `
  uniform float uTime;
  uniform float uFlowSpeed;
  uniform float uFreeze;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalW;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float edgeMask = smoothstep(0.0, 0.22, uv.x) * smoothstep(1.0, 0.78, uv.x);
    float spd = uFlowSpeed * (1.0 - uFreeze * 0.80);
    pos.y += sin(uv.y * 18.0 + uTime * 7.5 * spd + uv.x * 6.0) * 0.004 * edgeMask;

    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATERFALL_LIQUID_FRAGMENT = `
  uniform float uTime;
  uniform float uFlowSpeed;
  uniform float uFreeze;
  uniform float uDayFactor;
  uniform float uIsDrop;
  uniform vec4 uRapidsRocks[4];
  uniform vec2 uResolution;
  uniform vec3 uSunDir;
  uniform vec3 uMoonDir;
  uniform vec3 uSunColor;
  uniform sampler2D uNormalMap;
  uniform sampler2D tRefraction;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalW;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    float spd = uFlowSpeed * (1.0 - uFreeze * 0.78);
    float fallT = 1.0 - vUv.y;
    // Organic irregular side erosion & droplet breakup so waterfall & stream never look like straight strips
    float edgeBreak = (noise(vec2(vUv.x * 6.5, vUv.y * 7.5 + uTime * (2.6 + fallT * 1.4) * spd)) - 0.5) * mix(0.18, 0.28, uIsDrop);
    float sideCoord = clamp(vUv.x + edgeBreak, 0.0, 1.0);
    float sideFade = smoothstep(0.03, mix(0.24, 0.30, uIsDrop), sideCoord)
                   * smoothstep(0.97, mix(0.76, 0.70, uIsDrop), sideCoord);
    float topFeather = mix(
      smoothstep(1.0, 0.90, vUv.y),
      smoothstep(0.99, 0.80, vUv.y + (noise(vec2(vUv.x * 14.0, uTime * 1.6)) - 0.5) * 0.14),
      uIsDrop
    );
    float bottomFeather = mix(smoothstep(0.0, 0.22, vUv.y), smoothstep(0.0, 0.06, vUv.y), uIsDrop);
    float mask = sideFade * topFeather * bottomFeather;
    if (mask < 0.02) discard;

    // Gravitational acceleration along vertical drop: stretches and speeds ripples downward
    float accel = mix(1.0, 1.0 + fallT * 1.25, uIsDrop);
    vec2 rUv1 = vec2(vUv.x * 2.8, vUv.y * mix(5.5, 4.2, uIsDrop) + uTime * 1.65 * accel * spd);
    vec2 rUv2 = vec2(vUv.x * 5.2 + 0.37, vUv.y * mix(9.0, 7.2, uIsDrop) + uTime * 2.55 * accel * spd);
    vec3 tn1 = texture2D(uNormalMap, rUv1).xyz * 2.0 - 1.0;
    vec3 tn2 = texture2D(uNormalMap, rUv2).xyz * 2.0 - 1.0;
    vec2 flowGrad = (tn1.xy * 0.58 + tn2.xy * 0.42) * (0.54 - uFreeze * 0.36);

    vec3 N = normalize(vNormalW + vec3(flowGrad.x * 0.52, flowGrad.y * 0.30, flowGrad.x * 0.28));
    vec3 V = normalize(cameraPosition - vWorldPos);
    float NdotV = clamp(dot(N, V), 0.05, 1.0);

    // Crystal-clear refraction of rocky gorge & streambed pebbles directly underneath
    vec2 screenUv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
    vec2 refrUv = clamp(screenUv + flowGrad * mix(0.020, 0.028, uIsDrop) * mask, vec2(0.003), vec2(0.997));
    vec3 behindCol = texture2D(tRefraction, refrUv).rgb;

    float channelDepth = sin(sideCoord * 3.14159) * mix(0.18, 0.24, uIsDrop);
    vec3 trans = exp(-vec3(2.7, 0.85, 0.56) * channelDepth * 1.85);
    vec3 scatterDay = vec3(0.06, 0.29, 0.35) * mix(vec3(1.0), uSunColor, 0.25);
    vec3 scatterNight = vec3(0.012, 0.044, 0.066);
    vec3 scatterCol = mix(scatterNight, scatterDay, uDayFactor);
    vec3 waterCol = behindCol * trans + scatterCol * (1.0 - trans);

    float foamAmt = 0.0;
    float bubbleNoise = noise(vec2(vWorldPos.x * 32.0, vWorldPos.z * 32.0 - uTime * 3.8 * spd)) * 0.6
                      + noise(vec2(vWorldPos.x * 54.0 + 4.1, vWorldPos.z * 54.0 - uTime * 5.4 * spd)) * 0.4;

    if (uIsDrop > 0.5) {
      // Clear glassy crest transitioning into aerated, gravity-stretched curtains & frothy plunge cushion
      float warp = noise(vec2(vUv.x * 7.5, vUv.y * 4.5 + uTime * 2.4 * spd)) * 0.45;
      float strand1 = noise(vec2(vUv.x * 18.0 + warp, vUv.y * 3.6 + uTime * 5.4 * accel * spd));
      float strand2 = noise(vec2(vUv.x * 36.0 - warp * 1.2, vUv.y * 7.5 + uTime * 8.2 * accel * spd));
      float droplets = noise(vec2(vUv.x * 58.0 + warp, vUv.y * 16.0 + uTime * 11.0 * spd));
      float aeration = smoothstep(0.08, 0.85, fallT);
      float midBounce = exp(-pow((vUv.y - 0.46) / 0.11, 2.0)) * 0.34;
      float plungeBoil = smoothstep(0.32, 0.0, vUv.y) * 0.68;
      float combined = strand1 * 0.50 + strand2 * 0.34 + droplets * 0.16;
      foamAmt = smoothstep(0.42, 0.80, combined * (0.45 + 0.65 * aeration) + midBounce + plungeBoil) * 0.84;
      // Modulate alpha with lacy curtain breakup so water splits into natural rivulets
      mask *= clamp(0.42 + combined * 0.78 + plungeBoil * 0.5, 0.0, 1.0);
    } else {
      // Sloped mountain stream: stepped whitewater riffles + bow waves & turbulent V-wakes around 4 boulders
      vec2 flowDir = normalize(vec2(0.28, 1.0));
      vec2 crossDir = vec2(-flowDir.y, flowDir.x);
      float rockWake = 0.0;
      for (int i = 0; i < 4; i++) {
        vec4 rk = uRapidsRocks[i];
        vec2 rel = vWorldPos.xz - rk.xy;
        float along = dot(rel, flowDir);
        float across = abs(dot(rel, crossDir));
        float bow = exp(-pow((along + rk.z * 0.55) / 0.055, 2.0)) * exp(-pow(across / (rk.z * 1.05), 2.0));
        float vWidth = rk.z * (0.68 + max(0.0, along) * 1.55);
        float tail = smoothstep(-0.02, 0.03, along) * exp(-max(0.0, along) * 8.2) * exp(-pow(across / max(vWidth, 0.045), 2.0));
        rockWake = max(rockWake, (bow * 0.78 + tail * 0.92) * smoothstep(0.18, 0.72, bubbleNoise));
      }

      // Stepped cascade riffles across natural incline + braided flow threads
      float riffleWave = 0.5 + 0.5 * sin(vUv.y * 22.0 + uTime * 3.2 * spd + (bubbleNoise - 0.5) * 4.5);
      float riffleFoam = smoothstep(0.68, 0.96, riffleWave) * smoothstep(0.32, 0.76, bubbleNoise) * 0.36;
      float edgeBand = 1.0 - smoothstep(0.08, 0.36, abs(sideCoord - 0.5) * 2.0);
      float edgeFoam = edgeBand * smoothstep(0.46, 0.82, bubbleNoise) * 0.52;
      float topPlunge = smoothstep(0.76, 1.0, vUv.y) * smoothstep(0.22, 0.72, bubbleNoise) * 0.85;
      foamAmt = clamp(rockWake * 0.82 + riffleFoam + edgeFoam + topPlunge, 0.0, 0.88);
    }

    vec3 foamCol = vec3(0.90, 0.96, 0.99) * mix(0.28, 0.98, uDayFactor) * mix(vec3(1.0), uSunColor, 0.20);
    waterCol = mix(waterCol, foamCol, foamAmt * (1.0 - uFreeze * 0.65));

    // Fresnel + Sun/Moon rushing glints
    float fresnel = 0.02 + 0.98 * pow(1.0 - NdotV, 4.2);
    waterCol += vec3(0.22, 0.34, 0.40) * fresnel * uDayFactor * 0.44;

    vec3 Hs = normalize(V + normalize(uSunDir));
    waterCol += uSunColor * pow(max(dot(N, Hs), 0.0), 140.0) * 1.45 * uDayFactor;
    vec3 Hm = normalize(V + normalize(uMoonDir));
    waterCol += vec3(0.75, 0.88, 1.08) * pow(max(dot(N, Hm), 0.0), 120.0) * 0.48 * (1.0 - uDayFactor);

    // Glacial frozen cascade
    if (uFreeze > 0.01) {
      vec3 iceCol = vec3(0.68, 0.82, 0.92) * mix(0.32, 0.94, uDayFactor);
      waterCol = mix(waterCol, iceCol, uFreeze * (0.58 + 0.24 * bubbleNoise));
    }

    gl_FragColor = vec4(waterCol, clamp(mask, 0.0, 0.96));
  }
`;

const WATERFALL_VERTEX_SHADER = `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uFlowSpeed;

  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.y += sin(uv.y * 16.0 + uTime * 8.0 * uFlowSpeed + uv.x * 6.0) * 0.004;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const WATERFALL_SPRAY_FRAGMENT_SHADER = `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uFlowSpeed;
  uniform float uFreeze;
  uniform float uDayFactor;
  uniform float uIsDrop;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    float speed = uFlowSpeed * (1.0 - uFreeze * 0.72);
    float fallT = 1.0 - vUv.y;
    float accel = mix(1.0, 1.0 + fallT * 1.15, uIsDrop);
    float warp = (noise(vec2(vUv.x * 8.0, vUv.y * 5.0 + uTime * 2.2 * speed)) - 0.5) * 0.35;
    float fil1 = noise(vec2(vUv.x * 20.0 + warp, vUv.y * 4.5 + uTime * 5.6 * accel * speed));
    float fil2 = noise(vec2(vUv.x * 44.0 - warp, vUv.y * 10.5 + uTime * 8.4 * accel * speed));
    float streaks = fil1 * 0.56 + fil2 * 0.44;

    float edgeFade = smoothstep(0.04, 0.28, vUv.x + warp * 0.35) * smoothstep(0.96, 0.72, vUv.x + warp * 0.35);
    float topFeather = mix(smoothstep(1.0, 0.88, vUv.y), smoothstep(1.0, 0.82, vUv.y), uIsDrop);
    float endFeather = smoothstep(0.02, 0.16, vUv.y);
    float mistBase = uIsDrop * smoothstep(0.34, 0.0, vUv.y) * 0.42;
    float spray = smoothstep(mix(0.62, 0.50, uIsDrop), 0.86, streaks + mistBase);

    vec3 foamCol = vec3(0.92, 0.97, 1.0) * mix(0.30, 0.98, uDayFactor);
    vec3 iceCol = vec3(0.74, 0.85, 0.92) * mix(0.34, 0.94, uDayFactor);
    vec3 col = mix(foamCol, iceCol, uFreeze * 0.85);

    float alpha = edgeFade * topFeather * endFeather * max(spray * mix(0.34, 0.58, uIsDrop), uFreeze * 0.36 * streaks);
    if (alpha < 0.02) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

const RAINBOW_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RAINBOW_FRAGMENT_SHADER = `
  uniform float uOpacity;
  uniform float uTime;
  varying vec2 vUv;

  vec3 spectral(float t) {
    // Soft natural violet -> blue -> cyan -> green -> yellow -> orange -> red
    vec3 c = 0.5 + 0.5 * cos(6.28318 * (t * 0.78 + vec3(0.0, 0.33, 0.67)));
    return pow(clamp(c, 0.0, 1.0), vec3(1.15));
  }

  void main() {
    if (uOpacity < 0.005) discard;
    float arcFade = smoothstep(0.0, 0.24, vUv.x) * smoothstep(1.0, 0.76, vUv.x);
    float bandFade = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.78, vUv.y);
    float shimmer = 0.88 + 0.12 * sin(uTime * 1.4 + vUv.x * 6.0);
    vec3 col = spectral(1.0 - vUv.y);
    float a = arcFade * bandFade * uOpacity * shimmer;
    if (a < 0.004) discard;
    gl_FragColor = vec4(col, a);
  }
`;

export function createWaterSystem(assets) {
  const group = new THREE.Group();
  group.name = 'WaterSystem';

  const rtParams = {
    type: THREE.UnsignedByteType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: true,
    generateMipmaps: false,
  };
  const refractionRT = new THREE.WebGLRenderTarget(640, 400, rtParams);
  const reflectionRT = new THREE.WebGLRenderTarget(256, 256, rtParams);

  const ripples = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0, 0, -100, 0));
  let rippleIndex = 0;
  let elapsed = 0;
  let flowMode = 1;
  const flowSpeeds = [0.55, 1.0, 1.65];

  const sharedUniforms = {
    uTime: { value: 0 },
    uFlowSpeed: { value: 1.0 },
    uFreeze: { value: 0.0 },
    uDayFactor: { value: 1.0 },
    uMirrorValid: { value: 1.0 },
    uResolution: { value: new THREE.Vector2(1280, 800) },
    uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.4) },
    uMoonDir: { value: new THREE.Vector3(-0.3, 0.7, 0.5) },
    uSunColor: { value: new THREE.Color('#fff5e6') },
    uSkyColor: { value: new THREE.Color('#97c1e2') },
    uRipples: { value: ripples },
    uNormalMap: { value: assets.waterNormal },
    tRefraction: { value: refractionRT.texture },
    tReflection: { value: reflectionRT.texture },
    uTextureMatrix: { value: new THREE.Matrix4() },
  };

  function createLakeShaderMaterial(isSwamp) {
    return new THREE.ShaderMaterial({
      vertexShader: LAKE_VERTEX_SHADER,
      fragmentShader: LAKE_FRAGMENT_SHADER,
      uniforms: {
        ...sharedUniforms,
        uIsSwamp: { value: isSwamp ? 1.0 : 0.0 },
      },
      transparent: true,
      depthWrite: false,
    });
  }

  function buildClippedWaterPlane(minX, maxX, minZ, maxZ, levelY, mat, name) {
    const segX = 44;
    const segZ = 32;
    const geo = new THREE.PlaneGeometry(maxX - minX, maxZ - minZ, segX, segZ);
    geo.rotateX(-Math.PI / 2);
    geo.translate((minX + maxX) / 2, levelY, (minZ + maxZ) / 2);

    const pos = geo.attributes.position;
    const depths = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      depths[i] = levelY - getTerrainHeight(x, z);
    }
    geo.setAttribute('aDepth', new THREE.BufferAttribute(depths, 1));

    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = name;
    mesh.renderOrder = 2;
    mesh.userData.skipGTAO = true;
    return mesh;
  }

  // 1. Optical Refracting + Reflecting Alpine Lake
  const streamMesh = buildClippedWaterPlane(
    -1.15,
    3.05,
    0.65,
    TANK_HALF_D - 0.012,
    WATER_LEVEL,
    createLakeShaderMaterial(false),
    'StreamWater'
  );
  group.add(streamMesh);

  // 2. Front-Glass Aquarium Refracting Water Cross-Section Slice
  let cutMesh;
  {
    const segX = 64;
    const minX = -0.8;
    const maxX = 2.95;
    const zFront = TANK_HALF_D - 0.012;
    const positions = [];
    const uvs = [];
    const spans = [];
    const indices = [];

    for (let i = 0; i <= segX; i++) {
      const t = i / segX;
      const x = minX + t * (maxX - minX);
      const groundY = getTerrainHeight(x, TANK_HALF_D);
      const span = Math.max(0, WATER_LEVEL - groundY);
      const botY = WATER_LEVEL - span;

      positions.push(x, WATER_LEVEL, zFront);
      positions.push(x, botY, zFront);
      uvs.push(t, 1.0);
      uvs.push(t, 0.0);
      spans.push(span, span);
    }
    for (let i = 0; i < segX; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }

    const cutGeo = new THREE.BufferGeometry();
    cutGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    cutGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    cutGeo.setAttribute('aSpan', new THREE.Float32BufferAttribute(spans, 1));
    cutGeo.setIndex(indices);

    const cutMat = new THREE.ShaderMaterial({
      vertexShader: FRONT_CUTAWAY_VERTEX,
      fragmentShader: FRONT_CUTAWAY_FRAGMENT,
      uniforms: sharedUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    cutMesh = new THREE.Mesh(cutGeo, cutMat);
    cutMesh.name = 'FrontWaterCutaway';
    cutMesh.renderOrder = 3;
    cutMesh.userData.skipGTAO = true;
    group.add(cutMesh);
  }

  // 3. Optical Right Swamp Cove
  const swampMesh = buildClippedWaterPlane(
    1.45,
    3.35,
    -0.65,
    1.25,
    SWAMP_LEVEL,
    createLakeShaderMaterial(true),
    'SwampWater'
  );
  group.add(swampMesh);

  // 4. Two-Layer Optical Refracting Waterfall + Ground-Hugging Mountain Rapids
  const waterfallGroup = new THREE.Group();
  waterfallGroup.name = 'WaterfallGroup';

  const rapidsRockCoords = [
    [-0.13, -0.44, 0.13, 0.8],
    [0.05, -0.06, 0.14, 2.1],
    [-0.03, 0.34, 0.12, 1.4],
    [0.19, 0.72, 0.15, 2.8],
  ];
  const rapidsRocksUniform = rapidsRockCoords.map(([rx, rz]) => new THREE.Vector4(rx, rz, 0.085, 1.0));

  function createFlowMaterial(isDrop, isSpray) {
    return new THREE.ShaderMaterial({
      vertexShader: isSpray ? WATERFALL_VERTEX_SHADER : WATERFALL_LIQUID_VERTEX,
      fragmentShader: isSpray ? WATERFALL_SPRAY_FRAGMENT_SHADER : WATERFALL_LIQUID_FRAGMENT,
      uniforms: {
        ...sharedUniforms,
        uIsDrop: { value: isDrop ? 1.0 : 0.0 },
        uRapidsRocks: { value: rapidsRocksUniform },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  }

  const dropLiquidMat = createFlowMaterial(true, false);
  const dropSprayMat = createFlowMaterial(true, true);
  const rapidsLiquidMat = createFlowMaterial(false, false);
  const rapidsSprayMat = createFlowMaterial(false, true);

  function buildCurveRibbon(curve, widthStart, widthEnd, mat, yLift = 0, renderOrder = 3, hugTerrain = false, archDepth = 0) {
    const segY = hugTerrain ? 32 : 28;
    const segX = hugTerrain ? 12 : 12;
    const geo = new THREE.BufferGeometry();
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let iy = 0; iy <= segY; iy++) {
      const t = iy / segY;
      const v = 1 - t;
      const pt = curve.getPointAt(t);
      const tang = curve.getTangentAt(t);
      const side = new THREE.Vector3(-tang.z, 0, tang.x).normalize();
      const outNormal = new THREE.Vector3().crossVectors(side, tang).normalize();
      if (outNormal.z < 0 && !hugTerrain) outNormal.negate();
      const wScale = THREE.MathUtils.lerp(widthStart, widthEnd, Math.pow(t, 0.85));

      for (let ix = 0; ix <= segX; ix++) {
        const u = ix / segX;
        const offset = (u - 0.5) * wScale;
        const arch = archDepth > 0 ? Math.sin(u * Math.PI) * archDepth * (0.55 + 0.45 * Math.sin(t * Math.PI)) : 0;
        const vx = pt.x + side.x * offset + outNormal.x * arch;
        const vz = pt.z + side.z * offset + outNormal.z * arch;
        let vy = pt.y + yLift + outNormal.y * arch;
        if (hugTerrain) {
          vy = Math.max(getTerrainHeight(vx, vz) + 0.014, pt.y) + yLift;
        }
        positions.push(vx, vy, vz);
        uvs.push(u, v);
      }
    }

    for (let iy = 0; iy < segY; iy++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iy * (segX + 1) + ix;
        const b = a + 1;
        const c = a + (segX + 1);
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.name = 'WaterfallRibbon';
    m.renderOrder = renderOrder;
    m.userData.skipGTAO = true;
    return m;
  }

  // Main cambered 3D parabolic mountain waterfall with subtle mid-cliff ledge bounce
  const dropCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.20, 2.28, -1.20),
    new THREE.Vector3(-0.19, 2.18, -1.03),
    new THREE.Vector3(-0.18, 1.85, -0.90),
    new THREE.Vector3(-0.17, 1.48, -0.76),
  ]);
  const dropLiquidMesh = buildCurveRibbon(dropCurve, 0.16, 0.30, dropLiquidMat, 0.0, 3, false, 0.048);
  const dropSprayMesh = buildCurveRibbon(dropCurve, 0.19, 0.34, dropSprayMat, 0.012, 4, false, 0.068);
  waterfallGroup.add(dropLiquidMesh, dropSprayMesh);

  // Slender right veil trickle splitting over granite notch
  const sideDropCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.04, 2.18, -1.10),
    new THREE.Vector3(-0.02, 2.10, -0.97),
    new THREE.Vector3(0.00, 1.82, -0.86),
    new THREE.Vector3(0.02, 1.47, -0.74),
  ]);
  const sideDropLiquidMesh = buildCurveRibbon(sideDropCurve, 0.045, 0.10, dropLiquidMat, 0.002, 3, false, 0.022);
  const sideDropSprayMesh = buildCurveRibbon(sideDropCurve, 0.06, 0.12, dropSprayMat, 0.014, 4, false, 0.032);
  waterfallGroup.add(sideDropLiquidMesh, sideDropSprayMesh);

  // Delicate left cliff mist-thread framing main drop
  const leftDropCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.31, 2.12, -1.08),
    new THREE.Vector3(-0.32, 2.04, -0.96),
    new THREE.Vector3(-0.31, 1.78, -0.86),
    new THREE.Vector3(-0.29, 1.48, -0.76),
  ]);
  const leftDropLiquidMesh = buildCurveRibbon(leftDropCurve, 0.038, 0.085, dropLiquidMat, 0.002, 3, false, 0.018);
  waterfallGroup.add(leftDropLiquidMesh);

  // Curated flanking cleft & shoreline stones (decluttered from 15 -> 7; removed lid rock over waterfall lip)
  const dryRockSpecs = [
    [-0.38, -1.06, 0.18, 0.5, -0.02],
    [0.07, -1.02, 0.17, 1.9, -0.02],
    [-2.78, 1.72, 0.22, 1.2, 0],
    [-0.56, -0.68, 0.24, 0.7, 0],
    [0.34, -0.58, 0.22, 1.8, 0],
    [2.32, 1.38, 0.24, 2.2, 0],
    [1.82, -0.16, 0.22, 1.9, 0],
  ];
  const dryRockMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    normalMap: assets.pbr.cliffSide.normalMap,
    normalScale: new THREE.Vector2(1.35, 1.35),
    roughnessMap: assets.pbr.cliffSide.roughnessMap,
    color: '#5b5a56',
    roughness: 0.87,
    metalness: 0.03,
  });
  const dryRockInstanced = new THREE.InstancedMesh(assets.rockGeometry, dryRockMat, dryRockSpecs.length);
  dryRockInstanced.castShadow = false;
  dryRockInstanced.receiveShadow = true;
  const rDummy = new THREE.Object3D();
  for (let i = 0; i < dryRockSpecs.length; i++) {
    const [bx, bz, th, ry, lift] = dryRockSpecs[i];
    const baseY = i < 2 ? Math.max(getTerrainHeight(bx, bz), 2.08) - th * 0.45 + lift : getTerrainHeight(bx, bz) - th * 0.40;
    rDummy.position.set(bx, baseY, bz);
    rDummy.rotation.set(0, ry, 0);
    rDummy.scale.setScalar(th);
    rDummy.updateMatrix();
    dryRockInstanced.setMatrixAt(i, rDummy.matrix);
  }
  dryRockInstanced.instanceMatrix.needsUpdate = true;
  group.add(dryRockInstanced);

  const rapidsCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, 1.50, -0.78),
    new THREE.Vector3(-0.15, Math.max(getTerrainHeight(-0.15, -0.36) + 0.018, 1.31), -0.36),
    new THREE.Vector3(0.02, Math.max(getTerrainHeight(0.02, 0.10) + 0.018, 1.19), 0.10),
    new THREE.Vector3(0.11, Math.max(getTerrainHeight(0.11, 0.56) + 0.018, 1.11), 0.56),
    new THREE.Vector3(0.32, WATER_LEVEL + 0.008, 1.05),
  ]);
  const rapidsLiquidMesh = buildCurveRibbon(rapidsCurve, 0.28, 0.50, rapidsLiquidMat, 0.0, 3, true);
  const rapidsSprayMesh = buildCurveRibbon(rapidsCurve, 0.30, 0.52, rapidsSprayMat, 0.015, 4, true);
  waterfallGroup.add(rapidsLiquidMesh, rapidsSprayMesh);

  // 4 wet river-granite mid-rapids rocks splitting flow (instanced, shader handles bow wave + V-wake foam)
  const wetRockMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    normalMap: assets.pbr.cliffSide.normalMap,
    normalScale: new THREE.Vector2(1.4, 1.4),
    roughnessMap: assets.pbr.cliffSide.roughnessMap,
    color: '#464e50',
    roughness: 0.26,
    metalness: 0.06,
  });
  const wetRockInstanced = new THREE.InstancedMesh(assets.rockGeometry, wetRockMat, rapidsRockCoords.length);
  wetRockInstanced.castShadow = false;
  wetRockInstanced.receiveShadow = true;
  for (let i = 0; i < rapidsRockCoords.length; i++) {
    const [rx, rz, targetH, rotY] = rapidsRockCoords[i];
    const ry = getTerrainHeight(rx, rz);
    rDummy.position.set(rx, ry - targetH * 0.26, rz);
    rDummy.rotation.set(0, rotY, 0);
    rDummy.scale.setScalar(targetH);
    rDummy.updateMatrix();
    wetRockInstanced.setMatrixAt(i, rDummy.matrix);
  }
  wetRockInstanced.instanceMatrix.needsUpdate = true;
  group.add(wetRockInstanced);

  // Winter waterfall icicles
  const icicleGroup = new THREE.Group();
  icicleGroup.name = 'WaterfallIcicles';
  const icicleMat = new THREE.MeshPhysicalMaterial({
    color: '#dff2ff',
    transparent: true,
    opacity: 0.85,
    roughness: 0.08,
    clearcoat: 1.0,
  });
  const iciclePositions = [
    [-0.28, 2.20, -0.98, 0.26],
    [-0.20, 2.22, -0.96, 0.32],
    [-0.12, 2.20, -0.98, 0.25],
    [-0.24, 1.54, -0.76, 0.24],
    [-0.12, 1.54, -0.76, 0.24],
  ];
  const icicleMeshes = [];
  for (const [ix, iy, iz, len] of iciclePositions) {
    const ic = new THREE.Mesh(new THREE.ConeGeometry(0.032, len, 7), icicleMat);
    ic.position.set(ix, iy - len * 0.45, iz);
    ic.rotation.x = Math.PI;
    ic.name = 'WaterfallIcicle';
    ic.userData.skipGTAO = true;
    icicleGroup.add(ic);
    icicleMeshes.push(ic);
  }
  let icicleRegrow = 1.0;
  waterfallGroup.add(icicleGroup);
  group.add(waterfallGroup);

  // 6. Fine Waterfall Ballistic Splash Droplets + Billowing Plunge Mist Plumes + Sun-Mist Rainbow
  const splashCount = 72;
  const splashGeo = new THREE.BufferGeometry();
  const splashPos = new Float32Array(splashCount * 3);
  const splashData = [];
  for (let i = 0; i < splashCount; i++) {
    splashData.push({
      tier: i % 3, // 0: main plunge ledge, 1: lake entry boil, 2: mid-cliff bounce spray
      age: Math.random(),
      vx: (Math.random() - 0.5) * 0.44,
      vy: 0.22 + Math.random() * 0.42,
      vz: 0.08 + (Math.random() - 0.35) * 0.42,
    });
  }
  splashGeo.setAttribute('position', new THREE.BufferAttribute(splashPos, 3));
  const splashMat = new THREE.PointsMaterial({
    map: assets.softGlow,
    color: '#f2f9ff',
    size: 0.16,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  const splashPoints = new THREE.Points(splashGeo, splashMat);
  splashPoints.renderOrder = 5;
  group.add(splashPoints);

  // Soft billowing plunge-pool mist plumes softening waterfall impact & lake entry
  const plungePlumes = [];
  const plumeSpecs = [
    [-0.17, 1.50, -0.74, 0.56, 0.34, 0.0],
    [-0.08, 1.56, -0.68, 0.48, 0.30, 1.6],
    [-0.26, 1.54, -0.72, 0.42, 0.28, 3.1],
    [0.28, WATER_LEVEL + 0.06, 1.04, 0.54, 0.26, 2.2],
    [0.36, WATER_LEVEL + 0.08, 1.10, 0.44, 0.22, 4.4],
  ];
  for (const [px, py, pz, sx, sy, ph] of plumeSpecs) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: assets.softGlow,
        color: '#eef7ff',
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    );
    sp.position.set(px, py, pz);
    sp.scale.set(sx, sy, 1);
    sp.renderOrder = 5;
    sp.userData = { bx: px, by: py, bz: pz, sx, sy, phase: ph, skipGTAO: true };
    group.add(sp);
    plungePlumes.push(sp);
  }

  // Delicate sun-mist rainbow arc shimmering over the waterfall plunge pool on sunny days
  const rainbowUniforms = {
    uOpacity: { value: 0.0 },
    uTime: { value: 0.0 },
  };
  const rainbowGeo = new THREE.RingGeometry(0.32, 0.44, 28, 1, Math.PI * 0.08, Math.PI * 0.84);
  const rPos = rainbowGeo.attributes.position;
  const rUv = rainbowGeo.attributes.uv;
  for (let i = 0; i < rPos.count; i++) {
    const rx = rPos.getX(i);
    const ry = rPos.getY(i);
    const rad = Math.hypot(rx, ry);
    const ang = Math.atan2(ry, rx);
    const u = THREE.MathUtils.clamp((ang - Math.PI * 0.08) / (Math.PI * 0.84), 0, 1);
    const v = THREE.MathUtils.clamp((rad - 0.32) / 0.12, 0, 1);
    rUv.setXY(i, u, v);
  }
  const rainbowMat = new THREE.ShaderMaterial({
    vertexShader: RAINBOW_VERTEX_SHADER,
    fragmentShader: RAINBOW_FRAGMENT_SHADER,
    uniforms: rainbowUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const rainbowMesh = new THREE.Mesh(rainbowGeo, rainbowMat);
  rainbowMesh.position.set(-0.14, 1.48, -0.64);
  rainbowMesh.rotation.set(-0.10, 0.24, 0.04);
  rainbowMesh.renderOrder = 6;
  rainbowMesh.userData.skipGTAO = true;
  group.add(rainbowMesh);
  let rainbowBoost = 0;

  // 7. Right Swamp Cove Bubbles
  const bubbleCount = 12;
  const bubbleGeo = new THREE.SphereGeometry(0.026, 8, 8);
  const bubbleMat = new THREE.MeshPhysicalMaterial({
    color: '#b6cbb4',
    transparent: true,
    opacity: 0.55,
    roughness: 0.1,
    clearcoat: 1.0,
  });
  const bubbles = [];
  for (let i = 0; i < bubbleCount; i++) {
    const angle = (i / bubbleCount) * Math.PI * 2;
    const rad = 0.14 + Math.random() * 0.42;
    const b = new THREE.Mesh(bubbleGeo, bubbleMat);
    b.userData = {
      bx: 2.45 + Math.cos(angle) * rad,
      bz: 0.32 + Math.sin(angle) * rad * 0.85,
      phase: Math.random() * 5,
      speed: 0.55 + Math.random() * 0.6,
      skipGTAO: true,
    };
    b.position.set(b.userData.bx, SWAMP_LEVEL, b.userData.bz);
    b.renderOrder = 4;
    group.add(b);
    bubbles.push(b);
  }

  // Water surfaces hidden during refraction/reflection offscreen renders
  const waterSurfaces = [
    streamMesh,
    swampMesh,
    cutMesh,
    dropLiquidMesh,
    dropSprayMesh,
    sideDropLiquidMesh,
    sideDropSprayMesh,
    leftDropLiquidMesh,
    rapidsLiquidMesh,
    rapidsSprayMesh,
    splashPoints,
    rainbowMesh,
    ...plungePlumes,
  ];

  // Offscreen planar mirror reflection math state
  const mirrorCamera = new THREE.PerspectiveCamera();
  const mirrorPlane = new THREE.Plane();
  const mirrorNormal = new THREE.Vector3(0, 1, 0);
  const mirrorWorldPosition = new THREE.Vector3(0, WATER_LEVEL, 0);
  const cameraWorldPosition = new THREE.Vector3();
  const rotationMatrix = new THREE.Matrix4();
  const lookAtPosition = new THREE.Vector3();
  const viewVec = new THREE.Vector3();
  const targetVec = new THREE.Vector3();
  const textureMatrix = new THREE.Matrix4();
  const clipPlane = new THREE.Vector4();
  const qVec = new THREE.Vector4();
  const drawBufSize = new THREE.Vector2();
  const clipBias = 0.005;
  let rtScale = 0.5;
  let skipCloudsInReflection = true;
  let reflInterval = 2;
  let reflFrameCounter = 0;

  function setQuality(mode) {
    const isHigh = mode === 'high';
    const isLow = mode === 'low';
    rtScale = isHigh ? 0.65 : isLow ? 0.35 : 0.5;
    skipCloudsInReflection = !isHigh;
    reflInterval = isLow ? 3 : 2;
    const reflDim = isHigh ? 384 : isLow ? 128 : 256;
    if (reflectionRT.width !== reflDim) {
      reflectionRT.setSize(reflDim, reflDim);
    }
    if (drawBufSize.x > 1 && drawBufSize.y > 1) {
      refractionRT.setSize(
        Math.max(2, Math.floor(drawBufSize.x * rtScale)),
        Math.max(2, Math.floor(drawBufSize.y * rtScale))
      );
    }
  }

  function resize(width, height, dpr = 1) {
    const rw = Math.max(2, Math.floor(width * dpr));
    const rh = Math.max(2, Math.floor(height * dpr));
    drawBufSize.set(rw, rh);
    refractionRT.setSize(Math.max(2, Math.floor(rw * rtScale)), Math.max(2, Math.floor(rh * rtScale)));
    sharedUniforms.uResolution.value.set(rw, rh);
  }

  function renderWaterPasses(renderer, scene, camera, glassGroup = null, cloudsGroup = null, extraHideList = []) {
    renderer.getDrawingBufferSize(drawBufSize);
    if (drawBufSize.x > 1 && drawBufSize.y > 1) {
      const targetW = Math.max(2, Math.floor(drawBufSize.x * rtScale));
      const targetH = Math.max(2, Math.floor(drawBufSize.y * rtScale));
      if (refractionRT.width !== targetW || refractionRT.height !== targetH) {
        refractionRT.setSize(targetW, targetH);
      }
      sharedUniforms.uResolution.value.copy(drawBufSize);
    }

    const currentRenderTarget = renderer.getRenderTarget();
    const currentShadowAutoUpdate = renderer.shadowMap.autoUpdate;
    const currentXrEnabled = renderer.xr.enabled;

    const prevSurfaceVis = waterSurfaces.map((obj) => obj.visible);
    const prevExtraVis = extraHideList.map((obj) => (obj ? obj.visible : false));
    const prevGlassVis = glassGroup ? glassGroup.visible : false;
    const prevCloudsVis = cloudsGroup ? cloudsGroup.visible : false;

    try {
      renderer.xr.enabled = false;
      renderer.shadowMap.autoUpdate = false;

      // Hide water surfaces, high-altitude clouds, and heavy offscreen micro-detail during Refraction pass
      for (let i = 0; i < waterSurfaces.length; i++) {
        waterSurfaces[i].visible = false;
      }
      for (let i = 0; i < extraHideList.length; i++) {
        if (extraHideList[i]) extraHideList[i].visible = false;
      }
      if (cloudsGroup) cloudsGroup.visible = false;

      renderer.setRenderTarget(refractionRT);
      renderer.clear();
      renderer.render(scene, camera);

      // Throttle Planar Mirror Reflection pass based on quality tier
      const shouldRenderReflection = (reflFrameCounter++ % reflInterval) === 0;
      if (shouldRenderReflection) {
        if (cloudsGroup) {
          cloudsGroup.visible = skipCloudsInReflection ? false : prevCloudsVis;
        }

        // Planar Mirror Reflection pass across y = WATER_LEVEL
        camera.updateMatrixWorld();
        mirrorWorldPosition.set(0, WATER_LEVEL, 0);
        cameraWorldPosition.setFromMatrixPosition(camera.matrixWorld);
        viewVec.subVectors(mirrorWorldPosition, cameraWorldPosition);

        if (viewVec.dot(mirrorNormal) <= -0.01) {
          sharedUniforms.uMirrorValid.value = 1.0;

          viewVec.reflect(mirrorNormal).negate();
          viewVec.add(mirrorWorldPosition);

          rotationMatrix.extractRotation(camera.matrixWorld);
          lookAtPosition.set(0, 0, -1).applyMatrix4(rotationMatrix).add(cameraWorldPosition);

          targetVec.subVectors(mirrorWorldPosition, lookAtPosition);
          targetVec.reflect(mirrorNormal).negate();
          targetVec.add(mirrorWorldPosition);

          mirrorCamera.position.copy(viewVec);
          mirrorCamera.up.set(0, 1, 0).applyMatrix4(rotationMatrix).reflect(mirrorNormal);
          mirrorCamera.lookAt(targetVec);

          mirrorCamera.far = camera.far;
          mirrorCamera.updateMatrixWorld();
          mirrorCamera.projectionMatrix.copy(camera.projectionMatrix);

          textureMatrix.set(
            0.5, 0.0, 0.0, 0.5,
            0.0, 0.5, 0.0, 0.5,
            0.0, 0.0, 0.5, 0.5,
            0.0, 0.0, 0.0, 1.0
          );
          textureMatrix.multiply(mirrorCamera.projectionMatrix);
          textureMatrix.multiply(mirrorCamera.matrixWorldInverse);
          sharedUniforms.uTextureMatrix.value.copy(textureMatrix);

          mirrorPlane.setFromNormalAndCoplanarPoint(mirrorNormal, mirrorWorldPosition);
          mirrorPlane.applyMatrix4(mirrorCamera.matrixWorldInverse);

          clipPlane.set(mirrorPlane.normal.x, mirrorPlane.normal.y, mirrorPlane.normal.z, mirrorPlane.constant);
          const projMat = mirrorCamera.projectionMatrix;
          qVec.x = (Math.sign(clipPlane.x) + projMat.elements[8]) / projMat.elements[0];
          qVec.y = (Math.sign(clipPlane.y) + projMat.elements[9]) / projMat.elements[5];
          qVec.z = -1.0;
          qVec.w = (1.0 + projMat.elements[10]) / projMat.elements[14];
          clipPlane.multiplyScalar(2.0 / clipPlane.dot(qVec));
          projMat.elements[2] = clipPlane.x;
          projMat.elements[6] = clipPlane.y;
          projMat.elements[10] = clipPlane.z + 1.0 - clipBias;
          projMat.elements[14] = clipPlane.w;

          if (glassGroup) glassGroup.visible = false;

          renderer.setRenderTarget(reflectionRT);
          renderer.clear();
          renderer.render(scene, mirrorCamera);
        } else {
          sharedUniforms.uMirrorValid.value = 0.0;
        }
      }
    } finally {
      for (let i = 0; i < waterSurfaces.length; i++) {
        waterSurfaces[i].visible = prevSurfaceVis[i];
      }
      for (let i = 0; i < extraHideList.length; i++) {
        if (extraHideList[i]) extraHideList[i].visible = prevExtraVis[i];
      }
      if (glassGroup) glassGroup.visible = prevGlassVis;
      if (cloudsGroup) cloudsGroup.visible = prevCloudsVis;
      renderer.setRenderTarget(currentRenderTarget);
      renderer.shadowMap.autoUpdate = currentShadowAutoUpdate;
      renderer.xr.enabled = currentXrEnabled;
    }
  }

  function addRipple(x, z, strength = 1.0) {
    ripples[rippleIndex].set(x, z, elapsed, strength);
    rippleIndex = (rippleIndex + 1) % MAX_RIPPLES;
  }

  function burstSwampBubbles() {
    for (let i = 0; i < 4; i++) {
      const b = bubbles[Math.floor(Math.random() * bubbles.length)];
      addRipple(b.userData.bx, b.userData.bz, 0.85);
      b.userData.phase = 0;
    }
  }

  function toggleWaterfallFlow() {
    flowMode = (flowMode + 1) % flowSpeeds.length;
    sharedUniforms.uFlowSpeed.value = flowSpeeds[flowMode];
    return flowMode;
  }

  function shatterIcicles() {
    if (sharedUniforms.uFreeze.value < 0.25) return false;
    icicleRegrow = 0.05;
    addRipple(0.32, 1.02, 1.35);
    return true;
  }

  function getWaveSample(x, z) {
    const t = elapsed;
    const spd = sharedUniforms.uFlowSpeed.value;
    const iceFade = 1 - sharedUniforms.uFreeze.value * 0.88;

    const ph1 = x * 6.5 - t * 2.05 * spd + z * 4.2;
    const ph2 = z * 8.4 + t * 1.55 * spd;
    let height = Math.sin(ph1) * 0.0042 + Math.cos(ph2) * (0.0042 * 0.55);
    let slopeX = Math.cos(ph1) * 6.5 * 0.0042;
    let slopeZ = Math.cos(ph1) * 4.2 * 0.0042 - Math.sin(ph2) * 8.4 * (0.0042 * 0.55);

    for (let i = 0; i < MAX_RIPPLES; i++) {
      const rp = ripples[i];
      const age = t - rp.z;
      if (age >= 0 && age < 4.5 && rp.w > 0) {
        const dx = x - rp.x;
        const dz = z - rp.y;
        const dist = Math.hypot(dx, dz);
        if (dist < 3.2) {
          const front = age * 1.45;
          const env = Math.exp(-Math.pow((dist - front) * 3.8, 2)) * Math.exp(-age * 0.72) * rp.w;
          height += env * Math.sin((dist - front) * 24.0) * 0.008;
          if (dist > 0.002) {
            const dSlope = Math.cos((dist - front) * 24.0) * env * 0.48;
            slopeX += (dx / dist) * dSlope;
            slopeZ += (dz / dist) * dSlope;
          }
        }
      }
    }

    return {
      height: height * iceFade,
      slopeX: slopeX * iceFade,
      slopeZ: slopeZ * iceFade,
    };
  }

  function update(dt, { freezeAmount = 0, dayFactor = 1, skyColor, sunDir, sunColor, moonDir }) {
    elapsed += dt;
    sharedUniforms.uTime.value = elapsed;
    sharedUniforms.uFreeze.value = freezeAmount;
    sharedUniforms.uDayFactor.value = dayFactor;
    if (skyColor) sharedUniforms.uSkyColor.value.copy(skyColor);
    if (sunDir) sharedUniforms.uSunDir.value.copy(sunDir).normalize();
    if (sunColor) sharedUniforms.uSunColor.value.copy(sunColor);
    if (moonDir) sharedUniforms.uMoonDir.value.copy(moonDir).normalize();

    icicleRegrow = Math.min(1.0, icicleRegrow + dt * 0.14);
    const icicleScale = Math.max(0.001, freezeAmount * icicleRegrow);
    icicleGroup.visible = freezeAmount > 0.12;
    for (const ic of icicleMeshes) {
      ic.scale.set(icicleScale, icicleScale, icicleScale);
    }

    const posAttr = splashGeo.attributes.position;
    const flowScale = sharedUniforms.uFlowSpeed.value * (1 - freezeAmount * 0.7);
    splashMat.opacity = 0.46 * (1 - freezeAmount * 0.65) * Math.min(1.25, sharedUniforms.uFlowSpeed.value);
    for (let i = 0; i < splashCount; i++) {
      const d = splashData[i];
      d.age += dt * (0.95 + flowScale * 0.58);
      if (d.age > 1) d.age -= 1;

      const ox = d.tier === 0 ? -0.17 : d.tier === 1 ? 0.30 : -0.18;
      const oy = d.tier === 0 ? 1.49 : d.tier === 1 ? WATER_LEVEL + 0.02 : 1.84;
      const oz = d.tier === 0 ? -0.75 : d.tier === 1 ? 1.03 : -0.88;
      const spread = d.tier === 2 ? 0.65 : 1.0;

      posAttr.setXYZ(
        i,
        ox + d.vx * d.age * flowScale * spread,
        oy + d.vy * d.age * spread - 0.52 * d.age * d.age,
        oz + d.vz * d.age * flowScale * spread
      );
    }
    posAttr.needsUpdate = true;

    // Animate billowing plunge mist plumes
    const mistBaseAlpha = (0.36 * (1 - freezeAmount * 0.72) * (0.45 + 0.55 * dayFactor)) * Math.min(1.3, 0.55 + flowScale * 0.55);
    for (const sp of plungePlumes) {
      const ud = sp.userData;
      const cycle = (elapsed * (0.55 + flowScale * 0.25) + ud.phase) % 1.0;
      const rise = Math.sin(cycle * Math.PI);
      sp.position.set(
        ud.bx + Math.sin(elapsed * 0.9 + ud.phase) * 0.04,
        ud.by + cycle * 0.14,
        ud.bz + Math.cos(elapsed * 0.7 + ud.phase) * 0.03
      );
      const sc = 0.82 + cycle * 0.36;
      sp.scale.set(ud.sx * sc, ud.sy * sc, 1);
      sp.material.opacity = mistBaseAlpha * (0.45 + 0.55 * rise);
    }

    // Update waterfall sun-mist rainbow visibility (shimmers in sunlight, boosted after rain/high flow)
    rainbowBoost = Math.max(0, rainbowBoost - dt * 0.12);
    const sunRainbow = THREE.MathUtils.clamp((dayFactor - 0.48) / 0.45, 0, 1) * (1 - freezeAmount * 0.9);
    const targetRainbow = sunRainbow * Math.min(0.46, 0.16 + flowScale * 0.10 + rainbowBoost * 0.24);
    rainbowUniforms.uOpacity.value += (targetRainbow - rainbowUniforms.uOpacity.value) * Math.min(1, dt * 2.0);
    rainbowUniforms.uTime.value = elapsed;
    rainbowMesh.visible = rainbowUniforms.uOpacity.value > 0.005;

    for (const b of bubbles) {
      b.visible = freezeAmount < 0.55;
      if (!b.visible) continue;
      b.userData.phase += dt * b.userData.speed;
      const cycle = b.userData.phase % 3.2;
      if (cycle < 1.1) {
        const s = Math.sin((cycle / 1.1) * Math.PI) * 1.1;
        b.scale.setScalar(Math.max(0.01, s));
        b.position.set(b.userData.bx, SWAMP_LEVEL + 0.012, b.userData.bz);
      } else {
        b.scale.setScalar(0.01);
      }
    }
  }

  return {
    group,
    streamMesh,
    swampMesh,
    waterfallGroup,
    icicleGroup,
    addRipple,
    burstSwampBubbles,
    boostRainbow: () => { rainbowBoost = 1.0; },
    toggleWaterfallFlow,
    shatterIcicles,
    getWaveSample,
    update,
    renderWaterPasses,
    resize,
    setQuality,
    dispose: () => {
      refractionRT.dispose();
      reflectionRT.dispose();
    },
  };
}
