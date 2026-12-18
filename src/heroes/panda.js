// panda.js — 熊猫警官（严查通缉、双持警棍、光速出警、召唤狗熊警官）
import { aiKit, fxKit, poseKit, registerHero, sfxKit, simKit, specKit, svgKit } from '../hero-registry.js';
import { PANDA_ATTACK_OPTIONS, PANDA_BUY_OPTIONS, getPandaBushOptions, upsertPandaRule, getPandaRuleFor } from '../panda-rules.js';

const { At } = sfxKit;
const { W, Lt, oe, Lr, qe, sn, Xt, Mt, $n, Ks, oi } = fxKit;
const { Rs, dn, je, We, fn, xe, hn } = svgKit;
const { bi, ze, Gi, Nh, Se } = specKit;
const { _o, zh, gS, ds, Bo, Hm, fW, dW, Wn, Va, Ba, Dh, Pr, Cs, Ss, Ui, Hl, createSummonUnit, eu, nj, $m, Gm, py, dy, hy, lockPandaList, triggerPandaWanted } = simKit;
const { ye, e5, wn, x0, uh, S1 } = aiKit;
const { addEuler, evalChainFK, registerSpecialPose, setEuler, setQ } = poseKit;

const PdBlueHot = Lt(0x7cc4ff);
const PdBlue = Lt(0x2868ff);
const PdBlueDeep = Lt(0x102a78);
const PdRedHot = Lt(0xff6b78);
const PdRed = Lt(0xe82438);
const PdRedDeep = Lt(0x700c18);
const PdGoldHot = Lt(0xffe678);
const PdGold = Lt(0xf2b632);
const PdWhite = Lt(0xf4f8ff);
const PdDark = Lt(0x161a24);

function pdIsValidFoe(attacker, u) {
  if (!u || !u.alive || u.id === attacker.id || u.team === attacker.team) return false;
  if (u.invulnerable || u.rt?.untargetable || Ba(u, 'stasis')) return false;
  return true;
}

function pdGetLivingBear(sim, owner) {
  const id = owner?.h?._pandaBearId;
  if (!(id >= 0)) return null;
  const bear = sim.byId.get(id);
  if (!bear || !bear.alive || !bear.summon || bear.summon.ownerId !== owner.id) return null;
  return bear;
}

function pdFindNearestWanted(sim, unit, maxRange) {
  let best = null;
  let bestDist = Infinity;
  for (let i = 0; i < sim.heroes.length; i++) {
    const h = sim.heroes[i];
    if (!h.alive || h.team === unit.team || !Ba(h, 'panda_wanted') || !Ui(unit, h)) continue;
    const d = Math.hypot(h.pos.x - unit.pos.x, h.pos.y - unit.pos.y) - h.radius;
    if (d <= maxRange && d < bestDist) {
      bestDist = d;
      best = h;
    }
  }
  return best;
}

function pdApplyS1EmpowerBuff(sim, unit, lv) {
  Wn(sim, unit, 'panda_s1_ready', {
    duration: 4.5,
    sourceId: unit.id,
    key: 'panda_s1_ready',
    merge: 'replace',
    value: lv,
  });
  unit.rt.atkCd = 0;
  ds(sim, 'panda_s1_cast', Cs(unit.pos), unit.team, { unitId: unit.id });
}

function pdStartSkillCd(unit, slot, savedCdMax) {
  const sk = unit?.skills?.[slot];
  if (!sk || !(sk.level > 0) || sk.cd > 0) return;
  const skDef = Se.panda?.skills?.[slot];
  const fallback = skDef
    ? skDef.cooldown[Math.max(0, sk.level - 1)] * (1 - (unit.stats?.cdr || 0)) * (slot === 'ult' ? 1 - (unit.stats?.ultCdr || 0) : 1)
    : sk.cdMax || 10;
  const cdMax = savedCdMax > 0 ? savedCdMax : fallback;
  sk.cdMax = cdMax;
  sk.cd = cdMax;
}

function pdStartUltCooldownOnBearEnd(sim, bear, owner) {
  const sm = bear?.summon;
  if (!sm || sm._ultCdStarted) return;
  sm._ultCdStarted = true;
  const own = owner || sim.byId.get(sm.ownerId);
  if (!own) return;
  if (own.h && own.h._pandaBearId === bear.id) own.h._pandaBearId = -1;
  if (Ba(own, 'panda_ult_active')) Va(sim, own, 'panda_ult_active');
  pdStartSkillCd(own, 'ult', sm._ultCdMax);
}

function pdStartS2SpeedMode(sim, unit, lv, s2Def, isBear, cdMax = 0) {
  const dur = Nh(s2Def, 'dur', lv) || 5.0;
  const now = sim.state.time;
  const bf = Wn(sim, unit, 'panda_s2', {
    duration: dur,
    sourceId: unit.id,
    key: 'panda_s2',
    merge: 'replace',
    value: 0,
    onRemove(_s0, u, b) {
      if (!b._isBear && !b._cdStarted) {
        b._cdStarted = true;
        pdStartSkillCd(u, 's2', b._cdMax);
      }
    },
  });
  if (bf) {
    bf._startAt = now;
    bf._lv = lv;
    bf._perSec = Nh(s2Def, 'speedPerSec', lv) || 0.15;
    bf._bumpMap = new Map();
    bf._isBear = !!isBear;
    bf._cdMax = cdMax;
    bf._cdStarted = false;
  }
  if (!isBear && unit.rt?.revealTo) {
    unit.rt.revealTo[0] = Math.max(unit.rt.revealTo[0], now + dur);
    unit.rt.revealTo[1] = Math.max(unit.rt.revealTo[1], now + dur);
    unit.rt.revealUntil = Math.max(unit.rt.revealUntil, now + dur);
  }
  ds(sim, 'panda_s2_whistle', Cs(unit.pos), unit.team, { unitId: unit.id });
}

function pdTickS2Run(sim, unit, ownerForDamage, dmgScale, dt) {
  const bf = Dh(unit, 'panda_s2', 'panda_s2');
  if (!bf) return;
  const now = sim.state.time;
  const elapsed = Math.max(0, now - (bf._startAt ?? now));
  const nextPct = Math.min(1.35, elapsed * (bf._perSec ?? 0.15));
  if (Math.abs(nextPct - (bf.value || 0)) > 0.015) {
    bf.value = nextPct;
    _o(sim, unit);
  }
  const s2Def = Se.panda.skills.s2;
  const lv = Math.max(1, Math.min(6, bf._lv || 1));
  const bumpDmg = ((Nh(s2Def, 'bumpDmg', lv) || 115) + (ownerForDamage.stats?.ad || 170) * (Nh(s2Def, 'bumpAdRatio', lv) || 0.35)) * dmgScale;
  const knockDist = Nh(s2Def, 'knockDist', lv) || 1.85;
  const knockSpeed = Nh(s2Def, 'knockSpeed', lv) || 12;
  const bumpMap = (bf._bumpMap ??= new Map());
  const unitR = unit.radius || 0.78;
  const hits = Pr(sim, unit.pos, unitR + 1.35, (u) => pdIsValidFoe(unit, u) && u.kind !== 'tower' && u.kind !== 'core');
  for (let i = 0; i < hits.length; i++) {
    const foe = hits[i];
    const dist = Math.hypot(foe.pos.x - unit.pos.x, foe.pos.y - unit.pos.y);
    if (dist > unitR + (foe.radius || 0.65) + 0.55) continue;
    const readyAt = bumpMap.get(foe.id) || 0;
    if (now < readyAt) continue;
    bumpMap.set(foe.id, now + 1.0);
    const dx = foe.pos.x - unit.pos.x || Math.cos(unit.facing);
    const dy0 = foe.pos.y - unit.pos.y || Math.sin(unit.facing);
    zh(sim, ownerForDamage, foe, bumpDmg, 'physical', 's2');
    if (foe.alive && foe.rt?.weight > 0) {
      dW(sim, foe, dx, dy0, knockDist, knockSpeed);
    }
    ds(sim, 'panda_s2_bump', Cs(foe.pos), unit.team, { unitId: foe.id });
  }
}

function pdExecuteS2Leap(sim, leaper, ownerForDamage, target, lv, dmgScale, stunDur) {
  if (!leaper || !leaper.alive || !target || !target.alive) return;
  const s2Def = Se.panda.skills.s2;
  const ad = ownerForDamage.stats?.ad || 170;
  const dmg = ((Nh(s2Def, 'leapDmg', lv) || 275) + ad * (Nh(s2Def, 'leapAdRatio', lv) || 0.85)) * dmgScale;
  const dx = target.pos.x - leaper.pos.x;
  const dy0 = target.pos.y - leaper.pos.y;
  const dist = Math.hypot(dx, dy0) || 1;
  const stopDist = Math.max(0.9, leaper.radius + target.radius - 0.15);
  const toX = dist > stopDist ? target.pos.x - (dx / dist) * stopDist : leaper.pos.x;
  const toY = dist > stopDist ? target.pos.y - (dy0 / dist) * stopDist : leaper.pos.y;
  const leapDur = Math.max(0.16, Math.min(0.42, dist / 25.6));
  if (Ba(leaper, 'panda_s2')) Va(sim, leaper, 'panda_s2');
  if (Ba(leaper, 'panda_s2_recast')) Va(sim, leaper, 'panda_s2_recast');
  leaper.facing = Math.atan2(dy0, dx);
  leaper.rt.lockUntil = sim.state.time;
  eu(sim, leaper, 'leap', leapDur, !0);
  fW(sim, leaper, toX, toY, leapDur, () => {
    if (!leaper.alive) return;
    ds(sim, 'panda_s2_leap', Cs(target.alive ? target.pos : leaper.pos), leaper.team, { unitId: target.id });
    if (target.alive && Math.hypot(target.pos.x - leaper.pos.x, target.pos.y - leaper.pos.y) <= leaper.radius + target.radius + 3.2) {
      zh(sim, ownerForDamage, target, dmg, 'physical', 's2');
      if (target.alive && !Ss(target)) {
        Wn(sim, target, 'stun', {
          duration: stunDur,
          sourceId: ownerForDamage.id,
          key: `panda_s2_stun_${leaper.id}`,
          merge: 'max',
        });
      }
    }
  });
}

function pdBearBasicAttack(sim, bear, target) {
  const sm = bear.summon;
  const owner = sim.byId.get(sm.ownerId) ?? bear;
  if (!target || !target.alive) return;
  const ultDef = Se.panda.skills.ult;
  const ultLv = sm.ultLv || 1;
  const isWanted = target.kind === 'hero' && Ba(target, 'panda_wanted');
  const dmgMult = isWanted
    ? Nh(ultDef, 'bearWantedDmgPct', ultLv) || 1.25
    : Nh(ultDef, 'bearDmgPct', ultLv) || 0.85;
  const ownerAd = owner.stats?.ad || 170;
  const s1Ready = Dh(bear, 'panda_s1_ready', 'panda_s1_ready');
  const s1Lv = s1Ready ? Math.max(1, Math.min(6, s1Ready.value || owner.skills?.s1?.level || 1)) : 0;
  const s1Def = Se.panda.skills.s1;
  const critRoll = !Ss(target) && (!!s1Ready || ((owner.stats?.critChance || 0) > 0 && sim.rng.next() < owner.stats.critChance));
  const critMul = critRoll ? owner.stats?.critDamage || 1.75 : 1;
  const vsTower = Ss(target) ? 0.85 : 1;
  let physDmg = ownerAd * dmgMult * critMul * vsTower;
  if (s1Ready) {
    physDmg += (Nh(s1Def, 'bonusAdDmg', s1Lv) || 145) * dmgMult * (Ss(target) ? 0.6 : 1);
  }
  sim.fx(critRoll ? 'hit_crit' : 'hit_physical', target.pos, bear.team, { unitId: bear.id, targetId: target.id });
  Bo(sim, owner, target, physDmg, 'physical', 'proc', null, critRoll);

  if (s1Ready) {
    Va(sim, bear, 'panda_s1_ready');
    if (target.alive && !Ss(target)) {
      const hpPct = Nh(s1Def, 'trueHpPct', s1Lv) || 0.05;
      let trueDmg = target.stats.maxHp * hpPct * dmgMult;
      if (target.kind !== 'hero' && !target.isHeroClone) {
        const cap = Nh(s1Def, 'nonHeroCap', s1Lv) || 440;
        trueDmg = Math.min(trueDmg, cap * dmgMult);
      }
      gS(sim, owner, target, trueDmg, 'true', false);
    }
    ds(sim, 'panda_s1_hit', Cs(target.alive ? target.pos : bear.pos), bear.team, { unitId: bear.id, targetId: target.id });
    if (isWanted) {
      Wn(sim, bear, 'panda_dual', {
        duration: Nh(s1Def, 'dualDur', s1Lv) || 5.0,
        sourceId: owner.id,
        key: 'panda_dual',
        merge: 'replace',
      });
      bear._pandaDualUntil = sim.state.time + (Nh(s1Def, 'dualDur', s1Lv) || 5.0);
    }
  } else if (Ba(bear, 'panda_dual') && !bear._pandaBearDualLock && target.alive) {
    bear._pandaBearDualLock = true;
    const dualRatio = Nh(s1Def, 'dualRatio', owner.skills?.s1?.level || 1) || 0.72;
    sim.scheduler.at(sim.state.time + 0.09, () => {
      bear._pandaBearDualLock = false;
      if (!bear.alive || !target.alive) return;
      const dist = Math.hypot(target.pos.x - bear.pos.x, target.pos.y - bear.pos.y);
      if (dist > (bear.stats?.attackRange || 2.45) + (target.radius || 0.65) + 1.8) return;
      const wNow = target.kind === 'hero' && Ba(target, 'panda_wanted');
      const m2 = wNow ? Nh(ultDef, 'bearWantedDmgPct', ultLv) || 1.25 : Nh(ultDef, 'bearDmgPct', ultLv) || 0.85;
      const c2 = !Ss(target) && (owner.stats?.critChance || 0) > 0 && sim.rng.next() < owner.stats.critChance;
      const d2 = (owner.stats?.ad || 170) * m2 * dualRatio * (c2 ? owner.stats?.critDamage || 1.75 : 1) * (Ss(target) ? 0.85 : 1);
      bear._pandaDualSwingAt = sim.state.time;
      ds(sim, 'panda_dual_hit', Cs(target.pos), bear.team, { unitId: bear.id, targetId: target.id });
      Bo(sim, owner, target, d2, 'physical', 'proc', null, c2);
    });
  }
}

function pdPickBearTarget(sim, bear, owner) {
  const s2Active = Ba(bear, 'panda_s2');
  const searchR = s2Active ? 20 : 15;
  // 1. 最高优先级：视野内活着的通缉目标
  let wanted = null;
  let wantedScore = Infinity;
  for (let i = 0; i < sim.heroes.length; i++) {
    const h = sim.heroes[i];
    if (!h.alive || h.team === bear.team || !Ba(h, 'panda_wanted') || !Ui(bear, h)) continue;
    const d = Math.hypot(h.pos.x - bear.pos.x, h.pos.y - bear.pos.y);
    if (d <= searchR) {
      const sc = d + (h.hp / Math.max(1, h.stats.maxHp)) * 4;
      if (sc < wantedScore) {
        wantedScore = sc;
        wanted = h;
      }
    }
  }
  if (wanted) return wanted;

  // 2. 跟随主人当前攻击的目标
  if (owner && owner.alive && owner.targetId >= 0) {
    const ot = sim.byId.get(owner.targetId);
    if (ot && ot.alive && Ui(bear, ot) && Math.hypot(ot.pos.x - bear.pos.x, ot.pos.y - bear.pos.y) <= 14) {
      return ot;
    }
  }

  // 3. 附近敌方英雄 > 小兵野怪 > 防御塔
  const nearby = Pr(sim, bear.pos, 12.5, (u) => Ui(bear, u));
  let best = null;
  let bestScore = Infinity;
  for (let i = 0; i < nearby.length; i++) {
    const u = nearby[i];
    const d = Math.hypot(u.pos.x - bear.pos.x, u.pos.y - bear.pos.y);
    const prio = u.kind === 'hero' || u.isHeroClone ? 0 : u.kind === 'minion' || u.kind === 'monster' ? 8 : 16;
    const sc = prio + d;
    if (sc < bestScore) {
      bestScore = sc;
      best = u;
    }
  }
  return best;
}

function pdStepBear(sim, bear, dt) {
  const sm = bear.summon;
  const now = sim.state.time;
  const owner = sim.byId.get(sm.ownerId) ?? null;
  if (now >= sm.expiresAt) {
    sm._expiredExit = true;
    pdStartUltCooldownOnBearEnd(sim, bear, owner);
    nj(sim, bear, null);
    return;
  }

  // 同步狗熊警官的等级、移动速度（熊猫的70%）和攻速，以及剩余存在时长条
  if (owner && owner.alive) {
    bear.level = owner.level || 1;
    const baseMs = Math.max(2.5, (owner.stats?.moveSpeed || 5.18) * (sm.speedRatio || 0.7));
    bear.rt.base.moveSpeed = baseMs;
    bear.stats.attackSpeed = owner.stats?.attackSpeed || 0.8;
    bear.stats.attackRange = owner.stats?.attackRange || 2.38;
    _o(sim, bear);
  }
  bear.chargeBar = {
    ratio: Math.max(0, Math.min(1, (sm.expiresAt - now) / Math.max(0.1, sm.maxLife))),
    full: false,
  };

  $m(sim, bear, dt);
  if (Ba(bear, 'panda_s2') && owner) {
    const ultDef = Se.panda.skills.ult;
    const lv = sm.ultLv || 1;
    const tgt = bear.targetId >= 0 ? sim.byId.get(bear.targetId) : null;
    const w = tgt && tgt.kind === 'hero' && Ba(tgt, 'panda_wanted');
    const sc = w ? Nh(ultDef, 'bearWantedDmgPct', lv) || 1.25 : Nh(ultDef, 'bearDmgPct', lv) || 0.85;
    pdTickS2Run(sim, bear, owner, sc, dt);
  }
  if (bear.rt.dash) {
    py(sim, bear, dt);
    return;
  }
  if (bear.rt.stunned || now < bear.rt.lockUntil) return;

  if (owner && owner.alive) {
    const od = Math.hypot(owner.pos.x - bear.pos.x, owner.pos.y - bear.pos.y);
    if (od > 26 && !pdFindNearestWanted(sim, bear, 14)) {
      const ang = owner.facing + Math.PI * 0.75;
      hy(sim, bear, owner.pos.x + Math.cos(ang) * 2.2, owner.pos.y + Math.sin(ang) * 2.2);
      return;
    }
  }

  const tgt = pdPickBearTarget(sim, bear, owner);
  if (tgt) {
    bear.targetId = tgt.id;
    Gm(sim, bear, tgt, dt, !0);
    return;
  }

  bear.targetId = -1;
  if (owner && owner.alive) {
    const ang = owner.facing - Math.PI * 0.65;
    const gx = owner.pos.x + Math.cos(ang) * 2.4;
    const gyPos = owner.pos.y + Math.sin(ang) * 2.4;
    if (Math.hypot(gx - bear.pos.x, gyPos - bear.pos.y) > 1.2 && !bear.rt.rooted) {
      dy(sim, bear, gx, gyPos, dt);
    } else {
      Hl(bear);
    }
  }
}

