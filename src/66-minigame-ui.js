// 66-minigame-ui.js — 可扩展小游戏大厅界面（当前内置「抢野大乱斗」，后续新模式直接往 MINIGAME_MODES 注册即可）
import { Se, kr, z0 } from './02-data.js';
import { Zn, _e, po, z } from './32-ui.js';
import { Ar, Tf, Vt, Zh } from './34-ui-2.js';
import { MINIGAME_MODES } from './65-minigames.js';

const MG_CSS = `
.sf-mg {
  position: fixed;
  inset: 0;
  display: flex;
  flex-direction: column;
  padding: clamp(14px, 2.2vh, 26px) clamp(16px, 2.8vw, 38px);
  color: #edf3ff;
  background: radial-gradient(circle at 22% 14%, rgba(44, 72, 118, 0.34), rgba(7, 11, 22, 0.94) 64%);
  overflow: hidden;
  z-index: 20;
}
.sf-mg__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid rgba(206, 174, 110, 0.24);
  flex-shrink: 0;
}
.sf-mg__head-l {
  display: flex;
  align-items: center;
  gap: 14px;
}
.sf-mg__title {
  margin: 0;
  font-size: clamp(20px, 2.2vw, 28px);
  letter-spacing: 0.08em;
  font-weight: 800;
}
.sf-mg__sub {
  font-size: 12px;
  color: #9cb0d1;
  letter-spacing: 0.06em;
}
.sf-mg__body {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(300px, 390px) minmax(0, 1fr);
  gap: 18px;
  padding-top: 16px;
}
.sf-mg__col {
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.sf-mg__card {
  background: rgba(11, 17, 30, 0.88);
  border: 1px solid rgba(206, 174, 110, 0.28);
  border-radius: 6px;
  padding: 14px 16px;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.38);
}
.sf-mg__modes {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.sf-mg__mode {
  text-align: left;
  width: 100%;
  background: rgba(18, 28, 48, 0.72);
  border: 1px solid rgba(130, 160, 210, 0.25);
  border-left: 3px solid #f0b84b;
  border-radius: 4px;
  padding: 12px 14px;
  color: #edf3ff;
  cursor: pointer;
  transition: border-color 0.16s, background 0.16s;
}
.sf-mg__mode.is-active {
  background: linear-gradient(90deg, rgba(240, 184, 75, 0.16), rgba(18, 28, 48, 0.88));
  border-color: rgba(240, 184, 75, 0.72);
}
.sf-mg__mode-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 5px;
}
.sf-mg__mode-name {
  font-size: 16px;
  font-weight: 800;
  color: #fff3d1;
  letter-spacing: 0.04em;
}
.sf-mg__mode-tag {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 3px;
  background: rgba(240, 184, 75, 0.18);
  border: 1px solid rgba(240, 184, 75, 0.45);
  color: #f6cd72;
}
.sf-mg__mode-desc {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: #b8c8e2;
}
.sf-mg__sec-h {
  margin: 0 0 10px 0;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #d6b676;
}
.sf-mg__scores {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
  margin-bottom: 12px;
}
.sf-mg__sc-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 10px;
  border-radius: 4px;
  background: rgba(17, 25, 42, 0.82);
  border: 1px solid rgba(140, 166, 210, 0.16);
  font-size: 12px;
}
.sf-mg__sc-item span { color: #b9c9e3; }
.sf-mg__sc-item b { color: #f6cd72; font-variant-numeric: tabular-nums; font-size: 13px; }
.sf-mg__rules {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.sf-mg__rules li {
  font-size: 12px;
  line-height: 1.5;
  color: #c2d1e8;
  padding-left: 10px;
  border-left: 2px solid rgba(240, 184, 75, 0.45);
}
.sf-mg__rules b {
  color: #f4e6c2;
  margin-right: 6px;
}
.sf-mg__hero-panel {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.sf-mg__hero-grid {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
  gap: 8px;
  padding-right: 4px;
  align-content: start;
}
.sf-mg__hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 8px 6px;
  border-radius: 4px;
  background: rgba(16, 24, 42, 0.78);
  border: 1px solid rgba(132, 160, 210, 0.22);
  color: #e6effd;
  cursor: pointer;
  transition: border-color 0.14s, background 0.14s, transform 0.14s;
}
.sf-mg__hero:hover {
  border-color: rgba(240, 184, 75, 0.58);
  background: rgba(28, 40, 66, 0.9);
}
.sf-mg__hero.is-sel {
  border-color: #f5c358;
  background: linear-gradient(180deg, rgba(245, 195, 88, 0.22), rgba(20, 32, 56, 0.95));
  box-shadow: inset 0 0 0 1px rgba(255, 224, 140, 0.35);
}
.sf-mg__hero-pic {
  width: 54px;
  height: 54px;
  border-radius: 4px;
  object-fit: cover;
  border: 1px solid rgba(210, 180, 118, 0.35);
}
.sf-mg__hero-name {
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}
.sf-mg__hero-role {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 10px;
  color: var(--role, #9fb4d4);
}
.sf-mg__hero-role svg { width: 11px; height: 11px; }
.sf-mg__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding-top: 12px;
  border-top: 1px solid rgba(206, 174, 110, 0.22);
  flex-shrink: 0;
}
.sf-mg__opts {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
}
.sf-mg__diff {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: rgba(12, 18, 32, 0.85);
  border: 1px solid rgba(140, 166, 210, 0.24);
  border-radius: 4px;
  padding: 3px;
}
.sf-mg__diff-btn {
  border: 0;
  background: transparent;
  color: #9cb0d1;
  font-size: 12px;
  font-weight: 700;
  padding: 5px 11px;
  border-radius: 3px;
  cursor: pointer;
}
.sf-mg__diff-btn.is-on {
  background: rgba(240, 184, 75, 0.22);
  color: #ffe7ad;
}
.sf-mg__check {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: rgba(14, 22, 38, 0.84);
  border: 1px solid rgba(140, 166, 210, 0.25);
  border-radius: 4px;
  padding: 6px 11px;
  color: #dbe7fc;
  font-size: 12px;
  cursor: pointer;
}
.sf-mg__check.is-on {
  border-color: rgba(100, 210, 255, 0.65);
  background: rgba(45, 118, 178, 0.22);
}
@media (max-width: 860px) {
  .sf-mg__body {
    grid-template-columns: 1fr;
    overflow-y: auto;
  }
}
`;

