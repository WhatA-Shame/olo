// 21-core-4.js — core｜58 个顶层语句｜67KB
// 对应 game.pretty.js 第 40648–42948 行
// 关键内容：
//   Eh                    不可用
//   Ez                    升级 Lv.${o.level}
//   Nz                    不可用
//   cz                    hit_
//   jb                    PingFang SC
//   fz                    center
//
// 由 tools/split.mjs 自动生成；手改后若重新生成会被覆盖。
import { rn } from './01-audio.js';
import { Se } from './02-data.js';
import { Gs, Ki, Ns, co, mi } from './04-audio-2.js';
import { Je, dt } from './05-three.js';
import { Ke, Ut } from './06-three-2.js';
import { Ae, Bn, On, Sn, hm, um, zr } from './07-three-3.js';
import { Yt } from './14-three-7.js';
import { $I, Lt, W, Xt, ws } from './17-three-8.js';
import { $n, AP, MP, PP } from './18-core.js';
import { FP, HP, bD, vD, yD, zP } from './19-core-2.js';
import { $D, Jr, QD, l8, rz } from './20-core-3.js';
import { ln as itemDefs } from './33-data-2.js';
import { heroVoice } from './54-hero-voice.js';
import { FFA_TEAM_META, isJungleFfa } from './65-minigames.js';

function cz(n) {
  const t = new l8(n),
    e = new QD(t),
    s = new AP(t),
    i = new rz(t),
    a = new MP(t),
    o = { state: n.frame.state, playerId: n.frame.state.playerId, playerTeam: n.frame.playerTeam },
    r = new HP(t),
    l = {
      particlesSpawned: 0,
      particleCapacity: 0,
      decals: 0,
      projectiles: 0,
      areas: 0,
      statuses: 0,
      drawCalls: 0,
      particlesLive: 0,
    },
    c = new Map();
  let f = !1,
    d = 0;
  const h = (y) => {
      if (!f && d === 0) return;
      let v = !1;
      for (const M of y.state.heroes) M.id === y.state.playerId && (v = !M.alive);
      const _ = f && v ? 0.82 : 0;
      if (d === _) return;
      const k = y.dt * (_ > d ? 1.6 : 3);
      ((d = Math.abs(_ - d) <= k ? _ : d + Math.sign(_ - d) * k), (n.grade.desaturate = d));
    },
    u = (y) => {
      ((o.state = y), (o.playerId = y.playerId), (o.fullVision = !!(y.spectator && (y.spectateTeam ?? 2) === 2)));
      let v = 0;
      if (y.spectator) v = y.spectateTeam === 1 ? 1 : 0;
      else for (const _ of y.heroes) _.id === y.playerId && (v = _.team);
      o.playerTeam = v;
    },
    m = (y) => {
      if (o.fullVision) return !0;
      if (y.targetId !== void 0 && y.key.startsWith("hit_") && t.anchor(y.targetId)) {
        const v = t.a.unit;
        if (v && v.team !== o.playerTeam && v.id !== o.playerId && !v.visible[o.playerTeam])
          return !1;
      }
      if (y.team === o.playerTeam) return !0;
      const hasCaster = y.unitId !== void 0 && t.anchor(y.unitId);
      if (hasCaster) {
        if (t.a.visible) return !0;
        // 回城、蓄力、自身增益等贴在隐蔽施法者脚下的特效绝不从草丛边缘漏出
        if (
          y.targetId === void 0 &&
          y.to == null &&
          y.pos != null &&
          Math.hypot(y.pos.x - t.a.x, y.pos.y - t.a.z) <= 1.6
        )
          return !1;
      }
      return (t.anchor(y.targetId) && t.a.visible) ||
        (y.pos != null && t.anchors.pointVisible(y.pos.x, y.pos.y))
        ? !0
        : y.to != null && t.anchors.pointVisible(y.to.x, y.to.y);
    },
    x = (y) => {
      const v = $D[y.key];
      v && v(t, y, o);
    },
    p = (y, v) => {
      switch (y.type) {
        case "fx":
          if ((t.focusDist(y.pos.x, y.pos.y) > Jr && !(y.to && t.focusDist(y.to.x, y.to.y) <= Jr)) || !m(y))
            return;
          x(y);
          break;
        case "projectileHit":
        case "projectileEnd":
          if (t.focusDist(y.pos.x, y.pos.y) > Jr) return;
          e.handle(y, o.playerId, o.playerTeam);
          break;
        case "attack": {
          if (!t.anchor(y.unitId) || !t.a.visible) return;
          const _ = t.a.unit;
          if (
            !_ ||
            _.kind !== "hero" ||
            Se[_.heroId].attackType === "ranged" ||
            (_.heroId === "skeleton" && _.skel && _.skel.body <= 0) ||
            t.focusDist(t.a.x, t.a.z) > Jr
          )
            return;
          const k = ws[_.heroId] ?? ws.panyue,
            M = _.id,
            S = (c.get(M) ?? 0) + 1;
          c.set(M, S);
          const b = Math.max(
            0.03,
            (_.animDur > 0 ? _.animDur : 0.5) * Se[_.heroId].basicAttack.windup - 0.05,
          );
          t.after(b, () => {
            if (!t.anchor(M) || !t.a.unit || !t.a.unit.alive || t.a.unit.anim !== "attack") return;
            const w = t.a.unit.facing;
            bD(
              t,
              t.a.x + Math.cos(w) * 0.3,
              t.a.y + t.a.height * 0.5,
              t.a.z + Math.sin(w) * 0.3,
              w,
              k.glow,
              k.deep,
              _.stats.attackRange * 0.72 + 0.3,
              S,
            );
          });
          break;
        }
        case "death": {
          if (
            t.focusDist(y.pos.x, y.pos.y) > Jr ||
            (!o.fullVision && y.team !== o.playerTeam && !t.anchors.pointVisible(y.pos.x, y.pos.y))
          )
            return;
          y.kind === "hero"
            ? yD(t, y.pos.x, y.pos.y, y.team, y.unitId === o.playerId || y.killerId === o.playerId)
            : y.kind === "minion" && vD(t, y.pos.x, y.pos.y, y.team);
          break;
        }
        case "monsterSpawn":
          if (v.time < 1 || t.focusDist(y.pos.x, y.pos.y) > Jr || !t.anchors.pointVisible(y.pos.x, y.pos.y)) return;
          zP(t, y.pos.x, y.pos.y, y.monsterType);
          break;
        case "epicSlain":
          if (t.focusDist(y.pos.x, y.pos.y) > Jr + (rn[y.monsterType].epic ? 20 : 0)) return;
          FP(t, y.pos.x, y.pos.y, y.team, y.monsterType, v);
          break;
        case "damage":
          break;
      }
    },
    g = () => {
      let y = 0;
      return (
        n.layers.fx.traverse((v) => {
          const _ = v;
          _.isMesh && _.visible && (!_.parent || _.parent.visible) && y++;
        }),
        y
      );
    };
  return {
    name: "fx",
    kit: t,
    update(y) {
      (u(y.state),
        t.begin(y),
        e.update(y),
        s.update(y),
        i.update(y),
        r.update(y),
        a.update(y),
        h(y),
        t.flush(y));
    },
    handleEvents(y, v) {
      u(v);
      for (const _ of y) p(_, v);
    },
    setAim(y) {
      a.set(y);
    },
    setQuality(y) {
      t.setQuality(y);
    },
    setAnchors(y) {
      t.anchors = y;
    },
    setDeathGrade(y) {
      f = y;
    },
    playFx(y, v) {
      (u(v), x(y));
    },
    reset() {
      (e.reset(), s.reset(), i.reset(), r.reset(), a.reset(), c.clear(), t.clear());
    },
    getStats() {
      return (
        (l.particlesSpawned = t.particles.spawned),
        (l.particleCapacity = t.particles.capacity),
        (l.decals = t.decals.activeCount),
        (l.projectiles = e.count),
        (l.areas = s.count),
        (l.statuses = i.count),
        (l.drawCalls = g()),
        (l.particlesLive = t.particles.liveCount()),
        l
      );
    },
    dispose() {
      (d > 0 && (n.grade.desaturate = 0), e.reset(), s.reset(), i.reset(), a.reset(), t.dispose());
    },
  };
}

const jb = '"PingFang SC","HarmonyOS Sans SC","Microsoft YaHei",sans-serif',
  c3 = '"Trebuchet MS","Arial Black","Helvetica Neue",Arial,sans-serif';

function Eh(n, t, e) {
  const s = document.createElement("canvas");
  ((s.width = Math.max(1, Math.ceil(n * e))), (s.height = Math.max(1, Math.ceil(t * e))));
  const i = s.getContext("2d");
  if (!i) throw new Error("2D canvas 不可用");
  return (i.scale(e, e), [s, i]);
}

class fz {
  map = new Map();
  dpr;
  gen = 0;
  constructor(t) {
    this.dpr = t;
  }
  setDpr(t) {
    t !== this.dpr && ((this.dpr = t), this.map.clear(), this.gen++);
  }
  get dprKey() {
    return this.gen * 16777216;
  }
  get(t, e, s, i, a = 700, o = jb) {
    const r = `${t}|${e}|${s}|${i}|${a}|${o === jb ? 0 : 1}`;
    let l = this.map.get(r);
    if (l) return l;
    this.map.size > 400 && this.map.clear();
    const c = `${a} ${e}px ${o}`,
      [f, d] = Eh(4, 4, 1);
    d.font = c;
    const h = Math.ceil(d.measureText(t).width);
    f.width = 0;
    const u = Math.ceil(e * 0.22) + 2,
      m = h + u * 2,
      x = Math.ceil(e * 1.3) + u,
      [p, g] = Eh(m, x, this.dpr);
    return (
      (g.font = c),
      (g.textAlign = "center"),
      (g.textBaseline = "middle"),
      (g.lineJoin = "round"),
      (g.lineWidth = Math.max(2, e * 0.24)),
      (g.strokeStyle = i),
      g.strokeText(t, m / 2, x / 2 + 0.5),
      (g.fillStyle = s),
      g.fillText(t, m / 2, x / 2 + 0.5),
      (l = { canvas: p, w: m, h: x }),
      this.map.set(r, l),
      l
    );
  }
}

const t0 = "0123456789+-!×";

class dz {
  canvas;
  cell;
  height;
  size;
  advance = [];
  dpr;
  constructor(t, e) {
    this.dpr = e;
    this.size = t.size;
    const fontFam = t.font || c3,
      weight = t.weight || 800,
      s = `${t.italic ? "italic " : ""}${weight} ${t.size}px ${fontFam}`,
      pad = Math.ceil(t.size * 0.24) + 3,
      [a, o] = Eh(4, 4, 1);
    o.font = s;
    let r = 0;
    const sp = t.spacing ?? 0.92;
    for (const d of t0) {
      const h = o.measureText(d).width;
      (this.advance.push(h * sp), h > r && (r = h));
    }
    ((a.width = 0), (this.cell = Math.ceil(r) + pad * 2), (this.height = Math.ceil(t.size * 1.32) + pad));
    const [l, c] = Eh(this.cell * t0.length, this.height, e);
    ((c.font = s), (c.textAlign = "center"), (c.textBaseline = "middle"), (c.lineJoin = "round"));
    const f = c.createLinearGradient(0, this.height * 0.22, 0, this.height * 0.78);
    f.addColorStop(0, t.top);
    f.addColorStop(1, t.bottom);
    for (let d = 0; d < t0.length; d++) {
      const ch = t0[d],
        h = d * this.cell + this.cell / 2,
        u = this.height / 2 + 0.5;
      // 极简清晰底影 + 干净单层描边 + 轻渐变平涂
      c.lineWidth = Math.max(2.2, t.size * 0.2);
      c.strokeStyle = "rgba(8,10,16,0.72)";
      c.strokeText(ch, h, u + 1.2);
      c.lineWidth = Math.max(1.8, t.size * (t.strokeW ?? 0.16));
      c.strokeStyle = t.stroke;
      c.strokeText(ch, h, u);
      c.fillStyle = f;
      c.fillText(ch, h, u);
    }
    this.canvas = l;
  }
  measure(t) {
    let e = 0;
    for (let s = 0; s < t.length; s++) {
      const i = t0.indexOf(t[s]);
      i >= 0 && (e += this.advance[i]);
    }
    return e;
  }
  draw(t, e, s, i, a) {
    const o = this.measure(e) * a;
    let r = s - o / 2;
    const l = this.dpr,
      c = this.height * a,
      f = this.cell * a;
    for (let d = 0; d < e.length; d++) {
      const h = t0.indexOf(e[d]);
      if (h < 0) continue;
      const u = this.advance[h] * a;
      (t.drawImage(
        this.canvas,
        h * this.cell * l,
        0,
        this.cell * l,
        this.height * l,
        r + u / 2 - f / 2,
        i - c / 2,
        f,
        c,
      ),
        (r += u));
    }
  }
  // 老虎机/机械里程表式逐位向上滚动绘制（位置纹丝不动，只有进位数字平滑上滚）
  drawRolling(t, val, targetVal, suffix, cx, cy, scale) {
    const v = Math.max(0, val);
    const tgt = Math.max(v, targetVal);
    const lo = Math.floor(v);
    if (tgt - v < 0.02) {
      this.draw(t, String(Math.round(tgt)) + suffix, cx, cy, scale);
      return;
    }
    const maxInt = Math.max(lo, Math.ceil(tgt));
    const digits = String(maxInt).length;
    let tabAdv = this.advance[8] || this.advance[0];
    for (let k = 0; k < 10; k++) if (this.advance[k] > tabAdv) tabAdv = this.advance[k];
    const digAdv = tabAdv * scale;
    const sufW = suffix ? this.measure(suffix) * scale : 0;
    const totalW = digits * digAdv + sufW;
    const l = this.dpr,
      chH = this.height * scale,
      chW = this.cell * scale,
      slotH = this.size * scale * 1.12,
      baseAlpha = t.globalAlpha;

    let x = cx - totalW / 2;
    t.save();
    t.beginPath();
    t.rect(x - chW * 0.5, cy - slotH * 0.56, totalW + chW, slotH * 1.12);
    t.clip();

    for (let col = digits - 1; col >= 0; col--) {
      const place = 10 ** col;
      const curDig = Math.floor(v / place) % 10;
      const nextDig = (curDig + 1) % 10;
      const isLeadingZero = col > 0 && v < place;
      const willCarry = Math.floor(tgt / place) > Math.floor(v / place);

      let roll = 0;
      if (willCarry) {
        if (place === 1) {
          roll = v - Math.floor(v);
        } else {
          const rem = (v % place) / place;
          const gate = place === 10 ? 0.72 : 0.9;
          if (rem > gate) roll = (rem - gate) / (1 - gate);
        }
      }

      const adv = digAdv;

      if (roll <= 0.005) {
        if (!isLeadingZero) {
          const idx = t0.indexOf(String(curDig));
          t.globalAlpha = baseAlpha;
          t.drawImage(
            this.canvas,
            idx * this.cell * l,
            0,
            this.cell * l,
            this.height * l,
            x + adv / 2 - chW / 2,
            cy - chH / 2,
            chW,
            chH,
          );
        }
      } else {
        if (!isLeadingZero) {
          const idx0 = t0.indexOf(String(curDig));
          t.globalAlpha = baseAlpha * (1 - roll * 0.65);
          t.drawImage(
            this.canvas,
            idx0 * this.cell * l,
            0,
            this.cell * l,
            this.height * l,
            x + adv / 2 - chW / 2,
            cy - roll * slotH - chH / 2,
            chW,
            chH,
          );
        }
        const idx1 = t0.indexOf(String(nextDig));
        t.globalAlpha = baseAlpha * (0.35 + roll * 0.65);
        t.drawImage(
          this.canvas,
          idx1 * this.cell * l,
          0,
          this.cell * l,
          this.height * l,
          x + adv / 2 - chW / 2,
          cy + (1 - roll) * slotH - chH / 2,
          chW,
          chH,
        );
      }
      x += adv;
    }

    if (suffix) {
      t.globalAlpha = baseAlpha;
      for (let d = 0; d < suffix.length; d++) {
        const h = t0.indexOf(suffix[d]);
        if (h < 0) continue;
        const u = this.advance[h] * scale;
        t.drawImage(
          this.canvas,
          h * this.cell * l,
          0,
          this.cell * l,
          this.height * l,
          x + u / 2 - chW / 2,
          cy - chH / 2,
          chW,
          chH,
        );
        x += u;
      }
    }
    t.restore();
  }
}

const qb = 16;

function Xb(n, t, e, s, i, a, o = -Math.PI / 2) {
  n.beginPath();
  for (let r = 0; r < s * 2; r++) {
    const l = o + (r * Math.PI) / s,
      c = r % 2 === 0 ? i : a;
    r === 0
      ? n.moveTo(t + Math.cos(l) * c, e + Math.sin(l) * c)
      : n.lineTo(t + Math.cos(l) * c, e + Math.sin(l) * c);
  }
  n.closePath();
}

const hz = {
  stun(n) {
    ((n.fillStyle = "#ffd84a"),
      (n.strokeStyle = "#5a3a00"),
      (n.lineWidth = 1.2),
      Xb(n, 8, 8.4, 5, 7, 3.1),
      n.fill(),
      n.stroke());
  },
  airborne(n) {
    ((n.fillStyle = "#dff3ff"),
      (n.strokeStyle = "#1c3a66"),
      (n.lineWidth = 1.2),
      n.beginPath(),
      n.moveTo(8, 1.5),
      n.lineTo(14, 8),
      n.lineTo(10.4, 8),
      n.lineTo(10.4, 14.5),
      n.lineTo(5.6, 14.5),
      n.lineTo(5.6, 8),
      n.lineTo(2, 8),
      n.closePath(),
      n.fill(),
      n.stroke());
  },
  root(n) {
    ((n.strokeStyle = "#4a3410"), (n.lineWidth = 1.1));
    for (const [t, e, s] of [
      [4, 8, "#c89a4a"],
      [8, 12, "#ffcf70"],
      [12, 7, "#c89a4a"],
    ])
      ((n.fillStyle = s),
        n.beginPath(),
        n.moveTo(t - 2.6, 14.5),
        n.lineTo(t, 14.5 - e),
        n.lineTo(t + 2.6, 14.5),
        n.closePath(),
        n.fill(),
        n.stroke());
  },
  silence(n) {
    ((n.strokeStyle = "#d8b4ff"),
      (n.lineWidth = 2),
      n.beginPath(),
      n.arc(8, 8, 5.6, 0, Math.PI * 2),
      n.moveTo(4.2, 4.2),
      n.lineTo(11.8, 11.8),
      n.stroke());
  },
  slow(n) {
    ((n.strokeStyle = "#b4b8ff"),
      (n.lineWidth = 2.1),
      (n.lineCap = "round"),
      (n.lineJoin = "round"),
      n.beginPath());
    for (const t of [3.4, 8.2]) (n.moveTo(3.2, t), n.lineTo(8, t + 4.4), n.lineTo(12.8, t));
    n.stroke();
  },
  burn(n) {
    ((n.fillStyle = "#ff7a2a"),
      (n.strokeStyle = "#6a1a00"),
      (n.lineWidth = 1.1),
      n.beginPath(),
      n.moveTo(8, 1.5),
      n.quadraticCurveTo(14.5, 8, 11.5, 13),
      n.quadraticCurveTo(8, 16, 4.5, 13),
      n.quadraticCurveTo(1.8, 8.5, 6, 5.5),
      n.quadraticCurveTo(6.5, 8, 8, 8),
      n.quadraticCurveTo(9.5, 5, 8, 1.5),
      n.fill(),
      n.stroke(),
      (n.fillStyle = "#ffd86a"),
      n.beginPath(),
      n.ellipse(8, 11.5, 2.2, 2.8, 0, 0, Math.PI * 2),
      n.fill());
  },
  mark(n) {
    ((n.lineCap = "round"),
      (n.strokeStyle = "#4a3200"),
      (n.lineWidth = 4.6),
      n.beginPath(),
      n.arc(0.5, 8, 9, -0.82, 0.82),
      n.stroke(),
      (n.strokeStyle = "#ffd98a"),
      (n.lineWidth = 2.6),
      n.beginPath(),
      n.arc(0.5, 8, 9, -0.82, 0.82),
      n.stroke(),
      (n.strokeStyle = "#fff6da"),
      (n.lineWidth = 1),
      n.beginPath(),
      n.arc(0.5, 8, 9.3, -0.5, 0.5),
      n.stroke());
  },
  focus(n) {
    ((n.strokeStyle = "#ff4a38"),
      (n.lineWidth = 1.8),
      n.beginPath(),
      n.arc(8, 8, 5, 0, Math.PI * 2),
      n.moveTo(8, 0.8),
      n.lineTo(8, 4.6),
      n.moveTo(8, 11.4),
      n.lineTo(8, 15.2),
      n.moveTo(0.8, 8),
      n.lineTo(4.6, 8),
      n.moveTo(11.4, 8),
      n.lineTo(15.2, 8),
      n.stroke(),
      (n.fillStyle = "#ff4a38"),
      n.beginPath(),
      n.arc(8, 8, 1.5, 0, Math.PI * 2),
      n.fill());
  },
  gale(n) {
    ((n.lineCap = "round"), (n.lineJoin = "round"));
    const t = () => {
      (n.beginPath(),
        n.moveTo(2.6, 13.4),
        n.lineTo(11.2, 4.8),
        n.stroke(),
        n.beginPath(),
        n.moveTo(14.2, 1.8),
        n.lineTo(13.2, 7.2),
        n.lineTo(8.8, 2.8),
        n.closePath(),
        n.fill(),
        n.stroke(),
        n.beginPath(),
        n.moveTo(2.6, 13.4),
        n.lineTo(2.4, 10),
        n.moveTo(2.6, 13.4),
        n.lineTo(6, 13.6),
        n.moveTo(4.6, 11.4),
        n.lineTo(4.4, 8.2),
        n.moveTo(4.6, 11.4),
        n.lineTo(7.8, 11.6),
        n.stroke());
    };
    ((n.strokeStyle = "#0f4a3a"),
      (n.fillStyle = "#0f4a3a"),
      (n.lineWidth = 3.2),
      t(),
      (n.strokeStyle = "#f4fff8"),
      (n.fillStyle = "#9dffd8"),
      (n.lineWidth = 1.4),
      t());
  },
  ghost(n) {
    ((n.fillStyle = "rgba(190,150,255,0.9)"),
      (n.strokeStyle = "#2a1460"),
      (n.lineWidth = 1.1),
      n.beginPath(),
      n.arc(8, 7, 5.2, Math.PI, 0),
      n.lineTo(13.2, 14),
      n.lineTo(10.6, 12),
      n.lineTo(8, 14),
      n.lineTo(5.4, 12),
      n.lineTo(2.8, 14),
      n.closePath(),
      n.fill(),
      n.stroke());
  },
  lock(n) {
    ((n.strokeStyle = "#e8e2cc"),
      (n.fillStyle = "#e8e2cc"),
      (n.lineWidth = 1.8),
      n.beginPath(),
      n.arc(8, 6.2, 3.2, Math.PI, 0),
      n.stroke(),
      n.fillRect(3.6, 6.6, 8.8, 7.4));
  },
  coin(n) {
    ((n.fillStyle = "#ffd84a"),
      (n.strokeStyle = "#7a4a00"),
      (n.lineWidth = 1.3),
      n.beginPath(),
      n.arc(8, 8, 6.2, 0, Math.PI * 2),
      n.fill(),
      n.stroke(),
      (n.fillStyle = "#fff4b8"),
      Xb(n, 8, 8, 4, 3.8, 1.5),
      n.fill());
  },
};

class uz {
  map = new Map();
  dpr;
  constructor(t) {
    this.dpr = t;
  }
  setDpr(t) {
    t !== this.dpr && ((this.dpr = t), this.map.clear());
  }
  draw(t, e, s, i, a) {
    let o = this.map.get(e);
    if (!o) {
      const r = this.dpr * 2,
        [l, c] = Eh(qb, qb, r);
      (hz[e](c), (o = l), this.map.set(e, o));
    }
    t.drawImage(o, s - a / 2, i - a / 2, a, a);
  }
}

const lr = {
    self: { fill: "#5ce848", top: "#9cff78", bot: "#2aa824", trim: "#d8ff78", trimDark: "#245420", name: "#c4ff9a" },
    ally: { fill: "#3ca4ff", top: "#82ccff", bot: "#1b66c9", trim: "#8ad4ff", trimDark: "#1a3c6b", name: "#a8d6ff" },
    enemy: { fill: "#f2483b", top: "#ff7e6e", bot: "#b51f1c", trim: "#ff9a8a", trimDark: "#5e1515", name: "#ff9c8c" },
    neutral: { fill: "#f2a830", top: "#ffd470", bot: "#b86b12", trim: "#ffe08a", trimDark: "#5c360c", name: "#ffe2a0" },
  },
  s2 = "rgba(8,12,24,0.92)",
  Yb = "#ffe4a8",
  pz = "#eef6ff",
  mz = "#45aaff",
  Kb = "rgba(6,10,20,0.78)",
  gz = "#8a91a0",
  Zb = ["stun", "airborne", "root", "silence"];

function xz(n) {
  const t = n.indexOf(" · ");
  return t > 0 ? n.slice(0, t) : n;
}

// ── 血条几何与装饰绘制工具 ──
function hbChamferPath(ctx, x, y, w, h, tl, tr, br, bl) {
  const maxC = Math.min(w * 0.45, h * 0.48);
  const cTL = Math.min(tl, maxC),
    cTR = Math.min(tr, maxC),
    cBR = Math.min(br, maxC),
    cBL = Math.min(bl, maxC);
  ctx.beginPath();
  ctx.moveTo(x + cTL, y);
  ctx.lineTo(x + w - cTR, y);
  ctx.lineTo(x + w, y + cTR);
  ctx.lineTo(x + w, y + h - cBR);
  ctx.lineTo(x + w - cBR, y + h);
  ctx.lineTo(x + cBL, y + h);
  ctx.lineTo(x, y + h - cBL);
  ctx.lineTo(x, y + cTL);
  ctx.closePath();
}

