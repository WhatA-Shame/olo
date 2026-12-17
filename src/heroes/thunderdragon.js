// thunderdragon.js — 电光独龙（能斩杀 / 能免疫伤害的魔法刺客）
//
// 被动：四节龙躯（头 / 胸 / 腹 / 尾），共享 ~450% 生命，体型 120%；
//       带动式分节运动与分节钻地；头受伤害 +40%、尾受伤害 -40%；胸/腹/尾免疫控制与减速。
// 一技能：憋气潜地 — 0.15s 从头部依次入地，不可选中、不可普攻、自由移动、+20%~40% 移速、持续高额耗蓝；
//         可手动取消，出地时头部位置小范围击飞并造成必暴击魔法伤害。
// 二技能：引雷角 — 钻地态爆发浑身雷电（0.5s 高额伤害）并获得穿墙（最多 4s，出地即取消）；
//         非钻地态发射电弧光刃，命中敌方英雄变为回旋标飞回自身并持续恢复大量蓝量；
//         被动导电：普攻 4 层 / 单体技能 8 层 / 群体技能 1 层，每层降低目标获得护盾量 1%，持续 6s。
// 三技能：龙王归来 — 1s 吟唱召唤 2/3/4 条小独龙（40% 体型/伤害/最大蓝量/移速），
//         常驻钻地无血条不可被击中且常驻引雷，自主锁定并分散追击敌方单位直到蓝量耗尽；
//         额外小独龙对同一单位伤害降低 50%。
import {
  aiKit,
  fxKit,
  poseKit,
  registerHero,
  sfxKit,
  simKit,
  specKit,
  svgKit,
} from '../hero-registry.js';

const { At, mkHit, mkWhoosh, mkBoom } = sfxKit;
const { W, Lt, oe, Lr, U0, qe, sn, Xt, Mt, $n, To } = fxKit;
const { Rs, dn, je, We, xe } = svgKit;
const { bi, ze, Gi, Nh, Se } = specKit;
const {
  zh,
  ds,
  my,
  FW,
  Wn,
  Va,
  Ba,
  Dh,
  Pr,
  ia,
  Cs,
  Ss,
  eu,
  nj,
  yS,
  createSummonUnit,
} = simKit;
const { se, ye, wn, x0, $s, _s, Dd, Bt, uh, D3 } = aiKit;
const { evalChainFK } = poseKit;

const TdCyan = Lt(0x2fd8ff);
const TdHot = Lt(0xc8fbff);
const TdGold = Lt(0xffe14d);
const TdDeep = Lt(0x10284c);
const TdViolet = Lt(0x7c6cff);
// 钻地泥土与尘埃配色
const TdMud = Lt(0x6e4a2b);
const TdDirt = Lt(0x9e7144);
const TdSoilDark = Lt(0x3a2414);
const TdDust = Lt(0xc09565);

const SEG_ROLES = ['head', 'chest', 'abdomen', 'tail'];
const SEG_LABELS = ['头', '胸', '腹', '尾'];
// 四节分离链长（世界米，为原长度的 75%，与 75% 缩放模型严格同比例）
const MAIN_REST_D = [0, 1.99, 2.14, 2.06];
const MAIN_HIT_R = [0.69, 0.66, 0.65, 0.59];

const MINI_REST_D = [0, 0.8, 0.86, 0.83];
const MINI_HIT_R = [0.32, 0.3, 0.29, 0.27];
// 接肢软组织弹性伸缩范围（允许急弯时压缩或拉伸，做到头碰尾重叠且绝不瞬移甩尾）
const TD_ELASTIC_MIN = 0.7;
const TD_ELASTIC_MAX = 1.3;
// 龙头转向角速度（弧度/秒，类似屎壳郎滚球转向约束，不能原地瞬间 180° 转头）
const TD_TURN_RATE = 4.6;
const TD_BURROW_TURN_RATE = 5.4;
// 依次进出钻地时每节相对上一节的延迟（秒）
const TD_DIVE_STEP_DELAY = 0.16;
const TD_EMERGE_STEP_DELAY = 0.15;

function tdDef() {
  return Se.thunderdragon;
}

function tdIsHero(u) {
  return u && (u.kind === 'hero' || !!u.isHeroClone);
}

function tdIsCombatEnemy(caster, target) {
  return (
    target &&
    target.alive &&
    target.team !== caster.team &&
    !Ss(target) &&
    !target.rt?.untargetable &&
    !target.invulnerable
  );
}

function tdHeadBurrowed(u) {
  if (!u || !u.alive) return false;
  if (Ba(u, 'thunderdragon_burrow') || Ba(u, 'thunderdragon_diving')) return true;
  return !!(u.tdSegs && u.tdSegs[0] && u.tdSegs[0].burrow >= 0.55);
}

function tdAnySegExposed(u) {
  if (!u || !u.tdSegs) return true;
  for (let i = 0; i < u.tdSegs.length; i++) {
    if ((u.tdSegs[i].burrow || 0) < 0.85) return true;
  }
  return false;
}

function tdWrapAng(a) {
  return a - Math.round(a / oe) * oe;
}

function tdInitSegs(u, mini = false) {
  const rest = mini ? MINI_REST_D : MAIN_REST_D;
  const hitR = mini ? MINI_HIT_R : MAIN_HIT_R;
  const facing = u.facing || 0;
  const fx = Math.cos(facing);
  const fy = Math.sin(facing);
  const yaw = Math.PI / 2 - facing;
  const segs = [];
  let acc = 0;
  for (let i = 0; i < 4; i++) {
    acc += rest[i];
    const x = u.pos.x - fx * acc;
    const y = u.pos.y - fy * acc;
    const b0 = mini ? 1 : 0;
    segs.push({
      idx: i,
      role: SEG_ROLES[i],
      label: SEG_LABELS[i],
      x,
      y,
      prevX: x,
      prevY: y,
      facing,
      prevFacing: facing,
      yaw,
      prevYaw: yaw,
      burrow: b0,
      prevBurrow: b0,
      burrowDelay: 0,
      hitRed: 0,
      hitFlash: 0,
      r: hitR[i],
      hitRadius: hitR[i],
    });
  }
  u.tdSegs = segs;
  u.prevFacing = facing;
  if (u.h) {
    u.h._tdBurrowGoal = mini ? 1 : 0;
  }
  return segs;
}

function tdUpdateSegs(sim, u, dt, mini = false) {
  if (!u.tdSegs || u.tdSegs.length !== 4) tdInitSegs(u, mini);
  const segs = u.tdSegs;
  const rest = mini ? MINI_REST_D : MAIN_REST_D;
  const head = segs[0];
  const safeDt = Math.max(0.001, dt);

  // 传送/复活等超远瞬移时整条链重排，避免拉出残影
  const jumpDist = Math.hypot(u.pos.x - head.x, u.pos.y - head.y);
  if (jumpDist > (mini ? 4.0 : 7.5)) {
    tdInitSegs(u, mini);
    return;
  }

  // 头节位置精准跟随单位；航向同步平滑过渡
  head.prevX = head.x;
  head.prevY = head.y;
  head.prevFacing = head.facing ?? (u.facing || 0);
  head.prevYaw = head.yaw;
  head.prevBurrow = head.burrow || 0;
  if (head.hitRed > 0) head.hitRed = Math.max(0, head.hitRed - safeDt * 2.4);
  if (head.hitFlash > 0) head.hitFlash = Math.max(0, head.hitFlash - safeDt);

  head.x = u.pos.x;
  head.y = u.pos.y;
  const tgtFacing = u.facing || 0;
  const fDiff = tdWrapAng(tgtFacing - head.prevFacing);
  const fAlpha = 1 - Math.exp(-22 * safeDt);
  head.facing = head.prevFacing + fDiff * fAlpha;
  head.yaw = Math.PI / 2 - head.facing;

  // 防抖动弹性接肢跟随链式 IK（Damped Elastic Follow-The-Leader）：
  // 允许软组织在 [0.70L, 1.30L] 内弹性伸缩并阻尼回弹，大角度掉头可头碰尾重叠；
  // 距离过近时平滑混合上一帧后向向量，避免接近奇点时的角度翻转抖动。
  const elasticSpring = 1 - Math.exp(-8.5 * safeDt);
  const posSmooth = 1 - Math.exp(-22 * safeDt);
  const angSmooth = 1 - Math.exp(-15 * safeDt);
  for (let i = 1; i < 4; i++) {
    const prev = segs[i - 1];
    const cur = segs[i];
    cur.prevX = cur.x;
    cur.prevY = cur.y;
    cur.prevFacing = cur.facing ?? prev.facing;
    cur.prevYaw = cur.yaw;
    cur.prevBurrow = cur.burrow || 0;
    if (cur.hitRed > 0) cur.hitRed = Math.max(0, cur.hitRed - safeDt * 2.4);
    if (cur.hitFlash > 0) cur.hitFlash = Math.max(0, cur.hitFlash - safeDt);

    const L = rest[i];
    const minL = L * TD_ELASTIC_MIN;
    const maxL = L * TD_ELASTIC_MAX;
    const dx = cur.x - prev.x;
    const dy = cur.y - prev.y;
    const d = Math.hypot(dx, dy);
    const prevBx = -Math.cos(cur.prevFacing);
    const prevBy = -Math.sin(cur.prevFacing);
    let ux, uy;
    if (d > L * 0.48) {
      ux = dx / d;
      uy = dy / d;
    } else if (d > 1e-4) {
      const w = d / (L * 0.48);
      const bx = (dx / d) * w + prevBx * (1 - w);
      const by = (dy / d) * w + prevBy * (1 - w);
      const bl = Math.hypot(bx, by) || 1;
      ux = bx / bl;
      uy = by / bl;
    } else {
      ux = prevBx;
      uy = prevBy;
    }

    let targetD = d;
    if (targetD > maxL) targetD = maxL;
    else if (targetD < minL) targetD = minL;
    targetD = targetD + (L - targetD) * elasticSpring;

    const goalX = prev.x + ux * targetD;
    const goalY = prev.y + uy * targetD;
    // 对目标位置施加柔和低通阻尼，彻底压制急弯推挤产生的高频微震
    cur.x = cur.x + (goalX - cur.x) * posSmooth;
    cur.y = cur.y + (goalY - cur.y) * posSmooth;

    const adx = prev.x - cur.x;
    const ady = prev.y - cur.y;
    const adLen = Math.hypot(adx, ady);
    if (adLen > 0.08) {
      const aimFacing = Math.atan2(ady, adx);
      const sDiff = tdWrapAng(aimFacing - cur.prevFacing);
      cur.facing = cur.prevFacing + sDiff * angSmooth;
    }
    cur.yaw = Math.PI / 2 - cur.facing;
  }

  // 小独龙常驻钻地
  if (mini) {
    for (let i = 0; i < 4; i++) {
      segs[i].prevBurrow = 1;
      segs[i].burrow = 1;
    }
    return;
  }

  // 主体按明显延迟依次进入 / 退出钻地（头 -> 胸 -> 腹 -> 尾），每节进出各自炸出泥土特效
  const wantBurrow = Ba(u, 'thunderdragon_burrow') || Ba(u, 'thunderdragon_diving') ? 1 : 0;
  if (u.h && u.h._tdBurrowGoal !== wantBurrow) {
    u.h._tdBurrowGoal = wantBurrow;
    const stepDelay = wantBurrow ? TD_DIVE_STEP_DELAY : TD_EMERGE_STEP_DELAY;
    for (let i = 0; i < 4; i++) {
      segs[i].burrowDelay = i * stepDelay;
    }
  }
  const diveRate = 1 / 0.18;
  const emergeRate = 1 / 0.19;
  for (let i = 0; i < 4; i++) {
    const cur = segs[i];
    const prevB = cur.burrow || 0;
    if ((cur.burrowDelay || 0) > 0) {
      cur.burrowDelay = Math.max(0, cur.burrowDelay - safeDt);
      continue;
    }
    if (wantBurrow > 0.5) {
      if (prevB < 1) {
        cur.burrow = Math.min(1, prevB + diveRate * safeDt);
        if (i > 0 && prevB < 0.18 && cur.burrow >= 0.18) {
          ds(sim, 'thunderdragon_burrow_trail', { x: cur.x, y: cur.y }, u.team, {
            unitId: u.id,
            burst: 'dive',
            segIdx: i,
          });
        }
      }
    } else if (prevB > 0) {
      cur.burrow = Math.max(0, prevB - emergeRate * safeDt);
      if (i > 0 && prevB > 0.82 && cur.burrow <= 0.82) {
        ds(sim, 'thunderdragon_burrow_trail', { x: cur.x, y: cur.y }, u.team, {
          unitId: u.id,
          burst: 'emerge',
          segIdx: i,
        });
      }
    }
  }
}

function tdAddConductive(sim, caster, target, stacks) {
  if (!sim || !caster || !target || !target.alive || stacks <= 0) return;
  if (target.team === caster.team || Ss(target)) return;
  const pv = tdDef().passive.values;
  const dur = pv.condDur || 6;
  const maxStacks = pv.condMax || 100;
  Wn(sim, target, 'thunderdragon_conductive', {
    duration: dur,
    stacks,
    maxStacks,
    value: pv.condCutPerStack || 0.01,
    sourceId: caster.id,
    key: 'thunderdragon_conductive',
  });
}

function tdSyncWallPhase(sim, u) {
  const wasPhase = !!u.h._tdWallPhase;
  const nowPhase = !!(u.alive && Ba(u, 'thunderdragon_burrow') && Ba(u, 'thunderdragon_s2_shock'));
  u.h._tdWallPhase = nowPhase;
  if (wasPhase && !nowPhase && u.alive && sim.nav) {
    const navR = Math.max(0.2, (u.rt?.navR || u.radius || 0.78) - 0.05);
    if (!sim.nav.isFree(u.pos.x, u.pos.y, navR)) {
      if (!sim.nav.nearestFree(u.pos.x, u.pos.y, u.rt?.navR || u.radius || 0.78, u.pos, 28)) {
        sim.nav.nearestFree(u.pos.x, u.pos.y, navR, u.pos, 48);
      }
      u.prevPos.x = u.pos.x;
      u.prevPos.y = u.pos.y;
      if (u.rt) {
        u.rt.path = null;
        u.rt.pathTime = -999;
      }
      if (sim.grid) sim.grid.rebuild(sim.units);
      tdUpdateSegs(sim, u, 0.016, false);
    }
  }
}

function tdCollectSegHits(sim, caster, radius, mini = false) {
  const segs = caster.tdSegs;
  const hitMap = new Map();
  const foe = ia(caster.team);
  if (!segs || segs.length === 0) {
    const list = Pr(sim, caster.pos, radius, foe);
    for (let i = 0; i < list.length; i++) {
      const u = list[i];
      if (!Ss(u)) hitMap.set(u.id, u);
    }
    return hitMap;
  }
  const segR = mini ? Math.max(1.25, radius * 0.78) : radius;
  for (let s = 0; s < segs.length; s++) {
    const seg = segs[s];
    const list = Pr(sim, { x: seg.x, y: seg.y }, segR, foe);
    for (let i = 0; i < list.length; i++) {
      const u = list[i];
      if (u && u.alive && !Ss(u)) hitMap.set(u.id, u);
    }
  }
  return hitMap;
}

function tdPulseShock(sim, caster, dmg, condStacks, radius, isMini = false) {
  const hits = tdCollectSegHits(sim, caster, radius, isMini);
  const segs = caster.tdSegs || [{ x: caster.pos.x, y: caster.pos.y }];
  const pts = segs.map((s) => ({ x: s.x, y: s.y }));
  ds(sim, 'thunderdragon_shock_pulse', Cs(caster.pos), caster.team, {
    unitId: caster.id,
    radius,
    pts,
    mini: isMini,
  });
  const now = sim.state.time;
  if (!sim._tdUltOverlap) sim._tdUltOverlap = new Map();
  for (const target of hits.values()) {
    if (!tdIsCombatEnemy(caster, target)) continue;
    let deal = dmg;
    if (isMini) {
      const prevT = sim._tdUltOverlap.get(target.id);
      if (prevT !== undefined && now - prevT < 0.42) {
        const cut = Nh(tdDef().skills.ult, 'sameTargetCut', 1) ?? 0.5;
        deal *= 1 - cut;
      } else {
        sim._tdUltOverlap.set(target.id, now);
      }
    }
    zh(sim, caster, target, deal, 'magic', isMini ? 'ult' : 's2');
    if (target.alive) tdAddConductive(sim, caster, target, condStacks);
  }
}

