// 42-ai-2.js — ai｜72 个顶层语句｜68KB
// 对应 game.pretty.js 第 77942–80420 行
// 关键内容：
//   TV                    init
//   jk                    self
//   em                    recall
//   x6                    hero
//   jV                    hero
//   qV                    airborne
//
// 由 tools/split.mjs 自动生成；手改后若重新生成会被覆盖。
import { K6, Qd, Y6, Z6, eo, rn, ui, va } from './01-audio.js';
import { Se, ea, f5, lm } from './02-data.js';
import { mapHasShopBay, mapOuterBoundDist, p8, qz, yo } from './21-core-4.js';
import { kartSpec } from './47-kart.js';
import { BG, S1, getUnitAiState, isLethalBlocked, t6 } from './40-ui-8.js';
import { E1, Fk, JG, KG, Kp, MV, Ms, SV, T1, Uk, VG, XG, YG, a6, bV, d6, dV, e5, e6, f6, findBushNear, findItemSlot, getHeroAi, hV, isUnseenByEnemies, jG, kV, kangarooManageRide, magnetHandleSky, monkeyAnnoyPeel, n6, nV, qG, runJungleFfaAi, sV, se, slimeHandlePuddle, t5, tdSegDist, tryBushRatAmbush, tryDesperateMonsterSnipe, tryOpportunisticJungle, tryPlaceWard, uV, vV, wV, xuesongHandleScoop, xuesongPickUltTarget, xuesongSinisterBait, ye, zk } from './41-ai.js';
import { initHeroSkills } from './64-skill-quickbuy.js';
import { FFA_TEAMS, getActiveTeamIds, getTeamBase, isJungleFfa, onMinigameMonsterSpawn, triggerAiEmote } from './65-minigames.js';

