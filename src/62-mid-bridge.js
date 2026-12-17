// 62-mid-bridge.js — 野猪城中路河道古石拱桥（无缝道路石砖融合 + 去塑料真实粗糙石材着色）
// 特点：
// 1. 桥面与中路地面共用同一套世界空间石砖贴图/法线/泥土/苔藓/光照管线，并在桥头沿真实砖缝自然交错咬合，彻底消除生硬直线接壤；
// 2. 拱桥两侧桥头采用八字形外展低矮石翼墙 + 苔藓压角大石，顺滑衔接 8.7m 桥宽与 12m 中路石板宽；
// 3. 桥身、拱券石块、拱腹、粗凿石护栏、雕石桥头灯墩均采用三平面世界空间石材法线与低光泽哑光岩面着色，叠加河岸湿润苔藓与铁木细节，彻底告别塑料感。
import { Ut } from "./06-three-2.js";
import { An, Sn } from "./07-three-3.js";
import { Yt, fs } from "./14-three-7.js";
import { Df, Ff, If, Nf, Pf, Vl, aa } from "./15-render-4.js";
import { Be, Fn, H1, Ht, Pt, mn, yt } from "./21-core-4.js";
import { Ts, gn } from "./22-render-6.js";

const BRIDGE_VERT = `
${Pf}
attribute vec4 aFx;
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vNormalW;
varying vec3 vColor;
varying vec4 vFx;
varying vec3 vViewPosition;
void main() {
  vec3 objectNormal = normal;
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPosition.xyz;
  vLocalPos = position;
  vNormalW = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
  vColor = color;
  vFx = aFx;
  ${Df}
}
`;

const il = H1;
const n0 = (n) => n.toFixed(1);

