import{V as y,G as Y,b as q,C as O,c as M,f as No,J as ro,g as Ct,s as me,D as re,A as R,P as ut,S as B,j as ue,B as A,v as Te,p as we,q as ve,M as E,n as te,i as Vo,Z as Bo,X as lo,_ as ht,U as Ho,I as Ko,O as jo,Y as Xo,u as $o,R as Yo,a as qo,$ as Jo,y as Gt,H as Ot,w as Qo,x as Zo}from"./index-q0TqJjgZ.js";const zt={overview:{label:"全景 · 银河太阳系",pos:new y(-4.15,4.95,8.85),target:new y(0,2.28,0)},sun:{label:"聚焦 · 太阳与日珥",focusKey:"sun",pos:new y(0,3.15,2.25),target:new y(0,2.38,0)},earth:{label:"聚焦 · 地球与月球",focusKey:"earth",pos:new y(.95,2.85,1.85),target:new y(.95,2.38,0)},jupiter:{label:"聚焦 · 木星与大红斑",focusKey:"jupiter",pos:new y(1.85,2.95,2.45),target:new y(1.74,2.38,0)},saturn:{label:"聚焦 · 土星光环",focusKey:"saturn",pos:new y(2.35,3.05,2.85),target:new y(2.16,2.38,0)},andromeda:{label:"聚焦 · 仙女座星系",focusKey:"andromeda",pos:new y(-1.35,4.18,.15),target:new y(-2.35,3.62,-1.52)},sombrero:{label:"聚焦 · 草帽星系",focusKey:"sombrero",pos:new y(1.38,4.12,.22),target:new y(2.35,3.68,-1.48)},whirlpool:{label:"聚焦 · 涡状星系",focusKey:"whirlpool",pos:new y(-1.32,2.12,3.12),target:new y(-2.32,1.38,1.52)},orion:{label:"聚焦 · 猎户座星云",focusKey:"orion",pos:new y(1.32,2.08,3.08),target:new y(2.28,1.38,1.48)}};function n(S,W){const b=Math.sin(S*127.1+W*311.7)*43758.5453123;return b-Math.floor(b)}const ea=`
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  uniform float uExpand;
  uniform float uPixelRatio;
  uniform float uBrightness;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vColor = color;
    // Smooth logarithmic spiral swirl during Big Bang contraction/expansion
    float swirl = (1.0 - uExpand) * 4.2;
    float cs = cos(swirl);
    float sn = sin(swirl);
    vec3 p = position * uExpand;
    vec3 swirled = vec3(p.x * cs - p.z * sn, p.y, p.x * sn + p.z * cs);

    vec4 mvPos = modelViewMatrix * vec4(swirled, 1.0);
    gl_Position = projectionMatrix * mvPos;

    vTwinkle = 0.78 + 0.22 * sin(uTime * 2.6 + aPhase);
    float distAtten = 280.0 / max(1.2, -mvPos.z);
    gl_PointSize = clamp(aSize * distAtten * uPixelRatio * (0.75 + 0.25 * uExpand), 1.4, 24.0);
  }
`,ta=`
  uniform float uBrightness;
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec2 d = gl_PointCoord - vec2(0.5);
    float r2 = dot(d, d);
    if (r2 > 0.25) discard;
    // Crisp white-hot stellar core + gossamer colored corona halo
    float core = exp(-r2 * 44.0);
    float halo = exp(-r2 * 9.5) * 0.58;
    float alpha = (core + halo) * vTwinkle * uOpacity;
    vec3 col = mix(vColor, vec3(1.0, 0.99, 0.96), clamp(core * 0.85, 0.0, 1.0)) * uBrightness;
    gl_FragColor = vec4(col, alpha);
  }
`,oa=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,aa=`
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0 || r < 0.25) discard;
    float ang = atan(p.y, p.x);
    float wisp = 0.65 + 0.35 * sin(ang * 9.0 + uTime * 3.0) * cos(ang * 5.0 - uTime * 2.2);
    float rim = exp(-pow((r - 0.86) * 11.0, 2.0));
    float trail = smoothstep(0.32, 0.86, r) * (1.0 - smoothstep(0.86, 1.0, r)) * 0.42;
    float a = (rim + trail) * wisp * uOpacity;
    vec3 col = mix(vec3(1.0, 0.48, 0.14), vec3(1.0, 0.92, 0.65), rim);
    gl_FragColor = vec4(col, a);
  }
`,sa=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,na=`
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    float along = 1.0 - vUv.y; // 0 at coma -> 1 at tip
    float edge = sin(vUv.x * 3.14159);
    float streak = 0.72 + 0.28 * sin(vUv.x * 22.0 + uTime * 5.0);
    float a = pow(1.0 - along, 1.65) * pow(edge, 1.4) * streak * 0.52;
    if (a < 0.01) discard;
    vec3 col = mix(vec3(0.85, 0.98, 1.0), vec3(0.28, 0.72, 1.0), along);
    gl_FragColor = vec4(col, a);
  }
`;function ia(){const b=document.createElement("canvas");b.width=1024,b.height=768;const f=b.getContext("2d"),o=f.createRadialGradient(1024*.5,768*.5,40,1024*.5,768*.5,1024*.64);o.addColorStop(0,"#0d1324"),o.addColorStop(.55,"#070a14"),o.addColorStop(1,"#030408"),f.fillStyle=o,f.fillRect(0,0,1024,768);const P=1024*.5,a=768*.5;f.strokeStyle="rgba(202, 168, 102, 0.22)",f.lineWidth=1.4;for(const p of[90,170,250,330,410])f.beginPath(),f.arc(P,a,p,0,Math.PI*2),f.stroke();f.strokeStyle="rgba(130, 178, 255, 0.12)",f.lineWidth=1;for(let p=0;p<12;p++){const w=p/12*Math.PI*2;f.beginPath(),f.moveTo(P+Math.cos(w)*65,a+Math.sin(w)*65),f.lineTo(P+Math.cos(w)*440,a+Math.sin(w)*440),f.stroke()}f.strokeStyle="rgba(220, 186, 118, 0.34)";for(let p=0;p<72;p++){const w=p/72*Math.PI*2,I=p%6===0?316:323;f.beginPath(),f.moveTo(P+Math.cos(w)*I,a+Math.sin(w)*I),f.lineTo(P+Math.cos(w)*334,a+Math.sin(w)*334),f.stroke()}for(let p=0;p<360;p++){const w=n(p,1.7)*1024,I=n(p,2.9)*768,F=.6+n(p,3.8)*1.4;f.fillStyle=`rgba(185, 212, 255, ${.15+n(p,4.9)*.36})`,f.beginPath(),f.arc(w,I,F,0,Math.PI*2),f.fill()}const l=new Gt(b);return l.colorSpace=Ot,l.anisotropy=8,l}function Dt(S){const f=document.createElement("canvas");f.width=512,f.height=256;const o=f.getContext("2d");if(S==="mercury"){o.fillStyle="#9a958d",o.fillRect(0,0,512,256);for(let a=0;a<180;a++){const l=n(a,1.1)*512,p=n(a,2.2)*256,w=3+n(a,3.3)*16;o.fillStyle=`rgba(72, 68, 64, ${.22+n(a,4.4)*.3})`,o.beginPath(),o.arc(l,p,w,0,Math.PI*2),o.fill(),o.strokeStyle="rgba(205, 198, 188, 0.22)",o.lineWidth=1.1,o.stroke()}}else if(S==="venus"){const a=o.createLinearGradient(0,0,0,256);a.addColorStop(0,"#ead4a6"),a.addColorStop(.3,"#dca965"),a.addColorStop(.55,"#f2d89f"),a.addColorStop(.8,"#cc904c"),a.addColorStop(1,"#e8cb96"),o.fillStyle=a,o.fillRect(0,0,512,256);for(let l=0;l<256;l+=4)o.fillStyle=`rgba(255, 242, 206, ${.08+Math.abs(Math.sin(l*.08))*.14})`,o.fillRect(0,l,512,2.5)}else if(S==="earth"){const a=o.createLinearGradient(0,0,0,256);a.addColorStop(0,"#1854a4"),a.addColorStop(.5,"#0e4596"),a.addColorStop(1,"#164d98"),o.fillStyle=a,o.fillRect(0,0,512,256);const l=[[110,96,68,42,"#438f48"],[148,152,42,48,"#559c44"],[272,92,86,44,"#4c8e48"],[288,146,52,46,"#c8a662"],[378,108,72,40,"#448a44"],[412,174,38,28,"#be8c4c"]];for(const[p,w,I,F,ye]of l){o.fillStyle=ye,o.beginPath(),o.ellipse(p,w,I,F,.25,0,Math.PI*2),o.fill();for(let he=0;he<6;he++)o.beginPath(),o.ellipse(p+(n(p,he)-.5)*I*1.1,w+(n(w,he+3)-.5)*F*1.1,I*.42,F*.45,he,0,Math.PI*2),o.fill()}o.fillStyle="#eff6ff",o.fillRect(0,0,512,16),o.fillRect(0,240,512,16)}else if(S==="earthClouds"){o.clearRect(0,0,512,256);for(let a=0;a<90;a++){const l=n(a,7.1)*512,p=18+n(a,8.2)*220,w=18+n(a,9.3)*44,I=4+n(a,10.4)*10,F=o.createRadialGradient(l,p,2,l,p,w);F.addColorStop(0,"rgba(255,255,255,0.65)"),F.addColorStop(1,"rgba(255,255,255,0)"),o.fillStyle=F,o.beginPath(),o.ellipse(l,p,w,I,.12,0,Math.PI*2),o.fill()}}else if(S==="mars"){const a=o.createLinearGradient(0,0,0,256);a.addColorStop(0,"#c8643a"),a.addColorStop(.5,"#d87040"),a.addColorStop(1,"#a84c28"),o.fillStyle=a,o.fillRect(0,0,512,256);for(let l=0;l<110;l++){const p=n(l,1.4)*512,w=20+n(l,2.6)*216,I=6+n(l,3.8)*26;o.fillStyle=l%2===0?"rgba(116, 44, 22, 0.30)":"rgba(232, 134, 82, 0.24)",o.beginPath(),o.ellipse(p,w,I*1.4,I*.7,.2,0,Math.PI*2),o.fill()}o.fillStyle="#f2e8df",o.fillRect(0,0,512,13),o.fillRect(0,245,512,11)}else if(S==="jupiter"){const a=["#c8a982","#e8d6b8","#b86842","#eddcc0","#d18e5a","#f2e4cc","#a85a38","#e5cfa8","#c6824e","#e2d2b8"];for(let p=0;p<256;p++){const w=Math.floor(p/256*a.length)%a.length;o.fillStyle=a[w],o.fillRect(0,p,512,2),p%4===0&&(o.fillStyle=`rgba(255, 244, 225, ${.08+Math.abs(Math.sin(p*.14))*.12})`,o.fillRect(0,p,512,2))}const l=o.createRadialGradient(512*.62,256*.64,3,512*.62,256*.64,32);l.addColorStop(0,"#c84226"),l.addColorStop(.65,"#df633c"),l.addColorStop(1,"rgba(218, 146, 98, 0)"),o.fillStyle=l,o.beginPath(),o.ellipse(512*.62,256*.64,34,20,0,0,Math.PI*2),o.fill()}else if(S==="saturn"){const a=["#d8c494","#efe0b8","#c9b07e","#f5e8c6","#bfa472","#e8d8ae","#d4bc8c"];for(let l=0;l<256;l++){const p=Math.floor(l/256*a.length)%a.length;o.fillStyle=a[p],o.fillRect(0,l,512,2)}}else if(S==="uranus"){const a=o.createLinearGradient(0,0,0,256);a.addColorStop(0,"#a8ecf0"),a.addColorStop(.5,"#76d4e0"),a.addColorStop(1,"#98e6ee"),o.fillStyle=a,o.fillRect(0,0,512,256)}else if(S==="neptune"){const a=o.createLinearGradient(0,0,0,256);a.addColorStop(0,"#2a56c8"),a.addColorStop(.45,"#1d44b8"),a.addColorStop(.75,"#3468e0"),a.addColorStop(1,"#1e3fa8"),o.fillStyle=a,o.fillRect(0,0,512,256),o.fillStyle="rgba(180, 220, 255, 0.34)";for(let l=0;l<16;l++)o.fillRect(n(l,1)*512,30+n(l,2)*196,32+n(l,3)*60,4)}else{o.fillStyle="#cfcfcc",o.fillRect(0,0,512,256);for(let a=0;a<80;a++)o.fillStyle="rgba(110, 112, 118, 0.25)",o.beginPath(),o.arc(n(a,3)*512,n(a,4)*256,4+n(a,5)*16,0,Math.PI*2),o.fill()}const P=new Gt(f);return P.colorSpace=Ot,P.anisotropy=4,P}function ra(){const W=document.createElement("canvas");W.width=512,W.height=32;const b=W.getContext("2d");for(let o=0;o<512;o++){const P=o/512;let a=0,l=[232,212,170];P>.08&&P<.22?(a=.24+Math.sin(P*90)*.06,l=[180,165,138]):P>=.22&&P<.62?(a=.78+Math.sin(P*140)*.14,l=[245,228,188]):P>=.62&&P<.69?(a=.06,l=[78,72,64]):P>=.69&&P<.94&&(a=.6+Math.cos(P*160)*.12,l=[224,206,170]),b.fillStyle=`rgba(${l[0]}, ${l[1]}, ${l[2]}, ${a.toFixed(3)})`,b.fillRect(o,0,2,32)}const f=new Gt(W);return f.colorSpace=Ot,f}const la=`
  varying vec3 vNormal;
  varying vec3 vPos;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,ca=`
  uniform float uTime;
  uniform float uStorm;
  varying vec3 vNormal;
  varying vec3 vPos;

  float sHash(vec3 p) {
    return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
  }
  float sNoise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    float n000 = sHash(i);
    float n100 = sHash(i + vec3(1,0,0));
    float n010 = sHash(i + vec3(0,1,0));
    float n110 = sHash(i + vec3(1,1,0));
    float n001 = sHash(i + vec3(0,0,1));
    float n101 = sHash(i + vec3(1,0,1));
    float n011 = sHash(i + vec3(0,1,1));
    float n111 = sHash(i + vec3(1,1,1));
    return mix(
      mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
      mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
      u.z
    );
  }

  void main() {
    vec3 p = normalize(vPos) * 4.5;
    float g1 = sNoise(p + vec3(uTime * 0.25, -uTime * 0.18, uTime * 0.15));
    float g2 = sNoise(p * 2.4 - vec3(uTime * 0.35, uTime * 0.22, 0.0));
    float gran = g1 * 0.6 + g2 * 0.4;

    vec3 deepOrange = vec3(0.95, 0.30, 0.05);
    vec3 brightGold = vec3(1.0, 0.78, 0.24);
    vec3 hotWhite = vec3(1.0, 0.98, 0.88);
    vec3 col = mix(deepOrange, brightGold, smoothstep(0.24, 0.72, gran));
    col = mix(col, hotWhite, smoothstep(0.68, 0.94, gran) * (0.68 + uStorm * 0.45));

    float limb = 1.0 - clamp(abs(vNormal.z), 0.0, 1.0);
    col += vec3(1.0, 0.56, 0.16) * pow(limb, 2.2) * (0.65 + uStorm * 0.7);
    gl_FragColor = vec4(col * (1.28 + uStorm * 0.42), 1.0);
  }