class TV {
  interval;
  prof;
  style;
  brain;
  geo;
  act = new VG();
  heroId;
  team;
  ranged;
  home;
  foeHome;
  v;
  me;
  time = 0;
  label = "init";
  foes = [];
  foesAll = [];
  friends = [];
  foeMinions = [];
  myMinions = [];
  nearFoe = null;
  nearFoeD = 1 / 0;
  friendsNear = 0;
  foeStruct = null;
  foeStructD = 1 / 0;
  myStruct = null;
  myStructD = 1 / 0;
  inFoeRange = !1;
  towerOnMe = !1;
  tankers = 0;
  tankHp = 0;
  aggroMinions = 0;
  minionsOnMe = 0;
  heroesOnMe = 0;
  hpR = 1;
  manaR = 1;
  dmgRate = 0;
  adv = 9;
  poker = null;
  pokedUntil = 0;
  danger = 0;
  respect = !1;
  respectUntil = 0;
  fightAdv = 1;
  evalAllyOut = 1;
  fleeUntil = 0;
  fightUntil = 0;
  fightTargetId = -1;
  diving = !1;
  forceFightId = -1;
  chaseTargetId = -1;
  chaseUntil = 0;
  chaseHpR = 1;
  chaseKillable = !1;
  lastFlashEggAt = -99;
  tradeStart = -99;
  tradeEnd = -99;
  trading = !1;
  baseStay = !1;
  idleUntil = 0;
  lastThink = 0;
  lastHp = 0;
  moodUntil = [0, 0, 0, 0];
  moodOn = [!1, !1, !1, !1];
  seenSince = new Map();
  seenLast = new Map();
  dodgeRoll = new Map();
  peelDodgeRoll = new Map();
  goldThreat = null;
  goldAlert = !1;
  hostileBalls = [];
  safeAt = -99;
  safe = { x: 0, y: 0 };
  anchorLane = null;
  anchorP = 0;
  side;
  tripX = 1e9;
  tripY = 1e9;
  route = null;
  routeIdx = 0;
  routeAt = -99;
  shakenUntil = 0;
  assistId = -1;
  assistUntil = 0;
  assistBanUntil = 0;
  campId = -1;
  gankId = -1;
  gankSince = 0;
  gankSeenAt = 0;
  nextGankAt = 50;
  nextGankEval = 0;
  gankedAt = new Map();
  gankLaneAt = { top: -999, mid: -999, bot: -999 };
  constructor(t) {
    ((this.prof = zk[t.difficulty]),
      (this.interval = this.prof.think),
      (this.heroId = t.hero.heroId),
      (this.style = jG[this.heroId]),
      (this.team = t.team),
      (this.brain = vV(t)),
      (this.geo = this.brain.geo),
      (this.ranged = Se[this.heroId].attackType !== "melee" || this.heroId === "monkey"),
      (this.home = getTeamBase(t.map, t.team)?.fountain || { x: 0, y: 0 }),
      (this.foeHome = getTeamBase(t.map, t.enemyTeam)?.fountain || { x: 0, y: 0 }),
      (this.lastHp = t.hero.hp),
      (this.side = t.rng.range(-1, 1) * 1.8),
      (this.nextGankAt = 55 + t.rng.range(0, 25)));
  }
  think(t) {
    this.v = t;
    const e = t.hero;
    if (((this.me = e), (this.time = t.time), (this._reserveExecuteSlot = null), this.act.begin(t), uV(t), !t.state.over)) {
      if (!e.alive) {
        this.onDead();
        return;
      }
      if ((this.brain.update(t), this.sense(), (this.lastThink = this.time), !this.idle())) {
        if (e5(e, "recall") && !this.threatened()) {
          this.label = "recall";
          return;
        }
        // 雪松大招举起敌人期间优先走完整拉回连招（喊队友+2技能跳回+最大控制丢回）
        if (this.heroId === "xuesong" && e5(e, "xuesong_scoop") && xuesongHandleScoop(this)) return;
        // 黄色史莱姆大招滩开期间优先反吸敌人并拖回塔下或队友身边
        if (this.heroId === "slime" && e5(e, "slime_puddle") && slimeHandlePuddle(this)) return;
        // 智慧磁铁大招升空不可选取期间优先操控落点砸向敌方核心/人堆
        if (this.heroId === "magnet" && e5(e, "magnet_ult_sky") && magnetHandleSky(this)) return;
        // 队友智能搭便车（被控解控/残血逃生/大招护航/下车时机）
        if (kangarooManageRide(this)) return;
        const _ai = getHeroAi(this.heroId);
        this.dodge() ||
          tryDesperateMonsterSnipe(this) ||
          this.survive() ||
          this.stompPeel() ||
          this.holdEmote() ||
          (_ai?.preAct && _ai.preAct(this)) ||
          this.shootHostileBall() ||
          (this.finish(),
          this.tryFlashEggMissingChase(),
          !this.sustain() && (tryBushRatAmbush(this) || this.combat() || this.chaseBush() || this.assist() || this.doTask()));
      }
    }
  }
  onDead() {
    ((this.label = "dead"),
      (this.fleeUntil = 0),
      (this.fightUntil = 0),
      (this.fightTargetId = -1),
      (this.forceFightId = -1),
      (this.chaseTargetId = -1),
      (this.chaseUntil = 0),
      (this.poker = null),
      (this.diving = !1),
      (this.baseStay = !1),
      (this.gankId = -1),
      (this.campId = -1),
      (this._wardTarget = null),
      (this._passCampId = -1),
      (this._holdPos = null),
      (this._bushRat = null),
      (this._reserveExecuteSlot = null),
      (this.dmgRate = 0),
      (this.lastHp = 0),
      this.me && (this.me._aiEmoteHoldUntil = 0),
      this.act.forget());
  }
  holdEmote() {
    const e = this.me,
      now = this.time;
    if (!e || now >= (e._aiEmoteHoldUntil || 0)) return !1;
    // 受到持续伤害、血量偏低、在敌塔下或有活着的敌方英雄贴近时，立即打断表情回归战斗
    const tookNewDmg = this.dmgRate > 0 && now > (e._aiEmoteAt || 0) + 0.32;
    if (
      tookNewDmg ||
      this.hpR < 0.25 ||
      e.rt?.stunned ||
      e.rt?.airborne ||
      this.v.enemyStructureCovering(e.pos, 0.5) ||
      (this.nearFoe && this.nearFoeD < 6.8)
    ) {
      e._aiEmoteHoldUntil = 0;
      return !1;
    }
    this.act.halt();
    this.label = "emote";
    return !0;
  }
  tryLaneBmEmote() {
    const e = this.me,
      t = this.v,
      now = this.time;
    if (!e || !e.alive || this.hpR < 0.55 || this.dmgRate > 0 || t.busy() || this.foeMinions.length > 0 || now < (e._lastLaneBmAt ?? 25) + 32) return !1;
    if (this.nearFoe && this.nearFoeD < 7.8) return !1;
    if (t.enemyStructureCovering(e.pos, 0.5)) return !1;
    // 仅在清完兵线空档、玩家可见且处于 8~14.5m 对峙距离时，偶尔原地按 Ctrl+1~4 贱一下
    const human = this.foes.find((f) => !f.h?.controller && f.alive);
    if (!human) return !1;
    const dh = ye(e.pos, human.pos);
    if (dh < 8.0 || dh > 14.5) return !1;
    e._lastLaneBmAt = now;
    if (!t.rng.chance(0.16)) return !1;
    return triggerAiEmote(t.sim, e, "lane_bm", { holdSec: 0.95, safeDist: 7.5 });
  }
  travel(t, e, s = 5, i = !1) {
    const a = this.me,
      o = this.time,
      r = Math.hypot(t - this.tripX, e - this.tripY),
      l = Math.hypot(a.pos.x - this.tripX, a.pos.y - this.tripY) < 3;
    const peelCheck = (f) => this.willDodgePeel(f.id);
    (r > s || l || this.route === null || o - this.routeAt > 4) &&
      ((this.tripX = t),
      (this.tripY = e),
      (this.routeAt = o),
      (this.routeIdx = 0),
      (Ms.x = t),
      (Ms.y = e),
      (this.route = this.diving ? null : this.v.safePath(Ms, 1, peelCheck)));
    const c = this.route;
    if (!c) {
      this.act.moveTo(this.tripX, this.tripY, i);
      return;
    }
    for (
      ;
      this.routeIdx < c.length - 1 &&
      Math.hypot(c[this.routeIdx].x - a.pos.x, c[this.routeIdx].y - a.pos.y) < 1.8;
    )
      this.routeIdx++;
    const f = c[this.routeIdx];
    this.act.moveTo(f.x, f.y, i);
  }
  doTask() {
    if (isJungleFfa(this.v.state)) {
      runJungleFfaAi(this);
      return;
    }
    if (this.heroId === "monkey" && monkeyAnnoyPeel(this)) return;
    if (this.heroId === "xuesong" && xuesongSinisterBait(this)) return;
    if (tryPlaceWard(this)) return;
    if (this.tryLaneBmEmote()) return;
    if (tryOpportunisticJungle(this)) return;
    const t = this.brain.taskOf(this.heroId);
    switch (t.kind) {
      case "jungle_ffa":
        runJungleFfaAi(this);
        break;
      case "jungle":
        dV(this);
        break;
      case "epic":
        hV(this, t.campId);
        break;
      case "lane":
        E1(this, t.lane, "lane");
        break;
      case "push":
        E1(this, t.lane, "push");
        break;
      case "defend":
        E1(this, t.lane, "defend");
        break;
    }
  }
  sense() {
    const t = this.v,
      e = this.me,
      s = this.time,
      i = se.senseRadius;
    ((this.foes.length = 0),
      (this.foesAll.length = 0),
      (this.friends.length = 0),
      (this.foeMinions.length = 0),
      (this.myMinions.length = 0),
      (this.nearFoe = null),
      (this.nearFoeD = 1 / 0),
      (this.heroesOnMe = 0),
      (this.minionsOnMe = 0),
      (this.aggroMinions = 0),
      (this.friendsNear = 0),
      (this.goldThreat = null),
      (this.goldAlert = !1),
      (this.hostileBalls.length = 0),
      (s >= this.pokedUntil || (this.poker && (!this.poker.alive || !t.canSee(this.poker)))) &&
        (this.poker = null));
    let bestGoldPri = -1;
    const considerGold = (unit, phase, tier, dx, dy, dist) => {
      const vx = e.pos.x - unit.pos.x,
        vy = e.pos.y - unit.pos.y,
        dl = Math.hypot(vx, vy) || 1,
        toward = (dx * vx + dy * vy) / dl,
        along = dx * vx + dy * vy,
        perp = vx * dy - vy * dx,
        pri =
          (phase === "rolling" ? 400 : phase === "ult" ? 320 : phase === "pushed" ? 220 : 80) +
          (tier >= 4 ? 120 : 0) -
          dist * 4;
      if (pri > bestGoldPri) {
        bestGoldPri = pri;
        this.goldThreat = { unit, phase, tier, dx, dy, dist, toward, along, perp };
      }
    };
    for (const f of t.enemies()) {
      const d = f.kind === "hero" && f.heroId === "thunderdragon" && f.tdSegs ? tdSegDist(e.pos, f).dist : ye(e.pos, f.pos);
      if (f.kind === "hero") {
        if (f.heroId === "dungbeetle" && e5(f, "dungbeetle_ult") && d <= 22) {
          const uTier = Math.max(
            f.h?._dbUlt?.tier || 0,
            f.buffs?.find((b) => b.id === "dungbeetle_ball_size")?.stacks || 0,
          );
          if (uTier >= 4 || (uTier >= 3 && d <= 14)) {
            considerGold(f, "ult", uTier, Math.cos(f.facing), Math.sin(f.facing), d);
          }
        }
        const h = this.seenLast.get(f.id) ?? -99;
        if (
          (s - h > 0.7 && this.seenSince.set(f.id, s),
          this.seenLast.set(f.id, s),
          s - (this.seenSince.get(f.id) ?? s) < this.prof.reaction || (this.foesAll.push(f), d > i))
        )
          continue;
        (this.foes.push(f),
          d < this.nearFoeD && ((this.nearFoeD = d), (this.nearFoe = f)),
          f.targetId === e.id && (this.heroesOnMe++, (this.poker = f), (this.pokedUntil = s + 1.5)));
      } else if (f.kind === "minion") {
        if (f.summon?.dbBall && f.alive) {
          const tier = f.summon.dbTier || 1,
            phase = f.summon.dbPhase || "parked";
          if (tier >= 3 && d <= 24) this.hostileBalls.push(f);
          if ((tier >= 4 && d <= 24) || (tier >= 3 && phase === "rolling" && d <= 22)) {
            const dx = phase === "rolling" ? f.summon.dirX || Math.cos(f.facing) : Math.cos(f.facing),
              dy = phase === "rolling" ? f.summon.dirY || Math.sin(f.facing) : Math.sin(f.facing);
            considerGold(f, phase, tier, dx, dy, d);
          }
        }
        if (d > 13) continue;
        (this.foeMinions.push(f),
          d <= se.minionAggro && this.aggroMinions++,
          f.targetId === e.id && this.minionsOnMe++);
      }
    }
    this.goldAlert = !!(
      this.goldThreat &&
      this.goldThreat.phase !== "parked" &&
      this.goldThreat.dist <= 18 &&
      (this.goldThreat.toward > 0.18 || this.goldThreat.dist <= 12.5)
    );
    for (const f of t.allies())
      if (f !== e)
        if (f.kind === "hero") {
          const d = ye(e.pos, f.pos);
          (d <= i && this.friends.push(f), d <= 10 && this.friendsNear++);
        } else f.kind === "minion" && ye(e.pos, f.pos) <= 14 && this.myMinions.push(f);
    ((this.foeStruct = null), (this.foeStructD = 22));
    for (const f of t.enemyStructures()) {
      const d = ye(e.pos, f.pos);
      d < this.foeStructD && ((this.foeStructD = d), (this.foeStruct = f));
    }
    ((this.myStruct = null), (this.myStructD = 22));
    for (const f of t.alliedStructures()) {
      const d = ye(e.pos, f.pos);
      d < this.myStructD && ((this.myStructD = d), (this.myStruct = f));
    }
    ((this.inFoeRange = !1), (this.towerOnMe = !1), (this.tankers = 0), (this.tankHp = 0));
    const a = this.foeStruct;
    if (a) {
      const f = a.stats.attackRange;
      ((this.inFoeRange = this.foeStructD <= f + 0.4), (this.towerOnMe = a.targetId === e.id));
      for (const d of this.myMinions)
        ye(d.pos, a.pos) <= f + d.radius && (this.tankers++, (this.tankHp += d.hp));
    }
    ((this.hpR = e.hp / e.stats.maxHp), (this.manaR = e.stats.maxMana > 0 ? e.mana / e.stats.maxMana : 1));
    const o = Math.max(0.05, s - this.lastThink),
      r = Math.max(0, this.lastHp - e.hp);
    ((this.dmgRate = this.dmgRate * 0.55 + (r / o) * 0.45),
      this.dmgRate < 1 && (this.dmgRate = 0),
      (this.lastHp = e.hp),
      (this.adv = this.advantageAt(e.pos.x, e.pos.y)),
      (this.fightAdv = this.adv));
    let l = 0;
    const c = this.brain;
    for (const f of this.foes)
      ye(e.pos, f.pos) > this.threatReach(f) + 1.5 || (l += YG(f, e, (d) => c.enemyReady(f, d, s)));
    const soloPbCalm =
      this.foes.length === 1 &&
      this.foes[0].heroId === "paperboy" &&
      !e5(this.foes[0], "paperboy_ghost_return") &&
      this.hpR >= 0.28;
    ((this.danger = l / Math.max(1, e.hp + e.shield)),
      this.foes.length > 0 &&
        !soloPbCalm &&
        ((this.danger >= se.respectLethal && this.adv < 1.2) || this.adv < se.advOutgunned) &&
        (this.respectUntil = s + 1.6),
      (this.respect = !soloPbCalm && s < this.respectUntil && this.foes.length > 0));
  }
  threatReach(t) {
    let e = t.stats.attackRange + t.radius + this.me.radius + 0.8;
    const s = f6[t.heroId];
    if (s && this.brain.enemyReady(t, s.slot, this.time)) e += s.reach;
    if (t.heroId === "dungbeetle") {
      const dbTier = Math.max(
        t.h?._dbUlt?.tier || 0,
        t.buffs?.find((b) => b.id === "dungbeetle_ball_size")?.stacks || 0,
      );
      if (dbTier >= 4) e += 8.5;
      else if (dbTier >= 3) e += 4.5;
    }
    return e;
  }
  ghosts(t, e) {
    const s = this.prof.awareness,
      i = this.v,
      a = i.scoreboard(),
      o = Math.hypot(t - this.foeHome.x, e - this.foeHome.y) < se.baseGhostRange;
    let r = 0,
      l = 0;
    for (let c = 0; c < a.length; c++) {
      const f = a[c];
      if (f.team === this.team || !f.alive || i.canSee(f)) continue;
      if (o) {
        l++;
        continue;
      }
      const d = i.lastSeen(f.id);
      if (!d || d.time < 0) continue;
      const h = this.time - d.time;
      h > 25 || Math.hypot(d.x - t, d.y - e) - 6.5 * h > 12 || (r += h < 3 ? 0.8 : h < 10 ? 0.5 : 0.25);
    }
    return r * s + l * se.baseGhost * (0.5 + 0.5 * s);
  }
  advantageAt(t, e) {
    const s = this.v,
      i = this.me,
      a = this.time,
      o = this.brain;
    let r = 0,
      l = 0,
      c = 0,
      f = 0,
      d = 0;
    for (const x of s.alliedHeroes()) {
      const p = x === i ? 1 : qG(Math.hypot(x.pos.x - t, x.pos.y - e));
      if (p <= 0) continue;
      const g = x.skills;
      ((r += Kp(x) * p), (l += e6(x, (y) => g[y].cd <= 0.3 && x.mana >= g[y].cost) * p));
    }
    // 纸札人基础血量/护甲偏高但输出偏低，且吹 Q 护盾需要立刻集火打碎，不让高虚血吓跑对线英雄
    const foeKp = (u) => {
      if (u.heroId !== "paperboy") return Kp(u);
      const sh = e5(u, "paperboy_suona") ? u.shield * 0.2 : u.shield * 0.55;
      const hpScale = e5(u, "paperboy_effigy_ready") ? 0.74 : 0.66;
      return (u.hp * hpScale + sh) * (1 + ((u.stats.armor + u.stats.mr) * 0.5) / 600);
    };
    const isFfa = isJungleFfa(s.state);
    if (isFfa) {
      let maxC = 0,
        maxF = 0,
        extraC = 0,
        extraF = 0;
      for (const x of this.foesAll) {
        const p = XG(Math.hypot(x.pos.x - t, x.pos.y - e));
        if (p <= 0) continue;
        const xc = foeKp(x) * p,
          xf = e6(x, (g) => o.enemyReady(x, g, a)) * p;
        if (xc + xf > maxC + maxF) {
          extraC += maxC * 0.25;
          extraF += maxF * 0.25;
          maxC = xc;
          maxF = xf;
        } else {
          extraC += xc * 0.25;
          extraF += xf * 0.25;
        }
        d += p;
      }
      c = maxC + extraC;
      f = maxF + extraF;
      if (d <= 0) return 9;
    } else {
      for (const x of this.foesAll) {
        const p = XG(Math.hypot(x.pos.x - t, x.pos.y - e));
        p <= 0 || ((c += foeKp(x) * p), (f += e6(x, (g) => o.enemyReady(x, g, a)) * p), (d += p));
      }
      const h = this.ghosts(t, e);
      if (d <= 0 && h <= 0) return 9;
      if (h > 0) {
        const x = d > 0 ? c / d : Kp(i) / Math.max(0.3, this.hpR),
          p = d > 0 ? f / d : T1(i) * se.fightHorizon * 1.6;
        ((c += x * h), (f += p * h));
      }
    }
    ((Ms.x = t), (Ms.y = e));
    const u = s.enemyStructureCovering(Ms, 0.5);
    u && (f += n6(u));
    for (const x of s.alliedStructures()) {
      const p = x.stats.attackRange;
      if ((x.pos.x - t) * (x.pos.x - t) + (x.pos.y - e) * (x.pos.y - e) <= p * p) {
        l += n6(x);
        break;
      }
    }
    const m = se.minionAggro * se.minionAggro;
    for (const x of this.foeMinions)
      (x.pos.x - t) * (x.pos.x - t) + (x.pos.y - e) * (x.pos.y - e) <= m &&
        (f += T1(x) * se.fightHorizon * 0.6);
    for (const x of this.myMinions)
      (x.pos.x - t) * (x.pos.x - t) + (x.pos.y - e) * (x.pos.y - e) <= m &&
        (l += T1(x) * se.fightHorizon * 0.35);
    return ((this.evalAllyOut = l), KG(r, l, c, f));
  }
  killWindow(t) {
    const e = this.v,
      s = this.me,
      i = Kp(t) / Math.max(1, this.evalAllyOut / se.fightHorizon);
    let a = 60,
      o = null;
    for (const l of e.enemyStructures()) {
      const c = ye(l.pos, t.pos) - l.stats.attackRange;
      c < a && ((a = c), (o = l.pos));
    }
    let r = Math.max(0, a) / Math.max(1, t.stats.moveSpeed) + se.killSlack + d6[this.heroId];
    for (let l = 0; l < t.buffs.length; l++) {
      const c = t.buffs[l];
      c.id === "stun" || c.id === "airborne" || c.id === "root"
        ? (r += c.timeLeft)
        : c.id === "slow" && (r += c.timeLeft * c.value * 1.5);
    }
    if (o) {
      const l = ye(o, t.pos);
      if (ye(o, s.pos) < l - 1) r += 2.5;
      else
        for (const c of this.friends)
          if (
            (ye(c.pos, t.pos) < 12 && (r += d6[c.heroId] * 0.5),
            ye(o, c.pos) < l - 1 && ye(c.pos, t.pos) < 10)
          ) {
            r += 2.5;
            break;
          }
    }
    return i <= r;
  }
  nearFoeFountain(t, e) {
    if (isJungleFfa(this.v.state)) {
      for (let idx = 0; idx < FFA_TEAMS.length; idx++) {
        const tid = FFA_TEAMS[idx];
        if (tid === this.team) continue;
        const b = getTeamBase(this.v.map, tid);
        if (!b) continue;
        const s = b.fountainRadius + e,
          dx = t.x - b.fountain.x,
          dy = t.y - b.fountain.y;
        if (dx * dx + dy * dy <= s * s) return !0;
      }
      return !1;
    }
    const b = getTeamBase(this.v.map, this.v.enemyTeam);
    if (!b) return !1;
    const s = b.fountainRadius + e,
      i = t.x - this.foeHome.x,
      a = t.y - this.foeHome.y;
    return i * i + a * a <= s * s;
  }
  threatened() {
    return this.dmgRate > 0 || (this.nearFoe && this.nearFoeD < 11) ? !0 : this.minionsOnMe > 0;
  }
  inMood(t, e) {
    return (
      this.time >= this.moodUntil[t] &&
        ((this.moodUntil[t] = this.time + SV[t]), (this.moodOn[t] = this.v.rng.chance(e))),
      this.moodOn[t]
    );
  }
  safeToHit(t) {
    const pt = t.heroId === "thunderdragon" && t.tdSegs ? tdSegDist(this.me.pos, t) : null,
      pos = pt ? { x: pt.x, y: pt.y } : t.pos,
      rad = pt ? pt.r : t.radius;
    if (this.nearFoeFountain(pos, 1.5 - this.me.stats.attackRange)) return !1;
    const e = this.foeStruct;
    return !e || t === e || this.diving || (this.tankers > 0 && this.tankHp > 500 && !this.towerOnMe)
      ? !0
      : ye(pos, e.pos) + this.me.stats.attackRange + rad > e.stats.attackRange + se.towerMargin + 0.4;
  }
  safeFromFoes(t) {
    if (!this.respect) return !0;
    const e = this.me.stats.attackRange + t.radius;
    for (const s of this.foes) if (ye(s.pos, t.pos) + e < this.threatReach(s)) return !1;
    return !0;
  }
  killable(t) {
    const e = this.me,
      st = getUnitAiState(t, e, this);
    if (st.ignoreLethal || st.invuln || st.reviveReady) return !1;
    return t6(e, t) + 2 * S1(e, t) >= (t.hp + t.shield) * st.effHpMult;
  }
  idle() {
    const t = this.prof;
    return t.idleRate <= 0
      ? !1
      : this.time < this.idleUntil
        ? this.dmgRate > 0 ||
          this.minionsOnMe > 0 ||
          this.foeMinions.length > 0 ||
          this.chaseTargetId >= 0 ||
          (this.nearFoe && this.nearFoeD < 7)
          ? ((this.idleUntil = 0), !1)
          : ((this.label = "idle"), !0)
        : this.dmgRate > 0 || this.inFoeRange || this.minionsOnMe > 0 || this.foeMinions.length > 0 || this.chaseTargetId >= 0
          ? !1
          : this.v.rng.chance(t.idleRate * this.interval)
            ? ((this.idleUntil = this.time + this.v.rng.range(t.idleMin, t.idleMax)),
              this.act.halt(),
              (this.label = "idle"),
              !0)
            : !1;
  }
  canStand = (t) => this.v.walkable(t);
  willDodge(t) {
    let e = this.dodgeRoll.get(t);
    return (
      e === void 0 &&
        (this.dodgeRoll.size > 64 && this.dodgeRoll.clear(),
        (e = this.v.rng.chance(this.prof.dodge)),
        this.dodgeRoll.set(t, e)),
      e
    );
  }
  willDodgePeel(t) {
    let e = this.peelDodgeRoll.get(t);
    if (e === void 0) {
      this.peelDodgeRoll.size > 64 && this.peelDodgeRoll.clear();
      // 大多数已成型的香蕉皮会尽量躲开，保留少数失误踩上去的可能（约 13%~24%）
      const chance = Math.max(0.76, Math.min(0.88, 0.72 + this.prof.dodge * 0.18));
      e = this.v.rng.chance(chance);
      this.peelDodgeRoll.set(t, e);
    }
    return e;
  }
  stompPeel() {
    const t = this.v,
      e = this.me;
    if (t.busy() || this.forceFightId >= 0) return !1;
    if (this.hpR < Math.max(0.36, this.style.fleeHp + 0.12)) return !1;
    const areas = t.hostileAreas();
    if (areas.length === 0) return !1;
    const spd = Math.max(1, e.stats.moveSpeed);
    let best = null,
      bestDist = 1 / 0;
    for (let k = 0; k < areas.length; k++) {
      const f = areas[k];
      if (f.visual !== "monkey_peel") continue;
      const armDur = f.armDur ?? 1,
        left = armDur - f.age;
      if (left <= 0.14) continue;
      const dist = Math.hypot(f.pos.x - e.pos.x, f.pos.y - e.pos.y);
      if (dist > 5.6 || dist >= bestDist) continue;
      const trig = f.radius + e.radius,
        need = Math.max(0, dist - (trig - 0.12)),
        eta = need / spd;
      // 必须能在成型前稳妥踩到，不然过去反倒送晕
      if (eta > left - 0.14) continue;
      if (this.nearFoeFountain(f.pos, 1.5) || t.enemyStructureCovering(f.pos, 0.8)) continue;
      if (!t.lineClear(e.pos, f.pos)) continue;
      // 安全判断：敌方英雄正守在皮旁边且己方处于劣势或血量偏低时不强踩
      let unsafe = !1;
      for (let fi = 0; fi < this.foes.length; fi++) {
        const foe = this.foes[fi];
        if (Math.hypot(foe.pos.x - f.pos.x, foe.pos.y - f.pos.y) < 3.2 && (this.adv < 0.85 || this.hpR < 0.55)) {
          unsafe = !0;
          break;
        }
      }
      if (unsafe) continue;
      // 路上不要穿过另一片已经生效的香蕉皮
      const dx = f.pos.x - e.pos.x,
        dy = f.pos.y - e.pos.y,
        len2 = dx * dx + dy * dy;
      if (len2 > 0.01) {
        for (let ai = 0; ai < areas.length; ai++) {
          const other = areas[ai];
          if (other === f || other.visual !== "monkey_peel" || other.age < (other.armDur ?? 1) - 0.12) continue;
          const pr = Math.max(0, Math.min(1, ((other.pos.x - e.pos.x) * dx + (other.pos.y - e.pos.y) * dy) / len2)),
            cx = e.pos.x + dx * pr - other.pos.x,
            cy = e.pos.y + dy * pr - other.pos.y,
            or = other.radius + e.radius + 0.25;
          if (cx * cx + cy * cy < or * or) {
            unsafe = !0;
            break;
          }
        }
      }
      if (unsafe) continue;
      best = f;
      bestDist = dist;
    }
    if (!best) return !1;
    this.act.moveTo(best.pos.x, best.pos.y, !0);
    this.label = "stomp-peel";
    return !0;
  }
  dodge() {
    const t = this.v,
      e = this.me,
      s = this.prof;
    if (t.busy()) return !1;
    let i = 0,
      a = 0,
      o = !1,
      peelOnly = !0;
    const r = Math.max(1, e.stats.moveSpeed),
      fx = Math.cos(e.facing),
      fy = Math.sin(e.facing),
      ord = t.orderState();
    for (const f of t.hostileAreas()) {
      if (f.visual === "monkey_peel") {
        const armDur = f.armDur ?? 1,
          left = armDur - f.age,
          h = e.pos.x - f.pos.x,
          u = e.pos.y - f.pos.y,
          m = Math.hypot(h, u),
          trig = f.radius + e.radius,
          need = Math.max(0, m - (trig - 0.12)),
          canStomp = left > 0.14 && need / r <= left - 0.14;
        // 还没成型且能抢踩的留给 stompPeel 去踩；已成型或来不及踩掉的尽量绕开
        if (canStomp) continue;
        const warn = trig + 0.95;
        if (m >= warn || !this.willDodgePeel(f.id)) continue;
        const rx = m > 0.05 ? h / m : -fx,
          ry = m > 0.05 ? u / m : -fy,
          toward = -(rx * fx + ry * fy);
        // 紧贴危险圈或正朝香蕉皮走过去时侧身绕开
        if (m >= trig + 0.38 && (ord === 0 || toward < 0.22)) continue;
        let tx = -ry,
          ty = rx;
        const lx = e.pos.x + tx * 1.4,
          ly = e.pos.y + ty * 1.4,
          rx2 = e.pos.x - tx * 1.4,
          ry2 = e.pos.y - ty * 1.4,
          okL = t.walkable({ x: lx, y: ly }),
          okR = t.walkable({ x: rx2, y: ry2 });
        if (okL !== okR) {
          if (!okL) ((tx = -tx), (ty = -ty));
        } else if (tx * fx + ty * fy < -tx * fx - ty * fy) {
          ((tx = -tx), (ty = -ty));
        }
        const pushW = m < trig + 0.28 ? 0.9 : 0.45,
          tangW = m < trig + 0.28 ? 0.65 : 1.05;
        ((i += (rx * pushW + tx * tangW) * 1.35), (a += (ry * pushW + ty * tangW) * 1.35), (o = !0));
        continue;
      }
      const d = BG[f.visual];
      if ((d !== "incoming" && d !== "damage") || f.followUnitId >= 0 || f.age < s.reaction) continue;
      const h = e.pos.x - f.pos.x,
        u = e.pos.y - f.pos.y,
        m = Math.hypot(h, u),
        x = f.radius + e.radius + 0.35;
      if (m >= x || !this.willDodge(f.id)) continue;
      const p = f.duration - f.age,
        g = (x - m) / r;
      let y, v;
      if (m > 0.3) ((y = h / m), (v = u / m));
      else {
        const _ = ye(this.home, e.pos) || 1;
        ((y = (this.home.x - e.pos.x) / _), (v = (this.home.y - e.pos.y) / _));
      }
      if (d === "incoming" && g > p + 0.12) {
        if (s.dodge >= 0.9 && p > 0.1 && a6(this, y, v)) return ((this.label = "dodge"), !0);
        continue;
      }
      ((i += y), (a += v), (o = !0), (peelOnly = !1));
    }
    for (const f of t.hostileCones())
      f.age < s.reaction ||
        (JG(e.pos, e.radius, f, this.home, this.canStand, t5) &&
          this.willDodge(f.id) &&
          ((i += t5.x * 2), (a += t5.y * 2), (o = !0), (peelOnly = !1)));
    for (const f of t.hostileProjectiles()) {
      if (f.targetId !== -1 || f.speed <= 0 || f.traveled / f.speed < s.reaction * 0.5) continue;
      const d = e.pos.x - f.pos.x,
        h = e.pos.y - f.pos.y,
        u = d * f.dir.x + h * f.dir.y;
      if (u < 0 || u > f.maxRange - f.traveled + e.radius) continue;
      const m = d * f.dir.y - h * f.dir.x,
        x = f.radius + e.radius + 0.3;
      if (Math.abs(m) >= x || !this.willDodge(f.id) || (x - Math.abs(m)) / r > u / f.speed + 0.05) continue;
      const g = m >= 0 ? 1 : -1;
      let y = f.dir.y * g,
        v = -f.dir.x * g;
      ((Ms.x = e.pos.x + y * 1.6),
        (Ms.y = e.pos.y + v * 1.6),
        t.walkable(Ms) || ((y = -y), (v = -v)),
        (i += y * 1.5),
        (a += v * 1.5),
        (o = !0),
        (peelOnly = !1));
    }
    // ── 对抗电光独龙：1) 躲避大招小独龙 2) 独龙钻地开 2 技能时四散逃跑而非聚团 ──
    let tdEvadeLabel = null;
    for (const u of t.enemies()) {
      if (!u.alive || !u.summon?.tdMini) continue;
      let nx = u.pos.x,
        ny = u.pos.y,
        md = Math.hypot(e.pos.x - nx, e.pos.y - ny);
      if (u.tdSegs && u.tdSegs.length > 0) {
        for (let si = 0; si < u.tdSegs.length; si++) {
          const sg = u.tdSegs[si],
            d = Math.hypot(e.pos.x - sg.x, e.pos.y - sg.y);
          if (d < md) {
            md = d;
            nx = sg.x;
            ny = sg.y;
          }
        }
      }
      const dangerR = 4.4 + e.radius;
      if (md >= dangerR) continue;
      let rx = e.pos.x - nx,
        ry = e.pos.y - ny;
      const rl = Math.hypot(rx, ry);
      if (rl > 0.05) {
        rx /= rl;
        ry /= rl;
      } else {
        const hl = ye(this.home, e.pos) || 1;
        rx = (this.home.x - e.pos.x) / hl;
        ry = (this.home.y - e.pos.y) / hl;
      }
      // 侧向拉扯 + 远离小独龙，避免傻站着挨电
      const side = e.id % 2 === 0 ? 1 : -1;
      const tx = -ry * side * 0.35,
        ty = rx * side * 0.35,
        w = md < 2.6 ? 2.5 : 1.65;
      ((i += (rx + tx) * w), (a += (ry + ty) * w), (o = !0), (peelOnly = !1), (tdEvadeLabel = "dodge-td-mini"));
    }
    for (const f of this.foes) {
      if (f.heroId !== "thunderdragon") continue;
      if (!(e5(f, "thunderdragon_burrow") && e5(f, "thunderdragon_s2_shock"))) continue;
      let nx = f.pos.x,
        ny = f.pos.y,
        md = Math.hypot(e.pos.x - nx, e.pos.y - ny);
      if (f.tdSegs && f.tdSegs.length > 0) {
        for (let si = 0; si < f.tdSegs.length; si++) {
          const sg = f.tdSegs[si],
            d = Math.hypot(e.pos.x - sg.x, e.pos.y - sg.y);
          if (d < md) {
            md = d;
            nx = sg.x;
            ny = sg.y;
          }
        }
      }
      const scatterR = 6.2 + e.radius;
      if (md >= scatterR) continue;
      let rx = e.pos.x - nx,
        ry = e.pos.y - ny;
      const rl = Math.hypot(rx, ry);
      if (rl > 0.05) {
        rx /= rl;
        ry /= rl;
      } else {
        const ang = ((e.id * 1.9) % (Math.PI * 2));
        rx = Math.cos(ang);
        ry = Math.sin(ang);
      }
      // 四散逃跑：额外叠加远离附近队友的斥力 + 个体散射偏角，绝不扎堆吃满 AOE
      const fan = ((e.id % 5) - 2) * 0.24,
        cf = Math.cos(fan),
        sf = Math.sin(fan),
        fx0 = rx * cf - ry * sf,
        fy0 = rx * sf + ry * cf;
      rx = fx0;
      ry = fy0;
      for (const fr of this.friends) {
        const fdx = e.pos.x - fr.pos.x,
          fdy = e.pos.y - fr.pos.y,
          fd = Math.hypot(fdx, fdy);
        if (fd > 0.05 && fd < 6.5) {
          const rep = 1.35 * (1 - fd / 6.5);
          rx += (fdx / fd) * rep;
          ry += (fdy / fd) * rep;
        }
      }
      const r2 = Math.hypot(rx, ry) || 1;
      rx /= r2;
      ry /= r2;
      if (md < 2.9 && this.hpR < 0.72 && a6(this, rx, ry)) {
        return ((this.label = "scatter-td"), !0);
      }
      ((i += rx * 2.5), (a += ry * 2.5), (o = !0), (peelOnly = !1), (tdEvadeLabel = "scatter-td"));
    }
    // ── 通用死亡自爆/高危光环躲避（纸札人晦气人殉及未来所有自爆类英雄自动生效）──
    for (const f of this.foes) {
      const fSt = getUnitAiState(f, e, this),
        hz = fSt.deathHazard;
      if (!hz || hz.radius <= 0) continue;
      const d = ye(e.pos, f.pos);
      if (d >= hz.radius) continue;
      let rx = e.pos.x - f.pos.x,
        ry = e.pos.y - f.pos.y;
      const rl = Math.hypot(rx, ry) || 1;
      rx /= rl;
      ry /= rl;
      const w = hz.threat || 1.8;
      ((i += rx * w), (a += ry * w), (o = !0), (peelOnly = !1), (tdEvadeLabel = tdEvadeLabel || "dodge-death-hazard"));
    }
    // ── 对抗史太郎四阶金粪球（核武器级警惕：侧身躲避、及时交位移/解控/闪现，绝不傻站被卷） ──
    const gt = this.goldThreat;
    if (gt && gt.unit && gt.unit.alive && gt.phase !== "parked") {
      const gu = gt.unit,
        gRad = Math.max(gu.radius || 1.2, gt.tier >= 4 ? 2.1 : 1.3),
        awayX = e.pos.x - gu.pos.x,
        awayY = e.pos.y - gu.pos.y,
        awayL = Math.hypot(awayX, awayY) || 1,
        ax = awayX / awayL,
        ay = awayY / awayL;
      if (gt.phase === "rolling") {
        const sm = gu.summon,
          rem = (sm?.left || 20) + 3.2,
          corridor = gRad + e.radius + 3.4;
        if (gt.along > -1.2 && gt.along < rem && Math.abs(gt.perp) < corridor) {
          const sign = gt.perp >= 0 ? 1 : -1;
          let px = gt.dy * sign,
            py = -gt.dx * sign;
          Ms.x = e.pos.x + px * 2.6;
          Ms.y = e.pos.y + py * 2.6;
          if (!t.walkable(Ms) || t.enemyStructureCovering(Ms, 0.2)) {
            px = -px;
            py = -py;
          }
          const tHit = gt.along / Math.max(1, sm?.speed || 10.5);
          if (gt.dist < gRad + e.radius + 8.5 || tHit < 0.85) {
            if (a6(this, px, py)) return ((this.label = "dodge-gold-ball"), !0);
            if (gt.dist < gRad + e.radius + 5.2 && t.skillReady("flash")) {
              Ms.x = e.pos.x + px * 5;
              Ms.y = e.pos.y + py * 5;
              if (t.walkable(Ms) && !t.enemyStructureCovering(Ms, 0)) {
                return (this.act.castDir("flash", px, py), this.act.forget(), (this.label = "dodge-gold-ball"), !0);
              }
            }
          }
          ((i += px * 3.4 + ax * 1.1), (a += py * 3.4 + ay * 1.1), (o = !0), (peelOnly = !1), (tdEvadeLabel = "dodge-gold-ball"));
        }
      } else {
        // phase === "ult" 或 "pushed"
        const coming = gt.phase === "ult" || gt.toward > 0.16 || gt.dist < 9.5 + gRad;
        const safeR =
          gt.phase === "ult"
            ? 11.8 + gRad + e.radius
            : this.ranged
              ? Math.max(6.4, e.stats.attackRange * 0.78) + gRad
              : 10.4 + gRad + e.radius;
        if (coming && gt.dist < safeR) {
          const sign = gt.perp >= 0 ? 1 : -1;
          let px = gt.dy * sign,
            py = -gt.dx * sign;
          Ms.x = e.pos.x + px * 2.4;
          Ms.y = e.pos.y + py * 2.4;
          if (!t.walkable(Ms) || t.enemyStructureCovering(Ms, 0.2)) {
            px = -px;
            py = -py;
          }
          let rx = ax * 1.35 + px * 1.05,
            ry = ay * 1.35 + py * 1.05;
          const rl = Math.hypot(rx, ry) || 1;
          rx /= rl;
          ry /= rl;
          const panicR = (gt.phase === "ult" ? 6.8 : 5.8) + gRad + e.radius;
          if (gt.dist < panicR) {
            if (a6(this, rx, ry)) return ((this.label = "dodge-gold-ball"), !0);
            if (gt.dist < 4.4 + gRad + e.radius && t.skillReady("flash")) {
              Ms.x = e.pos.x + rx * 5;
              Ms.y = e.pos.y + ry * 5;
              if (t.walkable(Ms) && !t.enemyStructureCovering(Ms, 0)) {
                return (this.act.castDir("flash", rx, ry), this.act.forget(), (this.label = "dodge-gold-ball"), !0);
              }
            }
          }
          ((i += rx * 3.0), (a += ry * 3.0), (o = !0), (peelOnly = !1), (tdEvadeLabel = "dodge-gold-ball"));
        }
      }
    }
    if (!o) return !1;
    if (!peelOnly && tdEvadeLabel !== "scatter-td") {
      const l = ye(this.home, e.pos) || 1;
      ((i += ((this.home.x - e.pos.x) / l) * 0.3), (a += ((this.home.y - e.pos.y) / l) * 0.3));
    }
    const c = Math.hypot(i, a);
    return c < 0.001
      ? !1
      : (this.act.moveDir(i / c, a / c, !0), (this.label = tdEvadeLabel || (peelOnly ? "dodge-peel" : "dodge")), !0);
  }
  shootHostileBall() {
    if (!this.ranged || this.hostileBalls.length === 0 || this.v.busy()) return !1;
    const e = this.me,
      s = this.v;
    if (s.enemyStructureCovering(e.pos, 0.25)) return !1;
    let best = null,
      bestScore = -1e9;
    for (let k = 0; k < this.hostileBalls.length; k++) {
      const b = this.hostileBalls[k];
      if (!b || !b.alive || !b.summon?.dbBall) continue;
      const phase = b.summon.dbPhase;
      if (phase === "rolling") continue;
      const d = ye(e.pos, b.pos),
        maxReach = e.stats.attackRange + b.radius + (phase === "parked" ? 4.2 : 2.6);
      if (d > maxReach) continue;
      const minSafe = b.radius + e.radius + (phase === "pushed" ? 3.2 : 1.0);
      if (d < minSafe) continue;
      if (s.enemyStructureCovering(b.pos, 0.1) && d > e.stats.attackRange + b.radius - 0.3) continue;
      const score = (b.summon.dbTier >= 4 ? 100 : 40) + (phase === "pushed" ? 25 : 15) - d * 2.5;
      if (score > bestScore) {
        bestScore = score;
        best = b;
      }
    }
    if (!best) return !1;
    const d = ye(e.pos, best.pos),
      atkR = e.stats.attackRange + best.radius;
    if (d <= atkR - 0.1) {
      if (e.rt.atkCd <= 0.08 || best.summon.dbPhase === "parked") {
        this.act.attack(best.id);
      } else {
        // 推球逼近时在攻击间隔往后侧滑拉扯，边退边把金球点烂
        const dx = e.pos.x - best.pos.x,
          dy = e.pos.y - best.pos.y,
          dl = Math.hypot(dx, dy) || 1;
        this.act.moveDir(dx / dl, dy / dl, !0);
      }
      this.label = "pop-gold-ball";
      return !0;
    }
    if (best.summon.dbPhase === "parked") {
      // 对手把高阶球/金球停在视野内且不在敌塔下：手长英雄主动上前点爆它！
      const dx = e.pos.x - best.pos.x,
        dy = e.pos.y - best.pos.y,
        dl = Math.hypot(dx, dy) || 1,
        want = Math.max(2.0, atkR - 0.75);
      Ms.x = best.pos.x + (dx / dl) * want;
      Ms.y = best.pos.y + (dy / dl) * want;
      if (s.walkable(Ms) && !s.enemyStructureCovering(Ms, 0.25)) {
        this.act.moveTo(Ms.x, Ms.y);
        this.label = "pop-gold-ball";
        return !0;
      }
    }
    return !1;
  }
  tdLateBurrowDive() {
    const e = this.me;
    if (this.heroId !== "thunderdragon") return !1;
    const late = (e.stats?.ap || 0) >= 155 || (e.level >= 10 && (e.stats?.ap || 0) >= 115);
    return (
      late &&
      e.mana >= Math.max(110, (e.stats?.maxMana || 520) * 0.16) &&
      this.hpR >= 0.25 &&
      (e5(e, "thunderdragon_burrow") || e5(e, "thunderdragon_diving") || this.v.skillReady("s1"))
    );
  }
  survive() {
    const t = this.time;
    if (
      ((this.forceFightId = -1),
      t >= this.fightUntil && (this.diving = !1),
      this.nearFoeFountain(this.me.pos, 1.2))
    )
      return (this.travel(this.home.x, this.home.y, 8, !0), (this.label = "leave-fountain"), !0);
    const tdBurrowRampage =
        this.tdLateBurrowDive() && (e5(this.me, "thunderdragon_burrow") || e5(this.me, "thunderdragon_diving")),
      e = this.foeStruct,
      s =
        !tdBurrowRampage &&
        e !== null &&
        this.inFoeRange &&
        !this.diving &&
        (this.towerOnMe || this.tankers === 0 || this.tankHp < 450),
      i = this.nearFoe !== null && this.nearFoeD < 12,
      selfSt = getUnitAiState(this.me, null, this),
      braveTag = selfSt.selfFleeHp !== null,
      isFfa = isJungleFfa(this.v.state),
      nmUlt = this.heroId === "niumo" && e5(this.me, "niumo_ult"),
      cowUlt = this.heroId === "cow" && (e5(this.me, "cow_giant") || e5(this.me, "cow_stomp_ready")),
      baseFleeHp = braveTag ? selfSt.selfFleeHp : nmUlt ? 0.08 : cowUlt ? 0.09 : tdBurrowRampage ? 0.19 : this.style.fleeHp,
      a = isFfa ? Math.min(baseFleeHp, 0.15) : baseFleeHp,
      baseFleeAdv =
        selfSt.selfFleeAdv !== null
          ? selfSt.selfFleeAdv
          : nmUlt
            ? 0.5
            : cowUlt
              ? 0.48
              : tdBurrowRampage
                ? 0.38
                : se.advFlee,
      fleeAdv = isFfa ? Math.min(baseFleeAdv, 0.52) : baseFleeAdv,
      // 抢野大乱斗 1v1 血量健康时绝不因为“略劣势”在 12m 外反复来回晃，敢直接上去干！
      ffaBrave = isFfa && this.hpR >= 0.22 && this.foes.length <= 1,
      // 对线单挑纸札人时血量健康绝不怂得掉头就跑，正常对点/破 Q 盾/趁无被动往死里打
      soloPaperboy =
        this.foes.length === 1 &&
        this.foes[0].heroId === "paperboy" &&
        !e5(this.foes[0], "paperboy_ghost_return") &&
        this.hpR >= 0.26 &&
        !this.towerOnMe &&
        !this.inFoeRange;
    let o = t < this.fleeUntil && !soloPaperboy;
    if (
      (o
        ? i &&
          (this.adv < fleeAdv * 1.15 || this.hpR < a) &&
          (this.fleeUntil = Math.max(this.fleeUntil, t + 0.5))
        : (((this.hpR < a && (i || this.inFoeRange || this.dmgRate > 0)) ||
            (!soloPaperboy && i && this.adv < fleeAdv) ||
            (!soloPaperboy && !ffaBrave && !braveTag && !tdBurrowRampage && !this.diving && this.heroesOnMe > 0 && this.nearFoeD < 9 && this.adv < se.advPressed) ||
            (!soloPaperboy && !ffaBrave && !braveTag && !tdBurrowRampage && !this.diving && i && this.danger >= 1 && this.adv < 1.1 && this.prof.awareness > 0)) &&
            (o = !0),
          o && (this.fleeUntil = t + (isFfa ? 0.85 : se.fleeHold))),
      o)
    ) {
      const r = this.nearFoe;
      return r &&
        this.nearFoeD <= this.engageDist(r) &&
        (this.killable(r) || (isFfa && r.hp < this.me.hp * 1.05 && this.hpR >= 0.18)) &&
        this.adv >= 0.52 &&
        !this.v.enemyStructureCovering(r.pos, 0)
        ? ((this.forceFightId = r.id), !1)
        : (this.flee(), !0);
    }
    return s && e ? (this.leaveTower(e), !0) : !1;
  }
  leaveTower(t) {
    const e = this.me;
    let s = e.pos.x - t.pos.x,
      i = e.pos.y - t.pos.y;
    const a = Math.hypot(s, i) || 1,
      o = ye(this.home, e.pos) || 1;
    ((s = s / a + ((this.home.x - e.pos.x) / o) * 0.9), (i = i / a + ((this.home.y - e.pos.y) / o) * 0.9));
    const r = Math.hypot(s, i) || 1,
      l = t.stats.attackRange + 3 - this.foeStructD,
      c = this.v.nearestWalkable({
        x: e.pos.x + (s / r) * Math.max(3, l),
        y: e.pos.y + (i / r) * Math.max(3, l),
      });
    (this.act.moveTo(c.x, c.y, !0), (this.label = "leave-tower"));
  }
  safeSpot() {
    if (this.time - this.safeAt < 1) return this.safe;
    this.safeAt = this.time;
    const t = this.me;
    let e = 1 / 0;
    const s = (i, a, o) => {
      let r = Math.hypot(i - t.pos.x, a - t.pos.y) + o;
      const l = i - t.pos.x,
        c = a - t.pos.y,
        f = Math.hypot(l, c) || 1;
      for (const d of this.foes) {
        const h = d.pos.x - t.pos.x,
          u = d.pos.y - t.pos.y,
          m = (h * l + u * c) / f;
        m <= 0 || m >= f || (Math.abs(h * c - u * l) / f < 5 && (r += 30));
      }
      r < e && ((e = r), (this.safe.x = i), (this.safe.y = a));
    };
    s(this.home.x, this.home.y, 6);
    for (const i of this.v.alliedStructures()) {
      if (i.kind !== "tower") continue;
      const a = ye(i.pos, this.home);
      if (a > ye(t.pos, this.home) + 2) continue;
      const o = 3 / Math.max(1, a);
      s(i.pos.x + (this.home.x - i.pos.x) * o, i.pos.y + (this.home.y - i.pos.y) * o, 0);
    }
    return this.safe;
  }
  flee() {
    const t = this.v,
      e = this.me;
    ((this.label = "flee"), (this.gankId = -1), (this.chaseTargetId = -1), (this.shakenUntil = this.time + se.shakenTime));
    const s = this.safeSpot();
    let i = s.x - e.pos.x,
      a = s.y - e.pos.y;
    Math.hypot(i, a) < 4 &&
      ((i = this.home.x - e.pos.x),
      (a = this.home.y - e.pos.y),
      (this.safe.x = this.home.x),
      (this.safe.y = this.home.y));
    const r = Math.hypot(i, a) || 1;
    ((i /= r), (a /= r));
    // 葱仔仔逃跑时若正在喷大招罚站，立刻按二段主动中断然后撒腿跑
    if (this.heroId === "scallion" && e5(e, "scallion_beam") && !t.busy() && t.skillReady("ult")) {
      this.act.castSelf("ult");
      return;
    }
    const l = this.nearFoe !== null && this.nearFoeD < 8.5,
      c = this.prof.escapeSense;
    if (
      l &&
      !t.busy() &&
      (this.hpR < 0.5 * c ||
        this.adv < 0.5 ||
        (this.heroesOnMe > 0 && this.nearFoeD < 4.5 && this.hpR < 0.75)) &&
      a6(this, i, a)
    )
      return;
    const f = this.hpR < 0.2 * c,
      d = this.hpR < 0.65 * c && this.adv < 0.5 && this.nearFoeD < 4.5;
    if ((f || d) && this.nearFoe && this.nearFoeD < 6.5 && t.skillReady("flash") && !t.busy())
      for (const h of [0, 0.6, -0.6]) {
        const u = Math.atan2(a, i) + h;
        if (
          ((Ms.x = e.pos.x + Math.cos(u) * 5),
          (Ms.y = e.pos.y + Math.sin(u) * 5),
          !(!t.walkable(Ms) || t.enemyStructureCovering(Ms, 0)))
        ) {
          (this.act.castDir("flash", Math.cos(u), Math.sin(u)), this.act.forget());
          return;
        }
      }
    this.travel(this.safe.x, this.safe.y, 3, !0);
  }
  sustain() {
    const t = this.v,
      e = this.me,
      s = getTeamBase(t.map, this.team);
    if (!s) return !1;
    // 抢野大乱斗：击杀野怪回复 10% 生命且野怪永不刷新，除极低血且附近无残血野可吸外绝不浪费时间回城
    if (isJungleFfa(t.state)) {
      if (this.hpR >= 0.24) return !1;
      const mons = t.monsters();
      for (let mi = 0; mi < mons.length; mi++) {
        const m = mons[mi];
        if (m.alive && m.hp < m.stats.maxHp * 0.5 && ye(e.pos, m.pos) < 12) return !1;
      }
    }
    const i = ye(e.pos, this.home),
      a = i <= s.fountainRadius - 0.5;
    if (this.baseStay)
      if (this.hpR >= se.baseHpReady && this.manaR >= se.baseManaReady) this.baseStay = !1;
      else {
        if (((this.label = "base"), a)) this.act.halt();
        else if (i < 26) this.act.moveTo(this.home.x, this.home.y);
        else if (!this.recallNow()) {
          const f = this.safeSpot();
          this.travel(f.x, f.y, 3);
        }
        return !0;
      }
    const o = !this.nearFoe || this.nearFoeD > 10,
      r = e5(e, "restore");
    let l =
      this.hpR < this.style.recallHp ||
      (this.manaR < 0.12 && this.hpR < 0.75) ||
      (this.hpR < 0.55 && this.manaR < 0.2);
    if (
      (l && this.hpR >= 0.2 && r && (l = !1),
      !l || (this.time < this.fightUntil && this.adv >= 1.3 && this.hpR >= this.style.fleeHp))
    )
      return !1;
    if (((this.label = "go-home"), (this.gankId = -1), a)) return ((this.baseStay = !0), this.act.halt(), !0);
    if (i < 26) return ((this.baseStay = !0), this.act.moveTo(this.home.x, this.home.y), !0);
    if (this.recallNow()) return ((this.baseStay = !0), !0);
    const c = this.safeSpot();
    return (this.travel(c.x, c.y, 3), !0);
  }
  recallNow() {
    const t = this.v;
    return e5(this.me, "recall")
      ? !0
      : !(
            (!this.nearFoe || this.nearFoeD > 14) &&
            !this.inFoeRange &&
            this.dmgRate <= 0 &&
            this.minionsOnMe === 0 &&
            this.foeMinionsWithin(7) === 0
          ) ||
          !t.skillReady("recall") ||
          t.busy()
        ? !1
        : (this.act.castSelf("recall"), this.act.forget(), !0);
  }
  foeMinionsWithin(t) {
    let e = 0;
    for (const s of this.foeMinions) ye(s.pos, this.me.pos) <= t && e++;
    return e;
  }
  engageDist(t) {
    const e = this.me;
    if (this.heroId === "cow") {
      const ultReady = this.v.skillReady("ult"),
        ms = ultReady ? (e.stats.moveSpeed || 5.5) * (e5(e, "cow_exhaust") ? 2.1 : 1.28) : e.stats.moveSpeed || 5.5,
        kickR = Math.max(4.0, Math.min(13.0, 5.5 + (ms - 4.5) * 0.95));
      return e.stats.attackRange + t.radius + 2.5 + (this.v.skillReady("s2") || ultReady ? kickR : 0);
    }
    const _ai = getHeroAi(this.heroId);
    let baseD;
    if (this.ranged) baseD = e.stats.attackRange + t.radius + 2.5;
    else {
      const s = f6[this.heroId],
        i = s && this.v.skillReady(s.slot) ? s.reach : 0;
      baseD = e.stats.attackRange + t.radius + 3.5 + i;
    }
    return _ai?.engageDist ? _ai.engageDist(this, t, baseD) : baseD;
  }
  diveOk(t, e, s) {
    if (this.tdLateBurrowDive() && e.kind !== "core") return !0;
    if (e.kind === "core") return !1;
    if (isLethalBlocked(t, this.me, this)) return !1;
    const i = this.me,
      a = t6(i, t) + 2 * S1(i, t),
      o = t.hp + t.shield,
      r = (e.stats.ad * 1.5 * 600) / (600 + i.stats.armor),
      tHpR = t.hp / Math.max(1, t.stats.maxHp),
      hpGap = this.hpR - tHpR,
      midLate = this.time >= 260 || i.level >= 7;
    // 中后期血量差距大时坚决越塔强杀
    if (midLate && (this.prof.dive || hpGap >= 0.5)) {
      if (hpGap >= 0.4 && this.hpR >= 0.5 && i.hp - r * 2.1 > i.stats.maxHp * 0.2 && s >= 0.92 && (a >= o * 0.85 || tHpR <= 0.38))
        return !0;
      if ((this.tankers >= 1 || this.friendsNear >= 1) && hpGap >= 0.3 && this.hpR >= 0.45 && i.hp - r * 1.9 > i.stats.maxHp * 0.18 && s >= 1.12)
        return !0;
      if (tHpR <= 0.28 && this.hpR >= 0.48 && i.hp - r * 2.0 > i.stats.maxHp * 0.18 && s >= 0.85) return !0;
    }
    if (!this.prof.dive) return !1;
    return a >= o * 1.12 && i.hp - r * 3 > i.stats.maxHp * 0.28 && s >= 0.9
      ? !0
      : this.tankers >= 2 && s >= 1.7 && this.hpR > 0.48;
  }
  standPoint(t, e) {
    const s = this.me,
      pt = t.heroId === "thunderdragon" && t.tdSegs ? tdSegDist(s.pos, t) : null,
      aimHead = !!(pt && pt.headExposed && pt.headDist <= s.stats.attackRange + 3.8),
      tx = aimHead ? pt.headX : pt ? pt.x : t.pos.x,
      ty = aimHead ? pt.headY : pt ? pt.y : t.pos.y,
      tr = aimHead ? pt.headR : pt ? pt.r : t.radius,
      i = s.stats.attackRange + tr,
      a = s.pos.x - tx,
      o = s.pos.y - ty,
      r = Math.hypot(a, o);
    return (
      r <= i || r < 0.001
        ? ((e.x = s.pos.x), (e.y = s.pos.y))
        : ((e.x = tx + (a / r) * i), (e.y = ty + (o / r) * i)),
      e
    );
  }
  pickTarget() {
    const t = this.me,
      e = this.v,
      s = t.stats.attackRange,
      _ai = getHeroAi(this.heroId);
    let i = null,
      a = -1 / 0;
    for (const o of this.foes) {
      const seg = tdSegDist(t.pos, o),
        r = seg.dist,
        l = o.hp / o.stats.maxHp;
      let c = 2 - r / 6 + (1 - l) * 2.2;
      const f = Se[o.heroId].role,
        xsCaught =
          e5(o, "xuesong_lifted") || (o.id === this.brain.xsTargetId && this.time < this.brain.xsTargetUntil);
      if (
        ((f === "mage" || f === "marksman") && (c += this.style.diveBackline),
        this.heroId === "xuesong" && t.skills.ult.level > 0 && t.skills.ult.cd <= 0.5 && (c += f === "tank" ? -3.5 : 3.2),
        xsCaught && (c += 6.5),
        // 蜂群整体集火指令：全队统一锁定同一集火目标，不再各打各的
        o.id === this.brain.focusId && (c += 2.8),
        // 对人类玩家超高仇恨：一露头就狠毒集火
        e.isHuman(o) && (c += l < 0.65 || r < 10.5 ? 3.2 : 2.1),
        // 一级/野区逮捕令目标最高仇恨
        this.brain.arrest && this.time < this.brain.arrest.until && o.id === this.brain.arrest.targetId && (c += 4.5),
        o.id === this.fightTargetId && this.time < this.fightUntil + 1 && (c += 0.8),
        o.id === this.forceFightId && (c += 10),
        o.targetId === t.id && (c += 0.4),
        this.ranged && r <= s + seg.r + 0.5 && (c += 1),
        // 对电光独龙头部(+40% 易伤)仇恨极高；龙头外露时优先集火龙头；完全潜地引雷时不再强行锁定
        o.heroId === "thunderdragon" && seg.headExposed && (c += seg.headDist <= s + 3.6 ? 3.8 : 2.5),
        o.heroId === "thunderdragon" && seg.idx < 0 && e5(o, "thunderdragon_burrow") && (c -= 8),
        o.heroId === "thunderdragon" && seg.idx > 0 && r - seg.r <= s + 1.6 && seg.headDist > o.stats.attackRange + 1.1 && (c += 1.8),
        this.style.support)
      )
        for (const d of this.friends) {
          const h = Se[d.heroId].role;
          (h === "mage" || h === "marksman") && ye(d.pos, o.pos) < 4.5 && (c += 1.2);
        }
      if (_ai?.targetScore) c += _ai.targetScore(this, o, seg) || 0;
      (e.enemyStructureCovering(o.heroId === "thunderdragon" && o.tdSegs ? { x: seg.x, y: seg.y } : o.pos, -0.5) && (c -= 1.5),
        this.killable(o) && (c += 2));
      // 通用战术语义仇恨修正（纸札人带替身复活最低仇恨、无敌/金身/复活甲/反伤及未来一切新机制自动生效）
      const st = getUnitAiState(o, t, this);
      c += st.targetPriority;
      if (st.reviveReady || st.invuln) c -= (1 - l) * 1.6;
      const myAi = getHeroAi(this.heroId);
      if (myAi?.targetScore) c = myAi.targetScore(this, o, c, st);
      c > a && ((a = c), (i = o));
    }
    return i;
  }
  finish() {
    if (!(this.foes.length === 0 || this.v.busy())) {
      for (const t of this.foes) if (!(t.hp > t.stats.maxHp * 0.3) && sV(this, t)) return;
    }
  }
  combat() {
    if (this.foes.length === 0) return !1;
    const t = this.pickTarget();
    if (!t) return !1;
    const e = this.me,
      s = this.v,
      i = this.time,
      tSeg = tdSegDist(e.pos, t);
    if (t.heroId === "thunderdragon" && tSeg.idx < 0 && e5(t, "thunderdragon_burrow")) return !1;
    const a = tSeg.dist,
      o = this.standPoint(t, bV),
      r = this.advantageAt(o.x, o.y);
    this.fightAdv = r;
    let l = (se.advAllIn * this.style.engage) / this.prof.aggression;
    const selfSt = getUnitAiState(e, null, this);
    if (selfSt.selfAggroMult !== 1) l *= selfSt.selfAggroMult;
    this.heroId === "paperboy" && !e5(e, "paperboy_effigy_ready") && (l *= 0.86);
    this.heroId === "niumo" && (l *= e5(e, "niumo_ult") ? 0.62 : 0.8);
    // 大脚牛：有大或变大期间非常凶，哪怕满血甚至刚深蹲力竭也敢直接进场开大开团
    if (this.heroId === "cow" && (s.skillReady("ult") || e5(e, "cow_giant") || e5(e, "cow_stomp_ready")) && this.hpR >= 0.42) {
      l *= this.foes.length >= 2 && this.friendsNear >= 1 ? 0.56 : 0.68;
    }
    // 小肥石：中后期人多聚集时有大招主动跳团开团
    if (this.heroId === "stone" && s.skillReady("ult") && this.hpR >= 0.46 && this.foes.length >= 2 && (this.friendsNear >= 1 || this.adv >= 0.92)) {
      let clustered = 0;
      for (const f of this.foes) ye(f.pos, t.pos) <= 4.0 && clustered++;
      if (clustered >= 2) l *= 0.64;
    }
    // 雪松：有大招时极其阴险恶毒，主动蹲草/卡墙/贴塔边勾引，只要能抓到人就果断扑上去颠勺
    const xsUltReady = this.heroId === "xuesong" && s.skillReady("ult") && this.hpR >= 0.38;
    if (xsUltReady && (xuesongPickUltTarget(this, !0) || this.friendsNear >= 1 || (this.myStruct && ye(e.pos, this.myStruct.pos) <= 22))) {
      l *= 0.52;
    }
    // 黄色史莱姆：撞墙窗口或有大招时敢贴脸硬吃控制反吸开团
    if (this.heroId === "slime" && (e5(e, "slime_wall_bounce") || s.skillReady("ult"))) {
      l *= 0.72;
    }
    // 娃娃组装员：无位移脆皮法师，没铺够木娃娃不敢硬打；前期绝不顶兵线对点；后期正面团偏谨慎
    if (this.heroId === "doll") {
      let dollCnt = 0,
        hasMega = !1;
      for (const u of s.allies()) {
        if (u.kind === "minion" && u.summon && u.summon.ownerId === e.id) {
          dollCnt++;
          if (u.summon.mega) hasMega = !0;
        }
      }
      if (dollCnt < 2 && !hasMega) l *= 1.32;
      else if (dollCnt >= 3 || hasMega) l *= 0.9;
      if (i < 240 && (this.minionsOnMe > 0 || this.foeMinionsWithin(5.4) >= 2)) l *= 1.42;
      if (i >= 360 && this.foes.length >= 3) l *= 1.24;
    }
    // 暴走骷髅：开着 5 秒无敌（已由通用标签乘 0.55）敢硬拼；有头分身保命更敢切入；只剩一颗头滚地时优先拉扯保命
    if (this.heroId === "skeleton" && !e5(e, "skeleton_invuln")) {
      if (e.skel && e.skel.state === 4) l *= 1.48;
      else {
        let hasHead = !1;
        for (const u of s.allies()) {
          if (u.kind === "minion" && u.summon && u.summon.ownerId === e.id && u.summon.skelPart === "head") {
            hasHead = !0;
            break;
          }
        }
        if (hasHead) l *= 0.84;
      }
    }
    const _ai = getHeroAi(this.heroId);
    if (_ai?.combatAggro) l = _ai.combatAggro(this, t, l);
    // 队友配合雪松大招抓回来的目标：果断集火跟上输出
    const xsCaught = e5(t, "xuesong_lifted") || (t.id === this.brain.xsTargetId && i < this.brain.xsTargetUntil);
    xsCaught && (l *= 0.6);
    // 蜂群整体集火 + 对人类玩家下手狠毒 + 抢野大乱斗直接敢拼
    const isHumanTarget = s.isHuman(t),
      isFfaMode = isJungleFfa(s.state);
    if (isFfaMode) l *= 0.72;
    if (t.id === this.brain.focusId) l *= Math.min(se.followUp, 0.78);
    else if (!this.style.initiator && this.friendsNear >= 2 && this.brain.focusId < 0) l *= se.waitForEngage;
    if (isHumanTarget) l *= this.friendsNear >= 1 ? 0.78 : 0.86;
    if (this.brain.arrest && i < this.brain.arrest.until && t.id === this.brain.arrest.targetId) l *= 0.72;
    // 针对纸札人：开 Q 立刻破盾、无被动往死里打、有被动也正常对线换血绝不逃跑
    const pbSuona = t.heroId === "paperboy" && e5(t, "paperboy_suona"),
      pbNoPassive = t.heroId === "paperboy" && !e5(t, "paperboy_effigy_ready") && !e5(t, "paperboy_ghost_return"),
      pbInLane = t.heroId === "paperboy" && !e5(t, "paperboy_ghost_return");
    if (pbSuona) l *= 0.52;
    else if (pbNoPassive) l *= 0.5;
    else if (pbInLane) l *= 0.82;
    const c = i < this.shakenUntil;
    c && (l *= se.shakenFactor);
    const f = i < this.fightUntil && this.fightTargetId === t.id,
      d =
        this.heroId === "paperboy"
          ? a <= 8.3
          : this.heroId === "niumo"
            ? a <= 6.5
            : a <= e.stats.attackRange + tSeg.r + 1,
      tdFreeTail =
        t.heroId === "thunderdragon" &&
        tSeg.idx > 0 &&
        a <= e.stats.attackRange + tSeg.r + 1.4 &&
        tSeg.headDist > t.stats.attackRange + 1.05 &&
        this.hpR >= 0.28,
      h = this.heroesOnMe > 0 || (e.inCombat && i - e.lastHitTime < 1.2),
      u =
        xsCaught
          ? Math.max(13.5, this.engageDist(t))
          : xsUltReady
            ? Math.max(11.5, this.engageDist(t))
            : this.heroId === "paperboy"
              ? Math.max(8.4, this.engageDist(t))
            : this.heroId === "niumo"
              ? Math.max(6.8, this.engageDist(t))
              : this.engageDist(t),
      m = this.killable(t),
      x = this.killWindow(t);
    let p = !1,
      g = !1;
    if (t.id === this.forceFightId) p = !0;
    else if (pbSuona && a <= Math.max(u, e.stats.attackRange + tSeg.r + 3.4) && this.hpR >= 0.24 && !s.enemyStructureCovering(o, 0.3))
      p = !0;
    else if (pbNoPassive && a <= Math.max(u, e.stats.attackRange + tSeg.r + 4.2) && this.hpR >= 0.22 && r >= 0.72)
      p = !0;
    else if (r >= l && x) p = !0;
    else if (f && !this.trading && r >= Math.max(1, l * 0.85) && x) p = !0;
    else if (m && r >= 0.75 && a <= u && x) p = !0;
    else if (tdFreeTail) ((p = !0), (g = !0));
    else if (pbInLane && d && this.hpR >= 0.28) ((p = !0), (g = !0));
    else if (d && r >= se.advPress * (c ? se.shakenFactor : 1) && !this.respect) ((p = !0), (g = !0));
    else if (h && d) {
      const v = i - this.tradeEnd < 3 ? this.tradeStart : i;
      r >= se.advFightBack + (i - v) * se.tradeFatigue &&
        ((p = !0), (g = !0), (this.tradeStart = v), (this.tradeEnd = i));
    }
    const tHpR = t.hp / Math.max(1, t.stats.maxHp),
      hpGap = this.hpR - tHpR,
      midLateGapDive = (i >= 260 || e.level >= 7) && hpGap >= 0.4 && this.hpR >= 0.5 && r >= 0.95;
    // 重视对线补刀发育：若身边压着大波敌方兵线(>=4只)且敌方并不残血/不可击杀、不在普攻射程内且未先打自己，先稳吃兵线不盲目脱线追击！
    if (
      !isFfaMode &&
      !this.style.support &&
      this.foeMinions.length >= 4 &&
      !m &&
      !h &&
      !isHumanTarget &&
      tHpR > 0.52 &&
      a > e.stats.attackRange + tSeg.r + 1.4 &&
      r < l * 1.28
    ) {
      return !1;
    }
    if (
      ((this.trading = g),
      !p ||
        (a > u &&
          !(r >= l * 1.2 && a <= 14 && (tHpR < 0.5 || this.friendsNear >= 1)) &&
          !(midLateGapDive && a <= 13.0)) ||
        this.nearFoeFountain(o, 1.5))
    )
      return !1;
    const y = s.enemyStructureCovering(o, 0.3);
    if (y) {
      if (this.diveOk(t, y, r)) this.diving = !0;
      else if (!(this.ranged && !s.enemyStructureCovering(e.pos, 0.3) && d)) return !1;
    }
    if (this._bushRat && i - (this._bushRat.at || 0) < 1.8) {
      this._bushRat = null;
    }
    return (
      (this.fightUntil = i + se.fightHold),
      (this.fightTargetId = t.id),
      (this.chaseTargetId = t.id),
      (this.chaseUntil = i + (m || tHpR <= 0.45 ? 4.5 : 3.2)),
      (this.chaseHpR = tHpR),
      (this.chaseKillable = m || tHpR <= 0.45),
      (this.prof.focus > 0 || isHumanTarget) && !g && this.brain.callFocus(t.id, i),
      this.fight(t, a, !g),
      !0
    );
  }
  tryFlashEggMissingChase() {
    if (this.chaseTargetId < 0 || this.time >= this.chaseUntil) return !1;
    const eggSlot = findItemSlot(this.me, "flash_egg");
    if (eggSlot < 0 || this.time - this.lastFlashEggAt < 2.2) return !1;
    for (const f of this.foes) if (f.id === this.chaseTargetId) return !1;
    const sb = this.v.scoreboard();
    let alive = !1;
    for (let i = 0; i < sb.length; i++) {
      if (sb[i].id === this.chaseTargetId) {
        alive = sb[i].alive;
        break;
      }
    }
    if (!alive) {
      this.chaseTargetId = -1;
      return !1;
    }
    const ls = this.v.lastSeen(this.chaseTargetId);
    if (!ls || this.time - ls.time > 3.2) return !1;
    const bushIdx = this.v.bushAt(ls),
      nearBush = bushIdx >= 0 ? null : findBushNear(this.v.map, ls, 4.8);
    if (bushIdx < 0 && !nearBush && this.v.perceivesPoint(ls.x, ls.y, 1.2)) return !1;
    const aim = bushIdx >= 0 ? ls : nearBush ? { x: nearBush.x, y: nearBush.y } : ls;
    if (ye(this.me.pos, aim) <= 13.5) {
      this.act.useItem(eggSlot, aim);
      this.lastFlashEggAt = this.time;
      return !0;
    }
    return !1;
  }
  chaseBush() {
    const now = this.time;
    if (this.chaseTargetId < 0 || now >= this.chaseUntil) return !1;
    if (this.hpR < Math.max(0.28, this.style.fleeHp + 0.08)) {
      this.chaseTargetId = -1;
      return !1;
    }
    for (const f of this.foes) if (f.id === this.chaseTargetId) return !1;
    const sb = this.v.scoreboard();
    let alive = !1;
    for (let i = 0; i < sb.length; i++) {
      if (sb[i].id === this.chaseTargetId) {
        alive = sb[i].alive;
        break;
      }
    }
    if (!alive) {
      this.chaseTargetId = -1;
      return !1;
    }
    const ls = this.v.lastSeen(this.chaseTargetId);
    if (!ls || now - ls.time > 3.6) {
      this.chaseTargetId = -1;
      return !1;
    }
    const bushIdx = this.v.bushAt(ls),
      nearBush = bushIdx >= 0 ? null : findBushNear(this.v.map, ls, 5.0),
      aim = bushIdx >= 0 ? { x: ls.x, y: ls.y } : nearBush ? { x: nearBush.x, y: nearBush.y } : { x: ls.x, y: ls.y },
      d = ye(this.me.pos, aim);
    if (d > 16.5 || this.nearFoeFountain(aim, 1.5)) {
      this.chaseTargetId = -1;
      return !1;
    }
    // 追击途中目标钻草失视野：有闪光蛋立刻丢过去照亮并致盲，然后冲进去赶尽杀绝！
    if (bushIdx >= 0 || nearBush || !this.v.perceivesPoint(aim.x, aim.y, 1.5)) {
      const eggSlot = findItemSlot(this.me, "flash_egg");
      if (eggSlot >= 0 && now - this.lastFlashEggAt >= 2.2 && d <= 13.5) {
        this.act.useItem(eggSlot, aim);
        this.lastFlashEggAt = now;
      }
    }
    // 已经追到草丛点位仍没见到人（已被绕走），结束追击避免原地傻等
    if (d <= 1.65) {
      this.chaseTargetId = -1;
      return !1;
    }
    // 若非残血可杀且草丛很远且自己劣势/周围有埋伏风险，不盲目脸探
    if (!this.chaseKillable && this.chaseHpR > 0.55 && (this.danger >= 2 || this.hpR < 0.52)) {
      this.chaseTargetId = -1;
      return !1;
    }
    const cover = this.v.enemyStructureCovering(aim, 0.3);
    if (cover) {
      const midLate = now >= 260 || this.me.level >= 7;
      if (cover.kind === "core" || !(this.diving || (midLate && this.hpR - this.chaseHpR >= 0.42 && this.hpR >= 0.55))) {
        this.chaseTargetId = -1;
        return !1;
      }
      this.diving = !0;
    }
    this.act.moveTo(aim.x, aim.y);
    this.label = "chase:bush";
    return !0;
  }
  fight(t, e, s) {
    const i = this.v,
      a = this.me;
    if (this.heroId === "niumo" && e5(a, "niumo_march")) {
      this.label = "fight";
      return;
    }
    const tSt = getUnitAiState(t, a, this);
    ((this.label = s ? "fight" : "trade"), tSt.invuln || i.busy() || (s ? nV(this, t) : Uk(this, t)));
    const o = a.stats.attackRange + t.radius;
    if (
      s &&
      !tSt.ignoreLethal &&
      !tSt.invuln &&
      !tSt.reviveReady &&
      e > o + 0.8 &&
      e < o + 5 &&
      t.hp <= S1(a, t) * 1.6 &&
      i.skillReady("flash") &&
      !i.busy() &&
      this.inMood(kV, this.prof.flashKill)
    ) {
      const r = (t.pos.x - a.pos.x) / e,
        l = (t.pos.y - a.pos.y) / e;
      ((Ms.x = a.pos.x + r * 5),
        (Ms.y = a.pos.y + l * 5),
        i.walkable(Ms) &&
          (this.diving || !i.enemyStructureCovering(Ms, 0)) &&
          (this.act.castDir("flash", r, l), this.act.forget()));
    }
    this.ranged ? this.kite(t) : this.act.attack(t.id);
  }
  meleeThreat() {
    let t = null,
      e = 1 / 0;
    for (const s of this.foes) {
      if (s.stats.attackRange >= 4) continue;
      const i = ye(this.me.pos, s.pos);
      i < s.stats.attackRange + 2.4 && i < e && ((e = i), (t = s));
    }
    return t;
  }
  kite(t) {
    const e = this.v,
      s = this.me,
      i = this.act;
    if (e.attackWindup()) {
      i.attack(t.id);
      return;
    }
    const a = e.attackCooldown();
    if (this.heroId === "paperboy") {
      const dist = ye(s.pos, t.pos),
        suonaOn = e5(s, "paperboy_suona"),
        meleeFoe = this.meleeThreat() || (t.stats.attackRange < 4 && dist < 5.6 ? t : null);
      // 面对近战：始终保持 5.0~7.4m 距离，边退边用唢呐与普攻风筝骚扰
      if (meleeFoe) {
        const md = ye(s.pos, meleeFoe.pos);
        if (md < 5.0 && (a > this.interval * 0.45 || suonaOn || md < 3.6)) {
          let r = s.pos.x - meleeFoe.pos.x,
            l = s.pos.y - meleeFoe.pos.y;
          const c = Math.hypot(r, l) || 1,
            f = ye(this.home, s.pos) || 1;
          ((r = r / c + ((this.home.x - s.pos.x) / f) * 0.45), (l = l / c + ((this.home.y - s.pos.y) / f) * 0.45));
          const d = Math.hypot(r, l) || 1;
          ((Ms.x = s.pos.x + (r / d) * 2.2), (Ms.y = s.pos.y + (l / d) * 2.2));
          if (e.walkable(Ms) && !e.enemyStructureCovering(Ms, 0)) {
            i.moveDir(r / d, l / d);
            return;
          }
        }
        if (a <= this.interval * 0.7 || dist > 7.4) {
          i.attack(t.id);
          return;
        }
      } else if (t.stats.attackRange >= 4) {
        // 面对远程：卡在 6.2~8.1m 唢呐与射程外边缘拉扯，绝不硬站撸
        const dx = s.pos.x - t.pos.x,
          dy = s.pos.y - t.pos.y,
          c = Math.hypot(dx, dy) || 1;
        if (dist < 6.0 && (a > this.interval * 0.45 || suonaOn)) {
          const f = ye(this.home, s.pos) || 1,
            rx = dx / c + ((this.home.x - s.pos.x) / f) * 0.35,
            ry = dy / c + ((this.home.y - s.pos.y) / f) * 0.35,
            d = Math.hypot(rx, ry) || 1;
          ((Ms.x = s.pos.x + (rx / d) * 2.0), (Ms.y = s.pos.y + (ry / d) * 2.0));
          if (e.walkable(Ms) && !e.enemyStructureCovering(Ms, 0)) {
            i.moveDir(rx / d, ry / d);
            return;
          }
        } else if (dist >= 6.0 && dist <= 8.1 && a > this.interval * 0.55) {
          const dir = Math.sin(this.time * 1.9 + s.id) >= 0 ? 1 : -1,
            sx = (-dy / c) * dir,
            sy = (dx / c) * dir;
          ((Ms.x = s.pos.x + sx * 1.8), (Ms.y = s.pos.y + sy * 1.8));
          if (e.walkable(Ms) && !e.enemyStructureCovering(Ms, 0)) {
            i.moveDir(sx, sy);
            return;
          }
        }
      }
      i.attack(t.id);
      return;
    }
    if (this.heroId === "doll") {
      const dist = ye(s.pos, t.pos),
        meleeFoe = this.meleeThreat() || (t.stats.attackRange < 4 && dist < 5.8 ? t : null),
        closeFoe = meleeFoe || (this.nearFoe && this.nearFoeD < 5.3 ? this.nearFoe : null);
      // 自身安全排第一位：任何敌人逼近 5.3m 内或前期兵线在打自己，立刻往后拉开把木娃娃挡在前面
      const earlyMinionDanger = this.time < 240 && (this.minionsOnMe > 0 || this.foeMinionsWithin(5.0) >= 2) && !this.killable(t);
      if (closeFoe || earlyMinionDanger) {
        const threatPos = closeFoe ? closeFoe.pos : t.pos;
        let rx = s.pos.x - threatPos.x,
          ry = s.pos.y - threatPos.y;
        const c = Math.hypot(rx, ry) || 1,
          f = ye(this.home, s.pos) || 1;
        rx = rx / c + ((this.home.x - s.pos.x) / f) * 0.65;
        ry = ry / c + ((this.home.y - s.pos.y) / f) * 0.65;
        const d = Math.hypot(rx, ry) || 1;
        ((Ms.x = s.pos.x + (rx / d) * 2.3), (Ms.y = s.pos.y + (ry / d) * 2.3));
        if (e.walkable(Ms) && !e.enemyStructureCovering(Ms, 0)) {
          i.moveDir(rx / d, ry / d);
          return;
        }
      }
      // 攻速冷却期保持在 5.8~6.6m 安全极限射程外拉扯，不向前硬站撸
      if (dist < 5.7 && a > this.interval * 0.45) {
        const dx = s.pos.x - t.pos.x,
          dy = s.pos.y - t.pos.y,
          c = Math.hypot(dx, dy) || 1,
          f = ye(this.home, s.pos) || 1,
          rx = dx / c + ((this.home.x - s.pos.x) / f) * 0.45,
          ry = dy / c + ((this.home.y - s.pos.y) / f) * 0.45,
          d = Math.hypot(rx, ry) || 1;
        ((Ms.x = s.pos.x + (rx / d) * 2.0), (Ms.y = s.pos.y + (ry / d) * 2.0));
        if (e.walkable(Ms) && !e.enemyStructureCovering(Ms, 0)) {
          i.moveDir(rx / d, ry / d);
          return;
        }
      }
      i.attack(t.id);
      return;
    }
    const _ai = getHeroAi(this.heroId);
    if (_ai?.kite && _ai.kite(this, t)) return;
    if (!this.prof.orbwalk) {
      i.attack(t.id);
      return;
    }
    const o = this.meleeThreat();
    if (!o) {
      // 通用前压走A（转转光标追点范式）：优势追击时在攻速冷却空档顺势贴近，拉满持续输出
      const td = ye(s.pos, t.pos),
        atkR = s.stats.attackRange + t.radius;
      if (
        a > this.interval * 0.65 &&
        this.fightAdv >= 1.12 &&
        !this.respect &&
        td > atkR - 1.15 &&
        td < atkR + 2.5 &&
        !isLethalBlocked(t, s, this)
      ) {
        const fx = (t.pos.x - s.pos.x) / Math.max(0.001, td),
          fy = (t.pos.y - s.pos.y) / Math.max(0.001, td);
        ((Ms.x = s.pos.x + fx * 1.8), (Ms.y = s.pos.y + fy * 1.8));
        if (e.walkable(Ms) && (this.diving || !e.enemyStructureCovering(Ms, 0.2))) {
          i.moveDir(fx, fy);
          return;
        }
      }
      i.attack(t.id);
      return;
    }
    if (a <= this.interval * 0.7) {
      i.attack(t.id);
      return;
    }
    let r = s.pos.x - o.pos.x,
      l = s.pos.y - o.pos.y;
    const c = Math.hypot(r, l) || 1,
      f = ye(this.home, s.pos) || 1;
    ((r = r / c + ((this.home.x - s.pos.x) / f) * 0.5), (l = l / c + ((this.home.y - s.pos.y) / f) * 0.5));
    const d = Math.hypot(r, l) || 1;
    if (
      ((Ms.x = s.pos.x + (r / d) * 2),
      (Ms.y = s.pos.y + (l / d) * 2),
      !e.walkable(Ms) || e.enemyStructureCovering(Ms, 0))
    ) {
      i.attack(t.id);
      return;
    }
    i.moveDir(r / d, l / d);
  }
  assist() {
    if (isJungleFfa(this.v.state)) return !1;
    // 规则 1：一级/前期敌方入侵自家野区 -> 中单与附近队友立刻包抄逮捕！
    const arr = this.brain.arrest;
    if (arr && this.time < arr.until && this.hpR >= 0.42) {
      const ad = ye(this.me.pos, arr),
        myTask = this.brain.taskOf(this.heroId),
        isMid = this.me.lane === "mid" || myTask?.lane === "mid";
      if (ad > 4.2 && ad <= (isMid ? 34 : 24) && !this.v.enemyStructureCovering(arr, 0.5)) {
        return (this.travel(arr.x, arr.y, 2.2, !0), (this.label = "assist:arrest"), !0);
      }
    }
    if (
      this.heroId !== "xuesong" &&
      this.hpR >= 0.35 &&
      this.brain.xsTargetId >= 0 &&
      this.time < this.brain.xsTargetUntil
    ) {
      const dp = this.brain.xsDrop,
        dd = ye(this.me.pos, dp);
      if (dd > 4.5 && dd <= 22 && !this.v.enemyStructureCovering(dp, 0.5)) {
        return (this.travel(dp.x, dp.y, 2.5), (this.label = "assist:xuesong"), !0);
      }
    }
    if (this.hpR < 0.46) return !1;
    const t = this.v,
      e = this.me,
      s = this.brain.taskOf(this.heroId),
      i = this.brain.phase === "lane" && s.kind === "lane",
      a = i ? 18 : 34;
    // 蜂群协同包抄人类玩家：对线期不为了远距离包抄丢掉大波兵线；中后期或贴近战场时果断集火支援
    if (this.brain.focusId >= 0) {
      const ft = this.foesAll.find((u) => u.id === this.brain.focusId);
      if (ft && t.isHuman(ft)) {
        const fd = ye(e.pos, ft.pos),
          lowHuman = ft.hp < ft.stats.maxHp * 0.45,
          maxAssistD = i ? (lowHuman ? 20 : 14.5) : 34;
        if (
          fd > 7.5 &&
          fd <= maxAssistD &&
          !(i && this.foeMinions.length >= 3 && !lowHuman) &&
          !t.enemyStructureCovering(ft.pos, 0.6) &&
          this.advantageAt(ft.pos.x, ft.pos.y) >= 0.9
        ) {
          return (this.travel(ft.pos.x, ft.pos.y, 2.2), (this.label = "assist:hive-focus"), !0);
        }
      }
    }
    let o = null,
      r = 1 / 0;
    for (const f of t.alliedHeroes()) {
      if (f === e || !f.inCombat) continue;
      const d = ye(e.pos, f.pos);
      if (d < 7) {
        f.id === this.assistId && ((this.assistId = -1), (this.assistBanUntil = this.time + 6));
        continue;
      }
      if (d > a || d >= r) continue;
      let h = !1;
      for (const u of this.foesAll) ye(u.pos, f.pos) < 11 && (h = !0);
      h && ((r = d), (o = f));
    }
    if (!o) return !1;
    const l = this.time;
    if (o.id === this.assistId && l < this.assistUntil) {
      if (this.advantageAt(o.pos.x, o.pos.y) < 0.8)
        return ((this.assistUntil = 0), (this.assistBanUntil = l + 3), !1);
    } else {
      if (l < this.assistBanUntil || (!i && !this.inMood(wV, this.prof.teamwork))) return !1;
      if (this.advantageAt(o.pos.x, o.pos.y) < 1.0 || t.enemyStructureCovering(o.pos, 1))
        return ((this.assistBanUntil = l + 3), !1);
      ((this.assistId = o.id), (this.assistUntil = l + 2.5));
    }
    return (this.travel(o.pos.x, o.pos.y, 2.5), (this.label = "assist"), !0);
  }
}

