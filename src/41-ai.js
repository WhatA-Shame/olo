// 41-ai.js — ai｜71 个顶层语句｜52KB
// 对应 game.pretty.js 第 76276–77941 行
// 关键内容：
//   VG                    moveTo
//   WG                    easy
//   uh                    stun
//   D3                    slow
//   nV                    panyue
//   sV                    panyue
//
// 由 tools/split.mjs 自动生成；手改后若重新生成会被覆盖。
import { rn, yr } from './01-audio.js';
import { Nh, Se, lm } from './02-data.js';
import { xo } from './18-core.js';
import { $f, Gf, xG } from './39-ui-7.js';
import { $G, GG, HG, Nm, Oa, Pk, S1, getHeroDpsMod, getUnitAiState, isLethalBlocked } from './40-ui-8.js';
import { getJungleFfaMonsterPoints, isJungleFfa } from './65-minigames.js';
import { doesMonsterMatchPandaRule, getEnemyLockedPandaRules } from './panda-rules.js';

function aiIsCampPandaBanned(state, team, monsterType, me) {
  if (!state?.pandaRules?.length || !me || me.buffs?.some((b) => b.id === "panda_wanted")) return !1;
  const rules = getEnemyLockedPandaRules(state, team);
  for (let i = 0; i < rules.length; i++) {
    if (doesMonsterMatchPandaRule(monsterType, rules[i].attackRule)) return !0;
  }
  return !1;
}
class VG {
  v;
  goalX = 1e9;
  goalY = 1e9;
  checkX = 0;
  checkY = 0;
  checkAt = 0;
  stuckCount = 0;
  moved = !1;
  lastCastAt = -99;
  begin(t) {
    ((this.v = t), (this.moved = !1));
  }
  moveTo(t, e, s = !1) {
    if (this.moved) return;
    const i = this.v,
      a = i.hero;
    if (!s && i.attackWindup()) {
      this.moved = !0;
      return;
    }
    if (((this.moved = !0), Math.hypot(t - a.pos.x, e - a.pos.y) < 0.4)) {
      this.halt();
      return;
    }
    const r = i.time,
      l = i.orderState(),
      c = Math.hypot(t - this.goalX, e - this.goalY) < HG;
    if (l === 2 && c) {
      if (r - this.checkAt >= $G) {
        const f = Math.hypot(a.pos.x - this.checkX, a.pos.y - this.checkY) > GG;
        if (((this.checkAt = r), (this.checkX = a.pos.x), (this.checkY = a.pos.y), f || i.busy()))
          this.stuckCount = 0;
        else if ((this.stuckCount++, this.stuckCount >= 2)) {
          const d = i.rng.range(0, Math.PI * 2);
          (i.command({
            type: "moveTo",
            pos: i.nearestWalkable({ x: a.pos.x + Math.cos(d) * 3, y: a.pos.y + Math.sin(d) * 3 }),
          }),
            (this.goalX = 1e9),
            (this.stuckCount = 0));
        } else i.command({ type: "moveTo", pos: i.nearestWalkable({ x: t, y: e }) });
      }
      return;
    }
    ((this.goalX = t),
      (this.goalY = e),
      (this.checkAt = r),
      (this.checkX = a.pos.x),
      (this.checkY = a.pos.y),
      i.command({ type: "moveTo", pos: { x: t, y: e } }));
  }
  moveDir(t, e, s = !1) {
    if (this.moved) return;
    const i = this.v;
    if (!s && i.attackWindup()) {
      this.moved = !0;
      return;
    }
    ((this.moved = !0), (this.goalX = 1e9), i.command({ type: "move", dir: { x: t, y: e } }));
  }
  attack(t) {
    if (this.moved) return;
    this.moved = !0;
    const e = this.v;
    (e.orderState() === 3 && e.orderTargetId() === t) ||
      ((this.goalX = 1e9), e.command({ type: "attack", targetId: t }));
  }
  halt() {
    if (this.moved) return;
    this.moved = !0;
    const t = this.v;
    (t.orderState() !== 0 && !t.attackWindup() && t.command({ type: "stop" }), (this.goalX = 1e9));
  }
  castAt(t, e) {
    ((this.lastCastAt = this.v.time), this.v.command({ type: "cast", slot: t, pos: { x: e.x, y: e.y } }));
  }
  castDir(t, e, s) {
    ((this.lastCastAt = this.v.time), this.v.command({ type: "cast", slot: t, dir: { x: e, y: s } }));
  }
  castTarget(t, e) {
    ((this.lastCastAt = this.v.time), this.v.command({ type: "cast", slot: t, targetId: e }));
  }
  castSelf(t) {
    ((this.lastCastAt = this.v.time), this.v.command({ type: "cast", slot: t }));
  }
  useItem(t, e = null) {
    this.v.command({ type: "item", index: t, pos: e ? { x: e.x, y: e.y } : null });
  }
  forget() {
    this.goalX = 1e9;
  }
}

const zk = {
  novice: {
    think: 0.4,
    reaction: 0.9,
    aimError: 0.3,
    aimLead: 0,
    dodge: 0.05,
    lastHitError: 0.22,
    lastHitSkip: 0.3,
    aggression: 0.72,
    harass: 0.1,
    dive: !1,
    comboGap: 0.9,
    orbwalk: !1,
    flashKill: 0,
    escapeSense: 0.75,
    focus: 0,
    awareness: 0,
    teamwork: 0.25,
    idleRate: 0.07,
    idleMin: 1,
    idleMax: 2.5,
    gankCooldown: 100,
  },
  easy: {
    think: 0.3,
    reaction: 0.6,
    aimError: 0.2,
    aimLead: 0,
    dodge: 0.15,
    lastHitError: 0.14,
    lastHitSkip: 0.12,
    aggression: 0.8,
    harass: 0.2,
    dive: !1,
    comboGap: 0.6,
    orbwalk: !1,
    flashKill: 0,
    escapeSense: 0.75,
    focus: 0,
    awareness: 0,
    teamwork: 0.4,
    idleRate: 0.035,
    idleMin: 0.7,
    idleMax: 1.8,
    gankCooldown: 70,
  },
  normal: {
    think: 0.16,
    reaction: 0.28,
    aimError: 0.09,
    aimLead: 0.8,
    dodge: 0.6,
    lastHitError: 0.05,
    lastHitSkip: 0.02,
    aggression: 1,
    harass: 0.55,
    dive: !0,
    comboGap: 0.22,
    orbwalk: !0,
    flashKill: 0.45,
    escapeSense: 1,
    focus: 0.6,
    awareness: 0.4,
    teamwork: 0.7,
    idleRate: 0,
    idleMin: 0,
    idleMax: 0,
    gankCooldown: 34,
  },
  hard: {
    think: 0.1,
    reaction: 0.12,
    aimError: 0.03,
    aimLead: 1,
    dodge: 0.85,
    lastHitError: 0.02,
    lastHitSkip: 0,
    aggression: 1.06,
    harass: 0.75,
    dive: !0,
    comboGap: 0.08,
    orbwalk: !0,
    flashKill: 0.9,
    escapeSense: 1.1,
    focus: 1,
    awareness: 0.7,
    teamwork: 1,
    idleRate: 0,
    idleMin: 0,
    idleMax: 0,
    gankCooldown: 30,
  },
};

function WG(n, t) {
  return n === "easy" ? (t === 1 ? "novice" : "easy") : t === 1 ? n : "normal";
}

const jG = {
    panyue: { fleeHp: 0.22, recallHp: 0.33, engage: 0.9, initiator: !0, diveBackline: 0.2, support: !0 },
    chijin: { fleeHp: 0.23, recallHp: 0.34, engage: 0.82, initiator: !0, diveBackline: 0.5, support: !1 },
    niumo: { fleeHp: 0.14, recallHp: 0.25, engage: 0.68, initiator: !0, diveBackline: 0.3, support: !1 },
    xingli: { fleeHp: 0.3, recallHp: 0.38, engage: 1.05, initiator: !1, diveBackline: 0, support: !1 },
    fengling: { fleeHp: 0.3, recallHp: 0.38, engage: 1.05, initiator: !1, diveBackline: 0, support: !1 },
    yeque: { fleeHp: 0.28, recallHp: 0.38, engage: 0.94, initiator: !1, diveBackline: 1.2, support: !1 },
    mushroom: { fleeHp: 0.2, recallHp: 0.3, engage: 0.85, initiator: !0, diveBackline: 0.1, support: !0 },
    xuesong: { fleeHp: 0.24, recallHp: 0.34, engage: 0.84, initiator: !0, diveBackline: 0.85, support: !0 },
    stone: { fleeHp: 0.2, recallHp: 0.32, engage: 0.78, initiator: !0, diveBackline: 0.55, support: !1 },
    scallion: { fleeHp: 0.28, recallHp: 0.36, engage: 1.0, initiator: !1, diveBackline: 0.15, support: !1 },
    paperboy: { fleeHp: 0.1, recallHp: 0.24, engage: 0.72, initiator: !1, diveBackline: 0.15, support: !0 },
    maggot: { fleeHp: 0.28, recallHp: 0.36, engage: 1.0, initiator: !1, diveBackline: 0.1, support: !1 },
    horseman: { fleeHp: 0.2, recallHp: 0.3, engage: 0.84, initiator: !0, diveBackline: 0.55, support: !1 },
    cow: { fleeHp: 0.18, recallHp: 0.3, engage: 0.74, initiator: !0, diveBackline: 0.55, support: !1 },
    monkey: { fleeHp: 0.27, recallHp: 0.36, engage: 0.98, initiator: !1, diveBackline: 0.05, support: !1 },
    slime: { fleeHp: 0.18, recallHp: 0.3, engage: 0.78, initiator: !0, diveBackline: 0.45, support: !1 },
    magnet: { fleeHp: 0.21, recallHp: 0.34, engage: 0.84, initiator: !0, diveBackline: 0.6, support: !1 },
    doll: { fleeHp: 0.36, recallHp: 0.44, engage: 1.08, initiator: !1, diveBackline: 0.06, support: !1 },
    skeleton: { fleeHp: 0.24, recallHp: 0.34, engage: 0.9, initiator: !1, diveBackline: 1.15, support: !1 },
    dungbeetle: { fleeHp: 0.19, recallHp: 0.3, engage: 0.78, initiator: !0, diveBackline: 0.65, support: !1 },
  },
  se = {
    senseRadius: 15,
    allyNear: 10,
    allyFar: 18,
    foeNear: 11,
    foeFar: 18,
    fightHorizon: 5,
    advAllIn: 1.18,
    advPoke: 0.85,
    advFlee: 0.62,
    respectLethal: 0.8,
    advOutgunned: 0.7,
    advPress: 1.08,
    advFightBack: 0.95,
    tradeFatigue: 0.05,
    advPressed: 0.85,
    baseGhostRange: 42,
    baseGhost: 0.75,
    followUp: 0.85,
    waitForEngage: 1.12,
    killSlack: 2.2,
    shakenTime: 4,
    shakenFactor: 1.25,
    fleeHold: 1.4,
    fightHold: 1,
    baseHpReady: 0.92,
    baseManaReady: 0.8,
    healHp: 0.5,
    towerMargin: 1.2,
    minionAggro: 8,
    laneEnd: 270,
    squadTime: 50,
    squadRest: 35,
    lateStart: 570,
    groupMin: 3,
    drakeHeroes: 2,
    drakeLevel: 5,
    colossusHeroes: 3,
    colossusLevel: 8,
    gankSameTarget: 80,
    gankSameLane: 45,
    defendHold: 6,
    regroupBack: 11,
    threatHold: 18,
    massMemory: 25,
    teamTick: 0.8,
    waveclearMana: 0.55,
    groupHarass: 0.3,
    pokeMana: 0.35,
    jungleMana: 0.25,
  },
  J1 = ["s1", "s2", "ult"];

function Nk(n) {
  return n >= 5 ? 0.55 : n > 1 ? 0.75 : 0.85;
}

function Kp(n) {
  return (n.hp + n.shield) * (1 + ((n.stats.armor + n.stats.mr) * 0.5) / 600);
}

function nmStacks(n) {
  for (let t = 0; t < n.buffs.length; t++) if (n.buffs[t].id === "niumo_flame") return n.buffs[t].stacks || 0;
  return 0;
}

function T1(n) {
  const t = n.stats;
  const e = t.ad * t.attackSpeed * (1 + t.critChance * (t.critDamage - 1));
  return n.kind === "hero" ? getHeroDpsMod(n, e) : e;
}

function e6(n, t) {
  const e = se.fightHorizon;
  let s = T1(n) * e * (n.stats.attackRange < 4 ? 0.8 : 1);
  for (let i = 0; i < J1.length; i++) {
    const a = J1[i];
    if (n.skills[a].level <= 0) continue;
    const o = Oa[n.heroId][a].damage;
    if (!o) continue;
    const r = Pk(n, a) * Nk(o.hits);
    s += t(a) ? r : r * 0.2;
  }
  return s;
}

function qG(n) {
  return n <= se.allyNear ? 1 : n >= se.allyFar ? 0 : 1 - (n - se.allyNear) / (se.allyFar - se.allyNear);
}

function XG(n) {
  return n <= se.foeNear ? 1 : n >= se.foeFar ? 0 : 1 - (n - se.foeNear) / (se.foeFar - se.foeNear);
}

function YG(n, t, e) {
  let s = 2 * S1(n, t);
  for (let i = 0; i < J1.length; i++) {
    const a = J1[i];
    if (n.skills[a].level <= 0 || !e(a)) continue;
    const o = Oa[n.heroId][a].damage;
    o && (s += Nm(n, a, t) * Nk(o.hits));
  }
  return s;
}

function n6(n) {
  return n.stats.ad * n.stats.attackSpeed * 1.4 * se.fightHorizon;
}

function KG(n, t, e, s) {
  const i = n * t,
    a = e * s;
  return a <= 1 ? 9 : Math.min(9, Math.sqrt(i / a));
}

function iy(n, t, e, s, i, a) {
  const o = i - e,
    r = a - s,
    l = o * o + r * r;
  if (l < 1e-12) return 0;
  const c = ((n - e) * o + (t - s) * r) / l;
  return c < 0 ? 0 : c > 1 ? 1 : c;
}

function Fk(n, t, e, s, i, a) {
  const o = iy(n, t, e, s, i, a),
    r = e + (i - e) * o - n,
    l = s + (a - s) * o - t;
  return r * r + l * l;
}

class rf {
  pts;
  cum;
  total;
  tx = 1;
  ty = 0;
  lateral = 0;
  constructor(t) {
    ((this.pts = t), (this.cum = [0]));
    for (let e = 1; e < t.length; e++)
      this.cum.push(this.cum[e - 1] + Math.hypot(t[e].x - t[e - 1].x, t[e].y - t[e - 1].y));
    this.total = this.cum[this.cum.length - 1];
  }
  project(t, e) {
    const s = this.pts;
    let i = 1 / 0,
      a = 0;
    for (let o = 1; o < s.length; o++) {
      const r = s[o - 1],
        l = s[o],
        c = iy(t, e, r.x, r.y, l.x, l.y),
        f = r.x + (l.x - r.x) * c - t,
        d = r.y + (l.y - r.y) * c - e,
        h = f * f + d * d;
      h < i && ((i = h), (a = this.cum[o - 1] + (this.cum[o] - this.cum[o - 1]) * c));
    }
    return ((this.lateral = Math.sqrt(i)), a);
  }
  pointAt(t, e) {
    const s = this.pts,
      i = this.cum,
      a = t < 0 ? 0 : t > this.total ? this.total : t;
    let o = 1;
    for (; o < s.length - 1 && i[o] < a;) o++;
    const r = s[o - 1],
      l = s[o],
      c = i[o] - i[o - 1],
      f = c > 1e-9 ? (a - i[o - 1]) / c : 0;
    return (
      (e.x = r.x + (l.x - r.x) * f),
      (e.y = r.y + (l.y - r.y) * f),
      c > 1e-9 && ((this.tx = (l.x - r.x) / c), (this.ty = (l.y - r.y) / c)),
      e
    );
  }
}

const gr = ["top", "mid", "bot"];

function ye(n, t) {
  return Math.hypot(n.x - t.x, n.y - t.y);
}

function ZG(n, t, e) {
  return n < t ? t : n > e ? e : n;
}

function QG(n, t, e, s = 0) {
  const i = n.x - e.pos.x,
    a = n.y - e.pos.y,
    o = Math.hypot(i, a),
    r = t + s;
  return o > e.radius + r
    ? !1
    : o <= r
      ? !0
      : Math.atan2(Math.abs(a * e.dir.x - i * e.dir.y), i * e.dir.x + a * e.dir.y) <=
        e.angle * 0.5 + Math.asin(r / o);
}

function JG(n, t, e, s, i, a, o = 0.4) {
  if (!QG(n, t, e, o)) return !1;
  const r = n.x - e.pos.x,
    l = n.y - e.pos.y,
    c = Math.hypot(r, l),
    f = t + o,
    d = l * e.dir.x - r * e.dir.y,
    h = Math.atan2(Math.abs(d), r * e.dir.x + l * e.dir.y),
    u = e.angle * 0.5 + (c > f ? Math.asin(f / c) : Math.PI),
    m = c * Math.max(0, u - h);
  if (e.radius + f - c < m && c > 0.3) return ((a.x = r / c), (a.y = l / c), !0);
  let p = d >= 0 ? 1 : -1;
  return (
    Math.abs(d) < 0.25 && (p = (s.y - n.y) * e.dir.x - (s.x - n.x) * e.dir.y >= 0 ? 1 : -1),
    (a.x = -e.dir.y * p),
    (a.y = e.dir.x * p),
    (Q2.x = n.x + a.x * 1.6),
    (Q2.y = n.y + a.y * 1.6),
    i(Q2) || ((a.x = -a.x), (a.y = -a.y)),
    !0
  );
}

const Q2 = { x: 0, y: 0 };

class tV {
  paths;
  lateral = 0;
  constructor(t) {
    this.paths = { top: new rf(t.lanes.top), mid: new rf(t.lanes.mid), bot: new rf(t.lanes.bot) };
  }
  total(t) {
    return this.paths[t].total;
  }
  prog(t, e, s, i) {
    const a = this.paths[e],
      o = a.project(s, i);
    return ((this.lateral = a.lateral), t === 0 ? o : a.total - o);
  }
  point(t, e, s, i, a = 0) {
    const o = this.paths[e];
    if ((o.pointAt(t === 0 ? s : o.total - s, i), a !== 0)) {
      const r = t === 0 ? 1 : -1;
      ((i.x += -o.ty * r * a), (i.y += o.tx * r * a));
    }
    return i;
  }
  nearestLane(t, e) {
    let s = "mid",
      i = 1 / 0;
    for (const a of gr) {
      const o = this.paths[a];
      (o.project(t, e), o.lateral < i && ((i = o.lateral), (s = a)));
    }
    return ((this.lateral = i), s);
  }
}

const s6 = new WeakMap();

function eV(n) {
  let t = s6.get(n);
  return (t || ((t = new tV(n)), s6.set(n, t)), t);
}

const Bt = { x: 0, y: 0 },
  lf = { x: 0, y: 0 };

function P3(n, t) {
  for (let e = 0; e < n.buffs.length; e++) if (n.buffs[e].id === t) return !0;
  return !1;
}

function uh(n) {
  let t = 0;
  for (let e = 0; e < n.buffs.length; e++) {
    const s = n.buffs[e];
    (s.id === "stun" || s.id === "airborne" || s.id === "root") && (t = Math.max(t, s.timeLeft));
  }
  return t;
}

function D3(n) {
  return P3(n, "slow");
}

function wn(n, t, e = !1) {
  if (!n.v.skillReady(t)) return !1;
  // 看到敌方金粪球逼近时，非紧急情况(对线/清兵/普通对拼)留着位移与解控/免控技能以应对金球
  if (!e && n.goldAlert && n.heroId !== "dungbeetle") {
    const sk = Se[n.heroId]?.skills?.[t],
      tags = sk && sk.tags;
    if (tags && (tags.includes("dash") || tags.includes("defense"))) return !1;
  }
  return e ? !0 : n.time - n.act.lastCastAt < n.prof.comboGap ? !1 : !n.v.attackWindup();
}

function x0(n, t) {
  return (n.me.mana - n.me.skills[t].cost) / Math.max(1, n.me.stats.maxMana);
}

function _s(n, t, e, s, i) {
  const a = n.me;
  let o = (t.pos.x - t.prevPos.x) / xo,
    r = (t.pos.y - t.prevPos.y) / xo;
  (Math.hypot(o, r) > 12 || uh(t) > 0.05) && ((o = 0), (r = 0));
  let c = e;
  return (
    s > 0 && (c += Math.hypot(t.pos.x - a.pos.x, t.pos.y - a.pos.y) / s),
    (c = Math.min(1, c) * n.prof.aimLead),
    (i.x = t.pos.x + o * c),
    (i.y = t.pos.y + r * c),
    i
  );
}

function $s(n, t, e) {
  const s = n.me,
    i = Math.atan2(e.y - s.pos.y, e.x - s.pos.x) + n.v.rng.range(-1, 1) * n.prof.aimError;
  n.act.castDir(t, Math.cos(i), Math.sin(i));
}

function Bc(n, t, e) {
  const s = n.me,
    a = Math.hypot(e.x - s.pos.x, e.y - s.pos.y) * n.prof.aimError,
    o = n.v.rng.range(0, Math.PI * 2),
    r = n.v.rng.next() * a;
  ((lf.x = e.x + Math.cos(o) * r), (lf.y = e.y + Math.sin(o) * r), n.act.castAt(t, lf));
}

function i6(n, t, e, s) {
  let i = 0;
  for (const a of n.foes) {
    if (a.heroId === "thunderdragon" && a.tdSegs && a.tdSegs.length > 0) {
      // 电光独龙 4 节身体均可独立吃 AOE 伤害：扫到多节时大幅提升 AOE 优先级，龙头(+40%易伤)权重更高
      let vx = (a.pos.x - a.prevPos.x) / xo,
        vy = (a.pos.y - a.prevPos.y) / xo;
      (Math.hypot(vx, vy) > 12 || uh(a) > 0.05) && ((vx = 0), (vy = 0));
      const lead = Math.min(1, s) * n.prof.aimLead;
      for (let si = 0; si < a.tdSegs.length; si++) {
        const sg = a.tdSegs[si];
        if (sg.burrow >= 0.85) continue;
        if (a.rt?.untargetable && si === 0) continue;
        const sr = sg.r ?? sg.hitRadius ?? a.radius;
        if (Math.hypot(sg.x + vx * lead - t.x, sg.y + vy * lead - t.y) <= e + sr * 0.55) {
          i += si === 0 ? 1.35 : 0.9;
        }
      }
      continue;
    }
    (_s(n, a, s, 0, Bt), Math.hypot(Bt.x - t.x, Bt.y - t.y) <= e + a.radius * 0.5 && i++);
  }
  return i;
}

function Zp(n, t, e, s, i, a) {
  const o = n.me;
  _s(n, t, i, 0, a);
  let r = i6(n, a, e, i);
  const l = a.x,
    c = a.y;
  // 若目标或附近敌方是电光独龙，额外评估其外露节段质心与头腹中点，确保 AOE 一网打尽多节身躯
  for (const f of n.foes) {
    if (f.heroId !== "thunderdragon" || !f.tdSegs || f.tdSegs.length === 0) continue;
    let sx = 0,
      sy = 0,
      cnt = 0;
    for (let si = 0; si < f.tdSegs.length; si++) {
      const sg = f.tdSegs[si];
      if (sg.burrow >= 0.85 || (f.rt?.untargetable && si === 0)) continue;
      sx += sg.x;
      sy += sg.y;
      cnt++;
    }
    if (cnt >= 2) {
      const cx = sx / cnt,
        cy = sy / cnt;
      if (Math.hypot(cx - o.pos.x, cy - o.pos.y) <= s) {
        ((lf.x = cx), (lf.y = cy));
        const u = i6(n, lf, e, i);
        u > r && ((r = u), (a.x = cx), (a.y = cy));
      }
      const s0 = f.tdSegs[0],
        s2 = f.tdSegs[2];
      if (s0 && s2 && s0.burrow < 0.85 && !f.rt?.untargetable && s2.burrow < 0.85) {
        const mx = (s0.x + s2.x) * 0.5,
          my = (s0.y + s2.y) * 0.5;
        if (Math.hypot(mx - o.pos.x, my - o.pos.y) <= s) {
          ((lf.x = mx), (lf.y = my));
          const u = i6(n, lf, e, i);
          u > r && ((r = u), (a.x = mx), (a.y = my));
        }
      }
    }
  }
  for (const f of n.foes) {
    if (f === t) continue;
    _s(n, f, i, 0, Bt);
    const d = (l + Bt.x) * 0.5,
      h = (c + Bt.y) * 0.5;
    if (Math.hypot(d - l, h - c) > e * 0.8 || Math.hypot(d - o.pos.x, h - o.pos.y) > s) continue;
    ((lf.x = d), (lf.y = h));
    const u = i6(n, lf, e, i);
    u > r && ((r = u), (a.x = d), (a.y = h));
  }
  return r;
}

function ay(n, t, e) {
  const s = n.me,
    i = t.x - s.pos.x,
    a = t.y - s.pos.y,
    o = Math.hypot(i, a);
  if (o < 0.5) return !1;
  const r = i / o,
    l = a / o;
  for (const c of n.foeMinions) {
    const f = c.pos.x - s.pos.x,
      d = c.pos.y - s.pos.y,
      h = f * r + d * l;
    if (!(h < 0.3 || h > o - 0.3) && Math.abs(f * l - d * r) < e + c.radius) return !0;
  }
  return !1;
}

function Dd(n, t, e) {
  if (n.length === 0) return 0;
  let s = 0,
    i = 0;
  for (const o of n) ((s += o.pos.x), (i += o.pos.y));
  ((e.x = s / n.length), (e.y = i / n.length));
  let a = 0;
  for (const o of n) Math.hypot(o.pos.x - e.x, o.pos.y - e.y) <= t + o.radius && a++;
  return a;
}

function J2(n, t, e, s, i, a) {
  const o = n.me,
    r = Math.hypot(e, s) || 1,
    l = e / r,
    c = s / r;
  let f = 0;
  for (const d of t) {
    if (d.heroId === "thunderdragon" && d.tdSegs && d.tdSegs.length > 0) {
      for (let si = 0; si < d.tdSegs.length; si++) {
        const sg = d.tdSegs[si];
        if (sg.burrow >= 0.85 || (d.rt?.untargetable && si === 0)) continue;
        const sr = sg.r ?? sg.hitRadius ?? d.radius,
          h = sg.x - o.pos.x,
          u = sg.y - o.pos.y,
          m = h * l + u * c;
        m < 0 || m > i + sr || (Math.abs(h * c - u * l) <= a + sr && (f += si === 0 ? 1.3 : 0.85));
      }
      continue;
    }
    const h = d.pos.x - o.pos.x,
      u = d.pos.y - o.pos.y,
      m = h * l + u * c;
    m < 0 || m > i + d.radius || (Math.abs(h * c - u * l) <= a + d.radius && f++);
  }
  return f;
}

function Cl(n, t, e, s) {
  const i = n.me;
  return (
    (Bt.x = i.pos.x + t * s),
    (Bt.y = i.pos.y + e * s),
    n.v.lineClear(i.pos, Bt) ? n.diving || n.v.enemyStructureCovering(Bt, se.towerMargin) === null : !1
  );
}

function Ii(n, t, e) {
  return Nh(Se[n.heroId].skills[t], e, Math.max(1, n.me.skills[t].level));
}

// ── 通用微操原语（沉淀转转光标走A追拉 + 心狠手辣喵精准斩杀范式）──────────
// 1. 被近战贴脸时反方向安全位移拉开（光标 S2 同款）
function tryPeelDash(n, slot, dashDist = 5, triggerDist = 3.5) {
  const e = n.me;
  if (
    wn(n, slot, !0) &&
    n.nearFoe &&
    n.nearFoeD < triggerDist &&
    n.nearFoe.stats.attackRange < 4 &&
    Kd(n, slot, e.pos.x - n.nearFoe.pos.x, e.pos.y - n.nearFoe.pos.y, dashDist)
  ) {
    return !0;
  }
  return !1;
}

// 2. 优势追击残血时前交位移拉进射程（光标优势追点同款，自动跳过有复活/无敌的目标）
function tryChaseDash(n, t, slot, dashDist = 5, opts = {}) {
  const e = n.me;
  if (!wn(n, slot) || !t || !t.alive || isLethalBlocked(t, e, n)) return !1;
  const s = ye(e.pos, t.pos),
    atkR = e.stats.attackRange + t.radius,
    hpR = t.hp / Math.max(1, t.stats.maxHp),
    hpMax = opts.hpMax ?? 0.34,
    minAdv = opts.minAdv ?? 1.2,
    extraRange = opts.extraRange ?? 0.5;
  if (s > atkR + extraRange && s < atkR + dashDist && hpR < hpMax && n.fightAdv >= minAdv) {
    const ox = t.pos.x - e.pos.x,
      oy = t.pos.y - e.pos.y,
      l = Math.hypot(ox, oy) || 1;
    if (Cl(n, ox / l, oy / l, Math.min(dashDist, s))) {
      n.act.castDir(slot, ox / l, oy / l);
      return !0;
    }
  }
  return !1;
}

// 3. 精确税后伤害斩杀施法（心狠手辣喵同款，自动排除无敌/复活替身）
function tryLethalSkill(n, t, slot, opts = {}) {
  const e = n.me;
  if (!t || !t.alive || !wn(n, slot, !!opts.urgent) || isLethalBlocked(t, e, n)) return !1;
  const s = ye(e.pos, t.pos),
    maxR = opts.range ?? 9;
  if (s > maxR) return !1;
  const dmg = Nm(e, slot, t, opts.hits),
    effNeed = (t.hp + t.shield) * (opts.threshold ?? 0.92);
  if (dmg < effNeed) return !1;
  if (opts.safeTower && !n.diving && n.v.enemyStructureCovering(t.pos, 0.5) !== null) return !1;
  if (opts.minAdv !== undefined && n.advantageAt(t.pos.x, t.pos.y) < opts.minAdv) return !1;
  const mode = opts.mode || "dir";
  if (mode === "target") return (n.act.castTarget(slot, t.id), !0);
  if (mode === "self") return (n.act.castSelf(slot), !0);
  _s(n, t, opts.delay ?? 0.08, opts.speed ?? 0, Bt);
  if (opts.checkMinionBlock && ay(n, Bt, opts.blockRadius ?? 0.5)) return !1;
  if (mode === "at") return (Bc(n, slot, Bt), !0);
  return ($s(n, slot, Bt), !0);
}

// 4. 标准预判施法（遵循普攻前摇保护）
function tryLeadSkill(n, t, slot, opts = {}) {
  if (!t || !t.alive || !wn(n, slot, !!opts.urgent)) return !1;
  const s = ye(n.me.pos, t.pos),
    maxR = opts.range ?? 10;
  if (s > maxR) return !1;
  if (opts.manaFloor !== undefined && x0(n, slot) < opts.manaFloor) return !1;
  const mode = opts.mode || "dir";
  if (opts.aoeRadius > 0 && mode === "at") {
    const cnt = Zp(n, t, opts.aoeRadius, maxR, opts.delay ?? 0.2, Bt);
    if (cnt < (opts.minHits ?? 1)) return !1;
    return (Bc(n, slot, Bt), !0);
  }
  _s(n, t, opts.delay ?? 0.1, opts.speed ?? 0, Bt);
  if (opts.checkMinionBlock && ay(n, Bt, opts.blockRadius ?? 0.5)) return !1;
  if (mode === "at") return (Bc(n, slot, Bt), !0);
  return ($s(n, slot, Bt), !0);
}

function holdKeyUltOnRevive(n, t, minOtherNonRevive = 2) {
  if (!t || !t.alive) return !1;
  if (!getUnitAiState(t, n.me, n).reviveReady) return !1;
  let nonReviveNear = 0;
  for (let i = 0; i < n.foes.length; i++) {
    const f = n.foes[i];
    if (f.alive && ye(f.pos, t.pos) <= 5.8 && !getUnitAiState(f, n.me, n).reviveReady) nonReviveNear++;
  }
  return nonReviveNear < minOtherNonRevive;
}