const BRIDGE_FRAG = `
${If}
${Nf}
${Vl}
uniform sampler2D tSplatA;
uniform sampler2D tNoise;
uniform sampler2D tStone;
uniform sampler2D tStoneN;
uniform sampler2D tDirt;
uniform float uTime;
uniform float uSplatScale;
uniform float uWaterLevel;
uniform float uLaneGain;
uniform float uLaneHalf;
uniform vec3 uShadeTintGround;
uniform vec3 cLane;
uniform vec3 cLaneAlt;
uniform vec3 cGrout;
uniform vec3 cMoss;
uniform vec3 cHumus;
uniform vec3 cSkyRefl;

varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vNormalW;
varying vec3 vColor;
varying vec4 vFx;
varying vec3 vViewPosition;

void main() {
  vec2 wp = vWorldPos.xz;
  float deckMask = vFx.x;
  float glowAmt = vFx.y;
  float matKind = vFx.z; // 0 = 粗糙石材, 0.5 = 暗木/锻铁, 1.0 = 桥面石砖
  float bakedAo = mix(0.45, 1.0, vFx.w);

  // 世界空间噪声与泥土颗粒（与地面完全同步）
  vec4 nA = texture2D(tNoise, wp * 0.0213);
  vec4 nB = texture2D(tNoise, wp * 0.0871 + vec2(0.31, 0.17));
  vec3 dt = mix(vec3(1.0), texture2D(tDirt, wp * 0.238).rgb * 4.9, 0.75);

  // 采样路面世界空间石砖纹理（与 24-render-8.js 中路石板 1:1 坐标一致！）
  vec2 rwp = vec2(wp.x * 0.927 - wp.y * 0.375, wp.x * 0.375 + wp.y * 0.927);
  vec4 sd = texture2D(tStone, rwp * 0.135);
  vec4 sn = texture2D(tStoneN, rwp * 0.135);

  // ── 桥头沿真实石砖缝隙交错隐入中路地面，彻底消除直线硬接边 ──
  if (deckMask > 0.5) {
    float absAl = abs(vLocalPos.x);
    if (absAl > 8.1) {
      // 每块石砖拥有独立的 sd.b 随机值，让整块整块石砖犬牙交错地探进路面，绝不把石砖一刀切半
      float brickLimit = 8.18 + sd.b * 1.12 + (nB.r - 0.5) * 0.22;
      if (absAl > brickLimit) discard;
    }
  }

  vec3 Nw = normalize(vNormalW);
  vec3 albedo = vColor;
  vec3 emissive = vec3(0.0);
  float specAmt = 0.06;
  float specPow = 18.0;
  float reflAmt = 0.04;

  if (deckMask > 0.5) {
    // ── A) 桥面：完全复刻中路古道石板材质 + 桥心微风化与护栏根部苔尘 ──
    vec2 suv = wp * uSplatScale + 0.5;
    vec4 sa = texture2D(tSplatA, suv);
    float dLane = (sa.r - 0.5) * ${n0(il.lane * 2)};
    float dRiver = (sa.g - 0.5) * ${n0(il.river * 2)};
    float dSolid = (sa.b - 0.5) * ${n0(il.solid * 2)};

    float laneCenterDist = abs(dLane + uLaneHalf);
    float rutBand = 1.0 - smoothstep(0.24, 0.62, abs(laneCenterDist - uLaneHalf * 0.46 + (nA.r - 0.5) * 0.3));
    float wear = smoothstep(-0.8, -2.8, dLane);
    float tone = mix(sd.r * 1.75 + 0.12, 1.0, 0.28 * wear);
    vec3 slabCol = mix(cLaneAlt, cLane, smoothstep(0.18, 0.84, sd.b));
    slabCol = mix(slabCol, slabCol * vec3(1.06, 1.02, 0.94), wear * 0.35);
    vec3 laneMat = slabCol * tone * (0.94 + 0.14 * nA.r) * uLaneGain;

    float nearWall = 1.0 - smoothstep(0.3, 2.4, dSolid);
    float nearRiver = 1.0 - smoothstep(0.4, 3.2, dRiver);
    float absAc = abs(vLocalPos.z);
    float midSpan = smoothstep(8.4, 5.2, abs(vLocalPos.x));
    // 护栏脚边自然积尘与微湿青苔（远离桥头时才慢慢浮现，保证桥头与路面 100% 同色）
    float curbEdge = smoothstep(3.25, 4.25, absAc) * midSpan;
    float mossAmt = (1.0 - wear * 0.72) * smoothstep(0.46, 0.8, sn.a + nA.b * 0.32 - 0.08 + (nearWall + nearRiver) * 0.28) + curbEdge * 0.38;
    mossAmt = clamp(mossAmt, 0.0, 1.0);

    float face = smoothstep(0.22, 0.68, sd.g);
    vec3 groutCol = mix(cGrout * 0.85, cHumus * dt * 0.88, 0.36);
    vec3 pave = mix(mix(groutCol, cMoss * 0.82, mossAmt * 0.56), mix(laneMat, cMoss * tone, mossAmt * 0.22), face);
    pave = mix(pave, cHumus * dt * 0.82, rutBand * (0.16 + 0.22 * (1.0 - face)));
    pave *= mix(0.72, 1.0, smoothstep(0.0, 0.38, sn.b));
    // 护栏内脚轻微环境遮蔽压暗
    pave *= 1.0 - curbEdge * 0.22;
    albedo = pave;

    #if DETAIL >= 1
    vec2 nxy = sn.rg * 2.0 - 1.0;
    vec3 stoneN = vec3(nxy.x, sqrt(max(0.08, 1.0 - dot(nxy, nxy))), nxy.y);
    Nw = normalize(mix(Nw, stoneN, 0.86));
    #endif

    // 与地面石板完全一致的低光哑光质感
    float stoneGlossMask = face * smoothstep(0.2, 0.85, sn.b);
    specAmt = mix(0.04, 0.16, stoneGlossMask);
    specPow = mix(16.0, 26.0, stoneGlossMask);
    reflAmt = stoneGlossMask * 0.06;
  } else {
    // ── B) 桥拱、粗凿护栏、外展翼墙、桥头石墩、横木与锻铁（三平面真实粗糙石材）──
    vec3 aw = abs(Nw);
    aw = pow(aw, vec3(3.0));
    aw /= max(0.0001, aw.x + aw.y + aw.z);

    vec2 uvX = vWorldPos.zy * 0.23;
    vec2 uvY = rwp * 0.19;
    vec2 uvZ = vWorldPos.xy * 0.23;

    vec4 stX = texture2D(tStone, uvX);
    vec4 stY = texture2D(tStone, uvY);
    vec4 stZ = texture2D(tStone, uvZ);
    vec4 stTri = stX * aw.x + stY * aw.y + stZ * aw.z;

    vec3 dirtX = texture2D(tDirt, vWorldPos.zy * 0.32).rgb;
    vec3 dirtY = texture2D(tDirt, vWorldPos.xz * 0.32).rgb;
    vec3 dirtZ = texture2D(tDirt, vWorldPos.xy * 0.32).rgb;
    vec3 dirtTri = mix(vec3(1.0), (dirtX * aw.x + dirtY * aw.y + dirtZ * aw.z) * 4.6, 0.72);

    float isMetalOrWood = smoothstep(0.35, 0.65, matKind);
    // 粗糙天然凿石颗粒与缝隙压暗（彻底消除平滑塑料块感）
    float rockFace = smoothstep(0.18, 0.72, stTri.g);
    float rockGrain = mix(0.74, 1.18, stTri.r * 0.62 + nB.g * 0.38);
    vec3 roughStone = vColor * rockGrain * mix(0.86, 1.08, dirtTri.g);
    roughStone = mix(mix(cGrout * 0.7, roughStone * 0.52, 0.45), roughStone, mix(0.42, 1.0, rockFace));

    // 木料与锻铁保留自身颗粒，不强套石缝
    vec3 woodIron = vColor * mix(0.82, 1.14, dirtTri.r * 0.65 + nB.r * 0.35);
    albedo = mix(roughStone, woodIron, isMetalOrWood);

    // 河面水线潮湿变深 + 沿石缝向上爬升的深绿河苔
    float wet = (1.0 - smoothstep(uWaterLevel - 0.05, uWaterLevel + 0.56, vWorldPos.y)) * (1.0 - isMetalOrWood);
    float climbMoss = smoothstep(0.38, 0.76, nB.r * 0.6 + nA.g * 0.4 + wet * 0.42 + max(0.0, Nw.y) * 0.18)
      * (1.0 - smoothstep(uWaterLevel + 0.15, uWaterLevel + 1.15, vWorldPos.y)) * (1.0 - isMetalOrWood);
    albedo = mix(albedo, cMoss * 0.64 * dirtTri, climbMoss * 0.52);
    albedo *= 1.0 - wet * 0.42;

    // 护栏顶部风化苔斑与微尘
    float topMoss = smoothstep(0.55, 0.9, Nw.y) * smoothstep(0.54, 0.84, nB.g * 0.6 + nA.r * 0.4) * (1.0 - isMetalOrWood);
    albedo = mix(albedo, cMoss * 0.72, topMoss * 0.32);

    #if DETAIL >= 1
    // 三平面石材凹凸法线扰动，让垂直石面与栏杆都吃出粗糙凿痕光影
    vec2 nX = texture2D(tStoneN, uvX).rg * 2.0 - 1.0;
    vec2 nY = texture2D(tStoneN, uvY).rg * 2.0 - 1.0;
    vec2 nZ = texture2D(tStoneN, uvZ).rg * 2.0 - 1.0;
    vec3 bumpW = vec3(0.0, nX.y, nX.x) * aw.x + vec3(nY.x, 0.0, nY.y) * aw.y + vec3(nZ.x, nZ.y, 0.0) * aw.z;
    float bumpStr = mix(0.46, 0.16, isMetalOrWood);
    Nw = normalize(Nw + bumpW * bumpStr);
    #endif

    // 哑光粗糙石材高光（绝不出现塑料亮斑）；仅河水浸湿脚石带微弱湿光
    specAmt = mix(0.055, 0.14, isMetalOrWood) + wet * 0.24;
    specPow = mix(16.0, 28.0, isMetalOrWood) + wet * 22.0;
    reflAmt = 0.03 + wet * 0.16;

    // 桥头铁笼暖光灯芯自发光
    if (glowAmt > 0.05) {
      float flick = 0.94 + 0.06 * sin(uTime * 3.8 + vWorldPos.x * 1.7 + vWorldPos.z * 2.1);
      emissive += vColor * glowAmt * 1.65 * flick;
    }
  }

  // ── 统一地面自然光影管线（与中路地砖明暗、阴影、雾效、迷雾 100% 一致）──
  vec3 N = normalize((viewMatrix * vec4(Nw, 0.0)).xyz);
  vec3 V = normalize(vViewPosition);
  vec3 L = kitSunDir();
  float ndl = max(dot(N, L), 0.0);

  #ifdef USE_SHADOWMAP
  float shadow = kitShadow();
  #else
  float shadow = 1.0;
  #endif
  #if DETAIL >= 1
  shadow *= 1.0 - 0.16 * smoothstep(0.46, 0.7, texture2D(tNoise, wp * 0.0061 + vec2(uTime * 0.004, -uTime * 0.0025)).r);
  #endif

  float lit = shadow * mix(0.72, 1.0, bakedAo);
  vec3 amb = kitTintAmbient(kitAmbient(N) * bakedAo, kitLightTint(wp));
  vec3 sun = kitSunColor();
  vec3 irradiance = amb + sun * (ndl * lit) + kitPointLights(N, -vViewPosition);
  vec3 col = albedo * RECIPROCAL_PI * irradiance;
  col *= mix(uShadeTintGround * 0.88, vec3(1.0), lit);

  vec3 H = normalize(L + V);
  float ndh = max(dot(N, H), 0.0);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.4);
  col += sun * RECIPROCAL_PI * pow(ndh, specPow) * specAmt * lit;
  col = mix(col, cSkyRefl * (0.55 + 0.45 * lit), clamp(reflAmt * fres, 0.0, 0.24));

  col += emissive;
  col = kitApplyFow(col, wp);
  gl_FragColor = vec4(col, 1.0);
  ${aa}
}
`;

