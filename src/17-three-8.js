// 17-three-8.js — three｜31 个顶层语句｜66KB
// 对应 game.pretty.js 第 31758–33801 行
// 关键内容：
//   Ea                    角星的有符号距离(Inigo Quilez)：m ∈
//   qe                    非均匀缩放下的法线：按各轴缩放平方修正
//   OI                    position
//   BI                    attribute.
//   Ll                    position
//   jI                    position
//
// 由 tools/split.mjs 自动生成；手改后若重新生成会被覆盖。
import { Pi, fi, ph } from './04-audio-2.js';
import { Ri, dt } from './05-three.js';
import { Ke, Ut, sa } from './06-three-2.js';
import { Ae, An, Bn, Ji, No, On, Qs, Sn, kM } from './07-three-3.js';
import { Cf, ix, mm, rx, sx, uf, xm } from './08-three-4.js';
import { Yt, ke, nn } from './14-three-7.js';
import { Qc, Vl, zf } from './15-render-4.js';
import { Bh, gx } from './16-render-5.js';

const Ea = 192,
  mr = 20,
  zI = 1e9,
  Xt = {
    ring: 0,
    glow: 1,
    cone: 2,
    spadeCrater: 3,
    rune: 4,
    telegraph: 5,
    rect: 6,
    range: 7,
    lock: 8,
    swirl: 9,
    scorch: 10,
    star: 11,
    streak: 12,
    pointer: 13,
    zone: 14,
    sigil: 15,
    coneWarn: 16,
    ink: 17,
    scroll: 18,
    rings: 19,
    shieldMark: 20,
    moon: 21,
    hoofStamp: 22,
    cloudHalo: 23,
    magField: 24,
    dungSplat: 25,
    acidBubble: 26,
    furyBurst: 27,
    coilArc: 28,
    burrowMound: 29,
    herbArray: 30,
    marqueeBox: 31,
    kangarooMark: 32,
  },
  bb = { potato: 0.3, eco: 0.45, low: 0.6, medium: 0.9, high: 1 },
  NI = `
uniform float uNow;
uniform float uXray;
uniform float uHasMidBridge;
attribute vec4 aA;
attribute vec4 aB;
attribute vec4 aT;
attribute vec4 aC0;
attribute vec4 aC1;
varying vec2 vP;
varying vec4 vT;
varying vec4 vC0;
varying vec4 vC1;
varying vec4 vW;
varying vec2 vS;
void main() {
  float age = uNow - aT.x;
  float persist = step(1e8, aT.y);
  float t = persist > 0.5 ? 0.0 : age / aT.y;
  if (age < 0.0 || t >= 1.0 || aA.w <= 0.0 || aC0.a <= 0.0 || (uXray > 0.5 && aB.w < 0.5)) {
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
    return;
  }
  vec2 q = position.xz;
  float c = cos(aB.x);
  float s = sin(aB.x);
  // 英雄联盟风格三层范围圈在 UV 中把主环定在 R = 0.88，顶点外扩 1/0.88 保证主环严格落在真实技能半径 aA.w 上，同时给 0.88~1.0 预留外光晕空间
  float tp = aB.z;
  float pad = (tp < 0.5 || (tp > 3.5 && tp < 5.5) || (tp > 6.5 && tp < 8.5) || (tp > 13.5 && tp < 15.5) || (tp > 18.5 && tp < 19.5)) ? 1.1363636 : 1.0;
  vec2 l = vec2(q.x, q.y * aB.y) * aA.w * pad;
  vec2 wxz = vec2(aA.x + l.x * c - l.y * s, aA.z + l.x * s + l.y * c);
  float surfY = 0.0;
  if (uHasMidBridge > 0.5) {
    float al = abs((wxz.x - wxz.y) * 0.70710678);
    float ac = abs((wxz.x + wxz.y) * 0.70710678);
    if (al < 9.6 && ac < 5.7) {
      float u = min(1.0, al / 8.8);
      float arch = 0.56 * pow(max(0.0, 1.0 - u * u), 1.15);
      float lift = al < 8.4 ? 0.014 : max(0.0, 0.014 * (1.0 - (al - 8.4) / 1.2));
      float halfW = al <= 6.5 ? 4.28 : mix(4.28, 5.12, clamp((al - 6.5) / 2.95, 0.0, 1.0));
      float w = (1.0 - smoothstep(halfW, halfW + 0.45, ac)) * (1.0 - smoothstep(9.0, 9.55, al));
      surfY = (arch + lift) * w;
    }
  }
  vec3 wp = vec3(wxz.x, aA.y + surfY, wxz.y);
  vP = q;
  vT = vec4(t, aB.z, aT.z, aT.w);
  vC0 = aC0;
  vC1 = aC1;
  vW = vec4(wp.xz, aA.w, aA.w * aB.y);
  vS = vec2(fract(aT.x * 17.31 + aA.x * 0.371 + aA.z * 0.113), persist);
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}
`,
  FI = `
uniform float uNow;
uniform float uAlpha;
uniform float uFill;
uniform float uXray;
varying vec2 vP;
varying vec4 vT;
varying vec4 vC0;
varying vec4 vC1;
varying vec4 vW;
varying vec2 vS;
${Vl}
${zf}
const float TAU = 6.2831853;
const float PI = 3.14159265;

float band(float x, float w, float aa) {
  return 1.0 - smoothstep(w - aa, w + aa, abs(x));
}
vec2 rot2(vec2 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec2(p.x * c - p.y * s, p.x * s + p.y * c);
}
// n 角星的有符号距离(Inigo Quilez)：m ∈ [2, n]，越小角越尖
float sdStar(vec2 p, float r, float n, float m) {
  float an = PI / n;
  float en = PI / m;
  vec2 acs = vec2(cos(an), sin(an));
  vec2 ecs = vec2(cos(en), sin(en));
  float bn = mod(atan(p.x, p.y), 2.0 * an) - an;
  p = length(p) * vec2(cos(bn), abs(sin(bn)));
  p -= r * acs;
  p += ecs * clamp(-dot(p, ecs), 0.0, r * acs.y / ecs.y);
  return length(p) * sign(p.x);
}
// 一圈符文：圆环切成 n 格，每格用哈希画几道短划
float runes(float r, float a, float r0, float w, float n, float seed) {
  float fr = (r - r0) / w;
  if (abs(fr) > 1.0) return 0.0;
  float cell = floor(a / TAU * n);
  float fa = fract(a / TAU * n) - 0.5;
  float h = hash12(vec2(cell, seed));
  float h2 = hash12(vec2(cell + 31.0, seed));
  float g = (1.0 - smoothstep(0.07, 0.13, abs(fa - (h - 0.5) * 0.4))) * step(abs(fr), 0.8);
  g = max(g, (1.0 - smoothstep(0.1, 0.2, abs(fr - (h2 - 0.5) * 1.2))) * step(abs(fa), 0.3) * step(0.35, h));
  g = max(g, (1.0 - smoothstep(0.1, 0.2, abs(fr + (h - 0.5)))) * step(abs(fa + 0.1), 0.22) * step(0.5, h2));
  return g * step(abs(fa), 0.4);
}
float sdBox2(vec2 p, vec2 b) {
  vec2 d = abs(p) - b;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}
float sdSeg2(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
  return length(pa - ba * h);
}

// 三层范围圈着色器（R = 0.88，预留 0.88~1.0 外光晕空间；预乘 Alpha 输出）
vec4 evalLolRing(float d, float R, float coreW, float fillK, float glowK, float coreK, vec3 glowCol, vec3 coreCol, float aMul) {
  float dist = abs(d - R);
  float aa = max(fwidth(d), 0.0012);
  // 1) 极细高明度核心线
  float coreLine = 1.0 - smoothstep(coreW, coreW + aa * 1.6, dist);
  // 2) 不对称指数光晕 + Quad 边缘软归零
  float sharpness = (d > R) ? 27.0 : 13.0;
  float edgeFade = 1.0 - smoothstep(0.90, 1.0, d);
  float glow = exp(-dist * sharpness) * edgeFade;
  // 3) 高次方向内渐隐填充
  float inside = 1.0 - smoothstep(R - aa, R + aa, d);
  float innerFill = pow(clamp(d / max(R, 0.01), 0.0, 1.0), 4.4) * inside;

  float fillAlpha = clamp(innerFill * fillK, 0.0, 1.0) * aMul;
  float glowAlpha = clamp(glow * glowK, 0.0, 1.0) * aMul;
  float coreAlpha = clamp(coreLine * coreK, 0.0, 1.0) * aMul;

  vec3 col = glowCol * (fillAlpha + glowAlpha * (1.0 - coreAlpha)) + coreCol * coreAlpha;
  float alpha = clamp(fillAlpha + glowAlpha + coreAlpha, 0.0, 1.0);
  return vec4(col, alpha);
}

void main() {
  float t = vT.x;
  float type = vT.y;
  float p0 = vT.z;
  float p1 = vT.w;
  float persist = vS.y;
  float seed = vS.x;
  vec2 p = vP;
  vec2 wp = vW.xy;
  float r = length(p);
  float ang = atan(p.y, p.x);
  float aa = max(fwidth(r), 0.0012);
  float now = uNow;
  // 按输入原色保留独立色相与适度荧光提亮（红/蓝/青/紫/金各自鲜明，不再全部洗成同一种橙黄）
  float cMax = max(vC0.r, max(vC0.g, vC0.b));
  vec3 lolHue = cMax > 1.0 ? vC0.rgb / cMax : vC0.rgb;
  float hdrBoost = cMax > 1.0 ? min(cMax, 1.48) : 1.0;
  vec3 lolGlowCol = lolHue * hdrBoost;
  vec3 lolCoreCol = mix(lolHue, vec3(1.0), 0.62) * min(hdrBoost, 1.32);
  float lolCoreW = clamp(0.009 * (3.8 / max(vW.z, 2.6)), 0.0045, 0.011);
  float lolBaseA = clamp(vC0.a * uAlpha, 0.0, 1.0);
  bool useLol = false;
  vec4 lolOut = vec4(0.0);

  // 四个输出量（用于其余非范围圈地表贴花）
  float fil = 0.0;
  float e = 0.0;
  float hot = 0.0;
  float cov = 0.0;
  float disc = 1.0 - smoothstep(1.0 - aa * 2.0, 1.0, r);

  if (type < 0.5) {
    // ── 冲击扩散细环（利落纤细扩散波，尾晕较柔） ──
    float k = 1.0 - (1.0 - t) * (1.0 - t) * (1.0 - t);
    float rr = mix(p0, p1, k) * 0.88;
    float fade = smoothstep(0.0, 0.07, t) * (1.0 - smoothstep(0.26, 1.0, t));
    lolOut = evalLolRing(r, rr, lolCoreW * 0.85, 0.14 * uFill, 0.52, 0.92, lolGlowCol, lolCoreCol, lolBaseA * fade);
    useLol = true;
  } else if (type < 1.5) {
    // ── 柔光斑 ──
    float g = pow(max(0.0, 1.0 - r), max(p0, 0.5));
    float f = persist > 0.5 ? 1.0 : smoothstep(0.0, 0.08, t) * (1.0 - t) * (1.0 - t);
    fil = g * f * 0.5;
    cov = g * f;
  } else if (type < 2.5) {
    // ── 扇形 ──
    float da = (abs(ang) - p0) * max(r, 0.05);
    float inside = (1.0 - smoothstep(-aa, aa, da)) * disc;
    if (p1 < 0.5) {
      // 刀气从顶点扫向外缘，随后由噪声从内向外烧尽
      float front = min(1.0, t * 3.4);
      float swept = 1.0 - smoothstep(front - 0.03, front + 0.02, r);
      float lead = band(r - front + 0.03, 0.05, 0.03) * (1.0 - smoothstep(0.3, 0.45, t));
      float n = fbm(wp * 1.25 + vec2(seed * 7.0, -now * 0.5));
      float burn = smoothstep(t * 1.3 - 0.2, t * 1.3 + 0.25, n * 0.8 + r * 0.45);
      float fill = (0.3 + 0.7 * r * r) * swept * burn * (1.0 - p1 * 2.0);
      float edge = max(band(da + 0.012, 0.014, aa), band(r - 0.975, 0.02, aa)) * swept;
      float fade = 1.0 - smoothstep(0.6, 1.0, t);
      fil = fill * 0.5 * inside * fade;
      e = (lead * 1.4 + edge * 1.3 * (0.35 + 0.65 * burn) + fill * 0.25) * inside * fade;
      hot = (lead * 0.6 + edge * 0.25 * burn) * inside * fade;
      cov = (edge * 0.7 + swept * 0.35) * inside * fade;
    } else {
      // 扇形瞄准预览：极细高亮边界线 + 向外微渐显填充（无粗塑料边、无暗泥底衬）
      float sideDist = abs(da);
      float arcDist = abs(r - 0.96);
      float edgeDist = min(sideDist, arcDist);
      float coreLine = (1.0 - smoothstep(0.008, 0.008 + aa * 1.6, edgeDist)) * inside;
      float glow = exp(-edgeDist * 18.0) * inside * (1.0 - smoothstep(0.96, 1.0, r));
      float innerFill = pow(clamp(r / 0.96, 0.0, 1.0), 2.6) * inside;
      float apex = smoothstep(0.03, 0.14, r);
      float fA = clamp(innerFill * 0.18 * uFill, 0.0, 1.0) * lolBaseA * apex * (uXray > 0.5 ? 0.0 : 1.0);
      float gA = clamp(glow * 0.42, 0.0, 1.0) * lolBaseA * apex * (uXray > 0.5 ? 0.4 : 1.0);
      float cA = clamp(coreLine * 0.92, 0.0, 1.0) * lolBaseA * apex * (uXray > 0.5 ? 0.55 : 1.0);
      lolOut = vec4(lolGlowCol * (fA + gA * (1.0 - cA)) + lolCoreCol * cA, clamp(fA + gA + cA, 0.0, 1.0));
      useLol = true;
    }
  } else if (type < 3.5) {
    // ── 巨锹神专属 · 锹铲阶梯土坑：青铜宽铲挖出的月牙铲槽 + 三层同心夯土阶台 + 鎏金铲刃弧光 ──
    float pop = 1.0 - pow(1.0 - min(1.0, t * 7.5), 3.0);
    float sc = persist > 0.5 ? 1.0 : mix(0.68, 1.0, pop);
    vec2 q = p / sc;
    float rq = length(q);
    float aq = atan(q.y, q.x);
    float wob = (vnoise(vec2(aq * 2.5 + seed * 9.0, rq * 3.0)) - 0.5) * 0.05;
    float rW = rq + wob;
    // 阶梯状下凹夯土坑壁（外沿隆起土唇 + 中层平台 + 深凹坑心）
    float outerLip = band(rW - 0.88, 0.055, aa * 1.4);
    float midStep = band(rW - 0.62, 0.022, aa) * 0.78;
    float innerPit = 1.0 - smoothstep(0.32, 0.44, rW);
    // 前侧宽铲月牙刃印（沿 +X 弧面压出的厚重青铜铲边）
    float frontArc = smoothstep(-0.35, 0.45, cos(aq));
    float bladeRim = band(rq - 0.78, 0.036, aa) * frontArc;
    float bladeBevel = band(rq - 0.71, 0.016, aa) * smoothstep(0.05, 0.65, cos(aq));
    // 6 处青铜铆钉刻痕点缀外台
    float tickA = abs(fract((aq + PI) / TAU * 6.0) - 0.5);
    float bronzeTicks = (1.0 - smoothstep(0.035, 0.06, tickA)) * band(rq - 0.88, 0.065, aa) * 0.85;
    float inside = 1.0 - smoothstep(0.94, 0.99, rW);
    float heat = persist > 0.5 ? 0.15 : 1.0 - smoothstep(0.0, 0.28, t);
    float fade = persist > 0.5 ? 1.0 : 1.0 - smoothstep(0.58, 1.0, t);
    float ln = bladeRim * 1.15 + bladeBevel * 0.75 + midStep * 0.65 + bronzeTicks * 0.8 + outerLip * 0.45;
    fil = (bladeRim * 0.42 + innerPit * 0.14 + outerLip * 0.22) * inside * fade;
    e = ln * (0.68 + p1 + heat * 0.85) * inside * fade;
    hot = (bladeRim * 0.75 + bronzeTicks * 0.35) * heat * inside * fade;
    cov = (innerPit * 0.55 + outerLip * 0.62 + midStep * 0.45 + inside * 0.22) * fade;
  } else if (type < 4.5) {
    // ── 仪式双轨细光环：外主环 + 内细轨 + 柔和流转双弧光 ──
    float appear = persist > 0.5 ? 1.0 : smoothstep(0.0, 0.1, t) * (1.0 - smoothstep(0.62, 1.0, t));
    float grow = 1.0 - min(1.0, t * 4.5);
    float sc = persist > 0.5 ? 1.0 : 1.0 - 0.18 * grow * grow;
    float dScaled = r / max(sc, 0.1);
    float sheen = 0.80 + 0.20 * cos(ang * 2.0 - now * 2.1);
    vec4 outer = evalLolRing(dScaled, 0.88, lolCoreW, 0.16 * uFill, 0.52 * sheen, 0.92, lolGlowCol, lolCoreCol, lolBaseA * appear);
    vec4 inner = evalLolRing(dScaled, 0.74, lolCoreW * 0.65, 0.0, 0.24 * sheen, 0.46, lolGlowCol, lolCoreCol, lolBaseA * appear);
    float aSum = clamp(outer.a + inner.a * (1.0 - outer.a), 0.0, 1.0);
    lolOut = vec4(outer.rgb + inner.rgb * (1.0 - outer.a), aSum);
    useLol = true;
  } else if (type < 5.5) {
    // ── 预警圈：三层细腻外环 + 柔和由内向外推进填充（无粗塑料边、无暗晕泥斑） ──
    float R = 0.88;
    float prog = clamp(p0, 0.0, 1.0);
    float urgent = smoothstep(0.7, 1.0, prog);
    float pulse = 1.0 + 0.12 * urgent * sin(now * 14.0);
    float xFill = uXray > 0.5 ? 0.0 : uFill;
    vec4 base = evalLolRing(r, R, lolCoreW, 0.14 * xFill, 0.54 * pulse, 0.94, lolGlowCol, lolCoreCol, lolBaseA * (uXray > 0.5 ? 0.55 : 1.0));
    float progR = R * prog;
    float progFill = (1.0 - smoothstep(progR - aa, progR + aa, r)) * step(0.02, prog) * (0.09 + 0.08 * urgent) * xFill * lolBaseA;
    float leadLine = (1.0 - smoothstep(lolCoreW * 0.65, lolCoreW * 0.65 + aa * 1.4, abs(r - progR))) * step(0.04, prog) * (1.0 - step(0.98, prog)) * 0.55 * lolBaseA;
    vec3 extraCol = lolGlowCol * progFill + lolCoreCol * leadLine;
    float extraA = clamp(progFill + leadLine, 0.0, 1.0);
    lolOut = vec4(base.rgb + extraCol * (1.0 - base.a), clamp(base.a + extraA * (1.0 - base.a), 0.0, 1.0));
    useLol = true;
  } else if (type < 6.5) {
    // ── 方向条瞄准预览：极细高明度外框 + 轻柔向前渐显填充（无粗发光边、无花哨流动块） ──
    float L = vW.z;
    float W = vW.w;
    float px = p.x * L;
    float py = abs(p.y) * W;
    float hl = min(W * 1.35, L * 0.45);
    float bw = W * 0.68;
    float x0 = L - hl;
    float dBody = max(py - bw, max(px - x0, -(px + L)));
    float dHead = max((py - W * (L - px) / max(hl, 0.01)) * (hl / sqrt(hl * hl + W * W)), x0 - px);
    float d = min(dBody, dHead);
    float aw = max(fwidth(d), 0.004);
    float inside = 1.0 - smoothstep(-aw, aw, d);
    float coreW = clamp(aw * 1.15, 0.032, 0.075);
    float coreLine = (1.0 - smoothstep(coreW, coreW + aw * 1.5, abs(d + coreW * 0.6))) * inside;
    float glow = exp(-abs(d) * 7.5) * (1.0 - smoothstep(0.0, 0.28, max(d, 0.0)));
    float along = clamp((px + L) / max(2.0 * L, 0.01), 0.0, 1.0);
    float start = smoothstep(0.0, min(0.8, L * 0.35), px + L);
    float xFill = uXray > 0.5 ? 0.0 : uFill;
    float fA = clamp((0.06 + 0.16 * along * along) * inside * start * xFill, 0.0, 1.0) * lolBaseA;
    float gA = clamp(glow * 0.40 * start, 0.0, 1.0) * lolBaseA * (uXray > 0.5 ? 0.38 : 1.0);
    float cA = clamp(coreLine * 0.92 * start, 0.0, 1.0) * lolBaseA * (uXray > 0.5 ? 0.55 : 1.0);
    lolOut = vec4(lolGlowCol * (fA + gA * (1.0 - cA)) + lolCoreCol * cA, clamp(fA + gA + cA, 0.0, 1.0));
    useLol = true;
  } else if (type < 7.5) {
    // ── 射程 / 防御塔红色荧光警戒 / 回城法阵（p0=0 通用射程；p0=1 防御塔警戒；p0=2 回城引导） ──
    float xFill = uXray > 0.5 ? 0.0 : uFill;
    float xScale = uXray > 0.5 ? 0.55 : 1.0;
    if (p0 > 1.5) {
      // 回城引导专属：外层湛蓝法阵环 + 内层收束细环 + 四向旋转星芒刻度
      float sheen = 0.86 + 0.14 * cos(ang * 4.0 - now * 2.0);
      vec4 outer = evalLolRing(r, 0.88, lolCoreW * 0.95, 0.18 * xFill, 0.58 * sheen, 0.94, lolGlowCol, lolCoreCol, lolBaseA);
      vec4 inner = evalLolRing(r, 0.68, lolCoreW * 0.65, 0.0, 0.26, 0.52, lolGlowCol, lolCoreCol, lolBaseA * 0.85);
      float aRot = ang - now * 0.75;
      float qCard = abs(fract((aRot + PI * 0.25) / TAU * 4.0) - 0.5);
      float pip = (1.0 - smoothstep(0.006, 0.013, qCard))
        * smoothstep(0.68 - aa, 0.70 + aa, r)
        * (1.0 - smoothstep(0.86 - aa, 0.88 + aa, r));
      float pA = clamp(pip * 0.58 * lolBaseA, 0.0, 1.0);
      vec4 mixR = vec4(outer.rgb + inner.rgb * (1.0 - outer.a), clamp(outer.a + inner.a * (1.0 - outer.a), 0.0, 1.0));
      lolOut = vec4(mixR.rgb + lolCoreCol * pA * (1.0 - mixR.a), clamp(mixR.a + pA * (1.0 - mixR.a), 0.0, 1.0));
    } else if (p0 > 0.5) {
      // 防御塔红色荧光警戒圈（p1=0 临近预警；p1=1 踏入射程；p1=2 被塔锁定脉冲）
      float threat = clamp(p1 * 0.5, 0.0, 1.0);
      float scan = p1 > 1.5 ? (0.84 + 0.16 * cos(ang * 2.0 - now * 4.6)) : (0.94 + 0.06 * sin(now * 3.0));
      float fK = mix(0.18, 0.30, threat) * xFill;
      float gK = mix(0.62, 0.78, threat) * scan * xScale;
      vec4 outer = evalLolRing(r, 0.88, lolCoreW * (1.02 + 0.14 * threat), fK, gK, 0.96 * xScale, lolGlowCol, lolCoreCol, lolBaseA);
      if (p1 > 0.5) {
        // 踏入塔下/被锁定时浮现内侧极细警示副线，强化防御塔压迫感
        vec4 inner = evalLolRing(r, 0.835, lolCoreW * 0.52, 0.0, 0.24 * scan, 0.42 + 0.22 * threat, lolGlowCol, lolCoreCol, lolBaseA * xScale);
        lolOut = vec4(outer.rgb + inner.rgb * (1.0 - outer.a), clamp(outer.a + inner.a * (1.0 - outer.a), 0.0, 1.0));
      } else {
        lolOut = outer;
      }
    } else {
      lolOut = evalLolRing(r, 0.88, lolCoreW, 0.16 * xFill, 0.52 * xScale, 0.92 * xScale, lolGlowCol, lolCoreCol, lolBaseA);
    }
    useLol = true;
  } else if (type < 8.5) {
    // ── 锁定敌人光圈：利落细环 + 四向锁敌卡口弧光与极细刻线 ──
    float snapK = 1.0 - pow(1.0 - clamp(p0 / 0.18, 0.0, 1.0), 3.0);
    float R = mix(0.93, 0.88, snapK);
    float xFill = uXray > 0.5 ? 0.0 : uFill;
    float cornerBoost = 0.78 + 0.22 * smoothstep(0.55, 0.92, abs(cos(ang * 2.0)));
    vec4 base = evalLolRing(r, R, lolCoreW, 0.16 * xFill, 0.56 * cornerBoost, 0.94, lolGlowCol, lolCoreCol, lolBaseA);
    float qTick = abs(fract((ang + PI * 0.25) / TAU * 4.0) - 0.5);
    float tick = (1.0 - smoothstep(0.008, 0.015, qTick))
      * smoothstep(R - 0.15 - aa, R - 0.14 + aa, r)
      * (1.0 - smoothstep(R - 0.01 - aa, R + 0.01 + aa, r));
    float tA = clamp(tick * 0.86 * lolBaseA, 0.0, 1.0);
    lolOut = vec4(base.rgb + lolCoreCol * tA * (1.0 - base.a), clamp(base.a + tA * (1.0 - base.a), 0.0, 1.0));
    useLol = true;
  } else if (type < 9.5) {
    // ── 旋涡 ──
    float arms = max(1.0, p0);
    float appear = persist > 0.5 ? 1.0 : smoothstep(0.0, 0.15, t) * (1.0 - smoothstep(0.55, 1.0, t));
    float dirS = p1 >= 0.0 ? 1.0 : -1.0;
    float s = fract(ang / TAU * arms + r * p1 - now * 0.9 * dirS);
    float nz = fbm(vec2(ang * 2.0 + now * dirS, r * 5.0 - now * 1.3) + seed * 5.0);
    float arm = s * s * (1.0 - smoothstep(0.9, 1.0, s));
    float env = smoothstep(0.06, 0.35, r) * (1.0 - smoothstep(0.72, 1.0, r));
    fil = arm * env * (0.14 + 0.18 * nz) * appear;
    e = arm * arm * arm * env * 0.75 * appear;
    hot = arm * arm * arm * arm * env * 0.25 * appear;
    cov = arm * env * 0.22 * appear;
  } else if (type < 10.5) {
    // ── 焦痕 ──
    float n = fbm(wp * 1.7 + seed * 9.0);
    float blob = 1.0 - smoothstep(0.42, 0.95, r + (n - 0.5) * 0.6);
    float f = smoothstep(0.0, 0.04, t) * (1.0 - smoothstep(0.5, 1.0, t));
    cov = blob * 0.5 * f;
    if (p0 > 0.5) {
      // 湿痕上的细碎光点：哈希格子里的小亮点，各自明灭
      vec2 gq = wp * 5.0 + seed * 11.0;
      vec2 gi = floor(gq);
      vec2 gf = fract(gq) - 0.5 - (hash22(gi) - 0.5) * 0.6;
      float hs = hash12(gi + 7.0);
      float spk = (1.0 - smoothstep(0.03, 0.09, length(gf))) * step(0.55, hs);
      e = spk * blob * (1.0 - smoothstep(0.2, 1.0, t)) * (0.5 + 0.5 * sin(now * 6.0 + hs * 40.0)) * 1.6;
      hot = e * 0.3;
    } else {
      float vein = 1.0 - smoothstep(0.0, 0.07, abs(vnoise(wp * 3.1 + seed * 5.0) - vnoise(wp * 3.1 + seed * 5.0 + 3.7)));
      e = vein * blob * (1.0 - smoothstep(0.0, 0.65, t)) * (0.6 + 0.4 * sin(now * 5.0 + n * 20.0));
    }
  } else if (type < 11.5) {
    // ── 星印 ──
    float n = max(3.0, p0);
    float pop = 1.0 - pow(1.0 - min(1.0, t * 5.0), 3.0);
    float sc = persist > 0.5 ? 1.0 : mix(0.25, 1.0, pop);
    float st = sdStar(p / sc, 0.9, n, p1 > 0.0 ? p1 : 2.6) * sc;
    float outline = 1.0 - smoothstep(0.014, 0.014 + aa * 1.5, abs(st));
    float fill = 1.0 - smoothstep(-0.015, 0.0, st);
    float fade = persist > 0.5 ? 1.0 : 1.0 - smoothstep(0.25, 1.0, t);
    fil = fill * (0.35 + 0.4 * (1.0 - t)) * fade;
    e = outline * 1.3 * fade;
    hot = outline * 0.3 * fade;
    cov = (fill * 0.4 + outline * 0.5) * fade;
  } else if (type < 12.5) {
    // ── 斩痕 / 流光 ──
    float x = p.x;
    float taper = sqrt(max(0.0, 1.0 - x * x));
    float w = max(0.03, taper);
    float prof = exp(-(p.y * p.y) / (w * w) * 4.5);
    float sweep = p1 > 0.0 ? 1.0 - smoothstep(-0.2, 0.1, x + 1.0 - 2.3 * min(1.0, t * p1)) : 1.0;
    float n = p0 > 0.0 ? mix(1.0, fbm(vec2(x * vW.z * 1.4 - now * 2.2, p.y * 2.0) + seed * 5.0) * 1.7, p0) : 1.0;
    float fade = (1.0 - t) * (1.0 - t);
    fil = min(1.0, prof * taper * sweep * n) * fade * 0.85;
    e = pow(prof, 5.0) * taper * sweep * fade * 1.1;
    hot = pow(prof, 9.0) * taper * sweep * fade * 0.7;
    cov = pow(prof, 0.6) * taper * sweep * fade * 0.6;
  } else if (type < 13.5) {
    // ── 脚下指向环 / 袋鼠发货小箭头(p0 > 0.5) ──
    if (p0 > 0.5) {
      float tip = 0.99;
      float tail = 0.72;
      float ty = abs(p.y);
      float wing = (tip - p.x) * 0.66;
      float notch = tail + ty * 0.42;
      float arrow = (1.0 - smoothstep(-aa, aa, ty - wing)) * smoothstep(notch - aa, notch + aa, p.x) * step(p.x, tip + aa);
      float outline = band(max(ty - wing, notch - p.x), 0.018, aa) * step(tail - 0.03, p.x) * step(p.x, tip + 0.03);
      float breath = 0.88 + 0.12 * sin(now * 5.0 + p1);
      fil = arrow * 0.94 * breath;
      e = (arrow * 0.85 + outline * 0.8) * breath;
      hot = arrow * 0.35 * breath;
      cov = (arrow * 0.58 + outline * 0.65) * breath;
    } else {
      float ring = band(r - 0.6, 0.022, aa);
      float ty = abs(p.y);
      float tri = (1.0 - smoothstep(-aa, aa, ty - (0.99 - p.x) * 0.62)) * smoothstep(0.7 - aa, 0.7 + aa, p.x);
      float breath = 0.85 + 0.15 * sin(now * 3.0);
      fil = tri * 0.8 * breath;
      e = (ring * 0.9 + tri * 0.5) * breath;
      hot = tri * 0.2;
      cov = (band(r - 0.6, 0.05, aa) + tri) * 0.45;
    }
  } else if (type < 14.5) {
    // ── 持续技能区域 & 落点瞄准（p1=0 英雄技能域；p1=1 施法落点准星；p1=2 唢呐声波扩散域；p1=3 灵体幽印域） ──
    float xFill = uXray > 0.5 ? 0.0 : uFill;
    float xScale = uXray > 0.5 ? 0.55 : 1.0;
    if (p1 > 2.5) {
      // 灵体幽印（纸扎替身 / 离魂）：外环 + 缓慢呼吸的内层幽光细环
      float breathe = 0.84 + 0.16 * sin(now * 2.8);
      vec4 outer = evalLolRing(r, 0.88, lolCoreW, 0.20 * xFill, 0.56 * breathe * xScale, 0.92 * xScale, lolGlowCol, lolCoreCol, lolBaseA);
      vec4 inner = evalLolRing(r, 0.76 + 0.015 * sin(now * 2.2), lolCoreW * 0.6, 0.0, 0.24 * breathe, 0.42, lolGlowCol, lolCoreCol, lolBaseA * xScale);
      lolOut = vec4(outer.rgb + inner.rgb * (1.0 - outer.a), clamp(outer.a + inner.a * (1.0 - outer.a), 0.0, 1.0));
    } else if (p1 > 1.5) {
      // 唢呐声波域（纸扎弟 Q）：主范围细环 + 2 道由内向外轻盈扩散的极细声波涟漪
      vec4 base = evalLolRing(r, 0.88, lolCoreW, 0.22 * xFill, 0.60 * xScale, 0.94 * xScale, lolGlowCol, lolCoreCol, lolBaseA);
      float w1 = fract(now * 0.74);
      float w2 = fract(now * 0.74 + 0.5);
      float a1 = smoothstep(0.0, 0.15, w1) * (1.0 - smoothstep(0.55, 1.0, w1)) * 0.52;
      float a2 = smoothstep(0.0, 0.15, w2) * (1.0 - smoothstep(0.55, 1.0, w2)) * 0.52;
      vec4 r1 = evalLolRing(r, mix(0.16, 0.84, w1), lolCoreW * 0.55, 0.0, 0.22, 0.58, lolGlowCol, lolCoreCol, lolBaseA * a1 * xScale);
      vec4 r2 = evalLolRing(r, mix(0.16, 0.84, w2), lolCoreW * 0.55, 0.0, 0.22, 0.58, lolGlowCol, lolCoreCol, lolBaseA * a2 * xScale);
      vec4 acc = vec4(base.rgb + r1.rgb * (1.0 - base.a), clamp(base.a + r1.a * (1.0 - base.a), 0.0, 1.0));
      lolOut = vec4(acc.rgb + r2.rgb * (1.0 - acc.a), clamp(acc.a + r2.a * (1.0 - acc.a), 0.0, 1.0));
    } else if (p1 > 0.5) {
      // 技能落点瞄准准星：利落外环 + 中心极细十字准心与四向微刻度
      vec4 base = evalLolRing(r, 0.88, lolCoreW, 0.20 * xFill, 0.58 * xScale, 0.94 * xScale, lolGlowCol, lolCoreCol, lolBaseA);
      float cw = max(lolCoreW * 0.72, 0.005);
      float crossH = (1.0 - smoothstep(cw, cw + aa * 1.4, abs(p.y))) * smoothstep(0.025, 0.032, abs(p.x)) * (1.0 - smoothstep(0.10, 0.115, abs(p.x)));
      float crossV = (1.0 - smoothstep(cw, cw + aa * 1.4, abs(p.x))) * smoothstep(0.025, 0.032, abs(p.y)) * (1.0 - smoothstep(0.10, 0.115, abs(p.y)));
      float dotC = 1.0 - smoothstep(0.012, 0.018 + aa, r);
      float pipA = clamp(max(max(crossH, crossV) * 0.72, dotC * 0.82) * lolBaseA * xScale, 0.0, 1.0);
      lolOut = vec4(base.rgb + lolCoreCol * pipA * (1.0 - base.a), clamp(base.a + pipA * (1.0 - base.a), 0.0, 1.0));
    } else {
      // 通用英雄技能域：带细微流光呼吸感的三层细环
      float shimmer = 0.90 + 0.10 * sin(ang * 3.0 - now * 2.6);
      lolOut = evalLolRing(r, 0.88, lolCoreW, 0.22 * xFill, 0.58 * shimmer * xScale, 0.94 * xScale, lolGlowCol, lolCoreCol, lolBaseA);
    }
    useLol = true;
  } else if (type < 15.5) {
    // ── 野区/增益脚底光环：细腻双轨 + 对称旋转流光弧 ──
    float appear = persist > 0.5 ? 1.0 : smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.55, 1.0, t));
    float unfold = persist > 0.5 ? 1.0 : 1.0 - pow(1.0 - min(1.0, t * 3.5), 3.0);
    float sc = mix(clamp(p1, 0.35, 1.0), 1.0, unfold);
    float dS = r / max(sc, 0.1);
    float arcSheen = 0.74 + 0.26 * cos(ang * 2.0 + now * 2.4);
    vec4 outer = evalLolRing(dS, 0.88, lolCoreW, 0.15 * uFill, 0.52 * arcSheen, 0.90, lolGlowCol, lolCoreCol, lolBaseA * appear);
    vec4 inner = evalLolRing(dS, 0.76, lolCoreW * 0.62, 0.0, 0.22 * arcSheen, 0.44, lolGlowCol, lolCoreCol, lolBaseA * appear);
    lolOut = vec4(outer.rgb + inner.rgb * (1.0 - outer.a), clamp(outer.a + inner.a * (1.0 - outer.a), 0.0, 1.0));
    useLol = true;
  } else if (type < 16.5) {
    // ── 扇形预警：极细高亮边界 + 由顶点向外推进的柔和填充 ──
    float da = (abs(ang) - p0) * max(r, 0.05);
    float inside = (1.0 - smoothstep(-aa, aa, da)) * disc;
    float prog = p1 < 0.0 ? t : clamp(p1, 0.0, 1.0);
    float urgent = smoothstep(0.7, 1.0, prog);
    float sideDist = abs(da);
    float arcDist = abs(r - 0.96);
    float edgeDist = min(sideDist, arcDist);
    float coreLine = (1.0 - smoothstep(0.008, 0.008 + aa * 1.6, edgeDist)) * inside;
    float glow = exp(-edgeDist * 18.0) * inside * (1.0 - smoothstep(0.96, 1.0, r));
    float inner = (1.0 - smoothstep(prog * 0.96 - aa, prog * 0.96 + aa, r)) * inside;
    float lead = (1.0 - smoothstep(0.006, 0.006 + aa * 1.4, abs(r - prog * 0.96))) * inside * step(0.04, prog) * (1.0 - step(0.98, prog));
    float apex = smoothstep(0.02, 0.12, r);
    float xFill = uXray > 0.5 ? 0.0 : uFill;
    float fA = clamp((0.05 + inner * (0.14 + 0.08 * urgent)) * xFill, 0.0, 1.0) * lolBaseA * apex;
    float gA = clamp(glow * 0.45, 0.0, 1.0) * lolBaseA * apex * (uXray > 0.5 ? 0.4 : 1.0);
    float cA = clamp((coreLine * 0.92 + lead * 0.55), 0.0, 1.0) * lolBaseA * apex * (uXray > 0.5 ? 0.55 : 1.0);
    lolOut = vec4(lolGlowCol * (fA + gA * (1.0 - cA)) + lolCoreCol * cA, clamp(fA + gA + cA, 0.0, 1.0));
    useLol = true;
  } else if (type < 17.5) {
    // ── 墨迹笔触：起笔一顿(略粗) → 行笔 → 收笔渐细出锋；越到笔尾飞白越多。墨是遮挡层(B 色)，A 色只是中线上一闪而过的寒光 ──
    float u = p.x * 0.5 + 0.5;
    float wid = (0.7 + 0.22 * exp(-u * u * 40.0) + 0.07 * sin(u * 9.0 + seed * 20.0)) * (1.0 - smoothstep(0.5, 1.0, u) * 0.88);
    wid *= smoothstep(0.0, 0.03, u);
    float edgeN = fbm(vec2(p.x * vW.z * 1.3 + seed * 17.0, p.y * 3.0 + seed * 3.0)) - 0.5;
    float d = abs(p.y) - wid * (1.0 + edgeN * 0.4);
    float body = 1.0 - smoothstep(-0.07, 0.02, d);
    float dry = fbm(vec2(p.x * vW.z * 0.9 + seed * 5.0, p.y * vW.w * 26.0 + seed * 9.0));
    float th = 0.8 - 0.34 * u - 0.14 * abs(p.y) / max(wid, 0.05);
    float gaps = smoothstep(th, th + 0.18, dry);
    float sweep = p0 > 0.0 ? 1.0 - smoothstep(-0.08, 0.03, u - min(1.0, t * p0) * 1.12) : 1.0;
    float fade = 1.0 - smoothstep(0.5, 1.0, t + (dry - 0.5) * 0.3);
    cov = body * (1.0 - gaps * 0.9) * sweep * fade;
    float line = exp(-p.y * p.y * 260.0) * sweep * (1.0 - smoothstep(0.0, 0.3, t)) * smoothstep(0.0, 0.08, u) * (1.0 - smoothstep(0.82, 1.0, u));
    e = line * p1;
    hot = line * p1 * 0.5;
  } else if (type < 18.5) {
    // ── 帛卷：帛面(B 色)由近及远铺开，前沿是一根卷轴；卷面上是 A 色(墨)的边线与几道山水细纹。寿命末尾由噪声溶解 ──
    float u = p.x * 0.5 + 0.5;
    float front = min(1.0, t / max(p0, 0.01));
    // 帛不是一把尺子：中线沿长度方向缓缓摆两道弯(四边形比帛宽 1.8 倍，留出摆动的余地)，两端收回到正中
    float sway = 0.3 * sin(u * 5.4 + seed * 6.0) * smoothstep(0.0, 0.14, u) * smoothstep(1.0, 0.88, u);
    float py = (p.y - sway) * 1.8;
    float wz = vW.z;
    float ay = abs(py);
    // 帛边不是直线：两个频率叠出来的起伏(软的织物铺在地上)
    float wob = 0.83 + 0.05 * sin(u * wz * 2.6 + seed * 20.0) + 0.025 * sin(u * wz * 7.3 + seed * 31.0);
    // 近端不是一刀齐的直边：按噪声撕出毛边，再压一根轴头(与前沿那根卷轴成对)——整条读成「手卷」而不是一块木板
    float tear = vnoise(vec2(py * 5.0 + seed * 9.0, seed * 3.0)) * 0.035 / max(wz, 0.3);
    float nearCut = smoothstep(0.0, 0.012, u - tear);
    float farCut = 1.0 - smoothstep(front - 0.006, front + 0.006, u);
    float cloth = (1.0 - smoothstep(wob - 0.07, wob, ay)) * nearCut * farCut;
    float du = 0.07 / max(wz, 0.3);
    float roll = (1.0 - smoothstep(du * 0.55, du, abs(u - front + du * 0.4))) * (1.0 - smoothstep(0.93, 1.0, ay)) * step(0.02, front);
    float rod = (1.0 - smoothstep(du * 0.4, du * 0.75, abs(u - du * 0.55))) * (1.0 - smoothstep(0.93, 1.0, ay));
    float border = band(ay - (wob - 0.13), 0.028, 0.03) * 0.35;
    // 帛边外侧一圈淡墨的投影：帛铺在浅色石板上，靠它托出轮廓
    float shade = (1.0 - smoothstep(wob, 1.0, ay)) * smoothstep(wob - 0.05, wob, ay) * nearCut * farCut;
    float xs = u * wz * 2.0;
    // 帛面向两侧边缘略微压暗(A 色是墨，压多了整条帛会发灰：只留一点)
    float aged = smoothstep(wob - 0.4, wob - 0.03, ay) * 0.09;
    // 卷面的舆图：一道蜿蜒的河、疏密不等的山形折线、零星的墨点(城邑)
    float river = band(py - 0.3 * sin(xs * 1.5 + p1) - 0.1 * sin(xs * 3.7 + p1 * 2.3), 0.05, 0.05);
    float peak = abs(fract(xs * 0.55 + p1 * 0.3) - 0.5) * 2.0;
    float hills = band(py + 0.38 - peak * 0.22, 0.04, 0.04) * step(0.25, fract(xs * 0.275 + 0.13));
    float peak2 = abs(fract(xs * 0.9 + p1 * 0.7 + 0.31) - 0.5) * 2.0;
    float hills2 = band(py - 0.46 + peak2 * 0.16, 0.035, 0.035) * step(0.45, fract(xs * 0.3 + 0.61));
    float dots = smoothstep(0.8, 0.86, vnoise(vec2(xs * 3.1 + p1, py * 4.3 + seed * 11.0)));
    float dis = vnoise(wp * 3.0 + seed * 7.0);
    float fade = 1.0 - smoothstep(0.62, 1.0, t + (dis - 0.5) * 0.35);
    cov = cloth * 0.92 * fade;
    float inked = (river * 0.6 + hills * 0.55 + hills2 * 0.45 + dots * 0.5) * (1.0 - smoothstep(0.5, 0.66, ay));
    fil = max(max(max(max(border * 0.8, inked), aged) * cloth, max(roll, rod) * 0.9), shade * 0.5) * fade;
  } else if (type < 19.5) {
    // ── 音波细环：多道极细同心波纹，干净克制不糊 ──
    float n = clamp(floor(p0 + 0.5), 1.0, 5.0);
    vec4 acc = vec4(0.0);
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      if (fi >= n) break;
      float rr;
      float br;
      if (persist > 0.5) {
        if (p1 > 1.5) {
          float ph = fract(now * 0.22 + fi / n + seed);
          rr = mix(0.14, 0.88, ph);
          br = smoothstep(0.0, 0.18, ph) * (1.0 - smoothstep(0.6, 1.0, ph)) * 0.65;
        } else {
          rr = 0.88 - fi * 0.18;
          br = 0.2 + 0.8 * smoothstep(fi / n, (fi + 0.6) / n, p1);
        }
      } else {
        float stg = p1 >= 0.0 ? (p1 > 0.0 ? p1 : 0.16) : -p1;
        float tt = clamp((t - fi * stg) / max(1.0 - (n - 1.0) * stg, 0.05), 0.0, 1.0);
        float k = 1.0 - (1.0 - tt) * (1.0 - tt) * (1.0 - tt);
        rr = p1 >= 0.0 ? mix(0.12, 0.88, k) : mix(0.88, 0.10, k);
        br = step(0.001, tt) * (1.0 - smoothstep(0.45, 1.0, tt));
      }
      vec4 ringI = evalLolRing(r, rr, lolCoreW * 0.8, 0.0, 0.42, 0.85, lolGlowCol, lolCoreCol, lolBaseA * br);
      acc = vec4(acc.rgb + ringI.rgb * (1.0 - acc.a), clamp(acc.a + ringI.a * (1.0 - acc.a), 0.0, 1.0));
    }
    lolOut = acc;
    useLol = true;
  } else if (type < 20.5) {
    // ── 盾印：巨锹神重压贴地轮廓 ──
    float pop = 1.0 - pow(1.0 - min(1.0, t * 7.0), 3.0);
    float sc = persist > 0.5 ? 1.0 : mix(1.22, 1.0, pop);
    vec2 q = p / sc;
    float ym = q.x / 1.72 + 0.5;
    float sa = abs(q.y) / 0.533;
    float hwm = 0.93 + 0.07 * cos(ym * TAU);
    float topm = 0.897 + (0.1 - 0.75 * (sa - 0.45) * (sa - 0.45) + 0.2 * exp(-sa * sa * 90.0)) / 1.45;
    float botm = 0.031 + (-0.045 + 0.185 * sa * sa * sa) / 1.45;
    float d = max((sa - hwm) * 0.533, max(ym - topm, botm - ym) * 1.72);
    float ad = fwidth(d) * 1.2 + 1e-4;
    float inside = 1.0 - smoothstep(-ad, ad, d);
    float outline = band(d + 0.045, 0.042, ad);
    float inner = band(d + 0.16, 0.014, ad);
    float bq = length(q);
    float boss = band(bq - 0.15, 0.016, ad) + (1.0 - smoothstep(0.05, 0.07, bq));
    float stripe = band(abs(q.y) - 0.085, 0.011, ad) * inside * step(0.19, bq) * (1.0 - smoothstep(-0.2, -0.12, d));
    float heat = persist > 0.5 ? 0.0 : 1.0 - smoothstep(0.0, 0.25, t);
    float fade = persist > 0.5 ? 1.0 : 1.0 - smoothstep(0.5, 1.0, t + (vnoise(wp * 2.0 + seed * 7.0) - 0.5) * 0.3);
    float ln = outline + inner * 0.6 + (boss + stripe * 0.7) * p0;
    e = ln * (0.75 + p1 + heat * 0.8) * fade;
    hot = outline * heat * 0.8 * fade;
    fil = inside * (0.08 + heat * 0.25) * fade;
    cov = (inside * 0.32 + outline * 0.6) * fade;
  } else if (type < 21.5) {
    // ── 圆月：月盘 + 月缘亮线 + 月晕 ──
    float mr = p0 > 0.0 ? p0 : 0.72;
    float appear = persist > 0.5 ? 1.0 : smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.6, 1.0, t));
    float discM = 1.0 - smoothstep(mr - 0.05, mr, r);
    float mare = fbm(p * 2.6 + seed * 9.0);
    float body = discM * (0.6 + 0.4 * smoothstep(0.35, 0.7, mare)) * (0.8 + 0.2 * (1.0 - r / mr));
    float limb = band(r - (mr - 0.03), 0.02, aa);
    float halo = band(r - 0.95, 0.012, aa) * p1 + exp(-(r - mr) * 9.0) * step(mr, r) * 0.22 * disc;
    fil = body * 0.78 * appear;
    e = (limb * 0.55 + halo * 0.6 + body * 0.2) * appear;
    hot = limb * 0.1 * appear;
    cov = discM * 0.15 * appear;
  } else if (type < 22.5) {
    // ── 大脚牛专属 · 巨型分蹄脚印印记（双瓣牛蹄深压印 + 后蹄露爪点 + 扬尘冲击缘） ──
    float pop = 1.0 - pow(1.0 - min(1.0, t * 8.0), 3.0);
    float sc = mix(1.18, 1.0, pop);
    vec2 q = p / sc;
    vec2 sQ = vec2(q.x, abs(q.y));
    // 左右对称双瓣牛蹄（前窄后圆，中缝清晰分开）
    float bend = smoothstep(-0.22, 0.58, sQ.x) * 0.11;
    vec2 toeC = sQ - vec2(0.10, 0.27 - bend);
    float toeW = mix(0.24, 0.145, clamp((sQ.x + 0.26) / 0.88, 0.0, 1.0));
    float dToe = length(vec2(toeC.x / 0.48, toeC.y / toeW)) - 1.0;
    float toeFill = 1.0 - smoothstep(-0.04, 0.04, dToe);
    float toeEdge = band(dToe, 0.11, aa * 2.4);
    // 后方两枚副蹄露爪圆点
    float dDew = length(sQ - vec2(-0.56, 0.24)) - 0.105;
    float dewFill = 1.0 - smoothstep(-aa, aa, dDew);
    float dewEdge = band(dDew, 0.028, aa);
    // 脚印周围震起的圆环压痕
    float dustRim = band(length(q) - 0.90, 0.036, aa * 1.6) * (0.65 + 0.35 * sin(ang * 10.0 + seed * 12.0));
    float stamp = clamp(toeFill + dewFill, 0.0, 1.0);
    float rim = clamp(toeEdge + dewEdge * 0.9 + dustRim * 0.72, 0.0, 1.2);
    float flash = 1.0 - smoothstep(0.0, 0.26, t);
    float fade = 1.0 - smoothstep(0.55, 1.0, t);
    fil = (stamp * 0.36 + toeEdge * 0.45) * fade;
    e = (rim * (0.95 + flash * 0.9) + stamp * flash * 0.5) * fade;
    hot = (toeEdge * 0.65 + dewEdge * 0.4) * flash * fade;
    cov = (stamp * 0.78 + toeEdge * 0.5 + dustRim * 0.45) * fade;
  } else if (type < 23.5) {
    // ── 轮椅大圣专属 · 紧箍金环 + 旋转祥云卷纹阵（支持持久插棍区域与砸地爆发） ──
    float appear = persist > 0.5 ? 1.0 : smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.58, 1.0, t));
    float spin = now * (persist > 0.5 ? 0.55 : 1.15) + seed * TAU;
    vec2 q = rot2(p, spin);
    float aq = atan(q.y, q.x);
    // 内侧紧箍双金环（带开口卷头纹饰）
    float hoopOut = band(r - 0.48, 0.024, aa);
    float hoopIn = band(r - 0.39, 0.014, aa) * 0.85;
    // 外圈 6 朵旋转祥云卷瓣
    float sector = TAU / 6.0;
    float a6 = mod(aq + sector * 0.5, sector) - sector * 0.5;
    vec2 cPos = vec2(r * cos(a6), r * sin(a6));
    float dCloud1 = length(cPos - vec2(0.74, 0.0)) - 0.145;
    float dCloud2 = length(cPos - vec2(0.69, 0.13)) - 0.095;
    float dCloud3 = length(cPos - vec2(0.69, -0.13)) - 0.095;
    float dCloud = min(dCloud1, min(dCloud2, dCloud3));
    float cloudFill = 1.0 - smoothstep(-aa, aa, dCloud);
    float cloudRim = band(dCloud, 0.022, aa);
    // 祥云中心小螺旋点
    float curlDot = band(length(cPos - vec2(0.74, 0.0)) - 0.055, 0.015, aa);
    // 最外层轻盈流光金边
    float outerRing = band(r - 0.94, 0.016, aa) * (0.55 + 0.45 * sin(aq * 6.0 - now * 3.0));
    float pulse = 0.88 + 0.12 * sin(now * 5.0);
    float ln = (hoopOut * 1.15 + hoopIn * 0.85 + cloudRim * 1.05 + curlDot * 0.75 + outerRing * 0.7) * pulse;
    fil = (cloudFill * 0.24 + hoopOut * 0.42) * appear * disc;
    e = ln * appear * disc;
    hot = (hoopOut * 0.42 + cloudRim * 0.28) * appear * disc;
    cov = (cloudFill * 0.36 + hoopOut * 0.55 + cloudRim * 0.48) * appear * disc;
  } else if (type < 24.5) {
    // ── 智慧磁铁专属 · 偶极磁感线 + N/S 极性脉冲环 ──
    float pop = 1.0 - pow(1.0 - min(1.0, t * 6.5), 3.0);
    float sc = mix(0.55, 1.0, pop);
    vec2 q = rot2(p / sc, seed * PI);
    float rq = length(q);
    float poleD = 0.44;
    vec2 dN = q - vec2(-poleD, 0.0);
    vec2 dS = q - vec2(poleD, 0.0);
    float rN = length(dN);
    float rS = length(dS);
    // 精确物理偶极磁力线流函数：cos(thetaN) - cos(thetaS)
    float cN = dN.x / max(rN, 1e-4);
    float cS = dS.x / max(rS, 1e-4);
    float psi = (cN - cS) * 0.5;
    float fluxWave = abs(fract(psi * 4.0 + 0.5) - 0.5);
    float fluxLine = (1.0 - smoothstep(0.055, 0.115, fluxWave))
      * smoothstep(0.11, 0.19, rN)
      * smoothstep(0.11, 0.19, rS)
      * (1.0 - smoothstep(0.84, 0.97, rq));
    // 沿磁力线流动的高亮电磁脉冲
    float flow = 0.6 + 0.4 * sin((rN - rS) * 14.0 - now * 11.0);
    // N/S 双磁极环 + 极性符号（+ / -）
    float poleRing = band(rN - 0.145, 0.024, aa) + band(rS - 0.145, 0.024, aa);
    float plusSign = max(
      band(dN.y, 0.018, aa) * step(abs(dN.x), 0.07),
      band(dN.x, 0.018, aa) * step(abs(dN.y), 0.07)
    );
    float minusSign = band(dS.y, 0.018, aa) * step(abs(dS.x), 0.075);
    float outerRing = band(rq - 0.94, 0.016, aa);
    float fade = 1.0 - smoothstep(0.55, 1.0, t);
    float flash = 1.0 - smoothstep(0.0, 0.25, t);
    float ln = fluxLine * (0.75 + 0.45 * flow) + poleRing * 1.2 + (plusSign + minusSign) * 1.15 + outerRing * 0.6;
    fil = (fluxLine * 0.22 + poleRing * 0.4) * fade;
    e = ln * (0.85 + flash * 0.65) * fade;
    hot = (poleRing * 0.45 + plusSign + minusSign) * (0.4 + flash * 0.6) * fade;
    cov = (fluxLine * 0.45 + poleRing * 0.65 + outerRing * 0.4) * fade;
  } else if (type < 25.5) {
    // ── 史太郎专属 · 粘稠粪泥大滩 + 咕嘟冒泡泡坑 ──
    float splat = 1.0 - pow(1.0 - min(1.0, t * 7.5), 3.0);
    float sc = mix(0.45, 1.0, splat);
    vec2 q = p / sc;
    float rq = length(q);
    float aq = atan(q.y, q.x);
    // 有机圆润波浪泥滩边缘（多瓣泥浆飞溅，绝无尖刺裂纹）
    float edgeR = 0.78 + 0.11 * sin(aq * 5.0 + seed * 11.0) + 0.07 * sin(aq * 8.0 - seed * 7.0) + 0.04 * cos(aq * 13.0 + seed * 5.0);
    float puddle = 1.0 - smoothstep(edgeR - 0.05, edgeR + 0.02, rq);
    float rimGloss = band(rq - (edgeR - 0.05), 0.032, aa * 1.6) * puddle;
    // 泥面粘稠同心涟漪
    float ripple = band(rq - 0.42 - 0.04 * sin(aq * 3.0 + now * 2.5), 0.024, aa * 1.5) * puddle * 0.65;
    // 5 颗此起彼伏鼓起破裂的沼气泥泡
    float bubbles = 0.0;
    float bubFill = 0.0;
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      float ba = fi * 1.2566 + seed * 9.0;
      float br = 0.18 + 0.38 * hash12(vec2(fi + 3.0, seed * 17.0));
      vec2 bc = vec2(cos(ba), sin(ba)) * br;
      float ph = fract(now * (0.65 + 0.15 * fi) + fi * 0.37 + seed);
      float bRad = mix(0.03, 0.135, ph);
      float bDist = length(q - bc);
      float bLife = smoothstep(0.0, 0.15, ph) * (1.0 - smoothstep(0.75, 1.0, ph));
      bubbles += band(bDist - bRad, 0.018, aa * 1.3) * bLife;
      bubFill += (1.0 - smoothstep(bRad - 0.015, bRad, bDist)) * bLife * 0.4;
    }
    float fade = 1.0 - smoothstep(0.65, 1.0, t);
    fil = (puddle * 0.42 + bubFill * 0.35 + rimGloss * 0.25) * fade;
    e = (bubbles * 1.15 + rimGloss * 0.6 + ripple * 0.55) * fade;
    hot = bubbles * 0.45 * fade;
    cov = (puddle * 0.78 + bubbles * 0.35) * fade;
  } else if (type < 26.5) {
    // ── 漂浮大脑袋专属 · 剧毒酸液蚀泡池 + 滋滋沸腾毒沫（支持持续破甲 debuff 与大招浓痰坑） ──
    float appear = persist > 0.5 ? 1.0 : smoothstep(0.0, 0.09, t) * (1.0 - smoothstep(0.62, 1.0, t));
    float boil = vnoise(wp * 2.4 + vec2(now * 0.7, -now * 0.5) + seed * 7.0);
    float poolMask = 1.0 - smoothstep(0.72, 0.96, r + (boil - 0.5) * 0.22);
    // 蜂窝式沸腾酸液泡沫格子（每个网格独立鼓泡炸开）
    vec2 gv = p * 4.2 + vec2(0.0, -now * 0.25);
    vec2 gi = floor(gv);
    vec2 gf = fract(gv) - 0.5;
    float h = hash12(gi + floor(seed * 29.0));
    vec2 jitter = (hash22(gi + 13.0) - 0.5) * 0.36;
    float ph = fract(now * (0.85 + h * 0.65) + h * 7.0);
    float bR = mix(0.08, 0.34, ph);
    float bD = length(gf - jitter);
    float bVis = smoothstep(0.0, 0.18, ph) * (1.0 - smoothstep(0.72, 1.0, ph)) * step(0.22, h);
    float foamRing = band(bD - bR, 0.055, 0.03) * bVis * poolMask;
    float foamCore = (1.0 - smoothstep(bR * 0.6, bR, bD)) * bVis * poolMask * 0.35;
    // 外圈柔滑连续腐蚀边界（移除虚线）
    float causticRim = band(r - 0.89, 0.012, aa) * 0.72;
    float pulse = 0.90 + 0.10 * sin(now * 5.0);
    fil = (poolMask * 0.34 + foamCore * 0.55) * appear;
    e = (foamRing * 1.05 + causticRim * 0.85 + poolMask * 0.16) * pulse * appear;
    hot = (foamRing * 0.42 + causticRim * 0.18) * appear;
    cov = (poolMask * 0.58 + causticRim * 0.28) * appear;
  } else if (type < 27.5) {
    // ── 女生大脑袋专属 · 二次元暴怒十字青筋(💢) + 漫画冲击集中线 ──
    float pop = 1.0 - pow(1.0 - min(1.0, t * 9.0), 3.0);
    float sc = mix(0.38, 1.0, pop);
    vec2 q = rot2(p / sc, seed * 0.6 - 0.3);
    float rq = length(q);
    float aq = atan(q.y, q.x);
    // 中心 4 象限对称弯曲折角（标准漫画 💢 青筋符号）
    vec2 aqAbs = abs(q);
    float arcD = length(aqAbs - vec2(0.32, 0.32)) - 0.21;
    float inQuad = step(0.08, aqAbs.x) * step(0.08, aqAbs.y) * (1.0 - smoothstep(0.33, 0.36, aqAbs.x)) * (1.0 - smoothstep(0.33, 0.36, aqAbs.y));
    float veinCore = band(arcD, 0.034, aa * 1.3) * inQuad;
    float veinOut = band(arcD, 0.068, aa * 1.6) * inQuad;
    // 外圈漫画集中冲击爆线（20 条长短错落的尖锐速线）
    float rays = 20.0;
    float rCell = floor((aq + PI) / TAU * rays);
    float rFrac = abs(fract((aq + PI) / TAU * rays) - 0.5);
    float rH = hash12(vec2(rCell, floor(seed * 31.0) + 5.0));
    float rStart = mix(0.46, 0.66, rH);
    float rEnd = mix(0.86, 0.99, hash12(vec2(rCell + 11.0, 9.0)));
    float rTaper = clamp((rq - rStart) / max(rEnd - rStart, 0.08), 0.0, 1.0);
    float rW = mix(0.015, 0.095, rTaper);
    float mangaLines = (1.0 - smoothstep(rW, rW + 0.03, rFrac)) * smoothstep(rStart - 0.02, rStart + 0.02, rq) * (1.0 - smoothstep(rEnd - 0.03, rEnd, rq));
    float flash = 1.0 - smoothstep(0.0, 0.24, t);
    float fade = 1.0 - smoothstep(0.52, 1.0, t);
    fil = (veinCore * 0.9 + mangaLines * 0.45) * fade;
    e = (veinCore * (1.3 + flash * 0.9) + mangaLines * (0.95 + flash * 0.65)) * fade;
    hot = (veinCore * 0.7 + mangaLines * 0.35) * flash * fade;
    cov = (veinOut * 0.85 + mangaLines * 0.48) * fade;
  } else if (type < 28.5) {
    // ── 雷龙雷电技能专属 · 高压特斯拉锯齿电弧环 + 6 节点等离子电容阵 ──
    float pop = 1.0 - pow(1.0 - min(1.0, t * 8.0), 3.0);
    float sc = mix(0.55, 1.0, pop);
    vec2 q = p / sc;
    float rq = length(q);
    float aq = atan(q.y, q.x);
    // 每 0.06 秒跳变一次的高压电弧锯齿抖动
    float snapT = floor(now * 16.0);
    float j1 = (vnoise(vec2(aq * 7.5 + snapT * 3.1, seed * 17.0)) - 0.5) * 0.11;
    float j2 = (vnoise(vec2(aq * 15.0 - snapT * 4.7, seed * 23.0)) - 0.5) * 0.05;
    float arcOut = band(rq - (0.83 + j1 + j2), 0.022, aa * 1.2);
    float arcIn = band(rq - (0.50 - j1 * 0.8 + j2), 0.016, aa * 1.2) * 0.88;
    // 6 个等离子电节点 + 内外跨接折线电弧
    float sector = TAU / 6.0;
    float a6 = mod(aq + sector * 0.5, sector) - sector * 0.5;
    vec2 nPos = vec2(rq * cos(a6), rq * sin(a6));
    float node = 1.0 - smoothstep(0.045, 0.075, length(nPos - vec2(0.83, 0.0)));
    float zig = (vnoise(vec2(rq * 18.0 + snapT * 5.3, seed * 11.0)) - 0.5) * 0.14;
    float bridge = (1.0 - smoothstep(0.015, 0.036, abs(nPos.y - zig))) * smoothstep(0.46, 0.52, rq) * (1.0 - smoothstep(0.80, 0.85, rq));
    float fade = 1.0 - smoothstep(0.5, 1.0, t);
    float flash = 1.0 - smoothstep(0.0, 0.25, t);
    float ln = arcOut * 1.2 + arcIn + node * 1.3 + bridge * 1.1;
    fil = (arcOut * 0.25 + node * 0.5) * fade * disc;
    e = ln * (0.9 + flash * 0.8) * fade * disc;
    hot = (arcOut * 0.55 + node * 0.8 + bridge * 0.6) * fade * disc;
    cov = (band(rq - 0.83, 0.08, 0.04) * 0.55 + node * 0.5) * fade * disc;
  } else if (type < 29.5) {
    // ── 雷龙钻地技能专属 · 地下钻洞口 + 环形松软翻土丘（绝无地裂纹） ──
    float pop = 1.0 - pow(1.0 - min(1.0, t * 7.5), 3.0);
    float sc = mix(0.65, 1.0, pop);
    vec2 q = p / sc;
    float rq = length(q);
    float aq = atan(q.y, q.x);
    // 中心深暗圆洞口
    float holeWob = (vnoise(vec2(aq * 3.0 + seed * 9.0, 1.7)) - 0.5) * 0.06;
    float hole = 1.0 - smoothstep(0.34, 0.45, rq + holeWob);
    // 外圈 10 块松软隆起的翻土土疙瘩环（柔和泥堆轮廓）
    float clodN = 10.0;
    float cAng = mod(aq + PI / clodN, TAU / clodN) - PI / clodN;
    float cIdx = floor((aq + PI) / TAU * clodN);
    float cH = hash12(vec2(cIdx, floor(seed * 19.0) + 2.0));
    vec2 cPos = vec2(rq * cos(cAng), rq * sin(cAng));
    float clodR = mix(0.14, 0.21, cH);
    float clodD = length(cPos - vec2(mix(0.56, 0.66, cH), 0.0)) - clodR;
    float clods = 1.0 - smoothstep(-0.04, 0.04, clodD);
    float clodHi = band(clodD + 0.05, 0.045, 0.03) * clods;
    float outerDirt = (1.0 - smoothstep(0.52, 0.94, rq + holeWob * 1.4)) * smoothstep(0.32, 0.50, rq);
    float fade = 1.0 - smoothstep(0.62, 1.0, t);
    fil = (clods * 0.48 + clodHi * 0.35 + outerDirt * 0.22) * fade;
    e = clodHi * 0.32 * fade;
    hot = 0.0;
    cov = (hole * 0.92 + clods * 0.62 + outerDirt * 0.45) * fade;
  } else if (type < 30.5) {
    // ── 天冬宝专属 · 百草雪花经络寒阵（6瓣冰草叶脉 + 穴位霜点 + 寒露晶格） ──
    // p0 < 0.5: 持久/展开百草寒阵；p0 < 1.5: 收脉向心牵引冰阵；p0 >= 1.5: 药性/寒莲瞬爆印记
    float modeH = floor(p0 + 0.5);
    float appear = persist > 0.5 ? 1.0 : smoothstep(0.0, 0.1, t) * (1.0 - smoothstep(0.58, 1.0, t));
    float sc = persist > 0.5 ? 1.0 : (modeH > 1.5 ? mix(0.45, 1.0, 1.0 - pow(1.0 - min(1.0, t * 5.0), 3.0)) : 1.0);
    float spinRate = modeH > 0.5 && modeH < 1.5 ? -1.4 : (persist > 0.5 ? 0.32 : 0.65);
    vec2 q = rot2(p / sc, now * spinRate + seed * TAU);
    float rq = length(q);
    float aq = atan(q.y, q.x);
    float sector = TAU / 6.0;
    float a6 = mod(aq + sector * 0.5, sector) - sector * 0.5;
    vec2 sPos = vec2(rq * cos(a6), rq * sin(a6));
    // 六角药草晶框（冰晶六边形外框 + 内层经络六芒）
    float hexOut = band(rq * cos(a6) - 0.84, 0.018, aa);
    float hexIn = band(rq * cos(a6) - 0.48, 0.012, aa) * 0.8;
    // 六片尖锐冰草雪瓣（中脉 + 两侧对称霜晶叶耳）
    float stem = band(sPos.y, 0.014, aa) * smoothstep(0.14, 0.2, sPos.x) * (1.0 - smoothstep(0.92, 0.96, sPos.x));
    float leafW = 0.13 * sin(clamp((sPos.x - 0.22) / 0.68, 0.0, 1.0) * PI);
    float leafFill = (1.0 - smoothstep(leafW - 0.015, leafW + 0.01, abs(sPos.y))) * step(0.22, sPos.x) * step(sPos.x, 0.9);
    float leafRim = band(abs(sPos.y) - leafW, 0.014, aa) * step(0.22, sPos.x) * step(sPos.x, 0.9);
    // 两侧45°雪晶分叉冰针
    float barb = band(abs(sPos.y) - (sPos.x - 0.54) * 0.65, 0.011, aa) * step(0.54, sPos.x) * (1.0 - smoothstep(0.76, 0.8, sPos.x));
    // 6枚穴位冰露节点（在顶点处明暗呼吸，收脉模式时向内滑移）
    float nodeR = (modeH > 0.5 && modeH < 1.5) ? mix(0.88, 0.22, clamp(p1, 0.0, 1.0)) : 0.86;
    float nodeD = length(sPos - vec2(nodeR, 0.0));
    float node = (1.0 - smoothstep(0.032, 0.052, nodeD)) + band(nodeD - 0.075, 0.012, aa) * 0.7;
    // 最外层轻薄寒雾圈
    float rimRing = band(rq - 0.96, 0.016, aa) * (0.65 + 0.35 * sin(aq * 6.0 - now * 3.5));
    // 收脉模式额外加向心收缩霜波
    float pullWave = (modeH > 0.5 && modeH < 1.5) ? band(rq - mix(0.95, 0.15, fract(now * 1.9 + seed)), 0.022, aa) * 0.9 : 0.0;
    float frostGlow = exp(-rq * 2.4) * 0.28 + leafFill * 0.22;
    float ln = hexOut * 1.05 + hexIn * 0.72 + stem * 0.9 + leafRim * 1.0 + barb * 0.85 + node * 1.25 + rimRing * 0.75 + pullWave;
    float flash = persist > 0.5 ? 0.0 : (1.0 - smoothstep(0.0, 0.25, t)) * 0.75;
    fil = (frostGlow + leafFill * 0.25 + node * 0.35) * appear * disc;
    e = ln * (0.95 + flash) * appear * disc;
    hot = (node * 0.55 + stem * 0.35 + hexOut * 0.25) * (0.7 + flash) * appear * disc;
    cov = clamp((leafFill * 0.35 + hexOut * 0.55 + rimRing * 0.45 + node * 0.55) * appear * disc, 0.0, 0.85);
  } else if (type < 31.5) {
    // ── 转转光标专属 · 桌面鼠标框选虚线框 / 点击涟漪十字 / 拖拽虚线轨 ──
    // p0 < 0.5: 框选矩形虚线框(蚂蚁线 + 8个白色拖拽控点 + 半透明系统蓝填充)
    // p0 < 1.5: 鼠标点击涟漪(双层扩张圆环 + 4向点击短刺)
    // p0 >= 1.5: 拖拽连接蚂蚁虚线轨(起点/终点方块锚点 + 流动虚线)
    float modeC = floor(p0 + 0.5);
    if (modeC < 0.5) {
      float appear = persist > 0.5 ? 1.0 : smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.65, 1.0, t));
      vec2 ap = abs(p);
      float box = 0.88;
      float dBox = max(ap.x - box, ap.y - box);
      float inside = 1.0 - smoothstep(-aa, aa, dBox);
      // 沿四条边绕行的经典「蚂蚁线」虚线框
      float perim = ap.x > ap.y ? (p.x > 0.0 ? p.y : -p.y) : (p.y > 0.0 ? -p.x : p.x);
      float dash = step(0.42, fract(perim * 7.5 - now * 1.8));
      float borderBand = band(dBox + 0.012, 0.018, aa);
      float ants = borderBand * dash;
      float darkBorder = borderBand * (1.0 - dash);
      // 四角 + 四边中点共 8 枚经典白色方块缩放控点
      vec2 hCorner = abs(ap - vec2(box, box));
      vec2 hMidX = abs(vec2(ap.x - box, ap.y));
      vec2 hMidY = abs(vec2(ap.x, ap.y - box));
      float dH = min(max(hCorner.x, hCorner.y), min(max(hMidX.x, hMidX.y), max(hMidY.x, hMidY.y)));
      float handleIn = 1.0 - smoothstep(0.036, 0.044, dH);
      float handleRim = band(dH - 0.048, 0.012, aa);
      // 极淡的桌面网格细线
      float grid = (band(fract(p.x * 3.0 + 0.5) - 0.5, 0.012, aa) + band(fract(p.y * 3.0 + 0.5) - 0.5, 0.012, aa)) * inside * 0.14;
      float pulse = 0.88 + 0.12 * sin(now * 6.0);
      fil = (inside * 0.18 + handleIn * 0.9) * appear;
      e = (ants * 1.35 * pulse + handleIn * 1.4 + grid) * appear;
      hot = (handleIn * 0.85 + ants * 0.45) * appear;
      cov = clamp((inside * 0.24 + darkBorder * 0.82 + handleRim * 0.92 + borderBand * 0.35) * appear, 0.0, 0.92);
    } else if (modeC < 1.5) {
      float k = 1.0 - pow(1.0 - t, 3.0);
      float fade = 1.0 - smoothstep(0.35, 1.0, t);
      float r1 = mix(0.12, 0.92, k);
      float r2 = mix(0.06, 0.62, clamp(k * 1.15 - 0.12, 0.0, 1.0));
      float ring1 = band(r - r1, 0.024, aa);
      float ring2 = band(r - r2, 0.016, aa) * step(0.1, k) * 0.85;
      // 经典鼠标点击 4 向斜十字小爆裂线
      vec2 rq4 = rot2(p, PI * 0.25);
      float tick = max(band(rq4.x, 0.018, aa), band(rq4.y, 0.018, aa))
        * smoothstep(mix(0.18, 0.58, k), mix(0.24, 0.64, k), r)
        * (1.0 - smoothstep(mix(0.45, 0.94, k), mix(0.50, 0.98, k), r));
      float ln = (ring1 * 1.25 + ring2 + tick * 1.35) * fade;
      fil = (ring1 * 0.22 + tick * 0.4) * fade * disc;
      e = ln * disc;
      hot = (ring1 * 0.45 + tick * 0.7) * fade * disc;
      cov = clamp((band(r - r1, 0.055, aa) * 0.55 + tick * 0.65) * fade * disc, 0.0, 0.85);
    } else {
      // 拖拽蚂蚁虚线轨（沿局部 X 轴 [-1, 1]）
      float fade = 1.0 - smoothstep(0.45, 1.0, t);
      float u = p.x * 0.5 + 0.5;
      float seg = step(0.42, fract(u * 9.0 - now * 4.5));
      float line = band(p.y, 0.22, 0.08) * step(abs(p.x), 0.94);
      float endA = 1.0 - smoothstep(0.055, 0.085, max(abs(p.x + 0.92), abs(p.y * 0.26)));
      float endB = 1.0 - smoothstep(0.055, 0.085, max(abs(p.x - 0.92), abs(p.y * 0.26)));
      float nodes = max(endA, endB);
      fil = (line * seg * 0.55 + nodes * 0.9) * fade;
      e = (line * seg * 1.35 + nodes * 1.45) * fade;
      hot = (nodes * 0.75 + line * seg * 0.4) * fade;
      cov = clamp((line * (1.0 - seg) * 0.7 + line * 0.35 + nodes * 0.8) * fade, 0.0, 0.9);
    }
  } else if (type < 32.5) {
    // ── 袋鼠外卖徽标：双环徽框 + 两侧极速羽翼 + 外卖餐盒(闪电纹) + 长耳袋鼠头肩剪影 ──
    float pop = persist > 0.5 ? 1.0 : 1.0 - pow(1.0 - min(1.0, t * 7.0), 3.0);
    float sc = persist > 0.5 ? 1.0 : mix(1.24, 1.0, pop);
    vec2 u = vec2(p.x, -p.y) / sc;
    float ru = length(u);
    float insideD = 1.0 - smoothstep(0.96, 1.0, ru);
    float appear = persist > 0.5 ? clamp(0.42 + 0.58 * p0, 0.25, 1.0) : 1.0 - smoothstep(0.55, 1.0, t);
    float heat = persist > 0.5 ? p0 * 0.45 : (1.0 - smoothstep(0.0, 0.28, t)) * 0.9;

    float rimCut = step(0.14, abs(u.x)) * step(0.14, abs(u.y));
    float outerRing = band(ru - 0.89, 0.024, aa);
    float innerRing = band(ru - 0.78, 0.012, aa) * mix(0.45, 1.0, rimCut);

    float dBox = sdBox2(u - vec2(0.0, -0.32), vec2(0.28, 0.17)) - 0.025;
    float dLid = sdBox2(u - vec2(0.0, -0.14), vec2(0.32, 0.032)) - 0.012;
    float dBoxAll = min(dBox, dLid);
    float dBolt = min(
      sdSeg2(u, vec2(-0.06, -0.22), vec2(0.04, -0.31)) - 0.021,
      min(
        sdSeg2(u, vec2(0.04, -0.31), vec2(-0.04, -0.32)) - 0.021,
        sdSeg2(u, vec2(-0.04, -0.32), vec2(0.06, -0.43)) - 0.021
      )
    );

    float dNeck = sdSeg2(u, vec2(-0.06, -0.11), vec2(-0.02, 0.23)) - 0.092;
    float dSkull = length(u - vec2(-0.02, 0.26)) - 0.105;
    float earL = sdSeg2(u, vec2(-0.08, 0.31), vec2(-0.21, 0.62)) - mix(0.046, 0.016, clamp((u.y - 0.31) / 0.31, 0.0, 1.0));
    float earR = sdSeg2(u, vec2(-0.01, 0.33), vec2(-0.03, 0.66)) - mix(0.048, 0.016, clamp((u.y - 0.33) / 0.33, 0.0, 1.0));
    float snout = sdSeg2(u, vec2(0.01, 0.25), vec2(0.25, 0.19)) - mix(0.072, 0.03, clamp((u.x - 0.01) / 0.24, 0.0, 1.0));
    float dRoo = min(min(dNeck, dSkull), min(min(earL, earR), snout));
    float eyeHole = length(u - vec2(0.06, 0.285)) - 0.024;
    dRoo = max(dRoo, -eyeHole);

    vec2 uw = vec2(abs(u.x), u.y);
    float wTop = sdSeg2(uw, vec2(0.36, 0.05), vec2(0.72, 0.18)) - mix(0.038, 0.014, clamp((uw.x - 0.36) / 0.36, 0.0, 1.0));
    float wBot = sdSeg2(uw, vec2(0.34, -0.09), vec2(0.62, -0.02)) - mix(0.034, 0.012, clamp((uw.x - 0.34) / 0.28, 0.0, 1.0));
    float dWings = min(wTop, wBot);

    float dEmblem = min(min(dBoxAll, dRoo), dWings);
    float ae = fwidth(dEmblem) * 1.2 + 1e-4;
    float boltMask = 1.0 - smoothstep(-ae, ae, dBolt);
    float embFill = (1.0 - smoothstep(-ae, ae, dEmblem)) * (1.0 - 0.88 * boltMask);
    float embRim = band(dEmblem, 0.018, ae) + boltMask * 0.78;
    float crestLine = outerRing + innerRing * 0.65 + embRim;
    fil = embFill * (0.42 + heat * 0.35) * appear * insideD;
    e = crestLine * (0.85 + heat * 0.75) * appear * insideD;
    hot = (embRim * (0.28 + heat * 0.55) + outerRing * heat * 0.4) * appear * insideD;
    cov = (embFill * 0.48 + crestLine * 0.55) * appear * insideD;
  }

  if (useLol) {
    if (lolOut.a < 0.003) discard;
    #ifdef TONE_MAPPING
    gl_FragColor = vec4(lolOut.rgb / max(lolOut.a, 1e-3), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor = vec4(gl_FragColor.rgb * lolOut.a, lolOut.a);
    #else
    gl_FragColor = lolOut;
    #endif
    return;
  }

  float alpha = vC0.a * uAlpha;
  float m = max(vC0.r, max(vC0.g, vC0.b));
  vec3 hue = vC0.rgb / max(m, 1e-3);
  // 被挡住的部分(透视通道)只补画线条：站在预警圈里的单位身上不再蒙一层色块
  if (uXray > 0.5) {
    fil = 0.0;
    cov *= 0.0;
  }
  fil *= uFill;
  cov *= mix(1.0, uFill, 0.6);
  // 发光线条(叠加)。§7.1：线条与边缘 ≤1.6，超过的部分平滑压回
  vec3 em = (vC0.rgb * (e + hot * 0.6) + vec3(hot * m * 0.25)) * alpha;
  float emM = max(em.r, max(em.g, em.b));
  if (emM > 1.2) em *= (1.2 + (emM - 1.2) / (1.0 + (emM - 1.2) / 0.45)) / emM;
  // 色块：亮度取 A 色亮度的一部分(大面积 ≤0.9)，保持色相饱和
  float cf = clamp(fil, 0.0, 0.92) * min(alpha, 1.0) * step(1e-3, m);
  vec3 fillCol = hue * min(m * 0.55, 0.9);
  // 底衬：参数 0 = 不要底衬；其余按 0.25 + 1.3k 放大。带一点 A 色色相，深色不发灰
  float cd = vC1.a > 0.0 ? clamp(cov * (0.25 + vC1.a * 1.3), 0.0, 0.95) * min(alpha, 1.0) : 0.0;
  vec3 dark = vC1.rgb + hue * 0.12 * step(1e-3, m);
  // 先铺底衬，再在上面盖色块
  vec3 baseCol = dark * cd * (1.0 - cf) + fillCol * cf;
  float c = 1.0 - (1.0 - cd) * (1.0 - cf);
  if (c + em.r + em.g + em.b < 0.004) discard;
  #ifdef TONE_MAPPING
  // 直出屏幕(low 档)：底色与发光分别映射后再合成，半透明边缘不出亮边
  gl_FragColor = vec4(baseCol / max(c, 1e-3), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  vec3 baseMapped = gl_FragColor.rgb;
  gl_FragColor = vec4(kitAdditive(em), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor = vec4(baseMapped * c + gl_FragColor.rgb, c);
  #else
  gl_FragColor = vec4(baseCol + em, c);
  #endif
}
`;

