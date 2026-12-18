// 48-item-art.js — 高精度漫画赛璐璐贴纸风装备图标（82 件全手工精绘）
// 采用独立 data:image/svg+xml 的 <img> 输出，彻底杜绝隐藏面板（关闭商店/战况面板）
// 导致的 SVG <defs> id 冲突与背包图标空白问题，同时启用完整渐变、贴纸白边与材质高光。

import { ln } from './33-data-2.js';

const CACHE = new Map();

// 品类底色方案：[内聚光, 中饱和, 外深影, 放射线色, 暖边光, 漫画浮光点]
const CAT_BG = {
  attack:     ['#b83a20', '#691b1c', '#1e0814', '#ff7b47', '#ffd18a', '#ffa966'],
  magic:      ['#4648c4', '#21226e', '#0b0c29', '#7d8cff', '#b8d4ff', '#9ec2ff'],
  defense:    ['#1e808a', '#0f4454', '#061926', '#3ed6de', '#9ef7f0', '#6be8eb'],
  support:    ['#268c68', '#124c40', '#071f1e', '#48e0a8', '#b0ffdc', '#72f0c0'],
  boots:      ['#1e76bd', '#0e3c70', '#061830', '#4cb8ff', '#b5e3ff', '#7dd4ff'],
  consumable: ['#a6621a', '#592e0d', '#1f0e06', '#ffb83d', '#ffe89e', '#ffd466'],
};

const INK = '#16101f';
const O = (w = 2.1) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const HI = 'fill="#ffffff" fill-opacity="0.78"';
const SH = 'fill="#12081c" fill-opacity="0.24"';
const RIM = 'stroke="#ffffff" stroke-opacity="0.72" fill="none" stroke-linecap="round"';

// 非对称粗细交替的 14 道动感漫画放射线（更有手绘张力）
const RAYS = (() => {
  let out = '';
  const n = 14;
  for (let i = 0; i < n; i++) {
    const a1 = (i * 2 * Math.PI) / n - 0.08;
    const span = i % 2 === 0 ? 0.21 : 0.11;
    const r = 56;
    const x1 = (32 + Math.cos(a1) * r).toFixed(1);
    const y1 = (33 + Math.sin(a1) * r).toFixed(1);
    const x2 = (32 + Math.cos(a1 + span) * r).toFixed(1);
    const y2 = (33 + Math.sin(a1 + span) * r).toFixed(1);
    out += `<polygon points="32,33 ${x1},${y1} ${x2},${y2}"/>`;
  }
  return out;
})();

// 四角渐变大小网点（Ben-Day Halftone 印刷漫画质感）
const HALFTONE =
  '<circle cx="5.5" cy="5.5" r="1.8"/><circle cx="11" cy="5.2" r="1.35"/><circle cx="16.2" cy="5.5" r="0.9"/>' +
  '<circle cx="5.2" cy="11" r="1.35"/><circle cx="10.4" cy="10.6" r="1.05"/><circle cx="5.5" cy="16.2" r="0.9"/>' +
  '<circle cx="58.5" cy="5.5" r="1.8"/><circle cx="53" cy="5.2" r="1.35"/><circle cx="47.8" cy="5.5" r="0.9"/>' +
  '<circle cx="58.8" cy="11" r="1.35"/><circle cx="53.6" cy="10.6" r="1.05"/><circle cx="58.5" cy="16.2" r="0.9"/>' +
  '<circle cx="5.5" cy="58.5" r="1.8"/><circle cx="11" cy="58.8" r="1.35"/><circle cx="16.2" cy="58.5" r="0.9"/>' +
  '<circle cx="5.2" cy="53" r="1.35"/><circle cx="10.4" cy="53.4" r="1.05"/><circle cx="5.5" cy="47.8" r="0.9"/>' +
  '<circle cx="58.5" cy="58.5" r="1.8"/><circle cx="53" cy="58.8" r="1.35"/><circle cx="47.8" cy="58.5" r="0.9"/>' +
  '<circle cx="58.8" cy="53" r="1.35"/><circle cx="53.6" cy="53.4" r="1.05"/><circle cx="58.5" cy="47.8" r="0.9"/>';

// 通用高光材质库（因每张图标为独立 SVG 图像文档，id 完全隔离绝不冲突）
const SHARED_DEFS =
  '<linearGradient id="gSteel" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#f5fbff"/><stop offset="38%" stop-color="#b9cbe0"/>' +
    '<stop offset="76%" stop-color="#60748f"/><stop offset="100%" stop-color="#8da4bf"/>' +
  '</linearGradient>' +
  '<linearGradient id="gDarkSteel" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#7c91ad"/><stop offset="48%" stop-color="#38475e"/><stop offset="100%" stop-color="#192130"/>' +
  '</linearGradient>' +
  '<linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#fff9c4"/><stop offset="34%" stop-color="#ffd23d"/>' +
    '<stop offset="72%" stop-color="#c97b14"/><stop offset="100%" stop-color="#f7be42"/>' +
  '</linearGradient>' +
  '<linearGradient id="gWood" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#fad093"/><stop offset="50%" stop-color="#c97c38"/><stop offset="100%" stop-color="#783d16"/>' +
  '</linearGradient>' +
  '<linearGradient id="gRed" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#ff9982"/><stop offset="42%" stop-color="#eb3834"/><stop offset="100%" stop-color="#8a121d"/>' +
  '</linearGradient>' +
  '<linearGradient id="gBlue" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#a8ecff"/><stop offset="46%" stop-color="#2c8df2"/><stop offset="100%" stop-color="#123d8a"/>' +
  '</linearGradient>' +
  '<linearGradient id="gGreen" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#b5ffc4"/><stop offset="48%" stop-color="#2ac774"/><stop offset="100%" stop-color="#105e3b"/>' +
  '</linearGradient>' +
  '<linearGradient id="gPurple" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#ebb8ff"/><stop offset="46%" stop-color="#963ee3"/><stop offset="100%" stop-color="#45157a"/>' +
  '</linearGradient>' +
  '<linearGradient id="gOrange" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#ffd982"/><stop offset="45%" stop-color="#ff7426"/><stop offset="100%" stop-color="#b02f0e"/>' +
  '</linearGradient>' +
  '<linearGradient id="gCream" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#ffffff"/><stop offset="56%" stop-color="#f5ebda"/><stop offset="100%" stop-color="#c4b090"/>' +
  '</linearGradient>' +
  '<linearGradient id="gPink" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#ffd9e3"/><stop offset="48%" stop-color="#f56488"/><stop offset="100%" stop-color="#a32248"/>' +
  '</linearGradient>' +
  '<linearGradient id="gYellow" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#fffcc4"/><stop offset="46%" stop-color="#ffd426"/><stop offset="100%" stop-color="#c97e0a"/>' +
  '</linearGradient>' +
  '<linearGradient id="gBrown" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#d49c6e"/><stop offset="50%" stop-color="#8c512e"/><stop offset="100%" stop-color="#472410"/>' +
  '</linearGradient>' +
  '<linearGradient id="gGlass" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#f0fcff"/><stop offset="42%" stop-color="#aee6f7"/><stop offset="100%" stop-color="#5da8c9"/>' +
  '</linearGradient>' +
  // 漫画贴纸暖白外描边 + 立体投影滤镜（让每件物品自带角色头像同款“立体贴纸”弹出感）
  '<filter id="stk" x="-22%" y="-22%" width="144%" height="144%">' +
    '<feMorphology in="SourceAlpha" operator="dilate" radius="1.15" result="dil"/>' +
    '<feFlood flood-color="#fff8e8" flood-opacity="0.88" result="col"/>' +
    '<feComposite in="col" in2="dil" operator="in" result="halo"/>' +
    '<feGaussianBlur in="dil" stdDeviation="1.6" result="bl"/>' +
    '<feOffset in="bl" dx="0" dy="2.4" result="shOff"/>' +
    '<feFlood flood-color="#050814" flood-opacity="0.78" result="shCol"/>' +
    '<feComposite in="shCol" in2="shOff" operator="in" result="sh"/>' +
    '<feMerge><feMergeNode in="sh"/><feMergeNode in="halo"/><feMergeNode in="SourceGraphic"/></feMerge>' +
  '</filter>';

function frame(item, bodySvg) {
  const cat = item?.category || 'attack';
  const tier = item?.tier || 1;
  const [cIn, cMid, cOut, cRay, cRim, cBub] = CAT_BG[cat] || CAT_BG.attack;
  const rimW = tier >= 3 ? 2.3 : tier === 2 ? 1.65 : 1.15;
  const rimCol = tier >= 3 ? '#ffd86b' : tier === 2 ? '#b8dcff' : 'rgba(255,255,255,0.34)';
  const tierDecor =
    tier >= 3
      ? `<path d="M53.5 5.5l1.5 3.6 3.7 1.4-3.7 1.4-1.5 3.6-1.4-3.6-3.7-1.4 3.7-1.4z" fill="#fff7bf" stroke="${INK}" stroke-width="0.95"/>` +
        `<circle cx="48.5" cy="14.5" r="1.2" fill="#fff7bf"/>` +
        `<path d="M4.2 13V4.2h8.8M51 4.2h8.8V13M4.2 51v8.8h8.8M51 59.8h8.8V51" fill="none" stroke="#fff0ad" stroke-width="1.4" stroke-linecap="round" opacity="0.85"/>`
      : tier === 2
        ? `<circle cx="5.6" cy="5.6" r="1.3" fill="#d8eeff" stroke="${INK}" stroke-width="0.6"/>` +
          `<circle cx="58.4" cy="5.6" r="1.3" fill="#d8eeff" stroke="${INK}" stroke-width="0.6"/>` +
          `<circle cx="5.6" cy="58.4" r="1.3" fill="#d8eeff" stroke="${INK}" stroke-width="0.6"/>` +
          `<circle cx="58.4" cy="58.4" r="1.3" fill="#d8eeff" stroke="${INK}" stroke-width="0.6"/>`
        : '';

  const svg =
    `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">` +
    `<defs>` +
      `<radialGradient id="bg" cx="48%" cy="44%" r="64%">` +
        `<stop offset="0%" stop-color="${cIn}"/><stop offset="56%" stop-color="${cMid}"/><stop offset="100%" stop-color="${cOut}"/>` +
      `</radialGradient>` +
      `<radialGradient id="gl" cx="50%" cy="50%" r="50%">` +
        `<stop offset="0%" stop-color="${cRim}" stop-opacity="0.54"/><stop offset="62%" stop-color="${cRim}" stop-opacity="0.14"/><stop offset="100%" stop-color="${cRim}" stop-opacity="0"/>` +
      `</radialGradient>` +
      `<linearGradient id="topGl" x1="0" y1="0" x2="0" y2="1">` +
        `<stop offset="0%" stop-color="#ffffff" stop-opacity="0.24"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>` +
      `</linearGradient>` +
      SHARED_DEFS +
    `</defs>` +
    `<rect width="64" height="64" rx="8" fill="url(#bg)"/>` +
    `<g fill="${cRay}" opacity="0.26">${RAYS}</g>` +
    `<g fill="#060a18" opacity="0.38">${HALFTONE}</g>` +
    `<circle cx="32" cy="33" r="25" fill="url(#gl)"/>` +
    `<ellipse cx="32" cy="54" rx="18" ry="4.5" fill="#060812" fill-opacity="0.35"/>` +
    `<g fill="${cBub}" opacity="0.46">` +
      `<circle cx="11" cy="48" r="2.1"/><circle cx="15" cy="52" r="1.1"/>` +
      `<circle cx="53" cy="18" r="1.7"/><circle cx="49" cy="50" r="2.3"/><circle cx="14" cy="15" r="1.3"/>` +
    `</g>` +
    `<g filter="url(#stk)">${bodySvg}</g>` +
    `<path d="M4 2.5h56a5 5 0 0 1 2 5v11c-16-6-44-6-60 0v-11a5 5 0 0 1 2-5z" fill="url(#topGl)"/>` +
    tierDecor +
    `<rect x="1.2" y="1.2" width="61.6" height="61.6" rx="7" fill="none" stroke="${rimCol}" stroke-width="${rimW}" opacity="${tier >= 3 ? '0.95' : '0.78'}"/>` +
    `</svg>`;

  return `<img class="sf-art sf-art--item" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}" draggable="false" alt=""/>`;
}

