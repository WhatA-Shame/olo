// 59-map-editor.js — 可视化地图编辑器（高低差高台 / 上坡斜坡 / 弹跳板 / 传送带 / 墙体 / 草丛）
// 支持中心对称镜像、撤销重做、JSON 导入导出、本地持久化与一键进 3D 对局试玩。
import {
  buildClassicBaseMap,
  buildSkyPlateauMap,
  cloneMapData,
  deleteCustomMap,
  exportMapJson,
  getActiveMapId,
  getMapById,
  importMapJson,
  listMaps,
  normalizeMapData,
  qz,
  saveCustomMap,
  setActiveMapId,
  yo,
} from './21-core-4.js';
import { Jn, Zn, z } from './32-ui.js';

const EDITOR_CSS = Jn(`
.sf-me {
  position: absolute; inset: 0; display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  background: #f3f5fa; color: #191d32;
  font-family: "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
  z-index: 40;
}
.sf-me__top {
  display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
  padding: 10px 16px; background: #ffffff;
  border-bottom: 1px solid #e1e5f0;
  box-shadow: 0 2px 10px rgba(24, 30, 62, 0.04);
}
.sf-me__title {
  font-size: 16px; font-weight: 800; color: #1d223c; margin: 0 4px 0 0;
  letter-spacing: 0.04em; white-space: nowrap;
}
.sf-me__select, .sf-me__input {
  height: 32px; padding: 0 10px; border-radius: 8px;
  border: 1px solid #cfd6e8; background: #f9faff; color: #1c223b;
  font-size: 13px; font-weight: 600; outline: none;
}
.sf-me__select:focus, .sf-me__input:focus {
  border-color: #5b46e8; box-shadow: 0 0 0 2px rgba(91, 70, 232, 0.14);
}
.sf-me__input { width: 168px; }
.sf-me__spacer { flex: 1 1 auto; }
.sf-me__tbtn {
  height: 32px; padding: 0 11px; border-radius: 8px; border: 1px solid #d5dceb;
  background: #ffffff; color: #2a314f; font-size: 12.5px; font-weight: 700;
  cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
  white-space: nowrap; transition: background 0.12s, border-color 0.12s, color 0.12s;
}
.sf-me__tbtn:hover { background: #f0f2fb; border-color: #b8c2df; }
.sf-me__tbtn.is-on {
  background: #5b46e8; border-color: #4f3bd6; color: #ffffff;
}
.sf-me__tbtn.is-primary {
  background: linear-gradient(180deg, #6b56f5, #523dd9); border-color: #4834c7; color: #ffffff;
  box-shadow: 0 3px 10px rgba(82, 61, 217, 0.28);
}
.sf-me__tbtn.is-primary:hover { filter: brightness(1.06); }
.sf-me__tbtn.is-danger { color: #c62839; border-color: #efc4ca; background: #fff7f8; }
.sf-me__tbtn.is-danger:hover { background: #ffe8eb; }
.sf-me__tbtn:disabled { opacity: 0.42; cursor: not-allowed; }

.sf-me__body {
  display: grid; grid-template-columns: 184px minmax(0, 1fr) 268px;
  min-height: 0; overflow: hidden;
}
.sf-me__rail {
  background: #ffffff; border-right: 1px solid #e1e5f0;
  padding: 12px 10px; display: flex; flex-direction: column; gap: 6px;
  overflow-y: auto;
}
.sf-me__sec-lbl {
  font-size: 11px; font-weight: 800; color: #6e7898; letter-spacing: 0.08em;
  text-transform: uppercase; margin: 8px 4px 2px;
}
.sf-me__tool {
  display: flex; align-items: center; gap: 8px; width: 100%;
  padding: 8px 10px; border-radius: 9px; border: 1px solid transparent;
  background: transparent; color: #252c48; font-size: 13px; font-weight: 700;
  cursor: pointer; text-align: left; transition: background 0.12s, border-color 0.12s;
}
.sf-me__tool:hover { background: #f2f4fb; }
.sf-me__tool.is-on {
  background: #efecff; border-color: #5b46e8; color: #4632c9;
}
.sf-me__swatch {
  width: 12px; height: 12px; border-radius: 3px; flex: none;
  border: 1px solid rgba(25, 29, 50, 0.18);
}
.sf-me__tool small {
  margin-left: auto; font-size: 11px; font-weight: 600; color: #7e88a6;
}

.sf-me__stage {
  position: relative; min-width: 0; min-height: 0; overflow: hidden;
  background: #e9edf6;
}
.sf-me__canvas {
  width: 100%; height: 100%; display: block; cursor: crosshair;
  touch-action: none;
}
.sf-me__hudbar {
  position: absolute; left: 12px; bottom: 12px;
  display: flex; align-items: center; gap: 12px;
  padding: 6px 12px; border-radius: 9px;
  background: rgba(255, 255, 255, 0.92); border: 1px solid #d9dfef;
  box-shadow: 0 4px 14px rgba(20, 26, 56, 0.08);
  font-size: 12px; font-weight: 700; color: #2c3556;
  pointer-events: none;
}
.sf-me__hint {
  position: absolute; left: 12px; top: 12px;
  padding: 6px 12px; border-radius: 8px;
  background: rgba(255, 255, 255, 0.92); border: 1px solid #d9dfef;
  font-size: 12px; font-weight: 600; color: #3d4669;
  pointer-events: none; max-width: 560px;
}
.sf-me__toast {
  position: absolute; right: 14px; top: 14px;
  padding: 8px 14px; border-radius: 9px;
  background: #1f2542; color: #ffffff; font-size: 12.5px; font-weight: 700;
  box-shadow: 0 8px 20px rgba(18, 22, 44, 0.22);
  opacity: 0; transform: translateY(-6px); pointer-events: none;
  transition: opacity 0.16s, transform 0.16s;
}
.sf-me__toast.is-show { opacity: 1; transform: translateY(0); }

.sf-me__insp {
  background: #ffffff; border-left: 1px solid #e1e5f0;
  padding: 14px 14px; display: flex; flex-direction: column; gap: 12px;
  overflow-y: auto;
}
.sf-me__card {
  border: 1px solid #e4e8f3; border-radius: 10px; padding: 11px 12px;
  background: #fafbff; display: flex; flex-direction: column; gap: 9px;
}
.sf-me__card h4 {
  margin: 0; font-size: 13px; font-weight: 800; color: #1f2542;
}
.sf-me__field {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  font-size: 12px; font-weight: 700; color: #475172;
}
.sf-me__field input[type="number"], .sf-me__field input[type="text"] {
  width: 96px; height: 28px; padding: 0 8px; border-radius: 6px;
  border: 1px solid #cfd6e8; background: #ffffff; color: #1a2038;
  font-size: 12px; font-weight: 700;
}
.sf-me__stats {
  display: grid; grid-template-columns: 1fr 1fr; gap: 6px;
}
.sf-me__stat {
  padding: 7px 9px; border-radius: 8px; background: #ffffff;
  border: 1px solid #e6eaf4; display: flex; justify-content: space-between;
  font-size: 12px; color: #4f597a; font-weight: 600;
}
.sf-me__stat b { color: #1d2340; font-weight: 800; }
.sf-me__tips {
  margin: 0; padding-left: 16px; font-size: 12px; line-height: 1.6;
  color: #535d7e; display: flex; flex-direction: column; gap: 4px;
}
.sf-me__modal-bg {
  position: absolute; inset: 0; background: rgba(20, 26, 48, 0.45);
  display: grid; place-items: center; z-index: 60;
}
.sf-me__modal {
  width: min(560px, 92vw); max-height: 82vh; background: #ffffff;
  border-radius: 14px; border: 1px solid #d8dfef; padding: 16px;
  display: flex; flex-direction: column; gap: 10px;
  box-shadow: 0 18px 46px rgba(15, 22, 52, 0.24);
}
.sf-me__modal h3 { margin: 0; font-size: 15px; font-weight: 800; color: #1b213b; }
.sf-me__modal textarea {
  width: 100%; height: 280px; border-radius: 8px; border: 1px solid #cfd6e8;
  padding: 10px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px; color: #1e2540; background: #f8faff; resize: vertical;
  box-sizing: border-box;
}
.sf-me__modal-act { display: flex; justify-content: flex-end; gap: 8px; }
`);

