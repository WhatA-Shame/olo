// 50-ui3d.js — 全局「立体」皮肤层
//
// 只做一件事：给已经存在的 UI 加厚度。
//   · 顶面：一道自上而下的高光，让平面看起来是斜面
//   · 侧壁：底边一整块实色（不是模糊阴影），厚度 = --u3-w
//   · 落地：侧壁下面再压一层柔和投影，把控件从背景上「抬起来」
//   · 手感：hover 抬起 2u、active 压回 3u，厚度跟着收——靠厚度变化，不靠缩放
//
// 为什么单独一层而不是改原样式：
//   原样式里 box-shadow 大多在表达「状态」（技能冷却环、大招金边、可买呼吸圈），
//   直接改会把状态盖掉。这里统一用 filter: drop-shadow 画侧壁——它跟着元素的实际
//   轮廓走（切角按钮、圆钮、圆角面板都对），且和 box-shadow 互不干扰。
//   例外是本来就只有一个 inset 描边的平面（面板、卡片、播报），那几个直接补 box-shadow，
//   省一次滤镜开销。
//
// 顺序：本模块在 entry.js 里最后 import，<style> 也就最后插入，
//       同特异度下天然压过原样式，不需要 !important。

import { Jn, Zn } from './32-ui.js';

const CSS = `
/* ───────── 厚度变量 ───────── */
.sf-root {
  --u3-w: max(3px, 3.5u);          /* 标准侧壁 */
  --u3-w-sm: max(2px, 2.5u);       /* 小件侧壁 */
  --u3-wall: #050a18;              /* 冷侧壁（深海军蓝，压到近黑） */
  --u3-wall-warm: #5d3c11;         /* 暖侧壁（金钮专用） */
  --u3-drop: rgba(2, 4, 12, 0.5);  /* 落地投影 */
}

/* ───────── 一、按钮：切角金属块 ───────── */
/* clip-path 切角会把 box-shadow 一起裁掉，所以侧壁只能走 filter。
   drop-shadow(0 N 0) 就是一条硬边实色，两层叠起来 = 侧壁 + 落地。 */
.sf-root .sf-btn {
  transition: transform 0.09s var(--sf-ease-out), filter 0.09s linear;
  filter: drop-shadow(0 var(--u3-w) 0 var(--u3-wall))
          drop-shadow(0 calc(var(--u3-w) + 2u) 5u var(--u3-drop));
}
@media (hover: hover) {
  .sf-root .sf-btn:hover:not(:disabled):not(.is-disabled) {
    transform: translateY(-2u);
    filter: brightness(1.08)
            drop-shadow(0 calc(var(--u3-w) + 1.5u) 0 var(--u3-wall))
            drop-shadow(0 calc(var(--u3-w) + 5u) 8u var(--u3-drop));
  }
}
.sf-root .sf-btn:active:not(:disabled):not(.is-disabled) {
  transform: translateY(3u);
  filter: brightness(0.94)
          drop-shadow(0 max(1px, 1u) 0 var(--u3-wall))
          drop-shadow(0 2u 3u var(--u3-drop));
}
.sf-root .sf-btn:disabled,
.sf-root .sf-btn.is-disabled {
  filter: grayscale(0.9) brightness(0.72) drop-shadow(0 var(--u3-w) 0 rgba(5, 9, 20, 0.6));
}

/* ───────── 二、图标键：有键程的方钮 ───────── */
.sf-root .sf-iconbtn:not(.sf-iconbtn--quiet) {
  transition: transform 0.09s var(--sf-ease-out), filter 0.12s linear, box-shadow 0.12s linear;
  box-shadow:
    inset 0 0 0 1px var(--sf-c-gold-line),
    inset 0 1px 0 1px rgba(143, 233, 255, 0.18),
    inset 0 -2u 4u rgba(0, 0, 0, 0.3),
    0 var(--u3-w-sm) 0 #060c1c,
    0 calc(var(--u3-w-sm) + 3u) 7u rgba(2, 4, 12, 0.45);
}
.sf-root .sf-iconbtn:not(.sf-iconbtn--quiet):active {
  transform: translateY(2u);
  box-shadow:
    inset 0 0 0 1px var(--sf-c-gold-line),
    inset 0 2u 5u rgba(0, 0, 0, 0.5),
    0 1px 0 #060c1c,
    0 2u 4u rgba(2, 4, 12, 0.4);
}

/* ───────── 三、面板：整块板子从背景里抬起来 ───────── */
/* 战况面板、结算面板、商店、图鉴、设置弹窗都是 .sf-panel，改这一处全覆盖。 */
.sf-root .sf-panel {
  background:
    linear-gradient(180deg, rgba(150, 190, 255, 0.1), rgba(150, 190, 255, 0) 24%),
    var(--sf-bg-panel);
  box-shadow:
    0 var(--u3-w) 0 var(--u3-wall),
    0 calc(var(--u3-w) * 2) 16u rgba(0, 0, 0, 0.55),
    var(--sf-shadow-2),
    inset 0 1px 0 rgba(143, 233, 255, 0.22),
    inset 0 -1px 0 rgba(0, 0, 0, 0.55);
}
/* 面板里嵌的小面板保持扁平，不然一层套一层会像叠砖 */
.sf-root .sf-panel .sf-panel,
.sf-root .sf-panel--flat,
.sf-root .sf-panel--plain {
  box-shadow: inset 0 1px 0 rgba(143, 233, 255, 0.14);
}
.sf-root .sf-panel--flat { background: var(--sf-bg-panel); }

/* ───────── 四、顶部比分牌 ───────── */
.sf-root .sf-hud__score-plate { filter: drop-shadow(0 3u 0 #04070f); }
.sf-root .sf-hud__clock {
  filter: drop-shadow(0 4u 0 #04070f) drop-shadow(0 7u 6u rgba(2, 4, 12, 0.45));
}

/* ───────── 五、右上角信息片（金币 / KDA） ───────── */
.sf-root .sf-hud__chip {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0) 46%),
    var(--hud-plate);
  box-shadow:
    inset 0 0 0 1px rgba(232, 199, 122, 0.34),
    inset 0 1px 0 1px rgba(143, 233, 255, 0.16),
    0 var(--u3-w-sm) 0 rgba(4, 8, 18, 0.92),
    0 calc(var(--u3-w-sm) + 3u) 9u rgba(2, 4, 12, 0.45);
}

/* ───────── 六、技能键 / 物品键：圆钮的厚度 ───────── */
.sf-root .sf-hud__sk {
  filter: drop-shadow(0 calc(var(--d) * 0.05) 0 rgba(4, 8, 20, 0.95));
}
.sf-root .sf-hud__sk:active {
  filter: drop-shadow(0 max(1px, calc(var(--d) * 0.012)) 0 rgba(4, 8, 20, 0.95)) brightness(0.94);
}
.sf-root .sf-hud__actitem {
  filter: drop-shadow(0 max(2px, 2.5u) 0 rgba(4, 8, 20, 0.9));
}
.sf-root .sf-hud__actitem:active { filter: brightness(0.94) drop-shadow(0 1px 0 rgba(4, 8, 20, 0.9)); }

/* ───────── 七、商店金钮：暖色侧壁 ───────── */
.sf-root .sf-hud__shopbtn {
  filter: drop-shadow(0 max(2px, 3u) 0 var(--u3-wall-warm))
          drop-shadow(0 max(4px, 6u) 6u var(--u3-drop));
  transition: transform 0.1s var(--sf-ease-out), filter 0.12s linear;
}
.sf-root .sf-hud__shopbtn:active {
  transform: translateY(3u) scale(0.96);
  filter: brightness(0.95) drop-shadow(0 1px 0 var(--u3-wall-warm));
}

/* ───────── 八、快捷购买 / 自动出装提示条 ───────── */
.sf-root .sf-hud__quick {
  box-shadow:
    inset 0 0 0 1px #f3cf85,
    inset 0 1px 0 1px rgba(255, 255, 255, 0.26),
    0 0 0 1px rgba(8, 13, 31, 0.9),
    0 0 16u rgba(255, 214, 130, 0.5),
    0 var(--u3-w) 0 #2a1a04,
    0 calc(var(--u3-w) + 5u) 12u rgba(2, 4, 12, 0.5);
}
.sf-root .sf-hud__quick:active { transform: translateY(3u) scale(0.97); }
.sf-root .sf-hud__autobuy {
  box-shadow:
    inset 0 0 0 1px rgba(243, 207, 133, 0.7),
    inset 0 1px 0 1px rgba(255, 255, 255, 0.18),
    0 0 0 1px rgba(8, 13, 31, 0.9),
    0 var(--u3-w) 0 #2a1a04,
    0 calc(var(--u3-w) + 4u) 10u rgba(2, 4, 12, 0.45);
}
.sf-root .sf-hud__autobuy.is-warn {
  box-shadow:
    inset 0 0 0 1px rgba(255, 184, 77, 0.8),
    0 0 0 1px rgba(8, 13, 31, 0.9),
    0 var(--u3-w) 0 #2a1a04,
    0 calc(var(--u3-w) + 4u) 10u rgba(2, 4, 12, 0.45);
}

/* ───────── 九、击杀播报：条状，只补一条底沿 ───────── */
.sf-root .sf-hud__kf {
  box-shadow: inset -3px 0 0 rgba(var(--tone), 0.95), 0 2u 0 rgba(4, 8, 18, 0.5);
}
.sf-root .sf-hud__kf.is-me {
  box-shadow: inset -3px 0 0 var(--sf-c-me), 0 2u 0 rgba(4, 8, 18, 0.5);
}

/* ───────── 十、商店货架卡 ───────── */
.sf-root .sf-hud__card {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0) 42%),
    linear-gradient(180deg, rgba(34, 54, 110, 0.5), rgba(10, 17, 40, 0.6));
  box-shadow:
    inset 0 0 0 1px var(--sf-c-line-strong),
    inset 0 1px 0 1px rgba(143, 233, 255, 0.12),
    0 var(--u3-w-sm) 0 rgba(4, 8, 18, 0.85);
}
@media (hover: hover) {
  .sf-root .sf-hud__card:hover {
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0) 42%),
      linear-gradient(180deg, rgba(48, 74, 146, 0.6), rgba(14, 24, 54, 0.7));
    box-shadow:
      inset 0 0 0 1px rgba(232, 199, 122, 0.5),
      inset 0 1px 0 1px rgba(143, 233, 255, 0.18),
      0 var(--u3-w-sm) 0 rgba(4, 8, 18, 0.85),
      0 0 14u rgba(255, 214, 130, 0.25);
  }
}
.sf-root .sf-hud__card:active {
  transform: translateY(2u);
  box-shadow: inset 0 0 0 1px rgba(232, 199, 122, 0.5), 0 1px 0 rgba(4, 8, 18, 0.85);
}

/* ───────── 十一、结算战绩表：一行一行压出厚度 ───────── */
.sf-root .sf-rt__row {
  box-shadow:
    inset 0 0 0 1px rgba(150, 178, 235, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.05),
    0 2u 0 rgba(4, 8, 18, 0.45);
}

/* ───────── 十二、飘字提示 ───────── */
.sf-root .sf-hud__toast {
  box-shadow: inset 0 0 0 1px rgba(255, 120, 120, 0.6), 0 2u 0 rgba(4, 8, 18, 0.55), 0 6u 14u rgba(0, 0, 0, 0.4);
}
.sf-root .sf-hud__toast.is-info {
  box-shadow: inset 0 0 0 1px rgba(92, 214, 247, 0.55), 0 2u 0 rgba(4, 8, 18, 0.55), 0 6u 14u rgba(0, 0, 0, 0.4);
}
.sf-root .sf-hud__toast.is-good {
  box-shadow: inset 0 0 0 1px rgba(243, 207, 133, 0.7), 0 2u 0 rgba(4, 8, 18, 0.55), 0 6u 14u rgba(0, 0, 0, 0.4);
}

/* ───────── 十三、战况面板的页签：选中那个抬起来 ───────── */
.sf-root .sf-tab.is-active { filter: drop-shadow(0 2u 0 rgba(5, 9, 20, 0.7)); }

/* ───────── 十四、浮在画面上的小条（目标 / 操作提示 / 小地图 / 加载卡） ───────── */
.sf-root .sf-hud__obj {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0) 50%),
    linear-gradient(180deg, rgba(20, 33, 72, 0.7), rgba(7, 12, 30, 0.74));
  box-shadow:
    inset 0 0 0 1px rgba(var(--tone), 0.42),
    inset 0 1px 0 1px rgba(255, 255, 255, 0.08),
    0 var(--u3-w-sm) 0 rgba(4, 8, 18, 0.9),
    0 calc(var(--u3-w-sm) + 3u) 9u rgba(2, 4, 12, 0.4);
}
.sf-root .sf-hud__tips {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.07), rgba(255, 255, 255, 0) 50%),
    var(--hud-plate);
  box-shadow:
    inset 0 0 0 1px rgba(232, 199, 122, 0.45),
    inset 0 1px 0 1px rgba(143, 233, 255, 0.14),
    0 var(--u3-w) 0 rgba(4, 8, 18, 0.92),
    0 calc(var(--u3-w) + 5u) 16u rgba(2, 4, 12, 0.5);
}
.sf-root .sf-hud__mini { filter: drop-shadow(0 max(2px, 3u) 0 rgba(4, 8, 18, 0.75)); }
.sf-root .sf-hud__death-count { filter: drop-shadow(0 3u 0 rgba(4, 8, 18, 0.8)); }
/* 加载页的十张英雄卡：整排立起来，别像贴纸 */
.sf-root .sf-lcard { filter: drop-shadow(0 var(--u3-w-sm) 0 rgba(4, 8, 18, 0.8)); }

/* 移动端把厚度收一档：小屏上 3.5u 会显得笨重 */
@media (max-width: 560px), (max-height: 460px) {
  .sf-root { --u3-w: max(2px, 2.5u); --u3-w-sm: max(1.5px, 1.8u); }
}
`;

Zn('sf-ui3d', Jn(CSS));