function nV(n, t) {
  const e = n.me,
    s = ye(e.pos, t.pos),
    i = t.hp / t.stats.maxHp;
  const _ai = HERO_AI_HOOKS.get(n.heroId);
  if (_ai?.fight) return !!_ai.fight(n, t, { me: e, dist: s, hpRatio: i });
  switch (n.heroId) {
    case "panyue": {
      if (wn(n, "ult") && s <= 13 && s > 3 && !holdKeyUltOnRevive(n, t, 2)) {
        const a = Oa.panyue.ult,
          o = Zp(n, t, a.aoeRadius, 9.5, a.delay, Bt);
        if (
          (o >= 2 || (o >= 1 && (i < 0.6 || n.fightAdv >= 1.5 || n.friendsNear >= 1))) &&
          (n.diving || n.v.enemyStructureCovering(Bt, 0) === null)
        )
          return (Bc(n, "ult", Bt), !0);
      }
      return wn(n, "s1") && s <= 9.6 && uh(t) < 0.35
        ? (_s(n, t, 0, Ii(n, "s1", "dashSpeed"), Bt), $s(n, "s1", Bt), !0)
        : wn(n, "s2") && (s <= 4.3 + t.radius || (n.hpR < 0.55 && n.heroesOnMe > 0))
          ? (n.act.castSelf("s2"), !0)
          : !1;
    }
    case "chijin": {
      const a = P3(e, "chijin_ember"),
        o = s <= e.stats.attackRange + t.radius + 0.4,
        r = a && o && n.v.attackCooldown() < 0.35 && !P3(e, "chijin_spin");
      if (wn(n, "s2") && s > 3.2 && s <= 8.2) {
        _s(n, t, 0, Ii(n, "s2", "dashSpeed"), Bt);
        const l = Bt.x - e.pos.x,
          c = Bt.y - e.pos.y,
          f = Math.hypot(l, c) || 1;
        if (Cl(n, l / f, c / f, Math.min(5.5, f))) return ($s(n, "s2", Bt), !0);
      }
      if (r) return !1;
      if (wn(n, "ult") && s <= 4.4 && !holdKeyUltOnRevive(n, t, 2)) {
        let l = 0;
        for (const c of n.foes) {
          if (c.heroId === "thunderdragon" && c.tdSegs && c.tdSegs.length > 0) {
            for (let si = 0; si < c.tdSegs.length; si++) {
              const sg = c.tdSegs[si];
              if (sg.burrow < 0.85 && !(c.rt?.untargetable && si === 0) && Math.hypot(e.pos.x - sg.x, e.pos.y - sg.y) <= 4.2 + (sg.r ?? c.radius)) l++;
            }
          } else if (ye(e.pos, c.pos) <= 4.2 + c.radius) l++;
        }
        if (l >= 2 || i < 0.7 || n.fightAdv >= 1.4 || n.hpR < 0.5) return (n.act.castSelf("ult"), !0);
      }
      if (wn(n, "s1") && s <= 5.4) return (_s(n, t, 0.1, 0, Bt), $s(n, "s1", Bt), !0);
      if (wn(n, "s2") && o && !a && i > 0.25 && n.me.skills.s1.cd > 1.5) {
        const l = t.pos.x - e.pos.x,
          c = t.pos.y - e.pos.y,
          f = Math.hypot(l, c) || 1;
        if (Cl(n, l / f, c / f, 5.5)) return (n.act.castDir("s2", l / f, c / f), !0);
      }
      return !1;
    }
    case "xingli": {
      const a = uh(t);
      if (wn(n, "s2") && s <= 12) {
        const o = Oa.xingli.s2;
        if (s < 4.5 && t.stats.attackRange < 4)
          return (
            (Bt.x = (e.pos.x + t.pos.x) * 0.5),
            (Bt.y = (e.pos.y + t.pos.y) * 0.5),
            Bc(n, "s2", Bt),
            !0
          );
        if (
          (Zp(n, t, o.aoeRadius, 9, o.delay, Bt),
          Math.hypot(Bt.x - e.pos.x, Bt.y - e.pos.y) <= 9 + o.aoeRadius * 0.5)
        )
          return (Bc(n, "s2", Bt), !0);
      }
      if (wn(n, "ult") && s <= 15 && !holdKeyUltOnRevive(n, t, 2)) {
        const o = Oa.xingli.ult,
          r = Zp(n, t, o.aoeRadius, 11, o.delay + 0.3, Bt);
        if (r >= 2 || (r >= 1 && (a > 0.2 || D3(t) || i < 0.6 || n.fightAdv >= 1.4)))
          return (Bc(n, "ult", Bt), !0);
      }
      return wn(n, "s1") && s <= 12.2 ? (_s(n, t, 0.08, Ii(n, "s1", "speed"), Bt), $s(n, "s1", Bt), !0) : !1;
    }
    case "fengling": {
      if (
        wn(n, "s2", !0) &&
        n.nearFoe &&
        n.nearFoeD < 3.4 &&
        n.nearFoe.stats.attackRange < 4 &&
        Kd(n, "s2", e.pos.x - n.nearFoe.pos.x, e.pos.y - n.nearFoe.pos.y, 5)
      )
        return !0;
      if (wn(n, "s1") && s <= 13.2) return (_s(n, t, 0.12, Ii(n, "s1", "speed"), Bt), $s(n, "s1", Bt), !0);
      if (wn(n, "ult") && s <= 15 && !holdKeyUltOnRevive(n, t, 2)) {
        const o = Oa.fengling.ult,
          r = Zp(n, t, o.aoeRadius, 11.5, o.delay + 0.3, Bt);
        if (r >= 2 || (r >= 1 && (D3(t) || uh(t) > 0.2 || i < 0.55 || n.fightAdv >= 1.4)))
          return (Bc(n, "ult", Bt), !0);
      }
      if (tryChaseDash(n, t, "s2", 5, { hpMax: 0.3, minAdv: 1.2 })) return !0;
      return !1;
    }
    case "mushroom": {
      if (wn(n, "ult") && s <= 15.5 && s > 4.5 && !holdKeyUltOnRevive(n, t, 2)) {
        const a = Oa.mushroom.ult,
          o = Zp(n, t, a.aoeRadius, 16, a.delay, Bt);
        if (
          (o >= 2 || (o >= 1 && (i < 0.65 || n.fightAdv >= 1.5 || n.friendsNear >= 1))) &&
          (n.diving || n.v.enemyStructureCovering(Bt, 0) === null)
        )
          return (Bc(n, "ult", Bt), !0);
      }
      if (!e5(e, "mushroom_s1_roll") && wn(n, "s1") && s <= 12 && s > 2) {
        _s(n, t, 0, Ii(n, "s1", "dashSpeed"), Bt);
        const a = Bt.x - e.pos.x,
          o = Bt.y - e.pos.y,
          r = Math.hypot(a, o) || 1;
        if (Cl(n, a / r, o / r, Math.min(7, r))) return ($s(n, "s1", Bt), !0);
      }
      if (wn(n, "s2") && s <= 5.8) {
        const a = t.pos.x - e.pos.x,
          o = t.pos.y - e.pos.y,
          r = Math.hypot(a, o) || 1;
        return (n.act.castDir("s2", a / r, o / r), !0);
      }
      return !1;
    }
    case "yeque": {
      if (wn(n, "ult") && s <= 8.4 && t.alive && !isLethalBlocked(t, e, n)) {
        const a = Nm(e, "ult", t),
          o = t.hp + t.shield;
        if (a >= o * 0.9 || (i < 0.45 && a >= o * 0.6 && e.skills.s1.cd > 0.5))
          return (n.act.castTarget("ult", t.id), !0);
      }
      if (wn(n, "s2") && s <= 8.4 && (_s(n, t, 0.06, Ii(n, "s2", "speed"), Bt), s < 4.2 || !ay(n, Bt, 0.5)))
        return ($s(n, "s2", Bt), !0);
      if (wn(n, "s1") && s <= 7.6 && s > 1.2) {
        _s(n, t, 0, Ii(n, "s1", "dashSpeed"), Bt);
        const a = Bt.x - e.pos.x,
          o = Bt.y - e.pos.y,
          r = Math.hypot(a, o) || 1;
        if (Cl(n, a / r, o / r, Math.min(6.5, r + 1))) return ($s(n, "s1", Bt), !0);
      }
      return !1;
    }
    case "xuesong": {
      const hasSand = e5(e, "xuesong_sand"),
        onPole = e5(e, "xuesong_pole"),
        hasScoop = e5(e, "xuesong_scoop");
      if (hasScoop) return xuesongHandleScoop(n);
      if (onPole && wn(n, "s2")) {
        const ally = n.friends.find((f) => ye(f.pos, e.pos) <= 7.5 && f.hp / f.stats.maxHp < 0.75);
        return (Bc(n, "s2", ally ? ally.pos : e.pos), !0);
      }
      if (!hasScoop && wn(n, "ult")) {
        const uTgt = xuesongPickUltTarget(n, !0);
        if (uTgt) {
          n.brain.callFocus(uTgt.id, n.time);
          return (n.act.castTarget("ult", uTgt.id), !0);
        }
      }
      // 有大招且手里握着沙子：先往 6.5~8.5 米的目标脸上一铁锹砸减速致盲，再逼近直接大招颠勺
      if (hasSand && wn(n, "s1") && s <= 8.5) return (Bc(n, "s1", t.pos), !0);
      // 保留 2 技能给大招「抓人+撑篙跳回」连招，只有在低血保命或给残血队友套盾时才单独开
      if (!onPole && wn(n, "s2") && (!wn(n, "ult") || n.hpR < 0.38)) {
        const lowAlly = n.friends.find((f) => ye(f.pos, e.pos) <= 7.2 && f.hp / f.stats.maxHp < 0.45);
        if (n.hpR < 0.38 || lowAlly) return (n.act.castSelf("s2"), !0);
      }
      // 进攻/打架时不要乱挖洞堵自己队友的路
      return !1;
    }
    case "stone": {
      const training = e5(e, "stone_train"),
        hasCorpse = e5(e, "stone_corpse");
      if (hasCorpse && wn(n, "s2") && s <= 7.5) return (Bc(n, "s2", t.pos), !0);
      if (wn(n, "ult") && s <= 11.5 && !holdKeyUltOnRevive(n, t, 2)) {
        const a = Oa.stone.ult,
          o = Zp(n, t, a.aoeRadius, 11.5, a.delay, Bt);
        if (
          (o >= 2 || (o >= 1 && s > 3.2 && (i < 0.68 || n.fightAdv >= 1.15 || n.friendsNear >= 1))) &&
          (n.diving || n.v.enemyStructureCovering(Bt, 0) === null)
        )
          return (Bc(n, "ult", Bt), !0);
      }
      if (!hasCorpse && wn(n, "s2") && s <= 5.5 && t.alive) return (n.act.castTarget("s2", t.id), !0);
      if (training && wn(n, "s1") && (n.hpR < 0.34 || s > 5.8)) return (n.act.castSelf("s1"), !0);
      if (!training && wn(n, "s1") && s <= 2.6 && n.hpR > 0.62 && n.foesNear <= 1) return (n.act.castSelf("s1"), !0);
      return !1;
    }
    case "scallion": {
      if (e5(e, "scallion_beam")) {
        // 大招喷射期间若已经打不到人或快被贴脸秒了，立刻按二段中断大招脱身
        if (wn(n, "ult", !0) && (s > 13.8 || (n.hpR < 0.28 && n.nearFoeD < 4.5) || (n.adv < 0.62 && n.nearFoeD < 4.0)))
          return (n.act.castSelf("ult"), !0);
        n.act.moveTo(t.pos.x, t.pos.y, !0);
        return !0;
      }
      if (wn(n, "s2") && s <= e.stats.attackRange + 2.2) return (n.act.castSelf("s2"), !0);
      if (wn(n, "s1") && s <= 8.5) return (_s(n, t, 0.12, 0, Bt), $s(n, "s1", Bt), !0);
      if (wn(n, "ult") && s <= 14 && !holdKeyUltOnRevive(n, t, 2) && (i < 0.72 || n.foesNear >= 2 || n.fightAdv >= 1.15)) {
        const ang = Math.atan2(e.pos.y - t.pos.y, e.pos.x - t.pos.x),
          idealD = Math.min(7.5, Math.max(3.2, s > 8 ? 5 : 4.2));
        ((Bt.x = t.pos.x + Math.cos(ang) * Math.min(8.5, Math.max(5.5, idealD))),
          (Bt.y = t.pos.y + Math.sin(ang) * Math.min(8.5, Math.max(5.5, idealD))));
        const land = n.v.nearestWalkable(Bt);
        if (ye(e.pos, land) <= 7.5 && (n.diving || n.v.enemyStructureCovering(land, 0) === null))
          return (n.act.castAt("ult", land), !0);
      }
      return !1;
    }
    case "paperboy": {
      let bestUltAlly = null,
        bestUltScore = 0,
        bestCraneAlly = null,
        bestCraneScore = 0;
      for (const a of n.friends) {
        const d = ye(e.pos, a.pos);
        if (d <= 11.2 && a.hp / a.stats.maxHp < 0.92) {
          const sc = (1.2 - a.hp / a.stats.maxHp) * (a.inCombat ? 1.5 : 1);
          if (sc > bestUltScore) {
            bestUltScore = sc;
            bestUltAlly = a;
          }
        }
        if (d <= 10.8) {
          const cc = D3(a) || uh(a) > 0.2,
            low = a.hp / a.stats.maxHp < 0.65;
          if (cc || low) {
            const sc = (cc ? 3 : 0) + (1 - a.hp / a.stats.maxHp);
            if (sc > bestCraneScore) {
              bestCraneScore = sc;
              bestCraneAlly = a;
            }
          }
        }
      }
      if (wn(n, "s1") && (s <= 8.3 || (n.nearFoe !== null && n.nearFoeD <= 8.3)))
        return (n.act.castSelf("s1"), !0);
      if (wn(n, "ult")) {
        if (bestUltAlly && (n.foesNear >= 1 || bestUltAlly.inCombat))
          return (n.act.castTarget("ult", bestUltAlly.id), !0);
        if (s <= 8.6 && (n.heroesOnMe > 0 || n.hpR < 0.78 || t.stats.attackRange < 4))
          return (n.act.castTarget("ult", e.id), !0);
      }
      if (wn(n, "s2") && bestCraneAlly) return (n.act.castTarget("s2", bestCraneAlly.id), !0);
      if (
        wn(n, "s2") &&
        (D3(e) ||
          uh(e) > 0.15 ||
          (t.stats.attackRange < 4 && s < 5.0) ||
          (s > 6.6 && s <= 11 && n.fightAdv >= 0.95))
      )
        return (n.act.castTarget("s2", e.id), !0);
      return !1;
    }
    case "maggot": {
      if (wn(n, "ult") && s <= 13.2) return (_s(n, t, Oa.maggot.ult.delay, 0, Bt), Bc(n, "ult", Bt), !0);
      if (wn(n, "s1") && s <= 8.2 && !e.buffs.some((b) => b.id === "maggot_spray"))
        return (_s(n, t, 0.15, 0, Bt), $s(n, "s1", Bt), !0);
      if (wn(n, "s2") && s <= 9.5) return (n.act.castSelf("s2"), !0);
      return !1;
    }
    case "horseman": {
      const charging = e5(e, "horseman_kick_charge"),
        hasPassive = e5(e, "horseman_charge");
      if (charging) {
        const ch = e.buffs.find((b) => b.id === "horseman_kick_charge"),
          held = ch ? ch.duration - ch.timeLeft : 0.6,
          curRange = 3.0 + Math.min(1, held / 0.9) * 3.8;
        if (wn(n, "s1") && (held >= 0.92 || (s <= curRange - 0.3 && (held >= 0.55 || i < 0.3)))) return ($s(n, "s1", t.pos), !0);
        return !0;
      }
      if (wn(n, "ult") && !holdKeyUltOnRevive(n, t, 2) && (hasPassive || s > 3.8 || n.foesNear >= 2) && s <= 11.5)
        return (n.act.castSelf("ult"), !0);
      if (wn(n, "s2") && (s <= 5.2 || D3(e) || uh(e) > 0.15) && s <= 6.2) return (n.act.castSelf("s2"), !0);
      if (wn(n, "s1") && (!hasPassive || (e.skills?.ult?.level || 0) > 0) && s <= 6.2) return ($s(n, "s1", t.pos), !0);
      return !1;
    }
    case "cow": {
      const kickR = Math.max(4.0, Math.min(13.0, 5.5 + ((e.stats.moveSpeed || 5.5) - 4.5) * 0.95)),
        stompReady = e5(e, "cow_stomp_ready"),
        exhausted = e5(e, "cow_exhaust");
      if (e5(e, "cow_squat") && wn(n, "s1")) return (n.act.castSelf("s1"), !0);
      if (stompReady && wn(n, "ult") && s <= 4.8) return (n.act.castSelf("ult"), !0);
      // 力竭了也不怂：团战/接战直接开大解力竭+拉满移速，立刻接飞踢冲进人群连环跺脚
      if (!stompReady && wn(n, "ult") && exhausted && s <= 12.0 && !holdKeyUltOnRevive(n, t, 2))
        return (n.act.castSelf("ult"), !0);
      // 满血也能主动飞踢进来直接开大开团
      if (wn(n, "s2") && s <= kickR + t.radius) return (n.act.castTarget("s2", t.id), !0);
      if (!stompReady && wn(n, "ult") && !holdKeyUltOnRevive(n, t, 2) && (s <= 6.2 || (n.foesNear >= 2 && s <= 9.5) || (n.friendsNear >= 1 && s <= 8.5)))
        return (n.act.castSelf("ult"), !0);
      if (!e5(e, "cow_squat") && !exhausted && wn(n, "s1") && s <= 2.8 && n.hpR > 0.72 && n.foesNear <= 1 && !wn(n, "ult"))
        return (n.act.castSelf("s1"), !0);
      return !1;
    }
    case "niumo": {
      if (e5(e, "niumo_march")) return !0;
      const st = nmStacks(t),
        ulting = e5(e, "niumo_ult");
      if (!ulting && wn(n, "ult") && s <= 5.8 && !holdKeyUltOnRevive(n, t, 2) && (st >= 3 || n.foesNear >= 2 || n.hpR < 0.68 || i < 0.55 || D3(e) || uh(e) > 0.2))
        return (n.act.castSelf("ult"), !0);
      if (wn(n, "s1") && s <= 6.7) return (_s(n, t, 0.3, 0, Bt), $s(n, "s1", Bt), !0);
      if (wn(n, "s2") && s <= 5.6 && s >= 1.1) {
        if (!(ulting && st >= 3 && s <= 3.6) && (st < 4 || n.foesNear >= 2 || D3(e) || uh(e) > 0.15 || s >= 2.6)) {
          _s(n, t, 0.22, 0, Bt);
          const dx = Bt.x - e.pos.x,
            dy = Bt.y - e.pos.y,
            d = Math.hypot(dx, dy) || 1;
          if (Cl(n, dx / d, dy / d, Math.min(4.2, s + 1.0))) return ($s(n, "s2", Bt), !0);
        }
      }
      return !1;
    }
    case "monkey": {
      const ulting = e5(e, "monkey_ult");
      if (!ulting && wn(n, "ult") && !holdKeyUltOnRevive(n, t, 2) && s <= e.stats.attackRange * 1.35 + 1.5 && (i < 0.72 || n.foesNear >= 2 || n.fightAdv >= 1.05 || uh(t) > 0.2))
        return (n.act.castSelf("ult"), !0);
      if (wn(n, "s2") && s <= 9.0) {
        _s(n, t, 0.2, 21, Bt);
        const dx = Bt.x - e.pos.x,
          dy = Bt.y - e.pos.y,
          d = Math.hypot(dx, dy) || 1,
          far = Math.min(9.0, d + 1.5);
        ((Bt.x = e.pos.x + (dx / d) * far), (Bt.y = e.pos.y + (dy / d) * far));
        return (Bc(n, "s2", Bt), !0);
      }
      if (wn(n, "s1") && n.time - (n._mkPeelAt ?? -99) >= 0.85) {
        const spot = monkeyPickPeelSpot(n, t);
        if (spot) return ((n._mkPeelAt = n.time), Bc(n, "s1", spot), !0);
      }
      return !1;
    }
    case "slime": {
      // 撞墙 0.5 秒窗口：立刻瞬发满额弹球砸脸
      if (e5(e, "slime_wall_bounce") && wn(n, "s2")) {
        _s(n, t, 0.14, 30, Bt);
        return ($s(n, "s2", Bt), !0);
      }
      // 正在蓄力弹球：距离够了或蓄力满 0.85~1.35 秒就松手弹出
      if (e5(e, "slime_ball_charge")) {
        const elapsed = n.time - (e.h?._slBallStart ?? n.time),
          curRange = 4.5 + 7.0 * Math.min(1, elapsed / 3.0);
        if (wn(n, "s2") && (elapsed >= 1.25 || (elapsed >= 0.45 && curRange >= s + 0.8))) {
          _s(n, t, 0.12, 24, Bt);
          return ($s(n, "s2", Bt), !0);
        }
        return !0;
      }
      // 大招期间覆盖到敌人立刻按 1 反吸拖走
      if (e5(e, "slime_puddle")) {
        if (wn(n, "s1") && s <= 2.95 + t.radius) return (n.act.castSelf("s1"), !0);
        return !1;
      }
      // 血量偏低或人堆里开大摊成 4 倍果冻回血 + 准备反吸
      if (wn(n, "ult") && s <= 3.6 && (n.hpR < 0.48 || n.foesNear >= 2 || (n.friendsNear >= 1 && s <= 2.9))) {
        return (n.act.castSelf("ult"), !0);
      }
      // 1 技能被敌人带进敌塔时主动取消脱离
      if (e5(e, "slime_cling") && n.inEnemyTower && n.hpR < 0.72) {
        return (n.act.castSelf("s1"), !0);
      }
      // 1 技能贴身吸附黏住目标（还能防击退）
      if (!e5(e, "slime_cling") && wn(n, "s1") && s <= 5.8 + t.radius) {
        return (n.act.castTarget("s1", t.id), !0);
      }
      // 2 技能蓄力弹球开团击飞
      if (!e5(e, "slime_cling") && wn(n, "s2") && s <= 9.2) {
        _s(n, t, 0.25, 22, Bt);
        return ($s(n, "s2", Bt), !0);
      }
      return !1;
    }
    case "magnet": {
      if (e5(e, "magnet_ult") || e5(e, "magnet_ult_sky")) return !0;
      const sticks = e.h?._mgSticks || [];
      let stuckFoe = null,
        groundCount = 0;
      for (let i = 0; i < sticks.length; i++) {
        const st = sticks[i];
        if (st.state === "attached" && st.targetId === t.id) stuckFoe = t;
        else if (st.state === "attached" && st.targetId >= 0) {
          const v = n.foes.find((f) => f.id === st.targetId);
          if (v && !stuckFoe) stuckFoe = v;
        } else if (st.state === "ground") groundCount++;
      }
      // 只要有敌方英雄被磁力棒黏住，优先大招强行吸上天暴击开团（但目标自带纸替身/复活甲且周围没其他无复活脆皮时省下大招，用 1/2 技能和平 A 照打）
      if (
        stuckFoe &&
        wn(n, "ult") &&
        !holdKeyUltOnRevive(n, stuckFoe, 2) &&
        (n.friendsNear >= 1 || n.foesNear >= 2 || stuckFoe.hp / Math.max(1, stuckFoe.stats.maxHp) < 0.72 || n.adv >= 0.95)
      ) {
        n.v.command({ type: "magnetPull", active: !1 });
        return (n.act.castSelf("ult"), !0);
      }
      // 有磁力棒黏在敌方英雄身上且目标偏远，长按 2 技能往回拖进 1 技能外环射程
      if (stuckFoe && ye(e.pos, stuckFoe.pos) > 3.6 && ye(e.pos, stuckFoe.pos) <= 13 && !e5(e, "magnet_s1_spin")) {
        n.v.command({ type: "magnetPull", active: !0 });
      } else if (groundCount > 0 && !stuckFoe && !e5(e, "magnet_s1_spin")) {
        n.v.command({ type: "magnetPull", active: !0 });
      } else if (e.h?._mgPullHeld) {
        n.v.command({ type: "magnetPull", active: !1 });
      }
      // 先抛 Y 形磁力棒
      if (wn(n, "s2") && sticks.length === 0 && s <= 10.6) {
        _s(n, t, 0.14, 20.5, Bt);
        return ($s(n, "s2", Bt), !0);
      }
      // 1 技能扭矩甩臂：朝向目标反侧或侧后方起手，确保顺时针甩过 180° 在外环命中！
      if (wn(n, "s1") && !e5(e, "magnet_s1_spin") && s <= 5.5 + t.radius) {
        const toAng = Math.atan2(t.pos.y - e.pos.y, t.pos.x - e.pos.x),
          // 顺时针转 210° (3.66 rad) 后正好砸到目标，所以起手朝向 = toAng - 3.66
          startAng = toAng - 3.66;
        return (n.act.castDir("s1", Math.cos(startAng), Math.sin(startAng)), !0);
      }
      // 团战人堆即使没黏住也可以开大砸场（至少有一名非复活目标在附近）
      if (wn(n, "ult") && n.foesNear >= 2 && s <= 4.4 && n.hpR < 0.7 && !holdKeyUltOnRevive(n, t, 1)) {
        n.v.command({ type: "magnetPull", active: !1 });
        return (n.act.castSelf("ult"), !0);
      }
      return !1;
    }
    case "doll": {
      const { all: myDolls, small: smallDolls, mega: megaDoll } = dollGetDolls(n);
      // 自身安全永远排第一：贴脸或低血时优先点脚下 2 技能召回撞退叠盾
      if (wn(n, "s2") && ((n.nearFoeD < 4.2 && myDolls.length >= 1) || (n.nearFoeD < 5.2 && n.hpR < 0.62) || (n.nearFoeD < 3.4))) {
        return (n.act.castAt("s2", e.pos), !0);
      }
      // 二段拧断发条：巨型木娃娃附近有敌方英雄且残血或过载叠高或人多，果断引爆裂娃娃
      if (megaDoll && e5(e, "doll_mega_ready") && wn(n, "ult")) {
        let nearMega = 0;
        for (let k = 0; k < n.foes.length; k++) ye(n.foes[k].pos, megaDoll.pos) <= 4.4 && nearMega++;
        const ov = megaDoll.buffs.find((b) => b.id === "doll_mega_overdrive")?.stacks || 0;
        const lowMega = megaDoll.hp / Math.max(1, megaDoll.stats.maxHp) < 0.35;
        if (nearMega >= 2 || (nearMega >= 1 && (lowMega || ov >= 5 || t.hp / Math.max(1, t.stats.maxHp) < 0.44))) {
          return (n.act.castSelf("ult"), !0);
        }
      }
      // 1 技能：发挥短冷却优势保持场上 3 只木娃娃；满 3 只后优先给现有木娃娃拧发条回血超频并打头槌
      if (wn(n, "s1")) {
        if (smallDolls.length < 3 && s <= 9.2) {
          dollPlaceAhead(n, t.pos, smallDolls, Bt);
          return (Bc(n, "s1", Bt), !0);
        }
        const windTarget = dollPickWindupTarget(n, myDolls, t.pos);
        if (windTarget) return (Bc(n, "s1", windTarget.pos), !0);
        if (smallDolls.length < 4 && s <= 8.4) {
          dollPlaceAhead(n, t.pos, smallDolls, Bt);
          return (Bc(n, "s1", Bt), !0);
        }
      }
      // 大招合体：已有 3 只小木娃娃（或 2 只且团战聚集/残血）时往敌人脚下磁吸合体砸飞
      if (!megaDoll && !e5(e, "doll_mega_ready") && wn(n, "ult") && s <= 9.6 && (smallDolls.length >= 3 || (smallDolls.length >= 2 && (n.foesNear >= 2 || t.hp / Math.max(1, t.stats.maxHp) < 0.58)))) {
        _s(n, t, 0.25, 0, Bt);
        return (Bc(n, "ult", Bt), !0);
      }
      // 2 技能向外集火：仅在自身安全（无人贴脸）且有 2 只及以上木娃娃时打出夹击眩晕，避免浪费保命
      if (wn(n, "s2") && (myDolls.length >= 2 || megaDoll) && s <= 10.2 && (n.nearFoeD >= 4.8 || n.hpR > 0.72)) {
        _s(n, t, 0.2, 0, Bt);
        return (Bc(n, "s2", Bt), !0);
      }
      return !1;
    }
    case "skeleton": {
      const sk = e.skel,
        rems = skelGetRemnants(n),
        s2R = skelS2Range(e),
        armBf = e.buffs.find((b) => b.id === "skeleton_arm_buff");
      // 1. 手里拎着拆下来的手臂：敌人想拉开、残血或强化快结束时果断二段砸出去留断臂
      if (armBf && wn(n, "s1")) {
        if ((s > 3.5 && s <= 8.2) || (s <= 8.2 && (t.hp < t.stats.maxHp * 0.42 || armBf.timeLeft <= 0.95))) {
          _s(n, t, 0.14, 18.5, Bt);
          return (Bc(n, "s1", Bt), !0);
        }
      }
      // 2. 残血或被围殴时有头分身在跳距内，立刻 2 技能跳头开 5 秒无敌反打
      if (wn(n, "s2") && rems.head.length > 0 && !e5(e, "skeleton_invuln")) {
        const hd = skelPickRemnant(n, rems.head, s2R, "near", t.pos);
        if (hd && (n.hpR < 0.46 || n.foesNear >= 2 || (sk && sk.body <= 0) || ye(hd.pos, t.pos) <= 4.4)) {
          return (Bc(n, "s2", hd.pos), !0);
        }
      }
      // 3. 缺肢体时：先看跳距内有没有对应残躯（已满 1.5 秒可捡）可以直接跳过去捡满血盾，没有则在有胸腔时现长手脚，只剩头时连吐火球
      const hCap = sk ? sk.headCap || sk.cap : 1,
        nowT = n.v.state.time;
      if (sk && (sk.body <= 0 || sk.arm <= 0 || sk.leg <= 0)) {
        if (wn(n, "s2")) {
          const needList = (sk.body <= 0 ? rems.body : sk.arm <= 0 ? rems.arm : rems.leg).filter(
            (u) => nowT >= (u.summon?.bornAt || 0) + 1.4,
          );
          const pick = skelPickRemnant(n, needList, s2R, "bestHp", t.pos);
          if (pick && (!n.v.enemyStructureCovering(pick.pos, 0.4) || n.diving || e5(e, "skeleton_invuln"))) {
            return (Bc(n, "s2", pick.pos), !0);
          }
        }
        if (sk.body <= 0 && wn(n, "s1") && !armBf && s <= 9.2) {
          _s(n, t, 0.14, 19.5, Bt);
          return (Bc(n, "s1", Bt), !0);
        }
        if (sk.body > 0 && (sk.arm <= 0 || sk.leg <= 0) && wn(n, "s1") && !armBf && sk.head > hCap * 0.34) {
          return (n.act.castSelf("s1"), !0);
        }
      }
      // 4. 满身或有头血时，往敌人脚下甩头分身打高额爆发并持续吐火球
      if (wn(n, "ult") && s <= 9.6 && (!sk || sk.head >= hCap * 0.48) && (rems.head.length === 0 || t.hp < t.stats.maxHp * 0.65 || n.foesNear >= 2)) {
        _s(n, t, 0.28, 0, Bt);
        return (Bc(n, "ult", Bt), !0);
      }
      // 5. 手臂健全且贴近敌人：拆手臂劈范围平砍
      if (wn(n, "s1") && !armBf && (!sk || (sk.body > 0 && sk.arm > 0 && sk.leg > 0)) && s <= 4.8) {
        return (n.act.castSelf("s1"), !0);
      }
      // 6. 敌人在普攻范围外：借着追人的断腿或附近残躯 2 技能大跳切入
      if (wn(n, "s2") && s > 4.2 && rems.all.length > 0) {
        const gap = skelPickRemnant(n, rems.all, s2R, "near", t.pos);
        if (gap && ye(gap.pos, t.pos) + 1.8 < s && ye(gap.pos, t.pos) <= 4.5 && (!n.v.enemyStructureCovering(gap.pos, 0.4) || n.diving || e5(e, "skeleton_invuln"))) {
          return (Bc(n, "s2", gap.pos), !0);
        }
      }
      return !1;
    }
    case "dungbeetle": {
      const pushing = e5(e, "dungbeetle_pushing"),
        digging = e5(e, "dungbeetle_dig"),
        inUlt = e5(e, "dungbeetle_ult"),
        tier = dbAiTier(e);
      if (inUlt) {
        if (tier < 4 && wn(n, "ult") && s <= 3.7) return (n.act.castSelf("ult"), !0);
        return !1;
      }
      if (digging) return !1;
      if (pushing) {
        if (wn(n, "ult") && s >= 2.6 && s <= 14.0 && (tier >= 3 || n.foesNear >= 2 || (tier >= 2 && n.adv >= 0.9))) {
          return (n.act.castSelf("ult"), !0);
        }
        if (wn(n, "s1") && s <= 15.0 && s >= 2.0 && (dbAiFacingToward(e, t.pos, 0.8) || e.mana < 65)) {
          return (n.act.castSelf("s1"), !0);
        }
        return !1;
      }
      const parked = dbOwnParkedBalls(n);
      if (wn(n, "s2")) {
        for (const b of parked) {
          const dSelf = ye(e.pos, b.pos),
            dFoe = ye(b.pos, t.pos);
          if (dSelf <= 7.4 && dFoe <= s + 1.5 && (!n.v.enemyStructureCovering(b.pos, 0.4) || n.diving)) {
            return (Bc(n, "s2", b.pos), !0);
          }
        }
        if (s <= 7.2 && s >= 2.6 && n.adv >= 0.9 && (!n.v.enemyStructureCovering(t.pos, 0.4) || n.diving)) {
          return (Bc(n, "s2", t.pos), !0);
        }
      }
      if (wn(n, "s1") && s >= 5.0 && n.hpR > 0.55 && e.mana / Math.max(1, e.stats.maxMana) >= 0.35) {
        return (n.act.castSelf("s1"), !0);
      }
      return !1;
    }
  }
}

function dbAiTier(e) {
  const bf = e.buffs && e.buffs.find((b) => b.id === "dungbeetle_ball_size");
  return bf ? bf.stacks : 0;
}

function dbAiFacingToward(e, pos, minDot = 0.78) {
  const dx = pos.x - e.pos.x,
    dy0 = pos.y - e.pos.y,
    d = Math.hypot(dx, dy0);
  if (d < 1e-4) return !0;
  return (Math.cos(e.facing) * dx + Math.sin(e.facing) * dy0) / d >= minDot;
}

function dbOwnParkedBalls(n) {
  const id = n.me.id,
    out = [];
  for (const u of n.v.allies()) {
    if (u.kind === "minion" && u.summon && u.summon.ownerId === id && u.summon.dbBall && u.summon.dbPhase === "parked") out.push(u);
  }
  return out;
}

function skelGetRemnants(n) {
  const e = n.me,
    all = [],
    head = [],
    body = [],
    arm = [],
    leg = [];
  for (const u of n.v.allies()) {
    if (u.kind !== "minion" || !u.summon || u.summon.ownerId !== e.id || !u.summon.skelPart) continue;
    all.push(u);
    const pt = u.summon.skelPart;
    if (pt === "head") head.push(u);
    else if (pt === "body") body.push(u);
    else if (pt === "arm") arm.push(u);
    else if (pt === "leg") leg.push(u);
  }
  return { all, head, body, arm, leg };
}

function skelS2Range(e) {
  return !e.skel || e.skel.leg > 0 ? 13.6 : 9.0;
}

function skelPickRemnant(n, list, maxR, mode, refPos) {
  const e = n.me;
  let best = null,
    bestScore = -1 / 0;
  for (let i = 0; i < list.length; i++) {
    const u = list[i],
      dSelf = ye(e.pos, u.pos);
    if (dSelf > maxR) continue;
    let sc = 0;
    if (mode === "near") {
      sc = -ye(u.pos, refPos || e.pos);
    } else if (mode === "bestHp") {
      sc = (u.hp + u.shield) / Math.max(1, u.stats.maxHp) * 5 - dSelf * 0.25;
    } else if (mode === "escape") {
      const dFoe = n.nearFoe ? ye(u.pos, n.nearFoe.pos) : 10,
        dHome = ye(u.pos, n.home);
      sc = dFoe * 1.4 - dHome * 0.6 + (u.summon?.skelPart === "head" ? 18 : 0);
      if (n.v.enemyStructureCovering(u.pos, 0.4)) sc -= 30;
    }
    if (sc > bestScore) {
      bestScore = sc;
      best = u;
    }
  }
  return best;
}

function skelManageLimbs(n) {
  const e = n.me,
    sk = e.skel;
  if (!sk || n.v.busy()) return !1;
  const missing = sk.body <= 0 || sk.arm <= 0 || sk.leg <= 0;
  if (!missing) return !1;
  // 缺肢体且安全时，顺路去捡脚边 6.5m 内已快满 1.5 秒可捡的对应残躯
  const rems = skelGetRemnants(n),
    nowT = n.v.state.time,
    needList = (sk.body <= 0 ? rems.body : sk.arm <= 0 ? rems.arm : rems.leg).filter(
      (u) => nowT >= (u.summon?.bornAt || 0) + 1.1,
    );
  if (needList.length > 0 && (!n.nearFoe || n.nearFoeD >= 5.2 || e5(e, "skeleton_invuln"))) {
    let best = null,
      bestD = 6.5;
    for (let i = 0; i < needList.length; i++) {
      const u = needList[i],
        d = ye(e.pos, u.pos);
      if (d < bestD && !n.v.enemyStructureCovering(u.pos, 0.5)) {
        bestD = d;
        best = u;
      }
    }
    if (best) {
      n.act.moveTo(best.pos.x, best.pos.y);
      n.label = "skel:pickup";
      return !0;
    }
  }
  // 附近没残躯且胸腔还在、头血健康时，直接 1 技能把缺的手或腿长回来（不能长胸腔）
  const hCap = sk.headCap || sk.cap;
  if (sk.body > 0 && (sk.arm <= 0 || sk.leg <= 0) && wn(n, "s1") && !e5(e, "skeleton_arm_buff") && sk.head > hCap * 0.38 && x0(n, "s1") >= 0.18) {
    return (n.act.castSelf("s1"), (n.label = "skel:regrow"), !0);
  }
  return !1;
}

function dollGetDolls(n) {
  const e = n.me,
    all = [],
    small = [];
  let mega = null;
  for (const u of n.v.allies()) {
    if (u.kind !== "minion" || !u.summon || u.summon.ownerId !== e.id) continue;
    all.push(u);
    if (u.summon.mega) mega = u;
    else small.push(u);
  }
  return { all, small, mega };
}

function dollPlaceAhead(n, refPos, smallDolls, out) {
  const e = n.me,
    dx = refPos.x - e.pos.x,
    dy = refPos.y - e.pos.y,
    d = Math.hypot(dx, dy) || 1,
    baseAng = Math.atan2(dy, dx),
    spread = smallDolls.length === 0 ? 0.32 : smallDolls.length === 1 ? -0.38 : smallDolls.length === 2 ? 0.08 : -0.62,
    dist = Math.min(8.1, Math.max(2.8, d - 1.1));
  out.x = e.pos.x + Math.cos(baseAng + spread) * dist;
  out.y = e.pos.y + Math.sin(baseAng + spread) * dist;
  // 若该点太靠近已有木娃娃（会误触发上发条而不是现拼），向外侧略偏移
  for (let k = 0; k < smallDolls.length; k++) {
    const u = smallDolls[k];
    if (ye(out, u.pos) < 2.55) {
      const ang2 = baseAng - spread * 1.4;
      out.x = e.pos.x + Math.cos(ang2) * Math.min(8.2, Math.max(2.8, dist));
      out.y = e.pos.y + Math.sin(ang2) * Math.min(8.2, Math.max(2.8, dist));
      break;
    }
  }
  return out;
}

function dollPickWindupTarget(n, dolls, refPos) {
  const e = n.me;
  let best = null,
    bestScore = -1 / 0;
  for (let k = 0; k < dolls.length; k++) {
    const u = dolls[k];
    const distSelf = ye(e.pos, u.pos);
    if (distSelf > 8.4) continue;
    const hpR = u.hp / Math.max(1, u.stats.maxHp);
    const left = (u.summon?.expiresAt ?? n.time + 10) - n.time;
    const overclocked = e5(u, "doll_overclock");
    const distRef = refPos ? ye(u.pos, refPos) : 4.0;
    let sc = (u.summon?.mega ? 2.5 : 0) + (1 - hpR) * 3.8 + (overclocked ? -1.4 : 2.2) + (left < 7.5 ? 2.6 : 0) - distRef * 0.45;
    if (distRef <= 4.6) sc += 2.6;
    if (sc > bestScore) {
      bestScore = sc;
      best = u;
    }
  }
  return best;
}

function dollManageWorkshop(n) {
  const e = n.me,
    t = n.v;
  if (t.busy()) return !1;
  const { all: myDolls, small: smallDolls, mega: megaDoll } = dollGetDolls(n);
  // 1. 有人贴脸优先点脚下 2 技能护主保命
  if (n.nearFoe && n.nearFoeD < 4.5 && wn(n, "s2") && (myDolls.length >= 1 || n.nearFoeD < 3.4)) {
    return (n.act.castAt("s2", e.pos), (n.label = "doll:peel"), !0);
  }
  // 2. 利用 1 技能短冷却：安全距离持续保持 3 只木娃娃作战；满 3 只后优先给场上木娃娃上发条
  if (wn(n, "s1") && x0(n, "s1") >= 0.22) {
    let anchor = null;
    if (n.nearFoe && n.nearFoeD <= 11.2) anchor = n.nearFoe.pos;
    else if (n.foeMinions.length > 0) {
      let bestM = null,
        bestD = 1 / 0;
      for (const m of n.foeMinions) {
        const d = ye(e.pos, m.pos);
        if (d <= 10.5 && d < bestD) ((bestD = d), (bestM = m));
      }
      anchor = bestM ? bestM.pos : null;
    }
    if (anchor) {
      if (smallDolls.length < 3) {
        dollPlaceAhead(n, anchor, smallDolls, Bt);
        if (!t.enemyStructureCovering(Bt, 0.3) || n.tankers > 0) {
          return (Bc(n, "s1", Bt), (n.label = "doll:summon"), !0);
        }
      } else {
        const wind = dollPickWindupTarget(n, myDolls, anchor);
        const needWind = wind && (!e5(wind, "doll_overclock") || wind.hp < wind.stats.maxHp * 0.82 || (wind.summon?.expiresAt ?? 999) - n.time < 9 || ye(wind.pos, anchor) <= 4.6);
        if (needWind) {
          return (Bc(n, "s1", wind.pos), (n.label = "doll:windup"), !0);
        }
        if (smallDolls.length < 4 && !megaDoll && x0(n, "s1") >= 0.48) {
          dollPlaceAhead(n, anchor, smallDolls, Bt);
          if (!t.enemyStructureCovering(Bt, 0.3) || n.tankers > 0) {
            return (Bc(n, "s1", Bt), (n.label = "doll:summon4"), !0);
          }
        }
      }
    }
  }
  // 3. 安全时顺手捡地上废零件回蓝减冷却（绝不顶着敌人硬捡）
  if (n.hpR >= 0.48 && (!n.nearFoe || n.nearFoeD >= 6.4) && !n.inFoeRange && t.alliedAreas) {
    let bestScrap = null,
      bestSD = 5.4;
    for (const ar of t.alliedAreas()) {
      if (ar.visual !== "doll_scrap_zone" || ar.ownerId !== e.id) continue;
      const d = ye(e.pos, ar.pos);
      if (d > bestSD || t.enemyStructureCovering(ar.pos, 0.6)) continue;
      let unsafe = !1;
      for (const f of n.foes) {
        if (ye(f.pos, ar.pos) < 5.8) {
          unsafe = !0;
          break;
        }
      }
      if (!unsafe) {
        bestSD = d;
        bestScrap = ar;
      }
    }
    if (bestScrap) {
      n.act.moveTo(bestScrap.pos.x, bestScrap.pos.y);
      n.label = "doll:scrap";
      return !0;
    }
  }
  return !1;
}