const EV = (n) => new TV(n);

let AV = EV;

function RV(n) {
  return AV(n);
}

const Qh = 0,
  Jh = 1,
  Fm = 2,
  ry = 0,
  N3 = 1,
  h6 = 2;

function G0(n, ...t) {
  for (const e of t) Object.defineProperty(n, e, { enumerable: !1 });
  return n;
}

const F3 = 8,
  Ok = 2,
  CV = 5,
  Bk = 0.35,
  LV = 0.7,
  Vi = 0.5,
  ha = 1 / Vi,
  ss = 78,
  IV = 0.06,
  PV = 1.12,
  u6 = 0.3,
  Hk = 6,
  p6 = Hk,
  DV = 4e4,
  n5 = Math.SQRT2,
  m6 = new Map();

function zV(n, t) {
  const e = `${n.bound}|${mapHasShopBay(n) ? 1 : 0}|${JSON.stringify(n.walls)}`,
    s = m6.get(e);
  if (s) return s;
  const i = new Float32Array(t * t),
    a = n.walls,
    o = a.map((l) => {
      let c = 1 / 0,
        f = 1 / 0,
        d = -1 / 0,
        h = -1 / 0;
      for (const u of l)
        (u.x < c && (c = u.x), u.x > d && (d = u.x), u.y < f && (f = u.y), u.y > h && (h = u.y));
      return { minX: c, minY: f, maxX: d, maxY: h };
    }),
    r = { x: 0, y: 0 };
  for (let l = 0; l < t; l++) {
    const c = -ss + l * Vi;
    for (let f = 0; f < t; f++) {
      const d = -ss + f * Vi;
      let h = Math.min(mapOuterBoundDist(n, d, c), Hk);
      ((r.x = d), (r.y = c));
      for (let u = 0; u < a.length; u++) {
        const m = o[u],
          x = Math.max(m.minX - d, 0, d - m.maxX),
          p = Math.max(m.minY - c, 0, c - m.maxY);
        if ((x > 0 || p > 0) && Math.hypot(x, p) >= h) continue;
        const g = p8(r, a[u]),
          y = yo(r, a[u]) ? -g : g;
        y < h && (h = y);
      }
      i[l * t + f] = h;
    }
  }
  return (m6.set(e, i), i);
}

