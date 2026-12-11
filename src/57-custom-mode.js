// 57-custom-mode.js — 自定义模式大厅 & 模拟排位 BP 选将界面
import { Se, kr, z0 } from './02-data.js';
import { getActiveMapId, listMaps, setActiveMapId } from './21-core-4.js';
import { Jn, T0, Zn, _e, po, ro, z } from './32-ui.js';
import { IB, ln } from './33-data-2.js';
import { Ar, Ml, Po, S3, Tf, Vt, Zh, k3 } from './34-ui-2.js';
import { assignSmartLanes, heroLaneScore } from './41-ai.js';

const AI_DIFFS = [
  { id: "novice", label: "新手" },
  { id: "easy", label: "简单" },
  { id: "normal", label: "普通" },
  { id: "hard", label: "困难" },
];

const GOLD_PRESETS = [
  { val: 500, label: "默认" },
  { val: 2500, label: "2.5k" },
  { val: 6000, label: "6k" },
  { val: 99999, label: "满经济" },
];

const ROLE_FILTERS = [
  { id: "all", label: "全部" },
  { id: "tank", label: "坦克" },
  { id: "fighter", label: "战士" },
  { id: "mage", label: "法师" },
  { id: "marksman", label: "射手" },
  { id: "assassin", label: "刺客" },
  { id: "support", label: "辅助" },
];

const ITEM_CATS = [
  { id: "all", label: "全部" },
  { id: "attack", label: "攻击" },
  { id: "magic", label: "法术" },
  { id: "defense", label: "防御" },
  { id: "support", label: "辅助" },
  { id: "boots", label: "鞋子" },
  { id: "consumable", label: "消耗品" },
];

const DEFAULT_BLUE_HEROES = ["chijin", "yeque", "xingli", "fengling", "xuesong"];
const DEFAULT_RED_HEROES = ["dungbeetle", "skeleton", "doll", "scallion", "panyue"];

function makeSlot(heroId, opts = {}) {
  return {
    heroId: heroId && heroId in Se ? heroId : kr[0],
    skin: opts.skin ?? null,
    isPlayer: !!opts.isPlayer,
    difficulty: opts.difficulty || "normal",
    startGold: Number.isFinite(opts.startGold) ? opts.startGold : 500,
    bannedItems: Array.isArray(opts.bannedItems) ? opts.bannedItems.slice() : [],
  };
}

function createDefaultCustomConfig() {
  return {
    globalDiff: "normal",
    bpEnabled: !1,
    blueSlots: DEFAULT_BLUE_HEROES.map((h, i) => makeSlot(h, { isPlayer: i === 0, difficulty: "normal" })),
    redSlots: DEFAULT_RED_HEROES.map((h) => makeSlot(h, { isPlayer: !1, difficulty: "normal" })),
  };
}

function cloneCustomConfig(cfg) {
  const base = cfg || createDefaultCustomConfig();
  return {
    globalDiff: base.globalDiff || "normal",
    bpEnabled: !!base.bpEnabled,
    blueSlots: (base.blueSlots || []).slice(0, 5).map((s) => makeSlot(s.heroId, s)),
    redSlots: (base.redSlots || []).slice(0, 5).map((s) => makeSlot(s.heroId, s)),
  };
}

