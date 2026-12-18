// 39-ui-7.js — ui｜18 个顶层语句｜55KB
// 对应 game.pretty.js 第 73220–74450 行
// 关键内容：
//   mG                    小地图：按住拖动可观察战场
//   Rk                    金币不足
//   vG                    竖屏：装备换到第二行，其余列收窄 */
//   bG                    关闭战况
//   K4                    商店按钮 + 快捷购买气泡 / 自动出装提示条（小地图
//   Dm                    boots
//
// 由 tools/split.mjs 自动生成；手改后若重新生成会被覆盖。
import { rn } from './01-audio.js';
import { Se, kr, z0 } from './02-data.js';
import { Jn, Qe, T0, Zn, _e, ro, z } from './32-ui.js';
import { BB, IB, Yh, ln } from './33-data-2.js';
import { Ar, Po, Qx, Tf, Vt, kl } from './34-ui-2.js';
import { D2, JH, Na, Vn, gk, is, vo } from './36-ui-4.js';
import { W2, Y4, hG, j2, pG, uG } from './38-ui-6.js';
import { kartSpec, lookId } from './47-kart.js';
import { SHOP_BAY_R, mapHasShopBay } from './21-core-4.js';
import { FFA_TEAMS, FFA_TEAM_META, isJungleFfa } from './65-minigames.js';
import { doesMonsterMatchPandaRule, getAllLockedPandaRules, getBushCentroid } from './panda-rules.js';
function mG(n) {
  Zn("sf-hud-mini", hG);
  const { host: t } = n,
    e = n.state.map,
    hasBay = mapHasShopBay(e),
    s = e.bound + (hasBay ? 7.5 : 3),
    i = document.createElement("canvas"),
    a = z("div", "sf-hud__mini", i);
  (a.setAttribute("data-hud-hit", ""),
    a.setAttribute("role", "img"),
    a.setAttribute("aria-label", "小地图：按住拖动可观察战场"));
  const o = i.getContext("2d"),
    r = document.createElement("canvas"),
    l = JH(t),
    fowCv = document.createElement("canvas"),
    fowCtx = fowCv.getContext("2d");
  let fowImg = null,
    fowVer = -1,
    fowTeam = -1,
    c = 0,
    f = 1,
    d = 1,
    h = !0,
    u = -1,
    m = -1,
    x = 0;
  const p = new Map(),
    g = new Map(),
    y = [],
    v = { on: !1, x: 0, y: 0, t0: 0 },
    _ = new Map(),
    k = new Set();
  for (const N of n.state.units)
    (N.kind === "tower" || N.kind === "core") && N.team === n.team && k.add(N.id);
  const M = [],
    S = [],
    b = (N) => (N + s) * f,
    w = (N) => (N + s) * f;
  function T(N, J) {
    N.beginPath();
    for (let Z = 0; Z < J.length; Z++)
      Z === 0 ? N.moveTo(b(J[Z].x), w(J[Z].y)) : N.lineTo(b(J[Z].x), w(J[Z].y));
    N.closePath();
  }
  function E(N, J) {
    N.beginPath();
    for (let Z = 0; Z < J.length; Z++)
      Z === 0 ? N.moveTo(b(J[Z].x), w(J[Z].y)) : N.lineTo(b(J[Z].x), w(J[Z].y));
  }
  function A() {
    r.width = r.height = c;
    const N = r.getContext("2d");
    if (!N) return;
    const J = e.bound;
    ((N.fillStyle = "#070d1a"), N.fillRect(0, 0, c, c));
    const Z = b(-J),
      ot = w(-J),
      j = 2 * J * f,
      at = 4 * f;
    (N.save(),
      N.beginPath(),
      N.moveTo(Z + at, ot),
      N.arcTo(Z + j, ot, Z + j, ot + j, at),
      N.arcTo(Z + j, ot + j, Z, ot + j, at),
      N.arcTo(Z, ot + j, Z, ot, at),
      N.arcTo(Z, ot, Z + j, ot, at),
      N.closePath());
    if (hasBay) {
      for (const V of e.bases) {
        if (!V?.fountain || Math.abs(V.fountain.x) < 40 || Math.abs(V.fountain.y) < 40) continue;
        const isBL = V.fountain.x < 0,
          sx = isBL ? -J - 1.5 : J + 1.5,
          sy = isBL ? J + 1.5 : -J - 1.5,
          rad = SHOP_BAY_R * f,
          ang0 = isBL ? Math.PI * 0.25 : -Math.PI * 0.75,
          ang1 = isBL ? Math.PI * 1.25 : Math.PI * 0.25;
        N.moveTo(b(sx) + Math.cos(ang0) * rad, w(sy) + Math.sin(ang0) * rad);
        N.arc(b(sx), w(sy), rad, ang0, ang1, !1);
        N.arc(b(V.fountain.x), w(V.fountain.y), rad, ang1, ang0 + Math.PI * 2, !1);
        N.closePath();
      }
    }
    N.clip();
    const Rt = N.createRadialGradient(c / 2, c / 2, c * 0.05, c / 2, c / 2, c * 0.72);
    (Rt.addColorStop(0, "#2c6a50"),
      Rt.addColorStop(1, "#1b4238"),
      (N.fillStyle = Rt),
      N.fillRect(0, 0, c, c),
      (N.lineCap = "round"),
      (N.lineJoin = "round"),
      E(N, e.river),
      (N.strokeStyle = "#236f95"),
      (N.lineWidth = e.riverWidth * f),
      N.stroke(),
      E(N, e.river),
      (N.strokeStyle = "rgba(110, 205, 235, 0.55)"),
      (N.lineWidth = e.riverWidth * f * 0.5),
      N.stroke());
    for (const V of [e.lanes.top, e.lanes.bot, e.lanes.mid])
      (E(N, V),
        (N.strokeStyle = "#8f7d55"),
        (N.lineWidth = e.laneWidth * f * 0.78),
        N.stroke(),
        E(N, V),
        (N.strokeStyle = "#b9a577"),
        (N.lineWidth = e.laneWidth * f * 0.5),
        N.stroke());
    const visTeam = (t) => (!n.state.spectator && n.team === 1 && (t === 0 || t === 1)) ? 1 - t : t;
    for (const V of e.bases) {
      const U = visTeam(V.team) === 0 ? "77, 163, 255" : "255, 93, 93";
      (T(N, V.area),
        (N.fillStyle = `rgba(${U}, 0.32)`),
        N.fill(),
        (N.strokeStyle = `rgba(${U}, 0.75)`),
        (N.lineWidth = Math.max(1, 1.2 * d)),
        N.stroke());
      if (hasBay && Math.abs(V.fountain.x) >= 40 && Math.abs(V.fountain.y) >= 40) {
        const isBL = V.fountain.x < 0,
          sx = isBL ? -J - 1.5 : J + 1.5,
          sy = isBL ? J + 1.5 : -J - 1.5;
        (N.beginPath(),
          N.moveTo(b(V.fountain.x), w(V.fountain.y)),
          N.lineTo(b(sx), w(sy)),
          (N.strokeStyle = `rgba(${U}, 0.34)`),
          (N.lineWidth = SHOP_BAY_R * 2 * f),
          (N.lineCap = "round"),
          N.stroke());
      }
      (N.beginPath(),
        N.arc(b(V.fountain.x), w(V.fountain.y), V.fountainRadius * f, 0, Math.PI * 2),
        (N.fillStyle = `rgba(${U}, 0.55)`),
        N.fill());
    }
    if (isJungleFfa(n.state) && e.ffaBases?.length) {
      for (const fb of e.ffaBases) {
        const meta = FFA_TEAM_META[fb.team];
        const rgb = meta ? meta.rgb : "245, 184, 61";
        (N.beginPath(),
          N.arc(b(fb.fountain.x), w(fb.fountain.y), (fb.fountainRadius || 5) * f, 0, Math.PI * 2),
          (N.fillStyle = `rgba(${rgb}, 0.42)`),
          N.fill(),
          (N.strokeStyle = `rgba(${rgb}, 0.9)`),
          (N.lineWidth = Math.max(1, 1.3 * d)),
          N.stroke());
      }
    }
    N.fillStyle = "rgba(132, 178, 74, 0.9)";
    for (const V of e.bushes) (T(N, V), N.fill());
    for (const V of e.walls)
      (T(N, V),
        (N.fillStyle = "#131d30"),
        N.fill(),
        (N.strokeStyle = "#42557a"),
        (N.lineWidth = Math.max(1, 1.1 * d)),
        N.stroke());
    if (e.platforms?.length) {
      for (const pl of e.platforms) {
        T(N, pl.poly);
        N.fillStyle = "rgba(176, 152, 232, 0.38)";
        N.fill();
        N.strokeStyle = "#d9c6ff";
        N.lineWidth = Math.max(1.2, 1.4 * d);
        N.stroke();
      }
    }
    if (e.ramps?.length) {
      N.lineCap = "butt";
      for (const rm of e.ramps) {
        N.beginPath();
        N.moveTo(b(rm.from.x), w(rm.from.y));
        N.lineTo(b(rm.to.x), w(rm.to.y));
        N.strokeStyle = "rgba(232, 214, 174, 0.92)";
        N.lineWidth = Math.max(2, (rm.width || 4.8) * f * 0.85);
        N.stroke();
      }
    }
    if (e.conveyors?.length) {
      N.lineCap = "round";
      for (const cv of e.conveyors) {
        const x0 = b(cv.from.x), y0 = w(cv.from.y), x1 = b(cv.to.x), y1 = w(cv.to.y);
        N.beginPath();
        N.moveTo(x0, y0);
        N.lineTo(x1, y1);
        N.strokeStyle = "rgba(56, 212, 240, 0.72)";
        N.lineWidth = Math.max(2, (cv.width || 4.2) * f * 0.72);
        N.stroke();
      }
    }
    if (e.jumpPads?.length) {
      for (const jp of e.jumpPads) {
        const x0 = b(jp.pos.x), y0 = w(jp.pos.y), x1 = b(jp.target.x), y1 = w(jp.target.y);
        N.save();
        N.setLineDash([2 * d, 2 * d]);
        N.beginPath();
        N.moveTo(x0, y0);
        N.lineTo(x1, y1);
        N.strokeStyle = "rgba(255, 206, 86, 0.7)";
        N.lineWidth = Math.max(1, 1.1 * d);
        N.stroke();
        N.restore();
        N.beginPath();
        N.arc(x0, y0, Math.max(2.4, (jp.radius || 2.2) * f), 0, Math.PI * 2);
        N.fillStyle = "rgba(255, 206, 86, 0.85)";
        N.fill();
        N.strokeStyle = "#182235";
        N.lineWidth = Math.max(1, 1.0 * d);
        N.stroke();
      }
    }
    N.restore();
    const kt = N.createRadialGradient(c / 2, c / 2, c * 0.42, c / 2, c / 2, c * 0.74);
    (kt.addColorStop(0, "rgba(4, 8, 22, 0)"),
      kt.addColorStop(1, "rgba(4, 8, 22, 0.55)"),
      (N.fillStyle = kt),
      N.fillRect(0, 0, c, c));
  }
  const isTouchDev = typeof matchMedia == "function" && matchMedia("(pointer: coarse)").matches;
  function C() {
    const N = x > 0 ? x : i.clientWidth;
    if (N <= 0) return;
    const J = Math.min(isTouchDev ? 1.25 : 2, window.devicePixelRatio || 1),
      Z = Math.max(64, Math.round(N * J));
    ((h = !1),
      Z !== c &&
        ((c = Z),
        (i.width = i.height = Z),
        (f = c / (2 * s)),
        (d = c / 172),
        p.clear(),
        g.clear(),
        A(),
        (m = -1)));
  }
  function R(N) {
    let J = g.get(N);
    if (J) return J;
    g.size > 6 && g.clear();
    const Z = Math.round(8.5 * d),
      ot = Math.ceil(2.4 * d) + 1;
    ((J = document.createElement("canvas")),
      (J.width = Math.ceil(Z * 0.62 * N.length) + ot * 2),
      (J.height = Z + ot * 2));
    const j = J.getContext("2d");
    return j
      ? ((j.font = `700 ${Z}px "DIN Alternate", "Roboto Condensed", sans-serif`),
        (j.textAlign = "center"),
        (j.textBaseline = "middle"),
        (j.lineWidth = Math.max(2, 2.4 * d)),
        (j.strokeStyle = "rgba(6, 10, 22, 0.9)"),
        j.strokeText(N, J.width / 2, J.height / 2),
        (j.fillStyle = "#f4ecff"),
        j.fillText(N, J.width / 2, J.height / 2),
        g.set(N, J),
        J)
      : null;
  }
  function I(N, J) {
    const vt = (!n.state.spectator && n.team === 1 && (N.team === 0 || N.team === 1)) ? 1 - N.team : N.team,
      Z = `${N.heroId}|${J ? "me" : vt}`;
    let ot = p.get(Z);
    if (ot) return ot;
    const j = l(N.heroId);
    if (!j) return null;
    const at = (J ? 7.4 : 6.2) * d,
      Rt = at + 1.4 * d,
      kt = Math.ceil(Rt * 2) + 2,
      V = kt / 2;
    ((ot = document.createElement("canvas")), (ot.width = ot.height = kt));
    const U = ot.getContext("2d");
    return U
      ? (U.beginPath(),
        U.arc(V, V, Rt, 0, Math.PI * 2),
        (U.fillStyle = "rgba(6, 10, 22, 0.92)"),
        U.fill(),
        U.save(),
        U.beginPath(),
        U.arc(V, V, at, 0, Math.PI * 2),
        U.clip(),
        U.drawImage(j, V - at, V - at, at * 2, at * 2),
        U.restore(),
        U.beginPath(),
        U.arc(V, V, at, 0, Math.PI * 2),
        (U.strokeStyle = J ? Qe.me : (W2[vt] || FFA_TEAM_META[vt]?.hex || "#f5b83d")),
        (U.lineWidth = Math.max(1.2, 1.7 * d)),
        U.stroke(),
        p.set(Z, ot),
        ot)
      : null;
  }
  function P(N, J, Z, ot) {
    (N.beginPath(),
      N.moveTo(J, Z - ot),
      N.lineTo(J + ot, Z),
      N.lineTo(J, Z + ot),
      N.lineTo(J - ot, Z),
      N.closePath());
  }
  function F(N, J, Z, ot) {
    (N.beginPath(),
      N.moveTo(J, Z - ot * 1.1),
      N.lineTo(J + ot, Z + ot * 0.8),
      N.lineTo(J - ot, Z + ot * 0.8),
      N.closePath());
  }
  function L(N, J, Z, ot, j) {
    J === "dot"
      ? (N.beginPath(), N.arc(Z, ot, j, 0, Math.PI * 2))
      : J === "triangle"
        ? F(N, Z, ot, j)
        : P(N, Z, ot, j);
  }
  function B(N) {
    const spec = !!n.state.spectator,
      vTeam = spec ? (n.state.spectateTeam ?? 2) : (n.team === 1 ? 1 : 0),
      J = vTeam !== 2 && n.state.fog ? n.state.fog.campKnown[vTeam === 1 ? 1 : 0] : n.state.camps;
    for (const Z of e.camps) {
      const ot = J[Z.id] && J[Z.id].campId === Z.id ? J[Z.id] : J.find((Y) => Y.campId === Z.id),
        j = rn[Z.monsterType].epic,
        at = uG[Z.monsterType],
        Rt = at === "dot",
        kt = (j ? 5.2 : Rt ? 2.9 : 2.6) * d,
        V = b(Z.pos.x),
        U = w(Z.pos.y),
        ht = Y4[Z.monsterType];
      if (!ot || ot.alive) {
        if (Z.monsterType === "gold_clam") {
          const live = n.state.units.find(
            (u) =>
              u.kind === "monster" &&
              u.monsterType === "gold_clam" &&
              u.alive &&
              (vTeam === 2 || u.visible[vTeam === 1 ? 1 : 0]),
          );
          if (live && (live.monDive || 0) < 0.65) {
            const lx = b(live.pos.x),
              ly = w(live.pos.y),
              lr0 = 3.2 * d;
            (N.beginPath(),
              N.arc(lx, ly, lr0, 0, Math.PI * 2),
              (N.fillStyle = ht),
              N.fill(),
              (N.lineWidth = Math.max(1, 1.2 * d)),
              (N.strokeStyle = "rgba(6, 10, 22, 0.9)"),
              N.stroke(),
              N.beginPath(),
              N.arc(lx, ly, lr0 + 1.8 * d, 0, Math.PI * 2),
              (N.strokeStyle = "rgba(255, 240, 145, 0.85)"),
              (N.lineWidth = Math.max(1, d)),
              N.stroke());
          }
          continue;
        }
        (L(N, at, V, U, kt),
          (N.fillStyle = ht),
          N.fill(),
          (N.lineWidth = Math.max(1, 1.2 * d)),
          (N.strokeStyle = "rgba(6, 10, 22, 0.9)"),
          N.stroke(),
          Rt
            ? (N.beginPath(),
              N.arc(V, U, kt + 2 * d, 0, Math.PI * 2),
              (N.strokeStyle = ht),
              (N.lineWidth = Math.max(1, d)),
              N.stroke())
            : j &&
              (L(N, at, V, U, kt + 2.4 * d),
              (N.strokeStyle = ht),
              (N.lineWidth = Math.max(1, d)),
              N.stroke(),
              Z.monsterType === "star_colossus" &&
                (L(N, at, V, U, kt + 4.6 * d), (N.globalAlpha = 0.7), N.stroke(), (N.globalAlpha = 1))));
        continue;
      }
      if (isJungleFfa(n.state) && ot && !ot.alive && (ot.respawnIn || 0) > 9000) continue;
      (L(N, at, V, U, kt),
        (N.fillStyle = "rgba(6, 10, 22, 0.6)"),
        N.fill(),
        (N.strokeStyle = ht),
        (N.globalAlpha = 0.55),
        (N.lineWidth = Math.max(1, d)),
        N.stroke(),
        (N.globalAlpha = 1));
      const lt = Math.max(Z.respawn, Z.firstSpawn, 1),
        O = D2(1 - ot.respawnIn / lt, 0, 1);
      if (
        (N.beginPath(),
        N.arc(V, U, kt + (Rt ? 2 : 1.8) * d, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * O),
        (N.strokeStyle = ht),
        (N.lineWidth = Math.max(1, 1.3 * d)),
        N.stroke(),
        j)
      ) {
        const Y = Math.ceil(ot.respawnIn),
          gt = Y >= 60 ? `${Math.floor(Y / 60)}:${String(Y % 60).padStart(2, "0")}` : String(Y),
          ft = R(gt);
        ft && N.drawImage(ft, Math.round(V - ft.width / 2), Math.round(U + kt + 8 * d - ft.height / 2));
      }
    }
  }
  function drawPandaCross(N, px, py, arm) {
    N.save();
    N.lineCap = "round";
    N.beginPath();
    N.moveTo(px - arm, py - arm);
    N.lineTo(px + arm, py + arm);
    N.moveTo(px + arm, py - arm);
    N.lineTo(px - arm, py + arm);
    N.lineWidth = Math.max(3.0, 3.6 * d);
    N.strokeStyle = "rgba(8, 12, 24, 0.92)";
    N.stroke();
    N.lineWidth = Math.max(1.6, 2.0 * d);
    N.strokeStyle = "#ff4252";
    N.stroke();
    N.restore();
  }
  function drawPandaMarks(N) {
    const rules = getAllLockedPandaRules(n.state);
    if (!rules.length) return;
    const spec = !!n.state.spectator,
      vTeam = spec ? (n.state.spectateTeam ?? 2) : (n.team === 1 ? 1 : 0);
    for (const rule of rules) {
      if (rule.attackRule) {
        for (const camp of e.camps) {
          if (!doesMonsterMatchPandaRule(camp.monsterType, rule.attackRule)) continue;
          if (camp.monsterType === "gold_clam") {
            const live = n.state.units.find(
              (u) =>
                u.kind === "monster" &&
                u.monsterType === "gold_clam" &&
                u.alive &&
                (vTeam === 2 || u.visible[vTeam === 1 ? 1 : 0]),
            );
            const pt = live && (live.monDive || 0) < 0.65 ? live.pos : camp.pos;
            drawPandaCross(N, b(pt.x), w(pt.y), 4.8 * d);
          } else {
            drawPandaCross(N, b(camp.pos.x), w(camp.pos.y), 4.6 * d);
          }
        }
      }
      if (rule.bushRule !== null && rule.bushRule !== void 0) {
        const poly = e.bushes?.[rule.bushRule];
        if (poly && poly.length) {
          N.save();
          T(N, poly);
          N.fillStyle = "rgba(255, 56, 72, 0.34)";
          N.fill();
          N.lineWidth = Math.max(1.2, 1.5 * d);
          N.strokeStyle = "#ff4252";
          N.stroke();
          N.restore();
          const cPt = getBushCentroid(poly);
          drawPandaCross(N, b(cPt.x), w(cPt.y), 5.0 * d);
        }
      }
    }
  }
  function G(N) {
    const flip = !n.state.spectator && n.team === 1;
    for (const J of S) {
      const Z = b(J.pos.x),
        ot = w(J.pos.y),
        vt = J.team === 1 ? (flip ? 0 : 1) : (flip ? 1 : 0),
        j = W2[vt];
      if (J.kind === "core") {
        const at = 6.4 * d;
        (P(N, Z, ot, at + 2 * d),
          (N.fillStyle = "rgba(6, 10, 22, 0.85)"),
          N.fill(),
          P(N, Z, ot, at),
          (N.fillStyle = j),
          N.fill(),
          P(N, Z, ot, at * 0.45),
          (N.fillStyle = "#ffffff"),
          N.fill());
      } else {
        const at = 3.3 * d;
        ((N.fillStyle = "rgba(6, 10, 22, 0.9)"),
          N.fillRect(Z - at - d, ot - at - d, (at + d) * 2, (at + d) * 2),
          (N.fillStyle = j),
          N.fillRect(Z - at, ot - at, at * 2, at * 2),
          (N.fillStyle = "rgba(255, 255, 255, 0.85)"),
          N.fillRect(Z - at * 0.38, ot - at * 0.38, at * 0.76, at * 0.76));
      }
    }
  }
  function q(N, J, Z) {
    const ot = b(J.pos.x),
      j = w(J.pos.y),
      at = J.id === n.state.playerId,
      Rt = (at ? 7.4 : 6.2) * d,
      vt = (!n.state.spectator && n.team === 1 && (J.team === 0 || J.team === 1)) ? 1 - J.team : J.team,
      kt = at ? Qe.me : (W2[vt] || FFA_TEAM_META[vt]?.hex || "#f5b83d");
    if (at) {
      const U = 0.5 + 0.5 * Math.sin(Z * 4);
      (N.beginPath(),
        N.arc(ot, j, Rt + (3 + U * 2.5) * d, 0, Math.PI * 2),
        (N.strokeStyle = `rgba(183, 243, 107, ${0.55 - U * 0.3})`),
        (N.lineWidth = Math.max(1, 1.4 * d)),
        N.stroke());
      const ht = Math.cos(J.facing),
        lt = Math.sin(J.facing),
        O = Rt + 5.5 * d,
        Y = Rt + 1.2 * d,
        gt = 3.2 * d;
      (N.beginPath(),
        N.moveTo(ot + ht * O, j + lt * O),
        N.lineTo(ot + ht * Y - lt * gt, j + lt * Y + ht * gt),
        N.lineTo(ot + ht * Y + lt * gt, j + lt * Y - ht * gt),
        N.closePath(),
        (N.fillStyle = Qe.me),
        N.fill());
    }
    if (J.buffs?.some((bf) => bf.id === "panda_wanted")) {
      const pu = 0.5 + 0.5 * Math.sin(Z * 7);
      N.beginPath();
      N.arc(ot, j, Rt + (2.0 + pu * 1.4) * d, 0, Math.PI * 2);
      N.strokeStyle = `rgba(255, 56, 72, ${0.75 + pu * 0.25})`;
      N.lineWidth = Math.max(1.4, 1.8 * d);
      N.stroke();
    }
    const V = I(J, at);
    if (V) {
      N.drawImage(V, Math.round(ot - V.width / 2), Math.round(j - V.height / 2));
      return;
    }
    (N.beginPath(),
      N.arc(ot, j, Rt + 1.4 * d, 0, Math.PI * 2),
      (N.fillStyle = "rgba(6, 10, 22, 0.92)"),
      N.fill(),
      N.beginPath(),
      N.arc(ot, j, Rt, 0, Math.PI * 2),
      (N.fillStyle = Se[J.heroId].palette.primary),
      N.fill(),
      (N.strokeStyle = kt),
      (N.lineWidth = Math.max(1.2, 1.7 * d)),
      N.stroke());
  }
  function et(N) {
    const J = window.innerWidth,
      Z = window.innerHeight,
      ot = t.screenToGround(0, 0),
      j = t.screenToGround(J, 0),
      at = t.screenToGround(J, Z),
      Rt = t.screenToGround(0, Z);
    !ot ||
      !j ||
      !at ||
      !Rt ||
      (N.beginPath(),
      N.moveTo(b(ot.x), w(ot.y)),
      N.lineTo(b(j.x), w(j.y)),
      N.lineTo(b(at.x), w(at.y)),
      N.lineTo(b(Rt.x), w(Rt.y)),
      N.closePath(),
      (N.fillStyle = "rgba(255, 255, 255, 0.07)"),
      N.fill(),
      (N.strokeStyle = "rgba(255, 255, 255, 0.85)"),
      (N.lineWidth = Math.max(1, 1.1 * d)),
      N.stroke());
  }
  function ct(N, J) {
    for (let Z = y.length - 1; Z >= 0; Z--) {
      const ot = y[Z],
        j = pG[ot.kind],
        at = (J - ot.t0) / j;
      if (at >= 1) {
        y.splice(Z, 1);
        continue;
      }
      const Rt = b(ot.x),
        kt = w(ot.y),
        V = ot.kind === "kill" ? 2 : 3;
      for (let U = 0; U < V; U++) {
        const ht = at * V - U;
        ht <= 0 ||
          ht >= 1 ||
          (N.beginPath(),
          N.arc(Rt, kt, (3 + ht * (ot.kind === "kill" ? 13 : 18)) * d, 0, Math.PI * 2),
          (N.strokeStyle = ot.color),
          (N.globalAlpha = (1 - ht) * 0.95),
          (N.lineWidth = Math.max(1.2, (2.4 - ht * 1.4) * d)),
          N.stroke());
      }
      if (((N.globalAlpha = Math.min(1, (1 - at) * 2.5)), ot.kind === "kill")) {
        const U = 3.6 * d;
        (N.beginPath(),
          N.moveTo(Rt - U, kt - U),
          N.lineTo(Rt + U, kt + U),
          N.moveTo(Rt + U, kt - U),
          N.lineTo(Rt - U, kt + U),
          (N.lineWidth = Math.max(2.4, 3.4 * d)),
          (N.strokeStyle = "rgba(6, 10, 22, 0.9)"),
          N.stroke(),
          (N.lineWidth = Math.max(1.4, 1.9 * d)),
          (N.strokeStyle = ot.color),
          N.stroke());
      } else
        ot.kind === "alert" &&
          Math.floor((J - ot.t0) * 6) % 2 === 0 &&
          ((N.fillStyle = "#fff1f1"),
          N.fillRect(Rt - d, kt - 11 * d, 2 * d, 6 * d),
          N.fillRect(Rt - d, kt - 4 * d, 2 * d, 2 * d));
      N.globalAlpha = 1;
    }
  }
  function rt(N, J, Z) {
    const ot = b(v.x),
      j = w(v.y);
    if (Z) {
      const Rt = b(Z.pos.x),
        kt = w(Z.pos.y);
      Math.hypot(ot - Rt, j - kt) > 12 * d &&
        (N.save(),
        N.setLineDash([4 * d, 3.5 * d]),
        (N.lineDashOffset = -((J - v.t0) * 14 * d)),
        N.beginPath(),
        N.moveTo(Rt, kt),
        N.lineTo(ot, j),
        (N.lineWidth = Math.max(2.6, 3.2 * d)),
        (N.strokeStyle = "rgba(6, 10, 22, 0.75)"),
        N.stroke(),
        (N.lineWidth = Math.max(1.4, 1.7 * d)),
        (N.strokeStyle = `rgba(${j2}, 0.95)`),
        N.stroke(),
        N.restore());
    }
    const at = 1.2;
    for (let Rt = 0; Rt < 2; Rt++) {
      const kt = ((((J - v.t0) / at + Rt * 0.5) % 1) + 1) % 1;
      (N.beginPath(),
        N.arc(ot, j, (4 + kt * 11) * d, 0, Math.PI * 2),
        (N.strokeStyle = `rgba(${j2}, ${(1 - kt) * 0.95})`),
        (N.lineWidth = Math.max(1.4, (2.6 - kt * 1.4) * d)),
        N.stroke());
    }
    (N.beginPath(),
      N.arc(ot, j, 5.6 * d, 0, Math.PI * 2),
      (N.lineWidth = Math.max(2.4, 2.8 * d)),
      (N.strokeStyle = "rgba(6, 10, 22, 0.8)"),
      N.stroke(),
      (N.lineWidth = Math.max(1.2, 1.5 * d)),
      (N.strokeStyle = `rgb(${j2})`),
      N.stroke());
  }
  const fowLut = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    const alpha = Math.round((1 - i / 255) * 168);
    fowLut[i] = ((alpha << 24) | (24 << 16) | (11 << 8) | 5) >>> 0;
  }
  let fowPx32 = null,
    fowLastAt = -1;
  function drawFow(N, teamIdx) {
    const fog = n.state.fog;
    if (!fog || !fowCtx) return;
    if (fowCv.width !== fog.size || fowCv.height !== fog.size) {
      fowCv.width = fog.size;
      fowCv.height = fog.size;
      fowImg = fowCtx.createImageData(fog.size, fog.size);
      fowPx32 = new Uint32Array(fowImg.data.buffer);
      fowVer = -1;
    }
    const nowT = n.now ?? 0;
    const fowDue = !isTouchDev || fowVer < 0 || teamIdx !== fowTeam || nowT - fowLastAt >= 0.12;
    if ((fog.version !== fowVer || teamIdx !== fowTeam) && fowDue) {
      const raw = fog.gridFor(teamIdx),
        px32 = fowPx32,
        len = raw.length;
      for (let idx = 0; idx < len; idx++) px32[idx] = fowLut[raw[idx]];
      fowCtx.putImageData(fowImg, 0, 0);
      fowVer = fog.version;
      fowTeam = teamIdx;
      fowLastAt = nowT;
    }
    const J = e.bound,
      bx = b(-J),
      by = w(-J),
      bw = 2 * J * f,
      br = 4 * f;
    N.save();
    N.beginPath();
    N.moveTo(bx + br, by);
    N.arcTo(bx + bw, by, bx + bw, by + bw, br);
    N.arcTo(bx + bw, by + bw, bx, by + bw, br);
    N.arcTo(bx, by + bw, bx, by, br);
    N.arcTo(bx, by, bx + bw, by, br);
    N.closePath();
    if (hasBay) {
      for (const V of e.bases) {
        if (!V?.fountain || Math.abs(V.fountain.x) < 40 || Math.abs(V.fountain.y) < 40) continue;
        const isBL = V.fountain.x < 0,
          sx = isBL ? -J - 1.5 : J + 1.5,
          sy = isBL ? J + 1.5 : -J - 1.5,
          rad = SHOP_BAY_R * f,
          ang0 = isBL ? Math.PI * 0.25 : -Math.PI * 0.75,
          ang1 = isBL ? Math.PI * 1.25 : Math.PI * 0.25;
        N.moveTo(b(sx) + Math.cos(ang0) * rad, w(sy) + Math.sin(ang0) * rad);
        N.arc(b(sx), w(sy), rad, ang0, ang1, !1);
        N.arc(b(V.fountain.x), w(V.fountain.y), rad, ang1, ang0 + Math.PI * 2, !1);
        N.closePath();
      }
    }
    N.clip();
    N.imageSmoothingEnabled = !0;
    N.drawImage(fowCv, b(-fog.half), w(-fog.half), 2 * fog.half * f, 2 * fog.half * f);
    N.restore();
  }
  let aim = null,
    aimClickCb = null;
  function drawAim(N, J, me) {
    if (!aim || !me || !me.alive) return;
    const origSeg = aim.originSeg != null && me.tdSegs ? me.tdSegs[aim.originSeg] : null,
      ox = origSeg ? origSeg.x : aim.origin ? aim.origin.x : me.pos.x,
      oy = origSeg ? origSeg.y : aim.origin ? aim.origin.y : me.pos.y,
      px = b(ox),
      py = w(oy);
    N.save();
    if (aim.kind === "direction" && aim.dir) {
      const len = Math.hypot(aim.dir.x, aim.dir.y) || 1,
        dx = aim.dir.x / len,
        dy = aim.dir.y / len,
        far = s * 3,
        ex = b(ox + dx * far),
        ey = w(oy + dy * far);
      N.beginPath();
      N.moveTo(px, py);
      N.lineTo(ex, ey);
      N.lineWidth = Math.max(3.6, 4.4 * d);
      N.strokeStyle = "rgba(6, 10, 22, 0.82)";
      N.stroke();
      N.lineWidth = Math.max(1.8, 2.2 * d);
      N.strokeStyle = "#d8ff66";
      N.stroke();
      // 沿瞄准线画动态流光虚线，方便全图对准小地图红点
      N.setLineDash([6 * d, 5 * d]);
      N.lineDashOffset = -(J * 28 * d);
      N.lineWidth = Math.max(1.2, 1.4 * d);
      N.strokeStyle = "#ffffff";
      N.stroke();
    } else if (aim.kind === "position" && aim.pos) {
      const tx = b(aim.pos.x),
        ty = w(aim.pos.y),
        rad = Math.max(4.5 * d, (aim.radius || 3.4) * f);
      if (aim.range < e.bound * 1.75) {
        N.beginPath();
        N.arc(px, py, aim.range * f, 0, Math.PI * 2);
        N.setLineDash([4 * d, 4 * d]);
        N.lineWidth = Math.max(1, 1.2 * d);
        N.strokeStyle = "rgba(216, 255, 102, 0.45)";
        N.stroke();
        N.setLineDash([]);
      }
      N.beginPath();
      N.setLineDash([4 * d, 3.5 * d]);
      N.lineDashOffset = -(J * 18 * d);
      N.moveTo(px, py);
      N.lineTo(tx, ty);
      N.lineWidth = Math.max(2.6, 3.2 * d);
      N.strokeStyle = "rgba(6, 10, 22, 0.78)";
      N.stroke();
      N.lineWidth = Math.max(1.4, 1.8 * d);
      N.strokeStyle = "#ffe566";
      N.stroke();
      N.setLineDash([]);
      N.beginPath();
      N.arc(tx, ty, rad, 0, Math.PI * 2);
      N.fillStyle = "rgba(255, 229, 102, 0.28)";
      N.fill();
      N.lineWidth = Math.max(2.4, 3 * d);
      N.strokeStyle = "rgba(6, 10, 22, 0.85)";
      N.stroke();
      N.lineWidth = Math.max(1.4, 1.8 * d);
      N.strokeStyle = "#ffe566";
      N.stroke();
      const tk = Math.max(3.5 * d, rad * 0.45);
      N.beginPath();
      N.moveTo(tx - rad - tk, ty);
      N.lineTo(tx - rad + tk * 0.4, ty);
      N.moveTo(tx + rad - tk * 0.4, ty);
      N.lineTo(tx + rad + tk, ty);
      N.moveTo(tx, ty - rad - tk);
      N.lineTo(tx, ty - rad + tk * 0.4);
      N.moveTo(tx, ty + rad - tk * 0.4);
      N.lineTo(tx, ty + rad + tk);
      N.lineWidth = Math.max(1.3, 1.6 * d);
      N.strokeStyle = "#ffffff";
      N.stroke();
    }
    N.restore();
  }
  function mt(N) {
    if (!o || c === 0) return;
    const J = n.state,
      spec = !!J.spectator,
      vTeam = spec ? (J.spectateTeam ?? 2) : n.team,
      Z = vTeam === 2 ? 0 : vTeam;
    (o.setTransform(1, 0, 0, 1, 0, 0),
      o.drawImage(r, 0, 0),
      vTeam !== 2 && drawFow(o, vTeam === 1 ? 1 : 0),
      B(o),
      (M.length = 0),
      (S.length = 0));
    const ot = Math.max(1.6, 2 * d);
    for (const at of J.units)
      if (at.alive) {
        if (at.kind === "tower" || at.kind === "core") {
          S.push(at);
          continue;
        }
        at.kind !== "monster" &&
          ((vTeam !== 2 && at.team !== vTeam && !at.visible[vTeam]) ||
            (at.kind === "hero"
              ? M.push(at)
              : at.summon?.isWard
                ? (() => {
                    const wx = b(at.pos.x),
                      wy = w(at.pos.y),
                      wr = Math.max(2.6, 3.1 * d),
                      isAlly = vTeam === 2 ? at.team === 0 : at.team === vTeam;
                    o.save();
                    o.beginPath();
                    o.moveTo(wx, wy - wr);
                    o.lineTo(wx + wr * 1.25, wy);
                    o.lineTo(wx, wy + wr);
                    o.lineTo(wx - wr * 1.25, wy);
                    o.closePath();
                    o.fillStyle = isAlly ? "#7cf5b2" : "#ff6b52";
                    o.fill();
                    o.lineWidth = Math.max(1, 1.2 * d);
                    o.strokeStyle = "#08101c";
                    o.stroke();
                    o.beginPath();
                    o.arc(wx, wy, Math.max(1, 1.15 * d), 0, Math.PI * 2);
                    o.fillStyle = "#fff9cc";
                    o.fill();
                    o.restore();
                  })()
                : at.isHeroClone
                  ? (() => {
                      const cx = b(at.pos.x),
                        cy = w(at.pos.y),
                        cr = Math.max(2.6, 3.2 * d),
                        isAlly = vTeam === 2 ? at.team === 0 : at.team === vTeam;
                      o.beginPath();
                      o.arc(cx, cy, cr, 0, Math.PI * 2);
                      o.fillStyle = isAlly ? "#7fc0ff" : "#ff6b6b";
                      o.fill();
                      o.lineWidth = Math.max(1, 1.2 * d);
                      o.strokeStyle = "#f2b632";
                      o.stroke();
                    })()
                  : ((o.fillStyle = ((!n.state.spectator && n.team === 1) ? at.team === 1 : at.team === 0) ? "#7fc0ff" : "#ff8a8a"),
                    o.fillRect(b(at.pos.x) - ot / 2, w(at.pos.y) - ot / 2, ot, ot))));
      }
    (drawPandaMarks(o), G(o), et(o));
    let j = null;
    for (const at of M) at.team !== Z && q(o, at, N);
    for (const at of M) at.team === Z && (at.id === J.playerId ? (j = at) : q(o, at, N));
    (v.on && rt(o, N, j), aim && drawAim(o, N, j), j && q(o, j, N), ct(o, N));
  }
  function nt(N, J, Z) {
    (y.length > 12 && y.shift(), y.push({ x: N.x, y: N.y, t0: n.now, kind: J, color: Z }));
  }
  let H = null;
  const screenToWorld = (cx, cy) => {
      const J = i.getBoundingClientRect();
      if (J.width <= 0 || J.height <= 0) return null;
      if (cx < J.left || cx > J.right || cy < J.top || cy > J.bottom) return null;
      const Z = e.bound + (hasBay ? 6 : 0);
      return {
        x: D2(((cx - J.left) / Math.max(1, J.width)) * 2 * s - s, -Z, Z),
        y: D2(((cy - J.top) / Math.max(1, J.height)) * 2 * s - s, -Z, Z),
      };
    },
    st = (N) => {
      const J = i.getBoundingClientRect(),
        Z = e.bound + (hasBay ? 6 : 0);
      return {
        x: D2(((N.clientX - J.left) / Math.max(1, J.width)) * 2 * s - s, -Z, Z),
        y: D2(((N.clientY - J.top) / Math.max(1, J.height)) * 2 * s - s, -Z, Z),
      };
    },
    tt = () => {
      H !== null && ((H = null), a.classList.remove("is-peek"), t.setCameraPeek(null));
    },
    it = (N) => {
      if ((N.preventDefault(), N.pointerType === "mouse" && N.button === 2)) {
        !n.state.spectator && !n.inputBlocked() && t.command({ type: "moveTo", pos: st(N) });
        return;
      }
      if (!(N.pointerType === "mouse" && N.button !== 0)) {
        if (aimClickCb && aimClickCb(st(N))) return;
        if (H === null) {
          H = N.pointerId;
          try {
            a.setPointerCapture(N.pointerId);
          } catch {}
          (a.classList.add("is-peek"), t.setCameraPeek(st(N)));
        }
      }
    },
    D = (N) => {
      N.pointerId === H && t.setCameraPeek(st(N));
    },
    Q = (N) => {
      N.pointerId === H && tt();
    };
  (a.addEventListener("pointerdown", it),
    a.addEventListener("pointermove", D),
    a.addEventListener("pointerup", Q),
    a.addEventListener("pointercancel", Q),
    a.addEventListener("lostpointercapture", (N) => {
      N.target === a && Q(N);
    }));
  const $ = () => {
    h = !0;
  };
  window.addEventListener("resize", $);
  const ut =
    typeof ResizeObserver == "function"
      ? new ResizeObserver((N) => {
          const J = N.length > 0 ? N[N.length - 1].contentRect.width : 0;
          J > 0 && J !== x && ((x = J), (h = !0));
        })
      : null;
  return (
    ut?.observe(i),
    {
      el: a,
      screenToWorld,
      setAim(N) {
        const next = N && !N.cancel && N.range >= 24 ? N : null;
        if (next === aim && !next) return;
        ((aim = next), (m = -1));
      },
      setAimClick(fn) {
        aimClickCb = fn || null;
      },
      setGuide(N) {
        if (!N) {
          (v.on && (m = -1), (v.on = !1));
          return;
        }
        const J = !v.on;
        (J && (v.t0 = n.now), (v.on = !0), (v.x = N.x), (v.y = N.y), J && c > 0 && ((m = n.now), mt(n.now)));
      },
      update(N) {
        const J = N.now;
        (h || (!ut && J - u > 1)) && ((u = J), C());
        const Z = H !== null || aim ? (isTouchDev ? 1 / 20 : 1 / 30) : y.length > 0 || v.on ? (isTouchDev ? 1 / 12 : 1 / 20) : isTouchDev ? 1 / 8 : 1 / 12;
        J - m >= Z && ((m = J), mt(J));
      },
      handleEvent(N, J) {
        switch (N.type) {
          case "heroKill": {
            const Z = J.hero(N.victimId);
            Z && nt(Z.pos, "kill", Z.team === J.team ? Qe.red : Qe.gold200);
            break;
          }
          case "damage": {
            if (!k.has(N.targetId)) break;
            const Z = _.get(N.targetId) ?? -99;
            if (J.now - Z < 5) break;
            const ot = J.unit(N.sourceId);
            if (!ot || ot.kind !== "hero") break;
            (_.set(N.targetId, J.now), nt(N.pos, "alert", Qe.red));
            break;
          }
          case "towerDestroyed":
            (k.delete(N.unitId), nt(N.pos, "tower", N.team === J.team ? Qe.red : Qe.gold200));
            break;
          case "monsterSpawn":
            rn[N.monsterType].epic && nt(N.pos, "epic", Y4[N.monsterType]);
            break;
          case "epicSlain":
            nt(N.pos, "epic", N.team === J.team ? Qe.gold200 : Qe.red);
            break;
        }
      },
      dispose() {
        (tt(), ut?.disconnect(), window.removeEventListener("resize", $), p.clear(), g.clear());
      },
    }
  );
}