class NV {
  n;
  clear;
  clearNoPoop;
  base;
  obstacles = [];
  gScore;
  parent;
  opened;
  closed;
  heapNode;
  heapKey;
  heapSize = 0;
  gen = 0;
  nodeBuf;
  gx = 0;
  gy = 0;
  stats = { searches: 0, expansions: 0 };
  lastPathPartial = !1;
  map;
  terrain;
  hasElevation = !1;
  elev = null;
  onRamp = null;
  constructor(t) {
    const e = Math.round((ss * 2) / Vi) + 1;
    ((this.n = e),
      (this.map = t),
      (this.terrain = new qz(t)),
      (this.hasElevation = this.terrain.hasElevation),
      (this.base = zV(t, e)),
      (this.clear = new Float32Array(this.base)),
      (this.clearNoPoop = new Float32Array(this.base)));
    const s = e * e;
    if (this.hasElevation) {
      this.elev = new Float32Array(s);
      this.onRamp = new Uint8Array(s);
      for (let gy = 0; gy < e; gy++) {
        const wy = -ss + gy * Vi;
        for (let gx = 0; gx < e; gx++) {
          const wx = -ss + gx * Vi,
            idx = gy * e + gx;
          this.elev[idx] = this.terrain.elevationAt(wx, wy);
          this.onRamp[idx] = this.terrain.rampEval(wx, wy) ? 1 : 0;
        }
      }
    }
    ((this.gScore = new Float32Array(s)),
      (this.parent = new Int32Array(s)),
      (this.opened = new Uint32Array(s)),
      (this.closed = new Uint32Array(s)),
      (this.heapNode = new Int32Array(s * 2)),
      (this.heapKey = new Float32Array(s * 2)),
      (this.nodeBuf = new Int32Array(s)));
  }
  canStepHeight(x0, y0, x1, y1) {
    if (!this.hasElevation) return !0;
    const h0 = this.terrain.elevationAt(x0, y0),
      h1 = this.terrain.elevationAt(x1, y1),
      dh = Math.abs(h1 - h0);
    if (dh <= 0.72) return !0;
    if (dh <= 1.25 && (this.terrain.rampEval(x0, y0) || this.terrain.rampEval(x1, y1))) return !0;
    return !1;
  }
  sample(t, e, s) {
    const i = this.n;
    let a = (e + ss) * ha,
      o = (s + ss) * ha;
    (a < 0 ? (a = 0) : a > i - 1 && (a = i - 1), o < 0 ? (o = 0) : o > i - 1 && (o = i - 1));
    let r = a | 0,
      l = o | 0;
    (r > i - 2 && (r = i - 2), l > i - 2 && (l = i - 2));
    const c = a - r,
      f = o - l,
      d = l * i + r,
      h = t[d],
      u = t[d + 1],
      m = t[d + i],
      x = t[d + i + 1];
    return (h + (u - h) * c) * (1 - f) + (m + (x - m) * c) * f;
  }
  clearanceAt(t, e) {
    return this.sample(this.clear, t, e);
  }
  isFree(t, e, s) {
    return this.sample(this.clear, t, e) >= s;
  }
  isFreeTerrain(t, e, s) {
    return this.sample(this.base, t, e) >= s;
  }
  gradient(t, e) {
    const i = this.clear,
      a = this.sample(i, t + 0.25, e) - this.sample(i, t - 0.25, e),
      o = this.sample(i, t, e + 0.25) - this.sample(i, t, e - 0.25),
      r = Math.hypot(a, o);
    r < 1e-6 ? ((this.gx = 0), (this.gy = 0)) : ((this.gx = a / r), (this.gy = o / r));
  }
  trace(t, e, s, i, a, o) {
    const r = i - e,
      l = a - s,
      c = Math.hypot(r, l);
    if (c < 1e-6) return this.sample(t, e, s) >= o;
    const f = r / c,
      d = l / c,
      chkElev = this.hasElevation && t !== this.base;
    let h = 0,
      px = e,
      py = s;
    for (;;) {
      const nx = e + f * h,
        ny = s + d * h,
        u = this.sample(t, nx, ny);
      if (u < o) return !1;
      if (chkElev && h > 0 && !this.canStepHeight(px, py, nx, ny)) return !1;
      ((px = nx), (py = ny));
      if (h >= c) return !0;
      const m = chkElev ? 0.35 : (u - o) * 0.9;
      ((h += m > 0.2 ? m : 0.2), h > c && (h = c));
    }
  }
  segmentFree(t, e, s, i, a) {
    return this.trace(this.clear, t, e, s, i, a);
  }
  lineOfSight(t, e, s, i) {
    return this.trace(this.base, t, e, s, i, 0);
  }
  stamp(t, e, s, i, a, grid = this.clear) {
    const o = this.n,
      r = t.r + p6,
      l = Math.max(e, Math.floor((t.x - r + ss) * ha)),
      c = Math.min(i, Math.ceil((t.x + r + ss) * ha)),
      f = Math.max(s, Math.floor((t.y - r + ss) * ha)),
      d = Math.min(a, Math.ceil((t.y + r + ss) * ha));
    for (let h = f; h <= d; h++) {
      const u = -ss + h * Vi - t.y;
      for (let m = l; m <= c; m++) {
        const x = -ss + m * Vi - t.x,
          p = Math.hypot(x, u) - t.r,
          g = h * o + m;
        p < grid[g] && (grid[g] = p);
      }
    }
  }
  addObstacle(t, e, s, i, tag = "") {
    const a = { id: t, x: e, y: s, r: i, tag };
    (this.obstacles.push(a),
      this.stamp(a, 0, 0, this.n - 1, this.n - 1, this.clear),
      tag !== "poop" && this.stamp(a, 0, 0, this.n - 1, this.n - 1, this.clearNoPoop));
  }
  removeObstacle(t) {
    const e = this.obstacles.findIndex((f) => f.id === t);
    if (e < 0) return;
    const s = this.obstacles[e];
    this.obstacles.splice(e, 1);
    const i = this.n,
      a = s.r + p6,
      o = Math.max(0, Math.floor((s.x - a + ss) * ha)),
      r = Math.min(i - 1, Math.ceil((s.x + a + ss) * ha)),
      l = Math.max(0, Math.floor((s.y - a + ss) * ha)),
      c = Math.min(i - 1, Math.ceil((s.y + a + ss) * ha));
    for (let f = l; f <= c; f++) {
      const d = f * i;
      for (let h = o; h <= r; h++) {
        this.clear[d + h] = this.base[d + h];
        this.clearNoPoop[d + h] = this.base[d + h];
      }
    }
    for (const f of this.obstacles) {
      this.stamp(f, o, l, r, c, this.clear);
      f.tag !== "poop" && this.stamp(f, o, l, r, c, this.clearNoPoop);
    }
  }
  withNoPoop(active, fn) {
    if (!active) return fn();
    const prev = this.clear;
    this.clear = this.clearNoPoop;
    try {
      return fn();
    } finally {
      this.clear = prev;
    }
  }
  moveWithCollision(t, e, s, i) {
    const a = Math.hypot(e, s);
    if (a < 1e-9) return !1;
    const o = a > u6 ? Math.ceil(a / u6) : 1,
      r = e / o,
      l = s / o;
    let c = !1;
    for (let f = 0; f < o && this.stepOnce(t, r, l, i); f++) c = !0;
    return c;
  }
  stepOnce(t, e, s, i) {
    const a = this.clear;
    let o = t.x + e,
      r = t.y + s,
      l = this.sample(a, o, r);
    if (l >= i && this.canStepHeight(t.x, t.y, o, r)) return ((t.x = o), (t.y = r), !0);
    if (l < i) {
      for (let c = 0; c < 3 && (this.gradient(o, r), !(this.gx === 0 && this.gy === 0)); c++) {
        const f = i - l + 0.004;
        if (((o += this.gx * f), (r += this.gy * f), (l = this.sample(a, o, r)), l >= i && this.canStepHeight(t.x, t.y, o, r)))
          return ((t.x = o), (t.y = r), !0);
      }
    }
    return e !== 0 && this.sample(a, t.x + e, t.y) >= i && this.canStepHeight(t.x, t.y, t.x + e, t.y)
      ? ((t.x += e), !0)
      : s !== 0 && this.sample(a, t.x, t.y + s) >= i && this.canStepHeight(t.x, t.y, t.x, t.y + s)
        ? ((t.y += s), !0)
        : !1;
  }
  moveStraight(t, e, s, i, a) {
    const o = this.clear,
      r = a - 0.05;
    let l = 0;
    for (; l < i;) {
      const c = Math.min(0.2, i - l);
      if (this.sample(o, t.x + e * (l + c), t.y + s * (l + c)) < r) break;
      l += c;
    }
    return ((t.x += e * l), (t.y += s * l), l);
  }
  nearestNode(t, e, s, i) {
    const a = this.n,
      o = this.clear;
    let r = Math.round((t + ss) * ha),
      l = Math.round((e + ss) * ha);
    if (((r = r < 0 ? 0 : r > a - 1 ? a - 1 : r), (l = l < 0 ? 0 : l > a - 1 ? a - 1 : l), o[l * a + r] >= s))
      return l * a + r;
    let c = -1,
      f = 1 / 0,
      d = -1;
    for (let h = 1; h <= i && !(d >= 0 && h > d + 2); h++) {
      const u = r - h,
        m = r + h,
        x = l - h,
        p = l + h;
      for (let g = x; g <= p; g++) {
        if (g < 0 || g >= a) continue;
        const v = g === x || g === p ? 1 : m - u;
        for (let _ = u; _ <= m; _ += v) {
          if (_ < 0 || _ >= a) continue;
          const k = g * a + _;
          if (o[k] < s) continue;
          const M = -ss + _ * Vi - t,
            S = -ss + g * Vi - e,
            b = M * M + S * S;
          b < f && ((f = b), (c = k), d < 0 && (d = h));
        }
      }
    }
    return c;
  }
  nearestFree(t, e, s, i, a = 12) {
    if (this.sample(this.clear, t, e) >= s) return ((i.x = t), (i.y = e), !0);
    const o = this.nearestNode(t, e, s + 0.02, Math.ceil(a * ha));
    return o < 0 ? !1 : ((i.x = -ss + (o % this.n) * Vi), (i.y = -ss + Math.floor(o / this.n) * Vi), !0);
  }
  heapPush(t, e) {
    const s = this.heapNode,
      i = this.heapKey;
    let a = this.heapSize++;
    for (; a > 0;) {
      const o = (a - 1) >> 1;
      if (i[o] <= e) break;
      ((s[a] = s[o]), (i[a] = i[o]), (a = o));
    }
    ((s[a] = t), (i[a] = e));
  }
  heapPop() {
    const t = this.heapNode,
      e = this.heapKey,
      s = t[0],
      i = --this.heapSize;
    if (i > 0) {
      const a = t[i],
        o = e[i];
      let r = 0;
      for (;;) {
        let l = r * 2 + 1;
        if (l >= i || (l + 1 < i && e[l + 1] < e[l] && l++, e[l] >= o)) break;
        ((t[r] = t[l]), (e[r] = e[l]), (r = l));
      }
      ((t[r] = a), (e[r] = o));
    }
    return s;
  }
  findPath(t, e, s, i, a, o, r = PV) {
    const l = this.n,
      c = this.clear,
      f = a + IV,
      d = o && o.length > 0 ? o : null,
      h = this.nearestNode(t, e, f, 8),
      u = this.nearestNode(s, i, f, 40);
    if (h < 0 || u < 0) return null;
    this.stats.searches++;
    const m = u % l,
      x = (u / l) | 0,
      p = ++this.gen,
      g = this.gScore,
      y = this.parent,
      v = this.opened,
      _ = this.closed,
      k = this.heapNode.length - 8;
    ((this.heapSize = 0), (g[h] = 0), (y[h] = -1), (v[h] = p), this.heapPush(h, 0));
    let M = h === u,
      S = h,
      b = 1 / 0,
      w = 0;
    for (; !M && this.heapSize > 0;) {
      const L = this.heapPop();
      if (_[L] === p) continue;
      if (((_[L] = p), L === u)) {
        M = !0;
        break;
      }
      if (++w > DV || this.heapSize > k) break;
      const B = L % l,
        G = (L / l) | 0,
        q = g[L];
      for (let et = -1; et <= 1; et++) {
        const ct = G + et;
        if (!(ct < 0 || ct >= l))
          for (let rt = -1; rt <= 1; rt++) {
            if (rt === 0 && et === 0) continue;
            const mt = B + rt;
            if (mt < 0 || mt >= l) continue;
            const nt = ct * l + mt;
            if (_[nt] === p || c[nt] < f || (d && FV(d, -ss + mt * Vi, -ss + ct * Vi))) continue;
            if (this.hasElevation) {
              const dh = Math.abs(this.elev[nt] - this.elev[L]);
              if (dh > 0.72 && !(this.onRamp[nt] || this.onRamp[L])) continue;
            }
            const H = rt !== 0 && et !== 0;
            if (H && (c[G * l + mt] < f || c[ct * l + B] < f)) continue;
            const st = q + (H ? n5 : 1);
            if (v[nt] === p && st >= g[nt]) continue;
            ((g[nt] = st), (y[nt] = L), (v[nt] = p));
            const tt = mt > m ? mt - m : m - mt,
              it = ct > x ? ct - x : x - ct,
              D = tt > it ? tt + it * (n5 - 1) : it + tt * (n5 - 1);
            (D < b && ((b = D), (S = nt)), this.heapPush(nt, st + D * r));
          }
      }
    }
    ((this.stats.expansions += w), (this.lastPathPartial = !M));
    const T = this.nodeBuf;
    let E = 0;
    for (let L = M ? u : S; L >= 0; L = y[L]) T[E++] = L;
    const A = [];
    for (let L = E - 1; L >= 0; L--) {
      const B = T[L];
      A.push({ x: -ss + (B % l) * Vi, y: -ss + ((B / l) | 0) * Vi });
    }
    if (M && this.sample(c, s, i) >= a) {
      const L = A[A.length - 1];
      this.trace(c, L.x, L.y, s, i, a) && A.push({ x: s, y: i });
    }
    const C = [];
    let R = t,
      I = e,
      P = 0;
    const F = A.length;
    for (; P < F;) {
      let L = P;
      for (
        let B = P + 1;
        B < F && !(!this.trace(c, R, I, A[B].x, A[B].y, f) || (d && $k(d, R, I, A[B].x, A[B].y)));
        B++
      )
        L = B;
      (C.push(A[L]), (R = A[L].x), (I = A[L].y), (P = L + 1));
    }
    return C;
  }
}