class UI {
  slot = 0;
  sys;
  constructor(t) {
    this.sys = t;
  }
  o() {
    return ((this.sys.dirty = !0), this.slot * mr);
  }
  at(t, e) {
    const s = this.sys.data,
      i = this.o();
    return ((s[i] = t), (s[i + 2] = e), this);
  }
  y(t) {
    return ((this.sys.baseY[this.slot] = t), (this.sys.data[this.o() + 1] = t), this);
  }
  radius(t) {
    return ((this.sys.data[this.o() + 3] = t), this);
  }
  rot(t, e = 1) {
    const s = this.sys.data,
      i = this.o();
    return ((s[i + 4] = t), (s[i + 5] = e), this);
  }
  params(t, e = 0) {
    const s = this.sys.data,
      i = this.o();
    return ((s[i + 10] = t), (s[i + 11] = e), this);
  }
  color(t, e = 1, s = 1) {
    const i = this.sys.data,
      a = this.o();
    return (
      (i[a + 12] = t.r * e),
      (i[a + 13] = t.g * e),
      (i[a + 14] = t.b * e),
      (this.sys.baseAlpha[this.slot] = s),
      (i[a + 15] = s * this.sys.vis[this.slot]),
      this
    );
  }
  alpha(t) {
    return (
      (this.sys.baseAlpha[this.slot] = t),
      (this.sys.data[this.o() + 15] = t * this.sys.vis[this.slot]),
      this
    );
  }
  under(t, e) {
    const s = this.sys.data,
      i = this.o();
    return ((s[i + 16] = t.r), (s[i + 17] = t.g), (s[i + 18] = t.b), (s[i + 19] = e), this);
  }
  xray(t = !0) {
    return ((this.sys.data[this.o() + 7] = t ? 1 : 0), this);
  }
  delay(t) {
    const e = this.o();
    return ((this.sys.data[e + 8] += t), (this.sys.expire[this.slot] += t), this);
  }
  follow(t) {
    return ((this.sys.followId[this.slot] = t), this);
  }
  id() {
    return this.slot;
  }
}