// ── 几何构建：野猪城粗凿石拱桥（含八字翼墙、交错过渡石板、拱券锁石、木铁构件、雕石灯墩）──
function buildMidBridgeGeo(P, L) {
  const g = new Be();

  // 与路面色表协调的朴素风化山岩色调（不再使用发白发亮的塑料米黄色）
  const stLight = yt(0x9b9282),
    stMid = yt(0x7c7568),
    stDark = yt(0x4e4a44),
    stWet = yt(0x3a3e3a),
    capC = yt(0xa89f8d),
    mossSt = yt(0x556445),
    wood0 = yt(0x422c1b),
    wood1 = yt(0x69492f),
    iron0 = yt(0x25292f),
    iron1 = yt(0x444c56),
    tusk0 = yt(0xa89878),
    tusk1 = yt(0xdcd0b6),
    lanternC = yt(0xffc966);

  const L_ARCH = 8.8,
    L_DECK = 9.45,
    W_SPAN = 4.28,
    W_FLARE = 5.12;

  // 桥拱高度（与 21-core-4.js midBridgeHeight 100% 同步！）
  const archY = (al) => {
    const a = Math.abs(al);
    if (a >= L_ARCH) return 0;
    const u = a / L_ARCH;
    return 0.56 * Math.pow(Math.max(0, 1 - u * u), 1.15);
  };
  // 桥面渲染高度：主跨精确贴合碰撞高度，桥头 8.2..9.45 缓倾至 +0.012，由砖缝 discard 无缝融入路面
  const deckY = (al) => {
    const a = Math.abs(al);
    const base = archY(al);
    const lift = a < 8.4 ? 0.014 : Math.max(0.008, 0.014 * (1 - (a - 8.4) / 1.2));
    return base + lift;
  };
  // 桥面半宽：跨河段保持 4.28m，靠近桥头 6.6..9.45 平缓外展至 5.12m 衔接 12m 宽中路
  const halfW = (al) => {
    const a = Math.abs(al);
    if (a <= 6.5) return W_SPAN;
    const t = Math.min(1, (a - 6.5) / (L_DECK - 6.5));
    const s = t * t * (3 - 2 * t);
    return W_SPAN + (W_FLARE - W_SPAN) * s;
  };
  // 拱腹净空高度（拱顶高出水面，两端深扎入河床泥土）
  const underY = (al) => {
    const a = Math.abs(al);
    if (a < 6.25) {
      const u = a / 6.25;
      return -0.62 + 0.88 * (1 - u * u);
    }
    return -0.68;
  };

  // 写入顶点快捷函数（sway 通道借用作 deckMask，tex 通道借用作 matKind）
  const V = (al, ac, yy, col, nx, ny, nz, deck = 0, glow = 0, kind = 0, ao = 1) =>
    g.vertex(al, yy, ac, col, nx, ny, nz, deck, glow, kind, ao);
  const markMatKind = (startVert, kind) => {
    for (let i = startVert; i < g.vertexCount; i++) g.fx[i * 4 + 2] = kind;
  };

  // ── 1) 无缝融合拱形桥面（deck = 1，像素级复刻中路世界空间石砖）────────
  const segs = 28,
    cols = 6;
  for (let k = 0; k < segs; k++) {
    const a0 = -L_DECK + (2 * L_DECK * k) / segs,
      a1 = -L_DECK + (2 * L_DECK * (k + 1)) / segs,
      y0 = deckY(a0),
      y1 = deckY(a1),
      w0 = halfW(a0),
      w1 = halfW(a1),
      slopeX = (y0 - y1) / (a1 - a0),
      nLen = Math.hypot(slopeX, 1) || 1,
      nx = slopeX / nLen,
      ny = 1 / nLen;
    for (let j = 0; j < cols; j++) {
      const f0 = -1 + (2 * j) / cols,
        f1 = -1 + (2 * (j + 1)) / cols;
      g.quad(
        V(a0, f0 * w0, y0, stLight, nx, ny, 0, 1, 0, 1, 1),
        V(a0, f1 * w0, y0, stLight, nx, ny, 0, 1, 0, 1, 1),
        V(a1, f1 * w1, y1, stLight, nx, ny, 0, 1, 0, 1, 1),
        V(a1, f0 * w1, y1, stLight, nx, ny, 0, 1, 0, 1, 1),
      );
    }
  }

  // ── 2) 实体石拱腹 + 两侧粗凿石拱墙立面 ──────────────────────────────────
  const archSegs = 20;
  for (let k = 0; k < archSegs; k++) {
    const a0 = -L_ARCH + (2 * L_ARCH * k) / archSegs,
      a1 = -L_ARCH + (2 * L_ARCH * (k + 1)) / archSegs,
      y0 = archY(a0) + 0.05,
      y1 = archY(a1) + 0.05,
      u0 = underY(a0),
      u1 = underY(a1),
      w0 = halfW(a0) + 0.34,
      w1 = halfW(a1) + 0.34;

    // 封闭拱腹顶面（河水从下方穿过时可见深邃厚实的拱券内壁）
    if (Math.abs((a0 + a1) * 0.5) < 6.4) {
      g.quad(
        V(a0, -w0, u0, stWet, 0, -1, 0, 0, 0, 0, 0.42),
        V(a1, -w1, u1, stWet, 0, -1, 0, 0, 0, 0, 0.42),
        V(a1, w1, u1, stWet, 0, -1, 0, 0, 0, 0, 0.42),
        V(a0, w0, u0, stWet, 0, -1, 0, 0, 0, 0, 0.42),
      );
    }
    // 桥身两侧石立面
    for (const side of [-1, 1]) {
      const z0 = side * w0,
        z1 = side * w1,
        sTone = 0.88 + ((k * 7) % 5) * 0.036,
        wallTop = Ht(stMid, sTone),
        wallBot = Math.abs((a0 + a1) * 0.5) < 5.8 ? stWet : stDark;
      if (side > 0) {
        g.quad(
          V(a0, z0, y0, wallTop, 0, 0, 1, 0, 0, 0, 0.9),
          V(a1, z1, y1, wallTop, 0, 0, 1, 0, 0, 0, 0.9),
          V(a1, z1, u1, wallBot, 0, 0, 1, 0, 0, 0, 0.62),
          V(a0, z0, u0, wallBot, 0, 0, 1, 0, 0, 0, 0.62),
        );
      } else {
        g.quad(
          V(a1, z1, y1, wallTop, 0, 0, -1, 0, 0, 0, 0.9),
          V(a0, z0, y0, wallTop, 0, 0, -1, 0, 0, 0, 0.9),
          V(a0, z0, u0, wallBot, 0, 0, -1, 0, 0, 0, 0.62),
          V(a1, z1, u1, wallBot, 0, 0, -1, 0, 0, 0, 0.62),
        );
      }
    }
  }

  // ── 3) 外凸拱券切石外圈（13 块独立凿石拱券 + 居中大锁石）+ 横向暗木铁拉梁 ─
  for (const side of [-1, 1]) {
    const zFace = side * (W_SPAN + 0.38);
    const vCount = 13;
    for (let i = 0; i < vCount; i++) {
      const t = (i / (vCount - 1)) * 2 - 1, // -1 .. +1
        al = t * 5.75,
        uy = underY(al),
        isKey = i === 6,
        bh = isKey ? 0.34 : 0.24,
        bw = isKey ? 0.44 : 0.42,
        tone = 0.88 + ((i * 11) % 4) * 0.045;
      Ts(g, al, uy + bh * 0.52, zFace, bw, bh, isKey ? 0.22 : 0.16, {
        detail: 0,
        bump: 0.08,
        seed: 700 + i * 7 + (side > 0 ? 50 : 0),
        bottom: stDark,
        top: Ht(isKey ? capC : stLight, tone),
        flat: !0,
      });
    }
    // 桥腹侧墙嵌出的 5 根黑铁包角老暗木横梁头（呼应野猪城粗犷木石风格）
    const woodStart = g.vertexCount;
    for (const bx of [-4.6, -2.3, 0, 2.3, 4.6]) {
      const by = archY(bx) - 0.12;
      gn(
        g,
        [
          [bx, by, side * (W_SPAN + 0.22), 0.11],
          [bx, by, side * (W_SPAN + 0.56), 0.095],
        ],
        { sides: 6, c0: wood0, c1: wood1, cap: !0 },
      );
      // 锻铁加固箍
      gn(
        g,
        [
          [bx, by, side * (W_SPAN + 0.44), 0.112],
          [bx, by, side * (W_SPAN + 0.51), 0.112],
        ],
        { sides: 6, c0: iron0, c1: iron1 },
      );
    }
    markMatKind(woodStart, 0.72);
  }

  // ── 4) 两侧粗凿分块低矮石护栏 + 厚重压顶石 + 中跨石扶壁 ──────────────────
  const railCount = 10,
    rSpan = 7.25;
  for (const side of [-1, 1]) {
    for (let i = 0; i < railCount; i++) {
      const a0 = -rSpan + (2 * rSpan * i) / railCount,
        a1 = -rSpan + (2 * rSpan * (i + 1)) / railCount,
        am = (a0 + a1) * 0.5,
        ym = archY(am),
        zm = side * (halfW(am) + 0.2),
        segHalf = (a1 - a0) * 0.48,
        tone = 0.88 + ((i * 13 + (side > 0 ? 3 : 0)) % 5) * 0.036;
      // 粗凿护栏矮石砌体
      Ts(g, am, ym + 0.16, zm, segHalf, 0.2, 0.22, {
        detail: 0,
        bump: 0.07,
        seed: 760 + i * 9 + (side > 0 ? 40 : 0),
        bottom: stDark,
        top: Ht(stMid, tone),
        flat: !0,
      });
      // 微外挑的风化压顶条石（带自然起伏）
      const capJitter = ((i * 5) % 3 - 1) * 0.012;
      Ts(g, am, ym + 0.36 + capJitter, zm, segHalf + 0.02, 0.075, 0.27, {
        detail: 0,
        bump: 0.06,
        seed: 810 + i * 7 + (side > 0 ? 40 : 0),
        bottom: stMid,
        top: Pt(Ht(capC, tone), mossSt, i % 4 === 0 ? 0.28 : 0.08),
        flat: !0,
      });
    }
    // 两侧中间 3 处厚实石扶壁柱（打破护栏单调直线）
    for (const px of [-3.65, 0, 3.65]) {
      const py = archY(px),
        pz = side * (halfW(px) + 0.24);
      Ts(g, px, py + 0.24, pz, 0.34, 0.28, 0.31, {
        detail: 0,
        bump: 0.07,
        seed: 860 + Math.round(px * 10) + (side > 0 ? 20 : 0),
        bottom: stDark,
        top: capC,
        flat: !0,
      });
      Ts(g, px, py + 0.45, pz, 0.38, 0.07, 0.35, {
        detail: 0,
        bump: 0.05,
        seed: 870 + Math.round(px * 10),
        bottom: stMid,
        top: Pt(capC, mossSt, 0.22),
        flat: !0,
      });
    }

    // ── 5) 桥头雕石灯墩 + 八字形外展低矮石翼墙 + 苔石压角（无缝衔接宽大中路）──
    for (const endS of [-1, 1]) {
      const px = endS * 7.82,
        pz = side * (halfW(px) + 0.22),
        by = archY(px);

      // 5a) 粗凿阶梯玄武岩桥头墩身
      Ts(g, px, by + 0.14, pz, 0.56, 0.36, 0.56, {
        detail: 0,
        bump: 0.08,
        seed: 900 + endS * 11 + side * 3,
        bottom: stDark,
        top: Pt(stMid, mossSt, 0.22),
        flat: !0,
      });
      Ts(g, px, by + 0.52, pz, 0.44, 0.34, 0.44, {
        detail: 0,
        bump: 0.065,
        seed: 905 + endS * 11 + side * 3,
        bottom: stDark,
        top: stLight,
        flat: !0,
      });
      // 墩顶压石檐
      Ts(g, px, by + 0.8, pz, 0.52, 0.09, 0.52, {
        detail: 0,
        bump: 0.055,
        seed: 910 + endS * 11 + side * 3,
        bottom: stMid,
        top: capC,
        flat: !0,
      });
      // 锻铁四柱提灯笼 + 暖光灯芯 + 尖顶铁雨帽 + 野猪象牙饰
      const metalStart = g.vertexCount;
      for (const [cx, cz] of [
        [-0.22, -0.22],
        [0.22, -0.22],
        [0.22, 0.22],
        [-0.22, 0.22],
      ]) {
        gn(
          g,
          [
            [px + cx, by + 0.85, pz + cz, 0.032],
            [px + cx, by + 1.24, pz + cz, 0.028],
          ],
          { sides: 4, c0: iron0, c1: iron1 },
        );
      }
      Ts(g, px, by + 1.04, pz, 0.15, 0.16, 0.15, {
        detail: 0,
        bump: 0.02,
        seed: 915 + endS,
        bottom: yt(0xff8a30),
        top: lanternC,
        glow: 0.92,
      });
      gn(
        g,
        [
          [px, by + 1.22, pz, 0.34],
          [px, by + 1.44, pz, 0.04],
        ],
        { sides: 4, c0: iron0, c1: iron1, cap: !0 },
      );
      // 朝向路口的野猪小象牙雕饰（呼应野猪城风格）
      gn(
        g,
        [
          [px + endS * 0.34, by + 0.5, pz, 0.055],
          [px + endS * 0.54, by + 0.62, pz - side * 0.06, 0.036],
          [px + endS * 0.5, by + 0.84, pz - side * 0.09, 0.012],
        ],
        { sides: 5, c0: tusk0, c1: tusk1, cap: !0 },
      );
      markMatKind(metalStart, 0.72);

      // 5b) 八字形外展低矮石翼墙（从桥头灯墩向外八字舒展并缓缓没入中路泥土与石板路肩）
      const wingSteps = 4;
      for (let w = 0; w < wingSteps; w++) {
        const tf = (w + 0.5) / wingSteps,
          wx = endS * (8.45 + tf * 2.15),
          wz = side * (halfW(7.82) + 0.28 + tf * 1.15),
          wh = (1 - tf * 0.82) * 0.46,
          tone = 0.86 + ((w * 7 + (side > 0 ? 2 : 0)) % 4) * 0.04;
        Ts(g, wx, wh * 0.42 - 0.04, wz, 0.42, wh * 0.55, 0.28, {
          detail: 0,
          bump: 0.09,
          seed: 940 + w * 13 + endS * 5 + side * 3,
          bottom: stDark,
          top: Pt(Ht(stMid, tone), mossSt, 0.18 + tf * 0.24),
          flat: !0,
        });
      }
      // 翼墙外端压角风化苔石块（让桥头自然融进路边草土）
      const bx = endS * 10.65,
        bz = side * (halfW(7.82) + 1.48);
      Ts(g, bx, 0.12, bz, 0.52, 0.24, 0.46, {
        detail: 1,
        bump: 0.18,
        seed: 970 + endS * 7 + side * 3,
        bottom: stDark,
        top: Pt(stMid, mossSt, 0.44),
        flat: !0,
      });
      Ts(g, bx - endS * 0.42, 0.08, bz + side * 0.34, 0.34, 0.18, 0.32, {
        detail: 0,
        bump: 0.16,
        seed: 980 + endS * 7 + side * 3,
        bottom: stDark,
        top: mossSt,
        flat: !0,
      });

      // 世界坐标下的桥头与翼墙接影 + 提灯微尘锚点
      const toWorld = (lx, lz) => ({ x: (lx + lz) * 0.70710678, z: (-lx + lz) * 0.70710678 });
      const wpPier = toWorld(px, pz);
      P.aoBlobs.push({ x: wpPier.x, y: 0.04, z: wpPier.z, r: 1.4, strength: 0.34 });
      L.push({ x: wpPier.x, y: by + 1.05, z: wpPier.z, color: lanternC, r: 0.35 });
      const wpWing = toWorld(endS * 9.5, side * (halfW(7.82) + 0.92));
      P.aoBlobs.push({ x: wpWing.x, y: 0.04, z: wpWing.z, r: 1.2, strength: 0.28 });
    }
  }

  // 河道桥墩水线处波纹（让拱脚与河水真实交互）
  for (const [lx, lz] of [
    [-5.8, -4.4],
    [-5.8, 4.4],
    [5.8, -4.4],
    [5.8, 4.4],
  ]) {
    P.ripples.push({ x: (lx + lz) * 0.70710678, z: (-lx + lz) * 0.70710678, r: 1.35 });
  }

  return g.build();
}

