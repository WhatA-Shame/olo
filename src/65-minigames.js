// 65-minigames.js — 可扩展小游戏模式框架 + 「抢野大乱斗」四方混战核心规则 + AI 嘲讽/互动语料
import { rn } from './01-audio.js';
import { Se, f5, kr } from './02-data.js';
import { onHeroLevelUpSkill } from './64-skill-quickbuy.js';

export const FFA_TEAMS = [0, 1, 3, 4];

export const FFA_TEAM_META = {
  0: { id: 0, name: "蓝方", short: "蓝", hex: "#4da3ff", rgb: "77, 163, 255", quadName: "西野区" },
  1: { id: 1, name: "红方", short: "红", hex: "#ff5d5d", rgb: "255, 93, 93", quadName: "东野区" },
  3: { id: 3, name: "金方", short: "金", hex: "#f5b83d", rgb: "245, 184, 61", quadName: "南野区" },
  4: { id: 4, name: "紫方", short: "紫", hex: "#c074ff", rgb: "192, 116, 255", quadName: "北野区" },
};

export const MINIGAME_MODES = [
  {
    id: "jungle_ffa",
    name: "抢野大乱斗",
    tag: "四方混战",
    summary: "四片现有野区、四个独立阵营从 4 级开局，小野怪与红蓝 Buff 刷新一轮，粪海狂蛆与肥石巨人不刷新，靠抢野、硬拼与偷刀决出野王。",
    playersLabel: "4 阵营混战（1 玩家 + 3 AI / 支持 4 AI 观战）",
    rules: [
      { k: "刷新规则", v: "全员 4 级起步；小野怪与红蓝 Buff 击杀后会再刷新一轮（共两轮），粪海狂蛆与肥石巨人不刷新" },
      { k: "续航机制", v: "击杀野怪回复 10% 最大生命；击杀英雄回复 25% 最大生命（死者不扣分，等待复活）" },
      { k: "积分规则", v: "苍蝇/蛋 1 分 · 金钱贝贝每枚金币 2 分 · 普通野怪 3 分 · 击杀英雄 5 分 · 红蓝 Buff 6 分 · 粪海狂蛆 12 分 · 肥石巨人 18 分" },
      { k: "胜负条件", v: "清光全场所有轮次野怪即结算（或 10 分钟倒计时结束），总分最高者称王" },
    ],
  },
];

export function isMinigameMode(mode) {
  return mode === "jungle_ffa";
}

export function isJungleFfa(simOrState) {
  const cfg = simOrState?.config || simOrState?.state?.config;
  return cfg?.mode === "jungle_ffa";
}

export function getActiveTeamIds(simOrState) {
  return isJungleFfa(simOrState) ? FFA_TEAMS : [0, 1];
}

export function getTeamMeta(team) {
  return FFA_TEAM_META[team] || FFA_TEAM_META[team === 1 ? 1 : 0];
}

export function getJungleFfaMonsterPoints(monsterType, unitOrCoins = null) {
  switch (monsterType) {
    case "glimwing":
    case "fly_egg":
      return 1;
    case "gold_clam": {
      const coins = typeof unitOrCoins === "object" && unitOrCoins !== null
        ? (unitOrCoins.goldCoins || 1)
        : (typeof unitOrCoins === "number" ? unitOrCoins : 1);
      return Math.max(1, Math.round(coins)) * 2;
    }
    case "frost_golem":
    case "ember_golem":
      return 6;
    case "abyss_drake":
      return 12;
    case "star_colossus":
      return 18;
    default:
      return 3;
  }
}

// 四方混战默认 AI 强力打野池（优先食肉与高抢野效率英雄）
const FFA_AI_POOL = [
  "yeque",
  "chijin",
  "horseman",
  "skeleton",
  "thunderdragon",
  "doll",
  "mushroom",
  "cow",
  "slime",
  "stone",
  "dungbeetle",
];

function seededRng(seed) {
  let x = (seed >>> 0) || 123456789;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
}

