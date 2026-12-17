// 63-bounty-mvp.js — 联盟风格赏金系统（连杀/对位经济差/连死贬值）与 8 分钟起每 2 分钟全局三冠王标识
import { va } from './01-audio.js';

// 连死贬值表：对应死亡连败次数 0, 1, 2, 3, 4, 5, 6+
const BASE_KILL_GOLD_BY_DEATHS = [300, 274, 220, 176, 140, 112, 100];

// 连杀额外赏金表：对应连杀数 0, 1, 2, 3, 4, 5, 6, 7+
const STREAK_BOUNTY_TABLE = [0, 0, 150, 300, 400, 500, 600, 700];

const MAX_SHUTDOWN_BOUNTY = 700;
const ECON_LEAD_THRESHOLD = 1000;
const ECON_LEAD_STEP = 500;
const ECON_BOUNTY_BASE = 150;
const ECON_BOUNTY_STEP = 50;
const ECON_BOUNTY_MAX = 400;
const ECON_FRESH_GOLD_MIN = 800;

const MVP_START_TIME = 480; // 8:00 开始
const MVP_INTERVAL = 120; // 每 2 分钟刷新一次（8:00, 10:00, 12:00...）
const BOUNTY_RECALC_TICKS = 10; // 每 0.5 秒同步一次经济差赏金

export function getBaseKillGold(deathStreak) {
  const ds = Math.max(0, Math.floor(deathStreak || 0));
  return BASE_KILL_GOLD_BY_DEATHS[Math.min(ds, BASE_KILL_GOLD_BY_DEATHS.length - 1)];
}

export function getStreakBounty(streak) {
  const s = Math.max(0, Math.floor(streak || 0));
  return STREAK_BOUNTY_TABLE[Math.min(s, STREAK_BOUNTY_TABLE.length - 1)];
}

function getLaneCounterpartGold(heroes, hero) {
  const enemyTeam = hero.team === 0 ? 1 : 0;
  let sameLaneSum = 0;
  let sameLaneCount = 0;
  let slotGold = -1;
  let teamSum = 0;
  let teamCount = 0;
  const heroSlot = hero.h ? hero.h.index % 5 : -1;

  for (let i = 0; i < heroes.length; i++) {
    const other = heroes[i];
    if (other.team !== enemyTeam) continue;
    const g = other.goldEarned || 0;
    teamSum += g;
    teamCount++;
    if (other.lane && hero.lane && other.lane === hero.lane) {
      sameLaneSum += g;
      sameLaneCount++;
    }
    if (heroSlot >= 0 && other.h && other.h.index % 5 === heroSlot) {
      slotGold = g;
    }
  }
  if (sameLaneCount > 0) return sameLaneSum / sameLaneCount;
  if (slotGold >= 0) return slotGold;
  return teamCount > 0 ? teamSum / teamCount : hero.goldEarned || 0;
}

export function recomputeHeroBounty(sim, hero) {
  if (!hero) return 0;
  const ds = Math.max(0, Math.floor(hero.h?.deathStreak || 0));
  const base = getBaseKillGold(ds);

  if (ds >= 2) {
    hero.bounty = 0;
    hero.killGoldValue = base;
    return 0;
  }

  const streakBounty = getStreakBounty(hero.streak || 0);
  let econBounty = 0;

  const counterpartGold = getLaneCounterpartGold(sim.heroes || [], hero);
  const lead = (hero.goldEarned || 0) - counterpartGold;
  const resetGold = hero.h && typeof hero.h.bountyResetGold === 'number' ? hero.h.bountyResetGold : 0;
  const earnedSinceReset = (hero.goldEarned || 0) - resetGold;

  if (lead >= ECON_LEAD_THRESHOLD && earnedSinceReset >= ECON_FRESH_GOLD_MIN) {
    const steps = Math.floor((lead - ECON_LEAD_THRESHOLD) / ECON_LEAD_STEP);
    econBounty = Math.min(ECON_BOUNTY_MAX, ECON_BOUNTY_BASE + steps * ECON_BOUNTY_STEP);
  }

  const raw = streakBounty + econBounty;
  const extra = raw >= 150 ? Math.min(MAX_SHUTDOWN_BOUNTY, Math.round(raw / 50) * 50) : 0;

  hero.bounty = extra;
  hero.killGoldValue = base + extra;
  return extra;
}