const CUSTOM_CSS = Jn(`
.sf-cm, .sf-bp {
  display: flex; flex-direction: column; width: 100%; height: 100%; min-height: 0;
  padding: max(12u, var(--sf-safe-t)) max(20u, var(--sf-safe-r)) max(12u, var(--sf-safe-b)) max(20u, var(--sf-safe-l));
  gap: 10u; box-sizing: border-box; color: #161d36;
}
.sf-cm__head, .sf-bp__head {
  flex: none; display: flex; align-items: center; gap: 12u; min-height: 46u;
  padding: 6u 14u; border-radius: 12u;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(244, 246, 253, 0.94));
  box-shadow: inset 0 1px 0 #ffffff, 0 0 0 1px rgba(30, 44, 96, 0.14), 0 4u 14u rgba(28, 36, 78, 0.1);
}
.sf-cm__title, .sf-bp__title {
  margin: 0; font-size: var(--sf-fs-xl); font-weight: 900; letter-spacing: 0.14em; white-space: nowrap;
}
.sf-cm__sub { font-size: var(--sf-fs-sm); font-weight: 700; color: #3b4a74; white-space: nowrap; }
.sf-cm__presets { margin-left: auto; display: flex; align-items: center; gap: 6u; flex-wrap: wrap; justify-content: flex-end; }
.sf-cm__chip {
  height: 30u; padding: 0 12u; border-radius: 8u; border: 1px solid rgba(30, 44, 96, 0.2);
  background: linear-gradient(180deg, #ffffff, #eef2fb); color: #1e2a4d; font: inherit; font-size: var(--sf-fs-xs);
  font-weight: 800; cursor: pointer; white-space: nowrap;
  box-shadow: inset 0 1px 0 #ffffff, 0 2u 0 #cbd5ec;
  transition: background 0.12s, color 0.12s, border-color 0.12s, transform 0.08s;
}
.sf-cm__chip:hover { color: #5b21b6; border-color: rgba(109, 40, 217, 0.45); background: linear-gradient(180deg, #ffffff, #efeaff); }
.sf-cm__chip:active { transform: translateY(1u); }
.sf-cm__chip.is-on {
  color: #ffffff; background: linear-gradient(180deg, #8b5cf6, #6d28d9);
  border-color: #5b21b6; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 2u 0 #4c1d95;
}

.sf-cm__bar {
  flex: none; display: flex; align-items: center; gap: 14u; flex-wrap: wrap;
  padding: 9u 14u; border-radius: 12u;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(242, 245, 253, 0.95));
  box-shadow: inset 0 1px 0 #ffffff, 0 0 0 1px rgba(30, 44, 96, 0.14), 0 4u 14u rgba(28, 36, 78, 0.08);
}
.sf-cm__ctrl { display: inline-flex; align-items: center; gap: 7u; }
.sf-cm__ctrl-lbl { font-size: var(--sf-fs-xs); font-weight: 800; color: #3b4a74; letter-spacing: 0.06em; white-space: nowrap; }
.sf-cm__seg {
  display: inline-flex; padding: 2u; gap: 2u; border-radius: 9u;
  background: #e6ebf8; box-shadow: inset 0 1u 3u rgba(28, 36, 78, 0.12), inset 0 0 0 1px rgba(30, 44, 96, 0.12);
}
.sf-cm__seg-btn {
  height: 28u; padding: 0 12u; border: 0; border-radius: 7u; background: transparent; color: #334169;
  font: inherit; font-size: var(--sf-fs-xs); font-weight: 800; cursor: pointer; white-space: nowrap;
  transition: background 0.12s, color 0.12s, box-shadow 0.12s;
}
.sf-cm__seg-btn:hover { color: #161d36; background: rgba(255, 255, 255, 0.72); }
.sf-cm__seg-btn.is-on {
  color: #ffffff; background: linear-gradient(180deg, #8b5cf6, #6d28d9);
  box-shadow: 0 2u 6u rgba(109, 40, 217, 0.35);
}
.sf-cm__seg-btn.is-blue.is-on {
  color: #ffffff; background: linear-gradient(180deg, #3b82f6, #1d4ed8);
  box-shadow: 0 2u 6u rgba(37, 99, 235, 0.35);
}
.sf-cm__seg-btn.is-red.is-on {
  color: #ffffff; background: linear-gradient(180deg, #ef4444, #b91c1c);
  box-shadow: 0 2u 6u rgba(220, 38, 38, 0.35);
}
.sf-cm__seg-btn.is-eve.is-on {
  color: #ffffff; background: linear-gradient(180deg, #8b5cf6, #5b21b6);
  box-shadow: 0 2u 6u rgba(109, 40, 217, 0.38);
}

.sf-cm__bp-toggle {
  margin-left: auto; display: inline-flex; align-items: center; gap: 8u; height: 32u; padding: 0 13u;
  border-radius: 9u; border: 1.5px solid rgba(30, 44, 96, 0.2); background: #ffffff;
  color: #1e2a4d; font: inherit; font-size: var(--sf-fs-xs); font-weight: 800; cursor: pointer; white-space: nowrap;
  box-shadow: 0 2u 0 #cbd5ec;
}
.sf-cm__bp-toggle.is-on {
  border-color: #6d28d9; background: linear-gradient(180deg, #f5f0ff, #e9ddff); color: #4c1d95;
  box-shadow: 0 2u 0 #c4b5fd;
}
.sf-cm__bp-box {
  width: 17u; height: 17u; border-radius: 5u; display: grid; place-items: center;
  border: 1.5px solid rgba(30, 44, 96, 0.32); background: #f2f5fc; color: transparent;
}
.sf-cm__bp-toggle.is-on .sf-cm__bp-box { border-color: #6d28d9; background: linear-gradient(180deg, #8b5cf6, #6d28d9); color: #ffffff; }
.sf-cm__bp-box .sf-i { width: 12u; height: 12u; }

.sf-cm__teams {
  flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 14u;
}
.sf-cm__team {
  display: flex; flex-direction: column; min-height: 0; border-radius: 13u; overflow: hidden;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(244, 247, 254, 0.95));
  box-shadow: inset 0 1px 0 #ffffff, 0 6u 20u rgba(28, 36, 78, 0.12);
}
.sf-cm__team--blue { border: 1.5px solid rgba(37, 99, 235, 0.38); }
.sf-cm__team--red { border: 1.5px solid rgba(220, 38, 38, 0.36); }
.sf-cm__team-head {
  flex: none; display: flex; align-items: center; gap: 8u; padding: 9u 13u;
  border-bottom: 1px solid rgba(30, 44, 96, 0.12);
}
.sf-cm__team--blue .sf-cm__team-head { background: linear-gradient(90deg, rgba(37, 99, 235, 0.18), rgba(219, 234, 254, 0.38)); }
.sf-cm__team--red .sf-cm__team-head { background: linear-gradient(90deg, rgba(220, 38, 38, 0.17), rgba(254, 226, 226, 0.38)); }
.sf-cm__team-name { font-size: var(--sf-fs-md); font-weight: 900; letter-spacing: 0.1em; }
.sf-cm__team--blue .sf-cm__team-name { color: #1d4ed8; }
.sf-cm__team--red .sf-cm__team-name { color: #b91c1c; }
.sf-cm__team-cnt { font-size: var(--sf-fs-xs); color: #334169; font-weight: 800; }
.sf-cm__team-ops { margin-left: auto; display: inline-flex; gap: 6u; }

.sf-cm__slots { flex: 1; min-height: 0; overflow-y: auto; padding: 9u 10u; display: flex; flex-direction: column; gap: 7u; }
.sf-cm__empty {
  margin: auto; text-align: center; padding: 24u 14u; color: #52628c; font-size: var(--sf-fs-sm); font-weight: 700;
}
.sf-cm__slot {
  display: grid; grid-template-columns: 40u minmax(136u, 1fr) auto auto auto auto; align-items: center; gap: 7u;
  padding: 7u 10u; border-radius: 10u;
  background: #ffffff; border: 1px solid rgba(30, 44, 96, 0.14);
  box-shadow: 0 2u 6u rgba(28, 36, 78, 0.06);
}
.sf-cm__slot.is-player {
  background: linear-gradient(90deg, #ecfdf5, #ffffff 68%);
  border-color: rgba(5, 150, 105, 0.55);
  box-shadow: inset 3u 0 0 #059669, 0 2u 8u rgba(5, 150, 105, 0.14);
}
.sf-cm__floor { display: flex; flex-direction: column; align-items: center; gap: 2u; font-size: var(--sf-fs-xs); font-weight: 900; color: #334169; }
.sf-cm__ban-mark {
  font-size: max(9px, 9.5u); font-weight: 800; padding: 1u 5u; border-radius: 4u;
  color: #ffffff; background: linear-gradient(180deg, #ef4444, #b91c1c); line-height: 1.3; white-space: nowrap;
}
.sf-cm__hero-btn {
  display: flex; align-items: center; gap: 8u; min-width: 0; padding: 4u 7u; margin: 0; border: 1px solid rgba(30, 44, 96, 0.14); border-radius: 8u;
  background: #f5f7fd; color: #161d36; font: inherit; text-align: left; cursor: pointer;
  transition: border-color 0.12s, background 0.12s;
}
.sf-cm__hero-btn:hover { background: #ede9fe; border-color: rgba(109, 40, 217, 0.48); }
.sf-cm__hero-btn .sf-portrait { width: 36u; height: 36u; border-radius: 7u; flex: none; box-shadow: 0 0 0 1px rgba(30, 44, 96, 0.18); }
.sf-cm__hero-meta { min-width: 0; display: flex; flex-direction: column; gap: 1u; }
.sf-cm__hero-name { font-size: var(--sf-fs-sm); font-weight: 900; color: #161d36; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sf-cm__hero-sub { font-size: max(10.5px, 11u); font-weight: 700; color: #475884; display: inline-flex; align-items: center; gap: 4u; white-space: nowrap; }
.sf-cm__hero-sub .sf-i { width: 12u; height: 12u; color: #5b21b6; }
.sf-cm__hero-bp {
  display: flex; align-items: center; gap: 7u; padding: 6u 10u; border-radius: 8u;
  background: #f3eeff; border: 1px solid rgba(109, 40, 217, 0.34);
  color: #5b21b6; font-size: var(--sf-fs-xs); font-weight: 800; white-space: nowrap;
}

.sf-cm__role-tag {
  height: 28u; padding: 0 9u; border-radius: 6u; border: 1px solid rgba(30, 44, 96, 0.22);
  background: #eef2fb; color: #2d3859; font: inherit; font-size: max(10.5px, 11u);
  font-weight: 800; cursor: pointer; white-space: nowrap;
}
.sf-cm__role-tag:hover { border-color: #6d28d9; color: #5b21b6; }
.sf-cm__role-tag.is-me {
  color: #ffffff; background: linear-gradient(180deg, #10b981, #059669); border-color: #047857;
  box-shadow: 0 2u 5u rgba(5, 150, 105, 0.28);
}

.sf-cm__diff {
  height: 28u; padding: 0 7u; border-radius: 6u; border: 1px solid rgba(30, 44, 96, 0.22);
  background: #ffffff; color: #161d36; font: inherit; font-size: max(10.5px, 11u); font-weight: 800; cursor: pointer;
}
.sf-cm__gold {
  display: inline-flex; align-items: center; gap: 4u; padding: 0 5u; height: 28u; border-radius: 6u;
  background: #fffbeb; border: 1px solid rgba(217, 119, 6, 0.38);
}
.sf-cm__gold .sf-i { width: 13u; height: 13u; color: #d97706; flex: none; }
.sf-cm__gold-in {
  width: 54u; border: 0; background: transparent; color: #92400e; font: inherit;
  font-family: var(--sf-font-num); font-size: max(11px, 12u); font-weight: 900; outline: none; text-align: right;
}
.sf-cm__gold-max {
  height: 21u; padding: 0 6u; border: 1px solid rgba(217, 119, 6, 0.35); border-radius: 4u; background: #fef3c7;
  color: #92400e; font: inherit; font-size: max(9.5px, 10u); font-weight: 800; cursor: pointer; white-space: nowrap;
}
.sf-cm__gold-max:hover, .sf-cm__gold-max.is-max {
  background: linear-gradient(180deg, #f59e0b, #d97706); color: #ffffff; border-color: #b45309;
}

.sf-cm__ban-btn {
  height: 28u; padding: 0 9u; border-radius: 6u; border: 1px solid rgba(30, 44, 96, 0.22);
  background: #f5f7fd; color: #2d3859; font: inherit; font-size: max(10.5px, 11u);
  font-weight: 800; cursor: pointer; white-space: nowrap;
}
.sf-cm__ban-btn:hover { border-color: #6d28d9; color: #5b21b6; }
.sf-cm__ban-btn.has-bans { border-color: #dc2626; color: #b91c1c; background: #fee2e2; }
.sf-cm__del {
  width: 26u; height: 26u; border-radius: 6u; border: 1px solid rgba(30, 44, 96, 0.18); background: #f5f7fd;
  color: #4b5a82; font: inherit; font-size: 14u; font-weight: 900; cursor: pointer; display: grid; place-items: center;
}
.sf-cm__del:hover { color: #ffffff; border-color: #dc2626; background: #dc2626; }

.sf-cm__team-foot { flex: none; padding: 8u 10u; border-top: 1px solid rgba(30, 44, 96, 0.1); display: flex; justify-content: center; background: rgba(238, 241, 250, 0.65); }
.sf-cm__add {
  width: 100%; height: 34u; border-radius: 8u; border: 1.5px dashed rgba(30, 44, 96, 0.28); background: #ffffff;
  color: #2d3859; font: inherit; font-size: var(--sf-fs-xs); font-weight: 800; cursor: pointer;
}
.sf-cm__add:hover:not(:disabled) { border-color: #6d28d9; color: #5b21b6; background: #f5f0ff; }
.sf-cm__add:disabled { opacity: 0.42; cursor: not-allowed; }

.sf-cm__foot {
  flex: none; display: flex; align-items: center; justify-content: space-between; gap: 12u;
  padding: 9u 14u; border-radius: 12u;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(244, 246, 253, 0.95));
  box-shadow: inset 0 1px 0 #ffffff, 0 0 0 1px rgba(30, 44, 96, 0.14), 0 4u 14u rgba(28, 36, 78, 0.1);
}
.sf-cm__summary { font-size: var(--sf-fs-sm); font-weight: 700; color: #2d3859; }
.sf-cm__summary b { color: #5b21b6; font-weight: 900; }

/* ── 弹窗：英雄选择 / 禁用装备 ── */
.sf-cm-modal {
  position: fixed; inset: 0; z-index: 40; display: grid; place-items: center; padding: 16u;
  background: rgba(20, 26, 56, 0.48); backdrop-filter: blur(4px); animation: sf-fade-in 0.14s linear both;
}
.sf-cm-modal__box {
  display: flex; flex-direction: column; width: min(100%, 840u); max-height: min(86vh, 630u); min-height: 0;
  border-radius: 14u; overflow: hidden; animation: sf-pop-in 0.2s var(--sf-ease-out) both;
  background: linear-gradient(180deg, #ffffff, #f3f5fc); color: #161d36;
  box-shadow: 0 20u 50u rgba(22, 29, 54, 0.3), 0 0 0 1px rgba(30, 44, 96, 0.16);
}
.sf-cm-modal__head {
  flex: none; display: flex; align-items: center; gap: 10u; padding: 11u 16u;
  border-bottom: 1px solid rgba(30, 44, 96, 0.12); background: #f7f9fe;
}
.sf-cm-modal__title { margin: 0; font-size: var(--sf-fs-lg); font-weight: 900; color: #1b2452; margin-right: auto; }
.sf-cm-modal__tabs { flex: none; display: flex; gap: 6u; flex-wrap: wrap; padding: 9u 16u 4u; }
.sf-cm-modal__body { flex: 1; min-height: 0; overflow-y: auto; padding: 8u 16u 14u; }
.sf-cm-modal__foot {
  flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8u;
  padding: 10u 16u; border-top: 1px solid rgba(30, 44, 96, 0.12); background: #f7f9fe;
}
.sf-cm-hgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(114u, 1fr)); gap: 8u; }
.sf-cm-hcard {
  display: flex; flex-direction: column; align-items: center; gap: 5u; padding: 9u 6u; border-radius: 10u;
  border: 1.5px solid rgba(30, 44, 96, 0.15); background: #ffffff; color: #161d36;
  font: inherit; cursor: pointer; box-shadow: 0 2u 6u rgba(28, 36, 78, 0.06);
  transition: transform 0.1s, border-color 0.12s, background 0.12s;
}
.sf-cm-hcard:hover { border-color: #6d28d9; background: #f5f0ff; transform: translateY(-1px); }
.sf-cm-hcard.is-sel { border-color: #6d28d9; box-shadow: 0 0 0 2px rgba(109, 40, 217, 0.35); background: #ede9fe; }
.sf-cm-hcard .sf-portrait { width: 50u; height: 50u; border-radius: 8u; }
.sf-cm-hcard__name { font-size: var(--sf-fs-xs); font-weight: 900; color: #161d36; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.sf-cm-hcard__role { font-size: max(10px, 10.5u); font-weight: 700; color: #4b5a82; }

.sf-cm-igrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150u, 1fr)); gap: 7u; }
.sf-cm-icard {
  position: relative; display: flex; align-items: center; gap: 8u; padding: 7u 9u; border-radius: 8u;
  border: 1.5px solid rgba(30, 44, 96, 0.15); background: #ffffff; color: #161d36;
  font: inherit; text-align: left; cursor: pointer;
}
.sf-cm-icard:hover { border-color: #6d28d9; background: #f6f3ff; }
.sf-cm-icard.is-ban { border-color: #dc2626; background: #fef2f2; }
.sf-cm-icard .sf-slot { --sf-slot: 32u; border-radius: 6u; flex: none; }
.sf-cm-icard__info { min-width: 0; display: flex; flex-direction: column; gap: 1u; }
.sf-cm-icard__name { font-size: var(--sf-fs-xs); font-weight: 800; color: #161d36; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sf-cm-icard__cost { font-size: max(10px, 10.5u); font-weight: 800; color: #b45309; }
.sf-cm-icard__badge {
  position: absolute; right: 5u; top: 5u; padding: 0 5u; border-radius: 4u;
  background: #dc2626; color: #ffffff; font-size: max(9.5px, 10u); font-weight: 900; line-height: 1.45;
}

/* ── 模拟排位 BP 界面 ── */
.sf-bp__bans {
  flex: none; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 12u;
  padding: 9u 16u; border-radius: 12u;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(244, 247, 254, 0.95));
  box-shadow: inset 0 1px 0 #ffffff, 0 0 0 1px rgba(30, 44, 96, 0.14), 0 4u 14u rgba(28, 36, 78, 0.08);
}
.sf-bp__ban-side { display: flex; align-items: center; gap: 8u; }
.sf-bp__ban-side.is-red { justify-content: flex-end; }
.sf-bp__ban-lbl { font-size: var(--sf-fs-xs); font-weight: 900; letter-spacing: 0.08em; }
.sf-bp__ban-side.is-blue .sf-bp__ban-lbl { color: #1d4ed8; }
.sf-bp__ban-side.is-red .sf-bp__ban-lbl { color: #b91c1c; }
.sf-bp__ban-slot {
  position: relative; width: 44u; height: 44u; border-radius: 8u; display: grid; place-items: center; overflow: hidden;
  background: #eef1fa; border: 1.5px solid rgba(30, 44, 96, 0.2); font-size: max(10px, 10.5u); font-weight: 800; color: #52628c;
}
.sf-bp__ban-slot .sf-portrait { width: 100%; height: 100%; border-radius: 0; filter: grayscale(0.65) brightness(0.75); }
.sf-bp__ban-slot.is-filled { border-color: #dc2626; }
.sf-bp__ban-slot.is-filled::after {
  content: "禁"; position: absolute; inset: 0; display: grid; place-items: center;
  background: rgba(220, 38, 38, 0.52); color: #ffffff; font-weight: 900; font-size: 16u; text-shadow: 0 1px 4px rgba(0, 0, 0, 0.65);
}
.sf-bp__turn {
  display: flex; flex-direction: column; align-items: center; gap: 3u; text-align: center; min-width: 240u;
}
.sf-bp__turn-main { font-size: var(--sf-fs-md); font-weight: 900; letter-spacing: 0.08em; color: #4c1d95; }
.sf-bp__turn-main.is-ban { color: #dc2626; }
.sf-bp__turn-sub { font-size: var(--sf-fs-xs); font-weight: 700; color: #3b4a74; }

.sf-bp__stage {
  flex: 1; min-height: 0; display: grid; grid-template-columns: 244u minmax(0, 1fr) 244u; gap: 12u;
}
.sf-bp__col {
  display: flex; flex-direction: column; gap: 7u; min-height: 0; overflow-y: auto;
  padding: 9u; border-radius: 12u;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.95), rgba(244, 247, 254, 0.94));
  box-shadow: 0 4u 16u rgba(28, 36, 78, 0.1);
}
.sf-bp__col--blue { border: 1.5px solid rgba(37, 99, 235, 0.36); }
.sf-bp__col--red { border: 1.5px solid rgba(220, 38, 38, 0.36); }
.sf-bp__pick {
  display: flex; align-items: center; gap: 9u; padding: 8u 10u; border-radius: 10u;
  background: #ffffff; border: 1.5px solid rgba(30, 44, 96, 0.14);
  transition: border-color 0.14s, background 0.14s, box-shadow 0.14s;
}
.sf-bp__pick.is-active {
  background: linear-gradient(90deg, #f3eeff, #ffffff);
  border-color: #6d28d9; box-shadow: 0 0 0 2px rgba(109, 40, 217, 0.28);
}
.sf-bp__pick.is-active.is-ban {
  background: linear-gradient(90deg, #fef2f2, #ffffff);
  border-color: #dc2626; box-shadow: 0 0 0 2px rgba(220, 38, 38, 0.28);
}
.sf-bp__pick-face {
  width: 44u; height: 44u; border-radius: 8u; flex: none; display: grid; place-items: center;
  background: #eef1fa; border: 1px solid rgba(30, 44, 96, 0.18);
  font-size: var(--sf-fs-xs); font-weight: 800; color: #4b5a82; overflow: hidden;
}
.sf-bp__pick-face .sf-portrait { width: 100%; height: 100%; border-radius: 0; }
.sf-bp__pick-info { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 2u; }
.sf-bp__pick-top { display: flex; align-items: center; gap: 5u; font-size: max(10.5px, 11u); color: #4b5a82; font-weight: 800; }
.sf-bp__pick-name { font-size: var(--sf-fs-sm); font-weight: 900; color: #161d36; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sf-bp__pick-tag { padding: 0 5u; border-radius: 4u; font-size: max(9.5px, 10u); font-weight: 800; background: #059669; color: #ffffff; }

.sf-bp__center {
  display: flex; flex-direction: column; min-height: 0; border-radius: 12u; overflow: hidden;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(244, 247, 254, 0.95));
  border: 1.5px solid rgba(30, 44, 96, 0.16); box-shadow: 0 4u 16u rgba(28, 36, 78, 0.1);
}
.sf-bp__filters { flex: none; display: flex; align-items: center; gap: 6u; flex-wrap: wrap; padding: 9u 12u; border-bottom: 1px solid rgba(30, 44, 96, 0.12); background: #f7f9fe; }
.sf-bp__pool { flex: 1; min-height: 0; overflow-y: auto; padding: 10u; display: grid; grid-template-columns: repeat(auto-fill, minmax(98u, 1fr)); gap: 8u; align-content: start; }
.sf-bp__hero {
  position: relative; display: flex; flex-direction: column; align-items: center; gap: 4u; padding: 8u 6u;
  border-radius: 10u; border: 1.5px solid rgba(30, 44, 96, 0.15); background: #ffffff;
  color: #161d36; font: inherit; cursor: pointer; box-shadow: 0 2u 5u rgba(28, 36, 78, 0.06);
  transition: transform 0.1s, border-color 0.12s, background 0.12s;
}
.sf-bp__hero:hover:not(:disabled) { border-color: #6d28d9; background: #f5f0ff; transform: translateY(-1px); }
.sf-bp__hero.is-sel { border-color: #6d28d9; box-shadow: 0 0 0 2px rgba(109, 40, 217, 0.35); background: #ede9fe; }
.sf-bp__hero.is-sel.is-ban-mode { border-color: #dc2626; box-shadow: 0 0 0 2px rgba(220, 38, 38, 0.35); background: #fee2e2; }
.sf-bp__hero:disabled { opacity: 0.45; cursor: not-allowed; background: #eef1fa; }
.sf-bp__hero .sf-portrait { width: 48u; height: 48u; border-radius: 8u; }
.sf-bp__hero-name { font-size: var(--sf-fs-xs); font-weight: 900; color: #161d36; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sf-bp__hero-st {
  position: absolute; top: 4u; right: 4u; padding: 0 5u; border-radius: 4u;
  font-size: max(9.5px, 10u); font-weight: 900; line-height: 1.45;
}
.sf-bp__hero-st.is-banned { background: #dc2626; color: #ffffff; }
.sf-bp__hero-st.is-picked { background: #1d4ed8; color: #ffffff; }

.sf-bp__act {
  flex: none; display: flex; align-items: center; justify-content: space-between; gap: 10u;
  padding: 10u 14u; border-top: 1px solid rgba(30, 44, 96, 0.12); background: #f7f9fe;
}
.sf-bp__act-info { font-size: var(--sf-fs-sm); font-weight: 700; color: #2d3859; }
.sf-bp__act-btns { display: inline-flex; align-items: center; gap: 8u; }

@media (max-width: 980px) {
  .sf-cm__teams { grid-template-columns: 1fr; overflow-y: auto; }
  .sf-cm__slot { grid-template-columns: 34u minmax(100u, 1fr) auto auto auto auto; gap: 5u; }
  .sf-bp__stage { grid-template-columns: 176u minmax(0, 1fr) 176u; }
}
/* 手机竖屏：标题栏换行、英雄行折成两段，避免右侧按钮被甩出屏幕 */
@media (max-width: 620px) {
  .sf-cm__head, .sf-bp__head { flex-wrap: wrap; row-gap: 6u; gap: 8u; padding: 7u 10u; }
  .sf-cm__title, .sf-bp__title { font-size: max(15px, 19u); letter-spacing: 0.08em; }
  .sf-cm__sub { display: none; }
  .sf-cm__presets { margin-left: 0; flex: 1 1 100%; justify-content: flex-start; gap: 5u; }
  .sf-cm__chip { height: max(26px, 28u); padding: 0 9u; }

  .sf-cm__slot { display: flex; flex-wrap: wrap; align-items: center; gap: 6u 7u; padding: 8u 9u; }
  .sf-cm__floor { flex: none; min-width: 26u; }
  .sf-cm__hero-btn, .sf-cm__hero-bp { flex: 1 1 96u; min-width: 0; }
  .sf-cm__hero-btn .sf-portrait { width: 30u; height: 30u; }
  .sf-cm__role-tag, .sf-cm__diff, .sf-cm__ban-btn, .sf-cm__del { flex: none; }
  .sf-cm__gold { flex: 0 0 auto; margin-left: auto; }

  .sf-cm__team-head { flex-wrap: wrap; row-gap: 5u; }
  .sf-cm__team-ops { margin-left: auto; }
  .sf-cm__foot { flex-wrap: wrap; row-gap: 8u; }

  /* 两队不再各自半屏滚动：整块由外层滚动，5 个位置一次看全 */
  .sf-cm__teams { grid-auto-rows: min-content; align-content: start; }
  .sf-cm__team { flex: none; }
  .sf-cm__slots { flex: none; overflow: visible; }
  .sf-cm__gold { margin-left: 0; }
  .sf-cm__gold-in { width: 44u; }
}
`);

