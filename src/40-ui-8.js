// 40-ui-8.js — ui｜24 个顶层语句｜68KB
// 对应 game.pretty.js 第 74451–76275 行
// 关键内容：
//   AG                    商店
//   RG                    上沿的金色星轨线：中间亮，向两侧渐隐 */
//   IG                    被动：${s.passive.name}
//   PG                    比分牌：贴着屏幕上沿的倒梯形，左蓝右红，中间垂下一块计
//   DG                    我方已推掉的塔
//   zG                    对局结束：收起操作类部件，把画面留给终局演出与结算页
//
// 由 tools/split.mjs 自动生成；手改后若重新生成会被覆盖。
import { Nh, Se, kr, z0 } from './02-data.js';
import { Hf, Jn, M0, Sf, T0, W8, Zn, _e, j8, po, qx, ro, z, zi } from './32-ui.js';
import { BB, IB, Ia, UB, Yh, ek, ln, u4 } from './33-data-2.js';
import { Ar, Po, T3, Tf, Vt, Zh, descHtml, fk, ks, lH, ny } from './34-ui-2.js';
import { Ef, Vn, a$, br, c$, e$, gk, i$, is, l$, o$, u$, uo, vo } from './36-ui-4.js';
import { A$, D$, E$, N$, p$ } from './37-ui-5.js';
import { fG, oG } from './38-ui-6.js';
import { kartAnimDur, kartSpec, lookId } from './47-kart.js';
import { openCodex } from './48-codex.js';
import { traitIcon } from './48-item-icons.js';
import { Ak, EG, Ek, Gf, K2, M1, MG, Rk, SG, TG, Tk, X2, Y2, Yd, Z4, _G, bG, getBuildsInto, getHeroBuilds, kG, mG, q2, renderCraftingTree, wG, yG } from './39-ui-7.js';
import { ICON_EXIT_FULLSCREEN, ICON_FULLSCREEN, TOUCH_SCALE_MAP, canFullscreen, isFullscreen, onFullscreenChange, toggleFullscreen } from './49-mobile.js';