export function recomputeAllBounties(sim) {
  const heroes = sim.heroes || [];
  for (let i = 0; i < heroes.length; i++) {
    recomputeHeroBounty(sim, heroes[i]);
  }
}

export function computeHeroKillGold(sim, victim, killer, isFirstBlood) {
  recomputeHeroBounty(sim, victim);
  const base = getBaseKillGold(victim.h?.deathStreak || 0);
  const extra = victim.bounty || 0;
  const fb = isFirstBlood ? va.firstBloodBonus : 0;
  const total = base + extra + fb;
  const shutdown = extra >= 150;
  return { total, base, extra, shutdown };
}

function pickLeader(heroes, primaryFn, tiebreakFn) {
  let best = null;
  let bestVal = 0;
  let bestTie = -Infinity;
  for (let i = 0; i < heroes.length; i++) {
    const h = heroes[i];
    const val = primaryFn(h) || 0;
    if (val <= 0) continue;
    const tie = tiebreakFn ? tiebreakFn(h) : 0;
    if (!best || val > bestVal || (val === bestVal && tie > bestTie)) {
      best = h;
      bestVal = val;
      bestTie = tie;
    }
  }
  return best;
}

export function refreshMvpBadges(sim) {
  const heroes = sim.heroes || [];
  for (let i = 0; i < heroes.length; i++) {
    heroes[i].mvpBadges = [];
  }

  const crownHero = pickLeader(
    heroes,
    (h) => h.goldEarned,
    (h) => (h.kills || 0) * 100 - (h.deaths || 0) * 10,
  );
  const shieldHero = pickLeader(
    heroes,
    (h) => h.dmgTaken,
    (h) => (h.assists || 0) * 100 + (h.stats?.maxHp || 0) * 0.01,
  );
  const swordHero = pickLeader(
    heroes,
    (h) => h.kills,
    (h) => (h.assists || 0) * 1000 + (h.dmgDealt || 0) * 0.01 - (h.deaths || 0) * 50,
  );

  if (crownHero) crownHero.mvpBadges.push('crown');
  if (shieldHero) shieldHero.mvpBadges.push('shield');
  if (swordHero) swordHero.mvpBadges.push('sword');

  if (sim.state) {
    sim.state.mvp = {
      tickIndex: sim.state.mvp ? sim.state.mvp.tickIndex : 0,
      updatedAt: sim.state.time || 0,
      crown: crownHero ? crownHero.id : -1,
      shield: shieldHero ? shieldHero.id : -1,
      sword: swordHero ? swordHero.id : -1,
    };
  }
}

export function initBountyAndMvp(sim) {
  if (sim.state) {
    sim.state.mvp = {
      tickIndex: -1,
      updatedAt: -1,
      crown: -1,
      shield: -1,
      sword: -1,
    };
  }
  const heroes = sim.heroes || [];
  for (let i = 0; i < heroes.length; i++) {
    const h = heroes[i];
    h.bounty = 0;
    h.killGoldValue = BASE_KILL_GOLD_BY_DEATHS[0];
    h.mvpBadges = [];
    if (h.h && typeof h.h.bountyResetGold !== 'number') {
      h.h.bountyResetGold = h.goldEarned || 0;
    }
  }
  recomputeAllBounties(sim);
}

export function stepBountyAndMvp(sim) {
  const st = sim.state;
  if (!st || st.over) return;

  if (st.tick % BOUNTY_RECALC_TICKS === 0) {
    recomputeAllBounties(sim);
  }

  if (st.time >= MVP_START_TIME) {
    const period = Math.floor((st.time - MVP_START_TIME) / MVP_INTERVAL);
    if (!st.mvp) {
      st.mvp = { tickIndex: -1, updatedAt: -1, crown: -1, shield: -1, sword: -1 };
    }
    if (period > st.mvp.tickIndex) {
      st.mvp.tickIndex = period;
      refreshMvpBadges(sim);
    }
  }
}
