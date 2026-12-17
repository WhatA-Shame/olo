// bighead.js — 漂浮大脑袋（调皮的魔丸 · 超远程迫击炮法师）
// 完全基于单文件解耦架子实现：基础数值、小卖部批发价、四档素质吐痰、漂浮猛蹦、全图雷霆大痰、特效、音效、图标、界面和电脑打法全在一处。
import { aiKit, fxKit, registerHero, sfxKit, simKit, specKit, svgKit } from '../hero-registry.js';

const { At, mkHit, mkWhoosh, mkChime, mkBoom, mkSquish } = sfxKit;
const { W, Lt, oe, Lr, U0, qe, sn, Xt, Mt } = fxKit;
const { Rs, dn, je, We, xe } = svgKit;
const { bi, ze, Gi, Nh, Se } = specKit;
const { _o, zh, ds, my, fW, Wn, Va, Ba, Dh, tr, Pr, ia, Cs, eu, Hl } = simKit;
const { se, ye, e5, wn, x0, $s, _s, Cl, Kd, Bt, Dd, uh, D3, S1, xo } = aiKit;

const BhClearHot = Lt(0xf4fbfc);
const BhClear = Lt(0xb8dce2);
const BhLightHot = Lt(0xf2f2b0);
const BhLight = Lt(0xd4d968);
const BhThick = Lt(0x8e9c1e);
const BhThickHot = Lt(0xdde368);
const BhThickBright = Lt(0xb8c738);
const BhThickDeep = Lt(0x3f470b);
const BhFloat = Lt(0x88f0ff);
const BhAccent = Lt(0xffe14d);
const BhUltHot = Lt(0xfff070);
const BhUltGlow = Lt(0xa0b022);
const BhUltDeep = Lt(0x394209);
const BhSnack = Lt(0xff9b3d);
const BhDark = Lt(0x2c223d);

function bhMaxHeat() {
  return Se.bighead?.passive?.values?.maxHeat ?? 70;
}

function bhDiscountRate(unit) {
  const pv = Se.bighead?.passive?.values || { discountMin: 0.08, discountMax: 0.4 };
  const lv = Math.max(1, Math.min(15, unit?.level || 1));
  return pv.discountMin + ((lv - 1) / 14) * (pv.discountMax - pv.discountMin);
}

function bhGetHeat(unit) {
  return Math.max(0, Math.min(bhMaxHeat(), unit.h?._bhHeat || 0));
}

function bhSyncHeatBuff(sim, unit) {
  const raw = Math.max(0, Math.min(bhMaxHeat(), unit.h._bhHeat || 0));
  unit.h._bhHeat = raw;
  const stacks = Math.floor(raw);
  const cur = Dh(unit, 'bighead_heat');
  if (stacks > 0) {
    if (cur) {
      cur.stacks = stacks;
      cur.value = stacks;
      cur.timeLeft = 1 / 0;
    } else {
      Wn(sim, unit, 'bighead_heat', {
        duration: 1 / 0,
        stacks,
        maxStacks: bhMaxHeat(),
        value: stacks,
        sourceId: unit.id,
        key: 'bighead_heat',
        merge: 'replace',
      });
    }
  } else if (cur) {
    Va(sim, unit, 'bighead_heat');
  }
}

function bhAddHeat(sim, unit, delta) {
  unit.h._bhHeat = Math.max(0, Math.min(bhMaxHeat(), (unit.h._bhHeat || 0) + delta));
  bhSyncHeatBuff(sim, unit);
}

function bhSetHeat(sim, unit, val) {
  unit.h._bhHeat = Math.max(0, Math.min(bhMaxHeat(), val));
  bhSyncHeatBuff(sim, unit);
}

function bhIsHardCc(unit) {
  const rt = unit.rt;
  return !!(rt && (rt.stunned || rt.silenced || rt.airborne));
}

function bhSkillBaseDmg(unit, slot, lv) {
  const def = Se.bighead.skills[slot];
  const safeLv = Math.max(1, Math.min(def.maxLevel || 6, lv || 1));
  const base = Nh(def, 'damage', safeLv);
  const apR = Nh(def, 'apRatio', safeLv);
  return base + (unit.stats?.ap || 0) * apR;
}

function bhIsHeroUnit(u) {
  return u.kind === 'hero' || !!u.isHeroClone;
}

function bhFireClearSaliva(sim, caster, dir, lv, isPassive = false) {
  const def = Se.bighead.skills.s1;
  const safeLv = Math.max(1, lv || 1);
  const baseRange = Nh(def, 'baseRange', safeLv);
  const range = baseRange * Nh(def, 'clearRangePct', safeLv);
  const speed = Nh(def, 'speed', safeLv);
  const dmg = bhSkillBaseDmg(caster, 's1', safeLv) * Nh(def, 'clearDmgPct', safeLv);
  const foe = ia(caster.team);

  if (!isPassive) {
    caster.h._bhSpitRecoil = 0.7;
    caster.facing = Math.atan2(dir.y, dir.x);
    eu(sim, caster, 'cast_s1', 0.2, false);
  }
  ds(sim, 'bighead_spit_clear', Cs(caster.pos), caster.team, { unitId: caster.id, dir: { x: dir.x, y: dir.y } });

  my(sim, {
    owner: caster,
    visual: 'bighead_saliva_clear',
    from: Cs(caster.pos),
    dir: { x: dir.x, y: dir.y },
    speed,
    range,
    radius: 0.62,
    filter: foe,
    onHit(s, p, u) {
      zh(s, caster, u, dmg, 'magic', isPassive ? 'passive' : 's1');
      return true;
    },
  });
}

function bhFireLightPhlegm(sim, caster, dir, lv, isPassive = false) {
  const def = Se.bighead.skills.s1;
  const safeLv = Math.max(1, lv || 1);
  const baseRange = Nh(def, 'baseRange', safeLv);
  const range = baseRange * Nh(def, 'lightRangePct', safeLv);
  const speed = Nh(def, 'speed', safeLv);
  const dmg = bhSkillBaseDmg(caster, 's1', safeLv) * Nh(def, 'lightDmgPct', safeLv);
  const shredPct = Nh(def, 'shredPct', safeLv);
  const shredDur = Nh(def, 'shredDur', safeLv);
  const foe = ia(caster.team);

  if (!isPassive) {
    caster.h._bhSpitRecoil = 0.9;
    caster.facing = Math.atan2(dir.y, dir.x);
    eu(sim, caster, 'cast_s1', 0.22, false);
  }
  ds(sim, 'bighead_spit_light', Cs(caster.pos), caster.team, { unitId: caster.id, dir: { x: dir.x, y: dir.y } });

  my(sim, {
    owner: caster,
    visual: 'bighead_phlegm_light',
    from: Cs(caster.pos),
    dir: { x: dir.x, y: dir.y },
    speed,
    range,
    radius: 0.75,
    pierce: true,
    filter: foe,
    onHit(s, p, u) {
      if (!bhIsHeroUnit(u)) {
        zh(s, caster, u, dmg * 0.5, 'magic', isPassive ? 'passive' : 's1');
        ds(s, 'bighead_phlegm_graze', Cs(u.pos), caster.team, { unitId: caster.id, targetId: u.id });
        return false;
      }
      zh(s, caster, u, dmg, 'magic', isPassive ? 'passive' : 's1');
      if (u.alive) {
        Wn(s, u, 'bighead_shred', {
          duration: shredDur,
          value: shredPct,
          sourceId: caster.id,
          key: 'bighead_shred',
          merge: 'replace',
        });
        ds(s, 'bighead_shred_hit', Cs(u.pos), caster.team, { unitId: caster.id, targetId: u.id });
      }
      return true;
    },
  });
}

function bhFireThickPhlegm(sim, caster, dir, lv, isPassive = false) {
  const def = Se.bighead.skills.s1;
  const safeLv = Math.max(1, lv || 1);
  const baseRange = Nh(def, 'baseRange', safeLv);
  const range = baseRange * Nh(def, 'thickRangePct', safeLv);
  const speed = Nh(def, 'speed', safeLv);
  const dmg = bhSkillBaseDmg(caster, 's1', safeLv) * Nh(def, 'thickDmgPct', safeLv);
  const rad = Nh(def, 'thickRadius', safeLv);
  const slowVal = Nh(def, 'thickSlow', safeLv);
  const slowDur = Nh(def, 'thickSlowDur', safeLv);
  const slowMax = Nh(def, 'thickSlowMax', safeLv);
  const foe = ia(caster.team);

  if (!isPassive) {
    caster.h._bhSpitRecoil = 1;
    caster.facing = Math.atan2(dir.y, dir.x);
    eu(sim, caster, 'cast_s1', 0.24, false);
  }
  ds(sim, 'bighead_spit_thick', Cs(caster.pos), caster.team, { unitId: caster.id, dir: { x: dir.x, y: dir.y } });

  let exploded = false;
  const grazedIds = new Set();
  const explode = (s, pos) => {
    if (exploded) return;
    exploded = true;
    ds(s, 'bighead_thick_boom', Cs(pos), caster.team, { unitId: caster.id, radius: rad });
    const hits = Pr(s, pos, rad, foe);
    for (let i = 0; i < hits.length; i++) {
      const u = hits[i];
      if (!u.alive) continue;
      const deal = grazedIds.has(u.id) ? dmg * 0.5 : dmg;
      zh(s, caster, u, deal, 'magic', isPassive ? 'passive' : 's1');
      if (u.alive) {
        Wn(s, u, 'bighead_thick_slow', {
          duration: slowDur,
          value: slowVal,
          maxStacks: slowMax,
          sourceId: caster.id,
          key: 'bighead_thick_slow',
        });
      }
    }
  };

  my(sim, {
    owner: caster,
    visual: 'bighead_phlegm_thick',
    from: Cs(caster.pos),
    dir: { x: dir.x, y: dir.y },
    speed,
    range,
    radius: 0.85,
    pierce: true,
    filter: foe,
    // 浓痰穿过非英雄单位造成一半伤害并挂减速，碰到敌方英雄或飞到尽头炸开
    onHit(s, p, u) {
      if (!bhIsHeroUnit(u)) {
        grazedIds.add(u.id);
        zh(s, caster, u, dmg * 0.5, 'magic', isPassive ? 'passive' : 's1');
        if (u.alive) {
          Wn(s, u, 'bighead_thick_slow', {
            duration: slowDur,
            value: slowVal,
            maxStacks: slowMax,
            sourceId: caster.id,
            key: 'bighead_thick_slow',
          });
        }
        ds(s, 'bighead_phlegm_graze', Cs(u.pos), caster.team, { unitId: caster.id, targetId: u.id });
        return false;
      }
      explode(s, u.pos);
      return true;
    },
    onEnd(s, p) {
      if (!exploded) explode(s, p.pos);
    },
  });
}

function bhStopRapid(sim, unit, startCd = true) {
  const st = unit.h._bhRapid;
  unit.h._bhRapid = null;
  if (Ba(unit, 'bighead_rapid')) Va(sim, unit, 'bighead_rapid');
  if (startCd && st && unit.skills?.s1) {
    const def = Se.bighead.skills.s1;
    const lv = Math.max(1, Math.min(def.cooldown.length, unit.skills.s1.level || 1));
    const cdMax = st.cdMax || Math.max(0.5, (def.cooldown[lv - 1] ?? 5.5) * (1 - (unit.stats?.cdr || 0)));
    const refund = st.mode === 'clear' ? Nh(def, 'refundPct', lv) || 0.5 : 0;
    unit.skills.s1.cdMax = cdMax;
    unit.skills.s1.cd = cdMax * (1 - refund);
  }
}

function bhCancelChannels(sim, unit, refundS1 = false) {
  if (unit.h._bhHeS1) {
    unit.h._bhHeS1 = null;
    if (Ba(unit, 'bighead_he_s1')) Va(sim, unit, 'bighead_he_s1');
    if (refundS1 && unit.skills?.s1) unit.skills.s1.cd = Math.min(unit.skills.s1.cd, 1.5);
  }
  if (unit.h._bhHeUlt) {
    unit.h._bhHeUlt = null;
    if (Ba(unit, 'bighead_he_ult')) Va(sim, unit, 'bighead_he_ult');
  }
  if (unit.h._bhRapid || Ba(unit, 'bighead_rapid')) {
    bhStopRapid(sim, unit, true);
  }
}

