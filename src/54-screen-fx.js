// 54-screen-fx.js —— 屏幕滤镜系统
//
// 给「会影响玩家视线的效果」一个统一出口。现在挂了两个：
//   ① 遮挡视线：雪松老师一技能二段「抛沙」命中你 → 整个画面糊上一大片沙子
//   ② 扭曲画面：迷幻菇（消耗品）下肚 → 15 秒内画面持续扭曲、色散、色偏
//
// 为什么分两层做：
//   · 沙子走 DOM。一张随机生成的沙斑贴图铺满全屏，任何画质档都能用 ——
//     eco / low 档 post 是关掉的，着色器根本没出场机会。
//   · 扭曲走后处理最后一趟（16-render-5.js 里的 yI）。它只拧采样 uv，不动几何，
//     所以不会把画面切歪；post 关掉时退化成 canvas 的 CSS 抖动 + 一层旋转的紫环，
//     看得出"不对劲"就够了。
//
// 对外只有三个口子：
//   screenFx.add(type, { dur, intensity })   加/刷新一个滤镜，同 type 直接覆盖
//   screenFx.clear(type?)                    立刻清掉（不传就全清）
//   screenFx.tick(dt, engine)                每帧推一次，在 frame() 里调
//
// 这个模块不 import 任何东西：它在 sim 层被调用（技能命中、吃消耗品），
// 所以必须保证「没人看画面时也不出错」——DOM 全是首次真正用到时才建。

// ── 小工具 ────────────────────────────────────────────────────