function sV(n, t) {
  const e = n.me;
  if (isLethalBlocked(t, e, n)) return !1;
  const s = ye(e.pos, t.pos),
    i = (t.hp + t.shield) * 1.08,
    a = (o, r) => wn(n, o) && Nm(e, o, t, r) >= i;
  const _ai = HERO_AI_HOOKS.get(n.heroId);
  if (_ai?.lethal) return !!_ai.lethal(n, t, { me: e, dist: s, need: i, canKill: a });
  switch (n.heroId) {
    case "panyue":
      if (s <= 9.4 && a("s1")) {
        _s(n, t, 0, Ii(n, "s1", "dashSpeed"), Bt);
        const o = Math.hypot(Bt.x - e.pos.x, Bt.y - e.pos.y) || 1;
        if (Cl(n, (Bt.x - e.pos.x) / o, (Bt.y - e.pos.y) / o, Math.min(7.5, o))) return ($s(n, "s1", Bt), !0);
      }
      return !1;
    case "chijin":
      if (s <= 5.3 && a("s1")) return (_s(n, t, 0.1, 0, Bt), $s(n, "s1", Bt), !0);
      if (s <= 6.3 && a("s2")) {
        _s(n, t, 0, Ii(n, "s2", "dashSpeed"), Bt);
        const o = Math.hypot(Bt.x - e.pos.x, Bt.y - e.pos.y) || 1;
        if (Cl(n, (Bt.x - e.pos.x) / o, (Bt.y - e.pos.y) / o, 5.5)) return ($s(n, "s2", Bt), !0);
      }
      return !1;
    case "xingli":
      return s <= 12.2 && a("s1") ? (_s(n, t, 0.08, Ii(n, "s1", "speed"), Bt), $s(n, "s1", Bt), !0) : !1;
    case "fengling":
      return s <= 13.6 && a("s1") ? (_s(n, t, 0.12, Ii(n, "s1", "speed"), Bt), $s(n, "s1", Bt), !0) : !1;
    case "mushroom":
      if (!e5(e, "mushroom_s1_roll") && s <= 9.6 && a("s1")) {
        _s(n, t, 0, Ii(n, "s1", "dashSpeed"), Bt);
        const o = Math.hypot(Bt.x - e.pos.x, Bt.y - e.pos.y) || 1;
        if (Cl(n, (Bt.x - e.pos.x) / o, (Bt.y - e.pos.y) / o, Math.min(7, o))) return ($s(n, "s1", Bt), !0);
      }
      return !1;
    case "yeque":
      return s <= 8.4 && a("s2", 1) && (_s(n, t, 0.06, Ii(n, "s2", "speed"), Bt), !ay(n, Bt, 0.5))
        ? ($s(n, "s2", Bt), !0)
        : s <= 8.3 &&
            a("ult") &&
            (n.diving || n.v.enemyStructureCovering(t.pos, 0.5) === null) &&
            n.advantageAt(t.pos.x, t.pos.y) >= 0.8
          ? (n.act.castTarget("ult", t.id), !0)
          : !1;
    case "xuesong":
      return e.buffs.some((b) => b.id === "xuesong_sand") && s <= 8.5 && a("s1")
        ? (Bc(n, "s1", t.pos), !0)
        : !e.buffs.some((b) => b.id === "xuesong_scoop") && s <= 6.2 && a("ult")
          ? (n.act.castTarget("ult", t.id), !0)
          : !1;
    case "stone":
      return e.buffs.some((b) => b.id === "stone_corpse") && s <= 7.5 && a("s2")
        ? (Bc(n, "s2", t.pos), !0)
        : s <= 11.5 && a("ult") && (n.diving || n.v.enemyStructureCovering(t.pos, 0) === null)
          ? (Bc(n, "ult", t.pos), !0)
          : !1;
    case "scallion":
      return s <= 8.6 && a("s1") ? (_s(n, t, 0.12, 0, Bt), $s(n, "s1", Bt), !0) : !1;
    case "paperboy":
      return !1;
    case "maggot":
      return s <= 13.2 && a("ult") ? (_s(n, t, Oa.maggot.ult.delay, 0, Bt), Bc(n, "ult", Bt), !0) : !1;
    case "horseman":
      return s <= 4.3 && a("s1") ? ($s(n, "s1", t.pos), !0) : s <= 5.2 && a("s2") ? (n.act.castSelf("s2"), !0) : !1;
    case "cow": {
      const kickR = Math.max(4.0, Math.min(13.0, 5.5 + ((e.stats.moveSpeed || 5.5) - 4.5) * 0.95));
      if (e5(e, "cow_stomp_ready") && wn(n, "ult") && s <= 4.7) return (n.act.castSelf("ult"), !0);
      return s <= kickR + t.radius && a("s2") ? (n.act.castTarget("s2", t.id), !0) : !1;
    }
    case "niumo": {
      if (e5(e, "niumo_march")) return !1;
      if (s <= 6.8 && a("s1")) return (_s(n, t, 0.3, 0, Bt), $s(n, "s1", Bt), !0);
      const st = nmStacks(t);
      if (!e5(e, "niumo_ult") && wn(n, "ult") && s <= 3.8 && st >= 2 && Nm(e, "ult", t, st) + S1(e, t) >= i)
        return (n.act.castSelf("ult"), !0);
      if (s <= 5.6 && !e5(e, "niumo_ult") && a("s2", 4)) {
        _s(n, t, 0.2, 0, Bt);
        const dx = Bt.x - e.pos.x,
          dy = Bt.y - e.pos.y,
          d = Math.hypot(dx, dy) || 1;
        if (Cl(n, dx / d, dy / d, Math.min(4.0, s + 0.8))) return ($s(n, "s2", Bt), !0);
      }
      return !1;
    }
    case "monkey": {
      if (s <= 9.0 && a("s2")) return (_s(n, t, 0.18, 21, Bt), Bc(n, "s2", Bt), !0);
      if (a("s1") && n.time - (n._mkPeelAt ?? -99) >= 0.85) {
        const spot = monkeyPickPeelSpot(n, t);
        if (spot) return ((n._mkPeelAt = n.time), Bc(n, "s1", spot), !0);
      }
      if (!e5(e, "monkey_ult") && wn(n, "ult") && s <= e.stats.attackRange * 1.35 + t.radius && i <= S1(e, t) * 2.4 + Nm(e, "ult", t, 2))
        return (n.act.castSelf("ult"), !0);
      return !1;
    }
    case "slime": {
      if (e5(e, "slime_wall_bounce") && wn(n, "s2")) return (_s(n, t, 0.12, 30, Bt), $s(n, "s2", Bt), !0);
      if (e5(e, "slime_ball_charge") && wn(n, "s2")) return (_s(n, t, 0.12, 24, Bt), $s(n, "s2", Bt), !0);
      if (e5(e, "slime_puddle") && wn(n, "s1") && s <= 2.95 + t.radius) return (n.act.castSelf("s1"), !0);
      if (!e5(e, "slime_cling") && a("s1") && s <= 5.8 + t.radius) return (n.act.castTarget("s1", t.id), !0);
      if (!e5(e, "slime_cling") && a("s2") && s <= 7.5) return (_s(n, t, 0.2, 20, Bt), $s(n, "s2", Bt), !0);
      return !1;
    }
    case "magnet": {
      if (e5(e, "magnet_ult") || e5(e, "magnet_ult_sky")) return !1;
      if (wn(n, "s1") && !e5(e, "magnet_s1_spin") && s <= 5.3 + t.radius && a("s1")) {
        const toAng = Math.atan2(t.pos.y - e.pos.y, t.pos.x - e.pos.x),
          startAng = s >= 3.0 ? toAng - 3.55 : toAng;
        return (n.act.castDir("s1", Math.cos(startAng), Math.sin(startAng)), !0);
      }
      if (wn(n, "s2") && s <= 10.6 && a("s2")) return (_s(n, t, 0.14, 20.5, Bt), $s(n, "s2", Bt), !0);
      return !1;
    }
    case "doll": {
      const megaDoll = n.v.allies().find((u) => u.kind === "minion" && u.summon && u.summon.ownerId === e.id && u.summon.mega);
      if (megaDoll && e5(e, "doll_mega_ready") && wn(n, "ult") && ye(t.pos, megaDoll.pos) <= 4.6)
        return (n.act.castSelf("ult"), !0);
      if (wn(n, "s2") && s <= 10.3 && a("s2")) return (_s(n, t, 0.2, 0, Bt), Bc(n, "s2", Bt), !0);
      if (wn(n, "s1") && s <= 8.5 && a("s1")) return (_s(n, t, 0.2, 0, Bt), Bc(n, "s1", Bt), !0);
      return !1;
    }
    case "skeleton": {
      const sk = e.skel;
      if (e5(e, "skeleton_arm_buff") && wn(n, "s1") && s <= 8.2) {
        return (_s(n, t, 0.14, 18.5, Bt), Bc(n, "s1", Bt), !0);
      }
      if (wn(n, "ult") && s <= 9.6 && sk && sk.head * 0.95 >= i * 0.65) {
        return (_s(n, t, 0.28, 0, Bt), Bc(n, "ult", Bt), !0);
      }
      return !1;
    }
    case "dungbeetle": {
      if (e5(e, "dungbeetle_ult") && wn(n, "ult") && s <= 4.1) return (n.act.castSelf("ult"), !0);
      if (e5(e, "dungbeetle_dig")) return !1;
      const pushing = e5(e, "dungbeetle_pushing");
      if (pushing && wn(n, "s1") && s <= 14.5 && dbAiFacingToward(e, t.pos, 0.82)) return (n.act.castSelf("s1"), !0);
      if (!pushing && wn(n, "s2") && s <= 7.2) return (Bc(n, "s2", t.pos), !0);
      return !1;
    }
  }
}

function Uk(n, t) {
  const e = n.me,
    s = ye(e.pos, t.pos);
  const _ai = HERO_AI_HOOKS.get(n.heroId);
  if (_ai?.poke) return !!_ai.poke(n, t, { me: e, dist: s });
  switch (n.heroId) {
    case "panyue":
      return wn(n, "s2") && s <= 4 + t.radius && x0(n, "s2") >= se.pokeMana ? (n.act.castSelf("s2"), !0) : !1;
    case "chijin":
      return wn(n, "s1") && s <= 5.2 && x0(n, "s1") >= se.pokeMana
        ? (_s(n, t, 0.1, 0, Bt), $s(n, "s1", Bt), !0)
        : !1;
    case "xingli":
      return wn(n, "s1") && s <= 11.6 && x0(n, "s1") >= se.pokeMana
        ? (_s(n, t, 0.08, Ii(n, "s1", "speed"), Bt), $s(n, "s1", Bt), !0)
        : wn(n, "s2") && s <= 9 && x0(n, "s2") >= 0.5 && (D3(t) || uh(t) > 0.2)
          ? (_s(n, t, Oa.xingli.s2.delay, 0, Bt), Bc(n, "s2", Bt), !0)
          : !1;
    case "fengling":
      return wn(n, "s1") && s <= 12.8 && x0(n, "s1") >= se.pokeMana
        ? (_s(n, t, 0.12, Ii(n, "s1", "speed"), Bt), $s(n, "s1", Bt), !0)
        : !1;
    case "mushroom":
      return wn(n, "s2") && s <= 6 && x0(n, "s2") >= se.pokeMana
        ? (n.act.castDir("s2", t.pos.x - e.pos.x, t.pos.y - e.pos.y), !0)
        : !1;
    case "yeque":
      return wn(n, "s2") &&
        s <= 8 &&
        x0(n, "s2") >= se.pokeMana &&
        (_s(n, t, 0.06, Ii(n, "s2", "speed"), Bt), !ay(n, Bt, 0.5))
        ? ($s(n, "s2", Bt), !0)
        : !1;
    case "xuesong": {
      if (!e5(e, "xuesong_scoop") && wn(n, "ult")) {
        const uTgt = xuesongPickUltTarget(n, !1);
        if (uTgt) {
          n.brain.callFocus(uTgt.id, n.time);
          return (n.act.castTarget("ult", uTgt.id), !0);
        }
      }
      return e5(e, "xuesong_sand") && wn(n, "s1") && s <= 8.5 ? (Bc(n, "s1", t.pos), !0) : !1;
    }
    case "stone": {
      const training = e5(e, "stone_train"),
        hasCorpse = e5(e, "stone_corpse");
      if (hasCorpse && wn(n, "s2") && s <= 7.5) return (Bc(n, "s2", t.pos), !0);
      if (training && wn(n, "s1") && (n.hpR < 0.42 || (n.heroesOnMe > 0 && n.adv < 0.85))) return (n.act.castSelf("s1"), !0);
      if (!training && wn(n, "s1") && s > 6.5 && n.hpR > 0.66 && x0(n, "s1") >= 0.35) return (n.act.castSelf("s1"), !0);
      return !1;
    }
    case "scallion":
      return wn(n, "s1") && s <= 8.5 && x0(n, "s1") >= se.pokeMana
        ? (_s(n, t, 0.12, 0, Bt), $s(n, "s1", Bt), !0)
        : !1;
    case "paperboy":
      return wn(n, "s1") && (s <= 8.3 || (n.nearFoe !== null && n.nearFoeD <= 8.3)) && x0(n, "s1") >= 0.16
        ? (n.act.castSelf("s1"), !0)
        : !1;
    case "maggot":
      return wn(n, "ult") && s <= 13.2 && x0(n, "ult") >= se.pokeMana
        ? (_s(n, t, Oa.maggot.ult.delay, 0, Bt), Bc(n, "ult", Bt), !0)
        : wn(n, "s1") && s <= 8.2 && x0(n, "s1") >= se.pokeMana && !e.buffs.some((b) => b.id === "maggot_spray")
          ? (_s(n, t, 0.15, 0, Bt), $s(n, "s1", Bt), !0)
          : !1;
    case "horseman":
      if (e5(e, "horseman_kick_charge") && wn(n, "s1")) return ($s(n, "s1", t.pos), !0);
      return wn(n, "s1") && s <= 5.8 && x0(n, "s1") >= se.pokeMana && !e5(e, "horseman_charge")
        ? ($s(n, "s1", t.pos), !0)
        : wn(n, "s2") && s <= 5.0 && x0(n, "s2") >= se.pokeMana
          ? (n.act.castSelf("s2"), !0)
          : !1;
    case "cow": {
      const kickR = Math.max(4.0, Math.min(13.0, 5.5 + ((e.stats.moveSpeed || 5.5) - 4.5) * 0.95));
      if (e5(e, "cow_squat") && wn(n, "s1") && (n.hpR < 0.45 || n.heroesOnMe > 1)) return (n.act.castSelf("s1"), !0);
      if (!e5(e, "cow_squat") && !e5(e, "cow_exhaust") && wn(n, "s1") && s > 6.5 && n.hpR > 0.72 && x0(n, "s1") >= 0.5)
        return (n.act.castSelf("s1"), !0);
      return wn(n, "s2") && s <= kickR && x0(n, "s2") >= se.pokeMana ? (n.act.castTarget("s2", t.id), !0) : !1;
    }
    case "niumo": {
      if (e5(e, "niumo_march")) return !1;
      if (wn(n, "s1") && s <= 6.7 && x0(n, "s1") >= 0.2) return (_s(n, t, 0.3, 0, Bt), $s(n, "s1", Bt), !0);
      if (wn(n, "s2") && s <= 5.0 && x0(n, "s2") >= 0.35 && !e5(e, "niumo_ult") && n.adv >= 0.85) {
        _s(n, t, 0.2, 0, Bt);
        const dx = Bt.x - e.pos.x,
          dy = Bt.y - e.pos.y,
          d = Math.hypot(dx, dy) || 1;
        if (Cl(n, dx / d, dy / d, 4.0)) return ($s(n, "s2", Bt), !0);
      }
      return !1;
    }
    case "monkey": {
      if (wn(n, "s1") && x0(n, "s1") >= 0.26 && n.time - (n._mkPeelAt ?? -99) >= 1.6) {
        const spot = monkeyPickPeelSpot(n, t);
        if (spot) return ((n._mkPeelAt = n.time), Bc(n, "s1", spot), !0);
      }
      if (wn(n, "s2") && s <= 8.8 && x0(n, "s2") >= 0.45 && (uh(t) > 0.2 || n.adv >= 0.95))
        return (_s(n, t, 0.2, 21, Bt), Bc(n, "s2", Bt), !0);
      return !1;
    }
    case "slime": {
      if (e5(e, "slime_wall_bounce") && wn(n, "s2") && s <= 10.5) return (_s(n, t, 0.14, 30, Bt), $s(n, "s2", Bt), !0);
      if (!e5(e, "slime_cling") && wn(n, "s1") && x0(n, "s1") >= 0.35 && s <= 5.6 + t.radius && n.adv >= 0.9)
        return (n.act.castTarget("s1", t.id), !0);
      return !1;
    }
    case "magnet": {
      const sticks = e.h?._mgSticks || [];
      if (sticks.length > 0 && sticks.some((st) => st.state !== "flying")) {
        n.v.command({ type: "magnetPull", active: !0 });
      } else if (e.h?._mgPullHeld) {
        n.v.command({ type: "magnetPull", active: !1 });
      }
      if (e5(t, "paperboy_suona") && wn(n, "s1") && !e5(e, "magnet_s1_spin") && s <= 5.5 + t.radius) {
        const toAng = Math.atan2(t.pos.y - e.pos.y, t.pos.x - e.pos.x),
          startAng = toAng - 3.66;
        return (n.act.castDir("s1", Math.cos(startAng), Math.sin(startAng)), !0);
      }
      if (wn(n, "s2") && sticks.length === 0 && x0(n, "s2") >= se.pokeMana && s <= 10.4) {
        _s(n, t, 0.14, 20.5, Bt);
        return ($s(n, "s2", Bt), !0);
      }
      return !1;
    }
    case "doll": {
      const { all: myDolls, small: smallDolls } = dollGetDolls(n);
      if (wn(n, "s1") && x0(n, "s1") >= 0.22 && s <= 9.2) {
        if (smallDolls.length < 3) {
          dollPlaceAhead(n, t.pos, smallDolls, Bt);
          return (Bc(n, "s1", Bt), !0);
        }
        const wind = dollPickWindupTarget(n, myDolls, t.pos);
        if (wind) return (Bc(n, "s1", wind.pos), !0);
        if (smallDolls.length < 4 && x0(n, "s1") >= 0.45 && s <= 8.4) {
          dollPlaceAhead(n, t.pos, smallDolls, Bt);
          return (Bc(n, "s1", Bt), !0);
        }
      }
      if (wn(n, "s2") && myDolls.length >= 2 && x0(n, "s2") >= 0.42 && s <= 10.0 && n.nearFoeD >= 5.2) {
        _s(n, t, 0.2, 0, Bt);
        return (Bc(n, "s2", Bt), !0);
      }
      return !1;
    }
    case "skeleton": {
      const sk = e.skel,
        armBf = e.buffs.find((b) => b.id === "skeleton_arm_buff");
      if (armBf && wn(n, "s1") && (s > 3.6 || armBf.timeLeft <= 0.85) && s <= 8.2) {
        return (_s(n, t, 0.14, 18.5, Bt), Bc(n, "s1", Bt), !0);
      }
      const hCap = sk ? sk.headCap || sk.cap : 1;
      if (sk && sk.body > 0 && (sk.arm <= 0 || sk.leg <= 0) && wn(n, "s1") && !armBf && sk.head > hCap * 0.38 && x0(n, "s1") >= 0.2) {
        return (n.act.castSelf("s1"), !0);
      }
      if (!armBf && wn(n, "s1") && (!sk || (sk.body > 0 && sk.arm > 0 && sk.leg > 0)) && s <= 3.9 && x0(n, "s1") >= se.pokeMana) {
        return (n.act.castSelf("s1"), !0);
      }
      return !1;
    }
    case "dungbeetle": {
      if (e5(e, "dungbeetle_dig") || e5(e, "dungbeetle_ult")) return !1;
      const pushing = e5(e, "dungbeetle_pushing"),
        tier = dbAiTier(e);
      if (!pushing && wn(n, "s1") && x0(n, "s1") >= Math.max(se.pokeMana, 0.42) && s >= 5.5 && n.hpR > 0.6) {
        return (n.act.castSelf("s1"), !0);
      }
      if (pushing && (tier >= 2 || e.mana < 70) && wn(n, "s1") && s <= 13.5 && x0(n, "s1") >= se.pokeMana && dbAiFacingToward(e, t.pos, 0.85)) {
        return (n.act.castSelf("s1"), !0);
      }
      return !1;
    }
  }
}

function oy(n, t, e) {
  if (t.length === 0) return !1;
  const s = n.me,
    i = e ? se.jungleMana : se.waveclearMana,
    a = e ? 1 : 3,
    holdSlot = n._reserveExecuteSlot && n.time < (n._reserveExecuteUntil ?? 0) ? n._reserveExecuteSlot : null,
    o = (l) => l !== holdSlot && wn(n, l) && x0(n, l) >= i,
    r = t[0];
  const _ai = HERO_AI_HOOKS.get(n.heroId);
  if (_ai?.clear) return !!_ai.clear(n, t, e, { me: s, manaFloor: i, minCnt: a, canCast: o, first: r });
  switch (n.heroId) {
    case "panyue": {
      if (!o("s2")) return !1;
      let l = 0;
      for (const c of t) ye(s.pos, c.pos) <= 4.5 + c.radius && l++;
      return l >= a + (e ? 0 : 1) ? (n.act.castSelf("s2"), !0) : !1;
    }
    case "chijin":
      if (o("s1") && Dd(t, 4, Bt) >= a && ye(s.pos, Bt) <= 4.5)
        return (n.act.castDir("s1", Bt.x - s.pos.x, Bt.y - s.pos.y), !0);
      if (e && n.foesNear === 0 && o("s2") && ye(s.pos, r.pos) <= 5.2 && ye(s.pos, r.pos) >= 1.4) {
        const l = r.pos.x - s.pos.x,
          c = r.pos.y - s.pos.y,
          f = Math.hypot(l, c) || 1;
        if (Cl(n, l / f, c / f, Math.min(5.0, f))) return (n.act.castDir("s2", l, c), !0);
      }
      return !1;
    case "xingli": {
      if (o("s1")) {
        Dd(t, 4, Bt);
        const l = Bt.x - s.pos.x,
          c = Bt.y - s.pos.y;
        if (Math.hypot(l, c) <= 11 && J2(n, t, l, c, 12, 0.65) >= a) return (n.act.castDir("s1", l, c), !0);
      }
      return wn(n, "s2") && x0(n, "s2") >= i + 0.1 && Dd(t, 3.4, Bt) >= a + 1 && ye(s.pos, Bt) <= 9
        ? (n.act.castAt("s2", Bt), !0)
        : !1;
    }
    case "fengling": {
      if (o("s1")) {
        Dd(t, 4, Bt);
        const l = Bt.x - s.pos.x,
          c = Bt.y - s.pos.y;
        if (Math.hypot(l, c) <= 12 && J2(n, t, l, c, 14, 0.65) >= a) return (n.act.castDir("s1", l, c), !0);
      }
      return !1;
    }
    case "mushroom": {
      if (!o("s2")) return !1;
      Dd(t, 4, Bt);
      const l = Bt.x - s.pos.x,
        c = Bt.y - s.pos.y,
        f = Math.hypot(l, c);
      return f <= 6 && J2(n, t, l, c, 6.2, 0.85) >= a + (e ? 0 : 1)
        ? (n.act.castDir("s2", l, c), !0)
        : !1;
    }
    case "yeque": {
      if (o("s2") && ye(s.pos, r.pos) <= 3.6 + r.radius)
        return (n.act.castDir("s2", r.pos.x - s.pos.x, r.pos.y - s.pos.y), !0);
      if (o("s1")) {
        Dd(t, 4, Bt);
        const l = Bt.x - s.pos.x,
          c = Bt.y - s.pos.y,
          f = Math.hypot(l, c);
        if (f > 0.8 && f <= 6 && J2(n, t, l, c, 6.5, 1) >= a && Cl(n, l / f, c / f, 6.5))
          return (n.act.castDir("s1", l, c), !0);
      }
      return !1;
    }
    case "xuesong":
      return s.buffs.some((b) => b.id === "xuesong_sand") && wn(n, "s1") && Dd(t, 3, Bt) >= a && ye(s.pos, Bt) <= 8.5
        ? (n.act.castAt("s1", Bt), !0)
        : !1;
    case "stone": {
      const training = e5(s, "stone_train"),
        hasCorpse = e5(s, "stone_corpse");
      if (hasCorpse && wn(n, "s2") && Dd(t, 2.6, Bt) >= (training ? 1 : a) && ye(s.pos, Bt) <= 7.5)
        return (n.act.castAt("s2", Bt), !0);
      if (!hasCorpse && (training ? wn(n, "s2") && x0(n, "s2") >= 0.16 : o("s2")) && ye(s.pos, r.pos) <= 5.5 + r.radius && t.length >= (e || training ? 1 : 2))
        return (n.act.castTarget("s2", r.id), !0);
      if (!training && wn(n, "s1") && x0(n, "s1") >= 0.25 && n.hpR > 0.58 && (n.foesNear === 0 || (n.foesNear === 1 && n.adv >= 0.95 && n.nearFoeD >= 5.2)) && ye(s.pos, r.pos) <= 2.9)
        return (n.act.castSelf("s1"), !0);
      return !1;
    }
    case "scallion": {
      if (!o("s1")) return !1;
      Dd(t, 3.6, Bt);
      const l = Bt.x - s.pos.x,
        c = Bt.y - s.pos.y;
      return Math.hypot(l, c) <= 8.5 && J2(n, t, l, c, 8.8, 1.15) >= a ? (n.act.castDir("s1", l, c), !0) : !1;
    }
    case "paperboy":
      return !1;
    case "maggot": {
      if (o("ult") && Dd(t, 2.6, Bt) >= a && ye(s.pos, Bt) <= 13) return (n.act.castAt("ult", Bt), !0);
      if (o("s1") && !s.buffs.some((b) => b.id === "maggot_spray")) {
        Dd(t, 3.4, Bt);
        const l = Bt.x - s.pos.x,
          c = Bt.y - s.pos.y;
        if (Math.hypot(l, c) <= 8.2 && J2(n, t, l, c, 8.5, 1.2) >= a) return (n.act.castDir("s1", l, c), !0);
      }
      return !1;
    }
    case "horseman": {
      if (e5(s, "horseman_kick_charge") && wn(n, "s1")) return (n.act.castDir("s1", r.pos.x - s.pos.x, r.pos.y - s.pos.y), !0);
      if (o("s2") && ye(s.pos, r.pos) <= 4.8 && t.length >= a) return (n.act.castSelf("s2"), !0);
      if (o("s1") && Dd(t, 3.4, Bt) >= a && ye(s.pos, Bt) <= 4.0)
        return (n.act.castDir("s1", Bt.x - s.pos.x, Bt.y - s.pos.y), !0);
      return !1;
    }
    case "cow": {
      const kickR = Math.max(4.0, Math.min(13.0, 5.5 + ((s.stats.moveSpeed || 5.5) - 4.5) * 0.95));
      if (o("s2") && ye(s.pos, r.pos) <= kickR + r.radius && t.length >= (e ? 1 : 2))
        return (n.act.castTarget("s2", r.id), !0);
      // 打野位避免刷野时频开深蹲吃 8 秒 40% 力竭减速拖慢转野效率；线上则照常安全深蹲叠层
      if (!e && !e5(s, "cow_squat") && !e5(s, "cow_exhaust") && o("s1") && n.hpR > 0.7 && n.foesNear === 0 && ye(s.pos, r.pos) <= 3.0)
        return (n.act.castSelf("s1"), !0);
      return !1;
    }
    case "niumo": {
      if (e5(s, "niumo_march")) return !1;
      if (o("s1") && Dd(t, 3.2, Bt) >= a && ye(s.pos, Bt) <= 6.6)
        return (n.act.castDir("s1", Bt.x - s.pos.x, Bt.y - s.pos.y), !0);
      if (o("s2") && (e || n.foesNear === 0) && Dd(t, 2.8, Bt) >= (e ? 1 : 3) && ye(s.pos, Bt) <= 4.8) {
        const l = Bt.x - s.pos.x,
          c = Bt.y - s.pos.y,
          f = Math.hypot(l, c) || 1;
        if (Cl(n, l / f, c / f, 4.0)) return (n.act.castDir("s2", l, c), !0);
      }
      return !1;
    }
    case "monkey": {
      if (o("s2") && Dd(t, 2.8, Bt) >= a && ye(s.pos, Bt) <= 8.8) return (n.act.castAt("s2", Bt), !0);
      return !1;
    }
    case "slime": {
      if (e5(s, "slime_ball_charge") && wn(n, "s2")) return (n.act.castDir("s2", r.pos.x - s.pos.x, r.pos.y - s.pos.y), !0);
      if (o("s2") && (e || n.foesNear === 0) && Dd(t, 2.6, Bt) >= a && ye(s.pos, Bt) <= 5.8)
        return (n.act.castDir("s2", Bt.x - s.pos.x, Bt.y - s.pos.y), !0);
      return !1;
    }
    case "magnet": {
      if (o("s1") && !e5(s, "magnet_s1_spin") && Dd(t, 4.8, Bt) >= a && ye(s.pos, Bt) <= 5.2)
        return (n.act.castDir("s1", Bt.x - s.pos.x, Bt.y - s.pos.y), !0);
      return !1;
    }
    case "doll": {
      const { all: myDolls, small: smallDolls } = dollGetDolls(n);
      if (o("s1") && Dd(t, 2.4, Bt) >= (e ? 1 : 2) && ye(s.pos, Bt) <= 8.4) {
        if (smallDolls.length < 3) {
          dollPlaceAhead(n, Bt, smallDolls, Bt);
          return (n.act.castAt("s1", Bt), !0);
        }
        const wind = dollPickWindupTarget(n, myDolls, Bt);
        if (wind) return (n.act.castAt("s1", wind.pos), !0);
        if (smallDolls.length < 4) return (n.act.castAt("s1", Bt), !0);
      }
      return !1;
    }
    case "skeleton": {
      const sk = s.skel,
        armBf = s.buffs.find((b) => b.id === "skeleton_arm_buff");
      if (armBf && wn(n, "s1") && armBf.timeLeft <= 0.8 && Dd(t, 2.4, Bt) >= 1 && ye(s.pos, Bt) <= 8.2) {
        return (Bc(n, "s1", Bt), !0);
      }
      if (!armBf && o("s1") && (!sk || (sk.body > 0 && sk.arm > 0 && sk.leg > 0)) && Dd(t, 3.2, Bt) >= a && ye(s.pos, Bt) <= 4.2) {
        return (n.act.castSelf("s1"), !0);
      }
      return !1;
    }
    case "dungbeetle": {
      if (e5(s, "dungbeetle_dig") || e5(s, "dungbeetle_ult")) return !1;
      const pushing = e5(s, "dungbeetle_pushing"),
        tier = dbAiTier(s);
      if (!pushing && o("s1") && s.mana / Math.max(1, s.stats.maxMana) >= 0.42 && (e || n.foesNear === 0)) {
        n._dbMode = "small";
        n._dbSmallBornAt = n.time + 1.4;
        return (n.act.castSelf("s1"), !0);
      }
      if (pushing && (tier < 4 || s.mana < 65) && o("s1") && Dd(t, 2.8, Bt) >= a && ye(s.pos, Bt) <= 10.5 && dbAiFacingToward(s, Bt, 0.75)) {
        n._dbMode = null;
        return (n.act.castSelf("s1"), !0);
      }
      if (!pushing && o("s2") && ye(s.pos, r.pos) <= 6.2 && t.length >= a) {
        return (Bc(n, "s2", r.pos), !0);
      }
      return !1;
    }
  }
}

function Kd(n, t, e, s, i) {
  const a = Math.atan2(s, e);
  for (const o of [0, 0.5, -0.5, 1, -1]) {
    const r = a + o,
      l = Math.cos(r),
      c = Math.sin(r);
    if (
      ((Bt.x = n.me.pos.x + l * i),
      (Bt.y = n.me.pos.y + c * i),
      !!n.v.lineClear(n.me.pos, Bt) && n.v.enemyStructureCovering(Bt, 0) === null)
    )
      return (n.act.castDir(t, l, c), !0);
  }
  return !1;
}

function a6(n, t, e) {
  const s = n.nearFoe,
    i = s !== null && n.nearFoeD < 7;
  const _ai = HERO_AI_HOOKS.get(n.heroId);
  if (_ai?.flee) return !!_ai.flee(n, t, e, { me: n.me, nearFoe: s, threatened: i });
  switch (n.heroId) {
    case "panyue":
      if (i && wn(n, "s2", !0) && n.nearFoeD < 4.5) return (n.act.castSelf("s2"), !0);
      if (wn(n, "s1", !0) && Kd(n, "s1", t, e, 7.5)) return !0;
      if (n.hpR < 0.25 && wn(n, "ult", !0)) {
        const a = Math.hypot(t, e) || 1;
        ((Bt.x = n.me.pos.x + (t / a) * 9.5), (Bt.y = n.me.pos.y + (e / a) * 9.5));
        const o = n.v.nearestWalkable(Bt);
        if (n.v.enemyStructureCovering(o, 0) === null) return (n.act.castAt("ult", o), !0);
      }
      return !1;
    case "chijin":
      return wn(n, "s2", !0) && Kd(n, "s2", t, e, 5.5);
    case "xingli":
      return i && s && wn(n, "s2", !0)
        ? ((Bt.x = s.pos.x + (n.me.pos.x - s.pos.x) * 0.3),
          (Bt.y = s.pos.y + (n.me.pos.y - s.pos.y) * 0.3),
          n.act.castAt("s2", Bt),
          !0)
        : !1;
    case "fengling":
      return wn(n, "s2", !0) && Kd(n, "s2", t, e, 5)
        ? !0
        : i && s && wn(n, "s1", !0) && n.hpR > 0.2
          ? (_s(n, s, 0.12, Ii(n, "s1", "speed"), Bt), $s(n, "s1", Bt), !0)
          : !1;
    case "mushroom":
      if (wn(n, "s1", !0) && Kd(n, "s1", t, e, 8)) return !0;
      return i && s && wn(n, "s2", !0) && n.nearFoeD < 6
        ? (n.act.castDir("s2", s.pos.x - n.me.pos.x, s.pos.y - n.me.pos.y), !0)
        : !1;
    case "yeque":
      return wn(n, "s1", !0) && Kd(n, "s1", t, e, 6.5);
    case "xuesong": {
      const onPole = n.me.buffs.some((b) => b.id === "xuesong_pole"),
        hasSand = n.me.buffs.some((b) => b.id === "xuesong_sand"),
        hasScoop = n.me.buffs.some((b) => b.id === "xuesong_scoop");
      if (hasScoop) return xuesongHandleScoop(n);
      // 哪怕在往后撤，只要大招好了且在自家塔附近，直接反手把追兵铲回塔下送走！
      if (!onPole && i && s && n.hpR >= 0.32 && wn(n, "ult", !0) && n.nearFoeD <= 6.5) {
        const ownTow = xuesongNearestOwnTower(n, 18);
        if (ownTow || n.friendsNear >= 1) {
          n.brain.callFocus(s.id, n.time);
          return (n.act.castTarget("ult", s.id), !0);
        }
      }
      if (onPole && wn(n, "s2", !0)) {
        const a = Math.hypot(t, e) || 1;
        ((Bt.x = n.me.pos.x + (t / a) * 7.2), (Bt.y = n.me.pos.y + (e / a) * 7.2));
        const o = n.v.nearestWalkable(Bt);
        return (n.act.castAt("s2", o), !0);
      }
      if (hasSand && i && s && n.nearFoeD <= 8.5 && wn(n, "s1", !0)) return (Bc(n, "s1", s.pos), !0);
      if (!onPole && i && wn(n, "s2", !0)) return (n.act.castSelf("s2"), !0);
      return !1;
    }
    case "stone": {
      if (n.me.buffs.some((b) => b.id === "stone_train") && wn(n, "s1", !0)) return (n.act.castSelf("s1"), !0);
      if (n.hpR < 0.3 && wn(n, "ult", !0)) {
        const a = Math.hypot(t, e) || 1;
        ((Bt.x = n.me.pos.x + (t / a) * 10.5), (Bt.y = n.me.pos.y + (e / a) * 10.5));
        const o = n.v.nearestWalkable(Bt);
        if (n.v.enemyStructureCovering(o, 0) === null) return (n.act.castAt("ult", o), !0);
      }
      return !1;
    }
    case "scallion": {
      if (e5(n.me, "scallion_beam") && wn(n, "ult", !0)) return (n.act.castSelf("ult"), !0);
      if (i && s && n.nearFoeD <= 8.5 && wn(n, "s1", !0) && n.hpR > 0.22)
        return (_s(n, s, 0.1, 0, Bt), $s(n, "s1", Bt), !0);
      if (!e5(n.me, "scallion_beam") && n.hpR < 0.25 && wn(n, "ult", !0)) {
        const a = Math.hypot(t, e) || 1;
        ((Bt.x = n.me.pos.x + (t / a) * 7.2), (Bt.y = n.me.pos.y + (e / a) * 7.2));
        const o = n.v.nearestWalkable(Bt);
        if (n.v.enemyStructureCovering(o, 0) === null) return (n.act.castAt("ult", o), !0);
      }
      return !1;
    }
    case "paperboy": {
      if (i && wn(n, "s1", !0) && n.nearFoeD <= 8.3) return (n.act.castSelf("s1"), !0);
      if (i && wn(n, "ult", !0) && n.heroesOnMe > 0 && n.nearFoeD <= 8.5)
        return (n.act.castTarget("ult", n.me.id), !0);
      if (wn(n, "s2", !0)) return (n.act.castTarget("s2", n.me.id), !0);
      return !1;
    }
    case "maggot": {
      if (i && s && wn(n, "ult", !0) && n.nearFoeD <= 12) {
        ((Bt.x = s.pos.x + (n.me.pos.x - s.pos.x) * 0.35), (Bt.y = s.pos.y + (n.me.pos.y - s.pos.y) * 0.35));
        return (n.act.castAt("ult", Bt), !0);
      }
      return !1;
    }
    case "horseman": {
      if (e5(n.me, "horseman_kick_charge") && i && s && wn(n, "s1", !0)) return ($s(n, "s1", s.pos), !0);
      if (wn(n, "s2", !0) && (D3(n.me) || uh(n.me) > 0.15 || (i && n.nearFoeD <= 5.2))) return (n.act.castSelf("s2"), !0);
      if (wn(n, "ult", !0) && n.hpR < 0.45) return (n.act.castSelf("ult"), !0);
      return !1;
    }
    case "cow": {
      if (e5(n.me, "cow_squat") && wn(n, "s1", !0)) return (n.act.castSelf("s1"), !0);
      if (e5(n.me, "cow_stomp_ready") && i && n.nearFoeD <= 4.7 && wn(n, "ult", !0)) return (n.act.castSelf("ult"), !0);
      // 大招优先留着满血主动开团，只在快死且被人贴脸时才用来保命
      if (!e5(n.me, "cow_stomp_ready") && wn(n, "ult", !0) && n.hpR < 0.22 && i && n.nearFoeD < 4.5)
        return (n.act.castSelf("ult"), !0);
      return !1;
    }
    case "niumo": {
      if (e5(n.me, "niumo_march")) return !1;
      if (wn(n, "ult", !0) && i && (n.hpR < 0.35 || D3(n.me) || uh(n.me) > 0.25) && (nmStacks(s) >= 2 || n.foesNear >= 2))
        return (n.act.castSelf("ult"), !0);
      if (wn(n, "s2", !0) && (D3(n.me) || uh(n.me) > 0.2) && Kd(n, "s2", t, e, 4.2)) return !0;
      if (i && n.nearFoeD <= 6.6 && wn(n, "s1", !0)) return (_s(n, s, 0.25, 0, Bt), $s(n, "s1", Bt), !0);
      return !1;
    }
    case "monkey": {
      if (i && s && n.nearFoeD <= 7.8) {
        if (wn(n, "s1", !0) && n.time - (n._mkPeelAt ?? -99) >= 0.85 && monkeyPeelCount(n) < (Se.monkey.passive.values.maxPeels || 8)) {
          const spot = monkeyPickPeelSpot(n, s);
          if (spot) return ((n._mkPeelAt = n.time), Bc(n, "s1", spot), !0);
          if (n.nearFoeD >= 3.4) {
            ((Bt.x = s.pos.x + (n.me.pos.x - s.pos.x) * 0.45), (Bt.y = s.pos.y + (n.me.pos.y - s.pos.y) * 0.45));
            if (n.v.walkable(Bt, 0.55) && !monkeyOwnTowerBlocked(n, Bt))
              return ((n._mkPeelAt = n.time), n.act.castAt("s1", Bt), !0);
          }
        }
        if (wn(n, "s2", !0)) {
          ((Bt.x = s.pos.x + (n.me.pos.x - s.pos.x) * 0.45), (Bt.y = s.pos.y + (n.me.pos.y - s.pos.y) * 0.45));
          return (n.act.castAt("s2", Bt), !0);
        }
      }
      return !1;
    }
    case "slime": {
      if (e5(n.me, "slime_wall_bounce") && wn(n, "s2", !0) && Kd(n, "s2", t, e, 10.5)) return !0;
      if (e5(n.me, "slime_ball_charge") && wn(n, "s2", !0)) return (n.act.castDir("s2", t, e), !0);
      if (wn(n, "ult", !0) && (n.hpR < 0.34 || (i && n.nearFoeD < 4.5 && n.hpR < 0.5))) return (n.act.castSelf("ult"), !0);
      if (wn(n, "s2", !0) && Kd(n, "s2", t, e, 5.2)) return !0;
      return !1;
    }
    case "magnet": {
      if (n.me.h?._mgPullHeld) n.v.command({ type: "magnetPull", active: !1 });
      if (wn(n, "ult", !0) && n.hpR < 0.28 && i && n.nearFoeD < 5.5) return (n.act.castSelf("ult"), !0);
      return !1;
    }
    case "doll": {
      if (i && wn(n, "s2", !0) && n.nearFoeD < 5.4) return (n.act.castAt("s2", n.me.pos), !0);
      if (i && s && wn(n, "s1", !0) && n.nearFoeD < 6.8) {
        Bt.x = s.pos.x + (n.me.pos.x - s.pos.x) * 0.45;
        Bt.y = s.pos.y + (n.me.pos.y - s.pos.y) * 0.45;
        return (n.act.castAt("s1", Bt), !0);
      }
      return !1;
    }
    case "skeleton": {
      const rems = skelGetRemnants(n),
        s2R = skelS2Range(n.me);
      if (wn(n, "s2", !0) && rems.all.length > 0) {
        const esc = skelPickRemnant(n, rems.all, s2R, "escape", n.home);
        if (esc && (esc.summon?.skelPart === "head" || ye(esc.pos, n.home) + 2.2 < ye(n.me.pos, n.home) || (n.nearFoe && ye(esc.pos, n.nearFoe.pos) > n.nearFoeD + 2.5))) {
          return (Bc(n, "s2", esc.pos), !0);
        }
      }
      return !1;
    }
    case "dungbeetle": {
      if (e5(n.me, "dungbeetle_ult")) return !1;
      if (wn(n, "s2", !0)) {
        const pushing = e5(n.me, "dungbeetle_pushing"),
          maxR = pushing ? 12.2 : 7.3,
          parked = dbOwnParkedBalls(n);
        let bestBall = null,
          bestHomeD = ye(n.me.pos, n.home) - 1.5;
        for (const b of parked) {
          if (ye(n.me.pos, b.pos) <= maxR) {
            const hd = ye(b.pos, n.home);
            if (hd < bestHomeD) {
              bestHomeD = hd;
              bestBall = b;
            }
          }
        }
        if (bestBall) return (Bc(n, "s2", bestBall.pos), !0);
        const a = Math.hypot(t, e) || 1;
        ((Bt.x = n.me.pos.x + (t / a) * (maxR - 0.6)), (Bt.y = n.me.pos.y + (e / a) * (maxR - 0.6)));
        return (Bc(n, "s2", Bt), !0);
      }
      return !1;
    }
  }
}