function bhFireUltPhlegm(sim, caster, dir, lv) {
  const def = Se.bighead.skills.ult;
  const safeLv = Math.max(1, lv || 1);
  const spentHeat = bhGetHeat(caster);
  bhSetHeat(sim, caster, 0);

  const baseDmg = bhSkillBaseDmg(caster, 'ult', safeLv);
  const heatBonus = 1 + spentHeat * Nh(def, 'heatDmgPct', safeLv);
  const mainDmg = baseDmg * heatBonus;
  const splashDmg = mainDmg * Nh(def, 'splashPct', safeLv);
  const boomRad = Nh(def, 'boomRadius', safeLv);
  const slowVal = Nh(def, 'slow', safeLv);
  const slowDur = Nh(def, 'slowDur', safeLv);
  const speed = Nh(def, 'speed', safeLv);
  const afterDur = Nh(def, 'afterDur', safeLv);
  const afterRate = Nh(def, 'afterHeatPerSec', safeLv);
  const foe = ia(caster.team);

  caster.h._bhSpitRecoil = 1.35;
  caster.facing = Math.atan2(dir.y, dir.x);
  eu(sim, caster, 'cast_ult', 0.42, true);
  ds(sim, 'bighead_ult_fire', Cs(caster.pos), caster.team, { unitId: caster.id, dir: { x: dir.x, y: dir.y } });

  // 余韵未消：5秒内每秒额外获得 2/3/4 点上火度
  Wn(sim, caster, 'bighead_aftertaste', {
    duration: afterDur,
    value: afterRate,
    sourceId: caster.id,
    key: 'bighead_aftertaste',
    merge: 'replace',
  });

  my(sim, {
    owner: caster,
    visual: 'bighead_ult_phlegm',
    from: Cs(caster.pos),
    dir: { x: dir.x, y: dir.y },
    speed,
    range: 180,
    radius: 1.2,
    pierce: true,
    filter: foe,
    onHit(s, p, target) {
      if (!bhIsHeroUnit(target)) {
        zh(s, caster, target, mainDmg * 0.5, 'magic', 'ult');
        ds(s, 'bighead_ult_graze', Cs(target.pos), caster.team, { unitId: caster.id, targetId: target.id });
        return false;
      }
      const hitPos = Cs(target.pos);
      ds(s, 'bighead_ult_boom', hitPos, caster.team, { unitId: caster.id, targetId: target.id, radius: boomRad });
      zh(s, caster, target, mainDmg, 'magic', 'ult');
      if (target.alive) tr(s, target, slowVal, slowDur, caster, 'bighead_ult_slow');
      const near = Pr(s, hitPos, boomRad, (u) => bhIsHeroUnit(u) && u.id !== target.id && foe(u));
      for (let i = 0; i < near.length; i++) {
        const other = near[i];
        if (!other.alive) continue;
        zh(s, caster, other, splashDmg, 'magic', 'ult');
        if (other.alive) tr(s, other, slowVal * 0.75, slowDur * 0.85, caster, 'bighead_ult_slow');
      }
      return true;
    },
  });
}

