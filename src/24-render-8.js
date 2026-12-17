// 24-render-8.js — render｜33 个顶层语句｜67KB
// 对应 game.pretty.js 第 47148–49121 行
// 关键内容：
//   wF                    角星的有符号距离(iq)：m 越小角越尖
//   vf                    被单位拨开：向外推并压低，离得越近越明显
//   OF                    一层落叶图章：cell 米见方的格子里至多一片两头尖的
//   VF                    相位, 速度, 尺寸, 模式；aMotion: 水平幅
//   SF                    abyss_drake
//   TF                    position
//
// 由 tools/split.mjs 自动生成；手改后若重新生成会被覆盖。
import { Ee, Fo, Gs, Ki, Ns, fi, h5, mh, mi } from './04-audio-2.js';
import { dt, kn } from './05-three.js';
import { Ke, Ut } from './06-three-2.js';
import { Ae, An, Bn, Ji, K7, On, Sn, zr } from './07-three-3.js';
import { Yt, fs, fx, ke, nh, nn, u1, un } from './14-three-7.js';
import { Df, Ff, If, Nf, Pf, VM, Vl, aa, as, zf } from './15-render-4.js';
import { Be, Bf, Cx, Er, Fn, H1, Ht, Pt, Rx, SHOP_BAY_R, Sm, f3, mapHasShopBay, mn, yo, yt } from './21-core-4.js';
import { Ts, Xo, gn, yf } from './22-render-6.js';

const wF = `
${Pf}
attribute vec4 aParam;
attribute vec3 aColorA;
attribute vec3 aColorB;
varying vec2 vUv;
varying vec4 vParam;
varying vec3 vColorA;
varying vec3 vColorB;
varying vec3 vWorldPos;
varying vec3 vViewPosition;
void main() {
  vUv = uv;
  vParam = aParam;
  vColorA = aColorA;
  vColorB = aColorB;
  vec3 objectNormal = vec3(0.0, 1.0, 0.0);
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPosition.xyz;
  ${Df}
}
`,
  MF = `
${If}
${Nf}
${Vl}
uniform float uTime;
uniform float uBound;
uniform float uShopBay;
uniform vec2 uAlert;
uniform vec3 uShadeTintGround;
varying vec2 vUv;
varying vec4 vParam;
varying vec3 vColorA;
varying vec3 vColorB;
varying vec3 vWorldPos;
varying vec3 vViewPosition;

const float TAU = 6.2831853;

float band(float x, float c, float w, float aa) {
  return 1.0 - smoothstep(w - aa, w + aa, abs(x - c));
}
// n 角星的有符号距离(iq)：m 越小角越尖
float sdStar(vec2 p, float r, float n, float m) {
  float an = 3.141593 / n;
  float en = 3.141593 / m;
  vec2 acs = vec2(cos(an), sin(an));
  vec2 ecs = vec2(cos(en), sin(en));
  float bn = mod(atan(p.x, p.y), 2.0 * an) - an;
  p = length(p) * vec2(cos(bn), abs(sin(bn)));
  p -= r * acs;
  p += ecs * clamp(-dot(p, ecs), 0.0, r * acs.y / ecs.y);
  return length(p) * sign(p.x);
}
// 一圈符文：把圆环切成 n 格，每格里用哈希画几道短划
float runes(float r, float a, float r0, float w, float n, float seed, float aa) {
  float cell = floor(a / TAU * n);
  float fa = fract(a / TAU * n) - 0.5;
  float fr = (r - r0) / w;
  if (abs(fr) > 1.0) return 0.0;
  float h = hash12(vec2(cell, seed));
  float h2 = hash12(vec2(cell + 31.0, seed));
  float g = 0.0;
  g = max(g, (1.0 - smoothstep(0.08, 0.14, abs(fa - (h - 0.5) * 0.4))) * step(abs(fr), 0.8));
  g = max(g, (1.0 - smoothstep(0.1, 0.2, abs(fr - (h2 - 0.5) * 1.2))) * step(abs(fa), 0.3) * step(0.35, h));
  g = max(g, (1.0 - smoothstep(0.1, 0.2, abs(fr + (h - 0.5) * 1.0))) * step(abs(fa + 0.1), 0.22) * step(0.5, h2));
  return g * step(abs(fa), 0.4);
}
// 环形石板：返回 (明暗, 接缝蒙版)
vec2 stoneRings(float r, float a, float seed) {
  float ringI = r < 0.42 ? 0.0 : (r < 0.7 ? 1.0 : 2.0);
  float n = ringI < 0.5 ? 6.0 : (ringI < 1.5 ? 10.0 : 16.0);
  float aa = a + ringI * 0.37 + seed;
  float cell = floor(aa / TAU * n);
  float fa = abs(fract(aa / TAU * n) - 0.5);
  float tone = 0.86 + 0.26 * hash12(vec2(cell, ringI + seed * 7.0));
  float jointA = smoothstep(0.5, 0.5 - 0.035 / max(r, 0.08) / n * 6.0, fa);
  float jr = min(min(abs(r - 0.42), abs(r - 0.7)), abs(r - 0.965));
  float jointR = smoothstep(0.0, 0.014, jr);
  return vec2(tone, jointA * jointR);
}

void main() {
  float type = vParam.x;
  float seed = vParam.y;
  float t = uTime;
  vec2 p = vUv;
  float r = length(p);
  if (r > 1.0) discard;
  if (type > 6.5 && type < 7.5) {
    // AO 暗斑：预乘黑色，不受光
    float k = 1.0 - r;
    gl_FragColor = vec4(0.0, 0.0, 0.0, vParam.w * k * k);
    return;
  }
  // 建筑/泉水的铺装不越过地图边界(界外是崖壁或下沉的台地)，但保留左下/右上泉水-商店胶囊凹湾内侧
  bool outOfMap = abs(vWorldPos.x) > uBound || abs(vWorldPos.z) > uBound;
  if (outOfMap && uShopBay > 0.5) {
    vec2 wp = vWorldPos.xz;
    vec2 a0 = vec2(-(uBound - 4.2), (uBound - 4.2));
    vec2 b0 = vec2(-(uBound + 1.5), (uBound + 1.5));
    vec2 v0 = b0 - a0;
    float t0 = clamp(dot(wp - a0, v0) / dot(v0, v0), 0.0, 1.0);
    float d0 = length(wp - (a0 + v0 * t0));
    vec2 a1 = -a0;
    vec2 b1 = -b0;
    vec2 v1 = b1 - a1;
    float t1 = clamp(dot(wp - a1, v1) / dot(v1, v1), 0.0, 1.0);
    float d1 = length(wp - (a1 + v1 * t1));
    if (min(d0, d1) <= 5.35) outOfMap = false;
  }
  if (type < 2.5 && outOfMap) discard;
  float a = atan(p.y, p.x) + 3.141593;
  float aa = fwidth(r) * 1.3 + 1e-4;
  vec3 paint = vec3(0.0);
  float alpha = 0.0;
  vec3 glow = vec3(0.0);
  // ln：发光线条的强度累加。最后既作为彩色镶嵌(亮底上也看得清)，又作为自发光
  float ln = 0.0;
  float nz = 0.5;
  float nz2 = 0.5;
  if (type < 5.5 || type > 8.5) {
    nz = vnoise(vWorldPos.xz * 2.3 + seed);
    nz2 = vnoise(vWorldPos.xz * 7.1 + seed * 3.0);
  }

  float bumpH = 0.0;
  float decalSpec = 0.08;
  float decalGloss = 20.0;

  if (type < 0.5) {
    // ── 防御塔基座地贴：彻底去掉旧版泥巴圆环与放射缝丑地板，改用干爽利落的微暗石座接触阴影 + 紧贴 3D 矮石环外沿的精雕压缝 ──
    float innerShadow = (1.0 - smoothstep(0.32, 0.64, r)) * 0.42;
    float rimGroove = exp(-pow((r - 0.635) * 28.0, 2.0)) * 0.28;
    float subtleRim = smoothstep(0.56, 0.64, r) * (1.0 - smoothstep(0.66, 0.78, r)) * 0.16;
    paint = mix(vec3(0.06, 0.065, 0.075), vColorB * 0.62, subtleRim * 2.2);
    alpha = clamp(innerShadow + rimGroove + subtleRim * 0.5, 0.0, 0.56);
    bumpH = subtleRim * 0.35;
    decalSpec = 0.06;
    decalGloss = 16.0;
  } else if (type < 1.5) {
    // ── 水晶底座：不再高高贴一层平铺砖块贴图（彻底避免和高地石板重影叠加），仅保留极柔和的基座接缝阴影 ──
    float octR = max(max(abs(p.x), abs(p.y)), (abs(p.x) + abs(p.y)) * 0.7071);
    float innerAo = (1.0 - smoothstep(0.28, 0.88, octR)) * 0.36;
    paint = vec3(0.06, 0.065, 0.075);
    alpha = innerAo;
    bumpH = 0.0;
    decalSpec = 0.02;
    decalGloss = 12.0;
  } else if (type < 2.5) {
    // ── 野猪山泉热汤浴池：厚重凿石池沿 + 清透翡翠热矿泉 + 阳光波纹闪烁（无发光符文圈） ──
    float alert = seed < 0.75 ? uAlert.x : uAlert.y;
    float edgeR = r + (nz - 0.5) * 0.03;
    float rimM = smoothstep(0.83, 0.88, edgeR);
    float rimSeg = floor(a / TAU * 18.0 + seed * 3.0);
    float rimF = fract(a / TAU * 18.0 + seed * 3.0);
    float rimGap = smoothstep(0.03, 0.085, min(rimF, 1.0 - rimF));
    vec3 rimCol = vColorB * (0.76 + 0.28 * hash12(vec2(rimSeg, seed * 7.0))) * mix(0.46, 1.0, rimGap) * (0.88 + 0.24 * nz2);
    float depth = smoothstep(0.86, 0.12, r);
    vec3 stoneBed = mix(vec3(0.22, 0.28, 0.26), vec3(0.1, 0.24, 0.27), nz) * (0.85 + 0.3 * nz2);
    vec3 springWater = mix(vec3(0.24, 0.66, 0.62), vec3(0.06, 0.38, 0.46), depth);
    vec3 pool = mix(stoneBed, springWater, 0.52 + 0.42 * depth);
    vec2 cq = vWorldPos.xz * 1.25;
    float c1 = vnoise(cq + vec2(t * 0.22, t * 0.15));
    float c2 = vnoise(cq * 1.5 - vec2(t * 0.18, -t * 0.2) + 4.3);
    float eddy = smoothstep(0.6, 0.88, 1.0 - abs(c1 - c2) * 2.3);
    pool = mix(pool, vec3(0.68, 0.95, 0.92), eddy * (0.24 + 0.18 * depth));
    float boil = sin(r * mix(26.0, 20.0, alert) - t * mix(2.2, 6.8, alert) + nz * 4.5);
    pool = mix(pool, vec3(0.86, 0.98, 0.97), smoothstep(0.85, 1.0, boil) * (1.0 - r) * 0.26);
    pool = mix(pool, pool * vec3(1.5, 0.38, 0.28) + vec3(0.14, 0.02, 0.01), alert * 0.75);
    paint = mix(pool, rimCol, rimM);
    alpha = (1.0 - smoothstep(0.96, 1.0, edgeR)) * mix(0.96, 1.0, rimM);
    glow += vec3(0.85, 0.18, 0.08) * alert * (1.0 - rimM) * (0.14 + 0.1 * sin(t * 8.0));
    bumpH = mix((c1 - c2) * 0.55 + boil * 0.15, rimGap * 0.6 + nz2 * 0.25, rimM);
    decalSpec = mix(0.75, 0.24 * rimGap, rimM);
    decalGloss = mix(64.0, 26.0, rimM);
  } else if (type < 3.5) {
    // ── 小野怪营地：湿润翻土泥窝与落叶草梗（无石圈、无光环） ──
    float wr = r + (nz - 0.5) * 0.34 + (nz2 - 0.5) * 0.14;
    float pitMask = 1.0 - smoothstep(0.42, 0.94, wr);
    float puddle = smoothstep(0.52, 0.78, nz + (1.0 - r) * 0.22);
    float hoof = smoothstep(0.74, 0.88, vnoise(vWorldPos.xz * 4.6 + seed * 9.0));
    vec3 dryMud = vec3(0.28, 0.21, 0.15) * (0.78 + 0.42 * nz2);
    vec3 wetMud = vec3(0.13, 0.1, 0.08) * (0.85 + 0.3 * nz);
    vec3 straw = vec3(0.48, 0.41, 0.24);
    paint = mix(dryMud, wetMud, puddle * 0.82);
    paint = mix(paint, straw, hoof * (1.0 - puddle) * 0.42);
    alpha = pitMask * (0.48 + 0.34 * puddle);
    bumpH = (1.0 - puddle) * nz2 * 0.45;
    decalSpec = mix(0.06, 0.55, puddle);
    decalGloss = mix(12.0, 56.0, puddle);
  } else if (type < 4.5) {
    // ── 增益营地：冰霜岩洼 / 烧烤炭灰焦坑（无双环与符文） ──
    float ember = step(0.5, vParam.w);
    float wr = r + (nz - 0.5) * 0.38 + (nz2 - 0.5) * 0.16;
    float patchM = 1.0 - smoothstep(0.42, 0.96, wr);
    float crack = abs(vnoise(vWorldPos.xz * 2.1 + seed) - vnoise(vWorldPos.xz * 2.1 + seed + 4.7));
    float crackLine = 1.0 - smoothstep(0.0, 0.065, crack);
    vec3 slush = mix(vec3(0.36, 0.52, 0.64), vec3(0.76, 0.88, 0.95), smoothstep(0.32, 0.72, nz2));
    vec3 ash = mix(vec3(0.07, 0.06, 0.055), vec3(0.18, 0.15, 0.13), nz2);
    paint = mix(slush, ash, ember);
    float coalMask = ember * crackLine * (1.0 - smoothstep(0.15, 0.72, wr)) * smoothstep(0.45, 0.8, nz);
    paint = mix(paint, vec3(0.62, 0.18, 0.04), coalMask * 0.8);
    glow += vec3(0.72, 0.22, 0.04) * coalMask * (0.34 + 0.16 * sin(t * 2.1 + seed * 5.0));
    alpha = patchM * mix(0.48 * smoothstep(0.28, 0.72, nz + (1.0 - r) * 0.3), 0.7, ember);
    bumpH = nz2 * 0.4 - crackLine * 0.45;
    decalSpec = mix(0.62, 0.1, ember);
    decalGloss = mix(54.0, 14.0, ember);
  } else if (type < 5.5) {
    // ── 史诗 Boss 潭底：深岩泉池底泥与微光涡纹（无旋转法阵、无符文光环） ──
    float colossus = step(0.5, vParam.w);
    float wr = r + (nz - 0.5) * 0.3;
    float basin = 1.0 - smoothstep(0.35, 0.98, wr);
    float scum = smoothstep(0.46, 0.76, vnoise(vWorldPos.xz * 0.65 + vec2(t * 0.05, -t * 0.04) + seed));
    vec3 bogCol = mix(vec3(0.08, 0.11, 0.14), vec3(0.16, 0.22, 0.24), scum);
    vec3 stewCol = mix(vec3(0.16, 0.11, 0.07), vec3(0.32, 0.24, 0.14), scum);
    paint = mix(bogCol, stewCol, colossus);
    alpha = basin * (0.34 + 0.24 * scum);
    bumpH = scum * 0.35;
    decalSpec = 0.22;
    decalGloss = 24.0;
  } else if (type < 6.5) {
    float f = 1.0 - r;
    glow += vColorA * f * f * vParam.w * 0.18;
  } else if (type < 8.5) {
    float period = 4.0 + 3.0 * fract(seed * 7.31);
    for (int i = 0; i < 2; i++) {
      float ph = fract(t / period + seed + float(i) * 0.5);
      float ring = band(r, 0.12 + ph * 0.82, 0.018 + 0.012 * ph, aa * 1.5) * (1.0 - ph) * smoothstep(0.0, 0.12, ph);
      glow += vColorA * ring * 0.18;
      alpha = max(alpha, ring * 0.1);
    }
    paint = vColorA;
  } else {
    vec2 hq = vec2(p.x, p.y * 1.25);
    float hr = length(hq) + (nz - 0.5) * 0.12;
    float hole = 1.0 - smoothstep(0.42, 0.56, hr);
    float mound = (1.0 - smoothstep(0.62, 0.98, hr)) * (0.55 + 0.45 * nz2);
    paint = mix(vColorB * (0.75 + 0.5 * nz2), vec3(0.012, 0.01, 0.012), hole);
    paint *= mix(1.0, 0.55, smoothstep(0.75, 0.5, hr) * (1.0 - hole));
    alpha = max(hole, mound * 0.9);
    bumpH = mound * 0.4 - hole * 0.6;
  }

  float lm = clamp(ln, 0.0, 1.0);
  paint = mix(paint, vColorA * 0.42, lm * 0.9);
  alpha = max(alpha, lm * 0.92);
  glow += vColorA * ln * 0.55;

  // Screen-space procedural micro-normal relief so stone slabs, curbs & ripples catch directional sunlight
  vec3 dN = normalize(vec3(-dFdx(bumpH) * 2.2, 1.0, -dFdy(bumpH) * 2.2));
  vec3 N = normalize((viewMatrix * vec4(dN, 0.0)).xyz);
  vec3 L = kitSunDir();
  vec3 V = normalize(vViewPosition);
  float shadow = kitShadow();
  float ndl = max(dot(N, L), 0.0);
  vec3 sun = kitSunColor();
  vec3 irr = kitTintAmbient(kitAmbient(N), kitLightTint(vWorldPos.xz)) + sun * ndl * shadow + kitPointLights(N, -vViewPosition);
  paint *= mix(uShadeTintGround, vec3(1.0), shadow);
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), decalGloss) * decalSpec * shadow;
  float fowV = kitFowVis(vWorldPos.xz);
  vec3 litPaint = kitApplyFow(paint * RECIPROCAL_PI * irr + sun * RECIPROCAL_PI * spec, vWorldPos.xz);
  glow *= mix(0.18, 1.0, fowV);
  // 先对「未预乘」的受光颜色做色调映射/色彩空间转换，再预乘并叠加发光：
  // 这样 low 档直出屏幕时半透明边缘不会出现亮边(HDR 路径下这两步是空操作，结果不变)
  gl_FragColor = vec4(litPaint, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #ifdef TONE_MAPPING
  gl_FragColor.rgb = gl_FragColor.rgb * alpha + glow * 0.9;
  #else
  gl_FragColor.rgb = gl_FragColor.rgb * alpha + glow;
  #endif
  gl_FragColor.a = alpha;
}
`,
  kF = {
    gold_clam: { glow: 16766541, stone: 11898944 },
    mossback: { glow: 12116090, stone: 11120804 },
    glimwing: { glow: 8382688, stone: 10793140 },
    fly_egg: { glow: 10351744, stone: 10793140 },
    red_mushroom: { glow: 16216176, stone: 10715268 },
    skull_buffalo: { glow: 14732968, stone: 7758684 },
    frost_golem: { glow: 8377599, stone: 12178408 },
    ember_golem: { glow: 16742956, stone: 5916224 },
    abyss_drake: { glow: 11041023, stone: 2365512 },
    star_colossus: { glow: 16765040, stone: 4864536 },
  };