function Dm(n) {
  let t = null;
  for (const e of n) e && ln[e].category === "boots" && (t = e);
  return t;
}

function getHeroBuilds(heroId) {
  const def = Se[heroId];
  if (def?.builds && def.builds.length) return def.builds;
  return [{ name: "默认出装", items: def?.build || [] }];
}

function getHeroBuild(unit) {
  const list = getHeroBuilds(unit.heroId);
  const idx = Number.isInteger(unit.buildIdx) && unit.buildIdx >= 0 && unit.buildIdx < list.length ? unit.buildIdx : 0;
  return list[idx].items;
}

// 向上合成索引：缓存每个组件可以合成哪些更高阶装备
let _buildsIntoCache = null;
function getBuildsInto(itemId) {
  if (!_buildsIntoCache) {
    _buildsIntoCache = new Map();
    for (const it of IB) {
      if (!it.from) continue;
      for (const c of it.from) {
        let arr = _buildsIntoCache.get(c);
        if (!arr) {
          arr = [];
          _buildsIntoCache.set(c, arr);
        }
        if (!arr.includes(it.id)) arr.push(it.id);
      }
    }
  }
  return _buildsIntoCache.get(itemId) || [];
}

const CONSUMABLE_SLOT = 6;
function isConsItem(it) {
  return !!it && it.category === "consumable";
}
function hasGearSpace(inv) {
  const lim = Math.min(CONSUMABLE_SLOT, inv.length);
  for (let i = 0; i < lim; i++) if (!inv[i]) return !0;
  return !1;
}

