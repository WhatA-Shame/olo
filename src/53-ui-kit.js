// 53-ui-kit.js —— UI 美化层「晨曦白瓷 × 星辉紫曜」
//
// 来源：AI Studio 的 UI Kit 工程（src/styles/starfall-3d.css）。
// 它是一层**叠加样式**：不改 `.sf-*` 原有声明，只靠主题 token 覆写 + 同特异度后置生效，
// 所以放在 50-ui3d.js（旧立体层）之后注入即可整体换肤。
//
// 两个移植改动：
//   ① kit 的 DOM 给按钮加了 `.k3d-btn` 之类的新类，游戏里是 JS 生成的 DOM 没有这些类，
//      所以灌入时把 `.sf-btn.k3d-btn` 这种复合选择器并成了 `.sf-btn`（162KB → 162KB，无空选择器）；
//   ② kit 专用的一次性样式（页面切换器 / 占位画布 / 背景图）留在 ui-kit-base.css，没有带进来。
//
// 撤销：删掉 entry.js 里 import 这一行即可回到原来的深蓝暗金主题。

const CSS = `/* === ui-sf-3d-tactile === */
/* 星陨战纪 Starfall · 晨曦白瓷 × 星辉紫曜（3D 立体改版叠加层）
   设计体系：
   - 彻底脱离深蓝暗金，转向高明度「白瓷雾粉天空 + 曜石靛蓝字体 + 皇室紫曜主按钮 + 钴蓝信息锚点」
   - 不改动 .sf-* 原有声明，所有增强通过主题 Token 覆写与 .k3d-* 类名叠加
   - 全尺寸沿用 --sf-u 缩放基准，确保 720p ~ 4K 一致
   - 立体四件套：顶面柔光带(::before 42%) + 1px 顶面高光 + 底面内暗边 + 色相暗化侧壁 + 落地投影
   - 侧壁：主按钮 6u、次级按钮 5u、图标键 5u、卡片 0u
   - 圆角：按钮 14u、方形图标键 16u、卡片 14u
   - 按压只收紧侧壁与位移，禁用 scale()
   - 卡片悬停透视倾角 ±8° + 径向高光 (--mx/--my)，移出即刻回正（无弹性）
*/

@property --hero {
  syntax: '<color>';
  inherits: true;
  initial-value: #ff8a3c;
}

@property --role {
  syntax: '<color>';
  inherits: true;
  initial-value: #ff9466;
}

:root {
  /* ── 表面与底色：晨曦白瓷 ── */
  --sf-c-void: #f5f1f8;
  --sf-c-abyss: #eef0f9;
  --sf-c-navy-900: #ffffff;
  --sf-c-navy-800: #f7f8fd;
  --sf-c-navy-700: #eef1fa;
  --sf-c-navy-600: #e3e8f6;
  --sf-c-navy-500: #d1d9ef;

  /* ── 重点色重映射：皇室紫曜 × 钴蓝星轨 ── */
  --sf-c-gold-100: #221c66;
  --sf-c-gold-200: #5b21b6;
  --sf-c-gold-300: #6d28d9;
  --sf-c-gold-400: #7c3aed;
  --sf-c-gold-500: #4c1d95;
  --sf-c-gold-600: #3b0d87;
  --sf-c-gold-700: #28085e;

  --sf-c-cyan-200: #1e40af;
  --sf-c-cyan-300: #2563eb;
  --sf-c-cyan-400: #3b82f6;
  --sf-c-cyan-500: #0284c7;
  --sf-c-cyan-600: #0369a1;

  /* ── 文字色阶：曜石靛蓝（高对比可读性） ── */
  --sf-c-text: #161d36;
  --sf-c-text-2: #2d3859;
  --sf-c-text-3: #4b5a82;
  --sf-c-text-4: #5f6f99;

  --sf-c-blue: #2563eb;
  --sf-c-blue-deep: #1d4ed8;
  --sf-c-red: #dc2626;
  --sf-c-red-deep: #991b1b;
  --sf-c-green: #059669;
  --sf-c-amber: #c2410c;
  --sf-c-violet: #6d28d9;
  --sf-c-me: #4d7c0f;

  --sf-c-line: rgba(30, 44, 96, 0.11);
  --sf-c-line-strong: rgba(30, 44, 96, 0.21);
  --sf-c-gold-line: rgba(109, 40, 217, 0.28);
  --sf-c-scrim: rgba(30, 36, 70, 0.34);

  /* ── 面板与材质：哑光白瓷 ── */
  --sf-bg-panel: linear-gradient(180deg, rgba(255, 255, 255, 0.97) 0%, rgba(243, 245, 252, 0.96) 100%);
  --sf-bg-inset: #e8ecf7;
  --sf-bg-raise: rgba(99, 102, 241, 0.08);
  --sf-bg-raise-2: rgba(99, 102, 241, 0.14);

  /* ── 渐变重映射 ── */
  --sf-grad-gold: linear-gradient(180deg, #8b5cf6 0%, #6d28d9 52%, #5519b8 100%);
  --sf-grad-gold-text: linear-gradient(180deg, #1b2452 0%, #2b449c 52%, #5b21b6 100%);
  --sf-grad-steel-text: linear-gradient(180deg, #1e294b 0%, #3b4b7a 60%, #5c6d99 100%);
  --sf-grad-cyan: linear-gradient(90deg, #1d4ed8, #3b82f6 60%, #60a5fa);

  /* ── 阴影 ── */
  --sf-shadow-1: 0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 12) rgba(28, 36, 78, 0.12);
  --sf-shadow-2: 0 calc(var(--sf-u) * 18) calc(var(--sf-u) * 46) rgba(28, 36, 78, 0.18);
  --sf-glow-gold: 0 0 calc(var(--sf-u) * 16) rgba(124, 58, 237, 0.32);
  --sf-glow-cyan: 0 0 calc(var(--sf-u) * 14) rgba(37, 99, 235, 0.28);

  /* ── 3D 质感令牌（全部基于 --sf-u） ── */
  --k3d-r-btn: calc(var(--sf-u) * 14);
  --k3d-r-key: calc(var(--sf-u) * 16);
  --k3d-r-card: calc(var(--sf-u) * 14);
  --k3d-r-sm: calc(var(--sf-u) * 10);

  --k3d-persp: calc(var(--sf-u) * 900);
  --k3d-ease: cubic-bezier(0.2, 0.8, 0.2, 1);

  /* 色相暗化侧壁色（与主面同色系加深，绝不用纯黑） */
  --k3d-wall-violet: #3b0d87;
  --k3d-wall-porcelain: #b1bdd9;
  --k3d-wall-ghost: #a8b4d2;
  --k3d-wall-danger: #7f1325;
  --k3d-wall-cobalt: #143696;
}

/* ───────────── 0. 全新昼光晨曦白瓷星域背景 ───────────── */
.kit-backdrop {
  background-image:
    radial-gradient(62% 52% at 50% 24%, rgba(255, 255, 255, 0.92) 0%, rgba(255, 255, 255, 0) 70%),
    radial-gradient(48% 42% at 18% 22%, rgba(248, 212, 232, 0.72) 0%, rgba(248, 212, 232, 0) 72%),
    radial-gradient(50% 45% at 84% 28%, rgba(210, 224, 255, 0.78) 0%, rgba(210, 224, 255, 0) 72%),
    radial-gradient(68% 48% at 50% 96%, rgba(212, 206, 248, 0.65) 0%, rgba(212, 206, 248, 0) 75%),
    linear-gradient(165deg, #fdf5f8 0%, #f3effb 46%, #e4eaf9 100%) !important;
}

.kit-backdrop::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    radial-gradient(circle at 50% 44%, transparent 0 calc(var(--sf-u) * 210), rgba(109, 40, 217, 0.06) calc(var(--sf-u) * 211), transparent calc(var(--sf-u) * 212)),
    radial-gradient(circle at 50% 44%, transparent 0 calc(var(--sf-u) * 330), rgba(37, 99, 235, 0.06) calc(var(--sf-u) * 331), transparent calc(var(--sf-u) * 332)),
    linear-gradient(90deg, rgba(45, 62, 130, 0.03) 1px, transparent 1px),
    linear-gradient(180deg, rgba(45, 62, 130, 0.03) 1px, transparent 1px);
  background-size: 100% 100%, 100% 100%, calc(var(--sf-u) * 72) calc(var(--sf-u) * 72), calc(var(--sf-u) * 72) calc(var(--sf-u) * 72);
}

.kit-backdrop::after {
  background: radial-gradient(110% 95% at 50% 12%, rgba(255, 255, 255, 0.16), rgba(206, 214, 240, 0.42)) !important;
}

/* ───────────── 1. 基础语义组件白瓷重塑（同时覆盖 ui-sf-ui3d 深海蓝侧壁） ───────────── */
.sf-root {
  --u3-w: max(3px, calc(var(--sf-u) * 3.5));
  --u3-w-sm: max(2px, calc(var(--sf-u) * 2.5));
  --u3-wall: #b1bdd9;
  --u3-wall-warm: #3b0d87;
  --u3-drop: rgba(28, 36, 78, 0.2);
}

.sf-root .sf-panel,
.sf-panel {
  background: var(--sf-bg-panel);
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -8) calc(var(--sf-u) * 18) rgba(176, 186, 224, 0.24),
    0 calc(var(--sf-u) * 4) 0 #cbd4eb,
    0 calc(var(--sf-u) * 20) calc(var(--sf-u) * 50) rgba(30, 38, 82, 0.16);
}

.sf-root .sf-panel .sf-panel,
.sf-root .sf-panel--flat,
.sf-root .sf-panel--plain {
  background: var(--sf-bg-panel);
  box-shadow: inset 0 1px 0 #ffffff, 0 0 0 1px rgba(45, 62, 128, 0.14);
}

.sf-panel::before {
  background: conic-gradient(
    from 315deg at 50% 50%,
    rgba(109, 40, 217, 0.48) 0deg,
    rgba(37, 99, 235, 0.22) 48deg,
    rgba(255, 255, 255, 0.96) 115deg,
    rgba(109, 40, 217, 0.28) 165deg,
    rgba(37, 99, 235, 0.46) 195deg,
    rgba(255, 255, 255, 0.96) 265deg,
    rgba(109, 40, 217, 0.34) 325deg,
    rgba(109, 40, 217, 0.48) 360deg
  );
}

.sf-panel::after {
  background-image:
    url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2016%2016%22%3E%3Cpath%20d%3D%22M8%200Q8.8%207.2%2016%208Q8.8%208.8%208%2016Q7.2%208.8%200%208Q7.2%207.2%208%200Z%22%20fill%3D%22%236d28d9%22%2F%3E%3C%2Fsvg%3E"),
    url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2016%2016%22%3E%3Cpath%20d%3D%22M8%200Q8.8%207.2%2016%208Q8.8%208.8%208%2016Q7.2%208.8%200%208Q7.2%207.2%208%200Z%22%20fill%3D%22%232563eb%22%2F%3E%3C%2Fsvg%3E"),
    linear-gradient(90deg, rgba(109, 40, 217, 0), rgba(109, 40, 217, 0.45), rgba(37, 99, 235, 0));
}

.sf-inset {
  background: #e9edf8;
  box-shadow: inset 0 calc(var(--sf-u) * 2) calc(var(--sf-u) * 5) rgba(36, 48, 96, 0.08), inset 0 0 0 1px rgba(45, 62, 128, 0.14);
}

.sf-metal {
  background: var(--sf-grad-gold-text);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 1px 0 rgba(255, 255, 255, 0.92)) drop-shadow(0 calc(var(--sf-u) * 2) calc(var(--sf-u) * 4) rgba(38, 44, 96, 0.16));
}

.sf-heading {
  color: #3730a3;
}

.sf-heading::before {
  background: linear-gradient(135deg, #7c3aed, #2563eb);
  box-shadow: 0 0 calc(var(--sf-u) * 6) rgba(109, 40, 217, 0.45);
}

.sf-heading::after {
  background: linear-gradient(90deg, rgba(109, 40, 217, 0.32), rgba(37, 99, 235, 0));
}

.sf-dialog-scrim {
  background: radial-gradient(ellipse at center, rgba(18, 24, 52, 0.58), rgba(6, 10, 26, 0.78));
  backdrop-filter: blur(8px);
}

/* 触屏设备关掉全屏 backdrop-filter：它会让合成器每帧把身后的 3D 画布重新模糊一遍，
   手机上这一下就是好几毫秒。改用更实的底色，观感几乎不变。 */
@media (pointer: coarse) {
  .sf-dialog-scrim,
  .sf-root .sf-hud__shop,
  .sf-root .sf-hud__sb.is-pinned {
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
  .sf-root .sf-hud__shop { background: rgba(232, 236, 248, 0.96); }
  .sf-root .sf-hud__sb.is-pinned { background: rgba(232, 236, 248, 0.94); }
}

.sf-dialog__head {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.8), rgba(244, 246, 253, 0.4));
}

.sf-dialog__foot {
  background: linear-gradient(180deg, rgba(244, 246, 253, 0.4), rgba(236, 240, 251, 0.75));
}

.sf-scroll {
  scrollbar-color: rgba(109, 40, 217, 0.32) transparent;
}

.sf-scroll::-webkit-scrollbar-thumb {
  background: rgba(109, 40, 217, 0.32);
}

/* 标签页与徽标在浅底下的锐利对比度 */
.sf-tab {
  color: var(--sf-c-text-3);
}

.sf-root .sf-tab.is-active,
.sf-tab.is-active {
  color: #5b21b6;
  filter: none;
}

.sf-tab::after {
  background: linear-gradient(90deg, rgba(109, 40, 217, 0), #6d28d9, rgba(37, 99, 235, 0));
}

.sf-tab::before {
  background: #6d28d9;
  box-shadow: 0 0 calc(var(--sf-u) * 8) rgba(109, 40, 217, 0.55);
}

.sf-badge {
  --sf-bd: 91, 33, 182;
  background: rgba(var(--sf-bd), 0.1);
  box-shadow: inset 0 0 0 1px rgba(var(--sf-bd), 0.34);
}
.sf-badge--cyan { --sf-bd: 29, 78, 216; }
.sf-badge--blue { --sf-bd: 37, 99, 235; }
.sf-badge--red { --sf-bd: 190, 18, 60; }
.sf-badge--green { --sf-bd: 4, 120, 87; }
.sf-badge--violet { --sf-bd: 109, 40, 217; }
.sf-badge--mute { --sf-bd: 71, 85, 105; }
.sf-badge--solid {
  color: #ffffff;
  background: linear-gradient(180deg, #8b5cf6, #6d28d9);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.5), 0 2px 6px rgba(91, 33, 182, 0.3);
}

.sf-stars {
  color: #c5cde3;
}

.sf-stars .is-on {
  color: #6d28d9;
  filter: drop-shadow(0 0 calc(var(--sf-u) * 2) rgba(109, 40, 217, 0.25));
}

.sf-field__val {
  color: #5b21b6;
  font-weight: 700;
}

.sf-slider::-webkit-slider-runnable-track {
  background: linear-gradient(90deg, #6d28d9, #2563eb) no-repeat 0 0 / var(--sf-fill) 100%, #d8dfef;
  box-shadow: inset 0 1px 3px rgba(30, 44, 96, 0.24), 0 0 0 1px rgba(30, 44, 96, 0.14);
}

.sf-slider::-webkit-slider-thumb {
  background: radial-gradient(circle at 36% 30%, #ffffff, #f3f5fc 58%, #cbd4eb);
  box-shadow:
    0 0 0 2px #ffffff,
    0 0 0 3.5px #6d28d9,
    0 calc(var(--sf-u) * 3) calc(var(--sf-u) * 6) rgba(30, 38, 82, 0.32);
}

.sf-slider::-moz-range-track {
  background: #d8dfef;
  box-shadow: inset 0 1px 3px rgba(30, 44, 96, 0.24);
}

.sf-slider::-moz-range-progress {
  background: linear-gradient(90deg, #6d28d9, #2563eb);
}

.sf-slider::-moz-range-thumb {
  background: radial-gradient(circle at 36% 30%, #ffffff, #f3f5fc 58%, #cbd4eb);
  box-shadow: 0 0 0 2px #ffffff, 0 0 0 3.5px #6d28d9;
}

/* 提示浮层 & 设置辅助控件白瓷适配 */
.sf-tip {
  background: linear-gradient(180deg, #ffffff, #f2f5fc);
  color: var(--sf-c-text-2);
  box-shadow:
    0 0 0 1px rgba(109, 40, 217, 0.26),
    inset 0 1px 0 #ffffff,
    0 calc(var(--sf-u) * 14) calc(var(--sf-u) * 34) rgba(28, 36, 78, 0.18);
}

.sf-tip__title {
  color: #221c66;
}

.sf-tip__stats,
.sf-tip__active b {
  color: #1d4ed8;
}

.sf-settings__replay {
  background: linear-gradient(180deg, #ffffff 0%, #eaeef9 100%);
  color: #24388a;
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 calc(var(--sf-u) * 2) 0 var(--k3d-wall-porcelain),
    0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 9) rgba(30, 38, 82, 0.14);
}

@media (hover: hover) {
  .sf-settings__replay:hover {
    color: #4c1d95;
    background: #ede9fe;
  }
}

.sf-ios-guide__step {
  background: #f0f3fb;
  box-shadow: inset 0 0 0 1px rgba(45, 62, 128, 0.14);
}

.sf-ios-guide__num {
  color: #ffffff;
}

.sf-ios-guide b {
  color: #4c1d95;
}

/* ───────────── 2. 主界面视觉重心重塑（亮色白瓷 × 紫蓝徽记） ───────────── */
.sf-root .sf-logo__emblem {
  width: max(142px, calc(var(--sf-u) * 214));
  margin-bottom: calc(var(--sf-u) * 2);
}

@media (max-height: 500px) and (orientation: landscape) {
  .sf-root .sf-logo__emblem {
    width: max(96px, calc(var(--sf-u) * 136));
  }
}

.sf-logo__emblem svg {
  filter: drop-shadow(0 calc(var(--sf-u) * 6) calc(var(--sf-u) * 16) rgba(67, 56, 202, 0.28));
}

.sf-logo__streak {
  display: none;
}

.sf-logo__name {
  filter:
    drop-shadow(0 max(1px, calc(var(--sf-u) * 2)) 0 #c6cde8)
    drop-shadow(0 max(3px, calc(var(--sf-u) * 6)) calc(var(--sf-u) * 14) rgba(34, 42, 92, 0.2));
}

.sf-logo__name span {
  background:
    linear-gradient(105deg, rgba(255, 255, 255, 0) 40%, rgba(255, 255, 255, 0.65) 50%, rgba(255, 255, 255, 0) 60%) 200% 0 / 260% 100%,
    linear-gradient(180deg, #1b2454 0%, #2c439c 48%, #5b21b6 84%, #7c3aed 100%);
  -webkit-background-clip: text;
  background-clip: text;
}

.sf-root .sf-logo__sub {
  width: auto;
  max-width: 100%;
  margin-top: calc(var(--sf-u) * 10);
  padding: max(6px, calc(var(--sf-u) * 7)) max(14px, calc(var(--sf-u) * 20));
  gap: max(8px, calc(var(--sf-u) * 12));
  border-radius: max(8px, calc(var(--sf-u) * 11));
  background: linear-gradient(135deg, #181236 0%, #2e1d6e 58%, #4338ca 100%);
  box-shadow:
    0 0 0 max(2px, calc(var(--sf-u) * 2.5)) #ffffff,
    0 max(4px, calc(var(--sf-u) * 5)) 0 #ff6b35,
    0 max(8px, calc(var(--sf-u) * 14)) calc(var(--sf-u) * 22) rgba(24, 18, 54, 0.28);
  rotate: -0.9deg;
}

.sf-root .sf-logo__sub b {
  font-size: max(14px, min(calc(var(--sf-u) * 28), 3.8vw));
  font-weight: 900;
  line-height: 1.05;
  letter-spacing: 0.08em;
  margin-right: -0.08em;
  padding-left: 0;
  white-space: nowrap;
  background: linear-gradient(180deg, #ffffff 0%, #fef08a 58%, #fbbf24 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  text-shadow: none;
  filter: drop-shadow(0 max(1.5px, calc(var(--sf-u) * 2)) 0 #181236);
}

.sf-root .sf-logo__sub i {
  flex: none;
  width: max(6px, calc(var(--sf-u) * 8));
  height: max(6px, calc(var(--sf-u) * 8));
  min-width: 0;
  border-radius: 2px;
  transform: rotate(45deg);
  background: #ff6b35;
  box-shadow: 0 0 0 max(1px, calc(var(--sf-u) * 1.5)) rgba(255, 255, 255, 0.28);
}

.sf-root .sf-logo__sub i::after {
  display: none;
}

.sf-root .sf-logo__sub i:last-child {
  transform: rotate(45deg);
  background: #22d3ee;
}

/* 主界面这三处文字直接压在星空背景上（没有浅色卡片托底），
   亮色主题的深色字在这里会糊成一片，统一改回浅色 + 深色投影。 */
.sf-logo__tag {
  margin-top: calc(var(--sf-u) * 16);
  color: #dfe8ff;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.72);
}

.sf-home__guide {
  color: #eef3ff;
  text-shadow: 0 1px 5px rgba(0, 0, 0, 0.8);
}

.sf-home__guide small {
  color: rgba(214, 226, 252, 0.82);
}

.sf-home__guide-box {
  background: rgba(8, 13, 31, 0.62);
  border: 1.5px solid rgba(150, 178, 235, 0.72);
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.3);
}

.sf-home__guide[aria-checked='true'] .sf-home__guide-box {
  color: #ffffff;
  border-color: #5b21b6;
  background: linear-gradient(180deg, #8b5cf6, #6d28d9);
  box-shadow: 0 2px 8px rgba(91, 33, 182, 0.35);
}

.sf-home__foot {
  color: rgba(202, 216, 246, 0.72);
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.85);
}

.sf-home__foot i {
  background: rgba(79, 70, 229, 0.36);
}

.sf-btn__glow {
  background: radial-gradient(closest-side, rgba(124, 58, 237, 0.46), rgba(37, 99, 235, 0.2) 55%, rgba(124, 58, 237, 0));
}

/* ───────────── 3. 立体按钮（紫曜主按钮 6u / 白瓷次级 5u / 圆角 14u） ───────────── */
.sf-root .sf-btn {
  border-radius: var(--k3d-r-btn);
  background: linear-gradient(180deg, #ffffff 0%, #f1f3fb 64%, #e2e7f6 100%);
  color: #24388a;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.9);
  filter: none;
  transform: translateY(0);
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 6) rgba(154, 166, 206, 0.36),
    0 calc(var(--sf-u) * 5) 0 var(--k3d-wall-porcelain),
    0 calc(var(--sf-u) * 12) calc(var(--sf-u) * 20) rgba(30, 38, 82, 0.18);
  transition:
    transform 0.14s var(--k3d-ease),
    box-shadow 0.14s var(--k3d-ease),
    filter 0.14s linear;
}

/* 顶面 42% 柔光带 */
.sf-root .sf-btn::before {
  inset: 1px 1px auto 1px;
  height: 42%;
  z-index: 0;
  clip-path: none;
  border-radius: calc(var(--k3d-r-btn) - 1px) calc(var(--k3d-r-btn) - 1px) calc(var(--sf-u) * 8) calc(var(--sf-u) * 8);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.22) 68%, rgba(255, 255, 255, 0) 100%);
}

.sf-root .sf-btn::after {
  content: none;
}

.sf-btn > :not(.sf-btn__glow) {
  position: relative;
  z-index: 1;
}

.sf-btn > .sf-btn__glow {
  position: absolute;
  z-index: -2;
}

@media (hover: hover) {
  .sf-root .sf-btn:hover:not(:disabled):not(.is-disabled) {
    filter: brightness(1.02);
    transform: translateY(calc(var(--sf-u) * -2));
    box-shadow:
      inset 0 1px 0 #ffffff,
      inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 6) rgba(154, 166, 206, 0.28),
      0 calc(var(--sf-u) * 7) 0 var(--k3d-wall-porcelain),
      0 calc(var(--sf-u) * 18) calc(var(--sf-u) * 26) rgba(30, 38, 82, 0.14);
  }
}

.sf-root .sf-btn:active:not(:disabled):not(.is-disabled) {
  transform: translateY(calc(var(--sf-u) * 3));
  filter: brightness(0.97);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.8),
    inset 0 calc(var(--sf-u) * -2) calc(var(--sf-u) * 4) rgba(145, 158, 198, 0.45),
    0 calc(var(--sf-u) * 2) 0 var(--k3d-wall-porcelain),
    0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 8) rgba(30, 38, 82, 0.24);
}

.sf-root .sf-btn:disabled,
.sf-root .sf-btn.is-disabled {
  filter: grayscale(0.55) opacity(0.76);
  transform: none;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.5),
    0 calc(var(--sf-u) * 3) 0 var(--k3d-wall-porcelain),
    0 calc(var(--sf-u) * 6) calc(var(--sf-u) * 12) rgba(30, 38, 82, 0.12);
}

/* 主按钮：皇室紫曜（6u 侧壁 -> 悬停 8u / 按下 2u） */
.sf-root .sf-btn--primary {
  background: linear-gradient(180deg, #8b5cf6 0%, #6d28d9 52%, #5519b8 100%);
  color: #ffffff;
  text-shadow: 0 calc(var(--sf-u) * 1) calc(var(--sf-u) * 2) rgba(32, 8, 78, 0.55);
  box-shadow:
    inset 0 1px 0 rgba(244, 236, 255, 0.78),
    inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 7) rgba(36, 8, 86, 0.36),
    0 calc(var(--sf-u) * 6) 0 var(--k3d-wall-violet),
    0 calc(var(--sf-u) * 13) calc(var(--sf-u) * 24) rgba(56, 22, 122, 0.34);
}

.sf-root .sf-btn--primary::before {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.36) 0%, rgba(255, 255, 255, 0.08) 68%, rgba(255, 255, 255, 0) 100%);
}

@media (hover: hover) {
  .sf-root .sf-btn--primary:hover:not(:disabled):not(.is-disabled) {
    filter: brightness(1.05);
    transform: translateY(calc(var(--sf-u) * -2));
    box-shadow:
      inset 0 1px 0 rgba(250, 244, 255, 0.88),
      inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 7) rgba(36, 8, 86, 0.3),
      0 calc(var(--sf-u) * 8) 0 var(--k3d-wall-violet),
      0 calc(var(--sf-u) * 20) calc(var(--sf-u) * 30) rgba(56, 22, 122, 0.28);
  }
}

.sf-root .sf-btn--primary:active:not(:disabled):not(.is-disabled) {
  transform: translateY(calc(var(--sf-u) * 4));
  filter: brightness(0.95);
  box-shadow:
    inset 0 1px 0 rgba(244, 236, 255, 0.6),
    inset 0 calc(var(--sf-u) * -3) calc(var(--sf-u) * 5) rgba(36, 8, 86, 0.45),
    0 calc(var(--sf-u) * 2) 0 var(--k3d-wall-violet),
    0 calc(var(--sf-u) * 5) calc(var(--sf-u) * 10) rgba(56, 22, 122, 0.42);
}

.sf-root .sf-btn--primary:disabled,
.sf-root .sf-btn--primary.is-disabled {
  background: linear-gradient(180deg, #a799cf 0%, #8e7eb9 100%);
  color: rgba(255, 255, 255, 0.92);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.45),
    0 calc(var(--sf-u) * 4) 0 #665594,
    0 calc(var(--sf-u) * 8) calc(var(--sf-u) * 14) rgba(30, 38, 82, 0.16);
}

/* Ghost 按钮：雾白瓷（5u 侧壁） */
.sf-root .sf-btn--ghost {
  background: linear-gradient(180deg, #f5f7fc 0%, #e4e9f6 100%);
  color: #36456e;
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 6) rgba(148, 160, 200, 0.34),
    0 calc(var(--sf-u) * 5) 0 var(--k3d-wall-ghost),
    0 calc(var(--sf-u) * 11) calc(var(--sf-u) * 18) rgba(30, 38, 82, 0.16);
}

@media (hover: hover) {
  .sf-root .sf-btn--ghost:hover:not(:disabled):not(.is-disabled) {
    transform: translateY(calc(var(--sf-u) * -2));
    box-shadow:
      inset 0 1px 0 #ffffff,
      inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 6) rgba(148, 160, 200, 0.28),
      0 calc(var(--sf-u) * 7) 0 var(--k3d-wall-ghost),
      0 calc(var(--sf-u) * 18) calc(var(--sf-u) * 24) rgba(30, 38, 82, 0.13);
  }
}

.sf-root .sf-btn--ghost:active:not(:disabled):not(.is-disabled) {
  transform: translateY(calc(var(--sf-u) * 3));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.72),
    inset 0 calc(var(--sf-u) * -2) calc(var(--sf-u) * 4) rgba(148, 160, 200, 0.42),
    0 calc(var(--sf-u) * 2) 0 var(--k3d-wall-ghost),
    0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 8) rgba(30, 38, 82, 0.22);
}

/* Danger 按钮：珊瑚朱红（5u 侧壁） */
.sf-root .sf-btn--danger {
  background: linear-gradient(180deg, #ff6b6b 0%, #e03e52 54%, #be243b 100%);
  color: #ffffff;
  text-shadow: 0 1px 0 rgba(88, 10, 22, 0.55);
  box-shadow:
    inset 0 1px 0 rgba(255, 226, 226, 0.8),
    inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 7) rgba(88, 10, 22, 0.34),
    0 calc(var(--sf-u) * 5) 0 var(--k3d-wall-danger),
    0 calc(var(--sf-u) * 11) calc(var(--sf-u) * 18) rgba(125, 17, 36, 0.28);
}

.sf-root .sf-btn--danger::before {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.36) 0%, rgba(255, 255, 255, 0) 100%);
}

@media (hover: hover) {
  .sf-root .sf-btn--danger:hover:not(:disabled):not(.is-disabled) {
    transform: translateY(calc(var(--sf-u) * -2));
    box-shadow:
      inset 0 1px 0 rgba(255, 232, 232, 0.9),
      inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 7) rgba(88, 10, 22, 0.28),
      0 calc(var(--sf-u) * 7) 0 var(--k3d-wall-danger),
      0 calc(var(--sf-u) * 18) calc(var(--sf-u) * 24) rgba(125, 17, 36, 0.24);
  }
}

.sf-root .sf-btn--danger:active:not(:disabled):not(.is-disabled) {
  transform: translateY(calc(var(--sf-u) * 3));
  box-shadow:
    inset 0 1px 0 rgba(255, 226, 226, 0.65),
    inset 0 calc(var(--sf-u) * -2) calc(var(--sf-u) * 4) rgba(88, 10, 22, 0.44),
    0 calc(var(--sf-u) * 2) 0 var(--k3d-wall-danger),
    0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 8) rgba(125, 17, 36, 0.34);
}

/* 仅主界面「开始对战」保留极克制待机呼吸（<=2u, >=3s） */
.sf-home__start .sf-btn--primary {
  animation: k3d-cta-breathe 3.6s ease-in-out infinite;
}

.sf-home__start .sf-btn--primary:hover,
.sf-home__start .sf-btn--primary:active {
  animation: none;
}

@keyframes k3d-cta-breathe {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(calc(var(--sf-u) * -1.5)); }
}

/* 设备辅助键（全屏横屏） */
.sf-home__mobbtn,
.sf-settings__mobbtn {
  border-radius: var(--k3d-r-btn);
  border: 0;
  background: linear-gradient(180deg, #ffffff 0%, #eaeef9 100%);
  color: #24388a;
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -3) calc(var(--sf-u) * 5) rgba(154, 166, 206, 0.32),
    0 calc(var(--sf-u) * 4) 0 var(--k3d-wall-porcelain),
    0 calc(var(--sf-u) * 9) calc(var(--sf-u) * 16) rgba(30, 38, 82, 0.16);
  transition: transform 0.14s var(--k3d-ease), box-shadow 0.14s var(--k3d-ease);
}

@media (hover: hover) {
  .sf-home__mobbtn:hover,
  .sf-settings__mobbtn:hover {
    transform: translateY(calc(var(--sf-u) * -1.5));
    box-shadow:
      inset 0 1px 0 #ffffff,
      inset 0 calc(var(--sf-u) * -3) calc(var(--sf-u) * 5) rgba(154, 166, 206, 0.25),
      0 calc(var(--sf-u) * 5.5) 0 var(--k3d-wall-porcelain),
      0 calc(var(--sf-u) * 14) calc(var(--sf-u) * 20) rgba(30, 38, 82, 0.13);
  }
}

.sf-home__mobbtn:active,
.sf-settings__mobbtn:active {
  transform: translateY(calc(var(--sf-u) * 2.5));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.78),
    inset 0 calc(var(--sf-u) * -2) calc(var(--sf-u) * 3) rgba(154, 166, 206, 0.4),
    0 calc(var(--sf-u) * 1.5) 0 var(--k3d-wall-porcelain),
    0 calc(var(--sf-u) * 3) calc(var(--sf-u) * 7) rgba(30, 38, 82, 0.22);
}

/* ───────────── 4. 立体图标键（键程 5u / 按下沉 3u / 方形圆角 16u） ───────────── */
.sf-root .sf-iconbtn {
  border-radius: var(--k3d-r-key);
  background: linear-gradient(180deg, #ffffff 0%, #eff2fb 64%, #e2e7f6 100%);
  color: #24388a;
  transform: translateY(0);
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 6) rgba(154, 166, 206, 0.36),
    0 calc(var(--sf-u) * 5) 0 var(--k3d-wall-porcelain),
    0 calc(var(--sf-u) * 11) calc(var(--sf-u) * 18) rgba(30, 38, 82, 0.16);
  transition:
    transform 0.12s var(--k3d-ease),
    box-shadow 0.12s var(--k3d-ease),
    color 0.12s linear,
    filter 0.12s linear;
}

.sf-root .sf-iconbtn::before {
  content: '';
  position: absolute;
  inset: 1px 1px auto 1px;
  height: 42%;
  pointer-events: none;
  border-radius: calc(var(--k3d-r-key) - 1px) calc(var(--k3d-r-key) - 1px) calc(var(--sf-u) * 8) calc(var(--sf-u) * 8);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0) 100%);
}

.sf-iconbtn > .sf-i {
  position: relative;
  z-index: 1;
}

@media (hover: hover) {
  .sf-root .sf-iconbtn:hover {
    color: #5b21b6;
    filter: brightness(1.02);
    transform: translateY(calc(var(--sf-u) * -2));
    box-shadow:
      inset 0 1px 0 #ffffff,
      inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 6) rgba(154, 166, 206, 0.28),
      0 calc(var(--sf-u) * 7) 0 var(--k3d-wall-porcelain),
      0 calc(var(--sf-u) * 16) calc(var(--sf-u) * 22) rgba(30, 38, 82, 0.14);
  }
}

.sf-root .sf-iconbtn:active {
  transform: translateY(calc(var(--sf-u) * 3));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.8),
    inset 0 calc(var(--sf-u) * -2) calc(var(--sf-u) * 4) rgba(145, 158, 198, 0.45),
    0 calc(var(--sf-u) * 2) 0 var(--k3d-wall-porcelain),
    0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 8) rgba(30, 38, 82, 0.22);
}

/* 弹窗右上角关闭键 */
.sf-root .sf-iconbtn--quiet {
  background: linear-gradient(180deg, #ffffff 0%, #ebeef8 100%);
  color: #36456e;
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -3) calc(var(--sf-u) * 5) rgba(154, 166, 206, 0.34),
    0 calc(var(--sf-u) * 4) 0 var(--k3d-wall-ghost),
    0 calc(var(--sf-u) * 8) calc(var(--sf-u) * 14) rgba(30, 38, 82, 0.14);
}

.sf-root .sf-iconbtn--quiet:active {
  transform: translateY(calc(var(--sf-u) * 2.5));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.78),
    inset 0 calc(var(--sf-u) * -2) calc(var(--sf-u) * 3) rgba(145, 158, 198, 0.44),
    0 calc(var(--sf-u) * 1.5) 0 var(--k3d-wall-ghost),
    0 calc(var(--sf-u) * 3) calc(var(--sf-u) * 6) rgba(30, 38, 82, 0.2);
}

/* 选人界面技能槽位键（方形圆角 16u / 被动保持圆形，键程 5u，按下沉 3u 无缩放） */
.sf-skill .sf-slot {
  border-radius: var(--k3d-r-key);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.65),
    inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 6) rgba(14, 20, 48, 0.45),
    0 calc(var(--sf-u) * 5) 0 #1f2b54,
    0 calc(var(--sf-u) * 10) calc(var(--sf-u) * 16) rgba(28, 36, 78, 0.24);
  transition: transform 0.12s var(--k3d-ease), box-shadow 0.12s var(--k3d-ease), filter 0.12s linear;
}

.sf-skill[data-slot='passive'] .sf-slot {
  border-radius: 50%;
}

.sf-skill.is-active {
  color: #5b21b6;
}

.sf-skill.is-active .sf-slot {
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.9),
    inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 6) rgba(44, 12, 98, 0.35),
    0 0 0 max(2px, calc(var(--sf-u) * 2)) #6d28d9,
    0 calc(var(--sf-u) * 5) 0 var(--k3d-wall-violet),
    0 calc(var(--sf-u) * 12) calc(var(--sf-u) * 20) rgba(91, 33, 182, 0.3);
}

@media (hover: hover) {
  .sf-skill:hover .sf-slot {
    transform: translateY(calc(var(--sf-u) * -2));
    filter: brightness(1.06);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.78),
      inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 6) rgba(14, 20, 48, 0.38),
      0 calc(var(--sf-u) * 7) 0 #1f2b54,
      0 calc(var(--sf-u) * 15) calc(var(--sf-u) * 20) rgba(28, 36, 78, 0.2);
  }
  .sf-skill.is-active:hover .sf-slot {
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.95),
      inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 6) rgba(44, 12, 98, 0.28),
      0 0 0 max(2px, calc(var(--sf-u) * 2)) #6d28d9,
      0 calc(var(--sf-u) * 7) 0 var(--k3d-wall-violet),
      0 calc(var(--sf-u) * 16) calc(var(--sf-u) * 22) rgba(91, 33, 182, 0.34);
  }
}

.sf-skill:active {
  transform: none;
}

.sf-skill:active .sf-slot {
  transform: translateY(calc(var(--sf-u) * 3));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.52),
    inset 0 calc(var(--sf-u) * -2) calc(var(--sf-u) * 4) rgba(14, 20, 48, 0.55),
    0 calc(var(--sf-u) * 2) 0 #1f2b54,
    0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 8) rgba(28, 36, 78, 0.28);
}

.sf-skill.is-active:active .sf-slot {
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.72),
    inset 0 calc(var(--sf-u) * -2) calc(var(--sf-u) * 4) rgba(44, 12, 98, 0.45),
    0 0 0 max(2px, calc(var(--sf-u) * 2)) #6d28d9,
    0 calc(var(--sf-u) * 2) 0 var(--k3d-wall-violet),
    0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 8) rgba(91, 33, 182, 0.36);
}

.sf-skill__tag {
  padding: calc(var(--sf-u) * 1.5) calc(var(--sf-u) * 6);
  border-radius: calc(var(--sf-u) * 5);
  background: #1d2546;
  font-weight: 700;
}

/* 小键帽 */
.sf-kbd {
  border-radius: calc(var(--sf-u) * 6);
  color: #1d2952;
  background: linear-gradient(180deg, #ffffff 0%, #e6ebf8 100%);
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -2) calc(var(--sf-u) * 3) rgba(148, 160, 200, 0.36),
    0 calc(var(--sf-u) * 3) 0 #aebad6,
    0 calc(var(--sf-u) * 5) calc(var(--sf-u) * 8) rgba(30, 38, 82, 0.18);
}

/* 操作说明：战术蓝图框（深靛战术底板衬托原版深色示意 SVG） */
.sf-howto__fig {
  border-radius: calc(var(--sf-u) * 14);
  background: linear-gradient(180deg, #161f3d 0%, #0f162e 100%);
  box-shadow:
    inset 0 calc(var(--sf-u) * 2) calc(var(--sf-u) * 8) rgba(4, 8, 22, 0.65),
    0 0 0 1px rgba(45, 62, 128, 0.24);
}

.sf-winfig p {
  color: #b7c6e8;
}

.sf-howto__list b {
  color: var(--sf-c-text);
}

.sf-key {
  border-radius: calc(var(--sf-u) * 7);
  color: #d7e2fc;
  box-shadow:
    inset 0 1px 0 rgba(220, 236, 255, 0.36),
    inset 0 calc(var(--sf-u) * -2.5) calc(var(--sf-u) * 4) rgba(3, 6, 18, 0.42),
    0 calc(var(--sf-u) * 3.5) 0 #081028,
    0 calc(var(--sf-u) * 6) calc(var(--sf-u) * 10) rgba(2, 5, 16, 0.45);
}

.sf-key[data-tone] {
  color: #0b132b;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.72),
    inset 0 calc(var(--sf-u) * -2.5) calc(var(--sf-u) * 4) rgba(6, 14, 34, 0.28),
    0 calc(var(--sf-u) * 3.5) 0 #10244a,
    0 calc(var(--sf-u) * 6) calc(var(--sf-u) * 10) rgba(2, 5, 16, 0.42);
}

/* ───────────── 5. 分段控制器、开关与筛选按钮 ───────────── */
.sf-seg {
  border-radius: calc(var(--sf-u) * 11);
  padding: calc(var(--sf-u) * 4);
  background: #dde3f3;
  box-shadow:
    inset 0 calc(var(--sf-u) * 2) calc(var(--sf-u) * 5) rgba(36, 48, 96, 0.16),
    inset 0 0 0 1px rgba(45, 62, 128, 0.14),
    0 1px 0 rgba(255, 255, 255, 0.85);
}

.sf-seg .sf-seg__opt {
  border-radius: calc(var(--sf-u) * 8);
  color: var(--sf-c-text-3);
  transition: transform 0.12s var(--k3d-ease), box-shadow 0.12s var(--k3d-ease), color 0.12s linear;
}

@media (hover: hover) {
  .sf-seg .sf-seg__opt:hover {
    color: var(--sf-c-text);
    background: rgba(255, 255, 255, 0.55);
  }
}

.sf-seg .sf-seg__opt.is-active {
  color: #ffffff;
  text-shadow: 0 1px 2px rgba(32, 8, 78, 0.5);
  background: linear-gradient(180deg, #8b5cf6 0%, #6d28d9 56%, #5519b8 100%);
  transform: translateY(calc(var(--sf-u) * -1));
  box-shadow:
    inset 0 1px 0 rgba(244, 236, 255, 0.72),
    inset 0 calc(var(--sf-u) * -3) calc(var(--sf-u) * 4) rgba(36, 8, 86, 0.32),
    0 calc(var(--sf-u) * 3) 0 var(--k3d-wall-violet),
    0 calc(var(--sf-u) * 5) calc(var(--sf-u) * 10) rgba(56, 22, 122, 0.28);
}

.sf-seg .sf-seg__opt.is-active:active {
  transform: translateY(calc(var(--sf-u) * 1.5));
  box-shadow:
    inset 0 1px 0 rgba(244, 236, 255, 0.58),
    inset 0 calc(var(--sf-u) * -2) calc(var(--sf-u) * 3) rgba(36, 8, 86, 0.4),
    0 calc(var(--sf-u) * 1) 0 var(--k3d-wall-violet);
}

.sf-toggle {
  background: #d2daf0;
  box-shadow:
    inset 0 calc(var(--sf-u) * 2) calc(var(--sf-u) * 5) rgba(30, 44, 96, 0.22),
    inset 0 0 0 1px rgba(45, 62, 128, 0.2);
}

.sf-toggle::after {
  background: radial-gradient(circle at 36% 30%, #ffffff, #eef2fc 65%, #cbd4ea);
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -2) calc(var(--sf-u) * 3) rgba(120, 134, 178, 0.35),
    0 calc(var(--sf-u) * 2) calc(var(--sf-u) * 5) rgba(28, 36, 78, 0.28);
}

.sf-toggle[aria-checked='true'] {
  background: linear-gradient(90deg, #6d28d9, #2563eb);
  box-shadow:
    inset 0 calc(var(--sf-u) * 2) calc(var(--sf-u) * 5) rgba(30, 14, 78, 0.32),
    inset 0 0 0 1px rgba(109, 40, 217, 0.65),
    0 0 calc(var(--sf-u) * 10) rgba(99, 102, 241, 0.25);
}

.sf-toggle[aria-checked='true']::after {
  background: radial-gradient(circle at 36% 30%, #ffffff, #f6f7fe 70%, #d4dcf2);
}

.sf-cdx__chip {
  border-radius: calc(var(--sf-u) * 8);
  border: 0;
  color: var(--sf-c-text-2);
  background: linear-gradient(180deg, #ffffff 0%, #eaeef9 100%);
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -2) calc(var(--sf-u) * 4) rgba(154, 166, 206, 0.32),
    0 calc(var(--sf-u) * 3) 0 var(--k3d-wall-porcelain),
    0 calc(var(--sf-u) * 5) calc(var(--sf-u) * 9) rgba(30, 38, 82, 0.14);
  transition: transform 0.12s var(--k3d-ease), box-shadow 0.12s var(--k3d-ease), color 0.12s linear;
}

@media (hover: hover) {
  .sf-cdx__chip:hover {
    color: var(--sf-c-text);
    transform: translateY(calc(var(--sf-u) * -1));
    box-shadow:
      inset 0 1px 0 #ffffff,
      inset 0 calc(var(--sf-u) * -2) calc(var(--sf-u) * 4) rgba(154, 166, 206, 0.26),
      0 calc(var(--sf-u) * 4) 0 var(--k3d-wall-porcelain),
      0 calc(var(--sf-u) * 8) calc(var(--sf-u) * 12) rgba(30, 38, 82, 0.14);
  }
}

.sf-cdx__chip:active {
  transform: translateY(calc(var(--sf-u) * 2));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.8),
    0 calc(var(--sf-u) * 1) 0 var(--k3d-wall-porcelain);
}

.sf-cdx__chip.is-on {
  color: #ffffff;
  background: linear-gradient(180deg, #3b82f6 0%, #2563eb 55%, #1d4ed8 100%);
  box-shadow:
    inset 0 1px 0 rgba(224, 242, 254, 0.85),
    inset 0 calc(var(--sf-u) * -2) calc(var(--sf-u) * 4) rgba(16, 40, 118, 0.36),
    0 calc(var(--sf-u) * 3) 0 var(--k3d-wall-cobalt),
    0 calc(var(--sf-u) * 6) calc(var(--sf-u) * 12) rgba(29, 78, 216, 0.26);
}

/* ───────────── 6. 立体悬浮卡片（侧壁 0u，纯白瓷体 + 投影 + 鼠标倾斜） ───────────── */
.k3d-panel {
  border-radius: calc(var(--sf-u) * 16);
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -8) calc(var(--sf-u) * 18) rgba(180, 190, 226, 0.26),
    0 calc(var(--sf-u) * 22) calc(var(--sf-u) * 52) rgba(28, 36, 78, 0.18);
}

.k3d-card {
  position: relative;
  border-radius: var(--k3d-r-card);
  /* 卡片侧壁 0px：靠内高光、底面微阴影、淡蓝灰描边和柔和投影拉开悬浮层级 */
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 8) rgba(176, 188, 224, 0.22),
    0 0 0 1px rgba(45, 62, 128, 0.14),
    0 calc(var(--sf-u) * 9) calc(var(--sf-u) * 22) rgba(30, 38, 82, 0.11);
}

/* 卡片倾斜与径向高光（由 JS 更新 --rx/--ry/--mx/--my，移出立刻回正无弹性） */
.k3d-tilt {
  --rx: 0deg;
  --ry: 0deg;
  --mx: 50%;
  --my: 0%;
  --k3d-sheen-op: 0;
  transform-style: preserve-3d;
  transform: perspective(var(--k3d-persp)) rotateX(var(--rx)) rotateY(var(--ry));
  transition: transform 0.14s linear, box-shadow 0.16s linear;
}

.k3d-tilt.is-tilting {
  transition: box-shadow 0.14s linear;
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 8) rgba(176, 188, 224, 0.28),
    0 0 0 1.5px rgba(109, 40, 217, 0.42),
    0 calc(var(--sf-u) * 16) calc(var(--sf-u) * 32) rgba(46, 36, 108, 0.18);
}

.k3d-tilt::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  z-index: 2;
  opacity: var(--k3d-sheen-op);
  background: radial-gradient(
    calc(var(--sf-u) * 220) circle at var(--mx) var(--my),
    rgba(139, 92, 246, 0.12) 0%,
    rgba(59, 130, 246, 0.06) 40%,
    rgba(255, 255, 255, 0) 72%
  );
  transition: opacity 0.14s linear;
}

.k3d-tilt.is-tilting::after {
  --k3d-sheen-op: 1;
}

/* ───────────── 7. 选人页面与图鉴深层可读性改造 ───────────── */
.sf-root .sf-screen.sf-select {
  transition:
    --hero 0.34s cubic-bezier(0.22, 1, 0.36, 1),
    --role 0.34s cubic-bezier(0.22, 1, 0.36, 1);
}

.sf-select__lead {
  color: var(--sf-c-text-2);
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.85);
}

.sf-select__hint {
  color: var(--sf-c-text-3);
}

.sf-select__glow {
  transition: background 0.36s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease;
}

.sf-select__ring {
  opacity: 0.45;
  background: conic-gradient(from 0deg, #7c3aed 0deg, transparent 70deg, transparent 180deg, #2563eb 180deg, transparent 250deg, transparent 360deg);
}

.sf-select__ring--in {
  background: conic-gradient(from 90deg, #2563eb 0deg, transparent 90deg, transparent 220deg, #ec4899 220deg, transparent 310deg, transparent 360deg);
}

.sf-select__plate {
  padding: calc(var(--sf-u) * 8) calc(var(--sf-u) * 18);
  border-radius: calc(var(--sf-u) * 12);
  background: rgba(255, 255, 255, 0.84);
  box-shadow: 0 8px 24px rgba(30, 38, 82, 0.12), inset 0 0 0 1px rgba(45, 62, 128, 0.14);
  transition: box-shadow 0.3s ease, background 0.3s ease;
}

.sf-select__name-role {
  color: var(--sf-c-text-2);
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.9);
  transition: color 0.3s ease;
}

.sf-select__sub {
  color: #5b21b6;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.9);
}

.sf-select__go {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(240, 244, 253, 0.96));
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 8) rgba(176, 188, 224, 0.22),
    0 0 0 1px rgba(45, 62, 128, 0.15),
    0 calc(var(--sf-u) * 10) calc(var(--sf-u) * 24) rgba(30, 38, 82, 0.14);
}

.sf-select__lore {
  color: var(--sf-c-text-2);
  box-shadow: inset max(2.5px, calc(var(--sf-u) * 2.5)) 0 0 color-mix(in srgb, var(--hero) 65%, #4f46e5);
  transition: box-shadow 0.34s cubic-bezier(0.22, 1, 0.36, 1);
}

.sf-select__rolebrief {
  color: var(--sf-c-text-2);
}

.sf-select__rolebrief b {
  color: #1d4ed8;
}

.sf-select__tips {
  color: var(--sf-c-text-2);
}

.sf-select__tips .sf-i {
  color: #6d28d9;
}

.sf-select__diff-desc {
  color: var(--sf-c-text-2);
}

.sf-select__diff-desc::before {
  color: #5b21b6;
  font-weight: 700;
}

/* ── 五维能力雷达图（亮瓷晶格 × 英雄色流光） ── */
.sf-root .sf-radar {
  width: max(158px, calc(var(--sf-u) * 184));
  margin: calc(var(--sf-u) * -2) 0;
}

.sf-root .sf-radar__spoke {
  stroke: rgba(99, 102, 241, 0.2);
  stroke-width: 1;
  stroke-dasharray: 2.2 2.2;
}

.sf-root .sf-radar__cap {
  fill: rgba(99, 102, 241, 0.34);
}

.sf-root .sf-radar__hub {
  fill: #4f46e5;
  opacity: 0.48;
}

.sf-root .sf-radar__val {
  fill: url(#sfr-val-fill);
  stroke: color-mix(in srgb, var(--hero, #ff8a3c) 80%, #1e1b4b);
  stroke-width: 2.2;
  stroke-linejoin: round;
  filter: drop-shadow(0 3px 8px color-mix(in srgb, var(--hero, #ff8a3c) 34%, transparent));
  transition:
    stroke 0.32s cubic-bezier(0.22, 1, 0.36, 1),
    filter 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

.sf-root .sf-radar__halo {
  fill: var(--hero, #ff8a3c);
  fill-opacity: 0.24;
  transition: fill 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

.sf-root .sf-radar__dot {
  fill: #ffffff;
  stroke: color-mix(in srgb, var(--hero, #ff8a3c) 82%, #1e1b4b);
  stroke-width: 2;
  transition: stroke 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

.sf-root .sf-radar text {
  font-family: var(--sf-font);
  font-size: 11.5px;
  font-weight: 700;
  fill: #334155;
  letter-spacing: 0.02em;
}

.sf-root .sf-radar__score {
  font-family: var(--sf-font-num);
  font-size: 11.5px;
  font-weight: 800;
  fill: color-mix(in srgb, var(--hero, #ff8a3c) 76%, #1e1b4b);
  transition: fill 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

/* 选人花名册卡片（纯白瓷底 + 深色英雄名 + 彩色左侧识别条） */
.sf-hcard {
  border-radius: var(--k3d-r-card);
  background: linear-gradient(135deg, #ffffff 0%, #f3f5fc 100%);
  color: var(--sf-c-text);
}

.sf-hcard:hover {
  transform: perspective(var(--k3d-persp)) rotateX(var(--rx)) rotateY(var(--ry));
}

.sf-hcard::after {
  opacity: 0;
  background:
    radial-gradient(
      calc(var(--sf-u) * 210) circle at var(--mx) var(--my),
      rgba(139, 92, 246, 0.13) 0%,
      rgba(59, 130, 246, 0.06) 42%,
      rgba(255, 255, 255, 0) 72%
    ),
    linear-gradient(90deg, color-mix(in srgb, var(--hero) 14%, transparent), transparent 65%);
}

.sf-hcard.is-tilting::after {
  opacity: 1;
}

.sf-hcard.is-active {
  background: linear-gradient(135deg, #ffffff 0%, #f4f0ff 100%);
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 8) rgba(176, 188, 224, 0.25),
    0 0 0 2px #6d28d9,
    0 calc(var(--sf-u) * 12) calc(var(--sf-u) * 26) rgba(91, 33, 182, 0.2);
}

.sf-hcard.is-active::after {
  opacity: 1;
}

.sf-heroname {
  color: var(--sf-c-text);
  -webkit-text-fill-color: var(--sf-c-text);
}

.sf-heroname__role {
  color: var(--sf-c-text-3);
  -webkit-text-fill-color: var(--sf-c-text-3);
}

.sf-hcard__title {
  color: var(--sf-c-text-2);
}

.sf-hcard__meta {
  color: var(--sf-c-text-3);
}

.sf-hcard__role {
  background: #ffffff;
  color: #25409e;
  box-shadow: 0 2px 6px rgba(30, 38, 82, 0.2);
}

/* 技能伤害数值配色在白瓷底上加深确保清晰 */
.sf-skilldesc__text i[data-k='ad'],
.sf-cdx__sk-desc i[data-k='ad'] {
  color: #c2410c;
  font-weight: 700;
}

.sf-skilldesc__text i[data-k='ap'],
.sf-cdx__sk-desc i[data-k='ap'] {
  color: #7c3aed;
  font-weight: 700;
}

.sf-skilldesc__text i[data-k='hp'],
.sf-cdx__sk-desc i[data-k='hp'] {
  color: #047857;
  font-weight: 700;
}

.sf-skilldesc__text i[data-k='mp'],
.sf-cdx__sk-desc i[data-k='mp'] {
  color: #0284c7;
  font-weight: 700;
}

.sf-stag {
  color: rgb(var(--tag));
  background: #1d2546;
  box-shadow: inset 0 0 0 1px rgba(var(--tag), 0.38);
}

.sf-stag.is-ult {
  color: #ffffff;
  background: linear-gradient(180deg, #8b5cf6, #6d28d9);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45);
}

.sf-stag.is-passive {
  color: #1e40af;
  background: #dbeafe;
  box-shadow: inset 0 0 0 1px rgba(37, 99, 235, 0.36);
}

.sf-skilldesc__name,
.sf-cdx__sk-name {
  color: #221c66;
}

.sf-skilldesc__text b,
.sf-cdx__sk-desc b {
  color: #5b21b6;
}

.sf-build__cost {
  color: #5b21b6;
}

/* 图鉴工作区（高密度白瓷卡片 + 清晰的间距和对比度） */
.sf-root .sf-dialog--codex {
  height: min(88vh, calc(var(--sf-u) * 820));
  max-height: 92vh;
}

.sf-root .sf-cdx__bar {
  background: #f5f7fd;
  box-shadow: inset 0 -1px 0 rgba(45, 62, 128, 0.14);
}

.sf-root .sf-cdx__bar .sf-tab {
  flex: none;
  white-space: nowrap;
}

.sf-cdx__tools {
  background: #eef1fa;
  box-shadow: inset 0 -1px 0 rgba(45, 62, 128, 0.12);
}

.sf-cdx__list {
  background: #e9edf8;
  box-shadow: inset -1px 0 0 rgba(45, 62, 128, 0.12);
}

.sf-cdx__detail {
  background: #f8f9fe;
}

.sf-cdx__list > *,
.sf-cdx__detail > *,
.sf-cdx__scroll > *,
.sf-cdx__sklist > *,
.sf-cdx__loglist > * {
  flex: none;
}

.sf-cdx__sync {
  color: var(--sf-c-text-3);
}

.sf-cdx__sync i {
  background: #059669;
  box-shadow: 0 0 6px rgba(5, 150, 105, 0.45);
}

.sf-cdx__search {
  background: #ffffff;
  color: var(--sf-c-text);
  border: 1px solid rgba(45, 62, 128, 0.22);
  box-shadow: inset 0 1px 3px rgba(30, 44, 96, 0.08);
}

.sf-cdx__search:focus {
  border-color: #6d28d9;
}

.sf-cdx__search::placeholder {
  color: var(--sf-c-text-4);
}

.sf-cdx__item {
  border-radius: calc(var(--sf-u) * 11);
  border: 0;
  padding: calc(var(--sf-u) * 8) calc(var(--sf-u) * 11);
  background: linear-gradient(180deg, #ffffff 0%, #f5f6fc 100%);
  color: var(--sf-c-text);
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -2) calc(var(--sf-u) * 5) rgba(176, 188, 224, 0.18),
    0 0 0 1px rgba(45, 62, 128, 0.13),
    0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 10) rgba(30, 38, 82, 0.08);
}

.sf-cdx__item::before {
  background: color-mix(in srgb, var(--hc) 76%, #3730a3);
}

.sf-cdx__item.is-plan {
  opacity: 0.88;
  border: 1px dashed rgba(180, 83, 9, 0.48);
  background: linear-gradient(180deg, #fcfcff 0%, #f1f3fa 100%);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 calc(var(--sf-u) * 3) calc(var(--sf-u) * 8) rgba(30, 38, 82, 0.06);
}

.sf-cdx__dot {
  background: #059669;
  box-shadow: 0 0 0 1.5px rgba(5, 150, 105, 0.22);
}

.sf-cdx__dot.is-plan {
  background: #fff7ed;
  border: 1.5px solid #d97706;
  box-shadow: none;
}

.sf-cdx__item-ph,
.sf-cdx__heroph,
.sf-cdx__mrow-ph,
.sf-cdx__ihbtn-ph,
.sf-cdx__sk-ph {
  background: #1a2448;
}

.sf-cdx__item-name {
  color: var(--sf-c-text);
  font-weight: 700;
}

.sf-cdx__item.is-active .sf-cdx__item-name {
  color: #5b21b6;
}

.sf-cdx__item.is-active {
  background: linear-gradient(180deg, #ffffff 0%, #f4f0ff 100%);
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -3) calc(var(--sf-u) * 6) rgba(176, 188, 224, 0.22),
    0 0 0 2px #6d28d9,
    0 calc(var(--sf-u) * 10) calc(var(--sf-u) * 20) rgba(91, 33, 182, 0.18);
}

.sf-cdx__herohead,
.sf-cdx__ithead {
  overflow: hidden;
  background: linear-gradient(135deg, color-mix(in srgb, var(--hc) 14%, #ffffff), #f1f4fc);
  border: 1px solid rgba(45, 62, 128, 0.16);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 calc(var(--sf-u) * 8) calc(var(--sf-u) * 18) rgba(30, 38, 82, 0.08);
}

.sf-cdx__heropic {
  box-shadow:
    0 0 0 2px #ffffff,
    0 0 0 3.5px color-mix(in srgb, var(--hc) 68%, #4338ca),
    0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 10) rgba(30, 38, 82, 0.16);
}

.sf-cdx__herohead::before,
.sf-cdx__ithead::before {
  background: color-mix(in srgb, var(--hc) 72%, #3730a3);
}

.sf-cdx__heroname b {
  color: #161d36;
}

.sf-cdx__heroname span {
  color: color-mix(in srgb, var(--hc) 55%, #1d4ed8);
}

.sf-cdx__state {
  color: #047857;
  background: rgba(16, 185, 129, 0.14);
  border-color: rgba(4, 120, 87, 0.34);
}

.sf-cdx__state.is-plan {
  color: #b45309;
  background: rgba(245, 158, 11, 0.14);
  border-color: rgba(180, 83, 9, 0.34);
}

.sf-cdx__dmgtag {
  color: color-mix(in srgb, var(--dc) 55%, #161d36);
  background: color-mix(in srgb, var(--dc) 14%, #f4f6fc);
  border-color: color-mix(in srgb, var(--dc) 45%, #cbd5e1);
}

.sf-cdx__statbox {
  background: #ffffff;
  border: 1px solid rgba(45, 62, 128, 0.14);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 calc(var(--sf-u) * 6) calc(var(--sf-u) * 16) rgba(30, 38, 82, 0.07);
}

.sf-cdx__lvbar {
  padding: calc(var(--sf-u) * 6) calc(var(--sf-u) * 10);
  border-radius: calc(var(--sf-u) * 8);
  background: #e9edf8;
  border: 1px solid rgba(45, 62, 128, 0.16);
}

.sf-cdx__lvbar b,
.sf-cdx__dim-top b {
  color: #5b21b6;
}

.sf-cdx__lvbar input[type='range'] {
  accent-color: #6d28d9;
}

.sf-cdx__dim-bar {
  background: rgba(45, 62, 128, 0.12);
}

.sf-cdx__dim-bar i {
  background: linear-gradient(90deg, #6d28d9, #2563eb);
}

.sf-cdx__tips {
  background: #ede9fe;
  border-color: rgba(109, 40, 217, 0.24);
  color: #2d2659;
}

.sf-cdx__why {
  background: #f0f4fc;
  border-color: color-mix(in srgb, var(--hc) 65%, #4f46e5);
  color: var(--sf-c-text-2);
}

.sf-cdx__why b {
  color: color-mix(in srgb, var(--hc) 55%, #1d4ed8);
}

.sf-cdx__guide {
  background: #ffffff;
  border: 1px solid rgba(45, 62, 128, 0.14);
  border-top: 3px solid var(--gc);
  box-shadow: 0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 12) rgba(30, 38, 82, 0.06);
}
.sf-cdx__guide--play { --gc: #059669; }
.sf-cdx__guide--counter { --gc: #dc2626; }
.sf-cdx__guide-sum {
  background: rgba(5, 150, 105, 0.08);
  color: #14362a;
}
.sf-cdx__guide-list li {
  color: #2c3452;
}
.sf-cdx__guide-list li i {
  background: color-mix(in srgb, var(--gc) 13%, #f8fafc);
}
.sf-cdx__guide-empty {
  color: #8892b0;
}

/* 矩阵 */
.sf-cdx__matrix {
  background: rgba(45, 62, 128, 0.16);
  border-color: rgba(45, 62, 128, 0.2);
  box-shadow: 0 calc(var(--sf-u) * 10) calc(var(--sf-u) * 24) rgba(30, 38, 82, 0.1);
}

.sf-cdx__mh {
  color: #221c66;
  background: #e8ecf8;
}

.sf-cdx__mh .sf-i {
  color: #5b21b6;
}

.sf-cdx__mr {
  color: color-mix(in srgb, var(--dc) 55%, #161d36);
  background: #eef1fa;
}

.sf-cdx__mc {
  border-radius: 0;
  background: #ffffff;
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -2) calc(var(--sf-u) * 6) rgba(176, 188, 224, 0.14);
}

.sf-cdx__mrow {
  background: #f3f5fc;
  border-color: rgba(45, 62, 128, 0.14);
  color: var(--sf-c-text);
}

.sf-cdx__mrow b {
  color: var(--sf-c-text);
}

.sf-cdx__mrow:hover {
  background: #ebe6ff;
  border-color: #6d28d9;
}

.sf-cdx__mlegend {
  color: var(--sf-c-text-3);
}

/* 状态卡片 */
.sf-cdx__bgrid {
  gap: calc(var(--sf-u) * 13);
}

.sf-cdx__bcard {
  border-radius: var(--k3d-r-card);
  border: 0;
  padding: calc(var(--sf-u) * 12) calc(var(--sf-u) * 14);
  background: linear-gradient(180deg, #ffffff 0%, #f6f7fd 100%);
  box-shadow:
    inset max(3.5px, calc(var(--sf-u) * 3.5)) 0 0 color-mix(in srgb, var(--bk) 80%, #3730a3),
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 8) rgba(176, 188, 224, 0.22),
    0 0 0 1px rgba(45, 62, 128, 0.14),
    0 calc(var(--sf-u) * 9) calc(var(--sf-u) * 22) rgba(30, 38, 82, 0.1);
}

.sf-cdx__bcard.k3d-tilt.is-tilting {
  box-shadow:
    inset max(3.5px, calc(var(--sf-u) * 3.5)) 0 0 color-mix(in srgb, var(--bk) 88%, #3730a3),
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 8) rgba(176, 188, 224, 0.28),
    0 0 0 1.5px rgba(109, 40, 217, 0.42),
    0 calc(var(--sf-u) * 16) calc(var(--sf-u) * 32) rgba(46, 36, 108, 0.18);
}

.sf-cdx__bhead b {
  font-weight: 700;
  color: var(--sf-c-text);
}

.sf-cdx__bkind {
  color: color-mix(in srgb, var(--bk) 50%, #161d36);
  background: color-mix(in srgb, var(--bk) 16%, #eef1fa);
  border: 0;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--bk) 42%, #cbd5e1);
}

.sf-cdx__bhero {
  background: #eef1fa;
  color: #24388a;
  border-color: rgba(37, 99, 235, 0.25);
}

.sf-cdx__bhero:hover {
  border-color: #6d28d9;
  background: #ede9fe;
}

.sf-cdx__beff {
  color: var(--sf-c-text-2);
  line-height: 1.62;
}

/* 公式卡片、速算器与深色代码公式槽 */
.sf-cdx__calc {
  background: linear-gradient(135deg, #ffffff 0%, #eff2fc 100%);
  border: 1px solid rgba(109, 40, 217, 0.24);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 calc(var(--sf-u) * 8) calc(var(--sf-u) * 20) rgba(30, 38, 82, 0.08);
}

.sf-cdx__calc-ctl {
  color: var(--sf-c-text-2);
}

.sf-cdx__calc-ctl > span,
.sf-cdx__calc-out > span {
  display: inline-flex;
  align-items: center;
  gap: calc(var(--sf-u) * 5);
}

.sf-cdx__calc-ico {
  width: max(16px, calc(var(--sf-u) * 17));
  height: max(16px, calc(var(--sf-u) * 17));
  border-radius: 0;
  flex: none;
  display: grid;
  place-items: center;
  background: transparent;
  box-shadow: none;
}

.sf-cdx__calc-ico svg {
  width: 100%;
  height: 100%;
  display: block;
}

.sf-cdx__calc-ctl b {
  color: #5b21b6;
  font-variant-numeric: tabular-nums;
}

.sf-cdx__calc-ctl b.t-calc-def {
  color: #334155;
}

.sf-cdx__calc-ctl b.t-calc-pen {
  color: #c2410c;
}

.sf-cdx__calc-ctl input {
  accent-color: #6d28d9;
}

.sf-cdx__calc-out {
  background: #e9edf8;
  border-color: rgba(45, 62, 128, 0.16);
}

.sf-cdx__calc-out span {
  color: var(--sf-c-text-3);
}

.sf-cdx__calc-out strong {
  color: #1d4ed8;
  font-variant-numeric: tabular-nums;
}

.sf-cdx__calc-out strong.t-calc-dr {
  color: #7c3aed;
}

.sf-cdx__calc-out strong.t-calc-ehp {
  color: #0284c7;
}

.sf-cdx__fgrid {
  gap: calc(var(--sf-u) * 14);
}

.sf-cdx__fcard {
  border-radius: var(--k3d-r-card);
  padding: calc(var(--sf-u) * 14) calc(var(--sf-u) * 16);
  background: linear-gradient(180deg, #ffffff 0%, #f6f7fd 100%);
  border: 0;
}

.sf-cdx__fcard h4 {
  color: #4c1d95;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: calc(var(--sf-u) * 8);
}

.sf-cdx__fico {
  --fc: #7c3aed;
  width: max(20px, calc(var(--sf-u) * 22));
  height: max(20px, calc(var(--sf-u) * 22));
  border-radius: 0;
  padding: 0;
  flex: none;
  display: grid;
  place-items: center;
  background: transparent;
  box-shadow: none;
}

.sf-cdx__fico svg {
  width: 100%;
  height: 100%;
  display: block;
}

.sf-cdx__expr {
  background: #17203d;
  border-color: #2b3a6e;
  color: #e6edff;
}

.sf-cdx__expr i {
  display: inline-flex;
  align-items: center;
  gap: calc(var(--sf-u) * 3.5);
  padding: 0;
  margin-right: calc(var(--sf-u) * 3);
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  vertical-align: middle;
  line-height: 1.45;
}

.sf-cdx__eico {
  width: max(14px, calc(var(--sf-u) * 15));
  height: max(14px, calc(var(--sf-u) * 15));
  flex: none;
  display: block;
}

.sf-cdx__bref {
  background: #eef1fa;
  border-color: rgba(45, 62, 128, 0.2);
  color: var(--sf-c-text-2);
}

.sf-cdx__bref:hover {
  border-color: #6d28d9;
  color: #5b21b6;
}

/* 浅色白瓷上下文中的语义数值/词条配色 */
.sf-cdx .t-phys { color: #c2410c; font-weight: 700; }
.sf-cdx .t-mana { color: #0284c7; font-weight: 700; }
.sf-cdx .t-mag { color: #7c3aed; font-weight: 700; }
.sf-cdx .t-mr { color: #6d28d9; font-weight: 700; }
.sf-cdx .t-true { color: #312e81; font-weight: 700; }
.sf-cdx .t-hp { color: #047857; font-weight: 700; }
.sf-cdx .t-shield { color: #b45309; font-weight: 700; }
.sf-cdx .t-armor { color: #334155; font-weight: 700; }
.sf-cdx .t-as { color: #0d9488; font-weight: 700; }
.sf-cdx .t-ms { color: #0f766e; font-weight: 700; }
.sf-cdx .t-crit { color: #d97706; font-weight: 700; }
.sf-cdx .t-dmg { color: #be123c; font-weight: 700; }
.sf-cdx .t-skill { color: #4338ca; font-weight: 700; }
.sf-cdx .t-lv { color: #475569; font-weight: 700; }

/* 深色公式槽 (#17203d) 专属高对比配色：法力=亮蓝、法强/魔伤=紫色、物理=烈橙、生命=翠绿等 */
.sf-cdx__expr .t-phys { color: #fb923c; font-weight: 700; }
.sf-cdx__expr .t-mana { color: #38bdf8; font-weight: 700; }
.sf-cdx__expr .t-mag { color: #c084fc; font-weight: 700; }
.sf-cdx__expr .t-mr { color: #d8b4fe; font-weight: 700; }
.sf-cdx__expr .t-true { color: #ffffff; font-weight: 800; text-shadow: 0 0 8px rgba(255, 255, 255, 0.35); }
.sf-cdx__expr .t-hp { color: #4ade80; font-weight: 700; }
.sf-cdx__expr .t-shield { color: #fcd34d; font-weight: 700; }
.sf-cdx__expr .t-armor { color: #cbd5e1; font-weight: 700; }
.sf-cdx__expr .t-as { color: #2dd4bf; font-weight: 700; }
.sf-cdx__expr .t-ms { color: #5eead4; font-weight: 700; }
.sf-cdx__expr .t-crit { color: #fde047; font-weight: 700; }
.sf-cdx__expr .t-dmg { color: #fb7185; font-weight: 700; }
.sf-cdx__expr .t-skill { color: #93a8ff; font-weight: 700; }
.sf-cdx__expr .t-lv { color: #e2e8f0; font-weight: 700; }

.sf-cdx__expr .t-num,
.sf-stat-ftip__expr .t-num {
  font-family: var(--sf-font-num);
  font-weight: 900;
  font-variant-numeric: tabular-nums;
  text-shadow: 0 0 10px color-mix(in srgb, currentColor 36%, transparent);
}

/* 英雄技能与属性格 */
.sf-cdx__sk {
  border-radius: var(--k3d-r-card);
  padding: calc(var(--sf-u) * 12) calc(var(--sf-u) * 14);
  border: 0;
  background: linear-gradient(180deg, #ffffff 0%, #f6f7fd 100%);
}

.sf-cdx__sk-slot {
  background: #1d2546;
  color: color-mix(in srgb, var(--hc) 72%, #ffffff);
  border-color: rgba(45, 62, 128, 0.25);
}

.sf-cdx__statgrid {
  gap: calc(var(--sf-u) * 9);
}

.sf-cdx__statcell {
  border-radius: calc(var(--sf-u) * 11);
  border: 0;
  padding: calc(var(--sf-u) * 8) calc(var(--sf-u) * 11);
  background: linear-gradient(180deg, #ffffff 0%, #f4f6fc 100%);
}

.sf-cdx__statcell span,
.sf-cdx__statcell em {
  color: var(--sf-c-text-4);
}

/* 装备详情 */
.sf-cdx__icost {
  color: #5b21b6;
}

.sf-cdx__itprice {
  background: #ffffff;
  border-color: rgba(109, 40, 217, 0.34);
  color: #5b21b6;
  box-shadow: 0 2px 8px rgba(91, 33, 182, 0.12);
}

.sf-cdx__itstat {
  background: #eef1fa;
  border-color: rgba(45, 62, 128, 0.14);
  color: var(--sf-c-text-2);
}

.sf-cdx__itstat b {
  color: #1d4ed8;
}

.sf-cdx__itbox {
  background: #ffffff;
  border-color: rgba(45, 62, 128, 0.16);
}

.sf-cdx__itbox-h {
  color: #221c66;
}

.sf-cdx__itbox.is-passive {
  background: #fff7ed;
  border-color: rgba(194, 65, 12, 0.28);
}

.sf-cdx__itbox.is-passive .sf-cdx__itbox-h {
  color: #c2410c;
}

.sf-cdx__itbox.is-active {
  background: #eff6ff;
  border-color: rgba(37, 99, 235, 0.28);
}

.sf-cdx__itbox.is-active .sf-cdx__itbox-h {
  color: #1d4ed8;
}

.sf-cdx__itree {
  background: #ffffff;
  border-color: rgba(37, 99, 235, 0.22);
}

.sf-cdx__ihbtn {
  background: #eef1fa;
  border-color: rgba(45, 62, 128, 0.16);
  color: var(--sf-c-text);
}

.sf-cdx__ihbtn:hover {
  background: #ede9fe;
  border-color: #6d28d9;
  color: #4c1d95;
}

.sf-cdx__bpreset {
  background: #ffffff;
  border-color: rgba(45, 62, 128, 0.14);
}

.sf-cdx__bpreset-name {
  color: #4c1d95;
}

/* 更新日志 */
.sf-cdx__logrow {
  border-radius: calc(var(--sf-u) * 12);
  border: 0;
  padding: calc(var(--sf-u) * 12) calc(var(--sf-u) * 14);
  background: linear-gradient(180deg, #ffffff 0%, #f6f7fd 100%);
}

.sf-cdx__loghero {
  color: #2563eb;
}

.sf-cdx__loghero.is-static {
  color: var(--sf-c-text-2);
}

.sf-cdx__logtag {
  color: color-mix(in srgb, var(--lt) 50%, #161d36);
  background: color-mix(in srgb, var(--lt) 16%, #f4f6fc);
  border-color: color-mix(in srgb, var(--lt) 45%, #cbd5e1);
}

/* ───────────── 8. 对局 HUD 晨曦白瓷 × 紫曜 3D 重塑 ───────────── */
.sf-root .sf-hud {
  --hud-plate: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(236, 240, 251, 0.94));
  --hud-shadow-text: 0 1px 0 rgba(255, 255, 255, 0.85);
}

/* 顶部比分牌与倒梯形计时板 */
.sf-root .sf-hud__score {
  filter: drop-shadow(0 calc(var(--sf-u) * 6) calc(var(--sf-u) * 14) rgba(28, 36, 78, 0.16));
}

.sf-root .sf-hud__score-plate {
  background:
    linear-gradient(90deg, rgba(109, 40, 217, 0), rgba(109, 40, 217, 0.42) 22%, rgba(37, 99, 235, 0.25) 42%, rgba(37, 99, 235, 0.25) 58%, rgba(220, 38, 38, 0.36) 78%, rgba(220, 38, 38, 0)) left bottom / 100% 1.5px no-repeat,
    linear-gradient(90deg, rgba(219, 234, 254, 0.96), rgba(255, 255, 255, 0.98) 36%, rgba(255, 255, 255, 0.98) 64%, rgba(254, 226, 226, 0.96));
  filter: drop-shadow(0 calc(var(--sf-u) * 3) 0 var(--k3d-wall-porcelain));
}

.sf-root .sf-hud__score-kills {
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.95);
}

.sf-root .is-blue > .sf-hud__score-kills { color: #1d4ed8; }
.sf-root .is-red > .sf-hud__score-kills { color: #dc2626; }
.sf-root .is-blue > .sf-hud__score-towers .sf-i { color: #2563eb; }
.sf-root .is-red > .sf-hud__score-towers .sf-i { color: #dc2626; }

.sf-root .sf-hud__score-towers { color: var(--sf-c-text-2); }
.sf-root .sf-hud__score-team { color: var(--sf-c-text-3); }

.sf-root .sf-hud__clock {
  filter:
    drop-shadow(0 calc(var(--sf-u) * 3.5) 0 var(--k3d-wall-porcelain))
    drop-shadow(0 calc(var(--sf-u) * 7) calc(var(--sf-u) * 12) rgba(28, 36, 78, 0.16));
}

.sf-root .sf-hud__clock::before {
  background: linear-gradient(180deg, rgba(109, 40, 217, 0.28), #6d28d9 72%, #2563eb);
}

.sf-root .sf-hud__clock::after {
  background: linear-gradient(180deg, #ffffff 0%, #f1f4fc 62%, #e3e8f6 100%);
}

.sf-root .sf-hud__time { color: #1e1b4b; }
.sf-root .sf-hud__wave { color: #2563eb; }
.sf-root .sf-hud__wave.is-soon { color: #6d28d9; }

/* 右上角芯片（KDA / 金币）、表情菜单与键帽角标 */
.sf-root .sf-hud__chip {
  background: linear-gradient(180deg, #ffffff 0%, #eff2fb 64%, #e2e7f6 100%);
  color: var(--sf-c-text);
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -2) calc(var(--sf-u) * 4) rgba(154, 166, 206, 0.28),
    0 0 0 1px rgba(45, 62, 128, 0.14),
    0 var(--u3-w-sm) 0 var(--k3d-wall-porcelain),
    0 calc(var(--u3-w-sm) + calc(var(--sf-u) * 4)) calc(var(--sf-u) * 10) rgba(30, 38, 82, 0.14);
}

.sf-root .sf-hud__chip .sf-i { color: #6d28d9; }
.sf-root .sf-hud__kda .is-d { color: #dc2626; }
.sf-root .sf-hud__kda .is-a { color: var(--sf-c-text-2); }
.sf-root .sf-hud__gold { color: #5b21b6; }

.sf-root .sf-hud__emote-menu {
  background: linear-gradient(180deg, #ffffff, #f2f5fc);
  box-shadow:
    0 0 0 1px rgba(45, 62, 128, 0.18),
    0 calc(var(--sf-u) * 14) calc(var(--sf-u) * 30) rgba(28, 36, 78, 0.18);
}

.sf-root .sf-hud__emote-item { color: var(--sf-c-text); }
.sf-root .sf-hud__emote-item:hover,
.sf-root .sf-hud__emote-item:focus-visible {
  background: rgba(109, 40, 217, 0.1);
  color: #4c1d95;
}

.sf-root .sf-hud__key {
  color: #1e2952;
  background: linear-gradient(180deg, #ffffff 0%, #e4eaf8 100%);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 1px rgba(45, 62, 128, 0.24),
    0 max(1.5px, calc(var(--sf-u) * 2)) 0 #a9b5d4,
    0 calc(var(--sf-u) * 3) calc(var(--sf-u) * 6) rgba(28, 36, 78, 0.2);
}

/* 小地图白瓷边框 */
.sf-root .sf-hud__mini {
  background: linear-gradient(180deg, #ffffff, #e9eef9);
  box-shadow:
    0 var(--u3-w-sm) 0 var(--k3d-wall-porcelain),
    0 calc(var(--sf-u) * 8) calc(var(--sf-u) * 22) rgba(28, 36, 78, 0.18);
}

.sf-root .sf-hud__mini::before {
  background: conic-gradient(
    from 315deg at 50% 50%,
    rgba(109, 40, 217, 0.6) 0deg,
    rgba(37, 99, 235, 0.3) 45deg,
    rgba(255, 255, 255, 0.95) 115deg,
    rgba(109, 40, 217, 0.35) 165deg,
    rgba(37, 99, 235, 0.55) 195deg,
    rgba(255, 255, 255, 0.95) 265deg,
    rgba(109, 40, 217, 0.45) 325deg,
    rgba(109, 40, 217, 0.6) 360deg
  );
}

.sf-root .sf-hud__mini::after {
  background-image: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2016%2016%22%3E%3Cpath%20d%3D%22M8%200Q8.8%207.2%2016%208Q8.8%208.8%208%2016Q7.2%208.8%200%208Q7.2%207.2%208%200Z%22%20fill%3D%22%236d28d9%22%2F%3E%3C%2Fsvg%3E");
}

/* 商店圆钮 & 快捷购买 / 自动出装提示条（禁用 scale 按压） */
.sf-root .sf-hud__shopbtn {
  color: #ffffff;
  background: linear-gradient(180deg, #8b5cf6 0%, #6d28d9 54%, #5519b8 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.72),
    0 0 0 1px #4c1d95,
    0 0 0 max(3px, calc(var(--sf-u) * 4)) rgba(255, 255, 255, 0.92);
  filter:
    drop-shadow(0 max(2.5px, calc(var(--sf-u) * 3.5)) 0 var(--k3d-wall-violet))
    drop-shadow(0 max(5px, calc(var(--sf-u) * 7)) calc(var(--sf-u) * 10) rgba(56, 22, 122, 0.3));
}

@media (hover: hover) {
  .sf-root .sf-hud__shopbtn:hover {
    filter: brightness(1.06)
      drop-shadow(0 max(3.5px, calc(var(--sf-u) * 4.5)) 0 var(--k3d-wall-violet))
      drop-shadow(0 max(6px, calc(var(--sf-u) * 9)) calc(var(--sf-u) * 12) rgba(56, 22, 122, 0.28));
    transform: translateY(calc(var(--sf-u) * -1.5));
  }
}

.sf-root .sf-hud__shopbtn:active {
  transform: translateY(calc(var(--sf-u) * 2.5));
  filter: brightness(0.95) drop-shadow(0 1px 0 var(--k3d-wall-violet));
}

.sf-root .sf-hud__shopbtn.is-saving::before {
  background: conic-gradient(#7c3aed calc(var(--p) * 360deg), rgba(45, 62, 128, 0.2) 0);
  filter: none;
}

.sf-root .sf-hud__quick,
.sf-root .sf-hud__autobuy {
  background: linear-gradient(180deg, #ffffff 0%, #f1f4fc 100%);
  color: var(--sf-c-text);
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 0 0 1px rgba(109, 40, 217, 0.35),
    0 var(--u3-w) 0 var(--k3d-wall-porcelain),
    0 calc(var(--u3-w) + calc(var(--sf-u) * 5)) calc(var(--sf-u) * 12) rgba(28, 36, 78, 0.16);
}

.sf-root .sf-hud__quick:active {
  transform: translateY(calc(var(--sf-u) * 2.5));
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 0 0 1px rgba(109, 40, 217, 0.35),
    0 1px 0 var(--k3d-wall-porcelain);
}

.sf-root .sf-hud__quick-tag,
.sf-root .sf-hud__autobuy-tag {
  color: #ffffff;
  background: linear-gradient(180deg, #8b5cf6, #6d28d9);
}

.sf-root .sf-hud__autobuy-ico {
  color: #5b21b6;
  background: rgba(109, 40, 217, 0.1);
  box-shadow: inset 0 0 0 1px rgba(109, 40, 217, 0.28);
}

/* 击杀播报条 */
.sf-root .sf-hud__kf {
  background:
    linear-gradient(90deg, rgba(var(--tone), 0), rgba(var(--tone), 0.16) 28%, rgba(var(--tone), 0.08) 72%),
    linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.94) 16%, rgba(242, 245, 253, 0.96));
  box-shadow:
    inset -3px 0 0 rgba(var(--tone), 0.95),
    0 calc(var(--sf-u) * 2) 0 var(--k3d-wall-porcelain),
    0 calc(var(--sf-u) * 5) calc(var(--sf-u) * 12) rgba(28, 36, 78, 0.12);
}

.sf-root .sf-hud__kf-text { color: var(--sf-c-text); text-shadow: none; }
.sf-root .sf-hud__kf-ico { color: #24388a; filter: none; }

/* 底部英雄状态条：白瓷外甲 + 内凹深色血条槽位 */
.sf-root .sf-hud__status {
  background: linear-gradient(180deg, #ffffff 0%, #eff2fb 100%);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 1px rgba(45, 62, 128, 0.16),
    0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 20) rgba(28, 36, 78, 0.16);
}

.sf-root .sf-hud__status::before {
  background: linear-gradient(90deg, rgba(109, 40, 217, 0), rgba(109, 40, 217, 0.72) 20%, rgba(37, 99, 235, 0.45) 50%, rgba(109, 40, 217, 0.72) 80%, rgba(109, 40, 217, 0));
}

.sf-root .sf-hud__st-por > .sf-portrait {
  box-shadow:
    0 0 0 max(2px, calc(var(--sf-u) * 2.5)) #ffffff,
    0 0 0 max(3.5px, calc(var(--sf-u) * 4.5)) #6d28d9,
    0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 12) rgba(56, 22, 122, 0.22);
}

.sf-root .sf-hud__st-lv {
  color: #ffffff;
  background: linear-gradient(180deg, #8b5cf6, #6d28d9);
  box-shadow: 0 0 0 max(1.5px, calc(var(--sf-u) * 2)) #ffffff, 0 calc(var(--sf-u) * 2) calc(var(--sf-u) * 5) rgba(30, 38, 82, 0.25);
}

.sf-root .sf-hud__st-name {
  color: var(--sf-c-text);
  background: #ffffff;
  box-shadow: 0 0 0 1px rgba(109, 40, 217, 0.35), 0 2px 6px rgba(28, 36, 78, 0.14);
}

.sf-root .sf-hud__st-name .sf-i { color: #2563eb; }
.sf-root .sf-hud__st-bars[data-hero-stats] {
  cursor: help;
  border-radius: calc(var(--sf-u) * 5);
}
.sf-root .sf-hud__st-stats {
  color: var(--sf-c-text-3);
  cursor: help;
  border-radius: calc(var(--sf-u) * 4);
  transition: background 0.14s ease, color 0.14s ease;
}
.sf-root .sf-hud__st-stats b { color: var(--sf-c-text); }
@media (hover: hover) {
  .sf-root .sf-hud__st-bars[data-hero-stats]:hover .sf-hud__st-stats {
    background: rgba(109, 40, 217, 0.08);
    color: #312e81;
  }
  .sf-root .sf-hud__st-bars[data-hero-stats]:hover .sf-hud__st-stats b {
    color: #5b21b6;
  }
}

/* 血条/蓝条/经验条内部保持深靛衬槽确保白色数值最高对比度 */
.sf-root .sf-hud__bar,
.sf-root .sf-hud__xp {
  background: #1b2447;
  box-shadow: inset 0 1px 3px rgba(6, 10, 28, 0.55), 0 0 0 1px rgba(45, 62, 128, 0.2);
}

.sf-root .sf-hud__xp > i {
  background: linear-gradient(90deg, #7c3aed, #3b82f6);
  box-shadow: 0 0 calc(var(--sf-u) * 6) rgba(99, 102, 241, 0.6);
}

.sf-root .sf-hud__st-items .sf-slot {
  box-shadow: 0 0 0 1px #ffffff, 0 0 0 max(1.5px, calc(var(--sf-u) * 2)) rgba(79, 70, 229, 0.35);
}

.sf-root .sf-hud__st-items .sf-slot--empty {
  background: #e7ebf7;
  box-shadow: inset 0 1px 3px rgba(36, 48, 96, 0.14), inset 0 0 0 1px rgba(45, 62, 128, 0.18);
}

.sf-root .sf-hud__st-items .sf-slot.is-cons {
  box-shadow: 0 0 0 1px #ffffff, 0 0 0 max(1.5px, calc(var(--sf-u) * 2)) #7c3aed, 0 calc(var(--sf-u) * 3) calc(var(--sf-u) * 8) rgba(109, 40, 217, 0.24);
}

.sf-root .sf-hud__st-num {
  color: #1e2952;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 0 0 1px rgba(45, 62, 128, 0.22);
}

.sf-root .sf-hud__st-items .sf-slot.is-cons .sf-hud__st-num {
  color: #ffffff;
  background: #6d28d9;
  box-shadow: none;
}

.sf-root .sf-hud__st-shop {
  color: #5b21b6;
  background: linear-gradient(180deg, #ffffff 0%, #eaeef9 100%);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 1px rgba(109, 40, 217, 0.28),
    0 calc(var(--sf-u) * 2.5) 0 var(--k3d-wall-porcelain);
}

.sf-root .sf-hud__st-shop:active {
  transform: translateY(calc(var(--sf-u) * 2));
  box-shadow: inset 0 1px 0 #ffffff, 0 0 0 1px rgba(109, 40, 217, 0.32), 0 0.5px 0 var(--k3d-wall-porcelain);
}

.sf-root .sf-hud__st-shop-ico {
  color: #ffffff;
  background: linear-gradient(180deg, #8b5cf6, #6d28d9);
  box-shadow: 0 0 0 1px #4c1d95;
}

/* 右下角技能盘：圆形立体按键 + 色相暗化侧壁（禁止缩放） */
.sf-root .sf-hud__sk {
  filter:
    drop-shadow(0 calc(var(--d) * 0.06) 0 #1f2b54)
    drop-shadow(0 calc(var(--d) * 0.12) calc(var(--d) * 0.16) rgba(28, 36, 78, 0.28));
  transition: transform 0.1s var(--k3d-ease), filter 0.12s linear;
}

.sf-root .sf-hud__sk.is-ult,
.sf-root .sf-hud__sk.is-atk {
  filter:
    drop-shadow(0 calc(var(--d) * 0.06) 0 var(--k3d-wall-violet))
    drop-shadow(0 calc(var(--d) * 0.12) calc(var(--d) * 0.18) rgba(56, 22, 122, 0.32));
}

.sf-root .sf-hud__sk.is-down,
.sf-root .sf-hud__sk:active {
  transform: translateY(calc(var(--sf-u) * 3));
  filter:
    brightness(0.95)
    drop-shadow(0 max(1px, calc(var(--d) * 0.015)) 0 #1f2b54);
}

.sf-root .sf-hud__sk.is-ult.is-down,
.sf-root .sf-hud__sk.is-ult:active,
.sf-root .sf-hud__sk.is-atk.is-down,
.sf-root .sf-hud__sk.is-atk:active {
  transform: translateY(calc(var(--sf-u) * 3));
  filter:
    brightness(0.95)
    drop-shadow(0 max(1px, calc(var(--d) * 0.015)) 0 var(--k3d-wall-violet));
}

.sf-root .sf-hud__sk-face {
  background: #172144;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.35),
    0 0 0 max(2px, calc(var(--d) * 0.045)) #ffffff,
    0 0 0 max(3.5px, calc(var(--d) * 0.065)) rgba(45, 62, 128, 0.28);
}

.sf-root .sf-hud__sk.is-ult .sf-hud__sk-face {
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.4),
    0 0 0 max(2px, calc(var(--d) * 0.045)) #ffffff,
    0 0 0 max(3.5px, calc(var(--d) * 0.07)) #7c3aed,
    0 0 calc(var(--d) * 0.28) rgba(109, 40, 217, 0.45);
}

.sf-root .sf-hud__atk-face {
  color: #ffffff;
  background: radial-gradient(circle at 50% 34%, #a78bfa 0%, #6d28d9 56%, #4c1d95 100%);
  box-shadow:
    inset 0 2px 0 rgba(255, 255, 255, 0.55),
    0 0 0 max(2.5px, calc(var(--d) * 0.045)) #ffffff,
    0 0 0 max(4px, calc(var(--d) * 0.068)) rgba(109, 40, 217, 0.45);
}

.sf-root .sf-hud__sk.is-atk.is-down .sf-hud__atk-face {
  background: radial-gradient(circle at 50% 38%, #8b5cf6, #5b21b6 62%, #3b0d87);
  color: #ffffff;
}

.sf-root .sf-hud__sk-tag {
  background: #1d2546;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.72), 0 2px 4px rgba(28, 36, 78, 0.25);
}

.sf-root .sf-hud__sk-tag.is-ult {
  color: #ffffff;
  background: linear-gradient(180deg, #8b5cf6, #6d28d9);
  box-shadow: 0 0 0 1px #ffffff, 0 2px 5px rgba(56, 22, 122, 0.35);
}

.sf-root .sf-hud__sk-pips > i {
  background: #d5ddf0;
  box-shadow: 0 0 0 1px #1e2952;
}

.sf-root .sf-hud__sk-pips > i.is-on {
  background: #7c3aed;
  box-shadow: 0 0 0 1px #ffffff, 0 0 5px rgba(109, 40, 217, 0.7);
}

.sf-root .sf-hud__actitem {
  filter: drop-shadow(0 max(2px, calc(var(--sf-u) * 3)) 0 #1f2b54);
}

.sf-root .sf-hud__actitem:active {
  transform: translateY(calc(var(--sf-u) * 2));
  filter: brightness(0.95) drop-shadow(0 1px 0 #1f2b54);
}

.sf-root .sf-hud__actitem-face {
  box-shadow: 0 0 0 1.5px #ffffff, 0 0 0 max(2.5px, calc(var(--d) * 0.05)) #2563eb;
}

/* 开局提示条 / 当前目标 / 引导卡 / 飘字 */
.sf-root .sf-hud__tips {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(238, 242, 252, 0.95));
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 1px rgba(109, 40, 217, 0.28),
    0 calc(var(--sf-u) * 3) 0 var(--k3d-wall-porcelain),
    0 calc(var(--sf-u) * 10) calc(var(--sf-u) * 24) rgba(28, 36, 78, 0.16);
}

.sf-root .sf-hud__tips-list { color: var(--sf-c-text-2); }
.sf-root .sf-hud__tips-list b { color: #5b21b6; }

.sf-root .sf-hud__obj {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.95), rgba(238, 242, 252, 0.94));
  color: var(--sf-c-text);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 1px rgba(37, 99, 235, 0.3),
    0 calc(var(--sf-u) * 2) 0 var(--k3d-wall-porcelain),
    0 calc(var(--sf-u) * 6) calc(var(--sf-u) * 14) rgba(28, 36, 78, 0.14);
}

.sf-root .sf-hud__obj > .sf-i,
.sf-root .sf-hud__obj-tag { color: #1d4ed8; }
.sf-root .sf-hud__obj-text { text-shadow: none; }

.sf-root .sf-hud__gcard {
  background: var(--hud-plate);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 1px rgba(109, 40, 217, 0.32),
    0 calc(var(--sf-u) * 3) 0 var(--k3d-wall-porcelain),
    0 calc(var(--sf-u) * 10) calc(var(--sf-u) * 22) rgba(28, 36, 78, 0.15);
}

.sf-root .sf-hud__gcard-title,
.sf-root .sf-hud__gcard-body b { color: #5b21b6; text-shadow: none; }
.sf-root .sf-hud__gcard-body { color: var(--sf-c-text); text-shadow: none; }
.sf-root .sf-hud__gcard-skip {
  color: var(--sf-c-text-2);
  background: #e6ebf7;
  box-shadow: inset 0 0 0 1px rgba(45, 62, 128, 0.18);
}
.sf-root .sf-hud__gcard-skip:active { transform: translateY(calc(var(--sf-u) * 1.5)); }

.sf-root .sf-hud__toast {
  color: #991b1b;
  background: linear-gradient(180deg, #fff5f5, #fee2e2);
  box-shadow: inset 0 0 0 1px rgba(220, 38, 38, 0.42), 0 calc(var(--sf-u) * 2) 0 #dca5a5, 0 calc(var(--sf-u) * 6) calc(var(--sf-u) * 14) rgba(28, 36, 78, 0.14);
}

.sf-root .sf-hud__toast.is-info {
  color: #1e40af;
  background: linear-gradient(180deg, #ffffff, #dbeafe);
  box-shadow: inset 0 0 0 1px rgba(37, 99, 235, 0.4), 0 calc(var(--sf-u) * 2) 0 #93c5fd, 0 calc(var(--sf-u) * 6) calc(var(--sf-u) * 14) rgba(28, 36, 78, 0.14);
}

.sf-root .sf-hud__toast.is-good {
  color: #4c1d95;
  background: linear-gradient(180deg, #ffffff, #ede9fe);
  box-shadow: inset 0 0 0 1px rgba(109, 40, 217, 0.42), 0 calc(var(--sf-u) * 2) 0 #c4b5fd, 0 calc(var(--sf-u) * 6) calc(var(--sf-u) * 14) rgba(28, 36, 78, 0.14);
}

/* 播报横幅 / 阵亡复活 / 回城读条 / 虚拟摇杆：在亮白瓷底上同样锐利 */
.sf-root .sf-hud__banner::before {
  background:
    linear-gradient(90deg, rgba(109, 40, 217, 0), rgba(109, 40, 217, 0.9) 28%, #6d28d9 50%, rgba(37, 99, 235, 0.9) 72%, rgba(37, 99, 235, 0)) left top / 100% 1.5px no-repeat,
    linear-gradient(90deg, rgba(109, 40, 217, 0), rgba(109, 40, 217, 0.45) 30%, rgba(37, 99, 235, 0.45) 70%, rgba(37, 99, 235, 0)) left bottom / 100% 1px no-repeat,
    linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.88) 20%, rgba(255, 255, 255, 0.96) 40%, rgba(255, 255, 255, 0.96) 60%, rgba(255, 255, 255, 0.88) 80%, rgba(255, 255, 255, 0));
}

.sf-root .sf-hud__banner::after {
  background: linear-gradient(135deg, #a78bfa, #6d28d9);
  box-shadow: 0 0 calc(var(--sf-u) * 8) rgba(109, 40, 217, 0.75);
}

.sf-root .sf-hud__banner.is-neutral .sf-hud__banner-title {
  background-image: linear-gradient(180deg, #1b2454 0%, #3730a3 48%, #6d28d9 85%, #8b5cf6 100%);
  filter: drop-shadow(0 1px 0 rgba(255, 255, 255, 0.92)) drop-shadow(0 calc(var(--sf-u) * 2) calc(var(--sf-u) * 6) rgba(56, 22, 122, 0.22));
}

.sf-root .sf-hud__banner-sub { color: var(--sf-c-text-2); text-shadow: none; }
.sf-root .sf-hud__banner-sub .is-blue { color: #1d4ed8; }
.sf-root .sf-hud__banner-sub .is-red { color: #dc2626; }
.sf-root .sf-hud__banner-sub .is-gold { color: #5b21b6; }

.sf-root .sf-hud__death::before {
  background: radial-gradient(ellipse closest-side, rgba(255, 255, 255, 0.92), rgba(242, 244, 252, 0.72) 55%, rgba(242, 244, 252, 0));
}

.sf-root .sf-hud__death-title {
  background-image: linear-gradient(180deg, #1e294b 0%, #334155 48%, #64748b 78%, #be123c 100%);
  filter: drop-shadow(0 1px 0 rgba(255, 255, 255, 0.95)) drop-shadow(0 calc(var(--sf-u) * 3) calc(var(--sf-u) * 10) rgba(30, 41, 75, 0.2));
}

.sf-root .sf-hud__death-count {
  background: radial-gradient(circle, #ffffff 58%, rgba(255, 255, 255, 0) 60%), conic-gradient(#6d28d9 calc(var(--p) * 360deg), rgba(45, 62, 128, 0.16) 0);
  box-shadow: 0 0 0 1px rgba(45, 62, 128, 0.18), 0 calc(var(--sf-u) * 6) calc(var(--sf-u) * 18) rgba(28, 36, 78, 0.16);
}

.sf-root .sf-hud__death-count::before {
  background: radial-gradient(circle at 50% 30%, #ffffff, #eef1fa);
  box-shadow: inset 0 0 0 1px rgba(109, 40, 217, 0.28);
}

.sf-root .sf-hud__death-count > b {
  color: #4c1d95;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.95);
}

.sf-root .sf-hud__death-label,
.sf-root .sf-hud__death-tip {
  color: var(--sf-c-text-2);
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.9);
}

.sf-root .sf-hud__death-killer {
  background: rgba(255, 255, 255, 0.94);
  color: var(--sf-c-text);
  box-shadow: inset 0 0 0 1px rgba(220, 38, 38, 0.36), 0 calc(var(--sf-u) * 6) calc(var(--sf-u) * 16) rgba(28, 36, 78, 0.14);
}

.sf-root .sf-hud__death-killer .is-red { color: #dc2626; }

.sf-root .sf-hud__channel-label {
  color: #1e40af;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.92), 0 2px 6px rgba(255, 255, 255, 0.85);
}

.sf-root .sf-hud__channel-bar {
  background: #e5eaf7;
  box-shadow: inset 0 1px 3px rgba(30, 44, 96, 0.2), inset 0 0 0 1px rgba(37, 99, 235, 0.35), 0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 12) rgba(28, 36, 78, 0.14);
}

.sf-root .sf-hud__channel-bar > i {
  background: linear-gradient(90deg, #6d28d9, #2563eb 72%, #60a5fa);
}

.sf-root .sf-hud__gcard-badge {
  color: #ffffff;
  background: linear-gradient(180deg, #8b5cf6, #6d28d9);
}

.sf-root .sf-hud__gcard-dots > i {
  background: rgba(45, 62, 128, 0.16);
  box-shadow: inset 0 0 0 1px rgba(45, 62, 128, 0.28);
}

.sf-root .sf-hud__gcard-dots > i.is-done {
  background: #6d28d9;
  box-shadow: 0 0 0 1px #4c1d95, 0 0 calc(var(--sf-u) * 5) rgba(109, 40, 217, 0.55);
}

.sf-root .sf-hud__gcard-dots > i.is-cur {
  background: #2563eb;
  box-shadow: 0 0 0 max(2px, calc(var(--sf-u) * 2)) rgba(37, 99, 235, 0.28);
}

.sf-root .sf-hud__joy-base {
  background: radial-gradient(circle, rgba(255, 255, 255, 0.52) 0, rgba(235, 240, 252, 0.72) 60%, rgba(220, 228, 248, 0.88) 100%);
  box-shadow: inset 0 0 0 1.5px rgba(109, 40, 217, 0.42), 0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 16) rgba(28, 36, 78, 0.16);
}

.sf-root .sf-hud__joy-base::before {
  background: conic-gradient(from -6deg, rgba(109, 40, 217, 0.65) 0 12deg, transparent 12deg 90deg, rgba(109, 40, 217, 0.65) 90deg 102deg, transparent 102deg 180deg, rgba(109, 40, 217, 0.65) 180deg 192deg, transparent 192deg 270deg, rgba(109, 40, 217, 0.65) 270deg 282deg, transparent 282deg 360deg);
}

.sf-root .sf-hud__joy-knob {
  background: radial-gradient(circle at 40% 30%, #ffffff 0%, #c4b5fd 38%, #6d28d9 100%);
  box-shadow: 0 0 0 2px #ffffff, 0 0 0 max(3px, calc(var(--sf-u) * 3.5)) #4c1d95, 0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 12) rgba(56, 22, 122, 0.34);
}

/* ───────────── 9. 对局商店（白瓷货架卡 0u + 悬停倾斜 + 紫曜 CTA） ───────────── */
.sf-root .sf-hud__shop {
  background: rgba(224, 229, 245, 0.52);
  backdrop-filter: blur(8px);
}

.sf-root .sf-hud__shop-gold { color: #5b21b6; }
.sf-root .sf-hud__shop-auto-row { color: var(--sf-c-text); }
.sf-root .sf-hud__shop-auto.is-on .sf-hud__shop-auto-hint { color: #2563eb; }
.sf-root .sf-hud__shop-prog { color: var(--sf-c-text-2); }
.sf-root .sf-hud__shop-prog-who > b { color: var(--sf-c-text); }
.sf-root .sf-hud__shop-prog-n > b { color: #5b21b6; }

.sf-root .sf-hud__shop-steps > i {
  background: #dce2f2;
  box-shadow: inset 0 1px 2px rgba(30, 44, 96, 0.14);
}

.sf-root .sf-hud__shop-steps > i.is-done {
  background: linear-gradient(90deg, #7c3aed, #6d28d9);
  box-shadow: 0 0 calc(var(--sf-u) * 5) rgba(109, 40, 217, 0.45);
}

.sf-root .sf-hud__shop-steps > i.is-next {
  background: #2563eb;
  box-shadow: 0 0 calc(var(--sf-u) * 6) rgba(37, 99, 235, 0.55);
}

.sf-root .sf-hud__preset-btn {
  border: 0;
  border-radius: calc(var(--sf-u) * 8);
  background: linear-gradient(180deg, #ffffff 0%, #eaeef9 100%);
  color: var(--sf-c-text-2);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 1px rgba(45, 62, 128, 0.14),
    0 calc(var(--sf-u) * 2.5) 0 var(--k3d-wall-porcelain);
}

.sf-root .sf-hud__preset-btn:hover { color: #4c1d95; }

.sf-root .sf-hud__preset-btn.is-on {
  color: #ffffff;
  background: linear-gradient(180deg, #8b5cf6 0%, #6d28d9 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.6),
    0 calc(var(--sf-u) * 2.5) 0 var(--k3d-wall-violet);
}

/* 商店卡片遵循卡片 0px 侧壁规格，靠投影与白瓷厚度拉开层次，取消 ui-sf-ui3d 的黑底边与缩放 */
.sf-root .sf-hud__card {
  border-radius: var(--k3d-r-card);
  color: var(--sf-c-text);
  background: linear-gradient(180deg, #ffffff 0%, #f4f6fd 100%);
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 calc(var(--sf-u) * -4) calc(var(--sf-u) * 8) rgba(176, 188, 224, 0.22),
    0 0 0 1px rgba(45, 62, 128, 0.14),
    0 calc(var(--sf-u) * 8) calc(var(--sf-u) * 20) rgba(30, 38, 82, 0.1);
}

@media (hover: hover) {
  .sf-root .sf-hud__card:hover {
    background: linear-gradient(180deg, #ffffff 0%, #eef2fc 100%);
    box-shadow:
      inset 0 1px 0 #ffffff,
      0 0 0 1.5px rgba(109, 40, 217, 0.42),
      0 calc(var(--sf-u) * 14) calc(var(--sf-u) * 28) rgba(46, 36, 108, 0.16);
  }
}

.sf-root .sf-hud__card:active {
  transform: translateY(calc(var(--sf-u) * 2));
}

.sf-root .sf-hud__card.is-sel {
  background: linear-gradient(180deg, #ffffff 0%, #f2ecff 100%);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 2px #6d28d9,
    0 calc(var(--sf-u) * 12) calc(var(--sf-u) * 26) rgba(91, 33, 182, 0.18);
}

.sf-root .sf-hud__card.is-next:not(.is-sel) {
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 2px #2563eb,
    0 calc(var(--sf-u) * 10) calc(var(--sf-u) * 22) rgba(37, 99, 235, 0.16);
}

.sf-root .sf-hud__card.is-sel.is-next {
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 2px #6d28d9,
    0 calc(var(--sf-u) * 12) calc(var(--sf-u) * 26) rgba(91, 33, 182, 0.22);
}

.sf-root .sf-hud__card-no {
  color: #24388a;
  background: #e6ebf8;
  box-shadow: inset 0 0 0 1px rgba(45, 62, 128, 0.18);
}

.sf-root .sf-hud__card-name { color: var(--sf-c-text); font-weight: 800; }
.sf-root .sf-hud__card-brief { color: var(--sf-c-text-2); }
.sf-root .sf-hud__card-price { color: #5b21b6; }
.sf-root .sf-hud__card.is-poor .sf-hud__card-price { color: #dc2626; }

.sf-root .sf-hud__card-tag.is-next {
  color: #ffffff;
  background: linear-gradient(180deg, #3b82f6, #1d4ed8);
}

.sf-root .sf-hud__card-tag.is-done,
.sf-root .sf-hud__card-tag.is-auto {
  color: #ffffff;
  background: linear-gradient(180deg, #8b5cf6, #6d28d9);
}

.sf-root .sf-hud__card-tag.is-step {
  color: var(--sf-c-text-2);
  background: #e9edf8;
  box-shadow: inset 0 0 0 1px rgba(45, 62, 128, 0.16);
}

.sf-root .sf-hud__shop-detail {
  background: #f3f5fc;
  box-shadow: inset 1px 0 0 rgba(45, 62, 128, 0.14);
}

.sf-root .sf-hud__dt-title { color: var(--sf-c-text-2); }
.sf-root .sf-hud__dt-title.is-next { color: #5b21b6; text-shadow: none; }
.sf-root .sf-hud__dt-name { color: #161d36; }
.sf-root .sf-hud__dt-price { color: #5b21b6; }

.sf-root .sf-hud__dt-sec {
  background: #ffffff;
  box-shadow: inset 0 0 0 1px rgba(45, 62, 128, 0.14);
}

.sf-root .sf-hud__dt-sec.is-build {
  background: #f5f7ff;
  box-shadow: inset 0 0 0 1px rgba(37, 99, 235, 0.24);
}

.sf-root .sf-hud__dt-sec.is-build .sf-dt-label { color: #1d4ed8; }
.sf-root .sf-dt-k { color: var(--sf-c-text-2); }
.sf-root .sf-dt-v { color: #2563eb; }

.sf-root .sf-into__btn {
  background: linear-gradient(180deg, #ffffff, #eaeef9);
  border-color: rgba(45, 62, 128, 0.18);
  color: var(--sf-c-text);
  box-shadow: 0 calc(var(--sf-u) * 2) 0 var(--k3d-wall-porcelain);
}

.sf-root .sf-into__btn:hover {
  border-color: #6d28d9;
  color: #4c1d95;
  background: #f3f0ff;
}

.sf-root .sf-into__btn b { color: #5b21b6; }

.sf-root .sf-hud__dt-save { color: var(--sf-c-text-2); }
.sf-root .sf-hud__dt-save-bar { background: #dce2f2; box-shadow: inset 0 1px 2px rgba(30, 44, 96, 0.14); }
.sf-root .sf-hud__dt-save-bar > i { background: linear-gradient(90deg, #6d28d9, #2563eb); }

.sf-root .sf-hud__shop-inv {
  background: #eef1fa;
  box-shadow: inset 0 1px 0 rgba(45, 62, 128, 0.14);
}

.sf-root .sf-hud__shop-slots .sf-slot--empty {
  background: #e3e8f6;
  box-shadow: inset 0 1px 3px rgba(36, 48, 96, 0.14), inset 0 0 0 1px rgba(45, 62, 128, 0.18);
}

.sf-root .sf-slot-key {
  color: #1e2952;
  background: #ffffff;
  box-shadow: 0 0 0 1px rgba(45, 62, 128, 0.22);
}

.sf-root .sf-hud__shop-undo {
  color: #ffffff;
  background: linear-gradient(180deg, #3b82f6 0%, #2563eb 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.55),
    0 calc(var(--sf-u) * 2.5) 0 #1d4ed8,
    0 calc(var(--sf-u) * 6) calc(var(--sf-u) * 14) rgba(37, 99, 235, 0.24);
}

.sf-root .sf-hud__shop-undo:disabled {
  color: var(--sf-c-text-3);
  background: #e3e8f6;
  box-shadow: inset 0 0 0 1px rgba(45, 62, 128, 0.16);
}

.sf-root .sf-hud__shop-autocons {
  background: #ffffff;
  box-shadow: inset 0 0 0 1px rgba(45, 62, 128, 0.16);
}

.sf-root .sf-hud__shop-autocons.is-on {
  box-shadow: inset 0 0 0 1.5px rgba(37, 99, 235, 0.55);
}

.sf-root .sf-hud__shop-autocons-row { color: var(--sf-c-text); }
.sf-root .sf-hud__shop-autocons.is-on .sf-hud__shop-autocons-hint { color: #2563eb; }
.sf-root .sf-hud__shop-autocons.is-warn .sf-hud__shop-autocons-hint { color: #d97706; }

/* ───────────── 10. 记分板（白瓷战绩行） ───────────── */
.sf-root .sf-hud__sb.is-pinned {
  background: rgba(224, 229, 245, 0.5);
  backdrop-filter: blur(8px);
}

.sf-root .sf-hud__sb-body {
  --cols: minmax(0, 1.35fr) minmax(calc(var(--sf-u) * 114), 0.95fr) minmax(calc(var(--sf-u) * 42), 0.45fr) minmax(calc(var(--sf-u) * 56), 0.55fr) calc(var(--sf-u) * 182);
}

.sf-root .sf-hud__sb-time { color: var(--sf-c-text-2); }
.sf-root .sf-hud__sb-cols {
  color: var(--sf-c-text-3);
  letter-spacing: 0.04em;
}

.sf-root .sf-hud__sb-kdah {
  display: flex;
  justify-content: center;
  width: 100%;
}

.sf-root .sf-hud__sb-kdah .sf-hud__sb-long,
.sf-root .sf-hud__sb-kdah .sf-hud__sb-short,
.sf-root .sf-hud__sb-kda {
  display: grid;
  grid-template-columns: minmax(2.4em, 1fr) auto minmax(2.4em, 1fr) auto minmax(2.4em, 1fr);
  align-items: center;
  justify-items: center;
  column-gap: calc(var(--sf-u) * 3);
  width: max(calc(var(--sf-u) * 108), 100%);
}

.sf-root .sf-hud__sb-kdah .sf-hud__sb-short {
  display: none;
}

.sf-root .sf-hud__sb-kdah em {
  font-style: normal;
  white-space: nowrap;
}

.sf-root .sf-hud__sb-kdah i,
.sf-root .sf-hud__sb-kda i {
  font-style: normal;
  margin: 0;
  color: var(--sf-c-text-4);
}

.sf-root .sf-hud__sb-items {
  width: calc(var(--sf-u) * 182);
  justify-content: center;
}

@media (orientation: portrait) {
  .sf-root .sf-hud__sb-body {
    --cols: minmax(0, 1.5fr) minmax(calc(var(--sf-u) * 76), 0.9fr) minmax(calc(var(--sf-u) * 34), 0.4fr) minmax(calc(var(--sf-u) * 46), 0.5fr);
  }
  .sf-root .sf-hud__sb-kdah .sf-hud__sb-long {
    display: none;
  }
  .sf-root .sf-hud__sb-kdah .sf-hud__sb-short {
    display: grid;
    grid-template-columns: minmax(1.5em, 1fr) auto minmax(1.5em, 1fr) auto minmax(1.5em, 1fr);
    width: max(calc(var(--sf-u) * 72), 100%);
  }
  .sf-root .sf-hud__sb-kda {
    grid-template-columns: minmax(1.5em, 1fr) auto minmax(1.5em, 1fr) auto minmax(1.5em, 1fr);
    width: max(calc(var(--sf-u) * 72), 100%);
  }
  .sf-root .sf-hud__sb-items {
    width: auto;
    justify-content: flex-start;
  }
}

.sf-root .sf-hud__sb-team.is-blue {
  color: #1d4ed8;
  background: linear-gradient(90deg, rgba(37, 99, 235, 0.16), rgba(37, 99, 235, 0.03));
  box-shadow: inset 3px 0 0 #2563eb;
}

.sf-root .sf-hud__sb-team.is-red {
  color: #be123c;
  background: linear-gradient(90deg, rgba(225, 29, 72, 0.14), rgba(225, 29, 72, 0.03));
  box-shadow: inset 3px 0 0 #dc2626;
}

.sf-root .sf-hud__sb-team span { color: var(--sf-c-text-2); }

.sf-root .sf-hud__sb-row {
  background: rgba(255, 255, 255, 0.9);
  color: var(--sf-c-text);
  box-shadow: inset 0 -1px 0 rgba(45, 62, 128, 0.1);
}

.sf-root .sf-hud__sb-row:nth-child(odd) {
  background: rgba(239, 243, 252, 0.85);
}

.sf-root .sf-hud__sb-row.is-me {
  background: linear-gradient(90deg, rgba(16, 185, 129, 0.14), rgba(255, 255, 255, 0.94));
  box-shadow: inset 0 0 0 1px rgba(5, 150, 105, 0.45), inset 3px 0 0 #059669;
}

.sf-root .sf-hud__sb-lv {
  color: #ffffff;
  background: linear-gradient(180deg, #8b5cf6, #6d28d9);
  box-shadow: 0 0 0 1.5px #ffffff;
}

.sf-root .sf-hud__sb-kda .is-d { color: #dc2626; }
.sf-root .sf-hud__sb-kda .is-a { color: var(--sf-c-text-2); }
.sf-root .sf-hud__sb-gold { color: #5b21b6; }
.sf-root .sf-hud__sb-items .sf-slot--empty { background: #e6ebf8; }

/* ───────────── 11. 结算页（昼光白瓷战绩总览 + 紫曜 CTA） ───────────── */
.sf-root .sf-result {
  background: rgba(242, 240, 250, 0.62);
  --tone: #6d28d9;
  --tone-rgb: 109, 40, 217;
}

.sf-root .sf-result--lose {
  --tone: #475569;
  --tone-rgb: 71, 85, 105;
}

.sf-root .sf-result--win .sf-result__title {
  background-image: linear-gradient(180deg, #1b2454 0%, #3730a3 48%, #6d28d9 85%, #8b5cf6 100%);
  filter: drop-shadow(0 1px 0 rgba(255, 255, 255, 0.95)) drop-shadow(0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 14) rgba(109, 40, 217, 0.24));
}

.sf-root .sf-result--lose .sf-result__title {
  background-image: linear-gradient(180deg, #1e294b 0%, #334155 46%, #475569 78%, #9f1239 100%);
  filter: drop-shadow(0 1px 0 rgba(255, 255, 255, 0.92)) drop-shadow(0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 14) rgba(30, 41, 75, 0.2));
}

.sf-root .sf-result__sub {
  color: var(--sf-c-text-2);
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.9);
}

.sf-root .sf-result__vs .is-blue { color: #1d4ed8; text-shadow: none; }
.sf-root .sf-result__vs .is-red { color: #dc2626; text-shadow: none; }
.sf-root .sf-result__vs small,
.sf-root .sf-result__chip { color: var(--sf-c-text-2); }
.sf-root .sf-result__chip .sf-i { color: #6d28d9; }
.sf-root .sf-result__chip b { color: var(--sf-c-text); }

.sf-root .sf-rt__head {
  color: var(--sf-c-text-3);
  background: linear-gradient(180deg, #f8f9fe 75%, rgba(248, 249, 254, 0));
}

.sf-root .sf-rt__team {
  color: var(--sf-c-text-2);
  background: linear-gradient(90deg, rgba(var(--team-rgb), 0.16), rgba(var(--team-rgb), 0.03) 70%);
}

.sf-root .sf-rt__team b {
  color: color-mix(in srgb, rgb(var(--team-rgb)) 68%, #161d36);
}

.sf-root .sf-rt__team .sf-num { color: var(--sf-c-text); }

.sf-root .sf-rt__row {
  background: rgba(255, 255, 255, 0.94);
  color: var(--sf-c-text);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 1px rgba(45, 62, 128, 0.12),
    0 calc(var(--sf-u) * 2) 0 var(--k3d-wall-porcelain);
}

.sf-root .sf-rt__row.is-me {
  background: linear-gradient(90deg, rgba(16, 185, 129, 0.14), rgba(255, 255, 255, 0.96) 60%);
  box-shadow:
    inset 0 0 0 1px rgba(5, 150, 105, 0.45),
    inset max(3px, calc(var(--sf-u) * 3)) 0 0 #059669,
    0 calc(var(--sf-u) * 2) 0 #9fc8b8;
}

.sf-root .sf-rt__row.is-mvp:not(.is-me) {
  background: linear-gradient(90deg, rgba(109, 40, 217, 0.12), rgba(255, 255, 255, 0.96) 55%);
  box-shadow: inset 0 0 0 1px rgba(109, 40, 217, 0.36), 0 calc(var(--sf-u) * 2) 0 var(--k3d-wall-porcelain);
}

.sf-root .sf-rt__lv {
  color: #ffffff;
  background: #24388a;
  box-shadow: 0 0 0 1.5px #ffffff;
}

.sf-root .sf-rt__val { color: var(--sf-c-text); }
.sf-root .sf-rt__kda .is-d { color: #dc2626; }
.sf-root .sf-rt__kda .is-a { color: var(--sf-c-text-2); }
.sf-root .sf-rt__gold { color: #5b21b6; }

.sf-root .sf-rt__bar { background: #dde3f3; }
.sf-root .sf-rt__bar--dealt i { background: color-mix(in srgb, rgb(var(--team-rgb)) 80%, #1e2952); }
.sf-root .sf-rt__bar--taken i { background: #64748b; }
.sf-root .sf-rt__items .sf-slot--empty { background: #e6ebf8; }
.sf-root .sf-rt__score .sf-rt__val { color: var(--sf-c-text); }
.sf-root .sf-rt__row.is-mvp .sf-rt__score .sf-rt__val { color: #5b21b6; text-shadow: none; }

/* ───────────── 12. 第 15 页「3D 参考 (kit-3d)」晨曦白瓷重构 ───────────── */
.sf-root .k3 {
  color: var(--sf-c-text);
  background:
    radial-gradient(62% 52% at 50% 10%, rgba(255, 255, 255, 0.92), rgba(255, 255, 255, 0) 70%),
    radial-gradient(48% 42% at 16% 24%, rgba(248, 212, 232, 0.7), rgba(248, 212, 232, 0) 72%),
    linear-gradient(165deg, #fdf5f8 0%, #f3effb 46%, #e4eaf9 100%);
}

.sf-root .k3__eyebrow { color: #5b21b6; font-weight: 800; }
.sf-root .k3__title { color: #1b2454; }
.sf-root .k3__lead { color: var(--sf-c-text-2); }
.sf-root .k3__lead b { color: #5b21b6; }
.sf-root .k3__lead code,
.sf-root .k3__rules code {
  color: #4c1d95;
  background: rgba(109, 40, 217, 0.12);
}

.sf-root .k3__sechead { border-bottom-color: rgba(45, 62, 128, 0.14); }
.sf-root .k3__sechead h2 { color: #1e2952; }
.sf-root .k3__sechead span { color: var(--sf-c-text-3); }

.sf-root .k3__stage {
  background: #e7ecf8;
  box-shadow: inset 0 2px 6px rgba(36, 48, 96, 0.14), inset 0 0 0 1px rgba(45, 62, 128, 0.12);
}

.sf-root .k3__note { color: var(--sf-c-text-3); }
.sf-root .k3__note b { color: #161d36; }

/* 3D 参考按钮：紫曜主按钮 + 钴蓝侧按钮 + 白瓷幽灵按钮 */
.sf-root .k3-btn {
  --edge: #3b0d87;
  --f1: #8b5cf6;
  --f2: #6d28d9;
  --f3: #5519b8;
  --ink: #ffffff;
  box-shadow:
    inset 0 1px 0 rgba(244, 236, 255, 0.78),
    inset 0 -4px 7px rgba(36, 8, 86, 0.36),
    0 6px 0 var(--edge),
    0 13px 22px rgba(56, 22, 122, 0.3);
}

.sf-root .k3-btn::before {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.36), rgba(255, 255, 255, 0));
}

.sf-root .k3-btn:hover {
  box-shadow:
    inset 0 1px 0 rgba(250, 244, 255, 0.88),
    inset 0 -4px 7px rgba(36, 8, 86, 0.3),
    0 8px 0 var(--edge),
    0 20px 30px rgba(56, 22, 122, 0.25);
}

.sf-root .k3-btn:active {
  box-shadow:
    inset 0 1px 0 rgba(244, 236, 255, 0.6),
    inset 0 -3px 6px rgba(36, 8, 86, 0.45),
    0 2px 0 var(--edge),
    0 5px 10px rgba(56, 22, 122, 0.36);
}

.sf-root .k3-btn--side {
  --edge: #143696;
  --f1: #3b82f6;
  --f2: #2563eb;
  --f3: #1d4ed8;
  --ink: #ffffff;
  box-shadow:
    inset 0 1px 0 rgba(224, 242, 254, 0.82),
    inset 0 -4px 7px rgba(16, 40, 118, 0.36),
    0 6px 0 var(--edge),
    0 13px 22px rgba(29, 78, 216, 0.28);
}

.sf-root .k3-btn--side:hover {
  box-shadow:
    inset 0 1px 0 rgba(224, 242, 254, 0.9),
    inset 0 -4px 7px rgba(16, 40, 118, 0.3),
    0 8px 0 var(--edge),
    0 20px 30px rgba(29, 78, 216, 0.24);
}

.sf-root .k3-btn--side:active {
  box-shadow:
    inset 0 1px 0 rgba(224, 242, 254, 0.65),
    inset 0 -3px 6px rgba(16, 40, 118, 0.44),
    0 2px 0 var(--edge),
    0 5px 10px rgba(29, 78, 216, 0.34);
}

.sf-root .k3-btn--ghost {
  --edge: #a8b4d2;
  --f1: #ffffff;
  --f2: #f1f3fb;
  --f3: #e2e7f6;
  --ink: #36456e;
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 -3px 6px rgba(148, 160, 200, 0.34),
    0 4px 0 var(--edge),
    0 10px 18px rgba(30, 38, 82, 0.14);
}

.sf-root .k3-btn--ghost:hover {
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 -3px 6px rgba(148, 160, 200, 0.28),
    0 6px 0 var(--edge),
    0 16px 26px rgba(30, 38, 82, 0.12);
}

.sf-root .k3-btn--ghost:active {
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.72),
    inset 0 -2px 5px rgba(148, 160, 200, 0.42),
    0 1px 0 var(--edge),
    0 4px 8px rgba(30, 38, 82, 0.2);
}

/* 3D 参考卡片：纯白瓷体 + 0px 侧壁 + 紫曜高光 */
.sf-root .k3-card {
  background: linear-gradient(158deg, #ffffff 0%, #f4f6fd 100%);
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 -8px 18px rgba(176, 188, 224, 0.22),
    0 14px 30px rgba(30, 38, 82, 0.12),
    0 0 0 1px rgba(45, 62, 128, 0.14);
}

.sf-root .k3-card:hover {
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 -8px 18px rgba(176, 188, 224, 0.26),
    0 20px 38px rgba(46, 36, 108, 0.18),
    0 0 0 1.5px rgba(109, 40, 217, 0.42);
}

.sf-root .k3-card__glow {
  background: radial-gradient(240px 170px at var(--mx) var(--my), rgba(139, 92, 246, 0.16), transparent 72%);
}

.sf-root .k3-card h3 { color: #161d36; }
.sf-root .k3-card__sub { color: #5b21b6; font-weight: 700; }
.sf-root .k3-card__stats div { border-top-color: rgba(45, 62, 128, 0.12); }
.sf-root .k3-card__stats dt { color: var(--sf-c-text-3); }
.sf-root .k3-card__stats dd { color: #1d4ed8; }

/* 3D 参考图标键：白瓷立体键帽 */
.sf-root .k3-key {
  color: #24388a;
  background: linear-gradient(180deg, #ffffff 0%, #eff2fb 64%, #e2e7f6 100%);
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 -4px 8px rgba(154, 166, 206, 0.36),
    0 5px 0 var(--k3d-wall-porcelain),
    0 12px 20px rgba(30, 38, 82, 0.16);
}

.sf-root .k3-key:hover {
  color: #5b21b6;
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 -4px 8px rgba(154, 166, 206, 0.28),
    0 7px 0 var(--k3d-wall-porcelain),
    0 16px 26px rgba(30, 38, 82, 0.14);
}

.sf-root .k3-key:active {
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.8),
    inset 0 -2px 5px rgba(145, 158, 198, 0.45),
    0 2px 0 var(--k3d-wall-porcelain),
    0 4px 8px rgba(30, 38, 82, 0.22);
}

.sf-root .k3__rules li {
  color: var(--sf-c-text-2);
  background: rgba(255, 255, 255, 0.92);
  box-shadow: inset 0 0 0 1px rgba(45, 62, 128, 0.14), 0 6px 16px rgba(30, 38, 82, 0.06);
}

.sf-root .k3__rules li::before {
  background: linear-gradient(180deg, #8b5cf6, #6d28d9);
  box-shadow: 0 2px 0 #3b0d87;
}

.sf-root .k3__rules b { color: #161d36; }

@media (prefers-reduced-motion: reduce) {
  .k3d-tilt,
  .k3-card,
  .sf-home__start .sf-btn--primary {
    animation: none !important;
    transform: none !important;
  }
}

/* ───────────── 13. 装备属性微标与悬浮公式卡（默认只显示图标+数值，详情显示完整名称，悬停显示计算公式） ───────────── */
.sf-root .sf-hud__card-brief {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: calc(var(--sf-u) * 4);
  overflow: visible;
  -webkit-line-clamp: unset;
  margin-top: calc(var(--sf-u) * 2);
}

@media (max-width: 900px) and (min-height: 460px) {
  .sf-root .sf-hud__card-brief {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-start;
    white-space: normal;
    gap: calc(var(--sf-u) * 3);
  }
}

.sf-root .sf-cdx__item-stats {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: calc(var(--sf-u) * 4);
  margin-top: calc(var(--sf-u) * 3);
}

.sf-root .sf-istag {
  --sc: #475569;
  --sc-bg: #eef2fa;
  display: inline-flex;
  align-items: center;
  gap: calc(var(--sf-u) * 3.5);
  padding: max(2px, calc(var(--sf-u) * 2)) max(6px, calc(var(--sf-u) * 6));
  border-radius: calc(var(--sf-u) * 6);
  background: var(--sc-bg);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.9),
    inset 0 0 0 1px color-mix(in srgb, var(--sc) 24%, transparent);
  color: #1e2952;
  font-family: var(--sf-font-num);
  font-size: max(10.5px, calc(var(--sf-u) * 11));
  font-weight: 800;
  line-height: 1.2;
  white-space: nowrap;
  cursor: help;
  transition: transform 0.12s var(--k3d-ease), box-shadow 0.14s ease, background 0.14s ease;
}

.sf-root .sf-cdx__item.is-active .sf-istag,
.sf-root .sf-hud__card.is-sel .sf-istag {
  background: rgba(255, 255, 255, 0.94);
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 0 0 1px color-mix(in srgb, var(--sc) 36%, transparent);
}

@media (hover: hover) {
  .sf-root .sf-istag:hover {
    transform: translateY(-1px);
    background: #ffffff;
    box-shadow:
      inset 0 1px 0 #ffffff,
      inset 0 0 0 1.5px var(--sc),
      0 3px 8px rgba(30, 38, 82, 0.14);
  }
}

.sf-root .sf-istag__ico {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: max(13px, calc(var(--sf-u) * 13.5));
  height: max(13px, calc(var(--sf-u) * 13.5));
  flex: none;
}

.sf-root .sf-istag__ico svg {
  width: 100%;
  height: 100%;
  display: block;
}

.sf-root .sf-istag b {
  font-weight: 800;
  color: #161d36;
}

/* 详情面板内的属性行（显示小图标 + 属性全名 + 数值）与公式悬停交互 */
.sf-root .sf-hud__dt-stat .sf-dt-ico,
.sf-root .sf-cdx__itstat .sf-dt-ico {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: max(16px, calc(var(--sf-u) * 16));
  height: max(16px, calc(var(--sf-u) * 16));
  flex: none;
}

.sf-root .sf-hud__dt-stat .sf-dt-ico svg,
.sf-root .sf-cdx__itstat .sf-dt-ico svg {
  width: 100%;
  height: 100%;
  display: block;
}

.sf-root .sf-hud__dt-stat[data-stat] {
  padding: calc(var(--sf-u) * 4) calc(var(--sf-u) * 7);
  border-radius: calc(var(--sf-u) * 6);
  background: #f4f6fc;
  box-shadow: inset 0 0 0 1px rgba(45, 62, 128, 0.1);
  cursor: help;
  transition: background 0.14s ease, box-shadow 0.14s ease;
}

.sf-root .sf-cdx__itstat[data-stat] {
  cursor: help;
  transition: background 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease;
}

@media (hover: hover) {
  .sf-root .sf-hud__dt-stat[data-stat]:hover {
    background: #eef2ff;
    box-shadow: inset 0 0 0 1.5px rgba(109, 40, 217, 0.38);
  }
  .sf-root .sf-cdx__itstat[data-stat]:hover {
    background: #ffffff;
    border-color: rgba(109, 40, 217, 0.44);
    box-shadow: 0 4px 10px rgba(46, 36, 108, 0.1);
  }
}

/* 商店详情面板中的被动 / 主动区块晨曦白瓷适配 */
.sf-root .sf-hud__dt-sec.is-passive {
  background: #fff7ed;
  box-shadow: inset 0 0 0 1px rgba(194, 65, 12, 0.28);
}

.sf-root .sf-hud__dt-sec.is-passive .sf-dt-label,
.sf-root .sf-hud__dt-sec.is-passive .sf-hud__dt-h {
  color: #c2410c;
}

.sf-root .sf-hud__dt-sec.is-active {
  background: #eff6ff;
  box-shadow: inset 0 0 0 1px rgba(37, 99, 235, 0.28);
}

.sf-root .sf-hud__dt-sec.is-active .sf-dt-label,
.sf-root .sf-hud__dt-sec.is-active .sf-hud__dt-h {
  color: #1d4ed8;
}

.sf-root .sf-hud__dt-p {
  color: var(--sf-c-text-2);
}

.sf-root .sf-hud__dt-active-cd {
  color: var(--sf-c-text-3);
}

/* 悬浮计算公式提示卡（挂在 body，覆写 .sf-root 的 inset:0 与全屏尺寸） */
.sf-root.sf-stat-ftip {
  position: fixed;
  left: 0;
  top: 0;
  right: auto;
  bottom: auto;
  width: max-content;
  height: auto;
  min-width: max(224px, calc(var(--sf-u) * 244));
  max-width: min(92vw, max(360px, calc(var(--sf-u) * 384)));
  overflow: visible;
  z-index: 9999;
  pointer-events: none;
  padding: max(9px, calc(var(--sf-u) * 10)) max(11px, calc(var(--sf-u) * 12));
  border-radius: calc(var(--sf-u) * 11);
  background: linear-gradient(180deg, #ffffff 0%, #f5f7fe 100%);
  color: var(--sf-c-text);
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset -1px 0 0 rgba(255, 255, 255, 0.85),
    0 0 0 1px rgba(45, 62, 128, 0.18),
    0 14px 28px rgba(24, 30, 68, 0.22);
  opacity: 0;
  transform: translateY(4px);
  transition: opacity 0.12s ease, transform 0.12s ease;
}

.sf-root.sf-stat-ftip[hidden] {
  display: none;
}

.sf-root.sf-stat-ftip.is-visible {
  opacity: 1;
  transform: translateY(0);
}

.sf-stat-ftip__head {
  display: flex;
  align-items: center;
  gap: calc(var(--sf-u) * 6);
  margin-bottom: calc(var(--sf-u) * 5);
}

.sf-stat-ftip__head.is-item {
  padding-left: calc(var(--sf-u) * 7);
  border-left: 3px solid var(--hc, #6d28d9);
}

.sf-stat-ftip__ico {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: max(18px, calc(var(--sf-u) * 18));
  height: max(18px, calc(var(--sf-u) * 18));
  padding: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  flex: none;
}

.sf-stat-ftip__ico svg {
  width: 100%;
  height: 100%;
  display: block;
}

.sf-stat-ftip__title {
  font-size: max(12.5px, calc(var(--sf-u) * 13.5));
  font-weight: 800;
  color: #161d36;
}

.sf-stat-ftip__val {
  margin-left: auto;
  font-family: var(--sf-font-num);
  font-size: max(12px, calc(var(--sf-u) * 12.5));
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: var(--sc, #1d4ed8);
}

.sf-stat-ftip__price {
  margin-left: auto;
  font-family: var(--sf-font-num);
  font-size: max(11px, calc(var(--sf-u) * 11.5));
  font-weight: 800;
  color: #5b21b6;
}

.sf-stat-ftip__expr {
  padding: calc(var(--sf-u) * 5) calc(var(--sf-u) * 8);
  border-radius: calc(var(--sf-u) * 6);
  background: #17203d;
  color: #f8fafc;
  font-family: var(--sf-font-num);
  font-size: max(10.5px, calc(var(--sf-u) * 11));
  line-height: 1.45;
  box-shadow: inset 0 1px 2px rgba(6, 10, 28, 0.4);
}

.sf-stat-ftip__expr i {
  font-style: normal;
  font-weight: 800;
}

.sf-stat-ftip__expr .t-phys { color: #fb923c; font-weight: 700; }
.sf-stat-ftip__expr .t-mana { color: #38bdf8; font-weight: 700; }
.sf-stat-ftip__expr .t-mag { color: #c084fc; font-weight: 700; }
.sf-stat-ftip__expr .t-mr { color: #d8b4fe; font-weight: 700; }
.sf-stat-ftip__expr .t-true { color: #ffffff; font-weight: 800; text-shadow: 0 0 8px rgba(255, 255, 255, 0.35); }
.sf-stat-ftip__expr .t-hp { color: #4ade80; font-weight: 700; }
.sf-stat-ftip__expr .t-shield { color: #fcd34d; font-weight: 700; }
.sf-stat-ftip__expr .t-armor { color: #cbd5e1; font-weight: 700; }
.sf-stat-ftip__expr .t-as { color: #2dd4bf; font-weight: 700; }
.sf-stat-ftip__expr .t-ms { color: #5eead4; font-weight: 700; }
.sf-stat-ftip__expr .t-crit { color: #fde047; font-weight: 700; }
.sf-stat-ftip__expr .t-dmg { color: #fb7185; font-weight: 700; }
.sf-stat-ftip__expr .t-skill { color: #93a8ff; font-weight: 700; }
.sf-stat-ftip__expr .t-lv { color: #e2e8f0; font-weight: 700; }

.sf-stat-ftip__note {
  margin-top: calc(var(--sf-u) * 5);
  font-size: max(10.5px, calc(var(--sf-u) * 11));
  line-height: 1.4;
  color: var(--sf-c-text-2);
}

.sf-stat-ftip__list {
  display: flex;
  flex-direction: column;
  gap: calc(var(--sf-u) * 5);
}

.sf-stat-ftip__irow {
  display: flex;
  flex-direction: column;
  gap: calc(var(--sf-u) * 3);
}

.sf-stat-ftip__ihead {
  display: flex;
  align-items: center;
  gap: calc(var(--sf-u) * 5);
}

.sf-stat-ftip__ihead .sf-stat-ftip__ico {
  width: max(15px, calc(var(--sf-u) * 15));
  height: max(15px, calc(var(--sf-u) * 15));
  padding: 0;
  border-radius: 0;
}

.sf-stat-ftip__iname {
  font-size: max(11.5px, calc(var(--sf-u) * 12));
  font-weight: 800;
  color: #1e2952;
}

.sf-stat-ftip__eff {
  margin-top: calc(var(--sf-u) * 5);
  padding: calc(var(--sf-u) * 5) calc(var(--sf-u) * 7);
  border-radius: calc(var(--sf-u) * 6);
  background: #f5f3ff;
  border: 1px solid rgba(109, 40, 217, 0.22);
  display: flex;
  flex-direction: column;
  gap: calc(var(--sf-u) * 2);
  font-size: max(10px, calc(var(--sf-u) * 10.5));
  line-height: 1.4;
  color: var(--sf-c-text-2);
}

.sf-stat-ftip__eff b {
  color: #5b21b6;
  font-weight: 800;
}

/* HUD 英雄属性条悬浮全属性面板 */
.sf-root.sf-stat-ftip.is-hero-stats {
  width: min(94vw, max(500px, calc(var(--sf-u) * 560)));
  max-width: min(94vw, max(500px, calc(var(--sf-u) * 560)));
}

.sf-stat-ftip__head.is-hero {
  padding-left: calc(var(--sf-u) * 7);
  border-left: 3px solid #6d28d9;
  margin-bottom: calc(var(--sf-u) * 7);
}

.sf-stat-ftip__hbadge {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 5px;
  background: #ede9fe;
  color: #5b21b6;
  font-size: max(10px, calc(var(--sf-u) * 10.5));
  font-weight: 800;
}

.sf-stat-ftip__hgrid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: calc(var(--sf-u) * 5);
}

@media (max-width: 560px) {
  .sf-root.sf-stat-ftip.is-hero-stats {
    width: min(94vw, 360px);
    max-width: min(94vw, 360px);
  }
  .sf-stat-ftip__hgrid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.sf-stat-ftip__hcell {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: calc(var(--sf-u) * 4) calc(var(--sf-u) * 6);
  border-radius: calc(var(--sf-u) * 6);
  background: #f4f6fc;
  box-shadow: inset 0 0 0 1px rgba(45, 62, 128, 0.1);
}

.sf-stat-ftip__hrow {
  display: flex;
  align-items: center;
  gap: calc(var(--sf-u) * 4);
}

.sf-stat-ftip__hrow .sf-stat-ftip__ico {
  width: max(15px, calc(var(--sf-u) * 15));
  height: max(15px, calc(var(--sf-u) * 15));
  padding: 0;
  border-radius: 0;
}

.sf-stat-ftip__hrow .sf-stat-ftip__iname {
  font-size: max(10.5px, calc(var(--sf-u) * 11));
  white-space: nowrap;
}

.sf-stat-ftip__hrow .sf-stat-ftip__val {
  font-size: max(11px, calc(var(--sf-u) * 11.5));
  white-space: nowrap;
}

.sf-stat-ftip__hsub {
  font-size: max(9.5px, calc(var(--sf-u) * 9.5));
  line-height: 1.25;
  color: var(--sf-c-text-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sf-stat-ftip__hfoot {
  margin-top: calc(var(--sf-u) * 6);
  padding-top: calc(var(--sf-u) * 5);
  border-top: 1px solid rgba(45, 62, 128, 0.12);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: calc(var(--sf-u) * 8);
  font-size: max(10px, calc(var(--sf-u) * 10.5));
  color: var(--sf-c-text-2);
}

.sf-stat-ftip__hfoot b {
  color: #5b21b6;
  font-weight: 800;
  white-space: nowrap;
}

/* ───────────── 14. 全界面布局与尺寸重构 ───────────── */

/* 14.1 主界面：由居中单列改为左徽右卡的非对称双栏陈列 + 更大主操作区 */
@media (min-width: 901px) and (min-height: 521px) {
  .sf-root .sf-home {
    grid-template-columns: minmax(0, 1.15fr) minmax(300px, calc(var(--sf-u) * 410));
    grid-template-rows: minmax(0, 1fr) auto auto auto;
    align-items: center;
    gap: calc(var(--sf-u) * 28);
    padding: calc(var(--sf-u) * 36) max(4vw, calc(var(--sf-u) * 56)) calc(var(--sf-u) * 24);
  }
  .sf-root .sf-home__logo {
    grid-column: 1;
    grid-row: 1;
    align-self: center;
    align-items: flex-start;
    padding-bottom: 0;
  }
  .sf-root .sf-logo {
    align-items: flex-start;
  }
  .sf-root .sf-logo__sub {
    align-self: flex-start;
    justify-content: center;
  }
  .sf-root .sf-logo__tag {
    text-align: left;
  }
  .sf-root .sf-home__menu {
    grid-column: 2;
    grid-row: 1;
    width: 100%;
    padding: calc(var(--sf-u) * 24) calc(var(--sf-u) * 22);
    border-radius: calc(var(--sf-u) * 22);
    background: rgba(255, 255, 255, 0.88);
    backdrop-filter: blur(12px);
    box-shadow:
      inset 0 1px 0 #ffffff,
      0 0 0 1px rgba(45, 62, 128, 0.14),
      0 calc(var(--sf-u) * 14) calc(var(--sf-u) * 34) rgba(28, 36, 82, 0.14);
  }
  /* 卡片内部只有两列副按钮：卡片最宽 410u，塞三列会把「地图编辑器」挤爆 */
  .sf-root .sf-home .sf-home__menu,
  .sf-root .sf-home .sf-home__menu.has-gb { width: 100%; }
  .sf-root .sf-home .sf-home__side,
  .sf-root .sf-home .sf-home__menu.has-gb .sf-home__side { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: calc(var(--sf-u) * 10); }
  .sf-root .sf-home .sf-home__menu.has-gb .sf-home__side .sf-btn { padding: 0 calc(var(--sf-u) * 12); letter-spacing: 0.04em; }
  .sf-root .sf-home__start .sf-btn--lg {
    --sf-btn-h: max(54px, calc(var(--sf-u) * 62));
    font-size: max(16px, calc(var(--sf-u) * 18));
  }
  /* 桌面端新手引导在白卡片里，得换回深色字 */
  .sf-root .sf-home__guide { color: #1d2647; text-shadow: 0 1px 0 rgba(255, 255, 255, 0.92); }
  .sf-root .sf-home__guide small { color: #5a6a94; }
  .sf-root .sf-home__guide-box { background: #ffffff; border-color: rgba(79, 70, 229, 0.36); box-shadow: inset 0 1px 3px rgba(30, 44, 96, 0.14); }
  .sf-root .sf-home__foot {
    grid-column: 1 / -1;
    grid-row: 2;
  }
  .sf-root .sf-home__stats { grid-column: 1 / -1; grid-row: 3; justify-self: center; }
  .sf-root .sf-home__mobbar { grid-column: 1 / -1; grid-row: 4; }
}

/* 14.2 设置弹窗：加宽窗体并升级为 2×2 双栏分组卡片矩阵 */
@media (min-width: 781px) {
  .sf-root .sf-dialog--settings {
    width: min(94vw, calc(var(--sf-u) * 1040));
    max-width: 94vw;
  }
  .sf-root .sf-settings {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: calc(var(--sf-u) * 14);
    align-items: stretch;
  }
  .sf-root .sf-settings__group {
    background: #f5f7fd;
    border-radius: calc(var(--sf-u) * 12);
    padding: calc(var(--sf-u) * 14) calc(var(--sf-u) * 16);
    box-shadow: inset 0 0 0 1px rgba(45, 62, 128, 0.12);
  }
}

/* 14.3 操作说明：已全面重构为全视口战术手册工作区（样式定义见文末第 16 节 .sf-guide） */

/* 14.4 选人界面：将「左花名册-中舞台-右详情」镜像翻转为「左详情-中舞台-右花名册」并放大核心组件 */
@media (min-width: 901px) and (min-height: 521px) {
  .sf-root .sf-select__main {
    grid-template-columns: clamp(310px, calc(var(--sf-u) * 468), 37vw) minmax(0, 1fr) clamp(210px, calc(var(--sf-u) * 304), 28vw);
    grid-template-areas:
      'detail stage roster'
      'detail go roster';
    gap: calc(var(--sf-u) * 14) calc(var(--sf-u) * 20);
  }
  .sf-root .sf-select__detail {
    min-height: 0;
  }
  .sf-root .sf-select__roster > .sf-hcard {
    height: max(58px, calc(var(--sf-u) * 74));
  }
  .sf-root .sf-radar {
    width: max(174px, calc(var(--sf-u) * 196));
  }
  .sf-root .sf-skill .sf-slot {
    --sf-slot: max(46px, calc(var(--sf-u) * 58));
  }
  .sf-root .sf-build .sf-slot {
    --sf-slot: max(42px, calc(var(--sf-u) * 50));
  }
  .sf-root .sf-select__go .sf-btn--lg {
    --sf-btn-h: max(54px, calc(var(--sf-u) * 62));
  }
}

/* 14.5 图鉴工作区：扩大视窗尺寸，分栏对调为「左详情浏览区 + 右索引目录」+ 3栏计算器 */
@media (min-width: 901px) {
  .sf-root .sf-dialog--codex {
    width: min(96vw, calc(var(--sf-u) * 1320));
    max-width: 96vw;
    height: min(91vh, calc(var(--sf-u) * 860));
  }
  .sf-root .sf-cdx__split {
    grid-template-columns: minmax(0, 1fr) clamp(240px, calc(var(--sf-u) * 310), 28%);
  }
  .sf-root .sf-cdx__detail {
    order: 1;
    min-height: 0;
    overflow-y: auto;
  }
  .sf-root .sf-cdx__list {
    order: 2;
    min-height: 0;
    overflow-y: auto;
    box-shadow: inset 1px 0 0 rgba(45, 62, 128, 0.14);
  }
  .sf-root .sf-cdx__calc {
    grid-template-columns: repeat(2, minmax(180px, 0.9fr)) minmax(260px, 1.4fr);
  }
  .sf-root .sf-cdx__herohead {
    grid-template-columns: max(88px, calc(var(--sf-u) * 100)) minmax(0, 1fr);
  }
  .sf-root .sf-cdx__heropic,
  .sf-root .sf-cdx__heroph {
    width: max(86px, calc(var(--sf-u) * 98));
    height: max(86px, calc(var(--sf-u) * 98));
  }
  .sf-root .sf-cdx__fgrid {
    grid-template-columns: repeat(auto-fill, minmax(336px, 1fr));
  }
  .sf-root .sf-cdx__bgrid {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  }
}

/* 14.6 对局 HUD：放大右上小地图/记分顶条与底部悬浮英雄状态胶囊 */
@media (orientation: landscape) and (min-width: 921px) {
  .sf-root .sf-hud {
    --hud-mini: calc(var(--sf-u) * 204);
  }
  .sf-root .sf-hud__score-plate {
    width: calc(var(--sf-u) * 420);
    height: calc(var(--sf-u) * 44);
  }
  .sf-root .sf-hud__clock {
    width: calc(var(--sf-u) * 114);
    height: calc(var(--sf-u) * 58);
    margin-left: calc(var(--sf-u) * -57);
  }
  .sf-root .sf-hud__coach {
    top: calc(var(--hud-t) + calc(var(--sf-u) * 66));
  }
  .sf-root .sf-hud__status {
    --w: calc(var(--sf-u) * 560);
    bottom: max(calc(var(--sf-u) * 10), var(--sf-safe-b));
    border-radius: calc(var(--sf-u) * 16);
    padding: calc(var(--sf-u) * 9) calc(var(--sf-u) * 13);
  }
  .sf-root .sf-hud__st-por {
    width: calc(var(--sf-u) * 68);
    height: calc(var(--sf-u) * 68);
    margin-top: calc(var(--sf-u) * -14);
  }
  .sf-root .sf-hud__bar {
    height: calc(var(--sf-u) * 22);
  }
  .sf-root .sf-hud__bar.is-mp {
    height: calc(var(--sf-u) * 14);
  }
  .sf-root .sf-hud__st-items .sf-slot {
    --sf-slot: calc(var(--sf-u) * 30);
  }
  .sf-root .sf-hud__st-items .sf-slot.is-cons {
    --sf-slot: calc(var(--sf-u) * 38);
  }
  .sf-root .sf-hud__st-shop {
    width: calc(var(--sf-u) * 52);
  }
}

@media (min-height: 521px) {
  .sf-root .sf-hud--kbm {
    --hud-sk: clamp(48px, calc(var(--sf-u) * 66), 140px);
  }
}

/* 14.7 对局商店：放大商店面板并改为「左详情合成树 + 右装备货架」 */
@media (min-width: 901px) and (min-height: 461px) {
  .sf-root .sf-hud__shop-panel {
    width: min(100%, calc(var(--sf-u) * 1100));
    height: min(100%, calc(var(--sf-u) * 670));
  }
  .sf-root .sf-hud__shop-body {
    grid-template-columns: max(300px, calc(var(--sf-u) * 356)) minmax(0, 1fr);
  }
  .sf-root .sf-hud__shop-detail {
    order: -1;
    box-shadow: inset -1px 0 0 rgba(45, 62, 128, 0.14);
  }
  .sf-root .sf-hud__shop-slots .sf-slot {
    --sf-slot: max(40px, calc(var(--sf-u) * 46));
  }
}

/* 14.8 记分板：加宽横屏战绩表、增大战绩行卡片间距与六格装备图标（保持 KDA 列居中对齐） */
@media (orientation: landscape) and (min-width: 781px) {
  .sf-root .sf-hud__sb-panel {
    width: min(95vw, calc(var(--sf-u) * 980));
  }
  .sf-root .sf-hud__sb-body {
    --cols: minmax(0, 1.45fr) minmax(calc(var(--sf-u) * 124), 0.9fr) minmax(calc(var(--sf-u) * 48), 0.5fr) minmax(calc(var(--sf-u) * 64), 0.6fr) calc(var(--sf-u) * 204);
  }
  .sf-root .sf-hud__sb-row {
    height: auto;
    min-height: calc(var(--sf-u) * 42);
    margin-top: calc(var(--sf-u) * 4);
    border-radius: calc(var(--sf-u) * 9);
  }
  .sf-root .sf-hud__sb-face {
    width: calc(var(--sf-u) * 34);
    height: calc(var(--sf-u) * 34);
  }
  .sf-root .sf-hud__sb-items {
    width: calc(var(--sf-u) * 204);
  }
  .sf-root .sf-hud__sb-items .sf-slot {
    --sf-slot: calc(var(--sf-u) * 26);
  }
}

/* 14.9 结算页：顶部改为横向白瓷摘要横条，并放大数据表格行高、头像与操作按钮 */
@media (min-width: 781px) and (min-height: 521px) {
  .sf-root .sf-result__banner {
    width: min(95vw, calc(var(--sf-u) * 1240));
    justify-self: center;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: calc(var(--sf-u) * 10) calc(var(--sf-u) * 24);
    padding: calc(var(--sf-u) * 14) calc(var(--sf-u) * 24);
    border-radius: calc(var(--sf-u) * 16);
    background: rgba(255, 255, 255, 0.88);
    box-shadow:
      inset 0 1px 0 #ffffff,
      0 0 0 1px rgba(45, 62, 128, 0.14),
      0 calc(var(--sf-u) * 8) calc(var(--sf-u) * 22) rgba(28, 36, 82, 0.1);
  }
  .sf-root .sf-result__wing {
    display: none;
  }
  .sf-root .sf-result__sub {
    display: block;
    order: 2;
  }
  .sf-root .sf-result__summary {
    margin-top: 0;
    margin-left: auto;
  }
  .sf-root .sf-result__board {
    width: min(95vw, calc(var(--sf-u) * 1240));
    justify-self: center;
  }
  .sf-root .sf-rt__row {
    min-height: max(40px, calc(var(--sf-u) * 44));
  }
  .sf-root .sf-rt__pic {
    width: max(32px, calc(var(--sf-u) * 36));
    height: max(32px, calc(var(--sf-u) * 36));
  }
  .sf-root .sf-rt__items .sf-slot {
    --sf-slot: max(28px, calc(var(--sf-u) * 32));
  }
  .sf-root .sf-rt__items-h {
    width: calc(max(28px, calc(var(--sf-u) * 32)) * 7 + max(3px, calc(var(--sf-u) * 4)) * 6);
  }
  .sf-root .sf-result__actions .sf-btn {
    min-width: max(180px, calc(var(--sf-u) * 248));
    --sf-btn-h: max(50px, calc(var(--sf-u) * 56));
  }
}

/* ───────────── 15. 细节深化：浅底公式语义色、BUFF徽标、战绩悬浮拆解与交互微调 ───────────── */
.sf-root .sf-skilldesc__text .t-phys,
.sf-root .sf-cdx__sk-desc .t-phys,
.sf-root .sf-hud__dt-p .t-phys,
.sf-root .sf-cdx__itbox p .t-phys { color: #c2410c; font-weight: 800; }

.sf-root .sf-skilldesc__text .t-mana,
.sf-root .sf-cdx__sk-desc .t-mana,
.sf-root .sf-hud__dt-p .t-mana,
.sf-root .sf-cdx__itbox p .t-mana { color: #0284c7; font-weight: 800; }

.sf-root .sf-skilldesc__text .t-mag,
.sf-root .sf-cdx__sk-desc .t-mag,
.sf-root .sf-hud__dt-p .t-mag,
.sf-root .sf-cdx__itbox p .t-mag { color: #7c3aed; font-weight: 800; }

.sf-root .sf-skilldesc__text .t-mr,
.sf-root .sf-cdx__sk-desc .t-mr,
.sf-root .sf-hud__dt-p .t-mr,
.sf-root .sf-cdx__itbox p .t-mr { color: #6d28d9; font-weight: 800; }

.sf-root .sf-skilldesc__text .t-hp,
.sf-root .sf-cdx__sk-desc .t-hp,
.sf-root .sf-hud__dt-p .t-hp,
.sf-root .sf-cdx__itbox p .t-hp { color: #047857; font-weight: 800; }

.sf-root .sf-skilldesc__text .t-shield,
.sf-root .sf-cdx__sk-desc .t-shield,
.sf-root .sf-hud__dt-p .t-shield,
.sf-root .sf-cdx__itbox p .t-shield { color: #b45309; font-weight: 800; }

.sf-root .sf-skilldesc__text .t-armor,
.sf-root .sf-cdx__sk-desc .t-armor,
.sf-root .sf-hud__dt-p .t-armor,
.sf-root .sf-cdx__itbox p .t-armor { color: #475569; font-weight: 800; }

.sf-root .sf-skilldesc__text .t-as,
.sf-root .sf-cdx__sk-desc .t-as,
.sf-root .sf-hud__dt-p .t-as,
.sf-root .sf-cdx__itbox p .t-as { color: #0d9488; font-weight: 800; }

.sf-root .sf-skilldesc__text .t-ms,
.sf-root .sf-cdx__sk-desc .t-ms,
.sf-root .sf-hud__dt-p .t-ms,
.sf-root .sf-cdx__itbox p .t-ms { color: #0f766e; font-weight: 800; }

.sf-root .sf-skilldesc__text .t-crit,
.sf-root .sf-cdx__sk-desc .t-crit,
.sf-root .sf-hud__dt-p .t-crit,
.sf-root .sf-cdx__itbox p .t-crit { color: #d97706; font-weight: 800; }

.sf-root .sf-skilldesc__text .t-dmg,
.sf-root .sf-cdx__sk-desc .t-dmg,
.sf-root .sf-hud__dt-p .t-dmg,
.sf-root .sf-cdx__itbox p .t-dmg { color: #be123c; font-weight: 800; }

.sf-root .sf-skilldesc__text .t-skill,
.sf-root .sf-cdx__sk-desc .t-skill,
.sf-root .sf-hud__dt-p .t-skill,
.sf-root .sf-cdx__itbox p .t-skill { color: #3730a3; font-weight: 800; }

.sf-root .sf-skilldesc__text .t-true,
.sf-root .sf-cdx__sk-desc .t-true,
.sf-root .sf-hud__dt-p .t-true,
.sf-root .sf-cdx__itbox p .t-true {
  color: #161d36;
  background: rgba(226, 232, 240, 0.72);
  padding: 0 4px;
  border-radius: 4px;
  font-weight: 800;
}

.sf-root .sf-skilldesc__text .t-lv,
.sf-root .sf-cdx__sk-desc .t-lv,
.sf-root .sf-hud__dt-p .t-lv,
.sf-root .sf-cdx__itbox p .t-lv { color: #334155; font-weight: 800; }

.sf-root .t-num {
  font-family: var(--sf-font-num);
  font-variant-numeric: tabular-nums;
}

/* 选人能力表 & 图鉴属性格悬停高亮 */
.sf-root .sf-statlist > div[data-stat],
.sf-root .sf-cdx__statcell[data-stat] {
  cursor: help;
  transition: background 0.14s ease, box-shadow 0.14s ease;
}

@media (hover: hover) {
  .sf-root .sf-statlist > div[data-stat]:hover,
  .sf-root .sf-cdx__statcell[data-stat]:hover {
    background: #eef2ff;
    box-shadow: inset 0 0 0 1.5px rgba(109, 40, 217, 0.35);
  }
}

.sf-root .sf-build .sf-slot[data-item],
.sf-root .sf-hud__sb-items .sf-slot[data-item],
.sf-root .sf-rt__items .sf-slot[data-item],
.sf-root .sf-hud__st-items .sf-slot[data-item],
.sf-root .sf-hud__shop-slots .sf-slot[data-item]:not(.sf-slot--empty) {
  cursor: pointer;
}

/* 记分板与结算行悬停反馈（悬停展示物/法/真伤拆分条与参团率） */
.sf-root .sf-hud__sb-row[data-telemetry],
.sf-root .sf-rt__row[data-telemetry] {
  cursor: help;
  transition: transform 0.12s ease, box-shadow 0.14s ease;
}

@media (hover: hover) {
  .sf-root .sf-hud__sb-row[data-telemetry]:hover,
  .sf-root .sf-rt__row[data-telemetry]:hover {
    box-shadow:
      inset 0 0 0 1.5px rgba(109, 40, 217, 0.42),
      0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 12) rgba(30, 38, 82, 0.14);
  }
}

.sf-stat-ftip__splitbar {
  display: flex;
  height: max(6px, calc(var(--sf-u) * 6));
  border-radius: 99px;
  overflow: hidden;
  margin-top: calc(var(--sf-u) * 6);
  background: #e2e8f0;
  box-shadow: inset 0 1px 2px rgba(15, 23, 42, 0.15);
}

.sf-stat-ftip__splitbar > i {
  display: block;
  height: 100%;
}

/* HUD 激活 Buff 徽标 */
.sf-root .sf-hud__buff {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, #ffffff 0%, #eef2fc 100%);
  border-radius: calc(var(--sf-u) * 7);
  box-shadow:
    0 0 0 1px rgba(45, 62, 128, 0.22),
    0 0 0 max(1.5px, calc(var(--sf-u) * 2)) color-mix(in srgb, var(--bc, #3b82f6) 65%, #ffffff),
    0 calc(var(--sf-u) * 3) calc(var(--sf-u) * 8) rgba(24, 30, 68, 0.24);
  cursor: help;
}

.sf-root .sf-hud__buff-ico {
  width: 66%;
  height: 66%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sf-root .sf-hud__buff-ico svg {
  width: 100%;
  height: 100%;
  display: block;
}

.sf-root .sf-hud__buff-stack {
  position: absolute;
  right: 1px;
  bottom: 0;
  padding: 0 3px;
  border-radius: 4px;
  background: rgba(15, 23, 42, 0.86);
  color: #ffffff;
  font-family: var(--sf-font-num);
  font-size: max(8.5px, calc(var(--sf-u) * 9));
  font-weight: 800;
  line-height: 1.25;
}

/* HUD 小地图快捷信号栏 */
.sf-root .sf-hud__mini-pings {
  position: absolute;
  right: calc(var(--sf-u) * 6);
  bottom: calc(var(--sf-u) * 6);
  display: flex;
  gap: calc(var(--sf-u) * 4);
  z-index: 4;
}

.sf-root .sf-hud__pingbtn {
  width: max(22px, calc(var(--sf-u) * 24));
  height: max(22px, calc(var(--sf-u) * 24));
  border: 0;
  border-radius: calc(var(--sf-u) * 6);
  background: rgba(255, 255, 255, 0.92);
  color: #24388a;
  font-size: max(10px, calc(var(--sf-u) * 11));
  font-weight: 800;
  cursor: pointer;
  display: grid;
  place-items: center;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.28), inset 0 0 0 1px rgba(45, 62, 128, 0.2);
  transition: transform 0.1s ease, background 0.12s ease;
}

@media (hover: hover) {
  .sf-root .sf-hud__pingbtn:hover {
    background: #ede9fe;
    color: #5b21b6;
    transform: translateY(-1px);
  }
}

.sf-root .sf-hud__pingbtn:active {
  transform: translateY(1px);
}

/* 商店金币点击增金交互提示 */
.sf-root .sf-hud__shop-gold[data-sim-gold] {
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.14s ease;
}

@media (hover: hover) {
  .sf-root .sf-hud__shop-gold[data-sim-gold]:hover {
    transform: translateY(-1px);
    box-shadow: 0 0 0 1.5px rgba(109, 40, 217, 0.45), 0 4px 10px rgba(30, 38, 82, 0.16);
  }
}

.sf-root .sf-hud__shop-gold-add {
  font-size: max(9.5px, calc(var(--sf-u) * 10));
  color: #059669;
  font-weight: 800;
  margin-left: calc(var(--sf-u) * 2);
}

/* 合成树分组小标题 */
.sf-root .sf-into__group {
  display: flex;
  flex-direction: column;
  gap: calc(var(--sf-u) * 5);
}

.sf-root .sf-into__sub {
  font-size: max(10.5px, calc(var(--sf-u) * 11));
  font-weight: 800;
  color: var(--sf-c-text-3);
}

/* ───────────── 16. 选人界面：顶部7定位筛选按钮 + 头像与定位精简网格 ───────────── */
.sf-root .sf-select__roster-col {
  grid-area: roster;
  display: flex;
  flex-direction: column;
  gap: max(6px, calc(var(--sf-u) * 8));
  min-height: 0;
}

.sf-root .sf-select__rolefilter {
  flex: none;
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: max(3px, calc(var(--sf-u) * 4));
}

.sf-root .sf-select__rbtn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: max(2px, calc(var(--sf-u) * 2));
  padding: max(4px, calc(var(--sf-u) * 5)) 1px;
  border: 0;
  border-radius: calc(var(--sf-u) * 8);
  cursor: pointer;
  font-family: inherit;
  background: linear-gradient(180deg, #ffffff 0%, #eef2fb 100%);
  color: #46537e;
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 2px 0 rgba(167, 179, 214, 0.9),
    0 4px 8px rgba(30, 38, 82, 0.1);
  transition: transform 0.1s ease, background 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
}

.sf-root .sf-select__rbtn .sf-i {
  width: max(15px, calc(var(--sf-u) * 18));
  height: max(15px, calc(var(--sf-u) * 18));
  display: block;
}

.sf-root .sf-select__rbtn > span:last-child {
  font-size: max(9.5px, calc(var(--sf-u) * 10.5));
  font-weight: 800;
  line-height: 1.1;
  white-space: nowrap;
}

@media (hover: hover) {
  .sf-root .sf-select__rbtn:hover {
    transform: translateY(-1px);
    color: #3b2894;
    background: linear-gradient(180deg, #ffffff 0%, #f5f3ff 100%);
  }
}

.sf-root .sf-select__rbtn:active {
  transform: translateY(1px);
}

.sf-root .sf-select__rbtn.is-active {
  background: linear-gradient(180deg, #f7f4ff 0%, #ebe5ff 100%);
  color: #5b21b6;
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 1.5px #6d28d9,
    0 2px 0 #7c3aed,
    0 6px 12px rgba(91, 33, 182, 0.22);
}

.sf-root .sf-select__roster {
  grid-area: auto;
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-auto-rows: max-content;
  align-content: start;
  gap: max(6px, calc(var(--sf-u) * 8));
  padding: 4px max(4px, calc(var(--sf-u) * 6)) 6px 2px;
  overflow-y: auto;
  overflow-x: hidden;
  scroll-behavior: smooth;
}

.sf-root .sf-select__roster > .sf-hcard {
  width: 100%;
  height: auto;
  max-height: none;
  aspect-ratio: 1;
  padding: max(4px, calc(var(--sf-u) * 5));
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0;
  border-radius: calc(var(--sf-u) * 12);
  transition:
    transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.24s cubic-bezier(0.22, 1, 0.36, 1),
    background 0.24s ease,
    filter 0.2s ease;
}

.sf-root .sf-select__roster > .sf-hcard[hidden] {
  display: none;
}

.sf-root .sf-select__roster > .sf-hcard::before {
  display: none;
}

@media (hover: hover) {
  .sf-root .sf-select__roster > .sf-hcard:hover {
    transform: translateY(-2px);
  }
}

.sf-root .sf-select__roster > .sf-hcard.is-active {
  transform: translateY(-2px);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 2.5px #6d28d9,
    0 8px 18px rgba(91, 33, 182, 0.24);
}

.sf-root .sf-select__roster .sf-hcard__pic-wrap {
  width: 100%;
  height: 100%;
  justify-content: center;
}

.sf-root .sf-select__roster .sf-hcard__pic {
  width: 100%;
  height: 100%;
  border-radius: calc(var(--sf-u) * 8);
  box-shadow:
    inset 0 0 0 1px rgba(255, 255, 255, 0.55),
    0 0 0 1.5px color-mix(in srgb, var(--hero) 65%, rgba(45, 62, 128, 0.35));
}

.sf-root .sf-select__roster .sf-hcard__role {
  display: grid;
  place-items: center;
  right: max(3px, calc(var(--sf-u) * 4));
  bottom: max(3px, calc(var(--sf-u) * 4));
  width: max(20px, calc(var(--sf-u) * 24));
  height: max(20px, calc(var(--sf-u) * 24));
  background: rgba(255, 255, 255, 0.96);
  box-shadow:
    0 2px 6px rgba(15, 23, 42, 0.28),
    0 0 0 1.5px rgba(255, 255, 255, 0.9);
}

.sf-root .sf-select__roster .sf-hcard__role .sf-i {
  width: 74%;
  height: 74%;
}

.sf-root .sf-select__roster .sf-hcard__info {
  display: none;
}

@media (orientation: portrait) {
  .sf-root .sf-select__roster {
    grid-template-columns: repeat(5, minmax(0, 1fr));
    max-height: max(132px, 23vh);
  }
}

@media (max-height: 520px) and (orientation: landscape) and (max-width: 780px) {
  .sf-root .sf-select__rolefilter {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .sf-root .sf-select__roster {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .sf-root .sf-select__roster .sf-hcard__role {
    width: 16px;
    height: 16px;
  }
}

/* ───────────── 16. 操作说明 · 全视口战术手册工作区 (.sf-guide) ───────────── */
.sf-root .sf-guide {
  display: flex;
  flex-direction: column;
  gap: calc(var(--sf-u) * 14);
  padding: max(calc(var(--sf-u) * 10), var(--sf-safe-t)) max(calc(var(--sf-u) * 22), var(--sf-safe-r)) max(calc(var(--sf-u) * 16), var(--sf-safe-b)) max(calc(var(--sf-u) * 22), var(--sf-safe-l));
  overflow: hidden;
  --tone: #6d28d9;
}

.sf-root .sf-guide [data-tone='move'] { --tone: #0ea5e9; --tone-soft: #e0f2fe; --tone-ink: #0369a1; }
.sf-root .sf-guide [data-tone='atk'] { --tone: #f43f5e; --tone-soft: #ffe4e6; --tone-ink: #be123c; }
.sf-root .sf-guide [data-tone='skill'] { --tone: #d97706; --tone-soft: #fef3c7; --tone-ink: #92400e; }
.sf-root .sf-guide [data-tone='sum'] { --tone: #10b981; --tone-soft: #d1fae5; --tone-ink: #047857; }
.sf-root .sf-guide [data-tone='ui'] { --tone: #7c3aed; --tone-soft: #ede9fe; --tone-ink: #5b21b6; }

/* 顶部指挥栏 */
.sf-root .sf-guide__top {
  display: flex;
  align-items: center;
  gap: calc(var(--sf-u) * 14);
  flex: none;
  height: max(46px, calc(var(--sf-u) * 58));
}

.sf-root .sf-guide__top .sf-title {
  flex: none;
  font-size: max(20px, calc(var(--sf-u) * 30));
  white-space: nowrap;
}

.sf-root .sf-guide__lead {
  min-width: 0;
  margin: 0 0 0 calc(var(--sf-u) * 4);
  padding-left: calc(var(--sf-u) * 14);
  font-size: var(--sf-fs-sm);
  letter-spacing: 0.1em;
  color: var(--sf-c-text-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  box-shadow: inset 1px 0 0 rgba(45, 62, 128, 0.18);
}

.sf-root .sf-guide__top-right {
  margin-left: auto;
  flex: none;
  display: flex;
  align-items: center;
  gap: calc(var(--sf-u) * 12);
}

.sf-root .sf-guide__hint {
  display: flex;
  align-items: center;
  gap: calc(var(--sf-u) * 6);
  font-size: var(--sf-fs-xs);
  color: var(--sf-c-text-3);
  letter-spacing: 0.06em;
  white-space: nowrap;
}

.sf-root .sf-guide__top-right .sf-btn--primary {
  --sf-btn-h: max(38px, calc(var(--sf-u) * 42));
  padding-inline: calc(var(--sf-u) * 18);
  font-size: max(13px, calc(var(--sf-u) * 14));
}

/* 主双栏工作区：左章节导览轨 + 右沉浸展台 */
.sf-root .sf-guide__main {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: clamp(232px, calc(var(--sf-u) * 290), 27vw) minmax(0, 1fr);
  gap: calc(var(--sf-u) * 18);
  align-items: stretch;
}

/* 左侧垂直章节导览轨 */
.sf-root .sf-guide__rail {
  display: flex;
  flex-direction: column;
  gap: calc(var(--sf-u) * 14);
  padding: calc(var(--sf-u) * 16);
  border-radius: calc(var(--sf-u) * 18);
  min-height: 0;
  overflow-y: auto;
}

.sf-root .sf-guide__rail-head {
  display: flex;
  flex-direction: column;
  gap: calc(var(--sf-u) * 3);
  padding-bottom: calc(var(--sf-u) * 10);
  border-bottom: 1px solid rgba(45, 62, 128, 0.12);
}

.sf-root .sf-guide__rail-kicker {
  font-family: var(--sf-font-num);
  font-size: max(10px, calc(var(--sf-u) * 10.5));
  font-weight: 800;
  letter-spacing: 0.16em;
  color: #6d28d9;
}

.sf-root .sf-guide__rail-head h3 {
  margin: 0;
  font-size: max(16px, calc(var(--sf-u) * 18));
  font-weight: 800;
  color: var(--sf-c-text);
  letter-spacing: 0.04em;
}

.sf-root .sf-guide__navlist {
  display: flex;
  flex-direction: column;
  gap: calc(var(--sf-u) * 10);
}

/* 覆写原始 .sf-tab 下划线风格，改为 3D 白瓷立体章节按钮 */
.sf-root .sf-guide__nav.sf-tab {
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: calc(var(--sf-u) * 11);
  width: 100%;
  padding: calc(var(--sf-u) * 12) calc(var(--sf-u) * 13);
  border: 0;
  border-radius: calc(var(--sf-u) * 12);
  text-align: left;
  background: linear-gradient(180deg, #ffffff 0%, #f1f4fc 100%);
  color: var(--sf-c-text-2);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 calc(var(--sf-u) * 3) 0 #c6d0e8,
    0 0 0 1px rgba(45, 62, 128, 0.14),
    0 calc(var(--sf-u) * 5) calc(var(--sf-u) * 12) rgba(28, 36, 82, 0.08);
  filter: none;
  transition: transform 0.14s var(--k3d-ease), box-shadow 0.14s var(--k3d-ease), background 0.14s ease, color 0.14s ease;
}

.sf-root .sf-guide__nav.sf-tab::after {
  display: none;
}

@media (hover: hover) {
  .sf-root .sf-guide__nav.sf-tab:hover {
    transform: translateY(-1px);
    color: var(--sf-c-text);
    background: linear-gradient(180deg, #ffffff 0%, #f5f3ff 100%);
  }
}

.sf-root .sf-guide__nav.sf-tab:active {
  transform: translateY(1px);
}

.sf-root .sf-guide__nav.sf-tab.is-active {
  color: #ffffff;
  background: linear-gradient(135deg, #6d28d9 0%, #4f46e5 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.34),
    0 calc(var(--sf-u) * 3) 0 #3b1782,
    0 calc(var(--sf-u) * 10) calc(var(--sf-u) * 20) rgba(79, 70, 229, 0.28);
  filter: none;
}

.sf-root .sf-guide__nav-num {
  display: grid;
  place-items: center;
  width: max(28px, calc(var(--sf-u) * 32));
  height: max(28px, calc(var(--sf-u) * 32));
  border-radius: calc(var(--sf-u) * 8);
  font-family: var(--sf-font-num);
  font-size: max(12px, calc(var(--sf-u) * 13));
  font-weight: 800;
  color: #4f46e5;
  background: #e8edfa;
  box-shadow: inset 0 1px 0 #ffffff;
}

.sf-root .sf-guide__nav.is-active .sf-guide__nav-num {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.2);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3);
}

.sf-root .sf-guide__nav-body {
  display: flex;
  flex-direction: column;
  gap: calc(var(--sf-u) * 2);
  min-width: 0;
}

.sf-root .sf-guide__nav-body b {
  font-size: max(14px, calc(var(--sf-u) * 15));
  font-weight: 800;
  line-height: 1.2;
  color: inherit;
}

.sf-root .sf-guide__nav-body small {
  font-size: max(10.5px, calc(var(--sf-u) * 11));
  line-height: 1.25;
  color: var(--sf-c-text-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sf-root .sf-guide__nav.is-active .sf-guide__nav-body small {
  color: rgba(244, 241, 255, 0.86);
}

.sf-root .sf-guide__nav-ico {
  width: max(18px, calc(var(--sf-u) * 20));
  height: max(18px, calc(var(--sf-u) * 20));
  opacity: 0.72;
}

.sf-root .sf-guide__nav.is-active .sf-guide__nav-ico {
  opacity: 1;
}

/* 左侧实战速记面板 */
.sf-root .sf-guide__cheatsheet {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: calc(var(--sf-u) * 10);
  padding: calc(var(--sf-u) * 13);
  border-radius: calc(var(--sf-u) * 12);
  background: linear-gradient(180deg, #f4f6fd 0%, #eaeff9 100%);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 1px rgba(45, 62, 128, 0.12);
}

.sf-root .sf-guide__cs-title {
  font-size: max(12px, calc(var(--sf-u) * 12.5));
  font-weight: 800;
  letter-spacing: 0.08em;
  color: #3b2894;
}

.sf-root .sf-guide__cs-list {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: calc(var(--sf-u) * 7);
}

.sf-root .sf-guide__cs-list > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: calc(var(--sf-u) * 8);
  padding-bottom: calc(var(--sf-u) * 5);
  border-bottom: 1px dashed rgba(45, 62, 128, 0.14);
  font-size: max(11.5px, calc(var(--sf-u) * 12));
  line-height: 1.3;
}

.sf-root .sf-guide__cs-list > div:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.sf-root .sf-guide__cs-list dt {
  color: var(--sf-c-text-3);
  white-space: nowrap;
}

.sf-root .sf-guide__cs-list dd {
  margin: 0;
  font-weight: 700;
  color: var(--sf-c-text);
  text-align: right;
}

.sf-root .sf-guide__cs-btn {
  --sf-btn-h: max(34px, calc(var(--sf-u) * 38));
  width: 100%;
  font-size: max(12px, calc(var(--sf-u) * 12.5));
}

/* 右侧工作区舞台 */
.sf-root .sf-guide__stage {
  min-width: 0;
  min-height: 0;
  overflow-y: auto;
  padding: 2px 4px 6px 2px;
}

.sf-root .sf-guide__panel {
  display: flex;
  flex-direction: column;
  gap: calc(var(--sf-u) * 16);
  animation: sf-fade-in 0.22s ease both;
}

.sf-root .sf-guide__panel[hidden] {
  display: none;
}

/* 高对比白瓷重点字 */
.sf-root .sf-guide em {
  font-style: normal;
  font-weight: 800;
  color: #4f46e5;
}

/* 顶部全景示意舞台（亮瓷底板） */
.sf-root .sf-guide__deck {
  padding: calc(var(--sf-u) * 16) calc(var(--sf-u) * 18);
  border-radius: calc(var(--sf-u) * 18);
  display: flex;
  flex-direction: column;
  gap: calc(var(--sf-u) * 14);
}

.sf-root .sf-guide__deck--keys .sf-guide__deck-visual {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: calc(var(--sf-u) * 28);
  flex-wrap: wrap;
}

.sf-root .sf-guide__hw-kbd {
  padding: calc(var(--sf-u) * 14) calc(var(--sf-u) * 16);
  border-radius: calc(var(--sf-u) * 14);
  background: linear-gradient(180deg, #e7ecf8 0%, #d8e0f2 100%);
  box-shadow:
    inset 0 2px 6px rgba(30, 44, 96, 0.16),
    inset 0 0 0 1px rgba(45, 62, 128, 0.16),
    0 2px 0 #ffffff;
}

.sf-root .sf-guide__keys {
  grid-template-columns: repeat(13, max(16px, calc(var(--sf-u) * 19)));
  grid-auto-rows: max(30px, calc(var(--sf-u) * 34));
  gap: max(4px, calc(var(--sf-u) * 5));
}

.sf-root .sf-guide__keys .sf-key {
  color: #94a3b8;
  background: linear-gradient(180deg, #f8faff 0%, #e5ebf7 100%);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 calc(var(--sf-u) * 3) 0 #b8c4de,
    0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 7) rgba(30, 38, 82, 0.12);
  transition: transform 0.14s var(--k3d-ease), box-shadow 0.14s var(--k3d-ease), filter 0.14s ease;
}

.sf-root .sf-guide__keys .sf-key[data-tone] {
  cursor: pointer;
  color: #0b132b;
  background: linear-gradient(180deg, color-mix(in srgb, var(--tone) 24%, #ffffff) 0%, color-mix(in srgb, var(--tone) 56%, #ffffff) 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.9),
    0 calc(var(--sf-u) * 3.5) 0 color-mix(in srgb, var(--tone) 75%, #1e293b),
    0 calc(var(--sf-u) * 6) calc(var(--sf-u) * 10) color-mix(in srgb, var(--tone) 26%, transparent);
}

.sf-root .sf-guide__keys .sf-key.is-highlighted {
  transform: translateY(calc(var(--sf-u) * -3)) scale(1.06);
  color: #ffffff;
  background: linear-gradient(180deg, color-mix(in srgb, var(--tone) 82%, #ffffff) 0%, var(--tone) 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.72),
    0 calc(var(--sf-u) * 5) 0 color-mix(in srgb, var(--tone) 82%, #0f172a),
    0 0 0 2px #ffffff,
    0 calc(var(--sf-u) * 10) calc(var(--sf-u) * 18) color-mix(in srgb, var(--tone) 48%, transparent);
  z-index: 2;
}

.sf-root .sf-guide__mouse {
  width: max(82px, calc(var(--sf-u) * 100));
  padding: calc(var(--sf-u) * 10) calc(var(--sf-u) * 14);
  border-radius: calc(var(--sf-u) * 14);
  background: linear-gradient(180deg, #f3f6fd 0%, #e4eaf8 100%);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 1px rgba(45, 62, 128, 0.14);
}

.sf-root .sf-guide__mbtn {
  cursor: pointer;
  transition: transform 0.14s var(--k3d-ease), filter 0.14s ease, opacity 0.14s ease;
}

.sf-root .sf-guide__mbtn.is-highlighted {
  filter: drop-shadow(0 0 6px var(--tone)) brightness(1.06);
}

/* 交互定位提示条 */
.sf-root .sf-guide__callout {
  display: flex;
  align-items: center;
  gap: calc(var(--sf-u) * 12);
  padding: calc(var(--sf-u) * 10) calc(var(--sf-u) * 14);
  border-radius: calc(var(--sf-u) * 10);
  background: linear-gradient(90deg, #f0f4ff 0%, #f8faff 100%);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 1px rgba(79, 70, 229, 0.16);
}

.sf-root .sf-guide__callout-label {
  flex: none;
  padding: calc(var(--sf-u) * 3) calc(var(--sf-u) * 8);
  border-radius: calc(var(--sf-u) * 6);
  font-size: max(11px, calc(var(--sf-u) * 11.5));
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #ffffff;
  background: #4f46e5;
}

.sf-root .sf-guide__callout-text {
  margin: 0;
  font-size: max(12.5px, calc(var(--sf-u) * 13));
  line-height: 1.45;
  color: var(--sf-c-text);
}

/* 触控顶部布局 */
.sf-root .sf-guide__deck--touch {
  display: grid;
  grid-template-columns: minmax(280px, 1.15fr) minmax(0, 1fr);
  gap: calc(var(--sf-u) * 18);
  align-items: center;
}

.sf-root .sf-guide__touchfig {
  max-width: none;
  padding: calc(var(--sf-u) * 10);
  border-radius: calc(var(--sf-u) * 14);
  background: linear-gradient(180deg, #e7ecf8 0%, #d8e0f2 100%);
  box-shadow:
    inset 0 2px 5px rgba(30, 44, 96, 0.14),
    0 0 0 1px rgba(45, 62, 128, 0.16);
}

.sf-root .sf-guide__zone-pin {
  cursor: pointer;
  transition: transform 0.16s var(--k3d-ease), filter 0.16s ease;
  transform-box: fill-box;
  transform-origin: center;
}

.sf-root .sf-guide__zone-pin.is-highlighted {
  transform: scale(1.26);
  filter: drop-shadow(0 0 6px #ffffff);
}

.sf-root .sf-guide__touch-meta {
  display: flex;
  flex-direction: column;
  gap: calc(var(--sf-u) * 12);
  min-width: 0;
}

.sf-root .sf-guide__gesture-tips {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: calc(var(--sf-u) * 8);
}

.sf-root .sf-guide__gesture-tips li {
  display: grid;
  grid-template-columns: max(96px, calc(var(--sf-u) * 114)) minmax(0, 1fr);
  gap: calc(var(--sf-u) * 10);
  align-items: baseline;
  padding: calc(var(--sf-u) * 8) calc(var(--sf-u) * 11);
  border-radius: calc(var(--sf-u) * 9);
  background: #f5f7fd;
  box-shadow: inset 0 0 0 1px rgba(45, 62, 128, 0.1);
  font-size: max(12px, calc(var(--sf-u) * 12.5));
  line-height: 1.4;
  color: var(--sf-c-text-2);
}

.sf-root .sf-guide__gesture-tips b {
  color: #3b2894;
  font-weight: 800;
}

/* 多列操作卡片矩阵 */
.sf-root .sf-guide__grid {
  display: grid;
  gap: calc(var(--sf-u) * 12);
}

.sf-root .sf-guide__grid--keys {
  grid-template-columns: repeat(6, minmax(0, 1fr));
}

.sf-root .sf-guide__grid--keys > .sf-guide__card:nth-child(-n+3) {
  grid-column: span 2;
}

.sf-root .sf-guide__grid--keys > .sf-guide__card:nth-child(n+4) {
  grid-column: span 3;
}

.sf-root .sf-guide__grid--touch {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.sf-root .sf-guide__grid--touch > .sf-guide__card--wide {
  grid-column: span 2;
}

.sf-root .sf-guide__grid--win {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

/* 单张白瓷交互卡 */
.sf-root .sf-guide__card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: calc(var(--sf-u) * 8);
  padding: calc(var(--sf-u) * 13) calc(var(--sf-u) * 14);
  border-radius: calc(var(--sf-u) * 13);
  cursor: pointer;
  overflow: hidden;
  transition: transform 0.16s var(--k3d-ease), box-shadow 0.16s var(--k3d-ease), background 0.16s ease;
}

.sf-root .sf-guide__card::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 3px;
  background: var(--tone, #6d28d9);
  opacity: 0.72;
  transition: opacity 0.16s ease, height 0.16s ease;
}

@media (hover: hover) {
  .sf-root .sf-guide__card:hover {
    transform: translateY(-2px);
    box-shadow:
      inset 0 1px 0 #ffffff,
      0 0 0 1.5px color-mix(in srgb, var(--tone, #6d28d9) 62%, #ffffff),
      0 calc(var(--sf-u) * 10) calc(var(--sf-u) * 20) rgba(28, 36, 82, 0.12);
  }
}

.sf-root .sf-guide__card.is-highlighted {
  transform: translateY(-2px);
  background: linear-gradient(180deg, #ffffff 0%, color-mix(in srgb, var(--tone-soft, #ede9fe) 62%, #ffffff) 100%);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 2px var(--tone, #6d28d9),
    0 calc(var(--sf-u) * 12) calc(var(--sf-u) * 24) color-mix(in srgb, var(--tone, #6d28d9) 24%, transparent);
}

.sf-root .sf-guide__card.is-highlighted::before {
  opacity: 1;
  height: 4px;
}

.sf-root .sf-guide__card-head {
  display: flex;
  align-items: center;
  gap: calc(var(--sf-u) * 9);
}

.sf-root .sf-guide__card-code {
  flex: none;
  display: grid;
  place-items: center;
  width: max(24px, calc(var(--sf-u) * 26));
  height: max(24px, calc(var(--sf-u) * 26));
  border-radius: calc(var(--sf-u) * 7);
  font-family: var(--sf-font-num);
  font-size: max(12px, calc(var(--sf-u) * 12.5));
  font-weight: 800;
  color: var(--tone-ink, #4f46e5);
  background: var(--tone-soft, #ede9fe);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85);
}

.sf-root .sf-guide__card-head h4 {
  margin: 0;
  font-size: max(14px, calc(var(--sf-u) * 15));
  font-weight: 800;
  color: var(--sf-c-text);
  letter-spacing: 0.03em;
}

.sf-root .sf-guide__card-key {
  margin-left: auto;
  font-family: var(--sf-font-num);
  font-size: max(11px, calc(var(--sf-u) * 11.5));
  font-weight: 700;
  color: var(--tone-ink, #4f46e5);
  white-space: nowrap;
}

.sf-root .sf-guide__card p {
  margin: 0;
  font-size: max(12.5px, calc(var(--sf-u) * 13));
  line-height: 1.55;
  color: var(--sf-c-text-2);
}

.sf-root .sf-guide__card-meta {
  margin-top: auto;
  padding-top: calc(var(--sf-u) * 6);
  border-top: 1px dashed rgba(45, 62, 128, 0.14);
  font-size: max(11px, calc(var(--sf-u) * 11.5));
  font-weight: 700;
  color: var(--sf-c-text-3);
}

/* 「怎么赢」顶排：左战术小地图 + 右三阶胜利路径 */
.sf-root .sf-guide__win-top {
  display: grid;
  grid-template-columns: minmax(220px, 0.78fr) minmax(0, 1.35fr);
  gap: calc(var(--sf-u) * 16);
  align-items: stretch;
}

.sf-root .sf-guide__win-map {
  padding: calc(var(--sf-u) * 14);
  border-radius: calc(var(--sf-u) * 16);
  display: flex;
  align-items: center;
  justify-content: center;
}

.sf-root .sf-guide__win-map .sf-winfig svg {
  max-width: max(200px, calc(var(--sf-u) * 246));
}

.sf-root .sf-guide__win-map .sf-winfig p {
  margin-top: calc(var(--sf-u) * 6);
  color: var(--sf-c-text-3);
  font-weight: 600;
}

.sf-root .sf-guide__map-pin {
  cursor: pointer;
  transition: filter 0.16s ease, transform 0.16s var(--k3d-ease);
  transform-box: fill-box;
  transform-origin: center;
}

.sf-root .sf-guide__map-pin.is-highlighted {
  transform: scale(1.22);
  filter: drop-shadow(0 0 6px #ffffff);
}

.sf-root .sf-guide__win-flow {
  display: grid;
  grid-template-rows: repeat(3, minmax(0, 1fr));
  gap: calc(var(--sf-u) * 10);
}

.sf-root .sf-guide__step {
  padding: calc(var(--sf-u) * 12) calc(var(--sf-u) * 15);
  border-radius: calc(var(--sf-u) * 13);
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: calc(var(--sf-u) * 6);
  cursor: pointer;
  transition: transform 0.16s var(--k3d-ease), box-shadow 0.16s var(--k3d-ease), background 0.16s ease;
}

@media (hover: hover) {
  .sf-root .sf-guide__step:hover {
    transform: translateY(-1px);
    box-shadow:
      inset 0 1px 0 #ffffff,
      0 0 0 1.5px rgba(79, 70, 229, 0.45),
      0 calc(var(--sf-u) * 8) calc(var(--sf-u) * 18) rgba(28, 36, 82, 0.1);
  }
}

.sf-root .sf-guide__step.is-highlighted {
  background: linear-gradient(135deg, #ffffff 0%, #ede9fe 100%);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 2px #6d28d9,
    0 calc(var(--sf-u) * 10) calc(var(--sf-u) * 20) rgba(91, 33, 182, 0.2);
}

.sf-root .sf-guide__step--win {
  background: linear-gradient(135deg, #fffaf0 0%, #fef3c7 100%);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 1px rgba(217, 119, 6, 0.28),
    0 calc(var(--sf-u) * 6) calc(var(--sf-u) * 16) rgba(180, 83, 9, 0.1);
}

.sf-root .sf-guide__step-head {
  display: flex;
  align-items: center;
  gap: calc(var(--sf-u) * 9);
}

.sf-root .sf-guide__step-head .sf-howto__glyph {
  transform: none;
  flex: none;
}

.sf-root .sf-guide__step-head b {
  font-size: max(14.5px, calc(var(--sf-u) * 15.5));
  font-weight: 800;
  color: var(--sf-c-text);
}

.sf-root .sf-guide__step-no {
  margin-left: auto;
  font-family: var(--sf-font-num);
  font-size: max(10.5px, calc(var(--sf-u) * 11));
  font-weight: 800;
  letter-spacing: 0.12em;
  color: #6d28d9;
}

.sf-root .sf-guide__step--win .sf-guide__step-no {
  color: #b45309;
}

.sf-root .sf-guide__step p {
  margin: 0;
  font-size: max(12.5px, calc(var(--sf-u) * 13));
  line-height: 1.5;
  color: var(--sf-c-text-2);
}

/* 响应式：平板与竖屏适配 */
@media (max-width: 1080px) {
  .sf-root .sf-guide__grid--win,
  .sf-root .sf-guide__grid--touch {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .sf-root .sf-guide__deck--touch {
    grid-template-columns: 1fr;
  }
  .sf-root .sf-guide__win-top {
    grid-template-columns: 1fr;
  }
}

/* 竖屏、或窗口真的很窄时才堆叠。
   原来写的是 (max-width: 820px)，横屏手机（568~812 宽）全被误伤，
   结果横屏拿到了竖屏排版——操作说明的左侧导航被顶到上面，正文被挤扁。 */
@media (orientation: portrait), (max-width: 540px) {
  .sf-root .sf-guide__lead,
  .sf-root .sf-guide__hint {
    display: none;
  }
  .sf-root .sf-guide__main {
    grid-template-columns: 1fr;
    grid-template-rows: auto minmax(0, 1fr);
    gap: calc(var(--sf-u) * 12);
  }
  .sf-root .sf-guide__rail {
    padding: calc(var(--sf-u) * 10);
    overflow: visible;
  }
  .sf-root .sf-guide__rail-head,
  .sf-root .sf-guide__cheatsheet {
    display: none;
  }
  .sf-root .sf-guide__navlist {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: calc(var(--sf-u) * 8);
  }
  .sf-root .sf-guide__nav.sf-tab {
    grid-template-columns: auto minmax(0, 1fr);
    padding: calc(var(--sf-u) * 9) calc(var(--sf-u) * 10);
  }
  .sf-root .sf-guide__nav-body small,
  .sf-root .sf-guide__nav-ico {
    display: none;
  }
  .sf-root .sf-guide__grid--keys {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .sf-root .sf-guide__grid--keys > .sf-guide__card:nth-child(n) {
    grid-column: span 1;
  }
  .sf-root .sf-guide__grid--keys > .sf-guide__card:last-child {
    grid-column: 1 / -1;
  }
}

@media (max-width: 560px) {
  .sf-root .sf-guide__grid--keys,
  .sf-root .sf-guide__grid--touch,
  .sf-root .sf-guide__grid--win {
    grid-template-columns: 1fr;
  }
  .sf-root .sf-guide__grid--touch > .sf-guide__card--wide {
    grid-column: span 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sf-root .sf-guide__panel,
  .sf-root .sf-guide__nav.sf-tab,
  .sf-root .sf-guide__card,
  .sf-root .sf-guide__step,
  .sf-root .sf-guide__keys .sf-key,
  .sf-root .sf-guide__zone-pin,
  .sf-root .sf-guide__map-pin {
    animation: none;
    transition: none;
  }
}

/* ───────────── 17. 英雄加载页（5v5 对阵 + 白瓷紫曜 3D 进度条） ───────────── */
.sf-root .sf-loading {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  gap: calc(var(--sf-u) * 12);
  padding: max(calc(var(--sf-u) * 14), var(--sf-safe-t)) max(calc(var(--sf-u) * 28), var(--sf-safe-r)) max(calc(var(--sf-u) * 18), var(--sf-safe-b)) max(calc(var(--sf-u) * 28), var(--sf-safe-l));
  background: rgba(242, 240, 250, 0.52);
  backdrop-filter: blur(5px);
}

.sf-root .sf-loading__head {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: calc(var(--sf-u) * 4);
}

.sf-root .sf-loading__head-bar {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: calc(var(--sf-u) * 12);
}

.sf-root .sf-loading__head-bar > .sf-iconbtn {
  justify-self: start;
}

.sf-root .sf-loading__titlebox {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: calc(var(--sf-u) * 4);
  text-align: center;
}

.sf-root .sf-loading__titlebox .sf-title {
  font-size: max(20px, calc(var(--sf-u) * 30));
  letter-spacing: 0.28em;
  margin-right: -0.28em;
}

.sf-root .sf-loading__mode {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: calc(var(--sf-u) * 10);
  font-size: var(--sf-fs-sm);
  font-weight: 700;
  letter-spacing: 0.16em;
  color: var(--sf-c-text-2);
}

.sf-root .sf-loading__mode i {
  width: 5px;
  height: 5px;
  transform: rotate(45deg);
  background: #6d28d9;
  box-shadow: 0 0 calc(var(--sf-u) * 5) rgba(109, 40, 217, 0.45);
}

.sf-root .sf-loading__head-actions {
  justify-self: end;
  display: flex;
  align-items: center;
  gap: calc(var(--sf-u) * 8);
}

.sf-root .sf-loading__head-actions .sf-btn {
  min-height: max(32px, calc(var(--sf-u) * 36));
  padding: 0 calc(var(--sf-u) * 14);
  font-size: max(12px, calc(var(--sf-u) * 13));
  white-space: nowrap;
}

.sf-root .sf-loading__versus {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: calc(var(--sf-u) * 14);
  min-height: 0;
}

.sf-root .sf-loading__team {
  --team: #2563eb;
  --team-rgb: 37, 99, 235;
  display: flex;
  flex-direction: column;
  gap: calc(var(--sf-u) * 8);
  min-width: 0;
}

.sf-root .sf-loading__team--red {
  --team: #dc2626;
  --team-rgb: 220, 38, 38;
}

.sf-root .sf-loading__team-name {
  display: flex;
  align-items: center;
  gap: calc(var(--sf-u) * 10);
  margin: 0;
  font-weight: 900;
  font-size: max(14px, calc(var(--sf-u) * 17));
  letter-spacing: 0.18em;
  color: color-mix(in srgb, var(--team) 86%, #141c3c);
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.85);
}

.sf-root .sf-loading__team-name small {
  font-family: var(--sf-font-num);
  font-weight: 700;
  font-size: max(10px, calc(var(--sf-u) * 11));
  letter-spacing: 0.14em;
  color: var(--sf-c-text-3);
  text-shadow: none;
}

.sf-root .sf-loading__team-name::after {
  content: '';
  flex: 1;
  height: 2px;
  border-radius: 2px;
  background: linear-gradient(90deg, rgba(var(--team-rgb), 0.7), rgba(var(--team-rgb), 0));
  opacity: 0.85;
}

.sf-root .sf-loading__team--red .sf-loading__team-name {
  flex-direction: row-reverse;
}

.sf-root .sf-loading__team--red .sf-loading__team-name::after {
  background: linear-gradient(270deg, rgba(var(--team-rgb), 0.7), rgba(var(--team-rgb), 0));
}

.sf-root .sf-loading__cards {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: max(6px, calc(var(--sf-u) * 9));
}

.sf-root .sf-lcard {
  position: relative;
  aspect-ratio: 10 / 23;
  min-width: 0;
  border-radius: calc(var(--sf-u) * 10);
  overflow: hidden;
  isolation: isolate;
  background: linear-gradient(175deg, #ffffff 0%, #eef2fc 100%);
  border: 1px solid rgba(var(--team-rgb), 0.34);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.96),
    0 calc(var(--sf-u) * 4) 0 color-mix(in srgb, var(--team) 26%, #b6c1dc),
    0 calc(var(--sf-u) * 10) calc(var(--sf-u) * 18) rgba(27, 36, 84, 0.18);
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease;
}

.sf-root .sf-lcard::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(
    180deg,
    rgba(var(--team-rgb), 0.22) 0%,
    rgba(15, 23, 42, 0) 20%,
    rgba(15, 23, 42, 0.04) 46%,
    rgba(15, 23, 42, 0.88) 72%,
    rgba(11, 16, 36, 0.98) 100%
  );
  pointer-events: none;
}

.sf-root .sf-lcard::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: max(3px, calc(var(--sf-u) * 3.5));
  z-index: 3;
  background: linear-gradient(90deg, rgba(var(--team-rgb), 0.8), var(--team), rgba(var(--team-rgb), 0.8));
}

.sf-root .sf-lcard__pic {
  position: absolute;
  inset: 0 0 20% 0;
}

.sf-root .sf-lcard__pic.sf-portrait > img {
  object-position: 50% 18%;
}

.sf-root .sf-lcard__tag {
  position: absolute;
  left: calc(var(--sf-u) * 6);
  right: calc(var(--sf-u) * 6);
  top: calc(var(--sf-u) * 8);
  z-index: 4;
  transform: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: calc(var(--sf-u) * 4);
  pointer-events: none;
}

.sf-root .sf-lcard__me {
  display: inline-flex;
  align-items: center;
  padding: calc(var(--sf-u) * 2) calc(var(--sf-u) * 6);
  border-radius: calc(var(--sf-u) * 5);
  font-size: max(9.5px, calc(var(--sf-u) * 10));
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #ffffff;
  background: linear-gradient(180deg, #8b5cf6, #6d28d9);
  border: 1px solid rgba(255, 255, 255, 0.45);
  box-shadow: 0 calc(var(--sf-u) * 2) calc(var(--sf-u) * 6) rgba(91, 33, 182, 0.4);
  white-space: nowrap;
}

.sf-root .sf-lcard__state {
  margin-left: auto;
  padding: calc(var(--sf-u) * 2) calc(var(--sf-u) * 6);
  border-radius: calc(var(--sf-u) * 5);
  font-family: var(--sf-font-num);
  font-variant-numeric: tabular-nums;
  font-size: max(9.5px, calc(var(--sf-u) * 10));
  font-weight: 800;
  color: #eef2ff;
  background: rgba(15, 23, 42, 0.74);
  border: 1px solid rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(4px);
  white-space: nowrap;
}

.sf-root .sf-lcard.is-ready .sf-lcard__state {
  color: #ecfdf5;
  background: rgba(5, 150, 105, 0.88);
  border-color: rgba(167, 243, 208, 0.65);
}

.sf-root .sf-lcard__info {
  position: absolute;
  left: 0;
  right: 0;
  bottom: calc(var(--sf-u) * 5);
  z-index: 4;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: calc(var(--sf-u) * 2.5);
  padding: 0 calc(var(--sf-u) * 5) calc(var(--sf-u) * 6);
  text-align: center;
}

.sf-root .sf-lcard__role {
  display: inline-flex;
  align-items: center;
  gap: calc(var(--sf-u) * 4);
  height: max(18px, calc(var(--sf-u) * 20));
  margin-bottom: calc(var(--sf-u) * 1);
  padding: 0 calc(var(--sf-u) * 7) 0 calc(var(--sf-u) * 4);
  border-radius: calc(var(--sf-u) * 5);
  font-size: max(10px, calc(var(--sf-u) * 10.5));
  font-weight: 800;
  line-height: 1;
  letter-spacing: 0.06em;
  white-space: nowrap;
  color: #141c3c;
  background: linear-gradient(180deg, #ffffff, #e9eefb);
  border: 1px solid color-mix(in srgb, var(--role, #6d28d9) 55%, #ffffff);
  box-shadow: 0 calc(var(--sf-u) * 2) calc(var(--sf-u) * 6) rgba(11, 16, 36, 0.45);
}

.sf-root .sf-lcard__role .sf-i {
  width: max(13px, calc(var(--sf-u) * 14));
  height: max(13px, calc(var(--sf-u) * 14));
  vertical-align: 0;
}

.sf-root .sf-lcard__name {
  font-weight: 900;
  font-size: max(13px, calc(var(--sf-u) * 16));
  line-height: 1.2;
  letter-spacing: 0.08em;
  margin-right: -0.08em;
  color: #ffffff;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.72);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.sf-root .sf-lcard__title {
  font-size: max(10px, calc(var(--sf-u) * 11));
  line-height: 1.25;
  color: rgba(226, 232, 248, 0.84);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.sf-root .sf-lcard__lane {
  display: inline-flex;
  align-items: center;
  gap: calc(var(--sf-u) * 4);
  font-size: max(10px, calc(var(--sf-u) * 11));
  font-weight: 700;
  line-height: 1.3;
  color: #cbd5f5;
  white-space: nowrap;
}

.sf-root .sf-lcard__lane .sf-i {
  width: 1.15em;
  height: 1.15em;
  color: #93c5fd;
}

.sf-root .sf-loading__team--red .sf-lcard__lane .sf-i {
  color: #fca5a5;
}

.sf-root .sf-lcard__meter {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: max(4px, calc(var(--sf-u) * 4.5));
  z-index: 4;
  background: rgba(15, 23, 42, 0.75);
}

.sf-root .sf-lcard__meter > i {
  display: block;
  height: 100%;
  width: calc(var(--card-p, 0) * 100%);
  background: linear-gradient(90deg, var(--team), #38bdf8);
}

.sf-root .sf-lcard.is-ready .sf-lcard__meter > i {
  background: linear-gradient(90deg, #10b981, #34d399);
}

.sf-root .sf-lcard.is-me {
  transform: translateY(calc(var(--sf-u) * -7));
  border-color: rgba(109, 40, 217, 0.72);
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 max(2px, calc(var(--sf-u) * 2)) rgba(109, 40, 217, 0.55),
    0 calc(var(--sf-u) * 5) 0 #4c1d95,
    0 calc(var(--sf-u) * 14) calc(var(--sf-u) * 26) rgba(91, 33, 182, 0.34);
  animation-name: none;
}

.sf-root .sf-lcard.is-me::after {
  background: linear-gradient(90deg, #7c3aed, #f59e0b, #2563eb);
}

.sf-root .sf-lcard.is-me .sf-lcard__name {
  color: #fef08a;
}

.sf-root .sf-loading__vs {
  position: relative;
  display: grid;
  place-items: center;
  width: max(56px, calc(var(--sf-u) * 86));
  align-self: stretch;
}

.sf-root .sf-loading__vs::before,
.sf-root .sf-loading__vs::after {
  content: '';
  position: absolute;
  left: 50%;
  width: 1.5px;
  height: 28%;
  background: linear-gradient(180deg, transparent, rgba(109, 40, 217, 0.45));
}

.sf-root .sf-loading__vs::before { top: 8%; }
.sf-root .sf-loading__vs::after { bottom: 8%; transform: scaleY(-1); }

.sf-root .sf-loading__vs span {
  position: absolute;
  width: max(68px, calc(var(--sf-u) * 112));
  height: max(68px, calc(var(--sf-u) * 112));
  border-radius: 50%;
  background: radial-gradient(circle, rgba(109, 40, 217, 0.22), rgba(37, 99, 235, 0.08) 48%, rgba(109, 40, 217, 0) 72%);
}

.sf-root .sf-loading__vs b {
  position: relative;
  font-family: var(--sf-font-num);
  font-weight: 900;
  font-style: italic;
  font-size: max(30px, calc(var(--sf-u) * 52));
  line-height: 1;
  letter-spacing: 0.02em;
  padding: 0 0.14em;
  background: linear-gradient(180deg, #1b2454 0%, #4f46e5 58%, #7c3aed 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 1px 0 rgba(255, 255, 255, 0.92)) drop-shadow(0 calc(var(--sf-u) * 4) calc(var(--sf-u) * 10) rgba(91, 33, 182, 0.24));
}

.sf-root .sf-loading__foot {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: calc(var(--sf-u) * 8);
}

.sf-root .sf-loading__tip {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: calc(var(--sf-u) * 4) calc(var(--sf-u) * 7);
  min-height: 1.8em;
  margin: 0;
  padding: calc(var(--sf-u) * 5) calc(var(--sf-u) * 14);
  max-width: min(100%, calc(var(--sf-u) * 820));
  border-radius: calc(var(--sf-u) * 8);
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(45, 62, 128, 0.14);
  font-size: max(12.5px, calc(var(--sf-u) * 13.5));
  font-weight: 600;
  line-height: 1.45;
  color: var(--sf-c-text);
  text-align: center;
  text-shadow: none;
  box-shadow: 0 calc(var(--sf-u) * 3) calc(var(--sf-u) * 10) rgba(30, 38, 82, 0.08);
}

.sf-root .sf-loading__tip .sf-i {
  flex: none;
  margin-right: 0;
  color: #6d28d9;
}

.sf-root .sf-loading__tip span,
.sf-root .sf-loading__tip-tag {
  transition: opacity 0.28s ease;
}

.sf-root .sf-loading__tip-tag {
  flex: none;
  font-style: normal;
  font-size: max(11px, calc(var(--sf-u) * 11.5));
  font-weight: 800;
  letter-spacing: 0.05em;
  padding: calc(var(--sf-u) * 1.5) calc(var(--sf-u) * 7);
  border-radius: calc(var(--sf-u) * 5);
  border: 1px solid rgba(45, 62, 128, 0.16);
}

.sf-root .sf-loading__tip-tag.is-play {
  color: #047857;
  background: rgba(16, 185, 129, 0.13);
  border-color: rgba(5, 150, 105, 0.34);
}

.sf-root .sf-loading__tip-tag.is-counter {
  color: #b91c1c;
  background: rgba(239, 68, 68, 0.11);
  border-color: rgba(220, 38, 38, 0.34);
}

.sf-root .sf-loading__tip-tag.is-general {
  color: #5b21b6;
  background: rgba(109, 40, 217, 0.11);
  border-color: rgba(109, 40, 217, 0.3);
}

.sf-root .sf-loading__tip.is-out span:last-child,
.sf-root .sf-loading__tip.is-out .sf-loading__tip-tag {
  opacity: 0;
}

/* 3D 瓷釉进度条容器
   实际 DOM 顺序是「说明 / 百分比 / 进度条」，所以用网格显式摆位：
   进度条占满第一行，说明左、百分比右，落在第二行。
   之前是 flex-direction: column，三样东西竖着堆在左边，横屏时白吃一整行高度。 */
.sf-root .sf-loading__bar {
  width: min(100%, calc(var(--sf-u) * 920));
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: baseline;
  gap: calc(var(--sf-u) * 6) calc(var(--sf-u) * 12);
  padding: calc(var(--sf-u) * 12) calc(var(--sf-u) * 16);
  border-radius: calc(var(--sf-u) * 12);
}

.sf-root .sf-loading__bar > .sf-progress {
  grid-column: 1 / -1;
  grid-row: 1;
}

.sf-root .sf-loading__label {
  grid-column: 1;
  grid-row: 2;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sf-root .sf-loading__pct {
  grid-column: 2;
  grid-row: 2;
  justify-self: end;
}

.sf-root .sf-loading__bar-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: calc(var(--sf-u) * 12);
}

.sf-root .sf-loading__label {
  font-size: max(12.5px, calc(var(--sf-u) * 13.5));
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--sf-c-text-2);
}

.sf-root .sf-loading__pct {
  font-family: var(--sf-font-num);
  font-variant-numeric: tabular-nums;
  font-weight: 900;
  font-size: max(17px, calc(var(--sf-u) * 20));
  color: #5b21b6;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.9);
}

.sf-root .sf-progress {
  --sf-p: 0;
  position: relative;
  height: max(12px, calc(var(--sf-u) * 14));
  border-radius: calc(var(--sf-u) * 7);
  background: linear-gradient(180deg, #dbe2f4, #eef2fc);
  box-shadow:
    inset 0 2px 4px rgba(36, 48, 96, 0.16),
    inset 0 0 0 1px rgba(45, 62, 128, 0.2),
    0 1px 0 rgba(255, 255, 255, 0.9);
}

.sf-root .sf-progress__fill {
  position: absolute;
  left: 2px;
  top: 2px;
  bottom: 2px;
  width: calc((100% - 4px) * var(--sf-p));
  min-width: max(8px, calc(var(--sf-u) * 10));
  border-radius: calc(var(--sf-u) * 5);
  overflow: hidden;
  background: linear-gradient(90deg, #4338ca 0%, #6d28d9 48%, #2563eb 82%, #38bdf8 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.55),
    0 0 calc(var(--sf-u) * 12) rgba(99, 102, 241, 0.42);
}

.sf-root .sf-progress__fill::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
      100deg,
      rgba(255, 255, 255, 0) 26%,
      rgba(255, 255, 255, 0.58) 50%,
      rgba(255, 255, 255, 0) 74%
    )
    0 0 / 55% 100% no-repeat;
  animation: sf-shimmer 1.4s linear infinite;
}

.sf-root .sf-progress__spark {
  position: absolute;
  top: 50%;
  left: calc(2px + (100% - 4px) * var(--sf-p));
  width: calc(var(--sf-u) * 24);
  height: calc(var(--sf-u) * 24);
  margin: calc(var(--sf-u) * -12) 0 0 calc(var(--sf-u) * -12);
  pointer-events: none;
  background-image: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2016%2016%22%3E%3Cpath%20d%3D%22M8%200Q9.1%206.9%2016%208Q9.1%209.1%208%2016Q6.9%209.1%200%208Q6.9%206.9%208%200Z%22%20fill%3D%22%23ffffff%22%2F%3E%3C%2Fsvg%3E");
  filter: drop-shadow(0 0 calc(var(--sf-u) * 6) rgba(109, 40, 217, 0.85));
}

.sf-root .sf-loading__stages {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: calc(var(--sf-u) * 8);
}

.sf-root .sf-loading__stage {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: calc(var(--sf-u) * 5);
  font-size: max(11px, calc(var(--sf-u) * 11.5));
  font-weight: 700;
  color: var(--sf-c-text-3);
  transition: color 0.2s ease;
}

.sf-root .sf-loading__stage::before {
  content: '';
  width: 7px;
  height: 7px;
  border-radius: 2px;
  transform: rotate(45deg);
  background: #cbd5e1;
  transition: background 0.2s ease, box-shadow 0.2s ease;
}

.sf-root .sf-loading__stage.is-active {
  color: #4f46e5;
}

.sf-root .sf-loading__stage.is-active::before {
  background: #6d28d9;
  box-shadow: 0 0 0 3px rgba(109, 40, 217, 0.16);
}

.sf-root .sf-loading__stage.is-done {
  color: #047857;
}

.sf-root .sf-loading__stage.is-done::before {
  background: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.16);
}

@media (max-height: 540px) and (orientation: landscape) {
  .sf-root .sf-loading {
    gap: calc(var(--sf-u) * 6);
    padding-top: max(calc(var(--sf-u) * 8), var(--sf-safe-t));
    padding-bottom: max(calc(var(--sf-u) * 8), var(--sf-safe-b));
  }
  .sf-root .sf-lcard {
    aspect-ratio: 10 / 18;
  }
  .sf-root .sf-lcard__title {
    display: none;
  }
  .sf-root .sf-loading__tip {
    padding: calc(var(--sf-u) * 3) calc(var(--sf-u) * 10);
    font-size: 11.5px;
  }
  .sf-root .sf-loading__bar {
    padding: calc(var(--sf-u) * 8) calc(var(--sf-u) * 12);
    gap: calc(var(--sf-u) * 5);
  }
  /* 横屏卡片只有 70~80px 宽，16u 的名字字号放不下五个字（巨鲸神龟 / 电光流萤 /
     轮滑大仙…），全被省略号吃掉。缩一号字 + 去掉字距，五个字正好塞满。 */
  .sf-root .sf-lcard__name {
    font-size: max(11px, calc(var(--sf-u) * 12.5));
    letter-spacing: 0.01em;
    margin-right: 0;
  }
  .sf-root .sf-lcard__info {
    gap: calc(var(--sf-u) * 1.5);
    padding-bottom: calc(var(--sf-u) * 4);
  }
}

/* 更窄的横屏（667×375 / 568×320 这类）：卡片只剩 50px 宽，五个字再怎么缩也放不下一行。
   改成两行显示，宁可矮一点也不要用省略号把名字砍成「心狠…」。 */
@media (orientation: landscape) and (max-height: 540px) and (max-width: 760px) {
  .sf-root .sf-lcard__name {
    font-size: max(10.5px, calc(var(--sf-u) * 11.5));
    line-height: 1.06;
    white-space: normal;
    word-break: break-all;
    overflow: visible;
    text-overflow: clip;
  }
}

/* 竖屏才把双方阵容改成上下堆叠。
   注意：这里以前还有一条 (max-width: 820px)，本意是「窄窗口也堆叠」，
   结果把横屏手机（568~812 宽）也一起匹配了——横屏反而变成竖屏排版，
   整块撑出屏幕。横屏一律走左右对阵。 */
@media (orientation: portrait), (max-width: 540px) {
  .sf-root .sf-loading__head-bar {
    grid-template-columns: auto minmax(0, 1fr);
  }
  .sf-root .sf-loading__head-actions {
    grid-column: 1 / -1;
    justify-self: center;
  }
  .sf-root .sf-loading__versus {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto auto auto;
    align-content: center;
    gap: calc(var(--sf-u) * 6);
  }
  .sf-root .sf-loading__vs {
    width: auto;
    height: max(42px, calc(var(--sf-u) * 52));
  }
  .sf-root .sf-loading__vs::before,
  .sf-root .sf-loading__vs::after {
    left: auto;
    top: 50%;
    bottom: auto;
    width: 34%;
    height: 1.5px;
  }
  .sf-root .sf-loading__vs::before {
    left: 4%;
    background: linear-gradient(90deg, transparent, rgba(109, 40, 217, 0.45));
  }
  .sf-root .sf-loading__vs::after {
    right: 4%;
    transform: none;
    background: linear-gradient(270deg, transparent, rgba(109, 40, 217, 0.45));
  }
  .sf-root .sf-lcard {
    aspect-ratio: 10 / 21;
  }
  .sf-root .sf-lcard__title,
  .sf-root .sf-lcard__me {
    display: none;
  }
  .sf-root .sf-loading__team--red .sf-loading__team-name {
    flex-direction: row;
  }
  .sf-root .sf-loading__team--red .sf-loading__team-name::after {
    background: linear-gradient(90deg, rgba(var(--team-rgb), 0.7), rgba(var(--team-rgb), 0));
  }
}

@media (prefers-reduced-motion: reduce) {
  .sf-root .sf-progress__fill::after,
  .sf-root .sf-loading__vs span {
    animation: none;
  }
}





/* ───────────── 深色场景适配 ─────────────
   kit 的设计前提是「晨曦白瓷」浅底，但游戏主界面背后是实时的 3D 星空（深色）。
   这一组只把**直接压在 3D 画面上**的说明文字改亮，卡片里的深色字不动。 */
.sf-logo__tag {
  color: #e8eafb;
  text-shadow: 0 1px 4px rgba(6, 10, 26, 0.8);
}
.sf-home__foot {
  color: #d2d7ee;
  text-shadow: 0 1px 4px rgba(6, 10, 26, 0.75);
}
.sf-home__foot i {
  background: rgba(198, 204, 240, 0.55);
}
`;

if (typeof document !== 'undefined') {
  const el = document.createElement('style');
  el.id = 'sf-ui-kit';
  el.textContent = CSS;
  document.head.appendChild(el);
}