function FV(n, t, e) {
  for (let s = 0; s < n.length; s++) {
    const i = n[s],
      a = t - i.x,
      o = e - i.y;
    if (a * a + o * o < i.r * i.r) return !0;
  }
  return !1;
}

function $k(n, t, e, s, i) {
  const a = s - t,
    o = i - e,
    r = a * a + o * o;
  for (let l = 0; l < n.length; l++) {
    const c = n[l];
    let f = r > 1e-9 ? ((c.x - t) * a + (c.y - e) * o) / r : 0;
    f = f < 0 ? 0 : f > 1 ? 1 : f;
    const d = t + a * f - c.x,
      h = e + o * f - c.y;
    if (d * d + h * h < c.r * c.r) return !0;
  }
  return !1;
}

function UV(n, t) {
  let e = 0,
    s = n.x,
    i = n.y;
  for (const a of t) ((e += Math.hypot(a.x - s, a.y - i)), (s = a.x), (i = a.y));
  return e;
}

const OV = { cast: () => {} },
  tm = new Map(),
  Gk = new Map(),
  Vk = new Map(),
  U3 = new Map();

function Oi(n, t, e) {
  tm.set(`${n}:${t}`, e);
}

function ly(n, t) {
  tm.set(`*:${n}`, t);
}

function Wk(n, t) {
  return tm.get(`${n}:${t}`) ?? tm.get(`*:${t}`) ?? OV;
}

