// 60-surrender.js — LoL 风格投降系统（投票规则、冷却、我方摆烂哥与拉扯跟票、敌方碾压投降）
import { Se, z0 } from './02-data.js';
import { eu } from './42-ai-2.js';

function createSurrenderRng(seed) {
  let a = (seed >>> 0) || 1;
  return {
    next() {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
  };
}

const EARLY_CUTOFF_SEC = 480; // 前 8 分钟需 4 票，8 分钟后需 3 票
const COOLDOWN_SEC = 240; // 发起投降后 4 分钟内不能再次发起
const VOTE_DURATION_SEC = 30; // 单次投票持续 30 秒
const SOLO_KILL_CUTOFF_SEC = 600; // 前 10 分钟被单杀触发摆烂哥投降判定
const SOLO_KILL_CHANCE = 0.10; // 前 10 分钟被单杀 10% 概率发起投降
const LATE_WIPE_CHANCE = 0.30; // 10 分钟后被 1换5 / 0换5 30% 概率发起投降
const HOLD_SWING_CHANCE = 0.15; // 第三名观望队友在玩家点是后 15% 概率跟点是
const ENEMY_STOMP_GOLD_DIFF = 10000; // 经济差超过 1 万
const ENEMY_STOMP_CHANCE = 0.10; // 经济差 >1w 且我方 1换5 / 0换5，敌方 10% 概率投降
const SOLO_NEARBY_RADIUS = 15; // 附近无其他敌友方英雄才算单杀（排除打团）
const FIGHT_WINDOW_SEC = 26; // 团战阵亡统计窗口（秒）

function heroDisplayName(hero) {
  if (!hero) return '队友';
  const def = Se[hero.heroId];
  return hero.name || (def ? z0(def) : hero.heroId);
}

function getRequiredYes(teamSize, matchTime) {
  if (teamSize <= 1) return 1;
  if (teamSize === 2) return matchTime < EARLY_CUTOFF_SEC ? 2 : 1;
  if (teamSize === 3) return matchTime < EARLY_CUTOFF_SEC ? 3 : 2;
  if (teamSize === 4) return matchTime < EARLY_CUTOFF_SEC ? 3 : 2;
  // 标准 5v5：前 8 分钟必须 4 票，8 分钟后 3 票即可
  return matchTime < EARLY_CUTOFF_SEC ? 4 : 3;
}

function teamHeroes(world, team) {
  const out = [];
  for (const h of world.heroes) if (h.team === team) out.push(h);
  return out;
}

function hasHumanOnTeam(world, team) {
  for (const h of world.heroes) if (h.team === team && h.isPlayer) return true;
  return false;
}

function rngRange(rng, min, max) {
  return min + rng.next() * (max - min);
}

function shuffleInPlace(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function initSurrender(world) {
  const seed = ((world.config?.seed ?? 1) ^ 0x5f3759df) >>> 0;
  const rng = createSurrenderRng(seed);
  const playerHero = world.heroes.find((h) => h.id === world.state.playerId) || world.heroes.find((h) => h.isPlayer) || null;
  const playerTeam = playerHero ? playerHero.team : (world.lineup?.playerTeam ?? 0);

  // 给玩家所在队伍的 AI 队友分配性格：
  // 88% 无摆烂哥 | 10% 出现 1 个摆烂哥 | 2% 少数情况下同时出现 2 个摆烂哥
  const roles = new Map(); // unitId -> 'tilter' | 'fast_no' | 'follow_no' | 'hold_watch' | 'pragmatic'
  const aiAllies = teamHeroes(world, playerTeam).filter((h) => !h.isPlayer);
  shuffleInPlace(aiAllies, rng);

  let tilterCount = 0;
  if (aiAllies.length > 0) {
    const roll = rng.next();
    if (roll < 0.02 && aiAllies.length >= 2) tilterCount = 2;
    else if (roll < 0.12) tilterCount = 1;
  }

  for (let i = 0; i < tilterCount; i++) {
    roles.set(aiAllies[i].id, 'tilter');
  }
  const normals = aiAllies.slice(tilterCount);
  // 其余人机队友跟票习惯：1 号很快点否，2 号跟着点否，3 号一直不点观望玩家
  // 若有 2 个摆烂哥则剩余 2 个正常队友：1 个快否 + 1 个观望/动摇
  if (tilterCount >= 2) {
    if (normals[0]) roles.set(normals[0].id, 'fast_no');
    if (normals[1]) roles.set(normals[1].id, 'hold_watch');
    for (let i = 2; i < normals.length; i++) roles.set(normals[i].id, 'follow_no');
  } else {
    if (normals[0]) roles.set(normals[0].id, 'fast_no');
    if (normals[1]) roles.set(normals[1].id, 'follow_no');
    if (normals[2]) roles.set(normals[2].id, 'hold_watch');
    for (let i = 3; i < normals.length; i++) roles.set(normals[i].id, 'pragmatic');
  }

  const ctrl = {
    rng,
    playerTeam,
    roles,
    tilterCount,
    cooldownUntil: [-1, -1],
    active: null, // 正在进行的投票（含 botVotes 计划表）
    pendingStarts: [], // { at, team, initiatorId, reason }
    pendingEnemySurrender: null, // { at, team }
    deaths: [], // { time, team, unitId }
    lastAceCheck: [-999, -999],
  };

  world.surrenderCtrl = ctrl;
  world.state.surrender = {
    cooldownUntil: [-1, -1],
    active: null,
  };
  world.state.surrenderTeam = null;
}

function syncSurrenderSnapshot(world) {
  const ctrl = world.surrenderCtrl;
  if (!ctrl) return;
  const a = ctrl.active;
  world.state.surrender = {
    cooldownUntil: [ctrl.cooldownUntil[0], ctrl.cooldownUntil[1]],
    active: a
      ? {
          team: a.team,
          initiatorId: a.initiatorId,
          initiatorName: a.initiatorName,
          initiatorHeroId: a.initiatorHeroId,
          startedAt: a.startedAt,
          endsAt: a.endsAt,
          duration: a.duration,
          requiredYes: a.requiredYes,
          totalVoters: a.totalVoters,
          yesCount: a.yesCount,
          noCount: a.noCount,
          slots: a.slots.map((s) => ({
            unitId: s.unitId,
            heroId: s.heroId,
            name: s.name,
            isPlayer: s.isPlayer,
            vote: s.vote,
          })),
        }
      : null,
  };
}

function canTeamInitiateSurrender(world, team) {
  const ctrl = world.surrenderCtrl;
  if (!ctrl || world.state.over) return { ok: false, reason: 'over' };
  if (ctrl.active && ctrl.active.team === team) return { ok: false, reason: 'active' };
  const cdUntil = ctrl.cooldownUntil[team] ?? -1;
  if (cdUntil > world.state.time) {
    return { ok: false, reason: 'cooldown', remain: Math.ceil(cdUntil - world.state.time) };
  }
  return { ok: true };
}

function scheduleBotVotesForActive(world, voteState, initiator) {
  const ctrl = world.surrenderCtrl;
  const rng = ctrl.rng;
  const now = world.state.time;
  const team = voteState.team;
  const otherTeam = team === 0 ? 1 : 0;
  const goldDiff = (world.state.teams[team]?.gold ?? 0) - (world.state.teams[otherTeam]?.gold ?? 0);
  const killDiff = (world.state.teams[team]?.kills ?? 0) - (world.state.teams[otherTeam]?.kills ?? 0);
  const heavyBehind = goldDiff <= -6000 || killDiff <= -12;
  const extremeBehind = goldDiff <= -9000 || killDiff <= -16;
  const initiatedByHuman = !!initiator?.isPlayer;

  let fastNoAt = now + rngRange(rng, 1.3, 2.3);
  voteState.botQueue = []; // { unitId, at, agree }
  voteState.holdBotIds = []; // 一直不点、观望玩家决定的队友

  for (const slot of voteState.slots) {
    if (slot.vote !== 0 || slot.isPlayer) continue;
    const role = ctrl.roles.get(slot.unitId) || 'pragmatic';

    if (role === 'tilter') {
      // 摆烂哥秒跟同意
      voteState.botQueue.push({
        unitId: slot.unitId,
        at: now + rngRange(rng, 0.75, 1.6),
        agree: true,
      });
    } else if (role === 'fast_no') {
      // 第一个队友很快点否（仅在玩家发起且极端大劣势时有概率松口）
      const agree = initiatedByHuman && extremeBehind && now >= EARLY_CUTOFF_SEC && rng.next() < 0.45;
      voteState.botQueue.push({
        unitId: slot.unitId,
        at: fastNoAt,
        agree,
      });
    } else if (role === 'follow_no') {
      // 第二个队友跟着点否
      const agree = initiatedByHuman && heavyBehind && now >= EARLY_CUTOFF_SEC && rng.next() < 0.6;
      voteState.botQueue.push({
        unitId: slot.unitId,
        at: fastNoAt + rngRange(rng, 1.0, 2.0),
        agree,
      });
    } else if (role === 'hold_watch') {
      // 第三个队友一直不点，看玩家的选择再决定
      voteState.holdBotIds.push(slot.unitId);
      // 特殊情况：若本局同时出现两个摆烂哥且已过 8 分钟（3 票生效），
      // 两个摆烂哥带崩心态，哪怕玩家一直不点，观望队友也会在数秒后屈服点是（投降没法拦）
      if (!initiatedByHuman && ctrl.tilterCount >= 2 && now >= EARLY_CUTOFF_SEC) {
        voteState.twoTilterForceAt = now + rngRange(rng, 4.8, 7.0);
      }
    } else {
      // 常规队友（无摆烂哥时的第 4 个 AI）
      const agree = initiatedByHuman && heavyBehind && rng.next() < 0.75;
      voteState.botQueue.push({
        unitId: slot.unitId,
        at: fastNoAt + rngRange(rng, 1.4, 2.6),
        agree,
      });
    }
  }
}

function triggerHoldBotsReaction(world, voteState, humanAgreed) {
  const ctrl = world.surrenderCtrl;
  const rng = ctrl.rng;
  const now = world.state.time;
  if (!voteState || !voteState.holdBotIds || voteState.holdBotIds.length === 0) return;

  const team = voteState.team;
  const otherTeam = team === 0 ? 1 : 0;
  const goldDiff = (world.state.teams[team]?.gold ?? 0) - (world.state.teams[otherTeam]?.gold ?? 0);

  for (const botId of voteState.holdBotIds) {
    const slot = voteState.slots.find((s) => s.unitId === botId);
    if (!slot || slot.vote !== 0) continue;
    if (voteState.botQueue.some((q) => q.unitId === botId)) continue;

    if (humanAgreed) {
      // 玩家点是：第三个队友有 15% 概率也点是，否则继续一直不点（拉扯到超时）
      const swingChance =
        ctrl.tilterCount >= 2
          ? 0.55
          : goldDiff <= -9000 && voteState.initiatorIsPlayer
            ? 0.5
            : HOLD_SWING_CHANCE;
      if (rng.next() < swingChance) {
        voteState.botQueue.push({
          unitId: botId,
          at: now + rngRange(rng, 1.6, 3.0),
          agree: true,
        });
      }
    } else if (ctrl.tilterCount >= 2 && now >= EARLY_CUTOFF_SEC) {
      // 少数情况下同时出现两个摆烂哥，8 分钟后即便玩家点否，观望队友也会被带崩点是（投降没法拦）
      voteState.botQueue.push({
        unitId: botId,
        at: now + rngRange(rng, 1.4, 2.6),
        agree: true,
      });
    }
  }
}

function startSurrenderVote(world, initiator, reason = 'manual') {
  const ctrl = world.surrenderCtrl;
  if (!ctrl || !initiator || world.state.over) return false;
  const team = initiator.team;
  const check = canTeamInitiateSurrender(world, team);
  if (!check.ok) {
    if (initiator.isPlayer) {
      world.emit({
        type: 'surrenderBlocked',
        unitId: initiator.id,
        team,
        reason: check.reason,
        remain: check.remain ?? 0,
      });
    }
    return false;
  }

  // 清除同队可能排队的 AI 延迟发起
  ctrl.pendingStarts = ctrl.pendingStarts.filter((p) => p.team !== team);

  const members = teamHeroes(world, team);
  const now = world.state.time;
  const requiredYes = getRequiredYes(members.length, now);

  // 发起者自动投同意
  const slots = members.map((h) => ({
    unitId: h.id,
    heroId: h.heroId,
    name: heroDisplayName(h),
    isPlayer: !!h.isPlayer,
    vote: h.id === initiator.id ? 1 : 0,
  }));

  const voteState = {
    team,
    initiatorId: initiator.id,
    initiatorName: heroDisplayName(initiator),
    initiatorHeroId: initiator.heroId,
    initiatorIsPlayer: !!initiator.isPlayer,
    reason,
    startedAt: now,
    endsAt: now + VOTE_DURATION_SEC,
    duration: VOTE_DURATION_SEC,
    requiredYes,
    totalVoters: members.length,
    yesCount: 1,
    noCount: 0,
    slots,
    botQueue: [],
    holdBotIds: [],
    twoTilterForceAt: -1,
    humanVoted: !!initiator.isPlayer,
  };

  // 发起投降后 4 分钟内不能再次发起
  ctrl.cooldownUntil[team] = now + COOLDOWN_SEC;
  ctrl.active = voteState;

  scheduleBotVotesForActive(world, voteState, initiator);

  // 如果发起者本人就是玩家，等摆烂哥/队友跟票后再判断是否触发观望队友反应
  if (initiator.isPlayer && ctrl.tilterCount >= 1) {
    // 若队伍里存在摆烂哥，摆烂哥跟票后达到 (requiredYes - 1)，再让观望队友做 15% 判定
    voteState.pendingHoldAfterTilter = true;
  }

  syncSurrenderSnapshot(world);
  world.emit({
    type: 'surrenderStart',
    team,
    initiatorId: initiator.id,
    initiatorName: voteState.initiatorName,
    initiatorIsPlayer: !!initiator.isPlayer,
    requiredYes,
    totalVoters: members.length,
    reason,
  });

  // 1v1 或单人队伍边界情况：1 票直接满足
  checkResolveVote(world);
  return true;
}

function castSurrenderVote(world, voter, agree) {
  const ctrl = world.surrenderCtrl;
  if (!ctrl || !voter || world.state.over) return false;
  const a = ctrl.active;
  if (!a || a.team !== voter.team) return false;

  const slot = a.slots.find((s) => s.unitId === voter.id);
  if (!slot || slot.vote !== 0) return false;

  slot.vote = agree ? 1 : -1;
  if (agree) a.yesCount++;
  else a.noCount++;

  // 移除该单位在队列里残余的计划投票
  a.botQueue = a.botQueue.filter((q) => q.unitId !== voter.id);

  world.emit({
    type: 'surrenderVote',
    team: a.team,
    unitId: voter.id,
    isPlayer: !!voter.isPlayer,
    agree: !!agree,
    yesCount: a.yesCount,
    noCount: a.noCount,
    requiredYes: a.requiredYes,
  });

  if (voter.isPlayer) {
    a.humanVoted = true;
    a.twoTilterForceAt = -1;
    // 先判断是否已经立即通过或立即否决，否则通知观望队友进行 15% 拉扯判定
    if (!checkResolveVote(world)) {
      triggerHoldBotsReaction(world, a, !!agree);
      syncSurrenderSnapshot(world);
    }
    return true;
  }

  // 如果玩家是发起者，且摆烂哥刚刚投了同意使得赞成票距通过只差 1 票，触发观望队友 15% 判定
  if (a.pendingHoldAfterTilter && agree && a.yesCount === a.requiredYes - 1) {
    a.pendingHoldAfterTilter = false;
    triggerHoldBotsReaction(world, a, true);
  }

  if (!checkResolveVote(world)) {
    syncSurrenderSnapshot(world);
  }
  return true;
}

function checkResolveVote(world) {
  const ctrl = world.surrenderCtrl;
  const a = ctrl?.active;
  if (!a || world.state.over) return false;

  const maxRejectAllowed = a.totalVoters - a.requiredYes;
  const now = world.state.time;

  if (a.yesCount >= a.requiredYes) {
    const team = a.team;
    const yesCount = a.yesCount;
    const noCount = a.noCount;
    ctrl.active = null;
    syncSurrenderSnapshot(world);
    world.emit({
      type: 'surrenderResult',
      team,
      passed: true,
      yesCount,
      noCount,
      isEnemyAi: false,
    });
    completeSurrender(world, team);
    return true;
  }

  if (a.noCount > maxRejectAllowed || now >= a.endsAt) {
    const team = a.team;
    const yesCount = a.yesCount;
    const noCount = a.noCount;
    const timedOut = now >= a.endsAt && a.noCount <= maxRejectAllowed;
    ctrl.active = null;
    syncSurrenderSnapshot(world);
    world.emit({
      type: 'surrenderResult',
      team,
      passed: false,
      yesCount,
      noCount,
      timedOut,
      isEnemyAi: false,
    });
    return true;
  }

  return false;
}

function completeSurrender(world, loserTeam) {
  const state = world.state;
  if (state.over) return;
  const winnerTeam = loserTeam === 0 ? 1 : 0;
  const core = world.cores?.[loserTeam];

  if (core && core.alive) {
    core.hp = 0;
    core.alive = false;
    world.nav?.removeObstacle(core.id);
    world.fx('core_destroyed', core.pos, core.team, { unitId: core.id });
  }

  state.over = true;
  state.winner = winnerTeam;
  state.endTime = state.time;
  state.surrenderTeam = loserTeam;

  world.emit({ type: 'gameOver', winner: winnerTeam, surrenderTeam: loserTeam });
  world.emit({
    type: 'announce',
    key: winnerTeam === 0 ? 'victory' : 'defeat',
    team: winnerTeam,
    surrenderTeam: loserTeam,
  });

  // 胜利方英雄庆祝动作
  for (const h of world.heroes) {
    if (h.alive && h.team === winnerTeam) eu(world, h, 'cheer', 0, !0);
  }
}

function isSoloKill(world, victim, killer, assists) {
  if (!killer || killer.kind !== 'hero' || killer.team === victim.team) return false;
  if (assists && assists.length > 0) return false;

  const r2 = SOLO_NEARBY_RADIUS * SOLO_NEARBY_RADIUS;
  for (const h of world.heroes) {
    if (h.id === victim.id || h.id === killer.id) continue;
    if (!h.alive) continue;
    const dx = h.pos.x - victim.pos.x;
    const dy = h.pos.y - victim.pos.y;
    if (dx * dx + dy * dy <= r2) return false;
  }
  return true;
}

function onSurrenderHeroKill(world, victim, killer, assists) {
  const ctrl = world.surrenderCtrl;
  if (!ctrl || world.state.over || !victim || victim.kind !== 'hero') return;

  const now = world.state.time;
  const rng = ctrl.rng;
  ctrl.deaths.push({ time: now, team: victim.team, unitId: victim.id });
  // 清理过期记录
  while (ctrl.deaths.length > 0 && now - ctrl.deaths[0].time > FIGHT_WINDOW_SEC + 10) {
    ctrl.deaths.shift();
  }

  // 1) 我方摆烂哥：前 10 分钟每次被单杀，10% 概率发起投降（打团被杀则不会）
  if (
    now < SOLO_KILL_CUTOFF_SEC &&
    victim.team === ctrl.playerTeam &&
    !victim.isPlayer &&
    ctrl.roles.get(victim.id) === 'tilter' &&
    isSoloKill(world, victim, killer, assists)
  ) {
    const can = canTeamInitiateSurrender(world, victim.team);
    const alreadyPending = ctrl.pendingStarts.some((p) => p.team === victim.team);
    if (can.ok && !alreadyPending && rng.next() < SOLO_KILL_CHANCE) {
      ctrl.pendingStarts.push({
        at: now + rngRange(rng, 1.3, 2.4),
        team: victim.team,
        initiatorId: victim.id,
        reason: 'solo_kill',
      });
    }
  }

  // 2) 检测团灭（ACE）以及 0换5 / 1换5
  const wipedTeam = victim.team;
  const members = teamHeroes(world, wipedTeam);
  if (members.length < 2) return;
  const anyAlive = members.some((h) => h.alive);
  if (anyAlive) return;
  if (now - ctrl.lastAceCheck[wipedTeam] < 12) return;

  // 统计本次团战窗口内双方的独特阵亡人数
  const otherTeam = wipedTeam === 0 ? 1 : 0;
  const wipedIds = new Set();
  const otherIds = new Set();
  for (const d of ctrl.deaths) {
    if (now - d.time > FIGHT_WINDOW_SEC) continue;
    if (d.team === wipedTeam) wipedIds.add(d.unitId);
    else if (d.team === otherTeam) otherIds.add(d.unitId);
  }

  // 要求被团灭方全员都在团战窗口内阵亡（5v5 即 5 人），且对方最多阵亡 1 人（0换5 或 1换5）
  if (wipedIds.size < members.length || otherIds.size > 1) return;
  ctrl.lastAceCheck[wipedTeam] = now;

  // 2a) 10 分钟后，我方打团被对方 1换5 或 0换5：摆烂哥有 30% 概率发起投降
  if (wipedTeam === ctrl.playerTeam && now >= SOLO_KILL_CUTOFF_SEC) {
    const can = canTeamInitiateSurrender(world, wipedTeam);
    const alreadyPending = ctrl.pendingStarts.some((p) => p.team === wipedTeam);
    if (can.ok && !alreadyPending) {
      const tilters = members.filter((h) => !h.isPlayer && ctrl.roles.get(h.id) === 'tilter');
      for (const tilter of tilters) {
        if (rng.next() < LATE_WIPE_CHANCE) {
          ctrl.pendingStarts.push({
            at: now + rngRange(rng, 1.6, 2.8),
            team: wipedTeam,
            initiatorId: tilter.id,
            reason: 'teamfight_wipe',
          });
          break;
        }
      }
    }
  }

  // 2b) 敌方全是人机，且我方经济差超过 1w + 我方打出 1换5 / 0换5：对方有 10% 概率投降
  if (!hasHumanOnTeam(world, wipedTeam) && !ctrl.pendingEnemySurrender) {
    const ourGold = world.state.teams[otherTeam]?.gold ?? 0;
    const enemyGold = world.state.teams[wipedTeam]?.gold ?? 0;
    const goldDiff = ourGold - enemyGold;
    const cdUntil = ctrl.cooldownUntil[wipedTeam] ?? -1;
    if (goldDiff > ENEMY_STOMP_GOLD_DIFF && now >= cdUntil && rng.next() < ENEMY_STOMP_CHANCE) {
      ctrl.cooldownUntil[wipedTeam] = now + COOLDOWN_SEC;
      ctrl.pendingEnemySurrender = {
        at: now + rngRange(rng, 2.2, 3.2),
        team: wipedTeam,
      };
    }
  }
}

function stepSurrender(world) {
  const ctrl = world.surrenderCtrl;
  if (!ctrl || world.state.over) return;
  const now = world.state.time;

  // 处理敌方人机延迟投降
  if (ctrl.pendingEnemySurrender && now >= ctrl.pendingEnemySurrender.at) {
    const enemyTeam = ctrl.pendingEnemySurrender.team;
    ctrl.pendingEnemySurrender = null;
    world.emit({
      type: 'surrenderResult',
      team: enemyTeam,
      passed: true,
      yesCount: teamHeroes(world, enemyTeam).length,
      noCount: 0,
      isEnemyAi: true,
    });
    completeSurrender(world, enemyTeam);
    return;
  }

  // 处理我方摆烂哥延迟发起投降
  if (ctrl.pendingStarts.length > 0) {
    for (let i = ctrl.pendingStarts.length - 1; i >= 0; i--) {
      const p = ctrl.pendingStarts[i];
      if (now < p.at) continue;
      ctrl.pendingStarts.splice(i, 1);
      const initiator = world.byId.get(p.initiatorId);
      if (initiator) startSurrenderVote(world, initiator, p.reason);
    }
  }

  // 处理正在进行的投票：机器人排队投票 + 超时结算
  const a = ctrl.active;
  if (!a) return;

  // 两个摆烂哥且玩家一直不点时的超时屈服
  if (a.twoTilterForceAt > 0 && now >= a.twoTilterForceAt && !a.humanVoted) {
    a.twoTilterForceAt = -1;
    triggerHoldBotsReaction(world, a, false);
  }

  if (a.botQueue.length > 0) {
    for (let i = 0; i < a.botQueue.length; ) {
      const item = a.botQueue[i];
      if (now >= item.at) {
        a.botQueue.splice(i, 1);
        const bot = world.byId.get(item.unitId);
        if (bot) {
          castSurrenderVote(world, bot, item.agree);
          if (!ctrl.active || world.state.over) return;
        }
      } else {
        i++;
      }
    }
  }

  if (ctrl.active && now >= ctrl.active.endsAt) {
    checkResolveVote(world);
  }
}

export {
  EARLY_CUTOFF_SEC,
  COOLDOWN_SEC,
  VOTE_DURATION_SEC,
  getRequiredYes,
  initSurrender,
  startSurrenderVote,
  castSurrenderVote,
  onSurrenderHeroKill,
  stepSurrender,
};
