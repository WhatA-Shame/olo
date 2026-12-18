// 43-data-3.js — data｜151 个顶层语句｜67KB
// 对应 game.pretty.js 第 80196–82715 行
// 关键内容：
//   Hm                    interrupted
//   fW                    interrupted
//   dW                    airborne
//   _o                    slow
//   D0                    gold
//   bW                    levelUp
//
// 由 tools/split.mjs 自动生成；手改后若重新生成会被覆盖。
import { K6, Qd, Xm, Y6, Z6, eo, rn, ui, v0, va, wS, yn, yr } from './01-audio.js';
import { Nh, Se, ea, eh, f5, lm } from './02-data.js';
import { xo } from './18-core.js';
import { SHOP_BAY_R, baseShopBayCapsuleDist } from './21-core-4.js';
import { Yh, ln } from './33-data-2.js';
import { $f, Gf, Sk, Tk, zm, getHeroItemCost, findAutoTradeIn } from './39-ui-7.js';
import { $a, Ck } from './40-ui-8.js';
import { Fk, iy } from './41-ai.js';
import { BV, Bm, CV, F3, G0, HV, Hl, Jh, Kk, LV, M6, N3, Oi, Ok, Qh, Ss, Ui, Wk, Xk, ZV, Zo, aW, cW, createSummonUnit, cy, dy, em, eu, fy, gW, h6, hy, iu, jk, ly, mW, oW, pW, pe, py, ry, tW, tu, uW, uy } from './42-ai-2.js';
import { screenFx } from './54-screen-fx.js';
import { castSurrenderVote, onSurrenderHeroKill, startSurrenderVote } from './60-surrender.js';
import { computeHeroKillGold, recomputeAllBounties } from './63-bounty-mvp.js';
import { onHeroLevelUpSkill, setHeroSkillMode, upgradeHeroSkill } from './64-skill-quickbuy.js';
import { getTeamBase, isJungleFfa, onMinigameHeroKill, onMinigameMonsterDamage, onMinigameMonsterKill, triggerAiEmote } from './65-minigames.js';
import { doesItemMatchPandaRule, doesMonsterMatchPandaRule, getAttackOption, getBuyOption, getEnemyLockedPandaRules, getPandaBushOption, upsertPandaRule } from './panda-rules.js';

function Hm(n, t, e) {
  if (!t.alive) return !1;
  const s = t.rt;
  (s.dash && iu(n, t, "interrupted"), Ga(t));
  let i = e.dir.x,
    a = e.dir.y;
  const o = Math.hypot(i, a);
  o < 1e-6 ? ((i = Math.cos(t.facing)), (a = Math.sin(t.facing))) : ((i /= o), (a /= o));
  const r = uy(n, "dash");
  return (
    (r.dirX = i),
    (r.dirY = a),
    (r.speed = Math.max(0.1, e.speed)),
    (r.left = Math.max(0, e.distance)),
    (r.dur = r.left / r.speed),
    (r.ignoreWalls = e.ignoreWalls === !0),
    (r.hitRadius = e.onHit ? (e.hitRadius ?? t.radius) : -1),
    (r.filter = e.filter ?? null),
    (r.onHit = e.onHit ?? null),
    (r.onEnd = e.onEnd ?? null),
    (r.anim = e.anim === void 0 ? "dash" : e.anim),
    (s.dash = r),
    (s.path = null),
    (t.facing = Math.atan2(a, i)),
    !0
  );
}

function fW(n, t, e, s, i, a) {
  if (!t.alive) return !1;
  const o = t.rt;
  (o.dash && iu(n, t, "interrupted"), Ga(t));
  const r = { x: t.pos.x, y: t.pos.y };
  n.nav.nearestFree(e, s, o.navR, r, fy);
  const l = uy(n, "leap");
  return (
    (l.fromX = t.pos.x),
    (l.fromY = t.pos.y),
    (l.toX = r.x),
    (l.toY = r.y),
    (l.dur = Math.max(0.05, i)),
    (l.ignoreWalls = !0),
    (l.onEnd = a ?? null),
    (l.anim = "leap"),
    (o.dash = l),
    (o.path = null),
    Bm(t, r.x, r.y),
    !0
  );
}

function dW(n, t, e, s, i, a, onEnd = null) {
  if (!t.alive || t.rt.weight === 0 || iS(t, "airborne") || Ba(t, "slime_cling")) return !1;
  const o = Math.hypot(e, s);
  if (o < 1e-6 || i <= 0) return !1;
  const r = t.rt;
  (r.dash && iu(n, t, "interrupted"), Ga(t));
  const l = uy(n, "forced");
  return (
    (l.dirX = e / o),
    (l.dirY = s / o),
    (l.speed = Math.max(0.1, a)),
    (l.left = i),
    (l.dur = i / l.speed),
    (l.onEnd = onEnd),
    (r.dash = l),
    (r.path = null),
    !0
  );
}

function _o(n, t) {
  gW();
  const e = t.rt;
  let s = !1,
    i = !1;
  const a = t.buffs;
  for (let f = 0; f < a.length; f++) {
    const d = a[f];
    switch (d.id) {
      case "slow":
        d.value > pe.slow && (pe.slow = d.value);
        break;
      case "haste":
        pe.movePct += d.value;
        break;
      case "attack_speed":
        pe.asPct += d.value;
        break;
      // 消耗品的持续增益：都是"加多少"的绝对值，和装备属性同一个出口累加
      case "ad_up":
        pe.ad += d.value;
        break;
      case "ap_up":
        pe.ap += d.value;
        break;
      case "armor_up":
        pe.armor += d.value;
        break;
      case "mr_up":
        pe.mr += d.value;
        break;
      // 每秒回复按最大值的比例算，不是定值
      case "hp_regen":
        pe.hpRegenPct += d.value;
        break;
      case "mana_regen":
        pe.manaRegenPct += d.value;
        break;
      case "skate_rush":
        pe.movePct += d.value;
        break;
      case "scallion_shred":
        pe.armorShred += d.value * d.stacks;
        break;
      case "item_armor_shred":
        pe.armorShred += d.value * d.stacks;
        break;
      case "item_mr_shred":
        pe.mrShred += d.value;
        break;
      case "item_vamp_stack":
        pe.ap += d.value * d.stacks;
        pe.spellVamp += (d.value >= 10 ? 0.015 : 0.01) * d.stacks;
        break;
      case "item_shield_buff":
        pe.armor += d.value;
        pe.mr += d.value;
        break;
      case "maggot_aura":
        pe.asPct += d.value * d.stacks;
        break;
      case "doll_overclock":
        pe.movePct += 0.32;
        pe.asPct += 0.55;
        break;
      case "doll_mega_overdrive":
        pe.movePct += 0.04 * d.stacks;
        pe.asPct += 0.12 * d.stacks;
        break;
      case "dungbeetle_pushing":
        pe.movePct += d.value;
        break;
      case "dungbeetle_pickup_slow":
        d.value > pe.slow && (pe.slow = d.value);
        break;
      case "dungbeetle_ult":
        pe.movePct += d.value;
        pe.slowResist = 1;
        break;
      case "frost_insight":
        s = !0;
        break;
      case "star_blessing":
        i = !0;
        break;
      default: {
        const _bfn = HERO_BUFF_STATS.get(d.id);
        if (_bfn) _bfn(d, pe, t);
        break;
      }
    }
  }
  if (t.kind === "hero") {
    t.h.baseLevel !== t.level && ((e.base = f5(t.h.def, t.level)), (t.h.baseLevel = t.level));
    for (let d = 0; d < t.items.length; d++) {
      const h = t.items[d];
      if (!h) continue;
      const u = ln[h].stats;
      ((pe.hp += u.hp ?? 0),
        (pe.mana += u.mana ?? 0),
        (pe.ad += u.ad ?? 0),
        (pe.ap += u.ap ?? 0),
        (pe.apPct += u.apPct ?? 0),
        (pe.armor += u.armor ?? 0),
        (pe.mr += u.mr ?? 0),
        (pe.asPct += u.attackSpeedPct ?? 0),
        (pe.moveFlat += u.moveSpeed ?? 0),
        (pe.cdr += u.cdr ?? 0),
        (pe.lifesteal += u.lifesteal ?? 0),
        (pe.crit += u.critChance ?? 0),
        (pe.critDmg += u.critDamage ?? 0),
        (pe.armorPen += u.armorPen ?? 0),
        (pe.magicPen += u.magicPen ?? 0),
        (pe.hpRegen += u.hpRegen ?? 0),
        (pe.manaRegen += u.manaRegen ?? 0),
        (pe.hpToAdPct += u.hpToAdPct ?? 0),
        (pe.shieldPower += u.shieldPower ?? 0),
        (pe.healPower += u.healPower ?? 0),
        (pe.spellVamp += u.spellVamp ?? 0),
        (pe.tenacity += u.tenacity ?? 0));
    }
    s && (pe.cdr += yn.frostCdr);
    const f = t.h.hooks;
    for (let d = 0; d < f.length; d++) {
      const h = f[d].statMods;
      h && h.call(f[d], n, t, pe);
    }
  } else
    t.kind === "minion" &&
      !t.summon &&
      n.state.teams[t.team].blessingLeft > 0 &&
      ((pe.hpPct += yn.blessingMinionBoost), (pe.adPct += yn.blessingMinionBoost));
  const o = e.base,
    r = t.stats,
    l = r.maxHp,
    c = r.maxMana;
  if (
    ((r.maxHp = (o.maxHp + pe.hp) * (1 + pe.hpPct)),
    (r.maxMana = o.maxMana + pe.mana),
    // 哑铃：最大生命的一部分直接换成物攻（先算 maxHp，再算 ad，顺序不能反）
    (r.ad = (o.ad + pe.ad + r.maxHp * pe.hpToAdPct) * (1 + pe.adPct)),
    (r.ap = (o.ap + pe.ap) * (1 + pe.apPct)),
    (r.armor = Math.max(0, (o.armor + pe.armor) * Math.max(0.2, 1 - pe.armorShred))),
    (r.mr = Math.max(0, (o.mr + pe.mr) * Math.max(0.2, 1 - pe.mrShred))),
    (r.attackSpeed = Math.min(uW, o.attackSpeed * Math.max(0.2, 1 + pe.asPct))),
    o.moveSpeed > 0)
  ) {
    const f = pe.slowResist < 0 ? 0 : pe.slowResist > 1 ? 1 : pe.slowResist,
      d = Math.min(0.9, pe.slow * (1 - f));
    r.moveSpeed = Math.max(pW, (o.moveSpeed + pe.moveFlat) * Math.max(0.1, 1 + pe.movePct) * (1 - d));
  } else r.moveSpeed = 0;
  ((r.attackRange = o.attackRange + pe.attackRange),
    (r.cdr = Math.min(mW, o.cdr + pe.cdr)),
    (r.ultCdr = Math.min(0.4, pe.ultCdr)),
    (r.lifesteal = o.lifesteal + pe.lifesteal),
    (r.critChance = Math.min(1, o.critChance + pe.crit)),
    (r.critDamage = o.critDamage + pe.critDmg),
    (r.armorPen = Math.min(M6, o.armorPen + pe.armorPen)),
    (r.magicPen = Math.min(M6, o.magicPen + pe.magicPen)),
    (r.hpRegen = o.hpRegen + pe.hpRegen + r.maxHp * (pe.hpRegenPct + (i ? yn.blessingRegen : 0))),
    (r.manaRegen = o.manaRegen + pe.manaRegen + r.maxMana * (pe.manaRegenPct + (s ? yn.frostManaRegen : 0))),
    // 护盾效率 / 治疗加成 / 技能吸血 / 韧性
    (r.shieldPower = (o.shieldPower ?? 0) + pe.shieldPower),
    (r.healPower = (o.healPower ?? 0) + pe.healPower),
    (r.spellVamp = (o.spellVamp ?? 0) + pe.spellVamp),
    (r.tenacity = Math.min(0.6, (o.tenacity ?? 0) + pe.tenacity)));
  if (t.kind === "hero" && t.heroId === "skeleton" && t.skel) {
    const pv = Se.skeleton.passive.values,
      hBonus = Math.min(pv.headBonusMax, pv.headBonusBase + Math.max(0, (t.level || 1) - 1) * pv.headBonusPerLv),
      newCap = Math.max(1, (r.maxHp - hBonus) * 0.25),
      newHeadCap = newCap + hBonus;
    if (t.alive && t.skel.cap > 0) {
      const prevCap = t.skel.cap,
        prevHeadCap = t.skel.headCap || prevCap,
        delta = newCap - prevCap,
        headDelta = newHeadCap - prevHeadCap;
      if (t.skel.head > 0) {
        t.skel.head = headDelta > 0 ? Math.min(newHeadCap, t.skel.head + headDelta) : Math.min(newHeadCap, t.skel.head);
      }
      for (const pk of ["body", "arm", "leg"]) {
        if (t.skel[pk] > 0) {
          t.skel[pk] = delta > 0 ? Math.min(newCap, t.skel[pk] + delta) : Math.min(newCap, t.skel[pk]);
        }
      }
      t.skel.cap = newCap;
      t.skel.headCap = newHeadCap;
      t.hp = t.skel.head + t.skel.body + t.skel.arm + t.skel.leg;
    } else {
      t.skel.cap = newCap;
      t.skel.headCap = newHeadCap;
    }
    t.alive && r.maxMana > c && (t.mana += r.maxMana - c);
    t.hp > r.maxHp && (t.hp = r.maxHp);
    t.mana > r.maxMana && (t.mana = r.maxMana);
  } else {
    (t.alive && (r.maxHp > l && (t.hp += r.maxHp - l), r.maxMana > c && (t.mana += r.maxMana - c)),
      t.hp > r.maxHp && (t.hp = r.maxHp),
      t.mana > r.maxMana && (t.mana = r.maxMana));
  }
}

const k6 = 0.2,
  xW = 40,
  yW = ["s1", "s2", "ult"];

function D0(n, t, e, s, i, a = !1) {
  const o = Math.round(e);
  o <= 0 ||
    ((t.gold += o),
    (t.goldEarned += o),
    (n.state.teams[t.team].gold += o),
    a || n.emit({ type: "gold", unitId: t.id, amount: o, pos: { x: i.x, y: i.y }, reason: s }));
}

function vW(n) {
  onHeroLevelUpSkill(n);
}

function bW(n, t) {
  (t.level++,
    (t.xpToNext = Z6(t.level)),
    _o(n, t),
    t.alive &&
      (t.heroId === "skeleton" && t.skel
        ? gy(n, t, t, (t.stats.maxHp - t.hp) * k6, !0)
        : (t.hp += (t.stats.maxHp - t.hp) * k6),
      (t.mana += (t.stats.maxMana - t.mana) * k6)),
    vW(t),
    n.emit({ type: "levelUp", unitId: t.id, level: t.level }),
    n.fx("level_up", t.pos, t.team, { unitId: t.id }));
}

function nm(n, t, e) {
  if (!(t.level >= eh || !(e > 0))) {
    for (t.xp += e; t.level < eh && t.xp >= t.xpToNext;) ((t.xp -= t.xpToNext), bW(n, t));
    t.level >= eh && ((t.xp = 0), (t.xpToNext = 0));
  }
}

const Qk = (n) => va.xpShare[Math.min(n, va.xpShare.length) - 1];

function _W(n, t, e) {
  if (e && e.kind === "hero" && e.team !== t.team) return e;
  let s = null,
    i = n.state.time - va.assistWindow;
  for (const [a, o] of t.h.damagers) {
    if (o < i) continue;
    const r = n.byId.get(a);
    r && r.kind === "hero" && r.team !== t.team && ((s = r), (i = o));
  }
  return s;
}

function wW(n, t, e, s) {
  const i = n.state,
    a = i.time,
    o = va;
  let c = 0,
    f = !1,
    d = !1,
    h = 0,
    u = 0;
  const l = [];
  for (const [y, v] of t.h.damagers) {
    if (a - v > o.assistWindow) continue;
    const _ = n.byId.get(y);
    _ && _.kind === "hero" && _ !== e && _.team !== t.team && l.push(_);
  }
  t.h.damagers.clear();
  t.h._pandaWantedRules = null;
  t.h._pandaWantedReason = null;
  t.h._pandaWantedStacks = 0;
  t.h._pandaWantedBy = -1;
  if (e) {
    const isFb = !n.firstBlood;
    const kg = computeHeroKillGold(n, t, e, isFb);
    c = kg.total;
    if (isFb) ((n.firstBlood = !0), (f = !0));
    d = kg.shutdown;
    const y = e.h;
    if (
      (e.kills++,
      e.streak++,
      (u = e.streak),
      (y.multiKill = a - y.lastKillTime <= o.multiKillWindow ? Math.min(5, y.multiKill + 1) : 1),
      (y.lastKillTime = a),
      (y.deathStreak = 0),
      (h = y.multiKill),
      i.teams[e.team] && i.teams[e.team].kills++,
      D0(n, e, c, "kill", t.pos),
      l.length > 0)
    ) {
      const v = (kg.base * o.assistRatio) / l.length;
      for (const _ of l) (_.assists++, (_.h.deathStreak = Math.max(0, (_.h.deathStreak || 0) - 1)), D0(n, _, v, "assist", t.pos));
    }
  }
  (t.deaths++, (t.streak = 0), (t.bounty = 0), (t.h.bountyResetGold = t.goldEarned), (t.respawnIn = wS(t.level, a)), (t.h.atkOrder = !1), (t.h.pendingCast = null));
  t.h.deathStreak++;
  recomputeAllBounties(n);
  onMinigameHeroKill(n, t, e, xS);
  // 敌方 AI 击杀人类玩家后，若附近安全则直接按 Ctrl+1~4 原生互动表情亮动作
  if (e && e.h?.controller && !t.h?.controller) {
    triggerAiEmote(n, e, "kill_player", { force: !0, holdSec: 1.35 });
  }
  const m = o.shareRadius * o.shareRadius,
    x = [];
  e && x.push(e);
  for (const y of l) x.push(y);
  for (const y of n.heroes) {
    if (y.team === t.team || !y.alive || x.indexOf(y) >= 0) continue;
    const v = y.pos.x - t.pos.x,
      _ = y.pos.y - t.pos.y;
    v * v + _ * _ <= m && x.push(y);
  }
  if (x.length > 0) {
    const y = (o.killXp + o.killXpPerLevel * t.level) * Qk(x.length);
    for (const v of x) nm(n, v, y);
  }
  n.emit({
    type: "heroKill",
    victimId: t.id,
    killerId: e ? e.id : s ? s.id : -1,
    assistIds: l.map((y) => y.id),
    multiKill: h,
    streak: u,
    firstBlood: f,
    shutdown: d,
    bounty: c,
  });
  for (const y of t.h.hooks) y.onDeath && y.onDeath(n, t, e ?? s);
  if (e)
    for (const y of e.h.hooks) (y.onKill && y.onKill(n, e, t), y.onTakedown && y.onTakedown(n, e, t, !0));
  for (const y of l) for (const v of y.h.hooks) v.onTakedown && v.onTakedown(n, y, t, !1);
  const p = t.team === 0 ? 1 : 0;
  if (e) {
    let y = null;
    (f
      ? (y = "first_blood")
      : h >= 5
        ? (y = "penta_kill")
        : h === 4
          ? (y = "quadra_kill")
          : h === 3
            ? (y = "triple_kill")
            : h === 2
              ? (y = "double_kill")
              : d
                ? (y = "shutdown")
                : u >= 7
                  ? (y = "legendary")
                  : u === 5
                    ? (y = "unstoppable")
                    : u === 3 && (y = "killing_spree"),
      y && n.emit({ type: "announce", key: y, team: e.team, unitId: e.id, victimId: t.id }));
  }
  let g = !1;
  for (const y of n.heroes) y.team === t.team && y.alive && (g = !0);
  !isJungleFfa(n) && !g && n.emit({ type: "announce", key: "ace", team: p, unitId: e ? e.id : void 0 });
  !isJungleFfa(n) && onSurrenderHeroKill(n, t, e, l);
}

function MW(n, t, e) {
  if (t.summon) {
    const a = e && e.kind === "hero" && e.team !== t.team ? e : null,
      bounty = t.summon.bounty ?? 15;
    if (a && bounty > 0) {
      (D0(n, a, bounty, "lasthit", t.pos),
        n.fx("gold_gain", t.pos, a.team, { unitId: a.id, value: bounty }));
    }
    t.summon.onDeath && t.summon.onDeath(n, t, e);
    return;
  }
  const s = Y6[t.minionType],
    i = va,
    a = e && e.kind === "hero" && e.team !== t.team ? e : null;
  if (a) {
    a.cs++;
    if (a.items.includes("begging_bowl")) {
      a.rt.bowlStacks = (a.rt.bowlStacks || 0) + s.gold;
      n.fx("buff_gain", a.pos, a.team, { unitId: a.id });
    } else {
      (D0(n, a, s.gold, "lasthit", t.pos),
        n.fx("gold_gain", t.pos, a.team, { unitId: a.id, value: s.gold }));
    }
    for (const l of a.h.hooks) l.onKill && l.onKill(n, a, t);
  }
  const o = i.shareRadius * i.shareRadius,
    r = [];
  a && r.push(a);
  for (const l of n.heroes) {
    if (l.team === t.team || !l.alive || l === a) continue;
    const c = l.pos.x - t.pos.x,
      f = l.pos.y - t.pos.y;
    c * c + f * f > o || (r.push(l), D0(n, l, s.gold * i.proximityGoldRatio, "passive", t.pos));
  }
  if (r.length > 0) {
    const l = s.xp * Qk(r.length);
    for (const c of r) nm(n, c, l);
  }
}

const kW = 0.25,
  SW = 0.05,
  TW = 3,
  EW = 2.5;

function AW(n) {
  for (const t of n.map.camps) n.camps.push({ def: t, members: [], respawnAt: t.firstSpawn, spawnCount: 0 });
}

function RW(n, t) {
  const e = t.def;
  t.spawnCount = (t.spawnCount || 0) + 1;
  for (let s = 0; s < e.spawns.length; s++) {
    const i = tW(n, t, s);
    (t.members.push(i), n.addUnit(i));
  }
  (n.emit({
    type: "monsterSpawn",
    campId: e.id,
    monsterType: e.monsterType,
    pos: { x: e.pos.x, y: e.pos.y },
  }),
    rn[e.monsterType].epic && n.emit({ type: "announce", key: "epic_spawn", team: 2 }));
}

function CW(n) {
  const t = n.state.time,
    e = n.state.camps;
  for (let s = 0; s < n.camps.length; s++) {
    const i = n.camps[s];
    i.members.length === 0 && !n.opts.noCamps && t + 1e-9 >= i.respawnAt && RW(n, i);
    const a = i.members.length > 0;
    ((e[s].alive = a), (e[s].respawnIn = a ? 0 : Math.max(0, i.respawnAt - t)));
  }
}

const S6 = [],
  INV_SQRT2 = Math.SQRT1_2;

function earlyMatchScale(timeSec) {
  return 0.67 + 0.33 * Math.min(1, Math.max(0, (timeSec || 0) / 600));
}

const MGP = Se.maggot.passive.values,
  MG_TIER_R = [0, 1.05, 1.55, 2.15],
  MG_TIER_OBSR = [0, 0.85, 1.32, 1.88],
  MG_TIER_DUR = [0, MGP.smallDur, MGP.medDur, MGP.largeDur],
  MG_TIER_VIS = ["", "maggot_poop_s", "maggot_poop_m", "maggot_poop_l"],
  MG_TIER_W = [0, 1, 2, 4];

function maggotPoopList(sim) {
  return sim._maggotPoops ?? (sim._maggotPoops = []);
}

function maggotEase(u) {
  const c = Math.max(0, Math.min(1, u));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function maggotRemovePoop(sim, rec) {
  if (!rec || rec.removed) return;
  rec.removed = !0;
  if (rec.hasObs) {
    sim.nav.removeObstacle(rec.obsId);
    rec.hasObs = !1;
  }
  const list = maggotPoopList(sim),
    idx = list.indexOf(rec);
  idx >= 0 && list.splice(idx, 1);
  rec.zone && Xk(sim, rec.zone);
}

function maggotPushUnitsOut(sim, pos, obsR) {
  for (const u of Pr(sim, pos, obsR + 1.35)) {
    if (!u.alive || Ss(u) || u.heroId === "maggot" || u.monsterType === "abyss_drake") continue;
    const ox = u.pos.x - pos.x,
      oy = u.pos.y - pos.y,
      dist = Math.hypot(ox, oy),
      need = obsR + u.radius + 0.18;
    if (dist < need) {
      const nx = dist > 1e-4 ? ox / dist : 1,
        ny = dist > 1e-4 ? oy / dist : 0;
      Xj(sim, u, { x: pos.x + nx * need, y: pos.y + ny * need });
    }
  }
}

function maggotSetObs(sim, rec, active) {
  if (rec.removed) return;
  if (active && !rec.hasObs) {
    sim.nav.addObstacle(rec.obsId, rec.pos.x, rec.pos.y, rec.obsR, "poop");
    rec.hasObs = !0;
    maggotPushUnitsOut(sim, rec.pos, rec.obsR);
  } else if (!active && rec.hasObs) {
    sim.nav.removeObstacle(rec.obsId);
    rec.hasObs = !1;
  }
}

function maggotTryStartMerges(sim, owner) {
  const list = maggotPoopList(sim);
  // 统一粪污自动合成（活蛆 / 粪海狂蛆 / 屎壳郎共用）：
  // 1) 金色大粪污吸收靠近的小粪污刷新时长
  // 2) 两坨小粪污 -> 滑向中点合成一坨中粪污
  // 3) 两坨中粪污 -> 滑向中点合成一坨金色大粪污
  for (let i = 0; i < list.length; i++) {
    const p3 = list[i];
    if (p3.removed || p3.state !== "idle" || p3.tier !== 3) continue;
    for (let j = 0; j < list.length; j++) {
      const p1 = list[j];
      if (p1.removed || p1.state !== "idle" || p1.tier !== 1) continue;
      if (Math.hypot(p3.pos.x - p1.pos.x, p3.pos.y - p1.pos.y) <= p3.radius + p1.radius + 1.85) {
        maggotSetObs(sim, p1, !1);
        p1.state = "merging";
        p1.mergeRole = "absorb_into";
        p1.mergeTarget = p3;
        p1.animT = 0;
        p1.animDur = 0.3;
        p1.startX = p1.pos.x;
        p1.startY = p1.pos.y;
        p1.endX = p3.pos.x;
        p1.endY = p3.pos.y;
        p1.mergeOwner = owner;
      }
    }
  }
  const pairMerge = (tier, nextTier, extraDist, dur) => {
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      if (a.removed || a.state !== "idle" || a.tier !== tier) continue;
      let best = null,
        bestD = 1e9;
      for (let j = i + 1; j < list.length; j++) {
        const b = list[j];
        if (b.removed || b.state !== "idle" || b.tier !== tier) continue;
        const d = Math.hypot(a.pos.x - b.pos.x, a.pos.y - b.pos.y);
        if (d <= a.radius + b.radius + extraDist && d < bestD) {
          bestD = d;
          best = b;
        }
      }
      if (!best) continue;
      const mid = { x: (a.pos.x + best.pos.x) * 0.5, y: (a.pos.y + best.pos.y) * 0.5 };
      sim.nav.withNoPoop(!0, () => sim.nav.nearestFree(mid.x, mid.y, 0.7, mid));
      maggotSetObs(sim, a, !1);
      maggotSetObs(sim, best, !1);
      a.state = "merging";
      a.mergeRole = "primary";
      a.mergePartner = best;
      a.mergeNextTier = nextTier;
      a.mergeOwner = owner;
      a.animT = 0;
      a.animDur = dur;
      a.startX = a.pos.x;
      a.startY = a.pos.y;
      a.endX = mid.x;
      a.endY = mid.y;
      best.state = "merging";
      best.mergeRole = "secondary";
      best.mergePartner = a;
      best.animT = 0;
      best.animDur = dur;
      best.startX = best.pos.x;
      best.startY = best.pos.y;
      best.endX = mid.x;
      best.endY = mid.y;
    }
  };
  pairMerge(1, 2, 1.85, 0.34);
  pairMerge(2, 3, 2.05, 0.38);
}

function maggotUpdatePoops(sim, dt) {
  if (sim._mgPoopLastTick === sim.state.time) return;
  sim._mgPoopLastTick = sim.state.time;
  const list = maggotPoopList(sim);
  let needCheckOwner = null;
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    if (p.removed) continue;
    if (p.state === "sucking") {
      p.animT += dt / p.animDur;
      const caster = sim.byId.get(p.suckOwnerId);
      if (caster && caster.alive) {
        p.endX = caster.pos.x + p.suckOffX;
        p.endY = caster.pos.y + p.suckOffY;
      }
      const k = maggotEase(p.animT);
      p.pos.x = p.startX + (p.endX - p.startX) * k;
      p.pos.y = p.startY + (p.endY - p.startY) * k;
      if (p.zone) {
        p.zone.pos.x = p.pos.x;
        p.zone.pos.y = p.pos.y;
      }
      if (p.animT >= 1) {
        sim.nav.withNoPoop(!0, () => sim.nav.nearestFree(p.pos.x, p.pos.y, 0.7, p.pos));
        if (p.zone) {
          p.zone.pos.x = p.pos.x;
          p.zone.pos.y = p.pos.y;
        }
        p.state = "idle";
        maggotSetObs(sim, p, !0);
        if (caster) needCheckOwner = caster;
      }
    } else if (p.state === "merging") {
      if (p.mergeRole === "absorb_into") {
        const tgt = p.mergeTarget;
        if (!tgt || tgt.removed) {
          p.state = "idle";
          maggotSetObs(sim, p, !0);
          continue;
        }
        p.endX = tgt.pos.x;
        p.endY = tgt.pos.y;
        p.animT += dt / p.animDur;
        const k = maggotEase(p.animT);
        p.pos.x = p.startX + (p.endX - p.startX) * k;
        p.pos.y = p.startY + (p.endY - p.startY) * k;
        if (p.zone) {
          p.zone.pos.x = p.pos.x;
          p.zone.pos.y = p.pos.y;
        }
        if (p.animT >= 1) {
          const own = p.mergeOwner ?? sim.byId.get(p.ownerId);
          maggotRemovePoop(sim, p);
          if (tgt.zone) {
            tgt.zone.timeLeft = MGP.largeDur;
            tgt.zone.duration = MGP.largeDur;
          }
          own && ds(sim, "maggot_poop_merge", tgt.pos, own.team, { unitId: own.id, tier: 3 });
        }
      } else {
        p.animT += dt / p.animDur;
        const k = maggotEase(p.animT);
        p.pos.x = p.startX + (p.endX - p.startX) * k;
        p.pos.y = p.startY + (p.endY - p.startY) * k;
        if (p.zone) {
          p.zone.pos.x = p.pos.x;
          p.zone.pos.y = p.pos.y;
        }
        if (p.mergeRole === "primary" && p.animT >= 1) {
          const partner = p.mergePartner,
            mid = { x: p.endX, y: p.endY },
            nextTier = p.mergeNextTier,
            own = p.mergeOwner ?? sim.byId.get(p.ownerId);
          maggotRemovePoop(sim, partner);
          maggotRemovePoop(sim, p);
          if (own) {
            const mergedFromDrake = !!(p.fromDrake && partner?.fromDrake);
            maggotSpawnPoop(sim, own, mid, nextTier, !0, mergedFromDrake ? { fromDrake: !0 } : null);
            ds(sim, "maggot_poop_merge", mid, own.team, { unitId: own.id, tier: nextTier });
            needCheckOwner = own;
          }
        }
      }
    } else if (p.state === "draining") {
      p.animT = Math.min(1, p.animT + dt / Math.max(0.1, p.animDur || 2));
      const k = p.animT,
        caster = sim.byId.get(p.drainOwnerId);
      if (caster && caster.alive) {
        p.pos.x = p.startX + (caster.pos.x - p.startX) * k * 0.55;
        p.pos.y = p.startY + (caster.pos.y - p.startY) * k * 0.55;
      }
      if (p.zone) {
        p.zone.pos.x = p.pos.x;
        p.zone.pos.y = p.pos.y;
        p.zone.radius = Math.max(0.06, p.radius * (1 - k * 0.94));
      }
    }
  }
  needCheckOwner && maggotTryStartMerges(sim, needCheckOwner);
}