function tu(n, t) {
  Gk.set(n, t);
}

function BV(n) {
  return Gk.get(n);
}

function ql(n, t) {
  (Vk.set(n, t), U3.clear());
}

function HV(n) {
  if (!n.passive) return;
  let t = U3.get(n.id);
  if (!t) {
    const e = Vk.get(n.passive.id);
    if (!e) return;
    ((t = e(n)), U3.set(n.id, t));
  }
  return t;
}

const jk = {
  recall: { type: "self", radius: 0 },
  flash: { type: "direction", range: ea.flash.range, width: 0 },
};

function em(n) {
  return n === "recall" || n === "flash";
}

const g6 = new WeakMap();

function $V(n) {
  let t = g6.get(n);
  return (
    t ||
      ((t = n.bushes.map((e) => {
        const s = { minX: 1 / 0, minY: 1 / 0, maxX: -1 / 0, maxY: -1 / 0 };
        for (const i of e)
          ((s.minX = Math.min(s.minX, i.x)),
            (s.minY = Math.min(s.minY, i.y)),
            (s.maxX = Math.max(s.maxX, i.x)),
            (s.maxY = Math.max(s.maxY, i.y)));
        return s;
      })),
      g6.set(n, t)),
    t
  );
}

function qk(n, t) {
  const e = $V(n);
  for (let s = 0; s < e.length; s++) {
    const i = e[s];
    if (!(t.x < i.minX || t.x > i.maxX || t.y < i.minY || t.y > i.maxY) && yo(t, n.bushes[s])) return s;
  }
  return -1;
}

const Jp = [],
  FOW_N = 152,
  FOW_HALF = 76,
  fowStaticCache = new WeakMap();

function getFowStatic(map, nav) {
  let st = fowStaticCache.get(map);
  if (st) return st;
  const total = FOW_N * FOW_N,
    wallMask = new Uint8Array(total),
    bushMask = new Int16Array(total),
    pt = { x: 0, y: 0 };
  for (let gy = 0; gy < FOW_N; gy++) {
    const wy = -FOW_HALF + gy + 0.5;
    pt.y = wy;
    const row = gy * FOW_N;
    for (let gx = 0; gx < FOW_N; gx++) {
      const wx = -FOW_HALF + gx + 0.5;
      pt.x = wx;
      const idx = row + gx;
      wallMask[idx] = nav.sample(nav.base, wx, wy) < -0.15 ? 1 : 0;
      bushMask[idx] = qk(map, pt);
    }
  }
  st = { wallMask, bushMask };
  fowStaticCache.set(map, st);
  return st;
}

function createFogState(map, nav) {
  const st = getFowStatic(map, nav),
    total = FOW_N * FOW_N,
    vis = [
      new Uint8Array(total),
      new Uint8Array(total),
      new Uint8Array(total),
      new Uint8Array(total),
      new Uint8Array(total),
    ],
    mkCamps = () =>
      map.camps.map((c) => ({
        campId: c.id,
        alive: !1,
        respawnIn: c.firstSpawn,
        known: !0,
      })),
    campKnown = [mkCamps(), mkCamps(), mkCamps(), mkCamps(), mkCamps()];
  return {
    size: FOW_N,
    half: FOW_HALF,
    wallMask: st.wallMask,
    bushMask: st.bushMask,
    vis,
    campKnown,
    version: 0,
    lastTime: 0,
    gridFor(team) {
      return vis[team] || vis[0];
    },
    sample(team, x, y) {
      const g = vis[team] || vis[0],
        gx = Math.min(FOW_N - 1, Math.max(0, (x + FOW_HALF) | 0)),
        gy = Math.min(FOW_N - 1, Math.max(0, (y + FOW_HALF) | 0));
      return g[gy * FOW_N + gx] / 255;
    },
    pointVisible(team, x, y) {
      const g = vis[team] || vis[0],
        gx = Math.min(FOW_N - 1, Math.max(0, (x + FOW_HALF) | 0)),
        gy = Math.min(FOW_N - 1, Math.max(0, (y + FOW_HALF) | 0));
      return g[gy * FOW_N + gx] >= 96;
    },
  };
}

function stampFowCircle(out, wallMask, bushMask, sx, sy, rad, srcBush, highSight, bushR2) {
  const r2 = rad * rad,
    edge = 1.6,
    innerR = Math.max(0, rad - edge),
    innerR2 = innerR * innerR,
    x0 = Math.max(0, Math.floor(sx - rad + FOW_HALF)),
    x1 = Math.min(FOW_N - 1, Math.ceil(sx + rad + FOW_HALF)),
    y0 = Math.max(0, Math.floor(sy - rad + FOW_HALF)),
    y1 = Math.min(FOW_N - 1, Math.ceil(sy + rad + FOW_HALF));
  for (let gy = y0; gy <= y1; gy++) {
    const wy = -FOW_HALF + gy + 0.5,
      dy = wy - sy,
      dy2 = dy * dy,
      row = gy * FOW_N;
    for (let gx = x0; gx <= x1; gx++) {
      const idx = row + gx;
      if (out[idx] === 255) continue;
      const wx = -FOW_HALF + gx + 0.5,
        dx = wx - sx,
        d2 = dx * dx + dy2;
      if (d2 > r2) continue;
      const cb = bushMask[idx];
      if (cb >= 0 && !highSight && srcBush !== cb && d2 > bushR2) continue;
      if (!highSight && d2 > 2.25) {
        const dist = Math.sqrt(d2),
          steps = Math.ceil(dist * 1.25);
        let blocked = !1;
        for (let k = 1; k < steps; k++) {
          const t = k / steps,
            rx = (sx + dx * t + FOW_HALF) | 0,
            ry = (sy + dy * t + FOW_HALF) | 0;
          if (rx >= 0 && rx < FOW_N && ry >= 0 && ry < FOW_N && wallMask[ry * FOW_N + rx]) {
            blocked = !0;
            break;
          }
        }
        if (blocked) continue;
      }
      const val =
        d2 <= innerR2 ? 255 : Math.min(255, Math.max(0, Math.round(((rad - Math.sqrt(d2)) / edge) * 255)));
      if (val > out[idx]) out[idx] = val;
    }
  }
}

function x6(n) {
  const t = n.units,
    e = n.map,
    s = n.state.time,
    i = ui.bushReveal * ui.bushReveal;
  if (!n.fog) {
    n.fog = createFogState(e, n.nav);
    n.state.fog = n.fog;
  }
  const fog = n.fog,
    dtFog = Math.max(0, s - fog.lastTime);
  fog.lastTime = s;
  for (let a = 0; a < t.length; a++) {
    const o = t[a];
    (o.kind === "hero" || o.kind === "minion" || o.kind === "monster") &&
      (o.bushId = o.alive ? qk(e, o.pos) : -1);
  }
  const activeTeams = getActiveTeamIds(n);
  for (const a of activeTeams) {
    Jp.length = 0;
    const out = fog.vis[a];
    out.fill(0);
    // 友方泉水固定提供稳定基地视野
    const base = getTeamBase(e, a);
    if (base) {
      Jp.push({
        x: base.fountain.x,
        y: base.fountain.y,
        sight: 16,
        bushId: -1,
        highSight: !0,
      });
    }
    // 大视野单位优先写入，尽量早命中 out[idx] === 255 剪枝
    for (let o = 0; o < t.length; o++) {
      const r = t[o];
      if (!r.alive || r.team !== a || r.rt.sight <= 0) continue;
      if (r.kind === "hero" || r.kind === "tower" || r.kind === "core") {
        const hs = !!r.rt.highSight;
        Jp.push({
          x: r.pos.x,
          y: r.pos.y,
          sight: hs ? Math.max(r.rt.sight, 26) : r.rt.sight,
          bushId: r.bushId,
          highSight: hs,
        });
      }
    }
    for (let o = 0; o < t.length; o++) {
      const r = t[o];
      if (!r.alive || r.team !== a || r.rt.sight <= 0) continue;
      if (r.kind !== "hero" && r.kind !== "tower" && r.kind !== "core") {
        const hs = !!r.rt.highSight;
        Jp.push({
          x: r.pos.x,
          y: r.pos.y,
          sight: hs ? Math.max(r.rt.sight, 26) : r.rt.sight,
          bushId: r.bushId,
          highSight: hs,
        });
      }
    }
    if (n._visionZones && n._visionZones.length > 0) {
      for (let zi = n._visionZones.length - 1; zi >= 0; zi--) {
        const vz = n._visionZones[zi];
        if (!vz || vz.expiresAt <= s) {
          n._visionZones.splice(zi, 1);
          continue;
        }
        if (vz.team !== a) continue;
        Jp.push({
          x: vz.x,
          y: vz.y,
          sight: vz.radius,
          bushId: -1,
          highSight: vz.highSight !== !1,
        });
      }
    }
    for (let h = 0; h < Jp.length; h++) {
      const u = Jp[h];
      stampFowCircle(out, fog.wallMask, fog.bushMask, u.x, u.y, u.sight, u.bushId, u.highSight, i);
    }
    for (let o = 0; o < t.length; o++) {
      const r = t[o];
      if (r.team === a || r.kind === "tower" || r.kind === "core") {
        r.visible[a] = !0;
        continue;
      }
      const f = r.pos.x,
        d = r.pos.y;
      if (!r.alive) {
        // 磁铁人死后追击尸体由自身逻辑同步可见性，其余阵亡单位只在视野内显示尸体
        if (r.heroId === "magnet" && r.h?._mgCorpse?.active) continue;
        r.visible[a] = fog.pointVisible(a, f, d);
        continue;
      }
      const attackedUs = r.rt.revealTo && r.rt.revealTo[a] > s;
      let c = !1;
      if (attackedUs) {
        c = !0;
        stampFowCircle(out, fog.wallMask, fog.bushMask, f, d, 3.2, -1, !0, i);
      } else {
        const checkPts =
          r.heroId === "thunderdragon" && r.tdSegs
            ? r.tdSegs.filter((sg) => sg.burrow < 0.85)
            : [{ x: f, y: d }];
        for (let pi = 0; pi < checkPts.length && !c; pi++) {
          const px = checkPts[pi].x,
            py0 = checkPts[pi].y,
            segBush = pi === 0 && r.tdSegs ? qk(e, checkPts[0]) : r.tdSegs ? qk(e, checkPts[pi]) : r.bushId,
            inConcealBush = segBush >= 0 && r.rt.revealUntil <= s;
          for (let h = 0; h < Jp.length; h++) {
            const u = Jp[h],
              m = u.x - px,
              x = u.y - py0,
              p = m * m + x * x,
              g = u.sight;
            if (p > g * g) continue;
            if (inConcealBush && !u.highSight && u.bushId !== segBush && p > i) continue;
            if (!u.highSight && p > 2.25 && !n.nav.lineOfSight(u.x, u.y, px, py0)) continue;
            c = !0;
            break;
          }
        }
      }
      if (((r.visible[a] = c), c && r.kind === "hero")) {
        const h = n.lastSeen[a]?.[r.h.index];
        h && ((h.x = f), (h.y = d), (h.time = s));
      }
    }
    // 同步本方认知的野区营地状态（史诗野怪全局同步，普通野怪只在看到营地时更新）
    const campsDef = e.camps,
      campsReal = n.state.camps,
      campsKn = fog.campKnown[a];
    for (let ci = 0; ci < campsDef.length; ci++) {
      const def = campsDef[ci],
        real = campsReal[ci],
        kn = campsKn[ci];
      if (!real || !kn) continue;
      if (rn[def.monsterType].epic) {
        kn.alive = real.alive;
        kn.respawnIn = real.respawnIn;
        kn.known = !0;
      } else if (fog.pointVisible(a, def.pos.x, def.pos.y)) {
        kn.alive = real.alive;
        kn.respawnIn = real.respawnIn;
        kn.known = !0;
      } else if (!kn.alive) {
        kn.respawnIn = Math.max(0, kn.respawnIn - dtFog);
        if (kn.respawnIn <= 0) kn.alive = !0;
      }
    }
  }
  fog.version++;
}

const GV = 1.6,
  VV = 13,
  WV = [];

class jV {
  hero;
  team;
  enemyTeam;
  difficulty;
  rng;
  map;
  state;
  sim;
  self;
  cacheTick = -1;
  cAllies = [];
  cAlliedHeroes = [];
  cEnemies = [];
  cEnemyHeroes = [];
  cEnemyStructures = [];
  cAlliedStructures = [];
  cMonsters = [];
  nearBuf = [];
  zones = [];
  constructor(t, e, s, i) {
    ((this.sim = t),
      (this.self = e),
      (this.hero = e),
      (this.team = e.team),
      (this.enemyTeam = e.team === 0 ? 1 : 0),
      (this.difficulty = s),
      (this.rng = i),
      (this.map = t.map),
      (this.state = t.state));
  }
  get time() {
    return this.sim.state.time;
  }
  refresh() {
    const t = this.sim.state.tick;
    if (t === this.cacheTick) return;
    this.cacheTick = t;
    const e = this.team;
    ((this.cAllies.length = 0),
      (this.cAlliedHeroes.length = 0),
      (this.cEnemies.length = 0),
      (this.cEnemyHeroes.length = 0),
      (this.cEnemyStructures.length = 0),
      (this.cAlliedStructures.length = 0),
      (this.cMonsters.length = 0));
    const s = this.sim.units;
    for (let i = 0; i < s.length; i++) {
      const a = s[i];
      a.alive &&
        (a.team === e
          ? (this.cAllies.push(a),
            a.kind === "hero"
              ? this.cAlliedHeroes.push(a)
              : (a.kind === "tower" || a.kind === "core") && this.cAlliedStructures.push(a))
          : a.kind === "monster"
            ? a.visible[e] && this.cMonsters.push(a)
            : a.kind === "tower" || a.kind === "core"
              ? this.cEnemyStructures.push(a)
              : a.visible[e] &&
                !a.invulnerable &&
                !a.rt.untargetable &&
                (this.cEnemies.push(a), a.kind === "hero" && this.cEnemyHeroes.push(a)));
    }
  }
  allies() {
    return (this.refresh(), this.cAllies);
  }
  alliedHeroes() {
    return (this.refresh(), this.cAlliedHeroes);
  }
  enemies() {
    return (this.refresh(), this.cEnemies);
  }
  enemyHeroes() {
    return (this.refresh(), this.cEnemyHeroes);
  }
  enemyStructures() {
    return (this.refresh(), this.cEnemyStructures);
  }
  alliedStructures() {
    return (this.refresh(), this.cAlliedStructures);
  }
  monsters() {
    return (this.refresh(), this.cMonsters);
  }
  perceivable(t) {
    return (
      t.team === this.team ||
      t.kind === "tower" ||
      t.kind === "core" ||
      t.visible[this.team]
    );
  }
  unit(t) {
    const e = this.sim.byId.get(t);
    return e && this.perceivable(e) ? e : void 0;
  }
  canSee(t) {
    return t.team === this.team || t.visible[this.team];
  }
  near(t, e) {
    const s = this.sim.grid.query(t.x, t.y, e, this.nearBuf),
      i = [],
      seen = new Set();
    for (let a = 0; a < s; a++) {
      const o = this.nearBuf[a];
      if (!o.alive || !this.perceivable(o)) continue;
      if (o.heroId === "thunderdragon" && o.tdSegs) {
        seen.add(o.id);
        for (let si = 0; si < o.tdSegs.length; si++) {
          const sg = o.tdSegs[si];
          if (sg.burrow >= 0.85 || (o.rt.untargetable && si === 0)) continue;
          if (Math.hypot(sg.x - t.x, sg.y - t.y) - (sg.r ?? o.radius) <= e) {
            i.push(o);
            break;
          }
        }
        continue;
      }
      Math.hypot(o.pos.x - t.x, o.pos.y - t.y) - o.radius <= e && i.push(o);
    }
    for (let hi = 0; hi < this.sim.heroes.length; hi++) {
      const o = this.sim.heroes[hi];
      if (!o.alive || o.heroId !== "thunderdragon" || !o.tdSegs || seen.has(o.id) || !this.perceivable(o)) continue;
      for (let si = 0; si < o.tdSegs.length; si++) {
        const sg = o.tdSegs[si];
        if (sg.burrow >= 0.85 || (o.rt.untargetable && si === 0)) continue;
        if (Math.hypot(sg.x - t.x, sg.y - t.y) - (sg.r ?? o.radius) <= e) {
          i.push(o);
          break;
        }
      }
    }
    return i;
  }
  scoreboard() {
    return this.sim.heroes;
  }
  lastSeen(t) {
    const e = this.sim.byId.get(t);
    return !e || e.kind !== "hero" || e.team === this.team ? null : (this.sim.lastSeen[this.team]?.[e.h.index] ?? null);
  }
  botControlled(t) {
    const e = this.sim.byId.get(t.id);
    return !!e && e.kind === "hero" && e.team === this.team && e.h.controller !== null;
  }
  isHuman(u) {
    return !!u && u.kind === "hero" && !u.h?.controller;
  }
  walkable(t, e) {
    return this.sim.nav.withNoPoop(noPoopUnit(this.self), () => this.sim.nav.isFree(t.x, t.y, e ?? this.self.rt.navR));
  }
  lineClear(t, e, s) {
    return this.sim.nav.withNoPoop(noPoopUnit(this.self), () => this.sim.nav.segmentFree(t.x, t.y, e.x, e.y, s ?? this.self.rt.navR));
  }
  nearestWalkable(t) {
    const e = { x: t.x, y: t.y };
    return (this.sim.nav.withNoPoop(noPoopUnit(this.self), () => this.sim.nav.nearestFree(t.x, t.y, this.self.rt.navR, e)), e);
  }
  pathDistance(t) {
    const e = this.self.pos,
      s = this.sim.nav,
      i = this.self.rt.navR;
    return s.withNoPoop(noPoopUnit(this.self), () => {
      if (s.segmentFree(e.x, e.y, t.x, t.y, i)) return Math.hypot(t.x - e.x, t.y - e.y);
      const a = s.findPath(e.x, e.y, t.x, t.y, i);
      if (!a || a.length === 0) return 1 / 0;
      const o = a[a.length - 1];
      return Math.hypot(o.x - t.x, o.y - t.y) > 2 ? 1 / 0 : UV(e, a);
    });
  }
  safePath(t, e = 1, peelFilter = null) {
    this.refresh();
    const s = this.self.pos,
      i = this.sim.nav,
      a = this.self.rt.navR,
      o = this.zones;
    o.length = 0;
    for (const f of this.cEnemyStructures) {
      let d = f.stats.attackRange + e;
      ((d = Math.min(
        d,
        Math.hypot(s.x - f.pos.x, s.y - f.pos.y) - 0.4,
        Math.hypot(t.x - f.pos.x, t.y - f.pos.y) - 0.4,
      )),
        d > f.radius + 1 && o.push({ x: f.pos.x, y: f.pos.y, r: d }));
    }
    for (const f of this.sim.areas) {
      if (f.dead || f.team === this.team || f.visual !== "monkey_peel") continue;
      if (f.age < (f.armDur ?? 1) - 0.15) continue;
      if (!this.perceivesPoint(f.pos.x, f.pos.y, f.radius)) continue;
      if (peelFilter && !peelFilter(f)) continue;
      let d = f.radius + this.self.radius + 0.55;
      d = Math.min(
        d,
        Math.hypot(s.x - f.pos.x, s.y - f.pos.y) - 0.35,
        Math.hypot(t.x - f.pos.x, t.y - f.pos.y) - 0.35,
      );
      d > 0.6 && o.push({ x: f.pos.x, y: f.pos.y, r: d });
    }
    if (isJungleFfa(this.state)) {
      for (let idx = 0; idx < FFA_TEAMS.length; idx++) {
        const tid = FFA_TEAMS[idx];
        if (tid === this.team) continue;
        const r = getTeamBase(this.map, tid);
        if (!r) continue;
        const l = Math.min(
          r.fountainRadius + e,
          Math.hypot(s.x - r.fountain.x, s.y - r.fountain.y) - 0.4,
          Math.hypot(t.x - r.fountain.x, t.y - r.fountain.y) - 0.4,
        );
        l > 1 && o.push({ x: r.fountain.x, y: r.fountain.y, r: l });
      }
    } else {
      const r = getTeamBase(this.map, this.enemyTeam);
      if (r) {
        const l = Math.min(
          r.fountainRadius + e,
          Math.hypot(s.x - r.fountain.x, s.y - r.fountain.y) - 0.4,
          Math.hypot(t.x - r.fountain.x, t.y - r.fountain.y) - 0.4,
        );
        l > 1 && o.push({ x: r.fountain.x, y: r.fountain.y, r: l });
      }
    }
    if (i.segmentFree(s.x, s.y, t.x, t.y, a) && !$k(o, s.x, s.y, t.x, t.y))
      return [{ x: t.x, y: t.y }];
    const c = i.findPath(s.x, s.y, t.x, t.y, a, o, GV);
    return c && c.length > 0 ? c : null;
  }
  bushAt(t) {
    return qk(this.map, t);
  }
  enemyStructureCovering(t, e = 0) {
    this.refresh();
    for (const s of this.cEnemyStructures) {
      const i = s.stats.attackRange + e,
        a = s.pos.x - t.x,
        o = s.pos.y - t.y;
      if (a * a + o * o <= i * i) return s;
    }
    return null;
  }
  perceivesPoint(t, e, s) {
    if (this.sim.fog) return this.sim.fog.pointVisible(this.team, t, e);
    this.refresh();
    const i = VV + s;
    for (const a of this.cAlliedHeroes) {
      const o = a.pos.x - t,
        r = a.pos.y - e;
      if (o * o + r * r <= i * i) return !0;
    }
    return !1;
  }
  hostileAreas() {
    const t = [];
    for (const e of this.sim.areas)
      e.team === this.team || e.dead || (this.perceivesPoint(e.pos.x, e.pos.y, e.radius) && t.push(e));
    return t;
  }
  alliedAreas() {
    const t = [];
    for (const e of this.sim.areas)
      e.team !== this.team || e.dead || t.push(e);
    return t;
  }
  poops() {
    const src = this.sim._maggotPoops;
    if (!src || src.length === 0) return [];
    const out = [];
    for (let i = 0; i < src.length; i++) {
      const p = src[i];
      if (!p || p.removed || p.state === "draining") continue;
      if (this.perceivesPoint(p.pos.x, p.pos.y, p.radius || 1.2)) out.push(p);
    }
    return out;
  }
  hostileCones() {
    const t = this.sim.cones;
    if (t.length === 0) return WV;
    const e = [];
    for (const s of t) this.perceivesPoint(s.pos.x, s.pos.y, s.radius) && e.push(s);
    return e;
  }
  hostileProjectiles() {
    const t = [];
    for (const e of this.sim.projectiles)
      e.team === this.team || e.dead || (this.perceivesPoint(e.pos.x, e.pos.y, 0) && t.push(e));
    return t;
  }
  castSpec(t) {
    return em(t) ? jk[t] : Se[this.self.heroId].skills[t].cast;
  }
  skillReady(t) {
    const e = this.self,
      s = e.skills[t];
    const isWallBounce = e.heroId === "slime" && t === "s2" && e.buffs.some((b) => b.id === "slime_wall_bounce"),
      isKgUltRecast = e.heroId === "kangaroo" && t === "ult" && e.buffs.some((b) => b.id === "kangaroo_ult_recast");
    if (!e.alive || s.level <= 0 || (s.cd > 0 && !isWallBounce && !isKgUltRecast) || e.rt.stunned) return !1;
    const h = em(t) ? null : Se[e.heroId].skills[t],
      isRecast = !!(h && h.recastBuff && e.buffs.some((b) => b.id === h.recastBuff)),
      canBypassRoot =
        (isRecast &&
          (e.buffs.some((b) => b.id === "xuesong_pole") ||
            e.buffs.some((b) => b.id === "scallion_beam") ||
            e.buffs.some((b) => b.id === "slime_ball_charge"))) ||
        isWallBounce ||
        isKgUltRecast ||
        e.buffs.some((b) => b.id === "stone_train") ||
        e.buffs.some((b) => b.id === "cow_squat"),
      canBypassSilence = isRecast && e.buffs.some((b) => b.id === "scallion_beam");
    if ((!isRecast && !isWallBounce && !isKgUltRecast && e.mana < s.cost) || (!em(t) && e.rt.silenced && !canBypassSilence)) return !1;
    const i = Wk(e.heroId, t);
    return i.movement && e.rt.rooted && !canBypassRoot ? !1 : !(i.canCast && i.canCast(this.sim, e) !== null);
  }
  orderState() {
    const t = this.self;
    return t.h.atkOrder ? 3 : t.rt.moveMode === Fm ? 2 : t.rt.moveMode === Jh ? 1 : 0;
  }
  orderTargetId() {
    return this.self.h.atkOrder ? this.self.h.atkTargetId : -1;
  }
  attackWindup() {
    return this.self.rt.windupLeft > 0;
  }
  attackCooldown() {
    const t = this.self.rt,
      e = t.disarmUntil - this.sim.state.time;
    return Math.max(0, t.atkCd, e);
  }
  busy() {
    const t = this.self.rt;
    return t.stunned || t.dash !== null || this.sim.state.time < t.lockUntil;
  }
  command(t) {
    this.sim.command(this.self.id, t);
  }
}