const TOOLS = [
  { id: "select", label: "选择 / 拖拽", color: "#5b46e8", key: "V", hint: "点击选中任意高台、斜坡、弹跳板、传送带、墙体或草丛；拖动本体或端点即可调整位置。" },
  { id: "platform", label: "高低差高台", color: "#9c7ff2", key: "1", hint: "在画布上按住拖拽绘制矩形高台（默认高度 2.1m）。步行无法跨崖，需走斜坡或位移技能。" },
  { id: "ramp", label: "上坡斜坡", color: "#e0b667", key: "2", hint: "从低处按住拖到高处，绘制连接平地与高台的可通行斜坡。" },
  { id: "jumpPad", label: "弹跳板", color: "#f59e0b", key: "3", hint: "从起跳点按住拖到落点，放置单向抛物线弹跳板（可越墙与高台）。" },
  { id: "conveyor", label: "传送带", color: "#0ea5e9", key: "4", hint: "从起点按住拖到终点，放置持续推动单位的定向传送带。" },
  { id: "wall", label: "墙体障碍", color: "#334155", key: "5", hint: "按住拖拽绘制不可通行阻挡墙体。" },
  { id: "bush", label: "视野草丛", color: "#5ba84f", key: "6", hint: "按住拖拽绘制隐蔽视野草丛。" },
  { id: "erase", label: "删除橡皮", color: "#dc2626", key: "X", hint: "点击任意高台、斜坡、弹跳板、传送带、墙体或草丛立即删除。" },
];

const round1 = (v) => Math.round(v * 10) / 10;
const mirrorPt = (p) => ({ x: round1(-p.x), y: round1(-p.y) });

function rectToPoly(x0, y0, x1, y1) {
  const minX = round1(Math.min(x0, x1)),
    maxX = round1(Math.max(x0, x1)),
    minY = round1(Math.min(y0, y1)),
    maxY = round1(Math.max(y0, y1));
  return [
    { x: minX, y: minY },
    { x: maxX, y: minY },
    { x: maxX, y: maxY },
    { x: minX, y: maxY },
  ];
}

function polyCenter(poly) {
  let x = 0, y = 0;
  for (const p of poly) ((x += p.x), (y += p.y));
  return { x: x / poly.length, y: y / poly.length };
}

function distToSeg(px, py, a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    l2 = dx * dx + dy * dy;
  let t = l2 > 1e-6 ? ((px - a.x) * dx + (py - a.y) * dy) / l2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (a.x + dx * t), py - (a.y + dy * t));
}