function isItemBanned(unit, itemId) {
  return !!(unit && unit.bannedItems && unit.bannedItems.has(itemId));
}

// 判断 childId 是否位于 parentId 的合成树内（用于识别过渡散件，避免升级后反复重买）
function isItemInRecipe(childId, parentId, depth = 0) {
  if (!childId || !parentId || depth > 5) return !1;
  const p = ln[parentId];
  if (!p || !p.from || !p.from.length) return !1;
  for (const c of p.from) {
    if (c === childId) return !0;
    if (isItemInRecipe(childId, c, depth + 1)) return !0;
  }
  return !1;
}

// 统计出装方案里最终成品装的格数（进阶鞋计 1 格 + T3 成品 + 乞讨碗）
function countFinalPlanGear(plan) {
  let count = 0,
    hasBoot = !1;
  for (const id of plan) {
    const it = ln[id];
    if (!it || isConsItem(it)) continue;
    if (it.category === "boots") {
      if ((it.tier || 1) >= 2 && !hasBoot) {
        hasBoot = !0;
        count++;
      }
      continue;
    }
    if ((it.tier || 1) >= 3 || id === "begging_bowl") count++;
  }
  return count;
}

// 判断方案中第 idx 件是否为前期过渡件（非鞋/非消耗品/非乞讨碗的 T1/T2，且会被后续大件合成，或方案本身已有 ≥6 件最终神装）
function isPlanItemTransitional(plan, idx) {
  const id = plan[idx],
    it = ln[id];
  if (!it || isConsItem(it) || it.category === "boots" || id === "begging_bowl") return !1;
  if ((it.tier || 1) >= 3) return !1;
  for (let j = idx + 1; j < plan.length; j++) {
    if (isItemInRecipe(id, plan[j])) return !0;
  }
  return (it.tier || 1) === 1 && countFinalPlanGear(plan) >= CONSUMABLE_SLOT;
}

// 判断前期过渡件是否已经走过阶段（已有任意 T3 大件 / 已合成出它的上位装 / 装备栏已占 ≥5 格）
function isStarterSuperseded(unit, plan, idx) {
  const id = plan[idx],
    inv = unit.items,
    lim = Math.min(CONSUMABLE_SLOT, inv.length);
  let filled = 0;
  for (let i = 0; i < lim; i++) {
    const cur = inv[i];
    if (!cur || !ln[cur]) continue;
    filled++;
    if ((ln[cur].tier || 1) >= 3) return !0;
    if (cur !== id && isItemInRecipe(id, cur)) return !0;
  }
  if (filled >= CONSUMABLE_SLOT - 1) return !0;
  return !1;
}

// 寻找当前推荐出装里下一个尚未完成的成品目标（同时返回已完成的格子集合，防止把成品当组件扣掉）
function findNextBuildTarget(unit) {
  const plan = getHeroBuild(unit),
    inv = unit.items,
    lim = Math.min(CONSUMABLE_SLOT, inv.length),
    wornBoots = Dm(inv),
    doneMask = inv.map(() => !1),
    canBuyCons = unit.inFountain !== !1 || !unit.alive;
  let doneGearCount = 0;
  for (let pIdx = 0; pIdx < plan.length; pIdx++) {
    const id = plan[pIdx],
      it = ln[id];
    if (!it || isItemBanned(unit, id)) continue;
    if (it.category === "boots") {
      if (wornBoots && (ln[wornBoots].tier >= 2 || it.tier === 1)) {
        const bi = inv.indexOf(wornBoots);
        if (bi >= 0 && bi < lim && !doneMask[bi]) {
          doneMask[bi] = !0;
          doneGearCount++;
        }
        continue;
      }
      return { targetId: id, doneMask };
    }
    if (isConsItem(it)) {
      const ci = inv.indexOf(id);
      if (ci >= 0) {
        doneMask[ci] = !0;
        continue;
      }
      if (unit.boughtConsumables?.[id]) continue;
      if (!canBuyCons) continue;
      if (inv[CONSUMABLE_SLOT] != null) continue;
      return { targetId: id, doneMask };
    }
    // 过渡小件/中件：已拥有时不锁进 doneMask（以便后续直接合成吃掉），已升级或出到 T3 后永久跳过不再重买
    if (isPlanItemTransitional(plan, pIdx)) {
      let ownIdx = -1;
      for (let i = 0; i < lim; i++) {
        if (!doneMask[i] && inv[i] === id) {
          ownIdx = i;
          break;
        }
      }
      if (ownIdx >= 0 || isStarterSuperseded(unit, plan, pIdx)) continue;
      return { targetId: id, doneMask };
    }
    let found = !1;
    for (let i = 0; i < lim; i++) {
      if (!doneMask[i] && inv[i] === id) {
        doneMask[i] = !0;
        doneGearCount++;
        found = !0;
        break;
      }
    }
    if (!found) {
      if (doneGearCount >= CONSUMABLE_SLOT) break;
      return { targetId: id, doneMask };
    }
  }
  // 若 AI 的推荐装被禁掉导致装备栏仍有空位，自动从同定位未禁成品装里挑替代品
  if (!unit.isPlayer && hasGearSpace(inv)) {
    const role = Se[unit.heroId]?.role,
      catOrder =
        role === "mage"
          ? ["magic", "defense", "support", "attack"]
          : role === "support"
            ? ["support", "defense", "magic", "attack"]
            : role === "tank"
              ? ["defense", "attack", "magic", "support"]
              : ["attack", "defense", "magic", "support"];
    for (const cat of catOrder) {
      const cands = IB.filter(
        (it) =>
          it.category === cat &&
          (it.tier || 1) >= 2 &&
          !isItemBanned(unit, it.id) &&
          !inv.includes(it.id),
      ).sort((a, b) => (b.tier || 1) - (a.tier || 1) || b.cost - a.cost);
      if (cands.length) return { targetId: cands[0].id, doneMask };
    }
  }
  return { targetId: null, doneMask };
}