class OI {
  mesh;
  xrayMesh;
  now = 0;
  resolve = null;
  data = new Float32Array(Ea * mr);
  expire = new Float64Array(Ea);
  followId = new Int32Array(Ea).fill(-1);
  baseAlpha = new Float32Array(Ea);
  baseY = new Float32Array(Ea).fill(0.06);
  vis = new Float32Array(Ea).fill(1);
  dirty = !1;
  used = new Uint8Array(Ea);
  mode = new Uint8Array(Ea);
  fadeRate = new Float32Array(Ea);
  hi = 0;
  pen;
  buffer;
  geo;
  mat;
  xrayMat;
  tmp = new dt();
  xrayCount = 0;
  fill = { value: 1 };
  hasMidBridge = { value: 0 };
  terrain = null;
  constructor() {
    this.pen = new UI(this);
    const t = new Cf(),
      gridN = 8,
      stride = gridN + 1,
      verts = new Float32Array(stride * stride * 3),
      inds = [];
    for (let iz = 0, p = 0; iz <= gridN; iz++) {
      const gz = -1 + (2 * iz) / gridN;
      for (let ix = 0; ix <= gridN; ix++) {
        verts[p++] = -1 + (2 * ix) / gridN;
        verts[p++] = 0;
        verts[p++] = gz;
      }
    }
    for (let iz = 0; iz < gridN; iz++) {
      for (let ix = 0; ix < gridN; ix++) {
        const v00 = iz * stride + ix,
          v10 = v00 + 1,
          v01 = v00 + stride,
          v11 = v01 + 1;
        inds.push(v00, v01, v11, v00, v11, v10);
      }
    }
    (t.setAttribute("position", new On(verts, 3)), t.setIndex(inds));
    const e = new rx(this.data, mr, 1);
    (e.setUsage(Pi),
      ["aA", "aB", "aT", "aC0", "aC1"].forEach((a, o) => t.setAttribute(a, new No(e, 4, o * 4))),
      (t.instanceCount = 0),
      (this.geo = t),
      (this.buffer = e));
    const s = { value: 0 },
      i = (a) => {
        const o = new An({
          uniforms: {
            uNow: s,
            uXray: { value: a ? 1 : 0 },
            uAlpha: { value: a ? 0.5 : 1 },
            uFill: this.fill,
            uHasMidBridge: this.hasMidBridge,
          },
          vertexShader: NI,
          fragmentShader: FI,
          polygonOffset: !0,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -3,
        });
        return (Bh(o), a && (o.depthFunc = ph), o);
      };
    ((this.mat = i(!1)),
      (this.xrayMat = i(!0)),
      (this.mesh = new Sn(t, this.mat)),
      (this.mesh.name = "fx.decals"),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = 5),
      (this.xrayMesh = new Sn(t, this.xrayMat)),
      (this.xrayMesh.name = "fx.decals.xray"),
      (this.xrayMesh.frustumCulled = !1),
      (this.xrayMesh.renderOrder = 5.5),
      (this.mesh.visible = !1),
      (this.xrayMesh.visible = !1));
  }
  alloc(t, e) {
    let s = 0;
    for (; s < Ea && this.used[s];) s++;
    if (s >= Ea) {
      let o = -1,
        r = 1 / 0;
      for (let l = 0; l < Ea; l++)
        this.mode[l] === 0 && this.expire[l] < r && ((r = this.expire[l]), (o = l));
      s = o < 0 ? 0 : o;
    }
    ((this.used[s] = 1), s >= this.hi && (this.hi = s + 1));
    const i = this.data,
      a = s * mr;
    return (
      i.fill(0, a, a + mr),
      (i[a + 1] = 0.06),
      (this.baseY[s] = 0.06),
      (i[a + 5] = 1),
      (i[a + 6] = t),
      (i[a + 8] = this.now),
      (i[a + 9] = e),
      (i[a + 12] = i[a + 13] = i[a + 14] = 1),
      (i[a + 15] = 1),
      (this.baseAlpha[s] = 1),
      (this.vis[s] = 1),
      (this.followId[s] = -1),
      (this.mode[s] = 0),
      (this.expire[s] = this.now + e),
      (this.dirty = !0),
      s
    );
  }
  add(t, e, s, i, a) {
    const o = this.alloc(t, a),
      r = o * mr;
    return (
      (this.data[r] = e),
      (this.data[r + 2] = s),
      (this.data[r + 3] = i),
      (this.pen.slot = o),
      this.pen
    );
  }
  hold(t, e = 0.12) {
    const s = this.alloc(t, zI);
    return (
      (this.mode[s] = 1),
      (this.vis[s] = e > 0 ? 0 : 1),
      (this.fadeRate[s] = e > 0 ? 1 / e : 0),
      (this.data[s * mr + 15] = 0),
      s
    );
  }
  at(t) {
    return ((this.pen.slot = t), this.pen);
  }
  release(t, e = 0.18) {
    if (!(t < 0 || !this.used[t] || this.mode[t] === 0)) {
      if (e <= 0) {
        this.free(t);
        return;
      }
      ((this.mode[t] = 2), (this.fadeRate[t] = 1 / e));
    }
  }
  free(t) {
    ((this.used[t] = 0), (this.mode[t] = 0), (this.followId[t] = -1));
    const e = t * mr;
    ((this.data[e + 3] = 0), (this.data[e + 7] = 0), (this.dirty = !0));
  }
  flush(t) {
    this.mat.uniforms.uNow.value = this.now;
    const tr = this.terrain,
      hasElev = !!(tr && tr.hasElevation && tr.elevationAt);
    this.hasMidBridge.value = tr && tr.hasMidBridge ? 1 : 0;
    const e = this.data;
    let s = 0,
      i = 0;
    for (let a = 0; a < this.hi; a++) {
      if (!this.used[a]) continue;
      const o = a * mr,
        r = this.mode[a];
      if (r === 0) {
        if (this.now >= this.expire[a]) {
          this.free(a);
          continue;
        }
      } else {
        const c = r === 1 ? 1 : 0;
        let f = this.vis[a];
        if (f !== c) {
          const d = this.fadeRate[a] > 0 ? this.fadeRate[a] * t : 1;
          ((f = c > f ? Math.min(1, f + d) : Math.max(0, f - d)),
            (this.vis[a] = f),
            (e[o + 15] = this.baseAlpha[a] * f),
            (this.dirty = !0));
        }
        if (r === 2 && f <= 0) {
          this.free(a);
          continue;
        }
      }
      const l = this.followId[a];
      l >= 0 &&
        this.resolve &&
        this.resolve(l, this.tmp) &&
        ((e[o] = this.tmp.x), (e[o + 2] = this.tmp.z), (this.dirty = !0));
      if (hasElev) {
        const wy = this.baseY[a] + Math.max(0, tr.elevationAt(e[o], e[o + 2]));
        if (Math.abs(e[o + 1] - wy) > 1e-4) ((e[o + 1] = wy), (this.dirty = !0));
      }
      (e[o + 7] > 0.5 && i++, (s = a + 1));
    }
    ((this.hi = s),
      (this.xrayCount = i),
      (this.geo.instanceCount = s),
      (this.mesh.visible = s > 0),
      (this.xrayMesh.visible = i > 0),
      this.dirty &&
        ((this.buffer.updateRanges.length = 0), (this.buffer.needsUpdate = !0), (this.dirty = !1)));
  }
  setFill(t) {
    this.fill.value = t;
  }
  get activeCount() {
    let t = 0;
    for (let e = 0; e < this.hi; e++) t += this.used[e];
    return t;
  }
  get xrayActive() {
    return this.xrayCount;
  }
  clear() {
    for (let t = 0; t < Ea; t++) this.used[t] && this.free(t);
    this.hi = 0;
  }
  dispose() {
    (this.geo.dispose(), this.mat.dispose(), this.xrayMat.dispose());
  }
}