function maggotSpawnPoop(sim, owner, rawPos, tier, skipMerge = !1, opts = null) {
  const t = Math.max(1, Math.min(3, tier | 0)),
    pos = { x: rawPos.x, y: rawPos.y };
  sim.nav.withNoPoop(!0, () => sim.nav.nearestFree(pos.x, pos.y, 0.7, pos));
  const seq = (sim._maggotPoopSeq = (sim._maggotPoopSeq ?? 0) + 1),
    obsId = `mg_poop_${seq}`,
    r = MG_TIER_R[t],
    obsR = MG_TIER_OBSR[t],
    dur = opts?.duration > 0 ? opts.duration : MG_TIER_DUR[t],
    list = maggotPoopList(sim);
  const rec = {
      id: seq,
      ownerId: owner.id,
      team: owner.team,
      fromDrake: !!(opts?.fromDrake || owner?.monsterType === "abyss_drake"),
      tier: t,
      pos: Cs(pos),
      radius: r,
      obsR,
      obsId,
      hasObs: !1,
      state: "idle",
      animT: 0,
      animDur: 0.34,
      startX: pos.x,
      startY: pos.y,
      endX: pos.x,
      endY: pos.y,
      zone: null,
      removed: !1,
    },
    zone = Zo(sim, {
      visual: MG_TIER_VIS[t],
      owner,
      pos,
      radius: r,
      duration: dur,
      tickInterval: 0.05,
      onTick(s) {
        maggotUpdatePoops(s, 0.05);
      },
      onEnd() {
        if (!rec.removed) {
          rec.removed = !0;
          if (rec.hasObs) {
            sim.nav.removeObstacle(obsId);
            rec.hasObs = !1;
          }
          const idx = list.indexOf(rec);
          idx >= 0 && list.splice(idx, 1);
        }
      },
    });
  rec.zone = zone;
  maggotSetObs(sim, rec, !0);
  list.push(rec);
  !skipMerge && maggotTryStartMerges(sim, owner);
  return rec;
}

function clearDrakePoops(sim) {
  const list = maggotPoopList(sim);
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    if (p && !p.removed && p.fromDrake) maggotRemovePoop(sim, p);
  }
}

function spawnDrakePoop(sim, drake, rawPos) {
  const list = maggotPoopList(sim);
  let drakeCount = 0;
  for (let i = 0; i < list.length; i++) if (!list[i].removed && list[i].fromDrake) drakeCount++;
  while (drakeCount >= 12) {
    const idx = list.findIndex((p) => !p.removed && p.fromDrake && p.state === "idle");
    if (idx < 0) break;
    maggotRemovePoop(sim, list[idx]);
    drakeCount--;
  }
  const rec = maggotSpawnPoop(sim, drake, rawPos, 1, !1, { duration: 24, fromDrake: !0 });
  sim.fx("maggot_onhit", rec ? rec.pos : rawPos, 2, { unitId: drake.id });
  return rec;
}

function syncDrakePoopAura(sim, drake) {
  const rad = 13.5;
  let cnt = 0;
  const mList = sim._maggotPoops;
  if (mList) {
    for (let i = 0; i < mList.length; i++) {
      const p = mList[i];
      if (!p.removed && Math.hypot(p.pos.x - drake.pos.x, p.pos.y - drake.pos.y) <= rad) {
        cnt += p.tier === 3 ? 4 : p.tier === 2 ? 2 : 1;
      }
    }
  }
  cnt = Math.min(12, cnt);
  const prev = drake.mon.lastPoopCount || 0;
  if (cnt > 0) {
    const ex = Dh(drake, "maggot_aura");
    if (ex && ex.stacks === cnt) {
      ex.timeLeft = 0.85;
    } else {
      const b = Wn(sim, drake, "maggot_aura", {
        duration: 0.85,
        value: 0.16,
        stacks: cnt,
        maxStacks: 12,
        sourceId: drake.id,
        key: "maggot_aura",
        merge: "replace",
      });
      b && (b.stacks = cnt);
      drake.mon.lastPoopCount = cnt;
      _o(sim, drake);
    }
  } else if (prev > 0 || Ba(drake, "maggot_aura")) {
    Va(sim, drake, "maggot_aura");
    drake.mon.lastPoopCount = 0;
    _o(sim, drake);
  }
}

function pickVictimT2Spot(n, team) {
  const t2s = [];
  for (let i = 0; i < n.map.towers.length; i++) {
    const tw = n.map.towers[i];
    if (tw.team === team && tw.tier === 2) t2s.push(tw);
  }
  const pick = t2s.length > 0 ? t2s[Math.floor(n.rng.next() * t2s.length)] : null,
    base = getTeamBase(n.map, team),
    ft = base ? base.fountain : { x: team === 0 ? -64 : 64, y: team === 0 ? 64 : -64 };
  let tx = pick ? pick.pos.x : ft.x,
    ty = pick ? pick.pos.y : ft.y;
  const dx = ft.x - tx,
    dy0 = ft.y - ty,
    dl = Math.hypot(dx, dy0) || 1;
  tx += (dx / dl) * 2.9;
  ty += (dy0 / dl) * 2.9;
  const out = { x: tx, y: ty };
  n.nav.nearestFree(tx, ty, 1.2, out, fy);
  return out;
}

function startColossusThrow(n, colossus, victim) {
  if (!victim || !victim.alive || victim.invulnerable || victim.rt.untargetable || Ba(victim, "colossus_thrown"))
    return !1;
  Ga(victim);
  Hl(victim);
  victim.rt.dash && iu(n, victim, "interrupted");
  Ba(victim, "recall") && Va(n, victim, "recall");
  const landPos = pickVictimT2Spot(n, victim.team),
    dx = victim.pos.x - colossus.pos.x,
    dy0 = victim.pos.y - colossus.pos.y,
    dl = Math.hypot(dx, dy0) || 1,
    nx = dx / dl,
    ny = dy0 / dl,
    // 面向 (nx, ny) 时，巨人右手方向（模型局部 -X）对应世界 (-ny, nx)
    rx = -ny,
    ry = nx,
    // 抓握三段手部位置与 monster_star_colossus 骨架右手动画精准同步
    grabDur = 0.68,
    p1End = 0.24,
    p2End = 0.56,
    relX = colossus.pos.x + nx * 2.85 + rx * 0.25,
    relY = colossus.pos.y + ny * 2.85 + ry * 0.25,
    relZ = 6.35,
    flyDist = Math.hypot(landPos.x - relX, landPos.y - relY),
    flyDur = Math.max(1.85, Math.min(2.65, 1.45 + flyDist * 0.014)),
    arcH = Math.max(18.5, Math.min(29.5, 13.5 + flyDist * 0.16)),
    totalDur = grabDur + flyDur,
    startX = victim.pos.x,
    startY = victim.pos.y,
    baseFace = Math.atan2(-ny, -nx),
    pVel = (n.rng.next() < 0.5 ? 1 : -1) * (12.5 + n.rng.next() * 4.5),
    rVel = (n.rng.next() < 0.5 ? 1 : -1) * (10.2 + n.rng.next() * 4.5),
    yVel = (n.rng.next() < 0.5 ? 1 : -1) * (9.5 + n.rng.next() * 4.0);
  colossus.facing = Math.atan2(ny, nx);
  colossus.throwGrabId = victim.id;
  colossus.mon.throwCdAt = n.state.time + 35.0;
  eu(n, colossus, "cast_ult", 1.05, !0);
  n.fx("hit_crit", victim.pos, 2, { unitId: colossus.id, targetId: victim.id });
  const sm = (t) => {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
  };
  const buf = {
    id: "colossus_thrown",
    key: "colossus_thrown",
    sourceId: colossus.id,
    duration: totalDur,
    timeLeft: totalDur,
    value: 0,
    stacks: 1,
    maxStacks: 1,
    tickInterval: 0.02,
    tickLeft: 0.02,
    _landed: !1,
    _released: !1,
    onTick(sim, u, b) {
      if (!u.alive) return;
      const el = Math.max(0, totalDur - b.timeLeft);
      if (el < grabDur) {
        u.prevPos.x = u.pos.x;
        u.prevPos.y = u.pos.y;
        if (el < p1End) {
          // 第一段：被巨人探出右手一把攥入掌心
          const k = sm(el / p1End),
            tx = colossus.pos.x + nx * 2.55 + rx * 0.45,
            ty = colossus.pos.y + ny * 2.55 + ry * 0.45;
          u.pos.x = startX + (tx - startX) * k;
          u.pos.y = startY + (ty - startY) * k;
          u.jumpZ = 1.9 * k;
          u.colossusThrowCam = 0.35 * k;
          u.facing = baseFace;
          u.throwPitch = 0.25 * k + Math.sin(el * 26) * 0.1;
          u.throwRoll = Math.sin(el * 21) * 0.22 * k;
        } else if (el < p2End) {
          // 第二段：随巨人拧腰单手高举甩到右肩后上方蓄力
          const k = sm((el - p1End) / (p2End - p1End)),
            arc = Math.sin(k * Math.PI),
            fwd = 2.55 - 3.35 * k,
            rgt = 0.45 + 2.0 * k + 0.45 * arc;
          u.pos.x = colossus.pos.x + nx * fwd + rx * rgt;
          u.pos.y = colossus.pos.y + ny * fwd + ry * rgt;
          u.jumpZ = 1.9 + 3.85 * k + 0.45 * arc;
          u.colossusThrowCam = 0.35 + 0.5 * k;
          u.facing = baseFace - 0.85 * k;
          u.throwPitch = 0.25 + 0.55 * k + Math.sin(el * 28) * 0.14;
          u.throwRoll = 0.35 * k + Math.cos(el * 23) * 0.24;
        } else {
          // 第三段：暴起甩臂加速拉到前上方出手点
          const k = sm((el - p2End) / (grabDur - p2End)),
            fwd = -0.8 + 3.65 * k,
            rgt = 2.45 - 2.2 * k;
          u.pos.x = colossus.pos.x + nx * fwd + rx * rgt;
          u.pos.y = colossus.pos.y + ny * fwd + ry * rgt;
          u.jumpZ = 5.75 + (relZ - 5.75) * k;
          u.colossusThrowCam = 0.85 + 0.15 * k;
          u.facing = baseFace - 0.85 + 1.55 * k;
          u.throwPitch = 0.8 + 0.9 * k;
          u.throwRoll = 0.35 + 0.85 * k;
        }
      } else {
        if (!b._released) {
          b._released = !0;
          colossus.throwGrabId = -1;
          sim.fx("hit_crit", { x: relX, y: relY }, 2, { unitId: colossus.id, targetId: u.id });
        }
        const ft = el - grabDur,
          f = Math.min(1, ft / flyDur);
        u.prevPos.x = u.pos.x;
        u.prevPos.y = u.pos.y;
        // 严格匀速水平 + 恒定重力二次抛物线轨迹
        u.pos.x = relX + (landPos.x - relX) * f;
        u.pos.y = relY + (landPos.y - relY) * f;
        u.jumpZ = Math.max(0, relZ * (1 - f) + 4 * arcH * f * (1 - f));
        u.colossusThrowCam = f < 0.86 ? 1 : Math.max(0, (1 - f) / 0.14);
        // 空中全程三轴混乱自转翻滚
        u.facing = baseFace + 0.7 + yVel * ft + Math.sin(ft * 6.4) * 0.65;
        u.throwPitch = 1.7 + pVel * ft + Math.sin(ft * 7.3) * 0.9;
        u.throwRoll = 1.2 + rVel * ft + Math.cos(ft * 5.9) * 0.95;
      }
    },
    onExpire(sim, u, b) {
      if (b._landed) return;
      b._landed = !0;
      colossus.throwGrabId = -1;
      u.jumpZ = 0;
      u.throwPitch = 0;
      u.throwRoll = 0;
      u.colossusThrowCam = 0;
      if (!u.alive) return;
      u.prevPos.x = landPos.x;
      u.prevPos.y = landPos.y;
      u.pos.x = landPos.x;
      u.pos.y = landPos.y;
      sim.fx("spring_shoes_land", landPos, 2, { unitId: u.id, from: { x: relX, y: relY }, to: landPos });
      sim.fx("hit_crit", landPos, 2, { unitId: colossus.id, targetId: u.id });
      const trueDmg = u.stats.maxHp * 0.15;
      Bo(sim, colossus, u, trueDmg, "true", "skill");
    },
    onRemove(_sim, u) {
      colossus.throwGrabId = -1;
      u.jumpZ = 0;
      u.throwPitch = 0;
      u.throwRoll = 0;
      u.colossusThrowCam = 0;
    },
  };
  victim.buffs.push(buf);
  Vf(victim);
  return !0;
}

function updateGoldClam(n, t, e) {
  const s = t.rt,
    i = t.mon;
  if (s.dash) {
    py(n, t, e);
    return;
  }
  const u = (t.pos.x + t.pos.y) * 0.5,
    lat = (t.pos.y - t.pos.x) * INV_SQRT2,
    absU = Math.abs(u);
  if (i.clamFleeLeft > 0) i.clamFleeLeft = Math.max(0, i.clamFleeLeft - e);
  t.clamFlee = i.clamFleeLeft > 0 ? Math.min(1, i.clamFleeLeft / 2.6) : 0;
  // 经过河道中段后重新解锁折返加钱判定
  if (absU < 12) i.clamTurnArmed = !0;

  // 折返加钱：前期数值减少 33%，随对局时间（10 分钟）平滑回升至全额 110 / 165
  const addBounty = (baseAmt, coinInc) => {
    const scale = earlyMatchScale(n.state.time),
      amt = Math.max(1, Math.round(baseAmt * scale));
    t.goldBounty = (t.goldBounty || Math.round(55 * scale)) + amt;
    t.goldCoins = (t.goldCoins || 1) + coinInc;
    n.fx("gold_gain", t.pos, 2, { unitId: t.id, value: amt });
  };
  // 终点规则：
  //   下路有人 → 游到野区与下路分界线直角点 (55.8, 55.8) 即刻折返 (+110*scale)
  //   下路无人 → 一直游到下路最右下角 / 地图最右下角 (65.4, 65.4) 再折返 (+165*scale)
  //   上路同理：有人则在野区与上路直角点 (-55.8, -55.8) 折返，无人则游到最左上角 (-65.4, -65.4)
  if (i.clamDir > 0) {
    if (i.clamTurnArmed && u >= 55.2 && u < 64.5) {
      let botHero = !1;
      for (let hi = 0; hi < n.heroes.length; hi++) {
        const h = n.heroes[hi];
        if (!h.alive) continue;
        if ((h.pos.x >= 24 && h.pos.y >= 52) || (h.pos.y >= 24 && h.pos.x >= 52)) {
          botHero = !0;
          break;
        }
      }
      if (botHero) {
        i.clamDir = -1;
        i.clamTurnArmed = !1;
        addBounty(110, 2);
      }
    } else if (i.clamTurnArmed && u >= 65.4) {
      i.clamDir = -1;
      i.clamTurnArmed = !1;
      addBounty(165, 3);
    } else if (u >= 66.2) {
      i.clamDir = -1;
    }
  } else {
    if (i.clamTurnArmed && u <= -55.2 && u > -64.5) {
      let topHero = !1;
      for (let hi = 0; hi < n.heroes.length; hi++) {
        const h = n.heroes[hi];
        if (!h.alive) continue;
        if ((h.pos.x <= -24 && h.pos.y <= -52) || (h.pos.y <= -24 && h.pos.x <= -52)) {
          topHero = !0;
          break;
        }
      }
      if (topHero) {
        i.clamDir = 1;
        i.clamTurnArmed = !1;
        addBounty(110, 2);
      }
    } else if (i.clamTurnArmed && u <= -65.4) {
      i.clamDir = 1;
      i.clamTurnArmed = !1;
      addBounty(165, 3);
    } else if (u <= -66.2) {
      i.clamDir = 1;
    }
  }

  // 接近中路石桥时提前潜水，从桥底游过期间不可选中、无法被攻击
  const wantDive = absU < 9.4 ? 1 : 0;
  t.monDive = Math.max(0, Math.min(1, (t.monDive || 0) + (wantDive ? 1 : -1) * e * 3.4));
  if (absU < 7.8) {
    Wn(n, t, "untargetable", { duration: 0.45, sourceId: t.id, key: "gold_clam_dive", merge: "replace" });
    i.clamMidDive = !0;
  } else if (i.clamMidDive) {
    i.clamMidDive = !1;
    Va(n, t, "untargetable", "gold_clam_dive");
  }

  if (s.stunned || s.rooted) {
    t.moving = !1;
    return;
  }

  // 沿河道绕开存活的粪海狂蛆与肥石巨人
  let targetLat = 0;
  for (let ui = 0; ui < n.units.length; ui++) {
    const b = n.units[ui];
    if (b.kind !== "monster" || !b.alive || (b.monsterType !== "abyss_drake" && b.monsterType !== "star_colossus"))
      continue;
    const bu = (b.pos.x + b.pos.y) * 0.5,
      blat = (b.pos.y - b.pos.x) * INV_SQRT2,
      du = Math.abs(u - bu);
    if (du < 13.5) {
      const k = 1 - du / 13.5,
        avoidSign = blat >= 0 ? -1 : 1;
      targetLat += avoidSign * 4.35 * (k * k * (3 - 2 * k));
    }
  }
  // 挨打加速逃窜时额外向远离攻击者的河道一侧闪避
  if (i.clamFleeLeft > 0 && i.clamFleeFrom) {
    const flat = (i.clamFleeFrom.y - i.clamFleeFrom.x) * INV_SQRT2,
      awaySign = lat >= flat ? 1 : -1;
    targetLat += awaySign * 2.2;
  }
  // 临近地图角落时自动收拢回对角线中心，稳稳游到最右下/最左上角
  const cornerTight = Math.max(0, Math.min(1, (absU - 55) / 10));
  targetLat = Math.max(-4.35, Math.min(4.35, targetLat)) * (1 - 0.85 * cornerTight);

  const spd = t.stats.moveSpeed * (i.clamFleeLeft > 0 ? 1.68 : 1.0),
    lookU = Math.max(-66.6, Math.min(66.6, u + i.clamDir * 4.2)),
    goalX = lookU - targetLat * INV_SQRT2,
    goalY = lookU + targetLat * INV_SQRT2,
    dx = goalX - t.pos.x,
    dy0 = goalY - t.pos.y,
    dl = Math.hypot(dx, dy0);
  if (dl > 0.05) {
    const step = Math.min(dl, spd * e),
      nx = t.pos.x + (dx / dl) * step,
      ny = t.pos.y + (dy0 / dl) * step;
    const terrain = n.nav?.terrain;
    if (terrain ? terrain.solidDist(nx, ny) >= 0.45 : n.nav.isFree(nx, ny, t.rt.navR)) {
      t.pos.x = nx;
      t.pos.y = ny;
    } else {
      const safe = { x: nx, y: ny };
      n.nav.nearestFree(nx, ny, t.rt.navR, safe, 12);
      t.pos.x = safe.x;
      t.pos.y = safe.y;
    }
    const wantFace = Math.atan2(dy0, dx);
    let diff = wantFace - t.facing;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    t.facing += diff * Math.min(1, e * 9);
    t.moving = !0;
  } else {
    t.moving = !1;
  }
}

function LW(n, t, e) {
  const s = yn,
    i = n.state.time;
  let a = e.pos.x - t.pos.x,
    o = e.pos.y - t.pos.y;
  const r = Math.hypot(a, o);
  r > 1e-4 ? ((a /= r), (o /= r)) : ((a = Math.cos(t.facing)), (o = Math.sin(t.facing)));
  const l = s.breathWarn + s.breathTime,
    c = {
      id: n.allocId(),
      ownerId: t.id,
      targetId: e.id,
      pos: { x: t.pos.x, y: t.pos.y },
      dir: { x: a, y: o },
      radius: s.breathRadius,
      angle: s.breathAngle,
      age: 0,
      warn: s.breathWarn,
      duration: l,
      start: i,
      spraying: !1,
      ticksLeft: s.breathTicks,
      nextTick: i + s.breathWarn,
      tickDamage: (t.stats.ad * s.breathAdRatio) / s.breathTicks,
      sprayAcc: 0,
      poopDropped: !1,
    };
  ((t.mon.breath = c),
    (t.mon.specialAt = i + s.breathEvery),
    n.cones.push(c),
    (t.facing = Math.atan2(o, a)),
    eu(n, t, "cast_s1", l, !1),
    n.fx("drake_breath_warn", t.pos, 2, {
      unitId: t.id,
      targetId: e.id,
      dir: { x: a, y: o },
      radius: s.breathRadius,
      angle: s.breathAngle,
      value: s.breathWarn,
    }));
}

function Jk(n, t) {
  const e = t.mon.breath;
  if (!e) return;
  t.mon.breath = null;
  const s = n.cones.indexOf(e);
  (s >= 0 && n.cones.splice(s, 1), t.rt.act === "cast_s1" && (t.rt.act = null));
}

function IW(n, t, e) {
  // 像活蛆一样的连续喷粪：发喷吐粒子、叠加视觉污染与粘粪层数，累计满 3 秒掉落粪污
  n.fx("maggot_spray_tick", t.pos, 2, {
    unitId: t.id,
    dir: { x: e.dir.x, y: e.dir.y },
    range: e.radius,
  });
  const s = n.grid.query(e.pos.x, e.pos.y, e.radius, S6),
    i = e.angle * 0.5,
    a = [];
  for (let o = 0; o < s; o++) {
    const r = S6[o];
    if (r.team === 2 || !cy(r) || r.kind === "tower" || r.kind === "core") continue;
    const l = r.pos.x - e.pos.x,
      c = r.pos.y - e.pos.y,
      f = Math.hypot(l, c);
    if (!(f > e.radius + r.radius)) {
      if (f > r.radius) {
        const d = (l * e.dir.x + c * e.dir.y) / f;
        if (Math.acos(d > 1 ? 1 : d < -1 ? -1 : d) > i + Math.asin(Math.min(1, r.radius / f))) continue;
      }
      a.push(r);
    }
  }
  const tickStep = yn.breathTime / yn.breathTicks,
    coatTicks = Math.max(1, Math.round(3.0 / tickStep));
  for (const o of a) {
    if (!o.alive) continue;
    const dealt = Bo(n, t, o, e.tickDamage, "magic", "skill");
    if (o.id === n.state.playerId && (dealt > 0 || e.tickDamage > 0)) {
      screenFx.add("poop", { dur: 4.0, intensity: 0.24, accum: !0 });
    }
    if (o.alive) {
      const b = Wn(n, o, "maggot_coated", {
        duration: 4.5,
        stacks: 1,
        maxStacks: coatTicks,
        sourceId: t.id,
        key: "maggot_coated",
      });
      if (b && b.stacks >= coatTicks) {
        Va(n, o, "maggot_coated");
        spawnDrakePoop(n, t, o.pos);
        e.poopDropped = !0;
      }
    }
  }
  e.sprayAcc = (e.sprayAcc || 0) + tickStep;
  if (!e.poopDropped && e.sprayAcc >= 3.0) {
    e.poopDropped = !0;
    spawnDrakePoop(n, t, { x: t.pos.x + e.dir.x * 4.5, y: t.pos.y + e.dir.y * 4.5 });
  }
}

function PW(n, t, e) {
  const s = t.mon.breath;
  if (!s) return !1;
  const i = yn,
    a = n.state.time;
  s.age += e;
  // 喷吐期间缓慢转向追踪目标，保持活蛆式持续喷粪压迫感
  if (s.spraying && s.targetId >= 0) {
    const tgt = n.byId.get(s.targetId);
    if (tgt && tgt.alive && Ui(t, tgt)) {
      const want = Math.atan2(tgt.pos.y - t.pos.y, tgt.pos.x - t.pos.x),
        cur = Math.atan2(s.dir.y, s.dir.x);
      let diff = want - cur;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const step = Math.max(-1.6 * e, Math.min(1.6 * e, diff)),
        ang = cur + step;
      s.dir.x = Math.cos(ang);
      s.dir.y = Math.sin(ang);
    }
  }
  t.facing = Math.atan2(s.dir.y, s.dir.x);
  if (!s.spraying && a + 1e-9 >= s.start + s.warn) {
    s.spraying = !0;
  }
  if (s.spraying && s.ticksLeft > 0 && a + 1e-9 >= s.nextTick) {
    s.ticksLeft--;
    s.nextTick += i.breathTime / i.breathTicks;
    IW(n, t, s);
  }
  return a + 1e-9 >= s.start + s.duration
    ? (Jk(n, t), t.rt.atkCd < i.breathRecover && (t.rt.atkCd = i.breathRecover), !1)
    : !0;
}

function monsterPreferSummon(n, mon, campPos, leash, curTarget) {
  const maxCampR = leash + TW;
  const cnt = n.grid.query(campPos.x, campPos.y, maxCampR, S6);
  let best = null,
    bestD = 1 / 0;
  for (let k = 0; k < cnt; k++) {
    const u = S6[k];
    if (u.kind !== "minion" || !u.summon || u.team === 2 || !Ui(mon, u)) continue;
    const cx = u.pos.x - campPos.x,
      cyPos = u.pos.y - campPos.y;
    if (cx * cx + cyPos * cyPos > maxCampR * maxCampR) continue;
    const d = Math.hypot(u.pos.x - mon.pos.x, u.pos.y - mon.pos.y);
    if (d < bestD) {
      bestD = d;
      best = u;
    }
  }
  if (!best) return null;
  if (!curTarget || !curTarget.alive) return best;
  const curD = Math.hypot(curTarget.pos.x - mon.pos.x, curTarget.pos.y - mon.pos.y);
  if (curTarget.summon) return best !== curTarget && bestD + 0.65 < curD ? best : curTarget;
  // 野怪默认优先咬最近的召唤物（如木娃娃），除非当前目标贴得明显更近
  if (bestD <= curD + 1.6 || bestD <= mon.stats.attackRange + best.radius + 3.2) return best;
  return curTarget;
}

function triggerPandaWanted(sim, pandaUnit, foe, reasonType, reasonLabel, opts) {
  if (!foe || foe.kind !== "hero" || !pandaUnit || foe.team === pandaUnit.team) return !1;
  const forceStack = !!(opts && opts.forceStack);
  if (!foe.alive) {
    if (foe.h) {
      const q = (foe.h._pandaPendingWantedList ??= []);
      if (forceStack || !q.some((x) => !x.forceStack && x.reasonType === reasonType)) {
        q.push({ pandaId: pandaUnit.id, reasonType, reasonLabel, forceStack });
      }
    }
    return !1;
  }
  const ruleKey = !forceStack && reasonType ? String(reasonType) : null;
  if (ruleKey) {
    const hitMap = (foe.h._pandaWantedRules ??= {});
    if (Ba(foe, "panda_wanted") && hitMap[ruleKey]) return !1;
    hitMap[ruleKey] = !0;
  }
  const bf = Wn(sim, foe, "panda_wanted", {
    duration: 1 / 0,
    sourceId: pandaUnit.id,
    key: "panda_wanted",
    stacks: 1,
    maxStacks: 99,
  });
  const stacks = bf ? bf.stacks : Math.max(1, am(foe, "panda_wanted"));
  if (bf) {
    bf._reason = reasonLabel;
    bf._reasonType = reasonType;
  }
  if (foe.h) {
    foe.h._pandaWantedBy = pandaUnit.id;
    foe.h._pandaWantedType = reasonType;
    foe.h._pandaWantedReason = reasonLabel;
    foe.h._pandaWantedStacks = stacks;
  }
  sim.fx("panda_wanted_mark", foe.pos, pandaUnit.team, { unitId: foe.id, stacks });
  sim.emit({
    type: "pandaWanted",
    pandaId: pandaUnit.id,
    targetId: foe.id,
    team: pandaUnit.team,
    reasonType,
    reason: reasonLabel,
    stacks,
  });
  sim.emit({
    type: "announce",
    key: "panda_wanted",
    team: pandaUnit.team,
    unitId: pandaUnit.id,
    victimId: foe.id,
    reasonType,
    reason: reasonLabel,
    stacks,
  });
  return !0;
}

function checkPandaAttackViolation(sim, monster, attacker) {
  if (!attacker || !sim?.state?.pandaRules?.length) return;
  const hero = attacker.kind === "hero" ? attacker : attacker.summon ? sim.byId.get(attacker.summon.ownerId) : null;
  if (!hero || hero.kind !== "hero" || hero.team === 2) return;
  const rules = getEnemyLockedPandaRules(sim.state, hero.team);
  for (let i = 0; i < rules.length; i++) {
    const rule = rules[i];
    if (doesMonsterMatchPandaRule(monster.monsterType, rule.attackRule)) {
      const panda = sim.byId.get(rule.pandaId);
      const opt = getAttackOption(rule.attackRule);
      panda && triggerPandaWanted(sim, panda, hero, "attack", opt ? `偷打${opt.label}` : "偷打名单上的野怪");
    }
  }
}

function checkPandaBuyViolation(sim, buyer, itemId) {
  if (!buyer || buyer.kind !== "hero" || !sim?.state?.pandaRules?.length) return;
  const rules = getEnemyLockedPandaRules(sim.state, buyer.team);
  for (let i = 0; i < rules.length; i++) {
    const rule = rules[i];
    if (doesItemMatchPandaRule(itemId, rule.buyRule)) {
      const panda = sim.byId.get(rule.pandaId);
      const opt = getBuyOption(rule.buyRule);
      panda && triggerPandaWanted(sim, panda, buyer, "buy", opt ? `偷买${opt.label}` : "偷买名单上的东西");
    }
  }
}

function lockPandaList(sim, pandaUnit, payload) {
  if (!pandaUnit || pandaUnit.heroId !== "panda" || !payload) return !1;
  const rule = upsertPandaRule(sim.state, pandaUnit.id, pandaUnit.team);
  if (rule.locked) return !1;
  const atk =
    payload.attackRule === "fungus_fly" || payload.attackRule === "gold_clam" || payload.attackRule === "bull_pangolin"
      ? payload.attackRule
      : null;
  const buy = payload.buyRule === "potion" || payload.buyRule === "smoke_alcohol" ? payload.buyRule : null;
  const bushOpt = Number.isInteger(payload.bushRule) ? getPandaBushOption(sim.map, payload.bushRule) : null;
  const bush = bushOpt ? bushOpt.id : null;
  const cnt = (atk ? 1 : 0) + (bush !== null ? 1 : 0) + (buy ? 1 : 0);
  if (cnt !== 2) return !1;
  rule.attackRule = atk;
  rule.bushRule = bush;
  rule.buyRule = buy;
  rule.locked = !0;
  rule.lockedAt = sim.state.time;
  sim.emit({
    type: "pandaListLocked",
    pandaId: pandaUnit.id,
    team: pandaUnit.team,
    attackRule: atk,
    bushRule: bush,
    buyRule: buy,
  });
  sim.emit({ type: "announce", key: "panda_list", team: pandaUnit.team, unitId: pandaUnit.id });
  return !0;
}