function AG(n) {
  Zn("sf-hud-shop", _G);
  const { host: t } = n,
    e = (Tt) => ln[Tt];
  let s = !1,
    i = "recommend",
    a = null,
    o = null,
    r = [],
    l = "",
    c = null;
  const f = z("button", "sf-hud__shopbtn", _e(Vt("shop")), z("span", "sf-hud__key", "P"));
  ((f.type = "button"),
    (f.tabIndex = -1),
    (f.dataset.sfSnd = "click"),
    f.setAttribute("aria-label", "商店"),
    f.addEventListener("click", () => n.actions.toggleShop()));
  const d = is(f, "is-open"),
    h = is(f, "is-ready"),
    u = is(f, "is-saving"),
    m = br(f, "--p", 0.01),
    x = ro(null),
    p = z("span", "sf-hud__quick-name"),
    g = z("span", "sf-num"),
    y = z(
      "button",
      "sf-hud__quick",
      x,
      z(
        "span",
        "sf-hud__quick-text",
        z("span", "sf-hud__quick-tag", "推荐 · 可购买"),
        z("span", "sf-hud__quick-price", _e(Vt("gold")), p, g),
      ),
    );
  ((y.type = "button"),
    (y.tabIndex = -1),
    y.addEventListener("click", () => {
      c && n.actions.buy(c);
    }));
  const v = is(y, "is-on"),
    _ = ro(null),
    k = z("span", "sf-hud__autobuy-ico", _e(Vt("info"))),
    M = z("span", "sf-hud__autobuy-tag"),
    S = z("span", "sf-hud__autobuy-name"),
    b = z("div", "sf-hud__autobuy", _, k, z("span", "sf-hud__autobuy-text", M, S));
  (b.setAttribute("role", "status"), b.setAttribute("aria-live", "polite"));
  const w = [];
  let T = null,
    E = 0,
    A = 0;
  function C(Tt, Zt) {
    ((T = Tt),
      (E = Zt),
      (A = 0),
      (_.hidden = Tt.itemId === null),
      (k.hidden = Tt.itemId !== null),
      Tt.itemId && ((_.innerHTML = Po(Tt.itemId)), _.classList.remove("sf-slot--empty")),
      (M.textContent = Tt.tag),
      (S.textContent = Tt.text),
      (S.hidden = Tt.text === ""),
      b.classList.toggle("is-warn", Tt.warn),
      b.classList.remove("is-out"),
      uo(b, "is-on"),
      R(),
      F());
  }
  function R() {
    if (!s) {
      b.parentElement !== L && L.appendChild(b);
      return;
    }
    b.parentElement !== B && B.appendChild(b);
    const Tt = U.offsetTop,
      Zt = b.offsetHeight || 46;
    ((B.style.top = `${Math.max(0, Math.round(Tt - Zt - 8))}px`), B.classList.toggle("is-off", Tt < Zt + 12));
  }
  function I(Tt) {
    for (w.push(Tt); w.length > 3;) w.shift();
  }
  function P(Tt) {
    if (!T) {
      const ce = w.shift();
      ce && C(ce, Tt);
      return;
    }
    if (A > 0) {
      Tt >= A && ((A = 0), (T = null), b.classList.remove("is-on", "is-out"), F());
      return;
    }
    const Zt = Tt - E,
      be = w.length > 0 && Zt >= SG ? w.shift() : void 0;
    be ? C(be, Tt) : Zt >= Y2 && (b.classList.add("is-out"), (A = Tt + TG));
  }
  function F() {
    v(c !== null && T === null);
  }
  const L = z("div", "sf-hud__shopbar", f, y, b),
    B = z("div", "sf-hud__shop-dock"),
    G = W8({
      tabs: wG.map((Tt) => ({ id: Tt, label: u4[Tt] })),
      value: i,
      onChange: (Tt) => {
        ((i = Tt), (a = null), ft());
      },
    }),
    q = j8({
      value: n.me.autoBuy === !0,
      label: "自动出装",
      onChange: (Tt) => {
        n.state.over ||
          (t.command({ type: "autoBuy", enabled: Tt }), t.updateSettings({ autoBuy: Tt }), Ue());
      },
    }),
    et = z("span", "sf-hud__shop-auto-hint"),
    ct = vo(et),
    rt = z("div", "sf-hud__shop-auto", z("span", "sf-hud__shop-auto-row", "自动出装", q.el), et);
  ((rt.dataset.sfSnd = "click"), rt.addEventListener("click", () => q.flip()));
  const mt = is(rt, "is-on"),
    nt = is(rt, "is-warn");
  let H = null,
    st = !1,
    tt = !1;
  const it = z("b", "sf-num", "0"),
    D = Vn(it),
    Q = T0({
      icon: Vt("close"),
      label: "关闭商店",
      quiet: !0,
      sound: "back",
      onClick: () => n.actions.setShop(!1),
    }),
    $ = z(
      "header",
      "sf-hud__shop-head",
      z("h2", "sf-hud__shop-title sf-metal", "商店"),
      G.el,
      rt,
      z("span", "sf-hud__chip sf-hud__shop-gold", _e(Vt("gold")), it),
      Q,
    ),
    ut = z("b", "sf-num"),
    N = z("span", "sf-hud__shop-steps"),
    J = z("small"),
    Z = z(
      "div",
      "sf-hud__shop-prog",
      z("span", "sf-hud__shop-prog-who", z("b", null, z0(n.me.heroId)), " 的推荐出装"),
      z("span", "sf-hud__shop-prog-n", "已买 ", ut, J),
      N,
    ),
    presetBar = z("div", "sf-hud__preset-bar"),
    fountainBar = z("div", "sf-hud__shop-fountain"),
    ot = z("div", "sf-hud__shop-grid"),
    j = z("div", "sf-hud__shop-list sf-scroll", Z, presetBar, fountainBar, ot),
    at = z("aside", "sf-hud__shop-detail"),
    Rt = [],
    kt = z("div", "sf-hud__shop-slots");
  fountainBar.hidden = !0;
  let shopDragFrom = -1;
  const canSwapIdx = (from, to) => {
    if (from < 0 || to < 0 || from === to) return !1;
    const aId = n.me.items[from],
      bId = n.me.items[to];
    if (!aId && !bId) return !1;
    if (to === 6 && aId && ln[aId].category !== "consumable") return !1;
    if (from === 6 && bId && ln[bId].category !== "consumable") return !1;
    return !0;
  };
  const clearShopDrag = () => {
    shopDragFrom = -1;
    for (const el of Rt) el.classList.remove("is-drag", "is-drop-ok", "is-drop-no");
  };
  for (let Tt = 0; Tt < n.me.items.length; Tt++) {
    const Zt = ro(null, { button: !0, cls: Tt === 6 ? "is-cons" : "" });
    ((Zt.dataset.sfSnd = "select"),
      Zt.addEventListener("click", () => {
        n.me.items[Tt] && ((a = { kind: "inv", index: Tt }), Ue());
      }),
      Zt.addEventListener("dragstart", (ev) => {
        if (!n.me.items[Tt]) {
          ev.preventDefault();
          return;
        }
        shopDragFrom = Tt;
        Zt.classList.add("is-drag");
        if (ev.dataTransfer) {
          ev.dataTransfer.effectAllowed = "move";
          ev.dataTransfer.setData("text/plain", String(Tt));
        }
      }),
      Zt.addEventListener("dragover", (ev) => {
        if (shopDragFrom < 0 || shopDragFrom === Tt) return;
        ev.preventDefault();
        const ok = canSwapIdx(shopDragFrom, Tt);
        if (ev.dataTransfer) ev.dataTransfer.dropEffect = ok ? "move" : "none";
        Zt.classList.toggle("is-drop-ok", ok);
        Zt.classList.toggle("is-drop-no", !ok);
      }),
      Zt.addEventListener("dragleave", () => {
        Zt.classList.remove("is-drop-ok", "is-drop-no");
      }),
      Zt.addEventListener("drop", (ev) => {
        ev.preventDefault();
        const from = shopDragFrom;
        clearShopDrag();
        if (from >= 0 && from !== Tt) {
          n.actions.swapItem(from, Tt) && a?.kind === "inv" && (a = { kind: "inv", index: Tt });
        }
      }),
      Zt.addEventListener("dragend", clearShopDrag),
      Rt.push(Zt),
      kt.appendChild(Zt));
  }
  const undoLbl = z("span", "sf-hud__shop-undo-lbl", "撤回"),
    undoBtn = z("button", "sf-hud__shop-undo", _e(Vt("undo")), undoLbl);
  ((undoBtn.type = "button"),
    (undoBtn.disabled = !0),
    (undoBtn.dataset.sfSnd = "none"),
    undoBtn.setAttribute("aria-label", "撤回购买"),
    undoBtn.addEventListener("click", () => {
      n.actions.undo();
    }));
  const autoConsToggle = j8({
      value: n.me.autoBuyCons === !0,
      label: "自动买消耗品",
      onChange: (Tt) => {
        if (n.state.over) return;
        t.command({ type: "autoBuyCons", enabled: Tt });
        const last = n.me.lastConsId && ln[n.me.lastConsId] ? ln[n.me.lastConsId].name : null;
        n.toast(
          Tt
            ? last
              ? `自动买消耗品已开启：回泉水自动补满 ${last}`
              : "自动买消耗品已开启：购买任意消耗品后将自动记录"
            : "自动买消耗品已关闭",
          Tt ? "good" : "info",
        );
        Ue();
      },
    }),
    autoConsHint = z("span", "sf-hud__shop-autocons-hint"),
    autoConsHintSet = vo(autoConsHint),
    autoConsBox = z(
      "div",
      "sf-hud__shop-autocons",
      z("span", "sf-hud__shop-autocons-row", "自动买消耗品", autoConsToggle.el),
      autoConsHint,
    );
  ((autoConsBox.dataset.sfSnd = "click"),
    autoConsBox.addEventListener("click", () => autoConsToggle.flip()));
  const autoConsOnCls = is(autoConsBox, "is-on"),
    autoConsWarnCls = is(autoConsBox, "is-warn"),
    shopTools = z("div", "sf-hud__shop-tools", undoBtn, autoConsBox),
    V = z(
      "footer",
      "sf-hud__shop-inv",
      z("h3", "sf-heading", "我的装备"),
      kt,
      shopTools,
      z("span", "sf-hud__shop-hint", `拖装备可换格位（G 格专属消耗品）；点选出售返 ${Math.round(Yh * 100)}%`),
    ),
    U = z("div", "sf-hud__shop-panel sf-panel", $, z("div", "sf-hud__shop-body", j, at), V);
  (U.setAttribute("role", "dialog"), U.setAttribute("aria-label", "商店"));
  const ht = z("div", "sf-hud__shop", U, B);
  ht.addEventListener("pointerdown", (Tt) => {
    Tt.target === ht && n.actions.setShop(!1);
  });
  function lt(Tt, Zt) {
    return Tt.buyId ? Tt.buyId : ln[Tt.finalId].category === "boots" ? (Ak(Zt) ?? Tt.finalId) : Tt.finalId;
  }
  let O = null,
    Y = 0;
  function gt(Tt, Zt, be) {
    const ce = e(Zt),
      Ze = ro(Po(Zt)),
      hs = z("span", "sf-hud__card-name", ce.name),
      gi = z("span", "sf-hud__card-brief", Z4(ce)),
      js = z("b", "sf-num"),
      qs = z("span", "sf-hud__card-tag"),
      Re = be ? [z("i"), z("i")] : null,
      Oe = z(
        "button",
        "sf-hud__card",
        z(
          "span",
          "sf-hud__card-top",
          Tt > 0 ? z("span", "sf-hud__card-no sf-num", String(Tt)) : null,
          Ze,
          Re ? z("span", "sf-hud__card-dots", ...Re) : null,
        ),
        hs,
        gi,
        z("span", "sf-hud__card-price", _e(Vt("gold")), js),
        qs,
      );
    ((Oe.type = "button"), (Oe.dataset.sfSnd = "select"), (Oe.dataset.item = Zt));
    const X = {
      el: Oe,
      order: Tt,
      id: Zt,
      slot: Ze,
      name: hs,
      brief: gi,
      price: js,
      tag: qs,
      dots: Re,
      autoUntil: 0,
    };
    return (
      Oe.addEventListener("click", () => {
        const vt = performance.now(),
          St = O === X && vt - Y < EG;
        if (((O = X), (Y = St ? 0 : vt), St)) {
          const Et = X.order > 0 ? (Yd(n.me)[X.order - 1]?.buyId ?? null) : X.id;
          Et && n.actions.buy(Et);
          return;
        }
        ((a = X.order > 0 ? { kind: "card", order: X.order } : { kind: "shop", id: X.id }), Ue());
      }),
      ot.appendChild(Oe),
      X
    );
  }
  let lastPresetKey = "";
  function syncPresetBar(Tt) {
    const builds = getHeroBuilds(Tt.heroId);
    const show = i === "recommend" && builds.length > 1;
    presetBar.hidden = !show;
    if (!show) return;
    const cur = Number.isInteger(Tt.buildIdx) && Tt.buildIdx >= 0 && Tt.buildIdx < builds.length ? Tt.buildIdx : 0;
    const key = `${Tt.heroId}|${cur}`;
    if (key === lastPresetKey) return;
    lastPresetKey = key;
    presetBar.textContent = "";
    builds.forEach((b, idx) => {
      const btn = z("button", `sf-hud__preset-btn${idx === cur ? " is-on" : ""}`, b.name);
      btn.type = "button";
      btn.dataset.sfSnd = "click";
      btn.addEventListener("click", () => {
        if (idx === cur || n.state.over) return;
        t.command({ type: "setBuild", index: idx });
        Tt.buildIdx = idx;
        ve = "";
        a = null;
        lastPresetKey = "";
        ft();
        Wf(Tt);
      });
      presetBar.appendChild(btn);
    });
  }
  const CONS_GROUPS = ["零食补给", "提神烟草", "酒水猛灌", "猛药针剂", "野区专用", "致幻野菌"],
    CONS_TIERS = { 1: "小件", 2: "中件", 3: "大件" };
  function ft() {
    const Tt = n.me;
    if (((ot.textContent = ""), (r = []), (O = null), syncPresetBar(Tt), i === "recommend")) {
      fountainBar.hidden = !0;
      for (const Zt of Yd(Tt)) r.push(gt(Zt.order, lt(Zt, Tt), ln[Zt.finalId].category === "boots"));
    } else if (i === "consumable") {
      fountainBar.hidden = !1;
      const allCons = IB.filter((be) => be.category === "consumable" && !be.noBuy);
      const groups = new Map();
      for (const grp of CONS_GROUPS) groups.set(grp, []);
      for (const be of allCons) {
        const gname = be.group || "其他消耗品";
        if (!groups.has(gname)) groups.set(gname, []);
        groups.get(gname).push(be);
      }
      for (const [gname, list] of groups) {
        if (!list.length) continue;
        list.sort((a0, b0) => (a0.tier || 1) - (b0.tier || 1) || a0.cost - b0.cost);
        ot.appendChild(z("div", "sf-hud__shop-group", gname));
        for (const be of list) r.push(gt(0, be.id, !1));
      }
    } else {
      fountainBar.hidden = !0;
      const Zt = IB.filter((be) => be.category === i && !be.noBuy).sort((be, ce) => be.cost - ce.cost);
      for (const be of Zt) r.push(gt(0, be.id, !1));
    }
    ((!a || a.kind !== "inv") && (a = _t(Tt)), (j.scrollTop = 0), Ue());
  }
  function _t(Tt) {
    if (i === "recommend") {
      const Zt = Yd(Tt),
        be = Zt.find((ce) => ce.next) ?? Zt.find((ce) => ce.stage !== "done") ?? Zt[0];
      return be ? { kind: "card", order: be.order } : null;
    }
    return r[0] ? { kind: "shop", id: r[0].id } : null;
  }
  function Dt(Tt, Zt) {
    if (!a) return null;
    if (a.kind === "inv") {
      const ce = Tt.items[a.index];
      return ce ? { id: ce, kind: "inv", title: "我的装备", star: !1, invIndex: a.index } : null;
    }
    if (a.kind === "card") {
      const ce = Zt?.[a.order - 1];
      if (!ce) return null;
      if (!ce.buyId) return { id: lt(ce, Tt), kind: "own", title: "已买", star: !1, invIndex: -1 };
      const Ze = ce.stage === "base" && ce.baseId ? `已有${K2(ce.baseId)} · 稍后升级` : `第 ${ce.order} 件`;
      return {
        id: ce.buyId,
        kind: "buy",
        title: ce.next ? (ce.stage === "base" ? "下一件 · 升级" : "下一件") : Ze,
        star: ce.next,
        invIndex: -1,
      };
    }
    const be = X2(Tt) === a.id;
    return { id: a.id, kind: "buy", title: be ? "下一件" : kG[e(a.id).category], star: be, invIndex: -1 };
  }
  let zt = null,
    Ot = null,
    Jt = null,
    ue = null,
    Kt = null,
    Ie = null,
    xt = null,
    undoDetBtn = null,
    undoDetLbl = null;
  function qt(Tt) {
    if (((at.textContent = ""), (Ot = Jt = ue = Kt = Ie = xt = undoDetBtn = undoDetLbl = null), (zt = Tt), !Tt)) {
      at.appendChild(z("div", "sf-hud__dt-empty", "选择一件装备查看详情"));
      return;
    }
    const Zt = e(Tt.id),
      be = Tt.id,
      ce = z(
        "div",
        `sf-hud__dt-title${Tt.star ? " is-next" : ""}`,
        Tt.star ? _e(Vt("star")) : Tt.kind === "own" ? _e(Vt("check")) : null,
        Tt.title,
      ),
      Ze = z(
        "div",
        "sf-hud__dt-meta",
        Zt.category === "consumable"
          ? z("span", "sf-badge", CONS_TIERS[Zt.tier || 1] || "小件")
          : z("span", "sf-badge sf-badge--mute", u4[Zt.category]),
        Zt.category === "consumable" && Zt.group
          ? z("span", "sf-badge sf-badge--mute", Zt.group)
          : null,
        Zt.category === "consumable"
          ? z("span", "sf-badge sf-badge--mute", `最多带 ${Zt.stack || 1} 个`)
          : null,
        Zt.category === "boots"
          ? z("span", `sf-badge${Zt.tier === 2 ? "" : " sf-badge--mute"}`, MG[Zt.tier])
          : null,
      ),
      hs = z("b", "sf-num");
    Kt = hs;
    const gi = z(
        "div",
        "sf-hud__dt-head",
        ro(Po(be)),
        z("div", "sf-hud__dt-headtext", z("div", "sf-hud__dt-name", Zt.name), Ze),
        Tt.kind === "buy" ? z("span", "sf-hud__dt-price", _e(Vt("gold")), hs) : null,
      ),
      js = z("div", "sf-hud__dt-stats");
    // 属性行：小图标 + 术语 + 数值。术语一律用属性表的原词（物攻/护甲/冷却缩减），
    // 不写"一点点暴击率"这种话——玩家要的是能算的数字。
    for (const Re of ek(Zt.stats)) {
      const gi2 = z("i", "sf-dt-ico");
      gi2.innerHTML = traitIcon(Re.key);
      js.appendChild(
        z("span", "sf-hud__dt-stat", gi2, z("span", "sf-dt-k", Re.label), z("b", "sf-num sf-dt-v", Re.value)),
      );
    }
    // 每一块都是独立小面板 + 一行极小的分区标签，和 BaBao 的信息卡一个读法：
    // 先看标签知道这是什么，再看内容。空块不渲染，不留空白。
    const sec = (cls, label, ...kids) =>
      z("div", `sf-hud__dt-sec ${cls}`, z("div", "sf-dt-label", label), ...kids);
    // 被动/主动说明走语义渲染（34-ui-2 的 descHtml）：属性词上色挂图标、数字继承属性色。
    // 这里早先是 z("p", cls, 纯文本)，所以 t-* 的配色规则一条都吃不到——面板里是一整段灰字。
    const dsc = (txt) => {
      const el = z("p", "sf-hud__dt-p");
      el.innerHTML = descHtml(txt);
      return el;
    };
    // 消耗品没有常驻属性，属性块会空着——空块不渲染
    const qs = z(
      "div",
      "sf-hud__dt-body sf-scroll",
      ...(js.childElementCount ? [sec("is-stats", "属性", js)] : []),
    );
    if (Zt.passive)
      qs.appendChild(
        sec("is-passive", "被动", z("b", "sf-hud__dt-h", Zt.passive.name), dsc(Zt.passive.desc)),
      );
    // 主动装备是"多一个技能"，所以冷却也要写清楚——它是计价的一部分。
    if (Zt.active)
      qs.appendChild(
        sec(
          "is-active",
          "主动",
          z(
            "b",
            "sf-hud__dt-h",
            Zt.active.name,
            Zt.category === "consumable" ? null : z("span", "sf-hud__dt-active-cd sf-num", `冷却 ${Zt.active.cd} 秒`),
          ),
          dsc(Zt.active.desc),
          z(
            "small",
            "sf-hud__dt-tip",
            Zt.category === "consumable"
              ? "只能在泉水购买；买的第一件放进消耗品格按 G 快用，也可拖进 1~6 格"
              : "装备栏按数字键 1~6 或直接点格子，拖装备可换键位顺序",
          ),
        ),
      );
    // 没有被动/主动的装备不写"无"——缺席就是默认，多一行字只会把面板撑高
    // 交互式装备合成树：点小件/中件可直接切过去购买
    if (Zt.from && Zt.from.length) {
      const treeEl = renderCraftingTree(
        be,
        n.me,
        (cid) => {
          a = { kind: "shop", id: cid };
          Ue();
        },
        be,
      );
      treeEl && qs.appendChild(sec("is-build", "合成树（点小件可直接买）", treeEl));
    }
    // 向上可合成列表：小件/中件点一下就能看能合什么大件
    const intoIds = getBuildsInto(be);
    if (intoIds.length) {
      const intoWrap = z("div", "sf-into");
      for (const upId of intoIds) {
        const upItem = ln[upId];
        if (!upItem) continue;
        const btn = z(
          "button",
          "sf-into__btn",
          ro(Po(upId)),
          z("span", null, upItem.name),
          z("b", null, String(Gf(n.me, upId))),
        );
        btn.type = "button";
        btn.dataset.sfSnd = "select";
        btn.addEventListener("click", () => {
          a = { kind: "shop", id: upId };
          Ue();
        });
        intoWrap.appendChild(btn);
      }
      intoWrap.childElementCount && qs.appendChild(sec("is-build", "可合成", intoWrap));
    }
    if (
      ((Ot = z("div", "sf-hud__dt-note")),
      at.append(ce, gi, qs, Ot),
      Tt.kind === "own")
    ) {
      at.appendChild(z("div", "sf-hud__dt-owned", _e(Vt("check")), "已经在装备栏里了"));
      return;
    }
    if (Tt.kind === "inv") {
      const Re = Tt.invIndex;
      undoDetBtn = po({
        label: "全额撤回",
        icon: Vt("undo"),
        variant: "primary",
        block: !0,
        sound: "none",
        onClick: () => n.actions.undo(),
      });
      undoDetBtn.hidden = !0;
      undoDetLbl = undoDetBtn.querySelector(".sf-btn__label");
      Ie = po({
        label: "出售",
        icon: Vt("gold"),
        variant: "danger",
        block: !0,
        sound: "none",
        onClick: () => {
          const Oe = n.me.autoBuy === !0;
          (n.actions.sell(Re), Oe && n.me.autoBuy !== !0 && (tt = !0));
        },
      });
      ((xt = Ie.querySelector(".sf-btn__label")),
        at.appendChild(z("div", "sf-hud__dt-actions", undoDetBtn, Ie)));
      return;
    } else
      ((ue = z("span", "sf-hud__dt-save-text sf-num")),
        (Jt = z("div", "sf-hud__dt-save", "金币", z("span", "sf-hud__dt-save-bar", z("i")), ue)),
        at.appendChild(Jt),
        (Ie = po({
          label: "购买",
          icon: Vt("gold"),
          variant: "primary",
          block: !0,
          sound: "none",
          onClick: () => n.actions.buy(be),
        })),
        (Ie.style.pointerEvents = "auto"),
        Ie.appendChild(z("span", "sf-hud__key", "回车")));
    ((xt = Ie.querySelector(".sf-btn__label")), at.appendChild(Ie));
  }
  function te(Tt) {
    const Zt = zt;
    if (!Zt || !Ot) return;
    const be = Ot;
    if (((be.textContent = ""), (be.className = "sf-hud__dt-note"), Zt.kind === "own" || !Ie || !xt)) return;
    if (Zt.kind === "inv") {
      const cnt = Math.max(1, Tt.rt?.itemN?.[Zt.invIndex] ?? 0),
        qs = Ek(Zt.id) * cnt,
        inFnt = Tt.inFountain !== !1 || !Tt.alive,
        topUndo = inFnt && Tt.shopUndo?.length ? Tt.shopUndo[Tt.shopUndo.length - 1] : null,
        canUndoSlot = !!topUndo && topUndo.slot === Zt.invIndex && topUndo.itemId === Zt.id;
      if (undoDetBtn && undoDetLbl) {
        undoDetBtn.hidden = !canUndoSlot;
        canUndoSlot && (undoDetLbl.textContent = `全额撤回 +${topUndo.spent}`);
      }
      (canUndoSlot
        ? (be.classList.add("is-good"),
          be.append("刚在泉水购买且未使用，可全额撤回返还 ", z("b", "sf-num sf-gold", String(topUndo.spent)), " 金币"))
        : Tt.autoBuy && Tk(Tt.heroId, Zt.id, Tt)
          ? (be.classList.add("is-warn"), be.append("这是推荐装备：卖掉后本局自动出装会关闭"))
          : be.append("出售后返还 ", z("b", "sf-num sf-gold", String(qs)), " 金币"),
        (xt.textContent = `出售 +${qs}`));
      return;
    }
    const ce = e(Zt.id),
      Ze = M1(Tt, Zt.id),
      hs = Math.floor(Tt.gold),
      gi = Math.max(1, Math.ceil(Ze.cost - Tt.gold));
    if (
      (Ze.replaces
        ? (be.classList.add("is-good"),
          be.append(`替换${ln[Ze.replaces].name}，已抵 `, z("b", "sf-num", String(ce.cost - Ze.cost))))
        : Ze.comb && ce.cost > Ze.cost
          ? (be.classList.add("is-good"),
            be.append("已有合成件，已抵 ", z("b", "sf-num", String(ce.cost - Ze.cost)), " 金币"))
          : Ze.block === "fountain"
            ? (be.classList.add("is-warn"), be.append("消耗品只能在泉水商店购买，回泉水再来买"))
            : Ze.block === "full"
              ? (be.classList.add("is-warn"), be.append("装备栏已满，先卖掉一件再买"))
              : Ze.block === "boots_owned"
                ? (be.classList.add("is-warn"), be.append("已经有鞋了，可以直接买进阶鞋替换"))
                : Ze.block === "boots_same"
                  ? (be.classList.add("is-warn"), be.append("已经穿着这双鞋了"))
                  : Ze.block === "banned" && (be.classList.add("is-warn"), be.append("本局自定义规则已禁用该装备")),
      Kt && (Kt.textContent = String(Ze.cost)),
      Jt && ue)
    ) {
      const qs = Ze.block === "ok" || Ze.block === "gold";
      ((Jt.hidden = !qs),
        qs &&
          (Jt.style.setProperty("--p", Ef(Ze.cost > 0 ? Tt.gold / Ze.cost : 1).toFixed(3)),
          Jt.classList.toggle("is-full", Ze.ok),
          (ue.textContent = ""),
          Ze.ok ? ue.append(`✓ ${hs}/${Ze.cost}`) : ue.append("还差 ", z("b", null, String(gi)))));
    }
    const js = Ze.block === "gold" && Tt.autoBuy === !0 && X2(Tt) === Zt.id;
    ((xt.textContent = js ? `还差 ${gi} · 攒够自动买` : `购买 ${Ze.cost}`),
      Ie.classList.toggle("is-wait", js),
      Ie.classList.toggle("is-disabled", !Ze.ok));
  }
  let ve = "",
    Wt = "",
    Nt = 0;
  function Me(Tt) {
    const Zt = Tt.autoBuy === !0;
    (q.get() !== Zt && q.set(Zt), mt(Zt), H && n.now >= H.until && (H = null));
    let be,
      ce = !1;
    if (H) ((be = H.text), (ce = H.warn));
    else if (!Zt) ((be = st ? "已出售推荐装，自动出装已暂停" : "手动出装"), (ce = st));
    else {
      const Ze = q2(Tt);
      Ze === "paused"
        ? ((be = "装备栏已满，已暂停"), (ce = !0))
        : Ze === "done"
          ? (be = "推荐出装已完成")
          : (be = "金币充足时自动购买");
    }
    (ct(be), nt(ce));
    const acOn = Tt.autoBuyCons === !0,
      lastDef = Tt.lastConsId ? ln[Tt.lastConsId] : null;
    (autoConsToggle.get() !== acOn && autoConsToggle.set(acOn),
      autoConsOnCls(acOn && !!lastDef),
      autoConsWarnCls(acOn && !lastDef),
      autoConsHintSet(
        acOn
          ? lastDef
            ? `回泉补满：${lastDef.name}`
            : "购买任意消耗品后记录"
          : lastDef
            ? `已关 · 上次：${lastDef.name}`
            : "回泉水自动补满消耗品",
      ));
    const inFnt = Tt.inFountain !== !1 || !Tt.alive,
      topUndo = inFnt && Tt.shopUndo?.length ? Tt.shopUndo[Tt.shopUndo.length - 1] : null;
    undoBtn.disabled = !topUndo;
    if (topUndo) {
      const uDef = ln[topUndo.itemId],
        uCnt = topUndo.count > 1 ? ` ×${topUndo.count}` : "";
      undoLbl.textContent = `撤回 +${topUndo.spent}`;
      undoBtn.title = `撤回刚购买的「${uDef ? uDef.name : topUndo.itemId}${uCnt}」，全额返还 ${topUndo.spent} 金币（Ctrl+Z）`;
    } else {
      undoLbl.textContent = "撤回";
      undoBtn.title = inFnt
        ? "仅可全额撤回在泉水内刚购买且未使用的商品"
        : "离开泉水后无法撤回购买";
    }
  }
  function Ue() {
    const Tt = n.me,
      Zt = n.now,
      be = Tt.items.join(",");
    (D(Math.floor(Tt.gold)), Me(Tt));
    const ce = i === "recommend" ? Yd(Tt) : null;
    if (ce && a?.kind === "card" && be !== Wt) {
      const Re = ce[a.order - 1],
        Oe = ce.find((X) => X.next);
      Re && Oe && Re.buyId !== o && (a = { kind: "card", order: Oe.order });
    }
    ((Wt = be), a?.kind === "inv" && !Tt.items[a.index] && (a = _t(Tt)));
    const Ze = new Map();
    for (const Re of Tt.items) Re && Ze.set(Re, (Ze.get(Re) ?? 0) + 1);
    let hs = 0;
    for (const Re of r) {
      const Oe = ce ? ce[Re.order - 1] : null;
      let X = Re.id;
      if (Oe) {
        X = Oe.buyId;
        const _n = lt(Oe, Tt);
        if (_n !== Re.id) {
          Re.id = _n;
          const ts = e(_n);
          ((Re.slot.innerHTML = Po(_n)),
            (Re.name.textContent = ts.name),
            (Re.brief.textContent = Z4(ts)),
            (Re.el.dataset.item = _n));
        }
        Re.dots &&
          (Re.dots[0].classList.toggle("is-on", Oe.stage !== "todo"),
          Re.dots[1].classList.toggle("is-on", Oe.stage === "done"));
      }
      const vt = X ? M1(Tt, X) : null,
        St = !!Oe && Oe.stage === "done",
        Et =
          !!vt &&
          (vt.block === "full" ||
            vt.block === "boots_owned" ||
            vt.block === "boots_same" ||
            vt.block === "fountain" ||
            vt.block === "banned"),
        wt =
          a?.kind === "card"
            ? a.order === Re.order && Re.order > 0
            : a?.kind === "shop" && Re.order === 0 && a.id === Re.id,
        Gt = Re.el.classList;
      Gt.toggle("is-afford", !!vt && vt.ok);
      const fe = !!Oe && Oe.stage === "base" && !Oe.next;
      (Gt.toggle("is-poor", !!vt && vt.block === "gold" && !fe),
        Gt.toggle("is-blocked", Et),
        Gt.toggle("is-done", St),
        Gt.toggle("is-next", !!Oe && Oe.next),
        Gt.toggle("is-sel", wt));
      const we = vt ? String(vt.cost) : "";
      Re.price.textContent !== we && (Re.price.textContent = we);
      let re = "",
        Te = "",
        De = "";
      const Ce = Ze.get(Re.id) ?? 0;
      (Re.autoUntil > 0 && (Zt >= Re.autoUntil || !St) && (Re.autoUntil = 0),
        Re.autoUntil > 0
          ? (([re, Te] = ["已自动购买", "is-auto"]),
            (hs = hs > 0 ? Math.min(hs, Re.autoUntil) : Re.autoUntil))
          : Oe
            ? St
              ? ([re, Te] = ["✓ 已买", "is-done"])
              : Oe.next
                ? ([re, Te, De] = ["下一件", "is-next", Oe.stage === "base" ? " · 升级" : ""])
                : Oe.stage === "base" && Oe.baseId
                  ? ([re, Te, De] = [`已有${K2(Oe.baseId)}`, "is-have", " · 稍后升级"])
                  : Et && vt
                    ? ([re, Te] = [Rk[vt.block] || "栏位已满", "is-step"])
                    : ([re, Te] = [`第 ${Oe.order} 件`, "is-step"])
            : Et && vt && vt.block === "fountain"
              ? ([re, Te] = [Rk.fountain, "is-step"])
              : Ce > 0
                ? ([re, Te] = [Ce > 1 ? `已有 ×${Ce}` : "已有", "is-own"])
                : Et && vt && ([re, Te] = [Rk[vt.block], "is-step"]),
        Re.tag.textContent !== re + De &&
          ((Re.tag.textContent = re), De && Re.tag.appendChild(z("span", "sf-hud__card-tag-more", De))));
      const cn = `sf-hud__card-tag ${Te}`;
      Re.tag.className !== cn && (Re.tag.className = cn);
    }
    Nt = hs;
    if (i === "consumable") {
      const inFnt = Tt.inFountain !== !1 || !Tt.alive;
      fountainBar.classList.toggle("is-out", !inFnt);
      const fTxt = inFnt ? "当前在泉水商店，可购买消耗品" : "离开泉水不能买消耗品，回泉水再来买";
      if (fountainBar.dataset.txt !== fTxt) {
        fountainBar.dataset.txt = fTxt;
        fountainBar.textContent = "";
        fountainBar.append(_e(Vt(inFnt ? "check" : "info")), fTxt);
      }
    }
    syncPresetBar(Tt);
    const gi = ce ? `${be}|${Tt.buildIdx ?? 0}` : "-";
    if (gi !== ve && ((ve = gi), (Z.hidden = !ce), ce)) {
      ut.textContent = `${ce.filter((Oe) => Oe.stage === "done").length}/${ce.length}`;
      const Re = ce.find((Oe) => Oe.stage === "base" && Oe.baseId);
      ((J.textContent = Re?.baseId ? `(${K2(Re.baseId)}已有)` : ""), (N.textContent = ""));
      for (const Oe of ce)
        N.appendChild(
          z(
            "i",
            Oe.stage === "done" ? "is-done" : Oe.next ? "is-next" : Oe.stage === "base" ? "is-half" : "",
          ),
        );
    }
    for (let Re = 0; Re < Rt.length; Re++) {
      const Oe = Tt.items[Re],
        X = Rt[Re],
        isConsSlot = Re === 6,
        keyLbl = isConsSlot ? "G" : String(Re + 1);
      // 消耗品显示剩余个数，乞讨碗显示存钱层数
      const cnt =
        Oe === "begging_bowl"
          ? Math.floor(Tt.rt?.bowlStacks ?? 0)
          : Oe && ln[Oe].stack > 1
            ? (Tt.rt?.itemN?.[Re] ?? 0)
            : 0;
      if (X.dataset.item !== (Oe ?? "") || X.dataset.n !== String(cnt)) {
        X.dataset.item = Oe ?? "";
        X.dataset.n = String(cnt);
        X.draggable = !!Oe;
        X.innerHTML = Oe ? Po(Oe) : "";
        X.appendChild(z("i", "sf-slot-key sf-num", keyLbl));
        const showBadge = Oe === "begging_bowl" ? cnt > 0 : cnt > 1;
        showBadge && X.appendChild(z("b", "sf-slot__n sf-num", String(cnt)));
        X.classList.toggle("sf-slot--empty", !Oe);
        X.setAttribute(
          "aria-label",
          Oe
            ? `${ln[Oe].name}（点选可出售，可拖动换格位）`
            : isConsSlot
              ? "消耗品专属格（按 G 使用）"
              : `空装备栏 ${keyLbl}`,
        );
      }
      X.classList.toggle("is-active", a?.kind === "inv" && a.index === Re);
    }
    o = a?.kind === "card" ? (ce?.[a.order - 1]?.buyId ?? null) : null;
    const js = Dt(Tt, ce),
      qs = js ? `${js.kind}|${js.id}|${js.title}|${js.invIndex}|${be}` : "";
    (qs !== l && ((l = qs), qt(js)), te(Tt));
  }
  let zn = null,
    Tn = !1,
    ra = !1;
  function Ma(Tt) {
    const Zt = Tt.autoBuy === !0;
    if (zn === null) return ((zn = Zt), (ra = q2(Tt) === "done"), !0);
    const be = tt;
    return (
      (tt = !1),
      Zt === zn
        ? !1
        : ((zn = Zt),
          Zt
            ? ((st = !1), n.toast("自动出装：已开启", "good"))
            : be
              ? ((st = !0),
                I({ tag: "自动出装已关闭", text: "商店顶部可重新打开", itemId: null, warn: !0 }),
                (H = null),
                s && uo(rt, "is-flash"))
              : ((st = !1), n.toast("自动出装：已关闭", "info")),
          !0)
    );
  }
  function Wf(Tt) {
    const Zt = Tt.autoBuy === !0,
      be = Zt ? yG(Tt) : -1;
    (u(be >= 0), be >= 0 && m(be));
    const ce = Zt ? null : X2(Tt),
      Ze = ce ? M1(Tt, ce) : null,
      hs = ce && Ze && Ze.ok && !s ? ce : null;
    if (
      (hs !== c &&
        ((c = hs),
        h(!!hs),
        hs &&
          ((x.innerHTML = Po(hs)),
          x.classList.remove("sf-slot--empty"),
          y.setAttribute("aria-label", `快捷购买 ${ln[hs].name}`)),
        F()),
      hs && Ze && ((p.textContent = ln[hs].name), (g.textContent = String(Ze.cost))),
      Zt)
    ) {
      const gi = q2(Tt);
      (gi === "paused" &&
        !Tn &&
        ((Tn = !0), I({ tag: "自动出装暂停", text: "装备栏满了", itemId: null, warn: !0 })),
        gi === "done" && !ra && ((ra = !0), I({ tag: "推荐出装已买齐", text: "", itemId: null, warn: !1 })));
    }
  }
  let Mo = -1,
    BoIdx = -1,
    FoIn = null,
    BoStk = -1,
    UoKey = "",
    AcKey = "";
  const Fr = [],
    FrN = [];
  function ou(Tt) {
    const Zt = Math.floor(Tt.gold),
      bi = Tt.buildIdx ?? 0,
      fnt = Tt.inFountain !== !1 || !Tt.alive,
      bstk = Math.floor(Tt.rt?.bowlStacks ?? 0),
      uLen = Tt.shopUndo?.length ?? 0,
      uTop = uLen > 0 ? Tt.shopUndo[uLen - 1] : null,
      uKey = uTop ? `${uLen}:${uTop.itemId}:${uTop.slot}:${uTop.spent}` : "0",
      acKey = `${Tt.autoBuyCons === !0 ? 1 : 0}:${Tt.lastConsId ?? ""}`;
    let be =
      Zt !== Mo ||
      bi !== BoIdx ||
      fnt !== FoIn ||
      bstk !== BoStk ||
      uKey !== UoKey ||
      acKey !== AcKey ||
      Fr.length !== Tt.items.length;
    for (let ce = 0; ce < Tt.items.length && !be; ce++) {
      be = Fr[ce] !== Tt.items[ce] || FrN[ce] !== (Tt.rt?.itemN?.[ce] ?? 0);
    }
    if (be) {
      ((Mo = Zt),
        (BoIdx = bi),
        (FoIn = fnt),
        (BoStk = bstk),
        (UoKey = uKey),
        (AcKey = acKey),
        (Fr.length = Tt.items.length),
        (FrN.length = Tt.items.length));
      for (let ce = 0; ce < Tt.items.length; ce++) {
        Fr[ce] = Tt.items[ce];
        FrN[ce] = Tt.rt?.itemN?.[ce] ?? 0;
      }
    }
    return be;
  }
  const jf = (Tt) => {
    if (!s || !n.enabled || n.paused || Sf()) return;
    if ((Tt.ctrlKey || Tt.metaKey) && !Tt.altKey && Tt.code === "KeyZ") {
      (Tt.preventDefault(), !Tt.repeat && n.actions.undo());
      return;
    }
    if (
      (Tt.code !== "Enter" && Tt.code !== "NumpadEnter") ||
      Tt.ctrlKey ||
      Tt.metaKey ||
      Tt.altKey
    )
      return;
    (Tt.preventDefault(), !(Tt.repeat || !zt || zt.kind !== "buy") && n.actions.buy(zt.id));
  };
  return (
    window.addEventListener("keydown", jf),
    {
      els: [L, ht],
      isOpen: () => s,
      setOpen(Tt) {
        Tt !== s &&
          ((s = Tt),
          ht.classList.toggle("is-open", Tt),
          d(Tt),
          Tt &&
            ((i = "recommend"),
            G.set(i),
            (a = null),
            (l = ""),
            (ve = ""),
            (H = null),
            (Wt = n.me.items.join(",")),
            ft()),
          R(),
          Wf(n.me));
      },
      update(Tt) {
        const Zt = Tt.me,
          be = Ma(Zt);
        (ou(Zt) || be
          ? (Wf(Zt), s && Ue())
          : s && ((Nt > 0 && Tt.now >= Nt) || (H !== null && Tt.now >= H.until)) && Ue(),
          P(Tt.now));
      },
      handleEvent(Tt, Zt) {
        if (Tt.unitId !== Zt.state.playerId) return;
        if (Tt.type === "itemUndone") {
          s && Ue();
          return;
        }
        if (Tt.type !== "itemBought") return;
        const be = ln[Tt.itemId];
        if (Tt.autoCons) {
          const cnt = Tt.count > 1 ? ` ×${Tt.count}` : "";
          (I({ tag: "自动补给", text: `${be.name}${cnt}`, itemId: Tt.itemId, warn: !1 }),
            t.audio.ui("buy"),
            s && uo(autoConsBox, "is-flash"));
        } else if (Tt.auto) {
          const Ze = be.category === "boots" && be.tier === 2 ? "已自动升级" : "已自动购买";
          (I({ tag: Ze, text: be.name, itemId: Tt.itemId, warn: !1 }),
            s && (H = { text: `${Ze} ${be.name}`, warn: !1, until: Zt.now + Y2 }));
        }
        if (s) {
          for (const ce of r)
            ce.id === Tt.itemId && (uo(ce.el, "is-flash"), Tt.auto && !Tt.autoCons && (ce.autoUntil = Zt.now + Y2));
          Tt.auto && !Tt.autoCons && uo(rt, "is-flash");
        }
      },
      dispose() {
        window.removeEventListener("keydown", jf);
      },
    }
  );
}

