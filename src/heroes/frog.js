// frog.js — 丑黄蛤蟆（蹦跳毒包大舌头）
import { aiKit, fxKit, poseKit, registerHero, sfxKit, simKit, specKit, svgKit } from '../hero-registry.js';

const { At } = sfxKit;
const { W, Lt, oe, Lr, qe, sn, Xt, Mt, $n, Ks, oi } = fxKit;
const { Rs, dn, je, We, xe } = svgKit;
const { bi, ze, Gi, Nh, Se } = specKit;
const { _o, zh, ds, Hm, fW, dW, Wn, Va, Ba, Dh, yS, Pr, Cs, iu, Hl } = simKit;
const { ye, e5, wn, x0, $s, _s, Bt, S1 } = aiKit;
const { addEuler } = poseKit;

const FgYellowHot = Lt(0xffe866);
const FgYellow = Lt(0xd4b62a);
const FgSlimeHot = Lt(0xc8f542);
const FgSlime = Lt(0x7ca81c);
const FgBoilHot = Lt(0xffd23f);
const FgBoil = Lt(0x9cb822);
const FgPoisonHot = Lt(0xb8e838);
const FgPoison = Lt(0x527d18);
const FgPoisonDeep = Lt(0x2d420a);
const FgTongueHot = Lt(0xe0748a);
const FgTongueMeat = Lt(0xc8526c);
const FgTongue = Lt(0xaa324e);
const FgTongueDeep = Lt(0x6e182e);
const FgShieldHot = Lt(0xffe680);
const FgShield = Lt(0x88e664);
const FgMud = Lt(0x6e5a28);
const FgDark = Lt(0x2a2614);

const FgTongueRimStyle = {
  width: 0.48,
  life: 1,
  c0: FgTongueDeep,
  c1: FgTongue,
  i0: 0.72,
  i1: 0.68,
  add: 0.06,
  taper: 0,
  noise: 0.08,
  flat: 0,
  core: 0.06,
  alpha: 0.96,
  step: 0.25,
};
const FgTongueCoreStyle = {
  width: 0.26,
  life: 1,
  c0: FgTongue,
  c1: FgTongueMeat,
  i0: 0.84,
  i1: 0.78,
  add: 0.08,
  taper: 0,
  noise: 0.05,
  flat: 0,
  core: 0.14,
  alpha: 0.92,
  step: 0.25,
};

function fgIsHeroUnit(u) {
  return u.kind === 'hero' || !!u.isHeroClone;
}

function fgIsValidTouchTarget(caster, u) {
  if (!u || !u.alive || u.id === caster.id || u.team === caster.team) return false;
  if (u.kind === 'tower' || u.kind === 'core') return false;
  if (u.invulnerable || u.rt?.untargetable || Ba(u, 'stasis')) return false;
  return true;
}

function fgComputeHopMetrics(unit, chargeFrac) {
  const pv = Se.frog?.passive?.values || { baseInterval: 1.2, refSpeed: 5.0, speedBonus: 0.1, maxChargeBonus: 0.34 };
  const baseHopDist = pv.refSpeed * pv.baseInterval * (1 + pv.speedBonus);
  const ms = Math.max(1.2, unit.stats?.moveSpeed || pv.refSpeed);
  const interval = baseHopDist / (ms * (1 + pv.speedBonus));
  const jumpDist = baseHopDist * (1 + chargeFrac * (pv.maxChargeBonus ?? 0.34));
  return { baseHopDist, interval, jumpDist };
}

function fgUpdateHopIntent(sim, unit) {
  const h = unit.h;
  const rt = unit.rt;
  if (h.joyOn) {
    const len = Math.hypot(h.joyX, h.joyY);
    if (len > 0.05) {
      return { wants: true, dx: h.joyX / len, dy: h.joyY / len, maxDist: 1e9, isGoal: false };
    }
  }
  if (h.atkOrder && !rt.noAttack && !Ba(unit, 'frog_ult_boil')) {
    const tid = h.atkTargetId >= 0 ? h.atkTargetId : unit.targetId;
    const tgt = tid >= 0 ? sim.byId.get(tid) : null;
    if (tgt && tgt.alive) {
      const dx = tgt.pos.x - unit.pos.x;
      const dy = tgt.pos.y - unit.pos.y;
      const dist = Math.hypot(dx, dy);
      const stopR = (unit.stats?.attackRange || 2.85) + (tgt.radius || 0.6) - 0.15;
      if (dist > stopR && dist > 0.05) {
        return { wants: true, dx: dx / dist, dy: dy / dist, maxDist: Math.max(1.5, dist - stopR * 0.7), isGoal: false };
      }
      return { wants: false, dx: 0, dy: 0, maxDist: 0, isGoal: false };
    }
  }
  // moveMode === 2 对应引擎里的鼠标点击寻路模式 Fm
  if (rt.moveMode === 2 || rt.moveMode === 'path') {
    const path = rt.path;
    if (path && path.length > 0) {
      while (rt.pathIdx < path.length) {
        const wp = path[rt.pathIdx];
        if (Math.hypot(wp.x - unit.pos.x, wp.y - unit.pos.y) <= 1.25) rt.pathIdx++;
        else break;
      }
    }
    const tx = path && rt.pathIdx < path.length ? path[rt.pathIdx].x : rt.goalX;
    const ty = path && rt.pathIdx < path.length ? path[rt.pathIdx].y : rt.goalY;
    const dx = tx - unit.pos.x;
    const dy = ty - unit.pos.y;
    const dist = Math.hypot(dx, dy);
    const goalDist = Math.hypot(rt.goalX - unit.pos.x, rt.goalY - unit.pos.y);
    if (goalDist <= 0.85) {
      Hl(unit);
      return { wants: false, dx: 0, dy: 0, maxDist: 0, isGoal: false };
    }
    if (dist > 0.05) {
      const nearFinal = !path || rt.pathIdx >= path.length - 1;
      return { wants: true, dx: dx / dist, dy: dy / dist, maxDist: nearFinal ? goalDist : 1e9, isGoal: nearFinal };
    }
  }
  return { wants: false, dx: 0, dy: 0, maxDist: 0, isGoal: false };
}

function fgPullUnitAlong(sim, target, dx, dy, step) {
  const len = Math.hypot(dx, dy);
  if (step <= 0.0005 || len <= 0.0005) return 0;
  const ux = dx / len;
  const uy = dy / len;
  const moved = sim.nav.moveStraight(target.pos, ux, uy, step, target.rt.navR);
  if (moved < step * 0.45) {
    const rem = step - moved;
    if (Math.abs(ux) > 0.15) sim.nav.moveStraight(target.pos, ux > 0 ? 1 : -1, 0, Math.abs(ux) * rem, target.rt.navR);
    if (Math.abs(uy) > 0.15) sim.nav.moveStraight(target.pos, 0, uy > 0 ? 1 : -1, Math.abs(uy) * rem, target.rt.navR);
  }
  return moved;
}

function fgApplyPoisonToUnit(sim, caster, foe, totalDotDmg, poisonDur, fresh, slot = 'ult') {
  if (!foe || !foe.alive) return;
  const tickDmg = totalDotDmg / Math.max(1, Math.round(poisonDur / 0.5));
  const key = `frog_${slot}_${caster.id}`;
  const existing = Dh(foe, 'frog_poison', key);
  if (existing) {
    existing.duration = poisonDur;
    existing.timeLeft = poisonDur;
    existing.tickDmg = Math.max(existing.tickDmg || 0, tickDmg);
    existing.tickAcc = Math.max(existing.tickAcc || 0, 0.5);
    existing._fresh = !!(existing._fresh || fresh);
    existing._skillSlot = slot;
  } else {
    Wn(sim, foe, 'frog_poison', {
      duration: poisonDur,
      value: tickDmg,
      sourceId: caster.id,
      key,
      merge: 'replace',
    });
    const pbf = Dh(foe, 'frog_poison', key);
    if (pbf) {
      pbf.tickAcc = 0.5;
      pbf.tickDmg = tickDmg;
      pbf._fresh = fresh;
      pbf._skillSlot = slot;
    }
  }
}

// 大招期间（6/7/8秒）撞到的每一个敌人各挤爆感染一次，不提前结束大招状态
function fgTryUltBoilTouch(sim, caster) {
  const st = caster.h._frogUltBoil;
  if (!st || !Ba(caster, 'frog_ult_boil')) return;
  const def = Se.frog.skills.ult;
  const lv = Math.max(1, Math.min(def.maxLevel || 3, st.lv || 1));
  const extraGap = 0.38;
  const near = Pr(sim, caster.pos, caster.radius + 1.35 + extraGap, (u) => fgIsValidTouchTarget(caster, u));
  if (near.length === 0) return;

  const fresh = sim.state.time - st.startTime <= (Nh(def, 'freshDur', lv) || 3.0);
  const mult = fresh ? 1.5 : 1.0;
  const ap = caster.stats?.ap || 0;
  const popDmg = ((Nh(def, 'popDamage', lv) || 140) + ap * (Nh(def, 'popApRatio', lv) || 0.42)) * mult;
  const totalDotDmg = (Nh(def, 'damage', lv) + ap * Nh(def, 'apRatio', lv)) * mult;
  const poisonDur = Nh(def, 'poisonDur', lv) || 4.0;
  const splashRad = Nh(def, 'splashRadius', lv) || 2.3;
  const knockDist = Nh(def, 'knockDist', lv) || 2.4;
  const knockSpeed = Nh(def, 'knockSpeed', lv) || 14;

  for (let i = 0; i < near.length; i++) {
    const foe = near[i];
    if (!foe.alive || st.infectedIds.has(foe.id)) continue;
    const gapDist = Math.hypot(foe.pos.x - caster.pos.x, foe.pos.y - caster.pos.y) - (caster.radius + foe.radius);
    if (gapDist > extraGap) continue;

    st.infectedIds.add(foe.id);
    ds(sim, 'frog_s1_burst', Cs(foe.pos), caster.team, { unitId: caster.id, radius: splashRad, fresh });

    const hits = Pr(sim, foe.pos, splashRad, (u) => fgIsValidTouchTarget(caster, u));
    if (!hits.includes(foe)) hits.push(foe);
    for (let k = 0; k < hits.length; k++) {
      const tgt = hits[k];
      if (!tgt.alive) continue;
      if (tgt.id === foe.id) {
        zh(sim, caster, tgt, popDmg, 'magic', 'ult');
      } else {
        zh(sim, caster, tgt, popDmg * 0.55, 'magic', 'ult');
      }
      if (!tgt.alive) continue;
      fgApplyPoisonToUnit(sim, caster, tgt, totalDotDmg, poisonDur, fresh);
      if (fresh && tgt.id === foe.id && !tgt.rt?.unstoppable && !tgt.invulnerable && !tgt.rt?.airborne) {
        let kx = tgt.pos.x - caster.pos.x;
        let ky = tgt.pos.y - caster.pos.y;
        const kLen = Math.hypot(kx, ky);
        if (kLen < 0.05) {
          kx = Math.cos(caster.facing);
          ky = Math.sin(caster.facing);
        } else {
          kx /= kLen;
          ky /= kLen;
        }
        dW(sim, tgt, kx, ky, knockDist, knockSpeed);
      }
    }
  }
}

// 大招期间每次跳跃落地造成短暂击飞并流下一滩毒潭
function fgTriggerUltHopSlam(sim, caster) {
  const st = caster.h._frogUltBoil;
  if (!st || !Ba(caster, 'frog_ult_boil')) return;
  const def = Se.frog.skills.ult;
  const lv = Math.max(1, Math.min(def.maxLevel || 3, st.lv || 1));
  const ap = caster.stats?.ap || 0;
  const hopRad = Nh(def, 'hopRadius', lv) || 2.5;
  const hopDmg = (Nh(def, 'hopDmg', lv) || 95) + ap * (Nh(def, 'hopApRatio', lv) || 0.28);
  const knockupDur = Nh(def, 'knockupDur', lv) || 0.75;
  const totalDotDmg = Nh(def, 'damage', lv) + ap * Nh(def, 'apRatio', lv);
  const poisonDur = Nh(def, 'poisonDur', lv) || 4.0;
  const puddleRad = Nh(def, 'puddleRadius', lv) || 2.4;
  const puddleDur = Nh(def, 'puddleDur', lv) || 3.5;

  ds(sim, 'frog_ult_puddle', Cs(caster.pos), caster.team, { unitId: caster.id, radius: puddleRad, dur: puddleDur });

  const hits = Pr(sim, caster.pos, hopRad, (u) => fgIsValidTouchTarget(caster, u));
  for (let i = 0; i < hits.length; i++) {
    const foe = hits[i];
    if (!foe.alive) continue;
    zh(sim, caster, foe, hopDmg, 'magic', 'ult');
    if (!foe.alive) continue;
    if (!foe.rt?.unstoppable && !foe.invulnerable) {
      yS(sim, foe, knockupDur, caster);
    }
    fgApplyPoisonToUnit(sim, caster, foe, totalDotDmg, poisonDur, true);
  }

  if (!caster.h._frogPuddles) caster.h._frogPuddles = [];
  caster.h._frogPuddles.push({
    x: caster.pos.x,
    y: caster.pos.y,
    r: puddleRad,
    timeLeft: puddleDur,
    lv,
    tickAcc: 0.25,
    fxAcc: 0,
  });
  if (caster.h._frogPuddles.length > 8) caster.h._frogPuddles.shift();
}

function fgTryS2BoilContacts(sim, caster) {
  const st = caster.h._frogS2;
  if (!st || !Ba(caster, 'frog_s2_boil')) return;
  const def = Se.frog.skills.s2;
  const lv = Math.max(1, Math.min(def.maxLevel || 6, st.lv || 1));
  const ap = caster.stats?.ap || 0;
  const maxHp = caster.stats?.maxHp || 0;
  const allyGap = 0.48;
  const foeGap = 0.42;
  const scanRad = caster.radius + 1.55;
  const near = Pr(sim, caster.pos, scanRad, (u) => u && u.alive && u.id !== caster.id);
  if (near.length === 0) return;

  const shieldVal =
    (Nh(def, 'shield', lv) || 208) + ap * (Nh(def, 'shieldApRatio', lv) || 0.45) + maxHp * (Nh(def, 'shieldHpRatio', lv) || 0.05);
  const shieldDur = Nh(def, 'shieldDur', lv) || 3.0;
  const hitDmg = (Nh(def, 'damage', lv) || 137) + ap * (Nh(def, 'apRatio', lv) || 0.58);
  const dotDmg = (Nh(def, 'poisonDamage', lv) || 182) + ap * (Nh(def, 'poisonApRatio', lv) || 0.48);
  const poisonDur = Nh(def, 'poisonDur', lv) || 3.5;

  for (let i = 0; i < near.length; i++) {
    const u = near[i];
    if (!u.alive || u.invulnerable || u.rt?.untargetable || Ba(u, 'stasis')) continue;
    const gap = Math.hypot(u.pos.x - caster.pos.x, u.pos.y - caster.pos.y) - (caster.radius + u.radius);
    if (u.team === caster.team) {
      if (!fgIsHeroUnit(u) || st.shieldedAllyIds.has(u.id) || gap > allyGap) continue;
      st.shieldedAllyIds.add(u.id);
      Wn(sim, caster, 'shield', {
        duration: shieldDur,
        value: shieldVal,
        sourceId: caster.id,
        key: `frog_s2_shield_${caster.id}`,
        merge: 'replace',
      });
      Wn(sim, u, 'shield', {
        duration: shieldDur,
        value: shieldVal,
        sourceId: caster.id,
        key: `frog_s2_shield_${caster.id}`,
        merge: 'replace',
      });
      ds(sim, 'frog_s2_ally_shield', Cs(u.pos), caster.team, { unitId: caster.id, targetId: u.id, radius: 1.9 });
    } else if (fgIsValidTouchTarget(caster, u)) {
      if (st.hitEnemyIds.has(u.id) || gap > foeGap) continue;
      st.hitEnemyIds.add(u.id);
      ds(sim, 'frog_s2_boom', Cs(u.pos), caster.team, { unitId: caster.id, radius: 2.2 });
      zh(sim, caster, u, hitDmg, 'magic', 's2');
      if (u.alive) {
        fgApplyPoisonToUnit(sim, caster, u, dotDmg, poisonDur, false, 's2');
      }
    }
  }
}

function fgClearHookState(sim, unit) {
  unit.h._frogS1Hook = null;
  if (Ba(unit, 'frog_s1_recast')) Va(sim, unit, 'frog_s1_recast');
  if (!unit.h._frogS1Pull && Ba(unit, 'frog_tongue_vfx')) Va(sim, unit, 'frog_tongue_vfx');
}

function fgSyncTongueVfx(sim, caster, endX, endY, mode, targetId = -1) {
  let bf = Dh(caster, 'frog_tongue_vfx');
  if (!bf) {
    Wn(sim, caster, 'frog_tongue_vfx', {
      duration: 4.0,
      sourceId: caster.id,
      key: 'frog_tongue_vfx',
      merge: 'replace',
    });
    bf = Dh(caster, 'frog_tongue_vfx');
  }
  if (bf) {
    bf.timeLeft = 4.0;
    bf._tx = endX;
    bf._ty = endY;
    bf._mode = mode;
    bf._targetId = targetId;
  }
}

// 嵌在蛤蟆背脊皮肤里的脓疱分布点（优先用实时骨骼挂点 frog_boil_0..5，以下仅作换皮/剔除兜底）
const FgBackBoilSpots = [
  { slot: 'frog_boil_0', f: -0.072, s: 0.0, y: 1.09, nx: 0.0, ny: 0.99, nz: -0.06, r: 0.21 },
  { slot: 'frog_boil_1', f: 0.16, s: -0.256, y: 1.01, nx: -0.45, ny: 0.81, nz: 0.37, r: 0.145 },
  { slot: 'frog_boil_2', f: 0.16, s: 0.256, y: 1.02, nx: 0.45, ny: 0.81, nz: 0.37, r: 0.135 },
  { slot: 'frog_boil_3', f: -0.155, s: -0.32, y: 1.08, nx: -0.61, ny: 0.76, nz: -0.21, r: 0.155 },
  { slot: 'frog_boil_4', f: -0.155, s: 0.32, y: 1.07, nx: 0.61, ny: 0.76, nz: -0.21, r: 0.15 },
  { slot: 'frog_boil_5', f: -0.312, s: 0.0, y: 0.99, nx: 0.0, ny: 0.74, nz: -0.67, r: 0.145 },
];
const _fgBoilVec = { x: 0, y: 0, z: 0 };
const _fgBoilCore = { x: 0, y: 0, z: 0 };

function fgOrientGlob(m, nx, ny, nz, rad) {
  const l = Math.hypot(nx, ny, nz);
  if (l > 1e-4) {
    const ux = nx / l;
    const uy = Math.max(-0.999, Math.min(0.999, ny / l));
    const uz = nz / l;
    m.rot(0, Math.atan2(-uz, ux), Math.asin(uy));
    m.scale3(rad * 0.68, rad, rad);
  } else {
    m.scale(rad);
  }
}

function fgPlaceBackBoil(m, e, spot, sc, phase, standFrac, isCharged, moveMix = 0) {
  const face = e.unit?.facing ?? e.facing ?? 0;
  const fx = Math.cos(face);
  const fz = Math.sin(face);
  const rx = fz;
  const rz = -fx;
  const ch = isCharged || 0;
  const st = Math.max(0, Math.min(1, typeof standFrac === 'number' ? standFrac : standFrac ? 1 : 0));
  const ease = st * st * (3 - 2 * st);
  const mv = Math.max(0, Math.min(1, moveMix || 0));

  // 兜底（换皮或视野外剔除）：对齐 kart/frog.bin 骨1/骨2 站立抬高与 -90° 仰转
  const yHip = 0.145 + ease * (2.14 + mv * 0.18);
  const zHip = ease * 0.178;
  const alpha = ease * (Math.PI * 0.5);
  const ca = Math.cos(alpha);
  const sa = Math.sin(alpha);
  const dy0 = spot.y - 0.145 - (1 - ease) * 0.08 * ch;
  const dz0 = spot.f;
  const ly = yHip + dy0 * ca + dz0 * sa;
  const lf = zHip + dz0 * ca - dy0 * sa;

  const wx = e.x + fx * lf + rx * spot.s;
  const wz = e.z + fz * lf + rz * spot.s;
  const wy = e.y + ly;
  const wob = 1 + 0.08 * Math.sin(phase);
  const rad = spot.r * sc * wob;
  const nby = spot.ny * ca + spot.nz * sa;
  const nbf = spot.nz * ca - spot.ny * sa;
  m.at(wx, wy, wz);
  fgOrientGlob(m, fx * nbf + rx * spot.nx, nby, fz * nbf + rz * spot.nx, rad);
}

function fgUpdateBackBoils(n, t, e, sc, speed, phaseStep, stand, ch, mv, color, glow, alpha) {
  const useSkel = (!e.unit?.skin || e.unit.skin === 'frog') && !!n.anchors?.attach;
  const hasCore = useSkel && n.anchors.attach(e.id, 'frog_boil_core', _fgBoilCore);
  for (let k = 0; k < FgBackBoilSpots.length; k++) {
    const m = t.meshes[k];
    if (!m) continue;
    const spot = FgBackBoilSpots[k];
    const phase = t.age * speed + k * phaseStep;
    if (useSkel && n.anchors.attach(e.id, spot.slot, _fgBoilVec)) {
      const wob = 1 + 0.08 * Math.sin(phase);
      const rad = spot.r * sc * wob;
      m.at(_fgBoilVec.x, _fgBoilVec.y, _fgBoilVec.z);
      if (hasCore) {
        fgOrientGlob(
          m,
          _fgBoilVec.x - _fgBoilCore.x,
          _fgBoilVec.y - _fgBoilCore.y,
          _fgBoilVec.z - _fgBoilCore.z,
          rad,
        );
      } else {
        m.scale(rad);
      }
    } else {
      fgPlaceBackBoil(m, e, spot, sc, phase, stand, ch, mv);
    }
    m.color(color, typeof glow === 'function' ? glow(k) : glow, alpha);
  }
}

function fgResolveBackBoilCenter(n, e, stand, mv, out) {
  const useSkel = (!e.unit?.skin || e.unit.skin === 'frog') && !!n.anchors?.attach;
  if (useSkel && n.anchors.attach(e.id, 'frog_boil_center', out)) return out;
  const face = e.unit?.facing ?? e.facing ?? 0;
  const ease = stand * stand * (3 - 2 * stand);
  const backOff = -0.86 * ease;
  out.x = e.x + Math.cos(face) * backOff;
  out.z = e.z + Math.sin(face) * backOff;
  out.y = e.y + 1.07 * (1 - ease) + (2.2 + mv * 0.18) * ease;
  return out;
}