function openHeroPickerModal(root, host, currentHeroId, onPick) {
  let roleFilter = "all";
  const grid = z("div", "sf-cm-hgrid");
  const tabBtns = [];

  function renderGrid() {
    grid.innerHTML = "";
    const list = Ml.filter((id) => roleFilter === "all" || Se[id]?.role === roleFilter);
    for (const hid of list) {
      const def = Se[hid];
      const card = z(
        "button",
        `sf-cm-hcard${hid === currentHeroId ? " is-sel" : ""}`,
        Zh(host, hid),
        z("span", "sf-cm-hcard__name", z0(def)),
        z("span", "sf-cm-hcard__role", def.roleName),
      );
      card.type = "button";
      card.addEventListener("click", () => {
        host.audio.ui("select");
        close();
        onPick(hid);
      });
      grid.appendChild(card);
    }
  }

  const tabs = z(
    "div",
    "sf-cm-modal__tabs",
    ...ROLE_FILTERS.map((rf) => {
      const b = z("button", `sf-cm__chip${rf.id === "all" ? " is-on" : ""}`, rf.label);
      b.type = "button";
      b.addEventListener("click", () => {
        roleFilter = rf.id;
        for (const t of tabBtns) t.el.classList.toggle("is-on", t.id === roleFilter);
        host.audio.ui("click");
        renderGrid();
      });
      tabBtns.push({ id: rf.id, el: b });
      return b;
    }),
  );

  const closeBtn = T0({ icon: Vt("close"), label: "关闭", quiet: !0, sound: "back", onClick: () => close() });
  const box = z(
    "div",
    "sf-cm-modal__box sf-panel",
    z("header", "sf-cm-modal__head", z("h3", "sf-cm-modal__title", "选择英雄"), closeBtn),
    tabs,
    z("div", "sf-cm-modal__body sf-scroll", grid),
  );
  const overlay = z("div", "sf-cm-modal", box);
  overlay.addEventListener("pointerdown", (e) => {
    if (e.target === overlay) close();
  });
  function close() {
    overlay.remove();
  }
  renderGrid();
  root.appendChild(overlay);
  return close;
}

