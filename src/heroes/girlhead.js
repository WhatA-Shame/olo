// girlhead.js — 漂浮女脑袋（三形态强化普攻句 / 双弹幕 / 主动魅惑飞吻）
import { aiKit, fxKit, registerHero, sfxKit, simKit, specKit, svgKit } from '../hero-registry.js';

const { At, mkHit, mkWhoosh, mkChime, mkBoom, mkSquish } = sfxKit;
const { W, Lt, oe, Lr, qe, sn, Xt, Mt, $n } = fxKit;
const { Rs, dn, je, We, xe } = svgKit;
const { Gi, Nh, Se } = specKit;
const { FW, my, zh, gS, xS, ds, Wn, Va, Ba, Dh, Pr, ia, Cs, eu } = simKit;
const { ye, e5, wn, x0, $s, _s, Bt } = aiKit;

const GhWhite = Lt(0xffffff);
const GhWhiteSoft = Lt(0xe8f4ff);
const GhSky = Lt(0x7aeaff);
const GhSkyHot = Lt(0xbef6ff);
const GhSkyDeep = Lt(0x0a2e42);
const GhGreen = Lt(0x5cff8a);
const GhGreenHot = Lt(0xa8ffc2);
const GhGreenDeep = Lt(0x0b3618);
const GhOrange = Lt(0xffa62b);
const GhOrangeHot = Lt(0xffd25c);
const GhOrangeDeep = Lt(0x3a1c00);
const GhPink = Lt(0xff74c6);
const GhPinkHot = Lt(0xffc2eb);
const GhYellow = Lt(0xffe65c);
const GhDeep = Lt(0x4a102e);
const GhDark = Lt(0x181c28);

const GH_EMOTES = ['taunt', 'joke', 'dance', 'cheer'];

const GH_EMOTE_LINES = {
  taunt: [
    '你刚刚那眼神是不是在霸凌我呀？',
    '别跑呀过来听我讲讲我三岁有多惨！',
    '站住听我念叨完再走嘛小呆瓜！',
  ],
  joke: [
    '医生说我双相我也分不清想亲还是想骂！',
    '刚才那位没蓝条的哥们真是一滴都不掉呀！',
    '你看我像不像飘在半空的小喇叭呀嘻嘻！',
  ],
  dance: [
    '左边摇完右边晃转圈圈也能继续念你！',
    '看我空中转体八百度花式碎碎念攻击！',
    '跟着我的节奏左边画心右边画大饼！',
  ],
  cheer: [
    '好耶好耶全场最吵小天才闪亮登场啦！',
    '掌声尖叫在哪里不鼓掌我可要开喷咯！',
    '加油加油对面心态马上就被我念崩啦！',
  ],
};

// 技能主动自动寻敌弹幕台词
const GH_LINES_SHRIEK = [
  '啊啊啊啊啊啊！别再逼我说话了！！',
  '啊啊啊烦死啦全部给我闭嘴啊啊！',
  '救命啊好吵好烦啊啊啊啊啊！！',
];

const GH_LINES_KISS = [
  '么么哒小甜心过来贴贴亲一口嘛♥',
  '最喜欢你啦给你比个大大爱心啾咪♥',
  '今天也要元气满满呀么么哒小宝贝～',
];

const GH_LINES_FURY = [
  {
    audio: '我操你妈的臭傻逼，再跑老娘把你头拧下来！！',
    mask: '~￥%*#@！！再跑把你头拧下来！！',
  },
  {
    audio: '你个废物狗东西，滚回你妈肚子里重造去吧！！',
    mask: '#@*%￥~！！滚回去重造去吧！！',
  },
  {
    audio: '妈的个逼崽子还敢跑，站住让老娘撕烂你的嘴！！',
    mask: '~￥%*#@@！站住让我撕烂你的嘴！！',
  },
];

// 形态强化普攻台词：每个技能给一句话（10~12字，每发普攻吐2字，用完才回归普通形态）
const GH_FORM_AA_LINES = {
  shriek: [
    '把你蓝条吼干掉！！',
    '别想留蓝啦交出来！',
    '啊啊啊蓝全烧光！！',
  ],
  kiss: [
    '乖乖站好给你奶一口',
    '最喜欢你啦快回血吧',
    '过来抱抱伤全好啦～',
  ],
  fury: [
    '~￥%*#@把头拧掉！',
    '#@*%￥站着别跑！！',
    '~￥%*#撕烂你的嘴！',
  ],
};

function ghPickArr(arr, h, key) {
  if (!arr || !arr.length) return '';
  const idx = (((h[key] || 0) % arr.length) + arr.length) % arr.length;
  h[key] = idx + 1;
  return arr[idx];
}

function ghForm(unit) {
  if (!unit) return 'none';
  if (Ba(unit, 'girlhead_form_shriek')) return 'shriek';
  if (Ba(unit, 'girlhead_form_kiss')) return 'kiss';
  if (Ba(unit, 'girlhead_form_fury')) return 'fury';
  return 'none';
}

function ghFormBuffId(form) {
  if (form === 'shriek') return 'girlhead_form_shriek';
  if (form === 'kiss') return 'girlhead_form_kiss';
  if (form === 'fury') return 'girlhead_form_fury';
  return '';
}

function ghHasManaBar(u) {
  const baseMax = u?.rt?.base?.maxMana ?? u?.stats?.maxMana ?? 0;
  return baseMax > 0;
}

function ghClearForms(sim, unit) {
  Va(sim, unit, 'girlhead_form_shriek');
  Va(sim, unit, 'girlhead_form_kiss');
  Va(sim, unit, 'girlhead_form_fury');
}

function ghEmitEmoteSpeech(sim, unit, emotePick) {
  const h = unit.h;
  const pool = GH_EMOTE_LINES[emotePick] || GH_EMOTE_LINES.taunt;
  const line = ghPickArr(pool, h, `_ghEmoteLine_${emotePick}`) || '听我说话！！';
  const chars = Array.from(line).filter((c) => c.trim().length > 0);
  const seq = (h._ghEmoteSeq || 0) + 1;

  h._ghEmoteChars = chars;
  h._ghEmoteCursor = 0;
  h._ghEmoteKind = emotePick;
  h._ghEmoteSeq = seq;
  h._ghEmoteAt = sim.state.time;
  h._ghEmoteForm = 'none';

  sim.emit({
    type: 'girlheadSpeech',
    unitId: unit.id,
    heroId: unit.heroId,
    team: unit.team,
    slot: 'girlhead_emote',
    audioText: line,
    displayText: line,
    style: 'girlhead_basic',
    emote: emotePick,
    emoteSeq: seq,
    tailKind: 'none',
    charMs: 12,
    pauseMs: 0,
    holdMs: 22000,
    pos: { x: unit.pos.x, y: unit.pos.y },
  });
}

function ghEmitFormAASpeech(sim, unit, form) {
  const h = unit.h;
  const pool = GH_FORM_AA_LINES[form] || GH_FORM_AA_LINES.shriek;
  const line = ghPickArr(pool, h, `_ghFormLine_${form}`) || '听我说话！！';
  const chars = Array.from(line).filter((c) => c.trim().length > 0);
  const seq = (h._ghEmoteSeq || 0) + 1;

  h._ghEmoteChars = chars;
  h._ghEmoteCursor = 0;
  h._ghEmoteKind = h._ghLastEmote || 'taunt';
  h._ghEmoteSeq = seq;
  h._ghEmoteAt = sim.state.time;
  h._ghEmoteForm = form;

  const style = form === 'shriek' ? 'girlhead_shriek' : form === 'kiss' ? 'girlhead_kiss' : 'girlhead_fury';
  sim.emit({
    type: 'girlheadSpeech',
    unitId: unit.id,
    heroId: unit.heroId,
    team: unit.team,
    slot: 'girlhead_emote',
    audioText: '',
    displayText: line,
    style,
    emote: h._ghEmoteKind,
    emoteSeq: seq,
    tailKind: 'none',
    charMs: 12,
    pauseMs: 0,
    holdMs: 600000,
    pos: { x: unit.pos.x, y: unit.pos.y },
  });

  return Math.max(1, Math.ceil(chars.length / 2));
}

function ghPickBarrageTarget(sim, unit, form, seekRange, healRange) {
  if (form === 'kiss') {
    const allies = Pr(
      sim,
      unit.pos,
      healRange,
      (u) =>
        u.alive &&
        u.kind === 'hero' &&
        u.team === unit.team &&
        u.id !== unit.id &&
        !u.rt?.untargetable &&
        u.hp < u.stats.maxHp * 0.99,
    );
    if (allies.length > 0) {
      let bestAlly = allies[0];
      let bestScore = bestAlly.hp / Math.max(1, bestAlly.stats.maxHp);
      for (let i = 1; i < allies.length; i++) {
        const sc = allies[i].hp / Math.max(1, allies[i].stats.maxHp);
        if (sc < bestScore) {
          bestScore = sc;
          bestAlly = allies[i];
        }
      }
      return bestAlly;
    }
  }

  const foeFilter = ia(unit.team);
  const enemies = Pr(
    sim,
    unit.pos,
    seekRange,
    (u) => foeFilter(u) && (!u.visible || u.visible[unit.team]),
  );
  if (enemies.length === 0) return null;

  let bestHero = null;
  let bestHeroD2 = 1e18;
  let bestOther = null;
  let bestOtherD2 = 1e18;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    const dx = e.pos.x - unit.pos.x;
    const dy = e.pos.y - unit.pos.y;
    const d2 = dx * dx + dy * dy;
    if (e.kind === 'hero' || e.isHeroClone) {
      if (d2 < bestHeroD2) {
        bestHeroD2 = d2;
        bestHero = e;
      }
    } else if (d2 < bestOtherD2) {
      bestOtherD2 = d2;
      bestOther = e;
    }
  }
  return bestHero || bestOther;
}