function BI(n, t = !1) {
  const e = n[0].index !== null,
    s = new Set(Object.keys(n[0].attributes)),
    i = new Set(Object.keys(n[0].morphAttributes)),
    a = {},
    o = {},
    r = n[0].morphTargetsRelative,
    l = new Bn();
  let c = 0;
  for (let f = 0; f < n.length; ++f) {
    const d = n[f];
    let h = 0;
    if (e !== (d.index !== null))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            f +
            ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.",
        ),
        null
      );
    for (const u in d.attributes) {
      if (!s.has(u))
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              f +
              '. All geometries must have compatible attributes; make sure "' +
              u +
              '" attribute exists among all geometries, or in none of them.',
          ),
          null
        );
      (a[u] === void 0 && (a[u] = []), a[u].push(d.attributes[u]), h++);
    }
    if (h !== s.size)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            f +
            ". Make sure all geometries have the same number of attributes.",
        ),
        null
      );
    if (r !== d.morphTargetsRelative)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            f +
            ". .morphTargetsRelative must be consistent throughout all geometries.",
        ),
        null
      );
    for (const u in d.morphAttributes) {
      if (!i.has(u))
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              f +
              ".  .morphAttributes must be consistent throughout all geometries.",
          ),
          null
        );
      (o[u] === void 0 && (o[u] = []), o[u].push(d.morphAttributes[u]));
    }
    if (t) {
      let u;
      if (e) u = d.index.count;
      else if (d.attributes.position !== void 0) u = d.attributes.position.count;
      else
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              f +
              ". The geometry must have either an index or a position attribute",
          ),
          null
        );
      (l.addGroup(c, u, f), (c += u));
    }
  }
  if (e) {
    let f = 0;
    const d = [];
    for (let h = 0; h < n.length; ++h) {
      const u = n[h].index;
      for (let m = 0; m < u.count; ++m) d.push(u.getX(m) + f);
      f += n[h].attributes.position.count;
    }
    l.setIndex(d);
  }
  for (const f in a) {
    const d = _b(a[f]);
    if (!d)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " +
            f +
            " attribute.",
        ),
        null
      );
    l.setAttribute(f, d);
  }
  for (const f in o) {
    const d = o[f][0].length;
    if (d === 0) break;
    ((l.morphAttributes = l.morphAttributes || {}), (l.morphAttributes[f] = []));
    for (let h = 0; h < d; ++h) {
      const u = [];
      for (let x = 0; x < o[f].length; ++x) u.push(o[f][x][h]);
      const m = _b(u);
      if (!m)
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " +
              f +
              " morphAttribute.",
          ),
          null
        );
      l.morphAttributes[f].push(m);
    }
  }
  return l;
}