`;function fa({assets:S,domElement:W,camera:b,controls:f,soundscape:o,onFeedback:P}){const a=new Y;a.name="GalaxyWorld";const l=[],p=[],w={},I=[],F=new y(0,2.38,0);function ye(e=1.15,i=.95){const r=new me({vertexShader:ea,fragmentShader:ta,uniforms:{uTime:{value:0},uExpand:{value:1},uPixelRatio:{value:Math.min(window.devicePixelRatio||1,1.5)},uBrightness:{value:e},uOpacity:{value:i}},vertexColors:!0,transparent:!0,depthWrite:!1,blending:R});return I.push(r),r}const he=Qo-.06,co=Zo-.06,dt=ia();l.push(dt);const po=new q({map:dt,emissiveMap:dt,emissive:new O("#6b8ce8"),emissiveIntensity:.42,roughness:.35,metalness:.32}),Ae=new q({color:"#0a0e1a",roughness:.5,metalness:.45}),mt=new M(new No(he,.14,co),[Ae,Ae,po,Ae,Ae,Ae]);mt.position.set(0,ro+.07,0),mt.receiveShadow=!0,a.add(mt);const wt=new M(new Ct(2.38,.011,8,96),new q({color:"#cfa963",emissive:new O("#6e5120"),emissiveIntensity:.32,roughness:.28,metalness:.88}));wt.rotation.x=Math.PI/2,wt.position.set(0,ro+.18,0),a.add(wt);const J=new Y;J.position.copy(F);const vt=new me({uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:"varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        // Razor-sharp white-hot pinpoint core
        float core = exp(-r * r * 180.0);
        // Subtle fine 4-point diffraction micro-glint
        float glintH = exp(-abs(p.y) * 48.0) * exp(-abs(p.x) * 6.5) * 0.55;
        float glintV = exp(-abs(p.x) * 48.0) * exp(-abs(p.y) * 6.5) * 0.55;
        float halo = exp(-r * r * 22.0) * 0.35;
        float pulse = 0.92 + 0.08 * sin(uTime * 11.0);
        float a = clamp((core + glintH + glintV + halo) * pulse * uOpacity, 0.0, 1.0);
        if (a < 0.005) discard;
        vec3 col = mix(vec3(0.76, 0.90, 1.0), vec3(1.0, 0.99, 0.95), clamp(core + halo, 0.0, 1.0)) * 1.6;
        gl_FragColor = vec4(col, a);
      }
    `,transparent:!0,depthWrite:!1,blending:R,side:re}),Ce=new M(new ut(.42,.42),vt);Ce.userData.skipGTAO=!0,J.add(Ce);const Ue=new me({uniforms:{uTime:{value:0},uProgress:{value:0},uOpacity:{value:0}},vertexShader:`
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uProgress;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;
      void main() {
        float fres = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.2);
        float turb = 0.65 + 0.35 * sin(vLocalPos.x * 9.0 + uTime * 3.0) * cos(vLocalPos.y * 8.0 - uTime * 2.4) * sin(vLocalPos.z * 7.0);
        // Cools from blinding white -> molten gold -> fiery orange -> cosmic CMB magenta-violet!
        vec3 hotCol = vec3(1.0, 0.96, 0.85);
        vec3 midCol = vec3(1.0, 0.56, 0.18);
        vec3 coolCol = vec3(0.58, 0.28, 0.95);
        vec3 col = mix(hotCol, midCol, smoothstep(0.0, 0.45, uProgress));
        col = mix(col, coolCol, smoothstep(0.45, 1.0, uProgress));
        float a = (fres * 0.85 + 0.12) * turb * uOpacity;
        if (a < 0.005) discard;
        gl_FragColor = vec4(col * 1.35, a);
      }
    `,transparent:!0,depthWrite:!1,blending:R,side:re}),Ne=new M(new B(1,32,24),Ue);Ne.userData.skipGTAO=!0,J.add(Ne);const ze=1400,Ve=new Float32Array(ze*3),Be=new Float32Array(ze*3),Rt=new Float32Array(ze),It=new Float32Array(ze),fo=new O("#fff5d4"),uo=new O("#ff7a30"),ho=new O("#b662ff"),He=new O;for(let e=0;e<ze;e++){const i=n(e,1.3)*Math.PI*2,r=Math.acos(2*n(e,2.7)-1),c=.45+Math.pow(n(e,3.9),.65)*2.55;Ve[e*3]=c*Math.sin(r)*Math.cos(i),Ve[e*3+1]=c*Math.cos(r)*.68,Ve[e*3+2]=c*Math.sin(r)*Math.sin(i)*.82;const u=n(e,4.8);He.copy(fo).lerp(uo,Math.min(1,u*1.4)).lerp(ho,Math.max(0,u*1.5-.5)),Be[e*3]=He.r,Be[e*3+1]=He.g,Be[e*3+2]=He.b,Rt[e]=.018+Math.pow(n(e,5.6),2.4)*.052,It[e]=n(e,6.4)*Math.PI*2}const De=new ue;De.setAttribute("position",new A(Ve,3)),De.setAttribute("color",new A(Be,3)),De.setAttribute("aSize",new A(Rt,1)),De.setAttribute("aPhase",new A(It,1));const Ge=ye(1.45,0),kt=new Te(De,Ge);J.add(kt);const yt=new me({uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:"varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0 || r < 0.06) discard;
        float ang = atan(p.y, p.x);
        float spiral = 0.55 + 0.45 * sin(ang * 3.0 - r * 14.0 + uTime * 2.6);
        float rings = 0.72 + 0.28 * cos(r * 28.0 - uTime * 1.4);
        float radial = smoothstep(0.06, 0.22, r) * (1.0 - smoothstep(0.45, 1.0, r));
        float a = radial * spiral * rings * uOpacity;
        if (a < 0.005) discard;
        vec3 col = mix(vec3(1.0, 0.84, 0.42), vec3(0.88, 0.44, 0.16), r);
        gl_FragColor = vec4(col, a);
      }
    `,transparent:!0,depthWrite:!1,blending:R,side:re}),Oe=new M(new ut(4.8,4.8),yt);Oe.rotation.set(-Math.PI/2+.14,0,-.06),Oe.userData.skipGTAO=!0,J.add(Oe);const Wt=[],mo=[[0,0,0,3,"#ff5aa8",.22],[-.95,.32,-.5,2.4,"#5e8eff",.2],[.95,-.25,.45,2.5,"#ff9e42",.2],[.15,.42,.75,2.2,"#aa5cff",.18]];for(const[e,i,r,c,u,g]of mo){const d=new we(new ve({map:S.softGlow,color:u,transparent:!0,opacity:0,depthWrite:!1,blending:R}));d.position.set(e,i,r),d.scale.setScalar(c),d.userData={baseOpacity:g,baseScale:c,skipGTAO:!0},J.add(d),Wt.push(d)}J.visible=!1,a.add(J);const de=new Y;de.position.copy(F),de.rotation.set(.24,0,-.14);const Re=6600,Ke=new Float32Array(Re*3),je=new Float32Array(Re*3),gt=new Float32Array(Re),Ft=new Float32Array(Re),wo=new O("#ffe8b6"),vo=new O("#78bcff"),yo=new O("#b486ff"),go=new O("#ff7ec4"),Q=new O;for(let e=0;e<Re;e++){const i=e>=5200;let r,c,u;if(i)r=(n(e,1.2)*2-1)*3.18,c=(n(e,2.3)*2-1)*1.98,u=(n(e,3.4)*2-1)*2.38,Q.setHSL(.57+(n(e,4.5)-.5)*.24,.42,.8+n(e,5.6)*.2),gt[e]=.018+Math.pow(n(e,6.7),3)*.055;else{const g=e%4,d=Math.pow(n(e,1.5),.88),v=.16+d*2.95,D=g/4*Math.PI*2+v*1.68,V=(n(e,2.7)-.5)*(.55+d*.65),_=v<.7?1.25:1;r=Math.cos(D+V)*v*_,u=Math.sin(D+V)*v*.8,c=(n(e,3.9)-.5)*(.42*(1-d*.62)),Q.copy(wo).lerp(g%2===0?vo:yo,E.clamp(d*1.2,0,1)),n(e,8.1)>.92&&d>.25&&Q.lerp(go,.72),gt[e]=.016+Math.pow(n(e,7.2),2.8)*.058}Ke[e*3]=r,Ke[e*3+1]=c,Ke[e*3+2]=u,je[e*3]=Q.r,je[e*3+1]=Q.g,je[e*3+2]=Q.b,Ft[e]=n(e,9.4)*Math.PI*2}const Ie=new ue;Ie.setAttribute("position",new A(Ke,3)),Ie.setAttribute("color",new A(je,3)),Ie.setAttribute("aSize",new A(gt,1)),Ie.setAttribute("aPhase",new A(Ft,1));const bo=ye(1.25,.92),Mo=new Te(Ie,bo);de.add(Mo);const Lt=[],xo=[[-1.25,.04,-.62,2.4,.95,"#3b5cd8",.11],[1.32,-.04,.62,2.5,.95,"#7c3ed4",.1],[-.95,.1,.95,2,.85,"#2ea4e8",.1],[1.05,-.08,-.92,2.1,.85,"#c84a98",.1]];for(const[e,i,r,c,u,g,d]of xo){const v=new we(new ve({map:S.softGlow,color:g,transparent:!0,opacity:d,depthWrite:!1,blending:R}));v.position.set(e,i,r),v.scale.set(c,u,1),v.userData={baseOpacity:d,skipGTAO:!0},de.add(v),Lt.push(v)}a.add(de);const H=new Y;H.position.copy(F),H.rotation.set(.14,0,-.06),a.add(H);const ke={uTime:{value:0},uStorm:{value:0}},So=new me({vertexShader:la,fragmentShader:ca,uniforms:ke}),K=new M(new B(.27,32,24),So);K.name="Sun",K.userData={focusKey:"sun",title:"太阳 · 太阳系中心恒星（表面约 5500°C）",zoomDist:1.35},H.add(K),p.push(K),w.sun={obj:K,zoomDist:1.42,yLift:.38,title:K.userData.title};const Et=new te({color:"#ff9a2e",transparent:!0,opacity:.65,depthWrite:!1,blending:R}),bt=[];for(let e=0;e<4;e++){const i=new M(new Ct(.11,.008,8,24,Math.PI),Et),r=e/4*Math.PI*2+.4;i.position.set(Math.cos(r)*.24,(e%2===0?1:-1)*.06,Math.sin(r)*.24),i.rotation.set(.4*e,-r+Math.PI/2,-Math.PI/2),i.userData.skipGTAO=!0,K.add(i),bt.push(i)}const Xe=new we(new ve({map:S.softGlow,color:"#ffcf64",transparent:!0,opacity:.78,depthWrite:!1,blending:R}));Xe.scale.setScalar(1.02),Xe.userData.skipGTAO=!0,K.add(Xe);const $e=new we(new ve({map:S.softGlow,color:"#ff7b24",transparent:!0,opacity:.34,depthWrite:!1,blending:R}));$e.scale.setScalar(1.78),$e.userData.skipGTAO=!0,K.add($e);const _t=new Vo("#fff1d0",4.8,13,1.15);H.add(_t);const Ut=[];for(let e=0;e<3;e++){const i=new me({vertexShader:oa,fragmentShader:aa,uniforms:{uTime:{value:0},uOpacity:{value:0}},transparent:!0,depthWrite:!1,blending:R,side:re}),r=new M(new ut(1,1),i);r.rotation.x=-Math.PI/2,r.userData={phase:e/3,skipGTAO:!0},r.visible=!1,H.add(r),Ut.push(r)}const Po=[{key:"mercury",name:"水星 · 距日最近的岩质行星",r:.048,orbit:.48,speed:1.55,tilt:.03,spin:.5,phase:.4,zoomDist:.62},{key:"venus",name:"金星 · 炽热浓云的晨昏启明星",r:.068,orbit:.68,speed:1.15,tilt:3.09,spin:-.25,phase:2.1,zoomDist:.68},{key:"earth",name:"地球与月球 · 蔚蓝生命摇篮",r:.086,orbit:.94,speed:.85,tilt:.41,spin:1.35,phase:.9,zoomDist:.72,hasMoon:!0,hasClouds:!0,hasAtmo:"#56b4ff",hasAurora:!0},{key:"mars",name:"火星 · 赤色沙海与奥林帕斯山",r:.064,orbit:1.2,speed:.66,tilt:.44,spin:1.2,phase:3.8,zoomDist:.68},{key:"jupiter",name:"木星 · 太阳系巨无霸与大红斑",r:.185,orbit:1.74,speed:.38,tilt:.05,spin:2.2,phase:5.1,zoomDist:1.08,hasGalilean:!0,hasAurora:!0},{key:"saturn",name:"土星 · 璀璨冰晶光环与卡西尼环缝",r:.155,orbit:2.16,speed:.28,tilt:.46,spin:1.9,phase:1.7,zoomDist:1.18,hasSaturnRing:!0,hasAurora:!0},{key:"uranus",name:"天王星 · 躺着公转的青蓝冰巨星",r:.108,orbit:2.5,speed:.2,tilt:1.68,spin:-1.4,phase:4.3,zoomDist:.88,hasUranusRing:!0},{key:"neptune",name:"海王星 · 深蓝风暴边缘行星",r:.105,orbit:2.78,speed:.15,tilt:.49,spin:1.5,phase:2.9,zoomDist:.88}],Ye=[],Nt=[],Vt=[];for(const e of Po){const i=[];for(let h=0;h<=96;h++){const x=h/96*Math.PI*2;i.push(new y(Math.cos(x)*e.orbit,0,Math.sin(x)*e.orbit*.88))}const r=new ue().setFromPoints(i),c=e.key==="earth"?.34:.15,u=new Bo(r,new lo({color:e.key==="earth"?"#6cc8ff":"#8da8d8",transparent:!0,opacity:c,depthWrite:!1}));u.userData.baseOpacity=c,H.add(u),Nt.push(u);const g=new Y,d=Dt(e.key);l.push(d);const v=new q({map:d,roughness:e.key==="earth"?.42:.72,metalness:.06,emissive:new O(e.key==="earth"?"#0e284c":"#141422"),emissiveIntensity:.28}),D=new M(new B(e.r,28,22),v);D.rotation.z=e.tilt,D.userData={focusKey:e.key,title:e.name,zoomDist:e.zoomDist},g.add(D);let V=null;if(e.hasClouds){const h=Dt("earthClouds");l.push(h),V=new M(new B(e.r*1.035,24,18),new q({map:h,transparent:!0,opacity:.78,roughness:.8,depthWrite:!1})),D.add(V)}const _=new M(new B(Math.max(e.r*1.9,.16),10,8),new te({visible:!1}));_.userData={focusKey:e.key,title:e.name,zoomDist:e.zoomDist},g.add(_),p.push(_);let L=null;if(e.hasAtmo){const h=new M(new B(e.r*1.11,22,16),new te({color:e.hasAtmo,transparent:!0,opacity:.2,depthWrite:!1,blending:R}));h.userData.skipGTAO=!0,g.add(h)}if(e.hasMoon){L=new Y;const h=Dt("moon");l.push(h);const x=new M(new B(.026,12,10),new q({map:h,roughness:.85}));x.position.set(.165,.015,0),L.add(x),g.add(L)}let G=null;if(e.hasGalilean){G=new Y;const h=new M(new B(.022,8,8),new q({color:"#f0cf68",roughness:.7}));h.position.set(.28,.02,0);const x=new M(new B(.02,8,8),new q({color:"#dce8f5",roughness:.4}));x.position.set(-.35,-.02,.08),G.add(h,x),g.add(G)}let U=null;if(e.hasSaturnRing){const h=ra();l.push(h);const x=new ht(e.r*1.32,e.r*2.52,72),le=x.attributes.position,xe=x.attributes.uv;for(let C=0;C<le.count;C++){const ce=(Math.hypot(le.getX(C),le.getY(C))-e.r*1.32)/(e.r*2.52-e.r*1.32);xe.setXY(C,E.clamp(ce,0,1),.5)}const se=new q({map:h,transparent:!0,opacity:.94,side:re,roughness:.48,emissive:new O("#7a6540"),emissiveIntensity:.28}),X=new M(x,se);X.rotation.x=Math.PI/2,D.add(X),U=new Y;const Se=new M(new B(.026,10,8),new q({color:"#e6a856",roughness:.6}));Se.position.set(e.r*3.05,.03,0),U.add(Se),g.add(U)}if(e.hasUranusRing){const h=new M(new ht(e.r*1.38,e.r*1.72,40),new te({color:"#a8f0ff",transparent:!0,opacity:.36,side:re,depthWrite:!1}));h.rotation.x=Math.PI/2,D.add(h)}if(e.hasAurora){const h=new M(new Ct(e.r*.56,e.r*.11,8,24),new te({color:e.key==="earth"?"#4cff9c":"#88a8ff",transparent:!0,opacity:0,depthWrite:!1,blending:R}));h.rotation.x=Math.PI/2,h.position.y=e.r*.93,h.userData.skipGTAO=!0,D.add(h),Vt.push(h)}H.add(g),Ye.push({spec:e,pivot:g,mesh:D,cloudMesh:V,moonPivot:L,galileanPivot:G,titanPivot:U,angle:e.phase}),w[e.key]={obj:g,zoomDist:e.zoomDist,yLift:e.zoomDist*.3,title:e.name,radius:e.r}}const Bt=260,To=new Ho(.017,0),Ao=new q({color:"#9c9286",roughness:.88,metalness:.12}),ge=new Ko(To,Ao,Bt),We=new jo;for(let e=0;e<Bt;e++){const i=n(e,1.3)*Math.PI*2,r=1.36+n(e,2.5)*.22,c=(n(e,3.7)-.5)*.1;We.position.set(Math.cos(i)*r,c,Math.sin(i)*r*.88),We.rotation.set(e,e*.7,e*1.3);const u=.5+n(e,4.9)*1.1;We.scale.set(u*1.2,u*.8,u),We.updateMatrix(),ge.setMatrixAt(e,We.matrix)}ge.instanceMatrix.needsUpdate=!0,H.add(ge);const be=new Y,Co=new M(new B(.026,10,8),new te({color:"#ecfbff"})),Ht=new we(new ve({map:S.softGlow,color:"#6ce8ff",transparent:!0,opacity:.82,depthWrite:!1,blending:R}));Ht.scale.setScalar(.22);const Mt=new me({vertexShader:sa,fragmentShader:na,uniforms:{uTime:{value:0}},transparent:!0,depthWrite:!1,blending:R,side:re}),qe=new ut(.12,.64);qe.rotateX(Math.PI/2),qe.translate(0,0,.32);const Kt=new M(qe,Mt);Kt.userData.skipGTAO=!0;const xt=new M(qe,Mt);xt.rotation.z=Math.PI/2,xt.userData.skipGTAO=!0,be.add(Co,Ht,Kt,xt),H.add(be);const oe=new M(new ht(.95,1,48),new te({color:"#f2ca78",transparent:!0,opacity:.45,side:re,depthWrite:!1,blending:R}));oe.visible=!1,oe.userData.skipGTAO=!0,a.add(oe);const jt=[];function St({key:e,title:i,homePos:r,tilt:c,radius:u,arms:g,count:d,coreCol:v,armCol1:D,armCol2:V,hasCompanion:_=!1,isSombrero:L=!1}){const G=new Y;G.position.copy(r),G.rotation.set(c[0],c[1],c[2]);const U=new Float32Array(d*3),h=new Float32Array(d*3),x=new Float32Array(d),le=new Float32Array(d),xe=new O(v),se=new O(D),X=new O(V),Se=new O("#ff72b8"),C=new O;for(let t=0;t<d;t++){const m=t<d*.34;let z,$,ee,N;if(m){const T=Math.pow(n(t,1.2),1.9)*u*.44,pe=n(t,2.3)*Math.PI*2,fe=Math.acos(2*n(t,3.4)-1);z=T*Math.sin(fe)*Math.cos(pe),$=T*Math.cos(fe)*(L?.56:.36),ee=T*Math.sin(fe)*Math.sin(pe),N=T/u,C.copy(xe).lerp(se,N*.45),x[t]=.015+Math.pow(n(t,5.1),2.2)*.036}else{N=.14+Math.pow(n(t,1.9),.85)*.86;const T=N*u,pe=t%g,fe=L?3.8:4.8,_o=(n(t,2.8)-.5)*(L?1.45:.68+N*.52),io=pe/g*Math.PI*2+T*fe+_o,Uo=L?.06*(1-N*.4):.045*(1-N*.6);z=Math.cos(io)*T,$=(n(t,3.7)-.5)*Uo,ee=Math.sin(io)*T,C.copy(xe).lerp(pe%2===0?se:X,E.clamp((N-.12)*1.25,0,1)),!L&&n(t,7.7)>.93&&C.lerp(Se,.72),x[t]=.014+Math.pow(n(t,5.9),2.8)*.044}U[t*3]=z,U[t*3+1]=$,U[t*3+2]=ee,h[t*3]=C.r,h[t*3+1]=C.g,h[t*3+2]=C.b,le[t]=n(t,8.8)*Math.PI*2}const ne=new ue;ne.setAttribute("position",new A(U,3)),ne.setAttribute("color",new A(h,3)),ne.setAttribute("aSize",new A(x,1)),ne.setAttribute("aPhase",new A(le,1));const ce=ye(1.32,.94),Pe=new Te(ne,ce);G.add(Pe);const ie=new we(new ve({map:S.softGlow,color:v,transparent:!0,opacity:.44,depthWrite:!1,blending:R}));if(ie.scale.setScalar(u*.48),ie.userData.skipGTAO=!0,G.add(ie),L){const t=new M(new ht(u*.68,u*1.04,56),new te({color:"#1e100a",transparent:!0,opacity:.68,side:re,depthWrite:!1}));t.rotation.x=Math.PI/2,G.add(t)}if(_){const t=new Float32Array(780),m=new Float32Array(260*3),z=new Float32Array(260),$=new Float32Array(260),ee=new O("#ffdca4");for(let T=0;T<260;T++){const pe=Math.pow(n(T,3.1),1.7)*.22,fe=n(T,4.2)*Math.PI*2;t[T*3]=u*1.02+Math.cos(fe)*pe,t[T*3+1]=(n(T,5.3)-.5)*.04,t[T*3+2]=.14+Math.sin(fe)*pe,m[T*3]=ee.r,m[T*3+1]=ee.g,m[T*3+2]=ee.b,z[T]=.015+n(T,6.4)*.028,$[T]=T}const N=new ue;N.setAttribute("position",new A(t,3)),N.setAttribute("color",new A(m,3)),N.setAttribute("aSize",new A(z,1)),N.setAttribute("aPhase",new A($,1)),G.add(new Te(N,ce))}const s=new M(new B(u*.95,10,8),new te({visible:!1}));s.userData={focusKey:e,title:i,zoomDist:1.38},G.add(s),p.push(s),a.add(G),jt.push({group:G,pts:Pe,mat:ce,coreGlow:ie,homePos:r.clone(),spin:L?.14:.22}),w[e]={obj:G,zoomDist:1.38,yLift:.36,title:i,radius:u*.72}}St({key:"andromeda",title:"仙女座星系 M31 · 距银河系 254 万光年的巨型旋涡星系",homePos:new y(-2.35,3.62,-1.52),tilt:[.58,.25,-.42],radius:.74,arms:2,count:1500,coreCol:"#fff0cc",armCol1:"#6eb8ff",armCol2:"#b28cff"}),St({key:"sombrero",title:"草帽星系 M104 · 耀眼星系核与标志性暗尘埃环",homePos:new y(2.35,3.68,-1.48),tilt:[.22,-.35,.26],radius:.66,arms:2,count:1300,coreCol:"#fff4d8",armCol1:"#f0ba6a",armCol2:"#8ec0ff",isSombrero:!0}),St({key:"whirlpool",title:"涡状星系 M51 · 经典双旋臂与伴星系潮汐桥",homePos:new y(-2.32,1.38,1.52),tilt:[.85,.35,.22],radius:.6,arms:2,count:1400,coreCol:"#ffead8",armCol1:"#42e8ff",armCol2:"#e268ff",hasCompanion:!0});const Xt=new y(2.28,1.38,1.48),Z=new Y;Z.position.copy(Xt);const zo=[[0,0,0,1.25,"#d83a96",.28],[-.22,.16,.14,.92,"#42b8ff",.26],[.22,-.12,-.12,.88,"#ff9c3c",.24],[-.08,-.16,.18,.78,"#9848ff",.24],[.04,.05,.06,.42,"#fff0e6",.42]],$t=[];for(const[e,i,r,c,u,g]of zo){const d=new we(new ve({map:S.softGlow,color:u,transparent:!0,opacity:g,depthWrite:!1,blending:R}));d.position.set(e,i,r),d.scale.setScalar(c),d.userData={baseOpacity:g,skipGTAO:!0},Z.add(d),$t.push(d)}const Fe=620,Je=new Float32Array(Fe*3),Qe=new Float32Array(Fe*3),Yt=new Float32Array(Fe),qt=new Float32Array(Fe);for(let e=0;e<Fe;e++){const i=Math.pow(n(e,1.1),1.35)*.58,r=n(e,2.2)*Math.PI*2,c=Math.acos(2*n(e,3.3)-1);Je[e*3]=i*Math.sin(c)*Math.cos(r),Je[e*3+1]=i*Math.cos(c),Je[e*3+2]=i*Math.sin(c)*Math.sin(r),Q.setHSL(.56+(n(e,4.4)-.5)*.48,.72,.82),Qe[e*3]=Q.r,Qe[e*3+1]=Q.g,Qe[e*3+2]=Q.b,Yt[e]=.016+Math.pow(n(e,5.5),2.4)*.048,qt[e]=n(e,6.6)*Math.PI*2}const Le=new ue;Le.setAttribute("position",new A(Je,3)),Le.setAttribute("color",new A(Qe,3)),Le.setAttribute("aSize",new A(Yt,1)),Le.setAttribute("aPhase",new A(qt,1)),Z.add(new Te(Le,ye(1.35,.94)));const Ze=new M(new B(.58,10,8),new te({visible:!1}));Ze.userData={focusKey:"orion",title:"猎户座大星云 M42 · 恒星诞生的绚烂星云摇篮",zoomDist:1.38},Z.add(Ze),p.push(Ze),a.add(Z),w.orion={obj:Z,zoomDist:1.38,yLift:.34,title:Ze.userData.title,radius:.52};const Pt=24,Do=new Float32Array(Pt*6),Jt=[];for(let e=0;e<Pt;e++)Jt.push({x:(Math.random()*2-1)*3.1,y:1.2+Math.random()*3.2,z:(Math.random()*2-1)*2.3,vx:3.2+Math.random()*2.2,vy:-(1.4+Math.random()*1.1),vz:(Math.random()-.5)*1.2});const et=new ue;et.setAttribute("position",new A(Do,3));const Go=new lo({color:"#d8f4ff",transparent:!0,opacity:.88,depthWrite:!1,blending:R}),Tt=new Xo(et,Go);Tt.visible=!1,a.add(Tt);const tt=96,Oo=new Float32Array(tt*3),Qt=Array.from({length:tt},()=>({x:0,y:-20,z:0,vx:0,vy:0,vz:0,life:0}));let At=0;const ot=new ue;ot.setAttribute("position",new A(Oo,3));const Ro=new $o({map:S.softGlow,color:"#a8e4ff",size:.11,transparent:!0,opacity:.88,depthWrite:!1,blending:R}),Io=new Te(ot,Ro);a.add(Io);function ko(e,i=0,r=0){for(let c=0;c<3;c++){const u=Qt[At];u.x=e.x+(Math.random()-.5)*.25,u.y=e.y+(Math.random()-.5)*.25,u.z=e.z+(Math.random()-.5)*.25,u.vx=i+(Math.random()-.5)*.35,u.vy=r+(Math.random()-.5)*.35,u.vz=(Math.random()-.5)*.35,u.life=1,At=(At+1)%tt}}let Ee="clear",at=!1,Me=!1,st=0,k=0,ae=null,nt=new y(0,.55,1.45),_e=!1;const j=new y,it=new y;let rt=!1;const lt=new Yo,ct=new qo,Zt=new Jo(new y(0,0,1),0),eo=new y;let pt={x:0,y:0,time:0};function ft(e,i=!0){if(!e||e==="overview"||!w[e]){ae=null,rt=!1,_e=!0,oe.visible=!1,i&&P("已返回「全景 · 银河太阳系」");return}const r=w[e];ae=e,_e=!1,rt=!1,r.obj.getWorldPosition(j);const c=b.position.clone().sub(j);c.lengthSq()<.01&&c.set(.3,.4,1),c.normalize(),nt.copy(c).multiplyScalar(r.zoomDist),nt.y=Math.max(r.yLift,nt.y),i&&P(`已放大聚焦 · ${r.title}（点空白处或按 Esc 返回全景）`)}function to(e){const i=W.getBoundingClientRect();ct.x=(e.clientX-i.left)/i.width*2-1,ct.y=-((e.clientY-i.top)/i.height)*2+1}function oo(e){pt={x:e.clientX,y:e.clientY,time:performance.now()},at&&e.button===0?(Me=!0,f.enabled=!1):ae&&(_e=!1)}function ao(e){Me&&(to(e),lt.setFromCamera(ct,b),Zt.setFromNormalAndCoplanarPoint(b.getWorldDirection(new y).negate(),F),lt.ray.intersectPlane(Zt,eo)&&ko(eo,(e.movementX||0)*.02,-(e.movementY||0)*.02))}function so(e){if(Me){Me=!1,f.enabled=!0;return}if(Math.hypot(e.clientX-pt.x,e.clientY-pt.y)>8||performance.now()-pt.time>400)return;to(e),lt.setFromCamera(ct,b);const r=lt.intersectObjects(p,!1);if(r.length){const c=r[0].object.userData.focusKey;if(c){ft(c,!0),o.playBloom();return}}ae&&(ft("overview",!0),o.playChime())}function no(e){e.key==="Escape"&&ae&&ft("overview",!0)}W.addEventListener("pointerdown",oo),W.addEventListener("pointermove",ao),W.addEventListener("pointerup",so),window.addEventListener("keydown",no);function Wo(){const e=Ee==="storm";return{currentWeather:Ee,isRaining:!1,isSnowing:!1,isStorm:e,weatherDim:0,lightningFlash:0,windStrength:e?2.2:Ee==="rain"?1.5:Ee==="special"?1.3:1,disableGlassDrops:!0}}function Fo(e,i,r){k+=e,st=Math.max(0,st-e*.45);const c=r.currentWeather==="rain",u=r.currentWeather==="storm",g=r.currentWeather==="special",d=i.seasonProgress,v=d<=3?d/3:Math.max(0,1-(d-3)),D=1-E.smoothstep(v,.05,.16),V=E.clamp((v-.015)/.34,0,1),_=Math.sin(V*Math.PI)*(v>.01&&v<.38?1:0),L=Math.sin(E.clamp((v-.12)/.52,0,1)*Math.PI),G=E.smoothstep(v,.16,.42),U=E.smoothstep(v,.08,.72),h=Math.sin(E.clamp((v-.48)/.42,0,1)*Math.PI),x=E.smoothstep(v,.62,.8);if(J.visible=D>.01||_>.01||L>.01||h>.01,J.visible){Ce.visible=D>.01,Ce.lookAt(b.position);const s=.65+(1-D)*1.4;Ce.scale.setScalar(s),vt.uniforms.uTime.value=k,vt.uniforms.uOpacity.value=D,Ne.visible=_>.01,Ne.scale.setScalar(.05+Math.pow(V,.72)*2.85),Ue.uniforms.uTime.value=k,Ue.uniforms.uProgress.value=V,Ue.uniforms.uOpacity.value=_*.72,kt.visible=_>.01,Ge.uniforms.uTime.value=k,Ge.uniforms.uExpand.value=.02+Math.pow(V,.68)*1.05,Ge.uniforms.uOpacity.value=_*.95,Oe.visible=h>.01,Oe.scale.setScalar(.35+h*.75),yt.uniforms.uTime.value=k,yt.uniforms.uOpacity.value=h*.52;for(const t of Wt)t.visible=L>.01,t.material.opacity=t.userData.baseOpacity*L,t.scale.setScalar(t.userData.baseScale*(.28+v*1.25))}const le=g?1.55:1,xe=.02+U*.98;for(const s of I)s!==Ge&&(s.uniforms.uTime.value=k,s.uniforms.uExpand.value=xe,s.uniforms.uOpacity.value=G*.94,s.uniforms.uBrightness.value=1.22*le);const se=1+st*2.4;de.visible=G>.01,de.rotation.y+=e*.032*se;for(const s of Lt)s.material.opacity=s.userData.baseOpacity*G*U*(g?2.1:1)*(.9+Math.sin(k*1.4)*.12);const X=E.smoothstep(v,.34,.66);for(const s of jt)s.group.visible=X>.01,s.group.position.lerpVectors(F,s.homePos,U),s.group.scale.setScalar(Math.max(.02,X)),s.pts.rotation.y+=e*s.spin*se,s.coreGlow.material.opacity=.42*X*(g?1.5:1);Z.visible=X>.01,Z.position.lerpVectors(F,Xt,U),Z.scale.setScalar(Math.max(.02,X)),Z.rotation.y+=e*.08;for(const s of $t)s.material.opacity=Math.min(.75,s.userData.baseOpacity*X*(g?1.85:1));H.visible=x>.01,K.scale.setScalar(Math.max(.001,x));const Se=E.smoothstep(v,.72,.94);for(const s of Nt)s.material.opacity=s.userData.baseOpacity*Se;ke.uTime.value=k,ke.uStorm.value+=((u?1:0)-ke.uStorm.value)*Math.min(1,e*3);const C=ke.uStorm.value;K.rotation.y+=e*.22,Xe.scale.setScalar((1.02+C*.32+Math.sin(k*3.4)*.04)*x),$e.scale.setScalar((1.78+C*.72+Math.cos(k*2.2)*.07)*x),Et.opacity=(.55+C*.42+Math.sin(k*4.2)*.12)*x;for(let s=0;s<bt.length;s++)bt[s].scale.setScalar(.95+Math.sin(k*2.6+s*1.5)*.15+C*.32);_t.intensity=(4.6+C*2.2)*x+_*7.5+D*1.6;for(const s of Ut){if(s.visible=C>.04&&x>.5,!s.visible)continue;const t=(k*.52+s.userData.phase)%1;s.scale.setScalar(.8+t*5.8),s.material.uniforms.uTime.value=k,s.material.uniforms.uOpacity.value=Math.sin(t*Math.PI)*.68*C}for(const s of Vt)s.material.opacity=(.08+C*.82+(g?.22:0))*x;for(let s=0;s<Ye.length;s++){const t=Ye[s],m=.68+s/Ye.length*.2,z=E.smoothstep(v,m,m+.1);t.pivot.visible=z>.01,t.pivot.scale.setScalar(Math.max(.001,z));const $=ae===t.spec.key?.26:1;t.angle+=e*t.spec.speed*.35*se*$,t.pivot.position.set(Math.cos(t.angle)*t.spec.orbit,0,Math.sin(t.angle)*t.spec.orbit*.88),t.mesh.rotation.y+=e*t.spec.spin*.65,t.cloudMesh&&(t.cloudMesh.rotation.y+=e*.28),t.moonPivot&&(t.moonPivot.rotation.y+=e*1.6),t.galileanPivot&&(t.galileanPivot.rotation.y+=e*1.1),t.titanPivot&&(t.titanPivot.rotation.y+=e*.72)}const ne=E.smoothstep(v,.76,.92);ge.visible=ne>.01,ge.scale.setScalar(Math.max(.001,ne)),ge.rotation.y+=e*.065*se;const ce=E.smoothstep(v,.84,.96);be.visible=ce>.01,be.scale.setScalar(Math.max(.001,ce)),Mt.uniforms.uTime.value=k;const Pe=k*.42;if(be.position.set(Math.cos(Pe)*2.45+.65,Math.sin(Pe+.4)*.58,Math.sin(Pe)*1.45),be.lookAt(0,0,0),Tt.visible=c,c){const s=et.attributes.position.array;for(let t=0;t<Pt;t++){const m=Jt[t];m.x+=m.vx*e,m.y+=m.vy*e,m.z+=m.vz*e,(m.x>3.25||m.y<.55||Math.abs(m.z)>2.45)&&(m.x=-3.1+Math.random()*2.2,m.y=3.2+Math.random()*1.45,m.z=(Math.random()*2-1)*2.2);const z=t*6;s[z]=m.x,s[z+1]=m.y,s[z+2]=m.z,s[z+3]=m.x-m.vx*.095,s[z+4]=m.y-m.vy*.095,s[z+5]=m.z-m.vz*.095}et.attributes.position.needsUpdate=!0}const ie=ot.attributes.position.array;for(let s=0;s<tt;s++){const t=Qt[s];t.life>0?(t.life=Math.max(0,t.life-e*.45),t.x+=t.vx*e,t.y+=t.vy*e,t.z+=t.vz*e,ie[s*3]=t.x,ie[s*3+1]=t.y,ie[s*3+2]=t.z):ie[s*3+1]=-20}if(ot.attributes.position.needsUpdate=!0,ae&&w[ae]){const s=w[ae];if(s.obj.getWorldPosition(j),rt){const z=j.x-it.x,$=j.y-it.y,ee=j.z-it.z;b.position.x+=z,b.position.y+=$,b.position.z+=ee,f.target.x+=z,f.target.y+=$,f.target.z+=ee}it.copy(j),rt=!0,oe.visible=!0,oe.position.copy(j),oe.lookAt(b.position),oe.scale.setScalar((s.radius||.25)*1.95*(1+Math.sin(k*3)*.04));const t=Math.min(1,e*4.2);f.target.lerp(j,t);const m=j.clone().add(nt);b.position.distanceTo(m)>.06&&!f.autoRotate&&b.position.distanceTo(j)>s.zoomDist*1.25&&b.position.lerp(m,t)}else if(_e){oe.visible=!1;const s=zt.overview,t=Math.min(1,e*4.2);b.position.lerp(s.pos,t),f.target.lerp(s.target,t),b.position.distanceTo(s.pos)<.04&&(_e=!1)}return{seasonChanged:!1,cabinLightsOn:!0}}function Lo(e,i,r){const c=Math.min(r||1,1.5);for(const u of I)u.uniforms.uPixelRatio.value=c}function Eo(){W.removeEventListener("pointerdown",oo),W.removeEventListener("pointermove",ao),W.removeEventListener("pointerup",so),window.removeEventListener("keydown",no),f.enabled=!0;for(const i of l)i.dispose();const e=S.isSharedResource||(i=>i===S.rockGeometry);a.traverse(i=>{if(i.geometry&&!e(i.geometry)&&i.geometry.dispose(),i.material){const r=Array.isArray(i.material)?i.material:[i.material];for(const c of r)c&&c.dispose&&!e(c)&&c.dispose()}})}return{id:"galaxy",group:a,cameraPresets:zt,meta:{biomeId:"galaxy",dialMode:"cosmic",cameraPresets:Object.entries(zt).map(([e,i])=>({key:e,label:i.label})),weatherLabels:{clear:"深空静谧",rain:"英仙流星雨",storm:"太阳风暴",special:"星云极辉",winterRain:"英仙流星雨",winterStorm:"太阳风暴",winterSpecial:"星云极辉"},swirlLabel:"༄ 加速星轨",brushLabel:"༄ 划动星尘",toolsHint:"点击八大行星或四周星系即可平滑放大追踪 · 外环滑动演化「奇点大爆炸 → 当下138亿年」",seasonNames:{spring:"奇 · 宇宙奇点大爆炸 (0亿年)",summer:"炽 · 星云混沌与暴胀 (4亿年)",autumn:"星 · 银河与星系成型 (46亿年)",winter:"今 · 此刻太阳系 (138亿年)"},weatherNames:{clear:"深空静谧",rain:"英仙流星雨",storm:"太阳风暴 · 日冕抛射",special:"星云极辉"}},focusTarget:e=>ft(e,!0),updateWeather:Wo,update:Fo,renderPrePass:()=>{},setQuality:()=>{},resize:Lo,setWeather:e=>{Ee=e},triggerWindSwirl:()=>{st=1},setWindBrushMode:e=>{at=!!e,!at&&Me&&(Me=!1,f.enabled=!0)},isWindBrushMode:()=>at,clearManualLightOverride:()=>{},feedFish:()=>{},dispose:Eo}}export{zt as GALAXY_CAMERA_PRESETS,fa as createGalaxyWorld};