function SF(n) {
  const t = n.map,
    e = [],
    s = [
      { glow: yt(Yt.blue.glow), stone: yt(11122386) },
      { glow: yt(Yt.red.glow), stone: yt(6969440) },
    ];
  t.towers.forEach((i, a) => {
    const o = s[globalThis.__sfFlipTeams ? 1 - i.team : i.team];
    e.push({
      type: 0,
      x: i.pos.x,
      y: 0.02,
      z: i.pos.y,
      radius: Rx,
      colorA: o.glow,
      colorB: o.stone,
      seed: a * 0.37,
    });
  });
  for (const i of t.bases) {
    const a = s[globalThis.__sfFlipTeams ? 1 - i.team : i.team];
    (e.push({
      type: 1,
      x: i.core.x,
      y: 0.02,
      z: i.core.y,
      radius: Sm,
      colorA: a.glow,
      colorB: a.stone,
      seed: i.team,
    }),
      e.push({
        type: 2,
        x: i.fountain.x,
        y: 0.03,
        z: i.fountain.y,
        radius: i.fountainRadius,
        colorA: a.glow,
        colorB: a.stone,
        seed: i.team + 0.5,
      }));
  }
  for (const i of t.camps) {
    if (i.monsterType === "gold_clam") continue;
    const a = kF[i.monsterType] ?? kF.mossback,
      o = Bf(i.monsterType),
      r = i.monsterType === "abyss_drake" || i.monsterType === "star_colossus",
      l = i.monsterType === "frost_golem" || i.monsterType === "ember_golem";
    if (i.monsterType === "mossback") {
      const c = n.wallDist(i.pos.x + 1.2, i.pos.y, 8) < n.wallDist(i.pos.x - 1.2, i.pos.y, 8) ? 1 : -1,
        f = n.wallDist(i.pos.x, i.pos.y + 1.2, 8) < n.wallDist(i.pos.x, i.pos.y - 1.2, 8) ? 1 : -1;
      e.push({
        type: 9,
        x: i.pos.x + c * 1.35,
        y: 0.02,
        z: i.pos.y + f * 1.35,
        radius: 1.15,
        colorA: yt(0),
        colorB: yt(9073488),
        seed: i.id * 0.37,
      });
    }
    e.push({
      type: r ? 5 : l ? 4 : 3,
      x: i.pos.x,
      y: r ? Fn + 0.035 : 0.02,
      z: i.pos.y,
      radius: o,
      colorA: yt(a.glow),
      colorB: yt(a.stone),
      seed: i.id * 0.61,
      w: i.monsterType === "ember_golem" || i.monsterType === "star_colossus" ? 1 : 0,
    });
  }
  return e;
}