// ── 骨架大腿贴膝、大臂贴肘、眼眶防穿模与跑动扭胯辅助（零额外 GC，专治 kart/frog.bin 四肢脱节与眼球穿出）──
const _fgQ38 = new Float32Array(4);
const _fgQ39 = new Float32Array(4);
const _fgQ40 = new Float32Array(4);
const _fgQ58 = new Float32Array(4);
const _fgQ59 = new Float32Array(4);
const _fgQ60 = new Float32Array(4);
const _fgQ78 = new Float32Array(4);
const _fgQ79 = new Float32Array(4);
const _fgQ80 = new Float32Array(4);
const _fgQ98 = new Float32Array(4);
const _fgQ99 = new Float32Array(4);
const _fgQ100 = new Float32Array(4);
const _fgQTmpA = new Float32Array(4);
const _fgQTmpB = new Float32Array(4);
const _fgVTmpA = new Float32Array(3);
// kart/frog.bin 中骨1到骨40/骨60/骨80/骨100的原生绑定相对旋转（用于把独立大臂37/57与大腿77/97精准拧到肘膝上）
const _fgBindArmLInv = new Float32Array([-0.0193, 0.2271, 0.0685, 0.9714]);
const _fgBindArmRInv = new Float32Array([-0.0125, -0.2276, -0.0677, 0.9713]);
const _fgBindLInv = new Float32Array([0.04568, -0.3493, 0.12131, 0.92799]);
const _fgBindRInv = new Float32Array([0.04568, 0.34931, -0.12133, 0.928]);
const _fgSL = [-0.38, 0.319, 0.502];
const _fgSR = [0.38, 0.319, 0.502];
const _fgHL = [-0.426, 0.335, -0.577];
const _fgHR = [0.426, 0.335, -0.577];
const _fgEyeRoots = [11, 14, 21, 24];
const _fgEyeBalls = [15, 17, 25, 27];
const _fgChainL = [0, 1, 78, 79, 80, 81, 84];
const _fgChainR = [0, 1, 98, 99, 100, 101, 104];
const _fgFootBufL = new Float32Array(3);
const _fgFootBufR = new Float32Array(3);
let _fgRigCacheReady = false;

function fgQMul(a, b, out) {
  const ax = a[0],
    ay = a[1],
    az = a[2],
    aw = a[3];
  const bx = b[0],
    by = b[1],
    bz = b[2],
    bw = b[3];
  out[0] = aw * bx + ax * bw + ay * bz - az * by;
  out[1] = aw * by - ax * bz + ay * bw + az * bx;
  out[2] = aw * bz + ax * by - ay * bx + az * bw;
  out[3] = aw * bw - ax * bx - ay * by - az * bz;
}

function fgQRot(q, vx, vy, vz, out) {
  const qx = q[0],
    qy = q[1],
    qz = q[2],
    qw = q[3];
  const tx = 2 * (qy * vz - qz * vy);
  const ty = 2 * (qz * vx - qx * vz);
  const tz = 2 * (qx * vy - qy * vx);
  out[0] = vx + qw * tx + (qy * tz - qz * ty);
  out[1] = vy + qw * ty + (qz * tx - qx * tz);
  out[2] = vz + qw * tz + (qx * ty - qy * tx);
}

function fgQFromEuler(rx, ry, rz, out) {
  const cx = Math.cos(rx * 0.5),
    sx = Math.sin(rx * 0.5);
  const cy = Math.cos(ry * 0.5),
    sy = Math.sin(ry * 0.5);
  const cz = Math.cos(rz * 0.5),
    sz = Math.sin(rz * 0.5);
  out[0] = sx * cy * cz + cx * sy * sz;
  out[1] = cx * sy * cz - sx * cy * sz;
  out[2] = cx * cy * sz + sx * sy * cz;
  out[3] = cx * cy * cz - sx * sy * sz;
}

function fgReadQ(arr, j, out) {
  const o = j * 4;
  out[0] = arr[o];
  out[1] = arr[o + 1];
  out[2] = arr[o + 2];
  out[3] = arr[o + 3];
}

function fgWriteQ(R, j, q) {
  const o = j * 4;
  R.q[o] = q[0];
  R.q[o + 1] = q[1];
  R.q[o + 2] = q[2];
  R.q[o + 3] = q[3];
}

function fgEnsureRigCache(rig) {
  if (_fgRigCacheReady) return true;
  const BQ = rig?.bindQW;
  if (BQ && BQ.length >= 101 * 4) {
    // 计算 conj(conj(BQ[1]) * BQ[40/60/80/100]) = conj(BQ[...]) * BQ[1]
    fgReadQ(BQ, 1, _fgQTmpA);
    fgReadQ(BQ, 40, _fgQTmpB);
    _fgQTmpB[0] = -_fgQTmpB[0];
    _fgQTmpB[1] = -_fgQTmpB[1];
    _fgQTmpB[2] = -_fgQTmpB[2];
    fgQMul(_fgQTmpB, _fgQTmpA, _fgBindArmLInv);

    fgReadQ(BQ, 60, _fgQTmpB);
    _fgQTmpB[0] = -_fgQTmpB[0];
    _fgQTmpB[1] = -_fgQTmpB[1];
    _fgQTmpB[2] = -_fgQTmpB[2];
    fgQMul(_fgQTmpB, _fgQTmpA, _fgBindArmRInv);

    fgReadQ(BQ, 80, _fgQTmpB);
    _fgQTmpB[0] = -_fgQTmpB[0];
    _fgQTmpB[1] = -_fgQTmpB[1];
    _fgQTmpB[2] = -_fgQTmpB[2];
    fgQMul(_fgQTmpB, _fgQTmpA, _fgBindLInv);

    fgReadQ(BQ, 100, _fgQTmpB);
    _fgQTmpB[0] = -_fgQTmpB[0];
    _fgQTmpB[1] = -_fgQTmpB[1];
    _fgQTmpB[2] = -_fgQTmpB[2];
    fgQMul(_fgQTmpB, _fgQTmpA, _fgBindRInv);
  }
  _fgRigCacheReady = true;
  return true;
}

// 把独立在骨1下的大腿(77/97)和大臂(37/57)扭转并接回膝盖(81/101)和手肘(41/61)，彻底消除回城/跑跳时四肢脱节
function fgAttachThighsToKnees(R, rig) {
  if (!R || !R.q || R.q.length < 105 * 4) return;
  fgEnsureRigCache(rig);

  fgReadQ(R.q, 38, _fgQ38);
  fgReadQ(R.q, 39, _fgQ39);
  fgReadQ(R.q, 40, _fgQ40);
  fgQMul(_fgQ39, _fgQ40, _fgQTmpA);
  fgQMul(_fgQ38, _fgQTmpA, _fgQTmpB);
  fgQMul(_fgQTmpB, _fgBindArmLInv, _fgQTmpA);
  fgWriteQ(R, 37, _fgQTmpA);
  const slx = (rig?.local ? rig.local[38 * 3] : _fgSL[0]) + R.t[38 * 3];
  const sly = (rig?.local ? rig.local[38 * 3 + 1] : _fgSL[1]) + R.t[38 * 3 + 1];
  const slz = (rig?.local ? rig.local[38 * 3 + 2] : _fgSL[2]) + R.t[38 * 3 + 2];
  fgQRot(_fgQTmpA, slx, sly, slz, _fgVTmpA);
  R.t[37 * 3] = slx - _fgVTmpA[0];
  R.t[37 * 3 + 1] = sly - _fgVTmpA[1];
  R.t[37 * 3 + 2] = slz - _fgVTmpA[2];

  fgReadQ(R.q, 58, _fgQ58);
  fgReadQ(R.q, 59, _fgQ59);
  fgReadQ(R.q, 60, _fgQ60);
  fgQMul(_fgQ59, _fgQ60, _fgQTmpA);
  fgQMul(_fgQ58, _fgQTmpA, _fgQTmpB);
  fgQMul(_fgQTmpB, _fgBindArmRInv, _fgQTmpA);
  fgWriteQ(R, 57, _fgQTmpA);
  const srx = (rig?.local ? rig.local[58 * 3] : _fgSR[0]) + R.t[58 * 3];
  const sry = (rig?.local ? rig.local[58 * 3 + 1] : _fgSR[1]) + R.t[58 * 3 + 1];
  const srz = (rig?.local ? rig.local[58 * 3 + 2] : _fgSR[2]) + R.t[58 * 3 + 2];
  fgQRot(_fgQTmpA, srx, sry, srz, _fgVTmpA);
  R.t[57 * 3] = srx - _fgVTmpA[0];
  R.t[57 * 3 + 1] = sry - _fgVTmpA[1];
  R.t[57 * 3 + 2] = srz - _fgVTmpA[2];

  fgReadQ(R.q, 78, _fgQ78);
  fgReadQ(R.q, 79, _fgQ79);
  fgReadQ(R.q, 80, _fgQ80);
  fgQMul(_fgQ79, _fgQ80, _fgQTmpA);
  fgQMul(_fgQ78, _fgQTmpA, _fgQTmpB);
  fgQMul(_fgQTmpB, _fgBindLInv, _fgQTmpA);
  fgWriteQ(R, 77, _fgQTmpA);
  const hlx = (rig?.local ? rig.local[78 * 3] : _fgHL[0]) + R.t[78 * 3];
  const hly = (rig?.local ? rig.local[78 * 3 + 1] : _fgHL[1]) + R.t[78 * 3 + 1];
  const hlz = (rig?.local ? rig.local[78 * 3 + 2] : _fgHL[2]) + R.t[78 * 3 + 2];
  fgQRot(_fgQTmpA, hlx, hly, hlz, _fgVTmpA);
  R.t[77 * 3] = hlx - _fgVTmpA[0];
  R.t[77 * 3 + 1] = hly - _fgVTmpA[1];
  R.t[77 * 3 + 2] = hlz - _fgVTmpA[2];

  fgReadQ(R.q, 98, _fgQ98);
  fgReadQ(R.q, 99, _fgQ99);
  fgReadQ(R.q, 100, _fgQ100);
  fgQMul(_fgQ99, _fgQ100, _fgQTmpA);
  fgQMul(_fgQ98, _fgQTmpA, _fgQTmpB);
  fgQMul(_fgQTmpB, _fgBindRInv, _fgQTmpA);
  fgWriteQ(R, 97, _fgQTmpA);
  const hrx = (rig?.local ? rig.local[98 * 3] : _fgHR[0]) + R.t[98 * 3];
  const hry = (rig?.local ? rig.local[98 * 3 + 1] : _fgHR[1]) + R.t[98 * 3 + 1];
  const hrz = (rig?.local ? rig.local[98 * 3 + 2] : _fgHR[2]) + R.t[98 * 3 + 2];
  fgQRot(_fgQTmpA, hrx, hry, hrz, _fgVTmpA);
  R.t[97 * 3] = hrx - _fgVTmpA[0];
  R.t[97 * 3 + 1] = hry - _fgVTmpA[1];
  R.t[97 * 3 + 2] = hrz - _fgVTmpA[2];
}

// 抵消躯干(骨2)非均匀压扁对眼部各层不同朝向旋转造成的剪切错位，并微缩眼白层使其严格留在眼皮内，防止从背后穿模露白
function fgFixEyeScale(R) {
  if (!R || !R.s || R.s.length < 28 * 3) return;
  const b2x = Math.max(0.2, R.s[2 * 3]);
  const b2y = Math.max(0.2, R.s[2 * 3 + 1]);
  const b2z = Math.max(0.2, R.s[2 * 3 + 2]);
  for (let i = 0; i < _fgEyeRoots.length; i++) {
    const ej = _fgEyeRoots[i];
    const tx = b2x * Math.max(0.2, R.s[ej * 3]);
    const ty = b2y * Math.max(0.2, R.s[ej * 3 + 1]);
    const tz = b2z * Math.max(0.2, R.s[ej * 3 + 2]);
    const sIso = Math.cbrt(tx * ty * tz);
    R.s[ej * 3] = sIso / b2x;
    R.s[ej * 3 + 1] = sIso / b2y;
    R.s[ej * 3 + 2] = sIso / b2z;
  }
  for (let i = 0; i < _fgEyeBalls.length; i++) {
    const bj = _fgEyeBalls[i];
    R.s[bj * 3] *= 0.95;
    R.s[bj * 3 + 1] *= 0.95;
    R.s[bj * 3 + 2] *= 0.95;
  }
}

function fgEvalChainPos(R, rig, chain, out) {
  const L = rig?.local;
  let px = 0,
    py = 0,
    pz = 0;
  _fgQTmpA[0] = 0;
  _fgQTmpA[1] = 0;
  _fgQTmpA[2] = 0;
  _fgQTmpA[3] = 1;
  for (let i = 0; i < chain.length; i++) {
    const j = chain[i];
    const p3 = j * 3;
    const lx = (L ? L[p3] : 0) + R.t[p3];
    const ly = (L ? L[p3 + 1] : 0) + R.t[p3 + 1];
    const lz = (L ? L[p3 + 2] : 0) + R.t[p3 + 2];
    fgQRot(_fgQTmpA, lx, ly, lz, _fgVTmpA);
    px += _fgVTmpA[0];
    py += _fgVTmpA[1];
    pz += _fgVTmpA[2];
    fgReadQ(R.q, j, _fgQTmpB);
    fgQMul(_fgQTmpA, _fgQTmpB, _fgQ78);
    _fgQTmpA[0] = _fgQ78[0];
    _fgQTmpA[1] = _fgQ78[1];
    _fgQTmpA[2] = _fgQ78[2];
    _fgQTmpA[3] = _fgQ78[3];
  }
  out[0] = px;
  out[1] = py;
  out[2] = pz;
}

// 急了撒腿跑：保留大开大合的原版跑姿，按左右脚落地差狠狠扭胯（左脚踩地时左胯下沉、右胯高高翘起）
function fgApplyRunHipSway(R, rig, t, isIdle, standWeight = 1) {
  if (!R || !R.q || R.q.length < 105 * 4 || !rig?.local) return;
  const sw = Math.max(0, Math.min(1, standWeight));
  if (sw < 0.01) return;
  fgEvalChainPos(R, rig, _fgChainL, _fgFootBufL);
  fgEvalChainPos(R, rig, _fgChainR, _fgFootBufR);
  let diff = (_fgFootBufR[1] - _fgFootBufL[1]) / 0.72;
  if (isIdle || Math.abs(diff) < 0.08) {
    diff += Math.sin(t * 14) * 0.52;
  }
  diff = Math.max(-1.05, Math.min(1.05, diff)) * sw;

  // 在骨1世界姿态上左乘翻滚和拧腰，左腿着地(diff > 0)时左胯(-X侧)下沉、右胯(+X侧)高抬
  const rollZ = diff * 0.3;
  const yawY = diff * 0.28;
  fgQFromEuler(0, yawY, rollZ, _fgQTmpB);
  fgReadQ(R.q, 1, _fgQ78);
  fgQMul(_fgQTmpB, _fgQ78, _fgQTmpA);
  fgWriteQ(R, 1, _fgQTmpA);

  // 重新算一次双脚最低点，把踩地那只脚压稳贴近地面，不钻地也不浮空
  fgEvalChainPos(R, rig, _fgChainL, _fgFootBufL);
  fgEvalChainPos(R, rig, _fgChainR, _fgFootBufR);
  const minY = Math.min(_fgFootBufL[1], _fgFootBufR[1]);
  R.t[1 * 3 + 1] += Math.max(-0.22, Math.min(0.42, 0.06 - minY)) * sw;

  // 头嘴和两条前爪跟着剧烈甩动
  addEuler(R, 2, -0.06 * sw, -diff * 0.22, -diff * 0.14);
  addEuler(R, 8, (0.22 + Math.abs(diff) * 0.14) * sw, 0, 0);
  addEuler(R, 38, -0.35 * sw + diff * 0.4, 0, -0.22 * sw);
  addEuler(R, 58, -0.35 * sw - diff * 0.4, 0, 0.22 * sw);
}

// ── 帧采样与姿势过渡辅助（让二技能起身、站立跑步、收腿趴下完全丝滑衔接）──
let _fgPoseBufT = null;
let _fgPoseBufQ = null;
let _fgPoseBufS = null;
let _fgBlendBufT = null;
let _fgBlendBufQ = null;
let _fgBlendBufS = null;

function fgEnsurePoseBufs(N) {
  if (!_fgPoseBufT || _fgPoseBufT.length < N * 3) {
    _fgPoseBufT = new Float32Array(N * 3);
    _fgPoseBufQ = new Float32Array(N * 4);
    _fgPoseBufS = new Float32Array(N * 3);
    _fgBlendBufT = new Float32Array(N * 3);
    _fgBlendBufQ = new Float32Array(N * 4);
    _fgBlendBufS = new Float32Array(N * 3);
  }
}

function fgSampleClipAtFrame(clip, fpos, N, outT, outQ, outS) {
  if (!clip || !clip.data) return;
  const maxF = Math.max(0, (clip.frames || 1) - 1);
  const fp = Math.max(0, Math.min(maxF, fpos));
  const f0 = Math.floor(fp);
  const f1 = Math.min(maxF, f0 + 1);
  const w = fp - f0;
  const d = clip.data;
  for (let j = 0; j < N; j++) {
    const o0 = (f0 * N + j) * 10;
    const o1 = (f1 * N + j) * 10;
    const p3 = j * 3;
    const p4 = j * 4;
    outT[p3] = d[o0] + (d[o1] - d[o0]) * w;
    outT[p3 + 1] = d[o0 + 1] + (d[o1 + 1] - d[o0 + 1]) * w;
    outT[p3 + 2] = d[o0 + 2] + (d[o1 + 2] - d[o0 + 2]) * w;
    const ax = d[o0 + 3],
      ay = d[o0 + 4],
      az = d[o0 + 5],
      aw = d[o0 + 6];
    let bx = d[o1 + 3],
      by = d[o1 + 4],
      bz = d[o1 + 5],
      bw = d[o1 + 6];
    if (ax * bx + ay * by + az * bz + aw * bw < 0) {
      bx = -bx;
      by = -by;
      bz = -bz;
      bw = -bw;
    }
    const x = ax + (bx - ax) * w;
    const y = ay + (by - ay) * w;
    const z = az + (bz - az) * w;
    const ww = aw + (bw - aw) * w;
    const l = Math.hypot(x, y, z, ww) || 1;
    outQ[p4] = x / l;
    outQ[p4 + 1] = y / l;
    outQ[p4 + 2] = z / l;
    outQ[p4 + 3] = ww / l;
    outS[p3] = d[o0 + 7] + (d[o1 + 7] - d[o0 + 7]) * w;
    outS[p3 + 1] = d[o0 + 8] + (d[o1 + 8] - d[o0 + 8]) * w;
    outS[p3 + 2] = d[o0 + 9] + (d[o1 + 9] - d[o0 + 9]) * w;
  }
}

function fgBlendClipIntoR(R, srcT, srcQ, srcS, N, w) {
  if (w <= 0.0001) return;
  if (w >= 0.9999) {
    R.t.set(srcT.subarray(0, N * 3));
    R.q.set(srcQ.subarray(0, N * 4));
    R.s.set(srcS.subarray(0, N * 3));
    return;
  }
  const iw = 1 - w;
  for (let j = 0; j < N; j++) {
    const p3 = j * 3;
    const p4 = j * 4;
    R.t[p3] = R.t[p3] * iw + srcT[p3] * w;
    R.t[p3 + 1] = R.t[p3 + 1] * iw + srcT[p3 + 1] * w;
    R.t[p3 + 2] = R.t[p3 + 2] * iw + srcT[p3 + 2] * w;
    R.s[p3] = R.s[p3] * iw + srcS[p3] * w;
    R.s[p3 + 1] = R.s[p3 + 1] * iw + srcS[p3 + 1] * w;
    R.s[p3 + 2] = R.s[p3 + 2] * iw + srcS[p3 + 2] * w;
    const ax = R.q[p4],
      ay = R.q[p4 + 1],
      az = R.q[p4 + 2],
      aw = R.q[p4 + 3];
    let bx = srcQ[p4],
      by = srcQ[p4 + 1],
      bz = srcQ[p4 + 2],
      bw = srcQ[p4 + 3];
    if (ax * bx + ay * by + az * bz + aw * bw < 0) {
      bx = -bx;
      by = -by;
      bz = -bz;
      bw = -bw;
    }
    const qx = ax * iw + bx * w;
    const qy = ay * iw + by * w;
    const qz = az * iw + bz * w;
    const qw = aw * iw + bw * w;
    const l = Math.hypot(qx, qy, qz, qw) || 1;
    R.q[p4] = qx / l;
    R.q[p4 + 1] = qy / l;
    R.q[p4 + 2] = qz / l;
    R.q[p4 + 3] = qw / l;
  }
}