export function buildJungleFfaLineup(seed, playerHeroId, opts = {}) {
  const rnd = seededRng((seed ?? 1) ^ 0x9e3779b9),
    spectator = !!opts.spectator,
    meHero = kr.includes(playerHeroId) ? playerHeroId : "yeque",
    used = new Set(),
    pool = FFA_AI_POOL.filter((id) => kr.includes(id));

  const pickNext = (preferred) => {
    if (preferred && kr.includes(preferred) && !used.has(preferred)) {
      used.add(preferred);
      return preferred;
    }
    const cands = pool.filter((id) => !used.has(id));
    if (cands.length > 0) {
      const idx = Math.floor(rnd() * cands.length);
      const chosen = cands[idx];
      used.add(chosen);
      return chosen;
    }
    const any = kr.filter((id) => !used.has(id));
    const chosen = any.length > 0 ? any[Math.floor(rnd() * any.length)] : kr[0];
    used.add(chosen);
    return chosen;
  };

  const explicitOpps = Array.isArray(opts.opponents) ? opts.opponents : [],
    h0 = spectator ? pickNext(opts.hero0) : pickNext(meHero),
    h1 = pickNext(explicitOpps[0]),
    h3 = pickNext(explicitOpps[1]),
    h4 = pickNext(explicitOpps[2]),
    diff = opts.difficulty || "hard";

  const ffaSlots = [
    { team: 0, heroId: h0, isPlayer: !spectator, isLocal: !spectator, lane: "jungle", difficulty: diff, skin: spectator ? null : (opts.skin ?? null) },
    { team: 1, heroId: h1, isPlayer: !1, isLocal: !1, lane: "jungle", difficulty: diff },
    { team: 3, heroId: h3, isPlayer: !1, isLocal: !1, lane: "jungle", difficulty: diff },
    { team: 4, heroId: h4, isPlayer: !1, isLocal: !1, lane: "jungle", difficulty: diff },
  ];

  return {
    mode: "jungle_ffa",
    me: h0,
    spectator,
    playerTeam: 0,
    playerIdx: 0,
    blue: [h0, h3],
    red: [h1, h4],
    blueLanes: ["jungle", "jungle"],
    redLanes: ["jungle", "jungle"],
    blueSlots: null,
    redSlots: null,
    ffaSlots,
  };
}

// 为四方抢野模式准备 4 个对称象限出生点与“开场全刷、永不重生”的野区配置
const FFA_RAW_BASES = {
  0: { x: -46.5, y: 4.0 },
  1: { x: 46.5, y: -4.0 },
  3: { x: 4.0, y: 46.5 },
  4: { x: -4.0, y: -46.5 },
};

export function getTeamBase(map, team) {
  return (map?.ffaBases && map.ffaBases[team]) || map?.bases?.[team] || map?.bases?.[0] || null;
}

export function prepareMinigameMap(baseMap, config) {
  if (config?.mode !== "jungle_ffa") return baseMap;
  const ffaBases = {};
  for (const tid of FFA_TEAMS) {
    const raw = FFA_RAW_BASES[tid],
      pt = { x: raw.x, y: raw.y };
    ffaBases[tid] = {
      team: tid,
      core: { x: pt.x, y: pt.y },
      fountain: { x: pt.x, y: pt.y },
      fountainRadius: 5.0,
      spawns: [{ x: pt.x, y: pt.y }],
      minionSpawn: { top: pt, mid: pt, bot: pt },
      area: [],
    };
  }
  const camps = (baseMap.camps || []).map((c) => {
    const isEpic = c.monsterType === "abyss_drake" || c.monsterType === "star_colossus" || !!rn[c.monsterType]?.epic;
    return {
      ...c,
      firstSpawn: 0.25,
      // 小野怪、金钱贝贝与红蓝 Buff 击杀后再刷新一轮（共 2 轮）；粪海狂蛆与肥石巨人不刷新（仅 1 轮）
      respawn: isEpic ? 1e9 : Math.min(c.respawn || 36, 30),
      maxSpawns: isEpic ? 1 : 2,
    };
  });
  return {
    ...baseMap,
    ffaBases,
    camps,
    towers: [],
  };
}