function TF(n, t, hasShopBay = !1) {
  const e = n.length,
    s = new Float32Array(e * 12),
    i = new Float32Array(e * 8),
    a = new Float32Array(e * 16),
    o = new Float32Array(e * 12),
    r = new Float32Array(e * 12),
    l = [],
    c = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
  n.forEach((m, x) => {
    for (let g = 0; g < 4; g++) {
      const [y, v] = c[g],
        _ = x * 4 + g;
      ((s[_ * 3] = m.x + y * m.radius),
        (s[_ * 3 + 1] = m.y),
        (s[_ * 3 + 2] = m.z + v * m.radius),
        (i[_ * 2] = y),
        (i[_ * 2 + 1] = v),
        (a[_ * 4] = m.type),
        (a[_ * 4 + 1] = m.seed ?? 0),
        (a[_ * 4 + 2] = m.radius),
        (a[_ * 4 + 3] = m.w ?? 0),
        o.set(m.colorA, _ * 3),
        r.set(m.colorB, _ * 3));
    }
    const p = x * 4;
    l.push(p, p + 3, p + 2, p, p + 2, p + 1);
  });
  const f = new Bn();
  (f.setAttribute("position", new On(s, 3)),
    f.setAttribute("uv", new On(i, 2)),
    f.setAttribute("aParam", new On(a, 4)),
    f.setAttribute("aColorA", new On(o, 3)),
    f.setAttribute("aColorB", new On(r, 3)),
    f.setIndex(l));
  const d = new An({
      uniforms: Ff({
        uTime: fs.uTime,
        uBound: { value: t },
        uShopBay: { value: hasShopBay ? 1 : 0 },
        uAlert: { value: new Ee(0, 0) },
      }),
      vertexShader: wF,
      fragmentShader: MF,
      lights: !0,
      fog: !1,
      transparent: !0,
      premultipliedAlpha: !0,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    h = new Sn(f, d);
  ((h.name = "decals"), (h.receiveShadow = !0), (h.renderOrder = 3), (h.frustumCulled = !1));
  const u = d.uniforms.uAlert.value;
  return {
    mesh: h,
    setFountainAlert(m, x) {
      m === 0 ? (u.x = x) : (u.y = x);
    },
  };
}

const vf = 8,
  EF = `
${Pf}
${VM}
attribute vec3 color;
attribute vec4 aFx;
uniform vec4 uPushers[${vf}];
uniform vec4 uReveal;
varying vec3 vColor;
varying vec3 vViewPosition;
varying vec3 vWorldPos;
varying float vTip;
void main() {
  vColor = color;
  vTip = aFx.x;
  vec3 objectNormal = normal;
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  float w = aFx.x;
  // 被单位拨开：向外推并压低，离得越近越明显
  vec2 push = vec2(0.0);
  float press = 0.0;
  for (int i = 0; i < ${vf}; i++) {
    vec4 p = uPushers[i];
    vec2 d = worldPosition.xz - p.xy;
    float dist = length(d);
    float f = 1.0 - smoothstep(p.z * 0.35, p.z, dist);
    push += (d / max(dist, 0.05)) * f * p.w;
    press += f * p.w;
  }
  worldPosition.xz += push * w * 0.55;
  worldPosition.y -= min(press, 1.0) * w * 0.38;
  // 玩家附近的草整片伏低：aFx.y 是每片叶的随机阈值，离玩家越近倒伏的叶越多、伏得越低
  float rv = (1.0 - smoothstep(uReveal.z * 0.45, uReveal.z, length(worldPosition.xz - uReveal.xy))) * uReveal.w;
  float lay = smoothstep(aFx.y * 0.7, aFx.y * 0.7 + 0.3, rv);
  worldPosition.y = mix(worldPosition.y, -0.03 + (worldPosition.y + 0.03) * (0.14 + 0.2 * aFx.y), lay);
  worldPosition.xyz += windOffset(worldPosition.xyz, w * 0.34);
  vWorldPos = worldPosition.xyz;
  ${Df}
}
`,
  AF = `
${If}
${Nf}
varying vec3 vColor;
varying vec3 vViewPosition;
varying vec3 vWorldPos;
varying float vTip;
void main() {
  vec3 N = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
  float shadow = kitShadow();
  vec3 sun = kitSunColor();
  float ndl = max(dot(N, kitSunDir()), 0.0);
  // 叶片薄而透光：暗部不压得太死
  vec3 irr = kitTintAmbient(kitAmbient(N) * (0.62 + 0.38 * vTip), kitLightTint(vWorldPos.xz)) + sun * ndl * (0.3 + 0.7 * shadow) * (0.7 + 0.3 * vTip) + kitPointLights(N, -vViewPosition);
  vec3 col = vColor * RECIPROCAL_PI * irr;
  // 叶尖的逆光金边
  col += vColor * sun * RECIPROCAL_PI * vTip * vTip * 0.14 * shadow;
  col = kitApplyFow(col, vWorldPos.xz);
  gl_FragColor = vec4(col, 1.0);
  ${aa}
}
`,
  RF = yt(Yt.env.reedDark),
  lp = yt(Yt.env.reed),
  CF = yt(Yt.env.reedTip),
  cp = yt(15129774);

function LF(n, t, e, s, i, a, o, r, l, c, f, d) {
  const h = -r * a,
    u = o * a,
    m = 4,
    x = [],
    p = Ht(Pt(RF, lp, c * 0.25), 0.82),
    g = Pt(lp, Ht(lp, 1.1), c),
    y = Pt(CF, Ht(lp, 1.2), 0.25 + c * 0.4);
  for (let v = 0; v < m; v++) {
    const _ = v / (m - 1),
      k = _ * _ * (0.6 + 0.4 * _) * l,
      M = t + o * k,
      S = e + r * k,
      b = s + i * _ * (1 - 0.2 * _ * _ * Math.abs(l) * 2.2),
      w = (1 - _ * 0.8) * (v === m - 1 ? 0.22 : 1),
      T = _ < 0.34 ? Pt(p, g, _ / 0.34) : Pt(g, y, (_ - 0.34) / 0.66);
    x.push(
      n.vertex(M - h * w, b, S - u * w, T, 0, 1, 0, _ * _, d),
      n.vertex(M + h * w, b, S + u * w, T, 0, 1, 0, _ * _, d),
    );
  }
  for (let v = 0; v < m - 1; v++) n.quad(x[v * 2], x[v * 2 + 1], x[v * 2 + 3], x[v * 2 + 2]);
  if (f) {
    const v = t + o * l,
      _ = e + r * l,
      k = s + i * 0.88,
      M = n.vertex(v, k, _, cp, 0, 1, 0, 0.9, d),
      S = n.vertex(v - h * 1.3, k + 0.18, _ - u * 1.3, cp, 0, 1, 0, 1, d),
      b = n.vertex(v + h * 1.3, k + 0.18, _ + u * 1.3, cp, 0, 1, 0, 1, d),
      w = n.vertex(v + o * 0.08, k + 0.46, _ + r * 0.08, Ht(cp, 1.06), 0, 1, 0, 1, d);
    n.quad(M, b, w, S);
  }
}

function IF(n, t, e) {
  const s = new ke(e);
  let i = 1 / 0,
    a = -1 / 0,
    o = 1 / 0,
    r = -1 / 0;
  for (const h of n)
    ((i = Math.min(i, h.x)), (a = Math.max(a, h.x)), (o = Math.min(o, h.y)), (r = Math.max(r, h.y)));
  const l = 0.2,
    c = [],
    f = { x: 0, y: 0 };
  for (let h = o; h <= r; h += l)
    for (let u = i; u <= a; u += l)
      ((f.x = u + s.range(-0.5, 0.5) * l),
        (f.y = h + s.range(-0.5, 0.5) * l),
        yo(f, n) && (Er(f, n) > -0.1 || t.solidDist(f.x, f.y) < 0.1 || c.push([f.x, f.y])));
  for (let h = c.length - 1; h > 0; h--) {
    const u = s.int(h + 1),
      m = c[h];
    ((c[h] = c[u]), (c[u] = m));
  }
  const d = new Be();
  for (const [h, u] of c) {
    ((f.x = h), (f.y = u));
    const m = -Er(f, n),
      x = Math.min(1, m / 0.9),
      p = (0.95 + s.range(0, 0.45)) * (0.72 + 0.28 * x),
      g = s.range(0, Math.PI * 2),
      y = s.range(0.1, 0.4),
      v = x > 0.6 && s.chance(0.009);
    LF(
      d,
      h,
      u,
      t.heightAt(h, u) - 0.03,
      v ? p * 1.2 : p,
      0.07 * s.range(0.6, 1.4),
      Math.cos(g),
      Math.sin(g),
      y,
      s.next(),
      v,
      s.next(),
    );
  }
  return d.build();
}

function PF(n, t) {
  const e = new An({
      uniforms: Ff({
        uTime: fs.uTime,
        uWind: fs.uWind,
        uPushers: { value: Array.from({ length: vf }, () => new kn(0, 0, 1, 0)) },
        uReveal: { value: new kn(0, 0, 1, 0) },
      }),
      vertexShader: EF,
      fragmentShader: AF,
      lights: !0,
      fog: !0,
      side: fi,
    }),
    s = new Ji();
  s.name = "bushes";
  const i = [];
  n.map.bushes.forEach((r, l) => {
    const c = IF(r, n, 9e3 + l * 17),
      f = new Sn(c, e);
    ((f.name = `bush:${l}`),
      (f.receiveShadow = !0),
      (f.castShadow = !1),
      (f.matrixAutoUpdate = !1),
      c.boundingSphere && (c.boundingSphere.radius += 0.6),
      s.add(f),
      i.push({ mesh: f, fullCount: c.index ? c.index.count : 0 }));
  });
  const a = e.uniforms.uPushers.value,
    o = (r) => {
      for (const l of i) {
        const c = Math.floor((l.fullCount * Math.min(1, r.foliage)) / 3) * 3;
        l.mesh.geometry.setDrawRange(0, c);
      }
    };
  return (
    o(t),
    {
      group: s,
      material: e,
      setPushers(r, l) {
        for (let c = 0; c < vf; c++)
          c < l ? a[c].set(r[c * 4], r[c * 4 + 1], r[c * 4 + 2], r[c * 4 + 3]) : (a[c].w = 0);
      },
      setReveal(r, l, c, f) {
        e.uniforms.uReveal.value.set(r, l, c, f);
      },
      setQuality: o,
    }
  );
}

const so = (n) => (n < 0 ? 0 : n > 255 ? 255 : n);

function k8(n, t, e, s) {
  const i = document.createElement("canvas");
  i.width = i.height = e;
  const a = i.getContext("2d");
  if (!a) return;
  const o = a.createImageData(e, e),
    r = o.data;
  for (let f = 0; f < e; f++)
    for (let d = 0; d < e; d++) {
      const [h, u, m] = s(d / e, f / e),
        x = (f * e + d) * 4;
      ((r[x] = so(h)), (r[x + 1] = so(u)), (r[x + 2] = so(m)), (r[x + 3] = 255));
    }
  a.putImageData(o, 0, 0);
  const l = n.createPattern(i, "repeat");
  if (!l) return;
  const c = t / e;
  (n.save(),
    (n.imageSmoothingEnabled = !0),
    (n.imageSmoothingQuality = "high"),
    n.scale(c, c),
    (n.fillStyle = l),
    n.fillRect(0, 0, e, e),
    n.restore());
}

function DF(n = 1024) {
  // 手绘风格山地野草地贴图：细腻多层草叶笔触、光斑苔藓与柔和阴影层次（告别杂乱涂鸦）
  return fx(
    n,
    n,
    (t) => {
      const e = n / 512;
      k8(t, n, 256, (r, l) => {
        const c = un(r * 6, l * 6, 4, 17, 6),
          f = un(r * 28, l * 28, 3, 41, 28),
          m = un(r * 12 + 2.1, l * 12 - 1.4, 3, 73, 12);
        const d = 116 + (c - 0.5) * 44 + (f - 0.5) * 20 + (m - 0.5) * 14;
        const cool = (1 - c) * 0.08;
        return [d * (0.94 - cool), d * 1.04, d * (0.92 + cool * 1.3)];
      });
      const s = new ke(9527);
      t.lineCap = "round";
      // 柔和的手绘苔藓与嫩草块面底蕴
      const patches = Math.round(90 * e * e);
      for (let r = 0; r < patches; r++) {
        const l = s.range(0, n),
          c = s.range(0, n),
          rad = s.range(18, 46) * e,
          isLight = s.chance(0.48);
        nh(n, l, c, rad, (m, x) => {
          const g = t.createRadialGradient(m, x, 0, m, x, rad);
          g.addColorStop(0, isLight ? "rgba(168,186,128,0.18)" : "rgba(42,64,46,0.22)");
          g.addColorStop(1, "rgba(0,0,0,0)");
          ((t.fillStyle = g), t.beginPath(), t.arc(m, x, rad, 0, Math.PI * 2), t.fill());
        });
      }
      // 细腻定向手绘草簇：细长流畅的微弯草叶，有明暗层次
      const tufts = Math.round(240 * e * e);
      for (let r = 0; r < tufts; r++) {
        const l = s.range(0, n),
          c = s.range(0, n),
          baseAng = -Math.PI * 0.42 + s.range(-0.55, 0.55),
          blades = 4 + s.int(4),
          isSunlit = s.chance(0.55),
          u = s.range(10, 22) * e;
        for (let m = 0; m < blades; m++) {
          const spread = ((m / Math.max(1, blades - 1)) - 0.5) * 1.15 + s.range(-0.18, 0.18),
            x = baseAng + spread,
            p = u * s.range(0.58, 1.08),
            g = s.range(1.0, 2.0) * e,
            v = isSunlit ? s.range(148, 198) : s.range(72, 112),
            al = s.range(0.24, 0.46);
          nh(n, l, c, p + 4, (k, M) => {
            ((t.strokeStyle = `rgba(${Math.round(v * 0.92)},${Math.round(v * 1.06)},${Math.round(v * 0.8)},${al})`),
              (t.lineWidth = g),
              t.beginPath(),
              t.moveTo(k + spread * 3 * e, M),
              t.quadraticCurveTo(
                k + Math.cos(x + 0.18) * p * 0.55,
                M + Math.sin(x + 0.18) * p * 0.55,
                k + Math.cos(x) * p,
                M + Math.sin(x) * p,
              ),
              t.stroke());
          });
        }
      }
      // 细碎高光草尖与微暗根隙
      const blades = Math.round((n * n) / (460 * e * e));
      for (let r = 0; r < blades; r++) {
        const l = s.range(0, n),
          c = s.range(0, n),
          f = -Math.PI * 0.45 + s.range(-0.7, 0.7),
          p = s.range(5, 12) * e,
          y = s.chance(0.54) ? s.range(158, 206) : s.range(54, 86),
          al = s.range(0.16, 0.34);
        ((t.strokeStyle = `rgba(${Math.round(y * 0.96)},${Math.round(y * 1.05)},${Math.round(y * 0.82)},${al})`),
          (t.lineWidth = s.range(0.9, 1.7) * e),
          nh(n, l, c, p + 3, (_, k) => {
            (t.beginPath(), t.moveTo(_, k), t.lineTo(_ + Math.cos(f) * p, k + Math.sin(f) * p), t.stroke());
          }));
      }
    },
    { repeat: !0, anisotropy: 8 },
  );
}

function zF(n, t, e) {
  // 高地夯实土路与河床碎石砾土贴图：细腻土质颗粒、自然卵石与定向光影浮雕
  const s = -t,
    i = e;
  return fx(
    n,
    n,
    (a) => {
      k8(a, n, 256, (l, c) => {
        const f = un(l * 5, c * 5, 4, 59, 5),
          d = un(l * 44, c * 44, 3, 83, 44),
          h = un(l * 10 + 3.1, c * 10, 3, 97, 10);
        let u = 124 + (f - 0.5) * 52 + (d - 0.5) * 28;
        Math.abs(h - 0.5) < 0.018 && (u -= 26);
        return [u * 1.05, u * 0.96, u * 0.88];
      });
      const o = new ke(4411);
      // 柔和的地形压实土波与浅凹槽
      for (let l = 0; l < 42; l++) {
        const c = o.range(0, n),
          f = o.range(0, n),
          rad = o.range(14, 34);
        nh(n, c, f, rad, (x, p) => {
          const g = a.createRadialGradient(x, p, 0, x, p, rad);
          g.addColorStop(0, o.chance(0.5) ? "rgba(38,28,20,0.18)" : "rgba(196,178,152,0.14)");
          g.addColorStop(1, "rgba(0,0,0,0)");
          ((a.fillStyle = g), a.beginPath(), a.arc(x, p, rad, 0, Math.PI * 2), a.fill());
        });
      }
      // 精细嵌土碎石与自然鹅卵石（带清晰投影与受光高光顶面）
      const r = Math.round((n * n) / 2100);
      for (let l = 0; l < r; l++) {
        const c = o.range(0, n),
          f = o.range(0, n),
          d = o.range(1.8, 6.2) * (o.chance(0.14) ? 1.75 : 1),
          h = o.range(0, Math.PI),
          u = o.range(114, 194),
          m = o.range(0.58, 0.92);
        nh(n, c, f, d + 4, (x, p) => {
          ((a.fillStyle = "rgba(24,22,28,0.4)"),
            a.beginPath(),
            a.ellipse(x + s * d * 0.48, p + i * d * 0.48, d, d * m, h, 0, Math.PI * 2),
            a.fill(),
            (a.fillStyle = `rgb(${Math.round(u * 1.03)},${Math.round(u * 0.96)},${Math.round(u * 0.89)})`),
            a.beginPath(),
            a.ellipse(x, p, d, d * m, h, 0, Math.PI * 2),
            a.fill(),
            (a.fillStyle = "rgba(255,248,234,0.28)"),
            a.beginPath(),
            a.ellipse(x - s * d * 0.24, p - i * d * 0.24, d * 0.55, d * m * 0.45, h, 0, Math.PI * 2),
            a.fill());
        });
      }
    },
    { repeat: !0, anisotropy: 8 },
  );
}

const lh = (n) => (n < 0 ? 0 : n > 1 ? 1 : n),
  Vc = (n, t, e) => {
    const s = lh((e - n) / (t - n));
    return s * s * (3 - 2 * s);
  };

function g3(n, t, e) {
  const s = new zr(n, t, t, Gs, mi);
  return (
    (s.wrapS = s.wrapT = mh),
    (s.colorSpace = Ki),
    (s.generateMipmaps = !0),
    (s.minFilter = Fo),
    (s.magFilter = Ns),
    (s.anisotropy = e),
    (s.needsUpdate = !0),
    s
  );
}

function FF(n, t = 512, e = 8) {
  // 高品质野猪城山地手工凿岩巨石板铺装（自然错缝山岩大板 + 立体倒角法线 + 细腻裂纹与苔缝）
  const i = new ke(8861),
    rows = 8,
    rowSplits = [],
    rowMeta = [];
  for (let r = 0; r < rows; r++) {
    const segs = 3 + (r % 2 === 0 ? 1 : 0) + (i.chance(0.35) ? 1 : 0);
    const cuts = [0];
    for (let k = 1; k < segs; k++) cuts.push(k / segs + i.range(-0.075, 0.075));
    cuts.push(1);
    rowSplits.push(cuts);
    const pieces = [];
    for (let k = 0; k < segs; k++) {
      pieces.push({
        id: i.range(0.06, 0.98),
        tone: i.range(-0.11, 0.11),
        tiltX: i.range(-0.48, 0.48),
        tiltY: i.range(-0.48, 0.48),
        crack: i.chance(0.32) ? 1 : 0,
        warm: i.range(0, 1),
      });
    }
    rowMeta.push(pieces);
  }

  const g = t * t,
    y = new Float32Array(g),
    v = new Float32Array(g),
    _ = new Float32Array(g),
    idArr = new Float32Array(g),
    txArr = new Float32Array(g),
    tyArr = new Float32Array(g),
    M = new Float32Array(g);

  for (let A = 0; A < t; A++)
    for (let C = 0; C < t; C++) {
      const R = C / t,
        I = A / t,
        wobbleY = (un(R * 5 + 1.3, I * 5, 2, 19, 5) - 0.5) * 0.028,
        wobbleX = (un(R * 5, I * 5 + 2.7, 2, 29, 5) - 0.5) * 0.024,
        uy = (((I + wobbleY) % 1) + 1) % 1,
        ux = (((R + wobbleX) % 1) + 1) % 1,
        ry = uy * rows,
        rIdx = Math.floor(ry) % rows,
        rf = ry - Math.floor(ry),
        cuts = rowSplits[rIdx],
        pieces = rowMeta[rIdx];

      let pIdx = 0;
      for (let k = 0; k < pieces.length; k++) {
        if (ux >= cuts[k] && ux < cuts[k + 1]) {
          pIdx = k;
          break;
        }
      }
      const pc = pieces[pIdx],
        c0 = cuts[pIdx],
        c1 = cuts[pIdx + 1],
        pw = Math.max(0.06, c1 - c0),
        px = (ux - c0) / pw,
        $ = A * t + C;

      // 粗糙凿石边缘与立体斜面倒角
      const roughEdge = (u1(R * 32, I * 32, 71, 32) - 0.5) * 0.04;
      const distY = Math.min(rf, 1 - rf) + roughEdge * 0.55;
      const distX = Math.min(px, 1 - px) * pw * rows + roughEdge * 0.65;
      // 柔和圆角，让石板轮廓更像手工凿制的古道石块而非呆板矩形
      const cornerX = Math.max(0, 0.16 - distX);
      const cornerY = Math.max(0, 0.16 - distY);
      const dEdge = Math.min(distY, distX) - Math.hypot(cornerX, cornerY) * 0.32;
      const gap = 0.068;
      const faceMask = lh((dEdge - gap) / 0.042);
      const bevel = lh((dEdge - gap) / 0.18);

      // 多尺度石材凿面凹凸与矿脉颗粒
      const macro = un(R * 6 + pc.id * 5, I * 6 + pc.id * 3, 3, 11, 6);
      const grain = un(R * 26 + pc.id * 11, I * 26, 3, 89, 26);
      const fine = u1(R * 80, I * 80, 17, 80);
      // 清晰的鼓起倒角与受光边缘棱线
      const dome = 1 - (1 - bevel) * (1 - bevel);
      const edgeHighlight = Vc(0.04, 0.14, bevel) * (1 - Vc(0.18, 0.42, bevel));
      let hVal = dome * (0.86 + (macro - 0.5) * 0.18) + (grain - 0.5) * 0.16 + (fine - 0.5) * 0.06;
      let toneVal = 0.52 + pc.tone + (macro - 0.5) * 0.12 + (grain - 0.5) * 0.1 + edgeHighlight * 0.08;

      if (pc.crack && dEdge > gap + 0.06) {
        const cr = un(R * 10 + pc.id * 17, I * 10 + pc.id * 3, 2, 103, 10);
        const crLine = 1 - Vc(0.004, 0.017, Math.abs(cr - 0.5));
        hVal -= crLine * 0.42;
        toneVal -= crLine * 0.14;
      }

      y[$] = faceMask > 0 ? Math.max(0.03, hVal) * faceMask : 0;
      v[$] = lh(toneVal);
      _[$] = faceMask;
      idArr[$] = pc.warm;
      txArr[$] = pc.tiltX;
      tyArr[$] = pc.tiltY;
      M[$] = lh(un(R * 5 + 4.1, I * 5 + 8.3, 3, 43, 5) * 0.72 + (1 - bevel) * 0.48 - 0.08);
    }

  const b = new Uint8Array(g * 4),
    w = new Uint8Array(g * 4),
    T = (A, C) => y[((C + t) % t) * t + ((A + t) % t)],
    E = 3.4 / (800 / t) / 2;
  for (let A = 0; A < t; A++)
    for (let C = 0; C < t; C++) {
      const R = A * t + C,
        P = _[R];
      let F = -(T(C + 1, A) - T(C - 1, A)) * E + txArr[R] * 0.04 * P,
        L = -(T(C, A + 1) - T(C, A - 1)) * E + tyArr[R] * 0.04 * P;
      const B = 1 / Math.hypot(F, L, 1);
      ((F *= B), (L *= B));
      const G = (F * n.x + B * n.y + L * n.z) / n.y;
      ((b[R * 4] = so(v[R] * 255)),
        (b[R * 4 + 1] = so(P * 255)),
        (b[R * 4 + 2] = so(idArr[R] * 255)),
        (b[R * 4 + 3] = so(G * 127.5)),
        (w[R * 4] = so((F * 0.5 + 0.5) * 255)),
        (w[R * 4 + 1] = so((L * 0.5 + 0.5) * 255)),
        (w[R * 4 + 2] = so(y[R] * 255)),
        (w[R * 4 + 3] = so(M[R] * 255)));
    }
  return { data: g3(b, t, e), normal: g3(w, t, e) };
}

function UF(n = 256) {
  const e = Math.PI * 2,
    s = [];
  for (let r = 0; r < 7; r++)
    for (let l = 0; l < 7; l++)
      s.push(l + 0.5 + (nn(l, r, 311) - 0.5) * 0.86, r + 0.5 + (nn(l, r, 313) - 0.5) * 0.86);
  const i = new Float32Array(n * n);
  for (let r = 0; r < n; r++)
    for (let l = 0; l < n; l++) {
      const c = l / n,
        f = r / n,
        d = c + 0.03 * Math.sin(e * (2 * f + c) + 1.3) + 0.014 * Math.sin(e * (5 * f - 3 * c) + 4),
        h = f + 0.03 * Math.sin(e * (2 * c - f) + 2.9) + 0.014 * Math.sin(e * (4 * c + 5 * f) + 0.6),
        u = (((d % 1) + 1) % 1) * 7,
        m = (((h % 1) + 1) % 1) * 7,
        x = Math.floor(u),
        p = Math.floor(m);
      let g = 9,
        y = 9;
      for (let k = -1; k <= 1; k++)
        for (let M = -1; M <= 1; M++) {
          const S = (x + M + 7) % 7,
            b = (p + k + 7) % 7,
            w = (b * 7 + S) * 2,
            T = Math.hypot(s[w] - S + x + M - u, s[w + 1] - b + p + k - m);
          T < g ? ((y = g), (g = T)) : T < y && (y = T);
        }
      const v = y - g,
        _ = 1 - Vc(0, 0.13, v);
      i[r * n + l] = lh(_ * _ * 0.85 + (1 - Vc(0, 0.5, v)) * 0.2);
    }
  const a = new Uint8Array(n * n * 4),
    o = n >> 1;
  for (let r = 0; r < n; r++)
    for (let l = 0; l < n; l++) {
      const c = (r * n + l) * 4;
      ((a[c] = i[r * n + l] * 255),
        (a[c + 1] = i[((n - 1 - r + o) % n) * n + ((l + o + 37) % n)] * 255),
        (a[c + 2] = 0),
        (a[c + 3] = 255));
    }
  return g3(a, n, 2);
}

const OF = `
${Pf}
varying vec3 vWorldPos;
varying vec3 vNormalW;
varying vec3 vViewPosition;
void main() {
  vec3 objectNormal = normal;
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPosition.xyz;
  vNormalW = normal;
  ${Df}
}
`,
  il = H1,
  n0 = (n) => n.toFixed(1),
  BF = `
${If}
${Nf}
${Vl}
uniform sampler2D tSplatA;
uniform sampler2D tSplatB;
uniform sampler2D tNoise;
uniform sampler2D tGrass;
uniform sampler2D tStone;
uniform sampler2D tStoneN;
uniform sampler2D tDirt;
uniform sampler2D tCaust;
uniform float uTime;
uniform float uSplatScale;
uniform float uWaterLevel;
uniform vec2 uFlow;
uniform vec3 uShadeTintGround;
uniform float uLaneGain;
uniform float uLaneHalf;
uniform vec3 cGrass;
uniform vec3 cGrassWarm;
uniform vec3 cGrassCool;
uniform vec3 cGrassDark;
uniform vec3 cLane;
uniform vec3 cLaneAlt;
uniform vec3 cLaneEarth;
uniform vec3 cGrout;
uniform vec3 cMoss;
uniform vec3 cDirt;
uniform vec3 cHumus;
uniform vec3 cSand;
uniform vec3 cGravel;
uniform vec3 cScatter;
uniform vec3 cCaustic;
uniform vec3 cSkyRefl;
uniform vec3 cStar;
uniform vec3 cLeaf[3];
uniform vec3 cPetal[2];
uniform vec3 cBaseStone[2];
uniform vec3 cBaseTrim[2];
uniform vec3 cBaseGlow[2];
uniform vec2 uBaseCore[2];
uniform vec2 uBaseAxis[8];
uniform vec3 uCamps[${f3}];
varying vec3 vWorldPos;
varying vec3 vNormalW;
varying vec3 vViewPosition;

const float TAU = 6.2831853;

// 一层落叶图章：cell 米见方的格子里至多一片两头尖的小叶。返回 rgb = 叶色序号对应的颜色权重(x 琥珀 y 橄榄 z 锈红)，a = 覆盖
vec4 leafLayer(vec2 p, float cell, float density, float seed) {
  vec2 g = p / cell;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  vec2 h = hash22(id + seed);
  float h3 = hash12(id * 1.37 + seed + 7.1);
  if (h3 > density) return vec4(0.0);
  float a = h.x * TAU;
  vec2 d = f - (h - 0.5) * 0.46;
  float ca = cos(a);
  float sa = sin(a);
  vec2 r = vec2(d.x * ca + d.y * sa, -d.x * sa + d.y * ca);
  // 叶长 0.2~0.3 米
  float len = (0.1 + 0.05 * h.y) / cell * 1.1;
  r /= len;
  // 柳叶形：|y| < 0.42 (1 - x²)
  float lens = 0.42 * (1.0 - r.x * r.x) - abs(r.y);
  float aa = fwidth(lens) + 0.02;
  float cover = smoothstep(0.0, aa, lens) * step(abs(r.x), 1.0);
  // 中脉一道暗线、叶缘略亮
  float rib = 1.0 - 0.3 * (1.0 - smoothstep(0.03, 0.09, abs(r.y)));
  float k = fract(h3 * 37.0 / max(density, 0.01));
  vec3 w = k < 0.4 ? vec3(1.0, 0.0, 0.0) : (k < 0.75 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0));
  return vec4(w * rib * (0.82 + 0.36 * h.y), cover);
}

void main() {
  vec2 wp0 = vWorldPos.xz;
  float t = uTime;
  float under = smoothstep(uWaterLevel + 0.02, uWaterLevel - 0.1, vWorldPos.y);
  float wdepth = max(0.0, uWaterLevel - vWorldPos.y);
  vec2 wp = wp0;
  #if WATER >= 1
  // 折射：河床各层的采样坐标按水波法线偏移，水越深晃得越厉害(与水面着色器用同一组流动噪声)。只有水下的像素才采样
  if (under > 0.001) {
    vec4 rn = texture2D(tNoise, wp0 * 0.061 - uFlow * t * 0.022);
    #if WATER >= 2
    vec4 rn2 = texture2D(tNoise, wp0 * 0.113 - uFlow * t * 0.041 + vec2(0.37, 0.71));
    wp += vec2((rn.g - 0.5) * 0.4 + (rn2.b - 0.5) * 0.3, (rn.b - 0.5) * 0.4 + (rn2.g - 0.5) * 0.3) * (wdepth * 2.4);
    #else
    wp += (rn.gb - 0.5) * (wdepth * 1.5);
    #endif
  }
  #endif

  vec2 suv = wp * uSplatScale + 0.5;
  vec4 sa = texture2D(tSplatA, suv);
  vec4 sb = texture2D(tSplatB, suv);
  float dLane = (sa.r - 0.5) * ${n0(il.lane * 2)};
  float dRiver = (sa.g - 0.5) * ${n0(il.river * 2)};
  float dSolid = (sa.b - 0.5) * ${n0(il.solid * 2)};
  float dBase = (sa.a - 0.5) * ${n0(il.base * 2)};
  float dBush = (sb.r - 0.5) * ${n0(il.bush * 2)};
  float dCamp = (sb.g - 0.5) * ${n0(il.camp * 2)};
  float dPad = (sb.a - 0.5) * ${n0(il.pad * 2)};

  // 多尺度噪声：nA 管大色块(十米级)，nB 管米级破碎
  vec4 nA = texture2D(tNoise, wp * 0.0213);
  vec4 nB = texture2D(tNoise, wp * 0.0871 + vec2(0.31, 0.17));

  // ── 草地：四个草色的大块色斑(日晒发黄 / 近水发青 / 背阴发暗)，贴图只给笔触 ──
  vec3 gt = texture2D(tGrass, wp * 0.1).rgb;
  #if DETAIL >= 1
  vec3 gt2 = texture2D(tGrass, vec2(wp.y, -wp.x) * 0.0371 + 0.4).rgb;
  #else
  vec3 gt2 = vec3(0.182);
  #endif
  vec3 grass = mix(cGrassCool, cGrass, smoothstep(0.3, 0.6, nA.r));
  grass = mix(grass, cGrassWarm, smoothstep(0.5, 0.76, nA.g) * 0.55);
  grass = mix(grass, cGrassCool, (1.0 - smoothstep(0.4, 5.0, dRiver)) * 0.55);
  grass = mix(grass, cGrassDark, smoothstep(0.54, 0.8, nB.r) * 0.45);
  // 草色整体向灰收一成半：受光草地实测饱和度 0.56~0.70，比色表(0.45~0.53)艳，全屏高饱和面积超标
  grass = mix(vec3(dot(grass, vec3(0.2126, 0.7152, 0.0722))), grass, 0.84);
  // (草贴图是 sRGB 的暗灰绿，线性均值约 0.18：先乘回 1 附近，再把对比收到原来的六成；最亮的笔触封顶)
  vec3 gdet = min(mix(vec3(1.0), gt * 5.5 * (gt2 * 2.75 + 0.5), 0.6), vec3(1.55));
  grass *= mix(vec3(0.9, 0.97, 1.02), vec3(1.08, 1.05, 0.9), smoothstep(0.8, 1.35, gdet.g)) * gdet;
  vec3 albedo = grass;
  vec3 emissive = vec3(0.0);

  // ── 野区腐殖土：通道中央踩实成土路，靠墙处保留草 ──
  // (泥土贴图是 sRGB 的中灰，线性均值约 0.22：乘回 1 附近，并收一点对比)
  vec3 dt = mix(vec3(1.0), texture2D(tDirt, wp * 0.238).rgb * 4.9, 0.75);
  float corridor = smoothstep(0.9, 3.0, dSolid);
  float dirtN = nB.r * 0.55 + nA.g * 0.45;
  float dirtMask = smoothstep(0.47, 0.6, dirtN + corridor * 0.12 - 0.06) * corridor;
  // 营地空地与草丛下的泥土
  float clearing = 1.0 - smoothstep(-0.8, 1.6, dCamp + (nB.g - 0.5) * 2.2);
  float bushSoil = 1.0 - smoothstep(-0.1, 0.55, dBush + (nB.b - 0.5) * 0.5);
  dirtMask = max(dirtMask * 0.85, clearing * 0.92);
  vec3 dirt = mix(cHumus, cDirt, nA.b) * dt;
  #if DETAIL >= 2
  // 墙脚的树根纹：噪声等值线取脊，深棕
  float rootZone = (1.0 - smoothstep(0.5, 2.2, dSolid)) * step(0.05, dSolid);
  float rootN = texture2D(tNoise, wp * 0.047 + 0.19).g;
  float root = (1.0 - smoothstep(0.012, 0.03, abs(rootN - 0.5))) * rootZone;
  dirt = mix(dirt, cHumus * 0.5, root * 0.8);
  albedo = mix(albedo, cHumus * 0.55, root * 0.5);
  #endif
  albedo = mix(albedo, dirt, dirtMask);
  albedo = mix(albedo, cGrassDark * (gt * 3.2 + 0.4) * 0.62, bushSoil * 0.85);

  // ── 野猪城兵线古道：手工凿制山岩大石板 + 苔缝泥边 + 磨损光泽 ──
  float laneN = (nB.g - 0.5) * 0.58 + (nB.b - 0.5) * 0.24;
  float dl = dLane + laneN;
  vec4 sd = vec4(0.5, 1.0, 0.5, 0.5);
  vec4 sn = vec4(0.5, 0.5, 0.8, 0.3);
  if (dLane < 1.6 || dPad < 1.2 || dBase < 0.95) {
    vec2 rwp = vec2(wp.x * 0.927 - wp.y * 0.375, wp.x * 0.375 + wp.y * 0.927);
    sd = texture2D(tStone, rwp * 0.135);
    #if DETAIL >= 1
    sn = texture2D(tStoneN, rwp * 0.135);
    #endif
  }
  float keepT = smoothstep(-0.7, 0.35, dl);
  float edgeRng = fract(sd.b * 7.31 + nB.r * 0.55);
  float paved = step(keepT * keepT * 0.85, edgeRng + 0.1);
  float earth = 1.0 - smoothstep(0.25, 1.05, dl);
  vec3 laneEarth = cLaneEarth * dt * (0.9 + 0.22 * nA.b);
  float laneCenterDist = abs(dLane + uLaneHalf);
  float rutBand = 1.0 - smoothstep(0.24, 0.62, abs(laneCenterDist - uLaneHalf * 0.46 + (nA.r - 0.5) * 0.3));
  float wear = smoothstep(-0.8, -2.8, dLane);
  float tone = mix(sd.r * 1.75 + 0.12, 1.0, 0.28 * wear);
  vec3 slabCol = mix(cLaneAlt, cLane, smoothstep(0.18, 0.84, sd.b));
  slabCol = mix(slabCol, slabCol * vec3(1.06, 1.02, 0.94), wear * 0.35);
  vec3 laneMat = slabCol * tone * (0.94 + 0.14 * nA.r) * uLaneGain;
  float nearWall = 1.0 - smoothstep(0.3, 2.4, dSolid);
  float nearRiver = 1.0 - smoothstep(0.4, 3.2, dRiver);
  float mossAmt = (1.0 - wear * 0.72) * smoothstep(0.46, 0.8, sn.a + nA.b * 0.32 - 0.08 + (nearWall + nearRiver) * 0.28);
  float face = smoothstep(0.22, 0.68, sd.g);
  vec3 groutCol = mix(cGrout * 0.85, cHumus * dt * 0.88, 0.36);
  vec3 pave = mix(mix(groutCol, cMoss * 0.82, mossAmt * 0.56), mix(laneMat, cMoss * tone, mossAmt * 0.22), face);
  pave = mix(pave, cHumus * dt * 0.82, rutBand * (0.16 + 0.22 * (1.0 - face)));
  #if DETAIL >= 1
  pave *= mix(0.72, 1.0, smoothstep(0.0, 0.38, sn.b));
  #else
  pave *= mix(0.62, 1.0, face) * (0.48 + 1.05 * sd.a);
  #endif
  // ── 兵线草丛处自然让出石板，改成嵌在石板路边缘的泥土苔藓花坛床（彻底解决草丛长在石砖里！） ──
  float bushBedCut = smoothstep(-0.08, 0.82, dBush + (nB.r - 0.5) * 0.42);
  albedo = mix(albedo, laneEarth, earth * bushBedCut);
  float laneMask = 1.0 - smoothstep(-0.18, 0.16, dl);
  float stoneMask = laneMask * paved * bushBedCut;

  // ── 野猪城高地要塞巨石铺装（零铁轨、零重影叠加水晶砖、与三路石板自然过渡）：
  // 45° 精凿错缝要塞巨石大板 + 自然磨光石板主道 + 一体化内嵌八角水晶石台凹槽 ──
  float team = step(0.0, wp.x - wp.y);
  float plazaMask = 1.0 - smoothstep(-0.22, 0.14, dBase + (nB.g - 0.5) * 0.22);
  float padMask = (1.0 - smoothstep(-0.25, 0.25, dPad + (nB.g - 0.5) * 0.42)) * (1.0 - plazaMask);
  vec3 bStone = team > 0.5 ? cBaseStone[1] : cBaseStone[0];
  vec3 bTrim = team > 0.5 ? cBaseTrim[1] : cBaseTrim[0];
  vec3 plaza = bStone;
  vec2 plazaTilt = vec2(0.0);
  float metalMask = 0.0;
  if (dBase < 0.95) {
    vec2 corePos = team > 0.5 ? uBaseCore[1] : uBaseCore[0];
    vec2 q = wp - corePos;
    // 1) 沿基地对角线 45° 铺设的大尺度精凿错缝巨石板，叠加真实石材法线与风化层次
    vec2 dq = vec2(q.x * 0.7071 - q.y * 0.7071, q.x * 0.7071 + q.y * 0.7071);
    vec2 tileScale = vec2(0.36, 0.54);
    vec2 tg = dq * tileScale;
    float rowI = floor(tg.y);
    vec2 bg = vec2(tg.x + 0.5 * mod(rowI, 2.0), tg.y);
    vec2 bid = floor(bg);
    vec2 bf = fract(bg);
    float bHash = hash12(bid + team * 23.0);
    float bHash2 = hash12(bid * 1.7 + 19.3 + team * 7.0);
    float edgeD = min(min(bf.x, 1.0 - bf.x) * 1.45, min(bf.y, 1.0 - bf.y));
    float chip = (nB.r - 0.5) * 0.036;
    float joint = smoothstep(0.026, 0.072, edgeD + chip);
    float bevelBand = smoothstep(0.032, 0.078, edgeD) * (1.0 - smoothstep(0.095, 0.17, edgeD));
    float stoneGrain = mix(0.84, 1.16, sd.r * 0.65 + dt.g * 0.35);
    vec3 accentTint = team > 0.5 ? vec3(0.44, 0.34, 0.35) : vec3(0.58, 0.66, 0.75);
    vec3 slabBase = mix(bStone * 0.85, bStone * 1.13, bHash) * stoneGrain * (0.92 + 0.16 * nA.g);
    slabBase = mix(slabBase, accentTint * stoneGrain, smoothstep(0.56, 0.88, bHash2) * 0.24);
    slabBase += bStone * (0.12 * bevelBand);
    vec3 mortar = mix(bStone * 0.38, cHumus * dt * 0.65, 0.42);
    plaza = mix(mortar, slabBase, joint);
    vec2 bSlope = vec2(step(0.5, bf.x) * 2.0 - 1.0, step(0.5, bf.y) * 2.0 - 1.0) * (1.0 - smoothstep(0.028, 0.15, edgeD)) * 0.32;
    plazaTilt = bSlope + (sn.rg - 0.5) * 0.52 * joint + (hash22(bid) - 0.5) * 0.06 * joint;

    // 3) 一体化内嵌水晶八角石台基座（直接融在高地石板里，不再叠加双层贴图！）
    float coreOct = max(max(abs(q.x), abs(q.y)), (abs(q.x) + abs(q.y)) * 0.7071);
    float coreSocket = 1.0 - smoothstep(3.6, 4.15, coreOct);
    float coreRimBand = smoothstep(3.55, 3.85, coreOct) * (1.0 - smoothstep(4.25, 4.55, coreOct));
    vec3 socketStone = bStone * 0.68 * stoneGrain * mix(0.65, 1.0, joint);
    plaza = mix(plaza, socketStone, coreSocket * 0.72);
    plaza = mix(plaza, bStone * 0.78 * stoneGrain, coreRimBand * 0.55);

    // 墙脚苔藓与自然战尘风化层次
    float grime = smoothstep(0.52, 0.88, nA.r * 0.55 + nB.g * 0.45);
    float wallMoss = (1.0 - smoothstep(0.3, 2.2, dSolid)) * smoothstep(0.42, 0.78, nB.r + 0.15);
    plaza = mix(plaza, cHumus * dt * 0.76, grime * 0.14);
    plaza = mix(plaza, cMoss * 0.68, wallMoss * 0.28);
  }
  // 高地边缘厚重精凿压边石框（纯天然块石压边，删除生硬暗铁压条；兵线口处柔化成磨损过渡石阶）
  float rimB = smoothstep(-1.05, -0.72, dBase) * (1.0 - smoothstep(-0.08, 0.08, dBase));
  float rimJoint = smoothstep(0.04, 0.13, abs(fract((wp.x + wp.y) * 0.38) - 0.5));
  float gateBlend = 1.0 - smoothstep(-0.4, 1.8, dLane);
  vec3 rimStone = bStone * 0.76 * (0.88 + 0.24 * sd.r) * mix(0.64, 1.0, rimJoint);
  plaza = mix(plaza, mix(rimStone, mix(rimStone, pave, 0.42), gateBlend), rimB * 0.86);

  // 高地与草地/兵线相接处的碎石土尘缓冲带，让建筑边缘不突兀
  float baseApron = smoothstep(-0.15, 0.25, dBase) * (1.0 - smoothstep(0.25, 1.35, dBase + (nB.r - 0.5) * 0.45));
  albedo = mix(albedo, mix(laneEarth, bStone * 0.62 * dt, 0.35), baseApron * 0.55 * bushBedCut);

  albedo = mix(albedo, pave, stoneMask * (1.0 - plazaMask));
  albedo = mix(albedo, pave * 0.96, padMask * 0.45 * bushBedCut);
  albedo = mix(albedo, plaza, plazaMask);
  // 草丛下湿润黑腐土层在最外围轻轻托住草根，确保草与石板交界处自然长在泥土里
  albedo = mix(albedo, cGrassDark * (gt * 3.0 + 0.36) * 0.58, (1.0 - bushBedCut) * 0.68 * (1.0 - plazaMask));

  // ── 落叶(路边 1.5 米带、野区通道、营地空地)──
  float open = (1.0 - plazaMask) * (1.0 - under) * (1.0 - padMask);
  #if DETAIL >= 1
  float leafZone = max(smoothstep(-1.9, -0.7, dLane) * (1.0 - smoothstep(0.3, 1.1, dLane)), (1.0 - smoothstep(1.0, 3.6, dSolid)) * step(0.05, dSolid) * 0.9);
  leafZone = max(leafZone, clearing * 0.6) * open;
  float leafDen = leafZone * smoothstep(0.3, 0.62, nB.r + nearWall * 0.15) * 0.75;
  vec4 lf = leafLayer(wp, 0.9, leafDen, 0.0);
  #if DETAIL >= 2
  vec4 lf2 = leafLayer(wp + 3.7, 0.63, leafDen * 0.8, 23.0);
  lf = mix(lf, lf2, lf2.a);
  #endif
  vec3 leafCol = cLeaf[0] * lf.x + cLeaf[1] * lf.y + cLeaf[2] * lf.z;
  #else
  vec4 lf = vec4(0.0);
  vec3 leafCol = vec3(0.0);
  #endif

  // ── 营地主题：只在营地附近进分支，循环找最近的营地取主题号 ──
  float pitGlow = 0.0;
  if (dCamp < 2.2) {
    float best = 1e9;
    vec3 camp = vec3(0.0);
    for (int i = 0; i < ${f3}; i++) {
      vec2 d = wp - uCamps[i].xy;
      float dd = dot(d, d);
      if (dd < best) {
        best = dd;
        camp = uCamps[i];
      }
    }
    vec2 cq = wp - camp.xy;
    float cr = sqrt(best);
    float m = 1.0 - smoothstep(-0.6, 1.8, dCamp + (nB.g - 0.5) * 1.6);
    float pulse = 0.72 + 0.28 * sin(t * 1.3 + camp.x);
    if (camp.z < 1.5) {
      // 霜晶洼地：石与土偏冷灰蓝，草尖泛白霜
      float fm = m * open;
      float frost = smoothstep(0.34, 0.62, nB.r * 0.55 + nA.g * 0.45 + (1.0 - cr / 5.5) * 0.28);
      vec3 ice = vec3(0.42, 0.56, 0.68) * (0.8 + 1.1 * gt.g);
      albedo = mix(albedo * vec3(0.78, 0.9, 1.04), ice, frost * 0.82 * fm);
      albedo += vec3(0.3, 0.38, 0.42) * smoothstep(0.85, 1.3, gdet.g) * fm * (1.0 - frost) * 0.6;
      #if DETAIL >= 1
      // 冰面上的白色裂纹
      float fc = texture2D(tNoise, wp * 0.21 + 0.71).g;
      albedo += vec3(0.4, 0.46, 0.5) * (1.0 - smoothstep(0.006, 0.022, abs(fc - 0.5))) * frost * fm * 0.5;
      #endif
    } else if (camp.z < 2.5) {
      // 余烬坑：焦黑的玄武地面 + 缓慢明灭的熔裂纹
      vec3 scorch = vec3(0.05, 0.043, 0.045) * (0.55 + 0.9 * dt.g);
      float sm = m * open;
      albedo = mix(albedo, scorch, sm * 0.88);
      #if DETAIL >= 1
      float cn = texture2D(tNoise, wp * 0.115 + 0.43).g;
      float crack = (1.0 - smoothstep(0.004, 0.022, abs(cn - 0.5))) * smoothstep(0.25, 0.9, sm);
      emissive += vec3(1.0, 0.36, 0.08) * crack * (0.28 + 0.42 * pulse) * (0.5 + 0.7 * nB.b);
      albedo = mix(albedo, vec3(0.5, 0.16, 0.04), crack * 0.6);
      #endif
    } else if (camp.z < 3.5) {
      // 树根巢穴：腐殖土 + 厚落叶
      albedo = mix(albedo, cHumus * dt * 0.9, m * 0.7 * open);
      #if DETAIL >= 1
      vec4 l3 = leafLayer(wp + 11.3, 0.5, m * 0.6 * open, 51.0);
      leafCol = mix(leafCol, cLeaf[0] * l3.x + cLeaf[1] * l3.y + cLeaf[2] * l3.z, l3.a);
      lf.a = max(lf.a, l3.a);
      #endif
    } else if (camp.z < 4.5) {
      // 灯花丛：一地花瓣碎屑
      #if DETAIL >= 1
      vec4 l3 = leafLayer(wp + 5.9, 0.42, m * 0.55 * open, 77.0);
      leafCol = mix(leafCol, mix(cPetal[0], cPetal[1], l3.x + l3.z) * (l3.x + l3.y + l3.z), l3.a);
      lf.a = max(lf.a, l3.a);
      #endif
    } else if (camp.z < 5.5) {
      // 沉渊泥沼潭：浑浊深暗淤泥与暗紫苔斑（删除发光紫电线）
      float pm = (1.0 - smoothstep(4.2, 6.6, cr)) * under;
      float bog = smoothstep(0.35, 0.75, nB.r * 0.6 + nA.g * 0.4);
      albedo *= mix(vec3(1.0), mix(vec3(0.32, 0.34, 0.36), vec3(0.45, 0.38, 0.46), bog), pm);
      pitGlow = pm;
    } else {
      // 野猪霸主炖锅潭：焦暗锅底泥渍与浑浊油脂漩涡（彻底删除放射状发光金线）
      float pm = (1.0 - smoothstep(4.2, 6.8, cr)) * under;
      float grease = smoothstep(0.32, 0.72, nB.g * 0.55 + nA.r * 0.45);
      albedo *= mix(vec3(1.0), mix(vec3(0.36, 0.28, 0.2), vec3(0.62, 0.46, 0.28), grease), pm);
      pitGlow = pm;
    }
  }
  albedo = mix(albedo, leafCol, lf.a * 0.92);

  // ── 河床：沙与卵石，按水深被水体吸收(红先没、蓝留到最后)并叠一层散射色 ──
  float dr = dRiver + (nB.g - 0.5) * 0.7;
  float bedMask = 1.0 - smoothstep(-0.2, 0.45, dr);
  vec3 bed = mix(cSand, cGravel, smoothstep(0.08, 0.42, wdepth)) * (0.8 + 0.4 * nB.g) * (0.5 + 0.5 * dt);
  #if DETAIL >= 2
  // 河底卵石
  float pebble = smoothstep(0.3, 0.2, texture2D(tNoise, wp * 0.21).a);
  bed = mix(bed, bed * vec3(0.62, 0.66, 0.72), pebble * 0.6);
  #endif
  // 渡口：水下仍能看到石板
  float ford = stoneMask * 0.85 + plazaMask;
  albedo = mix(albedo, mix(bed, albedo, ford), bedMask * (1.0 - plazaMask));
  vec3 absorb = exp(-wdepth * vec3(6.2, 2.1, 1.25));
  // 浅水里的湿沙压暗一档、水体散射抬高一档：河道横截面的明度落差收小(岸边浅水不再比河心亮一大截，河心 L* 60~64)
  albedo *= 1.0 - 0.18 * under * (1.0 - smoothstep(0.12, 0.45, wdepth));
  albedo = albedo * absorb + cScatter * (0.54 * (1.0 - absorb.r)) * under;
  // 岸边湿土 + 紧贴水线的一道深色水渍
  float wet = (1.0 - smoothstep(0.1, 1.1, dr)) * (1.0 - under);
  albedo *= 1.0 - 0.34 * wet;
  albedo *= 1.0 - 0.3 * (1.0 - smoothstep(0.0, 0.07, abs(vWorldPos.y - uWaterLevel - 0.03)));

  // ── 水洼：近河的草地/土路上，压暗、拉平、映天光 ──
  float puddle = 0.0;
  #if DETAIL >= 1
  float pn = nA.r * 0.6 + nB.g * 0.4;
  // (河道距离场的量程只有 6 米：水洼带取离岸 1.2~5.2 米)
  float pzone = smoothstep(1.2, 2.2, dRiver) * (1.0 - smoothstep(4.4, 5.4, dRiver)) * (1.0 - stoneMask) * open * (1.0 - bushSoil) * smoothstep(0.3, 0.8, dSolid);
  puddle = smoothstep(0.6, 0.64, pn) * pzone;
  float puddleRim = smoothstep(0.56, 0.6, pn) * pzone;
  albedo *= 1.0 - 0.32 * puddleRim;
  albedo = mix(albedo, albedo * 0.5 + cScatter * 0.06, puddle);
  #endif

  // ── 法线：几何法线 → 石板/铺装/草土微起伏法线（让每一块地形都吃出真实光影） ──
  vec3 Nw = normalize(vNormalW);
  #if DETAIL >= 1
  vec2 nxy = sn.rg * 2.0 - 1.0;
  float nMask = max(stoneMask * (1.0 - plazaMask), padMask) * (1.0 - puddle);
  // 泥土与草地微坡度扰动，打破塑料平面感
  vec2 groundMicro = (vec2(nB.r - nA.r, nB.g - nA.g)) * 0.16 * (1.0 - plazaMask) * (1.0 - puddle);
  Nw = normalize(Nw + vec3(groundMicro.x, 0.0, groundMicro.y));
  Nw = normalize(mix(Nw, vec3(nxy.x, sqrt(max(0.05, 1.0 - dot(nxy, nxy))), nxy.y), nMask));
  Nw = normalize(Nw + vec3(plazaTilt.x, 0.0, plazaTilt.y) * plazaMask);
  #endif
  vec3 N = normalize((viewMatrix * vec4(Nw, 0.0)).xyz);
  vec3 V = normalize(vViewPosition);
  vec3 L = kitSunDir();
  float ndl = max(dot(N, L), 0.0);

  // ── 主光阴影：有阴影贴图用阴影贴图，没有(低画质)就用烘在 splat 里的静态受光蒙版 ──
  #ifdef USE_SHADOWMAP
  float shadow = kitShadow();
  #else
  float shadow = mix(1.0, sb.b, 0.92);
  #endif
  float sunK = 1.0;
  #if DETAIL >= 1
  // 缓慢飘过的云影：让大片地面有明暗流动
  shadow *= 1.0 - 0.16 * smoothstep(0.46, 0.7, texture2D(tNoise, wp * 0.0061 + vec2(t * 0.004, -t * 0.0025)).r);
  // 树下的叶影斑驳：离墙近的地方，太阳光被一层缓慢漂移的碎影打花
  float canopy = (1.0 - smoothstep(1.2, 4.8, dSolid)) * (1.0 - plazaMask);
  float dap = smoothstep(0.36, 0.62, texture2D(tNoise, wp * 0.163 + vec2(t * 0.007, t * 0.004)).b);
  sunK *= mix(1.0, 0.68 + 0.32 * dap, canopy * 0.82);
  #endif
  #if WATER >= 1
  // 焦散：两个尺度反向滚动取交叠，只在受光的浅水里
  vec3 caustic = vec3(0.0);
  if (under > 0.001) {
    vec2 cuv = wp * 0.155;
    float c1 = texture2D(tCaust, cuv + uFlow * t * 0.018 + vec2(t * 0.011, -t * 0.007)).r;
    #if WATER >= 2
    float c2 = texture2D(tCaust, cuv * 0.71 - vec2(t * 0.013, t * 0.009) + 0.31).g;
    float caust = (c1 + c2) * 0.46 + min(c1, c2) * 1.65;
    #else
    float caust = c1 * 0.85;
    #endif
    float cdep = smoothstep(0.03, 0.14, wdepth) * (1.0 - 0.42 * smoothstep(0.28, 0.44, wdepth)) * (1.0 - 0.55 * pitGlow) * (1.0 - 0.5 * stoneMask);
    caustic = cCaustic * caust * cdep * under;
  }
  #else
  vec3 caustic = vec3(0.0);
  #endif

  // 墙脚/草丛根部的接触阴影（更厚实的接地压暗，让悬崖与树木真正立在地上）
  float ao = mix(0.42, 1.0, smoothstep(-0.1, 1.85, dSolid)) * mix(0.76, 1.0, smoothstep(-0.4, 0.55, dBush));
  float contact = mix(0.62, 1.0, smoothstep(0.0, 0.85, dSolid));
  float lit = shadow * contact;
  vec3 amb = kitTintAmbient(kitAmbient(N) * ao, kitLightTint(wp0));
  vec3 sun = kitSunColor();
  vec3 irradiance = amb + sun * (ndl * lit * sunK) * (1.0 + caustic * 1.25) + kitPointLights(N, -vViewPosition);
  vec3 col = albedo * RECIPROCAL_PI * irradiance;
  // 暗部偏冷青蓝（拉开暖阳 vs 冷影的电影级光影对比！）
  col *= mix(uShadeTintGround * 0.88, vec3(1.0), lit);

  // ── 真实材质高光与菲涅尔光泽（石板微光、高地抛光石、锻铁金属、湿润河岸与水洼反光） ──
  vec3 H = normalize(L + V);
  float ndh = max(dot(N, H), 0.0);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.2);
  float stoneGlossMask = stoneMask * (1.0 - plazaMask) * face * smoothstep(0.2, 0.85, sn.b);
  float specAmt = 0.04;
  float specPow = 16.0;
  specAmt = mix(specAmt, 0.24, stoneGlossMask);
  specPow = mix(specPow, 28.0, stoneGlossMask);
  specAmt = mix(specAmt, 0.3, plazaMask);
  specPow = mix(specPow, 34.0, plazaMask);
  specAmt = mix(specAmt, 0.78, metalMask * plazaMask);
  specPow = mix(specPow, 56.0, metalMask * plazaMask);
  float wetSpec = max(wet * 0.85, puddle);
  specAmt = mix(specAmt, 0.76, wetSpec);
  specPow = mix(specPow, 68.0, wetSpec);
  float sp = pow(ndh, specPow) * specAmt * lit * sunK * (1.0 - under);
  col += sun * RECIPROCAL_PI * sp;
  // 石面与湿润河岸的微弱天光菲涅尔反射，让石材与湿土有质感通透度
  float reflW = (stoneGlossMask * 0.08 + plazaMask * (0.1 + metalMask * 0.22) + wet * 0.24) * fres * (1.0 - under);
  col = mix(col, cSkyRefl * (0.55 + 0.45 * lit), clamp(reflW, 0.0, 0.42));

  #if DETAIL >= 1
  col = mix(col, cSkyRefl * (0.48 + 0.52 * lit), puddle * 0.38);
  #if DETAIL >= 2
  float gl = smoothstep(0.84, 0.94, texture2D(tNoise, wp * 0.9 + vec2(t * 0.02, -t * 0.013)).b);
  col += sun * RECIPROCAL_PI * gl * puddle * lit * 0.62;
  #endif
  #endif
  col += emissive;
  col = kitApplyFow(col, wp0);
  gl_FragColor = vec4(col, 1.0);
  ${aa}
}
`;

function HF(n) {
  const mp = n.map,
    t = mp.bound,
    hasBay = mapHasShopBay(mp),
    e = 4,
    s = -Math.ceil((t + (hasBay ? 8.0 : 1.2)) / e) * e,
    i = -s,
    a = 4,
    o = [],
    r = [],
    l = new Map(),
    c = (m, x) => Math.round((m - s) * 8) * 8192 + Math.round((x - s) * 8),
    f = t + 0.3,
    rBayMesh = SHOP_BAY_R + 0.28,
    bays = [];
  if (hasBay) {
    for (const b of mp.bases) {
      const fn = b?.fountain;
      if (!fn || Math.abs(fn.x) < 40 || Math.abs(fn.y) < 40) continue;
      const isBL = fn.x < 0;
      bays.push({
        ax: fn.x,
        ay: fn.y,
        bx: isBL ? -t - 1.5 : t + 1.5,
        by: isBL ? t + 1.5 : -t - 1.5,
      });
    }
  }
  const inDomain = (m, x) => {
      if (Math.abs(m) <= f && Math.abs(x) <= f) return !0;
      for (let k = 0; k < bays.length; k++) {
        const b = bays[k],
          vx = b.bx - b.ax,
          vy = b.by - b.ay,
          len2 = vx * vx + vy * vy || 1,
          u = Math.max(0, Math.min(1, ((m - b.ax) * vx + (x - b.ay) * vy) / len2));
        if (Math.hypot(m - (b.ax + vx * u), x - (b.ay + vy * u)) <= rBayMesh) return !0;
      }
      return !1;
    },
    clampPt = (m, x) => {
      if (inDomain(m, x)) return [m, x];
      let bestX = Math.max(-f, Math.min(f, m)),
        bestZ = Math.max(-f, Math.min(f, x)),
        bestD = Math.hypot(m - bestX, x - bestZ);
      for (let k = 0; k < bays.length; k++) {
        const b = bays[k],
          vx = b.bx - b.ax,
          vy = b.by - b.ay,
          len2 = vx * vx + vy * vy || 1,
          u = Math.max(0, Math.min(1, ((m - b.ax) * vx + (x - b.ay) * vy) / len2)),
          sx = b.ax + vx * u,
          sz = b.ay + vy * u,
          dx = m - sx,
          dz = x - sz,
          len = Math.hypot(dx, dz) || 1,
          dist = len - rBayMesh;
        if (dist < bestD) {
          bestD = dist;
          bestX = sx + (dx / len) * rBayMesh;
          bestZ = sz + (dz / len) * rBayMesh;
        }
      }
      return [bestX, bestZ];
    },
    d = (m, x) => {
      const [p, g] = clampPt(m, x),
        y = c(p, g);
      let v = l.get(y);
      return (
        v === void 0 &&
          ((v = o.length / 3),
          o.push(p, n.groundBedHeightAt ? n.groundBedHeightAt(p, g) : n.heightAt(p, g), g),
          l.set(y, v)),
        v
      );
    },
    h = (m, x, p) => {
      if (
        !inDomain(m, x) &&
        !inDomain(m + p, x) &&
        !inDomain(m + p, x + p) &&
        !inDomain(m, x + p) &&
        !inDomain(m + p * 0.5, x + p * 0.5)
      )
        return;
      const g = d(m, x),
        y = d(m + p, x),
        v = d(m + p, x + p),
        _ = d(m, x + p);
      g !== _ && _ !== v && g !== v && r.push(g, _, v);
      g !== v && v !== y && g !== y && r.push(g, v, y);
    };
  for (let m = s; m < i; m += e)
    for (let x = s; x < i; x += e) {
      const cx = x + e / 2,
        cz = m + e / 2;
      let nearBay = !1;
      for (let k = 0; k < bays.length; k++) {
        if (Math.hypot(cx - bays[k].bx, cz - bays[k].by) < 13.5) {
          nearBay = !0;
          break;
        }
      }
      if (!nearBay && !(n.riverDist(cx, cz) < e * 0.75 + 0.6)) h(x, m, e);
      else for (let g = 0; g < a; g++) for (let y = 0; y < a; y++) h(x + (y * e) / a, m + (g * e) / a, e / a);
    }
  const u = new Bn();
  return (
    u.setAttribute("position", new Ae(o, 3)),
    u.setIndex(r),
    u.computeVertexNormals(),
    u.computeBoundingSphere(),
    u.computeBoundingBox(),
    u
  );
}

function $F(n, t) {
  const e = [];
  for (const s of Object.values(n.lanes)) {
    let i = null;
    for (let a = 1; a < s.length && !i; a++) {
      const o = s[a - 1],
        r = s[a],
        l = Math.hypot(r.x - o.x, r.y - o.y);
      let c = yo(o, t.area);
      for (let f = 0.25; f <= l; f += 0.25) {
        const d = { x: o.x + ((r.x - o.x) * f) / l, y: o.y + ((r.y - o.y) * f) / l },
          h = yo(d, t.area);
        if (h !== c) {
          i = d;
          break;
        }
        c = h;
      }
    }
    i && e.push(i);
  }
  return e;
}

function S8(n) {
  const t = n.riverLine,
    e = t[0],
    s = t[t.length - 1];
  return new Ee(s.x - e.x, s.y - e.y).normalize();
}

const W_ = (n) => n.waterDetail;

function* T8(n) {
  const t = Math.min(8, n),
    e = Math.hypot(as.x, as.z) || 1,
    s = DF(1024);
  yield;
  const i = zF(512, as.x / e, as.z / e);
  yield;
  const a = FF(as, 512, t);
  yield;
  const o = UF(256);
  for (const r of [s, i]) r.anisotropy = t;
  return { grass: s, dirt: i, stone: a, caust: o };
}

function GF(n, t, e, s, i, a) {
  let o = a;
  if (!o) {
    const v = T8(i);
    for (;;) {
      const _ = v.next();
      if (_.done) {
        o = _.value;
        break;
      }
    }
  }
  const { grass: r, dirt: l, stone: c, caust: f } = o,
    d = Yt.env,
    h = n.map,
    u = (v, _ = 1) => new Ut(v).multiplyScalar(_),
    m = h.bases.map((v) => new Ee(v.core.x, v.core.y)),
    x = [];
  for (const v of h.bases) {
    const _ = [...$F(h, v), v.fountain];
    for (let k = 0; k < 4; k++) {
      const M = _[k] ?? v.fountain;
      x.push(new Ee(M.x - v.core.x, M.y - v.core.y).normalize());
    }
  }
  const p = [],
    staticCamps = h.camps.filter((c) => c.monsterType !== "gold_clam");
  for (let v = 0; v < f3; v++) {
    const _ = staticCamps[v];
    p.push(_ ? new dt(_.pos.x, _.pos.y, Cx[_.monsterType] ?? 3) : new dt(9999, 9999, 0));
  }
  const g = new An({
      uniforms: Ff({
        tSplatA: { value: t.a },
        tSplatB: { value: t.b },
        tNoise: { value: e },
        tGrass: { value: r },
        tStone: { value: c.data },
        tStoneN: { value: c.normal },
        tDirt: { value: l },
        tCaust: { value: f },
        uTime: fs.uTime,
        uSplatScale: { value: 1 / (mn * 2) },
        uWaterLevel: { value: Fn },
        uFlow: { value: S8(n) },
        uLaneGain: { value: 1.04 },
        uLaneHalf: { value: h.laneWidth / 2 },
        cGrass: { value: u(d.grass) },
        cGrassWarm: { value: u(d.grassWarm) },
        cGrassCool: { value: u(d.grassCool) },
        cGrassDark: { value: u(d.grassDark) },
        cLane: { value: u(d.lane) },
        cLaneAlt: { value: u(d.laneAlt) },
        cLaneEarth: { value: u(d.laneDark) },
        cGrout: { value: u(d.laneGrout) },
        cMoss: { value: u(d.moss) },
        cDirt: { value: u(d.dirt) },
        cHumus: { value: u(d.dirtDark) },
        cSand: { value: u(d.sand) },
        cGravel: { value: u(8284760) },
        cScatter: { value: u(d.water).lerp(u(3909816), 0.35) },
        cCaustic: { value: u(d.caustic) },
        cSkyRefl: { value: u(15129288) },
        cStar: { value: u(16766320) },
        cLeaf: { value: [u(13866044), u(10261306), u(11883068)] },
        cPetal: { value: [u(d.petalPink), u(d.petalWhite)] },
        cBaseStone: { value: globalThis.__sfFlipTeams ? [u(Yt.red.plaza), u(Yt.blue.plaza)] : [u(Yt.blue.plaza), u(Yt.red.plaza)] },
        cBaseTrim: { value: globalThis.__sfFlipTeams ? [u(Yt.red.trim), u(Yt.blue.trim)] : [u(Yt.blue.trim), u(Yt.red.trim)] },
        cBaseGlow: { value: globalThis.__sfFlipTeams ? [u(Yt.red.glow), u(Yt.blue.glow)] : [u(Yt.blue.glow), u(Yt.red.glow)] },
        uBaseCore: { value: m },
        uBaseAxis: { value: x },
        uCamps: { value: p },
      }),
      defines: { DETAIL: s.groundDetail, WATER: W_(s) },
      vertexShader: OF,
      fragmentShader: BF,
      lights: !0,
      fog: !0,
    }),
    y = new Sn(HF(n), g);
  return (
    (y.name = "ground"),
    (y.receiveShadow = !0),
    (y.castShadow = !1),
    (y.frustumCulled = !1),
    {
      mesh: y,
      material: g,
      grassTexture: r,
      setQuality(v) {
        const _ = W_(v);
        (g.defines.DETAIL !== v.groundDetail || g.defines.WATER !== _) &&
          ((g.defines.DETAIL = v.groundDetail), (g.defines.WATER = _), (g.needsUpdate = !0));
      },
    }
  );
}

const VF = `
uniform float uTime;
uniform float uScale;
attribute vec4 aSeed;
attribute vec3 aColor;
attribute vec3 aMotion;
varying vec3 vColor;
varying float vAlpha;
void main() {
  // aSeed: 相位, 速度, 尺寸, 模式；aMotion: 水平幅度, 垂直范围, 闪烁频率
  float ph = aSeed.x * 6.2831853;
  float t = uTime * aSeed.y;
  vec3 p = position;
  float fade = 1.0;
  if (aSeed.w > 0.5) {
    float k = fract(t * 0.12 + aSeed.x);
    p.y += k * aMotion.y;
    p.x += sin(t * 0.7 + ph) * aMotion.x * (0.3 + k);
    p.z += cos(t * 0.6 + ph * 1.7) * aMotion.x * (0.3 + k);
    fade = smoothstep(0.0, 0.15, k) * (1.0 - smoothstep(0.6, 1.0, k));
  } else {
    p.x += sin(t * 0.31 + ph) * aMotion.x + sin(t * 0.83 + ph * 2.3) * aMotion.x * 0.4;
    p.z += cos(t * 0.27 + ph * 1.3) * aMotion.x + cos(t * 0.71 + ph * 0.7) * aMotion.x * 0.4;
    p.y += sin(t * 0.43 + ph * 2.1) * aMotion.y;
  }
  float tw = 0.55 + 0.45 * sin(uTime * aMotion.z + ph * 3.0);
  vAlpha = fade * tw;
  vColor = aColor;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSeed.z * uScale / max(1.0, -mv.z);
}
`,
  WF = `
#include <common>
#include <fog_pars_fragment>
${zf}
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r = length(d) * 2.0;
  if (r > 1.0) discard;
  // 亮核 + 柔和光晕
  float a = (1.0 - r);
  a = a * a * 0.6 + smoothstep(0.35, 0.0, r) * 0.9;
  gl_FragColor = vec4(kitAdditive(vColor * a * vAlpha * 1.6), 1.0);
  ${aa}
}
`;

function jF(n, t) {
  const e = new ke(2718),
    s = [];
  for (const u of n)
    for (let m = 0; m < u.count; m++) {
      const x = e.range(0, Math.PI * 2),
        p = Math.sqrt(e.next()) * u.radius,
        g = (u.size ?? 1) * e.range(0.7, 1.3);
      s.push({
        p: [u.x + Math.cos(x) * p, u.y + (u.mode === 0 ? e.range(0, u.range) : 0), u.z + Math.sin(x) * p],
        seed: [e.next(), e.range(0.7, 1.3), g, u.mode],
        color: [
          u.color[0] * e.range(0.8, 1.2),
          u.color[1] * e.range(0.8, 1.2),
          u.color[2] * e.range(0.8, 1.2),
        ],
        motion:
          u.mode === 1
            ? [e.range(0.1, 0.35), u.range * e.range(0.7, 1.2), e.range(1.5, 4)]
            : [e.range(0.25, 0.7), e.range(0.12, 0.35), e.range(1.2, 3.5)],
      });
    }
  for (let u = s.length - 1; u > 0; u--) {
    const m = e.int(u + 1),
      x = s[u];
    ((s[u] = s[m]), (s[m] = x));
  }
  const i = s.length,
    a = new Float32Array(i * 3),
    o = new Float32Array(i * 4),
    r = new Float32Array(i * 3),
    l = new Float32Array(i * 3);
  s.forEach((u, m) => {
    (a.set(u.p, m * 3), o.set(u.seed, m * 4), r.set(u.color, m * 3), l.set(u.motion, m * 3));
  });
  const c = new Bn();
  (c.setAttribute("position", new On(a, 3)),
    c.setAttribute("aSeed", new On(o, 4)),
    c.setAttribute("aColor", new On(r, 3)),
    c.setAttribute("aMotion", new On(l, 3)));
  const f = new An({
      uniforms: { uTime: fs.uTime, uScale: { value: 300 } },
      vertexShader: VF,
      fragmentShader: WF,
      transparent: !0,
      depthWrite: !1,
      blending: h5,
    }),
    d = new K7(c, f);
  ((d.name = "motes"), (d.frustumCulled = !1), (d.renderOrder = 6));
  const h = (u) => c.setDrawRange(0, Math.floor(i * Math.min(1, u.motes)));
  return (
    h(t),
    {
      points: d,
      setQuality: h,
      resize(u, m) {
        f.uniforms.uScale.value = ((u * 0.5) / Math.tan((m * Math.PI) / 360)) * 0.16;
      },
    }
  );
}

const bf = Math.PI * 2,
  qF = Yt.env,
  xs = yt(12495240),
  Oo = yt(7890774),
  ef = yt(14009512),
  x3 = yt(qF.amber),
  _f = yt(14855480),
  Wc = new Ke();

function j_(n, t, e, s, i, a, o, r, l, c = 0) {
  (Wc.makeTranslation(t, e - a / 2 + 0.04, s), yf(n, Wc, i, o, a, 0, r, l, c));
}

function XF() {
  // 歪脖铁钩烤油灯柱：粗石压脚 + 弯曲生锈铁灯杆 + 吊挂铁笼烤油火球
  const n = new Be(),
    iron0 = yt(2630694),
    iron1 = yt(5194822),
    tusk = yt(16116434);
  Ts(n, 0, 0.06, 0, 0.36, 0.22, 0.34, { detail: 0, bump: 0.22, seed: 41, bottom: Oo, top: xs, flat: !0 });
  gn(
    n,
    [
      [0, -0.05, 0, 0.1],
      [-0.04, 0.62, 0, 0.08],
      [0.02, 1.24, 0, 0.065],
      [0.24, 1.56, 0, 0.052],
      [0.44, 1.48, 0, 0.036],
    ],
    { sides: 6, c0: iron0, c1: iron1, cap: !0 },
  );
  // 弯杆顶的一根翘起小獠牙饰件
  gn(
    n,
    [
      [0.2, 1.54, 0, 0.04],
      [0.26, 1.76, 0, 0.014],
    ],
    { sides: 5, c0: Ht(tusk, 0.8), c1: tusk, cap: !0 },
  );
  // 铁链垂吊的铁笼油灯
  gn(
    n,
    [
      [0.42, 1.46, 0, 0.018],
      [0.42, 1.24, 0, 0.018],
    ],
    { sides: 4, c0: iron0, c1: iron1 },
  );
  for (let t = 0; t < 4; t++) {
    const e = (t / 4) * bf + Math.PI / 4,
      s = 0.42 + Math.cos(e) * 0.15,
      i = Math.sin(e) * 0.15;
    gn(
      n,
      [
        [s, 0.9, i, 0.022],
        [s, 1.22, i, 0.022],
      ],
      { sides: 4, c0: iron0, c1: iron1 },
    );
  }
  gn(
    n,
    [
      [0.42, 0.86, 0, 0.18],
      [0.42, 0.92, 0, 0.2],
    ],
    { sides: 7, c0: iron0, c1: iron1, cap: !0 },
  );
  gn(
    n,
    [
      [0.42, 1.22, 0, 0.23],
      [0.42, 1.32, 0, 0.08],
    ],
    { sides: 7, c0: iron0, c1: iron1, cap: !0 },
  );
  Ts(n, 0.42, 1.05, 0, 0.11, 0.13, 0.11, {
    detail: 1,
    bump: 0.1,
    seed: 7,
    bottom: [1, 0.46, 0.1],
    top: [1, 0.9, 0.46],
    glow: 1,
  });
  return n.build();
}

function E8(n, t, e, s, i, a, o, r) {
  // 粗犷发光猪鼻双獠牙图腾刻纹（取代规整星轨与八芒星）
  const l = [1, 0.72, 0.28],
    c = (d, h) => {
      for (let u = 0; u < d.length - 1; u++) {
        const [m, x] = d[u],
          [p, g] = d[u + 1],
          y = p - m,
          v = g - x,
          _ = Math.hypot(y, v) || 1,
          k = (-v / _) * h,
          M = (y / _) * h,
          b = [
            t(m - k, x - M, 0.014),
            t(m + k, x + M, 0.014),
            t(p + k, g + M, 0.014),
            t(p - k, g - M, 0.014),
          ].map((w) => n.vertex(w[0], w[1], w[2], l, e, s, i, 0, o, 0, 1));
        (n.quad(b[0], b[1], b[2], b[3]), n.quad(b[3], b[2], b[1], b[0]));
      }
    };
  // 扁圆猪鼻轮廓
  const snout = [];
  for (let d = 0; d <= 12; d++) {
    const h = (d / 12) * bf;
    snout.push([Math.cos(h) * a * 0.46, Math.sin(h) * a * 0.32]);
  }
  c(snout, a * 0.032);
  // 两个发光鼻孔椭圆
  for (const sgn of [-1, 1]) {
    const hole = [];
    for (let d = 0; d <= 8; d++) {
      const h = (d / 8) * bf;
      hole.push([sgn * a * 0.17 + Math.cos(h) * a * 0.08, Math.sin(h) * a * 0.13]);
    }
    c(hole, a * 0.026);
    // 两侧上翘大獠牙弧线
    const tusk = [];
    for (let d = 0; d <= 5; d++) {
      const u = d / 5;
      tusk.push([sgn * a * (0.48 + u * 0.34 - u * u * 0.14), a * (-0.28 + u * 0.68)]);
    }
    c(tusk, a * 0.03);
  }
}

function q_(n) {
  const t = new ke(n),
    e = new Be(),
    s = 1.16,
    i = 0.24,
    a = t.range(1.4, 1.72),
    o = t.range(0.24, 0.5) * (t.chance(0.5) ? 1 : -1),
    r = (g, y, v) => [g, y, v],
    l = -0.15,
    c = s / 2,
    f = c * 0.86,
    d = i / 2,
    h = a - Math.max(0, o),
    u = a + Math.min(0, o),
    m = [
      r(-d, l, -c),
      r(d, l, -c),
      r(d, l, c),
      r(-d, l, c),
      r(-d * 0.85, h, -f),
      r(d * 0.85, h, -f),
      r(d * 0.85, u, f),
      r(-d * 0.85, u, f),
    ],
    x = (g, y, v, _, k, M) => {
      const S = m[g],
        b = m[y],
        w = m[v],
        T = b[0] - S[0],
        E = b[1] - S[1],
        A = b[2] - S[2],
        C = w[0] - S[0],
        R = w[1] - S[1],
        I = w[2] - S[2];
      let P = E * I - A * R,
        F = A * C - T * I,
        L = T * R - E * C;
      const B = Math.hypot(P, F, L) || 1;
      ((P /= B), (F /= B), (L /= B));
      const G = [g, y, v, _].map((q, et) =>
        e.vertex(m[q][0], m[q][1], m[q][2], et < 2 ? k : M, P, F, L, 0, 0, 0, et < 2 ? 0.75 : 1),
      );
      e.quad(G[0], G[1], G[2], G[3]);
    },
    p = Pt(Oo, xs, 0.35);
  return (
    x(1, 2, 6, 5, p, xs),
    x(3, 0, 4, 7, p, Ht(xs, 0.9)),
    x(0, 1, 5, 4, p, xs),
    x(2, 3, 7, 6, p, xs),
    x(4, 5, 6, 7, ef, ef),
    E8(e, (g, y, v) => [d * 0.93 + v, 0.22 + (a - 0.35) * 0.5 + y, g], 1, 0, 0, 0.44, 0.55, n),
    Ts(e, 0, 0.04, 0.1, 0.38, 0.18, 0.66, { detail: 0, bump: 0.22, seed: n, bottom: Oo, top: xs, flat: !0 }),
    e.build()
  );
}

function X_(n) {
  const t = new ke(n),
    e = new Be(),
    s = t.range(1.15, 1.55);
  return (
    Wc.makeRotationZ(t.range(0.03, 0.09)).setPosition(0, 0.02, 0),
    yf(e, Wc, s, 0.98, 0.18, 0.03, xs, Pt(Oo, xs, 0.4)),
    E8(e, (i, a, o) => [i, 0.205 + o + i * 0.05, a], 0, 1, 0, 0.38, 0.45, n),
    Wc.makeRotationY(t.range(0.3, 0.9)).setPosition(s * 0.5 + 0.32, 0, t.range(-0.2, 0.2)),
    yf(e, Wc, 0.44, 0.52, 0.14, 0.03, Ht(xs, 0.94), Oo),
    e.build()
  );
}

function YF() {
  // 残破野猪战旗：歪扭木杆 + 顶部交叉双獠牙装饰 + 燕尾撕裂战旗布
  const n = new Be(),
    t = yt(5390382),
    tusk = yt(16116434);
  gn(
    n,
    [
      [0, -0.1, 0, 0.068],
      [0.03, 1.2, 0, 0.056],
      [-0.02, 2.65, 0, 0.042],
    ],
    { sides: 5, c0: Ht(t, 0.7), c1: t, cap: !0 },
  );
  // 杆顶双弯曲獠牙冠
  for (const sgn of [-1, 1]) {
    gn(
      n,
      [
        [-0.02, 2.55, 0, 0.038],
        [-0.02 + sgn * 0.16, 2.68, 0, 0.026],
        [-0.02 + sgn * 0.2, 2.86, 0, 0.008],
      ],
      { sides: 4, c0: Ht(tusk, 0.8), c1: tusk, cap: !0 },
    );
  }
  const e = 3,
    s = 2.5,
    i = 0.82,
    a = 1.18;
  let o = null;
  for (let r = 0; r <= e; r++) {
    const l = r / e,
      c = (i / 2) * (1 - l * 0.65),
      f = 0.04 + l * a,
      d = 0.84 + 0.16 * (1 - l),
      h = n.vertex(0, s - i / 2 + c, f, [d, d, d], 1, 0.1, 0, l * l * 1.15, 0, 1, 1),
      u = n.vertex(0, s - i / 2 - c * (r === e ? 0.45 : 1), f, [d * 0.88, d * 0.88, d * 0.88], 1, 0.1, 0, l * l * 1.15, 0, 1, 1);
    (o && (n.quad(o[0], o[1], u, h), n.quad(h, u, o[1], o[0])), (o = [h, u]));
  }
  return n.build();
}

function Y_(n) {
  // 半埋进河岸泥巴里的歪斜铁箍泔水木桶 / 猪圈拴绳木桩
  const t = new ke(n),
    e = new Be(),
    wood0 = yt(5390382),
    wood1 = yt(8674380),
    iron = yt(2630694),
    s = t.range(0.46, 0.58);
  gn(
    e,
    [
      [0, -0.1, 0, 0.22],
      [0.01, s * 0.38, 0, 0.26],
      [0.02, s * 0.72, 0, 0.25],
      [0.03, s, 0, 0.21],
    ],
    { sides: 7, c0: wood0, c1: wood1, cap: !0 },
  );
  // 两道黑铁桶箍
  for (const h of [s * 0.32, s * 0.76]) {
    gn(
      e,
      [
        [0.01, h - 0.03, 0, 0.275],
        [0.01, h + 0.03, 0, 0.275],
      ],
      { sides: 7, c0: iron, c1: Ht(iron, 1.35) },
    );
  }
  // 桶顶冒出一点发亮的绿泥/发酵汁液
  Ts(e, 0.03, s + 0.01, 0, 0.16, 0.04, 0.16, {
    detail: 0,
    seed: n,
    bottom: yt(6916676),
    top: yt(10539332),
  });
  return e.build();
}
export { SF, TF, vf, PF, S8, T8, GF, jF, bf, xs, Oo, ef, x3, _f, j_, XF, q_, X_, YF, Y_ };