function DW(sim, n, t) {
  if (!(t.team === 2 || !t.alive)) {
    checkPandaAttackViolation(sim, n, t);
    // 金钱贝贝无法攻击，受击立即加速转向远离攻击英雄
    if (n.monsterType === "gold_clam") {
      n.mon.clamFleeLeft = 2.6;
      n.mon.clamFleeFrom = { x: t.pos.x, y: t.pos.y };
      n.clamFlee = 1;
      const ahead = (t.pos.x + t.pos.y - (n.pos.x + n.pos.y)) * n.mon.clamDir;
      if (ahead > -1.0) n.mon.clamDir = -n.mon.clamDir;
      return;
    }
    if (n.monsterType === "star_colossus" && t.kind === "hero") {
      (n.mon.attackers ??= new Map()).set(t.id, sim.state.time);
    }
    const campPos = n.mon.camp.def.pos;
    // 攻击苍蝇队长时，营地内所有存活的苍蝇蛋立刻开始 4 秒孵化
    if (n.monsterType === "glimwing") {
      for (const e of n.mon.camp.members) {
        if (e.alive && e.monsterType === "fly_egg" && !e.mon.hatching) {
          e.mon.hatching = !0;
          e.mon.hatchLeft = 4.0;
          e.mon.hatchTargetId = t.id;
          e.monHatch = 0.01;
          sim.fx("buff_gain", e.pos, 2, { unitId: e.id });
        }
      }
    }
    for (const e of n.mon.camp.members) {
      if (e.monsterType === "fly_egg") continue;
      if (e.mon.state === ry) {
        e.mon.state = N3;
        const pref = monsterPreferSummon(sim, e, campPos, yn.leash, t);
        e.targetId = (pref ?? t).id;
      }
    }
  }
}

function findPangolinWallSpot(n, t) {
  let bestX = t.mon.home.x,
    bestY = t.mon.home.y,
    bestScore = 1e9;
  const terrain = n.nav?.terrain;
  if (!terrain) return { x: bestX, y: bestY };
  for (let ai = 0; ai < 16; ai++) {
    const ang = (ai / 16) * Math.PI * 2,
      cx = Math.cos(ang),
      cy0 = Math.sin(ang);
    for (let dist = 1.6; dist <= 6.4; dist += 0.8) {
      const px = t.pos.x + cx * dist,
        py = t.pos.y + cy0 * dist,
        sd = terrain.solidDist(px, py);
      if (sd >= 0.45 && sd <= 1.55) {
        const sc = dist + sd * 1.4;
        if (sc < bestScore) {
          bestScore = sc;
          bestX = px;
          bestY = py;
        }
        break;
      }
      if (sd < 0.35) break;
    }
  }
  return { x: bestX, y: bestY };
}

function zW(n, t, e) {
  const s = t.rt,
    i = t.mon,
    a = t.stats;
  if (t.monsterType === "gold_clam") {
    updateGoldClam(n, t, e);
    return;
  }
  if (t.monsterType === "abyss_drake") syncDrakePoopAura(n, t);
  if (($m(n, t, e), i.breath && PW(n, t, e))) return;
  // 苍蝇蛋：永不移动、永不攻击；若苍蝇队长受击触发孵化，4 秒后破茧化为全新苍蝇队长（血量与伤害完全一致）
  if (t.monsterType === "fly_egg") {
    if (i.hatching) {
      i.hatchLeft -= e;
      t.monHatch = Math.max(0.01, Math.min(1, 1 - i.hatchLeft / 4.0));
      if (i.hatchLeft <= 0) {
        const nf = tW(n, i.camp, 0);
        nf.pos.x = t.pos.x;
        nf.pos.y = t.pos.y;
        nf.mon.home = { x: t.pos.x, y: t.pos.y };
        nf.facing = t.facing;
        i.camp.members.push(nf);
        n.addUnit(nf);
        const tgt = n.byId.get(i.hatchTargetId);
        if (tgt && tgt.alive && tgt.team !== 2 && Ui(nf, tgt)) {
          nf.mon.state = N3;
          nf.targetId = tgt.id;
        }
        n.fx("buff_gain", t.pos, 2, { unitId: nf.id });
        t.alive = !1;
        const ei = i.camp.members.indexOf(t);
        if (ei >= 0) i.camp.members.splice(ei, 1);
        const ui = n.units.indexOf(t);
        if (ui >= 0) n.units.splice(ui, 1);
        n.byId.delete(t.id);
      }
    }
    return;
  }
  // 穿山甲打洞：血量低于 33% 靠墙逃跑，3 秒内持续钻地（期间仍可快速击杀）；钻进地缝后化作土堆不可选中 10 秒，憋不住气才钻出
  if (t.monsterType === "mossback") {
    if (i.burrowPhase === 2) {
      i.burrowTimer -= e;
      t.monBurrow = 2;
      t.monBurrowP = Math.max(0, Math.min(1, i.burrowTimer / 10.0));
      if (i.burrowTimer <= 0) {
        i.burrowPhase = 3;
        t.monBurrow = 0;
        t.monBurrowP = 0;
        Ba(t, "untargetable") && Va(n, t, "untargetable");
        eu(n, t, "hit", 0.45, !0);
        n.fx("buff_gain", t.pos, 2, { unitId: t.id });
      }
      return;
    }
    if (i.burrowPhase === 1) {
      i.burrowTimer -= e;
      t.monBurrow = 1;
      t.monBurrowP = Math.max(0, Math.min(1, 1 - i.burrowTimer / 3.0));
      if (!s.stunned && !s.rooted && i.burrowWall) {
        const dxW = i.burrowWall.x - t.pos.x,
          dyW = i.burrowWall.y - t.pos.y;
        if (dxW * dxW + dyW * dyW > 0.42 * 0.42) dy(n, t, i.burrowWall.x, i.burrowWall.y, e * 1.15);
      }
      if (i.burrowTimer <= 0) {
        i.burrowPhase = 2;
        i.burrowTimer = 10.0;
        t.monBurrow = 2;
        t.monBurrowP = 1;
        Ga(t);
        Wn(n, t, "untargetable", { duration: 10.2, sourceId: t.id, key: "mossback_burrow", merge: "replace" });
      }
      return;
    }
    if (i.state === N3 && !i.burrowPhase && t.hp > 0 && t.hp <= a.maxHp * 0.33 && !s.stunned) {
      i.burrowPhase = 1;
      i.burrowTimer = 3.0;
      i.burrowWall = findPangolinWallSpot(n, t);
      t.monBurrow = 1;
      t.monBurrowP = 0.01;
      Ga(t);
      return;
    }
  }
  if (s.dash) {
    py(n, t, e);
    return;
  }
  if (s.stunned) return;
  const o = i.camp.def;
  if (
    (i.state !== N3
      ? ((i.specialAt = -1), t.monsterType === "star_colossus" && i.attackers?.clear())
      : (i.specialAt < 0 && t.monsterType === "abyss_drake" && (i.specialAt = n.state.time + yn.breathFirst),
        t.monsterType === "star_colossus" && i.throwCdAt < 0 && (i.throwCdAt = n.state.time + 2.5)),
    i.state === N3)
  ) {
    let f = n.byId.get(t.targetId);
    const d = t.monsterType === "abyss_drake" ? 11.2 : yn.leash,
      h = t.pos.x - o.pos.x,
      u = t.pos.y - o.pos.y;
    let m = !!f && Ui(t, f) && h * h + u * u <= d * d;
    if (m && f) {
      const x = f.pos.x - o.pos.x,
        p = f.pos.y - o.pos.y,
        g = d + TW;
      m = x * x + p * p <= g * g;
    }
    if (m && f && s.windupLeft <= 0) {
      const pref = monsterPreferSummon(n, t, o.pos, d, f);
      if (pref && pref !== f) {
        f = pref;
        t.targetId = pref.id;
      }
    }
    if (m && f) {
      // 肥石巨人防单挑高抛：35 秒冷却，随机抓一名进攻英雄高抛至其己方随机 2 塔并造成 15% 最大生命真伤
      if (t.monsterType === "star_colossus" && n.state.time >= i.throwCdAt && s.windupLeft <= 0) {
        const pool = [];
        for (let hi = 0; hi < n.heroes.length; hi++) {
          const hero = n.heroes[hi];
          if (!hero.alive || hero.invulnerable || hero.rt.untargetable || Ba(hero, "colossus_thrown")) continue;
          const dh = Math.hypot(hero.pos.x - t.pos.x, hero.pos.y - t.pos.y),
            recentAtk = n.state.time - (i.attackers?.get(hero.id) ?? -99) <= 5.5;
          if ((recentAtk && dh <= 12.5) || (hero.id === f.id && dh <= 10.5)) pool.push(hero);
        }
        if (pool.length > 0) {
          const victim = pool[Math.floor(n.rng.next() * pool.length)];
          if (startColossusThrow(n, t, victim)) {
            if (victim.id === t.targetId) {
              const other = pool.find((x0) => x0.id !== victim.id);
              t.targetId = other ? other.id : -1;
            }
            return;
          }
        }
      }
      if (i.specialAt >= 0 && n.state.time >= i.specialAt && s.windupLeft <= 0) {
        const x = yn.breathRadius - 0.5,
          p = f.pos.x - t.pos.x,
          g = f.pos.y - t.pos.y;
        if (p * p + g * g <= x * x) {
          LW(n, t, f);
          return;
        }
      }
      // 粪海狂蛆不能移动，只能原地转向并远程喷粪
      Gm(n, t, f, e, a.moveSpeed > 0);
      return;
    }
    if (h * h + u * u <= d * d) {
      const pref = monsterPreferSummon(n, t, o.pos, d, null);
      if (pref) {
        (Ga(t), (t.targetId = pref.id));
        return;
      }
      const x = n.byId.get(s.lastAttackerId);
      if (x && x !== f && x.team !== 2 && Ui(t, x) && n.state.time - t.lastHitTime < EW) {
        const p = x.pos.x - o.pos.x,
          g = x.pos.y - o.pos.y;
        if (p * p + g * g <= d * d) {
          (Ga(t), (t.targetId = x.id));
          return;
        }
      }
    }
    (Ga(t), (i.state = h6), (t.targetId = -1));
  }
  const r = i.home.x - t.pos.x,
    l = i.home.y - t.pos.y,
    c = r * r + l * l;
  if (i.state === h6) {
    (t.hp < a.maxHp && (t.hp = Math.min(a.maxHp, t.hp + a.maxHp * kW * e)),
      a.moveSpeed > 0 && c > 0.3 * 0.3
        ? s.rooted || dy(n, t, i.home.x, i.home.y, e)
        : ((i.state = ry), (t.facing = Math.atan2(-i.home.y, -i.home.x))));
    return;
  }
  (t.hp < a.maxHp && (t.hp = Math.min(a.maxHp, t.hp + a.maxHp * SW * e)),
    i.burrowPhase === 3 && t.hp >= a.maxHp * 0.99 && (i.burrowPhase = 0),
    a.moveSpeed > 0 && c > 0.6 * 0.6 && !s.rooted && Kk(n, t, i.home.x, i.home.y, e));
}

function NW(n, t, e) {
  const s = n.state,
    i = rn[t.monsterType],
    a = t.mon.camp,
    o = a.members.indexOf(t);
  (o >= 0 && a.members.splice(o, 1),
    a.members.length === 0 &&
      (a.respawnAt =
        a.def.maxSpawns && (a.spawnCount || 1) >= a.def.maxSpawns ? 1e9 : s.time + a.def.respawn),
    Jk(n, t),
    t.monsterType === "abyss_drake" && clearDrakePoops(n),
    n.fx("monster_slain", t.pos, 2, { unitId: t.id }));
  let r = null;
  if (e && e.kind === "hero") r = e;
  else {
    const h = n.byId.get(t.rt.lastAttackerId);
    h && h.kind === "hero" && (r = h);
  }
  if (!r) return;
  const goldReward =
    t.monsterType === "gold_clam"
      ? Math.max(1, Math.round(t.goldBounty || 55 * earlyMatchScale(s.time)))
      : i.gold;
  (r.cs++,
    D0(n, r, goldReward, "monster", t.pos),
    t.monsterType === "gold_clam" && n.fx("gold_gain", t.pos, r.team, { unitId: r.id, value: goldReward }));
  const l = va.shareRadius * va.shareRadius,
    c = [r];
  for (const h of n.heroes) {
    if (h === r || h.team !== r.team || !h.alive) continue;
    const u = h.pos.x - t.pos.x,
      m = h.pos.y - t.pos.y;
    u * u + m * m <= l && c.push(h);
  }
  const f = va.xpShare[Math.min(c.length, va.xpShare.length) - 1];
  for (const h of c) nm(n, h, i.xp * f);
  for (const h of r.h.hooks) h.onKill && h.onKill(n, r, t);
  const d = yn;
  switch (t.monsterType) {
    case "red_mushroom": {
      // 击杀红豆小蘑菇掉落不可购买的消耗品「红豆奶茶」；若装备栏已满则当场饮用回血
      const rb = ln.redbean_milktea;
      if (r.alive && rb) {
        const maxS = rb.stack ?? 2;
        let slot = -1;
        for (let idx = 0; idx < CONSUMABLE_ORDER.length; idx++) {
          const k = CONSUMABLE_ORDER[idx];
          if (r.items[k] === "redbean_milktea" && (r.rt.itemN[k] ?? 1) < maxS) {
            slot = k;
            break;
          }
        }
        const fresh = slot < 0;
        if (fresh) {
          for (let idx = 0; idx < CONSUMABLE_ORDER.length; idx++) {
            const k = CONSUMABLE_ORDER[idx];
            if (r.items[k] === null) {
              slot = k;
              break;
            }
          }
        }
        if (slot >= 0) {
          r.items[slot] = "redbean_milktea";
          r.rt.itemN[slot] = fresh ? 1 : (r.rt.itemN[slot] || 1) + 1;
          r.rt.itemCd[slot] = 0;
          lS(n, r);
          n.fx("buff_gain", r.pos, r.team, { unitId: r.id });
        } else {
          // 装备栏全满 → 直接饮用回复生命（前期 67%，随时间推移回升至 100%）
          const act = rb.active,
            hScale = earlyMatchScale(n.state.time);
          if (act?.instantHealPct > 0) xS(n, r, r, r.stats.maxHp * act.instantHealPct * hScale, !0);
          for (const b of act?.buffs ?? [])
            Wn(n, r, b.id, {
              duration: b.duration,
              value: b.value * hScale,
              sourceId: r.id,
              key: "item_redbean_milktea",
            });
          n.fx("buff_gain", r.pos, r.team, { unitId: r.id });
          for (let hi = 0; hi < r.h.hooks.length; hi++) {
            const hk = r.h.hooks[hi];
            hk.onConsumeItem && hk.onConsumeItem(n, r, "redbean_milktea");
          }
        }
      }
      break;
    }
    case "frost_golem":
      r.alive &&
        (Wn(n, r, "frost_insight", { duration: d.buffDuration, key: "camp", merge: "replace" }),
        n.fx("buff_gain", r.pos, r.team, { unitId: r.id }));
      break;
    case "ember_golem":
      r.alive &&
        (Wn(n, r, "ember_might", { duration: d.buffDuration, key: "camp", merge: "replace" }),
        n.fx("buff_gain", r.pos, r.team, { unitId: r.id }));
      break;
    case "abyss_drake":
      for (const h of n.heroes)
        h.team === r.team && (D0(n, h, d.drakeTeamGold, "monster", h.pos), nm(n, h, d.drakeTeamXp));
      (n.emit({
        type: "epicSlain",
        monsterType: t.monsterType,
        team: r.team,
        pos: { x: t.pos.x, y: t.pos.y },
      }),
        n.emit({ type: "announce", key: "epic_slain", team: r.team, unitId: r.id }));
      break;
    case "star_colossus":
      for (const h of n.heroes) h.team === r.team && D0(n, h, d.colossusTeamGold, "monster", h.pos);
      s.teams[r.team] && (s.teams[r.team].blessingLeft = d.blessingDuration);
      for (const h of n.units) h.kind === "minion" && h.team === r.team && h.alive && _o(n, h);
      (n.emit({
        type: "epicSlain",
        monsterType: t.monsterType,
        team: r.team,
        pos: { x: t.pos.x, y: t.pos.y },
      }),
        n.emit({ type: "announce", key: "epic_slain", team: r.team, unitId: r.id }));
      break;
  }
  onMinigameMonsterKill(n, t, r, xS);
  // 5v5 中 AI 抢掉敌方刚打残的野怪/贝贝/史诗野怪时嘲讽拉血压
  if (!isJungleFfa(n) && r.h?.controller && t._dmgByTeam) {
    let stolenFromFoe = !1;
    for (const [tm, tAt] of t._dmgByTeam) {
      if (tm !== r.team && s.time - tAt <= 5.5) {
        stolenFromFoe = !0;
        break;
      }
    }
    if (stolenFromFoe) {
      const isClam = t.monsterType === "gold_clam";
      triggerAiEmote(n, r, isClam ? "clam_steal" : "steal", { force: isClam || !!i.epic, holdSec: 0.9 });
    }
  }
}

function tS(n, t, e, s, i) {
  const a = {
    id: n.allocId(),
    visual: t,
    team: i,
    ownerId: e.id,
    pos: { x: s.x, y: s.y },
    prevPos: { x: s.x, y: s.y },
    dir: { x: 1, y: 0 },
    speed: 0,
    radius: 0.25,
    targetId: -1,
    traveled: 0,
    maxRange: 0,
    homing: !1,
    pierce: !1,
    dead: !1,
    filter: null,
    hitIds: [],
    onHit: null,
    onEnd: null,
    basic: !1,
    ad: 0,
    dtype: "physical",
    vsStructure: 1,
    vsMinion: 1,
  };
  return (
    G0(a, "filter", "onHit", "onEnd", "hitIds"),
    n.projectiles.push(a),
    n.emit({ type: "projectileSpawn", id: a.id, visual: t, pos: { x: s.x, y: s.y }, ownerId: e.id }),
    a
  );
}

function FW(n, t) {
  const e = tS(n, t.visual, t.owner, t.from, t.owner.team);
  ((e.homing = !0),
    (e.speed = Math.max(1, t.speed)),
    (e.radius = t.radius ?? 0.25),
    (e.targetId = t.target.id),
    (e.onHit = t.onHit ?? null),
    (e.onEnd = t.onEnd ?? null));
  if (t.tdSegIdx != null) e.tdSegIdx = t.tdSegIdx;
  const tgtSeg = t.tdSegIdx != null && t.target.tdSegs ? t.target.tdSegs[t.tdSegIdx] : null,
    tx = tgtSeg ? tgtSeg.x : t.target.pos.x,
    ty = tgtSeg ? tgtSeg.y : t.target.pos.y,
    s = tx - t.from.x,
    i = ty - t.from.y,
    a = Math.hypot(s, i);
  return (a > 1e-6 && ((e.dir.x = s / a), (e.dir.y = i / a)), e);
}

function my(n, t) {
  const e = t.team ?? t.owner.team,
    from = t.from ?? t.pos ?? t.owner.pos,
    s = tS(n, t.visual, t.owner, from, e),
    i = Math.hypot(t.dir.x, t.dir.y);
  return (
    i > 1e-6
      ? ((s.dir.x = t.dir.x / i), (s.dir.y = t.dir.y / i))
      : ((s.dir.x = Math.cos(t.owner.facing)), (s.dir.y = Math.sin(t.owner.facing))),
    (s.speed = Math.max(1, t.speed)),
    (s.radius = t.radius),
    (s.maxRange = t.range),
    (s.pierce = t.pierce === !0),
    (s.filter = t.filter ?? t.hit ?? null),
    (s.onHit = t.onHit ?? null),
    (s.onEnd = t.onEnd ?? null),
    s
  );
}

function sm(n, t) {
  t.dead ||
    ((t.dead = !0),
    n.emit({ type: "projectileEnd", id: t.id, visual: t.visual, pos: { x: t.pos.x, y: t.pos.y } }),
    t.onEnd && t.onEnd(n, t));
}

function eS(n, t, e) {
  return (
    n.emit({
      type: "projectileHit",
      id: t.id,
      visual: t.visual,
      pos: { x: t.pos.x, y: t.pos.y },
      targetId: e.id,
    }),
    t.onHit ? t.onHit(n, t, e) === !0 : !1
  );
}

function UW(n, t) {
  return t.team !== n.team && !t.summon?.isWard && (t.kind === "hero" || t.kind === "minion" || t.kind === "monster") && cy(t);
}

const T6 = [],
  h0 = [],
  fl = [];

function OW(n, t, e) {
  const s = n.byId.get(t.targetId);
  if (!s || !s.alive) {
    sm(n, t);
    return;
  }
  let aimX = s.pos.x,
    aimY = s.pos.y,
    aimR = s.radius,
    hitSegIdx = -1;
  if (s.heroId === "thunderdragon" && s.tdSegs && s.tdSegs.length === 4) {
    let idx = t.tdSegIdx;
    const locked = idx >= 0 && idx < 4 ? s.tdSegs[idx] : null;
    if (locked && (t.ownerId === s.id || (locked.burrow < 0.85 && !(idx === 0 && s.rt.untargetable)))) {
      aimX = locked.x;
      aimY = locked.y;
      aimR = locked.r ?? s.radius;
      hitSegIdx = idx;
    } else if (t.ownerId === s.id) {
      aimX = s.pos.x;
      aimY = s.pos.y;
      aimR = s.radius;
    } else {
      const near = tdClosestExposedSeg(s, t.pos.x, t.pos.y);
      if (!near) {
        sm(n, t);
        return;
      }
      t.tdSegIdx = near.idx;
      aimX = near.x;
      aimY = near.y;
      aimR = near.r;
      hitSegIdx = near.idx;
    }
  } else if (s.rt.untargetable && t.ownerId !== s.id) {
    sm(n, t);
    return;
  }
  const i = aimX - t.pos.x,
    a = aimY - t.pos.y,
    o = Math.hypot(i, a),
    r = t.speed * e,
    ax = t.pos.x,
    ay0 = t.pos.y,
    stepLen = Math.min(o, r),
    nx = o > 1e-6 ? ax + (i / o) * stepLen : aimX,
    ny = o > 1e-6 ? ay0 + (a / o) * stepLen : aimY;
  // 敌方粪球单位可阻挡飞行道具（包括停在原地的粪球与屎壳郎正面推着的粪球）
  const qCnt = n.grid.query((ax + nx) * 0.5, (ay0 + ny) * 0.5, stepLen * 0.5 + 2.4, T6);
  let blockBall = null,
    bestU = 2;
  for (let k = 0; k < qCnt; k++) {
    const d = T6[k];
    if (!d.alive || d.team === t.team || !d.summon?.dbBall || d.id === t.ownerId) continue;
    const hitR = d.radius + 0.32;
    if (Fk(d.pos.x, d.pos.y, ax, ay0, nx, ny) <= hitR * hitR) {
      const u = iy(d.pos.x, d.pos.y, ax, ay0, nx, ny);
      if (u < bestU) {
        bestU = u;
        blockBall = d;
      }
    }
  }
  if (!blockBall && s.heroId === "dungbeetle" && s.h && s.h._dbPushBallId >= 0) {
    const pb = n.byId.get(s.h._dbPushBallId);
    if (pb && pb.alive && pb.team !== t.team && pb.summon?.dbBall && o <= r + s.radius * 0.85) {
      const fx = Math.cos(s.facing),
        fy0 = Math.sin(s.facing),
        toPx = t.pos.x - s.pos.x,
        toPy = t.pos.y - s.pos.y,
        toPl = Math.hypot(toPx, toPy) || 1;
      if ((toPx * fx + toPy * fy0) / toPl >= -0.15) blockBall = pb;
    }
  }
  if (blockBall) {
    ((t.pos.x = blockBall.pos.x), (t.pos.y = blockBall.pos.y), (t.traveled += stepLen), eS(n, t, blockBall), sm(n, t));
    return;
  }
  if (o <= r + aimR * 0.6) {
    if (hitSegIdx >= 0) tdTagSegHit(n, s, hitSegIdx, hitSegIdx > 0);
    ((t.pos.x = aimX), (t.pos.y = aimY), (t.traveled += o), eS(n, t, s), sm(n, t));
    return;
  }
  ((t.dir.x = i / o),
    (t.dir.y = a / o),
    (t.pos.x += t.dir.x * r),
    (t.pos.y += t.dir.y * r),
    (t.traveled += r));
}

function tdSegHitMatch(t, x0, y0, x1, y1, projRad) {
  const segs = t.tdSegs;
  if (!segs || segs.length === 0) return null;
  let bestU = 2,
    bestIdx = -1;
  for (let i = 0; i < segs.length; i++) {
    const g = segs[i];
    if (g.burrow >= 0.85) continue;
    const h = projRad + g.r;
    if (Fk(g.x, g.y, x0, y0, x1, y1) > h * h) continue;
    const u = iy(g.x, g.y, x0, y0, x1, y1);
    if (u < bestU) ((bestU = u), (bestIdx = i));
  }
  return bestIdx >= 0 ? { idx: bestIdx, u: bestU } : null;
}

function BW(n, t, e) {
  const s = t.maxRange - t.traveled,
    i = Math.min(t.speed * e, s),
    a = t.pos.x,
    o = t.pos.y,
    r = a + t.dir.x * i,
    l = o + t.dir.y * i,
    c = n.grid.query((a + r) * 0.5, (o + l) * 0.5, i * 0.5 + t.radius + 1.8, T6);
  ((h0.length = 0), (fl.length = 0));
  const seenTd = new Set();
  for (let f = 0; f < c; f++) {
    const d = T6[f],
      isEnemyDbBall = !!(d.summon?.dbBall && d.team !== t.team);
    if (
      !d.alive ||
      d.id === t.ownerId ||
      t.hitIds.indexOf(d.id) >= 0 ||
      (!isEnemyDbBall && (t.filter ? !t.filter(d) : !UW(t, d)))
    )
      continue;
    if (d.heroId === "thunderdragon" && d.tdSegs) {
      seenTd.add(d.id);
      const mSeg = tdSegHitMatch(d, a, o, r, l, t.radius);
      if (!mSeg) continue;
      tdTagSegHit(n, d, mSeg.idx, !1);
      let m = h0.length;
      for (h0.push(d), fl.push(mSeg.u); m > 0 && fl[m - 1] > mSeg.u;) ((h0[m] = h0[m - 1]), (fl[m] = fl[m - 1]), m--);
      ((h0[m] = d), (fl[m] = mSeg.u));
      continue;
    }
    const h = t.radius + d.radius;
    if (Fk(d.pos.x, d.pos.y, a, o, r, l) > h * h) continue;
    const u = iy(d.pos.x, d.pos.y, a, o, r, l);
    let m = h0.length;
    for (h0.push(d), fl.push(u); m > 0 && fl[m - 1] > u;) ((h0[m] = h0[m - 1]), (fl[m] = fl[m - 1]), m--);
    ((h0[m] = d), (fl[m] = u));
  }
  // 电光独龙身体很长：即使头部刚钻地不可选中，或弹道擦过远端胸/腹/尾部，也补检四节身体碰撞
  for (let hi = 0; hi < n.heroes.length; hi++) {
    const d = n.heroes[hi];
    if (!d.alive || d.heroId !== "thunderdragon" || !d.tdSegs || d.id === t.ownerId || seenTd.has(d.id) || t.hitIds.indexOf(d.id) >= 0) continue;
    if (d.team === t.team || d.invulnerable) continue;
    const segs = d.tdSegs;
    let bestU = 2,
      bestIdx = -1;
    for (let si = 0; si < segs.length; si++) {
      const sg = segs[si];
      if (sg.burrow >= 0.85) continue;
      if (d.rt.untargetable && si === 0) continue;
      const h = t.radius + sg.r;
      if (Fk(sg.x, sg.y, a, o, r, l) > h * h) continue;
      const u = iy(sg.x, sg.y, a, o, r, l);
      if (u < bestU) ((bestU = u), (bestIdx = si));
    }
    if (bestIdx < 0) continue;
    if (d.rt.untargetable) {
      // 潜地过渡期后段躯体吃这发技能时绕过头部不可选中标记
      const prevUnt = d.rt.untargetable;
      d.rt.untargetable = !1;
      const pass = t.filter ? t.filter(d) : UW(t, d);
      d.rt.untargetable = prevUnt;
      if (!pass) continue;
      tdTagSegHit(n, d, bestIdx, !0);
    } else {
      if (!(t.filter ? t.filter(d) : UW(t, d))) continue;
      tdTagSegHit(n, d, bestIdx, !1);
    }
    let m = h0.length;
    for (h0.push(d), fl.push(bestU); m > 0 && fl[m - 1] > bestU;) ((h0[m] = h0[m - 1]), (fl[m] = fl[m - 1]), m--);
    ((h0[m] = d), (fl[m] = bestU));
  }
  if (h0.length > 0) {
    const f = h0.slice(),
      d = fl.slice();
    for (let h = 0; h < f.length; h++) {
      const u = f[h];
      if (!u.alive) continue;
      (t.hitIds.push(u.id), (t.pos.x = a + (r - a) * d[h]), (t.pos.y = o + (l - o) * d[h]));
      const m = eS(n, t, u);
      if (t.dead) return;
      if (u.summon?.dbBall || m || !t.pierce) {
        ((t.traveled += i * d[h]), sm(n, t));
        return;
      }
    }
  }
  ((t.pos.x = r), (t.pos.y = l), (t.traveled += i), t.traveled >= t.maxRange - 1e-6 && sm(n, t));
}

function HW(n, t) {
  const e = n.projectiles,
    s = e.length;
  for (let a = 0; a < s; a++) {
    const o = e[a];
    o.dead || ((o.prevPos.x = o.pos.x), (o.prevPos.y = o.pos.y), o.homing ? OW(n, o, t) : BW(n, o, t));
  }
  let i = 0;
  for (let a = 0; a < e.length; a++) {
    const o = e[a];
    o.dead || (e[i++] = o);
  }
  e.length = i;
}

const $W = ["top", "mid", "bot"],
  GW = 0.1,
  E6 = 10,
  VW = 0.5,
  im = [];

function nS(n) {
  for (const t of [0, 1]) {
    let e = !1;
    for (const i of $W) {
      const [a, o, r] = n.towers[t][i];
      (a && (a.invulnerable = !1),
        o && (o.invulnerable = a !== null),
        r && (r.invulnerable = a !== null || o !== null),
        r || (e = !0));
    }
    const s = n.cores[t];
    s?.alive && (s.invulnerable = !e);
  }
}