const RG = Jn(`
.sf-hud { --hud-lift: 0px; }
.sf-hud__status {
  --w: 500u;
  position: absolute; bottom: 0; z-index: 3; left: min(50%, calc(100% - var(--hud-cw) - var(--w) / 2 - 6u)); transform: translateX(-50%);
  display: flex; align-items: flex-end; gap: 8u; width: var(--w); padding: 7u 10u max(6u, var(--sf-safe-b)); border-radius: 12u 12u 0 0;
  background: var(--hud-plate); box-shadow: 0 -4u 16u rgba(2, 4, 12, 0.5), inset 0 1px 0 rgba(143, 233, 255, 0.12);
}
/* 上沿的金色星轨线：中间亮，向两侧渐隐 */
.sf-hud__status::before { content: ''; position: absolute; left: 10u; right: 10u; top: 0; height: 1.5px; pointer-events: none; background: linear-gradient(90deg, rgba(255, 231, 173, 0), rgba(255, 231, 173, 0.95) 18%, rgba(224, 177, 96, 0.35) 50%, rgba(255, 231, 173, 0.95) 82%, rgba(255, 231, 173, 0)); }
.sf-hud__status.is-dead .sf-hud__st-bars, .sf-hud__status.is-dead .sf-hud__st-items { filter: saturate(0.25) brightness(0.8); }

/* ── 头像 ── */
.sf-hud__st-por { position: relative; flex: none; width: 62u; height: 62u; margin: -18u 2u 2u 2u; }
.sf-hud__st-por > .sf-portrait { width: 100%; height: 100%; border-radius: 50%; box-shadow: 0 0 0 max(2px, 2.5u) #0a1128, 0 0 0 max(3.5px, 4.5u) var(--sf-c-gold-400), 0 0 14u rgba(255, 214, 130, 0.35), 0 4u 10u rgba(0, 0, 0, 0.6); transition: filter 0.4s linear; }
.sf-hud__status.is-dead .sf-hud__st-por > .sf-portrait { filter: grayscale(1) brightness(0.55); }
.sf-hud__st-respawn { position: absolute; inset: 0; display: none; place-items: center; font-size: max(20px, 27u); font-weight: 800; color: #fff; text-shadow: 0 1px 3px #000, 0 0 12u rgba(255, 93, 93, 0.9); }
.sf-hud__status.is-dead .sf-hud__st-respawn { display: grid; }
.sf-hud__st-lv {
  position: absolute; right: -5u; bottom: -3u; display: grid; place-items: center; min-width: max(20px, 23u); height: max(20px, 23u); padding: 0 3u; border-radius: 50%;
  font-size: max(11px, 13u); font-weight: 800; line-height: 1; color: #2b1a04; background: var(--sf-grad-gold); box-shadow: 0 0 0 max(1.5px, 2u) #0a1128, 0 2u 5u rgba(0, 0, 0, 0.6);
}
.sf-hud__st-lv.is-up { animation: sf-hud-lvup 0.9s var(--sf-ease-out); }
@keyframes sf-hud-lvup { 0% { transform: scale(2.2); box-shadow: 0 0 0 2px #0a1128, 0 0 0 0 rgba(255, 244, 214, 0.95); } 60% { transform: scale(0.94); } 100% { transform: none; box-shadow: 0 0 0 2px #0a1128, 0 0 0 22u rgba(255, 244, 214, 0); } }
.sf-hud__st-passive { --sf-slot: max(22px, 25u); position: absolute; left: -6u; bottom: -4u; }
/* 名签：压在头像上沿正中，职业图标(职业色) + 名字 */
.sf-hud__st-name {
  position: absolute; left: 50%; top: -9u; transform: translateX(-50%); display: inline-flex; align-items: center; gap: 2u; height: max(15px, 16u); padding: 0 6u 0 4u; border-radius: 99px; pointer-events: none;
  font-size: max(10px, 11u); font-weight: 800; line-height: 1; letter-spacing: 0.06em; white-space: nowrap; color: var(--sf-c-text);
  background: rgba(6, 10, 24, 0.9); box-shadow: 0 0 0 1px var(--sf-c-gold-line), 0 1px 3px rgba(0, 0, 0, 0.6);
}
.sf-hud__st-name .sf-i { width: 1.15em; height: 1.15em; vertical-align: 0; color: var(--role, var(--sf-c-gold-300)); }

/* ── 生命 / 法力 / 经验 ── */
.sf-hud__st-bars { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3u; }
.sf-hud__st-stats { display: flex; align-items: baseline; justify-content: space-between; gap: 4u; height: max(13px, 14u); padding: 0 2u; font-size: max(10px, 11u); line-height: 1; color: var(--sf-c-text-3); white-space: nowrap; cursor: default; }
.sf-hud__st-stats b { margin-left: 2u; font-weight: 700; color: var(--sf-c-text); }
.sf-hud__bar { --p: 1; --s: 0; --seg: 100%; position: relative; height: 20u; border-radius: 4u; overflow: hidden; background: rgba(3, 6, 16, 0.82); box-shadow: inset 0 0 0 1px rgba(150, 178, 235, 0.3); }
.sf-hud__bar > i { position: absolute; left: 0; top: 0; bottom: 0; width: 100%; transform-origin: left center; }
.sf-hud__bar-trail { background: linear-gradient(180deg, #ffd9c9, #ff7a5c); transform: scaleX(var(--p)); transition: transform 0.55s cubic-bezier(0.3, 0, 0.2, 1) 0.2s; }
.sf-hud__bar-fill { transform: scaleX(var(--p)); transition: transform 0.12s linear; }
.is-hp > .sf-hud__bar-fill { background: linear-gradient(180deg, #a6f7c0 0%, #4fd98a 38%, #1f9d58 100%); }
.is-hp.is-mid > .sf-hud__bar-fill { background: linear-gradient(180deg, #ffe7a6 0%, #f3bb48 38%, #c07e16 100%); }
.is-hp.is-low > .sf-hud__bar-fill { background: linear-gradient(180deg, #ffb8a8 0%, #f0584f 38%, #a8222d 100%); }
.is-mp > .sf-hud__bar-fill { background: linear-gradient(180deg, #a9d6ff 0%, #4da3ff 40%, #1e5fc4 100%); }
.sf-hud__bar.is-charge { height: max(5px, 6u); display: none; }
.sf-hud__bar.is-charge.is-show { display: block; }
.is-charge > .sf-hud__bar-fill { background: linear-gradient(180deg, #fff1a8 0%, #f5c838 45%, #c78b0c 100%); transition: transform 0.08s linear; }
.is-charge.is-full { box-shadow: inset 0 0 0 1px rgba(255, 165, 140, 0.7), 0 0 8u rgba(255, 58, 46, 0.72); }
.is-charge.is-full > .sf-hud__bar-fill { background: linear-gradient(180deg, #ffb49e 0%, #ff3d30 45%, #b81212 100%); }
.sf-hud__bar-regen { transform: translateX(calc(var(--p) * 100%)) scaleX(var(--rg, 0)); background: linear-gradient(180deg, #9ab9a0 0%, #6f9678 45%, #4d6c55 100%); box-shadow: inset 1px 0 0 rgba(12, 22, 18, 0.55); transition: transform 0.12s linear; }
.sf-hud__bar-shield { transform: translateX(calc((var(--p) + var(--rg, 0)) * 100%)) scaleX(var(--s)); background: linear-gradient(180deg, #ffffff, #cfe2ff); transition: transform 0.12s linear; }
.sf-hud__bar-gloom { transform: translateX(calc(var(--gl, 0) * 100%)) scaleX(var(--gw, 0)); background: linear-gradient(180deg, #ffffff 0%, #f5f9ff 70%, #dce6f2 100%); box-shadow: inset 1px 0 0 rgba(12, 18, 34, 0.55); transition: transform 0.12s linear; }
/* 每 1000 生命一道刻度：血厚的英雄一眼能看出来 */
.sf-hud__bar-ticks { background: repeating-linear-gradient(90deg, rgba(3, 6, 16, 0) 0, rgba(3, 6, 16, 0) calc(var(--seg) - 1px), rgba(3, 6, 16, 0.6) calc(var(--seg) - 1px), rgba(3, 6, 16, 0.6) var(--seg)); }
.sf-hud__bar-gloss { background: linear-gradient(180deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0) 48%, rgba(0, 0, 0, 0.16)); }
.sf-hud__bar-text { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 5u; font-size: max(11px, 12.5u); font-weight: 800; line-height: 1; color: #fff; text-shadow: 0 1px 1px rgba(2, 4, 12, 0.95), 0 0 4u rgba(2, 4, 12, 0.9); white-space: nowrap; }
.sf-hud__bar-text em { font-style: normal; color: #dff0ff; }
.sf-hud__bar-text em:empty { display: none; }
/* 暴走骷髅四段独立血条：头 / 胸腔 / 手臂 / 腿 */
.sf-hud__skel-segs { display: none; position: absolute; inset: 0; gap: 2px; padding: 1px; background: rgba(3, 6, 16, 0.92); }
.sf-hud__bar.is-skel > .sf-hud__bar-trail,
.sf-hud__bar.is-skel > .sf-hud__bar-fill,
.sf-hud__bar.is-skel > .sf-hud__bar-regen,
.sf-hud__bar.is-skel > .sf-hud__bar-gloom,
.sf-hud__bar.is-skel > .sf-hud__bar-ticks { display: none; }
.sf-hud__bar.is-skel > .sf-hud__skel-segs { display: flex; }
.sf-hud__bar.is-skel > .sf-hud__bar-shield { top: 0; bottom: auto; height: 3px; transform: scaleX(var(--s)); background: linear-gradient(90deg, #ffffff, #bde8ff); z-index: 2; }
.sf-hud__bar.is-skel.is-invuln { box-shadow: inset 0 0 0 1.5px #ffe57a, 0 0 10u rgba(255, 224, 102, 0.65); }
.sf-hud__skel-seg { position: relative; flex: 1 1 0; height: 100%; border-radius: 2u; overflow: hidden; background: rgba(16, 22, 36, 0.92); box-shadow: inset 0 0 0 1px rgba(150, 178, 235, 0.16); }
.sf-hud__skel-seg.is-broken { background: rgba(24, 10, 14, 0.96); box-shadow: inset 0 0 0 1px rgba(255, 77, 79, 0.48); }
.sf-hud__skel-seg > i { position: absolute; inset: 0; transform-origin: left center; transform: scaleX(var(--sp, 0)); transition: transform 0.12s linear; }
.sf-hud__skel-seg.is-head > i { background: linear-gradient(180deg, #fff5b8 0%, #ebd06a 45%, #b88a22 100%); }
.sf-hud__skel-seg.is-body > i { background: linear-gradient(180deg, #9cfce0 0%, #4ad9b0 45%, #1d8f70 100%); }
.sf-hud__skel-seg.is-arm > i { background: linear-gradient(180deg, #ffba99 0%, #f0744f 45%, #b3381d 100%); }
.sf-hud__skel-seg.is-leg > i { background: linear-gradient(180deg, #9ed9ff 0%, #4ba8f5 45%, #1d64b8 100%); }
.sf-hud__skel-seg > b { position: absolute; left: 2u; top: 1u; z-index: 1; font-size: max(8px, 8.5u); font-weight: 800; line-height: 1; color: rgba(255, 255, 255, 0.86); text-shadow: 0 1px 2px rgba(2, 4, 12, 0.95); pointer-events: none; }
.sf-hud__skel-seg.is-broken > b { color: rgba(255, 160, 160, 0.55); }
.sf-hud__skel-x { position: absolute; inset: 0; z-index: 2; display: none; pointer-events: none; }
.sf-hud__skel-x > svg { display: block; width: 100%; height: 100%; }
.sf-hud__skel-seg.is-broken > .sf-hud__skel-x { display: block; }
/* 电光独龙四节身体（头 / 胸 / 腹 / 尾）四条小血条共享生命 */
.sf-hud__bar.is-burrow { box-shadow: inset 0 0 0 1.5px #5ee8ff, 0 0 10u rgba(72, 216, 255, 0.55); }
.sf-hud__bar.is-mp { height: 13u; }
.sf-hud__bar.is-mp .sf-hud__bar-text { font-size: max(10px, 10.5u); }
.sf-hud__xp { --p: 0; position: relative; height: max(3px, 4u); border-radius: 2u; overflow: hidden; background: rgba(3, 6, 16, 0.82); box-shadow: inset 0 0 0 1px rgba(150, 178, 235, 0.22); }
.sf-hud__xp > i { position: absolute; inset: 0; transform-origin: left center; transform: scaleX(var(--p)); transition: transform 0.3s var(--sf-ease-out); background: linear-gradient(90deg, #c08c3c, #ffe7ad); box-shadow: 0 0 6u rgba(255, 214, 130, 0.8); }

/* ── 装备（6 普通装备格 + 第 7 专属消耗品格 G） ── */
.sf-hud__st-items { flex: none; display: grid; grid-template-columns: repeat(3, auto) auto; grid-template-rows: repeat(2, auto); gap: 3u; align-items: center; }
.sf-hud__st-items .sf-slot { --sf-slot: 27u; border-radius: 5u; box-shadow: 0 0 0 1px rgba(8, 13, 31, 0.95), 0 0 0 max(1.5px, 2u) rgba(224, 177, 96, 0.5); }
.sf-hud__st-items .sf-slot > svg, .sf-hud__st-items .sf-slot > img { pointer-events: none; }
.sf-hud__st-items .sf-slot--empty { box-shadow: inset 0 0 0 1px var(--sf-c-line-strong); }
.sf-hud__st-items .sf-slot.is-cons {
  grid-column: 4; grid-row: 1 / span 2; align-self: center; margin-left: 4u; --sf-slot: 35u;
  box-shadow: 0 0 0 1px rgba(8, 13, 31, 0.95), 0 0 0 max(1.5px, 2u) rgba(255, 196, 86, 0.85), 0 0 10u rgba(255, 196, 86, 0.25);
}
.sf-hud__st-items .sf-slot.is-cons.sf-slot--empty {
  box-shadow: inset 0 0 0 1.5px rgba(255, 196, 86, 0.55); background: rgba(64, 44, 12, 0.32);
}
.sf-hud__st-items .sf-slot.is-cons .sf-hud__st-num {
  color: #ffe7ad; background: rgba(74, 48, 8, 0.92); box-shadow: inset 0 0 0 1px rgba(255, 196, 86, 0.45);
}
/* 主动装备：这一格能按（数字键 1~6 / 消耗品格 G / 点一下），冷却时盖扇形 + 读秒 */
.sf-hud__st-items .sf-slot.is-act { cursor: pointer; box-shadow: 0 0 0 1px rgba(8, 13, 31, 0.95), 0 0 0 max(1.5px, 2u) rgba(143, 233, 255, 0.82), 0 0 10u rgba(92, 214, 247, 0.3); }
.sf-hud__st-items .sf-slot.is-cons.is-act { box-shadow: 0 0 0 1px rgba(8, 13, 31, 0.95), 0 0 0 max(1.5px, 2u) rgba(255, 206, 102, 0.95), 0 0 12u rgba(255, 196, 86, 0.4); }
.sf-hud__st-cd { position: absolute; inset: 0; z-index: 1; pointer-events: none; opacity: 0; background: conic-gradient(rgba(3, 6, 16, 0) calc((1 - var(--t, 0)) * 360deg), rgba(3, 6, 16, 0.72) 0); }
.sf-hud__st-items .sf-slot.is-cd .sf-hud__st-cd { opacity: 1; }
.sf-hud__st-sec { position: absolute; inset: 0; z-index: 2; display: grid; place-items: center; font-size: max(9px, 9.5u); font-weight: 800; line-height: 1; color: #fff; text-shadow: 0 1px 2px rgba(2, 4, 12, 0.95), 0 0 4u rgba(2, 4, 12, 0.9); pointer-events: none; }
.sf-hud__st-sec:empty { display: none; }
.sf-hud__st-num { position: absolute; left: 0; top: 0; z-index: 3; padding: 0 2u; border-radius: 3u 0 3u 0; font-style: normal; font-size: max(8px, 8u); font-weight: 800; line-height: 1.3; color: var(--sf-c-gold-100); background: rgba(3, 6, 16, 0.78); pointer-events: none; }
.sf-hud__st-items .sf-slot.is-cd > svg,
.sf-hud__st-items .sf-slot.is-cd > img { filter: grayscale(0.5) brightness(0.72); }
/* 新到手的装备(手动买的、自动出装买的都算)：那一格亮一下再落定 */
.sf-hud__st-items .sf-slot.is-new { animation: sf-hud-item-new 1.1s var(--sf-ease-out); }
@keyframes sf-hud-item-new {
  0% { transform: scale(1.5); filter: brightness(2.4); box-shadow: 0 0 0 1px rgba(8, 13, 31, 0.95), 0 0 0 max(2px, 2.5u) #fff4d6, 0 0 0 0 rgba(255, 231, 173, 0.9); }
  35% { transform: scale(0.94); filter: brightness(1.5); }
  100% { transform: none; filter: none; box-shadow: 0 0 0 1px rgba(8, 13, 31, 0.95), 0 0 0 max(1.5px, 2u) rgba(224, 177, 96, 0.5), 0 0 0 16u rgba(255, 231, 173, 0); }
}

/* ── 金币 + 商店入口（与小地图下方的商店按钮是同一个入口，放在装备旁边顺手） ── */
.sf-hud__st-shop {
  flex: none; align-self: stretch; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4u; width: 46u; padding: 0; margin: 0; border: 0; border-radius: 6u; cursor: pointer;
  color: var(--sf-c-gold-200); background: linear-gradient(180deg, rgba(74, 54, 14, 0.7), rgba(22, 16, 6, 0.8)); box-shadow: inset 0 0 0 1px rgba(243, 207, 133, 0.55), inset 0 1px 0 1px rgba(255, 244, 214, 0.12);
  transition: transform 0.1s var(--sf-ease-out), filter 0.12s linear;
}
@media (hover: hover) { .sf-hud__st-shop:hover { filter: brightness(1.25); } }
.sf-hud__st-shop:active { transform: scale(0.95); }
.sf-hud__st-shop-ico { display: grid; place-items: center; width: 24u; height: 24u; border-radius: 50%; color: #2b1a04; background: var(--sf-grad-gold); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6), 0 0 0 1px #6b4614; }
.sf-hud__st-shop-ico > .sf-i { width: 64%; height: 64%; }
.sf-hud__st-shop-gold { font-size: max(11px, 12.5u); font-weight: 800; line-height: 1; }
/* 窄横屏放不下：收起这个入口，状态栏变窄（左侧的商店按钮还在） */
@media (orientation: landscape) and (max-width: 760px) {
  .sf-hud__status { --w: 444u; }
  .sf-hud__st-shop { display: none; }
}

/* ── 状态图标行 ── */
.sf-hud__buffs { position: absolute; left: 80u; right: 6u; bottom: calc(100% + 5u); display: flex; flex-wrap: wrap-reverse; gap: 4u; pointer-events: none; }
.sf-hud__buff {
  --t: 1; position: relative; flex: none; width: max(22px, 25u); height: max(22px, 25u); border-radius: 5u; overflow: hidden; pointer-events: auto;
  box-shadow: 0 0 0 1px rgba(8, 13, 31, 0.95), 0 0 0 max(1.5px, 2u) rgba(111, 227, 161, 0.75), 0 2u 6u rgba(0, 0, 0, 0.5);
  animation: sf-hud-buff-in 0.22s var(--sf-ease-spring) both;
}
.sf-hud__buff.is-debuff { box-shadow: 0 0 0 1px rgba(8, 13, 31, 0.95), 0 0 0 max(1.5px, 2u) rgba(255, 93, 93, 0.9), 0 2u 6u rgba(0, 0, 0, 0.5); }
.sf-hud__buff.is-neutral { box-shadow: 0 0 0 1px rgba(8, 13, 31, 0.95), 0 0 0 max(1.5px, 2u) rgba(143, 233, 255, 0.75), 0 2u 6u rgba(0, 0, 0, 0.5); }
.sf-hud__buff > svg { display: block; width: 100%; height: 100%; }
/* 已流逝的部分盖上暗色扇形：从 12 点方向顺时针扩大 */
.sf-hud__buff-cd { position: absolute; inset: -30%; background: conic-gradient(rgba(3, 6, 16, 0.72) calc((1 - var(--t)) * 360deg), rgba(3, 6, 16, 0) 0); pointer-events: none; }
.sf-hud__buff-n { position: absolute; right: 1px; bottom: 0; font-size: max(10px, 11u); font-weight: 800; line-height: 1.05; color: #fff; text-shadow: 0 0 2px #000, 0 1px 1px #000, 0 0 3px #000; }
@keyframes sf-hud-buff-in { from { opacity: 0; transform: scale(0.4); } to { opacity: 1; transform: none; } }

/* 竖屏：铺满底边的一条；技能区与摇杆整体上移让位 */
@media (orientation: portrait) {
  .sf-hud { --hud-lift: max(58px, 68u); }
  .sf-hud__status { left: 0; right: 0; width: auto; transform: none; border-radius: 0; padding-left: max(10u, var(--sf-safe-l)); padding-right: max(10u, var(--sf-safe-r)); align-items: center; }
  .sf-hud__st-por { width: 48u; height: 48u; margin: -12u 3u 3u 3u; }
  .sf-hud__st-stats { display: none; }
  .sf-hud__st-shop { display: none; }
  .sf-hud__st-items { grid-template-columns: repeat(7, auto); grid-template-rows: auto; }
  .sf-hud__st-items .sf-slot { --sf-slot: 25u; }
  .sf-hud__st-items .sf-slot.is-cons { grid-column: auto; grid-row: auto; margin-left: 2u; --sf-slot: 25u; }
  .sf-hud__st-passive { --sf-slot: max(20px, 22u); left: -7u; top: -9u; bottom: auto; }
  .sf-hud__st-lv { right: -7u; }
  /* 竖屏：左上角是被动图标，名签排在它右边，只写名字(职业图标省掉)，状态图标行相应右移一点 */
  .sf-hud__st-name { left: calc(max(20px, 22u) - 5u); top: -10u; transform: none; height: max(14px, 15u); padding: 0 5u; font-size: max(10px, 10u); }
  .sf-hud__st-name .sf-i { display: none; }
  /* 状态图标只排到技能区左缘为止，多了向上换行 */
  .sf-hud__buffs { left: max(68u, 66px); right: calc(var(--hud-sk) * 2.9 + var(--hud-r)); }
}
`),
  CG = 0.4,
  LG = Object.keys(T3),
  Q4 = new Map(LG.map((n, t) => [n, t])),
  J4 = 10;