// 4 级起步初始化 + 抢野计分板初始化
export function initMinigameWorld(sim) {
  if (!isJungleFfa(sim)) return;
  // 校准 4 队基地出生点到绝对可走地形
  for (const tid of FFA_TEAMS) {
    const b = getTeamBase(sim.map, tid);
    if (!b) continue;
    const safe = { x: b.fountain.x, y: b.fountain.y };
    sim.nav.nearestFree(b.fountain.x, b.fountain.y, 0.85, safe, 12);
    b.fountain.x = safe.x;
    b.fountain.y = safe.y;
    b.core.x = safe.x;
    b.core.y = safe.y;
    b.spawns[0].x = safe.x;
    b.spawns[0].y = safe.y;
  }

  const scores = {};
  for (const h of sim.heroes) {
    const b = getTeamBase(sim.map, h.team);
    if (b) {
      h.pos.x = b.fountain.x;
      h.pos.y = b.fountain.y;
      h.prevPos.x = b.fountain.x;
      h.prevPos.y = b.fountain.y;
      h.h.spawn.x = b.fountain.x;
      h.h.spawn.y = b.fountain.y;
      h.facing = Math.atan2(-b.fountain.y, -b.fountain.x);
    }
    // 升至 4 级（3 次升级），自动按加点优先级分配 4 级技能点，并给予 900 开局金币
    const def = Se[h.heroId];
    h.level = 4;
    h.xp = 0;
    h.xpToNext = 160 + 60 * 3;
    h.h.baseLevel = 4;
    for (let lv = 2; lv <= 4; lv++) onHeroLevelUpSkill(h);
    const st4 = f5(def, 4);
    Object.assign(h.rt.base, st4);
    Object.assign(h.stats, st4);
    h.hp = h.stats.maxHp;
    h.mana = h.stats.maxMana;
    const bonusGold = Math.max(0, 900 - h.gold);
    h.gold += bonusGold;
    h.goldEarned += bonusGold;
    if (sim.state.teams[h.team]) sim.state.teams[h.team].gold += bonusGold;

    scores[h.team] = {
      team: h.team,
      unitId: h.id,
      heroId: h.heroId,
      name: h.name,
      isPlayer: h.isPlayer,
      points: 0,
      monsters: 0,
      steals: 0,
      heroKills: 0,
      buffs: 0,
      epics: 0,
    };
  }

  // 统计全场所有轮次野怪总数（小野怪与 Buff 共 2 轮，史诗野怪仅 1 轮）
  let totalMonsters = 0;
  for (const c of sim.map.camps) totalMonsters += (c.spawns?.length || 1) * (c.maxSpawns || 1);

  sim.state.minigame = {
    id: "jungle_ffa",
    name: "抢野大乱斗",
    scores,
    remainingMonsters: totalMonsters,
    totalMonsters,
    maxTime: 600,
    rankings: null,
  };
}

// 四方抢野中生成史诗野怪时做单人可战化血量微调，防止 4 级起手打不动肥石巨人导致拖局
export function onMinigameMonsterSpawn(sim, mon) {
  if (!isJungleFfa(sim) || !mon) return;
  if (mon.monsterType === "abyss_drake") {
    mon.rt.base.maxHp = Math.round(mon.rt.base.maxHp * 0.6);
    mon.stats.maxHp = mon.rt.base.maxHp;
    mon.hp = mon.stats.maxHp;
  } else if (mon.monsterType === "star_colossus") {
    mon.rt.base.maxHp = Math.round(mon.rt.base.maxHp * 0.44);
    mon.stats.maxHp = mon.rt.base.maxHp;
    mon.hp = mon.stats.maxHp;
  }
}

export function onMinigameMonsterDamage(sim, mon, attacker) {
  if (!mon || !attacker || attacker.kind !== "hero") return;
  if (!mon._dmgByTeam) mon._dmgByTeam = new Map();
  mon._dmgByTeam.set(attacker.team, sim.state.time);
}