registerHero({
  id: 'bighead',

  data: {
    name: '漂浮大脑袋',
    title: '调皮的魔丸',
    role: 'mage',
    roleName: '法师',
    lane: 'mid',
    laneText: '中路',
    laneSub: '发育',
    difficulty: 2,
    lore: '从小混迹校门口小卖部的漂浮大脑袋，辣条烟酒槟榔来者不拒，越吃越上火，嘴巴一撅就能把口水和浓痰喷到十万八千里外。',
    tips: '平时多在小卖部打折买消耗品攒上火度，低火用清口水或淡痰消耗，高火攒到三十一层以上开连喷猛压，大招隔着全图都能一口雷霆大痰糊脸。',
    attackType: 'ranged',
    radius: 0.66,
    base: {
      hp: 2920,
      mana: 560,
      ad: 142,
      armor: 76,
      mr: 58,
      attackSpeed: 0.82,
      moveSpeed: 5.05,
      attackRange: 8.8,
      hpRegen: 5.8,
      manaRegen: 7.4,
    },
    growth: { hp: 222, mana: 46, ad: 7.4, armor: 14.2, mr: 9.2, attackSpeedPct: 0.015 },
    basicAttack: { windup: 0.22, damageType: 'physical', projectile: 'bighead_basic', projectileSpeed: 18 },
    passive: {
      name: '小卖部之子',
      desc: '使用任意消耗品都会立刻获得相当于当前自然涨火 {consumeHeatSec} 秒的上火度（上限 {maxHeat} 层），买所有消耗品按等级便宜 {discountMin%} 到 {discountMax%}。升到四级、八级、十二级后，每四发普攻随后免费多吐一枚清口水、淡痰、浓痰，零蓝耗也不耗上火度。',
      values: { consumeHeatSec: 8, maxHeat: 70, discountMin: 0.08, discountMax: 0.4 },
    },
    skills: {
      s1: {
        slot: 's1',
        name: '素质大头',
        brief: '每三秒攒上火度；火少耗蓝连吐清口水，火高吐淡痰、浓痰或原地连喷',
        tags: ['poke', 'waveclear', 'slow'],
        desc: '被动：每三秒获得 {heatPer3Sec} 点上火度。主动按火气分四档：零到十点原地连吐清口水，不耗上火度，每零点三秒耗 {clearRapidMana} 点蓝吐一口七成五射程和伤害的清口水，移动、被控、再按或没蓝停下并返一半冷却；十一到二十点耗四点火吐淡痰，穿过非英雄单位造成一半伤害，砸中英雄造成一点二倍法伤并减双抗 {shredPct%}，返一半冷却；二十一到三十点原地蓄力半秒耗八点火吐浓痰，穿过非英雄造成一半伤害，砸中英雄或到最远端炸开造成一点六倍小范围法伤和可叠加减速；三十一点以上原地连喷，每零点三秒耗七点火连吐浓痰，移动、被控、再按或火耗光停下。',
        maxLevel: 6,
        cooldown: [5.8, 5.4, 5.0, 4.6, 4.2, 3.8],
        manaCost: [60, 65, 70, 75, 80, 85],
        cast: { type: 'direction', range: 13.6, width: 1.5 },
        recastBuff: 'bighead_rapid',
        recastCast: { type: 'self', radius: 0 },
        values: {
          damage: [115, 145, 175, 205, 235, 265],
          apRatio: 0.65,
          heatPer3Sec: [1, 1.5, 2, 2.5, 3, 3.5],
          heatInterval: 3,
          baseRange: 13.6,
          clearRangePct: 0.75,
          clearDmgPct: 0.75,
          clearRapidMana: [16, 18, 20, 22, 24, 26],
          clearRapidInterval: 0.3,
          lightRangePct: 1.0,
          lightDmgPct: 1.2,
          lightCost: 4,
          shredPct: 0.22,
          shredDur: 4.0,
          thickRangePct: 1.25,
          thickDmgPct: 1.6,
          thickCost: 8,
          thickRadius: 2.35,
          thickHeSec: 0.5,
          thickSlow: 0.18,
          thickSlowDur: 3.0,
          thickSlowMax: 4,
          rapidCost: 7,
          rapidInterval: 0.3,
          refundPct: 0.5,
          speed: 26,
        },
        castTime: 0.12,
      },
      s2: {
        slot: 's2',
        name: '漂浮',
        brief: '朝指定方向猛蹦翻墙，落地获得三秒爆发移速',
        tags: ['dash', 'escape'],
        desc: '像踩了弹簧一样朝指定方向猛蹦一段可翻墙的距离，落地后获得持续 {hasteDur} 秒的爆发移速加成（最高 {hastePct%}，随后平滑回落）。',
        maxLevel: 6,
        cooldown: [12.5, 11.7, 10.9, 10.1, 9.3, 8.5],
        manaCost: [55, 55, 55, 55, 55, 55],
        cast: { type: 'direction', range: 6.2, width: 1.6 },
        values: {
          leapRange: 6.2,
          leapTime: 0.36,
          hasteDur: 3.0,
          hastePct: [0.55, 0.62, 0.69, 0.76, 0.83, 0.9],
        },
        castTime: 0.06,
      },
      ult: {
        slot: 'ult',
        name: '超究极雷霆大痰',
        brief: '立刻涨火蓄力清空全部上火度，朝全图喷出爆炸雷霆大痰',
        tags: ['burst', 'poke', 'slow'],
        desc: '立刻获得 {instantHeat} 层上火度并原地蓄力零点七秒，随后清空全部上火度朝指定方向吐出全图射程的超快雷霆大痰。沿路穿过的所有非英雄单位都会受到一半伤害，砸中第一个敌方英雄后轰然炸开，造成 {damage}(+{apRatio%}法强) 点随上火度大幅拔高的法术伤害与重度减速，周围敌方英雄受六成波及伤害；射完后五秒内每秒额外涨 {afterHeatPerSec} 点上火度。',
        maxLevel: 3,
        cooldown: [50, 44, 38],
        manaCost: [95, 105, 115],
        cast: { type: 'direction', range: 52, width: 2.3 },
        values: {
          instantHeat: [10, 15, 20],
          heSec: 0.7,
          damage: [260, 390, 520],
          apRatio: 0.95,
          heatDmgPct: 0.025,
          splashPct: 0.6,
          boomRadius: 4.4,
          slow: 0.6,
          slowDur: 2.6,
          speed: 44,
          afterDur: 5.0,
          afterHeatPerSec: [2, 3, 4],
        },
        castTime: 0.1,
      },
    },
    palette: { primary: '#9be62e', secondary: '#2c223d', accent: '#ffe14d', glow: '#b8ff57' },
    look: '嘴角挂着坏笑的悬浮大头，平时逛小卖部猛炫零食，打团隔着半张图疯狂吐痰。',
  },

  builds: [
    { name: '炮台猛喷流', items: ['spicy_strips', 'spray_can', 'roller_shoes', 'spring_shoes', 'radio', 'ddvp_concentrate', 'baijiu', 'steel_basin', 'suona'] },
    { name: '零食烟酒流', items: ['betel_nut', 'milk_tea', 'spray_can', 'slippers', 'canvas_shoes', 'air_cooler', 'hotpot', 'ddvp_concentrate', 'baijiu', 'suona'] },
    { name: '重伤减速流', items: ['potato_chips', 'spray_can', 'slippers', 'rain_boots', 'stinky_tofu', 'air_cooler', 'radio', 'steel_basin', 'baijiu'] },
  ],

  vfxPalette: { glow: BhThick, hot: BhThickHot, deep: BhThickDeep, accent: BhAccent, dark: BhDark },

  radar: { survive: 4.5, damage: 9.6, control: 6.8, mobility: 7.4, ease: 6.4 },

  kart: { id: 'bighead', name: '漂浮大脑袋', kit: 'bighead', native: true },

  codex: {
    tag: '超远程迫击炮法师',
    quote: '老板来十包辣条两罐可乐，今天我要喷翻对面。',
  },

  sfx: {
    lib: {
      atk_bighead_launch: mkWhoosh('普攻', '大脑袋·随口吐小泡泡', 560, 290, 1750, -15, 0.14),
      atk_bighead_hit: mkSquish('普攻', '大脑袋·口水啪嗒命中', 340, 190, -15, 0.14),
      cast_bighead_s1: mkSquish('技能施放', '大脑袋·呸一口吐出', 420, 190, -12, 0.22),
      cast_bighead_s2: At(
        '技能施放',
        '大脑袋·漂浮猛蹦起飞',
        (n) => {
          const t = n.drive(1.4);
          n.osc({ w: 'triangle', f: 210, f1: 680, ft: 0.22, a: 0.004, d: 0.26, g: 0.65, to: t });
          n.ring(480, [1, 1.35, 1.75], { a: 0.006, d: 0.22, g: 0.3, to: t });
        },
        { loud: -11, len: 0.28, gap: 0.06, prio: 2, rev: 0.16 },
      ),
      cast_bighead_ult: At(
        '技能施放',
        '大脑袋·深吸一口气蓄大痰',
        (n) => {
          const t = n.drive(1.8);
          n.osc({ w: 'sawtooth', f: 120, f1: 310, ft: 0.52, a: 0.02, d: 0.58, g: 0.64, to: t });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 1150, Q: 2.2, a: 0.03, d: 0.56, g: 0.52, to: t });
        },
        { loud: -10, len: 0.62, gap: 0.08, prio: 3, rev: 0.2 },
      ),
      fx_bighead_he_charge: At(
        '技能特效',
        '大脑袋·喉咙咕噜呵一口',
        (n) => {
          const t = n.drive(1.7);
          n.osc({ w: 'sawtooth', f: 145, f1: 245, ft: 0.36, a: 0.015, d: 0.42, g: 0.55, to: t });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 920, Q: 2.8, a: 0.02, d: 0.4, g: 0.46, to: t });
        },
        { loud: -12, len: 0.44, gap: 0.06, prio: 2, rev: 0.14 },
      ),
      fx_bighead_spit_clear: mkSquish('技能特效', '大脑袋·清澈口水呸', 520, 260, -13, 0.16),
      fx_bighead_spit_light: mkSquish('技能特效', '大脑袋·淡淡的痰呸', 390, 170, -12, 0.2),
      fx_bighead_spit_thick: mkSquish('技能特效', '大脑袋·浓痰重呸', 260, 115, -10, 0.24),
      fx_bighead_thick_boom: mkBoom('技能特效', '大脑袋·浓痰炸开粘地', 210, 72, 1150, -11, 0.32, 2.0),
      fx_bighead_float_jump: mkChime('技能特效', '大脑袋·漂浮加速风声', 540, [1, 1.25, 1.5], -13, 0.26),
      fx_bighead_ult_he: At(
        '技能特效',
        '大脑袋·雷霆大痰长呵蓄力',
        (n) => {
          const t = n.drive(2.1);
          n.osc({ w: 'sawtooth', f: 110, f1: 360, ft: 0.6, a: 0.02, d: 0.66, g: 0.72, to: t });
          n.noise({ k: 'white', flt: 'bandpass', fc: 1450, Q: 2.0, a: 0.02, d: 0.62, g: 0.56, to: t });
        },
        { loud: -9, len: 0.68, gap: 0.08, prio: 3, rev: 0.22 },
      ),
      fx_bighead_ult_fire: mkBoom('技能特效', '大脑袋·雷霆大痰轰然吐出', 250, 78, 1650, -8, 0.44, 2.5),
      fx_bighead_ult_boom: mkBoom('技能特效', '大脑袋·超究极雷霆大痰爆裂', 165, 38, 1750, -7, 0.62, 3.0),
      fx_bighead_snack_heat: mkChime('技能特效', '大脑袋·吃零食立刻上火', 620, [1, 1.25, 1.5], -13, 0.22),
      fx_bighead_shred_hit: mkHit('技能特效', '大脑袋·淡痰破防叮当', 420, 170, 1600, -12, 0.2, 1.9),
      fx_bighead_phlegm_graze: mkSquish('技能特效', '大脑袋·痰液擦伤飞溅', 340, 150, -15, 0.14),
      fx_bighead_ult_graze: mkHit('技能特效', '大脑袋·雷霆大痰穿兵电溅', 310, 110, 1700, -12, 0.18, 2.1),
    },
    atkSwing: 'atk_bighead_launch',
    atkHit: 'atk_bighead_hit',
    projLaunch: {
      bighead_basic: 'atk_bighead_launch',
      bighead_saliva_clear: 'fx_bighead_spit_clear',
      bighead_phlegm_light: 'fx_bighead_spit_light',
      bighead_phlegm_thick: 'fx_bighead_spit_thick',
      bighead_ult_phlegm: 'fx_bighead_ult_fire',
    },
    projHit: {
      bighead_basic: 'atk_bighead_hit',
      bighead_saliva_clear: 'atk_bighead_hit',
      bighead_phlegm_light: 'fx_bighead_shred_hit',
      bighead_phlegm_thick: 'fx_bighead_thick_boom',
      bighead_ult_phlegm: 'fx_bighead_ult_boom',
    },
  },

  fx: {
    bighead_he_charge(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 1.85, 0.28, 0.46, BhThickHot, 2.0, 0.9);
      n.decals.add(Xt.rings, s, i, 1.75, 0.5).params(3, 0.22).color(BhThick, 1.7);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.46)
        .at(s, 0.85, i)
        .vel(0, 0.7, 0)
        .scale(1.85, 0.25)
        .color(BhThickHot, 2.1, 0.9)
        .fade(0.04, 0.45);
      n.glow
        .spawn(qe.sphere, sn.core, 0.46)
        .at(s, 1.05, i)
        .scale(0.12, 0.52)
        .color(BhThickBright, 2.2, 0.88)
        .fade(0.05, 0.35);
      const m = n.particles.use(Mt.mote).tint(BhThickHot, BhThick);
      for (let k = 0; k < n.n(12); k++) {
        const a = (k / 12) * oe + rnd.signed() * 0.2;
        m.spawn(
          s + Math.cos(a) * 1.4,
          0.7 + rnd.range(0, 0.6),
          i + Math.sin(a) * 1.4,
          -Math.cos(a) * 2.8,
          rnd.range(-0.3, 0.8),
          -Math.sin(a) * 2.8,
          0.36,
          0.18,
          0.04,
        );
      }
      n.light(s, i, 1.0, BhThick, 4.8, 6.2, 0.45);
    },
    bighead_spit_clear(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        dx = t.dir ? t.dir.x : 1,
        dz = t.dir ? t.dir.y : 0,
        rnd = n.rnd;
      const p = n.particles.use(Mt.mote).tint(BhClearHot, BhClear);
      for (let k = 0; k < n.n(7); k++) {
        p.spawn(
          s + dx * 0.45,
          0.95,
          i + dz * 0.45,
          dx * rnd.range(3.2, 6.8) + rnd.signed() * 1.6,
          rnd.range(0.3, 1.4),
          dz * rnd.range(3.2, 6.8) + rnd.signed() * 1.6,
          0.26,
          0.16,
          0.04,
        );
      }
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.18)
        .at(s + dx * 0.5, 0.95, i + dz * 0.5)
        .scale(0.18, 0.72)
        .color(BhClearHot, 1.7, 0.8)
        .fade(0.02, 0.4);
    },
    bighead_spit_light(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        dx = t.dir ? t.dir.x : 1,
        dz = t.dir ? t.dir.y : 0,
        rnd = n.rnd;
      const p = n.particles.use(Mt.mote).tint(BhLightHot, BhLight);
      for (let k = 0; k < n.n(9); k++) {
        p.spawn(
          s + dx * 0.48,
          0.98,
          i + dz * 0.48,
          dx * rnd.range(3.6, 7.6) + rnd.signed() * 1.9,
          rnd.range(0.4, 1.6),
          dz * rnd.range(3.6, 7.6) + rnd.signed() * 1.9,
          0.3,
          0.2,
          0.05,
        );
      }
      const mist = n.particles.use(Mt.puff).tint(BhLightHot, BhThick);
      for (let k = 0; k < n.n(4); k++) {
        mist.spawn(
          s + dx * 0.45,
          0.9,
          i + dz * 0.45,
          dx * rnd.range(1.8, 3.8) + rnd.signed() * 1.1,
          rnd.range(0.2, 1.0),
          dz * rnd.range(1.8, 3.8) + rnd.signed() * 1.1,
          0.34,
          0.22,
          0.42,
        );
      }
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.22)
        .at(s + dx * 0.55, 0.96, i + dz * 0.55)
        .scale(0.24, 0.98)
        .color(BhLight, 1.95, 0.85)
        .fade(0.02, 0.45);
      n.light(s + dx * 0.5, i + dz * 0.5, 1.0, BhLight, 3.8, 5.0, 0.16);
    },
    bighead_spit_thick(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        dx = t.dir ? t.dir.x : 1,
        dz = t.dir ? t.dir.y : 0,
        rnd = n.rnd;
      const p = n.particles.use(Mt.debris).tint(BhThickHot, BhThickDeep);
      for (let k = 0; k < n.n(10); k++) {
        p.spawn(
          s + dx * 0.52,
          0.98,
          i + dz * 0.52,
          dx * rnd.range(4.2, 8.8) + rnd.signed() * 2.4,
          rnd.range(0.5, 2.2),
          dz * rnd.range(4.2, 8.8) + rnd.signed() * 2.4,
          0.34,
          0.22,
          0.06,
        );
      }
      const mist = n.particles.use(Mt.puff).tint(BhThickBright, BhThick);
      for (let k = 0; k < n.n(6); k++) {
        mist.spawn(
          s + dx * 0.5,
          0.92,
          i + dz * 0.5,
          dx * rnd.range(2.2, 4.6) + rnd.signed() * 1.4,
          rnd.range(0.3, 1.4),
          dz * rnd.range(2.2, 4.6) + rnd.signed() * 1.4,
          0.4,
          0.26,
          0.55,
        );
      }
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.24)
        .at(s + dx * 0.55, 0.95, i + dz * 0.55)
        .scale(0.3, 1.35)
        .color(BhThickHot, 2.3, 0.9)
        .fade(0.02, 0.46);
      n.light(s + dx * 0.5, i + dz * 0.5, 1.0, BhThickHot, 5.0, 6.5, 0.18);
    },
    bighead_phlegm_graze(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      n.decals
        .add(Xt.ink, s, i, 1.05, 1.6)
        .rot(rnd.next() * oe)
        .params(0.9, 0.32)
        .color(BhThick, 1.6, 0.84)
        .under(BhThickDeep, 0.5);
      n.particles.use(Mt.hitFlash).tint(BhThickHot, BhThick).spawn(s, 0.85, i, 0, 0, 0, 0.14, 0.95, 1.4);
      const deb = n.particles.use(Mt.debris).tint(BhThickBright, BhThickDeep);
      for (let k = 0; k < n.n(7); k++) {
        const a = rnd.next() * oe;
        deb.spawn(s, 0.65, i, Math.cos(a) * rnd.range(1.6, 4.2), rnd.range(1.2, 3.2), Math.sin(a) * rnd.range(1.6, 4.2), 0.32, 0.18, 0.05);
      }
    },
    bighead_ult_graze(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 0.3, 1.9, 0.24, BhUltHot, 2.4, 0.9);
      n.decals
        .add(Xt.ink, s, i, 1.55, 2.2)
        .rot(rnd.next() * oe)
        .params(0.95, 0.3)
        .color(BhUltGlow, 1.95, 0.9)
        .under(BhUltDeep, 0.58);
      n.particles.use(Mt.hitFlash).tint(W.white, BhUltHot).spawn(s, 0.9, i, 0, 0, 0, 0.18, 1.4, 2.1);
      const sp = n.particles.use(Mt.spark).tint(BhUltHot, BhUltGlow);
      for (let k = 0; k < n.n(10); k++) {
        const a = rnd.next() * oe;
        sp.spawn(s, 0.75, i, Math.cos(a) * rnd.range(2.8, 6.6), rnd.range(1.4, 4.2), Math.sin(a) * rnd.range(2.8, 6.6), 0.28, 0.22, 0.04);
      }
      n.light(s, i, 1.0, BhUltHot, 6.2, 8.2, 0.2);
    },
    bighead_thick_boom(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius || 2.35,
        rnd = n.rnd;
      // 黏糊糊的浓痰中心滩 + 周围溅射小痰斑 + 四处崩飞的粘稠痰块
      Lr(n, s, i, 0.35, r * 1.15, 0.34, BhThickHot, 1.5, 0.86);
      n.decals
        .add(Xt.ink, s, i, r * 1.05, 3.1)
        .rot(rnd.next() * oe)
        .params(0.96, 0.32)
        .color(BhThick, 1.35, 0.94)
        .under(BhThickDeep, 0.72);
      n.decals.add(Xt.rings, s, i, r * 1.08, 0.72).params(3, 0.24).color(BhThickHot, 1.35);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * oe + rnd.signed() * 0.45,
          d = rnd.range(r * 0.45, r * 0.98);
        n.decals
          .add(Xt.ink, s + Math.cos(a) * d, i + Math.sin(a) * d, r * rnd.range(0.24, 0.42), rnd.range(2.3, 3.0))
          .rot(rnd.next() * oe)
          .params(0.92, 0.34)
          .color(k % 2 === 0 ? BhThickBright : BhThick, 1.25, 0.88)
          .under(BhThickDeep, 0.62);
      }
      // 飞溅出的实体粘液块（带重力下坠）
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * oe + rnd.signed() * 0.35,
          spd = rnd.range(2.4, 5.2);
        n.glow
          .spawn(qe.glob, sn.slime, 0.48)
          .at(s, 0.45, i)
          .vel(Math.cos(a) * spd, rnd.range(3.2, 5.4), Math.sin(a) * spd, 12)
          .scale3(0.46, 0.3, 0.32, 0.18, 0.12, 0.14)
          .rot(rnd.next() * 3, -a, 0.4)
          .color(k % 2 === 0 ? BhThick : BhThickBright, 1.2, 0.95)
          .opt(0.04, 2)
          .fade(0.02, 0.38);
      }
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.32)
        .at(s, 0.22, i)
        .vel(0, 1.8, 0)
        .scale(0.55, r * 1.18)
        .color(BhThickHot, 1.65, 0.86)
        .fade(0.03, 0.48);
      U0(n, s, 0.65, i, 12, 2.8, 6.2, BhThickBright, BhThick, 0.32);
      const p = n.particles.use(Mt.debris).tint(BhThickBright, BhThickDeep);
      for (let k = 0; k < n.n(18); k++) {
        const a = (k / 18) * oe + rnd.signed() * 0.25;
        p.spawn(
          s,
          0.35,
          i,
          Math.cos(a) * rnd.range(2.0, 5.4),
          rnd.range(2.2, 5.2),
          Math.sin(a) * rnd.range(2.0, 5.4),
          0.44,
          0.24,
          0.07,
        );
      }
      const mist = n.particles.use(Mt.puff).tint(BhThickHot, BhThick);
      for (let k = 0; k < n.n(10); k++) {
        const a = rnd.next() * oe;
        mist.spawn(s, 0.32, i, Math.cos(a) * rnd.range(1.2, 3.6), rnd.range(0.9, 2.6), Math.sin(a) * rnd.range(1.2, 3.6), 0.55, 0.34, 0.82);
      }
      n.light(s, i, 1.0, BhThick, 6.5, 8.8, 0.3);
      n.shake(0.14, s, i);
    },
    bighead_float_jump(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 0.35, 1.9, 0.36, BhFloat, 2.0, 0.9);
      n.decals.add(Xt.rings, s, i, 1.85, 0.45).params(3, 0.22).color(BhFloat, 1.75);
      for (let k = 0; k < 3; k++) {
        n.glow
          .spawn(qe.hoop, sn.hoop, 0.32 + k * 0.05)
          .at(s, 0.18 + k * 0.28, i)
          .vel(0, 2.4 + k * 0.5, 0)
          .scale(0.55 + k * 0.22, 1.85)
          .color(k % 2 === 0 ? BhFloat : BhAccent, 1.95, 0.88)
          .fade(0.03, 0.46);
      }
      const puff = n.particles.use(Mt.puff).tint(BhClearHot, BhFloat);
      for (let k = 0; k < n.n(8); k++) {
        const a = (k / 8) * oe + rnd.signed() * 0.2;
        puff.spawn(s + Math.cos(a) * 0.35, 0.2, i + Math.sin(a) * 0.35, Math.cos(a) * 2.4, rnd.range(1.0, 2.6), Math.sin(a) * 2.4, 0.42, 0.28, 0.55);
      }
      const m = n.particles.use(Mt.mote).tint(BhAccent, BhFloat);
      for (let k = 0; k < n.n(10); k++) {
        const a = rnd.next() * oe;
        m.spawn(s + Math.cos(a) * 0.45, 0.35, i + Math.sin(a) * 0.45, Math.cos(a) * 1.8, rnd.range(2.2, 4.4), Math.sin(a) * 1.8, 0.38, 0.18, 0.04);
      }
      n.light(s, i, 0.9, BhFloat, 4.8, 6.4, 0.24);
    },
    bighead_ult_he(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 2.9, 0.3, 0.68, BhAccent, 2.6, 0.95);
      Lr(n, s, i, 2.1, 0.22, 0.56, BhUltGlow, 2.3, 0.9);
      n.decals.add(Xt.rings, s, i, 2.8, 0.72).params(4, 0.22).color(BhAccent, 2.3);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.68)
        .at(s, 1.0, i)
        .vel(0, 0.6, 0)
        .scale(2.6, 0.3)
        .color(BhAccent, 2.6, 0.95)
        .fade(0.04, 0.42);
      n.glow
        .spawn(qe.sphere, sn.core, 0.68)
        .at(s, 1.12, i)
        .scale(0.16, 0.82)
        .color(BhUltHot, 2.8, 0.92)
        .fade(0.05, 0.3);
      const sp = n.particles.use(Mt.spark).tint(BhUltHot, BhUltGlow);
      for (let k = 0; k < n.n(22); k++) {
        const a = (k / 22) * oe + rnd.signed() * 0.15;
        sp.spawn(
          s + Math.cos(a) * 2.2,
          0.7 + rnd.range(0, 0.8),
          i + Math.sin(a) * 2.2,
          -Math.cos(a) * 3.8,
          rnd.range(0.2, 1.8),
          -Math.sin(a) * 3.8,
          0.38,
          0.22,
          0.04,
        );
      }
      n.light(s, i, 1.5, BhAccent, 9.0, 12.0, 0.68);
    },
    bighead_ult_fire(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        dx = t.dir ? t.dir.x : 1,
        dz = t.dir ? t.dir.y : 0,
        rnd = n.rnd;
      Lr(n, s, i, 0.45, 2.8, 0.3, BhUltHot, 2.6, 0.94);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.34)
        .at(s + dx * 0.7, 1.0, i + dz * 0.7)
        .scale(0.65, 3.4)
        .color(BhUltHot, 2.8, 0.96)
        .fade(0.02, 0.45);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.28)
        .at(s + dx * 1.1, 1.0, i + dz * 1.1)
        .scale(0.45, 2.3)
        .color(BhUltGlow, 2.5, 0.9)
        .fade(0.02, 0.42);
      U0(n, s + dx * 0.7, 1.0, i + dz * 0.7, 14, 4.2, 8.6, BhUltHot, BhUltGlow, 0.32);
      const sp = n.particles.use(Mt.spark).tint(W.white, BhUltHot);
      for (let k = 0; k < n.n(16); k++) {
        sp.spawn(
          s + dx * 0.75,
          1.0,
          i + dz * 0.75,
          dx * rnd.range(6.5, 13.5) + rnd.signed() * 3.2,
          rnd.range(0.6, 3.2),
          dz * rnd.range(6.5, 13.5) + rnd.signed() * 3.2,
          0.32,
          0.24,
          0.04,
        );
      }
      n.light(s + dx * 0.8, i + dz * 0.8, 1.3, BhUltHot, 9.5, 12.5, 0.28);
      n.shake(0.28, s, i);
    },
    bighead_ult_boom(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius || 4.4,
        rnd = n.rnd;
      // 三层雷霆浓痰冲击波 + 巨型裂地黏液坑
      Lr(n, s, i, 0.6, r * 1.32, 0.5, BhUltHot, 3.3, 0.98);
      Lr(n, s, i, 0.45, r * 1.04, 0.4, BhUltGlow, 2.9, 0.95);
      Lr(n, s, i, 0.3, r * 0.72, 0.32, BhThickHot, 2.5, 0.9);
      n.decals
        .add(Xt.ink, s, i, r * 1.16, 4.4)
        .rot(rnd.next() * oe)
        .params(1.0, 0.3)
        .color(BhUltGlow, 2.1, 0.96)
        .under(BhUltDeep, 0.76);
      n.decals
        .add(Xt.acidBubble, s, i, r * 1.06, 3.4)
        .params(1, 0.28)
        .color(BhUltHot, 2.1, 0.94)
        .under(BhUltDeep, 0.7);
      n.decals.add(Xt.rings, s, i, r * 1.24, 0.98).params(4, 0.24).color(BhUltHot, 2.6);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * oe + rnd.signed() * 0.35,
          d = rnd.range(r * 0.48, r * 1.05);
        n.decals
          .add(Xt.ink, s + Math.cos(a) * d, i + Math.sin(a) * d, r * rnd.range(0.26, 0.46), rnd.range(3.2, 4.2))
          .rot(rnd.next() * oe)
          .params(0.92, 0.34)
          .color(k % 2 === 0 ? BhUltGlow : BhThickBright, 1.8, 0.9)
          .under(BhUltDeep, 0.6);
      }
      // 双层升空雷环 + 瞬间电光球核 + 四射雷刺
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.48)
        .at(s, 0.35, i)
        .vel(0, 3.4, 0)
        .scale(0.85, r * 1.32)
        .color(BhUltHot, 3.1, 0.98)
        .fade(0.02, 0.52);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.42)
        .at(s, 0.95, i)
        .vel(0, 5.0, 0)
        .scale(0.55, r * 0.96)
        .color(BhUltGlow, 2.7, 0.92)
        .fade(0.02, 0.48);
      n.glow
        .spawn(qe.glob, sn.slime, 0.38)
        .at(s, 0.8, i)
        .scale3(0.65, 0.55, 0.6, r * 0.75, r * 0.45, r * 0.72)
        .color(BhUltGlow, 1.45, 0.92)
        .opt(0.06, 2)
        .fade(0.02, 0.55);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * oe + rnd.signed() * 0.25,
          spd = rnd.range(3.8, 8.6);
        n.glow
          .spawn(qe.glob, sn.slime, 0.62)
          .at(s, 0.65, i)
          .vel(Math.cos(a) * spd, rnd.range(4.2, 7.6), Math.sin(a) * spd, 14)
          .scale3(0.75, 0.48, 0.52, 0.28, 0.18, 0.2)
          .rot(rnd.next() * 3, -a, 0.5)
          .color(k % 2 === 0 ? BhUltGlow : BhThickBright, 1.3, 0.96)
          .opt(0.04, 2)
          .fade(0.02, 0.42);
      }
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * oe + rnd.signed() * 0.18;
        n.glow
          .spawn(qe.spike, sn.core, 0.36)
          .at(s + Math.cos(a) * 0.75, 0.5, i + Math.sin(a) * 0.75)
          .rot(0.55, -a, 0)
          .scale(0.45, 1.6)
          .color(k % 2 === 0 ? BhUltHot : BhUltGlow, 2.5, 0.9)
          .fade(0.02, 0.5);
      }
      n.particles.use(Mt.hitFlash).tint(W.white, BhUltHot).spawn(s, 1.0, i, 0, 0, 0, 0.24, 2.2, 3.4);
      U0(n, s, 0.95, i, 24, 4.8, 10.6, BhUltHot, BhUltGlow, 0.46);
      const sp = n.particles.use(Mt.spark).tint(BhUltHot, BhUltGlow);
      const db = n.particles.use(Mt.debris).tint(BhThickHot, BhUltDeep);
      const puff = n.particles.use(Mt.puff).tint(BhUltHot, BhUltGlow);
      for (let k = 0; k < n.n(28); k++) {
        const a = (k / 28) * oe + rnd.signed() * 0.2;
        sp.spawn(
          s,
          0.55,
          i,
          Math.cos(a) * rnd.range(4.2, 10.4),
          rnd.range(2.6, 7.2),
          Math.sin(a) * rnd.range(4.2, 10.4),
          0.46,
          0.28,
          0.05,
        );
        if (k % 2 === 0) {
          db.spawn(
            s + rnd.signed() * 0.5,
            0.45,
            i + rnd.signed() * 0.5,
            Math.cos(a) * rnd.range(2.8, 7.8),
            rnd.range(3.2, 7.6),
            Math.sin(a) * rnd.range(2.8, 7.8),
            0.62,
            0.34,
            0.09,
          );
        }
      }
      for (let k = 0; k < n.n(18); k++) {
        const a = rnd.next() * oe;
        puff.spawn(
          s + rnd.signed() * 0.6,
          0.45,
          i + rnd.signed() * 0.6,
          Math.cos(a) * rnd.range(1.6, 5.8),
          rnd.range(1.6, 4.8),
          Math.sin(a) * rnd.range(1.6, 5.8),
          0.88,
          0.44,
          1.18,
        );
      }
      n.light(s, i, 1.9, BhUltHot, 13.5, 17.5, 0.56);
      n.shake(0.55, s, i);
    },
    bighead_snack_heat(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 0.25, 1.45, 0.34, BhSnack, 2.2, 0.9);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.34)
        .at(s, 0.45, i)
        .vel(0, 2.8, 0)
        .scale(0.45, 1.45)
        .color(BhSnack, 2.2, 0.88)
        .fade(0.03, 0.48);
      const sp = n.particles.use(Mt.spark).tint(BhSnack, BhAccent);
      for (let k = 0; k < n.n(14); k++) {
        const a = (k / 14) * oe;
        sp.spawn(
          s + Math.cos(a) * 0.45,
          0.65,
          i + Math.sin(a) * 0.45,
          Math.cos(a) * 1.9,
          rnd.range(2.2, 4.4),
          Math.sin(a) * 1.9,
          0.38,
          0.2,
          0.04,
        );
      }
      const puff = n.particles.use(Mt.puff).tint(BhSnack, BhAccent);
      for (let k = 0; k < n.n(6); k++) {
        const a = rnd.next() * oe;
        puff.spawn(s + Math.cos(a) * 0.3, 0.75, i + Math.sin(a) * 0.3, Math.cos(a) * 1.1, rnd.range(1.4, 2.8), Math.sin(a) * 1.1, 0.44, 0.22, 0.46);
      }
      n.light(s, i, 1.0, BhSnack, 5.2, 6.8, 0.26);
    },
    bighead_shred_hit(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 0.25, 1.55, 0.3, BhLight, 2.1, 0.92);
      n.decals.add(Xt.rings, s, i, 1.5, 0.42).params(2, 0.22).color(BhLight, 1.75);
      n.particles.use(Mt.hitFlash).tint(BhLightHot, BhLight).spawn(s, 0.9, i, 0, 0, 0, 0.16, 1.1, 1.65);
      const sp = n.particles.use(Mt.spark).tint(BhLightHot, BhThick);
      for (let k = 0; k < n.n(10); k++) {
        const a = (k / 10) * oe + rnd.signed() * 0.2;
        sp.spawn(s, 0.85, i, Math.cos(a) * rnd.range(2.2, 4.8), rnd.range(1.0, 3.0), Math.sin(a) * rnd.range(2.2, 4.8), 0.28, 0.18, 0.04);
      }
      n.light(s, i, 1.0, BhLight, 4.6, 6.2, 0.2);
    },
  },

  buffs: {
    bighead_heat: {
      name: '上火度',
      kind: 'buff',
      icon: 'passive',
      tip: (b) => `当前上火度 ${b.stacks} 层（上限七十层）：决定一技能吐痰档位和大招爆发伤害。`,
    },
    bighead_he_s1: {
      name: '呵一口蓄力',
      kind: 'buff',
      icon: 's1_thick',
      tip: () => '正在原地鼓腮蓄力，马上吐出过兵浓痰。',
    },
    bighead_he_ult: {
      name: '雷霆大痰蓄力',
      kind: 'buff',
      icon: 'ult',
      tip: () => '正在憋大招，马上清空全部上火度吐出全图雷霆大痰。',
    },
    bighead_rapid: {
      name: '连喷模式',
      kind: 'buff',
      icon: 's1_rapid',
      tip: () => '原地狂喷口水或浓痰中，再按一技能、走路、被控、没蓝或火气耗光停下。',
    },
    bighead_shred: {
      name: '被痰糊甲',
      kind: 'debuff',
      icon: 's1_light',
      tip: (b) => `护甲与魔抗降低 ${Math.round((b.value || 0.22) * 100)}%。`,
      stat(d, pe) {
        pe.armorShred += d.value || 0.22;
        pe.mrShred += d.value || 0.22;
      },
    },
    bighead_thick_slow: {
      name: '浓痰粘脚',
      kind: 'debuff',
      icon: 's1_thick',
      tip: (b) => `沾上 ${b.stacks || 1} 层浓痰，移动速度降低 ${Math.round(Math.min(0.72, (b.value || 0.18) * (b.stacks || 1)) * 100)}%。`,
      stat(d, pe) {
        const s = Math.min(0.72, (d.value || 0.18) * Math.max(1, d.stacks || 1));
        if (s > pe.slow) pe.slow = s;
      },
    },
    bighead_float_haste: {
      name: '漂浮疾行',
      kind: 'buff',
      icon: 's2',
      tip: (b) => `飘在半空脚不沾地，爆发提速中（当前约 ${Math.round((b.value || 0.5) * 100)}%）。`,
      stat(d, pe) {
        const frac = d.duration > 0 ? Math.max(0, Math.min(1, d.timeLeft / d.duration)) : 1;
        pe.movePct += (d.value || 0.55) * (0.28 + 0.72 * frac);
      },
    },
    bighead_aftertaste: {
      name: '余韵未消',
      kind: 'buff',
      icon: 'ult',
      tip: (b) => `刚吐完大痰意犹未尽，每秒额外获得 ${b.value || 2} 点上火度。`,
    },
  },

  icons: {
    passive: () =>
      dn(
        Rs('bighead'),
        je('g', '#ffe14d', 0.9),
        We('g', 32, 32, 24) +
          `<rect x="14" y="16" width="36" height="34" rx="5" fill="#ff9f43" stroke="${xe}" stroke-width="2"/>` +
          `<path d="M12 19L17 10H47L52 19Z" fill="#ff5e57" stroke="${xe}" stroke-width="2" stroke-linejoin="round"/>` +
          `<circle cx="32" cy="34" r="7" fill="#ffe14d" stroke="${xe}" stroke-width="1.8"/>`,
      ),
    s1: () =>
      dn(
        Rs('bighead'),
        je('g', '#8be8ff', 0.9),
        We('g', 32, 32, 24) +
          `<path d="M32 10C41 24 46 31 46 39A14 14 0 0 1 18 39C18 31 23 24 32 10Z" fill="#8be8ff" stroke="${xe}" stroke-width="2"/>` +
          `<circle cx="27" cy="36" r="3.5" fill="#ffffff" opacity=".8"/>`,
      ),
    s1_light: () =>
      dn(
        Rs('bighead'),
        je('g', '#c4f77e', 0.9),
        We('g', 32, 32, 24) +
          `<path d="M32 10C42 23 47 31 47 39A15 15 0 0 1 17 39C17 31 22 23 32 10Z" fill="#c4f77e" stroke="${xe}" stroke-width="2"/>` +
          `<path d="M23 39L41 27" stroke="#537d1e" stroke-width="2.4" stroke-linecap="round"/>`,
      ),
    s1_thick: () =>
      dn(
        Rs('bighead'),
        je('g', '#9be62e', 0.95),
        We('g', 32, 32, 25) +
          `<path d="M16 36C14 25 24 14 34 15C45 16 52 25 49 36C47 45 38 51 28 49C20 48 17 42 16 36Z" fill="#9be62e" stroke="${xe}" stroke-width="2"/>` +
          `<circle cx="26" cy="28" r="4" fill="#e8ff78"/><circle cx="39" cy="36" r="3" fill="#e8ff78"/>`,
      ),
    s1_rapid: () =>
      dn(
        Rs('bighead', true),
        je('g', '#ffe14d', 0.95),
        We('g', 32, 32, 25) +
          `<circle cx="20" cy="38" r="7" fill="#9be62e" stroke="${xe}" stroke-width="1.8"/>` +
          `<circle cx="33" cy="29" r="8" fill="#c6ff4d" stroke="${xe}" stroke-width="1.8"/>` +
          `<circle cx="46" cy="20" r="9" fill="#ffe14d" stroke="${xe}" stroke-width="2"/>`,
      ),
    s2: () =>
      dn(
        Rs('bighead'),
        je('g', '#9ee8ff', 0.9),
        We('g', 32, 32, 24) +
          `<path d="M14 44Q32 10 50 44" fill="none" stroke="#9ee8ff" stroke-width="4" stroke-linecap="round"/>` +
          `<circle cx="32" cy="22" r="9" fill="#ffe14d" stroke="${xe}" stroke-width="2"/>` +
          `<path d="M16 50H48" stroke="#9be62e" stroke-width="3" stroke-linecap="round"/>`,
      ),
    ult: () =>
      dn(
        Rs('bighead', true),
        je('g', '#fff57a', 0.98),
        We('g', 32, 32, 26) +
          `<polygon points="35,8 19,33 31,33 26,56 46,29 34,29" fill="#fff57a" stroke="${xe}" stroke-width="2" stroke-linejoin="round"/>` +
          `<circle cx="32" cy="32" r="10" fill="#9cf02e" fill-opacity=".65" stroke="${xe}" stroke-width="1.6"/>`,
      ),
  },

  shop: {
    itemPrice(hero, itemDef, baseCost) {
      if (itemDef.category !== 'consumable') return baseCost;
      return Math.max(1, Math.round(baseCost * (1 - bhDiscountRate(hero))));
    },
  },

  hud: {
    skillButton(unit, slot) {
      if (slot !== 's1') return null;
      if (unit.buffs.some((b) => b.id === 'bighead_rapid')) {
        return { iconKey: 's1_rapid', tag: '停喷' };
      }
      const heatBf = unit.buffs.find((b) => b.id === 'bighead_heat');
      const heat = heatBf ? heatBf.stacks : 0;
      if (heat >= 31) return { iconKey: 's1_rapid', tag: '连喷' };
      if (heat >= 21) return { iconKey: 's1_thick', tag: '浓痰' };
      if (heat >= 11) return { iconKey: 's1_light', tag: '淡痰' };
      return { iconKey: 's1', tag: '连水' };
    },
    aimCast(unit, slot, def) {
      if (slot !== 's1') return null;
      if (unit.buffs && unit.buffs.some((b) => b.id === 'bighead_rapid')) {
        return { type: 'self', radius: 0 };
      }
      const heatBf = unit.buffs && unit.buffs.find((b) => b.id === 'bighead_heat');
      const heat = heatBf ? heatBf.stacks : 0;
      const baseR = def.values.baseRange || 13.6;
      const mult = heat >= 21 ? def.values.thickRangePct : heat >= 11 ? def.values.lightRangePct : def.values.clearRangePct;
      return { type: 'direction', range: baseR * mult, width: heat >= 21 ? 2.1 : 1.5 };
    },
  },

  skillSpecs: () => ({
    s1: bi('bighead', 's1', {
      roles: ['poke', 'waveclear', 'slow'],
      damage: Gi('magic', { base: 'damage', ap: 'apRatio' }),
      aoeRadius: 2.35,
      dodgeable: true,
    }),
    s2: bi('bighead', 's2', {
      roles: ['dash', 'escape'],
      duration: ze('bighead', 's2', 'hasteDur'),
      selfBuffs: ['bighead_float_haste'],
    }),
    ult: bi('bighead', 'ult', {
      roles: ['burst', 'poke', 'slow'],
      damage: Gi('magic', { base: 'damage', ap: 'apRatio' }),
      aoeRadius: 4.4,
      delay: 0.7,
      dodgeable: true,
    }),
  }),
  levelOrder: ['ult', 's1', 's2'],

  hooks: {
    onConsumeItem(sim, unit) {
      const s1Def = Se.bighead.skills.s1;
      const s1Lv = Math.max(1, unit.skills?.s1?.level || 1);
      const perInterval = Nh(s1Def, 'heatPer3Sec', s1Lv) || 1;
      const interval = Nh(s1Def, 'heatInterval', s1Lv) || 3;
      const secs = Se.bighead.passive.values.consumeHeatSec || 8;
      const gain = (perInterval / interval) * secs;
      bhAddHeat(sim, unit, gain);
      ds(sim, 'bighead_snack_heat', Cs(unit.pos), unit.team, { unitId: unit.id, amount: gain });
    },
    onBasicAttackLaunch(sim, unit, target) {
      const lv = unit.level || 1;
      if (lv < 4 || !target || !target.alive) return;
      unit.h._bhAtkCount = (unit.h._bhAtkCount || 0) + 1;
      if (unit.h._bhAtkCount < 4) return;
      unit.h._bhAtkCount = 0;
      const dx = target.pos.x - unit.pos.x;
      const dy = target.pos.y - unit.pos.y;
      const len = Math.hypot(dx, dy);
      const fallbackDir = len > 0.01 ? { x: dx / len, y: dy / len } : { x: Math.cos(unit.facing), y: Math.sin(unit.facing) };
      const kind = lv >= 12 ? 'thick' : lv >= 8 ? 'light' : 'clear';
      if (!unit.h._bhBonusSpits) unit.h._bhBonusSpits = [];
      unit.h._bhBonusSpits.push({ delay: 0.09, kind, targetId: target.id, fallbackDir });
    },
    onTick(sim, unit, dt) {
      if (!unit.alive) {
        bhCancelChannels(sim, unit, false);
        if (unit.h._bhBonusSpits) unit.h._bhBonusSpits.length = 0;
        unit.h._bhAtkCount = 0;
        unit.chargeBar = null;
        return;
      }

      // 吐痰后坐力动画自然衰减
      if (unit.h._bhSpitRecoil > 0) {
        unit.h._bhSpitRecoil = Math.max(0, unit.h._bhSpitRecoil - dt * 4.5);
      }

      // 被动 4/8/12 级每4发普攻后零消耗附带口水/淡痰/浓痰
      const bonusSpits = unit.h._bhBonusSpits;
      if (bonusSpits && bonusSpits.length > 0) {
        const spLv = Math.max(1, unit.skills?.s1?.level || 1);
        for (let i = bonusSpits.length - 1; i >= 0; i--) {
          const item = bonusSpits[i];
          item.delay -= dt;
          if (item.delay <= 0) {
            bonusSpits.splice(i, 1);
            const tgt = sim.byId.get(item.targetId);
            let dir = item.fallbackDir;
            if (tgt && tgt.alive) {
              const dx = tgt.pos.x - unit.pos.x;
              const dy = tgt.pos.y - unit.pos.y;
              const len = Math.hypot(dx, dy);
              if (len > 0.01) dir = { x: dx / len, y: dy / len };
            }
            if (item.kind === 'thick') bhFireThickPhlegm(sim, unit, dir, spLv, true);
            else if (item.kind === 'light') bhFireLightPhlegm(sim, unit, dir, spLv, true);
            else bhFireClearSaliva(sim, unit, dir, spLv, true);
          }
        }
      }

      // 1技能被动每三秒攒一次上火度 + 大招余韵未消每秒额外涨上火度
      const s1Lv = unit.skills?.s1?.level || 0;
      const rapidActive = !!(unit.h._bhRapid && Ba(unit, 'bighead_rapid'));
      if (!rapidActive) {
        if (s1Lv > 0) {
          const interval = Nh(Se.bighead.skills.s1, 'heatInterval', s1Lv) || 3;
          unit.h._bhHeatTick = (unit.h._bhHeatTick || 0) + dt;
          if (unit.h._bhHeatTick >= interval) {
            unit.h._bhHeatTick -= interval;
            const gain = Nh(Se.bighead.skills.s1, 'heatPer3Sec', s1Lv);
            if (gain > 0) bhAddHeat(sim, unit, gain);
          }
        }
        const afterBf = Dh(unit, 'bighead_aftertaste');
        if (afterBf) {
          bhAddHeat(sim, unit, (afterBf.value || 2) * dt);
        }
      }

      // 2技能漂浮移速平滑衰减同步重算
      if (Ba(unit, 'bighead_float_haste')) {
        unit.h._bhHasteTick = (unit.h._bhHasteTick || 0) + dt;
        if (unit.h._bhHasteTick >= 0.12) {
          unit.h._bhHasteTick = 0;
          _o(sim, unit);
        }
      }

      // 检查 1 技能「呵」蓄力
      if (unit.h._bhHeS1) {
        if (bhIsHardCc(unit) || unit.rt.dash || !Ba(unit, 'bighead_he_s1')) {
          bhCancelChannels(sim, unit, true);
        } else {
          unit.rt.path = null;
          unit.facing = Math.atan2(unit.h._bhHeS1.dir.y, unit.h._bhHeS1.dir.x);
        }
      }

      // 检查大招「呵」蓄力
      if (unit.h._bhHeUlt) {
        if (bhIsHardCc(unit) || unit.rt.dash || !Ba(unit, 'bighead_he_ult')) {
          bhCancelChannels(sim, unit, false);
        } else {
          unit.rt.path = null;
          unit.facing = Math.atan2(unit.h._bhHeUlt.dir.y, unit.h._bhHeUlt.dir.x);
        }
      }

      // 连喷模式维持：支持低火耗蓝连吐清口水（mode === 'clear'）与高火耗火连吐浓痰（mode === 'thick'）
      if (unit.h._bhRapid) {
        const st = unit.h._bhRapid;
        const moved = Math.hypot(unit.pos.x - st.anchorX, unit.pos.y - st.anchorY);
        const age = sim.state.time - st.startedAt;
        const wantsMove = age > 0.14 && (unit.h.joyOn || (unit.rt.path && unit.rt.path.length > 0));
        if (bhIsHardCc(unit) || unit.rt.dash || !Ba(unit, 'bighead_rapid') || moved > 0.25 || wantsMove) {
          bhStopRapid(sim, unit, true);
        } else {
          unit.rt.path = null;
          st.timer -= dt;
          if (st.timer <= 0) {
            if (st.mode === 'clear') {
              const manaCost = Nh(Se.bighead.skills.s1, 'clearRapidMana', st.lv);
              if (unit.mana < manaCost) {
                bhStopRapid(sim, unit, true);
              } else {
                unit.mana = Math.max(0, unit.mana - manaCost);
                st.timer += Nh(Se.bighead.skills.s1, 'clearRapidInterval', st.lv) || 0.3;
                if (!unit.isPlayer) {
                  const foes = Pr(sim, unit.pos, 10.2, ia(unit.team));
                  if (foes.length > 0) {
                    let best = foes[0];
                    let bestSc = -1e9;
                    for (let k = 0; k < foes.length; k++) {
                      const f = foes[k];
                      const d = Math.hypot(f.pos.x - unit.pos.x, f.pos.y - unit.pos.y);
                      const sc = (bhIsHeroUnit(f) ? 40 : 0) + (1 - f.hp / Math.max(1, f.stats.maxHp)) * 12 - d;
                      if (sc > bestSc) ((bestSc = sc), (best = f));
                    }
                    const d0 = Math.hypot(best.pos.x - unit.pos.x, best.pos.y - unit.pos.y);
                    const spd = Nh(Se.bighead.skills.s1, 'speed', st.lv) || 26;
                    let vx = best.prevPos ? (best.pos.x - best.prevPos.x) / xo : 0;
                    let vy = best.prevPos ? (best.pos.y - best.prevPos.y) / xo : 0;
                    if (Math.hypot(vx, vy) > 11 || uh(best) > 0.05) ((vx = 0), (vy = 0));
                    const lead = Math.min(0.45, d0 / spd) * 0.78;
                    const dx = best.pos.x + vx * lead - unit.pos.x;
                    const dy = best.pos.y + vy * lead - unit.pos.y;
                    const len = Math.hypot(dx, dy);
                    if (len > 0.1) st.dir = { x: dx / len, y: dy / len };
                  }
                }
                bhFireClearSaliva(sim, unit, st.dir, st.lv, false);
                if (unit.mana < manaCost) bhStopRapid(sim, unit, true);
              }
            } else {
              const cost = Nh(Se.bighead.skills.s1, 'rapidCost', st.lv);
              if (bhGetHeat(unit) < cost) {
                bhStopRapid(sim, unit, true);
              } else {
                bhAddHeat(sim, unit, -cost);
                st.timer += Nh(Se.bighead.skills.s1, 'rapidInterval', st.lv);
                // 电脑英雄连喷浓痰时优先锁定残血或近身敌方英雄并带移速预判
                if (!unit.isPlayer) {
                  const foes = Pr(sim, unit.pos, 17, (u) => u.kind === 'hero' && ia(unit.team)(u));
                  if (foes.length > 0) {
                    let best = foes[0];
                    let bestSc = -1e9;
                    for (let k = 0; k < foes.length; k++) {
                      const f = foes[k];
                      const d = Math.hypot(f.pos.x - unit.pos.x, f.pos.y - unit.pos.y);
                      const sc = (1 - f.hp / Math.max(1, f.stats.maxHp)) * 18 - d * 0.85;
                      if (sc > bestSc) ((bestSc = sc), (best = f));
                    }
                    const d0 = Math.hypot(best.pos.x - unit.pos.x, best.pos.y - unit.pos.y);
                    const spd = Nh(Se.bighead.skills.s1, 'speed', st.lv) || 26;
                    let vx = best.prevPos ? (best.pos.x - best.prevPos.x) / xo : 0;
                    let vy = best.prevPos ? (best.pos.y - best.prevPos.y) / xo : 0;
                    if (Math.hypot(vx, vy) > 11 || uh(best) > 0.05) ((vx = 0), (vy = 0));
                    const lead = Math.min(0.65, d0 / spd) * 0.82;
                    const dx = best.pos.x + vx * lead - unit.pos.x;
                    const dy = best.pos.y + vy * lead - unit.pos.y;
                    const len = Math.hypot(dx, dy);
                    if (len > 0.1) st.dir = { x: dx / len, y: dy / len };
                  }
                }
                bhFireThickPhlegm(sim, unit, st.dir, st.lv, false);
                if (bhGetHeat(unit) < cost) bhStopRapid(sim, unit, true);
              }
            }
          }
        }
      }

      // 血条下方的火气/蓄力指示条
      const heUlt = Dh(unit, 'bighead_he_ult');
      const heS1 = Dh(unit, 'bighead_he_s1');
      if (heUlt) {
        const p = Math.max(0, Math.min(1, 1 - heUlt.timeLeft / Math.max(0.1, heUlt.duration || 0.7)));
        unit.chargeBar = { ratio: p, full: p >= 0.92 };
      } else if (heS1) {
        const p = Math.max(0, Math.min(1, 1 - heS1.timeLeft / Math.max(0.1, heS1.duration || 0.5)));
        unit.chargeBar = { ratio: p, full: p >= 0.92 };
      } else {
        const heat = bhGetHeat(unit);
        unit.chargeBar = heat > 0.5 ? { ratio: heat / bhMaxHeat(), full: heat >= 31 } : null;
      }
    },
  },

  skills: ({ $a }) => ({
    s1: {
      aimSpeed: $a('bighead', 's1', 'speed'),
      canCast(sim, caster) {
        if (Ba(caster, 'bighead_he_s1') || Ba(caster, 'bighead_he_ult')) return 'disabled';
        return null;
      },
      cast(ctx) {
        const { sim, caster } = ctx;
        // 连喷中再按一次手动停喷
        if (Ba(caster, 'bighead_rapid') || caster.h._bhRapid) {
          bhStopRapid(sim, caster, true);
          return;
        }

        const dir = ctx.dir ? { x: ctx.dir.x, y: ctx.dir.y } : { x: Math.cos(caster.facing), y: Math.sin(caster.facing) };
        const heat = bhGetHeat(caster);
        const lv = ctx.level;

        // 档位 1：上火值 0~10 -> 原地连吐清口水（不耗上火度，起手付一技能蓝耗，后续每发耗蓝，移动/被控/再按/没蓝停下并返一半冷却）
        if (heat <= 10) {
          const shotMana = ctx.val('clearRapidMana');
          const rapidInt = ctx.val('clearRapidInterval') || 0.3;
          const savedCdMax = caster.skills.s1.cdMax;
          Hl(caster);
          caster.facing = Math.atan2(dir.y, dir.x);
          caster.skills.s1.cd = 0.25;
          caster.h._bhRapid = {
            mode: 'clear',
            dir,
            lv,
            timer: rapidInt,
            anchorX: caster.pos.x,
            anchorY: caster.pos.y,
            startedAt: sim.state.time,
            cdMax: savedCdMax,
          };
          Wn(sim, caster, 'bighead_rapid', {
            duration: 12,
            sourceId: caster.id,
            key: 'bighead_rapid',
            merge: 'replace',
            onExpire(s, u) {
              if (u.h._bhRapid) bhStopRapid(s, u, true);
            },
          });
          bhFireClearSaliva(sim, caster, dir, lv, false);
          if (caster.mana < shotMana) bhStopRapid(sim, caster, true);
          return;
        }

        // 档位 2：上火值 11~20 -> 淡淡的痰（耗4火，100%射程，穿非英雄造一半伤，砸英雄造120%伤+双抗破防，返还50%冷却）
        if (heat <= 20) {
          bhAddHeat(sim, caster, -ctx.val('lightCost'));
          caster.skills.s1.cd *= 1 - ctx.val('refundPct');
          bhFireLightPhlegm(sim, caster, dir, lv, false);
          return;
        }

        // 档位 3：上火值 21~30 -> 原地蓄力 0.5 秒「呵」后吐浓痰（耗8火，125%射程，过小兵，160%小范围伤+叠加减速）
        if (heat <= 30) {
          const heSec = ctx.val('thickHeSec');
          const thickCost = ctx.val('thickCost');
          Hl(caster);
          caster.facing = Math.atan2(dir.y, dir.x);
          caster.h._bhHeS1 = { dir, lv, cost: thickCost };
          ds(sim, 'bighead_he_charge', Cs(caster.pos), caster.team, { unitId: caster.id });
          Wn(sim, caster, 'bighead_he_s1', {
            duration: heSec,
            sourceId: caster.id,
            key: 'bighead_he_s1',
            merge: 'replace',
            onExpire(s, u) {
              const st = u.h._bhHeS1;
              u.h._bhHeS1 = null;
              if (!u.alive || !st) return;
              bhAddHeat(s, u, -st.cost);
              bhFireThickPhlegm(s, u, st.dir, st.lv, false);
            },
          });
          return;
        }

        // 档位 4：上火值 31~70 -> 原地连喷模式（每0.3秒耗7火吐浓痰，手动取消/移动/被控/耗光自动停）
        const rapidCost = ctx.val('rapidCost');
        const rapidInt = ctx.val('rapidInterval');
        const savedCdMax = caster.skills.s1.cdMax;
        Hl(caster);
        caster.facing = Math.atan2(dir.y, dir.x);
        caster.skills.s1.cd = 0.25;
        caster.h._bhRapid = {
          mode: 'thick',
          dir,
          lv,
          timer: rapidInt,
          anchorX: caster.pos.x,
          anchorY: caster.pos.y,
          startedAt: sim.state.time,
          cdMax: savedCdMax,
        };
        Wn(sim, caster, 'bighead_rapid', {
          duration: 12,
          sourceId: caster.id,
          key: 'bighead_rapid',
          merge: 'replace',
          onExpire(s, u) {
            if (u.h._bhRapid) bhStopRapid(s, u, true);
          },
        });
        // 进入连喷立刻先吐第一口浓痰
        bhAddHeat(sim, caster, -rapidCost);
        bhFireThickPhlegm(sim, caster, dir, lv, false);
        if (bhGetHeat(caster) < rapidCost) bhStopRapid(sim, caster, true);
      },
    },

    s2: {
      movement: true,
      noAnim: true,
      canCast(sim, caster) {
        if (Ba(caster, 'bighead_he_s1') || Ba(caster, 'bighead_he_ult')) return 'disabled';
        return null;
      },
      cast(ctx) {
        const { sim, caster } = ctx;
        if (Ba(caster, 'bighead_rapid') || caster.h._bhRapid) bhStopRapid(sim, caster, true);
        const leapRange = ctx.val('leapRange');
        const leapTime = ctx.val('leapTime');
        const hasteDur = ctx.val('hasteDur');
        const hastePct = ctx.val('hastePct');
        const toX = caster.pos.x + ctx.dir.x * leapRange;
        const toY = caster.pos.y + ctx.dir.y * leapRange;

        eu(sim, caster, 'leap', leapTime, true);
        ds(sim, 'bighead_float_jump', Cs(caster.pos), caster.team, { unitId: caster.id, dir: { x: ctx.dir.x, y: ctx.dir.y } });
        fW(sim, caster, toX, toY, leapTime, () => {
          if (!caster.alive) return;
          Wn(sim, caster, 'bighead_float_haste', {
            duration: hasteDur,
            value: hastePct,
            sourceId: caster.id,
            key: 'bighead_float_haste',
            merge: 'replace',
          });
          ds(sim, 'bighead_float_jump', Cs(caster.pos), caster.team, { unitId: caster.id });
        });
      },
    },

    ult: {
      aimSpeed: $a('bighead', 'ult', 'speed'),
      canCast(sim, caster) {
        if (Ba(caster, 'bighead_he_s1') || Ba(caster, 'bighead_he_ult')) return 'disabled';
        return null;
      },
      cast(ctx) {
        const { sim, caster } = ctx;
        if (Ba(caster, 'bighead_rapid') || caster.h._bhRapid) bhStopRapid(sim, caster, true);
        const dir = { x: ctx.dir.x, y: ctx.dir.y };
        const lv = ctx.level;
        const heSec = ctx.val('heSec');

        // 立刻获得 10/15/20 层上火度，原地蓄力 0.7 秒
        bhAddHeat(sim, caster, ctx.val('instantHeat'));
        Hl(caster);
        caster.facing = Math.atan2(dir.y, dir.x);
        caster.h._bhHeUlt = { dir, lv };
        ds(sim, 'bighead_ult_he', Cs(caster.pos), caster.team, { unitId: caster.id });
        Wn(sim, caster, 'bighead_he_ult', {
          duration: heSec,
          sourceId: caster.id,
          key: 'bighead_he_ult',
          merge: 'replace',
          onExpire(s, u) {
            const st = u.h._bhHeUlt;
            u.h._bhHeUlt = null;
            if (!u.alive || !st) return;
            bhFireUltPhlegm(s, u, st.dir, st.lv);
          },
        });
      },
    },
  }),

  ai: {
    profile: { fleeHp: 0.28, recallHp: 0.36, engage: 0.96, initiator: false, diveBackline: 0.35, support: false },
    castMap: { cast_s1: 's1', leap: 's2', cast_s2: 's2', cast_ult: 'ult' },
    engageReach: null,
    threat: 0.65,
    pokeRange(n) {
      const heat = bhAiHeat(n.me);
      return heat >= 21 ? 16.6 : heat >= 11 ? 13.4 : 10.6;
    },
    bully(n) {
      if (n.inFoeRange || n.hpR < 0.44 || n.adv < 0.78) return false;
      const heat = bhAiHeat(n.me);
      return heat >= 11 || (n.nearFoe !== null && n.nearFoeD <= 9.2);
    },
    engageDist(n, t, baseD) {
      const heat = bhAiHeat(n.me);
      let d = baseD;
      if (wn(n, 's1')) {
        if (heat >= 21) d = Math.max(d, 15.6);
        else if (heat >= 11) d = Math.max(d, 13.0);
      }
      if (wn(n, 's2') && t.hp / Math.max(1, t.stats.maxHp) < 0.36 && n.adv >= 1.15) {
        d = Math.max(d, n.me.stats.attackRange + t.radius + 6.2);
      }
      return d;
    },
    combatAggro(n, t, l) {
      const me = n.me;
      const heat = bhAiHeat(me);
      let out = l;
      if (heat >= 21 || e5(me, 'bighead_float_haste')) out *= 0.84;
      else if (heat >= 11) out *= 0.92;
      if (wn(n, 'ult')) {
        const d = ye(me.pos, t.pos);
        const eta = 0.7 + d / 44;
        if (bhAiUltDmg(me, t, eta, false) >= bhAiTargetEffHp(t, eta) * 0.98) out *= 0.68;
      }
      return out;
    },
    preAct(n) {
      const me = n.me;
      // 蓄力期间保持不动，别被走位打断
      if (e5(me, 'bighead_he_s1') || e5(me, 'bighead_he_ult')) {
        n.label = 'bighead:channel';
        return true;
      }
      // 顺手把打折买的消耗品吃掉涨上火度（不占用动作）
      bhAiTrySnack(n, false);
      // 全图大招精确斩杀与远距离支援补伤害
      if (bhAiTryGlobalUlt(n)) return true;
      return false;
    },
    kite(n, t) {
      const me = n.me;
      const v = n.v;
      const act = n.act;
      if (e5(me, 'bighead_he_s1') || e5(me, 'bighead_he_ult')) return true;
      if (e5(me, 'bighead_rapid')) {
        const isClear = me.h?._bhRapid?.mode === 'clear';
        const nearD = n.nearFoeD;
        const meleeClose = n.nearFoe && n.nearFoe.stats.attackRange < 4.5 && nearD < 5.0;
        const canKillNow = bhAiS1Dmg(me, t, 0.25) * 1.8 >= bhAiTargetEffHp(t, 0.25);
        if ((meleeClose || nearD < 4.3) && !canKillNow) {
          if (wn(n, 's2', true) && Kd(n, 's2', me.pos.x - n.nearFoe.pos.x, me.pos.y - n.nearFoe.pos.y, 6.2)) return true;
          act.castSelf('s1');
          return bhAiStepAway(n, n.nearFoe || t, 2.3) || true;
        }
        if (ye(me.pos, t.pos) > (isClear ? 10.1 : 16.7) || (isClear && me.mana < 48)) {
          act.castSelf('s1');
          return false;
        }
        act.halt();
        return true;
      }
      if (v.attackWindup()) {
        act.attack(t.id);
        return true;
      }
      const atkCd = v.attackCooldown();
      const dist = ye(me.pos, t.pos);
      const range = me.stats.attackRange + t.radius;
      const hasted = e5(me, 'bighead_float_haste');
      const meleeFoe =
        n.meleeThreat() ||
        (n.nearFoe && n.nearFoe.stats.attackRange < 4.5 && n.nearFoeD < (hasted ? 7.6 : 6.8) ? n.nearFoe : null);

      // 面对近战或贴脸威胁：始终卡在 6.6~8.7 米拉扯，平攻冷却间隙就往安全方向退步
      if (meleeFoe) {
        const md = ye(me.pos, meleeFoe.pos);
        const keepDist = hasted ? 7.4 : 6.4;
        if (md < keepDist && (atkCd > n.interval * 0.34 || md < 4.6)) {
          if (bhAiStepAway(n, meleeFoe, 2.2)) return true;
        }
      } else if (t.stats.attackRange >= 4.5) {
        // 面对远程：发挥 8.8 米超长射程优势，7.2 米内平攻间隙后撤，7.2~8.8 米横向走位拉扯躲技能
        if (dist < 7.2 && atkCd > n.interval * 0.36 && !n.killable(t)) {
          if (bhAiStepAway(n, t, 2.0)) return true;
        } else if (dist >= 7.2 && dist <= range + 0.2 && atkCd > n.interval * 0.42) {
          const dx = me.pos.x - t.pos.x;
          const dy = me.pos.y - t.pos.y;
          const len = Math.hypot(dx, dy) || 1;
          const side = Math.sin(n.time * 2.1 + me.id) >= 0 ? 1 : -1;
          const sx = (-dy / len) * side;
          const sy = (dx / len) * side;
          const p = { x: me.pos.x + sx * 1.9, y: me.pos.y + sy * 1.9 };
          if (v.walkable(p) && !v.enemyStructureCovering(p, 0.2)) {
            act.moveDir(sx, sy);
            return true;
          }
        }
      }

      // 敌方残血逃跑且己方占优：平攻间隙顺势前压走砍追杀（像李广一样凶）
      if (dist > range - 0.5 && atkCd > n.interval * 0.35 && n.fightAdv >= 1.1 && t.hp / Math.max(1, t.stats.maxHp) < 0.55) {
        const dx = t.pos.x - me.pos.x;
        const dy = t.pos.y - me.pos.y;
        const len = Math.hypot(dx, dy) || 1;
        const p = { x: me.pos.x + (dx / len) * 2.0, y: me.pos.y + (dy / len) * 2.0 };
        if (v.walkable(p) && (n.diving || !v.enemyStructureCovering(p, 0.4))) {
          act.moveDir(dx / len, dy / len);
          return true;
        }
      }

      act.attack(t.id);
      return true;
    },
    fight(n, t, { me, dist, hpRatio }) {
      if (e5(me, 'bighead_he_s1') || e5(me, 'bighead_he_ult')) return true;
      // 1. 有人近身贴脸，果断交 2 技能翻墙/拉开并拿 3 秒爆发加速反打拉扯
      const threat = n.nearFoe;
      const threatD = n.nearFoeD;
      if (
        wn(n, 's2', true) &&
        threat &&
        (threatD < 4.5 || (threat.stats.attackRange < 4.5 && threatD < 5.2)) &&
        Kd(n, 's2', me.pos.x - threat.pos.x, me.pos.y - threat.pos.y, 6.2)
      ) {
        return true;
      }

      const heat = bhAiHeat(me);
      // 2. 连喷状态维护：够斩杀线或敌人跑出连喷射程时果断转大招或停喷
      if (e5(me, 'bighead_rapid')) {
        const isClear = me.h?._bhRapid?.mode === 'clear';
        if (wn(n, 'ult') && dist <= 34) {
          const aim = { x: 0, y: 0 };
          const pred = bhAiPredictUlt(n, t, aim);
          const line = bhAiCheckUltLine(n, aim, t);
          if (!line.blocked && bhAiUltDmg(me, t, pred.eta, line.splashed) >= bhAiTargetEffHp(t, pred.eta) * 1.02) {
            bhAiTrySnack(n, true);
            $s(n, 'ult', aim);
            return true;
          }
        }
        if (dist > (isClear ? 10.1 : 16.7) || (isClear && me.mana < 48)) {
          return (n.act.castSelf('s1'), true);
        }
        return true;
      }

      // 3. 精确大招斩杀 / 破甲后接大 / 高火团战核爆
      if (wn(n, 'ult') && dist <= 36) {
        const aim = { x: 0, y: 0 };
        const pred = bhAiPredictUlt(n, t, aim);
        const line = bhAiCheckUltLine(n, aim, t);
        if (!line.blocked) {
          const dmg = bhAiUltDmg(me, t, pred.eta, line.splashed);
          const effHp = bhAiTargetEffHp(t, pred.eta);
          const canKillNow = dmg >= effHp * 1.03;
          // 如果手里正好是 11~20 点淡痰且大招单发还差一点斩杀，先吐一口淡痰破双抗再接大招
          const preferShredFirst = !canKillNow && heat >= 11 && heat <= 20 && wn(n, 's1') && dist <= 13.0 && !e5(t, 'bighead_shred');
          if (
            canKillNow ||
            (!preferShredFirst &&
              ((line.cluster >= 2 && (heat >= 14 || hpRatio < 0.62)) ||
                (heat >= 26 && (hpRatio < 0.62 || uh(t) > 0.25 || D3(t) || e5(t, 'bighead_thick_slow') || n.fightAdv >= 1.35)) ||
                (hpRatio < 0.42 && dmg >= effHp * 0.72)))
          ) {
            bhAiTrySnack(n, true);
            $s(n, 'ult', aim);
            return true;
          }
        }
      }

      // 4. 一技能四档吐痰：高火连喷压制、中火浓痰炸减速、低火淡痰破甲、零火耗蓝连吐清口水
      const maxS1R = heat >= 21 ? 16.6 : heat >= 11 ? 13.3 : 9.9;
      if (wn(n, 's1') && dist <= maxS1R) {
        const allowClear = heat > 10 || me.mana >= 135 || hpRatio < 0.48 || bhAiS1Dmg(me, t, 0.28) * 2.4 >= bhAiTargetEffHp(t, 0.28);
        const allowRapid = heat < 31 || threatD >= 4.8 || hpRatio < 0.45;
        if (allowClear && allowRapid) {
          const delay = heat >= 21 && heat <= 30 ? 0.5 : 0.12;
          _s(n, t, delay, 26, Bt);
          $s(n, 's1', Bt);
          return true;
        }
      }

      // 5. 李广式凶狠追杀：敌人残血逃出射程且局势占优，2 技能前跳加速收头
      const atkR = me.stats.attackRange + t.radius;
      if (wn(n, 's2') && dist > atkR + 0.4 && dist < atkR + 6.4 && hpRatio < 0.36 && n.fightAdv >= 1.18) {
        const dx = t.pos.x - me.pos.x;
        const dy = t.pos.y - me.pos.y;
        const len = Math.hypot(dx, dy) || 1;
        if (Cl(n, dx / len, dy / len, 6.2)) {
          n.act.castDir('s2', dx / len, dy / len);
          return true;
        }
      }
      return false;
    },
    lethal(n, t, { me, dist }) {
      if (e5(me, 'bighead_he_s1') || e5(me, 'bighead_he_ult')) return false;
      // 优先检查 1 技能便宜收割（省下大招）
      const heat = bhAiHeat(me);
      const s1R = heat >= 21 ? 16.6 : heat >= 11 ? 13.3 : 9.9;
      if (wn(n, 's1') && !e5(me, 'bighead_rapid') && dist <= s1R) {
        const eta = (heat >= 21 && heat <= 30 ? 0.5 : 0.12) + dist / 26;
        if (bhAiS1Dmg(me, t, eta) >= bhAiTargetEffHp(t, eta) * 1.04) {
          _s(n, t, heat >= 21 && heat <= 30 ? 0.5 : 0.12, 26, Bt);
          $s(n, 's1', Bt);
          return true;
        }
      }
      // 其次精确核算大招斩杀线（含上火度、即涨火、双抗穿透、减伤与溅射斩杀）
      if (wn(n, 'ult') && dist <= 145) {
        const aim = { x: 0, y: 0 };
        const pred = bhAiPredictUlt(n, t, aim);
        const line = bhAiCheckUltLine(n, aim, t);
        if (!line.blocked && bhAiUltDmg(me, t, pred.eta, line.splashed) >= bhAiTargetEffHp(t, pred.eta) * 1.03) {
          bhAiTrySnack(n, true);
          $s(n, 'ult', aim);
          return true;
        }
      }
      return false;
    },
    poke(n, t, { me, dist }) {
      if (e5(me, 'bighead_he_s1') || e5(me, 'bighead_he_ult') || e5(me, 'bighead_rapid')) return false;
      const heat = bhAiHeat(me);
      const maxR = heat >= 21 ? 16.6 : heat >= 11 ? 13.3 : 9.9;
      // 0~10 点火消耗品蓝耗高，对线耗血留足蓝量；11~30 点淡痰/浓痰返冷却或炸减速，狠狠压血线
      const manaFloor = heat <= 10 ? 0.52 : heat <= 20 ? 0.24 : 0.3;
      if (wn(n, 's1') && dist <= maxR && x0(n, 's1') >= manaFloor) {
        // 31+ 点连喷只在中远安全距离或对面低血时果断架炮扫射
        if (heat >= 31 && n.nearFoeD < 5.6 && t.hp / Math.max(1, t.stats.maxHp) > 0.55) return false;
        _s(n, t, heat >= 21 && heat <= 30 ? 0.5 : 0.12, 26, Bt);
        $s(n, 's1', Bt);
        return true;
      }
      return false;
    },
    clear(n, list, isJungle, { me, minCnt, canCast, first }) {
      if (e5(me, 'bighead_rapid') || e5(me, 'bighead_he_s1') || e5(me, 'bighead_he_ult')) return false;
      const heat = bhAiHeat(me);
      // 攒到 31 层留着打团/压英雄，11~30 层穿兵清线极快，0~10 层蓝多也可快速清线
      if (heat >= 31 || (heat <= 10 && me.mana < 220) || !canCast('s1')) return false;
      if (Dd(list, 2.8, Bt) >= minCnt && ye(me.pos, Bt) <= (heat >= 21 ? 14.0 : 11.5)) {
        return ($s(n, 's1', Bt), true);
      }
      if (isJungle && first && ye(me.pos, first.pos) <= 10.5) {
        return ($s(n, 's1', first.pos), true);
      }
      return false;
    },
    flee(n, tx, ty, { nearFoe, threatened }) {
      const me = n.me;
      if (e5(me, 'bighead_rapid')) {
        if (wn(n, 's2', true) && Kd(n, 's2', tx, ty, 6.2)) return true;
        return (n.act.castSelf('s1'), true);
      }
      if (wn(n, 's2', true) && Kd(n, 's2', tx, ty, 6.2)) return true;
      // 逃跑中反手一口浓痰/淡痰减速拉扯（像李广反手射一箭）
      const heat = bhAiHeat(me);
      if (threatened && nearFoe && n.hpR > 0.22 && wn(n, 's1', true) && heat >= 11 && heat <= 20 && n.nearFoeD <= 13.0) {
        _s(n, nearFoe, 0.12, 26, Bt);
        $s(n, 's1', Bt);
        return true;
      }
      return false;
    },
  },
});