// ── 82 件装备高细节漫画赛璐璐精绘表 ──
const DRAW = {
  // ═══════════════════ 鞋类 (5) ═══════════════════
  slippers: () =>
    `<g transform="rotate(-14 32 34)">` +
      `<path d="M10 41c2 7 13 10 29 9 11-1 16-4 16-9 0-3-4-5-12-5-15 0-24-1-33 5z" fill="url(#gBlue)" ${O(2.3)}/>` +
      `<path d="M12 43c8 4 24 5 39 1 1 3-3 5-12 6-14 1-24-2-27-7z" ${SH}/>` +
      `<path d="M11 38c4-5 15-7 29-5 10 1 14 3 14 6-7 4-23 4-43 1z" fill="#9ce8ff" ${O(2)}/>` +
      `<path d="M16 40c4-1 7 1 11 0s7 1 11 0" fill="none" stroke="#2d7ec4" stroke-width="1.3" stroke-linecap="round"/>` +
      `<path d="M21 36c2-13 12-16 21-11 4 2 6 7 6 12l-8 1c0-5-2-8-7-8-4 0-6 3-6 7z" fill="url(#gOrange)" ${O(2.3)}/>` +
      `<path d="M24 34c2-8 8-10 14-8" fill="none" stroke="#a6290c" stroke-width="1.4" stroke-linecap="round"/>` +
      `<path d="M26 27c4-2 8-2 11 0" ${RIM} stroke-width="1.9"/>` +
      `<ellipse cx="47" cy="36.5" rx="3.4" ry="1.4" ${HI}/>` +
      `<path d="M51 23c2 3 2.5 5 0 6.5-2.5-1.5-2-3.5 0-6.5z" fill="#a8ecff" ${O(1.1)}/>` +
    `</g>`,

  liberation_shoes: () =>
    `<g>` +
      `<path d="M10 44h43c3 0 5-2 4-5-2-4-8-5-14-5L32 19H19l-5 13c-3 3-5 7-4 12z" fill="#6b8f4e" ${O(2.3)}/>` +
      `<path d="M10 42h44c1 3-1 7-4 7H14c-3 0-5-3-4-7z" fill="url(#gCream)" ${O(2.2)}/>` +
      `<path d="M12 46h40c-1 2-3 3-5 3H16c-2 0-3-1-4-3z" fill="#c7a56b"/>` +
      `<path d="M40 35c7 0 12 2 14 7H41c-1-3-1-5-1-7z" fill="#f7ebd2" ${O(1.7)}/>` +
      `<path d="M43 37c4 0 7 1 9 4" ${RIM} stroke-width="1.5"/>` +
      `<path d="M18 35c5-1 10-4 13-9" fill="none" stroke="#3c5429" stroke-width="1.6" stroke-dasharray="2.5 2"/>` +
      `<path d="M25 23l6 4M23 27.5l6 4M21 32l6 3.5" stroke="#fff7df" stroke-width="2" stroke-linecap="round"/>` +
      `<circle cx="24" cy="23" r="1.4" fill="url(#gGold)" ${O(0.8)}/><circle cx="22" cy="27.5" r="1.4" fill="url(#gGold)" ${O(0.8)}/><circle cx="20" cy="32" r="1.4" fill="url(#gGold)" ${O(0.8)}/>` +
      `<path d="M16 49v-2.4M22 49v-2.4M28 49v-2.4M34 49v-2.4M40 49v-2.4M46 49v-2.4" stroke="#856332" stroke-width="2.1"/>` +
      `<path d="M16 22l4-4 3 3" fill="#4f6e38" ${O(1.5)}/>` +
    `</g>`,

  canvas_shoes: () =>
    `<g>` +
      `<path d="M10 45h43c3 0 5-2 4-6-2-4-8-5-14-5L32 16H18l-4 17c-3 3-5 7-4 12z" fill="url(#gCream)" ${O(2.3)}/>` +
      `<path d="M18 16h14l1 4H17z" fill="#d9e2f0" ${O(1.5)}/>` +
      `<path d="M10 43h45v5c0 2-2 3-4 3H13c-2 0-3-1-3-3z" fill="#edf2fa" ${O(2.1)}/>` +
      `<path d="M10 46.5h45" stroke="#e53935" stroke-width="2.2"/>` +
      `<path d="M10 49.5h44" stroke="#1e2a45" stroke-width="1.4"/>` +
      `<path d="M19 38c6-1 11-8 17-8l2.5 4.2c-5 1-10 6.8-17 7.8z" fill="url(#gRed)" ${O(1.6)}/>` +
      `<circle cx="21" cy="26" r="4.2" fill="#ffffff" ${O(1.3)}/>` +
      `<path d="M21 23.2l.8 2 2.2.2-1.7 1.3.5 2.1-1.8-1.1-1.8 1.1.5-2.1-1.7-1.3 2.2-.2z" fill="#2d63c8"/>` +
      `<path d="M28 21l5 3M27 25.5l5 3M26 30l5 3" stroke="#2d63c8" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M43 35c5 0 9 2 11 7h-10z" fill="#ffffff" ${O(1.7)}/>` +
      `<path d="M46 37c3 .5 5 2 6 4" stroke="#cbd6e6" stroke-width="1.5" fill="none"/>` +
    `</g>`,

  running_shoes: () =>
    `<g>` +
      `<path d="M6 21h11M4 27h9M8 33h7" stroke="#9effdb" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M13 43l39-2c4 0 6-3 4-7-3-4-9-5-16-6l-9-11-11 3-6 11c-3 3-4 7-1 12z" fill="url(#gGreen)" ${O(2.3)}/>` +
      `<path d="M22 25l8-2M20 29l9-2" stroke="#125737" stroke-width="1.4" stroke-dasharray="2 2"/>` +
      `<path d="M11 42c14 2 30 1 44-3 2 4-1 8-6 9l-33 2c-5 0-6-3-5-8z" fill="url(#gCream)" ${O(2.2)}/>` +
      `<rect x="16" y="44.5" width="9" height="3.2" rx="1.6" fill="#5ce6ff" ${O(1.2)}/>` +
      `<path d="M20 36l15-7 3.5 4.2-14 6.8z" fill="url(#gYellow)" ${O(1.6)}/>` +
      `<path d="M27 21l5 3M25 25.5l5 3M23 30l5 3" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round"/>` +
      `<ellipse cx="47" cy="33" rx="4.2" ry="1.7" ${HI}/>` +
    `</g>`,

  rain_boots: () =>
    `<g>` +
      `<path d="M20 12h16v23c7 1 13 2 15 7 1 4-1 7-6 7H19c-3 0-4-2-4-5V16c0-3 2-4 5-4z" fill="url(#gYellow)" ${O(2.3)}/>` +
      `<path d="M31 15h5v20c6 1 11 2 13 6-4-2-10-3-16-3V15z" ${SH}/>` +
      `<rect x="18" y="11" width="20" height="6.5" rx="2.5" fill="url(#gBlue)" ${O(2.1)}/>` +
      `<path d="M36 20h4v4h-4z" fill="url(#gGold)" ${O(1.4)}/>` +
      `<path d="M15 44h36v5.5H15z" fill="url(#gDarkSteel)" ${O(2.1)}/>` +
      `<path d="M18 49.5v2.2M24 49.5v2.2M30 49.5v2.2M36 49.5v2.2M42 49.5v2.2M48 49.5v2.2" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M21 22v16" ${RIM} stroke-width="3"/>` +
      `<path d="M40 39c4 0 7 1 9 3.5" ${RIM} stroke-width="1.8"/>` +
      `<path d="M47 15c2.2 4.2 3 6.5 0 8.5-3-2-2.2-4.3 0-8.5zM53 24c1.6 3.2 2.4 5 0 6.5-2.4-1.5-1.6-3.3 0-6.5z" fill="url(#gBlue)" ${O(1.3)}/>` +
      `<circle cx="46.4" cy="20.5" r="0.9" ${HI}/>` +
    `</g>`,

  // ═══════════════════ 攻击小件 (7) ═══════════════════
  baton: () =>
    `<g transform="rotate(-38 32 32)">` +
      `<rect x="27" y="7" width="10" height="33" rx="4.5" fill="url(#gDarkSteel)" ${O(2.3)}/>` +
      `<rect x="28.8" y="9" width="3" height="29" rx="1.5" fill="#9eb2cc"/>` +
      `<path d="M27 17h10M27 27h10" stroke="#16101f" stroke-width="1.5"/>` +
      `<rect x="24.5" y="37" width="15" height="5.5" rx="2" fill="url(#gGold)" ${O(2.1)}/>` +
      `<rect x="27" y="42.5" width="10" height="14" rx="3" fill="#232938" ${O(2.2)}/>` +
      `<path d="M28 45.5l8 3M28 49.5l8 3M36 45.5l-8 3M36 49.5l-8 3" stroke="#536078" stroke-width="1.3"/>` +
      `<path d="M32 56.5c0 4 5 4 5 0" fill="none" stroke="#2c3547" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M32 4l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="#fff7bf"/>` +
    `</g>`,

  steel_pipe: () =>
    `<g transform="rotate(-38 32 32)">` +
      `<rect x="24.5" y="9" width="15" height="47" rx="2.5" fill="url(#gSteel)" ${O(2.4)}/>` +
      `<rect x="27" y="11" width="3.8" height="43" fill="#ffffff" fill-opacity="0.72"/>` +
      `<rect x="34.5" y="11" width="3.5" height="43" ${SH}/>` +
      `<ellipse cx="32" cy="10" rx="7.2" ry="3.2" fill="#3a495c" ${O(2.1)}/>` +
      `<ellipse cx="32" cy="10" rx="4.2" ry="1.6" fill="#121824"/>` +
      `<path d="M25 23c3 1 5-1 7 2M34 33c2-1 4 1 5 0" stroke="#b85628" stroke-width="2" stroke-linecap="round" opacity="0.72"/>` +
      `<rect x="22.5" y="45" width="19" height="6" rx="1.8" fill="url(#gOrange)" ${O(2.1)}/>` +
      `<path d="M23.5 47h17M23.5 49.5h17" stroke="#7d2b0d" stroke-width="1.2"/>` +
    `</g>`,

  slingshot: () =>
    `<g>` +
      `<path d="M16 14l9 17v22h12V31l11-17-6-4-10 14-10-14z" fill="url(#gWood)" ${O(2.4)}/>` +
      `<path d="M27 32v19M31 31v20M22 22l4 8" stroke="#6b3412" stroke-width="1.3" stroke-linecap="round" opacity="0.65"/>` +
      `<rect x="24.5" y="38" width="13" height="11" rx="2" fill="url(#gCream)" ${O(1.8)}/>` +
      `<path d="M25 41l12 2M25 45l12 2" stroke="#b39a76" stroke-width="1.4"/>` +
      `<path d="M17 15c7 7 23 7 30 0" fill="none" stroke="${INK}" stroke-width="5.2" stroke-linecap="round"/>` +
      `<path d="M17 15c7 7 23 7 30 0" fill="none" stroke="#ff5447" stroke-width="2.8" stroke-linecap="round"/>` +
      `<ellipse cx="32" cy="21" rx="7" ry="4.5" fill="url(#gBrown)" ${O(2)}/>` +
      `<circle cx="32" cy="21" r="3" fill="url(#gSteel)" ${O(1.3)}/>` +
      `<circle cx="30.8" cy="19.8" r="1" ${HI}/>` +
    `</g>`,

  chain_whip: () =>
    `<g>` +
      `<g transform="rotate(-24 19 20)">` +
        `<rect x="12" y="10" width="14" height="20" rx="7" fill="none" stroke="${INK}" stroke-width="9"/>` +
        `<rect x="12" y="10" width="14" height="20" rx="7" fill="none" stroke="url(#gGold)" stroke-width="4.6"/>` +
        `<path d="M15 14v8" ${RIM} stroke-width="1.5"/>` +
      `</g>` +
      `<g transform="rotate(28 32 32)">` +
        `<rect x="25" y="22" width="14" height="20" rx="7" fill="none" stroke="${INK}" stroke-width="9"/>` +
        `<rect x="25" y="22" width="14" height="20" rx="7" fill="none" stroke="url(#gSteel)" stroke-width="4.6"/>` +
        `<path d="M28 26v8" ${RIM} stroke-width="1.5"/>` +
      `</g>` +
      `<g transform="rotate(-24 45 44)">` +
        `<rect x="38" y="34" width="14" height="20" rx="7" fill="none" stroke="${INK}" stroke-width="9"/>` +
        `<rect x="38" y="34" width="14" height="20" rx="7" fill="none" stroke="url(#gGold)" stroke-width="4.6"/>` +
        `<path d="M41 38v8" ${RIM} stroke-width="1.5"/>` +
      `</g>` +
      `<path d="M46 16l2 4 4 1-4 1-2 4-1-4-4-1 4-1z" fill="#fff7bf" ${O(0.8)}/>` +
    `</g>`,

  knuckle: () =>
    `<g>` +
      `<path d="M9 28c0-10 10-15 23-15s23 5 23 15c0 6-3 10-7 12l-3 9c-1 3-4 5-8 5H27c-4 0-7-2-8-5l-3-9c-4-2-7-6-7-12z" fill="url(#gGold)" ${O(2.4)}/>` +
      `<path d="M12 27c2-7 10-11 20-11s18 4 20 11" ${RIM} stroke-width="2.2"/>` +
      `<circle cx="17.5" cy="27.5" r="4.6" fill="#260c14" ${O(2)}/>` +
      `<circle cx="27.2" cy="25" r="4.6" fill="#260c14" ${O(2)}/>` +
      `<circle cx="37.2" cy="25" r="4.6" fill="#260c14" ${O(2)}/>` +
      `<circle cx="46.8" cy="27.5" r="4.6" fill="#260c14" ${O(2)}/>` +
      `<rect x="20" y="42" width="24" height="7" rx="3" fill="url(#gBrown)" ${O(1.9)}/>` +
      `<circle cx="24" cy="45.5" r="1.4" fill="#ffe48a"/><circle cx="40" cy="45.5" r="1.4" fill="#ffe48a"/>` +
      `<path d="M49 14l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" fill="#ffffff"/>` +
    `</g>`,

  red_bull: () =>
    `<g>` +
      `<rect x="19" y="12" width="26" height="43" rx="4.5" fill="url(#gGold)" ${O(2.4)}/>` +
      `<path d="M19 14c0-2 2-3 4-3h18c2 0 4 1 4 3v9H19z" fill="url(#gBlue)" ${O(2.1)}/>` +
      `<ellipse cx="32" cy="11.5" rx="11.5" ry="3.2" fill="url(#gSteel)" ${O(1.9)}/>` +
      `<ellipse cx="34" cy="11.5" rx="3.2" ry="1.1" fill="#4f5f75"/>` +
      `<path d="M19 28l26-4v15l-26 4z" fill="url(#gRed)" ${O(1.9)}/>` +
      `<circle cx="32" cy="34" r="5.5" fill="url(#gYellow)" ${O(1.4)}/>` +
      `<path d="M27.5 34.5l3.5-2.5 1 2 3.5-2" fill="none" stroke="#c92121" stroke-width="2" stroke-linecap="round"/>` +
      `<rect x="22" y="15" width="3.8" height="36" rx="1.9" ${HI}/>` +
      `<circle cx="41" cy="21" r="1.2" fill="#e3f7ff"/><circle cx="43" cy="45" r="1.4" fill="#e3f7ff"/><circle cx="39" cy="49" r="1" fill="#e3f7ff"/>` +
    `</g>`,

  steel_nail: () =>
    `<g transform="rotate(-38 32 32)">` +
      `<rect x="18" y="9" width="28" height="7" rx="2.5" fill="url(#gSteel)" ${O(2.4)}/>` +
      `<path d="M22 10.5h20" ${RIM} stroke-width="1.6"/>` +
      `<path d="M27.5 16h9v26l-4.5 14-4.5-14z" fill="url(#gSteel)" ${O(2.4)}/>` +
      `<path d="M29.5 16h2.8v33l-1.4 5z" fill="#ffffff" fill-opacity="0.78"/>` +
      `<path d="M33.5 16h3v26l-1.5 5z" ${SH}/>` +
      `<path d="M27.5 21h9M27.5 24.5h9M27.5 28h9" stroke="#42546b" stroke-width="1.6"/>` +
      `<path d="M32 54l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" fill="#ffffff"/>` +
    `</g>`,

  // ═══════════════════ 攻击中件 (6) ═══════════════════
  police_baton: () =>
    `<g transform="rotate(-38 32 32)">` +
      `<rect x="29" y="5" width="6" height="15" rx="2.5" fill="url(#gSteel)" ${O(2.2)}/>` +
      `<rect x="27" y="18" width="10" height="17" rx="2" fill="url(#gBlue)" ${O(2.3)}/>` +
      `<rect x="25" y="33" width="14" height="23" rx="3.5" fill="url(#gDarkSteel)" ${O(2.4)}/>` +
      `<rect x="29" y="20" width="2.8" height="13" ${HI}/>` +
      `<rect x="25" y="33" width="14" height="3.5" fill="url(#gGold)" ${O(1.6)}/>` +
      `<path d="M26 40h12M26 44.5h12M26 49h12M26 53h12" stroke="#647896" stroke-width="1.6"/>` +
      `<rect x="38" y="36" width="3" height="10" rx="1.2" fill="url(#gSteel)" ${O(1.4)}/>` +
    `</g>`,

  wrench: () =>
    `<g transform="rotate(-38 32 32)">` +
      `<path d="M22 9a11 11 0 0 0 4.5 18.5v21a7 7 0 1 0 11 0v-21A11 11 0 0 0 42 9l-4.5 9h-11z" fill="url(#gSteel)" ${O(2.4)}/>` +
      `<rect x="29" y="27" width="6" height="20" rx="2.5" fill="#7c92ad" ${O(1.4)}/>` +
      `<rect x="30.2" y="28.5" width="2" height="17" rx="1" ${HI}/>` +
      `<circle cx="32" cy="51.5" r="3.4" fill="#260c14" ${O(1.6)}/>` +
      `<path d="M23 15c0 4 2 7 5 8.5" ${RIM} stroke-width="1.8"/>` +
    `</g>`,

  baseball_bat: () =>
    `<g transform="rotate(-40 32 32)">` +
      `<path d="M25 8c0-3.5 14-3.5 14 0l-2.2 28-2 16h-5.6l-2-16z" fill="url(#gWood)" ${O(2.4)}/>` +
      `<path d="M27.5 10h3.6l-1 26h-2z" fill="#fff0cc" fill-opacity="0.72"/>` +
      `<path d="M33 12c1 8 0 16-1 23" stroke="#753a14" stroke-width="1.2" fill="none" opacity="0.65"/>` +
      `<path d="M26 19h12M26.5 24h11" stroke="#eb3834" stroke-width="2.6"/>` +
      `<path d="M26.3 21.5h11.4" stroke="#ffd84d" stroke-width="1.4"/>` +
      `<rect x="28.5" y="39" width="7" height="14" rx="1.5" fill="#232030" ${O(2)}/>` +
      `<path d="M29 42l6 2.5M29 46l6 2.5M29 50l6 2" stroke="#535069" stroke-width="1.4"/>` +
      `<rect x="26.5" y="52" width="11" height="4.5" rx="2.2" fill="url(#gGold)" ${O(2)}/>` +
    `</g>`,

  red_bull_pack: () =>
    `<g>` +
      `<rect x="10" y="21" width="14" height="33" rx="3" fill="url(#gGold)" ${O(2.2)}/>` +
      `<rect x="25" y="17" width="14" height="37" rx="3" fill="url(#gGold)" ${O(2.2)}/>` +
      `<rect x="40" y="21" width="14" height="33" rx="3" fill="url(#gGold)" ${O(2.2)}/>` +
      `<rect x="10" y="21" width="14" height="7" rx="2" fill="url(#gBlue)" ${O(1.6)}/>` +
      `<rect x="25" y="17" width="14" height="8" rx="2" fill="url(#gBlue)" ${O(1.6)}/>` +
      `<rect x="40" y="21" width="14" height="7" rx="2" fill="url(#gBlue)" ${O(1.6)}/>` +
      `<rect x="10" y="33" width="44" height="11" fill="url(#gRed)" ${O(2)}/>` +
      `<circle cx="32" cy="38.5" r="4.5" fill="url(#gYellow)" ${O(1.4)}/>` +
      `<path d="M16 20v-5c0-3.5 32-3.5 32 0v5" fill="none" stroke="${INK}" stroke-width="5.6" stroke-linecap="round"/>` +
      `<path d="M16 20v-5c0-3.5 32-3.5 32 0v5" fill="none" stroke="#4da8ff" stroke-width="3" stroke-linecap="round"/>` +
      `<rect x="13" y="23" width="2.4" height="27" ${HI}/><rect x="28" y="19" width="2.4" height="31" ${HI}/><rect x="43" y="23" width="2.4" height="27" ${HI}/>` +
    `</g>`,

  rusty_saw: () =>
    `<g transform="rotate(-24 32 32)">` +
      `<path d="M14 23h35l7 7-3.5 4.5-4-4-4 4-4-4-4 4-4-4-4 4-4-4-4 4-4-4-4 3z" fill="url(#gSteel)" ${O(2.3)}/>` +
      `<path d="M16 25.5h30" ${RIM} stroke-width="2"/>` +
      `<path d="M22 29c3-2 6 0 7 2.5-2 2-6 1.5-7-2.5zM37 26.5c3-1 6 1 5 4-3 1.5-6 0-5-4z" fill="#b8461e" opacity="0.88"/>` +
      `<circle cx="46" cy="29.5" r="1.8" fill="#8f2c11"/>` +
      `<path d="M5 21h12v18H8c-2 0-3-1.5-3-3.5z" fill="url(#gOrange)" ${O(2.3)}/>` +
      `<rect x="8.5" y="25" width="4.5" height="9" rx="2" fill="#2a0d16" ${O(1.4)}/>` +
      `<circle cx="15" cy="24.5" r="1.2" fill="url(#gGold)"/><circle cx="15" cy="35" r="1.2" fill="url(#gGold)"/>` +
    `</g>`,

  bug_zapper: () =>
    `<g transform="rotate(-32 32 32)">` +
      `<ellipse cx="32" cy="21" rx="15" ry="17" fill="url(#gDarkSteel)" ${O(2.4)}/>` +
      `<ellipse cx="32" cy="21" rx="12" ry="14" fill="url(#gYellow)" ${O(2)}/>` +
      `<ellipse cx="32" cy="21" rx="9.5" ry="11.5" fill="#2b384f" ${O(1.4)}/>` +
      `<path d="M23 16h18M22 21h20M23 26h18M27 10v22M32 9v24M37 10v22" stroke="#9eb4cf" stroke-width="1.15"/>` +
      `<path d="M34 11l-6 9.5h5.5l-2.5 9.5 7.5-11h-5.5z" fill="#70f3ff" ${O(1.4)}/>` +
      `<path d="M22 12l-3-3M43 13l3-3M44 28l3 2" stroke="#ffe74c" stroke-width="2" stroke-linecap="round"/>` +
      `<rect x="28" y="37" width="8" height="19" rx="3.5" fill="url(#gRed)" ${O(2.3)}/>` +
      `<rect x="29.5" y="42" width="5" height="6" rx="1.5" fill="#232938" ${O(1.2)}/>` +
      `<circle cx="32" cy="51.5" r="1.8" fill="#7dffb2"/>` +
    `</g>`,

  // ═══════════════════ 攻击大件 (9) ═══════════════════
  sledgehammer: () =>
    `<g transform="rotate(-34 32 32)">` +
      `<rect x="27.5" y="21" width="9" height="36" rx="3" fill="url(#gWood)" ${O(2.4)}/>` +
      `<path d="M30 24v28" stroke="#6e3612" stroke-width="1.4" opacity="0.6"/>` +
      `<rect x="27" y="42" width="10" height="12" rx="2" fill="#2b2436" ${O(1.8)}/>` +
      `<path d="M28 45h8M28 49h8" stroke="#6b5c7a" stroke-width="1.4"/>` +
      `<path d="M13 8h38l3 4v11l-3 4H13l-3-4V12z" fill="url(#gDarkSteel)" ${O(2.5)}/>` +
      `<rect x="15" y="10" width="34" height="5.5" rx="1.5" fill="url(#gSteel)"/>` +
      `<rect x="10" y="9.5" width="5.5" height="16" rx="1.5" fill="url(#gGold)" ${O(2)}/>` +
      `<rect x="48.5" y="9.5" width="5.5" height="16" rx="1.5" fill="url(#gGold)" ${O(2)}/>` +
      `<path d="M17 12h24" ${RIM} stroke-width="1.6"/>` +
    `</g>`,

  nail_gun: () =>
    `<g>` +
      `<path d="M10 19h36l7 4v9l-7 3H28l-4 18h-9.5l4-18H10z" fill="url(#gYellow)" ${O(2.4)}/>` +
      `<rect x="14" y="21.5" width="27" height="4.5" rx="2" ${HI}/>` +
      `<rect x="46" y="23.5" width="10" height="6.5" rx="1.5" fill="url(#gSteel)" ${O(2.1)}/>` +
      `<path d="M56 26.5h4" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M31 35l13 14-4.5 3.5-13-14z" fill="url(#gDarkSteel)" ${O(2.1)}/>` +
      `<path d="M33 38l3-2M36 41.5l3-2M39 45l3-2" stroke="#d9e6f5" stroke-width="1.5"/>` +
      `<path d="M12 19h8v14h-8z" fill="url(#gDarkSteel)" ${O(1.9)}/>` +
      `<path d="M22 35h7v5.5h-4.5z" fill="url(#gRed)" ${O(1.6)}/>` +
      `<rect x="17" y="48" width="6" height="6" rx="1.5" fill="url(#gSteel)" ${O(1.6)}/>` +
    `</g>`,

  red_bull_case: () =>
    `<g>` +
      `<path d="M9 22l23-11 23 11v24L32 57 9 46z" fill="url(#gWood)" ${O(2.4)}/>` +
      `<path d="M9 22l23 11 23-11-23-11z" fill="#ffd982" ${O(2.1)}/>` +
      `<path d="M32 33v24l23-11V22z" fill="#b3651d" ${O(2.1)}/>` +
      `<path d="M19 17l24 11" stroke="url(#gBlue)" stroke-width="4.2"/>` +
      `<path d="M14 31l13 6.5v12L14 43z" fill="url(#gRed)" ${O(1.8)}/>` +
      `<circle cx="20.5" cy="40" r="3.4" fill="url(#gYellow)" ${O(1.1)}/>` +
      `<path d="M39 36l9-4.5v5l-9 4.5z" fill="#5e3210" ${O(1.4)}/>` +
      `<path d="M12 22l20-9.5" ${RIM} stroke-width="1.5"/>` +
    `</g>`,

  pry_bar: () =>
    `<g>` +
      `<path d="M14 51l27-35c4.5-5.5 12-5.5 14 0 1.2 3.2-.8 6.5-4.2 7.5l-3-4.2c-2-1-4 0-5.2 2L21 55l-9-1.5z" fill="url(#gRed)" ${O(2.4)}/>` +
      `<path d="M12 53.5l9 1.5-3.5 3.8-7.5-2.2z" fill="url(#gSteel)" ${O(2)}/>` +
      `<path d="M47.5 14.5l4-3.5 3.5 3.5-3.5 3.5z" fill="url(#gSteel)" ${O(1.6)}/>` +
      `<path d="M20 46l20-25.5" ${RIM} stroke-width="2.4"/>` +
      `<path d="M28 42l8-10" stroke="#780e18" stroke-width="2" stroke-linecap="round"/>` +
    `</g>`,

  brick: () =>
    `<g>` +
      `<path d="M8 28l19-13 29 9-19 14z" fill="url(#gOrange)" ${O(2.4)}/>` +
      `<path d="M8 28l29 10v15L8 42z" fill="url(#gRed)" ${O(2.4)}/>` +
      `<path d="M37 38l19-14v14L37 53z" fill="#8f2416" ${O(2.4)}/>` +
      `<ellipse cx="23.5" cy="25" rx="3.4" ry="1.9" fill="#59150e" ${O(1.1)}/>` +
      `<ellipse cx="33" cy="28" rx="3.4" ry="1.9" fill="#59150e" ${O(1.1)}/>` +
      `<ellipse cx="42.5" cy="31" rx="3.4" ry="1.9" fill="#59150e" ${O(1.1)}/>` +
      `<path d="M13 27l14-9" ${RIM} stroke-width="1.9"/>` +
      `<path d="M15 38l6 2M24 44l5 2M44 41l5-3.5" stroke="#59150e" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>` +
      `<circle cx="52" cy="46" r="1.6" fill="#ff9473" ${O(0.9)}/><circle cx="56" cy="42" r="1.2" fill="#ff9473"/>` +
    `</g>`,

  demolition_hammer: () =>
    `<g transform="rotate(-32 32 32)">` +
      `<rect x="27" y="24" width="10" height="33" rx="3" fill="url(#gOrange)" ${O(2.4)}/>` +
      `<rect x="27" y="42" width="10" height="14" rx="2.5" fill="#232938" ${O(2)}/>` +
      `<path d="M28.5 45h7M28.5 49h7M28.5 53h7" stroke="#64748f" stroke-width="1.5"/>` +
      `<path d="M9 9h46l4 9-4 9H9l-4-9z" fill="url(#gDarkSteel)" ${O(2.5)}/>` +
      `<rect x="13" y="11" width="38" height="5" rx="1.5" fill="url(#gSteel)"/>` +
      `<path d="M16 11l4 16M23 11l4 16M41 11l4 16M48 11l4 16" stroke="#ffd426" stroke-width="3.2"/>` +
      `<circle cx="32" cy="18" r="2.6" fill="url(#gGold)" ${O(1.2)}/>` +
    `</g>`,

  chainsaw: () =>
    `<g transform="rotate(-16 32 34)">` +
      `<path d="M27 24h25c4.5 0 7 3 7 6.5S56.5 37 52 37H27z" fill="url(#gSteel)" ${O(2.4)}/>` +
      `<path d="M31 28h20" stroke="#475870" stroke-width="2.4" stroke-linecap="round"/>` +
      `<circle cx="52" cy="30.5" r="3" fill="url(#gGold)" ${O(1.2)}/>` +
      `<path d="M31 22.5v-2.2M36 22.5v-2.2M41 22.5v-2.2M46 22.5v-2.2M51 22.5v-2.2M33 38.5v2.2M38 38.5v2.2M43 38.5v2.2M48 38.5v2.2M53 38.5v2.2" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<rect x="7" y="19" width="24" height="20" rx="4.5" fill="url(#gRed)" ${O(2.4)}/>` +
      `<path d="M11 19v-6h13v6" fill="none" stroke="${INK}" stroke-width="5.2" stroke-linejoin="round"/>` +
      `<path d="M11 19v-6h13v6" fill="none" stroke="#4d5c75" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<rect x="11" y="23" width="13" height="5.5" rx="1.5" fill="url(#gYellow)" ${O(1.5)}/>` +
      `<path d="M11 32h11M11 35h9" stroke="#5e1114" stroke-width="1.8" stroke-linecap="round"/>` +
      `<path d="M55 19l4-4M58 24l4-1" stroke="#ffe74c" stroke-width="2" stroke-linecap="round"/>` +
    `</g>`,

  stun_baton: () =>
    `<g transform="rotate(-36 32 32)">` +
      `<rect x="25.5" y="16" width="13" height="40" rx="4" fill="url(#gDarkSteel)" ${O(2.4)}/>` +
      `<rect x="27.5" y="19" width="3.8" height="23" rx="1.6" fill="url(#gBlue)"/>` +
      `<path d="M25.5 16l-2.5-9h5.5l2 9M38.5 16l2.5-9h-5.5l-2 9" fill="url(#gSteel)" ${O(2)}/>` +
      `<path d="M21 9l6-4.5-2 6.5 9-5.5-3 6.5 8-3.5" fill="none" stroke="#70f3ff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.65"/>` +
      `<path d="M21 9l6-4.5-2 6.5 9-5.5-3 6.5 8-3.5" fill="none" stroke="#fff366" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<rect x="33" y="24" width="3.2" height="2.4" fill="#6dffb8"/><rect x="33" y="28" width="3.2" height="2.4" fill="#6dffb8"/><rect x="33" y="32" width="3.2" height="2.4" fill="#ffe14d"/>` +
      `<circle cx="32" cy="43" r="3.2" fill="url(#gRed)" ${O(1.5)}/>` +
      `<path d="M27 50h10M27 53h10" stroke="#607391" stroke-width="1.5"/>` +
    `</g>`,

  lighter: () =>
    `<g>` +
      `<rect x="19" y="29" width="24" height="28" rx="4.5" fill="url(#gRed)" ${O(2.4)}/>` +
      `<rect x="22" y="34" width="18" height="19" rx="2.5" fill="#ffd9c4" opacity="0.28"/>` +
      `<path d="M22 31v22" ${RIM} stroke-width="2.2"/>` +
      `<rect x="19" y="22" width="16" height="9" rx="2" fill="url(#gSteel)" ${O(2.2)}/>` +
      `<rect x="23" y="24" width="8" height="4.5" rx="1" fill="#374459"/>` +
      `<circle cx="38.5" cy="25.5" r="4.2" fill="url(#gDarkSteel)" ${O(2)}/>` +
      `<circle cx="38.5" cy="25.5" r="1.6" fill="url(#gGold)"/>` +
      `<rect x="35" y="29" width="9" height="4" rx="1.5" fill="url(#gOrange)" ${O(1.6)}/>` +
      `<path d="M27 5c5.5 6 7 11.5 2.8 16.5-3 2.5-6.8 1.5-8-2.2-1.2-4.8 2.2-8.5 5.2-14.3z" fill="url(#gOrange)" ${O(2)}/>` +
      `<path d="M27 11c2.8 3 3.5 6.5 1.2 9.2-1.6 1.5-3.8.8-4.2-1.2-.5-2.5 1.4-4.6 3-8z" fill="url(#gYellow)"/>` +
      `<circle cx="26.5" cy="18.2" r="1.8" fill="#ffffff"/>` +
      `<path d="M16 14l2.5 1.5M38 11l-2.5 1.8" stroke="#ffe74c" stroke-width="2" stroke-linecap="round"/>` +
    `</g>`,

  blowtorch: () =>
    `<g>` +
      `<rect x="10" y="29" width="21" height="27" rx="7" fill="url(#gBlue)" ${O(2.4)}/>` +
      `<rect x="10" y="39" width="21" height="8" fill="url(#gYellow)" ${O(1.6)}/>` +
      `<path d="M13 43h15" stroke="#8f5306" stroke-width="1.6" stroke-dasharray="3 2"/>` +
      `<path d="M14 33v18" ${RIM} stroke-width="2.4"/>` +
      `<rect x="16" y="21" width="9" height="9" rx="2" fill="url(#gGold)" ${O(2.1)}/>` +
      `<circle cx="14" cy="24" r="3.6" fill="url(#gRed)" ${O(1.8)}/>` +
      `<path d="M22 23h16l4-3v10l-4-3H22z" fill="url(#gDarkSteel)" ${O(2.2)}/>` +
      `<rect x="26" y="24" width="10" height="2.4" rx="1" fill="url(#gSteel)"/>` +
      `<path d="M41 25c6-7 13-8 17-3-4 2-3 5 1 6-6 5-13 4-18-3z" fill="url(#gRed)" ${O(2.1)}/>` +
      `<path d="M42 25c4.5-4.5 9.5-5 12.5-1.5-3 1.5-2 3.5.5 4.2-4 3-9 2.5-13-2.7z" fill="url(#gOrange)"/>` +
      `<path d="M43 25c3-2.5 6.5-2.5 8.5-.5-2 1-1 2 .5 2.5-2.5 1.6-6 1.2-9-2z" fill="#fff6a8"/>` +
      `<circle cx="55" cy="14" r="1.7" fill="#ffe74c"/><circle cx="58" cy="34" r="1.4" fill="#ff944d"/><circle cx="50" cy="36" r="1.3" fill="#ffe74c"/>` +
    `</g>`,

  pressure_washer: () =>
    `<g>` +
      `<path d="M43 22l15-7 2 12-17-1z" fill="#b3f4ff" fill-opacity="0.52"/>` +
      `<path d="M42 22l16-6M43 25l16 1M42 27l13 5" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M10 25h28l6 4v7H27l-5 16h-8.5l4-16H10z" fill="url(#gBlue)" ${O(2.4)}/>` +
      `<rect x="38" y="23.5" width="9" height="5.5" rx="1.5" fill="url(#gGold)" ${O(2)}/>` +
      `<rect x="14" y="27.5" width="21" height="4" rx="1.8" ${HI}/>` +
      `<path d="M23 36h6v5h-4z" fill="url(#gYellow)" ${O(1.5)}/>` +
      `<path d="M13 38c-5 6 0 13 8 13" fill="none" stroke="${INK}" stroke-width="5.2" stroke-linecap="round"/>` +
      `<path d="M13 38c-5 6 0 13 8 13" fill="none" stroke="#4c5c75" stroke-width="2.6" stroke-linecap="round"/>` +
    `</g>`,

  // ═══════════════════ 法术小件 (6) ═══════════════════
  spray_can: () =>
    `<g>` +
      `<rect x="20" y="20" width="22" height="35" rx="4.5" fill="url(#gBlue)" ${O(2.4)}/>` +
      `<path d="M23 20c0-6 16-6 16 0z" fill="url(#gSteel)" ${O(2.1)}/>` +
      `<rect x="28" y="10" width="6" height="6" rx="1.5" fill="url(#gRed)" ${O(1.9)}/>` +
      `<path d="M36 12.5l16-5 2 11-18-3z" fill="#a8f5ff" fill-opacity="0.5"/>` +
      `<path d="M37 13l13-4M37 14l14 1.5M37 15.5l11 5.5" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round"/>` +
      `<rect x="23" y="29" width="16" height="15" rx="2.5" fill="url(#gYellow)" ${O(1.8)}/>` +
      `<circle cx="31" cy="36.5" r="4" fill="url(#gRed)" ${O(1.2)}/>` +
      `<rect x="22.5" y="22" width="3.2" height="29" rx="1.6" ${HI}/>` +
    `</g>`,

  ddvp: () =>
    `<g>` +
      `<rect x="26" y="9" width="12" height="8" rx="2" fill="url(#gRed)" ${O(2.1)}/>` +
      `<path d="M28 11v4M32 11v4M36 11v4" stroke="#801218" stroke-width="1.3"/>` +
      `<path d="M25 17h14l6 10v24c0 3-2 4.5-5 4.5H24c-3 0-5-1.5-5-4.5V27z" fill="url(#gGreen)" ${O(2.4)}/>` +
      `<path d="M20 33c4 2 8-2 12 0s8-2 12 0v18c0 2-1.5 3.5-4 3.5H24c-2.5 0-4-1.5-4-3.5z" fill="#1b854b" fill-opacity="0.45"/>` +
      `<rect x="21.5" y="29" width="21" height="17" rx="2.5" fill="url(#gCream)" ${O(1.9)}/>` +
      `<path d="M26.5 33l11 9M37.5 33l-11 9" stroke="#e53935" stroke-width="2.8" stroke-linecap="round"/>` +
      `<rect x="22" y="22" width="3.2" height="25" rx="1.6" ${HI}/>` +
      `<circle cx="38" cy="24" r="1.8" fill="#c7ff94"/><circle cx="42" cy="19" r="1.4" fill="#c7ff94"/>` +
    `</g>`,

  power_bank: () =>
    `<g>` +
      `<rect x="16" y="10" width="32" height="45" rx="7" fill="url(#gBlue)" ${O(2.4)}/>` +
      `<rect x="19.5" y="13.5" width="25" height="38" rx="4.5" fill="#4aa4ff" stroke="#184794" stroke-width="1.2"/>` +
      `<path d="M22 16h12" ${RIM} stroke-width="2"/>` +
      `<path d="M34.5 18l-8.5 14.5h7l-2.5 12.5 10-16h-7z" fill="url(#gYellow)" ${O(2)}/>` +
      `<circle cx="24" cy="47.5" r="2" fill="#7dffb2" ${O(0.8)}/><circle cx="29.5" cy="47.5" r="2" fill="#7dffb2" ${O(0.8)}/><circle cx="35" cy="47.5" r="2" fill="#7dffb2" ${O(0.8)}/><circle cx="40.5" cy="47.5" r="2" fill="#1a335c"/>` +
      `<path d="M48 24h4c3 0 4 4 4 8s-2 7-5 7h-3" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>` +
      `<path d="M48 24h4c3 0 4 4 4 8s-2 7-5 7h-3" fill="none" stroke="#d9e6f5" stroke-width="1.8" stroke-linecap="round"/>` +
    `</g>`,

  pepper_spray: () =>
    `<g>` +
      `<rect x="20" y="20" width="20" height="35" rx="5.5" fill="url(#gRed)" ${O(2.4)}/>` +
      `<rect x="23" y="11" width="14" height="9" rx="2.5" fill="url(#gDarkSteel)" ${O(2.1)}/>` +
      `<path d="M37 14l17-6 2 13-19-3z" fill="#ff9f2e" fill-opacity="0.52"/>` +
      `<path d="M38 15.5l13-4.5M38 17l14 1.5M38 18.5l11 6" stroke="#ffe14d" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M30 27c5 4.5 6 9.5 2.5 15-3.5 3.5-7 1-8-2.5-1-4.5 2.5-7 5.5-12.5z" fill="url(#gYellow)" ${O(1.7)}/>` +
      `<path d="M29 27c1-2.5 3-3.5 4.5-3" fill="none" stroke="#5ce67a" stroke-width="2" stroke-linecap="round"/>` +
      `<rect x="22.5" y="23" width="3" height="27" rx="1.5" ${HI}/>` +
    `</g>`,

  alarm_clock: () =>
    `<g>` +
      `<path d="M8 14c-2 4-2 8 0 11M56 14c2 4 2 8 0 11" fill="none" stroke="#ffe14d" stroke-width="2.2" stroke-linecap="round"/>` +
      `<circle cx="17" cy="17" r="7.5" fill="url(#gRed)" ${O(2.3)}/>` +
      `<circle cx="47" cy="17" r="7.5" fill="url(#gRed)" ${O(2.3)}/>` +
      `<path d="M32 14v-4M29 10h6" stroke="url(#gGold)" stroke-width="3" stroke-linecap="round"/>` +
      `<circle cx="32" cy="36" r="18.5" fill="url(#gRed)" ${O(2.4)}/>` +
      `<circle cx="32" cy="36" r="14" fill="url(#gCream)" ${O(2)}/>` +
      `<path d="M32 24v2.5M32 45.5V48M20 36h2.5M41.5 36H44" stroke="#6e7c94" stroke-width="1.8" stroke-linecap="round"/>` +
      `<path d="M32 26v10l7.5 4" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="32" cy="36" r="2.4" fill="url(#gGold)" ${O(1)}/>` +
      `<path d="M18 51l-3.5 5.5M46 51l3.5 5.5" stroke="url(#gGold)" stroke-width="3.6" stroke-linecap="round"/>` +
    `</g>`,

  milk_powder: () =>
    `<g>` +
      `<rect x="15" y="17" width="34" height="37" rx="4.5" fill="url(#gCream)" ${O(2.4)}/>` +
      `<rect x="13" y="11" width="38" height="7.5" rx="3" fill="url(#gGold)" ${O(2.3)}/>` +
      `<path d="M16 13.5h32" ${RIM} stroke-width="1.5"/>` +
      `<path d="M15 28c6-3 12 3 17 0s11 3 17 0v14H15z" fill="url(#gBlue)" ${O(1.9)}/>` +
      `<circle cx="32" cy="35" r="5.8" fill="#ffffff" ${O(1.6)}/>` +
      `<circle cx="30" cy="34.2" r="1.1" fill="${INK}"/><circle cx="34" cy="34.2" r="1.1" fill="${INK}"/>` +
      `<path d="M30 37.2c1 1.2 3 1.2 4 0" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>` +
      `<rect x="18" y="20" width="3.5" height="31" rx="1.6" ${HI}/>` +
    `</g>`,

  // ═══════════════════ 法术中件 (7) ═══════════════════
  megaphone: () =>
    `<g>` +
      `<path d="M12 26l32-13v32L12 35z" fill="url(#gCream)" ${O(2.4)}/>` +
      `<path d="M13 31l30 8v6L13 35z" ${SH}/>` +
      `<ellipse cx="46" cy="29" rx="5.5" ry="16" fill="url(#gRed)" ${O(2.3)}/>` +
      `<ellipse cx="46.5" cy="29" rx="2.6" ry="10" fill="#6b121b"/>` +
      `<path d="M17 36l4.5 16h7.5l-4-15z" fill="url(#gRed)" ${O(2.3)}/>` +
      `<rect x="8" y="25" width="7.5" height="11" rx="2.5" fill="url(#gBlue)" ${O(2.1)}/>` +
      `<path d="M54 22c3.5 3.5 3.5 10.5 0 14M58 19c4.5 5 4.5 15 0 20" fill="none" stroke="#ffe44d" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M16 26l22-8.5" ${RIM} stroke-width="2"/>` +
    `</g>`,

  thermos: () =>
    `<g>` +
      `<path d="M28 7c-1-2.5 2-4 1-6M36 7c-1-2.5 2-4 1-6" fill="none" stroke="#fff3cf" stroke-width="2" stroke-linecap="round"/>` +
      `<rect x="19" y="18" width="24" height="37" rx="5.5" fill="url(#gPink)" ${O(2.4)}/>` +
      `<rect x="22" y="10" width="18" height="9" rx="3" fill="url(#gSteel)" ${O(2.2)}/>` +
      `<path d="M22 15h18" stroke="#5b6d85" stroke-width="1.4"/>` +
      `<path d="M43 24c6.5 0 8 4 8 10.5S49.5 45 43 45" fill="none" stroke="${INK}" stroke-width="5.6" stroke-linecap="round"/>` +
      `<path d="M43 24c6.5 0 8 4 8 10.5S49.5 45 43 45" fill="none" stroke="#4c5d78" stroke-width="2.8" stroke-linecap="round"/>` +
      `<rect x="22.5" y="21" width="3.8" height="29" rx="1.8" ${HI}/>` +
      `<circle cx="33" cy="36" r="5.5" fill="url(#gYellow)" ${O(1.6)}/>` +
      `<path d="M30.5 36c1.5-2 3.5 2 5 0" fill="none" stroke="#c92a42" stroke-width="1.8" stroke-linecap="round"/>` +
    `</g>`,

  firecracker: () =>
    `<g transform="rotate(-24 32 34)">` +
      `<rect x="21" y="16" width="22" height="38" rx="4.5" fill="url(#gRed)" ${O(2.4)}/>` +
      `<rect x="21" y="22.5" width="22" height="6.5" fill="url(#gGold)" ${O(1.8)}/>` +
      `<rect x="21" y="41" width="22" height="5.5" fill="url(#gGold)" ${O(1.8)}/>` +
      `<path d="M25 25.7h14" stroke="#994b0c" stroke-width="1.4" stroke-dasharray="2 2"/>` +
      `<path d="M32 31l3 3.5-3 3.5-3-3.5z" fill="#ffe14d" ${O(1.1)}/>` +
      `<rect x="24" y="18" width="3.2" height="33" rx="1.6" ${HI}/>` +
      `<path d="M32 16c0-5.5 5-8 10-6.5" fill="none" stroke="#e6d3ad" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M44 6l2 3.5 4.2-1-2.2 3.5 3.2 2.2-4.2 1-1.2 3.5-2.2-3.5-3.5 1 2-3.5-2.2-3 3.5-1z" fill="#fff266" ${O(1.2)}/>` +
    `</g>`,

  speaker: () =>
    `<g>` +
      `<rect x="12" y="11" width="40" height="44" rx="6.5" fill="url(#gDarkSteel)" ${O(2.4)}/>` +
      `<rect x="15.5" y="14.5" width="33" height="37" rx="4" fill="#232c40" stroke="#5b6d8f" stroke-width="1.2"/>` +
      `<circle cx="32" cy="38" r="12.5" fill="url(#gSteel)" ${O(2.2)}/>` +
      `<circle cx="32" cy="38" r="9" fill="#32405c" ${O(1.4)}/>` +
      `<circle cx="32" cy="38" r="5" fill="url(#gGold)" ${O(1.7)}/>` +
      `<circle cx="23" cy="20" r="4" fill="url(#gPink)" ${O(1.7)}/>` +
      `<circle cx="41" cy="20" r="4" fill="url(#gBlue)" ${O(1.7)}/>` +
      `<rect x="29" y="18.5" width="6" height="3" rx="1.2" fill="#7dffb2"/>` +
      `<path d="M8 28c-2.5 3-2.5 8 0 11M56 28c2.5 3 2.5 8 0 11" fill="none" stroke="#6cf2ff" stroke-width="2.2" stroke-linecap="round"/>` +
    `</g>`,

  lunchbox: () =>
    `<g>` +
      `<path d="M23 11c0-3 2-4 1-6M33 10c0-3 2-4 1-6M42 11c0-3 2-4 1-6" fill="none" stroke="#fff7df" stroke-width="2" stroke-linecap="round"/>` +
      `<rect x="11" y="21" width="42" height="30" rx="5.5" fill="url(#gSteel)" ${O(2.4)}/>` +
      `<rect x="9" y="15" width="46" height="9" rx="4" fill="#f0f7ff" ${O(2.3)}/>` +
      `<path d="M13 17.5h36" ${RIM} stroke-width="1.8"/>` +
      `<rect x="15.5" y="28.5" width="33" height="17" rx="3" fill="url(#gOrange)" ${O(1.8)}/>` +
      `<ellipse cx="25" cy="37" rx="5.5" ry="4.5" fill="#ffffff" ${O(1.2)}/>` +
      `<circle cx="25" cy="37" r="2.6" fill="#ffbe26"/>` +
      `<circle cx="37" cy="35" r="4" fill="url(#gGreen)" ${O(1.2)}/><circle cx="41" cy="39" r="3.5" fill="url(#gGreen)" ${O(1.2)}/>` +
      `<path d="M9.5 25v11M54.5 25v11" stroke="#3c4c66" stroke-width="3.4" stroke-linecap="round"/>` +
    `</g>`,

  sour_yogurt: () =>
    `<g>` +
      `<path d="M17 22h30l-4.5 32H21.5z" fill="url(#gCream)" ${O(2.4)}/>` +
      `<ellipse cx="32" cy="22" rx="16" ry="5" fill="#a8f04d" ${O(2.3)}/>` +
      `<path d="M44 20c5-1 8-4 8-7-4 0-8 2-11 5z" fill="url(#gSteel)" ${O(1.8)}/>` +
      `<circle cx="26" cy="21" r="2.6" fill="#d9ff82" ${O(1)}/><circle cx="35" cy="22.5" r="2" fill="#d9ff82" ${O(1)}/>` +
      `<path d="M21 31h22v13H21z" fill="#b7f05e" ${O(1.8)}/>` +
      `<path d="M25 37.5c2-2.5 4.5 2.5 6.5 0s4.5 2.5 6.5 0" fill="none" stroke="#2d570c" stroke-width="2.3" stroke-linecap="round"/>` +
      `<path d="M23 14c-1-4 3-5 2-9M33 12c-1-4 3-5 2-8M42 14c-1-3 2-4 1-7" fill="none" stroke="#c3ff57" stroke-width="2.4" stroke-linecap="round"/>` +
    `</g>`,

  cupping_jar: () =>
    `<g>` +
      `<path d="M20 15c-6.5 7.5-8.5 20-4 30 2.5 5.5 7.5 8.5 16 8.5s13.5-3 16-8.5c4.5-10 2.5-22.5-4-30z" fill="url(#gPink)" ${O(2.4)}/>` +
      `<ellipse cx="32" cy="15" rx="12" ry="4.5" fill="#ffc9d9" ${O(2.2)}/>` +
      `<ellipse cx="32" cy="15" rx="7.5" ry="2.2" fill="#a81d46"/>` +
      `<circle cx="33" cy="36" r="8.5" fill="#d91e53" fill-opacity="0.55"/>` +
      `<path d="M28 36c1-4 5-5 8-2 2 2 1 6-2 7" fill="none" stroke="#ffd4e0" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M21 25c-2.5 8-1.5 16.5 2 21.5" ${RIM} stroke-width="3"/>` +
      `<circle cx="44" cy="27" r="1.8" ${HI}/>` +
    `</g>`,

  // ═══════════════════ 法术大件 (9) ═══════════════════
  radio: () =>
    `<g>` +
      `<path d="M18 22L45 9" stroke="${INK}" stroke-width="5.2" stroke-linecap="round"/>` +
      `<path d="M18 22L45 9" stroke="url(#gSteel)" stroke-width="2.6" stroke-linecap="round"/>` +
      `<circle cx="46" cy="9" r="3" fill="url(#gRed)" ${O(1.5)}/>` +
      `<rect x="9" y="21" width="46" height="32" rx="6.5" fill="url(#gBlue)" ${O(2.4)}/>` +
      `<rect x="14" y="26" width="23" height="10.5" rx="2.5" fill="url(#gCream)" ${O(1.9)}/>` +
      `<path d="M17 31h17" stroke="#8596b3" stroke-width="1.2" stroke-dasharray="2 2"/>` +
      `<path d="M22.5 26v10.5" stroke="#eb3834" stroke-width="2.4"/>` +
      `<circle cx="45" cy="31" r="5" fill="url(#gGold)" ${O(1.8)}/>` +
      `<path d="M45 27.5v3.5" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M15 41h21M15 44.5h21M15 48h21" stroke="#18234a" stroke-width="2.3" stroke-linecap="round"/>` +
      `<circle cx="45" cy="44" r="3.8" fill="url(#gSteel)" ${O(1.7)}/>` +
    `</g>`,

  ddvp_concentrate: () =>
    `<g>` +
      `<rect x="24" y="8" width="16" height="8.5" rx="2.5" fill="url(#gGold)" ${O(2.2)}/>` +
      `<path d="M21 16.5h22l8 12v22.5c0 3-2 4.5-5 4.5H18c-3 0-5-1.5-5-4.5V28.5z" fill="url(#gPurple)" ${O(2.4)}/>` +
      `<rect x="18" y="29" width="28" height="18" rx="3" fill="url(#gYellow)" ${O(2.1)}/>` +
      `<circle cx="32" cy="36" r="5.5" fill="${INK}"/>` +
      `<circle cx="29.8" cy="35" r="1.5" fill="#ffe74c"/><circle cx="34.2" cy="35" r="1.5" fill="#ffe74c"/>` +
      `<path d="M25.5 43.5h13" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>` +
      `<rect x="17" y="23" width="3.8" height="23" rx="1.8" ${HI}/>` +
      `<path d="M15 17c-2-3 1-5 0-8M50 18c2-3-1-5 0-8" fill="none" stroke="#c3ff57" stroke-width="2.2" stroke-linecap="round"/>` +
    `</g>`,

  air_cooler: () =>
    `<g>` +
      `<rect x="10" y="12" width="44" height="41" rx="6.5" fill="url(#gCream)" ${O(2.4)}/>` +
      `<circle cx="29" cy="32.5" r="14" fill="url(#gBlue)" ${O(2.3)}/>` +
      `<path d="M29 32.5l-4.5-11 7.5 2.5zM29 32.5l11-4.5-2.5 7.5zM29 32.5l4.5 11-7.5-2.5zM29 32.5l-11 4.5 2.5-7.5z" fill="#ccf5ff" ${O(1.4)}/>` +
      `<circle cx="29" cy="32.5" r="3.6" fill="url(#gSteel)" ${O(1.6)}/>` +
      `<rect x="46" y="17" width="4.5" height="13" rx="2" fill="url(#gRed)" ${O(1.2)}/>` +
      `<circle cx="48.2" cy="36" r="2.4" fill="url(#gGreen)" ${O(1)}/>` +
      `<circle cx="48.2" cy="43" r="2.4" fill="url(#gBlue)" ${O(1)}/>` +
      `<path d="M14 14.5h32" ${RIM} stroke-width="1.8"/>` +
    `</g>`,

  baijiu: () =>
    `<g>` +
      `<rect x="26" y="7" width="12" height="7.5" rx="2" fill="url(#gRed)" ${O(2.1)}/>` +
      `<rect x="26.5" y="14" width="11" height="4" fill="url(#gGold)" ${O(1.5)}/>` +
      `<path d="M26.5 18h11v4l9.5 8v22c0 3-2 4.5-5 4.5H22c-3 0-5-1.5-5-4.5V30l9.5-8z" fill="url(#gGlass)" ${O(2.4)}/>` +
      `<rect x="19" y="31" width="26" height="17" rx="2.5" fill="url(#gCream)" ${O(1.9)}/>` +
      `<rect x="19" y="31" width="26" height="5.5" fill="url(#gRed)"/>` +
      `<circle cx="32" cy="42" r="4" fill="url(#gRed)" ${O(1.1)}/>` +
      `<rect x="21" y="24" width="3.2" height="25" rx="1.6" ${HI}/>` +
      `<circle cx="40" cy="27" r="1.4" ${HI}/>` +
    `</g>`,

  suona: () =>
    `<g transform="rotate(-28 32 32)">` +
      `<path d="M28.5 9h7v27l13 16H15.5l13-16z" fill="url(#gGold)" ${O(2.4)}/>` +
      `<rect x="28" y="15" width="8" height="20" rx="2" fill="url(#gBrown)" ${O(2.1)}/>` +
      `<circle cx="32" cy="19.5" r="1.5" fill="#ffe78a"/><circle cx="32" cy="24.5" r="1.5" fill="#ffe78a"/><circle cx="32" cy="29.5" r="1.5" fill="#ffe78a"/>` +
      `<ellipse cx="32" cy="52" rx="16" ry="5" fill="url(#gYellow)" ${O(2.2)}/>` +
      `<ellipse cx="32" cy="52" rx="10" ry="2.4" fill="#99520a"/>` +
      `<rect x="27" y="7" width="10" height="3.5" rx="1.5" fill="url(#gSteel)" ${O(1.6)}/>` +
      `<path d="M47 45l6-3M50 52h6" stroke="#fff280" stroke-width="2.2" stroke-linecap="round"/>` +
    `</g>`,

  wild_dog_milk: () =>
    `<g>` +
      `<path d="M19 18l13-9 13 9v34c0 3-2 4.5-5 4.5H24c-3 0-5-1.5-5-4.5z" fill="url(#gCream)" ${O(2.4)}/>` +
      `<path d="M19 18l13 6.5L45 18" fill="none" stroke="${INK}" stroke-width="2.1"/>` +
      `<path d="M25 13h14" stroke="url(#gOrange)" stroke-width="3.4" stroke-linecap="round"/>` +
      `<rect x="19" y="29" width="26" height="16" fill="url(#gBlue)" ${O(1.8)}/>` +
      `<path d="M25 31l-2.5-3.5 5 2zM39 31l2.5-3.5-5 2z" fill="#ffffff" ${O(1.1)}/>` +
      `<circle cx="28" cy="36" r="3.2" fill="#ffffff"/><circle cx="36" cy="36" r="3.2" fill="#ffffff"/>` +
      `<circle cx="28" cy="36" r="1.2" fill="${INK}"/><circle cx="36" cy="36" r="1.2" fill="${INK}"/>` +
      `<ellipse cx="32" cy="40.5" rx="2.6" ry="1.8" fill="#3a2518"/>` +
      `<rect x="21.5" y="21" width="3" height="29" rx="1.5" ${HI}/>` +
    `</g>`,

  stinky_tofu: () =>
    `<g>` +
      `<path d="M17 22c-6 8.5-6 24.5 4.5 31h21c10.5-6.5 10.5-22.5 4.5-31z" fill="url(#gBrown)" ${O(2.4)}/>` +
      `<ellipse cx="32" cy="21" rx="15" ry="5" fill="#c99063" ${O(2.3)}/>` +
      `<ellipse cx="32" cy="21" rx="9.5" ry="2.4" fill="#2b1e16"/>` +
      `<path d="M18 24.5c8 3 20 3 28 0" fill="none" stroke="#f0c86e" stroke-width="2.4" stroke-dasharray="3 2"/>` +
      `<rect x="21" y="30" width="22" height="15" rx="2.5" fill="url(#gCream)" ${O(1.8)}/>` +
      `<rect x="24" y="34" width="6.5" height="6.5" rx="1" fill="#2d2838" ${O(1.1)}/><rect x="33.5" y="34" width="6.5" height="6.5" rx="1" fill="#2d2838" ${O(1.1)}/>` +
      `<path d="M20 14c-2.5-4 2.5-6 0-9.5M32 12.5c-2.5-4 2.5-6 0-9.5M44 14c-2.5-4 2.5-6 0-9.5" fill="none" stroke="#bdff47" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M18 30c-1 6 0 12 3 16" ${RIM} stroke-width="2.2"/>` +
    `</g>`,

  hotpot: () =>
    `<g>` +
      `<path d="M9 30h46c0 15-8.5 23-23 23S9 45 9 30z" fill="url(#gSteel)" ${O(2.4)}/>` +
      `<path d="M14 38c3 7 10 11 18 11" ${RIM} stroke-width="2.4"/>` +
      `<ellipse cx="32" cy="30" rx="23" ry="7.5" fill="url(#gRed)" ${O(2.3)}/>` +
      `<path d="M32 22.5c6 0 23 3 23 7.5s-17 7.5-23 7.5c4-4-4-11 0-15z" fill="#fff1c4" fill-opacity="0.88"/>` +
      `<path d="M32 22.5c-4 4 4 11 0 15" fill="none" stroke="${INK}" stroke-width="2"/>` +
      `<circle cx="21" cy="29.5" r="3.2" fill="#ffe14d" ${O(1)}/><circle cx="42" cy="31" r="3.5" fill="url(#gGreen)" ${O(1)}/><circle cx="26" cy="33" r="2" fill="#ff944d"/>` +
      `<path d="M21 19c-2-4 2-6 0-10M32 17c-2-4 2-6 0-10M43 19c-2-4 2-6 0-10" fill="none" stroke="#ffe0a3" stroke-width="2.5" stroke-linecap="round"/>` +
      `<path d="M6 31h5M53 31h5" stroke="url(#gDarkSteel)" stroke-width="4" stroke-linecap="round"/>` +
    `</g>`,

  fire_cupping: () =>
    `<g>` +
      `<path d="M18 16c-7.5 9.5-8.5 23.5-3 33 3 5.5 9.5 7.5 17 7.5s14-2 17-7.5c5.5-9.5 4.5-23.5-3-33z" fill="url(#gRed)" ${O(2.4)}/>` +
      `<ellipse cx="32" cy="16" rx="14" ry="4.8" fill="#ffb3c4" ${O(2.2)}/>` +
      `<ellipse cx="32" cy="16" rx="9" ry="2.2" fill="#6b0d24"/>` +
      `<path d="M32 22c7 7 9.5 15 3.5 22.5-3.5 3.5-9 2.5-11.5-2-2.5-7 3.5-11.5 8-20.5z" fill="url(#gYellow)" ${O(1.8)}/>` +
      `<path d="M32 30c3.5 3.5 4.5 8 1.5 12-2 2-4.5 1-5.5-1-1-3.5 2-6 4-11z" fill="#ffffff"/>` +
      `<path d="M20 26c-2.5 8.5-1.5 16.5 2 22" ${RIM} stroke-width="2.8"/>` +
      `<circle cx="26" cy="10" r="1.6" fill="#ffe74c"/><circle cx="38" cy="8" r="1.4" fill="#ff944d"/>` +
    `</g>`,

  // ═══════════════════ 防御小件 (7) ═══════════════════
  padded_coat: () =>
    `<g>` +
      `<path d="M20 13l12 4.5L44 13l11 10.5-6.5 9.5-5.5-4.5v25H21v-25l-5.5 4.5L9 23.5z" fill="url(#gRed)" ${O(2.4)}/>` +
      `<path d="M32 17.5v36M21 28h22M21 37.5h22M21 47h22" stroke="#78151d" stroke-width="2"/>` +
      `<path d="M29 24h6M29 33h6M29 42h6" stroke="#ffe18a" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M23 13c4.5 4.5 13.5 4.5 18 0" fill="url(#gCream)" ${O(1.9)}/>` +
      `<circle cx="25" cy="33" r="1.5" fill="#ffd43b"/><circle cx="39" cy="42" r="1.5" fill="#ffd43b"/><circle cx="25" cy="50" r="1.5" fill="#ffd43b"/>` +
    `</g>`,

  hard_hat: () =>
    `<g>` +
      `<path d="M11 42c0-16 8.5-27 21-27s21 11 21 27z" fill="url(#gYellow)" ${O(2.4)}/>` +
      `<rect x="27" y="13" width="10" height="29" rx="3.5" fill="url(#gOrange)" ${O(2.1)}/>` +
      `<rect x="7" y="40" width="50" height="8.5" rx="4.2" fill="url(#gGold)" ${O(2.4)}/>` +
      `<path d="M16 28c2-6 5.5-9.5 9-10.5" ${RIM} stroke-width="3.2"/>` +
      `<path d="M16 48.5c3 4 29 4 32 0" fill="none" stroke="#2c3547" stroke-width="2.4" stroke-linecap="round"/>` +
      `<rect x="40" y="29" width="6" height="2.4" rx="1" fill="#8f5306"/>` +
    `</g>`,

  cushion: () =>
    `<g>` +
      `<rect x="10" y="15" width="44" height="35" rx="11" fill="url(#gOrange)" ${O(2.4)}/>` +
      `<rect x="14.5" y="19.5" width="35" height="26" rx="7.5" fill="#ffc47d" stroke="#b34d14" stroke-width="1.4"/>` +
      `<path d="M23 28l18 10M41 28L23 38" stroke="#c96524" stroke-width="1.3" opacity="0.5"/>` +
      `<circle cx="23.5" cy="28.5" r="2.8" fill="#8f3b12" ${O(1)}/><circle cx="40.5" cy="28.5" r="2.8" fill="#8f3b12" ${O(1)}/>` +
      `<circle cx="23.5" cy="38.5" r="2.8" fill="#8f3b12" ${O(1)}/><circle cx="40.5" cy="38.5" r="2.8" fill="#8f3b12" ${O(1)}/>` +
      `<path d="M18 22h18" ${RIM} stroke-width="2.4"/>` +
    `</g>`,

  quilt: () =>
    `<g>` +
      `<rect x="9" y="17" width="46" height="33" rx="9" fill="url(#gPink)" ${O(2.4)}/>` +
      `<path d="M12 46h40c1 2-1 4-4 4H16c-3 0-5-2-4-4z" fill="url(#gCream)" ${O(1.6)}/>` +
      `<path d="M9 27h46M9 38h46M23 17v31M41 17v31" stroke="#b33457" stroke-width="2"/>` +
      `<circle cx="16" cy="22" r="2.6" fill="#ffe14d" ${O(0.8)}/><circle cx="32" cy="32.5" r="3.6" fill="#ffe14d" ${O(1)}/><circle cx="48" cy="43" r="2.6" fill="#ffe14d" ${O(0.8)}/>` +
      `<path d="M14 20h14" ${RIM} stroke-width="2.2"/>` +
    `</g>`,

  mattress: () =>
    `<g>` +
      `<path d="M7 31l23-15 27 11-23 16z" fill="url(#gCream)" ${O(2.4)}/>` +
      `<path d="M7 31l27 12v12L7 43z" fill="#d9c49e" ${O(2.4)}/>` +
      `<path d="M34 43l23-16v12L34 55z" fill="#ad946b" ${O(2.4)}/>` +
      `<path d="M16 29l19 8M24 23.5l19 8M20 35l18-12M29 39l18-12" stroke="#d9a536" stroke-width="1.6" stroke-linecap="round"/>` +
      `<circle cx="15" cy="41" r="1.4" fill="#6b5638"/><circle cx="24" cy="45" r="1.4" fill="#6b5638"/>` +
    `</g>`,

  raincoat: () =>
    `<g>` +
      `<path d="M21 13c4.5-5.5 17.5-5.5 22 0l11 15-7.5 6.5-4.5-6.5v25H22V28l-4.5 6.5L10 28z" fill="url(#gBlue)" ${O(2.4)}/>` +
      `<path d="M25 14c3.5 4.5 10.5 4.5 14 0" fill="#173e78" ${O(1.8)}/>` +
      `<path d="M32 20v33" stroke="#173e78" stroke-width="2.2"/>` +
      `<circle cx="32" cy="26" r="1.5" fill="#ffe14d"/><circle cx="32" cy="34" r="1.5" fill="#ffe14d"/><circle cx="32" cy="42" r="1.5" fill="#ffe14d"/>` +
      `<path d="M25 25v20" ${RIM} stroke-width="2.8"/>` +
      `<path d="M49 12c1.8 3.5 2.4 5 0 6.8-2.4-1.8-1.8-3.3 0-6.8z" fill="#b3f2ff" ${O(1.1)}/>` +
    `</g>`,

  gas_mask: () =>
    `<g>` +
      `<ellipse cx="32" cy="31" rx="19" ry="20" fill="url(#gDarkSteel)" ${O(2.4)}/>` +
      `<circle cx="23.5" cy="27.5" r="6.5" fill="url(#gGlass)" ${O(2.2)}/>` +
      `<circle cx="40.5" cy="27.5" r="6.5" fill="url(#gGlass)" ${O(2.2)}/>` +
      `<path d="M20 25l5 5M37 25l5 5" ${RIM} stroke-width="2.2"/>` +
      `<circle cx="32" cy="44" r="8.2" fill="#232c3d" ${O(2.3)}/>` +
      `<circle cx="32" cy="44" r="4.6" fill="url(#gGold)" ${O(1.4)}/>` +
      `<circle cx="32" cy="44" r="1.6" fill="#232c3d"/>` +
      `<path d="M12 24l4 2M52 24l-4 2" stroke="#1b2230" stroke-width="3.6" stroke-linecap="round"/>` +
    `</g>`,

  // ═══════════════════ 防御中件 (4) ═══════════════════
  iron_door: () =>
    `<g>` +
      `<rect x="14" y="8" width="36" height="48" rx="3.5" fill="url(#gSteel)" ${O(2.4)}/>` +
      `<rect x="19" y="13" width="26" height="17" rx="2" fill="url(#gDarkSteel)" ${O(2)}/>` +
      `<rect x="19" y="34" width="26" height="17" rx="2" fill="url(#gDarkSteel)" ${O(2)}/>` +
      `<circle cx="32" cy="21.5" r="3" fill="url(#gGlass)" ${O(1.5)}/>` +
      `<rect x="40" y="30" width="7" height="4" rx="1.5" fill="url(#gGold)" ${O(1.4)}/>` +
      `<circle cx="17" cy="11" r="1.1" fill="#324054"/><circle cx="47" cy="11" r="1.1" fill="#324054"/><circle cx="17" cy="53" r="1.1" fill="#324054"/><circle cx="47" cy="53" r="1.1" fill="#324054"/>` +
      `<path d="M17 15v34" ${RIM} stroke-width="1.8"/>` +
    `</g>`,

  riot_shield: () =>
    `<g>` +
      `<path d="M15 10h34c2.5 0 4.5 2 4.5 4.5v26.5c0 9.5-9.5 16-21.5 18-12-2-21.5-8.5-21.5-18V14.5c0-2.5 2-4.5 4.5-4.5z" fill="url(#gDarkSteel)" ${O(2.4)}/>` +
      `<path d="M16 14v25" ${RIM} stroke-width="2"/>` +
      `<rect x="19" y="16" width="26" height="12" rx="2.5" fill="url(#gGlass)" ${O(2.1)}/>` +
      `<path d="M22 19l6 6M32 19l6 6" ${RIM} stroke-width="2.2"/>` +
      `<rect x="20" y="34" width="24" height="6.5" rx="2" fill="url(#gYellow)" ${O(1.8)}/>` +
      `<path d="M23 37.2h18" stroke="#8f5306" stroke-width="1.6" stroke-dasharray="3 2"/>` +
      `<circle cx="17" cy="13" r="1.3" fill="#d9e6f5"/><circle cx="47" cy="13" r="1.3" fill="#d9e6f5"/>` +
    `</g>`,

  bulletproof_vest: () =>
    `<g>` +
      `<path d="M17 11h10l5 6.5L37 11h10l4.5 10.5V53H12.5V21.5z" fill="url(#gDarkSteel)" ${O(2.4)}/>` +
      `<rect x="19" y="24" width="26" height="12" rx="2.5" fill="#5e7899" ${O(1.9)}/>` +
      `<rect x="22" y="27" width="20" height="3.5" rx="1.2" fill="#7ef0ff" ${O(1)}/>` +
      `<rect x="18.5" y="39" width="11" height="10" rx="2" fill="#5e7899" ${O(1.8)}/>` +
      `<rect x="34.5" y="39" width="11" height="10" rx="2" fill="#5e7899" ${O(1.8)}/>` +
      `<path d="M20 43h8M36 43h8" stroke="#243044" stroke-width="1.8"/>` +
      `<path d="M17 16h8M39 16h8" stroke="#9eb4cf" stroke-width="2"/>` +
    `</g>`,

  dumbbell: () =>
    `<g transform="rotate(-24 32 32)">` +
      `<rect x="19" y="28.5" width="26" height="7" rx="2" fill="url(#gSteel)" ${O(2.2)}/>` +
      `<path d="M25 29v6M29 29v6M35 29v6M39 29v6" stroke="#53657d" stroke-width="1.3"/>` +
      `<rect x="10" y="16" width="10.5" height="32" rx="3" fill="url(#gDarkSteel)" ${O(2.4)}/>` +
      `<rect x="43.5" y="16" width="10.5" height="32" rx="3" fill="url(#gDarkSteel)" ${O(2.4)}/>` +
      `<rect x="5.5" y="20" width="6.5" height="24" rx="2" fill="url(#gOrange)" ${O(2.1)}/>` +
      `<rect x="52" y="20" width="6.5" height="24" rx="2" fill="url(#gOrange)" ${O(2.1)}/>` +
      `<path d="M13 19v18M46.5 19v18" ${RIM} stroke-width="1.8"/>` +
    `</g>`,

  // ═══════════════════ 防御大件 (8) ═══════════════════
  riot_armor: () =>
    `<g>` +
      `<path d="M15 14l9-4.5h16l9 4.5 6 11.5-8.5 5.5V54H17.5V31L9 25.5z" fill="url(#gDarkSteel)" ${O(2.4)}/>` +
      `<path d="M21 21h22l-3.5 15H24.5z" fill="url(#gSteel)" ${O(2.1)}/>` +
      `<path d="M25 39h14v11H25z" fill="#5b7494" ${O(1.9)}/>` +
      `<path d="M27.5 24.5h9l-1.5 6.5h-6z" fill="url(#gGold)" ${O(1.5)}/>` +
      `<path d="M13 21l7 3.5M51 21l-7 3.5" stroke="#a6d4ff" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M25 44.5h14" stroke="#243044" stroke-width="2"/>` +
    `</g>`,

  fire_blanket: () =>
    `<g>` +
      `<rect x="13" y="13" width="38" height="38" rx="4.5" fill="url(#gRed)" ${O(2.4)}/>` +
      `<rect x="13" y="13" width="38" height="12" rx="3.5" fill="url(#gYellow)" ${O(2.1)}/>` +
      `<path d="M22 51v6M42 51v6" stroke="#1d2433" stroke-width="3.6" stroke-linecap="round"/>` +
      `<path d="M32 28c5.5 4.5 7.5 10 3.5 16.5-3.5 3.5-8.5 2-9.5-2.5-1-4.5 3-7.5 6-14z" fill="url(#gCream)" ${O(1.8)}/>` +
      `<path d="M21 45l22-17" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>` +
      `<path d="M17 16.5h28" ${RIM} stroke-width="1.6"/>` +
    `</g>`,

  big_quilt: () =>
    `<g>` +
      `<rect x="7" y="12" width="50" height="40" rx="10" fill="url(#gPink)" ${O(2.4)}/>` +
      `<path d="M10 47h44c1 3-1 5-4 5H14c-3 0-5-2-4-5z" fill="url(#gCream)" ${O(1.7)}/>` +
      `<path d="M7 24h50M7 37h50M23 12v38M41 12v38" stroke="#ad284f" stroke-width="2.2"/>` +
      `<circle cx="15" cy="18" r="3" fill="#ffe14d" ${O(0.9)}/><circle cx="49" cy="42" r="3" fill="#ffe14d" ${O(0.9)}/>` +
      `<circle cx="32" cy="30.5" r="5.5" fill="url(#gYellow)" ${O(1.5)}/>` +
      `<circle cx="32" cy="30.5" r="2.2" fill="#eb3834"/>` +
      `<path d="M12 15.5h20" ${RIM} stroke-width="2.6"/>` +
    `</g>`,

  barbed_fence: () =>
    `<g>` +
      `<path d="M10 21h44M10 33h44M10 45h44" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/>` +
      `<path d="M10 21h44M10 33h44M10 45h44" stroke="url(#gSteel)" stroke-width="2.6" stroke-linecap="round"/>` +
      `<rect x="13" y="12" width="6.5" height="42" rx="2" fill="url(#gDarkSteel)" ${O(2.2)}/>` +
      `<rect x="44.5" y="12" width="6.5" height="42" rx="2" fill="url(#gDarkSteel)" ${O(2.2)}/>` +
      `<path d="M22 17l7 8M29 17l-7 8M35 29l7 8M42 29l-7 8M22 41l7 8M29 41l-7 8" stroke="#ff6647" stroke-width="2.8" stroke-linecap="round"/>` +
      `<path d="M36 16l2 3 3 1-3 1-2 3-1-3-3-1 3-1z" fill="#ffffff"/>` +
    `</g>`,

  concrete_block: () =>
    `<g>` +
      `<path d="M9 38l10-23h26l10 23v13H9z" fill="url(#gSteel)" ${O(2.4)}/>` +
      `<path d="M19 15h26l6 15H13z" fill="#dce6f2" ${O(2)}/>` +
      `<path d="M11 38h42v9H11z" fill="url(#gYellow)" ${O(2)}/>` +
      `<path d="M15 38l6 9M25 38l6 9M35 38l6 9M45 38l6 9" stroke="${INK}" stroke-width="3.2"/>` +
      `<path d="M23 19l3 5-2 4M41 20l-2 4" fill="none" stroke="#64748a" stroke-width="1.4" stroke-linecap="round"/>` +
    `</g>`,

  gas_tank: () =>
    `<g>` +
      `<path d="M21 11h22l2.5 8h-27z" fill="url(#gOrange)" ${O(2.3)}/>` +
      `<circle cx="32" cy="14" r="3" fill="url(#gGold)" ${O(1.4)}/>` +
      `<rect x="15" y="19" width="34" height="33" rx="11.5" fill="url(#gOrange)" ${O(2.4)}/>` +
      `<rect x="15" y="31" width="34" height="9.5" fill="url(#gRed)" ${O(2)}/>` +
      `<rect x="19" y="50" width="26" height="5.5" rx="2" fill="url(#gDarkSteel)" ${O(2.1)}/>` +
      `<rect x="19" y="22.5" width="4.2" height="23" rx="2" ${HI}/>` +
      `<path d="M25 35.8h14" stroke="#ffe14d" stroke-width="2" stroke-linecap="round"/>` +
    `</g>`,

  airbag: () =>
    `<g>` +
      `<path d="M7 17l5 3M57 17l-5 3M7 47l5-3M57 47l-5-3" stroke="#ffe44d" stroke-width="2.8" stroke-linecap="round"/>` +
      `<path d="M11 32c0-13.5 9.5-21 21-21s21 7.5 21 21c0 12.5-9.5 21-21 21S11 44.5 11 32z" fill="url(#gCream)" ${O(2.4)}/>` +
      `<path d="M17 32c0-8.5 6.5-15 15-15s15 6.5 15 15-6.5 15-15 15-15-6.5-15-15z" fill="#ffe4a3" stroke="#d49e38" stroke-width="1.6" stroke-dasharray="3.5 2.5"/>` +
      `<path d="M24 28.5l8-6.5 8 6.5v9.5c0 3.5-3.5 5.5-8 6.8-4.5-1.3-8-3.3-8-6.8z" fill="url(#gOrange)" ${O(2)}/>` +
      `<path d="M28 33l3 3 6-6" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` +
    `</g>`,

  defibrillator: () =>
    `<g>` +
      `<path d="M22 16v-5.5h20V16" fill="none" stroke="${INK}" stroke-width="5.6" stroke-linejoin="round"/>` +
      `<path d="M22 16v-5.5h20V16" fill="none" stroke="url(#gSteel)" stroke-width="2.8" stroke-linejoin="round"/>` +
      `<rect x="10" y="16" width="44" height="36" rx="6.5" fill="url(#gGreen)" ${O(2.4)}/>` +
      `<rect x="15" y="21" width="34" height="16.5" rx="3" fill="#0d2433" ${O(2)}/>` +
      `<path d="M17 29.5h6l3-6.5 4.2 12.5 3.2-8.5 2.2 2.5H47" fill="none" stroke="#6dffb8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<rect x="15" y="41" width="9" height="7" rx="2" fill="url(#gRed)" ${O(1.5)}/>` +
      `<rect x="40" y="41" width="9" height="7" rx="2" fill="url(#gRed)" ${O(1.5)}/>` +
      `<path d="M33.5 39l-4.5 7.5h4.2l-1.2 5.5 6.5-8.5h-4.2z" fill="url(#gYellow)" ${O(1.3)}/>` +
    `</g>`,

  // ═══════════════════ 辅助装 (9) ═══════════════════
  first_aid_kit: () =>
    `<g>` +
      `<path d="M22 17v-5.5h20V17" fill="none" stroke="${INK}" stroke-width="5.6" stroke-linejoin="round"/>` +
      `<path d="M22 17v-5.5h20V17" fill="none" stroke="url(#gRed)" stroke-width="3" stroke-linejoin="round"/>` +
      `<rect x="10" y="17" width="44" height="36" rx="6.5" fill="url(#gCream)" ${O(2.4)}/>` +
      `<path d="M10 25h44" stroke="#b8c4d4" stroke-width="1.6"/>` +
      `<rect x="17" y="22.5" width="5" height="4.5" rx="1" fill="url(#gSteel)" ${O(1.2)}/>` +
      `<rect x="42" y="22.5" width="5" height="4.5" rx="1" fill="url(#gSteel)" ${O(1.2)}/>` +
      `<path d="M28 26.5h8v6.5h6.5v8H36v6.5h-8V41h-6.5v-8H28z" fill="url(#gRed)" ${O(2)}/>` +
      `<path d="M30 28.5v4" ${RIM} stroke-width="1.6"/>` +
    `</g>`,

  herb_jar: () =>
    `<g>` +
      `<rect x="22" y="9" width="20" height="8" rx="2.5" fill="url(#gRed)" ${O(2.2)}/>` +
      `<path d="M21 17h22" stroke="#ffe14d" stroke-width="2.4" stroke-linecap="round"/>` +
      `<rect x="15" y="17" width="34" height="37" rx="9" fill="url(#gGreen)" ${O(2.4)}/>` +
      `<path d="M25 30c3.5-5.5 11-5.5 13 0 1.2 5.5-3 13-6.5 15.5-3.5-2.5-7.7-10-6.5-15.5z" fill="#186b3a" ${O(1.8)}/>` +
      `<path d="M31.5 29v14" stroke="#9effb8" stroke-width="1.6" stroke-linecap="round"/>` +
      `<rect x="19" y="22" width="3.8" height="25" rx="1.8" ${HI}/>` +
      `<circle cx="42" cy="28" r="2" fill="#d9ffba"/>` +
    `</g>`,

  steel_basin: () =>
    `<g>` +
      `<ellipse cx="32" cy="24" rx="24" ry="8.5" fill="#f5fbff" ${O(2.4)}/>` +
      `<path d="M8 24l5.5 22.5c2 5.5 10 7.5 18.5 7.5s16.5-2 18.5-7.5L56 24c-6.5 5.5-41.5 5.5-48 0z" fill="url(#gSteel)" ${O(2.4)}/>` +
      `<ellipse cx="32" cy="24" rx="17.5" ry="5" fill="url(#gBlue)" ${O(1.8)}/>` +
      `<ellipse cx="32" cy="24" rx="9" ry="2.2" fill="none" stroke="#d4f7ff" stroke-width="1.4"/>` +
      `<path d="M17 35l3.5 11" ${RIM} stroke-width="3"/>` +
      `<path d="M47 13c1.6 3 2 4.5 0 6-2-1.5-1.6-3 0-6z" fill="#9eeeff" ${O(1)}/>` +
    `</g>`,

  e_bike: () =>
    `<g>` +
      `<path d="M6 27h8M4 33h7" stroke="#9effdb" stroke-width="2.2" stroke-linecap="round"/>` +
      `<circle cx="16.5" cy="45" r="9" fill="#232c3d" ${O(2.4)}/><circle cx="16.5" cy="45" r="4.2" fill="url(#gSteel)"/>` +
      `<circle cx="47.5" cy="45" r="9" fill="#232c3d" ${O(2.4)}/><circle cx="47.5" cy="45" r="4.2" fill="url(#gSteel)"/>` +
      `<path d="M16.5 45l10.5-17h12.5l8 17H26z" fill="url(#gBlue)" ${O(2.3)}/>` +
      `<path d="M39.5 28l4-12.5h7.5" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<rect x="21" y="22.5" width="13" height="5.5" rx="2.5" fill="url(#gDarkSteel)" ${O(1.9)}/>` +
      `<circle cx="48.5" cy="23.5" r="4" fill="url(#gYellow)" ${O(1.7)}/>` +
      `<path d="M53 23.5l5-2M53 25l5 1" stroke="#fff7bf" stroke-width="1.8" stroke-linecap="round"/>` +
    `</g>`,

  big_pot: () =>
    `<g>` +
      `<path d="M9 29h46c0 15.5-8.5 24-23 24S9 44.5 9 29z" fill="url(#gDarkSteel)" ${O(2.4)}/>` +
      `<path d="M15 38c3 7 10 11 17 11" ${RIM} stroke-width="2.2"/>` +
      `<ellipse cx="32" cy="29" rx="23" ry="7.5" fill="url(#gGreen)" ${O(2.3)}/>` +
      `<circle cx="23" cy="28.5" r="3.8" fill="url(#gOrange)" ${O(1.1)}/><circle cx="39" cy="29.5" r="3.8" fill="url(#gYellow)" ${O(1.1)}/><circle cx="31" cy="26" r="3.2" fill="url(#gCream)" ${O(1)}/>` +
      `<path d="M21 18c0-4 3-6 2-9.5M33 16c0-4 3-6 2-9.5M44 18.5c0-3.5 2.5-5.5 1.5-8.5" fill="none" stroke="#dcfff2" stroke-width="2.5" stroke-linecap="round"/>` +
      `<path d="M6 30h4M54 30h4" stroke="url(#gSteel)" stroke-width="4" stroke-linecap="round"/>` +
    `</g>`,

  huoxiang: () =>
    `<g>` +
      `<rect x="26" y="9" width="12" height="8" rx="2" fill="url(#gGreen)" ${O(2.2)}/>` +
      `<rect x="20" y="17" width="24" height="37" rx="5.5" fill="url(#gBrown)" ${O(2.4)}/>` +
      `<rect x="20" y="26" width="24" height="18" fill="url(#gCream)" ${O(2)}/>` +
      `<path d="M27 35h10M32 30v10" stroke="#1eb870" stroke-width="3.4" stroke-linecap="round"/>` +
      `<rect x="23" y="20" width="3.2" height="30" rx="1.6" ${HI}/>` +
    `</g>`,

  fire_hydrant: () =>
    `<g>` +
      `<rect x="21" y="19" width="22" height="33" rx="4" fill="url(#gRed)" ${O(2.4)}/>` +
      `<path d="M18 20c0-9 28-9 28 0z" fill="#ff7361" ${O(2.3)}/>` +
      `<rect x="29" y="8" width="6" height="5" rx="1.5" fill="url(#gGold)" ${O(1.7)}/>` +
      `<rect x="12" y="27" width="9.5" height="8.5" rx="2" fill="url(#gGold)" ${O(2)}/>` +
      `<rect x="42.5" y="27" width="9.5" height="8.5" rx="2" fill="url(#gGold)" ${O(2)}/>` +
      `<rect x="15" y="49" width="34" height="6.5" rx="2.5" fill="#b82323" ${O(2.2)}/>` +
      `<circle cx="32" cy="31.5" r="5" fill="url(#gYellow)" ${O(1.8)}/>` +
      `<rect x="24" y="22" width="3" height="24" rx="1.5" ${HI}/>` +
    `</g>`,

  ginger_tea: () =>
    `<g>` +
      `<path d="M43 26.5c7.5 0 9 4.5 9 10s-1.5 10-9 10" fill="none" stroke="${INK}" stroke-width="7.2" stroke-linecap="round"/>` +
      `<path d="M43 26.5c7.5 0 9 4.5 9 10s-1.5 10-9 10" fill="none" stroke="url(#gGold)" stroke-width="3.6" stroke-linecap="round"/>` +
      `<rect x="13" y="22" width="31" height="30" rx="6.5" fill="url(#gGold)" ${O(2.4)}/>` +
      `<ellipse cx="28.5" cy="23" rx="13.5" ry="4.5" fill="url(#gBrown)" ${O(2)}/>` +
      `<ellipse cx="25" cy="23" rx="3.2" ry="1.3" fill="#ffe18a"/>` +
      `<path d="M22 16c-1.2-3.5 2-5.5 1-8.5M31 15c-1.2-3.5 2-5.5 1-8.5" fill="none" stroke="#fff7d6" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M23 34c3.5-2.5 7.5-2.5 11 0 0 4.5-2 7.5-5.5 9-3.5-1.5-5.5-4.5-5.5-9z" fill="url(#gRed)" ${O(1.5)}/>` +
      `<rect x="16" y="26" width="3.2" height="22" rx="1.6" ${HI}/>` +
    `</g>`,

  big_whistle: () =>
    `<g>` +
      `<circle cx="13" cy="20" r="4.5" fill="none" stroke="${INK}" stroke-width="4.8"/>` +
      `<circle cx="13" cy="20" r="4.5" fill="none" stroke="url(#gSteel)" stroke-width="2.2"/>` +
      `<path d="M11 24h27l15 4v8.5l-15 4c-2 8.5-10.5 13.5-19 11.5-8.5-2-12.5-10.5-10.5-19 1-4 1-7 2.5-9z" fill="url(#gGold)" ${O(2.4)}/>` +
      `<circle cx="23.5" cy="39" r="8" fill="url(#gOrange)" ${O(2.1)}/>` +
      `<circle cx="23.5" cy="39" r="3.4" fill="#fff7cc" ${O(1.1)}/>` +
      `<path d="M16 27h19" ${RIM} stroke-width="2.2"/>` +
      `<path d="M53 23l6.5-4.5M55 32h6.5M53 41l6.5 4.5" stroke="#8ff7cf" stroke-width="2.6" stroke-linecap="round"/>` +
    `</g>`,

  // ═══════════════════ 消耗品 (5) ═══════════════════
  trenbolone: () =>
    `<g transform="rotate(-40 32 32)">` +
      `<path d="M32 5v11" stroke="url(#gSteel)" stroke-width="2.8" stroke-linecap="round"/>` +
      `<circle cx="32" cy="4.5" r="2.2" fill="url(#gRed)" ${O(1)}/>` +
      `<rect x="26.5" y="16" width="11" height="29" rx="2.5" fill="url(#gGlass)" ${O(2.3)}/>` +
      `<rect x="28" y="24" width="8" height="19" rx="1" fill="url(#gRed)"/>` +
      `<circle cx="31" cy="32" r="1.4" fill="#ffb8b8"/><circle cx="33.5" cy="37" r="1.1" fill="#ffb8b8"/>` +
      `<path d="M23 45h18M32 45v11M26.5 56h11" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>` +
      `<path d="M27.5 21h4.5M27.5 26h4.5M27.5 31h4.5M27.5 36h4.5" stroke="#28354a" stroke-width="1.5"/>` +
    `</g>`,

  stanozolol: () =>
    `<g transform="rotate(-40 32 32)">` +
      `<path d="M32 5v11" stroke="url(#gSteel)" stroke-width="2.8" stroke-linecap="round"/>` +
      `<circle cx="32" cy="4.5" r="2.2" fill="url(#gYellow)" ${O(1)}/>` +
      `<rect x="26.5" y="16" width="11" height="29" rx="2.5" fill="url(#gGlass)" ${O(2.3)}/>` +
      `<rect x="28" y="23" width="8" height="20" rx="1" fill="url(#gGold)"/>` +
      `<circle cx="31" cy="31" r="1.4" fill="#ffffff"/><circle cx="33.5" cy="37" r="1.1" fill="#ffffff"/>` +
      `<path d="M23 45h18M32 45v11M26.5 56h11" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>` +
      `<path d="M27.5 21h4.5M27.5 26h4.5M27.5 31h4.5M27.5 36h4.5" stroke="#28354a" stroke-width="1.5"/>` +
    `</g>`,

  cigarette: () =>
    `<g>` +
      `<path d="M33 6c2-2 5-1 6-3" fill="none" stroke="#d9eeff" stroke-width="2" stroke-linecap="round"/>` +
      `<rect x="21" y="9" width="5.5" height="11" rx="1.5" fill="url(#gGold)" ${O(1.8)}/>` +
      `<rect x="28.5" y="7" width="5.5" height="13" rx="1.5" fill="url(#gGold)" ${O(1.8)}/>` +
      `<rect x="36" y="10" width="5.5" height="10" rx="1.5" fill="url(#gGold)" ${O(1.8)}/>` +
      `<rect x="16" y="18" width="32" height="36" rx="4.5" fill="url(#gCream)" ${O(2.4)}/>` +
      `<rect x="16" y="18" width="32" height="13.5" rx="3.5" fill="url(#gRed)" ${O(2.2)}/>` +
      `<path d="M32 37l-6.5 8h13z" fill="url(#gGold)" ${O(1.6)}/>` +
      `<rect x="19" y="20" width="3" height="31" rx="1.5" ${HI}/>` +
    `</g>`,

  betel_nut: () =>
    `<g>` +
      `<ellipse cx="25" cy="36" rx="13.5" ry="17.5" transform="rotate(-18 25 36)" fill="url(#gBrown)" ${O(2.4)}/>` +
      `<ellipse cx="39" cy="32" rx="12.5" ry="16.5" transform="rotate(20 39 32)" fill="url(#gRed)" ${O(2.4)}/>` +
      `<ellipse cx="24.5" cy="36" rx="6" ry="10.5" transform="rotate(-18 24.5 36)" fill="url(#gCream)" ${O(1.6)}/>` +
      `<path d="M22 31c3 2 2 6 5 9" stroke="#8a3d24" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
      `<path d="M35 21c4.5 4.5 6.5 13 4.5 20.5" ${RIM} stroke-width="2.4"/>` +
      `<path d="M44 17c4-3 8-2 9 2-3 2-7 1-9-2z" fill="url(#gGreen)" ${O(1.4)}/>` +
    `</g>`,

  fermented_juice: () =>
    `<g>` +
      `<rect x="23" y="8" width="18" height="5.5" rx="2" fill="url(#gGreen)" ${O(2.1)}/>` +
      `<path d="M24.5 13.5h15v5.5l8 11v20c0 4-3 6-7 6h-17c-4 0-7-2-7-6V30l8-11z" fill="url(#gOrange)" ${O(2.4)}/>` +
      `<path d="M18 32c5 2.5 9-2 14 0s9-2 14 0" fill="none" stroke="#fff7cc" stroke-width="2.4" stroke-linecap="round"/>` +
      `<circle cx="26" cy="41" r="3.2" fill="#fff7cc" ${O(0.9)}/><circle cx="37" cy="36" r="2.6" fill="#fff7cc" ${O(0.9)}/><circle cx="33" cy="47" r="2.2" fill="#fff7cc"/>` +
      `<rect x="20" y="29" width="3.5" height="20" rx="1.6" ${HI}/>` +
    `</g>`,

  // ── 新增轮鞋系（4） ──
  roller_shoes: () =>
    `<g>` +
      `<path d="M16 14h15v15l17 6c4 1.5 5.5 4.5 5.5 8v3H14V17c0-2 1-3 2-3z" fill="url(#gBlue)" ${O(2.4)}/>` +
      `<path d="M14 40h39.5v5H14z" fill="url(#gCream)" ${O(2)}/>` +
      `<circle cx="20" cy="51" r="5" fill="url(#gYellow)" ${O(2)}/><circle cx="20" cy="51" r="1.8" fill="${INK}"/>` +
      `<circle cx="33.5" cy="51" r="5" fill="url(#gYellow)" ${O(2)}/><circle cx="33.5" cy="51" r="1.8" fill="${INK}"/>` +
      `<circle cx="47" cy="51" r="5" fill="url(#gYellow)" ${O(2)}/><circle cx="47" cy="51" r="1.8" fill="${INK}"/>` +
      `<path d="M22 22h7M22 27h9" ${RIM} stroke-width="2.2"/>` +
    `</g>`,

  spring_shoes: () =>
    `<g>` +
      `<path d="M17 10h15v13l16 5c3.5 1.2 5 3.5 5 6.5v3H15V13c0-2 1-3 2-3z" fill="url(#gGreen)" ${O(2.3)}/>` +
      `<path d="M15 33h38v4.5H15z" fill="url(#gYellow)" ${O(1.9)}/>` +
      `<path d="M18 39l27 4.5-26 4.5 27 4.5-24 3.5" fill="none" stroke="${INK}" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M18 39l27 4.5-26 4.5 27 4.5-24 3.5" fill="none" stroke="url(#gSteel)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M46 11l5-5M52 17l6-2" stroke="#b5ffc4" stroke-width="2.4" stroke-linecap="round"/>` +
    `</g>`,

  skate_shoes: () =>
    `<g>` +
      `<path d="M16 11h14v15l18 6c3.5 1.3 5 3.8 5 7v4H14V14c0-2 1-3 2-3z" fill="url(#gGlass)" ${O(2.4)}/>` +
      `<path d="M20 43v7M44 43v7" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M10 51h41c4 0 6.5-2.5 7-6" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>` +
      `<path d="M10 51h41c4 0 6.5-2.5 7-6" fill="none" stroke="url(#gSteel)" stroke-width="2.8" stroke-linecap="round"/>` +
      `<path d="M6 26h8M4 33h10" stroke="#a8ecff" stroke-width="2.4" stroke-linecap="round"/>` +
    `</g>`,

  cleat_shoes: () =>
    `<g>` +
      `<path d="M16 13h15v15l17 6c4 1.5 5.5 4.2 5.5 7.5v3.5H14V16c0-2 1-3 2-3z" fill="url(#gBrown)" ${O(2.4)}/>` +
      `<path d="M14 40h39.5v5H14z" fill="url(#gDarkSteel)" ${O(2)}/>` +
      `<path d="M17 45l3 10 3-10M29 45l3 11 3-11M41 45l3 10 3-10" fill="url(#gSteel)" ${O(1.9)}/>` +
      `<path d="M21 22h8M21 27h10" stroke="#ffd982" stroke-width="2.2" stroke-linecap="round"/>` +
    `</g>`,

  // ── 辅助初始装：乞讨碗 ──
  begging_bowl: () =>
    `<g>` +
      `<path d="M10 28c0 16 9 25 22 25s22-9 22-25z" fill="url(#gBrown)" ${O(2.5)}/>` +
      `<ellipse cx="32" cy="28" rx="22" ry="7.5" fill="url(#gWood)" ${O(2.3)}/>` +
      `<path d="M22 36l4 7M38 35l-3 6" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>` +
      `<circle cx="27" cy="24" r="5.5" fill="url(#gGold)" ${O(1.7)}/><rect x="25.5" y="22.5" width="3" height="3" fill="${INK}"/>` +
      `<circle cx="38" cy="21" r="5.5" fill="url(#gGold)" ${O(1.7)}/><rect x="36.5" y="19.5" width="3" height="3" fill="${INK}"/>` +
      `<circle cx="32" cy="14" r="4.8" fill="url(#gYellow)" ${O(1.5)}/>` +
    `</g>`,

  // ── 新增消耗品（8） ──
  spicy_strips: () =>
    `<g>` +
      `<rect x="14" y="10" width="36" height="44" rx="4" fill="url(#gRed)" ${O(2.4)}/>` +
      `<path d="M14 14l4-4 4 4 4-4 4 4 4-4 4 4 4-4 4 4 4-4" fill="none" stroke="${INK}" stroke-width="2"/>` +
      `<rect x="20" y="21" width="24" height="22" rx="3" fill="url(#gYellow)" ${O(1.8)}/>` +
      `<path d="M24 27h16M24 32h16M24 37h12" stroke="#cc2b2b" stroke-width="3" stroke-linecap="round"/>` +
      `<rect x="17" y="16" width="3" height="31" rx="1.5" ${HI}/>` +
    `</g>`,

  potato_chips: () =>
    `<g>` +
      `<path d="M15 11h34l4 42H11z" fill="url(#gYellow)" ${O(2.4)}/>` +
      `<rect x="14" y="10" width="36" height="6" rx="2" fill="url(#gRed)" ${O(2)}/>` +
      `<ellipse cx="32" cy="34" rx="12" ry="9" fill="url(#gOrange)" ${O(2)}/>` +
      `<ellipse cx="32" cy="33" rx="8" ry="5" fill="#fff3b0"/>` +
      `<path d="M17 20l-2 26" ${RIM} stroke-width="2.4"/>` +
    `</g>`,

  milk_tea: () =>
    `<g>` +
      `<path d="M36 7l3 14" stroke="url(#gRed)" stroke-width="4.5" stroke-linecap="round"/>` +
      `<path d="M36 7l3 14" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
      `<path d="M16 20h32l-4 34c-.5 2.5-2.5 4-5 4H25c-2.5 0-4.5-1.5-5-4z" fill="url(#gWood)" ${O(2.4)}/>` +
      `<ellipse cx="32" cy="20" rx="17" ry="4.5" fill="url(#gCream)" ${O(2.1)}/>` +
      `<circle cx="25" cy="48" r="2.8" fill="#2a1610"/><circle cx="32" cy="50" r="2.8" fill="#2a1610"/><circle cx="39" cy="47" r="2.8" fill="#2a1610"/>` +
      `<circle cx="29" cy="43" r="2.4" fill="#2a1610"/><circle cx="36" cy="42" r="2.4" fill="#2a1610"/>` +
      `<path d="M21 26l2 22" ${RIM} stroke-width="2.4"/>` +
    `</g>`,

  redbean_milktea: () =>
    `<g>` +
      `<path d="M37 6l2.5 14" stroke="url(#gRed)" stroke-width="4.6" stroke-linecap="round"/>` +
      `<path d="M37 6l2.5 14" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
      `<path d="M16 20h32l-4 34c-.5 2.5-2.5 4-5 4H25c-2.5 0-4.5-1.5-5-4z" fill="#e8b8b2" ${O(2.4)}/>` +
      `<path d="M19 36h26l-1.8 18c-.5 2.5-2.5 4-5 4H25.8c-2.5 0-4.5-1.5-5-4z" fill="#b83a48" opacity="0.88"/>` +
      `<ellipse cx="32" cy="20" rx="17" ry="4.5" fill="url(#gCream)" ${O(2.1)}/>` +
      `<ellipse cx="25" cy="48" rx="3.4" ry="2.4" fill="#6b1520"/><ellipse cx="32" cy="51" rx="3.6" ry="2.5" fill="#7d1b28"/><ellipse cx="39" cy="47" rx="3.4" ry="2.4" fill="#6b1520"/>` +
      `<ellipse cx="29" cy="42" rx="3.1" ry="2.2" fill="#8e2030"/><ellipse cx="36" cy="41" rx="3.1" ry="2.2" fill="#7d1b28"/>` +
      `<path d="M21 26l2 22" ${RIM} stroke-width="2.4"/>` +
    `</g>`,

  cola_bottle: () =>
    `<g>` +
      `<rect x="26" y="7" width="12" height="5" rx="2" fill="url(#gRed)" ${O(2)}/>` +
      `<path d="M27 12h10l1 7 8 10v21c0 3.5-2.5 6-6 6H24c-3.5 0-6-2.5-6-6V29l8-10z" fill="url(#gBrown)" ${O(2.4)}/>` +
      `<rect x="18" y="31" width="28" height="13" fill="url(#gRed)" ${O(1.9)}/>` +
      `<path d="M20 37.5c4-3 8 3 12 0s8 3 12 0" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>` +
      `<rect x="21" y="25" width="3" height="23" rx="1.5" ${HI}/>` +
    `</g>`,

  big_cigar: () =>
    `<g transform="rotate(-35 32 32)">` +
      `<path d="M51 27c4-3 6-2 7-6M53 33c5-1 7 2 8-2" fill="none" stroke="#e6f2ff" stroke-width="2.2" stroke-linecap="round"/>` +
      `<rect x="10" y="24" width="38" height="16" rx="7" fill="url(#gBrown)" ${O(2.4)}/>` +
      `<rect x="24" y="24" width="9" height="16" fill="url(#gGold)" ${O(1.8)}/>` +
      `<ellipse cx="47" cy="32" rx="4" ry="7.5" fill="url(#gOrange)" ${O(1.9)}/>` +
      `<ellipse cx="48" cy="32" rx="2" ry="4.5" fill="#fff2a8"/>` +
      `<path d="M14 28h28" ${RIM} stroke-width="2"/>` +
    `</g>`,

  vodka: () =>
    `<g>` +
      `<rect x="26" y="6" width="12" height="6" rx="1.8" fill="url(#gBlue)" ${O(2)}/>` +
      `<path d="M27 12h10v8l9 8v24c0 3-2.5 5-5.5 5h-17c-3 0-5.5-2-5.5-5V28l9-8z" fill="url(#gGlass)" ${O(2.4)}/>` +
      `<rect x="20" y="32" width="24" height="14" rx="2" fill="url(#gCream)" ${O(1.8)}/>` +
      `<path d="M24 37h16M26 42h12" stroke="#1e5fc4" stroke-width="2.4" stroke-linecap="round"/>` +
      `<rect x="21" y="26" width="3.2" height="24" rx="1.5" ${HI}/>` +
    `</g>`,

  white_liquor_jar: () =>
    `<g>` +
      `<path d="M22 10h20l4 7H18z" fill="url(#gRed)" ${O(2.2)}/>` +
      `<path d="M22 17h20c9 5 11 16 8 28-2 7-7 11-18 11s-16-4-18-11c-3-12-1-23 8-28z" fill="url(#gBrown)" ${O(2.5)}/>` +
      `<path d="M20 22h24" stroke="url(#gGold)" stroke-width="3.2" stroke-linecap="round"/>` +
      `<path d="M32 27l10 10-10 10-10-10z" fill="url(#gRed)" ${O(1.8)}/>` +
      `<path d="M29 37h6M32 34v6" stroke="#fff2a8" stroke-width="2.2" stroke-linecap="round"/>` +
    `</g>`,

  floral_water: () =>
    `<g>` +
      `<rect x="27" y="7" width="10" height="6" rx="2" fill="url(#gGold)" ${O(2)}/>` +
      `<path d="M27 13h10v6l9 8v23c0 3.5-2.5 6-6 6H24c-3.5 0-6-2.5-6-6V27l9-8z" fill="url(#gGreen)" ${O(2.4)}/>` +
      `<rect x="21" y="31" width="22" height="16" rx="3" fill="url(#gCream)" ${O(1.8)}/>` +
      `<circle cx="32" cy="39" r="5" fill="url(#gGreen)" ${O(1.4)}/>` +
      `<circle cx="32" cy="39" r="2" fill="#fff2a8"/>` +
      `<path d="M44 10l6-3M46 15l7 0M44 20l6 3" stroke="#b5ffc4" stroke-width="2.2" stroke-linecap="round"/>` +
    `</g>`,

  // 迷幻菇：歪头的紫伞盖 + 盖上的青绿斑点 + 一圈往外飘的孢子，
  // 斑点用青绿是为了让「致幻」这一层在商店里一眼看得出来
  psychedelic_mushroom: () =>
    `<g transform="rotate(-8 32 34)">` +
      `<path d="M25 34c0-2 2-4 5-4h6c3 0 5 2 5 4v12c0 4-3 7-8 7s-8-3-8-7z" fill="url(#gCream)" ${O(2.3)}/>` +
      `<path d="M27 38h10M27 44h8" stroke="#b9a6d6" stroke-width="2" stroke-linecap="round" opacity=".8"/>` +
      `<path d="M13 33c0-11 8-19 19-19s19 8 19 19c0 2.6-1.6 4-4 4H17c-2.4 0-4-1.4-4-4z" fill="url(#gPurple)" ${O(2.6)}/>` +
      `<ellipse cx="24" cy="25" rx="4.2" ry="3.2" fill="#7ef0d8" ${O(1.5)}/>` +
      `<ellipse cx="38" cy="23" rx="3.2" ry="2.6" fill="#7ef0d8" ${O(1.4)}/>` +
      `<ellipse cx="32" cy="31" rx="3.6" ry="2.6" fill="#7ef0d8" ${O(1.4)}/>` +
      `<circle cx="18" cy="30" r="2.2" fill="#7ef0d8"/>` +
      `<path d="M17 17c3-4 8-6 12-6" ${RIM} stroke-width="2.6"/>` +
      `<path d="M47 12a5 5 0 0 1 5 5 4 4 0 0 1-4 4" stroke="#d9a8ff" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
      `<circle cx="47" cy="9" r="1.6" fill="#d9a8ff"/><circle cx="52" cy="17" r="1.3" fill="#8ef0dc"/>` +
    `</g>`,

  // 涅槃金针菇：小粪堆上长出一簇高挑发光的金白金针菇 + 视野星芒
  enoki_ward: () =>
    `<g>` +
      `<ellipse cx="32" cy="52" rx="18" ry="6.5" fill="url(#gBrown)" ${O(2.2)}/>` +
      `<path d="M21 50c2-5 6-7 11-7s9 2 11 7z" fill="url(#gBrown)" ${O(2)}/>` +
      `<path d="M24 47c-1-9-2-18-3-24M32 47V16M40 47c1-9 2-17 3-22" fill="none" stroke="#fff6d4" stroke-width="4.4" stroke-linecap="round"/>` +
      `<path d="M24 47c-1-9-2-18-3-24M32 47V16M40 47c1-9 2-17 3-22" fill="none" stroke="#18120e" stroke-width="6.6" stroke-linecap="round" opacity=".32"/>` +
      `<path d="M24 47c-1-9-2-18-3-24M32 47V16M40 47c1-9 2-17 3-22" fill="none" stroke="url(#gCream)" stroke-width="3.6" stroke-linecap="round"/>` +
      `<ellipse cx="20.5" cy="21" rx="6.2" ry="4.5" fill="url(#gGold)" ${O(2.1)}/>` +
      `<ellipse cx="32" cy="14" rx="7.8" ry="5.4" fill="url(#gGold)" ${O(2.2)}/>` +
      `<ellipse cx="43.5" cy="23" rx="5.8" ry="4.2" fill="url(#gGold)" ${O(2.1)}/>` +
      `<circle cx="32" cy="13.5" r="2.1" fill="#ffffff" opacity=".88"/>` +
      `<path d="M51 11v6M48 14h6M12 14v5M9.5 16.5h5" stroke="#ffe98a" stroke-width="2" stroke-linecap="round"/>` +
    `</g>`,

  // 闪光蛋：白金蛋体 + 刺眼裂纹 + 四周迸射强光芒线
  flash_egg: () =>
    `<g>` +
      `<path d="M32 5v7M32 52v7M5 32h7M52 32h7M12 12l5 5M47 47l5 5M52 12l-5 5M17 47l-5 5" stroke="#fff6b8" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M32 12c10 0 16 11 16 22 0 10.5-6.8 18-16 18s-16-7.5-16-18c0-11 6-22 16-22z" fill="url(#gCream)" ${O(2.5)}/>` +
      `<ellipse cx="27" cy="25" rx="4.2" ry="7.2" transform="rotate(-16 27 25)" fill="#ffffff" opacity=".85"/>` +
      `<path d="M22 33l6-3 4 4 6-5 4 3" fill="none" stroke="#ffbe2e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="32" cy="32" r="5" fill="#ffffff" opacity=".78"/>` +
    `</g>`,

  // 拼好饭：黄白分隔外卖餐盒 + 米饭青菜煎蛋 + 飘散热气
  pinhaofan: () =>
    `<g>` +
      `<path d="M22 14c-1.5-2.5 1-5 0-7M32 12c-1.5-2.5 1-5 0-7M42 14c-1.5-2.5 1-5 0-7" stroke="#ffe5a3" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
      `<rect x="11" y="18" width="42" height="32" rx="7" fill="url(#gOrange)" ${O(2.4)}/>` +
      `<rect x="15" y="22" width="34" height="24" rx="5" fill="url(#gCream)" ${O(1.8)}/>` +
      `<line x1="33" y1="22" x2="33" y2="46" stroke="#d8963e" stroke-width="2"/>` +
      `<line x1="15" y1="34" x2="33" y2="34" stroke="#d8963e" stroke-width="2"/>` +
      `<circle cx="41" cy="34" r="6" fill="#ffffff" ${O(1.4)}/>` +
      `<circle cx="41" cy="34" r="3" fill="url(#gGold)"/>` +
      `<circle cx="24" cy="28" r="4" fill="url(#gGreen)" ${O(1.2)}/>` +
      `<path d="M19 40h10" stroke="#e25a2b" stroke-width="4" stroke-linecap="round"/>` +
    `</g>`,
};

// 兜底图形
function drawFallback(color) {
  return (
    `<rect x="14" y="14" width="36" height="36" rx="8" fill="${color || 'url(#gGold)'}" ${O(2.4)}/>` +
    `<path d="M32 21l3.5 7.5 8 1-6 5.5 1.6 8-7.1-4-7.1 4 1.6-8-6-5.5 8-1z" fill="#fff7cf" ${O(1.8)}/>`
  );
}

export function renderItemArt(id) {
  if (CACHE.has(id)) return CACHE.get(id);
  const item = ln[id];
  const fn = DRAW[id];
  const html = frame(item, fn ? fn(item?.color) : drawFallback(item?.color));
  CACHE.set(id, html);
  return html;
}
