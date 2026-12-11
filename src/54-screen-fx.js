// 54-screen-fx.js —— 屏幕滤镜系统
//
// 给「会影响玩家视线的效果」一个统一出口。现在挂了三个：
//   ① 遮挡视线（沙子）：雪松老师一技能二段「抛沙」命中你 → 整个画面糊上一大片沙子
//   ② 遮挡视线（粪污）：史太郎粪球/大招、肥蛆喷吐/大招命中你 → 4 秒粘稠粪污糊屏并缓慢流淌，伤害越高越浓
//   ③ 扭曲画面（迷幻）：按 0–30 层叠层运作（15 层≈一朵迷幻菇峰值，30 层≈逆天重度中毒幻觉）
//
// 为什么分两层做：
//   · 沙子/粪污走 DOM。随机生成的贴图铺满全屏，任何画质档都能用 ——
//     eco / low 档 post 是关掉的，着色器根本没出场机会。
//   · 扭曲走后处理最后一趟（16-render-5.js 里的 yI）。它只拧采样 uv，不动几何，
//     post 关掉时退化成 canvas 的 CSS 抖动 + 色相旋转/模糊 + 两层对向旋转的霓虹环。
//
// 对外口子：
//   screenFx.add(type, { dur, intensity, accum }) 加/刷新一个滤镜
//   screenFx.setWarpStacks(stacks)                设置迷幻层数（0..30，由 buff 驱动）
//   screenFx.clear(type?)                         立刻清掉（不传就全清）
//   screenFx.tick(dt, engine)                     每帧推一次，在 frame() 里调
//
// 这个模块不 import 任何东西：它在 sim 层被调用（技能命中、吃消耗品），
// 所以必须保证「没人看画面时也不出错」——DOM 全是首次真正用到时才建。

// ── 小工具 ────────────────────────────────────────────────────

