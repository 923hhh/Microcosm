import{G as Ne,P as Ot,w as Jt,x as eo,B as At,b as ne,a as Ie,C as i,c as w,I as Dt,O as Ht,K as bo,J as vo,j as yt,F as wt,a0 as Tt,a1 as Vt,M as Be,a2 as lo,a3 as uo,a4 as So,r as Et,a5 as to,V as v,s as Ft,D as lt,d as ht,m as po,o as Bt,u as oo,v as no,p as Gt,q as Lt,_ as Do,A as kt,S as it,a6 as Co,$ as zo,f as Ve,a7 as To,e as st,a8 as Fo,k as Zt,a9 as Nt,i as fo,g as wo,U as Wo,aa as Po,n as Ro,W as Ao,T as ko,L as Uo,l as go,X as No,Y as Io,R as Bo}from"./index-q0TqJjgZ.js";const H=1.04,Mt=1,Go=[new Ie(-.18,-.78),new Ie(-.12,-.35),new Ie(0,.12),new Ie(.14,.56),new Ie(.32,1.02)],Lo=[new Ie(-1.82,.56),new Ie(-1.45,.92),new Ie(-1.02,1.24),new Ie(-.62,1.44),new Ie(-.32,1.56)];function Qe(t,a,l){const f=Math.max(0,Math.min(1,(l-t)/(a-t)));return f*f*(3-2*f)}function zt(t,a,l,f){return Math.exp(-(t*t)/(2*l*l)-a*a/(2*f*f))}function xo(t,a,l){let f=1/0;for(let F=0;F<l.length-1;F++){const u=l[F],G=l[F+1],P=G.x-u.x,d=G.y-u.y,C=t-u.x,h=a-u.y,N=P*P+d*d,re=N>1e-6?Math.max(0,Math.min(1,(C*P+h*d)/N)):0,k=u.x+P*re,L=u.y+d*re,ae=t-k,se=a-L,_=ae*ae+se*se;_<f&&(f=_)}return Math.sqrt(f)}function _t(t,a){return xo(t,a,Go)}function qt(t,a){return xo(t,a,Lo)}function Xt(t,a){const l=Math.sin(t*127.1+a*311.7)*43758.5453123;return l-Math.floor(l)}function Mo(t,a){const l=Math.floor(t),f=Math.floor(a),F=t-l,u=a-f,G=F*F*(3-2*F),P=u*u*(3-2*u),d=Xt(l,f),C=Xt(l+1,f),h=Xt(l,f+1),N=Xt(l+1,f+1);return d+(C-d)*G+(h-d)*P+(d-C-h+N)*G*P}function It(t,a,l=4){let f=0,F=.5,u=1;for(let G=0;G<l;G++)f+=F*(Mo(t*u,a*u)*2-1),u*=2.04,F*=.5;return f}function _o(t,a){let l=0,f=.55,F=1,u=1;for(let G=0;G<4;G++){let P=1-Math.abs(Mo(t*F,a*F)*2-1);P=P*P*u,u=Math.max(.15,Math.min(1,P*1.6)),l+=P*f,F*=2.15,f*=.48}return l}function Se(t,a){let l=1.24+It(t*.48+2.1,a*.48-1.3,3)*.14;const f=It(t*.55+1.2,a*.55-2.1,2)*.34,F=It(t*.55-3.4,a*.55+.9,2)*.34,u=_o((t+f)*.68+4.3,(a+F)*.68+1.8),G=Math.pow(Math.max(0,u),1.32),P=zt(t+1.32,a+1.62,1.02,.85)*(1.26+G*1.28),d=zt(t-1.72,a+1.48,.96,.84)*(1.12+G*1.18),C=zt(t+2.85,a+1.45,.7,.8)*(.78+G*.68),h=zt(t+.08,a+2.12,.86,.52)*(.86+G*.62),N=P+d+C+h,re=Math.sin(N*12+G*2.2)*.042*Qe(.35,1.15,N);l+=N+re;const k=zt(t+.18,a+1.25,.44,.55);l-=k*.78;const L=zt(t+.18,a+.8,.34,.28);l=l*(1-L*.65)+1.48*(L*.65);const ae=_t(t,a),se=1-Qe(.14,.46,ae),_=Qe(-.82,1.02,a),p=Be.lerp(1.42,H-.14,_);l=l*(1-se*.72)+Math.min(l,p)*(se*.72);const I=Qe(.28,.82,zt(t+2.08,a-.42,.72,.62));l=l*(1-I)+1.38*I;const q=qt(t,a),De=1-Qe(.06,.16,q);l-=De*.025;const Ae=(t-.96)/1.65,we=(a-1.92)/1.22,fe=It(t*1.1+7.2,a*1.1-3.4,2)*.14,Ce=Math.hypot(Ae,we)+fe,ze=1-Qe(.32,1.05,Ce);l-=ze*.78;const V=(t-2.45)/.76,z=(a-.32)/.72,E=Math.hypot(V,z),Z=1-Qe(.32,1.02,E);return l-=Z*.56,Math.max(vo+.16,l)}function ao(t,a){const l=Se(t,a),f=_t(t,a),F=qt(t,a),u=Math.hypot((t-.96)/1.65,(a-1.92)/1.22),G=Math.hypot((t-2.45)/.76,(a-.32)/.72),P=Qe(-.15,-1.65,a)*Qe(1.35,2.25,l),d=1-Qe(.45,1.12,G),C=1-Qe(.55,1.15,u),h=1-Qe(.18,.52,f),N=1-Qe(.06,.15,F),re=Math.max(0,1-P*.85-d*.9-C*.9)*Qe(H-.02,H+.18,l);return{mountain:P,swamp:d,lake:C,stream:h,trail:N,meadow:re,height:l}}const Yt={spring:{meadow:new i("#4f7b33"),meadowWarm:new i("#6f993e"),cliff:new i("#979a96"),moss:new i("#3b622a"),shore:new i("#73664e"),trail:new i("#7f6142"),swamp:new i("#314028"),underwater:new i("#364743")},summer:{meadow:new i("#386228"),meadowWarm:new i("#507b31"),cliff:new i("#8e918e"),moss:new i("#2f5324"),shore:new i("#6b5f49"),trail:new i("#775a3d"),swamp:new i("#2a3721"),underwater:new i("#31413f")},autumn:{meadow:new i("#7c612c"),meadowWarm:new i("#9c5b29"),cliff:new i("#928b83"),moss:new i("#4e542a"),shore:new i("#6e5c42"),trail:new i("#6e5138"),swamp:new i("#3c3723"),underwater:new i("#383b34")},winter:{meadow:new i("#535c4b"),meadowWarm:new i("#626758"),cliff:new i("#8a919b"),moss:new i("#3e4a3d"),shore:new i("#565550"),trail:new i("#5b4c3c"),swamp:new i("#323932"),underwater:new i("#2c3840")}},Oo=new i("#e6eef6");function Vo(t){const a=new Ne;a.name="TerrainGroup";const l=140,f=108,F=new Ot(Jt,eo,l,f);F.rotateX(-Math.PI/2);const u=F.attributes.position;for(let m=0;m<u.count;m++){const K=u.getX(m),me=u.getZ(m);u.setY(m,Se(K,me))}F.computeVertexNormals();const G=new Float32Array(u.count*3);F.setAttribute("color",new At(G,3));const P=new ne({vertexColors:!0,map:t.pbr.forestFloor.map,normalMap:t.pbr.forestFloor.normalMap,normalScale:new Ie(.85,.85),roughnessMap:t.pbr.forestFloor.roughnessMap,roughness:.92,metalness:.02}),d={uCliffMap:{value:t.pbr.cliffSide.map},uCliffNormalMap:{value:t.pbr.cliffSide.normalMap},uSnow:{value:0},uTime:{value:0},uDayFactor:{value:1},uFreeze:{value:0},uSunColor:{value:new i("#fff5e6")}};P.onBeforeCompile=m=>{m.uniforms.uCliffMap=d.uCliffMap,m.uniforms.uCliffNormalMap=d.uCliffNormalMap,m.uniforms.uSnow=d.uSnow,m.uniforms.uTime=d.uTime,m.uniforms.uDayFactor=d.uDayFactor,m.uniforms.uFreeze=d.uFreeze,m.uniforms.uSunColor=d.uSunColor,m.vertexShader=m.vertexShader.replace("#include <common>",`#include <common>
        varying float vRockSlope;
        varying float vSnowUp;
        varying float vWorldY;
        varying vec3 vTerrainWorldPos;
        varying vec3 vTerrainWorldNormal;
        varying vec3 vViewAxisX;
        varying vec3 vViewAxisY;
        varying vec3 vViewAxisZ;`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
        vRockSlope = 1.0 - smoothstep(0.56, 0.80, objectNormal.y);
        vSnowUp = smoothstep(0.42, 0.78, objectNormal.y);
        vWorldY = position.y;
        vTerrainWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
        vTerrainWorldNormal = normalize(mat3(modelMatrix) * objectNormal);
        vViewAxisX = (viewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz;
        vViewAxisY = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
        vViewAxisZ = (viewMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz;`),m.fragmentShader=m.fragmentShader.replace("#include <common>",`#include <common>
        uniform sampler2D uCliffMap;
        uniform sampler2D uCliffNormalMap;
        uniform float uSnow;
        uniform float uTime;
        uniform float uDayFactor;
        uniform float uFreeze;
        uniform vec3 uSunColor;
        varying float vRockSlope;
        varying float vSnowUp;
        varying float vWorldY;
        varying vec3 vTerrainWorldPos;
        varying vec3 vTerrainWorldNormal;
        varying vec3 vViewAxisX;
        varying vec3 vViewAxisY;
        varying vec3 vViewAxisZ;

        float terrainCaustic(vec2 p, float t) {
          vec2 uv1 = p * 2.45 + vec2(t * 0.34, -t * 0.27);
          vec2 uv2 = p * 3.15 + vec2(-t * 0.26, t * 0.31);
          float c1 = sin(uv1.x * 3.2 + sin(uv1.y * 2.7 + t * 0.9))
                   * cos(uv1.y * 3.4 - cos(uv1.x * 2.3 - t * 0.8));
          float c2 = sin(uv2.x * 3.7 - cos(uv2.y * 2.9 + t * 1.1))
                   * cos(uv2.y * 2.8 + sin(uv2.x * 3.1 + t * 0.7));
          float web = 1.0 - abs(c1 + c2) * 0.5;
          return pow(clamp(web, 0.0, 1.0), 4.2);
        }`).replace("#include <map_fragment>",`#include <map_fragment>
        #ifdef USE_MAP
          ${t.pbr.cliffSide.map?`vec3 triW = pow(abs(normalize(vTerrainWorldNormal)), vec3(4.0));
          triW /= max(triW.x + triW.y + triW.z, 0.0001);
          vec3 cx = texture2D(uCliffMap, vTerrainWorldPos.zy * 0.78).rgb;
          vec3 cy = texture2D(uCliffMap, vTerrainWorldPos.xz * 0.78).rgb;
          vec3 cz = texture2D(uCliffMap, vTerrainWorldPos.xy * 0.78).rgb;
          vec3 cliffTri = cx * triW.x + cy * triW.y + cz * triW.z;
          float fissure = pow(0.5 + 0.5 * sin(vTerrainWorldPos.y * 16.0 + vTerrainWorldPos.x * 3.2), 3.0);
          vec3 alpineGranite = mix(vec3(0.24, 0.25, 0.27), vec3(0.74, 0.75, 0.74) * cliffTri * 1.45, 0.35 + 0.65 * (1.0 - fissure * 0.55));
          diffuseColor.rgb = mix(diffuseColor.rgb, alpineGranite, vRockSlope * 0.92);`:""}
        #endif
        float drySnowMask = smoothstep(1.06, 1.18, vWorldY);
        float wetShoreMask = (1.0 - smoothstep(${(H-.04).toFixed(2)}, ${(H+.11).toFixed(2)}, vWorldY)) * smoothstep(${(H-.25).toFixed(2)}, ${(H-.03).toFixed(2)}, vWorldY);
        diffuseColor.rgb *= mix(1.0, 0.50, wetShoreMask);
        float subDepth = max(0.0, ${H.toFixed(2)} - vWorldY);
        float subMask = smoothstep(0.01, 0.08, subDepth) * (1.0 - smoothstep(0.45, 0.95, subDepth));
        float cWeb = terrainCaustic(vTerrainWorldPos.xz * 1.15, uTime);
        diffuseColor.rgb += diffuseColor.rgb * uSunColor * cWeb * subMask * (0.15 + 0.72 * uDayFactor) * (1.0 - uFreeze * 0.88);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.95, 0.98), uSnow * vSnowUp * drySnowMask * 0.88);`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        ${t.pbr.cliffSide.normalMap?`if (vRockSlope > 0.02) {
          vec3 triNW = pow(abs(normalize(vTerrainWorldNormal)), vec3(4.0));
          triNW /= max(triNW.x + triNW.y + triNW.z, 0.0001);
          vec3 nX = texture2D(uCliffNormalMap, vTerrainWorldPos.zy * 0.78).xyz * 2.0 - 1.0;
          vec3 nY = texture2D(uCliffNormalMap, vTerrainWorldPos.xz * 0.78).xyz * 2.0 - 1.0;
          vec3 nZ = texture2D(uCliffNormalMap, vTerrainWorldPos.xy * 0.78).xyz * 2.0 - 1.0;
          vec3 worldBump = vec3(
            nY.x * triNW.y + nZ.x * triNW.z,
            nX.y * triNW.x + nZ.y * triNW.z,
            nX.x * triNW.x + nY.y * triNW.y
          ) * 1.35 * vRockSlope;
          vec3 viewBump = worldBump.x * vViewAxisX + worldBump.y * vViewAxisY + worldBump.z * vViewAxisZ;
          normal = normalize(normal + viewBump);
        }`:""}`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        float wetRoughMask = (1.0 - smoothstep(${(H-.04).toFixed(2)}, ${(H+.11).toFixed(2)}, vWorldY));
        roughnessFactor = mix(roughnessFactor, 0.18, wetRoughMask * (1.0 - uFreeze));`)};const C=new w(F,P);C.receiveShadow=!0,C.castShadow=!0,C.name="TerrainSurface",a.add(C);const h=new ne({map:t.cutawayStrataMap,normalMap:t.cutawayStrataNormalMap,normalScale:new Ie(1.45,1.45),roughness:.88,metalness:.03});function N(m,K,me){const j=[],xe=[],oe=[];for(let x=0;x<=m;x++){const U=x/m,{x:Y,z:Q}=K(U),Me=Se(Y,Q);j.push(Y,Me,Q),j.push(Y,vo,Q),xe.push(U*2.2,1),xe.push(U*2.2,0)}for(let x=0;x<m;x++){const U=x*2,Y=U+1,Q=U+2,Me=U+3;me?oe.push(U,Q,Y,Y,Q,Me):oe.push(U,Y,Q,Y,Me,Q)}const be=new yt;be.setAttribute("position",new wt(j,3)),be.setAttribute("uv",new wt(xe,2)),be.setIndex(oe),be.computeVertexNormals();const r=new w(be,h);return r.receiveShadow=!0,r.castShadow=!1,r}a.add(N(l,m=>({x:-Vt+m*Jt,z:Tt}),!1)),a.add(N(l,m=>({x:-Vt+m*Jt,z:-Tt}),!0)),a.add(N(f,m=>({x:-Vt,z:-Tt+m*eo}),!1)),a.add(N(f,m=>({x:Vt,z:-Tt+m*eo}),!0));const re=[[-1.42,-1.55,.34,.4,.92],[-.58,-1.08,.28,.8,.96],[.24,-1.02,.27,2.2,.94],[1.68,-1.42,.34,1.1,.92],[-2.7,-1.36,.3,1.9,.9],[.06,-1.96,.32,2.1,.92]],k=new ne({vertexColors:!0,normalMap:t.pbr.cliffSide.normalMap,normalScale:new Ie(1.4,1.4),roughnessMap:t.pbr.cliffSide.roughnessMap,color:"#5c5852",roughness:.9,metalness:.04}),L=new Dt(t.rockGeometry,k,re.length);L.castShadow=!0,L.receiveShadow=!0;const ae=new Ht;for(let m=0;m<re.length;m++){const[K,me,j,xe,oe]=re[m],be=Se(K,me);ae.position.set(K,be-j*.78,me),ae.rotation.set(.05,xe,-.04),ae.scale.set(j*1.1,j*oe,j*.95),ae.updateMatrix(),L.setMatrixAt(m,ae.matrix)}L.instanceMatrix.needsUpdate=!0,a.add(L);const se=new bo(.044,1),_=new ne({color:"#ffffff",roughness:.58,metalness:.03}),p=160,I=new Dt(se,_,p);I.castShadow=!1,I.receiveShadow=!0;const q=new Ht,De=new i;let Ae=0,we=0;const fe=m=>{const K=Math.sin(m*91.7+13.3)*43758.5453;return K-Math.floor(K)};for(;Ae<p&&we<6e3;){we++;const m=-.8+fe(we*1.9)*3.8,K=-.75+fe(we*3.7)*3.35,me=_t(m,K),j=Se(m,K);if(j>H-.02&&me>.22)continue;q.position.set(m,j-.012,K),q.rotation.set(fe(we*5.1)*.5,fe(we*7.3)*Math.PI*2,fe(we*2.9)*.5);const xe=.42+fe(we*11.7)*.92;q.scale.set(xe*(.9+fe(we)*.4),xe*.45,xe*(.85+fe(we+3)*.4)),q.updateMatrix(),I.setMatrixAt(Ae,q.matrix);const oe=.24+fe(we*13.1)*.16;De.setRGB(oe+.02,oe+.015,oe),I.setColorAt(Ae,De),Ae++}I.count=Ae,I.instanceMatrix.needsUpdate=!0,I.instanceColor&&(I.instanceColor.needsUpdate=!0),a.add(I);const Ce=F.attributes.normal,ze=[];for(let m=0;m<u.count;m++){const K=u.getX(m),me=u.getY(m),j=u.getZ(m),xe=Ce.getY(m),oe=ao(K,j),be=It(K*1.9+4.1,j*1.9-2.7,3)*.5+.5;ze.push({x:K,y:me,z:j,ny:xe,w:oe,noise:be})}const V=new i,z=new i,E=new i,Z=new i,Xe=new i,X=new i,ue=new i,te=new i,ve=new i,Te=new i,he=new i,ke=new i;function $(m,K){d.uSnow.value=K;const me=F.attributes.color,j=Yt.spring,xe=Yt.summer,oe=Yt.autumn,be=Yt.winter,r=(x,U)=>(U.setRGB(j[x].r*m.spring+xe[x].r*m.summer+oe[x].r*m.autumn+be[x].r*m.winter,j[x].g*m.spring+xe[x].g*m.summer+oe[x].g*m.autumn+be[x].g*m.winter,j[x].b*m.spring+xe[x].b*m.summer+oe[x].b*m.autumn+be[x].b*m.winter),U);r("meadow",Xe),r("meadowWarm",X),r("cliff",ue),r("moss",te),r("shore",ve),r("trail",Te),r("swamp",he),r("underwater",ke);for(let x=0;x<ze.length;x++){const U=ze[x],Y=1-Qe(.5,.84,U.ny);if(z.copy(Xe).lerp(X,U.noise),E.copy(ue).lerp(te,Qe(.68,.9,U.ny)*.55),V.copy(z).lerp(E,Math.min(1,Y*.95)),U.w.trail>.02&&U.y>H+.04&&V.lerp(Te,U.w.trail*.85),Z.copy(he).lerp(te,U.noise*.35),V.lerp(Z,U.w.swamp*.88),U.y<H+.1){const Q=1-Qe(H-.14,H+.1,U.y);V.lerp(ve,Q*.72)}if(U.y<H-.05){const Q=1-Qe(H-.42,H-.05,U.y);V.lerp(ke,Q*.75)}if(K>.005&&U.y>H+.04){const Q=Qe(.54,.88,U.ny),Me=Qe(H+.04,H+.18,U.y),Fe=Qe(.16,.72,U.noise+.28),Ue=Math.min(.95,K*Q*Me*Fe*1.15);V.lerp(Oo,Ue)}me.setXYZ(x,V.r,V.g,V.b)}me.needsUpdate=!0}function pe(m,{dayFactor:K=1,freezeAmount:me=0,sunColor:j}={}){d.uTime.value+=m,d.uDayFactor.value=K,d.uFreeze.value=me,j&&d.uSunColor.value.copy(j)}return $({spring:1,summer:0,autumn:0,winter:0},0),{group:a,mesh:C,updateSeason:$,update:pe}}const Wt=8,Eo=`
  attribute float aDepth;
  uniform float uTime;
  uniform float uFlowSpeed;
  uniform float uFreeze;
  uniform float uIsSwamp;
  uniform vec4 uRipples[${Wt}];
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
    for (int i = 0; i < ${Wt}; i++) {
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
`,Xo=`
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
  uniform vec4 uRipples[${Wt}];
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
    for (int i = 0; i < ${Wt}; i++) {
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
`,Yo=`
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
`,Ho=`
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
`,qo=`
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
`,Zo=`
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
`,$o=`
  varying vec2 vUv;
  uniform float uTime;
  uniform float uFlowSpeed;

  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.y += sin(uv.y * 16.0 + uTime * 8.0 * uFlowSpeed + uv.x * 6.0) * 0.004;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`,jo=`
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
`,Ko=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,Qo=`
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
`;function Jo(t){const a=new Ne;a.name="WaterSystem";const l={type:So,minFilter:uo,magFilter:uo,depthBuffer:!0,generateMipmaps:!1},f=new lo(640,400,l),F=new lo(256,256,l),u=Array.from({length:Wt},()=>new Et(0,0,-100,0));let G=0,P=0,d=1;const C=[.55,1,1.65],h={uTime:{value:0},uFlowSpeed:{value:1},uFreeze:{value:0},uDayFactor:{value:1},uMirrorValid:{value:1},uResolution:{value:new Ie(1280,800)},uSunDir:{value:new v(.4,.8,.4)},uMoonDir:{value:new v(-.3,.7,.5)},uSunColor:{value:new i("#fff5e6")},uSkyColor:{value:new i("#97c1e2")},uRipples:{value:u},uNormalMap:{value:t.waterNormal},tRefraction:{value:f.texture},tReflection:{value:F.texture},uTextureMatrix:{value:new to}};function N(n){return new Ft({vertexShader:Eo,fragmentShader:Xo,uniforms:{...h,uIsSwamp:{value:n?1:0}},transparent:!0,depthWrite:!1})}function re(n,s,g,y,b,D,T){const J=new Ot(s-n,y-g,44,32);J.rotateX(-Math.PI/2),J.translate((n+s)/2,b,(g+y)/2);const ge=J.attributes.position,Ge=new Float32Array(ge.count);for(let B=0;B<ge.count;B++){const W=ge.getX(B),Re=ge.getZ(B);Ge[B]=b-Se(W,Re)}J.setAttribute("aDepth",new At(Ge,1));const Le=new w(J,D);return Le.name=T,Le.renderOrder=2,Le.userData.skipGTAO=!0,Le}const k=re(-1.15,3.05,.65,Tt-.012,H,N(!1),"StreamWater");a.add(k);let L;{const y=Tt-.012,b=[],D=[],T=[],S=[];for(let ge=0;ge<=64;ge++){const Ge=ge/64,Le=-.8+Ge*(2.95- -.8),B=Se(Le,Tt),W=Math.max(0,H-B),Re=H-W;b.push(Le,H,y),b.push(Le,Re,y),D.push(Ge,1),D.push(Ge,0),T.push(W,W)}for(let ge=0;ge<64;ge++){const Ge=ge*2,Le=Ge+1,B=Ge+2,W=Ge+3;S.push(Ge,Le,B,Le,W,B)}const O=new yt;O.setAttribute("position",new wt(b,3)),O.setAttribute("uv",new wt(D,2)),O.setAttribute("aSpan",new wt(T,1)),O.setIndex(S);const J=new Ft({vertexShader:Yo,fragmentShader:Ho,uniforms:h,transparent:!0,depthWrite:!1,side:lt});L=new w(O,J),L.name="FrontWaterCutaway",L.renderOrder=3,L.userData.skipGTAO=!0,a.add(L)}const ae=re(1.45,3.35,-.65,1.25,Mt,N(!0),"SwampWater");a.add(ae);const se=new Ne;se.name="WaterfallGroup";const _=[[-.13,-.44,.13,.8],[.05,-.06,.14,2.1],[-.03,.34,.12,1.4],[.19,.72,.15,2.8]],p=_.map(([n,s])=>new Et(n,s,.085,1));function I(n,s){return new Ft({vertexShader:s?$o:qo,fragmentShader:s?jo:Zo,uniforms:{...h,uIsDrop:{value:n?1:0},uRapidsRocks:{value:p}},transparent:!0,depthWrite:!1,side:lt})}const q=I(!0,!1),De=I(!0,!0),Ae=I(!1,!1),we=I(!1,!0);function fe(n,s,g,y,b=0,D=3,T=!1,S=0){const O=T?32:28,J=12,ge=new yt,Ge=[],Le=[],B=[];for(let Re=0;Re<=O;Re++){const ye=Re/O,He=1-ye,je=n.getPointAt(ye),ut=n.getTangentAt(ye),Ct=new v(-ut.z,0,ut.x).normalize(),Ut=new v().crossVectors(Ct,ut).normalize();Ut.z<0&&!T&&Ut.negate();const yo=Be.lerp(s,g,Math.pow(ye,.85));for(let jt=0;jt<=J;jt++){const Kt=jt/J,so=(Kt-.5)*yo,Qt=S>0?Math.sin(Kt*Math.PI)*S*(.55+.45*Math.sin(ye*Math.PI)):0,ro=je.x+Ct.x*so+Ut.x*Qt,io=je.z+Ct.z*so+Ut.z*Qt;let co=je.y+b+Ut.y*Qt;T&&(co=Math.max(Se(ro,io)+.014,je.y)+b),Ge.push(ro,co,io),Le.push(Kt,He)}}for(let Re=0;Re<O;Re++)for(let ye=0;ye<J;ye++){const He=Re*(J+1)+ye,je=He+1,ut=He+(J+1),Ct=ut+1;B.push(He,ut,je,je,ut,Ct)}ge.setAttribute("position",new wt(Ge,3)),ge.setAttribute("uv",new wt(Le,2)),ge.setIndex(B),ge.computeVertexNormals();const W=new w(ge,y);return W.name="WaterfallRibbon",W.renderOrder=D,W.userData.skipGTAO=!0,W}const Ce=new ht([new v(-.2,2.28,-1.2),new v(-.19,2.18,-1.03),new v(-.18,1.85,-.9),new v(-.17,1.48,-.76)]),ze=fe(Ce,.16,.3,q,0,3,!1,.048),V=fe(Ce,.19,.34,De,.012,4,!1,.068);se.add(ze,V);const z=new ht([new v(-.04,2.18,-1.1),new v(-.02,2.1,-.97),new v(0,1.82,-.86),new v(.02,1.47,-.74)]),E=fe(z,.045,.1,q,.002,3,!1,.022),Z=fe(z,.06,.12,De,.014,4,!1,.032);se.add(E,Z);const Xe=new ht([new v(-.31,2.12,-1.08),new v(-.32,2.04,-.96),new v(-.31,1.78,-.86),new v(-.29,1.48,-.76)]),X=fe(Xe,.038,.085,q,.002,3,!1,.018);se.add(X);const ue=[[-.38,-1.06,.18,.5,-.02],[.07,-1.02,.17,1.9,-.02],[-2.78,1.72,.22,1.2,0],[-.56,-.68,.24,.7,0],[.34,-.58,.22,1.8,0],[2.32,1.38,.24,2.2,0],[1.82,-.16,.22,1.9,0]],te=new ne({vertexColors:!0,normalMap:t.pbr.cliffSide.normalMap,normalScale:new Ie(1.35,1.35),roughnessMap:t.pbr.cliffSide.roughnessMap,color:"#5b5a56",roughness:.87,metalness:.03}),ve=new Dt(t.rockGeometry,te,ue.length);ve.castShadow=!1,ve.receiveShadow=!0;const Te=new Ht;for(let n=0;n<ue.length;n++){const[s,g,y,b,D]=ue[n],T=n<2?Math.max(Se(s,g),2.08)-y*.45+D:Se(s,g)-y*.4;Te.position.set(s,T,g),Te.rotation.set(0,b,0),Te.scale.setScalar(y),Te.updateMatrix(),ve.setMatrixAt(n,Te.matrix)}ve.instanceMatrix.needsUpdate=!0,a.add(ve);const he=new ht([new v(-.18,1.5,-.78),new v(-.15,Math.max(Se(-.15,-.36)+.018,1.31),-.36),new v(.02,Math.max(Se(.02,.1)+.018,1.19),.1),new v(.11,Math.max(Se(.11,.56)+.018,1.11),.56),new v(.32,H+.008,1.05)]),ke=fe(he,.28,.5,Ae,0,3,!0),$=fe(he,.3,.52,we,.015,4,!0);se.add(ke,$);const pe=new ne({vertexColors:!0,normalMap:t.pbr.cliffSide.normalMap,normalScale:new Ie(1.4,1.4),roughnessMap:t.pbr.cliffSide.roughnessMap,color:"#464e50",roughness:.26,metalness:.06}),m=new Dt(t.rockGeometry,pe,_.length);m.castShadow=!1,m.receiveShadow=!0;for(let n=0;n<_.length;n++){const[s,g,y,b]=_[n],D=Se(s,g);Te.position.set(s,D-y*.26,g),Te.rotation.set(0,b,0),Te.scale.setScalar(y),Te.updateMatrix(),m.setMatrixAt(n,Te.matrix)}m.instanceMatrix.needsUpdate=!0,a.add(m);const K=new Ne;K.name="WaterfallIcicles";const me=new po({color:"#dff2ff",transparent:!0,opacity:.85,roughness:.08,clearcoat:1}),j=[[-.28,2.2,-.98,.26],[-.2,2.22,-.96,.32],[-.12,2.2,-.98,.25],[-.24,1.54,-.76,.24],[-.12,1.54,-.76,.24]],xe=[];for(const[n,s,g,y]of j){const b=new w(new Bt(.032,y,7),me);b.position.set(n,s-y*.45,g),b.rotation.x=Math.PI,b.name="WaterfallIcicle",b.userData.skipGTAO=!0,K.add(b),xe.push(b)}let oe=1;se.add(K),a.add(se);const be=72,r=new yt,x=new Float32Array(be*3),U=[];for(let n=0;n<be;n++)U.push({tier:n%3,age:Math.random(),vx:(Math.random()-.5)*.44,vy:.22+Math.random()*.42,vz:.08+(Math.random()-.35)*.42});r.setAttribute("position",new At(x,3));const Y=new oo({map:t.softGlow,color:"#f2f9ff",size:.16,transparent:!0,opacity:.44,depthWrite:!1}),Q=new no(r,Y);Q.renderOrder=5,a.add(Q);const Me=[],Fe=[[-.17,1.5,-.74,.56,.34,0],[-.08,1.56,-.68,.48,.3,1.6],[-.26,1.54,-.72,.42,.28,3.1],[.28,H+.06,1.04,.54,.26,2.2],[.36,H+.08,1.1,.44,.22,4.4]];for(const[n,s,g,y,b,D]of Fe){const T=new Gt(new Lt({map:t.softGlow,color:"#eef7ff",transparent:!0,opacity:.34,depthWrite:!1}));T.position.set(n,s,g),T.scale.set(y,b,1),T.renderOrder=5,T.userData={bx:n,by:s,bz:g,sx:y,sy:b,phase:D,skipGTAO:!0},a.add(T),Me.push(T)}const Ue={uOpacity:{value:0},uTime:{value:0}},R=new Do(.32,.44,28,1,Math.PI*.08,Math.PI*.84),o=R.attributes.position,ce=R.attributes.uv;for(let n=0;n<o.count;n++){const s=o.getX(n),g=o.getY(n),y=Math.hypot(s,g),b=Math.atan2(g,s),D=Be.clamp((b-Math.PI*.08)/(Math.PI*.84),0,1),T=Be.clamp((y-.32)/.12,0,1);ce.setXY(n,D,T)}const de=new Ft({vertexShader:Ko,fragmentShader:Qo,uniforms:Ue,transparent:!0,depthWrite:!1,blending:kt,side:lt}),We=new w(R,de);We.position.set(-.14,1.48,-.64),We.rotation.set(-.1,.24,.04),We.renderOrder=6,We.userData.skipGTAO=!0,a.add(We);let _e=0;const Ze=12,at=new it(.026,8,8),ct=new po({color:"#b6cbb4",transparent:!0,opacity:.55,roughness:.1,clearcoat:1}),tt=[];for(let n=0;n<Ze;n++){const s=n/Ze*Math.PI*2,g=.14+Math.random()*.42,y=new w(at,ct);y.userData={bx:2.45+Math.cos(s)*g,bz:.32+Math.sin(s)*g*.85,phase:Math.random()*5,speed:.55+Math.random()*.6,skipGTAO:!0},y.position.set(y.userData.bx,Mt,y.userData.bz),y.renderOrder=4,a.add(y),tt.push(y)}const Oe=[k,ae,L,ze,V,E,Z,X,ke,$,Q,We,...Me],Ee=new Co,ot=new zo,gt=new v(0,1,0),ft=new v(0,H,0),bt=new v,ie=new to,le=new v,Pe=new v,Je=new v,qe=new to,$e=new Et,Ye=new Et,nt=new Ie,xt=.005;let rt=.5,mt=!0,St=2,Pt=0;function Ke(n){const s=n==="high",g=n==="low";rt=s?.65:g?.35:.5,mt=!s,St=g?3:2;const y=s?384:g?128:256;F.width!==y&&F.setSize(y,y),nt.x>1&&nt.y>1&&f.setSize(Math.max(2,Math.floor(nt.x*rt)),Math.max(2,Math.floor(nt.y*rt)))}function et(n,s,g=1){const y=Math.max(2,Math.floor(n*g)),b=Math.max(2,Math.floor(s*g));nt.set(y,b),f.setSize(Math.max(2,Math.floor(y*rt)),Math.max(2,Math.floor(b*rt))),h.uResolution.value.set(y,b)}function vt(n,s,g,y=null,b=null,D=[]){if(n.getDrawingBufferSize(nt),nt.x>1&&nt.y>1){const B=Math.max(2,Math.floor(nt.x*rt)),W=Math.max(2,Math.floor(nt.y*rt));(f.width!==B||f.height!==W)&&f.setSize(B,W),h.uResolution.value.copy(nt)}const T=n.getRenderTarget(),S=n.shadowMap.autoUpdate,O=n.xr.enabled,J=Oe.map(B=>B.visible),ge=D.map(B=>B?B.visible:!1),Ge=y?y.visible:!1,Le=b?b.visible:!1;try{n.xr.enabled=!1,n.shadowMap.autoUpdate=!1;for(let W=0;W<Oe.length;W++)Oe[W].visible=!1;for(let W=0;W<D.length;W++)D[W]&&(D[W].visible=!1);if(b&&(b.visible=!1),n.setRenderTarget(f),n.clear(),n.render(s,g),Pt++%St===0)if(b&&(b.visible=mt?!1:Le),g.updateMatrixWorld(),ft.set(0,H,0),bt.setFromMatrixPosition(g.matrixWorld),Pe.subVectors(ft,bt),Pe.dot(gt)<=-.01){h.uMirrorValid.value=1,Pe.reflect(gt).negate(),Pe.add(ft),ie.extractRotation(g.matrixWorld),le.set(0,0,-1).applyMatrix4(ie).add(bt),Je.subVectors(ft,le),Je.reflect(gt).negate(),Je.add(ft),Ee.position.copy(Pe),Ee.up.set(0,1,0).applyMatrix4(ie).reflect(gt),Ee.lookAt(Je),Ee.far=g.far,Ee.updateMatrixWorld(),Ee.projectionMatrix.copy(g.projectionMatrix),qe.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),qe.multiply(Ee.projectionMatrix),qe.multiply(Ee.matrixWorldInverse),h.uTextureMatrix.value.copy(qe),ot.setFromNormalAndCoplanarPoint(gt,ft),ot.applyMatrix4(Ee.matrixWorldInverse),$e.set(ot.normal.x,ot.normal.y,ot.normal.z,ot.constant);const W=Ee.projectionMatrix;Ye.x=(Math.sign($e.x)+W.elements[8])/W.elements[0],Ye.y=(Math.sign($e.y)+W.elements[9])/W.elements[5],Ye.z=-1,Ye.w=(1+W.elements[10])/W.elements[14],$e.multiplyScalar(2/$e.dot(Ye)),W.elements[2]=$e.x,W.elements[6]=$e.y,W.elements[10]=$e.z+1-xt,W.elements[14]=$e.w,y&&(y.visible=!1),n.setRenderTarget(F),n.clear(),n.render(s,Ee)}else h.uMirrorValid.value=0}finally{for(let B=0;B<Oe.length;B++)Oe[B].visible=J[B];for(let B=0;B<D.length;B++)D[B]&&(D[B].visible=ge[B]);y&&(y.visible=Ge),b&&(b.visible=Le),n.setRenderTarget(T),n.shadowMap.autoUpdate=S,n.xr.enabled=O}}function dt(n,s,g=1){u[G].set(n,s,P,g),G=(G+1)%Wt}function $t(){for(let n=0;n<4;n++){const s=tt[Math.floor(Math.random()*tt.length)];dt(s.userData.bx,s.userData.bz,.85),s.userData.phase=0}}function e(){return d=(d+1)%C.length,h.uFlowSpeed.value=C[d],d}function c(){return h.uFreeze.value<.25?!1:(oe=.05,dt(.32,1.02,1.35),!0)}function M(n,s){const g=P,y=h.uFlowSpeed.value,b=1-h.uFreeze.value*.88,D=n*6.5-g*2.05*y+s*4.2,T=s*8.4+g*1.55*y;let S=Math.sin(D)*.0042+Math.cos(T)*(.0042*.55),O=Math.cos(D)*6.5*.0042,J=Math.cos(D)*4.2*.0042-Math.sin(T)*8.4*(.0042*.55);for(let ge=0;ge<Wt;ge++){const Ge=u[ge],Le=g-Ge.z;if(Le>=0&&Le<4.5&&Ge.w>0){const B=n-Ge.x,W=s-Ge.y,Re=Math.hypot(B,W);if(Re<3.2){const ye=Le*1.45,He=Math.exp(-Math.pow((Re-ye)*3.8,2))*Math.exp(-Le*.72)*Ge.w;if(S+=He*Math.sin((Re-ye)*24)*.008,Re>.002){const je=Math.cos((Re-ye)*24)*He*.48;O+=B/Re*je,J+=W/Re*je}}}}return{height:S*b,slopeX:O*b,slopeZ:J*b}}function A(n,{freezeAmount:s=0,dayFactor:g=1,skyColor:y,sunDir:b,sunColor:D,moonDir:T}){P+=n,h.uTime.value=P,h.uFreeze.value=s,h.uDayFactor.value=g,y&&h.uSkyColor.value.copy(y),b&&h.uSunDir.value.copy(b).normalize(),D&&h.uSunColor.value.copy(D),T&&h.uMoonDir.value.copy(T).normalize(),oe=Math.min(1,oe+n*.14);const S=Math.max(.001,s*oe);K.visible=s>.12;for(const B of xe)B.scale.set(S,S,S);const O=r.attributes.position,J=h.uFlowSpeed.value*(1-s*.7);Y.opacity=.46*(1-s*.65)*Math.min(1.25,h.uFlowSpeed.value);for(let B=0;B<be;B++){const W=U[B];W.age+=n*(.95+J*.58),W.age>1&&(W.age-=1);const Re=W.tier===0?-.17:W.tier===1?.3:-.18,ye=W.tier===0?1.49:W.tier===1?H+.02:1.84,He=W.tier===0?-.75:W.tier===1?1.03:-.88,je=W.tier===2?.65:1;O.setXYZ(B,Re+W.vx*W.age*J*je,ye+W.vy*W.age*je-.52*W.age*W.age,He+W.vz*W.age*J*je)}O.needsUpdate=!0;const ge=.36*(1-s*.72)*(.45+.55*g)*Math.min(1.3,.55+J*.55);for(const B of Me){const W=B.userData,Re=(P*(.55+J*.25)+W.phase)%1,ye=Math.sin(Re*Math.PI);B.position.set(W.bx+Math.sin(P*.9+W.phase)*.04,W.by+Re*.14,W.bz+Math.cos(P*.7+W.phase)*.03);const He=.82+Re*.36;B.scale.set(W.sx*He,W.sy*He,1),B.material.opacity=ge*(.45+.55*ye)}_e=Math.max(0,_e-n*.12);const Le=Be.clamp((g-.48)/.45,0,1)*(1-s*.9)*Math.min(.46,.16+J*.1+_e*.24);Ue.uOpacity.value+=(Le-Ue.uOpacity.value)*Math.min(1,n*2),Ue.uTime.value=P,We.visible=Ue.uOpacity.value>.005;for(const B of tt){if(B.visible=s<.55,!B.visible)continue;B.userData.phase+=n*B.userData.speed;const W=B.userData.phase%3.2;if(W<1.1){const Re=Math.sin(W/1.1*Math.PI)*1.1;B.scale.setScalar(Math.max(.01,Re)),B.position.set(B.userData.bx,Mt+.012,B.userData.bz)}else B.scale.setScalar(.01)}}return{group:a,streamMesh:k,swampMesh:ae,waterfallGroup:se,icicleGroup:K,addRipple:dt,burstSwampBubbles:$t,boostRainbow:()=>{_e=1},toggleWaterfallFlow:e,shatterIcicles:c,getWaveSample:M,update:A,renderWaterPasses:vt,resize:et,setQuality:Ke,dispose:()=>{f.dispose(),F.dispose()}}}const e0=`
  varying vec3 vWorldPos;

  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`,t0=`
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
`;function o0(){const t=new Ne;t.name="TerrariumClouds";const a=[{x:-1.65,y:3.98,z:-.95,scale:1.05,size:[1.58,.96,1.06],speed:.11,phase:.4,seed:1.2},{x:-.15,y:4.06,z:.15,scale:.9,size:[1.36,.84,.96],speed:.14,phase:2.1,seed:3.7},{x:1.55,y:4,z:-.45,scale:1.12,size:[1.68,.98,1.08],speed:.09,phase:4.3,seed:6.4}],l={uTime:{value:0},uSteps:{value:7},uDayFactor:{value:1},uStormAmount:{value:0},uLightning:{value:0},uSunDir:{value:new v(.4,.8,.4)},uSunColor:{value:new i("#fff5e6")},uCloudBaseCol:{value:new i("#f7f7f5")},uCloudShadowCol:{value:new i("#7a8da8")}},f=new Ve(1,1,1),F=[];for(let _=0;_<a.length;_++){const p=a[_],I=new Ft({vertexShader:e0,fragmentShader:t0,uniforms:{...l,uSeed:{value:p.seed},uCloudPos:{value:new v(p.x,p.y,p.z)},uCloudSize:{value:new v(p.size[0]*p.scale,p.size[1]*p.scale,p.size[2]*p.scale)}},transparent:!0,depthWrite:!1,side:To}),q=new w(f,I);q.name="TerrariumCloud",q.renderOrder=6,q.userData={skipGTAO:!0,baseX:p.x,baseY:p.y,baseZ:p.z,baseScale:p.scale,baseSize:p.size,speed:p.speed,phase:p.phase,pulse:0,mat:I},q.position.set(p.x,p.y,p.z),q.scale.set(p.size[0]*p.scale,p.size[1]*p.scale,p.size[2]*p.scale),t.add(q),F.push(q)}let u=0;const G=new i("#f8f9fb"),P=new i("#f5ba88"),d=new i("#414f6b"),C=new i("#3b4250"),h=new i("#7a8da8"),N=new i("#7a5b68"),re=new i("#192130"),k=new i("#1f242d");function L(_){let p=_;for(;p&&!p.userData.baseScale&&p.parent;)p=p.parent;p&&p.userData&&(p.userData.pulse=1)}function ae(_,{hour:p,dayFactor:I,isRaining:q,isStorm:De,lightningFlash:Ae=0,sunDir:we,sunColor:fe}){u+=_,l.uTime.value=u,l.uDayFactor.value=I,l.uLightning.value=Ae,we&&l.uSunDir.value.copy(we).normalize(),fe&&l.uSunColor.value.copy(fe);const Ce=De?1:q?.55:0;l.uStormAmount.value+=(Ce-l.uStormAmount.value)*Math.min(1,_*2);const ze=Math.exp(-Math.pow((p-6.3)/1.4,2))+Math.exp(-Math.pow((p-18.3)/1.5,2)),V=Math.min(.78,ze*.78);l.uCloudBaseCol.value.copy(d).lerp(G,I).lerp(P,V),l.uCloudShadowCol.value.copy(re).lerp(h,I).lerp(N,V),De?(l.uCloudBaseCol.value.lerp(C,.78),l.uCloudShadowCol.value.lerp(k,.82)):q&&(l.uCloudBaseCol.value.lerp(C,.45),l.uCloudShadowCol.value.lerp(k,.52));const z=De?1.18:q?1.1:1;for(const E of F){const Z=E.userData;Z.pulse>0&&(Z.pulse=Math.max(0,Z.pulse-_*1.8));const Xe=Math.sin(u*Z.speed+Z.phase)*.55,X=Math.cos(u*.5+Z.phase)*.04,ue=Be.clamp(Z.baseX+Xe,-2.55,2.55),te=Z.baseY+X,ve=Z.baseZ,Te=1+Math.sin(Z.pulse*Math.PI)*.16,he=Z.baseScale*z*Te,ke=Z.baseSize[0]*he,$=Z.baseSize[1]*he,pe=Z.baseSize[2]*he;E.position.set(ue,te,ve),E.scale.set(ke,$,pe),Z.mat.uniforms.uCloudPos.value.set(ue,te,ve),Z.mat.uniforms.uCloudSize.value.set(ke,$,pe)}}function se(_){l.uSteps.value=_==="high"?10:_==="low"?5:7}return{group:t,clouds:F,pulseCloud:L,setQuality:se,update:ae}}const n0=`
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
`,a0=`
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
`;function s0(){const t=new Ne;t.name="VolumetricSunbeams";const a={uIntensity:{value:0},uColor:{value:new i("#ffdfa8")},uTime:{value:0}},l=new Ft({vertexShader:n0,fragmentShader:a0,uniforms:a,transparent:!0,depthWrite:!1,blending:kt,side:lt}),f=[new v(-.2,2.55,-.75),new v(-1.85,2.35,.35),new v(.95,2.25,1.25)],F=[],u=new v(0,1,0);for(let d=0;d<f.length;d++){const C=new st(.24+d*.04,.72+d*.08,3.6,18,1,!0),h=new w(C,l);h.position.copy(f[d]),t.add(h),F.push(h)}let G=0;function P(d,{hour:C,dayFactor:h,weatherDim:N,sunDir:re}){G+=d,a.uTime.value=G;const k=Math.exp(-Math.pow((C-7)/1.6,2))+Math.exp(-Math.pow((C-17.3)/1.5,2)),L=h*(.042+k*.055)*(1-N*.88);if(a.uIntensity.value=L,a.uColor.value.set("#fff2d4").lerp(new i("#ffb86b"),Math.min(.85,k*.85)),t.visible=L>.005,t.visible&&re){const ae=new Fo().setFromUnitVectors(u,re.clone().normalize());for(const se of F)se.quaternion.copy(ae)}}return{group:t,update:P}}function r0(){const t=new Ne,a=new ne({color:"#cc8f2c",roughness:.62}),l=new ne({color:"#452c19",roughness:.84}),f=new ne({color:"#6b4728",roughness:.72}),F=(_,p)=>{const I=new Zt;return I.moveTo(0,-.145*p),I.quadraticCurveTo(.066*_,-.04*p,.062*_,.06*p),I.quadraticCurveTo(.05*_,.12*p,0,.145*p),I.quadraticCurveTo(-.05*_,.12*p,-.062*_,.06*p),I.quadraticCurveTo(-.066*_,-.04*p,0,-.145*p),I},u=new Nt(F(.95,.96),{depth:.015,bevelEnabled:!0,bevelSegments:2,bevelSize:.005,bevelThickness:.006});u.rotateX(Math.PI/2),u.translate(0,.01,0);const G=new w(u,a);G.castShadow=!0,t.add(G);const P=F(1,1),d=new Po;d.moveTo(0,-.118),d.quadraticCurveTo(.05,-.032,.047,.048),d.quadraticCurveTo(.038,.098,0,.118),d.quadraticCurveTo(-.038,.098,-.047,.048),d.quadraticCurveTo(-.05,-.032,0,-.118),P.holes.push(d);const C=new Nt(P,{depth:.028,bevelEnabled:!0,bevelSegments:1,bevelSize:.003,bevelThickness:.003});C.rotateX(Math.PI/2),C.translate(0,.038,0);const h=new w(C,a);h.castShadow=!0,t.add(h);const N=new Nt(P,{depth:.004,bevelEnabled:!1});N.rotateX(Math.PI/2),N.translate(0,.041,0);const re=new w(N,f),k=new Nt(F(.72,.78),{depth:.004,bevelEnabled:!1});k.rotateX(Math.PI/2),k.translate(0,.015,0);const L=new w(k,l),ae=new w(new Ve(.092,.006,.022),f);ae.position.set(0,.031,-.028);const se=new w(new Ve(.088,.006,.022),f);se.position.set(0,.031,.036);for(const _ of[-1,1]){const p=new Ne,I=new w(new st(.0022,.0022,.14,5),f);I.rotation.x=Math.PI/2;const q=new w(new Ve(.011,.002,.036),f);q.position.z=.075,p.add(I,q),p.position.set(_*.028,.036,.008),p.rotation.set(.06,_*.08,_*.12),t.add(p)}return t.add(re,L,ae,se),t}function i0(t){const a=new Ne;a.name="CabinAndBridge";const l=-2.08,f=.42,F=Se(l,f),u=new Ne;u.name="ValleyCabin",u.position.set(l,F-.03,f),u.rotation.y=.56,u.scale.setScalar(.56);const G=new ne({map:t.pbr.cobble.map,normalMap:t.pbr.cobble.normalMap,normalScale:new Ie(1.2,1.2),roughnessMap:t.pbr.cobble.roughnessMap,roughness:.9}),P=new ne({color:"#6b6760",roughness:.86}),d=new ne({map:t.pbr.planks.map,normalMap:t.pbr.planks.normalMap,normalScale:new Ie(1.1,1.1),roughnessMap:t.pbr.planks.roughnessMap,roughness:.84,color:"#a38264"}),C=new ne({color:"#312015",roughness:.86}),h=new ne({color:"#394f40",roughness:.8}),N=new ne({map:t.pbr.roofTiles.map,normalMap:t.pbr.roofTiles.normalMap,normalScale:new Ie(1.2,1.2),roughnessMap:t.pbr.roofTiles.roughnessMap,roughness:.88,color:"#6b5344"}),re=new w(new Ve(1.18,.26,.98),G);re.position.y=.08,re.castShadow=!0,re.receiveShadow=!0,u.add(re);const k=new w(new Ve(1.04,.56,.84),d);k.position.y=.49,k.castShadow=!0,k.receiveShadow=!0,u.add(k);for(const ie of[-.52,.52])for(const le of[-.42,.42]){const Pe=new w(new Ve(.075,.59,.075),C);Pe.position.set(ie,.49,le),Pe.castShadow=!0,u.add(Pe)}const L=new Zt;L.moveTo(-.52,0),L.lineTo(.52,0),L.lineTo(0,.44),L.closePath();const ae=new Nt(L,{depth:.82,bevelEnabled:!1});ae.translate(0,.77,-.41);const se=new w(ae,d);se.castShadow=!0,u.add(se);const _=.86,p=1.14,I=Math.atan2(.44,.52),q=new w(new Ve(_,.055,p),N);q.position.set(-.32,.99,0),q.rotation.z=I,q.castShadow=!0,q.receiveShadow=!0;const De=new w(new Ve(_,.055,p),N);De.position.set(.32,.99,0),De.rotation.z=-I,De.castShadow=!0,De.receiveShadow=!0;const Ae=new w(new Ve(.1,.09,p+.06),C);Ae.position.set(0,1.22,0),u.add(q,De,Ae);const we=new ne({color:"#e6eef6",roughness:.9,transparent:!0,opacity:0}),fe=new w(new Ve(_+.02,.045,p+.02),we);fe.position.set(-.32,1.03,0),fe.rotation.z=I;const Ce=new w(new Ve(_+.02,.045,p+.02),we);Ce.position.set(.32,1.03,0),Ce.rotation.z=-I,u.add(fe,Ce);const ze=new w(new Ve(.22,1.05,.22),G);ze.position.set(-.34,.95,-.22),ze.castShadow=!0,ze.name="CabinChimney";const V=new w(new Ve(.27,.06,.27),P);V.position.set(-.34,1.49,-.22),V.name="CabinChimney";const z=new w(new st(.05,.06,.12,10),new ne({color:"#9c523b",roughness:.85}));z.position.set(-.34,1.56,-.22),z.name="CabinChimney",u.add(ze,V,z);const E=new ne({color:"#ffe2ad",emissive:new i("#ffaa44"),emissiveIntensity:0,roughness:.2});function Z(ie,le,Pe,Je){const qe=new Ne;qe.position.set(ie,le,Pe),qe.rotation.y=Je;const $e=new w(new Ve(.28,.26,.045),C),Ye=new w(new Ot(.21,.19),E);Ye.position.z=.025;const nt=new w(new Ve(.018,.21,.05),C),xt=new w(new Ve(.23,.018,.05),C),rt=new w(new Ve(.085,.24,.024),h);rt.position.set(-.185,0,.014);const mt=new w(new Ve(.085,.24,.024),h);return mt.position.set(.185,0,.014),qe.add($e,Ye,nt,xt,rt,mt),qe}u.add(Z(.22,.5,.43,0)),u.add(Z(.53,.5,.04,Math.PI/2)),u.add(Z(-.53,.5,.06,-Math.PI/2));const Xe=new w(new Ve(.21,.38,.048),C);Xe.position.set(-.18,.4,.425),u.add(Xe);const X=new w(new Ve(.94,.07,.36),d);X.position.set(-.04,.2,.59),X.castShadow=!0;const ue=new w(new Ve(.96,.04,.42),N);ue.position.set(-.04,.72,.59),ue.rotation.x=.28,ue.castShadow=!0,u.add(X,ue);for(const ie of[-.45,.37]){const le=new w(new Ve(.046,.48,.046),C);le.position.set(ie,.45,.74),u.add(le)}const te=new ne({color:"#ffdf9e",emissive:new i("#ff9d3b"),emissiveIntensity:0}),ve=new w(new st(.028,.022,.065,8),te);ve.position.set(-.34,.58,.7),u.add(ve);const Te=new fo("#ff9d42",0,3.2,1.8);Te.position.set(.15,.55,.85),u.add(Te);const he=new ne({color:"#8f6944",roughness:.88}),ke=new w(new Ve(.12,.02,.34),C);ke.position.set(.62,.07,.04),u.add(ke);for(let ie=0;ie<3;ie++)for(let le=0;le<3-(ie===2?1:0);le++){const Pe=new w(new st(.022,.024,.11,6),he);Pe.rotation.z=Math.PI/2,Pe.position.set(.62,.1+ie*.04,-.05+le*.068+ie*.025),Pe.castShadow=!0,u.add(Pe)}a.add(u);const $=[[-1.82,.64,.068,.3],[-1.72,.74,.062,1.1],[-1.61,.83,.066,2],[-1.5,.9,.058,.7]];for(const[ie,le,Pe,Je]of $){const qe=Se(ie,le),$e=new w(new st(Pe,Pe*1.12,.018,7),P);$e.position.set(ie,qe+.006,le),$e.scale.set(1.25,1,.88),$e.rotation.y=Je,$e.receiveShadow=!0,a.add($e)}const pe=new v,m=[],K=new Lt({map:t.softGlow,color:"#e8edf2",transparent:!0,opacity:0,depthWrite:!1});for(let ie=0;ie<12;ie++){const le=new Gt(K.clone());le.userData={age:ie/12*3.6,driftX:(Math.random()-.5)*.06},a.add(le),m.push(le)}const me=[],j=new wo(.055,.016,8,18);j.rotateX(Math.PI/2);function xe(){z.getWorldPosition(pe);const ie=new Ro({color:"#f2f5f8",transparent:!0,opacity:.78,depthWrite:!1}),le=new w(j,ie);le.position.copy(pe).add(new v(0,.05,0)),le.userData={age:0},a.add(le),me.push(le)}const oe=new ne({color:"#6a6f6e",roughness:.42}),be=[[-.14,.1,.4],[-.03,.14,1.3],[.08,.12,2.2],[.19,.16,.9]];for(const[ie,le,Pe]of be){const Je=Se(ie,le),qe=new w(new Wo(.044,0),oe);qe.position.set(ie,Math.max(Je+.018,1.19),le),qe.scale.set(1.25,.52,.95),qe.rotation.set(.08*Math.sin(Pe),Pe,.06*Math.cos(Pe)),qe.castShadow=!0,qe.receiveShadow=!0,a.add(qe)}const r=new Ne;r.name="Footbridge",r.position.set(-.28,H+.045,1.58),r.rotation.y=.28;const x=new ne({color:"#284421",roughness:.3});for(const ie of[-.14,.14])for(const le of[-.08,.24]){const Pe=new w(new st(.022,.024,.48,7),C);Pe.position.set(ie,-.18,le),Pe.castShadow=!0;const Je=new w(new st(.027,.03,.06,8),x);Je.position.set(ie,-.045,le),r.add(Pe,Je)}for(const ie of[-.12,.12]){const le=new w(new Ve(.026,.026,.44),C);le.position.set(ie,-.01,.08),r.add(le)}for(let ie=0;ie<7;ie++){const le=new w(new Ve(.32,.016,.048),d);le.position.set(0,.01,-.1+ie*.062),le.castShadow=!0,le.receiveShadow=!0,r.add(le)}const U=new ne({color:"#b69252",metalness:.85,roughness:.28}),Y=new w(new st(.014,.016,.28,7),C);Y.position.set(-.14,.14,.24),Y.castShadow=!0;const Q=new w(new Ve(.018,.018,.085),C);Q.position.set(-.14,.27,.27),Q.castShadow=!0,r.add(Y,Q);const Me=new Ne;Me.position.set(-.14,.26,.305);const Fe=new w(new st(.003,.003,.032,6),U);Fe.position.y=-.016;const Ue=new w(new Bt(.026,.02,8),U);Ue.position.y=-.034;const R=new ne({color:"#ffe3a8",emissive:new i("#ffaa3b"),emissiveIntensity:0,roughness:.18}),o=new w(new st(.017,.014,.036,8),R);o.position.y=-.056;const ce=new w(new st(.02,.022,.01,8),U);ce.position.y=-.076;const de=new fo("#ffa040",0,2.2,1.8);de.position.set(0,-.056,0);const We=new Lt({map:t.softGlow,color:"#ffba66",transparent:!0,opacity:0,depthWrite:!1,blending:kt}),_e=new Gt(We);_e.position.set(0,-.056,0),_e.scale.set(.24,.24,1),Me.add(Fe,Ue,o,ce,de,_e),r.add(Me);const Ze=r0();Ze.position.set(.24,-.035,.26),Ze.rotation.y=.65,r.add(Ze),a.add(r);const at=new v(.24,0,.26),ct=new v;let tt=null,Oe=!1,Ee=0,ot=0;function gt(){return Oe=!Oe,tt=Oe,Oe}function ft(){ot=2.4}function bt(ie,{nightWeight:le=0,snowAmount:Pe=0,windStrength:Je=1,freezeAmount:qe=0,waterSystem:$e=null}){Ee+=ie,ot>0&&(ot=Math.max(0,ot-ie)),tt===null?Oe=le>.26:Oe=tt;const Ye=.92+Math.sin(Ee*9.5)*.04+Math.sin(Ee*23)*.04,nt=Oe?(1.7+le*1.3)*Ye:0;E.emissiveIntensity=nt,te.emissiveIntensity=Oe?1.9*Ye:0,Te.intensity=Oe?2.2*Ye:0,R.emissiveIntensity=Oe?(2.6+le*1.4)*Ye:0,de.intensity=Oe?1.55*Ye:0,We.opacity=Oe?.36*Ye:0,Me.rotation.z=Je*(.045+Math.sin(Ee*2.4)*.065),Me.rotation.x=Je*Math.cos(Ee*1.9)*.045,we.opacity=Math.min(.95,Pe*1.1);const xt=(1-qe*.8)*(.025+ot*.14);let rt=Math.sin(Ee*2.1)*.004*(1-qe),mt=0,St=0;if($e&&$e.getWaveSample){r.updateMatrixWorld(!0),ct.copy(at).applyMatrix4(r.matrixWorld);const Ke=$e.getWaveSample(ct.x,ct.z);rt=Ke.height,mt=Ke.slopeX,St=Ke.slopeZ}Ze.position.y=-.035+rt*1.65,Ze.rotation.z=Be.clamp(-mt*.35+Math.sin(Ee*2.8)*xt,-.32,.32),Ze.rotation.x=Be.clamp(St*.35+Math.cos(Ee*2.3)*xt*.6,-.28,.28),z.getWorldPosition(pe);const Pt=(Oe?.36:.18)*(1+Pe*.6);for(const Ke of m){Ke.userData.age+=ie*.68,Ke.userData.age>3.6&&(Ke.userData.age-=3.6);const et=Ke.userData.age/3.6;Ke.position.set(pe.x+et*.24*Je+Math.sin(Ee*1.5+et*4)*.03,pe.y+.04+et*.85,pe.z+Ke.userData.driftX*et*2.2);const vt=.08+et*.24;Ke.scale.set(vt,vt,1),Ke.material.opacity=Math.sin(et*Math.PI)*Pt}for(let Ke=me.length-1;Ke>=0;Ke--){const et=me[Ke];et.userData.age+=ie;const vt=et.userData.age/2.4;if(vt>=1){a.remove(et),et.material.dispose(),me.splice(Ke,1);continue}et.position.y+=ie*.45,et.position.x+=ie*.1*Je;const dt=1+vt*1.6;et.scale.set(dt,dt,dt),et.material.opacity=(1-vt)*.75}}return{group:a,cabinGroup:u,chimney:ze,chimneyRim:V,bridgeGroup:r,toggleLights:gt,emitSmokeRing:xe,rockBoat:ft,update:bt,isLightsOn:()=>Oe,clearManualLightOverride:()=>{tt=null}}}function ee(t){const a=Math.sin(t*12.9898+78.233)*43758.5453;return a-Math.floor(a)}const c0={spring:[new i("#4f8a36"),new i("#68a044"),new i("#3b6e29")],summer:[new i("#2d5e24"),new i("#3c752d"),new i("#214a1b")],autumn:[new i("#c85224"),new i("#db9024"),new i("#9e2f1e")],winter:[new i("#cfdbe6"),new i("#bac8d6"),new i("#e2ebf3")]},l0={spring:[new i("#efb2c6"),new i("#f5cad8"),new i("#df92ad")],summer:[new i("#3a732f"),new i("#4a8739"),new i("#2d5d24")],autumn:[new i("#d25a2c"),new i("#e29232"),new i("#b43a26")],winter:[new i("#d6e1eb"),new i("#c3d0dc"),new i("#e8eff6")]},pt={spring:new i("#4a7a2e"),summer:new i("#326022"),autumn:new i("#866528"),winter:new i("#5a6252")};function Rt(t,a,l,f,F=6){const u=new ko(t,a,1,F,!1),G=u.attributes.position,P=t.computeFrenetFrames(a,!1),d=F+1;for(let C=0;C<=a;C++){const h=C/a,N=Be.lerp(l,f,Math.pow(h,.85)),re=t.getPointAt(h),k=P.normals[C],L=P.binormals[C];for(let ae=0;ae<d;ae++){const se=C*d+ae,_=ae/F*Math.PI*2,p=Math.sin(_),I=-Math.cos(_);G.setXYZ(se,re.x+N*(I*k.x+p*L.x),re.y+N*(I*k.y+p*L.y),re.z+N*(I*k.z+p*L.z))}}return u.computeVertexNormals(),u}function u0(){const a=[],l=[],f=[];for(let u=0;u<=2;u++){const G=u/2,P=.0086*(1-G*.92),d=G*.088,C=G*G*.026;a.push(-P,d,C),a.push(P,d,C),l.push(0,G),l.push(1,G)}for(let u=0;u<2;u++){const G=u*2,P=G+1,d=G+2,C=G+3;f.push(G,P,d,P,C,d)}const F=new yt;return F.setAttribute("position",new wt(a,3)),F.setAttribute("uv",new wt(l,2)),F.setIndex(f),F.computeVertexNormals(),F}function mo(t,a,l=.04){const f=new Ot(t,a,2,2),F=f.attributes.position;for(let u=0;u<F.count;u++){const G=F.getX(u),P=F.getY(u),d=G/(t*.5),C=P/(a*.5);F.setZ(u,-(d*d+C*C*.6)*l)}return f.computeVertexNormals(),f}function p0(t){const a=new Ne;a.name="FloraGroup";const l=new ne({map:t.pbr.bark.map,normalMap:t.pbr.bark.normalMap,normalScale:new Ie(1.3,1.3),roughnessMap:t.pbr.bark.roughnessMap,roughness:.92}),f=[],F=[],u=[];function G(e,c,M=.56,A=1,n=!1){const s=Se(e,c),g=new Ne;g.position.set(e,s-.04,c);const y=(ee(A)-.5)*.14*M,b=(ee(A+1)-.5)*.14*M,D=new v(y,.56*M,b),T=new ht([new v(0,0,0),new v(y*.4,.28*M,b*.4),D]),S=new w(Rt(T,8,.068*M,.036*M,6),l);S.castShadow=!0,g.add(S);const O=4;for(let J=0;J<O;J++){const ge=J/O*Math.PI*2+ee(A+J*3)*.55,Ge=(.3+ee(A+J*7)*.12)*M,Le=(.28+ee(A+J*11)*.14)*M,B=D.clone().add(new v(Math.cos(ge)*Ge,Le,Math.sin(ge)*Ge)),W=new ht([D,B]),Re=new w(Rt(W,5,.03*M,.011*M,5),l);Re.castShadow=!0,g.add(Re);for(let ye=0;ye<18;ye++){const He=(ee(A+J*29+ye*3)-.5)*.36*M,je=(ee(A+J*37+ye*5)-.38)*.26*M,ut=(ee(A+J*41+ye*7)-.5)*.36*M;f.push({pos:B.clone().add(new v(He,je,ut)).add(g.position),rotX:(ee(A+ye*11+J)-.5)*1.15,rotY:ee(A+ye*13+J)*Math.PI*2,rotZ:(ee(A+ye*17+J)-.5)*.9,scale:(.28+ee(A+ye*23)*.14)*M,colorIdx:(J+ye)%3,isCherry:n,phase:ee(A+J+ye*2)*Math.PI*2})}if(!n){const ye=ee(A+J*19)>.35?2:1;for(let He=0;He<ye;He++){const je=ge+(ee(A+J*43+He*17)-.5)*1.1,ut=(.14+ee(A+J*53+He*23)*.14)*M,Ct=(-.05+ee(A+J*61+He*31)*.14)*M;F.push({pos:B.clone().add(new v(Math.cos(je)*ut,Ct,Math.sin(je)*ut)).add(g.position),scale:(.017+ee(A+J*71+He*13)*.008)*(M/.58),kind:(A+J+He)%3})}}}a.add(g)}function P(e,c,M=.58,A=10){const n=Se(e,c),s=new Ne;s.position.set(e,n-.05,c);const g=M*(.82+ee(A*3.1)*.42),y=M*(.86+ee(A*5.7)*.34),b=(ee(A)-.5)*.11*g,D=(ee(A+4)-.5)*.08*g,T=new ht([new v(0,0,0),new v(b*.4,.5*g,D*.4+.02*g),new v(b,1.02*g,D+.03*g)]),S=new w(Rt(T,7,.046*y,.011*y,5),l);S.castShadow=!0,s.add(S);for(let O=0;O<6;O++){const J=.18+O*.152+(ee(A+O*7)-.5)*.03,ge=T.getPointAt(Be.clamp(J,.12,.98)).add(s.position),Ge=O/5,Le=8-Math.floor(O*.55),B=(.43-O*.048)*y;for(let W=0;W<Le;W++){if(O>0&&O<5&&ee(A+O*17+W*11)<.16)continue;const Re=(ee(A+O*13+W*5)-.5)*.38,ye=W/Le*Math.PI*2+O*.78+Re,He=.78+ee(A+O*19+W*3)*.44,je=B*He;u.push({pos:ge.clone().add(new v(Math.cos(ye)*je*.19,(ee(W+O)-.5)*.02,Math.sin(ye)*je*.19)),rotY:-ye+Math.PI/2,pitch:.68+(ee(A+O*10+W)-.5)*.28,scale:je,phase:A+O+W,tierNorm:Ge})}u.push({pos:ge.clone(),rotY:O*1.3+ee(A+O)*.8,pitch:.26+(ee(A+O*3)-.5)*.14,scale:B*(.85+ee(A+O*9)*.22),phase:A+O,tierNorm:Math.min(1,Ge+.1)})}a.add(s)}const d=[[-2.75,.15,.68,11,!1],[-2.52,.86,.58,19,!0],[-1.45,.22,.62,27,!1],[-2.92,1.48,.55,33,!1],[-1.85,1.52,.52,41,!1],[-.95,.45,.54,49,!1],[1.05,.18,.56,57,!1],[1.62,.42,.62,65,!0],[2.65,1.25,.58,73,!1],[2.18,-.25,.55,81,!1],[-2.85,-.65,.6,89,!1],[2.95,-.82,.52,97,!1]];for(const[e,c,M,A,n]of d)G(e,c,M,A,n);const C=[[-2.95,-1.85,.64],[-2.55,-1.25,.56],[-2.12,-1.92,.72],[-1.75,-1.15,.58],[-1.42,-2.25,.62],[-.95,-1.1,.52],[-.72,-1.95,.66],[-.45,-1.35,.48],[.25,-1.55,.52],[.58,-1.05,.58],[.88,-1.98,.68],[1.12,-.75,.54],[1.38,-1.92,.64],[1.88,-1.12,.56],[2.25,-1.82,.66],[2.52,-.88,.54],[2.95,-1.62,.62],[-3.12,-.15,.52],[-2.35,-.45,.46],[.75,-.32,.48],[1.52,-.38,.5],[-1.62,-.58,.46],[2.85,-.25,.48],[-.62,-2.35,.56],[-2.68,-.85,.34],[-1.22,-.82,.38],[.42,-.78,.32],[1.82,-.68,.36],[2.42,-1.32,.4],[-1.92,-1.58,.42],[1.05,-1.45,.35],[-.15,-1.9,.44]];for(let e=0;e<C.length;e++){const[c,M,A]=C[e];P(c,M,A,110+e*7)}const h=new Ht,N={uTime:{value:0},uWind:{value:1},uWinterShrink:{value:1}},re=mo(1,1,.08),k=new ne({map:t.leafCard,alphaTest:.42,side:lt,roughness:.78});k.onBeforeCompile=e=>{e.uniforms.uTime=N.uTime,e.uniforms.uWind=N.uWind,e.uniforms.uWinterShrink=N.uWinterShrink,e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
        uniform float uTime;
        uniform float uWind;
        uniform float uWinterShrink;`).replace("#include <begin_vertex>",`#include <begin_vertex>
        transformed *= uWinterShrink;
        #ifdef USE_INSTANCING
          vec4 iOrigin = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float lPhase = iOrigin.x * 3.7 + iOrigin.z * 2.9 + iOrigin.y * 4.3;
          float lSway = sin(uTime * 1.9 + lPhase) * 0.045 * uWind;
          float lc = cos(lSway);
          float ls = sin(lSway);
          transformed.yz = mat2(lc, -ls, ls, lc) * transformed.yz;
          transformed.xz = mat2(lc, -ls * 0.5, ls * 0.5, lc) * transformed.xz;
        #endif`)};const L=new Dt(re,k,f.length);L.castShadow=!0,L.receiveShadow=!0;for(let e=0;e<f.length;e++){const c=f[e];h.position.copy(c.pos),h.rotation.set(c.rotX,c.rotY,c.rotZ),h.scale.setScalar(c.scale),h.updateMatrix(),L.setMatrixAt(e,h.matrix)}L.instanceMatrix.needsUpdate=!0,L.name="DeciduousCanopy",a.add(L);const ae={uTime:{value:0},uWind:{value:1},uFruitScale:{value:.88}},se=new it(1,9,7),_=new ne({color:"#ffffff",roughness:.26,metalness:.05});_.onBeforeCompile=e=>{e.uniforms.uTime=ae.uTime,e.uniforms.uWind=ae.uWind,e.uniforms.uFruitScale=ae.uFruitScale,e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
        uniform float uTime;
        uniform float uWind;
        uniform float uFruitScale;`).replace("#include <begin_vertex>",`#include <begin_vertex>
        transformed *= uFruitScale;
        #ifdef USE_INSTANCING
          vec4 fOrigin = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float fPhase = fOrigin.x * 3.7 + fOrigin.z * 2.9 + fOrigin.y * 4.3;
          float fSway = sin(uTime * 1.9 + fPhase) * 0.04 * uWind;
          transformed.x += fSway * 0.4;
        #endif`)};const p=new Dt(se,_,Math.max(1,F.length));p.name="OrchardFruits",p.castShadow=!1,p.receiveShadow=!0;for(let e=0;e<F.length;e++){const c=F[e];h.position.copy(c.pos),h.rotation.set(0,0,0),h.scale.set(c.scale,c.scale*.92,c.scale),h.updateMatrix(),p.setMatrixAt(e,h.matrix)}p.instanceMatrix.needsUpdate=!0,a.add(p);const I=[],q=new it(.019,8,6),De=[new ne({color:"#d93d32",roughness:.26,metalness:.05}),new ne({color:"#ec9234",roughness:.28,metalness:.04}),new ne({color:"#f07c6a",roughness:.28,metalness:.04})],Ae={uTime:{value:0},uWind:{value:1}},we=mo(1,1,.07),fe=new ne({map:t.pineBoughCard,alphaTest:.36,side:lt,roughness:.86,color:"#ffffff"});fe.onBeforeCompile=e=>{e.uniforms.uTime=Ae.uTime,e.uniforms.uWind=Ae.uWind,e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
        uniform float uTime;
        uniform float uWind;`).replace("#include <begin_vertex>",`#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec4 pOrigin = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float pPhase = pOrigin.x * 3.1 + pOrigin.z * 2.7 + pOrigin.y * 3.9;
          float pSway = sin(uTime * 1.6 + pPhase) * 0.03 * uWind;
          float pc = cos(pSway);
          float ps = sin(pSway);
          transformed.yz = mat2(pc, -ps, ps, pc) * transformed.yz;
        #endif`)};const Ce=new Dt(we,fe,u.length);Ce.castShadow=!0,Ce.receiveShadow=!0;for(let e=0;e<u.length;e++){const c=u[e];h.position.copy(c.pos),h.rotation.set(0,c.rotY,0),h.rotateX(c.pitch),h.scale.setScalar(c.scale),h.updateMatrix(),Ce.setMatrixAt(e,h.matrix)}Ce.instanceMatrix.needsUpdate=!0,a.add(Ce);const ze=new Ne;ze.name="FloraDetailDecor",a.add(ze);const V=[[-.68,-.62,.22],[.38,-.56,.24],[-.52,.35,.2],[.48,.36,.22],[-2.42,.22,.2],[-1.72,.25,.18],[1.95,.05,.24],[2.15,.78,.22],[2.92,.62,.22],[2.78,-.15,.2],[-1.25,1.72,.19],[2.35,1.48,.21]],z=[];for(let e=0;e<V.length;e++){const[c,M,A]=V[e];if(_t(c,M)<.44)continue;const n=Se(c,M);if(n<H+.01)continue;const s=t.cloneNormalizedModel("fern",A,!1,!1);s&&(s.position.set(c,n-.02,M),s.rotation.y=e*1.4,ze.add(s),z.push(s))}const E=[[-.48,-.35,.12],[.32,-.25,.11],[-2.58,.65,.12],[2.12,.42,.14],[2.85,.22,.12],[.68,.86,.11]];for(let e=0;e<E.length;e++){const[c,M,A]=E[e],n=Se(c,M),s=t.cloneNormalizedModel("moss",A,!1,!1);s&&(s.position.set(c,n-.015,M),s.rotation.y=e*1.9,ze.add(s))}const Z=new Ne,Xe=new ht([new v(-.22,.02,-.04),new v(-.04,.055,.02),new v(.14,.095,-.02),new v(.28,.14,.04)]),X=new w(Rt(Xe,12,.042,.018,7),l);X.castShadow=!0,X.receiveShadow=!0,Z.add(X);const ue=new ht([new v(.05,.065,.01),new v(.12,.14,.08)]),te=new w(Rt(ue,6,.018,.006,5),l),ve=new ht([new v(-.08,.045,.01),new v(-.15,.11,-.07)]),Te=new w(Rt(ve,6,.016,.005,5),l);Z.add(te,Te),Z.position.set(2.55,Mt-.08,.18),Z.rotation.set(.12,.85,.15),a.add(Z);const he=4600,ke=u0(),$={uTime:{value:0},uWind:{value:1},uSeasonCol:{value:new i("#4a7a2e")},uSnow:{value:0},uSunDir:{value:new v(.5,.8,.4)},uBrushPos:{value:new v(0,-100,0)},uBrushDir:{value:new Ie(0,0)},uBrushStrength:{value:0}},pe=new ne({color:"#ffffff",roughness:.82,metalness:.02,side:lt});pe.onBeforeCompile=e=>{e.uniforms.uTime=$.uTime,e.uniforms.uWind=$.uWind,e.uniforms.uSeasonCol=$.uSeasonCol,e.uniforms.uSnow=$.uSnow,e.uniforms.uSunDir=$.uSunDir,e.uniforms.uBrushPos=$.uBrushPos,e.uniforms.uBrushDir=$.uBrushDir,e.uniforms.uBrushStrength=$.uBrushStrength,e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
        uniform float uTime;
        uniform float uWind;
        uniform vec3 uBrushPos;
        uniform vec2 uBrushDir;
        uniform float uBrushStrength;
        varying float vHeightNorm;
        varying vec3 vGrassWorldPos;`).replace("#include <begin_vertex>",`#include <begin_vertex>
        vHeightNorm = clamp(position.y / 0.088, 0.0, 1.0);
        vec4 instPos = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float gust = sin(uTime * 2.1 + instPos.x * 2.6 + instPos.z * 1.9) * 0.5 + 0.5;
        float sway = (sin(uTime * 3.3 + instPos.x * 4.8) * 0.018 + gust * 0.016) * uWind;
        transformed.x += sway * vHeightNorm * vHeightNorm;
        transformed.z += cos(uTime * 2.7 + instPos.z * 4.2) * 0.010 * uWind * vHeightNorm * vHeightNorm;
        vec2 toBlade = instPos.xz - uBrushPos.xz;
        float bDist = length(toBlade);
        float bMask = smoothstep(0.95, 0.05, bDist) * uBrushStrength;
        if (bMask > 0.001) {
          vec2 partDir = toBlade / max(bDist, 0.02);
          vec2 bend = partDir * 0.028 + uBrushDir * 0.065;
          transformed.xz += bend * bMask * vHeightNorm * vHeightNorm;
          transformed.y -= 0.018 * bMask * vHeightNorm * vHeightNorm;
        }
        vGrassWorldPos = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
        uniform vec3 uSeasonCol;
        uniform float uSnow;
        uniform vec3 uSunDir;
        varying float vHeightNorm;
        varying vec3 vGrassWorldPos;`).replace("#include <color_fragment>",`#include <color_fragment>
        vec3 baseTint = uSeasonCol * (0.40 + 0.68 * pow(vHeightNorm, 0.72));
        vec3 viewD = normalize(cameraPosition - vGrassWorldPos);
        float sss = pow(max(dot(viewD, -normalize(uSunDir)), 0.0), 3.0) * vHeightNorm * (1.0 - uSnow);
        baseTint += uSeasonCol * vec3(0.45, 0.60, 0.18) * sss * 0.75;
        vec3 snowTip = mix(baseTint, vec3(0.88, 0.93, 0.98), uSnow * smoothstep(0.32, 1.0, vHeightNorm) * 0.85);
        diffuseColor.rgb *= snowTip;`)};const m=new Dt(ke,pe,he);m.receiveShadow=!0;const K=new i;let me=0,j=0;for(;me<he&&j<9e3;){j++;const e=(ee(j*1.7)*2-1)*3.38,c=(ee(j*3.1+5)*2-1)*2.58;if(Math.hypot(e+2.08,c-.42)<.55||qt(e,c)<.14||_t(e,c)<.24)continue;const M=ao(e,c);if(M.height<H+.03)continue;const A=Se(e+.07,c),n=Se(e,c+.07);if(Math.hypot(A-M.height,n-M.height)/.07>.78)continue;const g=.78+ee(j*13.7)*.34,y=5+Math.floor(ee(j*19.3)*5);for(let b=0;b<y&&me<he;b++){const D=ee(j*7+b*3.1)*Math.PI*2,T=ee(j*11+b*5.3)*.058,S=Be.clamp(e+Math.cos(D)*T,-3.42,3.42),O=Be.clamp(c+Math.sin(D)*T,-2.62,2.62),J=Se(S,O);if(J<H+.02)continue;h.position.set(S,J-.01,O),h.rotation.set((ee(j+b*2.1)-.5)*.24,D+(ee(b*9.7)-.5)*.8,(ee(j+b*4.7)-.5)*.24);const ge=.58+ee(j*3+b*7.1)*.62;h.scale.set(ge,ge*(.76+M.meadow*.35),ge),h.updateMatrix(),m.setMatrixAt(me,h.matrix),K.setRGB(g,g*(.96+ee(b)*.08),g*.92),m.setColorAt(me,K),me++}}m.count=me,m.instanceMatrix.needsUpdate=!0,m.instanceColor&&(m.instanceColor.needsUpdate=!0),a.add(m);const xe=new ne({color:"#456430",roughness:.85}),oe=new ne({color:"#583722",roughness:.92}),be=[[2.12,.12],[2.25,.65],[2.98,.32],[2.85,-.05],[2.52,.82]];for(let e=0;e<be.length;e++){const[c,M]=be[e],A=Math.max(Mt-.1,Se(c,M));for(let n=0;n<5;n++){const s=c+(ee(e*10+n)-.5)*.16,g=M+(ee(e*15+n)-.5)*.16,y=.24+ee(e*20+n)*.2,b=new w(new st(.006,.011,y,5),xe);if(b.position.set(s,A+y*.42,g),b.rotation.z=(ee(e+n)-.5)*.26,b.castShadow=!1,a.add(b),n%2===0){const D=new w(new st(.014,.014,.07,7),oe);D.position.set(s,A+y*.78,g),D.rotation.z=b.rotation.z,a.add(D)}}}const r=[[-.55,1.38],[.58,1.02],[1.92,1.25],[2.35,1.72],[-.12,2.02],[2.18,2.28]];for(let e=0;e<r.length;e++){const[c,M]=r[e],A=Math.max(H-.06,Se(c,M));for(let n=0;n<6;n++){const s=n/6*Math.PI*2+ee(e*7+n),g=c+Math.cos(s)*.04,y=M+Math.sin(s)*.04,b=.09+ee(e*11+n)*.08,D=new w(new Bt(.006,b,4),xe);D.position.set(g,A+b*.42,y),D.rotation.set((ee(n+3)-.5)*.45,s,(ee(e+n)-.5)*.45),a.add(D)}}const x=[[2.38,.36,.11],[2.68,.44,.12],[2.52,.16,.1],[2.78,.22,.11]],U=new ne({color:"#3f6e34",roughness:.52}),Y=new ne({color:"#f7c1d0",roughness:.48,side:lt}),Q=new ne({color:"#f2c84b",roughness:.5}),Me=[];for(let e=0;e<x.length;e++){const[c,M,A]=x[e],n=new w(new st(A,A,.012,16,1,!1,0,Math.PI*1.82),U);if(n.position.set(c,Mt+.008,M),n.rotation.y=e*1.3,n.receiveShadow=!0,a.add(n),e<2){const s=new Ne;s.position.set(c,Mt+.014,M);const g=new w(new it(.014,8,8),Q);g.position.y=.012,s.add(g);for(let y=0;y<8;y++){const b=y/8*Math.PI*2,D=new w(new Bt(.013,.036,5),Y);D.position.set(Math.cos(b)*.018,.015,Math.sin(b)*.018),D.rotation.z=-Math.cos(b)*.72,D.rotation.x=Math.sin(b)*.72,s.add(D)}a.add(s),Me.push(s)}}const Fe=new Ne;a.add(Fe);const Ue=[],R=[],o=[],ce=["#f6d458","#e99eb6","#b7a9f2","#f7f3eb"],de=new st(.003,.005,.058,4),We=new it(.01,6,5),_e=new it(.007,6,6),Ze=new Map(ce.map(e=>[e,new ne({color:e,roughness:.55})])),at=new st(.006,.01,.044,6),ct=new it(.026,10,6,0,Math.PI*2,0,Math.PI*.56),tt=new ne({color:"#d7dfd9",roughness:.7});function Oe(e,c,M,A){for(let n=0;n<6;n++){const s=new Gt(new Lt({map:t.softGlow,color:A,transparent:!0,opacity:.9,depthWrite:!1,blending:kt}));s.position.set(e+(Math.random()-.5)*.04,c+.04,M+(Math.random()-.5)*.04),s.scale.setScalar(.036),s.userData={age:0,vx:(Math.random()-.5)*.09,vy:.14+Math.random()*.12,vz:(Math.random()-.5)*.09},Fe.add(s),o.push(s)}}function Ee(e,c,M,A=!1){const n=Se(e,c);if(n<H+.02)return;const s=new Ne;s.position.set(e,n-.008,c);const g=new w(de,xe);g.position.y=.028,s.add(g);let y=Ze.get(M);y||(y=new ne({color:M,roughness:.55}),Ze.set(M,y));for(let D=0;D<5;D++){const T=D/5*Math.PI*2,S=new w(We,y);S.scale.set(1.2,.45,.8),S.position.set(Math.cos(T)*.011,.058,Math.sin(T)*.011),S.rotation.y=-T,s.add(S)}const b=new w(_e,Q);b.position.y=.06,s.add(b),A&&(s.scale.setScalar(.01),R.push({mesh:s,t:0}),Oe(e,n,c,M)),Fe.add(s)}function ot(e,c,M=!1){const A=Se(e,c);if(A<H+.01)return;const n=new Ne;n.position.set(e,A-.008,c);const s=new w(at,tt);s.position.y=.022;const g=new ne({color:"#8cf4de",emissive:new i("#42e3c2"),emissiveIntensity:.1,roughness:.35}),y=new w(ct,g);y.position.y=.044,n.add(s,y),M&&(n.scale.setScalar(.01),R.push({mesh:n,t:0}),Oe(e,A,c,"#70f5d8")),Fe.add(n),Ue.push({mat:g,phase:Math.random()*6})}for(let e=0;e<12;e++){const c=-2.9+ee(e*4.1)*5.6,M=.1+ee(e*7.3)*2.1;Se(c,M)>H+.05&&qt(c,M)>.16&&Ee(c,M,ce[e%ce.length],!1)}const gt=[[-2.42,.18],[-1.52,.34],[2.15,.12],[2.85,.68],[.55,.48]];for(const[e,c]of gt)ot(e,c,!1);const ft=[],bt=["#c94222","#df7624","#e8a228","#a62a1d"],ie=new Ao(.026,5);ie.rotateX(-Math.PI/2);for(let e=0;e<8;e++){const c=new w(ie,new ne({color:bt[e%bt.length],roughness:.72,side:lt}));c.userData={cx:.95+(ee(e*3.3)-.5)*1.4,cz:1.85+(ee(e*6.7)-.5)*.85,phase:e*1.2},c.position.set(c.userData.cx,H+.008,c.userData.cz),c.visible=!1,a.add(c),ft.push(c)}function le(e,c){const M=Be.clamp(e.x,-3.35,3.35),A=Be.clamp(e.z,-2.55,2.55);if(c)return ot(M,A,!0),"mushroom";const n=ce[Math.floor(Math.random()*ce.length)];return Ee(M,A,n,!0),"flower"}function Pe(e,c=0,M=0,A=1){if(!e)return;$.uBrushPos.value.copy(e);const n=Math.hypot(c,M);if(n>.001&&$.uBrushDir.value.set(c/n,M/n),$.uBrushStrength.value=Math.min(1.35,Math.max($.uBrushStrength.value,A)),A>.65&&Math.random()<.36&&o.length<48){const s=new Gt(new Lt({map:t.softGlow,color:"#f8d2df",transparent:!0,opacity:.78,depthWrite:!1}));s.position.set(e.x+(Math.random()-.5)*.24,e.y+.08,e.z+(Math.random()-.5)*.24),s.scale.setScalar(.032),s.userData={age:0,vx:(n>.001?c/n:Math.random()-.5)*.35+(Math.random()-.5)*.12,vy:.16+Math.random()*.14,vz:(n>.001?M/n:Math.random()-.5)*.35+(Math.random()-.5)*.12},Fe.add(s),o.push(s)}}const Je={spring:[new i("#f28f7e"),new i("#e8685c"),new i("#f4b266")],summer:[new i("#d94638"),new i("#92ba46"),new i("#eb8244")],autumn:[new i("#cc2e22"),new i("#eb8824"),new i("#e24e2b")],winter:[new i("#b63834"),new i("#c84e42"),new i("#a4302c")]};let qe=0;function $e(e,c=null){if(!e)return 0;if(qe>.55)return Oe(e.x,e.y,e.z,"#e8f4ff"),0;let M=0;const A=F.map(s=>({fr:s,dSq:s.pos.distanceToSquared(e)})).filter(s=>s.dSq<.72).sort((s,g)=>s.dSq-g.dSq).slice(0,4),n=A.length>0?A.map(s=>s.fr):[];for(let s=0;s<n.length&&I.length<24;s++){const g=n[s],y=De[g.kind%De.length],b=new w(q,y);b.position.copy(g.pos),b.scale.set(1,.92,1),b.userData={vx:(Math.random()-.5)*.42,vy:.18+Math.random()*.22,vz:(Math.random()-.5)*.42,age:0,bounces:0,waterSystem:c},Fe.add(b),I.push(b),M++}return Oe(e.x,e.y,e.z,M>0?"#f6a26c":"#f4c0d2"),M}let Ye=0,nt="";const xt=[new i,new i,new i],rt=[new i,new i,new i],mt=[new i,new i,new i],St=new i,Pt=new i,Ke=new i("#1a361e"),et=new i("#39693d"),vt=new i("#bfd3e2");function dt(e,c,M,A){const n=e.spring[c],s=e.summer[c],g=e.autumn[c],y=e.winter[c];A.setRGB(n.r*M.spring+s.r*M.summer+g.r*M.autumn+y.r*M.winter,n.g*M.spring+s.g*M.summer+g.g*M.autumn+y.g*M.winter,n.b*M.spring+s.b*M.summer+g.b*M.autumn+y.b*M.winter)}function $t(e,{weights:c,snowAmount:M,nightWeight:A,windStrength:n=1,sunDir:s}){Ye+=e,$.uTime.value=Ye,$.uWind.value=n,$.uSnow.value=M,$.uBrushStrength.value*=Math.exp(-e*3.2),s&&$.uSunDir.value.copy(s),qe=c.winter,N.uTime.value=Ye,N.uWind.value=n,N.uWinterShrink.value=Math.max(.15,1-c.winter*.85),ae.uTime.value=Ye,ae.uWind.value=n;const g=c.spring*.78+c.summer*.98+c.autumn*1.18;ae.uFruitScale.value=g,p.visible=g>.06,Ae.uTime.value=Ye,Ae.uWind.value=n,$.uSeasonCol.value.setRGB(pt.spring.r*c.spring+pt.summer.r*c.summer+pt.autumn.r*c.autumn+pt.winter.r*c.winter,pt.spring.g*c.spring+pt.summer.g*c.summer+pt.autumn.g*c.autumn+pt.winter.g*c.winter,pt.spring.b*c.spring+pt.summer.b*c.summer+pt.autumn.b*c.autumn+pt.winter.b*c.winter);const y=`${c.spring.toFixed(2)}_${c.summer.toFixed(2)}_${c.autumn.toFixed(2)}_${c.winter.toFixed(2)}_${M.toFixed(2)}`;if(y!==nt){nt=y;for(let S=0;S<3;S++)dt(c0,S,c,xt[S]),dt(l0,S,c,rt[S]),dt(Je,S,c,mt[S]);for(let S=0;S<f.length;S++){const O=f[S];St.copy(O.isCherry?rt[O.colorIdx]:xt[O.colorIdx]),L.setColorAt(S,St)}L.instanceColor&&(L.instanceColor.needsUpdate=!0);for(let S=0;S<F.length;S++)p.setColorAt(S,mt[F[S].kind]);p.instanceColor&&(p.instanceColor.needsUpdate=!0);for(let S=0;S<u.length;S++){const O=u[S];Pt.copy(Ke).lerp(et,O.tierNorm??.5).lerp(vt,M*.65),Ce.setColorAt(S,Pt)}Ce.instanceColor&&(Ce.instanceColor.needsUpdate=!0);const D=Math.max(.42,1-c.winter*.58);for(let S=0;S<z.length;S++)z[S].scale.setScalar(D);const T=Math.max(.01,c.spring*.8+c.summer*1.1+c.autumn*.25);for(const S of Me)S.visible=T>.12,S.scale.setScalar(T)}for(const D of Ue){const T=.78+Math.sin(Ye*2.4+D.phase)*.22;D.mat.emissiveIntensity=(.08+A*1.55)*T}for(let D=R.length-1;D>=0;D--){const T=R[D];T.t=Math.min(1,T.t+e*1.6);const S=T.t,O=S===1?1:1-Math.pow(2,-10*S)*Math.cos((S*10-.75)*(2*Math.PI/3));T.mesh.scale.setScalar(Math.max(.01,O)),T.t>=1&&R.splice(D,1)}for(let D=o.length-1;D>=0;D--){const T=o[D];T.userData.age+=e;const S=T.userData.age/1.25;if(S>=1){Fe.remove(T),T.material.dispose(),o.splice(D,1);continue}T.position.x+=T.userData.vx*e,T.position.y+=T.userData.vy*e,T.position.z+=T.userData.vz*e,T.material.opacity=(1-S)*.9}for(let D=I.length-1;D>=0;D--){const T=I[D],S=T.userData;if(S.age+=e,S.age>14){Fe.remove(T),I.splice(D,1);continue}if(S.age>12.5){const O=Math.max(.01,(14-S.age)/1.5);T.scale.set(O,O*.92,O)}if(S.bounces<3){S.vy-=3.2*e,T.position.x=Be.clamp(T.position.x+S.vx*e,-3.35,3.35),T.position.z=Be.clamp(T.position.z+S.vz*e,-2.55,2.55),T.position.y+=S.vy*e;const O=Se(T.position.x,T.position.z),J=Math.max(O,H-.01);T.position.y<=J+.018&&(T.position.y=J+.018,O<H-.02&&S.bounces===0&&S.waterSystem&&S.waterSystem.addRipple&&S.waterSystem.addRipple(T.position.x,T.position.z,.55),S.vy=-S.vy*.36,S.vx*=.52,S.vz*=.52,S.bounces++)}}const b=c.autumn>.28&&M<.35;for(const D of ft){if(D.visible=b,!b)continue;const T=D.userData.phase;D.position.set(D.userData.cx+Math.sin(Ye*.25+T)*.14,H+.008,D.userData.cz+Math.cos(Ye*.22+T)*.1),D.rotation.y=Ye*.3+T}}return{group:a,grassMesh:m,detailDecorGroup:ze,leafInstanced:L,fruitInstanced:p,lilyPadPositions:x,plantAt:le,shakeTreeAt:$e,applyWindBrush:Pe,update:$t}}function f0(){const t=[new Ie(0,-.042),new Ie(.008,-.03),new Ie(.014,-.01),new Ie(.018,.01),new Ie(.016,.028),new Ie(.008,.04),new Ie(0,.046)],a=new Uo(t,10);return a.rotateX(Math.PI/2),a.scale(.82,1,1),a}function m0(){const t=new Zt;t.moveTo(0,0),t.bezierCurveTo(.016,.02,.03,.016,.025,.002),t.bezierCurveTo(.021,-.004,.023,-.014,.012,-.018),t.bezierCurveTo(.005,-.02,.002,-.009,0,0);const a=new go(t);return a.rotateX(-Math.PI/2),a}function d0(){const t=new Zt;t.moveTo(0,.01),t.quadraticCurveTo(.036,.014,.058,-.004),t.quadraticCurveTo(.032,-.016,0,-.014),t.closePath();const a=new go(t);return a.rotateX(-Math.PI/2),a}function h0(t,a){const l=new Ne;l.name="FaunaGroup";const f=new ht([new v(.45,H-.16,1.55),new v(1.15,H-.18,1.45),new v(1.75,H-.2,1.88),new v(1.45,H-.22,2.38),new v(.65,H-.2,2.28),new v(.28,H-.16,1.88)],!0),F=["#e87846","#f2efe6","#d8613a","#e8aa54","#c95c48","#f0dcd0"],u=f0(),G=new yt;G.setAttribute("position",new wt([0,0,-.04,0,.02,-.068,0,-.018,-.068],3)),G.computeVertexNormals();const P=[];for(let r=0;r<6;r++){const x=new Ne,U={uSwimTime:{value:r*1.7}},Y=new ne({color:F[r],roughness:.3,metalness:.08});Y.onBeforeCompile=de=>{de.uniforms.uSwimTime=U.uSwimTime,de.vertexShader=de.vertexShader.replace("#include <common>",`#include <common>
          uniform float uSwimTime;`).replace("#include <begin_vertex>",`#include <begin_vertex>
          float tailFlex = smoothstep(0.036, -0.044, position.z);
          transformed.x += sin(position.z * 52.0 - uSwimTime) * tailFlex * 0.0095;`)};const Q=new ne({color:"#ffe8d8",transparent:!0,opacity:.72,side:lt}),Me=new w(u,Y),Fe=new w(G,Q),Ue=new w(new Ot(.024,.012),Q);Ue.rotation.y=Math.PI/2,Ue.position.set(0,.02,0),x.add(Me,Fe,Ue);const R=r/6,o=f.getPointAt(R),ce=(r%3-1)*.1;o.x+=ce,x.position.copy(o),x.userData={t:R,speed:.026+r%3*.008,scatterTimer:0,lateralOffset:ce,tail:Fe,swimUniforms:U,pos:o.clone(),vel:new v(.08,0,.05),eatCooldown:0},l.add(x),P.push(x)}const d=[],C=new it(.015,7,5),h=new ne({color:"#f7ca68",emissive:new i("#d88b22"),emissiveIntensity:.35,roughness:.45});function N(r,x,U=4){const Y=Be.clamp(r,.22,1.92),Q=Be.clamp(x,1.24,2.38);for(let Me=0;Me<U;Me++){if(d.length>=18){const o=d.shift();l.remove(o)}const Fe=Be.clamp(Y+(Math.random()-.5)*.22,.18,1.96),Ue=Be.clamp(Q+(Math.random()-.5)*.2,1.22,2.4);if(Se(Fe,Ue)>H-.08)continue;const R=new w(C,h);R.scale.set(1,.72,1),R.position.set(Fe,H-.004,Ue),R.userData={age:0,px:Fe,pz:Ue},l.add(R),d.push(R)}for(const Me of P)Me.userData.scatterTimer=Math.min(Me.userData.scatterTimer,.25)}const re=[new v(-2.05,2.08,.42),new v(-.22,1.11,1.66),new v(1.62,1.72,.42),new v(-2.52,1.78,.86),new v(-1.75,2.38,-1.12),new v(1.85,2.28,-1.08),new v(-1.42,1.44,1.98),new v(2.62,1.74,1.22)],k=["#c46a45","#678eb4","#d49d46"],L=new ne({color:"#141518",roughness:.2}),ae=new ne({color:"#d8a64e",roughness:.5}),se=d0(),_=[];function p(r){const x=(Math.random()*2-1)*2.75,U=(Math.random()*2-1)*1.95,Y=Se(x,U)+.55,Q=Be.clamp(Math.max(Y,2.15+Math.random()*1.45),2.05,3.65);return r.set(x,Q,U),r}function I(r=-1){const x=new Set(_.map(Y=>Y.userData.perchIdx)),U=[];for(let Y=0;Y<re.length;Y++)Y!==r&&!x.has(Y)&&U.push(Y);return U.length?U[Math.floor(Math.random()*U.length)]:(r+1)%re.length}for(let r=0;r<3;r++){const x=new Ne,U=new ne({color:k[r],roughness:.72,side:lt}),Y=new ne({color:"#cfc5b6",roughness:.78}),Q=new w(new it(.028,10,8),U);Q.scale.set(.92,.88,1.42);const Me=new w(new it(.019,10,8),Y);Me.position.set(0,.021,.028);const Fe=new w(new Bt(.006,.018,5),ae);Fe.rotation.x=Math.PI/2,Fe.position.set(0,.02,.048);const Ue=new w(new Ve(.018,.005,.036),U);Ue.position.set(0,.006,-.046),Ue.rotation.x=.26;const R=new Ne;R.position.set(.018,.012,0);const o=new w(se,U);R.add(o);const ce=new Ne;ce.position.set(-.018,.012,0);const de=new w(se,U);de.scale.x=-1,ce.add(de),R.rotation.z=-1.15,ce.rotation.z=1.15;for(const Ze of[-1,1]){const at=new w(new it(.0035,6,6),L);at.position.set(Ze*.013,.025,.038),x.add(at)}x.add(Q,Me,Fe,Ue,ce,R),x.scale.setScalar(.72);const We=r<2,_e=We?new v(r===0?-.95:1.05,r===0?2.68:2.48,r===0?-.15:.35):re[1].clone();x.position.copy(_e),x.userData={state:We?"soaring":"perched",perchIdx:r===2?1:r,pos:_e.clone(),vel:We?new v(r===0?.65:-.58,.08,.35):new v,target:p(new v),waypointTimer:1.8+r*.9,soarTimer:7.5+r*3,perchTimer:2.5,phase:r*2.1,wingL:ce,wingR:R},l.add(x),_.push(x)}const q=m0(),De=["#f6cb64","#f4a27e","#b9d6f4"],Ae=[];for(let r=0;r<6;r++){const x=new Ne,U=new ne({color:De[r%De.length],side:lt,roughness:.55}),Y=new w(q,U),Q=new w(q,U);Q.scale.x=-1,x.add(Q,Y),x.userData={cx:r<3?-1.8+r*.5:1.5+(r-3)*.45,cz:r<3?.8+r*.35:.45+(r-3)*.35,phase:r*1.4,wL:Q,wR:Y},l.add(x),Ae.push(x)}const we=new ne({color:"#4c8840",roughness:.45}),fe=[];for(let r=0;r<Math.min(2,a.length);r++){const[x,U]=a[r],Y=new Ne,Q=new w(new it(.022,10,8),we);Q.scale.set(1.05,.68,1.32),Y.add(Q);for(const Me of[-1,1]){const Fe=new w(new it(.012,7,6),we);Fe.scale.set(.7,.75,1.45),Fe.position.set(Me*.018,-.004,-.012);const Ue=new w(new it(.006,6,6),L);Ue.position.set(Me*.011,.013,.018),Y.add(Fe,Ue)}Y.position.set(x,Mt+.024,U),Y.rotation.y=r*2.1,Y.userData={home:new v(x,Mt+.024,U),hopT:0,hopping:!1},l.add(Y),fe.push(Y)}const Ce=44,ze=new yt,V=new Float32Array(Ce*3),z=[];for(let r=0;r<Ce;r++){const x=r<22,U=x?1.8+Math.random()*1.45:-2.8+Math.random()*4.8,Y=x?-.35+Math.random()*1.3:.1+Math.random()*1.8,Q=1.25+Math.random()*.85;z.push({bx:U,by:Q,bz:Y,phase:Math.random()*12,speed:.8+Math.random()*.9})}ze.setAttribute("position",new At(V,3));const E=new oo({map:t.softGlow,color:"#d8ff7a",size:.1,transparent:!0,opacity:0,depthWrite:!1,blending:kt}),Z=new no(ze,E);l.add(Z);let Xe=0,X=0;const ue=new v(0,-100,0),te=new Ie(0,0);let ve=0;function Te(r,x=0,U=0,Y=1){if(!r)return;ue.copy(r);const Q=Math.hypot(x,U);Q>.001&&te.set(x/Q,U/Q),ve=Math.min(1.4,Math.max(ve,Y)),Y>.7&&(Xe=Math.max(Xe,.45))}function he(){for(const r of P)r.userData.scatterTimer=1.8}function ke(){for(const r of _){const x=r.userData;x.state!=="soaring"&&(x.state="soaring",x.soarTimer=7+Math.random()*5,x.waypointTimer=2+Math.random()*2,x.vel.set((Math.random()-.5)*.85,.92,(Math.random()-.5)*.85),p(x.target))}}function $(){for(const r of fe)r.userData.hopping=!0,r.userData.hopT=0}function pe(){Xe=1}const m=new v,K=new v,me=new v,j=new v,xe=new v,oe=new v;function be(r,{weights:x,nightWeight:U,freezeAmount:Y,waterSystem:Q=null}){X+=r,Xe=Math.max(0,Xe-r*.45),ve*=Math.exp(-r*2.8);for(let R=d.length-1;R>=0;R--){const o=d[R];if(o.userData.age+=r,o.userData.age>22||Y>.72){l.remove(o),d.splice(R,1);continue}const ce=Q&&Q.getWaveSample?Q.getWaveSample(o.userData.px,o.userData.pz).height:0;o.position.y=H-.004+ce}for(const R of P){if(R.visible=Y<.72,!R.visible)continue;const o=R.userData;o.scatterTimer>0&&(o.scatterTimer=Math.max(0,o.scatterTimer-r)),o.eatCooldown>0&&(o.eatCooldown=Math.max(0,o.eatCooldown-r));const ce=o.scatterTimer>0?2.6:1;o.t=(o.t+r*o.speed*ce)%1,f.getPointAt(o.t,m),m.x+=o.lateralOffset;let de=null,We=3.2;if(d.length>0&&o.scatterTimer<=.1&&o.eatCooldown<=0)for(const tt of d){const Oe=tt.position.x-o.pos.x,Ee=tt.position.z-o.pos.z,ot=Oe*Oe+Ee*Ee;ot<We&&(We=ot,de=tt)}if(de&&(m.set(de.position.x,H-.11,de.position.z),We<.011)){const tt=d.indexOf(de);tt!==-1&&(l.remove(de),d.splice(tt,1)),Q&&Q.addRipple&&Q.addRipple(de.position.x,de.position.z,.45),o.eatCooldown=.6}me.subVectors(m,o.pos);const _e=me.length(),Ze=(de?.42:.24)*ce;_e>.001&&me.multiplyScalar(Ze/_e),o.vel.lerp(me,Math.min(1,r*(de?4.8:3.2))),o.pos.addScaledVector(o.vel,r),o.pos.x=Be.clamp(o.pos.x,.14,2.02),o.pos.z=Be.clamp(o.pos.z,1.18,2.44);const at=Se(o.pos.x,o.pos.z);o.pos.y=Be.clamp(o.pos.y,at+.045,H-.08),R.position.copy(o.pos),o.vel.lengthSq()>1e-4&&(K.copy(o.pos).add(o.vel),R.lookAt(K));const ct=(de?13.5:9.5)*ce;o.swimUniforms.uSwimTime.value+=r*ct,o.tail.rotation.y=Math.sin(o.swimUniforms.uSwimTime.value)*.34}for(const R of _){const o=R.userData;if(o.state==="soaring")if(o.waypointTimer-=r,o.soarTimer-=r,(o.waypointTimer<=0||o.pos.distanceToSquared(o.target)<.16)&&(p(o.target),o.waypointTimer=2.2+Math.random()*2.4),o.soarTimer<=0||U>.65)o.perchIdx=I(o.perchIdx),o.state="landing";else{j.subVectors(o.target,o.pos);const ce=j.length();ce>.001&&j.multiplyScalar(1.15/ce),ve>.15&&o.pos.distanceTo(ue)<1.5&&(j.x+=te.x*ve*.65,j.z+=te.y*ve*.65),xe.copy(o.vel),o.vel.lerp(j,Math.min(1,r*2.4)),o.pos.addScaledVector(o.vel,r),o.pos.x=Be.clamp(o.pos.x,-3.05,3.05),o.pos.z=Be.clamp(o.pos.z,-2.25,2.25);const de=Se(o.pos.x,o.pos.z)+.3;o.pos.y=Be.clamp(o.pos.y,de,3.82),R.position.copy(o.pos),o.vel.lengthSq()>1e-4&&(K.copy(o.pos).add(o.vel),R.lookAt(K),oe.crossVectors(xe,o.vel),R.rotateZ(Be.clamp(-oe.y*4.5,-.52,.52)));const We=Math.max(.18,.5+.5*Math.sin(X*1.7+o.phase)),_e=Math.sin(X*22+o.phase)*.72*We;o.wingR.rotation.z=_e,o.wingL.rotation.z=-_e}else if(o.state==="landing"){const ce=re[o.perchIdx];j.subVectors(ce,o.pos);const de=j.length();if(de<.055)o.state="perched",o.pos.copy(ce),o.vel.set(0,0,0),o.perchTimer=(U>.65?8:3.5)+Math.random()*4,R.position.copy(ce),R.rotation.set(0,Math.random()*Math.PI*2,0),o.wingR.rotation.z=-1.15,o.wingL.rotation.z=1.15;else{const We=Math.min(.95,.35+de*1.2);j.multiplyScalar(We/de),o.vel.lerp(j,Math.min(1,r*4.2)),o.pos.addScaledVector(o.vel,r),R.position.copy(o.pos),o.vel.lengthSq()>1e-4&&(K.copy(o.pos).add(o.vel),R.lookAt(K));const _e=Math.sin(X*24+o.phase)*.58*Math.min(1,de*3);o.wingR.rotation.z=_e,o.wingL.rotation.z=-_e}}else{const ce=re[o.perchIdx];R.position.y=ce.y+Math.abs(Math.sin(X*2.2+o.phase))*.004,R.rotation.set(0,Math.sin(X*.8+o.phase)*.65,0),o.wingR.rotation.z=-1.15,o.wingL.rotation.z=1.15,o.perchTimer-=r,o.perchTimer<=0&&U<=.65&&(o.state="soaring",o.soarTimer=6.5+Math.random()*6,o.waypointTimer=1.8+Math.random()*2.2,o.pos.copy(ce),o.vel.set((Math.random()-.5)*.75,.85,(Math.random()-.5)*.75),p(o.target))}}const Me=(x.spring+x.summer)*(1-U)*(1-Y);for(const R of Ae){if(R.visible=Me>.25,!R.visible)continue;const o=X*1.4+R.userData.phase;let ce=R.userData.cx+Math.sin(o*.7)*.34,de=1.52+Math.sin(o*1.9)*.14,We=R.userData.cz+Math.cos(o*.85)*.3;if(ve>.05){const Ze=Math.hypot(ce-ue.x,We-ue.z);if(Ze<1.1){const at=(1-Ze/1.1)*ve;ce+=te.x*at*.25,We+=te.y*at*.25,de+=at*.16}}R.position.set(ce,de,We),R.rotation.y=Math.atan2(Math.cos(o*.7),-Math.sin(o*.85));const _e=Math.sin(X*18+R.userData.phase)*.85;R.userData.wL.rotation.z=-_e,R.userData.wR.rotation.z=_e}for(const R of fe)if(R.visible=Y<.45,!!R.visible&&R.userData.hopping)if(R.userData.hopT+=r*1.8,R.userData.hopT>=1)R.userData.hopping=!1,R.position.copy(R.userData.home);else{const o=Math.sin(R.userData.hopT*Math.PI);R.position.set(R.userData.home.x+o*.12,R.userData.home.y+o*.15,R.userData.home.z)}const Fe=Math.max(.15,x.spring*.7+x.summer*1+x.autumn*.35),Ue=Math.min(1,(U*Fe+Xe*.85)*(1-Y*.85));if(Z.visible=Ue>.04,Z.visible){E.opacity=Ue*(.65+Math.sin(X*3.1)*.25);const R=ze.attributes.position;for(let o=0;o<Ce;o++){const ce=z[o],de=X*ce.speed+ce.phase;let We=ce.bx+Math.sin(de*.9)*.22,_e=ce.by+Math.sin(de*1.4)*.12,Ze=ce.bz+Math.cos(de*.8)*.22;if(ve>.05){const at=Math.hypot(We-ue.x,Ze-ue.z);if(at<1.15){const ct=(1-at/1.15)*ve;We+=te.x*ct*.28,Ze+=te.y*ct*.28,_e+=ct*.18}}R.setXYZ(o,We,_e,Ze)}R.needsUpdate=!0}}return{group:l,scatterFish:he,feedFishAt:N,applyWindBrush:Te,disturbBirds:ke,disturbFrogs:$,wakeFireflies:pe,update:be}}function v0(t,a){const l=new Ne;l.name="WeatherSystem";const f=260,F=new yt,u=new Float32Array(f*6),G=[];for(let E=0;E<f;E++)G.push({x:(Math.random()*2-1)*3.25,y:1.05+Math.random()*3.3,z:(Math.random()*2-1)*2.45,speed:5+Math.random()*2.4});F.setAttribute("position",new At(u,3));const P=new No({color:"#cde3f7",transparent:!0,opacity:.42,depthWrite:!1}),d=new Io(F,P);d.visible=!1,l.add(d);const C=180,h=new yt,N=new Float32Array(C*3),re=[];for(let E=0;E<C;E++)re.push({x:(Math.random()*2-1)*3.2,y:1.1+Math.random()*3.3,z:(Math.random()*2-1)*2.4,phase:Math.random()*10,speed:.25+Math.random()*.42});h.setAttribute("position",new At(N,3));const k=new oo({map:t.softGlow,color:"#ffffff",size:.08,transparent:!0,opacity:0,depthWrite:!1}),L=new no(h,k);l.add(L);const ae=new wo(2.35,.16,8,44,Math.PI*.86),se=new Ft({uniforms:{uOpacity:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float band = vUv.y;
        vec3 col = vec3(1.0, 0.30, 0.25);
        col = mix(col, vec3(1.0, 0.68, 0.22), smoothstep(0.10, 0.28, band));
        col = mix(col, vec3(0.98, 0.94, 0.30), smoothstep(0.28, 0.44, band));
        col = mix(col, vec3(0.32, 0.88, 0.48), smoothstep(0.44, 0.60, band));
        col = mix(col, vec3(0.26, 0.72, 1.0), smoothstep(0.60, 0.78, band));
        col = mix(col, vec3(0.56, 0.42, 0.96), smoothstep(0.78, 0.95, band));
        float radialFade = sin(clamp(band, 0.0, 1.0) * 3.14159);
        float endFade = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
        float a = radialFade * endFade * uOpacity;
        if (a < 0.005) discard;
        gl_FragColor = vec4(col, a);
      }
    `,transparent:!0,depthWrite:!1,blending:kt,side:lt}),_=new w(ae,se);_.position.set(.05,1.32,-.35),_.rotation.set(0,-.22,Math.PI*.07),_.renderOrder=7,_.userData.skipGTAO=!0,_.visible=!1,l.add(_);let p="clear",I=0,q=0,De=0,Ae=3.5,we=0,fe=0;function Ce(E){p=E}function ze(){I=3.6}function V(){q=2.6}function z(E,{weights:Z,snowAmount:Xe,nightWeight:X}){we+=E,I>0&&(I=Math.max(0,I-E)),q>0&&(q=Math.max(0,q-E));const ue=Xe>.45,te=p==="special",ve=(p==="rain"||p==="storm"||te||q>0)&&!ue,Te=(p==="rain"||p==="storm"||te||q>0)&&ue,he=p==="storm";he&&(Ae-=E,Ae<=0&&(De=1,Ae=3.2+Math.random()*5)),De=Math.max(0,De-E*3.8);const ke=I>0?Math.sin(I/3.6*Math.PI)*2.8:0,$=(he?2.4:p==="rain"?1.45:te?1.18:1)+ke;if(d.visible=ve,ve){P.color.set(te?"#fff2cc":"#cde3f7"),P.opacity=te?.34:.42;const j=he?.24:te?.14:.16,xe=he?-.08:-.025,oe=F.attributes.position;fe-=E;for(let be=0;be<f;be++){const r=G[be];r.y-=E*r.speed*(he?1.35:te?.85:1),r.x+=E*xe*3.5,r.y<H&&(fe<=0&&Math.random()<.16&&(a.addRipple(r.x,r.z,.36),fe=.08),r.y=4.15+Math.random()*.25,r.x=(Math.random()*2-1)*3.25,r.z=(Math.random()*2-1)*2.45);const x=be*6;u[x]=r.x,u[x+1]=r.y,u[x+2]=r.z,u[x+3]=r.x-xe,u[x+4]=r.y+j,u[x+5]=r.z}oe.needsUpdate=!0}let pe=0,m=1;if(Te?(k.color.set(te?"#fff8e2":"#f2f8ff"),k.size=te?.075:.09,pe=he?.92:te?.72:.78,m=he?1.8:te?.65:1.1):te?(k.color.set("#ffeaa6"),k.size=.068,pe=.56,m=.42):Z.winter>.45?(k.color.set("#eef5fc"),k.size=.08,pe=.48+(ke>.1?.4:0),m=.75):Z.spring>.4?(k.color.set("#f9c2d6"),k.size=.068,pe=.45+(ke>.1?.4:0),m=.65):Z.autumn>.4?(k.color.set("#df7132"),k.size=.082,pe=.58+(ke>.1?.35:0),m=.85):(k.color.set("#f5eba4"),k.size=.052,pe=.22+(ke>.1?.5:0),m=.35),k.opacity=Math.min(.95,pe*(1-(ve&&!te?.45:0))),L.visible=k.opacity>.03,L.visible){const j=h.attributes.position;for(let xe=0;xe<C;xe++){const oe=re[xe];if(oe.y-=E*oe.speed*m,ke>.1){const be=E*ke*1.4,r=oe.x*Math.cos(be)-oe.z*Math.sin(be),x=oe.x*Math.sin(be)+oe.z*Math.cos(be);oe.x=Be.clamp(r,-3.25,3.25),oe.z=Be.clamp(x,-2.45,2.45),oe.y+=E*ke*.28}else oe.x+=Math.sin(we*1.4+oe.phase)*E*.16*$,oe.z+=Math.cos(we*1.1+oe.phase)*E*.11*$;(oe.y<H+.02||oe.y>4.45)&&(oe.y=4.2-Math.random()*.35,oe.x=(Math.random()*2-1)*3.2,oe.z=(Math.random()*2-1)*2.4),j.setXYZ(xe,oe.x,oe.y,oe.z)}j.needsUpdate=!0}const K=te?(1-X*.65)*.42:0;return se.uniforms.uOpacity.value+=(K-se.uniforms.uOpacity.value)*Math.min(1,E*3),_.visible=se.uniforms.uOpacity.value>.008,te&&a.boostRainbow&&a.boostRainbow(),{weatherDim:p==="storm"?.85:p==="rain"?.52:0,windStrength:$,lightningFlash:De,isRaining:ve,isStorm:he,isSnowing:Te,currentWeather:p}}return{group:l,setWeather:Ce,triggerWindSwirl:ze,triggerCloudShower:V,update:z,getWeather:()=>p}}function w0({domElement:t,camera:a,controls:l=null,waterSystem:f,cloudsSystem:F,celestialSystem:u,weatherSystem:G,cabinSystem:P,floraSystem:d,faunaSystem:C,terrainSystem:h,soundscape:N,getAtmosphereState:re,onFeedback:k}){const L=new Bo,ae=new Ie;let se=0,_=0,p=!1,I=!1,q=null,De=0,Ae=0,we=0;function fe(X){const ue=t.getBoundingClientRect();ae.x=(X.clientX-ue.left)/ue.width*2-1,ae.y=-((X.clientY-ue.top)/ue.height)*2+1,L.setFromCamera(ae,a)}function Ce(X,ue,te){fe(X);const ve=L.intersectObjects([h.mesh,f.streamMesh,f.swampMesh],!1);if(!ve.length)return;const Te=ve[0],he=Te.point;let ke=0,$=0;q&&(ke=he.x-q.x,$=he.z-q.z),q?q.copy(he):q=he.clone(),d.applyWindBrush(he,ke,$,ue),C.applyWindBrush(he,ke,$,ue);const pe=performance.now();te&&pe-Ae>=120&&(Te.object===f.streamMesh||Te.object===f.swampMesh||he.y<H+.03)&&(f.addRipple(he.x,he.z,.42),Ae=pe)}function ze(X){se=X.clientX,_=X.clientY,X.button===0&&(p||X.shiftKey)&&(I=!0,q=null,l&&(l.enabled=!1),Ce(X,1.15,!0))}function V(X){if(I&&(X.buttons&1)===1){Ce(X,1.15,!0);return}const ue=performance.now();X.buttons===0&&ue-De>=45&&(De=ue,Ce(X,.42,!1))}function z(){I=!1,q=null,l&&(l.enabled=!0)}function E(X){const ue=I;if(I=!1,q=null,l&&(l.enabled=!0),X.button!==0&&X.pointerType!=="touch")return;const te=Math.hypot(X.clientX-se,X.clientY-_),ve=X.pointerType==="touch"?12:6;if(ue&&te>ve||te>ve)return;fe(X);const Te=[u.group,F.group,f.icicleGroup,f.waterfallGroup,f.streamMesh,f.swampMesh,P.chimney,P.chimneyRim,P.cabinGroup,P.bridgeGroup,d.fruitInstanced,d.leafInstanced,h.mesh].filter(Boolean),he=L.intersectObjects(Te,!0);if(!he.length)return;const ke=he[0],$=ke.object,pe=ke.point,m=re();if($.name==="CelestialOrb"||Z($,u.group)){u.pulse(),m.nightWeight>.35&&u.triggerShootingStar?(u.triggerShootingStar(),N.playChime(),k("星河掠过一道流星，快许个愿吧")):(N.playBloom(),f.boostRainbow&&f.boostRainbow(),k("暖阳轻颤，瀑雾间映出一抹微虹"));return}if($.name==="TerrariumCloud"||Z($,F.group)){F.pulseCloud($),G.triggerCloudShower(),f.boostRainbow&&f.boostRainbow(),N.playSwirl(),k("轻触云团，飘落一阵山谷微雨");return}if($.name==="WaterfallIcicle"&&f.shatterIcicles()){N.playChime(),k("冰凌清脆碎落，水花四溅");return}if($.name==="WaterfallRibbon"){const K=f.toggleWaterfallFlow();f.boostRainbow&&f.boostRainbow();const me=["细流涓涓","常态飞瀑","奔涌急流"];N.playPlop(),k(`瀑布水流切换：${me[K]}`);return}if($===P.chimney||$===P.chimneyRim||$.name==="CabinChimney"){P.emitSmokeRing(),N.playSwirl(),k("石烟囱噗地吐出一个烟圈");return}if(Z($,P.cabinGroup)){const K=P.toggleLights();N.playCabinLatch(),k(K?"小屋壁炉与暖黄窗灯已点亮":"小屋灯光已熄灭");return}if(Z($,P.bridgeGroup)){P.rockBoat(),f.addRipple(-.08,1.82,1),C.feedFishAt(.28,1.78,4),C.disturbBirds(),N.playFeed(),k("小船轻晃，岸边撒下鱼食吸引锦鲤游来");return}if($===d.fruitInstanced||$===d.leafInstanced){const K=d.shakeTreeAt?d.shakeTreeAt(pe,f):0;C.disturbBirds(),K>0?(N.playBloom(),k(`轻晃果树，${K} 颗熟果叮咚落入草丛`)):m.snowAmount>.5?(N.playSwirl(),k("轻拂冬枝，枝头积雪簌簌飘落")):(N.playSwirl(),k("轻拂花树，阵阵落樱随风飘散"));return}if($===f.streamMesh){const K=performance.now();if(X.pointerType==="touch"&&K-we<360){we=0,C.feedFishAt(pe.x,pe.z,5),f.addRipple(pe.x,pe.z,.75),N.playFeed(),k("撒下一把鱼食，锦鲤正聚拢而来");return}X.pointerType==="touch"&&(we=K),f.addRipple(pe.x,pe.z,1.25),C.scatterFish(),N.playPlop(),k("湖面泛起涟漪，惊散了游鱼");return}if($===f.swampMesh){f.addRipple(pe.x,pe.z,1.15),f.burstSwampBubbles(),C.disturbFrogs(),C.wakeFireflies(),N.playPlop(),k("沼泽湾咕嘟冒出气泡，唤醒萤火虫与青蛙");return}if($===h.mesh){if(ao(pe.x,pe.z).height<H+.02){f.addRipple(pe.x,pe.z,1),N.playPlop(),k("浅滩水面荡起微澜");return}const me=m.nightWeight>.35,j=d.plantAt(pe,me);me&&C.wakeFireflies(),N.playBloom(),k(j==="mushroom"?"夜色中悄然长出一株荧光菇":"草坡上悄然绽放一朵微缩野花")}}function Z(X,ue){let te=X;for(;te;){if(te===ue)return!0;te=te.parent}return!1}function Xe(X){fe(X);const ue=L.intersectObjects([f.streamMesh],!1);if(!ue.length)return;const te=ue[0].point;C.feedFishAt(te.x,te.z,5),f.addRipple(te.x,te.z,.75),N.playFeed(),k("撒下一把鱼食，锦鲤正聚拢而来")}return t.addEventListener("pointerdown",ze),t.addEventListener("pointermove",V),t.addEventListener("pointerup",E),t.addEventListener("pointercancel",z),t.addEventListener("dblclick",Xe),{setWindBrushMode(X){return p=!!X,!p&&l&&(l.enabled=!0),t.style.cursor=p?"crosshair":"",p},isWindBrushMode:()=>p,dispose(){t.removeEventListener("pointerdown",ze),t.removeEventListener("pointermove",V),t.removeEventListener("pointerup",E),t.removeEventListener("pointercancel",z),t.removeEventListener("dblclick",Xe)}}}const ho={overview:{label:"全景 · 书桌生态",pos:new v(-4.15,4.95,8.85),target:new v(.1,1.65,.15)},waterfall:{label:"特写 · 群峰飞瀑",pos:new v(-1.15,3.05,4.15),target:new v(.05,1.45,.2)},cabin:{label:"特写 · 林间小屋",pos:new v(-1.05,2.65,3.95),target:new v(-.98,1.32,1.08)},swamp:{label:"特写 · 幽静沼泽",pos:new v(3.45,2.75,2.85),target:new v(2.45,1.08,.35)}};function x0({assets:t,domElement:a,camera:l,controls:f,celestialSystem:F,soundscape:u,getAtmosphereState:G,onFeedback:P}){const d=new Ne;d.name="ValleyWorld";const C=Vo(t),h=Jo(t),N=o0(),re=s0(),k=i0(t),L=p0(t),ae=h0(t,L.lilyPadPositions),se=v0(t,h);d.add(C.group,h.group,N.group,re.group,k.group,L.group,ae.group,se.group);const _=[L.grassMesh,L.detailDecorGroup,se.group,re.group],p=w0({domElement:a,camera:l,controls:f,waterSystem:h,cloudsSystem:N,celestialSystem:F,weatherSystem:se,cabinSystem:k,floraSystem:L,faunaSystem:ae,terrainSystem:C,soundscape:u,getAtmosphereState:G,onFeedback:P});let I="",q={currentWeather:"clear",isRaining:!1,isSnowing:!1,isStorm:!1,weatherDim:0,lightningFlash:0,windStrength:1};function De(V,z){return q=se.update(V,{weights:z.weights,snowAmount:z.snowAmount,nightWeight:z.nightWeight}),q}function Ae(V,z,E){const Z=`${z.weights.spring.toFixed(2)}_${z.weights.summer.toFixed(2)}_${z.weights.autumn.toFixed(2)}_${z.weights.winter.toFixed(2)}_${z.snowAmount.toFixed(2)}`,Xe=Z!==I;return Xe&&(C.updateSeason(z.weights,z.snowAmount),I=Z),C.update(V,{dayFactor:z.dayFactor,freezeAmount:z.freezeAmount,sunColor:z.sunColor}),h.update(V,{freezeAmount:z.freezeAmount,dayFactor:z.dayFactor,skyColor:z.skyColor,sunDir:z.sunDir,sunColor:z.sunColor,moonDir:z.moonDir}),N.update(V,{hour:z.hour,dayFactor:z.dayFactor,isRaining:E.isRaining,isStorm:E.isStorm,lightningFlash:E.lightningFlash,sunDir:z.sunDir,sunColor:z.sunColor}),re.update(V,{hour:z.hour,dayFactor:z.dayFactor,weatherDim:E.weatherDim,sunDir:z.sunDir}),k.update(V,{nightWeight:z.nightWeight,snowAmount:z.snowAmount,freezeAmount:z.freezeAmount,windStrength:E.windStrength,waterSystem:h}),L.update(V,{weights:z.weights,snowAmount:z.snowAmount,nightWeight:z.nightWeight,windStrength:E.windStrength,sunDir:z.sunDir}),ae.update(V,{weights:z.weights,nightWeight:z.nightWeight,freezeAmount:z.freezeAmount,waterSystem:h}),{seasonChanged:Xe,cabinLightsOn:k.isLightsOn()}}function we(V,z,E,Z){h.renderWaterPasses(V,z,E,Z,N.group,_)}function fe(V){h.setQuality(V),N.setQuality(V)}function Ce(V,z,E){h.resize(V,z,E)}function ze(){p.dispose(),h.dispose&&h.dispose();const V=t.isSharedResource||(z=>z===t.rockGeometry);d.traverse(z=>{if(z.geometry&&!V(z.geometry)&&z.geometry.dispose(),z.material){const E=Array.isArray(z.material)?z.material:[z.material];for(const Z of E)Z&&Z.dispose&&!V(Z)&&Z.dispose()}})}return{id:"valley",group:d,cameraPresets:ho,meta:{biomeId:"valley",cameraPresets:Object.entries(ho).map(([V,z])=>({key:V,label:z.label})),weatherLabels:{clear:"晴朗",rain:"细雨",storm:"雷雨",special:"太阳雨",winterRain:"飘雪",winterStorm:"暴雪",winterSpecial:"晴雪日晕"},swirlLabel:"༄ 轻晃微风",brushLabel:"༄ 划风笔刷",toolsHint:"外环轮回四季 · 内环调节昼夜 · 点击果树摇落果实 · 双击湖面撒鱼食",seasonNames:{spring:"春 · 落樱生息",summer:"夏 · 浓翠萤火",autumn:"秋 · 红枫流波",winter:"冬 · 瑞雪冰瀑"},weatherNames:{clear:"晴朗通透",rain:"细雨/飘雪",storm:"雷雨/暴雪",special:"太阳雨 · 彩虹"}},updateWeather:De,update:Ae,renderPrePass:we,setQuality:fe,resize:Ce,setWeather:V=>se.setWeather(V),triggerWindSwirl:()=>se.triggerWindSwirl(),setWindBrushMode:V=>p.setWindBrushMode(V),isWindBrushMode:()=>p.isWindBrushMode(),clearManualLightOverride:()=>k.clearManualLightOverride(),feedFish:(V,z)=>ae.feedFishAt(V,z,5),dispose:ze}}export{ho as VALLEY_CAMERA_PRESETS,x0 as createValleyWorld};