const cl = { x: 0, y: 0 },
  Ao = { kill: null, push: null, wait: null };

function iV(n) {
  if (!n.style.support) return null;
  for (const t of n.friends) {
    const e = Se[t.heroId].role;
    if ((e === "marksman" || e === "mage") && ye(t.pos, n.me.pos) < 13) return t;
  }
  return null;
}

function aV(n, t, e) {
  if (((Ao.kill = null), (Ao.push = null), (Ao.wait = null), n.foeMinions.length === 0)) return Ao;
  const s = n.me,
    i = n.v,
    a = Se[n.heroId].basicAttack,
    o = s.stats.attackRange,
    r = 1 / Math.max(0.1, s.stats.attackSpeed),
    l = Math.min(r, 0.7) * a.windup,
    c = a.projectileSpeed ?? 0,
    f = i.attackCooldown(),
    d = Math.max(1, s.stats.moveSpeed),
    h = n.ranged ? 6.5 : 7.5,
    u = n.myStruct;
  let m = 1 / 0,
    x = 1 / 0,
    p = 1 / 0;
  for (const g of n.foeMinions) {
    const y = ye(s.pos, g.pos) - g.radius,
      v = Math.max(0, y - o),
      isBigMinion = g.minionType === "siege" || g.minionType === "super",
      foeSafe = n.safeFromFoes(g) || (isBigMinion && !n.inFoeRange && n.hpR >= 0.34 && n.adv >= 0.72);
    if (
      v > h ||
      !n.safeToHit(g) ||
      !foeSafe ||
      (e && g.targetId !== s.id && !(u && g.targetId === u.id))
    )
      continue;
    const _ = 600 / (600 + g.stats.armor),
      k = s.stats.ad * _;
    let M = 0;
    for (const T of n.myMinions) T.targetId === g.id && (M += T.stats.ad * T.stats.attackSpeed * _);
    u && u.targetId === g.id && (M += u.stats.ad * yr.minionMult * u.stats.attackSpeed * _);
    const S = v / d + l + (c > 0 ? Math.min(y, o) / c : 0) + f + n.interval * 0.55,
      b = g.hp - M * S,
      w = k * (M > 0 ? 1.08 : 1) * (1 + i.rng.range(-1, 1) * n.prof.lastHitError);
    if (b <= w) {
      if (t && (t.targetId === g.id || b > w * 0.4)) continue;
      const T = b - (isBigMinion ? 750 : 0);
      T < m && ((m = T), (Ao.kill = g));
      continue;
    }
    if (M > 0) {
      const T = (g.hp - k) / M - S;
      T > n.interval * 0.4 && T < r * 0.85 && T < p && ((p = T), (Ao.wait = g));
    }
    g.hp < x && ((x = g.hp), (Ao.push = g));
  }
  return (Ao.kill && n.prof.lastHitSkip > 0 && i.rng.chance(n.prof.lastHitSkip) && (Ao.kill = null), Ao);
}

// 技能补刀：当炮车/残血小兵快被自家兵打死、普攻正在 CD 或被敌方压走位时，用低冷却小技能稳稳补刀不漏经济！
function trySkillLastHit(n, carry) {
  if (carry || n.v.busy() || n.foeMinions.length === 0 || n.manaR < 0.32) return !1;
  const s = n.me,
    slot = wn(n, "s1") ? "s1" : wn(n, "s2") ? "s2" : null;
  if (!slot) return !1;
  const def = Se[n.heroId]?.skills?.[slot],
    cast = def?.cast;
  if (!cast || cast.type === "self") return !1;
  // 辅助/位移保命型技能不用来随便补普通小兵
  if (n.style.support) return !1;
  const maxR = Math.min(11.5, (cast.range || 6.5) + 0.6),
    estDmg = Math.max(85, s.stats.ad * 1.05 + s.stats.ap * 0.72 + s.level * 18);
  let best = null,
    bestPri = -1e9;
  for (let i = 0; i < n.foeMinions.length; i++) {
    const m = n.foeMinions[i];
    if (!m.alive || m.hp > estDmg) continue;
    const dm = ye(s.pos, m.pos) - m.radius;
    if (dm > maxR) continue;
    const isBig = m.minionType === "siege" || m.minionType === "super",
      needSkill = isBig || n.v.attackCooldown() > 0.22 || dm > s.stats.attackRange + 0.4 || n.respect;
    if (!needSkill) continue;
    if (!n.safeToHit(m) && dm < s.stats.attackRange) continue;
    const pri = (isBig ? 200 : 40) - m.hp * 0.2 - dm * 2;
    if (pri > bestPri) ((bestPri = pri), (best = m));
  }
  if (!best) return !1;
  if (cast.type === "target") n.act.castTarget(slot, best.id);
  else if (cast.type === "position") n.act.castAt(slot, best.pos);
  else n.act.castDir(slot, best.pos.x - s.pos.x, best.pos.y - s.pos.y);
  n.label = "lane:skill-cs";
  return !0;
}

function tdSegDist(fromPos, target) {
  const headDist = ye(fromPos, target.pos);
  if (target && target.heroId === "thunderdragon" && target.tdSegs && target.tdSegs.length > 0) {
    const s0 = target.tdSegs[0],
      headExposed = !!(s0 && s0.burrow < 0.85 && !target.rt?.untargetable);
    let bestDist = 1 / 0,
      bestR = target.radius,
      bestX = target.pos.x,
      bestY = target.pos.y,
      bestIdx = -1;
    for (let i = 0; i < target.tdSegs.length; i++) {
      const sg = target.tdSegs[i];
      if (sg.burrow >= 0.85) continue;
      if (target.rt?.untargetable && i === 0) continue;
      const r = sg.r ?? sg.hitRadius ?? target.radius,
        d = Math.hypot(sg.x - fromPos.x, sg.y - fromPos.y);
      if (d - r < bestDist - bestR) {
        bestDist = d;
        bestR = r;
        bestX = sg.x;
        bestY = sg.y;
        bestIdx = i;
      }
    }
    if (bestIdx >= 0) {
      return {
        dist: bestDist,
        r: bestR,
        x: bestX,
        y: bestY,
        idx: bestIdx,
        headDist,
        headExposed,
        headX: s0.x,
        headY: s0.y,
        headR: s0.r ?? s0.hitRadius ?? target.radius,
      };
    }
    return { dist: headDist, r: target.radius, x: target.pos.x, y: target.pos.y, idx: -1, headDist, headExposed: !1 };
  }
  return { dist: headDist, r: target.radius, x: target.pos.x, y: target.pos.y, idx: -1, headDist, headExposed: !1 };
}

function oV(n, t, e) {
  const s = n.me,
    i = n.v,
    l = s.stats.attackRange,
    _ai = HERO_AI_HOOKS.get(n.heroId),
    pbAggressive =
      n.heroId === "paperboy" && n.nearFoe !== null && n.nearFoeD <= 8.4 && (n.adv >= 0.52 || e5(n.me, "paperboy_effigy_ready")),
    nmBully =
      n.heroId === "niumo" && n.nearFoe !== null && n.nearFoeD <= 6.8 && n.adv >= 0.72 && !e5(n.me, "niumo_march"),
    aiBully = !!(_ai?.bully && _ai.bully(n));
  // 电光独龙尾巴/躯干直接露在敌方攻击范围内而龙头在安全距离外：允许原地白嫖消耗，不必追击
  let freeTdTail = null,
    freeTdInfo = null;
  for (const f of n.foes) {
    if (f.heroId !== "thunderdragon" || !f.tdSegs) continue;
    const inf = tdSegDist(s.pos, f);
    if (inf.idx > 0 && inf.dist - inf.r <= l + 1.35 && inf.headDist > f.stats.attackRange + 1.05) {
      freeTdTail = f;
      freeTdInfo = inf;
      break;
    }
  }
  const bully = pbAggressive || nmBully || aiBully || (freeTdTail !== null && n.hpR >= 0.28);
  if (
    n.foes.length === 0 ||
    (!bully && n.adv < se.advPoke) ||
    n.inFoeRange ||
    (!bully && !n.inMood(_V, e ? Math.min(1, n.prof.harass + se.groupHarass) : n.prof.harass))
  )
    return !1;
  const maxPokeR = _ai?.pokeRange ? (typeof _ai.pokeRange === "function" ? _ai.pokeRange(n) : _ai.pokeRange) : 13.5;
  let a = freeTdTail,
    aInfo = freeTdInfo,
    o = 1 / 0;
  if (!a) {
    for (const f of n.foes) {
      const inf = tdSegDist(s.pos, f),
        d = inf.dist;
      if (d > maxPokeR) continue;
      const h = f.hp / f.stats.maxHp + d * 0.03;
      h < o && ((o = h), (a = f), (aInfo = inf));
    }
  }
  if (!a || (!i.busy() && Uk(n, a) && (n.label = "poke"), t)) return !1;
  // 娃娃组装员是无位移脆皮法师：对线期绝不顶着敌方兵线走上去普攻换血，靠木娃娃消耗即可
  if (n.heroId === "doll" && !freeTdTail && (n.aggroMinions >= 2 || n.foeMinionsWithin(6.2) >= 2 || ye(s.pos, a.pos) < 5.6 || (n.time < 240 && n.foeMinions.length >= 3))) {
    return !1;
  }
  const segInf = aInfo || tdSegDist(s.pos, a),
    r = segInf.dist - segInf.r,
    c = 3 + Math.floor(s.level / 3);
  if (n.aggroMinions > c || !n.safeToHit(a)) return !1;
  if (freeTdTail && a === freeTdTail && r <= l + 1.1) {
    return (n.act.attack(a.id), (n.label = "harass"), !0);
  }
  return (n.ranged ? r <= l + 0.8 && i.attackCooldown() <= 0.25 : nmBully ? r <= l + 1.4 && n.adv >= 0.78 : r <= l + 0.3 && n.adv >= 1)
    ? (n.act.attack(a.id), (n.label = "harass"), !0)
    : !1;
}

function rV(n, t) {
  const e = t.foeStruct;
  if (!e || e.invulnerable || n.towerOnMe) return !1;
  const distToStruct = ye(n.me.pos, e.pos) - e.radius,
    hasTank = (n.tankers > 0 && n.tankHp > 300) || t.atFoeStruct;
  if (!hasTank) return !1;
  if (distToStruct > n.me.stats.attackRange + 13) return !1;
  if (n.foes.length > 0 && n.adv < 0.92) return !1;
  return (n.act.attack(e.id), (n.label = "siege"), !0);
}

function lV(n, t) {
  const e = n.brain;
  if (e.aliveFoes <= 1) return !0;
  const s = Math.min(se.groupMin, e.pushers(n.v, t));
  return n.friendsNear + 1 >= s;
}

function E1(n, t, e) {
  const s = n.me,
    i = n.geo,
    a = n.team,
    o = n.brain.lanes[t],
    r = s.stats.attackRange,
    l = o.foeStruct,
    c = l.stats.attackRange,
    f = i.total(t),
    d = i.prog(a, t, s.pos.x, s.pos.y),
    h = e === "lane" ? iV(n) : null,
    u = n.heroId === "doll" ? Math.max(4.6, r - 0.8) : n.ranged ? Math.max(2.5, r - 2.2) : n.style.support ? 1.6 : 1,
    m = o.allyFront >= o.ownP - 6 ? o.allyFront : -1,
    x = o.enemyFront,
    p = ZG(d, o.ownP + 2.5, Math.max(o.ownP + 2.5, f * 0.5 - 4));
  let g;
  e === "defend"
    ? ((g = o.ownP - 1.5),
      x >= 0 && x < o.ownP + 9 && (g = Math.min(x - u, o.ownP + 3)),
      o.threatHeroes >= 3 &&
        n.friendsNear + 1 < Math.min(o.threatHeroes - 1, n.brain.aliveAllies) &&
        (g = Math.min(g, Math.max(0, o.ownP - se.regroupBack))))
    : m >= 0
      ? ((g = (x >= 0 && Math.abs(x - m) < 12 ? (m + x) * 0.5 : m + 0.5) - u),
        g < d - 3 && (x < 0 || x - d > 10) && (g = Math.max(g, Math.min(d, p))))
      : x >= 0
        ? (g = Math.min(x - u - 1.5, p))
        : (g = p);
  const y = n.respect,
    v = n.myMinions.length === 0 && n.foeMinions.length >= 3;
  if (
    (v && x >= 0 && (g = Math.min(g, x > o.ownP + 7 ? x - se.minionAggro - 1.5 : o.ownP - 3)),
    n.adv < 1.15 || n.poker)
  )
    for (const T of n.foes) {
      const E = i.prog(a, t, T.pos.x, T.pos.y);
      if (i.lateral > 9 || E < d - 2) continue;
      let A = n.respect ? n.threatReach(T) + 1 : T.stats.attackRange + T.radius + s.radius + 0.8;
      if (T === n.poker) A = Math.max(A, T.stats.attackRange + T.radius + s.radius + 2.5);
      else if (n.adv >= 1.15) continue;
      g > E - A && (g = E - A);
    }
  (e === "lane" && n.prof.harass < 0.3 && (g = Math.min(g, f * 0.5 + 3)),
    e === "push" && g > o.foeP - c - 9 && !lV(n, t) && (g = o.foeP - c - 9),
    (n.foeStruct === l ? n.tankers > 0 && n.tankHp > 300 && !n.towerOnMe : o.atFoeStruct) ||
      (g = Math.min(g, o.foeP - (c + se.towerMargin + 0.8))),
    (g = Math.max(g, o.ownP - 4)),
    n.anchorLane === t && Math.abs(g - n.anchorP) < 6 && (g = n.anchorP + (g - n.anchorP) * 0.35),
    (n.anchorLane = t),
    (n.anchorP = g),
    i.point(a, t, g, cl, n.side));
  const k = ye(s.pos, cl);
  if (k > 17) {
    if (e === "defend" && k > 60 && ye(n.home, cl) < k - 35 && n.recallNow()) {
      n.label = "defend:recall";
      return;
    }
    (n.travel(cl.x, cl.y), (n.label = `${e}:go`));
    return;
  }
  const M = h !== null,
    S = e !== "lane" || o.foeHeroes === 0 || n.adv >= 1.3 || o.threatMinions > 0;
  if (n.heroId === "monkey") {
    if (monkeyStackUlt(n)) return;
    if (e5(s, "monkey_ult") && n.foeMinions.length > 0 && !M) {
      const mTgt = monkeyUltFarmTarget(n);
      if (mTgt) {
        (n.act.attack(mTgt.id), (n.label = `${e}:stack`));
        return;
      }
    }
  }
  if (n.heroId === "stone" && stoneLaneWorkout(n, e)) return;
  if (n.heroId === "xuesong") {
    if (xuesongSinisterBait(n)) return;
    if (xuesongPlanPit(n, t, e)) return;
  }
  if (n.heroId === "doll" && dollManageWorkshop(n)) return;
  if (n.heroId === "skeleton" && skelManageLimbs(n)) return;
  const b = aV(n, h, v);
  if (b.kill) {
    (n.act.attack(b.kill.id), (n.label = `${e}:lasthit`));
    return;
  }
  // 普攻冷却期或被压出射程时，用低耗技能补炮车/残血兵，绝不白漏经济
  if (trySkillLastHit(n, h)) return;
  const w = b.wait !== null && !S;
  if (!oV(n, w, e !== "lane") && !rV(n, o)) {
    if (n.heroId === "monkey" && monkeyAnnoyPeel(n)) return;
    // 绝不原地硬吃小兵伤害：有小兵在打自己，或者视野内没有敌方英雄压制但附近有敌兵，立刻用技能+普攻高效清兵发育
    if ((n.minionsOnMe > 0 || (n.foeMinions.length > 0 && n.foes.length === 0 && !n.inFoeRange)) && (!y || n.foes.length === 0)) {
      let bestM = null,
        bestScore = 1 / 0;
      for (const fm of n.foeMinions) {
        if (!n.safeToHit(fm)) continue;
        const dm = ye(s.pos, fm.pos) - fm.radius;
        if (dm > r + 7.5) continue;
        const sc = (fm.targetId === s.id ? -8 : 0) + dm + (fm.hp / Math.max(1, fm.stats.maxHp)) * 2;
        if (sc < bestScore) ((bestScore = sc), (bestM = fm));
      }
      if (bestM) {
        if (!n.v.busy() && n.foeMinions.length >= 2 && n.manaR >= 0.3 && (n.minionsOnMe > 0 || S || !M)) oy(n, n.foeMinions, !1);
        if (n.minionsOnMe > 0 || !M || !w) {
          (n.act.attack(bestM.id), (n.label = `${e}:clear`));
          return;
        }
      }
    }
    if (
      (!M && !n.v.busy() && n.manaR >= 0.34 && (S ? n.foeMinions.length >= 2 : n.foeMinions.length >= 3) && oy(n, n.foeMinions, !1),
      b.push && !M && (!y || n.foes.length === 0 || b.push.hp > s.stats.ad * 2.2) && !w)
    ) {
      (n.act.attack(b.push.id), (n.label = `${e}:push`));
      return;
    }
    if (w && b.wait) {
      const T = b.wait;
      (ye(s.pos, T.pos) - T.radius > r - 0.3 ? n.act.moveTo(T.pos.x, T.pos.y) : n.act.halt(),
        (n.label = `${e}:wait`));
      return;
    }
    // 我方小兵正在压进且无敌兵时，主动随兵线前推压塔，不再傻蹲草丛发呆
    if (n.foeMinions.length === 0 && n.myMinions.length >= 2 && !y && (n.foes.length === 0 || n.adv >= 1.0) && o.allyFront > d + 2.5) {
      const pushP = Math.min(o.allyFront - (n.ranged ? 1.8 : 0.6), o.atFoeStruct ? o.foeP - 2.5 : o.foeP - (c + se.towerMargin + 0.6));
      if (pushP > d + 1.5) {
        i.point(a, t, pushP, cl, n.side * 0.5);
        (n.act.moveTo(cl.x, cl.y), (n.label = `${e}:escort`));
        return;
      }
    }
    holdTactically(n, t, o, cl, y ? `${e}:zoned` : v ? `${e}:wait-wave` : `${e}:hold`, y);
  }
}

const o6 = 6,
  Qp = [],
  ur = { x: 0, y: 0 };

function r6(n, t) {
  for (let e = 0; e < n.buffs.length; e++) if (n.buffs[e].id === t) return !0;
  return !1;
}

function z3(n, t) {
  Qp.length = 0;
  for (const e of n.v.monsters()) e.campId === t && Qp.push(e);
  return (Qp.sort((e, s) => e.hp - s.hp), Qp);
}

const CARNIVORE_JUNGLERS = new Set(["yeque", "chijin", "horseman"]),
  CAMP_EXECUTE_SLOT = {
    yeque: "s2",
    chijin: "s1",
    horseman: "s1",
    skeleton: "s1",
    cow: "s2",
    mushroom: "s2",
    niumo: "s1",
    stone: "s2",
    dungbeetle: "s1",
    thunderdragon: "s1",
    doll: "s1",
    fengling: "s1",
    xingli: "s1",
    scallion: "s1",
  };

function posQuadrant(pos) {
  if (!pos) return -1;
  const x = pos.x,
    y = pos.y;
  if (Math.abs(x + y) < 12 && Math.abs(x - y) < 62) return -1; // 河道中段
  if (x <= -10 && y >= -24 && y <= 24) return 0; // 西野（蓝上）
  if (y >= 10 && x >= -24 && x <= 24) return 1; // 南野（蓝下）
  if (x >= 10 && y >= -24 && y <= 24) return 2; // 东野（红下）
  if (y <= -10 && x >= -24 && x <= 24) return 3; // 北野（红上）
  return x < 0 ? (y > 0 ? 0 : 3) : (y > 0 ? 1 : 2);
}

function isUnseenByEnemies(v, me) {
  const sim = v?.sim;
  if (!sim || !me || !me.alive) return !1;
  const vis = me.visible;
  if (!vis) return !1;
  for (let i = 0; i < sim.heroes.length; i++) {
    const h = sim.heroes[i];
    if (h.alive && h.team !== me.team && vis[h.team]) return !1;
  }
  return !0;
}

function estimateMonsterExecuteDmg(me, mon) {
  if (!me || !mon) return 160;
  const aa = S1(me, mon),
    slot = CAMP_EXECUTE_SLOT[me.heroId] || "s1",
    sk = me.skills?.[slot];
  let burst = aa * 1.15;
  if (sk && sk.level > 0 && sk.cd <= 0.35 && me.mana >= (sk.cost || 0)) {
    const mult = me.heroId === "yeque" ? 2.45 : me.heroId === "chijin" || me.heroId === "horseman" ? 2.0 : 1.7;
    burst += Math.max(95, (me.stats.ad * 1.15 + me.stats.ap * 0.75 + me.level * 26) * mult);
  }
  if (me.heroId === "yeque") burst *= 1.25;
  return burst;
}

function getLiveGoldClam(v) {
  const sim = v?.sim;
  if (!sim) return null;
  for (let i = 0; i < sim.units.length; i++) {
    const u = sim.units[i];
    if (u.kind === "monster" && u.alive && u.monsterType === "gold_clam") {
      if ((u.monDive || 0) > 0.55) return null;
      return { unit: u, coins: Math.max(1, u.goldCoins || 1), campId: u.campId, pos: u.pos };
    }
  }
  return null;
}

function clearLineTo(v, a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    d = Math.hypot(dx, dy);
  if (d <= 2.2) return !0;
  const steps = Math.min(5, Math.max(2, Math.ceil(d / 2.6)));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (!v.walkable({ x: a.x + dx * t, y: a.y + dy * t }, 0.35)) return !1;
  }
  return !0;
}

function trySnipeMonster(n, mon, allowFlash = !1) {
  if (!mon || !mon.alive) return !1;
  const me = n.me,
    v = n.v,
    d = ye(me.pos, mon.pos),
    slot = CAMP_EXECUTE_SLOT[n.heroId] || "s1",
    isBig = rn[mon.monsterType]?.epic || mon.monsterType === "frost_golem" || mon.monsterType === "ember_golem" || mon.monsterType === "gold_clam";
  n._reserveExecuteSlot = null;
  n._reserveExecuteUntil = 0;
  // 距离稍远时果断位移/闪现冲脸抢最后一下，绝不站远处看戏白白让野！
  const aaReach = me.stats.attackRange + mon.radius + 0.6;
  if (!v.busy() && d > aaReach + 1.5 && d <= 12.5) {
    const dashCfg = f6[n.heroId];
    if (dashCfg && wn(n, dashCfg.slot)) {
      const dc = Se[n.heroId]?.skills?.[dashCfg.slot]?.cast;
      if (dc?.type === "position") n.act.castAt(dashCfg.slot, mon.pos);
      else if (dc?.type === "target") n.act.castTarget(dashCfg.slot, mon.id);
      else if (dc?.type === "self") n.act.castSelf(dashCfg.slot);
      else n.act.castDir(dashCfg.slot, mon.pos.x - me.pos.x, mon.pos.y - me.pos.y);
    } else if (allowFlash && isBig && d > aaReach + 2.5 && d <= 9.5 && v.skillReady("flash") && !v.enemyStructureCovering(mon.pos, 0.5)) {
      const dx = (mon.pos.x - me.pos.x) / Math.max(0.01, d),
        dy = (mon.pos.y - me.pos.y) / Math.max(0.01, d);
      n.act.castDir("flash", dx, dy);
      n.act.forget();
    }
  }
  if (!v.busy() && wn(n, slot)) {
    const def = Se[n.heroId]?.skills?.[slot],
      cast = def?.cast,
      rng = (cast?.range || 6.5) + mon.radius;
    if (d <= rng + 1.5) {
      if (cast?.type === "self") n.act.castSelf(slot);
      else if (cast?.type === "target") n.act.castTarget(slot, mon.id);
      else if (cast?.type === "position") n.act.castAt(slot, mon.pos);
      else n.act.castDir(slot, mon.pos.x - me.pos.x, mon.pos.y - me.pos.y);
    }
  }
  // 高斩杀大招也能抢史诗/高分野怪
  if (!v.busy() && isBig && wn(n, "ult") && (n.heroId === "yeque" || n.heroId === "chijin" || n.heroId === "horseman" || n.heroId === "skeleton")) {
    const uCast = Se[n.heroId]?.skills?.ult?.cast;
    if (uCast && d <= (uCast.range || 6.5) + mon.radius + 1.2) {
      if (uCast.type === "self") n.act.castSelf("ult");
      else if (uCast.type === "target") n.act.castTarget("ult", mon.id);
      else if (uCast.type === "position") n.act.castAt("ult", mon.pos);
      else n.act.castDir("ult", mon.pos.x - me.pos.x, mon.pos.y - me.pos.y);
    }
  }
  // 隔墙或距离较远时走寻路绕墙，防止一头撞墙卡死
  if (d > aaReach + 1.0) {
    if (!clearLineTo(v, me.pos, mon.pos)) n.travel(mon.pos.x, mon.pos.y, 1.8, !0);
    else n.act.moveTo(mon.pos.x, mon.pos.y, !0);
  } else {
    n.act.attack(mon.id);
  }
  n.label = "jungle:snipe";
  return !0;
}

// 玩命抢残血野怪最高优先级接管（在 survive() 之前运行）：
// 只要视野内有正在被敌方打残的野怪（残血/进入斩杀线），绝不怂、绝不远远来回晃、绝不白让！直接玩命冲上去抢！
function tryDesperateMonsterSnipe(n) {
  const me = n.me,
    v = n.v;
  const isFfa = isJungleFfa(v.state);
  if (!me || !me.alive || n.hpR < (isFfa ? 0.16 : 0.22)) return !1;
  const mons = v.monsters();
  if (mons.length === 0) return !1;
  const hasDash = !!(f6[n.heroId] && wn(n, f6[n.heroId].slot));
  let best = null,
    bestPri = -1e9,
    bestExec = 0,
    bestBig = !1;
  for (let i = 0; i < mons.length; i++) {
    const m = mons[i];
    if (!m.alive || m.rt?.untargetable) continue;
    const isBig = rn[m.monsterType]?.epic || m.monsterType === "frost_golem" || m.monsterType === "ember_golem" || m.monsterType === "gold_clam",
      aaReach = me.stats.attackRange + m.radius + 0.6,
      maxD = isFfa ? (isBig ? 16.0 : 13.5) : isBig ? 12.5 : Math.min(11.5, aaReach + (hasDash ? 6.0 : 3.8)),
      dm = ye(me.pos, m.pos);
    if (dm > maxD) continue;
    if (v.enemyStructureCovering(m.pos, 0.5)) continue;
    let foeCnt = 0;
    for (let k = 0; k < n.foesAll.length; k++) {
      if (ye(n.foesAll[k].pos, m.pos) <= 11.5) foeCnt++;
    }
    if (foeCnt === 0) continue;
    const execDmg = estimateMonsterExecuteDmg(me, m),
      hpR = m.hp / Math.max(1, m.stats.maxHp),
      trueSnipe = m.hp <= execDmg * 1.45,
      desperate = isFfa
        ? m.hp <= execDmg * (isBig ? 2.2 : 1.9) || hpR <= (isBig ? 0.46 : 0.36)
        : trueSnipe || (n.hpR >= 0.3 && foeCnt <= n.friendsNear + 1 && hpR <= (isBig ? 0.42 : 0.32));
    if (!desperate) continue;
    const pri = (isBig ? 60 : 20) + (1 - hpR) * 50 - dm * 1.6;
    if (pri > bestPri) ((bestPri = pri), (best = m), (bestExec = execDmg), (bestBig = isBig));
  }
  if (!best) return !1;
  // 取消胆小撤退，玩命冲上去拼最后一刀！
  n.fleeUntil = 0;
  n._ratUntil = 0;
  trySnipeMonster(n, best, bestBig && best.hp <= bestExec * 1.45);
  return !0;
}

// 规则 4（全英雄通用）+ 规则 2 蹲草偷抢：
// 只要自己未暴露在敌方视野中，且附近有敌人在打血量还健康(>40%)的野怪，就死蹲草丛不动，
// 一旦野怪进入低血/斩杀窗口立刻暴起抢刀，绝不在远处干看把残血野白白让给玩家！
function tryBushRatAmbush(n) {
  const me = n.me,
    v = n.v,
    now = n.time;
  if (!me || !me.alive || v.busy() || now < n.fleeUntil || n.dmgRate > 0) {
    n._ratUntil = 0;
    return !1;
  }
  const unseen = isUnseenByEnemies(v, me);
  if (!unseen) {
    if (now < (n._ratUntil ?? 0)) n._ratUntil = 0;
    return !1;
  }
  const inBush = v.bushAt(me.pos) >= 0;
  let bestMon = null,
    bestScore = -1e9,
    bestContester = null;
  const mons = v.monsters();
  for (let i = 0; i < mons.length; i++) {
    const m = mons[i];
    if (!m.alive || m.rt?.untargetable) continue;
    const dm = ye(me.pos, m.pos);
    if (dm > 13.5) continue;
    let foeNear = null,
      foeD = 1e9;
    for (let k = 0; k < n.foesAll.length; k++) {
      const f = n.foesAll[k];
      const df = ye(f.pos, m.pos);
      if (df < 9.5 && df < foeD) ((foeD = df), (foeNear = f));
    }
    if (!foeNear) continue;
    const hpR = m.hp / Math.max(1, m.stats.maxHp),
      isBig = rn[m.monsterType]?.epic || m.monsterType === "frost_golem" || m.monsterType === "ember_golem" || m.monsterType === "gold_clam",
      sc = (isBig ? 30 : 12) + (1 - hpR) * 24 - dm;
    if (sc > bestScore) {
      bestScore = sc;
      bestMon = m;
      bestContester = foeNear;
    }
  }
  if (bestMon) {
    const execDmg = estimateMonsterExecuteDmg(me, bestMon),
      hpR = bestMon.hp / Math.max(1, bestMon.stats.maxHp),
      isBig = rn[bestMon.monsterType]?.epic || bestMon.monsterType === "frost_golem" || bestMon.monsterType === "ember_golem" || bestMon.monsterType === "gold_clam";
    // 野怪进入斩杀或残血窗口：立刻跳草冲脸抢最后一刀（不管距离是 7m 还是 12m，直接冲，绝不原地干看！）
    if (bestMon.hp <= execDmg * 1.85 || hpR <= (isBig ? 0.44 : 0.34)) {
      n._ratUntil = 0;
      n._snipedCampId = bestMon.campId;
      trySnipeMonster(n, bestMon, isBig);
      return !0;
    }
    // 只有野怪还很健康且自己确实打不过对方时才静蹲草丛等对方帮自己打残
    if (inBush && n.adv < 0.95) {
      n._ratUntil = now + 1.2;
      n._ratCampId = bestMon.campId;
      n.act.halt();
      n.label = "rat:bush-wait";
      return !0;
    }
    const nb = findBushNear(v.map, bestMon.pos, 9.5);
    if (nb && n.adv < 0.92 && ye(me.pos, nb) <= 6.5 && v.walkable(nb, 0.45) && !v.enemyStructureCovering(nb, 1.0) && ye(bestContester.pos, nb) > 3.6) {
      n._ratUntil = now + 1.8;
      n._ratCampId = bestMon.campId;
      ye(me.pos, nb) > 0.85 ? n.act.moveTo(nb.x, nb.y) : n.act.halt();
      n.label = "rat:enter-bush";
      return !0;
    }
  }
  // 没在抢野，但自己正藏在草里没暴露视野，且有单个敌人朝草走近、尚未进致命范围 -> 死蹲不动阴他一套！
  if (inBush && n.foes.length > 0 && n.hpR >= 0.42) {
    const nf = n.nearFoe;
    if (nf && n.nearFoeD > me.stats.attackRange + nf.radius + 0.8 && n.nearFoeD <= 9.5) {
      const movingToward =
        (nf.pos.x - nf.prevPos.x) * (me.pos.x - nf.pos.x) + (nf.pos.y - nf.prevPos.y) * (me.pos.y - nf.pos.y) > 0.001;
      if (movingToward && n.adv >= 0.85 && !n.killable(nf)) {
        n._ratUntil = now + 1.0;
        n.act.halt();
        n.label = "rat:ambush-wait";
        return !0;
      }
    }
  }
  return !1;
}

function cV(n) {
  const t = n.v,
    e = n.me,
    s = t.map.camps,
    i = t.state.camps,
    now = n.time,
    avoid = n.avoidCampUntil || (n.avoidCampUntil = new Map()),
    brain = n.brain;

  // 规则 5：金钱贝贝币数分级权重（3 币≈普通野怪，5 币≈红 buff，7 币≈小龙，9 币全队最高优先级）
  const clam = getLiveGoldClam(t);
  if (clam && clam.coins >= 5 && !t.enemyStructureCovering(clam.pos, 1.5)) {
    const clamCamp = s[clam.campId];
    if (clamCamp && (avoid.get(clamCamp.id) ?? -99) < now) {
      const dc = ye(e.pos, clam.pos);
      if (clam.coins >= 7 || dc <= 42) {
        n.campId = clamCamp.id;
        return clamCamp;
      }
    }
  }

  // 检查自家野区是否还有活着的营地（只要自家还有活野，绝不干等死营地刷新！）
  let hasOwnAlive = !1;
  for (let idx = 0; idx < s.length; idx++) {
    const sc = s[idx];
    if (!rn[sc.monsterType]?.epic && sc.side === n.team && i[sc.id]?.alive && (avoid.get(sc.id) ?? -99) < now) {
      hasOwnAlive = !0;
      break;
    }
  }

  // 如果当前锁定营地依然存活且未被拉黑，继续刷完；若它已死而自家还有活野，立刻切换不干等！
  if (
    n.campId >= 0 &&
    (avoid.get(n.campId) ?? -99) < now &&
    (i[n.campId]?.alive || (!hasOwnAlive && s[n.campId]?.side === n.team && (i[n.campId]?.respawnIn ?? 99) <= o6))
  ) {
    return s[n.campId];
  }

  // 只有在真的被反野或者中后期(4级且140s后)才跨区反偷敌方野区，避免 2 级打野横穿全图送节奏
  const invaded = (n._invadedUntil ?? 0) > now;
  const allowInvade = invaded || (now >= 140 && e.level >= 4);
  if (!n._campNoise || now > (n._campNoiseUntil ?? 0)) {
    n._campNoise = s.map(() => t.rng.range(-9, 9));
    n._campNoiseUntil = now + 22;
  }

  let a = null,
    o = 1 / 0;
  const r = Math.max(1, e.stats.moveSpeed);
  for (const l of s) {
    if (rn[l.monsterType]?.epic) continue;
    if ((avoid.get(l.id) ?? -99) > now) continue;
    const isClam = l.monsterType === "gold_clam";
    if (isClam) {
      if (!clam || clam.campId !== l.id || clam.coins < 3) continue;
    } else if (l.side !== n.team) {
      if (!allowInvade) continue;
      if (!i[l.id]?.alive) continue;
      const q = posQuadrant(l.pos),
        qSeen = brain.enemyQuadSeen?.[q] ?? -99;
      if (now - qSeen < 18) continue;
    }
    const campPos = isClam ? clam.pos : l.pos,
      c = ye(e.pos, campPos),
      f = i[l.id];
    // 自家还有活野时，跳过未刷新的死营地（开局 30s 前红/蓝未刷新除外）
    if (!f.alive && hasOwnAlive && now > 30) continue;
    const d = f.alive ? 0 : Math.max(0, f.respawnIn - c / r);
    if (d > o6 && now > 30) continue;
    let h = c + d * r;
    if (isClam) {
      // 3~4 币与普通野怪持平，5~6 币≈红buff(-13)，7+ 币≈小龙(-26)
      h -= clam.coins >= 7 ? 26 : clam.coins >= 5 ? 13 : 2;
    } else {
      l.monsterType === "frost_golem" && !r6(e, "frost_insight") && (h -= 10);
      l.monsterType === "ember_golem" && !r6(e, "ember_might") && (h -= 12);
    }
    aiIsCampPandaBanned(t.state, n.team, l.monsterType, e) && (h += 95);
    // 避开敌方玩家刚刚出没的象限（防止像傻子一样一头撞进反野陷阱）
    const q = posQuadrant(campPos),
      qSeen = brain.enemyQuadSeen?.[q] ?? -99;
    if (q >= 0 && now - qSeen < 22) h += 38;
    if (invaded) {
      // 被反野劣势时加入随机扰动，让玩家无法闭眼预判下一处野怪，并鼓励安全对角反偷
      h += n._campNoise[l.id] || 0;
      if (l.side !== n.team && q >= 0 && now - qSeen > 20) h -= 12;
    } else if (l.side !== n.team) {
      // 常规发育优先清干净自家野区，再顺路反偷
      h += hasOwnAlive ? 22 : 4;
    }
    if (h < o) ((o = h), (a = l));  }
  return ((n.campId = a ? a.id : -1), a);
}