function pdAiPickSmartList(sim, panda) {
  if (!sim || !panda) return;
  const rule = getPandaRuleFor(sim.state, panda.id);
  if (rule && rule.locked) return;
  const rngNext = () => (sim.rng && typeof sim.rng.next === 'function' ? sim.rng.next() : Math.random());
  const enemyHeroes = (sim.heroes || []).filter((h) => h && h.team !== panda.team);

  // 1) 评估禁用消耗品（根据敌方推荐出装与已购物品统计药剂类 vs 烟酒类覆盖率）
  const potionOpt = PANDA_BUY_OPTIONS.find((o) => o.id === 'potion');
  const smokeOpt = PANDA_BUY_OPTIONS.find((o) => o.id === 'smoke_alcohol');
  const potionSet = new Set(potionOpt ? potionOpt.items : []);
  const smokeSet = new Set(smokeOpt ? smokeOpt.items : []);
  let potionScore = 0.6;
  let smokeScore = 0.6;
  for (let i = 0; i < enemyHeroes.length; i++) {
    const eh = enemyHeroes[i];
    const spec = Se[eh.heroId];
    const role = spec?.role || eh.role;
    if (role === 'marksman' || role === 'fighter' || role === 'assassin') potionScore += 0.65;
    if (role === 'mage' || role === 'support' || role === 'tank') smokeScore += 0.55;
    const seen = new Set();
    if (Array.isArray(spec?.builds)) {
      for (let b = 0; b < spec.builds.length; b++) {
        const items = spec.builds[b]?.items || [];
        for (let k = 0; k < items.length; k++) seen.add(items[k]);
      }
    }
    if (Array.isArray(eh.items)) {
      for (let k = 0; k < eh.items.length; k++) {
        if (eh.items[k]?.id) seen.add(eh.items[k].id);
      }
    }
    for (const id of seen) {
      if (potionSet.has(id)) potionScore += 1.25;
      if (smokeSet.has(id)) smokeScore += 1.25;
    }
  }
  potionScore += rngNext() * 0.45;
  smokeScore += rngNext() * 0.45;
  const buyPick = potionScore >= smokeScore ? 'potion' : 'smoke_alcohol';
  const buyStrength = Math.max(potionScore, smokeScore);

  // 2) 评估禁打野怪（针对敌方战士/打野节奏与发育核心）
  let bullScore = 1.4;
  let clamScore = 1.35;
  let fungusScore = 1.5;
  for (let i = 0; i < enemyHeroes.length; i++) {
    const eh = enemyHeroes[i];
    const spec = Se[eh.heroId];
    const role = spec?.role || eh.role;
    const lane = spec?.lane || eh.lane;
    if (lane === 'jungle' || role === 'fighter' || role === 'assassin') bullScore += 0.85;
    if (role === 'marksman' || role === 'mage') clamScore += 0.72;
    if (role === 'fighter' || role === 'marksman' || role === 'tank') fungusScore += 0.55;
  }
  bullScore += rngNext() * 0.55;
  clamScore += rngNext() * 0.55;
  fungusScore += rngNext() * 0.55;
  let atkPick = 'fungus_fly';
  let atkStrength = fungusScore;
  if (bullScore >= atkStrength) {
    atkPick = 'bull_pangolin';
    atkStrength = bullScore;
  }
  if (clamScore >= atkStrength) {
    atkPick = 'gold_clam';
    atkStrength = clamScore;
  }

  // 3) 评估高人流必经草丛（优先河道草与前线边路草，避开无人深草）
  const bushes = getPandaBushOptions(sim.map);
  const scoredBushes = [];
  for (let i = 0; i < bushes.length; i++) {
    const b = bushes[i];
    const centerDist = Math.abs(b.cx + b.cy);
    let score = 0;
    if (b.area === '河道草丛') score += 4.2;
    else if (b.area === '上路草丛' || b.area === '下路草丛') score += centerDist <= 38 ? 3.4 : 2.1;
    else score += 1.9;
    if (b.team !== panda.team) score += 0.9;
    score += Math.max(0, 1.5 - centerDist * 0.03) + rngNext() * 0.8;
    scoredBushes.push({ id: b.id, score });
  }
  scoredBushes.sort((a, b) => b.score - a.score);
  const topCount = Math.min(3, scoredBushes.length);
  const pickedBush = topCount > 0 ? scoredBushes[Math.floor(rngNext() * topCount)] : null;
  const bushPick = pickedBush ? pickedBush.id : 0;
  const bushStrength = pickedBush ? pickedBush.score : 1.0;

  // 从三条规则中挑最克制对面的两条锁定
  const entries = [
    { key: 'atk', score: atkStrength },
    { key: 'buy', score: buyStrength },
    { key: 'bush', score: bushStrength },
  ].sort((a, b) => b.score - a.score);
  const keepA = entries[0].key;
  const keepB = entries[1].key;
  const useAtk = keepA === 'atk' || keepB === 'atk';
  const useBuy = keepA === 'buy' || keepB === 'buy';
  const useBush = keepA === 'bush' || keepB === 'bush';
  lockPandaList(sim, panda, {
    attackRule: useAtk ? atkPick : null,
    bushRule: useBush ? bushPick : null,
    buyRule: useBuy ? buyPick : null,
  });
}

function pdSetBatonScale(R, j, thick, len, slideY) {
  const s3 = j * 3;
  R.s[s3] = thick;
  R.s[s3 + 1] = len;
  R.s[s3 + 2] = thick;
  if (slideY) R.t[s3 + 1] += slideY;
}

function pdHideBatons(R, count) {
  if (count > 59) pdSetBatonScale(R, 59, 0, 0, 0);
  if (count > 74) pdSetBatonScale(R, 74, 0, 0, 0);
}

const PD_CHEST_CHAIN = [0, 1, 2, 3, 4, 25, 26];
const PD_GRIP_L_CHAIN = [0, 1, 2, 3, 169, 170, 195];
const PD_GRIP_R_CHAIN = [0, 1, 2, 3, 169, 170, 189];
const PD_WRIST_L_CHAIN = [0, 1, 2, 3, 4, 25, 26, 54, 55, 56];
const PD_WRIST_R_CHAIN = [0, 1, 2, 3, 4, 25, 26, 69, 70, 71];

const PD_IDLE_L_HIP = [0.413, 0.158, 0.156, 0.883];
const PD_WALK_L_HIP = [0.094, 0.116, 0.05, 0.988];
const PD_IDLE_L_KNEE = [-0.389, 0, 0, 0.921];
const PD_WALK_L_KNEE = [-0.07, 0, 0, 0.998];

const _pdFkP = new Float32Array(3);
const _pdFkQ = new Float32Array(4);
const _pdFkS = new Float32Array(3);
const _pdGripL = new Float32Array(3);
const _pdGripR = new Float32Array(3);
const _pdVa = new Float32Array(3);
const _pdVb = new Float32Array(3);
const _pdVc = new Float32Array(3);
const _pdQa = new Float32Array(4);
const _pdQb = new Float32Array(4);
const _pdQinv = new Float32Array(4);

function pdClamp(x, lo, hi) {
  return x < lo ? lo : x > hi ? hi : x;
}