function bhAiHeat(me) {
  const hb = me.buffs && me.buffs.find((b) => b.id === 'bighead_heat');
  return hb ? hb.stacks : bhGetHeat(me);
}

function bhAiMitigateMagic(me, target, rawDmg, eta) {
  if (!target || !target.alive || target.invulnerable || target.rt?.untargetable || e5(target, 'stasis')) return 0;
  let amt = rawDmg;
  if (me.buffs) {
    let weak = 1;
    for (let i = 0; i < me.buffs.length; i++) {
      const b = me.buffs[i];
      if (b.id === 'horseman_weak') weak *= 1 - Math.min(0.8, Math.max(0, b.value || 0));
      else if (b.id === 'star_blessing') amt *= 1.15;
    }
    if (weak < 1) amt *= Math.max(0.2, weak);
  }
  let dmgRed = 1;
  let shredExpiry = false;
  let shredVal = 0.22;
  if (target.buffs) {
    for (let i = 0; i < target.buffs.length; i++) {
      const b = target.buffs[i];
      if (b.id === 'dmg_reduction') dmgRed *= 1 - Math.min(1, Math.max(0, b.value || 0));
      else if (b.id === 'paperboy_bound' && b.sourceId !== target.id) amt *= 1 - (b.value ?? 0.3);
      else if (b.id === 'bighead_shred' && b.timeLeft < eta) {
        shredExpiry = true;
        shredVal = b.value || 0.22;
      }
    }
  }
  if (dmgRed < 1) amt *= Math.max(0.2, dmgRed);
  let mr = target.stats?.mr || 0;
  // 若目标身上的破甲在大痰落地前就会消失，保守按恢复后的魔抗计算斩杀线
  if (shredExpiry) mr = mr / Math.max(0.45, 1 - shredVal);
  const effMr = Math.max(0, mr * (1 - (me.stats?.magicPen || 0)));
  return (amt * 600) / (600 + effMr);
}