// 当 6 个装备格已满但仍未六神（例如残留前期过渡小件或切方案遗留的散件），找出可替换升级的过时低阶槽位
function findAutoTradeIn(unit) {
  const { targetId, doneMask } = findNextBuildTarget(unit);
  if (!targetId || isItemBanned(unit, targetId)) return null;
  const target = ln[targetId];
  if (!target || isConsItem(target)) return null;
  if (zm(unit, targetId) || hasGearSpace(unit.items)) return null;

  const inv = unit.items,
    lim = Math.min(CONSUMABLE_SLOT, inv.length);
  let repSlot = -1,
    repTier = 99,
    repCost = Infinity;
  for (let i = 0; i < lim; i++) {
    if (doneMask[i]) continue;
    const id = inv[i],
      it = id ? ln[id] : null;
    if (!it || it.category === "boots" || (it.tier || 1) >= 3) continue;
    const tr = it.tier || 1;
    if (tr < repTier || (tr === repTier && it.cost < repCost)) {
      repSlot = i;
      repTier = tr;
      repCost = it.cost;
    }
  }
  if (repSlot < 0) return null;

  const oldIt = ln[inv[repSlot]],
    refund = Math.floor(getHeroItemCost(unit, oldIt) * Yh),
    targetCost = getHeroItemCost(unit, target),
    needTarget = Math.max(0, targetCost - refund);
  if (unit.gold >= needTarget) {
    return { slot: repSlot, buyId: targetId, canAfford: !0, needGold: needTarget };
  }
  // 若待替换的是 T1 散件而目标是 T3 大件，钱够时先一步替换为目标的 T2 中件（不降战力、直接走上合成路线）
  if ((oldIt.tier || 1) === 1 && (target.tier || 1) >= 3 && target.from?.length) {
    const mids = target.from
      .map((cid) => ln[cid])
      .filter((ci) => ci && (ci.tier || 1) >= 2 && !isItemBanned(unit, ci.id))
      .sort((a, b) => b.cost - a.cost);
    for (const mid of mids) {
      const needMid = Math.max(0, getHeroItemCost(unit, mid) - refund);
      if (unit.gold >= needMid) {
        return { slot: repSlot, buyId: mid.id, canAfford: !0, needGold: needMid };
      }
    }
  }
  return { slot: repSlot, buyId: targetId, canAfford: !1, needGold: needTarget };
}

// 智能自动出装 / 快捷购买目标：
// 先锁定当前推荐方案里下一件未完成的目标装；钱够直接买成品，钱不够就递归拆合成树，优先合中件消化已有小件！
function $f(n) {
  const { targetId, doneMask } = findNextBuildTarget(n);
  if (!targetId || isItemBanned(n, targetId)) return null;
  if (zm(n, targetId) && n.gold >= Gf(n, targetId)) return targetId;

  const target = ln[targetId];
  if (target?.from?.length) {
    // 用副本标记已匹配的子组件，避免重复把背包里同一件小件抵扣两次
    const used = new Set();
    for (let i = 0; i < doneMask.length; i++) if (doneMask[i]) used.add(i);
    const lim = Math.min(CONSUMABLE_SLOT, n.items.length);
    const missing = [];

    function collectMissing(parentId, depth) {
      const p = ln[parentId];
      if (!p || !p.from || !p.from.length) return;
      for (const cid of p.from) {
        const cItem = ln[cid];
        if (!cItem || isItemBanned(n, cid)) continue;
        // 已有同款组件（且未被占用）直接跳过
        let ownedIdx = -1;
        for (let i = 0; i < lim; i++) {
          if (!used.has(i) && n.items[i] === cid) {
            ownedIdx = i;
            break;
          }
        }
        if (ownedIdx >= 0) {
          used.add(ownedIdx);
          continue;
        }
        // 鞋类组件特判：已穿任意鞋时不再买基础鞋
        if (cItem.category === "boots" && Dm(n.items) && cItem.tier === 1) continue;
        const fits = zm(n, cid);
        const cost = Gf(n, cid);
        const combines = Sk(n, cid) ? 1 : 0;
        missing.push({
          id: cid,
          depth,
          tier: cItem.tier || 1,
          cost,
          fits,
          combines,
          canBuy: fits && n.gold >= cost,
        });
        if (cItem.from && cItem.from.length) collectMissing(cid, depth + 1);
      }
    }

    collectMissing(targetId, 1);

    // 1. 钱够买的组件里：先优先吃掉背包已有小件做升级合成（避免塞满散件），其次买高阶/更贵的
    const affordable = missing.filter((m) => m.canBuy);
    if (affordable.length) {
      affordable.sort((a, b) => b.combines - a.combines || b.tier - a.tier || b.cost - a.cost || a.depth - b.depth);
      return affordable[0].id;
    }
    // 2. 还没攒够任何小件：优先能消化现有散件的中件，否则选最便宜的放得下的组件作为攒钱目标
    const fittable = missing.filter((m) => m.fits);
    if (fittable.length) {
      fittable.sort((a, b) => b.combines - a.combines || a.cost - b.cost || b.depth - a.depth);
      return fittable[0].id;
    }
  }

  return zm(n, targetId) ? targetId : null;
}

// 消耗品的卡片副标题：没有常驻属性，就从 active 里的回复量和 buff 列表算出来。
// 和 BB() 一样是"从数据生成"，不手写，所以改数值不会和文案脱节。
const XS = {
  ad_up: ["物攻", (v) => `+${v}`],
  ap_up: ["法强", (v) => `+${v}`],
  armor_up: ["护甲", (v) => `+${v}`],
  mr_up: ["魔抗", (v) => `+${v}`],
  attack_speed: ["攻速", (v) => `+${Math.round(v * 100)}%`],
  haste: ["移速", (v) => `+${Math.round(v * 100)}%`],
  slow: ["移速", (v) => `-${Math.round(v * 100)}%`],
  hp_regen: ["每秒回血", (v) => `${+(v * 100).toFixed(1)}%`],
  mana_regen: ["每秒回蓝", (v) => `${+(v * 100).toFixed(1)}%`],
  jungle_floral: ["野区回血打野增伤", () => ""],
};
function hS(n) {
  if (!n) return "";
  if (n.kind === "spring_jump") return "朝鼠标跳一段可翻墙";
  if (n.kind === "skate_rush") return "直线越滑越快";
  if (n.kind === "cleat_anchor") return "原地站桩三秒免控";
  if (n.kind === "begging_share") return "把存钱分给身边队友";
  if (n.kind === "ward_enoki") return "原地插眼提供视野 150 秒";
  if (n.kind === "flash_egg") return "投掷探草并强光致盲敌人";
  const e = [];
  for (const b of n.buffs ?? []) {
    const f = XS[b.id];
    f && e.push(f[0] + f[1](b.value));
  }
  return e.slice(0, 2).join("  ");
}

// 递归部分合成：背包里只要拥有成品合成树里的任意直接组件或下级小件，
// 购买成品时就会自动吃掉这些已有组件并按原价全额抵扣差价，且不额外占格子。
function Sk(n, t) {
  const e = ln[t];
  if (!e || !e.from || !e.from.length) return null;
  // 进阶鞋特判：已经穿着进阶鞋时，不要用非鞋小件触发合成（走鞋子替换逻辑避免穿两双鞋）
  if (e.category === "boots") {
    const worn = Dm(n.items);
    if (worn && (worn === t || ln[worn].tier >= 2)) return null;
  }
  const inv = n.items,
    lim = Math.min(CONSUMABLE_SLOT, inv.length),
    used = new Set(),
    slots = [];
  let value = 0;

  function matchNode(id) {
    for (let i = 0; i < lim; i++) {
      if (!used.has(i) && inv[i] === id) {
        used.add(i);
        slots.push(i);
        value += ln[id].cost;
        return !0;
      }
    }
    const sub = ln[id];
    if (sub && sub.from && sub.from.length) {
      let allSub = !0;
      for (const c of sub.from) {
        if (!matchNode(c)) allSub = !1;
      }
      return allSub;
    }
    return !1;
  }

  let full = !0;
  for (const c of e.from) {
    if (!matchNode(c)) full = !1;
  }
  if (!slots.length) return null;
  return { slots, value: Math.min(e.cost, value), full };
}

const HERO_PRICE_HOOKS = new Map();
function registerHeroPriceMod(heroId, fn) {
  HERO_PRICE_HOOKS.set(heroId, fn);
}
function getHeroItemCost(unit, itemDef) {
  if (!itemDef) return 0;
  const fn = unit && HERO_PRICE_HOOKS.get(unit.heroId);
  return fn ? Math.max(0, Math.round(fn(unit, itemDef, itemDef.cost))) : itemDef.cost;
}

function Gf(n, t) {
  const e = ln[t],
    baseCost = getHeroItemCost(n, e),
    s = Sk(n, t);
  if (s) return Math.max(0, baseCost - s.value);
  if (e.category === "boots") {
    const i = Dm(n.items);
    if (i) return Math.max(0, baseCost - Math.floor(getHeroItemCost(n, ln[i]) * Yh));
  }
  return baseCost;
}

function zm(n, t) {
  const e = ln[t];
  if (!e || isItemBanned(n, t)) return !1;
  if (isConsItem(e)) {
    if (e.stack > 1) {
      for (let i = 0; i < n.items.length; i++) {
        if (n.items[i] === t && (n.rt?.itemN?.[i] ?? 0) < e.stack) return !0;
      }
    }
    return n.items.indexOf(null) >= 0;
  }
  if (e.category === "boots") {
    const s = Dm(n.items);
    if (s) return e.tier !== 1 && s !== t;
  }
  if (Sk(n, t)) return !0; // 吃掉已有小件/中件合成，不需要空格子
  return hasGearSpace(n.items);
}

function Tk(n, t, unit = null) {
  const list = unit ? getHeroBuild(unit) : Se[n].build;
  return list.includes(t);
}

function Yd(n) {
  const t = getHeroBuild(n),
    e = n.items,
    s = Dm(e),
    { targetId } = findNextBuildTarget(n),
    stepId = $f(n),
    a = [];
  let o = null,
    r = null;
  for (const c of t) {
    const f = ln[c];
    f && f.category === "boots" && (f.tier === 1 ? (o = o ?? c) : (r = c));
  }
  if (o || r) {
    const c = r ?? o,
      f = r !== null;
    let d;
    s && (ln[s].tier === 2 || !f) ? (d = "done") : (d = s ? "base" : "todo");
    const h = d === "done" ? null : d === "base" ? c : (o ?? c);
    a.push({
      finalId: c,
      baseId: f ? o : null,
      stage: d,
      buyId: h,
      cost: h ? Gf(n, h) : 0,
      next: !1,
      stepId: null,
      order: 1,
    });
  }
  const l = e.map(() => !1);
  for (let idx = 0; idx < t.length; idx++) {
    const c = t[idx];
    if (!ln[c] || ln[c].category === "boots") continue;
    const isTrans = isPlanItemTransitional(t, idx);
    let f = !1;
    for (let d = 0; d < e.length; d++)
      if (!l[d] && e[d] === c) {
        if (!isTrans) l[d] = !0;
        f = !0;
        break;
      }
    if (!f && isTrans && isStarterSuperseded(n, t, idx)) f = !0;
    if (!f && isConsItem(ln[c]) && (n.boughtConsumables?.[c] || e[CONSUMABLE_SLOT] != null)) f = !0;
    a.push({
      finalId: c,
      baseId: null,
      stage: f ? "done" : "todo",
      buyId: f ? null : c,
      cost: f ? 0 : Gf(n, c),
      next: !1,
      stepId: null,
      order: a.length + 1,
    });
  }
  if (targetId) {
    const c = a.find((f) => f.buyId === targetId || (f.stage !== "done" && f.finalId === targetId));
    if (c) {
      c.next = !0;
      c.stepId = stepId;
    }
  }
  return a;
}

function gG(n) {
  return Yd(n).every((t) => t.stage === "done");
}

function q2(n) {
  const t = $f(n);
  if (t && zm(n, t)) return n.gold >= Gf(n, t) ? "ready" : "saving";
  const tr = findAutoTradeIn(n);
  if (tr) return tr.canAfford ? "ready" : "saving";
  return gG(n) ? "done" : "paused";
}

// AI 触发购买的最低金币门槛：取最便宜小件价格，这样 AI 也能一早买小件
const xG = Math.min(...IB.filter((it) => it.category !== "consumable").map((it) => it.cost)),
  Ek = (n) => Math.floor(ln[n].cost * Yh);

function Ak(n) {
  for (const t of n.items) if (t && ln[t].category === "boots") return t;
  return null;
}

function M1(n, t) {
  const e = ln[t];
  if (!e || isItemBanned(n, t)) {
    return { ok: !1, block: "banned", cost: getHeroItemCost(n, e), replaces: null, comb: null };
  }
  if (isConsItem(e) && n.inFountain === !1 && n.alive) {
    return { ok: !1, block: "fountain", cost: getHeroItemCost(n, e), replaces: null, comb: null };
  }
  let s = null;
  if (e.category === "boots") {
    const a = Ak(n);
    if (a) {
      if (a === t) return { ok: !1, block: "boots_same", cost: e.cost, replaces: null, comb: null };
      if (e.tier === 1) return { ok: !1, block: "boots_owned", cost: e.cost, replaces: null, comb: null };
      s = a;
    }
  }
  const comb = Sk(n, t),
    i = Gf(n, t);
  return zm(n, t)
    ? n.gold < i
      ? { ok: !1, block: "gold", cost: i, replaces: s, comb }
      : { ok: !0, block: "ok", cost: i, replaces: s, comb }
    : { ok: !1, block: "full", cost: i, replaces: s, comb };
}

const Rk = { gold: "金币不足", full: "装备栏已满", boots_owned: "已有鞋子", boots_same: "已拥有", fountain: "回泉水才能买", banned: "本局已禁用" };

function X2(n) {
  return $f(n);
}

function yG(n) {
  const t = $f(n);
  if (t && zm(n, t)) {
    const e = Gf(n, t);
    return e <= 0 ? 1 : Math.max(0, Math.min(1, n.gold / e));
  }
  const tr = findAutoTradeIn(n);
  if (tr) return tr.needGold <= 0 ? 1 : Math.max(0, Math.min(1, n.gold / tr.needGold));
  return -1;
}

// 渲染交互式可视装备合成树（商店详情与装备图鉴共用）
// unit 为 null 时以纯图鉴模式展示（显示全价）；有 unit 时标记已有组件、显示净差价并支持点击直接选中/购买
function renderCraftingTree(rootId, unit, onSelect, activeId = rootId) {
  const rootItem = ln[rootId];
  if (!rootItem) return null;
  const used = new Set();
  const inv = unit?.items || [];

  function claimOwned(id) {
    if (!unit) return !1;
    for (let i = 0; i < inv.length; i++) {
      if (!used.has(i) && inv[i] === id) {
        used.add(i);
        return !0;
      }
    }
    return !1;
  }

  function buildNode(id, isRoot) {
    const it = ln[id];
    if (!it) return null;
    const own = !isRoot && claimOwned(id);
    const price = unit ? (own ? 0 : Gf(unit, id)) : it.cost;
    const slotEl = ro(Po(id));
    const btn = z(
      "button",
      `sf-ctree__node${id === activeId ? " is-sel" : ""}${own ? " is-own" : ""}${isRoot ? " is-root" : ""}`,
      z("span", "sf-ctree__ico", slotEl, own ? z("i", "sf-ctree__chk", _e(Vt("check"))) : null),
      z("span", "sf-ctree__name", it.name),
      z("span", "sf-ctree__cost sf-num", own ? "已有" : String(price)),
    );
    btn.type = "button";
    btn.dataset.sfSnd = "select";
    btn.title = own ? `${it.name}（背包已有）` : `${it.name} · ${price} 金币（点击查看/购买）`;
    btn.addEventListener("click", () => onSelect && onSelect(id));

    const branch = z("div", "sf-ctree__branch", btn);
    if (!own && it.from && it.from.length) {
      const kids = z("div", "sf-ctree__kids");
      for (const cid of it.from) {
        const sub = buildNode(cid, !1);
        sub && kids.appendChild(sub);
      }
      if (kids.childElementCount) {
        branch.classList.add("has-kids");
        branch.appendChild(kids);
      }
    }
    return branch;
  }

  return z("div", "sf-ctree", buildNode(rootId, !0));
}