function createMidBridgeMesh(r, texBundle, noiseTex, splatTex, parentGroup, P, L, settings) {
  if (!r.hasMidBridge) return null;
  const d = Yt.env,
    u = (hex) => new Ut(hex),
    geo = buildMidBridgeGeo(P, L),
    mat = new An({
      uniforms: Ff({
        tSplatA: { value: splatTex.a },
        tNoise: { value: noiseTex },
        tStone: { value: texBundle.stone.data },
        tStoneN: { value: texBundle.stone.normal },
        tDirt: { value: texBundle.dirt },
        uTime: fs.uTime,
        uSplatScale: { value: 1 / (mn * 2) },
        uWaterLevel: { value: Fn },
        uLaneGain: { value: 1.04 },
        uLaneHalf: { value: r.map.laneWidth / 2 },
        cLane: { value: u(d.lane) },
        cLaneAlt: { value: u(d.laneAlt) },
        cGrout: { value: u(d.laneGrout) },
        cMoss: { value: u(d.moss) },
        cHumus: { value: u(d.dirtDark) },
        cSkyRefl: { value: u(15129288) },
      }),
      defines: { DETAIL: settings?.groundDetail ?? 2 },
      vertexShader: BRIDGE_VERT,
      fragmentShader: BRIDGE_FRAG,
      vertexColors: !0,
      lights: !0,
      fog: !0,
    });

  const mesh = new Sn(geo, mat);
  mesh.name = "mid-stone-bridge";
  mesh.rotation.y = Math.PI / 4;
  mesh.castShadow = !0;
  mesh.receiveShadow = !0;
  mesh.matrixAutoUpdate = !1;
  mesh.updateMatrix();
  parentGroup.add(mesh);

  return {
    mesh,
    material: mat,
    setQuality(q) {
      const det = q?.groundDetail ?? 2;
      if (mat.defines.DETAIL !== det) {
        mat.defines.DETAIL = det;
        mat.needsUpdate = !0;
      }
    },
  };
}

export { createMidBridgeMesh };