function bhAiTargetEffHp(target, eta) {
  let hp = (target.hp || 0) + (target.shield || 0);
  hp += (target.stats?.hpRegen || 0) * Math.min(2.6, Math.max(0, eta));
  if (e5(target, 'restore')) hp += (target.stats?.maxHp || 0) * 0.045 * Math.min(2.0, Math.max(0, eta));
  return hp;
}

function bhAiUltDmg(me, target, eta, isSplash = false) {
  const lv = me.skills?.ult?.level || 0;
  if (lv <= 0) return 0;
  const def = Se.bighead.skills.ult;
  const curHeat = bhAiHeat(me);
  const inst = Nh(def, 'instantHeat', lv) || 0;
  const totHeat = Math.min(bhMaxHeat(), curHeat + inst);
  const base = Nh(def, 'damage', lv) + (me.stats?.ap || 0) * Nh(def, 'apRatio', lv);
  const raw = base * (1 + totHeat * (Nh(def, 'heatDmgPct', lv) || 0.025));
  return bhAiMitigateMagic(me, target, isSplash ? raw * (Nh(def, 'splashPct', lv) || 0.6) : raw, eta);
}

function bhAiS1Dmg(me, target, eta) {
  const lv = me.skills?.s1?.level || 0;
  if (lv <= 0) return 0;
  const def = Se.bighead.skills.s1;
  const heat = bhAiHeat(me);
  const mult = heat >= 21 ? Nh(def, 'thickDmgPct', lv) : heat >= 11 ? Nh(def, 'lightDmgPct', lv) : Nh(def, 'clearDmgPct', lv);
  const raw = (Nh(def, 'damage', lv) + (me.stats?.ap || 0) * Nh(def, 'apRatio', lv)) * mult;
  return bhAiMitigateMagic(me, target, raw, eta);
}