function openItemBanModal(root, host, { title, initialBanned, showApplyAll, onSave }) {
  const banned = new Set(initialBanned || []);
  let cat = "all";
  const grid = z("div", "sf-cm-igrid");
  const countEl = z("span", "sf-cm__summary");
  const tabBtns = [];

  function syncCount() {
    countEl.innerHTML = `已禁用 <b>${banned.size}</b> 件装备`;
  }

  function renderGrid() {
    grid.innerHTML = "";
    const list = IB.filter((it) => cat === "all" || it.category === cat);
    for (const it of list) {
      const isBan = banned.has(it.id);
      const badge = isBan ? z("span", "sf-cm-icard__badge", "禁") : null;
      const card = z(
        "button",
        `sf-cm-icard${isBan ? " is-ban" : ""}`,
        ro(Po(it.id)),
        z(
          "span",
          "sf-cm-icard__info",
          z("span", "sf-cm-icard__name", it.name),
          z("span", "sf-cm-icard__cost sf-num", `${it.cost} 金`),
        ),
        badge,
      );
      card.type = "button";
      card.addEventListener("click", () => {
        if (banned.has(it.id)) banned.delete(it.id);
        else banned.add(it.id);
        host.audio.ui("click");
        renderGrid();
        syncCount();
      });
      grid.appendChild(card);
    }
  }

  const tabs = z(
    "div",
    "sf-cm-modal__tabs",
    ...ITEM_CATS.map((c) => {
      const b = z("button", `sf-cm__chip${c.id === "all" ? " is-on" : ""}`, c.label);
      b.type = "button";
      b.addEventListener("click", () => {
        cat = c.id;
        for (const t of tabBtns) t.el.classList.toggle("is-on", t.id === cat);
        host.audio.ui("click");
        renderGrid();
      });
      tabBtns.push({ id: c.id, el: b });
      return b;
    }),
  );

  const clearBtn = z("button", "sf-cm__chip", "清空禁装");
  clearBtn.type = "button";
  clearBtn.addEventListener("click", () => {
    banned.clear();
    host.audio.ui("click");
    renderGrid();
    syncCount();
  });

  const applyAllBtn = showApplyAll ? z("button", "sf-cm__chip", "应用到全员") : null;
  if (applyAllBtn) {
    applyAllBtn.type = "button";
    applyAllBtn.addEventListener("click", () => {
      host.audio.ui("confirm");
      close();
      onSave(Array.from(banned), !0);
    });
  }

  const okBtn = po({
    label: "确认保存",
    variant: "primary",
    size: "sm",
    sound: "confirm",
    onClick: () => {
      close();
      onSave(Array.from(banned), !1);
    },
  });

  const closeBtn = T0({ icon: Vt("close"), label: "关闭", quiet: !0, sound: "back", onClick: () => close() });
  const box = z(
    "div",
    "sf-cm-modal__box sf-panel",
    z("header", "sf-cm-modal__head", z("h3", "sf-cm-modal__title", title), clearBtn, closeBtn),
    tabs,
    z("div", "sf-cm-modal__body sf-scroll", grid),
    z("footer", "sf-cm-modal__foot", countEl, z("div", "sf-bp__act-btns", applyAllBtn, okBtn)),
  );
  const overlay = z("div", "sf-cm-modal", box);
  overlay.addEventListener("pointerdown", (e) => {
    if (e.target === overlay) close();
  });
  function close() {
    overlay.remove();
  }
  syncCount();
  renderGrid();
  root.appendChild(overlay);
  return close;
}