function fgSampleUprightRunFrame(moveClip, idleClip, runAge, moveMix, N, outT, outQ, outS) {
  // 跑动段：前 0.30s 播 accelS 0..14 起身迈步，接着 0.30..0.758s 走到 25 帧，之后只循环站立步态 25..36（不回蹲）
  const mvF =
    runAge < 0.3
      ? (runAge / 0.3) * 14
      : runAge < 0.7583
        ? 14 + ((runAge - 0.3) / 0.4583) * 11
        : 25 + (((runAge - 0.7583) / 0.4583) % 1) * 11;
  // 站立停步段：前 0.32s 播 chant 0..8 站起，之后只循环站立呼吸 8..48（末2帧轻混回第8帧消接缝）
  let idF = runAge < 0.32 ? (runAge / 0.32) * 8 : 8 + (((runAge - 0.32) / 1.667) % 1) * 40;

  if (moveMix >= 0.98 && moveClip) {
    fgSampleClipAtFrame(moveClip, mvF, N, outT, outQ, outS);
    return;
  }
  if ((moveMix <= 0.02 || !moveClip) && idleClip) {
    fgSampleClipAtFrame(idleClip, idF, N, outT, outQ, outS);
    if (idF > 46) {
      const seamW = (idF - 46) / 2;
      fgSampleClipAtFrame(idleClip, 8, N, _fgBlendBufT, _fgBlendBufQ, _fgBlendBufS);
      const iw = 1 - seamW;
      for (let j = 0; j < N; j++) {
        const p3 = j * 3,
          p4 = j * 4;
        outT[p3] = outT[p3] * iw + _fgBlendBufT[p3] * seamW;
        outT[p3 + 1] = outT[p3 + 1] * iw + _fgBlendBufT[p3 + 1] * seamW;
        outT[p3 + 2] = outT[p3 + 2] * iw + _fgBlendBufT[p3 + 2] * seamW;
        outS[p3] = outS[p3] * iw + _fgBlendBufS[p3] * seamW;
        outS[p3 + 1] = outS[p3 + 1] * iw + _fgBlendBufS[p3 + 1] * seamW;
        outS[p3 + 2] = outS[p3 + 2] * iw + _fgBlendBufS[p3 + 2] * seamW;
        let bx = _fgBlendBufQ[p4],
          by = _fgBlendBufQ[p4 + 1],
          bz = _fgBlendBufQ[p4 + 2],
          bw = _fgBlendBufQ[p4 + 3];
        if (outQ[p4] * bx + outQ[p4 + 1] * by + outQ[p4 + 2] * bz + outQ[p4 + 3] * bw < 0) {
          bx = -bx;
          by = -by;
          bz = -bz;
          bw = -bw;
        }
        const qx = outQ[p4] * iw + bx * seamW;
        const qy = outQ[p4 + 1] * iw + by * seamW;
        const qz = outQ[p4 + 2] * iw + bz * seamW;
        const qw = outQ[p4 + 3] * iw + bw * seamW;
        const l = Math.hypot(qx, qy, qz, qw) || 1;
        outQ[p4] = qx / l;
        outQ[p4 + 1] = qy / l;
        outQ[p4 + 2] = qz / l;
        outQ[p4 + 3] = qw / l;
      }
    }
    return;
  }
  if (!idleClip) {
    fgSampleClipAtFrame(moveClip, mvF, N, outT, outQ, outS);
    return;
  }
  fgSampleClipAtFrame(idleClip, idF, N, outT, outQ, outS);
  fgSampleClipAtFrame(moveClip, mvF, N, _fgBlendBufT, _fgBlendBufQ, _fgBlendBufS);
  const w = moveMix * moveMix * (3 - 2 * moveMix);
  const iw = 1 - w;
  for (let j = 0; j < N; j++) {
    const p3 = j * 3,
      p4 = j * 4;
    outT[p3] = outT[p3] * iw + _fgBlendBufT[p3] * w;
    outT[p3 + 1] = outT[p3 + 1] * iw + _fgBlendBufT[p3 + 1] * w;
    outT[p3 + 2] = outT[p3 + 2] * iw + _fgBlendBufT[p3 + 2] * w;
    outS[p3] = outS[p3] * iw + _fgBlendBufS[p3] * w;
    outS[p3 + 1] = outS[p3 + 1] * iw + _fgBlendBufS[p3 + 1] * w;
    outS[p3 + 2] = outS[p3 + 2] * iw + _fgBlendBufS[p3 + 2] * w;
    let bx = _fgBlendBufQ[p4],
      by = _fgBlendBufQ[p4 + 1],
      bz = _fgBlendBufQ[p4 + 2],
      bw = _fgBlendBufQ[p4 + 3];
    if (outQ[p4] * bx + outQ[p4 + 1] * by + outQ[p4 + 2] * bz + outQ[p4 + 3] * bw < 0) {
      bx = -bx;
      by = -by;
      bz = -bz;
      bw = -bw;
    }
    const qx = outQ[p4] * iw + bx * w;
    const qy = outQ[p4 + 1] * iw + by * w;
    const qz = outQ[p4 + 2] * iw + bz * w;
    const qw = outQ[p4 + 3] * iw + bw * w;
    const l = Math.hypot(qx, qy, qz, qw) || 1;
    outQ[p4] = qx / l;
    outQ[p4 + 1] = qy / l;
    outQ[p4 + 2] = qz / l;
    outQ[p4 + 3] = qw / l;
  }
}

// ── 蛙跳整套细节动作（蓄力蹲低 -> 爆发蹬起双腿向后蹬直 -> 悬空滑翔 -> 收腿 -> 砸地回弹）──
const _fgQId = new Float32Array([0, 0, 0, 1]);
const _fgQLegKickCache = {
  ready: false,
  l78: new Float32Array(4),
  l81: new Float32Array(4),
  l84: new Float32Array(4),
  r98: new Float32Array(4),
  r101: new Float32Array(4),
  r104: new Float32Array(4),
};
const _fgQCur0 = new Float32Array(4);
const _fgQCur1 = new Float32Array(4);
const _fgQOut = new Float32Array(4);
const _fgVCacheA = new Float32Array(3);