function ghFireChatterMissile(sim, unit, bar) {
  if (!unit || !unit.alive || !bar) return;
  const pv = Se.girlhead.passive.values;
  const seekRange = pv.seekRange || 9.75;
  const s2Def = Se.girlhead.skills.s2;
  const healRange = s2Def.values.healRange || 6.6;
  const form = bar.form;

  const shotIdx = bar.shotsFired;
  bar.shotsFired++;

  const chars = bar.chars || [];
  const totalShots = bar.totalShots || 8;
  const chunkStart = Math.floor((shotIdx * chars.length) / totalShots);
  const chunkEnd = Math.max(chunkStart + 1, Math.floor(((shotIdx + 1) * chars.length) / totalShots));
  const glyph = chars[chunkStart] || (form === 'shriek' ? '啊' : form === 'kiss' ? '奶' : '#');

  const target = ghPickBarrageTarget(sim, unit, form, seekRange, healRange);
  if (!target) return;

  const isAllyHeal = target.team === unit.team;
  const visual =
    form === 'shriek' ? 'girlhead_shriek' : form === 'kiss' ? 'girlhead_kiss' : 'girlhead_fury';
  const speed = form === 'fury' ? 11.2 : 9.6;

  const heroLv = Math.max(1, unit.level || 1);
  const ap = unit.stats?.ap || 0;
  const ad = unit.stats?.ad || 0;
  const s1Lv = Math.max(1, Math.min(6, unit.skills?.s1?.level || 1));
  const s2Lv = Math.max(1, Math.min(6, unit.skills?.s2?.level || 1));
  const uLv = Math.max(1, Math.min(3, unit.skills?.ult?.level || 1));

  const launchDist = Math.hypot(target.pos.x - unit.pos.x, target.pos.y - unit.pos.y);

  const p = FW(sim, {
    visual,
    owner: unit,
    from: unit.pos,
    target,
    speed,
    radius: 0.28,
    onHit(s, proj, u) {
      if (!u || !u.alive) return true;
      const src = s.byId.get(proj.ownerId) || unit;
      if (!src || !src.alive) return true;

      if (u.team === src.team) {
        if (form === 'kiss' && u.id !== src.id) {
          const healAmt = Nh(s2Def, 'barrageHeal', s2Lv) + ap * (s2Def.values.barrageHealAp || 0.24);
          xS(s, src, u, healAmt);
          ds(s, 'girlhead_kiss_heal', Cs(u.pos), src.team, { unitId: src.id, targetId: u.id });
        }
        return true;
      }

      const d = Math.hypot(u.pos.x - proj.ghSx, u.pos.y - proj.ghSy);
      const effDist = Number.isFinite(d) ? d : launchDist;
      const tNorm = Math.max(0, Math.min(1, (effDist - 3.0) / Math.max(0.5, seekRange - 3.0)));
      const distRatio = form === 'fury' ? 1 - tNorm * 0.65 : 1 - tNorm * 0.72;

      if (form === 'shriek') {
        const s1Def = Se.girlhead.skills.s1;
        let drained = 0;
        if (ghHasManaBar(u) && u.mana > 0) {
          const flat = Nh(s1Def, 'manaDrain', s1Lv);
          const pct =
            (u.stats?.maxMana || 0) *
            ((pv.manaDrainMaxPctBase || 0.01) + (pv.manaDrainMaxPctPerLevel || 0.0015) * heroLv);
          const want = (flat + pct) * distRatio;
          drained = Math.min(u.mana, want);
          u.mana = Math.max(0, u.mana - drained);
        }
        const dmg =
          (Nh(s1Def, 'barrageDamage', s1Lv) + ap * (s1Def.values.barrageApRatio || 0.3)) * distRatio +
          drained * (s1Def.values.drainToDmg || 0.88);
        zh(s, src, u, dmg, 'magic', 's1');
        ds(s, 'girlhead_shriek_hit', Cs(u.pos), src.team, { unitId: src.id, targetId: u.id });
        if (drained > 0) {
          ds(s, 'girlhead_shriek_burn', Cs(u.pos), src.team, { unitId: src.id, targetId: u.id, drained });
        }
        return true;
      }

      if (form === 'kiss') {
        const dmg = (Nh(s2Def, 'barrageDamage', s2Lv) + ap * (s2Def.values.barrageApRatio || 0.28)) * distRatio;
        if (ghHasManaBar(u) && u.mana > 0) {
          const drain = Math.min(u.mana, (18 + 4 * s2Lv) * distRatio);
          u.mana = Math.max(0, u.mana - drain);
        }
        zh(s, src, u, dmg, 'magic', 's2');
        ds(s, 'girlhead_chatter_hit', Cs(u.pos), src.team, { unitId: src.id, targetId: u.id });
        return true;
      }

      // 3 技能怒容弹幕：高额物理弹幕伤害
      const ultDef = Se.girlhead.skills.ult;
      const dmg =
        (Nh(ultDef, 'barrageDamage', uLv) +
          ad * Nh(ultDef, 'barrageAdRatio', uLv) +
          ap * Nh(ultDef, 'barrageApRatio', uLv)) *
        distRatio;
      zh(s, src, u, dmg, 'physical', 'ult');
      ds(s, 'girlhead_fury_hit', Cs(u.pos), src.team, { unitId: src.id, targetId: u.id });
      return true;
    },
  });

  p.ghGlyph = glyph;
  p.ghSpeechSeq = bar.seq;
  p.ghSlotIdx = chunkStart;
  p.ghChunkStart = chunkStart;
  p.ghChunkEnd = chunkEnd;
  p.ghSx = unit.pos.x;
  p.ghSy = unit.pos.y;
  p.ghArcSide = isAllyHeal ? 0 : shotIdx % 2 === 0 ? -0.45 : 0.45;
}

function ghStartSkillForm(sim, caster, targetForm) {
  const h = caster.h;
  const pv = Se.girlhead.passive.values;

  // 1. 切换形态并挂出该形态的强化普攻句子（不设时间倒计时，用完这句话的强化普攻才结束）
  ghClearForms(sim, caster);
  const aaCount = ghEmitFormAASpeech(sim, caster, targetForm);
  const formBuffId = ghFormBuffId(targetForm);
  Wn(sim, caster, formBuffId, {
    duration: Infinity,
    stacks: aaCount,
    maxStacks: aaCount,
    sourceId: caster.id,
    key: 'girlhead_form',
  });

  // 2. 同时启动技能主动自动寻敌弹幕（停顿 1 秒后自动射出 8 发）
  const barrageDur = pv.barrageDur || 4.0;
  Wn(sim, caster, 'girlhead_chatter', {
    duration: barrageDur,
    sourceId: caster.id,
    key: 'girlhead_chatter',
    merge: 'replace',
  });

  let audioText = '';
  let displayText = '';
  let style = 'girlhead_shriek';
  let gainMul = 1;
  let scaleBoost = 1;
  let tailKind = 'none';
  let charPatch = null;

  if (targetForm === 'shriek') {
    const line = ghPickArr(GH_LINES_SHRIEK, h, '_ghLineShriek');
    audioText = line;
    displayText = line;
    style = 'girlhead_shriek';
    gainMul = 1.8;
    scaleBoost = 1.14;
    tailKind = 'ult_surge';
    charPatch = { baseHz: 465, speed: 14.2, fx: ['echo'], fxAmt: 0.25 };
  } else if (targetForm === 'kiss') {
    const line = ghPickArr(GH_LINES_KISS, h, '_ghLineKiss');
    audioText = line;
    displayText = line;
    style = 'girlhead_kiss';
    tailKind = 'rise';
    charPatch = { baseHz: 430, speed: 11.8 };
  } else {
    const line = ghPickArr(GH_LINES_FURY, h, '_ghLineFury');
    audioText = line.audio;
    displayText = line.mask;
    style = 'girlhead_fury';
    tailKind = 'ult_surge';
    charPatch = { baseHz: 335, speed: 13.8 };
  }

  const seq = (h._ghSpeechSeq || 0) + 1;
  h._ghSpeechSeq = seq;
  const chars = Array.from(displayText).filter((c) => c.trim().length > 0);
  h._ghBarrage = {
    form: targetForm,
    seq,
    chars,
    totalShots: pv.barrageShots || 8,
    shotsFired: 0,
    waitLeft: pv.barragePause || 1.0,
    cdLeft: 0,
    interval: pv.barrageInterval || 0.36,
  };

  sim.emit({
    type: 'girlheadSpeech',
    unitId: caster.id,
    heroId: caster.heroId,
    team: caster.team,
    slot: targetForm === 'shriek' ? 'skill1' : targetForm === 'kiss' ? 'skill2' : 'ult',
    audioText,
    displayText,
    style,
    scaleBoost,
    gainMul,
    tailKind,
    charPatch,
    charMs: 16,
    pauseMs: 950,
    holdMs: 3950,
    speechSeq: seq,
    pos: { x: caster.pos.x, y: caster.pos.y },
  });

  const fxName =
    targetForm === 'shriek'
      ? 'girlhead_switch_shriek'
      : targetForm === 'kiss'
        ? 'girlhead_switch_kiss'
        : 'girlhead_switch_fury';
  ds(sim, fxName, Cs(caster.pos), caster.team, { unitId: caster.id });
}