function fV(n) {
  const t = n.me,
    e = n.v;
  if (n.time < n.nextGankAt || t.level < 2 || n.hpR < 0.6 || n.manaR < 0.3) return null;
  let s = null,
    i = 0;
  for (const a of n.foesAll) {
    const o = ye(t.pos, a.pos);
    if (
      o > 48 ||
      e.enemyStructureCovering(a.pos, 5) ||
      n.time - (n.gankedAt.get(a.id) ?? -999) < se.gankSameTarget
    )
      continue;
    const r = n.geo.nearestLane(a.pos.x, a.pos.y);
    if (n.time - n.gankLaneAt[r] < se.gankSameLane) continue;
    let l = !1;
    for (const d of e.alliedHeroes())
      d !== t && d.hp > d.stats.maxHp * 0.4 && ye(d.pos, a.pos) < 14 && (l = !0);
    if (!l) continue;
    const c = n.advantageAt(a.pos.x, a.pos.y);
    const pdWanted = n.heroId === "panda" && e5(a, "panda_wanted");
    if (c < (pdWanted ? 1.05 : e.isHuman?.(a) ? 1.2 : 1.38) / n.prof.aggression) continue;
    const humanHate = e.isHuman?.(a) ? 0.55 : 0;
    const f = c * (1.4 - a.hp / a.stats.maxHp) + humanHate - o / 60 + (pdWanted ? 0.85 : 0);    f > i && ((i = f), (s = a));
  }
  return s;
}

function Cc(n, t) {
  return ((n.gankId = -1), (n.nextGankAt = n.time + n.prof.gankCooldown * (t ? 1 : 0.6)), !1);
}

function l6(n) {
  const t = n.v,
    e = n.me,
    s = n.time,
    i = t.unit(n.gankId);
  if (s - n.gankSince > 24) return Cc(n, !1);
  if (!i || i.kind !== "hero" || !i.alive || !t.canSee(i)) {
    const r = t.scoreboard();
    for (let c = 0; c < r.length; c++) if (r[c].id === n.gankId && !r[c].alive) return Cc(n, !0);
    if (s - n.gankSeenAt > 3.5) return Cc(n, !1);
    const l = t.lastSeen(n.gankId);
    if (!l) return Cc(n, !1);
    const eggSlot = findItemSlot(e, "flash_egg");
    if (eggSlot >= 0 && s - (n.lastFlashEggAt ?? -99) >= 2.2 && ye(e.pos, l) <= 13.5 && (t.bushAt(l) >= 0 || findBushNear(t.map, l, 4.8))) {
      n.act.useItem(eggSlot, l);
      n.lastFlashEggAt = s;
    }
    return (n.act.moveTo(l.x, l.y), (n.label = "gank"), !0);
  }
  if (((n.gankSeenAt = s), t.enemyStructureCovering(i.pos, 1.5))) return Cc(n, !1);
  const a = ye(e.pos, i.pos);
  if (a < 10)
    return n.advantageAt(i.pos.x, i.pos.y) < 1
      ? Cc(n, !1)
      : (n.act.moveTo(i.pos.x, i.pos.y), (n.label = "gank"), !0);
  const o = ye(n.foeHome, i.pos) || 1;
  return (
    (ur.x = i.pos.x + ((n.foeHome.x - i.pos.x) / o) * 4),
    (ur.y = i.pos.y + ((n.foeHome.y - i.pos.y) / o) * 4),
    (!t.walkable(ur) || t.enemyStructureCovering(ur, 2) || ye(e.pos, ur) > a + 6) &&
      ((ur.x = i.pos.x), (ur.y = i.pos.y)),
    n.travel(ur.x, ur.y, 2.5),
    (n.label = "gank"),
    !0
  );
}

// 抢野/野区遭遇战核心博弈处理器（规则 1 / 2 / 3 / 4）
// 返回 true 表示本次思考已接管动作（打人留斩杀 / 蹲草等抢 / 止损撤离）
function handleJungleContest(n, camp, mons) {
  if (!camp || mons.length === 0) return !1;
  const t = n.v,
    e = n.me,
    now = n.time,
    mainMon = mons[0],
    campPos = mainMon.pos,
    avoid = n.avoidCampUntil || (n.avoidCampUntil = new Map());

  // 刚抢完野怪的短暂止损撤离窗口：直接跑去下一个野怪，不恋战送人头
  if (now < (n._postSnipeBailUntil ?? 0) && n.foes.length > 0 && n.adv < 1.08) {
    avoid.set(camp.id, now + 18);
    n.campId = -1;
    return !1;
  }

  // 扫描 14m 内争夺该野怪的敌方英雄
  let contester = null,
    contesterD = 1e9,
    foeCnt = 0;
  for (let i = 0; i < n.foesAll.length; i++) {
    const f = n.foesAll[i],
      df = ye(f.pos, campPos);
    if (df <= 14.0) {
      foeCnt++;
      if (df < contesterD) ((contesterD = df), (contester = f));
    }
  }
  if (!contester) return !1;

  // 记录敌方出没象限，供团队与后续反预判路线使用
  const q = posQuadrant(campPos);
  if (q >= 0 && n.brain.enemyQuadSeen) n.brain.enemyQuadSeen[q] = now;

  const execDmg = estimateMonsterExecuteDmg(e, mainMon),
    monHpR = mainMon.hp / Math.max(1, mainMon.stats.maxHp),
    myDistMon = ye(e.pos, campPos),
    myDistFoe = ye(e.pos, contester.pos),
    isCarnivore = CARNIVORE_JUNGLERS.has(n.heroId),
    isFfa = isJungleFfa(t.state),
    isBigMon = rn[mainMon.monsterType]?.epic || mainMon.monsterType === "frost_golem" || mainMon.monsterType === "ember_golem" || mainMon.monsterType === "gold_clam";

  // 玩命抢残血野怪：只要野怪进入斩杀/低血区间（普通野 <=36%，Buff/贝贝/史诗 <=48%），绝不让步、绝不后撤晃悠，直接玩命冲上去抢最后一刀！
  if (mainMon.hp <= execDmg * (isBigMon ? 2.2 : 1.9) || monHpR <= (isBigMon ? 0.48 : 0.36)) {
    n.fleeUntil = 0;
    trySnipeMonster(n, mainMon, isBigMon && mainMon.hp <= execDmg * 1.45);
    return !0;
  }

  // 规则 1：一级反野警报 -> 立刻呼叫中路过来逮捕！
  if (!isFfa && camp.side === n.team && now < 115) {
    n._invadedUntil = now + 45;
    n.brain.callArrest(contester.id, contester.pos, now, e.id);
    // 快打完时直接硬拼抢刀（中路正在赶来逮捕）
    if (monHpR <= 0.52 && n.hpR >= 0.25 && myDistMon <= 11.0) {
      if (mainMon.hp <= execDmg * 1.75) {
        trySnipeMonster(n, mainMon, isBigMon);
      } else {
        n._reserveExecuteSlot = CAMP_EXECUTE_SLOT[n.heroId] || "s1";
        n._reserveExecuteUntil = now + 1.2;
        n.act.attack(mainMon.id);
        n.label = "jungle:lv1-contest";
      }
      return !0;
    }
  }

  // 真实战力对比：不再一看到人就怂，只有明显打不过（以少打多/血量差距悬殊/落后2级）才算劣势
  const enemyStronger =
    foeCnt > n.friendsNear + 1 ||
    contester.hp > e.hp * 1.45 ||
    contester.goldEarned > e.goldEarned + 750 ||
    contester.level >= e.level + 2 ||
    n.adv < (isFfa ? 0.68 : 0.76);

  // 规则 2（食肉打野 + 抢野大乱斗全英雄）：打得过或五五开就直接冲上去硬干，怕个锤子！（野怪半血以下留斩杀技能随时抢刀）
  if (isCarnivore || isFfa || (!enemyStronger && n.adv >= 0.9)) {
    if (!enemyStronger && myDistFoe <= n.engageDist(contester) + 4.2 && n.hpR >= (isFfa ? 0.22 : 0.3)) {
      if (monHpR <= 0.56) {
        n._reserveExecuteSlot = CAMP_EXECUTE_SLOT[n.heroId] || "s1";
        n._reserveExecuteUntil = now + 1.2;
      }
      n.fight(contester, myDistFoe, !0);
      n.label = isFfa ? "ffa:contest-duel" : "jungle:carnivore-duel";
      return !0;
    }
    // 明显打不过且野怪还很健康(>48%血)：只有草丛不在对手贴脸范围内且能真正藏视野时才蹲草等抢
    if (monHpR > 0.48) {
      const bush = findBushNear(t.map, campPos, 10.0);
      if (bush && t.walkable(bush, 0.45) && !t.enemyStructureCovering(bush, 1.0) && n.hpR >= 0.24 && ye(contester.pos, bush) > 5.5) {
        const dBush = ye(e.pos, bush);
        if ((dBush <= 1.35 || t.bushAt(e.pos) >= 0) && isUnseenByEnemies(t, e)) {
          n._ratCampId = camp.id;
          n._ratUntil = now + 1.5;
          n.act.halt();
          n.label = "jungle:bush-steal-wait";
          return !0;
        }
        if (dBush <= 10.0 && myDistFoe > 5.5) {
          n._ratCampId = camp.id;
          n.act.moveTo(bush.x, bush.y);
          n.label = "jungle:bush-hide";
          return !0;
        }
      }
    }
  }

  // 规则 3：真正劣势且野怪还满血/健康(>52%)时，常规打野果断放弃止损转去刷其他野（绝不在原地来回晃）
  if (enemyStronger && monHpR > 0.52 && !isFfa) {
    avoid.set(camp.id, now + 24);
    n._invadedUntil = now + 35;
    n.campId = -1;
    const nextCamp = cV(n);
    if (nextCamp && nextCamp.id !== camp.id) {
      n.travel(nextCamp.pos.x, nextCamp.pos.y, 4, !0);
      n.label = "jungle:cut-loss";
      return !0;
    }
  }
  return !1;
}

function dV(n) {
  const t = n.v,
    e = n.me,
    s = n.time;
  if (n.gankId >= 0 && l6(n)) return;
  const i = t.state.camps;
  let a = !1;
  if (n.campId >= 0 && i[n.campId]?.alive && ye(e.pos, t.map.camps[n.campId].pos) < 9)
    for (const c of z3(n, n.campId)) c.hp < c.stats.maxHp * 0.97 && (a = !0);
  if (!a && s >= n.nextGankEval) {
    n.nextGankEval = s + 1;
    const c = fV(n);
    if (
      c &&
      ((n.gankId = c.id),
      (n.gankSince = s),
      (n.gankSeenAt = s),
      n.gankedAt.set(c.id, s),
      (n.gankLaneAt[n.geo.nearestLane(c.pos.x, c.pos.y)] = s),
      l6(n))
    )
      return;
  }
  const o = cV(n);
  if (!o) {
    // 规则 1 兜底：若被彻底反烂无野可刷且等级落后，主动去最近的安全分路蹭线吃经验，绝不 1 级 0 刀挂机
    let c = n.brain.pushLane,
      f = -1;
    for (const d of ["mid", "top", "bot"]) {
      const h = n.brain.lanes[d],
        u = (e.level <= 3 ? 2 - h.foeHeroes : h.threat + h.foeHeroes * 0.5) - ye(e.pos, h.ownStruct.pos) * 0.02;
      u > f && ((f = u), (c = d));
    }
    E1(n, c, "lane");
    return;
  }
  const isClam = o.monsterType === "gold_clam",
    clamLive = isClam ? getLiveGoldClam(t) : null,
    goalPos = clamLive ? clamLive.pos : o.pos,
    r = z3(n, o.id),
    l = ye(e.pos, goalPos);
  if (r.length === 0) {
    if (isClam && !clamLive) {
      n.campId = -1;
      return;
    }
    // 若已走到营地跟前却发现野怪不在（已被偷/还没刷且刷新太久），立刻换下一个营地绝不傻站！
    const campSt = i[o.id];
    if (l <= 5.5 && (!campSt?.alive ? (campSt?.respawnIn ?? 99) > 5.0 && s > 28 : !0)) {
      n.campId = -1;
      (n.avoidCampUntil || (n.avoidCampUntil = new Map())).set(o.id, s + 6);
      return;
    }
    if (l > 4.5) {
      (n.travel(goalPos.x, goalPos.y), (n.label = campSt?.alive ? "jungle:go" : "jungle:wait"));
    } else {
      const waitBush = findBushNear(t.map, goalPos, 6.5);
      if (waitBush && t.walkable(waitBush, 0.5) && !t.enemyStructureCovering(waitBush, 1.5) && ye(e.pos, waitBush) > 1.4) {
        n.act.moveTo(waitBush.x, waitBush.y);
      } else n.act.halt();
      n.label = "jungle:wait";
    }
    return;
  }
  // 野区争夺/反野博弈检查（规则 1 / 2 / 3 / 4）
  if (l <= 13.5 && handleJungleContest(n, o, r)) return;
  if (l > 9 || (l > e.stats.attackRange + r[0].radius + 1.5 && !clearLineTo(t, e.pos, r[0].pos))) {
    (n.travel(goalPos.x, goalPos.y), (n.label = "jungle:go"));
    return;
  }
  (t.busy() || oy(n, r, !0), n.act.attack(r[0].id), (n.label = isClam ? "jungle:clam" : "jungle:clear"));
}

// ── 「抢野大乱斗」四方混战专用高智商 AI ───────────────────────────────────────
function runJungleFfaAi(n) {
  const v = n.v,
    me = n.me,
    now = n.time,
    camps = v.map.camps,
    cState = v.state.camps,
    avoid = n.avoidCampUntil || (n.avoidCampUntil = new Map());

  // 1. 优先收割/硬拼附近对手（击杀英雄 +5 分 + 25% 最大生命回复；有把握直接干，怕个锤子！）
  for (let i = 0; i < n.foes.length; i++) {
    const f = n.foes[i],
      d = ye(me.pos, f.pos),
      fHpR = f.hp / Math.max(1, f.stats.maxHp);
    if (d <= n.engageDist(f) + 5.0 && (n.killable(f) || (fHpR < 0.56 && n.hpR > 0.3) || (n.adv >= 0.92 && n.hpR >= 0.42 && d <= n.engageDist(f) + 1.5))) {
      n.fight(f, d, !0);
      n.label = "ffa:thirdparty";
      return;
    }
  }

  // 2. 评估全场所有剩余活野怪营地（含即将刷新第 2 轮的小野/Buff；贝贝按金币×2计分；残血必抢！）
  let bestCamp = null,
    bestScore = -1e9,
    bestPos = null;
  for (let i = 0; i < camps.length; i++) {
    const c = camps[i],
      cs = cState[c.id];
    const aliveNow = !!cs?.alive,
      respawnSoon = !aliveNow && (cs?.respawnIn ?? 1e9) <= 7.5;
    if (!aliveNow && !respawnSoon) continue;
    if ((avoid.get(c.id) ?? -99) > now) continue;
    const isClam = c.monsterType === "gold_clam",
      clamLive = isClam ? getLiveGoldClam(v) : null;
    if (isClam && aliveNow && !clamLive) continue;
    const pos = clamLive ? clamLive.pos : c.pos,
      dist = ye(me.pos, pos),
      pts = isClam
        ? getJungleFfaMonsterPoints("gold_clam", clamLive?.coins || 1)
        : getJungleFfaMonsterPoints(c.monsterType) * (c.monsterType === "glimwing" ? 3 : 1);

    const visMons = aliveNow ? z3(n, c.id) : [];
    let lowBonus = 0,
      foeAtCamp = 0;
    for (let k = 0; k < visMons.length; k++) {
      const m = visMons[k],
        hpR = m.hp / Math.max(1, m.stats.maxHp);
      if (hpR < 0.9) lowBonus = Math.max(lowBonus, (1 - hpR) * 65);
    }
    for (let k = 0; k < n.foesAll.length; k++) {
      if (ye(n.foesAll[k].pos, pos) < 12) foeAtCamp++;
    }
    // 肥石巨人/粪海狂蛆：4 级先抢刷普通野怪、高币贝贝与红蓝 Buff 升 5~6 级；一旦有人把史诗打残就立刻全速冲去抢！
    let epicGate = 0;
    if (c.monsterType === "star_colossus" && me.level < 6 && lowBonus < 16) epicGate = -76;
    else if (c.monsterType === "abyss_drake" && me.level < 5 && lowBonus < 12) epicGate = -44;
    else if (c.monsterType === "star_colossus" && n.hpR < 0.58 && lowBonus < 16) epicGate = -48;

    const waitPen = respawnSoon ? (cs.respawnIn || 0) * 3.5 : 0;
    let sc = pts * 4.4 + lowBonus + epicGate - dist * 0.65 - waitPen;
    if (c.id === n.campId) sc += 8;
    if (foeAtCamp > 0 && lowBonus > 6) sc += 24;
    if (sc > bestScore) {
      bestScore = sc;
      bestCamp = c;
      bestPos = pos;
    }
  }

  // 如果暂时全图野怪在等第 2 轮刷新（>7.5s），提前去最近即将刷新的 Buff/野怪点埋伏或找对手打架拿 5 分！
  if (!bestCamp) {
    let soonest = null,
      soonT = 1e9;
    for (let i = 0; i < camps.length; i++) {
      const cs = cState[camps[i].id];
      if (cs && !cs.alive && cs.respawnIn < 1e7 && cs.respawnIn < soonT) {
        soonT = cs.respawnIn;
        soonest = camps[i];
      }
    }
    if (n.nearFoe && n.hpR >= 0.35 && n.adv >= 0.78) {
      n.fight(n.nearFoe, n.nearFoeD, !0);
      n.label = "ffa:hunt";
    } else if (soonest) {
      n.travel(soonest.pos.x, soonest.pos.y, 4);
      n.label = "ffa:pre-camp";
    } else {
      n.travel(0, 0, 5);
      n.label = "ffa:roam";
    }
    return;
  }

  n.campId = bestCamp.id;
  const mons = z3(n, bestCamp.id),
    d = ye(me.pos, bestPos);
  if (mons.length > 0 && d <= 14.5 && handleJungleContest(n, bestCamp, mons)) return;
  if (mons.length === 0 || d > 8.5 || (d > me.stats.attackRange + mons[0].radius + 1.5 && !clearLineTo(v, me.pos, mons[0].pos))) {
    n.travel(bestPos.x, bestPos.y, 4);
    n.label = "ffa:go";
    return;
  }
  (v.busy() || oy(n, mons, !0), n.act.attack(mons[0].id), (n.label = "ffa:clear"));
}

function hV(n, t) {
  const e = n.v,
    s = n.me,
    i = e.map.camps[t],
    campSt = i ? e.state.camps[t] : null,
    a = z3(n, t);
  if (!i || !campSt?.alive) {
    // 营地已空时立即回归打野或分路发育，绝不原地发呆
    if (s.lane === "jungle") dV(n);
    else E1(n, s.lane && s.lane !== "jungle" ? s.lane : n.brain.pushLane, "lane");
    return;
  }
  const isClam = i.monsterType === "gold_clam",
    clamLive = isClam ? getLiveGoldClam(e) : null,
    goalPos = clamLive ? clamLive.pos : i.pos;
  if (a.length === 0) {
    // 史诗/贝贝在战争迷雾里尚未露视野：必须寻路赶过去开视野开打，绝不能原地 halt 挂机！
    if (isClam && !clamLive) {
      if (s.lane === "jungle") dV(n);
      else E1(n, s.lane && s.lane !== "jungle" ? s.lane : n.brain.pushLane, "lane");
      return;
    }
    n.travel(goalPos.x, goalPos.y, 4);
    n.label = isClam ? "clam:go" : "epic:go";
    return;
  }
  const o = a[0],
    r = ye(s.pos, goalPos);
  if (r > 11 || (r > s.stats.attackRange + o.radius + 1.8 && !clearLineTo(e, s.pos, o.pos))) {
    const d = ye(n.home, goalPos) || 1;
    (n.travel(goalPos.x + ((n.home.x - goalPos.x) / d) * (isClam ? 1.5 : 4.2), goalPos.y + ((n.home.y - goalPos.y) / d) * (isClam ? 1.5 : 4.2)),
      (n.label = isClam ? "clam:go" : "epic:go"));
    return;
  }
  if (!isClam) {
    const c = i.monsterType === "star_colossus" ? se.colossusHeroes : se.drakeHeroes;
    if (o.hp >= o.stats.maxHp * 0.985 && n.time - (n.brain.epicSince || 0) < 12) {
      let d = 1,
        h = !0;
      for (const u of n.friends) ye(u.pos, goalPos) > 13.5 || (d++, u.hp > s.hp && (h = !1));
      if (d < c || !h) {
        const guardBush = findBushNear(e.map, goalPos, 8.5);
        if (guardBush && e.walkable(guardBush, 0.5) && !e.enemyStructureCovering(guardBush, 1.5)) {
          const sp = spreadPointFromAllies(n, guardBush.x, guardBush.y, 2.2);
          ye(s.pos, sp) > 1.3 ? n.act.moveTo(sp.x, sp.y) : n.act.halt();
        } else {
          const sp = spreadPointFromAllies(n, goalPos.x, goalPos.y, 3.0);
          r > 6 || ye(s.pos, sp) > 1.8 ? n.act.moveTo(sp.x, sp.y) : n.act.halt();
        }
        n.label = "epic:wait";
        return;
      }
    }
  }
  if (r <= 12.5 && handleJungleContest(n, i, a)) return;
  (e.busy() || oy(n, a, !0), n.act.attack(o.id), (n.label = isClam ? "clam:fight" : "epic:fight"));
}

function findItemSlot(h, itemId) {
  const arr = h?.items;
  if (!arr) return -1;
  for (let i = arr.length - 1; i >= 0; i--) {
    if (arr[i] === itemId && (h.rt?.itemCd?.[i] ?? 0) <= 0) return i;
  }
  return -1;
}

const mapBushCache = new WeakMap();