function WW(n, t) {
  const e = t.stats.attackRange,
    s = n.state.time - Ok;
  let i = !1,
    a = null,
    o = 1 / 0,
    r = null,
    l = 1 / 0,
    c = null,
    f = 1 / 0;
  const seenTd = new Set(),
    d = n.grid.query(t.pos.x, t.pos.y, Math.max(e, E6), im);
  for (let m = 0; m < d; m++) {
    const x = im[m];
    if (!x.alive || x.team === t.team || x.team === 2 || x.summon?.isWard) continue;
    if (x.heroId === "thunderdragon" && x.tdSegs) seenTd.add(x.id);
    const tp = tdAimPt(x, t.pos.x, t.pos.y);
    if (!tp) continue;
    const p = tp.dist;
    if ((x.kind === "minion" && p <= E6 && (i = !0), !(tp.edgeDist > e || !Ui(t, x)))) {
      if (x.kind === "hero" || x.isHeroClone)
        (x.rt.hitHeroTime >= s && p < o && ((a = x), (o = p)), p < f && ((c = x), (f = p)));
      else if (x.kind === "minion") {
        const g = p + (x.minionType === "siege" || x.minionType === "super" ? 0 : 1e3);
        g < l && ((r = x), (l = g));
      }
    }
  }
  // 补检头在塔外但胸/腹/尾伸进塔圈的电光独龙
  for (let hi = 0; hi < n.heroes.length; hi++) {
    const x = n.heroes[hi];
    if (!x.alive || x.heroId !== "thunderdragon" || !x.tdSegs || seenTd.has(x.id) || x.team === t.team || !Ui(t, x))
      continue;
    const tp = tdClosestExposedSeg(x, t.pos.x, t.pos.y);
    if (!tp || tp.edgeDist > e) continue;
    const p = tp.dist;
    (x.rt.hitHeroTime >= s && p < o && ((a = x), (o = p)), p < f && ((c = x), (f = p)));
  }
  t.rt.backdoor = !i;
  const h = t.targetId >= 0 ? n.byId.get(t.targetId) : void 0,
    hp = h ? tdAimPt(h, t.pos.x, t.pos.y) : null,
    u = !!h && !!hp && Ui(t, h) && hp.edgeDist <= e;
  if (a && !(u && h && h.kind === "hero" && h.rt.hitHeroTime >= s)) t.targetId = a.id;
  else if (!u) {
    const m = r ?? c;
    t.targetId = m ? m.id : -1;
  }
}

function jW(n, t, e) {
  const s = t.rt,
    i = n.state.time;
  if (($m(n, t, e), i >= s.thinkAt && ((s.thinkAt = i + GW), WW(n, t)), t.targetId >= 0)) {
    const a = n.byId.get(t.targetId);
    a && Ui(t, a) ? Gm(n, t, a, e, !1) : (t.targetId = -1);
  }
  t.kind === "core" &&
    t.hp < t.stats.maxHp &&
    i - t.lastHitTime >= eo.regenDelay &&
    (t.hp = Math.min(t.stats.maxHp, t.hp + eo.regen * e));
}

function qW(n, t, e) {
  const s = n.state,
    i = t.team === 0 ? 1 : 0,
    a = K6[t.tier];
  ((n.towers[t.team][t.lane][t.tier - 1] = null), n.nav.removeObstacle(t.id), s.teams[i].towersDestroyed++);
  const o = { x: t.pos.x, y: t.pos.y };
  (n.emit({ type: "towerDestroyed", unitId: t.id, team: t.team, lane: t.lane, tier: t.tier, pos: o }),
    n.fx("tower_destroyed", t.pos, t.team, { unitId: t.id }));
  const r = e && e.kind === "hero" ? e : null;
  n.emit({ type: "announce", key: "tower_destroyed", team: i, unitId: r ? r.id : void 0 });
  for (const l of n.heroes)
    l.team === i && D0(n, l, a.teamGold + (l === r ? a.lastHitGold : 0), "tower", t.pos);
  if (r) for (const l of r.h.hooks) l.onKill && l.onKill(n, r, t);
  nS(n);
}

function XW(n, t) {
  const e = n.state,
    s = t.team === 0 ? 1 : 0;
  (n.nav.removeObstacle(t.id),
    (e.over = !0),
    (e.winner = s),
    (e.endTime = e.time),
    n.fx("core_destroyed", t.pos, t.team, { unitId: t.id }),
    n.emit({ type: "gameOver", winner: s }),
    n.emit({ type: "announce", key: s === 0 ? "victory" : "defeat", team: s }));
  // 胜利方自动庆祝：动作一直循环到结算界面关掉（dur 0 = 不过期）
  for (const i of n.heroes) if (i.alive && i.team === s) eu(n, i, "cheer", 0, !0);
}

function inBaseFountainOrShop(map, base, x, y, pad = 0) {
  if (!base?.fountain) return !1;
  const dx = x - base.fountain.x,
    dy = y - base.fountain.y,
    rad = base.fountainRadius + pad;
  if (dx * dx + dy * dy <= rad * rad) return !0;
  return baseShopBayCapsuleDist(map, base, x, y, SHOP_BAY_R + pad) >= 0;
}

function YW(n, t) {
  const e = n.state,
    s = n.map.ffaBases?.length ? n.map.ffaBases : n.map.bases;
  for (const i of n.heroes) {
    if (!i.alive) continue;
    const a = getTeamBase(n.map, i.team);
    if (!a) continue;
    if (!inBaseFountainOrShop(n.map, a, i.pos.x, i.pos.y, 0)) continue;
    const l = i.stats;
    if (i.heroId === "skeleton" && i.skel) {
      const sk = i.skel,
        hCap = sk.headCap || sk.cap;
      let regrew = !1;
      for (const pk of ["body", "arm", "leg"]) {
        if (sk[pk] <= 0) {
          sk[pk] = Math.max(1, sk.cap * 0.06);
          regrew = !0;
        }
      }
      const rate = Xm.regenRatio * t;
      if (sk.head < hCap) sk.head = Math.min(hCap, sk.head + hCap * rate);
      for (const pk of ["body", "arm", "leg"]) {
        if (sk[pk] < sk.cap) sk[pk] = Math.min(sk.cap, sk[pk] + sk.cap * rate);
      }
      i.hp = sk.head + sk.body + sk.arm + sk.leg;
      if (regrew) {
        n.fx("skeleton_pickup", i.pos, i.team, { unitId: i.id });
        i.h._skSyncState && i.h._skSyncState(n, i);
      }
      i.mana < l.maxMana && (i.mana = Math.min(l.maxMana, i.mana + l.maxMana * rate));
    } else {
      (i.hp < l.maxHp && (i.hp = Math.min(l.maxHp, i.hp + l.maxHp * Xm.regenRatio * t)),
        i.mana < l.maxMana && (i.mana = Math.min(l.maxMana, i.mana + l.maxMana * Xm.regenRatio * t)));
    }
    const c = Dh(i, "fountain");
    c ? (c.timeLeft = 0.3) : Wn(n, i, "fountain", { duration: 0.3 });
    // 晦气只有在泉水里才会慢慢消解
    const gl = Dh(i, "paperboy_gloom");
    if (gl && gl.stacks > 0) {
      i.h._pbFountainDecay = (i.h._pbFountainDecay ?? 0) + t * 2.5;
      if (i.h._pbFountainDecay >= 1) {
        const drop = Math.floor(i.h._pbFountainDecay);
        i.h._pbFountainDecay -= drop;
        gl.stacks -= drop;
        gl.stacks <= 0 && Va(n, i, "paperboy_gloom");
      }
    }
  }
  if (e.tick % Math.round(VW / t) === 0)
    for (const i of s) {
      const hasBay = Math.abs(i.fountain.x) >= 40 && Math.abs(i.fountain.y) >= 40,
        qx = hasBay ? (i.fountain.x + (i.fountain.x < 0 ? -n.map.bound - 1.5 : n.map.bound + 1.5)) * 0.5 : i.fountain.x,
        qy = hasBay ? (i.fountain.y + (i.fountain.x < 0 ? n.map.bound + 1.5 : -n.map.bound - 1.5)) * 0.5 : i.fountain.y,
        qRad = hasBay ? Math.max(i.fountainRadius, SHOP_BAY_R) + 5.2 : i.fountainRadius;
      if (n.grid.query(qx, qy, qRad, im) === 0) continue;
      const o = im.slice();
      for (const r of o) {
        if (!r.alive || r.team === i.team || r.team === 2) continue;
        inBaseFountainOrShop(n.map, i, r.pos.x, r.pos.y, 0.2) &&
          Bo(n, null, r, r.stats.maxHp * Xm.enemyDamageRatio, "true", "env");
      }
    }
}

const KW = 2,
  ZW = 2,
  QW = 1,
  JW = 0.5,
  tj = 3,
  ej = 0.2;

function tdClosestExposedSeg(u, px, py) {
  const segs = u?.tdSegs;
  if (!segs || segs.length === 0) return null;
  let best = null,
    bestEdge = 1e18;
  for (let i = 0; i < segs.length; i++) {
    const sg = segs[i];
    if (sg.burrow >= 0.85) continue;
    if (u.rt?.untargetable && i === 0) continue;
    const r = sg.r ?? sg.hitRadius ?? u.radius,
      dist = Math.hypot(sg.x - px, sg.y - py),
      edgeDist = dist - r;
    if (edgeDist < bestEdge) {
      bestEdge = edgeDist;
      best = { idx: i, x: sg.x, y: sg.y, r, dist, edgeDist };
    }
  }
  return best;
}

function tdAimPt(u, px, py) {
  if (u && u.heroId === "thunderdragon" && u.tdSegs && u.tdSegs.length > 0) {
    return tdClosestExposedSeg(u, px, py);
  }
  const dist = Math.hypot(u.pos.x - px, u.pos.y - py);
  return { idx: -1, x: u.pos.x, y: u.pos.y, r: u.radius, dist, edgeDist: dist - u.radius };
}

function tdNearestSegIdx(u, px, py, allowBurrowed = !1) {
  const segs = u?.tdSegs;
  if (!segs || segs.length === 0) return 0;
  let best = -1,
    bestD2 = 1e18;
  for (let i = 0; i < segs.length; i++) {
    const sg = segs[i];
    if (!allowBurrowed && (sg.burrow >= 0.85 || (u.rt?.untargetable && i === 0))) continue;
    const dx = sg.x - px,
      dy = sg.y - py,
      d2 = dx * dx + dy * dy;
    if (d2 < bestD2) ((bestD2 = d2), (best = i));
  }
  if (best < 0 && !allowBurrowed) return tdNearestSegIdx(u, px, py, !0);
  return best < 0 ? 0 : best;
}

function tdTagSegHit(sim, u, idx, bypassUntargetable = !1) {
  if (!u || !u.h) return;
  u.h._tdHitSeg = idx;
  u.h._tdHitSegAt = sim.state.time;
  u.h._tdLastSegHit = { idx, time: sim.state.time };
  u.h._tdAoeHitSegs = null;
  if (bypassUntargetable && idx > 0) u.h._tdAllowExposedSegHit = !0;
}

function Bo(n, t, e, s, i, a = "skill", o = null, r = !1) {
  const l = n.state;
  if (l.over || !e.alive || !(s > 0) || e.invulnerable) return 0;
  // 涅槃金针菇等眼位单位：只能被普攻攻击（远程 -1 血、近战 -2 血、葱仔仔一次普攻直接 -3 血）
  if (e.summon?.isWard) {
    if (a !== "basic") return 0;
    const isScallion = t?.heroId === "scallion",
      isMelee = !!t && (t.rt?.base?.attackRange ?? t.stats?.attackRange ?? 0) <= 3.5,
      hit = isScallion ? 3 : isMelee ? 2 : 1,
      dealt = Math.min(e.hp, hit),
      now = l.time;
    e.hp = Math.max(0, e.hp - hit);
    e.lastHitTime = now;
    if (t) {
      e.rt.lastAttackerId = t.id;
      if (t.team !== e.team && e.team !== 2 && t.rt.revealTo && e.team < t.rt.revealTo.length) {
        t.rt.revealTo[e.team] = Math.max(t.rt.revealTo[e.team], now + ui.revealOnAttack);
      }
      if (t.kind === "hero" && dealt > 0) clearShopUndo(t);
    }
    n.emit({
      type: "damage",
      targetId: e.id,
      sourceId: t ? t.id : -1,
      amount: dealt,
      dtype: "true",
      crit: !1,
      pos: { x: e.pos.x, y: e.pos.y },
      skill: !1,
      dot: !1,
    });
    if (e.hp <= 0) {
      e.hp = 0;
      nj(n, e, t);
    }
    return dealt;
  }
  // 群体范围技能（Pr / $j）覆盖电光独龙多节暴露身体时，每节独立结算受击、部位倍率与变红闪白
  if (
    e.heroId === "thunderdragon" &&
    e.tdSegs &&
    a === "skill" &&
    !e.h?._tdInMultiAoe &&
    e.h?._tdAoeHitSegs &&
    e.h._tdAoeHitSegs.time === l.time
  ) {
    const hitSegs = e.h._tdAoeHitSegs.segs;
    e.h._tdAoeHitSegs = null;
    if (hitSegs && hitSegs.length > 1) {
      let total = 0;
      e.h._tdInMultiAoe = !0;
      try {
        for (let si = 0; si < hitSegs.length; si++) {
          if (!e.alive) break;
          const segIdx = hitSegs[si];
          tdTagSegHit(n, e, segIdx, segIdx > 0 && !!e.rt.untargetable);
          total += Bo(n, t, e, s, i, a, o, r);
        }
      } finally {
        e.h._tdInMultiAoe = !1;
      }
      return total;
    }
  }
  const allowExposed = !!(e.heroId === "thunderdragon" && e.h?._tdAllowExposedSegHit);
  if (e.h && "_tdAllowExposedSegHit" in e.h) e.h._tdAllowExposedSegHit = !1;
  if (e.rt.untargetable && !allowExposed) return 0;
  let tdHitIdx = -1;
  if (e.heroId === "thunderdragon" && e.tdSegs && a !== "env") {
    let segIdx = 1;
    if (e.h._tdHitSeg !== void 0 && e.h._tdHitSeg !== null && l.time - (e.h._tdHitSegAt ?? -9) <= 0.06) {
      segIdx = e.h._tdHitSeg;
    } else if (t && t.pos && a !== "dot") {
      segIdx = tdNearestSegIdx(e, t.pos.x, t.pos.y, !1);
    }
    tdHitIdx = segIdx;
    e.h._tdHitSeg = null;
    e.h._tdLastSegHit = { idx: segIdx, time: l.time };
  }
  const c = l.time,
    f = { amount: s, dtype: i, kind: a, slot: o, crit: r };
  if (t && t.kind === "hero") {
    const g = t.h.hooks;
    for (let y = 0; y < g.length; y++) {
      const v = g[y];
      v.modifyDamageDealt && v.modifyDamageDealt(n, t, e, f);
    }
    if (e.kind === "monster") {
      const jf = Dh(t, "jungle_floral");
      jf && (f.amount *= 1 + (jf.value || 0.35));
    }
    l.teams[t.team]?.blessingLeft > 0 && Ba(t, "star_blessing") && (f.amount *= 1 + yn.blessingDamage);
  }
  if (e.kind === "hero") {
    const g = e.h.hooks;
    for (let y = 0; y < g.length; y++) {
      const v = g[y];
      v.modifyDamageTaken && v.modifyDamageTaken(n, e, t, f);
    }
    // 纸札人大招「扎筋点睛」：绑定友军分摊 30% 伤害并叠晦气；绑定自己时不减伤，只给攻击者叠晦气
    if (a !== "redirect" && a !== "env") {
      const pb = Dh(e, "paperboy_bound");
      if (pb && pb.sourceId >= 0) {
        const caster = n.byId.get(pb.sourceId);
        if (caster && caster.alive && Ba(caster, "paperboy_bind")) {
          const isSelf = caster.id === e.id,
            share = isSelf ? 0 : (pb.value ?? 0.3),
            rawAmt = f.amount,
            xfer = rawAmt * share;
          if (!isSelf && xfer > 0) f.amount -= xfer;
          if (t && t.alive && t.team !== e.team && !Ss(t)) {
            const addStacks = Math.max(1, Math.min(6, Math.round(rawAmt / 95)));
            Wn(n, t, "paperboy_gloom", {
              duration: 1 / 0,
              stacks: addStacks,
              maxStacks: 99,
              sourceId: caster.id,
              key: "paperboy_gloom",
            });
            n.fx("paperboy_curse_link", e.pos, caster.team, {
              unitId: caster.id,
              from: { x: e.pos.x, y: e.pos.y },
              to: { x: t.pos.x, y: t.pos.y },
            });
          }
          !isSelf && xfer > 0 && Bo(n, t, caster, xfer, i, "redirect", o, !1);
        }
      }
    }
  } else
    Ss(e) &&
      (e.rt.backdoor && (f.amount *= 1 - yr.backdoorReduction),
      c > Qd.start && (f.amount *= 1 + ((c - Qd.start) / 60) * Qd.structureVulnPerMin));
  if (t && t.buffs && t.buffs.length > 0 && a !== "env") {
    let w = 1;
    for (let g = 0; g < t.buffs.length; g++)
      t.buffs[g].id === "horseman_weak" && (w *= 1 - Math.min(0.8, Math.max(0, t.buffs[g].value)));
    w < 1 && (f.amount *= Math.max(0.2, w));
  }
  let d = 1;
  const h = e.buffs;
  for (let g = 0; g < h.length; g++)
    h[g].id === "dmg_reduction" && (d *= 1 - Math.min(1, Math.max(0, h[g].value)));
  d < 1 && (f.amount *= Math.max(ej, d));
  let u = f.amount;
  if (i === "physical") {
    const g = e.stats.armor * (1 - (t ? t.stats.armorPen : 0));
    u *= 600 / (600 + Math.max(0, g));
  } else if (i === "magic") {
    const g = e.stats.mr * (1 - (t ? t.stats.magicPen : 0));
    u *= 600 / (600 + Math.max(0, g));
  }
  if (!(u > 0)) return 0;
  const m = e.shield > 0 ? uj(n, e, u) : u;
  let x = 0;
  if (e.kind === "hero" && e.heroId === "skeleton" && e.skel && e.h._skApplyDamage && m > 0) {
    const prevHp = e.hp;
    e.h._skApplyDamage(n, e, m, t);
    x = Math.max(0, prevHp - e.hp);
  } else {
    x = Math.min(e.hp, m);
    e.hp -= m;
  }
  const p = u - m + x;
  let saved = !1,
    savedBy = null;
  if (e.hp <= 0 && e.kind === "hero") {
    const g = e.h.hooks;
    for (let y = 0; y < g.length; y++) {
      const v = g[y];
      if (v.onLethal && v.onLethal(n, e, t)) {
        saved = !0;
        savedBy = v;
        break;
      }
    }
    if (saved) {
      for (let y = 0; y < g.length; y++) {
        const v = g[y];
        v.onLethalSaved && v.onLethalSaved(n, e, t, savedBy);
      }
    }
  }
  if (tdHitIdx >= 0 && p > 0 && e.tdSegs && e.tdSegs[tdHitIdx]) {
    const sg = e.tdSegs[tdHitIdx],
      segHp = Math.max(400, (e.stats?.maxHp || 8750) * 0.25),
      red = Math.min(1, 0.22 + Math.pow(p / (segHp * 0.26), 0.72) * 0.78);
    sg.hitRed = Math.min(1, Math.max(sg.hitRed || 0, red));
    sg.hitFlash = 0.16;
  }
  const dmgPos = tdHitIdx >= 0 && e.tdSegs && e.tdSegs[tdHitIdx] ? { x: e.tdSegs[tdHitIdx].x, y: e.tdSegs[tdHitIdx].y } : { x: e.pos.x, y: e.pos.y };
  if (
    ((e.lastHitTime = c),
    (e.lastHitDir = t && t !== e ? Math.atan2(e.pos.y - t.pos.y, e.pos.x - t.pos.x) : (e.facing || 0) + Math.PI),
    (e.lastHitPow = Math.min(1.45, Math.max(0.65, p / Math.max(60, (e.stats?.maxHp || 1000) * 0.045)))),
    t &&
      ((e.rt.lastAttackerId = t.id),
      t.team !== e.team &&
        e.team !== 2 &&
        a !== "env" &&
        a !== "dot" &&
        t.rt.revealTo &&
        e.team < t.rt.revealTo.length &&
        (e.kind === "hero" || Math.hypot(t.pos.x - e.pos.x, t.pos.y - e.pos.y) <= 22) &&
        (t.rt.revealTo[e.team] = Math.max(t.rt.revealTo[e.team], c + ui.revealOnAttack)),
      t.kind === "hero" && p > 0 && clearShopUndo(t),
      e.kind === "hero"
        ? ((e.dmgTaken += p),
          t.team !== e.team && ((t.rt.hitHeroTime = c), (t.rt.hitHeroId = e.id)),
          t.kind === "hero"
            ? ((t.dmgDealt += p),
              (t.h.lastCombatTime = c),
              (e.h.lastCombatTime = c),
              e.h.damagers.set(t.id, c))
            : t.summon && t.team !== e.team
              ? ((e.h.lastCombatTime = c),
                (() => {
                  const hs = n.byId.get(t.summon.ownerId);
                  hs && hs.kind === "hero" && hs.team !== e.team && e.h.damagers.set(hs.id, c);
                })())
              : Ss(t) && (e.h.lastCombatTime = c))
        : (e.summon &&
            u > 0 &&
            (() => {
              const hs = t.kind === "hero" ? t : t.summon ? n.byId.get(t.summon.ownerId) : null;
              hs && hs.kind === "hero" && hs.team !== e.team && (e.summon._heroDamagers ??= new Map()).set(hs.id, c);
            })(),
          t.kind === "hero" && Ss(e)
            ? (t.dmgTower += p)
            : e.kind === "monster" && (onMinigameMonsterDamage(n, e, t), DW(n, e, t)))),
    n.emit({
      type: "damage",
      targetId: e.id,
      sourceId: t ? t.id : -1,
      amount: p,
      dtype: i,
      crit: r,
      pos: dmgPos,
      skill: a === "skill",
      dot: a === "dot",
    }),
    e.kind === "hero" &&
      (Ba(e, "recall") && Va(n, e, "recall"),
      t && (t.kind === "hero" || Ss(t)) && Ba(e, "restore") && Va(n, e, "restore")),
    !saved && e.hp <= 0 && ((e.hp = 0), nj(n, e, t)),
    e.kind === "hero" && a !== "env")
  ) {
    const g = e.h.hooks;
    for (let y = 0; y < g.length; y++) {
      const v = g[y];
      v.onDamageTaken && v.onDamageTaken(n, e, t, p, f);
    }
  }
  // 漂浮女脑袋的「暴怒印记」：队友命中被标记的敌人时，按印记存下的数值追加一次物理伤害。
  // 递归保护 —— 追加伤害自身带 girlhead_mark 来源，不会再触发一次。
  if (p > 0 && e.alive && t && t.team !== e.team && a !== "env" && o !== "girlhead_mark" && e.buffs?.length) {
    const mk = Dh(e, "girlhead_fury_mark");
    if (mk) {
      const src = n.byId.get(mk.sourceId);
      if (src && t.team === src.team && t.id !== mk.sourceId) {
        Va(n, e, "girlhead_fury_mark");
        const bonus = mk.value || 0;
        if (bonus > 0) {
          Bo(n, src, e, bonus, "physical", "proc", "girlhead_mark", !1);
        }
        n.fx("girlhead_mark_proc", Cs(e.pos), src.team, { unitId: src.id, targetId: e.id });
      }
    }
  }
  if (t && t.kind === "hero")
    if (a === "skill") {
      const g = t.h.hooks;
      for (let y = 0; y < g.length; y++) {
        const v = g[y];
        v.onSkillHit && v.onSkillHit(n, t, e, p, f);
      }
      if (t.alive && t.stats.spellVamp > 0 && !Ss(e)) {
        const sv = p * t.stats.spellVamp * (e.kind === "hero" ? 1 : 0.45);
        sv > 0 && gy(n, t, t, sv);
      }
    } else if (a === "basic" && t.alive && t.stats.lifesteal > 0 && !Ss(e)) {
      const ls = p * t.stats.lifesteal,
        got = gy(n, t, t, ls),
        over = ls - got;
      if (over > 0) {
        const g = t.h.hooks;
        for (let y = 0; y < g.length; y++) {
          const v = g[y];
          v.onLifestealOverheal && v.onLifestealOverheal(n, t, over);
        }
      }
    }
  return p;
}

function gy(n, t, e, s, i = !1) {
  if (!e.alive || !(s > 0)) return 0;
  // 重伤减疗：目标带 grievous 状态时按最高重伤比例削减治疗与回血
  let cut = 0;
  for (let k = 0; k < e.buffs.length; k++) {
    const bf = e.buffs[k];
    if (bf.id === "grievous" && bf.value > cut) cut = bf.value;
  }
  const eff = cut > 0 ? s * Math.max(0.1, 1 - cut) : s;
  const a = e.hp;
  if (e.kind === "hero" && e.heroId === "skeleton" && e.skel) {
    const sk = e.skel,
      pCap = (pk) => (pk === "head" ? sk.headCap || sk.cap : sk.cap);
    let totalMissing = 0;
    for (const pk of ["head", "body", "arm", "leg"]) {
      const c0 = pCap(pk);
      if (sk[pk] > 0 && sk[pk] < c0) totalMissing += c0 - sk[pk];
    }
    if (totalMissing > 1e-6) {
      const actual = Math.min(eff, totalMissing);
      for (const pk of ["head", "body", "arm", "leg"]) {
        const c0 = pCap(pk);
        if (sk[pk] > 0 && sk[pk] < c0) {
          const miss = c0 - sk[pk];
          sk[pk] = Math.min(c0, sk[pk] + actual * (miss / totalMissing));
        }
      }
      e.hp = sk.head + sk.body + sk.arm + sk.leg;
    }
  } else {
    e.hp = Math.min(e.stats.maxHp, a + eff);
  }
  const o = e.hp - a;
  return (
    o >= 1 && !i && n.emit({ type: "heal", targetId: e.id, amount: o, pos: { x: e.pos.x, y: e.pos.y } }),
    o
  );
}

function nj(n, t, e) {
  if (!t.alive) return;
  const s = n.state;
  ((t.alive = !1), (t.hp = 0));
  const i = t.rt;
  ((i.windupLeft = 0),
    (i.windupTarget = -1),
    i.dash && iu(n, t, "interrupted"),
    dj(n, t),
    t.id === n.state.playerId && screenFx.setWarpStacks(0),
    Hl(t),
    (i.act = null),
    (i.lockUntil = 0),
    (t.targetId = -1),
    (t.anim = "dead"),
    (t.animStart = s.time),
    (t.animDur = 1.5));
  const a = t.kind === "hero" ? _W(n, t, e) : null,
    o = a ? a.id : e ? e.id : -1;
  switch (
    (n.emit({
      type: "death",
      unitId: t.id,
      kind: t.kind,
      team: t.team,
      killerId: o,
      pos: { x: t.pos.x, y: t.pos.y },
    }),
    t.kind)
  ) {
    case "hero":
      wW(n, t, a, e);
      break;
    case "minion":
      MW(n, t, e);
      break;
    case "monster":
      NW(n, t, e);
      break;
    case "tower":
      qW(n, t, e);
      break;
    case "core":
      XW(n, t);
      break;
  }
}

function xy(n, t) {
  t.rt.revealUntil = n.state.time + ui.revealOnAttack;
}

function yy(n, t, e = 0) {
  if (t.tdSegs && t.tdSegs.length > 0) {
    const segs = t.tdSegs;
    for (let k = 0; k < segs.length; k++) {
      const sg = segs[k];
      if (sg.burrow >= 0.85 || (t.rt?.untargetable && k === 0)) continue;
      const sr = n.stats.attackRange + sg.r + e,
        dx = n.pos.x - sg.x,
        dy = n.pos.y - sg.y;
      if (dx * dx + dy * dy <= sr * sr) return !0;
    }
    return !1;
  }
  const s = n.stats.attackRange + t.radius + e,
    i = n.pos.x - t.pos.x,
    a = n.pos.y - t.pos.y;
  return i * i + a * a <= s * s;
}

function Ga(n) {
  const t = n.rt;
  t.windupLeft <= 0 ||
    ((t.windupLeft = 0), (t.windupTarget = -1), (t.atkCd = 0), t.act === "attack" && (t.act = null));
}

// 漂浮女脑袋的「飞吻」形态：普攻可以选友军（贴上去亲一下加护盾/治疗）。
// 其它英雄这个判断恒为 false，所以把 Ui 换成 canAtkTarget 对别人没有影响。
function isKissAllyTarget(t, o) {
  return !!(
    t &&
    o &&
    o.alive &&
    o.kind === "hero" &&
    o.team === t.team &&
    o.id !== t.id &&
    t.heroId === "girlhead" &&
    Ba(t, "girlhead_form_kiss")
  );
}

function canAtkTarget(t, o) {
  return Ui(t, o) || isKissAllyTarget(t, o);
}

function sj(n, t) {
  const e = t.rt,
    s = n.state.time;
  return (
    t.alive &&
    !e.stunned &&
    !e.charmed &&
    !e.highSight &&
    !e.noAttack &&
    e.dash === null &&
    e.windupLeft <= 0 &&
    e.atkCd <= 0 &&
    s >= e.lockUntil &&
    s >= e.disarmUntil
  );
}

function ij(n, t, e) {
  const s = t.rt,
    i = 1 / Math.max(0.1, t.stats.attackSpeed),
    a = Math.min(i, LV),
    tp = tdAimPt(e, t.pos.x, t.pos.y);
  if (
    ((s.atkCd = i),
    (s.windupLeft = a * s.atk.windup),
    (s.windupTarget = e.id),
    (s.windupSegIdx = tp ? tp.idx : -1),
    (t.targetId = e.id),
    Bm(t, tp ? tp.x : e.pos.x, tp ? tp.y : e.pos.y),
    eu(n, t, "attack", a, !0),
    n.emit({ type: "attack", unitId: t.id, targetId: e.id }),
    t.kind === "hero")
  ) {
    Ba(t, "recall") && Va(n, t, "recall");
    const o = t.h.hooks;
    for (let r = 0; r < o.length; r++) {
      const l = o[r];
      l.onBasicAttackStart && l.onBasicAttackStart(n, t, e);
    }
  }
}

function $m(n, t, e) {
  const s = t.rt;
  if ((s.atkCd > 0 && (s.atkCd -= e), s.windupLeft <= 0)) return;
  const i = n.byId.get(s.windupTarget);
  if (s.stunned || s.charmed || !i || !canAtkTarget(t, i) || !yy(t, i, KW)) {
    Ga(t);
    return;
  }
  if (((s.windupLeft -= e), s.windupLeft > 1e-9)) return;
  const segPick = s.windupSegIdx;
  ((s.windupLeft = 0), (s.windupTarget = -1), (s.windupSegIdx = -1), xy(n, t));
  const a = s.atk;
  if (a.visual) {
    const o = FW(n, { visual: a.visual, owner: t, from: t.pos, target: i, speed: a.projSpeed, onHit: aj });
    if (i.heroId === "thunderdragon" && i.tdSegs) {
      const near = tdClosestExposedSeg(i, t.pos.x, t.pos.y);
      o.tdSegIdx = near ? near.idx : segPick >= 0 ? segPick : 0;
    }
    ((o.basic = !0),
      (o.ad = t.stats.ad),
      (o.dtype = a.dtype),
      (o.vsStructure = a.vsStructure),
      (o.vsMinion = a.vsMinion));
    if (t.kind === "hero") {
      const hks = t.h.hooks;
      for (let r = 0; r < hks.length; r++) {
        const l = hks[r];
        l.onBasicAttackLaunch && l.onBasicAttackLaunch(n, t, i);
      }
    }
  } else {
    if (i.heroId === "thunderdragon" && i.tdSegs) {
      const near = tdClosestExposedSeg(i, t.pos.x, t.pos.y);
      if (near) tdTagSegHit(n, i, near.idx, near.idx > 0);
    }
    sS(n, t, i, t.stats.ad, a.dtype, a.vsStructure, a.vsMinion);
  }
}