function IG(n) {
  Zn("sf-hud-status", RG);
  const { host: t } = n,
    // 玩家带角色皮时，头像和名字换成皮的；定位/被动/称号还是按它借的那个英雄
    e = lookId(n.me.heroId, !0),
    sp = kartSpec(e),
    base = sp?.kit ?? e,
    s = Se[base],
    i = [],
    a = z("span", "sf-hud__st-respawn sf-num"),
    o = z("span", "sf-hud__st-lv sf-num", "1"),
    r = ro(Ia(base, "passive"), { round: !0, cls: "sf-hud__st-passive", label: `被动：${s.passive.name}` });
  (r.setAttribute("data-hud-hit", ""), i.push(M0(r, () => u$(s))));
  const l = z("span", "sf-hud__st-name", _e(Ar(s.role)), sp?.name ?? s.name);
  (l.style.setProperty("--role", Tf[s.role]), l.setAttribute("aria-label", z0(s)));
  const c = z("div", "sf-hud__st-por", Zh(t, e), a, l, o, r),
    f = z("span", "sf-num"),
    d = z("em", "sf-num"),
    h = z("span", "sf-num"),
    skSegs = [
      ["head", "头", "头"],
      ["body", "身", "胸"],
      ["arm", "手", "腹"],
      ["leg", "腿", "尾"],
    ].map(([k0, lbl, tdLbl]) => {
      const fillEl = z("i"),
        lblEl = z("b", null, lbl),
        xEl = z("span", "sf-hud__skel-x");
      xEl.innerHTML =
        '<svg viewBox="0 0 24 14" preserveAspectRatio="none"><path d="M3 2 L21 12 M21 2 L3 12" stroke="#ff4d4f" stroke-width="2.4" stroke-linecap="round"/></svg>';
      const segEl = z("span", `sf-hud__skel-seg is-${k0}`, fillEl, lblEl, xEl);
      return { key: k0, lbl, tdLbl, lblEl, el: segEl, lastGrow: "", setP: br(segEl, "--sp", 0.004), setBroken: is(segEl, "is-broken") };
    }),
    skWrap = z("span", "sf-hud__skel-segs", ...skSegs.map((s0) => s0.el)),
    u = z(
      "div",
      "sf-hud__bar is-hp",
      z("i", "sf-hud__bar-trail"),
      z("i", "sf-hud__bar-fill"),
      z("i", "sf-hud__bar-regen"),
      z("i", "sf-hud__bar-gloom"),
      skWrap,
      z("i", "sf-hud__bar-shield"),
      z("i", "sf-hud__bar-ticks"),
      z("i", "sf-hud__bar-gloss"),
      z("span", "sf-hud__bar-text", f, d, h),
    ),
    m = z("span", "sf-hud__bar-text sf-num"),
    x = z("div", "sf-hud__bar is-mp", z("i", "sf-hud__bar-fill"), z("i", "sf-hud__bar-gloss"), m),
    cbEl = z("div", "sf-hud__bar is-charge", z("i", "sf-hud__bar-fill"), z("i", "sf-hud__bar-gloss")),
    p = z("div", "sf-hud__xp", z("i"));
  (p.setAttribute("data-hud-hit", ""),
    i.push(
      M0(p, () => {
        const N = n.me;
        return N.xpToNext > 0
          ? `<div class="sf-tip__title"><span>等级 ${N.level}</span><span class="sf-tip__meta sf-num">${Math.floor(N.xp)} / ${N.xpToNext}</span></div><div>获得经验可提升等级，技能会自动升级。</div>`
          : `<div class="sf-tip__title"><span>等级 ${N.level}</span><span class="sf-tip__meta">已满级</span></div>`;
      }),
    ));
  const y = [
      s.role === "mage"
        ? ["法强", (N) => Math.round(N.stats.ap), String]
        : ["物攻", (N) => Math.round(N.stats.ad), String],
      ["护甲", (N) => Math.round(N.stats.armor), String],
      ["魔抗", (N) => Math.round(N.stats.mr), String],
      ["移速", (N) => Math.round(N.stats.moveSpeed * 10) / 10, (N) => N.toFixed(1)],
    ],
    v = z("div", "sf-hud__st-stats");
  v.setAttribute("data-hud-hit", "");
  const _ = y.map(([N, , J]) => {
    const Z = z("b", "sf-num");
    return (v.appendChild(z("span", null, N, Z)), Vn(Z, J));
  });
  i.push(
    M0(v, () => {
      const N = n.me.stats,
        J = (ot) => `${Math.round(ot * 100)}%`,
        Z = [
          ["物攻", String(Math.round(N.ad))],
          ["法强", String(Math.round(N.ap))],
          ["护甲", String(Math.round(N.armor))],
          ["魔抗", String(Math.round(N.mr))],
          ["攻速", N.attackSpeed.toFixed(2)],
          ["移速", N.moveSpeed.toFixed(1)],
          ["冷却缩减", J(N.cdr)],
          ["吸血", J(N.lifesteal)],
          ["暴击", J(N.critChance)],
          ["暴击伤害", J(N.critDamage)],
          ["物穿", J(N.armorPen)],
          ["法穿", J(N.magicPen)],
          ["回血", `${N.hpRegen.toFixed(1)}/秒`],
          ["回蓝", `${N.manaRegen.toFixed(1)}/秒`],
          ["射程", N.attackRange.toFixed(1)],
          ["", ""],
        ];
      return `<div class="sf-tip__title"><span>${ks(z0(s))}</span><span class="sf-tip__meta">属性</span></div><div style="display:grid;grid-template-columns:auto auto auto auto;gap:1px 10px;margin-top:4px">${Z.map(([ot, j]) => `<span style="color:var(--sf-c-text-3)">${ot}</span><b class="sf-num" style="color:var(--sf-c-text);text-align:right">${j}</b>`).join("")}</div><div style="margin-top:5px;font-size:var(--sf-fs-xs);color:var(--sf-c-text-3)">冷却缩减上限 ${J(CG)}；吸血只对普攻生效。</div>`;
    }),
  );
  const k = z("div", "sf-hud__st-bars", v, u, x, cbEl, p),
    M = z("div", "sf-hud__st-items"),
    S = [];
  let hudDragFrom = -1,
    hudDragEndAt = 0;
  const canHudSwap = (from, to) => {
    if (from < 0 || to < 0 || from === to) return !1;
    const aId = n.me.items[from],
      bId = n.me.items[to];
    if (!aId && !bId) return !1;
    if (to === 6 && aId && ln[aId].category !== "consumable") return !1;
    if (from === 6 && bId && ln[bId].category !== "consumable") return !1;
    return !0;
  };
  const clearHudDrag = () => {
    hudDragFrom = -1;
    for (const s0 of S) s0.el.classList.remove("is-drag", "is-drop-ok", "is-drop-no");
  };
  for (let N = 0; N < n.me.items.length; N++) {
    const isConsSlot = N === 6,
      J = ro(null, { cls: isConsSlot ? "is-cons" : "" });
    (J.setAttribute("data-hud-hit", ""),
      // 触摸端没有数字键：带主动的格子直接点一下就放（刚拖完装备不触发）
      J.addEventListener("click", () => {
        if (performance.now() - hudDragEndAt < 180) return;
        const Z = n.me.items[N];
        Z &&
          ln[Z].active &&
          !n.inputBlocked() &&
          (n.host.audio.ui("click"), n.host.command({ type: "item", index: N, pos: null }));
      }),
      J.addEventListener("dragstart", (ev) => {
        if (!n.me.items[N]) {
          ev.preventDefault();
          return;
        }
        hudDragFrom = N;
        J.classList.add("is-drag");
        if (ev.dataTransfer) {
          ev.dataTransfer.effectAllowed = "move";
          ev.dataTransfer.setData("text/plain", String(N));
        }
      }),
      J.addEventListener("dragover", (ev) => {
        if (hudDragFrom < 0 || hudDragFrom === N) return;
        ev.preventDefault();
        const ok = canHudSwap(hudDragFrom, N);
        if (ev.dataTransfer) ev.dataTransfer.dropEffect = ok ? "move" : "none";
        J.classList.toggle("is-drop-ok", ok);
        J.classList.toggle("is-drop-no", !ok);
      }),
      J.addEventListener("dragleave", () => {
        J.classList.remove("is-drop-ok", "is-drop-no");
      }),
      J.addEventListener("drop", (ev) => {
        ev.preventDefault();
        const from = hudDragFrom;
        hudDragEndAt = performance.now();
        clearHudDrag();
        from >= 0 && from !== N && n.actions.swapItem(from, N);
      }),
      J.addEventListener("dragend", () => {
        hudDragEndAt = performance.now();
        clearHudDrag();
      }),
      M.appendChild(J),
      S.push({ el: J, id: "__init__", n: -1, off: null, cdEl: null, secEl: null, last: -1 }));
  }
  const b = z("span", "sf-hud__st-shop-gold sf-num", "0"),
    w = z("button", "sf-hud__st-shop", z("span", "sf-hud__st-shop-ico", _e(Vt("shop"))), b);
  ((w.type = "button"),
    (w.tabIndex = -1),
    (w.dataset.sfSnd = "click"),
    w.setAttribute("aria-label", "金币 / 打开商店"),
    w.addEventListener("click", () => n.actions.toggleShop()));
  const T = Vn(b),
    E = z("div", "sf-hud__buffs"),
    A = new Map(),
    C = [],
    R = z("div", "sf-hud__status", E, c, k, M, w);
  R.setAttribute("data-hud-hit", "");
  const I = br(u, "--p"),
    P = br(u, "--s"),
    F = br(x, "--p"),
    Fcb = br(cbEl, "--p", 0.004),
    cbShow = is(cbEl, "is-show"),
    cbFull = is(cbEl, "is-full"),
    L = br(p, "--p", 0.005),
    B = Vn(f),
    G = Vn(h, (N) => `/ ${N}`),
    q = Vn(d, (N) => (N > 0 ? `+${N}` : "")),
    et = vo(m),
    ct = Vn(o),
    rt = Vn(a),
    mt = is(R, "is-dead"),
    nt = is(u, "is-mid"),
    H = is(u, "is-low"),
    skMode = is(u, "is-skel"),
    skInvuln = is(u, "is-invuln"),
    tdMode = is(u, "is-td"),
    tdBurrowCls = is(u, "is-burrow");
  base === "skeleton" &&
    (u.setAttribute("data-hud-hit", ""),
    i.push(
      M0(u, () => {
        const sk = n.me.skel;
        if (!sk) return "";
        const cap = Math.round(sk.cap || n.me.stats.maxHp * 0.25),
          hCap = Math.round(sk.headCap || cap),
          row = (nm, val, lim) =>
            `<span style="color:var(--sf-c-text-3)">${nm}</span><b class="sf-num" style="color:${val > 0 ? "var(--sf-c-text)" : "#ff7a6b"};text-align:right">${val > 0 ? `${Math.ceil(val)} / ${lim}` : "已断"}</b>`;
        return `<div class="sf-tip__title"><span>四段骨头血条</span><span class="sf-tip__meta">头空才死</span></div><div style="display:grid;grid-template-columns:auto auto auto auto;gap:2px 12px;margin-top:4px">${row("头", sk.head, hCap)}${row("胸腔", sk.body, cap)}${row("手臂", sk.arm, cap)}${row("腿", sk.leg, cap)}</div>`;
      }),
    ));
  base === "thunderdragon" &&
    (u.setAttribute("data-hud-hit", ""),
    i.push(
      M0(u, () => {
        const me = n.me,
          cur = Math.ceil(Math.max(0, me.hp)),
          max = Math.round(me.stats.maxHp);
        return `<div class="sf-tip__title"><span>四节身躯血条</span><span class="sf-tip__meta sf-num">${cur} / ${max}（共享）</span></div><div style="display:grid;grid-template-columns:auto auto auto auto;gap:2px 12px;margin-top:4px"><span style="color:#ffd866">头</span><b>受击 +40% 伤害</b><span style="color:#54e2ff">胸</span><b>100% · 免控/免减速</b><span style="color:#38c6ff">腹</span><b>100% · 免控/免减速</b><span style="color:#9eb2ff">尾</span><b>受击 -40% 伤害 · 免控</b></div>`;
      }),
    ));
  let st = -1,
    tt = -1,
    it = -1,
    D = !1;
  function Q(N) {
    for (let J = 0; J < S.length; J++) {
      const Z = S[J],
        ot = N.items[J] ?? null,
        isConsSlot = J === 6,
        keyLbl = isConsSlot ? "G" : String(J + 1);
      // 消耗品显示剩余个数，乞讨碗显示存钱层数；变化时触发重绘
      const cnt =
        ot === "begging_bowl"
          ? Math.floor(N.rt?.bowlStacks ?? 0)
          : ot && ln[ot].stack > 1
            ? (N.rt?.itemN?.[J] ?? 0)
            : 0;
      if (ot !== Z.id || Z.n !== cnt) {
        const prevId = Z.id;
        ((Z.id = ot),
          (Z.n = cnt),
          Z.off?.(),
          (Z.off = null),
          (Z.cdEl = Z.secEl = null),
          (Z.last = -1),
          (Z.el.draggable = !!ot),
          Z.el.classList.toggle("sf-slot--empty", ot === null),
          Z.el.classList.toggle("is-act", !!ot && !!ln[ot].active),
          (Z.el.innerHTML = ot ? Po(ot) : ""));
        if (ot) {
          const act = ln[ot].active;
          (Z.el.setAttribute(
            "aria-label",
            act ? `${ln[ot].name}（主动 · ${isConsSlot ? "G 键" : `数字键 ${keyLbl}`}，可拖动换格）` : `${ln[ot].name}（可拖动换格）`,
          ),
            (Z.off = M0(Z.el, () => {
              let html = fk(ln[ot]);
              if (ot === "begging_bowl") {
                html += `<div style="margin-top:4px;color:var(--sf-c-gold-200);font-weight:700">当前碗里存钱：<span class="sf-num">${Math.floor(n.me.rt?.bowlStacks ?? 0)}</span></div>`;
              }
              return html;
            })));
          if (act) {
            ((Z.cdEl = z("i", "sf-hud__st-cd")),
              (Z.secEl = z("b", "sf-hud__st-sec sf-num")),
              Z.el.append(Z.cdEl, Z.secEl, z("i", "sf-hud__st-num sf-num", keyLbl)));
          } else {
            Z.el.appendChild(z("i", "sf-hud__st-num sf-num", keyLbl));
          }
          // 角标最后加，避免被上面的 append / innerHTML 覆盖
          const showBadge = ot === "begging_bowl" ? cnt > 0 : cnt > 1;
          showBadge && Z.el.appendChild(z("b", "sf-slot__n sf-num", String(cnt)));
          D && prevId !== ot && uo(Z.el, "is-new");
        } else {
          Z.el.classList.remove("is-new", "is-cd");
          if (isConsSlot) {
            Z.el.appendChild(z("i", "sf-hud__st-num sf-num", "G"));
            Z.el.setAttribute("aria-label", "消耗品专属格（按 G 使用）");
            Z.off = M0(
              Z.el,
              () =>
                '<div class="sf-tip__title"><span>消耗品专属格</span><span class="sf-tip__meta sf-num">按 G 使用</span></div><div>买的第一件消耗品会自动放进这格；也可以拖动消耗品放进 1~6 号格，普通装备不能拖进这格。</div>',
            );
          } else {
            Z.el.removeAttribute("aria-label");
          }
        }
      }
      // 主动冷却：扇形遮罩 + 剩余秒数。--t = 剩余比例，1 全黑、0 消失。
      if (Z.cdEl && Z.secEl) {
        const cd = N.rt?.itemCd?.[J] ?? 0,
          max = ln[Z.id].active.cd,
          t = max > 0 ? Math.min(1, Math.max(0, cd / max)) : 0,
          txt = cd > 0.05 ? (cd >= 9.95 ? String(Math.ceil(cd)) : cd.toFixed(1)) : "";
        (((t === 0 && Z.last !== 0) || Math.abs(t - Z.last) > 0.004) &&
          ((Z.last = t),
          Z.cdEl.style.setProperty("--t", t.toFixed(3)),
          Z.el.classList.toggle("is-cd", t > 0.002)),
          Z.secEl.textContent !== txt && (Z.secEl.textContent = txt));
      }
    }
    D = !0;
  }
  function $(N) {
    const J = n.me.buffs.find((at) => at.id === N),
      Z = T3[N],
      ot =
        J && Number.isFinite(J.timeLeft)
          ? `${J.timeLeft >= 10 ? Math.ceil(J.timeLeft) : J.timeLeft.toFixed(1)} 秒`
          : "持续",
      j = J && J.stacks > 1 ? ` ×${J.stacks}` : "";
    return `<div class="sf-tip__title"><span>${ks(Z.name)}${j}</span><span class="sf-tip__meta sf-num">${ot}</span></div><div>${J ? descHtml(UB(J)) : ""}</div>`;
  }
  function ut(N) {
    C.length = 0;
    for (const J of N.buffs) {
      if (!T3[J.id]) continue;
      let Z = !1;
      for (let ot = 0; ot < C.length; ot++)
        if (C[ot].id === J.id) {
          (J.timeLeft > C[ot].timeLeft && (C[ot] = J), (Z = !0));
          break;
        }
      Z || C.push(J);
    }
    if (
      (C.length > 1 && C.sort((J, Z) => (Q4.get(J.id) ?? 0) - (Q4.get(Z.id) ?? 0)),
      C.length > J4 && (C.length = J4),
      A.size > 0)
    )
      for (const [J, Z] of A) {
        let ot = !1;
        for (const j of C) j.id === J && (ot = !0);
        ot || (Z.off(), Z.el.remove(), A.delete(J));
      }
    for (let J = 0; J < C.length; J++) {
      const Z = C[J];
      let ot = A.get(Z.id);
      if (!ot) {
        const j = T3[Z.id],
          at = z("i", "sf-hud__buff-cd"),
          Rt = z("b", "sf-hud__buff-n sf-num"),
          kt = z("span", `sf-hud__buff is-${j.kind}`);
        ((kt.innerHTML = lH(Z.id)), kt.append(at, Rt), kt.setAttribute("aria-label", j.name));
        const V = Z.id;
        ((ot = { el: kt, setT: br(kt, "--t", 1 / 90), setN: vo(Rt), off: M0(kt, () => $(V)) }),
          A.set(Z.id, ot));
        const U = E.children[J] ?? null;
        E.insertBefore(kt, U);
      }
      (ot.setT(
        Number.isFinite(Z.timeLeft) && Z.duration > 0 && Number.isFinite(Z.duration)
          ? Ef(Z.timeLeft / Z.duration)
          : 1,
      ),
        ot.setN(Z.stacks > 1 ? String(Z.stacks) : ""));
    }
  }
  return {
    el: R,
    update(N) {
      const J = N.me,
        Z = J.stats,
        ot = Math.max(0, J.shield),
        at = J.alive ? Math.max(0, J.hp) : 0,
        rgHp = J.alive ? Math.max(0, Math.min(Math.max(0, Z.maxHp - at), J.slimeRegenPool || 0)) : 0,
        j = Math.max(1, Z.maxHp, at + rgHp + ot);
      (I(at / j), u.style.setProperty("--rg", (rgHp / j).toFixed(4)), P(ot / j), B(Math.ceil(at)), G(Math.round(Z.maxHp)), q(Math.round(ot)));
      let gs = 0;
      for (let gi = 0; gi < J.buffs.length; gi++) {
        if (J.buffs[gi].id === "paperboy_gloom") {
          gs = J.buffs[gi].stacks;
          break;
        }
      }
      const gDmg = gs > 0 ? Math.min(at, Z.maxHp * gs * 0.01) : 0;
      (u.style.setProperty("--gl", ((at - gDmg) / j).toFixed(4)),
        u.style.setProperty("--gw", (gDmg / j).toFixed(4)));
      const Rt = at / Math.max(1, Z.maxHp);
      (H(Rt < 0.25), nt(Rt >= 0.25 && Rt < 0.5));
      if (J.heroId === "skeleton" && J.skel) {
        const sk = J.skel,
          cap = Math.max(1, sk.cap || Z.maxHp * 0.25),
          hCap = Math.max(cap, sk.headCap || cap);
        skMode(!0);
        tdMode(!1);
        tdBurrowCls(!1);
        skInvuln(J.buffs.some((bf) => bf.id === "skeleton_invuln"));
        P(Math.min(1, ot / Math.max(1, Z.maxHp)));
        for (let si = 0; si < skSegs.length; si++) {
          const seg = skSegs[si],
            pCap = seg.key === "head" ? hCap : cap,
            grow = (pCap / cap).toFixed(3),
            val = J.alive ? Math.max(0, sk[seg.key] || 0) : 0;
          seg.lblEl.textContent !== seg.lbl && (seg.lblEl.textContent = seg.lbl);
          seg.lastGrow !== grow && ((seg.lastGrow = grow), (seg.el.style.flexGrow = grow));
          (seg.setP(Math.min(1, val / pCap)), seg.setBroken(val <= 0));
        }
      } else if (J.heroId === "thunderdragon") {
        // 下方 UI 共用一条完整血条，不分成 4 段；潜地时保留淡蓝边框提示
        skMode(!1);
        tdMode(!1);
        skInvuln(!1);
        tdBurrowCls(J.buffs.some((bf) => bf.id === "thunderdragon_burrow"));
      } else {
        (skMode(!1), tdMode(!1), tdBurrowCls(!1), skInvuln(!1));
      }
      const kt = Math.round(j);
      kt !== st && ((st = kt), u.style.setProperty("--seg", `${((1e3 / j) * 100).toFixed(3)}%`));
      const V = Math.round(Z.maxMana),
        U = Math.floor(Math.max(0, J.mana));
      (F(V > 0 ? U / V : 0),
        (U !== tt || V !== it) && ((tt = U), (it = V), et(`${U} / ${V}`)),
        J.chargeBar
          ? (cbShow(!0), Fcb(Math.max(0, Math.min(1, J.chargeBar.ratio || 0))), cbFull(!!J.chargeBar.full))
          : cbShow(!1),
        L(J.xpToNext > 0 ? Ef(J.xp / J.xpToNext) : 1),
        ct(J.level),
        T(Math.floor(J.gold)),
        mt(!J.alive),
        J.alive || rt(Math.ceil(J.respawnIn)));
      for (let ht = 0; ht < y.length; ht++) _[ht](y[ht][1](J));
      (Q(J), ut(J));
    },
    handleEvent(N, J) {
      N.type === "levelUp" && N.unitId === J.state.playerId && uo(o, "is-up");
    },
    dispose() {
      for (const N of i) N();
      for (const N of S) N.off?.();
      for (const N of A.values()) N.off();
      A.clear();
    },
  };
}

