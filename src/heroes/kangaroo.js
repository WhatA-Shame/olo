// kangaroo.js — 袋鼠单王（全图外卖空投 / 双栏外卖箱 / 载客脱控辅助坦克）
import { aiKit, fxKit, poseKit, registerHero, sfxKit, simKit, specKit, svgKit } from '../hero-registry.js';

const { At } = sfxKit;
const { Lt, oe, Lr, U0, qe, sn, Xt, Mt, $n, Ks, oi } = fxKit;
const { Rs, dn, je, We, fn, hn, Hn, Ln, xe } = svgKit;
const { bi, Gi, ze, Nh, Se, ln } = specKit;
const {
  _o,
  zh,
  xS,
  yS,
  ds,
  Wn,
  Va,
  Ba,
  Dh,
  Pr,
  qj,
  eu,
  Hl,
  hy,
  isHeroInFountain,
  applyConsumableEffect,
  isKangarooSuppressed,
} = simKit;
const { ye, e5, wn, x0, uh, D3, S1 } = aiKit;
const { evalChainFK, setEuler, addEuler, setQ, setId } = poseKit;

const KgAmberHot = Lt(0xffe178);
const KgAmber = Lt(0xff9b26);
const KgMintHot = Lt(0xa8ffd2);
const KgMint = Lt(0x36e690);
const KgSky = Lt(0x64d6ff);
const KgCrimson = Lt(0xff5a36);
const KgWhite = Lt(0xffffff);
const KgSmokeLight = Lt(0xfff0d4);
const KgSmokeDark = Lt(0x5b4a3e);

const KG_CLEAR_CCS = ['stun', 'airborne', 'root', 'silence', 'slow', 'charm', 'blind'];
const KG_BOX_CAP = 5;
const KG_ALLY_SLOTS = 4;
const KG_PREP_SEC = 6;
const KG_UNLOCK_SEC = 60;
const KG_FALLBACK_MAX = 140;
const KG_FALLBACK_MIN = 80;
const KG_MAX_LEVEL = 15;
const KG_AURA_RADIUS = 4.8;
const KG_MOUNT_RADIUS = 5.2;
const KG_ULT_IMPACT_RADIUS = 4.8;

function kgFallbackSecForLevel(lv) {
  const clv = Math.max(1, Math.min(KG_MAX_LEVEL, Number(lv) || 1));
  return KG_FALLBACK_MAX - ((KG_FALLBACK_MAX - KG_FALLBACK_MIN) * (clv - 1)) / (KG_MAX_LEVEL - 1);
}

function kgIsUnlocked(sim) {
  return (sim?.state?.time ?? 0) >= KG_UNLOCK_SEC;
}

function kgSyncSlotFallbackCap(sl, lv) {
  const cap = kgFallbackSecForLevel(lv);
  const prevCap = sl.fallbackTotal > 0 ? sl.fallbackTotal : cap;
  if (typeof sl.fallbackLeft !== 'number') {
    sl.fallbackLeft = cap;
  } else if (Math.abs(prevCap - cap) > 0.01) {
    sl.fallbackLeft = Math.min(cap, Math.max(0, sl.fallbackLeft * (cap / prevCap)));
  } else if (sl.fallbackLeft > cap) {
    sl.fallbackLeft = cap;
  }
  sl.fallbackTotal = cap;
  return cap;
}

function kgMakeSlot(slotIdx, isSelfFallback = false, lv = 1) {
  const fb = kgFallbackSecForLevel(lv);
  return {
    slotIdx,
    isSelfFallback: !!isSelfFallback,
    ownerId: -1,
    ownerHeroId: null,
    itemId: null,
    state: 'empty',
    cdLeft: 0,
    cdTotal: 0,
    fallbackLeft: fb,
    fallbackTotal: fb,
    loadedAt: 0,
  };
}

function kgEnsureState(unit) {
  const h = unit.h;
  const lv = unit.level || 1;
  if (!Array.isArray(h._kgSlots) || h._kgSlots.length !== KG_BOX_CAP) {
    h._kgSlots = [];
    for (let i = 0; i < KG_ALLY_SLOTS; i++) h._kgSlots.push(kgMakeSlot(i, false, lv));
    h._kgSlots.push(kgMakeSlot(KG_ALLY_SLOTS, true, lv));
  }
  if (typeof h._kgMedals !== 'number') h._kgMedals = 0;
  if (typeof h._kgRiderId !== 'number') h._kgRiderId = -1;
  return h;
}

function kgBindAllies(sim, kg) {
  const h = kgEnsureState(kg);
  const fb = kgFallbackSecForLevel(kg.level);
  const allies = [];
  const heroes = sim.heroes || [];
  for (let i = 0; i < heroes.length; i++) {
    const u = heroes[i];
    if (u.team === kg.team && u.id !== kg.id) {
      allies.push(u);
      if (allies.length >= KG_ALLY_SLOTS) break;
    }
  }
  for (let i = 0; i < KG_ALLY_SLOTS; i++) {
    const sl = h._kgSlots[i];
    const ally = allies[i] || null;
    if (ally) {
      if (sl.ownerId !== ally.id) {
        sl.ownerId = ally.id;
        sl.ownerHeroId = ally.heroId;
        sl.itemId = null;
        sl.state = 'empty';
        sl.cdLeft = 0;
        sl.cdTotal = 0;
        sl.fallbackLeft = fb;
        sl.fallbackTotal = fb;
        sl.loadedAt = 0;
      } else if (!sl.ownerHeroId && ally.heroId) {
        sl.ownerHeroId = ally.heroId;
      }
    } else if (sl.ownerId !== -1) {
      sl.ownerId = -1;
      sl.ownerHeroId = null;
      sl.itemId = null;
      sl.state = 'empty';
      sl.cdLeft = 0;
      sl.cdTotal = 0;
      sl.fallbackLeft = fb;
      sl.fallbackTotal = fb;
      sl.loadedAt = 0;
    }
  }
  const selfSl = h._kgSlots[KG_ALLY_SLOTS];
  if (selfSl) {
    selfSl.isSelfFallback = true;
    selfSl.ownerId = kg.id;
    selfSl.ownerHeroId = kg.heroId;
  }
}

function kgSyncUnitProps(sim, unit) {
  kgBindAllies(sim, unit);
  const h = kgEnsureState(unit);
  unit.kgSlots = h._kgSlots;
  unit.kgMedals = h._kgMedals;
  unit.kgUnlockLeft = Math.max(0, KG_UNLOCK_SEC - (sim?.state?.time ?? 0));
  unit.kgUltRecast = Ba(unit, 'kangaroo_ult_recast');
  unit.kgUltChanneling = Ba(unit, 'kangaroo_ult_chan');
  unit.kgUltFlying = Ba(unit, 'kangaroo_ult_fly');
  unit.kgRiderId = h._kgRiderId;

  const overload = unit.alive && Ba(unit, 'kangaroo_overload');
  const unlocked = kgIsUnlocked(sim);
  const s1Lv = Math.max(1, unit.skills?.s1?.level || 1);
  const s1Rad = Nh(Se.kangaroo?.skills?.s1, 'radius', s1Lv) || KG_AURA_RADIUS;
  let deliverReadyCnt = 0;
  const heroes = sim.heroes || [];
  for (let i = 0; i < heroes.length; i++) {
    const u = heroes[i];
    if (u.team !== unit.team || u.id === unit.id) continue;
    const ridingThis = u.alive && Ba(u, 'kangaroo_riding') && Dh(u, 'kangaroo_riding')?.sourceId === unit.id;
    u.kgRiding = ridingThis;
    const dist = Math.hypot(u.pos.x - unit.pos.x, u.pos.y - unit.pos.y);
    if (overload && u.alive && !ridingThis) {
      const inRange = dist <= KG_MOUNT_RADIUS;
      u.kgCanMount = inRange;
      u.kgMountSuppressed = inRange ? isKangarooSuppressed(u) : false;
    } else {
      u.kgCanMount = false;
      u.kgMountSuppressed = false;
    }
    if (
      unlocked &&
      unit.alive &&
      u.alive &&
      !u.rt?.untargetable &&
      dist <= s1Rad &&
      h._kgSlots.some((sl) => !sl.isSelfFallback && sl.ownerId === u.id && sl.state === 'carrying' && sl.itemId)
    ) {
      deliverReadyCnt++;
    }
  }
  unit.kgDeliverReady = deliverReadyCnt > 0;
  unit.kgDeliverCount = deliverReadyCnt;
}

function kgTickSlotCds(sim, kg, dt) {
  kgBindAllies(sim, kg);
  const h = kgEnsureState(kg);
  const unlocked = kgIsUnlocked(sim);
  let readyTriggered = false;
  for (let i = 0; i < h._kgSlots.length; i++) {
    const sl = h._kgSlots[i];
    kgSyncSlotFallbackCap(sl, kg.level);
    if (!unlocked) continue;
    if (sl.state === 'cd') {
      sl.cdLeft = Math.max(0, (sl.cdLeft || 0) - dt);
      if (sl.cdLeft <= 0) {
        sl.cdLeft = 0;
        sl.state = 'ready';
        readyTriggered = true;
      }
    } else if (sl.state === 'empty' && sl.ownerId >= 0) {
      sl.fallbackLeft = Math.max(0, sl.fallbackLeft - dt);
      if (sl.fallbackLeft <= 0) {
        sl.fallbackLeft = 0;
        sl.itemId = 'pinhaofan';
        sl.state = 'ready';
        sl.cdLeft = 0;
        sl.cdTotal = 0;
        sl.loadedAt = 0;
        readyTriggered = true;
      }
    }
  }
  if (readyTriggered && kg.alive) {
    ds(sim, 'kangaroo_locker_ready', { x: kg.pos.x, y: kg.pos.y }, kg.team, { unitId: kg.id });
  }
}

function kgAutoLoadFromLocker(sim, kg) {
  if (!kgIsUnlocked(sim)) return 0;
  kgBindAllies(sim, kg);
  const h = kgEnsureState(kg);
  let loaded = 0;
  for (let i = 0; i < h._kgSlots.length; i++) {
    const sl = h._kgSlots[i];
    if (sl.state === 'ready' && sl.itemId) {
      sl.state = 'carrying';
      sl.loadedAt = sim.state.time + i * 0.0001;
      loaded++;
    }
  }
  if (loaded > 0) {
    ds(sim, 'kangaroo_locker_load', { x: kg.pos.x, y: kg.pos.y }, kg.team, { unitId: kg.id, count: loaded });
    kgSyncUnitProps(sim, kg);
  }
  return loaded;
}

function kgSyncMedalBuff(sim, kg) {
  const h = kgEnsureState(kg);
  const count = Math.max(0, Math.floor(h._kgMedals || 0));
  if (count <= 0) return;
  Wn(sim, kg, 'kangaroo_medal', {
    duration: 1 / 0,
    stacks: count,
    maxStacks: 999999,
    value: count,
    sourceId: kg.id,
    key: 'kangaroo_medal',
    merge: 'replace',
  });
  const bf = Dh(kg, 'kangaroo_medal', 'kangaroo_medal');
  if (bf) {
    bf.stacks = count;
    bf.value = count;
    bf.timeLeft = 1 / 0;
    bf.duration = 1 / 0;
  }
}

function kgAddMedal(sim, kg) {
  const h = kgEnsureState(kg);
  h._kgMedals = (h._kgMedals || 0) + 1;
  kgSyncMedalBuff(sim, kg);
  _o(sim, kg);
  ds(sim, 'kangaroo_medal_gain', { x: kg.pos.x, y: kg.pos.y }, kg.team, {
    unitId: kg.id,
    stacks: h._kgMedals,
  });
}

function kgConsumableMult(kg) {
  const h = kgEnsureState(kg);
  const base = Se.kangaroo.passive?.values?.consumableMult ?? 2.0;
  const perMedal = Se.kangaroo.skills?.s1?.values?.consumablePerMedal ?? 0.1;
  const medals = Math.max(0, Math.floor(h._kgMedals || 0));
  return base + medals * perMedal;
}

function kgDeliverSlotToAlly(sim, kg, slot, ally, fxPos = kg.pos) {
  const deliveredItem = slot?.itemId;
  if (!deliveredItem || !ally || !ally.alive) return false;
  const mult = kgConsumableMult(kg);
  const fb = kgFallbackSecForLevel(kg.level);
  slot.itemId = null;
  slot.state = 'empty';
  slot.cdLeft = 0;
  slot.cdTotal = 0;
  slot.fallbackLeft = fb;
  slot.fallbackTotal = fb;
  slot._prevFallbackLeft = undefined;
  slot.loadedAt = 0;
  applyConsumableEffect(sim, ally, kg, deliveredItem, mult);
  kgAddMedal(sim, kg);
  ds(sim, 'kangaroo_deliver', { x: fxPos.x, y: fxPos.y }, kg.team, {
    unitId: kg.id,
    targetId: ally.id,
    targetPos: { x: ally.pos.x, y: ally.pos.y },
  });
  return true;
}

function kgStealSlot(sim, kg, slot) {
  if (!slot || slot.state !== 'carrying' || !slot.itemId) return false;
  const stolenItem = slot.itemId;
  const mult = kgConsumableMult(kg);
  const fb = kgFallbackSecForLevel(kg.level);
  slot.itemId = null;
  slot.state = 'empty';
  slot.cdLeft = 0;
  slot.cdTotal = 0;
  slot.fallbackLeft = fb;
  slot.fallbackTotal = fb;
  slot._prevFallbackLeft = undefined;
  slot.loadedAt = 0;
  applyConsumableEffect(sim, kg, kg, stolenItem, mult);
  ds(sim, 'kangaroo_steal', { x: kg.pos.x, y: kg.pos.y }, kg.team, { unitId: kg.id, slotIdx: slot.slotIdx });
  return true;
}

function kgTriggerAura(sim, caster, lv) {
  const def = Se.kangaroo.skills.s1;
  const dur = Nh(def, 'auraDur', lv) || 3.0;
  const healBase = Nh(def, 'healPerSec', lv) || 50;
  const healRatio = Nh(def, 'healHpRatio', lv) || 0.02;
  const manaBase = Nh(def, 'manaPerSec', lv) || 20;
  const rad = Nh(def, 'radius', lv) || KG_AURA_RADIUS;

  const tickAura = (s, u, bf) => {
    if (!u.alive) return;
    const stepFrac = bf?.tickInterval ?? 0.5;
    const rawHp = ((bf._healBase ?? healBase) + u.stats.maxHp * (bf._healRatio ?? healRatio)) * stepFrac;
    const rawMp = (bf._manaBase ?? manaBase) * stepFrac;
    const allies = Pr(
      s,
      u.pos,
      rad,
      (v) => v.alive && v.team === u.team && v.kind === 'hero' && !v.rt?.untargetable,
    );
    for (let i = 0; i < allies.length; i++) {
      const a = allies[i];
      if (Math.hypot(a.pos.x - u.pos.x, a.pos.y - u.pos.y) > rad) continue;
      if (rawHp > 0 && a.hp < a.stats.maxHp) xS(s, u, a, rawHp, true);
      if (rawMp > 0 && a.stats.maxMana > 0 && a.mana < a.stats.maxMana) {
        a.mana = Math.min(a.stats.maxMana, a.mana + rawMp);
      }
    }
    ds(s, 'kangaroo_aura_tick', { x: u.pos.x, y: u.pos.y }, u.team, { unitId: u.id, radius: rad });
  };

  Wn(sim, caster, 'kangaroo_aura', {
    duration: dur,
    value: lv,
    sourceId: caster.id,
    key: 'kangaroo_aura',
    merge: 'replace',
    tickInterval: 0.5,
    onTick: tickAura,
  });
  const bf = Dh(caster, 'kangaroo_aura', 'kangaroo_aura');
  if (bf) {
    bf._healBase = healBase;
    bf._healRatio = healRatio;
    bf._manaBase = manaBase;
    bf.tickLeft = 0.5;
  }
}

function kgDismountRider(sim, kg) {
  const h = kgEnsureState(kg);
  const rid = h._kgRiderId;
  h._kgRiderId = -1;
  if (rid < 0) return false;
  const rider = sim.byId.get(rid);
  if (rider) {
    if (Ba(rider, 'kangaroo_riding')) Va(sim, rider, 'kangaroo_riding');
    if (Ba(rider, 'kangaroo_fly_passenger')) Va(sim, rider, 'kangaroo_fly_passenger');
    rider.kgRiding = false;
    rider.jumpZ = 0;
    rider.kgUltCam = null;
    if (rider.alive && sim.nav) {
      const wantX = kg.pos.x - Math.cos(kg.facing) * 1.1;
      const wantY = kg.pos.y - Math.sin(kg.facing) * 1.1;
      const safe = { x: kg.pos.x, y: kg.pos.y };
      sim.nav.nearestFree(wantX, wantY, rider.rt?.navR ?? 0.55, safe);
      rider.pos.x = safe.x;
      rider.pos.y = safe.y;
      ds(sim, 'kangaroo_dismount', { x: rider.pos.x, y: rider.pos.y }, kg.team, { unitId: kg.id, targetId: rider.id });
    }
  }
  return true;
}

function kgMountRider(sim, kg, ally) {
  const h = kgEnsureState(kg);
  if (h._kgRiderId >= 0 && h._kgRiderId !== ally.id) {
    kgDismountRider(sim, kg);
  }
  qj(sim, ally, KG_CLEAR_CCS);
  if (ally.rt?.dash && ally.rt.dash.mode !== 'forced') ally.rt.dash = null;
  Hl(ally);
  if (ally.h) {
    ally.h.joyOn = false;
    ally.h.atkOrder = false;
    ally.h.atkBufUntil = 0;
    ally.h.pendingCast = null;
  }
  ally.targetId = -1;
  if (Ba(ally, 'recall')) Va(sim, ally, 'recall');
  if (Ba(ally, 'skate_rush')) Va(sim, ally, 'skate_rush');

  const ovBf = Dh(kg, 'kangaroo_overload');
  if (ovBf) ovBf._hadRider = true;
  const remDur = Math.max(0.6, (ovBf?.timeLeft ?? 6.0) + 0.4);
  Wn(sim, ally, 'kangaroo_riding', {
    duration: remDur,
    sourceId: kg.id,
    key: `kangaroo_riding_${kg.id}`,
    merge: 'replace',
    onRemove(_s, u) {
      if (kg.h?._kgRiderId === u.id) kg.h._kgRiderId = -1;
      u.kgRiding = false;
    },
    onExpire(_s, u) {
      if (kg.h?._kgRiderId === u.id) kg.h._kgRiderId = -1;
      u.kgRiding = false;
    },
  });
  h._kgRiderId = ally.id;
  ally.pos.x = kg.pos.x - Math.cos(kg.facing) * 0.92;
  ally.pos.y = kg.pos.y - Math.sin(kg.facing) * 0.92;
  ally.facing = kg.facing;
  ally.kgRiding = true;
  ds(sim, 'kangaroo_mount', { x: ally.pos.x, y: ally.pos.y }, kg.team, { unitId: kg.id, targetId: ally.id });
  return true;
}

function kgSyncRiderPosition(sim, kg) {
  const h = kgEnsureState(kg);
  if (h._kgRiderId < 0) return;
  const rider = sim.byId.get(h._kgRiderId);
  if (!rider || !rider.alive || !Ba(rider, 'kangaroo_riding') || isKangarooSuppressed(rider)) {
    kgDismountRider(sim, kg);
    return;
  }
  if (!kg.alive || (!Ba(kg, 'kangaroo_overload') && !h._kgUlt?.active)) {
    kgDismountRider(sim, kg);
    return;
  }
  const rx = kg.pos.x - Math.cos(kg.facing) * 0.92;
  const ry = kg.pos.y - Math.sin(kg.facing) * 0.92;
  rider.pos.x = rx;
  rider.pos.y = ry;
  rider.prevPos.x = rx;
  rider.prevPos.y = ry;
  rider.facing = kg.facing;
  rider.jumpZ = kg.jumpZ || 0;
  rider.kgUltCam = kg.kgUltCam || null;
}

function kgHasTeammateOrder(sim, kg, targetId = -1) {
  const h = kgEnsureState(kg);
  for (let i = 0; i < h._kgSlots.length; i++) {
    const slot = h._kgSlots[i];
    if (slot.isSelfFallback || slot.state !== 'carrying' || slot.ownerId < 0) continue;
    if (targetId >= 0 && slot.ownerId !== targetId) continue;
    const ally = sim.byId.get(slot.ownerId);
    if (ally && ally.team === kg.team && ally.alive) return { slot, ally };
  }
  return null;
}

function kgExtendOverloadForUlt(sim, kg, minLeft) {
  const ovBf = Dh(kg, 'kangaroo_overload');
  if (ovBf && ovBf.timeLeft < minLeft) {
    ovBf.timeLeft = minLeft;
    ovBf.duration = Math.max(ovBf.duration || minLeft, minLeft);
  }
  const rid = kg.h?._kgRiderId ?? -1;
  if (rid >= 0) {
    const rider = sim.byId.get(rid);
    const rdBf = rider ? Dh(rider, 'kangaroo_riding') : null;
    if (rdBf && rdBf.timeLeft < minLeft) {
      rdBf.timeLeft = minLeft;
      rdBf.duration = Math.max(rdBf.duration || minLeft, minLeft);
    }
  }
}

function kgCancelUltChannel(sim, kg, force = false) {
  const st = kg.h?._kgUlt;
  if (st && st.phase === 'flying' && !force) return;
  if (kg.h?._kgUlt) {
    kg.h._kgUlt.active = false;
    kg.h._kgUlt = null;
  }
  if (Ba(kg, 'kangaroo_ult_chan')) Va(sim, kg, 'kangaroo_ult_chan');
  if (Ba(kg, 'kangaroo_ult_fly')) Va(sim, kg, 'kangaroo_ult_fly');
  kg.chargeBar = null;
  kg.jumpZ = 0;
  kg.kgUltCam = null;
  const rid = kg.h?._kgRiderId ?? -1;
  if (rid >= 0) {
    const rider = sim.byId.get(rid);
    if (rider) {
      if (Ba(rider, 'kangaroo_fly_passenger')) Va(sim, rider, 'kangaroo_fly_passenger');
      rider.jumpZ = 0;
      rider.kgUltCam = null;
    }
  }
}

function kgResolveUltDest(sim, kg, st) {
  const h = kgEnsureState(kg);
  if (st.mode === 'recall') {
    const home = sim.map?.bases?.[kg.team]?.fountain || h.spawn || { x: kg.pos.x, y: kg.pos.y };
    const dst = { x: home.x, y: home.y };
    if (sim.nav) sim.nav.nearestFree(home.x, home.y, kg.rt?.navR ?? 0.65, dst);
    return dst;
  }
  const ally = st.targetAllyId >= 0 ? sim.byId.get(st.targetAllyId) : null;
  if (ally && ally.alive) {
    const refX = st.startX ?? kg.pos.x;
    const refY = st.startY ?? kg.pos.y;
    const ang = Math.atan2(ally.pos.y - refY, ally.pos.x - refX);
    const wantX = ally.pos.x - Math.cos(ang) * 1.45;
    const wantY = ally.pos.y - Math.sin(ang) * 1.45;
    const dst = { x: wantX, y: wantY };
    if (sim.nav) sim.nav.nearestFree(wantX, wantY, kg.rt?.navR ?? 0.65, dst);
    return dst;
  }
  if (typeof st.destX === 'number' && typeof st.destY === 'number') {
    const dst = { x: st.destX, y: st.destY };
    if (sim.nav) sim.nav.nearestFree(dst.x, dst.y, kg.rt?.navR ?? 0.65, dst);
    return dst;
  }
  return { x: kg.pos.x, y: kg.pos.y };
}

function kgLaunchUltFlight(sim, kg, st) {
  if (!kg.alive) {
    kgCancelUltChannel(sim, kg, true);
    return;
  }
  const h = kgEnsureState(kg);
  const dst = kgResolveUltDest(sim, kg, st);
  const sx = kg.pos.x;
  const sy = kg.pos.y;
  const dist = Math.hypot(dst.x - sx, dst.y - sy);
  const flyDur = dist < 1.8 ? 0.68 : Math.max(0.96, Math.min(2.15, 0.72 + dist * 0.013));
  const peakY = dist < 1.8 ? 6.8 : Math.max(11.5, Math.min(25.5, 9.2 + dist * 0.145));

  st.phase = 'flying';
  st.elapsed = 0;
  st.startX = sx;
  st.startY = sy;
  st.destX = dst.x;
  st.destY = dst.y;
  st.flyDur = flyDur;
  st.peakY = peakY;
  st.active = true;

  if (dist > 0.15) {
    kg.facing = Math.atan2(dst.y - sy, dst.x - sx);
  }
  if (Ba(kg, 'kangaroo_ult_chan')) Va(sim, kg, 'kangaroo_ult_chan');
  Wn(sim, kg, 'kangaroo_ult_fly', {
    duration: flyDur + 0.45,
    sourceId: kg.id,
    key: 'kangaroo_ult_fly',
    merge: 'replace',
  });
  kgExtendOverloadForUlt(sim, kg, flyDur + 0.75);

  const rider = h._kgRiderId >= 0 ? sim.byId.get(h._kgRiderId) : null;
  if (rider && rider.alive && Ba(rider, 'kangaroo_riding')) {
    Wn(sim, rider, 'kangaroo_fly_passenger', {
      duration: flyDur + 0.45,
      sourceId: kg.id,
      key: `kangaroo_fly_passenger_${kg.id}`,
      merge: 'replace',
    });
    rider.facing = kg.facing;
  }

  ds(sim, 'kangaroo_ult_launch', { x: sx, y: sy }, kg.team, {
    unitId: kg.id,
    mode: st.mode,
    destX: dst.x,
    destY: dst.y,
  });
  kgSyncUnitProps(sim, kg);
}

function kgLandUltFlight(sim, kg, st) {
  const h = kgEnsureState(kg);
  const dst = kgResolveUltDest(sim, kg, st);
  h._kgUlt = null;
  kg.chargeBar = null;
  kg.jumpZ = 0;
  kg.kgUltCam = null;
  if (Ba(kg, 'kangaroo_ult_fly')) Va(sim, kg, 'kangaroo_ult_fly');
  if (!kg.alive) return;

  const ddx = dst.x - (st.startX ?? kg.pos.x);
  const ddy = dst.y - (st.startY ?? kg.pos.y);
  if (Math.hypot(ddx, ddy) > 0.15) kg.facing = Math.atan2(ddy, ddx);
  hy(sim, kg, dst.x, dst.y);

  const rider = h._kgRiderId >= 0 ? sim.byId.get(h._kgRiderId) : null;
  if (rider) {
    if (Ba(rider, 'kangaroo_fly_passenger')) Va(sim, rider, 'kangaroo_fly_passenger');
    rider.jumpZ = 0;
    rider.kgUltCam = null;
    if (rider.alive && Ba(rider, 'kangaroo_riding')) {
      const rx = dst.x - Math.cos(kg.facing) * 0.92;
      const ry = dst.y - Math.sin(kg.facing) * 0.92;
      const rSafe = { x: rx, y: ry };
      if (sim.nav) sim.nav.nearestFree(rx, ry, rider.rt?.navR ?? 0.55, rSafe);
      hy(sim, rider, rSafe.x, rSafe.y);
      rider.facing = kg.facing;
    }
  }

  const ultLv = Math.max(1, kg.skills?.ult?.level || 1);
  const ultDef = Se.kangaroo.skills.ult;
  const impRad = Nh(ultDef, 'impactRadius', ultLv) || KG_ULT_IMPACT_RADIUS;
  const knockDur = Nh(ultDef, 'knockupDur', ultLv) || 1.0;
  const baseDmg = Nh(ultDef, 'damage', ultLv) || 240;
  const adRatio = Nh(ultDef, 'adRatio', ultLv) ?? 0.85;
  const rawDmg = baseDmg + (kg.stats?.ad || 0) * adRatio;

  const foes = Pr(
    sim,
    dst,
    impRad,
    (v) => v.alive && v.team !== kg.team && v.kind !== 'tower' && v.kind !== 'base' && !v.rt?.untargetable && !v.invulnerable,
  );
  for (let i = 0; i < foes.length; i++) {
    const foe = foes[i];
    zh(sim, kg, foe, rawDmg, 'physical');
    if (foe.alive) yS(sim, foe, knockDur, kg);
  }

  let deliveredTarget = false;
  if (st.mode === 'airdrop' && st.targetAllyId >= 0 && kgIsUnlocked(sim)) {
    const ally = sim.byId.get(st.targetAllyId);
    const slot = h._kgSlots.find((s) => !s.isSelfFallback && s.ownerId === st.targetAllyId && s.state === 'carrying' && s.itemId);
    if (ally && ally.alive && slot) {
      deliveredTarget = kgDeliverSlotToAlly(sim, kg, slot, ally, dst);
    }
  }

  ds(sim, 'kangaroo_ult_land', dst, kg.team, {
    unitId: kg.id,
    mode: st.mode,
    radius: impRad,
    hitCount: foes.length,
    deliveredTarget,
  });

  if (st.mode === 'recall') {
    kgAutoLoadFromLocker(sim, kg);
    if (kgIsUnlocked(sim) && kgHasTeammateOrder(sim, kg, -1)) {
      const win = Se.kangaroo.skills.ult.values.recastWindow || 8.0;
      Wn(sim, kg, 'kangaroo_ult_recast', {
        duration: win,
        sourceId: kg.id,
        key: 'kangaroo_ult_recast',
        merge: 'replace',
      });
    }
  }
  kgSyncUnitProps(sim, kg);
}