function createCustomLobbyScreen({ host, root, initial, onBack, onChange, onConfirm }) {
  Zn("sf-custom-mode", CUSTOM_CSS);
  const cfg = cloneCustomConfig(initial);
  let frozen = !1;
  let activeModalClose = null;

  function notifyChange() {
    onChange && onChange(cloneCustomConfig(cfg));
  }

  function getPlayerMode() {
    if (cfg.blueSlots.some((s) => s.isPlayer)) return "blue";
    if (cfg.redSlots.some((s) => s.isPlayer)) return "red";
    return "eve";
  }

  function setPlayerMode(mode) {
    for (const s of cfg.blueSlots) s.isPlayer = !1;
    for (const s of cfg.redSlots) s.isPlayer = !1;
    if (mode === "blue") {
      if (!cfg.blueSlots.length) cfg.blueSlots.push(makeSlot(pickUnusedHero(), { isPlayer: !0, difficulty: cfg.globalDiff }));
      else cfg.blueSlots[0].isPlayer = !0;
    } else if (mode === "red") {
      if (!cfg.redSlots.length) cfg.redSlots.push(makeSlot(pickUnusedHero(), { isPlayer: !0, difficulty: cfg.globalDiff }));
      else cfg.redSlots[0].isPlayer = !0;
    }
    notifyChange();
    renderAll();
  }

  function setPlayerOnSlot(team, idx) {
    for (const s of cfg.blueSlots) s.isPlayer = !1;
    for (const s of cfg.redSlots) s.isPlayer = !1;
    const list = team === 0 ? cfg.blueSlots : cfg.redSlots;
    if (list[idx]) list[idx].isPlayer = !0;
    notifyChange();
    renderAll();
  }

  function pickUnusedHero() {
    const used = new Set([...cfg.blueSlots.map((s) => s.heroId), ...cfg.redSlots.map((s) => s.heroId)]);
    return Ml.find((h) => !used.has(h)) || Ml[Math.floor(Math.random() * Ml.length)];
  }

  function applyPreset(kind) {
    const d = cfg.globalDiff || "normal";
    if (kind === "5v5") {
      cfg.blueSlots = DEFAULT_BLUE_HEROES.map((h, i) => makeSlot(h, { isPlayer: i === 0, difficulty: d }));
      cfg.redSlots = DEFAULT_RED_HEROES.map((h) => makeSlot(h, { isPlayer: !1, difficulty: d }));
    } else if (kind === "1v5") {
      cfg.blueSlots = [makeSlot(cfg.blueSlots[0]?.heroId || "chijin", { isPlayer: !0, difficulty: d, startGold: 3000 })];
      cfg.redSlots = DEFAULT_RED_HEROES.map((h) => makeSlot(h, { isPlayer: !1, difficulty: d }));
    } else if (kind === "0v5") {
      cfg.blueSlots = [];
      cfg.redSlots = DEFAULT_RED_HEROES.map((h) => makeSlot(h, { isPlayer: !1, difficulty: d }));
    } else if (kind === "eve5v5") {
      cfg.blueSlots = DEFAULT_BLUE_HEROES.map((h) => makeSlot(h, { isPlayer: !1, difficulty: d }));
      cfg.redSlots = DEFAULT_RED_HEROES.map((h) => makeSlot(h, { isPlayer: !1, difficulty: d }));
    } else if (kind === "maxgold") {
      for (const s of [...cfg.blueSlots, ...cfg.redSlots]) s.startGold = 99999;
    }
    notifyChange();
    renderAll();
  }

  const backBtn = T0({ icon: Vt("back"), label: "返回", sound: "back", onClick: () => !frozen && onBack() });
  const subEl = z("span", "sf-cm__sub");
  const presetsWrap = z(
    "div",
    "sf-cm__presets",
    ...[
      ["5v5", "5v5 标准"],
      ["1v5", "1v5 挑战"],
      ["0v5", "0v5 无人蓝方"],
      ["eve5v5", "EVE 斗蛐蛐"],
      ["maxgold", "全员满经济"],
    ].map(([k, lbl]) => {
      const b = z("button", "sf-cm__chip", lbl);
      b.type = "button";
      b.addEventListener("click", () => {
        host.audio.ui("click");
        applyPreset(k);
      });
      return b;
    }),
  );

  const sideBtns = {};
  const sideSeg = z(
    "div",
    "sf-cm__seg",
    ...[
      ["blue", "加入蓝方", "is-blue"],
      ["red", "加入红方", "is-red"],
      ["eve", "EVE 观战（斗蛐蛐）", "is-eve"],
    ].map(([id, lbl, cls]) => {
      const b = z("button", `sf-cm__seg-btn ${cls}`, lbl);
      b.type = "button";
      b.addEventListener("click", () => {
        host.audio.ui("select");
        setPlayerMode(id);
      });
      sideBtns[id] = b;
      return b;
    }),
  );

  const diffBtns = {};
  const diffSeg = z(
    "div",
    "sf-cm__seg",
    ...AI_DIFFS.map((d) => {
      const b = z("button", "sf-cm__seg-btn", d.label);
      b.type = "button";
      b.addEventListener("click", () => {
        cfg.globalDiff = d.id;
        for (const s of [...cfg.blueSlots, ...cfg.redSlots]) s.difficulty = d.id;
        host.audio.ui("click");
        notifyChange();
        renderAll();
      });
      diffBtns[d.id] = b;
      return b;
    }),
  );

  const globalBanBtn = z("button", "sf-cm__chip", "全员禁装");
  globalBanBtn.type = "button";
  globalBanBtn.addEventListener("click", () => {
    host.audio.ui("click");
    const first = cfg.blueSlots[0] || cfg.redSlots[0];
    activeModalClose?.();
    activeModalClose = openItemBanModal(root, host, {
      title: "设置全员禁用装备",
      initialBanned: first?.bannedItems || [],
      showApplyAll: !1,
      onSave: (list) => {
        for (const s of [...cfg.blueSlots, ...cfg.redSlots]) s.bannedItems = list.slice();
        notifyChange();
        renderAll();
      },
    });
  });

  const bpToggle = z(
    "button",
    "sf-cm__bp-toggle",
    z("span", "sf-cm__bp-box", _e(Vt("check"))),
    z("span", null, "模拟排位 BP（1楼/3楼各Ban1人）"),
  );
  bpToggle.type = "button";
  bpToggle.addEventListener("click", () => {
    cfg.bpEnabled = !cfg.bpEnabled;
    host.audio.ui("click");
    notifyChange();
    renderAll();
  });

  const blueSlotsWrap = z("div", "sf-cm__slots sf-scroll");
  const redSlotsWrap = z("div", "sf-cm__slots sf-scroll");
  const blueCntEl = z("span", "sf-cm__team-cnt");
  const redCntEl = z("span", "sf-cm__team-cnt");
  const blueAddBtn = z("button", "sf-cm__add", "+ 添加蓝方英雄");
  blueAddBtn.type = "button";
  const redAddBtn = z("button", "sf-cm__add", "+ 添加红方英雄");
  redAddBtn.type = "button";

  function addUnit(team) {
    const list = team === 0 ? cfg.blueSlots : cfg.redSlots;
    if (list.length >= 5) return;
    list.push(makeSlot(pickUnusedHero(), { isPlayer: !1, difficulty: cfg.globalDiff }));
    host.audio.ui("click");
    notifyChange();
    renderAll();
  }
  function fillTeam(team) {
    const list = team === 0 ? cfg.blueSlots : cfg.redSlots;
    while (list.length < 5) list.push(makeSlot(pickUnusedHero(), { isPlayer: !1, difficulty: cfg.globalDiff }));
    host.audio.ui("click");
    notifyChange();
    renderAll();
  }
  function clearTeam(team) {
    const list = team === 0 ? cfg.blueSlots : cfg.redSlots;
    list.length = 0;
    host.audio.ui("click");
    notifyChange();
    renderAll();
  }

  blueAddBtn.addEventListener("click", () => addUnit(0));
  redAddBtn.addEventListener("click", () => addUnit(1));

  function makeTeamOps(team) {
    const fillB = z("button", "sf-cm__chip", "补满5人");
    fillB.type = "button";
    fillB.addEventListener("click", () => fillTeam(team));
    const clrB = z("button", "sf-cm__chip", "清空");
    clrB.type = "button";
    clrB.addEventListener("click", () => clearTeam(team));
    return z("div", "sf-cm__team-ops", fillB, clrB);
  }

  const blueSec = z(
    "section",
    "sf-cm__team sf-cm__team--blue",
    z("header", "sf-cm__team-head", z("span", "sf-cm__team-name", "蓝色方"), blueCntEl, makeTeamOps(0)),
    blueSlotsWrap,
    z("div", "sf-cm__team-foot", blueAddBtn),
  );
  const redSec = z(
    "section",
    "sf-cm__team sf-cm__team--red",
    z("header", "sf-cm__team-head", z("span", "sf-cm__team-name", "红色方"), redCntEl, makeTeamOps(1)),
    redSlotsWrap,
    z("div", "sf-cm__team-foot", redAddBtn),
  );

  const summaryEl = z("div", "sf-cm__summary");
  const startBtn = po({
    label: "开始自定义对局",
    variant: "primary",
    size: "lg",
    sound: "confirm",
    onClick: () => {
      if (frozen) return;
      if (cfg.blueSlots.length + cfg.redSlots.length < 1) return;
      onConfirm(cloneCustomConfig(cfg));
    },
  });

  function renderTeamSlots(team, container, list) {
    container.innerHTML = "";
    const lanes = assignSmartLanes(list.map((s) => s.heroId));
    if (!list.length) {
      container.appendChild(z("div", "sf-cm__empty", "当前 0 名英雄（可点击下方添加，或直接进行 0vN 对局）"));
      return;
    }
    list.forEach((slot, idx) => {
      const floor = z(
        "div",
        "sf-cm__floor",
        z("span", null, `${idx + 1}楼`),
        cfg.bpEnabled && (idx === 0 || idx === 2) ? z("span", "sf-cm__ban-mark", "BAN位") : null,
      );

      let heroCell;
      if (cfg.bpEnabled) {
        heroCell = z("div", "sf-cm__hero-bp", idx === 0 || idx === 2 ? "BP 禁用 + 选人" : "BP 阶段选人");
      } else {
        const def = Se[slot.heroId] || Se[kr[0]];
        const laneId = lanes[idx] || def.lane;
        heroCell = z(
          "button",
          "sf-cm__hero-btn",
          Zh(host, slot.heroId),
          z(
            "span",
            "sf-cm__hero-meta",
            z("span", "sf-cm__hero-name", z0(def)),
            z("span", "sf-cm__hero-sub", _e(k3(laneId)), `${S3[laneId]} · ${def.roleName}`),
          ),
        );
        heroCell.type = "button";
        heroCell.addEventListener("click", () => {
          host.audio.ui("click");
          activeModalClose?.();
          activeModalClose = openHeroPickerModal(root, host, slot.heroId, (hid) => {
            slot.heroId = hid;
            notifyChange();
            renderAll();
          });
        });
      }

      const roleBtn = z("button", `sf-cm__role-tag${slot.isPlayer ? " is-me" : ""}`, slot.isPlayer ? "玩家" : "AI");
      roleBtn.type = "button";
      roleBtn.title = slot.isPlayer ? "点击切换为 AI（进入 EVE 观战）" : "点击由玩家操控此楼层";
      roleBtn.addEventListener("click", () => {
        host.audio.ui("select");
        if (slot.isPlayer) {
          slot.isPlayer = !1;
          notifyChange();
          renderAll();
        } else {
          setPlayerOnSlot(team, idx);
        }
      });

      let diffEl;
      if (slot.isPlayer) {
        diffEl = z("span", "sf-cm__hero-sub", "手动操控");
      } else {
        diffEl = document.createElement("select");
        diffEl.className = "sf-cm__diff";
        for (const d of AI_DIFFS) {
          const opt = document.createElement("option");
          opt.value = d.id;
          opt.textContent = `AI·${d.label}`;
          if (d.id === slot.difficulty) opt.selected = !0;
          diffEl.appendChild(opt);
        }
        diffEl.addEventListener("change", () => {
          slot.difficulty = diffEl.value;
          notifyChange();
        });
      }

      const goldInput = document.createElement("input");
      goldInput.className = "sf-cm__gold-in";
      goldInput.type = "number";
      goldInput.min = "0";
      goldInput.max = "999999";
      goldInput.step = "100";
      goldInput.value = String(slot.startGold);
      goldInput.title = "开局金币（输入任意数值，或点右侧「满」拉满 99999）";
      goldInput.addEventListener("change", () => {
        const v = Math.max(0, Math.min(999999, Math.floor(Number(goldInput.value) || 0)));
        slot.startGold = v;
        goldInput.value = String(v);
        notifyChange();
        syncSummary();
      });

      const isMax = slot.startGold >= 99999;
      const maxBtn = z("button", `sf-cm__gold-max${isMax ? " is-max" : ""}`, isMax ? "已满" : "满");
      maxBtn.type = "button";
      maxBtn.title = isMax ? "恢复默认 500 金币" : "一键拉满 99999 开局金币";
      maxBtn.addEventListener("click", () => {
        slot.startGold = slot.startGold >= 99999 ? 500 : 99999;
        host.audio.ui("click");
        notifyChange();
        renderAll();
      });
      const goldWrap = z("div", "sf-cm__gold", _e(Vt("gold")), goldInput, maxBtn);

      const banCount = slot.bannedItems.length;
      const banBtn = z("button", `sf-cm__ban-btn${banCount ? " has-bans" : ""}`, banCount ? `禁装(${banCount})` : "禁装");
      banBtn.type = "button";
      banBtn.addEventListener("click", () => {
        host.audio.ui("click");
        activeModalClose?.();
        activeModalClose = openItemBanModal(root, host, {
          title: `${team === 0 ? "蓝色方" : "红色方"} ${idx + 1}楼（${slot.isPlayer ? "玩家" : "AI"}）禁用装备`,
          initialBanned: slot.bannedItems,
          showApplyAll: !0,
          onSave: (items, applyAll) => {
            if (applyAll) {
              for (const s of [...cfg.blueSlots, ...cfg.redSlots]) s.bannedItems = items.slice();
            } else {
              slot.bannedItems = items;
            }
            notifyChange();
            renderAll();
          },
        });
      });

      const delBtn = z("button", "sf-cm__del", "×");
      delBtn.type = "button";
      delBtn.title = "移除此位置";
      delBtn.addEventListener("click", () => {
        list.splice(idx, 1);
        host.audio.ui("click");
        notifyChange();
        renderAll();
      });

      const row = z(
        "div",
        `sf-cm__slot${slot.isPlayer ? " is-player" : ""}`,
        floor,
        heroCell,
        roleBtn,
        diffEl,
        goldWrap,
        z("div", "sf-bp__act-btns", banBtn, delBtn),
      );
      container.appendChild(row);
    });
  }

  function syncSummary() {
    const bn = cfg.blueSlots.length,
      rn = cfg.redSlots.length,
      total = bn + rn,
      mode = getPlayerMode(),
      modeLbl = mode === "eve" ? "EVE 纯 AI 观战" : mode === "blue" ? "玩家在蓝色方" : "玩家在红色方",
      richCnt = [...cfg.blueSlots, ...cfg.redSlots].filter((s) => s.startGold > 500).length,
      banUnitCnt = [...cfg.blueSlots, ...cfg.redSlots].filter((s) => s.bannedItems.length > 0).length;
    subEl.textContent = `${bn}v${rn} · ${modeLbl}`;
    blueCntEl.textContent = `${bn} / 5 人`;
    redCntEl.textContent = `${rn} / 5 人`;
    blueAddBtn.disabled = bn >= 5;
    redAddBtn.disabled = rn >= 5;
    const parts = [`阵容 <b>${bn}v${rn}</b>`, modeLbl];
    if (richCnt > 0) parts.push(`自定义经济 <b>${richCnt}</b> 人`);
    if (banUnitCnt > 0) parts.push(`禁装规则 <b>${banUnitCnt}</b> 人`);
    if (cfg.bpEnabled) parts.push("<b>已开启模拟排位 BP</b>");
    summaryEl.innerHTML = total > 0 ? parts.join(" · ") : "<b style='color:#dc2626'>至少需要 1 名参战单位</b>";
    startBtn.disabled = total < 1;
    const lblSpan = startBtn.querySelector(".sf-btn__label") || startBtn;
    lblSpan.textContent = cfg.bpEnabled ? "进入模拟排位 BP" : "开始自定义对局";
  }

  function renderAll() {
    const mode = getPlayerMode();
    for (const [id, b] of Object.entries(sideBtns)) b.classList.toggle("is-on", id === mode);
    for (const [id, b] of Object.entries(diffBtns)) b.classList.toggle("is-on", id === cfg.globalDiff);
    bpToggle.classList.toggle("is-on", cfg.bpEnabled);
    renderTeamSlots(0, blueSlotsWrap, cfg.blueSlots);
    renderTeamSlots(1, redSlotsWrap, cfg.redSlots);
    syncSummary();
  }

  const mapSel = document.createElement("select");
  mapSel.className = "sf-cm__preset";
  mapSel.style.cssText = "height:28px;padding:0 8px;border-radius:7px;font-weight:700;cursor:pointer;";
  const mapsList = listMaps();
  const initMapId = cfg.mapId || getActiveMapId();
  cfg.mapId = initMapId;
  for (const m of mapsList) {
    const opt = document.createElement("option");
    opt.value = m.id;
    opt.textContent = m.name;
    if (m.id === initMapId) opt.selected = !0;
    mapSel.appendChild(opt);
  }
  mapSel.addEventListener("change", () => {
    cfg.mapId = mapSel.value;
    setActiveMapId(cfg.mapId);
    onChange?.(cfg);
  });

  const el = z(
    "div",
    "sf-screen sf-cm",
    z("header", "sf-cm__head", backBtn, z("h2", "sf-cm__title sf-metal", "自定义模式"), subEl, presetsWrap),
    z(
      "div",
      "sf-cm__bar",
      z("div", "sf-cm__ctrl", z("span", "sf-cm__ctrl-lbl", "我的视角"), sideSeg),
      z("div", "sf-cm__ctrl", z("span", "sf-cm__ctrl-lbl", "全局AI难度"), diffSeg),
      z("div", "sf-cm__ctrl", z("span", "sf-cm__ctrl-lbl", "地图"), mapSel),
      globalBanBtn,
      bpToggle,
    ),
    z("div", "sf-cm__teams", blueSec, redSec),
    z("footer", "sf-cm__foot", summaryEl, startBtn),
  );

  renderAll();
  return {
    el,
    freeze: () => {
      frozen = !0;
      activeModalClose?.();
    },
    dispose: () => {
      activeModalClose?.();
    },
  };
}