function hbSlantPath(ctx, x, y, w, h, slant) {
  ctx.beginPath();
  ctx.moveTo(x + slant, y);
  ctx.lineTo(x + w + slant, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
}

function hbDiamondBarPath(ctx, x, y, w, h, tip) {
  const p = Math.min(tip, w * 0.28);
  const my = y + h * 0.5;
  ctx.beginPath();
  ctx.moveTo(x + p, y);
  ctx.lineTo(x + w - p, y);
  ctx.lineTo(x + w, my);
  ctx.lineTo(x + w - p, y + h);
  ctx.lineTo(x + p, y + h);
  ctx.lineTo(x, my);
  ctx.closePath();
}

function hbHexCrestPath(ctx, cx, cy, rx, ry) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - ry);
  ctx.lineTo(cx + rx, cy - ry * 0.46);
  ctx.lineTo(cx + rx * 0.92, cy + ry * 0.48);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx - rx * 0.92, cy + ry * 0.48);
  ctx.lineTo(cx - rx, cy - ry * 0.46);
  ctx.closePath();
}

// 复活就绪判定：支持纸扎弟替身、暴走骷髅头分身、复活甲/除颤仪（及未来所有带 revive 被动的装备）或通用 reviveReady 标记
function hbHasReviveReady(unit, state, skelHeadOwners) {
  if (!unit || !unit.alive) return !1;
  if (unit.reviveReady) return !0;
  // 1. 纸扎弟：替身纸人存在 / 替身复活就绪
  if (unit.buffs && unit.buffs.length > 0) {
    for (let i = 0; i < unit.buffs.length; i++) {
      const bid = unit.buffs[i].id;
      if (bid === "paperboy_effigy_ready" || bid === "guardian_angel_ready") return !0;
    }
  }
  // 2. 暴走骷髅：场上有存活的友方头分身，致命时可异地借头还魂
  if (unit.heroId === "skeleton" && skelHeadOwners && skelHeadOwners.has(unit.id)) return !0;
  // 3. 复活甲 / 除颤仪等带 revive 被动的装备，且 item_revive 冷却完毕
  if (unit.items && unit.items.length > 0) {
    let hasReviveItem = !1;
    for (let i = 0; i < unit.items.length; i++) {
      const iid = unit.items[i];
      if (!iid) continue;
      if (iid === "defibrillator" || iid === "guardian_angel" || iid === "revive_armor") {
        hasReviveItem = !0;
        break;
      }
      const def = itemDefs[iid];
      if (def && def.passive && def.passive.id === "revive") {
        hasReviveItem = !0;
        break;
      }
    }
    if (hasReviveItem) {
      const cdUntil = unit.h && unit.h.cooldowns ? (unit.h.cooldowns.get("item_revive") ?? -1 / 0) : -1 / 0;
      const nowT = state ? state.time : 0;
      if (nowT >= cdUntil) return !0;
    }
  }
  return !1;
}

// 绘制复活就绪天使形态等级徽章（纯白羽翼，无头顶光圈）
function hbDrawAngelCrest(ctx, cx, cy, r, now, scale, isSelf, isAlly) {
  const flap = Math.sin(now * 3.6) * 0.08;
  const pulse = 0.86 + 0.14 * Math.sin(now * 4.6);

  ctx.save();
  // 柔和圣白背晕
  const auraR = r * 2.05;
  const aura = ctx.createRadialGradient(cx, cy, r * 0.32, cx, cy, auraR);
  aura.addColorStop(0, `rgba(255,255,255,${0.46 * pulse})`);
  aura.addColorStop(0.55, `rgba(216,236,255,${0.18 * pulse})`);
  aura.addColorStop(1, "rgba(216,236,255,0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
  ctx.fill();

  // 左右对称纯白三层天使羽翼
  for (let side = -1; side <= 1; side += 2) {
    ctx.save();
    ctx.translate(cx + side * r * 0.54, cy + r * 0.06);
    ctx.scale(side, 1);
    ctx.rotate(-0.12 + flap);

    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(0, -r * 0.15);
    ctx.quadraticCurveTo(r * 0.86, -r * 1.18, r * 1.84, -r * 0.86);
    ctx.quadraticCurveTo(r * 1.48, -r * 0.25, r * 0.92, -r * 0.05);
    ctx.quadraticCurveTo(r * 1.38, -r * 0.02, r * 1.56, r * 0.22);
    ctx.quadraticCurveTo(r * 1.12, r * 0.44, r * 0.64, r * 0.36);
    ctx.quadraticCurveTo(r * 0.96, r * 0.56, r * 1.06, r * 0.76);
    ctx.quadraticCurveTo(r * 0.45, r * 0.82, -r * 0.08, r * 0.42);
    ctx.closePath();

    const wg = ctx.createLinearGradient(0, -r * 0.9, r * 1.7, r * 0.65);
    wg.addColorStop(0, "#ffffff");
    wg.addColorStop(0.58, "#f0f6ff");
    wg.addColorStop(1, "#cad8ec");
    ctx.fillStyle = wg;
    ctx.lineWidth = Math.max(1.2, 1.45 * scale);
    ctx.strokeStyle = "rgba(18,28,48,0.92)";
    ctx.stroke();
    ctx.fill();

    // 羽脉纯白高光
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.lineWidth = Math.max(0.85, 1.0 * scale);
    ctx.beginPath();
    ctx.moveTo(r * 0.12, -r * 0.05);
    ctx.quadraticCurveTo(r * 0.78, -r * 0.68, r * 1.52, -r * 0.66);
    ctx.moveTo(r * 0.18, r * 0.16);
    ctx.quadraticCurveTo(r * 0.75, r * 0.06, r * 1.24, r * 0.18);
    ctx.stroke();
    ctx.restore();
  }

  // 圣白银边六边形盾徽主体（不使用金色，金色留给无敌状态）
  hbHexCrestPath(ctx, cx, cy, r * 1.04, r * 1.14);
  const coreG = ctx.createLinearGradient(cx, cy - r * 1.1, cx, cy + r * 1.1);
  if (isSelf) {
    coreG.addColorStop(0, "#1f3c2c");
    coreG.addColorStop(1, "#0d1a14");
  } else if (isAlly) {
    coreG.addColorStop(0, "#1a3154");
    coreG.addColorStop(1, "#0b162a");
  } else {
    coreG.addColorStop(0, "#421b22");
    coreG.addColorStop(1, "#1b0b10");
  }
  ctx.fillStyle = coreG;
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, 1.9 * scale);
  ctx.strokeStyle = "#f2f7ff";
  ctx.stroke();

  // 内层细银白高光
  hbHexCrestPath(ctx, cx, cy, r * 0.82, r * 0.9);
  ctx.lineWidth = Math.max(0.8, 0.9 * scale);
  ctx.strokeStyle = "rgba(255,255,255,0.65)";
  ctx.stroke();
  ctx.restore();
}