const SCORE_TABLE = [
  ["苍蝇 / 蝇卵", "+1 分"],
  ["普通野怪 / 贝贝", "+3 分"],
  ["击杀英雄", "+5 分"],
  ["红 / 蓝 Buff", "+6 分"],
  ["粪海狂蛆", "+12 分"],
  ["肥石巨人", "+18 分"],
];

const DIFFS = [
  { id: "easy", label: "简单" },
  { id: "normal", label: "普通" },
  { id: "hard", label: "困难" },
];

export function createMinigameLobbyScreen({ host, initial, onBack, onConfirm }) {
  Zn("sf-minigame-lobby", MG_CSS);
  let modeId = initial?.modeId || MINIGAME_MODES[0].id;
  let heroId = kr.includes(initial?.heroId) ? initial.heroId : "yeque";
  let difficulty = initial?.difficulty || "hard";
  let spectator = !!initial?.spectator;
  let frozen = !1;

  const backBtn = po({
    label: "返回主菜单",
    icon: Vt("back"),
    sound: "back",
    onClick: () => !frozen && onBack && onBack(),
  });

  const top = z(
    "header",
    "sf-mg__top",
    z(
      "div",
      "sf-mg__head-l",
      backBtn,
      z("div", null, z("h2", "sf-mg__title sf-metal", "小游戏中心"), z("div", "sf-mg__sub", "独立快节奏玩法 · 可扩展模式合集")),
    ),
  );

  // 左侧：模式列表 + 积分规则面板
  const modeListEl = z("div", "sf-mg__modes");
  const modeBtns = new Map();
  for (const m of MINIGAME_MODES) {
    const btn = z(
      "button",
      `sf-mg__mode${m.id === modeId ? " is-active" : ""}`,
      z("div", "sf-mg__mode-row", z("span", "sf-mg__mode-name", m.name), z("span", "sf-mg__mode-tag", m.tag)),
      z("p", "sf-mg__mode-desc", m.summary),
    );
    btn.type = "button";
    btn.addEventListener("click", () => {
      modeId = m.id;
      host.audio.ui("select");
      for (const [id, b] of modeBtns) b.classList.toggle("is-active", id === modeId);
    });
    modeBtns.set(m.id, btn);
    modeListEl.appendChild(btn);
  }

  const scoreGrid = z(
    "div",
    "sf-mg__scores",
    ...SCORE_TABLE.map(([k, v]) => z("div", "sf-mg__sc-item", z("span", null, k), z("b", null, v))),
  );
  const rulesList = z(
    "ul",
    "sf-mg__rules",
    ...MINIGAME_MODES[0].rules.map((r) => z("li", null, z("b", null, r.k), r.v)),
  );

  const leftCol = z(
    "div",
    "sf-mg__col",
    z("section", "sf-mg__card", z("h3", "sf-mg__sec-h", "选择模式"), modeListEl),
    z("section", "sf-mg__card", z("h3", "sf-mg__sec-h", "积分与规则"), scoreGrid, rulesList),
  );

  // 右侧：英雄选择网格
  const heroGrid = z("div", "sf-mg__hero-grid sf-scroll");
  const heroBtns = new Map();
  for (const hid of kr) {
    const def = Se[hid];
    if (!def) continue;
    const roleEl = z("span", "sf-mg__hero-role", _e(Ar(def.role)), def.roleName || def.role);
    roleEl.style.setProperty("--role", Tf[def.role] || "#9fb4d4");
    const btn = z(
      "button",
      `sf-mg__hero${hid === heroId ? " is-sel" : ""}`,
      Zh(host, hid, "sf-mg__hero-pic"),
      z("span", "sf-mg__hero-name", z0(def)),
      roleEl,
    );
    btn.type = "button";
    btn.addEventListener("click", () => {
      heroId = hid;
      host.audio.ui("select");
      for (const [id, b] of heroBtns) b.classList.toggle("is-sel", id === heroId);
    });
    heroBtns.set(hid, btn);
    heroGrid.appendChild(btn);
  }

  const rightCol = z(
    "section",
    "sf-mg__card sf-mg__hero-panel",
    z("h3", "sf-mg__sec-h", "选择出战英雄（蓝方 · 西野区出生）"),
    heroGrid,
  );

  // 底部：AI 难度 + 4 AI 观战开关 + 开始按钮
  const diffBar = z("div", "sf-mg__diff");
  const diffBtns = new Map();
  for (const d of DIFFS) {
    const b = z("button", `sf-mg__diff-btn${d.id === difficulty ? " is-on" : ""}`, d.label);
    b.type = "button";
    b.addEventListener("click", () => {
      difficulty = d.id;
      host.audio.ui("select");
      for (const [id, el] of diffBtns) el.classList.toggle("is-on", id === difficulty);
    });
    diffBtns.set(d.id, b);
    diffBar.appendChild(b);
  }

  const specBtn = z(
    "button",
    `sf-mg__check${spectator ? " is-on" : ""}`,
    z("span", null, "4 AI 全自动观战模式"),
  );
  specBtn.type = "button";
  specBtn.addEventListener("click", () => {
    spectator = !spectator;
    host.audio.ui("click");
    specBtn.classList.toggle("is-on", spectator);
  });

  const launchBtn = po({
    label: "开始抢野大乱斗",
    variant: "primary",
    size: "lg",
    pulse: !0,
    sound: "confirm",
    onClick: () => {
      if (frozen) return;
      onConfirm &&
        onConfirm({
          mode: modeId,
          heroId,
          skin: null,
          difficulty,
          minigame: {
            modeId,
            heroId,
            difficulty,
            spectator,
          },
        });
    },
  });

  const foot = z(
    "footer",
    "sf-mg__foot",
    z("div", "sf-mg__opts", z("span", { className: "sf-mg__sub" }, "AI 强度"), diffBar, specBtn),
    launchBtn,
  );

  const el = z("div", "sf-screen sf-mg", top, z("div", "sf-mg__body", leftCol, rightCol), foot);
  const onKey = (ev) => {
    if (frozen) return;
    if (ev.key === "Escape") {
      ev.preventDefault();
      host.audio.ui("back");
      onBack && onBack();
    }
  };
  window.addEventListener("keydown", onKey);

  return {
    el,
    freeze: () => {
      frozen = !0;
    },
    dispose: () => {
      window.removeEventListener("keydown", onKey);
    },
  };
}