function _b(n) {
  let t,
    e,
    s,
    i = -1,
    a = 0;
  for (let c = 0; c < n.length; ++c) {
    const f = n[c];
    if ((t === void 0 && (t = f.array.constructor), t !== f.array.constructor))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.",
        ),
        null
      );
    if ((e === void 0 && (e = f.itemSize), e !== f.itemSize))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.",
        ),
        null
      );
    if ((s === void 0 && (s = f.normalized), s !== f.normalized))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.",
        ),
        null
      );
    if ((i === -1 && (i = f.gpuType), i !== f.gpuType))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.",
        ),
        null
      );
    a += f.count * e;
  }
  const o = new t(a),
    r = new On(o, e, s);
  let l = 0;
  for (let c = 0; c < n.length; ++c) {
    const f = n[c];
    if (f.isInterleavedBufferAttribute) {
      const d = l / e;
      for (let h = 0, u = f.count; h < u; h++)
        for (let m = 0; m < e; m++) {
          const x = f.getComponent(h, m);
          r.setComponent(h + d, m, x);
        }
    } else o.set(f.array, l);
    l += f.count * e;
  }
  return (i !== void 0 && (r.gpuType = i), r);
}

const oe = Math.PI * 2,
  HI = (n) => (n < 0 ? 0 : n > 1 ? 1 : n),
  $I = (n, t, e) => {
    const s = HI((e - n) / (t - n));
    return s * s * (3 - 2 * s);
  },
  wb = (n, t = 1.70158) => {
    const e = n - 1;
    return 1 + e * e * ((t + 1) * e + t);
  };

class XM {
  s;
  constructor(t = 49734321) {
    this.s = t >>> 0 || 1;
  }
  seed(t) {
    this.s = t >>> 0 || 1;
  }
  next() {
    let t = this.s;
    return (
      (t ^= t << 13),
      (t >>>= 0),
      (t ^= t >>> 17),
      (t ^= t << 5),
      (t >>>= 0),
      (this.s = t),
      t / 4294967296
    );
  }
  range(t, e) {
    return t + (e - t) * this.next();
  }
  signed() {
    return this.next() * 2 - 1;
  }
  int(t) {
    return Math.floor(this.next() * t);
  }
  chance(t) {
    return this.next() < t;
  }
}

const Lt = (n) => new Ut(n),
  ws = {
    panyue: {
      glow: Lt(16749080),
      hot: Lt(16761934),
      deep: Lt(14243850),
      accent: Lt(15906650),
      dark: Lt(3023384),
    },
    chijin: {
      glow: Lt(0xe62238),
      hot: Lt(0xf4f8ff),
      deep: Lt(0x3b1822),
      accent: Lt(0xc8daf0),
      dark: Lt(0x140b10),
    },
    xingli: {
      glow: Lt(0x5cc8ff),
      hot: Lt(0xf0fbff),
      deep: Lt(0x164a8a),
      accent: Lt(0xa6e3ff),
      dark: Lt(0x081a30),
    },
    fengling: {
      glow: Lt(0x2d9bff),
      hot: Lt(0xffffff),
      deep: Lt(0x1046a8),
      accent: Lt(0xffd53d),
      dark: Lt(0x0d1526),
    },
    yeque: {
      glow: Lt(9067760),
      hot: Lt(15266047),
      deep: Lt(3811960),
      accent: Lt(12577250),
      dark: Lt(920086),
    },
    mushroom: {
      glow: Lt(12885247),
      hot: Lt(15720703),
      deep: Lt(5972410),
      accent: Lt(10967295),
      dark: Lt(2031134),
    },
    niumo: {
      glow: Lt(16734751),
      hot: Lt(16765066),
      deep: Lt(9382418),
      accent: Lt(16751164),
      dark: Lt(2826525),
    },
    xuesong: {
      glow: Lt(8317120),
      hot: Lt(16114842),
      deep: Lt(2452312),
      accent: Lt(14262859),
      dark: Lt(1124646),
    },
    stone: {
      glow: Lt(16764774),
      hot: Lt(16771770),
      deep: Lt(6445646),
      accent: Lt(15251772),
      dark: Lt(2893864),
    },
    scallion: {
      glow: Lt(7077752),
      hot: Lt(14024628),
      deep: Lt(1608742),
      accent: Lt(10940498),
      dark: Lt(736270),
    },
    paperboy: {
      glow: Lt(0xff3b30),
      hot: Lt(0xfff5e4),
      deep: Lt(0x2b1b24),
      accent: Lt(0xffbe3b),
      dark: Lt(0x161218),
    },
    maggot: {
      glow: Lt(12116043),
      hot: Lt(16768352),
      deep: Lt(7358498),
      accent: Lt(16107586),
      dark: Lt(3808784),
    },
    horseman: {
      glow: Lt(16755512),
      hot: Lt(16773316),
      deep: Lt(9583132),
      accent: Lt(15564082),
      dark: Lt(4136978),
    },
    cow: {
      glow: Lt(16750136),
      hot: Lt(16770456),
      deep: Lt(8539930),
      accent: Lt(15238442),
      dark: Lt(3809036),
    },
    monkey: {
      glow: Lt(16760372),
      hot: Lt(16774272),
      deep: Lt(10891544),
      accent: Lt(16768048),
      dark: Lt(4858638),
    },
    slime: {
      glow: Lt(16769080),
      hot: Lt(16776104),
      deep: Lt(12881420),
      accent: Lt(16773216),
      dark: Lt(6177544),
    },
    magnet: {
      glow: Lt(5032432),
      hot: Lt(16736344),
      deep: Lt(2450411),
      accent: Lt(16768074),
      dark: Lt(2697556),
    },
    doll: {
      glow: Lt(16759876),
      hot: Lt(16771456),
      deep: Lt(11495962),
      accent: Lt(5954559),
      dark: Lt(4858394),
    },
    skeleton: {
      glow: Lt(7927260),
      hot: Lt(16183516),
      deep: Lt(2648936),
      accent: Lt(16767083),
      dark: Lt(1780528),
    },
    dungbeetle: {
      glow: Lt(14526276),
      hot: Lt(16768384),
      deep: Lt(7621414),
      accent: Lt(11391818),
      dark: Lt(3810838),
    },
  },
  W = {
    white: Lt(16777215),
    warm: Lt(16764784),
    spark: Lt(16757810),
    sparkDeep: Lt(16732688),
    magic: Lt(6079743),
    magicDeep: Lt(3824895),
    crit: Lt(16765498),
    critDeep: Lt(16730640),
    heal: Lt(8257440),
    healDeep: Lt(3133552),
    gold: Lt(16765002),
    goldDeep: Lt(15768096),
    goldHot: Lt(16769658),
    dust: Lt(12101256),
    dustDark: Lt(8022614),
    rock: Lt(9076854),
    smoke: Lt(4867664),
    smokeDark: Lt(2499628),
    ember: Lt(16742972),
    frost: Lt(9428223),
    frostDeep: Lt(5217535),
    shadow: Lt(1182752),
    red: Lt(16728112),
    redDeep: Lt(11540504),
    blue: Lt(4890879),
    blueDeep: Lt(2121952),
    green: Lt(10354554),
    poison: Lt(12120160),
    poisonDeep: Lt(5216812),
    black: Lt(0),
    greenDeep: Lt(2058796),
    amber: Lt(16761418),
    violet: Lt(10514687),
    violetHot: Lt(14731519),
    violetDeep: Lt(2758232),
    abyssCyan: Lt(8384736),
    frostHot: Lt(14218495),
    emberHot: Lt(16765562),
    spore: Lt(14215328),
    moth: Lt(9433312),
    earth: Lt(10124376),
    earthDark: Lt(6179382),
    bronze: Lt(14723144),
    stringGold: Lt(16769696),
    plume: Lt(16513780),
    sand: Lt(14206106),
    sandDark: Lt(11048050),
    grass: Lt(11059296),
    grassDark: Lt(7309882),
    stone: Lt(13683908),
    stoneDark: Lt(9078400),
    silk: Lt(15787724),
    silkDark: Lt(12101246),
    cinnabar: Lt(13120042),
    ink: Lt(920086),
  },
  Mb = [
    { glow: Lt(Yt.blue.glow), hot: Lt(9226495), deep: Lt(Yt.blue.dark) },
    { glow: Lt(Yt.red.glow), hot: Lt(16752752), deep: Lt(Yt.red.dark) },
    { glow: Lt(Yt.neutral.glow), hot: Lt(16769162), deep: Lt(Yt.neutral.dark) },
  ];