registerHero({
  id: 'kangaroo',
  data: {
    name: '袋鼠单王',
    title: '极速单王',
    role: 'support',
    roleName: '辅助',
    lane: 'bot',
    laneText: '辅助',
    laneSub: '上路',
    attackType: 'melee',
    difficulty: 2,
    lore: '蹬着电瓶外卖车的双拳单王。外卖柜统筹全队消耗品补给与「拼好饭」，发给队友或自己偷吃均可获得 200% 原消耗品加成并受「外卖勋章」层数增幅；一技能向周围队友批量发单并无限叠加「外卖勋章」，二技能载客强行脱控，大招火箭空投落地击飞敌军并自动送达目标外卖。',
    tips: '开局 1 分钟后解锁接单与取货。外卖柜对应 4 名队友与自己，格位空置过久会刷新「拼好饭」。回泉自动装袋后，靠近队友按 Q 可同时发货并无限叠勋章（发单高额耗蓝，注意蓝量），发给队友或点击偷吃均享 200%（随勋章递增）强化效果；大招可全图空投至携带货物对应的队友身边，落地造成物理震击与击飞并自动发单。',
    palette: {
      primary: '#ff9b26',
      secondary: '#2a180a',
      accent: '#ffe178',
      glow: '#ffd24d',
    },
    radius: 0.72,
    base: {
      hp: 3220,
      mana: 480,
      ad: 176,
      armor: 104,
      mr: 64,
      attackSpeed: 0.96,
      moveSpeed: 5.85,
      attackRange: 2.35,
      hpRegen: 10.5,
      manaRegen: 4.2,
    },
    growth: {
      hp: 280,
      mana: 100,
      ad: 11.5,
      armor: 18.5,
      mr: 8.5,
      attackSpeedPct: 0.02232,
    },
    basicAttack: {
      windup: 0.27,
      damageType: 'physical',
    },
    passive: {
      id: 'kangaroo_delivery_box',
      name: '极速外卖柜',
      brief: '开局 1 分钟解锁 5 格外卖柜；发货与偷吃均享 200%+勋章加成。',
      desc: '开局 {unlockSec} 秒后开启接单与取货。外卖柜共 {boxCap} 格，对应 4 名队友与自己：队友在泉水购买消耗品时进入 {prepSec} 秒制作，完成后回泉自动装袋；格位空置 {fallbackSec} 秒未补充消耗品时刷新 1 份「拼好饭」。发给队友的外卖与点击格位偷吃的外卖均获得原消耗品 200% 加成，且每层「外卖勋章」额外提高 10%（偷吃不叠勋章）。',
      resolveDesc(lv) {
        const fb = Math.round(kgFallbackSecForLevel(lv));
        return `开局 ${KG_UNLOCK_SEC} 秒后开启接单与取货。外卖柜共 ${KG_BOX_CAP} 格，对应 4 名队友与自己：队友在泉水购买消耗品时进入 ${KG_PREP_SEC} 秒制作，完成后回泉自动装袋；格位空置 ${fb} 秒未补充消耗品时刷新 1 份「拼好饭」。发给队友的外卖与点击格位偷吃的外卖均获得原消耗品 200% 加成，且每层「外卖勋章」额外提高 10%（偷吃不叠勋章）。`;
      },
      values: { boxCap: 5, unlockSec: 60, prepSec: 6, fallbackSec: [140, 80], stealMult: 2, consumableMult: 2 },
    },
    skills: {
      s1: {
        slot: 's1',
        id: 'kangaroo_s1',
        name: '极速发货',
        maxLevel: 6,
        tags: ['heal', 'buff'],
        cooldown: [11, 10.4, 9.8, 9.2, 8.6, 8.0],
        manaCost: [270, 287, 305, 322, 340, 357],
        castTime: 0.16,
        cast: { type: 'self', radius: 4.8 },
        brief: '向 4.8 米内队友一键发单（享 200%+勋章加成）并无限叠勋章，展开 3 秒双回补给光环。',
        desc: '展开 4.8 米补给光环持续 3 秒，每秒为周围友方英雄回复 {healPerSec} (+2% 自身最大生命) 点生命与 {manaPerSec} 点法力；同时将随身携带中对应 4.8 米内队友的外卖全部发出，令其获得原消耗品 200%（随勋章层数再提升）强化效果并每单叠加 1 层「外卖勋章」（无上限），每层永久提升 +4% 治疗效果、+36 普攻伤害、+24 护甲、+24 魔抗，并使外卖发货/偷吃加成额外提高 +10%。',
        values: {
          healPerSec: [60, 74, 88, 102, 116, 130],
          healHpRatio: 0.02,
          manaPerSec: [20, 26, 32, 38, 44, 50],
          auraDur: 3,
          radius: 4.8,
          healPerMedal: 0.04,
          aaDmgPerMedal: 36,
          armorPerMedal: 24,
          mrPerMedal: 24,
          consumablePerMedal: 0.1,
        },
      },
      s2: {
        slot: 's2',
        id: 'kangaroo_s2',
        name: '超载',
        maxLevel: 6,
        tags: ['defense', 'buff', 'mobility'],
        cooldown: [16, 15, 14, 13, 12, 11],
        manaCost: [60, 65, 70, 75, 80, 85],
        castTime: 0.14,
        cast: { type: 'self', radius: 5.2 },
        brief: '获得 2 秒 60% 爆发移速并敞开后座 6~8 秒；全程未载人返还 50% 冷却。',
        desc: '立即获得持续 {rushDur} 秒的 60% 爆发移速，并敞开后座持续 {duration} 秒。5.2 米范围内友方英雄界面出现独立上车按钮（常规眩晕、定身、减速、沉默状态下仍可点击上车并立即解除控制，压制/金身状态除外），点击后跳跃吸附于袋鼠后座随行移动，可随时再次点击下车。极速空投读条与飞跃期间自动顺延超载状态直至落地。若超载全程未载人，结束时返还本技能 50% 冷却。',
        values: {
          duration: [6.0, 6.4, 6.8, 7.2, 7.6, 8.0],
          radius: 5.2,
          rushMovePct: 0.6,
          rushDur: 2,
          refundPct: 0.5,
        },
      },
      ult: {
        slot: 'ult',
        id: 'kangaroo_ult',
        name: '极速空投',
        maxLevel: 3,
        tags: ['dash', 'channel', 'cc'],
        cooldown: [80, 70, 60],
        manaCost: [100, 115, 130],
        castTime: 0.12,
        recastBuff: 'kangaroo_ult_recast',
        cast: { type: 'self', radius: 4.8 },
        brief: '携队友货物蓄力 3 秒全图空投，落地造成物理伤害与击飞并自动发货；无货时 2 秒回泉补单并解锁二段。',
        desc: '【有队友货物时】按下大招点选外卖柜中的队友格位，蓄力 3 秒后携后座友军飞跃至该队友身边重砸落地，对 4.8 米范围内敌军造成 {damage} (+{adRatio%} 攻击力) 点物理伤害并击飞 {knockupDur} 秒，同时自动向目标队友发放对应外卖。\n【无队友货物时】蓄力 2 秒飞回己方泉水（落地同样触发震击与击飞）并自动装填订单，回泉后短时间内可释放二段大招全图空投。',
        values: {
          dropChannel: 3.0,
          recallChannel: 2.0,
          recastWindow: 8.0,
          impactRadius: 4.8,
          damage: [240, 360, 480],
          adRatio: 0.85,
          knockupDur: [1.0, 1.15, 1.3],
        },
      },
    },
  },

  builds: [
    {
      name: '全图飙车救援流',
      desc: '拉满移速、冷却与护保光环，极速赶单接应核心脱控撤离。',
      items: ['begging_bowl', 'roller_shoes', 'e_bike', 'first_aid_kit', 'airbag', 'riot_armor'],
    },
    {
      name: '前排抗压铁骑流',
      desc: '高双抗大血条顶在最前面吃控制，高额生命进一步放大一技能 2% 治疗光环。',
      items: ['rain_boots', 'big_quilt', 'fire_hydrant', 'riot_armor', 'big_whistle', 'defibrillator'],
    },
    {
      name: '双拳压制续航流',
      desc: '利用前期高基础物攻与外卖 200%+勋章加成在边路/游走强行换血接管节奏。',
      items: ['liberation_shoes', 'wild_dog_milk', 'police_baton', 'fire_hydrant', 'airbag', 'big_quilt'],
    },
  ],

  levelOrder: ['ult', 's1', 's2'],

  vfxPalette: {
    glow: '#ff9b26',
    hot: '#ffe178',
    deep: '#b84e08',
    accent: '#36e690',
    dark: '#2a180a',
  },

  radar: { survive: 8.6, damage: 6.0, control: 7.4, mobility: 9.2, ease: 6.2 },

  codex: {
    dmgType: 'phys',
    one: '帮全队统筹外卖补给、载人脱控并全图震击空投的骑手辅助。',
    why: '外卖柜对应全队 5 人并定时保底刷新「拼好饭」，发给队友或点击格位偷吃均享 200% 原消耗品加成并随勋章层数继续放大，1 技能批量发货叠加无限「外卖勋章」并展开双回光环，2 技能供队友带控上车脱控，大招全图空投落地砸飞敌阵并自动发货。',
    tags: ['全图空投', '落地击飞', '救人脱控', '双倍补给'],
    tips: '留意外卖柜各格制作与拼好饭倒计时：对拼换血可直接偷吃保底拼好饭，前期多接单叠勋章把发货和偷吃倍率顶满，救人开团先 2 接人再用大招空投砸飞敌军并自动发单。',
  },

  kart: {
    id: 'kangaroo',
    kit: 'kangaroo',
    native: true,
    name: '袋鼠单王',
  },

  icons: {
    passive: () =>
      dn(
        Rs('kangaroo'),
        je('gw', '#ffe178', 0.9) +
          fn('kbox', 10, 22, 42, 52, [
            [0, '#ffd15c'],
            [0.45, '#ff9b26'],
            [1, '#9c3c04'],
          ]) +
          fn('kside', 36, 20, 50, 48, [
            [0, '#c7590c'],
            [1, '#581f03'],
          ]) +
          fn('klid', 10, 10, 42, 23, [
            [0, '#fffaf0'],
            [0.55, '#ffe7ad'],
            [1, '#dfad5d'],
          ]) +
          fn('kear', 15, 7, 30, 19, [
            [0, '#ffe89c'],
            [0.55, '#ff9b26'],
            [1, '#8c3504'],
          ]) +
          fn('ktkt', 37, 25, 54, 49, [
            [0, '#ffffff'],
            [0.6, '#fff2cf'],
            [1, '#ffd070'],
          ]) +
          fn('kstm', 0, 24, 0, 6, [
            [0, '#ffe178', 0.92],
            [0.55, '#fff6dc', 0.72],
            [1, '#ffffff', 0],
          ]),
        We('gw', 31, 33, 24) +
          // 掀开后倾的保温箱顶盖（背板 -> 袋鼠双耳顶徽）
          `<path d="M9 17.5L35 12L45 16L17 22Z" fill="url(#@klid)" stroke="${xe}" stroke-width="1.5" stroke-linejoin="round"/>` +
          `<path d="M16 16.5L14.5 9L20 14L24 8L25.5 15.2Z" fill="url(#@kear)" stroke="${xe}" stroke-width="1.2" stroke-linejoin="round"/>` +
          // 深色保温内胆腔体 + 坐于其中的热腾腾「拼好饭」碗
          `<path d="M11 25.5L17 22L45 16L47 26.5L36 23Z" fill="#3a1904" stroke="${xe}" stroke-width="1.3" stroke-linejoin="round"/>` +
          `<path d="M19 23.5Q27.5 16.5 36.5 21.5L34.5 25.5L21 26Z" fill="#fffaf0" stroke="${xe}" stroke-width="1.3" stroke-linejoin="round"/>` +
          `<ellipse cx="27.5" cy="19.5" rx="5.2" ry="2.4" fill="#ffe8b0" stroke="${xe}" stroke-width="1"/>` +
          `<circle cx="28.5" cy="19" r="1.8" fill="#ff8f1c"/>` +
          `<circle cx="24" cy="19.6" r="1.1" fill="#36e690"/>` +
          `<path d="M22.5 16.5Q20.5 12.5 23.5 9.5Q25.5 7.5 24 5.5M30.5 16Q28.5 12 31.5 9Q33.5 7 32 5" fill="none" stroke="url(#@kstm)" stroke-width="2" stroke-linecap="round"/>` +
          // 柜体阴影右侧面与正面亮橙保温箱体
          `<path d="M36 23L47 26.5V45.5L36 49.5Z" fill="url(#@kside)" stroke="${xe}" stroke-width="1.5" stroke-linejoin="round"/>` +
          `<path d="M11 25.5L36 23V49.5L13.5 46.5Q11 46 11 43Z" fill="url(#@kbox)" stroke="${xe}" stroke-width="1.6" stroke-linejoin="round"/>` +
          // 箱体反光腰线与 3D 锁扣
          `<path d="M11 32.5L36 29.8L47 32.2" fill="none" stroke="#fff4d4" stroke-width="2.2" stroke-linejoin="round"/>` +
          `<path d="M11 35L36 32.4L47 34.4" fill="none" stroke="#ffe178" stroke-width="1.1" opacity=".82"/>` +
          `<path d="M21 26.2L26.5 25.5V34.5L21 35.2Z" fill="#ffe178" stroke="${xe}" stroke-width="1.2" stroke-linejoin="round"/>` +
          `<circle cx="23.8" cy="30.4" r="1.1" fill="#6c2800"/>` +
          // 右前侧微翘锯齿外卖热敏小票 + 偷吃星芒
          `<g transform="translate(45 36) rotate(7)">` +
          `<path d="M-8 -11.5L8 -11.5V10.5L5.2 8.2L2.6 10.8L0 8.2L-2.6 10.8L-5.2 8.2L-8 10.5Z" fill="url(#@ktkt)" stroke="${xe}" stroke-width="1.4" stroke-linejoin="round"/>` +
          `<rect x="-6" y="-9.2" width="12" height="3.4" rx="1" fill="#ff9b26"/>` +
          `<path d="M-5.2 -2.6H5.2M-5.2 1.2H4.2M-5.2 4.8H2.4" stroke="#7c3000" stroke-width="1.7" stroke-linecap="round"/>` +
          `</g>` +
          `<path d="M14.5 40.5H32.5" stroke="#fff9e6" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>` +
          `<path d="${hn(49, 15, 4.6, 0.16)}" fill="#fffdf2"/>`,
      ),
    s1: () =>
      dn(
        Rs('kangaroo'),
        je('gw', '#36e690', 0.92) +
          je('g2', '#ffe178', 0.78) +
          fn('s1aur', 8, 42, 56, 42, [
            [0, '#36e690', 0.3],
            [0.5, '#a8ffd2', 0.95],
            [1, '#ffe178', 0.4],
          ]) +
          fn('s1f', 16, 22, 36, 45, [
            [0, '#ffc354'],
            [0.5, '#ff8f1c'],
            [1, '#9c3b04'],
          ]) +
          fn('s1s', 34, 21, 48, 43, [
            [0, '#c65a0b'],
            [1, '#581f02'],
          ]) +
          fn('s1t', 15, 13, 47, 26, [
            [0, '#ffffff'],
            [0.55, '#fff0c4'],
            [1, '#e5b25a'],
          ]) +
          fn('s1r', 24, 15, 39, 44, [
            [0, '#fff8d4'],
            [0.5, '#ffd044'],
            [1, '#b86808'],
          ]),
        We('gw', 32, 33, 25) +
          // 立体倾斜双回补给光环（后弧 -> 前弧包夹箱体）
          `<ellipse cx="32" cy="43.5" rx="23.5" ry="9" fill="none" stroke="url(#@s1aur)" stroke-width="2.8"/>` +
          `<ellipse cx="32" cy="43.5" rx="16.5" ry="5.8" fill="none" stroke="#a8ffd2" stroke-width="1.3" stroke-dasharray="5 3" opacity=".82"/>` +
          `<path d="M12 41Q9 27 19 16M52 41Q55 27 45 16" fill="none" stroke="#36e690" stroke-width="2.2" stroke-linecap="round" opacity=".82"/>` +
          `<path d="M13 38Q11 26 20 18M51 38Q53 26 44 18" fill="none" stroke="#a8ffd2" stroke-width="1.1" stroke-linecap="round"/>` +
          // 3D 等距橙金外卖箱本体 + 侧面阴影
          `<path d="M35 26.5L47 22.5V39.5L35 44.5Z" fill="url(#@s1s)" stroke="${xe}" stroke-width="1.5" stroke-linejoin="round"/>` +
          `<path d="M17 22.5L35 26.5V44.5L17 39.5Z" fill="url(#@s1f)" stroke="${xe}" stroke-width="1.5" stroke-linejoin="round"/>` +
          // 缝隙溢出的翡翠治愈光束与微掀顶盖
          `<circle cx="32" cy="21" r="10" fill="url(#@g2)"/>` +
          `<path d="M18 22.5L32 13.5L46 22.5L35 26Z" fill="#a8ffd2" opacity=".76"/>` +
          `<path d="M15.5 19.8L32 14.5L48.5 19.8L35 24.5Z" fill="url(#@s1t)" stroke="${xe}" stroke-width="1.5" stroke-linejoin="round"/>` +
          // 十字金色束带与正面「袋鼠耳」外卖勋章扣
          `<path d="M24 24L29 25.2V42.8L24 41.4Z" fill="url(#@s1r)" stroke="${xe}" stroke-width="1.1" stroke-linejoin="round"/>` +
          `<path d="M39.5 25L43 23.8V41.1L39.5 42.5Z" fill="url(#@s1r)" stroke="${xe}" stroke-width="1.1" stroke-linejoin="round"/>` +
          `<path d="M23.5 17.2L38.5 22L41.5 20.8L26.5 16.2Z" fill="url(#@s1r)" stroke="${xe}" stroke-width="1"/>` +
          // 勋章徽记（双耳金盾）
          `<path d="M28.5 29L27.5 24.5L31 27.5H33L36.5 24.5L35.5 29Q36.8 33 32 36.2Q27.2 33 28.5 29Z" fill="#ffe178" stroke="${xe}" stroke-width="1.2" stroke-linejoin="round"/>` +
          `<path d="M47 13.5H50V10.5H52V13.5H55V15.5H52V18.5H50V15.5H47Z" fill="#a8ffd2" stroke="#0d5432" stroke-width="1.1" stroke-linejoin="round"/>` +
          `<path d="M9.5 17.5H12V15H13.8V17.5H16.2V19.3H13.8V21.8H12V19.3H9.5Z" fill="#a8ffd2" stroke="#0d5432" stroke-width="1" stroke-linejoin="round"/>` +
          `<path d="${hn(32, 12.5, 4.6, 0.16)}" fill="#fffdf2"/>`,
      ),
    s1_deliver: () =>
      dn(
        ['#36e690', '#128a52', '#052b1c'],
        je('gw', '#ffe178', 0.96) +
          fn('dlTr', 8, 50, 42, 22, [
            [0, '#36e690', 0],
            [0.45, '#a8ffd2', 0.85],
            [1, '#ffe178', 0.98],
          ]) +
          fn('dlBox', -12, -8, 10, 12, [
            [0, '#ffd052'],
            [0.45, '#ff8e1a'],
            [1, '#993702'],
          ]) +
          fn('dlSide', 6, -6, 14, 10, [
            [0, '#bf5008'],
            [1, '#581f02'],
          ]) +
          fn('dlLid', -14, -14, 14, -4, [
            [0, '#ffffff'],
            [0.55, '#fff0c4'],
            [1, '#e6b45c'],
          ]) +
          fn('dlHand', 40, 12, 60, 34, [
            [0, '#fff4cc'],
            [0.48, '#ffd048'],
            [1, '#b8680a'],
          ]),
        We('gw', 34, 29, 25) +
          // 疾飞抛物线翡翠金辉尾迹 + 速度斜线
          `<path d="M6 48Q20 42 36 27L31 20Q16 33 6 48Z" fill="url(#@dlTr)"/>` +
          `<path d="M8 45Q22 36 35 23" fill="none" stroke="#fffdf2" stroke-width="2" stroke-linecap="round" opacity=".9"/>` +
          `<path d="M9 36L19 29M14 51L24 43" stroke="#a8ffd2" stroke-width="2.2" stroke-linecap="round" opacity=".88"/>` +
          // 飞出的 3D 立体外卖餐盒（倾斜破空角）
          `<g transform="translate(27 31) rotate(-22)">` +
          `<path d="M6 -5L13 -8.5V6L6 10Z" fill="url(#@dlSide)" stroke="${xe}" stroke-width="1.4" stroke-linejoin="round"/>` +
          `<path d="M-11 -7L6 -5V10L-11 7.5Z" fill="url(#@dlBox)" stroke="${xe}" stroke-width="1.5" stroke-linejoin="round"/>` +
          `<path d="M-13 -9.5L-5 -13.2L14 -10.2L6 -6.2Z" fill="url(#@dlLid)" stroke="${xe}" stroke-width="1.4" stroke-linejoin="round"/>` +
          `<path d="M-13 -9.5L6 -6.2V-4L-13 -7.2Z" fill="#ffd98a" stroke="${xe}" stroke-width="1.2" stroke-linejoin="round"/>` +
          `<path d="M-4 -11.5L1 -12.5L4 -6L4 9.5L-1 8.8L-1 -6.8Z" fill="#ffe178" stroke="${xe}" stroke-width="1.1" stroke-linejoin="round"/>` +
          `<path d="M-4 -11.8Q0 -17 5 -11" fill="none" stroke="#ffe178" stroke-width="2.2" stroke-linecap="round"/>` +
          `</g>` +
          // 右上角接应的队友装甲手掌（立体护手+张开五指迎住餐盒）
          `<g>` +
          `<path d="M61 11L50 15.5L43 13Q40.5 14 42 17L47 21L41 24Q40 27 43 27.5L49 26L46 31Q47.5 33.5 50 32L56 26.5L61 23Z" fill="url(#@dlHand)" stroke="${xe}" stroke-width="1.5" stroke-linejoin="round"/>` +
          `<path d="M47 19L53 16M48 24L54 22" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity=".75"/>` +
          `</g>` +
          // 盒与手相接瞬间的签收星爆
          `<path d="${hn(40, 21, 5.8, 0.14)}" fill="#fffdf2"/>` +
          `<circle cx="40" cy="21" r="2.1" fill="#ffe178"/>` +
          `<path d="${hn(18, 21, 3.2, 0.16)}" fill="#a8ffd2"/>`,
      ),
    s2: () =>
      dn(
        Rs('kangaroo'),
        je('gw', '#64d6ff', 0.94) +
          fn('s2nit', 6, 48, 30, 34, [
            [0, '#ff9b26', 0],
            [0.35, '#36e690', 0.88],
            [0.72, '#64d6ff', 0.98],
            [1, '#ffffff', 1],
          ]) +
          fn('s2f', 22, 24, 54, 44, [
            [0, '#ffe074'],
            [0.5, '#ff9b26'],
            [1, '#9c3c04'],
          ]) +
          fn('s2seat', 22, 19, 46, 32, [
            [0, '#d8f7ff'],
            [0.45, '#54cfff'],
            [1, '#0e5890'],
          ]) +
          fn('s2arc', 34, 8, 38, 26, [
            [0, '#ffe178', 0],
            [0.5, '#ffffff', 0.95],
            [1, '#64d6ff', 1],
          ]),
        We('gw', 33, 33, 24) +
          // 左下喷射氮气加速焰（体现 2 秒 60% 爆发移速）
          `<path d="M27 38L7 44L17 45L6 52L22 48L14 55L30 43Z" fill="url(#@s2nit)"/>` +
          `<path d="M26 40L13 48L28 42Z" fill="#ffffff"/>` +
          `<path d="M8 31H19M10 24H18" stroke="#64d6ff" stroke-width="2.1" stroke-linecap="round" opacity=".82"/>` +
          // 翘头疾驰的后车轮、避震与排气管
          `<circle cx="32" cy="46" r="9.5" fill="#1b2232" stroke="${xe}" stroke-width="1.8"/>` +
          `<circle cx="32" cy="46" r="5.2" fill="#3a4b68" stroke="#64d6ff" stroke-width="1.5"/>` +
          `<circle cx="32" cy="46" r="2" fill="#ffe178"/>` +
          `<path d="M20 44.5A13 13 0 0 0 38 56" fill="none" stroke="#64d6ff" stroke-width="2" stroke-linecap="round" stroke-dasharray="6 4"/>` +
          `<path d="M25 38L31 35L33 38L26 41Z" fill="#b8c4d8" stroke="${xe}" stroke-width="1.2" stroke-linejoin="round"/>` +
          // 袋鼠电驴橙金车尾装甲与敞开护栏
          `<path d="M21 31Q33 26 51 28L55 34Q48 41 34 40L24 38Z" fill="url(#@s2f)" stroke="${xe}" stroke-width="1.5" stroke-linejoin="round"/>` +
          `<path d="M27 33.5H49" stroke="#fff4d4" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>` +
          // 敞开的青蓝软包后座 + 金属双扶手
          `<path d="M25 27Q36 22 47 25L49 29.5Q37 31 24 29.5Z" fill="url(#@s2seat)" stroke="${xe}" stroke-width="1.5" stroke-linejoin="round"/>` +
          `<path d="M27 25.5Q36 23.5 45 25.5" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" opacity=".75"/>` +
          `<path d="M46 25L51 20Q53 20 53 23L49 29" fill="none" stroke="#dce6f4" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
          // 上方友军跃入解控弧线 + 崩断的紫黑控制锁链
          `<path d="M16 14Q30 7 37 22" fill="none" stroke="url(#@s2arc)" stroke-width="3" stroke-linecap="round"/>` +
          `<path d="M33 20L37.5 23.5L39.5 17.8" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="M44 12A3.2 2.2 -30 1 1 48 15M51 16A3.2 2.2 -30 1 1 55 19" fill="none" stroke="#ff9bff" stroke-width="2" stroke-linecap="round"/>` +
          `<path d="${hn(49.5, 14.5, 4, 0.16)}" fill="#fffdf2"/>`,
      ),
    ult: () =>
      dn(
        Rs('kangaroo', true),
        je('gw', '#ffcf40', 0.98) +
          fn('uJet', 18, 6, 36, 30, [
            [0, '#ffffff', 1],
            [0.35, '#ffe178', 0.95],
            [0.75, '#ff7714', 0.9],
            [1, '#b82500', 0],
          ]) +
          fn('uBox', 18, 16, 44, 34, [
            [0, '#ffd45c'],
            [0.5, '#ff8e1a'],
            [1, '#9c3a04'],
          ]) +
          fn('uHelm', 22, 16, 44, 38, [
            [0, '#fff7bf'],
            [0.45, '#ffbe30'],
            [1, '#c75708'],
          ]) +
          fn('uVis', 26, 26, 44, 36, [
            [0, '#4f6588'],
            [0.55, '#192236'],
            [1, '#080c16'],
          ]) +
          fn('uFist', 30, 34, 48, 49, [
            [0, '#ff8d4a'],
            [0.5, '#e8431a'],
            [1, '#7a1704'],
          ]),
        We('gw', 32, 33, 26) +
          // 地面震撼冲击裂纹圈与飞溅碎石
          `<ellipse cx="32" cy="51" rx="24" ry="6.8" fill="none" stroke="#ffe178" stroke-width="2.4" opacity=".92"/>` +
          `<ellipse cx="32" cy="51" rx="15" ry="4" fill="#ff9b26" fill-opacity=".28" stroke="#fff4d4" stroke-width="1.2"/>` +
          `<path d="M32 51L17 48L9 53M32 51L23 57L14 59M32 51L47 48L55 53M32 51L41 57L50 59" fill="none" stroke="#ffe178" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>` +
          // 背后双管火箭助推器与倒喷烈焰
          `<path d="M18 28L12 10L24 22L32 7L40 22L52 10L46 28Z" fill="url(#@uJet)"/>` +
          `<path d="M19 19L15 26H22Z" fill="#a8b8cf" stroke="${xe}" stroke-width="1.2" stroke-linejoin="round"/>` +
          `<path d="M45 19L42 26H49Z" fill="#a8b8cf" stroke="${xe}" stroke-width="1.2" stroke-linejoin="round"/>` +
          // 背负的橙金保温外卖大箱
          `<path d="M18 23H46L44 37H20Z" fill="url(#@uBox)" stroke="${xe}" stroke-width="1.4" stroke-linejoin="round"/>` +
          `<path d="M18 25H46" stroke="#fff4d4" stroke-width="2"/>` +
          // 袋鼠单王戴头盔俯冲特写：竖起双耳 + 亮黄头盔 + 护目镜 + 鼻嘴轮廓 + 凶悍重拳下砸
          `<path d="M23 23L19 9L27 18Z" fill="#ff9c38" stroke="${xe}" stroke-width="1.4" stroke-linejoin="round"/>` +
          `<path d="M22.5 19L21 12.5L25 17.5Z" fill="#ffe4ad"/>` +
          `<path d="M41 23L45 9L37 18Z" fill="#ff9c38" stroke="${xe}" stroke-width="1.4" stroke-linejoin="round"/>` +
          `<path d="M41.5 19L43 12.5L39 17.5Z" fill="#ffe4ad"/>` +
          `<path d="M20 29Q20 17 32 17Q44 17 44 29L42 36Q32 40 22 36Z" fill="url(#@uHelm)" stroke="${xe}" stroke-width="1.6" stroke-linejoin="round"/>` +
          `<path d="M30.5 17.5H33.5V25H30.5Z" fill="#fff8d6"/>` +
          // 反光护目镜 + 锐利眼芒
          `<path d="M23 26Q32 23 41 26L40 32.5Q32 34.8 24 32.5Z" fill="url(#@uVis)" stroke="${xe}" stroke-width="1.3" stroke-linejoin="round"/>` +
          `<path d="M25 27.3L30 26.7L27 31.2Z" fill="#a8e8ff" opacity=".82"/>` +
          `<path d="M26 30.2L30 30.8M38 30.2L34 30.8" stroke="#ffe178" stroke-width="1.6" stroke-linecap="round"/>` +
          // 袋鼠吻部 + 砸向地面的红色大拳套（带指节压痕与腕带）
          `<path d="M28 33.5H36L34.5 37H29.5Z" fill="#ffe0a3" stroke="${xe}" stroke-width="1"/>` +
          `<path d="M31 34.5H33" stroke="${xe}" stroke-width="1.4" stroke-linecap="round"/>` +
          `<path d="M24 37.5Q32 35 40 37.5L42 46Q32 50 22 46Z" fill="url(#@uFist)" stroke="${xe}" stroke-width="1.6" stroke-linejoin="round"/>` +
          `<path d="M25 40.5H39M28 45V48M32 45.5V48.5M36 45V48" stroke="#ffe178" stroke-width="1.5" stroke-linecap="round"/>` +
          `<path d="${hn(32, 50.5, 5.5, 0.14)}" fill="#fffdf2"/>`,
      ),
    ult_recall: () =>
      dn(
        ['#2874db', '#11418f', '#07183d'],
        je('gw', '#64d6ff', 0.96) +
          fn('urBeam', 32, 54, 32, 8, [
            [0, '#36e690', 0.1],
            [0.45, '#64d6ff', 0.72],
            [0.85, '#ffffff', 0.95],
            [1, '#ffffff', 0],
          ]) +
          fn('urBox', 20, 22, 44, 42, [
            [0, '#fff2b2'],
            [0.5, '#ffb12d'],
            [1, '#9c4506'],
          ]) +
          fn('urJet', 32, 36, 32, 55, [
            [0, '#ffffff', 1],
            [0.45, '#8af0ff', 0.92],
            [1, '#2678ff', 0],
          ]),
        We('gw', 32, 31, 25) +
          // 泉水双层蓝色传送法阵 + 垂直升空光柱
          `<ellipse cx="32" cy="51" rx="22" ry="6" fill="none" stroke="#64d6ff" stroke-width="2.2" opacity=".88"/>` +
          `<ellipse cx="32" cy="51" rx="14" ry="3.5" fill="none" stroke="#a8ffd2" stroke-width="1.4" stroke-dasharray="4 3"/>` +
          `<path d="M21 52L26 10H38L43 52Z" fill="url(#@urBeam)" opacity=".55"/>` +
          // 升空翼流与火箭下喷蓝白尾焰
          `<path d="M23 36L19 53L28 43L32 56L36 43L45 53L41 36Z" fill="url(#@urJet)"/>` +
          `<path d="M13 38V24M10 28L13 23L16 28M51 38V24M48 28L51 23L54 28" fill="none" stroke="#a8ffd2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` +
          // 两侧火箭推进喷口 + 中央敞开补单的袋鼠耳保温背包
          `<path d="M18 30L22 25V37L17 37Z" fill="#a8c6e8" stroke="${xe}" stroke-width="1.2" stroke-linejoin="round"/>` +
          `<path d="M46 30L42 25V37L47 37Z" fill="#a8c6e8" stroke="${xe}" stroke-width="1.2" stroke-linejoin="round"/>` +
          `<path d="M22 24H42L44 38Q32 42 20 38Z" fill="url(#@urBox)" stroke="${xe}" stroke-width="1.5" stroke-linejoin="round"/>` +
          `<path d="M21 24L24 19H40L43 24Z" fill="#fff4d4" stroke="${xe}" stroke-width="1.4" stroke-linejoin="round"/>` +
          `<path d="M24.5 19.5L23.5 13L28.5 17.5H35.5L40.5 13L39.5 19.5Z" fill="#ffe178" stroke="${xe}" stroke-width="1.2" stroke-linejoin="round"/>` +
          `<path d="M24 30H40" stroke="#783000" stroke-width="2" stroke-linecap="round"/>` +
          // 泉水补货加号徽记 + 顶部召唤星芒
          `<path d="M29.5 32.5H34.5V35.5H29.5Z" fill="#fff4d4"/>` +
          `<path d="M30.8 25.5H33.2V28.2H36V30.6H33.2V33.2H30.8V30.6H28V28.2H30.8Z" fill="#36e690" stroke="${xe}" stroke-width="1" stroke-linejoin="round"/>` +
          `<path d="${hn(32, 11, 5.2, 0.15)}" fill="#fffdf2"/>`,
      ),
  },

  sfx: {
    lib: {
      // ── 普攻挥拳：皮质拳套甩空破风 + 拳腕绷带抽响 + 袋鼠蓄力弹簧尾音 ──
      atk_kangaroo_swing: At(
        '普攻',
        '袋鼠单王·重拳挥风',
        (n) => {
          const sat = n.drive(1.55);
          const whip = n.filt('bandpass', 780, 1.5, sat);
          n.ramp(whip.frequency, [
            [0, 620],
            [0.055, 2550],
            [0.14, 720],
          ]);
          n.noise({ k: 'pink', a: 0.002, d: 0.13, g: 0.62, to: whip });
          n.fm({ w: 'triangle', f: 220, f1: 480, ft: 0.045, ratio: 1.75, idx: 1.6, idx1: 0.15, a: 0.002, d: 0.085, g: 0.42, to: sat });
          n.osc({ w: 'triangle', f: 215, f1: 98, ft: 0.11, a: 0.003, d: 0.11, g: 0.44, to: sat });
        },
        { loud: -13.5, len: 0.16, gap: 0.05, poly: 3, prio: 2, jitter: 0.07, rev: 0.12 },
      ),
      // ── 普攻命中：重型拳套灌胸闷击 + 皮革脆裂 + 弹袋微型回弹 ──
      atk_kangaroo_hit: At(
        '普攻',
        '袋鼠单王·重拳闷击',
        (n) => {
          const sat = n.drive(2.35);
          n.osc({ w: 'sine', f: 148, f1: 44, ft: 0.085, a: 0.001, d: 0.145, g: 0.85, to: sat });
          n.osc({ w: 'triangle', f: 320, f1: 86, ft: 0.065, a: 0.001, d: 0.11, g: 0.68, to: sat });
          n.noise({ k: 'white', flt: 'bandpass', fc: 2650, fc1: 880, fct: 0.055, q: 1.85, a: 0.001, d: 0.06, g: 0.54, to: sat });
          n.fm({ w: 'sine', f: 420, f1: 680, ft: 0.025, ratio: 1.45, idx: 1.4, idx1: 0.2, t: 0.012, a: 0.002, d: 0.048, g: 0.24, to: sat });
        },
        { loud: -11, len: 0.17, gap: 0.04, poly: 4, prio: 2, jitter: 0.06, rev: 0.14 },
      ),
      // ── 被动外卖柜完成制作：热敏小票撕纸嗤啦 + 经典外卖APP「叮咚！新单」双音铃 ──
      fx_kangaroo_locker_ready: At(
        '技能特效',
        '袋鼠单王·外卖柜出餐叮咚',
        (n) => {
          const bus = n.gain(0.95);
          n.noise({ k: 'white', flt: 'bandpass', fc: 2800, fc1: 5200, fct: 0.045, q: 2.6, a: 0.002, d: 0.048, g: 0.34, to: bus });
          // 叮 (C6 = 1046.5) -> 咚 (G6 = 1567.98)
          const notes = [1046.5, 1567.98];
          for (let k = 0; k < notes.length; k++) {
            const t0 = 0.032 + k * 0.095;
            const f = notes[k];
            n.osc({ w: 'triangle', f, t: t0, a: 0.002, d: 0.19 + k * 0.06, g: 0.42, to: bus });
            n.ring(f, [1, 2.0, 3.01], { t: t0, a: 0.002, d: 0.16 + k * 0.05, g: 0.22, to: bus });
          }
        },
        { loud: -13, len: 0.34, gap: 0.12, poly: 2, prio: 2, jitter: 0.02, rev: 0.22 },
      ),
      // ── 被动回泉装袋：保温箱拉链刷刷合上 + 卡扣咔哒 + 装车就绪三连音 ──
      fx_kangaroo_locker_load: At(
        '技能特效',
        '袋鼠单王·回泉装单拉链咔哒',
        (n) => {
          const sat = n.drive(1.35);
          n.scatter(6, 0, 0.065, (t, idx) =>
            n.noise({
              k: 'white',
              flt: 'bandpass',
              fc: 2100 + idx * 420,
              q: 3.4,
              t,
              a: 0.001,
              d: 0.014,
              g: 0.28,
              to: sat,
            }),
          );
          n.fm({ w: 'triangle', f: 380, f1: 145, ft: 0.035, ratio: 1.9, idx: 2.1, idx1: 0.2, t: 0.068, a: 0.001, d: 0.05, g: 0.45, to: sat });
          const notes = [783.99, 987.77, 1174.66, 1567.98];
          for (let k = 0; k < notes.length; k++) {
            const t0 = 0.08 + k * 0.035;
            n.osc({ w: 'triangle', f: notes[k], t: t0, a: 0.002, d: 0.16 + k * 0.02, g: 0.28, to: sat });
            n.osc({ w: 'sine', f: notes[k] * 2, t: t0, a: 0.002, d: 0.1, g: 0.12, to: sat });
          }
        },
        { loud: -11.5, len: 0.32, gap: 0.1, poly: 2, prio: 2, jitter: 0.02, rev: 0.2 },
      ),
      // ── 一技能施放：每段随机搞怪音调（弹簧弹盖「嘣啵！」+ 鸭嗓气泡滑音 + 滑稽随机哨音） ──
      cast_kangaroo_s1: At(
        '技能施放',
        '袋鼠单王·随机搞怪开箱递餐',
        (n) => {
          const sat = n.drive(1.62);
          // 1. 塑料扣弹盖（随机升降调弹簧 Boing）
          const lidF0 = n.rr(185, 440);
          const lidF1 = n.rnd() < 0.35 ? lidF0 * n.rr(0.44, 0.68) : lidF0 * n.rr(1.75, 2.95);
          n.fm({ w: 'triangle', f: lidF0, f1: lidF1, ft: n.rr(0.03, 0.058), ratio: n.rr(1.35, 2.85), idx: n.rr(1.8, 3.1), idx1: 0.15, a: 0.001, d: 0.068, g: 0.56, to: sat });
          // 2. 热餐水汽喷涌 + 鸭叫簧片滑稽颤音
          const fc0 = n.rr(650, 1450);
          const fc1 = n.rr(2000, 3900);
          n.noise({ k: 'pink', flt: 'bandpass', fc: fc0, fc1, fct: 0.14, q: n.rr(1.6, 2.8), t: 0.01, a: 0.004, d: 0.14, g: 0.4, to: sat });
          const quackF0 = n.rr(250, 720);
          const quackF1 = n.rnd() < 0.5 ? quackF0 * n.rr(1.25, 1.9) : quackF0 * n.rr(0.54, 0.82);
          n.osc({ w: 'reed', f: quackF0, f1: quackF1, ft: 0.11, vib: n.rr(52, 118), vr: n.rr(18, 36), t: 0.015, a: 0.004, d: 0.125, g: 0.32, to: sat });
          // 3. 搞怪弹性滑哨尾音（每次抽取随机音高并滑移）
          const pool = [392, 440, 493.88, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
          const chime0 = pool[Math.floor(n.rnd() * pool.length)] * n.rr(0.84, 1.32);
          const chime1 = chime0 * (n.rnd() < 0.6 ? n.rr(1.25, 1.68) : n.rr(0.58, 0.82));
          n.osc({ w: 'glass', f: chime0, f1: chime1, ft: 0.09, vib: n.rr(18, 52), vr: n.rr(12, 26), t: 0.025, a: 0.003, d: 0.145, g: 0.28, to: sat });
        },
        { loud: -11.5, len: 0.21, gap: 0.08, prio: 2, jitter: 0.14, rev: 0.18 },
      ),
      // ── 一技能光环脉冲（每0.5秒一段）：随机搞怪「啵嘤/呱嘟/嘀嘟」双回补给冒泡音 ──
      fx_kangaroo_aura_tick: At(
        '技能特效',
        '袋鼠单王·Q光环随机搞怪脉冲',
        (n) => {
          const sat = n.drive(1.45);
          const mode = n.rnd();
          if (mode < 0.4) {
            // 弹簧水泡上窜「啵嘤~」
            const f0 = n.rr(220, 490);
            const f1 = f0 * n.rr(1.9, 3.2);
            n.fm({ w: 'sine', f: f0, f1, ft: 0.075, ratio: n.rr(1.4, 2.4), idx: n.rr(1.2, 2.2), idx1: 0.1, a: 0.002, d: 0.095, g: 0.46, to: sat });
            n.osc({ w: 'glass', f: n.rr(760, 1650), f1: n.rr(980, 2200), ft: 0.06, t: 0.018, a: 0.002, d: 0.085, g: 0.22, to: sat });
          } else if (mode < 0.75) {
            // 鸭喉颤音倒滑「呱呜~」
            const f0 = n.rr(340, 740);
            const f1 = f0 * n.rr(0.45, 0.72);
            n.osc({ w: 'reed', f: f0, f1, ft: 0.09, vib: n.rr(48, 102), vr: n.rr(20, 36), a: 0.003, d: 0.11, g: 0.36, to: sat });
            n.osc({ w: 'sine', f: n.rr(900, 1560), f1: n.rr(360, 620), ft: 0.085, t: 0.01, a: 0.002, d: 0.095, g: 0.24, to: sat });
          } else {
            // 跳跃式双音打嗝「嘀-嘟！」
            const fA = n.rr(380, 980);
            const fB = fA * (n.rnd() < 0.5 ? n.rr(1.38, 2.05) : n.rr(0.48, 0.74));
            n.osc({ w: 'triangle', f: fA, a: 0.002, d: 0.05, g: 0.34, to: sat });
            n.osc({ w: 'glass', f: fB, f1: fB * n.rr(0.88, 1.18), ft: 0.055, t: 0.042, a: 0.002, d: 0.075, g: 0.3, to: sat });
          }
        },
        { loud: -17.5, len: 0.14, gap: 0.12, poly: 3, prio: 1, jitter: 0.18, rev: 0.16 },
      ),
      // ── 发货签收：变调扫码枪「嘀咻！」+ 快递抛递风声 + 随机搞怪签收滑音 ──
      fx_kangaroo_deliver: At(
        '技能特效',
        '袋鼠单王·搞怪扫码签收送达',
        (n) => {
          const bus = n.gain(0.92);
          // 1. 音调乱飞的扫码枪「嘀咻！」
          const scanF = n.rr(1420, 2750);
          const scanF1 = scanF * (n.rnd() < 0.5 ? n.rr(1.12, 1.44) : n.rr(0.68, 0.88));
          n.osc({ w: 'sine', f: scanF, f1: scanF1, ft: 0.042, a: 0.001, d: 0.052, g: 0.42, to: bus });
          n.osc({ w: 'triangle', f: scanF * 2, a: 0.001, d: 0.025, g: 0.14, to: bus });
          // 2. 快递盒递送风声 + 搞怪上下跳音签收和音
          n.noise({ k: 'pink', flt: 'bandpass', fc: n.rr(1100, 1800), fc1: n.rr(2400, 3900), fct: 0.11, q: 1.9, t: 0.015, a: 0.004, d: 0.12, g: 0.28, to: bus });
          const f1 = n.rr(460, 940);
          const f2 = f1 * (n.rnd() < 0.65 ? n.rr(1.22, 1.88) : n.rr(0.58, 0.84));
          n.osc({ w: 'triangle', f: f1, f1: f1 * n.rr(0.9, 1.15), ft: 0.07, vib: n.rr(14, 38), vr: n.rr(14, 26), t: 0.024, a: 0.002, d: 0.125, g: 0.28, to: bus });
          n.osc({ w: 'glass', f: f2, f1: f2 * n.rr(0.85, 1.25), ft: 0.08, t: 0.054, a: 0.002, d: 0.135, g: 0.26, to: bus });
        },
        { loud: -11.5, len: 0.24, gap: 0.03, poly: 4, prio: 3, jitter: 0.12, rev: 0.2 },
      ),
      // ── 荣获外卖勋章：金属挂章「咔锵」加冕 + E大调荣誉四连钟琴号角 + 金箔星闪余韵 ──
      fx_kangaroo_medal_gain: At(
        '技能特效',
        '袋鼠单王·荣获外卖勋章',
        (n) => {
          const bus = n.gain(0.98);
          const sat = n.drive(1.38, bus);
          // 1. 金属勋章卡扣扣合 + 护甲强化沉稳低频一击（t=0.045，与扫码枪错拍衔接）
          n.noise({ k: 'white', flt: 'bandpass', fc: 3400, fc1: 5800, fct: 0.04, q: 2.8, t: 0.042, a: 0.001, d: 0.036, g: 0.36, to: sat });
          n.fm({ w: 'triangle', f: 540, f1: 260, ft: 0.03, ratio: 2.15, idx: 2.3, idx1: 0.2, t: 0.044, a: 0.001, d: 0.055, g: 0.42, to: sat });
          n.osc({ w: 'sine', f: 165, f1: 78, ft: 0.075, t: 0.044, a: 0.001, d: 0.095, g: 0.44, to: sat });
          // 2. 荣誉加冕上行琶音 (E5 -> G#5 -> B5 -> E6)，镀金金属泛音叠加
          const fanfare = [659.25, 830.61, 987.77, 1318.51];
          for (let k = 0; k < fanfare.length; k++) {
            const t0 = 0.072 + k * 0.046;
            const f = fanfare[k];
            const isTop = k === fanfare.length - 1;
            n.osc({ w: 'triangle', f, t: t0, a: 0.002, d: isTop ? 0.28 : 0.16, g: isTop ? 0.36 : 0.28, to: bus });
            n.ring(f, [1, 1.498, 2.24, 3.01], { t: t0, a: 0.001, d: isTop ? 0.26 : 0.14, g: isTop ? 0.24 : 0.17, to: bus });
          }
          // 3. 金箔勋章高光闪烁 (E7 / G#7 晶铃余韵)
          n.osc({ w: 'glass', f: 2637.02, t: 0.22, a: 0.003, d: 0.22, g: 0.18, to: bus });
          n.osc({ w: 'glass', f: 3322.44, t: 0.255, a: 0.003, d: 0.2, g: 0.14, to: bus });
        },
        { loud: -9.5, len: 0.48, gap: 0.04, poly: 3, prio: 3, jitter: 0.02, rev: 0.28 },
      ),
      // ── 独处三倍偷吃：掀开餐盒盖 + 搞笑滑稽吸溜暴风干饭 + 3倍饱腹升级和弦 ──
      fx_kangaroo_steal: At(
        '技能特效',
        '袋鼠单王·掀盖三倍偷吃',
        (n) => {
          const sat = n.drive(1.75);
          // 掀餐盒塑料盖「啵！」
          n.fm({ w: 'sine', f: 240, f1: 620, ft: 0.035, ratio: 1.5, idx: 1.8, idx1: 0.1, a: 0.001, d: 0.055, g: 0.56, to: sat });
          // 滑稽吸溜汤汁声（簧片FM摆音 + 冒泡抖动）
          const slurpGain = n.gain(0.68, sat);
          n.lfo(slurpGain.gain, 28, 0.32, 0.04, 0.18, 38);
          n.osc({ w: 'reed', f: 175, f1: 520, ft: 0.14, t: 0.038, a: 0.008, d: 0.17, g: 0.54, to: slurpGain });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 1150, fc1: 2650, fct: 0.14, q: 3.1, t: 0.038, a: 0.01, d: 0.14, g: 0.42, to: sat });
          // 吞咽砸吧嘴重击
          n.osc({ w: 'triangle', f: 210, f1: 88, ft: 0.055, t: 0.18, a: 0.002, d: 0.09, g: 0.55, to: sat });
          // 三倍暴涨升调和弦 (D4-F#4-A4-D5-F#5)
          const ch = [293.66, 369.99, 440, 587.33, 739.99];
          for (let k = 0; k < ch.length; k++) {
            const t0 = 0.2 + k * 0.022;
            n.osc({ w: 'triangle', f: ch[k], t: t0, a: 0.004, d: 0.24, g: 0.26, to: sat });
          }
        },
        { loud: -10, len: 0.46, gap: 0.08, prio: 3, jitter: 0.04, rev: 0.2 },
      ),
      // ── 二技能施放：拧动电门钥匙 + 折叠后货架弹簧弹开 ──
      cast_kangaroo_s2: At(
        '技能施放',
        '袋鼠单王·拧钥匙弹开货架',
        (n) => {
          const sat = n.drive(1.45);
          n.noise({ k: 'white', flt: 'bandpass', fc: 3600, q: 3.0, a: 0.001, d: 0.022, g: 0.42, to: sat });
          n.fm({ w: 'triangle', f: 310, f1: 760, ft: 0.055, ratio: 2.1, idx: 1.9, idx1: 0.2, t: 0.012, a: 0.002, d: 0.09, g: 0.48, to: sat });
        },
        { loud: -13, len: 0.14, gap: 0.08, prio: 2, jitter: 0.04, rev: 0.12 },
      ),
      // ── 超载启动：电瓶车灵魂双响喇叭「嘀—嘀！」 + 无刷电机高扭涡轮嗡鸣拉升 ──
      fx_kangaroo_overload_on: At(
        '技能特效',
        '袋鼠单王·电瓶车双响喇叭涡轮',
        (n) => {
          const sat = n.drive(1.7);
          const hornBus = n.filt('bandpass', 1480, 1.35, sat);
          // 经典电动车双响短喇叭：「嘀！(t=0.01) 嘀！(t=0.115)」
          const hornHits = [
            { t: 0.01, d: 0.075 },
            { t: 0.115, d: 0.12 },
          ];
          for (const h of hornHits) {
            n.osc({ w: 'softsaw', f: 659.25, t: h.t, a: 0.004, d: h.d, g: 0.48, to: hornBus });
            n.osc({ w: 'triangle', f: 830.61, t: h.t, a: 0.004, d: h.d, g: 0.42, to: hornBus });
            n.osc({ w: 'reed', f: 1318.51, t: h.t, a: 0.004, d: h.d * 0.85, g: 0.22, to: hornBus });
          }
          // 高扭力无刷电驱啸叫上扫
          n.osc({ w: 'sawtooth', f: 135, f1: 520, ft: 0.28, t: 0.02, a: 0.015, d: 0.3, g: 0.34, to: sat });
          n.osc({ w: 'sine', f: 270, f1: 1040, ft: 0.28, t: 0.02, a: 0.015, d: 0.28, g: 0.28, to: sat });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 620, fc1: 2300, fct: 0.26, q: 1.9, t: 0.02, a: 0.02, d: 0.25, g: 0.3, to: sat });
        },
        { loud: -9.5, len: 0.36, gap: 0.08, prio: 3, jitter: 0.03, rev: 0.2 },
      ),
      // ── 后座上车：弹簧纵跳「Boing~」 + 安全锁扣「咔哒」 + 解控清铃 ──
      fx_kangaroo_mount: At(
        '技能特效',
        '袋鼠单王·上车扣锁解控',
        (n) => {
          const sat = n.drive(1.45);
          // 弹簧弹跳起跳
          n.osc({ w: 'sine', f: 175, f1: 560, ft: 0.11, a: 0.003, d: 0.13, g: 0.56, to: sat });
          n.osc({ w: 'triangle', f: 260, f1: 780, ft: 0.1, a: 0.004, d: 0.11, g: 0.34, to: sat });
          // 卡扣锁死
          n.noise({ k: 'white', flt: 'bandpass', fc: 3400, q: 2.8, t: 0.095, a: 0.001, d: 0.025, g: 0.44, to: sat });
          n.fm({ w: 'triangle', f: 580, f1: 210, ft: 0.035, ratio: 1.8, idx: 1.8, idx1: 0.15, t: 0.095, a: 0.001, d: 0.055, g: 0.46, to: sat });
          // 解控净化铃
          n.osc({ w: 'glass', f: 987.77, t: 0.11, a: 0.002, d: 0.18, g: 0.3, to: sat });
          n.osc({ w: 'glass', f: 1479.98, t: 0.145, a: 0.002, d: 0.2, g: 0.28, to: sat });
        },
        { loud: -10, len: 0.36, gap: 0.06, prio: 3, jitter: 0.03, rev: 0.22 },
      ),
      // ── 后座下车：轻刹车吱一声 + 轻快落地踏步 ──
      fx_kangaroo_dismount: At(
        '技能特效',
        '袋鼠单王·安全下车落地',
        (n) => {
          const sat = n.drive(1.3);
          n.osc({ w: 'sine', f: 340, f1: 115, ft: 0.075, a: 0.002, d: 0.095, g: 0.44, to: sat });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 1400, fc1: 680, fct: 0.08, q: 2.2, a: 0.002, d: 0.08, g: 0.32, to: sat });
        },
        { loud: -14, len: 0.12, gap: 0.05, prio: 1, jitter: 0.05, rev: 0.12 },
      ),
      // ── 超载空跑返还50%冷却：电瓶动能回收清脆上行回充铃 ──
      fx_kangaroo_s2_refund: At(
        '技能特效',
        '袋鼠单王·空载返还冷却回充',
        (n) => {
          const bus = n.gain(0.9);
          n.osc({ w: 'sine', f: 587.33, t: 0, a: 0.002, d: 0.08, g: 0.28, to: bus });
          n.osc({ w: 'glass', f: 880, t: 0.045, a: 0.002, d: 0.12, g: 0.3, to: bus });
          n.osc({ w: 'glass', f: 1174.66, t: 0.09, a: 0.002, d: 0.18, g: 0.28, to: bus });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 1800, fc1: 3600, fct: 0.12, q: 2.2, t: 0.01, a: 0.003, d: 0.11, g: 0.2, to: bus });
        },
        { loud: -12.5, len: 0.28, gap: 0.06, poly: 2, prio: 2, jitter: 0.04, rev: 0.2 },
      ),
      // ── 骑行电瓶车驱动声：无刷轮毂电机轻嗡 + 橡胶胎压路面滚噪（替代脚步声） ──
      fx_kangaroo_scooter_hum: At(
        '移动',
        '袋鼠单王·电瓶车骑行电机声',
        (n, turbo = 0) => {
          const dur = Math.max(1.2, n.dur || 4.0);
          const hold = Math.max(0.2, dur - 0.52);
          const env = n.gain(0.2);
          n.lfo(env.gain, turbo ? 7.5 : 4.6, turbo ? 0.022 : 0.014, 0, dur + 0.1, 1.4);
          // 1. 电动车无刷直流电机主嗡鸣（温和低频正弦 + 三角谐波）
          const motorLp = n.filt('lowpass', turbo ? 820 : 560, 1.2, env);
          n.osc({ w: 'sine', f: 68, f1: turbo ? 82 : 70, ft: 0.35, a: 0.1, h: hold, d: 0.4, g: turbo ? 0.38 : 0.3, to: motorLp });
          n.osc({ w: 'triangle', f: 136, f1: turbo ? 164 : 140, ft: 0.35, a: 0.12, h: hold, d: 0.38, g: turbo ? 0.22 : 0.16, to: motorLp });
          // 2. 标志性小电驴逆变器轻鸣（轻柔不刺耳）
          const whineLp = n.filt('bandpass', turbo ? 620 : 450, 2.2, env);
          n.osc({ w: 'sine', f: turbo ? 500 : 385, f1: turbo ? 580 : 400, ft: 0.4, vib: 8, vr: 9, vd: 0.08, a: 0.14, h: hold, d: 0.38, g: turbo ? 0.14 : 0.08, to: whineLp });
          // 3. 橡胶轮胎摩擦路面的轻柔沙沙滚噪
          n.noise({
            k: 'pink',
            flt: 'bandpass',
            fc: turbo ? 580 : 410,
            fc1: turbo ? 700 : 450,
            fct: dur * 0.6,
            q: 1.4,
            a: 0.12,
            h: hold,
            d: 0.38,
            g: turbo ? 0.32 : 0.24,
            to: env,
          });
        },
        { loud: -32.5, len: 4.0, gap: 0.08, prio: 1, jitter: 0.03, rev: 0.08 },
      ),
      // ── 大招按下瞬间：清脆机械拨片开关 + 遥测双音锁定 ──
      cast_kangaroo_ult: At(
        '技能施放',
        '袋鼠单王·火箭发射拨片锁定',
        (n) => {
          const clean = n.gain(0.55);
          n.osc({ w: 'triangle', f: 220, f1: 88, ft: 0.028, a: 0.001, d: 0.034, g: 0.34, to: clean });
          n.noise({ k: 'white', flt: 'highpass', fc: 4200, a: 0.001, d: 0.02, g: 0.18, to: clean });
          n.osc({ w: 'triangle', f: 1318.51, t: 0.015, a: 0.002, d: 0.07, g: 0.3, to: clean });
          n.osc({ w: 'sine', f: 1975.53, t: 0.068, a: 0.002, d: 0.11, g: 0.28, to: clean });
        },
        { loud: -14, len: 0.2, gap: 0.1, prio: 3, jitter: 0.02, rev: 0.12 },
      ),
      // ── 大招蓄力读条：分离干净涡轮爬升 + 高通喷气热流 + 无失真 3-2-1 遥测提示音 ──
      fx_kangaroo_ult_cast: At(
        '技能特效',
        '袋鼠单王·火箭涡轮预热倒计时',
        (n) => {
          const clean = n.gain(0.52);
          // 涡轮爬升只过温柔低通，不硬塞进 waveshaper，避免低频互调变糊
          const turbFlt = n.filt('lowpass', 360, 0.75, clean);
          n.ramp(turbFlt.frequency, [
            [0, 320],
            [1.1, 1050],
            [2.05, 2100],
          ]);
          n.osc({ w: 'sawtooth', f: 74, f1: 278, ft: 2.05, a: 0.05, d: 2.1, g: 0.26, to: turbFlt });
          n.osc({ w: 'triangle', f: 148, f1: 556, ft: 2.05, a: 0.05, d: 2.05, g: 0.18, to: turbFlt });
          // 高通切掉 360Hz 以下浑浊泥音，只保留通透喷流嘶鸣
          const airHp = n.filt('highpass', 360, 0.7, clean);
          const airBp = n.filt('bandpass', 520, 1.35, airHp);
          n.ramp(airBp.frequency, [
            [0, 520],
            [1.0, 1380],
            [2.05, 2750],
          ]);
          n.noise({ k: 'pink', a: 0.05, d: 2.1, g: 0.22, to: airBp });
          // 发射台倒计时提示音走独立干净总线，粒粒分明
          const pips = [
            { t: 0.08, f: 987.77, d: 0.08 },
            { t: 0.68, f: 1174.66, d: 0.08 },
            { t: 1.28, f: 1479.98, d: 0.085 },
            { t: 1.86, f: 1975.53, d: 0.13 },
          ];
          for (const p of pips) {
            n.osc({ w: 'triangle', f: p.f, t: p.t, a: 0.002, d: p.d, g: 0.24, to: clean });
            n.osc({ w: 'sine', f: p.f * 2, t: p.t, a: 0.002, d: p.d * 0.6, g: 0.08, to: clean });
          }
        },
        { loud: -14, len: 2.25, gap: 0.15, prio: 4, jitter: 0.02, rev: 0.16 },
      ),
      // ── 大招点火升空：低频轻饱和与清脆爆燃/尾啸分轨并联，杜绝低频顶爆压缩器 ──
      fx_kangaroo_ult_launch: At(
        '技能特效',
        '袋鼠单王·火箭满载点火冲天',
        (n) => {
          // 低频推力轨（轻微饱和塑形，快速收尾不淤积）
          const punchBus = n.drive(1.55, n.gain(0.46));
          n.osc({ w: 'sine', f: 124, f1: 36, ft: 0.18, a: 0.002, d: 0.26, g: 0.66, to: punchBus });
          n.osc({ w: 'triangle', f: 230, f1: 64, ft: 0.13, a: 0.002, d: 0.18, g: 0.36, to: punchBus });
          // 清脆点火瞬态 + 高通炽热尾焰 + 冲天哨音（完全绕开失真，保持通透）
          const clean = n.gain(0.54);
          n.noise({ k: 'white', flt: 'bandpass', fc: 3200, fc1: 920, fct: 0.09, q: 1.0, a: 0.001, d: 0.08, g: 0.16, to: clean });
          const tailHp = n.filt('highpass', 260, 0.7, clean);
          const tailLp = n.filt('lowpass', 2400, 0.8, tailHp);
          n.ramp(tailLp.frequency, [
            [0.02, 2600],
            [0.48, 640],
          ]);
          n.noise({ k: 'pink', t: 0.01, a: 0.012, d: 0.5, g: 0.34, to: tailLp });
          n.scatter(4, 0.02, 0.22, (t) =>
            n.noise({ k: 'white', flt: 'bandpass', fc: n.rr(1600, 3400), q: 1.8, t, a: 0.002, d: 0.036, g: n.rr(0.06, 0.1), to: clean }),
          );
          n.osc({ w: 'triangle', f: 245, f1: 920, ft: 0.4, t: 0.03, a: 0.02, d: 0.38, g: 0.24, to: clean });
          n.osc({ w: 'sine', f: 368, f1: 1380, ft: 0.4, t: 0.03, a: 0.02, d: 0.34, g: 0.1, to: clean });
        },
        { loud: -12.5, len: 0.62, gap: 0.12, prio: 4, jitter: 0.03, rev: 0.18, range: 45 },
      ),
      // ── 大招空投落地：紧凑拳感震地低频 + 干净碎岩瞬态 + 错峰「使命必达」明亮凯旋和弦 ──
      fx_kangaroo_ult_land: At(
        '技能特效',
        '袋鼠单王·陨星震地击飞签收',
        (n) => {
          // 1. 紧凑重击低频轨（0.16s 迅速下潜收敛，把空间留给后续清脆碎岩与和弦）
          const impactBus = n.drive(1.6, n.gain(0.46));
          n.osc({ w: 'sine', f: 104, f1: 28, ft: 0.17, a: 0.001, d: 0.28, g: 0.68, to: impactBus });
          n.osc({ w: 'triangle', f: 215, f1: 50, ft: 0.12, a: 0.001, d: 0.19, g: 0.4, to: impactBus });
          // 2. 干净中高频瞬态、碎石溅射与金属震鸣
          const clean = n.gain(0.54);
          n.noise({ k: 'white', flt: 'bandpass', fc: 2550, q: 1.05, a: 0.001, d: 0.048, g: 0.18, to: clean });
          const burstHp = n.filt('highpass', 240, 0.7, clean);
          const burstLp = n.filt('lowpass', 1850, 0.85, burstHp);
          n.ramp(burstLp.frequency, [
            [0, 1950],
            [0.24, 380],
          ]);
          n.noise({ k: 'pink', a: 0.002, d: 0.26, g: 0.34, to: burstLp });
          n.scatter(4, 0.02, 0.14, (t) =>
            n.noise({ k: 'white', flt: 'bandpass', fc: n.rr(1400, 3200), q: 1.7, t, a: 0.001, d: 0.032, g: n.rr(0.06, 0.095), to: clean }),
          );
          n.ring(420, [1, 1.5, 2.24], { t: 0.008, a: 0.002, d: 0.2, g: 0.16, to: clean });
          // 3. 等 0.13s 低频峰值回落后奏响「使命必达」明亮凯旋和弦 (C5-E5-G5-C6)
          const fanfare = [523.25, 659.25, 783.99, 1046.5];
          const fBus = n.gain(0.48);
          for (let k = 0; k < fanfare.length; k++) {
            const t0 = 0.13 + k * 0.034;
            n.osc({ w: 'triangle', f: fanfare[k], t: t0, a: 0.003, d: 0.28, g: 0.24, to: fBus });
            n.osc({ w: 'sine', f: fanfare[k] * 2, t: t0, a: 0.002, d: 0.2, g: 0.1, to: fBus });
          }
        },
        { loud: -12, len: 0.62, gap: 0.12, prio: 4, jitter: 0.03, rev: 0.19, range: 48 },
      ),
    },
    atkSwing: 'atk_kangaroo_swing',
    atkHit: 'atk_kangaroo_hit',
    fxMap: {
      kangaroo_punch_swing: false,
      kangaroo_punch_hit: false,
    },
  },

  runFx(e, _t, o, { spd }) {
    if ((o.jumpZ || 0) > 0.35) return true;
    if (spd < 1.2) return true;
    const rnd = e.rnd;
    const overload = o.buffs?.some((bf) => bf.id === 'kangaroo_overload');
    const rushing = o.buffs?.some((bf) => bf.id === 'kangaroo_s2_rush');
    if (!overload && !rushing && !rnd.chance(spd > 6.2 ? 0.72 : 0.42)) return true;

    const fac = o.facing ?? 0;
    const fx = Math.cos(fac);
    const fz = Math.sin(fac);
    const wx = e.a.x - fx * 0.7;
    const wz = e.a.z - fz * 0.7;
    const side = rnd.signed() * 0.16;

    // 后胎抓地火花与电驱流光尘
    e.particles
      .use(Mt.dust)
      .tint(rushing || overload ? KgSky : KgSmokeLight, rushing || overload ? KgAmber : KgSmokeDark)
      .spawn(
        wx + -fz * side,
        0.1,
        wz + fx * side,
        -fx * spd * 0.24 + rnd.signed() * 0.5,
        rnd.range(0.3, 0.85),
        -fz * spd * 0.24 + rnd.signed() * 0.5,
        rushing ? 0.42 : overload ? 0.36 : 0.28,
        rushing ? 0.28 : overload ? 0.24 : 0.17,
        0.34,
      );

    if (rushing || overload || spd > 6.0) {
      e.particles
        .use(Mt.spark)
        .tint(rushing || overload ? KgSky : KgAmberHot, rushing || overload ? KgAmberHot : KgMintHot)
        .spawn(
          wx + -fz * side * 0.8,
          0.18,
          wz + fx * side * 0.8,
          -fx * rnd.range(3.2, 6.0) + rnd.signed() * 1.1,
          rnd.range(0.5, 1.9),
          -fz * rnd.range(3.2, 6.0) + rnd.signed() * 1.1,
          0.26,
          rushing ? 0.2 : overload ? 0.17 : 0.12,
          0.02,
        );
      if ((rushing || overload) && rnd.chance(rushing ? 0.92 : 0.65)) {
        e.particles
          .use(Mt.streak)
          .tint(rushing ? KgAmberHot : KgSky, KgMintHot)
          .spawn(
            wx + -fz * rnd.signed() * 0.24,
            0.28,
            wz + fx * rnd.signed() * 0.24,
            -fx * (rushing ? 9.2 : 7.4),
            0.4,
            -fz * (rushing ? 9.2 : 7.4),
            0.24,
            rushing ? 0.2 : 0.16,
            0.03,
          );
      }
    }
    return true;
  },

  fx: {
    kangaroo_punch_swing(n, t) {
      const x = t.pos.x;
      const z = t.pos.y;
      const dx = t.dir?.x ?? 1;
      const dz = t.dir?.y ?? 0;
      const ang = Math.atan2(dz, dx);
      const isLeft = !!t.left;
      const rnd = n.rnd;
      n.glow
        .spawn(qe.slash, sn.slash, 0.2)
        .at(x + dx * 0.65, 1.08, z + dz * 0.65)
        .scale(1.05, 1.85)
        .rot(isLeft ? 0.28 : -0.28, -ang, isLeft ? -0.15 : 0.15)
        .color(KgAmberHot, 2.25, 0.92)
        .fade(0.01, 0.42)
        .opt(0.2, 1, 1);
      n.glow
        .spawn(qe.slash, sn.slash, 0.16)
        .at(x + dx * 0.58, 1.06, z + dz * 0.58)
        .scale(0.82, 1.45)
        .rot(isLeft ? -0.22 : 0.22, -ang, 0)
        .color(KgWhite, 1.9, 0.78)
        .fade(0.01, 0.35)
        .opt(0.2, 1, 1);
      const str = n.particles.use(Mt.streak).tint(KgAmberHot, KgMintHot);
      for (let k = 0; k < n.n(5); k++) {
        const spread = ang + rnd.signed() * 0.55;
        str.spawn(
          x + dx * 0.7,
          rnd.range(0.9, 1.3),
          z + dz * 0.7,
          Math.cos(spread) * rnd.range(5.5, 8.8),
          rnd.signed() * 1.1,
          Math.sin(spread) * rnd.range(5.5, 8.8),
          0.16,
          0.13,
          0.02,
        );
      }
    },
    kangaroo_punch_hit(n, t) {
      const x = t.pos.x;
      const z = t.pos.y;
      const dx = t.dir?.x ?? 1;
      const dz = t.dir?.y ?? 0;
      const ang = Math.atan2(dz, dx);
      const crit = !!t.crit;
      const rnd = n.rnd;
      const hot = crit ? KgAmberHot : KgMintHot;
      n.particles
        .use(Mt.hitFlash)
        .tint(KgWhite, KgAmberHot)
        .spawn(x, 1.05, z, 0, 0, 0, crit ? 0.24 : 0.18, crit ? 1.85 : 1.3, crit ? 2.6 : 1.9);
      n.glow
        .spawn(qe.shield, sn.plate, 0.2)
        .at(x - dx * 0.15, 1.05, z - dz * 0.15)
        .scale(0.55, crit ? 1.55 : 1.15)
        .rot(0, -ang, 0)
        .color(hot, crit ? 2.4 : 1.85, 0.88)
        .fade(0.02, 0.45)
        .opt(0.25, 0.18, 2);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.22)
        .at(x, 0.95, z)
        .vel(0, 0.8, 0)
        .scale(0.3, crit ? 1.8 : 1.35)
        .color(KgAmberHot, crit ? 2.3 : 1.8, 0.9)
        .fade(0.02, 0.35);
      const spk = n.particles.use(Mt.spark).tint(KgAmberHot, hot);
      const chp = n.particles.use(Mt.chip).tint(KgWhite, KgAmber);
      for (let k = 0; k < n.n(crit ? 14 : 9); k++) {
        const a = ang + rnd.signed() * 1.15;
        const spd = rnd.range(3.6, crit ? 8.2 : 6.4);
        spk.spawn(x, 1.02, z, Math.cos(a) * spd, rnd.range(1.2, 4.0), Math.sin(a) * spd, 0.28, 0.15, 0.02);
        if (k % 2 === 0) chp.spawn(x, 1.05, z, Math.cos(a) * spd * 0.9, rnd.range(1.8, 4.8), Math.sin(a) * spd * 0.9, 0.32, 0.16, 0.03);
      }
      n.light(x, z, 1.05, KgAmberHot, crit ? 5.6 : 3.8, crit ? 7.4 : 5.2, 0.16);
      if (crit) n.shake(0.11, x, z);
    },
    kangaroo_deliver(n, t) {
      const x = t.pos.x;
      const z = t.pos.y;
      const rnd = n.rnd;
      // 发单起点金绿弹盖光环
      n.glow.spawn(qe.hoop, sn.hoop, 0.24).at(x, 1.38, z).vel(0, 1.5, 0).scale(0.32, 1.25).color(KgAmberHot, 2.0, 0.9).fade(0.02, 0.24);
      n.light(x, z, 1.25, KgAmberHot, 3.8, 5.2, 0.24);

      if (t.targetPos) {
        const destX0 = t.targetPos.x;
        const destZ0 = t.targetPos.y;
        const dist0 = Math.hypot(destX0 - x, destZ0 - z);
        const flyDur = Math.max(0.28, Math.min(0.46, 0.24 + dist0 * 0.042));
        const arcPeak = Math.max(1.15, Math.min(2.35, 0.95 + dist0 * 0.28));
        const yaw0 = Math.atan2(destZ0 - z, destX0 - x);
        const trackId = t.targetId >= 0 ? t.targetId : t.unitId;

        // 实体 3D 外卖餐盒从袋鼠飞出直抵队友手心
        const box = n.glow.hold(qe.parcel, sn.plain).at(x, 1.42, z).scale(0.62, 0.62).color(KgWhite, 1.0);
        const aura = n.glow.hold(qe.sphere, sn.core).at(x, 1.42, z).scale(0.34, 0.34).color(KgAmberHot, 1.8, 0.72);
        let prevX = x;
        let prevY = 1.42;
        let prevZ = z;
        let lastTx = destX0;
        let lastTy = 1.08;
        let lastTz = destZ0;
        let moteAcc = 0;

        n.track(
          trackId,
          flyDur,
          (anc, u, dt) => {
            let tx = destX0;
            let ty = 1.08;
            let tz = destZ0;
            if (t.targetId >= 0 && anc) {
              if (n.anchors.attach?.(t.targetId, 'handR', n.v) || n.anchors.attach?.(t.targetId, 'handL', n.v)) {
                tx = n.v.x;
                ty = n.v.y;
                tz = n.v.z;
              } else {
                tx = anc.x;
                ty = anc.y + (anc.height || 1.5) * 0.62;
                tz = anc.z;
              }
            }
            lastTx = tx;
            lastTy = ty;
            lastTz = tz;

            const px = x + (tx - x) * u;
            const pz = z + (tz - z) * u;
            const py = 1.42 + (ty - 1.42) * u + Math.sin(u * Math.PI) * arcPeak;
            const sc = 0.56 + 0.16 * Math.sin(u * Math.PI);
            box.at(px, py, pz).scale(sc, sc).rot(u * 4.8, yaw0 + u * 8.4, Math.sin(u * Math.PI * 2) * 0.36);
            aura.at(px, py, pz).scale(sc * 0.64, sc * 0.64);

            n.ribbons.trace($n.energy, prevX, prevY, prevZ, px, py, pz, 0.24, KgAmberHot, KgMintHot, 0.22);
            n.ribbons.trace($n.thin, prevX, prevY + 0.04, prevZ, px, py + 0.04, pz, 0.1, KgWhite, KgSky, 0.16);
            prevX = px;
            prevY = py;
            prevZ = pz;

            moteAcc += (dt || 0.016) * 42 * (n.density || 1);
            while (moteAcc >= 1) {
              moteAcc -= 1;
              n.particles
                .use(Mt.mote)
                .tint(KgAmberHot, KgMintHot)
                .spawn(
                  px + rnd.signed() * 0.12,
                  py + rnd.signed() * 0.12,
                  pz + rnd.signed() * 0.12,
                  rnd.signed() * 0.7,
                  rnd.range(0.4, 1.3),
                  rnd.signed() * 0.7,
                  0.24,
                  0.16,
                  0.02,
                );
            }
          },
          () => {
            n.glow.release(box);
            n.glow.release(aura);
            let hx = lastTx;
            let hy = lastTy;
            let hz = lastTz;
            if (t.targetId >= 0 && (n.anchors.attach?.(t.targetId, 'handR', n.v) || n.anchors.attach?.(t.targetId, 'handL', n.v))) {
              hx = n.v.x;
              hy = n.v.y;
              hz = n.v.z;
            }
            // 飞入队友手中瞬间的签收金绿光爆
            n.glow.spawn(qe.hoop, sn.hoop, 0.34).at(hx, hy, hz).vel(0, 1.8, 0).scale(0.28, 1.55).color(KgMintHot, 2.35, 0.96).fade(0.02, 0.36);
            n.glow.spawn(qe.sphere, sn.core, 0.22).at(hx, hy, hz).scale(0.2, 0.72).color(KgAmberHot, 2.5, 0.95).fade(0.02, 0.24);
            Lr(n, hx, hz, 0.34, 2.1, 0.38, KgMintHot, 2.0, 0.88);
            n.decals.add(Xt.star, hx, hz, 1.7, 0.58).params(5, 0.45).color(KgMintHot, 2.0, 0.88).under(KgMint, 0.4);
            n.decals.add(Xt.rings, hx, hz, 2.1, 0.48).params(2, 0.22).color(KgMintHot, 1.9).under(KgAmberHot, 0.34);
            n.light(hx, hz, hy, KgMintHot, 4.8, 6.2, 0.34);
            const pls = n.particles.use(Mt.plus).tint(KgMintHot, KgMint);
            const spk = n.particles.use(Mt.spark).tint(KgMintHot, KgAmberHot);
            for (let k = 0; k < n.n(12); k++) {
              const a = (k / 12) * oe;
              pls.spawn(hx + Math.cos(a) * 0.36, hy, hz + Math.sin(a) * 0.36, Math.cos(a) * 1.1, rnd.range(1.4, 3.0), Math.sin(a) * 1.1, 0.54, 0.24, 0.04);
              spk.spawn(hx, hy, hz, Math.cos(a) * 4.2, rnd.range(1.4, 3.8), Math.sin(a) * 4.2, 0.34, 0.15, 0.02);
            }
          },
        );
      }
    },
    kangaroo_medal_gain(n, t) {
      const x = t.pos.x;
      const z = t.pos.y;
      const rnd = n.rnd;
      const stacks = Math.max(1, Math.floor(t.stacks || 1));
      const milestone = stacks % 5 === 0;

      // 1. 地面「外卖勋章」袋鼠专属微标烙印 + 金蓝荣誉扩散环
      n.decals.add(Xt.kangarooMark, x, z, milestone ? 2.85 : 2.35, 1.1).rot(0, 1).params(0.95, 0).color(KgAmberHot, 2.35, 0.96).under(KgSky, 0.55);
      n.decals.add(Xt.rings, x, z, milestone ? 3.1 : 2.55, 0.68).params(3, 0.24).color(KgAmberHot, 2.25).under(KgMintHot, 0.45);
      Lr(n, x, z, 0.38, milestone ? 3.6 : 3.05, 0.46, KgAmberHot, 2.2, 0.92);

      // 2. 头顶升起旋转金钻「外卖勋章」本体 + 爆闪星核 + 双层双防/伤害荣光环
      const medal = n.glow
        .spawn(qe.diamond, sn.core, 0.72)
        .at(x, 1.9, z)
        .vel(0, 1.75, 0)
        .scale(0.18, milestone ? 0.54 : 0.44)
        .color(KgAmberHot, 2.7, 0.98)
        .fade(0.03, 0.42);
      medal.rot(0, 0, 0).spin(0, 9.5, 0);
      n.glow
        .spawn(qe.sphere, sn.core, 0.26)
        .at(x, 2.05, z)
        .scale(0.24, milestone ? 0.85 : 0.68)
        .color(KgWhite, 2.8, 0.98)
        .fade(0.02, 0.22);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.46)
        .at(x, 1.05, z)
        .vel(0, 2.8, 0)
        .scale(0.38, milestone ? 2.15 : 1.75)
        .color(KgAmberHot, 2.35, 0.94)
        .fade(0.02, 0.44);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.4)
        .at(x, 0.72, z)
        .vel(0, 3.4, 0)
        .scale(0.45, 1.45)
        .color(KgSky, 2.1, 0.9)
        .fade(0.02, 0.38);

      // 3. 金币、八芒荣誉星与螺旋护盾微粒升腾
      const coin = n.particles.use(Mt.coin).tint(KgAmberHot, KgAmber);
      const star = n.particles.use(Mt.star8).tint(KgAmberHot, KgWhite);
      const spk = n.particles.use(Mt.spark).tint(KgAmberHot, KgSky);
      const mot = n.particles.use(Mt.mote).tint(KgSky, KgMintHot);
      const cnt = milestone ? 14 : 9;
      for (let k = 0; k < n.n(cnt); k++) {
        const a = (k / cnt) * oe + rnd.signed() * 0.24;
        coin.spawn(x, 1.45, z, Math.cos(a) * rnd.range(1.6, 3.6), rnd.range(4.2, 6.8), Math.sin(a) * rnd.range(1.6, 3.6), 0.56, 0.21, 0.08);
        star.spawn(x + Math.cos(a) * 0.35, 1.65, z + Math.sin(a) * 0.35, Math.cos(a) * 1.5, rnd.range(2.6, 4.8), Math.sin(a) * 1.5, 0.52, 0.24, 0.04);
        spk.spawn(x, 1.25, z, Math.cos(a) * 4.6, rnd.range(2.2, 4.6), Math.sin(a) * 4.6, 0.36, 0.16, 0.02);
        mot.spawn(x + Math.cos(a) * 0.65, 0.55, z + Math.sin(a) * 0.65, -Math.sin(a) * 0.8, rnd.range(2.4, 4.2), Math.cos(a) * 0.8, 0.54, 0.16, 0.03);
      }
      n.light(x, z, 1.85, KgAmberHot, milestone ? 6.8 : 5.4, milestone ? 8.8 : 7.0, 0.44);
    },
    kangaroo_aura_tick(n, t) {
      const x = t.pos.x;
      const z = t.pos.y;
      const r = t.radius ?? KG_AURA_RADIUS;
      const rnd = n.rnd;
      n.decals.add(Xt.ring, x, z, r, 0.52).params(0.09, 1).color(KgMintHot, 1.25).under(KgMint, 0.32);
      const pls = n.particles.use(Mt.plus).tint(KgMintHot, KgMint);
      const mot = n.particles.use(Mt.mote).tint(KgAmberHot, KgMintHot);
      for (let k = 0; k < n.n(6); k++) {
        const a = rnd.next() * oe;
        const rr = rnd.range(0.5, r * 0.86);
        pls.spawn(x + Math.cos(a) * rr, 0.35, z + Math.sin(a) * rr, 0, rnd.range(1.4, 2.6), 0, 0.48, 0.18, 0.03);
        mot.spawn(x + Math.cos(a) * rr * 0.7, 0.5, z + Math.sin(a) * rr * 0.7, rnd.signed() * 0.35, rnd.range(1.8, 3.2), rnd.signed() * 0.35, 0.46, 0.14, 0.02);
      }
    },
    kangaroo_steal(n, t) {
      const x = t.pos.x;
      const z = t.pos.y;
      const rnd = n.rnd;
      // 掀盖爆餐锅气 + 3倍黄金旋涡吸收
      Lr(n, x, z, 0.52, 2.6, 0.48, KgAmberHot, 2.05, 0.94);
      n.decals.add(Xt.swirl, x, z, 2.4, 0.72).params(4, -5.2).color(KgAmberHot, 2.1, 0.85).under(KgCrimson, 0.4);
      n.decals.add(Xt.star, x, z, 2.2, 0.65).params(5, 0.5).color(KgAmber, 1.9, 0.85);
      n.glow.spawn(qe.hoop, sn.hoop, 0.4).at(x, 1.15, z).vel(0, 3.6, 0).scale(0.35, 1.85).color(KgAmberHot, 2.4, 0.95).fade(0.02, 0.38);
      n.glow.spawn(qe.hoop, sn.hoop, 0.32).at(x, 0.55, z).scale(2.1, 0.3).color(KgMintHot, 2.0, 0.85).fade(0.02, 0.35);
      n.light(x, z, 1.05, KgAmberHot, 5.2, 6.8, 0.45);
      const drp = n.particles.use(Mt.droplet).tint(KgAmberHot, KgCrimson);
      const pls = n.particles.use(Mt.plus).tint(KgMintHot, KgAmberHot);
      const flm = n.particles.use(Mt.flame).tint(KgAmberHot, KgAmber);
      for (let k = 0; k < n.n(14); k++) {
        const a = (k / 14) * oe;
        drp.spawn(x, 1.15, z, Math.cos(a) * rnd.range(2.6, 4.4), rnd.range(3.2, 5.2), Math.sin(a) * rnd.range(2.6, 4.4), 0.44, 0.19, 0.04);
        if (k % 2 === 0) {
          pls.spawn(x + Math.cos(a) * 0.45, 0.8, z + Math.sin(a) * 0.45, Math.cos(a) * 0.9, rnd.range(2.2, 4.2), Math.sin(a) * 0.9, 0.58, 0.25, 0.04);
          flm.spawn(x + Math.cos(a) * 0.3, 0.95, z + Math.sin(a) * 0.3, Math.cos(a) * 1.8, rnd.range(1.8, 3.6), Math.sin(a) * 1.8, 0.36, 0.24, 0.05);
        }
      }
    },
    kangaroo_overload_on(n, t) {
      const x = t.pos.x;
      const z = t.pos.y;
      const rnd = n.rnd;
      const u = n.anchors.unit(t.unitId ?? -1);
      const fac = u?.facing ?? 0;
      const fx = Math.cos(fac);
      const fz = Math.sin(fac);
      Lr(n, x, z, 0.78, 3.0, 0.5, KgSky, 2.05, 0.92);
      n.decals.add(Xt.rings, x, z, KG_MOUNT_RADIUS, 0.62).params(3, 0.24).color(KgSky, 2.25).under(KgAmberHot, 0.38);
      n.decals.add(Xt.lock, x, z, 2.4, 0.65).color(KgAmberHot, 1.9, 0.85);
      n.glow.spawn(qe.hoop, sn.hoop, 0.38).at(x, 0.75, z).vel(0, 2.4, 0).scale(0.55, 2.4).color(KgSky, 2.35, 0.94).fade(0.02, 0.4);
      n.glow.spawn(qe.hoop, sn.hoop, 0.46).at(x, 0.45, z).vel(0, 1.2, 0).scale(0.75, KG_MOUNT_RADIUS * 0.85).color(KgAmberHot, 1.9, 0.86).fade(0.02, 0.48);
      // 翘头起步：后轮电弧喷射 + 车体双侧爆冲流光带
      for (let side = -1; side <= 1; side += 2) {
        n.ribbons.trace($n.energy, x - fx * 0.85 - fz * side * 0.36, 0.75, z - fz * 0.85 + fx * side * 0.36, x + fx * 1.4 - fz * side * 0.45, 0.95, z + fz * 1.4 + fx * side * 0.45, 0.34, KgSky, KgAmberHot, 0.22);
      }
      n.light(x, z, 1.05, KgSky, 5.4, 7.2, 0.42);
      const spk = n.particles.use(Mt.spark).tint(KgSky, KgAmberHot);
      const str = n.particles.use(Mt.streak).tint(KgSky, KgMintHot);
      for (let k = 0; k < n.n(22); k++) {
        const a = (k / 22) * oe;
        spk.spawn(x + Math.cos(a) * 0.6, 0.45, z + Math.sin(a) * 0.6, Math.cos(a) * 6.2, rnd.range(1.6, 4.4), Math.sin(a) * 6.2, 0.42, 0.19, 0.02);
        if (k % 2 === 0) str.spawn(x + Math.cos(a) * 0.9, 0.55, z + Math.sin(a) * 0.9, Math.cos(a) * 7.8, rnd.range(0.5, 2.2), Math.sin(a) * 7.8, 0.32, 0.18, 0.03);
      }
    },
    kangaroo_mount(n, t) {
      const x = t.pos.x;
      const z = t.pos.y;
      const rnd = n.rnd;
      Lr(n, x, z, 0.38, 2.2, 0.36, KgMintHot, 2.05, 0.92);
      n.decals.add(Xt.star, x, z, 1.75, 0.55).params(4, 0.45).color(KgMintHot, 2.0, 0.88).under(KgSky, 0.4);
      n.glow.spawn(qe.hoop, sn.hoop, 0.34).at(x, 0.65, z).vel(0, 3.2, 0).scale(0.35, 1.55).color(KgMintHot, 2.3, 0.94).fade(0.02, 0.38);
      n.light(x, z, 0.95, KgMintHot, 4.4, 5.8, 0.34);
      const star = n.particles.use(Mt.star8).tint(KgMintHot, KgSky);
      const mot = n.particles.use(Mt.mote).tint(KgSky, KgMintHot);
      for (let k = 0; k < n.n(12); k++) {
        const a = (k / 12) * oe;
        star.spawn(x, 0.85, z, Math.cos(a) * 3.1, rnd.range(2.2, 4.4), Math.sin(a) * 3.1, 0.44, 0.21, 0.03);
        mot.spawn(x, 0.75, z, Math.cos(a) * 2.2, rnd.range(2.8, 4.6), Math.sin(a) * 2.2, 0.4, 0.16, 0.03);
      }
    },
    kangaroo_dismount(n, t) {
      const x = t.pos.x;
      const z = t.pos.y;
      n.decals.add(Xt.ring, x, z, 1.35, 0.42).params(0.14, 1).color(KgMintHot, 1.65, 0.75);
      const pff = n.particles.use(Mt.puff).tint(KgMintHot, KgSky);
      for (let k = 0; k < n.n(8); k++) {
        const a = (k / 8) * oe;
        pff.spawn(x + Math.cos(a) * 0.25, 0.22, z + Math.sin(a) * 0.25, Math.cos(a) * 2.4, 0.8, Math.sin(a) * 2.4, 0.32, 0.22, 0.06);
      }
    },
    kangaroo_s2_refund(n, t) {
      const x = t.pos.x;
      const z = t.pos.y;
      const rnd = n.rnd;
      Lr(n, x, z, 0.38, 2.0, 0.36, KgSky, 1.95, 0.88);
      n.decals.add(Xt.ring, x, z, 1.85, 0.45).params(0.12, 1).color(KgMintHot, 1.75, 0.82);
      n.glow.spawn(qe.hoop, sn.hoop, 0.32).at(x, 0.75, z).vel(0, 2.6, 0).scale(0.4, 1.45).color(KgSky, 2.1, 0.9).fade(0.02, 0.32);
      const mot = n.particles.use(Mt.mote).tint(KgSky, KgMintHot);
      for (let k = 0; k < n.n(10); k++) {
        const a = (k / 10) * oe;
        mot.spawn(x + Math.cos(a) * 0.45, 0.55, z + Math.sin(a) * 0.45, -Math.sin(a) * 1.1, rnd.range(1.8, 3.4), Math.cos(a) * 1.1, 0.44, 0.16, 0.03);
      }
    },
    kangaroo_ult_cast(n, t) {
      const x = t.pos.x;
      const z = t.pos.y;
      const r = t.mode === 'recall' ? 2.6 : 3.2;
      Lr(n, x, z, 0.65, r, 0.52, KgAmberHot, 2.0, 0.92);
      n.decals.add(Xt.lock, x, z, r, 0.65).color(KgAmberHot, 2.1, 0.88);
      n.decals.add(Xt.rings, x, z, r * 1.1, 0.58).params(3, 0.24).color(KgSky, 2.0);
      n.glow.spawn(qe.hoop, sn.hoop, 0.42).at(x, 0.6, z).vel(0, 1.6, 0).scale(r * 0.9, 0.65).color(KgAmberHot, 2.1, 0.9).fade(0.02, 0.42);
      n.light(x, z, 1.05, KgAmberHot, 5.4, 7.2, 0.45);
    },
    kangaroo_ult_launch(n, t) {
      const x = t.pos.x;
      const z = t.pos.y;
      const o = n.rnd;
      n.decals.add(Xt.cracks, x, z, 3.1, 2.2).params(1, 0.28).color(KgAmberHot, 1.5, 0.9).under(KgAmber, 0.8);
      n.decals.add(Xt.scorch, x, z, 2.9, 2.0).color(KgAmber, 1.35, 0.72);
      n.decals.add(Xt.rings, x, z, 4.9, 0.7).params(3, 0.25).color(KgAmberHot, 2.6).under(KgSky, 0.55);
      Lr(n, x, z, 0.65, 5.4, 0.62, KgAmberHot, 2.65, 0.98);
      Lr(n, x, z, 0.32, 6.2, 0.48, KgSky, 2.2, 0.9);
      n.glow.spawn(qe.hoop, sn.hoop, 0.45).at(x, 0.5, z).vel(0, 4.8, 0).scale(0.65, 3.8).color(KgAmberHot, 2.6, 0.95).fade(0.02, 0.45);
      n.glow.spawn(qe.hoop, sn.hoop, 0.52).at(x, 0.4, z).vel(0, 2.2, 0).scale(0.8, 4.6).color(KgSky, 2.1, 0.9).fade(0.02, 0.48);
      n.light(x, z, 1.6, KgAmberHot, 7.6, 10.5, 0.55);
      n.shake(0.32, x, z);

      // 双侧火箭点火上升弧轨
      for (let side = -1; side <= 1; side += 2) {
        n.ribbons.trace($n.fire, x + side * 0.45, 0.55, z, x + side * 0.85, 8.8, z, 0.36, KgAmberHot, KgAmber, 0.3);
        n.ribbons.trace($n.energy, x, 0.5, z + side * 0.45, x, 9.6, z + side * 0.7, 0.3, KgSky, KgWhite, 0.25);
      }
      U0(n, x, 0.7, z, 16, 4.2, 9.5, KgAmberHot, KgSky, 0.28);

      const flm = n.particles.use(Mt.flame).tint(KgAmberHot, KgAmber);
      const emb = n.particles.use(Mt.ember).tint(KgAmberHot, KgSky);
      const smk = n.particles.use(Mt.smoke).tint(KgSmokeLight, KgSmokeDark);
      const str = n.particles.use(Mt.streak).tint(KgAmberHot, KgSky);
      for (let k = 0; k < n.n(24); k++) {
        const a = (k / 24) * oe;
        flm.spawn(x + Math.cos(a) * 0.4, 0.38, z + Math.sin(a) * 0.4, Math.cos(a) * o.range(2.5, 5.8), o.range(2.8, 7.0), Math.sin(a) * o.range(2.5, 5.8), 0.52, 0.46, 0.11);
        smk.spawn(x + Math.cos(a) * 0.75, 0.25, z + Math.sin(a) * 0.75, Math.cos(a) * o.range(3.8, 7.8), o.range(0.6, 2.4), Math.sin(a) * o.range(3.8, 7.8), 0.82, 0.62, 0.16);
      }
      for (let k = 0; k < n.n(20); k++) {
        const a = o.range(0, oe);
        emb.spawn(x, 0.65, z, Math.cos(a) * o.range(2.8, 8.2), o.range(5.2, 12.8), Math.sin(a) * o.range(2.8, 8.2), 0.66, 0.22, 0.04);
        str.spawn(x + Math.cos(a) * 0.35, 0.85, z + Math.sin(a) * 0.35, Math.cos(a) * 1.5, o.range(10.0, 17.5), Math.sin(a) * 1.5, 0.46, 0.24, 0.06);
      }
    },
    kangaroo_ult_land(n, t) {
      const x = t.pos.x;
      const z = t.pos.y;
      const r = t.radius ?? KG_ULT_IMPACT_RADIUS;
      const o = n.rnd;

      // 1. 地表龟裂、焦痕、专属袋鼠外卖徽标与扩圈冲击波
      n.decals.add(Xt.cracks, x, z, r * 0.96, 2.8).params(1, 0.36).color(KgAmberHot, 1.85, 0.96).under(KgAmber, 0.88);
      n.decals.add(Xt.scorch, x, z, r * 0.88, 2.4).color(KgAmber, 1.45, 0.78);
      n.decals.add(Xt.kangarooMark, x, z, r * 0.9, 2.05).rot(0, 1).params(1.0, 0).color(KgAmberHot, 2.4, 0.96).under(KgSky, 0.65);
      n.decals.add(Xt.rings, x, z, r * 1.15, 0.76).params(3, 0.28).color(KgAmberHot, 2.7).under(KgSky, 0.58);

      // 2. 震地半球能量穹顶 + 致盲强光核爆 + 冲天正义光柱
      n.glow
        .spawn(qe.sphere, sn.rim, 0.42)
        .at(x, 0.15, z)
        .scale(0.9, r * 1.06)
        .color(KgAmberHot, 2.35, 0.92)
        .fade(0.03, 0.32)
        .opt(0.25, 2.4, 1);
      n.glow
        .spawn(qe.sphere, sn.core, 0.26)
        .at(x, 0.4, z)
        .scale(0.65, r * 0.52)
        .color(KgWhite, 2.8, 0.98)
        .fade(0.02, 0.22)
        .opt(0.35, 2.0, 1);
      Lr(n, x, z, 0.95, 7.2, 0.58, KgAmberHot, 2.65, 0.96);
      Lr(n, x, z, 0.48, 8.6, 0.44, KgSky, 2.3, 0.92);

      // 3. 贴地扩圈冲击环 + 两段升空冲击光环
      n.glow.spawn(qe.hoop, sn.hoop, 0.44).at(x, 0.28, z).vel(0, 0.7, 0).scale(0.85, r * 1.16).color(KgAmberHot, 2.75, 0.96).fade(0.02, 0.42);
      n.glow.spawn(qe.hoop, sn.hoop, 0.48).at(x, 0.65, z).vel(0, 4.2, 0).scale(0.55, r * 0.86).color(KgSky, 2.35, 0.92).fade(0.02, 0.44);
      n.glow.spawn(qe.hoop, sn.hoop, 0.38).at(x, 1.15, z).vel(0, 6.2, 0).scale(0.45, r * 0.62).color(KgMintHot, 2.2, 0.9).fade(0.02, 0.36);

      // 4. 3D 崩裂飞石碎块抛射（重力下落 + 翻滚自旋）
      const rockCount = Math.max(6, Math.round(12 * (0.55 + 0.45 * n.density)));
      for (let k = 0; k < rockCount; k++) {
        const a = (k / rockCount) * oe + o.signed() * 0.24;
        const hSpd = o.range(3.2, 7.6);
        const vSpd = o.range(5.4, 9.8);
        const dur = (2 * vSpd) / 20;
        const sz = o.range(0.24, 0.46);
        const rk = n.glow
          .spawn(qe.rock, sn.plain, dur)
          .at(x + Math.cos(a) * o.range(0.4, 1.4), 0.14, z + Math.sin(a) * o.range(0.4, 1.4))
          .vel(Math.cos(a) * hSpd, vSpd, Math.sin(a) * hSpd, 20)
          .scale(sz, sz * 0.72)
          .color(k % 3 === 0 ? KgAmberHot : KgSmokeDark, 1.15);
        rk.ease = 3;
        rk.rot(o.next() * 3, o.next() * 6, o.next() * 3).spin(o.range(-8, 8), o.range(-6, 6), o.range(-8, 8));
      }

      n.light(x, z, 1.8, KgAmberHot, 9.5, 13.5, 0.6);
      n.shake(0.56, x, z);

      // 5. 放射能流射线 + 火焰/火花/烟尘/星花大爆发
      U0(n, x, 0.6, z, 24, r * 1.08, 10.6, KgAmberHot, KgSky, 0.32);
      const spk = n.particles.use(Mt.spark).tint(KgAmberHot, KgSky);
      const star = n.particles.use(Mt.star8).tint(KgAmberHot, KgMintHot);
      const flm = n.particles.use(Mt.flame).tint(KgAmberHot, KgCrimson);
      const dst = n.particles.use(Mt.dust).tint(KgSmokeLight, KgSmokeDark);
      for (let k = 0; k < n.n(28); k++) {
        const a = (k / 28) * oe;
        spk.spawn(x + Math.cos(a) * 0.5, 0.45, z + Math.sin(a) * 0.5, Math.cos(a) * o.range(6.8, 11.4), o.range(3.0, 6.8), Math.sin(a) * o.range(6.8, 11.4), 0.56, 0.24, 0.03);
        flm.spawn(x + Math.cos(a) * 0.4, 0.4, z + Math.sin(a) * 0.4, Math.cos(a) * o.range(3.4, 7.6), o.range(2.2, 5.8), Math.sin(a) * o.range(3.4, 7.6), 0.48, 0.44, 0.09);
        dst.spawn(x + Math.cos(a) * r * 0.26, 0.24, z + Math.sin(a) * r * 0.26, Math.cos(a) * o.range(5.4, 10.2), o.range(0.6, 2.4), Math.sin(a) * o.range(5.4, 10.2), 0.78, 0.58, 0.14);
        if (k % 2 === 0) star.spawn(x + Math.cos(a) * 0.5, 1.1, z + Math.sin(a) * 0.5, Math.cos(a) * 4.2, o.range(3.8, 7.4), Math.sin(a) * 4.2, 0.62, 0.28, 0.04);
      }
    },
    kangaroo_locker_ready(n, t) {
      const x = t.pos.x;
      const z = t.pos.y;
      Lr(n, x, z, 0.35, 1.85, 0.34, KgAmberHot, 1.65, 0.85);
      n.glow.spawn(qe.hoop, sn.hoop, 0.3).at(x, 0.9, z).vel(0, 2.0, 0).scale(0.3, 1.35).color(KgCrimson, 2.0, 0.88).fade(0.02, 0.35);
      n.light(x, z, 0.85, KgAmberHot, 3.4, 4.4, 0.26);
      const star = n.particles.use(Mt.star).tint(KgAmberHot, KgCrimson);
      for (let k = 0; k < n.n(6); k++) {
        const a = (k / 6) * oe;
        star.spawn(x + Math.cos(a) * 0.35, 1.0, z + Math.sin(a) * 0.35, Math.cos(a) * 1.1, 2.6, Math.sin(a) * 1.1, 0.42, 0.19, 0.03);
      }
    },
    kangaroo_locker_load(n, t) {
      const x = t.pos.x;
      const z = t.pos.y;
      Lr(n, x, z, 0.45, 2.4, 0.42, KgAmberHot, 2.0, 0.92);
      n.decals.add(Xt.star, x, z, 1.85, 0.6).params(5, 0.45).color(KgAmberHot, 2.05, 0.88).under(KgMintHot, 0.4);
      n.glow.spawn(qe.hoop, sn.hoop, 0.34).at(x, 0.65, z).vel(0, 2.4, 0).scale(0.4, 1.65).color(KgAmberHot, 2.2, 0.92).fade(0.02, 0.38);
      n.light(x, z, 0.95, KgAmberHot, 4.6, 5.8, 0.32);
      const coin = n.particles.use(Mt.coin).tint(KgAmberHot, KgMintHot);
      for (let k = 0; k < n.n(6); k++) {
        const a = (k / 6) * oe;
        coin.spawn(x, 1.25, z, Math.cos(a) * 2.2, 4.6, Math.sin(a) * 2.2, 0.5, 0.2, 0.06);
      }
    },
  },

  skillSpecs: ({ bi }) => ({
    s1: bi('kangaroo', 's1', {
      roles: ['heal', 'buff'],
      autoAimsEnemy: false,
      damage: null,
      aoeRadius: 4.8,
      duration: 3,
      selfBuffs: ['kangaroo_aura', 'kangaroo_medal'],
    }),
    s2: bi('kangaroo', 's2', {
      roles: ['utility', 'defense', 'mobility'],
      autoAimsEnemy: false,
      damage: null,
      aoeRadius: 5.2,
      selfBuffs: ['kangaroo_overload', 'kangaroo_s2_rush'],
    }),
    ult: bi('kangaroo', 'ult', {
      roles: ['mobility', 'control', 'utility'],
      autoAimsEnemy: false,
      damage: Gi('physical', { base: 'damage', ad: 'adRatio' }),
      aoeRadius: KG_ULT_IMPACT_RADIUS,
      cc: [{ kind: 'knockup', duration: ze('kangaroo', 'ult', 'knockupDur'), value: 0 }],
      immunity: 'unstoppable',
      selfBuffs: ['kangaroo_ult_chan'],
    }),
  }),

  buffs: {
    kangaroo_medal: {
      name: '外卖勋章',
      kind: 'buff',
      icon: 's1',
      stat(bf, out) {
        const st = Math.max(0, Math.floor(bf.stacks || 1));
        const sv = Se.kangaroo.skills.s1.values;
        out.healPower += (sv?.healPerMedal ?? 0.04) * st;
        out.armor += (sv?.armorPerMedal ?? 24) * st;
        out.mr += (sv?.mrPerMedal ?? 24) * st;
      },
      tip(bf) {
        const st = Math.max(0, Math.floor(bf.stacks || 1));
        const sv = Se.kangaroo.skills.s1.values;
        const healPct = Math.round((sv?.healPerMedal ?? 0.04) * 100 * st);
        const aaDmg = Math.round((sv?.aaDmgPerMedal ?? 36) * st);
        const armor = Math.round((sv?.armorPerMedal ?? 24) * st);
        const mr = Math.round((sv?.mrPerMedal ?? 24) * st);
        const cPct = Math.round((sv?.consumablePerMedal ?? 0.1) * 100 * st);
        return `外卖勋章 ×${st}（无上限）：治疗效果 +${healPct}%，普攻额外伤害 +${aaDmg}，护甲 +${armor}，魔抗 +${mr}，发货/偷吃外卖加成 +${cPct}%。`;
      },
    },
    kangaroo_aura: {
      name: '热餐补给光环',
      kind: 'buff',
      icon: 's1',
      tip: '3 秒内每秒为周围 4.8 米友方英雄回复生命与法力。',
    },
    kangaroo_overload: {
      name: '超载载客',
      kind: 'buff',
      icon: 's2',
      tip: '后座敞开：5.2 米内友军在常规控制状态下也可直接点击上车并解控随行；全程未载人结束返还 50% 冷却。',
    },
    kangaroo_s2_rush: {
      name: '超载疾驰',
      kind: 'buff',
      icon: 's2',
      stat(bf, out) {
        out.movePct += bf.value ?? 0.6;
      },
      tip(bf) {
        const pct = Math.round((bf.value ?? 0.6) * 100);
        return `爆发移动速度 +${pct}%。`;
      },
    },
    kangaroo_riding: {
      name: '袋鼠后座',
      kind: 'buff',
      icon: 's2',
      tip: '吸附在袋鼠单王后座随行移动，可随时再次点击下车。',
    },
    kangaroo_ult_chan: {
      name: '极速空投蓄力',
      kind: 'buff',
      icon: 'ult',
      tip: '正在火箭点火预热中，蓄力结束将全图升空飞跃，落地震飞 4.8 米内敌人。',
    },
    kangaroo_ult_fly: {
      name: '火箭极速升空',
      kind: 'buff',
      icon: 'ult',
      tip: '骑乘火箭电瓶车全图高速飞跃中，无法被选中且落地触发大范围物理重击与击飞。',
    },
    kangaroo_fly_passenger: {
      name: '火箭后座护航',
      kind: 'buff',
      icon: 's2',
      tip: '随袋鼠单王火箭升空飞跃中，无法被选中且免疫伤害与控制。',
    },
    kangaroo_ult_recast: {
      name: '二段全图空投',
      kind: 'buff',
      icon: 'ult',
      tip: '刚回城补满订单，短时间内可直接按 R 点选队友格位释放二段空投。',
    },
  },

  buffVfx: {
    kangaroo_overload: {
      create(n, t) {
        const outer = Ks(n, t, Xt.range, 0.3);
        const zone = Ks(n, t, Xt.zone, 0.3);
        const lock = Ks(n, t, Xt.lock, 0.25);
        n.decals.at(outer).y(0.06).radius(KG_MOUNT_RADIUS).params(0.015, 16).color(KgSky, 1.85, 0.72).under(KgAmberHot, 0.28);
        n.decals.at(zone).y(0.03).radius(KG_MOUNT_RADIUS).params(12, 0).color(KgSky, 1.1, 0.14);
        n.decals.at(lock).y(0.08).radius(1.85).color(KgAmberHot, 1.9, 0.82);
      },
      update(n, t, e, _bf, dt) {
        const pulse = 0.88 + 0.12 * Math.sin(t.age * 7.5);
        const fac = e.unit?.facing ?? 0;
        const fx = Math.cos(fac);
        const fz = Math.sin(fac);
        const hasRider = (e.unit?.h?._kgRiderId ?? -1) >= 0;
        if (t.slots[0]) {
          n.decals
            .at(t.slots[0])
            .at(e.x, e.z)
            .radius(KG_MOUNT_RADIUS)
            .rot(t.age * 0.85, 1)
            .color(hasRider ? KgMintHot : KgSky, 1.8 * pulse, hasRider ? 0.58 : 0.7);
        }
        if (t.slots[1]) {
          n.decals
            .at(t.slots[1])
            .at(e.x, e.z)
            .radius(KG_MOUNT_RADIUS * (0.98 + 0.02 * Math.sin(t.age * 5)))
            .color(hasRider ? KgMint : KgSky, 1.05, 0.14 + 0.04 * Math.sin(t.age * 5));
        }
        if (t.slots[2]) {
          n.decals
            .at(t.slots[2])
            .at(e.x, e.z)
            .radius(1.85)
            .rot(-t.age * 2.8, 1)
            .color(hasRider ? KgMintHot : KgAmberHot, 1.85, 0.78);
        }

        // 后座上车导引箭标粒子 + 蓝焰涡轮尾气
        const seatX = e.x - fx * 0.9;
        const seatY = e.y + 0.88;
        const seatZ = e.z - fz * 0.9;
        for (let c = oi(n, t, dt, 11); c > 0; c--) {
          const ang = t.age * 5.2 + n.rnd.range(0, oe);
          const rr = n.rnd.range(0.18, 0.45);
          n.particles
            .use(hasRider ? Mt.mote : Mt.arrow)
            .tint(hasRider ? KgMintHot : KgSky, KgAmberHot)
            .spawn(
              seatX + Math.cos(ang) * rr,
              seatY + n.rnd.range(-0.15, 0.25),
              seatZ + Math.sin(ang) * rr,
              -fx * 0.8 + Math.cos(ang) * 0.4,
              n.rnd.range(1.8, 3.2),
              -fz * 0.8 + Math.sin(ang) * 0.4,
              0.42,
              0.17,
              0.03,
            );
          if (n.rnd.chance(0.65)) {
            n.particles
              .use(Mt.flame)
              .tint(KgSky, KgAmberHot)
              .spawn(
                e.x - fx * 0.78 + n.rnd.signed() * 0.2,
                e.y + 0.3,
                e.z - fz * 0.78 + n.rnd.signed() * 0.2,
                -fx * n.rnd.range(3.2, 5.8),
                n.rnd.range(0.3, 1.2),
                -fz * n.rnd.range(3.2, 5.8),
                0.24,
                0.18,
                0.04,
              );
          }
        }
        // 环绕边界接应提示流光（未满员时高亮可上车圈）
        if (!hasRider) {
          const edgeCount = Math.max(0, Math.round(oi(n, t, dt * 0.7, 7)));
          for (let k = 0; k < edgeCount; k++) {
            const a = t.age * 1.5 + (k * oe) / Math.max(1, edgeCount) + n.rnd.range(0, 0.5);
            n.particles
              .use(Mt.streak)
              .tint(KgSky, KgMintHot)
              .spawn(
                e.x + Math.cos(a) * KG_MOUNT_RADIUS * 0.94,
                0.22,
                e.z + Math.sin(a) * KG_MOUNT_RADIUS * 0.94,
                0,
                2.5,
                0,
                0.34,
                0.16,
                0.02,
              );
          }
        }
      },
    },
    kangaroo_s2_rush: {
      create(_n, t) {
        t._kgPrevX = null;
        t._kgPrevZ = null;
      },
      update(n, t, e, _bf, dt) {
        const fac = e.unit?.facing ?? 0;
        const fx = Math.cos(fac);
        const fz = Math.sin(fac);
        const lx = -fz;
        const lz = fx;
        // 翘头高速拖尾双轨光带与风压残影丝线
        if (t._kgPrevX != null) {
          const moved = Math.hypot(e.x - t._kgPrevX, e.z - t._kgPrevZ);
          if (moved > 0.025 && moved < 3.5) {
            for (let side = -1; side <= 1; side += 2) {
              const ox = lx * side * 0.42;
              const oz = lz * side * 0.42;
              n.ribbons.trace(
                $n.energy,
                t._kgPrevX - fx * 0.35 + ox,
                e.y + 0.85,
                t._kgPrevZ - fz * 0.35 + oz,
                e.x - fx * 0.45 + ox,
                e.y + 0.88,
                e.z - fz * 0.45 + oz,
                0.28,
                side < 0 ? KgSky : KgAmberHot,
                KgMintHot,
                0.15,
              );
            }
          }
        }
        t._kgPrevX = e.x;
        t._kgPrevZ = e.z;
        for (let c = oi(n, t, dt, 18); c > 0; c--) {
          const s = n.rnd.signed();
          n.particles
            .use(c % 2 === 0 ? Mt.streak : Mt.mote)
            .tint(c % 3 === 0 ? KgAmberHot : KgSky, KgMintHot)
            .spawn(
              e.x - fx * 0.55 + lx * s * 0.52,
              e.y + n.rnd.range(0.28, 1.35),
              e.z - fz * 0.55 + lz * s * 0.52,
              -fx * n.rnd.range(6.5, 11.5),
              n.rnd.range(0.15, 0.85),
              -fz * n.rnd.range(6.5, 11.5),
              0.24,
              0.18,
              0.02,
            );
        }
      },
    },
    kangaroo_riding: {
      create(n, t) {
        const ring = Ks(n, t, Xt.range, 0.25);
        n.decals.at(ring).y(0.08).radius(1.15).params(0.026, 0).color(KgMintHot, 1.75, 0.68);
        t._kgMountAnc = { x: 0, y: 0, z: 0, height: 1.5 };
      },
      update(n, t, e, bf, dt) {
        if (t.slots[0]) {
          n.decals.at(t.slots[0]).at(e.x, e.z).radius(1.15).rot(t.age * 2.5, 1).color(KgMintHot, 1.85, 0.6);
        }
        for (let c = oi(n, t, dt, 6); c > 0; c--) {
          const a = t.age * 4 + c * 2.1;
          n.particles
            .use(Mt.mote)
            .tint(KgMintHot, KgSky)
            .spawn(e.x + Math.cos(a) * 0.5, e.y + 0.65, e.z + Math.sin(a) * 0.5, 0, 1.5, 0, 0.36, 0.14, 0.02);
        }
        const srcId = bf?.sourceId ?? -1;
        const anc = t._kgMountAnc || (t._kgMountAnc = { x: 0, y: 0, z: 0, height: 1.5 });
        if (srcId >= 0 && n.anchors.get(srcId, anc)) {
          n.ribbons.curve(
            $n.energy,
            anc.x,
            anc.y + 0.85,
            anc.z,
            e.x,
            e.y + 0.7,
            e.z,
            0,
            0.35 + 0.1 * Math.sin(t.age * 10),
            0,
            KgSky,
            KgMintHot,
            0.95,
          );
        }
      },
    },
    kangaroo_aura: {
      create(n, t) {
        const zone = Ks(n, t, Xt.zone, 0.25);
        const lane = Ks(n, t, Xt.range, 0.25);
        n.decals.at(zone).y(0.04).radius(KG_AURA_RADIUS).params(16, 0.15).color(KgMint, 1.05, 0.22);
        n.decals.at(lane).y(0.06).radius(KG_AURA_RADIUS * 0.94).params(0.015, 16).color(KgAmberHot, 1.55, 0.58).under(KgMint, 0.18);
      },
      update(n, t, e, _bf, dt) {
        const pulse = 0.96 + 0.04 * Math.sin(t.age * 5.0);
        if (t.slots[0]) n.decals.at(t.slots[0]).at(e.x, e.z).radius(KG_AURA_RADIUS * pulse).color(KgMint, 1.05, 0.22);
        if (t.slots[1]) n.decals.at(t.slots[1]).at(e.x, e.z).radius(KG_AURA_RADIUS * 0.94).rot(t.age * 0.55, 1).color(KgAmberHot, 1.5, 0.54);
        for (let c = oi(n, t, dt, 8); c > 0; c--) {
          const ang = n.rnd.range(0, oe);
          const rr = n.rnd.range(0.55, KG_AURA_RADIUS * 0.85);
          if (c % 3 === 0) {
            // 热餐补给蒸汽轻雾
            n.particles
              .use(Mt.puff)
              .tint(KgSmokeLight, KgAmberHot)
              .spawn(e.x + Math.cos(ang) * rr * 0.65, 0.36, e.z + Math.sin(ang) * rr * 0.65, n.rnd.signed() * 0.25, n.rnd.range(1.1, 2.0), n.rnd.signed() * 0.25, 0.52, 0.24, 0.06);
          } else {
            n.particles
              .use(c % 2 === 0 ? Mt.plus : Mt.mote)
              .tint(KgMintHot, KgAmberHot)
              .spawn(e.x + Math.cos(ang) * rr, 0.32, e.z + Math.sin(ang) * rr, n.rnd.signed() * 0.2, n.rnd.range(1.6, 2.8), n.rnd.signed() * 0.2, 0.46, 0.16, 0.02);
          }
        }
      },
    },
    kangaroo_ult_chan: {
      create(n, t) {
        const lock = Ks(n, t, Xt.lock, 0.3);
        const tele = Ks(n, t, Xt.telegraph, 0.3);
        const dstLock = Ks(n, t, Xt.lock, 0.3);
        const dstMark = Ks(n, t, Xt.kangarooMark, 0.3);
        const dstTele = Ks(n, t, Xt.telegraph, 0.3);
        n.decals.at(lock).y(0.06).radius(2.6).color(KgAmberHot, 2.0, 0.78);
        n.decals.at(tele).y(0.05).radius(2.6).params(0, 1).color(KgAmber, 1.7, 0.34);
        n.decals.at(dstLock).y(0.06).radius(KG_ULT_IMPACT_RADIUS).color(KgSky, 2.05, 0.8);
        n.decals.at(dstMark).y(0.07).radius(KG_ULT_IMPACT_RADIUS * 0.78).params(0.15, 0).color(KgAmberHot, 1.75, 0.62).under(KgSky, 0.35);
        n.decals.at(dstTele).y(0.05).radius(KG_ULT_IMPACT_RADIUS).params(0, 1).color(KgMintHot, 1.75, 0.32);
      },
      update(n, t, e, bf, dt) {
        const ust = e.unit?.h?._kgUlt;
        const dur = Math.max(0.1, bf?.duration || 2.0);
        const prog = Math.max(0, Math.min(1, 1 - (bf?.timeLeft ?? 0) / dur));
        if (t.slots[0]) {
          n.decals
            .at(t.slots[0])
            .at(e.x, e.z)
            .radius(2.7 - 0.85 * prog)
            .rot(t.age * (2.4 + 4.0 * prog), 1)
            .color(KgAmberHot, 1.85 + 0.9 * prog, 0.78);
        }
        if (t.slots[1]) {
          n.decals.at(t.slots[1]).at(e.x, e.z).radius(2.7).params(prog, 1).color(KgAmber, 1.85, 0.36);
        }
        if (ust && typeof ust.destX === 'number' && typeof ust.destY === 'number') {
          const impR = ust.mode === 'recall' ? 3.2 : KG_ULT_IMPACT_RADIUS;
          if (t.slots[2]) {
            n.decals
              .at(t.slots[2])
              .at(ust.destX, ust.destY)
              .radius(impR - 1.2 * prog)
              .rot(-t.age * 3.2, 1)
              .color(KgSky, 2.05, 0.82);
          }
          if (t.slots[3]) {
            n.decals
              .at(t.slots[3])
              .at(ust.destX, ust.destY)
              .radius(impR * 0.78)
              .rot(0, 1)
              .params(prog, 0)
              .color(KgAmberHot, 1.65 + 0.65 * prog, 0.55 + 0.35 * prog);
          }
          if (t.slots[4]) {
            n.decals.at(t.slots[4]).at(ust.destX, ust.destY).radius(impR).params(prog, 1).color(KgMintHot, 1.75, 0.32);
          }
          if (n.rnd.chance(0.45)) {
            n.particles
              .use(Mt.streak)
              .tint(KgSky, KgAmberHot)
              .spawn(
                ust.destX + n.rnd.signed() * 0.5,
                0.35,
                ust.destY + n.rnd.signed() * 0.5,
                0,
                n.rnd.range(6.0, 10.5),
                0,
                0.28,
                0.18,
                0.03,
              );
          }
        } else {
          if (t.slots[2]) n.decals.at(t.slots[2]).at(e.x, e.z).radius(0.01).color(KgSky, 0.1, 0);
          if (t.slots[3]) n.decals.at(t.slots[3]).at(e.x, e.z).radius(0.01).color(KgAmberHot, 0.1, 0);
          if (t.slots[4]) n.decals.at(t.slots[4]).at(e.x, e.z).radius(0.01).color(KgSky, 0.1, 0);
        }
        // 点火前排气管喷出逐渐狂暴的预热火箭焰、火花与浓烟
        const fac = e.unit?.facing ?? 0;
        const fx = Math.cos(fac);
        const fz = Math.sin(fac);
        const rate = 10 + Math.round(20 * prog);
        for (let c = oi(n, t, dt, rate); c > 0; c--) {
          const jx = e.x - fx * 0.78 + n.rnd.signed() * 0.25;
          const jz = e.z - fz * 0.78 + n.rnd.signed() * 0.25;
          n.particles
            .use(Mt.flame)
            .tint(KgAmberHot, KgCrimson)
            .spawn(jx, e.y + 0.35, jz, -fx * (2.8 + 5.2 * prog) + n.rnd.signed() * 0.9, 0.7 + 1.6 * prog, -fz * (2.8 + 5.2 * prog) + n.rnd.signed() * 0.9, 0.28, 0.24 + 0.22 * prog, 0.05);
          if (n.rnd.chance(0.55 + 0.4 * prog)) {
            n.particles
              .use(Mt.smoke)
              .tint(KgSmokeLight, KgSmokeDark)
              .spawn(jx, e.y + 0.25, jz, -fx * 2.4 + n.rnd.signed() * 1.5, 0.8 + n.rnd.range(0, 1.3), -fz * 2.4 + n.rnd.signed() * 1.5, 0.58, 0.35 + 0.24 * prog, 0.08);
          }
        }
      },
    },
    kangaroo_ult_fly: {
      create(n, t) {
        const shadow = Ks(n, t, Xt.range, 0.22);
        const dstLock = Ks(n, t, Xt.lock, 0.3);
        const dstMark = Ks(n, t, Xt.kangarooMark, 0.3);
        const dstRing = Ks(n, t, Xt.range, 0.3);
        const dstTele = Ks(n, t, Xt.telegraph, 0.3);
        n.decals.at(shadow).y(0.05).radius(2.0).params(0.025, 0).color(KgAmberHot, 1.65, 0.6);
        n.decals.at(dstLock).y(0.07).radius(KG_ULT_IMPACT_RADIUS).color(KgAmberHot, 2.35, 0.88);
        n.decals.at(dstMark).y(0.08).radius(KG_ULT_IMPACT_RADIUS * 0.84).params(0.7, 0).color(KgAmberHot, 2.3, 0.9).under(KgSky, 0.45);
        n.decals.at(dstRing).y(0.06).radius(KG_ULT_IMPACT_RADIUS).params(0.018, 12).color(KgSky, 2.15, 0.82);
        n.decals.at(dstTele).y(0.05).radius(KG_ULT_IMPACT_RADIUS).params(0, 1).color(KgAmber, 1.85, 0.38);
      },
      update(n, t, e, _bf, dt) {
        const ust = e.unit?.h?._kgUlt;
        const fac = e.unit?.facing ?? 0;
        const fx = Math.cos(fac);
        const fz = Math.sin(fac);
        const flyU = ust && ust.flyDur ? Math.min(1, ust.elapsed / Math.max(0.1, ust.flyDur)) : 0.5;
        // 地面投影追踪圈
        if (t.slots[0]) {
          n.decals
            .at(t.slots[0])
            .at(e.x, e.z)
            .radius(Math.max(1.15, 2.4 - (e.y || 0) * 0.045))
            .rot(t.age * 4.5, 1)
            .color(KgAmberHot, 1.85, 0.55);
        }
        // 目标落点震击范围预警圈 + 袋鼠外卖徽标投影
        if (ust && typeof ust.destX === 'number' && typeof ust.destY === 'number') {
          const impR = ust.mode === 'recall' ? 3.4 : KG_ULT_IMPACT_RADIUS;
          if (t.slots[1]) {
            n.decals
              .at(t.slots[1])
              .at(ust.destX, ust.destY)
              .radius(impR - 1.6 * flyU)
              .rot(-t.age * 4.2, 1)
              .color(KgAmberHot, 2.45, 0.9);
          }
          if (t.slots[2]) {
            n.decals
              .at(t.slots[2])
              .at(ust.destX, ust.destY)
              .radius(impR * 0.84)
              .rot(0, 1)
              .params(0.55 + 0.45 * flyU, 0)
              .color(KgAmberHot, 2.1 + 0.5 * flyU, 0.86);
          }
          if (t.slots[3]) {
            n.decals
              .at(t.slots[3])
              .at(ust.destX, ust.destY)
              .radius(impR)
              .rot(t.age * 2.4, 1)
              .color(KgSky, 2.2, 0.84);
          }
          if (t.slots[4]) {
            n.decals
              .at(t.slots[4])
              .at(ust.destX, ust.destY)
              .radius(impR)
              .params(flyU, 1)
              .color(KgAmber, 1.9, 0.42);
          }
        }
        // 高空火箭车双喷口尾焰、余烬火花、音爆云圈与青橙电弧尾迹
        const nozX = e.x - fx * 0.85;
        const nozY = Math.max(0.45, e.y + 0.56);
        const nozZ = e.z - fz * 0.85;
        for (let c = oi(n, t, dt, 34); c > 0; c--) {
          n.particles
            .use(Mt.flame)
            .tint(KgAmberHot, KgCrimson)
            .spawn(
              nozX + n.rnd.signed() * 0.24,
              nozY + n.rnd.signed() * 0.18,
              nozZ + n.rnd.signed() * 0.24,
              -fx * n.rnd.range(4.8, 9.0) + n.rnd.signed() * 1.4,
              -n.rnd.range(2.2, 6.0),
              -fz * n.rnd.range(4.8, 9.0) + n.rnd.signed() * 1.4,
              0.38,
              n.rnd.range(0.45, 0.76),
              0.08,
            );
          if (n.rnd.chance(0.78)) {
            n.particles
              .use(Mt.ember)
              .tint(KgAmberHot, KgSky)
              .spawn(
                nozX + n.rnd.signed() * 0.3,
                nozY,
                nozZ + n.rnd.signed() * 0.3,
                -fx * n.rnd.range(5.2, 10.5) + n.rnd.signed() * 2.5,
                -n.rnd.range(1.6, 5.8),
                -fz * n.rnd.range(5.2, 10.5) + n.rnd.signed() * 2.5,
                0.52,
                0.24,
                0.04,
              );
          }
          if (n.rnd.chance(0.68)) {
            n.particles
              .use(Mt.smoke)
              .tint(KgSmokeLight, KgSmokeDark)
              .spawn(
                nozX + n.rnd.signed() * 0.36,
                nozY - 0.15,
                nozZ + n.rnd.signed() * 0.36,
                -fx * 2.4 + n.rnd.signed() * 1.6,
                -0.6 + n.rnd.signed() * 0.8,
                -fz * 2.4 + n.rnd.signed() * 1.6,
                0.95,
                0.72,
                0.16,
              );
          }
          if (n.rnd.chance(0.55)) {
            n.particles
              .use(Mt.streak)
              .tint(KgSky, KgAmberHot)
              .spawn(
                e.x + n.rnd.signed() * 0.78,
                nozY + n.rnd.signed() * 0.45,
                e.z + n.rnd.signed() * 0.78,
                -fx * 12.0,
                -2.2,
                -fz * 12.0,
                0.3,
                0.22,
                0.04,
              );
          }
        }
        n.light(e.x, e.z, Math.max(1.2, e.y + 0.5), KgAmberHot, 6.8, 9.6, 0.12);
      },
    },
  },

  hooks: {
    onSpawn(sim, unit) {
      const h = kgEnsureState(unit);
      h._kgUlt = null;
      h._kgRiderId = -1;
      unit.chargeBar = null;
      unit.jumpZ = 0;
      unit.kgUltCam = null;
      kgBindAllies(sim, unit);
      if (h._kgMedals > 0) {
        kgSyncMedalBuff(sim, unit);
        _o(sim, unit);
      }
      kgSyncUnitProps(sim, unit);
      if (unit.alive && isHeroInFountain(sim, unit)) {
        kgAutoLoadFromLocker(sim, unit);
      }
    },

    onBasicAttackStart(sim, unit, target) {
      const h = kgEnsureState(unit);
      const prevAlt = h._kgPunchAlt || 0;
      h._kgPunchAlt = prevAlt ^ 1;
      const dx = target ? target.pos.x - unit.pos.x : Math.cos(unit.facing || 0);
      const dy = target ? target.pos.y - unit.pos.y : Math.sin(unit.facing || 0);
      const len = Math.hypot(dx, dy) || 1;
      ds(sim, 'kangaroo_punch_swing', { x: unit.pos.x, y: unit.pos.y }, unit.team, {
        unitId: unit.id,
        dir: { x: dx / len, y: dy / len },
        left: prevAlt === 1,
      });
    },

    modifyBasicAttack(_sim, unit, target, atk) {
      if (!target) return;
      const st = Math.max(0, Math.floor(kgEnsureState(unit)._kgMedals || 0));
      if (st <= 0) return;
      const per = Se.kangaroo.skills.s1.values?.aaDmgPerMedal ?? 36;
      atk.bonus += per * st;
    },

    onBasicAttackHit(sim, unit, target, _dmg, isCrit) {
      if (!target) return;
      const dx = target.pos.x - unit.pos.x;
      const dy = target.pos.y - unit.pos.y;
      const len = Math.hypot(dx, dy) || 1;
      ds(sim, 'kangaroo_punch_hit', { x: target.pos.x, y: target.pos.y }, unit.team, {
        unitId: unit.id,
        targetId: target.id,
        dir: { x: dx / len, y: dy / len },
        crit: !!isCrit,
      });
    },

    onAllyConsumableBuy(sim, kg, buyer, itemId) {
      if (!kgIsUnlocked(sim)) return;
      if (!buyer || buyer.id === kg.id || buyer.team !== kg.team) return;
      if (!ln[itemId] || ln[itemId].category !== 'consumable') return;
      kgBindAllies(sim, kg);
      const h = kgEnsureState(kg);
      const sl = h._kgSlots.find((s) => !s.isSelfFallback && s.ownerId === buyer.id);
      if (!sl || sl.state !== 'empty') return;
      const fb = kgSyncSlotFallbackCap(sl, kg.level);
      sl._prevFallbackLeft = typeof sl.fallbackLeft === 'number' ? sl.fallbackLeft : fb;
      sl.itemId = itemId;
      sl.state = 'cd';
      sl.cdTotal = KG_PREP_SEC;
      sl.cdLeft = KG_PREP_SEC;
      sl.fallbackLeft = fb;
      sl.fallbackTotal = fb;
      sl.loadedAt = 0;
      kgSyncUnitProps(sim, kg);
    },

    onAllyConsumableUndo(sim, kg, buyer, itemId) {
      if (!buyer || buyer.id === kg.id || buyer.team !== kg.team) return;
      if (buyer.shopUndo && buyer.shopUndo.some((u) => u.itemId && ln[u.itemId]?.category === 'consumable')) return;
      const h = kgEnsureState(kg);
      const sl = h._kgSlots.find((s) => !s.isSelfFallback && s.ownerId === buyer.id && s.itemId === itemId && s.state !== 'empty');
      if (!sl) return;
      const fb = kgFallbackSecForLevel(kg.level);
      sl.itemId = null;
      sl.state = 'empty';
      sl.cdLeft = 0;
      sl.cdTotal = 0;
      sl.fallbackLeft = Math.min(fb, typeof sl._prevFallbackLeft === 'number' ? sl._prevFallbackLeft : fb);
      sl.fallbackTotal = fb;
      sl._prevFallbackLeft = undefined;
      sl.loadedAt = 0;
      kgSyncUnitProps(sim, kg);
    },

    onStealCmd(sim, kg, slotIdx) {
      if (!kg.alive || !kgIsUnlocked(sim)) return false;
      if (kg.rt?.stunned || kg.rt?.silenced || kg.rt?.airborne || isKangarooSuppressed(kg)) return false;
      if (Ba(kg, 'kangaroo_ult_fly') || kg.h?._kgUlt?.phase === 'flying') return false;
      if (!Number.isInteger(slotIdx) || slotIdx < 0 || slotIdx >= KG_BOX_CAP) return false;
      const h = kgEnsureState(kg);
      const sl = h._kgSlots[slotIdx];
      if (!sl || sl.state !== 'carrying' || !sl.itemId) return false;
      if (!kgStealSlot(sim, kg, sl)) return false;
      kgSyncUnitProps(sim, kg);
      return true;
    },

    onMountCmd(sim, kg, ally) {
      if (!ally || ally.team !== kg.team || ally.id === kg.id || !ally.alive) return false;
      const h = kgEnsureState(kg);
      if (Ba(ally, 'kangaroo_riding') && Dh(ally, 'kangaroo_riding')?.sourceId === kg.id) {
        kgDismountRider(sim, kg);
        kgSyncUnitProps(sim, kg);
        return true;
      }
      if (!kg.alive || !Ba(kg, 'kangaroo_overload') || isKangarooSuppressed(ally)) return false;
      const dist = Math.hypot(ally.pos.x - kg.pos.x, ally.pos.y - kg.pos.y);
      if (dist > KG_MOUNT_RADIUS) return false;
      kgMountRider(sim, kg, ally);
      kgSyncUnitProps(sim, kg);
      return true;
    },

    onDeadTick(sim, unit, dt) {
      if (unit.h?._kgRiderId >= 0) kgDismountRider(sim, unit);
      kgCancelUltChannel(sim, unit, true);
      kgTickSlotCds(sim, unit, dt || 0.05);
      kgSyncUnitProps(sim, unit);
    },

    onTick(sim, unit, dt) {
      const h = kgEnsureState(unit);
      if (!unit.alive) {
        if (h._kgRiderId >= 0) kgDismountRider(sim, unit);
        kgCancelUltChannel(sim, unit, true);
        kgTickSlotCds(sim, unit, dt);
        kgSyncUnitProps(sim, unit);
        return;
      }

      // 推进 5 格合一外卖柜冷却（制作中 -> 红框已发货可回泉取货）
      kgTickSlotCds(sim, unit, dt);

      // 回到泉水时自动将所有已发货(红框)订单随身携带(金框)，有 CD 制作中的不可取货
      if (isHeroInFountain(sim, unit)) {
        kgAutoLoadFromLocker(sim, unit);
      }

      // 极速空投 / 回城读条 -> 火箭升空飞跃推进
      const ust = h._kgUlt;
      if (ust && ust.active) {
        unit.rt.path = null;
        Hl(unit);
        if (unit.h) unit.h.joyOn = false;

        if (ust.phase === 'flying') {
          ust.elapsed += dt;
          const flyDur = Math.max(0.1, ust.flyDur || 1.2);
          const u = Math.min(1, ust.elapsed / flyDur);
          if (ust.mode === 'airdrop') {
            const dst = kgResolveUltDest(sim, unit, ust);
            ust.destX = dst.x;
            ust.destY = dst.y;
          }
          const rem = Math.max(0, flyDur - ust.elapsed);
          kgExtendOverloadForUlt(sim, unit, rem + 0.7);

          const sx = ust.startX;
          const sy = ust.startY;
          const dx = ust.destX - sx;
          const dy = ust.destY - sy;
          const sCurve = u * u * (3 - 2 * u);
          const xzU = 0.26 * sCurve + 0.74 * u;
          const nx = sx + dx * xzU;
          const ny = sy + dy * xzU;
          unit.prevPos.x = unit.pos.x;
          unit.prevPos.y = unit.pos.y;
          unit.pos.x = nx;
          unit.pos.y = ny;

          const skyU = Math.sin(Math.pow(u, 0.76) * Math.PI);
          unit.jumpZ = (ust.peakY || 14) * skyU;

          const remDx = ust.destX - nx;
          const remDy = ust.destY - ny;
          if (Math.hypot(remDx, remDy) > 0.35) {
            unit.facing = Math.atan2(remDy, remDx);
          }

          const peakZoom = ust.mode === 'recall' ? 2.24 : Math.min(2.32, 1.9 + (ust.peakY || 14) * 0.017);
          const archZoom = Math.sin(Math.min(1, u * 0.92 + 0.04) * Math.PI);
          const curZoom = 1.44 + (peakZoom - 1.44) * archZoom * (1 - 0.16 * u);
          unit.kgUltCam = {
            zoom: u > 0.94 ? Math.max(1.16, curZoom * (1 - (u - 0.94) / 0.06 * 0.3)) : curZoom,
            x: nx,
            y: ny - unit.jumpZ * 0.54,
          };

          unit.chargeBar = {
            progress: Math.max(0, 1 - u),
            max: flyDur,
            label: ust.mode === 'recall' ? '火箭返泉飞行中' : '火箭全图空投中',
          };

          if (u >= 1) {
            kgLandUltFlight(sim, unit, ust);
          }
        } else {
          // 读条蓄力阶段（可被晕/沉默/压制打断）
          if (unit.rt.stunned || unit.rt.silenced || isKangarooSuppressed(unit)) {
            kgCancelUltChannel(sim, unit);
          } else {
            const dst = kgResolveUltDest(sim, unit, ust);
            ust.destX = dst.x;
            ust.destY = dst.y;
            ust.elapsed += dt;
            const p = Math.min(1, ust.elapsed / Math.max(0.1, ust.dur));
            const rem = Math.max(0, ust.dur - ust.elapsed);
            kgExtendOverloadForUlt(sim, unit, rem + 0.85);
            unit.kgUltCam = {
              zoom: 1 + 0.44 * p,
              x: unit.pos.x,
              y: unit.pos.y,
            };
            unit.chargeBar = {
              progress: p,
              max: ust.dur,
              label: ust.mode === 'recall' ? '火箭预热返泉中' : '火箭预热空投中',
            };
            if (ust.elapsed >= ust.dur) {
              kgLaunchUltFlight(sim, unit, ust);
            }
          }
        }
      } else {
        if (unit.chargeBar) unit.chargeBar = null;
        if (unit.jumpZ) unit.jumpZ = 0;
        if (unit.kgUltCam) unit.kgUltCam = null;
      }

      kgSyncRiderPosition(sim, unit);
      kgSyncUnitProps(sim, unit);
    },
  },

  skills: () => ({
    s1: {
      cast(ctx) {
        const { sim, caster, level } = ctx;
        const h = kgEnsureState(caster);
        const rad = Nh(Se.kangaroo.skills.s1, 'radius', level) || KG_AURA_RADIUS;

        if (kgIsUnlocked(sim)) {
          const nearAllies = [];
          const heroes = sim.heroes || [];
          for (let i = 0; i < heroes.length; i++) {
            const u = heroes[i];
            if (!u.alive || u.team !== caster.team || u.id === caster.id || u.rt?.untargetable) continue;
            if (Math.hypot(u.pos.x - caster.pos.x, u.pos.y - caster.pos.y) <= rad) {
              nearAllies.push(u);
            }
          }
          // 周围同时有多个可发货队友时，按一下 Q 同时发出所有对应货物，每单各叠 1 层勋章
          for (let ai = 0; ai < nearAllies.length; ai++) {
            const ally = nearAllies[ai];
            const slot = h._kgSlots.find((s) => !s.isSelfFallback && s.ownerId === ally.id && s.state === 'carrying' && s.itemId);
            if (slot) kgDeliverSlotToAlly(sim, caster, slot, ally, caster.pos);
          }
        }

        kgTriggerAura(sim, caster, level);
        kgSyncUnitProps(sim, caster);
      },
    },

    s2: {
      canCast(_sim, unit) {
        if (Ba(unit, 'kangaroo_overload')) return 'disabled';
        return null;
      },
      cast(ctx) {
        const { sim, caster, level } = ctx;
        const def = Se.kangaroo.skills.s2;
        const dur = Nh(def, 'duration', level) || 6.0;
        const rushPct = Nh(def, 'rushMovePct', level) || 0.6;
        const rushDur = Nh(def, 'rushDur', level) || 2.0;
        const refundPct = Nh(def, 'refundPct', level) || 0.5;
        const alreadyRiding = kgEnsureState(caster)._kgRiderId >= 0;

        // 持续期间不进入冷却，待超载结束后才开始计算冷却
        if (caster.skills?.s2) {
          caster.skills.s2.cd = 0;
        }

        const startS2Cooldown = (s, u, bf, allowRefund) => {
          if (!bf || bf._cdStarted) return;
          bf._cdStarted = true;
          const sk = u.skills?.s2;
          if (!sk || sk.level <= 0) return;
          const cds = def?.cooldown;
          const lv = cds ? Math.max(1, Math.min(cds.length, sk.level)) : 1;
          const baseCd = cds ? cds[lv - 1] : sk.cdMax || 16;
          const fullCd = baseCd * (1 - (u.stats?.cdr || 0));
          const hadRider = Boolean(bf._hadRider) || (u.h?._kgRiderId ?? -1) >= 0;
          const rp = bf._refundPct ?? 0.5;
          sk.cdMax = fullCd;
          if (allowRefund && !hadRider && u.alive && rp > 0) {
            sk.cd = Math.max(0, fullCd * (1 - rp));
            ds(s, 'kangaroo_s2_refund', { x: u.pos.x, y: u.pos.y }, u.team, { unitId: u.id });
          } else {
            sk.cd = fullCd;
          }
        };

        Wn(sim, caster, 'kangaroo_s2_rush', {
          duration: rushDur,
          value: rushPct,
          sourceId: caster.id,
          key: 'kangaroo_s2_rush',
          merge: 'replace',
        });

        Wn(sim, caster, 'kangaroo_overload', {
          duration: dur,
          sourceId: caster.id,
          key: 'kangaroo_overload',
          merge: 'replace',
          onExpire(s, u, bf) {
            startS2Cooldown(s, u, bf, true);
            if (!u.h?._kgUlt?.active) kgDismountRider(s, u);
          },
          onRemove(s, u, bf) {
            startS2Cooldown(s, u, bf, false);
            if (!u.h?._kgUlt?.active) kgDismountRider(s, u);
          },
        });
        const ovBf = Dh(caster, 'kangaroo_overload', 'kangaroo_overload');
        if (ovBf) {
          ovBf._hadRider = alreadyRiding;
          ovBf._refundPct = refundPct;
        }
        ds(sim, 'kangaroo_overload_on', { x: caster.pos.x, y: caster.pos.y }, caster.team, { unitId: caster.id });
        kgSyncUnitProps(sim, caster);
      },
    },

    ult: {
      canCast(sim, unit, cmd) {
        if (Ba(unit, 'kangaroo_ult_chan') || Ba(unit, 'kangaroo_ult_fly') || unit.h?._kgUlt?.active) return 'disabled';
        if (Ba(unit, 'kangaroo_ult_recast')) {
          const pick = kgHasTeammateOrder(sim, unit, cmd?.targetId ?? -1);
          if (!pick) return 'no_target';
        }
        return null;
      },
      cast(ctx) {
        const { sim, caster } = ctx;
        const h = kgEnsureState(caster);
        const def = Se.kangaroo.skills.ult;
        const isRecast = Ba(caster, 'kangaroo_ult_recast');
        const pick = kgHasTeammateOrder(sim, caster, ctx.targetId ?? -1);

        if (isRecast || pick) {
          const resolved = pick || kgHasTeammateOrder(sim, caster, -1);
          if (!resolved) return;
          if (isRecast) Va(sim, caster, 'kangaroo_ult_recast');
          const dur = def.values.dropChannel || 3.0;
          h._kgUlt = {
            active: true,
            phase: 'channel',
            mode: 'airdrop',
            targetAllyId: resolved.ally.id,
            startX: caster.pos.x,
            startY: caster.pos.y,
            destX: resolved.ally.pos.x,
            destY: resolved.ally.pos.y,
            elapsed: 0,
            dur,
            flyDur: 0,
            peakY: 0,
          };
          Wn(sim, caster, 'kangaroo_ult_chan', { duration: dur + 0.35, sourceId: caster.id, key: 'kangaroo_ult_chan', merge: 'replace' });
          kgExtendOverloadForUlt(sim, caster, dur + 0.85);
          ds(sim, 'kangaroo_ult_cast', { x: caster.pos.x, y: caster.pos.y }, caster.team, { unitId: caster.id, mode: 'airdrop' });
          kgSyncUnitProps(sim, caster);
          return;
        }

        // 无队友货物：2 秒原地蓄力火箭升空回城装单
        const dur = def.values.recallChannel || 2.0;
        const home = sim.map?.bases?.[caster.team]?.fountain || h.spawn || { x: caster.pos.x, y: caster.pos.y };
        h._kgUlt = {
          active: true,
          phase: 'channel',
          mode: 'recall',
          targetAllyId: -1,
          startX: caster.pos.x,
          startY: caster.pos.y,
          destX: home.x,
          destY: home.y,
          elapsed: 0,
          dur,
          flyDur: 0,
          peakY: 0,
        };
        Wn(sim, caster, 'kangaroo_ult_chan', { duration: dur + 0.35, sourceId: caster.id, key: 'kangaroo_ult_chan', merge: 'replace' });
        kgExtendOverloadForUlt(sim, caster, dur + 0.85);
        ds(sim, 'kangaroo_ult_cast', { x: caster.pos.x, y: caster.pos.y }, caster.team, { unitId: caster.id, mode: 'recall' });
        kgSyncUnitProps(sim, caster);
      },
    },
  }),

  hud: {
    skillButton(g, slot, b) {
      if (slot === 's1') {
        const deliverReady = Boolean(g.alive && b?.level > 0 && b.cd <= 0.03 && g.mana >= (b.cost || 0) && g.kgDeliverReady);
        const readyCnt = g.kgDeliverCount || 0;
        const cnt = (g.kgSlots || []).filter((s) => !s.isSelfFallback && s.state === 'carrying' && s.itemId).length;
        return {
          iconKey: deliverReady ? 's1_deliver' : 's1',
          deliverReady,
          tag: deliverReady ? `可发货 (${readyCnt})` : cnt > 0 ? `发货 (${cnt}/4)` : '补给光环',
        };
      }
      if (slot === 's2') {
        const ov = g.buffs?.some((b) => b.id === 'kangaroo_overload');
        return { iconKey: 's2', tag: ov ? '载客中' : '敞开后座' };
      }
      if (slot === 'ult') {
        if (g.buffs?.some((b) => b.id === 'kangaroo_ult_recast')) return { iconKey: 'ult', tag: '二段空投' };
        const hasAllyOrd = !!(g.kgSlots || []).some((s) => !s.isSelfFallback && s.state === 'carrying' && s.ownerId >= 0);
        return { iconKey: hasAllyOrd ? 'ult' : 'ult_recall', tag: hasAllyOrd ? '极速空投' : '回城补单' };
      }
      return null;
    },
  },

  ai: (() => {
    const scoreAirdrop = (n, slot, allowCloseCombat = false) => {
      const me = n.me;
      const v = n.v;
      if (!slot || slot.isSelfFallback || slot.state !== 'carrying' || slot.ownerId < 0) return null;
      const ally = v.unit(slot.ownerId);
      if (!ally || !ally.alive || ally.team !== me.team || ally.id === me.id || ally.rt?.untargetable) return null;
      if (n.nearFoeFountain(ally.pos, 2.6)) return null;
      const distFromKg = ye(me.pos, ally.pos);
      if (!allowCloseCombat && distFromKg < 9.5) return null;
      const allyHpR = ally.hp / Math.max(1, ally.stats?.maxHp || 1);
      const underFoeTower = !!v.enemyStructureCovering(ally.pos, 0.45);
      let impactFoes = 0;
      let nearFoes = 0;
      let lowFoe = 1;
      for (let i = 0; i < n.foesAll.length; i++) {
        const f = n.foesAll[i];
        const fd = ye(ally.pos, f.pos);
        if (fd <= KG_ULT_IMPACT_RADIUS + 0.45) impactFoes++;
        if (fd <= 8.5) {
          nearFoes++;
          const fHpR = f.hp / Math.max(1, f.stats?.maxHp || 1);
          if (fHpR < lowFoe) lowFoe = fHpR;
        }
      }
      if (underFoeTower && n.hpR < 0.52 && impactFoes < 2 && lowFoe > 0.35) return null;
      let sc = 8;
      if (impactFoes >= 2) sc += 44 + impactFoes * 18;
      else if (impactFoes === 1) sc += 26;
      else if (nearFoes >= 1) sc += 14;
      if (ally.inCombat) sc += 12;
      if (allyHpR < 0.52 && nearFoes >= 1) sc += 32;
      else if (allyHpR < 0.72 && nearFoes >= 1) sc += 14;
      if (lowFoe < 0.42 && impactFoes >= 1) sc += 22;
      if (uh(ally) > 0.15 || ally.rt?.stunned || ally.rt?.rooted) sc += 14;
      const aRole = Se[ally.heroId]?.role;
      if ((aRole === 'marksman' || aRole === 'mage' || aRole === 'fighter') && nearFoes >= 1) sc += 8;
      if (distFromKg > 18 && nearFoes >= 1) sc += 6;
      if (underFoeTower) sc -= 28;
      if (nearFoes === 0 && !ally.inCombat) sc -= 12;
      return { ally, slot, sc, impactFoes, nearFoes, allyHpR, distFromKg, underFoeTower };
    };

    const pickBestAirdrop = (n, allowCloseCombat = false) => {
      const slots = n.me.h?._kgSlots || [];
      let best = null;
      for (let i = 0; i < KG_ALLY_SLOTS; i++) {
        const cand = scoreAirdrop(n, slots[i], allowCloseCombat);
        if (cand && (!best || cand.sc > best.sc)) best = cand;
      }
      return best;
    };

    const countSlots = (me) => {
      const slots = me.h?._kgSlots || [];
      let carrying = 0;
      let ready = 0;
      for (let i = 0; i < KG_ALLY_SLOTS; i++) {
        const s = slots[i];
        if (!s || s.isSelfFallback) continue;
        if (s.state === 'carrying' && s.itemId) carrying++;
        else if (s.state === 'ready' && s.itemId) ready++;
      }
      return { carrying, ready };
    };

    const nearDeliveryInfo = (n) => {
      const me = n.me;
      const slots = me.h?._kgSlots || [];
      const allies = n.v.alliedHeroes();
      let deliverCnt = 0;
      let urgentHeal = false;
      let hasLowManaAlly = false;
      for (let i = 0; i < allies.length; i++) {
        const a = allies[i];
        if (!a.alive || a.id === me.id || a.rt?.untargetable) continue;
        const d = ye(me.pos, a.pos);
        if (d > KG_AURA_RADIUS - 0.25) continue;
        if (slots.some((s) => !s.isSelfFallback && s.state === 'carrying' && s.ownerId === a.id && s.itemId)) {
          deliverCnt++;
        }
        const aHpR = a.hp / Math.max(1, a.stats?.maxHp || 1);
        const aMpR = a.stats?.maxMana > 0 ? a.mana / a.stats.maxMana : 1;
        if (aHpR < 0.72 || (a.inCombat && aHpR < 0.86)) urgentHeal = true;
        if (aMpR < 0.32 && a.stats?.maxMana > 0) hasLowManaAlly = true;
      }
      return { deliverCnt, urgentHeal, hasLowManaAlly };
    };

    const pickS2RescueAlly = (n) => {
      const me = n.me;
      const allies = n.v.alliedHeroes();
      for (let i = 0; i < allies.length; i++) {
        const a = allies[i];
        if (!a.alive || a.id === me.id || isKangarooSuppressed(a)) continue;
        const d = ye(me.pos, a.pos);
        if (d > 6.6) continue;
        const aHpR = a.hp / Math.max(1, a.stats?.maxHp || 1);
        const ccLeft = Math.max(uh(a), D3(a) >= 0.25 ? 0.5 : 0, a.rt?.stunned || a.rt?.rooted || a.rt?.silenced ? 0.4 : 0);
        let foeNearAlly = false;
        for (let fi = 0; fi < n.foesAll.length; fi++) {
          if (ye(a.pos, n.foesAll[fi].pos) <= 10.5) {
            foeNearAlly = true;
            break;
          }
        }
        if ((ccLeft > 0.16 && (foeNearAlly || aHpR < 0.72)) || (aHpR < 0.42 && foeNearAlly)) {
          return a;
        }
      }
      return null;
    };

    const canSteal = (me) =>
      kgIsUnlocked({ state: { time: 999 } }) &&
      !(me.rt?.stunned || me.rt?.silenced || me.rt?.airborne || isKangarooSuppressed(me)) &&
      !e5(me, 'kangaroo_ult_fly') &&
      me.h?._kgUlt?.phase !== 'flying';

    return {
      profile: { fleeHp: 0.24, recallHp: 0.32, engage: 0.86, initiator: false, diveBackline: 0.25, support: true },
      castMap: { cast_s1: 's1', cast_s2: 's2', cast_ult: 'ult' },
      engageReach: { slot: 's2', reach: 4.5 },
      threat: 0.72,

      combatAggro(n, _target, threshold) {
        const me = n.me;
        const medals = Math.max(0, Math.floor(me.h?._kgMedals || 0));
        if (medals >= 10) threshold *= 0.8;
        else if (medals >= 5) threshold *= 0.88;
        else if (medals >= 2) threshold *= 0.94;
        if (wn(n, 's1') && n.friendsNear >= 1) threshold *= 0.92;
        if (wn(n, 's2') && n.friendsNear >= 1) threshold *= 0.94;
        if (n.manaR < 0.18 && !(me.h?._kgSlots?.[KG_ALLY_SLOTS]?.state === 'carrying')) threshold *= 1.1;
        return threshold;
      },

      engageDist(n, _target, baseD) {
        return wn(n, 's2') ? baseD + 2.6 : baseD;
      },

      preAct(n) {
        const me = n.me;
        const h = me.h;
        const v = n.v;
        if (!h || !v) return false;

        // 0. 大招引导或升空期间专心飞跃，不被普攻/闪现/回城打断
        if (e5(me, 'kangaroo_ult_fly') || h._kgUlt?.phase === 'flying') {
          n.label = 'kg:ult-fly';
          return true;
        }
        if (e5(me, 'kangaroo_ult_chan') || h._kgUlt?.phase === 'channel') {
          n.label = 'kg:ult-chan';
          return true;
        }

        const unlocked = kgIsUnlocked(v.sim || { state: { time: n.time } });
        const slots = h._kgSlots || [];

        // 1. 被动 3 倍偷吃纪律：优先吃掉自己的 5 号位「拼好饭」，危急时刻才应急偷吃队友订单
        if (unlocked && canSteal(me)) {
          const selfSlot = slots[KG_ALLY_SLOTS];
          if (selfSlot && selfSlot.state === 'carrying' && selfSlot.itemId) {
            const needSelfEat =
              n.hpR < 0.56 ||
              (n.manaR < 0.3 && n.hpR < 0.88) ||
              (!n.nearFoe && n.hpR < 0.78 && n.time - (selfSlot.loadedAt || 0) > 4.0);
            if (needSelfEat) {
              v.command({ type: 'kangarooSteal', slotIdx: KG_ALLY_SLOTS });
            }
          } else if (n.hpR < 0.24 && n.nearFoe && n.nearFoeD < 7.5 && (n.dmgRate > 0 || !wn(n, 's2', true))) {
            // 绝境保命：抢吃状态最不急用（如已阵亡或拼好饭）的一份外卖反打/续命
            let emSlot = null;
            let emScore = -1e9;
            for (let i = 0; i < KG_ALLY_SLOTS; i++) {
              const sl = slots[i];
              if (!sl || sl.state !== 'carrying' || !sl.itemId) continue;
              const owner = v.unit(sl.ownerId);
              let sc = sl.itemId === 'pinhaofan' ? 20 : 8;
              if (!owner || !owner.alive) sc += 30;
              if (sc > emScore) {
                emScore = sc;
                emSlot = sl;
              }
            }
            if (emSlot) v.command({ type: 'kangarooSteal', slotIdx: emSlot.slotIdx });
          }
        }

        // 2. 二段大招「极速空投」窗口（刚回泉取货后 8 秒内）：智能择优砸向最佳团战/残血队友
        if (e5(me, 'kangaroo_ult_recast') && wn(n, 'ult', true)) {
          const recastBf = me.buffs.find((b) => b.id === 'kangaroo_ult_recast');
          const urgentWindow = (recastBf?.timeLeft ?? 8) < 2.6;
          const best = pickBestAirdrop(n, true);
          if (best && (best.sc >= 10 || urgentWindow)) {
            n.act.castTarget('ult', best.ally.id);
            n.label = 'kg:ult-recast';
            return true;
          }
        }

        // 3. Q「极速发货」：有携带对应货物的队友在 4.8m 内优先一键集体发单叠勋章，否则奶附近残血队友
        if (wn(n, 's1')) {
          const info = nearDeliveryInfo(n);
          const manaOk = x0(n, 's1') >= 0.14 || info.deliverCnt >= 1;
          if (manaOk && (info.deliverCnt >= 1 || info.urgentHeal || (info.hasLowManaAlly && x0(n, 's1') >= 0.25) || (n.hpR < 0.58 && x0(n, 's1') >= 0.2))) {
            n.act.castSelf('s1');
            n.label = info.deliverCnt >= 1 ? 'kg:s1-deliver' : 'kg:s1-heal';
            return true;
          }
        }

        // 4. E「超载」紧急救人：5.2~6.6m 内有队友吃控或残血被追，立刻开后座并给 60% 移速帮其解控上车
        if (wn(n, 's2') && !e5(me, 'kangaroo_overload') && (h._kgRiderId ?? -1) < 0) {
          const rescue = pickS2RescueAlly(n);
          if (rescue) {
            n.act.castSelf('s2');
            n.label = 'kg:s2-rescue';
            return true;
          }
        }

        // 5. 脱战大局观送单节奏（安全且不处于回城/塔下危机中）
        const safeMacro =
          unlocked &&
          !e5(me, 'recall') &&
          !v.busy() &&
          !n.inFoeRange &&
          n.dmgRate <= 0 &&
          n.hpR >= 0.44 &&
          n.time >= n.fleeUntil &&
          (!n.nearFoe || n.nearFoeD > 11.5);
        if (safeMacro) {
          const { carrying, ready } = countSlots(me);

          // 5a. 手上有货 -> 有价值高的前线战况直接开 R 全图空投，否则顺路跑去附近队友身边按 Q 发货叠勋章
          if (carrying > 0) {
            if (wn(n, 'ult') && n.hpR >= 0.55) {
              const best = pickBestAirdrop(n, false);
              if (best && best.sc >= 34) {
                n.act.castTarget('ult', best.ally.id);
                n.label = 'kg:ult-airdrop';
                return true;
              }
            }
            const s1Cd = me.skills?.s1?.cd ?? 0;
            if (s1Cd <= 2.5) {
              let walkTarget = null;
              let bestWalkScore = -1e9;
              for (let i = 0; i < KG_ALLY_SLOTS; i++) {
                const sl = slots[i];
                if (!sl || sl.isSelfFallback || sl.state !== 'carrying' || !sl.itemId) continue;
                const ally = v.unit(sl.ownerId);
                if (!ally || !ally.alive || ally.rt?.untargetable) continue;
                const ad = ye(me.pos, ally.pos);
                if (ad <= KG_AURA_RADIUS - 0.3 || ad > 22) continue;
                if (v.enemyStructureCovering(ally.pos, 0.4) || n.nearFoeFountain(ally.pos, 2.0)) continue;
                const sc = (ally.inCombat ? 14 : 0) + (1 - ally.hp / Math.max(1, ally.stats.maxHp)) * 12 - ad * 0.7;
                if (sc > bestWalkScore) {
                  bestWalkScore = sc;
                  walkTarget = ally;
                }
              }
              if (walkTarget) {
                const wd = ye(me.pos, walkTarget.pos);
                if (wd >= 10.5 && wd <= 21 && wn(n, 's2') && !e5(me, 'kangaroo_overload') && n.manaR >= 0.42 && (carrying >= 2 || walkTarget.inCombat)) {
                  n.act.castSelf('s2');
                }
                n.travel(walkTarget.pos.x, walkTarget.pos.y, 2.0);
                n.label = 'kg:deliver-walk';
                return true;
              }
            }
          }

          // 5b. 身上没队友单但外卖柜已囤货（>=2 单ready）-> 有大招直接火箭回泉自动装袋并触发二段全图空投！
          const homeD = ye(me.pos, n.home);
          const defUrgent = n.myStruct && n.myStructD < 16 && n.foeMinions.length >= 3 && n.foes.length >= 1;
          if (carrying === 0 && !defUrgent) {
            if (ready >= 2 && wn(n, 'ult') && !e5(me, 'kangaroo_ult_recast') && homeD > 22) {
              const anyFrontFight = n.friends.some((f) => f.inCombat) || v.alliedHeroes().some((f) => f.id !== me.id && f.alive && f.inCombat);
              if (ready >= 2 && (anyFrontFight || ready >= 3)) {
                n.act.castSelf('ult');
                n.label = 'kg:ult-restock';
                return true;
              }
            }
            if (ready >= 2 && homeD <= 20) {
              n.travel(n.home.x, n.home.y, 2.0);
              n.label = 'kg:locker-load';
              return true;
            }
          }
        }

        return false;
      },

      fight(n, target, { me, dist, hpRatio }) {
        if (e5(me, 'kangaroo_ult_chan') || e5(me, 'kangaroo_ult_fly')) return true;

        // 1. 团战中 Q 批量发单 + 双回光环（高耗蓝下优先用于发单或抬血/回蓝，满状态且无单可发时留蓝给大招与 E）
        if (wn(n, 's1')) {
          const info = nearDeliveryInfo(n);
          if (info.deliverCnt >= 1 || info.urgentHeal || info.hasLowManaAlly || n.hpR < 0.82 || (x0(n, 's1') >= 0.35 && dist <= 4.7 && hpRatio < 0.78)) {
            n.act.castSelf('s1');
            return true;
          }
        }

        // 2. E 技能：优先救旁边的残血/被控队友；单人贴身搏斗时用来 60% 爆发加速追击/黏人（未载人还会返还 50% 冷却）
        if (wn(n, 's2') && !e5(me, 'kangaroo_overload')) {
          const rescue = pickS2RescueAlly(n);
          const nearAlly = n.friendsNear >= 1 && n.friends.some((a) => ye(me.pos, a.pos) <= 5.5);
          const chaseGap = (n.fightAdv >= 0.92 || hpRatio < 0.65) && dist > me.stats.attackRange + target.radius + 0.5 && dist <= 8.6;
          if (rescue || (nearAlly && (n.hpR < 0.82 || dist <= 5.8)) || chaseGap) {
            n.act.castSelf('s2');
            return true;
          }
        }

        // 3. 大招：携带订单且战区队友能炸到多人（或队友亟需拯救+空投击飞）时果断起飞（不做无意义的残血原地逃跑式回泉）
        if (wn(n, 'ult') && n.hpR >= 0.42 && (n.heroesOnMe <= 1 || n.hpR >= 0.6)) {
          const best = pickBestAirdrop(n, true);
          if (best && (best.impactFoes >= 2 || (best.impactFoes >= 1 && best.distFromKg >= 7.5 && best.allyHpR < 0.65))) {
            n.act.castTarget('ult', best.ally.id);
            return true;
          }
        }
        return false;
      },

      lethal(n, target, { me, dist }) {
        if (e5(me, 'kangaroo_ult_chan') || e5(me, 'kangaroo_ult_fly')) return false;
        // 外卖勋章高额普攻附伤：缺一点移速摸到残血时直接开 E 爆发追杀一拳收掉
        if (
          wn(n, 's2') &&
          !e5(me, 'kangaroo_overload') &&
          dist > me.stats.attackRange + target.radius + 0.4 &&
          dist <= 8.4 &&
          (n.diving || !n.v.enemyStructureCovering(target.pos, 0.2))
        ) {
          n.act.castSelf('s2');
          return true;
        }
        // 残血近身发货/补蓝光环
        if (wn(n, 's1') && dist <= 4.7 && nearDeliveryInfo(n).deliverCnt >= 1) {
          n.act.castSelf('s1');
          return true;
        }
        // 队友刚好贴在远端残血目标脸上 + 我方手上有该队友订单：直接大招空投砸死！
        if (wn(n, 'ult') && dist >= 7.5 && n.hpR >= 0.45 && (n.diving || !n.v.enemyStructureCovering(target.pos, 0.2))) {
          const slots = me.h?._kgSlots || [];
          for (let i = 0; i < KG_ALLY_SLOTS; i++) {
            const sl = slots[i];
            if (!sl || sl.isSelfFallback || sl.state !== 'carrying' || sl.ownerId < 0) continue;
            const ally = n.v.unit(sl.ownerId);
            if (ally && ally.alive && ally.id !== me.id && ye(ally.pos, target.pos) <= KG_ULT_IMPACT_RADIUS - 0.3) {
              n.act.castTarget('ult', ally.id);
              return true;
            }
          }
        }
        return false;
      },

      poke(n, _target, { me, dist }) {
        if (e5(me, 'kangaroo_ult_chan') || e5(me, 'kangaroo_ult_fly')) return false;
        if (wn(n, 's1') && x0(n, 's1') >= 0.32 && dist <= 6.2) {
          const info = nearDeliveryInfo(n);
          if (info.deliverCnt >= 1 || info.urgentHeal) {
            n.act.castSelf('s1');
            return true;
          }
        }
        return false;
      },

      clear(n, list, isJungle, { me, minCnt }) {
        if (e5(me, 'kangaroo_ult_chan') || e5(me, 'kangaroo_ult_fly')) return false;
        if (wn(n, 's1') && list.length >= (isJungle ? 1 : minCnt)) {
          const info = nearDeliveryInfo(n);
          if (info.deliverCnt >= 1 || (x0(n, 's1') >= 0.42 && (info.urgentHeal || n.hpR < 0.72))) {
            n.act.castSelf('s1');
            return true;
          }
        }
        return false;
      },

      flee(n, _tx, _ty, { me, threatened }) {
        if (e5(me, 'kangaroo_ult_chan') || e5(me, 'kangaroo_ult_fly')) return true;
        // 1. E 技能 60% 爆发加速逃生，顺便能把身边残血队友也载走，没人上车则自动返还 50% CD
        if (wn(n, 's2', true) && !e5(me, 'kangaroo_overload') && (threatened || n.nearFoeD < 9.5 || n.dmgRate > 0)) {
          n.act.castSelf('s2');
          return true;
        }
        // 2. Q 技能原地奶一口扛伤（撤退经过队友顺带发货）
        if (wn(n, 's1', true) && (n.hpR < 0.62 || nearDeliveryInfo(n).deliverCnt >= 1)) {
          n.act.castSelf('s1');
          return true;
        }
        // 3. 绝境 R 逃生：有安全远处队友的订单直接空投借位飞走；没队友单且不是贴脸秒杀距离则原地火箭回泉
        if (wn(n, 'ult', true) && n.hpR < 0.34 && (threatened || n.dmgRate > 0)) {
          const slots = me.h?._kgSlots || [];
          const hasOrd = slots.some((s) => !s.isSelfFallback && s.state === 'carrying' && s.ownerId >= 0);
          if (hasOrd) {
            let safeAlly = null;
            let bestHome = 1e9;
            const myHomeD = ye(me.pos, n.home);
            for (let i = 0; i < KG_ALLY_SLOTS; i++) {
              const sl = slots[i];
              if (!sl || sl.isSelfFallback || sl.state !== 'carrying' || sl.ownerId < 0) continue;
              const ally = n.v.unit(sl.ownerId);
              if (!ally || !ally.alive || ally.id === me.id || ally.rt?.untargetable) continue;
              if (n.v.enemyStructureCovering(ally.pos, 0.5) || n.nearFoeFountain(ally.pos, 2.5)) continue;
              const aHomeD = ye(ally.pos, n.home);
              if (ye(me.pos, ally.pos) > 13 && aHomeD < myHomeD - 4 && n.advantageAt(ally.pos.x, ally.pos.y) >= 0.95 && aHomeD < bestHome) {
                bestHome = aHomeD;
                safeAlly = ally;
              }
            }
            if (safeAlly) {
              n.act.castTarget('ult', safeAlly.id);
              return true;
            }
          } else if (!n.nearFoe || n.nearFoeD >= 3.0) {
            n.act.castSelf('ult');
            return true;
          }
        }
        return false;
      },
    };
    function meOrNull(n) {
      return n.me;
    }
  })(),

  renderSync(Q, D, O, dtPole) {
    const dt = Math.min(0.1, Math.max(0.001, dtPole || 0.016));
    O.kgOverload = Q.buffs.some((bf) => bf.id === 'kangaroo_overload');
    O.kgS2Rush = Q.buffs.some((bf) => bf.id === 'kangaroo_s2_rush');
    const chanBf = Q.buffs.find((bf) => bf.id === 'kangaroo_ult_chan');
    const flyBf = Q.buffs.find((bf) => bf.id === 'kangaroo_ult_fly');
    O.kgUltChan = !!chanBf;
    O.kgUltChanP = chanBf ? Math.max(0, Math.min(1, 1 - chanBf.timeLeft / Math.max(0.1, chanBf.duration || 2.0))) : 0;
    O.kgUltFly = !!flyBf;
    const ust = Q.h?._kgUlt;
    const flyP = ust && ust.phase === 'flying' ? Math.max(0, Math.min(1, ust.elapsed / Math.max(0.1, ust.flyDur || 1.2))) : 0;
    O.kgUltFlyP = flyP;
    // 火箭仰角：爬升 (-0.82 rad 抬头冲天) -> 高空平飞 (-0.14 rad) -> 降落收刹 (+0.30 rad)
    O.kgUltPitch = O.kgUltFly
      ? flyP < 0.34
        ? -0.82 * Math.sin((flyP / 0.34) * Math.PI * 0.5)
        : flyP < 0.72
          ? -0.82 + ((flyP - 0.34) / 0.38) * 0.68
          : -0.14 + ((flyP - 0.72) / 0.28) * 0.44
      : 0;
    O.kgAura = Q.buffs.some((bf) => bf.id === 'kangaroo_aura');
    O.kgHasRider = !!(Q.kgRiderId >= 0 || (Q.h && Q.h._kgRiderId >= 0));

    // 连续转向输入：绕开引擎 I.turn (>5 rad/s 才触发且只亮一帧) 的硬阈值，
    // 直接融合实测角速度 D.yawRate 与朝向残差，让大小弯道与原地转向都能清晰打满车把与车身倾角
    const wantYaw = Math.PI * 0.5 - (Q.facing ?? 0);
    let yawErr = wantYaw - (D.yaw ?? wantYaw);
    yawErr -= Math.round(yawErr / oe) * oe;
    const turnVel = (D.yawRate || 0) + yawErr * 8.0;
    const rawAbs = Math.max(0, Math.abs(turnVel) - 0.06);
    const steerMag = rawAbs > 0 ? Math.min(1, Math.pow(rawAbs / 2.2, 0.62)) : 0;
    const targetSteer = Math.sign(turnVel) * steerMag;
    const curSteer = D.kgSteer || 0;
    const steerRate = Math.abs(targetSteer) > Math.abs(curSteer) ? 22 : 6.0;
    D.kgSteer = curSteer + (targetSteer - curSteer) * (1 - Math.exp(-steerRate * dt));
    O.kgSteer = D.kgSteer;

    const stepMoved = Math.hypot((Q.pos?.x ?? 0) - (Q.prevPos?.x ?? 0), (Q.pos?.y ?? 0) - (Q.prevPos?.y ?? 0));
    const isMoving = O.kgUltFly || Q.anim === 'move' || Q.anim === 'run' || Q.anim === 'turnL' || Q.anim === 'turnR' || stepMoved > 0.008;

    // E 技能翘头进度 + 3D 残影激活（2秒爆发冲刺全程残影 + 超载高速移动残影）
    const wantWheelie = O.kgUltFly ? 0 : O.kgS2Rush ? 1.0 : O.kgOverload ? (isMoving ? 0.64 : 0.42) : 0;
    const curWheelie = D.kgWheelie || 0;
    const wRate = wantWheelie > curWheelie ? 18 : 6.5;
    D.kgWheelie = curWheelie + (wantWheelie - curWheelie) * (1 - Math.exp(-wRate * dt));
    O.kgWheelie = D.kgWheelie;
    D.ghostTint = 'kangaroo';
    if (O.kgS2Rush || O.kgUltFly || (O.kgOverload && isMoving)) {
      O.mode |= 131072;
    }

    const speedSpin = O.kgUltFly ? 26 : isMoving ? (O.kgS2Rush ? 24 : O.kgOverload ? 17 : 11) : Math.abs(D.kgSteer) * 4.5;
    D.kgWheelSpin = ((D.kgWheelSpin || 0) + speedSpin * dt) % oe;
    O.kgWheelSpin = D.kgWheelSpin;
  },

  pose: (() => {
    const KG = {
      root: 1,
      pivot: 2,
      chassis: 4,
      wheelR: 5,
      pelvis: 25,
      torso: 26,
      head: 27,
      snout: 45,
      earL: 47,
      earR: 51,
      lShld: 54,
      lElb: 55,
      lGlove: 56,
      rShld: 79,
      rElb: 80,
      rGlove: 81,
      lLeg: 116,
      rLeg: 130,
      tail: [145, 149, 153, 157, 161],
      boxLid: [176, 177],
      flag: 189,
      steer: 197,
      wheelF: 199,
      gripR: 216,
      gripL: 222,
      parcel: 238,
      torsoChain: [0, 1, 2, 3, 4, 25, 26],
      gripRChain: [0, 1, 2, 3, 196, 197, 216],
      gripLChain: [0, 1, 2, 3, 196, 197, 222],
      L1: 0.418,
      L2: 0.418,
    };

    const _q0 = new Float32Array(4);
    const _q1 = new Float32Array(4);
    const _q2 = new Float32Array(4);
    const _qInv = new Float32Array(4);
    const _v0 = new Float32Array(3);
    const _v1 = new Float32Array(3);
    const _v2 = new Float32Array(3);
    const _v3 = new Float32Array(3);
    const _fkP = new Float32Array(3);
    const _fkQ = new Float32Array(4);
    const _fkS = new Float32Array(3);
    const _gLP = new Float32Array(3);
    const _gRP = new Float32Array(3);

    function smoothstep(a, b, x) {
      const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return u * u * (3 - 2 * u);
    }

    function qMulLocal(a, b, out) {
      const ax = a[0];
      const ay = a[1];
      const az = a[2];
      const aw = a[3];
      const bx = b[0];
      const by = b[1];
      const bz = b[2];
      const bw = b[3];
      out[0] = aw * bx + ax * bw + ay * bz - az * by;
      out[1] = aw * by - ax * bz + ay * bw + az * bx;
      out[2] = aw * bz + ax * by - ay * bx + az * bw;
      out[3] = aw * bw - ax * bx - ay * by - az * bz;
    }

    function qRotLocal(q, x, y, z, out) {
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

    function qFromToY(bx, by, bz, out) {
      const bl = Math.hypot(bx, by, bz) || 1;
      bx /= bl;
      by /= bl;
      bz /= bl;
      // 袋鼠单王手臂绑定沿局部 +Y: (0, +1, 0) -> (bx, by, bz)
      const dot = by;
      if (dot < -0.9999) {
        out[0] = 0;
        out[1] = 0;
        out[2] = 1;
        out[3] = 0;
        return;
      }
      const cx = bz;
      const cy = 0;
      const cz = -bx;
      const w = 1 + dot;
      const l = Math.hypot(cx, cy, cz, w) || 1;
      out[0] = cx / l;
      out[1] = cy / l;
      out[2] = cz / l;
      out[3] = w / l;
    }

    // 求解两骨手臂 IK，并把拳套掌心 (+Z local) 拧向目标朝向 (palmX, palmY, palmZ) 避免翻掌做体操
    function kgSolveArmY(rig, R, shldJ, elbJ, tx, ty, tz, px, py, pz, palmX = 0, palmY = -1, palmZ = 0) {
      evalChainFK(rig, R, KG.torsoChain, _fkP, _fkQ, _fkS);
      const L = rig.local;
      const sp = shldJ * 3;
      qRotLocal(_fkQ, (L[sp] + R.t[sp]) * _fkS[0], (L[sp + 1] + R.t[sp + 1]) * _fkS[1], (L[sp + 2] + R.t[sp + 2]) * _fkS[2], _v0);
      const sx = _fkP[0] + _v0[0];
      const sy = _fkP[1] + _v0[1];
      const sz = _fkP[2] + _v0[2];
      _qInv[0] = -_fkQ[0];
      _qInv[1] = -_fkQ[1];
      _qInv[2] = -_fkQ[2];
      _qInv[3] = _fkQ[3];
      qRotLocal(_qInv, tx - sx, ty - sy, tz - sz, _v0);
      qRotLocal(_qInv, px, py, pz, _v1);
      qRotLocal(_qInv, palmX, palmY, palmZ, _v3);

      const rawD = Math.hypot(_v0[0], _v0[1], _v0[2]) || 1e-4;
      const d = Math.min(KG.L1 + KG.L2 - 0.015, Math.max(0.05, rawD));
      const dx = _v0[0] / rawD;
      const dy = _v0[1] / rawD;
      const dz = _v0[2] / rawD;
      const pdot = _v1[0] * dx + _v1[1] * dy + _v1[2] * dz;
      let bx = _v1[0] - dx * pdot;
      let by = _v1[1] - dy * pdot;
      let bz = _v1[2] - dz * pdot;
      let bl = Math.hypot(bx, by, bz);
      if (bl < 1e-4) {
        bx = 0;
        by = 0;
        bz = -1;
        bl = 1;
      }
      bx /= bl;
      by /= bl;
      bz /= bl;

      const cosA = Math.min(1, Math.max(-1, (KG.L1 * KG.L1 + d * d - KG.L2 * KG.L2) / (2 * KG.L1 * d)));
      const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
      const ux = dx * cosA + bx * sinA;
      const uy = dy * cosA + by * sinA;
      const uz = dz * cosA + bz * sinA;

      qFromToY(ux, uy, uz, _q0);
      setQ(R, shldJ, _q0);

      const fx = dx * d - ux * KG.L1;
      const fy = dy * d - uy * KG.L1;
      const fz = dz * d - uz * KG.L1;
      const fl = Math.hypot(fx, fy, fz) || 1;
      const fux = fx / fl;
      const fuy = fy / fl;
      const fuz = fz / fl;
      _qInv[0] = -_q0[0];
      _qInv[1] = -_q0[1];
      _qInv[2] = -_q0[2];
      _qInv[3] = _q0[3];
      qRotLocal(_qInv, fux, fuy, fuz, _v2);
      qFromToY(_v2[0], _v2[1], _v2[2], _q1);
      setQ(R, elbJ, _q1);

      // 计算小臂在 torso 空间下的姿态，并把拳套绕小臂 +Y 旋转到掌心朝向 _v3（消除扭麻花手腕）
      qMulLocal(_q0, _q1, _q2);
      qRotLocal(_q2, 0, 0, 1, _v2); // 当前拳套掌心 (+Z local) 在 torso 空间的方向
      const dt1 = _v3[0] * fux + _v3[1] * fuy + _v3[2] * fuz;
      let pxT = _v3[0] - fux * dt1;
      let pyT = _v3[1] - fuy * dt1;
      let pzT = _v3[2] - fuz * dt1;
      const ptl = Math.hypot(pxT, pyT, pzT);
      if (ptl > 1e-4) {
        pxT /= ptl;
        pyT /= ptl;
        pzT /= ptl;
        const cdot = Math.max(-1, Math.min(1, _v2[0] * pxT + _v2[1] * pyT + _v2[2] * pzT));
        const cx = _v2[1] * pzT - _v2[2] * pyT;
        const cy = _v2[2] * pxT - _v2[0] * pzT;
        const cz = _v2[0] * pyT - _v2[1] * pxT;
        const sdot = cx * fux + cy * fuy + cz * fuz;
        const roll = Math.atan2(sdot, cdot);
        setEuler(R, shldJ + 2, 0, roll, 0);
      } else {
        setId(R, shldJ + 2);
      }

      R.s[shldJ * 3] = 1;
      R.s[shldJ * 3 + 1] = 1;
      R.s[shldJ * 3 + 2] = 1;
    }

    function hideParcel(R) {
      const p3 = KG.parcel * 3;
      R.s[p3] = 0.001;
      R.s[p3 + 1] = 0.001;
      R.s[p3 + 2] = 0.001;
    }

    function setTail(R, pitch, yawAmp, speed, t) {
      for (let i = 0; i < KG.tail.length; i++) {
        const phase = t * speed - i * 0.55;
        setEuler(R, KG.tail[i], pitch * (i === 0 ? 1 : 0.35), Math.sin(phase) * yawAmp, 0);
      }
    }

    function lockLeftToGrip(rig, R) {
      evalChainFK(rig, R, KG.gripLChain, _gLP, _q2, _fkS);
      kgSolveArmY(rig, R, KG.lShld, KG.lElb, _gLP[0], _gLP[1], _gLP[2], 0.35, -0.32, -0.88, -0.42, -0.9, 0.0);
    }

    function lockRightToGrip(rig, R) {
      evalChainFK(rig, R, KG.gripRChain, _gRP, _q2, _fkS);
      kgSolveArmY(rig, R, KG.rShld, KG.rElb, _gRP[0], _gRP[1], _gRP[2], -0.35, -0.32, -0.88, 0.42, -0.9, 0.0);
    }

    function lockHandsToGrips(rig, R) {
      lockLeftToGrip(rig, R);
      lockRightToGrip(rig, R);
    }

    return {
      override(R, I, out, rig, _resetPose, poseH) {
        if (!rig || R.q.length < 245 * 4) return false;
        const st = I.anim;
        if (st.startsWith('emote_') || st === 'cheer' || st === 'revive') return false;

        // 以 walk 第 0 帧为坐姿底板（双脚稳踩脚踏、车架零跷头）
        const baseWalk = poseH.pick('walk', 'idle');
        if (baseWalk) poseH.hold(R, baseWalk, 0);
        hideParcel(R);

        const t = I.time || 0;
        const p = Math.max(0, Math.min(1, I.p || 0));
        const spin = I.kgWheelSpin ?? t * 10;
        const effSteer = st === 'turnL' ? 0.92 : st === 'turnR' ? -0.92 : I.kgSteer || 0;
        const steerAng = effSteer * 0.64;

        // 1. 火箭升空全图飞跃态（大招空中阶段）
        if (I.kgUltFly) {
          I.clip = 'air';
          const flyPitch = I.kgUltPitch || -0.38;
          const vib = Math.sin(t * 58) * 0.018;
          setEuler(R, KG.pivot, flyPitch + vib, 0, Math.sin(t * 16) * 0.04);
          setEuler(R, KG.steer, 0, 0, 0);
          setEuler(R, KG.wheelR, spin * 1.4, 0, 0);
          setEuler(R, KG.wheelF, spin * 1.4, 0, 0);
          setEuler(R, KG.torso, 0.32, -0.22, 0);
          setEuler(R, KG.head, -0.22 - flyPitch * 0.35, 0.16, 0);
          setEuler(R, KG.earL, -0.58 + Math.sin(t * 28) * 0.08, 0, -0.18);
          setEuler(R, KG.earR, -0.58 - Math.sin(t * 28) * 0.08, 0, 0.18);
          setEuler(R, KG.flag, -0.68, Math.sin(t * 26) * 0.42, 0);
          setTail(R, -0.28, 0.18, 22, t);
          for (let i = 0; i < KG.boxLid.length; i++) setEuler(R, KG.boxLid[i], -0.22, 0, 0);
          lockLeftToGrip(rig, R);
          evalChainFK(rig, R, KG.gripRChain, _gRP, _q2, _fkS);
          const sf = Math.sin(flyPitch);
          const cf = Math.cos(flyPitch);
          kgSolveArmY(
            rig,
            R,
            KG.rShld,
            KG.rElb,
            _gRP[0] + 0.08,
            _gRP[1] - 0.68 * sf + 0.26 * cf,
            _gRP[2] + 0.68 * cf + 0.26 * sf,
            -0.35,
            0.25,
            -0.4,
            0.7,
            -0.7,
            0.0,
          );
          out.glow = 2.45 + 0.35 * Math.sin(t * 18);
          return true;
        }

        // 2. 大招火箭预热蓄力态
        if (I.kgUltChan || st === 'cast_ult' || st === 'channel') {
          I.clip = 'chant';
          const cp = I.kgUltChan ? I.kgUltChanP || 0 : p;
          const shake = Math.sin(t * 48) * (0.015 + 0.04 * cp);
          R.t[KG.root * 3 + 1] -= 0.06 * cp;
          setEuler(R, KG.pivot, -0.16 - 0.18 * cp + shake, 0, shake * 0.8);
          setEuler(R, KG.steer, 0, steerAng * 0.4, 0);
          setEuler(R, KG.wheelR, t * (6 + 18 * cp), 0, 0);
          setEuler(R, KG.wheelF, 0, 0, 0);
          setEuler(R, KG.torso, 0.28 + 0.1 * cp, 0, 0);
          setEuler(R, KG.head, -0.24 - 0.12 * cp, 0, 0);
          setEuler(R, KG.earL, -0.25 * cp, 0, -0.12);
          setEuler(R, KG.earR, -0.25 * cp, 0, 0.12);
          setEuler(R, KG.flag, -0.35 * cp, Math.sin(t * 18) * 0.25, 0);
          setTail(R, -0.15, 0.14, 14, t);
          lockHandsToGrips(rig, R);
          out.glow = 1.65 + 0.9 * cp;
          return true;
        }

        // 3. 拳击重拳普攻（左右交替出拳：非出拳手紧握车把撑稳，出拳手蓄力->瞬间爆冲挥勾->顺滑回把）
        if (st === 'attack' || st === 'attack2') {
          const isLeft = st === 'attack2' || (st === 'attack' && ((I.variant || 0) & 1) === 1);
          I.clip = isLeft ? 'attackL' : 'attack';
          const side = isLeft ? 1 : -1;

          // 四段式拳击曲线（命中点精确落在 windup = 0.27）
          const coilIn = smoothstep(0.0, 0.12, p);
          const punchOut = smoothstep(0.12, 0.27, p);
          const punchCurve = 1 - Math.pow(1 - punchOut, 2.6);
          const holdFollow = smoothstep(0.27, 0.42, p);
          const retGrip = smoothstep(0.42, 1.0, p);

          const wind = coilIn * (1 - punchCurve);
          const ext = punchCurve * (1 - retGrip);
          const arcSwing = Math.sin(punchCurve * Math.PI) * (1 - retGrip);

          // 车把转向照常联动；出拳时车身微微前压倾身发力（保持 E 翘头姿态）
          const w = I.kgWheelie || 0;
          const torsoPitch = 0.16 + 0.16 * w - 0.06 * wind + 0.22 * ext - 0.04 * holdFollow * (1 - retGrip);
          const torsoYaw = side * 0.24 * wind - side * 0.44 * ext;
          const pivotPitch = -0.44 * w - 0.03 * wind + 0.05 * ext;
          const pivotRoll = -steerAng * 0.28 + side * 0.05 * ext;

          R.t[KG.root * 3 + 1] += 0.16 * w;
          setEuler(R, KG.pivot, pivotPitch, 0, pivotRoll);
          setEuler(R, KG.steer, 0, steerAng * 0.75, 0);
          setEuler(R, KG.wheelR, spin, 0, 0);
          setEuler(R, KG.wheelF, spin * (1 + 0.4 * w), 0, 0);
          setEuler(R, KG.torso, torsoPitch, torsoYaw, -side * 0.06 * ext);
          setEuler(R, KG.head, -0.14 + 0.18 * w - 0.05 * ext, -torsoYaw * 0.78 + steerAng * 0.25, side * 0.05 * ext);
          setEuler(R, KG.earL, -0.14 * ext - 0.04 * wind - 0.22 * w, 0, -0.08);
          setEuler(R, KG.earR, -0.14 * ext - 0.04 * wind - 0.22 * w, 0, 0.08);
          setEuler(R, KG.flag, -0.12 * ext - 0.34 * w, Math.sin(t * 14) * 0.18, 0);
          setTail(R, 0.08 + 0.1 * ext - 0.16 * w, 0.14, 12, t);

          // 支撑手稳稳握住车把，出拳手从车把位置平滑拉回肋侧蓄力，再贴身弧线轰向目标，最后顺滑回把
          evalChainFK(rig, R, isLeft ? KG.gripLChain : KG.gripRChain, isLeft ? _gLP : _gRP, _q2, _fkS);
          const gripP = isLeft ? _gLP : _gRP;

          // 蓄力点（肋侧拳架）-> 击打点（保持肘部自然微屈，绝对不伸直成僵硬棍）
          const chX = side * 0.36;
          const chY = 1.18;
          const chZ = 0.22;
          const hitX = side * 0.06 + side * 0.16 * arcSwing;
          const hitY = 1.24 + 0.03 * arcSwing;
          const hitZ = 0.96 - 0.06 * holdFollow * (1 - retGrip);

          // 插值：车把 -> 蓄力 -> 出拳 -> 回车把
          let fistX;
          let fistY;
          let fistZ;
          const leave = smoothstep(0.0, 0.1, p);
          const active = leave * (1 - retGrip);
          const pxBase = chX + (hitX - chX) * punchCurve;
          const pyBase = chY + (hitY - chY) * punchCurve;
          const pzBase = chZ + (hitZ - chZ) * punchCurve;
          fistX = gripP[0] + (pxBase - gripP[0]) * active;
          fistY = gripP[1] + (pyBase - gripP[1]) * active;
          fistZ = gripP[2] + (pzBase - gripP[2]) * active;

          if (isLeft) {
            lockRightToGrip(rig, R);
            kgSolveArmY(
              rig,
              R,
              KG.lShld,
              KG.lElb,
              fistX,
              fistY,
              fistZ,
              0.68,
              -0.18,
              -0.52,
              -0.82 * ext - 0.35 * (1 - ext),
              -0.55 - 0.35 * (1 - ext),
              0.08,
            );
          } else {
            lockLeftToGrip(rig, R);
            kgSolveArmY(
              rig,
              R,
              KG.rShld,
              KG.rElb,
              fistX,
              fistY,
              fistZ,
              -0.68,
              -0.18,
              -0.52,
              0.82 * ext + 0.35 * (1 - ext),
              -0.55 - 0.35 * (1 - ext),
              0.08,
            );
          }
          out.glow = 1.1 + 1.25 * ext;
          return true;
        }

        // 4. 一技能发货/偷吃：箱盖弹出，左手稳握车把，右手从车把回身取出亮橙外卖盒前递
        if (st === 'cast_s1') {
          I.clip = 'attackL';
          const w = I.kgWheelie || 0;
          const grab = smoothstep(0.0, 0.25, p);
          const toss = smoothstep(0.25, 0.72, p);
          const ret = smoothstep(0.72, 1.0, p);
          const arc = Math.sin(p * Math.PI);
          R.t[KG.root * 3 + 1] += 0.15 * w;
          setEuler(R, KG.pivot, -0.44 * w - 0.05 * arc, 0, -steerAng * 0.28);
          setEuler(R, KG.steer, 0, steerAng * 0.85, 0);
          setEuler(R, KG.wheelR, spin, 0, 0);
          setEuler(R, KG.wheelF, spin * (1 + 0.4 * w), 0, 0);
          setEuler(R, KG.torso, 0.16 + 0.16 * w + 0.12 * arc, -0.26 * (toss * (1 - ret)), 0);
          setEuler(R, KG.head, -0.14 + 0.18 * w, 0.2 * arc + steerAng * 0.25, 0);
          setTail(R, 0.1 - 0.16 * w, 0.14, 12, t);
          for (let i = 0; i < KG.boxLid.length; i++) setEuler(R, KG.boxLid[i], -0.45 * arc, 0, 0);

          const p3 = KG.parcel * 3;
          const sc = 0.92 + 0.34 * arc;
          R.s[p3] = sc;
          R.s[p3 + 1] = sc;
          R.s[p3 + 2] = sc;
          R.t[p3] = -0.38 + 0.22 * p;
          R.t[p3 + 1] = 0.28 + 0.5 * arc;
          R.t[p3 + 2] = -0.32 + 0.72 * p;
          setEuler(R, KG.parcel, 0.4 * p, 0.8 * arc, 0.2 * arc);

          lockLeftToGrip(rig, R);
          evalChainFK(rig, R, KG.gripRChain, _gRP, _q2, _fkS);
          const act = grab * (1 - ret);
          const tx = -0.34 + 0.22 * toss;
          const ty = 1.15 + 0.46 * Math.sin(toss * Math.PI);
          const tz = 0.05 + 0.82 * toss;
          kgSolveArmY(
            rig,
            R,
            KG.rShld,
            KG.rElb,
            _gRP[0] + (tx - _gRP[0]) * act,
            _gRP[1] + (ty - _gRP[1]) * act,
            _gRP[2] + (tz - _gRP[2]) * act,
            -0.48,
            -0.2,
            -0.55,
            0.5,
            -0.8,
            0.0,
          );
          out.glow = 1.2 + 1.45 * arc;
          return true;
        }

        // 5. 二技能超载启动：车头猛然翘起，左手稳握把，回头挥右手招呼队友上后座
        if (st === 'cast_s2') {
          I.clip = 'attackR';
          const arc = Math.sin(p * Math.PI);
          const wp = Math.max(I.kgWheelie || 0, smoothstep(0.0, 0.36, p));
          const active = smoothstep(0.0, 0.22, p) * (1 - smoothstep(0.75, 1.0, p));
          R.t[KG.root * 3 + 1] += 0.18 * wp;
          setEuler(R, KG.pivot, -0.5 * wp - 0.05 * arc, 0, -steerAng * 0.28);
          setEuler(R, KG.steer, 0, steerAng * 0.85, 0);
          setEuler(R, KG.wheelR, spin, 0, 0);
          setEuler(R, KG.wheelF, spin + t * 8 * wp, 0, 0);
          setEuler(R, KG.torso, 0.14 + 0.22 * wp, 0.34 * active, 0);
          setEuler(R, KG.head, -0.1 + 0.22 * wp, -0.52 * active + steerAng * 0.2, 0);
          setEuler(R, KG.earL, 0.12 * arc - 0.28 * wp, 0, -0.15);
          setEuler(R, KG.earR, 0.12 * arc - 0.28 * wp, 0, 0.15);
          setEuler(R, KG.flag, -0.38 * wp, Math.sin(t * 18) * 0.26, 0);
          for (let i = 0; i < KG.boxLid.length; i++) setEuler(R, KG.boxLid[i], -0.32 * arc, 0, 0);
          setTail(R, 0.18 - 0.26 * wp, 0.2, 14, t);
          lockLeftToGrip(rig, R);
          evalChainFK(rig, R, KG.gripRChain, _gRP, _q2, _fkS);
          const waveZ = -0.18 + 0.18 * Math.sin(p * oe);
          kgSolveArmY(
            rig,
            R,
            KG.rShld,
            KG.rElb,
            _gRP[0] + (-0.48 - _gRP[0]) * active,
            _gRP[1] + (1.48 + 0.14 * arc - _gRP[1]) * active,
            _gRP[2] + (waveZ - _gRP[2]) * active,
            -0.42,
            -0.2,
            -0.55,
            0.4,
            -0.8,
            0.0,
          );
          out.glow = 1.65 + 1.3 * arc;
          return true;
        }

        // 6. 骑行 / 转向 / 急停 / 超载翘头疾驰
        const w = I.kgWheelie || 0;
        const moving = st === 'move' || st === 'run' || st === 'turnL' || st === 'turnR';
        if (moving || st === 'stop') {
          I.clip = moving ? (I.kgOverload ? 'accelM' : 'walk') : 'stop';
          const bob = moving ? Math.sin(t * (I.kgS2Rush ? 18 : I.kgOverload ? 15 : 10)) * (I.kgS2Rush ? 0.036 : I.kgOverload ? 0.025 : 0.015) : 0;
          const lean = moving ? effSteer * 0.22 : effSteer * 0.08;
          const pitch = st === 'stop' ? (w > 0.08 ? -0.26 * w : 0.12 * (1 - p)) : w > 0.02 ? -0.5 * w + bob : I.slow ? 0.02 : -0.04 + bob;
          R.t[KG.root * 3 + 1] += Math.abs(bob) * 0.6 + 0.18 * w;
          setEuler(R, KG.pivot, pitch, 0, -lean);
          setEuler(R, KG.steer, 0, steerAng, 0);
          setEuler(R, KG.wheelR, spin, 0, 0);
          setEuler(R, KG.wheelF, spin * (1 + 0.45 * w), 0, 0);
          setEuler(R, KG.torso, (I.kgOverload ? 0.26 : 0.2) + 0.2 * w, effSteer * 0.15, -lean * 0.35);
          setEuler(R, KG.head, (I.kgOverload ? -0.18 : -0.14) + 0.22 * w, effSteer * 0.36, -lean * 0.25);
          setEuler(R, KG.earL, (I.kgOverload ? -0.24 : -0.1) - 0.24 * w + Math.sin(t * 14) * 0.07, 0, -0.08);
          setEuler(R, KG.earR, (I.kgOverload ? -0.24 : -0.1) - 0.24 * w - Math.sin(t * 14) * 0.07, 0, 0.08);
          setEuler(R, KG.flag, -0.18 - 0.36 * w, Math.sin(t * (I.kgOverload ? 18 : 11)) * 0.26 - effSteer * 0.22, 0);
          setTail(R, 0.04 - 0.22 * w, I.kgOverload ? 0.15 : 0.09, I.kgOverload ? 15 : 9, t);
          if (I.kgOverload) {
            for (let i = 0; i < KG.boxLid.length; i++) setEuler(R, KG.boxLid[i], -0.24 - 0.06 * Math.sin(t * 10), 0, 0);
          }
          lockHandsToGrips(rig, R);
          out.glow = I.kgS2Rush ? 1.75 + 0.25 * Math.sin(t * 12) : I.kgOverload ? 1.38 + 0.18 * Math.sin(t * 8) : 1.05;
          return true;
        }

        // 7. 沉稳待机呼吸（支持原地转弯打把 & E 技能炫技翘头）：双手稳扶车把、双脚稳踩脚踏
        I.clip = 'idle';
        const breath = Math.sin(t * 2.6);
        const look = Math.sin(t * 1.15) * 0.16;
        const idleSteer = Math.abs(effSteer) > 0.02 ? steerAng * 0.85 : look * 0.3;
        R.t[KG.root * 3 + 1] += 0.012 * breath + 0.16 * w;
        setEuler(R, KG.pivot, w > 0.02 ? -0.45 * w + 0.024 * breath : 0.012 * breath, 0, -effSteer * 0.08);
        setEuler(R, KG.steer, 0, idleSteer, 0);
        setEuler(R, KG.wheelR, spin, 0, 0);
        setEuler(R, KG.wheelF, spin + t * 5 * w, 0, 0);
        setEuler(R, KG.torso, 0.17 + 0.2 * w + 0.03 * breath, look * 0.2 + effSteer * 0.12, 0);
        setEuler(R, KG.head, -0.12 + 0.2 * w - 0.02 * breath, look * 0.65 + effSteer * 0.3, Math.sin(t * 1.9) * 0.04);
        setEuler(R, KG.earL, 0.04 - 0.24 * w + Math.sin(t * 3.4) * 0.07, 0, -0.08);
        setEuler(R, KG.earR, 0.04 - 0.24 * w + Math.cos(t * 3.4) * 0.07, 0, 0.08);
        setEuler(R, KG.flag, -0.06 - 0.32 * w, Math.sin(t * (3.5 + 10 * w)) * (0.1 + 0.14 * w), 0);
        setTail(R, 0.06 - 0.22 * w, 0.08 + 0.06 * w, 3.2 + 8 * w, t);
        if (I.kgOverload) {
          for (let i = 0; i < KG.boxLid.length; i++) setEuler(R, KG.boxLid[i], -0.2 - 0.05 * breath, 0, 0);
        }
        lockHandsToGrips(rig, R);
        out.glow = I.kgS2Rush ? 1.65 + 0.2 * Math.sin(t * 10) : I.kgOverload ? 1.32 + 0.15 * Math.sin(t * 6) : 1 + 0.08 * breath;
        return true;
      },
      post(R, I) {
        if (!R || R.s.length < 245 * 3) return;
        if (I.anim !== 'cast_s1') {
          hideParcel(R);
        }
        if (I.kgOverload && I.anim !== 'cast_s1' && !I.kgUltFly) {
          addEuler(R, KG.boxLid[0], -0.08, 0, 0);
        }
      },
    };
  })(),
});