function tdExitBurrow(sim, u, dealErupt = true) {
  const wasDiving = Ba(u, 'thunderdragon_diving');
  const wasBurrow = Ba(u, 'thunderdragon_burrow');
  if (!wasDiving && !wasBurrow) return false;

  const s1Lv = Math.max(1, u.h._tdBurrowLv || u.skills?.s1?.level || 1);
  if (wasDiving) Va(sim, u, 'thunderdragon_diving');
  if (wasBurrow) Va(sim, u, 'thunderdragon_burrow');
  // 退出钻地时，二技能引雷穿墙效果立即取消
  if (Ba(u, 'thunderdragon_s2_shock')) Va(sim, u, 'thunderdragon_s2_shock');
  tdSyncWallPhase(sim, u);

  if (u.skills?.s1) {
    const defS1 = tdDef().skills.s1;
    const baseCd = defS1.cooldown[Math.min(defS1.cooldown.length - 1, s1Lv - 1)] || 6;
    const cdMax = baseCd * (1 - (u.stats?.cdr || 0));
    u.skills.s1.cdMax = cdMax;
    u.skills.s1.cd = cdMax;
  }

  if (!dealErupt || !u.alive) return true;

  const def = tdDef().skills.s1;
  const head = u.tdSegs?.[0] ? { x: u.tdSegs[0].x, y: u.tdSegs[0].y } : Cs(u.pos);
  const rad = Nh(def, 'exitRadius', s1Lv) || 2.9;
  const base = Nh(def, 'exitDmg', s1Lv) + (u.stats?.ap || 0) * (Nh(def, 'apRatio', s1Lv) || 0.85);
  const critMult = Nh(def, 'critMult', s1Lv) || 1.6;
  const dmg = base * critMult;
  const knock = Nh(def, 'knockup', s1Lv) || 0.65;
  const aoStacks = tdDef().passive.values.aoeStacks || 1;

  eu(sim, u, 'cast_s1', 0.28, false);
  ds(sim, 'thunderdragon_emerge', head, u.team, { unitId: u.id, radius: rad });

  const hits = Pr(sim, head, rad, ia(u.team));
  let lockHero = null;
  let lockScore = 1e9;
  for (let i = 0; i < hits.length; i++) {
    const target = hits[i];
    if (!tdIsCombatEnemy(u, target)) continue;
    // 必暴击魔法伤害 + 小范围击飞
    zh(sim, u, target, dmg, 'magic', 's1', true);
    if (target.alive) {
      yS(sim, target, knock, u);
      tdAddConductive(sim, u, target, aoStacks);
      if (tdIsHero(target)) {
        const sc = Math.hypot(target.pos.x - head.x, target.pos.y - head.y) + (target.hp / Math.max(1, target.stats?.maxHp || 1)) * 2.2;
        if (sc < lockScore) {
          lockScore = sc;
          lockHero = target;
        }
      }
    }
  }
  if (lockHero) {
    // 隐藏连招优化：1 技能破土顶飞敌方英雄后，短窗口内释放站立 2 技能会自动锁定该目标
    u.h._tdEmergeLock = { targetId: lockHero.id, until: sim.state.time + 1.45 };
  }
  return true;
}

function tdApplyShockBuff(sim, caster, lv, dur) {
  const def = tdDef().skills.s2;
  const interval = Nh(def, 'shockInterval', lv) || 0.5;
  const shockDmg = Nh(def, 'shockDmg', lv) + (caster.stats?.ap || 0) * (Nh(def, 'shockAp', lv) || 0.63);
  const shockRadius = Nh(def, 'shockRadius', lv) || 1.7;
  const aoeStacks = tdDef().passive.values.aoeStacks || 1;

  caster.h._tdShockState = {
    tickAcc: interval * 0.9, // 施放瞬间很快打出第一段雷电
    interval,
    dmg: shockDmg,
    radius: shockRadius,
    stacks: aoeStacks,
  };

  Wn(sim, caster, 'thunderdragon_s2_shock', {
    duration: dur,
    sourceId: caster.id,
    key: 'thunderdragon_s2_shock',
    merge: 'replace',
    onExpire(s, u) {
      u.h._tdShockState = null;
      tdSyncWallPhase(s, u);
    },
  });
  tdSyncWallPhase(sim, caster);
  tdPulseShock(sim, caster, shockDmg, aoeStacks, shockRadius, false);
}

function tdRestoreManaChunk(u, amount) {
  if (!u || !u.alive || amount <= 0) return 0;
  const maxM = u.stats?.maxMana || 0;
  const before = u.mana || 0;
  u.mana = Math.min(maxM, before + amount);
  return u.mana - before;
}

function tdLaunchArcBlade(sim, caster, dir, lv) {
  const def = tdDef().skills.s2;
  const pv = tdDef().passive.values;
  const range = def.cast.range || 12.5;
  const speed = Nh(def, 'bladeSpeed', lv) || 26;
  const retSpeed = Nh(def, 'bladeReturnSpeed', lv) || 24;
  const dmg = Nh(def, 'bladeDmg', lv) + (caster.stats?.ap || 0) * (Nh(def, 'bladeAp', lv) || 1.275);
  const retDmg = Nh(def, 'bladeReturnDmg', lv) + (caster.stats?.ap || 0) * (Nh(def, 'bladeReturnAp', lv) || 0.63);
  const manaTotal =
    (Nh(def, 'manaRestoreTotal', lv) || 240) +
    (caster.stats?.maxMana || 520) * (Nh(def, 'manaRestorePct', lv) || 0.07);
  const foe = ia(caster.team);

  // 非钻地 2 技能从尾巴射出（不强行扭转龙头朝向）
  const tail = caster.tdSegs?.[3];
  const origin = tail ? { x: tail.x, y: tail.y } : Cs(caster.pos);
  eu(sim, caster, 'cast_s2', 0.25, false);
  ds(sim, 'thunderdragon_arc_cast', origin, caster.team, { unitId: caster.id, dir: { x: dir.x, y: dir.y } });

  let turnedToBoomerang = false;
  const piercedOut = new Set();

  my(sim, {
    owner: caster,
    visual: 'thunderdragon_arc_blade',
    from: origin,
    dir: { x: dir.x, y: dir.y },
    speed,
    range,
    radius: 0.95,
    pierce: true,
    filter: foe,
    onHit(s, p, u) {
      if (turnedToBoomerang) return true;
      if (!tdIsHero(u)) {
        if (piercedOut.has(u.id)) return false;
        piercedOut.add(u.id);
        zh(s, caster, u, dmg * 0.65, 'magic', 's2');
        if (u.alive) tdAddConductive(s, caster, u, pv.aoeStacks || 1);
        return false;
      }

      // 命中敌方英雄：高额伤害 + 单体 8 层导电 + 变为回旋标飞回自身并持续回复大量蓝量
      turnedToBoomerang = true;
      zh(s, caster, u, dmg, 'magic', 's2');
      if (u.alive) tdAddConductive(s, caster, u, pv.singleStacks || 8);

      const retFrom = { x: p.pos.x, y: p.pos.y };
      ds(s, 'thunderdragon_arc_return', retFrom, caster.team, { unitId: caster.id, targetId: u.id, reward: true });

      const distBack = Math.max(2, Math.hypot(caster.pos.x - retFrom.x, caster.pos.y - retFrom.y));
      const estDur = Math.max(0.35, Math.min(2.6, distBack / Math.max(8, retSpeed)));
      const manaPerSec = manaTotal / estDur;

      if (caster.alive) {
        caster.h._tdManaBoomerang = {
          remaining: manaTotal,
          rate: manaPerSec,
          caught: false,
        };
        Wn(s, caster, 'thunderdragon_s2_mana', {
          duration: estDur + 0.8,
          value: manaTotal,
          sourceId: caster.id,
          key: 'thunderdragon_s2_mana',
          merge: 'replace',
        });
      }

      const retHitIds = new Set([u.id]);
      let lastPos = { x: retFrom.x, y: retFrom.y };

      const backProj = FW(s, {
        owner: caster,
        target: caster,
        tdSegIdx: 3,
        visual: 'thunderdragon_arc_boomerang',
        from: retFrom,
        speed: retSpeed,
        radius: 0.95,
        onHit(s2) {
          if (caster.h?._tdManaBoomerang && !caster.h._tdManaBoomerang.caught) {
            const left = Math.max(0, caster.h._tdManaBoomerang.remaining);
            if (left > 0) tdRestoreManaChunk(caster, left);
            caster.h._tdManaBoomerang.remaining = 0;
            caster.h._tdManaBoomerang.caught = true;
          }
          Va(s2, caster, 'thunderdragon_s2_mana');
          const catchPt = caster.tdSegs?.[3] ? { x: caster.tdSegs[3].x, y: caster.tdSegs[3].y } : Cs(caster.pos);
          ds(s2, 'thunderdragon_arc_return', catchPt, caster.team, { unitId: caster.id, catch: true });
          return true;
        },
        onEnd(s2) {
          if (caster.h?._tdManaBoomerang && !caster.h._tdManaBoomerang.caught) {
            const left = Math.max(0, caster.h._tdManaBoomerang.remaining);
            if (left > 0) tdRestoreManaChunk(caster, left);
            caster.h._tdManaBoomerang.remaining = 0;
            caster.h._tdManaBoomerang.caught = true;
          }
          Va(s2, caster, 'thunderdragon_s2_mana');
        },
      });
      // FW 归来途中对穿过的其余敌人造成回旋电刃伤害与群体 1 层导电，并持续恢复蓝量
      backProj._tdReturnLoop = true;
      const origOnEnd = backProj.onEnd;
      caster.h._tdActiveBoomerangs = caster.h._tdActiveBoomerangs || [];
      caster.h._tdActiveBoomerangs.push({
        proj: backProj,
        hitIds: retHitIds,
        lastPos,
        dmg: retDmg,
        aoeStacks: pv.aoeStacks || 1,
        origOnEnd,
      });
      return true;
    },
  });
}

function tdSpawnMiniDragons(sim, caster, ultLv) {
  const def = tdDef();
  const uDef = def.skills.ult;
  const s2Def = def.skills.s2;
  const count = Nh(uDef, 'count', ultLv) || 2;
  const ratio = Nh(uDef, 'ratio', ultLv) || 0.4;
  const s2Lv = Math.max(1, caster.skills?.s2?.level || 1);
  const ownerShockDmg = Nh(s2Def, 'shockDmg', s2Lv) + (caster.stats?.ap || 0) * (Nh(s2Def, 'shockAp', s2Lv) || 0.63);
  const miniShockDmg = ownerShockDmg * ratio;
  const miniMaxMana = Math.max(80, (caster.stats?.maxMana || 520) * ratio);
  const miniSpeed = Math.max(2.1, (caster.stats?.moveSpeed || 5.95) * ratio);
  const drainFlat = Nh(uDef, 'miniManaDrainFlat', ultLv) || 24;
  const drainPct = Nh(uDef, 'miniManaDrainPct', ultLv) || 0.035;
  const miniDrainPerSec = drainFlat + miniMaxMana * drainPct;
  const shockInterval = Nh(s2Def, 'shockInterval', s2Lv) || 0.5;
  const shockRadius = (Nh(s2Def, 'shockRadius', s2Lv) || 1.7) * 0.72;
  const aoeStacks = def.passive.values.aoeStacks || 1;
  const half = sim.map?.half || 75;

  ds(sim, 'thunderdragon_ult_summon', Cs(caster.pos), caster.team, { unitId: caster.id, count });

  const spawned = [];
  for (let i = 0; i < count; i++) {
    const ang = caster.facing + ((i / count) * oe + 0.35);
    const sx = Math.max(-half + 2, Math.min(half - 2, caster.pos.x + Math.cos(ang) * 2.1));
    const sy = Math.max(-half + 2, Math.min(half - 2, caster.pos.y + Math.sin(ang) * 2.1));

    const mini = createSummonUnit(
      sim,
      caster,
      { x: sx, y: sy },
      {
        radius: 0.28,
        maxHp: Math.max(400, Math.round((caster.stats?.maxHp || 13600) * ratio)),
        ad: (caster.stats?.ad || 170) * ratio,
        armor: 60,
        mr: 60,
        attackSpeed: 0.9,
        attackRange: 1.5,
        moveSpeed: miniSpeed,
        facing: ang,
        minionType: 'thunderdragon',
        summon: {
          ownerId: caster.id,
          modelId: 'thunderdragon',
          tdMini: true,
          scale: 0.4 * 0.8625, // 精确为本体 0.8625 倍（75% 长度）模型的 40%
          noHpBar: true,
          noRing: true,
          ignoreWalls: true,
          expiresAt: sim.state.time + 22,
          maxLife: 22,
          shockTickAcc: i * 0.08,
          dirtAcc: i * 0.09,
          lockTargetId: -1,
          step(s, m, dt) {
            if (!m.alive) return;
            // 蓝量持续消耗，归零时消散死亡
            m.mana = Math.max(0, (m.mana || 0) - miniDrainPerSec * dt);
            if (m.mana <= 0.01) {
              ds(s, 'thunderdragon_mini_despawn', Cs(m.pos), m.team, { unitId: m.id });
              nj(s, m);
              return;
            }
            // 常驻引雷 2 技能伤害（每 0.5 秒）
            m.summon.shockTickAcc = (m.summon.shockTickAcc || 0) + dt;
            if (m.summon.shockTickAcc >= shockInterval) {
              m.summon.shockTickAcc -= shockInterval;
              tdPulseShock(s, m, miniShockDmg, aoeStacks, shockRadius, true);
            }
            // 小独龙钻地周边持续翻涌泥土
            m.summon.dirtAcc = (m.summon.dirtAcc || 0) + dt;
            if (m.summon.dirtAcc >= 0.26) {
              m.summon.dirtAcc = 0;
              const pts = m.tdSegs ? m.tdSegs.map((sg) => ({ x: sg.x, y: sg.y })) : [{ x: m.pos.x, y: m.pos.y }];
              ds(s, 'thunderdragon_burrow_trail', Cs(m.pos), m.team, { unitId: m.id, mini: true, pts });
            }

            // 寻找范围敌人，尽量分散锁定不同敌人，优先追击敌方英雄
            const siblings = [];
            for (let k = 0; k < s.units.length; k++) {
              const other = s.units[k];
              if (other && other.alive && other.summon?.tdMini && other.summon.ownerId === caster.id && other.id !== m.id) {
                siblings.push(other);
              }
            }

            const prevLock = m.summon.lockTargetId >= 0 ? s.byId.get(m.summon.lockTargetId) : null;
            let bestTarget = null;
            let bestScore = -1e9;
            const searchRange = 30;
            for (let k = 0; k < s.units.length; k++) {
              const cand = s.units[k];
              if (!tdIsCombatEnemy(caster, cand)) continue;
              const d = Math.hypot(cand.pos.x - m.pos.x, cand.pos.y - m.pos.y);
              if (d > searchRange && !tdIsHero(cand)) continue;
              let taken = 0;
              for (let j = 0; j < siblings.length; j++) {
                if (siblings[j].summon.lockTargetId === cand.id) taken++;
              }
              let score = (tdIsHero(cand) ? 260 : 90) - d * 6 - taken * 220;
              if (prevLock && prevLock.id === cand.id && d < 12) score += 28;
              if (score > bestScore) {
                bestScore = score;
                bestTarget = cand;
              }
            }

            let goalX = caster.pos.x;
            let goalY = caster.pos.y;
            if (bestTarget) {
              m.summon.lockTargetId = bestTarget.id;
              goalX = bestTarget.pos.x;
              goalY = bestTarget.pos.y;
            } else {
              m.summon.lockTargetId = -1;
              const foeCore = s.units.find((u) => u.alive && u.team !== caster.team && u.kind === 'core');
              if (foeCore) {
                goalX = foeCore.pos.x;
                goalY = foeCore.pos.y;
              }
            }

            const dx = goalX - m.pos.x;
            const dy = goalY - m.pos.y;
            const dist = Math.hypot(dx, dy);
            const sp = Math.max(2.0, m.stats?.moveSpeed || miniSpeed);
            const safeDt = Math.max(0.001, dt);
            m.prevPos.x = m.pos.x;
            m.prevPos.y = m.pos.y;
            m.prevFacing = m.facing || 0;
            // 小独龙采用与本体同源的防抖阻尼角速度转向 + 贴身蛇形穿行，绝不原地抽搐打转
            let want = m.facing || 0;
            if (dist > 0.72) {
              want = Math.atan2(dy, dx);
            } else {
              // 贴近目标时沿平滑蛇形圆弧绕过继续游走，保持四节小龙优美甩尾形态
              const side = (m.id & 1) === 0 ? 1 : -1;
              want = (dist > 0.08 ? Math.atan2(dy, dx) : m.facing || 0) + side * 0.95;
            }
            let diff = tdWrapAng(want - (m.facing || 0));
            const absDiff = Math.abs(diff);
            if (absDiff > 2.25) {
              const lockSign = m.summon._tdTurnLock || (diff >= 0 ? 1 : -1);
              m.summon._tdTurnLock = lockSign;
              if (diff * lockSign < 0) diff += lockSign * oe;
            } else if (absDiff < 1.15) {
              m.summon._tdTurnLock = 0;
            }
            const maxRate = 4.6;
            const desiredVel = Math.max(-maxRate, Math.min(maxRate, diff * 6.5));
            const curVel = m.summon._tdAngVel || 0;
            const nextVel = curVel + (desiredVel - curVel) * (1 - Math.exp(-14 * safeDt));
            m.summon._tdAngVel = nextVel;
            let stepAng = nextVel * safeDt;
            if (Math.abs(stepAng) > Math.abs(diff) && absDiff < 2.25) stepAng = diff;
            m.facing = (m.facing || 0) + stepAng;
            const turnSlow = 1 - 0.32 * Math.min(1, Math.abs(diff) / Math.PI);
            const nx = Math.cos(m.facing);
            const ny = Math.sin(m.facing);
            const stepD = sp * turnSlow * safeDt;
            m.pos.x = Math.max(-half + 1, Math.min(half - 1, m.pos.x + nx * stepD));
            m.pos.y = Math.max(-half + 1, Math.min(half - 1, m.pos.y + ny * stepD));
            m.anim = 'move';
            tdUpdateSegs(s, m, dt, true);
          },
        },
      },
    );

    mini.stats.maxMana = miniMaxMana;
    if (mini.rt?.base) mini.rt.base.maxMana = miniMaxMana;
    mini.mana = miniMaxMana;
    mini.rt.moveSpeed = miniSpeed;
    mini.stats.moveSpeed = miniSpeed;
    mini.invulnerable = true;
    tdInitSegs(mini, true);
    Wn(sim, mini, 'thunderdragon_mini_burrow', {
      duration: 1 / 0,
      sourceId: caster.id,
      key: 'thunderdragon_mini_burrow',
      merge: 'replace',
    });
    sim.units.push(mini);
    if (sim.byId) sim.byId.set(mini.id, mini);
    spawned.push(mini);
  }
  if (sim.grid) sim.grid.rebuild(sim.units);
  return spawned;
}