function aj(n, t, e) {
  const s = n.byId.get(t.ownerId) ?? null;
  sS(n, s, e, t.ad, t.dtype, t.vsStructure, t.vsMinion);
}

function oj(n, t, e) {
  Bo(n, n.byId.get(e.sourceId) ?? null, t, e.value, "true", "dot");
}

const _i = { mult: 1, bonus: 0, bonusPhysical: 0, bonusMagic: 0, bonusTrue: 0, forceCrit: !1, noCrit: !1 };

function rj(n, t, e) {
  if (t.rt.blinded) {
    n.fx("xuesong_blind_miss", e.pos, t.team, { unitId: t.id, targetId: e.id });
    return;
  }
  ((_i.mult = 1),
    (_i.bonus = 0),
    (_i.bonusPhysical = 0),
    (_i.bonusMagic = 0),
    (_i.bonusTrue = 0),
    (_i.forceCrit = !1),
    (_i.noCrit = !1));
  const s = t.h.hooks;
  for (let u = 0; u < s.length; u++) {
    const m = s[u];
    m.modifyBasicAttack && m.modifyBasicAttack(n, t, e, _i);
  }
  const i = t.stats,
    a = Ss(e),
    o = !_i.noCrit && !a && (_i.forceCrit || (i.critChance > 0 && n.rng.next() < i.critChance)),
    r = i.ad * _i.mult * (o ? i.critDamage : 1) + _i.bonus,
    l = _i.bonusPhysical,
    c = _i.bonusMagic,
    f = _i.bonusTrue,
    isSkelHead = t.heroId === "skeleton" && t.skel && t.skel.body <= 0,
    d = isSkelHead ? "magic" : t.rt.atk.dtype;
  let hitPos = e.pos;
  if (e.heroId === "thunderdragon" && e.tdSegs) {
    const fresh = e.h._tdHitSeg !== void 0 && e.h._tdHitSeg !== null && n.state.time - (e.h._tdHitSegAt ?? -9) <= 0.06;
    const idx = fresh ? e.h._tdHitSeg : tdNearestSegIdx(e, t.pos.x, t.pos.y, !1);
    if (!fresh) tdTagSegHit(n, e, idx, idx > 0);
    if (e.tdSegs[idx]) hitPos = { x: e.tdSegs[idx].x, y: e.tdSegs[idx].y };
  }
  isSkelHead ||
    n.fx(o ? "hit_crit" : d === "magic" ? "hit_magic" : "hit_physical", hitPos, t.team, {
      unitId: t.id,
      targetId: e.id,
    });
  const h = Bo(n, t, e, isSkelHead ? r + c : r, d, "basic", null, o);
  (l > 0 && Bo(n, t, e, l, isSkelHead ? "magic" : "physical", "proc"),
    !isSkelHead && c > 0 && Bo(n, t, e, c, "magic", "proc"),
    f > 0 && Bo(n, t, e, f, "true", "proc"),
    !a &&
      e.alive &&
      Ba(t, "ember_might") &&
      (Wn(n, e, "burn", {
        sourceId: t.id,
        duration: ZW,
        merge: "replace",
        key: "ember",
        value: yn.emberBurnBase + yn.emberBurnPerLevel * t.level,
        tickInterval: JW,
        onTick: oj,
      }),
      Wn(n, e, "slow", { sourceId: t.id, duration: QW, value: yn.emberSlow, key: "ember" })));
  for (let u = 0; u < s.length; u++) {
    const m = s[u];
    m.onBasicAttackHit && m.onBasicAttackHit(n, t, e, h, o);
  }
}

function sS(n, t, e, s, i, a, o) {
  if (!e.alive) return;
  if (t && t.kind === "hero") {
    rj(n, t, e);
    return;
  }
  if (t && t.rt.blinded) {
    n.fx("xuesong_blind_miss", e.pos, t.team, { unitId: t.id, targetId: e.id });
    return;
  }
  let r = s;
  Ss(e) && (r *= a);
  let l = i === "magic" ? "hit_magic" : "hit_physical";
  if (t && Ss(t)) {
    if (((l = "hit_tower"), e.kind === "minion")) r *= yr.minionMult;
    else if (e.kind === "hero") {
      const c = `t${t.id}`,
        f = Dh(e, "tower_focus", c);
      ((r *= 1 + Math.min(yr.rampMax, yr.rampPerHit * (f ? f.stacks : 0))),
        Wn(n, e, "tower_focus", {
          sourceId: t.id,
          duration: tj,
          key: c,
          stacks: 1,
          maxStacks: Math.max(1, Math.round(yr.rampMax / yr.rampPerHit)),
        }));
    }
  } else e.kind === "minion" && (r *= o);
  let hitPos = e.pos;
  if (e.heroId === "thunderdragon" && e.tdSegs) {
    const fresh = e.h._tdHitSeg !== void 0 && e.h._tdHitSeg !== null && n.state.time - (e.h._tdHitSegAt ?? -9) <= 0.06;
    const idx = fresh ? e.h._tdHitSeg : t && t.pos ? tdNearestSegIdx(e, t.pos.x, t.pos.y, !1) : 0;
    if (!fresh) tdTagSegHit(n, e, idx, idx > 0);
    if (e.tdSegs[idx]) hitPos = { x: e.tdSegs[idx].x, y: e.tdSegs[idx].y };
  }
  if (t && t.summon) {
    if (t.summon.customBasicAttack) {
      t.summon.customBasicAttack(n, t, e);
      return;
    }
    const owner = n.byId.get(t.summon.ownerId) ?? t;
    const nonHeroMult = t.summon.vsNonHero ?? 1;
    const mainDmg = e.kind !== "hero" ? r * nonHeroMult : r;
    n.fx(l, hitPos, t.team, { unitId: t.id, targetId: e.id });
    const dealt = Bo(n, owner, e, mainDmg, i, "proc");
    if (t.summon.onHit) t.summon.onHit(n, t, e, mainDmg);
    if (owner && owner.kind === "hero" && owner.alive && owner.stats.spellVamp > 0 && !Ss(e) && dealt > 0) {
      gy(n, owner, owner, dealt * owner.stats.spellVamp * 0.4);
    }
    if (t.summon.cleaveRadius > 0) {
      const cleaveFx = i === "physical" ? "hit_physical" : "hit_magic",
        cleaveMult = t.summon.cleaveMult ?? 0.72,
        others = Pr(n, hitPos, t.summon.cleaveRadius, ia(t.team, { structures: !1 }));
      for (let k = 0; k < others.length; k++) {
        const u = others[k];
        if (u.id === e.id) continue;
        const cDmg = (u.kind !== "hero" ? r * nonHeroMult : r) * cleaveMult;
        n.fx(cleaveFx, u.pos, t.team, { unitId: t.id, targetId: u.id });
        Bo(n, owner, u, cDmg, i, "proc");
      }
    }
    return;
  }
  (n.fx(l, hitPos, t ? t.team : 2, { targetId: e.id }), Bo(n, t, e, r, i, "basic"));
  if (t && t.kind === "monster") {
    // 粪海狂蛆远程喷粪普攻：33% 概率在落点掉落一块粪污
    if (t.monsterType === "abyss_drake") {
      n.fx("maggot_onhit", hitPos, 2, { unitId: t.id, targetId: e.id });
      if (n.rng.next() < 0.33) spawnDrakePoop(n, t, hitPos);
    }
    // 肥石巨人普攻附带 1 秒眩晕（对每个单位 4 秒内最多生效一次）
    if (t.monsterType === "star_colossus" && e.alive && !Ss(e)) {
      const cdMap = (t.mon.stunUntil ??= new Map());
      if (n.state.time >= (cdMap.get(e.id) || 0)) {
        Wn(n, e, "stun", { duration: 1.0, sourceId: t.id, key: "colossus_aa_stun", merge: "max" });
        cdMap.set(e.id, n.state.time + 4.0);
      }
    }
  }
}

function Gm(n, t, e, s, i) {
  const a = t.rt,
    tp = tdAimPt(e, t.pos.x, t.pos.y),
    tx = tp ? tp.x : e.pos.x,
    ty = tp ? tp.y : e.pos.y;
  return a.windupLeft > 0
    ? ((t.kind === "tower" || t.kind === "core") && Bm(t, tx, ty), !0)
    : yy(t, e)
      ? (sj(n, t) ? ij(n, t, e) : n.state.time >= a.lockUntil && !a.stunned && Bm(t, tx, ty), !0)
      : (i &&
          !a.rooted &&
          !a.stunned &&
          a.dash === null &&
          n.state.time >= a.lockUntil &&
          // 蛤蟆没有「迈步」这回事：普攻/点地追击一律交给蹦跳（Bm 是它自己的单跳），
          // 否则会被 dy 的连续行走把蹦跳节奏打乱。
          (t.heroId === "frog" && !Ba(t, "frog_run") ? Bm(t, tx, ty) : dy(n, t, tx, ty, s)),
        !1);
}

const lj = new Set(["stun", "airborne", "root", "silence", "xuesong_lifted"]),
  HERO_BUFF_STATS = new Map(),
  Vm = new Set(["slow", "haste", "attack_speed", "frost_insight", "star_blessing", "scallion_shred", "maggot_aura", "horseman_charge", "horseman_trample", "cow_gains", "cow_exhaust", "cow_giant", "monkey_ult", "monkey_stick_len", "item_armor_shred", "item_mr_shred", "item_vamp_stack", "item_shield_buff", "doll_overclock", "doll_mega_overdrive", "skeleton_arm_buff", "skeleton_head_roll", "skeleton_no_arm", "skeleton_no_leg", "skate_rush", "dungbeetle_pushing", "dungbeetle_pickup_slow", "dungbeetle_ult"]),
  cj = new Set(["chijin_spin"]);

function iS(n, t) {
  return !!(
    n.kind === "tower" ||
    n.kind === "core" ||
    n.invulnerable ||
    n.rt.untargetable ||
    n.rt.unstoppable ||
    (t === "slow" && n.rt.slowImmune) ||
    (n.kind === "monster" && t !== "slow" && rn[n.monsterType].epic)
  );
}

function Dh(n, t, e) {
  const s = n.buffs;
  for (let i = 0; i < s.length; i++) {
    const a = s[i];
    if (a.id === t && (e === void 0 || a.key === e)) return a;
  }
  return null;
}

function Ba(n, t) {
  const e = n.buffs;
  for (let s = 0; s < e.length; s++) if (e[s].id === t) return !0;
  return !1;
}

function am(n, t) {
  let e = 0;
  const s = n.buffs;
  for (let i = 0; i < s.length; i++) s[i].id === t && s[i].stacks > e && (e = s[i].stacks);
  return e;
}

function Vf(n) {
  const t = n.rt;
  let e = !1,
    s = !1,
    i = !1,
    a = !1,
    o = !1,
    r = !1,
    l = !1,
    blinded = !1,
    highSight = !1,
    noAtk = !1,
    mgUlt = !1,
    mgSky = !1,
    // 魅惑（漂浮女脑袋大招）：被魅惑的单位沉默 + 不能主动攻击，普攻目标改成魅惑者指定的敌人
    charmed = !1,
    charmedBy = -1,
    c = null,
    f = 0;
  const d = n.buffs;
  for (let h = 0; h < d.length; h++) {
    const u = d[h];
    switch (u.id) {
      case "stun":
        e = !0;
        break;
      case "airborne":
        c = u;
        break;
      case "root":
        s = !0;
        break;
      case "silence":
        i = !0;
        break;
      case "charm":
        i = !0;
        noAtk = !0;
        charmed = !0;
        charmedBy = u.sourceId ?? -1;
        break;
      case "blind":
        blinded = !0;
        break;
      case "xuesong_pole":
        a = !0;
        s = !0;
        highSight = !0;
        break;
      case "xuesong_lifted":
        e = !0;
        s = !0;
        i = !0;
        break;
      case "stone_train":
      case "cow_squat":
        s = !0;
        break;
      case "scallion_beam":
        s = !0;
        i = !0;
        break;
      case "untargetable":
        a = !0;
        break;
      // 金身：不能动不能打（当成眩晕），同时不可选中 + 免疫伤害。
      // Bo() 开头就会因为 invulnerable/untargetable 直接返回 0，所以不用另写免伤分支。
      case "stasis":
      case "paperboy_ghost_return":
        e = !0;
        a = !0;
        r = !0;
        break;
      case "unstoppable":
        o = !0;
        break;
      case "paperboy_crane_guard":
      case "horseman_neigh_guard":
        o = !0;
        l = !0;
        break;
      case "cleat_anchor":
        s = !0;
        o = !0;
        l = !0;
        break;
      case "horseman_kick_charge":
      case "slime_ball_charge":
        s = !0;
        noAtk = !0;
        break;
      case "slime_puddle":
        a = !0;
        break;
      case "slime_absorbed":
        s = !0;
        break;
      case "magnet_s1_spin":
        noAtk = !0;
        break;
      case "magnet_ult":
        noAtk = !0;
        i = !0;
        mgUlt = !0;
        break;
      case "magnet_ult_sky":
        a = !0;
        noAtk = !0;
        i = !0;
        mgSky = !0;
        break;
      case "magnet_ult_victim":
        e = !0;
        s = !0;
        i = !0;
        a = !0;
        break;
      case "kangaroo_ult_fly":
        a = !0;
        r = !0;
        o = !0;
        l = !0;
        s = !0;
        i = !0;
        noAtk = !0;
        break;
      case "kangaroo_fly_passenger":
        a = !0;
        r = !0;
        o = !0;
        l = !0;
        i = !0;
        noAtk = !0;
        break;
      case "niumo_march":
        o = !0;
        noAtk = !0;
        break;
      case "respawn_guard":
        r = !0;
        break;
      case "skeleton_invuln":
        r = !0;
        o = !0;
        l = !0;
        break;
      case "dungbeetle_pushing":
        noAtk = !0;
        break;
      case "dungbeetle_dig":
        s = !0;
        noAtk = !0;
        break;
      case "dungbeetle_ult":
        noAtk = !0;
        o = !0;
        l = !0;
        break;
      case "dungbeetle_swallowed":
        e = !0;
        s = !0;
        i = !0;
        a = !0;
        break;
      case "colossus_thrown":
        e = !0;
        s = !0;
        i = !0;
        a = !0;
        noAtk = !0;
        break;
      case "thunderdragon_diving":
        noAtk = !0;
        break;
      case "frog_ult_boil":
        // 蛤蟆开大期间满背毒包，只能蹦跳撞人，普攻键和点人都不该生效
        noAtk = !0;
        break;
      case "thunderdragon_burrow":
        a = !0;
        noAtk = !0;
        break;
      case "thunderdragon_ult_cast":
        s = !0;
        noAtk = !0;
        break;
      case "thunderdragon_mini_burrow":
        a = !0;
        r = !0;
        o = !0;
        l = !0;
        noAtk = !0;
        break;
      case "shield":
        f += u.value;
        break;
      default:
        cj.has(u.id) && (l = !0);
        break;
    }
  }
  mgUlt && !mgSky && (s = !0);
  ((t.stunned = e || c !== null),
    (t.airborne = c),
    (t.rooted = s),
    (t.silenced = i),
    (t.untargetable = a),
    (t.unstoppable = o),
    (t.slowImmune = l),
    (t.blinded = blinded),
    (t.highSight = highSight),
    (t.noAttack = noAtk),
    (t.charmed = charmed),
    (t.charmedBy = charmedBy),
    (n.shield = f),
    n.kind === "hero" && (n.invulnerable = r));
}

function isKangarooSuppressed(u) {
  if (!u || !u.alive) return !0;
  for (let i = 0; i < u.buffs.length; i++) {
    const bid = u.buffs[i].id;
    if (
      bid === "stasis" ||
      bid === "xuesong_lifted" ||
      bid === "magnet_ult_victim" ||
      bid === "dungbeetle_swallowed" ||
      bid === "colossus_thrown"
    )
      return !0;
  }
  return !1;
}

function A6(n, t, e) {
  const s = t.rt;
  (s.dash && s.dash.mode !== "forced" && iu(n, t, "interrupted"),
    e &&
      (Ga(t),
      s.act !== null && s.act !== "spin" && (s.act = null),
      t.kind === "hero" && ((t.h.pendingCast = null), Ba(t, "recall") && Va(n, t, "recall"))));
}

function Wn(n, t, e, s) {
  if (!t.alive || t.summon?.isWard) return null;
  // 护盾效率：按"给盾的人"放大，并受电光独龙「导电」层数（每层 -1%）削减
  if (e === "shield" && (s.value ?? 0) > 0) {
    const src = (s.sourceId ?? -1) >= 0 ? n.byId.get(s.sourceId) : null,
      sp = (src ?? t).stats?.shieldPower ?? 0,
      cond = Dh(t, "thunderdragon_conductive"),
      condCut = cond && cond.stacks > 0 ? Math.max(0, 1 - cond.stacks * 0.01) : 1;
    (sp > 0 || condCut < 1) && (s = { ...s, value: Math.max(0, s.value * (1 + sp) * condCut) });
  }
  const i = lj.has(e);
  if ((i || e === "slow") && iS(t, e)) return null;
  const a = s.sourceId ?? -1;
  // 电光独龙：胸、腹、尾三节身躯免疫所有控制与减速（仅头部可被控/减速）
  if ((i || e === "slow") && t.heroId === "thunderdragon" && t.tdSegs && a >= 0 && a !== t.id) {
    const lh = t.h?._tdLastSegHit;
    let segIdx = lh && n.state.time - lh.time <= 0.06 ? lh.idx : -1;
    if (segIdx < 0) {
      const srcU = n.byId.get(a);
      if (srcU && srcU.pos) segIdx = tdNearestSegIdx(t, srcU.pos.x, srcU.pos.y, !1);
    }
    if (segIdx > 0) return null;
  }
  // 韧性：减少眩晕/定身/沉默/减速的持续时间（击飞不吃韧性）
  let o = s.duration;
  if ((e === "stun" || e === "root" || e === "silence" || e === "slow") && t.stats?.tenacity > 0 && o > 0) {
    o = Math.max(0.15, o * (1 - Math.min(0.6, t.stats.tenacity)));
  }
  const r = s.value ?? 0,
    l = s.stacks ?? 1,
    c = s.key ?? (i ? "cc" : e === "shield" ? `#${n.buffSeq++}` : `s${a}`),
    f = n.state.time;
  let d = Dh(t, e, c);
  if (d) {
    const h = s.maxStacks ?? d.maxStacks;
    ((d.maxStacks = h),
      h > 1
        ? ((d.stacks = Math.min(h, d.stacks + l)),
          (d.timeLeft = o),
          (d.duration = o),
          (d.startTime = f),
          s.value !== void 0 && (d.value = r))
        : s.merge === "replace"
          ? ((d.timeLeft = o), (d.duration = o), (d.value = r), (d.startTime = f))
          : (o > d.timeLeft && ((d.timeLeft = o), (d.duration = o), (d.startTime = f)),
            r > d.value && (d.value = r)),
      (d.sourceId = a),
      s.onTick && (d.onTick = s.onTick),
      s.onExpire && (d.onExpire = s.onExpire),
      s.onRemove && (d.onRemove = s.onRemove));
  } else {
    const h = s.maxStacks ?? 1;
    ((d = {
      id: e,
      sourceId: a,
      timeLeft: o,
      duration: o,
      stacks: Math.min(h, Math.max(1, l)),
      value: r,
      key: c,
      maxStacks: h,
      startTime: f,
      tickInterval: s.tickInterval ?? 0,
      tickLeft: s.tickInterval ?? 0,
      onTick: s.onTick ?? null,
      onExpire: s.onExpire ?? null,
      onRemove: s.onRemove ?? null,
    }),
      G0(d, "onTick", "onExpire", "onRemove"),
      t.buffs.push(d));
  }
  Vf(t);
  i && Ba(t, "stone_train") && Va(n, t, "stone_train");
  i && Ba(t, "cow_squat") && Va(n, t, "cow_squat");
  i && Ba(t, "skate_rush") && Va(n, t, "skate_rush");
  (e === "stun" || e === "airborne" || e === "silence" || e === "xuesong_lifted" || e === "stasis") &&
    Ba(t, "scallion_beam") &&
    Va(n, t, "scallion_beam");
  e === "stun" || e === "airborne" || e === "stasis" || e === "xuesong_lifted"
    ? A6(n, t, !0)
    : e === "root" && A6(n, t, !1);
  (t.kind === "hero" || Vm.has(e)) && _o(n, t);
  // 控人触发装备被动（防暴盾牌/水泥墩等）
  if (
    !s._fromItem &&
    !n._inCCProc &&
    a >= 0 &&
    t.kind === "hero" &&
    (i || e === "slow" || e === "blind" || e === "xuesong_lifted" || e === "magnet_ult_victim")
  ) {
    const src = n.byId.get(a);
    if (src && src.alive && src.kind === "hero" && src.team !== t.team) {
      n._inCCProc = !0;
      try {
        const hks = src.h.hooks;
        for (let hi = 0; hi < hks.length; hi++) {
          const hk = hks[hi];
          hk.onApplyCC && hk.onApplyCC(n, src, t, e);
        }
      } finally {
        n._inCCProc = !1;
      }
    }
  }
  // 套盾触发装备被动（消防栓等）
  if (e === "shield" && (s.value ?? 0) > 0 && !s._fromItem && !n._inShieldProc && a >= 0 && t.kind === "hero") {
    const src = n.byId.get(a);
    if (src && src.alive && src.kind === "hero" && src.team === t.team) {
      n._inShieldProc = !0;
      try {
        const hks = src.h.hooks;
        for (let hi = 0; hi < hks.length; hi++) {
          const hk = hks[hi];
          hk.onShieldGiven && hk.onShieldGiven(n, src, t, d);
        }
      } finally {
        n._inShieldProc = !1;
      }
    }
  }
  return d;
}

function au(n, t, e) {
  (e.id === "recall" && t.rt.act === "channel" && (t.rt.act = null), e.onRemove && e.onRemove(n, t, e));
}

function fj(n, t, e) {
  const s = t.buffs.indexOf(e);
  return s < 0
    ? !1
    : (t.buffs.splice(s, 1),
      Vf(t),
      au(n, t, e),
      t.alive && (t.kind === "hero" || Vm.has(e.id)) && _o(n, t),
      !0);
}

function Va(n, t, e, s) {
  const i = t.buffs;
  let a = null;
  for (let o = i.length - 1; o >= 0; o--) {
    const r = i[o];
    r.id !== e || (s !== void 0 && r.key !== s) || (i.splice(o, 1), a ? a.push(r) : (a = [r]));
  }
  if (!a) return !1;
  Vf(t);
  for (const o of a) au(n, t, o);
  return (t.alive && (t.kind === "hero" || Vm.has(e)) && _o(n, t), !0);
}

function dj(n, t) {
  const e = t.buffs;
  if (e.length === 0) return;
  const s = e.slice();
  ((e.length = 0), Vf(t));
  for (const i of s) au(n, t, i);
}

const Nd = [],
  Fd = [];

function hj(n, t, e) {
  const s = t.buffs;
  if (s.length === 0) return;
  ((Nd.length = 0), (Fd.length = 0));
  for (let o = 0; o < s.length; o++) {
    const r = s[o];
    (r.tickInterval > 0 &&
      r.onTick &&
      ((r.tickLeft -= e), r.tickLeft <= 1e-9 && ((r.tickLeft += r.tickInterval), Nd.push(r))),
      (r.timeLeft -= e),
      r.timeLeft <= 1e-9 && Fd.push(r));
  }
  if (Nd.length === 0 && Fd.length === 0) return;
  const i = Nd.length > 0 ? Nd.slice() : null,
    a = Fd.length > 0 ? Fd.slice() : null;
  if (i)
    for (const o of i) {
      if (!t.alive) return;
      s.indexOf(o) >= 0 && o.onTick && o.onTick(n, t, o);
    }
  if (a) {
    let o = !1;
    for (const r of a) {
      if (!t.alive) return;
      const l = s.indexOf(r);
      l < 0 ||
        r.timeLeft > 1e-9 ||
        (s.splice(l, 1),
        Vf(t),
        r.onExpire && r.onExpire(n, t, r),
        au(n, t, r),
        (t.kind === "hero" || Vm.has(r.id)) && (o = !0));
    }
    o && t.alive && _o(n, t);
  }
}

function uj(n, t, e) {
  let s = e;
  for (; s > 0;) {
    let i = null;
    const a = t.buffs;
    for (let r = 0; r < a.length; r++) {
      const l = a[r];
      l.id === "shield" && l.value > 0 && (i === null || l.timeLeft < i.timeLeft) && (i = l);
    }
    if (!i) break;
    const o = Math.min(i.value, s);
    if (((i.value -= o), (s -= o), i.value <= 1e-6)) {
      const r = a.indexOf(i);
      (r >= 0 && a.splice(r, 1),
        n.fx("shield_break", t.pos, t.team, { unitId: t.id }),
        i._onBreak && i._onBreak(n, t),
        au(n, t, i),
        t.alive && t.kind === "hero" && _o(n, t));
    }
  }
  return (Vf(t), s);
}

const R6 = ["s1", "s2", "ult", "recall", "flash"],
  pj = 7,
  aS = 2.5,
  oS = 0.75,
  C6 = 0.5,
  mj = 0.6,
  gj = 12,
  xj = 0.3,
  yj = 2,
  vj = 15;

function Do(n, t, e, s = !1) {
  return (t.isPlayer && !s && n.emit({ type: "reject", unitId: t.id, reason: e }), !1);
}

function vy(n, t) {
  Ba(t, "recall") && Va(n, t, "recall");
}

function rS(n) {
  const t = [],
    e = BV(n.heroId);
  e && t.push(e);
  // 同名唯一被动按最高等次（同级按更贵）生效，保证小件升级大件或同时拿着大小件时自动取强版
  const best = new Map();
  for (const i of n.items) {
    if (!i) continue;
    const a = ln[i];
    if (!a || !a.passive) continue;
    const pid = a.passive.id,
      prev = best.get(pid);
    if (!prev || a.tier > prev.tier || (a.tier === prev.tier && a.cost > prev.cost)) best.set(pid, a);
  }
  for (const a of best.values()) {
    const o = HV(a);
    o && t.push(o);
  }
  n.h.hooks = t;
}

function lS(n, t) {
  (rS(t), _o(n, t));
}

const CONSUMABLE_SLOT = 6,
  CONSUMABLE_ORDER = [6, 0, 1, 2, 3, 4, 5];

function isHeroInFountain(n, t) {
  if (!t.alive) return !0;
  const b = getTeamBase(n.map, t.team);
  if (!b) return !1;
  return inBaseFountainOrShop(n.map, b, t.pos.x, t.pos.y, 1.5);
}

function isHeroInJungle(n, t) {
  if (t.inFountain) return !1;
  for (let i = 0; i < n.camps.length; i++) {
    const cp = n.camps[i].def.pos,
      dx = t.pos.x - cp.x,
      dy = t.pos.y - cp.y;
    if (dx * dx + dy * dy <= 11 * 11) return !0;
  }
  const l = n.lanes;
  if (l && l.top && l.mid && l.bot) {
    l.top.project(t.pos.x, t.pos.y);
    if (l.top.lateral <= 6.2) return !1;
    l.mid.project(t.pos.x, t.pos.y);
    if (l.mid.lateral <= 6.2) return !1;
    l.bot.project(t.pos.x, t.pos.y);
    if (l.bot.lateral <= 6.2) return !1;
    return !0;
  }
  return !1;
}

function firstGearSlot(a) {
  for (let k = 0; k < CONSUMABLE_SLOT; k++) if (a[k] === null) return k;
  return -1;
}

function clearShopUndo(t) {
  if (t?.shopUndo?.length) t.shopUndo.length = 0;
}

function captureShopSnap(t) {
  return {
    prevItems: [...t.items],
    prevItemN: [...t.rt.itemN],
    prevItemCd: [...t.rt.itemCd],
    prevBowlStacks: t.rt.bowlStacks ?? 0,
    prevBoughtCons: { ...(t.boughtConsumables || {}) },
    prevLastConsId: t.lastConsId ?? null,
  };
}

function pushShopUndo(n, t, snap, info) {
  if (!snap || !t.isPlayer || !isHeroInFountain(n, t)) return;
  if (!t.shopUndo) t.shopUndo = [];
  t.shopUndo.push({ ...snap, ...info });
  if (t.shopUndo.length > 30) t.shopUndo.shift();
}

function swapItem(n, t, from, to) {
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || from >= t.items.length || to < 0 || to >= t.items.length || from === to)
    return !1;
  const itFrom = t.items[from],
    itTo = t.items[to];
  if (!itFrom && !itTo) return !1;
  if (to === CONSUMABLE_SLOT && itFrom && ln[itFrom]?.category !== "consumable") return !1;
  if (from === CONSUMABLE_SLOT && itTo && ln[itTo]?.category !== "consumable") return !1;
  t.items[from] = itTo;
  t.items[to] = itFrom;
  const cd0 = t.rt.itemCd[from];
  t.rt.itemCd[from] = t.rt.itemCd[to];
  t.rt.itemCd[to] = cd0;
  const n0 = t.rt.itemN[from];
  t.rt.itemN[from] = t.rt.itemN[to];
  t.rt.itemN[to] = n0;
  if (t.shopUndo?.length) {
    for (const u of t.shopUndo) {
      const pi = u.prevItems[from];
      u.prevItems[from] = u.prevItems[to];
      u.prevItems[to] = pi;
      const pn = u.prevItemN[from];
      u.prevItemN[from] = u.prevItemN[to];
      u.prevItemN[to] = pn;
      const pc = u.prevItemCd[from];
      u.prevItemCd[from] = u.prevItemCd[to];
      u.prevItemCd[to] = pc;
      if (u.slot === from) u.slot = to;
      else if (u.slot === to) u.slot = from;
    }
  }
  return !0;
}