function eu(n, t, e, s, i = !0) {
  const a = t.rt,
    o = n.state.time;
  ((a.act = e),
    (a.actStart = o),
    (a.actDur = s),
    (a.actUntil = s > 0 ? o + s : 1 / 0),
    (a.actMoveCancel = i));
}

function zd(n, t, e, s) {
  (n.anim !== t || n.animStart !== e) && ((n.anim = t), (n.animStart = e), (n.animDur = s));
}

function qV(n, t) {
  if (!t.alive) return;
  const e = t.rt,
    s = n.state.time;
  if (e.airborne) {
    zd(t, "airborne", e.airborne.startTime, e.airborne.duration);
    return;
  }
  if (e.stunned) {
    t.anim !== "stunned" && zd(t, "stunned", s, 0);
    return;
  }
  const i = e.dash;
  if (i && i.anim) {
    zd(t, i.anim, i.startTime, i.dur);
    return;
  }
  if (e.act !== null)
    if (s >= e.actUntil || (e.moved && e.actMoveCancel)) e.act = null;
    else {
      zd(t, e.act, e.actStart, e.actDur);
      return;
    }
  const a = e.moved ? "move" : "idle";
  t.anim !== a && zd(t, a, s, 0);
}

function Zo(n, t) {
  const e = t.tickInterval ?? 0,
    s = {
      id: n.allocId(),
      visual: t.visual,
      team: t.team ?? t.owner.team,
      ownerId: t.owner.id,
      pos: { x: t.pos.x, y: t.pos.y },
      radius: t.radius,
      age: 0,
      duration: t.duration,
      followUnitId: t.follow ? t.follow.id : -1,
      tickInterval: e,
      tickLeft: t.firstTick ?? e,
      dead: !1,
      endWithFollow: t.endWithFollow !== !1,
      onTick: t.onTick ?? null,
      onEnd: t.onEnd ?? null,
    };
  return (
    G0(s, "onTick", "onEnd"),
    n.areas.push(s),
    n.emit({
      type: "areaSpawn",
      id: s.id,
      visual: s.visual,
      pos: { x: s.pos.x, y: s.pos.y },
      radius: s.radius,
      duration: s.duration,
    }),
    s
  );
}

function O3(n, t, e) {
  t.dead ||
    ((t.dead = !0),
    n.emit({ type: "areaEnd", id: t.id, visual: t.visual, pos: { x: t.pos.x, y: t.pos.y } }),
    t.onEnd && t.onEnd(n, t, e));
}

function Xk(n, t) {
  O3(n, t, !1);
}

function XV(n, t) {
  const e = n.areas,
    s = e.length;
  for (let a = 0; a < s; a++) {
    const o = e[a];
    if (!o.dead) {
      if (o.followUnitId >= 0) {
        const r = n.byId.get(o.followUnitId);
        if (r && r.alive) ((o.pos.x = r.pos.x), (o.pos.y = r.pos.y));
        else if (o.endWithFollow) {
          O3(n, o, !1);
          continue;
        }
      }
      ((o.age += t),
        !(
          o.tickInterval > 0 &&
          o.onTick &&
          ((o.tickLeft -= t),
          o.tickLeft <= 1e-9 &&
            o.age <= o.duration + 1e-9 &&
            ((o.tickLeft += o.tickInterval), o.onTick(n, o), o.dead))
        ) &&
          o.age >= o.duration - 1e-9 &&
          O3(n, o, !0));
    }
  }
  let i = 0;
  for (let a = 0; a < e.length; a++) {
    const o = e[a];
    o.dead || (e[i++] = o);
  }
  e.length = i;
}

const YV = 0.8;

function Um(n) {
  return {
    maxHp: 1,
    maxMana: 0,
    ad: 0,
    ap: 0,
    armor: 0,
    mr: 0,
    attackSpeed: 1,
    moveSpeed: 0,
    attackRange: 0,
    hpRegen: 0,
    manaRegen: 0,
    cdr: 0,
    lifesteal: 0,
    critChance: 0,
    critDamage: 2,
    armorPen: 0,
    magicPen: 0,
    ...n,
  };
}

function nu(n, t, e, s, i) {
  return {
    navR: Math.min(n, YV),
    weight: t,
    sight: e,
    base: s,
    atk: i,
    stunned: !1,
    rooted: !1,
    silenced: !1,
    untargetable: !1,
    unstoppable: !1,
    slowImmune: !1,
    airborne: null,
    moveMode: Qh,
    // 装备主动的冷却，按装备栏下标存（前 6 格装备 + 第 7 格专属消耗品格）。买/卖装备时对应格会清 0。
    itemCd: [0, 0, 0, 0, 0, 0, 0],
    // 消耗品的剩余个数，同样按格存。普通装备这一格恒为 0。
    itemN: [0, 0, 0, 0, 0, 0, 0],
    // 乞讨碗攒下的层数
    bowlStacks: 0,
    dirX: 0,
    dirY: 0,
    path: null,
    pathIdx: 0,
    goalX: 0,
    goalY: 0,
    pathTime: -999,
    stuck: 0,
    moved: !1,
    pushX: 0,
    pushY: 0,
    dash: null,
    atkCd: 0,
    windupLeft: 0,
    windupTarget: -1,
    disarmUntil: 0,
    lockUntil: 0,
    act: null,
    actStart: 0,
    actDur: 0,
    actUntil: 0,
    actMoveCancel: !0,
    hitHeroTime: -999,
    hitHeroId: -1,
    revealUntil: -999,
    revealTo: [-999, -999, -999, -999, -999],
    lastAttackerId: -1,
    thinkAt: 0,
    backdoor: !1,
  };
}

function su(n, t, e, s, i, a) {
  return {
    id: n.allocId(),
    team: t,
    pos: { x: e.x, y: e.y },
    prevPos: { x: e.x, y: e.y },
    facing: s,
    radius: i,
    alive: !0,
    hp: a.maxHp,
    mana: a.maxMana,
    stats: a,
    buffs: [],
    shield: 0,
    anim: "idle",
    animStart: n.state.time,
    animDur: 0,
    targetId: -1,
    visible: [t === 0 || t === 2, t === 1 || t === 2, !0, t === 3 || t === 2, t === 4 || t === 2],
    bushId: -1,
    invulnerable: !1,
    lastHitTime: -999,
  };
}

const Om = (n) => (n === 1 ? Math.PI * 0.75 : -Math.PI * 0.25);

function KV(n, t, e, s, i, laneIn, slotCfg = null) {
  const a = Se[s],
    o = getTeamBase(n.map, e),
    r = o.spawns[t % o.spawns.length],
    l = f5(a, 1),
    c = lm(1),
    f = (x) => ({ level: c[x], cd: 0, cdMax: a.skills[x].cooldown[0], cost: a.skills[x].manaCost[0] }),
    d = (x) => ({ level: 1, cd: 0, cdMax: x, cost: 0 }),
    h = {
      s1: f("s1"),
      s2: f("s2"),
      ult: f("ult"),
      recall: d(ea.recall.cooldown),
      flash: d(ea.flash.cooldown),
    },
    u = {
      windup: a.basicAttack.windup,
      dtype: a.basicAttack.damageType,
      visual: a.basicAttack.projectile ?? null,
      projSpeed: a.basicAttack.projectileSpeed ?? 0,
      vsStructure: 1,
      vsMinion: 1,
    },
    startGold =
      slotCfg && Number.isFinite(slotCfg.startGold)
        ? Math.max(0, Math.min(999999, Math.floor(slotCfg.startGold)))
        : va.startGold,
    bannedItems =
      slotCfg && Array.isArray(slotCfg.bannedItems) && slotCfg.bannedItems.length
        ? new Set(slotCfg.bannedItems)
        : null,
    heroSkin = slotCfg?.skin !== undefined ? slotCfg.skin : (i ? n.state.config.skin ?? null : null),
    m = {
      ...su(n, e, r, Om(e), a.radius, l),
      kind: "hero",
      team: e,
      heroId: s,
      // 占位皮：玩家选的是"角色外观"，技能包还是 heroId 那套。
      // 只给玩家挂，AI 的同类英雄还是原皮，方便对照。
      skin: heroSkin,
      // 顶着占位皮时名字也跟着换，避免模型和名字对不上
      name: (heroSkin && kartSpec(heroSkin)?.name) || a.name,
      isPlayer: i,
      peerId: slotCfg?.peerId || null,
      playerName: slotCfg?.playerName || null,
      playerAvatar: slotCfg?.playerAvatar || null,
      // 分路由对局阵容指定（AI 会自由分路），没给就退回英雄的推荐分路
      lane: laneIn || a.lane,
      level: 1,
      xp: 0,
      xpToNext: Z6(1),
      gold: startGold,
      goldEarned: startGold,
      bannedItems,
      kills: 0,
      deaths: 0,
      assists: 0,
      cs: 0,
      streak: 0,
      bounty: 0,
      killGoldValue: 300,
      mvpBadges: [],
      skills: h,
      items: [null, null, null, null, null, null, null],
      inFountain: !0,
      boughtConsumables: {},
      respawnIn: 0,
      dmgDealt: 0,
      dmgTaken: 0,
      dmgTower: 0,
      inCombat: !1,
      autoBuy: i && n.state.config.autoBuy === !0,
      autoBuyCons: !1,
      lastConsId: null,
      shopUndo: [],
      buildIdx: i ? 0 : (a.builds && a.builds.length > 1 ? Math.floor(n.rng.next() * a.builds.length) : 0),
      buffs: [],
      rt: nu(a.radius, 2, ui.hero, f5(a, 1), u),
      h: {
        def: a,
        index: t,
        spawn: { x: r.x, y: r.y },
        wasInFountain: !0,
        baseLevel: 1,
        atkOrder: !1,
        atkTargetId: -1,
        atkExplicit: !1,
        atkBufUntil: 0,
        atkBufPrefer: null,
        atkBufTargetId: -1,
        joyX: 0,
        joyY: 0,
        joyOn: !1,
        pendingCast: null,
        pendingUntil: 0,
        goldFrac: 0,
        multiKill: 0,
        lastKillTime: -999,
        deathStreak: 0,
        bountyResetGold: startGold,
        damagers: new Map(),
        lastCombatTime: -999,
        hooks: [],
        cooldowns: new Map(),
        vars: new Map(),
        controller: null,
        nextThink: 0,
      },
    };
  initHeroSkills(m, n.state.config.skillLevelMode, n.state.config.skillPriority);
  return G0(m, "rt", "h");
}

function ZV(n, t, e, s, i) {
  const a = Y6[s],
    o = n.state.time / 60,
    r = 1 + (Math.max(0, n.state.time - Qd.start) / 60) * Qd.minionBoostPerMin,
    l = Um({
      maxHp: (a.hp + a.hpPerMin * o) * r,
      ad: (a.ad + a.adPerMin * o) * r,
      armor: a.armor,
      mr: a.mr,
      attackSpeed: a.attackSpeed,
      attackRange: a.attackRange,
      moveSpeed: a.moveSpeed,
    }),
    c = a.projectileSpeed > 0,
    f = {
      windup: Bk,
      dtype: "physical",
      visual: c ? (s === "siege" ? "minion_siege" : "minion_ranged") : null,
      projSpeed: a.projectileSpeed,
      vsStructure: a.towerMult,
      vsMinion: 1,
    },
    d = s === "super" || s === "siege" ? 2 : 1,
    h = {
      ...su(n, t, i, Om(t), a.radius, l),
      kind: "minion",
      team: t,
      minionType: s,
      lane: e,
      buffs: [],
      rt: nu(a.radius, d, ui.minion, { ...l }, f),
      m: { offset: 0, dir: t === 0 ? 1 : -1, goalX: i.x, goalY: i.y, helping: !1, offLane: !1 },
    };
  return G0(h, "rt", "m");
}

function createSummonUnit(n, owner, pos, cfg) {
  const rad = cfg.radius ?? 0.56,
    l = Um({
      maxHp: cfg.maxHp,
      ad: cfg.ad,
      armor: cfg.armor ?? 32,
      mr: cfg.mr ?? 32,
      attackSpeed: cfg.attackSpeed ?? 0.95,
      attackRange: cfg.attackRange ?? 1.9,
      moveSpeed: cfg.moveSpeed ?? 5.05,
    }),
    f = {
      windup: cfg.windup ?? 0.3,
      dtype: cfg.dtype ?? "magic",
      visual: cfg.projVisual ?? null,
      projSpeed: cfg.projSpeed ?? 0,
      vsStructure: cfg.vsStructure ?? 0.75,
      vsMinion: 1,
    },
    h = {
      ...su(n, owner.team, pos, cfg.facing ?? owner.facing, rad, l),
      kind: "minion",
      team: owner.team,
      minionType: cfg.minionType ?? "wooddoll",
      lane: "mid",
      buffs: [],
      rt: nu(rad, cfg.weight ?? 1.2, cfg.sight ?? ui.minion, { ...l }, f),
      m: { offset: 0, dir: owner.team === 0 ? 1 : -1, goalX: pos.x, goalY: pos.y, helping: !1, offLane: !1 },
      summon: cfg.summon,
    };
  return G0(h, "rt", "m");
}

function QV(n, t) {
  const e = K6[t.tier],
    s = Um({
      maxHp: e.hp,
      ad: e.ad,
      armor: e.armor,
      mr: e.mr,
      attackSpeed: e.attackSpeed,
      attackRange: e.attackRange,
    }),
    i = {
      windup: 0.3,
      dtype: "physical",
      visual: "tower_bolt",
      projSpeed: e.projectileSpeed,
      vsStructure: 1,
      vsMinion: 1,
    },
    a = {
      ...su(n, t.team, t.pos, Om(t.team), e.radius, s),
      kind: "tower",
      team: t.team,
      lane: t.lane,
      tier: t.tier,
      buffs: [],
      rt: nu(e.radius, 0, ui.tower, { ...s }, i),
    };
  return G0(a, "rt");
}

function JV(n, t) {
  const e = Um({
      maxHp: eo.hp,
      ad: eo.ad,
      armor: eo.armor,
      mr: eo.mr,
      attackSpeed: eo.attackSpeed,
      attackRange: eo.attackRange,
    }),
    s = {
      windup: 0.3,
      dtype: "physical",
      visual: "core_bolt",
      projSpeed: eo.projectileSpeed,
      vsStructure: 1,
      vsMinion: 1,
    },
    i = {
      ...su(n, t.team, t.core, Om(t.team), eo.radius, e),
      kind: "core",
      team: t.team,
      buffs: [],
      rt: nu(eo.radius, 0, ui.core, { ...e }, s),
    };
  return G0(i, "rt");
}

function tW(n, t, e) {
  const s = t.def,
    mType = (s.spawnTypes && s.spawnTypes[e]) || s.monsterType,
    i = rn[mType],
    a = n.state.time / 60,
    o = Um({
      maxHp: i.hp + i.hpPerMin * a,
      ad: i.ad + i.adPerMin * a,
      armor: i.armor,
      mr: i.mr,
      attackSpeed: i.attackSpeed,
      attackRange: i.attackRange,
      moveSpeed: i.moveSpeed,
    }),
    r = s.spawns[e],
    l = { x: s.pos.x + r.x, y: s.pos.y + r.y },
    c = {
      windup: Bk,
      dtype: "physical",
      visual: mType === "abyss_drake" ? "maggot_basic" : i.projectileSpeed > 0 ? "monster_spit" : null,
      projSpeed: i.projectileSpeed,
      vsStructure: 1,
      vsMinion: 1,
    },
    f = mType === "gold_clam" ? Math.PI * 0.25 : Math.atan2(-l.y, -l.x),
    d = {
      ...su(n, 2, l, f, i.radius, o),
      kind: "monster",
      team: 2,
      monsterType: mType,
      campId: s.id,
      buffs: [],
      ...(mType === "gold_clam"
        ? {
            goldBounty: Math.round(55 * (0.67 + 0.33 * Math.min(1, Math.max(0, (n.state?.time || 0) / 600)))),
            goldCoins: 1,
            monDive: 0,
          }
        : {}),
      rt: nu(i.radius, i.epic ? 0 : 3, ui.monster, { ...o }, c),
      mon: {
        home: l,
        state: ry,
        camp: t,
        specialAt: -1,
        breath: null,
        ...(mType === "gold_clam"
          ? { clamDir: 1, clamTurnArmed: !0, clamFleeLeft: 0, clamFleeFrom: null, clamMidDive: !1 }
          : {}),
        ...(mType === "abyss_drake" ? { lastPoopCount: 0 } : {}),
        ...(mType === "star_colossus" ? { stunUntil: new Map(), attackers: new Map(), throwCdAt: -1 } : {}),
      },
    };
  onMinigameMonsterSpawn(n, d);
  return G0(d, "rt", "mon");
}