const PG = Jn(`
/* ── 比分牌：贴着屏幕上沿的倒梯形，左蓝右红，中间垂下一块计时牌 ── */
.sf-hud__score { position: absolute; left: 50%; top: 0; z-index: 3; transform: translateX(-50%); padding-top: var(--sf-safe-t); filter: drop-shadow(0 4u 10u rgba(2, 4, 12, 0.55)); }
.sf-hud__score-plate {
  position: relative; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; width: 356u; height: 40u; padding: 0 22u;
  clip-path: polygon(0 0, 100% 0, calc(100% - 16u) 100%, 16u 100%);
  background:
    linear-gradient(90deg, rgba(232, 199, 122, 0), rgba(255, 231, 173, 0.9) 22%, rgba(255, 231, 173, 0.25) 42%, rgba(255, 231, 173, 0.25) 58%, rgba(255, 231, 173, 0.9) 78%, rgba(232, 199, 122, 0)) left bottom / 100% 1.5px no-repeat,
    linear-gradient(90deg, rgba(34, 104, 214, 0.62), rgba(9, 15, 36, 0.94) 36%, rgba(9, 15, 36, 0.94) 64%, rgba(196, 44, 58, 0.62));
}
/* 击杀数靠近计时牌：蓝侧「队名 塔 击杀」靠右排，红侧镜像 */
.sf-hud__score-side { display: flex; align-items: center; justify-content: flex-end; gap: 9u; min-width: 0; }
.sf-hud__score-side.is-red { flex-direction: row-reverse; }
/* 两位数击杀也要放得下：数字列留足宽度，且不允许被压缩 */
.sf-hud__score-kills { flex: none; font-size: max(20px, 28u); font-weight: 800; line-height: 1; text-shadow: 0 1px 0 rgba(2, 4, 12, 0.9), 0 0 10u currentColor; min-width: 1.35em; text-align: center; }
.is-blue > .sf-hud__score-kills { color: #8cc6ff; }
.is-red > .sf-hud__score-kills { color: #ff8d8d; }
.sf-hud__score-kills.is-bump { animation: sf-hud-bump 0.5s var(--sf-ease-spring); }
.sf-hud__score-towers { display: inline-flex; align-items: center; gap: 3u; font-size: var(--sf-fs-xs); font-weight: 700; color: var(--sf-c-text-2); line-height: 1; }
.sf-hud__score-towers .sf-i { width: 1.25em; height: 1.25em; vertical-align: 0; }
.is-blue > .sf-hud__score-towers .sf-i { color: #6cb6ff; }
.is-red > .sf-hud__score-towers .sf-i { color: #ff7a7a; }
.sf-hud__score-team { font-size: var(--sf-fs-xs); font-weight: 700; letter-spacing: 0.1em; color: var(--sf-c-text-3); line-height: 1; }

.sf-hud__score-mid { position: relative; width: 98u; height: 40u; }
/* 计时牌比两翼多垂下一截：外层金边 + 内层深底，用两层同形裁切叠出描边 */
.sf-hud__clock { position: absolute; left: 50%; top: 0; width: 104u; height: 54u; margin-left: -52u; }
.sf-hud__clock::before, .sf-hud__clock::after { content: ''; position: absolute; clip-path: polygon(0 0, 100% 0, 100% 68%, 50% 100%, 0 68%); }
.sf-hud__clock::before { inset: 0; background: linear-gradient(180deg, rgba(255, 231, 173, 0.25), #f3cf85 70%, #fff4d6); }
.sf-hud__clock::after { inset: 0 1.5px 1.5px; background: linear-gradient(180deg, #0c1530, #16254f 60%, #1c2f60); }
.sf-hud__clock-in { position: absolute; inset: 0; z-index: 1; display: flex; flex-direction: column; align-items: center; padding-top: 5u; }
.sf-hud__time { font-size: max(15px, 19u); font-weight: 800; line-height: 1.1; color: var(--sf-c-gold-100); letter-spacing: 0.04em; }
.sf-hud__wave { display: inline-flex; align-items: center; gap: 3u; margin-top: 1u; font-size: max(10px, 10.5u); font-weight: 700; line-height: 1.2; color: var(--sf-c-cyan-300); }
.sf-hud__wave .sf-i { width: 1.05em; height: 1.05em; vertical-align: 0; }
.sf-hud__wave.is-soon { color: #fff4d6; animation: sf-hud-blink 0.5s steps(2, jump-none) infinite; }
@keyframes sf-hud-bump { 0% { transform: scale(1.7); filter: brightness(2); } 100% { transform: none; filter: none; } }
@keyframes sf-hud-blink { 50% { opacity: 0.45; } }

/* ── 右上角 ── */
.sf-hud__tr { position: absolute; right: var(--hud-r); top: var(--hud-t); z-index: 3; display: flex; align-items: center; gap: 6u; }
.sf-hud__kda { gap: 4u; }
.sf-hud__kda b { font-weight: 800; }
.sf-hud__kda .is-d { color: #ff8d8d; }
.sf-hud__kda .is-a { color: var(--sf-c-text-2); }
.sf-hud__kda i { font-style: normal; color: var(--sf-c-text-4); margin: 0 -1u; }
.sf-hud__kda-cs { display: inline-flex; align-items: center; gap: 4u; margin-left: 6u; padding-left: 8u; box-shadow: inset 1px 0 0 var(--sf-c-line-strong); color: var(--sf-c-text-2); }
.sf-hud__gold { color: var(--sf-c-gold-200); min-width: 76u; }
.sf-hud__gold.is-pop > b { animation: sf-hud-goldpop 0.45s var(--sf-ease-out); }
.sf-hud__gold > b { display: inline-block; font-weight: 800; transform-origin: left center; }
@keyframes sf-hud-goldpop { 0% { transform: scale(1.35); color: #fff; } 100% { transform: none; } }
.sf-hud__tr .sf-iconbtn { width: max(38px, 40u); height: max(38px, 40u); }
.sf-hud__tr .sf-hud__key { right: -4u; bottom: -8u; min-width: max(15px, 16u); height: max(14px, 15u); font-size: max(9px, 9.5u); }

/* ── 小地图下方：视角锁定(Y) & 视野缩放(-/+) ── */
.sf-hud__cam {
  position: absolute;
  left: var(--hud-l);
  top: calc(var(--hud-t) + var(--hud-mini) + 7u);
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 4u;
  padding: 3u 5u;
  border-radius: 9u;
  background: linear-gradient(180deg, rgba(16, 26, 52, 0.88), rgba(9, 15, 32, 0.92));
  box-shadow: 0 4u 14u rgba(2, 4, 12, 0.52), inset 0 0 0 1px rgba(224, 177, 96, 0.34);
  backdrop-filter: blur(6px);
  pointer-events: auto;
}
.sf-hud__cam-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: max(26px, 28u);
  height: max(24px, 26u);
  padding: 0 5u;
  border: 0;
  border-radius: 6u;
  background: rgba(255, 255, 255, 0.06);
  color: var(--sf-c-text);
  font-family: inherit;
  font-size: max(12px, 13u);
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  transition: background 0.14s ease, color 0.14s ease, box-shadow 0.14s ease, opacity 0.14s ease;
}
.sf-hud__cam-btn svg { width: max(14px, 15u); height: max(14px, 15u); display: block; }
.sf-hud__cam-btn:hover:not(:disabled) { background: rgba(255, 255, 255, 0.15); color: #fff; }
.sf-hud__cam-btn:active:not(:disabled) { transform: scale(0.95); }
.sf-hud__cam-btn:disabled { opacity: 0.32; cursor: default; }
.sf-hud__cam-btn.is-lock {
  gap: 4u;
  padding: 0 7u;
  font-size: max(10px, 11u);
  letter-spacing: 0.04em;
  color: var(--sf-c-gold-100);
  background: rgba(224, 177, 96, 0.16);
  box-shadow: inset 0 0 0 1px rgba(255, 214, 130, 0.36);
}
.sf-hud__cam-btn.is-lock.is-free {
  color: #8fe9ff;
  background: rgba(56, 189, 248, 0.18);
  box-shadow: inset 0 0 0 1px rgba(125, 211, 252, 0.55), 0 0 10u rgba(56, 189, 248, 0.25);
}
.sf-hud__cam-btn .sf-hud__key {
  position: static;
  min-width: 14px;
  height: 14px;
  padding: 0 3px;
  font-size: 9px;
  box-shadow: none;
  background: rgba(6, 11, 24, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.2);
}
.sf-hud__cam-sep { width: 1px; height: 14u; background: rgba(255, 255, 255, 0.14); margin: 0 1u; }
.sf-hud__cam-val {
  min-width: max(30px, 32u);
  height: max(24px, 26u);
  padding: 0 4u;
  border: 0;
  border-radius: 5u;
  background: transparent;
  color: var(--sf-c-text-2);
  font-size: max(10.5px, 11.5u);
  font-weight: 700;
  cursor: pointer;
  text-align: center;
}
.sf-hud__cam-val:hover { color: var(--sf-c-gold-100); background: rgba(255, 255, 255, 0.08); }
@media (orientation: portrait) {
  .sf-hud__cam { gap: 2u; padding: 2u 4u; }
  .sf-hud__cam-btn.is-lock .sf-hud__key { display: none; }
}

/* ── 表情下拉：挂在按钮下面，点外面或再点一次关掉 ── */
.sf-hud__emote { position: relative; display: flex; align-items: center; }
.sf-hud__emote-menu {
  position: absolute; top: calc(100% + 9u); right: 0; z-index: 5;
  display: none; flex-direction: column; gap: 2u; min-width: max(150px, 156u);
  padding: 6u; border-radius: 12u;
  background: var(--sf-bg-inset);
  box-shadow: 0 0 0 1px var(--sf-c-line-strong), 0 14u 30u rgba(0, 0, 0, 0.5);
}
.sf-hud__emote.is-open .sf-hud__emote-menu { display: flex; }
.sf-hud__emote.is-open .sf-iconbtn { color: var(--sf-c-gold-200); }
.sf-hud__emote-item {
  display: flex; align-items: center; justify-content: space-between; gap: 14u;
  padding: 8u 10u; border: 0; border-radius: 8u; cursor: pointer;
  background: transparent; color: var(--sf-c-text); font-family: inherit;
  font-size: var(--sf-fs-sm); letter-spacing: 0.04em; text-align: left;
}
.sf-hud__emote-item:hover, .sf-hud__emote-item:focus-visible { background: rgba(255, 255, 255, 0.1); }
.sf-hud__emote-item > i { font-style: normal; color: var(--sf-c-text-3); font-size: max(10px, 10.5u); letter-spacing: 0.02em; }

/* ── 左上小地图与中央比分牌之间：4 名队友头像 + 外围绿色血量环 + 底部大招冷却宝石 ── */
.sf-hud__allies {
  position: absolute;
  top: calc(var(--hud-t) + 2u);
  left: calc(var(--hud-l) + var(--hud-mini) + 12u);
  right: calc(50% + 186u);
  z-index: 3;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 11u;
  pointer-events: none;
}
@media (orientation: landscape) and (min-width: 921px) {
  .sf-hud__allies {
    right: calc(50% + 220u);
    gap: 12u;
  }
}
.sf-hud__ally {
  position: relative;
  flex: none;
  width: max(38px, 46u);
  height: max(38px, 46u);
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  pointer-events: auto;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  filter: drop-shadow(0 3u 8u rgba(2, 6, 16, 0.65));
  transition: transform 0.14s var(--sf-ease-out);
}
.sf-hud__ally:hover, .sf-hud__ally.is-peeking { transform: translateY(-1u) scale(1.05); }
.sf-hud__ally-ring {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}
.sf-hud__ally-ring-bg {
  fill: rgba(7, 13, 28, 0.88);
  stroke: rgba(14, 24, 44, 0.94);
  stroke-width: 4.4;
}
.sf-hud__ally-ring-hp {
  fill: none;
  stroke: #42e86b;
  stroke-width: 3.7;
  stroke-linecap: round;
  transform: rotate(-90deg);
  transform-origin: 24px 24px;
  filter: drop-shadow(0 0 2.5px rgba(66, 232, 107, 0.55));
  transition: stroke-dashoffset 0.14s linear, opacity 0.18s ease;
}
.sf-hud__ally.is-dead .sf-hud__ally-ring-hp { opacity: 0.12; filter: none; }
.sf-hud__ally-face {
  position: absolute;
  inset: max(3.5px, 4.5u);
  border-radius: 50%;
  overflow: hidden;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.2), 0 0 0 1px rgba(4, 9, 20, 0.85);
}
.sf-hud__ally-face.sf-portrait { width: auto; height: auto; }
.sf-hud__ally-face img { width: 100%; height: 100%; object-fit: cover; transition: filter 0.2s ease; }
.sf-hud__ally.is-dead .sf-hud__ally-face { filter: grayscale(1) brightness(0.42); }
.sf-hud__ally-dead {
  position: absolute;
  inset: max(3.5px, 4.5u);
  display: none;
  place-items: center;
  border-radius: 50%;
  font-size: max(13px, 15u);
  font-weight: 800;
  color: #fff;
  text-shadow: 0 1px 3px #000, 0 0 8u rgba(255, 92, 92, 0.9);
  pointer-events: none;
}
.sf-hud__ally.is-dead .sf-hud__ally-dead { display: grid; }
.sf-hud__ally-gem {
  position: absolute;
  left: 50%;
  bottom: -6.5u;
  transform: translateX(-50%);
  width: max(14px, 17u);
  height: max(14px, 17u);
  pointer-events: none;
  transition: filter 0.22s ease, transform 0.22s var(--sf-ease-out);
}
.sf-hud__ally-gem svg { width: 100%; height: 100%; display: block; overflow: visible; }
.sf-hud__ally.is-ult-ready .sf-hud__ally-gem {
  filter: drop-shadow(0 0 5px rgba(72, 224, 255, 0.95)) drop-shadow(0 0 2px rgba(205, 250, 255, 0.9));
  animation: sf-hud-gem-ready 2.1s ease-in-out infinite;
}
@keyframes sf-hud-gem-ready {
  0%, 100% { transform: translateX(-50%) scale(1); }
  50% { transform: translateX(-50%) scale(1.1); }
}

/* 横屏逐级收紧：屏越窄，比分牌与右上角越挤（按两位数击杀、五位数金币的最坏情况留位置） */
/* ≤920px(主流手机横屏)：去掉队名与补兵 */
@media (orientation: landscape) and (max-width: 920px) {
  .sf-hud__score-plate { width: 300u; padding: 0 20u; }
  .sf-hud__score-team { display: none; }
  .sf-hud__kda-cs { display: none; }
  .sf-hud__gold { min-width: 0; }
  .sf-hud__tr { gap: 5u; }
  .sf-hud__allies { right: calc(50% + 156u); gap: 7u; }
  .sf-hud__ally { width: max(32px, 38u); height: max(32px, 38u); }
  .sf-hud__ally-gem { width: max(12px, 14u); height: max(12px, 14u); bottom: -5.5u; }
}
/* ≤700px(小手机)：比分牌只留击杀与计时，右上角再压一压 */
@media (orientation: landscape) and (max-width: 700px) {
  .sf-hud__score-plate { width: 204u; padding: 0 14u; }
  .sf-hud__score-towers { display: none; }
  .sf-hud__kda > .sf-i { display: none; }
  .sf-hud__tr { gap: 4u; }
  .sf-hud__tr .sf-hud__chip { padding: 0 8u; }
  .sf-hud__allies { right: calc(50% + 108u); gap: 5u; left: calc(var(--hud-l) + var(--hud-mini) + 6u); }
  .sf-hud__ally { width: max(28px, 33u); height: max(28px, 33u); }
  .sf-hud__ally-gem { width: max(11px, 12u); height: max(11px, 12u); bottom: -4.5u; }
}
/* ≤620px(568 宽一类的极小屏)：居中已经放不下，比分牌改为紧贴小地图右侧 */
@media (orientation: landscape) and (max-width: 620px) {
  .sf-hud { --hud-mini: 156u; }
  .sf-hud__score { left: calc(var(--hud-l) + var(--hud-mini) + 6u); transform: none; }
  .sf-hud__allies { left: calc(var(--hud-l) + var(--hud-mini) + 8u); right: auto; top: calc(var(--hud-t) + 52u); justify-content: flex-start; gap: 6u; }
}
/* 竖屏：比分牌挪到小地图右侧，第二行放个人数据与按钮（宽度只有小地图右边那一截，数值牌用紧凑样式） */
@media (orientation: portrait) {
  .sf-hud__score { left: calc(var(--hud-l) + var(--hud-mini) + 8u); right: var(--hud-r); top: 0; transform: none; }
  .sf-hud__score-plate { width: auto; padding: 0 16u; }
  .sf-hud__score-team { display: none; }
  .sf-hud__tr { top: calc(var(--hud-t) + 56u); gap: 4u; }
  .sf-hud__tr .sf-hud__chip { height: max(27px, 31u); padding: 0 7u; gap: 4u; font-size: var(--sf-fs-xs); }
  .sf-hud__kda > .sf-i, .sf-hud__kda-cs { display: none; }
  .sf-hud__gold { min-width: 0; }
  .sf-hud__tr .sf-iconbtn { width: max(36px, 40u); height: max(36px, 40u); }
  .sf-hud__allies { left: calc(var(--hud-l) + var(--hud-mini) + 8u); right: var(--hud-r); top: calc(var(--hud-t) + 100u); justify-content: flex-start; gap: 7u; }
  .sf-hud__ally { width: max(32px, 36u); height: max(32px, 36u); }
}
`);