function cS(n, t, e, s = !1) {
  const i = ln[e];
  if (!i || i.noBuy) return !1;
  if (t.bannedItems?.has(e)) return Do(n, t, "banned", s);
  const a = t.items;
  const snap = t.isPlayer && isHeroInFountain(n, t) ? captureShopSnap(t) : null;
  // 消耗品：只能在泉水买，优先放进第 7 格（G 键专属消耗品格），满格才顺延到前 6 格。
  if (i.category === "consumable") {
    if (!isHeroInFountain(n, t)) return Do(n, t, "fountain", s);
    const consCost = getHeroItemCost(t, i);
    if (t.gold < consCost) return Do(n, t, "gold", s);
    const maxS = i.stack ?? 1;
    let slot = -1;
    for (let idx = 0; idx < CONSUMABLE_ORDER.length; idx++) {
      const k = CONSUMABLE_ORDER[idx];
      if (a[k] === e && (t.rt.itemN[k] ?? 1) < maxS) {
        slot = k;
        break;
      }
    }
    const fresh = slot < 0;
    if (fresh) {
      for (let idx = 0; idx < CONSUMABLE_ORDER.length; idx++) {
        const k = CONSUMABLE_ORDER[idx];
        if (a[k] === null) {
          slot = k;
          break;
        }
      }
    }
    if (slot < 0) return Do(n, t, "full", s);
    return (
      (t.gold -= consCost),
      (a[slot] = e),
      (t.rt.itemN[slot] = fresh ? 1 : (t.rt.itemN[slot] || 1) + 1),
      (t.rt.itemCd[slot] = 0),
      t.boughtConsumables && (t.boughtConsumables[e] = !0),
      (t.lastConsId = e),
      pushShopUndo(n, t, snap, { itemId: e, slot, count: 1, spent: consCost, auto: !!s, autoCons: !1 }),
      lS(n, t),
      notifyAllyConsumable(n, t, e, !1),
      n.emit(s ? { type: "itemBought", unitId: t.id, itemId: e, auto: !0 } : { type: "itemBought", unitId: t.id, itemId: e }),
      checkPandaBuyViolation(n, t, e),
      !0
    );
  }
  // 合成优先：组件凑齐就吃掉组件、只付差价（仅限前 6 个普通装备格）
  const comb = Sk(t, e),
    itemBaseCost = getHeroItemCost(t, i);
  if (comb) {
    const price = Math.max(0, itemBaseCost - comb.value);
    if (t.gold < price) return Do(n, t, "gold", s);
    t.gold -= price;
    for (const k of comb.slots) a[k] = null;
    const slot = comb.slots[0] ?? firstGearSlot(a);
    a[slot] = e;
    t.rt.itemCd[slot] = 0;
    pushShopUndo(n, t, snap, { itemId: e, slot, count: 1, spent: price, auto: !!s, autoCons: !1 });
    lS(n, t);
    return (
      n.emit(
        s
          ? { type: "itemBought", unitId: t.id, itemId: e, auto: !0, combined: comb.slots.map((k) => k) }
          : { type: "itemBought", unitId: t.id, itemId: e, combined: comb.slots.map((k) => k) },
      ),
      !0
    );
  }
  let o = itemBaseCost,
    r = -1;
  if (i.category === "boots") {
    const l = a.findIndex((c, idx) => idx < CONSUMABLE_SLOT && c !== null && ln[c].category === "boots");
    if (l >= 0) {
      const c = ln[a[l]];
      if (i.tier === 1 || c.id === i.id) return Do(n, t, "full", s);
      ((r = l), (o -= Math.floor(getHeroItemCost(t, c) * Yh)));
    }
  }
  return (
    r < 0 && (r = firstGearSlot(a)),
    r < 0
      ? Do(n, t, "full", s)
      : t.gold < o
        ? Do(n, t, "gold", s)
        : ((t.gold -= o),
          (a[r] = e),
          (t.rt.itemCd[r] = 0),
          pushShopUndo(n, t, snap, { itemId: e, slot: r, count: 1, spent: o, auto: !!s, autoCons: !1 }),
          lS(n, t),
          s
            ? n.emit({ type: "itemBought", unitId: t.id, itemId: e, auto: !0 })
            : n.emit({ type: "itemBought", unitId: t.id, itemId: e }),
          checkPandaBuyViolation(n, t, e),
          !0)
  );
}

function bj(n, t, e) {
  if (!Number.isInteger(e) || e < 0 || e >= t.items.length) return !1;
  const s = t.items[e];
  // 消耗品一次卖光这一格里的全部个数，按个数退款
  const cnt = Math.max(1, t.rt.itemN[e] ?? 0);
  return s
    ? ((t.gold += Math.floor(getHeroItemCost(t, ln[s]) * Yh) * cnt),
      (t.items[e] = null),
      (t.rt.itemCd[e] = 0),
      (t.rt.itemN[e] = 0),
      s === "begging_bowl" && !t.items.includes("begging_bowl") && (t.rt.bowlStacks = 0),
      t.autoBuy && Tk(t.heroId, s, t) && (t.autoBuy = !1),
      clearShopUndo(t),
      lS(n, t),
      !0)
    : !1;
}

function undoShop(n, t) {
  if (!t.shopUndo || !t.shopUndo.length) return !1;
  if (!isHeroInFountain(n, t)) {
    t.shopUndo.length = 0;
    return !1;
  }
  const u = t.shopUndo.pop();
  t.gold += u.spent;
  for (let k = 0; k < t.items.length; k++) {
    t.items[k] = u.prevItems[k] ?? null;
    t.rt.itemN[k] = u.prevItemN[k] ?? 0;
    t.rt.itemCd[k] = u.prevItemCd[k] ?? 0;
  }
  t.rt.bowlStacks = u.prevBowlStacks ?? 0;
  t.boughtConsumables = { ...(u.prevBoughtCons || {}) };
  t.lastConsId = u.prevLastConsId ?? null;
  if (u.autoCons && t.h) t.h.consUndoneInFountain = !0;
  if (!u.autoCons && t.autoBuy && (u.auto || Tk(t.heroId, u.itemId, t))) {
    t.autoBuy = !1;
  }
  lS(n, t);
  t.hp = Math.min(t.hp, t.stats.maxHp);
  t.mana = Math.min(t.mana, t.stats.maxMana);
  u.itemId && ln[u.itemId]?.category === "consumable" && notifyAllyConsumable(n, t, u.itemId, !0);
  n.emit({ type: "itemUndone", unitId: t.id, itemId: u.itemId, spent: u.spent, count: u.count || 1 });
  return !0;
}

function notifyAllyConsumable(n, buyer, itemId, isUndo = !1) {
  for (let hi = 0; hi < n.heroes.length; hi++) {
    const h = n.heroes[hi];
    if (h.team !== buyer.team || !h.h?.hooks) continue;
    for (let ki = 0; ki < h.h.hooks.length; ki++) {
      const hk = h.h.hooks[ki];
      if (isUndo) hk.onAllyConsumableUndo && hk.onAllyConsumableUndo(n, h, buyer, itemId);
      else hk.onAllyConsumableBuy && hk.onAllyConsumableBuy(n, h, buyer, itemId);
    }
  }
}

function applyConsumableEffect(n, t, source, id, mult = 1, castPos = null) {
  if (!t || !t.alive) return !1;
  const act = id && ln[id] ? ln[id].active : null;
  if (!act) return !1;
  const m = Math.max(1, Number(mult) || 1),
    src = source || t,
    here = { x: t.pos.x, y: t.pos.y },
    bKey = m > 1 ? `item_${id}_x${Math.round(m * 100)}` : `item_${id}`;
  switch (act.kind) {
    case "consume": {
      if (act.costHpPct > 0) {
        const pct = Math.min(0.95, act.costHpPct);
        t.hp = Math.max(1, t.hp - t.hp * pct);
      }
      if (act.instantHealPct > 0) xS(n, src, t, t.stats.maxHp * act.instantHealPct * m, !0);
      for (const b of act.buffs ?? []) {
        const val = b.id === "slow" ? b.value : b.value * m;
        Wn(n, t, b.id, { duration: b.duration, value: val, sourceId: src.id, key: bKey });
      }
      if (act.screenFx) {
        if (act.screenFx.type === "warp_dose") {
          const totalTicks = Math.max(1, act.screenFx.ticks || 15),
            interval = Math.max(0.1, act.screenFx.interval || 1),
            startDeaths = t.deaths || 0;
          let leftTicks = totalTicks;
          const doseStep = () => {
            if (!t.alive || (t.deaths || 0) !== startDeaths) return;
            addPsychedelicStack(n, t, src, Math.round(m));
            leftTicks--;
            if (leftTicks > 0) Kj(n, interval, doseStep);
          };
          Kj(n, interval, doseStep);
        } else if (t.id === n.state.playerId) {
          screenFx.add(act.screenFx.type, { dur: act.screenFx.dur, intensity: (act.screenFx.intensity ?? 1) * (m > 1 ? Math.min(2, 1 + 0.35 * (m - 1)) : 1) });
        }
      }
      n.fx("buff_gain", here, t.team, { unitId: t.id });
      break;
    }
    case "ward_enoki": {
      for (const b of act.buffs ?? [])
        Wn(n, t, b.id, { duration: b.duration, value: b.value * m, sourceId: src.id, key: bKey, merge: "replace" });
      const growSec = Math.max(0.5, act.growSec ?? 3),
        wardDur = Math.max(5, (act.wardDur ?? 150) * m),
        fullSight = act.sight ?? 12.5,
        initSight = 6.5,
        wardCnt = Math.min(4, Math.max(1, Math.round(m)));
      for (let wi = 0; wi < wardCnt; wi++) {
        const ang = (wi / Math.max(1, wardCnt)) * Math.PI * 2,
          wPos = wi === 0 ? here : { x: here.x + Math.cos(ang) * 0.9, y: here.y + Math.sin(ang) * 0.9 };
        n.fx("ward_enoki_plant", wPos, t.team, { unitId: t.id, growSec });
        const ward = createSummonUnit(n, t, wPos, {
          minionType: "enoki_ward",
          maxHp: 3,
          ad: 0,
          armor: 0,
          mr: 0,
          attackSpeed: 0.1,
          attackRange: 0,
          moveSpeed: 0,
          radius: 0.52,
          weight: 0,
          sight: initSight,
          facing: t.facing,
          summon: {
            ownerId: t.id,
            modelId: "npc_enoki",
            isWard: !0,
            wardGrowDur: growSec,
            wardAge: 0,
            maxLife: wardDur,
            expiresAt: n.state.time + wardDur,
            fullSight,
            initSight,
            bounty: 15,
            step(sim, u, dt) {
              const sm = u.summon;
              sm.wardAge = (sm.wardAge || 0) + dt;
              const p = Math.min(1, sm.wardAge / Math.max(0.1, sm.wardGrowDur || 3));
              u.rt.sight = (sm.initSight ?? 6.5) + ((sm.fullSight ?? 12.5) - (sm.initSight ?? 6.5)) * p;
              if (sim.state.time >= sm.expiresAt) {
                u.hp = 0;
                nj(sim, u, null);
              }
            },
            onDeath(sim, u) {
              sim.fx("ward_enoki_die", u.pos, u.team, { unitId: u.id });
            },
          },
        });
        n.addUnit(ward);
      }
      break;
    }
    case "flash_egg": {
      const maxRange = act.range ?? 13.5,
        blastR = (act.radius ?? 5.4) * (m > 1 ? Math.min(1.75, 1 + 0.25 * (m - 1)) : 1),
        revealR = (act.revealRadius ?? 9) * (m > 1 ? Math.min(1.6, 1 + 0.2 * (m - 1)) : 1),
        revealDur = (act.revealDur ?? 5) * m,
        blindDur = (act.blindDur ?? 1.5) * (m > 1 ? Math.min(2.2, 1 + 0.25 * (m - 1)) : 1),
        lim = Math.max(10, (n.map?.bound ?? 100) - 1.5);
      let tx = here.x + Math.cos(t.facing) * Math.min(9.5, maxRange),
        ty = here.y + Math.sin(t.facing) * Math.min(9.5, maxRange);
      if (castPos && Number.isFinite(castPos.x) && Number.isFinite(castPos.y)) {
        const vx = castPos.x - here.x,
          vy = castPos.y - here.y,
          d = Math.hypot(vx, vy);
        if (d > 0.05) {
          const useD = Math.min(d, maxRange);
          tx = here.x + (vx / d) * useD;
          ty = here.y + (vy / d) * useD;
          t.facing = Math.atan2(vy, vx);
        }
      }
      tx = Math.max(-lim, Math.min(lim, tx));
      ty = Math.max(-lim, Math.min(lim, ty));
      const dst = { x: tx, y: ty },
        dist = Math.hypot(tx - here.x, ty - here.y),
        flight = Math.max(0.16, Math.min(0.34, dist / 40));
      n.fx("flash_egg_throw", here, t.team, { unitId: t.id, from: here, to: dst, duration: flight });
      Kj(n, flight, () => {
        if (n.state.over) return;
        (n._visionZones ??= []).push({
          team: t.team,
          x: dst.x,
          y: dst.y,
          radius: revealR,
          expiresAt: n.state.time + revealDur,
          highSight: !0,
        });
        Zo(n, {
          visual: "flash_egg_light",
          owner: t,
          pos: dst,
          radius: revealR,
          duration: revealDur,
        });
        n.fx("flash_egg_burst", dst, t.team, { unitId: t.id, radius: blastR, revealRadius: revealR });
        for (const u of Pr(n, dst, blastR, ia(t.team, { heroesOnly: !0 }))) {
          Wn(n, u, "flash_blind", { duration: blindDur, sourceId: src.id, key: `item_flash_egg_${src.id}`, merge: "replace" });
          if (u.id === n.state.playerId) {
            screenFx.add("flash", { dur: blindDur, intensity: 1 });
          }
        }
      });
      break;
    }
    default:
      return !1;
  }
  if (t.kind === "hero") {
    for (let hi = 0; hi < t.h.hooks.length; hi++) {
      const hk = t.h.hooks[hi];
      hk.onConsumeItem && hk.onConsumeItem(n, t, id, m);
    }
  }
  return !0;
}

// 装备主动：每格独立冷却，效果按 ln[id].active.kind 分派。
function useItemActive(n, t, e) {
  const s = e.index;
  if (!t.alive || !Number.isInteger(s) || s < 0 || s >= t.items.length) return !1;
  const id = t.items[s],
    act = id && ln[id] ? ln[id].active : null;
  if (!act) return Do(n, t, "no_active", !1);
  const o = t.rt,
    here = { x: t.pos.x, y: t.pos.y };
  // 溜冰鞋滑行中再按一次立刻刹车停下（无视当前冷却）
  if (act.kind === "skate_rush" && Ba(t, "skate_rush")) {
    Va(n, t, "skate_rush");
    Hl(t);
    clearShopUndo(t);
    return !0;
  }
  if (o.itemCd[s] > 0) return Do(n, t, "cooldown", !1);
  // 金身和净化可以在被控时按出来（那正是它们的用途），别的主动被控就按不了
  if (act.kind !== "stasis" && act.kind !== "cleanse" && (o.stunned || o.silenced)) return Do(n, t, "disabled", !1);
  if (o.dash !== null) return Do(n, t, "disabled", !1);
  if ((act.kind === "spring_jump" || act.kind === "skate_rush") && t.inCombat) return Do(n, t, "combat", !1);
  if ((act.kind === "spring_jump" || act.kind === "skate_rush") && (o.rooted || Ba(t, "dungbeetle_pushing") || Ba(t, "dungbeetle_ult"))) return Do(n, t, "disabled", !1);
  o.itemCd[s] = act.cd;
  switch (act.kind) {
    case "stasis":
      (Wn(n, t, "stasis", { duration: act.duration, sourceId: t.id, key: "item_stasis", merge: "replace" }),
        n.fx("buff_gain", here, t.team, { unitId: t.id }));
      break;
    case "teleport": {
      const p = { x: here.x, y: here.y },
        want =
          e.pos && Number.isFinite(e.pos.x) && Number.isFinite(e.pos.y)
            ? e.pos
            : { x: here.x + Math.cos(t.facing) * act.range, y: here.y + Math.sin(t.facing) * act.range };
      n.nav.nearestFree(want.x, want.y, o.navR, p, fy);
      const dx = p.x - here.x,
        dy = p.y - here.y,
        len = Math.hypot(dx, dy);
      if (len > act.range) {
        p.x = here.x + (dx / len) * act.range;
        p.y = here.y + (dy / len) * act.range;
        n.nav.nearestFree(p.x, p.y, o.navR, p, fy);
      }
      (Wn(n, t, "recall", {
        duration: act.channel,
        sourceId: t.id,
        merge: "replace",
        onExpire() {
          t.alive && (hy(n, t, p.x, p.y), n.fx("recall_done", p, t.team, { unitId: t.id }));
        },
      }),
        n.fx("recall_start", p, t.team, { unitId: t.id }));
      break;
    }
    case "spring_jump": {
      Ba(t, "skate_rush") && Va(n, t, "skate_rush");
      vy(n, t);
      const range = act.range ?? ea.flash.range;
      let dx = Math.cos(t.facing),
        dy = Math.sin(t.facing);
      if (e.pos && Number.isFinite(e.pos.x) && Number.isFinite(e.pos.y)) {
        const vx = e.pos.x - here.x,
          vy0 = e.pos.y - here.y,
          vl = Math.hypot(vx, vy0);
        if (vl > 0.05) ((dx = vx / vl), (dy = vy0 / vl));
      }
      t.facing = Math.atan2(dy, dx);
      const toX = here.x + dx * range,
        toY = here.y + dy * range,
        jumpDur = 0.34;
      eu(n, t, "leap", jumpDur, !0);
      n.fx("spring_shoes_jump", here, t.team, { unitId: t.id, dir: { x: dx, y: dy } });
      fW(n, t, toX, toY, jumpDur, () => {
        t.alive &&
          n.fx("spring_shoes_land", t.pos, t.team, {
            unitId: t.id,
            from: here,
            to: { x: t.pos.x, y: t.pos.y },
            dir: { x: dx, y: dy },
          });
      });
      break;
    }
    case "skate_rush": {
      vy(n, t);
      Hl(t);
      let dx = Math.cos(t.facing),
        dy = Math.sin(t.facing);
      if (e.pos && Number.isFinite(e.pos.x) && Number.isFinite(e.pos.y)) {
        const vx = e.pos.x - here.x,
          vy0 = e.pos.y - here.y,
          vl = Math.hypot(vx, vy0);
        if (vl > 0.05) ((dx = vx / vl), (dy = vy0 / vl));
      }
      t.facing = Math.atan2(dy, dx);
      t.h._skateDir = { x: dx, y: dy };
      t.h._skateElapsed = 0;
      t.h._skateMax = act.maxSpeedPct ?? 0.95;
      t.h._skateRamp = act.rampSec ?? 3.5;
      Wn(n, t, "skate_rush", { duration: 30, value: 0.16, sourceId: t.id, key: "item_skate", merge: "replace" });
      n.fx("buff_gain", here, t.team, { unitId: t.id });
      break;
    }
    case "cleat_anchor": {
      Ba(t, "skate_rush") && Va(n, t, "skate_rush");
      Hl(t);
      Wn(n, t, "cleat_anchor", { duration: act.duration ?? 3, sourceId: t.id, key: "item_cleat", merge: "replace" });
      n.fx("buff_gain", here, t.team, { unitId: t.id });
      break;
    }
    case "begging_share": {
      const stacks = Math.floor(t.rt.bowlStacks || 0);
      if (stacks <= 0) return ((o.itemCd[s] = 0), Do(n, t, "no_stacks", !1));
      const range = act.range ?? 9.5;
      let nearest = null,
        bestD = range * range;
      for (let hi = 0; hi < n.heroes.length; hi++) {
        const u = n.heroes[hi];
        if (!u.alive || u.team !== t.team || u.id === t.id) continue;
        const dx = u.pos.x - here.x,
          dy = u.pos.y - here.y,
          d2 = dx * dx + dy * dy;
        if (d2 <= bestD) ((bestD = d2), (nearest = u));
      }
      if (!nearest) return ((o.itemCd[s] = 0), Do(n, t, "no_target", !1));
      const allyGold = Math.max(1, Math.round(stacks * (act.allyRatio ?? 0.7))),
        selfGold = Math.max(1, Math.round(allyGold * (act.selfRatio ?? 0.4)));
      t.rt.bowlStacks = 0;
      D0(n, nearest, allyGold, "passive", nearest.pos);
      n.fx("gold_gain", nearest.pos, nearest.team, { unitId: nearest.id, value: allyGold });
      D0(n, t, selfGold, "passive", here);
      n.fx("gold_gain", here, t.team, { unitId: t.id, value: selfGold });
      break;
    }
    case "heal": {
      const raw = act.amount + t.stats.maxHp * act.hpRatio;
      for (const u of Pr(n, here, act.radius, (v) => v.team === t.team && v.alive && (v.kind === "hero" || v.kind === "minion")))
        xS(n, t, u, raw, !0);
      break;
    }
    case "cleanse":
      (qj(n, t, ["stun", "root", "silence", "slow", "airborne", "magnet_ult_victim"]),
        Wn(n, t, "unstoppable", { duration: act.duration, sourceId: t.id, key: "item_cleanse", merge: "replace" }),
        n.fx("buff_gain", here, t.team, { unitId: t.id }));
      break;
    case "team_haste": {
      for (const u of Pr(n, here, act.radius, (v) => v.team === t.team && v.alive && v.kind === "hero")) {
        Wn(n, u, "haste", { duration: act.duration, value: act.value, sourceId: t.id, key: "item_team_haste", merge: "replace" });
        n.fx("buff_gain", u.pos, u.team, { unitId: u.id });
      }
      break;
    }
    case "consume": {
      const cScale = id === "redbean_milktea" ? earlyMatchScale(n.state.time) : 1;
      if (act.costHpPct > 0) t.hp = Math.max(1, t.hp - t.hp * act.costHpPct);
      if (act.instantHealPct > 0) xS(n, t, t, t.stats.maxHp * act.instantHealPct * cScale, !0);
      for (const b of act.buffs ?? [])
        Wn(n, t, b.id, {
          duration: b.duration,
          value: b.value * cScale,
          sourceId: t.id,
          key: `item_${id}`,
        });
      // 会糊自己眼睛的消耗品（迷幻菇）：15 秒内每秒施加 1 层迷幻滤镜（可连吃两朵叠满 30 层）
      if (act.screenFx) {
        if (act.screenFx.type === "warp_dose") {
          const totalTicks = Math.max(1, act.screenFx.ticks || 15),
            interval = Math.max(0.1, act.screenFx.interval || 1),
            startDeaths = t.deaths || 0;
          let leftTicks = totalTicks;
          const doseStep = () => {
            if (!t.alive || (t.deaths || 0) !== startDeaths) return;
            addPsychedelicStack(n, t, t, 1);
            leftTicks--;
            if (leftTicks > 0) Kj(n, interval, doseStep);
          };
          Kj(n, interval, doseStep);
        } else if (t.id === n.state.playerId) {
          screenFx.add(act.screenFx.type, { dur: act.screenFx.dur, intensity: act.screenFx.intensity ?? 1 });
        }
      }
      n.fx("buff_gain", here, t.team, { unitId: t.id });
      const left = (t.rt.itemN[s] ?? 1) - 1;
      if (left > 0) t.rt.itemN[s] = left;
      else ((t.items[s] = null), (t.rt.itemN[s] = 0), (t.rt.itemCd[s] = 0));
      lS(n, t);
      if (t.kind === "hero") {
        for (let hi = 0; hi < t.h.hooks.length; hi++) {
          const hk = t.h.hooks[hi];
          hk.onConsumeItem && hk.onConsumeItem(n, t, id);
        }
      }
      break;
    }
    case "ward_enoki": {
      // 涅槃金针菇：原地拉屎 + 5秒每秒回复1%最大生命 + 3秒逐渐长出高高金针菇提供150秒视野
      for (const b of act.buffs ?? [])
        Wn(n, t, b.id, { duration: b.duration, value: b.value, sourceId: t.id, key: `item_${id}`, merge: "replace" });
      const growSec = Math.max(0.5, act.growSec ?? 3),
        wardDur = Math.max(5, act.wardDur ?? 150),
        fullSight = act.sight ?? 12.5,
        initSight = 6.5;
      n.fx("ward_enoki_plant", here, t.team, { unitId: t.id, growSec });
      const ward = createSummonUnit(n, t, here, {
        minionType: "enoki_ward",
        maxHp: 3,
        ad: 0,
        armor: 0,
        mr: 0,
        attackSpeed: 0.1,
        attackRange: 0,
        moveSpeed: 0,
        radius: 0.52,
        weight: 0,
        sight: initSight,
        facing: t.facing,
        summon: {
          ownerId: t.id,
          modelId: "npc_enoki",
          isWard: !0,
          wardGrowDur: growSec,
          wardAge: 0,
          maxLife: wardDur,
          expiresAt: n.state.time + wardDur,
          fullSight,
          initSight,
          bounty: 15,
          step(sim, u, dt) {
            const sm = u.summon;
            sm.wardAge = (sm.wardAge || 0) + dt;
            const p = Math.min(1, sm.wardAge / Math.max(0.1, sm.wardGrowDur || 3));
            u.rt.sight = (sm.initSight ?? 6.5) + ((sm.fullSight ?? 12.5) - (sm.initSight ?? 6.5)) * p;
            if (sim.state.time >= sm.expiresAt) {
              u.hp = 0;
              nj(sim, u, null);
            }
          },
          onDeath(sim, u) {
            sim.fx("ward_enoki_die", u.pos, u.team, { unitId: u.id });
          },
        },
      });
      n.addUnit(ward);
      const left = (t.rt.itemN[s] ?? 1) - 1;
      if (left > 0) t.rt.itemN[s] = left;
      else ((t.items[s] = null), (t.rt.itemN[s] = 0), (t.rt.itemCd[s] = 0));
      lS(n, t);
      if (t.kind === "hero") {
        for (let hi = 0; hi < t.h.hooks.length; hi++) {
          const hk = t.h.hooks[hi];
          hk.onConsumeItem && hk.onConsumeItem(n, t, id);
        }
      }
      break;
    }
    case "flash_egg": {
      // 闪光蛋：朝鼠标方向直接丢出炸开，照亮区域及草丛 5 秒，命中敌人施加 1.5 秒白屏闪光滤镜
      const maxRange = act.range ?? 13.5,
        blastR = act.radius ?? 5.4,
        revealR = act.revealRadius ?? 9,
        revealDur = act.revealDur ?? 5,
        blindDur = act.blindDur ?? 1.5,
        lim = Math.max(10, (n.map?.bound ?? 100) - 1.5);
      let tx = here.x + Math.cos(t.facing) * Math.min(9.5, maxRange),
        ty = here.y + Math.sin(t.facing) * Math.min(9.5, maxRange);
      if (e.pos && Number.isFinite(e.pos.x) && Number.isFinite(e.pos.y)) {
        const vx = e.pos.x - here.x,
          vy = e.pos.y - here.y,
          d = Math.hypot(vx, vy);
        if (d > 0.05) {
          const useD = Math.min(d, maxRange);
          tx = here.x + (vx / d) * useD;
          ty = here.y + (vy / d) * useD;
          t.facing = Math.atan2(vy, vx);
        }
      }
      tx = Math.max(-lim, Math.min(lim, tx));
      ty = Math.max(-lim, Math.min(lim, ty));
      const dst = { x: tx, y: ty },
        dist = Math.hypot(tx - here.x, ty - here.y),
        flight = Math.max(0.16, Math.min(0.34, dist / 40));
      n.fx("flash_egg_throw", here, t.team, { unitId: t.id, from: here, to: dst, duration: flight });
      Kj(n, flight, () => {
        if (n.state.over) return;
        (n._visionZones ??= []).push({
          team: t.team,
          x: dst.x,
          y: dst.y,
          radius: revealR,
          expiresAt: n.state.time + revealDur,
          highSight: !0,
        });
        Zo(n, {
          visual: "flash_egg_light",
          owner: t,
          pos: dst,
          radius: revealR,
          duration: revealDur,
        });
        n.fx("flash_egg_burst", dst, t.team, { unitId: t.id, radius: blastR, revealRadius: revealR });
        for (const u of Pr(n, dst, blastR, ia(t.team, { heroesOnly: !0 }))) {
          Wn(n, u, "flash_blind", { duration: blindDur, sourceId: t.id, key: "item_flash_egg", merge: "replace" });
          if (u.id === n.state.playerId) {
            screenFx.add("flash", { dur: blindDur, intensity: 1 });
          }
        }
      });
      const left = (t.rt.itemN[s] ?? 1) - 1;
      if (left > 0) t.rt.itemN[s] = left;
      else ((t.items[s] = null), (t.rt.itemN[s] = 0), (t.rt.itemCd[s] = 0));
      lS(n, t);
      if (t.kind === "hero") {
        for (let hi = 0; hi < t.h.hooks.length; hi++) {
          const hk = t.h.hooks[hi];
          hk.onConsumeItem && hk.onConsumeItem(n, t, id);
        }
      }
      break;
    }
    default:
      return ((o.itemCd[s] = 0), Do(n, t, "no_active", !1));
  }
  clearShopUndo(t);
  return (n.emit({ type: "itemActive", unitId: t.id, itemId: id, slot: s, kind: act.kind, pos: here }), !0);
}

function _j(n, t) {
  let e = $f(t);
  if (e && !t.isPlayer && ln[e]?.category === "consumable" && !Ba(t, "panda_wanted") && n.state.pandaRules?.length) {
    const enemyRules = getEnemyLockedPandaRules(n.state, t.team);
    let banned = !1;
    for (let i = 0; i < enemyRules.length; i++) {
      if (doesItemMatchPandaRule(e, enemyRules[i].buyRule)) {
        banned = !0;
        break;
      }
    }
    if (banned) {
      const safe = !t.boughtConsumables?.milk_tea ? "milk_tea" : !t.boughtConsumables?.spicy_strips ? "spicy_strips" : null;
      if (safe && zm(t, safe) && t.gold >= Gf(t, safe)) e = safe;
      else return !1;
    }
  }
  if (e && zm(t, e) && t.gold >= Gf(t, e)) return cS(n, t, e, !0);
  if (e && zm(t, e) && t.gold >= Gf(t, e)) return cS(n, t, e, !0);
  const tr = findAutoTradeIn(t);
  if (tr && tr.canAfford) {
    const oldId = t.items[tr.slot];
    if (oldId && ln[oldId]) {
      t.gold += Math.floor(getHeroItemCost(t, ln[oldId]) * Yh);
      t.items[tr.slot] = null;
      t.rt.itemCd[tr.slot] = 0;
      t.rt.itemN[tr.slot] = 0;
      oldId === "begging_bowl" && !t.items.includes("begging_bowl") && (t.rt.bowlStacks = 0);
      clearShopUndo(t);
      if (cS(n, t, tr.buyId, !0)) return !0;
      lS(n, t);
    }
  }
  return !1;
}

function tryAutoBuyConsumable(n, t) {
  if (!t.isPlayer || t.autoBuyCons !== !0 || !t.lastConsId) return !1;
  if (t.h?.consUndoneInFountain) return !1;
  if (!isHeroInFountain(n, t)) return !1;
  if (t.items[CONSUMABLE_SLOT] !== null) return !1;
  const item = ln[t.lastConsId];
  if (!item || item.category !== "consumable") return !1;
  const unitCost = getHeroItemCost(t, item),
    maxS = Math.max(1, item.stack ?? 1),
    count = unitCost > 0 ? Math.min(maxS, Math.floor(t.gold / unitCost)) : maxS;
  if (count <= 0) return !1;
  const snap = captureShopSnap(t),
    totalCost = unitCost * count;
  t.gold -= totalCost;
  t.items[CONSUMABLE_SLOT] = t.lastConsId;
  t.rt.itemN[CONSUMABLE_SLOT] = count;
  t.rt.itemCd[CONSUMABLE_SLOT] = 0;
  t.boughtConsumables && (t.boughtConsumables[t.lastConsId] = !0);
  pushShopUndo(n, t, snap, {
    itemId: t.lastConsId,
    slot: CONSUMABLE_SLOT,
    count,
    spent: totalCost,
    auto: !0,
    autoCons: !0,
  });
  lS(n, t);
  notifyAllyConsumable(n, t, t.lastConsId, !1);
  n.emit({ type: "itemBought", unitId: t.id, itemId: t.lastConsId, auto: !0, autoCons: !0, count });
  checkPandaBuyViolation(n, t, t.lastConsId);
  return !0;
}

const L6 = [],
  wj = 0.35;

function fS(n, t) {
  return t.hp <= (n.stats.ad * 600) / (600 + t.stats.armor);
}

function B3(n, t) {
  switch (t.kind) {
    case "hero":
      return 0;
    case "minion":
      return t.summon?.isWard ? 2 : fS(n, t) || t.hp < t.stats.maxHp * wj ? 1 : 3;
    case "monster":
      return 4;
    default:
      return 2;
  }
}