function Fa(n) {
  const t = (n === 0 || n === 1) && globalThis.__sfFlipTeams ? 1 - n : n;
  return Mb[t] ?? Mb[2];
}

const qe = {
    pillar: 0,
    sphere: 1,
    slash: 2,
    diamond: 3,
    arrow: 4,
    cone: 6,
    hoop: 7,
    spike: 8,
    rock: 9,
    breath: 10,
    dagger: 11,
    shield: 12,
    glob: 13,
    needle: 14,
    snowHerb: 15,
    cursor: 16,
    pixelCube: 17,
    talisman: 18,
    origamiCrane: 19,
    paperDoll: 20,
    axeShard: 21,
    parcel: 22,
  },
  Gg = new Set([qe.spike, qe.rock, qe.parcel]),
  sn = {
    plain: 0,
    rim: 1,
    core: 2,
    pillar: 3,
    slash: 4,
    hex: 5,
    vortex: 6,
    solid: 7,
    hoop: 8,
    breath: 9,
    plate: 10,
    slime: 11,
  },
  kb = { 0: 48, 1: 96, 2: 64, 3: 96, 4: 48, 5: 24, 6: 32, 7: 64, 8: 96, 9: 64, 10: 4, 11: 24, 12: 24, 13: 80, 14: 80, 15: 64, 16: 96, 17: 128, 18: 96, 19: 32, 20: 16, 21: 64, 22: 32 },
  GI = 640,
  VI = `
uniform float uNow;
attribute vec4 aTint;
attribute vec4 aFxp;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vView;
varying vec3 vObj;
varying vec3 vColor;
varying vec4 vTint;
varying vec4 vFxp;
void main() {
  if (aTint.a <= 0.0) {
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
    return;
  }
  vec3 pos = position;
  if (floor(aFxp.x + 0.001) > 10.5) {
    float sd = aFxp.y * 23.0;
    float w1 = sin(uNow * 11.5 + pos.x * 5.2 + sd) * 0.085;
    float w2 = cos(uNow * 8.4 + pos.y * 6.4 - pos.z * 5.1 + sd * 0.7) * 0.065;
    pos += normal * (w1 + w2);
    pos.y -= (1.0 - smoothstep(-0.2, 0.9, pos.x)) * 0.08 * sin(uNow * 9.0 + sd);
  }
  vUv = uv;
  vObj = pos;
  vColor = color;
  vTint = aTint;
  vFxp = aFxp;
  mat3 m = mat3(instanceMatrix);
  // 非均匀缩放下的法线：按各轴缩放平方修正
  vec3 s2 = vec3(dot(m[0], m[0]), dot(m[1], m[1]), dot(m[2], m[2]));
  vNormal = normalize(mat3(viewMatrix) * (m * (normal / max(s2, vec3(1e-8)))));
  vec4 mv = viewMatrix * (instanceMatrix * vec4(pos, 1.0));
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`,
  WI = `
uniform float uNow;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vView;
varying vec3 vObj;
varying vec3 vColor;
varying vec4 vTint;
varying vec4 vFxp;
${Vl}
${zf}
const float PI = 3.14159265;
float hexEdge(vec2 p) {
  const vec2 s = vec2(1.0, 1.7320508);
  vec2 a = mod(p, s) - s * 0.5;
  vec2 b = mod(p - s * 0.5, s) - s * 0.5;
  vec2 g = abs(dot(a, a) < dot(b, b) ? a : b);
  float d = max(dot(g, s * 0.5), g.x);
  return smoothstep(0.4, 0.485, d);
}
void main() {
  float mode = floor(vFxp.x + 0.001);
  float fxAdd = clamp((vFxp.x - mode) / 0.9, 0.0, 1.0);
  float seed = vFxp.y;
  float pr = vFxp.z;
  float k = vFxp.w;
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vView);
  float ndv = abs(dot(N, V));
  vec3 c = vTint.rgb * vColor;
  float a = vTint.a;
  float hot = 0.0;
  if (mode < 0.5) {
  } else if (mode < 1.5) {
    a *= min(1.0, pow(1.0 - ndv, k) * 2.2 + 0.08);
  } else if (mode < 2.5) {
    float f = pow(ndv, k);
    a *= f;
    hot = f * f * f * 0.6;
  } else if (mode < 3.5) {
    float n = fbm(vec2(vUv.x * 18.0 + seed * 31.0, vUv.y * 2.5 - uNow * 1.8));
    float fall = pow(max(0.0, 1.0 - vUv.y), k);
    a *= min(1.0, fall * (0.55 + 0.9 * n) * (0.45 + 0.55 * ndv) * 2.2) * smoothstep(0.0, 0.03, vUv.y);
    hot = fall * fall * fall * 0.3;
  } else if (mode < 4.5) {
    float v = vUv.y;
    float u = vUv.x;
    float prof = pow(v, 1.5) * (1.0 - smoothstep(0.94, 1.0, v));
    // k = 可见弧长占整段弧的比例(1 = 全弧 2.5 弧度)：按技能的扇形角裁剪
    float uu = clamp((u - 0.5) / max(k, 0.05) + 0.5, 0.0, 1.0);
    float ends = pow(max(0.0, sin(uu * PI)), 0.6);
    u = uu;
    float sw = 1.0;
    if (pr >= 0.0) {
      float h = pr * 1.8;
      sw = (1.0 - smoothstep(h - 0.06, h, u)) * smoothstep(h - 1.0, h - 0.25, u);
    }
    a *= prof * ends * sw * 1.9;
    hot = pow(v, 7.0) * ends * sw * 1.2;
  } else if (mode < 5.5) {
    vec3 d = normalize(vObj);
    vec2 hp = vec2(atan(d.z, d.x) * 2.6, asin(clamp(d.y, -1.0, 1.0)) * 3.6);
    float rim = pow(1.0 - ndv, 2.4);
    float pulse = 0.5 + 0.5 * sin(uNow * 3.0 - d.y * 5.0 + seed * 6.0);
    float cell = hexEdge(hp * 1.5);
    a *= min(1.0, rim * 1.35 + cell * (0.3 + 0.3 * pulse) * (0.5 + 0.5 * rim) + 0.07);
    hot = rim * rim * 0.3;
  } else if (mode < 6.5) {
    float n = fbm(vec2(vUv.x * 5.0 + vUv.y * k - uNow * 1.6, vUv.y * 3.0 - uNow * 2.2) + seed * 9.0);
    float th = mix(0.2, 1.0, pr);
    float body = smoothstep(th - 0.12, th + 0.18, n + (1.0 - vUv.y) * 0.5);
    a *= min(1.0, body * smoothstep(0.0, 0.08, vUv.y) * pow(max(0.0, 1.0 - vUv.y), 0.5) * (0.55 + 0.45 * ndv) * 1.4);
    hot = body * (1.0 - vUv.y) * 0.25;
  } else if (mode < 7.5) {
    float l = 0.55 + 0.45 * max(0.0, dot(N, normalize(vec3(-0.3, 0.8, 0.5))));
    c = c * l + vTint.rgb * pow(1.0 - ndv, 2.5) * 0.45;
  } else if (mode < 8.5) {
    float prof = sin(vUv.y * PI);
    a *= min(1.0, prof * prof * 2.0);
    hot = pow(prof, 6.0) * 0.5;
  } else if (mode < 9.5) {
    // 吐息：两层反向滚动的噪声沿锥体流出；越往外越稀、边缘被侵蚀，收尾时整体由根部向外溶解
    float u = vUv.x;
    float w = vUv.y;
    float t1 = uNow * k;
    float n1 = fbm(vec2(u * 3.2 - t1, w * 7.0 + seed * 13.0));
    float n2 = fbm(vec2(u * 6.5 - t1 * 1.6 + 3.1, w * 13.0 - t1 * 0.4 + seed * 5.0));
    float n = n1 * 0.65 + n2 * 0.5;
    float th = mix(0.3, 0.85, u) + pr * 0.9 * (1.0 - u * 0.3);
    float body = smoothstep(th - 0.1, th + 0.14, n + (1.0 - u) * 0.3);
    // 丝缕：沿流动方向拉长的细纹，让气流有方向感
    float wisp = 0.4 + 0.6 * smoothstep(0.3, 0.7, fbm(vec2(u * 1.5 - t1 * 1.3, w * 22.0 + seed * 3.0)));
    float ends = smoothstep(0.0, 0.06, u) * (1.0 - smoothstep(0.75, 1.0, u + (n2 - 0.5) * 0.3));
    a *= min(1.0, body * wisp * ends * (0.25 + 0.75 * ndv) * 1.25);
    // 根部青白，向外过渡到本色
    float root = 1.0 - smoothstep(0.0, 0.45, u);
    float m0 = max(c.r, max(c.g, c.b));
    c = mix(c, vec3(0.82, 1.0, 1.0) * m0 * 1.25, root * 0.85);
    hot = root * root * body * 0.6;
  } else if (mode < 10.5) {
    // 盾影：uv.x 横跨盾面、uv.y 沿长轴，四条边就是 0 / 1；包边亮、盾面淡，中央一枚盾鼻
    float ex = abs(vUv.x * 2.0 - 1.0);
    float ey = abs(vUv.y * 2.0 - 1.0);
    float rim = max(smoothstep(0.7, 0.8, ex), smoothstep(0.85, 0.9, ey));
    float inner = max(1.0 - smoothstep(0.0, 0.06, abs(ex - 0.5)), 1.0 - smoothstep(0.0, 0.035, abs(ey - 0.7))) * step(ex, 0.56) * step(ey, 0.74);
    float bd = length(vec2((vUv.x - 0.5) * 0.62, vUv.y - 0.5));
    float boss = (1.0 - smoothstep(0.0, 0.028, abs(bd - 0.1))) + (1.0 - smoothstep(0.035, 0.055, bd));
    float sheen = pr >= 0.0 ? (1.0 - smoothstep(0.0, 0.16, abs(vUv.y + ex * 0.25 - mix(-0.25, 1.35, pr)))) : 0.0;
    float fill = k * (0.6 + 0.4 * max(ex, ey)) + sheen * 0.3;
    float line = min(1.0, rim + inner * 0.55 + boss * 0.85);
    a *= min(1.0, line + fill);
    // 盾面比包边暗一档：线是亮铜色，面是半透明的深铜；最外沿再压一道深色的轮廓线，亮地面上才托得住
    c *= mix(0.45, 1.0, min(1.0, line + sheen));
    float outl = max(smoothstep(0.93, 0.975, ex), smoothstep(0.965, 0.99, ey));
    c *= 1.0 - outl * 0.85;
    hot = (rim * 0.5 + boss * 0.35 + sheen * 0.4) * (1.0 - outl);
  } else {
    // 粘稠湿滑痰液：浑浊絮状粘液 + 泡泡鼓包 + 油亮湿反光，不走水晶发光感
    vec3 L = normalize(vec3(-0.35, 0.85, 0.45));
    vec3 H = normalize(L + V);
    float diff = 0.42 + 0.58 * max(0.0, dot(N, L));
    float spec = pow(max(0.0, dot(N, H)), 24.0);
    float fres = pow(1.0 - ndv, 2.2);
    float m1 = fbm(vec2(vObj.x * 3.4 - uNow * 2.2 + seed * 11.0, vObj.y * 4.2 + vObj.z * 3.6));
    float m2 = fbm(vec2(vObj.z * 5.8 + uNow * 1.4, vObj.x * 4.8 - vObj.y * 3.8 + seed * 7.0));
    float curd = smoothstep(0.32, 0.72, m1 * 0.65 + m2 * 0.5);
    float bub = smoothstep(0.68, 0.84, m2);
    vec3 deepMucus = c * vec3(0.42, 0.48, 0.24);
    vec3 palePus = mix(c * 1.28, vec3(0.95, 0.96, 0.62), 0.36);
    c = mix(deepMucus, palePus, curd) * diff;
    c += vec3(0.92, 0.98, 0.78) * (spec * 0.85 + bub * 0.24 + fres * 0.22);
    // 中心浑浊实心、薄边缘半透粘膜
    a *= mix(0.68, 0.98, smoothstep(0.05, 0.55, ndv + curd * 0.35));
    hot = spec * 0.32;
  }
  float fxA = min(1.0, a);
  if (fxA < 0.004) discard;
  vec3 fxC = c * (1.0 + hot * 0.7) + vec3(hot * 0.3 * max(c.r, max(c.g, c.b)));
  // §7.1 亮度上限：大面积的壳 / 柱 / 罩 / 漩涡 / 吐息主体 ≤0.9(白热部分放宽到 1.6)，线状的斩弧 / 环箍 / 盾影 ≤1.6，
  // 小弹体与实体交给输出段的全局上限(3.2)
  float capL = mode > 10.5 ? 2.4 : (mode > 0.5 && mode < 1.5) || (mode > 2.5 && mode < 3.5) || (mode > 4.5 && mode < 6.5) || (mode > 8.5 && mode < 9.5) ? 0.9 + 0.7 * min(1.0, hot * 2.0) : (mode > 3.5 && mode < 4.5) || (mode > 7.5 && mode < 8.5) || mode > 9.5 ? 1.6 : 8.0;
  float capM = max(fxC.r, max(fxC.g, fxC.b));
  float capK = capL * 0.7;
  if (capM > capK) fxC *= (capK + (capM - capK) / (1.0 + (capM - capK) / (capL - capK))) / capM;
  ${gx}
}
`;

class Sb {
  alive = !1;
  shape = 0;
  mode = 0;
  t0 = 0;
  life = 1;
  manual = !1;
  x = 0;
  y = 0;
  z = 0;
  vx = 0;
  vy = 0;
  vz = 0;
  gravity = 0;
  sx0 = 1;
  sy0 = 1;
  sz0 = 1;
  sx1 = 1;
  sy1 = 1;
  sz1 = 1;
  ease = 1;
  rx = 0;
  ry = 0;
  rz = 0;
  wx = 0;
  wy = 0;
  wz = 0;
  r = 1;
  g = 1;
  b = 1;
  a = 1;
  fadeIn = 0.08;
  fadeOut = 0.4;
  add = 1;
  k = 2;
  progress = -1;
  seed = 0;
  followId = -1;
  at(t, e, s) {
    return ((this.x = t), (this.y = e), (this.z = s), this);
  }
  vel(t, e, s, i = 0) {
    return ((this.vx = t), (this.vy = e), (this.vz = s), (this.gravity = i), this);
  }
  scale(t, e = t) {
    return ((this.sx0 = this.sy0 = this.sz0 = t), (this.sx1 = this.sy1 = this.sz1 = e), this);
  }
  scale3(t, e, s, i = t, a = e, o = s) {
    return (
      (this.sx0 = t),
      (this.sy0 = e),
      (this.sz0 = s),
      (this.sx1 = i),
      (this.sy1 = a),
      (this.sz1 = o),
      this
    );
  }
  rot(t, e, s) {
    return ((this.rx = t), (this.ry = e), (this.rz = s), this);
  }
  spin(t, e, s) {
    return ((this.wx = t), (this.wy = e), (this.wz = s), this);
  }
  color(t, e = 1, s = 1) {
    return ((this.r = t.r * e), (this.g = t.g * e), (this.b = t.b * e), (this.a = s), this);
  }
  fade(t, e) {
    return ((this.fadeIn = t), (this.fadeOut = e), this);
  }
  opt(t, e, s = this.ease) {
    return ((this.add = t), (this.k = e), (this.ease = s), this);
  }
  follow(t) {
    return ((this.followId = t), this);
  }
  delay(t) {
    return ((this.t0 += t), this);
  }
}

function Ll(n, t) {
  const e = n.getAttribute("position"),
    s = new Float32Array(e.count * 3);
  for (let i = 0; i < e.count; i++) s.set(t(e.getX(i), e.getY(i), e.getZ(i), i), i * 3);
  n.setAttribute("color", new On(s, 3));
}

function Il(n) {
  return (Ll(n, () => [1, 1, 1]), n);
}

function jI() {
  const e = [],
    s = [],
    i = [],
    a = [];
  for (let r = 0; r <= 28; r++) {
    const l = r / 28,
      c = (l - 0.5) * 2.5,
      f = 0.36 * Math.pow(Math.sin(Math.PI * l), 0.7) + 0.01;
    for (const [d, h] of [
      [1 - f, 0],
      [1, 1],
    ])
      (e.push(Math.cos(c) * d, 0, Math.sin(c) * d), s.push(l, h), i.push(0, 1, 0));
    if (r < 28) {
      const d = r * 2;
      a.push(d, d + 2, d + 1, d + 1, d + 2, d + 3);
    }
  }
  const o = new Bn();
  return (
    o.setAttribute("position", new Ae(e, 3)),
    o.setAttribute("uv", new Ae(s, 2)),
    o.setAttribute("normal", new Ae(i, 3)),
    o.setIndex(a),
    Il(o)
  );
}

function qI() {
  const t = [],
    e = [],
    s = [],
    i = [];
  for (let o = 0; o <= 40; o++) {
    const r = (o / 40) * Math.PI * 2;
    for (const [l, c] of [
      [0.72, 0],
      [1, 1],
    ])
      (t.push(Math.cos(r) * l, 0, Math.sin(r) * l), e.push(o / 40, c), s.push(0, 1, 0));
    if (o < 40) {
      const l = o * 2;
      i.push(l, l + 2, l + 1, l + 1, l + 2, l + 3);
    }
  }
  const a = new Bn();
  return (
    a.setAttribute("position", new Ae(t, 3)),
    a.setAttribute("uv", new Ae(e, 2)),
    a.setAttribute("normal", new Ae(s, 3)),
    a.setIndex(i),
    Il(a)
  );
}

function XI() {
  const n = [],
    t = new uf(0.03, 0.03, 1.45, 6, 1).toNonIndexed();
  (t.rotateZ(-Math.PI / 2), t.translate(-0.05, 0, 0), Ll(t, () => [0.82, 0.76, 0.62]), n.push(t));
  const e = new mm(0.11, 0.4, 6, 1).toNonIndexed();
  (e.rotateZ(-Math.PI / 2), e.translate(0.86, 0, 0), Ll(e, () => [1.5, 1.5, 1.5]), n.push(e));
  for (let i = 0; i < 3; i++) {
    const a = new Bn();
    (a.setAttribute(
      "position",
      new Ae(
        [-0.78, 0.03, 0, -0.42, 0.03, 0, -0.86, 0.19, 0, -0.78, 0.03, 0, -0.86, 0.19, 0, -0.42, 0.03, 0],
        3,
      ),
    ),
      a.setAttribute("normal", new Ae([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, -1], 3)),
      a.setAttribute("uv", new Ae(new Array(12).fill(0), 2)),
      a.rotateX((i * Math.PI * 2) / 3),
      Ll(a, () => [1.1, 1.1, 1.1]),
      n.push(a));
  }
  const s = BI(n, !1);
  for (const i of n) i.dispose();
  return s;
}