function bhAiTrySnack(n, forceForUlt) {
  const me = n.me;
  if (!me.items || !me.items[6] || !me.rt || me.rt.itemCd[6] > 0 || n.v.busy()) return false;
  const heat = bhAiHeat(me);
  if (heat >= bhMaxHeat() - 4) return false;
  if (forceForUlt || n.foes.length > 0 || n.hpR < 0.72 || n.manaR < 0.62 || (wn(n, 'ult') && heat < 48)) {
    n.v.command({ type: 'item', index: 6 });
    return true;
  }
  return false;
}

function bhAiStepAway(n, threat, stepDist) {
  const me = n.me;
  const v = n.v;
  let rx = me.pos.x - threat.pos.x;
  let ry = me.pos.y - threat.pos.y;
  const c = Math.hypot(rx, ry) || 1;
  const hLen = ye(n.home, me.pos) || 1;
  rx = rx / c + ((n.home.x - me.pos.x) / hLen) * 0.48;
  ry = ry / c + ((n.home.y - me.pos.y) / hLen) * 0.48;
  const baseAng = Math.atan2(ry, rx);
  for (const off of [0, 0.55, -0.55, 1.05, -1.05]) {
    const a = baseAng + off;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    const p = { x: me.pos.x + dx * stepDist, y: me.pos.y + dy * stepDist };
    if (v.walkable(p) && !v.enemyStructureCovering(p, 0.25)) {
      n.act.moveDir(dx, dy);
      return true;
    }
  }
  return false;
}