function dS(n, t, e, prefer) {
  const s = t.stats.attackRange,
    i = n.grid.query(t.pos.x, t.pos.y, s + e, L6);
  let a = null,
    o = 1 / 0,
    r = 1 / 0,
    l = null,
    c = 1 / 0,
    lp = 1 / 0;
  const rank = (d) => {
    if (prefer === "minion") {
      return d.kind === "minion" ? (fS(t, d) ? 0 : 1) : d.kind === "monster" ? 2 : d.kind === "hero" ? 3 : 4;
    }
    if (prefer === "tower") {
      return d.kind === "tower" || d.kind === "core" ? 0 : d.kind === "minion" ? 2 : d.kind === "hero" ? 1 : 3;
    }
    return B3(t, d);
  };
  const seenTd = new Set(),
    consider = (d) => {
      if (!Ui(t, d)) return;
      const tp = tdAimPt(d, t.pos.x, t.pos.y);
      if (!tp) return;
      const h = tp.edgeDist;
      if (h <= s + oS) {
        const u = rank(d);
        let m;
        (d.kind === "hero"
          ? (m = d.hp / d.stats.maxHp)
          : d.kind === "minion"
            ? (m = fS(t, d) ? d.hp - 1e6 : d.hp)
            : d.kind === "monster"
              ? (m = d.hp)
              : (m = h),
          (u < o || (u === o && m < r)) && ((a = d), (o = u), (r = m)));
      } else if (h <= s + e) {
        if (d.kind === "monster" && h > s + aS) return;
        const u = prefer ? rank(d) : 0;
        (u < lp || (u === lp && h < c)) && ((lp = u), (c = h), (l = d));
      }
    };
  for (let f = 0; f < i; f++) {
    const d = L6[f];
    if (d.heroId === "thunderdragon" && d.tdSegs) seenTd.add(d.id);
    consider(d);
  }
  for (let hi = 0; hi < n.heroes.length; hi++) {
    const d = n.heroes[hi];
    if (d.alive && d.heroId === "thunderdragon" && d.tdSegs && !seenTd.has(d.id)) consider(d);
  }
  return a ?? l;
}

function Mj(n, t, e, prefer) {
  if (t.rt.noAttack) return;
  const s = t.h;
  vy(n, t);
  let i = null,
    a = !1;
  if (e !== void 0 && e >= 0) {
    const o = n.byId.get(e);
    if (!o || !canAtkTarget(t, o)) {
      Do(n, t, "no_target");
      return;
    }
    ((i = o), (a = !0));
  } else {
    const o = dS(n, t, pj, prefer);
    if (!o) return;
    const r = s.atkOrder ? n.byId.get(s.atkTargetId) : void 0;
    if (!prefer && r && canAtkTarget(t, r) && (t.rt.windupLeft > 0 || (yy(t, r, oS) && B3(t, r) <= B3(t, o)))) return;
    i = o;
  }
  if (s.atkOrder && s.atkTargetId === i.id) {
    (a && (s.atkExplicit = !0), (t.targetId = i.id));
    return;
  }
  (s.atkTargetId !== i.id && Ga(t),
    (s.atkOrder = !0),
    (s.atkTargetId = i.id),
    (s.atkExplicit = a),
    (t.targetId = i.id),
    Hl(t));
}

function kj(n, t, e) {
  if (t.rt.noAttack) return;
  const s = t.h;
  let i = n.byId.get(s.atkTargetId);
  if (!i || !canAtkTarget(t, i)) {
    if (t.rt.windupLeft > 0) return;
    const a = dS(n, t, aS);
    if (!a) {
      ((s.atkOrder = !1), (t.targetId = -1));
      return;
    }
    ((s.atkTargetId = a.id), (s.atkExplicit = !1), (i = a));
  }
  ((t.targetId = i.id), Gm(n, t, i, e, !0));
}

const I6 = [];

function Sj(n, t) {
  if (em(t)) return jk[t];
  const e = n.h.def.skills[t];
  if (n.heroId === "cow" && t === "s2") {
    const ms = n.stats.moveSpeed || 5.5,
      r = Math.max(4.0, Math.min(13.0, 5.5 + (ms - 4.5) * 0.95));
    return { ...e.cast, range: r };
  }
  if (n.heroId === "slime" && t === "s1" && Ba(n, "slime_puddle")) {
    return { type: "self", radius: e.values.absorbRadius };
  }
  if (n.heroId === "slime" && t === "s2") {
    const s2Lv = Math.max(1, n.skills?.s2?.level || 1),
      maxR = Nh(e, "maxRange", s2Lv);
    if (Ba(n, "slime_wall_bounce")) {
      return { type: "direction", range: maxR, width: e.cast.width };
    }
    if (Ba(n, "slime_ball_charge")) {
      return { ...e.recastCast, range: maxR };
    }
  }
  if (n.heroId === "skeleton" && t === "s1" && !Ba(n, "skeleton_arm_buff") && n.skel && n.skel.body <= 0) {
    return { type: "direction", range: e.values.fireRange, width: 1.5 };
  }
  if (n.heroId === "skeleton" && t === "s2") {
    const hasLeg = !!(n.skel && n.skel.leg > 0);
    return { ...e.cast, range: hasLeg ? e.values.fullRange : e.values.baseRange };
  }
  if (n.heroId === "dungbeetle" && t === "s2") {
    const pushing = Ba(n, "dungbeetle_pushing");
    return { type: "direction", range: pushing ? e.values.pushLeapRange : e.values.bareLeapRange, width: 2.2 };
  }
  if (n.heroId === "thunderdragon" && t === "s2") {
    const burrowed = Ba(n, "thunderdragon_burrow") || Ba(n, "thunderdragon_diving") || (n.tdSegs && n.tdSegs[0] && n.tdSegs[0].burrow >= 0.5);
    if (burrowed) return { type: "self", radius: e.values.shockRadius || 2.8 };
  }
  return e.recastBuff && e.recastCast && Ba(n, e.recastBuff) ? e.recastCast : e.cast;
}

function H3(n, t) {
  const e = (n.pos.x - n.prevPos.x) / xo,
    s = (n.pos.y - n.prevPos.y) / xo;
  return t <= 0 || Math.hypot(e, s) > gj
    ? { x: n.pos.x, y: n.pos.y }
    : { x: n.pos.x + e * t, y: n.pos.y + s * t };
}

function a5(n, t, e, s) {
  const i = n.grid.query(t.pos.x, t.pos.y, e, I6);
  let a = null,
    o = 1 / 0,
    r = null,
    l = 1 / 0;
  const seenTd = new Set(),
    consider = (f) => {
      if (f.kind === "tower" || f.kind === "core" || !Ui(t, f)) return;
      const tp = tdAimPt(f, t.pos.x, t.pos.y);
      if (!tp) return;
      const d = tp.edgeDist;
      if (!(d > e))
        if (f.kind === "hero" || f.isHeroClone) {
          const h = f.hp / f.stats.maxHp;
          h < o && ((o = h), (a = f));
        } else d < l && ((l = d), (r = f));
    };
  for (let c = 0; c < i; c++) {
    const f = I6[c];
    if (f.heroId === "thunderdragon" && f.tdSegs) seenTd.add(f.id);
    consider(f);
  }
  for (let hi = 0; hi < n.heroes.length; hi++) {
    const f = n.heroes[hi];
    if (f.alive && f.heroId === "thunderdragon" && f.tdSegs && !seenTd.has(f.id)) consider(f);
  }
  return a ?? (s ? null : r);
}

function Zd(n, t, e, s) {
  const i = t - n.pos.x,
    a = e - n.pos.y,
    o = Math.hypot(i, a);
  return o > 1e-4 ? { x: i / o, y: a / o } : { x: s.x, y: s.y };
}

function Tj(n) {
  const t = n.rt;
  return t.moveMode === Jh ? { x: t.dirX, y: t.dirY } : { x: Math.cos(n.facing), y: Math.sin(n.facing) };
}

function P6(n, t, e, s) {
  let i = e.aimLead ?? 0;
  e.aimSpeed && e.aimSpeed > 0 && (i += Math.hypot(t.pos.x - n.pos.x, t.pos.y - n.pos.y) / e.aimSpeed);
  const a = H3(t, Math.min(i, 0.8));
  return Zd(n, a.x, a.y, s);
}

function Yc(n) {
  return n !== void 0 && Number.isFinite(n.x) && Number.isFinite(n.y);
}

function Ej(n, t, e, s, i) {
  const a = t.pos,
    o = Tj(t);
  let r = null;
  if (i.targetId !== void 0 && i.targetId >= 0) {
    const c = n.byId.get(i.targetId);
    c && (e.ally ? c.team === t.team && c.kind === "hero" && c.alive && !c.rt.untargetable : Ui(t, c)) && (r = c);
  }
  const l = s.aim !== "facing";
  switch (e.type) {
    case "self":
      return { dir: { x: Math.cos(t.facing), y: Math.sin(t.facing) }, pos: { x: a.x, y: a.y }, target: null };
    case "target": {
      const c = e.range + C6;
      if (e.ally) {
        let f = r && r.id !== t.id ? r : null;
        if (f && Math.hypot(f.pos.x - a.x, f.pos.y - a.y) - f.radius > c) f = null;
        if (!f) {
          let bestScore = 1 / 0;
          for (let hi = 0; hi < n.heroes.length; hi++) {
            const h = n.heroes[hi];
            if (!h.alive || h.team !== t.team || h.id === t.id || h.rt.untargetable) continue;
            const d = Math.hypot(h.pos.x - a.x, h.pos.y - a.y) - h.radius;
            if (d > c) continue;
            const ccBonus = h.rt.stunned || h.rt.rooted || h.rt.silenced ? -0.6 : 0,
              score = h.hp / Math.max(1, h.stats.maxHp) + ccBonus;
            score < bestScore && ((bestScore = score), (f = h));
          }
        }
        if (!f && e.selfFallback) f = t;
        return f ? { dir: Zd(t, f.pos.x, f.pos.y, o), pos: { x: f.pos.x, y: f.pos.y }, target: f } : null;
      }
      const any = !!e.anyUnit,
        wantedOnly = !!e.pandaWantedOnly;
      let f = r;
      if (
        f &&
        ((any ? f.kind === "tower" || f.kind === "core" : f.kind !== "hero" && !f.isHeroClone) ||
          (wantedOnly && !Ba(f, "panda_wanted")) ||
          Math.hypot(f.pos.x - a.x, f.pos.y - a.y) - f.radius > c)
      ) {
        f = null;
      }
      if (!f) {
        if (wantedOnly) {
          let bestDist = 1 / 0;
          for (let hi = 0; hi < n.heroes.length; hi++) {
            const h = n.heroes[hi];
            if (!Ui(t, h) || !Ba(h, "panda_wanted")) continue;
            const d = Math.hypot(h.pos.x - a.x, h.pos.y - a.y) - h.radius;
            d <= c && d < bestDist && ((bestDist = d), (f = h));
          }
        } else {
          f = a5(n, t, c, !any);
        }
      }
      return f ? { dir: Zd(t, f.pos.x, f.pos.y, o), pos: { x: f.pos.x, y: f.pos.y }, target: f } : null;
    }
    case "direction":
    case "cone": {
      let c;
      if (Yc(i.dir) && Math.hypot(i.dir.x, i.dir.y) > 0.001) c = Zd(t, a.x + i.dir.x, a.y + i.dir.y, o);
      else if (Yc(i.pos)) c = Zd(t, i.pos.x, i.pos.y, o);
      else if (r) c = P6(t, r, s, o);
      else {
        const f = l ? a5(n, t, (s.aimRange ?? e.range) + C6, !1) : null;
        c = f ? P6(t, f, s, o) : o;
      }
      return { dir: c, pos: { x: a.x + c.x * e.range, y: a.y + c.y * e.range }, target: null };
    }
    case "position": {
      let c;
      const f = s.aimLead ?? xj;
      if (Yc(i.pos)) c = { x: i.pos.x, y: i.pos.y };
      else if (Yc(i.dir) && Math.hypot(i.dir.x, i.dir.y) > 0.001) {
        const m = Zd(t, a.x + i.dir.x, a.y + i.dir.y, o);
        c = { x: a.x + m.x * e.range, y: a.y + m.y * e.range };
      } else if (r) c = H3(r, f);
      else {
        const m = l ? a5(n, t, e.range + e.radius * 0.6, !1) : null;
        c = m ? H3(m, f) : { x: a.x + o.x * e.range * 0.6, y: a.y + o.y * e.range * 0.6 };
      }
      const d = c.x - a.x,
        h = c.y - a.y,
        u = Math.hypot(d, h);
      return (
        u > e.range && ((c.x = a.x + (d / u) * e.range), (c.y = a.y + (h / u) * e.range)),
        { dir: u > 1e-4 ? { x: d / u, y: h / u } : o, pos: c, target: null }
      );
    }
  }
}

function hS(n, t, e, s = !1) {
  const i = e.slot,
    a = t.skills[i];
  if (!a || !t.alive) return !1;
  const o = t.rt,
    r = n.state.time;
  if (a.level <= 0) return Do(n, t, "disabled", s);
  const isWallBounce = t.heroId === "slime" && i === "s2" && Ba(t, "slime_wall_bounce"),
    // 蛤蟆一技能是「甩舌 + 二段收舌」：二段不该再吃一次冷却，否则勾中了却拉不动
    isFrogHookRecast = t.heroId === "frog" && i === "s1" && Ba(t, "frog_s1_recast"),
    isPandaS2Recast = t.heroId === "panda" && i === "s2" && Ba(t, "panda_s2_recast"),
    isKangarooUltRecast = t.heroId === "kangaroo" && i === "ult" && Ba(t, "kangaroo_ult_recast");
  if (a.cd > 0 && !isWallBounce && !isFrogHookRecast && !isPandaS2Recast && !isKangarooUltRecast) return Do(n, t, "cooldown", s);
  const l = em(i),
    c = Wk(t.heroId, i),
    h = l ? null : t.h.def.skills[i],
    isRecast = !!(h && h.recastBuff && Ba(t, h.recastBuff)),
    canBypassRoot =
      (isRecast && (Ba(t, "xuesong_pole") || Ba(t, "scallion_beam") || Ba(t, "slime_ball_charge") || Ba(t, "slime_cling"))) ||
      isWallBounce ||
      Ba(t, "stone_train") ||
      Ba(t, "cow_squat"),
    canBypassSilence = isRecast && Ba(t, "scallion_beam");
  if (o.stunned || o.charmed || (o.silenced && !l && !canBypassSilence) || (c.movement && o.rooted && !canBypassRoot)) return Do(n, t, "disabled", s);
  if (o.noSteerUntil > r && i !== "ult") return Do(n, t, "disabled", s);
  if (!isRecast && !isWallBounce && !isKangarooUltRecast && t.mana < a.cost) return Do(n, t, "mana", s);
  const canBypassForcedDash = (isRecast && Ba(t, "slime_ball_charge")) || isWallBounce,
    canBypassRollDash = isRecast && Ba(t, "mushroom_s1_roll");
  if (r < o.lockUntil || (o.dash !== null && !canBypassRollDash && !(canBypassForcedDash && o.dash.mode === "forced")))
    return ((t.h.pendingCast = e), (t.h.pendingUntil = r + mj), !1);
  if (c.canCast) {
    const v = c.canCast(n, t, e);
    if (v) return Do(n, t, v, s);
  }
  const f = Sj(t, i),
    d = Ej(n, t, f, c, e);
  if (!d) return Do(n, t, "no_target", s);
  const u = a.level,
    manaCost = isRecast || isWallBounce || isKangarooUltRecast ? 0 : a.cost;
  ((t.mana -= manaCost),
    !isKangarooUltRecast &&
      ((a.cdMax = h
        ? h.cooldown[u - 1] * (1 - t.stats.cdr) * (i === "ult" ? 1 - (t.stats.ultCdr ?? 0) : 1)
        : ea[i].cooldown),
      (a.cd = isWallBounce ? Math.max(a.cd, 0.2) : a.cdMax)),
    Ga(t),
    i !== "recall" && (vy(n, t), clearShopUndo(t)),
    Ba(t, "skate_rush") && Va(n, t, "skate_rush"),
    f.type !== "self" && (t.facing = Math.atan2(d.dir.y, d.dir.x)),
    (c.revealOnCast === !0 || (f.type === "unit" && d.target && d.target.team !== t.team)) && xy(n, t));
  // 耗蓝被动（饭盒/野生狗奶）：全游戏只有这一个扣蓝点，挂在这儿最稳
  if (t.kind === "hero" && manaCost > 0)
    for (let hv = 0; hv < t.h.hooks.length; hv++) {
      const hk = t.h.hooks[hv];
      hk.onManaSpent && hk.onManaSpent(n, t, manaCost);
    }
  const m = h ? h.castTime : 0,
    x = c.lockTime ?? m;
  (x > 0 && (o.lockUntil = r + x), h && m > 0 && !c.noAnim && eu(n, t, `cast_${i}`, m, !0));
  const p = { x: t.pos.x, y: t.pos.y };
  n.emit({
    type: "skillCast",
    unitId: t.id,
    heroId: t.heroId,
    slot: i,
    pos: p,
    dir: { x: d.dir.x, y: d.dir.y },
    targetPos: { x: d.pos.x, y: d.pos.y },
    targetId: d.target ? d.target.id : (e.targetId ?? -1),
  });
  const g = {
      sim: n,
      caster: t,
      slot: i,
      level: u,
      def: h,
      isRecast,
      targetId: e.targetId !== void 0 ? e.targetId : -1,
      origin: { x: p.x, y: p.y },
      dir: d.dir,
      targetPos: d.pos,
      target: d.target,
      spec: f,
      range: "range" in f ? f.range : 0,
      radius: "radius" in f ? f.radius : 0,
      width: "width" in f ? f.width : 0,
      angle: "angle" in f ? f.angle : 0,
      val: (v) => {
        if (!h) throw new Error(`summoner skill "${i}" has no values`);
        return Nh(h, v, u);
      },
    },
    y = t.h.hooks;
  for (let v = 0; v < y.length; v++) {
    const _ = y[v];
    _.onSkillCast && _.onSkillCast(n, t, i);
  }
  return (c.cast(g), !0);
}

function D6(n, t) {
  ((t.h.atkOrder = !1), (t.targetId = -1), Ga(t), vy(n, t));
}

function findInRangeTarget(n, t, targetId, prefer) {
  if (targetId >= 0) {
    const o = n.byId.get(targetId);
    return o && canAtkTarget(t, o) && yy(t, o, oS) ? o : null;
  }
  const o = dS(n, t, aS, prefer);
  return o && yy(t, o, oS) ? o : null;
}

// 表情动作的四个名字（右上角按钮 + Ctrl1~4）。都对应卡丁车那套标准动作里的同名片段。
const EMOTE_NAMES = new Set(["taunt", "joke", "dance", "cheer"]);

function Aj(n, t, e) {
  // 表情放在最前面：结算界面（state.over）也想让玩家再跳一次，不然按了没反应
  if (e.type === "emote") {
    // 被控/腾空时别接：qV 会先走眩晕/滞空分支，等控制结束再补播一段表情会很怪
    if (!t.alive || t.rt.stunned || t.rt.airborne || !EMOTE_NAMES.has(e.name)) return;
    // dur 由 UI 按模型片段的真实时长传进来；拿不到就给个兜底，宁可多站一会儿也别截断动作
    const dur = Number.isFinite(e.dur) && e.dur > 0 ? e.dur : 2.4;
    eu(n, t, `emote_${e.name}`, dur, !0);
    n.emit({
      type: "emote",
      unitId: t.id,
      heroId: t.heroId,
      team: t.team,
      name: e.name,
      pos: { x: t.pos.x, y: t.pos.y },
    });
    return;
  }
  if (n.state.over) return;
  if (e.type === "buy") {
    cS(n, t, e.itemId);
    return;
  }
  if (e.type === "item") {
    useItemActive(n, t, e);
    return;
  }
  if (e.type === "sell") {
    bj(n, t, e.index);
    return;
  }
  if (e.type === "undoShop") {
    undoShop(n, t);
    return;
  }
  if (e.type === "swapItem") {
    swapItem(n, t, e.from, e.to);
    return;
  }
  if (e.type === "autoBuy") {
    t.autoBuy = e.enabled === !0;
    return;
  }
  if (e.type === "autoBuyCons") {
    t.autoBuyCons = e.enabled === !0;
    return;
  }
  if (e.type === "setBuild") {
    const builds = Se[t.heroId]?.builds;
    if (builds && Number.isInteger(e.index) && e.index >= 0 && e.index < builds.length) {
      t.buildIdx = e.index;
    }
    return;
  }
  if (e.type === "levelSkill") {
    if (upgradeHeroSkill(t, e.slot)) {
      n.emit({ type: "skillUp", unitId: t.id, slot: e.slot, level: t.skills[e.slot].level });
    }
    return;
  }
  if (e.type === "skillMode") {
    const ups = setHeroSkillMode(t, e.mode, e.priority);
    for (const slot of ups) {
      n.emit({ type: "skillUp", unitId: t.id, slot, level: t.skills[slot].level });
    }
    return;
  }
  if (e.type === "surrenderStart") {
    startSurrenderVote(n, t, "manual");
    return;
  }
  if (e.type === "surrenderVote") {
    castSurrenderVote(n, t, e.agree === !0);
    return;
  }
  if (e.type === "pandaList") {
    lockPandaList(n, t, e);
    return;
  }
  if (!t.alive) return;
  if (e.type === "kangarooMount") {
    if (isKangarooSuppressed(t)) return;
    for (let hi = 0; hi < n.heroes.length; hi++) {
      const carrier = n.heroes[hi];
      if (carrier.team !== t.team || !carrier.h?.hooks) continue;
      for (let ki = 0; ki < carrier.h.hooks.length; ki++) {
        const hk = carrier.h.hooks[ki];
        if (hk.onMountCmd && hk.onMountCmd(n, carrier, t)) return;
      }
    }
    return;
  }
  if (e.type === "kangarooSteal") {
    if (t.h?.hooks) {
      for (let ki = 0; ki < t.h.hooks.length; ki++) {
        const hk = t.h.hooks[ki];
        if (hk.onStealCmd && hk.onStealCmd(n, t, e.slotIdx)) return;
      }
    }
    return;
  }
  const s = t.rt;
  // 被魅惑（漂浮女脑袋大招）：玩家的一切指令都被吞掉，单位由魅惑逻辑带着走向施法者
  if (s.charmed && (e.type === "move" || e.type === "moveTo" || e.type === "attack" || e.type === "stop" || e.type === "aim")) return;
  // 强制前进的引导技能（牛魔 2 技能）：期间禁止转向与普攻，移动和攻击指令直接吞掉
  if ((e.type === "move" || e.type === "moveTo" || e.type === "attack") && s.noSteerUntil > n.state.time) return;
  // 葱仔仔大招「葱击波」喷射期间不能移动，但移动/点击指令用来缓慢转向气功波方向
  if (Ba(t, "scallion_beam")) {
    if (e.type === "move") {
      if (Yc(e.dir) && Math.hypot(e.dir.x, e.dir.y) > 0.08) {
        t.h._scBeamAim = Math.atan2(e.dir.y, e.dir.x);
      }
      return;
    }
    if (e.type === "moveTo") {
      if (Yc(e.pos)) {
        const dx = e.pos.x - t.pos.x,
          dy = e.pos.y - t.pos.y;
        if (dx * dx + dy * dy > 0.04) t.h._scBeamAim = Math.atan2(dy, dx);
      }
      return;
    }
    if (e.type === "attack") {
      const target = n.byId.get(e.targetId);
      if (target && target.alive) {
        const dx = target.pos.x - t.pos.x,
          dy = target.pos.y - t.pos.y;
        if (dx * dx + dy * dy > 0.04) t.h._scBeamAim = Math.atan2(dy, dx);
      }
      return;
    }
    if (e.type === "stop") return;
  }
  if ((Ba(t, "horseman_kick_charge") || Ba(t, "slime_ball_charge")) && (e.type === "move" || e.type === "moveTo" || e.type === "attack")) {
    return;
  }
  if (Ba(t, "skate_rush")) {
    if (e.type === "stop") {
      Va(n, t, "skate_rush");
      Hl(t);
      return;
    }
    if (e.type === "move" || e.type === "moveTo") return;
  }
  switch (e.type) {
    case "move": {
      const i = Yc(e.dir) ? Math.hypot(e.dir.x, e.dir.y) : 0;
      if (!(i > 0.05)) {
        ((t.h.joyOn = !1), (t.h.joyX = 0), (t.h.joyY = 0), s.moveMode === Jh && Hl(t));
        return;
      }
      const nx = e.dir.x / i,
        ny = e.dir.y / i;
      ((t.h.joyOn = !0), (t.h.joyX = nx), (t.h.joyY = ny), vy(n, t));
      // 走A保护：摇杆按住移动期间点/按平A触发了前摇，不要被每 0.08s 的摇杆保活包打断，
      // 等这一发平A前摇出手的瞬间再立刻恢复移动（无后摇无缝走A）
      if (s.windupLeft > 0 && n.state.time <= (t.h.atkBufUntil || 0)) {
        t.h.atkOrder = !1;
        return;
      }
      ((t.h.atkOrder = !1), s.windupLeft > 0 && ((t.targetId = -1), Ga(t)), aW(t, nx, ny));
      return;
    }
    case "moveTo":
      if (!Yc(e.pos)) return;
      ((t.h.joyOn = !1), (t.h.atkBufUntil = 0), D6(n, t), oW(n, t, e.pos.x, e.pos.y));
      return;
    case "stop":
      (Hl(t),
        (t.h.joyOn = !1),
        (t.h.atkBufUntil = 0),
        (t.h.atkOrder = !1),
        (t.h.pendingCast = null),
        (t.targetId = -1),
        Ga(t));
      return;
    case "attack":
      if (t.h.joyOn) {
        if (t.rt.noAttack) return;
        vy(n, t);
        const now = n.state.time,
          pref = e.prefer ?? null,
          tid = e.targetId !== void 0 && e.targetId >= 0 ? e.targetId : -1;
        ((t.h.atkOrder = !1),
          (t.h.atkBufUntil = Math.max(t.h.atkBufUntil || 0, now + 0.36)),
          (t.h.atkBufPrefer = pref),
          (t.h.atkBufTargetId = tid));
        if (sj(n, t)) {
          const trg = findInRangeTarget(n, t, tid, pref);
          if (trg) {
            (Hl(t), ij(n, t, trg));
            t.h.atkBufUntil = Math.max(t.h.atkBufUntil, now + s.windupLeft + 0.04);
          }
        }
        return;
      }
      Mj(n, t, e.targetId, e.prefer);
      return;
    case "cast":
      ((t.h.atkBufUntil = 0), hS(n, t, e));
      return;
    case "aim": {
      if (Ba(t, "horseman_kick_charge") && Yc(e.dir)) {
        const dl = Math.hypot(e.dir.x, e.dir.y);
        if (dl > 0.01) {
          const nx = e.dir.x / dl,
            ny = e.dir.y / dl;
          t.h._hmKickDir = { x: nx, y: ny };
          // 蓄力时屁股朝向瞄准方向（头朝反方向）
          t.facing = Math.atan2(-ny, -nx);
        }
      } else if (Ba(t, "slime_ball_charge") && Yc(e.dir)) {
        const dl = Math.hypot(e.dir.x, e.dir.y);
        if (dl > 0.01) {
          const nx = e.dir.x / dl,
            ny = e.dir.y / dl;
          t.h._slBallDir = { x: nx, y: ny };
          t.facing = Math.atan2(ny, nx);
        }
      }
      return;
    }
    case "magnetPull":
      t.h._mgPullHeld = !!e.active;
      return;
  }
}

function Rj(n, t) {
  const e = t.h,
    s = t.rt;
  ((t.alive = !0),
    (t.respawnIn = 0),
    (t.pos.x = e.spawn.x),
    (t.pos.y = e.spawn.y),
    (t.prevPos.x = e.spawn.x),
    (t.prevPos.y = e.spawn.y),
    (t.facing = isJungleFfa(n) ? Math.atan2(-e.spawn.y, -e.spawn.x) : t.team === 1 ? Math.PI * 0.75 : -Math.PI * 0.25),
    (t.anim = "idle"),
    (t.animStart = n.state.time),
    (t.animDur = 0),
    (t.targetId = -1),
    Hl(t),
    (s.atkCd = 0),
    (s.windupLeft = 0),
    (s.lockUntil = 0),
    (s.disarmUntil = 0),
    (s.act = null),
    (s.revealUntil = -999),
    s.revealTo && s.revealTo.fill(-999),
    (e.atkOrder = !1),
    (e.atkBufUntil = 0),
    (e.joyOn = !1),
    (e.pendingCast = null),
    // 复活动作：泉眼里起身那一下，播完自动回待机
    eu(n, t, "revive", 1, !0),
    _o(n, t),
    (t.hp = t.stats.maxHp),
    (t.mana = t.stats.maxMana),
    n.grid.insert(t),
    Wn(n, t, "respawn_guard", { duration: yj }),
    n.emit({ type: "respawn", unitId: t.id, pos: { x: t.pos.x, y: t.pos.y } }),
    n.fx("respawn", t.pos, t.team, { unitId: t.id }));
  for (const i of e.hooks) i.onSpawn && i.onSpawn(n, t);
  if (e._pandaPendingWanted) {
    const pw = e._pandaPendingWanted;
    e._pandaPendingWanted = null;
    const pu = n.byId.get(pw.pandaId);
    pu && triggerPandaWanted(n, pu, t, pw.reasonType, pw.reasonLabel, { forceStack: !!pw.forceStack });
  }
  if (e._pandaPendingWantedList && e._pandaPendingWantedList.length > 0) {
    const list = e._pandaPendingWantedList.splice(0);
    for (let k = 0; k < list.length; k++) {
      const pw = list[k];
      const pu = n.byId.get(pw.pandaId);
      pu && triggerPandaWanted(n, pu, t, pw.reasonType, pw.reasonLabel, { forceStack: !!pw.forceStack });
    }
  }
  if (t.isPlayer && t.autoBuyCons) {
    if (t.autoBuy) for (let tries = 0; tries < 6 && _j(n, t); tries++);
    tryAutoBuyConsumable(n, t);
  }
}