function _fgSmooth(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function fgQConj(q, out) {
  out[0] = -q[0];
  out[1] = -q[1];
  out[2] = -q[2];
  out[3] = q[3];
}

function fgQFromTo(ax, ay, az, bx, by, bz, out) {
  const la = Math.hypot(ax, ay, az) || 1;
  const lb = Math.hypot(bx, by, bz) || 1;
  ax /= la;
  ay /= la;
  az /= la;
  bx /= lb;
  by /= lb;
  bz /= lb;
  const dot = ax * bx + ay * by + az * bz;
  if (dot < -0.9995) {
    let px = 0,
      py = -az,
      pz = ay;
    if (Math.hypot(px, py, pz) < 0.05) {
      px = -az;
      py = 0;
      pz = ax;
    }
    const pl = Math.hypot(px, py, pz) || 1;
    out[0] = px / pl;
    out[1] = py / pl;
    out[2] = pz / pl;
    out[3] = 0;
    return out;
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
  return out;
}

function fgQSlerp(a, b, t, out) {
  let bx = b[0],
    by = b[1],
    bz = b[2],
    bw = b[3];
  let dot = a[0] * bx + a[1] * by + a[2] * bz + a[3] * bw;
  if (dot < 0) {
    bx = -bx;
    by = -by;
    bz = -bz;
    bw = -bw;
    dot = -dot;
  }
  if (dot > 0.9995) {
    const rx = a[0] + (bx - a[0]) * t;
    const ry = a[1] + (by - a[1]) * t;
    const rz = a[2] + (bz - a[2]) * t;
    const rw = a[3] + (bw - a[3]) * t;
    const l = Math.hypot(rx, ry, rz, rw) || 1;
    out[0] = rx / l;
    out[1] = ry / l;
    out[2] = rz / l;
    out[3] = rw / l;
    return out;
  }
  const th = Math.acos(Math.min(1, Math.max(-1, dot)));
  const sth = Math.sin(th) || 1;
  const w0 = Math.sin((1 - t) * th) / sth;
  const w1 = Math.sin(t * th) / sth;
  out[0] = a[0] * w0 + bx * w1;
  out[1] = a[1] * w0 + by * w1;
  out[2] = a[2] * w0 + bz * w1;
  out[3] = a[3] * w0 + bw * w1;
  return out;
}

function fgEnsureLeapKickCache() {
  if (_fgQLegKickCache.ready) return _fgQLegKickCache;
  // 左腿：骨78->骨81(-0.942, 0.365, 0)摆向正后略外略下(-0.26, -0.20, -0.94)；骨81->骨84(0.429,-0.902,-0.527)彻底绷直对齐大腿方向
  fgQFromTo(-0.942, 0.365, 0, -0.26, -0.2, -0.94, _fgQLegKickCache.l78);
  fgQFromTo(0.429, -0.902, -0.527, -0.942, 0.365, 0, _fgQLegKickCache.l81);
  fgQMul(_fgQLegKickCache.l78, _fgQLegKickCache.l81, _fgQCur0);
  fgQConj(_fgQCur0, _fgQCur1);
  fgQRot(_fgQCur1, -0.22, -0.15, -0.96, _fgVCacheA);
  fgQFromTo(-0.09, -0.032, 0.571, _fgVCacheA[0], _fgVCacheA[1], _fgVCacheA[2], _fgQLegKickCache.l84);

  // 右腿镜像：骨98->骨101(0.942, 0.365, 0)摆向(+0.26, -0.20, -0.94)；骨101->骨104(-0.492,-0.961,-0.487)绷直对齐大腿方向
  fgQFromTo(0.942, 0.365, 0, 0.26, -0.2, -0.94, _fgQLegKickCache.r98);
  fgQFromTo(-0.492, -0.961, -0.487, 0.942, 0.365, 0, _fgQLegKickCache.r101);
  fgQMul(_fgQLegKickCache.r98, _fgQLegKickCache.r101, _fgQCur0);
  fgQConj(_fgQCur0, _fgQCur1);
  fgQRot(_fgQCur1, 0.22, -0.15, -0.96, _fgVCacheA);
  fgQFromTo(-0.092, -0.032, 0.493, _fgVCacheA[0], _fgVCacheA[1], _fgVCacheA[2], _fgQLegKickCache.r104);

  _fgQLegKickCache.ready = true;
  return _fgQLegKickCache;
}

function fgApplyFrogLeapPose(R, rig, p, out) {
  const idleCrouch = p < 0.17 ? Math.sin((p / 0.17) * Math.PI) : 0;
  const kickExt = _fgSmooth(0.11, 0.28, p) * (1 - _fgSmooth(0.58, 0.84, p));
  const upPitch = _fgSmooth(0.12, 0.28, p) * (1 - _fgSmooth(0.34, 0.56, p));
  const downPitch = _fgSmooth(0.48, 0.68, p) * (1 - _fgSmooth(0.78, 0.93, p));
  const armReach = _fgSmooth(0.14, 0.3, p) * (1 - _fgSmooth(0.75, 0.92, p));
  const landSquash = p > 0.8 ? Math.sin(((p - 0.8) / 0.2) * Math.PI) : 0;

  // 1. 躯干整体压扁蓄力 -> 抬头仰冲挺直拉伸 -> 俯身抓地 -> 落地啪嗒震扁回弹
  const sq = Math.max(idleCrouch * 0.85, landSquash);
  const bodyRx = -0.16 * idleCrouch - 0.48 * upPitch + 0.34 * downPitch + 0.1 * landSquash;
  addEuler(R, 1, bodyRx, 0, 0);
  R.t[1 * 3 + 1] += -0.11 * idleCrouch + 0.08 * kickExt - 0.13 * landSquash;

  R.s[2 * 3 + 0] *= 1 + 0.17 * sq - 0.07 * kickExt;
  R.s[2 * 3 + 1] *= 1 - 0.16 * sq + 0.08 * kickExt;
  R.s[2 * 3 + 2] *= 1 + 0.12 * sq + 0.15 * kickExt;

  // 头嘴、鼓腮、眼皮细节
  addEuler(R, 2, -0.1 * idleCrouch + 0.12 * upPitch - 0.08 * downPitch, 0, 0);
  addEuler(R, 8, 0.06 * idleCrouch + 0.14 * upPitch + 0.26 * landSquash, 0, 0);
  if (R.s.length > 36 * 3 + 2) {
    // 背部疣粒受蓄力和落地冲击微微晃动
    for (let w = 32; w <= 36; w++) {
      R.s[w * 3 + 1] *= 1 + 0.12 * idleCrouch + 0.16 * landSquash;
    }
  }
  if (R.s.length > 24 * 3 + 2) {
    // 起跳圆睁大眼、落地微眯回弹
    const eyeSquint = 1 - 0.18 * landSquash + 0.08 * kickExt;
    R.s[14 * 3 + 1] *= eyeSquint;
    R.s[24 * 3 + 1] *= eyeSquint;
  }

  // 2. 双后腿：蓄力蜷紧 -> 蹬离地面并把膝盖脚腕一直往正后方蹬直 + 脚蹼张开微颤 -> 收腿护腹
  if (idleCrouch > 0.01) {
    addEuler(R, 78, 0, 0.24 * idleCrouch, -0.16 * idleCrouch);
    addEuler(R, 98, 0, -0.24 * idleCrouch, 0.16 * idleCrouch);
    addEuler(R, 84, -0.18 * idleCrouch, 0, 0);
    addEuler(R, 104, -0.18 * idleCrouch, 0, 0);
  }
  if (kickExt > 0.005) {
    const kc = fgEnsureLeapKickCache();
    fgReadQ(R.q, 78, _fgQCur0);
    fgQSlerp(_fgQCur0, kc.l78, kickExt, _fgQOut);
    fgWriteQ(R, 78, _fgQOut);

    fgReadQ(R.q, 80, _fgQCur0);
    fgQSlerp(_fgQCur0, _fgQId, kickExt, _fgQOut);
    fgWriteQ(R, 80, _fgQOut);

    fgReadQ(R.q, 81, _fgQCur0);
    fgQSlerp(_fgQCur0, kc.l81, kickExt, _fgQOut);
    fgWriteQ(R, 81, _fgQOut);

    fgReadQ(R.q, 84, _fgQCur0);
    fgQSlerp(_fgQCur0, kc.l84, kickExt, _fgQOut);
    fgWriteQ(R, 84, _fgQOut);

    fgReadQ(R.q, 98, _fgQCur0);
    fgQSlerp(_fgQCur0, kc.r98, kickExt, _fgQOut);
    fgWriteQ(R, 98, _fgQOut);

    fgReadQ(R.q, 100, _fgQCur0);
    fgQSlerp(_fgQCur0, _fgQId, kickExt, _fgQOut);
    fgWriteQ(R, 100, _fgQOut);

    fgReadQ(R.q, 101, _fgQCur0);
    fgQSlerp(_fgQCur0, kc.r101, kickExt, _fgQOut);
    fgWriteQ(R, 101, _fgQOut);

    fgReadQ(R.q, 104, _fgQCur0);
    fgQSlerp(_fgQCur0, kc.r104, kickExt, _fgQOut);
    fgWriteQ(R, 104, _fgQOut);

    // 脚蹼向后蹬直时微幅张开与扑腾细节
    const flutter = Math.sin(p * Math.PI * 5) * 0.08 * kickExt;
    for (let t = 0; t < 4; t++) {
      const fan = (t - 1.5) * 0.14 * kickExt;
      addEuler(R, 88 + t * 2, flutter + 0.08 * kickExt, fan, 0);
      addEuler(R, 108 + t * 2, -flutter + 0.08 * kickExt, -fan, 0);
    }
  }

  // 3. 双前臂与前指：蓄力撑地 -> 凌空前伸护头 -> 下坠张爪抢先探地缓冲
  const brace = Math.max(idleCrouch * 0.55, landSquash * 0.85);
  if (brace > 0.01) {
    addEuler(R, 38, 0.12 * brace, -0.14 * brace, -0.18 * brace);
    addEuler(R, 58, 0.12 * brace, 0.14 * brace, 0.18 * brace);
    addEuler(R, 41, -0.22 * brace, 0, 0);
    addEuler(R, 61, -0.22 * brace, 0, 0);
  }
  if (armReach > 0.005) {
    const reachDown = _fgSmooth(0.48, 0.78, p);
    const shPitch = (-0.52 + 0.34 * reachDown) * armReach;
    const shOut = (-0.34 + 0.12 * reachDown) * armReach;
    addEuler(R, 38, shPitch, 0.58 * armReach, shOut);
    addEuler(R, 41, -0.45 * armReach, 0, 0);
    addEuler(R, 44, (-0.34 + 0.22 * reachDown) * armReach, 0, 0);

    addEuler(R, 58, shPitch, -0.58 * armReach, -shOut);
    addEuler(R, 61, -0.45 * armReach, 0, 0);
    addEuler(R, 64, (-0.34 + 0.22 * reachDown) * armReach, 0, 0);

    for (let f = 0; f < 4; f++) {
      const spread = (f - 1.5) * 0.12 * armReach;
      addEuler(R, 48 + f * 2, -0.18 * armReach, spread, 0);
      addEuler(R, 68 + f * 2, -0.18 * armReach, -spread, 0);
    }
  }

  fgAttachThighsToKnees(R, rig);
  if (out) out.glow = 1.45 + 0.75 * kickExt;
}

registerHero({
  id: 'frog',

  data: {
    name: '丑黄蛤蟆',
    title: '大泥坑蹲坑王',
    role: 'fighter',
    roleName: '战士',
    lane: 'bot',
    laneText: '辅助',
    laneSub: '上路',
    difficulty: 2,
    lore: '丑黄蛤蟆平时蹲在臭水沟里趴着不动，肚子一鼓就能憋出一跳蹦过整堵矮墙。打架先吐根长舌头把人拉住，实在跑不掉就站起来迈开腿狂溜，开大招更是浑身鼓起毒包一蹦砸出一大片臭水毒潭。',
    tips: '平时走路全靠一蹦一蹦，原地蹲着不动会越憋跳得越远，脚下小圈就是能跳到的地方。一技能吐长舌头能穿过小兵勾英雄或勾墙退冷却，二段还能直接顺着舌头拉过去。二技能急了站起来爆发加速跑，背上脓包碰队友双方套盾、碰敌人炸伤带毒；大招开启后满背大毒包，撞着谁就毒谁，每跳一下还能震飞敌人并流下一摊毒水。',
    attackType: 'melee',
    radius: 0.72,
    base: {
      hp: 3420,
      mana: 480,
      ad: 158,
      armor: 96,
      mr: 74,
      attackSpeed: 0.8,
      moveSpeed: 5.0,
      attackRange: 2.85,
      hpRegen: 7.4,
      manaRegen: 6.2,
    },
    growth: { hp: 282, mana: 34, ad: 8.6, armor: 16.5, mr: 11.5, attackSpeedPct: 0.016 },
    basicAttack: { windup: 0.24, damageType: 'physical' },
    passive: {
      name: '憋劲大蹦',
      desc: '平时不会迈步走路，改为每隔一点二秒朝方向往前猛跳一截，直接跨过单位和矮墙障碍。移速越快跳得越勤，算下来同移速走一样久比别人多跳一成远。原地站着不动会慢慢憋劲让下一跳更远，脚下小圈会标出当前能跳出去的范围。',
      values: { baseInterval: 1.2, refSpeed: 5.0, speedBonus: 0.1, chargeDelay: 0.25, chargeFullSec: 2.0, maxChargeBonus: 0.34 },
    },
    skills: {
      s1: {
        slot: 's1',
        name: '粘舌硬拽',
        brief: '甩出长舌穿兵勾英雄控着往回拽，二段贴过去，勾墙退七成半冷却',
        tags: ['hook', 'stun', 'dash'],
        desc: '朝指定方向猛吐一根直溜长舌头，可以穿过沿途小兵和野怪。勾中敌方英雄会直接控住往自己怀里硬拽一段时间，期间再按一次直接顺着舌头平滑拉到他脸上。要是舌头黏到墙体上，再按一次能把自己拉上墙边，并直接退还七成半冷却。',
        maxLevel: 6,
        cooldown: [15, 13.8, 12.6, 11.4, 10.2, 9.0],
        manaCost: [55, 60, 65, 70, 75, 80],
        cast: { type: 'direction', range: 14.5, width: 1.5 },
        recastBuff: 'frog_s1_recast',
        recastCast: { type: 'self', radius: 0 },
        values: {
          damage: [115, 160, 205, 250, 295, 340],
          apRatio: 0.72,
          windup: 0.28,
          hookRange: 14.5,
          hookSpeed: 24,
          hookWidth: 0.68,
          ccDur: [1.35, 1.5, 1.65, 1.8, 1.95, 2.1],
          dragSpeed: 4.3,
          maxPassiveDrags: 2,
          recastGrace: 0.3,
          wallLatchDur: 1.8,
          wallRefundPct: 0.75,
        },
        castTime: 0.28,
      },
      s2: {
        slot: 's2',
        name: '急了撒腿跑',
        brief: '站起来爆发加速狂跑，四秒脓包碰队友双方套盾、碰敌人炸伤带毒',
        tags: ['escape', 'haste', 'shield'],
        desc: '蛤蟆急得慢慢挺直腰站起来往前猛窜，立刻获得一段爆发加速并接着迈开腿自由狂跑，暂取消憋跳。同时背上长出大脓包持续四秒，期间碰到友方英雄就同时给自己和队友套上一层护盾，碰到敌人直接造成法术伤害并让他沾上毒液持续掉血。',
        maxLevel: 6,
        cooldown: [7.5, 6.9, 6.3, 5.7, 5.1, 4.5],
        manaCost: [35, 35, 35, 35, 35, 35],
        cast: { type: 'self', radius: 2.8 },
        values: {
          runDur: 2.6,
          boilDur: 4.0,
          movePct: [0.24, 0.28, 0.32, 0.36, 0.4, 0.44],
          burstMovePct: [0.69, 0.75, 0.81, 0.87, 0.93, 0.99],
          burstDur: 1.0,
          shield: [208, 323, 463, 626, 814, 1025],
          shieldApRatio: 0.45,
          shieldHpRatio: 0.05,
          shieldDur: 3.0,
          damage: [137, 223, 329, 455, 599, 763],
          apRatio: 0.58,
          poisonDamage: [182, 293, 427, 586, 768, 975],
          poisonApRatio: 0.48,
          poisonDur: 3.5,
        },
        castTime: 0,
      },
      ult: {
        slot: 'ult',
        name: '毒包大跳震',
        brief: '持续六到八秒加四成移速并浑身挂满毒包，专心蹦跳撞人并震飞留毒潭',
        tags: ['dot', 'knockup', 'melee'],
        desc: '背上鼓起一串持续六秒、七秒、八秒的剧毒大脓疱，期间自身移速提高四成。开启后无法普攻也不会误点敌方英雄，只管畅快蹦跳撞人：撞到的每个家伙都会单独挨一记毒包挤破并染上持续掉血毒液，每次跳跃落地还能短暂震飞敌人并留下一大滩毒潭。',
        maxLevel: 3,
        cooldown: [42, 35, 28],
        manaCost: [80, 90, 100],
        cast: { type: 'self', radius: 2.5 },
        values: {
          duration: [6, 7, 8],
          movePct: 0.4,
          freshDur: 3.0,
          popDamage: [140, 200, 260],
          popApRatio: 0.42,
          damage: [300, 440, 580],
          apRatio: 0.85,
          poisonDur: 4.0,
          splashRadius: 2.3,
          knockDist: 2.4,
          knockSpeed: 14,
          hopRadius: 2.5,
          hopDmg: [80, 120, 160],
          hopApRatio: 0.28,
          knockupDur: [0.65, 0.75, 0.85],
          puddleRadius: 2.4,
          puddleDur: 3.5,
          puddleDps: [52, 76, 100],
          puddleApRatio: 0.24,
        },
        castTime: 0.06,
      },
    },
    palette: { primary: '#d4b62a', secondary: '#2a2614', accent: '#c8f542', glow: '#ffe866' },
    look: '扁扁黄黄满身疙瘩的泥坑丑蛤蟆，平时一蹦一蹦往前窜，打急了直接站起来撒丫子跑。',
  },

  builds: [
    { name: '半肉粘人震飞流', items: ['cushion', 'slippers', 'rain_boots', 'stinky_tofu', 'hotpot', 'steel_basin', 'riot_armor', 'gas_tank'] },
    { name: '法强毒潭爆包流', items: ['spray_can', 'roller_shoes', 'spring_shoes', 'stinky_tofu', 'radio', 'ddvp_concentrate', 'air_cooler', 'baijiu'] },
    { name: '勾墙游走开团流', items: ['cushion', 'roller_shoes', 'spring_shoes', 'hotpot', 'steel_basin', 'fire_blanket', 'gas_tank', 'stinky_tofu'] },
  ],

  vfxPalette: { glow: FgSlime, hot: FgYellowHot, deep: FgPoisonDeep, accent: FgTongueHot, dark: FgDark },

  radar: { survive: 8.2, damage: 7.8, control: 9.0, mobility: 8.6, ease: 6.4 },

  kart: { id: 'frog', name: '丑黄蛤蟆', kit: 'frog', native: true },

  codex: {
    tag: '蹦跳粘舌毒潭战士',
    quote: '别看我蹲坑不动弹，憋好劲一跳就能砸你一头毒包。',
  },

  sfx: {
    lib: {
      atk_frog_swing: At(
        '普攻',
        '蛤蟆湿掌甩拍出去',
        (n) => {
          const sat = n.drive(1.3);
          const airF = n.filt('bandpass', 540, 1.3, sat);
          n.ramp(airF.frequency, [
            [0, 480],
            [0.05, 860],
            [0.15, 290],
          ]);
          n.noise({ k: 'pink', a: 0.008, d: 0.14, g: 0.65, to: airF });
          n.osc({
            w: 'reed',
            f: 145,
            f1: 96,
            ft: 0.12,
            a: 0.006,
            d: 0.11,
            g: 0.34,
            vib: 28,
            vr: 26,
            vd: 0,
            to: n.filt('lowpass', 620, 1.2, sat),
          });
          n.scatter(2, 0.03, 0.06, (t) => n.noise({ flt: 'bandpass', fc: n.rr(1600, 2600), q: 3.4, t, a: 0.001, d: 0.018, g: 0.22 }));
        },
        { loud: -14, len: 0.19, gap: 0.05, prio: 1, jitter: 0.07, rev: 0.09 },
      ),
      atk_frog_hit: At(
        '普攻',
        '蛤蟆粘手啪唧拍脸',
        (n) => {
          const sat = n.drive(1.8);
          const slapF = n.filt('bandpass', 1550, 1.8, sat);
          n.ramp(slapF.frequency, [
            [0, 1900],
            [0.025, 820],
            [0.11, 360],
          ]);
          n.noise({ k: 'white', a: 0.001, d: 0.085, g: 0.72, to: slapF });
          n.osc({ w: 'triangle', f: 175, f1: 58, ft: 0.09, a: 0.001, d: 0.13, g: 0.68, to: sat });
          n.fm({ f: 280, f1: 520, ft: 0.04, ratio: 1.5, idx: 1.4, idx1: 0.2, t: 0.016, a: 0.002, d: 0.055, g: 0.38, to: sat });
          n.scatter(3, 0.012, 0.05, (t) => n.noise({ flt: 'bandpass', fc: n.rr(1200, 2800), q: 3.6, t, a: 0.001, d: 0.02, g: 0.24 }));
        },
        { loud: -13, len: 0.19, gap: 0.05, prio: 2, jitter: 0.07, rev: 0.11 },
      ),
      cast_frog_s1: At(
        '技能施放',
        '蛤蟆嘎巴扯开大嘴',
        (n) => {
          const sat = n.drive(1.4);
          n.osc({ w: 'triangle', f: 340, f1: 185, ft: 0.045, a: 0.001, d: 0.055, g: 0.42, to: sat });
          n.fm({ f: 460, f1: 690, ft: 0.04, ratio: 1.4, idx: 1.1, idx1: 0.15, t: 0.008, a: 0.001, d: 0.05, g: 0.34, to: sat });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 1450, fc1: 820, fct: 0.045, q: 2.4, a: 0.001, d: 0.045, g: 0.3, to: sat });
        },
        { loud: -15, len: 0.11, gap: 0.05, prio: 2, jitter: 0.05, rev: 0.08 },
      ),
      cast_frog_s2: At(
        '技能施放',
        '蛤蟆吓一跳咕呱站起来',
        (n) => {
          const sat = n.drive(1.8);
          const f1 = n.filt('bandpass', 560, 2.8, sat);
          const f2 = n.filt('bandpass', 1420, 3.0, n.gain(0.55, sat));
          n.ramp(f1.frequency, [
            [0, 440],
            [0.06, 720],
            [0.09, 520],
            [0.19, 980],
          ]);
          n.osc({ w: 'sawtooth', f: 148, f1: 240, ft: 0.075, a: 0.006, d: 0.075, g: 0.54, vib: 48, vr: 32, vd: 0, to: f1 });
          n.osc({ w: 'reed', f: 215, f1: 390, ft: 0.13, t: 0.08, a: 0.006, d: 0.15, g: 0.6, vib: 55, vr: 34, vd: 0, to: f1 });
          n.osc({ w: 'sawtooth', f: 215, f1: 390, ft: 0.13, t: 0.08, a: 0.006, d: 0.14, g: 0.35, to: f2 });
          n.osc({ w: 'triangle', f: 480, f1: 210, ft: 0.035, t: 0.025, a: 0.001, d: 0.04, g: 0.32, to: sat });
        },
        { loud: -11, len: 0.26, gap: 0.06, prio: 2, jitter: 0.04, rev: 0.12 },
      ),
      cast_frog_ult: At(
        '技能施放',
        '蛤蟆深憋毒气浑身鼓大包',
        (n) => {
          const sat = n.drive(2.2);
          const throatF = n.filt('bandpass', 300, 2.4, sat);
          n.ramp(throatF.frequency, [
            [0, 250],
            [0.14, 860],
            [0.38, 520],
          ]);
          n.osc({ w: 'sawtooth', f: 78, f1: 124, ft: 0.22, a: 0.018, h: 0.08, d: 0.28, g: 0.68, vib: 65, vr: 24, vd: 0, to: throatF });
          n.osc({ w: 'reed', f: 156, f1: 248, ft: 0.22, a: 0.02, h: 0.06, d: 0.26, g: 0.48, vib: 50, vr: 29, vd: 0, to: throatF });
          n.osc({ w: 'sine', f: 62, f1: 44, ft: 0.34, a: 0.015, d: 0.34, g: 0.56, to: sat });
          [0.06, 0.13, 0.2, 0.27].forEach((t, idx) =>
            n.fm({
              f: 170 + idx * 45,
              f1: 390 + idx * 75,
              ft: 0.08,
              ratio: 1.5,
              idx: 1.4,
              idx1: 0.2,
              t,
              a: 0.004,
              d: 0.095,
              g: 0.32 + idx * 0.04,
              to: sat,
            }),
          );
          n.noise({ k: 'pink', flt: 'bandpass', fc: 1450, fc1: 2700, fct: 0.36, q: 1.6, t: 0.04, a: 0.05, d: 0.32, g: 0.42, to: sat });
        },
        { loud: -9, len: 0.44, gap: 0.08, prio: 3, jitter: 0.04, rev: 0.18 },
      ),
      fx_frog_hop: At(
        '技能特效',
        '蛤蟆蹬腿拔泥咕呱起跳',
        (n) => {
          const sat = n.drive(1.4);
          const vocF = n.filt('bandpass', 420, 2.5, sat);
          n.ramp(vocF.frequency, [
            [0, 360],
            [0.06, 780],
            [0.15, 520],
          ]);
          n.osc({ w: 'reed', f: 102, f1: 215, ft: 0.12, a: 0.006, d: 0.14, g: 0.54, vib: 34, vr: 28, vd: 0, to: vocF });
          n.fm({ f: 220, f1: 560, ft: 0.048, ratio: 1.5, idx: 1.3, idx1: 0.18, t: 0.012, a: 0.002, d: 0.06, g: 0.42, to: sat });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 920, fc1: 420, fct: 0.08, q: 1.7, a: 0.003, d: 0.085, g: 0.34, to: sat });
        },
        { loud: -13, len: 0.19, gap: 0.08, poly: 3, prio: 1, jitter: 0.09, rev: 0.08 },
      ),
      fx_frog_land: At(
        '技能特效',
        '蛤蟆大肚皮啪嗒砸进泥地',
        (n) => {
          const sat = n.drive(1.6);
          n.osc({ w: 'triangle', f: 138, f1: 46, ft: 0.07, a: 0.001, d: 0.14, g: 0.68, to: sat });
          n.osc({ w: 'sine', f: 78, f1: 38, ft: 0.08, a: 0.002, d: 0.13, g: 0.45, to: sat });
          n.noise({ k: 'white', flt: 'lowpass', fc: 1950, fc1: 320, fct: 0.085, q: 1.5, a: 0.001, d: 0.09, g: 0.62, to: sat });
          n.scatter(3, 0.015, 0.055, (t) =>
            n.noise({ flt: 'bandpass', fc: n.rr(1100, 2400), q: 4.2, t, a: 0.001, d: 0.022, g: n.rr(0.18, 0.28) }),
          );
        },
        { loud: -13, len: 0.19, gap: 0.08, poly: 3, prio: 1, jitter: 0.09, rev: 0.09 },
      ),
      fx_frog_s1_burst: At(
        '技能特效',
        '蛤蟆撞人挤爆满背毒包泼毒',
        (n) => {
          const sat = n.drive(2.4);
          n.fm({ f: 280, f1: 820, ft: 0.036, ratio: 1.65, idx: 2.6, idx1: 0.35, a: 0.001, d: 0.085, g: 0.72, to: sat });
          n.osc({ w: 'triangle', f: 145, f1: 42, ft: 0.14, t: 0.01, a: 0.002, d: 0.22, g: 0.74, to: sat });
          const gurg = n.gain(0.68, sat);
          n.lfo(gurg.gain, 34, 0.32, 0.015, 0.24);
          n.noise({ k: 'pink', flt: 'bandpass', fc: 1480, fc1: 310, fct: 0.24, q: 1.6, t: 0.01, a: 0.002, d: 0.24, g: 0.74, to: gurg });
          n.scatter(9, 0.015, 0.19, (t) =>
            n.fm({
              f: n.rr(320, 960),
              f1: n.rr(140, 360),
              ft: 0.04,
              ratio: 1.4,
              idx: 1.1,
              idx1: 0.15,
              t,
              a: 0.001,
              d: 0.045,
              g: n.rr(0.15, 0.28),
            }),
          );
        },
        { loud: -9, len: 0.32, gap: 0.06, poly: 3, prio: 3, jitter: 0.06, rev: 0.17 },
      ),
      fx_frog_ult_puddle: At(
        '技能特效',
        '蛤蟆砸地震飞流下一大滩冒泡毒泥',
        (n) => {
          const sat = n.drive(2.3);
          n.osc({ w: 'sine', f: 86, f1: 30, ft: 0.2, t: 0.012, a: 0.002, d: 0.3, g: 0.82, to: sat });
          n.osc({ w: 'triangle', f: 165, f1: 46, ft: 0.16, t: 0.012, a: 0.002, d: 0.24, g: 0.56, to: sat });
          const slosh = n.gain(0.65, sat);
          n.lfo(slosh.gain, 22, 0.28, 0.02, 0.3);
          n.noise({ k: 'brown', flt: 'lowpass', fc: 980, fc1: 240, fct: 0.3, q: 1.4, t: 0.018, a: 0.006, d: 0.31, g: 0.74, to: slosh });
          n.scatter(6, 0.05, 0.24, (t) =>
            n.fm({
              f: n.rr(260, 520),
              f1: n.rr(580, 1080),
              ft: 0.038,
              ratio: 1.5,
              idx: 0.9,
              idx1: 0.1,
              t,
              a: 0.002,
              d: 0.048,
              g: n.rr(0.18, 0.3),
            }),
          );
        },
        { loud: -9, len: 0.38, gap: 0.08, poly: 2, prio: 3, jitter: 0.05, rev: 0.19 },
      ),
      fx_frog_ult_puddle_bubble: At(
        '技能特效',
        '蛤蟆毒潭咕嘟冒毒泡',
        (n) => {
          const f = n.filt('bandpass', 620, 2.6);
          n.fm({ f: 240, f1: 620, ft: 0.042, ratio: 1.45, idx: 0.8, idx1: 0.1, a: 0.002, d: 0.052, g: 0.46, to: f });
          n.fm({ f: 350, f1: 820, ft: 0.038, ratio: 1.45, idx: 0.7, idx1: 0.1, t: 0.065, a: 0.002, d: 0.048, g: 0.36, to: f });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 1400, q: 3.0, t: 0.04, a: 0.004, d: 0.075, g: 0.22 });
        },
        { loud: -25, len: 0.16, gap: 0.48, poly: 1, group: 'frog_puddle_bub', prio: 0, jitter: 0.14, range: 18, rev: 0.12 },
      ),
      fx_frog_s2_burst: At(
        '技能特效',
        '蛤蟆双脚乱蹬往前疯跑',
        (n) => {
          const sat = n.drive(1.6);
          n.osc({ w: 'triangle', f: 125, f1: 54, ft: 0.055, t: 0.01, a: 0.002, d: 0.08, g: 0.52, to: sat });
          n.osc({ w: 'triangle', f: 142, f1: 60, ft: 0.055, t: 0.095, a: 0.002, d: 0.085, g: 0.48, to: sat });
          n.fm({ f: 185, f1: 420, ft: 0.12, ratio: 1.5, idx: 1.3, idx1: 0.2, t: 0.02, a: 0.006, d: 0.14, g: 0.42, to: sat });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 520, fc1: 1650, fct: 0.18, q: 1.4, t: 0.015, a: 0.01, d: 0.18, g: 0.48, to: sat });
          n.scatter(4, 0.02, 0.14, (t) =>
            n.noise({ flt: 'bandpass', fc: n.rr(900, 2100), q: 3.2, t, a: 0.001, d: 0.025, g: n.rr(0.18, 0.28) }),
          );
        },
        { loud: -12, len: 0.24, gap: 0.06, prio: 2, jitter: 0.05, rev: 0.11 },
      ),
      fx_frog_s2_shield: At(
        '技能特效',
        '蛤蟆粘膜啪嗒裹住队友护盾',
        (n) => {
          const sat = n.drive(1.3);
          n.noise({ k: 'pink', flt: 'lowpass', fc: 1550, fc1: 420, fct: 0.14, q: 1.5, a: 0.008, d: 0.14, g: 0.46, to: sat });
          n.fm({ f: 230, f1: 510, ft: 0.09, ratio: 1.5, idx: 0.9, idx1: 0.15, t: 0.025, a: 0.006, d: 0.16, g: 0.46, to: sat });
          const wobble = n.gain(0.55, sat);
          n.lfo(wobble.gain, 15, 0.22, 0.05, 0.2);
          n.osc({ w: 'sine', f: 340, f1: 430, ft: 0.12, t: 0.04, a: 0.015, d: 0.2, g: 0.48, to: wobble });
          n.osc({ w: 'triangle', f: 510, f1: 465, ft: 0.16, t: 0.05, a: 0.018, d: 0.18, g: 0.26, to: wobble });
        },
        { loud: -11, len: 0.26, gap: 0.06, poly: 3, prio: 2, jitter: 0.04, rev: 0.15 },
      ),
      fx_frog_s2_boom: At(
        '技能特效',
        '蛤蟆背上脓包擦破噗嗤炸毒',
        (n) => {
          const sat = n.drive(2.2);
          n.fm({ f: 220, f1: 640, ft: 0.032, ratio: 1.6, idx: 2.3, idx1: 0.3, a: 0.001, d: 0.07, g: 0.68, to: sat });
          n.osc({ w: 'triangle', f: 165, f1: 52, ft: 0.1, t: 0.015, a: 0.002, d: 0.18, g: 0.66, to: sat });
          const sputter = n.gain(0.65, sat);
          n.lfo(sputter.gain, 36, 0.3, 0.01, 0.22);
          n.noise({ k: 'pink', flt: 'bandpass', fc: 1350, fc1: 380, fct: 0.2, q: 1.7, t: 0.01, a: 0.002, d: 0.2, g: 0.68, to: sputter });
          n.scatter(7, 0.02, 0.15, (t) =>
            n.fm({
              f: n.rr(340, 820),
              f1: n.rr(160, 320),
              ft: 0.035,
              ratio: 1.35,
              idx: 1.0,
              idx1: 0.1,
              t,
              a: 0.001,
              d: 0.04,
              g: n.rr(0.16, 0.28),
            }),
          );
        },
        { loud: -10, len: 0.28, gap: 0.06, poly: 3, prio: 2, jitter: 0.06, rev: 0.15 },
      ),
      fx_frog_tongue_windup: At(
        '技能特效',
        '蛤蟆鼓起腮帮咕噜憋大舌头',
        (n) => {
          const sat = n.drive(1.5);
          const sacF = n.filt('bandpass', 260, 3.2, sat);
          n.ramp(sacF.frequency, [
            [0, 240],
            [0.16, 480],
            [0.27, 680],
          ]);
          const gurgle = n.gain(0.68, sacF);
          n.lfo(gurgle.gain, 24, 0.36, 0, 0.28, 34);
          n.osc({ w: 'reed', f: 118, f1: 235, ft: 0.26, a: 0.025, d: 0.24, g: 0.62, to: gurgle });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 420, fc1: 1280, fct: 0.26, q: 2.2, a: 0.03, d: 0.23, g: 0.44, to: sat });
        },
        { loud: -13, len: 0.28, gap: 0.05, prio: 2, jitter: 0.04, rev: 0.09 },
      ),
      fx_frog_tongue_shoot: At(
        '技能特效',
        '蛤蟆啪哒甩出大长舌',
        (n) => {
          const sat = n.drive(2.1);
          n.fm({ f: 290, f1: 790, ft: 0.038, ratio: 1.5, idx: 1.8, idx1: 0.25, a: 0.001, d: 0.065, g: 0.66, to: sat });
          const whipF = n.filt('bandpass', 920, 1.4, sat);
          n.ramp(whipF.frequency, [
            [0, 760],
            [0.045, 3400],
            [0.19, 1050],
          ]);
          n.noise({ k: 'white', a: 0.002, d: 0.17, g: 0.64, to: whipF });
          n.osc({ w: 'string', f: 220, f1: 560, ft: 0.05, t: 0.012, a: 0.002, d: 0.16, g: 0.48, to: sat });
          n.osc({ w: 'triangle', f: 420, f1: 155, ft: 0.14, t: 0.04, a: 0.002, d: 0.14, g: 0.42, to: sat });
          n.scatter(4, 0.015, 0.08, (t) =>
            n.noise({ flt: 'bandpass', fc: n.rr(1800, 3600), q: 3.8, t, a: 0.001, d: 0.02, g: n.rr(0.16, 0.26) }),
          );
        },
        { loud: -10, len: 0.24, gap: 0.05, prio: 3, jitter: 0.05, rev: 0.14 },
      ),
      fx_frog_tongue_hit: At(
        '技能特效',
        '蛤蟆长舌啪叽吸牢敌人',
        (n) => {
          const sat = n.drive(2.1);
          n.osc({ w: 'triangle', f: 230, f1: 68, ft: 0.075, a: 0.001, d: 0.14, g: 0.72, to: sat });
          const splashF = n.filt('bandpass', 1450, 1.8, sat);
          n.ramp(splashF.frequency, [
            [0, 1850],
            [0.06, 540],
          ]);
          n.noise({ k: 'pink', a: 0.001, d: 0.1, g: 0.68, to: splashF });
          n.fm({ f: 210, f1: 610, ft: 0.06, ratio: 1.5, idx: 2.0, idx1: 0.3, t: 0.016, a: 0.002, d: 0.12, g: 0.54, to: sat });
          const sq = n.gain(0.45, sat);
          n.lfo(sq.gain, 38, 0.25, 0.03, 0.12);
          n.osc({ w: 'reed', f: 165, f1: 120, ft: 0.11, t: 0.03, a: 0.004, d: 0.11, g: 0.38, to: sq });
        },
        { loud: -9, len: 0.24, gap: 0.05, prio: 3, jitter: 0.05, rev: 0.14 },
      ),
      fx_frog_tongue_wall: At(
        '技能特效',
        '蛤蟆长舌啪嚓吸在墙上',
        (n) => {
          const sat = n.drive(1.9);
          n.osc({ w: 'triangle', f: 195, f1: 64, ft: 0.055, a: 0.001, d: 0.11, g: 0.66, to: sat });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 880, q: 3.4, a: 0.001, d: 0.065, g: 0.56, to: sat });
          n.noise({ k: 'white', flt: 'bandpass', fc: 2300, q: 2.2, a: 0.001, d: 0.035, g: 0.32, to: sat });
          n.fm({ f: 280, f1: 660, ft: 0.05, ratio: 1.45, idx: 1.6, idx1: 0.2, t: 0.015, a: 0.002, d: 0.095, g: 0.48, to: sat });
        },
        { loud: -10, len: 0.21, gap: 0.05, prio: 2, jitter: 0.05, rev: 0.14 },
      ),
      fx_frog_tongue_graze: At(
        '技能特效',
        '蛤蟆长舌湿溜溜蹭过小兵',
        (n) => {
          const sat = n.drive(1.3);
          n.noise({ k: 'pink', flt: 'bandpass', fc: 1950, fc1: 640, fct: 0.085, q: 2.8, a: 0.002, d: 0.085, g: 0.46, to: sat });
          n.fm({ f: 520, f1: 240, ft: 0.075, ratio: 1.4, idx: 1.1, idx1: 0.2, a: 0.002, d: 0.075, g: 0.34, to: sat });
        },
        { loud: -15, len: 0.12, gap: 0.07, poly: 3, prio: 1, jitter: 0.08, rev: 0.08 },
      ),
      fx_frog_tongue_pull: At(
        '技能特效',
        '蛤蟆扯紧舌头弹筋滑过去',
        (n) => {
          const sat = n.drive(1.7);
          n.osc({ w: 'string', f: 160, f1: 520, ft: 0.16, a: 0.003, d: 0.22, g: 0.56, to: sat });
          n.fm({ f: 240, f1: 680, ft: 0.14, ratio: 1.5, idx: 1.2, idx1: 0.15, t: 0.012, a: 0.004, d: 0.18, g: 0.36, to: sat });
          const rushF = n.filt('bandpass', 520, 1.3, sat);
          n.ramp(rushF.frequency, [
            [0, 460],
            [0.09, 2150],
            [0.25, 860],
          ]);
          n.noise({ k: 'pink', a: 0.008, d: 0.23, g: 0.58, to: rushF });
          n.osc({ w: 'triangle', f: 145, f1: 82, ft: 0.08, a: 0.002, d: 0.1, g: 0.44, to: sat });
        },
        { loud: -10, len: 0.28, gap: 0.06, prio: 3, jitter: 0.04, rev: 0.14 },
      ),
    },
    atkSwing: 'atk_frog_swing',
    atkHit: 'atk_frog_hit',
    fxMap: {
      frog_hop: 'fx_frog_hop',
      frog_land: 'fx_frog_land',
      frog_ult_cast: false,
      frog_s1_burst: 'fx_frog_s1_burst',
      frog_ult_puddle: 'fx_frog_ult_puddle',
      frog_ult_puddle_bubble: 'fx_frog_ult_puddle_bubble',
      frog_s2_burst: 'fx_frog_s2_burst',
      frog_s2_ally_shield: 'fx_frog_s2_shield',
      frog_s2_boom: 'fx_frog_s2_boom',
      frog_tongue_windup: 'fx_frog_tongue_windup',
      frog_tongue_shoot: 'fx_frog_tongue_shoot',
      frog_tongue_hit: 'fx_frog_tongue_hit',
      frog_tongue_wall: 'fx_frog_tongue_wall',
      frog_tongue_graze: 'fx_frog_tongue_graze',
      frog_tongue_pull: 'fx_frog_tongue_pull',
    },
  },

  fx: {
    frog_hop(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      const rnd = n.rnd;
      Lr(n, s, i, 0.35, 1.55, 0.26, FgYellow, 1.6, 0.85);
      const p = n.particles.use(Mt.debris).tint(FgMud, FgYellow);
      for (let k = 0; k < n.n(8); k++) {
        const a = (k / 8) * oe + rnd.signed() * 0.25;
        p.spawn(s, 0.18, i, Math.cos(a) * rnd.range(2.0, 4.2), rnd.range(1.2, 2.8), Math.sin(a) * rnd.range(2.0, 4.2), 0.32, 0.16, 0.04);
      }
    },
    frog_land(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      const rnd = n.rnd;
      Lr(n, s, i, 0.3, 1.7, 0.24, FgSlime, 1.5, 0.8);
      const puff = n.particles.use(Mt.puff).tint(FgMud, FgYellow);
      for (let k = 0; k < n.n(6); k++) {
        const a = (k / 6) * oe + rnd.signed() * 0.3;
        puff.spawn(s + Math.cos(a) * 0.3, 0.14, i + Math.sin(a) * 0.3, Math.cos(a) * 2.2, rnd.range(0.3, 0.9), Math.sin(a) * 2.2, 0.28, 0.22, 0.4);
      }
    },
    frog_ult_cast(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      n.glow.spawn(qe.hoop, sn.hoop, 0.3).at(s, 0.95, i).vel(0, 1.4, 0).scale(0.35, 1.65).color(FgBoilHot, 2.1, 0.9).fade(0.03, 0.45);
      n.light(s, i, 1.0, FgBoilHot, 4.6, 6.0, 0.28);
    },
    frog_s1_burst(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      const rad = t.radius || 2.2;
      const hot = t.fresh ? FgBoilHot : FgSlimeHot;
      const rnd = n.rnd;
      n.glow
        .spawn(qe.glob, sn.slime, 0.18)
        .at(s, 0.85, i)
        .vel(0, 2.2, 0)
        .scale(0.62, 1.45)
        .color(hot, 2.5, 0.96)
        .fade(0.01, 0.14);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.24)
        .at(s, 0.78, i)
        .scale(0.32, rad * 0.92)
        .color(hot, 2.2, 0.92)
        .fade(0.01, 0.18);
      for (let b = 0; b < 4; b++) {
        const ba = (b / 4) * oe + rnd.signed() * 0.35;
        n.glow
          .spawn(qe.sphere, sn.slime, 0.24)
          .at(s + Math.cos(ba) * 0.22, 0.76, i + Math.sin(ba) * 0.22)
          .vel(Math.cos(ba) * rnd.range(2.8, 4.6), rnd.range(1.6, 3.0), Math.sin(ba) * rnd.range(2.8, 4.6))
          .scale(0.22, 0.04)
          .color(hot, 2.1, 0.92)
          .fade(0.01, 0.18);
      }
      Lr(n, s, i, 0.38, rad * 1.18, 0.36, hot, 2.3, 0.92);
      n.decals.add(Xt.scorch, s, i, rad * 1.05, 2.6).params(1, 0.3).color(FgPoisonHot, 1.85, 0.9).under(FgPoisonDeep, 0.8);
      n.particles.use(Mt.splash).tint(hot, FgPoison).spawn(s, 0.08, i, 0, 0, 0, 0.55, rad * 0.65, rad * 0.92);
      n.particles.use(Mt.hitFlash).tint(hot, FgPoison).spawn(s, 0.82, i, 0, 0, 0, 0.22, 1.35, 2.2);
      const drop = n.particles.use(Mt.droplet).tint(hot, FgPoison);
      for (let k = 0; k < n.n(16); k++) {
        const a = rnd.next() * oe;
        drop.spawn(s, 0.82, i, Math.cos(a) * rnd.range(1.6, 4.8), rnd.range(2.0, 5.0), Math.sin(a) * rnd.range(1.6, 4.8), 0.5, 0.22, 0.06);
      }
      n.light(s, i, 1.0, hot, 6.0, 7.8, 0.32);
    },
    frog_ult_puddle(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      const rad = t.radius || 2.4;
      const dur = t.dur || 3.5;
      const rnd = n.rnd;
      n.glow
        .spawn(qe.glob, sn.slime, 0.26)
        .at(s, 0.35, i)
        .scale(0.95, rad * 0.85)
        .color(FgBoilHot, 2.5, 0.94)
        .fade(0.01, 0.2);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.34)
        .at(s, 0.28, i)
        .scale(0.45, rad * 1.18)
        .color(FgSlimeHot, 2.4, 0.94)
        .fade(0.02, 0.28);
      Lr(n, s, i, 0.5, rad * 1.38, 0.42, FgBoilHot, 2.6, 0.96);
      n.decals.add(Xt.scorch, s, i, rad * 1.24, dur).params(1, 0.28).color(FgPoisonHot, 2.35, 0.96).under(FgPoisonDeep, 0.92);
      n.decals.add(Xt.swirl, s, i, rad * 1.1, dur).params(3, 1.55).color(FgSlimeHot, 2.25, 0.92).under(FgPoison, 0.85);
      n.decals.add(Xt.zone, s, i, rad * 1.06, dur).params(18, 0.25).color(FgBoilHot, 2.1, 0.72);
      n.decals.add(Xt.rings, s, i, rad * 1.15, 0.7).params(3, 0.24).color(FgBoilHot, 2.25);
      n.particles.use(Mt.splash).tint(FgBoilHot, FgPoison).spawn(s, 0.1, i, 0, 0, 0, 0.75, rad * 0.85, rad * 1.22);
      n.particles.use(Mt.ringB).tint(FgBoilHot, FgSlimeHot).spawn(s, 0.3, i, 0, 0, 0, 0.38, 0.95, rad * 1.18);
      n.particles.use(Mt.hitFlash).tint(FgBoilHot, FgSlime).spawn(s, 0.45, i, 0, 0, 0, 0.25, 1.4, 2.6);
      for (let b = 0; b < 5; b++) {
        const ba = (b / 5) * oe + rnd.signed() * 0.3;
        n.glow
          .spawn(qe.sphere, sn.slime, 0.36)
          .at(s + Math.cos(ba) * 0.35, 0.55, i + Math.sin(ba) * 0.35)
          .vel(Math.cos(ba) * rnd.range(2.2, 4.4), rnd.range(2.0, 3.8), Math.sin(ba) * rnd.range(2.2, 4.4))
          .scale(0.28, 0.06)
          .color(FgSlimeHot, 2.35, 0.94)
          .fade(0.02, 0.26);
      }
      const bub = n.particles.use(Mt.bubble).tint(FgSlimeHot, FgPoisonHot);
      for (let k = 0; k < n.n(24); k++) {
        const a = rnd.next() * oe;
        const dd = rnd.range(0.15, rad * 0.92);
        bub.spawn(s + Math.cos(a) * dd, 0.16, i + Math.sin(a) * dd, rnd.signed() * 0.26, rnd.range(0.7, 1.75), rnd.signed() * 0.26, rnd.range(1.6, 3.2), 0.28, 0.1);
      }
      const puff = n.particles.use(Mt.puff).tint(FgSlimeHot, FgPoisonDeep);
      for (let k = 0; k < n.n(10); k++) {
        const a = rnd.next() * oe;
        const dd = rnd.range(0.2, rad * 0.78);
        puff.spawn(s + Math.cos(a) * dd, 0.24, i + Math.sin(a) * dd, Math.cos(a) * 0.5, rnd.range(0.55, 1.3), Math.sin(a) * 0.5, 0.72, 0.42, 0.85);
      }
      const drop = n.particles.use(Mt.droplet).tint(FgBoilHot, FgPoisonDeep);
      for (let k = 0; k < n.n(22); k++) {
        const a = (k / 22) * oe + rnd.signed() * 0.25;
        drop.spawn(s, 0.4, i, Math.cos(a) * rnd.range(2.4, 5.8), rnd.range(2.6, 5.6), Math.sin(a) * rnd.range(2.4, 5.8), 0.54, 0.26, 0.08);
      }
      n.light(s, i, 1.25, FgSlimeHot, 7.6, 9.6, 0.42);
      n.shake(0.18, s, i);
    },
    frog_ult_puddle_bubble(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      const rad = t.radius || 2.4;
      const rnd = n.rnd;
      const a0 = rnd.next() * oe;
      const r0 = rnd.range(0.15, rad * 0.78);
      n.glow
        .spawn(qe.glob, sn.slime, 0.34)
        .at(s + Math.cos(a0) * r0, 0.16, i + Math.sin(a0) * r0)
        .vel(0, rnd.range(0.65, 1.25), 0)
        .scale(0.18, 0.42)
        .color(FgBoilHot, 2.15, 0.9)
        .fade(0.02, 0.24);
      const bub = n.particles.use(Mt.bubble).tint(FgSlimeHot, FgPoisonHot);
      for (let k = 0; k < n.n(7); k++) {
        const a = rnd.next() * oe;
        const dd = rnd.range(0.12, rad * 0.88);
        bub.spawn(s + Math.cos(a) * dd, 0.14, i + Math.sin(a) * dd, rnd.signed() * 0.22, rnd.range(0.75, 1.6), rnd.signed() * 0.22, rnd.range(0.65, 1.15), 0.26, 0.08);
      }
      const puff = n.particles.use(Mt.puff).tint(FgSlimeHot, FgPoisonDeep);
      for (let k = 0; k < n.n(3); k++) {
        const a = rnd.next() * oe;
        const dd = rnd.range(0.15, rad * 0.7);
        puff.spawn(s + Math.cos(a) * dd, 0.2, i + Math.sin(a) * dd, rnd.signed() * 0.3, rnd.range(0.45, 0.95), rnd.signed() * 0.3, 0.55, 0.36, 0.65);
      }
      const drop = n.particles.use(Mt.droplet).tint(FgBoilHot, FgPoison);
      for (let k = 0; k < n.n(4); k++) {
        const a = rnd.next() * oe;
        const dd = rnd.range(0.15, rad * 0.8);
        drop.spawn(s + Math.cos(a) * dd, 0.16, i + Math.sin(a) * dd, Math.cos(a) * 0.9, rnd.range(1.2, 2.2), Math.sin(a) * 0.9, 0.34, 0.16, 0.05);
      }
    },
    frog_s2_burst(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      const rnd = n.rnd;
      Lr(n, s, i, 0.35, 2.0, 0.3, FgYellowHot, 1.85, 0.88);
      n.particles.use(Mt.ringB).tint(FgYellowHot, FgSlimeHot).spawn(s, 0.25, i, 0, 0, 0, 0.28, 0.55, 2.1);
      const sp = n.particles.use(Mt.streak).tint(FgYellowHot, FgSlimeHot);
      for (let k = 0; k < n.n(12); k++) {
        const a = (k / 12) * oe + rnd.signed() * 0.2;
        sp.spawn(s, 0.35, i, Math.cos(a) * rnd.range(3.2, 6.2), rnd.range(0.6, 2.0), Math.sin(a) * rnd.range(3.2, 6.2), 0.32, 0.16, 0.05);
      }
    },
    frog_s2_ally_shield(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      const rad = t.radius || 1.9;
      const rnd = n.rnd;
      n.glow.spawn(qe.hoop, sn.hoop, 0.34).at(s, 0.9, i).scale(0.35, rad * 1.05).color(FgShieldHot, 1.9, 0.9).fade(0.02, 0.26);
      Lr(n, s, i, 0.32, rad, 0.32, FgShield, 1.8, 0.88);
      n.particles.use(Mt.ringB).tint(FgShieldHot, FgShield).spawn(s, 0.45, i, 0, 0, 0, 0.32, 0.55, rad * 0.95);
      const sp = n.particles.use(Mt.mote).tint(FgShieldHot, FgShield);
      for (let k = 0; k < n.n(12); k++) {
        const a = (k / 12) * oe + rnd.signed() * 0.25;
        sp.spawn(s + Math.cos(a) * 0.4, 0.6, i + Math.sin(a) * 0.4, Math.cos(a) * 2.1, rnd.range(1.1, 2.6), Math.sin(a) * 2.1, 0.42, 0.18, 0.05);
      }
      n.light(s, i, 1.0, FgShield, 4.8, 6.5, 0.28);
    },
    frog_s2_boom(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      const rad = t.radius || 2.2;
      const rnd = n.rnd;
      n.glow
        .spawn(qe.glob, sn.slime, 0.2)
        .at(s, 0.95, i)
        .vel(0, 2.2, 0)
        .scale(0.7, 1.5)
        .color(FgBoilHot, 2.1, 0.94)
        .fade(0.01, 0.16);
      Lr(n, s, i, 0.38, rad, 0.34, FgBoilHot, 2.0, 0.9);
      n.decals.add(Xt.scorch, s, i, rad * 0.95, 2.8).params(1, 0.3).color(FgPoisonHot, 1.65, 0.85).under(FgPoisonDeep, 0.72);
      n.decals.add(Xt.rings, s, i, rad * 0.9, 0.55).params(3, 0.24).color(FgBoilHot, 1.75);
      n.particles.use(Mt.splash).tint(FgBoilHot, FgPoison).spawn(s, 0.08, i, 0, 0, 0, 0.5, rad * 0.65, rad * 0.92);
      n.particles.use(Mt.ringB).tint(FgBoilHot, FgSlime).spawn(s, 0.7, i, 0, 0, 0, 0.3, 0.68, rad * 0.88);
      n.particles.use(Mt.hitFlash).tint(FgYellowHot, FgBoilHot).spawn(s, 0.85, i, 0, 0, 0, 0.2, 1.1, 2.0);
      const deb = n.particles.use(Mt.droplet).tint(FgBoilHot, FgPoisonDeep);
      for (let k = 0; k < n.n(14); k++) {
        const a = (k / 14) * oe + rnd.signed() * 0.2;
        deb.spawn(s, 0.85, i, Math.cos(a) * rnd.range(2.2, 5.2), rnd.range(1.8, 4.2), Math.sin(a) * rnd.range(2.2, 5.2), 0.45, 0.22, 0.05);
      }
      n.light(s, i, 1.0, FgBoilHot, 5.6, 7.6, 0.3);
      n.shake(0.14, s, i);
    },
    frog_tongue_windup(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      const dx = t.dir?.x ?? 1;
      const dz = t.dir?.y ?? 0;
      const dur = t.dur || 0.28;
      n.glow
        .spawn(qe.hoop, sn.hoop, dur)
        .at(s + dx * 0.55, 0.75, i + dz * 0.55)
        .scale(0.85, 0.22)
        .color(FgTongueMeat, 1.05, 0.78)
        .fade(0.02, 0.1);
      n.ribbons.line(FgTongueCoreStyle, s + dx * 0.55, 0.65, i + dz * 0.55, s + dx * 2.5, 0.65, i + dz * 2.5, FgTongueMeat, 0.72);
      const p = n.particles.use(Mt.mote).tint(FgTongueMeat, FgTongue);
      for (let k = 0; k < n.n(5); k++) {
        p.spawn(s + dx * 0.75, 0.72, i + dz * 0.75, -dx * n.rnd.range(1.2, 2.2) + n.rnd.signed() * 0.7, n.rnd.range(0.3, 1.0), -dz * n.rnd.range(1.2, 2.2) + n.rnd.signed() * 0.7, dur, 0.14, 0.04);
      }
    },
    frog_tongue_shoot(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      const dx = t.dir?.x ?? 1;
      const dz = t.dir?.y ?? 0;
      n.glow.spawn(qe.hoop, sn.hoop, 0.24).at(s + dx * 0.65, 0.78, i + dz * 0.65).scale(0.22, 1.05).color(FgTongueMeat, 1.15, 0.82).fade(0.02, 0.45);
      const p = n.particles.use(Mt.mote).tint(FgTongueMeat, FgTongue);
      for (let k = 0; k < n.n(6); k++) {
        p.spawn(s + dx * 0.55, 0.75, i + dz * 0.55, dx * n.rnd.range(4, 7.5) + n.rnd.signed() * 1.6, n.rnd.range(0.3, 1.4), dz * n.rnd.range(4, 7.5) + n.rnd.signed() * 1.6, 0.26, 0.16, 0.04);
      }
    },
    frog_tongue_hit(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      Lr(n, s, i, 0.3, 1.75, 0.3, FgTongueMeat, 1.2, 0.85);
      n.particles.use(Mt.hitFlash).tint(FgTongueHot, FgTongue).spawn(s, 0.9, i, 0, 0, 0, 0.2, 1.0, 1.6);
      const sp = n.particles.use(Mt.mote).tint(FgTongueMeat, FgTongueDeep);
      for (let k = 0; k < n.n(10); k++) {
        const a = (k / 10) * oe;
        sp.spawn(s, 0.85, i, Math.cos(a) * 3.4, n.rnd.range(1.1, 2.8), Math.sin(a) * 3.4, 0.32, 0.17, 0.05);
      }
      n.light(s, i, 1.0, FgTongue, 4.2, 5.8, 0.24);
    },
    frog_tongue_wall(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      Lr(n, s, i, 0.28, 1.45, 0.28, FgTongueMeat, 1.15, 0.82);
      n.particles.use(Mt.hitFlash).tint(FgTongueMeat, FgTongue).spawn(s, 0.95, i, 0, 0, 0, 0.18, 0.85, 1.45);
      const deb = n.particles.use(Mt.debris).tint(FgTongueMeat, FgMud);
      for (let k = 0; k < n.n(10); k++) {
        const a = n.rnd.next() * oe;
        deb.spawn(s, 0.9, i, Math.cos(a) * 2.8, n.rnd.range(1.2, 3.6), Math.sin(a) * 2.8, 0.32, 0.16, 0.04);
      }
    },
    frog_tongue_graze(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      n.particles.use(Mt.mote).tint(FgTongueMeat, FgTongue).spawn(s, 0.75, i, n.rnd.signed() * 2.2, 1.4, n.rnd.signed() * 2.2, 0.22, 0.14, 0.04);
    },
    frog_tongue_pull(n, t) {
      const s = t.pos.x;
      const i = t.pos.y;
      n.glow.spawn(qe.hoop, sn.hoop, 0.26).at(s, 0.65, i).scale(0.4, 1.65).color(FgTongueMeat, 1.15, 0.82).fade(0.03, 0.45);
      n.particles.use(Mt.streak).tint(FgTongueMeat, FgTongueHot).spawn(s, 0.8, i, n.rnd.signed() * 1.4, 1.4, n.rnd.signed() * 1.4, 0.26, 0.16, 0.05);
    },
  },

  buffs: {
    frog_passive: {
      name: '憋劲范围',
      kind: 'buff',
      icon: 'passive',
      tip: (b) => {
        const r = Math.round((b._hopRange || 6.6) * 10) / 10;
        return `站在原地越久下一跳越远，眼前能跳出 ${r} 米`;
      },
    },
    frog_s1_recast: {
      name: '舌头黏住',
      kind: 'buff',
      icon: 's1_recast',
      tip: (b) => (b._kind === 'wall' ? '舌头黏到墙上了，再按一下滑过去还退七成半冷却。' : '舌头勾住对面英雄了，再按一下直接顺着舌头滑过去贴脸。'),
    },
    frog_s1_windup: {
      name: '仰头憋舌',
      kind: 'buff',
      icon: 's1',
      tip: () => '正在仰头憋大长舌头，马上就要甩出去了。',
    },
    frog_tongue_vfx: {
      name: '伸长舌头',
      kind: 'buff',
      icon: 's1',
      tip: () => '大长舌头正往外伸出去连着目标。',
    },
    frog_hooked: {
      name: '被舌头拽着',
      kind: 'debuff',
      icon: 's1',
      tip: () => '被丑黄蛤蟆粘舌头死死勾住，动不了还一直往那边拖。',
    },
    frog_run: {
      name: '撒腿狂跑',
      kind: 'buff',
      icon: 's2',
      tip: () => '站起来爆发加速往前窜，暂不憋跳而且跑得更快。',
      stat(d, pe) {
        pe.movePct += (d.value || 0.32) + (d._burstBonus || 0);
      },
    },
    frog_s2_boil: {
      name: '背上脓包',
      kind: 'buff',
      icon: 's2',
      tip: () => '背上长着鼓胀大脓包：碰到队友给俩人一起套盾，碰到敌人直接炸伤带毒。',
    },
    frog_ult_boil: {
      name: '浑身大毒包',
      kind: 'buff',
      icon: 'ult',
      tip: () => '开大期间移速多加四成，背上毒包一直挂着，撞着哪个敌人就毒哪个，每次跳跃还会震飞留毒潭。',
      stat(d, pe) {
        pe.movePct += d.value ?? 0.4;
      },
    },
    frog_poison: {
      name: '浑身臭毒',
      kind: 'debuff',
      icon: 'ult',
      tip: () => '沾了蛤蟆毒包的脓水，每半秒都要掉一口血。',
    },
  },

  buffVfx: {
    frog_passive: {
      create(n, t) {
        const s = Ks(n, t, Xt.zone, 0.25);
        n.decals.at(s).y(0.05).params(16, 0).color(FgYellow, 0.95, 0.16);
      },
      update(n, t, e, bf) {
        const slot = t.slots[0];
        if (!slot) return;
        const r = Math.max(1.8, (bf?._hopRange || 6.6) * 0.72);
        const ch = Math.max(0, Math.min(1, bf?._charge || 0));
        const off = !!bf?._disabled;
        const col = ch > 0.15 ? FgBoilHot : FgYellow;
        n.decals
          .at(slot)
          .at(e.x, e.z)
          .radius(r)
          .color(col, 0.9 + ch * 0.55, off ? 0 : 0.13 + ch * 0.17);
      },
    },
    frog_ult_boil: {
      create(n, t) {
        for (let k = 0; k < FgBackBoilSpots.length; k++) {
          const g = n.glow.hold(qe.glob, sn.slime);
          g.color(FgBoilHot, 2.0, 0.92);
          t.meshes.push(g);
        }
      },
      update(n, t, e, bf, dt) {
        const age = (bf.duration || 7) - (bf.timeLeft || 0);
        const fresh = age <= 3.0;
        const running = !!e.unit?.buffs?.some((b) => b.id === 'frog_run');
        const stand = e.unit?.h?._fgStand ?? (running ? 1 : 0);
        const mv = e.unit?.h?._fgRunMove ?? (running ? 1 : 0);
        const ch = e.unit?.h?._frogCharge || 0;
        const sc = fresh ? 1.22 : 0.98;
        const speed = fresh ? 16 : 8;
        fgUpdateBackBoils(n, t, e, sc, speed, 1.15, stand, ch, mv, fresh ? FgBoilHot : FgBoil, fresh ? 2.2 : 1.55, 0.94);
        const bc = fgResolveBackBoilCenter(n, e, stand, mv, _fgBoilVec);
        const bx = bc.x;
        const by = bc.y;
        const bz = bc.z;
        for (let c = oi(n, t, dt, fresh ? 12 : 6); c > 0; c--) {
          n.particles
            .use(Mt.droplet)
            .tint(fresh ? FgBoilHot : FgPoisonHot, FgPoison)
            .spawn(
              bx + n.rnd.signed() * 0.4,
              by,
              bz + n.rnd.signed() * 0.4,
              n.rnd.signed() * 0.6,
              n.rnd.range(0.5, 1.5),
              n.rnd.signed() * 0.6,
              0.38,
              0.13,
              0.04,
            );
        }
      },
    },
    frog_s2_boil: {
      create(n, t) {
        for (let k = 0; k < FgBackBoilSpots.length; k++) {
          const g = n.glow.hold(qe.glob, sn.slime);
          g.color(FgBoilHot, 2.0, 0.94);
          t.meshes.push(g);
        }
      },
      update(n, t, e, bf, dt) {
        const dur = bf.duration || 4.0;
        const prog = Math.max(0, Math.min(1, (dur - (bf.timeLeft || 0)) / Math.max(0.1, dur)));
        const running = !!e.unit?.buffs?.some((b) => b.id === 'frog_run');
        const stand = e.unit?.h?._fgStand ?? (running ? 1 : 0);
        const mv = e.unit?.h?._fgRunMove ?? (running ? 1 : 0);
        const ch = e.unit?.h?._frogCharge || 0;
        const sc = 0.82 + 0.32 * Math.sin(t.age * 7) * 0.5 + prog * 0.35;
        const speed = 10 + prog * 8;
        fgUpdateBackBoils(
          n,
          t,
          e,
          sc,
          speed,
          1.3,
          stand,
          ch,
          mv,
          FgBoilHot,
          (k) => 1.8 + Math.sin(t.age * 9 + k) * 0.25,
          0.95,
        );
        const bc = fgResolveBackBoilCenter(n, e, stand, mv, _fgBoilVec);
        const bx = bc.x;
        const by = bc.y;
        const bz = bc.z;
        for (let c = oi(n, t, dt, 6 + prog * 6); c > 0; c--) {
          n.particles
            .use(Mt.mote)
            .tint(FgBoilHot, FgSlimeHot)
            .spawn(
              bx + n.rnd.signed() * 0.38,
              by,
              bz + n.rnd.signed() * 0.38,
              n.rnd.signed() * 0.85,
              n.rnd.range(0.6, 1.8),
              n.rnd.signed() * 0.85,
              0.34,
              0.15,
              0.04,
            );
        }
      },
    },
    frog_poison: {
      create(n, t) {
        const d = Ks(n, t, Xt.swirl, 0.2);
        n.decals.at(d).y(0.055).params(3, 1.3).color(FgPoisonHot, 1.7, 0.72).under(FgPoisonDeep, 0.55);
        for (let k = 0; k < 3; k++) {
          const g = n.glow.hold(qe.glob, sn.slime);
          g.color(FgPoisonHot, 1.8, 0.9);
          t.meshes.push(g);
        }
      },
      update(n, t, e, bf, dt) {
        const fresh = !!bf?._fresh;
        const cHot = fresh ? FgBoilHot : FgSlimeHot;
        const dSlot = t.slots[0];
        if (dSlot) {
          n.decals
            .at(dSlot)
            .at(e.x, e.z)
            .radius(Math.max(1.1, e.radius * 1.55))
            .rot(t.age * 2.2, 1)
            .color(cHot, fresh ? 2.0 : 1.55, 0.74);
        }
        const visH = Math.min(1.6, Math.max(0.75, e.height * 0.42));
        for (let k = 0; k < 3; k++) {
          const m = t.meshes[k];
          if (!m) continue;
          const a = t.age * 2.4 + k * (oe / 3);
          const rr = Math.min(0.65, e.radius * 0.58);
          const py = e.y + visH * (0.38 + 0.25 * k) + 0.08 * Math.sin(t.age * 8 + k);
          m.at(e.x + Math.cos(a) * rr, py, e.z + Math.sin(a) * rr)
            .scale(0.14 + 0.04 * Math.sin(t.age * 10 + k))
            .color(cHot, fresh ? 2.1 : 1.65, 0.92);
        }
        for (let c = oi(n, t, dt, fresh ? 16 : 11); c > 0; c--) {
          n.particles
            .use(Mt.droplet)
            .tint(cHot, FgPoisonDeep)
            .spawn(
              e.x + n.rnd.signed() * (e.radius * 0.72),
              e.y + n.rnd.range(0.35, visH),
              e.z + n.rnd.signed() * (e.radius * 0.72),
              n.rnd.signed() * 0.5,
              n.rnd.range(0.3, 1.1),
              n.rnd.signed() * 0.5,
              0.42,
              0.15,
              0.04,
            );
        }
        for (let c = oi(n, t, dt, fresh ? 9 : 5); c > 0; c--) {
          n.particles
            .use(Mt.puff)
            .tint(cHot, FgPoisonDeep)
            .spawn(
              e.x + n.rnd.signed() * (e.radius * 0.55),
              e.y + n.rnd.range(0.25, visH * 0.85),
              e.z + n.rnd.signed() * (e.radius * 0.55),
              n.rnd.signed() * 0.45,
              n.rnd.range(0.8, 1.7),
              n.rnd.signed() * 0.45,
              0.45,
              0.24,
              0.45,
            );
        }
      },
    },
    frog_hooked: {
      create(n, t) {
        const r = Ks(n, t, Xt.lock, 0.2);
        n.decals.at(r).y(0.07).params(1, 0).color(FgTongueMeat, 1.1, 0.7).under(FgTongueDeep, 0.45);
        const pad = n.glow.hold(qe.glob, sn.slime);
        pad.color(FgTongueMeat, 1.0, 0.92);
        t.meshes.push(pad);
      },
      update(n, t, e, bf, dt) {
        const slot = t.slots[0];
        if (slot) {
          n.decals.at(slot).at(e.x, e.z).radius(Math.max(1.05, e.radius * 1.45)).rot(t.age * 3.0, 1);
        }
        const pad = t.meshes[0];
        if (pad) {
          const visH = Math.min(1.25, Math.max(0.55, e.height * 0.36));
          pad.at(e.x, e.y + visH, e.z).scale(0.28 + 0.05 * Math.sin(t.age * 16)).color(FgTongueMeat, 1.0, 0.92);
        }
        for (let c = oi(n, t, dt, 7); c > 0; c--) {
          n.particles
            .use(Mt.droplet)
            .tint(FgTongueMeat, FgTongueDeep)
            .spawn(
              e.x + n.rnd.signed() * 0.4,
              e.y + 0.8,
              e.z + n.rnd.signed() * 0.4,
              n.rnd.signed() * 0.7,
              n.rnd.range(0.4, 1.1),
              n.rnd.signed() * 0.7,
              0.32,
              0.14,
              0.04,
            );
        }
      },
    },
    frog_tongue_vfx: {
      create(n, t) {
        const tip = n.glow.hold(qe.glob, sn.slime);
        tip.color(FgTongueMeat, 0.96, 0.94);
        const root = n.glow.hold(qe.sphere, sn.slime);
        root.color(FgTongue, 0.88, 0.92);
        t.meshes.push(tip, root);
        t._anc = { x: 0, y: 0, z: 0, height: 1.4 };
      },
      update(n, t, e, bf, dt) {
        const face = e.facing ?? 0;
        const fx = Math.cos(face);
        const fz = Math.sin(face);
        const running = !!e.unit?.buffs?.some((b) => b.id === 'frog_run');
        const stand = e.unit?.h?._fgStand ?? (running ? 1 : 0);
        const fwdOff = 0.68 - stand * 0.54;
        const sx = e.x + fx * fwdOff;
        const sz = e.z + fz * fwdOff;
        const my = e.y + 0.46 + stand * 1.98;

        let tx = bf?._tx ?? sx;
        let tz = bf?._ty ?? sz;
        let ty = 0.78;
        const anc = t._anc || (t._anc = { x: 0, y: 0, z: 0, height: 1.4 });
        if (bf?._mode === 'hero' && bf?._targetId >= 0 && n.anchors.get(bf._targetId, anc)) {
          tx = anc.x;
          tz = anc.z;
          ty = anc.y + Math.min(1.25, Math.max(0.55, (anc.height || 2.0) * 0.35));
        }

        const dx = tx - sx;
        const dz = tz - sz;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.12) {
          const px = -dz / dist;
          const pz = dx / dist;
          const wob = Math.sin(t.age * 14) * Math.min(0.16, dist * 0.025);
          n.ribbons.line(FgTongueRimStyle, sx, my, sz, tx, ty, tz, FgTongue, 0.96);
          n.ribbons.curve(FgTongueCoreStyle, sx, my, sz, tx, ty, tz, px * wob, 0.09, pz * wob, FgTongueMeat, FgTongue, 0.9);
          for (let c = oi(n, t, dt, 6); c > 0; c--) {
            const u = n.rnd.next();
            n.particles
              .use(Mt.droplet)
              .tint(FgTongueMeat, FgTongueDeep)
              .spawn(sx + dx * u, my + (ty - my) * u, sz + dz * u, n.rnd.signed() * 0.35, 0.35, n.rnd.signed() * 0.35, 0.25, 0.13, 0.04);
          }
        }

        const tip = t.meshes[0];
        if (tip) {
          tip.at(tx, ty, tz).scale(0.36 + 0.06 * Math.sin(t.age * 16)).color(FgTongueMeat, 0.96, 0.94);
        }
        const root = t.meshes[1];
        if (root) {
          root.at(sx, my, sz).scale(0.22).color(FgTongue, 0.88, 0.92);
        }
      },
    },
  },

  icons: {
    passive: () =>
      dn(
        Rs('frog'),
        je('g', '#ffe866', 0.9),
        We('g', 32, 32, 24) +
          `<circle cx="32" cy="36" r="18" fill="none" stroke="#ffe866" stroke-width="2.2" stroke-dasharray="4 3"/>` +
          `<path d="M16 38Q32 10 48 38" fill="none" stroke="#c8f542" stroke-width="4" stroke-linecap="round"/>` +
          `<ellipse cx="32" cy="24" rx="8" ry="6" fill="#e8c84a" stroke="${xe}" stroke-width="2"/>`,
      ),
    s1: () =>
      dn(
        Rs('frog'),
        je('g', '#ff8fa3', 0.95),
        We('g', 32, 32, 25) +
          `<path d="M14 48C22 36 30 28 46 16" fill="none" stroke="#e8486e" stroke-width="6.5" stroke-linecap="round"/>` +
          `<circle cx="46" cy="16" r="6.5" fill="#ff8fa3" stroke="${xe}" stroke-width="2"/>` +
          `<circle cx="14" cy="48" r="5" fill="#e8c84a" stroke="${xe}" stroke-width="2"/>`,
      ),
    s1_recast: () =>
      dn(
        Rs('frog'),
        je('g', '#ff8fa3', 1.0),
        We('g', 32, 32, 26) +
          `<path d="M12 46L44 18" stroke="#ff8fa3" stroke-width="5" stroke-linecap="round"/>` +
          `<polygon points="50,12 34,15 47,28" fill="#ffe866" stroke="${xe}" stroke-width="2" stroke-linejoin="round"/>`,
      ),
    s2: () =>
      dn(
        Rs('frog'),
        je('g', '#ffd23f', 0.9),
        We('g', 32, 32, 24) +
          `<ellipse cx="32" cy="24" rx="11" ry="9" fill="#e8c84a" stroke="${xe}" stroke-width="2"/>` +
          `<path d="M24 31L20 52M40 31L44 52" stroke="#d4b62a" stroke-width="5.5" stroke-linecap="round"/>` +
          `<path d="M24 31L20 52M40 31L44 52" stroke="${xe}" stroke-width="1.5" stroke-linecap="round"/>` +
          `<circle cx="32" cy="22" r="5" fill="#ffd23f" stroke="${xe}" stroke-width="1.5"/>`,
      ),
    ult: () =>
      dn(
        Rs('frog', true),
        je('g', '#c8f542', 0.95),
        We('g', 32, 32, 24) +
          `<path d="M15 39C15 24 23 16 32 16C41 16 49 24 49 39C49 47 41 51 32 51C23 51 15 47 15 39Z" fill="#a8c928" stroke="${xe}" stroke-width="2"/>` +
          `<circle cx="32" cy="29" r="9" fill="#ffd23f" stroke="${xe}" stroke-width="2"/>` +
          `<circle cx="24" cy="40" r="4.5" fill="#d8ff5e" stroke="${xe}" stroke-width="1.6"/>` +
          `<circle cx="40" cy="40" r="4" fill="#d8ff5e" stroke="${xe}" stroke-width="1.6"/>` +
          `<ellipse cx="32" cy="52" rx="16" ry="4" fill="#7ca81c" stroke="${xe}" stroke-width="1.6"/>`,
      ),
  },

  hud: {
    skillButton(unit, slot) {
      if (slot === 's1') {
        const rb = unit.buffs.find((b) => b.id === 'frog_s1_recast');
        if (rb) {
          return { iconKey: 's1_recast', tag: rb._kind === 'wall' ? '拉上墙' : '滑过去' };
        }
        return { iconKey: 's1', tag: '甩舌' };
      }
      if (slot === 's2') {
        if (unit.buffs.some((b) => b.id === 'frog_run')) {
          return { iconKey: 's2', tag: '在跑' };
        }
        return { iconKey: 's2', tag: '开溜' };
      }
      if (slot === 'ult') {
        if (unit.buffs.some((b) => b.id === 'frog_ult_boil')) {
          return { iconKey: 'ult', tag: '毒潭中' };
        }
        return { iconKey: 'ult', tag: '爆毒包' };
      }
      return null;
    },
  },

  skillSpecs: () => ({
    s1: bi('frog', 's1', {
      roles: ['hook', 'stun', 'dash'],
      damage: Gi('magic', { base: 'damage', ap: 'apRatio' }),
      dodgeable: true,
    }),
    s2: bi('frog', 's2', {
      roles: ['escape', 'haste', 'shield', 'dot'],
      duration: ze('frog', 's2', 'runDur'),
      selfBuffs: ['frog_run', 'frog_s2_boil'],
      damage: Gi('magic', { base: 'damage', ap: 'apRatio' }),
      aoeRadius: 2.2,
    }),
    ult: bi('frog', 'ult', {
      roles: ['poke', 'burst', 'cc'],
      duration: ze('frog', 'ult', 'duration'),
      selfBuffs: ['frog_ult_boil'],
      damage: Gi('magic', { base: 'damage', ap: 'apRatio' }),
      aoeRadius: 2.5,
    }),
  }),
  levelOrder: ['ult', 's1', 's2'],

  hooks: {
    onSpawn(sim, unit) {
      const m = fgComputeHopMetrics(unit, 0);
      unit.h._frogHopCd = 0;
      unit.h._frogStandTime = 0;
      unit.h._frogHopRange = m.baseHopDist;
      unit.h._frogCharge = 0;
      unit.h._frogHopActive = false;
      unit.h._frogHopSeq = 0;
      unit.h._frogUltBoil = null;
      unit.h._frogPuddles = [];
      unit.h._frogS2 = null;
      unit.h._frogS1Pull = null;
      unit.h._frogS1Windup = null;
      fgClearHookState(sim, unit);
    },
    onDeath(sim, unit) {
      unit.h._frogUltBoil = null;
      unit.h._frogPuddles = [];
      unit.h._frogS2 = null;
      unit.h._frogS1Pull = null;
      unit.h._frogS1Windup = null;
      unit.h._frogHopActive = false;
      unit.h._frogStandTime = 0;
      unit.h._frogCharge = 0;
      unit.chargeBar = null;
      fgClearHookState(sim, unit);
      if (Ba(unit, 'frog_s1_windup')) Va(sim, unit, 'frog_s1_windup');
      if (Ba(unit, 'frog_tongue_vfx')) Va(sim, unit, 'frog_tongue_vfx');
    },
    onTick(sim, unit, dt) {
      if (!unit.alive) {
        unit.chargeBar = null;
        return;
      }

      const rt = unit.rt;
      const now = sim.state.time;
      const running = Ba(unit, 'frog_run');

      // 1. 维护被动脚下跳跃圈提示状态
      let passBf = Dh(unit, 'frog_passive');
      if (!passBf) {
        Wn(sim, unit, 'frog_passive', {
          duration: 1 / 0,
          sourceId: unit.id,
          key: 'frog_passive',
          merge: 'replace',
        });
        passBf = Dh(unit, 'frog_passive');
      }

      const pv = Se.frog.passive.values;
      const intent = fgUpdateHopIntent(sim, unit);
      const canAction =
        !rt.stunned &&
        !rt.rooted &&
        !rt.airborne &&
        now >= rt.lockUntil &&
        rt.dash === null &&
        rt.windupLeft <= 0 &&
        !Ba(unit, 'recall') &&
        !Ba(unit, 'stasis');

      if (!running) {
        unit.h._frogHopCd = Math.max(0, (unit.h._frogHopCd || 0) - dt);
        if (intent.wants && rt.dash === null) {
          unit.facing = Math.atan2(intent.dy, intent.dx);
        }

        // 站在原地不动时持续憋劲；原地放技能/普攻抬手或定身时不重置已有蓄力，只有真正起跳/位移才清零
        const stationary = !intent.wants && rt.dash === null && !unit.h._frogHopActive;
        if (stationary && canAction) {
          unit.h._frogStandTime = (unit.h._frogStandTime || 0) + dt;
          const chargeStart = pv.chargeDelay ?? 0.25;
          const chargeSpan = pv.chargeFullSec ?? 2.0;
          unit.h._frogCharge = Math.max(0, Math.min(1, (unit.h._frogStandTime - chargeStart) / Math.max(0.1, chargeSpan)));
        } else if (!stationary && !unit.h._frogHopActive) {
          unit.h._frogStandTime = 0;
          unit.h._frogCharge = 0;
        }

        const metrics = fgComputeHopMetrics(unit, unit.h._frogCharge || 0);
        unit.h._frogHopRange = metrics.jumpDist;

        if (intent.wants && canAction && unit.h._frogHopCd <= 0) {
          const hopDist = Math.min(metrics.jumpDist, intent.maxDist);
          const dur = Math.min(0.4, Math.max(0.24, 0.22 + hopDist * 0.016));
          const toX = unit.pos.x + intent.dx * hopDist;
          const toY = unit.pos.y + intent.dy * hopDist;
          const usedInterval = metrics.interval;

          unit.h._frogStandTime = 0;
          unit.h._frogCharge = 0;
          unit.h._frogHopCd = usedInterval;
          unit.h._frogHopActive = true;
          unit.h._frogHopSeq = (unit.h._frogHopSeq || 0) + 1;
          unit.facing = Math.atan2(intent.dy, intent.dx);
          ds(sim, 'frog_hop', Cs(unit.pos), unit.team, { unitId: unit.id });

          fW(sim, unit, toX, toY, dur, () => {
            unit.h._frogHopActive = false;
            if (!unit.alive) return;
            ds(sim, 'frog_land', Cs(unit.pos), unit.team, { unitId: unit.id });
            // 大招期间每次跳跃落地造成短暂击飞并流下毒潭
            if (Ba(unit, 'frog_ult_boil')) {
              fgTriggerUltHopSlam(sim, unit);
              fgTryUltBoilTouch(sim, unit);
            }
            if (unit.rt.moveMode === 2 || unit.rt.moveMode === 'path') {
              const gDist = Math.hypot(unit.rt.goalX - unit.pos.x, unit.rt.goalY - unit.pos.y);
              if (gDist <= 0.95) Hl(unit);
            }
          });
        }
      } else {
        unit.h._frogStandTime = 0;
        unit.h._frogCharge = 0;
        const m = fgComputeHopMetrics(unit, 0);
        unit.h._frogHopRange = m.baseHopDist;
      }

      if (passBf) {
        passBf.timeLeft = 1 / 0;
        passBf._hopRange = unit.h._frogHopRange;
        passBf._charge = unit.h._frogCharge || 0;
        passBf._disabled = running;
      }

      // 1.5. 二技能爆发加速衰减维护（前 1 秒高速爆发，随后平滑回落到狂跑常驻移速）
      const runBf = Dh(unit, 'frog_run', 'frog_run');
      if (runBf && (runBf._burstLeft || 0) > 0) {
        runBf._burstLeft = Math.max(0, runBf._burstLeft - dt);
        const durB = Math.max(0.1, runBf._burstDur || 1.0);
        const ratio = runBf._burstLeft / durB;
        runBf._burstBonus = (runBf._burstPeak || 0) * Math.pow(ratio, 0.85);
        _o(sim, unit);
      } else if (runBf && runBf._burstBonus) {
        runBf._burstBonus = 0;
        _o(sim, unit);
      }

      // 2. 血条下蓄力提示条（原地憋跳远 / 2技能毒包剩余 / 大招剩余时间）
      if (unit.h._frogS2 && Ba(unit, 'frog_s2_boil')) {
        const s2p = Math.max(0, Math.min(1, 1 - (now - unit.h._frogS2.startTime) / Math.max(0.1, unit.h._frogS2.dur)));
        unit.chargeBar = { ratio: s2p, full: s2p >= 0.7 };
      } else if (unit.h._frogUltBoil && Ba(unit, 'frog_ult_boil')) {
        const bfUlt = Dh(unit, 'frog_ult_boil');
        const ratio = bfUlt ? Math.max(0, Math.min(1, bfUlt.timeLeft / Math.max(0.1, bfUlt.duration || 6))) : 0;
        unit.chargeBar = { ratio, full: true };
      } else if (!running && (unit.h._frogCharge || 0) > 0.06) {
        const ch = unit.h._frogCharge;
        unit.chargeBar = { ratio: ch, full: ch >= 0.92 };
      } else {
        unit.chargeBar = null;
      }

      // 3. 大招脓疱状态（持续6/7/8秒）：碰到的每个敌人都会单独爆开感染一次毒液
      if (unit.h._frogUltBoil) {
        if (!Ba(unit, 'frog_ult_boil')) {
          unit.h._frogUltBoil = null;
        } else {
          fgTryUltBoilTouch(sim, unit);
        }
      }

      // 4. 大招跳跃流下的地面毒潭结算（持续咕嘟冒毒泡特效，每 0.5 秒烫伤踩在上面的敌人并续毒）
      const puddles = unit.h._frogPuddles;
      if (puddles && puddles.length > 0) {
        const ultDef = Se.frog.skills.ult;
        for (let pi = puddles.length - 1; pi >= 0; pi--) {
          const pd = puddles[pi];
          pd.timeLeft -= dt;
          if (pd.timeLeft <= 0) {
            puddles.splice(pi, 1);
            continue;
          }
          pd.fxAcc = (pd.fxAcc || 0) + dt;
          if (pd.fxAcc >= 0.35 && pd.timeLeft > 0.15) {
            pd.fxAcc -= 0.35;
            ds(sim, 'frog_ult_puddle_bubble', { x: pd.x, y: pd.y }, unit.team, { radius: pd.r });
          }
          pd.tickAcc += dt;
          if (pd.tickAcc >= 0.5) {
            pd.tickAcc -= 0.5;
            const ap = unit.stats?.ap || 0;
            const lv = Math.max(1, Math.min(3, pd.lv || 1));
            const tickDmg = ((Nh(ultDef, 'puddleDps', lv) || 60) + ap * (Nh(ultDef, 'puddleApRatio', lv) || 0.24)) * 0.5;
            const totalDotDmg = Nh(ultDef, 'damage', lv) + ap * Nh(ultDef, 'apRatio', lv);
            const poisonDur = Nh(ultDef, 'poisonDur', lv) || 4.0;
            const inPool = Pr(sim, pd, pd.r + 0.6, (u) => fgIsValidTouchTarget(unit, u));
            for (let k = 0; k < inPool.length; k++) {
              const foe = inPool[k];
              if (!foe.alive) continue;
              if (Math.hypot(foe.pos.x - pd.x, foe.pos.y - pd.y) <= pd.r + foe.radius * 0.45) {
                zh(sim, unit, foe, tickDmg, 'magic', 'ult');
                if (foe.alive) fgApplyPoisonToUnit(sim, unit, foe, totalDotDmg, poisonDur, false, 'ult');
              }
            }
          }
        }
      }

      // 5. 2技能背上脓包接触：4秒内碰队友双方加护盾、碰敌人炸伤并挂中毒
      if (unit.h._frogS2) {
        if (!Ba(unit, 'frog_s2_boil')) {
          unit.h._frogS2 = null;
        } else {
          fgTryS2BoilContacts(sim, unit);
        }
      }

      // 6. 毒液持续伤害结算（检查全场由自己大招和2技能挂上去的 frog_poison，每 0.5 秒跳一次）
      const ultPoisonKey = `frog_ult_${unit.id}`;
      const s2PoisonKey = `frog_s2_${unit.id}`;
      for (let i = 0; i < sim.units.length; i++) {
        const u = sim.units[i];
        if (!u.alive || u.buffs.length === 0) continue;
        const pUlt = Dh(u, 'frog_poison', ultPoisonKey);
        if (pUlt) {
          pUlt.tickAcc = (pUlt.tickAcc || 0) + dt;
          while (pUlt.tickAcc >= 0.5 && u.alive) {
            pUlt.tickAcc -= 0.5;
            zh(sim, unit, u, pUlt.tickDmg || pUlt.value || 40, 'magic', 'ult');
          }
        }
        const pS2 = u.alive ? Dh(u, 'frog_poison', s2PoisonKey) : null;
        if (pS2) {
          pS2.tickAcc = (pS2.tickAcc || 0) + dt;
          while (pS2.tickAcc >= 0.5 && u.alive) {
            pS2.tickAcc -= 0.5;
            zh(sim, unit, u, pS2.tickDmg || pS2.value || 30, 'magic', 's2');
          }
        }
      }

      // 7. 1技能二段平滑拉过去期间保持舌头贴合直到终点
      const pull = unit.h._frogS1Pull;
      if (pull) {
        if (rt.dash === null || now >= pull.endAt) {
          unit.h._frogS1Pull = null;
          if (!unit.h._frogS1Hook && Ba(unit, 'frog_tongue_vfx')) Va(sim, unit, 'frog_tongue_vfx');
        } else if (pull.mode === 'hero') {
          const tgt = sim.byId.get(pull.targetId);
          if (tgt && tgt.alive) {
            fgSyncTongueVfx(sim, unit, tgt.pos.x, tgt.pos.y, 'hero', tgt.id);
          } else {
            fgSyncTongueVfx(sim, unit, pull.tx, pull.ty, 'wall', -1);
          }
        } else {
          fgSyncTongueVfx(sim, unit, pull.tx, pull.ty, 'wall', -1);
        }
      }

      // 7.5. 1技能出手前抬手憋舌阶段：被控打断则取消，读完抬手才真正把舌头甩出去
      const wu = unit.h._frogS1Windup;
      if (wu) {
        if (rt.stunned || rt.airborne || Ba(unit, 'stasis')) {
          unit.h._frogS1Windup = null;
          if (Ba(unit, 'frog_s1_windup')) Va(sim, unit, 'frog_s1_windup');
        } else {
          wu.timeLeft -= dt;
          unit.facing = Math.atan2(wu.dir.y, wu.dir.x);
          if (wu.timeLeft <= 0) {
            unit.h._frogS1Windup = null;
            if (Ba(unit, 'frog_s1_windup')) Va(sim, unit, 'frog_s1_windup');
            unit.h._frogS1Pull = null;
            unit.h._frogS1Hook = {
              phase: 'fly',
              lv: wu.lv,
              x: unit.pos.x + wu.dir.x * 0.55,
              y: unit.pos.y + wu.dir.y * 0.55,
              dx: wu.dir.x,
              dy: wu.dir.y,
              traveled: 0.55,
              maxRange: wu.range,
              speed: wu.speed,
              width: wu.width,
              elapsed: 0,
              targetId: -1,
              latchX: 0,
              latchY: 0,
              hitNonHeroIds: new Set(),
            };
            fgSyncTongueVfx(sim, unit, unit.h._frogS1Hook.x, unit.h._frogS1Hook.y, 'fly');
            ds(sim, 'frog_tongue_shoot', Cs(unit.pos), unit.team, { unitId: unit.id, dir: { x: wu.dir.x, y: wu.dir.y } });
          }
        }
      }

      // 8. 1技能舌头飞行 / 英雄控拖拽 / 墙体黏住维护
      const hst = unit.h._frogS1Hook;
      if (hst) {
        hst.elapsed = (hst.elapsed || 0) + dt;
        const hookDef = Se.frog.skills.s1;
        if (hst.phase === 'fly') {
          const stepTotal = hst.speed * dt;
          const steps = Math.max(1, Math.ceil(stepTotal / 0.25));
          const stepLen = stepTotal / steps;
          let ended = false;

          for (let sIdx = 0; sIdx < steps && !ended; sIdx++) {
            hst.x += hst.dx * stepLen;
            hst.y += hst.dy * stepLen;
            hst.traveled += stepLen;

            // 先检查是否勾中敌方英雄（穿过小兵和野怪）
            const near = Pr(sim, { x: hst.x, y: hst.y }, hst.width + 1.1, (u) => u.alive && u.team !== unit.team);
            for (let k = 0; k < near.length; k++) {
              const u = near[k];
              if (!u.alive || u.invulnerable || u.rt?.untargetable || Ba(u, 'stasis')) continue;
              if (u.kind === 'tower' || u.kind === 'core') continue;
              const dist = Math.hypot(u.pos.x - hst.x, u.pos.y - hst.y);
              if (dist > hst.width + u.radius) continue;

              if (fgIsHeroUnit(u)) {
                const lv = Math.max(1, Math.min(hookDef.maxLevel || 6, hst.lv || 1));
                const ccDur = Nh(hookDef, 'ccDur', lv);
                const recastGrace = Math.max(0, Nh(hookDef, 'recastGrace', lv) ?? 0.3);
                const maxDrags = Math.max(0, Nh(hookDef, 'maxPassiveDrags', lv) ?? 2);
                const latchDur = ccDur + recastGrace;
                const dmg = Nh(hookDef, 'damage', lv) + (unit.stats?.ap || 0) * Nh(hookDef, 'apRatio', lv);

                hst.phase = 'hero';
                hst.targetId = u.id;
                hst.ccLeft = ccDur;
                hst.timeLeft = latchDur;
                hst.x = u.pos.x;
                hst.y = u.pos.y;
                hst.prevFrogX = unit.pos.x;
                hst.prevFrogY = unit.pos.y;
                hst.maxTether = Math.max(unit.radius + u.radius + 0.25, Math.hypot(unit.pos.x - u.pos.x, unit.pos.y - u.pos.y));
                hst.dragCount = 0;
                hst.maxDrags = maxDrags;
                hst.activeDragHopSeq = -1;
                hst.freeDragDist = 0;
                hst.freeDragActive = false;

                zh(sim, unit, u, dmg, 'magic', 's1');
                if (u.alive && !u.rt?.unstoppable) {
                  iu(sim, u, 'interrupted');
                  Wn(sim, u, 'stun', { duration: ccDur, sourceId: unit.id, key: `frog_s1_stun_${unit.id}`, merge: 'replace' });
                  Wn(sim, u, 'frog_hooked', { duration: ccDur, sourceId: unit.id, key: `frog_hooked_${unit.id}`, merge: 'replace' });
                }
                Wn(sim, unit, 'frog_s1_recast', {
                  duration: latchDur,
                  sourceId: unit.id,
                  key: 'frog_s1_recast',
                  merge: 'replace',
                  onExpire(sm, ca) {
                    if (ca.h._frogS1Hook && ca.h._frogS1Hook.phase === 'hero') ca.h._frogS1Hook = null;
                    if (!ca.h._frogS1Pull && Ba(ca, 'frog_tongue_vfx')) Va(sm, ca, 'frog_tongue_vfx');
                  },
                });
                const rb = Dh(unit, 'frog_s1_recast');
                if (rb) rb._kind = 'hero';
                ds(sim, 'frog_tongue_hit', Cs(u.pos), unit.team, { unitId: unit.id, targetId: u.id });
                ended = true;
                break;
              } else if (!hst.hitNonHeroIds.has(u.id)) {
                hst.hitNonHeroIds.add(u.id);
                ds(sim, 'frog_tongue_graze', Cs(u.pos), unit.team, { unitId: unit.id, targetId: u.id });
              }
            }

            if (ended) break;

            // 再检查是否黏到墙体/障碍物（避开刚出手 0.55 米贴身位置）
            if (hst.traveled >= 0.55 && sim.nav.sample(sim.nav.base, hst.x, hst.y) < 0.28) {
              const wallDur = Nh(hookDef, 'wallLatchDur', hst.lv) || 1.8;
              hst.phase = 'wall';
              hst.latchX = hst.x;
              hst.latchY = hst.y;
              hst.timeLeft = wallDur;

              Wn(sim, unit, 'frog_s1_recast', {
                duration: wallDur,
                sourceId: unit.id,
                key: 'frog_s1_recast',
                merge: 'replace',
                onExpire(sm, ca) {
                  if (ca.h._frogS1Hook && ca.h._frogS1Hook.phase === 'wall') ca.h._frogS1Hook = null;
                  if (!ca.h._frogS1Pull && Ba(ca, 'frog_tongue_vfx')) Va(sm, ca, 'frog_tongue_vfx');
                },
              });
              const rb = Dh(unit, 'frog_s1_recast');
              if (rb) rb._kind = 'wall';
              ds(sim, 'frog_tongue_wall', { x: hst.latchX, y: hst.latchY }, unit.team, { unitId: unit.id });
              ended = true;
              break;
            }

            if (hst.traveled >= hst.maxRange) {
              fgClearHookState(sim, unit);
              ended = true;
              break;
            }
          }

          if (unit.h._frogS1Hook && unit.h._frogS1Hook.phase === 'fly') {
            fgSyncTongueVfx(sim, unit, hst.x, hst.y, 'fly', -1);
          } else if (unit.h._frogS1Hook) {
            const cur = unit.h._frogS1Hook;
            fgSyncTongueVfx(sim, unit, cur.phase === 'wall' ? cur.latchX : cur.x, cur.phase === 'wall' ? cur.latchY : cur.y, cur.phase, cur.targetId ?? -1);
          }
        } else if (hst.phase === 'hero') {
          const target = sim.byId.get(hst.targetId);
          hst.timeLeft -= dt;
          hst.ccLeft = Math.max(0, (hst.ccLeft ?? 0) - dt);
          if (!target || !target.alive || !Ba(unit, 'frog_s1_recast') || hst.timeLeft <= 0) {
            fgClearHookState(sim, unit);
          } else {
            const stopGap = unit.radius + target.radius + 0.25;
            const prevFx = hst.prevFrogX ?? unit.pos.x;
            const prevFy = hst.prevFrogY ?? unit.pos.y;
            const fx = unit.pos.x - prevFx;
            const fy = unit.pos.y - prevFy;
            hst.prevFrogX = unit.pos.x;
            hst.prevFrogY = unit.pos.y;

            const ccActive = hst.ccLeft > 0;
            if (ccActive && !target.rt?.unstoppable) {
              // 控制期间若蛤蟆往远离敌人的方向跳跃或跑开，最多配合被动带动敌人拖拽两次，避免开大后连拖多次超模
              const moveLen = Math.hypot(fx, fy);
              const movedAway = moveLen > 0.0005 && fx * (prevFx - target.pos.x) + fy * (prevFy - target.pos.y) > 0;
              let awayDragAllowed = false;
              let awayStep = moveLen;
              const maxDrags = hst.maxDrags ?? 2;
              if (movedAway) {
                if (unit.h._frogHopActive) {
                  const hopSeq = unit.h._frogHopSeq || 0;
                  if (hst.activeDragHopSeq === hopSeq) {
                    awayDragAllowed = true;
                  } else if ((hst.dragCount || 0) < maxDrags) {
                    hst.dragCount = (hst.dragCount || 0) + 1;
                    hst.activeDragHopSeq = hopSeq;
                    hst.freeDragActive = false;
                    awayDragAllowed = true;
                  }
                } else {
                  const hopUnitDist = fgComputeHopMetrics(unit, 0).baseHopDist;
                  if (!hst.freeDragActive || (hst.freeDragDist || 0) >= hopUnitDist) {
                    if ((hst.dragCount || 0) < maxDrags) {
                      hst.dragCount = (hst.dragCount || 0) + 1;
                      hst.freeDragActive = true;
                      hst.freeDragDist = 0;
                    } else {
                      hst.freeDragActive = false;
                    }
                  }
                  if (hst.freeDragActive) {
                    const rem = Math.max(0, hopUnitDist - (hst.freeDragDist || 0));
                    awayStep = Math.min(moveLen, rem);
                    hst.freeDragDist = (hst.freeDragDist || 0) + awayStep;
                    if (awayStep > 0.0005) awayDragAllowed = true;
                    if (hst.freeDragDist >= hopUnitDist) hst.freeDragActive = false;
                  }
                }
              }

              if (awayDragAllowed) {
                fgPullUnitAlong(sim, target, fx, fy, awayStep);
              }

              const dx = unit.pos.x - target.pos.x;
              const dy = unit.pos.y - target.pos.y;
              const d = Math.hypot(dx, dy);
              const dragSpd = Nh(hookDef, 'dragSpeed', hst.lv) || 4.3;
              let tetherCap = hst.maxTether || d;
              if (movedAway && !awayDragAllowed) {
                tetherCap = Math.max(tetherCap, d);
              }
              const stretchPull = d > tetherCap ? d - tetherCap : 0;
              const normalPull = d > stopGap ? Math.min(d - stopGap, dragSpd * dt) : 0;
              const totalStep = Math.max(stretchPull, normalPull);
              if (totalStep > 0.0005 && d > stopGap) {
                fgPullUnitAlong(sim, target, dx, dy, Math.min(d - stopGap, totalStep));
              }
              const afterDist = Math.hypot(unit.pos.x - target.pos.x, unit.pos.y - target.pos.y);
              hst.maxTether = Math.max(stopGap, Math.min(tetherCap, afterDist));
            } else {
              // 控制时间结束后多留 0.3 秒仅保持舌头连着，敌人恢复自由移动、不再被强制拖拽
              hst.maxTether = Math.max(stopGap, Math.hypot(unit.pos.x - target.pos.x, unit.pos.y - target.pos.y));
            }

            fgSyncTongueVfx(sim, unit, target.pos.x, target.pos.y, 'hero', target.id);
          }
        } else if (hst.phase === 'wall') {
          hst.timeLeft -= dt;
          if (!Ba(unit, 'frog_s1_recast') || hst.timeLeft <= 0) {
            fgClearHookState(sim, unit);
          } else {
            fgSyncTongueVfx(sim, unit, hst.latchX, hst.latchY, 'wall', -1);
          }
        }
      }
    },
  },

  skills: () => ({
    s1: {
      aimSpeed: 24,
      canCast(sim, caster) {
        if (Ba(caster, 'frog_s1_recast') && caster.rt.rooted) return 'disabled';
        if (caster.h._frogS1Windup) return 'disabled';
        return null;
      },
      cast(ctx) {
        const { sim, caster, isRecast } = ctx;
        if (isRecast || Ba(caster, 'frog_s1_recast')) {
          if (caster.rt.lockUntil > sim.state.time) caster.rt.lockUntil = sim.state.time;
          if (caster.rt.act === 'cast_s1') caster.rt.act = null;
          const st = caster.h._frogS1Hook;
          caster.h._frogS1Hook = null;
          if (Ba(caster, 'frog_s1_recast')) Va(sim, caster, 'frog_s1_recast');
          if (!st) {
            if (Ba(caster, 'frog_tongue_vfx')) Va(sim, caster, 'frog_tongue_vfx');
            return;
          }

          if (st.phase === 'wall') {
            const refundPct = ctx.val('wallRefundPct') ?? 0.75;
            caster.skills.s1.cd = caster.skills.s1.cdMax * (1 - refundPct);
            const dest = { x: st.latchX, y: st.latchY };
            sim.nav.nearestFree(st.latchX, st.latchY, caster.rt.navR + 0.08, dest, 6);
            const dx = dest.x - caster.pos.x;
            const dy = dest.y - caster.pos.y;
            const dist = Math.hypot(dx, dy);
            const speed = 32;
            const dur = dist / speed;
            if (dist > 0.05) caster.facing = Math.atan2(dy, dx);
            ds(sim, 'frog_tongue_pull', Cs(caster.pos), caster.team, { unitId: caster.id });
            caster.h._frogS1Pull = { mode: 'wall', tx: st.latchX, ty: st.latchY, targetId: -1, endAt: sim.state.time + dur + 0.06 };
            fgSyncTongueVfx(sim, caster, st.latchX, st.latchY, 'wall', -1);
            // 二段用 Hm 直线顺着舌头平滑拉过去，不起跳腾空；onEnd 只收一个结束原因参数，直接用外层闭包变量
            Hm(sim, caster, {
              dir: { x: dist > 0.001 ? dx / dist : Math.cos(caster.facing), y: dist > 0.001 ? dy / dist : Math.sin(caster.facing) },
              speed,
              distance: dist,
              ignoreWalls: true,
              anim: 'dash',
              onEnd() {
                if (!caster || !caster.h) return;
                caster.h._frogS1Pull = null;
                if (Ba(caster, 'frog_tongue_vfx')) Va(sim, caster, 'frog_tongue_vfx');
                if (caster.alive && Ba(caster, 'frog_ult_boil')) fgTryUltBoilTouch(sim, caster);
              },
            });
            return;
          }

          if (st.phase === 'hero') {
            caster.skills.s1.cd = Math.max(0.2, caster.skills.s1.cdMax - (st.elapsed || 0));
            const target = sim.byId.get(st.targetId);
            if (!target || !target.alive) {
              if (Ba(caster, 'frog_tongue_vfx')) Va(sim, caster, 'frog_tongue_vfx');
              return;
            }
            const dx = target.pos.x - caster.pos.x;
            const dy = target.pos.y - caster.pos.y;
            const dist = Math.hypot(dx, dy);
            const gap = caster.radius + target.radius + 0.15;
            const travel = Math.max(0, dist - gap);
            const speed = 34;
            const dur = travel / speed;
            if (dist > 0.05) caster.facing = Math.atan2(dy, dx);
            ds(sim, 'frog_tongue_pull', Cs(caster.pos), caster.team, { unitId: caster.id });
            caster.h._frogS1Pull = { mode: 'hero', tx: target.pos.x, ty: target.pos.y, targetId: target.id, endAt: sim.state.time + dur + 0.06 };
            fgSyncTongueVfx(sim, caster, target.pos.x, target.pos.y, 'hero', target.id);
            Hm(sim, caster, {
              dir: { x: dist > 0.001 ? dx / dist : Math.cos(caster.facing), y: dist > 0.001 ? dy / dist : Math.sin(caster.facing) },
              speed,
              distance: travel,
              ignoreWalls: true,
              anim: 'dash',
              onEnd() {
                if (!caster || !caster.h) return;
                caster.h._frogS1Pull = null;
                if (Ba(caster, 'frog_tongue_vfx')) Va(sim, caster, 'frog_tongue_vfx');
                if (caster.alive && Ba(caster, 'frog_ult_boil')) fgTryUltBoilTouch(sim, caster);
              },
            });
            return;
          }
          if (Ba(caster, 'frog_tongue_vfx')) Va(sim, caster, 'frog_tongue_vfx');
          return;
        }

        // 一段：先仰头鼓腮抬手蓄力，读完前摇再直线发射舌头（穿小兵、勾英雄或勾墙）
        const dir = ctx.dir ? { x: ctx.dir.x, y: ctx.dir.y } : { x: Math.cos(caster.facing), y: Math.sin(caster.facing) };
        const range = ctx.val('hookRange') || 14.5;
        const speed = ctx.val('hookSpeed') || 24;
        const width = ctx.val('hookWidth') || 0.68;
        const windupDur = ctx.val('windup') || 0.28;
        caster.facing = Math.atan2(dir.y, dir.x);
        caster.h._frogS1Pull = null;
        caster.h._frogS1Hook = null;
        caster.h._frogS1Windup = {
          dir: { x: dir.x, y: dir.y },
          lv: ctx.level,
          range,
          speed,
          width,
          timeLeft: windupDur,
          dur: windupDur,
        };
        Wn(sim, caster, 'frog_s1_windup', {
          duration: windupDur,
          sourceId: caster.id,
          key: 'frog_s1_windup',
          merge: 'replace',
        });
        ds(sim, 'frog_tongue_windup', Cs(caster.pos), caster.team, { unitId: caster.id, dir: { x: dir.x, y: dir.y }, dur: windupDur });
      },
    },

    s2: {
      noAnim: true,
      cast(ctx) {
        const { sim, caster } = ctx;
        if (caster.rt.dash && caster.h._frogHopActive) {
          iu(sim, caster, 'interrupted');
          caster.h._frogHopActive = false;
        }
        const runDur = ctx.val('runDur') || 2.6;
        const boilDur = ctx.val('boilDur') || 4.0;
        const movePct = ctx.val('movePct') || 0.32;
        const burstMovePct = ctx.val('burstMovePct') || 0.81;
        const burstDur = ctx.val('burstDur') || 1.0;

        Wn(sim, caster, 'frog_run', {
          duration: runDur,
          value: movePct,
          sourceId: caster.id,
          key: 'frog_run',
          merge: 'replace',
        });
        const runBf = Dh(caster, 'frog_run', 'frog_run');
        if (runBf) {
          runBf._burstPeak = burstMovePct;
          runBf._burstDur = burstDur;
          runBf._burstLeft = burstDur;
          runBf._burstBonus = burstMovePct;
        }
        _o(sim, caster);
        ds(sim, 'frog_s2_burst', Cs(caster.pos), caster.team, { unitId: caster.id });

        caster.h._frogS2 = {
          lv: ctx.level,
          startTime: sim.state.time,
          dur: boilDur,
          shieldedAllyIds: new Set(),
          hitEnemyIds: new Set(),
        };
        Wn(sim, caster, 'frog_s2_boil', {
          duration: boilDur,
          sourceId: caster.id,
          key: 'frog_s2_boil',
          merge: 'replace',
          onExpire(_s, u) {
            u.h._frogS2 = null;
          },
        });

        fgTryS2BoilContacts(sim, caster);
      },
    },

    ult: {
      cast(ctx) {
        const { sim, caster } = ctx;
        const dur = ctx.val('duration') || 6.0;
        const movePct = ctx.val('movePct') ?? 0.4;
        caster.h.atkOrder = false;
        caster.h.atkExplicit = false;
        caster.h.atkTargetId = -1;
        caster.h.atkBufUntil = 0;
        caster.targetId = -1;
        caster.h._frogUltBoil = {
          lv: ctx.level,
          startTime: sim.state.time,
          dur,
          infectedIds: new Set(),
        };
        Wn(sim, caster, 'frog_ult_boil', {
          duration: dur,
          value: movePct,
          sourceId: caster.id,
          key: 'frog_ult_boil',
          merge: 'replace',
          onExpire(_s, u) {
            u.h._frogUltBoil = null;
          },
        });
        ds(sim, 'frog_ult_cast', Cs(caster.pos), caster.team, { unitId: caster.id });
        fgTryUltBoilTouch(sim, caster);
      },
    },
  }),

  ai: {
    profile: { fleeHp: 0.22, recallHp: 0.3, engage: 0.9, initiator: true, diveBackline: 0.72, support: true },
    castMap: { cast_s1: 's1', cast_s2: 's2', cast_ult: 'ult', dash: 's1' },
    engageReach: { slot: 's1', reach: 13.5 },
    threat: 0.85,
    pokeRange() {
      return 13.0;
    },
    preAct(n) {
      const me = n.me;
      // 1. 粘舌二段决策：拉英雄先拖一会儿拉近我方阵地，再贴脸接控/开大；勾墙时残血拉墙逃生、追击拉墙进场并退 75% CD
      const hst = me.h?._frogS1Hook;
      if (e5(me, 'frog_s1_recast') && hst) {
        if (hst.phase === 'hero') {
          const tgt = n.foesAll.find((f) => f.id === hst.targetId);
          if (tgt && tgt.alive) {
            const d = ye(me.pos, tgt.pos);
            const underTower = n.v.enemyStructureCovering(tgt.pos, 0.5) !== null;
            const safeDash = !underTower || n.diving || tgt.hp / Math.max(1, tgt.stats.maxHp) < 0.28;
            const draggedEnough = (hst.elapsed || 0) >= 0.42 || hst.timeLeft < 0.32;
            if (safeDash && draggedEnough && d > 2.8 && n.hpR > 0.32 && (n.fightAdv >= 0.85 || wn(n, 'ult', true))) {
              n.act.castSelf('s1');
              return true;
            }
          }
        } else if (hst.phase === 'wall') {
          const latchPos = { x: hst.latchX, y: hst.latchY };
          const distHome = ye(latchPos, n.home);
          const meHome = ye(me.pos, n.home);
          if (n.hpR < 0.46 && distHome + 2.0 < meHome) {
            n.act.castSelf('s1');
            return true;
          }
          if (n.nearFoe && n.hpR > 0.55 && n.fightAdv >= 1.0 && ye(latchPos, n.nearFoe.pos) + 2.5 < n.nearFoeD && !n.v.enemyStructureCovering(latchPos, 0.5)) {
            n.act.castSelf('s1');
            return true;
          }
        }
      }

      // 2. 大招毒包大跳震期间无法普攻：主动蹦跳贴脸撞击每一个未感染的敌方英雄并砸落地击飞
      if (e5(me, 'frog_ult_boil')) {
        if (n.hpR < 0.18) return false;
        const infected = me.h?._frogUltBoil?.infectedIds;
        let best = null;
        let bestScore = -1e9;
        for (let i = 0; i < n.foes.length; i++) {
          const f = n.foes[i];
          if (!f || !f.alive) continue;
          const d = ye(me.pos, f.pos);
          if (d > 14.5) continue;
          if (!n.diving && n.v.enemyStructureCovering(f.pos, 0.4) !== null && f.hp / Math.max(1, f.stats.maxHp) > 0.35) continue;
          const freshBonus = infected && !infected.has(f.id) ? 8.0 : 0;
          const sc = freshBonus - d + (1 - f.hp / Math.max(1, f.stats.maxHp)) * 4.5;
          if (sc > bestScore) {
            bestScore = sc;
            best = f;
          }
        }
        if (best) {
          n.act.moveTo(best.pos.x, best.pos.y, true);
          n.label = 'frog:ult-hop-slam';
          return true;
        }
        return false;
      }

      // 3. 二技能脓包期间顺路贴一下残血队友，双套高额护盾
      if (e5(me, 'frog_s2_boil') && n.v) {
        const shielded = me.h?._frogS2Boil?.shieldedIds;
        const allies = n.v.alliedHeroes();
        let bestAlly = null;
        let bestHp = 0.72;
        for (let i = 0; i < allies.length; i++) {
          const al = allies[i];
          if (!al || al.id === me.id || !al.alive) continue;
          if (shielded && shielded.has(al.id)) continue;
          const hpP = al.hp / Math.max(1, al.stats.maxHp);
          if (hpP < bestHp && ye(me.pos, al.pos) <= 4.4) {
            bestHp = hpP;
            bestAlly = al;
          }
        }
        if (bestAlly) {
          n.act.moveTo(bestAlly.pos.x, bestAlly.pos.y, true);
          n.label = 'frog:s2-shield-ally';
          return true;
        }
      }

      // 4. 队友险情主动开二技能跑过去碰队友双套盾
      if (wn(n, 's2') && !e5(me, 'frog_s2_boil') && n.foesNear >= 1 && n.v) {
        const dangerAlly = n.v
          .alliedHeroes()
          .some((a) => a.id !== me.id && a.alive && ye(me.pos, a.pos) <= 3.6 && a.hp / Math.max(1, a.stats.maxHp) < 0.58);
        if (dangerAlly) {
          n.act.castSelf('s2');
          return true;
        }
      }
      return false;
    },
    fight(n, t, { me, dist, hpRatio }) {
      // 穿兵长舌先手勾人（无视小兵阻挡）
      if (wn(n, 's1') && !e5(me, 'frog_s1_recast') && !e5(me, 'frog_s1_windup') && dist <= 13.8 && dist >= 2.6) {
        _s(n, t, 0.28, 24, Bt);
        $s(n, 's1', Bt);
        return true;
      }
      // 近身进人群开大毒包大跳震（多目标/血线拼命/优势强开）
      if (
        wn(n, 'ult') &&
        !e5(me, 'frog_ult_boil') &&
        dist <= 5.6 &&
        (n.foesNear >= 2 || hpRatio < 0.78 || n.fightAdv >= 0.95 || t.hp / Math.max(1, t.stats.maxHp) < 0.65)
      ) {
        n.act.castSelf('ult');
        return true;
      }
      // 二技能爆发加速贴脸撞毒+给身边队友双套盾
      const nearAllyLow =
        n.v &&
        n.v.alliedHeroes().some((a) => a.id !== me.id && a.alive && ye(me.pos, a.pos) <= 3.8 && a.hp / Math.max(1, a.stats.maxHp) < 0.72);
      if (wn(n, 's2') && !e5(me, 'frog_run') && (dist <= 5.2 || hpRatio < 0.48 || nearAllyLow)) {
        n.act.castSelf('s2');
        return true;
      }
      return false;
    },
    lethal(n, t, { me, dist }) {
      if (wn(n, 's1') && !e5(me, 'frog_s1_recast') && !e5(me, 'frog_s1_windup') && dist <= 14.0) {
        _s(n, t, 0.28, 24, Bt);
        $s(n, 's1', Bt);
        return true;
      }
      if (wn(n, 's2') && !e5(me, 'frog_s2_boil') && dist <= 5.8) {
        n.act.castSelf('s2');
        return true;
      }
      if (wn(n, 'ult') && !e5(me, 'frog_ult_boil') && dist <= 5.2) {
        n.act.castSelf('ult');
        return true;
      }
      return false;
    },
    poke(n, t, { me, dist }) {
      if (wn(n, 's1') && !e5(me, 'frog_s1_recast') && !e5(me, 'frog_s1_windup') && dist >= 4.2 && dist <= 13.6 && x0(n, 's1') > 0.36) {
        _s(n, t, 0.28, 24, Bt);
        $s(n, 's1', Bt);
        return true;
      }
      return false;
    },
    clear(n, list, isJungle, { me, canCast, first }) {
      if (!first) return false;
      const d = ye(me.pos, first.pos);
      if (canCast('s2') && !e5(me, 'frog_s2_boil') && d <= 3.2 && list.length >= (isJungle ? 1 : 2)) {
        n.act.castSelf('s2');
        return true;
      }
      if (isJungle && canCast('s1') && !e5(me, 'frog_s1_recast') && !e5(me, 'frog_s1_windup') && d <= 6.5 && x0(n, 's1') > 0.35) {
        $s(n, 's1', first.pos);
        return true;
      }
      return false;
    },
    flee(n, tx, ty, { me, threatened }) {
      if (wn(n, 's2', true) && (threatened || n.hpR < 0.42)) {
        n.act.castSelf('s2');
        return true;
      }
      if (wn(n, 's1') && !e5(me, 'frog_s1_recast') && !e5(me, 'frog_s1_windup') && n.hpR < 0.36) {
        const len = Math.hypot(tx, ty) || 1;
        n.act.castDir('s1', tx / len, ty / len);
        return true;
      }
      return false;
    },
  },

  renderSync(Q, D, O, dtPole) {
    const running = Q.buffs.some((bf) => bf.id === 'frog_run');
    const tongue = Q.buffs.some((bf) => bf.id === 'frog_tongue_vfx');
    const windupBf = Q.buffs.find((bf) => bf.id === 'frog_s1_windup');
    const wu = Q.h?._frogS1Windup;
    const hst = Q.h?._frogS1Hook;
    const pulling = !!Q.h?._frogS1Pull;
    const ch = Q.h?._frogCharge || 0;
    const hopActive = !!Q.h?._frogHopActive;
    const dt = Math.min(0.1, Math.max(0.001, dtPole || 0.016));
    if (running) {
      if (!D._fgWasRun) {
        D._fgWasRun = true;
        D._fgRunAge = 0;
      } else {
        D._fgRunAge = (D._fgRunAge || 0) + dt;
      }
      D._fgStand = Math.min(1, (D._fgStand || 0) + dt / 0.3);
    } else {
      D._fgWasRun = false;
      D._fgStand = Math.max(0, (D._fgStand || 0) - dt / 0.24);
    }
    const moving = Q.anim === 'move' || Q.anim === 'run';
    const curMix = D._fgRunMove ?? (moving ? 1 : 0);
    D._fgRunMove = curMix + ((moving ? 1 : 0) - curMix) * (1 - Math.exp(-12 * dt));
    if (Q.h) {
      Q.h._fgStand = D._fgStand;
      Q.h._fgRunMove = D._fgRunMove;
    }

    O.frogRun = running;
    O.frogStand = D._fgStand;
    O.frogRunAge = D._fgRunAge || 0;
    O.frogRunMove = D._fgRunMove;
    O.frogTongue = tongue;
    O.frogS1Windup = wu
      ? Math.max(0, Math.min(1, 1 - (wu.timeLeft || 0) / Math.max(0.05, wu.dur || 0.28)))
      : windupBf
        ? Math.max(0, Math.min(1, 1 - (windupBf.timeLeft || 0) / Math.max(0.05, windupBf.duration || 0.28)))
        : 0;
    O.frogS1Fly = hst && hst.phase === 'fly' ? Math.max(0.001, hst.elapsed || 0.001) : 0;
    O.frogS1FlyFrac = hst && hst.phase === 'fly' ? Math.max(0, Math.min(1, (hst.traveled || 0) / Math.max(1, hst.maxRange || 14.5))) : 0;
    O.frogS1Latch = !!(hst && (hst.phase === 'hero' || hst.phase === 'wall'));
    O.frogPulling = pulling;
    O.frogCharge = ch;
    O.frogHop = hopActive;
  },

  pose: {
    always(R, _I, _out, rig) {
      fgAttachThighsToKnees(R, rig);
      fgFixEyeScale(R);
    },
    pickCastClip(_I, pick) {
      return pick('attack', 'attackL', 'attackR');
    },
    pickMoveClip(I, pick) {
      return I.frogRun ? pick('accelS', 'accelM', 'walk') : null;
    },
    pickIdleClip(I, pick) {
      return I.frogRun ? pick('chant', 'accelS', 'idle') : null;
    },
    castS1(R, I, out, _rig, h) {
      // 抬手前摇阶段只播 attack 的 0~2.3 帧后仰蓄力段，绝对不提前往前扑咬吞舌头
      const clip = h.pick('attack', 'attackL', 'attackR');
      if (!clip) return false;
      const wp = Math.max(0, Math.min(1, I.frogS1Windup > 0 ? I.frogS1Windup : I.p || 0));
      const frames = Math.max(2, clip.frames || 20);
      const frac = Math.min(1, (2.3 * wp) / (frames - 1));
      h.once(R, clip, frac);
      I.clip = 'attack';
      out.glow = 1 + 1.2 * Math.sin(wp * Math.PI * 0.5);
      return true;
    },
    override(R, I, out, rig, _resetPose, h) {
      if (!h) return false;
      // 舌头真正离口飞出的瞬间（_frogS1Hook.phase === 'fly'）：原地或走动时接管 attack 从 2.3 帧猛然往前甩出并大张嘴
      if ((I.frogS1Fly || 0) > 0 && !I.frogRun && (I.anim === 'idle' || I.anim === 'move')) {
        const clip = h.pick('attack', 'attackL', 'attackR');
        if (!clip) return false;
        const frames = Math.max(2, clip.frames || 20);
        const flySec = I.frogS1Fly;
        const flyFrac = I.frogS1FlyFrac || 0;
        let fPos;
        if (flySec < 0.11) {
          const u = flySec / 0.11;
          const snap = 1 - (1 - u) * (1 - u);
          fPos = 2.3 + (8.4 - 2.3) * snap;
        } else if (flyFrac < 0.8) {
          fPos = 8.4 + Math.min(1, (flySec - 0.11) / 0.45) * 1.4;
        } else {
          const back = Math.max(0, Math.min(1, (flyFrac - 0.8) / 0.2));
          fPos = 9.8 + back * 3.8;
        }
        h.once(R, clip, Math.max(0, Math.min(1, fPos / (frames - 1))));
        I.clip = 'attack';
        out.glow = 1.9;
        return true;
      }
      const stand = I.frogStand || 0;
      // 舌头勾中敌人或墙体期间保持原地或移动前倾微仰拽紧嘴张开
      if (I.frogS1Latch && !I.frogPulling && !I.frogRun && !(stand > 0.01) && I.anim === 'idle') {
        const clip = h.pick('attack', 'attackL', 'attackR');
        if (!clip) return false;
        const frames = Math.max(2, clip.frames || 20);
        h.once(R, clip, 8.6 / (frames - 1));
        I.clip = 'attack';
        out.glow = 1.75;
        return true;
      }
      // 二技能平滑起身、站立跑动（只循环站立步态不回蹲）以及结束平滑回蹲
      if ((I.frogRun || stand > 0.01) && !I.frogPulling && !(I.frogS1Fly > 0) && !(I.frogS1Windup > 0) && (I.anim === 'idle' || I.anim === 'move' || I.anim === 'run')) {
        const moveClip = h.pick('accelS', 'accelM', 'walk');
        const idleClip = h.pick('chant', 'accelS', 'idle');
        const crouchIdle = h.pick('idle', 'walk');
        const crouchMove = h.pick('walk', 'idle');
        const baseClip = I.anim === 'move' || I.anim === 'run' ? crouchMove : crouchIdle;
        const N = rig?.count || Math.floor((R.q?.length || 0) / 4);
        if (moveClip && idleClip && N > 0) {
          fgEnsurePoseBufs(N);
          const runAge = I.frogRunAge || 0;
          const moveMix = I.frogRunMove ?? (I.anim === 'move' || I.anim === 'run' ? 1 : 0);
          fgSampleUprightRunFrame(moveClip, idleClip, runAge, moveMix, N, _fgPoseBufT, _fgPoseBufQ, _fgPoseBufS);
          const standEase = stand * stand * (3 - 2 * stand);
          if (standEase >= 0.999) {
            R.t.set(_fgPoseBufT.subarray(0, N * 3));
            R.q.set(_fgPoseBufQ.subarray(0, N * 4));
            R.s.set(_fgPoseBufS.subarray(0, N * 3));
          } else {
            if (baseClip) h.loop(R, baseClip, (I.time || 0) + (I.seed ?? 0) * 3);
            fgBlendClipIntoR(R, _fgPoseBufT, _fgPoseBufQ, _fgPoseBufS, N, standEase);
          }
          I.clip = moveMix >= 0.5 ? 'accelS' : 'chant';
          return true;
        }
      }
      return false;
    },
    leap(R, I, out, rig, h) {
      const baseClip = h.pick('idle', 'walk');
      if (!baseClip) return false;
      h.hold(R, baseClip, 0);
      const p = Math.max(0, Math.min(1, I.p || 0));
      fgApplyFrogLeapPose(R, rig, p, out);
      I.clip = 'leap';
      return true;
    },
    post(R, I, _out, rig) {
      const stand = I.frogStand || 0;
      if (I.frogPulling) {
        // 一技能二段顺着舌头平滑滑过去：身子压低向前伏冲，张嘴咬住舌根，四肢顺直不乱跳
        R.t[1 * 3 + 1] += 0.14;
        addEuler(R, 2, 0.18, 0, 0);
        addEuler(R, 8, 0.56, 0, 0);
        addEuler(R, 38, 0.45, 0, -0.35);
        addEuler(R, 58, 0.45, 0, 0.35);
      } else if ((I.frogRun || stand > 0.01) && (I.anim === 'idle' || I.anim === 'move' || I.anim === 'run')) {
        // 二技能大开大合的站立跑姿：按起身进度平滑叠加剧烈扭胯（哪条腿落地哪边胯就下沉）
        const standEase = stand * stand * (3 - 2 * stand);
        fgApplyRunHipSway(R, rig, I.frogRunAge || I.time || 0, I.anim === 'idle', standEase);
      } else if ((I.frogS1Windup || 0) > 0 || I.anim === 'cast_s1') {
        // 一技能抬手前摇只做后仰鼓腮蓄势，直到真正放出舌头那一刻才猛向前张口吐出
        const wp = I.frogS1Windup > 0 ? I.frogS1Windup : Math.max(0, Math.min(1, I.p || 0));
        const pullBack = Math.sin(Math.min(1, wp) * Math.PI * 0.5);
        R.t[1 * 3 + 1] += 0.06 * pullBack;
        addEuler(R, 1, -0.14 * pullBack, 0, 0);
        addEuler(R, 2, -0.1 * pullBack, 0, 0);
        addEuler(R, 8, 0.18 * pullBack, 0, 0);
        R.s[2 * 3 + 0] *= 1 + 0.16 * pullBack;
        R.s[2 * 3 + 2] *= 1 + 0.12 * pullBack;
        addEuler(R, 38, -0.68 * pullBack, 0, -0.32 * pullBack);
        addEuler(R, 58, -0.68 * pullBack, 0, 0.32 * pullBack);
      } else if ((I.frogS1Fly || 0) > 0) {
        // 舌头真正出膛飞出去的瞬态动作：从蓄力后仰顺滑甩向前倾大张嘴、舌根往前弹出，和实际弹道完全对拍
        const snap = Math.min(1, I.frogS1Fly / 0.09);
        const fade = (I.frogS1FlyFrac || 0) > 0.82 ? Math.max(0, 1 - (I.frogS1FlyFrac - 0.82) / 0.18) : 1;
        const k = snap * fade;
        addEuler(R, 1, -0.14 * (1 - snap), 0, 0);
        addEuler(R, 2, -0.1 * (1 - snap) + 0.08 * k, 0, 0);
        addEuler(R, 8, 0.18 * (1 - snap) + 0.34 * k, 0, 0);
        R.t[31 * 3 + 2] += 0.24 * k;
      } else if ((I.frogCharge || 0) > 0.05 && I.anim === 'idle') {
        // 原地不动憋劲蓄力：微微压低身子鼓起腮帮蓄势
        const ch = I.frogCharge;
        R.t[1 * 3 + 1] -= 0.08 * ch;
        R.s[2 * 3 + 0] *= 1 + 0.14 * ch;
        R.s[2 * 3 + 1] *= 1 - 0.1 * ch;
        R.s[2 * 3 + 2] *= 1 + 0.1 * ch;
        addEuler(R, 2, 0.12 * ch, 0, 0);
      }
      if ((I.frogTongue || I.frogS1Latch) && !I.frogPulling && !(I.frogS1Fly > 0)) {
        // 舌头黏住敌人/墙体时大张嘴死咬着往回拽
        const tug = 0.05 * Math.sin((I.time || 0) * 18);
        addEuler(R, 1, -0.14 + tug, 0, 0);
        addEuler(R, 8, 0.58, 0, 0);
        R.t[31 * 3 + 2] += 0.22;
      }
      // 任何动作最后一律把大腿/大臂接紧膝盖/手肘并修正眼部缩放，绝不让四肢断开或眼球穿出
      fgAttachThighsToKnees(R, rig);
      fgFixEyeScale(R);
    },
  },
});