registerHero({
  id: 'girlhead',
  data: {
    id: 'girlhead',
    name: '漂浮女脑袋',
    title: '变脸念叨怪',
    role: 'mage',
    roleName: '法师',
    lane: 'bot',
    laneText: '辅助',
    laneSub: '中路',
    difficulty: 2,
    lore: '靠一张嘴就能统治战场的聒噪小女孩。放技能既会放出自动追踪弹幕，又会切入对应情绪形态把台词当成强化普攻的子弹，说完那句话、打完那些强化普攻才会变回普通脸。',
    tips: '普通说话呈白色，普攻每发吐 2 字；放技能后会进入对应形态（显示在左下 Buff 栏）并自动射出 8 发寻敌弹幕，同时把该技能台词挂在头上作为强化普攻弹药（1 技能淡蓝烧蓝、2 技能绿色奶队友+主动魅惑飞吻、3 技能橙黄高伤标人），整句打完才恢复普通形态！',
    attackType: 'ranged',
    radius: 0.62,
    palette: { primary: '#ff74c6', secondary: '#28101c', accent: '#ffe65c', glow: '#ffc2eb' },
    base: {
      hp: 2760,
      mana: 520,
      ad: 152,
      armor: 74,
      mr: 52,
      attackSpeed: 0.9,
      moveSpeed: 5.55,
      attackRange: 6.6,
      hpRegen: 7.5,
      manaRegen: 4.6,
    },
    growth: {
      hp: 205,
      mana: 115,
      ad: 10.5,
      armor: 13,
      mr: 6.5,
      attackSpeedPct: 0.018,
    },
    basicAttack: {
      windup: 0.26,
      damageType: 'physical',
      projectile: 'girlhead_basic',
      projectileSpeed: 16.5,
    },
    passive: {
      name: '双线嘴炮',
      brief: '普通普攻白色接龙吐字；放技能切形态，打完台词强化普攻才结束',
      tags: ['poke', 'buff'],
      desc: '平时普攻循环触发白色互动台词并每发吐出 2 字，整句说完再换下一句；施放技能时除了停顿 1 秒后自动连发 8 枚 9.75 米寻敌弹幕外，还会切换至对应形态（无时间限制，打完该技能台词的全部强化普攻后回归普通形态）。',
      values: {
        barrageDur: 4.0,
        barragePause: 1.0,
        barrageInterval: 0.36,
        barrageShots: 8,
        seekRange: 9.75,
        manaDrainMaxPctBase: 0.01,
        manaDrainMaxPctPerLevel: 0.0015,
      },
    },
    skills: {
      s1: {
        slot: 's1',
        name: '尖啸',
        brief: '淡蓝声波震伤并自动烧蓝连发，淡蓝强化普攻持续烧蓝',
        tags: ['burst', 'poke'],
        maxLevel: 6,
        cooldown: [10.5, 9.8, 9.1, 8.4, 7.7, 7.0],
        manaCost: [85, 94, 102, 111, 119, 128],
        castTime: 0.2,
        cast: { type: 'self', radius: 5.8 },
        desc: '震伤周围 5.8 米敌人 45~145(+25%法强) 魔伤，并自动连发 8 枚淡蓝声波弹（每发 60~173(+30%法强) 魔伤并烧蓝 44~114(+1%~3.25%最大蓝量) 转为 88% 魔伤）。切入尖啸形态，淡蓝强化普攻烧蓝 36~96(+1%~3.25%最大蓝量) 并附 35~110(+30%法强) 魔伤，打完本句结束。',
        values: {
          damage: [45, 65, 85, 105, 125, 145],
          apRatio: [0.25, 0.25, 0.25, 0.25, 0.25, 0.25],
          barrageDamage: [60, 83, 105, 128, 150, 173],
          barrageApRatio: 0.3,
          manaDrain: [44, 58, 72, 86, 100, 114],
          drainToDmg: 0.88,
          aaManaDrain: [36, 48, 60, 72, 84, 96],
          aaBonus: [35, 50, 65, 80, 95, 110],
          aaApRatio: 0.3,
          range: 5.8,
        },
      },
      s2: {
        slot: 's2',
        name: '飞吻',
        brief: '射出大飞吻魅惑敌人，并切入绿色飞吻形态普攻奶队友',
        tags: ['control', 'heal'],
        maxLevel: 6,
        cooldown: [10.0, 9.4, 8.8, 8.2, 7.6, 7.0],
        manaCost: [85, 94, 102, 111, 119, 128],
        castTime: 0.24,
        cast: { type: 'direction', range: 10.5, width: 1.44 },
        desc: '抬手嘟嘴朝目标方向飞出一记超大爱心飞吻，命中敌人造成 90~290(+55%法强) 魔法伤害并魅惑 1.1~1.7 秒（不给自己回血），同时自动连发 8 枚绿色飞吻优先治疗 6.6 米内残血队友（45~120(+24%法强)）或造成 50~138(+28%法强) 魔伤。切入飞吻形态，绿色强化普攻可攻击队友纯治疗 80~220(+45%法强) 生命或对敌附加 25~88(+28%法强) 魔伤，打完本句结束。',
        values: {
          damage: [90, 130, 170, 210, 250, 290],
          apRatio: [0.55, 0.55, 0.55, 0.55, 0.55, 0.55],
          charmDur: [1.1, 1.22, 1.34, 1.46, 1.58, 1.7],
          speed: 15.5,
          kissRange: 10.5,
          kissWidth: 0.72,
          barrageHeal: [45, 60, 75, 90, 105, 120],
          barrageHealAp: 0.24,
          barrageDamage: [50, 68, 85, 103, 120, 138],
          barrageApRatio: 0.28,
          autoHeal: [80, 108, 136, 164, 192, 220],
          autoHealAp: 0.45,
          aaBonus: [25, 38, 50, 63, 75, 88],
          aaApRatio: 0.28,
          healRange: 6.6,
        },
      },
      ult: {
        slot: 'ult',
        name: '怒容',
        brief: '橙黄高伤脏话轰炸，橙黄强化普攻标人由队友引爆',
        tags: ['burst', 'buff'],
        maxLevel: 3,
        cooldown: [16, 13, 10],
        manaCost: [119, 136, 153],
        castTime: 0.24,
        cast: { type: 'self', radius: 6.2 },
        desc: '震伤 6.2 米敌人 95/150/210(+45%物攻)(+20%法强) 物理伤害，并自动连发 8 枚橙黄高伤追踪弹幕（每发 144/219/300(+53/60/68%物攻)(+23/28/33%法强) 物伤）。切入怒容形态，橙黄强化普攻附 44/81/119(+31%物攻) 物伤并标记敌人 4.5 秒，队友攻击引爆造成 175/288/400(+94%物攻)(+44%法强) 物伤，打完本句结束。',
        values: {
          damage: [95, 150, 210],
          adRatio: [0.45, 0.45, 0.45],
          apRatio: [0.2, 0.2, 0.2],
          barrageDamage: [144, 219, 300],
          barrageAdRatio: [0.53, 0.6, 0.68],
          barrageApRatio: [0.23, 0.28, 0.33],
          aaBonus: [44, 81, 119],
          aaAdRatio: 0.31,
          markDamage: [175, 288, 400],
          markAdRatio: 0.94,
          markApRatio: 0.44,
          markDur: 4.5,
          range: 6.2,
        },
      },
    },
  },

  builds: [
    {
      name: '变脸法爆弹幕流',
      items: [
        'betel_nut',
        'spray_can',
        'roller_shoes',
        'skate_shoes',
        'radio',
        'wild_dog_milk',
        'baijiu',
        'ddvp_concentrate',
        'suona',
      ],
    },
    {
      name: '飞吻魅惑奶辅流',
      items: [
        'milk_tea',
        'power_bank',
        'roller_shoes',
        'skate_shoes',
        'lunchbox',
        'ginger_tea',
        'wild_dog_milk',
        'big_whistle',
        'steel_basin',
        'fire_hydrant',
      ],
    },
    {
      name: '怒容物攻集火流',
      items: [
        'spicy_strips',
        'baton',
        'roller_shoes',
        'skate_shoes',
        'brick',
        'nail_gun',
        'sledgehammer',
        'pry_bar',
        'airbag',
      ],
    },
  ],

  vfxPalette: { glow: GhPink, hot: GhYellow, deep: GhDeep, accent: GhOrange, dark: GhDark },

  radar: { survive: 4.4, damage: 8.8, control: 6.8, mobility: 6.4, ease: 7.5 },

  kart: { id: 'girlhead', name: '漂浮女脑袋', kit: 'girlhead', native: true },

  codex: {
    tag: '技能自动弹幕 / 强化普攻台词 / 魅惑飞吻',
    quote: '把我说的话当子弹全吐完，老娘才算消气！！',
  },

  sfx: {
    lib: {
      atk_girlhead: At(
        '普攻',
        '漂浮女脑袋·互动毒舌出手',
        (n) => {
          const t = n.drive(1.5);
          n.osc({ w: 'triangle', f: 680, f1: 390, ft: 0.08, a: 0.002, d: 0.11, g: 0.64, to: t });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 1950, Q: 1.8, a: 0.002, d: 0.08, g: 0.44, to: t });
        },
        { loud: -14, len: 0.14, gap: 0.06, poly: 3, prio: 1, rev: 0.1 },
      ),
      hit_girlhead: At(
        '普攻',
        '漂浮女脑袋·白色字弹啪嗒命中',
        (n) => {
          const t = n.drive(1.7);
          n.osc({ w: 'triangle', f: 560, f1: 190, ft: 0.09, a: 0.001, d: 0.12, g: 0.72, to: t });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 1850, Q: 1.8, a: 0.002, d: 0.09, g: 0.48, to: t });
        },
        { loud: -13, len: 0.15, gap: 0.05, poly: 4, prio: 2, rev: 0.12 },
      ),
      cast_girlhead_s1: At(
        '技能施放',
        '漂浮女脑袋·崩溃尖啸爆发',
        (n) => {
          const t = n.drive(2.2);
          n.osc({ w: 'sawtooth', f: 760, f1: 1280, ft: 0.24, a: 0.004, d: 0.32, g: 0.74, to: t });
          n.ring(980, [1, 1.49, 1.98], { a: 0.004, d: 0.26, g: 0.38, to: t });
          n.noise({ k: 'white', flt: 'bandpass', fc: 2600, Q: 1.4, a: 0.005, d: 0.28, g: 0.42, to: t });
        },
        { loud: -9, len: 0.36, gap: 0.1, poly: 2, prio: 3, rev: 0.22 },
      ),
      cast_girlhead_s2: At(
        '技能施放',
        '漂浮女脑袋·抬手飞吻施放',
        (n) => {
          const t = n.drive(1.6);
          // 嘴唇啵音 + 上扬甜美和弦滑音
          n.osc({ w: 'sine', f: 420, f1: 1080, ft: 0.08, a: 0.002, d: 0.1, g: 0.72, to: t });
          n.osc({ w: 'triangle', f: 740, f1: 1480, ft: 0.18, t: 0.06, a: 0.004, d: 0.2, g: 0.62, to: t });
          n.ring(880, [1, 1.25, 1.5, 2.0], { t: 0.06, a: 0.004, d: 0.26, g: 0.44, to: t });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 2600, Q: 2.2, t: 0.05, a: 0.003, d: 0.14, g: 0.36, to: t });
        },
        { loud: -9, len: 0.36, gap: 0.08, poly: 2, prio: 3, rev: 0.22 },
      ),
      cast_girlhead_ult: mkBoom('技能施放', '漂浮女脑袋·撕破脸皮怒容', 180, 58, 1650, -9, 0.38, 2.5),
      proj_gh_basic: mkWhoosh('技能特效', '漂浮女脑袋·普通字弹', 520, 880, 1800, -15, 0.14),
      proj_gh_chatter: mkWhoosh('技能特效', '漂浮女脑袋·自动弹幕发射', 660, 940, 1750, -15, 0.13),
      proj_gh_shriek: At(
        '技能特效',
        '漂浮女脑袋·尖啸声波弹',
        (n) => {
          const t = n.drive(1.7);
          n.osc({ w: 'sawtooth', f: 980, f1: 1480, ft: 0.1, a: 0.002, d: 0.14, g: 0.58, to: t });
          n.noise({ k: 'white', flt: 'bandpass', fc: 3100, Q: 2.0, a: 0.002, d: 0.09, g: 0.32, to: t });
        },
        { loud: -13, len: 0.16, gap: 0.05, poly: 4, prio: 2, rev: 0.14 },
      ),
      proj_gh_kiss: At(
        '技能特效',
        '漂浮女脑袋·绿色治疗弹幕',
        (n) => {
          const t = n.drive(1.3);
          n.osc({ w: 'sine', f: 784, f1: 1175, ft: 0.12, a: 0.003, d: 0.15, g: 0.54, to: t });
          n.ring(1046, [1, 1.5], { a: 0.003, d: 0.16, g: 0.32, to: t });
        },
        { loud: -14, len: 0.18, gap: 0.05, poly: 4, prio: 1, rev: 0.18 },
      ),
      proj_gh_kiss_big: At(
        '技能特效',
        '漂浮女脑袋·大飞吻破空飞出',
        (n) => {
          const t = n.drive(1.5);
          n.osc({ w: 'sine', f: 659, f1: 1318, ft: 0.18, a: 0.003, d: 0.24, g: 0.62, to: t });
          n.ring(988, [1, 1.25, 1.5, 2.0], { a: 0.003, d: 0.26, g: 0.42, to: t });
          n.noise({ k: 'white', flt: 'bandpass', fc: 3200, Q: 1.6, a: 0.004, d: 0.22, g: 0.34, to: t });
        },
        { loud: -10, len: 0.3, gap: 0.07, poly: 2, prio: 2, rev: 0.22 },
      ),
      proj_gh_fury: At(
        '技能特效',
        '漂浮女脑袋·怒容橙黄重弹',
        (n) => {
          const t = n.drive(1.9);
          n.osc({ w: 'sawtooth', f: 380, f1: 145, ft: 0.13, a: 0.002, d: 0.16, g: 0.66, to: t });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 1450, Q: 1.4, a: 0.002, d: 0.13, g: 0.44, to: t });
        },
        { loud: -12, len: 0.18, gap: 0.05, poly: 4, prio: 2, rev: 0.14 },
      ),
      hit_gh_chatter: mkHit('技能特效', '漂浮女脑袋·碎碎念命中', 620, 280, 1750, -14, 0.14, 1.6),
      hit_gh_shriek: At(
        '技能特效',
        '漂浮女脑袋·尖啸震伤命中',
        (n) => {
          const t = n.drive(2.1);
          n.osc({ w: 'sawtooth', f: 1120, f1: 360, ft: 0.1, a: 0.001, d: 0.15, g: 0.68, to: t });
          n.noise({ k: 'white', flt: 'bandpass', fc: 2800, Q: 1.7, a: 0.002, d: 0.11, g: 0.46, to: t });
        },
        { loud: -12, len: 0.18, gap: 0.05, poly: 4, prio: 2, rev: 0.16 },
      ),
      hit_gh_kiss: mkChime('技能特效', '漂浮女脑袋·飞吻弹命中', 740, [1, 1.5], -13, 0.18),
      hit_gh_kiss_big: At(
        '技能特效',
        '漂浮女脑袋·大飞吻爆心命中',
        (n) => {
          const t = n.drive(1.7);
          n.osc({ w: 'sine', f: 520, f1: 220, ft: 0.12, a: 0.002, d: 0.22, g: 0.72, to: t });
          n.ring(880, [1, 1.26, 1.5, 2.0], { a: 0.002, d: 0.28, g: 0.56, to: t });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 2400, Q: 1.5, a: 0.002, d: 0.18, g: 0.36, to: t });
        },
        { loud: -9, len: 0.3, gap: 0.06, poly: 2, prio: 3, rev: 0.24 },
      ),
      hit_gh_fury: mkHit('技能特效', '漂浮女脑袋·怒容重击命中', 250, 78, 1550, -10, 0.22, 2.6),
      fx_gh_switch: mkSquish('技能特效', '漂浮女脑袋·啪嗒变脸', 440, 920, -15, 0.18),
      fx_gh_kiss_cast: At(
        '技能特效',
        '漂浮女脑袋·嘟嘴飞吻啵声',
        (n) => {
          const t = n.drive(1.4);
          n.osc({ w: 'sine', f: 480, f1: 1180, ft: 0.07, a: 0.002, d: 0.1, g: 0.68, to: t });
          n.osc({ w: 'triangle', f: 1180, f1: 1560, ft: 0.1, t: 0.05, a: 0.002, d: 0.14, g: 0.42, to: t });
        },
        { loud: -11, len: 0.2, gap: 0.06, poly: 2, prio: 2, rev: 0.16 },
      ),
      fx_gh_mana_burn: At(
        '技能特效',
        '漂浮女脑袋·尖啸烧蓝吸魔',
        (n) => {
          const t = n.drive(1.8);
          // 电流抽蓝下扫嘶嘶声 + 清脆蓝晶碎裂
          n.osc({ w: 'sawtooth', f: 1560, f1: 420, ft: 0.15, a: 0.002, d: 0.18, g: 0.58, to: t });
          n.ring(1320, [1, 1.41, 1.73], { a: 0.002, d: 0.16, g: 0.42, to: t });
          n.noise({ k: 'white', flt: 'bandpass', fc: 3800, Q: 2.2, a: 0.002, d: 0.12, g: 0.36, to: t });
        },
        { loud: -11, len: 0.22, gap: 0.06, poly: 3, prio: 2, rev: 0.16 },
      ),
      fx_gh_heal: At(
        '技能特效',
        '漂浮女脑袋·绿色奶队友回血',
        (n) => {
          const t = n.drive(1.3);
          n.osc({ w: 'sine', f: 523, f1: 784, ft: 0.14, a: 0.003, d: 0.24, g: 0.58, to: t });
          n.ring(659, [1, 1.25, 1.5, 2.0], { t: 0.02, a: 0.003, d: 0.24, g: 0.46, to: t });
          n.noise({ k: 'pink', flt: 'bandpass', fc: 2800, Q: 2.5, a: 0.004, d: 0.14, g: 0.2, to: t });
        },
        { loud: -11, len: 0.28, gap: 0.06, poly: 3, prio: 2, rev: 0.22 },
      ),
      fx_gh_kiss_charm: At(
        '技能特效',
        '漂浮女脑袋·大飞吻魅惑定身',
        (n) => {
          const t = n.drive(1.5);
          n.osc({ w: 'sine', f: 587, f1: 880, ft: 0.14, a: 0.002, d: 0.24, g: 0.62, to: t });
          n.ring(740, [1, 1.25, 1.5, 2.0], { a: 0.002, d: 0.3, g: 0.52, to: t });
          n.ring(1109, [1, 1.25, 1.5], { t: 0.06, a: 0.003, d: 0.24, g: 0.38, to: t });
        },
        { loud: -9, len: 0.32, gap: 0.06, poly: 2, prio: 3, rev: 0.26 },
      ),
      fx_gh_mark_apply: At(
        '技能特效',
        '漂浮女脑袋·怒容标人上印记',
        (n) => {
          const t = n.drive(1.9);
          n.osc({ w: 'triangle', f: 540, f1: 1080, ft: 0.09, a: 0.002, d: 0.16, g: 0.66, to: t });
          n.ring(920, [1, 1.5, 2.0], { t: 0.03, a: 0.002, d: 0.18, g: 0.48, to: t });
        },
        { loud: -10, len: 0.22, gap: 0.06, poly: 3, prio: 2, rev: 0.16 },
      ),
      fx_gh_mark_proc: mkBoom('技能特效', '漂浮女脑袋·怒容印记爆裂引爆', 240, 72, 2100, -8, 0.34, 2.7),
      fx_gh_emote: mkSquish('技能特效', '漂浮女脑袋·互动动作触发', 680, 440, -16, 0.14),
    },
    atkSwing: 'atk_girlhead',
    atkHit: 'hit_girlhead',
    projLaunch: {
      girlhead_basic: 'proj_gh_basic',
      girlhead_chatter: 'proj_gh_chatter',
      girlhead_shriek: 'proj_gh_shriek',
      girlhead_kiss: 'proj_gh_kiss',
      girlhead_kiss_big: 'proj_gh_kiss_big',
      girlhead_fury: 'proj_gh_fury',
    },
    projHit: {
      girlhead_basic: 'hit_girlhead',
      girlhead_chatter: 'hit_gh_chatter',
      girlhead_shriek: 'hit_gh_shriek',
      girlhead_kiss: 'hit_gh_kiss',
      girlhead_kiss_big: 'hit_gh_kiss_big',
      girlhead_fury: 'hit_gh_fury',
    },
    fxMap: {
      girlhead_switch_shriek: 'fx_gh_switch',
      girlhead_switch_kiss: 'fx_gh_switch',
      girlhead_switch_fury: 'fx_gh_switch',
      girlhead_basic_hit: 'hit_girlhead',
      girlhead_chatter_hit: 'hit_gh_chatter',
      girlhead_shriek_hit: 'hit_gh_shriek',
      girlhead_shriek_burn: 'fx_gh_mana_burn',
      girlhead_kiss_cast: 'fx_gh_kiss_cast',
      girlhead_kiss_heal: 'fx_gh_heal',
      girlhead_kiss_charm: 'fx_gh_kiss_charm',
      girlhead_fury_hit: 'hit_gh_fury',
      girlhead_mark_apply: 'fx_gh_mark_apply',
      girlhead_mark_proc: 'fx_gh_mark_proc',
      girlhead_emote_atk: 'fx_gh_emote',
    },
  },

  fx: {
    girlhead_switch_shriek(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 0.35, 3.8, 0.34, GhSky, 2.8, 0.96);
      Lr(n, s, i, 0.25, 2.8, 0.28, GhSkyHot, 2.2, 0.88);
      n.decals.add(Xt.rings, s, i, 3.6, 0.55).params(4, 0.22).color(GhSky, 2.3);
      const sp = n.particles.use(Mt.spark).tint(GhSkyHot, GhSky);
      for (let k = 0; k < n.n(14); k++) {
        const a = (k / 14) * oe + rnd.signed() * 0.2;
        sp.spawn(s, 1.0, i, Math.cos(a) * rnd.range(3.5, 8.5), rnd.range(0.8, 2.8), Math.sin(a) * rnd.range(3.5, 8.5), 0.3, 0.22, 0.04);
      }
      n.light(s, i, 1.2, GhSky, 7.5, 9.5, 0.28);
      n.shake(0.14, s, i);
    },
    girlhead_switch_kiss(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 0.35, 2.6, 0.32, GhGreen, 2.3, 0.92);
      Lr(n, s, i, 0.25, 1.8, 0.26, GhGreenHot, 2.0, 0.86);
      n.decals.add(Xt.rings, s, i, 2.4, 0.48).params(3, 0.22).color(GhGreen, 2.0);
      const m = n.particles.use(Mt.mote).tint(GhGreen, GhGreenHot);
      for (let k = 0; k < n.n(14); k++) {
        const a = rnd.next() * oe;
        m.spawn(s + Math.cos(a) * 0.45, 0.85, i + Math.sin(a) * 0.45, Math.cos(a) * 2.4, rnd.range(1.6, 4.0), Math.sin(a) * 2.4, 0.42, 0.22, 0.04);
      }
      n.light(s, i, 1.0, GhGreen, 6.2, 7.8, 0.24);
    },
    girlhead_switch_fury(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 0.4, 4.0, 0.38, GhOrange, 3.0, 0.96);
      Lr(n, s, i, 0.28, 2.8, 0.3, GhOrangeHot, 2.5, 0.9);
      n.decals.add(Xt.furyBurst, s, i, 3.2, 1.8).params(1, 0.26).color(GhOrange, 2.0).under(GhOrangeDeep, 0.72);
      const sp = n.particles.use(Mt.spark).tint(GhOrangeHot, GhOrange);
      for (let k = 0; k < n.n(18); k++) {
        const a = (k / 18) * oe + rnd.signed() * 0.2;
        sp.spawn(s, 0.95, i, Math.cos(a) * rnd.range(4.2, 9.5), rnd.range(1.0, 3.4), Math.sin(a) * rnd.range(4.2, 9.5), 0.34, 0.24, 0.05);
      }
      n.light(s, i, 1.2, GhOrange, 8.2, 10.5, 0.32);
      n.shake(0.2, s, i);
    },
    girlhead_basic_hit(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 0.14, 0.95, 0.16, GhWhite, 1.9, 0.85);
      n.particles.use(Mt.hitFlash).tint(GhWhite, GhWhiteSoft).spawn(s, 0.95, i, 0, 0, 0, 0.14, 0.9, 1.3);
      const sp = n.particles.use(Mt.spark).tint(GhWhite, GhWhiteSoft);
      for (let k = 0; k < n.n(6); k++) {
        const a = rnd.next() * oe;
        sp.spawn(s, 0.92, i, Math.cos(a) * rnd.range(2.2, 4.8), rnd.range(0.5, 2.0), Math.sin(a) * rnd.range(2.2, 4.8), 0.2, 0.15, 0.03);
      }
    },
    girlhead_chatter_hit(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 0.16, 1.15, 0.18, GhPinkHot, 2.1, 0.88);
      n.particles.use(Mt.hitFlash).tint(GhPinkHot, GhWhiteSoft).spawn(s, 0.95, i, 0, 0, 0, 0.15, 0.95, 1.35);
      const sp = n.particles.use(Mt.spark).tint(GhPinkHot, GhWhiteSoft);
      for (let k = 0; k < n.n(7); k++) {
        const a = rnd.next() * oe;
        sp.spawn(s, 0.9, i, Math.cos(a) * rnd.range(2.2, 4.8), rnd.range(0.6, 2.1), Math.sin(a) * rnd.range(2.2, 4.8), 0.22, 0.16, 0.04);
      }
    },
    girlhead_shriek_hit(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 0.2, 1.35, 0.22, GhSkyHot, 2.6, 0.92);
      n.particles.use(Mt.hitFlash).tint(GhSkyHot, GhSky).spawn(s, 1.0, i, 0, 0, 0, 0.16, 1.2, 1.65);
      const sp = n.particles.use(Mt.spark).tint(GhSkyHot, GhSky);
      for (let k = 0; k < n.n(9); k++) {
        const a = rnd.next() * oe;
        sp.spawn(s, 0.95, i, Math.cos(a) * rnd.range(2.8, 5.8), rnd.range(0.8, 2.4), Math.sin(a) * rnd.range(2.8, 5.8), 0.24, 0.18, 0.04);
      }
    },
    girlhead_shriek_burn(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 0.25, 1.75, 0.24, GhSky, 2.8, 0.94);
      const b = n.particles.use(Mt.bolt).tint(GhSkyHot, GhSky);
      for (let k = 0; k < n.n(5); k++) {
        const a = (k / 5) * oe + rnd.signed() * 0.4;
        b.spawn(s + Math.cos(a) * 0.35, 0.85, i + Math.sin(a) * 0.35, Math.cos(a) * 1.4, rnd.range(2.4, 4.6), Math.sin(a) * 1.4, 0.24, 0.34, 0.55);
      }
      const sp = n.particles.use(Mt.spark).tint(GhWhite, GhSky);
      for (let k = 0; k < n.n(8); k++) {
        const a = rnd.next() * oe;
        sp.spawn(s + Math.cos(a) * 0.3, 0.7, i + Math.sin(a) * 0.3, Math.cos(a) * 1.1, rnd.range(3.2, 6.2), Math.sin(a) * 1.1, 0.28, 0.18, 0.04);
      }
      n.light(s, i, 1.0, GhSkyHot, 4.8, 6.4, 0.18);
    },
    girlhead_kiss_cast(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        dx = Number(t.dirX) || 0,
        dz = Number(t.dirY) || 1,
        rnd = n.rnd;
      const mx = s + dx * 0.65,
        mz = i + dz * 0.65;
      Lr(n, mx, mz, 0.25, 2.0, 0.24, GhPinkHot, 2.7, 0.95);
      n.particles.use(Mt.flash).tint(GhPinkHot).spawn(mx, 1.25, mz, 0, 0, 0, 0.18, 0.85, 1.55);
      const st = n.particles.use(Mt.star).tint(GhYellow, GhPinkHot);
      for (let k = 0; k < n.n(10); k++) {
        const spread = rnd.signed() * 0.7;
        const vx = (dx - dz * spread) * rnd.range(2.4, 6.2),
          vz = (dz + dx * spread) * rnd.range(2.4, 6.2);
        st.spawn(mx, 1.25, mz, vx, rnd.range(0.6, 2.6), vz, 0.34, 0.24, 0.05);
      }
      n.light(mx, mz, 1.25, GhPink, 6.5, 8.2, 0.22);
    },
    girlhead_kiss_heal(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 0.3, 1.9, 0.32, GhGreen, 2.5, 0.94);
      Lr(n, s, i, 0.18, 1.25, 0.24, GhGreenHot, 2.3, 0.9);
      n.decals.add(Xt.rings, s, i, 1.9, 0.55).params(2, 0.22).color(GhGreenHot, 2.1);
      const pl = n.particles.use(Mt.plus).tint(GhGreenHot, GhGreen);
      for (let k = 0; k < n.n(6); k++) {
        const a = rnd.next() * oe;
        pl.spawn(s + Math.cos(a) * 0.55, 0.55 + rnd.range(0, 0.4), i + Math.sin(a) * 0.55, Math.cos(a) * 0.45, rnd.range(2.1, 3.8), Math.sin(a) * 0.45, 0.48, 0.28, 0.06);
      }
      const m = n.particles.use(Mt.mote).tint(GhGreenHot, GhGreen);
      for (let k = 0; k < n.n(10); k++) {
        const a = rnd.next() * oe;
        m.spawn(s + Math.cos(a) * 0.45, 0.65, i + Math.sin(a) * 0.45, Math.cos(a) * 1.1, rnd.range(1.8, 4.0), Math.sin(a) * 1.1, 0.42, 0.2, 0.04);
      }
      n.light(s, i, 1.0, GhGreen, 5.2, 6.8, 0.22);
    },
    girlhead_kiss_charm(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 0.35, 3.1, 0.36, GhPinkHot, 3.0, 0.96);
      Lr(n, s, i, 0.25, 2.2, 0.28, GhYellow, 2.6, 0.92);
      n.decals.add(Xt.rings, s, i, 2.8, 0.65).params(3, 0.22).color(GhPink, 2.3);
      n.particles.use(Mt.hitFlash).tint(GhPinkHot, GhPink).spawn(s, 1.1, i, 0, 0, 0, 0.22, 1.65, 2.4);
      const st = n.particles.use(Mt.star).tint(GhYellow, GhPinkHot);
      for (let k = 0; k < n.n(12); k++) {
        const a = (k / 12) * oe + rnd.signed() * 0.2;
        st.spawn(s + Math.cos(a) * 0.35, 1.0, i + Math.sin(a) * 0.35, Math.cos(a) * rnd.range(2.4, 5.6), rnd.range(1.5, 4.2), Math.sin(a) * rnd.range(2.4, 5.6), 0.48, 0.3, 0.05);
      }
      const m = n.particles.use(Mt.mote).tint(GhPinkHot, GhPink);
      for (let k = 0; k < n.n(12); k++) {
        const a = rnd.next() * oe;
        m.spawn(s + Math.cos(a) * 0.5, 0.85, i + Math.sin(a) * 0.5, Math.cos(a) * 2.5, rnd.range(1.6, 4.2), Math.sin(a) * 2.5, 0.44, 0.22, 0.04);
      }
      n.light(s, i, 1.15, GhPink, 7.6, 9.8, 0.28);
      n.shake(0.18, s, i);
    },
    girlhead_fury_hit(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 0.2, 1.3, 0.2, GhOrange, 2.4, 0.9);
      n.particles.use(Mt.hitFlash).tint(GhOrangeHot, GhOrange).spawn(s, 0.95, i, 0, 0, 0, 0.16, 1.15, 1.55);
      const sp = n.particles.use(Mt.spark).tint(GhOrangeHot, GhOrange);
      for (let k = 0; k < n.n(9); k++) {
        const a = rnd.next() * oe;
        sp.spawn(s, 0.9, i, Math.cos(a) * rnd.range(2.8, 6.4), rnd.range(0.8, 2.6), Math.sin(a) * rnd.range(2.8, 6.4), 0.24, 0.18, 0.04);
      }
    },
    girlhead_mark_apply(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 1.85, 0.55, 0.22, GhOrangeHot, 2.8, 0.95);
      Lr(n, s, i, 0.25, 1.65, 0.24, GhYellow, 2.4, 0.9);
      n.decals.add(Xt.rings, s, i, 1.8, 0.48).params(2, 0.25).color(GhOrange, 2.2);
      const gl = n.particles.use(Mt.glint).tint(GhYellow, GhOrange);
      for (let k = 0; k < n.n(8); k++) {
        const a = (k / 8) * oe;
        gl.spawn(s + Math.cos(a) * 0.4, 1.05, i + Math.sin(a) * 0.4, Math.cos(a) * 2.2, rnd.range(0.9, 2.4), Math.sin(a) * 2.2, 0.3, 0.24, 0.04);
      }
      n.light(s, i, 1.05, GhOrange, 5.0, 6.6, 0.2);
    },
    girlhead_mark_proc(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 0.3, 2.8, 0.3, GhOrangeHot, 3.2, 0.98);
      Lr(n, s, i, 0.2, 2.0, 0.24, GhYellow, 2.8, 0.92);
      n.decals.add(Xt.furyBurst, s, i, 2.4, 1.4).params(1, 0.24).color(GhOrangeHot, 2.1).under(GhOrangeDeep, 0.75);
      n.particles.use(Mt.hitFlash).tint(GhYellow, GhOrange).spawn(s, 1.05, i, 0, 0, 0, 0.22, 1.75, 2.5);
      const fl = n.particles.use(Mt.flame).tint(GhYellow, GhOrange);
      for (let k = 0; k < n.n(8); k++) {
        const a = rnd.next() * oe;
        fl.spawn(s + Math.cos(a) * 0.3, 0.7, i + Math.sin(a) * 0.3, Math.cos(a) * 1.4, rnd.range(2.0, 4.2), Math.sin(a) * 1.4, 0.34, 0.42, 0.16);
      }
      const sp = n.particles.use(Mt.spark).tint(GhYellow, GhOrange);
      for (let k = 0; k < n.n(16); k++) {
        const a = rnd.next() * oe;
        sp.spawn(s, 0.95, i, Math.cos(a) * rnd.range(4.2, 9.2), rnd.range(1.2, 3.8), Math.sin(a) * rnd.range(4.2, 9.2), 0.32, 0.24, 0.05);
      }
      n.light(s, i, 1.1, GhOrange, 7.6, 9.8, 0.26);
      n.shake(0.22, s, i);
    },
    girlhead_emote_atk(n, t) {
      const s = t.pos.x,
        i = t.pos.y;
      Lr(n, s, i, 0.2, 1.15, 0.2, GhWhite, 1.7, 0.84);
      n.particles.use(Mt.mote).tint(GhWhite, GhWhiteSoft).spawn(s, 1.05, i, 0, 2.0, 0, 0.26, 0.16, 0.03);
    },
  },

  projectiles: {
    girlhead_basic: {
      shape: qe.diamond,
      mode: sn.core,
      scale: [0.16, 0.16, 0.22],
      colors: () => ({ glow: GhWhite, hot: W.white, deep: GhDark, tail: GhWhite, tail2: GhWhiteSoft }),
      intensity: 1.5,
      add: 0.35,
      hideMesh: true,
      ribbon: $n.thin,
      ribbonWidth: 0.24,
      halo: 0,
      rate: 12,
      emit(n, t, e, s, i) {
        const r = n.rnd;
        if (r.next() < 0.5) {
          n.particles.use(Mt.mote).tint(W.white, GhWhiteSoft).spawn(e + r.signed() * 0.08, s + r.signed() * 0.08, i + r.signed() * 0.08, r.signed() * 0.6, r.range(0.2, 1.0), r.signed() * 0.6, 0.2, 0.1, 0.03);
        }
      },
      hit(n, t, e, s, i) {
        n.particles.use(Mt.hitFlash).tint(W.white, GhWhiteSoft).spawn(e, s, i, 0, 0, 0, 0.14, 0.65, 1.05);
      },
    },
    girlhead_chatter: {
      shape: qe.diamond,
      mode: sn.core,
      scale: [0.18, 0.18, 0.24],
      colors: () => ({ glow: GhWhite, hot: GhWhiteSoft, deep: GhDark, tail: GhWhite, tail2: GhWhiteSoft }),
      intensity: 1.6,
      add: 0.35,
      hideMesh: true,
      ribbon: $n.thin,
      ribbonWidth: 0.28,
      halo: 0,
      rate: 14,
      emit(n, t, e, s, i) {
        const r = n.rnd;
        n.particles.use(Mt.mote).tint(W.white, GhWhiteSoft).spawn(e + r.signed() * 0.12, s + r.signed() * 0.1, i + r.signed() * 0.12, r.signed() * 0.8, r.range(0.3, 1.4), r.signed() * 0.8, 0.22, 0.11, 0.03);
      },
      hit(n, t, e, s, i) {
        n.particles.use(Mt.hitFlash).tint(W.white, GhWhiteSoft).spawn(e, s, i, 0, 0, 0, 0.14, 0.8, 1.2);
      },
    },
    girlhead_shriek: {
      shape: qe.diamond,
      mode: sn.core,
      scale: [0.22, 0.22, 0.3],
      colors: () => ({ glow: GhSky, hot: GhSkyHot, deep: GhSkyDeep, tail: GhSky, tail2: GhSkyHot }),
      intensity: 2.0,
      add: 0.5,
      hideMesh: true,
      ribbon: $n.bolt,
      ribbonWidth: 0.38,
      halo: 0.45,
      rate: 24,
      emit(n, t, e, s, i) {
        const r = n.rnd;
        n.particles.use(Mt.spark).tint(GhSkyHot, GhSky).spawn(e + r.signed() * 0.18, s + r.signed() * 0.14, i + r.signed() * 0.18, r.signed() * 2.2, r.range(0.2, 1.8), r.signed() * 2.2, 0.18, 0.12, 0.03);
      },
      hit(n, t, e, s, i) {
        Lr(n, e, i, 0.18, 1.25, 0.2, GhSky, 2.5, 0.92);
        n.particles.use(Mt.hitFlash).tint(GhSkyHot, GhSky).spawn(e, s, i, 0, 0, 0, 0.16, 1.1, 1.55);
      },
    },
    girlhead_kiss: {
      shape: qe.diamond,
      mode: sn.core,
      scale: [0.18, 0.18, 0.24],
      colors: () => ({ glow: GhGreen, hot: GhGreenHot, deep: GhGreenDeep, tail: GhGreen, tail2: GhGreenHot }),
      intensity: 1.8,
      add: 0.4,
      hideMesh: true,
      ribbon: $n.thin,
      ribbonWidth: 0.34,
      halo: 0.4,
      rate: 20,
      emit(n, t, e, s, i) {
        const r = n.rnd;
        n.particles.use(Mt.mote).tint(GhGreenHot, GhGreen).spawn(e + r.signed() * 0.14, s + r.signed() * 0.12, i + r.signed() * 0.14, r.signed() * 0.8, r.range(0.6, 1.8), r.signed() * 0.8, 0.26, 0.13, 0.03);
      },
      hit(n, t, e, s, i) {
        n.particles.use(Mt.hitFlash).tint(GhGreenHot, GhGreen).spawn(e, s, i, 0, 0, 0, 0.16, 0.95, 1.4);
      },
    },
    girlhead_kiss_big: {
      shape: qe.diamond,
      mode: sn.core,
      scale: [0.55, 0.55, 0.68],
      colors: () => ({ glow: GhPink, hot: GhPinkHot, deep: GhDeep, tail: GhPinkHot, tail2: GhYellow }),
      intensity: 2.5,
      add: 0.65,
      hideMesh: true,
      ribbon: $n.energy,
      ribbonWidth: 1.35,
      halo: 2.35,
      ground: 1.55,
      rate: 44,
      emit(n, t, e, s, i) {
        const r = n.rnd;
        n.particles.use(Mt.mote).tint(GhPinkHot, GhPink).spawn(e + r.signed() * 0.34, s + r.signed() * 0.24, i + r.signed() * 0.34, r.signed() * 1.4, r.range(0.5, 2.2), r.signed() * 1.4, 0.36, 0.22, 0.05);
        if (r.next() < 0.55) {
          n.particles.use(Mt.star).tint(GhYellow, GhPinkHot).spawn(e + r.signed() * 0.32, s + r.signed() * 0.24, i + r.signed() * 0.32, r.signed() * 1.8, r.range(0.4, 1.8), r.signed() * 1.8, 0.38, 0.24, 0.04);
        }
        if (r.next() < 0.45) {
          n.particles.use(Mt.spark).tint(GhPinkHot, GhYellow).spawn(e + r.signed() * 0.25, s + r.signed() * 0.2, i + r.signed() * 0.25, r.signed() * 2.4, r.range(-0.4, 1.4), r.signed() * 2.4, 0.22, 0.15, 0.04);
        }
      },
      hit(n, t, e, s, i) {
        const r = n.rnd;
        Lr(n, e, i, 0.35, 2.8, 0.32, GhPinkHot, 3.0, 0.96);
        Lr(n, e, i, 0.22, 1.9, 0.24, GhYellow, 2.5, 0.9);
        n.particles.use(Mt.hitFlash).tint(GhPinkHot, GhPink).spawn(e, s, i, 0, 0, 0, 0.22, 1.65, 2.4);
        const st = n.particles.use(Mt.star).tint(GhYellow, GhPinkHot);
        for (let k = 0; k < n.n(10); k++) {
          const a = (k / 10) * oe;
          st.spawn(e, s, i, Math.cos(a) * r.range(2.6, 5.4), r.range(0.8, 3.2), Math.sin(a) * r.range(2.6, 5.4), 0.44, 0.28, 0.05);
        }
      },
    },
    girlhead_fury: {
      shape: qe.diamond,
      mode: sn.core,
      scale: [0.24, 0.24, 0.3],
      colors: () => ({ glow: GhOrange, hot: GhOrangeHot, deep: GhOrangeDeep, tail: GhOrangeHot, tail2: GhOrange }),
      intensity: 2.1,
      add: 0.48,
      hideMesh: true,
      ribbon: $n.energy,
      ribbonWidth: 0.4,
      halo: 0.5,
      rate: 24,
      emit(n, t, e, s, i) {
        const r = n.rnd;
        n.particles.use(Mt.spark).tint(GhOrangeHot, GhOrange).spawn(e + r.signed() * 0.16, s + r.signed() * 0.12, i + r.signed() * 0.16, r.signed() * 2.4, r.range(0.3, 1.8), r.signed() * 2.4, 0.2, 0.13, 0.04);
      },
      hit(n, t, e, s, i) {
        Lr(n, e, i, 0.18, 1.2, 0.2, GhOrange, 2.3, 0.88);
        n.particles.use(Mt.hitFlash).tint(GhOrangeHot, GhOrange).spawn(e, s, i, 0, 0, 0, 0.16, 1.15, 1.55);
      },
    },
  },

  icons: {
    passive: () =>
      dn(
        Rs('girlhead'),
        je('g', '#ffffff', 0.9),
        We('g', 32, 32, 24) +
          `<path d="M16 20H48A6 6 0 0 1 54 26V40A6 6 0 0 1 48 46H34L24 54V46H16A6 6 0 0 1 10 40V26A6 6 0 0 1 16 20Z" fill="#ff74c6" stroke="${xe}" stroke-width="2" stroke-linejoin="round"/>` +
          `<circle cx="23" cy="33" r="3.2" fill="#7aeaff" stroke="${xe}" stroke-width="1.2"/>` +
          `<circle cx="32" cy="33" r="3.2" fill="#5cff8a" stroke="${xe}" stroke-width="1.2"/>` +
          `<circle cx="41" cy="33" r="3.2" fill="#ffa62b" stroke="${xe}" stroke-width="1.2"/>`,
      ),
    s1: () =>
      dn(
        Rs('girlhead'),
        je('g', '#7aeaff', 0.92),
        We('g', 32, 32, 24) +
          `<path d="M12 18L24 25L14 34L25 38L16 49" fill="none" stroke="#a8f3ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="M52 18L40 25L50 34L39 38L48 49" fill="none" stroke="#7aeaff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="M24 21C28 16 36 16 40 21V39C36 45 28 45 24 39Z" fill="#7aeaff" fill-opacity=".28" stroke="#a8f3ff" stroke-width="2.2"/>` +
          `<text x="32" y="34" text-anchor="middle" dominant-baseline="central" font-size="14" font-weight="900" fill="#a8f3ff" stroke="${xe}" stroke-width="0.8">啊!</text>`,
      ),
    s2: () =>
      dn(
        Rs('girlhead'),
        je('g', '#5cff8a', 0.92),
        We('g', 32, 32, 24) +
          `<path d="M32 49C21 41 15 33 15 25A8.5 8.5 0 0 1 32 22A8.5 8.5 0 0 1 49 25C49 33 43 41 32 49Z" fill="#ff74c6" stroke="#5cff8a" stroke-width="2.2" stroke-linejoin="round"/>` +
          `<circle cx="44" cy="18" r="4" fill="#5cff8a" stroke="${xe}" stroke-width="1.4"/>`,
      ),
    ult: () =>
      dn(
        ['#5c3108', '#3b1c04', '#1c0b00'],
        je('g', '#ffa62b', 0.95),
        We('g', 32, 32, 25) +
          `<path d="M17 22L28 28M47 22L36 28" fill="none" stroke="#ffa62b" stroke-width="3.6" stroke-linecap="round"/>` +
          `<path d="M19 44Q32 33 45 44" fill="none" stroke="#ffd25c" stroke-width="3.4" stroke-linecap="round"/>` +
          `<text x="32" y="55" text-anchor="middle" font-size="11" font-weight="900" fill="#ffa62b" stroke="${xe}" stroke-width="0.6">#@*</text>`,
      ),
    ult_fury: () =>
      dn(
        ['#7a410a', '#4d2604', '#241000'],
        je('g', '#ffd25c', 0.98),
        We('g', 32, 32, 25) +
          `<path d="M17 20L28 28M47 20L36 28" fill="none" stroke="#ffd25c" stroke-width="3.6" stroke-linecap="round"/>` +
          `<path d="M18 45Q32 31 46 45" fill="none" stroke="#ffa62b" stroke-width="3.6" stroke-linecap="round"/>` +
          `<polygon points="32,24 35,31 42,33 35,35 32,42 29,35 22,33 29,31" fill="#ffd25c" stroke="#ff8c1a" stroke-width="1.4" stroke-linejoin="round"/>`,
      ),
  },

  buffs: {
    girlhead_chatter: {
      name: '自动嘴炮弹幕',
      kind: 'buff',
      icon: 'passive',
      tip: () => '停顿 1 秒后持续自动发射 8 枚 9.75 米寻敌弹幕（优先攻击英雄，远距离伤害衰减）。',
    },
    girlhead_form_shriek: {
      name: '尖啸形态（烧蓝）',
      kind: 'buff',
      icon: 's1',
      tip: (b) => `剩余 ${b.stacks || 1} 发淡蓝强化普攻：命中燃烧敌人蓝量并附带额外魔法伤害，打完本句自动恢复普通形态。`,
    },
    girlhead_form_kiss: {
      name: '飞吻形态（奶队友）',
      kind: 'buff',
      icon: 's2',
      tip: (b) => `剩余 ${b.stacks || 1} 发绿色强化普攻：可直接普攻友方英雄为其纯治疗（0伤害），打完本句自动恢复普通形态。`,
    },
    girlhead_form_fury: {
      name: '怒容形态（暴怒标人）',
      kind: 'buff',
      icon: 'ult_fury',
      tip: (b) => `剩余 ${b.stacks || 1} 发橙黄强化普攻：附带额外物理伤害并标记敌人，队友攻击引爆额外物理伤害，打完本句恢复普通形态。`,
    },
    girlhead_fury_mark: {
      name: '怒容印记',
      kind: 'debuff',
      icon: 'ult_fury',
      tip: (b) => `被漂浮女脑袋标记，任意队友命中将引爆造成 ${Math.round(b.value || 0)} 额外物理伤害。`,
    },
  },

  skillSpecs: ({ Gi }) => ({
    s1: { damage: Gi('damage', { ap: 'apRatio' }), kind: 'aoe', reach: 9.75, cd: [10.5, 9.8, 9.1, 8.4, 7.7, 7.0] },
    s2: { damage: Gi('damage', { ap: 'apRatio' }), kind: 'line', reach: 10.5, width: 0.72, dodgeable: true, cd: [10.0, 9.4, 8.8, 8.2, 7.6, 7.0] },
    ult: { damage: Gi('damage', { ad: 'adRatio', ap: 'apRatio' }), kind: 'aoe', reach: 9.75, cd: [16, 13, 10] },
  }),

  levelOrder: ['ult', 's1', 's2'],

  hooks: {
    onSpawn(sim, unit) {
      const h = unit.h;
      h._ghLastEmote = '';
      h._ghEmoteChars = [];
      h._ghEmoteCursor = 0;
      h._ghEmoteKind = 'taunt';
      h._ghEmoteSeq = 0;
      h._ghEmoteAt = -99;
      h._ghEmoteForm = 'none';
      h._ghSpeechSeq = 0;
      h._ghBarrage = null;
      h._ghPendingHitForm = null;
      h._ghHealTargetId = -1;
      h._ghHealTargetAt = -99;
      unit.chargeBar = null;
    },
    onTick(sim, unit, dt) {
      if (!unit || !unit.alive) return;
      const h = unit.h;
      const bar = h?._ghBarrage;
      if (!bar || !Ba(unit, 'girlhead_chatter')) {
        if (bar) h._ghBarrage = null;
        return;
      }
      if (bar.waitLeft > 0) {
        bar.waitLeft -= dt;
        if (bar.waitLeft > 0) return;
        bar.cdLeft = Math.min(0, bar.waitLeft);
        bar.waitLeft = 0;
      } else {
        bar.cdLeft -= dt;
      }
      while (bar.cdLeft <= 1e-9 && bar.shotsFired < bar.totalShots) {
        bar.cdLeft += bar.interval || 0.36;
        ghFireChatterMissile(sim, unit, bar);
      }
    },
    onBasicAttackStart(sim, unit, target) {
      const h = unit.h;
      const prev = h._ghLastEmote || '';
      const pool = GH_EMOTES.filter((e) => e !== prev);
      const pick = pool[Math.floor(sim.rng.next() * pool.length)] || 'taunt';
      h._ghLastEmote = pick;
      const dur = Math.min(0.8, Math.max(0.55, (1 / Math.max(0.4, unit.stats.attackSpeed || 0.9)) * 0.78));
      eu(sim, unit, `emote_${pick}`, dur, true);
      ds(sim, 'girlhead_emote_atk', Cs(unit.pos), unit.team, { unitId: unit.id, emote: pick });

      // 处于普通形态且当前白色台词已说完时，才召唤下一句白色互动台词与配音
      const form = ghForm(unit);
      if (form === 'none') {
        const needNewLine =
          !Array.isArray(h._ghEmoteChars) ||
          h._ghEmoteChars.length === 0 ||
          h._ghEmoteCursor >= h._ghEmoteChars.length ||
          sim.state.time - (h._ghEmoteAt || -99) > 22.0;
        if (needNewLine) {
          ghEmitEmoteSpeech(sim, unit, pick);
        }
      }

      if (target && target.team === unit.team) {
        h._ghHealTargetId = target.id;
        h._ghHealTargetAt = sim.state.time;
      }
    },
    onBasicAttackLaunch(sim, unit, target, basicProj) {
      if (!basicProj) return;
      const h = unit.h;
      const form = ghForm(unit);

      // 捕获发射瞬间的形态，确保这发普攻命中时按发射形态结算
      const origOnHit = basicProj.onHit;
      basicProj.onHit = (s, p, u) => {
        h._ghPendingHitForm = form;
        try {
          return origOnHit ? origOnHit(s, p, u) : true;
        } finally {
          h._ghPendingHitForm = null;
        }
      };

      if (form !== 'none') {
        if (!Array.isArray(h._ghEmoteChars) || h._ghEmoteCursor >= h._ghEmoteChars.length || h._ghEmoteForm !== form) {
          ghEmitFormAASpeech(sim, unit, form);
        }
      } else if (!Array.isArray(h._ghEmoteChars) || h._ghEmoteCursor >= h._ghEmoteChars.length) {
        ghEmitEmoteSpeech(sim, unit, h._ghLastEmote || 'taunt');
      }

      const chars = h._ghEmoteChars || [];
      const seq = h._ghEmoteSeq || 0;
      const emote = h._ghEmoteKind || h._ghLastEmote || 'taunt';

      const slot0 = h._ghEmoteCursor++;
      const c0 = chars[slot0] || (form === 'shriek' ? '啊' : form === 'kiss' ? '奶' : form === 'fury' ? '#' : '!');
      let slot1 = -1;
      let c1 = '';
      if (h._ghEmoteCursor < chars.length) {
        slot1 = h._ghEmoteCursor++;
        c1 = chars[slot1] || '';
      }

      const projVisual =
        form === 'shriek'
          ? 'girlhead_shriek'
          : form === 'kiss'
            ? 'girlhead_kiss'
            : form === 'fury'
              ? 'girlhead_fury'
              : 'girlhead_basic';

      basicProj.visual = projVisual;
      basicProj.ghGlyph = c0;
      basicProj.ghEmote = emote;
      basicProj.ghEmoteSeq = seq;
      basicProj.ghSlotIdx = slot0;
      basicProj.ghArcSide = c1 ? -1 : 0;
      basicProj.ghSx = unit.pos.x;
      basicProj.ghSy = unit.pos.y;

      if (c1 && target && target.alive) {
        const comp = FW(sim, {
          visual: projVisual,
          owner: unit,
          from: unit.pos,
          target,
          speed: basicProj.speed || 16.5,
          onHit: () => true,
        });
        comp.ghGlyph = c1;
        comp.ghEmote = emote;
        comp.ghEmoteSeq = seq;
        comp.ghSlotIdx = slot1;
        comp.ghArcSide = 1;
        comp.ghSx = unit.pos.x;
        comp.ghSy = unit.pos.y;
      }

      // 更新 Buff 栏剩余强化普攻次数；用完本句最后一个字后才退出该形态回归普通形态
      if (form !== 'none') {
        const formBuffId = ghFormBuffId(form);
        const remShots = Math.ceil(Math.max(0, chars.length - h._ghEmoteCursor) / 2);
        if (remShots <= 0 || h._ghEmoteCursor >= chars.length) {
          Va(sim, unit, formBuffId);
        } else {
          const bf = Dh(unit, formBuffId);
          if (bf) bf.stacks = remShots;
        }
      }
    },
    onBasicAttackHit(sim, unit, target) {
      if (!target || !target.alive) return;
      const h = unit.h;
      const form = h?._ghPendingHitForm || ghForm(unit);
      const ap = unit.stats?.ap || 0;
      const ad = unit.stats?.ad || 0;
      const heroLv = Math.max(1, unit.level || 1);

      // 2 技能飞吻形态对友方英雄：0 伤害纯治疗
      if (target.team === unit.team) {
        if (form !== 'kiss') return;
        const s2Def = Se.girlhead.skills.s2;
        const s2Lv = Math.max(1, Math.min(6, unit.skills?.s2?.level || 1));
        const healAmt = Nh(s2Def, 'autoHeal', s2Lv) + ap * (s2Def.values.autoHealAp || 0.45);
        xS(sim, unit, target, healAmt);
        h._ghHealTargetId = target.id;
        h._ghHealTargetAt = sim.state.time;
        ds(sim, 'girlhead_kiss_heal', Cs(target.pos), unit.team, { unitId: unit.id, targetId: target.id });
        return;
      }

      // 1 技能尖啸形态对敌：淡蓝强化普攻，烧蓝 + 额外魔法伤害
      if (form === 'shriek') {
        const s1Def = Se.girlhead.skills.s1;
        const pv = Se.girlhead.passive.values;
        const s1Lv = Math.max(1, Math.min(6, unit.skills?.s1?.level || 1));
        let drained = 0;
        if (ghHasManaBar(target) && target.mana > 0) {
          const flat = Nh(s1Def, 'aaManaDrain', s1Lv);
          const pct = (target.stats?.maxMana || 0) * ((pv.manaDrainMaxPctBase || 0.01) + (pv.manaDrainMaxPctPerLevel || 0.0015) * heroLv);
          const want = flat + pct;
          drained = Math.min(target.mana, want);
          target.mana = Math.max(0, target.mana - drained);
        }
        const bonusMag = Nh(s1Def, 'aaBonus', s1Lv) + ap * (s1Def.values.aaApRatio || 0.3);
        if (bonusMag > 0) gS(sim, unit, target, bonusMag, 'magic');
        ds(sim, 'girlhead_shriek_hit', Cs(target.pos), unit.team, { unitId: unit.id, targetId: target.id });
        if (drained > 0) {
          ds(sim, 'girlhead_shriek_burn', Cs(target.pos), unit.team, { unitId: unit.id, targetId: target.id, drained });
        }
        return;
      }

      // 2 技能飞吻形态对敌：额外魔法伤害
      if (form === 'kiss') {
        const s2Def = Se.girlhead.skills.s2;
        const s2Lv = Math.max(1, Math.min(6, unit.skills?.s2?.level || 1));
        const bonusMag = Nh(s2Def, 'aaBonus', s2Lv) + ap * (s2Def.values.aaApRatio || 0.28);
        if (bonusMag > 0) gS(sim, unit, target, bonusMag, 'magic');
        ds(sim, 'girlhead_chatter_hit', Cs(target.pos), unit.team, { unitId: unit.id, targetId: target.id });
        return;
      }

      // 3 技能怒容形态对敌：橙黄强化普攻，额外物伤 + 施加「怒容印记」（队友造成伤害时引爆额外物伤）
      if (form === 'fury') {
        const ultDef = Se.girlhead.skills.ult;
        const uLv = Math.max(1, Math.min(3, unit.skills?.ult?.level || 1));
        const bonusPhys = Nh(ultDef, 'aaBonus', uLv) + ad * (ultDef.values.aaAdRatio || 0.31);
        if (bonusPhys > 0) gS(sim, unit, target, bonusPhys, 'physical');
        if (target.alive) {
          const markVal =
            Nh(ultDef, 'markDamage', uLv) +
            ad * (ultDef.values.markAdRatio || 0.94) +
            ap * (ultDef.values.markApRatio || 0.44);
          Wn(sim, target, 'girlhead_fury_mark', {
            duration: ultDef.values.markDur || 4.5,
            value: markVal,
            sourceId: unit.id,
            key: 'girlhead_fury_mark',
            merge: 'replace',
          });
          ds(sim, 'girlhead_mark_apply', Cs(target.pos), unit.team, { unitId: unit.id, targetId: target.id });
        }
        ds(sim, 'girlhead_fury_hit', Cs(target.pos), unit.team, { unitId: unit.id, targetId: target.id });
        return;
      }

      // 普通白色普攻命中特效
      ds(sim, 'girlhead_basic_hit', Cs(target.pos), unit.team, { unitId: unit.id, targetId: target.id });
    },
    onDeath(sim, unit) {
      ghClearForms(sim, unit);
      Va(sim, unit, 'girlhead_chatter');
      if (unit.h) {
        unit.h._ghBarrage = null;
        unit.h._ghPendingHitForm = null;
        unit.h._ghEmoteChars = [];
        unit.h._ghEmoteCursor = 0;
        unit.h._ghEmoteForm = 'none';
      }
    },
  },

  skills: {
    s1: {
      cast(c) {
        const { sim, caster, level } = c;
        const s1Def = c.def || Se.girlhead.skills.s1;
        eu(sim, caster, 'cast_s1', 0.28, true);
        ghStartSkillForm(sim, caster, 'shriek');
        const dmg = Nh(s1Def, 'damage', level) + (caster.stats?.ap || 0) * Nh(s1Def, 'apRatio', level);
        const radius = s1Def.values.range || 5.8;
        const targets = Pr(sim, caster.pos, radius, ia(caster.team));
        for (let i = 0; i < targets.length; i++) {
          zh(sim, caster, targets[i], dmg, 'magic', 's1');
        }
      },
    },
    s2: {
      aimSpeed: 15.5,
      cast(c) {
        const { sim, caster, level } = c;
        const s2Def = c.def || Se.girlhead.skills.s2;
        eu(sim, caster, 'cast_s2', 0.34, true);
        ghStartSkillForm(sim, caster, 'kiss');

        const dir = c.dir || { x: Math.cos(caster.facing || 0), y: Math.sin(caster.facing || 0) };
        const dmg = Nh(s2Def, 'damage', level) + (caster.stats?.ap || 0) * Nh(s2Def, 'apRatio', level);
        const charmDur = Nh(s2Def, 'charmDur', level);

        ds(sim, 'girlhead_kiss_cast', Cs(caster.pos), caster.team, {
          unitId: caster.id,
          dirX: dir.x,
          dirY: dir.y,
        });

        const kissProj = my(sim, {
          owner: caster,
          visual: 'girlhead_kiss_big',
          from: Cs(caster.pos),
          dir,
          speed: s2Def.values.speed || 15.5,
          range: s2Def.values.kissRange || 10.5,
          radius: s2Def.values.kissWidth || 0.72,
          filter: ia(caster.team),
          onHit(s, p, u) {
            if (!u || !u.alive) return true;
            zh(s, caster, u, dmg, 'magic', 's2');
            if (u.alive) {
              Wn(s, u, 'charm', {
                duration: charmDur,
                sourceId: caster.id,
                key: 'girlhead_charm',
                merge: 'replace',
              });
            }
            ds(s, 'girlhead_kiss_charm', Cs(u.pos), caster.team, { unitId: caster.id, targetId: u.id });
            return true;
          },
        });
        kissProj.ghGlyph = '♥';
        kissProj.ghSx = caster.pos.x;
        kissProj.ghSy = caster.pos.y;
      },
    },
    ult: {
      cast(c) {
        const { sim, caster, level } = c;
        const ultDef = c.def || Se.girlhead.skills.ult;
        eu(sim, caster, 'cast_ult', 0.32, true);
        ghStartSkillForm(sim, caster, 'fury');
        const dmg =
          Nh(ultDef, 'damage', level) +
          (caster.stats?.ad || 0) * Nh(ultDef, 'adRatio', level) +
          (caster.stats?.ap || 0) * Nh(ultDef, 'apRatio', level);
        const radius = ultDef.values.range || 6.2;
        const targets = Pr(sim, caster.pos, radius, ia(caster.team));
        for (let i = 0; i < targets.length; i++) {
          zh(sim, caster, targets[i], dmg, 'physical', 'ult');
        }
      },
    },
  },

  ai: {
    profile: { fleeHp: 0.32, recallHp: 0.38, engage: 0.8, initiator: false, diveBackline: 0.05, support: true },
    castMap: { cast_s1: 's1', cast_s2: 's2', cast_ult: 'ult' },
    engageReach: { slot: 's2', reach: 9.8 },
    threat: 0.88,
    pokeRange() {
      return 9.8;
    },
    preAct(n) {
      const me = n.me;
      const form = ghForm(me);

      // 1. 刺客/近战贴脸自保：立刻反手大飞吻魅惑打断
      if (n.nearFoe && n.nearFoeD <= 3.8 && wn(n, 's2', true)) {
        _s(n, n.nearFoe, 0.24, 15.5, Bt);
        $s(n, 's2', Bt);
        n.label = 'girlhead:peel-charm';
        return true;
      }

      // 2. 寻找身边需要治疗的残血队友
      const allies = n.v ? n.v.alliedHeroes() : [];
      let lowAlly = null;
      let lowPct = 0.78;
      for (let i = 0; i < allies.length; i++) {
        const al = allies[i];
        if (!al || al.id === me.id || !al.alive) continue;
        const pct = al.hp / Math.max(1, al.stats.maxHp);
        if (pct < lowPct && ye(me.pos, al.pos) <= me.stats.attackRange + al.radius) {
          lowPct = pct;
          lowAlly = al;
        }
      }

      // 3. 已处于绿色飞吻形态：用强化普攻定点奶队友（除非眼前有残血敌人可斩杀）
      if (lowAlly && form === 'kiss' && n.v.attackCooldown() <= 0.08) {
        const canExecFoe = n.nearFoe && n.nearFoeD <= me.stats.attackRange + 0.5 && n.nearFoe.hp / Math.max(1, n.nearFoe.stats.maxHp) < 0.22;
        if (!canExecFoe) {
          n.act.attack(lowAlly.id);
          n.label = 'girlhead:heal-aa';
          return true;
        }
      }

      // 4. 队友血量告急且不在绿脸形态：主动交 2 技能（优先顺带预判魅惑敌人），同时触发 8 发绿吻回血+切绿脸普攻奶
      if (lowAlly && lowPct < 0.62 && form !== 'kiss' && wn(n, 's2') && x0(n, 's2') >= 0.22) {
        if (n.nearFoe && n.nearFoeD <= 10.2) {
          _s(n, n.nearFoe, 0.24, 15.5, Bt);
          $s(n, 's2', Bt);
        } else {
          $s(n, 's2', lowAlly.pos);
        }
        n.label = 'girlhead:heal-s2';
        return true;
      }
      return false;
    },
    fight(n, t, { me, dist }) {
      if (dist > 10.4) return false;
      const form = ghForm(me);
      // 1. 先手/反手预判大飞吻魅惑（10.5m 射程 + 1.1~1.7s 强控 + 8 发追踪绿吻）
      if (wn(n, 's2') && dist <= 10.0) {
        _s(n, t, 0.24, 15.5, Bt);
        $s(n, 's2', Bt);
        return true;
      }
      // 2. 低冷却怒容大招：9.75m 追踪弹幕 + 队友可引爆高额标记
      if (wn(n, 'ult') && dist <= 9.2 && (form !== 'fury' || dist <= 6.0 || n.foesNear >= 2 || n.friendsNear >= 1)) {
        n.act.castSelf('ult');
        return true;
      }
      // 3. 尖啸烧蓝震伤+8 发追踪蓝弹（避免刚切怒容就立刻顶掉）
      if (wn(n, 's1') && dist <= 9.2 && form !== 'shriek' && (form !== 'fury' || dist <= 5.8)) {
        n.act.castSelf('s1');
        return true;
      }
      return false;
    },
    lethal(n, t, { me, dist }) {
      if (wn(n, 'ult') && dist <= 9.5) {
        n.act.castSelf('ult');
        return true;
      }
      if (wn(n, 's2') && dist <= 10.2) {
        _s(n, t, 0.24, 15.5, Bt);
        $s(n, 's2', Bt);
        return true;
      }
      if (wn(n, 's1') && dist <= 9.5) {
        n.act.castSelf('s1');
        return true;
      }
      return false;
    },
    poke(n, t, { me, dist }) {
      if (dist > 10.2) return false;
      const form = ghForm(me);
      if (wn(n, 's2') && x0(n, 's2') >= 0.34 && dist <= 10.0) {
        _s(n, t, 0.24, 15.5, Bt);
        $s(n, 's2', Bt);
        return true;
      }
      if (wn(n, 's1') && x0(n, 's1') >= 0.42 && form !== 'shriek' && dist <= 9.0) {
        n.act.castSelf('s1');
        return true;
      }
      return false;
    },
    clear(n, list, isJungle, { me, canCast, first }) {
      if (!first) return false;
      const d = ye(me.pos, first.pos);
      if (canCast('s1') && d <= 6.0 && (isJungle ? list.length >= 1 : list.length >= 3 && n.foesNear === 0)) {
        n.act.castSelf('s1');
        return true;
      }
      return false;
    },
    flee(n, tx, ty, { me }) {
      if (n.nearFoe && wn(n, 's2', true) && ye(me.pos, n.nearFoe.pos) <= 9.8) {
        _s(n, n.nearFoe, 0.24, 15.5, Bt);
        $s(n, 's2', Bt);
        return true;
      }
      return false;
    },
  },

  renderSync(Q, D, O) {
    const buffs = Q.buffs || [];
    let form = 0;
    for (let i = 0; i < buffs.length; i++) {
      const id = buffs[i].id;
      if (id === 'girlhead_form_shriek') {
        form = 1;
        break;
      }
      if (id === 'girlhead_form_kiss') {
        form = 2;
        break;
      }
      if (id === 'girlhead_form_fury') {
        form = 3;
        break;
      }
    }
    O.ghForm = form;
  },

  pose: {
    post(R, I, out, rig) {
      const t = I.time || 0;
      const p = Math.max(0, Math.min(1, I.p || 0));
      const nBones = rig?.count || 0;
      const mulQ = (j, rx, ry, rz) => {
        if (!R?.q || j < 0 || j >= nBones) return;
        const o = j * 4;
        const ax = R.q[o],
          ay = R.q[o + 1],
          az = R.q[o + 2],
          aw = R.q[o + 3];
        const cx = Math.cos(rx * 0.5),
          sx = Math.sin(rx * 0.5),
          cy = Math.cos(ry * 0.5),
          sy = Math.sin(ry * 0.5),
          cz = Math.cos(rz * 0.5),
          sz = Math.sin(rz * 0.5);
        const bx = sx * cy * cz + cx * sy * sz,
          by = cx * sy * cz - sx * cy * sz,
          bz = cx * cy * sz + sx * sy * cz,
          bw = cx * cy * cz - sx * sy * sz;
        R.q[o] = aw * bx + ax * bw + ay * bz - az * by;
        R.q[o + 1] = aw * by - ax * bz + ay * bw + az * bx;
        R.q[o + 2] = aw * bz + ax * by - ay * bx + az * bw;
        R.q[o + 3] = aw * bw - ax * bx - ay * by - az * bz;
      };

      if (I.anim === 'cast_s2' && R?.t && R?.s && nBones > 123) {
        // E 飞吻抬手仰头嘟嘴 → 向前猛甩出大飞吻
        let wind = 0,
          snap = 0;
        if (p < 0.42) {
          const u = p / 0.42;
          wind = Math.sin(u * Math.PI * 0.5);
        } else {
          const u = (p - 0.42) / 0.58;
          wind = 1 - u * u;
          snap = Math.sin(Math.min(1, u * 1.45) * Math.PI * 0.5) * (1 - 0.3 * u);
        }
        R.t[2 * 3 + 1] += 0.28 * wind + 0.14 * snap;
        R.t[2 * 3 + 2] += -0.1 * wind + 0.44 * snap;
        mulQ(3, -0.34 * wind + 0.38 * snap, 0, 0.22 * wind - 0.1 * snap);
        mulQ(19, -0.26 * wind + 0.34 * snap, 0, 0.18 * wind);
        mulQ(21, -0.24 * wind - 0.36 * snap, 0, 0.28 * wind + 0.18 * snap);
        mulQ(30, -0.24 * wind - 0.36 * snap, 0, -0.28 * wind - 0.18 * snap);
        // 两侧浮游耳饰充当抬手掩唇→挥手送吻
        mulQ(115, -0.95 * wind - 0.65 * snap, 0.25 * wind - 0.35 * snap, -0.5 * wind + 0.48 * snap);
        mulQ(123, -0.95 * wind - 0.65 * snap, -0.25 * wind + 0.35 * snap, 0.5 * wind - 0.48 * snap);
        // 嘟嘴伸出
        R.t[100 * 3 + 2] += 0.14 * (wind + snap * 0.6);
        R.s[100 * 3] *= 1 - 0.18 * wind + 0.1 * snap;
        R.s[100 * 3 + 2] *= 1 + 0.38 * wind + 0.2 * snap;
        out.glow = Math.max(out.glow || 1, 2.0 + 0.85 * Math.max(wind, snap));
        out.tint = Math.max(out.tint || 0, 0.26 * Math.max(wind, snap));
        out.tintColor = 0xff74c6;
      } else if (I.anim === 'cast_s1' && R?.t && R?.s && nBones > 30) {
        const swell = Math.sin(p * Math.PI);
        const shake = Math.sin(t * 58) * 0.12 * swell;
        R.t[2 * 3 + 1] += 0.22 * swell;
        mulQ(3, -0.4 * swell, shake, shake * 0.8);
        mulQ(21, -0.3 * swell, 0, 0.42 * swell);
        mulQ(30, -0.3 * swell, 0, -0.42 * swell);
        const sc = 1 + 0.14 * swell;
        R.s[3 * 3] *= sc;
        R.s[3 * 3 + 1] *= sc;
        R.s[3 * 3 + 2] *= sc;
        out.glow = Math.max(out.glow || 1, 2.0 + 0.7 * swell);
        out.tint = Math.max(out.tint || 0, 0.24 * swell);
        out.tintColor = 0x7aeaff;
      } else if (I.anim === 'cast_ult' && R?.t && R?.s && nBones > 30) {
        const wind = p < 0.38 ? Math.sin((p / 0.38) * Math.PI * 0.5) : 1 - (p - 0.38) / 0.62;
        const slam = p >= 0.38 ? Math.sin(Math.min(1, ((p - 0.38) / 0.62) * 1.4) * Math.PI * 0.5) : 0;
        R.t[2 * 3 + 1] += 0.26 * wind - 0.12 * slam;
        R.t[2 * 3 + 2] += 0.36 * slam;
        mulQ(3, -0.32 * wind + 0.44 * slam, 0, Math.sin(t * 42) * 0.08 * wind);
        const sc = 1 + 0.18 * Math.max(wind, slam);
        R.s[3 * 3] *= sc;
        R.s[3 * 3 + 1] *= sc;
        R.s[3 * 3 + 2] *= sc;
        out.glow = Math.max(out.glow || 1, 2.2 + 0.75 * Math.max(wind, slam));
        out.tint = Math.max(out.tint || 0, 0.28 * Math.max(wind, slam));
        out.tintColor = 0xff9b1a;
      }

      if (I.ghForm === 1) {
        out.glow = Math.max(out.glow || 1, 1.55 + 0.32 * Math.sin(t * 24));
      } else if (I.ghForm === 2) {
        out.glow = Math.max(out.glow || 1, 1.38 + 0.18 * Math.sin(t * 8));
      } else if (I.ghForm === 3) {
        out.glow = Math.max(out.glow || 1, 1.65 + 0.28 * Math.sin(t * 18));
      }
    },
    always(R, I, out) {
      if (I.ghForm === 1) {
        out.glow = Math.max(out.glow || 1, 1.55 + 0.32 * Math.sin((I.time || 0) * 24));
      } else if (I.ghForm === 2) {
        out.glow = Math.max(out.glow || 1, 1.38 + 0.18 * Math.sin((I.time || 0) * 8));
      } else if (I.ghForm === 3) {
        out.glow = Math.max(out.glow || 1, 1.65 + 0.28 * Math.sin((I.time || 0) * 18));
      }
    },
  },
});