function DG(n) {
  Zn("sf-hud-top", PG);
  const t = (q, et = "") => z("span", q, et),
    e = t("sf-hud__score-kills sf-num", "0"),
    s = t("sf-hud__score-kills sf-num", "0"),
    i = t("sf-num", "0"),
    a = t("sf-num", "0"),
    o = z("span", "sf-hud__score-towers", _e(Vt("tower")), i),
    r = z("span", "sf-hud__score-towers", _e(Vt("tower")), a);
  ((o.title = "我方已推掉的塔"), (r.title = "敌方已推掉的塔"));
  const l = t("sf-hud__time sf-num", "00:00"),
    c = t("sf-num", ""),
    f = z("span", "sf-hud__wave", _e(Vt("hourglass")), c);
  f.title = "下一波小兵";
  const d = z(
      "div",
      "sf-hud__score",
      z(
        "div",
        "sf-hud__score-plate",
        z("div", "sf-hud__score-side is-blue", t("sf-hud__score-team", "蓝"), o, e),
        z("div", "sf-hud__score-mid"),
        z("div", "sf-hud__score-side is-red", t("sf-hud__score-team", "红"), r, s),
      ),
      z("div", "sf-hud__clock", z("div", "sf-hud__clock-in", l, f)),
    ),
    h = z("b", "sf-num", "0"),
    u = z("b", "sf-num is-d", "0"),
    m = z("b", "sf-num is-a", "0"),
    x = z("b", "sf-num", "0"),
    p = z(
      "div",
      "sf-hud__chip sf-hud__kda",
      _e(Vt("kill")),
      h,
      z("i", null, "/"),
      u,
      z("i", null, "/"),
      m,
      z("span", "sf-hud__kda-cs", _e(Vt("cs")), x),
    );
  p.title = "击杀 / 阵亡 / 助攻 · 补兵";
  const g = z("b", "sf-num", "0"),
    y = z("div", "sf-hud__chip sf-hud__gold", _e(Vt("gold")), g);
  y.title = "金币";
  const v = T0({ icon: Vt("scoreboard"), label: "战况", onClick: () => n.actions.toggleScoreboard() });
  v.appendChild(z("span", "sf-hud__key", "Tab"));
  // 表情：四个动作正好对应卡丁车那套标准动作里的 嘲讽 / 笑话 / 跳舞 / 庆祝
  const EMOTES = [
      ["taunt", "嘲讽", "Ctrl 1"],
      ["joke", "笑话", "Ctrl 2"],
      ["dance", "跳舞", "Ctrl 3"],
      ["cheer", "庆祝", "Ctrl 4"],
    ],
    emoteMenu = z("div", "sf-hud__emote-menu");
  for (const [nm, label, key] of EMOTES) {
    const btn = z("button", "sf-hud__emote-item", z("span", null, label), z("i", null, key));
    ((btn.type = "button"),
      (btn.dataset.sfSnd = "select"),
      btn.addEventListener("click", (ev) => {
        (ev.stopPropagation(), n.actions.emote(nm), setEmoteOpen(!1));
      }),
      emoteMenu.appendChild(btn));
  }
  const emoteBtn = T0({
      icon: Vt("emote"),
      label: "表情（Ctrl 1-4）",
      onClick: (ev) => {
        (ev.stopPropagation(), setEmoteOpen(!emoteOpen));
      },
    }),
    emote = z("div", "sf-hud__emote", emoteBtn, emoteMenu);
  let emoteOpen = !1,
    emoteOff = null;
  // 点面板外面收起来。不用 setTimeout 延后挂：按钮本身在 emote 里，pointerdown 命中它不会关，
  // 接着的 click 再 toggle 一次正好关上。
  function setEmoteOpen(on) {
    if (on === emoteOpen) return;
    ((emoteOpen = on), emote.classList.toggle("is-open", on));
    if (on) {
      emoteOff = (ev) => {
        emote.contains(ev.target) || setEmoteOpen(!1);
      };
      document.addEventListener("pointerdown", emoteOff, !0);
    } else if (emoteOff) {
      (document.removeEventListener("pointerdown", emoteOff, !0), (emoteOff = null));
    }
  }
  const fsBtn = T0({
    icon: isFullscreen() ? ICON_EXIT_FULLSCREEN : ICON_FULLSCREEN,
    label: isFullscreen() ? "退出全屏" : "全屏横屏",
    onClick: () => toggleFullscreen(),
  });
  fsBtn.hidden = !canFullscreen();
  const fsOff = onFullscreenChange((on) => {
    fsBtn.replaceChildren(_e(on ? ICON_EXIT_FULLSCREEN : ICON_FULLSCREEN));
    const lbl = on ? "退出全屏" : "全屏横屏";
    fsBtn.setAttribute("aria-label", lbl);
    fsBtn.title = lbl;
  });
  const codexBtn = T0({ icon: Vt("codex"), label: "图鉴", onClick: () => n.actions.openCodex() });
  const _ = T0({ icon: Vt("pause"), label: "暂停 / 设置", onClick: () => n.actions.openSettings() });
  _.appendChild(z("span", "sf-hud__key", "Esc"));
  const k = z("div", "sf-hud__tr", p, y, v, codexBtn, emote, fsBtn, _),
    alliesEl = z("div", "sf-hud__allies"),
    ICON_CAM_LOCK =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none"/></svg>',
    ICON_CAM_FREE =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.4-2.1"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none"/></svg>',
    camLockIcon = z("span", null),
    camLockTxt = z("span", null, "锁定"),
    camLockKey = z("span", "sf-hud__key", "Y"),
    camLockBtn = z("button", "sf-hud__cam-btn is-lock", camLockIcon, camLockTxt, camLockKey),
    camOutBtn = z("button", "sf-hud__cam-btn", "−"),
    camValBtn = z("button", "sf-hud__cam-val sf-num", "1.0×"),
    camInBtn = z("button", "sf-hud__cam-btn", "+"),
    camBar = z("div", "sf-hud__cam", camLockBtn, z("i", "sf-hud__cam-sep"), camOutBtn, camValBtn, camInBtn);
  ((camLockBtn.type = "button"),
    (camLockBtn.tabIndex = -1),
    camLockBtn.setAttribute("data-hud-hit", ""),
    (camOutBtn.type = "button"),
    (camOutBtn.tabIndex = -1),
    camOutBtn.setAttribute("data-hud-hit", ""),
    (camValBtn.type = "button"),
    (camValBtn.tabIndex = -1),
    camValBtn.setAttribute("data-hud-hit", ""),
    (camInBtn.type = "button"),
    (camInBtn.tabIndex = -1),
    camInBtn.setAttribute("data-hud-hit", ""),
    (camOutBtn.title = "拉远视野（滚轮向下）"),
    (camInBtn.title = "拉近视野（滚轮向上）"),
    (camValBtn.title = "当前视野倍率（点击切换预设）"));
  camLockBtn.addEventListener("click", (ev) => {
    (ev.stopPropagation(), n.actions.toggleCameraLock?.());
  });
  camOutBtn.addEventListener("click", (ev) => {
    (ev.stopPropagation(), n.actions.adjustCameraZoom?.(0.17));
  });
  camInBtn.addEventListener("click", (ev) => {
    (ev.stopPropagation(), n.actions.adjustCameraZoom?.(-0.17));
  });
  camValBtn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    const cur = n.host.getCameraZoom ? n.host.getCameraZoom() : 1;
    const next = cur < 1.25 ? 1.35 : cur < 1.65 ? 1.7 : 1;
    n.actions.setCameraZoom?.(next);
  });
  let lastCamLocked = null,
    lastCamZoom = -1;
  function syncCamUi() {
    const locked = n.host.isCameraLocked ? n.host.isCameraLocked() : !0;
    const zoom = n.host.getCameraZoom ? n.host.getCameraZoom() : 1;
    if (locked !== lastCamLocked) {
      lastCamLocked = locked;
      camLockBtn.classList.toggle("is-free", !locked);
      camLockIcon.innerHTML = locked ? ICON_CAM_LOCK : ICON_CAM_FREE;
      camLockTxt.textContent = locked ? "锁定" : "自由";
      camLockBtn.title = locked
        ? "视角已锁定英雄（按 Y 切换自由视角）"
        : "自由视角（移鼠至屏边移屏，按住 Ctrl 锁定英雄，按 Y 重新锁定）";
    }
    if (Math.abs(zoom - lastCamZoom) > 0.005) {
      lastCamZoom = zoom;
      camValBtn.textContent = `${zoom.toFixed(1)}×`;
      camInBtn.disabled = zoom <= 1.01;
      camOutBtn.disabled = zoom >= 1.84;
    }
  }
  syncCamUi();
  const M = Vn(e),
    S = Vn(s),
    b = Vn(i),
    w = Vn(a),
    T = Vn(l, gk),
    E = vo(c),
    A = Vn(h),
    C = Vn(u),
    R = Vn(m),
    I = Vn(x),
    P = Vn(g);
  alliesEl.setAttribute("aria-label", "队友状态");

  // ── 4 名队友头像（外围绿色血量环 + 底部大招冷却宝石：灰 -> 渐蓝 -> 亮蓝） ──
  const ALLY_RING_C = 2 * Math.PI * 21;
  const allySlots = [];
  let allySig = "";
  let peekAllyId = null;
  let peekPointerId = null;

  function endAllyPeek() {
    if (peekAllyId === null) return;
    for (const sl of allySlots) sl.btn.classList.remove("is-peeking");
    peekAllyId = null;
    peekPointerId = null;
    n.host.setCameraPeek?.(null);
  }

  function clearAllySlots() {
    endAllyPeek();
    for (const sl of allySlots) sl.off?.();
    allySlots.length = 0;
    alliesEl.replaceChildren();
  }

  function lerpRgb(c1, c2, t) {
    const k0 = Math.max(0, Math.min(1, t));
    const r0 = Math.round(c1[0] + (c2[0] - c1[0]) * k0);
    const g0 = Math.round(c1[1] + (c2[1] - c1[1]) * k0);
    const b0 = Math.round(c1[2] + (c2[2] - c1[2]) * k0);
    return `rgb(${r0},${g0},${b0})`;
  }

  function gemColorAt(ratio, ready) {
    if (ready) return { body: "#45dcff", top: "#ccf8ff", rim: "#84ecff", fill: "#5ce6ff" };
    // 0 -> 1：从纯灰逐渐过渡到深蓝/天蓝
    const cGray = [96, 104, 118];
    const cMid = [72, 136, 206];
    const cBlue = [46, 174, 255];
    const body = ratio < 0.55 ? lerpRgb(cGray, cMid, ratio / 0.55) : lerpRgb(cMid, cBlue, (ratio - 0.55) / 0.45);
    const top = lerpRgb([138, 146, 162], [176, 232, 255], ratio);
    const fill = lerpRgb([112, 128, 152], [62, 198, 255], ratio);
    const rim = lerpRgb([130, 140, 156], [122, 218, 255], ratio);
    return { body, top, rim, fill };
  }

  function buildAllySlots(mates) {
    clearAllySlots();
    for (let idx = 0; idx < mates.length; idx++) {
      const h0 = mates[idx];
      const uid = h0.id;
      const clipId = `sf-ally-gem-${uid}-${idx}`;
      const btn = z("button", "sf-hud__ally");
      btn.type = "button";
      btn.tabIndex = -1;
      btn.setAttribute("data-hud-hit", "");
      btn.setAttribute("aria-label", `${z0(Se[h0.heroId]) || h0.name} 队友状态`);

      const ringWrap = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      ringWrap.setAttribute("class", "sf-hud__ally-ring");
      ringWrap.setAttribute("viewBox", "0 0 48 48");
      const bgCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      bgCircle.setAttribute("class", "sf-hud__ally-ring-bg");
      bgCircle.setAttribute("cx", "24");
      bgCircle.setAttribute("cy", "24");
      bgCircle.setAttribute("r", "21");
      const hpCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      hpCircle.setAttribute("class", "sf-hud__ally-ring-hp");
      hpCircle.setAttribute("cx", "24");
      hpCircle.setAttribute("cy", "24");
      hpCircle.setAttribute("r", "21");
      hpCircle.setAttribute("stroke-dasharray", ALLY_RING_C.toFixed(2));
      hpCircle.setAttribute("stroke-dashoffset", "0");
      ringWrap.append(bgCircle, hpCircle);

      const face = Zh(n.host, lookId(h0.heroId, !1), "sf-hud__ally-face");
      const deadTxt = z("span", "sf-hud__ally-dead sf-num");

      // 底部大招冷却宝石（菱形多面宝石：灰色底座 + 自底向上渐蓝充能 + 亮蓝就绪高光）
      const gemWrap = z("span", "sf-hud__ally-gem");
      gemWrap.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true">
        <defs>
          <clipPath id="${clipId}"><rect class="sf-gem-clip" x="0" y="20" width="20" height="0"/></clipPath>
        </defs>
        <polygon class="sf-gem-base" points="10,1.5 18.2,10 10,18.5 1.8,10" fill="#5e6778" stroke="#081020" stroke-width="1.9" stroke-linejoin="round"/>
        <polygon class="sf-gem-fill" points="10,1.5 18.2,10 10,18.5 1.8,10" fill="#3bb6ff" clip-path="url(#${clipId})"/>
        <polygon class="sf-gem-top" points="10,2.7 15.8,9.6 10,11.2 4.2,9.6" fill="rgba(255,255,255,0.22)"/>
        <polygon class="sf-gem-rim" points="10,1.5 18.2,10 10,18.5 1.8,10" fill="none" stroke="rgba(165,178,198,0.55)" stroke-width="0.95" stroke-linejoin="round"/>
      </svg>`;
      const gemBase = gemWrap.querySelector(".sf-gem-base");
      const gemFill = gemWrap.querySelector(".sf-gem-fill");
      const gemClip = gemWrap.querySelector(".sf-gem-clip");
      const gemTop = gemWrap.querySelector(".sf-gem-top");
      const gemRim = gemWrap.querySelector(".sf-gem-rim");

      btn.append(ringWrap, face, deadTxt, gemWrap);

      // 按住头像可临时切镜头查看该队友，松开自动回位
      btn.addEventListener("pointerdown", (ev) => {
        if (ev.button !== 0) return;
        ev.stopPropagation();
        const cur = n.hero(uid);
        if (!cur) return;
        peekAllyId = uid;
        peekPointerId = ev.pointerId;
        btn.classList.add("is-peeking");
        try {
          btn.setPointerCapture(ev.pointerId);
        } catch {}
        n.host.setCameraPeek?.({ x: cur.pos.x, y: cur.pos.y });
      });
      const releasePeek = (ev) => {
        if (peekPointerId !== null && ev.pointerId === peekPointerId) endAllyPeek();
      };
      btn.addEventListener("pointerup", releasePeek);
      btn.addEventListener("pointercancel", releasePeek);

      const off = M0(btn, () => {
        const cur = n.hero(uid);
        if (!cur) return "";
        const heroDef = Se[cur.heroId];
        const nm = heroDef ? z0(heroDef) : cur.name;
        const hpPct = cur.alive ? Math.round((cur.hp / Math.max(1, cur.stats.maxHp)) * 100) : 0;
        const hpLine = cur.alive
          ? `生命 <span class="sf-num" style="color:#6cf58e">${Math.ceil(cur.hp)} / ${Math.round(cur.stats.maxHp)} (${hpPct}%)</span>`
          : `<span style="color:#ff8d8d">阵亡 · 剩余 <b class="sf-num">${Math.ceil(cur.respawnIn)}</b> 秒复活</span>`;
        const ult = cur.skills?.ult;
        const learned = !!(ult && ult.level > 0);
        const cd = learned ? Math.max(0, ult.cd || 0) : 0;
        const ultLine = !learned
          ? `<span style="color:#9aa4b8">大招：未习得</span>`
          : cd <= 0.05
            ? `<span style="color:#5ce8ff;font-weight:700">大招：已就绪</span>`
            : `<span style="color:#7fc4ff">大招冷却中 · 剩余 <b class="sf-num">${cd >= 10 ? Math.ceil(cd) : cd.toFixed(1)}</b> 秒</span>`;
        return `<div class="sf-tip__title"><span>${ks(nm)}</span><span class="sf-tip__meta sf-num">Lv.${cur.level}</span></div><div>${hpLine}</div><div style="margin-top:2px">${ultLine}</div><div style="margin-top:3px;font-size:0.9em;color:var(--sf-c-text-3)">按住可观察队友位置</div>`;
      });

      alliesEl.appendChild(btn);
      allySlots.push({
        uid,
        btn,
        hpCircle,
        deadTxt,
        gemBase,
        gemFill,
        gemClip,
        gemTop,
        gemRim,
        setDead: is(btn, "is-dead"),
        setUltReady: is(btn, "is-ult-ready"),
        setDeadSec: vo(deadTxt),
        lastHp: -1,
        lastUlt: -1,
        lastReady: null,
        off,
      });
    }
  }

  let F = -1,
    L = -1,
    B = -1,
    G = !1;
  return {
    els: [d, alliesEl, k, camBar],
    syncCamUi,
    update(q) {
      syncCamUi();
      const et = q.state,
        ct = et.teams[q.team],
        rt = et.teams[q.team === 0 ? 1 : 0];
      (M(ct.kills),
        S(rt.kills),
        ct.kills !== F && (F >= 0 && uo(e, "is-bump"), (F = ct.kills)),
        rt.kills !== L && (L >= 0 && uo(s, "is-bump"), (L = rt.kills)),
        b(ct.towersDestroyed),
        w(rt.towersDestroyed),
        T(Math.floor(et.time)));
      const mt = Math.ceil(et.nextWaveIn);
      E(mt > 0 ? `${mt}秒` : "出兵");
      const nt = mt > 0 && mt <= 3;
      nt !== G && ((G = nt), f.classList.toggle("is-soon", nt));
      const H = q.me;
      (A(H.kills), C(H.deaths), R(H.assists), I(H.cs));
      const st = Math.floor(H.gold);
      (P(st), st !== B && (B >= 0 && st - B >= 15 && uo(y, "is-pop"), (B = st)));

      // 更新 4 名队友头像的绿色血量环、复活倒计时与底部大招冷却宝石
      const mates = [];
      for (const hh of et.heroes) {
        if (hh.team === q.team && hh.id !== H.id) {
          mates.push(hh);
          if (mates.length >= 4) break;
        }
      }
      const sig = mates.map((hh) => `${hh.id}:${hh.heroId}`).join(",");
      if (sig !== allySig) {
        allySig = sig;
        buildAllySlots(mates);
      }
      for (let idx = 0; idx < allySlots.length; idx++) {
        const sl = allySlots[idx],
          hh = mates[idx];
        if (!hh) continue;
        if (peekAllyId === hh.id) {
          n.host.setCameraPeek?.({ x: hh.pos.x, y: hh.pos.y });
        }
        const dead = !hh.alive;
        sl.setDead(dead);
        if (dead) sl.setDeadSec(String(Math.max(1, Math.ceil(hh.respawnIn || 0))));

        const hpRatio = dead ? 0 : Ef(hh.hp / Math.max(1, hh.stats.maxHp));
        if (Math.abs(hpRatio - sl.lastHp) > 0.004 || (hpRatio === 0 && sl.lastHp !== 0) || (hpRatio === 1 && sl.lastHp !== 1)) {
          sl.lastHp = hpRatio;
          sl.hpCircle.setAttribute("stroke-dashoffset", (ALLY_RING_C * (1 - hpRatio)).toFixed(2));
        }

        const ult = hh.skills?.ult;
        const learned = !!(ult && ult.level > 0);
        const cd = learned ? Math.max(0, ult.cd || 0) : 0;
        const cdFallback = Se[hh.heroId]?.skills?.ult?.cooldown?.[Math.max(0, (ult?.level || 1) - 1)] || 45;
        const cdMax = learned ? Math.max(cd, ult.cdMax || cdFallback || 45) : 1;
        const ready = learned && cd <= 0.05;
        const ratio = !learned ? 0 : ready ? 1 : Ef(1 - cd / Math.max(1, cdMax));

        if (sl.lastReady !== ready || Math.abs(ratio - sl.lastUlt) > 0.008) {
          sl.lastReady = ready;
          sl.lastUlt = ratio;
          sl.setUltReady(ready);
          const col = gemColorAt(ratio, ready);
          sl.gemBase.setAttribute("fill", ready ? col.body : lerpRgb([86, 93, 108], [60, 128, 198], ratio * 0.72));
          sl.gemFill.setAttribute("fill", col.fill);
          const fillH = ready ? 20 : ratio * 17.2;
          const fillY = ready ? 0 : 18.6 - fillH;
          sl.gemClip.setAttribute("y", fillY.toFixed(2));
          sl.gemClip.setAttribute("height", fillH.toFixed(2));
          sl.gemTop.setAttribute("fill", ready ? "rgba(222,253,255,0.78)" : `rgba(220,244,255,${(0.16 + ratio * 0.34).toFixed(2)})`);
          sl.gemRim.setAttribute("stroke", col.rim);
        }
      }
    },
    dispose() {
      (clearAllySlots(), fsOff(), setEmoteOpen(!1));
    },
  };
}

const zG = 2,
  NG = Jn(`
/* 对局结束：收起操作类部件，把画面留给终局演出与结算页 */
.sf-hud__skills, .sf-hud__joy, .sf-hud__shopbar, .sf-hud__status, .sf-hud__allies, .sf-hud__cam { transition: opacity 0.5s linear; }
.sf-hud.is-over .sf-hud__skills, .sf-hud.is-over .sf-hud__joy, .sf-hud.is-over .sf-hud__shopbar, .sf-hud.is-over .sf-hud__status, .sf-hud.is-over .sf-hud__allies, .sf-hud.is-over .sf-hud__cam { opacity: 0; pointer-events: none; }
.sf-hud.is-over .sf-hud__skills *, .sf-hud.is-over .sf-hud__shopbar *, .sf-hud.is-over .sf-hud__status *, .sf-hud.is-over .sf-hud__allies *, .sf-hud.is-over .sf-hud__cam * { pointer-events: none; }
/* 宿主关闭了输入(加载页还盖着 / 提示层开着)：控件与战场都不接指针，暂停对话框除外 */
.sf-hud.is-locked .sf-hud__field, .sf-hud.is-locked button, .sf-hud.is-locked [data-hud-hit] { pointer-events: none; }
.sf-hud.is-locked .sf-dialog-scrim, .sf-hud.is-locked .sf-dialog-scrim button { pointer-events: auto; }
/* EVE 观战模式：隐藏玩家专属技能/状态/商店/死亡界面，展示底部观战控制条 */
.sf-hud.is-spectator .sf-hud__skills,
.sf-hud.is-spectator .sf-hud__joy,
.sf-hud.is-spectator .sf-hud__shopbar,
.sf-hud.is-spectator .sf-hud__status,
.sf-hud.is-spectator .sf-hud__allies,
.sf-hud.is-spectator .sf-hud__death,
.sf-hud.is-spectator .sf-hud__coach,
.sf-hud.is-spectator .sf-hud__tips { display: none !important; }
.sf-hud__spec {
  position: absolute; left: 50%; bottom: max(10u, var(--sf-safe-b)); transform: translateX(-50%); z-index: 4;
  display: flex; align-items: center; gap: 10u; max-width: calc(100vw - 24u); padding: 8u 14u; border-radius: 13u;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(242, 245, 253, 0.95));
  box-shadow: inset 0 1px 0 #ffffff, 0 0 0 1px rgba(30, 44, 96, 0.16), 0 8u 24u rgba(22, 29, 54, 0.24);
  pointer-events: auto;
}
.sf-hud.is-over .sf-hud__spec { opacity: 0; pointer-events: none; }
.sf-hud__spec-team { display: flex; align-items: center; gap: 5u; }
.sf-hud__spec-hero {
  position: relative; width: 38u; height: 38u; padding: 0; margin: 0; border-radius: 8u; cursor: pointer;
  border: 2px solid rgba(30, 44, 96, 0.22); background: #eef1fa; overflow: hidden;
  transition: transform 0.1s, border-color 0.12s, opacity 0.15s;
}
.sf-hud__spec-hero.is-blue { border-color: #2563eb; }
.sf-hud__spec-hero.is-red { border-color: #dc2626; }
.sf-hud__spec-hero.is-on { border-color: #6d28d9; box-shadow: 0 0 0 2px #8b5cf6, 0 4u 12u rgba(109, 40, 217, 0.45); transform: translateY(-2u); }
.sf-hud__spec-hero.is-dead { opacity: 0.42; filter: grayscale(0.85); }
.sf-hud__spec-hero .sf-portrait { width: 100%; height: 100%; border-radius: 0; }
.sf-hud__spec-mid {
  display: flex; align-items: center; gap: 6u; padding: 0 10u;
  border-left: 1px solid rgba(30, 44, 96, 0.14); border-right: 1px solid rgba(30, 44, 96, 0.14);
}
.sf-hud__spec-grp { display: inline-flex; padding: 2u; gap: 2u; border-radius: 8u; border: 1px solid rgba(30, 44, 96, 0.14); background: #e6ebf8; }
.sf-hud__spec-btn {
  height: 28u; padding: 0 10u; border: 0; border-radius: 6u; background: transparent; color: #2d3859;
  font: inherit; font-size: var(--sf-fs-xs); font-weight: 800; cursor: pointer; white-space: nowrap;
}
.sf-hud__spec-btn:hover { color: #161d36; background: rgba(255, 255, 255, 0.78); }
.sf-hud__spec-btn.is-on { color: #ffffff; background: linear-gradient(180deg, #8b5cf6, #6d28d9); }
.sf-hud__spec-pill {
  height: 30u; padding: 0 11u; border-radius: 8u; border: 1px solid rgba(30, 44, 96, 0.2);
  background: #ffffff; color: #1e2a4d; font: inherit; font-size: var(--sf-fs-xs);
  font-weight: 800; cursor: pointer; white-space: nowrap; box-shadow: 0 2u 0 #cbd5ec;
}
.sf-hud__spec-pill:hover { border-color: #6d28d9; color: #5b21b6; background: #f5f0ff; }
.sf-hud__spec-pill.is-on { color: #ffffff; background: linear-gradient(180deg, #8b5cf6, #6d28d9); border-color: #5b21b6; box-shadow: 0 2u 0 #4c1d95; }
`);

function createSpectatorBar(l) {
  const host = l.host;
  const blueWrap = z("div", "sf-hud__spec-team");
  const redWrap = z("div", "sf-hud__spec-team");
  const heroBtns = [];

  for (const h of l.state.heroes) {
    const btn = z("button", `sf-hud__spec-hero ${h.team === 0 ? "is-blue" : "is-red"}`, Zh(host, h.heroId));
    btn.type = "button";
    btn.title = `跟随 ${h.playerName ? `${h.playerName} (${z0(Se[h.heroId])})` : z0(Se[h.heroId])}（再次点击切回自由视角）`;
    btn.addEventListener("click", () => {
      const next = l.state.spectateUnitId === h.id ? -1 : h.id;
      host.setSpectateUnit?.(next);
      host.audio.ui("select");
      syncUi();
    });
    heroBtns.push({ id: h.id, el: btn });
    (h.team === 0 ? blueWrap : redWrap).appendChild(btn);
  }

  const isMpSpec = !!host.isMultiplayer?.();
  const visBtns = [
    [2, "全图"],
    [0, "蓝方"],
    [1, "红方"],
  ].map(([tm, lbl]) => {
    const b = z("button", "sf-hud__spec-btn", lbl);
    b.type = "button";
    b.addEventListener("click", () => {
      host.setSpectateTeam?.(tm);
      host.audio.ui("click");
      syncUi();
    });
    return { tm, el: b };
  });

  const spdBtns = [1, 2, 4].map((spd) => {
    const b = z("button", "sf-hud__spec-btn sf-num", `${spd}×`);
    b.type = "button";
    b.addEventListener("click", () => {
      host.setSimSpeed?.(spd);
      host.audio.ui("click");
      syncUi();
    });
    return { spd, el: b };
  });

  let userPaused = !1;
  const pauseBtn = z("button", "sf-hud__spec-pill", "暂停");
  pauseBtn.type = "button";
  pauseBtn.addEventListener("click", () => {
    userPaused = !userPaused;
    host.setPaused?.(userPaused);
    host.audio.ui("click");
    syncUi();
  });

  const freeBtn = z("button", "sf-hud__spec-pill", "自由视角");
  freeBtn.type = "button";
  freeBtn.addEventListener("click", () => {
    host.setSpectateUnit?.(-1);
    host.audio.ui("select");
    syncUi();
  });

  const sbBtn = z("button", "sf-hud__spec-pill", "战况");
  sbBtn.type = "button";
  sbBtn.addEventListener("click", () => {
    l.actions.toggleScoreboard();
    host.audio.ui("click");
  });

  const midChildren = [z("div", "sf-hud__spec-grp", ...visBtns.map((v) => v.el))];
  if (!isMpSpec) {
    midChildren.push(z("div", "sf-hud__spec-grp", ...spdBtns.map((s) => s.el)), pauseBtn);
  }
  midChildren.push(freeBtn, sbBtn);

  const el = z(
    "div",
    "sf-hud__spec",
    blueWrap,
    z("div", "sf-hud__spec-mid", ...midChildren),
    redWrap,
  );
  el.setAttribute("data-hud-hit", "");

  function syncUi() {
    const curUnit = l.state.spectateUnitId ?? -1,
      curTeam = l.state.spectateTeam ?? 2,
      curSpd = host.getSimSpeed ? host.getSimSpeed() : 1;
    for (const hb of heroBtns) {
      const u = l.hero(hb.id);
      hb.el.classList.toggle("is-on", curUnit === hb.id);
      hb.el.classList.toggle("is-dead", !!u && !u.alive);
    }
    for (const v of visBtns) v.el.classList.toggle("is-on", v.tm === curTeam);
    for (const s of spdBtns) s.el.classList.toggle("is-on", Math.abs(s.spd - curSpd) < 0.05);
    pauseBtn.classList.toggle("is-on", userPaused);
    pauseBtn.textContent = userPaused ? "继续" : "暂停";
    freeBtn.classList.toggle("is-on", curUnit < 0);
  }

  syncUi();
  return {
    el,
    update() {
      syncUi();
    },
  };
}

function Z2(n) {
  for (const t of n.heroes) if (t.id === n.playerId) return t;
  return n.heroes[0];
}

function FG(n, t, e, s = {}) {
  (Hf(), N$(), c$(), Zn("sf-hud-index", NG));
  const i = s.input === "touch" || s.input === "kbm" ? s.input : null,
    initCfg = t.getSettings?.() ?? {},
    isSpec = !!e.spectator,
    a = z("div", `sf-root sf-hud${isSpec ? " is-spectator" : ""}`);
  let o = null,
    r = !1,
    forcedMode = i ?? (initCfg.inputMode === "touch" || initCfg.inputMode === "kbm" ? initCfg.inputMode : null);
  const l = {
      root: a,
      host: t,
      state: e,
      me: Z2(e),
      team: isSpec ? 0 : Z2(e).team,
      mode: E$(forcedMode),
      paused: !1,
      enabled: s.inputEnabled !== !1,
      now: performance.now() / 1e3,
      toast: (tt, it) => v.show(tt, it),
      inputBlocked: () => isSpec || !l.enabled || !l.me.alive || l.paused || l.state.over,
      hero(tt) {
        for (const it of l.state.heroes) if (it.id === tt) return it;
      },
      unit(tt) {
        if (!(tt < 0)) {
          for (const it of l.state.units) if (it.id === tt) return it;
        }
      },
      actions: null,
    },
    c = z("div", "sf-hud__field"),
    f = mG(l),
    d = DG(l),
    h = fG(l),
    u = D$(),
    m = IG(l),
    x = p$(l),
    p = AG(l),
    g = bG(l),
    y = e$(l, { dimTarget: s.dimTarget ?? null, onDeathChange: isSpec ? void 0 : s.onDeathChange }),
    v = i$(l),
    _ = a$(),
    k = o$(l),
    M = oG(l, { banner: u, minimap: f }),
    S = l$(l, isSpec || M.replacesTips ? 0 : (s.tipsSeconds ?? 8)),
    specBar = isSpec ? createSpectatorBar(l) : null;
  function b(tt) {
    if (!(tt === l.mode && a.classList.contains(`sf-hud--${tt}`))) {
      ((l.mode = tt),
        a.classList.toggle("sf-hud--touch", tt === "touch"),
        a.classList.toggle("sf-hud--kbm", tt === "kbm"));
      for (const it of A) it.onMode?.(tt);
    }
  }
  const w = {
    setShop(tt) {
      if (isSpec) return;
      tt !== p.isOpen() &&
        ((tt && l.state.over) || (zi(), tt && (g.setOpen(!1, !1), T.cancelAim()), p.setOpen(tt)));
    },
    toggleShop: () => w.setShop(!p.isOpen()),
    isShopOpen: () => p.isOpen(),
    setScoreboard(tt, it) {
      (tt && it && p.setOpen(!1), g.setOpen(tt, it));
    },
    toggleScoreboard: () => w.setScoreboard(!g.isPinned(), !0),
    isScoreboardPinned: () => g.isPinned(),
    openSettings() {
      o ||
        r ||
        l.state.over ||
        (zi(),
        T.reset(),
        (l.paused = !0),
        t.setPaused(!0),
        (o = ny(a, {
          mode: "match",
          get: () => ({ ...t.getSettings(), autoBuy: l.me.autoBuy === !0 }),
          update: (tt) => {
            (tt.autoBuy !== void 0 && !l.state.over && t.command({ type: "autoBuy", enabled: tt.autoBuy }),
              t.updateSettings(tt));
          },
          autoBuyNote: () =>
            t.getSettings().autoBuy && l.me.autoBuy !== !0 && !l.state.over
              ? "已出售推荐装备，本局自动出装已暂停，点击可重新开启。"
              : null,
          audio: t.audio,
          onReplayTutorial: () => M.restartGuide(),
          onQuit: () => t.quit(),
          onClose: () => {
            ((o = null), (l.paused = !1), r || t.setPaused(!1));
          },
        })));
    },
    openCodex() {
      o ||
        r ||
        l.state.over ||
        (zi(),
        T.reset(),
        (l.paused = !0),
        t.setPaused(!0),
        (o = openCodex(a, {
          host: t,
          initialHeroId: l.me.heroId,
          onClose: () => {
            ((o = null), (l.paused = !1), r || t.setPaused(!1));
          },
        })));
    },
    buy(tt) {
      if (l.state.over) return !1;
      const it = M1(l.me, tt);
      return it.ok
        ? (t.command({ type: "buy", itemId: tt }),
          t.audio.ui("buy"),
          l.toast(`已购买 ${ln[tt].name}`, "good"),
          !0)
        : (t.audio.ui("error"), l.toast(Rk[it.block], "warn"), !1);
    },
    sell(tt) {
      const it = l.me.items[tt];
      if (!it || l.state.over) return;
      const cnt = Math.max(1, l.me.rt?.itemN?.[tt] ?? 0),
        refund = Ek(it) * cnt;
      (t.command({ type: "sell", index: tt }),
        t.audio.ui("confirm"),
        l.toast(`已出售 ${ln[it].name}${cnt > 1 ? ` ×${cnt}` : ""}，返还 ${refund} 金币`, "info"));
    },
    undo() {
      if (l.state.over) return !1;
      const inFnt = l.me.inFountain !== !1 || !l.me.alive;
      if (!inFnt) {
        return (t.audio.ui("error"), l.toast("离开泉水后无法撤回购买", "warn"), !1);
      }
      const stack = l.me.shopUndo;
      if (!stack || !stack.length) {
        return (t.audio.ui("error"), l.toast("没有可撤回的商品", "warn"), !1);
      }
      const top = stack[stack.length - 1],
        def = ln[top.itemId],
        cntTxt = top.count > 1 ? ` ×${top.count}` : "";
      return (
        t.command({ type: "undoShop" }),
        t.audio.ui("confirm"),
        l.toast(`已撤回 ${def ? def.name : top.itemId}${cntTxt}，全额返还 ${top.spent} 金币`, "good"),
        !0
      );
    },
    swapItem(from, to) {
      if (l.state.over || from === to || from < 0 || to < 0 || from >= l.me.items.length || to >= l.me.items.length)
        return !1;
      const aId = l.me.items[from],
        bId = l.me.items[to];
      if (!aId && !bId) return !1;
      if (
        (to === 6 && aId && ln[aId].category !== "consumable") ||
        (from === 6 && bId && ln[bId].category !== "consumable")
      ) {
        return (t.audio.ui("error"), l.toast("消耗品格只能放消耗品", "warn"), !1);
      }
      return (t.command({ type: "swapItem", from, to }), t.audio.ui("select"), !0);
    },
    // 表情：嘲讽 / 笑话 / 跳舞 / 庆祝。时长按当前外观的片段真实长度传下去，
    // 引擎只用它决定"站多久"，动画那边按原速播完（kartAnimDur 拿不到就交给引擎兜底）。
    emote(tt) {
      if (!l.me.alive) return !1;
      const it = lookId(l.me.heroId, !0);
      return (
        t.command({ type: "emote", name: tt, dur: kartAnimDur(it, tt) }),
        t.audio.ui("click"),
        !0
      );
    },
    toggleCameraLock() {
      const next = !(t.isCameraLocked ? t.isCameraLocked() : !0);
      t.setCameraLocked?.(next);
      t.setCameraEdgePan?.(0, 0);
      d.syncCamUi?.();
      t.audio.ui("select");
      l.toast(next ? "视角已锁定英雄" : "已解除视角锁定（鼠标移至屏边移屏，按住 Ctrl 跟随英雄）", "info");
      return next;
    },
    adjustCameraZoom(delta) {
      const zVal = t.adjustCameraZoom ? t.adjustCameraZoom(delta) : 1;
      d.syncCamUi?.();
      return zVal;
    },
    setCameraZoom(zVal) {
      t.setCameraZoom?.(zVal);
      d.syncCamUi?.();
      t.audio.ui("select");
    },
  };
  l.actions = w;
  const applySettings = (cfg) => {
    if (!cfg) return;
    forcedMode = i ?? (cfg.inputMode === "touch" || cfg.inputMode === "kbm" ? cfg.inputMode : null);
    b(forcedMode ?? E$(null));
    const sc = TOUCH_SCALE_MAP[cfg.touchScale] ?? 1;
    a.style.setProperty("--sf-touch-scale", String(sc));
    a.classList.toggle("is-no-extra-atk", cfg.extraAttackBtns === !1);
  };
  const T = A$(l, { field: c, skills: x, minimap: f, forced: forcedMode, getForced: () => forcedMode, setMode: b });
  a.append(
    ...y.els.slice(0, 2),
    c,
    T.joystick,
    f.el,
    ...p.els.slice(0, 1),
    ...d.els,
    h.el,
    k.el,
    m.el,
    x.el,
    u.el,
    ...M.els,
    _.el,
    S.el,
    v.el,
    y.els[2],
    g.el,
    p.els[1],
    ...(specBar ? [specBar.el] : []),
  );
  const E = [
      ["minimap", f],
      ["topbar", d],
      ["feed", h],
      ["banner", u],
      ...(!isSpec ? [["coach", M], ["status", m], ["skills", x], ["shop", p], ["death", y], ["channel", _], ["tips", S]] : []),
      ...(specBar ? [["spec", specBar]] : []),
      ["scoreboard", g],
      ["toasts", v],
      ["fps", k],
      ["input", T],
    ],
    A = E.map((tt) => tt[1]),
    C = A.filter((tt) => tt.update),
    R = A.filter((tt) => tt.handleEvent),
    I = A.filter((tt) => tt.afterEvents);
  let P = !1;
  const F = new Map(),
    L = (tt) => {
      let it = F.get(tt);
      return (
        it ||
          F.set(
            tt,
            (it = { calls: 0, total: 0, max: 0, slow: 0, evBatches: 0, evTotal: 0, evMax: 0, evCur: 0 }),
          ),
        it
      );
    };
  function B(tt) {
    for (let it = 0; it < C.length; it++) {
      const D = C[it],
        Q = performance.now();
      D.update(l, tt);
      const $ = performance.now() - Q,
        ut = L(D);
      (ut.calls++, (ut.total += $), $ > ut.max && (ut.max = $), $ > zG && ut.slow++);
    }
  }
  function G(tt) {
    for (let it = 0; it < R.length; it++) {
      const D = R[it],
        Q = performance.now();
      for (let $ = 0; $ < tt.length; $++) D.handleEvent(tt[$], l);
      L(D).evCur += performance.now() - Q;
    }
    for (let it = 0; it < I.length; it++) {
      const D = I[it],
        Q = performance.now();
      (D.afterEvents(l), (L(D).evCur += performance.now() - Q));
    }
    for (const it of F.values())
      it.evCur <= 0 ||
        (it.evBatches++,
        (it.evTotal += it.evCur),
        it.evCur > it.evMax && (it.evMax = it.evCur),
        (it.evCur = 0));
  }
  (applySettings(initCfg), b(l.mode), a.classList.toggle("is-locked", !l.enabled), n.appendChild(a));
  const q = qx(a, t.audio),
    et = () => {
      document.hidden && s.autoPause !== !1 && !l.state.over && w.openSettings();
    };
  document.addEventListener("visibilitychange", et);
  const ct = 0.4;
  let rt = -1 / 0,
    mt = "";
  function nt(tt) {
    if (!t.setOverlayAvoid || tt - rt < ct) return;
    rt = tt;
    const it = [],
      D = ($) => {
        if (!$) return;
        const ut = $.getBoundingClientRect();
        ut.width < 2 ||
          ut.height < 2 ||
          it.push({
            left: Math.round(ut.left),
            top: Math.round(ut.top),
            right: Math.round(ut.right),
            bottom: Math.round(ut.bottom),
          });
      };
    for (const $ of d.els) D($);
    if ((D(f.el), u.isShowing())) D(u.el.firstElementChild);
    else for (const $ of Array.from(M.els[M.els.length - 1].children)) D($);
    let Q = "";
    for (const $ of it) Q += `${$.left},${$.top},${$.right},${$.bottom};`;
    Q !== mt && ((mt = Q), t.setOverlayAvoid(it));
  }
  let H = !1,
    // HUD 按 30Hz 刷新就够了：模拟本来就是 30Hz（kP=30），60Hz 刷等于一半的 DOM 写入
    // 拿到的是同一份数据。手机上这是白烧的主线程时间。事件仍然即时处理，不等节流。
    hudAcc = 0;
  function st(tt) {
    ((l.state = tt), (l.me = Z2(tt)));
  }
  return {
    el: a,
    update(tt, it) {
      if (!r) {
        st(tt);
        const dtIn = typeof it === "number" && it > 0 ? it : 0;
        hudAcc += dtIn;
        // 没有 dt 的调用路径不节流，避免把界面冻住
        if (dtIn > 0 && tt.over === H && hudAcc < 1 / 30) return;
        const dt = hudAcc || 1 / 60;
        hudAcc = 0;
        if (
          ((l.now = performance.now() / 1e3),
          tt.over !== H &&
            ((H = tt.over),
            a.classList.toggle("is-over", H),
            H && (p.setOpen(!1), g.setOpen(!1, !1), T.reset())),
          P)
        )
          B(dt);
        else for (let D = 0; D < C.length; D++) C[D].update(l, dt);
        nt(l.now);
      }
    },
    handleEvents(tt, it) {
      if (!(r || tt.length === 0)) {
        if ((st(it), (l.now = performance.now() / 1e3), P)) {
          G(tt);
          return;
        }
        for (let D = 0; D < tt.length; D++) {
          const Q = tt[D];
          for (let $ = 0; $ < R.length; $++) R[$].handleEvent(Q, l);
        }
        for (let D = 0; D < I.length; D++) I[D].afterEvents(l);
      }
    },
    dispose() {
      if (!r) {
        ((r = !0), document.removeEventListener("visibilitychange", et), o?.close());
        for (const tt of A) tt.dispose?.();
        (q(), zi(), t.setAim(null), t.setCameraPeek(null), t.setCameraEdgePan?.(0, 0), t.setCameraHoldCenter?.(!1), t.setOverlayAvoid?.(null), a.remove());
      }
    },
    setShopOpen: (tt) => w.setShop(tt),
    setScoreboardOpen: (tt) => w.setScoreboard(tt, !0),
    openSettings: () => w.openSettings(),
    announce(tt, it, D, Q) {
      u.demo({ type: "announce", key: tt, team: it, unitId: D, victimId: Q }, l);
    },
    getInputMode: () => l.mode,
    applySettings,
    setInputEnabled(tt) {
      tt === l.enabled ||
        r ||
        ((l.enabled = tt), a.classList.toggle("is-locked", !tt), tt || (zi(), T.reset()));
    },
    setProfiling(tt) {
      ((P = tt), tt && F.clear());
    },
    coach: { restartGuide: () => M.restartGuide(), debug: () => M.debug() },
    getProfile() {
      const tt = [];
      for (const [it, D] of E) {
        const Q = F.get(D);
        Q &&
          tt.push({
            part: it,
            calls: Q.calls,
            avg: Q.calls > 0 ? Q.total / Q.calls : 0,
            max: Q.max,
            slow: Q.slow,
            evBatches: Q.evBatches,
            evAvg: Q.evBatches > 0 ? Q.evTotal / Q.evBatches : 0,
            evMax: Q.evMax,
          });
      }
      return tt.sort((it, D) => D.max - it.max);
    },
  };
}

const UG = 0.4;

function E0(n, t) {
  return Se[n].skills[t].castTime * UG;
}

function $a(n, t, e) {
  return Nh(Se[n].skills[t], e, 1);
}

function Ck(n, t) {
  const e = Se[n].skills[t].cast;
  return "range" in e ? e.range : 0;
}

function bi(n, t, e) {
  const s = Se[n].skills[t],
    i = s.cast;
  let a,
    o,
    r = 0;
  switch (i.type) {
    case "direction":
      ((a = "dir"), (o = i.range + i.width * 0.5));
      break;
    case "cone":
      ((a = "dir"), (o = i.range), (r = i.range));
      break;
    case "position":
      ((a = "pos"), (o = i.range + i.radius), (r = i.radius));
      break;
    case "target":
      ((a = "target"), (o = i.range));
      break;
    default:
      ((a = "none"), (o = i.radius), (r = i.radius));
      break;
  }
  return {
    heroId: n,
    slot: t,
    name: s.name,
    cast: i,
    param: a,
    reach: o,
    aoeRadius: r,
    autoAimsEnemy: !0,
    damage: null,
    cc: [],
    mobility: null,
    delay: 0,
    projectileSpeed: 0,
    blockedByMinions: !1,
    stopsAtFirstHero: !1,
    hitsNonHeroes: !0,
    duration: 0,
    lock: s.castTime,
    selfBuffs: [],
    immunity: null,
    dodgeable: !1,
    ...e,
  };
}

const ze = $a,
  k1 = Ck,
  d0 = (n, t, e = !1) => {
    const s = k1(n, t);
    return {
      kind: "dash",
      distance: s,
      duration: s / ze(n, t, "dashSpeed"),
      wallBlocked: !0,
      stopsAtHero: e,
      destination: "aim",
    };
  },
  Gi = (n, t = {}) => ({
    type: n,
    base: "damage",
    hits: 1,
    interval: 0,
    repeatRatio: 1,
    nonHeroRatio: 1,
    ...t,
  }),
  Oa = {
    panyue: {
      s1: bi("panyue", "s1", {
        roles: ["engage", "chase"],
        damage: Gi("physical", { ad: "adRatio" }),
        cc: [{ kind: "knockup", duration: ze("panyue", "s1", "knockup"), value: 0 }],
        mobility: d0("panyue", "s1", !0),
        lock: d0("panyue", "s1").duration,
        reach: k1("panyue", "s1") + ze("panyue", "s1", "impactRadius"),
        aoeRadius: ze("panyue", "s1", "impactRadius"),
        dodgeable: !0,
      }),
      s2: bi("panyue", "s2", {
        roles: ["defense", "engage"],
        damage: Gi("magic"),
        cc: [{ kind: "slow", duration: ze("panyue", "s2", "slowDur"), value: ze("panyue", "s2", "slow") }],
        duration: ze("panyue", "s2", "duration"),
        selfBuffs: ["shield", "panyue_bulwark"],
      }),
      ult: bi("panyue", "ult", {
        roles: ["engage", "zone"],
        damage: Gi("physical", { hp: "hpRatio" }),
        cc: [
          { kind: "knockup", duration: ze("panyue", "ult", "knockup"), value: 0 },
          { kind: "slow", duration: ze("panyue", "ult", "zoneDur"), value: ze("panyue", "ult", "slow") },
        ],
        mobility: {
          kind: "leap",
          distance: k1("panyue", "ult"),
          duration: ze("panyue", "ult", "leapTime"),
          wallBlocked: !1,
          stopsAtHero: !1,
          destination: "aim",
        },
        delay: ze("panyue", "ult", "leapTime"),
        duration: ze("panyue", "ult", "zoneDur"),
        lock: ze("panyue", "ult", "leapTime"),
        immunity: "unstoppable",
        dodgeable: !0,
      }),
    },
    chijin: {
      s1: bi("chijin", "s1", {
        roles: ["burst", "waveclear"],
        damage: Gi("physical", { ad: "adRatio" }),
        cc: [{ kind: "slow", duration: ze("chijin", "s1", "slowDur"), value: ze("chijin", "s1", "slow") }],
        delay: E0("chijin", "s1"),
      }),
      s2: bi("chijin", "s2", {
        roles: ["chase", "escape", "steroid"],
        damage: Gi("physical", { ad: "adRatio" }),
        mobility: d0("chijin", "s2"),
        lock: d0("chijin", "s2").duration,
        duration: ze("chijin", "s2", "asDur"),
        selfBuffs: ["chijin_blaze"],
      }),
      ult: bi("chijin", "ult", {
        roles: ["burst", "zone", "waveclear"],
        damage: Gi("physical", {
          ad: "adRatio",
          hits: Math.round(ze("chijin", "ult", "duration") / ze("chijin", "ult", "tick")),
          interval: ze("chijin", "ult", "tick"),
        }),
        delay: Se.chijin.skills.ult.castTime,
        duration: ze("chijin", "ult", "duration"),
        lock: 0,
        selfBuffs: ["chijin_spin", "dmg_reduction"],
        dodgeable: !0,
      }),
    },
    xingli: {
      s1: bi("xingli", "s1", {
        roles: ["poke", "waveclear"],
        damage: Gi("magic", { ap: "apRatio" }),
        delay: E0("xingli", "s1"),
        projectileSpeed: ze("xingli", "s1", "speed"),
        dodgeable: !0,
      }),
      s2: bi("xingli", "s2", {
        roles: ["engage", "zone", "waveclear"],
        damage: Gi("magic", { ap: "apRatio" }),
        cc: [
          { kind: "pull", duration: 0, value: ze("xingli", "s2", "pull") },
          { kind: "slow", duration: ze("xingli", "s2", "slowDur"), value: ze("xingli", "s2", "slow") },
        ],
        delay: ze("xingli", "s2", "delay"),
        dodgeable: !0,
      }),
      ult: bi("xingli", "ult", {
        roles: ["burst", "zone", "waveclear"],
        damage: Gi("magic", {
          ap: "apRatio",
          hits: ze("xingli", "ult", "waves"),
          interval: ze("xingli", "ult", "duration") / ze("xingli", "ult", "waves"),
        }),
        cc: [
          { kind: "slow", duration: ze("xingli", "ult", "slowDur"), value: ze("xingli", "ult", "slow") },
          { kind: "stun", duration: Se.xingli.passive.values.stun, value: 0 },
        ],
        delay: ze("xingli", "ult", "delay"),
        duration: ze("xingli", "ult", "duration"),
        dodgeable: !0,
      }),
    },
    fengling: {
      s1: bi("fengling", "s1", {
        roles: ["poke", "waveclear"],
        damage: Gi("physical", { ad: "adRatio", nonHeroRatio: ze("fengling", "s1", "minionRatio") }),
        cc: [
          { kind: "slow", duration: ze("fengling", "s1", "slowDur"), value: ze("fengling", "s1", "slow") },
        ],
        delay: E0("fengling", "s1"),
        projectileSpeed: ze("fengling", "s1", "speed"),
        stopsAtFirstHero: !0,
        dodgeable: !0,
      }),
      s2: bi("fengling", "s2", {
        roles: ["escape", "steroid"],
        autoAimsEnemy: !1,
        mobility: d0("fengling", "s2"),
        lock: d0("fengling", "s2").duration,
        duration: ze("fengling", "s2", "critWindow"),
        hitsNonHeroes: !1,
        selfBuffs: ["haste", "fengling_crit"],
      }),
      ult: bi("fengling", "ult", {
        roles: ["zone", "waveclear", "burst"],
        damage: Gi("physical", {
          ad: "adRatio",
          hits: Math.round(ze("fengling", "ult", "duration") / ze("fengling", "ult", "tick")),
          interval: ze("fengling", "ult", "tick"),
        }),
        cc: [
          { kind: "slow", duration: ze("fengling", "ult", "slowDur"), value: ze("fengling", "ult", "slow") },
        ],
        delay: ze("fengling", "ult", "delay"),
        duration: ze("fengling", "ult", "duration"),
        dodgeable: !0,
      }),
    },
    yeque: {
      s1: bi("yeque", "s1", {
        roles: ["chase", "burst", "escape", "waveclear"],
        damage: Gi("physical", { ad: "adRatio" }),
        mobility: d0("yeque", "s1"),
        lock: d0("yeque", "s1").duration,
      }),
      s2: bi("yeque", "s2", {
        roles: ["poke", "burst", "waveclear"],
        damage: Gi("physical", {
          ad: "adRatio",
          hits: ze("yeque", "s2", "blades"),
          repeatRatio: ze("yeque", "s2", "repeatRatio"),
        }),
        cc: [{ kind: "slow", duration: ze("yeque", "s2", "slowDur"), value: ze("yeque", "s2", "slow") }],
        delay: E0("yeque", "s2"),
        projectileSpeed: ze("yeque", "s2", "speed"),
        blockedByMinions: !0,
        stopsAtFirstHero: !0,
        dodgeable: !0,
      }),
      ult: bi("yeque", "ult", {
        roles: ["execute", "chase", "burst"],
        damage: Gi("physical", { ad: "adRatio", missing: "missingRatio" }),
        mobility: {
          kind: "blink",
          distance: k1("yeque", "ult"),
          duration: ze("yeque", "ult", "vanish"),
          wallBlocked: !1,
          stopsAtHero: !1,
          destination: "behindTarget",
        },
        delay: ze("yeque", "ult", "vanish"),
        lock: ze("yeque", "ult", "vanish"),
        hitsNonHeroes: !1,
        immunity: "untargetable",
      }),
    },
    mushroom: {
      s1: bi("mushroom", "s1", {
        roles: ["engage", "chase"],
        damage: Gi("physical", { hp: "hpRatio" }),
        cc: [{ kind: "knockup", duration: ze("mushroom", "s1", "knockup"), value: 0 }],
        mobility: {
          kind: "dash",
          distance: 24,
          duration: ze("mushroom", "s1", "rollTime"),
          wallBlocked: !0,
          stopsAtHero: !1,
          destination: "aim",
        },
        lock: 0,
        reach: 9 + ze("mushroom", "s1", "impactRadius"),
        aoeRadius: ze("mushroom", "s1", "impactRadius"),
        dodgeable: !0,
      }),
      s2: bi("mushroom", "s2", {
        roles: ["poke", "waveclear", "slow"],
        damage: Gi("magic", { ap: "apRatio" }),
        cc: [{ kind: "slow", duration: ze("mushroom", "s2", "slowDur"), value: ze("mushroom", "s2", "slow") }],
        delay: E0("mushroom", "s2"),
      }),
      ult: bi("mushroom", "ult", {
        roles: ["engage", "zone"],
        damage: Gi("magic", { hp: "hpRatio" }),
        cc: [{ kind: "knockup", duration: ze("mushroom", "ult", "knockup"), value: 0 }],
        mobility: {
          kind: "leap",
          distance: k1("mushroom", "ult"),
          duration: ze("mushroom", "ult", "leapTime"),
          wallBlocked: !1,
          stopsAtHero: !1,
          destination: "aim",
        },
        delay: ze("mushroom", "ult", "warnTime") + ze("mushroom", "ult", "leapTime"),
        lock: ze("mushroom", "ult", "warnTime") + ze("mushroom", "ult", "leapTime"),
        immunity: "unstoppable",
        dodgeable: !0,
      }),
    },
    niumo: {
      s1: bi("niumo", "s1", {
        roles: ["waveclear", "poke", "burst"],
        damage: Gi("physical", { ad: "adRatio" }),
        lineWidth: 2.4,
        delay: 0.3,
        duration: ze("niumo", "s1", "trailDur"),
      }),
      s2: bi("niumo", "s2", {
        // 直线前进喷火并叠满火焰层数：按多段喷火+灼烧折算真实威胁，不当位移突进用
        roles: ["waveclear", "poke", "burst"],
        damage: Gi("magic", { base: "sprayDmg", ad: "sprayAd", hits: 6 }),
        duration: ze("niumo", "s2", "duration"),
        delay: E0("niumo", "s2"),
        lock: 0,
        immunity: "unstoppable",
        dodgeable: !0,
      }),
      ult: bi("niumo", "ult", {
        roles: ["buff", "zone", "burst"],
        damage: Gi("magic", { base: "perStack", ad: "adRatio", hits: 4 }),
        duration: ze("niumo", "ult", "duration"),
        immunity: "unstoppable",
      }),
    },
    xuesong: {
      s1: bi("xuesong", "s1", {
        roles: ["zone", "poke"],
        damage: Gi("magic", { ap: "apRatio" }),
        delay: ze("xuesong", "s1", "digTime"),
        duration: ze("xuesong", "s1", "pitDur"),
        reach: Se.xuesong.skills.s1.recastCast.range,
        aoeRadius: Se.xuesong.skills.s1.recastCast.radius,
        dodgeable: !0,
      }),
      s2: bi("xuesong", "s2", {
        roles: ["defense", "escape", "engage"],
        mobility: {
          kind: "leap",
          distance: ze("xuesong", "s2", "leapRange"),
          duration: ze("xuesong", "s2", "leapTime"),
          wallBlocked: !1,
          stopsAtHero: !1,
          destination: "aim",
        },
        duration: ze("xuesong", "s2", "maxDur"),
        selfBuffs: ["xuesong_pole", "shield"],
        immunity: "untargetable",
      }),
      ult: bi("xuesong", "ult", {
        roles: ["engage", "burst"],
        damage: Gi("magic", { ap: "apRatio" }),
        cc: [{ kind: "stun", duration: ze("xuesong", "ult", "stunDur"), value: 0 }],
        duration: ze("xuesong", "ult", "holdDur"),
        hitsNonHeroes: !1,
      }),
    },
    stone: {
      s1: bi("stone", "s1", {
        roles: ["buff"],
        duration: ze("stone", "s1", "maxDur"),
        selfBuffs: ["stone_train"],
      }),
      s2: bi("stone", "s2", {
        roles: ["control", "burst"],
        damage: Gi("physical", { base: "throwDmg", ad: "adRatio" }),
        cc: [
          { kind: "slow", duration: ze("stone", "s2", "lockDur"), value: ze("stone", "s2", "slow") },
          { kind: "knockup", duration: ze("stone", "s2", "knockup"), value: 0 },
        ],
        duration: ze("stone", "s2", "lockDur"),
        aoeRadius: ze("stone", "s2", "landRadius"),
      }),
      ult: bi("stone", "ult", {
        roles: ["engage", "defense", "burst"],
        damage: Gi("physical", { ad: "adRatio" }),
        cc: [{ kind: "slow", duration: ze("stone", "ult", "slowDur"), value: ze("stone", "ult", "slow") }],
        mobility: {
          kind: "leap",
          distance: k1("stone", "ult"),
          duration: ze("stone", "ult", "leapTime"),
          wallBlocked: !1,
          stopsAtHero: !1,
          destination: "aim",
        },
        delay: ze("stone", "ult", "leapTime"),
        lock: ze("stone", "ult", "leapTime"),
        selfBuffs: ["dmg_reduction"],
        immunity: "unstoppable",
      }),
    },
    scallion: {
      s1: bi("scallion", "s1", {
        roles: ["poke", "burst"],
        damage: Gi("physical", { ad: "adRatio" }),
        lineWidth: 2.3,
      }),
      s2: bi("scallion", "s2", {
        roles: ["buff"],
        duration: ze("scallion", "s2", "duration"),
        selfBuffs: ["scallion_boost"],
      }),
      ult: bi("scallion", "ult", {
        roles: ["burst", "slow", "dash"],
        damage: Gi("physical", { base: "tickDamage", ad: "adRatio" }),
        cc: [{ kind: "slow", duration: ze("scallion", "ult", "slowDur"), value: ze("scallion", "ult", "slow") }],
        mobility: {
          kind: "blink",
          distance: k1("scallion", "ult"),
          duration: 0,
          wallBlocked: !1,
          stopsAtHero: !1,
          destination: "aim",
        },
        duration: ze("scallion", "ult", "duration"),
        selfBuffs: ["scallion_beam"],
      }),
    },
    paperboy: {
      s1: bi("paperboy", "s1", {
        roles: ["defense", "burst"],
        duration: ze("paperboy", "s1", "duration"),
        selfBuffs: ["shield", "paperboy_suona"],
      }),
      s2: bi("paperboy", "s2", {
        roles: ["buff", "defense"],
        duration: ze("paperboy", "s2", "hasteDur"),
        selfBuffs: ["haste"],
      }),
      ult: bi("paperboy", "ult", {
        roles: ["defense", "buff"],
        duration: ze("paperboy", "ult", "duration"),
        selfBuffs: ["paperboy_bind"],
      }),
    },
    maggot: {
      s1: bi("maggot", "s1", {
        roles: ["burst", "control"],
        duration: ze("maggot", "s1", "duration"),
        selfBuffs: ["maggot_spray"],
      }),
      s2: bi("maggot", "s2", {
        roles: ["buff", "control"],
        selfBuffs: ["maggot_vacuum"],
      }),
      ult: bi("maggot", "ult", {
        roles: ["burst", "control"],
        damage: Gi("magic", { ad: "adRatio", ap: "apRatio" }),
        delay: ze("maggot", "ult", "delay"),
        slow: ze("maggot", "ult", "slow"),
        slowDur: ze("maggot", "ult", "slowDur"),
      }),
    },
    horseman: {
      s1: bi("horseman", "s1", {
        roles: ["burst", "control"],
        damage: Gi("physical", { ad: "adRatio" }),
        stun: ze("horseman", "s1", "stunDur"),
      }),
      s2: bi("horseman", "s2", {
        roles: ["control", "defense", "buff"],
        damage: Gi("magic", { ad: "adRatio", ap: "apRatio" }),
        selfBuffs: ["horseman_neigh_guard"],
      }),
      ult: bi("horseman", "ult", {
        roles: ["buff", "dash"],
        duration: ze("horseman", "ult", "duration"),
        selfBuffs: ["horseman_trample", "haste"],
      }),
    },
    cow: {
      s1: bi("cow", "s1", {
        roles: ["buff", "defense"],
        duration: ze("cow", "s1", "maxDur"),
        selfBuffs: ["cow_squat", "cow_gains"],
      }),
      s2: bi("cow", "s2", {
        roles: ["dash", "burst"],
        damage: Gi("physical", { ad: "adRatio" }),
      }),
      ult: bi("cow", "ult", {
        roles: ["buff", "control", "burst"],
        damage: Gi("physical", { base: "stompDamage", ad: "adRatio", hits: 3 }),
        duration: ze("cow", "ult", "giantDur"),
        stun: ze("cow", "ult", "stompStun"),
        selfBuffs: ["cow_giant", "cow_stomp_ready"],
      }),
    },
    monkey: {
      s1: bi("monkey", "s1", {
        roles: ["control", "poke"],
        damage: Gi("magic", { base: "peelDmg", ad: "adRatio" }),
        aoeRadius: 1.1,
      }),
      s2: bi("monkey", "s2", {
        roles: ["control", "burst"],
        damage: Gi("physical", { base: "damage", ad: "adRatio" }),
        lineWidth: 1.55,
        aoeRadius: 1.55,
      }),
      ult: bi("monkey", "ult", {
        roles: ["buff", "burst", "control"],
        damage: Gi("physical", { base: "bonusDmg", ad: "adRatio", hits: 3 }),
        duration: ze("monkey", "ult", "duration"),
        selfBuffs: ["monkey_ult"],
      }),
    },
    slime: {
      s1: bi("slime", "s1", {
        roles: ["control", "damage"],
        damage: Gi("magic", { base: "tickDmg", ap: "apRatio", hits: 8 }),
        duration: ze("slime", "s1", "duration"),
      }),
      s2: bi("slime", "s2", {
        roles: ["dash", "control", "burst"],
        damage: Gi("magic", { base: "damage", ap: "apRatio" }),
        lineWidth: 2.2,
        dashSpeed: 24,
      }),
      ult: bi("slime", "ult", {
        roles: ["defense", "control", "zone"],
        damage: Gi("magic", { base: "tickDmg", ap: "apRatio", hits: 10 }),
        aoeRadius: 2.95,
        duration: ze("slime", "ult", "duration"),
        selfBuffs: ["slime_puddle"],
      }),
    },
    magnet: {
      s1: bi("magnet", "s1", {
        roles: ["burst", "control"],
        damage: Gi("physical", { base: "damage", ad: "adRatio" }),
        aoeRadius: 5.4,
        duration: ze("magnet", "s1", "duration"),
      }),
      s2: bi("magnet", "s2", {
        roles: ["control", "zone"],
        damage: Gi("physical", { base: "hitDmg", ad: "adRatio" }),
        lineWidth: 1.8,
        speed: 20.5,
      }),
      ult: bi("magnet", "ult", {
        roles: ["burst", "control", "dash"],
        damage: Gi("physical", { base: "damage", ad: "adRatio" }),
        aoeRadius: 4.4,
        duration: ze("magnet", "ult", "duration"),
        selfBuffs: ["magnet_ult"],
      }),
    },
    doll: {
      s1: bi("doll", "s1", {
        roles: ["burst", "zone", "buff"],
        damage: Gi("magic", { base: "damage", ap: "apRatio" }),
        aoeRadius: 2.1,
      }),
      s2: bi("doll", "s2", {
        roles: ["control", "shield"],
        damage: Gi("magic", { base: "damage", ap: "apRatio" }),
        aoeRadius: 2.8,
        stun: ze("doll", "s2", "stun"),
      }),
      ult: bi("doll", "ult", {
        roles: ["burst", "control", "zone"],
        damage: Gi("magic", { base: "slamDmg", ap: "slamApRatio" }),
        aoeRadius: 3.4,
        duration: ze("doll", "ult", "megaDur"),
        selfBuffs: ["doll_mega_ready"],
      }),
    },
    skeleton: {
      s1: bi("skeleton", "s1", {
        roles: ["burst", "buff"],
        damage: Gi("physical", { base: "throwDmg", ad: "throwAdRatio" }),
        aoeRadius: 2.3,
        duration: ze("skeleton", "s1", "buffDur"),
        selfBuffs: ["skeleton_arm_buff"],
      }),
      s2: bi("skeleton", "s2", {
        roles: ["dash", "engage", "escape"],
        damage: Gi("physical", { base: "stompDmg", ad: "stompAdRatio" }),
        aoeRadius: 2.2,
      }),
      ult: bi("skeleton", "ult", {
        roles: ["burst", "zone", "shield"],
        damage: Gi("physical", { base: null, hp: "reviveHeadPct" }),
        aoeRadius: 2.8,
        duration: ze("skeleton", "ult", "invulnDur"),
      }),
    },
    dungbeetle: {
      s1: bi("dungbeetle", "s1", {
        roles: ["control", "burst", "engage"],
        damage: Gi("physical", { base: "damage", ad: "adRatio", hp: "hpRatio" }),
        aoeRadius: 3.1,
      }),
      s2: bi("dungbeetle", "s2", {
        roles: ["dash", "control"],
        damage: Gi("physical", { base: "damage", ad: "adRatio", hp: "hpRatio" }),
        aoeRadius: 2.8,
        slow: ze("dungbeetle", "s2", "slow"),
        slowDur: ze("dungbeetle", "s2", "slowDur"),
      }),
      ult: bi("dungbeetle", "ult", {
        roles: ["engage", "control", "burst"],
        damage: Gi("physical", { base: "damage", ad: "adRatio", hp: "hpRatio" }),
        aoeRadius: 3.6,
        duration: ze("dungbeetle", "ult", "duration"),
        selfBuffs: ["dungbeetle_ult"],
      }),
    },
  };

kr.flatMap((n) => [Oa[n].s1, Oa[n].s2, Oa[n].ult]);

const OG = {
    panyue: ["ult", "s1", "s2"],
    chijin: ["s2", "ult", "s1"],
    xingli: ["s2", "ult", "s1"],
    fengling: ["s1", "ult", "s2"],
    yeque: ["s2", "s1", "ult"],
    mushroom: ["ult", "s1", "s2"],
    niumo: ["ult", "s1", "s2"],
    xuesong: ["ult", "s1", "s2"],
    stone: ["ult", "s2", "s1"],
    scallion: ["s2", "s1", "ult"],
    paperboy: ["s1", "s2", "ult"],
    maggot: ["ult", "s1", "s2"],
    horseman: ["ult", "s1", "s2"],
    cow: ["ult", "s2", "s1"],
    monkey: ["ult", "s2", "s1"],
    slime: ["ult", "s2", "s1"],
    magnet: ["ult", "s1", "s2"],
    doll: ["ult", "s1", "s2"],
    skeleton: ["ult", "s1", "s2"],
    dungbeetle: ["ult", "s1", "s2"],
  },
  BG = {
    telegraph: "incoming",
    doll_scrap_zone: "none",
    doll_fuse_zone: "incoming",
    xingli_s2_well: "incoming",
    chijin_ult_spin: "damage",
    niumo_trail: "damage",
    xingli_ult_storm: "damage",
    fengling_ult_rain: "damage",
    panyue_ult_fissure: "slow",
    panyue_s2_aura: "none",
    xuesong_pit: "zone",
    xuesong_dig_mound: "none",
    xuesong_pole_ring: "none",
    stone_train_ring: "none",
    scallion_ult_beam: "none",
    paperboy_effigy: "none",
    paperboy_suona_ring: "damage",
    maggot_poop_s: "none",
    maggot_poop_m: "none",
    maggot_poop_l: "none",
    horseman_kick_zone: "none",
    cow_squat_ring: "none",
    cow_giant_aura: "none",
    monkey_peel: "none",
    monkey_pillar: "zone",
    slime_puddle_zone: "damage",
    magnet_corpse_zone: "zone",
    magnet_s1_ring: "incoming",
    magnet_stick_zone: "zone",
    magnet_ult_zone: "incoming",
    flash_egg_light: "none",
    fountain_zone: "none",
  };

function Lk(n) {
  let t = 1;
  for (const e of n.buffs) e.id === "dmg_reduction" && (t *= 1 - Math.min(1, Math.max(0, e.value)));
  return t < 1 ? Math.max(0.2, t) : 1;
}

function Ik(n, t, e, s) {
  if (t === "true") return n;
  const i = t === "physical" ? s.stats.armor * (1 - e.stats.armorPen) : s.stats.mr * (1 - e.stats.magicPen);
  return (n * 600) / (600 + Math.max(0, i));
}

function Pk(n, t, e, s) {
  const i = Oa[n.heroId][t].damage,
    a = n.skills[t].level;
  if (!i || typeof i !== "object" || a <= 0) return 0;
  const o = Se[n.heroId].skills[t],
    r = (f) => (typeof f === "number" ? f : f ? Nh(o, f, a) : 0);
  let l = r(i.base) + r(i.ad) * n.stats.ad + r(i.ap) * n.stats.ap + r(i.hp) * n.stats.maxHp;
  if (n.heroId === "bighead") {
    const hb = n.buffs && n.buffs.find((b) => b.id === "bighead_heat");
    const heat = hb ? hb.stacks : 0;
    if (t === "ult") {
      const inst = Nh(o, "instantHeat", a) || 0;
      const tot = Math.min(Se.bighead?.passive?.values?.maxHeat ?? 70, heat + inst);
      l *= 1 + tot * (Nh(o, "heatDmgPct", a) || 0.025);
    } else if (t === "s1") {
      l *= heat >= 21 ? Nh(o, "thickDmgPct", a) || 1.6 : heat >= 11 ? Nh(o, "lightDmgPct", a) || 1.2 : Nh(o, "clearDmgPct", a) || 0.75;
    }
  }
  (e && i.missing && (l += r(i.missing) * Math.max(0, e.stats.maxHp - e.hp)),
    e && e.kind !== "hero" && (l *= i.nonHeroRatio));
  const c = Math.max(0, Math.min(i.hits, s ?? i.hits));
  return c <= 0 ? 0 : l * (1 + (c - 1) * i.repeatRatio);
}

function Dk(n, t) {
  if (n.heroId !== "yeque" || t.kind === "tower" || t.kind === "core") return 1;
  const e = Se.yeque.passive.values;
  let s = 1;
  return (
    t.hp < t.stats.maxHp * e.threshold && (s *= 1 + e.bonus),
    t.kind === "monster" && (s *= 1 + e.monsterBonus),
    s
  );
}

function Nm(n, t, e, s) {
  const i = Oa[n.heroId][t].damage;
  if (!i) return 0;
  const a = Pk(n, t, e, s) * Dk(n, e) * Lk(e);
  return Ik(a, i.type, n, e);
}

function S1(n, t) {
  const e = n.stats,
    s = n.kind === "hero" ? Se[n.heroId].basicAttack.damageType : "physical",
    i = t.kind === "tower" || t.kind === "core" ? 0 : e.critChance;
  let a = e.ad * (1 + i * (e.critDamage - 1)) * Lk(t),
    extra = 0;
  if (n.kind === "hero") {
    a *= Dk(n, t);
    if (n.heroId === "niumo") {
      const pv = Se.niumo.passive.values;
      a *= pv.dmgMin + Math.min(1, Math.max(0, (e.maxHp - pv.hpBase) / pv.hpSpan)) * (pv.dmgMax - pv.dmgMin);
      if (t.kind !== "tower" && t.kind !== "core" && n.skills.ult.level > 0 && n.buffs.some((b) => b.id === "niumo_ult")) {
        const fb = t.buffs.find((b) => b.id === "niumo_flame");
        if (fb && fb.stacks > 0) extra = Nm(n, "ult", t, fb.stacks);
      }
    }
  }
  return Ik(a, s, n, t) + extra;
}

function t6(n, t, e = OG[n.heroId]) {
  let s = n.mana,
    i = 0;
  for (const a of e) {
    const o = n.skills[a];
    o.level <= 0 || o.cd > 0 || s < o.cost || ((s -= o.cost), (i += Nm(n, a, t)));
  }
  return i;
}

const HG = 0.9,
  $G = 1.4,
  GG = 0.35;
export { FG, E0, $a, Ck, Oa, OG, BG, bi, ze, Gi, Pk, Nm, S1, t6, HG, $G, GG };