function bhAiPredictUlt(n, target, out) {
  const me = n.me;
  const v = n.v;
  const isRecalling = e5(target, 'recall');
  const ccLeft = uh(target);
  const isSlowed = D3(target) || e5(target, 'bighead_thick_slow');
  let vx = target.prevPos ? (target.pos.x - target.prevPos.x) / xo : 0;
  let vy = target.prevPos ? (target.pos.y - target.prevPos.y) / xo : 0;
  const spd = Math.hypot(vx, vy);
  const maxMs = Math.max(3, target.stats?.moveSpeed || 5.5);
  if (spd > maxMs * 1.9 || isRecalling || ccLeft >= 0.42 || target.anim === 'channel') {
    vx = 0;
    vy = 0;
  } else if (spd > maxMs) {
    vx = (vx / spd) * maxMs;
    vy = (vy / spd) * maxMs;
  }

  let inSkirmish = false;
  for (const ally of v.alliedHeroes()) {
    if (ally !== me && ally.alive && ye(ally.pos, target.pos) <= 6.2) {
      inSkirmish = true;
      break;
    }
  }

  const toHomeX = n.foeHome.x - target.pos.x;
  const toHomeY = n.foeHome.y - target.pos.y;
  const homeLen = Math.hypot(toHomeX, toHomeY) || 1;
  const vLen = Math.hypot(vx, vy);
  const fleeing = vLen > 1.5 && (vx * toHomeX + vy * toHomeY) / (vLen * homeLen) > 0.35;

  const dist0 = ye(me.pos, target.pos);
  let eta = 0.7 + dist0 / 44;
  const leadScale = isRecalling || ccLeft >= 0.42 ? 0 : inSkirmish ? 0.46 : fleeing ? 0.84 : 0.68;
  const leadCap = inSkirmish ? 0.65 : fleeing ? 1.55 : 1.05;
  let lead = Math.min(leadCap, eta * leadScale) * n.prof.aimLead;
  out.x = target.pos.x + vx * lead;
  out.y = target.pos.y + vy * lead;

  // 二次迭代修正飞行时间与落点
  const dist1 = Math.hypot(out.x - me.pos.x, out.y - me.pos.y);
  eta = 0.7 + dist1 / 44;
  lead = Math.min(leadCap, eta * leadScale) * n.prof.aimLead;
  out.x = target.pos.x + vx * lead;
  out.y = target.pos.y + vy * lead;

  return { eta, speed: vLen, isRecalling, ccLeft, isSlowed, inSkirmish, fleeing };
}