export function createMapEditorScreen({ host, root, onBack, onPlayTest }) {
  Zn("sf-map-editor-css", EDITOR_CSS);

  let mapData = cloneMapData(getMapById(getActiveMapId()));
  let tool = "select";
  let mirrorSym = !0;
  let snapGrid = !0;
  let selected = null; // { kind: 'platform'|'ramp'|'jumpPad'|'conveyor'|'wall'|'bush', idx: number }
  let hoverWorld = { x: 0, y: 0 };
  let terrainCache = new qz(mapData);

  const undoStack = [];
  const redoStack = [];
  const pushUndo = () => {
    undoStack.push(JSON.stringify(mapData));
    if (undoStack.length > 40) undoStack.shift();
    redoStack.length = 0;
    syncUndoBtns();
  };

  // 视口变换（世界坐标 [-bound, bound] <-> 画布像素）
  let camX = 0,
    camY = 0,
    zoom = 1.0;

  const backBtn = z("button", "sf-me__tbtn", "← 返回");
  backBtn.type = "button";
  backBtn.addEventListener("click", () => {
    host?.audio?.ui?.("click");
    onBack?.();
  });

  const mapSelect = z("select", "sf-me__select");
  const nameInput = z("input", "sf-me__input");
  nameInput.type = "text";
  nameInput.placeholder = "输入地图名称";
  nameInput.maxLength = 28;
  nameInput.value = mapData.name || "自定义地图";
  nameInput.addEventListener("input", () => {
    mapData.name = nameInput.value.trim() || "自定义地图";
  });

  const undoBtn = z("button", "sf-me__tbtn", "撤销");
  const redoBtn = z("button", "sf-me__tbtn", "重做");
  const mirrorBtn = z("button", "sf-me__tbtn is-on", "对称镜像：开");
  const snapBtn = z("button", "sf-me__tbtn is-on", "网格吸附：开");
  const copyBtn = z("button", "sf-me__tbtn", "另存新图");
  const saveBtn = z("button", "sf-me__tbtn", "保存地图");
  const delBtn = z("button", "sf-me__tbtn is-danger", "删除");
  const jsonBtn = z("button", "sf-me__tbtn", "导入 / 导出 JSON");
  const playBtn = z("button", "sf-me__tbtn is-primary", "▶ 试玩此地图");
  for (const b of [undoBtn, redoBtn, mirrorBtn, snapBtn, copyBtn, saveBtn, delBtn, jsonBtn, playBtn]) b.type = "button";

  const canvas = z("canvas", "sf-me__canvas");
  const ctx = canvas.getContext("2d");
  const hintEl = z("div", "sf-me__hint", TOOLS[0].hint);
  const hudBar = z("div", "sf-me__hudbar", "坐标 (0.0, 0.0) · 高度 0.0m · 缩放 100%");
  const toastEl = z("div", "sf-me__toast");
  let toastTimer = 0;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("is-show"), 2200);
  }

  function rebuildTerrain() {
    terrainCache = new qz(mapData);
  }

  function syncUndoBtns() {
    undoBtn.disabled = undoStack.length === 0;
    redoBtn.disabled = redoStack.length === 0;
  }

  function refreshMapSelect() {
    const all = listMaps();
    mapSelect.innerHTML = "";
    for (const m of all) {
      const opt = document.createElement("option");
      opt.value = m.id;
      opt.textContent = m.builtin ? `[内置] ${m.name}` : `[自制] ${m.name}`;
      if (m.id === mapData.id) opt.selected = !0;
      mapSelect.appendChild(opt);
    }
    delBtn.disabled = !!mapData.builtin;
  }

  mapSelect.addEventListener("change", () => {
    const next = getMapById(mapSelect.value);
    mapData = cloneMapData(next);
    nameInput.value = mapData.name;
    selected = null;
    undoStack.length = 0;
    redoStack.length = 0;
    rebuildTerrain();
    syncUndoBtns();
    refreshMapSelect();
    renderInspector();
    showToast(`已载入：${mapData.name}`);
  });

  undoBtn.addEventListener("click", () => {
    if (!undoStack.length) return;
    redoStack.push(JSON.stringify(mapData));
    mapData = normalizeMapData(JSON.parse(undoStack.pop()));
    selected = null;
    rebuildTerrain();
    syncUndoBtns();
    renderInspector();
  });

  redoBtn.addEventListener("click", () => {
    if (!redoStack.length) return;
    undoStack.push(JSON.stringify(mapData));
    mapData = normalizeMapData(JSON.parse(redoStack.pop()));
    selected = null;
    rebuildTerrain();
    syncUndoBtns();
    renderInspector();
  });

  mirrorBtn.addEventListener("click", () => {
    mirrorSym = !mirrorSym;
    mirrorBtn.classList.toggle("is-on", mirrorSym);
    mirrorBtn.textContent = mirrorSym ? "对称镜像：开" : "对称镜像：关";
  });

  snapBtn.addEventListener("click", () => {
    snapGrid = !snapGrid;
    snapBtn.classList.toggle("is-on", snapGrid);
    snapBtn.textContent = snapGrid ? "网格吸附：开" : "网格吸附：关";
  });

  saveBtn.addEventListener("click", () => {
    const isBuiltIn = mapData.id === "classic" || mapData.id === "sky_plateau";
    if (isBuiltIn) {
      mapData.id = `custom_${Date.now().toString(36)}`;
      if (!nameInput.value.trim() || mapData.name.includes("经典") || mapData.name.includes("原型")) {
        mapData.name = `${mapData.name} 改版`;
        nameInput.value = mapData.name;
      }
    }
    mapData = saveCustomMap(mapData);
    setActiveMapId(mapData.id);
    refreshMapSelect();
    showToast(`已保存并设为当前地图：${mapData.name}`);
  });

  copyBtn.addEventListener("click", () => {
    const copy = cloneMapData(mapData);
    copy.id = `custom_${Date.now().toString(36)}`;
    copy.builtin = !1;
    copy.name = `${(nameInput.value.trim() || "新地图").slice(0, 20)} 副本`;
    mapData = saveCustomMap(copy);
    nameInput.value = mapData.name;
    setActiveMapId(mapData.id);
    refreshMapSelect();
    showToast(`已另存为：${mapData.name}`);
  });

  delBtn.addEventListener("click", () => {
    if (mapData.builtin) return;
    deleteCustomMap(mapData.id);
    mapData = buildClassicBaseMap();
    nameInput.value = mapData.name;
    selected = null;
    rebuildTerrain();
    refreshMapSelect();
    renderInspector();
    showToast("已删除自定义地图");
  });

  jsonBtn.addEventListener("click", () => {
    const ta = z("textarea");
    ta.value = exportMapJson(mapData);
    const copyJsonBtn = z("button", "sf-me__tbtn", "复制 JSON");
    const applyJsonBtn = z("button", "sf-me__tbtn is-primary", "导入并应用");
    const closeJsonBtn = z("button", "sf-me__tbtn", "关闭");
    for (const b of [copyJsonBtn, applyJsonBtn, closeJsonBtn]) b.type = "button";
    const modalBg = z(
      "div",
      "sf-me__modal-bg",
      z(
        "div",
        "sf-me__modal",
        z("h3", null, "地图 JSON 数据（可直接分享或版本管理）"),
        ta,
        z("div", "sf-me__modal-act", copyJsonBtn, applyJsonBtn, closeJsonBtn),
      ),
    );
    copyJsonBtn.addEventListener("click", () => {
      navigator.clipboard?.writeText(ta.value).then(() => showToast("已复制地图 JSON"));
    });
    applyJsonBtn.addEventListener("click", () => {
      try {
        pushUndo();
        mapData = importMapJson(ta.value);
        nameInput.value = mapData.name;
        selected = null;
        rebuildTerrain();
        refreshMapSelect();
        renderInspector();
        modalBg.remove();
        showToast(`已导入地图：${mapData.name}`);
      } catch (err) {
        showToast(`JSON 格式有误：${err?.message || "解析失败"}`);
      }
    });
    closeJsonBtn.addEventListener("click", () => modalBg.remove());
    modalBg.addEventListener("click", (ev) => {
      if (ev.target === modalBg) modalBg.remove();
    });
    el.appendChild(modalBg);
  });

  playBtn.addEventListener("click", () => {
    host?.audio?.ui?.("confirm");
    // 未保存的改动直接透传 mapData 进对局试玩；已保存的顺便记住 activeMapId
    if (!mapData.builtin) {
      mapData = saveCustomMap(mapData);
      setActiveMapId(mapData.id);
    } else {
      setActiveMapId(mapData.id);
    }
    onPlayTest?.(cloneMapData(mapData));
  });

  // ── 左侧工具栏 ──
  const toolBtns = new Map();
  const railEl = z("aside", "sf-me__rail", z("div", "sf-me__sec-lbl", "地形绘制工具"));
  function setTool(id) {
    tool = id;
    for (const [k, btn] of toolBtns) btn.classList.toggle("is-on", k === id);
    const meta = TOOLS.find((t) => t.id === id);
    if (meta) hintEl.textContent = meta.hint;
    canvas.style.cursor = id === "select" ? "default" : id === "erase" ? "not-allowed" : "crosshair";
  }
  for (const t of TOOLS) {
    const sw = z("span", "sf-me__swatch");
    sw.style.background = t.color;
    const btn = z("button", "sf-me__tool", sw, z("span", null, t.label), z("small", null, t.key));
    btn.type = "button";
    btn.addEventListener("click", () => {
      host?.audio?.ui?.("click");
      setTool(t.id);
    });
    toolBtns.set(t.id, btn);
    railEl.appendChild(btn);
  }
  railEl.appendChild(z("div", "sf-me__sec-lbl", "快速模板"));
  const loadClassicBtn = z("button", "sf-me__tool", z("span", null, "重置为经典峡谷"));
  const loadSkyBtn = z("button", "sf-me__tool", z("span", null, "载入云台机关原型"));
  const clearMechBtn = z("button", "sf-me__tool", z("span", null, "清空机关与高台"));
  for (const b of [loadClassicBtn, loadSkyBtn, clearMechBtn]) b.type = "button";
  loadClassicBtn.addEventListener("click", () => {
    pushUndo();
    const keepId = mapData.builtin ? "classic" : mapData.id;
    const keepName = mapData.builtin ? "星陨高原（经典）" : mapData.name;
    mapData = buildClassicBaseMap();
    mapData.id = keepId;
    mapData.name = keepName;
    mapData.builtin = keepId === "classic";
    nameInput.value = mapData.name;
    selected = null;
    rebuildTerrain();
    renderInspector();
    showToast("已重置为经典峡谷底座");
  });
  loadSkyBtn.addEventListener("click", () => {
    pushUndo();
    mapData = buildSkyPlateauMap();
    nameInput.value = mapData.name;
    selected = null;
    rebuildTerrain();
    refreshMapSelect();
    renderInspector();
    showToast("已载入云台机关原型");
  });
  clearMechBtn.addEventListener("click", () => {
    pushUndo();
    mapData.platforms = [];
    mapData.ramps = [];
    mapData.jumpPads = [];
    mapData.conveyors = [];
    selected = null;
    rebuildTerrain();
    renderInspector();
    showToast("已清空所有高台、斜坡、弹跳板与传送带");
  });
  railEl.append(loadClassicBtn, loadSkyBtn, clearMechBtn);

  // ── 右侧属性面板 ──
  const inspEl = z("aside", "sf-me__insp");
  function numField(label, val, step, min, max, onChange) {
    const inp = document.createElement("input");
    inp.type = "number";
    inp.step = String(step);
    inp.min = String(min);
    inp.max = String(max);
    inp.value = String(round1(val));
    inp.addEventListener("change", () => {
      const v = Math.max(min, Math.min(max, Number(inp.value) || 0));
      inp.value = String(round1(v));
      pushUndo();
      onChange(v);
      rebuildTerrain();
    });
    return z("label", "sf-me__field", z("span", null, label), inp);
  }

  function getSelectedItem() {
    if (!selected) return null;
    const arr =
      selected.kind === "platform"
        ? mapData.platforms
        : selected.kind === "ramp"
          ? mapData.ramps
          : selected.kind === "jumpPad"
            ? mapData.jumpPads
            : selected.kind === "conveyor"
              ? mapData.conveyors
              : selected.kind === "wall"
                ? mapData.walls
                : mapData.bushes;
    return arr?.[selected.idx] ?? null;
  }

  function deleteSelected() {
    if (!selected) return;
    pushUndo();
    if (selected.kind === "platform") mapData.platforms.splice(selected.idx, 1);
    else if (selected.kind === "ramp") mapData.ramps.splice(selected.idx, 1);
    else if (selected.kind === "jumpPad") mapData.jumpPads.splice(selected.idx, 1);
    else if (selected.kind === "conveyor") mapData.conveyors.splice(selected.idx, 1);
    else if (selected.kind === "wall") mapData.walls.splice(selected.idx, 1);
    else if (selected.kind === "bush") mapData.bushes.splice(selected.idx, 1);
    selected = null;
    rebuildTerrain();
    renderInspector();
  }

  function renderInspector() {
    inspEl.innerHTML = "";
    const item = getSelectedItem();
    if (item && selected) {
      const card = z("div", "sf-me__card");
      const titles = {
        platform: "高低差高台",
        ramp: "上坡斜坡",
        jumpPad: "单向弹跳板",
        conveyor: "定向传送带",
        wall: "墙体障碍",
        bush: "视野草丛",
      };
      card.appendChild(z("h4", null, `${titles[selected.kind]} #${selected.idx + 1}`));
      if (selected.kind === "platform") {
        card.appendChild(numField("高台高度 (m)", item.height, 0.2, 0.8, 5.0, (v) => (item.height = v)));
      } else if (selected.kind === "ramp") {
        card.appendChild(numField("坡道宽度 (m)", item.width, 0.4, 2.2, 12, (v) => (item.width = v)));
        card.appendChild(numField("起点高度 h0", item.h0, 0.2, 0, 5, (v) => (item.h0 = v)));
        card.appendChild(numField("终点高度 h1", item.h1, 0.2, 0.5, 5, (v) => (item.h1 = v)));
      } else if (selected.kind === "jumpPad") {
        card.appendChild(numField("触发半径 (m)", item.radius, 0.2, 1.4, 5, (v) => (item.radius = v)));
        card.appendChild(numField("抛物弧高 (m)", item.arcHeight, 0.4, 2.2, 10, (v) => (item.arcHeight = v)));
        card.appendChild(numField("单人冷却 (秒)", item.cooldown, 0.5, 1, 25, (v) => (item.cooldown = v)));
      } else if (selected.kind === "conveyor") {
        card.appendChild(numField("履带宽度 (m)", item.width, 0.4, 2, 10, (v) => (item.width = v)));
        card.appendChild(numField("推动速度 (m/s)", item.speed, 0.4, 1.2, 14, (v) => (item.speed = v)));
      }
      const delItemBtn = z("button", "sf-me__tbtn is-danger", "删除此对象 (Delete)");
      delItemBtn.type = "button";
      delItemBtn.addEventListener("click", deleteSelected);
      card.appendChild(delItemBtn);
      inspEl.appendChild(card);
    }

    const statsCard = z(
      "div",
      "sf-me__card",
      z("h4", null, "当前地图要素统计"),
      z(
        "div",
        "sf-me__stats",
        z("div", "sf-me__stat", z("span", null, "高台"), z("b", null, String(mapData.platforms.length))),
        z("div", "sf-me__stat", z("span", null, "斜坡"), z("b", null, String(mapData.ramps.length))),
        z("div", "sf-me__stat", z("span", null, "弹跳板"), z("b", null, String(mapData.jumpPads.length))),
        z("div", "sf-me__stat", z("span", null, "传送带"), z("b", null, String(mapData.conveyors.length))),
        z("div", "sf-me__stat", z("span", null, "墙体"), z("b", null, String(mapData.walls.length))),
        z("div", "sf-me__stat", z("span", null, "草丛"), z("b", null, String(mapData.bushes.length))),
      ),
    );
    const tipsCard = z(
      "div",
      "sf-me__card",
      z("h4", null, "立体地形规则说明"),
      z(
        "ul",
        "sf-me__tips",
        z("li", null, "高低差高台：高度差 > 0.72m 的崖边禁止步行跨越，寻路会自动绕行斜坡；位移与弹跳板可直接跃上。"),
        z("li", null, "上坡斜坡：将起点放在平地、终点伸入高台边缘即可无缝衔接通行。"),
        z("li", null, "弹跳板：英雄或小兵踩入圆盘即沿抛物线飞向落点，带独立冷却。"),
        z("li", null, "传送带：持续沿箭头方向推动站立单位，支持顺行加速或逆行减速。"),
        z("li", null, "操作：滚轮缩放，右键拖拽平移，Delete 删除选中对象。"),
      ),
    );
    inspEl.append(statsCard, tipsCard);
  }

  // ── 坐标换算 ──
  function getTransform() {
    const w = canvas.width || 1,
      h = canvas.height || 1,
      bound = mapData.bound || 52,
      scale = (Math.min(w, h) * 0.44 * zoom) / bound;
    return { cx: w * 0.5 - camX * scale, cy: h * 0.5 - camY * scale, scale };
  }
  function worldToPx(wx, wy) {
    const t = getTransform();
    return { x: t.cx + wx * t.scale, y: t.cy + wy * t.scale };
  }
  function pxToWorld(px, py) {
    const t = getTransform();
    let wx = (px - t.cx) / t.scale,
      wy = (py - t.cy) / t.scale;
    if (snapGrid) {
      wx = Math.round(wx);
      wy = Math.round(wy);
    } else {
      wx = round1(wx);
      wy = round1(wy);
    }
    const b = mapData.bound || 52;
    return { x: Math.max(-b, Math.min(b, wx)), y: Math.max(-b, Math.min(b, wy)) };
  }

  // ── 命中检测 ──
  function hitTest(wx, wy) {
    const pt = { x: wx, y: wy };
    // 1. 弹跳板（起点或落点）
    for (let i = mapData.jumpPads.length - 1; i >= 0; i--) {
      const jp = mapData.jumpPads[i];
      if (Math.hypot(wx - jp.pos.x, wy - jp.pos.y) <= Math.max(2.2, jp.radius)) {
        return { kind: "jumpPad", idx: i, handle: "pos" };
      }
      if (Math.hypot(wx - jp.target.x, wy - jp.target.y) <= 2.2) {
        return { kind: "jumpPad", idx: i, handle: "target" };
      }
    }
    // 2. 斜坡（端点或坡体）
    for (let i = mapData.ramps.length - 1; i >= 0; i--) {
      const rm = mapData.ramps[i];
      if (Math.hypot(wx - rm.from.x, wy - rm.from.y) <= 2.0) return { kind: "ramp", idx: i, handle: "from" };
      if (Math.hypot(wx - rm.to.x, wy - rm.to.y) <= 2.0) return { kind: "ramp", idx: i, handle: "to" };
      if (distToSeg(wx, wy, rm.from, rm.to) <= (rm.width || 4.8) * 0.55) return { kind: "ramp", idx: i, handle: "body" };
    }
    // 3. 传送带
    for (let i = mapData.conveyors.length - 1; i >= 0; i--) {
      const cv = mapData.conveyors[i];
      if (Math.hypot(wx - cv.from.x, wy - cv.from.y) <= 2.0) return { kind: "conveyor", idx: i, handle: "from" };
      if (Math.hypot(wx - cv.to.x, wy - cv.to.y) <= 2.0) return { kind: "conveyor", idx: i, handle: "to" };
      if (distToSeg(wx, wy, cv.from, cv.to) <= (cv.width || 4.2) * 0.55) return { kind: "conveyor", idx: i, handle: "body" };
    }
    // 4. 高台
    for (let i = mapData.platforms.length - 1; i >= 0; i--) {
      const pl = mapData.platforms[i];
      for (let vi = 0; vi < pl.poly.length; vi++) {
        if (Math.hypot(wx - pl.poly[vi].x, wy - pl.poly[vi].y) <= 1.8) {
          return { kind: "platform", idx: i, handle: "vertex", vi };
        }
      }
      if (yo(pt, pl.poly)) return { kind: "platform", idx: i, handle: "body" };
    }
    // 5. 墙体
    for (let i = mapData.walls.length - 1; i >= 0; i--) {
      if (yo(pt, mapData.walls[i])) return { kind: "wall", idx: i, handle: "body" };
    }
    // 6. 草丛
    for (let i = mapData.bushes.length - 1; i >= 0; i--) {
      if (yo(pt, mapData.bushes[i])) return { kind: "bush", idx: i, handle: "body" };
    }
    return null;
  }

  // ── 交互状态 ──
  let drag = null; // { mode: 'pan'|'draw'|'move', ... }
  function getCanvasPos(ev) {
    const r = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    return { x: (ev.clientX - r.left) * dpr, y: (ev.clientY - r.top) * dpr };
  }

  canvas.addEventListener("contextmenu", (ev) => ev.preventDefault());
  canvas.addEventListener("wheel", (ev) => {
    ev.preventDefault();
    const factor = ev.deltaY < 0 ? 1.12 : 0.89;
    zoom = Math.max(0.65, Math.min(3.5, zoom * factor));
  }, { passive: !1 });

  canvas.addEventListener("pointerdown", (ev) => {
    canvas.setPointerCapture(ev.pointerId);
    const cp = getCanvasPos(ev);
    if (ev.button === 1 || ev.button === 2) {
      drag = { mode: "pan", sx: cp.x, sy: cp.y, origCamX: camX, origCamY: camY };
      return;
    }
    const w = pxToWorld(cp.x, cp.y);
    if (tool === "erase") {
      const hit = hitTest(w.x, w.y);
      if (hit) {
        selected = { kind: hit.kind, idx: hit.idx };
        deleteSelected();
        showToast("已删除选中对象");
      }
      return;
    }
    if (tool === "select") {
      const hit = hitTest(w.x, w.y);
      if (hit) {
        selected = { kind: hit.kind, idx: hit.idx };
        renderInspector();
        pushUndo();
        drag = { mode: "move", hit, lastW: { ...w } };
      } else {
        selected = null;
        renderInspector();
      }
      return;
    }
    // 绘制模式
    drag = { mode: "draw", tool, startW: { ...w }, curW: { ...w } };
  });

  canvas.addEventListener("pointermove", (ev) => {
    const cp = getCanvasPos(ev);
    const w = pxToWorld(cp.x, cp.y);
    hoverWorld = w;
    const hVal = terrainCache.heightAt(w.x, w.y);
    hudBar.textContent = `坐标 (${w.x.toFixed(1)}, ${w.y.toFixed(1)}) · 高度 ${hVal.toFixed(2)}m · 缩放 ${Math.round(zoom * 100)}%`;

    if (!drag) return;
    if (drag.mode === "pan") {
      const t = getTransform();
      camX = drag.origCamX - (cp.x - drag.sx) / t.scale;
      camY = drag.origCamY - (cp.y - drag.sy) / t.scale;
      return;
    }
    if (drag.mode === "draw") {
      drag.curW = { ...w };
      return;
    }
    if (drag.mode === "move") {
      const dx = w.x - drag.lastW.x,
        dy = w.y - drag.lastW.y;
      if (dx === 0 && dy === 0) return;
      drag.lastW = { ...w };
      const { kind, idx, handle, vi } = drag.hit;
      if (kind === "jumpPad") {
        const jp = mapData.jumpPads[idx];
        if (handle === "target") ((jp.target.x = w.x), (jp.target.y = w.y));
        else {
          jp.pos.x = round1(jp.pos.x + dx);
          jp.pos.y = round1(jp.pos.y + dy);
          jp.target.x = round1(jp.target.x + dx);
          jp.target.y = round1(jp.target.y + dy);
        }
      } else if (kind === "ramp" || kind === "conveyor") {
        const obj = kind === "ramp" ? mapData.ramps[idx] : mapData.conveyors[idx];
        if (handle === "from") ((obj.from.x = w.x), (obj.from.y = w.y));
        else if (handle === "to") ((obj.to.x = w.x), (obj.to.y = w.y));
        else {
          obj.from.x = round1(obj.from.x + dx);
          obj.from.y = round1(obj.from.y + dy);
          obj.to.x = round1(obj.to.x + dx);
          obj.to.y = round1(obj.to.y + dy);
        }
      } else if (kind === "platform") {
        const pl = mapData.platforms[idx];
        if (handle === "vertex" && pl.poly[vi]) {
          pl.poly[vi].x = w.x;
          pl.poly[vi].y = w.y;
        } else {
          for (const p of pl.poly) ((p.x = round1(p.x + dx)), (p.y = round1(p.y + dy)));
        }
      } else if (kind === "wall" || kind === "bush") {
        const poly = kind === "wall" ? mapData.walls[idx] : mapData.bushes[idx];
        for (const p of poly) ((p.x = round1(p.x + dx)), (p.y = round1(p.y + dy)));
      }
      rebuildTerrain();
    }
  });

  canvas.addEventListener("pointerup", () => {
    if (!drag) return;
    if (drag.mode === "draw") {
      const a = drag.startW,
        b = drag.curW,
        dist = Math.hypot(b.x - a.x, b.y - a.y);
      if (dist >= 1.8) {
        pushUndo();
        const uid = Date.now().toString(36).slice(-4);
        if (drag.tool === "platform") {
          const poly = rectToPoly(a.x, a.y, b.x, b.y);
          mapData.platforms.push({ id: `plat_${uid}`, label: `高台 ${mapData.platforms.length + 1}`, height: 2.1, poly });
          selected = { kind: "platform", idx: mapData.platforms.length - 1 };
          if (mirrorSym) {
            mapData.platforms.push({
              id: `plat_${uid}_m`,
              label: `对称高台 ${mapData.platforms.length + 1}`,
              height: 2.1,
              poly: poly.map(mirrorPt),
            });
          }
        } else if (drag.tool === "ramp") {
          const hStart = terrainCache.elevationAt(a.x, a.y),
            hEnd = terrainCache.elevationAt(b.x, b.y) || 2.1;
          mapData.ramps.push({ id: `ramp_${uid}`, from: { ...a }, to: { ...b }, width: 4.8, h0: round1(hStart), h1: round1(Math.max(0.8, hEnd)) });
          selected = { kind: "ramp", idx: mapData.ramps.length - 1 };
          if (mirrorSym) {
            mapData.ramps.push({ id: `ramp_${uid}_m`, from: mirrorPt(a), to: mirrorPt(b), width: 4.8, h0: round1(hStart), h1: round1(Math.max(0.8, hEnd)) });
          }
        } else if (drag.tool === "jumpPad") {
          mapData.jumpPads.push({ id: `pad_${uid}`, pos: { ...a }, radius: 2.2, target: { ...b }, arcHeight: 5.2, cooldown: 5.0 });
          selected = { kind: "jumpPad", idx: mapData.jumpPads.length - 1 };
          if (mirrorSym) {
            mapData.jumpPads.push({ id: `pad_${uid}_m`, pos: mirrorPt(a), radius: 2.2, target: mirrorPt(b), arcHeight: 5.2, cooldown: 5.0 });
          }
        } else if (drag.tool === "conveyor") {
          mapData.conveyors.push({ id: `conv_${uid}`, from: { ...a }, to: { ...b }, width: 4.2, speed: 4.8 });
          selected = { kind: "conveyor", idx: mapData.conveyors.length - 1 };
          if (mirrorSym) {
            mapData.conveyors.push({ id: `conv_${uid}_m`, from: mirrorPt(a), to: mirrorPt(b), width: 4.2, speed: 4.8 });
          }
        } else if (drag.tool === "wall") {
          const poly = rectToPoly(a.x, a.y, b.x, b.y);
          mapData.walls.push(poly);
          selected = { kind: "wall", idx: mapData.walls.length - 1 };
          if (mirrorSym) mapData.walls.push(poly.map(mirrorPt));
        } else if (drag.tool === "bush") {
          const poly = rectToPoly(a.x, a.y, b.x, b.y);
          mapData.bushes.push(poly);
          selected = { kind: "bush", idx: mapData.bushes.length - 1 };
          if (mirrorSym) mapData.bushes.push(poly.map(mirrorPt));
        }
        rebuildTerrain();
        renderInspector();
      }
    }
    drag = null;
  });

  // ── 渲染循环 ──
  let rafId = 0,
    disposed = !1,
    animT = 0;

  function drawPoly(poly) {
    ctx.beginPath();
    poly.forEach((p, i) => {
      const q = worldToPx(p.x, p.y);
      i === 0 ? ctx.moveTo(q.x, q.y) : ctx.lineTo(q.x, q.y);
    });
    ctx.closePath();
  }

  function drawArrowStrip(from, to, width, fillCol, strokeCol, arrowCol, phase, isSel) {
    const a = worldToPx(from.x, from.y),
      b = worldToPx(to.x, to.y),
      dx = b.x - a.x,
      dy = b.y - a.y,
      len = Math.hypot(dx, dy) || 1,
      ang = Math.atan2(dy, dx),
      t = getTransform(),
      wPx = Math.max(8, width * t.scale);
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(ang);
    ctx.fillStyle = fillCol;
    ctx.strokeStyle = isSel ? "#5b46e8" : strokeCol;
    ctx.lineWidth = isSel ? 2.6 : 1.5;
    ctx.beginPath();
    ctx.roundRect(0, -wPx / 2, len, wPx, 4);
    ctx.fill();
    ctx.stroke();
    // 内部方向箭头
    ctx.strokeStyle = arrowCol;
    ctx.lineWidth = 2;
    const step = Math.max(12, wPx * 0.8),
      off = ((phase * step) % step + step) % step;
    for (let x = off; x < len - 6; x += step) {
      ctx.beginPath();
      ctx.moveTo(x - 4, -wPx * 0.28);
      ctx.lineTo(x + 4, 0);
      ctx.lineTo(x - 4, wPx * 0.28);
      ctx.stroke();
    }
    ctx.restore();
    if (isSel) {
      for (const p of [a, b]) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.strokeStyle = "#5b46e8";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  }

  function drawFrame() {
    if (disposed) return;
    rafId = window.requestAnimationFrame(drawFrame);
    animT += 0.016;
    const dpr = window.devicePixelRatio || 1;
    const cw = Math.max(1, Math.floor(canvas.clientWidth * dpr)),
      ch = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    ctx.clearRect(0, 0, cw, ch);
    const t = getTransform(),
      bound = mapData.bound || 52;

    // 地图底板
    const tl = worldToPx(-bound, -bound),
      br = worldToPx(bound, bound);
    ctx.fillStyle = "#d9e6cf";
    ctx.fillRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);

    // 网格线
    ctx.strokeStyle = "rgba(38, 52, 86, 0.08)";
    ctx.lineWidth = 1;
    const step = zoom > 1.4 ? 2 : 4;
    ctx.beginPath();
    for (let v = -bound; v <= bound; v += step) {
      const p0 = worldToPx(v, -bound), p1 = worldToPx(v, bound);
      ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y);
      const q0 = worldToPx(-bound, v), q1 = worldToPx(bound, v);
      ctx.moveTo(q0.x, q0.y); ctx.lineTo(q1.x, q1.y);
    }
    ctx.stroke();

    // 河道
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    mapData.river.forEach((p, i) => {
      const q = worldToPx(p.x, p.y);
      i === 0 ? ctx.moveTo(q.x, q.y) : ctx.lineTo(q.x, q.y);
    });
    ctx.strokeStyle = "rgba(86, 178, 224, 0.52)";
    ctx.lineWidth = mapData.riverWidth * t.scale;
    ctx.stroke();

    // 三条兵线道路
    for (const lane of [mapData.lanes.top, mapData.lanes.mid, mapData.lanes.bot]) {
      ctx.beginPath();
      lane.forEach((p, i) => {
        const q = worldToPx(p.x, p.y);
        i === 0 ? ctx.moveTo(q.x, q.y) : ctx.lineTo(q.x, q.y);
      });
      ctx.strokeStyle = "rgba(218, 200, 162, 0.85)";
      ctx.lineWidth = mapData.laneWidth * t.scale * 0.72;
      ctx.stroke();
    }
    ctx.restore();

    // 双方基地
    for (const base of mapData.bases) {
      drawPoly(base.area);
      ctx.fillStyle = base.team === 0 ? "rgba(59, 130, 246, 0.22)" : "rgba(239, 68, 68, 0.22)";
      ctx.fill();
      ctx.strokeStyle = base.team === 0 ? "#2563eb" : "#dc2626";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // 草丛
    mapData.bushes.forEach((poly, i) => {
      const isSel = selected?.kind === "bush" && selected.idx === i;
      drawPoly(poly);
      ctx.fillStyle = "rgba(84, 168, 72, 0.62)";
      ctx.fill();
      ctx.strokeStyle = isSel ? "#5b46e8" : "#2f7a2c";
      ctx.lineWidth = isSel ? 2.5 : 1.2;
      ctx.stroke();
    });

    // 墙体
    mapData.walls.forEach((poly, i) => {
      const isSel = selected?.kind === "wall" && selected.idx === i;
      drawPoly(poly);
      ctx.fillStyle = "rgba(44, 58, 86, 0.82)";
      ctx.fill();
      ctx.strokeStyle = isSel ? "#5b46e8" : "#1e293b";
      ctx.lineWidth = isSel ? 2.6 : 1.4;
      ctx.stroke();
    });

    // 高低差高台
    mapData.platforms.forEach((pl, i) => {
      const isSel = selected?.kind === "platform" && selected.idx === i;
      drawPoly(pl.poly);
      ctx.fillStyle = "rgba(139, 92, 246, 0.34)";
      ctx.fill();
      ctx.strokeStyle = isSel ? "#4c1d95" : "#6d28d9";
      ctx.lineWidth = isSel ? 3 : 2;
      ctx.stroke();
      const c = polyCenter(pl.poly),
        cp = worldToPx(c.x, c.y);
      ctx.fillStyle = "#2e1065";
      ctx.font = `800 ${Math.max(11, Math.round(12 * dpr))}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`高台 H=${(pl.height || 2).toFixed(1)}m`, cp.x, cp.y);
      if (isSel) {
        for (const v of pl.poly) {
          const vp = worldToPx(v.x, v.y);
          ctx.beginPath();
          ctx.arc(vp.x, vp.y, 5, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.fill();
          ctx.strokeStyle = "#5b46e8";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    });

    // 上坡斜坡
    mapData.ramps.forEach((rm, i) => {
      const isSel = selected?.kind === "ramp" && selected.idx === i;
      drawArrowStrip(rm.from, rm.to, rm.width || 4.8, "rgba(232, 194, 118, 0.86)", "#9a6c1c", "#ffffff", 0, isSel);
    });

    // 传送带
    mapData.conveyors.forEach((cv, i) => {
      const isSel = selected?.kind === "conveyor" && selected.idx === i;
      drawArrowStrip(cv.from, cv.to, cv.width || 4.2, "rgba(14, 165, 233, 0.56)", "#0369a1", "#e0f7ff", animT * (cv.speed || 4.6) * 0.32, isSel);
    });

    // 弹跳板
    mapData.jumpPads.forEach((jp, i) => {
      const isSel = selected?.kind === "jumpPad" && selected.idx === i;
      const p0 = worldToPx(jp.pos.x, jp.pos.y),
        p1 = worldToPx(jp.target.x, jp.target.y),
        rPx = Math.max(7, (jp.radius || 2.2) * t.scale);
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.strokeStyle = isSel ? "#5b46e8" : "#d97706";
      ctx.lineWidth = isSel ? 2.6 : 1.8;
      ctx.stroke();
      ctx.restore();
      // 落点圈
      ctx.beginPath();
      ctx.arc(p1.x, p1.y, rPx * 0.72, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(251, 191, 36, 0.22)";
      ctx.fill();
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // 起跳板
      ctx.beginPath();
      ctx.arc(p0.x, p0.y, rPx, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(245, 158, 11, 0.82)";
      ctx.fill();
      ctx.strokeStyle = isSel ? "#5b46e8" : "#78350f";
      ctx.lineWidth = isSel ? 2.8 : 1.8;
      ctx.stroke();
    });

    // 防御塔与野怪参考点
    for (const tw of mapData.towers) {
      const q = worldToPx(tw.pos.x, tw.pos.y);
      ctx.fillStyle = tw.team === 0 ? "#2563eb" : "#dc2626";
      ctx.fillRect(q.x - 4.5, q.y - 4.5, 9, 9);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(q.x - 4.5, q.y - 4.5, 9, 9);
    }
    for (const cp of mapData.camps) {
      const q = worldToPx(cp.pos.x, cp.pos.y);
      ctx.beginPath();
      ctx.arc(q.x, q.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#9333ea";
      ctx.fill();
    }

    // 绘制中实时预览（含中心对称镜像虚影）
    if (drag?.mode === "draw") {
      const pairs = mirrorSym
        ? [
            [drag.startW, drag.curW],
            [mirrorPt(drag.startW), mirrorPt(drag.curW)],
          ]
        : [[drag.startW, drag.curW]];
      ctx.save();
      ctx.globalAlpha = 0.7;
      for (const [a, b] of pairs) {
        if (drag.tool === "platform" || drag.tool === "wall" || drag.tool === "bush") {
          drawPoly(rectToPoly(a.x, a.y, b.x, b.y));
          ctx.fillStyle =
            drag.tool === "platform"
              ? "rgba(139, 92, 246, 0.45)"
              : drag.tool === "wall"
                ? "rgba(30, 41, 59, 0.65)"
                : "rgba(34, 197, 94, 0.5)";
          ctx.fill();
          ctx.strokeStyle = "#5b46e8";
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (drag.tool === "ramp") {
          drawArrowStrip(a, b, 4.8, "rgba(232, 194, 118, 0.85)", "#5b46e8", "#ffffff", 0, !0);
        } else if (drag.tool === "conveyor") {
          drawArrowStrip(a, b, 4.2, "rgba(14, 165, 233, 0.65)", "#5b46e8", "#ffffff", animT * 1.4, !0);
        } else if (drag.tool === "jumpPad") {
          const p0 = worldToPx(a.x, a.y), p1 = worldToPx(b.x, b.y);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = "#d97706";
          ctx.lineWidth = 2.4;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(p0.x, p0.y, 2.2 * t.scale, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(245, 158, 11, 0.8)";
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // 外框边界
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.strokeRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
  }

  const onKeyDown = (ev) => {
    if (ev.target && (ev.target.tagName === "INPUT" || ev.target.tagName === "TEXTAREA" || ev.target.tagName === "SELECT")) return;
    if (ev.key === "Delete" || ev.key === "Backspace") {
      if (selected) {
        ev.preventDefault();
        deleteSelected();
      }
    } else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") {
      ev.preventDefault();
      undoBtn.click();
    } else {
      const hit = TOOLS.find((t) => t.key.toLowerCase() === ev.key.toLowerCase());
      if (hit) setTool(hit.id);
    }
  };
  window.addEventListener("keydown", onKeyDown);

  const el = z(
    "div",
    "sf-screen sf-me",
    z(
      "header",
      "sf-me__top",
      backBtn,
      z("h2", "sf-me__title", "地图编辑器"),
      mapSelect,
      nameInput,
      undoBtn,
      redoBtn,
      mirrorBtn,
      snapBtn,
      z("div", "sf-me__spacer"),
      copyBtn,
      saveBtn,
      delBtn,
      jsonBtn,
      playBtn,
    ),
    z("div", "sf-me__body", railEl, z("div", "sf-me__stage", canvas, hintEl, hudBar, toastEl), inspEl),
  );

  setTool("select");
  syncUndoBtns();
  refreshMapSelect();
  renderInspector();
  rafId = window.requestAnimationFrame(drawFrame);

  return {
    el,
    freeze() {},
    dispose() {
      disposed = !0;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(toastTimer);
      window.removeEventListener("keydown", onKeyDown);
    },
  };
}