function YI() {
  const n = [],
    t = [],
    e = [],
    s = [],
    i = (o, r, l, c) => {
      for (const f of [1, -1]) {
        const d = f === 1 ? [o, l, r] : [o, r, l];
        for (const h of d) (n.push(h[0], f * 0.03, h[1]), t.push(0, f, 0), e.push(0, 0), s.push(c, c, c));
      }
    };
  for (let o = 0; o < 3; o++) {
    const r = (o * Math.PI * 2) / 3,
      l = (f, d) => [Math.cos(r + d) * f, Math.sin(r + d) * f],
      c = [0, 0];
    (i(c, l(0.34, -0.55), l(0.62, 0.05), 0.75),
      i(c, l(0.62, 0.05), l(0.3, 0.6), 0.6),
      i(l(0.34, -0.55), l(1, 0.42), l(0.62, 0.05), 1.5),
      i(l(0.62, 0.05), l(1, 0.42), l(0.72, 0.5), 1));
  }
  const a = new Bn();
  return (
    a.setAttribute("position", new Ae(n, 3)),
    a.setAttribute("normal", new Ae(t, 3)),
    a.setAttribute("uv", new Ae(e, 2)),
    a.setAttribute("color", new Ae(s, 3)),
    a
  );
}

function KI() {
  const e = [],
    s = [],
    i = [],
    a = [];
  for (let r = 0; r <= 10; r++) {
    const l = r / 10,
      c = l,
      f = 0.07 + 0.93 * Math.pow(l, 0.8);
    for (let d = 0; d <= 20; d++) {
      const h = d / 20,
        u = h * Math.PI * 2,
        m = Math.cos(u),
        x = Math.sin(u);
      e.push(c, m * f * 0.8, x * f);
      const p = new dt(-0.6, m, x).normalize();
      if ((i.push(p.x, p.y, p.z), s.push(l, h), r < 10 && d < 20)) {
        const g = r * 21 + d;
        a.push(g, g + 20 + 1, g + 1, g + 1, g + 20 + 1, g + 20 + 2);
      }
    }
  }
  const o = new Bn();
  return (
    o.setAttribute("position", new Ae(e, 3)),
    o.setAttribute("uv", new Ae(s, 2)),
    o.setAttribute("normal", new Ae(i, 3)),
    o.setIndex(a),
    Il(o)
  );
}

function ZI(n) {
  const t = [],
    e = [];
  for (const [i, a, o, r] of n) {
    t.push(...i, ...a, ...o);
    for (let l = 0; l < 3; l++) e.push(r, r, r * 1.04);
  }
  const s = new Bn();
  return (
    s.setAttribute("position", new Ae(t, 3)),
    s.setAttribute("uv", new Ae(new Array((t.length / 3) * 2).fill(0), 2)),
    s.setAttribute("color", new Ae(e, 3)),
    s.computeVertexNormals(),
    s
  );
}

function QI() {
  const t = [
      [0, 0.07],
      [0.08, 0.105],
      [0.3, 0.125],
      [0.6, 0.1],
      [0.85, 0.055],
      [1, 0],
    ],
    e = [];
  for (let i = 0; i < t.length - 1; i++) {
    const [a, o] = t[i],
      [r, l] = t[i + 1],
      c = 0.036 * (1 - a * 0.8),
      f = 0.036 * (1 - r * 0.8);
    for (const d of [1, -1])
      for (const h of [1, -1]) {
        const u = [a + -0.3, d * c, 0],
          m = [r + -0.3, d * f, 0],
          x = [a + -0.3, 0, h * o],
          p = [r + -0.3, 0, h * l],
          g = d > 0 ? (h > 0 ? 1.55 : 1.15) : h > 0 ? 0.95 : 0.75;
        d * h > 0 ? e.push([u, x, m, g], [m, x, p, g]) : e.push([u, m, x, g], [m, p, x, g]);
      }
  }
  const s = (i, a, o, r, l) => {
    const c = (f) => [(f & 1 ? a : i) + -0.3, f & 2 ? o : -o, f & 4 ? r : -r];
    for (const [f, d, h, u, m] of [
      [0, 1, 3, 2, 0.8],
      [4, 6, 7, 5, 1],
      [0, 4, 5, 1, 0.6],
      [2, 3, 7, 6, 1.2],
      [0, 2, 6, 4, 0.7],
      [1, 5, 7, 3, 0.9],
    ])
      e.push([c(f), c(d), c(h), l * m], [c(f), c(h), c(u), l * m]);
  };
  return (
    s(-0.045, 0.02, 0.032, 0.16, 0.62),
    s(-0.42, -0.045, 0.034, 0.04, 0.2),
    s(-0.5, -0.42, 0.05, 0.07, 0.55),
    ZI(e)
  );
}

const JI = [0.15, 0.045, 0.085, 0.1, 0.08, 0.02, -0.13],
  tP = [-0.045, -0.03, -0.012, 0, 0.012, 0.045, 0.14];

function Tb(n, t) {
  const e = Math.min(1, Math.max(0, t)) * (n.length - 1),
    s = Math.min(n.length - 2, Math.floor(e));
  return (n[s] + (n[s + 1] - n[s]) * (e - s)) / 1.45;
}

function eP() {
  const s = [],
    i = [],
    a = [],
    o = [];
  for (let l = 0; l <= 8; l++) {
    const c = l / 8;
    for (let f = 0; f <= 12; f++) {
      const d = f / 12,
        h = Math.abs(d * 2 - 1),
        u = 0.31 * (0.93 + 0.07 * Math.cos(c * Math.PI * 2)),
        m = (d * 2 - 1) * u,
        x = 0.031 + Tb(tP, h),
        p = 0.897 + Tb(JI, h),
        g = x + (p - x) * c;
      if ((s.push(-0.075 * (m / 0.31) * (m / 0.31), g, m), i.push(d, c), a.push(1, 0, 0), f < 12 && l < 8)) {
        const y = l * 13 + f;
        o.push(y, y + 1, y + 12 + 1, y + 1, y + 12 + 2, y + 12 + 1);
      }
    }
  }
  const r = new Bn();
  return (
    r.setAttribute("position", new Ae(s, 3)),
    r.setAttribute("uv", new Ae(i, 2)),
    r.setAttribute("normal", new Ae(a, 3)),
    r.setIndex(o),
    Il(r)
  );
}

function YM(n, t) {
  const e = n.getAttribute("position"),
    s = new Uint8Array(e.count * 4);
  for (let i = 0; i < e.count; i++)
    ((s[i * 4 + 1] = Math.max(0, Math.min(1, t(e.getX(i), e.getY(i), e.getZ(i)))) * 255),
      (s[i * 4 + 3] = 255));
  n.setAttribute("aFx", new On(s, 4, !0));
}

function nP() {
  const n = new mm(0.5, 1, 5, 2);
  n.translate(0, 0.5, 0);
  const t = n.getAttribute("position");
  for (let s = 0; s < t.count; s++) {
    const i = t.getY(s);
    if (i > 0.02 && i < 0.98) {
      const a = Math.round(t.getX(s) * 100),
        o = Math.round(t.getZ(s) * 100);
      (t.setX(s, t.getX(s) * (0.8 + 0.5 * nn(a, o, 5))), t.setZ(s, t.getZ(s) * (0.8 + 0.5 * nn(a, o, 9))));
    }
  }
  const e = n.toNonIndexed();
  return (
    n.dispose(),
    e.computeVertexNormals(),
    Ll(e, (s, i) => {
      const a = Math.max(0, (i - 0.5) / 0.5);
      return [0.15 + 0.85 * a, 0.125 + 0.42 * a, 0.11 - 0.02 * a];
    }),
    YM(e, (s, i) => Math.max(0, (i - 0.55) / 0.45) * 0.55),
    e
  );
}

function sP() {
  const n = new ke(31),
    t = new sx(1, 0),
    e = new Map(),
    s = t.getAttribute("position");
  for (let i = 0; i < s.count; i++) {
    const a = `${s.getX(i).toFixed(3)},${s.getY(i).toFixed(3)},${s.getZ(i).toFixed(3)}`;
    let o = e.get(a);
    if (!o) {
      const r = n.range(0.62, 1.12);
      ((o = [s.getX(i) * r, s.getY(i) * r * 0.82, s.getZ(i) * r]), e.set(a, o));
    }
    s.setXYZ(i, o[0], o[1], o[2]);
  }
  return (
    t.computeVertexNormals(),
    Ll(t, (i, a, o, r) => {
      const l = 0.14 + 0.05 * (((r / 3) | 0) % 3) + a * 0.03;
      return [l * 1.04, l, l * 0.94];
    }),
    YM(t, () => 0),
    t
  );
}

function iP() {
  const n = new ix(1, 0);
  return (
    n.scale(1, 0.36, 0.36),
    n.computeVertexNormals(),
    Ll(n, (t) => {
      const e = 0.75 + 0.5 * Math.max(0, t);
      return [e, e, e];
    }),
    n
  );
}

const Eb = new Ri(),
  Ab = new sa(0, 0, 0, "YZX"),
  gc = new dt(),
  Rb = new dt(),
  Cb = new Ke(),
  Lb = new Ut();

function gGlob() {
  // 不规则粘稠拉丝痰团：前粗后细拉长黏丝 + 凹凸不平的恶心肉瘤鼓包 + 下坠肚皮
  const g = new xm(1, 22, 16);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const lump =
      1 +
      0.22 * Math.sin(x * 5.2 + z * 4.7) +
      0.16 * Math.cos(y * 6.3 - x * 4.1) +
      0.1 * Math.sin(z * 8.1 + y * 7.2) +
      0.08 * Math.cos((x + y + z) * 9.5);
    // 沿飞行正方向(+X)前半段敦实鼓胀，后半段(-X)拉出细长粘液丝
    if (x < 0) {
      const t = Math.min(1, -x);
      const pinch = Math.max(0.14, 1 - t * 0.82);
      x = x * (1.55 + 0.35 * t);
      y = y * pinch * lump - t * 0.14;
      z = z * pinch * lump + Math.sin(t * 7.5) * 0.08;
    } else {
      x = x * 0.96 * lump;
      y = y * 0.84 * lump - (y < 0 ? 0.1 : 0);
      z = z * 0.88 * lump;
    }
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  Ll(g, (x, y, z) => {
    const m = 0.72 + 0.28 * Math.sin(x * 4.3 + y * 5.1) * Math.cos(z * 4.7);
    const tail = x < -0.3 ? 0.85 : 1.05;
    return [m * tail * 1.04, m * tail * 1.0, m * tail * 0.78];
  });
  return g;
}

function gNeedle() {
  // 天冬宝专属 · 寒玉银针（前锐后柄 + 冰晶四瓣护环，沿 +X 轴飞行）
  const parts = [];
  const tip = new mm(0.056, 0.82, 6, 1).toNonIndexed();
  tip.rotateZ(-Math.PI / 2);
  tip.translate(0.56, 0, 0);
  Ll(tip, (x) => (x > 0.65 ? [1.62, 1.68, 1.75] : [1.3, 1.48, 1.65]));
  parts.push(tip);
  const shaft = new uf(0.036, 0.044, 0.72, 6, 1).toNonIndexed();
  shaft.rotateZ(-Math.PI / 2);
  shaft.translate(-0.2, 0, 0);
  Ll(shaft, () => [0.95, 1.24, 1.48]);
  parts.push(shaft);
  const handle = new uf(0.068, 0.058, 0.34, 6, 1).toNonIndexed();
  handle.rotateZ(-Math.PI / 2);
  handle.translate(-0.7, 0, 0);
  Ll(handle, () => [0.62, 1.12, 1.52]);
  parts.push(handle);
  const pommel = new mm(0.088, 0.16, 6, 1).toNonIndexed();
  pommel.rotateZ(Math.PI / 2);
  pommel.translate(-0.92, 0, 0);
  Ll(pommel, () => [1.32, 1.5, 1.68]);
  parts.push(pommel);
  for (let i = 0; i < 4; i++) {
    const fin = new mm(0.05, 0.24, 4, 1).toNonIndexed();
    fin.rotateX((i * Math.PI) / 2);
    fin.rotateZ(0.45);
    fin.translate(-0.56, 0, 0);
    Ll(fin, () => [0.86, 1.32, 1.58]);
    parts.push(fin);
  }
  const merged = BI(parts, !1);
  for (const g of parts) g.dispose();
  return merged;
}

function gSnowHerb() {
  // 天冬宝专属 · 3D 六瓣冰草雪花结晶（立体棱面雪瓣 + 冰露核心）
  const pos = [],
    col = [];
  const pushTri = (a, b, c, ca, cb, cc) => {
    pos.push(...a, ...b, ...c);
    col.push(...ca, ...cb, ...cc);
  };
  const cTip = [1.45, 1.55, 1.6],
    cMid = [0.68, 1.32, 1.35],
    cIn = [0.35, 0.92, 1.05],
    cCore = [1.35, 1.55, 1.48];
  for (let i = 0; i < 6; i++) {
    const a0 = (i * Math.PI) / 3,
      al = a0 - 0.22,
      ar = a0 + 0.22;
    const p0 = [0, 0.16, 0],
      p0b = [0, -0.14, 0],
      pTip = [Math.cos(a0), 0.0, Math.sin(a0)],
      pRidge = [Math.cos(a0) * 0.56, 0.11, Math.sin(a0) * 0.56],
      pRidgeB = [Math.cos(a0) * 0.56, -0.09, Math.sin(a0) * 0.56],
      pL = [Math.cos(al) * 0.5, 0.0, Math.sin(al) * 0.5],
      pR = [Math.cos(ar) * 0.5, 0.0, Math.sin(ar) * 0.5];
    pushTri(p0, pL, pRidge, cCore, cIn, cMid);
    pushTri(p0, pRidge, pR, cCore, cMid, cIn);
    pushTri(pRidge, pL, pTip, cMid, cIn, cTip);
    pushTri(pRidge, pTip, pR, cMid, cTip, cIn);
    pushTri(p0b, pRidgeB, pL, cCore, cMid, cIn);
    pushTri(p0b, pR, pRidgeB, cCore, cIn, cMid);
    pushTri(pRidgeB, pTip, pL, cMid, cTip, cIn);
    pushTri(pRidgeB, pR, pTip, cMid, cIn, cTip);
    // 两侧小雪晶侧刺
    for (const sgn of [-1, 1]) {
      const ab = a0 + sgn * 0.42,
        bBase = [Math.cos(a0) * 0.58, 0.03, Math.sin(a0) * 0.58],
        bOut = [Math.cos(ab) * 0.84, 0.0, Math.sin(ab) * 0.84],
        bIn = [Math.cos(a0) * 0.72, 0.0, Math.sin(a0) * 0.72];
      if (sgn > 0) pushTri(bBase, bIn, bOut, cMid, cTip, cTip);
      else pushTri(bBase, bOut, bIn, cMid, cTip, cTip);
    }
  }
  const g = new Bn();
  g.setAttribute("position", new Ae(pos, 3));
  g.setAttribute("uv", new Ae(new Array((pos.length / 3) * 2).fill(0), 2));
  g.setAttribute("color", new Ae(col, 3));
  g.computeVertexNormals();
  return g;
}

function gCursor() {
  // 转转光标专属 · 立体桌面白色鼠标指针（经典白芯 + 深墨黑立体描边，尖端朝 +X）
  // 外廓逆时针顶点 (x, z)
  const out = [
    [0.86, 0.0],
    [-0.36, -0.56],
    [-0.14, -0.15],
    [-0.78, -0.22],
    [-0.84, 0.06],
    [-0.22, 0.14],
    [-0.16, 0.50],
  ];
  const inn = [
    [0.64, 0.0],
    [-0.24, -0.40],
    [-0.06, -0.09],
    [-0.64, -0.15],
    [-0.68, 0.02],
    [-0.13, 0.08],
    [-0.08, 0.36],
  ];
  // 将 7 边形安全拆分为 5 个不重叠三角形（按顶点索引）
  const tris = [
    [0, 1, 2],
    [0, 2, 5],
    [0, 5, 6],
    [2, 3, 4],
    [2, 4, 5],
  ];
  const pos = [],
    col = [],
    hTop = 0.09,
    hRim = 0.055,
    cWhite = [1.32, 1.34, 1.38],
    cInk = [0.09, 0.13, 0.22];
  const addTri = (a, b, c, clr) => {
    pos.push(...a, ...b, ...c);
    col.push(...clr, ...clr, ...clr);
  };
  // 上下两面纯白核心区
  for (const [i0, i1, i2] of tris) {
    addTri([inn[i0][0], hTop, inn[i0][1]], [inn[i2][0], hTop, inn[i2][1]], [inn[i1][0], hTop, inn[i1][1]], cWhite);
    addTri([inn[i0][0], -hTop, inn[i0][1]], [inn[i1][0], -hTop, inn[i1][1]], [inn[i2][0], -hTop, inn[i2][1]], cWhite);
  }
  // 周围深墨黑倒角包边 + 垂直侧壁（让纯白鼠标在任何亮色草地/石地上都无比清晰锐利）
  const n = out.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const ti0 = [inn[i][0], hTop, inn[i][1]],
      ti1 = [inn[j][0], hTop, inn[j][1]],
      to0 = [out[i][0], hRim, out[i][1]],
      to1 = [out[j][0], hRim, out[j][1]],
      bi0 = [inn[i][0], -hTop, inn[i][1]],
      bi1 = [inn[j][0], -hTop, inn[j][1]],
      bo0 = [out[i][0], -hRim, out[i][1]],
      bo1 = [out[j][0], -hRim, out[j][1]];
    // 上倒角描边
    addTri(ti0, to1, to0, cInk);
    addTri(ti0, ti1, to1, cInk);
    // 下倒角描边
    addTri(bi0, bo0, bo1, cInk);
    addTri(bi0, bo1, bi1, cInk);
    // 外立面厚度
    addTri(to0, to1, bo1, cInk);
    addTri(to0, bo1, bo0, cInk);
  }
  const g = new Bn();
  g.setAttribute("position", new Ae(pos, 3));
  g.setAttribute("uv", new Ae(new Array((pos.length / 3) * 2).fill(0), 2));
  g.setAttribute("color", new Ae(col, 3));
  g.computeVertexNormals();
  return g;
}

function gPixelCube() {
  // 转转光标专属 · 3D 像素方块 / 框选控点方块
  const s = 0.5,
    e = [],
    v = (f) => [f & 1 ? s : -s, f & 2 ? s : -s, f & 4 ? s : -s];
  for (const [a, b, c, d, sh] of [
    [2, 3, 7, 6, 1.32],
    [0, 4, 5, 1, 0.55],
    [0, 1, 3, 2, 0.88],
    [4, 6, 7, 5, 1.05],
    [0, 2, 6, 4, 0.78],
    [1, 5, 7, 3, 1.12],
  ])
    e.push([v(a), v(b), v(c), sh], [v(a), v(c), v(d), sh]);
  return ZI(e);
}