export function onMinigameMonsterKill(sim, mon, killer, healFn) {
  if (!isJungleFfa(sim) || !sim.state.minigame) return;
  const mg = sim.state.minigame;
  if (mon.mon?.camp) {
    const camp = mon.mon.camp;
    if (camp.def.maxSpawns && (camp.spawnCount || 1) >= camp.def.maxSpawns) {
      camp.respawnAt = 1e9;
    }
  }
  if (!killer || killer.kind !== "hero") return;

  // 击杀任意野怪恢复 10% 最大生命值
  if (killer.alive && typeof healFn === "function") {
    healFn(sim, killer, killer, killer.stats.maxHp * 0.1, !1);
  }
  const pts = getJungleFfaMonsterPoints(mon.monsterType, mon),
    rec = mg.scores[killer.team];
  let stolen = !1;
  if (mon._dmgByTeam) {
    for (const [tm, tAt] of mon._dmgByTeam) {
      if (tm !== killer.team && sim.state.time - tAt <= 6.0) {
        stolen = !0;
        break;
      }
    }
  }
  if (rec) {
    rec.points += pts;
    rec.monsters += 1;
    if (stolen) rec.steals += 1;
    if (mon.monsterType === "frost_golem" || mon.monsterType === "ember_golem") rec.buffs += 1;
    if (mon.monsterType === "abyss_drake" || mon.monsterType === "star_colossus") rec.epics += 1;
  }
  sim.emit({
    type: "minigameScore",
    team: killer.team,
    unitId: killer.id,
    points: pts,
    total: rec ? rec.points : pts,
    reason: stolen ? "steal" : "monster",
    monsterType: mon.monsterType,
    pos: { x: mon.pos.x, y: mon.pos.y },
  });
  // AI 抢到对手正在打的野怪或收下史诗/Buff，使用游戏自带 Ctrl+1~4 表情互动
  if (killer.h?.controller) {
    if (stolen) triggerAiEmote(sim, killer, "steal", { emote: "taunt", force: !0, holdSec: 0.85 });
    else if (pts >= 12) triggerAiEmote(sim, killer, "steal", { emote: "cheer", holdSec: 0.9 });
  }
}

export function onMinigameHeroKill(sim, victim, killer, healFn) {
  if (!isJungleFfa(sim) || !sim.state.minigame) return;
  const mg = sim.state.minigame;
  // 死者野怪与分数绝不清零，仅等待短暂复活（6~10 秒）
  victim.respawnIn = Math.min(10, 6 + Math.floor(sim.state.time / 90));
  if (!killer || killer.kind !== "hero" || killer.team === victim.team) return;

  // 击杀对方英雄恢复 25% 最大生命值，计 5 分
  if (killer.alive && typeof healFn === "function") {
    healFn(sim, killer, killer, killer.stats.maxHp * 0.25, !1);
  }
  const rec = mg.scores[killer.team];
  if (rec) {
    rec.points += 5;
    rec.heroKills += 1;
  }
  sim.emit({
    type: "minigameScore",
    team: killer.team,
    unitId: killer.id,
    points: 5,
    total: rec ? rec.points : 5,
    reason: "heroKill",
    victimId: victim.id,
    pos: { x: victim.pos.x, y: victim.pos.y },
  });
}

export function computeJungleFfaRankings(state) {
  const mg = state?.minigame;
  if (!mg) return [];
  const byTeam = new Map();
  for (const h of state.heroes || []) byTeam.set(h.team, h);
  return Object.values(mg.scores)
    .map((r) => {
      const h = byTeam.get(r.team);
      return {
        ...r,
        kills: h ? h.kills : r.heroKills,
        deaths: h ? h.deaths : 0,
        goldEarned: h ? Math.round(h.goldEarned) : 0,
        level: h ? h.level : 4,
      };
    })
    .sort((a, b) => b.points - a.points || b.heroKills - a.heroKills || b.goldEarned - a.goldEarned);
}