function getMapBushes(map) {
  let list = mapBushCache.get(map);
  if (list) return list;
  list = [];
  const bushes = map?.bushes || [];
  for (let i = 0; i < bushes.length; i++) {
    const poly = bushes[i];
    if (!poly || poly.length === 0) continue;
    let sx = 0,
      sy = 0,
      minX = 1e9,
      maxX = -1e9,
      minY = 1e9,
      maxY = -1e9;
    for (let k = 0; k < poly.length; k++) {
      const px = poly[k].x,
        py = poly[k].y;
      sx += px;
      sy += py;
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const cx = sx / poly.length,
      cy = sy / poly.length,
      rad = Math.max(1.2, Math.hypot(maxX - minX, maxY - minY) * 0.35);
    list.push({ idx: i, x: cx, y: cy, radius: rad });
  }
  mapBushCache.set(map, list);
  return list;
}

function findBushNear(map, pos, maxDist = 5.0) {
  const bushes = getMapBushes(map);
  let best = null,
    bestD = maxDist;
  for (let i = 0; i < bushes.length; i++) {
    const b = bushes[i],
      d = Math.hypot(b.x - pos.x, b.y - pos.y) - b.radius * 0.55;
    if (d < bestD) {
      bestD = d;
      best = b;
    }
  }
  return best;
}

function hasAllyWardNear(n, x, y, r = 13.5) {
  for (const u of n.v.allies()) {
    if (u.kind === "minion" && u.summon?.isWard && u.alive && Math.hypot(u.pos.x - x, u.pos.y - y) <= r) return !0;
  }
  return !1;
}

function spreadPointFromAllies(n, x, y, minGap = 2.8) {
  const me = n.me,
    v = n.v;
  let ox = x,
    oy0 = y,
    crowded = !1;
  for (const fr of n.friends) {
    const dx = ox - fr.pos.x,
      dy = oy0 - fr.pos.y,
      d = Math.hypot(dx, dy);
    if (d < minGap) {
      crowded = !0;
      const ang = d > 0.05 ? Math.atan2(dy, dx) : ((me.h?.index ?? 0) * 2.1 + 0.7);
      const push = minGap - d + 0.65;
      ox += Math.cos(ang) * push;
      oy0 += Math.sin(ang) * push;
    }
  }
  if (!crowded) return { x: ox, y: oy0 };
  const cand = { x: ox, y: oy0 };
  if (v.walkable(cand, 0.45) && !v.enemyStructureCovering(cand, 0.8)) return cand;
  const nw = v.nearestWalkable(cand);
  return !v.enemyStructureCovering(nw, 0.8) ? nw : { x, y };
}

function holdTactically(n, lane, laneInfo, anchor, label, zoned) {
  const me = n.me,
    v = n.v,
    geo = n.geo,
    now = n.time,
    ownStruct = laneInfo?.ownStruct,
    exposed = !ownStruct || ye(anchor, ownStruct.pos) > 10.5;
  // 复盘缓存点，避免每帧抽搐来回走
  if (
    n._holdPos &&
    now < (n._holdUntil ?? 0) &&
    Math.hypot(n._holdAnchorX - anchor.x, n._holdAnchorY - anchor.y) < 4.5 &&
    !v.enemyStructureCovering(n._holdPos, 1.0)
  ) {
    // 若附近有队友贴得太近，重新分散
    let tooClose = !1;
    for (const fr of n.friends) {
      if (Math.hypot(fr.pos.x - n._holdPos.x, fr.pos.y - n._holdPos.y) < 2.2) {
        tooClose = !0;
        break;
      }
    }
    if (!tooClose) {
      const dm = ye(me.pos, n._holdPos);
      (dm > 1.35 ? n.act.moveTo(n._holdPos.x, n._holdPos.y) : n.act.halt(), (n.label = n._holdLabel || label));
      return;
    }
  }
  const bushes = getMapBushes(v.map);
  let bestSpot = null,
    bestScore = -1e9,
    bestTag = label;
  // 1. 只在锚点贴身范围(<=6.5m)有安全草丛时才顺便占草，绝不把对线英雄拉到 12m 外傻蹲草丛！
  const bushMaxR = exposed ? 6.8 : 5.5;
  for (let i = 0; i < bushes.length; i++) {
    const b = bushes[i],
      dAnchor = Math.hypot(b.x - anchor.x, b.y - anchor.y),
      dMe = Math.hypot(b.x - me.pos.x, b.y - me.pos.y);
    if (dAnchor > bushMaxR || dMe > 10.5) continue;
    if (!v.walkable(b, 0.45) || v.enemyStructureCovering(b, 1.5) !== null) continue;
    if (zoned && n.nearFoe && Math.hypot(b.x - n.nearFoe.pos.x, b.y - n.nearFoe.pos.y) < 6.8) continue;
    let allyCrowd = 0;
    for (const fr of n.friends) {
      if (Math.hypot(fr.pos.x - b.x, fr.pos.y - b.y) < 2.8) allyCrowd++;
    }
    if (allyCrowd >= 2) continue;
    const bp = geo.prog(n.team, lane, b.x, b.y),
      blat = geo.lateral;
    let sc = 12 - dAnchor * 0.75 - dMe * 0.25 - allyCrowd * 4.5;
    if (exposed) sc += 4.0;
    if (blat >= 3.0 && blat <= 14.0) sc += 3.2; // 靠近河道/野区侧草丛更阴险、更能卡视野
    if (bp <= laneInfo.ownP + 16 && bp >= laneInfo.ownP - 10) sc += 1.8;
    if (sc > bestScore) {
      bestScore = sc;
      bestSpot = { x: b.x, y: b.y };
      bestTag = `${label}:bush`;
    }
  }
  // 2. 若没有合适草丛，则根据英雄站位与队友错开，卡在安全的侧翼/路口守视野
  if (!bestSpot || bestScore < 2.2) {
    const idx = me.h?.index ?? 0,
      curP = geo.prog(n.team, lane, anchor.x, anchor.y),
      latSign = idx % 2 === 0 ? 1 : -1,
      roleLat = (n.style.initiator || !n.ranged ? 3.2 : 2.3) * latSign + ((idx % 3) - 1) * 1.1,
      backShift = exposed && n.myMinions.length === 0 ? -3.5 : n.ranged ? -1.4 : 0.8,
      pWant = Math.max(4, Math.min(geo.total(lane) - 6, curP + backShift));
    const pt = { x: anchor.x, y: anchor.y };
    geo.point(n.team, lane, pWant, pt, roleLat);
    let cand = v.walkable(pt, 0.45) && !v.enemyStructureCovering(pt, 1.2) ? pt : { x: anchor.x, y: anchor.y };
    cand = spreadPointFromAllies(n, cand.x, cand.y, 2.9);
    bestSpot = cand;
    bestTag = exposed ? `${label}:guard` : label;
  } else {
    bestSpot = spreadPointFromAllies(n, bestSpot.x, bestSpot.y, 2.0);
  }
  n._holdPos = bestSpot;
  n._holdAnchorX = anchor.x;
  n._holdAnchorY = anchor.y;
  n._holdUntil = now + 2.6;
  n._holdLabel = bestTag;
  const dist = ye(me.pos, bestSpot);
  (dist > 1.4 ? n.act.moveTo(bestSpot.x, bestSpot.y) : n.act.halt(), (n.label = bestTag));
}

function distToRiver(map, x, y) {
  const rv = map?.river;
  if (!rv || rv.length < 2) return 999;
  let best = 1e9;
  for (let i = 0; i < rv.length - 1; i++) {
    const a = rv[i],
      b = rv[i + 1],
      dx = b.x - a.x,
      dy = b.y - a.y,
      l2 = dx * dx + dy * dy;
    let t = l2 > 1e-6 ? ((x - a.x) * dx + (y - a.y) * dy) / l2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const d = Math.hypot(x - (a.x + dx * t), y - (a.y + dy * t));
    if (d < best) best = d;
  }
  return best;
}

function scoreWardSpot(n, pt, dMe) {
  const me = n.me,
    v = n.v,
    now = n.time,
    map = v.map,
    home = n.home,
    foeBase = map.bases?.[1 - n.team]?.core;
  if (!foeBase) return -1e9;
  if (ye(pt, home) <= 28) return -1e9;
  if (v.enemyStructureCovering(pt, 1.8) !== null) return -1e9;
  if (hasAllyWardNear(n, pt.x, pt.y, 15.5)) return -1e9;

  // 计算沿己方主水晶 → 敌方主水晶轴线的推进比例（0 = 我方基地，0.5 = 河道中线，1 = 敌方基地）
  const ax = foeBase.x - home.x,
    ay = foeBase.y - home.y,
    alen2 = Math.max(1, ax * ax + ay * ay),
    axisT = ((pt.x - home.x) * ax + (pt.y - home.y) * ay) / alen2,
    riverD = distToRiver(map, pt.x, pt.y),
    myLane = me.lane === "jungle" ? n.anchorLane || "mid" : me.lane,
    pLane = n.geo.prog(n.team, myLane, pt.x, pt.y),
    lat = n.geo.lateral;

  // 检查己方防御塔是否尚存：一塔/二塔附近和我方安全半区绝不乱插眼
  let ownOuterAlive = !1;
  let ownOuterProg = 38;
  for (const u of v.alliedStructures()) {
    if (!u.alive || u.kind !== "tower") continue;
    const dt = ye(pt, u.pos);
    // 二塔/高地塔周围 16 码内完全属于安全腹地，敌方根本不会来
    if (u.tier >= 2 && dt < 16.5) return -1e9;
    // 一塔周围 13.5 码内且不在河道侧，同样属于无意义防御区
    if (u.tier === 1 && dt < 13.5 && riverD > 12.5) return -1e9;
    if (u.tier === 1 && u.lane === myLane) {
      ownOuterAlive = !0;
      ownOuterProg = n.geo.prog(n.team, myLane, u.pos.x, u.pos.y);
    }
  }

  // 我方安全半区（例如双防御塔与自家红/蓝 buff 之间）：一塔没破或前中期绝不插眼
  if (axisT < 0.37 && riverD > 14.5) {
    if (now < 210 || ownOuterAlive) return -1e9;
  }
  // 一塔外侧第一个安全草丛（贴着兵线且靠近自家一塔）：对线期不浪费视野
  if (lat < 5.2 && ownOuterAlive && pLane < ownOuterProg + 10.5 && riverD > 11.5) return -1e9;
  // 开局对线期（前 3 分钟）严格避免在己方半区深处插眼
  if (now < 180 && axisT < 0.4 && riverD > 13.5) return -1e9;

  let sc = 8 - dMe * 0.65;
  // 1. 最高价值：河道草丛 / 河道两侧入口（防游走、防打野绕后、抢河蟹与大小龙）
  if (riverD <= 11.5) sc += 17.5;
  else if (riverD <= 16.5 && axisT >= 0.38) sc += 9.5;

  // 2. 史诗野怪坑（深渊魔龙 / 野猪霸主）与敌方半区野怪入口
  const camps = map.camps || [];
  for (let k = 0; k < camps.length; k++) {
    const c = camps[k],
      dc = Math.hypot(pt.x - c.pos.x, pt.y - c.pos.y);
    if (dc > 15) continue;
    const isEpic = c.monsterType === "abyss_drake" || c.monsterType === "star_colossus";
    if (isEpic) {
      if (now >= 60) sc += 14.0;
    } else if (axisT >= 0.48) {
      // 敌方侧野区入口或跨河反野点才给加分；自家安全 buff 绝不加分
      sc += 7.5;
    }
  }

  // 3. 边路/中路靠近河道的中段交战草丛
  if (lat >= 4.8 && lat <= 20.0 && axisT >= 0.4 && axisT <= 0.72) sc += 6.5;
  else if (lat < 4.8 && axisT >= 0.46 && axisT <= 0.62 && now >= 75) sc += 2.0;

  return sc;
}

function tryPlaceWard(n) {
  const me = n.me,
    v = n.v,
    now = n.time;
  // 兵线交汇前（开局 45 秒内）禁止盲目插眼，避免一级在安全区乱丢金针菇
  if (now < 45 || n.foes.length > 0 || n.heroesOnMe > 0 || now < n.fleeUntil || n.hpR < 0.36 || e5(me, "recall")) {
    n._wardTarget = null;
    return !1;
  }
  const slot = findItemSlot(me, "enoki_ward");
  if (slot < 0) {
    n._wardTarget = null;
    return !1;
  }
  // 防止短时间内在同一个区域连插两颗金针菇
  if (now - (n._wardPlacedAt ?? -99) < 18) return !1;
  // 1. 人已经在高价值草丛里（通过战术评分门槛），顺手就地放一朵（不打断走路）
  if (v.bushAt(me.pos) >= 0 && scoreWardSpot(n, me.pos, 0) >= 15.0) {
    n.act.useItem(slot, me.pos);
    n._wardPlacedAt = now;
    n._wardTarget = null;
    return !1;
  }
  // 紧急守塔期间不绕路去插眼
  const task = n.brain.taskOf(n.heroId);
  if (task.kind === "defend" && n.brain.lanes[task.lane]?.threat >= 2.0) {
    n._wardTarget = null;
    return !1;
  }
  // 2. 已有目标插眼草丛则继续走过去插
  if (n._wardTarget) {
    const wt = n._wardTarget;
    if (now > wt.until || hasAllyWardNear(n, wt.x, wt.y, 14.5) || v.enemyStructureCovering(wt, 1.5)) {
      n._wardTarget = null;
    } else {
      const d = ye(me.pos, wt);
      if (d <= 1.5 || (v.bushAt(me.pos) >= 0 && d <= 3.2 && scoreWardSpot(n, me.pos, 0) >= 13.0)) {
        n.act.useItem(slot, me.pos);
        n._wardPlacedAt = now;
        n._wardTarget = null;
        return !1;
      }
      if (d <= 17.5) {
        (n.act.moveTo(wt.x, wt.y), (n.label = "ward:place"));
        return !0;
      }
      n._wardTarget = null;
    }
  }
  if (now < (n._wardScanAt ?? 0)) return !1;
  n._wardScanAt = now + 2.6;
  const bushes = getMapBushes(v.map);
  let best = null,
    bestScore = -1e9;
  for (let i = 0; i < bushes.length; i++) {
    const b = bushes[i],
      dMe = Math.hypot(b.x - me.pos.x, b.y - me.pos.y);
    if (dMe > 14.5 || !v.walkable(b, 0.45)) continue;
    const sc = scoreWardSpot(n, b, dMe);
    if (sc > bestScore) {
      bestScore = sc;
      best = b;
    }
  }
  if (best && bestScore >= 13.5) {
    n._wardTarget = { x: best.x, y: best.y, until: now + 4.5 };
    (n.act.moveTo(best.x, best.y), (n.label = "ward:place"));
    return !0;
  }
  return !1;
}

const HIGH_BURST_CLEAR = new Set(["yeque", "skeleton", "fengling", "chijin", "horseman", "panda"]);

function tryOpportunisticJungle(n) {
  // 全输出/战士/法师/射手英雄中前期兵线空档均懂得顺路吃野与抢金钱贝贝发育（不再仅限 5 个英雄）
  if (n.style.support) return !1;
  const me = n.me,
    v = n.v,
    now = n.time,
    fastClear = HIGH_BURST_CLEAR.has(n.heroId);
  // 对线期前 110 秒且未到 5 级先稳吃兵线；战斗中/低血不钻野区
  if ((now < (fastClear ? 110 : 160) && me.level < 5) || n.foes.length > 0 || n.heroesOnMe > 0 || now < n.fleeUntil || n.hpR < 0.45) {
    n._passCampId = -1;
    return !1;
  }
  const task = n.brain.taskOf(n.heroId);
  if (task.kind === "jungle" || task.kind === "epic") {
    n._passCampId = -1;
    return !1;
  }
  // 线上正有敌兵快撞塔或正在清兵时先吃兵线，吃完兵线再顺路吃野，绝不漏整波兵去打野！
  if (n.foeMinions.length >= 2) {
    n._passCampId = -1;
    return !1;
  }
  if (task.kind === "defend" && n.brain.lanes[task.lane]?.threat >= 1.8) {
    n._passCampId = -1;
    return !1;
  }
  const camps = v.map.camps,
    cState = v.state.camps;
  if (!camps || !cState) return !1;
  let chosen = null,
    bestD = 1e9;
  const lockedId = n._passCampId ?? -1;
  if (lockedId >= 0 && camps[lockedId] && cState[lockedId]?.alive && !rn[camps[lockedId].monsterType]?.epic) {
    const ld = ye(me.pos, camps[lockedId].pos);
    if (ld <= 18.5 && !v.enemyStructureCovering(camps[lockedId].pos, 1.5)) {
      chosen = camps[lockedId];
      bestD = ld;
    } else n._passCampId = -1;
  }
  if (!chosen) {
    const clam = getLiveGoldClam(v);
    for (let i = 0; i < camps.length; i++) {
      const c = camps[i];
      if (!c || rn[c.monsterType]?.epic || !cState[c.id]?.alive) continue;
      const isClam = c.monsterType === "gold_clam";
      if (isClam && (!clam || clam.campId !== c.id || clam.coins < 3)) continue;
      if (aiIsCampPandaBanned(v.state, n.team, c.monsterType, me)) continue;      // 暴走骷髅刚丢过手的野怪不再原地回头盯着看，真正做到“丢个手就走”
      if (n.heroId === "skeleton" && now - (n._skelDroppedAt?.get(c.id) ?? -99) < 8.0) continue;
      const pos = isClam ? clam.pos : c.pos,
        d = ye(me.pos, pos),
        maxD = isClam ? 19.0 : fastClear ? 16.5 : 13.5;
      if (d > maxD || d >= bestD) continue;
      if (v.enemyStructureCovering(pos, 1.5)) continue;
      let enemyNear = !1;
      for (const f of n.foesAll) {
        if (ye(f.pos, pos) < 12.5) {
          enemyNear = !0;
          break;
        }
      }
      if (enemyNear) continue;
      bestD = d;
      chosen = c;
    }
  }
  if (!chosen) {
    n._passCampId = -1;
    return !1;
  }
  const mons = z3(n, chosen.id);
  // 暴走骷髅专属“丢个手就走”：路过野怪抬手拆臂并把断臂直接砸进野怪窝，立刻潇洒继续赶路
  if (n.heroId === "skeleton") {
    const sk = me.skel,
      armBf = me.buffs.find((b) => b.id === "skeleton_arm_buff"),
      aimPos = mons.length > 0 ? mons[0].pos : chosen.pos,
      dAim = ye(me.pos, aimPos);
    if (armBf && wn(n, "s1")) {
      if (dAim <= 8.5) {
        Bc(n, "s1", aimPos);
        (n._skelDroppedAt ??= new Map()).set(chosen.id, now);
        n._passCampId = -1;
        return !1;
      }
      n._passCampId = chosen.id;
      (n.act.moveTo(aimPos.x, aimPos.y), (n.label = "roam:skel-arm"));
      return !0;
    }
    if (!armBf && wn(n, "s1") && (!sk || (sk.body > 0 && sk.arm > 0 && sk.leg > 0))) {
      if (dAim <= 9.2) {
        n._passCampId = chosen.id;
        n.act.castSelf("s1");
        n.label = "roam:skel-arm";
        return !0;
      }
      n._passCampId = chosen.id;
      (n.act.moveTo(chosen.pos.x, chosen.pos.y), (n.label = "roam:skel-arm"));
      return !0;
    }
    // 技能在 CD 且野怪就在脚边且残血才顺手补两下，否则直接走人
    if (mons.length > 0 && bestD <= 5.5 && mons[0].hp < mons[0].stats.maxHp * 0.65) {
      n._passCampId = chosen.id;
      (n.act.attack(mons[0].id), (n.label = "roam:jungle"));
      return !0;
    }
    n._passCampId = -1;
    return !1;
  }
  const clamLiveForChosen = chosen.monsterType === "gold_clam" ? getLiveGoldClam(v) : null,
    chosenPos = clamLiveForChosen ? clamLiveForChosen.pos : chosen.pos;
  n._passCampId = chosen.id;
  if (mons.length === 0) {
    (n.travel(chosenPos.x, chosenPos.y), (n.label = "roam:jungle"));
    return !0;
  }
  const dMon = ye(me.pos, mons[0].pos);
  if (dMon > Math.max(me.stats.attackRange + 3.8, 6.8) || (dMon > me.stats.attackRange + mons[0].radius + 1.5 && !clearLineTo(v, me.pos, mons[0].pos))) {
    (n.travel(mons[0].pos.x, mons[0].pos.y), (n.label = "roam:jungle"));
    return !0;
  }
  (v.busy() || oy(n, mons, !0), n.act.attack(mons[0].id), (n.label = "roam:jungle"));
  return !0;
}

function uV(n) {
  const t = n.hero;
  // 1. 优先买常规装备
  const nextGear = $f(t),
    nextCost = nextGear ? Gf(t, nextGear) : 1e9;
  if (t.gold >= xG && nextGear && t.gold >= nextCost) {
    return (n.command({ type: "buy", itemId: nextGear }), !0);
  }
  // 2. 在泉水（或阵亡复活中）按定位补视野消耗品：辅助/上路出金针菇，打野/射手出闪光蛋
  const base = n.map?.bases?.[n.team],
    inFountain = !t.alive || (base && ye(t.pos, base.fountain) <= base.fountainRadius + 1.2);
  if (!inFountain) return !1;
  const role = Se[t.heroId]?.role,
    style = jG[t.heroId],
    isWardRole = !!(style?.support || role === "support" || t.lane === "top"),
    isFlashRole = !!(t.lane === "jungle" || role === "marksman");
  if (!isWardRole && !isFlashRole) return !1;
  const wantId = isWardRole ? "enoki_ward" : "flash_egg",
    cost = wantId === "enoki_ward" ? 35 : 20,
    slotItem = t.items[6];
  if (t.bannedItems?.has(wantId)) return !1;
  if (slotItem !== null && slotItem !== wantId) return !1;
  const curN = slotItem === wantId ? (t.rt?.itemN?.[6] ?? 1) : 0,
    targetN = wantId === "enoki_ward" ? (n.time < 60 ? 1 : 2) : (n.time < 45 ? 2 : 3);
  if (curN >= targetN || t.gold < cost) return !1;
  // 至少保证身上带 1 个；若已经带了，不拖延马上要凑齐的大件/小件
  if (curN > 0 && nextGear && nextCost - t.gold <= cost + 45) return !1;
  return (n.command({ type: "buy", itemId: wantId }), !0);
}

const HERO_LANE_FIT = {
  // 按全英雄官方主/副分路表配置（主位 100 / 双主位 98~100 / 副位 84~88）
  panyue: { sup: 100, top: 86, mid: 32, bot: 24, jungle: 18 },
  chijin: { top: 100, jungle: 88, mid: 48, bot: 32, sup: 28 },
  xingli: { mid: 100, bot: 56, sup: 40, top: 36, jungle: 4 },
  fengling: { bot: 100, mid: 58, top: 36, sup: 16, jungle: 8 },
  yeque: { jungle: 100, mid: 86, top: 56, bot: 34, sup: 12 },
  mushroom: { top: 100, jungle: 86, sup: 64, mid: 44, bot: 26 },
  niumo: { top: 100, mid: 86, jungle: 58, sup: 52, bot: 24 },
  xuesong: { sup: 100, mid: 38, top: 30, bot: 26, jungle: 2 },
  stone: { mid: 100, jungle: 86, top: 68, sup: 42, bot: 28 },
  scallion: { bot: 100, mid: 56, top: 34, sup: 16, jungle: 8 },
  paperboy: { sup: 100, mid: 84, top: 34, bot: 32, jungle: 2 },
  maggot: { bot: 100, mid: 54, top: 34, sup: 18, jungle: 8 },
  horseman: { jungle: 100, top: 88, mid: 48, bot: 30, sup: 26 },
  cow: { mid: 100, bot: 86, top: 66, jungle: 58, sup: 48 },
  monkey: { bot: 100, mid: 88, top: 68, jungle: 46, sup: 24 },
  slime: { top: 100, jungle: 86, sup: 64, mid: 44, bot: 24 },
  magnet: { mid: 100, sup: 86, top: 66, jungle: 38, bot: 30 },
  doll: { mid: 100, jungle: 98, top: 84, bot: 48, sup: 36 },
  skeleton: { jungle: 100, mid: 96, bot: 84, top: 62, sup: 14 },
  dungbeetle: { top: 100, sup: 86, mid: 46, jungle: 42, bot: 26 },
  bighead: { mid: 100, bot: 86, top: 52, sup: 42, jungle: 10 },
  thunderdragon: { jungle: 100, mid: 88, top: 64, bot: 42, sup: 18 },
  frog: { sup: 100, top: 86, jungle: 48, mid: 42, bot: 26 },
  girlhead: { sup: 100, mid: 86, bot: 48, top: 32, jungle: 4 },
  panda: { top: 100, jungle: 88, mid: 56, bot: 36, sup: 30 },
  kangaroo: { sup: 100, top: 86, mid: 42, bot: 36, jungle: 18 },
};

function heroLaneScore(heroId, slot) {
  const row = HERO_LANE_FIT[heroId];
  if (row && row[slot] !== void 0) return row[slot];
  const def = Se[heroId];
  if (!def) return 40;
  if (slot === "jungle") return def.lane === "jungle" ? 98 : def.role === "fighter" || def.role === "assassin" || def.role === "tank" ? 72 : 8;
  if (slot === "sup") return def.role === "support" ? 98 : def.role === "tank" ? 72 : 25;
  if (slot === "bot") return def.role === "marksman" ? 98 : def.lane === "bot" ? 80 : 35;
  return def.lane === slot ? 92 : 45;
}

// 精确最优分路匹配（最多 5! = 120 种排列）：杜绝 4 人挤下路、杜绝雪松/天冬宝无故打野
function assignSmartLanes(heroIds) {
  const n = heroIds.length;
  if (n === 0) return [];
  let slots;
  if (n >= 5) slots = ["top", "jungle", "mid", "bot", "sup"];
  else if (n === 4) {
    const hasJg = heroIds.some((h) => heroLaneScore(h, "jungle") >= 65);
    slots = hasJg ? ["top", "mid", "bot", "jungle"] : ["top", "mid", "bot", "sup"];
  } else if (n === 3) slots = ["top", "mid", "bot"];
  else if (n === 2) {
    const topSum = Math.max(heroLaneScore(heroIds[0], "top") + heroLaneScore(heroIds[1], "mid"), heroLaneScore(heroIds[1], "top") + heroLaneScore(heroIds[0], "mid"));
    const botSum = Math.max(heroLaneScore(heroIds[0], "bot") + heroLaneScore(heroIds[1], "mid"), heroLaneScore(heroIds[1], "bot") + heroLaneScore(heroIds[0], "mid"));
    slots = botSum >= topSum ? ["mid", "bot"] : ["top", "mid"];
  } else slots = ["mid"];
  const k = Math.min(n, slots.length);
  let bestScore = -1e9,
    bestAssign = null;
  const used = new Array(k).fill(!1),
    cur = new Array(k);
  function dfs(idx, acc) {
    if (idx === k) {
      if (acc > bestScore) {
        bestScore = acc;
        bestAssign = cur.slice();
      }
      return;
    }
    const hid = heroIds[idx];
    for (let s = 0; s < k; s++) {
      if (used[s]) continue;
      used[s] = !0;
      cur[idx] = slots[s];
      dfs(idx + 1, acc + heroLaneScore(hid, slots[s]));
      used[s] = !1;
    }
  }
  dfs(0, 0);
  const out = [];
  for (let i = 0; i < n; i++) {
    const sl = bestAssign ? bestAssign[i] || "mid" : "mid";
    out.push(sl === "sup" ? "bot" : sl);
  }
  return out;
}

// 为普通模式/BP 自动凑出合理阵容（保证有能打野、有中单、有下路输出与前排/辅助，不再随机出 4 个辅助/射手）
function draftBalancedTeam(pool, fixedList, targetSize, rnd) {
  const chosen = fixedList.slice(0, targetSize),
    used = new Set(chosen),
    slotOrder = ["jungle", "mid", "bot", "sup", "top"];
  // 先看固定英雄最适合占掉哪些位置
  const covered = new Set();
  for (const h of chosen) {
    let bestSl = "top",
      bestSc = -1;
    for (const sl of slotOrder) {
      if (covered.has(sl)) continue;
      const sc = heroLaneScore(h, sl);
      if (sc > bestSc) ((bestSc = sc), (bestSl = sl));
    }
    covered.add(bestSl);
  }
  const missingSlots = slotOrder.filter((sl) => !covered.has(sl));
  while (chosen.length < targetSize) {
    const wantSlot = missingSlots.shift() || slotOrder[chosen.length % slotOrder.length];
    const cands = pool.filter((h) => !used.has(h));
    if (!cands.length) break;
    // 取该位置最适配的前几位中随机挑一个，既合理又有丰富变化
    const ranked = cands
      .map((h) => ({ h, sc: heroLaneScore(h, wantSlot) + rnd() * 14 }))
      .sort((a, b) => b.sc - a.sc);
    const topK = ranked.slice(0, Math.min(4, ranked.length));
    const pick = topK[Math.floor(rnd() * topK.length)].h;
    chosen.push(pick);
    used.add(pick);
  }
  return chosen;
}

const pV = {
    panyue: { cast_s2: "s2", dash: "s1", leap: "ult" },
    chijin: { cast_s1: "s1", dash: "s2", spin: "ult" },
    xingli: { cast_s1: "s1", cast_s2: "s2", cast_ult: "ult" },
    fengling: { cast_s1: "s1", dash: "s2", cast_ult: "ult" },
    yeque: { dash: "s1", cast_s2: "s2", cast_ult: "ult" },
    mushroom: { cast_s1: "s1", spin: "s1", dash: "s1", cast_s2: "s2", leap: "ult" },
    niumo: { cast_s1: "s1", cast_s2: "s2", dash: "s2", cast_ult: "ult" },
    xuesong: { channel: "s1", cast_s1: "s1", leap: "s2", cast_s2: "s2", cast_ult: "ult" },
    stone: { cast_s1: "s1", cast_s2: "s2", leap: "ult" },
    scallion: { cast_s1: "s1", cast_s2: "s2", channel: "ult", cast_ult: "ult" },
    paperboy: { cast_s1: "s1", cast_s2: "s2", cast_ult: "ult" },
    maggot: { cast_s1: "s1", cast_s2: "s2", cast_ult: "ult" },
    horseman: { cast_s1: "s1", cast_s2: "s2", cast_ult: "ult" },
    cow: { cast_s1: "s1", cast_s2: "s2", leap: "s2", cast_ult: "ult" },
    monkey: { cast_s1: "s1", cast_s2: "s2", cast_ult: "ult" },
    slime: { cast_s1: "s1", cast_s2: "s2", dash: "s2", cast_ult: "ult" },
    magnet: { cast_s1: "s1", cast_s2: "s2", cast_ult: "ult" },
    doll: { cast_s1: "s1", cast_s2: "s2", cast_ult: "ult" },
    skeleton: { cast_s1: "s1", cast_s2: "s2", leap: "s2", cast_ult: "ult" },
    dungbeetle: { cast_s1: "s1", cast_s2: "s2", dash: "s2", leap: "s2", cast_ult: "ult" },
  },
  mV = 20,
  gV = 10,
  xV = 0.1;

class yV {
  team;
  enemyTeam;
  geo;
  profile;
  phase = "lane";
  lanes;
  tasks = new Map();
  pushLane = "mid";
  aliveAllies = 5;
  aliveFoes = 5;
  turtle = !1;
  epicCamp = -1;
  clamCamp = -1;
  clamCoins = 0;
  clamWarAnnouncedAt = -99;
  focusId = -1;
  massLane = null;
  massAt = -99;
  squadLane = null;
  squadUntil = 0;
  nextSquadAt = 0;
  focusUntil = 0;
  arrest = null;
  enemyQuadSeen = [-99, -99, -99, -99];
  avgFoeLevel = 1;
  xsTargetId = -1;
  xsTargetUntil = 0;
  xsDrop = { x: 0, y: 0 };
  epicSince = 0;
  epicRetryAt = 0;
  epicLastHp = new Map();
  nextUpdate = -1;
  lastTime = -1;
  casts = new Map();
  castStamp = new Map();
  defendHold = new Map();
  constructor(t) {
    ((this.team = t.team),
      (this.enemyTeam = t.enemyTeam),
      (this.geo = eV(t.map)),
      (this.profile = zk[t.difficulty]));
    const fallbackOwn = { pos: t.map.bases[t.team]?.fountain || { x: -46, y: 46 }, stats: { attackRange: 8, maxHp: 5000 }, hp: 5000, kind: "core", lastHitTime: -999 },
      fallbackFoe = { pos: t.map.bases[t.enemyTeam]?.fountain || { x: 46, y: -46 }, stats: { attackRange: 8, maxHp: 5000 }, hp: 5000, kind: "core", lastHitTime: -999 },
      e = t.alliedStructures().find((a) => a.kind === "core") || fallbackOwn,
      s = t.enemyStructures().find((a) => a.kind === "core") || fallbackFoe,
      i = (a) => ({
        lane: a,
        allyFront: -1,
        enemyFront: -1,
        allyMinions: 0,
        enemyMinions: 0,
        ownStruct: e,
        ownP: 0,
        foeStruct: s,
        foeP: 0,
        foeTowers: 3,
        ownTowers: 3,
        threatHeroes: 0,
        threatMinions: 0,
        threat: 0,
        foeHeroes: 0,
        threatUntil: -1,
        threatSeen: 0,
        atFoeStruct: !1,
      });
    this.lanes = { top: i("top"), mid: i("mid"), bot: i("bot") };
  }
  observe(t) {
    if (t.time === this.lastTime) return;
    this.lastTime = t.time;
    const e = t.scoreboard();
    let foeLvSum = 0,
      foeCnt = 0;
    for (let s = 0; s < e.length; s++) {
      const i = e[s];
      if (i.team === this.team) continue;
      foeLvSum += i.level || 1;
      foeCnt++;
      if (!i.alive || !t.canSee(i)) continue;
      const q = posQuadrant(i.pos);
      if (q >= 0) this.enemyQuadSeen[q] = t.time;
      const a = pV[i.heroId]?.[i.anim];
      if (!a || this.castStamp.get(i.id * 4 + (a === "s1" ? 0 : a === "s2" ? 1 : 2)) === i.animStart)
        continue;
      this.castStamp.set(i.id * 4 + (a === "s1" ? 0 : a === "s2" ? 1 : 2), i.animStart);
      let o = this.casts.get(i.id);
      (o || ((o = { s1: -999, s2: -999, ult: -999 }), this.casts.set(i.id, o)), (o[a] = i.animStart));
    }
    if (foeCnt > 0) this.avgFoeLevel = foeLvSum / foeCnt;
  }
  enemyReady(t, e, s) {
    if (!e) return !1;
    const sk = Se[t.heroId]?.skills?.[e];
    if (!sk || !sk.cooldown) return !1;
    const i = lm(t.level)[e];
    if (!i || i <= 0) return !1;
    const a = this.casts.get(t.id);
    if (!a) return !0;
    const o = sk.cooldown[Math.min(sk.cooldown.length - 1, i - 1)] * (1 - xV);
    return s - a[e] >= o;
  }
  update(t) {
    this.observe(t);
    if (t.time < this.nextUpdate) return;
    this.nextUpdate = t.time + se.teamTick;
    if (isJungleFfa(t.state)) {
      // 四方抢野模式：每个阵营仅 1 人，直接走专属抢野任务
      this.tasks.set(t.hero.heroId, { kind: "jungle_ffa", lane: "mid", campId: -1 });
      t.time >= this.focusUntil && (this.focusId = -1);
      return;
    }
    this.refreshLanes(t);
    this.refreshPhase(t);
    this.syncPlayerLaneYield(t);
    this.choosePushLane(t);
    this.refreshEpic(t);
    this.refreshSquad(t);
    this.updateHiveMindFocus(t);
    this.assign(t);
    t.time >= this.focusUntil && (this.focusId = -1);
    t.time >= this.xsTargetUntil && (this.xsTargetId = -1);
    if (this.arrest && t.time >= this.arrest.until) this.arrest = null;
  }
  // 团队蜂群意识：把五个人当成一个整体统一集火，对人类玩家仇恨拉满
  updateHiveMindFocus(t) {
    const now = t.time,
      allies = t.alliedHeroes(),
      foes = t.enemyHeroes();
    if (foes.length === 0 || allies.length === 0) return;
    let bestId = -1,
      bestScore = -1e9;
    for (let i = 0; i < foes.length; i++) {
      const f = foes[i];
      if (!f.alive) continue;
      let nearAllies = 0;
      for (let k = 0; k < allies.length; k++) {
        if (allies[k].alive && ye(allies[k].pos, f.pos) <= 22) nearAllies++;
      }
      if (nearAllies === 0) continue;
      const hpR = f.hp / Math.max(1, f.stats.maxHp),
        isHuman = !!t.isHuman?.(f),
        role = Se[f.heroId]?.role,
        cc = f.rt?.stunned || f.rt?.rooted || f.rt?.airborne ? 2.4 : 0,
        st = getUnitAiState(f, null, null);
      let sc = nearAllies * 2.2 + (1 - hpR) * 3.8 + cc + st.targetPriority;
      if (role === "marksman" || role === "mage") sc += 1.4;
      // 对人类玩家仇恨极大：越线/反野/脆皮/在团战圈里直接成为全队第一集火目标！
      if (isHuman) sc += 3.2;
      if (this.arrest && this.arrest.targetId === f.id && now < this.arrest.until) sc += 4.5;
      if (sc > bestScore) {
        bestScore = sc;
        bestId = f.id;
      }
    }
    if (bestId >= 0) {
      this.focusId = bestId;
      this.focusUntil = Math.max(this.focusUntil, now + 2.8);
    }
  }
  callArrest(targetId, pos, now, callerId = -1) {
    this.arrest = { targetId, x: pos.x, y: pos.y, until: now + 7.5, callerId };
    this.focusId = targetId;
    this.focusUntil = Math.max(this.focusUntil, now + 4.5);
  }
  // 顺从玩家分路：开局对线期只要玩家往某条路/野区去，原本占那条路的 AI 会主动让位并去补玩家的空缺位（哪怕去打野也乖乖补位）
  syncPlayerLaneYield(t) {
    if (this.phase !== "lane" || t.time < 3 || t.time > 220) return;
    const sb = t.scoreboard(),
      mates = [];
    let player = null;
    for (let i = 0; i < sb.length; i++) {
      const h = sb[i];
      if (h.team !== this.team) continue;
      mates.push(h);
      if (h.isPlayer && !t.botControlled(h)) player = h;
    }
    if (!player || !player.alive || mates.length <= 1) return;
    const base = t.map.bases[this.team];
    if (base && ye(player.pos, base.fountain) <= base.fountainRadius + 13) {
      this._pLaneCand = null;
      return;
    }
    const geo = this.geo,
      nearLane = geo.nearestLane(player.pos.x, player.pos.y),
      lat = geo.lateral;
    let detected = null;
    if (lat <= 8.5) {
      detected = nearLane;
    } else {
      const camps = t.map.camps || [];
      for (let i = 0; i < camps.length; i++) {
        const c = camps[i];
        if (c.side === this.team && !rn[c.monsterType]?.epic && ye(player.pos, c.pos) <= 12.5) {
          detected = "jungle";
          break;
        }
      }
    }
    if (!detected) return;
    if (detected !== this._pLaneCand) {
      this._pLaneCand = detected;
      this._pLaneSince = t.time;
    }
    // 玩家在同一条分路/野区停留超过 1.4 秒，或已经走到外塔附近，即判定为玩家真实想去的位置
    const curProg = detected !== "jungle" ? geo.prog(this.team, detected, player.pos.x, player.pos.y) : 999,
      ownP = detected !== "jungle" ? this.lanes[detected].ownP : 0;
    if (t.time - (this._pLaneSince ?? t.time) < 1.4 && curProg < ownP - 4) return;
    if (detected === player.lane) return;
    const oldLane = player.lane,
      cap = { top: 1, mid: 1, jungle: 1, bot: 2 },
      aisInTarget = mates.filter((h) => h !== player && t.botControlled(h) && h.lane === detected);
    player.lane = detected;
    if (aisInTarget.length + 1 > (cap[detected] ?? 1)) {
      const scoreFor = (h, ln) =>
        ln === "bot" ? Math.max(heroLaneScore(h.heroId, "bot"), heroLaneScore(h.heroId, "sup")) : heroLaneScore(h.heroId, ln);
      // 选最适合去补玩家原位置（或最不需要待在当前路）的 AI 让路
      aisInTarget.sort((a, b) => scoreFor(b, oldLane) - scoreFor(a, oldLane) - (scoreFor(b, detected) - scoreFor(a, detected)) * 0.25);
      const vacator = aisInTarget[0];
      if (oldLane === "jungle" && heroLaneScore(vacator.heroId, "jungle") < 35) {
        // 如果被挤走的 AI 极不适合打野（比如中路天冬宝），先看队友里有没有上/下路战士坦克愿意换去打野，没有就只能自己硬着头皮去打野
        const otherAis = mates.filter(
          (h) => h !== player && h !== vacator && t.botControlled(h) && h.lane !== "jungle" && heroLaneScore(h.heroId, "jungle") >= 65,
        );
        if (otherAis.length > 0) {
          otherAis.sort((a, b) => heroLaneScore(b.heroId, "jungle") - heroLaneScore(a.heroId, "jungle"));
          const swapper = otherAis[0],
            midLane = swapper.lane;
          swapper.lane = "jungle";
          vacator.lane = midLane;
          this.defendHold.delete(swapper.heroId);
          this.defendHold.delete(vacator.heroId);
          return;
        }
      }
      vacator.lane = oldLane;
      this.defendHold.delete(vacator.heroId);
    }
  }
  taskOf(t) {
    return this.tasks.get(t) ?? { kind: "lane", lane: "mid", campId: -1 };
  }
  callFocus(t, e) {
    ((this.focusId = t), (this.focusUntil = e + 2.5));
  }
  callXuesongCatch(t, x, y, e) {
    ((this.focusId = t),
      (this.focusUntil = Math.max(this.focusUntil, e + 3.6)),
      (this.xsTargetId = t),
      (this.xsTargetUntil = e + 3.6),
      (this.xsDrop.x = x),
      (this.xsDrop.y = y));
  }
  refreshLanes(t) {
    const e = this.geo,
      s = this.team;
    for (const l of gr) {
      const c = this.lanes[l];
      ((c.allyFront = -1),
        (c.enemyFront = -1),
        (c.allyMinions = 0),
        (c.enemyMinions = 0),
        (c.threatHeroes = 0),
        (c.threatMinions = 0),
        (c.foeHeroes = 0),
        (c.atFoeStruct = !1),
        (c.ownTowers = 0),
        (c.foeTowers = 0));
    }
    let i = null,
      a = null;
    const o = { top: 9, mid: 9, bot: 9 },
      r = { top: 9, mid: 9, bot: 9 };
    for (const l of t.alliedStructures()) {
      if (l.kind === "core") {
        i = l;
        continue;
      }
      const c = this.lanes[l.lane];
      (c.ownTowers++, l.tier < o[l.lane] && ((o[l.lane] = l.tier), (c.ownStruct = l)));
    }
    for (const l of t.enemyStructures()) {
      if (l.kind === "core") {
        a = l;
        continue;
      }
      const c = this.lanes[l.lane];
      (c.foeTowers++, l.tier < r[l.lane] && ((r[l.lane] = l.tier), (c.foeStruct = l)));
    }
    for (const l of gr) {
      const c = this.lanes[l];
      (c.ownTowers === 0 && i && (c.ownStruct = i),
        c.foeTowers === 0 && a && (c.foeStruct = a),
        (c.ownP = e.prog(s, l, c.ownStruct.pos.x, c.ownStruct.pos.y)),
        (c.foeP = e.prog(s, l, c.foeStruct.pos.x, c.foeStruct.pos.y)));
    }
    for (const l of t.allies()) {
      if (l.kind !== "minion") continue;
      const c = this.lanes[l.lane],
        f = e.prog(s, l.lane, l.pos.x, l.pos.y);
      (c.allyMinions++,
        f > c.allyFront && (c.allyFront = f),
        ye(l.pos, c.foeStruct.pos) <= c.foeStruct.stats.attackRange && (c.atFoeStruct = !0));
    }
    for (const l of t.enemies())
      if (l.kind === "minion") {
        const c = this.lanes[l.lane],
          f = e.prog(s, l.lane, l.pos.x, l.pos.y);
        (c.enemyMinions++,
          (c.enemyFront < 0 || f < c.enemyFront) && (c.enemyFront = f),
          ye(l.pos, c.ownStruct.pos) <= gV && c.threatMinions++);
      } else if (l.kind === "hero") {
        const c = e.nearestLane(l.pos.x, l.pos.y);
        e.lateral < 10 && this.lanes[c].foeHeroes++;
        for (const f of gr) {
          const d = this.lanes[f];
          ye(l.pos, d.ownStruct.pos) <= mV && d.threatHeroes++;
        }
      }
    for (const l of gr) {
      const c = this.lanes[l];
      c.threatHeroes >= 2
        ? ((c.threatUntil = t.time + se.threatHold), (c.threatSeen = c.threatHeroes))
        : t.time < c.threatUntil && c.threatHeroes < c.threatSeen && (c.threatHeroes = c.threatSeen);
      const f = t.time - c.ownStruct.lastHitTime < 3 ? 1 : 0;
      ((c.threat = c.threatHeroes * 2 + Math.min(c.threatMinions, 6) * 0.35 + f),
        c.foeHeroes >= 3 && ((this.massLane = l), (this.massAt = t.time)));
    }
    if (this.massLane)
      for (const l of gr) l !== this.massLane && this.massAt === t.time && (this.lanes[l].threatUntil = -1);
  }
  refreshPhase(t) {
    const e = t.state,
      s = t.scoreboard();
    let i = 0,
      a = 0;
    for (let r = 0; r < s.length; r++) s[r].alive && (s[r].team === this.team ? i++ : a++);
    ((this.aliveAllies = i),
      (this.aliveFoes = a),
      i <= a - 2 ? (this.turtle = !0) : i >= a && (this.turtle = !1));
    const o = e.teams[0].towersDestroyed + e.teams[1].towersDestroyed;
    (this.phase === "lane" &&
      (t.time >= se.laneEnd || (o >= 1 && t.time >= se.laneEnd * 0.7)) &&
      (this.phase = "mid"),
      this.phase !== "late" &&
        (t.time >= se.lateStart || (o >= 5 && t.time >= se.lateStart * 0.8)) &&
        (this.phase = "late"));
  }
  choosePushLane(t) {
    let e = this.pushLane,
      s = -1 / 0;
    for (const i of gr) {
      const a = this.lanes[i],
        o = a.foeStruct.hp / a.foeStruct.stats.maxHp;
      let r = (3 - a.foeTowers) * 1.2 + (1 - o) * 1.2;
      (i === "mid" && (r += 0.6),
        a.allyFront >= 0 && (r += (a.allyFront - this.geo.total(i) * 0.5) / 30),
        a.atFoeStruct && (r += 0.8),
        i === this.pushLane && (r += 1.2),
        a.ownTowers === 0 && (r -= 0.5),
        i === this.massLane && t.time - this.massAt < se.massMemory && (r += 3),
        r > s && ((s = r), (e = i)));
    }
    this.pushLane = e;
  }
  epicMonster(t, e) {
    for (const s of t.monsters()) if (s.campId === e) return s;
    return null;
  }
  refreshEpic(t) {
    const e = t.time;
    // 规则 5：实时追踪金钱贝贝币数（7 币≈小龙，9 币=全场最高优先级全队贝贝团！）
    const clam = getLiveGoldClam(t);
    if (clam && clam.coins >= 7) {
      this.clamCamp = clam.campId;
      this.clamCoins = clam.coins;
      if (clam.coins >= 9 && e - this.clamWarAnnouncedAt > 25) {
        this.clamWarAnnouncedAt = e;
      }
    } else {
      this.clamCamp = -1;
      this.clamCoins = clam ? clam.coins : 0;
    }

    if (this.epicCamp >= 0) {
      (!t.state.camps[this.epicCamp]?.alive || e - this.epicSince > 50 || this.turtle) &&
        ((this.epicCamp = -1), (this.epicRetryAt = e + 12));
      return;
    }
    if (e < this.epicRetryAt || this.turtle || e < 140) return;
    this.epicRetryAt = e + 4;
    const s = t.scoreboard();
    for (const i of t.map.camps) {
      if (!rn[i.monsterType].epic) continue;
      if (!t.state.camps[i.id]?.alive) {
        this.epicLastHp.delete(i.id);
        continue;
      }
      const a = this.epicMonster(t, i.id);
      const o = i.monsterType === "star_colossus",
        r = o ? se.colossusHeroes : se.drakeHeroes,
        l = o ? se.colossusLevel : se.drakeLevel;
      let c = 0,
        f = 0;
      for (let p = 0; p < s.length; p++) {
        const g = s[p];
        g.team !== this.team ||
          !g.alive ||
          g.hp < g.stats.maxHp * 0.55 ||
          ye(g.pos, i.pos) > (t.botControlled(g) ? 48 : 14) ||
          (c++, (f += g.level));
      }
      if (c < r || f / c < l) continue;
      let d = 0;
      for (const p of t.enemyHeroes()) ye(p.pos, i.pos) < 20 && d++;
      let u = !1;
      if (a) {
        const h = this.epicLastHp.get(i.id) ?? a.hp;
        this.epicLastHp.set(i.id, a.hp);
        u = a.hp < h - 1 && a.hp < a.stats.maxHp * 0.9;
      }
      const m = this.aliveAllies - this.aliveFoes;
      let x = !1;
      if (
        (u
          ? (x = this.profile.teamwork >= 0.9 && c >= r + 1)
          : d >= c
            ? (x = !1)
            : m >= 1
              ? (x = !0)
              : this.phase !== "lane" && m >= 0 && (x = t.rng.chance(0.25 * this.profile.teamwork)),
        !!x)
      ) {
        ((this.epicCamp = i.id), (this.epicSince = e));
        return;
      }
    }
  }
  refreshSquad(t) {
    const e = t.time;
    if (this.phase !== "mid" || this.turtle || this.epicCamp >= 0) {
      ((this.squadLane = null), this.phase === "lane" && (this.nextSquadAt = e + 5));
      return;
    }
    if (this.squadLane) {
      const a = this.lanes[this.squadLane];
      (e >= this.squadUntil || a.foeTowers < 3 || this.lanes.mid.threat >= 3) &&
        ((this.squadLane = null),
        (this.nextSquadAt = e + se.squadRest * (1.3 - 0.5 * this.profile.teamwork)));
      return;
    }
    if (e < this.nextSquadAt) return;
    let s = null,
      i = -1 / 0;
    for (const a of ["top", "bot"]) {
      const o = this.lanes[a];
      if (o.foeTowers < 3) continue;
      let l = (1 - o.foeStruct.hp / o.foeStruct.stats.maxHp) * 2 + t.rng.range(0, 1);
      (o.allyFront >= 0 && (l += (o.allyFront - this.geo.total(a) * 0.5) / 25),
        (l += o.foeHeroes * 0.3),
        l > i && ((i = l), (s = a)));
    }
    if (!s) {
      this.nextSquadAt = e + 10;
      return;
    }
    ((this.squadLane = s), (this.squadUntil = e + se.squadTime));
  }
  assign(t) {
    const e = t.scoreboard(),
      s = [];
    for (let c = 0; c < e.length; c++) e[c].team === this.team && s.push(e[c]);
    const i = (c) => t.botControlled(c),
      a = this.aliveAllies - this.aliveFoes,
      o = this.phase !== "lane" && a >= 2;
    for (const c of s) {
      let f;
      const d = c.lane === "jungle" ? "mid" : c.lane;
      (this.phase === "late" || o
        ? (f = { kind: "push", lane: this.pushLane, campId: -1 })
        : this.squadLane && (c.lane === "jungle" || c.lane === "mid")
          ? (f = { kind: "push", lane: this.squadLane, campId: -1 })
          : c.lane === "jungle"
            ? (f = { kind: "jungle", lane: d, campId: -1 })
            : this.phase === "mid" && this.lanes[d].foeTowers < 3
              ? (f = { kind: "push", lane: this.pushLane, campId: -1 })
              : (f = { kind: "lane", lane: d, campId: -1 }),
        this.tasks.set(c.heroId, f));
    }
    if (this.turtle) {
      let c = this.pushLane,
        f = 0;
      for (const d of gr) this.lanes[d].threat > f && ((f = this.lanes[d].threat), (c = d));
      for (const d of s) {
        const h = this.tasks.get(d.heroId);
        h &&
          h.kind === "push" &&
          this.tasks.set(d.heroId, { kind: "defend", lane: f > 0 ? c : h.lane, campId: -1 });
      }
    }
    const r = new Set(),
      l = [...gr].sort((c, f) => this.lanes[f].threat - this.lanes[c].threat);
    for (const c of l) {
      const f = this.lanes[c];
      if (f.threat < 1.2) continue;
      const d = f.ownStruct.kind === "core" || (f.ownStruct.kind === "tower" && f.ownStruct.tier === 3);
      let h;
      if (this.phase === "lane") {
        let m = !1;
        for (const x of s) x.alive && x.lane === c && ye(x.pos, f.ownStruct.pos) < 24 && (m = !0);
        h = m ? 0 : 1;
      } else
        ((h = f.threatHeroes > 0 ? f.threatHeroes + (d ? 1 : 0) : f.threatMinions >= 3 ? 1 : 0),
          d && f.threatHeroes >= 2 && (h = 5));
      for (const m of s) m.alive && !i(m) && ye(m.pos, f.ownStruct.pos) < 18 && h--;
      if (h <= 0) continue;
      const u = s
        .filter((m) => m.alive && i(m) && !r.has(m.heroId))
        .sort((m, x) => ye(m.pos, f.ownStruct.pos) - ye(x.pos, f.ownStruct.pos));
      for (const m of u) {
        if (h <= 0) break;
        (this.phase === "lane" && m.lane !== "jungle" && m.lane !== c) ||
          (ye(m.pos, f.ownStruct.pos) > 70 && !d) ||
          (this.tasks.set(m.heroId, { kind: "defend", lane: c, campId: -1 }),
          this.defendHold.set(m.heroId, { lane: c, until: t.time + se.defendHold }),
          r.add(m.heroId),
          h--);
      }
    }
    for (const c of s) {
      const f = this.defendHold.get(c.heroId);
      if (!(!f || r.has(c.heroId) || !c.alive)) {
        if (t.time >= f.until || this.lanes[f.lane].threat <= 0) {
          this.defendHold.delete(c.heroId);
          continue;
        }
        (this.tasks.set(c.heroId, { kind: "defend", lane: f.lane, campId: -1 }), r.add(c.heroId));
      }
    }
    // 规则 5：金钱贝贝团队调度（9 币全队集结开贝贝团最高优先级；7~8 币打野+中单+近线联动抢）
    if (this.clamCamp >= 0) {
      const clamLive = getLiveGoldClam(t);
      if (clamLive && clamLive.campId === this.clamCamp) {
        if (this.clamCoins >= 9) {
          for (const m of s) {
            if (!m.alive || !i(m) || m.hp < m.stats.maxHp * 0.32) continue;
            this.tasks.set(m.heroId, { kind: "epic", lane: "mid", campId: this.clamCamp });
          }
          return;
        }
        if (this.clamCoins >= 7) {
          const nearList = s
            .filter((m) => m.alive && i(m) && !r.has(m.heroId) && m.hp >= m.stats.maxHp * 0.45 && ye(m.pos, clamLive.pos) <= 52)
            .sort((m, x) => (m.lane === "jungle" ? -80 : m.lane === "mid" ? -35 : 0) + ye(m.pos, clamLive.pos) - ((x.lane === "jungle" ? -80 : x.lane === "mid" ? -35 : 0) + ye(x.pos, clamLive.pos)));
          for (let k = 0; k < Math.min(3, nearList.length); k++) {
            this.tasks.set(nearList[k].heroId, { kind: "epic", lane: "mid", campId: this.clamCamp });
          }
          return;
        }
      }
    }
    if (this.epicCamp >= 0) {
      const c = t.map.camps[this.epicCamp],
        f = c.monsterType === "star_colossus",
        d = (f ? se.colossusHeroes : se.drakeHeroes) + 1,
        h = s
          .filter(
            (m) =>
              m.alive &&
              !r.has(m.heroId) &&
              m.hp >= m.stats.maxHp * 0.5 &&
              ye(m.pos, c.pos) < (i(m) ? 55 : 14),
          )
          .sort(
            (m, x) =>
              (m.lane === "jungle" ? -100 : 0) +
              ye(m.pos, c.pos) -
              ((x.lane === "jungle" ? -100 : 0) + ye(x.pos, c.pos)),
          );
      let u = 0;
      for (const m of h) {
        if (u >= d) break;
        (this.tasks.set(m.heroId, { kind: "epic", lane: "mid", campId: this.epicCamp }), u++);
      }
      if (u < (f ? se.colossusHeroes : se.drakeHeroes)) {
        for (const m of h) {
          const x = this.tasks.get(m.heroId);
          x &&
            x.kind === "epic" &&
            this.tasks.set(
              m.heroId,
              m.lane === "jungle"
                ? { kind: "jungle", lane: "mid", campId: -1 }
                : { kind: "lane", lane: m.lane, campId: -1 },
            );
        }
        ((this.epicCamp = -1), (this.epicRetryAt = t.time + 8));
      }
    }
  }
  pushers(t, e) {
    let s = 0;
    for (const i of t.alliedHeroes()) {
      const a = this.tasks.get(i.heroId);
      !a || a.kind !== "push" || a.lane !== e || (!t.botControlled(i) && ye(i.pos, t.hero.pos) > 16) || s++;
    }
    return s;
  }
}

const c6 = new WeakMap();

function vV(n) {
  let t = c6.get(n.state);
  t || ((t = new Map()), c6.set(n.state, t));
  let e = t.get(n.team);
  return (e || ((e = new yV(n)), t.set(n.team, e)), e);
}

const Ms = { x: 0, y: 0 },
  t5 = { x: 0, y: 0 },
  bV = { x: 0, y: 0 },
  _V = 0,
  wV = 1,
  MV = 2,
  kV = 3,
  SV = [2.5, 4, 3, 6];

function e5(n, t) {
  for (let e = 0; e < n.buffs.length; e++) if (n.buffs[e].id === t) return !0;
  return !1;
}

const f6 = {
    panyue: { slot: "s1", reach: 9 },
    chijin: { slot: "s2", reach: 5.5 },
    niumo: { slot: "s1", reach: 4.5 },
    xingli: null,
    fengling: null,
    yeque: { slot: "s1", reach: 6.5 },
    xuesong: { slot: "ult", reach: 6.5 },
    stone: { slot: "ult", reach: 10.5 },
    horseman: { slot: "s1", reach: 6.8 },
    cow: { slot: "s2", reach: 7.5 },
    monkey: { slot: "s2", reach: 9.0 },
    slime: { slot: "s2", reach: 8.5 },
    magnet: { slot: "s2", reach: 10.6 },
    doll: null,
    skeleton: { slot: "s2", reach: 10.5 },
    dungbeetle: { slot: "s1", reach: 10.5 },
  },
  d6 = { panyue: 1.2, chijin: 0.7, niumo: 0.7, xingli: 0.8, fengling: 0.6, yeque: 0.9, xuesong: 0.85, stone: 0.85, horseman: 0.75, cow: 0.85, monkey: 0.85, slime: 0.9, magnet: 0.9, doll: 0.85, skeleton: 0.95, dungbeetle: 0.95 };
function monkeyOwnPeels(n) {
  const e = n.me,
    areas = n.v.sim ? n.v.sim.areas : [],
    out = [];
  for (let i = 0; i < areas.length; i++) {
    const a = areas[i];
    if (!a.dead && a.ownerId === e.id && a.visual === "monkey_peel") out.push(a);
  }
  return out;
}

function monkeyPeelCount(n) {
  const e = n.me,
    active = monkeyOwnPeels(n).length,
    recList = e.h?._mkPeels;
  let recActive = 0;
  if (recList) {
    for (let i = 0; i < recList.length; i++) if (recList[i].active) recActive++;
  }
  return Math.max(active, recActive) + (e.h?._mkPeelsInFlight || 0);
}

// 己方泉水/己方防御塔周围默认禁扔香蕉皮；只有该塔正被敌人或小兵推塔时才允许塔下防守埋雷
function monkeyOwnTowerBlocked(n, pt) {
  const v = n.v;
  if (ye(pt, n.home) <= 24) {
    let baseInvaded = !1;
    for (let i = 0; i < n.foesAll.length; i++) {
      if (ye(n.foesAll[i].pos, n.home) <= 28) {
        baseInvaded = !0;
        break;
      }
    }
    if (!baseInvaded) return !0;
  }
  const ownStructs = v.alliedStructures();
  for (let i = 0; i < ownStructs.length; i++) {
    const st = ownStructs[i],
      guardR = (st.stats.attackRange || 8.5) + 2.5;
    if (ye(pt, st.pos) > guardR) continue;
    let underSiege = st.lastHitTime > 0 && n.time - st.lastHitTime < 4.5;
    if (!underSiege) {
      for (let k = 0; k < n.foesAll.length; k++) {
        if (ye(n.foesAll[k].pos, st.pos) <= guardR + 4.5) {
          underSiege = !0;
          break;
        }
      }
    }
    if (!underSiege) {
      let foeM = 0;
      for (let k = 0; k < n.foeMinions.length; k++) {
        if (ye(n.foeMinions[k].pos, st.pos) <= guardR + 2.5 && ++foeM >= 2) {
          underSiege = !0;
          break;
        }
      }
    }
    if (!underSiege) return !0;
  }
  return !1;
}

function monkeyPickPeelSpot(n, focusFoe, reservePassive = !1) {
  const e = n.me,
    v = n.v,
    maxPeels = Se.monkey.passive.values.maxPeels || 8,
    ownPeels = monkeyOwnPeels(n),
    totalPeels = monkeyPeelCount(n) + (reservePassive && e5(e, "monkey_eating") ? 1 : 0);
  // 满上限（含飞行中）绝不继续浪费一技能
  if (totalPeels >= maxPeels) return null;
  let best = null,
    bestScore = -1e9;
  const cand = { x: 0, y: 0 },
    trySpot = (px, py, base) => {
      let dx = px - e.pos.x,
        dy = py - e.pos.y,
        dist = Math.hypot(dx, dy);
      if (dist < 1.2) return;
      if (dist > 8.3) {
        px = e.pos.x + (dx / dist) * 8.3;
        py = e.pos.y + (dy / dist) * 8.3;
        dist = 8.3;
      }
      cand.x = px;
      cand.y = py;
      if (!v.walkable(cand, 0.55) || n.nearFoeFountain(cand, 1.5)) return;
      if (monkeyOwnTowerBlocked(n, cand)) return;
      for (let i = 0; i < ownPeels.length; i++) {
        const p = ownPeels[i];
        if (Math.hypot(px - p.pos.x, py - p.pos.y) < 2.6) return;
      }
      for (let i = 0; i < n.foeMinions.length; i++) {
        const m = n.foeMinions[i];
        if (Math.hypot(px - m.pos.x, py - m.pos.y) < 2.1) return;
      }
      let score = base;
      // 核心：避开敌方英雄 1 秒内能轻松踩烂的范围，丢在对方目前踩不到、之后走位/撤退/追击大概率踩中的点
      for (let i = 0; i < n.foesAll.length; i++) {
        const f = n.foesAll[i],
          fd = Math.hypot(px - f.pos.x, py - f.pos.y);
        if (uh(f) >= 0.85 && fd <= 1.2) {
          score += 5;
          continue;
        }
        if (fd < 4.2) return;
        if (fd >= 4.6 && fd <= 8.6) score += 3.2 - Math.abs(fd - 5.8) * 0.35;
      }
      if (v.bushAt(cand) >= 0) score += 2.6;
      if (v.enemyStructureCovering(cand, 0.4)) score -= 2.5;
      if (score > bestScore) {
        bestScore = score;
        best = { x: px, y: py };
      }
    };
  const foe = focusFoe || n.nearFoe,
    foeDist = foe ? ye(e.pos, foe.pos) : 1 / 0;
  if (foe && foeDist <= 16) {
    // 1. 敌人身后撤退必经路
    const rx = n.foeHome.x - foe.pos.x,
      ry = n.foeHome.y - foe.pos.y,
      rl = Math.hypot(rx, ry) || 1;
    trySpot(foe.pos.x + (rx / rl) * 5.2, foe.pos.y + (ry / rl) * 5.2, 4.8);
    trySpot(foe.pos.x + (rx / rl) * 6.5, foe.pos.y + (ry / rl) * 6.5, 4.2);
    // 2. 敌人追击/压进路线与左右走位侧翼（隔开 4.8~5.6 米让对方没法直接踩烂）
    const ax = e.pos.x - foe.pos.x,
      ay = e.pos.y - foe.pos.y,
      al = Math.hypot(ax, ay) || 1;
    trySpot(foe.pos.x + (ax / al) * 5.0, foe.pos.y + (ay / al) * 5.0, 4.4);
    trySpot(foe.pos.x + (ax / al) * 5.2 - (ay / al) * 2.3, foe.pos.y + (ay / al) * 5.2 + (ax / al) * 2.3, 4.0);
    trySpot(foe.pos.x + (ax / al) * 5.2 + (ay / al) * 2.3, foe.pos.y + (ay / al) * 5.2 - (ax / al) * 2.3, 4.0);
    trySpot(foe.pos.x - (ay / al) * 5.0, foe.pos.y + (ax / al) * 5.0, 3.8);
    trySpot(foe.pos.x + (ay / al) * 5.0, foe.pos.y - (ax / al) * 5.0, 3.8);
    // 3. 只有真被压血/追击时才往自己撤退路径预埋，平时不往自家塔方向瞎扔
    if (foeDist <= 10.5 && (n.hpR < 0.72 || n.adv < 1.05 || n.heroesOnMe > 0)) {
      const hx = n.home.x - e.pos.x,
        hy = n.home.y - e.pos.y,
        hl = Math.hypot(hx, hy) || 1;
      trySpot(e.pos.x + (hx / hl) * 2.8, e.pos.y + (hy / hl) * 2.8, 3.3);
    }
  }
  // 4. 附近草丛与河道/野区路口埋雷烦人
  const bushes = v.map.bushes;
  for (let i = 0; i < bushes.length; i++) {
    const poly = bushes[i];
    let sx = 0,
      sy = 0;
    for (let k = 0; k < poly.length; k++) ((sx += poly[k].x), (sy += poly[k].y));
    const cx = sx / poly.length,
      cy = sy / poly.length;
    if (Math.hypot(cx - e.pos.x, cy - e.pos.y) <= 8.3) trySpot(cx, cy, 4.8);
  }
  const river = v.map.river;
  if (river) {
    for (let i = 0; i < river.length; i++) {
      const rp = river[i];
      if (Math.hypot(rp.x - e.pos.x, rp.y - e.pos.y) <= 8.3) trySpot(rp.x, rp.y, 4.0);
    }
  }
  // 5. 只有走出自家外塔到线上交战区（或附近有敌人）时，才往前方兵线边缘埋雷，绝不往身后自家塔下扔
  const lane = n.anchorLane || (e.lane === "mid" || e.lane === "bot" ? e.lane : "mid"),
    laneInfo = n.brain.lanes[lane],
    ownP = laneInfo ? laneInfo.ownP : 0,
    curP = n.geo.prog(n.team, lane, e.pos.x, e.pos.y);
  if (curP >= ownP + 5 || foeDist <= 15) {
    const pt = { x: 0, y: 0 };
    for (const dp of [4.2, 6.4]) {
      for (const lat of [-2.4, 2.4]) {
        n.geo.point(n.team, lane, Math.max(4, Math.min(n.geo.total(lane) - 4, curP + dp)), pt, lat);
        if (Math.hypot(pt.x - e.pos.x, pt.y - e.pos.y) <= 8.3) trySpot(pt.x, pt.y, 3.4);
      }
    }
  }
  return bestScore >= 2.8 ? best : null;
}

function monkeyAnnoyPeel(n) {
  if (n.heroId !== "monkey" || n.v.busy() || !wn(n, "s1")) return !1;
  const e = n.me,
    maxPeels = Se.monkey.passive.values.maxPeels || 8;
  if (monkeyPeelCount(n) + (e5(e, "monkey_eating") ? 1 : 0) >= maxPeels) return !1;
  if (ye(e.pos, n.home) < 24 && (!n.nearFoe || n.nearFoeD > 16)) return !1;
  const ammoB = e.buffs.find((b) => b.id === "monkey_peel_ammo"),
    ammo = ammoB ? ammoB.stacks : 0,
    gap = ammo >= 3 ? 1.5 : 3.0;
  if (n.time - (n._mkPeelAt ?? -99) < gap) return !1;
  if (x0(n, "s1") < (ammo >= 3 ? 0.22 : 0.34)) return !1;
  const spot = monkeyPickPeelSpot(n, n.nearFoe, !0);
  if (!spot) return !1;
  n._mkPeelAt = n.time;
  Bc(n, "s1", spot);
  return !0;
}

function monkeyStackUlt(n) {
  const e = n.me;
  if (n.heroId !== "monkey" || n.v.busy() || e5(e, "monkey_ult") || !wn(n, "ult")) return !1;
  if (n.hpR < 0.35 || n.time < n.fleeUntil || x0(n, "ult") < 0.14) return !1;
  if (n.foeStruct && n.inFoeRange && n.tankers === 0) return !1;
  const stacks = e.h?.monkeyStickStacks || 0;
  // 前中期努力叠层，不强求杀人：我方小兵和敌方小兵汇集时果断开大补兵刷层
  if (n.time > 720 && stacks >= 30 && n.foesNear > 0) return !1;
  if (n.myMinions.length < 1 && !(n.myStruct && ye(e.pos, n.myStruct.pos) < 11)) return !1;
  const ultR = e.stats.attackRange * 1.4 + 2.8;
  let nearCount = 0,
    lowCount = 0;
  for (let i = 0; i < n.foeMinions.length; i++) {
    const m = n.foeMinions[i];
    if (ye(e.pos, m.pos) - m.radius <= ultR) {
      nearCount++;
      if (m.hp <= e.stats.ad * 3.4) lowCount++;
    }
  }
  if (nearCount >= 3 || (nearCount >= 2 && lowCount >= 1)) {
    n.act.castSelf("ult");
    n.label = "monkey:ult-stack";
    return !0;
  }
  return !1;
}

function monkeyUltFarmTarget(n) {
  const e = n.me,
    r = e.stats.attackRange,
    ultLv = Math.max(1, e.skills.ult.level),
    ub = e.buffs.find((b) => b.id === "monkey_ult"),
    crit = ub && ub.stacks > 0 ? e.stats.critDamage : 1,
    estDmg = e.stats.ad * crit + Nh(Se.monkey.skills.ult, "bonusDmg", ultLv) + e.stats.ad * 0.45;
  let best = null,
    bestScore = -1e9;
  for (let i = 0; i < n.foeMinions.length; i++) {
    const m = n.foeMinions[i],
      d = ye(e.pos, m.pos) - m.radius;
    if (d > r + 4.5) continue;
    if (n.v.enemyStructureCovering(m.pos, 0.3) && n.tankers === 0) continue;
    // 优先打一棍能直接收掉拿层的小兵，其次顺着直线多穿几个小兵
    let sc = m.hp <= estDmg * 0.95 ? 50 - m.hp * 0.02 : 20 - (m.hp / Math.max(1, m.stats.maxHp)) * 18;
    sc -= Math.max(0, d - r) * 3;
    if (sc > bestScore) {
      bestScore = sc;
      best = m;
    }
  }
  return best;
}

const XS_NO_DASH = new Set(["xingli", "paperboy", "maggot", "monkey"]);

// 小肥石：前中期安全时走到小兵堆里开练功边健身边清兵刷额外层数
function stoneLaneWorkout(n, mode) {
  const s = n.me;
  if (n.heroId !== "stone" || n.v.busy() || n.foeMinions.length === 0) return !1;
  const training = e5(s, "stone_train"),
    hasCorpse = e5(s, "stone_corpse");
  if (training) {
    if (wn(n, "s1") && (n.hpR < 0.38 || (n.heroesOnMe >= 2 && n.adv < 0.85) || n.towerOnMe)) {
      n.act.castSelf("s1");
      return !0;
    }
    if (hasCorpse && wn(n, "s2") && Dd(n.foeMinions, 2.6, Bt) >= 1 && ye(s.pos, Bt) <= 7.5) {
      n.act.castAt("s2", Bt);
      n.label = "stone:workout-throw";
      return !0;
    }
    let bestM = null,
      bestHp = 1 / 0,
      grabM = null;
    for (let i = 0; i < n.foeMinions.length; i++) {
      const m = n.foeMinions[i],
        d = ye(s.pos, m.pos) - m.radius;
      if (d <= s.stats.attackRange + 0.35 && m.hp < bestHp) {
        bestHp = m.hp;
        bestM = m;
      }
      if (!grabM && d <= 5.4 && m.hp > s.stats.ad * 0.9) grabM = m;
    }
    if (!hasCorpse && grabM && wn(n, "s2") && x0(n, "s2") >= 0.16 && n.foeMinions.length >= 2) {
      n.act.castTarget("s2", grabM.id);
      n.label = "stone:workout-grab";
      return !0;
    }
    if (bestM) {
      n.act.attack(bestM.id);
      n.label = "stone:workout";
      return !0;
    }
    return !1;
  }
  if (!wn(n, "s1") || n.hpR < 0.56 || x0(n, "s1") < 0.22 || n.towerOnMe || (n.foeStruct && n.inFoeRange)) return !1;
  const safe = n.foesNear === 0 || (n.foesNear === 1 && n.adv >= 0.92 && n.nearFoeD >= 5.2);
  if (!safe) return !1;
  let inMelee = 0;
  for (let i = 0; i < n.foeMinions.length; i++) {
    const m = n.foeMinions[i];
    if (ye(s.pos, m.pos) - m.radius <= s.stats.attackRange + 0.45) inMelee++;
  }
  if (inMelee >= 2 || (inMelee >= 1 && n.foeMinions.length >= 2 && wn(n, "s2"))) {
    n.act.castSelf("s1");
    n.label = `${mode}:workout`;
    return !0;
  }
  // 兵堆就在附近且不在敌方塔下：主动走进去开练功清兵
  const clump = Dd(n.foeMinions, 2.5, Bt);
  if (
    clump >= 2 &&
    ye(s.pos, Bt) <= 6.8 &&
    ye(s.pos, Bt) > 1.3 &&
    n.v.enemyStructureCovering(Bt, 0.8) === null &&
    (!n.nearFoe || ye(Bt, n.nearFoe.pos) >= 5.2)
  ) {
    n.act.moveTo(Bt.x, Bt.y);
    n.label = `${mode}:walk-workout`;
    return !0;
  }
  return !1;
}

// 查找离雪松最近的己方存活防御塔（在指定距离内）
function xuesongNearestOwnTower(n, maxDist = 28) {
  const e = n.me,
    structs = n.v.alliedStructures();
  let best = null,
    bestD = maxDist;
  for (let i = 0; i < structs.length; i++) {
    const s = structs[i];
    if (!s.alive || s.kind !== "tower") continue;
    const d = ye(e.pos, s.pos);
    if (d < bestD) {
      bestD = d;
      best = s;
    }
  }
  return best;
}

// 查找己方水晶坐标（优先真实水晶，兜底基地）
function xuesongOwnCorePos(n) {
  const structs = n.v.alliedStructures();
  for (let i = 0; i < structs.length; i++) {
    if (structs[i].alive && structs[i].kind === "core") return structs[i].pos;
  }
  return n.home;
}

// 查找队友最密集的方向/中心（用于野区大招往队友多的地方扔）
function xuesongDensestAllies(n, maxRange = 28) {
  const e = n.me,
    allies = n.v.allies(),
    cands = [];
  for (let i = 0; i < allies.length; i++) {
    const a = allies[i];
    if (a.kind !== "hero" || !a.alive || a.id === e.id) continue;
    const d = ye(e.pos, a.pos);
    if (d <= maxRange) cands.push(a);
  }
  if (cands.length === 0) return { count: 0, weight: 0, x: n.home.x, y: n.home.y };
  let bestCount = 0,
    bestWeight = -1,
    bestX = cands[0].pos.x,
    bestY = cands[0].pos.y;
  for (let i = 0; i < cands.length; i++) {
    const center = cands[i];
    let cnt = 0,
      wSum = 0,
      sx = 0,
      sy = 0;
    for (let k = 0; k < cands.length; k++) {
      const a = cands[k];
      if (ye(center.pos, a.pos) > 9.5) continue;
      const role = Se[a.heroId]?.role,
        w = role === "marksman" || role === "mage" ? 1.55 : role === "assassin" ? 1.35 : 1.0;
      cnt++;
      wSum += w;
      sx += a.pos.x * w;
      sy += a.pos.y * w;
    }
    // 同人数时优先离自己更近且火力更猛的队友群
    const cx = sx / Math.max(1e-4, wSum),
      cy = sy / Math.max(1e-4, wSum),
      score = cnt * 3.0 + wSum - ye(e.pos, { x: cx, y: cy }) * 0.08;
    if (cnt > bestCount || (cnt === bestCount && score > bestWeight)) {
      bestCount = cnt;
      bestWeight = score;
      bestX = cx;
      bestY = cy;
    }
  }
  return { count: bestCount, weight: bestWeight, x: bestX, y: bestY };
}

// 雪松大招选人（极其阴险恶毒：隔墙偷袭、塔边勾引、专抓脆皮/残血/被沙子减速致盲的倒霉蛋）
function xuesongPickUltTarget(n, inFight) {
  const e = n.me,
    ownTow = xuesongNearestOwnTower(n, 22),
    nearTower = !!ownTow,
    allyCluster = xuesongDensestAllies(n, 20),
    hasTeam = allyCluster.count >= 1;
  let best = null,
    bestScore = -1e9;
  for (let i = 0; i < n.foesAll.length; i++) {
    const f = n.foesAll[i],
      d = ye(e.pos, f.pos);
    if (d > 6.5 || !f.alive || f.rt?.untargetable) continue;
    // 对方身上带着纸替身/复活甲时绝不把宝贵的雪松大招交给他；一旦没被动直接优先抓回来秒杀！
    if (getUnitAiState(f, e, n).reviveReady) continue;
    const role = Se[f.heroId]?.role,
      hpR = f.hp / f.stats.maxHp,
      noDash = XS_NO_DASH.has(f.heroId),
      blindedOrSlowed = e5(f, "blind") || e5(f, "slow"),
      foeNearOwnTow = ownTow && ye(f.pos, ownTow.pos) <= 15.5;
    // 没塔没队友且对方满血坦克时不瞎交大；但只要有塔/有队友/对方半血以下，见人就阴！
    if (!nearTower && !hasTeam && !inFight && hpR > 0.58) continue;
    let sc = 0;
    if (role === "tank") {
      const hasBetter = n.foesAll.some(
        (o) =>
          o.alive &&
          !o.rt?.untargetable &&
          !getUnitAiState(o, e, n).reviveReady &&
          Se[o.heroId]?.role !== "tank" &&
          ye(e.pos, o.pos) <= 7.2,
      );
      if (hasBetter) continue;
      if (!nearTower && !hasTeam && hpR > 0.42) continue;
      sc = 2.6 + (1 - hpR) * 4.0 + (foeNearOwnTow ? 2.4 : 0);
    } else {
      sc =
        (role === "marksman" || role === "mage" ? 8.5 : role === "assassin" ? 7.2 : 5.4) +
        (noDash ? 2.2 : 0.6) +
        (1 - hpR) * 3.5;
    }
    if (f.heroId === "paperboy" && !e5(f, "paperboy_effigy_ready")) sc += 4.5;
    // 靠近自家塔边、中了沙子致盲减速、或者隔墙卡视野偷袭——必抓无疑！
    if (foeNearOwnTow) sc += 3.2;
    else if (nearTower) sc += 1.8;
    if (blindedOrSlowed) sc += 2.2;
    if (!n.v.lineClear(e.pos, f.pos)) sc += 2.6;
    if (allyCluster.count >= 2) sc += 1.6;
    if (sc > bestScore) {
      bestScore = sc;
      best = f;
    }
  }
  return bestScore >= 2.8 ? best : null;
}

// 有大招的雪松老师极其阴险恶毒：蹲草卡墙、沙子留人、故意贴塔边诱敌，一进 6.5 米直接颠勺带回塔下/人堆
function xuesongSinisterBait(n) {
  const e = n.me,
    v = n.v;
  if (n.heroId !== "xuesong" || v.busy() || e5(e, "xuesong_scoop") || e5(e, "xuesong_pole") || !wn(n, "ult")) return !1;
  // 1. 有人已经在 6.5 米内（含隔墙）：立刻毫不留情直接颠勺！
  const instantTgt = xuesongPickUltTarget(n, !0);
  if (instantTgt) {
    n.brain.callFocus(instantTgt.id, n.time);
    n.act.castTarget("ult", instantTgt.id);
    n.label = "xuesong:ult-ambush";
    return !0;
  }
  if (n.hpR < 0.42) return !1;
  const ownTow = xuesongNearestOwnTower(n, 22),
    allyCluster = xuesongDensestAllies(n, 18);
  if (!ownTow && allyCluster.count < 1) return !1;
  // 2. 挑一个 6.5~11.5 米内最肥的猎物（优先脆皮、无位移、靠近自家塔的人）
  let prey = null,
    preyScore = -1e9;
  for (let i = 0; i < n.foesAll.length; i++) {
    const f = n.foesAll[i];
    if (!f.alive || f.rt?.untargetable) continue;
    const d = ye(e.pos, f.pos);
    if (d <= 6.5 || d > 11.5) continue;
    const role = Se[f.heroId]?.role;
    if (role === "tank" && f.hp / f.stats.maxHp > 0.55) continue;
    if (v.enemyStructureCovering(f.pos, 1.0) !== null) continue;
    const sc =
      (role === "marksman" || role === "mage" ? 6.5 : role === "assassin" ? 5.2 : 3.5) +
      (XS_NO_DASH.has(f.heroId) ? 1.8 : 0) +
      (1 - f.hp / f.stats.maxHp) * 3 -
      d * 0.45 +
      (ownTow && ye(f.pos, ownTow.pos) <= 16.5 ? 2.8 : 0);
    if (sc > preyScore) {
      preyScore = sc;
      prey = f;
    }
  }
  if (!prey || preyScore < 1.5) return !1;
  const preyD = ye(e.pos, prey.pos);
  // 3. 手里握着满锹沙子且目标在 8.5 米内：先一铁锹沙子砸减速致盲，留住直接走上去大招铲走！
  if (e5(e, "xuesong_sand") && wn(n, "s1") && preyD <= 8.5) {
    Bc(n, "s1", prey.pos);
    n.label = "xuesong:sand-trap";
    return !0;
  }
  // 4. 看看身边有没有顺路的草丛可以蹲着阴人（在猎物 6~9.5 米、且草丛离自己不远、不在敌方塔下）
  if (preyD >= 7.2 && preyD <= 10.8 && v.bushAt(e.pos) < 0) {
    let ambushBush = null,
      bestBushScore = -1e9;
    const stepAng = Math.atan2(prey.pos.y - e.pos.y, prey.pos.x - e.pos.x);
    for (let a = -1.1; a <= 1.11; a += 0.55) {
      for (let r = 2.4; r <= 5.4; r += 1.5) {
        const pt = { x: e.pos.x + Math.cos(stepAng + a) * r, y: e.pos.y + Math.sin(stepAng + a) * r };
        if (v.bushAt(pt) < 0 || !v.walkable(pt, 0.5) || v.enemyStructureCovering(pt, 0.8) !== null) continue;
        const dPrey = ye(pt, prey.pos);
        if (dPrey > 8.6 || dPrey < 4.5) continue;
        const bSc = 10 - dPrey - r * 0.45 + (ownTow && ye(pt, ownTow.pos) <= 17 ? 2.5 : 0);
        if (bSc > bestBushScore) {
          bestBushScore = bSc;
          ambushBush = pt;
        }
      }
    }
    if (ambushBush) {
      n.act.moveTo(ambushBush.x, ambushBush.y);
      n.label = "xuesong:bush-lurk";
      return !0;
    }
  }
  // 5. 如果已经在草丛里且猎物正靠近：原地憋着阴他，等他再走近一点直接出手；否则主动鬼祟摸近到 6.1 米抓人！
  if (v.bushAt(e.pos) >= 0 && preyD <= 8.4) {
    // 若猎物没往这边走，慢慢摸出草丛边缘直接扣大
    const tx = prey.pos.x - e.pos.x,
      ty = prey.pos.y - e.pos.y,
      tl = Math.hypot(tx, ty) || 1;
    const edgePt = { x: e.pos.x + (tx / tl) * Math.max(0.8, preyD - 6.0), y: e.pos.y + (ty / tl) * Math.max(0.8, preyD - 6.0) };
    if (v.enemyStructureCovering(edgePt, 0.6) === null) {
      n.act.moveTo(edgePt.x, edgePt.y);
      n.label = "xuesong:bush-stalk";
      return !0;
    }
  }
  // 6. 顺势贴近到 6.1 米直接抓（确保不进敌方塔、且不会被敌方多人反杀）
  const stalkPt = {
    x: prey.pos.x + ((e.pos.x - prey.pos.x) / Math.max(0.1, preyD)) * 5.8,
    y: prey.pos.y + ((e.pos.y - prey.pos.y) / Math.max(0.1, preyD)) * 5.8,
  };
  if (v.enemyStructureCovering(stalkPt, 1.0) === null && (ownTow || n.adv >= 0.85 || allyCluster.count >= 1)) {
    n.act.moveTo(stalkPt.x, stalkPt.y);
    n.label = "xuesong:ult-stalk";
    return !0;
  }
  return !1;
}

// 雪松大招举起敌人后的完整阴险连招：
// - 在线上：多数情况往自家塔下狂奔（配 2 技能撑篙带人跳 7.3 米进塔），尽量往自家水晶方向满距离狠扔！
// - 在野区：往队友最密集的方向狂奔并满距离扔进队友堆里群殴！
function xuesongHandleScoop(n) {
  const e = n.me,
    v = n.v,
    scoopBuf = e.buffs.find((b) => b.id === "xuesong_scoop");
  if (!scoopBuf) return !1;
  const scoopLeft = scoopBuf.timeLeft,
    onPole = e5(e, "xuesong_pole"),
    tid = e.h?._xsScoopId ?? -1;

  // 判断在线上还是野区（距离最近分路中心线 > 8.5 米即视为野区）
  n.geo.nearestLane(e.pos.x, e.pos.y);
  const inJungle = n.geo.lateral > 8.5,
    corePos = xuesongOwnCorePos(n),
    ownTower = xuesongNearestOwnTower(n, 30),
    allyCluster = xuesongDensestAllies(n, 28);

  let runX = corePos.x,
    runY = corePos.y,
    throwDirX = corePos.x - e.pos.x,
    throwDirY = corePos.y - e.pos.y;

  if (inJungle) {
    // 野区：优先往队友最多的方向跑、往队友最多的方向扔！
    if (allyCluster.count >= 1) {
      runX = allyCluster.x;
      runY = allyCluster.y;
      throwDirX = allyCluster.x - e.pos.x;
      throwDirY = allyCluster.y - e.pos.y;
    } else if (ownTower) {
      // 野区附近完全没队友时，往最近自家塔下拖并往水晶方向扔
      const hx = corePos.x - ownTower.pos.x,
        hy = corePos.y - ownTower.pos.y,
        hl = Math.hypot(hx, hy) || 1;
      runX = ownTower.pos.x + (hx / hl) * 2.8;
      runY = ownTower.pos.y + (hy / hl) * 2.8;
      throwDirX = corePos.x - e.pos.x;
      throwDirY = corePos.y - e.pos.y;
    }
  } else {
    // 在线上：多数情况下往自家塔下跑，且尽量往自家水晶方向扔！
    if (ownTower) {
      const hx = corePos.x - ownTower.pos.x,
        hy = corePos.y - ownTower.pos.y,
        hl = Math.hypot(hx, hy) || 1,
        // 塔下偏自家水晶一侧 3.0 米，确保目标落地必吃塔伤且逃不出去
        towerDeepX = ownTower.pos.x + (hx / hl) * 3.0,
        towerDeepY = ownTower.pos.y + (hy / hl) * 3.0,
        distToTower = ye(e.pos, ownTower.pos),
        distSelfToCore = ye(e.pos, corePos),
        distTowToCore = ye(ownTower.pos, corePos);
      if (distSelfToCore <= distTowToCore + 1.5) {
        // 已经拖进自家塔内侧：继续深拖朝自家水晶狂奔，并正对自家水晶满距扔
        runX = corePos.x;
        runY = corePos.y;
        throwDirX = corePos.x - e.pos.x;
        throwDirY = corePos.y - e.pos.y;
      } else {
        // 还在塔外：直奔自家塔内侧（towerDeep）
        runX = towerDeepX;
        runY = towerDeepY;
        // 扔人时既要落进塔下又尽量朝自家水晶方向延伸
        if (distToTower <= 9.2) {
          throwDirX = towerDeepX - e.pos.x;
          throwDirY = towerDeepY - e.pos.y;
          // 叠加自家水晶方向确保越扔越深
          const tl = Math.hypot(throwDirX, throwDirY) || 1;
          throwDirX = (throwDirX / tl) * 0.65 + (hx / hl) * 0.35;
          throwDirY = (throwDirY / tl) * 0.65 + (hy / hl) * 0.35;
        } else {
          // 离塔还远：直接往自家水晶方向满距猛扔
          throwDirX = corePos.x - e.pos.x;
          throwDirY = corePos.y - e.pos.y;
        }
      }
    } else if (allyCluster.count >= 2 && ye(e.pos, { x: allyCluster.x, y: allyCluster.y }) <= 14) {
      // 该路塔全拆光了且身后有一群队友：拖向队友并往自家水晶方向扔
      runX = allyCluster.x;
      runY = allyCluster.y;
      throwDirX = (corePos.x - e.pos.x) * 0.7 + (allyCluster.x - e.pos.x) * 0.3;
      throwDirY = (corePos.y - e.pos.y) * 0.7 + (allyCluster.y - e.pos.y) * 0.3;
    } else {
      // 没塔可依：直接一路往自家水晶狂奔并朝水晶方向满距扔！
      runX = corePos.x;
      runY = corePos.y;
      throwDirX = corePos.x - e.pos.x;
      throwDirY = corePos.y - e.pos.y;
    }
  }

  const tdl = Math.hypot(throwDirX, throwDirY) || 1,
    tnx = throwDirX / tdl,
    tny = throwDirY / tdl,
    // 线上永远尽量满距（6.85m）往自家水晶方向扔；野区往队友中心扔（超距则满距扔过去）
    throwD = inJungle && allyCluster.count >= 1 ? Math.min(6.85, Math.max(4.5, ye(e.pos, { x: allyCluster.x, y: allyCluster.y }))) : 6.85,
    rawThrow = { x: e.pos.x + tnx * throwD, y: e.pos.y + tny * throwD },
    throwLand = v.nearestWalkable(rawThrow);

  tid >= 0 && (n.brain.callXuesongCatch(tid, throwLand.x, throwLand.y, n.time), n.brain.callFocus(tid, n.time));

  const rdx = runX - e.pos.x,
    rdy = runY - e.pos.y,
    distRun = Math.hypot(rdx, rdy) || 1;

  // 正在撑篙：立刻朝自家塔下/水晶/队友堆二段满距跳 7.3 米（把敌人连人带锹直接带跳回来！）
  if (onPole) {
    if (wn(n, "s2", !0)) {
      const jumpD = inJungle ? Math.min(7.3, distRun) : Math.min(7.3, Math.max(5.5, distRun)),
        rawJump = { x: e.pos.x + (rdx / distRun) * jumpD, y: e.pos.y + (rdy / distRun) * jumpD },
        land = v.nearestWalkable(rawJump);
      n.act.castAt("s2", land);
      n.label = "xuesong:scoop-jump";
      return !0;
    }
    return !0;
  }

  // 2 技能好了且压制时间还充足：立刻撑篙准备把敌人带跳回塔下/人堆！
  if (wn(n, "s2", !0) && scoopLeft >= 0.65 && distRun >= 3.2) {
    n.act.castSelf("s2");
    n.label = "xuesong:scoop-pole";
    return !0;
  }

  // 憋到压制快结束（最大控制+最大位移距离）或自己残血快死前，狠狠把人朝水晶/队友堆满距扔出去！
  if (wn(n, "ult", !0) && (scoopLeft <= 0.38 || n.hpR <= 0.24)) {
    n.act.castAt("ult", throwLand);
    n.label = inJungle ? "xuesong:scoop-throw-team" : "xuesong:scoop-throw-home";
    return !0;
  }

  // 压制期间一路死命往自家塔下 / 水晶 / 队友堆狂奔拖拽
  n.act.moveTo(runX, runY, !0);
  n.label = inJungle ? "xuesong:scoop-drag-team" : "xuesong:scoop-drag-tower";
  return !0;
}

// 雪松挖洞规划：前期塔前提前挖两个洞封路方便拉人关门打狗；大劣势没大招时挖洞堵敌方兵线防推塔；进攻绝不乱挖堵队友
function xuesongPlanPit(n, lane, mode) {
  const e = n.me,
    v = n.v;
  if (n.heroId !== "xuesong" || v.busy() || !wn(n, "s1") || e5(e, "xuesong_sand") || e5(e, "xuesong_scoop") || e5(e, "xuesong_pole"))
    return !1;
  if (x0(n, "s1") < 0.32 || n.dmgRate > 0) return !1;
  const laneInfo = n.brain.lanes[lane];
  if (!laneInfo || !laneInfo.ownStruct || laneInfo.ownStruct.kind !== "tower") return !1;
  const earlyPrep = n.time < 460 && mode === "lane" && n.hpR > 0.65 && (!n.nearFoe || n.nearFoeD >= 7.5),
    underDogBlock =
      !wn(n, "ult") &&
      (mode === "defend" || laneInfo.threatMinions >= 2 || n.adv < 0.76) &&
      n.hpR > 0.45 &&
      (!n.nearFoe || n.nearFoeD >= 6.4);
  if (!earlyPrep && !underDogBlock) return !1;
  // 正在压进/推塔时绝不挖洞堵自己人
  if (mode === "push" || (n.adv >= 1.25 && n.friendsNear >= 1)) return !1;
  const ownP = laneInfo.ownP,
    curP = n.geo.prog(n.team, lane, e.pos.x, e.pos.y);
  if (Math.abs(curP - ownP) > 16) return !1;
  const pitP = Math.min(n.geo.total(lane) - 6, ownP + (underDogBlock ? 6.4 : 4.8)),
    areas = v.sim ? v.sim.areas : [],
    ownPits = [];
  for (let i = 0; i < areas.length; i++) {
    const a = areas[i];
    if (!a.dead && a.ownerId === e.id && a.visual === "xuesong_pit") ownPits.push(a);
  }
  // 规划两个并排洞口堵住路，冷却长不乱挖第三个
  const slots = [-2.1, 2.1];
  let targetSpot = null;
  for (let i = 0; i < slots.length; i++) {
    const pt = { x: 0, y: 0 };
    n.geo.point(n.team, lane, pitP, pt, slots[i]);
    if (!v.walkable(pt, 0.6)) continue;
    let covered = !1;
    for (let k = 0; k < ownPits.length; k++) {
      if (ye(pt, ownPits[k].pos) < 3.4) {
        covered = !0;
        break;
      }
    }
    if (covered) continue;
    // 别把冲锋中的队友堵在洞口
    let blocksAlly = !1;
    for (let k = 0; k < n.friends.length; k++) {
      if (ye(pt, n.friends[k].pos) < 3.2) {
        blocksAlly = !0;
        break;
      }
    }
    if (blocksAlly) continue;
    targetSpot = pt;
    break;
  }
  if (!targetSpot) return !1;
  // 站在洞口偏自家一侧 3.1 米处，直接选定洞口方位开挖
  const toHomeX = laneInfo.ownStruct.pos.x - targetSpot.x,
    toHomeY = laneInfo.ownStruct.pos.y - targetSpot.y,
    toHomeL = Math.hypot(toHomeX, toHomeY) || 1,
    standPt = v.nearestWalkable({
      x: targetSpot.x + (toHomeX / toHomeL) * 3.1,
      y: targetSpot.y + (toHomeY / toHomeL) * 3.1,
    });
  const dSpot = ye(e.pos, targetSpot);
  if (dSpot >= 2.1 && dSpot <= 4.1) {
    n.act.castAt("s1", targetSpot);
    n.label = underDogBlock ? "xuesong:block-pit" : "xuesong:prep-pit";
    return !0;
  }
  if (ye(e.pos, standPt) <= 12) {
    n.act.moveTo(standPt.x, standPt.y);
    n.label = "xuesong:go-pit";
    return !0;
  }
  return !1;
}

function slimeHandlePuddle(n) {
  const e = n.me,
    v = n.v;
  if (!e5(e, "slime_puddle")) return !1;
  const abs = e.h?._slAbsorbed;
  let hasHeroAbsorbed = !1;
  if (abs && abs.length > 0) {
    for (let i = 0; i < abs.length; i++) {
      const u = v.sim?.byId?.get(abs[i].id);
      if (u && u.alive && u.kind === "hero") {
        hasHeroAbsorbed = !0;
        break;
      }
    }
  }
  // 已经反吸到敌方英雄：立刻往自家塔下或队友堆里拖
  if (hasHeroAbsorbed) {
    let dest = null;
    const lane = n.brain?.lanes?.[n.lane];
    if (lane && lane.ownStruct && ye(e.pos, lane.ownStruct.pos) <= 18) {
      dest = lane.ownStruct.pos;
    } else if (n.friends.length > 0) {
      let best = n.friends[0],
        bd = ye(e.pos, best.pos);
      for (let i = 1; i < n.friends.length; i++) {
        const d = ye(e.pos, n.friends[i].pos);
        if (d < bd) ((bd = d), (best = n.friends[i]));
      }
      dest = best.pos;
    } else {
      dest = n.home;
    }
    if (dest) {
      n.act.moveTo(dest.x, dest.y, !0);
      n.label = "slime:drag-home";
      return !0;
    }
  }
  // 还没反吸：大滩覆盖到敌方英雄立刻按 1 反吸，否则主动往最近敌方英雄脚下挪
  if (wn(n, "s1")) {
    let covered = 0;
    for (const f of n.foes) {
      if (ye(e.pos, f.pos) <= 2.95 + f.radius) covered++;
    }
    if (covered > 0) {
      n.act.castSelf("s1");
      n.label = "slime:absorb";
      return !0;
    }
  }
  if (n.foes.length > 0 && n.hpR >= 0.28) {
    let near = n.foes[0],
      nd = ye(e.pos, near.pos);
    for (let i = 1; i < n.foes.length; i++) {
      const d = ye(e.pos, n.foes[i].pos);
      if (d < nd) ((nd = d), (near = n.foes[i]));
    }
    if (nd <= 7.5) {
      n.act.moveTo(near.pos.x, near.pos.y, !0);
      n.label = "slime:puddle-chase";
      return !0;
    }
  }
  return !1;
}

function magnetHandleSky(n) {
  const e = n.me;
  if (n.hpR < 0.26) {
    n.act.moveTo(n.home.x, n.home.y, !0);
    n.label = "magnet:sky-escape";
    return !0;
  }
  const ult = e.h?._mgUlt;
  // 若身上已经俘获了敌方英雄，优先往己方队友或己方塔方向落点带回集火！
  if (ult && ult.victimIds && ult.victimIds.size > 0) {
    let dest = null;
    if (n.friends.length > 0) {
      let best = n.friends[0],
        bd = ye(e.pos, best.pos);
      for (let i = 1; i < n.friends.length; i++) {
        const d = ye(e.pos, n.friends[i].pos);
        if (d < bd) ((bd = d), (best = n.friends[i]));
      }
      dest = best.pos;
    } else if (n.foes.length > 0) {
      dest = n.foes[0].pos;
    }
    if (dest) {
      n.act.moveTo(dest.x, dest.y, !0);
      n.label = "magnet:sky-carry";
      return !0;
    }
  }
  if (n.foes.length > 0) {
    let best = n.foes[0],
      bd = ye(e.pos, best.pos);
    for (let i = 1; i < n.foes.length; i++) {
      const d = ye(e.pos, n.foes[i].pos);
      if (d < bd) ((bd = d), (best = n.foes[i]));
    }
    n.act.moveTo(best.pos.x, best.pos.y, !0);
    n.label = "magnet:sky-aim";
    return !0;
  }
  return !1;
}

const HERO_AI_HOOKS = new Map();
function registerHeroAi(heroId, hooks) {
  HERO_AI_HOOKS.set(heroId, hooks);
}
function getHeroAi(heroId) {
  return HERO_AI_HOOKS.get(heroId) || null;
}

// ── 史太郎 (dungbeetle) 专属高阶 AI：大球观 / 小球观 / 健康塔后存球跳板 / 金球开大收割 / 禁入敌塔 / 战后回收金便便 ──
(() => {
  function dbSafeFromTower(n, pos, pad = 2.4) {
    return !n.v.enemyStructureCovering(pos, pad) && !n.nearFoeFountain(pos, 2.0);
  }
  function dbOwnPushedBall(n) {
    const id = n.me.id;
    for (const u of n.v.allies()) {
      if (u.kind === "minion" && u.summon && u.summon.ownerId === id && u.summon.dbBall && u.summon.dbPhase === "pushed") {
        return u;
      }
    }
    return null;
  }
  function dbHealthyTowerSpot(n) {
    const e = n.me,
      task = n.brain.taskOf("dungbeetle"),
      prefLane = task?.lane || "top",
      laneInfo = n.brain.lanes?.[prefLane],
      allStructs = n.v.alliedStructures();
    let bestTow = null;
    if (
      laneInfo?.ownStruct &&
      laneInfo.ownStruct.alive &&
      laneInfo.ownStruct.kind === "tower" &&
      laneInfo.ownStruct.hp / Math.max(1, laneInfo.ownStruct.stats.maxHp) >= 0.42
    ) {
      bestTow = laneInfo.ownStruct;
    }
    if (!bestTow) {
      let bestScore = -1e9;
      for (const st of allStructs) {
        if (!st.alive || st.kind !== "tower") continue;
        const hpR = st.hp / Math.max(1, st.stats.maxHp);
        if (hpR < 0.42) continue;
        const dHome = ye(st.pos, n.home),
          dMe = ye(st.pos, e.pos),
          sc = dHome * 0.55 - dMe * 0.45 + hpR * 20;
        if (sc > bestScore) {
          bestScore = sc;
          bestTow = st;
        }
      }
    }
    const anchor = bestTow
      ? bestTow.pos
      : {
          x: n.home.x + (n.foeHome.x - n.home.x) * 0.14,
          y: n.home.y + (n.foeHome.y - n.home.y) * 0.14,
        };
    let bx = n.home.x - anchor.x,
      by = n.home.y - anchor.y;
    const bl = Math.hypot(bx, by) || 1;
    bx /= bl;
    by /= bl;
    const behindRaw = { x: anchor.x + bx * 6.8, y: anchor.y + by * 6.8 },
      behind = n.v.nearestWalkable(behindRaw),
      tx = -by,
      ty = bx;
    let patrolA = null,
      patrolB = null;
    for (const [ax, ay, dist] of [
      [tx, ty, 6.4],
      [tx * 0.72 + bx * 0.68, ty * 0.72 + by * 0.68, 6.2],
      [bx, by, 5.8],
    ]) {
      const p1 = n.v.nearestWalkable({ x: behind.x + ax * dist, y: behind.y + ay * dist }),
        p2 = n.v.nearestWalkable({ x: behind.x - ax * dist, y: behind.y - ay * dist });
      if (ye(p1, p2) >= 5.2 && dbSafeFromTower(n, p1, 1.5) && dbSafeFromTower(n, p2, 1.5)) {
        patrolA = p1;
        patrolB = p2;
        break;
      }
    }
    if (!patrolA || !patrolB) {
      patrolA = n.v.nearestWalkable({ x: behind.x + bx * 4.2, y: behind.y + by * 4.2 });
      patrolB = n.v.nearestWalkable({ x: behind.x - bx * 2.5, y: behind.y - by * 2.5 });
    }
    // 找一个位于健康塔后方的安全墙体点，低蓝时推过去撞墙/停球，既能作跳板又方便随时取来续推
    let wallPt = null,
      bestWallD = 1e9;
    for (let k = 0; k < 8; k++) {
      const ang = (k * Math.PI) / 4,
        dx = Math.cos(ang),
        dy = Math.sin(ang);
      if (dx * bx + dy * by < -0.35) continue;
      for (let dist = 2.0; dist <= 9.0; dist += 1.2) {
        const px = behind.x + dx * dist,
          py = behind.y + dy * dist;
        if (!n.v.walkable({ x: px, y: py }, 0.35)) {
          if (dist < bestWallD) {
            bestWallD = dist;
            wallPt = { x: px, y: py };
          }
          break;
        }
      }
    }
    return { tower: bestTow, behind, patrolA, patrolB, wallPt: wallPt || behind };
  }
  function dbFindRecoverablePoop(n, minTier = 3) {
    const list = n.v.poops ? n.v.poops() : [],
      e = n.me;
    let best = null,
      bestScore = -1e9;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (!p || (p.tier | 0) < minTier) continue;
      const d = ye(e.pos, p.pos),
        maxD = p.tier >= 3 ? 28 : 18;
      if (d > maxD) continue;
      if (!dbSafeFromTower(n, p.pos, 1.8)) continue;
      const sc = (p.tier | 0) * 100 - d * 2.2;
      if (sc > bestScore) {
        bestScore = sc;
        best = p;
      }
    }
    return best;
  }
  function dbClassifyParked(n, spot) {
    const parked = dbOwnParkedBalls(n),
      maxHp = Math.max(1, n.me.stats.maxHp);
    let gold = null,
      big = null,
      goldD = 1e9,
      bigScore = -1e9;
    for (let i = 0; i < parked.length; i++) {
      const b = parked[i],
        tier = b.summon?.dbTier || 1,
        d = ye(n.me.pos, b.pos);
      if (tier >= 4 && d < goldD) {
        goldD = d;
        gold = b;
      }
      const nearSafe = ye(b.pos, spot.behind) <= 18;
      if (tier >= 2 || (nearSafe && b.hp > maxHp * 0.34)) {
        const sc = tier * 100 + (b.hp / maxHp) * 35 + (nearSafe ? 25 : 0) - d * 0.6;
        if (sc > bigScore) {
          bigScore = sc;
          big = b;
        }
      }
    }
    return { parked, gold, big };
  }
  function dbPickOpenFoe(n, maxDist = 20, useAll = !1) {
    const src = useAll ? n.foesAll : n.foes;
    let best = null,
      bestScore = -1e9;
    for (let i = 0; i < src.length; i++) {
      const f = src[i];
      if (!f || !f.alive) continue;
      const d = ye(n.me.pos, f.pos);
      if (d > maxDist) continue;
      if (!dbSafeFromTower(n, f.pos, 2.0)) continue;
      const hpR = f.hp / Math.max(1, f.stats.maxHp),
        sc = (1 - hpR) * 20 - d * 1.4;
      if (sc > bestScore) {
        bestScore = sc;
        best = f;
      }
    }
    return best;
  }

  registerHeroAi("dungbeetle", {
    combatAggro(n, t, l) {
      const e = n.me,
        inUlt = e5(e, "dungbeetle_ult"),
        pushing = e5(e, "dungbeetle_pushing"),
        tier = Math.max(e.h?._dbUlt?.tier || 0, dbAiTier(e));
      if (inUlt && tier >= 4 && dbSafeFromTower(n, t.pos, 1.8)) return l * 0.45;
      if (pushing && tier >= 4) {
        // 攒好的金球绝不往敌人塔下硬拼
        if (!dbSafeFromTower(n, t.pos, 2.2)) return l * 4.0;
        return wn(n, "ult", !0) ? l * 0.55 : l * 0.82;
      }
      // 空手或低阶养球期偏向稳健吃经验、不和人硬拼
      if (!pushing && !inUlt) return l * 1.32;
      return l;
    },
    preAct(n) {
      const e = n.me,
        pushing = e5(e, "dungbeetle_pushing"),
        digging = e5(e, "dungbeetle_dig"),
        inUlt = e5(e, "dungbeetle_ult"),
        pb = pushing ? dbOwnPushedBall(n) : null,
        tier = pb?.summon?.dbTier || dbAiTier(e),
        spot = dbHealthyTowerSpot(n),
        { gold: goldParked, big: bigParked } = dbClassifyParked(n, spot);

      // 1. 正在大招人球合一：四阶金球横冲直撞收割野外敌人，但绝不把爆炸点带进敌塔导致丢金便便
      if (inUlt) {
        const uTier = Math.max(e.h?._dbUlt?.tier || 0, tier);
        if (uTier >= 4) {
          if (!dbSafeFromTower(n, e.pos, 1.3)) {
            n.act.moveTo(spot.behind.x, spot.behind.y, !0);
            n.label = "db:gold-ult-exit-tower";
            return !0;
          }
          const tgt = dbPickOpenFoe(n, 18, !1);
          if (tgt) {
            n.act.moveTo(tgt.pos.x, tgt.pos.y, !0);
            n.label = "db:gold-ult-rampage";
            return !0;
          }
        } else {
          const tgt = n.nearFoe;
          if (tgt) {
            if (wn(n, "ult", !0) && ye(e.pos, tgt.pos) <= 3.7) {
              n.act.castSelf("ult");
              n.label = "db:ult-detonate";
              return !0;
            }
            n.act.moveTo(tgt.pos.x, tgt.pos.y, !0);
            n.label = "db:ult-chase";
            return !0;
          }
        }
        return !1;
      }

      // 2. 正在原地刨粪：保持引导别乱动
      if (digging) {
        n.label = "db:digging";
        return !0;
      }

      // 3. 战后安全立刻回收金便便（3阶金便便直接挖出4阶金球，或无大球时回收2阶大便便）
      if ((!pushing || tier <= 1) && n.hpR >= 0.34 && e.mana >= 65 && wn(n, "s1")) {
        const targetPoop = dbFindRecoverablePoop(n, 3) || (!bigParked && !goldParked && !pushing ? dbFindRecoverablePoop(n, 2) : null);
        if (targetPoop) {
          const camper = n.foes.some((f) => ye(f.pos, targetPoop.pos) < 6.2 && n.adv < 0.92);
          if (!camper) {
            if (pushing && tier <= 1) {
              // 手上只是临时小球：先顶掉腾出手去挖金便便
              n.act.castSelf("s1");
              n._dbMode = null;
              n.label = "db:drop-small-for-gold";
              return !0;
            }
            const dPoop = ye(e.pos, targetPoop.pos);
            if (dPoop <= 2.4 + (targetPoop.radius || 0.7)) {
              n._dbMode = targetPoop.tier >= 3 ? "hunt" : "grow";
              n.act.castSelf("s1");
              n.label = "db:reclaim-gold-poop";
              return !0;
            }
            n.travel(targetPoop.pos.x, targetPoop.pos.y, 1.8, !0);
            n.label = "db:go-gold-poop";
            return !0;
          }
        }
      }

      // 4. 手握四阶金球：绝不往敌人塔下推！有野外敌人直接开大虐杀，低蓝/无机会则停回健康塔后
      if (pushing && tier >= 4) {
        if (!dbSafeFromTower(n, e.pos, 2.5)) {
          n.act.moveTo(spot.behind.x, spot.behind.y, !0);
          n.label = "db:gold-no-tower";
          return !0;
        }
        if (e.mana < 55 || n.hpR < 0.38) {
          const dst = ye(e.pos, spot.behind) <= 4.5 ? spot.wallPt : spot.behind;
          n.travel(dst.x, dst.y, 2.0, !0);
          n.label = "db:gold-park-tower";
          return !0;
        }
        const openFoe = dbPickOpenFoe(n, 17, !1);
        if (openFoe) {
          const d = ye(e.pos, openFoe.pos);
          if (wn(n, "ult", !0) && d <= 12.8 && n.hpR >= 0.42) {
            n.act.castSelf("ult");
            n.label = "db:gold-ult-engage";
            return !0;
          }
          if (!wn(n, "ult", !0) && wn(n, "s1") && d <= 12.5 && d >= 2.2 && dbAiFacingToward(e, openFoe.pos, 0.86)) {
            const fx = Math.cos(e.facing),
              fy = Math.sin(e.facing),
              endPt = { x: e.pos.x + fx * Math.min(d + 5, 16), y: e.pos.y + fy * Math.min(d + 5, 16) };
            if (dbSafeFromTower(n, endPt, 1.6)) {
              n.act.castSelf("s1");
              n.label = "db:gold-launch-open";
              return !0;
            }
          }
          n.travel(openFoe.pos.x, openFoe.pos.y, 2.2, !0);
          n.label = "db:gold-hunt";
          return !0;
        }
        // 大招就绪时主动向全图野外敌人游走找机会（绕开敌塔）
        if (wn(n, "ult", !0) && n.hpR >= 0.5 && n.manaR >= 0.32) {
          const roamFoe = dbPickOpenFoe(n, 48, !0);
          if (roamFoe) {
            n.travel(roamFoe.pos.x, roamFoe.pos.y, 3.0, !0);
            n.label = "db:gold-roam";
            return !0;
          }
        }
        // 暂时没有野外目标：把金球推回自己健康防御塔后方存好随时待命
        if (ye(e.pos, spot.behind) > 5.0) {
          n.travel(spot.behind.x, spot.behind.y, 2.2, !0);
          n.label = "db:gold-stage-tower";
          return !0;
        }
        // 已到塔后：如果蓝量不太高就撞墙停球省蓝，否则微巡保持金球位置
        if (n.manaR < 0.75) {
          n.act.moveTo(spot.wallPt.x, spot.wallPt.y, !0);
          n.label = "db:gold-wall-park";
          return !0;
        }
        return !1;
      }

      // 5. 正在推 1~3 阶球：区分【小球观】与【大球观】（绝不为养球放弃眼前兵线与经验）
      if (pushing && tier < 4) {
        const isSmallMode = n._dbMode === "small" || e.level < 4 || n.foeMinions.length > 0;
        if (isSmallMode) {
          // 小球观：对准敌人/小兵/野怪立刻放出去打伤害，不卡普攻与发育
          let tgtPos = null;
          if (n.nearFoe && n.nearFoeD <= 13.5) tgtPos = n.nearFoe.pos;
          else if (n.foeMinions.length > 0 && Dd(n.foeMinions, 2.8, Bt) >= 1 && ye(e.pos, Bt) <= 11.5) tgtPos = { x: Bt.x, y: Bt.y };
          else {
            const mons = n.v.monsters();
            let nearM = null,
              nearD = 11.0;
            for (const m of mons) {
              if (!m.alive) continue;
              const d = ye(e.pos, m.pos);
              if (d < nearD) ((nearD = d), (nearM = m));
            }
            if (nearM) tgtPos = nearM.pos;
          }
          if (tgtPos) {
            const age = n.time - (n._dbSmallBornAt || 0);
            if (wn(n, "s1") && ((age >= 0.3 && dbAiFacingToward(e, tgtPos, 0.8)) || e.mana < 55 || age >= 2.2)) {
              n.act.castSelf("s1");
              n._dbMode = null;
              n.label = "db:small-fire";
              return !0;
            }
            n.act.moveTo(tgtPos.x, tgtPos.y, !0);
            n.label = "db:small-aim";
            return !0;
          }
          if (wn(n, "s1") && (e.mana < 60 || n.time - (n._dbSmallBornAt || 0) >= 2.4)) {
            n.act.castSelf("s1");
            n._dbMode = null;
            return !0;
          }
          return !1;
        }

        // 大球观（仅 4 级以上且兵线空闲时）：在健康塔后方安全推球攒到 4 阶；没蓝/有敌人或兵线到来及时停球出击
        const lowManaStop = n.manaR <= 0.16 || e.mana <= 52;
        if (lowManaStop || n.hpR < 0.36) {
          if (ye(e.pos, spot.behind) <= 5.2) {
            n.act.moveTo(spot.wallPt.x, spot.wallPt.y, !0);
            n.label = "db:wall-park-big";
            return !0;
          }
          n.travel(spot.behind.x, spot.behind.y, 2.2, !0);
          n.label = "db:return-park-big";
          return !0;
        }
        if (tier >= 3 && n.nearFoe && n.nearFoeD <= 9.5 && dbSafeFromTower(n, n.nearFoe.pos, 1.8) && wn(n, "ult") && n.adv >= 0.95) {
          return !1;
        }
        if (ye(e.pos, spot.behind) > 13.5) {
          n.travel(spot.behind.x, spot.behind.y, 2.5, !0);
          n.label = "db:haul-to-tower";
          return !0;
        }
        const idx = n._dbPatrolIdx ? 1 : 0,
          wp = idx === 0 ? spot.patrolA : spot.patrolB;
        if (ye(e.pos, wp) <= 2.6) n._dbPatrolIdx = idx === 0 ? 1 : 0;
        const nextWp = n._dbPatrolIdx ? spot.patrolB : spot.patrolA;
        n.act.moveTo(nextWp.x, nextWp.y, !0);
        n.label = "db:grow-big-ball";
        return !0;
      }

      // 6. 空手状态：前期先正常吃线/刷野升到 4~6 级，绝不在 1 级蹲塔后挂机丢等级！
      const laneBusy = n.foeMinions.length > 0 || (n.nearFoe !== null && n.nearFoeD < 11.0);

      // 6b. 塔后已存好四阶金球：仅在大招就绪或 16m 内真有野外敌人时回去取球，避免 28m/17m 往返死循环
      if (
        goldParked &&
        n.hpR >= 0.52 &&
        n.manaR >= 0.45 &&
        (wn(n, "ult", !0) || !!dbPickOpenFoe(n, 16, !1))
      ) {
        const dG = ye(e.pos, goldParked.pos);
        if (dG <= 7.2 && dG >= 2.6 && wn(n, "s2") && n.manaR >= 0.55) {
          n._dbMode = "hunt";
          Bc(n, "s2", goldParked.pos);
          n.label = "db:leap-gold";
          return !0;
        }
        if (dG <= 22) {
          n._dbMode = "hunt";
          n.travel(goldParked.pos.x, goldParked.pos.y, 1.6, !0);
          n.label = "db:pickup-gold";
          return !0;
        }
      }

      // 6c. 4 级以上且兵线空闲时，回去把塔后存的大球续推成 4 阶金球
      if (e.level >= 4 && !laneBusy && bigParked && (bigParked.summon?.dbTier || 1) < 4 && n.manaR >= 0.62 && n.hpR >= 0.48) {
        const dB = ye(e.pos, bigParked.pos);
        if (dB <= 18) {
          if (dB <= 7.2 && dB >= 3.0 && wn(n, "s2") && n.manaR >= 0.72) {
            n._dbMode = "grow";
            Bc(n, "s2", bigParked.pos);
            n.label = "db:leap-big-ball";
            return !0;
          }
          n._dbMode = "grow";
          n.travel(bigParked.pos.x, bigParked.pos.y, 1.6, !0);
          n.label = "db:return-grow-big";
          return !0;
        }
      }

      // 6d. 4 级以上、兵线清完且路过自家健康塔后时，顺手起一颗大球养着
      if (e.level >= 4 && !laneBusy && !bigParked && !goldParked && n.manaR >= 0.7 && n.hpR >= 0.6 && wn(n, "s1") && ye(e.pos, spot.behind) <= 10.5) {
        if (ye(e.pos, spot.behind) <= 4.5) {
          n._dbMode = "grow";
          n.act.castSelf("s1");
          n.label = "db:start-new-big";
          return !0;
        }
        n.travel(spot.behind.x, spot.behind.y, 2.2, !0);
        n.label = "db:go-start-big";
        return !0;
      }

      // 6e. 蓝量恢复期 (<60%)：偶尔顺路去己方安全野区打一组野怪发育，其余时间在线上安全吃经验、随便补补兵
      if (n.manaR < 0.6 && n.hpR >= 0.55 && n.foes.length === 0 && n.foeMinions.length === 0) {
        const camps = n.v.map.camps;
        if (camps && camps.length > 0) {
          let nearCamp = null,
            bestD = 22;
          for (let ci = 0; ci < camps.length; ci++) {
            const cp = camps[ci];
            if (cp.epic) continue;
            if (ye(cp.pos, n.home) > ye(cp.pos, n.foeHome)) continue;
            const st = n.v.state.camps?.[cp.id];
            if (!st || !st.alive) continue;
            const d = ye(e.pos, cp.pos);
            if (d < bestD) ((bestD = d), (nearCamp = cp));
          }
          if (nearCamp) {
            const mons = n.v.monsters();
            let campMon = null,
              md = 8.5;
            for (const m of mons) {
              if (!m.alive) continue;
              const d = ye(nearCamp.pos, m.pos);
              if (d < md) ((md = d), (campMon = m));
            }
            if (campMon) {
              if (wn(n, "s1") && n.manaR >= 0.32 && n.manaR < 0.54 && ye(e.pos, campMon.pos) <= 8.5) {
                n._dbMode = "small";
                n._dbSmallBornAt = n.time + 2.0;
                n.act.castSelf("s1");
                n.label = "db:small-jungle-dig";
                return !0;
              }
              n.act.attack(campMon.id);
              n.label = "db:roam-jungle";
              return !0;
            }
            n.travel(nearCamp.pos.x, nearCamp.pos.y, 2.5);
            n.label = "db:go-jungle";
            return !0;
          }
        }
      }

      return !1;
    },
    fight(n, t, { me: e, dist: s }) {
      const pushing = e5(e, "dungbeetle_pushing"),
        digging = e5(e, "dungbeetle_dig"),
        inUlt = e5(e, "dungbeetle_ult"),
        tier = dbAiTier(e);
      if (inUlt) {
        if (tier < 4 && wn(n, "ult") && s <= 3.7) return (n.act.castSelf("ult"), !0);
        return !1;
      }
      if (digging) return !1;
      if (pushing) {
        if (tier >= 4 && !dbSafeFromTower(n, t.pos, 2.0)) return !1;
        if (wn(n, "ult") && s >= 2.2 && s <= 13.5 && (tier >= 4 || tier >= 3 || n.foesNear >= 2 || (tier >= 2 && n.adv >= 0.95))) {
          return (n.act.castSelf("ult"), !0);
        }
        if (wn(n, "s1") && s <= 14.5 && s >= 2.0 && (dbAiFacingToward(e, t.pos, 0.82) || (tier <= 1 && e.mana < 60))) {
          if (tier >= 4) {
            const fx = Math.cos(e.facing),
              fy = Math.sin(e.facing),
              endPt = { x: e.pos.x + fx * Math.min(s + 5, 16), y: e.pos.y + fy * Math.min(s + 5, 16) };
            if (!dbSafeFromTower(n, endPt, 1.5)) return !1;
          }
          n._dbMode = null;
          return (n.act.castSelf("s1"), !0);
        }
        return !1;
      }
      const parked = dbOwnParkedBalls(n);
      if (wn(n, "s2")) {
        for (const b of parked) {
          const dSelf = ye(e.pos, b.pos),
            dFoe = ye(b.pos, t.pos);
          if (dSelf <= 7.4 && dFoe <= s + 1.5 && (!n.v.enemyStructureCovering(b.pos, 0.4) || n.diving)) {
            return (Bc(n, "s2", b.pos), !0);
          }
        }
        if (s <= 7.2 && s >= 2.6 && n.adv >= 1.0 && (!n.v.enemyStructureCovering(t.pos, 0.4) || n.diving)) {
          return (Bc(n, "s2", t.pos), !0);
        }
      }
      // 空手接战：有余蓝时挖一颗小球当作远程消耗/留人
      if (wn(n, "s1") && s >= 4.8 && s <= 11.5 && n.hpR > 0.55 && n.manaR >= 0.34 && n.manaR < 0.58) {
        n._dbMode = "small";
        n._dbSmallBornAt = n.time + 2.0;
        return (n.act.castSelf("s1"), !0);
      }
      return !1;
    },
    lethal(n, t, { me: e, dist: s }) {
      const tier = dbAiTier(e);
      if (e5(e, "dungbeetle_ult") && tier < 4 && wn(n, "ult", !0) && s <= 4.1) return (n.act.castSelf("ult"), !0);
      if (e5(e, "dungbeetle_dig")) return !1;
      const pushing = e5(e, "dungbeetle_pushing");
      if (pushing && wn(n, "s1", !0) && s <= 14.5 && dbAiFacingToward(e, t.pos, 0.82)) {
        if (tier >= 4 && !dbSafeFromTower(n, t.pos, 1.6)) return !1;
        return (n.act.castSelf("s1"), !0);
      }
      if (!pushing && wn(n, "s2", !0) && s <= 7.2 && dbSafeFromTower(n, t.pos, 0.4)) return (Bc(n, "s2", t.pos), !0);
      return !1;
    },
    poke(n, t, { me: e, dist: s }) {
      if (e5(e, "dungbeetle_dig") || e5(e, "dungbeetle_ult")) return !1;
      const pushing = e5(e, "dungbeetle_pushing"),
        tier = dbAiTier(e);
      // 小球观：对线期蓝量中等(35%~58%)或塔后已存大球时，挖一颗 1 阶小球推一下直接对准敌人丢出去当小远程技能
      if (!pushing && wn(n, "s1") && n.manaR >= 0.35 && n.manaR < 0.58 && s >= 4.5 && s <= 12.5 && n.hpR > 0.55) {
        n._dbMode = "small";
        n._dbSmallBornAt = n.time + 2.0;
        return (n.act.castSelf("s1"), !0);
      }
      if (pushing && tier <= 2 && wn(n, "s1") && s <= 13.5 && dbAiFacingToward(e, t.pos, 0.84)) {
        n._dbMode = null;
        return (n.act.castSelf("s1"), !0);
      }
      return !1;
    },
    clear(n, list, isJungle, { me: s, minCnt: a, canCast: o, first: r }) {
      if (e5(s, "dungbeetle_dig") || e5(s, "dungbeetle_ult")) return !1;
      const pushing = e5(s, "dungbeetle_pushing"),
        tier = dbAiTier(s);
      // 小球观：用于刷野或对线快速清兵（仅在蓝量不高不低且不耽误塔后养大球时使用）
      if (!pushing && o("s1") && s.mana / Math.max(1, s.stats.maxMana) >= 0.34 && s.mana / Math.max(1, s.stats.maxMana) < 0.58 && (isJungle || (n.foesNear === 0 && list.length >= a))) {
        n._dbMode = "small";
        n._dbSmallBornAt = n.time + 2.0;
        return (n.act.castSelf("s1"), !0);
      }
      if (pushing && tier === 1 && o("s1") && Dd(list, 2.8, Bt) >= a && ye(s.pos, Bt) <= 10.5 && dbAiFacingToward(s, Bt, 0.82)) {
        n._dbMode = null;
        return (n.act.castSelf("s1"), !0);
      }
      if (!pushing && o("s2") && ye(s.pos, r.pos) <= 6.2 && list.length >= a && n.foesNear === 0) {
        return (Bc(n, "s2", r.pos), !0);
      }
      return !1;
    },
    flee(n, tx, ty, { me: ctxMe } = {}) {
      const e = ctxMe || n.me;
      if (!e || e5(e, "dungbeetle_ult")) return !1;
      if (wn(n, "s2", !0)) {
        const pushing = e5(e, "dungbeetle_pushing"),
          maxR = pushing ? 12.2 : 7.3,
          parked = dbOwnParkedBalls(n);
        // 优先把塔后方存好的粪球当作跳板逃生（落到球上刷新 E 冷却！）
        let bestBall = null,
          bestHomeD = ye(e.pos, n.home) - 1.2;
        for (const b of parked) {
          if (ye(e.pos, b.pos) <= maxR) {
            const hd = ye(b.pos, n.home);
            if (hd < bestHomeD) {
              bestHomeD = hd;
              bestBall = b;
            }
          }
        }
        if (bestBall) return (Bc(n, "s2", bestBall.pos), !0);
        const a = Math.hypot(tx, ty) || 1;
        ((Bt.x = e.pos.x + (tx / a) * (maxR - 0.6)), (Bt.y = e.pos.y + (ty / a) * (maxR - 0.6)));
        return (Bc(n, "s2", Bt), !0);
      }
      return !1;
    },
  });
})();