// ── 模拟排位 BP 界面 ──
const BAN_PRIORITY = [
  "dungbeetle",
  "yeque",
  "skeleton",
  "fengling",
  "mushroom",
  "monkey",
  "thunderdragon",
  "horseman",
  "bighead",
  "chijin",
  "maggot",
];

function buildBpSteps(blueSlots, redSlots) {
  // 标准蛇形选人：B1 -> R1 -> R2 -> B2 -> B3 -> R3 -> R4 -> B4 -> B5 -> R5
  // 两边 1楼(idx=0) 和 3楼(idx=2) 到自己选的时候，先 Ban 1 人，再 Pick 1 人！
  const snake = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
    [0, 2],
    [1, 2],
    [1, 3],
    [0, 3],
    [0, 4],
    [1, 4],
  ];
  const steps = [];
  for (const [team, idx] of snake) {
    const list = team === 0 ? blueSlots : redSlots;
    if (!list[idx]) continue;
    const isPlayer = !!list[idx].isPlayer;
    if (idx === 0 || idx === 2) {
      steps.push({ type: "ban", team, idx, isPlayer });
    }
    steps.push({ type: "pick", team, idx, isPlayer });
  }
  return steps;
}

function createDraftBpScreen({ host, root, config, onBack, onConfirm }) {
  Zn("sf-custom-mode", CUSTOM_CSS);
  const cfg = cloneCustomConfig(config);
  const steps = buildBpSteps(cfg.blueSlots, cfg.redSlots);
  const bans = [[], []];
  const picks = [cfg.blueSlots.map(() => null), cfg.redSlots.map(() => null)];
  const bannedSet = new Set();
  const pickedSet = new Set();

  let stepIdx = 0;
  let selectedHero = null;
  let roleFilter = "all";
  let frozen = !1;
  let aiTimer = 0;

  function clearAiTimer() {
    if (aiTimer) {
      window.clearTimeout(aiTimer);
      aiTimer = 0;
    }
  }

  function isUnavailable(hid) {
    return bannedSet.has(hid) || pickedSet.has(hid);
  }

  function aiChooseBan() {
    const avail = Ml.filter((h) => !isUnavailable(h));
    if (!avail.length) return null;
    const high = BAN_PRIORITY.filter((h) => avail.includes(h));
    if (high.length) return high[Math.floor(Math.random() * Math.min(high.length, 4))];
    return avail[Math.floor(Math.random() * avail.length)];
  }

  function aiChoosePick(team) {
    const avail = Ml.filter((h) => !isUnavailable(h));
    const pool = avail.length ? avail : Ml.filter((h) => !bannedSet.has(h));
    if (!pool.length) return Ml[0];
    const teamPicked = picks[team].filter(Boolean);
    const neededRoles = ["top", "jungle", "mid", "bot", "sup"];
    const assigned = assignSmartLanes(teamPicked);
    const covered = new Set(assigned);
    const wantSlots = neededRoles.filter((r) => !covered.has(r === "sup" ? "bot" : r));
    const targetSlot = wantSlots[0] || neededRoles[teamPicked.length % neededRoles.length];
    const scored = pool
      .map((hid) => ({
        hid,
        sc: heroLaneScore(hid, targetSlot) + Math.random() * 14,
      }))
      .sort((a, b) => b.sc - a.sc);
    return scored[0].hid;
  }

  function finishBp() {
    clearAiTimer();
    const out = cloneCustomConfig(cfg);
    out.blueSlots.forEach((s, i) => {
      s.heroId = picks[0][i] || Ml[0];
    });
    out.redSlots.forEach((s, i) => {
      s.heroId = picks[1][i] || Ml[0];
    });
    onConfirm(out);
  }

  function commitChoice(hid) {
    if (stepIdx >= steps.length) return;
    const st = steps[stepIdx];
    if (st.type === "ban") {
      if (hid) {
        bans[st.team].push(hid);
        bannedSet.add(hid);
      } else {
        bans[st.team].push(null);
      }
    } else {
      const finalId = hid || aiChoosePick(st.team);
      picks[st.team][st.idx] = finalId;
      pickedSet.add(finalId);
    }
    selectedHero = null;
    stepIdx++;
    renderAll();
    scheduleNext();
  }

  function fastCompleteAll() {
    clearAiTimer();
    while (stepIdx < steps.length) {
      const st = steps[stepIdx];
      if (st.type === "ban") {
        const b = aiChooseBan();
        bans[st.team].push(b);
        if (b) bannedSet.add(b);
      } else {
        const p = aiChoosePick(st.team);
        picks[st.team][st.idx] = p;
        pickedSet.add(p);
      }
      stepIdx++;
    }
    selectedHero = null;
    renderAll();
    aiTimer = window.setTimeout(() => {
      if (!frozen) finishBp();
    }, 550);
  }

  function scheduleNext() {
    clearAiTimer();
    if (frozen) return;
    if (stepIdx >= steps.length) {
      aiTimer = window.setTimeout(() => {
        if (!frozen) finishBp();
      }, 900);
      return;
    }
    const st = steps[stepIdx];
    if (!st.isPlayer) {
      aiTimer = window.setTimeout(() => {
        if (frozen) return;
        const choice = st.type === "ban" ? aiChooseBan() : aiChoosePick(st.team);
        host.audio.ui(st.type === "ban" ? "back" : "select");
        commitChoice(choice);
      }, 520);
    }
  }

  const backBtn = T0({
    icon: Vt("back"),
    label: "返回配置",
    sound: "back",
    onClick: () => {
      if (frozen) return;
      clearAiTimer();
      onBack();
    },
  });
  const fastBtn = z("button", "sf-cm__chip", "一键完成剩余 BP");
  fastBtn.type = "button";
  fastBtn.addEventListener("click", () => {
    host.audio.ui("confirm");
    fastCompleteAll();
  });

  const blueBansEl = z("div", "sf-bp__ban-side is-blue");
  const redBansEl = z("div", "sf-bp__ban-side is-red");
  const turnMainEl = z("div", "sf-bp__turn-main");
  const turnSubEl = z("div", "sf-bp__turn-sub");
  const blueColEl = z("div", "sf-bp__col sf-bp__col--blue sf-scroll");
  const redColEl = z("div", "sf-bp__col sf-bp__col--red sf-scroll");
  const poolEl = z("div", "sf-bp__pool sf-scroll");
  const actInfoEl = z("div", "sf-bp__act-info");
  const skipBanBtn = z("button", "sf-cm__chip", "跳过禁用");
  skipBanBtn.type = "button";
  skipBanBtn.addEventListener("click", () => {
    const st = steps[stepIdx];
    if (!st || !st.isPlayer || st.type !== "ban") return;
    host.audio.ui("click");
    commitChoice(null);
  });

  const lockBtn = po({
    label: "确认锁定",
    variant: "primary",
    size: "sm",
    sound: "confirm",
    onClick: () => {
      if (stepIdx >= steps.length) {
        finishBp();
        return;
      }
      const st = steps[stepIdx];
      if (!st || !st.isPlayer || !selectedHero) return;
      commitChoice(selectedHero);
    },
  });

  const filterBtns = [];
  const filterBar = z(
    "div",
    "sf-bp__filters",
    ...ROLE_FILTERS.map((rf) => {
      const b = z("button", `sf-cm__chip${rf.id === "all" ? " is-on" : ""}`, rf.label);
      b.type = "button";
      b.addEventListener("click", () => {
        roleFilter = rf.id;
        for (const t of filterBtns) t.el.classList.toggle("is-on", t.id === roleFilter);
        host.audio.ui("click");
        renderPool();
      });
      filterBtns.push({ id: rf.id, el: b });
      return b;
    }),
  );

  function renderBans() {
    blueBansEl.innerHTML = "";
    redBansEl.innerHTML = "";
    const blueBanCap = cfg.blueSlots.filter((_, i) => i === 0 || i === 2).length;
    const redBanCap = cfg.redSlots.filter((_, i) => i === 0 || i === 2).length;
    blueBansEl.appendChild(z("span", "sf-bp__ban-lbl", "蓝方禁用"));
    for (let i = 0; i < Math.max(1, blueBanCap); i++) {
      const hid = bans[0][i];
      const sl = z("div", `sf-bp__ban-slot${hid ? " is-filled" : ""}`, hid ? Zh(host, hid) : i < blueBanCap ? "待禁" : "—");
      if (hid) sl.title = `已禁用：${z0(Se[hid])}`;
      blueBansEl.appendChild(sl);
    }
    for (let i = 0; i < Math.max(1, redBanCap); i++) {
      const hid = bans[1][i];
      const sl = z("div", `sf-bp__ban-slot${hid ? " is-filled" : ""}`, hid ? Zh(host, hid) : i < redBanCap ? "待禁" : "—");
      if (hid) sl.title = `已禁用：${z0(Se[hid])}`;
      redBansEl.appendChild(sl);
    }
    redBansEl.appendChild(z("span", "sf-bp__ban-lbl", "红方禁用"));
  }

  function renderTeamCol(team, colEl, slots) {
    colEl.innerHTML = "";
    const cur = steps[stepIdx];
    slots.forEach((slot, idx) => {
      const hid = picks[team][idx];
      const isActive = !!cur && cur.team === team && cur.idx === idx;
      const isBanNow = isActive && cur.type === "ban";
      const face = z(
        "div",
        "sf-bp__pick-face",
        hid ? Zh(host, hid) : isBanNow ? "禁用中" : isActive ? "选人中" : `${idx + 1}楼`,
      );
      const topLine = z(
        "div",
        "sf-bp__pick-top",
        z("span", null, `${idx + 1}楼`),
        slot.isPlayer ? z("span", "sf-bp__pick-tag", "你") : z("span", null, "AI"),
        idx === 0 || idx === 2 ? z("span", "sf-cm__ban-mark", "BAN位") : null,
      );
      const nameText = hid
        ? `${z0(Se[hid])} · ${Se[hid].roleName}`
        : isBanNow
          ? "正在禁用英雄…"
          : isActive
            ? "正在选择英雄…"
            : "等待选人";
      const card = z(
        "div",
        `sf-bp__pick${isActive ? " is-active" : ""}${isBanNow ? " is-ban" : ""}`,
        face,
        z("div", "sf-bp__pick-info", topLine, z("div", "sf-bp__pick-name", nameText)),
      );
      colEl.appendChild(card);
    });
  }

  function renderPool() {
    poolEl.innerHTML = "";
    const cur = steps[stepIdx];
    const canInteract = !!cur && cur.isPlayer;
    const isBanTurn = !!cur && cur.type === "ban";
    const list = Ml.filter((id) => roleFilter === "all" || Se[id]?.role === roleFilter);
    for (const hid of list) {
      const def = Se[hid];
      const isBanned = bannedSet.has(hid);
      const isPicked = pickedSet.has(hid);
      const disabled = !canInteract || isBanned || isPicked;
      const stBadge = isBanned
        ? z("span", "sf-bp__hero-st is-banned", "已禁")
        : isPicked
          ? z("span", "sf-bp__hero-st is-picked", "已选")
          : null;
      const btn = z(
        "button",
        `sf-bp__hero${selectedHero === hid ? " is-sel" : ""}${isBanTurn ? " is-ban-mode" : ""}`,
        Zh(host, hid),
        z("span", "sf-bp__hero-name", z0(def)),
        stBadge,
      );
      btn.type = "button";
      btn.disabled = disabled;
      btn.addEventListener("click", () => {
        if (disabled) return;
        selectedHero = hid;
        host.audio.ui("select");
        renderPool();
        renderActionBar();
      });
      btn.addEventListener("dblclick", () => {
        if (disabled) return;
        host.audio.ui("confirm");
        commitChoice(hid);
      });
      poolEl.appendChild(btn);
    }
  }

  function renderActionBar() {
    const cur = steps[stepIdx];
    const lblSpan = lockBtn.querySelector(".sf-btn__label") || lockBtn;
    if (!cur) {
      turnMainEl.textContent = "BP 完成 · 即将进入战场";
      turnMainEl.className = "sf-bp__turn-main";
      turnSubEl.textContent = "双方阵容已锁定，正在自动分配最优分路";
      actInfoEl.textContent = "全部禁用与选人已完成";
      skipBanBtn.style.display = "none";
      lockBtn.disabled = !1;
      lblSpan.textContent = "立即进入战场";
      fastBtn.style.display = "none";
      return;
    }
    const teamName = cur.team === 0 ? "蓝色方" : "红色方";
    const who = cur.isPlayer ? "轮到你" : "AI 思考中";
    const phaseName = cur.type === "ban" ? "禁用英雄" : "选择英雄";
    turnMainEl.textContent = `${teamName} ${cur.idx + 1}楼 · ${phaseName}`;
    turnMainEl.className = `sf-bp__turn-main${cur.type === "ban" ? " is-ban" : ""}`;
    turnSubEl.textContent = `${who}（第 ${stepIdx + 1} / ${steps.length} 步）`;
    skipBanBtn.style.display = cur.isPlayer && cur.type === "ban" ? "" : "none";
    if (!cur.isPlayer) {
      actInfoEl.textContent = `${teamName} ${cur.idx + 1}楼 AI 正在${phaseName}…`;
      lockBtn.disabled = !0;
      lblSpan.textContent = "等待 AI";
    } else if (cur.type === "ban") {
      actInfoEl.textContent = selectedHero
        ? `即将禁用：${z0(Se[selectedHero])}（双击头像可快速确认）`
        : "请选择 1 名要禁用的英雄（双方本局均无法选用）";
      lockBtn.disabled = !selectedHero;
      lblSpan.textContent = selectedHero ? `确认禁用 ${z0(Se[selectedHero])}` : "确认禁用";
    } else {
      actInfoEl.textContent = selectedHero
        ? `已预选：${z0(Se[selectedHero])}（双击头像可快速锁定）`
        : "请选择你要出战的英雄";
      lockBtn.disabled = !selectedHero;
      lblSpan.textContent = selectedHero ? `锁定 ${z0(Se[selectedHero])}` : "确认锁定";
    }
  }

  function renderAll() {
    renderBans();
    renderTeamCol(0, blueColEl, cfg.blueSlots);
    renderTeamCol(1, redColEl, cfg.redSlots);
    renderPool();
    renderActionBar();
  }

  const el = z(
    "div",
    "sf-screen sf-bp",
    z(
      "header",
      "sf-bp__head",
      backBtn,
      z("h2", "sf-bp__title sf-metal", "模拟排位 BP"),
      z("span", "sf-cm__sub", "蓝红双方 1楼、3楼选人前可各禁用 1 名英雄"),
      z("div", "sf-cm__presets", fastBtn),
    ),
    z("div", "sf-bp__bans", blueBansEl, z("div", "sf-bp__turn", turnMainEl, turnSubEl), redBansEl),
    z(
      "div",
      "sf-bp__stage",
      blueColEl,
      z(
        "div",
        "sf-bp__center",
        filterBar,
        poolEl,
        z("div", "sf-bp__act", actInfoEl, z("div", "sf-bp__act-btns", skipBanBtn, lockBtn)),
      ),
      redColEl,
    ),
  );

  renderAll();
  scheduleNext();
  return {
    el,
    freeze: () => {
      frozen = !0;
      clearAiTimer();
    },
    dispose: () => {
      clearAiTimer();
    },
  };
}

export { createCustomLobbyScreen, createDraftBpScreen, createDefaultCustomConfig };