function gTalisman() {
  // 纸扎弟专属 · 3D 弯曲飘动黄表符纸（带朱砂印章双面立绘）
  const pos = [],
    col = [],
    addTri = (a, b, c, clr) => {
      pos.push(...a, ...b, ...c);
      col.push(...clr, ...clr, ...clr);
    },
    addQuad = (a, b, c, d, clr) => {
      addTri(a, b, c, clr);
      addTri(a, c, d, clr);
    };
  const cPaper = [1.22, 1.12, 0.84],
    cBack = [1.02, 0.92, 0.68],
    cSeal = [1.38, 0.18, 0.15],
    cEdge = [0.96, 0.72, 0.34];
  const zs = [-0.58, -0.2, 0.2, 0.58],
    ys = [0.06, -0.05, 0.05, -0.06],
    hw = 0.23,
    th = 0.018;
  for (let i = 0; i < 3; i++) {
    const z0 = zs[i],
      z1 = zs[i + 1],
      y0 = ys[i],
      y1 = ys[i + 1];
    addQuad([-hw, y0 + th, z0], [hw, y0 + th, z0], [hw, y1 + th, z1], [-hw, y1 + th, z1], cPaper);
    addQuad([-hw, y0 - th, z0], [-hw, y1 - th, z1], [hw, y1 - th, z1], [hw, y0 - th, z0], cBack);
    addQuad([-hw, y0 - th, z0], [-hw, y0 + th, z0], [-hw, y1 + th, z1], [-hw, y1 - th, z1], cEdge);
    addQuad([hw, y0 + th, z0], [hw, y0 - th, z0], [hw, y1 - th, z1], [hw, y1 + th, z1], cEdge);
  }
  // 朱砂符印（正反双面凸起印记）
  const sw = 0.11;
  for (const [zA, zB, yA, yB] of [
    [-0.36, -0.04, 0.01, -0.01],
    [0.06, 0.36, 0.01, -0.01],
  ]) {
    const off = th + 0.008;
    addQuad([-sw, yA + off, zA], [sw, yA + off, zA], [sw, yB + off, zB], [-sw, yB + off, zB], cSeal);
    addQuad([-sw, yA - off, zA], [-sw, yB - off, zB], [sw, yB - off, zB], [sw, yA - off, zA], cSeal);
  }
  const g = new Bn();
  g.setAttribute("position", new Ae(pos, 3));
  g.setAttribute("uv", new Ae(new Array((pos.length / 3) * 2).fill(0), 2));
  g.setAttribute("color", new Ae(col, 3));
  g.computeVertexNormals();
  return g;
}

function gOrigamiCrane() {
  // 纸扎弟专属 · 3D 折纸千纸鹤（面向 +Z，白纸折面 + 朱砂翼尖）
  const pos = [],
    col = [],
    addTri = (a, b, c, clr) => {
      pos.push(...a, ...b, ...c);
      col.push(...clr, ...clr, ...clr);
    };
  const cTop = [1.3, 1.28, 1.24],
    cMid = [1.06, 1.06, 1.08],
    cLow = [0.78, 0.8, 0.86],
    cRed = [1.38, 0.18, 0.15];
  // 菱形折纸躯干
  const bF = [0, 0.05, 0.36],
    bB = [0, 0.05, -0.34],
    bT = [0, 0.24, 0.02],
    bD = [0, -0.14, 0.02],
    bL = [-0.18, 0.04, 0.02],
    bR = [0.18, 0.04, 0.02];
  addTri(bT, bF, bR, cTop);
  addTri(bT, bL, bF, cTop);
  addTri(bT, bR, bB, cMid);
  addTri(bT, bB, bL, cMid);
  addTri(bD, bR, bF, cLow);
  addTri(bD, bF, bL, cLow);
  addTri(bD, bB, bR, cLow);
  addTri(bD, bL, bB, cLow);
  // 双展翼（含中折与朱砂尖端）
  for (const s of [-1, 1]) {
    const r0 = [s * 0.14, 0.08, 0.22],
      r1 = [s * 0.14, 0.08, -0.2],
      m0 = [s * 0.56, 0.24, 0.1],
      m1 = [s * 0.54, 0.22, -0.16],
      tip = [s * 0.96, 0.34, -0.06],
      rD = [s * 0.14, -0.02, 0.01];
    if (s > 0) {
      addTri(r0, m0, r1, cTop);
      addTri(r1, m0, m1, cTop);
      addTri(m0, tip, m1, cRed);
      addTri(r1, m0, r0, cLow);
      addTri(m1, m0, r1, cLow);
      addTri(m1, tip, m0, cRed);
      addTri(rD, r0, m0, cMid);
    } else {
      addTri(r0, r1, m0, cTop);
      addTri(r1, m1, m0, cTop);
      addTri(m0, m1, tip, cRed);
      addTri(r1, r0, m0, cLow);
      addTri(m1, r1, m0, cLow);
      addTri(m1, m0, tip, cRed);
      addTri(rD, m0, r0, cMid);
    }
  }
  // 鹤颈与鹤喙（+Z 上翘前探）
  const nL = [-0.055, 0.06, 0.28],
    nR = [0.055, 0.06, 0.28],
    nB = [0, 0.02, 0.4],
    head = [0, 0.42, 0.56],
    beak = [0, 0.32, 0.78];
  addTri(nL, nB, head, cTop);
  addTri(nB, nR, head, cTop);
  addTri(nR, nL, head, cMid);
  addTri(nL, head, beak, cRed);
  addTri(head, nR, beak, cRed);
  addTri(nL, beak, nR, cLow);
  // 翘尾（-Z）
  const tL = [-0.06, 0.06, -0.26],
    tR = [0.06, 0.06, -0.26],
    tB = [0, 0.02, -0.38],
    tail = [0, 0.46, -0.68];
  addTri(tL, tail, tB, cTop);
  addTri(tB, tail, tR, cTop);
  addTri(tR, tail, tL, cMid);
  const g = new Bn();
  g.setAttribute("position", new Ae(pos, 3));
  g.setAttribute("uv", new Ae(new Array((pos.length / 3) * 2).fill(0), 2));
  g.setAttribute("color", new Ae(col, 3));
  g.computeVertexNormals();
  return g;
}

function gPaperDoll() {
  // 纸扎弟专属 · 3D 立体剪纸替身人偶（白袍、墨领、朱砂红腮与腰带，Y: 0..1.58）
  const pos = [],
    col = [],
    addTri = (a, b, c, clr) => {
      pos.push(...a, ...b, ...c);
      col.push(...clr, ...clr, ...clr);
    },
    addBox = (cx, cy, cz, hx, hy, hz, clr, clrLow = clr) => {
      const x0 = cx - hx,
        x1 = cx + hx,
        y0 = cy - hy,
        y1 = cy + hy,
        z0 = cz - hz,
        z1 = cz + hz;
      const q = (a, b, c, d, cl) => {
        addTri(a, b, c, cl);
        addTri(a, c, d, cl);
      };
      q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], clr);
      q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], clrLow);
      q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], clrLow);
      q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], clrLow);
      q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], clr);
      q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], clrLow);
    };
  const cWhite = [1.28, 1.25, 1.2],
    cShade = [0.92, 0.9, 0.94],
    cInk = [0.14, 0.12, 0.16],
    cRed = [1.4, 0.16, 0.14];
  // A 字折纸长袍（四面斜裙）
  const bW = 0.42,
    tW = 0.22,
    bZ = 0.15,
    tZ = 0.1,
    y0 = 0.02,
    y1 = 0.98;
  const q = (a, b, c, d, cl) => {
    addTri(a, b, c, cl);
    addTri(a, c, d, cl);
  };
  q([-bW, y0, bZ], [bW, y0, bZ], [tW, y1, tZ], [-tW, y1, tZ], cWhite);
  q([bW, y0, -bZ], [-bW, y0, -bZ], [-tW, y1, -tZ], [tW, y1, -tZ], cShade);
  q([-bW, y0, -bZ], [-bW, y0, bZ], [-tW, y1, tZ], [-tW, y1, -tZ], cShade);
  q([bW, y0, bZ], [bW, y0, -bZ], [tW, y1, -tZ], [tW, y1, tZ], cShade);
  // 朱砂腰带 + 墨黑领口
  addBox(0, 0.56, 0, 0.34, 0.055, 0.14, cRed, cRed);
  addBox(0, 0.94, 0, 0.21, 0.05, 0.115, cInk, cInk);
  // 僵直张开的左右纸袖
  addBox(-0.46, 0.82, 0, 0.26, 0.11, 0.06, cWhite, cShade);
  addBox(0.46, 0.82, 0, 0.26, 0.11, 0.06, cWhite, cShade);
  // 纸扎圆头 + 红腮 + 墨眼 + 丧帽脊
  addBox(0, 1.24, 0, 0.21, 0.22, 0.18, cWhite, cShade);
  addBox(-0.11, 1.19, 0.185, 0.055, 0.05, 0.02, cRed, cRed);
  addBox(0.11, 1.19, 0.185, 0.055, 0.05, 0.02, cRed, cRed);
  addBox(-0.08, 1.29, 0.185, 0.032, 0.025, 0.02, cInk, cInk);
  addBox(0.08, 1.29, 0.185, 0.032, 0.025, 0.02, cInk, cInk);
  addBox(0, 1.5, 0, 0.24, 0.06, 0.19, cInk, cInk);
  const g = new Bn();
  g.setAttribute("position", new Ae(pos, 3));
  g.setAttribute("uv", new Ae(new Array((pos.length / 3) * 2).fill(0), 2));
  g.setAttribute("color", new Ae(col, 3));
  g.computeVertexNormals();
  return g;
}

function gAxeShard() {
  // 牛伟专属 · 3D 崩裂寒钢刃片（冷银刃锋 + 锻铁脊 + 猩红断口）
  const pos = [],
    col = [],
    addTri = (a, b, c, clr) => {
      pos.push(...a, ...b, ...c);
      col.push(...clr, ...clr, ...clr);
    };
  const cEdge = [1.42, 1.46, 1.54],
    cSteel = [0.68, 0.76, 0.88],
    cDark = [0.28, 0.32, 0.4],
    cBlood = [1.36, 0.16, 0.22];
  const tip = [0, 0.02, 0.68],
    mT = [0, 0.14, 0.06],
    mB = [0, -0.09, 0.02],
    mL = [-0.26, 0.01, -0.04],
    mR = [0.2, 0.03, 0.08],
    tail = [-0.04, 0.0, -0.52];
  addTri(tip, mT, mR, cEdge);
  addTri(tip, mL, mT, cEdge);
  addTri(tip, mR, mB, cSteel);
  addTri(tip, mB, mL, cSteel);
  addTri(tail, mR, mT, cDark);
  addTri(tail, mT, mL, cBlood);
  addTri(tail, mB, mR, cDark);
  addTri(tail, mL, mB, cBlood);
  const g = new Bn();
  g.setAttribute("position", new Ae(pos, 3));
  g.setAttribute("uv", new Ae(new Array((pos.length / 3) * 2).fill(0), 2));
  g.setAttribute("color", new Ae(col, 3));
  g.computeVertexNormals();
  return g;
}

function gParcel() {
  // 3D 外卖餐盒飞件：亮橙保温盒身 + 奶白上掀盒盖 + 金色提带/徽带
  const pos = [],
    col = [],
    glow = [];
  const addBox = (cx, cy, cz, sx, sy, sz, rgb, glowVal) => {
    const hx = sx * 0.5,
      hy = sy * 0.5,
      hz = sz * 0.5;
    const x0 = cx - hx,
      x1 = cx + hx,
      y0 = cy - hy,
      y1 = cy + hy,
      z0 = cz - hz,
      z1 = cz + hz;
    const faces = [
      [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 1.0],
      [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], 0.88],
      [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 1.12],
      [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 0.72],
      [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 0.94],
      [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], 0.86],
    ];
    for (const [a, b, c, d, shade] of faces) {
      for (const v of [a, b, c, a, c, d]) {
        pos.push(v[0], v[1], v[2]);
        col.push(rgb[0] * shade, rgb[1] * shade, rgb[2] * shade);
        glow.push(glowVal);
      }
    }
  };
  addBox(0, -0.04, 0, 0.76, 0.56, 0.62, [0.98, 0.56, 0.14], 0.12);
  addBox(0, 0.28, 0, 0.84, 0.16, 0.68, [1.0, 0.95, 0.82], 0.22);
  addBox(0, 0.02, 0, 0.24, 0.68, 0.7, [1.0, 0.86, 0.34], 0.42);
  addBox(0, 0.42, 0, 0.34, 0.14, 0.14, [1.0, 0.9, 0.44], 0.48);
  const g = new Bn();
  g.setAttribute("position", new Ae(pos, 3));
  g.computeVertexNormals();
  g.setAttribute("color", new On(new Float32Array(col), 3));
  const fxA = new Uint8Array(glow.length * 4);
  for (let i = 0; i < glow.length; i++) {
    fxA[i * 4 + 1] = Math.round(Math.min(1, glow[i]) * 255);
    fxA[i * 4 + 3] = 255;
  }
  g.setAttribute("aFx", new On(fxA, 4, !0));
  return g;
}

class aP {
  group = new Ji();
  now = 0;
  resolve = null;
  meshes = [];
  tint = [];
  fxp = [];
  counts = [];
  pool = [];
  free = [];
  live = [];
  mat;
  litMat;
  seedN = 0;
  dummy = new Sb();
  constructor() {
    ((this.group.name = "fx.meshes"),
      (this.mat = new An({
        uniforms: { uNow: { value: 0 } },
        vertexShader: VI,
        fragmentShader: WI,
        vertexColors: !0,
        side: fi,
      })),
      Bh(this.mat),
      (this.litMat = Qc({ vertexColors: !0, flat: !0, steps: 2, rim: 0.35, glowBoost: 3.2 })));
    const t = new uf(1, 1, 1, 24, 1, !0);
    t.translate(0, 0.5, 0);
    const e = new uf(1, 0.28, 1, 24, 5, !0);
    (e.translate(0, 0.5, 0),
      [
        Il(t),
        Il(new xm(1, 24, 16)),
        jI(),
        iP(),
        XI(),
        YI(),
        Il(e),
        qI(),
        nP(),
        sP(),
        KI(),
        QI(),
        eP(),
        gGlob(),
        gNeedle(),
        gSnowHerb(),
        gCursor(),
        gPixelCube(),
        gTalisman(),
        gOrigamiCrane(),
        gPaperDoll(),
        gAxeShard(),
        gParcel(),
      ].forEach((i, a) => {
        const o = kb[a],
          r = Gg.has(a),
          l = new kM(i, r ? this.litMat : this.mat, o);
        (l.instanceMatrix.setUsage(Pi), (l.frustumCulled = !1), (l.count = 0), (l.visible = !1));
        const c = new Qs(new Float32Array(o * 4), 4),
          f = new Qs(new Float32Array(o * 4), 4);
        (c.setUsage(Pi),
          f.setUsage(Pi),
          r
            ? ((l.castShadow = !0),
              (l.receiveShadow = !0),
              l.setColorAt(0, Lb.setRGB(1, 1, 1)),
              l.instanceColor.setUsage(Pi),
              (l.name = "fx.lit" + a))
            : (i.setAttribute("aTint", c),
              i.setAttribute("aFxp", f),
              (l.renderOrder = 7),
              (l.name = "fx.glow" + a)),
          this.meshes.push(l),
          this.tint.push(c),
          this.fxp.push(f),
          this.counts.push(0),
          this.group.add(l));
      }));
    for (let i = 0; i < GI; i++) {
      const a = new Sb();
      (this.pool.push(a), this.free.push(a));
    }
  }
  take(t, e, s, i) {
    const a = this.free.pop();
    return a
      ? ((a.alive = !0),
        (a.shape = t),
        (a.mode = e),
        (a.t0 = this.now),
        (a.life = s),
        (a.manual = i),
        (a.x = a.y = a.z = 0),
        (a.vx = a.vy = a.vz = 0),
        (a.gravity = 0),
        (a.sx0 = a.sy0 = a.sz0 = a.sx1 = a.sy1 = a.sz1 = 1),
        (a.ease = 1),
        (a.rx = a.ry = a.rz = 0),
        (a.wx = a.wy = a.wz = 0),
        (a.r = a.g = a.b = 1),
        (a.a = 1),
        (a.fadeIn = 0.08),
        (a.fadeOut = 0.4),
        (a.add = 1),
        (a.k = 2),
        (a.progress = -1),
        (a.seed = this.seedN = (this.seedN + 0.6180339) % 1),
        (a.followId = -1),
        this.live.push(a),
        a)
      : this.dummy;
  }
  spawn(t, e, s) {
    return this.take(t, e, s, !1);
  }
  hold(t, e) {
    return this.take(t, e, 1, !0);
  }
  release(t) {
    t && (t.alive = !1);
  }
  flush() {
    this.mat.uniforms.uNow.value = this.now;
    const t = this.counts;
    for (let i = 0; i < t.length; i++) t[i] = 0;
    const e = this.live;
    let s = 0;
    for (let i = 0; i < e.length; i++) {
      const a = e[i],
        o = this.now - a.t0,
        r = a.manual ? 0 : o / a.life;
      if (!a.alive || r >= 1) {
        ((a.alive = !1), this.free.push(a));
        continue;
      }
      if (((e[s++] = a), o < 0)) continue;
      const l = a.shape,
        y = this.meshes[l];
      if (!y) continue;
      const c = t[l];
      if (c >= kb[l]) continue;
      let f = r,
        d = 0;
      if (a.ease === 1) f = 1 - (1 - r) * (1 - r);
      else if (a.ease === 2) f = wb(Math.min(1, r * 2.2));
      else if (a.ease === 3) f = r * r;
      else if (a.ease === 4) {
        f = wb(Math.min(1, r * 4));
        const v = (r - 0.65) / 0.35;
        v > 0 && (d = v * v);
      }
      const h = a.sx0 + (a.sx1 - a.sx0) * f,
        u = a.sy0 + (a.sy1 - a.sy0) * f,
        m = a.sz0 + (a.sz1 - a.sz0) * f;
      let x = a.x + a.vx * o,
        p = a.y + a.vy * o - 0.5 * a.gravity * o * o,
        g = a.z + a.vz * o;
      (a.followId >= 0 &&
        this.resolve &&
        this.resolve(a.followId, gc) &&
        ((x += gc.x), (p += gc.y), (g += gc.z)),
        d > 0 && (p -= u * d * 1.05),
        Ab.set(a.rx + a.wx * o, a.ry + a.wy * o, a.rz + a.wz * o),
        Eb.setFromEuler(Ab),
        gc.set(x, p, g),
        Rb.set(h, u, m),
        Cb.compose(gc, Eb, Rb));
      if ((y.setMatrixAt(c, Cb), Gg.has(l))) y.setColorAt(c, Lb.setRGB(a.r, a.g, a.b));
      else {
        let v = a.a;
        if (!a.manual && (a.fadeIn > 0 && r < a.fadeIn && (v *= r / a.fadeIn), r > a.fadeOut)) {
          const S = 1 - (r - a.fadeOut) / (1 - a.fadeOut);
          v *= S * S;
        }
        const _ = this.tint[l].array,
          k = this.fxp[l].array,
          M = c * 4;
        ((_[M] = a.r),
          (_[M + 1] = a.g),
          (_[M + 2] = a.b),
          (_[M + 3] = v),
          (k[M] = a.mode + Math.min(1, Math.max(0, a.add)) * 0.9),
          (k[M + 1] = a.seed),
          (k[M + 2] = a.progress >= 0 ? a.progress : a.progress <= -2 ? -1 : r),
          (k[M + 3] = a.k));
      }
      t[l] = c + 1;
    }
    e.length = s;
    for (let i = 0; i < t.length; i++) {
      const a = this.meshes[i],
        o = t[i];
      ((a.count = o),
        (a.visible = o > 0),
        o !== 0 &&
          ((a.instanceMatrix.needsUpdate = !0),
          Gg.has(i)
            ? a.instanceColor && (a.instanceColor.needsUpdate = !0)
            : ((this.tint[i].needsUpdate = !0), (this.fxp[i].needsUpdate = !0))));
    }
  }
  get activeShapes() {
    let t = 0;
    for (const e of this.counts) e > 0 && t++;
    return t;
  }
  clear() {
    for (const t of this.live) t.alive = !1;
  }
  dispose() {
    for (const t of this.meshes) (t.geometry.dispose(), t.dispose());
    (this.mat.dispose(), this.litMat.dispose());
  }
}

const So = 28,
  Xu = 6144,
  pa = { billboard: 0, stretch: 1, flat: 2 };

function $e(n) {
  const t = n.intensity ?? 1;
  return {
    sprite: n.sprite,
    sprite2: n.sprite2 ?? n.sprite,
    add: n.add ?? 1,
    c0: new Ut(n.color ?? 16777215),
    c1: new Ut(n.color2 ?? n.color ?? 16777215),
    i0: t,
    i1: n.intensity2 ?? t,
    a0: n.alpha ?? 1,
    a1: n.alpha2 ?? n.alpha ?? 1,
    fadeIn: n.fadeIn ?? 0.06,
    fadeOut: n.fadeOut ?? 0.45,
    gravity: n.gravity ?? 0,
    drag: n.drag ?? 0,
    orient: n.orient ?? pa.billboard,
    stretch: n.stretch ?? 0,
    spin: n.spin ?? 0,
    rot: n.rot ?? NaN,
    vary: n.vary ?? 0,
    scale: n.scale ?? 1,
    pull: n.pull ?? 0,
  };
}
export { Xt, bb, OI, oe, $I, XM, Lt, ws, W, Fa, qe, sn, aP, So, Xu, pa, $e };