// 队友 AI 智能乘坐/下车袋鼠单王 2 技能后座（被控解控/残血逃生/大招护航，安全可战时主动下车）
function kangarooManageRide(n) {
  const e = n.me;
  if (!e || !e.alive || e.heroId === "kangaroo") return !1;
  const v = n.v;
  if (e.kgRiding) {
    const rideBf = e.buffs.find((b) => b.id === "kangaroo_riding"),
      kg = rideBf && rideBf.sourceId >= 0 ? v.unit(rideBf.sourceId) : null;
    if (!kg || !kg.alive) return !1;
    // 火箭升空/预热期间乖乖待在后座享无敌护航，绝对不下车
    if (e5(e, "kangaroo_fly_passenger") || e5(kg, "kangaroo_ult_chan") || e5(kg, "kangaroo_ult_fly")) {
      n.label = "kg:ult-ride";
      return !0;
    }
    const mountedFor = (rideBf.duration || 6) - (rideBf.timeLeft ?? 0),
      kgUnderTower = !!v.enemyStructureCovering(kg.pos, 0.35),
      shouldDismountForTower = kgUnderTower && n.hpR < 0.72 && n.tankers === 0,
      hasNearFoe = n.nearFoe && n.nearFoeD <= Math.max(e.stats.attackRange + 3.2, 6.2),
      readyToFight =
        n.hpR >= 0.56 &&
        !e.rt.stunned &&
        !e.rt.rooted &&
        !e.rt.silenced &&
        ((hasNearFoe && (n.adv >= 0.92 || n.killable(n.nearFoe))) || (mountedFor >= 2.8 && (!n.nearFoe || n.adv >= 1.15)));
    if (shouldDismountForTower || readyToFight) {
      v.command({ type: "kangarooMount" });
      n._kgDismountAt = n.time;
      return !1;
    }
    n.label = "kg:riding";
    return !0;
  }
  if (!e.kgCanMount || e.kgMountSuppressed) return !1;
  if (n.time - (n._kgDismountAt ?? -99) < 2.2) return !1;
  let kg = null;
  for (const fr of n.friends) {
    if (fr.heroId === "kangaroo" && fr.alive && e5(fr, "kangaroo_overload") && (fr.kgRiderId ?? -1) < 0 && ye(e.pos, fr.pos) <= 5.25) {
      kg = fr;
      break;
    }
  }
  if (!kg) return !1;
  const hardCc = uh(e) > 0.16 || e.rt.stunned || e.rt.rooted || e.rt.silenced || D3(e) >= 0.25,
    threatened = n.dmgRate > 0 || (n.nearFoe !== null && n.nearFoeD < 10.5) || n.inFoeRange,
    kgHomeD = ye(kg.pos, n.home),
    myHomeD = ye(e.pos, n.home),
    kgSafe = !v.enemyStructureCovering(kg.pos, 0.35) && !n.nearFoeFountain(kg.pos, 1.5),
    critLow = n.hpR < Math.max(0.34, (n.style?.fleeHp ?? 0.24) + 0.08) || n.time < n.fleeUntil,
    kgSafer = kgSafe && (kg.hp / Math.max(1, kg.stats.maxHp) > n.hpR + 0.1 || kgHomeD <= myHomeD + 1.5),
    freeRecallTaxi =
      (n.baseStay || n.hpR < (n.style?.recallHp ?? 0.34)) &&
      kgSafe &&
      kgHomeD < myHomeD - 0.8 &&
      myHomeD > 18;
  if ((hardCc && (threatened || n.hpR < 0.72)) || (critLow && threatened && kgSafer) || freeRecallTaxi) {
    v.command({ type: "kangarooMount" });
    n.label = "kg:mount";
    return !0;
  }
  return !1;
}

export { VG, zk, WG, jG, se, Kp, T1, e6, qG, XG, YG, n6, KG, iy, Fk, rf, ye, JG, nV, sV, Uk, a6, E1, dV, hV, uV, vV, Ms, t5, bV, wV, MV, kV, SV, e5, f6, d6, pV, registerHeroAi, getHeroAi, wn, x0, $s, _s, Bc, Cl, Kd, Ii, Bt, Dd, Zp, uh, D3, tdSegDist, monkeyAnnoyPeel, xuesongHandleScoop, xuesongPickUltTarget, xuesongSinisterBait, slimeHandlePuddle, magnetHandleSky, findItemSlot, findBushNear, tryPlaceWard, tryOpportunisticJungle, heroLaneScore, assignSmartLanes, draftBalancedTeam, tryPeelDash, tryChaseDash, tryLethalSkill, tryLeadSkill, tryBushRatAmbush, tryDesperateMonsterSnipe, runJungleFfaAi, isUnseenByEnemies, kangarooManageRide, CARNIVORE_JUNGLERS };