function Ss(n) {
  return n.kind === "tower" || n.kind === "core";
}

function cy(n) {
  return n.alive && !n.invulnerable && !n.rt.untargetable;
}

function tdHasExposedBody(t) {
  if (!t || t.heroId !== "thunderdragon" || !t.tdSegs) return !1;
  for (let i = 1; i < t.tdSegs.length; i++) if (t.tdSegs[i].burrow < 0.85) return !0;
  return !1;
}

function Ui(n, t) {
  return !(
    !t.alive ||
    t.invulnerable ||
    (t.rt.untargetable && !tdHasExposedBody(t)) ||
    t.team === n.team ||
    (n.team !== 2 && !t.visible[n.team])
  );
}

const y6 = 0.6,
  v6 = 0.25,
  eW = 0.35,
  nW = 1,
  sW = 0.85,
  iW = 0.5,
  s5 = 0.12,
  fy = 24;

function Bm(n, t, e) {
  const s = t - n.pos.x,
    i = e - n.pos.y;
  s * s + i * i > 1e-8 && (n.facing = Math.atan2(i, s));
}

function Hl(n) {
  const t = n.rt;
  ((t.moveMode = Qh), (t.path = null), (t.pathTime = -999), (t.stuck = 0));
}

function aW(n, t, e) {
  const s = n.rt;
  ((s.moveMode = Jh), (s.dirX = t), (s.dirY = e), (s.path = null));
}

function noPoopUnit(u) {
  return !!(u && (u.heroId === "maggot" || u.heroId === "dungbeetle" || u.summon?.dbBall));
}

function tdCanPhaseWalls(u) {
  return !!(u && (u.h?._tdWallPhase || u.summon?.ignoreWalls));
}

function tdMovePhaseWalls(n, t, dx, dy) {
  const lim = Math.max(10, ss - Math.max(1.2, t.rt.navR || 0.8));
  t.pos.x = Math.max(-lim, Math.min(lim, t.pos.x + dx));
  t.pos.y = Math.max(-lim, Math.min(lim, t.pos.y + dy));
  return !0;
}

function dbSteerAngle(cur, want, maxStep) {
  let diff = want - cur;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  if (diff > maxStep) diff = maxStep;
  else if (diff < -maxStep) diff = -maxStep;
  return cur + diff;
}

function tdSteerSmooth(t, want, maxRate, dt) {
  const s = t.rt;
  let diff = want - (t.facing || 0);
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  // 180° 迟滞锁向：大角度掉头时锁定当前转向侧，防止目标角在 ±π 附近抖动导致左右抽搐
  const absDiff = Math.abs(diff);
  if (absDiff > 2.25) {
    const lockSign = s._tdTurnLock || (diff >= 0 ? 1 : -1);
    s._tdTurnLock = lockSign;
    if (diff * lockSign < 0) diff += lockSign * Math.PI * 2;
  } else if (absDiff < 1.15) {
    s._tdTurnLock = 0;
  }
  const safeDt = Math.max(0.001, dt);
  // 比例-阻尼角速度，小角度轻柔收敛、大角度平顺加速，彻底消除转向高频抖动
  const desiredVel = Math.max(-maxRate, Math.min(maxRate, diff * 7.5));
  const curVel = s._tdAngVel || 0;
  const kVel = 1 - Math.exp(-16 * safeDt);
  const nextVel = curVel + (desiredVel - curVel) * kVel;
  s._tdAngVel = nextVel;
  let step = nextVel * safeDt;
  if (Math.abs(step) > Math.abs(diff) && absDiff < 2.25) {
    step = diff;
    s._tdAngVel = diff / safeDt;
  }
  t.prevFacing = t.facing || 0;
  t.facing = (t.facing || 0) + step;
  return Math.abs(diff);
}

function Ph(n, t, e, s, i) {
  const a = t.rt,
    o = n.nav,
    noPoop = noPoopUnit(t);
  if (tdCanPhaseWalls(t)) {
    ((a.goalX = e), (a.goalY = s), (a.pathTime = n.state.time), (a.pathIdx = 0), (a.stuck = 0), (a.path = [{ x: e, y: s }]));
    return;
  }
  o.withNoPoop(noPoop, () => {
    if (
      ((a.goalX = e),
      (a.goalY = s),
      (a.pathTime = n.state.time),
      (a.pathIdx = 0),
      (a.stuck = 0),
      !i && o.segmentFree(t.pos.x, t.pos.y, e, s, a.navR))
    ) {
      a.path = [{ x: e, y: s }];
      return;
    }
    const r = o.findPath(t.pos.x, t.pos.y, e, s, a.navR);
    ((a.path = r && r.length > 0 ? r : [{ x: e, y: s }]), (!r || o.lastPathPartial) && (a.pathTime += nW));
  });
}

function oW(n, t, e, s) {
  ((t.rt.moveMode = Fm), Ph(n, t, e, s, !1));
}

function Yk(n, t, e) {
  const s = t.rt,
    i = s.path;
  if (!i) return !1;
  const a = n.nav,
    noPoop = noPoopUnit(t),
    phaseW = tdCanPhaseWalls(t),
    o = t.stats.moveSpeed * e,
    tr = s.dbTurnRate || 0;
  let r = o;
  const l = t.pos.x,
    c = t.pos.y;
  if (tr > 0) {
    while (s.pathIdx < i.length) {
      const wp = i[s.pathIdx],
        wd = Math.hypot(wp.x - t.pos.x, wp.y - t.pos.y);
      if (wd <= Math.max(0.75, o)) s.pathIdx++;
      else break;
    }
    if (s.pathIdx < i.length) {
      const m = i[s.pathIdx],
        wd = Math.hypot(m.x - t.pos.x, m.y - t.pos.y),
        want = Math.atan2(m.y - t.pos.y, m.x - t.pos.x);
      let turnSlow = 1;
      if (t.heroId === "thunderdragon") {
        const angDiff = tdSteerSmooth(t, want, tr, e);
        const nearTight = wd < 1.8 && angDiff > 1.1 ? 0.52 : 1;
        turnSlow = (1 - 0.38 * Math.min(1, angDiff / Math.PI)) * nearTight;
      } else {
        t.facing = dbSteerAngle(t.facing, want, tr * e);
      }
      const fx = Math.cos(t.facing) * o * turnSlow,
        fy0 = Math.sin(t.facing) * o * turnSlow;
      phaseW ? tdMovePhaseWalls(n, t, fx, fy0) : a.withNoPoop(noPoop, () => a.moveWithCollision(t.pos, fx, fy0, s.navR));
    }
    const f0 = t.pos.x - l,
      d0 = t.pos.y - c,
      h0 = Math.hypot(f0, d0);
    h0 > 1e-5 && (s.moved = !0);
    const u0 = s.pathIdx >= i.length;
    return (
      !u0 && h0 < o * 0.2 ? ((s.stuck += e), s.stuck > eW && Ph(n, t, s.goalX, s.goalY, !0)) : (s.stuck = 0),
      u0 ? ((s.path = null), !1) : !0
    );
  }
  a.withNoPoop(noPoop, () => {
    for (; r > 1e-6 && s.pathIdx < i.length;) {
      const m = i[s.pathIdx],
        x = m.x - t.pos.x,
        p = m.y - t.pos.y,
        g = Math.hypot(x, p);
      g <= r
        ? (g > 1e-6 && (phaseW ? tdMovePhaseWalls(n, t, x, p) : a.moveWithCollision(t.pos, x, p, s.navR)), (r -= g), s.pathIdx++)
        : (phaseW ? tdMovePhaseWalls(n, t, (x / g) * r, (p / g) * r) : a.moveWithCollision(t.pos, (x / g) * r, (p / g) * r, s.navR), (r = 0));
    }
  });
  const f = t.pos.x - l,
    d = t.pos.y - c,
    h = Math.hypot(f, d);
  h > 1e-5 && ((t.facing = Math.atan2(d, f)), (s.moved = !0));
  const u = s.pathIdx >= i.length;
  return (
    !u && h < o * 0.35 ? ((s.stuck += e), s.stuck > eW && Ph(n, t, s.goalX, s.goalY, !0)) : (s.stuck = 0),
    u ? ((s.path = null), !1) : !0
  );
}

const b6 = 0.35,
  t1 = 0.6,
  rW = 0.02;

function lW(n, t, e) {
  const s = t.rt,
    i = n.nav,
    a = -s.dirY,
    o = s.dirX;
  return i.withNoPoop(noPoopUnit(t), () => {
    const r = i.clearanceAt(t.pos.x, t.pos.y),
      l = i.clearanceAt(t.pos.x + a * t1, t.pos.y + o * t1),
      c = i.clearanceAt(t.pos.x - a * t1, t.pos.y - o * t1);
    if (Math.max(l, c) - r < rW) return !1;
    const f = l >= c ? e : -e;
    return i.moveWithCollision(t.pos, a * f, o * f, s.navR);
  });
}

function cW(n, t, e) {
  const s = t.rt;
  if (s.moveMode === Jh) {
    const i = t.stats.moveSpeed * e,
      a = t.pos.x,
      o = t.pos.y,
      tr = s.dbTurnRate || 0,
      phaseW = tdCanPhaseWalls(t);
    let mx = s.dirX,
      my0 = s.dirY,
      turnSlow = 1;
    if (tr > 0) {
      const want = Math.atan2(s.dirY, s.dirX);
      if (t.heroId === "thunderdragon") {
        const angDiff = tdSteerSmooth(t, want, tr, e);
        turnSlow = 1 - 0.34 * Math.min(1, angDiff / Math.PI);
      } else {
        t.facing = dbSteerAngle(t.facing, want, tr * e);
      }
      mx = Math.cos(t.facing);
      my0 = Math.sin(t.facing);
    } else {
      t.facing = Math.atan2(s.dirY, s.dirX);
    }
    phaseW ? tdMovePhaseWalls(n, t, mx * i * turnSlow, my0 * i * turnSlow) : n.nav.withNoPoop(noPoopUnit(t), () => n.nav.moveWithCollision(t.pos, mx * i * turnSlow, my0 * i * turnSlow, s.navR));
    const r = t.pos.x - a,
      l = t.pos.y - o,
      c = r * r + l * l;
    (c > 1e-10 && (s.moved = !0), !phaseW && c < i * i * b6 * b6 && tr <= 0 && lW(n, t, i) && (s.moved = !0));
  } else
    s.moveMode === Fm &&
      (s.path === null && Ph(n, t, s.goalX, s.goalY, !1), Yk(n, t, e) || (s.moveMode = Qh));
}

function dy(n, t, e, s, i) {
  const a = t.rt,
    o = n.state.time,
    r = e - a.goalX,
    l = s - a.goalY,
    c = o - a.pathTime,
    f = a.path;
  if (f === null) {
    if (c < 0) return;
    if (c < v6) {
      if (t.kind === "hero" || tdCanPhaseWalls(t)) Ph(n, t, e, s, !1);
      else if (n.nav.withNoPoop(noPoopUnit(t), () => n.nav.segmentFree(t.pos.x, t.pos.y, e, s, a.navR)))
        ((a.goalX = e), (a.goalY = s), (a.path = [{ x: e, y: s }]), (a.pathIdx = 0), (a.stuck = 0));
      else return;
    } else Ph(n, t, e, s, !1);
  } else
    c > 2 || (c >= v6 && r * r + l * l > y6 * y6)
      ? Ph(n, t, e, s, !1)
      : f.length === 1 && a.pathIdx === 0 && ((f[0].x = e), (f[0].y = s));
  Yk(n, t, i);
}

function Kk(n, t, e, s, i) {
  const a = e - t.pos.x,
    o = s - t.pos.y,
    r = Math.hypot(a, o);
  if (r < 0.05) return !1;
  const l = Math.min(r, t.stats.moveSpeed * i),
    c = t.pos.x,
    f = t.pos.y;
  tdCanPhaseWalls(t)
    ? tdMovePhaseWalls(n, t, (a / r) * l, (o / r) * l)
    : n.nav.withNoPoop(noPoopUnit(t), () => n.nav.moveWithCollision(t.pos, (a / r) * l, (o / r) * l, t.rt.navR));
  const d = t.pos.x - c,
    h = t.pos.y - f;
  return d * d + h * h > 1e-10 ? ((t.facing = Math.atan2(o, a)), (t.rt.moved = !0), !0) : !1;
}

function hy(n, t, e, s) {
  const i = t.rt;
  return (
    n.nav.withNoPoop(noPoopUnit(t), () => n.nav.nearestFree(e, s, i.navR, t.pos, fy)),
    (t.prevPos.x = t.pos.x),
    (t.prevPos.y = t.pos.y),
    (i.path = null),
    (i.pathTime = -999),
    i.moveMode === Fm && (i.moveMode = Qh),
    n.grid.rebuild(n.units),
    t.pos
  );
}

function uy(n, t) {
  return {
    mode: t,
    dirX: 1,
    dirY: 0,
    speed: 0,
    left: 0,
    fromX: 0,
    fromY: 0,
    toX: 0,
    toY: 0,
    t: 0,
    dur: 0,
    startTime: n.state.time,
    ignoreWalls: !1,
    hitRadius: -1,
    filter: null,
    hitIds: [],
    onHit: null,
    onEnd: null,
    anim: null,
  };
}

function Zk(n, t, e, s) {
  const i = t.rt;
  i.dash === e &&
    ((i.dash = null),
    e.ignoreWalls &&
      n.nav.withNoPoop(noPoopUnit(t), () => {
        !n.nav.isFree(t.pos.x, t.pos.y, i.navR - 0.05) &&
          n.nav.nearestFree(t.pos.x, t.pos.y, i.navR, t.pos, fy);
      }),
    e.onEnd && e.onEnd(s));
}

function iu(n, t, e = "interrupted") {
  const s = t.rt.dash;
  s && Zk(n, t, s, e);
}

const i5 = [];

function py(n, t, e) {
  const s = t.rt,
    i = s.dash;
  if (!i) return;
  const a = t.pos.x,
    o = t.pos.y;
  let r = null;
  if (i.mode === "leap") {
    i.t += e;
    const l = i.t >= i.dur ? 1 : i.t / i.dur;
    ((t.pos.x = i.fromX + (i.toX - i.fromX) * l),
      (t.pos.y = i.fromY + (i.toY - i.fromY) * l),
      l >= 1 && (r = "arrived"));
  } else {
    const l = Math.min(i.left, i.speed * e);
    (i.ignoreWalls
      ? ((t.pos.x += i.dirX * l), (t.pos.y += i.dirY * l))
      : n.nav.withNoPoop(noPoopUnit(t), () => n.nav.moveStraight(t.pos, i.dirX, i.dirY, l, s.navR)) < l - 1e-4 && (r = "wall"),
      (i.left -= l),
      !r && i.left <= 1e-6 && (r = "arrived"));
  }
  if (i.onHit && i.hitRadius >= 0) {
    const l = (a + t.pos.x) * 0.5,
      c = (o + t.pos.y) * 0.5,
      f = Math.hypot(t.pos.x - a, t.pos.y - o) * 0.5,
      h = n.grid.query(l, c, f + i.hitRadius, i5) > 0 ? i5.slice() : i5;
    for (let u = 0; u < h.length; u++) {
      const m = h[u];
      if (m === t || !m.alive || i.hitIds.indexOf(m.id) >= 0 || (i.filter && !i.filter(m))) continue;
      const x = i.hitRadius + m.radius;
      if (Fk(m.pos.x, m.pos.y, a, o, t.pos.x, t.pos.y) > x * x) continue;
      i.hitIds.push(m.id);
      const p = i.onHit(m);
      if (s.dash !== i) return;
      if (p === !0) {
        r = "hit";
        break;
      }
    }
  }
  r && Zk(n, t, i, r);
}

const _6 = [];

function w6(n) {
  if (!n.alive || n.kind === "tower" || n.kind === "core" || n.rt.dash !== null) return !1;
  if (n.summon?.isWard || n.summon?.tdMini || (n.summon?.dbBall && n.summon.dbPhase !== "parked")) return !1;
  for (let i = 0; i < n.buffs.length; i++) {
    const id = n.buffs[i].id;
    if (
      id === "slime_cling" ||
      id === "slime_puddle" ||
      id === "slime_absorbed" ||
      id === "magnet_ult" ||
      id === "magnet_ult_sky" ||
      id === "magnet_ult_victim" ||
      id === "thunderdragon_burrow" ||
      id === "kangaroo_riding"
    )
      return !1;
  }
  return !0;
}

function hW(n) {
  const t = n.units,
    e = n.grid;
  for (let i = 0; i < t.length; i++) {
    const a = t[i];
    if (!w6(a)) continue;
    const o = e.query(a.pos.x, a.pos.y, a.radius, _6);
    for (let r = 0; r < o; r++) {
      const l = _6[r];
      if (l.id <= a.id || !w6(l)) continue;
      const c = a.rt.weight,
        f = l.rt.weight;
      if (c === 0 && f === 0) continue;
      let d = a.pos.x - l.pos.x,
        h = a.pos.y - l.pos.y;
      const u = (a.radius + l.radius) * sW,
        m = d * d + h * h;
      if (m >= u * u) continue;
      let x = Math.sqrt(m);
      if (x < 1e-4) {
        const k = (a.id * 2.399963 + l.id) % (Math.PI * 2);
        ((d = Math.cos(k)), (h = Math.sin(k)), (x = 1));
      }
      const p = (u - x) * iW,
        g = c === 0 ? 0 : f === 0 ? 1 : f / (c + f),
        y = f === 0 ? 0 : c === 0 ? 1 : c / (c + f),
        v = d / x,
        _ = h / x;
      ((a.rt.pushX += v * p * g),
        (a.rt.pushY += _ * p * g),
        (l.rt.pushX -= v * p * y),
        (l.rt.pushY -= _ * p * y));
    }
  }
  const s = n.nav;
  for (let i = 0; i < t.length; i++) {
    const a = t[i],
      o = a.rt;
    if (o.pushX === 0 && o.pushY === 0) continue;
    let r = o.pushX,
      l = o.pushY;
    if (((o.pushX = 0), (o.pushY = 0), !a.alive)) continue;
    const c = Math.hypot(r, l);
    (c > s5 && ((r = (r / c) * s5), (l = (l / c) * s5)),
      s.withNoPoop(noPoopUnit(a), () => s.moveWithCollision(a.pos, r, l, o.navR)));
  }
}

const uW = 2.5,
  pW = 1.2,
  mW = 0.4,
  M6 = 0.8,
  pe = {
    hp: 0,
    mana: 0,
    ad: 0,
    ap: 0,
    apPct: 0,
    armor: 0,
    mr: 0,
    asPct: 0,
    moveFlat: 0,
    movePct: 0,
    slow: 0,
    slowResist: 0,
    cdr: 0,
    lifesteal: 0,
    crit: 0,
    critDmg: 0,
    armorPen: 0,
    magicPen: 0,
    hpRegen: 0,
    manaRegen: 0,
    adPct: 0,
    hpPct: 0,
    // 哑铃：最大生命的百分比换成物攻
    hpToAdPct: 0,
    // 护盾效率 / 治疗加成 / 技能吸血 / 韧性
    shieldPower: 0,
    healPower: 0,
    spellVamp: 0,
    tenacity: 0,
    attackRange: 0,
    armorShred: 0,
    mrShred: 0,
    ultCdr: 0,
  };

function gW() {
  ((pe.hp = 0),
    (pe.mana = 0),
    (pe.ad = 0),
    (pe.ap = 0),
    (pe.apPct = 0),
    (pe.armor = 0),
    (pe.mr = 0),
    (pe.asPct = 0),
    (pe.moveFlat = 0),
    (pe.movePct = 0),
    (pe.slow = 0),
    (pe.slowResist = 0),
    (pe.cdr = 0),
    (pe.lifesteal = 0),
    (pe.crit = 0),
    (pe.critDmg = 0),
    (pe.armorPen = 0),
    (pe.magicPen = 0),
    (pe.hpRegen = 0),
    (pe.manaRegen = 0),
    // 按最大生命/法力的百分比回复（消耗品的"每秒回 X%"走这里，和定值回复分开累加）
    (pe.hpRegenPct = 0),
    (pe.manaRegenPct = 0),
    (pe.adPct = 0),
    (pe.hpPct = 0),
    (pe.hpToAdPct = 0),
    (pe.shieldPower = 0),
    (pe.healPower = 0),
    (pe.spellVamp = 0),
    (pe.tenacity = 0),
    (pe.attackRange = 0),
    (pe.armorShred = 0),
    (pe.mrShred = 0),
    (pe.ultCdr = 0));
}
export { RV, Qh, Jh, ry, N3, h6, G0, F3, Ok, CV, LV, NV, Oi, ly, Wk, tu, BV, ql, HV, jk, em, createFogState, x6, jV, eu, qV, Zo, Xk, XV, KV, ZV, createSummonUnit, QV, JV, tW, Ss, cy, Ui, fy, Bm, Hl, aW, oW, cW, dy, Kk, hy, uy, iu, py, hW, uW, pW, mW, M6, pe, gW };