function Cj(n, t, e) {
  const s = n.state,
    i = s.time,
    a = t.h,
    o = t.rt;
  if (i >= 10 && ((a.goldFrac += va.passiveGold * e), a.goldFrac >= 1)) {
    const f = Math.floor(a.goldFrac);
    ((a.goldFrac -= f), (t.gold += f), (t.goldEarned += f), (s.teams[t.team].gold += f));
  }
  for (let f = 0; f < R6.length; f++) {
    const d = t.skills[R6[f]];
    d.cd > 0 && (d.cd = d.cd > e ? d.cd - e : 0);
  }
  // 装备主动的冷却
  const icd = t.rt.itemCd;
  for (let f = 0; f < icd.length; f++) icd[f] > 0 && (icd[f] = icd[f] > e ? icd[f] - e : 0);
  t.inFountain = isHeroInFountain(n, t);
  if (!t.inFountain) {
    clearShopUndo(t);
    a.consUndoneInFountain = !1;
  } else if (!a.wasInFountain && t.isPlayer && t.autoBuyCons) {
    if (t.autoBuy) for (let tries = 0; tries < 6 && _j(n, t); tries++);
    tryAutoBuyConsumable(n, t);
  }
  a.wasInFountain = t.inFountain;
  if (
    ((t.inCombat = i - a.lastCombatTime < CV),
    t.autoBuy && (s.tick + a.index) % vj === 0 && _j(n, t),
    !t.alive)
  ) {
    for (let f = 0; f < a.hooks.length; f++) {
      const d = a.hooks[f];
      d.onDeadTick && d.onDeadTick(n, t, e);
    }
    ((t.respawnIn -= e), t.respawnIn <= 1e-9 && Rj(n, t));
    return;
  }
  const r = t.stats;
  (t.hp < r.maxHp &&
    (t.heroId === "skeleton" && t.skel
      ? gy(n, t, t, r.hpRegen * e, !0)
      : (t.hp = Math.min(r.maxHp, t.hp + r.hpRegen * e))),
    t.mana < r.maxMana && (t.mana = Math.min(r.maxMana, t.mana + r.manaRegen * e)));
  if (Ba(t, "jungle_floral") && isHeroInJungle(n, t)) {
    const jf = Dh(t, "jungle_floral"),
      jScale = Math.max(1, (jf?.value || 0.35) / 0.35),
      jHp = r.maxHp * 0.024 * jScale * e,
      jMp = r.maxMana * 0.018 * jScale * e;
    t.hp < r.maxHp && gy(n, t, t, jHp, !1);
    t.mana < r.maxMana && (t.mana = Math.min(r.maxMana, t.mana + jMp));
  }
  const l = s.teams[t.team].blessingLeft;
  l > 0.05 && !Ba(t, "star_blessing") && Wn(n, t, "star_blessing", { duration: l, key: "team" });
  if (s.pandaRules?.length && t.bushId >= 0) {
    const enemyRules = getEnemyLockedPandaRules(s, t.team);
    for (let ri = 0; ri < enemyRules.length; ri++) {
      const rule = enemyRules[ri];
      if (rule.bushRule === t.bushId) {
        const pu = n.byId.get(rule.pandaId);
        pu && triggerPandaWanted(n, pu, t, "bush", "偷钻画叉的草丛");
      }
    }
  }
  const c = a.hooks;
  for (let f = 0; f < c.length; f++) {
    const d = c[f];
    d.onTick && d.onTick(n, t, e);
  }
  if (t.alive) {
    if (($m(n, t, e), o.dash)) {
      py(n, t, e);
      return;
    }
    const skateBf = Dh(t, "skate_rush");
    if (skateBf && a._skateDir && !o.stunned && !o.rooted && i >= o.lockUntil) {
      a._skateElapsed = (a._skateElapsed || 0) + e;
      const pct = 0.16 + ((a._skateMax ?? 0.95) - 0.16) * Math.min(1, a._skateElapsed / Math.max(0.5, a._skateRamp ?? 3.5));
      if (Math.abs(pct - skateBf.value) > 0.01) {
        skateBf.value = pct;
        _o(n, t);
      }
      const step = t.stats.moveSpeed * e,
        moved = n.nav.moveStraight(t.pos, a._skateDir.x, a._skateDir.y, step, o.navR);
      t.facing = Math.atan2(a._skateDir.y, a._skateDir.x);
      o.moved = moved > 1e-4;
      eu(n, t, "run", 0, !1);
      if (moved < step - 0.015) {
        Va(n, t, "skate_rush");
        Hl(t);
      }
      return;
    }
    if (!(o.stunned || i < o.lockUntil || Ba(t, "kangaroo_riding"))) {
      // 被魅惑：不受玩家输入控制，只会朝魅惑者走过去（贴到 0.85 码内就停）
      if (o.charmed) {
        const src = o.charmedBy >= 0 ? n.byId.get(o.charmedBy) : null;
        if (src && src.alive && !o.rooted) {
          const dx = src.pos.x - t.pos.x,
            dy = src.pos.y - t.pos.y,
            d = Math.hypot(dx, dy);
          if (d > 0.85) {
            const ux = dx / d,
              uy = dy / d,
              step = Math.min(d - 0.5, t.stats.moveSpeed * 0.45 * e);
            if (step > 0) {
              const moved = n.nav.moveStraight(t.pos, ux, uy, step, o.navR);
              t.facing = Math.atan2(uy, ux);
              o.moved = moved > 1e-4;
            }
          }
        }
        return;
      }
      if (a.pendingCast) {
        const f = a.pendingCast;
        if (
          ((a.pendingCast = null),
          i <= a.pendingUntil && (hS(n, t, f, !0), i < o.lockUntil || o.dash !== null))
        )
          return;
      }
      if (a.joyOn) {
        if (o.windupLeft > 0) return;
        if (i <= (a.atkBufUntil || 0) && sj(n, t)) {
          const trg = findInRangeTarget(n, t, a.atkBufTargetId ?? -1, a.atkBufPrefer ?? null);
          if (trg) {
            (Hl(t), ij(n, t, trg));
            a.atkBufUntil = i + o.windupLeft + 0.04;
            return;
          }
        }
        // 蛤蟆常态是蹦跳（frog_run 期间才允许正常行走），摇杆只改方向不驱动位移
        (aW(t, a.joyX, a.joyY), o.rooted || (t.heroId === "frog" && !Ba(t, "frog_run")) || cW(n, t, e));
        return;
      }
      if (a.atkOrder) {
        kj(n, t, e);
        return;
      }
      o.windupLeft > 0 || o.rooted || o.moveMode === Qh || (t.heroId === "frog" && !Ba(t, "frog_run")) || cW(n, t, e);
    }
  }
}

function Lj(n, t) {
  (rS(t), _o(n, t), (t.hp = t.stats.maxHp), (t.mana = t.stats.maxMana));
  for (const e of t.h.hooks) e.onSpawn && e.onSpawn(n, t);
}

const Ij = ["top", "mid", "bot"],
  uS = 0.25,
  Pj = 3,
  Dj = 9,
  z6 = F3 + 3,
  N6 = [-0.9, 0.9, 0, -1.7, 1.7, 0.5],
  A1 = { x: 0, y: 0 },
  F6 = [];

function zj(n, t, e, s, i) {
  if (n.state.over) return;
  const a = n.lanes[e],
    o = n.map.bases[t].minionSpawn[e],
    r = a.project(o.x, o.y);
  a.pointAt(r, A1);
  const l = N6[i % N6.length],
    c = { x: o.x - a.ty * l, y: o.y + a.tx * l };
  n.nav.nearestFree(c.x, c.y, 0.8, c);
  const f = ZV(n, t, e, s, c);
  ((f.m.offset = l),
    (f.facing = Math.atan2(a.ty * f.m.dir, a.tx * f.m.dir)),
    n.state.teams[t].blessingLeft > 0 && _o(n, f),
    n.addUnit(f),
    pS(n, f),
    (f.rt.thinkAt = n.state.time + uS));
}

function Nj(n, t) {
  const e = n.state.time;
  for (const s of [0, 1]) {
    const i = s === 0 ? 1 : 0;
    for (const a of Ij) {
      const o = [];
      for (let r = 0; r < v0.melee; r++) o.push("melee");
      n.towers[i][a][2] === null &&
        (o.push("super"),
        n.superAnnounced[s][a] ||
          ((n.superAnnounced[s][a] = !0), n.emit({ type: "announce", key: "super_minions", team: s })));
      for (let r = 0; r < v0.ranged; r++) o.push("ranged");
      (t >= v0.siegeEvery && t % v0.siegeEvery === 0 && o.push("siege"),
        o.forEach((r, l) => {
          n.scheduler.at(e + l * v0.stagger, () => zj(n, s, a, r, l));
        }));
    }
  }
}

function Fj(n) {
  const t = n.state;
  if (n.opts.noWaves) {
    t.nextWaveIn = 0;
    return;
  }
  (t.time + 1e-9 >= n.nextWaveAt &&
    (t.wave++,
    (n.nextWaveAt += v0.interval),
    Nj(n, t.wave),
    n.emit({ type: "waveSpawn", wave: t.wave }),
    t.wave === 1 && n.emit({ type: "announce", key: "minions_spawn", team: 2 })),
    (t.nextWaveIn = Math.max(0, n.nextWaveAt - t.time)));
}

function pS(n, t) {
  const e = t.m,
    s = n.lanes[t.lane],
    i = s.project(t.pos.x, t.pos.y),
    a = s.lateral;
  e.offLane = a > 4;
  const o = a > Dj,
    r = t.targetId >= 0 ? n.byId.get(t.targetId) : void 0;
  let l = !1;
  if (r && Ui(t, r)) {
    const k = r.pos.x - t.pos.x,
      M = r.pos.y - t.pos.y;
    l = k * k + M * M <= z6 * z6 && !(o && r.kind === "hero");
  }
  const c = n.state.time - Ok;
  let f = null,
    d = 1 / 0,
    h = null,
    u = 1 / 0,
    m = null,
    x = 1 / 0,
    p = null,
    g = 1 / 0;
  const seenTd = new Set(),
    considerM = (M) => {
      if (M.kind === "monster" || M.summon?.isWard || !Ui(t, M)) return;
      const tp = tdAimPt(M, t.pos.x, t.pos.y);
      if (!tp) return;
      const S = tp.edgeDist;
      S > F3 ||
        (M.rt.hitHeroTime >= c && S < d && !(o && M.kind === "hero") && ((f = M), (d = S)),
        M.kind === "minion"
          ? S < u && ((h = M), (u = S))
          : M.kind === "hero"
            ? S < x && !o && ((m = M), (x = S))
            : S < g && ((p = M), (g = S)));
    };
  const y = n.grid.query(t.pos.x, t.pos.y, F3, F6);
  for (let k = 0; k < y; k++) {
    const M = F6[k];
    if (M.heroId === "thunderdragon" && M.tdSegs) seenTd.add(M.id);
    considerM(M);
  }
  for (let hi = 0; hi < n.heroes.length; hi++) {
    const M = n.heroes[hi];
    if (M.alive && M.heroId === "thunderdragon" && M.tdSegs && !seenTd.has(M.id)) considerM(M);
  }
  let v;
  if (
    (f
      ? ((v = e.helping && l && r ? r : f), (e.helping = !0))
      : ((v = l && r && !e.helping ? r : (h ?? m ?? p)), (e.helping = !1)),
    (t.targetId = v ? v.id : -1),
    v)
  )
    return;
  if (e.dir > 0 ? i >= s.total - 1 : i <= 1) {
    const k = n.cores[t.team === 0 ? 1 : 0];
    ((e.goalX = k.pos.x), (e.goalY = k.pos.y));
  } else
    (s.pointAt(i + e.dir * Pj, A1), (e.goalX = A1.x - s.ty * e.offset), (e.goalY = A1.y + s.tx * e.offset));
}

function Uj(n, t, e) {
  if (t.summon && t.summon.step) {
    t.summon.step(n, t, e);
    return;
  }
  const s = t.rt,
    i = n.state.time;
  if (($m(n, t, e), s.dash)) {
    py(n, t, e);
    return;
  }
  if (!s.stunned) {
    if ((i >= s.thinkAt && ((s.thinkAt = i + uS), pS(n, t)), t.targetId >= 0)) {
      const a = n.byId.get(t.targetId);
      if (a && Ui(t, a)) {
        Gm(n, t, a, e, !0);
        return;
      }
      ((t.targetId = -1), (s.thinkAt = i));
    }
    s.windupLeft > 0 ||
      s.rooted ||
      (t.m.offLane ? dy(n, t, t.m.goalX, t.m.goalY, e) : Kk(n, t, t.m.goalX, t.m.goalY, e));
  }
}

class om {
  s;
  constructor(t) {
    this.s = t >>> 0;
  }
  next() {
    const t = (this.s = (this.s + 1831565813) >>> 0);
    let e = Math.imul(t ^ (t >>> 15), t | 1);
    return ((e ^= e + Math.imul(e ^ (e >>> 7), e | 61)), ((e ^ (e >>> 14)) >>> 0) / 4294967296);
  }
  range(t, e) {
    return t + (e - t) * this.next();
  }
  int(t) {
    return Math.floor(this.next() * t);
  }
  chance(t) {
    return this.next() < t;
  }
  pick(t) {
    return t[this.int(t.length)];
  }
  fork() {
    return new om((Math.floor(this.next() * 4294967296) ^ 2654435769) >>> 0);
  }
  get state() {
    return this.s;
  }
}

class Oj {
  tasks = [];
  seq = 0;
  at(t, e) {
    const s = { time: t, seq: this.seq++, fn: e },
      i = this.tasks;
    let a = i.length;
    for (i.push(s); a > 0 && i[a - 1].time > t;) ((i[a] = i[a - 1]), a--);
    return ((i[a] = s), s);
  }
  cancel(t) {
    t && (t.fn = null);
  }
  run(t) {
    const e = this.tasks;
    for (; e.length > 0 && e[0].time <= t + 1e-9;) {
      const s = e.shift(),
        i = s.fn;
      i && ((s.fn = null), i());
    }
  }
  get pending() {
    return this.tasks.length;
  }
}

const mS = 0.5;

function Bj(n, t) {
  if (t.kind !== "hero" || !t.alive) return;
  (Hl(t), (t.h.atkOrder = !1));
  const e = hy(n, t, t.h.spawn.x, t.h.spawn.y);
  ((t.facing = t.team === 1 ? Math.PI * 0.75 : -Math.PI * 0.25),
    n.fx("recall_done", e, t.team, { unitId: t.id }));
}

ly("recall", {
  canCast: (n, t) => (Ba(t, "recall") ? "disabled" : null),
  cast(n) {
    const { sim: t, caster: e } = n;
    (Hl(e),
      (e.h.atkOrder = !1),
      Wn(t, e, "recall", { duration: ea.recall.channel, sourceId: e.id, merge: "replace", onExpire: Bj }),
      eu(t, e, "channel", 0, !1),
      t.fx("recall_start", e.pos, e.team, { unitId: e.id }));
  },
});



ly("flash", {
  aim: "facing",
  canCast(n, t) {
    return Ba(t, "dungbeetle_pushing") || Ba(t, "dungbeetle_ult") ? "disabled" : null;
  },
  cast(n) {
    const { sim: t, caster: e, dir: s } = n,
      i = { x: e.pos.x, y: e.pos.y },
      a = ea.flash.range,
      o = hy(t, e, i.x + s.x * a, i.y + s.y * a);
    t.fx("flash", o, e.team, { unitId: e.id, from: i, to: { x: o.x, y: o.y }, dir: { x: s.x, y: s.y } });
  },
});

function ia(n, t = {}) {
  const e = t.monsters !== !1,
    s = t.structures === !0;
  return (i) =>
    !(
      i.team === n ||
      !cy(i) ||
      i === t.exclude ||
      (!t.includeWards && i.summon?.isWard) ||
      (t.heroesOnly && i.kind !== "hero" && !i.isHeroClone) ||
      (!e && i.kind === "monster") ||
      (!s && Ss(i)) ||
      (t.visibleTo !== void 0 && !i.visible[t.visibleTo])
    );
}

const U6 = [];

function Pr(n, t, e, s) {
  const i = n.grid.query(t.x, t.y, e, U6),
    a = [],
    o = [],
    seenTd = new Set();
  for (let r = 0; r < i; r++) {
    const l = U6[r];
    if (!l.alive) continue;
    if (l.heroId === "thunderdragon" && l.tdSegs) {
      seenTd.add(l.id);
      const segs = l.tdSegs,
        hitSegs = [];
      let bestC = 1e9,
        bestIdx = -1;
      for (let si = 0; si < segs.length; si++) {
        const sg = segs[si];
        if (sg.burrow >= 0.85) continue;
        if (l.rt.untargetable && si === 0) continue;
        const sc = Math.hypot(sg.x - t.x, sg.y - t.y);
        if (sc <= e + (sg.r ?? sg.hitRadius ?? l.radius)) {
          hitSegs.push(si);
          if (sc < bestC) ((bestC = sc), (bestIdx = si));
        }
      }
      if (bestIdx < 0) continue;
      if (l.rt.untargetable) {
        const prevUnt = l.rt.untargetable;
        l.rt.untargetable = !1;
        const pass = !s || s(l);
        l.rt.untargetable = prevUnt;
        if (!pass) continue;
        tdTagSegHit(n, l, bestIdx, !0);
      } else {
        if (s && !s(l)) continue;
        tdTagSegHit(n, l, bestIdx, !1);
      }
      if (l.h) l.h._tdAoeHitSegs = { segs: hitSegs, time: n.state.time };
      let f = a.length;
      for (a.push(l), o.push(bestC); f > 0 && o[f - 1] > bestC;) ((a[f] = a[f - 1]), (o[f] = o[f - 1]), f--);
      ((a[f] = l), (o[f] = bestC));
      continue;
    }
    const c = Math.hypot(l.pos.x - t.x, l.pos.y - t.y);
    if (c > e + l.radius || (s && !s(l))) continue;
    let f = a.length;
    for (a.push(l), o.push(c); f > 0 && o[f - 1] > c;) ((a[f] = a[f - 1]), (o[f] = o[f - 1]), f--);
    ((a[f] = l), (o[f] = c));
  }
  for (let hi = 0; hi < n.heroes.length; hi++) {
    const l = n.heroes[hi];
    if (!l.alive || l.heroId !== "thunderdragon" || !l.tdSegs || seenTd.has(l.id) || l.invulnerable) continue;
    const segs = l.tdSegs,
      hitSegs = [];
    let bestC = 1e9,
      bestIdx = -1;
    for (let si = 0; si < segs.length; si++) {
      const sg = segs[si];
      if (sg.burrow >= 0.85) continue;
      if (l.rt.untargetable && si === 0) continue;
      const sc = Math.hypot(sg.x - t.x, sg.y - t.y);
      if (sc <= e + (sg.r ?? sg.hitRadius ?? l.radius)) {
        hitSegs.push(si);
        if (sc < bestC) ((bestC = sc), (bestIdx = si));
      }
    }
    if (bestIdx < 0) continue;
    if (l.rt.untargetable) {
      const prevUnt = l.rt.untargetable;
      l.rt.untargetable = !1;
      const pass = !s || s(l);
      l.rt.untargetable = prevUnt;
      if (!pass) continue;
      tdTagSegHit(n, l, bestIdx, !0);
    } else {
      if (s && !s(l)) continue;
      tdTagSegHit(n, l, bestIdx, !1);
    }
    if (l.h) l.h._tdAoeHitSegs = { segs: hitSegs, time: n.state.time };
    let f = a.length;
    for (a.push(l), o.push(bestC); f > 0 && o[f - 1] > bestC;) ((a[f] = a[f - 1]), (o[f] = o[f - 1]), f--);
    ((a[f] = l), (o[f] = bestC));
  }
  return a;
}

function $j(n, t, e, s, i, a) {
  const o = Pr(n, t, s, a),
    r = i * 0.5,
    l = Math.hypot(e.x, e.y) || 1,
    c = e.x / l,
    f = e.y / l,
    d = [];
  for (const h of o) {
    if (h.heroId === "thunderdragon" && h.tdSegs) {
      const segs = h.tdSegs,
        coneSegs = [];
      for (let si = 0; si < segs.length; si++) {
        const sg = segs[si];
        if (sg.burrow >= 0.85) continue;
        if (h.rt.untargetable && si === 0) continue;
        const sgR = sg.r ?? sg.hitRadius ?? h.radius,
          u = sg.x - t.x,
          m = sg.y - t.y,
          x = Math.hypot(u, m);
        if (x > s + sgR) continue;
        if (x <= sgR) {
          coneSegs.push(si);
          continue;
        }
        const p = (u * c + m * f) / x;
        Math.acos(p > 1 ? 1 : p < -1 ? -1 : p) <= r + Math.asin(Math.min(1, sgR / x)) && coneSegs.push(si);
      }
      if (coneSegs.length > 0) {
        tdTagSegHit(n, h, coneSegs[0], coneSegs[0] > 0 && !!h.rt.untargetable);
        if (h.h) h.h._tdAoeHitSegs = { segs: coneSegs, time: n.state.time };
        d.push(h);
      }
      continue;
    }
    const u = h.pos.x - t.x,
      m = h.pos.y - t.y,
      x = Math.hypot(u, m);
    if (x <= h.radius) {
      d.push(h);
      continue;
    }
    const p = (u * c + m * f) / x;
    Math.acos(p > 1 ? 1 : p < -1 ? -1 : p) <= r + Math.asin(Math.min(1, h.radius / x)) && d.push(h);
  }
  return d;
}

function zh(n, t, e, s, i, a = null, r = !1) {
  return Bo(n, t, e, s, i, "skill", a, r);
}

function gS(n, t, e, s, i, isDot = !1) {
  return Bo(n, t, e, s, i, isDot ? "dot" : "proc");
}

function xS(n, t, e, s, i = !1) {
  // 治疗加成按"奶人的那个人"放大。吸血/泉水回复不走这里，所以不会被它放大
  const hp = (t.stats?.healPower ?? 0) > 0 ? s * (1 + t.stats.healPower) : s,
    a = gy(n, t, e, hp);
  i && a > 0 && n.fx("heal", e.pos, e.team, { unitId: e.id });
  if (a > 0 && !n._inHealProc && t && t.alive && t.kind === "hero" && e.kind === "hero" && t.team === e.team) {
    n._inHealProc = !0;
    try {
      const hks = t.h.hooks;
      for (let hi = 0; hi < hks.length; hi++) {
        const hk = hks[hi];
        hk.onHealGiven && hk.onHealGiven(n, t, e, a);
      }
    } finally {
      n._inHealProc = !1;
    }
  }
  return a;
}

function oa(n, t, e = {}) {
  const s = n.caster.stats;
  let i = n.val(t);
  return (
    e.ad && (i += n.val(e.ad) * s.ad),
    e.ap && (i += n.val(e.ap) * s.ap),
    e.hp && (i += n.val(e.hp) * s.maxHp),
    i
  );
}

function Gj(n, t, e, s) {
  return Wn(n, t, "stun", { duration: e, sourceId: s ? s.id : -1 }) !== null;
}

function yS(n, t, e, s) {
  return Wn(n, t, "airborne", { duration: e, sourceId: s ? s.id : -1 }) !== null;
}

function tr(n, t, e, s, i, a) {
  return Wn(n, t, "slow", { duration: s, value: e, sourceId: i ? i.id : -1, key: a }) !== null;
}

function Vj(n, t, e, s, i, a) {
  return Wn(n, t, "haste", { duration: s, value: e, sourceId: i ? i.id : -1, key: a, merge: "replace" });
}

function Wj(n, t, e, s, i, a) {
  return Wn(n, t, "attack_speed", {
    duration: s,
    value: e,
    sourceId: i ? i.id : -1,
    key: a,
    merge: "replace",
  });
}

function jj(n, t, e, s, i, a) {
  return Wn(n, t, "shield", { duration: s, value: e, sourceId: i ? i.id : -1, key: a, merge: "replace" });
}

function qj(n, t, e) {
  let s = !1;
  for (const i of e) Va(n, t, i) && (s = !0);
  return s;
}

function Xj(n, t, e) {
  return hy(n, t, e.x, e.y);
}

function Yj(n, t, e, s, i = 14) {
  const a = e.x - t.pos.x,
    o = e.y - t.pos.y,
    r = Math.hypot(a, o);
  return r < 0.05 ? !1 : dW(n, t, a, o, Math.min(s, r), i);
}

function Kj(n, t, e) {
  return n.schedule(t, e);
}

function Wm(n, t, e, s = !1) {
  const { sim: i, caster: a } = n;
  return i.schedule(t, () => {
    a.alive && ((s && a.rt.stunned) || e());
  });
}

function ds(n, t, e, s, i) {
  n.fx(t, e, s, i);
}

function vS(n, t, e, s, i = !0) {
  eu(n, t, e, s, i);
}

function Zj(n, t, e) {
  const s = n.state.time + e;
  (s > t.rt.disarmUntil && (t.rt.disarmUntil = s), Ga(t));
}

function Qj(n, t) {
  Bm(n, t.x, t.y);
}

function Jj(n, t) {
  xy(n, t);
}

function tq(n, t, e) {
  const s = n.skills[t];
  s.cd = Math.max(0, s.cd - s.cdMax * e);
}

function O6(n, t) {
  n.skills[t].cd = 0;
}

function eq(n, t, e, s) {
  const i = n.state.time,
    a = t.h.cooldowns.get(e) ?? -1 / 0;
  return i < a ? !1 : (t.h.cooldowns.set(e, i + s), !0);
}

function Cs(n) {
  return { x: n.x, y: n.y };
}

function nq(n, t, e, s) {
  n.fx(s === "magic" ? "hit_magic" : "hit_physical", e.pos, t.team, { unitId: t.id, targetId: e.id });
}

function wo(n, t, e, s) {
  return (nq(n.sim, n.caster, t, s), zh(n.sim, n.caster, t, e, s, n.slot));
}

function by(n, t, e, s) {
  const i = { x: t.pos.x, y: t.pos.y };
  return (n.nav.moveStraight(i, e.x, e.y, s, t.rt.navR), i);
}

const Lc = Se.panyue.passive.values,
  sq = 0.25,
  iq = 0.5,
  aq = 0.1,
  oq = 0.6;

tu("panyue", {
  modifyBasicAttack(n, t, e, s) {
    Ss(e) || (am(t, "panyue_passive") >= Lc.hits - 1 && (s.bonusMagic += t.stats.maxHp * Lc.hpRatio));
  },
  onBasicAttackHit(n, t, e) {
    if (!Ss(e)) {
      if (am(t, "panyue_passive") >= Lc.hits - 1) {
        (Va(n, t, "panyue_passive"),
          ds(n, "panyue_passive_hit", e.pos, t.team, { unitId: t.id, targetId: e.id }),
          e.alive && tr(n, e, Lc.slow, Lc.slowDur, t, "panyue_passive"));
        return;
      }
      Wn(n, t, "panyue_passive", { duration: 1 / 0, maxStacks: Lc.hits - 1, sourceId: t.id });
    }
  },
});

Oi("panyue", "s1", {
  movement: !0,
  noAnim: !0,
  lockTime: 0,
  aimSpeed: $a("panyue", "s1", "dashSpeed"),
  aimRange: Ck("panyue", "s1") + $a("panyue", "s1", "impactRadius") * oq,
  cast(n) {
    const { sim: t, caster: e } = n,
      s = ia(e.team);
    (ds(t, "panyue_s1_dash", n.origin, e.team, { unitId: e.id, dir: Cs(n.dir) }),
      Hm(t, e, {
        dir: n.dir,
        distance: n.range,
        speed: n.val("dashSpeed"),
        hitRadius: n.width * 0.5,
        filter: ia(e.team, { heroesOnly: !0 }),
        onHit: () => !0,
        onEnd(i) {
          if (i === "interrupted" || !e.alive) return;
          const a = n.val("impactRadius"),
            o = oa(n, "damage", { ad: "adRatio" });
          ds(t, "panyue_s1_impact", e.pos, e.team, { unitId: e.id, radius: a });
          for (const r of Pr(t, e.pos, a, s)) (wo(n, r, o, "physical"), yS(t, r, n.val("knockup"), e));
        },
      }));
  },
});

Oi("panyue", "s2", {
  cast(n) {
    const { sim: t, caster: e } = n,
      s = n.val("duration");
    (ds(t, "panyue_s2_cast", e.pos, e.team, { unitId: e.id, radius: n.radius }),
      Va(t, e, "shield", "panyue_s2"),
      Wn(t, e, "panyue_bulwark", { duration: s, sourceId: e.id, merge: "replace" }));
    const i = Zo(t, {
      visual: "panyue_s2_aura",
      owner: e,
      pos: e.pos,
      radius: n.radius,
      duration: s,
      follow: e,
    });
    Wn(t, e, "shield", {
      duration: s,
      value: oa(n, "shield", { hp: "hpRatio" }),
      sourceId: e.id,
      key: "panyue_s2",
      merge: "replace",
      onRemove(o, r) {
        (Va(o, r, "panyue_bulwark"), Xk(o, i));
      },
    });
    const a = n.val("damage");
    for (const o of Pr(t, e.pos, n.radius, ia(e.team)))
      (wo(n, o, a, "magic"), tr(t, o, n.val("slow"), n.val("slowDur"), e, "panyue_s2"));
  },
});
function psychedelicClear(sim, unit) {
  if (unit && unit.id === sim.state.playerId) screenFx.setWarpStacks(0);
}
function psychedelicTick(sim, unit, buff) {
  if (!unit.alive) {
    psychedelicClear(sim, unit);
    Va(sim, unit, "psychedelic", "psychedelic");
    return;
  }
  const now = sim.state.time,
    elapsed = now - (buff._lastAt ?? now),
    step = buff.tickInterval || 0.25;
  if (elapsed >= 3.0) {
    buff._decayAcc = (buff._decayAcc || 0) + step;
    while (buff._decayAcc >= 1.0 - 1e-6) {
      buff._decayAcc -= 1.0;
      buff.stacks = Math.max(0, (buff.stacks || 0) - 1);
    }
    buff.value = buff.stacks;
    if (buff.stacks <= 0) {
      Va(sim, unit, "psychedelic", "psychedelic");
      return;
    }
    buff.timeLeft = Math.max(0.25, buff.stacks - buff._decayAcc + 0.25);
  } else {
    buff.timeLeft = Math.max(0.25, 3.0 - elapsed + (buff.stacks || 0) + 0.25);
  }
  if (unit.id === sim.state.playerId) screenFx.setWarpStacks(buff.stacks || 0);
}
function addPsychedelicStack(sim, target, source, delta = 1) {
  if (!target || !target.alive) return null;
  const addN = Math.max(1, delta | 0),
    now = sim.state.time;
  let b = Dh(target, "psychedelic", "psychedelic");
  if (b) {
    b.stacks = Math.min(30, (b.stacks || 0) + addN);
    b.value = b.stacks;
    b._lastAt = now;
    b._decayAcc = 0;
    const rem = 3 + b.stacks;
    b.duration = Math.max(b.duration || 0, rem);
    b.timeLeft = rem + 0.25;
    b.startTime = now;
    if (source) b.sourceId = source.id;
    Vf(target);
  } else {
    const st = Math.min(30, addN),
      rem = 3 + st;
    b = Wn(sim, target, "psychedelic", {
      duration: rem + 0.25,
      stacks: st,
      maxStacks: 30,
      value: st,
      sourceId: source ? source.id : -1,
      key: "psychedelic",
      tickInterval: 0.25,
      onTick: psychedelicTick,
      onRemove: psychedelicClear,
      onExpire: psychedelicClear,
    });
    if (b) {
      b._lastAt = now;
      b._decayAcc = 0;
      b.duration = rem;
    }
  }
  if (b && target.id === sim.state.playerId) screenFx.setWarpStacks(b.stacks);
  return b;
}
function registerBuffStat(buffId, fn) {
  if (!buffId || typeof fn !== "function") return;
  Vm.add(buffId);
  HERO_BUFF_STATS.set(buffId, fn);
}
export { Bo, Hm, dW, fW, _o, AW, CW, zW, FW, my, HW, nS, jW, YW, Dh, Ba, am, Wn, fj, Va, hj, Aj, Cj, Lj, Fj, Uj, om, Oj, ia, Pr, $j, zh, gS, xS, oa, Gj, yS, tr, Vj, Wj, jj, qj, Xj, Yj, Kj, Wm, ds, vS, Zj, Qj, Jj, tq, O6, eq, Cs, wo, by, sq, iq, aq, $m, Gm, nj, gy, Vf, registerBuffStat, addPsychedelicStack, isHeroInFountain, applyConsumableEffect, isKangarooSuppressed, MGP, MG_TIER_W, maggotPoopList, maggotRemovePoop, maggotSetObs, maggotTryStartMerges, maggotUpdatePoops, maggotSpawnPoop, lockPandaList, triggerPandaWanted };