function pdSmoothstep(a, b, x) {
  const t = pdClamp((x - a) / Math.max(1e-4, b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function pdQRot(q, x, y, z, out) {
  const qx = q[0];
  const qy = q[1];
  const qz = q[2];
  const qw = q[3];
  const tx = 2 * (qy * z - qz * y);
  const ty = 2 * (qz * x - qx * z);
  const tz = 2 * (qx * y - qy * x);
  out[0] = x + qw * tx + (qy * tz - qz * ty);
  out[1] = y + qw * ty + (qz * tx - qx * tz);
  out[2] = z + qw * tz + (qx * ty - qy * tx);
}

function pdQFromTo(ax, ay, az, bx, by, bz, out) {
  const al = Math.hypot(ax, ay, az) || 1;
  const bl = Math.hypot(bx, by, bz) || 1;
  ax /= al;
  ay /= al;
  az /= al;
  bx /= bl;
  by /= bl;
  bz /= bl;
  const dot = ax * bx + ay * by + az * bz;
  if (dot < -0.9999) {
    let ox = 1;
    let oy = 0;
    let oz = 0;
    if (Math.abs(ax) > 0.9) {
      ox = 0;
      oy = 1;
    }
    const cx = ay * oz - az * oy;
    const cy = az * ox - ax * oz;
    const cz = ax * oy - ay * ox;
    const cl = Math.hypot(cx, cy, cz) || 1;
    out[0] = cx / cl;
    out[1] = cy / cl;
    out[2] = cz / cl;
    out[3] = 0;
    return;
  }
  const cx = ay * bz - az * by;
  const cy = az * bx - ax * bz;
  const cz = ax * by - ay * bx;
  const w = 1 + dot;
  const l = Math.hypot(cx, cy, cz, w) || 1;
  out[0] = cx / l;
  out[1] = cy / l;
  out[2] = cz / l;
  out[3] = w / l;
}

function pdSlerpTo(R, j, qa, qb, t) {
  let dot = qa[0] * qb[0] + qa[1] * qb[1] + qa[2] * qb[2] + qa[3] * qb[3];
  const sgn = dot < 0 ? -1 : 1;
  if (dot < 0) dot = -dot;
  const bx = qb[0] * sgn;
  const by = qb[1] * sgn;
  const bz = qb[2] * sgn;
  const bw = qb[3] * sgn;
  let w0;
  let w1;
  if (dot > 0.9995) {
    w0 = 1 - t;
    w1 = t;
  } else {
    const th = Math.acos(Math.min(1, dot));
    const st = Math.sin(th) || 1;
    w0 = Math.sin((1 - t) * th) / st;
    w1 = Math.sin(t * th) / st;
  }
  const x = qa[0] * w0 + bx * w1;
  const y = qa[1] * w0 + by * w1;
  const z = qa[2] * w0 + bz * w1;
  const w = qa[3] * w0 + bw * w1;
  const l = Math.hypot(x, y, z, w) || 1;
  const o = j * 4;
  R.q[o] = x / l;
  R.q[o + 1] = y / l;
  R.q[o + 2] = z / l;
  R.q[o + 3] = w / l;
}

// 熊猫/狗熊手臂骨骼沿局部 +Y 伸出，用局部 +Y 轴两骨逆解把双手精准按在把手上或挥棍轨迹上
function pdSolveArmIK(rig, R, shldJ, elbJ, palmJ, tx, ty, tz, px, py, pz, L1, L2) {
  evalChainFK(rig, R, PD_CHEST_CHAIN, _pdFkP, _pdFkQ, _pdFkS);
  const L = rig.local;
  const sp = shldJ * 3;
  pdQRot(
    _pdFkQ,
    (L[sp] + R.t[sp]) * _pdFkS[0],
    (L[sp + 1] + R.t[sp + 1]) * _pdFkS[1],
    (L[sp + 2] + R.t[sp + 2]) * _pdFkS[2],
    _pdVa,
  );
  const sx = _pdFkP[0] + _pdVa[0];
  const sy = _pdFkP[1] + _pdVa[1];
  const sz = _pdFkP[2] + _pdVa[2];
  _pdQinv[0] = -_pdFkQ[0];
  _pdQinv[1] = -_pdFkQ[1];
  _pdQinv[2] = -_pdFkQ[2];
  _pdQinv[3] = _pdFkQ[3];
  pdQRot(_pdQinv, tx - sx, ty - sy, tz - sz, _pdVa);
  pdQRot(_pdQinv, px, py, pz, _pdVb);

  const rawD = Math.hypot(_pdVa[0], _pdVa[1], _pdVa[2]) || 1e-4;
  const maxReach = L1 + L2 - 0.012;
  const minReach = Math.abs(L1 - L2) + 0.02;
  const dist = Math.min(maxReach, Math.max(minReach, rawD));
  const dx = _pdVa[0] / rawD;
  const dy = _pdVa[1] / rawD;
  const dz = _pdVa[2] / rawD;
  const pdot = _pdVb[0] * dx + _pdVb[1] * dy + _pdVb[2] * dz;
  let bx = _pdVb[0] - dx * pdot;
  let by = _pdVb[1] - dy * pdot;
  let bz = _pdVb[2] - dz * pdot;
  let bl = Math.hypot(bx, by, bz);
  if (bl < 1e-4) {
    bx = 0;
    by = -1;
    bz = 0;
    bl = 1;
  }
  bx /= bl;
  by /= bl;
  bz /= bl;

  const cosA = pdClamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const ux = dx * cosA + bx * sinA;
  const uy = dy * cosA + by * sinA;
  const uz = dz * cosA + bz * sinA;

  pdQFromTo(0, 1, 0, ux, uy, uz, _pdQa);
  setQ(R, shldJ, _pdQa);

  const fx = dx * dist - ux * L1;
  const fy = dy * dist - uy * L1;
  const fz = dz * dist - uz * L1;
  const fl = Math.hypot(fx, fy, fz) || 1;
  _pdQinv[0] = -_pdQa[0];
  _pdQinv[1] = -_pdQa[1];
  _pdQinv[2] = -_pdQa[2];
  _pdQinv[3] = _pdQa[3];
  pdQRot(_pdQinv, fx / fl, fy / fl, fz / fl, _pdVc);
  pdQFromTo(0, 1, 0, _pdVc[0], _pdVc[1], _pdVc[2], _pdQb);
  setQ(R, elbJ, _pdQb);

  const p4 = palmJ * 4;
  R.q[p4] = 0;
  R.q[p4 + 1] = 0;
  R.q[p4 + 2] = 0;
  R.q[p4 + 3] = 1;
}

// 把警棍的局部 +Y 轴实时指到模型空间目标朝向 (wx, wy, wz)，攥在拳心里挥舞
function pdAimBatonWorld(rig, R, wristChain, batonJ, wx, wy, wz) {
  evalChainFK(rig, R, wristChain, _pdFkP, _pdFkQ, _pdFkS);
  _pdQinv[0] = -_pdFkQ[0];
  _pdQinv[1] = -_pdFkQ[1];
  _pdQinv[2] = -_pdFkQ[2];
  _pdQinv[3] = _pdFkQ[3];
  pdQRot(_pdQinv, wx, wy, wz, _pdVa);
  pdQFromTo(0, 1, 0, _pdVa[0], _pdVa[1], _pdVa[2], _pdQa);
  setQ(R, batonJ, _pdQa);
}

// 计算单只手臂的挥棍弧线与警棍伸缩，让锤到人的最高速瞬间严格踩中 impactP（伤害判定帧）
function pdEvalStrikeHand(ph, impactP, isLeft, keepReadyAfter, grip, outHand, outDir, heavyS1 = false) {
  const sgn = isLeft ? 1 : -1;
  const cockP = Math.max(0.06, impactP * 0.48);
  const followP = Math.min(0.68, impactP + 0.14);
  const retP = Math.min(0.92, impactP + 0.36);

  const cockX = heavyS1 ? sgn * 0.42 : sgn * 0.62;
  const cockY = heavyS1 ? 2.52 : 1.94;
  const cockZ = heavyS1 ? -0.06 : 0.08;
  const hitX = heavyS1 ? sgn * 0.28 : sgn * 0.46;
  const hitY = heavyS1 ? 0.86 : 1.14;
  const hitZ = heavyS1 ? 0.88 : 0.72;
  const lowX = heavyS1 ? sgn * 0.24 : sgn * 0.36;
  const lowY = heavyS1 ? 0.72 : 1.02;
  const lowZ = heavyS1 ? 0.92 : 0.76;
  const restX = keepReadyAfter ? sgn * 0.46 : grip[0];
  const restY = keepReadyAfter ? 1.32 : grip[1];
  const restZ = keepReadyAfter ? 0.6 : grip[2];

  const cockDx = heavyS1 ? sgn * 0.12 : sgn * 0.22;
  const cockDy = heavyS1 ? 0.96 : 0.9;
  const cockDz = heavyS1 ? -0.22 : -0.35;
  const hitDx = heavyS1 ? -sgn * 0.16 : -sgn * 0.28;
  const hitDy = heavyS1 ? -0.56 : -0.34;
  const hitDz = heavyS1 ? 0.82 : 0.9;
  const lowDx = heavyS1 ? -sgn * 0.2 : -sgn * 0.38;
  const lowDy = heavyS1 ? -0.66 : -0.46;
  const lowDz = heavyS1 ? 0.72 : 0.8;
  const restDx = sgn * 0.18;
  const restDy = 0.88;
  const restDz = 0.44;

  const peakExt = heavyS1 ? 2.52 : 2.18;
  let ext = 0;
  const startExt = keepReadyAfter ? 1.55 : heavyS1 ? 1.85 : 0.45;
  if (ph < cockP) {
    const k = pdSmoothstep(0, cockP, ph);
    outHand[0] = grip[0] + (cockX - grip[0]) * k;
    outHand[1] = grip[1] + (cockY - grip[1]) * k;
    outHand[2] = grip[2] + (cockZ - grip[2]) * k;
    outDir[0] = restDx + (cockDx - restDx) * k;
    outDir[1] = restDy + (cockDy - restDy) * k;
    outDir[2] = restDz + (cockDz - restDz) * k;
    ext = startExt + (peakExt - startExt) * k;
  } else if (ph < impactP) {
    const k = pdClamp((ph - cockP) / Math.max(0.02, impactP - cockP), 0, 1);
    const accel = k * k;
    const arc = Math.sin(k * Math.PI);
    outHand[0] = cockX + (hitX - cockX) * accel + sgn * 0.12 * arc;
    outHand[1] = cockY + (hitY - cockY) * accel;
    outHand[2] = cockZ + (hitZ - cockZ) * accel + 0.16 * arc;
    outDir[0] = cockDx + (hitDx - cockDx) * accel;
    outDir[1] = cockDy + (hitDy - cockDy) * accel;
    outDir[2] = cockDz + (hitDz - cockDz) * accel;
    ext = peakExt + (heavyS1 ? 0.24 : 0.18) * arc;
  } else if (ph < followP) {
    const k = pdSmoothstep(impactP, followP, ph);
    outHand[0] = hitX + (lowX - hitX) * k;
    outHand[1] = hitY + (lowY - hitY) * k;
    outHand[2] = hitZ + (lowZ - hitZ) * k;
    outDir[0] = hitDx + (lowDx - hitDx) * k;
    outDir[1] = hitDy + (lowDy - hitDy) * k;
    outDir[2] = hitDz + (lowDz - hitDz) * k;
    const endFollow = keepReadyAfter ? 1.85 : 1.75;
    ext = peakExt + (endFollow - peakExt) * k;
  } else if (ph < retP) {
    const k = pdSmoothstep(followP, retP, ph);
    outHand[0] = lowX + (restX - lowX) * k;
    outHand[1] = lowY + (restY - lowY) * k;
    outHand[2] = lowZ + (restZ - lowZ) * k;
    outDir[0] = lowDx + (restDx - lowDx) * k;
    outDir[1] = lowDy + (restDy - lowDy) * k;
    outDir[2] = lowDz + (restDz - lowDz) * k;
    ext = keepReadyAfter ? 1.85 - 0.2 * k : 1.75 * (1 - k);
  } else {
    outHand[0] = restX;
    outHand[1] = restY;
    outHand[2] = restZ;
    outDir[0] = restDx;
    outDir[1] = restDy;
    outDir[2] = restDz;
    ext = keepReadyAfter ? 1.65 : 0;
  }
  return ext;
}

const _pdStrikeHandR = [0, 0, 0];
const _pdStrikeDirR = [0, 1, 0];
const _pdStrikeHandL = [0, 0, 0];
const _pdStrikeDirL = [0, 1, 0];

function pdApplyOfficerAlways(R, _I, _out, rig) {
  const count = rig?.count || Math.floor((R.q?.length || 0) / 4);
  pdHideBatons(R, count);
  return false;
}

function pdPostOfficerPose(R, I, _out, rig) {
  const st = I.anim || 'idle';
  const count = rig?.count || Math.floor((R.q?.length || 0) / 4);
  if (st.startsWith('emote_') || st === 'cheer' || st === 'revive' || count < 196) {
    pdHideBatons(R, count);
  }
}

function pdOverrideOfficerPose(R, I, out, rig, _resetPose, poseH) {
  const st = I.anim || 'idle';
  if (st.startsWith('emote_') || st === 'cheer' || st === 'revive') {
    return false;
  }
  const count = rig?.count || Math.floor((R.q?.length || 0) / 4);
  if (count < 196) return false;

  const baseClip = poseH.pick('walk', 'idle');
  if (baseClip) poseH.once(R, baseClip, 0);
  pdHideBatons(R, count);

  const t = I.time || 0;
  const enterP = I.pandaEnterP ?? -1;
  const isFlyingIn = enterP >= 0 && enterP < 1;
  const isLanding = enterP >= 1 && enterP < 2;
  const isS2 = !!I.pandaS2;
  const isDual = !!I.pandaDual;
  const isS1 = !!I.pandaS1;
  const moveMix = isFlyingIn ? 1 : pdClamp(I.pandaMoveMix ?? (st === 'move' || st === 'run' ? 1 : 0), 0, 1);
  const wheelie = pdClamp(I.pandaWheelie ?? (isS2 ? 1 : 0), 0, 1);
  const steer = isFlyingIn ? 0 : pdClamp(I.pandaSteer ?? 0, -0.52, 0.52);
  const wheelAng = I.pandaWheelAng ?? 0;
  const s1Mix = pdClamp(I.pandaS1Mix ?? (isS1 ? 1 : 0), 0, 1);
  const dualMix = pdClamp(I.pandaDualMix ?? (isDual ? 1 : 0), 0, 1);

  // 1. 左脚撑地（停车）与双脚踩踏板（骑行）平滑过渡，告别瞬间跳腿
  const footMix = Math.max(moveMix, wheelie, isFlyingIn ? 1 : 0);
  pdSlerpTo(R, 107, PD_IDLE_L_HIP, PD_WALK_L_HIP, footMix);
  pdSlerpTo(R, 108, PD_IDLE_L_KNEE, PD_WALK_L_KNEE, footMix);

  // 2. 车体倾角、二技能与飞入翘车头、前叉车把转向与连续车轮滚动
  const ph = pdClamp(I.p || 0, 0, 1);
  let wheeliePitch = -0.34 * wheelie;
  if (isFlyingIn) {
    wheeliePitch = -0.54 * (1 - enterP * 0.25);
  } else if (isLanding) {
    const sq = Math.sin((enterP - 1) * Math.PI);
    wheeliePitch += 0.22 * sq;
  } else if (st === 'leap') {
    wheeliePitch = ph < 0.35 ? -0.32 * (1 - ph / 0.35) : 0.18 * pdSmoothstep(0.35, 1, ph);
  }
  const revShake = isS2 && moveMix > 0.15 && st !== 'leap' ? Math.sin(t * 28) * 0.016 * wheelie : 0;
  const bankRoll = -steer * 0.34 * (0.35 + 0.65 * moveMix);

  setEuler(R, 1, 0, 0, bankRoll);
  setEuler(R, 2, wheeliePitch + revShake, 0, 0);
  setEuler(R, 170, 0, steer, 0);
  setEuler(R, 5, wheelAng, 0, 0);
  setEuler(R, 172, wheelAng, 0, 0);

  // 3. 上身前倾、拐弯压肩、闭合循环呼吸、转头看弯道（以及出棍/吹哨时的发力扭腰）
  const breath = Math.sin(t * 2.5);
  const roadHum = Math.sin(t * 11.5) * 0.012 * moveMix;
  let torsoRx = 0.05 + 0.11 * moveMix + 0.16 * wheelie + breath * 0.02 * (1 - moveMix) + roadHum;
  let torsoRy = steer * 0.16;
  let torsoRz = -steer * 0.2 * moveMix;
  let headRx = -0.04 - 0.08 * moveMix - 0.12 * wheelie - breath * 0.016 * (1 - moveMix);
  let headRy = steer * 0.42 + Math.sin(t * 1.25) * 0.05 * (1 - moveMix);

  if (isFlyingIn) {
    torsoRx = -0.14;
    headRx = 0.1;
  } else if (isLanding) {
    const sq = Math.sin((enterP - 1) * Math.PI);
    torsoRx += 0.18 * sq;
    headRx += 0.12 * sq;
  }

  const isAtk = st === 'attack' || st === 'attack2';
  const isS1Atk = isAtk && !!(I.pandaAtkS1 ?? isS1);
  const hitP = pdClamp(I.windup || 0.22, 0.14, 0.36);
  const whistleP = st === 'cast_s2' ? ph : pdClamp(I.pandaWhistleP || 0, 0, 1);
  let s1Rise = 0;

  if (whistleP > 0) {
    const wp = Math.sin(whistleP * Math.PI);
    torsoRx -= 0.1 * wp;
    headRx -= 0.14 * wp;
    out.glow = 1 + 1.4 * wp;
  } else if (st === 'cast_ult') {
    const wp = Math.sin(ph * Math.PI);
    torsoRx -= 0.1 * wp;
    torsoRy -= 0.16 * wp;
    out.glow = 1 + 2.0 * wp;
  } else if (st === 'leap') {
    torsoRx += 0.28;
    headRx -= 0.16;
    out.glow = 1.6 + 0.8 * ph;
  } else if (isAtk) {
    const cockP = Math.max(0.06, hitP * 0.48);
    const followP = Math.min(0.68, hitP + 0.14);
    const retP = Math.min(0.92, hitP + 0.36);
    if (isS1Atk) {
      if (ph < cockP) {
        s1Rise = pdSmoothstep(0, cockP, ph);
      } else if (ph < hitP) {
        s1Rise = 1 - 0.1 * pdClamp((ph - cockP) / Math.max(0.02, hitP - cockP), 0, 1);
      } else if (ph < followP) {
        s1Rise = 0.9 - 0.24 * pdSmoothstep(hitP, followP, ph);
      } else if (ph < retP) {
        s1Rise = 0.66 * (1 - pdSmoothstep(followP, retP, ph));
      }
    }
    const swingScale = isS1Atk ? 1.45 : 1;
    if (ph < cockP) {
      const k = pdSmoothstep(0, cockP, ph);
      torsoRx -= (isS1Atk ? 0.16 : 0.09) * k;
      torsoRy -= 0.22 * swingScale * k;
    } else if (ph < hitP) {
      const k = pdClamp((ph - cockP) / Math.max(0.02, hitP - cockP), 0, 1);
      const accel = k * k;
      torsoRx += (isS1Atk ? -0.16 + 0.56 * accel : -0.09 + 0.3 * accel);
      torsoRy += (-0.22 + 0.44 * accel) * swingScale;
    } else if (ph < followP) {
      const k = pdSmoothstep(hitP, followP, ph);
      torsoRx += (isS1Atk ? 0.4 - 0.08 * k : 0.21 - 0.05 * k);
      torsoRy += (0.22 + 0.04 * k) * swingScale;
    } else if (ph < retP) {
      const k = pdSmoothstep(followP, retP, ph);
      torsoRx += (isS1Atk ? 0.32 : 0.16) * (1 - k);
      torsoRy += 0.26 * swingScale * (1 - k);
    }
    if (s1Rise > 0.001) {
      headRx -= 0.18 * s1Rise;
    }
    out.glow = 1 + (isS1Atk ? 1.8 : 1.2) * Math.sin(ph * Math.PI);
  }

  R.t[25 * 3] = 0;
  R.t[25 * 3 + 1] = (isS2 && moveMix > 0.2 ? Math.abs(Math.sin(t * 14)) * 0.015 * wheelie : 0) + 0.44 * s1Rise;
  R.t[25 * 3 + 2] = -0.1 * s1Rise;
  setEuler(R, 25, 0.34 * s1Rise, 0, 0);
  if (s1Rise > 0.001) {
    addEuler(R, 107, 0.42 * s1Rise, 0, 0);
    addEuler(R, 116, 0.42 * s1Rise, 0, 0);
    addEuler(R, 108, -0.34 * s1Rise, 0, 0);
    addEuler(R, 117, -0.34 * s1Rise, 0, 0);
  }
  setEuler(R, 26, torsoRx, torsoRy, torsoRz);
  setEuler(R, 27, headRx, headRy, 0);

  // 4. 实时解算车把左右握点在模型空间中的精确坐标，再用 +Y 手臂 IK 把手锁死在把手上
  evalChainFK(rig, R, PD_GRIP_L_CHAIN, _pdGripL, _pdFkQ, _pdFkS);
  evalChainFK(rig, R, PD_GRIP_R_CHAIN, _pdGripR, _pdFkQ, _pdFkS);
  const L1 = rig.local[55 * 3 + 1] || 0.521;
  const L2 = rig.local[56 * 3 + 1] || 0.521;
  const poleLX = 0.8;
  const poleLY = -0.32;
  const poleLZ = -0.45;
  const poleRX = -0.8;
  const poleRY = -0.32;
  const poleRZ = -0.45;

  if (whistleP > 0) {
    // 吹警哨：右手稳抓车把，左手举哨到嘴边吹响再放回把上（不打断加速与拐弯）
    const wp = Math.sin(whistleP * Math.PI);
    const lx = _pdGripL[0] + (0.14 - _pdGripL[0]) * wp;
    const ly = _pdGripL[1] + (1.72 - _pdGripL[1]) * wp;
    const lz = _pdGripL[2] + (0.28 - _pdGripL[2]) * wp;
    pdSolveArmIK(rig, R, 54, 55, 56, lx, ly, lz, poleLX, poleLY, poleLZ, L1, L2);
    pdSolveArmIK(rig, R, 69, 70, 71, _pdGripR[0], _pdGripR[1], _pdGripR[2], poleRX, poleRY, poleRZ, L1, L2);
    return true;
  }

  if (st === 'cast_ult') {
    // 喊狗熊：左手抓把，右手高举招呼队友入场
    const wp = Math.sin(ph * Math.PI);
    const rx = _pdGripR[0] + (-0.58 - _pdGripR[0]) * wp;
    const ry = _pdGripR[1] + (2.02 - _pdGripR[1]) * wp;
    const rz = _pdGripR[2] + (0.16 - _pdGripR[2]) * wp;
    pdSolveArmIK(rig, R, 54, 55, 56, _pdGripL[0], _pdGripL[1], _pdGripL[2], poleLX, poleLY, poleLZ, L1, L2);
    pdSolveArmIK(rig, R, 69, 70, 71, rx, ry, rz, -0.85, 0.15, -0.35, L1, L2);
    return true;
  }

  if (isAtk) {
    if (I.pandaAtkDual ?? isDual) {
      // 双持连打：右手先在第 1 刀 hitP 狠砸下去，左手紧接在第 2 刀 hitP+0.10 砸下
      const extR = pdEvalStrikeHand(ph, hitP, false, true, _pdGripR, _pdStrikeHandR, _pdStrikeDirR, isS1Atk);
      const hitP2 = Math.min(0.46, hitP + 0.1);
      const extL = pdEvalStrikeHand(ph, hitP2, true, true, _pdGripL, _pdStrikeHandL, _pdStrikeDirL, isS1Atk);
      pdSolveArmIK(
        rig,
        R,
        54,
        55,
        56,
        _pdStrikeHandL[0],
        _pdStrikeHandL[1],
        _pdStrikeHandL[2],
        0.85,
        0.1,
        -0.4,
        L1,
        L2,
      );
      pdSolveArmIK(
        rig,
        R,
        69,
        70,
        71,
        _pdStrikeHandR[0],
        _pdStrikeHandR[1],
        _pdStrikeHandR[2],
        -0.85,
        0.1,
        -0.4,
        L1,
        L2,
      );
      pdAimBatonWorld(rig, R, PD_WRIST_L_CHAIN, 59, _pdStrikeDirL[0], _pdStrikeDirL[1], _pdStrikeDirL[2]);
      pdAimBatonWorld(rig, R, PD_WRIST_R_CHAIN, 74, _pdStrikeDirR[0], _pdStrikeDirR[1], _pdStrikeDirR[2]);
      const th = (isS1Atk ? 1.44 : 1.24) + 0.16 * Math.sin(ph * Math.PI);
      if (extL > 0.02) pdSetBatonScale(R, 59, th, extL, 0.08 * Math.min(1, extL));
      if (extR > 0.02) pdSetBatonScale(R, 74, th, extR, 0.08 * Math.min(1, extR));
      return true;
    }

    // 单持挥棍：左手稳握车把转弯，右手从车把抽出警棍狠砸并在命中后立刻压低回把
    const extR = pdEvalStrikeHand(ph, hitP, false, isS1, _pdGripR, _pdStrikeHandR, _pdStrikeDirR, isS1Atk);
    pdSolveArmIK(rig, R, 54, 55, 56, _pdGripL[0], _pdGripL[1], _pdGripL[2], poleLX, poleLY, poleLZ, L1, L2);
    pdSolveArmIK(
      rig,
      R,
      69,
      70,
      71,
      _pdStrikeHandR[0],
      _pdStrikeHandR[1],
      _pdStrikeHandR[2],
      -0.85,
      0.1,
      -0.4,
      L1,
      L2,
    );
    if (extR > 0.02) {
      pdAimBatonWorld(rig, R, PD_WRIST_R_CHAIN, 74, _pdStrikeDirR[0], _pdStrikeDirR[1], _pdStrikeDirR[2]);
      const th = (isS1Atk ? 1.46 : 1.24) + 0.16 * Math.sin(ph * Math.PI);
      pdSetBatonScale(R, 74, th, extR, 0.08 * Math.min(1, extR));
    }
    return true;
  }

  // 常态待机 / 骑行 / 转弯 / 二技能冲刺 / 扑击：双手牢牢扣在转动的车把上；仅 Q 蓄力或双持期间抬手斜握抽出警棍
  const useDualHold = !isFlyingIn && st !== 'leap' && dualMix > 0.02;
  const useS1Hold = !isFlyingIn && st !== 'leap' && !useDualHold && (s1Mix > 0.02 || st === 'cast_s1');

  if (useDualHold) {
    const bob = Math.sin(t * 7.5) * 0.03;
    const lx = _pdGripL[0] + (0.46 - _pdGripL[0]) * dualMix;
    const ly = _pdGripL[1] + (1.32 + bob - _pdGripL[1]) * dualMix;
    const lz = _pdGripL[2] + (0.6 - _pdGripL[2]) * dualMix;
    const rx = _pdGripR[0] + (-0.46 - _pdGripR[0]) * dualMix;
    const ry = _pdGripR[1] + (1.32 - bob - _pdGripR[1]) * dualMix;
    const rz = _pdGripR[2] + (0.6 - _pdGripR[2]) * dualMix;
    pdSolveArmIK(rig, R, 54, 55, 56, lx, ly, lz, poleLX, poleLY, poleLZ, L1, L2);
    pdSolveArmIK(rig, R, 69, 70, 71, rx, ry, rz, poleRX, poleRY, poleRZ, L1, L2);
    pdAimBatonWorld(rig, R, PD_WRIST_L_CHAIN, 59, 0.18, 0.88, 0.44);
    pdAimBatonWorld(rig, R, PD_WRIST_R_CHAIN, 74, -0.18, 0.88, 0.44);
    const len = 1.65 * dualMix;
    pdSetBatonScale(R, 59, 1.24, len, 0.07 * dualMix);
    pdSetBatonScale(R, 74, 1.24, len, 0.07 * dualMix);
    return true;
  }

  if (useS1Hold) {
    const k = st === 'cast_s1' ? Math.max(s1Mix, pdSmoothstep(0, 1, ph)) : s1Mix;
    const bob = Math.sin(t * 10) * 0.025 * k;
    const rx = _pdGripR[0] + (-0.48 - _pdGripR[0]) * k;
    const ry = _pdGripR[1] + (1.42 + bob - _pdGripR[1]) * k;
    const rz = _pdGripR[2] + (0.52 - _pdGripR[2]) * k;
    pdSolveArmIK(rig, R, 54, 55, 56, _pdGripL[0], _pdGripL[1], _pdGripL[2], poleLX, poleLY, poleLZ, L1, L2);
    pdSolveArmIK(rig, R, 69, 70, 71, rx, ry, rz, poleRX, poleRY, poleRZ, L1, L2);
    pdAimBatonWorld(rig, R, PD_WRIST_R_CHAIN, 74, -0.18, 0.88, 0.44);
    const len = 1.88 * k;
    pdSetBatonScale(R, 74, 1.28, len, 0.08 * k);
    return true;
  }

  pdSolveArmIK(rig, R, 54, 55, 56, _pdGripL[0], _pdGripL[1], _pdGripL[2], poleLX, poleLY, poleLZ, L1, L2);
  pdSolveArmIK(rig, R, 69, 70, 71, _pdGripR[0], _pdGripR[1], _pdGripR[2], poleRX, poleRY, poleRZ, L1, L2);
  return true;
}

const PANDA_POSE_SPEC = {
  override: pdOverrideOfficerPose,
  always: pdApplyOfficerAlways,
  post: pdPostOfficerPose,
};

registerSpecialPose('bear', PANDA_POSE_SPEC);

registerHero({
  id: 'panda',

  data: {
    name: '熊猫警官',
    title: '路边严查中',
    role: 'fighter',
    roleName: '战士',
    lane: 'top',
    laneText: '上路',
    laneSub: '打野',
    difficulty: 2,
    lore: '白天扛着橡胶警棍在河道晃悠，兜里揣着 2 张刚签完字的严查罚单，谁敢偷打他看上的野怪、乱钻画叉的草丛或者乱买指定消耗品，马上就被他连着老搭档狗熊警官追着敲。',
    tips: '开局在小本本的 3 条规矩里勾选 2 条，把对面打野路线和消耗品卡死，犯规或袭警都会挂上 1 层通缉。一技能重置普攻且下一棍必暴击带真实伤害，敲到通缉犯还能进入 5 秒双持状态每下普攻连打 2 次；二技能鸣哨暴露自身视野并每秒叠加 15% 移速（最高 135%），撞飞沿途敌人且见到通缉犯可二段飞扑眩晕；大招召唤狗熊警官并肩作战 10~15 秒，同步释放技能且殴打通缉犯伤害大幅提升，前期单挑抓单极强，后期团战注意找准被通缉目标切入。',
    attackType: 'melee',
    dmgType: 'phys',
    color: '#2868ff',
    radius: 0.78,
    base: {
      hp: 3420,
      mana: 450,
      ad: 170,
      armor: 102,
      mr: 68,
      attackSpeed: 0.86,
      critChance: 0,
      critDamage: 1.75,
      moveSpeed: 5.65,
      attackRange: 2.45,
      hpRegen: 8.8,
      manaRegen: 5.5,
    },
    growth: { hp: 255, mana: 45, ad: 9.2, armor: 15, mr: 8.5, attackSpeedPct: 0.018 },
    basicAttack: { windup: 0.22, damageType: 'physical' },
    passive: {
      name: '通缉',
      brief: '开局从 3 种禁令中勾选 2 条，敌方犯规或击杀警官（袭警）即叠加 1 层通缉，持续至下次真实阵亡',
      desc: '开局在巡逻小本本的 3 种规矩中勾选 2 条：禁止击杀指定野怪、禁止进入指定草丛、禁止购买指定消耗品，勾好后敌方全队可见红叉禁令提示。任意敌方英雄触发禁令，或击杀熊猫警官、狗熊警官犯下袭警罪，都会立刻被记上 1 层通缉标记（可无限叠加），直到下次真实阵亡才消案。',
    },
    skills: {
      s1: {
        slot: 's1',
        name: '警棍连打',
        brief: '立即重置普攻，下一棍必暴击并附带物理伤害与 4%~8% 最大生命真实伤害；敲到通缉犯进 5 秒双持连打',
        tags: ['burst', 'buff'],
        desc: '立即重置普攻间隔并蓄力警棍，{readyDur} 秒内下次普攻必定暴击，额外造成 {bonusAdDmg} 点物理伤害并附带目标 {trueHpPct%} 最大生命值的真实伤害（对非英雄单位最高 {nonHeroCap} 点）。若这一棍命中带有通缉标记的敌方英雄，接下来 {dualDur} 秒进入双持警棍状态，每次普攻连续打击 2 次，第 2 击造成 {dualRatio%} 物理攻击的物理伤害。',
        maxLevel: 6,
        cooldown: [7.5, 7.0, 6.5, 6.0, 5.5, 5.0],
        manaCost: [55, 59, 62, 65, 69, 73],
        cast: { type: 'self', radius: 0 },
        values: {
          readyDur: 4.5,
          bonusAdDmg: [110, 145, 180, 215, 250, 285],
          trueHpPct: [0.04, 0.048, 0.056, 0.064, 0.072, 0.08],
          nonHeroCap: [360, 440, 520, 600, 680, 760],
          dualDur: 5.0,
          dualRatio: 0.72,
        },
        castTime: 0,
      },
      s2: {
        slot: 's2',
        name: '光速出警',
        brief: '鸣哨暴露自己持续 5~7 秒，每秒加 15% 移速（上限 135%）撞飞敌人；遇通缉犯可二段飞扑眩晕 1.1~1.6 秒',
        tags: ['dash', 'control', 'buff'],
        desc: '原地吹响警哨暴露自身视野，持续 {dur} 秒，期间每秒提升 {speedPerSec%} 移动速度（最高提升 {maxSpeedPct%}），撞到沿途敌人造成 {bumpDmg}(+{bumpAdRatio%}物理攻击) 点物理伤害并击退 {knockDist} 米（同一目标每 1 秒最多被撞 1 次）。期间一旦有通缉目标进入 {leapRange} 米范围，可二段飞扑到目标身上造成 {leapDmg}(+{leapAdRatio%}物理攻击) 点物理伤害并眩晕 {stunDur} 秒。加速结束后才开始计算冷却。',
        maxLevel: 6,
        cooldown: [12.0, 11.4, 10.8, 10.2, 9.6, 9.0],
        manaCost: [55, 58, 61, 64, 67, 70],
        cast: { type: 'self', radius: 2.2 },
        recastBuff: 'panda_s2_recast',
        recastCast: { type: 'target', range: 8.4, pandaWantedOnly: true },
        values: {
          dur: [5.0, 5.4, 5.8, 6.2, 6.6, 7.0],
          speedPerSec: 0.15,
          maxSpeedPct: 1.35,
          bumpDmg: [85, 115, 145, 175, 205, 235],
          bumpAdRatio: 0.35,
          knockDist: 1.85,
          knockSpeed: 12,
          leapRange: 8.4,
          leapDmg: [210, 275, 340, 405, 470, 535],
          leapAdRatio: 0.85,
          stunDur: [1.1, 1.2, 1.3, 1.4, 1.5, 1.6],
        },
        castTime: 0,
      },
      ult: {
        slot: 'ult',
        name: '召唤狗熊警官',
        brief: '召唤狗熊警官助阵 10/12.5/15 秒，继承 60%~80% 血量与 70% 移速，对通缉犯伤害提至 110%~140% 并同步放技能',
        tags: ['buff', 'burst', 'control'],
        desc: '召唤老搭档狗熊警官骑车冲入战场并肩作战，持续 {dur} 秒。狗熊警官视为英雄单位，拥有熊猫警官 {bearHpPct%} 的最大生命值、{bearSpeedPct%} 的移动速度，普通攻击造成 {bearDmgPct%} 物理攻击的物理伤害；狗熊警官会优先追击带有通缉标记的敌人，攻击通缉目标时伤害提高至 {bearWantedDmgPct%} 物理攻击，并会同步熊猫警官释放的「警棍连打」与「光速出警」（二段飞扑通缉目标造成 {bearStunDur} 秒眩晕）。狗熊警官退场后大招才开始计算冷却。',
        maxLevel: 3,
        cooldown: [42, 36, 30],
        manaCost: [90, 100, 110],
        cast: { type: 'self', radius: 3.5 },
        values: {
          dur: [10.0, 12.5, 15.0],
          bearHpPct: [0.6, 0.7, 0.8],
          bearSpeedPct: 0.7,
          bearDmgPct: [0.7, 0.85, 1.0],
          bearWantedDmgPct: [1.1, 1.25, 1.4],
          bearStunDur: 0.9,
        },
        castTime: 0.18,
      },
    },
    palette: { primary: '#2868ff', secondary: '#161a24', accent: '#ff3848', glow: '#7cc4ff' },
    look: '黑眼圈配警帽手里攥着胶棍的胖熊猫，生气了吹声哨子还能把块头差不多的狗熊老伙计喊出来一起蹲抓。',
  },

  builds: [
    {
      name: '上单抓单暴揍流',
      items: ['baton', 'roller_shoes', 'spring_shoes', 'stun_baton', 'sledgehammer', 'red_bull_case', 'riot_armor', 'demolition_hammer', 'defibrillator'],
    },
    {
      name: '打野出警蹲草流',
      items: ['floral_water', 'roller_shoes', 'skate_shoes', 'stun_baton', 'sledgehammer', 'pry_bar', 'airbag', 'riot_armor', 'big_quilt'],
    },
  ],

  vfxPalette: { glow: PdBlueHot, hot: PdGoldHot, deep: PdBlueDeep, accent: PdRedHot, dark: PdDark },

  radar: { survive: 7.4, damage: 8.6, control: 6.2, mobility: 8.8, ease: 7.0 },

  kart: { id: 'panda', name: '熊猫警官', kit: 'panda', native: true },

  codex: {
    tag: '上单打野单挑抓人战士',
    quote: '别问我手里警棍硬不硬，先把那 2 张罚单看清楚再走路。',
    dmgType: 'phys',
    one: '前中期上单打野都吃得开的抓单狠人，开局勾定 2 条严查规矩盯死对面发育，逮到通缉犯直接叫上狗熊警官 2 打 1 追着锤。',
    why: '开局从 3 条禁令里选 2 条卡死对面打野路线或逼线上不敢买药买烟酒，一旦破规或袭警就会被挂上通缉标记（可无限叠加，真死才消案）。1 技能重置普攻必暴带最高 8% 目标最大生命真伤，敲中通缉犯进入 5 秒双持连打；2 技能先暴露视野随后每秒加 15% 移速（最高 135%）把人撞开，通缉犯进入 8.4 米即可二段飞扑眩晕 1.1~1.6 秒；大招叫出继承 60%~80% 血量的狗熊警官同步放技能，追打通缉犯时伤害高达 110%~140%，前期单挑抓单极具压制力，但缺大范围群体爆发，后期 5 人抱团需盯准被通缉目标切入。',
  },

  sfx: {
    lib: {
      atk_panda_swing: At(
        '普攻',
        '警棍破空呼呼抽出去',
        (n) => {
          const sat = n.drive(1.4);
          const wf = n.filt('bandpass', 620, 1.5, sat);
          n.ramp(wf.frequency, [
            [0, 520],
            [0.05, 920],
            [0.14, 310],
          ]);
          n.noise({ k: 'pink', a: 0.006, d: 0.13, g: 0.62, to: wf });
          n.osc({ w: 'triangle', f: 165, f1: 88, ft: 0.1, a: 0.004, d: 0.09, g: 0.36, to: sat });
        },
        { loud: -14, len: 0.18, gap: 0.05, prio: 1, jitter: 0.06, rev: 0.08 },
      ),
      atk_panda_hit: At(
        '普攻',
        '橡胶警棍闷实砸中肉体',
        (n) => {
          const sat = n.drive(1.9);
          n.osc({ w: 'triangle', f: 190, f1: 62, ft: 0.085, a: 0.001, d: 0.11, g: 0.72, to: sat });
          n.noise({ k: 'white', flt: 'bandpass', fc: 1350, fc1: 420, fct: 0.07, q: 1.9, a: 0.001, d: 0.08, g: 0.66, to: sat });
        },
        { loud: -12, len: 0.16, gap: 0.04, prio: 2, jitter: 0.06, rev: 0.1 },
      ),
      cast_panda_s1: At(
        '技能施放',
        '抽出警棍咔哒上膛带出电弧嗡响',
        (n) => {
          const sat = n.drive(1.8);
          n.osc({ w: 'square', f: 460, f1: 220, ft: 0.045, a: 0.001, d: 0.06, g: 0.52, to: n.filt('lowpass', 2100, 1.3, sat) });
          n.osc({ w: 'triangle', f: 780, f1: 360, ft: 0.05, t: 0.035, a: 0.001, d: 0.075, g: 0.55, to: sat });
          n.fm({ f: 520, f1: 1120, ft: 0.14, ratio: 1.5, idx: 1.6, idx1: 0.25, t: 0.02, a: 0.005, d: 0.16, g: 0.36, to: sat });
        },
        { loud: -10, len: 0.22, gap: 0.05, prio: 3, jitter: 0.04, rev: 0.1 },
      ),
      fx_panda_s1_hit: At(
        '技能命中',
        '警棍重击带电砸响',
        (n) => {
          const sat = n.drive(2.1);
          n.osc({ w: 'sawtooth', f: 220, f1: 58, ft: 0.12, a: 0.001, d: 0.15, g: 0.76, to: n.filt('lowpass', 1600, 1.4, sat) });
          n.fm({ f: 520, f1: 980, ft: 0.06, ratio: 1.7, idx: 2.2, idx1: 0.3, a: 0.001, d: 0.11, g: 0.42, to: sat });
          n.noise({ k: 'white', flt: 'bandpass', fc: 1900, q: 2.2, a: 0.001, d: 0.09, g: 0.58, to: sat });
        },
        { loud: -10, len: 0.2, gap: 0.05, prio: 3, jitter: 0.05, rev: 0.12 },
      ),
      fx_panda_dual_hit: At(
        '技能命中',
        '双持警棍快打第二下',
        (n) => {
          const sat = n.drive(1.7);
          n.osc({ w: 'triangle', f: 255, f1: 95, ft: 0.06, a: 0.001, d: 0.08, g: 0.65, to: sat });
          n.noise({ k: 'white', flt: 'bandpass', fc: 1750, q: 2.4, a: 0.001, d: 0.055, g: 0.52, to: sat });
        },
        { loud: -12, len: 0.12, gap: 0.03, prio: 2, jitter: 0.05, rev: 0.08 },
      ),
      cast_panda_s2: At(
        '技能施放',
        '高音警哨尖锐吹响准备出警',
        (n) => {
          const sat = n.drive(1.6);
          const f = n.filt('bandpass', 2650, 4.5, sat);
          n.osc({ w: 'sine', f: 2580, f1: 2820, ft: 0.12, a: 0.005, d: 0.22, g: 0.58, vib: 110, vr: 38, vd: 0, to: f });
          n.osc({ w: 'triangle', f: 2740, f1: 2980, ft: 0.12, t: 0.015, a: 0.005, d: 0.2, g: 0.42, vib: 95, vr: 34, vd: 0, to: f });
        },
        { loud: -10, len: 0.26, gap: 0.06, prio: 3, jitter: 0.03, rev: 0.16 },
      ),
      fx_panda_s2_siren: At(
        '状态与系统',
        '光速出警持续警笛呜哇循环鸣响',
        (n) => {
          const dur = Math.max(1.36, n.dur || 2.76);
          const sat = n.drive(1.25);
          const filt = n.filt('bandpass', 980, 1.15, sat);
          const half = 0.34;
          const count = Math.max(2, Math.floor(dur / half));
          for (let k = 0; k < count; k++) {
            const t0 = k * half;
            const hi = k % 2 === 0;
            const f0 = hi ? 760 : 940;
            const f1 = hi ? 950 : 680;
            const seg = Math.min(half + 0.025, dur - t0);
            if (seg <= 0.06) break;
            const atk = k === 0 ? 0.05 : 0.028;
            const rel = k === count - 1 ? 0.09 : 0.035;
            const hold = Math.max(0.02, seg - atk - rel);
            n.osc({ w: 'triangle', f: f0, f1, ft: Math.min(0.09, seg * 0.45), t: t0, a: atk, h: hold, d: rel, g: 0.52, to: filt });
            n.osc({ w: 'sine', f: f0, f1, ft: Math.min(0.09, seg * 0.45), t: t0, a: atk, h: hold, d: rel, g: 0.28, to: sat });
          }
        },
        { loud: -15, len: 2.76, gap: 0.04, poly: 4, prio: 3, jitter: 0, rev: 0.14 },
      ),
      fx_panda_s2_engine: At(
        '状态与系统',
        '警用摩托加速轰鸣随车速越跑越响',
        (n, v = 0) => {
          const dur = Math.max(0.8, n.dur || 1.55);
          const spd = Math.max(0, Math.min(1, v));
          const sat = n.drive(1.55 + spd * 0.45);
          const lp = n.filt('lowpass', 360 + spd * 240, 1.35, sat);
          const pulseEnv = n.gain(0.82, lp);
          const crankHz = 24 + spd * 15;
          n.lfo(pulseEnv.gain, crankHz, 0.22 + spd * 0.08, 0, dur + 0.05, crankHz + 2);
          const atk = 0.14;
          const rel = 0.22;
          const hold = Math.max(0.1, dur - atk - rel);
          n.osc({ w: 'triangle', f: 78, a: atk, h: hold, d: rel, g: 0.58, to: sat });
          n.osc({ w: 'softsaw', f: 78, a: atk, h: hold, d: rel, g: 0.48, to: pulseEnv });
          n.osc({ w: 'softsaw', f: 156.4, a: atk, h: hold, d: rel, g: 0.34 + spd * 0.12, to: pulseEnv });
          n.osc({ w: 'triangle', f: 234.6, a: atk, h: hold, d: rel, g: 0.18 + spd * 0.14, to: pulseEnv });
        },
        { loud: -10, len: 1.55, gap: 0.04, poly: 4, prio: 2, jitter: 0, rev: 0.06 },
      ),
      fx_panda_s2_bump: At(
        '技能命中',
        '出警撞人砰的一声顶飞',
        (n) => {
          const sat = n.drive(1.8);
          n.osc({ w: 'triangle', f: 145, f1: 48, ft: 0.1, a: 0.002, d: 0.12, g: 0.72, to: sat });
          n.noise({ k: 'pink', flt: 'lowpass', fc: 980, a: 0.001, d: 0.09, g: 0.52, to: sat });
        },
        { loud: -12, len: 0.15, gap: 0.04, prio: 2, jitter: 0.06, rev: 0.1 },
      ),
      fx_panda_s2_leap: At(
        '技能命中',
        '光速扑倒狠狠按在地上',
        (n) => {
          const sat = n.drive(2.2);
          n.osc({ w: 'triangle', f: 165, f1: 42, ft: 0.14, a: 0.001, d: 0.18, g: 0.82, to: sat });
          n.osc({ w: 'square', f: 420, f1: 180, ft: 0.08, t: 0.02, a: 0.001, d: 0.1, g: 0.36, to: n.filt('lowpass', 1400, 1.3, sat) });
          n.noise({ k: 'white', flt: 'bandpass', fc: 1200, q: 1.5, a: 0.001, d: 0.14, g: 0.62, to: sat });
        },
        { loud: -9, len: 0.24, gap: 0.06, prio: 3, jitter: 0.05, rev: 0.14 },
      ),
      cast_panda_ult: At(
        '技能施放',
        '大招对讲机呼叫增援加出警号角与重摩托轰鸣飞驰',
        (n) => {
          const sat = n.drive(1.9);
          // 1. 无线电对讲机双音按麦呼叫（“嘀-嘟！”清脆专属辨识开头）
          const radioFilt = n.filt('bandpass', 1580, 2.2, sat);
          n.osc({ w: 'sine', f: 1320, t: 0, a: 0.002, h: 0.036, d: 0.016, g: 0.42, to: radioFilt });
          n.osc({ w: 'sine', f: 1760, t: 0.056, a: 0.002, h: 0.046, d: 0.022, g: 0.48, to: radioFilt });
          n.osc({ w: 'triangle', f: 2640, t: 0.056, a: 0.002, d: 0.045, g: 0.16, to: radioFilt });
          // 2. 巡警增援铜管重号和弦（G3 + D4 + G4 齐鸣）
          const hornLp = n.filt('lowpass', 520, 1.4, sat);
          n.ramp(hornLp.frequency, [
            [0.09, 520],
            [0.18, 1950],
            [0.44, 1100],
            [0.6, 580],
          ]);
          n.osc({ w: 'softsaw', f: 196, f1: 204, ft: 0.14, t: 0.09, a: 0.018, h: 0.24, d: 0.22, g: 0.56, to: hornLp });
          n.osc({ w: 'softsaw', f: 293.7, f1: 304, ft: 0.14, t: 0.1, a: 0.018, h: 0.23, d: 0.22, g: 0.46, to: hornLp });
          n.osc({ w: 'triangle', f: 392, f1: 404, ft: 0.14, t: 0.11, a: 0.016, h: 0.22, d: 0.22, g: 0.34, to: hornLp });
          // 3. 脚下震地重低音 + 狗熊重摩托从远方轰鸣冲进场
          n.osc({ w: 'sine', f: 112, f1: 44, ft: 0.18, t: 0.08, a: 0.002, d: 0.26, g: 0.85, to: sat });
          const motoLp = n.filt('lowpass', 520, 1.3, sat);
          const motoEnv = n.gain(0.75, motoLp);
          n.lfo(motoEnv.gain, 26, 0.28, 0.14, 0.46, 40);
          n.osc({ w: 'softsaw', f: 74, f1: 146, ft: 0.44, t: 0.14, a: 0.08, h: 0.24, d: 0.14, g: 0.55, to: motoEnv });
          n.osc({ w: 'triangle', f: 148, f1: 292, ft: 0.44, t: 0.14, a: 0.08, h: 0.24, d: 0.14, g: 0.34, to: motoEnv });
        },
        { loud: -7, len: 0.62, gap: 0.08, prio: 3, jitter: 0.02, rev: 0.2 },
      ),
      fx_panda_ult_land: At(
        '技能命中',
        '狗熊摩托砸地沉闷巨响带胎刹',
        (n) => {
          const sat = n.drive(2.4);
          n.osc({ w: 'sine', f: 118, f1: 36, ft: 0.16, a: 0.001, d: 0.24, g: 0.88, to: sat });
          n.osc({ w: 'sawtooth', f: 180, f1: 54, ft: 0.14, t: 0.01, a: 0.002, d: 0.18, g: 0.48, to: n.filt('lowpass', 920, 1.5, sat) });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 780, fc1: 240, fct: 0.16, q: 1.4, a: 0.001, d: 0.22, g: 0.68, to: sat });
        },
        { loud: -8, len: 0.28, gap: 0.08, prio: 3, jitter: 0.04, rev: 0.18 },
      ),
      fx_panda_wanted: At(
        '状态',
        '违规抓现行叮咚挂上通缉铃声',
        (n) => {
          const sat = n.drive(1.5);
          n.osc({ w: 'square', f: 880, f1: 880, ft: 0.08, a: 0.002, d: 0.09, g: 0.42, to: n.filt('lowpass', 2400, 1.2, sat) });
          n.osc({ w: 'square', f: 1175, f1: 1175, ft: 0.14, t: 0.09, a: 0.002, d: 0.16, g: 0.46, to: n.filt('lowpass', 2600, 1.2, sat) });
        },
        { loud: -11, len: 0.28, gap: 0.08, prio: 3, jitter: 0.02, rev: 0.14 },
      ),
    },
    atkSwing: 'atk_panda_swing',
    atkHit: 'atk_panda_hit',
    cast: { s1: 'cast_panda_s1', s2: 'cast_panda_s2', ult: 'cast_panda_ult' },
    fxMap: {
      panda_s1_cast: false,
      panda_s1_hit: 'fx_panda_s1_hit',
      panda_dual_hit: 'fx_panda_dual_hit',
      panda_s2_whistle: false,
      panda_s2_bump: 'fx_panda_s2_bump',
      panda_s2_leap: 'fx_panda_s2_leap',
      panda_ult_summon: false,
      panda_ult_land: 'fx_panda_ult_land',
      panda_wanted_mark: 'fx_panda_wanted',
    },
  },

  fx: {
    panda_wanted_mark(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      Lr(n, s, i, 0.35, 1.9, 0.35, PdRedHot, 2.2, 0.92);
      n.glow.spawn(qe.hoop, sn.hoop, 0.38).at(s, 1.85, i).scale(0.3, 1.45).color(PdRedHot, 2.4, 0.94).fade(0.02, 0.24);
      const p = n.particles.use(Mt.spark).tint(PdRedHot, PdGoldHot);
      for (let k = 0; k < n.n(8); k++) {
        const a = (k / 8) * oe;
        p.spawn(s, 1.65, i, Math.cos(a) * 3.2, n.rnd.range(0.6, 2.1), Math.sin(a) * 3.2, 0.36, 0.16, 0.04);
      }
      n.light(s, i, 1.4, PdRedHot, 4.0, 5.2, 0.28);
    },
    panda_s1_cast(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      Lr(n, s, i, 0.25, 2.0, 0.24, PdGoldHot, 2.4, 0.92);
      n.particles.use(Mt.hitFlash).tint(PdGoldHot, PdBlueHot).spawn(s, 1.45, i, 0, 0, 0, 0.18, 1.1, 1.8);
      const p = n.particles.use(Mt.spark).tint(PdGoldHot, PdBlueHot);
      for (let k = 0; k < n.n(10); k++) {
        const a = (k / 10) * oe + n.rnd.signed() * 0.2;
        p.spawn(s + Math.cos(a) * 0.28, 1.2, i + Math.sin(a) * 0.28, Math.cos(a) * 4.5, n.rnd.range(1.1, 2.8), Math.sin(a) * 4.5, 0.32, 0.14, 0.04);
      }
      n.light(s, i, 1.45, PdGoldHot, 4.6, 5.8, 0.24);
    },
    panda_s1_hit(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      Lr(n, s, i, 0.25, 1.75, 0.26, PdGoldHot, 2.4, 0.95);
      n.particles.use(Mt.hitFlash).tint(PdGoldHot, PdBlueHot).spawn(s, 0.95, i, 0, 0, 0, 0.22, 1.4, 2.3);
      const p = n.particles.use(Mt.spark).tint(PdGoldHot, PdWhite);
      for (let k = 0; k < n.n(10); k++) {
        const a = (k / 10) * oe + n.rnd.signed() * 0.25;
        p.spawn(s, 0.95, i, Math.cos(a) * 4.8, n.rnd.range(0.6, 2.4), Math.sin(a) * 4.8, 0.3, 0.15, 0.03);
      }
      n.light(s, i, 1.2, PdGoldHot, 4.2, 5.2, 0.18);
    },
    panda_dual_hit(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      n.particles.use(Mt.hitFlash).tint(PdBlueHot, PdGoldHot).spawn(s, 0.92, i, 0, 0, 0, 0.14, 0.9, 1.5);
      const p = n.particles.use(Mt.spark).tint(PdBlueHot, PdGoldHot);
      for (let k = 0; k < n.n(6); k++) {
        const a = (k / 6) * oe + n.rnd.signed() * 0.3;
        p.spawn(s, 0.9, i, Math.cos(a) * 3.8, n.rnd.range(0.4, 1.9), Math.sin(a) * 3.8, 0.24, 0.12, 0.03);
      }
    },
    panda_s2_whistle(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      Lr(n, s, i, 0.45, 3.4, 0.4, PdBlueHot, 2.5, 0.94);
      Lr(n, s, i, 0.3, 2.7, 0.34, PdRedHot, 2.3, 0.92);
      n.decals.add(Xt.rings, s, i, 2.8, 0.45).params(3, 0.35).color(PdBlueHot, 2.0, 0.85).under(PdRedDeep, 0.65);
      n.glow.spawn(qe.hoop, sn.hoop, 0.36).at(s, 1.75, i).scale(0.35, 2.15).color(PdBlueHot, 2.5, 0.95).fade(0.02, 0.24);
      n.glow.spawn(qe.hoop, sn.hoop, 0.3).at(s, 1.45, i).scale(0.28, 1.65).color(PdRedHot, 2.3, 0.92).fade(0.02, 0.2);
      const p = n.particles.use(Mt.spark).tint(PdRedHot, PdBlueHot);
      for (let k = 0; k < n.n(10); k++) {
        const a = (k / 10) * oe;
        p.spawn(s, 1.65, i, Math.cos(a) * 4.2, n.rnd.range(0.8, 2.2), Math.sin(a) * 4.2, 0.32, 0.14, 0.04);
      }
      n.light(s, i, 1.7, PdBlueHot, 5.2, 6.8, 0.34);
    },
    panda_s2_bump(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      Lr(n, s, i, 0.25, 1.35, 0.24, PdRedHot, 2.0, 0.9);
      const p = n.particles.use(Mt.debris).tint(PdBlueHot, PdRedHot);
      for (let k = 0; k < n.n(6); k++) {
        const a = (k / 6) * oe + n.rnd.signed() * 0.3;
        p.spawn(s, 0.65, i, Math.cos(a) * 3.8, n.rnd.range(1.0, 2.4), Math.sin(a) * 3.8, 0.28, 0.14, 0.04);
      }
    },
    panda_s2_leap(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      Lr(n, s, i, 0.35, 2.35, 0.34, PdRedHot, 2.4, 0.94);
      n.decals.add(Xt.scorch, s, i, 1.7, 1.8).params(1, 0.25).color(PdBlueHot, 1.8, 0.85).under(PdBlueDeep, 0.7);
      n.particles.use(Mt.hitFlash).tint(PdRedHot, PdBlueHot).spawn(s, 0.9, i, 0, 0, 0, 0.24, 1.5, 2.4);
      const p = n.particles.use(Mt.spark).tint(PdRedHot, PdBlueHot);
      for (let k = 0; k < n.n(10); k++) {
        const a = (k / 10) * oe;
        p.spawn(s, 0.6, i, Math.cos(a) * 4.8, n.rnd.range(1.2, 2.8), Math.sin(a) * 4.8, 0.34, 0.15, 0.04);
      }
    },
    panda_ult_summon(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      Lr(n, s, i, 0.45, 2.9, 0.42, PdGoldHot, 2.3, 0.94);
      n.glow.spawn(qe.hoop, sn.hoop, 0.38).at(s, 0.9, i).scale(0.45, 2.2).color(PdBlueHot, 2.2, 0.92).fade(0.02, 0.28);
      const p = n.particles.use(Mt.puff).tint(PdGoldHot, PdBlue);
      for (let k = 0; k < n.n(10); k++) {
        const a = (k / 10) * oe + n.rnd.signed() * 0.25;
        p.spawn(s + Math.cos(a) * 0.4, 0.22, i + Math.sin(a) * 0.4, Math.cos(a) * 2.8, n.rnd.range(0.5, 1.5), Math.sin(a) * 2.8, 0.4, 0.26, 0.42);
      }
      n.light(s, i, 1.3, PdGoldHot, 5.2, 6.8, 0.36);
    },
    panda_ult_land(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      Lr(n, s, i, 0.55, 3.6, 0.44, PdGoldHot, 2.6, 0.96);
      Lr(n, s, i, 0.38, 2.8, 0.36, PdBlueHot, 2.3, 0.92);
      n.decals.add(Xt.scorch, s, i, 2.3, 2.4).params(1, 0.28).color(PdGoldHot, 1.6, 0.78).under(PdDark, 0.85);
      n.decals.add(Xt.cracks, s, i, 2.7, 2.2).params(1, 0.25).color(PdBlueHot, 1.8, 0.82).under(PdDark, 0.8);
      n.particles.use(Mt.hitFlash).tint(PdGoldHot, PdBlueHot).spawn(s, 0.65, i, 0, 0, 0, 0.28, 1.8, 3.1);
      const puff = n.particles.use(Mt.puff).tint(PdWhite, PdGoldHot);
      const spark = n.particles.use(Mt.spark).tint(PdGoldHot, PdRedHot);
      const deb = n.particles.use(Mt.debris).tint(PdDark, PdGold);
      for (let k = 0; k < n.n(14); k++) {
        const a = (k / 14) * oe + n.rnd.signed() * 0.22;
        puff.spawn(s + Math.cos(a) * 0.45, 0.2, i + Math.sin(a) * 0.45, Math.cos(a) * 4.4, n.rnd.range(0.35, 1.4), Math.sin(a) * 4.4, 0.48, 0.32, 0.54);
        spark.spawn(s, 0.45, i, Math.cos(a) * 6.0, n.rnd.range(1.2, 3.2), Math.sin(a) * 6.0, 0.36, 0.16, 0.04);
      }
      for (let k = 0; k < n.n(8); k++) {
        const a = (k / 8) * oe + n.rnd.signed() * 0.35;
        deb.spawn(s, 0.3, i, Math.cos(a) * 4.6, n.rnd.range(2.2, 4.4), Math.sin(a) * 4.6, 0.42, 0.16, 0.05);
      }
      n.light(s, i, 1.8, PdGoldHot, 6.2, 7.6, 0.38);
    },
  },

  skillSpecs: () => ({
    s1: bi('panda', 's1', {
      roles: ['burst', 'buff'],
      damage: Gi('physical', { base: 'bonusAdDmg' }),
      selfBuffs: ['panda_s1_ready'],
    }),
    s2: bi('panda', 's2', {
      roles: ['dash', 'chase', 'engage', 'escape'],
      damage: Gi('physical', { base: 'leapDmg', ad: 'leapAdRatio' }),
      duration: ze('panda', 's2', 'dur'),
      selfBuffs: ['panda_s2'],
    }),
    ult: bi('panda', 'ult', {
      roles: ['engage', 'burst'],
      duration: ze('panda', 'ult', 'dur'),
    }),
  }),
  levelOrder: ['ult', 's1', 's2'],

  buffs: {
    panda_badge: {
      name: '严查中',
      kind: 'buff',
      icon: 'passive',
      tip: () => '只要对面有人干了严查名单上不许做的事，头上就会立刻被挂通缉，一直跟到下次真死。',
    },
    panda_wanted: {
      name: '通缉中',
      kind: 'debuff',
      icon: 'passive',
      tip: (b) => {
        const st = b?.stacks || 1;
        const why = b?._reason ? `最近一次：${b._reason}。` : '';
        return st > 1
          ? `已经背了 ${st} 层通缉！${why}熊猫警官和狗熊警官的连打和扑抓全盯着你，直到下次真死才消案。`
          : `${why || '犯规或者袭警被记账了。'}熊猫警官和狗熊警官的连打和扑抓全盯着你，直到下次真死才消案。`;
      },
    },
    panda_s1_ready: {
      name: '重棍蓄力',
      kind: 'buff',
      icon: 's1',
      tip: () => '4.5 秒内下一棍必定打出暴击并附带额外物理伤害与目标最大生命真伤，砸在通缉犯头上还能进 5 秒双持连打。',
    },
    panda_dual: {
      name: '双持连打',
      kind: 'buff',
      icon: 's1_dual',
      tip: () => '左右两手各持 1 根警棍，5 秒内每次普攻连续抽打 2 下（第 2 下造成 72% 物理攻击伤害）。',
    },
    panda_s2: {
      name: '光速出警',
      kind: 'buff',
      icon: 's2',
      tip: (b) => {
        const pct = Math.round((b.value || 0) * 100);
        return `出警狂奔中，移速已提升 ${pct}%（每秒 +15%，上限 135%），撞到敌人会击退并造成物理伤害，遇上通缉犯可直接二段飞扑眩晕。`;
      },
      stat(d, pe) {
        pe.movePct += d.value || 0;
      },
    },
    panda_s2_recast: {
      name: '扑抓通缉犯',
      kind: 'buff',
      icon: 's2_recast',
      tip: () => '通缉犯就在扑抓圈里，马上按二技能可以直接飞扑过去把人按倒眩晕。',
    },
    panda_ult_active: {
      name: '狗熊警官出战',
      kind: 'buff',
      icon: 'ult',
      tip: () => '狗熊警官正在场上帮忙打架，等它退场以后大招才会开始算冷却。',
    },
  },

  buffVfx: {
    panda_wanted: {
      create(n, t) {
        const ring = Ks(n, t, Xt.lock, 0.22);
        n.decals.at(ring).y(0.06).params(1, 0).color(PdRedHot, 1.4, 0.85).under(PdRedDeep, 0.65);
        for (let k = 0; k < 2; k++) {
          const g = n.glow.hold(qe.hoop, sn.hoop);
          g.color(k === 0 ? PdRedHot : PdGoldHot, 2.2, 0.94);
          t.meshes.push(g);
        }
      },
      update(n, t, e, bf, dt) {
        const stk = Math.max(1, bf?.stacks || 1);
        const haloScale = 1 + Math.min(3, stk - 1) * 0.08;
        const dSlot = t.slots[0];
        if (dSlot) {
          n.decals
            .at(dSlot)
            .at(e.x, e.z)
            .radius(Math.max(1.15, e.radius * 1.55) * haloScale)
            .rot(t.age * (2.8 + Math.min(2, stk - 1) * 0.6), 1)
            .color(PdRedHot, 1.4 + 0.35 * Math.sin(t.age * 8), 0.86);
        }
        const visH = Math.min(2.6, Math.max(1.4, e.height || 2.0));
        const r = t.meshes[0];
        const g = t.meshes[1];
        if (r) {
          r.at(e.x, e.y + visH + 0.38, e.z)
            .scale((0.42 + 0.06 * Math.sin(t.age * 10)) * haloScale)
            .color(PdRedHot, 2.2, 0.95);
        }
        if (g) {
          g.at(e.x, e.y + visH + 0.38, e.z)
            .scale((0.24 + 0.04 * Math.cos(t.age * 10)) * haloScale)
            .color(PdGoldHot, 2.0, 0.92);
        }
        for (let c = oi(n, t, dt, 4); c > 0; c--) {
          n.particles
            .use(Mt.mote)
            .tint(PdRedHot, PdGoldHot)
            .spawn(e.x + n.rnd.signed() * 0.45, e.y + visH + 0.15, e.z + n.rnd.signed() * 0.45, 0, 0.9, 0, 0.35, 0.13, 0.03);
        }
      },
    },
    panda_s1_ready: {
      create() {},
      update(n, t, e, _bf, dt) {
        const f = e.facing ?? 0;
        const tipX = e.x + Math.cos(f - 0.35) * 0.72;
        const tipY = e.y + 1.82 + 0.04 * Math.sin(t.age * 10);
        const tipZ = e.z + Math.sin(f - 0.35) * 0.72;
        for (let c = oi(n, t, dt, 10); c > 0; c--) {
          n.particles
            .use(Mt.spark)
            .tint(PdGoldHot, PdBlueHot)
            .spawn(
              tipX + n.rnd.signed() * 0.18,
              tipY + n.rnd.signed() * 0.22,
              tipZ + n.rnd.signed() * 0.18,
              n.rnd.signed() * 1.6,
              n.rnd.range(0.6, 1.9),
              n.rnd.signed() * 1.6,
              0.24,
              0.12,
              0.03,
            );
        }
        if ((t._s1LightCd = (t._s1LightCd ?? 0) - dt) <= 0) {
          t._s1LightCd = 0.09;
          n.light(tipX, tipZ, 1.6, PdGoldHot, 2.8, 3.8, 0.11);
        }
      },
    },
    panda_dual: {
      create() {},
      update(n, t, e, _bf, dt) {
        for (let c = oi(n, t, dt, 6); c > 0; c--) {
          n.particles
            .use(Mt.spark)
            .tint(PdGoldHot, PdBlueHot)
            .spawn(e.x + n.rnd.signed() * 0.5, e.y + 1.15, e.z + n.rnd.signed() * 0.5, n.rnd.signed() * 1.1, 0.8, n.rnd.signed() * 1.1, 0.24, 0.11, 0.03);
        }
      },
    },
    panda_s2: {
      create(n, t) {
        const d0 = Ks(n, t, Xt.zone, 0.18);
        n.decals.at(d0).y(0.055).params(12, 0).color(PdBlueHot, 1.5, 0.28);
        const cRed = Ks(n, t, Xt.cone, 0.18);
        n.decals.at(cRed).y(0.062).params(0.55, 0.25).color(PdRedHot, 2.0, 0.56).under(PdRedDeep, 0.4);
        const cBlue = Ks(n, t, Xt.cone, 0.18);
        n.decals.at(cBlue).y(0.064).params(0.55, 0.25).color(PdBlueHot, 2.0, 0.56).under(PdBlueDeep, 0.4);
        const l = n.glow.hold(qe.sphere, sn.core);
        l.color(PdRedHot, 2.6, 0.96);
        const r = n.glow.hold(qe.sphere, sn.core);
        r.color(PdBlueHot, 2.6, 0.96);
        const ring = n.glow.hold(qe.hoop, sn.hoop);
        ring.color(PdBlueHot, 2.1, 0.86);
        t.meshes.push(l, r, ring);
      },
      update(n, t, e, bf, dt) {
        const flash = Math.sin(t.age * 20) >= 0;
        const stk = Math.min(1, (bf?.value || 0) / 0.85);
        const sweep = t.age * 7.8;
        const f = e.facing ?? 0;
        const coneR = Math.max(2.6, (e.radius || 0.78) * (3.1 + 1.15 * stk));
        if (t.slots[0]) {
          n.decals
            .at(t.slots[0])
            .at(e.x, e.z)
            .radius(Math.max(1.4, (e.radius || 0.78) * (1.75 + 0.35 * stk)))
            .color(flash ? PdBlueHot : PdRedHot, 1.65 + 0.35 * stk, 0.32);
        }
        if (t.slots[1]) {
          n.decals
            .at(t.slots[1])
            .at(e.x, e.z)
            .radius(coneR)
            .rot(sweep)
            .color(PdRedHot, flash ? 2.2 : 1.15, flash ? 0.62 : 0.34);
        }
        if (t.slots[2]) {
          n.decals
            .at(t.slots[2])
            .at(e.x, e.z)
            .radius(coneR)
            .rot(sweep + Math.PI)
            .color(PdBlueHot, !flash ? 2.2 : 1.15, !flash ? 0.62 : 0.34);
        }
        // 后警灯柱红蓝强爆闪 + 车头破风气环
        const cosF = Math.cos(f);
        const sinF = Math.sin(f);
        const sirenX = e.x - cosF * 0.72;
        const sirenZ = e.z - sinF * 0.72;
        const sirenY = e.y + 1.98;
        const sideX = -sinF * 0.21;
        const sideZ = cosF * 0.21;
        const m0 = t.meshes[0];
        const m1 = t.meshes[1];
        const m2 = t.meshes[2];
        if (m0) m0.at(sirenX + sideX, sirenY, sirenZ + sideZ).scale(flash ? 0.34 : 0.14).color(PdRedHot, flash ? 3.2 : 0.9, 0.96);
        if (m1) m1.at(sirenX - sideX, sirenY, sirenZ - sideZ).scale(!flash ? 0.34 : 0.14).color(PdBlueHot, !flash ? 3.2 : 0.9, 0.96);
        if (m2) {
          m2.at(e.x + cosF * 0.55, e.y + 0.85, e.z + sinF * 0.55)
            .rot(Math.PI * 0.5 - 0.22, -f, 0)
            .scale(0.65 + 0.28 * stk + 0.06 * Math.sin(t.age * 22))
            .color(flash ? PdBlueHot : PdRedHot, 1.9 + 0.6 * stk, 0.72);
        }
        n.light(e.x, e.z, 1.5, flash ? PdRedHot : PdBlueHot, 3.6 + 1.4 * stk, 5.4, 0.08);
        // 车尾双排气管氮气喷焰与高速拉丝火星
        const exBaseX = e.x - cosF * 0.94;
        const exBaseZ = e.z - sinF * 0.94;
        const jetSpd = 4.6 + 3.2 * stk;
        for (let c = oi(n, t, dt, 18 + Math.round(stk * 12)); c > 0; c--) {
          const pipeSide = c % 2 === 0 ? 0.26 : -0.26;
          const px = exBaseX - sinF * pipeSide;
          const pz = exBaseZ + cosF * pipeSide;
          n.particles
            .use(Mt.flame)
            .tint(PdBlueHot, PdGoldHot)
            .spawn(
              px,
              e.y + 0.36 + n.rnd.range(-0.04, 0.06),
              pz,
              -cosF * jetSpd + n.rnd.signed() * 0.55,
              n.rnd.range(0.12, 0.55),
              -sinF * jetSpd + n.rnd.signed() * 0.55,
              0.24,
              0.16 + 0.08 * stk,
              0.04,
            );
        }
        for (let c = oi(n, t, dt, 10 + Math.round(stk * 8)); c > 0; c--) {
          n.particles
            .use(Mt.streak)
            .tint(flash ? PdRedHot : PdBlueHot, PdWhite)
            .spawn(
              e.x - cosF * 0.45 + n.rnd.signed() * 0.48,
              e.y + n.rnd.range(0.28, 1.15),
              e.z - sinF * 0.45 + n.rnd.signed() * 0.48,
              -cosF * (jetSpd + 1.8),
              n.rnd.range(0.1, 0.4),
              -sinF * (jetSpd + 1.8),
              0.22,
              0.16,
              0.04,
            );
        }
        for (let c = oi(n, t, dt, 8); c > 0; c--) {
          n.particles
            .use(Mt.puff)
            .tint(PdWhite, PdBlueHot)
            .spawn(
              exBaseX + n.rnd.signed() * 0.25,
              e.y + 0.18,
              exBaseZ + n.rnd.signed() * 0.25,
              -cosF * 2.2 + n.rnd.signed() * 0.5,
              n.rnd.range(0.2, 0.65),
              -sinF * 2.2 + n.rnd.signed() * 0.5,
              0.32,
              0.16,
              0.24,
            );
        }
      },
    },
  },

  icons: {
    passive: () =>
      dn(
        Rs('panda'),
        je('g', '#ff4d5a', 0.94) +
          je('gb', '#56b4ff', 0.55) +
          fn('cov', 12, 8, 48, 56, [
            [0, '#36589c'],
            [0.55, '#1d3263'],
            [1, '#0e1936'],
          ]) +
          fn('pap', 15, 11, 46, 51, [
            [0, '#ffffff'],
            [0.65, '#eef3fc'],
            [1, '#cfd9ed'],
          ]) +
          fn('clip', 23, 6, 41, 16, [
            [0, '#ffffff'],
            [0.45, '#b6c7e0'],
            [1, '#586b8a'],
          ]) +
          fn('pen', 38, 28, 56, 52, [
            [0, '#ffe678'],
            [0.35, '#4ea3ff'],
            [1, '#1b47ad'],
          ]) +
          fn('ink', 24, 30, 44, 50, [
            [0, '#ff7882'],
            [0.5, '#eb263a'],
            [1, '#990c1c'],
          ]),
        We('gb', 26, 26, 24) +
          We('g', 36, 38, 22) +
          `<g transform="translate(31 33) rotate(-6)">` +
          `<rect x="-17" y="-22" width="34" height="44" rx="4.2" fill="url(#@cov)" stroke="${xe}" stroke-width="1.8"/>` +
          `<rect x="-14.5" y="-19.5" width="29" height="39" rx="2.6" fill="none" stroke="#6aa6ff" stroke-width="0.9" opacity="0.45"/>` +
          `<circle cx="-13" cy="-18" r="1.2" fill="#f2b632"/><circle cx="13" cy="-18" r="1.2" fill="#f2b632"/><circle cx="-13" cy="18" r="1.2" fill="#f2b632"/><circle cx="13" cy="18" r="1.2" fill="#f2b632"/>` +
          `<path d="M-11 -18H12V19H-13Z" fill="#9fb0cf" stroke="${xe}" stroke-width="1.1" stroke-linejoin="round"/>` +
          `<path d="M-12.5 -19.5H12.5V14.5Q12.5 17.5 8 18H-12.5Z" fill="url(#@pap)" stroke="${xe}" stroke-width="1.4" stroke-linejoin="round"/>` +
          `<path d="M12.5 12.5L7 18L8 12.5Z" fill="#c3d0e8" stroke="${xe}" stroke-width="0.9" stroke-linejoin="round"/>` +
          `<path d="M-8 -11H8M-8 -4H7.5M-8 3H3.5M-8 10H1.5" stroke="#8597ba" stroke-width="1.5" stroke-linecap="round"/>` +
          `<path d="M-10.5 -11.5L-9 -10L-6.5 -13" fill="none" stroke="#2868ff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="M-10.5 -4.5L-9 -3L-6.5 -6" fill="none" stroke="#2868ff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="M-6 -21.5Q0 -26.5 6 -21.5L8 -17H-8Z" fill="url(#@clip)" stroke="${xe}" stroke-width="1.3" stroke-linejoin="round"/>` +
          `<circle cx="0" cy="-22.2" r="1.5" fill="#10182b"/>` +
          `<rect x="-6.5" y="-17.5" width="13" height="3.2" rx="1.2" fill="#f2b632" stroke="${xe}" stroke-width="1"/>` +
          `</g>` +
          `<g transform="translate(33 38) rotate(8)">` +
          `<circle cx="0" cy="0" r="10.5" fill="#ff3848" fill-opacity="0.16" stroke="url(#@ink)" stroke-width="2.1"/>` +
          `<circle cx="0" cy="0" r="7.5" fill="none" stroke="url(#@ink)" stroke-width="1" stroke-dasharray="2.5 2"/>` +
          `<path d="M-5.2 -5.2L5.2 5.2M5.2 -5.2L-5.2 5.2" stroke="#18050a" stroke-width="4.4" stroke-linecap="round"/>` +
          `<path d="M-5.2 -5.2L5.2 5.2M5.2 -5.2L-5.2 5.2" stroke="url(#@ink)" stroke-width="2.6" stroke-linecap="round"/>` +
          `</g>` +
          `<g transform="translate(49 39) rotate(28)">` +
          `<rect x="-2.4" y="-14" width="4.8" height="22" rx="1.8" fill="url(#@pen)" stroke="${xe}" stroke-width="1.3"/>` +
          `<rect x="-2.4" y="-14" width="4.8" height="4.5" rx="1.4" fill="#f2b632" stroke="${xe}" stroke-width="1"/>` +
          `<path d="M1.8 -10.5H3.8V-2" fill="none" stroke="#ffe678" stroke-width="1.5" stroke-linecap="round"/>` +
          `<path d="M-2.2 8H2.2L0 14.5Z" fill="#dce7f7" stroke="${xe}" stroke-width="1.1" stroke-linejoin="round"/>` +
          `<circle cx="0" cy="14.2" r="0.9" fill="#ff4d5a"/>` +
          `</g>` +
          `<path d="${hn(18, 17, 3.6)}" fill="#fff8d6"/>`,
      ),
    s1: () =>
      dn(
        Rs('panda'),
        je('g', '#ffd95a', 0.96) +
          je('gb', '#2868ff', 0.72) +
          fn('arc1', 8, 14, 54, 42, [
            [0, '#2868ff', 0],
            [0.38, '#7cc4ff', 0.92],
            [0.78, '#ffe678', 0.98],
            [1, '#ffffff', 1],
          ]) +
          fn('shaft', -5, -24, 5, 16, [
            [0, '#a6d8ff'],
            [0.4, '#2a6ef0'],
            [0.82, '#132d6b'],
            [1, '#091433'],
          ]) +
          fn('grip', -5, 8, 5, 24, [
            [0, '#46546e'],
            [0.5, '#1d2436'],
            [1, '#0c101b'],
          ]) +
          fn('collar', -7, 4, 7, 10, [
            [0, '#fff5bd'],
            [0.5, '#f2b632'],
            [1, '#8c550a'],
          ]),
        We('gb', 26, 36, 22) +
          We('g', 38, 22, 22) +
          `<path d="M9 22Q28 5 54 22Q56 34 49 43Q48 22 14 28Z" fill="url(#@arc1)" opacity="0.9"/>` +
          `<path d="M13 20Q33 8 52 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.92"/>` +
          `<path d="M17 16L22 11L20 18ZM46 13L53 11L49 18Z" fill="#ffe678" stroke="${xe}" stroke-width="0.9" stroke-linejoin="round"/>` +
          `<g transform="translate(30 35) rotate(39)">` +
          `<rect x="-3.4" y="8.5" width="6.8" height="14" rx="2.4" fill="url(#@grip)" stroke="${xe}" stroke-width="1.5"/>` +
          `<path d="M-3 12H3M-3 15.5H3M-3 19H3" stroke="#6d7e9e" stroke-width="1.1" stroke-linecap="round"/>` +
          `<ellipse cx="0" cy="22.8" rx="4.2" ry="2.2" fill="#2c374f" stroke="${xe}" stroke-width="1.3"/>` +
          `<path d="M0 24.5Q4 28 1 31" fill="none" stroke="#7cc4ff" stroke-width="1.3" stroke-linecap="round"/>` +
          `<rect x="-5.5" y="4.5" width="11" height="4.4" rx="1.6" fill="url(#@collar)" stroke="${xe}" stroke-width="1.4"/>` +
          `<rect x="3.5" y="2.2" width="6.5" height="3.2" rx="1.2" fill="url(#@grip)" stroke="${xe}" stroke-width="1.2"/>` +
          `<path d="M-4.2 4.5L-3.5 -22Q-3.5 -26.5 0 -26.5Q3.5 -26.5 3.5 -22L4.2 4.5Z" fill="url(#@shaft)" stroke="${xe}" stroke-width="1.6" stroke-linejoin="round"/>` +
          `<rect x="-3.8" y="-17.5" width="7.6" height="3.4" rx="1" fill="#ffe678" stroke="${xe}" stroke-width="1"/>` +
          `<path d="M-1.5 -21.5V2" stroke="#d9f0ff" stroke-width="1.4" stroke-linecap="round" opacity="0.88"/>` +
          `</g>` +
          `<path d="M47 11L40 21L46 21.5L41 31L55 18.5L48.5 18Z" fill="#ffe678" stroke="${xe}" stroke-width="1.3" stroke-linejoin="round"/>` +
          `<path d="${hn(44, 21, 5.2, 0.15)}" fill="#ffffff"/>` +
          `<circle cx="52" cy="34" r="2.2" fill="#7cc4ff" stroke="${xe}" stroke-width="0.9"/>` +
          `<circle cx="23" cy="14" r="1.8" fill="#ffe678" stroke="${xe}" stroke-width="0.8"/>`,
      ),
    s1_dual: () =>
      dn(
        Rs('panda', true),
        je('g', '#ffe678', 1.0) +
          je('gb', '#7cc4ff', 0.85) +
          fn('dshaft', -4, -22, 4, 14, [
            [0, '#c2e6ff'],
            [0.42, '#2d74ff'],
            [1, '#0c1f52'],
          ]) +
          fn('dgrip', -4, 7, 4, 21, [
            [0, '#4a5873'],
            [1, '#0e1320'],
          ]) +
          fn('dgold', -5, 4, 5, 9, [
            [0, '#fff7c8'],
            [0.5, '#f2b632'],
            [1, '#8c550a'],
          ]),
        We('gb', 22, 32, 22) +
          We('g', 42, 32, 22) +
          `<circle cx="32" cy="32" r="22" fill="none" stroke="#7cc4ff" stroke-width="2.2" stroke-dasharray="9 5" opacity="0.72"/>` +
          `<path d="M10 18Q32 7 54 18M12 48Q32 57 52 48" fill="none" stroke="#ffe678" stroke-width="2.4" stroke-linecap="round" opacity="0.88"/>` +
          `<g transform="translate(27 33) rotate(-36) scale(0.9)">` +
          `<rect x="-3.2" y="8" width="6.4" height="13.5" rx="2.2" fill="url(#@dgrip)" stroke="${xe}" stroke-width="1.5"/>` +
          `<rect x="-5.2" y="4.2" width="10.4" height="4.2" rx="1.5" fill="url(#@dgold)" stroke="${xe}" stroke-width="1.3"/>` +
          `<path d="M-3.8 4.2L-3.2 -21Q-3.2 -25 0 -25Q3.2 -25 3.2 -21L3.8 4.2Z" fill="url(#@dshaft)" stroke="${xe}" stroke-width="1.5"/>` +
          `<rect x="-3.5" y="-16" width="7" height="3.2" rx="1" fill="#ffe678" stroke="${xe}" stroke-width="0.9"/>` +
          `<path d="M-1.2 -20V2" stroke="#e0f4ff" stroke-width="1.3" stroke-linecap="round" opacity="0.88"/>` +
          `</g>` +
          `<g transform="translate(37 33) rotate(36) scale(0.9)">` +
          `<rect x="-3.2" y="8" width="6.4" height="13.5" rx="2.2" fill="url(#@dgrip)" stroke="${xe}" stroke-width="1.5"/>` +
          `<rect x="-5.2" y="4.2" width="10.4" height="4.2" rx="1.5" fill="url(#@dgold)" stroke="${xe}" stroke-width="1.3"/>` +
          `<path d="M-3.8 4.2L-3.2 -21Q-3.2 -25 0 -25Q3.2 -25 3.2 -21L3.8 4.2Z" fill="url(#@dshaft)" stroke="${xe}" stroke-width="1.5"/>` +
          `<rect x="-3.5" y="-16" width="7" height="3.2" rx="1" fill="#ffe678" stroke="${xe}" stroke-width="0.9"/>` +
          `<path d="M-1.2 -20V2" stroke="#e0f4ff" stroke-width="1.3" stroke-linecap="round" opacity="0.88"/>` +
          `</g>` +
          `<path d="M32 10L26 23H32L29 34L39 19H33Z" fill="#ffe678" stroke="${xe}" stroke-width="1.2" stroke-linejoin="round"/>` +
          `<path d="${hn(32, 30, 6.2, 0.14)}" fill="#ffffff"/>`,
      ),
    s2: () =>
      dn(
        Rs('panda'),
        je('g', '#56b4ff', 0.96) +
          je('gr', '#ff3848', 0.8) +
          fn('redBeam', 31, 27, 58, 13, [
            [0, '#ff4d5a', 0.95],
            [0.6, '#ff2438', 0.45],
            [1, '#ff2438', 0],
          ]) +
          fn('bluBeam', 31, 27, 58, 39, [
            [0, '#7cc4ff', 0.95],
            [0.6, '#2868ff', 0.45],
            [1, '#2868ff', 0],
          ]) +
          fn('chrome', 16, 17, 45, 42, [
            [0, '#ffffff'],
            [0.28, '#c2dfff'],
            [0.65, '#4b79ba'],
            [1, '#182b54'],
          ]) +
          fn('sirenR', 20, 14, 30, 22, [
            [0, '#ffb8bf'],
            [0.45, '#ff3346'],
            [1, '#8c0a18'],
          ]) +
          fn('sirenB', 30, 14, 39, 22, [
            [0, '#ccebff'],
            [0.45, '#2b70ff'],
            [1, '#0c2770'],
          ]) +
          fn('spd', 8, 48, 52, 48, [
            [0, '#ffe678', 0],
            [0.5, '#ffe678', 0.95],
            [1, '#7cc4ff', 0.95],
          ]),
        We('gr', 24, 22, 18) +
          We('g', 40, 32, 22) +
          `<path d="M29 22L57 9L57 24Z" fill="url(#@redBeam)"/>` +
          `<path d="M31 28L58 26L56 44Z" fill="url(#@bluBeam)"/>` +
          `<path d="M47 16Q52 25 48 35M52 13Q58 25 53 38" fill="none" stroke="#ffe678" stroke-width="2.1" stroke-linecap="round" opacity="0.9"/>` +
          `<circle cx="14" cy="34" r="5" fill="none" stroke="#e4eefc" stroke-width="2.2"/><circle cx="14" cy="34" r="5" fill="none" stroke="${xe}" stroke-width="0.9"/>` +
          `<g transform="translate(29 30) rotate(-12)">` +
          `<path d="M-12 0C-12 -8 -5 -12 3 -10L20 -8L20 -1L6 1C4 9 -3 12 -9 8C-11 6 -12 3 -12 0Z" fill="url(#@chrome)" stroke="${xe}" stroke-width="1.6" stroke-linejoin="round"/>` +
          `<path d="M5 -10L11 -10L10 -6.5L4 -6.5Z" fill="#0d172c" stroke="${xe}" stroke-width="0.9"/>` +
          `<circle cx="7.5" cy="-7.6" r="1.4" fill="#ffe678"/>` +
          `<circle cx="-3" cy="1" r="6" fill="#1e3666" stroke="#a6ceff" stroke-width="1.3"/>` +
          `<circle cx="-3" cy="1" r="3" fill="#f2b632" stroke="${xe}" stroke-width="0.9"/>` +
          `<path d="M-7 -6Q1 -8.5 16 -6.8" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.9"/>` +
          `</g>` +
          `<g transform="translate(30 16)">` +
          `<path d="M-9 3V-1Q-9 -5 -4.5 -5H0V3Z" fill="url(#@sirenR)" stroke="${xe}" stroke-width="1.2"/>` +
          `<path d="M0 -5H4.5Q9 -5 9 -1V3H0Z" fill="url(#@sirenB)" stroke="${xe}" stroke-width="1.2"/>` +
          `<rect x="-10" y="2.5" width="20" height="3.2" rx="1.2" fill="#d8e3f5" stroke="${xe}" stroke-width="1.1"/>` +
          `</g>` +
          `<path d="M10 46H40M16 51.5H51M26 56.5H47" stroke="url(#@spd)" stroke-width="2.8" stroke-linecap="round"/>` +
          `<path d="${hn(44, 15, 3.8)}" fill="#ffffff"/>`,
      ),
    s2_recast: () =>
      dn(
        Rs('panda', true),
        je('g', '#ff3848', 1.0) +
          je('gb', '#2868ff', 0.85) +
          fn('cuff', 14, 18, 50, 48, [
            [0, '#ffffff'],
            [0.35, '#c2d3eb'],
            [0.75, '#5b7296'],
            [1, '#1d2b47'],
          ]) +
          fn('tgt', 16, 16, 48, 48, [
            [0, '#ff858f'],
            [0.5, '#ff2e43'],
            [1, '#990c1a'],
          ]),
        We('gb', 26, 26, 22) +
          We('g', 34, 34, 24) +
          `<path d="M18 11H11V18M46 11H53V18M18 53H11V46M46 53H53V46" fill="none" stroke="#ff5e6c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<circle cx="32" cy="32" r="21" fill="none" stroke="#7cc4ff" stroke-width="1.6" stroke-dasharray="6 4" opacity="0.88"/>` +
          `<path d="M32 7V15M32 49V57M7 32H15M49 32H57" stroke="#ffe678" stroke-width="3" stroke-linecap="round"/>` +
          `<g transform="translate(32 32) rotate(-32)">` +
          `<path d="M-21 0C-21 -7.5 -14 -11 -8 -8L-6 -4C-6 1 -9 7 -15 7C-19 7 -21 4 -21 0ZM-17 0C-17 2.5 -15.5 3.8 -13.5 3.8C-11 3.8 -9.5 1 -9.5 -3.5L-11 -5.2C-14 -6.5 -17 -4.2 -17 0Z" fill="url(#@cuff)" stroke="${xe}" stroke-width="1.4" fill-rule="evenodd"/>` +
          `<path d="M21 0C21 -7.5 14 -11 8 -8L6 -4C6 1 9 7 15 7C19 7 21 4 21 0ZM17 0C17 2.5 15.5 3.8 13.5 3.8C11 3.8 9.5 1 9.5 -3.5L11 -5.2C14 -6.5 17 -4.2 17 0Z" fill="url(#@cuff)" stroke="${xe}" stroke-width="1.4" fill-rule="evenodd"/>` +
          `<rect x="-6.5" y="-2.2" width="13" height="4.4" rx="2" fill="#f2b632" stroke="${xe}" stroke-width="1.2"/>` +
          `<circle cx="-13" cy="-5.2" r="1.2" fill="#0d1424"/><circle cx="13" cy="-5.2" r="1.2" fill="#0d1424"/>` +
          `</g>` +
          `<circle cx="32" cy="32" r="4.5" fill="url(#@tgt)" stroke="${xe}" stroke-width="1.4"/>` +
          `<path d="${hn(32, 32, 4.8, 0.14)}" fill="#ffffff"/>`,
      ),
    ult: () =>
      dn(
        Rs('panda', true),
        je('g', '#f2b632', 0.96) +
          je('gb', '#2868ff', 0.78) +
          fn('fur', 18, 16, 46, 46, [
            [0, '#d99e62'],
            [0.52, '#9e693a'],
            [1, '#543116'],
          ]) +
          fn('snout', 24, 30, 40, 45, [
            [0, '#ffe8c7'],
            [0.6, '#deb080'],
            [1, '#a67446'],
          ]) +
          fn('cap', 18, 8, 46, 26, [
            [0, '#6bb1ff'],
            [0.45, '#2665eb'],
            [1, '#0e2561'],
          ]) +
          fn('uni', 12, 42, 52, 58, [
            [0, '#3675f5'],
            [0.6, '#193b8a'],
            [1, '#0c1c47'],
          ]) +
          fn('badge', 27, 11, 37, 20, [
            [0, '#fff7c2'],
            [0.5, '#f2b632'],
            [1, '#9c5f08'],
          ]),
        We('gb', 22, 22, 22) +
          We('g', 34, 36, 24) +
          `<path d="M12 56C13 45 21 41 32 41C43 41 51 45 52 56Z" fill="url(#@uni)" stroke="${xe}" stroke-width="1.6" stroke-linejoin="round"/>` +
          `<path d="M16 44L22 42L21 47L15 48Z" fill="#f2b632" stroke="${xe}" stroke-width="1"/><path d="M48 44L42 42L43 47L49 48Z" fill="#f2b632" stroke="${xe}" stroke-width="1"/>` +
          `<circle cx="15" cy="40" r="3.4" fill="#ff3848" stroke="${xe}" stroke-width="1.1"/><circle cx="49" cy="40" r="3.4" fill="#56b4ff" stroke="${xe}" stroke-width="1.1"/>` +
          `<circle cx="19" cy="24" r="6.4" fill="url(#@fur)" stroke="${xe}" stroke-width="1.6"/><circle cx="19.5" cy="24.2" r="3.1" fill="#deb080"/>` +
          `<circle cx="45" cy="24" r="6.4" fill="url(#@fur)" stroke="${xe}" stroke-width="1.6"/><circle cx="44.5" cy="24.2" r="3.1" fill="#deb080"/>` +
          `<path d="M17 34C17 22 23 17 32 17C41 17 47 22 47 34C47 43 41 48 32 48C23 48 17 43 17 34Z" fill="url(#@fur)" stroke="${xe}" stroke-width="1.7"/>` +
          `<path d="M23 36C23 31 27 29 32 29C37 29 41 31 41 36C41 41.5 37 44.5 32 44.5C27 44.5 23 41.5 23 36Z" fill="url(#@snout)" stroke="${xe}" stroke-width="1.4"/>` +
          `<path d="M28.5 32.5Q32 30.5 35.5 32.5Q34.5 36.2 32 36.5Q29.5 36.2 28.5 32.5Z" fill="#1b1412"/>` +
          `<ellipse cx="31.2" cy="33.2" rx="1.4" ry="0.6" fill="#70625e"/>` +
          `<path d="M27.5 39.2Q32.5 41.6 36.8 38.2" fill="none" stroke="#24130a" stroke-width="1.7" stroke-linecap="round"/>` +
          `<path d="M34.2 39.2L35.4 36.6L36.2 38.8Z" fill="#fffdf5"/>` +
          `<path d="M22.5 26.5L28.5 29M41.5 26.5L35.5 29" stroke="#2b1709" stroke-width="2.3" stroke-linecap="round"/>` +
          `<circle cx="25.8" cy="29.6" r="2.2" fill="#ffffff" stroke="${xe}" stroke-width="0.9"/><circle cx="26.2" cy="29.6" r="1.2" fill="#161a24"/>` +
          `<circle cx="38.2" cy="29.6" r="2.2" fill="#ffffff" stroke="${xe}" stroke-width="0.9"/><circle cx="37.8" cy="29.6" r="1.2" fill="#161a24"/>` +
          `<path d="M18 19L15 11.5Q32 7 49 11.5L46 19Z" fill="url(#@cap)" stroke="${xe}" stroke-width="1.6" stroke-linejoin="round"/>` +
          `<path d="M18.5 18.5Q32 16 45.5 18.5" fill="none" stroke="#ffe678" stroke-width="2.2"/>` +
          `<path d="M17.5 20.5Q32 24.8 46.5 20.5Q43 24.2 32 24.5Q21 24.2 17.5 20.5Z" fill="#0d1322" stroke="${xe}" stroke-width="1.2"/>` +
          `<path d="M19.5 21.4Q32 24.2 44.5 21.4" fill="none" stroke="#7892b8" stroke-width="0.9" opacity="0.75"/>` +
          `<polygon points="32,10.2 33.4,13.4 36.8,13.6 34.1,15.8 35,19 32,17.1 29,19 29.9,15.8 27.2,13.6 30.6,13.4" fill="url(#@badge)" stroke="${xe}" stroke-width="1" stroke-linejoin="round"/>` +
          `<path d="${hn(48, 12, 3.8)}" fill="#fff8d6"/>`,
      ),
  },

  hud: {
    skillButton(unit, slot) {
      if (slot === 's1') {
        if (unit.buffs?.some((b) => b.id === 'panda_dual')) return { iconKey: 's1_dual', tag: '双持' };
        return { iconKey: 's1', tag: '连打' };
      }
      if (slot === 's2') {
        if (unit.buffs?.some((b) => b.id === 'panda_s2_recast')) return { iconKey: 's2_recast', tag: '扑抓' };
        if (unit.buffs?.some((b) => b.id === 'panda_s2')) return { iconKey: 's2', tag: '出警' };
        return { iconKey: 's2', tag: '出警' };
      }
      if (slot === 'ult') {
        return { iconKey: 'ult', tag: '喊狗熊' };
      }
      return null;
    },
    aimCast(unit, slot, skillDef) {
      if (slot === 's2' && unit.buffs?.some((b) => b.id === 'panda_s2_recast')) {
        return { type: 'target', range: skillDef.values.leapRange || 8.4, pandaWantedOnly: true };
      }
      return null;
    },
  },

  hooks: {
    onSpawn(sim, unit) {
      upsertPandaRule(sim.state, unit.id, unit.team);
      if (!unit.h._pandaInit) {
        unit.h._pandaInit = true;
        unit.h._pandaBearId = -1;
      }
      if (!Ba(unit, 'panda_badge')) {
        Wn(sim, unit, 'panda_badge', { duration: 1 / 0, sourceId: unit.id, key: 'panda_badge' });
      }
    },

    onTick(sim, unit, dt) {
      const now = sim.state.time;
      // 电脑操作的熊猫警官在开局 1.5 秒自动定好两条严查名单
      const rule = getPandaRuleFor(sim.state, unit.id);
      if (!unit.isPlayer && rule && !rule.locked && now >= 1.4) {
        pdAiPickSmartList(sim, unit);
      }

      if (Ba(unit, 'panda_s2')) {
        pdTickS2Run(sim, unit, unit, 1.0, dt);
        const s2Def = Se.panda.skills.s2;
        const leapR = s2Def.values.leapRange || 8.4;
        const wanted = pdFindNearestWanted(sim, unit, leapR);
        const s2Bf = Dh(unit, 'panda_s2', 'panda_s2');
        if (wanted && s2Bf && s2Bf.timeLeft > 0.1) {
          if (!Ba(unit, 'panda_s2_recast')) {
            Wn(sim, unit, 'panda_s2_recast', {
              duration: Math.max(0.25, s2Bf.timeLeft),
              sourceId: unit.id,
              key: 'panda_s2_recast',
              merge: 'replace',
            });
          } else {
            const rc = Dh(unit, 'panda_s2_recast', 'panda_s2_recast');
            if (rc) rc.timeLeft = Math.max(0.25, s2Bf.timeLeft);
          }
        } else if (Ba(unit, 'panda_s2_recast')) {
          Va(sim, unit, 'panda_s2_recast');
        }
      } else if (Ba(unit, 'panda_s2_recast')) {
        Va(sim, unit, 'panda_s2_recast');
      }
    },

    onDeath(sim, unit, killer) {
      if (!killer) return;
      const killerHero =
        killer.kind === 'hero' ? killer : killer.summon ? sim.byId.get(killer.summon.ownerId) : null;
      if (killerHero && killerHero.kind === 'hero' && killerHero.team !== unit.team) {
        triggerPandaWanted(sim, unit, killerHero, 'kill_panda', '犯了袭警罪，放倒了熊猫警官', { forceStack: true });
      }
    },

    modifyBasicAttack(_sim, unit, target, info) {
      if (unit.h._pandaDualSecond) return;
      const s1Bf = Dh(unit, 'panda_s1_ready', 'panda_s1_ready');
      if (!s1Bf) return;
      const lv = Math.max(1, Math.min(6, s1Bf.value || unit.skills?.s1?.level || 1));
      const s1Def = Se.panda.skills.s1;
      unit.h._pandaS1Consuming = lv;
      info.forceCrit = true;
      info.bonusPhysical += Nh(s1Def, 'bonusAdDmg', lv) || 45;
      if (target && !Ss(target)) {
        const pct = Nh(s1Def, 'trueHpPct', lv) || 0.05;
        let trueDmg = target.stats.maxHp * pct;
        if (target.kind !== 'hero' && !target.isHeroClone) {
          trueDmg = Math.min(trueDmg, Nh(s1Def, 'nonHeroCap', lv) || 220);
        }
        info.bonusTrue += trueDmg;
      }
    },

    onBasicAttackHit(sim, unit, target, _dealt, _isCrit) {
      if (unit.h._pandaDualSecond) return;
      const s1Def = Se.panda.skills.s1;
      const hadDualBefore = Ba(unit, 'panda_dual');
      const usedS1Lv = unit.h._pandaS1Consuming || 0;
      if (usedS1Lv > 0) {
        unit.h._pandaS1Consuming = 0;
        if (Ba(unit, 'panda_s1_ready')) Va(sim, unit, 'panda_s1_ready');
        ds(sim, 'panda_s1_hit', Cs(target?.pos || unit.pos), unit.team, { unitId: unit.id, targetId: target?.id ?? -1 });
        if (target && target.kind === 'hero' && Ba(target, 'panda_wanted')) {
          const dDur = Nh(s1Def, 'dualDur', usedS1Lv) || 5.0;
          Wn(sim, unit, 'panda_dual', {
            duration: dDur,
            sourceId: unit.id,
            key: 'panda_dual',
            merge: 'replace',
          });
        }
      }

      if (hadDualBefore && target && target.alive && !unit.h._pandaDualPending) {
        unit.h._pandaDualPending = true;
        const lv = Math.max(1, Math.min(6, unit.skills?.s1?.level || 1));
        const dualRatio = Nh(s1Def, 'dualRatio', lv) || 0.72;
        sim.scheduler.at(sim.state.time + 0.09, () => {
          unit.h._pandaDualPending = false;
          if (!unit.alive || !target.alive) return;
          const dist = Math.hypot(target.pos.x - unit.pos.x, target.pos.y - unit.pos.y);
          if (dist > (unit.stats?.attackRange || 2.38) + target.radius + 1.8) return;
          const isCrit2 = !Ss(target) && (unit.stats?.critChance || 0) > 0 && sim.rng.next() < unit.stats.critChance;
          const dmg2 = unit.stats.ad * dualRatio * (isCrit2 ? unit.stats.critDamage : 1) * (Ss(target) ? unit.rt.atk.vsStructure : 1);
          unit.h._pandaDualSecond = true;
          unit.h._pandaDualSwingAt = sim.state.time;
          try {
            ds(sim, 'panda_dual_hit', Cs(target.pos), unit.team, { unitId: unit.id, targetId: target.id });
            Bo(sim, unit, target, dmg2, 'physical', 'basic', null, isCrit2);
          } finally {
            unit.h._pandaDualSecond = false;
          }
        });
      }
    },
  },

  skills: () => ({
    s1: {
      cast(ctx) {
        const { sim, caster, level } = ctx;
        pdApplyS1EmpowerBuff(sim, caster, level);
        const bear = pdGetLivingBear(sim, caster);
        if (bear) {
          pdApplyS1EmpowerBuff(sim, bear, level);
        }
      },
    },

    s2: {
      movement: true,
      lockTime: 0,
      noAnim: true,
      canCast(_sim, caster) {
        if (Ba(caster, 'panda_s2') && !Ba(caster, 'panda_s2_recast')) return 'no_target';
        return null;
      },
      cast(ctx) {
        const { sim, caster, level, isRecast, target } = ctx;
        const s2Def = Se.panda.skills.s2;
        if (isRecast) {
          if (!target || !target.alive || !Ba(target, 'panda_wanted')) return;
          const stunDur = Nh(s2Def, 'stunDur', level) || 1.25;
          pdExecuteS2Leap(sim, caster, caster, target, level, 1.0, stunDur);
          const bear = pdGetLivingBear(sim, caster);
          if (bear) {
            const ultDef = Se.panda.skills.ult;
            const ultLv = bear.summon.ultLv || 1;
            const bearTarget = target.alive && Math.hypot(target.pos.x - bear.pos.x, target.pos.y - bear.pos.y) <= 11.6
              ? target
              : pdFindNearestWanted(sim, bear, 10.8);
            if (bearTarget) {
              const bearMult = Nh(ultDef, 'bearWantedDmgPct', ultLv) || 1.25;
              const bearStun = Nh(ultDef, 'bearStunDur', ultLv) || 0.9;
              pdExecuteS2Leap(sim, bear, caster, bearTarget, level, bearMult, bearStun);
            }
          }
          return;
        }

        const cdMax =
          caster.skills?.s2?.cdMax || s2Def.cooldown[Math.max(0, level - 1)] * (1 - (caster.stats?.cdr || 0));
        if (caster.skills?.s2) caster.skills.s2.cd = 0;
        pdStartS2SpeedMode(sim, caster, level, s2Def, false, cdMax);
        const bear = pdGetLivingBear(sim, caster);
        if (bear) {
          pdStartS2SpeedMode(sim, bear, level, s2Def, true, 0);
        }
      },
    },

    ult: {
      canCast(sim, caster) {
        if (pdGetLivingBear(sim, caster)) return 'summon_active';
        return null;
      },
      cast(ctx) {
        const { sim, caster, level } = ctx;
        const ultDef = Se.panda.skills.ult;
        const dur = Nh(ultDef, 'dur', level) || 12.5;
        const hpPct = Nh(ultDef, 'bearHpPct', level) || 0.7;
        const speedPct = Nh(ultDef, 'bearSpeedPct', level) || 0.7;
        const ultCdMax =
          caster.skills?.ult?.cdMax ||
          ultDef.cooldown[Math.max(0, level - 1)] * (1 - (caster.stats?.cdr || 0)) * (1 - (caster.stats?.ultCdr || 0));
        if (caster.skills?.ult) caster.skills.ult.cd = 0;

        const oldBear = pdGetLivingBear(sim, caster);
        if (oldBear) {
          if (oldBear.summon) oldBear.summon._ultCdStarted = true;
          nj(sim, oldBear, null);
        }

        const spawnPos = {
          x: caster.pos.x + Math.cos(caster.facing) * 1.85,
          y: caster.pos.y + Math.sin(caster.facing) * 1.85,
        };
        sim.nav.nearestFree(spawnPos.x, spawnPos.y, 0.76, spawnPos, 6);

        const enterSide = sim.rng.next() < 0.5 ? 0.55 : -0.55;
        const enterAng = caster.facing + enterSide;
        const enterFrom = {
          x: spawnPos.x - Math.cos(enterAng) * 22,
          y: spawnPos.y - Math.sin(enterAng) * 22,
        };
        const enterDur = 0.58;

        const bearHp = Math.max(500, Math.round(caster.stats.maxHp * hpPct));
        const bear = createSummonUnit(sim, caster, spawnPos, {
          minionType: 'bear_officer',
          radius: 0.78,
          weight: 2.0,
          maxHp: bearHp,
          ad: Math.round(caster.stats.ad * (Nh(ultDef, 'bearDmgPct', level) || 0.85)),
          armor: Math.round(caster.stats.armor),
          mr: Math.round(caster.stats.mr),
          attackSpeed: caster.stats.attackSpeed,
          attackRange: caster.stats.attackRange,
          moveSpeed: Math.max(2.5, caster.stats.moveSpeed * speedPct),
          windup: 0.22,
          dtype: 'physical',
          facing: caster.facing,
          vsStructure: 0.85,
          sight: 11,
          summon: {
            ownerId: caster.id,
            modelId: 'bear',
            renderHeroId: 'panda',
            atkHeroId: 'panda',
            heroHpBar: true,
            scale: 1,
            bornAt: sim.state.time,
            enterDur,
            enterFrom,
            ultLv: level,
            speedRatio: speedPct,
            maxLife: dur,
            expiresAt: sim.state.time + dur,
            _ultCdMax: ultCdMax,
            _ultCdStarted: false,
            bounty: 35,
            step: pdStepBear,
            customBasicAttack: pdBearBasicAttack,
            onDeath(s0, u, killer) {
              const pandaOwner = s0.byId.get(u.summon?.ownerId) || caster;
              pdStartUltCooldownOnBearEnd(s0, u, pandaOwner);
              if (u.summon?._expiredExit) return;
              let killerHero =
                killer && (killer.kind === 'hero' ? killer : killer.summon ? s0.byId.get(killer.summon.ownerId) : null);
              if (!(killerHero && killerHero.kind === 'hero' && killerHero.team !== u.team)) {
                killerHero = null;
                const dm = u.summon?._heroDamagers;
                if (dm && dm.size > 0) {
                  let bestT = s0.state.time - 10;
                  for (const [hid, hitAt] of dm) {
                    if (hitAt < bestT) continue;
                    const h = s0.byId.get(hid);
                    if (h && h.kind === 'hero' && h.team !== u.team) {
                      bestT = hitAt;
                      killerHero = h;
                    }
                  }
                }
              }
              if (killerHero) {
                triggerPandaWanted(s0, pandaOwner, killerHero, 'kill_bear', '犯了袭警罪，放倒了狗熊警官', { forceStack: true });
              }
            },
          },
        });
        bear.isHeroClone = !0;
        bear.level = caster.level || 1;
        bear.chargeBar = { ratio: 1, full: false };
        bear.rt.lockUntil = sim.state.time + (enterDur - 0.02);
        caster.h._pandaBearId = bear.id;
        Wn(sim, caster, 'panda_ult_active', {
          duration: dur,
          sourceId: caster.id,
          key: 'panda_ult_active',
          merge: 'replace',
        });
        sim.addUnit(bear);
        ds(sim, 'panda_ult_summon', Cs(caster.pos), caster.team, { unitId: caster.id });
        sim.scheduler.at(sim.state.time + (enterDur - 0.02), () => {
          if (!bear.alive) return;
          ds(sim, 'panda_ult_land', Cs(bear.pos), caster.team, { unitId: bear.id });
        });
        // 如果召唤时熊猫正处于重棍或光速出警中，让狗熊警官一出来就同步状态
        const curS1 = Dh(caster, 'panda_s1_ready', 'panda_s1_ready');
        if (curS1) pdApplyS1EmpowerBuff(sim, bear, curS1.value || caster.skills?.s1?.level || 1);
        const curDual = Dh(caster, 'panda_dual', 'panda_dual');
        if (curDual && curDual.timeLeft > 0.2) {
          Wn(sim, bear, 'panda_dual', { duration: curDual.timeLeft, sourceId: caster.id, key: 'panda_dual', merge: 'replace' });
        }
        const curS2 = Dh(caster, 'panda_s2', 'panda_s2');
        if (curS2 && curS2.timeLeft > 0.25) {
          const bf = Wn(sim, bear, 'panda_s2', { duration: curS2.timeLeft, sourceId: caster.id, key: 'panda_s2', merge: 'replace', value: curS2.value || 0 });
          if (bf) {
            bf._startAt = curS2._startAt ?? sim.state.time;
            bf._lv = curS2._lv || 1;
            bf._perSec = curS2._perSec || 0.15;
            bf._bumpMap = new Map();
            bf._isBear = !0;
          }
        }
      },
    },
  }),

  ai: (() => {
    const canLeapWanted = (me, f) =>
      !!(
        f &&
        f.alive &&
        f.team !== me.team &&
        e5(f, 'panda_wanted') &&
        !f.invulnerable &&
        !f.rt?.untargetable &&
        !e5(f, 'stasis')
      );

    const leapDistOf = (me, f) => Math.hypot(f.pos.x - me.pos.x, f.pos.y - me.pos.y) - (f.radius || 0);

    const getLivingBear = (n) => {
      const sim = n.v?.sim;
      const id = n.me?.h?._pandaBearId;
      if (!sim || !(id >= 0)) return null;
      const bear = sim.byId.get(id);
      return bear && bear.alive && bear.summon && bear.summon.ownerId === n.me.id ? bear : null;
    };

    const estS1BonusDmg = (me, t) => {
      const s1Def = Se.panda.skills.s1;
      const lv = Math.max(1, Math.min(6, me.skills?.s1?.level || 1));
      const ad = me.stats?.ad || 170;
      const critD = me.stats?.critDamage || 1.75;
      const armor = Math.max(0, t.stats?.armor || 0);
      const physMit = 600 / (600 + armor);
      const bonusAd = Nh(s1Def, 'bonusAdDmg', lv) || 145;
      const truePct = Nh(s1Def, 'trueHpPct', lv) || 0.05;
      const critExtra = ad * Math.max(0.45, critD - 1);
      return (critExtra + bonusAd) * physMit + (t.stats?.maxHp || 1500) * truePct;
    };

    const estS2LeapDmg = (me, t) => {
      const s2Def = Se.panda.skills.s2;
      const lv = Math.max(1, Math.min(6, me.skills?.s2?.level || 1));
      const ad = me.stats?.ad || 170;
      const armor = Math.max(0, t.stats?.armor || 0);
      const physMit = 600 / (600 + armor);
      const base = Nh(s2Def, 'leapDmg', lv) || 275;
      const ratio = Nh(s2Def, 'leapAdRatio', lv) || 0.85;
      return (base + ad * ratio) * physMit;
    };

    const towerSafeForLeap = (n, target) => {
      if (!n.v.enemyStructureCovering(target.pos, 0.4) || n.diving) return true;
      if (n.tankers > 0 && n.tankHp > 460 && !n.towerOnMe) return true;
      const burst = estS2LeapDmg(n.me, target) + S1(n.me, target) * 1.4;
      return (
        target.hp + target.shield <= burst &&
        n.hpR >= 0.48 &&
        n.advantageAt(target.pos.x, target.pos.y) >= 0.92
      );
    };

    const shouldLeapNow = (n, target, me, bear) => {
      const atkR = (me.stats?.attackRange || 2.45) + (target.radius || 0.7);
      const d = leapDistOf(me, target);
      if (d > 8.35) return false;
      const ccLeft = uh(target);
      const s2Left = Dh(me, 'panda_s2', 'panda_s2')?.timeLeft ?? 1.0;
      const burst = estS2LeapDmg(me, target) + S1(me, target) * 1.15;
      if (target.hp + target.shield <= burst) return true;
      if (s2Left <= 0.85) return true;
      if (d >= atkR + 0.55) return true;
      if (ccLeft <= 0.28) return true;
      if (bear && ye(bear.pos, target.pos) <= 11.2 && ccLeft <= 0.42) return true;
      return false;
    };

    const pickWantedLeapTarget = (n, me, maxRange = 8.35) => {
      let best = null;
      let bestScore = -1e9;
      for (let i = 0; i < n.foesAll.length; i++) {
        const f = n.foesAll[i];
        if (!canLeapWanted(me, f)) continue;
        const d = leapDistOf(me, f);
        if (d > maxRange || !towerSafeForLeap(n, f)) continue;
        const hpRatio = f.hp / Math.max(1, f.stats?.maxHp || 1);
        const role = Se[f.heroId]?.role;
        const roleBonus = role === 'marksman' || role === 'mage' ? 1.5 : 0;
        const killBonus = f.hp + f.shield <= estS2LeapDmg(me, f) + S1(me, f) * 1.4 ? 4.5 : 0;
        const score = (1 - hpRatio) * 3.6 + roleBonus + killBonus - d * 0.22;
        if (score > bestScore) {
          bestScore = score;
          best = f;
        }
      }
      return best;
    };

    return {
      profile: { fleeHp: 0.25, recallHp: 0.34, engage: 1.24, initiator: true, diveBackline: 0.9, support: false },
      castMap: { cast_s1: 's1', cast_s2: 's2', cast_ult: 'ult', leap: 's2' },
      engageReach: { slot: 's2', reach: 8.4 },
      threat: 0.85,
      pokeRange() {
        return 4.2;
      },
      targetScore(n, o) {
        const me = n.me;
        let bonus = 0;
        if (canLeapWanted(me, o)) {
          const wantedStacks = Dh(o, 'panda_wanted', 'panda_wanted')?.stacks || 1;
          const activeHunt =
            e5(me, 'panda_s2_recast') || e5(me, 'panda_s2') || e5(me, 'panda_dual') || !!getLivingBear(n);
          bonus += (activeHunt ? 4.4 : 3.4) + Math.min(1.2, (wantedStacks - 1) * 0.4);
        }
        if (o.hp / Math.max(1, o.stats?.maxHp || 1) <= 0.45 && ye(me.pos, o.pos) <= 9.0) {
          bonus += 1.0;
        }
        return bonus;
      },
      bully(n) {
        const me = n.me;
        if (n.hpR < 0.42) return false;
        const bear = getLivingBear(n);
        if (bear && n.nearFoeD <= 7.5 && n.adv >= 0.82) return true;
        if (e5(me, 'panda_dual') && n.nearFoeD <= 6.2 && n.adv >= 0.84) return true;
        for (let i = 0; i < n.foes.length; i++) {
          const f = n.foes[i];
          if (canLeapWanted(me, f) && leapDistOf(me, f) <= 8.4 && n.hpR >= 0.48 && n.adv >= 0.85) {
            return true;
          }
        }
        return (
          n.nearFoeD <= 5.5 &&
          n.hpR >= 0.56 &&
          n.adv >= 0.96 &&
          (n.v.skillReady('s1') || e5(me, 'panda_s1_ready'))
        );
      },
      engageDist(n, t, baseD) {
        const me = n.me;
        const wanted = canLeapWanted(me, t);
        if (wanted) {
          if (e5(me, 'panda_s2_recast')) return Math.max(baseD, 8.6 + (t.radius || 0.7));
          if (n.v.skillReady('s2')) return Math.max(baseD, 12.8);
          if (e5(me, 'panda_s2')) return Math.max(baseD, 11.4);
        }
        if (n.v.skillReady('s2') || e5(me, 'panda_s2')) return Math.max(baseD, 8.8);
        return baseD;
      },
      combatAggro(n, t, l) {
        const me = n.me;
        let thr = l;
        const wanted = canLeapWanted(me, t);
        if (wanted) thr *= 0.72;
        if (e5(me, 'panda_dual')) thr *= 0.76;
        if (getLivingBear(n)) thr *= wanted ? 0.68 : 0.78;
        else if (n.v.skillReady('ult') && n.hpR >= 0.42) thr *= 0.82;
        if (wanted && e5(me, 'panda_s2_recast') && leapDistOf(me, t) <= 8.4) thr *= 0.8;
        return thr;
      },
      preAct(n) {
        const me = n.me;
        const rule = getPandaRuleFor(n.v.state, me.id);
        if (rule && !rule.locked && n.time >= 1.4) {
          pdAiPickSmartList(n.v.sim, me);
        }
        const bear = getLivingBear(n);
        // 1. 有通缉二段飞扑窗口时，卡准时机扑抓眩晕
        if (e5(me, 'panda_s2_recast') && wn(n, 's2', true) && !n.v.busy()) {
          const wanted = pickWantedLeapTarget(n, me, 8.35);
          if (
            wanted &&
            shouldLeapNow(n, wanted, me, bear) &&
            (n.advantageAt(wanted.pos.x, wanted.pos.y) >= 0.78 || wanted.hp / Math.max(1, wanted.stats.maxHp) <= 0.45)
          ) {
            n.act.castTarget('s2', wanted.id);
            return true;
          }
        }

        // 2. 安全拆塔时先用 1 技能卡 A 后重置普攻加速推塔（不中途丢塔跑去远距离截人）
        if (
          n.foes.length === 0 &&
          n.foeStruct &&
          !n.foeStruct.invulnerable &&
          !n.towerOnMe &&
          n.tankers >= 1 &&
          n.tankHp >= 450 &&
          me.h?.atkOrder &&
          me.h.atkTargetId === n.foeStruct.id &&
          n.foeStructD <= (me.stats?.attackRange || 2.45) + (n.foeStruct.radius || 1.4) + 0.5
        ) {
          if (
            !e5(me, 'panda_s1_ready') &&
            wn(n, 's1', true) &&
            !n.v.attackWindup() &&
            n.v.attackCooldown() > 0.12 &&
            x0(n, 's1') >= 0.42
          ) {
            n.act.castSelf('s1');
            return true;
          }
          return false;
        }

        // 3. 正在开 2 技能跨区追击通缉犯时，持续跟进直至目标进入交战圈或脱离
        if (
          n.foes.length === 0 &&
          e5(me, 'panda_s2') &&
          !e5(me, 'panda_s2_recast') &&
          !n.v.busy() &&
          n._pdInterceptId >= 0 &&
          n.time < (n._pdInterceptUntil || 0) &&
          n.hpR >= 0.45
        ) {
          const prey = n.foesAll.find((f) => f.id === n._pdInterceptId);
          if (
            prey &&
            canLeapWanted(me, prey) &&
            ye(me.pos, prey.pos) <= 25.0 &&
            !n.v.enemyStructureCovering(prey.pos, 0.8) &&
            !n.nearFoeFountain(prey.pos, 3) &&
            n.advantageAt(prey.pos.x, prey.pos.y) >= 0.9
          ) {
            n.travel(prey.pos.x, prey.pos.y, 2, true);
            n.label = 'panda:intercept';
            return true;
          }
          n._pdInterceptId = -1;
        }

        // 4. 脱战且状态健康时，发现视野内通缉犯在半图内单走，直接开 2 技能跨区截杀
        const busyDefending = n.myStruct && n.myStructD <= 14 && n.foeMinions.length >= 2;
        if (
          n.foes.length === 0 &&
          !n.v.busy() &&
          !busyDefending &&
          !n.inFoeRange &&
          !e5(me, 'recall') &&
          !e5(me, 'panda_s2') &&
          n.hpR >= 0.62 &&
          n.manaR >= 0.3 &&
          wn(n, 's2')
        ) {
          let prey = null;
          let bestPreyScore = -1e9;
          for (let i = 0; i < n.foesAll.length; i++) {
            const f = n.foesAll[i];
            if (!canLeapWanted(me, f)) continue;
            const d = ye(me.pos, f.pos);
            if (d < 10.5 || d > 23.0) continue;
            if (n.v.enemyStructureCovering(f.pos, 0.8) || n.nearFoeFountain(f.pos, 3)) continue;
            if (typeof n.ghosts === 'function' && n.ghosts(f.pos.x, f.pos.y) >= 1.45) continue;
            const advAt = n.advantageAt(f.pos.x, f.pos.y);
            if (advAt < 1.0) continue;
            const hpR = f.hp / Math.max(1, f.stats.maxHp);
            if (hpR > 0.78 && !n.v.skillReady('ult') && n.friendsNear < 1) continue;
            const s = (1 - hpR) * 3.5 + advAt * 1.4 - d * 0.14;
            if (s > bestPreyScore) {
              bestPreyScore = s;
              prey = f;
            }
          }
          if (prey) {
            n._pdInterceptId = prey.id;
            n._pdInterceptUntil = n.time + 5.2;
            n.act.castSelf('s2');
            n.travel(prey.pos.x, prey.pos.y, 2, true);
            n.label = 'panda:intercept';
            return true;
          }
        }

        // 5. 打野抓人接近目标时提前开 2 技能加速进场（卡到 8.4m 就能直接飞扑）
        if (
          n.gankId >= 0 &&
          n.foes.length === 0 &&
          !n.v.busy() &&
          !e5(me, 'panda_s2') &&
          n.hpR >= 0.58 &&
          wn(n, 's2')
        ) {
          const gt = n.foesAll.find((f) => f.id === n.gankId);
          if (gt && gt.alive && !n.v.enemyStructureCovering(gt.pos, 0.8)) {
            const gd = ye(me.pos, gt.pos);
            if (gd >= 6.2 && gd <= 12.2 && (canLeapWanted(me, gt) || gd >= 7.5) && n.advantageAt(gt.pos.x, gt.pos.y) >= 1.0) {
              n._pdInterceptId = gt.id;
              n._pdInterceptUntil = n.time + 4.5;
              n.act.castSelf('s2');
              n.travel(gt.pos.x, gt.pos.y, 2, true);
              n.label = 'gank';
              return true;
            }
          }
        }
        return false;
      },
      fight(n, t, { me, dist }) {
        const isWanted = canLeapWanted(me, t);
        const bear = getLivingBear(n);
        const atkR = (me.stats?.attackRange || 2.45) + (t.radius || 0.7);
        const hpRatio = t.hp / Math.max(1, t.stats?.maxHp || 1);
        const lethalSolo =
          t.hp + t.shield <= S1(me, t) * 1.85 + estS1BonusDmg(me, t) && n.foes.length <= 1 && n.hpR >= 0.45;

        // 1. 已有二段扑抓：优先扑主目标，若主目标未通缉或够不着则抓身边其他安全通缉犯
        if (e5(me, 'panda_s2_recast') && wn(n, 's2', true)) {
          if (isWanted && leapDistOf(me, t) <= 8.35 && towerSafeForLeap(n, t) && shouldLeapNow(n, t, me, bear)) {
            n.act.castTarget('s2', t.id);
            return true;
          }
          const altWanted = pickWantedLeapTarget(n, me, 8.35);
          if (altWanted && altWanted.id !== t.id && shouldLeapNow(n, altWanted, me, bear)) {
            n.act.castTarget('s2', altWanted.id);
            return true;
          }
        }

        // 2. 先手开大召唤狗熊警官，让后续 2 技能与 1 技能立刻与狗熊同步
        if (
          wn(n, 'ult') &&
          !bear &&
          !lethalSolo &&
          dist <= 7.8 &&
          (isWanted || n.foes.length >= 2 || (n.hpR <= 0.72 && n.adv < 1.35) || (hpRatio >= 0.42 && dist <= 6.2))
        ) {
          n.act.castSelf('ult');
          return true;
        }

        // 3. 开启 2 技能追击 / 触发通缉飞扑 / 多人团战冲散阵型（贴脸打残血非通缉目标时不开 2 避免把人撞跑）
        if (wn(n, 's2') && !e5(me, 'panda_s2')) {
          const needGap = dist >= atkR + 0.65 && dist <= 10.6;
          const wantedOpen = isWanted && dist <= 9.6 && (dist >= atkR + 0.35 || !lethalSolo);
          const groupBump = n.foes.length >= 2 && dist <= 4.4 && !(hpRatio < 0.34 && !isWanted && dist <= atkR);
          const bearChase = bear && dist <= 9.2 && dist >= atkR + 0.35;
          if (needGap || wantedOpen || groupBump || bearChase) {
            n.act.castSelf('s2');
            return true;
          }
        }

        // 4. 1 技能卡 A 后瞬发重置普攻（确保先 A 一棍再秒开 1 技能敲出必暴双持）
        if (wn(n, 's1', true) && !n.v.attackWindup() && !e5(me, 'panda_s1_ready') && dist <= atkR + 1.0) {
          const atkCd = n.v.attackCooldown();
          const wantDualRightNow = isWanted && !e5(me, 'panda_dual') && dist <= atkR + 0.45 && atkCd > 0.05;
          if (atkCd > 0.1 || dist > atkR + 0.15 || wantDualRightNow) {
            n.act.castSelf('s1');
            return true;
          }
        }

        return false;
      },
      lethal(n, t, { me, dist }) {
        const isWanted = canLeapWanted(me, t);
        const atkR = (me.stats?.attackRange || 2.45) + (t.radius || 0.7);
        const bear = getLivingBear(n);
        if (isWanted && e5(me, 'panda_s2_recast') && wn(n, 's2', true) && leapDistOf(me, t) <= 8.35) {
          if (!n.v.enemyStructureCovering(t.pos, 0.4) || n.diving || n.hpR >= 0.42) {
            n.act.castTarget('s2', t.id);
            return true;
          }
        }
        if (wn(n, 's1', true) && !n.v.attackWindup() && !e5(me, 'panda_s1_ready') && dist <= atkR + 1.2) {
          if (n.v.attackCooldown() > 0.08 || dist > atkR) {
            n.act.castSelf('s1');
            return true;
          }
        }
        if (wn(n, 's2') && !e5(me, 'panda_s2') && dist <= 9.5 && (isWanted || dist >= atkR + 0.55)) {
          n.act.castSelf('s2');
          return true;
        }
        if (wn(n, 'ult') && !bear && dist <= 7.8 && t.hp + t.shield > S1(me, t) * 1.4) {
          n.act.castSelf('ult');
          return true;
        }
        return false;
      },
      poke(n, t, { me, dist }) {
        const atkR = (me.stats?.attackRange || 2.45) + (t.radius || 0.7);
        if (
          canLeapWanted(me, t) &&
          dist <= atkR + 0.4 &&
          wn(n, 's1', true) &&
          !n.v.attackWindup() &&
          !e5(me, 'panda_s1_ready') &&
          x0(n, 's1') >= 0.55 &&
          n.v.attackCooldown() > 0.1
        ) {
          n.act.castSelf('s1');
          return true;
        }
        return false;
      },
      clear(n, list, isJungle, { me, canCast, first }) {
        if (!first) return false;
        const bear = getLivingBear(n);
        const hitR = (me.stats?.attackRange || 2.45) + (first.radius || 0.7) + 0.45;
        const dFirst = ye(me.pos, first.pos);
        const isEpic = isJungle && (first.stats?.maxHp || 0) >= 5500;
        const isBigBuff = isJungle && (first.stats?.maxHp || 0) >= 1800;

        // 单挑大龙/巨像且自身血量有消耗时可喊狗熊助战抗伤提速
        if (
          isEpic &&
          n.foes.length === 0 &&
          !bear &&
          first.hp >= 3200 &&
          n.hpR >= 0.4 &&
          n.hpR <= 0.85 &&
          dFirst <= hitR + 1.5 &&
          wn(n, 'ult')
        ) {
          n.act.castSelf('ult');
          return true;
        }

        if (!canCast('s1') || e5(me, 'panda_s1_ready') || n.v.attackWindup() || dFirst > hitR) return false;
        if (isJungle) {
          const manaKeep = isEpic ? 0.18 : isBigBuff ? 0.22 : 0.34;
          if (x0(n, 's1') >= manaKeep && (n.v.attackCooldown() > 0.1 || dFirst > hitR - 0.5)) {
            n.act.castSelf('s1');
            return true;
          }
          return false;
        }
        if (n.foes.length === 0 && list.length >= 2 && x0(n, 's1') >= 0.5 && n.v.attackCooldown() > 0.1) {
          n.act.castSelf('s1');
          return true;
        }
        return false;
      },
      flee(n, _tx, _ty, { me, threatened }) {
        if (threatened && !e5(me, 'panda_s2') && !e5(me, 'panda_s2_recast') && wn(n, 's2', true) && !n.v.busy()) {
          n.act.castSelf('s2');
          return true;
        }
        return false;
      },
    };
  })(),

  renderSync(Q, D, O, dtPole) {
    const dt = Math.min(0.1, Math.max(0.001, dtPole || 0.016));
    D._pdTime = (D._pdTime ?? 0) + dt;
    const isS2 = !!(Q.buffs && Q.buffs.some((b) => b.id === 'panda_s2'));
    const isDual = !!(Q.buffs && Q.buffs.some((b) => b.id === 'panda_dual'));
    const isS1Ready = !!(Q.buffs && Q.buffs.some((b) => b.id === 'panda_s1_ready'));
    if (isS2 && !D._pdWasS2) {
      D._pdWhistleUntil = D._pdTime + 0.28;
    } else if (!isS2) {
      D._pdWhistleUntil = 0;
    }
    D._pdWasS2 = isS2;
    const whistleP = isS2 && D._pdWhistleUntil > D._pdTime ? 1 - (D._pdWhistleUntil - D._pdTime) / 0.28 : 0;

    const enterP = O.pandaEnterP ?? -1;
    const isFlyingIn = enterP >= 0 && enterP < 1;
    const stepD = Math.hypot((Q.pos?.x ?? 0) - (Q.prevPos?.x ?? 0), (Q.pos?.y ?? 0) - (Q.prevPos?.y ?? 0));
    const movingNow = Q.anim === 'move' || Q.anim === 'run' || (D.speed || 0) > 0.35 || stepD > 0.01 || isFlyingIn;

    const moveTarget = movingNow ? 1 : 0;
    D._pdMoveMix = (D._pdMoveMix ?? moveTarget) + (moveTarget - (D._pdMoveMix ?? moveTarget)) * (1 - Math.exp(-10 * dt));

    const curSpeed = isFlyingIn ? 18 : Math.max(D.speed || 0, movingNow ? Q.stats?.moveSpeed || 5.65 : 0);
    D._pdWheelAng = ((D._pdWheelAng ?? 0) + curSpeed * 2.85 * dt * D._pdMoveMix) % (Math.PI * 200);

    const rawSteer = isFlyingIn || !Q.alive || Q.anim === 'dead' ? 0 : pdClamp((D.yawRate || 0) * 0.16, -0.5, 0.5);
    D._pdSteer = (D._pdSteer ?? 0) + (rawSteer - (D._pdSteer ?? 0)) * (1 - Math.exp(-12 * dt));

    const wheelieTarget = isS2 && Q.alive && Q.anim !== 'dead' && Q.anim !== 'leap' ? 1 : 0;
    D._pdWheelie = (D._pdWheelie ?? 0) + (wheelieTarget - (D._pdWheelie ?? 0)) * (1 - Math.exp(-9 * dt));

    D._pdS1Mix = (D._pdS1Mix ?? (isS1Ready ? 1 : 0)) + ((isS1Ready ? 1 : 0) - (D._pdS1Mix ?? (isS1Ready ? 1 : 0))) * (1 - Math.exp(-14 * dt));
    D._pdDualMix = (D._pdDualMix ?? (isDual ? 1 : 0)) + ((isDual ? 1 : 0) - (D._pdDualMix ?? (isDual ? 1 : 0))) * (1 - Math.exp(-14 * dt));

    if (Q.anim === 'attack' || Q.anim === 'attack2') {
      if (D._pdAtkStamp !== Q.animStart) {
        D._pdAtkStamp = Q.animStart;
        D._pdAtkDual = isDual;
        D._pdAtkS1 = isS1Ready;
      }
    } else {
      D._pdAtkDual = isDual;
      D._pdAtkS1 = isS1Ready;
    }

    O.pandaS2 = isS2;
    O.pandaDual = isDual;
    O.pandaAtkDual = !!D._pdAtkDual;
    O.pandaS1 = isS1Ready;
    O.pandaAtkS1 = !!D._pdAtkS1;
    O.pandaWhistleP = whistleP;
    O.pandaMoveMix = D._pdMoveMix;
    O.pandaWheelAng = D._pdWheelAng;
    O.pandaSteer = D._pdSteer;
    O.pandaWheelie = D._pdWheelie;
    O.pandaS1Mix = D._pdS1Mix;
    O.pandaDualMix = D._pdDualMix;
  },

  pose: PANDA_POSE_SPEC,
});

export { PANDA_ATTACK_OPTIONS, PANDA_BUY_OPTIONS };