function bhAiCheckUltLine(n, aimPos, target) {
  const me = n.me;
  const boomRad = Nh(Se.bighead.skills.ult, 'boomRadius', Math.max(1, me.skills.ult.level)) || 4.4;
  const dx = aimPos.x - me.pos.x;
  const dy = aimPos.y - me.pos.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.2) return { blocked: false, splashed: false, cluster: 1, boomPos: aimPos };
  const ux = dx / dist;
  const uy = dy / dist;

  let blocker = null;
  let blockerProj = dist;
  for (const other of n.foesAll) {
    if (other.id === target.id || !other.alive) continue;
    const ox = other.pos.x - me.pos.x;
    const oy = other.pos.y - me.pos.y;
    const proj = ox * ux + oy * uy;
    if (proj <= 0.6 || proj >= dist - 0.35) continue;
    const perp = Math.abs(ox * uy - oy * ux);
    if (perp <= 1.2 + other.radius && proj < blockerProj) {
      blockerProj = proj;
      blocker = other;
    }
  }

  let boomPos = aimPos;
  let splashed = false;
  if (blocker) {
    const gap = ye(blocker.pos, aimPos);
    if (gap > boomRad + target.radius * 0.55) {
      return { blocked: true, splashed: false, cluster: 0, boomPos: blocker.pos };
    }
    boomPos = blocker.pos;
    splashed = true;
  }

  let cluster = 0;
  for (const f of n.foesAll) {
    if (f.alive && ye(f.pos, boomPos) <= boomRad + f.radius * 0.6) cluster++;
  }
  return { blocked: false, splashed, cluster: Math.max(1, cluster), boomPos };
}

function bhAiTryGlobalUlt(n) {
  const me = n.me;
  const v = n.v;
  if (v.busy() || !wn(n, 'ult') || n.foesAll.length === 0) return false;
  // 被敌人贴脸逼杀或正扛敌塔时不要原地站桩蓄 0.7 秒大招
  if (n.inFoeRange) return false;
  if (n.nearFoe && n.nearFoeD < 7.0 && (n.hpR < 0.72 || n.nearFoe.stats.attackRange < 4.5)) return false;

  const heat = bhAiHeat(me);
  const allies = v.alliedHeroes();
  let bestScore = 0;
  let bestAimX = 0;
  let bestAimY = 0;
  let bestLabel = 'bighead:ult-snipe';
  const aim = { x: 0, y: 0 };

  for (let i = 0; i < n.foesAll.length; i++) {
    const f = n.foesAll[i];
    if (!f.alive || f.invulnerable || f.rt?.untargetable || e5(f, 'stasis')) continue;
    const dist = ye(me.pos, f.pos);
    if (dist > 152) continue;

    const pred = bhAiPredictUlt(n, f, aim);
    const line = bhAiCheckUltLine(n, aim, f);
    if (line.blocked) continue;

    const dmg = bhAiUltDmg(me, f, pred.eta, line.splashed);
    const effHp = bhAiTargetEffHp(f, pred.eta);
    if (dmg <= 0) continue;

    // 统计目标身边的友军态势，用来判断是“精确远狙斩杀”还是“远距离支援打团补伤害”
    let nearAllyD = 1 / 0;
    let nearAlly = null;
    let alliesOnTarget = 0;
    let allyFighting = false;
    let allyLow = false;
    for (let a = 0; a < allies.length; a++) {
      const al = allies[a];
      if (al === me || !al.alive) continue;
      const ad = ye(al.pos, f.pos);
      if (ad < nearAllyD) ((nearAllyD = ad), (nearAlly = al));
      if (ad <= 6.5) alliesOnTarget++;
      if (ad <= 9.5 && (al.inCombat || f.inCombat || al.targetId === f.id || f.targetId === al.id)) {
        allyFighting = true;
        if (al.hp / Math.max(1, al.stats.maxHp) < 0.62) allyLow = true;
      }
    }

    const guaranteedHit = pred.isRecalling || pred.ccLeft >= 0.35;
    const goodHit = guaranteedHit || pred.isSlowed || pred.inSkirmish || pred.fleeing || line.cluster >= 2 || dist <= 26;
    if (dist > 64 && !goodHit) continue;
    if (dist > 95 && !guaranteedHit && !pred.inSkirmish && !pred.fleeing && line.cluster < 2) continue;

    const lethalMargin = guaranteedHit ? 1.0 : 1.03;
    const isExactKill = dmg >= effHp * lethalMargin;
    let sc = 0;
    let lbl = 'bighead:ult-snipe';

    if (isExactKill) {
      // 防止浪费大招抢一个已被两位满血队友贴脸必杀的丝血人头
      const alreadyDeadToAllies =
        alliesOnTarget >= 2 &&
        nearAlly &&
        nearAllyD <= 3.2 &&
        !allyLow &&
        !pred.fleeing &&
        f.hp < S1(nearAlly, f) * 1.3;
      if (alreadyDeadToAllies) continue;

      // 如果人在自己 10 米内、一技能或两下普攻就能顺手收掉且没有团战价值，省下大招
      const cheapLocalKill =
        dist <= me.stats.attackRange + f.radius - 0.5 &&
        !pred.fleeing &&
        f.hp + f.shield <= S1(me, f) * 1.2 &&
        line.cluster <= 1 &&
        n.hpR > 0.55;
      if (cheapLocalKill) continue;

      sc =
        110 +
        (pred.isRecalling ? 32 : 0) +
        (pred.ccLeft >= 0.35 ? 20 : 0) +
        (dist > 16 ? 16 : 0) +
        (allyLow ? 16 : 0) +
        line.cluster * 12 -
        dist * 0.14;
      lbl = 'bighead:ult-snipe';
    } else if (dist >= 15 && dist <= 125 && allyFighting) {
      // 远距离支援队友打架 + 补足爆发伤害与 60% 重减速
      const hpR = f.hp / Math.max(1, f.stats.maxHp);
      const chunkRatio = dmg / Math.max(1, effHp);
      const multiBomb = line.cluster >= 2 && (heat >= 14 || chunkRatio >= 0.28);
      const followUpChunk = chunkRatio >= 0.42 && hpR <= 0.7;
      const rescueBurst = allyLow && chunkRatio >= 0.32;
      if (multiBomb || followUpChunk || rescueBurst) {
        sc =
          58 +
          line.cluster * 18 +
          (allyLow ? 20 : 0) +
          (pred.ccLeft >= 0.25 || pred.isSlowed ? 12 : 0) +
          Math.min(28, chunkRatio * 34) +
          (heat >= 25 ? 12 : 0) -
          dist * 0.16;
        lbl = 'bighead:ult-support';
      }
    }

    if (sc > bestScore) {
      bestScore = sc;
      bestAimX = aim.x;
      bestAimY = aim.y;
      bestLabel = lbl;
    }
  }

  if (bestScore <= 0) return false;
  bhAiTrySnack(n, true);
  Bt.x = bestAimX;
  Bt.y = bestAimY;
  $s(n, 'ult', Bt);
  n.label = bestLabel;
  return true;
}