const vG = Jn(`
.sf-hud__sb { position: absolute; inset: 0; z-index: 6; display: none; place-items: center; pointer-events: none;
  padding: max(8u, var(--sf-safe-t)) max(12u, var(--sf-safe-r)) max(8u, var(--sf-safe-b)) max(12u, var(--sf-safe-l)); }
.sf-hud__sb.is-open { display: grid; }
.sf-hud__sb.is-pinned { pointer-events: auto; background: rgba(3, 6, 16, 0.4); }
.sf-hud__sb-panel { display: flex; flex-direction: column; width: min(100%, 780u); max-height: 100%; min-height: 0; animation: sf-pop-in 0.2s var(--sf-ease-out) both; }
.sf-hud__sb-head { display: flex; align-items: center; gap: 12u; flex: none; padding: 7u 8u 5u 20u; box-shadow: inset 0 -1px 0 var(--sf-c-line-strong); }
.sf-hud__sb-title { margin: 0; font-size: var(--sf-fs-lg); font-weight: 800; letter-spacing: 0.24em; line-height: 1.3; }
.sf-hud__sb-time { display: inline-flex; align-items: center; gap: 4u; font-size: var(--sf-fs-sm); font-weight: 700; color: var(--sf-c-text-2); margin-right: auto; }
.sf-hud__sb-time .sf-i { width: 1.1em; height: 1.1em; vertical-align: 0; }
.sf-hud__sb-hint { font-size: var(--sf-fs-xs); color: var(--sf-c-text-3); }
.sf-hud__sb-close { display: none; }
.sf-hud__sb.is-pinned .sf-hud__sb-close { display: inline-grid; }
.sf-hud__sb.is-pinned .sf-hud__sb-hint { display: none; }
.sf-hud__sb-body { flex: 1; min-height: 0; padding: 6u 12u 10u; --cols: minmax(0, 1.6fr) minmax(64u, 0.76fr) minmax(38u, 0.46fr) minmax(52u, 0.58fr) auto; }
.sf-hud__sb-cols, .sf-hud__sb-row { display: grid; grid-template-columns: var(--cols); align-items: center; gap: 0 10u; padding: 0 8u 0 6u; }
.sf-hud__sb-cols { height: 20u; font-size: var(--sf-fs-xs); color: var(--sf-c-text-3); letter-spacing: 0.08em; }
.sf-hud__sb-cols span { white-space: nowrap; }
.sf-hud__sb-short { display: none; }
.sf-hud__sb-cols > :not(:first-child), .sf-hud__sb-row > :not(:first-child) { text-align: center; justify-self: center; }
.sf-hud__sb-team { display: flex; align-items: center; gap: 12u; height: 25u; margin-top: 3u; padding: 0 10u; border-radius: 5u 5u 0 0; font-size: var(--sf-fs-sm); font-weight: 800; letter-spacing: 0.12em; }
.sf-hud__sb-team.is-blue { color: #9ccfff; background: linear-gradient(90deg, rgba(34, 104, 214, 0.5), rgba(34, 104, 214, 0.06)); box-shadow: inset 3px 0 0 var(--sf-c-blue); }
.sf-hud__sb-team.is-red { color: #ff9c9c; background: linear-gradient(90deg, rgba(196, 44, 58, 0.5), rgba(196, 44, 58, 0.06)); box-shadow: inset 3px 0 0 var(--sf-c-red); }
.sf-hud__sb-team span { display: inline-flex; align-items: center; gap: 4u; font-size: var(--sf-fs-xs); font-weight: 700; letter-spacing: 0.02em; color: var(--sf-c-text-2); }
.sf-hud__sb-team .sf-i { width: 1.1em; height: 1.1em; vertical-align: 0; }
.sf-hud__sb-row { height: 36u; background: rgba(20, 34, 72, 0.4); box-shadow: inset 0 -1px 0 var(--sf-c-line); font-size: var(--sf-fs-md); font-weight: 700; }
.sf-hud__sb-row:nth-child(odd) { background: rgba(20, 34, 72, 0.22); }
.sf-hud__sb-row.is-me { background: linear-gradient(90deg, rgba(183, 243, 107, 0.2), rgba(183, 243, 107, 0.04)); box-shadow: inset 0 0 0 1px rgba(183, 243, 107, 0.5); }
.sf-hud__sb-hero { display: flex; align-items: center; gap: 7u; min-width: 0; }
.sf-hud__sb-hero .sf-hud__face { --sz: 28u; }
.sf-hud__sb-facebox { position: relative; flex: none; }
.sf-hud__sb-lv { position: absolute; right: -5u; bottom: -4u; display: grid; place-items: center; min-width: max(14px, 15u); height: max(14px, 15u); padding: 0 2u; border-radius: 99px; font-size: max(10px, 10.5u); font-weight: 800; line-height: 1; color: #2b1a04; background: var(--sf-grad-gold); box-shadow: 0 0 0 1.5px #0a1128; }
.sf-hud__sb-name { display: inline-flex; align-items: center; gap: 3u; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sf-hud__sb-rolei { display: none; flex: none; width: 1.15em; height: 1.15em; vertical-align: 0; color: var(--role); }
.sf-hud__sb-mvp { display: none; align-items: center; gap: 3u; flex: none; }
.sf-hud__sb-mvp.is-on { display: inline-flex; }
.sf-hud__sb-mvpi { display: inline-flex; align-items: center; justify-content: center; width: max(15px, 16u); height: max(15px, 16u); flex: none; }
.sf-hud__sb-mvpi svg { width: 100%; height: 100%; display: block; filter: drop-shadow(0 1px 1.5px rgba(0, 0, 0, 0.75)); }
.sf-hud__sb-respawn { display: none; align-items: center; gap: 3u; flex: none; font-size: var(--sf-fs-xs); color: #ff9c9c; }
.sf-hud__sb-respawn .sf-i { width: 1.1em; height: 1.1em; vertical-align: 0; }
.sf-hud__sb-row.is-dead .sf-hud__sb-respawn { display: inline-flex; }
.sf-hud__sb-row.is-dead .sf-hud__sb-name { color: var(--sf-c-text-3); }
.sf-hud__sb-row.is-dead .sf-hud__face > img { filter: grayscale(1) brightness(0.6); }
.sf-hud__sb-kda i { font-style: normal; color: var(--sf-c-text-4); margin: 0 3u; }
.sf-hud__sb-kda .is-d { color: #ff8d8d; }
.sf-hud__sb-kda .is-a { color: var(--sf-c-text-2); }
.sf-hud__sb-gold { color: var(--sf-c-gold-200); }
.sf-hud__sb-bounty {
  display: none; margin-left: auto; flex: none; font-size: max(12px, 12.5u); font-weight: 900; line-height: 1; white-space: nowrap;
  color: #ffe24a; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.95), 0 0 1px rgba(0, 0, 0, 0.95);
}
.sf-hud__sb-bounty.is-on { display: inline-flex; align-items: center; }
.sf-hud__sb-items { display: flex; gap: 3u; }
.sf-hud__sb-items .sf-slot { --sf-slot: 23u; border-radius: 4u; box-shadow: 0 0 0 1px rgba(224, 177, 96, 0.5); }
.sf-hud__sb-items .sf-slot--empty { box-shadow: inset 0 0 0 1px var(--sf-c-line); }
.sf-hud__sb-items .sf-slot.is-cons { margin-left: 3u; box-shadow: 0 0 0 1px rgba(255, 196, 86, 0.78); }
.sf-hud__sb-items .sf-slot.is-cons.sf-slot--empty { box-shadow: inset 0 0 0 1px rgba(255, 196, 86, 0.34); }
.sf-hud__sb-net { display: inline-flex; align-items: center; gap: 6u; margin-left: 4u; }
.sf-hud__sb-stat {
  display: inline-flex; align-items: center; gap: 4u; height: 22u; padding: 0 8u; border-radius: 6u;
  font-size: var(--sf-fs-xs); font-weight: 800; letter-spacing: 0.02em; white-space: nowrap;
  background: rgba(16, 185, 129, 0.14); border: 1px solid rgba(16, 185, 129, 0.38); color: #059669;
}
.sf-hud__sb-stat.is-mid { background: rgba(245, 158, 11, 0.16); border-color: rgba(217, 119, 6, 0.42); color: #b45309; }
.sf-hud__sb-stat.is-low { background: rgba(239, 68, 68, 0.16); border-color: rgba(220, 38, 38, 0.42); color: #dc2626; }
.sf-hud__sb-stat.is-local { background: rgba(71, 85, 105, 0.12); border-color: rgba(71, 85, 105, 0.28); color: #475569; }

@media (orientation: landscape) and (max-height: 470px) {
  .sf-hud__sb-row { height: 31u; }
  .sf-hud__sb-team { height: 22u; }
  .sf-hud__sb-head { padding-top: 4u; padding-bottom: 3u; }
  .sf-hud__sb-body { padding-bottom: 6u; }
  .sf-hud__sb-hero .sf-hud__face { --sz: 25u; }
  .sf-hud__sb-items .sf-slot { --sf-slot: 23u; }
}
/* 竖屏：装备换到第二行，其余列收窄 */
@media (orientation: portrait) {
  .sf-hud__sb-body { padding: 6u 8u 10u; --cols: minmax(0, 1.55fr) minmax(68u, 0.88fr) minmax(34u, 0.4fr) minmax(46u, 0.5fr); }
  .sf-hud__sb-cols > :last-child { display: none; }
  .sf-hud__sb-long { display: none; }
  .sf-hud__sb-short { display: inline; }
  .sf-hud__sb-row { height: auto; padding-top: 5u; padding-bottom: 5u; row-gap: 4u; }
  .sf-hud__sb-items { grid-column: 1 / -1; justify-self: start !important; padding-left: 37u; }
  .sf-hud__sb-items .sf-slot { --sf-slot: 22u; }
  .sf-hud__sb-hint { display: none; }
  .sf-hud__sb-name .sf-heroname__role { display: none; }
  .sf-hud__sb-rolei { display: inline-block; }
}
`);

const MVP_BADGE_SVG = {
  crown:
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2.2 15.2L1.5 6.4L6.2 10L10 3.2L13.8 10L18.5 6.4L17.8 15.2Z" fill="#ffd84a" stroke="#3b1d00" stroke-width="1.5" stroke-linejoin="round"/><rect x="2.8" y="14.6" width="14.4" height="2.4" rx="1" fill="#e09010" stroke="#3b1d00" stroke-width="1.2"/><circle cx="10" cy="12" r="1.6" fill="#ff3b4a"/></svg>',
  shield:
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.8L17 4.8V10.1C17 14.3 13.8 17.2 10 18.6C6.2 17.2 3 14.3 3 10.1V4.8Z" fill="#3daeff" stroke="#081a36" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 3.2L15.4 5.5V10C15.4 13.3 12.9 15.7 10 17V3.2Z" fill="#9ae8ff" opacity="0.62"/></svg>',
  sword:
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16.8 2.4L12.1 3.6L5.9 9.8L9.6 13.5L15.8 7.3Z" fill="#f2f7ff" stroke="#240b0e" stroke-width="1.4" stroke-linejoin="round"/><path d="M14.8 4.4L7.8 11.4" stroke="#ff4238" stroke-width="1.5" stroke-linecap="round"/><path d="M4.2 8.4L11 15.2" stroke="#ffd447" stroke-width="2.4" stroke-linecap="round"/><path d="M4.2 8.4L11 15.2" stroke="#3b1b00" stroke-width="0.9" stroke-linecap="round"/><path d="M6.4 13L3.1 16.3" stroke="#b82424" stroke-width="2.2" stroke-linecap="round"/><circle cx="2.9" cy="16.5" r="1.5" fill="#ffd84a" stroke="#3b1b00" stroke-width="1"/></svg>',
};

function bG(n) {
  Zn("sf-hud-sb", vG);
  let t = !1,
    e = !1,
    s = -1;
  const i = z("span", "sf-num", "00:00"),
    a = Vn(i, gk),
    fpsEl = z("span", "sf-hud__sb-stat sf-num", "-- FPS"),
    pingEl = z("span", "sf-hud__sb-stat sf-num is-local", "本地 0 ms"),
    o = T0({
      icon: Vt("close"),
      label: "关闭战况",
      quiet: !0,
      sound: "back",
      cls: "sf-hud__sb-close",
      onClick: () => n.actions.setScoreboard(!1, !1),
    }),
    r = z(
      "header",
      "sf-hud__sb-head",
      z("h2", "sf-hud__sb-title sf-metal", "战况"),
      z("span", "sf-hud__sb-time", _e(Vt("clock")), i),
      z("span", "sf-hud__sb-net", fpsEl, pingEl),
      z("span", "sf-hud__sb-hint", "松开 Tab 关闭"),
      o,
    ),
    l = z(
      "div",
      "sf-hud__sb-body sf-scroll",
      z(
        "div",
        "sf-hud__sb-cols",
        z("span", null, "英雄"),
        z(
          "span",
          null,
          z("span", "sf-hud__sb-long", "击杀 / 阵亡 / 助攻"),
          z("span", "sf-hud__sb-short", "杀 / 亡 / 助"),
        ),
        z("span", null, "补兵"),
        z("span", null, "经济"),
        z("span", null, "装备"),
      ),
    ),
    c = new Map(),
    f = [];
  function d(g) {
    // 玩家带角色皮时，战况里的名字也换成皮的；定位/图标仍按它借的那个英雄
    const A = g.skin || lookId(g.heroId, g.id === n.state.playerId),
      C = kartSpec(A),
      y = Se[C?.kit ?? A],
      v = _e(Ar(y.role), "sf-hud__sb-rolei"),
      labelText = g.playerName ? `${g.playerName} · ${C?.name ?? z0(y)}` : null,
      _ = z("span", "sf-hud__sb-name", v, labelText ?? Qx(A));
    return (
      _.style.setProperty("--role", Tf[y.role]),
      _.setAttribute("aria-label", labelText ?? (C?.name ?? z0(y))),
      _
    );
  }
  function h(g) {
    const y = z("span", "sf-hud__sb-lv sf-num"),
      v = z("span", "sf-num"),
      _ = z("b", "sf-num"),
      k = z("b", "sf-num is-d"),
      M = z("b", "sf-num is-a"),
      S = z("span", "sf-num"),
      b = z("span", "sf-hud__sb-gold sf-num"),
      bountyEl = z("span", "sf-hud__sb-bounty sf-num"),
      mvpEl = z("span", "sf-hud__sb-mvp"),
      w = z("span", "sf-hud__sb-items"),
      T = [];
    for (let A = 0; A < g.items.length; A++) {
      const C = z("span", `sf-slot sf-slot--empty${A === CONSUMABLE_SLOT ? " is-cons" : ""}`);
      (T.push(C), w.appendChild(C));
    }
    const isMeRow = g.id === n.state.playerId,
      E = z(
      "div",
      `sf-hud__sb-row${isMeRow ? " is-me" : ""}`,
      z(
        "span",
        "sf-hud__sb-hero",
        z("span", "sf-hud__sb-facebox", Na(n.host, g, n.team, "", isMeRow), y),
        d(g),
        mvpEl,
        isMeRow ? z("span", "sf-badge sf-badge--me", "你") : g.isPlayer ? z("span", "sf-badge", "玩家") : null,
        z("span", "sf-hud__sb-respawn", _e(Vt("hourglass")), v),
        bountyEl,
      ),
      z("span", "sf-hud__sb-kda", _, z("i", null, "/"), k, z("i", null, "/"), M),
      S,
      b,
      w,
    );
    return {
      el: E,
      setLv: Vn(y),
      setK: Vn(_),
      setD: Vn(k),
      setA: Vn(M),
      setCs: Vn(S),
      setGold: Vn(b, kl),
      bountyEl,
      bountyKey: 0,
      mvpEl,
      mvpKey: "",
      setRespawn: Vn(v, (A) => `${A}秒`),
      setDead: is(E, "is-dead"),
      slots: T,
      items: g.items.map(() => null),
    };
  }
  const isFfa = isJungleFfa(n.state),
    u = isFfa ? FFA_TEAMS : n.state.spectator ? [0, 1] : n.team === 0 ? [0, 1] : [1, 0];
  for (const g of u) {
    const y = g === n.team,
      meta = FFA_TEAM_META[g],
      teamLabel = isFfa
        ? `${meta?.name || "阵营"}${!n.state.spectator && y ? " · 你" : ""}`
        : n.state.spectator
          ? g === 0
            ? "蓝色方"
            : "红色方"
          : `${g === 0 ? "蓝色方" : "红色方"} · ${y ? "我方" : "敌方"}`,
      v = z("b", "sf-num"),
      _ = z("b", "sf-num"),
      k = z("b", "sf-num"),
      teamRow = z(
        "div",
        `sf-hud__sb-team ${!isFfa && (!n.state.spectator && n.team === 1 ? g === 1 : g === 0) ? "is-blue" : isFfa && g === 0 ? "is-blue" : "is-red"}`,
        teamLabel,
        z("span", null, _e(Vt("kill")), v),
        z("span", null, isFfa ? "积分 " : _e(Vt("tower")), _),
        z("span", null, _e(Vt("gold")), k),
      );
    if (isFfa && meta) {
      teamRow.style.borderLeft = `3px solid ${meta.hex}`;
      teamRow.style.color = meta.hex;
    }
    (l.appendChild(teamRow), (f[g] = { kills: Vn(v), towers: Vn(_), gold: vo(k) }));
    const M = z("div");
    for (const S of n.state.heroes) {
      if (S.team !== g) continue;
      const b = h(S);
      (c.set(S.id, b), M.appendChild(b.el));
    }
    l.appendChild(M);
  }
  const m = z("div", "sf-hud__sb-panel sf-panel", r, l),
    x = z("div", "sf-hud__sb", m);
  x.addEventListener("pointerdown", (g) => {
    e && g.target === x && n.actions.setScoreboard(!1, !1);
  });
  function p() {
    const g = n.state;
    a(Math.floor(g.time));
    const curFps = Math.round(n.host.getFps?.() || 0);
    fpsEl.textContent = curFps > 0 ? `${curFps} FPS` : "-- FPS";
    fpsEl.classList.toggle("is-low", curFps > 0 && curFps < 28);
    fpsEl.classList.toggle("is-mid", curFps >= 28 && curFps < 50);
    const curPing = n.host.getPing ? n.host.getPing() : null;
    if (curPing === null) {
      pingEl.textContent = "本地 0 ms";
      pingEl.className = "sf-hud__sb-stat sf-num is-local";
    } else if (curPing < 0) {
      pingEl.textContent = "延迟 重连中";
      pingEl.className = "sf-hud__sb-stat sf-num is-low";
    } else {
      const ms = Math.max(1, Math.round(curPing));
      pingEl.textContent = `延迟 ${ms} ms`;
      pingEl.className = `sf-hud__sb-stat sf-num${ms >= 160 ? " is-low" : ms >= 80 ? " is-mid" : ""}`;
    }
    for (const y of u) {
      const v = g.teams[y] || { kills: 0, towersDestroyed: 0 };
      const scPts = isFfa ? (g.minigame?.scores?.[y]?.points ?? 0) : v.towersDestroyed;
      (f[y].kills(v.kills), f[y].towers(scPts));
      let _ = 0;
      for (const k of g.heroes) k.team === y && (_ += k.goldEarned);
      f[y].gold(kl(_));
    }
    for (const y of g.heroes) {
      const v = c.get(y.id);
      if (v) {
        (v.setLv(y.level),
          v.setK(y.kills),
          v.setD(y.deaths),
          v.setA(y.assists),
          v.setCs(y.cs),
          v.setGold(Math.floor(y.goldEarned)),
          v.setDead(!y.alive),
          y.alive || v.setRespawn(Math.ceil(y.respawnIn)));
        const bAmt = Math.round(y.bounty || 0);
        const showB = bAmt >= 150 ? bAmt : 0;
        if (showB !== v.bountyKey) {
          v.bountyKey = showB;
          if (showB > 0) {
            v.bountyEl.textContent = `+${showB}g`;
            v.bountyEl.title = `终结赏金 +${showB}g`;
            v.bountyEl.classList.add("is-on");
          } else {
            v.bountyEl.textContent = "";
            v.bountyEl.classList.remove("is-on");
          }
        }
        const mvpList = y.mvpBadges && y.mvpBadges.length ? y.mvpBadges : null;
        const mKey = mvpList ? mvpList.join(",") : "";
        if (mKey !== v.mvpKey) {
          v.mvpKey = mKey;
          v.mvpEl.innerHTML = "";
          if (mvpList) {
            for (const mk of mvpList) {
              const ttl = mk === "crown" ? "全局经济最高" : mk === "shield" ? "全局承伤最多" : "全局击杀最多";
              const chip = z("span", "sf-hud__sb-mvpi");
              chip.innerHTML = MVP_BADGE_SVG[mk] || "";
              chip.title = ttl;
              v.mvpEl.appendChild(chip);
            }
            v.mvpEl.classList.add("is-on");
          } else {
            v.mvpEl.classList.remove("is-on");
          }
        }
        for (let _ = 0; _ < v.slots.length; _++) {
          const k = y.items[_] ?? null;
          k !== v.items[_] &&
            ((v.items[_] = k),
            (v.slots[_].innerHTML = k ? Po(k) : ""),
            v.slots[_].classList.toggle("sf-slot--empty", !k));
        }
      }
    }
  }
  return {
    el: x,
    isOpen: () => t,
    isPinned: () => t && e,
    setOpen(g, y) {
      (g === t && y === e) ||
        ((t = g),
        (e = g && y),
        x.classList.toggle("is-open", t),
        x.classList.toggle("is-pinned", e),
        t && ((s = n.now), p()));
    },
    update(g) {
      !t || g.now - s < 0.25 || ((s = g.now), p());
    },
  };
}