export function stepMinigameWorld(sim) {
  if (!isJungleFfa(sim) || !sim.state.minigame || sim.state.over) return;
  const mg = sim.state.minigame,
    now = sim.state.time;
  let aliveMon = 0,
    pendingMon = 0;
  for (let i = 0; i < sim.units.length; i++) {
    const u = sim.units[i];
    if (u.kind === "monster" && u.alive) aliveMon++;
  }
  for (let i = 0; i < sim.camps.length; i++) {
    const c = sim.camps[i],
      maxSp = c.def.maxSpawns || 1,
      spawned = c.spawnCount || 0,
      futureSpawns = Math.max(0, maxSp - spawned);
    if (futureSpawns > 0 && c.respawnAt < 1e8) {
      pendingMon += (c.def.spawns?.length || 1) * futureSpawns;
    }
  }
  mg.remainingMonsters = aliveMon + pendingMon;
  if ((now > 1.2 && mg.remainingMonsters <= 0) || now >= mg.maxTime) {
    const rankings = computeJungleFfaRankings(sim.state);
    mg.rankings = rankings;
    sim.state.over = !0;
    sim.state.winner = rankings[0]?.team ?? 0;
    sim.state.endTime = now;
    sim.emit({
      type: "announce",
      key: sim.state.winner === (sim.heroes.find((h) => h.id === sim.state.playerId)?.team ?? 0) ? "victory" : "defeat",
      team: sim.state.winner,
    });
  }
}

// ── AI 原生 Ctrl+1~4 互动表情（直接走游戏自带 emote: taunt/joke/dance/cheer，自带动画与英雄原声台词） ──
const AI_EMOTES_BY_MOMENT = {
  kill_player: ["taunt", "dance", "joke", "cheer"],
  steal: ["taunt", "cheer", "dance", "joke"],
  clam_steal: ["cheer", "dance", "taunt"],
  lane_bm: ["taunt", "joke", "dance", "cheer"],
};

export function triggerAiEmote(sim, hero, category, opts = {}) {
  if (!sim || !hero || !hero.alive || !hero.h?.controller) return !1;
  if (hero.rt?.stunned || hero.rt?.airborne || hero.rt?.dash) return !1;
  const now = sim.state.time;
  const heroCd = opts.force ? 3.5 : 10.0;
  const globalCd = opts.force ? 1.0 : 2.5;
  if (now - (hero._lastEmoteAt ?? -99) < heroCd) return !1;
  if (now - (sim._lastGlobalEmoteAt ?? -99) < globalCd) return !1;

  // 检查周围是否有近身活着的敌方英雄（避免在被人贴脸打时硬站着跳舞送死）
  const safeDist = opts.safeDist ?? 6.8;
  let foeTooClose = !1;
  for (let i = 0; i < sim.heroes.length; i++) {
    const o = sim.heroes[i];
    if (!o.alive || o.team === hero.team) continue;
    if (Math.hypot(o.pos.x - hero.pos.x, o.pos.y - hero.pos.y) < safeDist) {
      foeTooClose = !0;
      break;
    }
  }
  if (foeTooClose && !opts.allowInFight) return !1;

  const pool = AI_EMOTES_BY_MOMENT[category] || AI_EMOTES_BY_MOMENT.kill_player;
  const r = sim.rng ? sim.rng.next() : Math.random();
  const emote = opts.emote || pool[Math.floor(r * pool.length) % pool.length];
  const dur = opts.dur ?? 2.4;
  const holdSec = !foeTooClose ? (opts.holdSec ?? 1.0) : 0;

  hero._lastEmoteAt = now;
  sim._lastGlobalEmoteAt = now;
  if (holdSec > 0) {
    hero._aiEmoteAt = now;
    hero._aiEmoteHoldUntil = now + holdSec;
    // 先停步再播 Ctrl+1~4，防止残留移动目标在下一帧把动作打断
    sim.command(hero.id, { type: "stop" });
  }
  sim.command(hero.id, { type: "emote", name: emote, dur });
  return !0;
}