function mulberry32(a) {
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ease = (x) => x * x * (3 - 2 * x);

const SAND_STYLES = {
  sand: {
    fadeIn: 0.12,
    fadeOut: 0.9,
    peakA: 0.55,
    peakB: 0.34,
  },
  poop: {
    fadeIn: 0.08,
    fadeOut: 1.05,
    // 粪污按伤害浓淡变化（intensity 0.2~1.45），满浓时两层叠起来很糊眼但仍能勉强分辨大致轮廓
    peakA: 0.62,
    peakB: 0.44,
  },
  warp: { fadeIn: 0.55, fadeOut: 1.3 },
  flash: { fadeIn: 0.025, fadeOut: 0.95, peak: 0.97 },
};

// ── 状态 ──────────────────────────────────────────────────────

const active = new Map(); // type -> { type, dur, t, intensity, fadeIn, fadeOut }
let clock = 0; // 累计秒数，喂给着色器当动画相位
let warpStacks = 0; // 0..30 层迷幻层数
let warpSmooth = 0; // 0..2.0 平滑过渡后的迷幻强度（15 层 = 1.0，30 层 = 2.0）
let lastPoopShuffle = -99;
let root = null;
let sandA = null;
let sandB = null;
let poopA = null;
let poopB = null;
let warpEl = null;
let warpEl2 = null;
let flashEl = null;
let lastSandA = -1;
let lastSandB = -1;
let lastPoopA = -1;
let lastPoopB = -1;
let lastWarpOp = -1;
let lastWarp2Op = -1;
let lastFlashOp = -1;

// ── 贴图生成（直接画到常驻 <canvas> 上，绝不调 toDataURL 编码/解码，彻底消除卡顿） ──

const TEX_W = 512;
const TEX_H = 320;
let texPainted = false;

function paintSandCanvas(cv, seed) {
  cv.width = TEX_W;
  cv.height = TEX_H;
  const g = cv.getContext('2d');
  if (!g) return;
  const rnd = mulberry32(seed);

  g.clearRect(0, 0, TEX_W, TEX_H);
  g.fillStyle = 'rgba(198,160,104,0.06)';
  g.fillRect(0, 0, TEX_W, TEX_H);

  const blobs = 18;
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

  for (let i = 0; i < 2400; i++) {
    const x = rnd() * TEX_W;
    const y = rnd() * TEX_H;
    const s = 0.9 + rnd() * 2.1;
    const l = 148 + rnd() * 96;
    g.fillStyle = `rgba(${(l + 44) | 0},${(l + 8) | 0},${(l - 46) | 0},${(0.18 + rnd() * 0.5).toFixed(3)})`;
    g.fillRect(x, y, s, s);
  }

  for (let i = 0; i < 22; i++) {
    const x = rnd() * TEX_W;
    const y = rnd() * TEX_H;
    const len = (0.05 + rnd() * 0.22) * TEX_W;
    const ang = rnd() * Math.PI;
    g.strokeStyle = `rgba(244,219,166,${(0.04 + rnd() * 0.12).toFixed(3)})`;
    g.lineWidth = 1 + rnd() * 6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    g.stroke();
  }
}

function paintPoopCanvas(cv, seed) {
  cv.width = TEX_W;
  cv.height = TEX_H;
  const g = cv.getContext('2d');
  if (!g) return;
  const rnd = mulberry32(seed);

  g.clearRect(0, 0, TEX_W, TEX_H);
  // ① 浑浊暗褐绿底膜 + 四周暗角，糊上镜头后立刻感觉粘腻发臭
  g.fillStyle = 'rgba(72,49,18,0.11)';
  g.fillRect(0, 0, TEX_W, TEX_H);
  const vig = g.createRadialGradient(TEX_W * 0.5, TEX_H * 0.5, TEX_H * 0.24, TEX_W * 0.5, TEX_H * 0.5, TEX_W * 0.65);
  vig.addColorStop(0, 'rgba(64,44,16,0)');
  vig.addColorStop(0.7, 'rgba(78,52,18,0.18)');
  vig.addColorStop(1, 'rgba(54,34,10,0.44)');
  g.fillStyle = vig;
  g.fillRect(0, 0, TEX_W, TEX_H);

  // ② 厚重粪污团块：边缘深褐、核心带一点橄榄黄褐与湿滑反光
  const splats = [];
  for (let i = 0; i < 16; i++) {
    const cx = rnd() * TEX_W;
    const cy = rnd() * TEX_H;
    const r = (0.065 + rnd() * 0.16) * TEX_W;
    const a = 0.24 + rnd() * 0.34;
    splats.push({ cx, cy, r, a });

    const lobes = 4 + ((rnd() * 3) | 0);
    for (let k = 0; k < lobes; k++) {
      const ang = (k / lobes) * Math.PI * 2 + rnd() * 0.8;
      const dist = k === 0 ? 0 : r * (0.2 + rnd() * 0.35);
      const lr = k === 0 ? r : r * (0.42 + rnd() * 0.38);
      const lx = cx + Math.cos(ang) * dist;
      const ly = cy + Math.sin(ang) * dist;
      const grd = g.createRadialGradient(lx - lr * 0.18, ly - lr * 0.18, lr * 0.08, lx, ly, lr);
      const warm = rnd() < 0.35;
      grd.addColorStop(0, warm ? `rgba(132,96,34,${(a * 0.95).toFixed(3)})` : `rgba(104,68,24,${(a * 0.95).toFixed(3)})`);
      grd.addColorStop(0.58, `rgba(82,53,19,${(a * 0.78).toFixed(3)})`);
      grd.addColorStop(0.86, `rgba(60,38,13,${(a * 0.42).toFixed(3)})`);
      grd.addColorStop(1, 'rgba(48,30,10,0)');
      g.fillStyle = grd;
      g.beginPath();
      g.arc(lx, ly, lr, 0, Math.PI * 2);
      g.fill();
    }

    g.strokeStyle = `rgba(196,174,104,${(a * 0.32).toFixed(3)})`;
    g.lineWidth = 1.5 + rnd() * 2.5;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(cx - r * 0.16, cy - r * 0.16, r * (0.28 + rnd() * 0.2), -2.4, -1.1);
    g.stroke();
  }

  // ③ 向下流淌的粘稠挂壁流痕
  for (let i = 0; i < 20; i++) {
    const base = splats[i % splats.length];
    const sx = base.cx + (rnd() - 0.5) * base.r * 1.1;
    const sy = base.cy + rnd() * base.r * 0.3;
    const len = 32 + rnd() * 115;
    const w = 3.5 + rnd() * 9;
    const grd = g.createLinearGradient(sx, sy, sx, sy + len);
    grd.addColorStop(0, `rgba(92,60,21,${(0.28 + rnd() * 0.28).toFixed(3)})`);
    grd.addColorStop(0.75, `rgba(74,47,16,${(0.22 + rnd() * 0.2).toFixed(3)})`);
    grd.addColorStop(1, 'rgba(64,40,14,0)');
    g.strokeStyle = grd;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(sx, sy);
    g.quadraticCurveTo(sx + (rnd() - 0.5) * 10, sy + len * 0.52, sx + (rnd() - 0.5) * 7, sy + len);
    g.stroke();
  }

  // ④ 飞溅碎点与暗绿臭气小颗粒
  for (let i = 0; i < 260; i++) {
    const x = rnd() * TEX_W;
    const y = rnd() * TEX_H;
    const r = 1.0 + rnd() * 3.6;
    const olive = rnd() < 0.28;
    const a = 0.22 + rnd() * 0.45;
    g.fillStyle = olive
      ? `rgba(${(94 + rnd() * 36) | 0},${(92 + rnd() * 30) | 0},${(26 + rnd() * 18) | 0},${a.toFixed(3)})`
      : `rgba(${(68 + rnd() * 44) | 0},${(44 + rnd() * 28) | 0},${(14 + rnd() * 14) | 0},${a.toFixed(3)})`;
    g.beginPath();
    g.ellipse(x, y, r, r * (0.65 + rnd() * 0.8), rnd() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }
}

// ── DOM ───────────────────────────────────────────────────────

const CSS = `
.sf-sfx { position: fixed; inset: 0; z-index: 900; pointer-events: none; overflow: hidden; }
.sf-sfx__sand, .sf-sfx__poop {
  position: absolute; inset: -18%; width: 136%; height: 136%; object-fit: cover;
  opacity: 0; will-change: opacity, transform;
}
.sf-sfx__sand--a { animation: sf-sand-a 13s ease-in-out infinite alternate; }
.sf-sfx__sand--b { animation: sf-sand-b 19s ease-in-out infinite alternate; }
@keyframes sf-sand-a {
  from { transform: translate3d(calc(var(--ox, 0%) - 1.6%), calc(var(--oy, 0%) + 1%), 0) rotate(-1.3deg) scale(calc(var(--fx, 1) * 1.03), calc(var(--fy, 1) * 1.03)); }
  to   { transform: translate3d(calc(var(--ox, 0%) + 2.1%), calc(var(--oy, 0%) - 1.6%), 0) rotate(1.5deg) scale(calc(var(--fx, 1) * 1.11), calc(var(--fy, 1) * 1.11)); }
}
@keyframes sf-sand-b {
  from { transform: translate3d(calc(var(--ox, 0%) + 2%), calc(var(--oy, 0%) + 1.6%), 0) rotate(1.7deg) scale(calc(var(--fx, 1) * 1.09), calc(var(--fy, 1) * 1.09)); }
  to   { transform: translate3d(calc(var(--ox, 0%) - 2.2%), calc(var(--oy, 0%) - 1%), 0) rotate(-1.1deg) scale(calc(var(--fx, 1) * 1.03), calc(var(--fy, 1) * 1.03)); }
}
.sf-sfx__poop--a { animation: sf-poop-a 7.5s linear infinite; }
.sf-sfx__poop--b { animation: sf-poop-b 11s ease-in-out infinite alternate; }
@keyframes sf-poop-a {
  from { transform: translate3d(var(--ox, 0%), calc(var(--oy, 0%) - 3.2%), 0) scale(calc(var(--fx, 1) * 1.05), calc(var(--fy, 1) * 1.05)); }
  to   { transform: translate3d(calc(var(--ox, 0%) + 0.6%), calc(var(--oy, 0%) + 4.2%), 0) scale(calc(var(--fx, 1) * 1.08), calc(var(--fy, 1) * 1.08)); }
}
@keyframes sf-poop-b {
  from { transform: translate3d(calc(var(--ox, 0%) - 1.2%), calc(var(--oy, 0%) - 2%), 0) rotate(-0.8deg) scale(calc(var(--fx, 1) * 1.07), calc(var(--fy, 1) * 1.07)); }
  to   { transform: translate3d(calc(var(--ox, 0%) + 1.2%), calc(var(--oy, 0%) + 3.6%), 0) rotate(0.9deg) scale(calc(var(--fx, 1) * 1.1), calc(var(--fy, 1) * 1.1)); }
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
.sf-sfx__warp--over {
  position: absolute; inset: -34%;
  opacity: 0; will-change: opacity, transform;
  mix-blend-mode: screen;
  background:
    repeating-conic-gradient(from 0deg,
      rgba(255,44,210,0.42) 0deg 22deg,
      rgba(44,255,220,0.38) 22deg 45deg,
      rgba(255,228,48,0.36) 45deg 67deg,
      rgba(124,68,255,0.42) 67deg 90deg);
  -webkit-mask-image: radial-gradient(circle at 50% 50%, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.78) 54%, #000 100%);
  mask-image: radial-gradient(circle at 50% 50%, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.78) 54%, #000 100%);
  animation: sf-warp-spin-rev 4.2s linear infinite;
}
@keyframes sf-warp-spin {
  from { transform: rotate(0deg) scale(1.35); }
  to   { transform: rotate(360deg) scale(1.35); }
}
@keyframes sf-warp-spin-rev {
  from { transform: rotate(360deg) scale(1.42); }
  to   { transform: rotate(0deg) scale(1.42); }
}
.sf-sfx__flash {
  position: absolute; inset: 0;
  opacity: 0; will-change: opacity;
  background: radial-gradient(circle at 50% 50%, #ffffff 0%, #fffef5 62%, #f4f7ff 100%);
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

  sandA = document.createElement('canvas');
  sandA.className = 'sf-sfx__sand sf-sfx__sand--a';
  sandB = document.createElement('canvas');
  sandB.className = 'sf-sfx__sand sf-sfx__sand--b';
  poopA = document.createElement('canvas');
  poopA.className = 'sf-sfx__poop sf-sfx__poop--a';
  poopB = document.createElement('canvas');
  poopB.className = 'sf-sfx__poop sf-sfx__poop--b';
  warpEl = document.createElement('div');
  warpEl.className = 'sf-sfx__warp';
  warpEl2 = document.createElement('div');
  warpEl2.className = 'sf-sfx__warp--over';
  flashEl = document.createElement('div');
  flashEl.className = 'sf-sfx__flash';

  if (!texPainted) {
    texPainted = true;
    paintSandCanvas(sandA, 0x5a17);
    paintSandCanvas(sandB, 0x5a17 + 977);
    paintPoopCanvas(poopA, 0x9009);
    paintPoopCanvas(poopB, 0x9009 + 1307);
  }

  root.append(sandA, sandB, poopA, poopB, warpEl, warpEl2, flashEl);
  document.body.appendChild(root);
  return root;
}

function randomizeLayer(el, rnd) {
  if (!el) return;
  el.style.setProperty('--ox', `${((rnd() - 0.5) * 9).toFixed(2)}%`);
  el.style.setProperty('--oy', `${((rnd() - 0.5) * 7).toFixed(2)}%`);
  el.style.setProperty('--fx', rnd() < 0.5 ? '1' : '-1');
  el.style.setProperty('--fy', rnd() < 0.5 ? '1' : '-1');
}

function shuffleSand(seed) {
  const rnd = mulberry32(seed);
  randomizeLayer(sandA, rnd);
  randomizeLayer(sandB, rnd);
}

function shufflePoop(seed) {
  const rnd = mulberry32(seed);
  randomizeLayer(poopA, rnd);
  randomizeLayer(poopB, rnd);
}

function warmUp() {
  ensureDom();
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
  const maxInt = type === 'warp' ? 2.0 : 1.5;
  let nextIntensity = Math.max(0, Math.min(maxInt, opts.intensity ?? 1));
  let nextFadeIn = opts.fadeIn ?? Math.min(style.fadeIn, dur * 0.4);
  const prev = active.get(type);

  if (type === 'poop' && prev) {
    const cur = strength(prev);
    nextIntensity = opts.accum
      ? Math.min(maxInt, Math.max(nextIntensity, cur + nextIntensity * 0.28))
      : Math.max(nextIntensity, cur * 0.92);
    // 连续命中不重新从 0 淡入，防止画面闪烁
    nextFadeIn = 0;
  }

  const rec = {
    type,
    dur,
    t: 0,
    intensity: nextIntensity,
    fadeIn: nextFadeIn,
    fadeOut: opts.fadeOut ?? Math.min(style.fadeOut, type === 'flash' ? dur * 0.72 : dur * 0.6),
  };
  active.set(type, rec);
  ensureDom();
  if (type === 'sand') {
    shuffleSand((Math.random() * 1e9) | 0);
  } else if (type === 'poop' && (!prev || clock - lastPoopShuffle >= 0.65)) {
    lastPoopShuffle = clock;
    shufflePoop((Math.random() * 1e9) | 0);
  }
}

function setWarpStacks(stacks) {
  const s = Math.max(0, Math.min(30, Number(stacks) || 0));
  warpStacks = s;
  if (s > 0) ensureDom();
}

function clear(type) {
  if (!type) {
    active.clear();
    warpStacks = 0;
    warpSmooth = 0;
  } else {
    active.delete(type);
    if (type === 'warp') {
      warpStacks = 0;
      warpSmooth = 0;
    }
  }
}

function tick(dt, engine) {
  const step = Math.min(0.1, Math.max(0, dt || 0));
  clock += step;

  let sand = 0;
  let poop = 0;
  let warpTimed = 0;
  let flash = 0;
  for (const rec of [...active.values()]) {
    rec.t += step;
    if (rec.t >= rec.dur) {
      active.delete(rec.type);
      continue;
    }
    const s = strength(rec);
    if (rec.type === 'sand') sand = Math.max(sand, s);
    else if (rec.type === 'poop') poop = Math.max(poop, s);
    else if (rec.type === 'warp') warpTimed = Math.max(warpTimed, s);
    else if (rec.type === 'flash') flash = Math.max(flash, s);
  }

  // 迷幻层数平滑过渡：15 层对应 1.0（原迷幻菇一朵峰值），30 层对应 2.0（满层重度幻觉）
  const targetWarp = warpStacks / 15;
  if (Math.abs(targetWarp - warpSmooth) < 0.0005) {
    warpSmooth = targetWarp;
  } else {
    const rate = targetWarp > warpSmooth ? 4.2 : 3.2;
    warpSmooth += (targetWarp - warpSmooth) * Math.min(1, step * rate);
  }
  const warp = Math.max(warpTimed, warpSmooth);
  const over = Math.max(0, Math.min(1, warp - 1));

  if (sandA) {
    const a = +(Math.min(1, sand * SAND_STYLES.sand.peakA)).toFixed(3);
    const b = +(Math.min(1, sand * SAND_STYLES.sand.peakB)).toFixed(3);
    if (a !== lastSandA) {
      sandA.style.opacity = a;
      lastSandA = a;
    }
    if (b !== lastSandB) {
      sandB.style.opacity = b;
      lastSandB = b;
    }
  }
  if (poopA) {
    const a = +(Math.min(0.92, poop * SAND_STYLES.poop.peakA)).toFixed(3);
    const b = +(Math.min(0.76, poop * SAND_STYLES.poop.peakB)).toFixed(3);
    if (a !== lastPoopA) {
      poopA.style.opacity = a;
      lastPoopA = a;
    }
    if (b !== lastPoopB) {
      poopB.style.opacity = b;
      lastPoopB = b;
    }
  }
  if (warpEl) {
    const w = +(Math.min(0.95, warp * 0.85)).toFixed(3);
    if (w !== lastWarpOp) {
      warpEl.style.opacity = w;
      lastWarpOp = w;
    }
  }
  if (warpEl2) {
    const w2 = +(Math.pow(over, 1.15) * 0.72).toFixed(3);
    if (w2 !== lastWarp2Op) {
      warpEl2.style.opacity = w2;
      lastWarp2Op = w2;
    }
  }
  if (flashEl) {
    // 闪光弹：瞬间白屏刺眼，前半段高亮致盲，后半段平滑消退
    const fl = +(Math.min(0.98, Math.pow(Math.min(1, flash), 0.72) * SAND_STYLES.flash.peak)).toFixed(3);
    if (fl !== lastFlashOp) {
      flashEl.style.opacity = fl;
      lastFlashOp = fl;
    }
  }

  const u = uniforms(engine);
  if (u) {
    u.uSfxWarp.value = warp;
    u.uSfxTime.value = clock;
  }

  // post 关掉时退化成 canvas 的 CSS 扭动 + 高层致幻滤镜
  const canvas = engine?.canvas;
  if (canvas) {
    const fallback = warp > 0.004 && engine.postEnabled !== true;
    if (fallback) {
      const rot = Math.sin(clock * (2.1 + over * 1.6)) * (0.95 * warp + over * 3.8);
      const skew = Math.sin(clock * (1.63 + over * 1.4) + 1.1) * (2.4 * warp + over * 7.5);
      const scale = 1.045 + over * 0.1 + Math.sin(clock * (2.4 + over * 2.0)) * (0.02 * warp + over * 0.05);
      canvas.style.transformOrigin = '50% 50%';
      canvas.style.transform =
        `scale(${scale.toFixed(4)}) rotate(${rot.toFixed(3)}deg) skewX(${skew.toFixed(2)}deg)`;
      if (over > 0.02) {
        const hue = ((clock * 140 * over) % 360).toFixed(1);
        const sat = (1 + over * 1.8).toFixed(2);
        const blur = (over * over * 3.2).toFixed(2);
        canvas.style.filter = `hue-rotate(${hue}deg) saturate(${sat}) blur(${blur}px)`;
      } else if (canvas.style.filter) {
        canvas.style.filter = '';
      }
    } else {
      if (canvas.style.transform) canvas.style.transform = '';
      if (canvas.style.filter) canvas.style.filter = '';
    }
  }
}

export const screenFx = { add, setWarpStacks, clear, tick, warmUp };

// 调试口子：控制台里 `__sfx.add('sand',{dur:3})` / `__sfx.add('poop',{dur:4,intensity:1.2})` / `__sfx.setWarpStacks(30)`
if (typeof window !== 'undefined') window.__sfx = screenFx;