const K4 = `
  .sf-hud__shop-grid { flex: none; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: none; grid-auto-rows: auto; gap: 6u; }
  .sf-hud__card { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; grid-template-rows: auto auto; align-items: center; gap: 3u 8u; min-height: max(50px, 56u); padding: 5u 8u 5u 9u; }
  .sf-hud__card-top { grid-column: 1; grid-row: 1 / span 2; position: relative; margin: 0; gap: 0; }
  .sf-hud__card .sf-slot { --sf-slot: max(36px, 42u); }
  .sf-hud__card-no { position: absolute; left: -6px; top: -5px; z-index: 1; width: 16px; height: 16px; font-size: 10px; }
  .sf-hud__card-dots { position: absolute; left: 50%; bottom: -5px; z-index: 1; transform: translateX(-50%); padding: 2px 4px; border-radius: 99px; background: rgba(4, 8, 22, 0.92); }
  .sf-hud__card-name { grid-column: 2 / span 2; grid-row: 1; font-size: var(--sf-fs-sm); letter-spacing: 0; }
  .sf-hud__card-brief { display: none; }
  .sf-hud__card-price { grid-column: 2; grid-row: 2; margin: 0; padding: 0; font-size: var(--sf-fs-sm); }
  .sf-hud__card-tag { position: static; grid-column: 3; grid-row: 2; justify-self: end; }
  .sf-hud__card.is-done .sf-hud__card-tag { grid-column: 2 / span 2; justify-self: start; }
  .sf-hud__card-tag-more { display: none; }
  .sf-hud__dt-stats { grid-template-columns: 1fr; gap: 2u 10u; }
  .sf-hud__dt-stat { justify-content: flex-start; gap: 5u; }
  .sf-hud__dt-sec { padding: 5u 8u 6u; }
  .sf-hud__dt-p { font-size: var(--sf-fs-xs); line-height: 1.45; }
  .sf-hud__dt-tip { display: none; }
`,
  _G = Jn(`
/* ── 商店按钮 + 左侧快捷推荐出装栏（1~3 件待选，点一下即买） / 自动出装提示条（小地图下方） ── */
.sf-hud__shopbar { position: absolute; left: calc(var(--hud-l) + 4u); top: calc(var(--hud-t) + var(--hud-mini) + 10u); z-index: 3; display: flex; align-items: flex-start; gap: 10u; pointer-events: none; }
.sf-hud__shopbar > * { pointer-events: auto; }
.sf-hud__shopcol { display: flex; flex-direction: column; align-items: center; gap: 5u; flex: none; }
/* 商店按钮：金色圆钮。金币数在右上角与状态栏里已经有了，这里不再重复 */
.sf-hud__shopbtn {
  --p: 0; position: relative; display: grid; place-items: center; flex: none; width: max(40px, 46u); height: max(40px, 46u); padding: 0; margin: 0; border: 0; border-radius: 50%; cursor: pointer;
  color: #2b1a04; background: var(--sf-grad-gold);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.65), 0 0 0 1px #6b4614, 0 0 0 max(3px, 4u) rgba(8, 13, 31, 0.82), 0 0 0 max(4px, 5u) rgba(232, 199, 122, 0.55), 0 4u 12u rgba(2, 4, 12, 0.5);
  transition: transform 0.1s var(--sf-ease-out), filter 0.12s linear;
}
@media (hover: hover) { .sf-hud__shopbtn:hover { filter: brightness(1.12); } }
.sf-hud__shopbtn:active { transform: scale(0.93); }
.sf-hud__shopbtn > .sf-i { width: 58%; height: 58%; }
.sf-hud__shopbtn .sf-hud__key { right: -6u; top: -6u; }
.sf-hud__shopbtn.is-open { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.65), 0 0 0 1px #6b4614, 0 0 0 max(3px, 4u) rgba(8, 13, 31, 0.82), 0 0 0 max(4px, 5u) #fff4d6, 0 0 16u rgba(255, 214, 130, 0.8); }
/* 自动出装关着、有推荐装备可买时：按钮外圈跟着呼吸 */
.sf-hud__shopbtn.is-ready::after { content: ''; position: absolute; inset: -7u; border-radius: 50%; pointer-events: none; box-shadow: 0 0 0 1.5px rgba(255, 231, 173, 0.85); animation: sf-hud-quick-pulse 1.4s ease-out infinite; }
/* 自动出装开着：外圈画攒钱进度环(当前金币 / 下一件的花费)，快满了就知道要自动买了 */
.sf-hud__shopbtn.is-saving::before {
  content: ''; position: absolute; inset: calc(-1 * max(6px, 7.5u)); border-radius: 50%; pointer-events: none;
  background: conic-gradient(#ffe7ad calc(var(--p) * 360deg), rgba(150, 178, 235, 0.3) 0);
  -webkit-mask: radial-gradient(farthest-side, rgba(0, 0, 0, 0) calc(100% - max(3px, 3.5u)), #000 calc(100% - max(3px, 3.5u) + 0.6px));
  mask: radial-gradient(farthest-side, rgba(0, 0, 0, 0) calc(100% - max(3px, 3.5u)), #000 calc(100% - max(3px, 3.5u) + 0.6px));
  filter: drop-shadow(0 0 3u rgba(2, 4, 12, 0.8));
}
/* 商店圆钮下方的出装模式切换钮（快捷 / 自动 / 手动） */
.sf-hud__buymode {
  height: max(22px, 23u); padding: 0 8u; border: 0; border-radius: 7u; cursor: pointer;
  font-size: max(11px, 11.5u); font-weight: 800; line-height: 1; white-space: nowrap;
  color: #161d36; background: linear-gradient(180deg, #ffffff 0%, #eef2fb 100%);
  box-shadow: 0 2u 0 #b8c3dc, 0 3u 8u rgba(24, 34, 72, 0.18), inset 0 0 0 1px rgba(30, 44, 96, 0.18);
  transition: background 0.12s ease, transform 0.08s ease;
}
.sf-hud__buymode.is-quick { color: #5b21b6; box-shadow: 0 2u 0 #b8c3dc, 0 3u 8u rgba(24, 34, 72, 0.18), inset 0 0 0 1.5px rgba(109, 40, 217, 0.42); }
.sf-hud__buymode.is-auto { color: #1d4ed8; box-shadow: 0 2u 0 #b8c3dc, 0 3u 8u rgba(24, 34, 72, 0.18), inset 0 0 0 1.5px rgba(37, 99, 235, 0.42); }
.sf-hud__buymode:active { transform: translateY(1px); }

/* 左侧快捷推荐装备列表（1~3 张卡片，干净白瓷高对比，点一下直接买） */
.sf-hud__quickwrap { display: none; flex-direction: column; gap: 5u; min-width: 0; pointer-events: none; }
.sf-hud__quickwrap.is-on { display: flex; }
.sf-hud__quick-hd {
  display: none; align-items: center; align-self: flex-start; padding: 2u 8u; border-radius: 6u;
  font-size: max(11px, 11u); font-weight: 800; letter-spacing: 0.02em; color: #1e3a8a;
  background: rgba(255, 255, 255, 0.94); box-shadow: 0 2u 6u rgba(24, 34, 72, 0.14), inset 0 0 0 1px rgba(37, 99, 235, 0.25);
}
.sf-hud__quickwrap.is-base .sf-hud__quick-hd { display: inline-flex; }
.sf-hud__quicklist { display: flex; flex-direction: column; gap: 6u; }
.sf-hud__qcard {
  position: relative; display: none; align-items: center; gap: 8u; min-width: max(180px, 198u); max-width: max(238px, 258u);
  height: max(46px, 50u); padding: 0 10u 0 6u; margin: 0; border: 0; border-radius: 9u; cursor: pointer; pointer-events: auto;
  text-align: left; color: #161d36;
  background: linear-gradient(180deg, #ffffff 0%, #f1f4fc 100%);
  box-shadow: inset 3px 0 0 #6d28d9, inset 0 0 0 1px rgba(30, 44, 96, 0.16), 0 2.5u 0 #b8c3dc, 0 5u 12u rgba(24, 34, 72, 0.18);
  transition: transform 0.08s ease, background 0.1s ease;
}
.sf-hud__qcard.is-on { display: inline-flex; animation: sf-hud-quick-in 0.2s var(--sf-ease-out) both; }
.sf-hud__qcard:active { transform: translateY(2px); box-shadow: inset 3px 0 0 #6d28d9, inset 0 0 0 1px rgba(30, 44, 96, 0.2), 0 1u 0 #b8c3dc; }
@media (hover: hover) { .sf-hud__qcard:hover { background: #ffffff; } }
.sf-hud__qcard.is-boots {
  box-shadow: inset 3px 0 0 #2563eb, inset 0 0 0 1px rgba(37, 99, 235, 0.28), 0 2.5u 0 #b8c3dc, 0 5u 12u rgba(24, 34, 72, 0.18);
}
.sf-hud__qcard.is-wait {
  color: #475569;
  background: rgba(244, 246, 252, 0.88);
  box-shadow: inset 3px 0 0 #94a3b8, inset 0 0 0 1px rgba(30, 44, 96, 0.14), 0 2u 8u rgba(24, 34, 72, 0.12);
}
.sf-hud__qcard.is-wait .sf-slot { opacity: 0.72; }
.sf-hud__qcard .sf-slot, .sf-hud__autobuy .sf-slot { --sf-slot: max(34px, 38u); border-radius: 7u; flex: none; }
.sf-hud__qcard-info { display: flex; flex-direction: column; justify-content: center; gap: 3u; min-width: 0; flex: 1; }
.sf-hud__qcard-top { display: flex; align-items: center; justify-content: space-between; gap: 6u; min-width: 0; }
.sf-hud__qcard-name { font-size: max(12.5px, 13u); font-weight: 800; line-height: 1.15; color: #161d36; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sf-hud__qcard.is-wait .sf-hud__qcard-name { color: #334155; }
.sf-hud__qcard-price { display: inline-flex; align-items: center; flex: none; gap: 2.5u; font-size: max(11.5px, 12u); font-weight: 800; line-height: 1; color: #b45309; }
.sf-hud__qcard.is-wait .sf-hud__qcard-price { color: #64748b; }
.sf-hud__qcard-price .sf-i { width: 1.05em; height: 1.05em; vertical-align: 0; color: #d97706; }
.sf-hud__qcard.is-wait .sf-hud__qcard-price .sf-i { color: #94a3b8; }
.sf-hud__qcard-stats {
  font-size: max(10.5px, 11u); font-weight: 700; line-height: 1.2; color: #475569;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.sf-hud__qcard.is-wait .sf-hud__qcard-stats { color: #64748b; }
@keyframes sf-hud-quick-in { from { opacity: 0; transform: translateX(-8u); } to { opacity: 1; transform: none; } }
@keyframes sf-hud-quick-pulse { 0% { opacity: 0.9; transform: scale(0.96); } 100% { opacity: 0; transform: scale(1.12); } }

/* 自动出装提示条：沿用气泡的金色底板与位置，但不可点、没有呼吸光圈，停一会儿自己淡出 */
.sf-hud__autobuy {
  position: relative; display: none; align-items: center; gap: 7u; height: max(40px, 46u); padding: 0 13u 0 4u; border-radius: 9u; pointer-events: none;
  background: linear-gradient(180deg, rgba(64, 48, 14, 0.94), rgba(22, 16, 6, 0.95)); color: var(--sf-c-gold-100);
  box-shadow: inset 0 0 0 1px rgba(243, 207, 133, 0.7), 0 0 0 1px rgba(8, 13, 31, 0.9), 0 4u 12u rgba(2, 4, 12, 0.5);
}
.sf-hud__autobuy.is-on { display: inline-flex; animation: sf-hud-quick-in 0.35s var(--sf-ease-spring) both; }
.sf-hud__autobuy.is-on.is-out { animation: sf-hud-autobuy-out 0.3s linear both; }
.sf-hud__autobuy-ico { display: grid; place-items: center; flex: none; width: max(32px, 38u); height: max(32px, 38u); border-radius: 7u; color: var(--sf-c-gold-200); background: rgba(255, 214, 130, 0.1); box-shadow: inset 0 0 0 1px rgba(243, 207, 133, 0.4); }
.sf-hud__autobuy-ico > .sf-i { width: 60%; height: 60%; }
.sf-hud__autobuy-text { display: flex; flex-direction: column; gap: 3u; }
.sf-hud__autobuy-tag { font-size: max(10px, 11u); font-weight: 800; letter-spacing: 0.08em; color: #2b1a04; background: var(--sf-grad-gold); border-radius: 3u; padding: 0 5u; align-self: flex-start; line-height: 1.5; white-space: nowrap; }
.sf-hud__autobuy-name { font-size: var(--sf-fs-sm); font-weight: 800; line-height: 1.1; white-space: nowrap; }
.sf-hud__autobuy.is-warn { color: #ffe2b0; box-shadow: inset 0 0 0 1px rgba(255, 184, 77, 0.8), 0 0 0 1px rgba(8, 13, 31, 0.9), 0 4u 12u rgba(2, 4, 12, 0.5); }
.sf-hud__autobuy.is-warn .sf-hud__autobuy-tag { background: linear-gradient(180deg, #ffe0ae, #ffb454); }
.sf-hud__autobuy.is-warn .sf-hud__autobuy-ico { color: var(--sf-c-amber); background: rgba(255, 184, 77, 0.12); box-shadow: inset 0 0 0 1px rgba(255, 184, 77, 0.45); }
@keyframes sf-hud-autobuy-out { to { opacity: 0; transform: translateY(-5u); } }

/* 面板开着时提示条的停靠位：面板上沿的正上方、水平居中(top 由脚本按面板位置写入)；放不下就不显示 */
.sf-hud__shop-dock { position: absolute; left: 0; right: 0; top: 0; z-index: 1; display: flex; justify-content: center; pointer-events: none; }
.sf-hud__shop-dock.is-off { visibility: hidden; }

/* ── 商店面板 ── */
.sf-hud__shop { position: absolute; inset: 0; z-index: 7; display: none; place-items: center; pointer-events: auto;
  padding: max(10u, var(--sf-safe-t)) max(12u, var(--sf-safe-r)) max(10u, var(--sf-safe-b)) max(12u, var(--sf-safe-l)); background: rgba(3, 6, 16, 0.5); }
.sf-hud__shop.is-open { display: grid; animation: sf-fade-in 0.16s linear both; }
.sf-hud__shop-panel { display: flex; flex-direction: column; width: min(100%, 960u); height: min(100%, 600u); min-height: 0; animation: sf-pop-in 0.26s var(--sf-ease-out) both; }
.sf-hud__shop-head { display: flex; align-items: center; gap: 10u; flex: none; padding: 5u 8u 0 20u; box-shadow: inset 0 -1px 0 var(--sf-c-line-strong); }
.sf-hud__shop-title { margin: 0; font-size: var(--sf-fs-xl); font-weight: 800; letter-spacing: 0.2em; line-height: 1.2; white-space: nowrap; }
.sf-hud__shop-head .sf-tabs { flex: 1; box-shadow: none; min-width: 0; }
.sf-hud__shop-head .sf-tab { padding: 0 14u; }
.sf-hud__shop-gold { color: var(--sf-c-gold-200); font-size: var(--sf-fs-md); }
/* 自动出装开关：上行「自动出装 + 开关」，下行一句小字说明当前状态。整块都是点击热区 */
.sf-hud__shop-auto { flex: none; display: flex; flex-direction: column; align-items: flex-end; gap: 2u; padding: 3u 7u; margin: 0; border: 0; border-radius: 7u; background: none; cursor: pointer; }
.sf-hud__shop-auto-row { display: flex; align-items: center; gap: 8u; font-size: var(--sf-fs-sm); font-weight: 700; letter-spacing: 0.06em; color: var(--sf-c-text); white-space: nowrap; }
.sf-hud__shop-auto .sf-toggle { --sf-tg-h: max(22px, 24u); --sf-tg-w: max(40px, 44u); }
.sf-hud__shop-auto-hint { font-size: max(10px, 11u); line-height: 1.25; color: var(--sf-c-text-3); white-space: nowrap; }
.sf-hud__shop-auto.is-on .sf-hud__shop-auto-hint { color: var(--sf-c-cyan-300); }
.sf-hud__shop-auto.is-warn .sf-hud__shop-auto-hint { color: var(--sf-c-amber); }
.sf-hud__shop-auto.is-flash { animation: sf-hud-auto-flash 0.9s ease-out; }
@keyframes sf-hud-auto-flash { 0% { background: rgba(255, 214, 130, 0.4); } 100% { background: rgba(255, 214, 130, 0); } }

.sf-hud__shop-body { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) max(248px, 292u); }
.sf-hud__shop-list { display: flex; flex-direction: column; min-height: 0; padding: 10u 12u 12u 16u; }
.sf-hud__shop-prog { flex: none; display: flex; align-items: center; gap: 10u; min-width: 0; margin-bottom: 8u; font-size: var(--sf-fs-sm); color: var(--sf-c-text-2); white-space: nowrap; }
.sf-hud__shop-prog-who { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.sf-hud__shop-prog-who > b { color: var(--sf-c-text); font-weight: 700; }
.sf-hud__shop-prog-n { flex: none; margin-left: auto; }
.sf-hud__shop-prog-n > b { color: var(--sf-c-gold-200); }
.sf-hud__shop-steps { flex: none; display: flex; align-items: center; gap: 3u; }
.sf-hud__shop-steps > i { width: 18u; height: max(4px, 5u); border-radius: 3u; background: rgba(4, 8, 22, 0.8); box-shadow: inset 0 0 0 1px var(--sf-c-line-strong); }
.sf-hud__shop-steps > i.is-done { background: var(--sf-grad-gold); box-shadow: 0 0 6u rgba(255, 214, 130, 0.6); }
/* 鞋那一格：草鞋已有、进阶鞋还没买 = 半格 */
.sf-hud__shop-steps > i.is-half { background: linear-gradient(90deg, #f3cf85 0 50%, rgba(4, 8, 22, 0.8) 50% 100%); }
.sf-hud__shop-prog-n > small { margin-left: 4u; font-size: var(--sf-fs-xs); color: var(--sf-c-text-3); }
.sf-hud__shop-steps > i.is-next { background: var(--sf-c-cyan-400); box-shadow: 0 0 6u rgba(92, 214, 247, 0.7); animation: sf-hud-blink 1s steps(2, jump-none) infinite; }
/* 桌面：3 列 2 行铺满(每页最多 6 件，不用滚动)；内容实在放不下时整列可滚 */
.sf-hud__shop-grid { flex: 1 0 auto; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-auto-rows: minmax(min-content, auto); gap: 8u; align-content: start; }
.sf-hud__shop-fountain { flex: none; display: flex; align-items: center; gap: 6u; margin: 0 0 8u; padding: 6u 10u; border-radius: 6u; font-size: var(--sf-fs-xs); font-weight: 700; color: #b9f5d2; background: rgba(16, 56, 36, 0.55); box-shadow: inset 0 0 0 1px rgba(111, 227, 161, 0.45); }
.sf-hud__shop-fountain.is-out { color: #ffba9c; background: rgba(74, 22, 22, 0.55); box-shadow: inset 0 0 0 1px rgba(255, 128, 112, 0.5); }
.sf-hud__shop-fountain .sf-i { width: 1.15em; height: 1.15em; flex: none; }
.sf-hud__shop-group { grid-column: 1 / -1; display: flex; align-items: center; gap: 8u; margin-top: 4u; font-size: var(--sf-fs-xs); font-weight: 800; letter-spacing: 0.08em; color: var(--sf-c-gold-200); }
.sf-hud__shop-group:first-child { margin-top: 0; }
.sf-hud__shop-group::after { content: ""; flex: 1; height: 1px; background: linear-gradient(90deg, rgba(232, 199, 122, 0.45), transparent); }

/* 卡片：序号 + 图标(+ 鞋的两个阶段点) → 名字 → 一句大白话 → 价格；右上角是状态标签 */
.sf-hud__card {
  position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 4u; min-width: 0; padding: 11u 12u 10u; margin: 0; border: 0; border-radius: 9u; cursor: pointer; text-align: left; color: var(--sf-c-text);
  background: linear-gradient(180deg, rgba(34, 54, 110, 0.5), rgba(10, 17, 40, 0.6)); box-shadow: inset 0 0 0 1px var(--sf-c-line-strong);
  transition: box-shadow 0.12s linear, background 0.12s linear, transform 0.1s var(--sf-ease-out), opacity 0.2s linear;
}
@media (hover: hover) { .sf-hud__card:hover { background: linear-gradient(180deg, rgba(48, 74, 146, 0.6), rgba(14, 24, 54, 0.7)); } }
.sf-hud__card:active { transform: scale(0.98); }
.sf-hud__card-top { display: flex; align-items: center; gap: 9u; margin-top: auto; margin-bottom: 5u; }
.sf-hud__card .sf-slot { --sf-slot: max(48px, 76u); }
.sf-hud__card-no { display: grid; place-items: center; flex: none; width: max(18px, 20u); height: max(18px, 20u); border-radius: 50%; font-size: max(10px, 11.5u); font-weight: 800; line-height: 1; color: var(--sf-c-text-2); background: rgba(4, 8, 22, 0.75); box-shadow: inset 0 0 0 1px var(--sf-c-line-strong); }
.sf-hud__card-dots { display: inline-flex; gap: 3u; }
.sf-hud__card-dots > i { width: max(6px, 8u); height: max(6px, 8u); border-radius: 50%; background: rgba(4, 8, 22, 0.8); box-shadow: inset 0 0 0 1px rgba(232, 199, 122, 0.6); }
.sf-hud__card-dots > i.is-on { background: var(--sf-grad-gold); box-shadow: 0 0 5u rgba(255, 214, 130, 0.7); }
.sf-hud__card-name { max-width: 100%; font-size: var(--sf-fs-lg); font-weight: 700; line-height: 1.3; letter-spacing: 0.03em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sf-hud__card-brief { max-width: 100%; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; font-size: var(--sf-fs-sm); line-height: 1.45; color: var(--sf-c-text-2); }
.sf-hud__card-price { display: inline-flex; align-items: center; gap: 4u; flex: none; margin-top: auto; padding-top: 3u; font-size: var(--sf-fs-md); font-weight: 800; line-height: 1.2; color: var(--sf-c-gold-200); }
.sf-hud__card-price .sf-i { width: 1.1em; height: 1.1em; vertical-align: 0; }
.sf-hud__card-tag { position: absolute; right: 7u; top: 7u; display: inline-flex; align-items: center; gap: 2u; padding: 1u 6u; border-radius: 3u; font-size: max(10px, 10.5u); font-weight: 800; line-height: 1.4; letter-spacing: 0.04em; white-space: nowrap; }
.sf-hud__card-tag:empty { display: none; }
.sf-hud__card.is-poor .sf-hud__card-price { color: #ff8d8d; }
.sf-hud__card.is-blocked .sf-slot > svg,
.sf-hud__card.is-blocked .sf-slot > img { filter: saturate(0.5) brightness(0.72); }
.sf-hud__card.is-blocked { opacity: 0.62; }
.sf-hud__card.is-afford { box-shadow: inset 0 0 0 1px rgba(232, 199, 122, 0.55); }
/* 已买：变暗；价格位置空出来 */
.sf-hud__card.is-done { opacity: 0.6; }
.sf-hud__card.is-done .sf-hud__card-price { display: none; }
/* 下一件：金色描边 + 外发光慢呼吸 */
.sf-hud__card.is-next { box-shadow: inset 0 0 0 max(2px, 2u) #f3cf85, 0 0 12u rgba(255, 214, 130, 0.35); }
.sf-hud__card.is-next::after { content: ''; position: absolute; inset: -3u; border-radius: 12u; pointer-events: none; box-shadow: 0 0 0 1.5px rgba(255, 231, 173, 0.85); animation: sf-hud-quick-pulse 1.4s ease-out infinite; }
/* 选中(详情区正在看的那件)：底色提亮 + 浅色描边；与「下一件」叠加时保留金边 */
.sf-hud__card.is-sel { background: linear-gradient(180deg, rgba(86, 124, 210, 0.42), rgba(20, 34, 72, 0.8)); box-shadow: inset 0 0 0 max(1.5px, 2u) #dfe8ff; }
.sf-hud__card.is-sel.is-done, .sf-hud__card.is-sel.is-blocked { opacity: 0.9; }
.sf-hud__card.is-sel.is-next { box-shadow: inset 0 0 0 max(2px, 2.5u) var(--sf-c-gold-100), 0 0 14u rgba(255, 214, 130, 0.5); }
.sf-hud__card-tag.is-own { color: #0f2a1a; background: linear-gradient(180deg, #b8f5cf, #6fe3a1); }
/* 鞋卡：草鞋已经在身上，升级排在后面——淡绿描边的说明标签，不抢「下一件」的风头 */
.sf-hud__card-tag.is-have { color: #b9f5d2; background: rgba(12, 40, 26, 0.75); box-shadow: inset 0 0 0 1px rgba(111, 227, 161, 0.55); }
.sf-hud__card-tag.is-next { color: #06222c; background: linear-gradient(180deg, #c9f6ff, #5cd6f7); }
.sf-hud__card-tag.is-done, .sf-hud__card-tag.is-auto { color: #2b1a04; background: var(--sf-grad-gold); }
.sf-hud__card-tag.is-step { color: var(--sf-c-text-2); background: rgba(4, 8, 22, 0.7); box-shadow: inset 0 0 0 1px var(--sf-c-line-strong); }
.sf-hud__card.is-flash { animation: sf-hud-card-buy 0.5s ease-out; }
@keyframes sf-hud-card-buy { 0% { filter: brightness(2.2); } 100% { filter: none; } }

/* 详情：标题(★ 下一件 / 第 N 件) → 图标 + 名字 → 大白话 → 属性 → 被动 → 提示 → 攒钱进度 → 购买 */
.sf-hud__shop-detail { display: flex; flex-direction: column; min-height: 0; padding: 10u 14u 12u; box-shadow: inset 1px 0 0 var(--sf-c-line-strong); background: rgba(4, 8, 22, 0.35); }
.sf-hud__dt-title { flex: none; display: flex; align-items: center; gap: 5u; margin-bottom: 7u; font-size: var(--sf-fs-sm); font-weight: 800; letter-spacing: 0.12em; line-height: 1.2; color: var(--sf-c-text-2); }
.sf-hud__dt-title.is-next { color: var(--sf-c-gold-200); text-shadow: 0 0 8u rgba(255, 214, 130, 0.45); }
.sf-hud__dt-title .sf-i { width: 1.15em; height: 1.15em; vertical-align: 0; }
.sf-hud__dt-head { display: flex; align-items: center; gap: 10u; flex: none; }
.sf-hud__dt-head .sf-slot { --sf-slot: max(46px, 56u); }
.sf-hud__dt-headtext { flex: 1; min-width: 0; }
.sf-hud__dt-name { font-size: var(--sf-fs-lg); font-weight: 800; color: var(--sf-c-gold-200); line-height: 1.25; letter-spacing: 0.04em; }
.sf-hud__dt-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 5u; margin-top: 3u; }
.sf-hud__dt-price { display: none; align-items: center; gap: 3u; flex: none; align-self: flex-start; font-size: var(--sf-fs-md); font-weight: 800; color: var(--sf-c-gold-200); }
.sf-hud__dt-price .sf-i { width: 1.1em; height: 1.1em; vertical-align: 0; }
.sf-hud__dt-body { flex: 1; min-height: 0; margin: 8u -6u 6u 0; padding-right: 6u; display: flex; flex-direction: column; gap: 6u; }
/* 分区小面板：每块自带圆角边框 + 一行极小的分区标签，和 BaBao 的信息卡同一套读法。
   颜色只用来区分区块类型（属性=中性/合成=蓝/被动=琥珀/主动=青），不叠加多余装饰。 */
.sf-hud__dt-sec { flex: none; padding: 5u 8u 6u; border-radius: 7u; background: rgba(8, 14, 30, 0.42); box-shadow: inset 0 0 0 1px var(--sf-c-line); }
.sf-dt-label { display: flex; align-items: center; gap: 4u; margin-bottom: 5u; font-size: calc(var(--sf-fs-xs) * 0.92); font-weight: 800; letter-spacing: 0.08em; line-height: 1; color: var(--sf-c-text-3); }
.sf-dt-label::before { content: ""; width: 3u; height: 3u; border-radius: 50%; background: currentColor; opacity: 0.85; }
.sf-hud__dt-sec.is-stats { box-shadow: inset 0 0 0 1px var(--sf-c-line-strong); }
.sf-hud__dt-sec.is-build { background: rgba(120, 190, 255, 0.07); box-shadow: inset 0 0 0 1px rgba(120, 190, 255, 0.24); }
.sf-hud__dt-sec.is-build .sf-dt-label { color: #8fc4ff; }
.sf-hud__dt-sec.is-passive { background: rgba(255, 184, 77, 0.08); box-shadow: inset 0 0 0 1px rgba(255, 184, 77, 0.3); }
.sf-hud__dt-sec.is-passive .sf-dt-label { color: var(--sf-c-amber); }
.sf-hud__dt-sec.is-active { background: rgba(92, 214, 247, 0.08); box-shadow: inset 0 0 0 1px rgba(92, 214, 247, 0.34); }
.sf-hud__dt-sec.is-active .sf-dt-label { color: var(--sf-c-cyan-300); }
.sf-hud__dt-sec.is-none { box-shadow: inset 0 0 0 1px var(--sf-c-line); }
.sf-hud__dt-h { display: flex; align-items: baseline; gap: 8u; margin-bottom: 3u; font-size: var(--sf-fs-sm); font-weight: 800; letter-spacing: 0.02em; color: var(--sf-c-text); }
.sf-hud__dt-sec.is-passive .sf-hud__dt-h { color: var(--sf-c-amber); }
.sf-hud__dt-sec.is-active .sf-hud__dt-h { color: var(--sf-c-cyan-300); }
.sf-hud__dt-p { margin: 0; font-size: var(--sf-fs-sm); line-height: 1.55; color: var(--sf-c-text-2); }
.sf-hud__dt-stats { display: grid; grid-template-columns: 1fr; gap: 2u 10u; font-size: var(--sf-fs-sm); line-height: 1.25; }
.sf-hud__dt-stat { display: flex; align-items: center; gap: 5u; min-width: 0; }
.sf-dt-ico { display: inline-flex; width: 15u; height: 15u; flex: 0 0 15u; filter: drop-shadow(0 1u 1u rgba(0, 0, 0, 0.45)); }
.sf-dt-ico svg { display: block; width: 100%; height: 100%; }
.sf-dt-k { color: var(--sf-c-text-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sf-dt-v { margin-left: auto; color: var(--sf-c-cyan-300); font-weight: 700; text-align: right; white-space: nowrap; }
/* 合成树：树形连线 + 图标 + 差价 + 点击直达小件购买 */
.sf-hud__preset-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 5u; margin: 0 0 8u; }
.sf-hud__preset-btn { height: max(24px, 26u); padding: 0 9u; border-radius: 5u; border: 1px solid var(--sf-c-line-strong); background: rgba(16, 28, 60, 0.56); color: var(--sf-c-text-3); font: inherit; font-size: var(--sf-fs-xs); font-weight: 700; cursor: pointer; transition: color 0.12s, background 0.12s, border-color 0.12s; }
.sf-hud__preset-btn:hover { color: var(--sf-c-text); border-color: rgba(232, 199, 122, 0.5); }
.sf-hud__preset-btn.is-on { color: #261603; background: var(--sf-grad-gold); border-color: rgba(255, 236, 178, 0.85); }

.sf-ctree { display: flex; justify-content: center; overflow-x: auto; padding: 4u 2u 2u; scrollbar-width: thin; }
.sf-ctree__branch { display: flex; flex-direction: column; align-items: center; position: relative; }
.sf-ctree__node { position: relative; display: flex; flex-direction: column; align-items: center; gap: 2u; padding: 3u 4u; min-width: 48u; border-radius: 6u; border: 1px solid var(--sf-c-line-strong); background: rgba(10, 18, 42, 0.78); color: var(--sf-c-text); font: inherit; cursor: pointer; transition: border-color 0.12s, transform 0.12s, background 0.12s; }
.sf-ctree__node:hover { border-color: var(--sf-c-gold-300); background: rgba(26, 42, 86, 0.85); transform: translateY(-1px); }
.sf-ctree__node.is-sel { border-color: var(--sf-c-gold-200); box-shadow: 0 0 0 1px rgba(243, 207, 133, 0.55); background: rgba(46, 62, 108, 0.72); }
.sf-ctree__node.is-own { border-color: rgba(86, 199, 160, 0.72); background: rgba(22, 68, 56, 0.45); }
.sf-ctree__ico { position: relative; display: block; }
.sf-ctree__ico .sf-slot { --sf-slot: max(28px, 31u); border-radius: 5u; }
.sf-ctree__node.is-root .sf-ctree__ico .sf-slot { --sf-slot: max(32px, 36u); }
.sf-ctree__chk { position: absolute; right: -4px; bottom: -4px; width: 15px; height: 15px; border-radius: 50%; display: grid; place-items: center; background: #26b879; color: #051c12; box-shadow: 0 0 0 1.5px #071226; }
.sf-ctree__chk .sf-i { width: 10px; height: 10px; }
.sf-ctree__name { max-width: 58u; font-size: max(9.5px, 10u); font-weight: 700; line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--sf-c-text); }
.sf-ctree__cost { font-size: max(9px, 9.5u); font-weight: 700; line-height: 1; color: var(--sf-c-gold-200); }
.sf-ctree__node.is-own .sf-ctree__cost { color: #6fe3a1; }
.sf-ctree__kids { position: relative; display: flex; justify-content: center; gap: 8u; padding-top: 12u; margin-top: 2u; }
.sf-ctree__kids::before { content: ""; position: absolute; top: 0; left: 50%; width: 1.5px; height: 6u; background: rgba(143, 196, 255, 0.55); transform: translateX(-50%); }
.sf-ctree__kids > .sf-ctree__branch { padding-top: 6u; }
.sf-ctree__kids > .sf-ctree__branch::before { content: ""; position: absolute; top: 0; left: 50%; width: 1.5px; height: 6u; background: rgba(143, 196, 255, 0.55); transform: translateX(-50%); }
.sf-ctree__kids > .sf-ctree__branch::after { content: ""; position: absolute; top: 0; left: -4u; right: -4u; height: 1.5px; background: rgba(143, 196, 255, 0.55); }
.sf-ctree__kids > .sf-ctree__branch:first-child::after { left: 50%; }
.sf-ctree__kids > .sf-ctree__branch:last-child::after { right: 50%; }
.sf-ctree__kids > .sf-ctree__branch:only-child::after { display: none; }

.sf-into { display: flex; flex-wrap: wrap; gap: 5u; }
.sf-into__btn { display: inline-flex; align-items: center; gap: 5u; padding: 3u 7u 3u 4u; border-radius: 6u; border: 1px solid var(--sf-c-line-strong); background: rgba(14, 24, 54, 0.72); color: var(--sf-c-text-2); font: inherit; font-size: var(--sf-fs-xs); font-weight: 700; cursor: pointer; transition: border-color 0.12s, color 0.12s, background 0.12s; }
.sf-into__btn:hover { color: var(--sf-c-gold-100); border-color: var(--sf-c-gold-300); background: rgba(34, 52, 102, 0.85); }
.sf-into__btn .sf-slot { --sf-slot: 22px; border-radius: 4u; }
.sf-into__btn b { font-family: var(--sf-font-num); color: var(--sf-c-gold-200); font-weight: 700; }

/* 主动：冷色块，和被动(琥珀)分开；冷却挂在标题右侧 */
.sf-hud__dt-active-cd { margin-left: auto; font-size: var(--sf-fs-xs); font-weight: 700; letter-spacing: 0.06em; color: var(--sf-c-text-3); }
.sf-hud__dt-tip { display: block; margin-top: 5u; font-size: var(--sf-fs-xs); line-height: 1.4; color: var(--sf-c-text-3); }
.sf-hud__dt-note { flex: none; margin-bottom: 5u; font-size: var(--sf-fs-sm); line-height: 1.4; color: var(--sf-c-text-3); }
.sf-hud__dt-note:empty { display: none; }
.sf-hud__dt-note.is-warn { color: #ff9c9c; }
.sf-hud__dt-note.is-good { color: var(--sf-c-green); }
.sf-hud__dt-note b { font-weight: 800; }
/* 攒钱进度：金币 / 花费，满了变绿 */
.sf-hud__dt-save { --p: 0; flex: none; display: flex; align-items: center; gap: 8u; margin-bottom: 7u; font-size: var(--sf-fs-xs); line-height: 1.2; color: var(--sf-c-text-2); white-space: nowrap; }
.sf-hud__dt-save-bar { position: relative; flex: 1; height: max(6px, 7u); border-radius: 99px; overflow: hidden; background: rgba(3, 6, 16, 0.82); box-shadow: inset 0 0 0 1px rgba(150, 178, 235, 0.3); }
.sf-hud__dt-save-bar > i { position: absolute; inset: 0; transform-origin: left center; transform: scaleX(var(--p)); transition: transform 0.3s var(--sf-ease-out); background: linear-gradient(90deg, #c08c3c, #ffe7ad); }
.sf-hud__dt-save.is-full .sf-hud__dt-save-bar > i { background: linear-gradient(90deg, #1f9d58, #6fe3a1); }
.sf-hud__dt-save-text > b { font-weight: 800; color: #ff9c9c; }
.sf-hud__dt-save.is-full .sf-hud__dt-save-text { font-weight: 700; color: var(--sf-c-green); }
.sf-hud__dt-empty { margin: auto; text-align: center; color: var(--sf-c-text-3); font-size: var(--sf-fs-sm); }
.sf-hud__dt-owned { flex: none; display: flex; align-items: center; justify-content: center; gap: 6u; min-height: max(36px, 40u); border-radius: 7u; font-size: var(--sf-fs-sm); font-weight: 700; color: var(--sf-c-gold-200); background: rgba(255, 214, 130, 0.08); box-shadow: inset 0 0 0 1px rgba(232, 199, 122, 0.3); }
.sf-hud__dt-owned .sf-i { width: 1.15em; height: 1.15em; vertical-align: 0; }
.sf-hud__shop-detail .sf-btn { flex: none; padding: 0 12u; letter-spacing: 0.1em; }
.sf-hud__shop-detail .sf-btn .sf-i { width: 1.15em; height: 1.15em; }
.sf-hud__shop-detail .sf-btn > .sf-hud__key { position: absolute; right: 8u; top: 50%; transform: translateY(-50%); }
/* 「还差 N · 攒够自动买」：一句话比较长，收小字号；此时回车买不了，键位角标与金币图标都不放 */
.sf-hud__shop-detail .sf-btn.is-wait { font-size: var(--sf-fs-sm); letter-spacing: 0.04em; }
.sf-hud__shop-detail .sf-btn.is-wait > .sf-hud__key, .sf-hud__shop-detail .sf-btn.is-wait > .sf-i { display: none; }
.sf-hud__dt-actions { flex: none; display: flex; flex-direction: column; gap: 6u; }

/* 装备栏 */
.sf-hud__shop-inv { display: flex; align-items: center; gap: 10u; flex: none; padding: 8u 16u 10u; box-shadow: inset 0 1px 0 var(--sf-c-line-strong); }
.sf-hud__shop-inv > .sf-heading { flex: none; width: auto; }
.sf-hud__shop-inv > .sf-heading::after { display: none; }
.sf-hud__shop-slots { display: flex; align-items: center; gap: 6u; }
.sf-hud__shop-slots .sf-slot { --sf-slot: max(36px, 40u); position: relative; }
.sf-hud__shop-slots .sf-slot > svg, .sf-hud__shop-slots .sf-slot > img { pointer-events: none; }
.sf-hud__shop-slots button.sf-slot--empty { cursor: default; }
.sf-hud__shop-slots .sf-slot.is-cons { margin-left: 8u; box-shadow: 0 0 0 1px rgba(8, 13, 31, 0.95), 0 0 0 max(1.5px, 2u) rgba(255, 196, 86, 0.85), 0 0 10u rgba(255, 196, 86, 0.25); }
.sf-hud__shop-slots .sf-slot.is-cons.sf-slot--empty { box-shadow: inset 0 0 0 1.5px rgba(255, 196, 86, 0.55); background: rgba(64, 44, 12, 0.28); }
.sf-hud__shop-slots .sf-slot-key { position: absolute; left: 1u; top: 1u; z-index: 2; padding: 0 3u; border-radius: 3u; font-style: normal; font-size: max(8px, 9u); font-weight: 800; line-height: 1.3; color: var(--sf-c-text-2); background: rgba(3, 6, 16, 0.78); pointer-events: none; }
.sf-hud__shop-slots .sf-slot.is-cons .sf-slot-key { color: #ffe7ad; background: rgba(74, 48, 8, 0.92); box-shadow: inset 0 0 0 1px rgba(255, 196, 86, 0.5); }
.sf-slot.is-drag { opacity: 0.42; transform: scale(0.92); }
.sf-slot.is-drop-ok { box-shadow: 0 0 0 2px #6fe3a1, 0 0 12u rgba(111, 227, 161, 0.65) !important; }
.sf-slot.is-drop-no { box-shadow: 0 0 0 2px #ff6e6e, 0 0 12u rgba(255, 110, 110, 0.65) !important; }
.sf-hud__shop-hint { font-size: var(--sf-fs-xs); color: var(--sf-c-text-3); text-align: right; display: none; }
.sf-hud__shop-tools { margin-left: auto; display: flex; align-items: center; gap: 8u; flex: none; }
.sf-hud__shop-undo {
  flex: none; display: inline-flex; align-items: center; gap: 5u; height: max(32px, 34u); padding: 0 11u; margin: 0;
  border: 0; border-radius: 7u; cursor: pointer; font: inherit; font-size: var(--sf-fs-sm); font-weight: 800; letter-spacing: 0.04em;
  color: #06222c; background: linear-gradient(180deg, #c9f6ff, #5cd6f7);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.65), 0 0 0 1px rgba(92, 214, 247, 0.55), 0 3u 10u rgba(2, 16, 32, 0.35);
  transition: transform 0.1s var(--sf-ease-out), filter 0.12s linear, opacity 0.15s linear;
  white-space: nowrap;
}
.sf-hud__shop-undo .sf-i { width: 1.15em; height: 1.15em; flex: none; }
@media (hover: hover) { .sf-hud__shop-undo:not(:disabled):hover { filter: brightness(1.1); } }
.sf-hud__shop-undo:not(:disabled):active { transform: scale(0.96); }
.sf-hud__shop-undo:disabled {
  cursor: not-allowed; opacity: 0.45; color: var(--sf-c-text-3);
  background: rgba(16, 26, 56, 0.55); box-shadow: inset 0 0 0 1px var(--sf-c-line-strong);
}
.sf-hud__shop-autocons {
  flex: none; display: flex; flex-direction: column; align-items: flex-end; gap: 2u; padding: 3u 8u; margin: 0;
  border: 0; border-radius: 7u; background: rgba(12, 22, 50, 0.45); box-shadow: inset 0 0 0 1px var(--sf-c-line); cursor: pointer;
}
.sf-hud__shop-autocons-row { display: flex; align-items: center; gap: 7u; font-size: var(--sf-fs-xs); font-weight: 700; letter-spacing: 0.04em; color: var(--sf-c-text); white-space: nowrap; }
.sf-hud__shop-autocons .sf-toggle { --sf-tg-h: max(20px, 21u); --sf-tg-w: max(36px, 38u); }
.sf-hud__shop-autocons-hint { font-size: max(10px, 10.5u); line-height: 1.25; color: var(--sf-c-text-3); white-space: nowrap; max-width: 170u; overflow: hidden; text-overflow: ellipsis; }
.sf-hud__shop-autocons.is-on { box-shadow: inset 0 0 0 1px rgba(92, 214, 247, 0.45); }
.sf-hud__shop-autocons.is-on .sf-hud__shop-autocons-hint { color: var(--sf-c-cyan-300); }
.sf-hud__shop-autocons.is-warn .sf-hud__shop-autocons-hint { color: var(--sf-c-amber); }
.sf-hud__shop-autocons.is-flash { animation: sf-hud-auto-flash 0.9s ease-out; }

/* 矮横屏(手机)：面板几乎铺满；卡片 2 列 3 行，图标在左、右边 名字 / 大白话(一行) / 价格 */
@media (orientation: landscape) and (max-height: 460px) {
  .sf-hud__shop { padding-top: max(4px, var(--sf-safe-t)); padding-bottom: max(4px, var(--sf-safe-b)); }
  .sf-hud__shop-head { padding: 0 6u 0 14u; gap: 8u; }
  .sf-hud__shop-title { font-size: var(--sf-fs-lg); letter-spacing: 0.14em; }
  .sf-hud__shop-head .sf-tab { padding: 0 10u; min-height: 40px; }
  .sf-hud__shop-auto { padding: 2u 5u; }
  .sf-hud__shop-list { padding: 6u 10u 6u 12u; }
  .sf-hud__shop-prog { margin-bottom: 6u; }
  .sf-hud__shop-inv { padding: 5u 12u 6u; gap: 8u; }
  .sf-hud__shop-slots .sf-slot { --sf-slot: 34px; }
  .sf-hud__shop-undo { height: 30px; padding: 0 9u; font-size: var(--sf-fs-xs); }
  .sf-hud__shop-autocons { padding: 2u 6u; }
  .sf-hud__shop-detail { padding: 6u 12u 8u; }
  .sf-hud__shop-hint { display: none; }
  .sf-hud__dt-title { margin-bottom: 5u; }
  .sf-hud__dt-head .sf-slot { --sf-slot: 40px; }
  .sf-hud__dt-body { margin: 5u -6u 4u 0; }
  .sf-hud__dt-save { margin-bottom: 5u; }
  .sf-hud__shop-detail .sf-btn { --sf-btn-h: 36px; }
  ${K4}
  /* 横屏竖向还有余量：卡片中间多放一行大白话(一行，放不下就省略) */
  .sf-hud__card { grid-template-rows: auto auto auto; gap: 1u 8u; min-height: max(62px, 70u); }
  .sf-hud__card-top { grid-row: 1 / span 3; }
  .sf-hud__card .sf-slot { --sf-slot: max(40px, 48u); }
  .sf-hud__card-brief { display: block; grid-column: 2 / span 2; grid-row: 2; font-size: max(10px, 11u); line-height: 1.35; white-space: nowrap; text-overflow: ellipsis; }
  .sf-hud__card-price, .sf-hud__card-tag { grid-row: 3; }
}
/* 竖屏：「下一件」提到最上面做成一张带购买键的大卡，下面是 2 列 3 行的卡片；提示条收窄(两行：标签 / 装备名)，给右侧击杀流让位 */
@media (orientation: portrait) {
  .sf-hud__quick-name { display: none; }
  .sf-hud__quick-tag, .sf-hud__autobuy-tag { letter-spacing: 0; }
  .sf-hud__shopbar { gap: 11u; }
  .sf-hud__autobuy { padding-right: 9u; gap: 6u; }
  .sf-hud__shop-panel { height: min(100%, 860u); }
  .sf-hud__shop-head { flex-wrap: wrap; padding: 8u 8u 0 14u; gap: 2u 10u; }
  .sf-hud__shop-title { flex: 1; }
  .sf-hud__shop-auto { order: 4; flex: 0 0 100%; flex-direction: row; align-items: center; justify-content: flex-start; gap: 10u; padding: 2u 0 3u; }
  .sf-hud__shop-auto-hint { font-size: var(--sf-fs-xs); }
  .sf-hud__shop-head .sf-tabs { order: 5; flex: 0 0 100%; }
  .sf-hud__shop-head .sf-tab { flex: 1; padding: 0 4u; }
  .sf-hud__shop-body { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
  .sf-hud__shop-detail { grid-row: 1; max-height: 330u; margin: 10u 10u 0; padding: 9u 12u 11u; border-radius: 10u; background: linear-gradient(180deg, rgba(40, 60, 118, 0.42), rgba(8, 14, 34, 0.55)); box-shadow: inset 0 0 0 1px rgba(232, 199, 122, 0.45), 0 4u 14u rgba(2, 4, 12, 0.35); }
  .sf-hud__shop-list { grid-row: 2; padding: 10u; }
  .sf-hud__dt-title { margin-bottom: 6u; }
  .sf-hud__dt-head .sf-slot { --sf-slot: max(42px, 50u); }
  .sf-hud__dt-price { display: inline-flex; }
  .sf-hud__dt-body { margin: 6u -6u 5u 0; }
  .sf-hud__shop-inv { padding: 8u 12u 10u; flex-wrap: wrap; row-gap: 8u; }
  .sf-hud__shop-tools { width: 100%; margin-left: 0; justify-content: space-between; }
  .sf-hud__shop-autocons { flex-direction: row; align-items: center; gap: 8u; }
  .sf-hud__shop-hint { display: none; }
  ${K4}
}
`),
  wG = ["recommend", "attack", "magic", "defense", "support", "boots", "consumable"],
  MG = { 1: "基础鞋", 2: "进阶鞋" },
  kG = { attack: "攻击装备", magic: "法术装备", defense: "防御装备", support: "辅助装备", boots: "鞋", consumable: "消耗品" },
  Y2 = 2.6,
  SG = 1.2,
  TG = 0.3,
  EG = 320,
  Z4 = (n) => {
    if (n.category === "consumable") return hS(n.active);
    const st = BB(n.stats, 2);
    if (n.active && (!n.stats || Object.keys(n.stats).length <= 1)) {
      const act = hS(n.active);
      return st && act ? `${st}  ${act}` : act || st;
    }
    return st;
  },
  K2 = (n) => ln[n].name.slice(-2);
export { mG, $f, Gf, zm, Sk, Tk, Yd, q2, xG, Ek, Ak, Dm, M1, Rk, X2, yG, bG, _G, wG, MG, kG, Y2, SG, TG, EG, Z4, K2, findNextBuildTarget, findAutoTradeIn, isItemInRecipe, isPlanItemTransitional, isConsItem, isItemBanned, getHeroBuilds, getHeroBuild, getBuildsInto, renderCraftingTree, registerHeroPriceMod, getHeroItemCost };