// ── 骨架姿态映射：按 2-2-3-3 拆分为四块独立龙躯，并在三处间隙驱动可扭动接肢软组织 ──
const _tdP2 = new Float32Array(3);
const _tdQ2 = new Float32Array(4);
const _tdS2 = new Float32Array(3);
const _tdQInv = new Float32Array(4);
const _tdTmp = new Float32Array(3);
const _tdQIk = new Float32Array(4);
const _tdQClip = new Float32Array(4);
const _tdQOut = new Float32Array(4);
// 零 GC 模块级四节工作缓冲
const _tdPx = new Float32Array(4);
const _tdPz = new Float32Array(4);
const _tdPy = new Float32Array(4);
const _tdPb = new Float32Array(4);
const _tdFx = new Float32Array(4);
const _tdFz = new Float32Array(4);
const _tdYaw = new Float32Array(4);
const _tdPitch = new Float32Array(4);
const _tdRoll = new Float32Array(4);
// 三节尾段（143 / 149 / 155）实时曲尾缓冲
const _tdTailXs = new Float32Array(3);
const _tdTailZs = new Float32Array(3);
const _tdTailYs = new Float32Array(3);
const _tdTailBones = [143, 149, 155];
const _tdTailOffs = [0.32, -0.02, -0.34];
// 接肢贝塞尔曲线采样点（4点 -> 3段软组织）
const _tdBzX = new Float32Array(4);
const _tdBzY = new Float32Array(4);
const _tdBzZ = new Float32Array(4);
// 四块躯干的后端接口偏移、前端接口偏移与接口骨骼索引（模型局部空间）
const _tdRearOff = [0.46, 0.44, 0.58, 0.0];
const _tdFrontOff = [0.0, 0.58, 0.72, 0.56];
const _tdConnRearBone = [61, 95, 135];
const _tdConnFrontBone = [67, 101, 143];
const _tdConnRearSink = [0.47, 0.52, 0.44];
const _tdConnFrontSink = [0.54, 0.51, 0.4];