// 绘制等级槽上方的赏金金币山（按赏金档位越堆越高），返回堆叠高度供 MVP 标识顺延排版
function hbDrawBountyCoins(ctx, cx, baseY, bounty, now, scale) {
  if (!(bounty >= 150)) return 0;
  // 档位：150-250 => 3 枚（2+1），300-450 => 6 枚（3+2+1），500+ => 10 枚（4+3+2+1）
  const rows = bounty >= 500 ? [4, 3, 2, 1] : bounty >= 300 ? [3, 2, 1] : [2, 1];
  const rx = 3.2 * scale;
  const ry = 1.65 * scale;
  const thick = 1.45 * scale;
  const stepX = rx * 1.56;
  const stepY = ry * 1.62;

  ctx.save();
  // 底部暖金柔和辉光
  const glowR = (rows[0] * rx + 3 * scale);
  const gl = ctx.createRadialGradient(cx, baseY - stepY * 0.6, rx * 0.4, cx, baseY - stepY * 0.6, glowR);
  gl.addColorStop(0, "rgba(255,214,64,0.42)");
  gl.addColorStop(1, "rgba(255,214,64,0)");
  ctx.fillStyle = gl;
  ctx.beginPath();
  ctx.arc(cx, baseY - stepY * 0.6, glowR, 0, Math.PI * 2);
  ctx.fill();

  for (let rIdx = 0; rIdx < rows.length; rIdx++) {
    const count = rows[rIdx];
    const y = baseY - rIdx * stepY;
    for (let cIdx = 0; cIdx < count; cIdx++) {
      const x = cx + (cIdx - (count - 1) * 0.5) * stepX;
      // 币侧厚边
      ctx.beginPath();
      ctx.ellipse(x, y + thick, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#8f4e04";
      ctx.fill();
      ctx.lineWidth = Math.max(0.85, 0.95 * scale);
      ctx.strokeStyle = "rgba(28,14,2,0.92)";
      ctx.stroke();

      // 币面亮金椭圆
      const cg = ctx.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
      cg.addColorStop(0, "#fff8b8");
      cg.addColorStop(0.45, "#ffd842");
      cg.addColorStop(1, "#e29208");
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.lineWidth = Math.max(0.7, 0.85 * scale);
      ctx.strokeStyle = "#7a3e00";
      ctx.stroke();

      // 顶面高光弧
      ctx.beginPath();
      ctx.ellipse(x - rx * 0.16, y - ry * 0.18, rx * 0.52, ry * 0.42, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,235,0.72)";
      ctx.fill();
    }
  }

  const topY = baseY - (rows.length - 1) * stepY - ry;
  // 高额赏金（>= 500）顶部加一颗动态星芒闪烁
  if (bounty >= 500) {
    const sp = 0.65 + 0.35 * Math.sin(now * 6.5);
    const sr = (3.4 + 0.9 * sp) * scale;
    const sy = topY - 1.5 * scale;
    ctx.save();
    ctx.translate(cx, sy);
    ctx.rotate(now * 0.9);
    ctx.fillStyle = `rgba(255,252,215,${0.75 + 0.25 * sp})`;
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      const rad = k % 2 === 0 ? sr : sr * 0.28;
      k === 0 ? ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad) : ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
  return (rows.length - 1) * stepY + ry * 2.2 + thick;
}

// 绘制 8 分钟起周期性全局三冠王标识（经济最高：皇冠 / 承伤最多：护盾 / 击杀最多：利剑）
function hbDrawMvpBadgeIcon(ctx, type, cx, cy, s, now) {
  const pulse = 0.92 + 0.08 * Math.sin(now * 4.5);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  if (type === "crown") {
    // 皇冠：三尖金冠 + 红宝石核心
    const w = 6.8 * s;
    const h = 5.4 * s;
    ctx.beginPath();
    ctx.moveTo(-w, h * 0.55);
    ctx.lineTo(-w * 1.12, -h * 0.52);
    ctx.lineTo(-w * 0.42, h * 0.02);
    ctx.lineTo(0, -h * 0.95);
    ctx.lineTo(w * 0.42, h * 0.02);
    ctx.lineTo(w * 1.12, -h * 0.52);
    ctx.lineTo(w, h * 0.55);
    ctx.closePath();

    const g = ctx.createLinearGradient(0, -h, 0, h * 0.6);
    g.addColorStop(0, "#fff8b8");
    g.addColorStop(0.5, "#ffd43b");
    g.addColorStop(1, "#d98406");
    ctx.lineWidth = Math.max(1.4, 1.8 * s);
    ctx.strokeStyle = "rgba(36,18,2,0.95)";
    ctx.stroke();
    ctx.fillStyle = g;
    ctx.fill();

    // 冠底金带与红宝石
    ctx.fillStyle = "#b85c04";
    ctx.fillRect(-w * 0.88, h * 0.28, w * 1.76, h * 0.24);
    ctx.fillStyle = "#ff334b";
    ctx.beginPath();
    ctx.arc(0, h * 0.14, 1.45 * s * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-w * 1.12, -h * 0.56, 1.0 * s, 0, Math.PI * 2);
    ctx.arc(0, -h * 1.0, 1.15 * s, 0, Math.PI * 2);
    ctx.arc(w * 1.12, -h * 0.56, 1.0 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === "shield") {
    // 护盾：重装鸢盾 + 冰蓝钢甲高光
    const w = 5.4 * s;
    const h = 6.4 * s;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.92);
    ctx.lineTo(w, -h * 0.5);
    ctx.quadraticCurveTo(w * 0.95, h * 0.36, 0, h * 0.95);
    ctx.quadraticCurveTo(-w * 0.95, h * 0.36, -w, -h * 0.5);
    ctx.closePath();

    const g = ctx.createLinearGradient(-w, -h, w, h);
    g.addColorStop(0, "#d8f6ff");
    g.addColorStop(0.45, "#46b8ff");
    g.addColorStop(1, "#1657b8");
    ctx.lineWidth = Math.max(1.5, 1.9 * s);
    ctx.strokeStyle = "rgba(8,18,38,0.95)";
    ctx.stroke();
    ctx.fillStyle = g;
    ctx.fill();

    // 盾面亮银外圈与竖向高光
    ctx.lineWidth = Math.max(0.9, 1.05 * s);
    ctx.strokeStyle = "#e8f8ff";
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.78);
    ctx.lineTo(w * 0.72, -h * 0.42);
    ctx.quadraticCurveTo(w * 0.65, h * 0.22, 0, h * 0.72);
    ctx.closePath();
    ctx.fill();
  } else if (type === "sword") {
    // 利剑：斜锋战刃 + 猩红血槽 + 黄金护手
    ctx.rotate(-0.42);
    const len = 7.4 * s;
    const bw = 2.05 * s;
    // 剑刃外框
    ctx.beginPath();
    ctx.moveTo(0, -len);
    ctx.lineTo(bw, -len * 0.55);
    ctx.lineTo(bw * 0.78, len * 0.28);
    ctx.lineTo(-bw * 0.78, len * 0.28);
    ctx.lineTo(-bw, -len * 0.55);
    ctx.closePath();

    const bg = ctx.createLinearGradient(-bw, -len, bw, len * 0.3);
    bg.addColorStop(0, "#ffffff");
    bg.addColorStop(0.55, "#dbe9ff");
    bg.addColorStop(1, "#ff6b57");
    ctx.lineWidth = Math.max(1.3, 1.65 * s);
    ctx.strokeStyle = "rgba(26,8,10,0.95)";
    ctx.stroke();
    ctx.fillStyle = bg;
    ctx.fill();

    // 剑脊绯红血线
    ctx.strokeStyle = "#ff3b30";
    ctx.lineWidth = Math.max(0.85, 1.0 * s);
    ctx.beginPath();
    ctx.moveTo(0, -len * 0.74);
    ctx.lineTo(0, len * 0.22);
    ctx.stroke();

    // 黄金剑格与剑柄
    ctx.fillStyle = "#ffd64a";
    ctx.strokeStyle = "rgba(38,18,2,0.95)";
    ctx.lineWidth = Math.max(1.0, 1.2 * s);
    ctx.beginPath();
    ctx.rect(-bw * 2.1, len * 0.22, bw * 4.2, 1.9 * s);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#8a2220";
    ctx.fillRect(-bw * 0.52, len * 0.42, bw * 1.04, len * 0.36);
    ctx.fillStyle = "#ffe066";
    ctx.beginPath();
    ctx.arc(0, len * 0.84, 1.45 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function hbDrawMvpBadges(ctx, cx, baseY, badges, now, scale) {
  if (!badges || badges.length === 0) return 0;
  const n = badges.length;
  const gap = 12.8 * scale;
  const s = 0.94 * scale;
  for (let i = 0; i < n; i++) {
    const bx = cx + (i - (n - 1) * 0.5) * gap;
    hbDrawMvpBadgeIcon(ctx, badges[i], bx, baseY, s, now);
  }
  return 12.5 * scale;
}

// 绘制常规六边形盾徽等级槽
function hbDrawHexCrest(ctx, cx, cy, r, isSelf, isAlly, scale) {
  ctx.save();
  // 外阴影底
  hbHexCrestPath(ctx, cx, cy + 0.8 * scale, r * 1.12, r * 1.2);
  ctx.fillStyle = "rgba(4,8,16,0.92)";
  ctx.fill();

  // 主体深金属盾面
  hbHexCrestPath(ctx, cx, cy, r * 1.0, r * 1.08);
  const bg = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  if (isSelf) {
    bg.addColorStop(0, "#1c3324");
    bg.addColorStop(1, "#0b1612");
  } else if (isAlly) {
    bg.addColorStop(0, "#182c48");
    bg.addColorStop(1, "#0a1324");
  } else {
    bg.addColorStop(0, "#3b171b");
    bg.addColorStop(1, "#18090c");
  }
  ctx.fillStyle = bg;
  ctx.fill();

  // 金属切面边框
  ctx.lineWidth = Math.max(1.3, 1.65 * scale);
  ctx.strokeStyle = isSelf ? "#d2ff70" : isAlly ? "#7cc8ff" : "#ff8d7a";
  ctx.stroke();

  // 顶部高光切线
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.72, cy - r * 0.38);
  ctx.lineTo(cx, cy - r * 0.86);
  ctx.lineTo(cx + r * 0.72, cy - r * 0.38);
  ctx.lineWidth = Math.max(0.8, 1.0 * scale);
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.stroke();
  ctx.restore();
}

class yz {
  avoid = null;
  defaults = [
    { left: 0, top: 0, right: 0, bottom: 0 },
    { left: 0, top: 0, right: 0, bottom: 0 },
  ];
  states = new Map();
  stamp = 0;
  text;
  icons;
  a = { x: 0, y: 0, z: 0, height: 2, radius: 0.6, visible: !1, opacity: 1, unit: null };
  p = { x: 0, y: 0 };
  foot = { x: 0, y: 0 };
  order = [];
  heroSlots = [];
  slotPool = [];
  heroTops = new Map();
  _skelHeadOwners = new Set();
  constructor(t, e) {
    ((this.text = t), (this.icons = e));
  }
  stateOf(t) {
    let e = this.states.get(t.id);
    return (
      e ||
        ((e = {
          trail: t.hp,
          hold: 0,
          lastHp: t.hp,
          flash: 0,
          seen: 0,
          name: null,
          nameKey: -1,
          lv: null,
          lvKey: -1,
        }),
        this.states.set(t.id, e)),
      e
    );
  }
  advance(t, e, s) {
    (t.hp < e.lastHp - 0.5 ? ((e.hold = 0.32), (e.flash = 0.14)) : t.hp > e.trail && (e.trail = t.hp),
      (e.lastHp = t.hp),
      e.flash > 0 && (e.flash -= s),
      e.trail > t.hp &&
        (e.hold > 0
          ? (e.hold -= s)
          : (e.trail = Math.max(t.hp, e.trail - t.stats.maxHp * 0.9 * s - (e.trail - t.hp) * 4 * s))));
  }
  draw(t, e, s, i, a, o, r) {
    const l = ++this.stamp,
      c = e.dt,
      f = e.state,
      d = this.order;
    d.length = 0;
    this._skelHeadOwners.clear();
    for (const p of f.units) {
      if (p.kind === "minion") {
        d.push(p);
        if (p.alive && p.summon && p.summon.skelPart === "head" && !p.summon.pickedUp && p.summon.ownerId != null) {
          this._skelHeadOwners.add(p.summon.ownerId);
        }
      }
    }
    for (const p of f.units) p.kind === "monster" && d.push(p);
    for (const p of f.units) (p.kind === "tower" || p.kind === "core") && d.push(p);
    for (const p of f.units) p.kind === "hero" && p.id !== f.playerId && d.push(p);
    for (const p of f.units) p.id === f.playerId && d.push(p);
    const h = this.a,
      u = this.p,
      m = this.heroSlots;
    m.length = 0;
    this.heroTops.clear();
    let x = this.avoid;
    if (!x) {
      x = this.defaults;
      const p = x[0],
        g = x[1];
      ((p.left = a / 2 - 190 * r),
        (p.right = a / 2 + 190 * r),
        (p.bottom = 52 * r),
        (g.left = a / 2 - 170 * r),
        (g.right = a / 2 + 170 * r),
        (g.top = 58 * r),
        (g.bottom = 98 * r));
    }
    this._vp = !1;
    this._vt = e.playerTeam;
    for (let _i = 0; _i < f.heroes.length; _i++) {
      const _h = f.heroes[_i];
      if (_h.id === f.playerId) {
        this._vp = _h.heroId === "paperboy";
        break;
      }
    }
    for (const p of d) {
      if (!p.alive) continue;
      const g = this.stateOf(p);
      g.seen = l;
      this.advance(p, g, c);
      if (!s.get(p.id, h) || !h.visible) continue;
      const S = h.opacity >= 0.4 ? 1 : h.opacity / 0.4;
      if (S <= 0.02) continue;
      const isTdHero = p.kind === "hero" && p.heroId === "thunderdragon" && p.tdSegs && p.tdSegs.length === 4;
      if (isTdHero) {
        // 电光独龙胸/腹/尾三节各自独立投影并绘制独立血条（从尾到胸绘制，避免近景遮挡）
        const tdA = e.alpha ?? 1,
          isAlly = p.team === e.playerTeam,
          segHFrac = [1, 0.78, 0.72, 0.62];
        for (let si = 3; si >= 1; si--) {
          const sg = p.tdSegs[si];
          const sb = (sg.prevBurrow ?? sg.burrow ?? 0) + ((sg.burrow || 0) - (sg.prevBurrow ?? sg.burrow ?? 0)) * tdA;
          if (!isAlly && sb >= 0.85) continue;
          const sx = (sg.prevX ?? sg.x) + (sg.x - (sg.prevX ?? sg.x)) * tdA,
            sz = (sg.prevY ?? sg.y) + (sg.y - (sg.prevY ?? sg.y)) * tdA,
            segY = h.y + h.height * segHFrac[si] + 0.16 - sb * 1.1;
          if (!i(sx, segY, sz, this.foot)) continue;
          if (this.foot.x < -70 || this.foot.x > a + 70 || this.foot.y < -30 || this.foot.y > o + 60) continue;
          const bFade = sb > 0.1 ? (isAlly ? 1 - sb * 0.45 : Math.max(0, 1 - sb / 0.85)) : 1;
          if (S * bFade <= 0.03) continue;
          t.globalAlpha = S * bFade;
          this.tdSegBar(t, p, g, Math.round(this.foot.x), Math.max(16 * r, this.foot.y), r, e, si, sb);
        }
      }
      const headBurrow = isTdHero
        ? (p.tdSegs[0].prevBurrow ?? p.tdSegs[0].burrow ?? 0) +
          ((p.tdSegs[0].burrow || 0) - (p.tdSegs[0].prevBurrow ?? p.tdSegs[0].burrow ?? 0)) * (e.alpha ?? 1)
        : 0;
      if (
        !i(h.x, h.y + h.height + 0.22 - headBurrow * 0.95, h.z, u) ||
        u.x < -70 ||
        u.x > a + 70 ||
        u.y > o + 60
      )
        continue;
      const y = p.kind === "tower" || p.kind === "core",
        v = p.kind === "monster" && rn[p.monsterType].epic,
        _ = y || v;
      if (u.y < -30 && (!_ || !i(h.x, h.y + (y ? 2.4 : 1.2), h.z, this.foot) || this.foot.y < 30 * r))
        continue;
      const k = Math.round(u.x);
      let M = Math.max((y ? 22 : 16) * r, u.y);
      if (_ && u.y < 150 * r) {
        const b = (p.kind === "core" ? 68 : v ? 56 : 58) * r,
          w = (v ? 36 : 16) * r;
        for (let T = 0; T < 3; T++) {
          let E = !1;
          for (const A of x)
            k + b <= A.left ||
              k - b >= A.right ||
              M - w >= A.bottom ||
              M <= A.top ||
              ((M = A.bottom + w + 4 * r), (E = !0));
          if (!E) break;
        }
      }
      if (!(S <= 0.02)) {
        const headFade =
          isTdHero && headBurrow > 0.1
            ? p.team === e.playerTeam
              ? 1 - headBurrow * 0.35
              : Math.max(0.28, 1 - headBurrow * 0.68)
            : 1;
        switch (((t.globalAlpha = S * headFade), p.kind)) {
          case "hero": {
            const b =
              this.slotPool[m.length] ??
              (this.slotPool[m.length] = { u: p, bs: g, x: 0, y: 0, fade: 1, self: !1 });
            ((b.u = p),
              (b.bs = g),
              (b.x = k),
              (b.y = M),
              (b.fade = S * headFade),
              (b.self = p.id === f.playerId),
              m.push(b));
            break;
          }
          case "minion":
            if (p.summon) {
              const sm = p.summon;
              if (sm.noHpBar) break;
              if (sm.heroHpBar || (p.isHeroClone && !sm.skelPart)) {
                const b =
                  this.slotPool[m.length] ??
                  (this.slotPool[m.length] = { u: p, bs: g, x: 0, y: 0, fade: 1, self: !1 });
                ((b.u = p),
                  (b.bs = g),
                  (b.x = k),
                  (b.y = M),
                  (b.fade = S * headFade),
                  (b.self = !1),
                  m.push(b));
                break;
              }
              if (sm.isWard) {
                // 侦查眼：斜切钻石格血条 + 倒计时条
                const ally = p.team === e.playerTeam,
                  bw = 44 * r,
                  bh = 5.8 * r,
                  slant = 2.6 * r,
                  gap = Math.max(1.5, Math.round(2.0 * r)),
                  pips = Math.max(1, Math.round(p.stats.maxHp || 3)),
                  pipW = (bw - gap * (pips - 1)) / pips,
                  curHp = Math.ceil(Math.max(0, p.hp)),
                  fx = Math.round(k - bw / 2 - slant * 0.5),
                  fy0 = Math.round(M - bh),
                  col = ally ? "#68f0a4" : lr.enemy.fill;
                hbSlantPath(t, fx - 1.5, fy0 - 1.5, bw + 3, bh + 3, slant);
                t.fillStyle = s2;
                t.fill();
                for (let pi = 0; pi < pips; pi++) {
                  const px0 = fx + pi * (pipW + gap);
                  hbSlantPath(t, px0, fy0, pipW, bh, slant);
                  t.fillStyle = "rgba(18,24,38,0.92)";
                  t.fill();
                  if (pi < curHp) {
                    t.fillStyle = col;
                    t.fill();
                    t.save();
                    t.clip();
                    t.fillStyle = "rgba(255,255,255,0.34)";
                    t.fillRect(px0, fy0, pipW + slant, bh * 0.42);
                    t.restore();
                  }
                }
                if (g.flash > 0) {
                  hbSlantPath(t, fx, fy0, bw, bh, slant);
                  t.fillStyle = `rgba(255,255,255,${Math.min(0.8, g.flash * 6)})`;
                  t.fill();
                }
                const frac = sm.maxLife > 0 ? Math.max(0, Math.min(1, (sm.expiresAt - f.time) / sm.maxLife)) : 0,
                  ebH = Math.max(2, Math.round(2.2 * r));
                hbSlantPath(t, fx - 1, Math.round(M) + 1.5, bw + 2, ebH + 1, slant * 0.5);
                t.fillStyle = "rgba(8,10,18,0.88)";
                t.fill();
                if (frac > 0.01) {
                  hbSlantPath(t, fx, Math.round(M) + 1.8, bw * frac, ebH, slant * 0.45);
                  t.fillStyle = "#ffe580";
                  t.fill();
                }
                break;
              }
              if (sm.skelPart) {
                const pt = sm.skelPart,
                  ally = p.team === e.playerTeam,
                  isHead = pt === "head",
                  isLeg = pt === "leg",
                  bw = (isHead ? 66 : 48) * r,
                  bh = (isHead ? 6.8 : 5.2) * r,
                  col = ally ? "#5ce848" : lr.enemy.fill,
                  prevA = t.globalAlpha;
                if (isLeg) t.globalAlpha = prevA * 0.72;
                this.minionBar(t, p, g, k, M, bw, bh, col, isHead, r, ally ? "#b8ff98" : "#ff9b8e");
                if (p.shield > 0.5) {
                  const shW = Math.min(bw, (bw * p.shield) / Math.max(1, p.stats.maxHp)),
                    slant = 3 * r,
                    sx = Math.round(k - bw / 2 - slant * 0.5),
                    sy = Math.round(M - bh);
                  hbSlantPath(t, sx, sy, shW, Math.max(1.8, bh * 0.36), slant * 0.45);
                  t.fillStyle = pz;
                  t.fill();
                }
                const frac = sm.maxLife > 0 ? Math.max(0, Math.min(1, (sm.expiresAt - f.time) / sm.maxLife)) : 0,
                  ebH = Math.max(2, Math.round(2.2 * r)),
                  slant = 2.6 * r,
                  fx = Math.round(k - bw / 2 - slant * 0.5);
                hbSlantPath(t, fx - 1, Math.round(M) + 1.5, bw + 2, ebH + 1, slant * 0.45);
                t.fillStyle = "rgba(8,10,18,0.86)";
                t.fill();
                if (frac > 0.01) {
                  hbSlantPath(t, fx, Math.round(M) + 1.8, bw * frac, ebH, slant * 0.4);
                  t.fillStyle = col;
                  t.fill();
                }
                const lblText = isHead ? "头分身" : pt === "body" ? "胸腔" : pt === "arm" ? "断臂" : "断腿",
                  lblCol = ally ? "#c4ff9a" : "#ffb8ad",
                  lbl = this.text.get(lblText, Math.round((isHead ? 11 : 9.5) * r), lblCol, "rgba(8,10,18,0.92)");
                t.drawImage(lbl.canvas, k - lbl.w / 2, M - bh - 3 * r - lbl.h, lbl.w, lbl.h);
                t.globalAlpha = prevA;
              } else {
                const mega = !!sm.mega,
                  bw = (mega ? 86 : 48) * r,
                  bh = (mega ? 7.2 : 5.2) * r,
                  col = p.team === e.playerTeam ? (mega ? "#ffb838" : "#56d4ff") : lr.enemy.fill,
                  trim = p.team === e.playerTeam ? (mega ? "#ffe48c" : "#a8ecff") : "#ff9b8e";
                this.minionBar(t, p, g, k, M, bw, bh, col, mega, r, trim);
                const frac = sm.maxLife > 0 ? Math.max(0, Math.min(1, (sm.expiresAt - f.time) / sm.maxLife)) : 0,
                  ebH = Math.max(2, Math.round(2.5 * r)),
                  slant = 2.6 * r,
                  fx = Math.round(k - bw / 2 - slant * 0.5);
                hbSlantPath(t, fx - 1, Math.round(M) + 1.5, bw + 2, ebH + 1, slant * 0.45);
                t.fillStyle = "rgba(8,10,18,0.86)";
                t.fill();
                if (frac > 0.01) {
                  hbSlantPath(t, fx, Math.round(M) + 1.8, bw * frac, ebH, slant * 0.4);
                  t.fillStyle = sm.detonateAt > 0 ? "#ff4c24" : "#ffd24c";
                  t.fill();
                }
                if (mega) {
                  const lbl = this.text.get("巨型木娃娃", Math.round(11 * r), "#ffe08a", "rgba(10,8,2,0.92)");
                  t.drawImage(lbl.canvas, k - lbl.w / 2, M - bh - 3.5 * r - lbl.h, lbl.w, lbl.h);
                }
              }
            } else if (p.hp < p.stats.maxHp - 0.5) {
              const ally = p.team === e.playerTeam;
              this.minionBar(
                t,
                p,
                g,
                k,
                M,
                36 * r,
                4.6 * r,
                ally ? lr.ally.fill : lr.enemy.fill,
                !1,
                r,
                ally ? "#86c8ff" : "#ff9486",
              );
            }
            break;
          case "monster": {
            const isClam = p.monsterType === "gold_clam";
            if (isClam && (p.monDive || 0) > 0.62) break;
            if (!v && !isClam && p.hp >= p.stats.maxHp - 0.5) break;
            const b = (v ? 104 : isClam ? 68 : 44 + p.radius * 24) * r,
              bh = (v ? 9.5 : isClam ? 6.5 : 5.6) * r,
              barCol = isClam ? "#f5c73d" : lr.neutral.fill;
            this.monsterBar(t, p, g, k, M, b, bh, barCol, v, r);
            if (isClam) {
              // 金钱贝贝头顶金币小图标（每 55 金币 1 颗，越攒越多）
              const coins = Math.max(1, p.goldCoins || 1),
                showCoins = Math.min(coins, 12),
                coinR = Math.max(3.6, 4.4 * r),
                perRow = 6,
                rows = Math.ceil(showCoins / perRow),
                gapX = coinR * 2.25,
                gapY = coinR * 2.15,
                baseY = M - bh - 6 * r - coinR;
              for (let ci = 0; ci < showCoins; ci++) {
                const row = Math.floor(ci / perRow),
                  col = ci % perRow,
                  colsInRow = Math.min(perRow, showCoins - row * perRow),
                  cx = k + (col - (colsInRow - 1) * 0.5) * gapX,
                  cy = baseY - row * gapY;
                t.beginPath();
                t.arc(cx, cy, coinR, 0, Math.PI * 2);
                t.fillStyle = "#ffcf38";
                t.fill();
                t.lineWidth = Math.max(1, 1.15 * r);
                t.strokeStyle = "#7a4908";
                t.stroke();
                t.beginPath();
                t.arc(cx - coinR * 0.24, cy - coinR * 0.24, coinR * 0.34, 0, Math.PI * 2);
                t.fillStyle = "rgba(255, 250, 200, 0.85)";
                t.fill();
                const sq = coinR * 0.44;
                t.fillStyle = "#8c5208";
                t.fillRect(cx - sq * 0.5, cy - sq * 0.5, sq, sq);
              }
              if (coins > showCoins) {
                const extra = this.text.get(
                  `+${coins - showCoins}`,
                  Math.round(9.5 * r),
                  "#ffe97a",
                  "rgba(24,14,2,0.92)",
                );
                t.drawImage(extra.canvas, k - extra.w / 2, baseY - rows * gapY - extra.h * 0.55, extra.w, extra.h);
              }
            } else if (v) {
              const w = this.text.get(
                rn[p.monsterType].name,
                Math.round(12.5 * r),
                "#ffea9a",
                "rgba(18,8,2,0.95)",
              );
              t.drawImage(w.canvas, k - w.w / 2, M - bh - 6.5 * r - w.h, w.w, w.h);
            }
            break;
          }
          case "tower":
          case "core": {
            const b = p.team === e.playerTeam,
              isCore = p.kind === "core",
              w = (isCore ? 132 : 104) * r,
              T = (isCore ? 10.5 : 9) * r;
            this.towerBar(t, p, g, k, M, w, T, b, isCore, r);
            p.invulnerable && this.icons.draw(t, "lock", k - w / 2 - 12 * r, M - T / 2, 13.5 * r);
            break;
          }
        }
      }
    }
    this.declutter(m, r);
    for (const p of m) ((t.globalAlpha = p.fade), this.hero(t, p.u, p.bs, p.x, p.y, r, e));
    if (((t.globalAlpha = 1), (l & 63) === 0))
      for (const [p, g] of this.states) g.seen < l - 60 && this.states.delete(p);
  }
  declutter(t, e) {
    if (t.length < 2) return;
    const s = 108 * e,
      i = 33 * e;
    t.sort((a, o) => (a.self ? -1 : o.self ? 1 : o.y - a.y));
    for (let a = 1; a < t.length; a++) {
      const o = t[a],
        r = o.y;
      for (let l = 0; l < 4; l++) {
        let c = !1;
        for (let f = 0; f < a; f++) {
          const d = t[f];
          if (Math.abs(d.x - o.x) >= s || Math.abs(d.y - o.y) >= i) continue;
          const h = d.y - i;
          r - h > i * 2.1 || ((o.y = h), (c = !0));
        }
        if (!c) break;
      }
    }
    t.sort((a, o) => (a.self ? 1 : o.self ? -1 : 0));
  }
  // 小兵与召唤物：锐利斜切平行四边形血条
  minionBar(t, e, s, i, a, o, r, l, c, scale, trimCol) {
    const slant = Math.min(4.2 * scale, r * 0.65),
      f = Math.round(i - o / 2 - slant * 0.5),
      d = Math.round(a - r),
      h = Math.max(1, e.stats.maxHp),
      u = (o * Math.max(0, e.hp)) / h;
    // 外暗金属框
    hbSlantPath(t, f - 1.5, d - 1.5, o + 3, r + 3, slant);
    t.fillStyle = s2;
    t.fill();
    t.lineWidth = Math.max(0.8, 0.95 * scale);
    t.strokeStyle = trimCol || "rgba(255,255,255,0.22)";
    t.stroke();

    // 内部深底与裁切绘制
    t.save();
    hbSlantPath(t, f, d, o, r, slant);
    t.fillStyle = "rgba(12,16,28,0.94)";
    t.fill();
    t.clip();

    if (s.trail > e.hp) {
      t.fillStyle = Yb;
      t.fillRect(f + u, d, (o * (s.trail - e.hp)) / h + slant, r);
    }
    if (u > 0.3) {
      t.fillStyle = l;
      t.fillRect(f, d, u + slant, r);
      t.fillStyle = "rgba(255,255,255,0.3)";
      t.fillRect(f, d, u + slant, r * 0.38);
      t.fillStyle = "rgba(0,0,0,0.2)";
      t.fillRect(f, d + r * 0.72, u + slant, r * 0.28);
    }
    if (c) {
      t.fillStyle = Kb;
      const m = h > 9e3 ? 2e3 : 1e3;
      for (let x = m; x < h; x += m) t.fillRect(f + Math.round((o * x) / h), d, 1, r * 0.68);
    }
    if (this._vp && e.team !== this._vt && e.buffs && e.buffs.length > 0) {
      let gs = 0;
      for (let _i = 0; _i < e.buffs.length; _i++)
        if (e.buffs[_i].id === "paperboy_gloom") {
          gs = e.buffs[_i].stacks;
          break;
        }
      if (gs > 0 && u > 0) {
        const gw = Math.min(u, (o * h * gs * 0.01) / h);
        ((t.fillStyle = "#ffffff"), t.fillRect(f + u - gw, d, gw + slant, r));
      }
    }
    if (s.flash > 0) {
      t.fillStyle = `rgba(255,255,255,${Math.min(0.75, s.flash * 6)})`;
      t.fillRect(f, d, u + slant, r);
    }
    t.restore();
  }
  // 野怪与史诗Boss：菱形尖端峡谷血条（史诗Boss带双翼金红王冠框）
  monsterBar(t, e, s, i, a, o, r, l, isEpic, scale) {
    const tip = (isEpic ? 6.5 : 4.2) * scale,
      f = Math.round(i - o / 2),
      d = Math.round(a - r),
      h = Math.max(1, e.stats.maxHp),
      u = (o * Math.max(0, e.hp)) / h;

    if (isEpic) {
      // 史诗Boss两侧装饰翼刺 + 顶部小菱冠
      const my = d + r * 0.5;
      t.save();
      t.fillStyle = "#2b120c";
      t.strokeStyle = "#f7c85a";
      t.lineWidth = Math.max(1.1, 1.3 * scale);
      for (let side = -1; side <= 1; side += 2) {
        const bx = i + side * (o * 0.5 + 1.5 * scale);
        t.beginPath();
        t.moveTo(bx, my - r * 0.65);
        t.lineTo(bx + side * 8 * scale, my);
        t.lineTo(bx, my + r * 0.65);
        t.lineTo(bx - side * 2 * scale, my);
        t.closePath();
        t.fill();
        t.stroke();
      }
      // 顶部中央红金菱钻
      t.beginPath();
      t.moveTo(i, d - 5.5 * scale);
      t.lineTo(i + 4.5 * scale, d - 1.5 * scale);
      t.lineTo(i, d + 1.5 * scale);
      t.lineTo(i - 4.5 * scale, d - 1.5 * scale);
      t.closePath();
      t.fillStyle = "#ff5a36";
      t.fill();
      t.stroke();
      t.restore();
    }

    // 外棱框
    hbDiamondBarPath(t, f - 2, d - 2, o + 4, r + 4, tip + 1.5);
    t.fillStyle = isEpic ? "rgba(22,8,6,0.95)" : "rgba(12,10,8,0.92)";
    t.fill();
    t.lineWidth = Math.max(1, (isEpic ? 1.6 : 1.1) * scale);
    t.strokeStyle = isEpic ? "#ffd46a" : "#c89644";
    t.stroke();

    // 内部裁切填充
    t.save();
    hbDiamondBarPath(t, f, d, o, r, tip);
    t.fillStyle = "rgba(18,14,12,0.94)";
    t.fill();
    t.clip();

    if (s.trail > e.hp) {
      t.fillStyle = Yb;
      t.fillRect(f + u, d, (o * (s.trail - e.hp)) / h, r);
    }
    if (u > 0.3) {
      const bg = t.createLinearGradient(0, d, 0, d + r);
      bg.addColorStop(0, isEpic ? "#ffe47a" : "#ffd268");
      bg.addColorStop(0.5, l);
      bg.addColorStop(1, isEpic ? "#c23b14" : "#9e5a10");
      t.fillStyle = bg;
      t.fillRect(f, d, u, r);
      t.fillStyle = "rgba(255,255,255,0.28)";
      t.fillRect(f, d, u, r * 0.36);
    }
    if (isEpic) {
      t.fillStyle = Kb;
      const m = h > 9e3 ? 2e3 : 1e3;
      for (let x = m; x < h; x += m) {
        const big = x % (m * 5) === 0;
        t.fillRect(f + Math.round((o * x) / h), d, big ? 2 : 1, big ? r : r * 0.65);
      }
    }
    if (this._vp && e.team !== this._vt && e.buffs && e.buffs.length > 0) {
      let gs = 0;
      for (let _i = 0; _i < e.buffs.length; _i++)
        if (e.buffs[_i].id === "paperboy_gloom") {
          gs = e.buffs[_i].stacks;
          break;
        }
      if (gs > 0 && u > 0) {
        const gw = Math.min(u, (o * h * gs * 0.01) / h);
        ((t.fillStyle = "#ffffff"), t.fillRect(f + u - gw, d, gw, r));
      }
    }
    if (s.flash > 0) {
      t.fillStyle = `rgba(255,255,255,${Math.min(0.75, s.flash * 6)})`;
      t.fillRect(f, d, u, r);
    }
    t.restore();
  }
  // 防御塔与基地核心：重甲堡垒铆钉装甲血条（带双端钢铁翼托与刻槽分格）
  towerBar(t, e, s, i, a, o, r, isAlly, isCore, scale) {
    const f = Math.round(i - o / 2),
      d = Math.round(a - r),
      h = Math.max(1, e.stats.maxHp),
      u = (o * Math.max(0, e.hp)) / h,
      inv = !!e.invulnerable,
      pal = inv
        ? { top: "#b8beca", fill: gz, bot: "#575d6a", trim: "#c6ccd6" }
        : isAlly
          ? lr.ally
          : lr.enemy;

    t.save();
    // 两侧堡垒钢铁翼托
    const wingW = (isCore ? 7.5 : 5.5) * scale;
    const my = d + r * 0.5;
    t.fillStyle = "#111726";
    t.strokeStyle = inv ? "#9aa2b2" : isAlly ? "#7cc8ff" : "#ff8d7a";
    t.lineWidth = Math.max(1.1, 1.35 * scale);
    for (let side = -1; side <= 1; side += 2) {
      const edgeX = side < 0 ? f - 2.5 : f + o + 2.5;
      t.beginPath();
      t.moveTo(edgeX, d - 2.5 * scale);
      t.lineTo(edgeX + side * wingW, my - r * 0.3);
      t.lineTo(edgeX + side * (wingW + 1.5 * scale), my);
      t.lineTo(edgeX + side * wingW, my + r * 0.3);
      t.lineTo(edgeX, d + r + 2.5 * scale);
      t.closePath();
      t.fill();
      t.stroke();
    }

    // 主体双层重甲切角底框
    hbChamferPath(t, f - 2.5, d - 2.5, o + 5, r + 5, 3 * scale, 3 * scale, 3 * scale, 3 * scale);
    t.fillStyle = "rgba(8,11,20,0.96)";
    t.fill();
    t.lineWidth = Math.max(1.2, 1.5 * scale);
    t.strokeStyle = pal.trim;
    t.stroke();

    // 基地核心顶部中轴皇冠齿
    if (isCore) {
      t.beginPath();
      t.moveTo(i - 9 * scale, d - 2.5);
      t.lineTo(i - 5 * scale, d - 6.5 * scale);
      t.lineTo(i, d - 4.2 * scale);
      t.lineTo(i + 5 * scale, d - 6.5 * scale);
      t.lineTo(i + 9 * scale, d - 2.5);
      t.closePath();
      t.fillStyle = isAlly ? "#64c2ff" : "#ff6858";
      t.fill();
      t.strokeStyle = "rgba(10,14,24,0.9)";
      t.lineWidth = Math.max(0.9, 1 * scale);
      t.stroke();
    }

    // 内部裁切装甲血条
    hbChamferPath(t, f, d, o, r, 1.8 * scale, 1.8 * scale, 1.8 * scale, 1.8 * scale);
    t.fillStyle = "rgba(16,22,36,0.95)";
    t.fill();
    t.clip();

    if (s.trail > e.hp) {
      t.fillStyle = Yb;
      t.fillRect(f + u, d, (o * (s.trail - e.hp)) / h, r);
    }
    if (u > 0.3) {
      const grad = t.createLinearGradient(0, d, 0, d + r);
      grad.addColorStop(0, pal.top);
      grad.addColorStop(0.45, pal.fill);
      grad.addColorStop(1, pal.bot);
      t.fillStyle = grad;
      t.fillRect(f, d, u, r);
      // 金属拉丝高光条
      t.fillStyle = "rgba(255,255,255,0.28)";
      t.fillRect(f, d, u, r * 0.32);
    }
    // 防御塔装甲格刻度（深沟槽 + 细亮边）
    const step = h > 9e3 ? 2e3 : 1e3;
    for (let x = step; x < h; x += step) {
      const tx = f + Math.round((o * x) / h);
      const major = x % (step * 5) === 0;
      t.fillStyle = "rgba(6,9,18,0.86)";
      t.fillRect(tx - (major ? 1 : 0), d, major ? 2.2 : 1.3, r);
      t.fillStyle = "rgba(255,255,255,0.22)";
      t.fillRect(tx + (major ? 1.2 : 1), d, 0.8, r * 0.55);
    }
    if (s.flash > 0) {
      t.fillStyle = `rgba(255,255,255,${Math.min(0.8, s.flash * 6)})`;
      t.fillRect(f, d, u, r);
    }
    t.restore();
  }
  hero(t, e, s, i, a, o, r) {
    const l = e.id === r.state.playerId,
      isAlly = e.team === r.playerTeam,
      ffaMeta = isJungleFfa(r.state) && !l ? FFA_TEAM_META[e.team] : null,
      c = l
        ? lr.self
        : ffaMeta
          ? e.team === 0
            ? { top: "#82c4ff", fill: "#4da3ff", bot: "#2466cc", trim: "#6cb8ff" }
            : e.team === 3
              ? { top: "#ffe07d", fill: "#f5b83d", bot: "#b87a14", trim: "#f7c75c" }
              : e.team === 4
                ? { top: "#dfb0ff", fill: "#c074ff", bot: "#7b34c4", trim: "#d196ff" }
                : lr.enemy
          : isAlly
            ? lr.ally
            : lr.enemy,
      f = l ? 1.1 : 1,
      d = Math.round(96 * o * f),
      h = Math.round(10 * o * f),
      u = Math.max(2.5, Math.round(3.4 * o)),
      cb = e.chargeBar,
      cH = cb ? Math.max(2.2, Math.round(3.2 * o)) : 0,
      barH = h + u + 1.5 + (cH > 0 ? cH + 1.5 : 0),
      m = 9.4 * o * f,
      x = Math.round(i - d / 2 + m * 0.55),
      p = Math.round(a - barH),
      g = Math.max(1, e.stats.maxHp),
      rgHp = e.alive ? Math.max(0, Math.min(Math.max(0, g - e.hp), e.slimeRegenPool || 0)) : 0,
      y = Math.max(g, e.hp + rgHp + e.shield);
    const sk = e.heroId === "skeleton" ? e.skel : null,
      tdMode = e.heroId === "thunderdragon",
      hasBuffs = !!(e.buffs && e.buffs.length > 0),
      skInv = !!(sk && hasBuffs && e.buffs.some((b) => b.id === "skeleton_invuln")),
      tdBurrow = !!(tdMode && hasBuffs && e.buffs.some((b) => b.id === "thunderdragon_burrow")),
      isStasis = !!(hasBuffs && e.buffs.some((b) => b.id === "stasis")),
      isUntarget = isStasis || !!(e.rt && e.rt.untargetable) || !!(hasBuffs && e.buffs.some((b) => b.id === "untargetable")),
      isInvuln = !!e.invulnerable || skInv || isStasis || !!(hasBuffs && e.buffs.some((b) => b.id === "respawn_guard" || b.id === "skeleton_invuln")),
      reviveReady = hbHasReviveReady(e, r.state, this._skelHeadOwners);

    // 金身水桶/无法选中时血条整体虚化（半透明幽灵态）
    const prevAlpha = t.globalAlpha;
    if (isStasis || isUntarget) {
      t.globalAlpha = prevAlpha * (isStasis ? 0.42 : 0.52);
    }

    // ── 英雄斜切战术装甲外壳 ──
    const chR = 4.6 * o * f;
    const chL = 2.0 * o * f;
    t.save();
    // 底部投影深槽
    hbChamferPath(t, x - 2.6, p - 2.2, d + 5.6, barH + 5.2, chL, chR + 1.5, chR * 0.55, chL);
    t.fillStyle = "rgba(4,7,14,0.95)";
    t.fill();

    // 金属外边框：仅在无敌时显示流光金色边框（复活就绪不再使用金色边框）
    const frameCol = isInvuln
      ? "#ffe052"
      : tdBurrow
        ? "#52e4ff"
        : c.trim;
    if (isInvuln) {
      // 无敌专属外层亮金光环描边
      t.save();
      t.lineWidth = Math.max(2.6, 3.3 * o * f);
      t.strokeStyle = "rgba(255,212,64,0.45)";
      t.stroke();
      t.restore();
    }
    t.lineWidth = Math.max(1.2, (isInvuln || tdBurrow ? 2.05 : 1.35) * o * f);
    t.strokeStyle = frameCol;
    t.stroke();

    // 右端金属战术尾翼小饰片
    t.beginPath();
    t.moveTo(x + d + 2.8, p + 1 * o);
    t.lineTo(x + d + 5.8 * o, p + barH * 0.42);
    t.lineTo(x + d + 2.8, p + barH - 1 * o);
    t.closePath();
    t.fillStyle = frameCol;
    t.fill();

    const v = (d * Math.max(0, e.hp)) / y,
      rg = (d * rgHp) / y,
      _ = (d * e.shield) / y;

    // ── 血条主槽（斜切内裁切） ──
    t.save();
    hbChamferPath(t, x, p, d, h, 1.2 * o, chR * 0.85, 1.2 * o, 1.2 * o);
    t.fillStyle = "rgba(11,16,28,0.96)";
    t.fill();
    t.clip();

    if (sk) {
      // 暴走骷髅四段独立装甲血槽：友方全绿、敌方全红，断掉的部位黑底画叉
      const cap = Math.max(1, sk.cap || g * 0.25),
        hCap = Math.max(cap, sk.headCap || cap),
        totalCap = hCap + cap * 3,
        gap = Math.max(1.3, Math.round(1.6 * o)),
        availW = Math.max(4, d - gap * 3),
        headTop = isAlly ? (skInv ? "#c6ff9c" : "#96ff70") : skInv ? "#ffaaa0" : "#ff8678",
        headBot = isAlly ? (skInv ? "#54d63c" : "#2fa826") : skInv ? "#d94336" : "#b8201c",
        segTop = isAlly ? (skInv ? "#b0ff88" : "#7ef25a") : skInv ? "#ff988a" : "#ff7266",
        segBot = isAlly ? (skInv ? "#45c430" : "#25911f") : skInv ? "#c9382c" : "#a61c18",
        parts = [
          [sk.head, hCap, headTop, headBot],
          [sk.body, cap, segTop, segBot],
          [sk.arm, cap, segTop, segBot],
          [sk.leg, cap, segTop, segBot],
        ];
      let sx = x;
      for (let si = 0; si < 4; si++) {
        const pCap = parts[si][1],
          segW = (availW * pCap) / totalCap,
          val = Math.max(0, parts[si][0] || 0),
          frac = Math.min(1, val / pCap),
          fw = segW * frac;
        t.fillStyle = val > 0 ? "rgba(26,34,54,0.92)" : "rgba(18,10,14,0.96)";
        t.fillRect(sx, p, segW, h);
        if (fw > 0.4) {
          const sg = t.createLinearGradient(0, p, 0, p + h);
          sg.addColorStop(0, parts[si][2]);
          sg.addColorStop(1, parts[si][3]);
          t.fillStyle = sg;
          t.fillRect(sx, p, fw, h);
          t.fillStyle = "rgba(255,255,255,0.32)";
          t.fillRect(sx, p, fw, h * 0.34);
        } else {
          const padX = Math.max(1.2, segW * 0.18),
            padY = Math.max(1.0, h * 0.16);
          t.save();
          t.strokeStyle = isAlly ? "#ff4d4f" : "#dce3ee";
          t.lineWidth = Math.max(1.4, 1.55 * o);
          t.lineCap = "round";
          t.beginPath();
          t.moveTo(sx + padX, p + padY);
          t.lineTo(sx + segW - padX, p + h - padY);
          t.moveTo(sx + segW - padX, p + padY);
          t.lineTo(sx + padX, p + h - padY);
          t.stroke();
          t.restore();
        }
        if (si < 3) {
          t.fillStyle = "rgba(6,8,16,0.95)";
          t.fillRect(sx + segW, p, gap, h);
        }
        sx += segW + gap;
      }
      if (e.shield > 0.5) {
        const shW = Math.min(d, (d * e.shield) / Math.max(1, g));
        t.fillStyle = pz;
        t.fillRect(x, p, shW, Math.max(2, h * 0.32));
      }
      if (s.flash > 0) {
        t.fillStyle = `rgba(255,255,255,${Math.min(0.8, s.flash * 6)})`;
        t.fillRect(x, p, d, h);
      }
    } else {
      if (s.trail > e.hp) {
        t.fillStyle = Yb;
        t.fillRect(x + v + rg + _, p, Math.min(d - v - rg - _, (d * (s.trail - e.hp)) / y), h);
      }
      if (v > 0.3) {
        const hpG = t.createLinearGradient(0, p, 0, p + h);
        hpG.addColorStop(0, c.top);
        hpG.addColorStop(0.45, c.fill);
        hpG.addColorStop(1, c.bot);
        t.fillStyle = hpG;
        t.fillRect(x, p, v, h);
      }
      if (rg > 0.5) {
        t.fillStyle = "#6f9c7a";
        t.fillRect(x + v, p, rg, h);
        t.fillStyle = "rgba(12,22,18,0.55)";
        t.fillRect(Math.round(x + v), p, 1, h);
      }
      if (_ > 0) {
        const shG = t.createLinearGradient(0, p, 0, p + h);
        shG.addColorStop(0, "#ffffff");
        shG.addColorStop(1, "#c8dcfa");
        t.fillStyle = shG;
        t.fillRect(x + v + rg, p, _, h);
      }
      // 顶部锐利金属高光 + 底部压暗立体感
      if (v + rg + _ > 0.5) {
        t.fillStyle = "rgba(255,255,255,0.32)";
        t.fillRect(x, p, v + rg + _, h * 0.3);
        t.fillStyle = "rgba(0,0,0,0.22)";
        t.fillRect(x, p + h * 0.76, v + rg + _, h * 0.24);
      }
      // 纸札人晦气白条：纸札人可看到所有敌人的白色血条，敌人自己也能看到自己的白色血条
      if ((l || (this._vp && e.team !== r.playerTeam)) && e.buffs && e.buffs.length > 0 && v > 0) {
        let gs = 0;
        for (let _i = 0; _i < e.buffs.length; _i++) {
          if (e.buffs[_i].id === "paperboy_gloom") {
            gs = e.buffs[_i].stacks;
            break;
          }
        }
        if (gs > 0) {
          const gw = Math.min(v, (d * (g * gs * 0.01)) / y);
          if (gw > 0.5) {
            ((t.fillStyle = "#ffffff"),
              t.fillRect(x + v - gw, p, gw, h),
              (t.fillStyle = "rgba(18,24,42,0.55)"),
              t.fillRect(Math.round(x + v - gw), p, 1, h));
          }
        }
      }
      // 精刻刻度线（1000小刻槽 + 5000加粗金属刻槽）
      const tickY = tdMode ? y * 0.25 : y;
      for (let R = 1e3; R < tickY; R += 1e3) {
        const I = R % 5e3 === 0,
          tx = x + Math.round((d * R) / tickY);
        t.fillStyle = Kb;
        t.fillRect(tx - (I ? 1 : 0), p, I ? 2.2 : 1, I ? h : h * 0.72);
        if (I) {
          t.fillStyle = "rgba(255,255,255,0.25)";
          t.fillRect(tx + 1.2, p, 0.8, h * 0.55);
        }
      }
      if (tdMode) {
        const headFlash = e.tdSegs?.[0] ? e.tdSegs[0].hitFlash || 0 : 0;
        if (headFlash > 0.005) {
          t.fillStyle = `rgba(255,255,255,${Math.min(0.85, headFlash * 5.8)})`;
          t.fillRect(x, p, v, h);
        }
      } else if (s.flash > 0) {
        t.fillStyle = `rgba(255,255,255,${Math.min(0.8, s.flash * 6)})`;
        t.fillRect(x, p, v, h);
      }
    }
    t.restore();

    // ── 内嵌能量/法力条 ──
    const myY = p + h + 1.5;
    if (e.stats.maxMana > 0) {
      const mFrac = Math.max(0, Math.min(1, e.mana / e.stats.maxMana));
      t.save();
      hbChamferPath(t, x, myY, d - 2 * o, u, 0.8 * o, 0.8 * o, 2.5 * o, 0.8 * o);
      t.fillStyle = "rgba(14,24,46,0.94)";
      t.fill();
      t.clip();
      if (mFrac > 0.005) {
        const mg = t.createLinearGradient(0, myY, 0, myY + u);
        mg.addColorStop(0, "#8ce0ff");
        mg.addColorStop(1, "#2678e8");
        t.fillStyle = mg;
        t.fillRect(x, myY, (d - 2 * o) * mFrac, u);
      }
      t.restore();
    } else {
      t.fillStyle = "rgba(14,20,34,0.8)";
      t.fillRect(x, myY, d - 3 * o, u);
    }

    // ── 第三条蓄力条（蓝条下方） ──
    if (cH > 0) {
      const cy = myY + u + 1.5,
        cr = Math.max(0, Math.min(1, cb.ratio ?? cb.pct ?? 0)),
        cw = (d - 4 * o) * cr;
      t.fillStyle = "rgba(28,22,12,0.94)";
      t.fillRect(x, cy, d - 4 * o, cH);
      if (cw > 0.5) {
        t.fillStyle = cb.full ? "#ff382e" : "#f5c838";
        t.fillRect(x, cy, cw, cH);
        t.fillStyle = cb.full ? "rgba(255,215,195,0.6)" : "rgba(255,248,195,0.5)";
        t.fillRect(x, cy, cw, Math.max(1, cH * 0.42));
      }
    }
    t.restore();

    // ── 等级徽章：复活就绪时显示纯白羽翼天使形态，否则常规六边形金属盾徽 ──
    const k = x - m * 0.78,
      M = p + barH / 2,
      nowT = r.state ? r.state.time : 0;
    if (reviveReady) {
      hbDrawAngelCrest(t, k, M, m, nowT, o * f, l, isAlly);
    } else {
      hbDrawHexCrest(t, k, M, m, l, isAlly, o * f);
    }
    const S = this.text.dprKey,
      b = e.level * 4096 + Math.round(o * f * 100) + (reviveReady ? 2048 : 0) + S;
    (!s.lv || s.lvKey !== b) &&
      ((s.lv = this.text.get(
        String(e.level),
        Math.round(10.5 * o * f),
        "#ffffff",
        "rgba(8,12,24,0.94)",
        800,
        c3,
      )),
      (s.lvKey = b));
    const w = s.lv;
    t.drawImage(w.canvas, k - w.w / 2, M - w.h / 2 + 0.4 * o, w.w, w.h);

    // ── 等级槽上方：赏金金币山 & 周期性全局三冠王标识（皇冠/护盾/利剑） ──
    let crestTopOff = m * 1.18;
    const bountyVal = e.bounty || 0;
    if (bountyVal >= 150) {
      const coinH = hbDrawBountyCoins(t, k, M - crestTopOff, bountyVal, nowT, o * f);
      crestTopOff += coinH + 3.2 * o * f;
    }
    if (e.mvpBadges && e.mvpBadges.length > 0) {
      hbDrawMvpBadges(t, k, M - crestTopOff - 4.2 * o * f, e.mvpBadges, nowT, o * f);
    }

    // 恢复虚化前的透明度，再绘制状态图标与头顶锚点
    t.globalAlpha = prevAlpha;

    // 状态图标紧贴血条上方，并记录头顶气泡锚点
    const topPad = 5.5 * o;
    const statusH = this.statusRow(t, e.buffs, i, p - topPad, o);
    const anchorY = p - topPad - statusH;
    this.heroTops.set(e.id, { x: i, topY: anchorY, fade: t.globalAlpha });
  }
  tdSegBar(t, e, s, i, a, o, r, segIdx, burrow) {
    const isSelf = e.id === r.state.playerId,
      c = isSelf ? lr.self : e.team === r.playerTeam ? lr.ally : lr.enemy,
      f = isSelf ? 1.05 : 1,
      wBase = segIdx === 1 ? 68 : segIdx === 2 ? 62 : 56,
      d = Math.round(wBase * o * f),
      h = Math.max(4.5, Math.round(7 * o * f)),
      x = Math.round(i - d / 2),
      p = Math.round(a - h),
      g = Math.max(1, e.stats.maxHp),
      y = Math.max(g, e.hp + e.shield),
      v = (d * Math.max(0, e.hp)) / y,
      sh = (d * e.shield) / y,
      tip = 3.6 * o * f;
    hbDiamondBarPath(t, x - 1.8, p - 1.8, d + 3.6, h + 3.6, tip + 1);
    t.fillStyle = "rgba(8,12,22,0.94)";
    t.fill();
    t.lineWidth = Math.max(1, 1.2 * o);
    t.strokeStyle = burrow > 0.25 ? "#52e4ff" : c.trim;
    t.stroke();

    t.save();
    hbDiamondBarPath(t, x, p, d, h, tip);
    t.fillStyle = "rgba(10,14,26,0.94)";
    t.fill();
    t.clip();
    if (s.trail > e.hp) {
      t.fillStyle = Yb;
      t.fillRect(x + v + sh, p, Math.min(d - v - sh, (d * (s.trail - e.hp)) / y), h);
    }
    if (v > 0.3) {
      const sg = t.createLinearGradient(0, p, 0, p + h);
      sg.addColorStop(0, c.top);
      sg.addColorStop(0.5, c.fill);
      sg.addColorStop(1, c.bot);
      t.fillStyle = sg;
      t.fillRect(x, p, v, h);
    }
    if (sh > 0.5) {
      t.fillStyle = pz;
      t.fillRect(x + v, p, sh, h);
    }
    t.fillStyle = "rgba(255,255,255,0.28)";
    t.fillRect(x, p, v + sh, h * 0.36);
    t.fillStyle = Kb;
    const tickY = y * 0.25;
    for (let R = 1e3; R < tickY; R += 1e3) {
      const major = R % 5e3 === 0;
      t.fillRect(x + Math.round((d * R) / tickY) - (major ? 1 : 0), p, major ? 2 : 1, major ? h : h * 0.72);
    }
    const segFlash = e.tdSegs?.[segIdx] ? e.tdSegs[segIdx].hitFlash || 0 : 0;
    if (segFlash > 0.005) {
      t.fillStyle = `rgba(255,255,255,${Math.min(0.85, segFlash * 5.8)})`;
      t.fillRect(x, p, v, h);
    }
    t.restore();
  }
  statusRow(t, e, s, i, a) {
    if (e.length === 0) return 0;
    const o = vz;
    o.length = 0;
    let r = null,
      l = 0,
      c = 0,
      f = 0;
    for (const p of e)
      switch (p.id) {
        case "stun":
        case "airborne":
        case "root":
        case "silence":
          (o.includes(p.id) || o.push(p.id),
            (!r || Zb.indexOf(p.id) < Zb.indexOf(r.id) || (p.id === r.id && p.timeLeft > r.timeLeft)) &&
              (r = p));
          break;
        case "slow":
        case "burn":
          o.includes(p.id) || o.push(p.id);
          break;
        case "untargetable":
          o.includes("ghost") || o.push("ghost");
          break;
        case "xingli_mark":
          l = Math.max(l, p.stacks);
          break;
        case "tower_focus":
          c = Math.max(c, p.stacks);
          break;
        case "fengling_gale":
          f = Math.max(f, p.stacks);
          break;
      }
    const d = 15 * a,
      h = 2 * a,
      u = o.length + Math.min(3, l) + (c > 0 ? 1 : 0) + (f > 0 ? 1 : 0);
    if (u === 0) return 0;
    let m = s - ((d + h) * u - h) / 2 + d / 2;
    const x = i - d / 2;
    for (const p of o) (this.icons.draw(t, p, m, x, d), (m += d + h));
    for (let p = 0; p < Math.min(3, l); p++) (this.icons.draw(t, "mark", m, x, d), (m += d + h));
    let usedH = d + 3 * a;
    if (
      (c > 0 && (this.icons.draw(t, "focus", m, x, d), this.stackNum(t, c, m, x, a, "#ff8a78"), (m += d + h)),
      f > 0 && (this.icons.draw(t, "gale", m, x, d), this.stackNum(t, f, m, x, a, "#c8ffe8")),
      r && r.duration > 0 && Number.isFinite(r.duration))
    ) {
      const p = 44 * a,
        g = Math.max(2, 3 * a),
        y = Math.round(s - p / 2),
        v = Math.round(i - d - 5 * a);
      ((t.fillStyle = s2),
        t.fillRect(y - 1, v - 1, p + 2, g + 2),
        (t.fillStyle = "#ffd84a"),
        t.fillRect(y, v, p * Math.max(0, Math.min(1, r.timeLeft / r.duration)), g));
      usedH = d + g + 9 * a;
    }
    return usedH;
  }
  stackNum(t, e, s, i, a, o) {
    const r = this.text.get(String(e), Math.round(10 * a), o, "rgba(6,10,20,0.95)", 800, c3);
    t.drawImage(r.canvas, s + 2 * a, i + 1 * a, r.w, r.h);
  }
  reset() {
    (this.states.clear(), this.heroTops.clear(), this._skelHeadOwners.clear());
  }
}

// 饥荒风格头顶逐字台词字幕层：支持玩家、队友与视野内敌人触发台词逐字弹出并渐变消失
class HeroSpeechLayer {
  active = new Map();
  emoteActive = new Map();
  projViews = new Map();
  glyphCache = new Map();
  projStamp = 0;
  rasterCanvas = null;
  rasterCtx = null;
  a = { x: 0, y: 0, z: 0, height: 2, radius: 0.6, visible: !1, opacity: 1, unit: null };
  a2 = { x: 0, y: 0, z: 0, height: 2, radius: 0.6, visible: !1, opacity: 1, unit: null };
  p = { x: 0, y: 0 };
  p2 = { x: 0, y: 0 };
  unsub = null;
  constructor() {
    this.unsub = heroVoice.onSpeech((evt) => this.push(evt));
  }
  push(evt) {
    if (!evt || evt.unitId === void 0 || evt.unitId === null || !evt.text) return;
    const chars = Array.from(String(evt.text).trim());
    if (chars.length === 0) return;
    const charMs = Math.max(10, Math.min(100, Number(evt.charMs) || 72));
    const isEmoteLayer = evt.slot === "girlhead_emote";
    const isUlt = evt.slot === "ult" || evt.tailKind === "ult_surge";
    const isDeath = evt.slot === "death" || evt.tailKind === "death_fall";
    const holdMs = Number.isFinite(evt.holdMs)
      ? evt.holdMs
      : Math.max(1350, Math.min(3000, (isUlt || isDeath ? 1450 : 1150) + chars.length * 65));
    const fadeMs = isEmoteLayer ? 420 : isDeath ? 820 : 680;
    const lines = this.splitLines(chars);
    const nonSpaceTotal = chars.filter((c) => c.trim().length > 0).length;
    const now = performance.now();
    const entry = {
      unitId: evt.unitId,
      team: evt.team ?? 0,
      isPlayer: Boolean(evt.isPlayer),
      slot: evt.slot || "",
      style: evt.style || "",
      emote: evt.emote || "",
      scaleBoost: Number(evt.scaleBoost) || 1,
      tailKind: evt.tailKind || "none",
      chars,
      lines,
      nonSpaceTotal,
      startMs: now,
      lastTouchMs: now,
      doneAtMs: 0,
      charMs,
      pauseMs: Number.isFinite(evt.pauseMs) ? evt.pauseMs : 0,
      holdMs,
      fadeMs,
      speechSeq: evt.speechSeq ?? 0,
      emoteSeq: evt.emoteSeq ?? 0,
      launchedNonSpace: new Set(),
      launchedAt: new Map(),
      slotPos: new Map(),
      wx: evt.pos ? evt.pos.x : 0,
      wy: 2.4,
      wz: evt.pos ? evt.pos.y : 0,
      hasWorld: Boolean(evt.pos),
    };
    if (isEmoteLayer) {
      this.emoteActive.set(evt.unitId, entry);
    } else {
      this.active.set(evt.unitId, entry);
    }
  }
  getGlyphSprite(ch, style, isCrit = false, emote = "") {
    const glyph = String(ch || "碎");
    const st = style || "girlhead_chatter";
    const emKey = st === "girlhead_basic" ? String(emote || "") : "";
    const key = `${st}|${isCrit ? 1 : 0}|${emKey}|${glyph}`;
    const hit = this.glyphCache.get(key);
    if (hit) return hit;
    if (this.glyphCache.size > 400) this.glyphCache.clear();

    const G = 14;
    const grid = new Uint8Array(G * G);
    const isHeart = glyph === "♥" || st === "girlhead_kiss_big";

    if (isHeart) {
      const heartPattern = [
        "..............",
        "..XXXX..XXXX..",
        ".XXXXXX.XXXXX.",
        "XXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXX",
        "XXXXXXXXXXXXXX",
        ".XXXXXXXXXXXX.",
        "..XXXXXXXXXX..",
        "...XXXXXXXX...",
        "....XXXXXX....",
        ".....XXXX.....",
        "......XX......",
        "..............",
        "..............",
      ];
      for (let y = 0; y < G; y++) {
        const row = heartPattern[y];
        for (let x = 0; x < G; x++) {
          if (row[x] === "X") grid[y * G + x] = 1;
        }
      }
    } else {
      if (!this.rasterCanvas && typeof document !== "undefined") {
        const rc = document.createElement("canvas");
        rc.width = G;
        rc.height = G;
        this.rasterCanvas = rc;
        this.rasterCtx = rc.getContext("2d", { willReadFrequently: true }) || rc.getContext("2d");
      }
      let anyLit = false;
      const rCtx = this.rasterCtx;
      if (rCtx && typeof rCtx.getImageData === "function") {
        rCtx.clearRect(0, 0, G, G);
        rCtx.fillStyle = "#ffffff";
        rCtx.textAlign = "center";
        rCtx.textBaseline = "middle";
        rCtx.font = `900 ${G - 1}px "PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif`;
        rCtx.fillText(glyph, G * 0.5, G * 0.54);
        const img = rCtx.getImageData(0, 0, G, G)?.data;
        if (img) {
          for (let i = 0; i < G * G; i++) {
            if (img[i * 4 + 3] >= 78) {
              grid[i] = 1;
              anyLit = true;
            }
          }
        }
      }
      if (!anyLit) {
        const seed = glyph.codePointAt(0) || 65;
        for (let y = 2; y < G - 2; y++) {
          for (let x = 2; x < G / 2; x++) {
            const bit = ((seed * 31 + y * 17 + x * 13) & 7) < 4;
            if (bit || y === 3 || x === 3) {
              grid[y * G + x] = 1;
              grid[y * G + (G - 1 - x)] = 1;
            }
          }
        }
      }
    }

    const cell = 4;
    const outW = G * cell;
    const sprite = typeof document !== "undefined" ? document.createElement("canvas") : null;
    if (!sprite) {
      this.glyphCache.set(key, null);
      return null;
    }
    sprite.width = outW;
    sprite.height = outW;
    const c = sprite.getContext("2d");
    if (!c) {
      this.glyphCache.set(key, null);
      return null;
    }

    const isShriek = st === "girlhead_shriek";
    const isKiss = st === "girlhead_kiss" || st === "girlhead_kiss_big";
    const isFury = st === "girlhead_fury";
    const isBasic = st === "girlhead_basic";

    if (isShriek) {
      for (let y = 0; y < G; y++) {
        for (let x = 0; x < G; x++) {
          if (!grid[y * G + x]) continue;
          c.fillStyle = "rgba(122, 234, 255, 0.72)";
          if (x + 1 < G) c.fillRect((x + 1) * cell, y * cell, cell, cell);
          c.fillStyle = "rgba(205, 248, 255, 0.62)";
          if (x - 1 >= 0) c.fillRect((x - 1) * cell, y * cell, cell, cell);
        }
      }
    }

    const outlineColor = isShriek ? "#062233" : isKiss ? (isHeart ? "#4e0832" : "#062b12") : isFury ? "#281200" : "#0b0714";
    c.fillStyle = outlineColor;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        if (grid[y * G + x]) continue;
        const n =
          (x > 0 && grid[y * G + x - 1]) ||
          (x + 1 < G && grid[y * G + x + 1]) ||
          (y > 0 && grid[(y - 1) * G + x]) ||
          (y + 1 < G && grid[(y + 1) * G + x]);
        if (n) c.fillRect(x * cell, y * cell, cell, cell);
      }
    }

    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        if (!grid[y * G + x]) continue;
        let fill = "#ffffff";
        if (isShriek) {
          fill = y < G * 0.55 ? "#a8f3ff" : "#5ee2ff";
        } else if (isKiss) {
          if (isHeart) {
            fill = y < 5 && x < 7 ? "#ffe95c" : (x + y) % 3 === 0 ? "#ff9ce0" : "#ff4eb8";
          } else {
            fill = y < G * 0.55 ? "#8effad" : "#44eb74";
          }
        } else if (isFury) {
          fill = isCrit
            ? (x + y) % 2 === 0
              ? "#ffe066"
              : "#ff9b1f"
            : y < G * 0.5
              ? "#ffd052"
              : "#ff981a";
        } else if (isBasic) {
          fill = y < G * 0.7 ? "#ffffff" : "#eef4ff";
        } else {
          fill = "#ffffff";
        }
        c.fillStyle = fill;
        c.fillRect(x * cell, y * cell, cell - 0.55, cell - 0.55);
      }
    }

    this.glyphCache.set(key, sprite);
    return sprite;
  }
  splitLines(chars) {
    if (chars.length <= 13) return [chars];
    const punct = new Set(["，", ",", "。", "！", "!", "？", "?", "、", "；", ";", "…", "—", " "]);
    const out = [];
    let start = 0;
    while (start < chars.length) {
      const rem = chars.length - start;
      if (rem <= 14) {
        out.push(chars.slice(start));
        break;
      }
      const target = Math.min(chars.length - 2, start + 12);
      let cut = -1;
      for (let d = 0; d <= 4; d++) {
        if (target + d < chars.length - 1 && punct.has(chars[target + d])) {
          cut = target + d + 1;
          break;
        }
        if (target - d > start + 4 && punct.has(chars[target - d])) {
          cut = target - d + 1;
          break;
        }
      }
      if (cut < 0) cut = target;
      out.push(chars.slice(start, cut));
      start = cut;
    }
    return out;
  }
  syncGirlheadProjectiles(frame, now) {
    const stamp = ++this.projStamp;
    const projectiles = frame?.state?.projectiles;
    if (projectiles && projectiles.length > 0) {
      for (let i = 0; i < projectiles.length; i++) {
        const r = projectiles[i];
        if (!r || !r.visual || !r.visual.startsWith("girlhead_")) continue;
        let pv = this.projViews.get(r.id);
        if (!pv) {
          let originScreen = null;
          const skillItem = this.active.get(r.ownerId);
          const emoteItem = this.emoteActive.get(r.ownerId);
          if (emoteItem && r.ghEmoteSeq && emoteItem.emoteSeq === r.ghEmoteSeq && r.ghSlotIdx >= 0) {
            emoteItem.launchedNonSpace.add(r.ghSlotIdx);
            emoteItem.launchedAt.set(r.ghSlotIdx, now);
            emoteItem.lastTouchMs = now;
            if (emoteItem.launchedNonSpace.size >= emoteItem.nonSpaceTotal && !emoteItem.doneAtMs) {
              emoteItem.doneAtMs = now;
            }
            const sp = emoteItem.slotPos.get(r.ghSlotIdx);
            if (sp) originScreen = { x: sp.x, y: sp.y };
          } else if (skillItem && r.ghSpeechSeq && skillItem.speechSeq === r.ghSpeechSeq && r.ghSlotIdx >= 0) {
            const cStart = Number.isFinite(r.ghChunkStart) ? r.ghChunkStart : r.ghSlotIdx;
            const cEnd = Number.isFinite(r.ghChunkEnd) ? r.ghChunkEnd : cStart + 1;
            for (let k = cStart; k < cEnd; k++) {
              skillItem.launchedNonSpace.add(k);
              skillItem.launchedAt.set(k, now);
            }
            skillItem.launchedNonSpace.add(r.ghSlotIdx);
            const sp = skillItem.slotPos.get(r.ghSlotIdx);
            if (sp) originScreen = { x: sp.x, y: sp.y };
          }
          const spinDir = r.id % 2 === 0 ? 1 : -1;
          const spinSpeed =
            r.visual === "girlhead_shriek"
              ? 10.5
              : r.visual === "girlhead_fury"
                ? 11.5
                : r.visual === "girlhead_kiss_big"
                  ? 6.4
                  : r.visual === "girlhead_basic"
                    ? 9.0
                    : 7.4;
          pv = {
            id: r.id,
            startMs: now,
            sx: Number.isFinite(r.ghSx) ? r.ghSx : r.pos.x - r.dir.x * r.traveled,
            sz: Number.isFinite(r.ghSy) ? r.ghSy : r.pos.y - r.dir.y * r.traveled,
            arcSide: Number(r.ghArcSide) || 0,
            originScreen,
            spinDir,
            spinSpeed,
            trail: [],
            seen: stamp,
          };
          this.projViews.set(r.id, pv);
        } else {
          pv.seen = stamp;
        }
      }
    }
    for (const [id, pv] of this.projViews) {
      if (pv.seen !== stamp) this.projViews.delete(id);
    }
  }
  drawGirlheadProjectiles(ctx, frame, anchors, project, viewW, viewH, scale) {
    const projectiles = frame?.state?.projectiles;
    if (!projectiles || projectiles.length === 0) return;
    const now = performance.now();
    const alpha = frame.alpha ?? 1;
    const playerTeam = frame.playerTeam;
    const prevSmooth = ctx.imageSmoothingEnabled;

    for (let i = 0; i < projectiles.length; i++) {
      const r = projectiles[i];
      if (!r || !r.visual || !r.visual.startsWith("girlhead_")) continue;
      const pv = this.projViews.get(r.id);
      if (!pv) continue;

      let wx = r.prevPos.x + (r.pos.x - r.prevPos.x) * alpha;
      let wz = r.prevPos.y + (r.pos.y - r.prevPos.y) * alpha;
      const visible = r.team === playerTeam || frame.fullVision || anchors.pointVisible(wx, wz);
      if (!visible) continue;

      let h0 = 1.65;
      if (anchors.get(r.ownerId, this.a)) {
        h0 = Math.max(1.2, Math.min(2.6, this.a.y + this.a.height * 0.85));
      }
      let wy = h0 * 0.85;
      if (r.targetId >= 0) {
        let tx = wx;
        let tz = wz;
        let ty = 1.05;
        if (anchors.get(r.targetId, this.a2)) {
          tx = this.a2.x;
          tz = this.a2.z;
          ty = this.a2.y + Math.min(this.a2.height * 0.52, 2.8);
        }
        const b = Math.hypot(wx - pv.sx, wz - pv.sz);
        const w = Math.hypot(tx - wx, tz - wz);
        const T = b + w > 0.01 ? b / (b + w) : 1;
        wy = h0 + (ty - h0) * T + (r.visual === "girlhead_kiss" ? 4 * T * (1 - T) * 0.55 : 0);
        if (pv.arcSide !== 0) {
          const dx = tx - pv.sx;
          const dz = tz - pv.sz;
          const dLen = Math.hypot(dx, dz) || 1;
          const curve = Math.sin(Math.min(1, Math.max(0, T)) * Math.PI) * pv.arcSide * 0.42;
          wx += (-dz / dLen) * curve;
          wz += (dx / dLen) * curve;
          wy += Math.sin(Math.min(1, Math.max(0, T)) * Math.PI) * 0.28;
        }
      } else if (r.visual === "girlhead_kiss_big") {
        wy = 1.28 + Math.sin(Math.max(0, (now - pv.startMs) * 0.001) * 10) * 0.1;
      }

      if (!project(wx, wy, wz, this.p)) continue;
      let drawX = this.p.x;
      let drawY = this.p.y;
      const ageSec = Math.max(0, (now - pv.startMs) * 0.001);
      if (pv.originScreen && ageSec < 0.16) {
        const u = ageSec / 0.16;
        const ease = 1 - (1 - u) * (1 - u);
        drawX = pv.originScreen.x + (drawX - pv.originScreen.x) * ease;
        drawY = pv.originScreen.y + (drawY - pv.originScreen.y) * ease;
      }
      if (drawX < -120 || drawX > viewW + 120 || drawY < -120 || drawY > viewH + 120) continue;

      // 实时检查怒容暴击绑定：离开怒容或失效则立即褪去金红暴击光效
      let isCrit = Boolean(r.ghCrit);
      if (r.visual === "girlhead_fury" && isCrit) {
        const ownerU = anchors.unit(r.ownerId);
        if (ownerU && !(ownerU.buffs?.some((b) => b.id === "girlhead_form_fury") && ownerU.buffs?.some((b) => b.id === "girlhead_fury_crit"))) {
          isCrit = false;
        }
      }

      const glyph =
        r.ghGlyph ||
        (r.visual === "girlhead_basic"
          ? ["!", "哈", "♪", "★"][r.id % 4]
          : r.visual === "girlhead_kiss_big"
            ? "♥"
            : r.visual === "girlhead_shriek"
              ? "啊"
              : r.visual === "girlhead_kiss"
                ? "么"
                : r.visual === "girlhead_fury"
                  ? "#"
                  : "碎");

      const sprite = this.getGlyphSprite(glyph, r.visual, isCrit, r.ghEmote || "");
      if (!sprite) continue;

      pv.trail.push({ x: drawX, y: drawY });
      const maxTrail = r.visual === "girlhead_kiss_big" ? 9 : 5;
      if (pv.trail.length > maxTrail) pv.trail.shift();

      const trailColor =
        r.visual === "girlhead_shriek"
          ? "#7aeaff"
          : r.visual === "girlhead_kiss"
            ? "#5cff8a"
            : r.visual === "girlhead_kiss_big"
              ? "#ff74c6"
              : r.visual === "girlhead_fury"
                ? "#ffa62b"
                : "#ffffff";

      for (let ti = 0; ti < pv.trail.length - 1; ti++) {
        const pt = pv.trail[ti];
        const frac = (ti + 1) / pv.trail.length;
        const sq = (r.visual === "girlhead_kiss_big" ? 11.5 : 3.4) * scale * frac;
        ctx.globalAlpha = (r.visual === "girlhead_kiss_big" ? 0.62 : 0.45) * frac;
        ctx.fillStyle = r.visual === "girlhead_kiss_big" && ti % 2 === 0 ? "#ffe65c" : trailColor;
        ctx.fillRect(pt.x - sq * 0.5, pt.y - sq * 0.5, sq, sq);
      }

      const baseSize =
        r.visual === "girlhead_kiss_big"
          ? 84
          : r.visual === "girlhead_shriek"
            ? 28
            : r.visual === "girlhead_fury"
              ? 26
              : r.visual === "girlhead_basic"
                ? 20
                : 24;
      const pop =
        r.visual === "girlhead_kiss_big"
          ? (ageSec < 0.14 ? 0.72 + 0.45 * Math.sin((ageSec / 0.14) * Math.PI * 0.65) : 1 + 0.08 * Math.sin(ageSec * 14))
          : ageSec < 0.14
            ? 0.75 + 0.45 * Math.sin((ageSec / 0.14) * Math.PI * 0.65)
            : 1;
      const drawSize = baseSize * scale * pop;
      const spinAngle =
        r.visual === "girlhead_kiss_big"
          ? Math.sin(ageSec * 8.5) * 0.28
          : ageSec * pv.spinSpeed * pv.spinDir + r.id * 0.9;

      ctx.save();
      if (r.visual === "girlhead_kiss_big") {
        const auraR = drawSize * 0.72;
        const grad = ctx.createRadialGradient(drawX, drawY, drawSize * 0.1, drawX, drawY, auraR);
        grad.addColorStop(0, "rgba(255, 194, 235, 0.78)");
        grad.addColorStop(0.5, "rgba(255, 116, 198, 0.42)");
        grad.addColorStop(1, "rgba(255, 78, 184, 0)");
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(drawX, drawY, auraR, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "rgba(255, 230, 92, 0.78)";
        ctx.lineWidth = Math.max(1.8, 2.4 * scale);
        ctx.beginPath();
        ctx.arc(drawX, drawY, drawSize * (0.48 + 0.06 * Math.sin(ageSec * 16)), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.98;
      ctx.translate(drawX, drawY);
      ctx.rotate(spinAngle);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sprite, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
      ctx.restore();
    }
    ctx.imageSmoothingEnabled = prevSmooth;
  }
  drawSpeechItem(ctx, uid, item, isEmoteLayer, frame, anchors, project, viewW, viewH, scale, heroTops, now, yOffsetPx = 0) {
    const playerTeam = frame.playerTeam;
    const playerId = frame.state.playerId;
    const unit = anchors.unit(uid);
    if (isEmoteLayer && unit && !unit.alive) return -1;

    const elapsed = now - item.startMs;
    const typeDur = item.chars.length * item.charMs;
    let alpha = elapsed < 80 ? Math.max(0.05, elapsed / 80) : 1;
    let fadeT = 0;

    if (isEmoteLayer) {
      if (item.doneAtMs > 0) {
        const doneElapsed = now - item.doneAtMs;
        if (doneElapsed >= 280) return -1;
        fadeT = Math.min(1, doneElapsed / 280);
        alpha = (1 - fadeT) * (1 - fadeT);
      } else if (Number.isFinite(item.holdMs) && item.holdMs < 600000) {
        const idleElapsed = now - (item.lastTouchMs || item.startMs);
        if (idleElapsed >= item.holdMs + item.fadeMs) return -1;
        if (idleElapsed > item.holdMs) {
          fadeT = Math.min(1, (idleElapsed - item.holdMs) / item.fadeMs);
          alpha = (1 - fadeT) * (1 - fadeT);
        }
      }
    } else {
      const holdEnd = typeDur + item.holdMs;
      const totalMs = holdEnd + item.fadeMs;
      if (elapsed >= totalMs) return -1;
      if (elapsed > holdEnd) {
        fadeT = Math.min(1, (elapsed - holdEnd) / item.fadeMs);
        alpha = (1 - fadeT) * (1 - fadeT);
      }
    }
    if (alpha <= 0.015) return 0;

    const ht = heroTops.get(uid);
    let sx = 0;
    let sy = 0;
    if (ht) {
      if (anchors.get(uid, this.a) && this.a.visible) {
        item.wx = this.a.x;
        item.wy = this.a.y + this.a.height + 0.35;
        item.wz = this.a.z;
        item.hasWorld = !0;
      }
      sx = ht.x;
      sy = ht.topY - 4 * scale - yOffsetPx;
      alpha *= ht.fade;
    } else {
      if (!frame.fullVision && unit && unit.alive && unit.team !== playerTeam && !unit.visible[playerTeam]) return 0;
      if (anchors.get(uid, this.a) && this.a.visible) {
        item.wx = this.a.x;
        item.wy = this.a.y + this.a.height + 0.35;
        item.wz = this.a.z;
        item.hasWorld = !0;
      }
      if (!item.hasWorld || !project(item.wx, item.wy, item.wz, this.p)) return 0;
      sx = this.p.x;
      sy = this.p.y - 10 * scale - yOffsetPx;
    }

    sy -= fadeT * 12 * scale;
    if (sx < -180 || sx > viewW + 180 || sy < -100 || sy > viewH + 100) return 0;

    const st = item.style;
    const isGirlhead = st.startsWith("girlhead_");
    const isShriek = st === "girlhead_shriek";
    const isKiss = st === "girlhead_kiss";
    const isFury = st === "girlhead_fury";
    const isChatter = st === "girlhead_chatter";
    const isBasicEmote = st === "girlhead_basic";
    const isInstantText = isEmoteLayer || isBasicEmote;
    const isUlt = item.slot === "ult" || item.tailKind === "ult_surge";
    const isDeath = item.slot === "death" || item.tailKind === "death_fall";
    const isSelf = item.isPlayer || uid === playerId;
    const isEnemy = item.team !== playerTeam;

    const baseFs = isShriek ? 20 : isFury ? 17 : isKiss ? 15 : isChatter ? 14 : isBasicEmote ? 14 : isUlt ? 15 : isSelf ? 14 : 13;
    const fs = Math.round(baseFs * scale * (item.scaleBoost || 1));
    ctx.font = isShriek
      ? `900 ${fs}px "PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif`
      : isKiss
        ? `900 ${fs}px "Comic Sans MS","YouYuan","PingFang SC","Noto Sans SC",sans-serif`
        : `800 ${fs}px "PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif`;

    const rawChar = elapsed / item.charMs;
    const shown = isInstantText
      ? item.chars.length
      : Math.min(item.chars.length, Math.max(1, Math.floor(rawChar) + 1));

    const visLines = [];
    let rem = shown;
    for (const ln of item.lines) {
      if (rem <= 0) break;
      const take = Math.min(rem, ln.length);
      visLines.push(ln.slice(0, take));
      rem -= take;
    }
    if (visLines.length === 0) return 0;

    const lineH = Math.round(fs * (isShriek ? 1.18 : 1.28));
    const lineWidths = visLines.map((ln) => ctx.measureText(ln.join("")).width);
    const maxTextW = Math.max(...lineWidths, fs);
    const textH = Math.round(visLines.length * lineH);

    const bx = Math.max(8 * scale, Math.min(viewW - maxTextW - 8 * scale, Math.round(sx - maxTextW / 2)));
    const by = Math.max(6 * scale, Math.min(viewH - textH - 6 * scale, Math.round(sy - textH)));

    let textFill = isShriek
      ? "#8ceeff"
      : isKiss
        ? "#6eff96"
        : isFury
          ? "#ffa62b"
          : isBasicEmote || isChatter || isGirlhead
            ? "#ffffff"
            : isUlt
              ? "#ffe866"
              : isDeath
                ? "#cfd8e8"
                : isSelf
                  ? "#ffffff"
                  : isEnemy
                    ? "#ffcbc2"
                    : "#d8f0ff";

    const rasterStart = typeDur + Math.max(0, (item.pauseMs || 950) - 320);
    const isRasterized = !isInstantText && isGirlhead && elapsed >= rasterStart;

    ctx.globalAlpha = alpha;

    let globalIdx = 0;
    let nonSpaceIdx = 0;
    ctx.strokeStyle = isShriek ? "#062233" : isKiss ? "#062b12" : isFury ? "#281200" : "rgba(4, 6, 14, 0.96)";
    ctx.lineWidth = Math.max(3.2, (isShriek ? 5.6 : isFury ? 4.8 : 4.0) * scale);
    ctx.fillStyle = textFill;
    for (let li = 0; li < visLines.length; li++) {
      const ln = visLines[li];
      const lw = lineWidths[li];
      let cx = bx + (maxTextW - lw) / 2;
      const cy = by + lineH * li + lineH * 0.5;
      for (let ci = 0; ci < ln.length; ci++) {
        const ch = ln[ci];
        const cw = ctx.measureText(ch).width;
        const isBlank = ch.trim().length === 0;
        const curNs = isBlank ? -1 : nonSpaceIdx++;
        if (curNs >= 0) {
          item.slotPos.set(curNs, { x: cx + cw * 0.5, y: cy });
        }

        if (curNs >= 0 && item.launchedNonSpace?.has(curNs)) {
          const popElapsed = now - (item.launchedAt?.get(curNs) ?? now);
          if (popElapsed < 160) {
            const pFrac = 1 - popElapsed / 160;
            const sq = (4.5 + (1 - pFrac) * 5) * scale;
            ctx.save();
            ctx.globalAlpha = alpha * pFrac * 0.85;
            ctx.fillStyle = isShriek ? "#7aeaff" : isKiss ? "#5cff8a" : isFury ? "#ffa62b" : "#ffffff";
            ctx.fillRect(cx + cw * 0.5 - sq * 0.5, cy - sq * 0.5, sq, sq);
            ctx.restore();
          }
          cx += cw;
          globalIdx++;
          continue;
        }

        const isNewest = !isInstantText && globalIdx === shown - 1 && rawChar < item.chars.length + 0.8;
        let oy = 0;
        let ox = 0;
        let sc = 1;
        let rot = 0;
        if (isNewest) {
          const localT = Math.max(0, Math.min(1, (elapsed - globalIdx * item.charMs) / 95));
          const pulse = Math.sin(localT * Math.PI);
          oy = -pulse * (isUlt || isShriek ? 4.4 : 2.8) * scale;
          sc = 1 + pulse * (isUlt || isShriek ? 0.24 : 0.14);
        }
        if (isShriek) {
          ox += Math.sin(now * 0.055 + globalIdx * 2.3) * 2.4 * scale;
          oy += Math.cos(now * 0.07 + globalIdx * 3.1) * 2.8 * scale;
          rot = Math.sin(now * 0.04 + globalIdx * 1.9) * 0.14;
          sc *= 1 + 0.08 * Math.sin(now * 0.03 + globalIdx);
        } else if (isKiss) {
          oy += Math.sin(now * 0.008 + globalIdx * 0.85) * 2.4 * scale;
          rot = Math.sin(now * 0.006 + globalIdx * 1.1) * 0.09;
        } else if (isFury) {
          ox += Math.sin(now * 0.065 + globalIdx * 2.7) * 1.6 * scale;
          oy += Math.cos(now * 0.06 + globalIdx * 2.1) * 1.5 * scale;
          rot = Math.cos(now * 0.05 + globalIdx) * 0.06;
        } else if (isBasicEmote) {
          oy += Math.sin(now * 0.006 + globalIdx * 0.65) * 1.4 * scale;
        }
        if (isDeath && globalIdx >= item.chars.length - 2) {
          oy += (globalIdx - (item.chars.length - 3)) * 0.9 * scale;
        }

        if (isRasterized && !isBlank) {
          const sprite = this.getGlyphSprite(ch, st, false, item.emote);
          if (sprite) {
            const pulseSc = sc * (1 + 0.08 * Math.sin(now * 0.02 + globalIdx * 0.7));
            const spSize = fs * 1.18 * pulseSc;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.translate(cx + cw / 2 + ox, cy + oy);
            ctx.rotate(rot + Math.sin(now * 0.012 + globalIdx) * 0.06);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(sprite, -spSize * 0.5, -spSize * 0.5, spSize, spSize);
            ctx.restore();
            cx += cw;
            globalIdx++;
            continue;
          }
        }

        if (isShriek) {
          ctx.save();
          ctx.translate(cx + cw / 2 + ox, cy + oy);
          ctx.rotate(rot);
          ctx.scale(sc, sc);
          ctx.fillStyle = "rgba(122, 234, 255, 0.6)";
          ctx.fillText(ch, -cw / 2 + 2.0 * scale, -1.0 * scale);
          ctx.fillStyle = "rgba(210, 250, 255, 0.55)";
          ctx.fillText(ch, -cw / 2 - 2.0 * scale, 1.0 * scale);
          ctx.fillStyle = "#8ceeff";
          ctx.strokeText(ch, -cw / 2, 0);
          ctx.fillText(ch, -cw / 2, 0);
          ctx.restore();
        } else if (sc !== 1 || rot !== 0 || ox !== 0) {
          ctx.save();
          ctx.translate(cx + cw / 2 + ox, cy + oy);
          if (rot !== 0) ctx.rotate(rot);
          if (sc !== 1) ctx.scale(sc, sc);
          ctx.strokeText(ch, -cw / 2, 0);
          ctx.fillText(ch, -cw / 2, 0);
          ctx.restore();
        } else {
          ctx.strokeText(ch, cx, cy + oy);
          ctx.fillText(ch, cx, cy + oy);
        }
        cx += cw;
        globalIdx++;
      }
    }
    return textH;
  }
  draw(ctx, frame, anchors, project, viewW, viewH, scale, heroTops) {
    const now = performance.now();
    this.syncGirlheadProjectiles(frame, now);
    const hasGhProj = this.projViews.size > 0;
    if (this.active.size === 0 && this.emoteActive.size === 0 && !hasGhProj) return;

    ctx.save();
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";

    const drawnHeights = new Map();
    for (const [uid, item] of this.active) {
      const h = this.drawSpeechItem(ctx, uid, item, false, frame, anchors, project, viewW, viewH, scale, heroTops, now, 0);
      if (h < 0) {
        this.active.delete(uid);
      } else if (h > 0) {
        drawnHeights.set(uid, h);
      }
    }

    for (const [uid, item] of this.emoteActive) {
      const baseH = drawnHeights.get(uid) || 0;
      const offset = baseH > 0 ? baseH + 8 * scale : 0;
      const h = this.drawSpeechItem(ctx, uid, item, true, frame, anchors, project, viewW, viewH, scale, heroTops, now, offset);
      if (h < 0) {
        this.emoteActive.delete(uid);
      }
    }

    if (hasGhProj) {
      this.drawGirlheadProjectiles(ctx, frame, anchors, project, viewW, viewH, scale);
    }
    ctx.restore();
  }
  reset() {
    (this.active.clear(), this.emoteActive.clear(), this.projViews.clear());
  }
  dispose() {
    (this.unsub?.(), (this.unsub = null), this.active.clear(), this.emoteActive.clear(), this.projViews.clear(), this.glyphCache.clear());
  }
}

const vz = [],
  Al = { physical: 0, magic: 1, true: 2, crit: 3, heal: 4, gold: 5 },
  bz = [
    // 0 物理伤害：干净利落的暖橙平涂
    { size: 17, top: "#ffb25c", bottom: "#eb6f1c", stroke: "#2b1204", weight: 800, spacing: 0.91 },
    // 1 法术伤害：利落清透的秘法蓝紫
    { size: 17, top: "#a6b8ff", bottom: "#6372f2", stroke: "#141842", weight: 800, spacing: 0.92 },
    // 2 真实伤害：纯白利刃粗黑边
    { size: 18, top: "#ffffff", bottom: "#e4ecf5", stroke: "#0e121a", strokeW: 0.2, weight: 900, spacing: 0.92 },
    // 3 暴击伤害：醒目绯红略斜体（克制尺寸，去掉廉价爆裂特效）
    { size: 21, top: "#ff7252", bottom: "#e02418", stroke: "#2e0804", strokeW: 0.19, weight: 900, italic: !0, spacing: 0.9 },
    // 4 治疗：清爽翠绿
    { size: 16, top: "#82f09e", bottom: "#36c45e", stroke: "#0b2e16", weight: 800, spacing: 0.92 },
    // 5 金币：简洁明金
    { size: 16, top: "#ffe470", bottom: "#e6a818", stroke: "#382204", weight: 800, spacing: 0.92 },
  ],
  Qb = [
    [0, 0],
    [16, -4],
    [-14, -6],
    [22, -2],
    [-20, -4],
    [10, -8],
    [-10, -8],
    [0, -10],
  ],
  Jb = 18,
  _z = 72,
  wz = 0.78,
  Mz = 1.18,
  kz = 8,
  Sz = 2,
  Tz = (n) => {
    const t = n - 1;
    return 1 + t * t * (2.2 * t + 1.2);
  };

class Ez {
  pool = [];
  strips = [];
  dpr = 1;
  stagger = new Map();
  heals = new Map();
  now = 0;
  a = { x: 0, y: 0, z: 0, height: 2, radius: 0.6, visible: !1, opacity: 1, unit: null };
  p = { x: 0, y: 0 };
  text;
  icons;
  team = 0;
  constructor(t, e, s) {
    ((this.text = t), (this.icons = e));
    for (let i = 0; i < _z; i++)
      this.pool.push({
        live: !1,
        style: 0,
        baseStyle: 0,
        text: "",
        sprite: null,
        wx: 0,
        wy: 0,
        wz: 0,
        ox: 0,
        oy: 0,
        dir: 1,
        t: 0,
        life: 1,
        scale: 1,
        alpha: 1,
        crit: !1,
        dot: !1,
        coin: !1,
        src: -1,
        dst: -1,
        amount: 0,
        displayVal: 0,
        last: 0,
        hits: 1,
        sinceHit: 0,
        prio: 2,
        lift: 0,
        liftNow: 0,
      });
    this.setDpr(s);
  }
  setDpr(t) {
    (t === this.dpr && this.strips.length > 0) ||
      ((this.dpr = t), (this.strips = bz.map((e) => new dz(e, t))));
  }
  take() {
    let t = this.pool[0];
    for (const e of this.pool) {
      if (!e.live) return e;
      e.t / e.life > t.t / t.life && (t = e);
    }
    return t;
  }
  spawn(t, e, s, i, a, o, r, l, c) {
    const f = this.a;
    let d = 1.8,
      h = s,
      u = i;
    e.get(t, f) && ((h = f.x), (u = f.z), (d = f.y + Math.min(f.height * 0.62, 3.4)));
    let m = this.stagger.get(t);
    (m || ((m = { t: -9, n: 0 }), this.stagger.set(t, m)),
      (m.n = this.now - m.t < 0.8 ? m.n + 1 : 0),
      (m.t = this.now));
    const x = Qb[m.n % Qb.length];
    if (m.n > 0)
      for (const g of this.pool)
        g.live && g.dst === t && g.hits <= 1 && g.t < g.life * 0.85 && (g.lift += c ? Jb * 1.25 : Jb);
    const p = this.take();
    return (
      (p.live = !0),
      (p.style = a),
      (p.baseStyle = a),
      (p.text = o),
      (p.sprite = null),
      (p.wx = h),
      (p.wy = d),
      (p.wz = u),
      (p.ox = x[0] + 28),
      (p.oy = x[1]),
      (p.dir = m.n % 2 === 0 ? 1 : -1),
      (p.t = 0),
      (p.life = c ? 1.05 : 0.92),
      (p.scale = r),
      (p.alpha = l),
      (p.crit = c),
      (p.dot = !1),
      (p.coin = !1),
      (p.src = -1),
      (p.dst = t),
      (p.amount = 0),
      (p.displayVal = 0),
      (p.last = 0),
      (p.hits = 1),
      (p.sinceHit = 0),
      (p.prio = 2),
      (p.lift = 0),
      (p.liftNow = 0),
      p
    );
  }
  // 连续伤害合并：同来源对同目标的持续伤害或高频连击统一归入同一个稳态老虎机滚动数字
  mergeable(src, dst, baseStyle, isDot) {
    for (const a of this.pool) {
      if (!a.live || a.src !== src || a.dst !== dst || a.sprite || a.coin) continue;
      if (a.baseStyle !== baseStyle) continue;
      const win = isDot || a.dot ? Mz : wz;
      if (a.sinceHit < win) return a;
    }
    return null;
  }
  minorFull(t) {
    let e = 0,
      s = 0;
    for (const i of this.pool) !i.live || i.prio !== 1 || (e++, i.dst === t && s++);
    return e >= kz || s >= Sz;
  }
  hidden(t, e) {
    return t !== void 0 && t.id !== e && t.team !== this.team && !t.visible[this.team];
  }
  handle(t, e, s, i) {
    const a = e.playerId;
    this.team = i === 1 ? 1 : 0;
    for (const o of t)
      switch (o.type) {
        case "damage": {
          if (o.amount < 1) break;
          const r = o.sourceId === a || o.targetId === a,
            l = s.unit(o.targetId);
          if (this.hidden(l, a) || (!r && (l === void 0 || l.kind !== "hero"))) break;
          const isDot = !!o.dot,
            baseStyle = Az(o.dtype),
            c = o.crit && o.dtype !== "true" ? Al.crit : baseStyle,
            f = this.mergeable(o.sourceId, o.targetId, baseStyle, isDot);
          if (f) {
            f.amount += o.amount;
            f.last = o.amount;
            f.hits += 1;
            f.sinceHit = 0;
            if (isDot) f.dot = !0;
            if (o.crit && o.dtype !== "true") {
              f.crit = !0;
              f.style = Al.crit;
            }
            const u = Math.round(f.amount);
            f.text = f.crit ? `${u}!` : String(u);
            f.t = Math.min(f.t, 0.14);
            f.life = Math.min(1.5, 1.0 + Math.min(0.38, f.hits * 0.025));
            break;
          }
          if (!r && this.minorFull(o.targetId)) break;
          const d = Math.round(o.amount),
            h = this.spawn(
              o.targetId,
              s,
              o.pos.x,
              o.pos.y,
              c,
              o.crit && o.dtype !== "true" ? `${d}!` : String(d),
              r ? (isDot ? 0.96 : 1) : 0.74,
              r ? 1 : 0.74,
              o.crit && o.dtype !== "true",
            );
          h &&
            ((h.baseStyle = baseStyle),
            (h.dot = isDot),
            (h.src = o.sourceId),
            (h.amount = o.amount),
            (h.displayVal = o.amount),
            (h.last = o.amount),
            (h.hits = 1),
            (h.sinceHit = 0),
            (h.prio = r ? 2 : 1),
            isDot
              ? ((h.life = 1.08),
                (h.ox = (o.targetId === a && o.sourceId !== a ? -40 : 26)),
                (h.oy = -8))
              : o.targetId === a && o.sourceId !== a && ((h.ox -= 54), (h.dir = -1)));
          break;
        }
        case "heal": {
          const r = this.heals.get(o.targetId);
          r ? (r.sum += o.amount) : this.heals.set(o.targetId, { sum: o.amount, t: this.now });
          break;
        }
        case "gold": {
          if (o.unitId !== a || o.amount < 1) break;
          const r = this.spawn(
            a,
            s,
            o.pos.x,
            o.pos.y,
            Al.gold,
            `+${Math.round(o.amount)}`,
            o.reason === "passive" ? 0.84 : 1,
            1,
            !1,
          );
          r && ((r.coin = !0), (r.life = 1.15), (r.oy -= 24));
          break;
        }
        case "levelUp": {
          if (this.hidden(s.unit(o.unitId), a)) break;
          const r = this.spawn(o.unitId, s, 0, 0, Al.gold, "", 1, 1, !1);
          r &&
            ((r.sprite = this.text.get(`升级 Lv.${o.level}`, 16, "#ffe58a", "rgba(42,24,4,0.92)", 800)),
            (r.life = 1.4),
            (r.oy -= 32));
          break;
        }
      }
  }
  draw(t, e, s, i, a, o, r, l) {
    if (((this.now += e), this.heals.size > 0))
      for (const [d, h] of this.heals) {
        if (this.now - h.t < 0.45) continue;
        this.heals.delete(d);
        const u = i.unit(d);
        if (h.sum >= 15 && u && (d === s.playerId || u.kind === "hero") && !this.hidden(u, s.playerId)) {
          const m = this.spawn(
            d,
            i,
            u.pos.x,
            u.pos.y,
            Al.heal,
            `+${Math.round(h.sum)}`,
            d === s.playerId ? 1 : 0.8,
            1,
            !1,
          );
          m && ((m.ox -= 52), (m.oy -= 14), (m.dir = -1));
        }
      }
    this.stagger.size > 256 && this.stagger.clear();
    const c = this.p,
      f = Math.min(1, e * 14),
      follow = Math.min(1, e * 10);
    for (const d of this.pool) {
      if (!d.live) continue;
      d.t += e;
      d.sinceHit += e;
      // 老虎机数字平滑向上滚动追上真实累计伤害
      if (d.hits > 1 || d.dot) {
        const diff = d.amount - d.displayVal;
        if (diff > 0.01) {
          const step = Math.max(diff * Math.min(1, e * 13.5), Math.min(diff, 70 * e));
          d.displayVal = diff - step < 0.35 ? d.amount : d.displayVal + step;
        } else {
          d.displayVal = d.amount;
        }
        // 持续伤害期间平滑跟随目标位置，不抖动也不甩脱
        if (d.sinceHit < 0.5 && d.dst >= 0 && i.get(d.dst, this.a)) {
          const ty = this.a.y + Math.min(this.a.height * 0.62, 3.4);
          d.wx += (this.a.x - d.wx) * follow;
          d.wy += (ty - d.wy) * follow;
          d.wz += (this.a.z - d.wz) * follow;
        }
      }
      d.liftNow += (d.lift - d.liftNow) * f;
      if (d.t >= d.life) d.live = !1;
    }
    for (let d = 1; d <= 2; d++) this.drawPass(t, d, a, o, r, l, c);
    t.globalAlpha = 1;
  }
  drawPass(t, e, s, i, a, o, r) {
    for (const l of this.pool) {
      if (!l.live || (e === 1) != (l.prio === 1)) continue;
      const c = l.t / l.life;
      if (!s(l.wx, l.wy, l.wz, r) || r.x < -100 || r.x > i + 100 || r.y < -100 || r.y > a + 100) continue;
      const isCombo = l.hits > 1,
        f = 1 - (1 - c) * (1 - c),
        isSmooth = l.style === Al.heal;

      // 连续伤害：位置稳定不抖不晃，数字像老虎机一样平滑滚大，尺寸克制（最高 1.26 倍）
      let d, h, u;
      if (isCombo || l.dot) {
        const grow = 1 + Math.min(0.26, Math.log2(Math.max(1, l.hits)) * 0.085);
        const driftC = Math.max(0, (l.sinceHit - 0.42) / Math.max(0.25, l.life - 0.42));
        d = r.x + l.ox * o;
        h = r.y + (l.oy - 20 - 26 * driftC - l.liftNow * 0.35) * o;
        u = grow;
      } else {
        d = isSmooth ? r.x + l.ox * o : r.x + (l.ox + l.dir * 12 * c) * o;
        h = isSmooth
          ? r.y + (l.oy - 14 - 26 * c - l.liftNow * 0.55) * o
          : r.y + (l.oy - 16 - 34 * f - l.liftNow) * o;
        u = isSmooth
          ? 0.96
          : l.crit
            ? 1.24 - 0.24 * Tz(Math.min(1, l.t / 0.18))
            : 1.12 - 0.12 * Math.min(1, l.t / 0.1);
      }

      const m = l.scale * u * o,
        x = isSmooth
          ? l.alpha * (c < 0.12 ? c / 0.12 : c < 0.68 ? 1 : 1 - (c - 0.68) / 0.32)
          : isCombo || l.dot
            ? l.alpha * (l.sinceHit < 0.52 ? 1 : Math.max(0, 1 - (c - 0.6) / 0.4))
            : l.alpha * (c < 0.62 ? 1 : 1 - (c - 0.62) / 0.38);
      if (x <= 0.01) continue;
      t.globalAlpha = x;

      if (l.sprite) {
        const p = l.sprite.w * m,
          g = l.sprite.h * m;
        t.drawImage(l.sprite.canvas, d - p / 2, h - g / 2, p, g);
      } else {
        const p = this.strips[l.style];
        if (l.coin) {
          const tw = p.measure(l.text) * m;
          this.icons.draw(t, "coin", d - tw / 2 - 8 * m, h, 14 * m);
        }
        if ((isCombo || l.dot) && !l.coin) {
          p.drawRolling(t, l.displayVal, l.amount, l.crit ? "!" : "", d, h, m);
        } else {
          p.draw(t, l.text, d, h, m);
        }
      }
    }
  }
  reset() {
    for (const t of this.pool) t.live = !1;
    (this.stagger.clear(), this.heals.clear());
  }
}

function Az(n) {
  return n === "magic" ? Al.magic : n === "true" ? Al.true : Al.physical;
}

const Rz = Lt(0x46c8ff),
  Cz = Lt(0xff2e42),
  Lz = Lt(0xffb838),
  Iz = Lt(0xff283b),
  i2 = Lt(0xff1428),
  t_ = Lt(0x280c0a),
  KgArrow = Lt(0xffc93c),
  a2 = 6,
  Pz = 2;

class Dz {
  k;
  pointer = -1;
  lock = -1;
  lockId = -1;
  lockAge = 0;
  warn = -1;
  towers = [];
  kgArrows = [];
  facing = 0;
  stamp = 0;
  enabled = !0;
  constructor(t) {
    this.k = t;
  }
  drop(t) {
    this[t] >= 0 && (this.k.decals.release(this[t], 0.15), (this[t] = -1));
    t === "lock" && ((this.lockId = -1), (this.lockAge = 0));
  }
  update(t) {
    const e = this.k,
      s = e.decals,
      i = t.state,
      a = ++this.stamp,
      o = this.enabled && e.anchor(i.playerId) && e.a.unit && e.a.unit.alive ? e.a.unit : null;
    if (!o) {
      (this.drop("pointer"), this.drop("lock"), this.drop("warn"));
      for (const v of this.towers) s.release(v.slot, 0.15);
      this.towers.length = 0;
      for (const v of this.kgArrows) s.release(v.slot, 0.12);
      this.kgArrows.length = 0;
      return;
    }
    const r = e.a.x,
      l = e.a.y,
      c = e.a.z,
      f = e.a.radius,
      d = e.a.height;
    // 移除玩家脚下移动朝向荧光箭头光圈与红雾底斑
    this.pointer >= 0 && this.drop("pointer");
    this.warn >= 0 && this.drop("warn");
    let u = !1;
    if (o.targetId >= 0 && e.anchor(o.targetId) && e.a.visible) {
      const v = e.a.unit;
      if (v && v.team !== o.team) {
        if (this.lock < 0) {
          this.lock = s.hold(Xt.lock, 0.1);
          this.lockId = v.id;
          this.lockAge = 0;
        } else if (this.lockId !== v.id) {
          this.lockId = v.id;
          this.lockAge = 0;
        } else {
          this.lockAge = Math.min(10, this.lockAge + t.dt);
        }
        s.at(this.lock)
          .at(e.a.x, e.a.z)
          .y(0.085)
          .radius(e.a.radius + 0.62)
          .params(this.lockAge, v.team === 2 ? 1 : 0)
          .color(v.team === 2 ? Lz : Cz, v.team === 2 ? 1.12 : 1.24, 0.92)
          .under(W.shadow, 0);
        u = !0;
      }
    }
    u || this.drop("lock");
    let m = null,
      x = null,
      p = 1 / 0,
      g = 1 / 0;
    for (const v of i.units) {
      if ((v.kind !== "tower" && v.kind !== "core") || !v.alive || v.team === o.team) continue;
      const _ = Math.hypot(v.pos.x - o.pos.x, v.pos.y - o.pos.y);
      _ >= v.stats.attackRange + a2 ||
        (_ < p ? ((x = m), (g = p), (m = v), (p = _)) : _ < g && ((x = v), (g = _)));
    }
    for (let v = 0; v < Pz; v++) {
      const _ = v === 0 ? m : x;
      if (!_) break;
      const k = v === 0 ? p : g,
        M = _.stats.attackRange;
      let S = null;
      for (const C of this.towers) C.id === _.id && (S = C);
      (S || ((S = { id: _.id, slot: s.hold(Xt.range, 0.25), seen: a }), this.towers.push(S)), (S.seen = a));
      const b = _.targetId === i.playerId,
        w = k <= M + f,
        T = $I(M + a2, M + a2 - 3, k),
        E = b || w ? i2 : Iz,
        A = b ? 0.88 + 0.12 * Math.sin(e.now * 10) : 1,
        tier = b ? 2 : w ? 1 : 0,
        lum = b ? 1.44 : w ? 1.32 : 1.2;
      if (
        (s
          .at(S.slot)
          .at(_.pos.x, _.pos.y)
          .y(0.08)
          .radius(M)
          .params(1, tier)
          .color(E, lum, T * A * (b ? 0.98 : w ? 0.9 : 0.74))
          .under(t_, 0),
        b && e.anchor(_.id))
      ) {
        let C = e.a.x,
          R = e.a.y + e.a.height * 0.82,
          I = e.a.z;
        e.anchors.attach?.(_.id, "core", e.v) && ((C = e.v.x), (R = e.v.y), (I = e.v.z));
        const P = (e.now % 0.3) / 0.3;
        e.ribbons.line($n.warn, C, R, I, r, l + d * 0.5, c, i2, 0.3 + 0.7 * (1 - P) * (1 - P));
      }
    }
    for (let v = this.towers.length - 1; v >= 0; v--)
      this.towers[v].seen !== a && (s.release(this.towers[v].slot, 0.25), this.towers.splice(v, 1));
    // 袋鼠单王：携带队友外卖时，脚底显示指向对应队友的小箭头
    if (o.heroId === "kangaroo" && Array.isArray(o.kgSlots) && Array.isArray(i.heroes)) {
      for (let ki = 0; ki < o.kgSlots.length; ki++) {
        const sl = o.kgSlots[ki];
        if (!sl || sl.isSelfFallback || sl.state !== "carrying" || sl.ownerId < 0) continue;
        let ally = null;
        for (let hi = 0; hi < i.heroes.length; hi++) {
          if (i.heroes[hi].id === sl.ownerId) {
            ally = i.heroes[hi];
            break;
          }
        }
        if (!ally || !ally.alive) continue;
        const dx = ally.pos.x - o.pos.x,
          dy = ally.pos.y - o.pos.y,
          dist = Math.hypot(dx, dy);
        if (dist <= 0.35) continue;
        const targetAng = Math.atan2(dy, dx);
        let ar = null;
        for (const v of this.kgArrows) if (v.id === ally.id) { ar = v; break; }
        if (!ar) {
          ar = { id: ally.id, slot: s.hold(Xt.pointer, 0.15), ang: targetAng, seen: a };
          this.kgArrows.push(ar);
        } else {
          let da = targetAng - ar.ang;
          da = Math.atan2(Math.sin(da), Math.cos(da));
          ar.ang += da * Math.min(1, t.dt * 18);
          ar.seen = a;
        }
        s
          .at(ar.slot)
          .at(r, c)
          .y(0.078)
          .radius(f + 1.18)
          .rot(ar.ang)
          .params(1, ki * 1.4)
          .color(KgArrow, 1.85, 0.96)
          .under(W.ink, 0.55);
      }
    }
    for (let v = this.kgArrows.length - 1; v >= 0; v--)
      this.kgArrows[v].seen !== a && (s.release(this.kgArrows[v].slot, 0.14), this.kgArrows.splice(v, 1));
  }
  reset() {
    ((this.pointer = -1), (this.lock = -1), (this.lockId = -1), (this.lockAge = 0), (this.warn = -1), (this.towers.length = 0), (this.kgArrows.length = 0));
  }
  dispose() {
    (this.drop("pointer"), this.drop("lock"), this.drop("warn"));
    for (const t of this.towers) this.k.decals.release(t.slot, 0);
    this.towers.length = 0;
    for (const t of this.kgArrows) this.k.decals.release(t.slot, 0);
    this.kgArrows.length = 0;
  }
}

const zz = 2;

function Nz(n) {
  const t = document.createElement("canvas");
  ((t.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;"),
    n.overlayRoot.appendChild(t));
  const e = t.getContext("2d");
  if (!e) throw new Error("2D canvas 不可用");
  let s = 1,
    i = 1,
    a = 1;
  const o = new fz(1),
    r = new uz(1),
    l = new yz(o, r),
    c = new Ez(o, r, 1),
    sp = new HeroSpeechLayer(),
    f = { bars: !0, floaters: !0, marks: !0 },
    d = n.getModule("fx")?.kit,
    h = d ? null : new l8(n),
    u = d ?? h,
    m = new Dz(u),
    x = (k) => m.update(k);
  u.hooks.push(x);
  const p = () => m.reset();
  u.onClear.push(p);
  const g = () => u.anchors,
    y = () => {
      ((i = Math.max(1, n.viewport.width)),
        (a = Math.max(1, n.viewport.height)),
        (s = Math.min(zz, Math.max(1, window.devicePixelRatio || 1))));
      const k = Math.round(i * s),
        M = Math.round(a * s);
      (t.width !== k && (t.width = k),
        t.height !== M && (t.height = M),
        o.setDpr(s),
        r.setDpr(s),
        c.setDpr(s));
    };
  y();
  const v = new Ke(),
    _ = (k, M, S, b) => {
      const w = v.elements,
        T = w[3] * k + w[7] * M + w[11] * S + w[15];
      return T <= 0.05
        ? !1
        : ((b.x = (((w[0] * k + w[4] * M + w[8] * S + w[12]) / T) * 0.5 + 0.5) * i),
          (b.y = (0.5 - ((w[1] * k + w[5] * M + w[9] * S + w[13]) / T) * 0.5) * a),
          !0);
    };
  return {
    name: "overlay",
    update(k) {
      (h && (h.begin(k), h.flush(k)), (i !== n.viewport.width || a !== n.viewport.height) && y());
      const M = n.camera;
      (v.multiplyMatrices(M.projectionMatrix, M.matrixWorldInverse),
        e.setTransform(s, 0, 0, s, 0, 0),
        e.clearRect(0, 0, i, a));
      const S = Math.min(1.4, Math.max(0.7, Math.min(i / 1280, a / 720)));
      (f.bars && l.draw(e, k, g(), _, i, a, S),
        f.floaters && c.draw(e, k.dt, k.state, g(), _, i, a, S),
        f.bars && sp.draw(e, k, g(), _, i, a, S, l.heroTops));
    },
    handleEvents(k, M) {
      f.floaters && c.handle(k, M, g(), n.frame.playerTeam);
    },
    resize: y,
    setVisible(k, M) {
      ((f[k] = M), k === "marks" && (m.enabled = M));
    },
    reset() {
      (l.reset(), c.reset(), sp.reset(), m.reset());
    },
    setAvoid(k) {
      if (!k) {
        l.avoid = null;
        return;
      }
      const M = n.container.getBoundingClientRect();
      l.avoid = k.map((S) => ({
        left: S.left - M.left,
        top: S.top - M.top,
        right: S.right - M.left,
        bottom: S.bottom - M.top,
      }));
    },
    dispose() {
      const k = u.hooks.indexOf(x);
      k >= 0 && u.hooks.splice(k, 1);
      const M = u.onClear.indexOf(p);
      (M >= 0 && u.onClear.splice(M, 1), sp.dispose(), m.dispose(), h?.dispose(), t.remove());
    },
  };
}

const MAP_SCALE = 1.2,
  Fz = 69,
  Uz = 91,
  $t = (n, t) => ({ x: n, y: t }),
  $s = (n, t) => ({ x: Math.round(n * MAP_SCALE * 100) / 100, y: Math.round(t * MAP_SCALE * 100) / 100 }),
  $h = (n) => ({ x: n.y, y: n.x }),
  I0 = (n) => ({ x: -n.y, y: -n.x }),
  Ax = (n) => ({ x: n.x, y: n.y }),
  h8 = (n) => $h(I0(n));

function e_(n) {
  return [Ax, I0, $h, h8].map((t) => n.map(t));
}

const Oz = [
    [$s(-46.5, 35), $s(-42.5, 35), $s(-30.5, 23), $s(-34, 17.5), $s(-46.5, 19)],
    [$s(-46.5, 13), $s(-41.5, 12.5), $s(-41, -11.5), $s(-46.5, -12)],
    [$s(-46.5, -18), $s(-40.5, -18.5), $s(-34, -19.5), $s(-30.5, -23), $s(-46.5, -39)],
    [$s(-26, 18.5), $s(-14, 6.5), $s(-17.5, 3), $s(-29.5, 15)],
    [$s(-14, -6.5), $s(-25, -17.5), $s(-28.5, -14), $s(-17.5, -3)],
    [$s(-36, 6), $s(-30, 7), $s(-24.5, 1.5), $s(-25, -3), $s(-31, -7.5), $s(-36, -6.5)],
  ],
  Bz = [
    [$s(-57.3, -40), $s(-54.6, -40), $s(-54.6, -31), $s(-57.3, -31)],
    [$s(-46.3, 13.6), $s(-42.2, 13.4), $s(-42.2, 18.6), $s(-46.3, 18.6)],
    [$s(-30, 22.5), $s(-26.5, 19), $s(-29, 16.5), $s(-32, 20)],
    [$s(-25.5, -18), $s(-30, -22.5), $s(-32, -20.5), $s(-27.5, -16)],
    [$s(-14, 4), $s(-10.5, 1.2), $s(-10.5, -1.2), $s(-14, -4)],
  ],
  n_ = [$s(-57.3, -57.3), $s(-51, -57.3), $s(-57.3, -51)],
  Hz = [
    {
      monsterType: "frost_golem",
      lowerType: "ember_golem",
      pos: $s(-36.5, 12.5),
      spawns: [$t(0, 0)],
      firstSpawn: 25,
      respawn: 90,
    },
    {
      monsterType: "glimwing",
      lowerType: "skull_buffalo",
      pos: $s(-35, -13),
      spawns: [$t(0, 0.45), $t(-1.3, -0.55), $t(1.3, -0.55)],
      spawnTypes: ["glimwing", "fly_egg", "fly_egg"],
      lowerSpawns: [$t(0, 0)],
      firstSpawn: 25,
      respawn: 55,
    },
    {
      monsterType: "mossback",
      lowerType: "red_mushroom",
      pos: $s(-20.5, 0),
      spawns: [$t(0, 0)],
      firstSpawn: 25,
      respawn: 55,
    },
  ];

function $z() {
  const n = [],
    t = [
      { f: Ax, side: 0, lower: !1 },
      { f: I0, side: 0, lower: !0 },
      { f: $h, side: 1, lower: !1 },
      { f: h8, side: 1, lower: !0 },
    ];
  for (const e of t)
    for (const s of Hz) {
      const i = e.lower && s.lowerType ? s.lowerType : s.monsterType,
        a = e.f(s.pos),
        r = e.lower && s.lowerSpawns ? s.lowerSpawns : s.spawns,
        st = e.lower ? (s.lowerSpawnTypes ?? null) : (s.spawnTypes ?? null);
      n.push({
        id: n.length,
        side: e.side,
        monsterType: i,
        pos: a,
        spawns: r.map((o) => e.f(o)),
        ...(st ? { spawnTypes: st } : {}),
        firstSpawn: s.firstSpawn,
        respawn: s.respawn,
      });
    }
  return (
    n.push({
      id: n.length,
      side: 2,
      monsterType: "abyss_drake",
      pos: $s(-24, -24),
      spawns: [$t(0, 0)],
      firstSpawn: 120,
      respawn: 150,
    }),
    n.push({
      id: n.length,
      side: 2,
      monsterType: "star_colossus",
      pos: $s(24, 24),
      spawns: [$t(0, 0)],
      firstSpawn: 270,
      respawn: 210,
    }),
    n.push({
      id: n.length,
      side: 2,
      monsterType: "gold_clam",
      pos: $s(-55, -55),
      spawns: [$t(0, 0)],
      firstSpawn: 3,
      respawn: 80,
    }),
    n
  );
}

const s_ = [$s(-52, 42), $s(-52, -45), $s(-51, -49), $s(-49, -51), $s(-45, -52), $s(42, -52)],
  Gz = { top: s_, mid: [$s(-43, 43), $s(-36, 36), $s(0, 0), $s(36, -36), $s(43, -43)], bot: s_.map(I0) };

function i_(n) {
  const t = n === 0 ? Ax : $h,
    e = $s(-54, 54),
    s = [$t(0, 0), $t(2.0, 0.7), $t(-0.7, -2.0), $t(1.8, -1.8), $t(3.1, -3.1)];
  return {
    team: n,
    core: t($s(-47, 47)),
    fountain: t(e),
    fountainRadius: 5.4,
    spawns: s.map((i) => t($t(e.x + i.x, e.y + i.y))),
    minionSpawn: { top: t($s(-52, 37)), mid: t($s(-41, 41)), bot: t($s(-37, 52)) },
    area: [$s(-57.5, 32), $s(-39.5, 32), $s(-32, 39.5), $s(-32, 57.5), $s(-57.5, 57.5)].map(t),
  };
}

const a_ = [
  { lane: "top", tier: 3, pos: $s(-48.6, 27) },
  { lane: "top", tier: 2, pos: $s(-55.4, 4) },
  { lane: "top", tier: 1, pos: $s(-48.6, -24) },
  { lane: "mid", tier: 3, pos: $s(-32.4, 27.6) },
  { lane: "mid", tier: 2, pos: $s(-18.6, 23.4) },
  { lane: "mid", tier: 1, pos: $s(-12.9, 8.1) },
  { lane: "bot", tier: 3, pos: I0($s(-48.6, 27)) },
  { lane: "bot", tier: 2, pos: I0($s(-55.4, 4)) },
  { lane: "bot", tier: 1, pos: I0($s(-48.6, -24)) },
];

function Vz() {
  const n = [];
  for (const t of a_) n.push({ team: 0, lane: t.lane, tier: t.tier, pos: t.pos });
  for (const t of a_) n.push({ team: 1, lane: t.lane, tier: t.tier, pos: $h(t.pos) });
  return n;
}

const MAP_STORAGE_KEY = "starfall.maps.v1";
const MAP_ACTIVE_KEY = "starfall.activeMap.v1";

function buildClassicBaseMap() {
  return {
    id: "classic",
    name: "野猪城",
    desc: "1.2倍狂野大峡谷 · 泥浆河道、獠牙荒岩与荒诞图腾",
    builtin: !0,
    bound: Fz,
    half: Uz,
    lanes: {
      top: Gz.top.map((p) => ({ x: p.x, y: p.y })),
      mid: Gz.mid.map((p) => ({ x: p.x, y: p.y })),
      bot: Gz.bot.map((p) => ({ x: p.x, y: p.y })),
    },
    laneWidth: 12,
    bases: [i_(0), i_(1)].map((b) => ({
      team: b.team,
      core: { x: b.core.x, y: b.core.y },
      fountain: { x: b.fountain.x, y: b.fountain.y },
      fountainRadius: b.fountainRadius,
      spawns: b.spawns.map((p) => ({ x: p.x, y: p.y })),
      minionSpawn: {
        top: { x: b.minionSpawn.top.x, y: b.minionSpawn.top.y },
        mid: { x: b.minionSpawn.mid.x, y: b.minionSpawn.mid.y },
        bot: { x: b.minionSpawn.bot.x, y: b.minionSpawn.bot.y },
      },
      area: b.area.map((p) => ({ x: p.x, y: p.y })),
    })),
    towers: Vz().map((t) => ({ team: t.team, lane: t.lane, tier: t.tier, pos: { x: t.pos.x, y: t.pos.y } })),
    walls: Oz.flatMap(e_).map((poly) => poly.map((p) => ({ x: p.x, y: p.y }))),
    bushes: [...Bz.flatMap(e_), n_, n_.map(I0)].map((poly) => poly.map((p) => ({ x: p.x, y: p.y }))),
    camps: $z().map((c) => ({
      ...c,
      pos: { x: c.pos.x, y: c.pos.y },
      spawns: c.spawns.map((p) => ({ x: p.x, y: p.y })),
      ...(c.spawnTypes ? { spawnTypes: c.spawnTypes.slice() } : {}),
    })),
    river: [$s(-52, -52), $s(0, 0), $s(52, 52)],
    riverWidth: 12.72,
    platforms: [],
    ramps: [],
    jumpPads: [],
    conveyors: [],
  };
}

function buildSkyPlateauMap() {
  const base = buildClassicBaseMap();
  base.id = "sky_plateau";
  base.name = "云台机关（立体地形原型）";
  base.desc = "包含高低差平台、上坡斜坡、弹跳板与传送带的对称测试地图";
  base.builtin = !0;
  // 去掉靠近新增中路高台和弹跳路径上的 2 块原野区小墙，让高台+斜坡空间舒展
  base.walls = base.walls.filter((poly) => {
    let cx = 0, cy = 0;
    for (const p of poly) ((cx += p.x), (cy += p.y));
    cx /= poly.length;
    cy /= poly.length;
    return Math.hypot(cx + 15 * MAP_SCALE, cy - 10 * MAP_SCALE) > 5.4 && Math.hypot(cx - 15 * MAP_SCALE, cy + 10 * MAP_SCALE) > 5.4;
  });
  // 对称高低差高台（步行必须走斜坡，位移/弹跳/飞行可直接跃上）
  base.platforms = [
    {
      id: "plat_blue_high",
      label: "蓝侧高台",
      height: 2.1,
      poly: [$s(-23, 4), $s(-11, 4), $s(-9, 14), $s(-21, 16)],
    },
    {
      id: "plat_red_high",
      label: "红侧高台",
      height: 2.1,
      poly: [$s(23, -4), $s(11, -4), $s(9, -14), $s(21, -16)],
    },
  ];
  // 每个高台配两条上坡斜坡（基地侧入口 + 河道侧入口）
  base.ramps = [
    { id: "ramp_b1", from: $s(-26.5, 12), to: $s(-20.5, 11), width: 5.6, h0: 0, h1: 2.1 },
    { id: "ramp_b2", from: $s(-15, -0.5), to: $s(-15, 5.0), width: 5.6, h0: 0, h1: 2.1 },
    { id: "ramp_r1", from: $s(26.5, -12), to: $s(20.5, -11), width: 5.6, h0: 0, h1: 2.1 },
    { id: "ramp_r2", from: $s(15, 0.5), to: $s(15, -5.0), width: 5.6, h0: 0, h1: 2.1 },
  ];
  // 4 块对称弹跳板：两块直飞高台，两块边路奇袭
  base.jumpPads = [
    { id: "pad_b_high", pos: $s(-25, 21), radius: 2.5, target: $s(-15, 10), arcHeight: 5.8, cooldown: 5.0 },
    { id: "pad_r_high", pos: $s(25, -21), radius: 2.5, target: $s(15, -10), arcHeight: 5.8, cooldown: 5.0 },
    { id: "pad_top_flank", pos: $s(-34, -24), radius: 2.4, target: $s(-22, -34), arcHeight: 5.2, cooldown: 6.0 },
    { id: "pad_bot_flank", pos: $s(34, 24), radius: 2.4, target: $s(22, 34), arcHeight: 5.2, cooldown: 6.0 },
  ];
  // 4 条对称传送带：河道加速通道 + 上下路快进带
  base.conveyors = [
    { id: "conv_river_nw", from: $s(-12, -12), to: $s(-24, -24), width: 4.8, speed: 4.8 },
    { id: "conv_river_se", from: $s(12, 12), to: $s(24, 24), width: 4.8, speed: 4.8 },
    { id: "conv_mid_b", from: $s(-28, 28), to: $s(-18, 18), width: 4.6, speed: 4.4 },
    { id: "conv_mid_r", from: $s(28, -28), to: $s(18, -18), width: 4.6, speed: 4.4 },
  ];
  return base;
}

function cloneMapData(m) {
  return JSON.parse(JSON.stringify(m));
}

function normalizeMapData(raw) {
  const base = buildClassicBaseMap();
  if (!raw || typeof raw !== "object") return base;
  const bound = Number.isFinite(raw.bound) ? Math.max(36, Math.min(96, raw.bound)) : base.bound;
  const pt = (p) => ({ x: Number(p?.x) || 0, y: Number(p?.y) || 0 });
  const polyArr = (arr) =>
    Array.isArray(arr)
      ? arr
          .filter((pl) => Array.isArray(pl) && pl.length >= 3)
          .map((pl) => pl.map(pt))
      : [];
  const platforms = Array.isArray(raw.platforms)
    ? raw.platforms
        .filter((p) => p && Array.isArray(p.poly) && p.poly.length >= 3)
        .map((p, idx) => ({
          id: String(p.id || `plat_${idx + 1}`),
          label: String(p.label || `高台 ${idx + 1}`),
          height: Math.max(0.6, Math.min(6, Number(p.height) || 2.0)),
          poly: p.poly.map(pt),
        }))
    : [];
  const ramps = Array.isArray(raw.ramps)
    ? raw.ramps
        .filter((r) => r && r.from && r.to)
        .map((r, idx) => ({
          id: String(r.id || `ramp_${idx + 1}`),
          from: pt(r.from),
          to: pt(r.to),
          width: Math.max(2.0, Math.min(14, Number(r.width) || 4.8)),
          h0: Math.max(0, Math.min(6, Number(r.h0) || 0)),
          h1: Math.max(0.4, Math.min(6, Number(r.h1) || 2.0)),
        }))
    : [];
  const jumpPads = Array.isArray(raw.jumpPads)
    ? raw.jumpPads
        .filter((j) => j && j.pos && j.target)
        .map((j, idx) => ({
          id: String(j.id || `pad_${idx + 1}`),
          pos: pt(j.pos),
          radius: Math.max(1.2, Math.min(6, Number(j.radius) || 2.2)),
          target: pt(j.target),
          arcHeight: Math.max(2.0, Math.min(12, Number(j.arcHeight) || 5.2)),
          cooldown: Math.max(1.0, Math.min(30, Number(j.cooldown) || 5.0)),
        }))
    : [];
  const conveyors = Array.isArray(raw.conveyors)
    ? raw.conveyors
        .filter((c) => c && c.from && c.to)
        .map((c, idx) => ({
          id: String(c.id || `conv_${idx + 1}`),
          from: pt(c.from),
          to: pt(c.to),
          width: Math.max(1.8, Math.min(12, Number(c.width) || 4.2)),
          speed: Math.max(1.0, Math.min(16, Number(c.speed) || 4.6)),
        }))
    : [];
  return {
    id: String(raw.id || `custom_${Date.now()}`),
    name: String(raw.name || "自定义地图").slice(0, 32),
    desc: String(raw.desc || "用户自定义地图").slice(0, 80),
    builtin: !!raw.builtin,
    bound,
    half: bound,
    lanes:
      raw.lanes && Array.isArray(raw.lanes.top) && Array.isArray(raw.lanes.mid) && Array.isArray(raw.lanes.bot)
        ? {
            top: raw.lanes.top.map(pt),
            mid: raw.lanes.mid.map(pt),
            bot: raw.lanes.bot.map(pt),
          }
        : base.lanes,
    laneWidth: Number.isFinite(raw.laneWidth) ? Math.max(5, Math.min(20, raw.laneWidth)) : base.laneWidth,
    bases:
      Array.isArray(raw.bases) && raw.bases.length === 2
        ? raw.bases.map((b, i) => {
            const fb = base.bases[i];
            const ms = b.minionSpawn && typeof b.minionSpawn === "object" ? b.minionSpawn : null;
            return {
              team: i,
              core: pt(b.core || fb.core),
              fountain: pt(b.fountain || fb.fountain),
              fountainRadius: Number.isFinite(b.fountainRadius) ? b.fountainRadius : fb.fountainRadius,
              spawns:
                Array.isArray(b.spawns) && b.spawns.length > 0
                  ? b.spawns.map(pt)
                  : fb.spawns.map((p) => ({ x: p.x, y: p.y })),
              minionSpawn: {
                top: pt(ms?.top || fb.minionSpawn.top),
                mid: pt(ms?.mid || fb.minionSpawn.mid),
                bot: pt(ms?.bot || fb.minionSpawn.bot),
              },
              area: Array.isArray(b.area) && b.area.length >= 3 ? b.area.map(pt) : fb.area,
            };
          })
        : base.bases,
    towers:
      Array.isArray(raw.towers) && raw.towers.length > 0
        ? raw.towers.map((t) => ({
            team: t.team === 1 ? 1 : 0,
            lane: t.lane === "top" || t.lane === "bot" ? t.lane : "mid",
            tier: Math.max(1, Math.min(3, Math.round(Number(t.tier) || 1))),
            pos: pt(t.pos),
          }))
        : base.towers,
    walls: Array.isArray(raw.walls) ? polyArr(raw.walls) : base.walls,
    bushes: Array.isArray(raw.bushes) ? polyArr(raw.bushes) : base.bushes,
    camps:
      Array.isArray(raw.camps) && raw.camps.length > 0
        ? raw.camps.map((c, idx) => {
            const fc = base.camps[idx] || base.camps[0];
            return {
              id: Number.isFinite(c.id) ? c.id : idx,
              side: c.side === 0 || c.side === 1 || c.side === 2 ? c.side : (fc?.side ?? 2),
              monsterType: String(c.monsterType || fc?.monsterType || "mossback"),
              pos: pt(c.pos),
              spawns:
                Array.isArray(c.spawns) && c.spawns.length > 0
                  ? c.spawns.map(pt)
                  : fc?.spawns
                    ? fc.spawns.map((p) => ({ x: p.x, y: p.y }))
                    : [{ x: 0, y: 0 }],
              ...(Array.isArray(c.spawnTypes) && c.spawnTypes.length > 0
                ? { spawnTypes: c.spawnTypes.map(String) }
                : fc?.spawnTypes
                  ? { spawnTypes: fc.spawnTypes.slice() }
                  : {}),
              firstSpawn: Number.isFinite(c.firstSpawn) ? c.firstSpawn : (fc?.firstSpawn ?? 25),
              respawn: Number.isFinite(c.respawn) ? c.respawn : (fc?.respawn ?? 55),
              ...(Number.isFinite(c.leash) ? { leash: c.leash } : {}),
            };
          })
        : base.camps,
    river: Array.isArray(raw.river) && raw.river.length >= 2 ? raw.river.map(pt) : base.river,
    riverWidth: Number.isFinite(raw.riverWidth) ? Math.max(4, Math.min(22, raw.riverWidth)) : base.riverWidth,
    platforms,
    ramps,
    jumpPads,
    conveyors,
  };
}

function readCustomMaps() {
  try {
    const raw = globalThis.localStorage?.getItem(MAP_STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.map((m) => ({ ...normalizeMapData(m), builtin: !1 }));
  } catch {
    return [];
  }
}

function writeCustomMaps(list) {
  try {
    globalThis.localStorage?.setItem(MAP_STORAGE_KEY, JSON.stringify(list));
  } catch {}
}

function listMaps() {
  return [buildClassicBaseMap(), buildSkyPlateauMap(), ...readCustomMaps()];
}

function getMapById(id) {
  if (!id || id === "classic") return buildClassicBaseMap();
  if (id === "sky_plateau") return buildSkyPlateauMap();
  const custom = readCustomMaps().find((m) => m.id === id);
  return custom ? cloneMapData(custom) : buildClassicBaseMap();
}

function saveCustomMap(mapObj) {
  const norm = { ...normalizeMapData(mapObj), builtin: !1 };
  if (norm.id === "classic" || norm.id === "sky_plateau") {
    norm.id = `custom_${Date.now().toString(36)}`;
  }
  const list = readCustomMaps();
  const idx = list.findIndex((m) => m.id === norm.id);
  if (idx >= 0) list[idx] = norm;
  else list.push(norm);
  writeCustomMaps(list);
  return cloneMapData(norm);
}

function deleteCustomMap(id) {
  if (!id || id === "classic" || id === "sky_plateau") return !1;
  const list = readCustomMaps().filter((m) => m.id !== id);
  writeCustomMaps(list);
  if (getActiveMapId() === id) setActiveMapId("classic");
  return !0;
}

function getActiveMapId() {
  try {
    return globalThis.localStorage?.getItem(MAP_ACTIVE_KEY) || "classic";
  } catch {
    return "classic";
  }
}

function setActiveMapId(id) {
  try {
    globalThis.localStorage?.setItem(MAP_ACTIVE_KEY, String(id || "classic"));
  } catch {}
}

function exportMapJson(mapObj) {
  return JSON.stringify(normalizeMapData(mapObj), null, 2);
}

function importMapJson(jsonStr) {
  const parsed = JSON.parse(jsonStr);
  const norm = normalizeMapData(parsed);
  norm.builtin = !1;
  if (norm.id === "classic" || norm.id === "sky_plateau") {
    norm.id = `custom_${Date.now().toString(36)}`;
  }
  return norm;
}

function u8(spec) {
  if (!spec) return buildClassicBaseMap();
  if (typeof spec === "string") return getMapById(spec);
  if (typeof spec === "object") return normalizeMapData(spec);
  return buildClassicBaseMap();
}

function yo(n, t) {
  let e = !1;
  for (let s = 0, i = t.length - 1; s < t.length; i = s++) {
    const a = t[s],
      o = t[i];
    a.y > n.y != o.y > n.y && n.x < ((o.x - a.x) * (n.y - a.y)) / (o.y - a.y) + a.x && (e = !e);
  }
  return e;
}

function Ah(n, t, e) {
  const s = e.x - t.x,
    i = e.y - t.y,
    a = s * s + i * i;
  let o = a > 0 ? ((n.x - t.x) * s + (n.y - t.y) * i) / a : 0;
  return ((o = Math.max(0, Math.min(1, o))), Math.hypot(n.x - (t.x + s * o), n.y - (t.y + i * o)));
}

function p8(n, t) {
  let e = 1 / 0;
  for (let s = 0, i = t.length - 1; s < t.length; i = s++) e = Math.min(e, Ah(n, t[i], t[s]));
  return e;
}

const Fn = -0.13,
  Wz = 0.52,
  mn = 78,
  SHOP_BAY_R = 5.35,
  H1 = { lane: 6, river: 6, solid: 4, base: 6, bush: 3, camp: 6, pad: 6 };

function mapHasShopBay(map) {
  if (!map?.bases?.length) return !1;
  for (let i = 0; i < map.bases.length; i++) {
    const f = map.bases[i]?.fountain;
    if (f && Math.abs(f.x) >= 40 && Math.abs(f.y) >= 40) return !0;
  }
  return !1;
}

function baseShopBayCapsuleDist(map, base, x, y, radius = SHOP_BAY_R) {
  const f = base?.fountain;
  if (!f || Math.abs(f.x) < 40 || Math.abs(f.y) < 40) return -1e9;
  const d = map.bound,
    isBL = f.x < 0,
    ax = f.x,
    ay = f.y,
    bx = isBL ? -d - 1.5 : d + 1.5,
    by = isBL ? d + 1.5 : -d - 1.5,
    vx = bx - ax,
    vy = by - ay,
    len2 = vx * vx + vy * vy || 1,
    t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / len2));
  return radius - Math.hypot(x - (ax + vx * t), y - (ay + vy * t));
}

function shopBayCapsuleDist(map, x, y, radius = SHOP_BAY_R) {
  if (!map?.bases?.length) return -1e9;
  let best = -1e9;
  for (let i = 0; i < map.bases.length; i++) {
    const c = baseShopBayCapsuleDist(map, map.bases[i], x, y, radius);
    if (c > best) best = c;
  }
  return best;
}

function mapOuterBoundDist(map, x, y) {
  const sq = map.bound - Math.max(Math.abs(x), Math.abs(y));
  return Math.max(sq, shopBayCapsuleDist(map, x, y, SHOP_BAY_R));
}

function Bf(n) {
  switch (n) {
    case "abyss_drake":
    case "star_colossus":
      return 5.8;
    case "frost_golem":
    case "ember_golem":
      return 4.0;
    default:
      return 3.1;
  }
}

const Rx = 3.3,
  Sm = 6.6,
  Cx = {
    gold_clam: 3,
    frost_golem: 1,
    ember_golem: 2,
    mossback: 3,
    glimwing: 4,
    fly_egg: 4,
    red_mushroom: 3,
    skull_buffalo: 3,
    abyss_drake: 5,
    star_colossus: 6,
  },
  f3 = 14,
  jz = 2.6,
  $1 = (n, t, e) => {
    const s = Math.min(1, Math.max(0, (e - n) / (t - n)));
    return s * s * (3 - 2 * s);
  };

function o2(n) {
  let t = 1 / 0,
    e = -1 / 0,
    s = 1 / 0,
    i = -1 / 0;
  for (const a of n)
    ((t = Math.min(t, a.x)), (e = Math.max(e, a.x)), (s = Math.min(s, a.y)), (i = Math.max(i, a.y)));
  return { poly: n, minX: t, maxX: e, minY: s, maxY: i };
}

function Er(n, t) {
  const e = p8(n, t);
  return yo(n, t) ? -e : e;
}

class qz {
  map;
  walls;
  bushes;
  bases;
  platforms = [];
  ramps = [];
  jumpPads = [];
  conveyors = [];
  hasElevation = !1;
  riverLine;
  laneSegs = [];
  pads = [];
  tmp = { x: 0, y: 0 };
  constructor(t) {
    ((this.map = t),
      (this.walls = t.walls.map(o2)),
      (this.bushes = t.bushes.map(o2)),
      (this.bases = t.bases.map((l) => o2(l.area))));
    for (const p of t.platforms || []) {
      const box = o2(p.poly);
      this.platforms.push({ ...box, id: p.id, label: p.label, height: Number(p.height) || 2.0 });
    }
    for (const r of t.ramps || []) {
      const dx = r.to.x - r.from.x,
        dy = r.to.y - r.from.y,
        len = Math.hypot(dx, dy) || 1,
        ux = dx / len,
        uy = dy / len,
        nx = -uy,
        ny = ux,
        hw = (Number(r.width) || 4.8) * 0.5;
      const xs = [r.from.x + nx * hw, r.from.x - nx * hw, r.to.x + nx * hw, r.to.x - nx * hw],
        ys = [r.from.y + ny * hw, r.from.y - ny * hw, r.to.y + ny * hw, r.to.y - ny * hw];
      this.ramps.push({
        ...r,
        ux,
        uy,
        nx,
        ny,
        len,
        halfW: hw,
        h0: Number(r.h0) || 0,
        h1: Number(r.h1) || 2.0,
        minX: Math.min(...xs) - 1,
        maxX: Math.max(...xs) + 1,
        minY: Math.min(...ys) - 1,
        maxY: Math.max(...ys) + 1,
      });
    }
    for (const j of t.jumpPads || []) {
      this.jumpPads.push({
        ...j,
        radius: Number(j.radius) || 2.2,
        arcHeight: Number(j.arcHeight) || 5.2,
        cooldown: Number(j.cooldown) || 5.0,
      });
    }
    for (const c of t.conveyors || []) {
      const dx = c.to.x - c.from.x,
        dy = c.to.y - c.from.y,
        len = Math.hypot(dx, dy) || 1,
        ux = dx / len,
        uy = dy / len,
        nx = -uy,
        ny = ux,
        hw = (Number(c.width) || 4.2) * 0.5;
      const xs = [c.from.x + nx * hw, c.from.x - nx * hw, c.to.x + nx * hw, c.to.x - nx * hw],
        ys = [c.from.y + ny * hw, c.from.y - ny * hw, c.to.y + ny * hw, c.to.y - ny * hw];
      this.conveyors.push({
        ...c,
        ux,
        uy,
        nx,
        ny,
        len,
        halfW: hw,
        speed: Number(c.speed) || 4.6,
        minX: Math.min(...xs) - 0.5,
        maxX: Math.max(...xs) + 0.5,
        minY: Math.min(...ys) - 0.5,
        maxY: Math.max(...ys) + 0.5,
      });
    }
    this.hasElevation = this.platforms.length > 0 || this.ramps.length > 0;
    for (const l of Object.values(t.lanes))
      for (let c = 1; c < l.length; c++) this.laneSegs.push([l[c - 1], l[c]]);
    const e = t.river,
      s = e[0],
      i = e[1],
      a = e[e.length - 1],
      o = e[e.length - 2],
      r = (l, c, f) => {
        const d = l.x - c.x,
          h = l.y - c.y,
          u = Math.hypot(d, h) || 1;
        return { x: l.x + (d / u) * f, y: l.y + (h / u) * f };
      };
    this.riverLine = [r(s, i, 40), ...e, r(a, o, 40)];
    for (const l of t.towers) this.pads.push({ pos: l.pos, r: Rx });
    for (const l of t.bases) this.pads.push({ pos: l.core, r: Sm });
    this.hasMidBridge = this.riverDist(0, 0) < -1 && this.laneDist(0, 0) < -1;
  }
  pt(t, e) {
    return ((this.tmp.x = t), (this.tmp.y = e), this.tmp);
  }
  laneDist(t, e) {
    const s = this.pt(t, e);
    let i = 1 / 0;
    for (const a of this.laneSegs) i = Math.min(i, Ah(s, a[0], a[1]));
    return i - this.map.laneWidth / 2;
  }
  riverDist(t, e) {
    const s = this.pt(t, e);
    let i = 1 / 0;
    const a = this.riverLine;
    for (let o = 1; o < a.length; o++) i = Math.min(i, Ah(s, a[o - 1], a[o]));
    return i - this.map.riverWidth / 2;
  }
  wallDist(t, e, s = 8) {
    const i = this.pt(t, e);
    let a = s;
    for (const o of this.walls)
      t < o.minX - a ||
        t > o.maxX + a ||
        e < o.minY - a ||
        e > o.maxY + a ||
        (a = Math.min(a, Er(i, o.poly)));
    return a;
  }
  boundDist(t, e) {
    return mapOuterBoundDist(this.map, t, e);
  }
  solidDist(t, e, s = 8) {
    return Math.min(this.wallDist(t, e, s), this.boundDist(t, e));
  }
  baseDist(t, e, s = 8) {
    const i = this.pt(t, e);
    let a = s;
    for (const o of this.bases)
      t < o.minX - a ||
        t > o.maxX + a ||
        e < o.minY - a ||
        e > o.maxY + a ||
        (a = Math.min(a, Er(i, o.poly)));
    const bay = shopBayCapsuleDist(this.map, t, e, SHOP_BAY_R + 0.5);
    if (bay > -s) a = Math.min(a, -bay);
    return a;
  }
  bushDist(t, e, s = 4) {
    const i = this.pt(t, e);
    let a = s;
    for (const o of this.bushes)
      t < o.minX - a ||
        t > o.maxX + a ||
        e < o.minY - a ||
        e > o.maxY + a ||
        (a = Math.min(a, Er(i, o.poly)));
    return a;
  }
  campDist(t, e) {
    let s = 1 / 0;
    for (const i of this.map.camps) s = Math.min(s, Math.hypot(t - i.pos.x, e - i.pos.y) - Bf(i.monsterType));
    return s;
  }
  padDist(t, e) {
    let s = 1 / 0;
    for (const i of this.pads) s = Math.min(s, Math.hypot(t - i.pos.x, e - i.pos.y) - i.r);
    return s;
  }
  fountainDist(t, e) {
    let s = 1 / 0;
    for (const i of this.map.bases)
      s = Math.min(s, Math.hypot(t - i.fountain.x, e - i.fountain.y) - i.fountainRadius);
    return s;
  }
  rampEval(t, e) {
    for (let i = 0; i < this.ramps.length; i++) {
      const r = this.ramps[i];
      if (t < r.minX || t > r.maxX || e < r.minY || e > r.maxY) continue;
      const rx = t - r.from.x,
        ry = e - r.from.y,
        along = rx * r.ux + ry * r.uy,
        side = Math.abs(rx * r.nx + ry * r.ny);
      if (side <= r.halfW + 0.25 && along >= -0.55 && along <= r.len + 0.55) {
        const u = Math.max(0, Math.min(1, along / r.len));
        return { inside: !0, u, height: r.h0 + (r.h1 - r.h0) * u, ramp: r };
      }
    }
    return null;
  }
  platformHeightAt(t, e) {
    if (this.platforms.length === 0) return 0;
    const p = this.pt(t, e);
    let h = 0;
    for (let i = 0; i < this.platforms.length; i++) {
      const pl = this.platforms[i];
      if (t < pl.minX || t > pl.maxX || e < pl.minY || e > pl.maxY) continue;
      if (yo(p, pl.poly) && pl.height > h) h = pl.height;
    }
    return h;
  }
  elevationAt(t, e) {
    if (!this.hasElevation) return 0;
    const re = this.rampEval(t, e);
    if (re) return re.height;
    return this.platformHeightAt(t, e);
  }
  conveyorAt(t, e) {
    for (let i = 0; i < this.conveyors.length; i++) {
      const c = this.conveyors[i];
      if (t < c.minX || t > c.maxX || e < c.minY || e > c.maxY) continue;
      const rx = t - c.from.x,
        ry = e - c.from.y,
        along = rx * c.ux + ry * c.uy,
        side = Math.abs(rx * c.nx + ry * c.ny);
      if (along >= 0 && along <= c.len && side <= c.halfW) {
        return { vx: c.ux * c.speed, vy: c.uy * c.speed, speed: c.speed, conveyor: c };
      }
    }
    return null;
  }
  jumpPadAt(t, e) {
    for (let i = 0; i < this.jumpPads.length; i++) {
      const j = this.jumpPads[i];
      const dx = t - j.pos.x,
        dy = e - j.pos.y;
      if (dx * dx + dy * dy <= j.radius * j.radius) return j;
    }
    return null;
  }
  midBridgeHeight(t, e) {
    if (!this.hasMidBridge) return null;
    const along = (t - e) * 0.70710678,
      across = (t + e) * 0.70710678,
      aa = Math.abs(along),
      ab = Math.abs(across);
    if (aa > 9.0 || ab > 4.65) return null;
    const u = Math.min(1, aa / 8.8),
      h = 0.56 * Math.pow(Math.max(0, 1 - u * u), 1.15),
      w = (1 - $1(4.15, 4.65, ab)) * (1 - $1(8.55, 9.0, aa));
    return w > 0.005 ? { h, w } : null;
  }
  groundBedHeightAt(t, e) {
    if (this.hasElevation) {
      const elev = this.elevationAt(t, e);
      if (elev > 0.01) return elev;
    }
    const s = this.riverDist(t, e);
    if (s > 0.4) return 0;
    const i = this.hasMidBridge ? 0 : $1(1, -1.5, this.laneDist(t, e));
    return -(Wz * (1 - 0.42 * i)) * $1(0.4, -1.9, s);
  }
  heightAt(t, e) {
    if (this.hasElevation) {
      const elev = this.elevationAt(t, e);
      if (elev > 0.01) return elev;
    }
    const s = this.riverDist(t, e),
      mb = this.midBridgeHeight(t, e);
    if (s > 0.4) return mb ? mb.h * mb.w : 0;
    const i = this.hasMidBridge ? 0 : $1(1, -1.5, this.laneDist(t, e)),
      rh = -(Wz * (1 - 0.42 * i)) * $1(0.4, -1.9, s);
    return mb ? rh + (mb.h - rh) * mb.w : rh;
  }
  inWater(t, e) {
    return this.heightAt(t, e) < Fn && this.boundDist(t, e) > -1;
  }
  clutterOk(t, e, s = 0.3) {
    if (this.hasElevation && (this.elevationAt(t, e) > 0.05 || this.rampEval(t, e))) return !1;
    if (this.conveyorAt(t, e) || this.jumpPadAt(t, e)) return !1;
    return !(
      this.solidDist(t, e) < 0.15 ||
      this.laneDist(t, e) < s ||
      this.riverDist(t, e) < 0.8 ||
      this.baseDist(t, e) < 0.6 ||
      this.padDist(t, e) < 0.5
    );
  }
}

function o_(n, t, e, s, i) {
  const a = t / (mn * 2),
    o = Math.max(0, Math.floor((Math.min(e.x, s.x) - i + mn) * a)),
    r = Math.min(t - 1, Math.ceil((Math.max(e.x, s.x) + i + mn) * a)),
    l = Math.max(0, Math.floor((Math.min(e.y, s.y) - i + mn) * a)),
    c = Math.min(t - 1, Math.ceil((Math.max(e.y, s.y) + i + mn) * a)),
    f = { x: 0, y: 0 };
  for (let d = l; d <= c; d++) {
    f.y = (d + 0.5) / a - mn;
    for (let h = o; h <= r; h++) {
      f.x = (h + 0.5) / a - mn;
      const u = Ah(f, e, s),
        m = d * t + h;
      u < n[m] && (n[m] = u);
    }
  }
}

function r2(n, t, e, s) {
  const i = t / (mn * 2),
    a = Math.max(0, Math.floor((e.minX - s + mn) * i)),
    o = Math.min(t - 1, Math.ceil((e.maxX + s + mn) * i)),
    r = Math.max(0, Math.floor((e.minY - s + mn) * i)),
    l = Math.min(t - 1, Math.ceil((e.maxY + s + mn) * i)),
    c = { x: 0, y: 0 };
  for (let f = r; f <= l; f++) {
    c.y = (f + 0.5) / i - mn;
    for (let d = a; d <= o; d++) {
      c.x = (d + 0.5) / i - mn;
      const h = Er(c, e.poly),
        u = f * t + d;
      h < n[u] && (n[u] = h);
    }
  }
}

function l2(n, t, e, s, i) {
  const a = t / (mn * 2),
    o = Math.max(0, Math.floor((e.x - s - i + mn) * a)),
    r = Math.min(t - 1, Math.ceil((e.x + s + i + mn) * a)),
    l = Math.max(0, Math.floor((e.y - s - i + mn) * a)),
    c = Math.min(t - 1, Math.ceil((e.y + s + i + mn) * a));
  for (let f = l; f <= c; f++) {
    const d = (f + 0.5) / a - mn;
    for (let h = o; h <= r; h++) {
      const u = (h + 0.5) / a - mn,
        m = Math.hypot(u - e.x, d - e.y) - s,
        x = f * t + h;
      m < n[x] && (n[x] = m);
    }
  }
}

function m8(n) {
  const t = Math.hypot(n.x, n.z) || 1;
  return { hx: n.x / t, hz: n.z / t, cot: t / Math.max(0.05, n.y) };
}

function Xz(n, t, map, s) {
  const e = map.bound,
    { hx: i, hz: a, cot: o } = m8(s),
    r = jz * o,
    l = t / (mn * 2),
    c = new Float32Array(t * t).fill(1),
    f = 7;
  for (let h = 0; h < t; h++) {
    const u = (h + 0.5) / l - mn;
    for (let m = 0; m < t; m++) {
      const x = (m + 0.5) / l - mn,
        p = h * t + m,
        g = n[p],
        y = mapOuterBoundDist(map, x, u);
      if (g <= 0 || y < -1 || (g > r + 0.6 && y > r + 0.6)) continue;
      let v = 0;
      for (let _ = 1; _ <= f; _++) {
        const k = (r * _) / f,
          M = x + i * k,
          S = u + a * k;
        let b = 0;
        if (mapOuterBoundDist(map, M, S) < -0.25) S < e - 9 && (b = 1);
        else {
          const w = Math.min(t - 1, Math.max(0, Math.floor((M + mn) * l))),
            T = Math.min(t - 1, Math.max(0, Math.floor((S + mn) * l)));
          b = Math.min(1, Math.max(0, (-n[T * t + w] - 0.05) / 0.3));
        }
        ((b *= 1 - 0.55 * $1(0.55, 1, _ / f)), b > v && (v = b));
      }
      c[p] = 1 - v;
    }
  }
  const d = new Float32Array(t * t);
  for (let h = 0; h < 2; h++) {
    for (let u = 0; u < t; u++)
      for (let m = 0; m < t; m++) {
        const x = Math.max(0, m - 1),
          p = Math.min(t - 1, m + 1);
        d[u * t + m] = (c[u * t + x] + c[u * t + m] + c[u * t + p]) / 3;
      }
    for (let u = 0; u < t; u++) {
      const m = Math.max(0, u - 1),
        x = Math.min(t - 1, u + 1);
      for (let p = 0; p < t; p++) c[u * t + p] = (d[m * t + p] + d[u * t + p] + d[x * t + p]) / 3;
    }
  }
  return c;
}

function Yz(n, t, e) {
  const s = n.b.image,
    i = s.data,
    a = s.width,
    { hx: o, hz: r, cot: l } = m8(e),
    c = a / (mn * 2);
  for (const f of t) {
    const d = f.x - o * f.height * l,
      h = f.z - r * f.height * l,
      u = f.radius,
      m = Math.max(0, Math.floor((d - u + mn) * c)),
      x = Math.min(a - 1, Math.ceil((d + u + mn) * c)),
      p = Math.max(0, Math.floor((h - u + mn) * c)),
      g = Math.min(a - 1, Math.ceil((h + u + mn) * c));
    for (let y = p; y <= g; y++) {
      const v = (y + 0.5) / c - mn;
      for (let _ = m; _ <= x; _++) {
        const k = (_ + 0.5) / c - mn,
          M = Math.hypot(k - d, v - h) / u;
        if (M >= 1) continue;
        const S = 1 - f.strength * (1 - $1(0.55, 1, M)),
          b = (y * a + _) * 4 + 2;
        i[b] = Math.min(i[b], Math.round(255 * S));
      }
    }
  }
  n.b.needsUpdate = !0;
}

function Kz(n, t, e) {
  const s = t * t,
    i = H1,
    a = n.map,
    o = a.laneWidth / 2,
    r = a.riverWidth / 2,
    l = new Float32Array(s).fill(o + i.lane),
    c = new Float32Array(s).fill(r + i.river),
    f = new Float32Array(s).fill(i.solid),
    d = new Float32Array(s).fill(i.base),
    h = new Float32Array(s).fill(i.bush),
    u = new Float32Array(s).fill(i.camp),
    m = new Float32Array(s).fill(i.pad);
  for (const M of Object.values(a.lanes))
    for (let S = 1; S < M.length; S++) o_(l, t, M[S - 1], M[S], o + i.lane);
  const x = n.riverLine;
  for (let M = 1; M < x.length; M++) o_(c, t, x[M - 1], x[M], r + i.river);
  for (const M of n.walls) r2(f, t, M, i.solid);
  for (const M of n.bases) r2(d, t, M, i.base);
  for (const M of n.bushes) r2(h, t, M, i.bush);
  for (const M of a.camps) l2(u, t, M.pos, Bf(M.monsterType), i.camp);
  for (const M of a.towers) l2(m, t, M.pos, Rx, i.pad);
  for (const M of a.bases) l2(m, t, M.core, Sm, i.pad);
  const p = Xz(f, t, a, e),
    g = new Uint8Array(s * 4),
    y = new Uint8Array(s * 4),
    v = (M, S) => Math.min(255, Math.max(0, Math.round((M / S) * 127.5 + 127.5))),
    _ = (mn * 2) / t;
  for (let M = 0; M < t; M++) {
    const S = (M + 0.5) * _ - mn;
    for (let b = 0; b < t; b++) {
      const w = (b + 0.5) * _ - mn,
        T = M * t + b,
        E = T * 4,
        bd = mapOuterBoundDist(a, w, S),
        bayB = -shopBayCapsuleDist(a, w, S, SHOP_BAY_R + 0.5);
      ((g[E] = v(l[T] - o, i.lane)),
        (g[E + 1] = v(c[T] - r, i.river)),
        (g[E + 2] = v(Math.min(f[T], bd), i.solid)),
        (g[E + 3] = v(Math.min(d[T], bayB), i.base)),
        (y[E] = v(h[T], i.bush)),
        (y[E + 1] = v(u[T], i.camp)),
        (y[E + 2] = Math.round(p[T] * 255)),
        (y[E + 3] = v(m[T], i.pad)));
    }
  }
  const k = (M) => {
    const S = new zr(M, t, t, Gs, mi);
    return (
      (S.wrapS = S.wrapT = co),
      (S.minFilter = Ns),
      (S.magFilter = Ns),
      (S.generateMipmaps = !1),
      (S.colorSpace = Ki),
      (S.needsUpdate = !0),
      S
    );
  };
  return { a: k(g), b: k(y) };
}

function yt(n) {
  const t = new Ut(n);
  return [t.r, t.g, t.b];
}

function Pt(n, t, e) {
  return [n[0] + (t[0] - n[0]) * e, n[1] + (t[1] - n[1]) * e, n[2] + (t[2] - n[2]) * e];
}

function Ht(n, t) {
  return [n[0] * t, n[1] * t, n[2] * t];
}

const g8 = (n) => (n < 0 ? 0 : n > 1 ? 1 : n),
  Mn = (n, t, e) => n + (t - n) * e,
  ci = (n, t, e) => {
    const s = g8((e - n) / (t - n));
    return s * s * (3 - 2 * s);
  },
  ep = new dt(),
  cd = new dt(),
  r_ = new Je(),
  Lx = -1,
  Ir = 0,
  li = 1,
  x8 = 2,
  Ix = 3,
  l_ = 5;

function gs(n, t, e = 0.45, s = 0.3) {
  let i = (Math.imul(Math.round(n * 97) | 0, 374761393) ^ Math.imul(Math.round(t * 89) | 0, 668265263)) | 0;
  i = Math.imul(i ^ (i >>> 13), 1274126177);
  const a = ((i ^ (i >>> 16)) >>> 0) / 4294967296;
  return a < e ? li : a < e + s ? x8 : Ix;
}

function Zz(n, t, e) {
  const s = n.geometry,
    i = s.userData.rankEnds;
  if (!i) return;
  const a = i[Math.min(Ix, Math.max(Ir, t)) + 1];
  if ((s.setDrawRange(0, a), !n.castShadow)) return;
  const o = i[0],
    r = Math.max(o, i[Math.min(t, e) + 1]);
  ((n.onBeforeShadow = () => s.setDrawRange(o, r - o)), (n.onAfterShadow = () => s.setDrawRange(0, a)));
}

class Be {
  positions = [];
  normals = [];
  colors = [];
  fx = [];
  indices = [];
  rankRuns = [];
  rank = Ir;
  setRank(t) {
    t !== this.rank && ((this.rank = t), this.rankRuns.push(this.indices.length, t));
  }
  get vertexCount() {
    return this.positions.length / 3;
  }
  get triangleCount() {
    return this.indices.length / 3;
  }
  vertex(t, e, s, i, a = 0, o = 1, r = 0, l = 0, c = 0, f = 0, d = 1) {
    const h = this.positions.length / 3;
    return (
      this.positions.push(t, e, s),
      this.normals.push(a, o, r),
      this.colors.push(i[0], i[1], i[2]),
      this.fx.push(l, c, f, d),
      h
    );
  }
  tri(t, e, s) {
    this.indices.push(t, e, s);
  }
  quad(t, e, s, i) {
    this.indices.push(t, e, s, t, s, i);
  }
  append(t, e, s, i = 1, a = 1, o = !1) {
    const r = t.attributes.position,
      l = t.attributes.normal,
      c = t.attributes.color,
      f = t.attributes.aFx,
      d = this.positions.length / 3;
    r_.getNormalMatrix(e);
    for (let u = 0; u < r.count; u++) {
      (ep.fromBufferAttribute(r, u).applyMatrix4(e),
        this.positions.push(ep.x, ep.y, ep.z),
        l ? cd.fromBufferAttribute(l, u).applyMatrix3(r_).normalize() : cd.set(0, 1, 0),
        this.normals.push(cd.x, cd.y, cd.z));
      const m = c ? c.getX(u) : 1,
        x = c ? c.getY(u) : 1,
        p = c ? c.getZ(u) : 1,
        g = o ? (f ? f.getZ(u) : 0) : 1;
      (s && g > 0
        ? this.colors.push(m * (1 + (s[0] - 1) * g), x * (1 + (s[1] - 1) * g), p * (1 + (s[2] - 1) * g))
        : this.colors.push(m, x, p),
        f ? this.fx.push(f.getX(u) * a, f.getY(u) * i, 0, f.getW(u)) : this.fx.push(0, 0, 0, 1));
    }
    const h = t.index;
    if (h) for (let u = 0; u < h.count; u++) this.indices.push(d + h.getX(u));
    else for (let u = 0; u < r.count; u++) this.indices.push(d + u);
  }
  computeNormals(t = 180) {
    const e = this.positions,
      s = this.indices,
      i = s.length / 3,
      a = new Float32Array(i * 3),
      o = new Float32Array(i * 3);
    for (let y = 0; y < i; y++) {
      const v = s[y * 3] * 3,
        _ = s[y * 3 + 1] * 3,
        k = s[y * 3 + 2] * 3,
        M = e[_] - e[v],
        S = e[_ + 1] - e[v + 1],
        b = e[_ + 2] - e[v + 2],
        w = e[k] - e[v],
        T = e[k + 1] - e[v + 1],
        E = e[k + 2] - e[v + 2],
        A = S * E - b * T,
        C = b * w - M * E,
        R = M * T - S * w,
        I = Math.hypot(A, C, R) || 1;
      ((a[y * 3] = A),
        (a[y * 3 + 1] = C),
        (a[y * 3 + 2] = R),
        (o[y * 3] = A / I),
        (o[y * 3 + 1] = C / I),
        (o[y * 3 + 2] = R / I));
    }
    const r = this.normals;
    if (t >= 180) {
      r.fill(0);
      for (let y = 0; y < i; y++)
        for (let v = 0; v < 3; v++) {
          const _ = s[y * 3 + v] * 3;
          ((r[_] += a[y * 3]), (r[_ + 1] += a[y * 3 + 1]), (r[_ + 2] += a[y * 3 + 2]));
        }
      for (let y = 0; y < r.length; y += 3) {
        const v = Math.hypot(r[y], r[y + 1], r[y + 2]) || 1;
        ((r[y] /= v), (r[y + 1] /= v), (r[y + 2] /= v));
      }
      return;
    }
    const l = e.length / 3,
      c = new Uint32Array(l),
      f = new Map();
    let d = 0;
    for (let y = 0; y < l; y++) {
      const v = `${Math.round(e[y * 3] * 500)},${Math.round(e[y * 3 + 1] * 500)},${Math.round(e[y * 3 + 2] * 500)}`;
      let _ = f.get(v);
      (_ === void 0 && ((_ = d++), f.set(v, _)), (c[y] = _));
    }
    const h = new Uint32Array(d + 1);
    for (let y = 0; y < s.length; y++) h[c[s[y]] + 1]++;
    for (let y = 0; y < d; y++) h[y + 1] += h[y];
    const u = h.slice(0, d),
      m = new Uint32Array(s.length);
    for (let y = 0; y < i; y++) for (let v = 0; v < 3; v++) m[u[c[s[y * 3 + v]]]++] = y;
    const x = Math.cos((t * Math.PI) / 180),
      p = new Array(l),
      g = new Uint8Array(l);
    for (let y = 0; y < i; y++) {
      const v = o[y * 3],
        _ = o[y * 3 + 1],
        k = o[y * 3 + 2];
      for (let M = 0; M < 3; M++) {
        const S = s[y * 3 + M];
        let b = 0,
          w = 0,
          T = 0;
        const E = c[S];
        for (let I = h[E]; I < h[E + 1]; I++) {
          const P = m[I];
          o[P * 3] * v + o[P * 3 + 1] * _ + o[P * 3 + 2] * k < x ||
            ((b += a[P * 3]), (w += a[P * 3 + 1]), (T += a[P * 3 + 2]));
        }
        const A = Math.hypot(b, w, T) || 1;
        ((b /= A), (w /= A), (T /= A));
        let C = p[S];
        C || (C = p[S] = []);
        let R = -1;
        for (let I = 0; I < C.length; I += 4)
          if (C[I + 1] * b + C[I + 2] * w + C[I + 3] * T > 0.9995) {
            R = C[I];
            break;
          }
        (R < 0 &&
          (g[S]
            ? ((R = this.positions.length / 3),
              this.positions.push(e[S * 3], e[S * 3 + 1], e[S * 3 + 2]),
              this.normals.push(0, 0, 0),
              this.colors.push(this.colors[S * 3], this.colors[S * 3 + 1], this.colors[S * 3 + 2]),
              this.fx.push(this.fx[S * 4], this.fx[S * 4 + 1], this.fx[S * 4 + 2], this.fx[S * 4 + 3]))
            : ((g[S] = 1), (R = S)),
          (r[R * 3] = b),
          (r[R * 3 + 1] = w),
          (r[R * 3 + 2] = T),
          C.push(R, b, w, T)),
          (s[y * 3 + M] = R));
      }
    }
  }
  build() {
    const t = new Bn();
    (t.setAttribute("position", new Ae(this.positions, 3)),
      t.setAttribute("normal", new Ae(this.normals, 3)),
      t.setAttribute("color", new Ae(this.colors, 3)));
    const e = new Uint8Array(this.fx.length);
    for (let l = 0; l < e.length; l++) e[l] = Math.round(g8(this.fx[l]) * 255);
    t.setAttribute("aFx", new On(e, 4, !0));
    const s = this.positions.length / 3;
    let i = this.indices;
    const a = i.length,
      o = [0, a, a, a, a],
      r = this.rankRuns;
    if (r.length > 0) {
      const l = Array.from({ length: l_ }, () => []);
      let c = Ir,
        f = 0;
      for (let d = 0; d <= r.length; d += 2) {
        const h = d < r.length ? r[d] : a,
          u = l[Math.min(Ix, Math.max(Lx, c)) + 1];
        for (let m = f; m < h; m++) u.push(i[m]);
        ((f = h), d < r.length && (c = r[d + 1]));
      }
      i = [];
      for (let d = 0; d < l_; d++) {
        for (const h of l[d]) i.push(h);
        o[d] = i.length;
      }
    }
    return (
      (t.userData.rankEnds = o),
      t.setIndex(s > 65535 ? new um(i, 1) : new hm(i, 1)),
      t.computeBoundingBox(),
      t.computeBoundingSphere(),
      t
    );
  }
}

class c_ {
  constructor(t = 32) {
    this.cell = t;
  }
  cell;
  cells = new Map();
  builder(t, e, s) {
    const i = `${Math.floor(t / this.cell)},${Math.floor(e / this.cell)},${s ? 1 : 0}`;
    let a = this.cells.get(i);
    return (a || ((a = new Be()), this.cells.set(i, a)), a);
  }
  add(t, e, s = {}) {
    const i = e.elements,
      a = s.shadow ?? !0,
      o = this.builder(i[12], i[14], a);
    (o.setRank(s.rank ?? (a ? Ir : li)),
      o.append(t, e, s.tint, s.glow ?? 1, s.sway ?? 1, s.maskedTint ?? !1));
  }
  at(t, e, s = !0, i = s ? Ir : li) {
    const a = this.builder(t, e, s);
    return (a.setRank(i), a);
  }
  get triangleCount() {
    let t = 0;
    for (const e of this.cells.values()) t += e.triangleCount;
    return t;
  }
  build(t, e, s, i, a = 0) {
    const o = [];
    for (const [r, l] of this.cells) {
      if (l.vertexCount === 0) continue;
      a > 0 && l.computeNormals(a);
      const c = r.endsWith(",1"),
        f = new Sn(l.build(), c ? t : e);
      ((f.name = `${i}:${r}`),
        (f.castShadow = c),
        (f.receiveShadow = !0),
        (f.matrixAutoUpdate = !1),
        s.add(f),
        o.push(f));
    }
    return (this.cells.clear(), o);
  }
}

function Qz(n) {
  let t = 0;
  for (let e = 0, s = n.length - 1; e < n.length; s = e++) t += n[s].x * n[e].y - n[e].x * n[s].y;
  return t / 2;
}

function xf(n) {
  let t = 0,
    e = 0;
  for (const s of n) ((t += s.x), (e += s.y));
  return { x: t / n.length, y: e / n.length };
}

function Jz(n, t, e, s) {
  const i = Qz(n) < 0 ? [...n].reverse() : [...n],
    a = i.length,
    o = [];
  for (let c = 0; c < a; c++) {
    const f = i[(c + a - 1) % a],
      d = i[c],
      h = i[(c + 1) % a],
      u = f.x - d.x,
      m = f.y - d.y,
      x = h.x - d.x,
      p = h.y - d.y,
      g = Math.hypot(u, m),
      y = Math.hypot(x, p),
      _ = -u * p + m * x > 1e-6,
      k = Math.min(e, g * 0.3, y * 0.3);
    if (!_ || k < 0.05) {
      o.push({ x: d.x, y: d.y });
      continue;
    }
    const M = { x: d.x + (u / g) * k, y: d.y + (m / g) * k },
      S = { x: d.x + (x / y) * k, y: d.y + (p / y) * k };
    for (const b of [0, 0.5, 1]) {
      const w = 1 - b;
      o.push({
        x: w * w * M.x + 2 * w * b * d.x + b * b * S.x,
        y: w * w * M.y + 2 * w * b * d.y + b * b * S.y,
      });
    }
  }
  const r = [];
  let l = 0;
  for (let c = 0; c < o.length; c++) {
    const f = o[c],
      d = o[(c + 1) % o.length],
      h = Math.hypot(d.x - f.x, d.y - f.y),
      u = Math.max(1, Math.round(h / t));
    for (let m = 0; m < u; m++) {
      let x = m / u;
      (m > 0 && (x += (s(l) - 0.5) * (0.5 / u)),
        r.push({ x: f.x + (d.x - f.x) * x, y: f.y + (d.y - f.y) * x }),
        l++);
    }
  }
  return Px(r);
}

function Px(n, t) {
  const e = n.length,
    s = [];
  let i = 0;
  for (let a = 0; a < e; a++) {
    const o = n[(a + e - 1) % e],
      r = n[a],
      l = n[(a + 1) % e];
    let c = r.x - o.x,
      f = r.y - o.y,
      d = l.x - r.x,
      h = l.y - r.y;
    const u = Math.hypot(c, f),
      m = Math.hypot(d, h);
    (u < 1e-6 && ((c = d), (f = h)), m < 1e-6 && ((d = c), (h = f)));
    const x = Math.hypot(c, f) || 1,
      p = Math.hypot(d, h) || 1,
      g = -f / x,
      y = c / x,
      v = -h / p,
      _ = d / p;
    let k = g + v,
      M = y + _;
    const S = Math.hypot(k, M) || 1;
    ((k /= S), (M /= S));
    const b = Math.max(0.35, k * g + M * y);
    (a > 0 && (i += Math.hypot(r.x - n[a - 1].x, r.y - n[a - 1].y)),
      s.push({ x: r.x, z: r.y, nx: k, nz: M, s: i, miter: 1 / b }));
  }
  return s;
}

function y8(n, t, e, s, i, a) {
  const o = t.length,
    r = [];
  for (let c = 0; c < s; c++) {
    const f = [];
    for (let d = 0; d < o; d++) {
      const h = t[d],
        u = i(h, d, c);
      f.push(
        n.vertex(
          h.x + h.nx * u.t,
          u.y,
          h.z + h.nz * u.t,
          u.color,
          0,
          1,
          0,
          0,
          u.glow ?? 0,
          u.tex ?? 0,
          u.ao ?? 1,
        ),
      );
    }
    r.push(f);
  }
  const l = e ? o : o - 1;
  for (let c = 0; c < s - 1; c++) {
    a && n.setRank(a(c));
    for (let f = 0; f < l; f++) {
      const d = (f + 1) % o;
      n.quad(r[c][f], r[c + 1][f], r[c + 1][d], r[c][d]);
    }
  }
  return (a && n.setRank(Ir), r);
}
export { cz, Nz, u8, buildClassicBaseMap, buildSkyPlateauMap, cloneMapData, normalizeMapData, listMaps, getMapById, saveCustomMap, deleteCustomMap, getActiveMapId, setActiveMapId, exportMapJson, importMapJson, yo, Ah, p8, Fn, mn, SHOP_BAY_R, mapHasShopBay, baseShopBayCapsuleDist, shopBayCapsuleDist, mapOuterBoundDist, H1, Bf, Rx, Sm, Cx, f3, Er, qz, Yz, Kz, yt, Pt, Ht, Mn, ci, Lx, Ir, li, x8, gs, Zz, Be, c_, xf, Jz, Px, y8 };