// 确定性随机：同一个 seed 每次都长出同一张沙斑，方便复现问题
function mulberry32(a) {
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ease = (x) => x * x * (3 - 2 * x);

// 沙子的色板：偏暖的土黄，压一层在画面上就像镜头糊了土
const SAND_STYLES = {
  sand: {
    fadeIn: 0.12,
    // 沙子是一把糊上来的，退的时候稍微拖一点，像被风吹散
    fadeOut: 0.9,
    // 两层叠加后的总不透明度上限。1.0 会把画面彻底糊死（看不清自己在哪），
    // 0.55 / 0.34 叠起来峰值约 0.70，是"看得见轮廓、但细节全没了"的档位
    peakA: 0.55,
    peakB: 0.34,
  },
  warp: { fadeIn: 0.55, fadeOut: 1.3 },
};

// ── 状态 ──────────────────────────────────────────────────────

const active = new Map(); // type -> { type, dur, t, intensity, fadeIn, fadeOut }
let clock = 0; // 累计秒数，喂给着色器当动画相位
let root = null; // 全屏容器（首次 add 时才建）
let sandA = null;
let sandB = null;
let warpEl = null;
let lastSandA = -1;
let lastSandB = -1;
let lastWarpOp = -1;

// ── 沙斑贴图 ──────────────────────────────────────────────────

const TEX_W = 880;
const TEX_H = 560;
const textures = [];

function makeSandTexture(seed) {
  const cv = document.createElement('canvas');
  cv.width = TEX_W;
  cv.height = TEX_H;
  const g = cv.getContext('2d');
  if (!g) return null;
  const rnd = mulberry32(seed);

  // ① 底噪：整屏先蒙一层薄土黄，不然沙斑之间会有干净的缝，看着像贴纸
  g.fillStyle = 'rgba(198,160,104,0.06)';
  g.fillRect(0, 0, TEX_W, TEX_H);

  // ② 大片沙团：大半径径向渐变。单个不能太实——二十几个叠在一起会互相加厚，
  // 每个都给 0.1~0.3 才不会糊成一堵墙
  const blobs = 20;
  for (let i = 0; i < blobs; i++) {
    const cx = rnd() * TEX_W;
    const cy = rnd() * TEX_H;
    const r = (0.1 + rnd() * 0.26) * TEX_W;
    const a = 0.1 + rnd() * 0.22;
    const grd = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    grd.addColorStop(0, `rgba(232,199,140,${a.toFixed(3)})`);
    grd.addColorStop(0.52, `rgba(199,158,99,${(a * 0.66).toFixed(3)})`);
    grd.addColorStop(1, 'rgba(146,108,60,0)');
    g.fillStyle = grd;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
  }

  // ③ 沙粒：没有颗粒感就只是一团雾，加上才有"沙子糊镜头"的质感
  for (let i = 0; i < 6200; i++) {
    const x = rnd() * TEX_W;
    const y = rnd() * TEX_H;
    const s = 0.7 + rnd() * 2.3;
    const l = 148 + rnd() * 96;
    g.fillStyle = `rgba(${(l + 44) | 0},${(l + 8) | 0},${(l - 46) | 0},${(0.16 + rnd() * 0.5).toFixed(3)})`;
    g.fillRect(x, y, s, s);
  }

  // ④ 抹痕：几道粗笔触，像沙子被人用手抹过一遍
  for (let i = 0; i < 26; i++) {
    const x = rnd() * TEX_W;
    const y = rnd() * TEX_H;
    const len = (0.05 + rnd() * 0.22) * TEX_W;
    const ang = rnd() * Math.PI;
    g.strokeStyle = `rgba(244,219,166,${(0.04 + rnd() * 0.12).toFixed(3)})`;
    g.lineWidth = 1 + rnd() * 8;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    g.stroke();
  }

  // webp 带 alpha，体积只有 png 的三分之一；老浏览器 toDataURL 会退回 png
  try {
    return cv.toDataURL('image/webp', 0.86);
  } catch {
    return cv.toDataURL('image/png');
  }
}

function texture(i) {
  if (!textures[i]) textures[i] = makeSandTexture(0x5a17 + i * 977);
  return textures[i];
}

// ── DOM ───────────────────────────────────────────────────────

const CSS = `
.sf-sfx { position: fixed; inset: 0; z-index: 900; pointer-events: none; overflow: hidden; }
.sf-sfx__sand {
  position: absolute; inset: -18%;
  background-repeat: no-repeat; background-position: 50% 50%; background-size: cover;
  opacity: 0; will-change: opacity, transform;
}
.sf-sfx__sand--a { animation: sf-sand-a 13s ease-in-out infinite alternate; }
.sf-sfx__sand--b { animation: sf-sand-b 19s ease-in-out infinite alternate; }
@keyframes sf-sand-a {
  from { transform: translate3d(-1.6%, 1%, 0) rotate(-1.3deg) scale(1.02); }
  to   { transform: translate3d(2.1%, -1.6%, 0) rotate(1.5deg) scale(1.1); }
}
@keyframes sf-sand-b {
  from { transform: translate3d(2%, 1.6%, 0) rotate(1.7deg) scale(1.08); }
  to   { transform: translate3d(-2.2%, -1%, 0) rotate(-1.1deg) scale(1.02); }
}
.sf-sfx__warp {
  position: absolute; inset: -30%;
  opacity: 0; will-change: opacity, transform;
  background: conic-gradient(from 0deg,
    rgba(158,70,232,0.34), rgba(56,204,192,0.30), rgba(240,92,160,0.34),
    rgba(120,86,240,0.30), rgba(158,70,232,0.34));
  -webkit-mask-image: radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 26%, #000 76%);
  mask-image: radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 26%, #000 76%);
  animation: sf-warp-spin 9s linear infinite;
}
@keyframes sf-warp-spin {
  from { transform: rotate(0deg) scale(1.35); }
  to   { transform: rotate(360deg) scale(1.35); }
}
`;

function ensureDom() {
  if (root || typeof document === 'undefined' || !document.body) return root;

  const style = document.createElement('style');
  style.id = 'sf-sfx-style';
  style.textContent = CSS;
  document.head.appendChild(style);

  root = document.createElement('div');
  root.className = 'sf-sfx';
  root.setAttribute('aria-hidden', 'true');

  sandA = document.createElement('div');
  sandA.className = 'sf-sfx__sand sf-sfx__sand--a';
  sandB = document.createElement('div');
  sandB.className = 'sf-sfx__sand sf-sfx__sand--b';
  warpEl = document.createElement('div');
  warpEl.className = 'sf-sfx__warp';

  root.append(sandA, sandB, warpEl);
  document.body.appendChild(root);
  return root;
}

// 每次触发重新摆一下位置/缩放，两次糊上来的沙斑就不会一模一样
function shuffleSand(seed) {
  const rnd = mulberry32(seed);
  const pick = (i) => texture(i);
  if (sandA) {
    const t = pick(rnd() < 0.5 ? 0 : 1);
    if (t) sandA.style.backgroundImage = `url(${t})`;
    sandA.style.backgroundSize = `${(104 + rnd() * 22).toFixed(1)}% auto`;
    sandA.style.backgroundPosition = `${(rnd() * 100).toFixed(1)}% ${(rnd() * 100).toFixed(1)}%`;
  }
  if (sandB) {
    const t = pick(rnd() < 0.5 ? 0 : 1);
    if (t) sandB.style.backgroundImage = `url(${t})`;
    sandB.style.backgroundSize = `${(112 + rnd() * 26).toFixed(1)}% auto`;
    sandB.style.backgroundPosition = `${(rnd() * 100).toFixed(1)}% ${(rnd() * 100).toFixed(1)}%`;
  }
}

// ── 着色器 uniform ────────────────────────────────────────────

let matRef = null;
let uniRef = null;

function uniforms(engine) {
  const m = engine?.postPipeline?.finalPass?.material;
  if (!m) {
    matRef = null;
    uniRef = null;
    return null;
  }
  if (m !== matRef) {
    // 切画质会把整条后处理重建，material 跟着换，这里跟着重新抓一次
    matRef = m;
    uniRef = m.uniforms || null;
  }
  return uniRef && uniRef.uSfxWarp ? uniRef : null;
}

// ── 对外 ──────────────────────────────────────────────────────

function strength(rec) {
  const fin = rec.fadeIn > 0 ? Math.min(1, rec.t / rec.fadeIn) : 1;
  const left = rec.dur - rec.t;
  const fout = rec.fadeOut > 0 ? Math.min(1, Math.max(0, left) / rec.fadeOut) : 1;
  return rec.intensity * ease(Math.min(fin, fout));
}

function add(type, opts = {}) {
  const style = SAND_STYLES[type];
  if (!style) return;
  const dur = Math.max(0.12, opts.dur ?? 1);
  const rec = {
    type,
    dur,
    t: 0,
    intensity: Math.max(0, Math.min(1.5, opts.intensity ?? 1)),
    fadeIn: opts.fadeIn ?? Math.min(style.fadeIn, dur * 0.4),
    fadeOut: opts.fadeOut ?? Math.min(style.fadeOut, dur * 0.6),
  };
  active.set(type, rec);
  ensureDom();
  if (type === 'sand') shuffleSand((Math.random() * 1e9) | 0);
}

function clear(type) {
  if (type) active.delete(type);
  else active.clear();
}

function tick(dt, engine) {
  const step = Math.min(0.1, Math.max(0, dt || 0));
  clock += step;

  let sand = 0;
  let warp = 0;
  for (const rec of [...active.values()]) {
    rec.t += step;
    if (rec.t >= rec.dur) {
      active.delete(rec.type);
      continue;
    }
    const s = strength(rec);
    if (rec.type === 'sand') sand = Math.max(sand, s);
    else if (rec.type === 'warp') warp = Math.max(warp, s);
  }

  // 沙子：两层不同速度地漂，叠在一起像被风吹动的沙幕
  if (sandA) {
    const a = +(sand * SAND_STYLES.sand.peakA).toFixed(3);
    const b = +(sand * SAND_STYLES.sand.peakB).toFixed(3);
    if (a !== lastSandA) {
      sandA.style.opacity = a;
      lastSandA = a;
    }
    if (b !== lastSandB) {
      sandB.style.opacity = b;
      lastSandB = b;
    }
  }
  if (warpEl) {
    const w = +(warp * 0.85).toFixed(3);
    if (w !== lastWarpOp) {
      warpEl.style.opacity = w;
      lastWarpOp = w;
    }
  }

  const u = uniforms(engine);
  if (u) {
    u.uSfxWarp.value = warp;
    u.uSfxTime.value = clock;
  }

  // post 关掉时没有着色器可用，退化成 canvas 的 CSS 抖动 —— 会露一点边，
  // 所以基础缩放给到 1.04，旋转和斜切都压在小角度内。
  const canvas = engine?.canvas;
  if (canvas) {
    const fallback = warp > 0.004 && engine.postEnabled !== true;
    if (fallback) {
      const rot = Math.sin(clock * 2.1) * 0.95 * warp;
      const skew = Math.sin(clock * 1.63 + 1.1) * 2.4 * warp;
      const scale = 1.045 + Math.sin(clock * 2.4) * 0.02 * warp;
      canvas.style.transformOrigin = '50% 50%';
      canvas.style.transform =
        `scale(${scale.toFixed(4)}) rotate(${rot.toFixed(3)}deg) skewX(${skew.toFixed(2)}deg)`;
    } else if (canvas.style.transform) {
      canvas.style.transform = '';
    }
  }
}

export const screenFx = { add, clear, tick };

// 调试口子：控制台里 `__sfx.add('sand',{dur:3})` / `__sfx.add('warp',{dur:15})`
// 可以直接看效果，不用等雪松老师真的把沙子糊到脸上。
if (typeof window !== 'undefined') window.__sfx = screenFx;