function tdQMul(a, b, out) {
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

function tdQRot(q, x, y, z, out) {
  const qx = q[0],
    qy = q[1],
    qz = q[2],
    qw = q[3];
  const tx = 2 * (qy * z - qz * y);
  const ty = 2 * (qz * x - qx * z);
  const tz = 2 * (qx * y - qy * x);
  out[0] = x + qw * tx + (qy * tz - qz * ty);
  out[1] = y + qw * ty + (qz * tx - qx * tz);
  out[2] = z + qw * tz + (qx * ty - qy * tx);
}

function tdQuatYXZ(ry, rx, roll, out) {
  const cy = Math.cos(ry * 0.5),
    sy = Math.sin(ry * 0.5);
  const cx = Math.cos(rx * 0.5),
    sx = Math.sin(rx * 0.5);
  const cz = Math.cos(roll * 0.5),
    sz = Math.sin(roll * 0.5);
  // Q = Ry * Rx * Rz
  const qyx = cy * sx,
    qyy = sy * cx,
    qyz = -sy * sx,
    qyw = cy * cx;
  out[0] = qyx * cz + qyy * sz;
  out[1] = qyy * cz - qyx * sz;
  out[2] = qyw * sz + qyz * cz;
  out[3] = qyw * cz - qyz * sz;
}

function tdPlaceBone(R, loc, j, tx, ty, tz, ry, rx, roll, keepClipRot = false) {
  const o = j * 3;
  R.t[o] = tx - loc[o];
  R.t[o + 1] = ty - loc[o + 1];
  R.t[o + 2] = tz - loc[o + 2];
  tdQuatYXZ(ry, rx, roll, _tdQIk);
  const q4 = j * 4;
  if (keepClipRot) {
    _tdQClip[0] = R.q[q4];
    _tdQClip[1] = R.q[q4 + 1];
    _tdQClip[2] = R.q[q4 + 2];
    _tdQClip[3] = R.q[q4 + 3];
    tdQMul(_tdQIk, _tdQClip, _tdQOut);
    R.q[q4] = _tdQOut[0];
    R.q[q4 + 1] = _tdQOut[1];
    R.q[q4 + 2] = _tdQOut[2];
    R.q[q4 + 3] = _tdQOut[3];
  } else {
    R.q[q4] = _tdQIk[0];
    R.q[q4 + 1] = _tdQIk[1];
    R.q[q4 + 2] = _tdQIk[2];
    R.q[q4 + 3] = _tdQIk[3];
  }
}

function applyThunderdragonPose(R, rig, state, out) {
  if (!R || !rig || rig.count < 164) return;
  const segs = state.tdSegs;
  const t = state.time || 0;

  if (state.tdShock) {
    out.glow = Math.max(out.glow || 1, 2.3 + 0.5 * Math.sin(t * 16));
    out.tint = Math.max(out.tint || 0, 0.32 + 0.12 * Math.sin(t * 20));
    out.tintColor = 0x2fd8ff;
  } else if (state.tdBurrowed) {
    out.glow = Math.max(out.glow || 1, 1.55);
  }

  if (!segs || segs.length !== 4 || state.anim === 'dead') return;

  const usc = Math.max(0.05, state.tdUnitScale || 1);
  const ux = state.tdUnitX || 0;
  const uz = state.tdUnitZ || 0;
  const uyaw = state.tdUnitYaw || 0;
  const alpha = state.tdAlpha == null ? 1 : Math.max(0, Math.min(1, state.tdAlpha));
  const rdt = Math.min(0.05, Math.max(0.001, state.tdDt || 0.016));
  const isMini = !!state.tdMini;
  const cy = Math.cos(uyaw);
  const sy = Math.sin(uyaw);
  const inBurrowClip = state.clip === 'accelL';

  // 渲染帧世界坐标低通滤波（零 GC Float32Array）：彻底消除 30Hz 模拟步与 60/120Hz 渲染帧转弯时的相位抖动
  let sm = state._tdSm;
  let needSnap = false;
  if (!sm) {
    sm = state._tdSm = new Float32Array(16); // [x, z, b, yaw] × 4
    needSnap = true;
  } else {
    const h0 = segs[0];
    const hx = (h0.prevX ?? h0.x) + (h0.x - (h0.prevX ?? h0.x)) * alpha;
    const hz = (h0.prevY ?? h0.y) + (h0.y - (h0.prevY ?? h0.y)) * alpha;
    if (Math.hypot(hx - sm[0], hz - sm[1]) > (isMini ? 3.0 : 5.5)) needSnap = true;
  }
  const kPos = needSnap ? 1 : 1 - Math.exp(-32 * rdt);
  const kSegPos = needSnap ? 1 : 1 - Math.exp(-24 * rdt);
  const kB = needSnap ? 1 : 1 - Math.exp(-20 * rdt);

  evalChainFK(rig, R, [0, 1, 2], _tdP2, _tdQ2, _tdS2);
  _tdQInv[0] = -_tdQ2[0];
  _tdQInv[1] = -_tdQ2[1];
  _tdQInv[2] = -_tdQ2[2];
  _tdQInv[3] = _tdQ2[3];
  const invSx = 1 / Math.max(0.1, _tdS2[0]);
  const invSz = 1 / Math.max(0.1, _tdS2[2]);

  // 1) 将四节平滑后的世界坐标转换到体枢局部空间
  for (let i = 0; i < 4; i++) {
    const s = segs[i];
    const tx = (s.prevX ?? s.x) + (s.x - (s.prevX ?? s.x)) * alpha;
    const tz = (s.prevY ?? s.y) + (s.y - (s.prevY ?? s.y)) * alpha;
    const tb = (s.prevBurrow ?? s.burrow ?? 0) + ((s.burrow || 0) - (s.prevBurrow ?? s.burrow ?? 0)) * alpha;
    const off = i * 4;
    const kp = i === 0 ? kPos : kSegPos;
    const sx = needSnap ? tx : sm[off] + (tx - sm[off]) * kp;
    const sz = needSnap ? tz : sm[off + 1] + (tz - sm[off + 1]) * kp;
    const sb = needSnap ? tb : sm[off + 2] + (tb - sm[off + 2]) * kB;
    sm[off] = sx;
    sm[off + 1] = sz;
    sm[off + 2] = sb;

    const wx = (sx - ux) / usc;
    const wz = (sz - uz) / usc;
    const mx = cy * wx - sy * wz - _tdP2[0];
    const mz = sy * wx + cy * wz - _tdP2[2];
    tdQRot(_tdQInv, mx, 0, mz, _tdTmp);
    _tdPx[i] = _tdTmp[0] * invSx;
    _tdPz[i] = _tdTmp[2] * invSz;
    // 小独龙保持略浅的潜地高度（0.58），让四节龙躯与三处扭动软组织在地表游弋时清晰可见
    _tdPb[i] = Math.max(0, Math.min(1, isMini ? sb * 0.58 : sb));
    _tdPy[i] = -_tdPb[i] * (i === 0 ? 0.52 : i === 3 ? 0.36 : 0.52);
  }

  // 2) 计算四块各自的防抖动链式 IK 切线朝向、钻地俯仰与波动横滚
  const kYaw = needSnap ? 1 : 1 - Math.exp(-18 * rdt);
  _tdFx[0] = 0;
  _tdFz[0] = 1;
  _tdYaw[0] = 0;
  sm[3] = 0;
  for (let i = 1; i < 4; i++) {
    const dx = _tdPx[i - 1] - _tdPx[i];
    const dz = _tdPz[i - 1] - _tdPz[i];
    const len = Math.hypot(dx, dz);
    const rawYaw = len > 0.05 ? Math.atan2(dx, dz) : sm[i * 4 + 3];
    const prevY = sm[i * 4 + 3];
    const diffY = tdWrapAng(rawYaw - prevY);
    const smoothY = needSnap ? rawYaw : prevY + diffY * kYaw;
    sm[i * 4 + 3] = smoothY;
    _tdYaw[i] = smoothY;
    _tdFx[i] = Math.sin(smoothY);
    _tdFz[i] = Math.cos(smoothY);
  }
  const moveFactor = Math.min(1, (state.speed || 0) / 4.5);
  const shockRoll = state.tdShock ? 0.14 : 0.045 * moveFactor;
  for (let i = 0; i < 4; i++) {
    const b = _tdPb[i];
    let rx = 0;
    if (!isMini && b > 0.03 && b < 0.96) {
      rx += Math.sin(b * Math.PI) * (state.tdBurrowed ? 0.42 : -0.34);
    }
    if (i > 0) {
      const dy = _tdPy[i - 1] - _tdPy[i];
      const dh = Math.hypot(_tdPx[i - 1] - _tdPx[i], _tdPz[i - 1] - _tdPz[i]);
      if (dh > 0.1) rx += -Math.atan2(dy, dh) * 0.65;
    }
    _tdPitch[i] = rx;
    _tdRoll[i] = Math.sin(t * 10.5 - i * 0.95) * shockRoll;
  }

  const loc = rig.local;
  // 融合编辑器原生动画高度：钻地态用 accelL 的精确下潜深度按每节 burrow 依次入地；
  // 地面态保留 walk/attack/chant 的原生起伏并在破土过渡期平滑抬起
  const boneY = (j, b, fallbackSink) => {
    const clipDy = R.t[j * 3 + 1];
    if (inBurrowClip) {
      return loc[j * 3 + 1] + clipDy * b;
    }
    return loc[j * 3 + 1] + clipDy * (1 - b) - fallbackSink * b;
  };

  // ── 块 0：头（2 节：龙首 3 + 尖角 162 + 躯干_1 61） ─────────────────────────
  {
    const px = _tdPx[0],
      pz = _tdPz[0],
      b = _tdPb[0],
      fx = _tdFx[0],
      fz = _tdFz[0],
      ry = _tdYaw[0],
      rx = _tdPitch[0],
      roll = _tdRoll[0];
    // 仅攻击/施法/吟唱时叠加头部片段旋转，行走转向时由平滑 IK 主导避免头部与片段打架抖动
    const keepHeadClip =
      state.anim === 'attack' ||
      state.anim === 'cast_s1' ||
      state.anim === 'cast_s2' ||
      state.anim === 'cast_ult' ||
      state.anim === 'channel';
    const lungeZ = state.anim === 'attack' ? Math.max(-0.25, Math.min(0.65, R.t[3 * 3 + 2])) : 0;
    const hx = px + fx * (0.16 + lungeZ);
    const hz = pz + fz * (0.16 + lungeZ);
    const hy = boneY(3, b, 0.52);
    const hornY = boneY(162, b, 0.52);
    tdPlaceBone(R, loc, 3, hx, hy, hz, ry, rx, roll, keepHeadClip);
    tdPlaceBone(R, loc, 162, hx, hornY, hz, ry, rx, roll, keepHeadClip);
    tdPlaceBone(R, loc, 61, px - fx * 0.28, boneY(61, b, 0.47), pz - fz * 0.28, ry, rx * 0.85, roll * 0.85, false);
  }

  // ── 块 1：胸（2 节：前爪躯干_2 67 + 躯干_3 95） ──────────────────────────────
  {
    const px = _tdPx[1],
      pz = _tdPz[1],
      b = _tdPb[1],
      fx = _tdFx[1],
      fz = _tdFz[1],
      ry = _tdYaw[1],
      rx = _tdPitch[1],
      roll = _tdRoll[1];
    tdPlaceBone(R, loc, 67, px + fx * 0.18, boneY(67, b, 0.54), pz + fz * 0.18, ry, rx, roll, false);
    tdPlaceBone(R, loc, 95, px - fx * 0.27, boneY(95, b, 0.52), pz - fz * 0.27, ry, rx, roll * 0.9, false);
  }

  // ── 块 2：腹（3 节：后爪躯干_4 101 + 躯干_5 129 + 躯干_6 135） ──────────────
  {
    const px = _tdPx[2],
      pz = _tdPz[2],
      b = _tdPb[2],
      fx = _tdFx[2],
      fz = _tdFz[2],
      ry = _tdYaw[2],
      rx = _tdPitch[2],
      roll = _tdRoll[2];
    tdPlaceBone(R, loc, 101, px + fx * 0.36, boneY(101, b, 0.51), pz + fz * 0.36, ry, rx, roll, false);
    tdPlaceBone(R, loc, 129, px - fx * 0.06, boneY(129, b, 0.47), pz - fz * 0.06, ry, rx, roll * 0.92, false);
    tdPlaceBone(R, loc, 135, px - fx * 0.45, boneY(135, b, 0.44), pz - fz * 0.45, ry, rx * 0.9, roll * 0.85, false);
  }

  // ── 块 3：尾（3 节：尾节_7 143 + 尾节_8 149 + 尾节_9 155，带自然尾摆） ───────
  {
    const px = _tdPx[3],
      pz = _tdPz[3],
      b = _tdPb[3],
      fx = _tdFx[3],
      fz = _tdFz[3],
      rxVec = fz,
      rzVec = -fx,
      baseRx = _tdPitch[3],
      whipAmp = (state.tdShock ? 0.09 : 0.036 + 0.045 * moveFactor) * (1 - b * 0.35);
    const tailSinks = [0.4, 0.35, 0.31];
    for (let k = 0; k < 3; k++) {
      const j = _tdTailBones[k];
      const off = _tdTailOffs[k];
      const sway = k === 0 ? 0 : Math.sin(t * 8.5 - 2.4 - k * 0.85) * whipAmp * k;
      _tdTailXs[k] = px + fx * off + rxVec * sway;
      _tdTailZs[k] = pz + fz * off + rzVec * sway;
      _tdTailYs[k] = boneY(j, b, tailSinks[k]);
    }
    for (let k = 0; k < 3; k++) {
      const j = _tdTailBones[k];
      const kPrev = Math.max(0, k - 1);
      const kNext = Math.min(2, k + 1);
      const tdx = _tdTailXs[kPrev] - _tdTailXs[kNext];
      const tdz = _tdTailZs[kPrev] - _tdTailZs[kNext];
      const ry = tdx * tdx + tdz * tdz > 1e-4 ? Math.atan2(tdx, tdz) : _tdYaw[3];
      tdPlaceBone(
        R,
        loc,
        j,
        _tdTailXs[k],
        _tdTailYs[k],
        _tdTailZs[k],
        ry,
        baseRx * (1 - k * 0.15),
        _tdRoll[3] + Math.sin(t * 10.5 - 2.6 - k * 0.5) * shockRoll * 0.5,
        false,
      );
    }
  }

  // ── 三处接肢软组织（头↔胸、胸↔腹、腹↔尾）：沿三次贝塞尔曲线弯曲 + 随转弯轴向扭转 ──
  const connBase = rig.tdConnBase;
  if (connBase >= 0 && rig.count >= connBase + 9) {
    for (let g = 0; g < 3; g++) {
      const aRear = _tdRearOff[g];
      const bFront = _tdFrontOff[g + 1];
      const ax = _tdPx[g] - _tdFx[g] * aRear;
      const az = _tdPz[g] - _tdFz[g] * aRear;
      const ay = boneY(_tdConnRearBone[g], _tdPb[g], _tdConnRearSink[g]);

      const bx = _tdPx[g + 1] + _tdFx[g + 1] * bFront;
      const bz = _tdPz[g + 1] + _tdFz[g + 1] * bFront;
      const by = boneY(_tdConnFrontBone[g], _tdPb[g + 1], _tdConnFrontSink[g]);

      const chord = Math.hypot(bx - ax, by - ay, bz - az);
      const handle = Math.min(0.42, chord * 0.34);

      // P0=前端块尾部接口，P1沿前端块后向延伸，P2沿后端块前向延伸，P3=后端块头部接口
      const p1x = ax - _tdFx[g] * handle;
      const p1y = ay;
      const p1z = az - _tdFz[g] * handle;
      const p2x = bx + _tdFx[g + 1] * handle;
      const p2y = by;
      const p2z = bz + _tdFz[g + 1] * handle;

      for (let s = 0; s <= 3; s++) {
        const u = s / 3;
        const iv = 1 - u;
        const b0 = iv * iv * iv;
        const b1 = 3 * iv * iv * u;
        const b2 = 3 * iv * u * u;
        const b3 = u * u * u;
        _tdBzX[s] = b0 * ax + b1 * p1x + b2 * p2x + b3 * bx;
        _tdBzY[s] = b0 * ay + b1 * p1y + b2 * p2y + b3 * by;
        _tdBzZ[s] = b0 * az + b1 * p1z + b2 * p2z + b3 * bz;
      }

      // 弯曲角越大，接肢软组织的扭转角（roll twist）越明显，呈现真实的扭动拉扯感
      let yawDiff = _tdYaw[g + 1] - _tdYaw[g];
      yawDiff -= Math.round(yawDiff / oe) * oe;
      const twistTotal = yawDiff * 0.85 + Math.sin(t * 7.5 - g * 1.4) * (0.28 + 0.25 * moveFactor);

      for (let k = 0; k < 3; k++) {
        const j = connBase + g * 3 + k;
        const mx = (_tdBzX[k] + _tdBzX[k + 1]) * 0.5;
        const my = (_tdBzY[k] + _tdBzY[k + 1]) * 0.5;
        const mz = (_tdBzZ[k] + _tdBzZ[k + 1]) * 0.5;
        // +Z 朝向前段
        const dx = _tdBzX[k] - _tdBzX[k + 1];
        const dy = _tdBzY[k] - _tdBzY[k + 1];
        const dz = _tdBzZ[k] - _tdBzZ[k + 1];
        const lenH = Math.hypot(dx, dz);
        const segLen = Math.hypot(dx, dy, dz);
        const ry = lenH > 1e-4 ? Math.atan2(dx, dz) : _tdYaw[g];
        const rx = segLen > 1e-4 ? -Math.atan2(dy, Math.max(1e-4, lenH)) : 0;
        const uMid = (k + 0.5) / 3;
        const roll =
          _tdRoll[g] * (1 - uMid) + _tdRoll[g + 1] * uMid + Math.sin(uMid * Math.PI) * twistTotal;
        tdPlaceBone(R, loc, j, mx, my, mz, ry, rx, roll, false);
        const o3 = j * 3;
        // 弹性软组织拉伸时收细、压缩时鼓起，支持盘曲折叠
        const zScale = Math.max(0.08, segLen * 1.16);
        const radialSquash = Math.max(0.7, Math.min(1.28, Math.sqrt(0.32 / Math.max(0.14, segLen))));
        R.s[o3] = radialSquash;
        R.s[o3 + 1] = radialSquash;
        R.s[o3 + 2] = zScale;
      }
    }
  }

  // ── 分节受击泛红（按伤害强度写入每根骨的 R.r 通道，仅被击中的那一节变红）──
  const boneSeg = rig.tdBoneSeg;
  if (boneSeg && R.r) {
    const r0 = segs[0].hitRed || 0;
    const r1 = segs[1].hitRed || 0;
    const r2 = segs[2].hitRed || 0;
    const r3 = segs[3].hitRed || 0;
    if (r0 > 0.002 || r1 > 0.002 || r2 > 0.002 || r3 > 0.002) {
      for (let j = 0; j < rig.count; j++) {
        const sg = boneSeg[j];
        if (sg === 0) R.r[j] = r0;
        else if (sg === 1) R.r[j] = r1;
        else if (sg === 2) R.r[j] = r2;
        else if (sg === 3) R.r[j] = r3;
        else if (sg === 4) R.r[j] = Math.max(r0, r1) * 0.72;
        else if (sg === 5) R.r[j] = Math.max(r1, r2) * 0.72;
        else if (sg === 6) R.r[j] = Math.max(r2, r3) * 0.72;
      }
    }
  }
}

registerHero({
  id: 'thunderdragon',
  data: {
    id: 'thunderdragon',
    name: '电光独龙',
    title: '噬地雷龙',
    role: 'assassin',
    roleName: '刺客',
    lane: 'jungle',
    laneText: '打野',
    laneSub: '中路',
    difficulty: 3,
    lore: '潜伏在深层地壳电缆旁的四节噬地雷龙，长躯一旦露出草丛就会暴露踪迹，却能缩头入地、穿墙引雷并召来整群小电龙群殴。',
    tips: '对线可用一技能潜地让头部免疫爆发伤害，并用二技能电弧光刃回旋回蓝消耗；切入时潜地接二技能穿墙突袭并持续导电，破土瞬间在头部打出小范围击飞和必暴击收割；团战提前引导大招召唤多条钻地小电龙探视野并分散追杀后排。',
    attackType: 'melee',
    radius: 0.62,
    palette: { primary: '#2fd8ff', secondary: '#10284c', accent: '#ffe14d', glow: '#7cf4ff' },
    look: { silhouette: 'quadruped', weapon: 'horn', aura: 'lightning' },
    base: {
      hp: 8750,
      mana: 520,
      ad: 170,
      armor: 78,
      mr: 48,
      attackSpeed: 0.9,
      moveSpeed: 5.95,
      attackRange: 2.65,
      hpRegen: 28,
      manaRegen: 4.5,
    },
    growth: { hp: 742, mana: 110, ad: 11, armor: 14, mr: 6, attackSpeedPct: 0.018 },
    basicAttack: { windup: 0.3, damageType: 'magic' },
    passive: {
      name: '四节龙躯',
      brief: '四节共享高额生命与带动运动，头伤+40%/尾伤-40%，胸腹尾免控减速',
      tags: ['buff', 'defense'],
      desc:
        '电光独龙拥有头、胸、腹、尾四节独立带动运动的身体与四条共享血量条（总血量约270%）。移动或钻地时由头依次带动胸、腹、尾；即使掉头，躯干与尾部也会暴露受击（长身体露在草丛外会暴露视野）。头部受伤害+40%，尾部受伤害-40%，胸、腹、尾免疫所有控制与减速效果。',
      values: {
        headDmgMult: 1.4,
        tailDmgMult: 0.6,
        atkStacks: 4,
        singleStacks: 8,
        aoeStacks: 1,
        condDur: 6,
        condCutPerStack: 0.01,
        condMax: 100,
      },
    },
    skills: {
      s1: {
        slot: 's1',
        name: '憋气潜地',
        brief: '0.15秒缩头入地获得不可选中与高移速，破土头部击飞并必暴击',
        tags: ['dash', 'control', 'burst'],
        recastBuff: 'thunderdragon_burrow',
        cast: { type: 'self', radius: 2.9 },
        recastCast: { type: 'self', radius: 2.9 },
        castTime: 0.12,
        cooldown: [7, 6.4, 5.8, 5.2, 4.6, 4],
        manaCost: [50, 55, 60, 65, 70, 75],
        maxLevel: 6,
        values: {
          diveDur: 0.15,
          hastePct: [0.2, 0.24, 0.28, 0.32, 0.36, 0.4],
          manaPerSec: [56, 64, 72, 80, 88, 96],
          manaMaxPct: 0.04,
          exitDmg: [215, 280, 345, 410, 475, 540],
          apRatio: 0.85,
          critMult: 1.6,
          knockup: 0.65,
          exitRadius: 2.9,
        },
        desc:
          '消耗蓝量并在 {diveDur} 秒内从头部开始依次进入钻地状态。期间不可选中、不可普攻、可自由移动且移速提升 {hastePct%}，但每秒持续消耗 {manaPerSec}(+{manaMaxPct%}最大蓝量) 点蓝量；可手动再次点击取消或空蓝自动破土。破土而出时在头部位置引发小范围击飞并造成 {exitDmg}(+{apRatio%}法强) 点必暴击魔法伤害。',
      },
      s2: {
        slot: 's2',
        name: '引雷角',
        brief: '被动叠导电削减护盾；钻地态浑身引雷穿墙，非钻地态从尾巴射出回蓝光刃',
        tags: ['burst', 'dot', 'buff'],
        cast: { type: 'direction', range: 12.5, width: 1.8 },
        castTime: 0.15,
        cooldown: [6, 5.6, 5.2, 4.8, 4.4, 4],
        manaCost: [45, 50, 55, 60, 65, 70],
        maxLevel: 6,
        values: {
          shockDur: 4.0,
          shockInterval: 0.5,
          shockDmg: [135, 175, 215, 255, 295, 335],
          shockAp: 0.63,
          shockRadius: 1.7,
          bladeDmg: [230, 290, 350, 410, 470, 530],
          bladeAp: 1.275,
          bladeReturnDmg: [115, 145, 175, 205, 235, 265],
          bladeReturnAp: 0.63,
          bladeSpeed: 26,
          bladeReturnSpeed: 24,
          manaRestoreTotal: [180, 220, 260, 300, 340, 380],
          manaRestorePct: 0.07,
        },
        desc:
          '被动：普攻(4层)与技能(单体8层/群体1层)施加持续6秒的导电，每层使目标获得护盾量减少1%。主动：头部处于钻地时浑身爆发高压雷电并可穿过墙体最多 {shockDur} 秒，对身体上的敌人每 {shockInterval} 秒造成 {shockDmg}(+{shockAp%}法强) 点魔法伤害（退出钻地即取消）；非钻地时从尾部射出高压电弧光刃造成 {bladeDmg}(+{bladeAp%}法强) 点魔法伤害，命中敌方英雄化作回旋标飞回尾部，持续恢复总计 {manaRestoreTotal}(+{manaRestorePct%}最大蓝量) 点蓝量。',
      },
      ult: {
        slot: 'ult',
        name: '龙王归来',
        brief: '引导1秒召唤多条永久钻地的小电龙，常驻引雷自动追击不同敌人',
        tags: ['burst', 'dot', 'channel'],
        cast: { type: 'self', radius: 14 },
        castTime: 1.0,
        cooldown: [66, 58, 50],
        manaCost: [110, 125, 140],
        maxLevel: 3,
        values: {
          castSec: 1.0,
          count: [2, 3, 4],
          ratio: 0.4,
          sameTargetCut: 0.5,
          miniManaDrainFlat: [22, 25, 28],
          miniManaDrainPct: 0.035,
        },
        desc:
          '花费 {castSec} 秒呼唤地底同类，召唤 {count} 条小电龙（40%体型、伤害、最大蓝量与移速）。小独龙常驻钻地、无血条且无法被击中，并持续激活2技能引雷状态直到蓝量耗尽；它们会分散锁定附近不同敌人并紧随脚下，额外小独龙对同一单位造成的伤害减少 {sameTargetCut%}。',
      },
    },
  },

  builds: [
    {
      name: '潜地电弧刺客',
      items: ['spray_can', 'roller_shoes', 'spring_shoes', 'radio', 'ddvp_concentrate', 'baijiu', 'steel_basin', 'defibrillator'],
    },
    {
      name: '游墙雷暴穿透',
      items: ['spray_can', 'slippers', 'rain_boots', 'hotpot', 'fire_cupping', 'radio', 'baijiu', 'airbag'],
    },
    {
      name: '半肉导电缠斗',
      items: ['cushion', 'slippers', 'rain_boots', 'air_cooler', 'fire_cupping', 'steel_basin', 'ddvp_concentrate', 'suona'],
    },
  ],

  vfxPalette: { glow: TdCyan, hot: TdHot, deep: TdDeep, accent: TdGold, dark: TdDeep },
  radar: { survive: 7.4, damage: 9.1, control: 5.4, mobility: 8.6, ease: 4.2 },
  kart: { id: 'thunderdragon', name: '电光独龙', kit: 'thunderdragon', native: true },
  codex: {
    tag: '四节潜行斩杀刺客',
    quote: '钻地藏头留尾巴，引雷破盾一条龙。',
  },

  sfx: {
    lib: {
      atk_thunderdragon_swing: mkWhoosh('普攻', '独龙·雷爪挥击', 440, 210, 1850, -14, 0.14),
      atk_thunderdragon_hit: mkHit('普攻', '独龙·电弧撕咬', 390, 155, 1950, -13, 0.16, 1.9),
      cast_thunderdragon_s1: mkBoom('技能施放', '独龙·憋气潜地', 200, 68, 1250, -11, 0.22, 1.8),
      cast_thunderdragon_s2: mkWhoosh('技能施放', '独龙·引雷角触发', 620, 260, 2400, -11, 0.18),
      cast_thunderdragon_ult: mkBoom('技能施放', '独龙·龙王归来', 180, 48, 2100, -8, 0.38, 2.5),
      fx_thunderdragon_dive: mkBoom('技能特效', '独龙·憋气潜入地底', 190, 62, 1200, -11, 0.24, 1.8),
      fx_thunderdragon_emerge: mkBoom('技能特效', '独龙·暴击破土轰鸣', 220, 48, 2200, -7, 0.42, 2.7),
      // ── 处于钻地状态的持续环境底噪（闷响地压 + 地下憋气静电嗡鸣 + 细微碎土摩擦） ──
      fx_thunderdragon_burrow_state: At(
        '状态与系统',
        '独龙·钻地状态持续潜行音',
        (n) => {
          const dur = Math.max(1.2, n.dur || 4.4);
          const env = n.gain(1);
          // 缓慢呼吸感调制，营造“憋气潜伏于地底”的沉浸闷压
          n.lfo(env.gain, 1.65, 0.18, 0, dur + 0.15, 2.1);
          // 1. 地底低频土层闷压底噪
          const earthLp = n.filt('lowpass', 240, 1.15, env);
          n.ramp(earthLp.frequency, [
            [0, 210],
            [dur * 0.48, 305],
            [dur, 195],
          ]);
          n.noise({ k: 'brown', a: 0.32, h: Math.max(0.2, dur - 0.78), d: 0.46, g: 0.74, to: earthLp });
          // 2. 隔土传来的闷沉高压电流嗡鸣（独龙专属地下辨识度）
          const humLp = n.filt('lowpass', 320, 1.6, env);
          n.osc({ w: 'sine', f: 62, f1: 68, ft: dur * 0.6, a: 0.35, h: Math.max(0.2, dur - 0.8), d: 0.45, g: 0.34, vib: 14, vr: 18, vd: 0.1, to: humLp });
          n.osc({ w: 'triangle', f: 124.5, f1: 118, ft: dur, a: 0.38, h: Math.max(0.2, dur - 0.82), d: 0.44, g: 0.2, vib: 22, vr: 27, vd: 0.1, to: humLp });
          // 3. 零星的土石颗粒挤压与微弱地下静电轻响
          const grains = Math.max(4, Math.floor(dur * 2.2));
          n.scatter(grains, 0.18, Math.max(0.4, dur - 0.5), (t0, k) => {
            n.noise({
              k: 'pink',
              flt: 'bandpass',
              fc: 340 + (k % 3) * 140,
              fc1: 220,
              q: 2.6,
              t: t0,
              a: 0.03,
              d: 0.18,
              g: 0.22,
              to: env,
            });
            if (k % 2 === 0) {
              n.fm({
                w: 'sine',
                f: 420 + (k % 4) * 95,
                ratio: 2.3,
                idx: 1.4,
                idx1: 0.1,
                t: t0 + 0.04,
                a: 0.008,
                d: 0.075,
                g: 0.075,
                to: humLp,
              });
            }
          });
        },
        { loud: -16, len: 4.5, gap: 0.08, poly: 2, prio: 1, rev: 0.08, range: 18 },
      ),
      // ── 地底游动时的翻土碎石与闷电摩擦音 ──
      fx_thunderdragon_burrow_trail: At(
        '技能特效',
        '独龙·地底滑行翻土摩擦',
        (n) => {
          const lp = n.filt('lowpass', 540, 1.2);
          n.ramp(lp.frequency, [
            [0, 520],
            [0.2, 220],
          ]);
          n.noise({ k: 'brown', a: 0.015, d: 0.22, g: 0.65, to: lp });
          // 翻涌碎土颗粒声
          for (let k = 0; k < 3; k++) {
            const t0 = k * 0.055;
            n.noise({
              k: 'pink',
              flt: 'bandpass',
              fc: 760 + k * 240,
              fc1: 420,
              q: 2.4,
              t: t0,
              a: 0.006,
              d: 0.075,
              g: 0.34 - k * 0.06,
            });
          }
          // 细微闷电脉动
          n.osc({ w: 'triangle', f: 96, f1: 68, ft: 0.18, a: 0.008, d: 0.17, g: 0.28, to: lp });
        },
        { loud: -15, len: 0.24, gap: 0.26, poly: 2, prio: 1, jitter: 0.08, rev: 0.1, range: 20 },
      ),
      // ── 2技能钻地电击专属音效：地下高压线圈轰击 + 多段高频特斯拉电弧炸裂 ──
      fx_thunderdragon_shock_pulse: At(
        '技能特效',
        '独龙·钻地高压引雷电击',
        (n) => {
          const drv = n.drive(2.7);
          // 1. 地下震地高压线圈低频重击（带 42Hz 电流颤振）
          const subBus = n.gain(1, n.filt('lowpass', 390, 1.35, drv));
          n.lfo(subBus.gain, 42, 0.34, 0, 0.28, 28);
          n.osc({ w: 'triangle', f: 128, f1: 44, ft: 0.18, a: 0.002, d: 0.25, g: 0.78, to: subBus });
          n.osc({ w: 'sawtooth', f: 74, f1: 46, ft: 0.22, a: 0.003, d: 0.24, g: 0.42, to: subBus });
          // 2. 高压特斯拉连锁电弧爆裂（5 道交错不协和 FM 噼啪电花）
          const arcHp = n.filt('highpass', 950, 0.9, n.drive(2.1));
          const sparkT = [0, 0.022, 0.052, 0.092, 0.145];
          const sparkF = [1420, 960, 1780, 1140, 1560];
          for (let k = 0; k < sparkT.length; k++) {
            const t0 = sparkT[k];
            const g = 0.52 - k * 0.065;
            n.fm({
              w: 'sawtooth',
              f: sparkF[k],
              f1: sparkF[k] * 0.56,
              ft: 0.048,
              ratio: 2.71,
              idx: 4.1,
              idx1: 0.35,
              t: t0,
              a: 0.001,
              d: 0.052,
              g,
              to: arcHp,
            });
            n.noise({
              k: 'white',
              flt: 'bandpass',
              fc: 3400 + k * 680,
              fc1: 1900,
              q: 3.1,
              t: t0,
              a: 0.001,
              d: 0.032,
              g: 0.46 - k * 0.05,
              to: arcHp,
            });
          }
          // 3. 持续高压滋滋电尾扫频
          const buzzBp = n.filt('bandpass', 2400, 1.8, drv);
          n.ramp(buzzBp.frequency, [
            [0, 2650],
            [0.14, 1380],
            [0.32, 580],
          ]);
          n.osc({ w: 'sawtooth', f: 196, f1: 152, ft: 0.28, a: 0.003, d: 0.29, g: 0.38, vib: 65, vr: 52, vd: 0, to: buzzBp });
          n.osc({ w: 'sawtooth', f: 294, f1: 218, ft: 0.28, a: 0.003, d: 0.26, g: 0.26, vib: 55, vr: 64, vd: 0, to: buzzBp });
        },
        { loud: -9.5, len: 0.35, gap: 0.08, poly: 4, prio: 2, jitter: 0.06, rev: 0.2, range: 26 },
      ),
      // ── 尾部甩射高压电弧光刃 ──
      fx_thunderdragon_arc_cast: At(
        '技能特效',
        '独龙·尾部电弧光刃甩射',
        (n) => {
          const drv = n.drive(2.0);
          // 甩尾鞭击瞬态 + 高压电流裂空
          n.osc({ w: 'sawtooth', f: 980, f1: 260, ft: 0.14, a: 0.002, d: 0.19, g: 0.56, to: drv });
          n.fm({ w: 'triangle', f: 1320, f1: 540, ft: 0.16, ratio: 2.25, idx: 2.8, idx1: 0.25, a: 0.001, d: 0.18, g: 0.44, to: drv });
          n.noise({ k: 'white', flt: 'bandpass', fc: 3900, fc1: 1450, q: 2.1, a: 0.002, d: 0.16, g: 0.58, to: drv });
        },
        { loud: -10, len: 0.22, gap: 0.05, prio: 2, jitter: 0.05, rev: 0.16 },
      ),
      // ── 电弧光刃命中非英雄单位（小兵/野怪）的利落电斩音 ──
      fx_thunderdragon_arc_hit: At(
        '技能特效',
        '独龙·电弧光刃常规命中',
        (n) => {
          const drv = n.drive(2.1);
          n.osc({ w: 'triangle', f: 620, f1: 195, ft: 0.09, a: 0.001, d: 0.13, g: 0.62, to: drv });
          n.fm({ w: 'sine', f: 1180, f1: 680, ft: 0.08, ratio: 2.5, idx: 2.6, idx1: 0.2, a: 0.001, d: 0.1, g: 0.4, to: drv });
          n.noise({ k: 'white', flt: 'bandpass', fc: 4200, fc1: 2100, q: 2.4, a: 0.001, d: 0.06, g: 0.42, to: drv });
        },
        { loud: -11.5, len: 0.16, gap: 0.04, poly: 4, prio: 2, jitter: 0.07, rev: 0.14 },
      ),
      // ── 射出闪电命中敌方英雄时的专属奖励音效：高压爆裂 + 清脆上扬电晶和弦 + 回旋充能飙升 ──
      fx_thunderdragon_arc_hit_reward: At(
        '技能特效',
        '独龙·电弧命中英雄奖励鸣响',
        (n) => {
          const drv = n.drive(1.85);
          // 1. 精准命中的瞬间高压电爆击（强确认感）
          n.osc({ w: 'triangle', f: 860, f1: 210, ft: 0.085, a: 0.001, d: 0.13, g: 0.68, to: drv });
          n.fm({ w: 'sawtooth', f: 1640, f1: 780, ft: 0.07, ratio: 2.41, idx: 3.5, idx1: 0.2, a: 0.001, d: 0.095, g: 0.48, to: drv });
          n.noise({ k: 'white', flt: 'bandpass', fc: 5400, fc1: 2400, q: 2.8, a: 0.001, d: 0.055, g: 0.52, to: drv });
          // 2. 清脆耀眼的上扬电晶奖励琶音（E5 → B5 → E6 → G#6 → B6，极具爽感）
          const notes = [659.25, 987.77, 1318.5, 1661.2, 1975.5];
          const chimeBus = n.gain(0.95);
          for (let k = 0; k < notes.length; k++) {
            const t0 = 0.014 + k * 0.032;
            const f = notes[k];
            const d = 0.26 + k * 0.04;
            n.osc({ w: 'triangle', f, t: t0, a: 0.002, d, g: 0.46 - k * 0.035, to: chimeBus });
            n.ring(f, [1, 2.0, 3.01], { t: t0, a: 0.002, d: d * 0.72, g: 0.26 - k * 0.02, to: chimeBus });
            n.fm({ w: 'sine', f: f * 2, ratio: 1.5, idx: 0.9, idx1: 0.05, t: t0, a: 0.001, d: 0.11, g: 0.16, to: chimeBus });
          }
          // 3. 回旋标启动返程与回蓝充能上扫风声
          const sweep = n.filt('bandpass', 620, 2.4, drv);
          n.ramp(sweep.frequency, [
            [0.02, 580],
            [0.28, 2450],
          ]);
          n.osc({ w: 'sine', f: 440, f1: 1320, ft: 0.26, t: 0.02, a: 0.012, d: 0.27, g: 0.34, to: sweep });
          n.noise({ k: 'pink', t: 0.02, a: 0.02, d: 0.25, g: 0.32, to: sweep });
        },
        { loud: -7.5, len: 0.48, gap: 0.06, poly: 3, prio: 3, jitter: 0.02, rev: 0.26, range: 32 },
      ),
      // ── 回旋光刃返程电弧嗡鸣 ──
      fx_thunderdragon_arc_return: At(
        '技能特效',
        '独龙·回旋光刃返程电鸣',
        (n) => {
          const t = n.drive(1.65);
          n.osc({ w: 'triangle', f: 520, f1: 980, ft: 0.24, a: 0.01, d: 0.26, g: 0.56, to: t });
          n.osc({ w: 'sine', f: 780, f1: 1240, ft: 0.2, a: 0.01, d: 0.22, g: 0.42, to: t });
        },
        { loud: -11, len: 0.28, gap: 0.06, prio: 2, rev: 0.2 },
      ),
      // ── 尾巴接住回旋电刃的回蓝充能完成提示音 ──
      fx_thunderdragon_arc_catch: At(
        '技能特效',
        '独龙·回旋电刃入尾回蓝完成',
        (n) => {
          const drv = n.drive(1.5);
          const chord = [440, 659.25, 880, 1318.5];
          for (let k = 0; k < chord.length; k++) {
            const t0 = k * 0.024;
            n.osc({ w: 'triangle', f: chord[k], t: t0, a: 0.002, d: 0.22 + k * 0.03, g: 0.36 - k * 0.04, to: drv });
            n.osc({ w: 'sine', f: chord[k] * 2, t: t0, a: 0.002, d: 0.14, g: 0.14, to: drv });
          }
          n.noise({ k: 'white', flt: 'bandpass', fc: 3200, fc1: 5200, q: 2.2, a: 0.004, d: 0.09, g: 0.24, to: drv });
        },
        { loud: -10, len: 0.34, gap: 0.06, prio: 2, jitter: 0.02, rev: 0.22 },
      ),
      fx_thunderdragon_ult_cast: At(
        '技能特效',
        '独龙·呼唤地底同类',
        (n) => {
          const t = n.drive(2.1);
          n.osc({ w: 'sawtooth', f: 95, f1: 290, ft: 0.9, a: 0.03, d: 0.96, g: 0.72, to: t });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 900, q: 2.2, a: 0.02, d: 0.9, g: 0.48, to: t });
        },
        { loud: -8, len: 0.98, gap: 0.1, prio: 3, rev: 0.28 },
      ),
      fx_thunderdragon_ult_summon: mkBoom('技能特效', '独龙·群龙钻出响应', 210, 44, 2400, -7, 0.5, 2.8),
      fx_thunderdragon_mini_despawn: mkWhoosh('技能特效', '小独龙·蓝尽消散', 260, 140, 1400, -16, 0.18),
      fx_thunderdragon_seg_immune: mkHit('技能特效', '独龙·躯尾免控电弹', 680, 320, 2400, -14, 0.12, 1.5),
    },
    atkSwing: 'atk_thunderdragon_swing',
    atkHit: 'atk_thunderdragon_hit',
    projLaunch: {
      thunderdragon_arc_blade: 'fx_thunderdragon_arc_cast',
      thunderdragon_arc_boomerang: 'fx_thunderdragon_arc_return',
    },
    projHit: {
      thunderdragon_arc_blade: 'fx_thunderdragon_arc_hit',
      thunderdragon_arc_boomerang: 'fx_thunderdragon_arc_hit',
    },
    fxMap: {
      fx_thunderdragon_dive: 'fx_thunderdragon_dive',
      fx_thunderdragon_emerge: 'fx_thunderdragon_emerge',
      fx_thunderdragon_burrow_trail: 'fx_thunderdragon_burrow_trail',
      fx_thunderdragon_shock_pulse: 'fx_thunderdragon_shock_pulse',
      fx_thunderdragon_arc_cast: 'fx_thunderdragon_arc_cast',
      fx_thunderdragon_arc_return: 'fx_thunderdragon_arc_hit_reward',
      fx_thunderdragon_ult_cast: 'fx_thunderdragon_ult_cast',
      fx_thunderdragon_ult_summon: 'fx_thunderdragon_ult_summon',
      fx_thunderdragon_mini_despawn: 'fx_thunderdragon_mini_despawn',
      fx_thunderdragon_seg_immune: 'fx_thunderdragon_seg_immune',
    },
  },

  projectiles: {
    thunderdragon_arc_blade: To({
      shape: qe.slash,
      mode: sn.slash,
      scale: [1.95, 0.5, 1.95],
      colors: () => ({ glow: TdCyan, hot: W.white, deep: TdViolet, tail: TdCyan, tail2: TdGold }),
      intensity: 2.9,
      add: 0.35,
      roll: 16,
      ribbon: $n.bolt,
      ribbonWidth: 1.55,
      halo: 0.96,
      rate: 64,
      emit(n, t, e, s, i) {
        const r = n.rnd;
        // 撕裂空气的高压锯齿电弧与炽白火花
        n.particles
          .use(Mt.bolt)
          .tint(W.white, TdCyan)
          .spawn(e + r.signed() * 0.45, s + r.signed() * 0.2, i + r.signed() * 0.45, r.signed() * 4.8, r.range(0.6, 2.8), r.signed() * 4.8, 0.2, 0.44, 0.78);
        n.particles
          .use(Mt.spark)
          .tint(TdGold, TdHot)
          .spawn(e + r.signed() * 0.35, s, i + r.signed() * 0.35, r.signed() * 6.2, r.range(0.4, 3.2), r.signed() * 6.2, 0.22, 0.24, 0.04);
        if (r.next() < 0.42) {
          const a = r.next() * oe,
            d = r.range(0.85, 1.65);
          n.ribbons.trace(
            $n.bolt,
            e,
            s,
            i,
            e + Math.cos(a) * d,
            Math.max(0.18, s + r.signed() * 0.55),
            i + Math.sin(a) * d,
            0.14,
            W.white,
            TdCyan,
            r.signed() * 0.35,
          );
        }
      },
      hit(n, t, e, s, i) {
        const r = n.rnd;
        n.particles.use(Mt.hitFlash).tint(W.white, TdHot).spawn(e, s, i, 0, 0, 0, 0.2, 2.0, 2.8);
        Lr(n, e, i, 0.25, 2.0, 0.24, TdCyan, 2.8, 0.95);
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * oe + r.signed() * 0.4,
            d = r.range(1.1, 2.2);
          n.ribbons.trace($n.bolt, e, s, i, e + Math.cos(a) * d, Math.max(0.2, s + r.range(-0.3, 0.9)), i + Math.sin(a) * d, 0.18, W.white, k % 2 === 0 ? TdGold : TdCyan, r.signed() * 0.4);
        }
        U0(n, e, s, i, 10, 3.5, 7.2, W.white, TdCyan, 0.24);
        n.light(e, i, 1.1, TdHot, 7.2, 9.5, 0.18);
      },
    }),
    thunderdragon_arc_boomerang: To({
      shape: qe.slash,
      mode: sn.slash,
      scale: [1.75, 0.46, 1.75],
      colors: () => ({ glow: TdGold, hot: W.white, deep: TdCyan, tail: TdGold, tail2: TdCyan }),
      intensity: 3.1,
      add: 0.38,
      roll: -20,
      ribbon: $n.bolt,
      ribbonWidth: 1.4,
      halo: 0.92,
      rate: 68,
      emit(n, t, e, s, i) {
        const r = n.rnd;
        n.particles
          .use(Mt.bolt)
          .tint(TdGold, TdHot)
          .spawn(e + r.signed() * 0.4, s + r.signed() * 0.2, i + r.signed() * 0.4, r.signed() * 4.2, r.range(0.5, 2.6), r.signed() * 4.2, 0.2, 0.4, 0.7);
        n.particles
          .use(Mt.spark)
          .tint(W.white, TdGold)
          .spawn(e + r.signed() * 0.3, s, i + r.signed() * 0.3, r.signed() * 5.8, r.range(0.4, 2.8), r.signed() * 5.8, 0.24, 0.24, 0.04);
        if (r.next() < 0.45) {
          const a = r.next() * oe,
            d = r.range(0.75, 1.5);
          n.ribbons.trace(
            $n.bolt,
            e,
            s,
            i,
            e + Math.cos(a) * d,
            Math.max(0.2, s + r.signed() * 0.5),
            i + Math.sin(a) * d,
            0.14,
            TdGold,
            TdCyan,
            r.signed() * 0.32,
          );
        }
      },
      hit(n, t, e, s, i) {
        n.particles.use(Mt.hitFlash).tint(W.white, TdGold).spawn(e, s, i, 0, 0, 0, 0.2, 1.9, 2.7);
        U0(n, e, s, i, 10, 3.2, 6.8, TdGold, TdCyan, 0.24);
      },
    }),
  },

  fx: {
    thunderdragon_dive(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      // 头部入地：翻涌泥土坑洞 + 飞溅土块 + 棕色尘雾 + 电弧余光
      n.decals.add(Xt.burrowMound, s, i, 1.55, 1.55).params(1, 0.26).color(TdMud, 1.0, 0.92).under(TdSoilDark, 0.88);
      Lr(n, s, i, 1.35, 0.3, 0.24, TdDirt, 1.35, 0.78);
      const mud = n.particles.use(Mt.debris).tint(TdDirt, TdSoilDark);
      for (let k = 0; k < n.n(14); k++) {
        const a = (k / 14) * oe + rnd.signed() * 0.32;
        mud.spawn(
          s + Math.cos(a) * 0.28,
          0.16,
          i + Math.sin(a) * 0.28,
          Math.cos(a) * rnd.range(1.8, 4.4),
          rnd.range(2.2, 4.6),
          Math.sin(a) * rnd.range(1.8, 4.4),
          0.44,
          rnd.range(0.18, 0.3),
          0.08,
        );
      }
      const dust = n.particles.use(Mt.dust).tint(TdDust, TdMud);
      for (let k = 0; k < n.n(8); k++) {
        const a = (k / 8) * oe + rnd.signed() * 0.35;
        dust.spawn(
          s + Math.cos(a) * 0.42,
          0.22,
          i + Math.sin(a) * 0.42,
          Math.cos(a) * rnd.range(1.1, 2.4),
          rnd.range(0.7, 1.6),
          Math.sin(a) * rnd.range(1.1, 2.4),
          0.52,
          rnd.range(0.55, 0.92),
          1.25,
        );
      }
      const sp = n.particles.use(Mt.bolt).tint(TdCyan, TdDeep);
      for (let k = 0; k < n.n(4); k++) {
        const a = rnd.next() * oe;
        sp.spawn(s, 0.25, i, Math.cos(a) * 2.4, rnd.range(1.0, 2.2), Math.sin(a) * 2.4, 0.22, 0.26, 0.45);
      }
      n.light(s, i, 0.85, TdCyan, 4.6, 6.2, 0.22);
    },
    thunderdragon_emerge(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius || 2.9,
        rnd = n.rnd;
      // 头部破土：炸裂泥土块 + 棕色尘浪 + 泥坑裂纹 + 暴击雷环
      n.decals.add(Xt.burrowMound, s, i, r * 0.92, 2.1).params(1, 0.24).color(TdMud, 1.15, 0.95).under(TdSoilDark, 0.9);
      Lr(n, s, i, 0.4, r * 1.1, 0.36, TdGold, 2.5, 0.92);
      const mud = n.particles.use(Mt.debris).tint(TdDirt, TdSoilDark);
      for (let k = 0; k < n.n(18); k++) {
        const a = (k / 18) * oe + rnd.signed() * 0.28;
        mud.spawn(
          s + Math.cos(a) * 0.35,
          0.2,
          i + Math.sin(a) * 0.35,
          Math.cos(a) * rnd.range(2.6, 6.4),
          rnd.range(3.2, 6.6),
          Math.sin(a) * rnd.range(2.6, 6.4),
          0.52,
          rnd.range(0.22, 0.36),
          0.1,
        );
      }
      const dust = n.particles.use(Mt.dust).tint(TdDust, TdMud);
      for (let k = 0; k < n.n(12); k++) {
        const a = (k / 12) * oe + rnd.signed() * 0.25;
        dust.spawn(
          s + Math.cos(a) * 0.65,
          0.28,
          i + Math.sin(a) * 0.65,
          Math.cos(a) * rnd.range(1.6, 3.8),
          rnd.range(1.0, 2.4),
          Math.sin(a) * rnd.range(1.6, 3.8),
          0.6,
          rnd.range(0.7, 1.15),
          1.6,
        );
      }
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.36)
        .at(s, 0.45, i)
        .vel(0, 3.2, 0)
        .scale(0.6, r * 1.05)
        .color(TdCyan, 2.4, 0.88)
        .fade(0.02, 0.46);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * oe + rnd.signed() * 0.2;
        n.glow
          .spawn(qe.spike, sn.core, 0.34)
          .at(s + Math.cos(a) * 0.6, 0.35, i + Math.sin(a) * 0.6)
          .rot(0.42, -a, 0)
          .scale(0.42, 1.45)
          .color(k % 2 === 0 ? TdGold : TdCyan, 2.3, 0.88)
          .fade(0.02, 0.48);
      }
      const b = n.particles.use(Mt.bolt).tint(TdGold, TdCyan);
      for (let k = 0; k < n.n(8); k++) {
        const a = (k / 8) * oe;
        b.spawn(s, 0.55, i, Math.cos(a) * rnd.range(3.2, 6.2), rnd.range(1.6, 4.2), Math.sin(a) * rnd.range(3.2, 6.2), 0.3, 0.42, 0.8);
      }
      U0(n, s, 0.65, i, 12, 3.2, 7.0, TdGold, TdCyan, 0.34);
      n.light(s, i, 1.3, TdGold, 8.2, 11.0, 0.32);
      n.shake(0.32, s, i);
    },
    thunderdragon_burrow_trail(n, t) {
      const rnd = n.rnd;
      const sc = t.mini ? 0.48 : 1;
      // 单节依次钻入/破土时的专属泥土飞溅
      if (t.burst === 'dive' || t.burst === 'emerge') {
        const s = t.pos.x,
          i = t.pos.y,
          isOut = t.burst === 'emerge',
          segSc = t.segIdx === 3 ? 0.78 : t.segIdx === 2 ? 0.9 : 1.0;
        n.decals
          .add(Xt.burrowMound, s, i, 1.15 * segSc, 1.15)
          .rot(rnd.next() * oe)
          .params(1, 0.28)
          .color(TdMud, 1.0, 0.9)
          .under(TdSoilDark, 0.85);
        const mud = n.particles.use(Mt.debris).tint(TdDirt, TdSoilDark);
        const cnt = n.n(isOut ? 10 : 8);
        for (let k = 0; k < cnt; k++) {
          const a = (k / Math.max(1, cnt)) * oe + rnd.signed() * 0.35;
          mud.spawn(
            s + Math.cos(a) * 0.22 * segSc,
            0.14,
            i + Math.sin(a) * 0.22 * segSc,
            Math.cos(a) * rnd.range(1.4, isOut ? 4.2 : 3.2) * segSc,
            rnd.range(isOut ? 2.4 : 1.6, isOut ? 4.8 : 3.4) * segSc,
            Math.sin(a) * rnd.range(1.4, isOut ? 4.2 : 3.2) * segSc,
            0.38,
            rnd.range(0.15, 0.25) * segSc,
            0.06,
          );
        }
        const dust = n.particles.use(Mt.dust).tint(TdDust, TdMud);
        for (let k = 0; k < n.n(5); k++) {
          const a = rnd.next() * oe;
          dust.spawn(
            s + Math.cos(a) * 0.3 * segSc,
            0.18,
            i + Math.sin(a) * 0.3 * segSc,
            Math.cos(a) * rnd.range(0.8, 2.0) * segSc,
            rnd.range(0.6, 1.5),
            Math.sin(a) * rnd.range(0.8, 2.0) * segSc,
            0.46,
            rnd.range(0.45, 0.78) * segSc,
            1.05 * segSc,
          );
        }
        return;
      }
      // 持续钻地状态：所有处于地下的节周围持续翻涌泥土、碎土块与低空土雾
      const pts = t.pts && t.pts.length > 0 ? t.pts : [{ x: t.pos.x, y: t.pos.y }];
      const mud = n.particles.use(Mt.debris).tint(TdDirt, TdSoilDark);
      const dust = n.particles.use(Mt.dust).tint(TdDust, TdMud);
      for (let pi = 0; pi < pts.length; pi++) {
        const pt = pts[pi];
        const segSc = sc * (pi === 3 ? 0.78 : pi === 2 ? 0.9 : 1.0);
        if (pi === 0 || rnd.next() < 0.65) {
          n.decals
            .add(Xt.burrowMound, pt.x, pt.y, 0.92 * segSc, 0.62)
            .rot(rnd.next() * oe)
            .params(1, 0.3)
            .color(TdMud, 0.95, 0.8)
            .under(TdSoilDark, 0.76);
        }
        const clods = n.n(t.mini ? 1 : 3);
        for (let k = 0; k < clods; k++) {
          const a = rnd.next() * oe;
          const rOff = rnd.range(0.24, 0.62) * segSc;
          mud.spawn(
            pt.x + Math.cos(a) * rOff,
            0.12,
            pt.y + Math.sin(a) * rOff,
            Math.cos(a) * rnd.range(0.8, 2.2) * segSc,
            rnd.range(1.1, 2.6) * segSc,
            Math.sin(a) * rnd.range(0.8, 2.2) * segSc,
            0.34,
            rnd.range(0.12, 0.2) * segSc,
            0.05,
          );
        }
        if (!t.mini || pi === 0) {
          const a = rnd.next() * oe;
          const rOff = rnd.range(0.2, 0.55) * segSc;
          dust.spawn(
            pt.x + Math.cos(a) * rOff,
            0.14,
            pt.y + Math.sin(a) * rOff,
            Math.cos(a) * rnd.range(0.4, 1.2) * segSc,
            rnd.range(0.45, 1.05),
            Math.sin(a) * rnd.range(0.4, 1.2) * segSc,
            0.42,
            rnd.range(0.38, 0.64) * segSc,
            0.88 * segSc,
          );
        }
      }
    },
    thunderdragon_shock_pulse(n, t) {
      const pts = t.pts && t.pts.length > 0 ? t.pts : [{ x: t.pos.x, y: t.pos.y }];
      const r = t.radius || 1.7;
      const mini = !!t.mini;
      const rnd = n.rnd;
      const b = n.particles.use(Mt.bolt).tint(W.white, TdCyan);
      const spk = n.particles.use(Mt.spark).tint(TdGold, TdHot);
      // 1) 沿整条龙脊串联高压折线闪电链（头↔胸↔腹↔尾），张力十足
      for (let idx = 0; idx < pts.length - 1; idx++) {
        const p0 = pts[idx],
          p1 = pts[idx + 1];
        const mx = (p0.x + p1.x) * 0.5 + rnd.signed() * (mini ? 0.26 : 0.55);
        const mz = (p0.y + p1.y) * 0.5 + rnd.signed() * (mini ? 0.26 : 0.55);
        const my0 = mini ? 0.35 : 0.65;
        const myM = (mini ? 0.62 : 1.15) + rnd.range(0, mini ? 0.22 : 0.45);
        n.ribbons.trace($n.bolt, p0.x, my0, p0.y, mx, myM, mz, 0.22, W.white, TdCyan, rnd.signed() * 0.2);
        n.ribbons.trace($n.bolt, mx, myM, mz, p1.x, my0, p1.y, 0.22, TdHot, TdGold, rnd.signed() * 0.2);
      }
      // 2) 每节向外劈出分叉高压电弧 + 冲击雷环 + 雷电尖刺 + 焦灼雷纹
      for (let idx = 0; idx < pts.length; idx++) {
        const pt = pts[idx];
        const rad = r * (mini ? 0.96 : 1.15);
        Lr(n, pt.x, pt.y, 0.24, rad, 0.26, idx === 0 ? TdGold : TdCyan, mini ? 2.1 : 3.0, 0.94);
        if (!mini && (idx === 0 || idx === 2)) {
          n.decals
            .add(Xt.coilArc, pt.x, pt.y, rad * 0.88, 0.55)
            .rot(rnd.next() * oe)
            .params(1, 0.22)
            .color(TdCyan, 2.2, 0.88)
            .under(TdDeep, 0.55);
        }
        // 高压电环跃起
        if (!mini || idx === 0) {
          n.glow
            .spawn(qe.hoop, sn.hoop, 0.24)
            .at(pt.x, mini ? 0.25 : 0.42, pt.y)
            .vel(0, mini ? 1.4 : 2.6, 0)
            .scale(0.32, rad * 0.95)
            .color(idx === 0 ? TdGold : TdCyan, mini ? 2.0 : 2.8, 0.9)
            .fade(0.02, 0.45);
        }
        // 分叉闪电束劈向周围地面与半空
        const forkCnt = mini ? 1 : 3;
        for (let f = 0; f < forkCnt; f++) {
          const a = (f / forkCnt) * oe + rnd.signed() * 0.55;
          const dist1 = rad * rnd.range(0.45, 0.72);
          const dist2 = rad * rnd.range(0.95, 1.28);
          const jx = pt.x + Math.cos(a) * dist1 + rnd.signed() * 0.35;
          const jz = pt.y + Math.sin(a) * dist1 + rnd.signed() * 0.35;
          const jy = rnd.range(mini ? 0.45 : 0.75, mini ? 0.9 : 1.55);
          const ex = pt.x + Math.cos(a + rnd.signed() * 0.3) * dist2;
          const ez = pt.y + Math.sin(a + rnd.signed() * 0.3) * dist2;
          n.ribbons.trace($n.bolt, pt.x, mini ? 0.3 : 0.55, pt.y, jx, jy, jz, 0.2, W.white, TdCyan);
          n.ribbons.trace($n.bolt, jx, jy, jz, ex, 0.12, ez, 0.2, TdHot, f === 0 ? TdGold : TdViolet);
        }
        // 节体电弧尖刺
        if (!mini) {
          const sa = rnd.next() * oe;
          n.glow
            .spawn(qe.spike, sn.core, 0.22)
            .at(pt.x + Math.cos(sa) * 0.35, 0.32, pt.y + Math.sin(sa) * 0.35)
            .rot(0.35, -sa, 0)
            .scale(0.32, 1.25)
            .color(idx === 0 ? TdGold : TdHot, 2.7, 0.92)
            .fade(0.02, 0.45);
        }
        for (let k = 0; k < n.n(mini ? 2 : 5); k++) {
          const a = rnd.next() * oe;
          b.spawn(
            pt.x + Math.cos(a) * 0.28,
            0.38,
            pt.y + Math.sin(a) * 0.28,
            Math.cos(a) * rnd.range(3.2, 6.8),
            rnd.range(1.4, 3.8),
            Math.sin(a) * rnd.range(3.2, 6.8),
            0.24,
            mini ? 0.32 : 0.52,
            0.85,
          );
          if (!mini && k < 3) {
            spk.spawn(
              pt.x,
              0.42,
              pt.y,
              Math.cos(a) * rnd.range(4.2, 8.6),
              rnd.range(1.6, 4.4),
              Math.sin(a) * rnd.range(4.2, 8.6),
              0.26,
              0.24,
              0.04,
            );
          }
        }
      }
      n.light(pts[0].x, pts[0].y, 1.15, TdHot, mini ? 5.2 : 9.6, mini ? 6.8 : 12.0, 0.22);
      if (!mini) n.shake(0.14, pts[0].x, pts[0].y);
    },
    thunderdragon_arc_cast(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        dx = t.dir ? t.dir.x : 1,
        dz = t.dir ? t.dir.y : 0,
        px = -dz,
        pz = dx,
        rnd = n.rnd;
      // 尾尖高压放电爆发：双层电磁环 + 裂空分叉电弧 + 炽白闪爆 + 爆溅火花
      Lr(n, s, i, 0.22, 2.15, 0.26, TdCyan, 2.9, 0.95);
      n.decals.add(Xt.coilArc, s, i, 1.4, 0.65).rot(Math.atan2(dz, dx)).params(1, 0.24).color(TdCyan, 2.1, 0.88).under(TdDeep, 0.55);
      n.particles.use(Mt.hitFlash).tint(W.white, TdCyan).spawn(s + dx * 0.35, 0.78, i + dz * 0.35, 0, 0, 0, 0.18, 1.65, 2.4);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.26)
        .at(s + dx * 0.55, 0.78, i + dz * 0.55)
        .scale(0.32, 1.85)
        .color(TdCyan, 2.9, 0.95)
        .fade(0.02, 0.42);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.22)
        .at(s + dx * 1.15, 0.82, i + dz * 1.15)
        .scale(0.24, 1.35)
        .color(TdGold, 2.8, 0.92)
        .fade(0.02, 0.44);
      // 5 道沿射出方向张裂的高压电弧束
      for (let k = 0; k < 5; k++) {
        const lat = (k - 2) * 0.48 + rnd.signed() * 0.2;
        const midD = rnd.range(0.95, 1.55);
        const endD = rnd.range(2.2, 3.4);
        const mx = s + dx * midD + px * lat * 0.7;
        const mz = i + dz * midD + pz * lat * 0.7;
        const my0 = 0.72 + rnd.signed() * 0.32;
        const ex = s + dx * endD + px * lat * 1.25;
        const ez = i + dz * endD + pz * lat * 1.25;
        n.ribbons.trace($n.bolt, s, 0.68, i, mx, my0, mz, 0.2, W.white, TdCyan);
        n.ribbons.trace($n.bolt, mx, my0, mz, ex, 0.55 + rnd.signed() * 0.28, ez, 0.2, TdHot, k % 2 === 0 ? TdGold : TdViolet);
      }
      const sp = n.particles.use(Mt.bolt).tint(W.white, TdCyan);
      const spk = n.particles.use(Mt.spark).tint(TdGold, TdHot);
      for (let k = 0; k < n.n(10); k++) {
        const spread = rnd.signed() * 0.75;
        const spd = rnd.range(4.5, 9.8);
        const vx = (dx + px * spread) * spd;
        const vz = (dz + pz * spread) * spd;
        sp.spawn(s, 0.72, i, vx, rnd.range(0.5, 2.8), vz, 0.24, 0.42, 0.75);
        spk.spawn(s, 0.72, i, vx * 1.15, rnd.range(0.8, 3.4), vz * 1.15, 0.26, 0.24, 0.04);
      }
      n.light(s + dx * 0.65, i + dz * 0.65, 1.1, TdHot, 8.2, 10.5, 0.24);
      n.shake(0.16, s, i);
    },
    thunderdragon_arc_return(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 0.28, 2.25, 0.28, TdGold, 3.0, 0.95);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.26)
        .at(s, 0.72, i)
        .vel(0, 2.2, 0)
        .scale(0.35, 2.0)
        .color(TdGold, 2.9, 0.94)
        .fade(0.02, 0.46);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * oe + rnd.signed() * 0.35;
        const d1 = rnd.range(0.8, 1.25);
        const d2 = rnd.range(1.6, 2.4);
        const mx = s + Math.cos(a) * d1;
        const mz = i + Math.sin(a) * d1;
        const ex = s + Math.cos(a + rnd.signed() * 0.35) * d2;
        const ez = i + Math.sin(a + rnd.signed() * 0.35) * d2;
        n.ribbons.trace($n.bolt, s, 0.75, i, mx, rnd.range(0.8, 1.45), mz, 0.22, W.white, TdGold);
        n.ribbons.trace($n.bolt, mx, rnd.range(0.8, 1.45), mz, ex, 0.35, ez, 0.22, TdGold, TdCyan);
      }
      U0(n, s, 0.78, i, 14, 3.2, 7.2, W.white, TdGold, 0.28);
      n.light(s, i, 1.05, TdGold, 8.0, 10.2, 0.24);
      n.shake(0.15, s, i);
    },
    thunderdragon_ult_cast(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 3.6, 0.4, 0.95, TdViolet, 2.4, 0.92);
      n.decals.add(Xt.rings, s, i, 3.2, 1.05).params(3, 0.22).color(TdCyan, 2.0);
      const b = n.particles.use(Mt.bolt).tint(TdHot, TdViolet);
      for (let k = 0; k < n.n(12); k++) {
        const a = (k / 12) * oe;
        b.spawn(s + Math.cos(a) * 2.6, 0.45, i + Math.sin(a) * 2.6, -Math.cos(a) * 2.6, rnd.range(1.2, 3.2), -Math.sin(a) * 2.6, 0.45, 0.42, 0.8);
      }
      n.light(s, i, 1.2, TdViolet, 8.5, 11.2, 0.95);
    },
    thunderdragon_ult_summon(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 0.5, 4.6, 0.42, TdCyan, 2.8, 0.95);
      n.decals.add(Xt.coilArc, s, i, 3.8, 2.0).params(1, 0.22).color(TdCyan, 2.0, 0.92).under(TdDeep, 0.62);
      U0(n, s, 0.8, i, 18, 4.2, 9.2, TdHot, TdViolet, 0.42);
      const sp = n.particles.use(Mt.bolt).tint(TdGold, TdCyan);
      for (let k = 0; k < n.n(10); k++) {
        const a = rnd.next() * oe;
        sp.spawn(s, 0.5, i, Math.cos(a) * rnd.range(3.5, 7.5), rnd.range(1.8, 4.5), Math.sin(a) * rnd.range(3.5, 7.5), 0.34, 0.48, 0.85);
      }
      n.light(s, i, 1.4, TdHot, 10.5, 13.5, 0.36);
      n.shake(0.36, s, i);
    },
    thunderdragon_mini_despawn(n, t) {
      const s = t.pos.x,
        i = t.pos.y;
      Lr(n, s, i, 0.2, 1.15, 0.24, TdCyan, 1.8, 0.82);
      U0(n, s, 0.45, i, 6, 1.8, 4.0, TdHot, TdDeep, 0.24);
    },
    thunderdragon_seg_immune(n, t) {
      const s = t.pos.x,
        i = t.pos.y;
      Lr(n, s, i, 0.2, 1.0, 0.2, TdGold, 1.8, 0.82);
      n.particles.use(Mt.bolt).tint(TdGold, TdCyan).spawn(s, 0.6, i, 0, 1.8, 0, 0.18, 0.32, 0.65);
    },
  },

  buffs: {
    thunderdragon_diving: {
      name: '头部潜入',
      kind: 'buff',
      icon: 's1_burrow',
      tip: () => '0.15秒内从头部开始依次潜入地底。',
    },
    thunderdragon_burrow: {
      name: '憋气潜地',
      kind: 'buff',
      icon: 's1_burrow',
      tip: (b) => `地底潜行中：不可选中、不可普攻，移速提升 ${Math.round((b.value || 0.25) * 100)}%，持续消耗基础与固定百分比最大蓝量；再次点击可破土暴击击飞。`,
      stat(d, pe) {
        pe.movePct += d.value || 0.25;
      },
    },
    thunderdragon_s2_shock: {
      name: '引雷游墙',
      kind: 'buff',
      icon: 's2_shock',
      tip: () => '全身爆发雷电，可穿过墙体并对身上敌人每0.5秒造成高额魔法伤害，退出钻地立即取消。',
    },
    thunderdragon_s2_mana: {
      name: '电弧回蓝',
      kind: 'buff',
      icon: 's2',
      tip: () => '引雷角光刃正在回旋归来，持续为自己恢复大量蓝量。',
    },
    thunderdragon_conductive: {
      name: '导电',
      kind: 'debuff',
      icon: 's2',
      tip: (b) => `已导电 ${b.stacks || 1} 层：获得护盾量减少 ${Math.min(100, b.stacks || 1)}%。`,
    },
    thunderdragon_ult_cast: {
      name: '呼唤同类',
      kind: 'buff',
      icon: 'ult',
      tip: () => '正在呼唤地底小独龙群。',
    },
    thunderdragon_mini_burrow: {
      name: '地底巡猎',
      kind: 'buff',
      icon: 'ult',
      tip: () => '小独龙常驻钻地且不可被击中，并持续触发引雷伤害直至蓝量耗尽。',
    },
  },

  icons: {
    passive: () =>
      dn(
        Rs('thunderdragon'),
        je('g', '#2fd8ff', 0.92),
        We('g', 32, 32, 24) +
          `<circle cx="14" cy="40" r="6" fill="#2fd8ff" stroke="${xe}" stroke-width="2"/>` +
          `<circle cx="24" cy="30" r="7" fill="#5ce8ff" stroke="${xe}" stroke-width="2"/>` +
          `<circle cx="37" cy="24" r="7.5" fill="#9bf5ff" stroke="${xe}" stroke-width="2"/>` +
          `<path d="M44 17L55 12L50 26Z" fill="#ffe14d" stroke="${xe}" stroke-width="2" stroke-linejoin="round"/>`,
      ),
    s1: () =>
      dn(
        Rs('thunderdragon'),
        je('g', '#2fd8ff', 0.92),
        We('g', 32, 32, 24) +
          `<path d="M16 46H48" stroke="#ffe14d" stroke-width="3" stroke-linecap="round"/>` +
          `<path d="M32 14V38M22 30L32 41L42 30" fill="none" stroke="#8ff4ff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
      ),
    s1_burrow: () =>
      dn(
        Rs('thunderdragon', true),
        je('g', '#ffe14d', 0.96),
        We('g', 32, 32, 25) +
          `<path d="M14 44H50" stroke="#2fd8ff" stroke-width="3" stroke-linecap="round"/>` +
          `<path d="M32 42V16M21 26L32 14L43 26" fill="none" stroke="#ffe14d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
      ),
    s2: () =>
      dn(
        Rs('thunderdragon'),
        je('g', '#8ff4ff', 0.95),
        We('g', 32, 32, 24) +
          `<path d="M16 42C16 22 36 14 50 18C40 28 38 40 26 48Z" fill="#2fd8ff" stroke="${xe}" stroke-width="2" stroke-linejoin="round"/>` +
          `<polygon points="33,17 24,33 32,33 28,47 42,29 34,29" fill="#ffe14d" stroke="${xe}" stroke-width="1.6" stroke-linejoin="round"/>`,
      ),
    s2_shock: () =>
      dn(
        Rs('thunderdragon', true),
        je('g', '#2fd8ff', 0.98),
        We('g', 32, 32, 25) +
          `<rect x="13" y="18" width="38" height="28" rx="6" fill="#173866" stroke="#2fd8ff" stroke-width="2.2"/>` +
          `<polygon points="35,12 21,33 31,33 26,52 45,28 34,28" fill="#ffe14d" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>`,
      ),
    ult: () =>
      dn(
        Rs('thunderdragon', true),
        je('g', '#7c6cff', 0.96),
        We('g', 32, 32, 26) +
          `<circle cx="20" cy="37" r="6" fill="#2fd8ff" stroke="${xe}" stroke-width="1.8"/>` +
          `<circle cx="44" cy="37" r="6" fill="#2fd8ff" stroke="${xe}" stroke-width="1.8"/>` +
          `<circle cx="32" cy="24" r="8" fill="#ffe14d" stroke="${xe}" stroke-width="2"/>` +
          `<path d="M14 48H50" stroke="#7cf4ff" stroke-width="2.8" stroke-linecap="round"/>`,
      ),
  },

  hud: {
    skillButton(unit, slot) {
      if (slot === 's1') {
        if (Ba(unit, 'thunderdragon_burrow') || Ba(unit, 'thunderdragon_diving')) {
          return { iconKey: 's1_burrow', tag: '破土暴击' };
        }
        return { iconKey: 's1', tag: '潜地' };
      }
      if (slot === 's2') {
        if (tdHeadBurrowed(unit)) {
          return { iconKey: 's2_shock', tag: '引雷穿墙' };
        }
        return { iconKey: 's2', tag: '电弧回蓝' };
      }
      return null;
    },
    aimCast(unit, slot, def) {
      if (slot === 's2') {
        if (tdHeadBurrowed(unit)) {
          return { type: 'self', radius: def.values.shockRadius || 1.7 };
        }
        const tail = unit.tdSegs && unit.tdSegs[3];
        if (tail) {
          return {
            ...def.cast,
            origin: { x: tail.x, y: tail.y },
            originSeg: 3,
          };
        }
      }
      return null;
    },
  },

  skillSpecs: () => ({
    s1: bi('thunderdragon', 's1', {
      roles: ['escape', 'haste', 'knockup', 'burst'],
      damage: Gi('magic', { base: 'exitDmg', ap: 'apRatio' }),
      aoeRadius: 2.9,
      selfBuffs: ['thunderdragon_burrow'],
    }),
    s2: bi('thunderdragon', 's2', {
      roles: ['poke', 'burst', 'waveclear'],
      damage: Gi('magic', { base: 'bladeDmg', ap: 'bladeAp' }),
      dodgeable: true,
    }),
    ult: bi('thunderdragon', 'ult', {
      roles: ['burst', 'waveclear'],
      delay: 1.0,
      aoeRadius: 6,
    }),
  }),
  levelOrder: ['ult', 's2', 's1'],

  hooks: {
    onSpawn(sim, u) {
      tdInitSegs(u, false);
      if (u.rt) u.rt.dbTurnRate = TD_TURN_RATE;
      u.h._tdWallPhase = false;
      u.h._tdTrailAcc = 0;
      u.h._tdBurrowLv = 1;
      u.h._tdBurrowGoal = 0;
      u.h._tdShockState = null;
      u.h._tdUltChannel = null;
      u.h._tdManaBoomerang = null;
      u.h._tdActiveBoomerangs = [];
    },
    modifyDamageTaken(sim, unit, attacker, f) {
      const hit = unit.h?._tdLastSegHit;
      const idx = hit && sim.state.time - hit.time <= 0.12 ? hit.idx : 1;
      // 头部 +40% 伤害，尾部 -40% 伤害，胸/腹 100%
      if (idx === 0) f.amount *= 1.4;
      else if (idx === 3) f.amount *= 0.6;
    },
    onBasicAttackHit(sim, unit, target) {
      const stacks = tdDef().passive.values.atkStacks || 4;
      tdAddConductive(sim, unit, target, stacks);
    },
    onTick(sim, u, dt) {
      if (!u.alive) {
        if (Ba(u, 'thunderdragon_burrow') || Ba(u, 'thunderdragon_diving')) tdExitBurrow(sim, u, false);
        u.h._tdUltChannel = null;
        u.h._tdManaBoomerang = null;
        u.h._tdShockState = null;
        u.h._tdWallPhase = false;
        u.chargeBar = null;
        return;
      }

      const burrowed = Ba(u, 'thunderdragon_burrow');
      const diving = Ba(u, 'thunderdragon_diving');
      // 保持角速度转向约束（类似屎壳郎滚球，不能原地 180° 瞬转）
      if (u.rt) u.rt.dbTurnRate = burrowed || diving ? TD_BURROW_TURN_RATE : TD_TURN_RATE;

      tdUpdateSegs(sim, u, dt, false);

      // 只要有任意一节处于地下，周围持续翻涌泥土特效
      const segs = u.tdSegs;
      if (segs && segs.length === 4) {
        const subPts = [];
        for (let si = 0; si < 4; si++) {
          if ((segs[si].burrow || 0) >= 0.35) subPts.push({ x: segs[si].x, y: segs[si].y });
        }
        if (subPts.length > 0) {
          u.h._tdTrailAcc = (u.h._tdTrailAcc || 0) + dt;
          if (u.h._tdTrailAcc >= 0.14) {
            u.h._tdTrailAcc = 0;
            ds(sim, 'thunderdragon_burrow_trail', subPts[0], u.team, { unitId: u.id, mini: false, pts: subPts });
          }
        }
      }

      // 潜地期间按「随技能等级成长的基础值 + 固定最大蓝量百分比」持续耗蓝，蓝耗尽自动破土
      if (burrowed) {
        const lv = Math.max(1, u.h._tdBurrowLv || u.skills?.s1?.level || 1);
        const defS1 = tdDef().skills.s1;
        const baseDrain = Nh(defS1, 'manaPerSec', lv) || 64;
        const maxPct = Nh(defS1, 'manaMaxPct', lv) || 0.04;
        const drain = baseDrain + (u.stats?.maxMana || 520) * maxPct;
        u.mana = Math.max(0, (u.mana || 0) - drain * dt);
        if (u.mana <= 0.5) {
          tdExitBurrow(sim, u, true);
        }
      }

      // 引雷角（钻地态）每 0.5s 沿全身造成高额雷电伤害
      if (Ba(u, 'thunderdragon_s2_shock')) {
        if (!Ba(u, 'thunderdragon_burrow') && !Ba(u, 'thunderdragon_diving')) {
          Va(sim, u, 'thunderdragon_s2_shock');
          u.h._tdShockState = null;
        } else if (u.h._tdShockState) {
          const st = u.h._tdShockState;
          st.tickAcc += dt;
          if (st.tickAcc >= st.interval) {
            st.tickAcc -= st.interval;
            tdPulseShock(sim, u, st.dmg, st.stacks, st.radius, false);
          }
        }
      }
      tdSyncWallPhase(sim, u);

      // 非钻地 2 技能回旋光刃飞行期间：持续恢复大量蓝量 + 穿行沿途敌人造成伤害
      if (u.h._tdManaBoomerang && !u.h._tdManaBoomerang.caught && Ba(u, 'thunderdragon_s2_mana')) {
        const mb = u.h._tdManaBoomerang;
        const gain = Math.min(mb.remaining, mb.rate * dt);
        if (gain > 0) {
          tdRestoreManaChunk(u, gain);
          mb.remaining -= gain;
        }
      }
      if (u.h._tdActiveBoomerangs && u.h._tdActiveBoomerangs.length > 0) {
        const foe = ia(u.team);
        for (let i = u.h._tdActiveBoomerangs.length - 1; i >= 0; i--) {
          const b = u.h._tdActiveBoomerangs[i];
          if (!b.proj || b.proj.dead) {
            u.h._tdActiveBoomerangs.splice(i, 1);
            continue;
          }
          const near = Pr(sim, b.proj.pos, 1.2, foe);
          for (let k = 0; k < near.length; k++) {
            const foeUnit = near[k];
            if (!foeUnit || b.hitIds.has(foeUnit.id) || !tdIsCombatEnemy(u, foeUnit)) continue;
            b.hitIds.add(foeUnit.id);
            zh(sim, u, foeUnit, b.dmg, 'magic', 's2');
            if (foeUnit.alive) tdAddConductive(sim, u, foeUnit, b.aoeStacks);
          }
        }
      }

      // 3 技能龙王归来：1 秒吟唱条进度与完结召唤
      if (u.h._tdUltChannel) {
        const ch = u.h._tdUltChannel;
        ch.elapsed += dt;
        const frac = Math.max(0, Math.min(1, ch.elapsed / ch.dur));
        u.chargeBar = { pct: frac, label: '呼唤同类' };
        if (ch.elapsed >= ch.dur) {
          u.h._tdUltChannel = null;
          u.chargeBar = null;
          Va(sim, u, 'thunderdragon_ult_cast');
          tdSpawnMiniDragons(sim, u, ch.lv);
        }
      } else if (u.chargeBar && u.chargeBar.label === '呼唤同类') {
        u.chargeBar = null;
      }
    },
  },

  skills: () => ({
    s1: {
      canCast(sim, caster) {
        if (Ba(caster, 'thunderdragon_diving')) return 'busy';
        return null;
      },
      cast(ctx) {
        const { sim, caster, level } = ctx;
        if (ctx.isRecast || Ba(caster, 'thunderdragon_burrow')) {
          tdExitBurrow(sim, caster, true);
          return;
        }
        const diveDur = ctx.val('diveDur') || 0.15;
        const hastePct = ctx.val('hastePct') || 0.28;
        caster.h._tdBurrowLv = level;
        caster.h._tdBurrowStartAt = sim.state.time;
        // 设为 0.24 秒防止同一帧误触取消，0.15 秒潜入完成后即可随时手动取消破土
        if (caster.skills?.s1) caster.skills.s1.cd = Math.max(0.24, diveDur + 0.08);
        ds(sim, 'thunderdragon_dive', caster.tdSegs?.[0] ? { x: caster.tdSegs[0].x, y: caster.tdSegs[0].y } : Cs(caster.pos), caster.team, {
          unitId: caster.id,
        });
        Wn(sim, caster, 'thunderdragon_diving', {
          duration: diveDur,
          sourceId: caster.id,
          key: 'thunderdragon_diving',
          merge: 'replace',
          onExpire(s, u) {
            if (!u.alive) return;
            Wn(s, u, 'thunderdragon_burrow', {
              duration: 1 / 0,
              value: hastePct,
              sourceId: u.id,
              key: 'thunderdragon_burrow',
              merge: 'replace',
            });
          },
        });
      },
    },

    s2: {
      cast(ctx) {
        const { sim, caster, dir, level } = ctx;
        if (tdHeadBurrowed(caster)) {
          if (caster.rt) caster.rt.lockUntil = sim.state.time;
          tdApplyShockBuff(sim, caster, level, ctx.val('shockDur') || 4.0);
          return;
        }
        let aimDir = dir;
        const lock = caster.h?._tdEmergeLock;
        if (lock && sim.state.time <= lock.until) {
          const lt = sim.byId?.get(lock.targetId);
          if (lt && lt.alive && !lt.rt?.untargetable) {
            const tail = caster.tdSegs?.[3] || caster.pos;
            const dx = lt.pos.x - tail.x;
            const dy = lt.pos.y - tail.y;
            const d = Math.hypot(dx, dy);
            if (d > 0.05 && d <= 13.5) {
              aimDir = { x: dx / d, y: dy / d };
              caster.h._tdEmergeLock = null;
            }
          }
        }
        tdLaunchArcBlade(sim, caster, aimDir, level);
      },
    },

    ult: {
      canCast(sim, caster) {
        if (Ba(caster, 'thunderdragon_ult_cast')) return 'busy';
        return null;
      },
      cast(ctx) {
        const { sim, caster, level } = ctx;
        const castSec = ctx.val('castSec') || 1.0;
        eu(sim, caster, 'chant', castSec, true);
        ds(sim, 'thunderdragon_ult_cast', Cs(caster.pos), caster.team, { unitId: caster.id });
        caster.h._tdUltChannel = { elapsed: 0, dur: castSec, lv: level };
        Wn(sim, caster, 'thunderdragon_ult_cast', {
          duration: castSec + 0.12,
          sourceId: caster.id,
          key: 'thunderdragon_ult_cast',
          merge: 'replace',
        });
      },
    },
  }),

  ai: (() => {
    const isLateAp = (me) => (me.stats?.ap || 0) >= 155 || (me.level >= 10 && (me.stats?.ap || 0) >= 115);
    const hasDiveMana = (me) => me.mana >= Math.max(175, (me.stats?.maxMana || 520) * 0.28);
    const canKeepShock = (me) => me.mana >= Math.max(95, (me.stats?.maxMana || 520) * 0.15);

    const aimTailBlade = (n, target) => {
      const me = n.me;
      const tail = me.tdSegs?.[3] || me.pos;
      const dx0 = target.pos.x - tail.x;
      const dy0 = target.pos.y - tail.y;
      const d0 = Math.hypot(dx0, dy0);
      if (d0 < 0.05 || d0 > 13.2) return null;
      if (uh(target) > 0.05) {
        return d0 <= 12.6 ? { dx: dx0, dy: dy0, dist: d0 } : null;
      }
      let vx = (target.pos.x - target.prevPos.x) / 0.05;
      let vy = (target.pos.y - target.prevPos.y) / 0.05;
      if (Math.hypot(vx, vy) > 12) {
        vx = 0;
        vy = 0;
      }
      const leadK = Math.max(0.65, n.prof?.aimLead ?? 0.85);
      const tFly = Math.min(0.52, d0 / 26) * leadK;
      const px = target.pos.x + vx * tFly;
      const py = target.pos.y + vy * tFly;
      const dx = px - tail.x;
      const dy = py - tail.y;
      const dist = Math.hypot(dx, dy);
      return dist > 0.05 && dist <= 12.6 ? { dx, dy, dist } : null;
    };

    const incomingThreat = (n) => {
      const me = n.me;
      const v = n.v;
      const head = me.tdSegs?.[0] || me.pos;
      for (const p of v.hostileProjectiles()) {
        if (p.targetId !== -1 && p.targetId !== me.id) continue;
        if (p.speed <= 0) continue;
        const rx = head.x - p.pos.x;
        const ry = head.y - p.pos.y;
        const along = rx * p.dir.x + ry * p.dir.y;
        if (along < -0.3 || along > Math.min(p.maxRange - p.traveled + 1.2, p.speed * 0.45)) continue;
        const lat = Math.abs(rx * p.dir.y - ry * p.dir.x);
        if (lat <= (p.radius || 0.5) + me.radius + 0.65) return true;
      }
      for (const a of v.hostileAreas()) {
        if (a.followUnitId >= 0) continue;
        const d = Math.hypot(head.x - a.pos.x, head.y - a.pos.y);
        if (d <= a.radius + me.radius + 0.45 && a.duration - a.age <= 0.65) return true;
      }
      for (const c of v.hostileCones()) {
        if (!c.pos) continue;
        const rx = head.x - c.pos.x;
        const ry = head.y - c.pos.y;
        const d = Math.hypot(rx, ry);
        const rad = c.radius || 0;
        if (d > rad + me.radius + 0.35) continue;
        if (d < 0.35 || !c.dir) return true;
        const ang = Math.atan2(Math.abs(ry * c.dir.x - rx * c.dir.y), rx * c.dir.x + ry * c.dir.y);
        if (ang <= (c.angle || 1.2) * 0.5 + 0.25) return true;
      }
      if (n.dmgRate > me.stats.maxHp * 0.13 || (n.heroesOnMe >= 2 && n.hpR < 0.75)) return true;
      return false;
    };

    const findWallEscape = (n, me) => {
      const v = n.v;
      const safe = n.safeSpot();
      const baseAng = Math.atan2(safe.y - me.pos.y, safe.x - me.pos.x);
      let best = { x: safe.x, y: safe.y };
      let bestScore = -1e9;
      const offsets = [0, 0.4, -0.4, 0.85, -0.85, 1.35, -1.35, 1.9, -1.9];
      const dists = [7.5, 10.5];
      for (let oi = 0; oi < offsets.length; oi++) {
        const ang = baseAng + offsets[oi];
        const cx = Math.cos(ang);
        const cy = Math.sin(ang);
        for (let di = 0; di < dists.length; di++) {
          const dist = dists[di];
          const px = me.pos.x + cx * dist;
          const py = me.pos.y + cy * dist;
          const pt = { x: px, y: py };
          if (!v.walkable(pt)) continue;
          if (v.enemyStructureCovering(pt, 0.4)) continue;
          let crossesWall = false;
          for (let step = 0.25; step <= 0.8; step += 0.18) {
            if (!v.walkable({ x: me.pos.x + cx * dist * step, y: me.pos.y + cy * dist * step })) {
              crossesWall = true;
              break;
            }
          }
          let minFoeD = 20;
          for (const f of n.foes) {
            const fd = Math.hypot(f.pos.x - px, f.pos.y - py);
            if (fd < minFoeD) minFoeD = fd;
          }
          const toHome = Math.hypot(safe.x - px, safe.y - py);
          // 优先穿墙逃到离敌人远且靠近安全区的落点
          let score = minFoeD * 3.0 - toHome * 0.45 + (crossesWall ? 16 : 0) - Math.abs(offsets[oi]) * 2.2;
          if (score > bestScore) {
            bestScore = score;
            best = pt;
          }
        }
      }
      return best;
    };

    const pickClusterCenter = (n, me) => {
      let bestX = me.pos.x;
      let bestY = me.pos.y;
      let bestScore = -1e9;
      for (const f of n.foes) {
        let sx = f.pos.x;
        let sy = f.pos.y;
        let cnt = 1;
        let score = 2.4 + (1 - f.hp / Math.max(1, f.stats.maxHp)) * 2.6 - Math.hypot(f.pos.x - me.pos.x, f.pos.y - me.pos.y) * 0.12;
        for (const o of n.foes) {
          if (o === f) continue;
          if (Math.hypot(o.pos.x - f.pos.x, o.pos.y - f.pos.y) <= 5.8) {
            sx += o.pos.x;
            sy += o.pos.y;
            cnt++;
            score += 3.2 + (1 - o.hp / Math.max(1, o.stats.maxHp)) * 1.6;
          }
        }
        if (score > bestScore) {
          bestScore = score;
          bestX = sx / cnt;
          bestY = sy / cnt;
        }
      }
      return { x: bestX, y: bestY };
    };

    const estEmergeDmg = (me, target) => {
      const def = tdDef().skills.s1;
      const lv = Math.max(1, me.h?._tdBurrowLv || me.skills?.s1?.level || 1);
      const raw = (Nh(def, 'exitDmg', lv) + (me.stats?.ap || 0) * (Nh(def, 'apRatio', lv) || 0.85)) * (Nh(def, 'critMult', lv) || 1.6);
      const mr = target.stats?.mr || 0;
      return raw * (600 / (600 + Math.max(0, mr)));
    };

    return {
      profile: { fleeHp: 0.23, recallHp: 0.34, engage: 0.92, initiator: true, diveBackline: 1.15, support: false },
      castMap: { cast_s1: 's1', cast_s2: 's2', chant: 'ult', cast_ult: 'ult' },
      engageReach: { slot: 's2', reach: 11.8 },
      threat: 1.0,
      combatAggro(n, t, l) {
        const me = n.me;
        if (isLateAp(me) && hasDiveMana(me) && n.hpR >= 0.34) {
          return l * (n.foes.length >= 2 ? 0.5 : 0.68);
        }
        if (!isLateAp(me) && t.stats.attackRange < 4 && wn(n, 's1') && me.mana >= 135 && n.hpR >= 0.4) {
          return l * 0.84;
        }
        return l;
      },
      preAct(n) {
        const me = n.me;
        if (me.h?._tdUltChannel || Ba(me, 'thunderdragon_ult_cast')) {
          n.label = 'td:ult-channel';
          return true;
        }
        const burrowed = tdHeadBurrowed(me);
        const late = isLateAp(me);

        // 1. 固定连招：1 技能破土顶飞敌方英雄后，瞬间接站立 2 技能（命中率拉满 + 巨额回蓝）
        const lock = me.h?._tdEmergeLock;
        if (!burrowed && lock && n.time <= lock.until && wn(n, 's2', true)) {
          let lt = null;
          for (const f of n.foesAll) {
            if (f.id === lock.targetId && f.alive) {
              lt = f;
              break;
            }
          }
          if (lt) {
            const aim = aimTailBlade(n, lt);
            if (aim) {
              n.act.castDir('s2', aim.dx, aim.dy);
              n.label = 'td:s1-s2-combo';
              return true;
            }
          }
        }

        // 2. 前期低法强：频繁用短时间钻地规避敌方关键弹道、范围技能与爆发控制
        if (!late && !burrowed && !Ba(me, 'thunderdragon_diving') && wn(n, 's1', true) && me.mana >= 95 && incomingThreat(n)) {
          n.act.castSelf('s1');
          n.label = 'td:s1-dodge';
          return true;
        }

        // 3. 钻地态决策（后期高法强无视防御塔进人堆狂电 + 破土处决 + 钻墙逃生；前期速出顶飞）
        if (burrowed) {
          const head = me.tdSegs?.[0] || me.pos;
          const burrowAge = n.time - (me.h?._tdBurrowStartAt ?? n.time);

          // 3A. 任意时期：头部范围内有可处决残血敌方英雄 -> 立刻破土必暴击处决！
          if (wn(n, 's1', true)) {
            for (const f of n.foes) {
              if (!f.alive) continue;
              const dHead = Math.hypot(f.pos.x - head.x, f.pos.y - head.y);
              if (dHead <= 2.85) {
                const dmg = estEmergeDmg(me, f);
                if (f.hp + f.shield <= dmg * 1.1 || f.hp / Math.max(1, f.stats.maxHp) <= 0.22) {
                  n.act.castSelf('s1');
                  n.label = 'td:s1-execute';
                  return true;
                }
              }
            }
          }

          if (late) {
            const needRetreat = n.hpR < 0.25 || !canKeepShock(me);
            if (needRetreat) {
              // 血量或蓝量告急：利用 2 技能穿墙机制钻过墙体到安全点再破土
              const unsafePos = !n.v.walkable(me.pos) || n.inFoeRange || (n.nearFoe !== null && n.nearFoeD < 7.8);
              if (unsafePos) {
                if (!Ba(me, 'thunderdragon_s2_shock') && wn(n, 's2', true) && me.mana >= 55) {
                  n.act.castSelf('s2');
                  n.label = 'td:s2-wall-phase';
                  return true;
                }
                const esc = findWallEscape(n, me);
                n.act.moveTo(esc.x, esc.y, true);
                n.label = 'td:wall-escape';
                return true;
              }
              if (wn(n, 's1', true)) {
                n.act.castSelf('s1');
                n.label = 'td:s1-emerge-safe';
                return true;
              }
              return true;
            }

            // 后期高法强 + 蓝量充裕：无视防御塔往英雄堆里钻地猛开 E 狂电！
            if (n.foes.length > 0) {
              if (wn(n, 's2', true) && n.nearFoeD <= 8.5) {
                n.act.castSelf('s2');
                n.label = 'td:s2-burrow-aoe';
                return true;
              }
              const center = pickClusterCenter(n, me);
              const ang = n.time * 3.1 + (me.id % 3);
              const gx = center.x + Math.cos(ang) * 1.35;
              const gy = center.y + Math.sin(ang) * 1.35;
              n.act.moveTo(gx, gy, true);
              n.label = 'td:burrow-rampage';
              return true;
            }
          } else {
            // 前期缺蓝缺伤害：不长时间遁地；靠近敌人立刻破土顶飞接 2 技能，超时或低蓝尽快出地
            if (wn(n, 's1', true) && burrowAge >= 0.32 && n.nearFoe && Math.hypot(n.nearFoe.pos.x - head.x, n.nearFoe.pos.y - head.y) <= 2.75) {
              n.act.castSelf('s1');
              n.label = 'td:s1-emerge-headbutt';
              return true;
            }
            if (wn(n, 's1', true) && (burrowAge >= 1.55 || me.mana < Math.max(85, (me.stats?.maxMana || 520) * 0.24))) {
              if (n.v.walkable(me.pos)) {
                n.act.castSelf('s1');
                n.label = 'td:s1-emerge-early';
                return true;
              }
            }
            if (n.nearFoe && n.nearFoeD <= 5.8 && n.hpR >= 0.34 && !n.inFoeRange) {
              n.act.moveTo(n.nearFoe.pos.x, n.nearFoe.pos.y, true);
              n.label = 'td:early-headbutt-dive';
              return true;
            }
          }
        }
        return false;
      },
      fight(n, t, { me, dist }) {
        const burrowed = tdHeadBurrowed(me);
        const late = isLateAp(me);
        if (wn(n, 'ult') && (n.foes.length >= 2 || (dist <= 11.5 && t.hp / Math.max(1, t.stats.maxHp) < 0.78))) {
          n.act.castSelf('ult');
          return true;
        }
        if (burrowed) {
          if (wn(n, 's2', true) && dist <= 8.2 && (late || me.mana >= 130)) {
            n.act.castSelf('s2');
            return true;
          }
          if (dist <= 2.8 && wn(n, 's1', true) && (!late || !Ba(me, 'thunderdragon_s2_shock'))) {
            n.act.castSelf('s1');
            return true;
          }
          return false;
        }
        // 非钻地：优先高命中预判甩尾 2 技能（回旋标命中英雄同时提供高额伤害与巨额回蓝）
        if (wn(n, 's2')) {
          const aim = aimTailBlade(n, t);
          if (aim) {
            n.act.castDir('s2', aim.dx, aim.dy);
            return true;
          }
        }
        // 后期高法强 + 足够蓝量：直接钻地冲英雄堆开电
        if (late && wn(n, 's1', true) && hasDiveMana(me) && n.hpR >= 0.34 && dist <= 10.5) {
          n.act.castSelf('s1');
          return true;
        }
        // 前期对抗近战英雄：频繁使用 1 技能潜地->破土顶撞连招打高额必暴击伤害
        if (!late && wn(n, 's1') && me.mana >= 130 && n.hpR >= 0.34) {
          const vsMelee = t.stats.attackRange < 4 && dist <= 5.8;
          const gapClose = dist > 3.5 && dist <= 7.8 && me.mana >= 165;
          if (vsMelee || gapClose || uh(t) > 0.15) {
            n.act.castSelf('s1');
            return true;
          }
        }
        return false;
      },
      lethal(n, t, { me, dist }) {
        if (tdHeadBurrowed(me) && dist <= 2.9 && wn(n, 's1', true)) {
          n.act.castSelf('s1');
          return true;
        }
        if (!tdHeadBurrowed(me) && wn(n, 's2', true)) {
          const aim = aimTailBlade(n, t);
          if (aim) {
            n.act.castDir('s2', aim.dx, aim.dy);
            return true;
          }
        }
        if (wn(n, 'ult') && dist <= 12 && n.foes.length >= 1) {
          n.act.castSelf('ult');
          return true;
        }
        return false;
      },
      poke(n, t, { me }) {
        // 站立 2 技能命中英雄可回巨额蓝量，低蓝时反而更积极用 2 技能远程精准消耗
        if (!tdHeadBurrowed(me) && wn(n, 's2')) {
          const aim = aimTailBlade(n, t);
          if (aim) {
            n.act.castDir('s2', aim.dx, aim.dy);
            return true;
          }
        }
        return false;
      },
      clear(n, list, isJungle, { me, minCnt, canCast, first }) {
        if (tdHeadBurrowed(me) || !canCast('s2')) return false;
        const tail = me.tdSegs?.[3] || me.pos;
        // 优先穿过最多小兵的直线方向甩出 2 技能电刃清兵
        if (!isJungle && list.length >= 2) {
          let bestDx = 0;
          let bestDy = 0;
          let bestHit = 0;
          for (let i = 0; i < list.length; i++) {
            const m = list[i];
            const dx = m.pos.x - tail.x;
            const dy = m.pos.y - tail.y;
            const d = Math.hypot(dx, dy);
            if (d < 0.2 || d > 12.2) continue;
            const nx = dx / d;
            const ny = dy / d;
            let hit = 0;
            for (let j = 0; j < list.length; j++) {
              const o = list[j];
              const rx = o.pos.x - tail.x;
              const ry = o.pos.y - tail.y;
              const along = rx * nx + ry * ny;
              if (along >= 0 && along <= 12.4 && Math.abs(rx * ny - ry * nx) <= 1.1 + (o.radius || 0.45)) hit++;
            }
            if (hit > bestHit) {
              bestHit = hit;
              bestDx = dx;
              bestDy = dy;
            }
          }
          if (bestHit >= Math.min(2, minCnt)) {
            n.act.castDir('s2', bestDx, bestDy);
            return true;
          }
        }
        if (list.length >= minCnt && Dd(list, 2.2, Bt) >= minCnt && ye(tail, Bt) <= 12) {
          const dx = Bt.x - tail.x;
          const dy = Bt.y - tail.y;
          if (Math.hypot(dx, dy) > 0.05) {
            n.act.castDir('s2', dx, dy);
            return true;
          }
        }
        if (isJungle && first && ye(tail, first.pos) <= 11.5) {
          const dx = first.pos.x - tail.x;
          const dy = first.pos.y - tail.y;
          if (Math.hypot(dx, dy) > 0.05) {
            n.act.castDir('s2', dx, dy);
            return true;
          }
        }
        return false;
      },
      flee(n, tx, ty, { me: ctxMe, nearFoe, threatened } = {}) {
        const me = ctxMe || n.me;
        if (!me) return false;
        if (!tdHeadBurrowed(me) && wn(n, 's1', true) && threatened && me.mana >= 80) {
          n.act.castSelf('s1');
          return true;
        }
        if (tdHeadBurrowed(me) && threatened) {
          if (!Ba(me, 'thunderdragon_s2_shock') && wn(n, 's2', true) && me.mana >= 55) {
            n.act.castSelf('s2');
            return true;
          }
          const esc = findWallEscape(n, me);
          n.act.moveTo(esc.x, esc.y, true);
          return true;
        }
        if (tdHeadBurrowed(me) && (!nearFoe || ye(me.pos, nearFoe.pos) > 7.5) && n.v.walkable(me.pos) && wn(n, 's1', true)) {
          n.act.castSelf('s1');
          return true;
        }
        return false;
      },
    };
  })(),

  renderSync(Q, D, O, dtPole) {
    const segs = Q.tdSegs;
    D.tdSegs = segs || null;
    D.tdMini = false;
    O.tdSegs = segs || null;
    O.tdMini = false;
    O.tdAlpha = D.tdAlpha ?? 1;
    O.tdDt = dtPole || 0.016;
    O.tdUnitX = D.x;
    O.tdUnitZ = D.z;
    O.tdUnitYaw = D.yaw;
    O.tdUnitScale = D.scale * (1 + 0.42 * (D.giantT ?? 0)) * (D.scaleMul ?? 1);
    O.tdBurrowed = !!(
      Q.buffs &&
      Q.buffs.some((bf) => bf.id === 'thunderdragon_burrow' || bf.id === 'thunderdragon_diving')
    );
    O.tdShock = !!(Q.buffs && Q.buffs.some((bf) => bf.id === 'thunderdragon_s2_shock'));
    O.tdAnyExposed = tdAnySegExposed(Q);
  },

  pose: {
    override(R, I, out, rig, resetPose, playByName) {
      // 潜地态（含钻地静止、潜地游墙、大招小独龙）使用编辑器自带的 accelL 钻地动画
      if (I.tdBurrowed && I.anim !== 'dead' && I.anim !== 'channel' && I.anim !== 'cast_ult') {
        const speedMul = I.tdShock ? 1.25 : 1.0;
        if (playByName && playByName(R, 'accelL', (I.time || 0) * speedMul, true)) {
          I.clip = 'accelL';
          return true;
        }
      }
      return false;
    },
    pickMoveClip(I, pick) {
      // 地面行走强制使用 walk（编辑器里 accelS/M/L 是不同深度的潜地游动，地面常态不能误播）
      const c = pick('walk', 'idle');
      return c ? { key: 'walk', clip: c } : null;
    },
    post: (R, I, out, rig) => applyThunderdragonPose(R, rig, I, out),
    always: (R, I, out, rig) => applyThunderdragonPose(R, rig, I, out),
  },
});
