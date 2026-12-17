// 64-skill-quickbuy.js — 技能加点模式（手动 / 半自动优先序 / 自动）与王者荣耀风左侧快捷出装推荐引擎
import { Se, lm } from './02-data.js';
import { IB, ln } from './33-data-2.js';

const SKILL_SLOTS = ['s1', 's2', 'ult'];
const SKILL_SLOT_KEY = { s1: 'Q', s2: 'E', ult: 'R' };
const SKILL_MODE_LABEL = { manual: '手动', semi: '半自动', auto: '自动' };

const SKILL_PRIORITY_PRESETS = [
  { key: 'ult,s1,s2', order: ['ult', 's1', 's2'], label: 'R > Q > E', desc: '有大点大，主 Q 副 E' },
  { key: 'ult,s2,s1', order: ['ult', 's2', 's1'], label: 'R > E > Q', desc: '有大点大，主 E 副 Q' },
  { key: 's1,ult,s2', order: ['s1', 'ult', 's2'], label: 'Q > R > E', desc: '主 Q，有大点大，副 E' },
  { key: 's2,ult,s1', order: ['s2', 'ult', 's1'], label: 'E > R > Q', desc: '主 E，有大点大，副 Q' },
  { key: 's1,s2,ult', order: ['s1', 's2', 'ult'], label: 'Q > E > R', desc: '先满 Q 再满 E 最后 R' },
  { key: 's2,s1,ult', order: ['s2', 's1', 'ult'], label: 'E > Q > R', desc: '先满 E 再满 Q 最后 R' },
];

function normalizeSkillMode(mode) {
  return mode === 'manual' || mode === 'semi' || mode === 'auto' ? mode : 'auto';
}

function normalizeSkillPriority(prio) {
  let arr = Array.isArray(prio)
    ? prio
    : typeof prio === 'string'
      ? prio.split(',').map((s) => s.trim())
      : null;
  if (!arr || arr.length !== 3) return ['ult', 's1', 's2'];
  const seen = new Set();
  for (const s of arr) {
    if ((s !== 's1' && s !== 's2' && s !== 'ult') || seen.has(s)) return ['ult', 's1', 's2'];
    seen.add(s);
  }
  return [arr[0], arr[1], arr[2]];
}

function skillPriorityKey(prio) {
  return normalizeSkillPriority(prio).join(',');
}

function formatSkillPriority(prio) {
  return normalizeSkillPriority(prio)
    .map((s) => SKILL_SLOT_KEY[s])
    .join('>');
}

function setSkillPriorityRank(order, slot, rankIndex) {
  const next = normalizeSkillPriority(order);
  const curIdx = next.indexOf(slot);
  if (curIdx < 0 || rankIndex < 0 || rankIndex > 2 || curIdx === rankIndex) return next;
  const other = next[rankIndex];
  next[rankIndex] = slot;
  next[curIdx] = other;
  return next;
}

function getSkillCap(hero, slot) {
  if (!hero || (slot !== 's1' && slot !== 's2' && slot !== 'ult')) return 0;
  const def = Se[hero.heroId]?.skills?.[slot];
  if (!def) return 0;
  const L = Math.max(1, Math.floor(hero.level || 1));
  if (slot === 'ult') {
    const cap = L >= 12 ? 3 : L >= 8 ? 2 : L >= 4 ? 1 : 0;
    return Math.min(def.maxLevel || 3, cap);
  }
  return Math.min(def.maxLevel || 6, Math.ceil(L / 2));
}

function computeUnspentSkillPoints(hero) {
  if (!hero?.skills) return 0;
  const total = Math.max(1, Math.floor(hero.level || 1));
  const spent =
    (hero.skills.s1?.level || 0) +
    (hero.skills.s2?.level || 0) +
    (hero.skills.ult?.level || 0);
  return Math.max(0, total - spent);
}

function canUpgradeSkill(hero, slot) {
  if (!hero?.skills?.[slot]) return false;
  const pts = hero.skillPoints ?? 0;
  if (pts <= 0) return false;
  return (hero.skills[slot].level || 0) < getSkillCap(hero, slot);
}

function syncHeroSkillParams(hero) {
  if (!hero?.skills) return;
  const heroDef = Se[hero.heroId];
  if (!heroDef?.skills) return;
  for (const slot of SKILL_SLOTS) {
    const sk = hero.skills[slot];
    const def = heroDef.skills[slot];
    if (!sk || !def) continue;
    const lv = sk.level || 0;
    const idx = Math.max(0, Math.min(def.maxLevel || 1, lv || 1) - 1);
    sk.cost = def.manaCost[idx];
    if (sk.cd <= 0) sk.cdMax = def.cooldown[idx];
  }
}

function spendSkillPointsByPriority(hero) {
  const upgraded = [];
  if (!hero?.skills) return upgraded;
  const order = normalizeSkillPriority(hero.skillPriority);
  let guard = 24;
  while ((hero.skillPoints || 0) > 0 && guard-- > 0) {
    let picked = null;
    for (const slot of order) {
      if (canUpgradeSkill(hero, slot)) {
        picked = slot;
        break;
      }
    }
    if (!picked) break;
    hero.skills[picked].level += 1;
    hero.skillPoints -= 1;
    upgraded.push(picked);
  }
  syncHeroSkillParams(hero);
  return upgraded;
}

function getAutoSkillTargets(hero, lv) {
  const t = lm(lv);
  // 打野大脚牛 1 级点 2 技能飞踢并主 2 副 1；线上的大脚牛 1 级点 1 技能深蹲
  if (hero?.heroId === 'cow' && hero?.lane === 'jungle') {
    return { s1: t.s2 || 0, s2: t.s1 || 0, ult: t.ult || 0 };
  }
  return t;
}

function spendSkillPointsAuto(hero) {
  const upgraded = [];
  if (!hero?.skills) return upgraded;
  const target = getAutoSkillTargets(hero, Math.max(1, Math.floor(hero.level || 1)));
  const fallback = hero?.heroId === 'cow' && hero?.lane === 'jungle' ? ['ult', 's2', 's1'] : ['ult', 's1', 's2'];
  let guard = 24;
  while ((hero.skillPoints || 0) > 0 && guard-- > 0) {
    let best = null;
    let bestDeficit = -999;
    for (const slot of fallback) {
      if (!canUpgradeSkill(hero, slot)) continue;
      const deficit = (target[slot] || 0) - (hero.skills[slot].level || 0);
      if (deficit > bestDeficit) {
        bestDeficit = deficit;
        best = slot;
      }
    }
    if (!best) break;
    hero.skills[best].level += 1;
    hero.skillPoints -= 1;
    upgraded.push(best);
  }
  syncHeroSkillParams(hero);
  return upgraded;
}

function initHeroSkills(hero, mode, priority) {
  if (!hero?.skills) return;
  if (!hero.isPlayer) {
    const t = getAutoSkillTargets(hero, Math.max(1, Math.floor(hero.level || 1)));
    for (const slot of SKILL_SLOTS) hero.skills[slot].level = t[slot] || 0;
    hero.skillMode = 'auto';
    hero.skillPriority = hero?.heroId === 'cow' && hero?.lane === 'jungle' ? ['ult', 's2', 's1'] : ['ult', 's1', 's2'];
    hero.skillPoints = 0;
    syncHeroSkillParams(hero);
    return;
  }
  hero.skillMode = normalizeSkillMode(mode);
  hero.skillPriority = normalizeSkillPriority(priority);
  for (const slot of SKILL_SLOTS) hero.skills[slot].level = 0;
  hero.skillPoints = Math.max(1, Math.floor(hero.level || 1));
  if (hero.skillMode === 'auto') {
    spendSkillPointsAuto(hero);
  } else if (hero.skillMode === 'semi') {
    spendSkillPointsByPriority(hero);
  } else {
    syncHeroSkillParams(hero);
  }
}

function onHeroLevelUpSkill(hero) {
  if (!hero?.skills) return [];
  if (!hero.isPlayer) {
    const t = getAutoSkillTargets(hero, Math.max(1, Math.floor(hero.level || 1)));
    for (const slot of SKILL_SLOTS) hero.skills[slot].level = t[slot] || 0;
    hero.skillPoints = 0;
    syncHeroSkillParams(hero);
    return [];
  }
  hero.skillPoints = computeUnspentSkillPoints(hero);
  const mode = normalizeSkillMode(hero.skillMode);
  if (mode === 'auto') return spendSkillPointsAuto(hero);
  if (mode === 'semi') return spendSkillPointsByPriority(hero);
  syncHeroSkillParams(hero);
  return [];
}

function upgradeHeroSkill(hero, slot) {
  if (!canUpgradeSkill(hero, slot)) return false;
  hero.skills[slot].level += 1;
  hero.skillPoints = Math.max(0, (hero.skillPoints || 0) - 1);
  syncHeroSkillParams(hero);
  return true;
}

function setHeroSkillMode(hero, mode, priority) {
  if (!hero?.skills) return [];
  if (mode !== undefined) hero.skillMode = normalizeSkillMode(mode);
  if (priority !== undefined) hero.skillPriority = normalizeSkillPriority(priority);
  hero.skillPoints = computeUnspentSkillPoints(hero);
  if (!hero.isPlayer) return [];
  const m = normalizeSkillMode(hero.skillMode);
  if (hero.skillPoints > 0) {
    if (m === 'auto') return spendSkillPointsAuto(hero);
    if (m === 'semi') return spendSkillPointsByPriority(hero);
  }
  syncHeroSkillParams(hero);
  return [];
}

// ── 王者荣耀风左侧快捷出装推荐引擎（每次返回 1~3 件待选装备） ──
const ROLE_BOOTS_ORDER = {
  marksman: ['running_shoes', 'liberation_shoes', 'rain_boots', 'canvas_shoes', 'skate_shoes', 'spring_shoes'],
  mage: ['canvas_shoes', 'rain_boots', 'liberation_shoes', 'spring_shoes', 'skate_shoes', 'running_shoes'],
  tank: ['liberation_shoes', 'rain_boots', 'cleat_shoes', 'canvas_shoes', 'spring_shoes'],
  fighter: ['liberation_shoes', 'rain_boots', 'running_shoes', 'canvas_shoes', 'cleat_shoes', 'spring_shoes'],
  assassin: ['canvas_shoes', 'rain_boots', 'liberation_shoes', 'running_shoes', 'spring_shoes', 'skate_shoes'],
  support: ['canvas_shoes', 'rain_boots', 'liberation_shoes', 'skate_shoes', 'spring_shoes'],
};

function getBuyMode(cfg) {
  if (cfg?.autoBuy === true) return 'auto';
  if (cfg?.quickBuy === false) return 'manual';
  return 'quick';
}

function collectMissingComponents(hero, targetId, doneMask, helpers) {
  const { Dm, zm, Gf, Sk, isItemBanned } = helpers;
  const target = ln[targetId];
  if (!target?.from?.length) return [];
  const used = new Set();
  if (doneMask) {
    for (let i = 0; i < doneMask.length; i++) if (doneMask[i]) used.add(i);
  }
  const lim = Math.min(6, hero.items.length);
  const wornBoots = Dm ? Dm(hero.items) : null;
  const missing = [];

  function walk(parentId, depth) {
    const p = ln[parentId];
    if (!p?.from?.length) return;
    for (const cid of p.from) {
      const cItem = ln[cid];
      if (!cItem || (isItemBanned && isItemBanned(hero, cid))) continue;
      let ownedIdx = -1;
      for (let i = 0; i < lim; i++) {
        if (!used.has(i) && hero.items[i] === cid) {
          ownedIdx = i;
          break;
        }
      }
      if (ownedIdx >= 0) {
        used.add(ownedIdx);
        continue;
      }
      if (cItem.category === 'boots' && wornBoots && (cItem.tier || 1) === 1) continue;
      const fits = zm(hero, cid);
      const cost = Gf(hero, cid);
      const combines = Sk && Sk(hero, cid) ? 1 : 0;
      missing.push({
        id: cid,
        depth,
        tier: cItem.tier || 1,
        cost,
        fits,
        combines,
        canBuy: fits && hero.gold >= cost,
      });
      if (cItem.from?.length) walk(cid, depth + 1);
    }
  }

  walk(targetId, 1);
  return missing;
}

function itemHasApStats(it) {
  if (!it) return false;
  const st = it.stats || {};
  return (st.ap || 0) > 0 || (st.apPct || 0) > 0 || (st.magicPen || 0) > 0 || (st.spellVamp || 0) > 0;
}

function itemHasAdStats(it) {
  if (!it) return false;
  const st = it.stats || {};
  return (
    (st.ad || 0) > 0 ||
    (st.critChance || 0) > 0 ||
    (st.critDamage || 0) > 0 ||
    (st.armorPen || 0) > 0 ||
    (st.lifesteal || 0) > 0 ||
    (it.category !== 'boots' && (st.attackSpeedPct || 0) > 0)
  );
}

function analyzePlanArchetype(items) {
  let hasAD = false;
  let hasAP = false;
  for (const id of items || []) {
    const it = ln[id];
    if (!it || it.category === 'boots' || it.category === 'consumable') continue;
    if ((it.tier || 1) < 2) continue;
    if (it.category === 'attack' || itemHasAdStats(it)) hasAD = true;
    if (it.category === 'magic' && itemHasApStats(it)) hasAP = true;
  }
  return { hasAD, hasAP };
}

function collectPlanRecipeIds(plan) {
  const set = new Set();
  const visit = (id, depth) => {
    if (!id || depth > 5 || set.has(id)) return;
    const it = ln[id];
    if (!it) return;
    set.add(id);
    if (it.from?.length) {
      for (const c of it.from) visit(c, depth + 1);
    }
  };
  for (const id of plan || []) visit(id, 0);
  return set;
}

function getQuickBuyCandidates(hero, helpers) {
  if (!hero || !helpers) return { items: [], atBase: false };
  const { M1, Gf, zm, Ak, Dm, findNextBuildTarget, getHeroBuild, getHeroBuilds, isConsItem, isItemBanned } = helpers;
  const isRecalling = !!(hero.buffs && hero.buffs.some((b) => b.id === 'recall'));
  const atBase = hero.inFountain !== false || !hero.alive || isRecalling;
  const wornBootsId = Ak ? Ak(hero) : Dm ? Dm(hero.items) : null;
  const wornBoots = wornBootsId ? ln[wornBootsId] : null;
  const hasTier2Boots = !!(wornBoots && (wornBoots.tier || 1) >= 2);
  const heroRole = Se[hero.heroId]?.role || 'fighter';

  // 严格解析当前选定套装的伤害定位（AD / AP / 混伤 / 纯坦辅）
  const activePlan = getHeroBuild ? getHeroBuild(hero) : [];
  const allBuilds = getHeroBuilds ? getHeroBuilds(hero.heroId) : [];
  const activeArch = analyzePlanArchetype(activePlan);
  const planRecipeSet = collectPlanRecipeIds(activePlan);

  // 判断某件装备是否符合当前选定套装的路线（方案本身及其合成树内的组件永远放行；方案外绝不混推跨系装备）
  function isCompatibleWithPlan(id) {
    if (planRecipeSet.has(id)) return true;
    const it = ln[id];
    if (!it) return false;
    if (it.category === 'boots') {
      if (activeArch.hasAP && !activeArch.hasAD && id === 'running_shoes') return false;
      return true;
    }
    if (activeArch.hasAD && !activeArch.hasAP) {
      if (it.category === 'magic' || itemHasApStats(it)) return false;
    } else if (activeArch.hasAP && !activeArch.hasAD) {
      if (it.category === 'attack' || itemHasAdStats(it)) return false;
    } else if (!activeArch.hasAD && !activeArch.hasAP) {
      if (it.category === 'attack' || (it.category === 'magic' && itemHasApStats(it))) return false;
    }
    return true;
  }

  function isPresetCompatible(bItems) {
    const arch = analyzePlanArchetype(bItems);
    if (activeArch.hasAD && !activeArch.hasAP && arch.hasAP) return false;
    if (activeArch.hasAP && !activeArch.hasAD && arch.hasAD) return false;
    if (!activeArch.hasAD && !activeArch.hasAP && (arch.hasAD || arch.hasAP)) return false;
    return true;
  }

  const pool = new Map();
  function addCandidate(id, tag, score) {
    if (!id) return;
    const it = ln[id];
    if (!it) return;
    if (!isCompatibleWithPlan(id)) return;
    if (isItemBanned && isItemBanned(hero, id)) return;
    if (isConsItem && isConsItem(it) && !atBase) return;
    const chk = M1(hero, id);
    if (!chk) return;
    if (!chk.ok && chk.block !== 'gold') return;
    const prev = pool.get(id);
    if (prev && prev.score >= score) return;
    pool.set(id, {
      id,
      name: it.name,
      cost: chk.cost,
      ok: !!chk.ok,
      missingGold: chk.ok ? 0 : Math.max(0, Math.ceil(chk.cost - hero.gold)),
      tag,
      score,
      isBoots: it.category === 'boots',
      tier: it.tier || 1,
    });
  }

  // 1. 收集鞋子推荐：优先当前选定方案的鞋，其次同流派兼容方案的鞋，再按角色定位补足防鞋
  const planTier2Boots = [];
  const pushBoots = (id) => {
    const it = ln[id];
    if (it && it.category === 'boots' && (it.tier || 1) >= 2 && isCompatibleWithPlan(id) && !planTier2Boots.includes(id)) {
      planTier2Boots.push(id);
    }
  };
  for (const id of activePlan) pushBoots(id);
  for (const b of allBuilds) {
    if (!isPresetCompatible(b.items)) continue;
    for (const id of b.items || []) pushBoots(id);
  }
  for (const id of ROLE_BOOTS_ORDER[heroRole] || ROLE_BOOTS_ORDER.fighter) pushBoots(id);

  // 2. 鞋子优先推荐（回城或攒够钱时，没买鞋推基础鞋/进阶鞋，买了草鞋推多款兼容进阶鞋供自由挑选）
  if (!hasTier2Boots) {
    const primaryT2 = planTier2Boots[0] || 'liberation_shoes';
    const primaryT1 = ln[primaryT2]?.from?.find((cid) => ln[cid]?.category === 'boots') || 'slippers';
    if (!wornBoots) {
      const t1Ok = M1(hero, primaryT1)?.ok;
      addCandidate(primaryT1, '鞋子', t1Ok ? (atBase ? 118 : 106) : atBase ? 76 : 40);
      const t2Ok = M1(hero, primaryT2)?.ok;
      if (t2Ok || atBase) {
        addCandidate(primaryT2, '进阶鞋', t2Ok ? 124 : 68);
      }
      if (planTier2Boots[1]) {
        const altOk = M1(hero, planTier2Boots[1])?.ok;
        if (altOk) addCandidate(planTier2Boots[1], '备选鞋', 102);
      }
    } else {
      const matched = [];
      const others = [];
      for (const bid of planTier2Boots) {
        const bIt = ln[bid];
        if (!bIt) continue;
        if (bIt.from?.includes(wornBootsId)) matched.push(bid);
        else others.push(bid);
      }
      const orderedT2 = [...matched, ...others];
      if (orderedT2[0]) {
        const ok0 = M1(hero, orderedT2[0])?.ok;
        addCandidate(orderedT2[0], '进阶鞋', ok0 ? 126 : atBase ? 82 : 50);
      }
      if (orderedT2[1]) {
        const ok1 = M1(hero, orderedT2[1])?.ok;
        addCandidate(orderedT2[1], '备选鞋', ok1 ? 105 : atBase ? 64 : 38);
      }
      if (orderedT2[2]) {
        const ok2 = M1(hero, orderedT2[2])?.ok;
        if (ok2) addCandidate(orderedT2[2], '备选鞋', 94);
      }
    }
  }

  // 3. 当前选定出装方案的下一件核心目标及其合成散件（优先升级已有散件为中件/成品）
  const { targetId, doneMask } = findNextBuildTarget(hero);
  if (targetId && ln[targetId]) {
    const tItem = ln[targetId];
    const tChk = M1(hero, targetId);
    const tTag =
      tItem.category === 'boots'
        ? tItem.tier >= 2
          ? '进阶鞋'
          : '鞋子'
        : tItem.from?.length
          ? '合成'
          : '推荐';
    if (tChk?.ok) {
      addCandidate(targetId, tTag, tItem.tier >= 3 ? 132 : tItem.tier >= 2 ? 120 : 108);
    } else if (atBase) {
      addCandidate(targetId, '目标', 66);
    }

    const missing = collectMissingComponents(hero, targetId, doneMask, helpers);
    const affComp = missing
      .filter((m) => m.canBuy)
      .sort((a, b) => b.combines - a.combines || b.tier - a.tier || b.cost - a.cost || a.depth - b.depth);
    for (let i = 0; i < Math.min(2, affComp.length); i++) {
      const c = affComp[i];
      const ci = ln[c.id];
      const cTag = ci.category === 'boots' ? '鞋子' : ci.tier >= 2 ? '中件' : '小件';
      addCandidate(c.id, cTag, i === 0 ? 112 : 96);
    }
    if (!affComp.length && atBase) {
      const cheapest = missing
        .filter((m) => m.fits)
        .sort((a, b) => b.combines - a.combines || a.cost - b.cost || b.depth - a.depth);
      if (cheapest[0]) {
        const ci = ln[cheapest[0].id];
        addCandidate(cheapest[0].id, ci.category === 'boots' ? '鞋子' : '小件', 74);
      }
    }
  }

  // 4. 同选定方案里的后续未拥有成品（允许在当前套装内自由调整先后顺序，绝不串出跨系装备）
  const activeIdx = hero.buildIdx ?? 0;
  const ownedSet = new Set(hero.items.filter(Boolean));
  let planExtra = 0;
  for (const id of activePlan) {
    if (planExtra >= 2) break;
    if (id === targetId || ownedSet.has(id)) continue;
    const it = ln[id];
    if (!it || it.category === 'boots' || (it.tier || 1) < 2 || (isConsItem && isConsItem(it) && !atBase)) continue;
    if (M1(hero, id)?.ok) {
      addCandidate(id, it.from?.length ? '合成' : '推荐', 100 - planExtra * 4);
      planExtra++;
      continue;
    }
    const sub = collectMissingComponents(hero, id, null, helpers)
      .filter((m) => m.canBuy)
      .sort((a, b) => b.combines - a.combines || b.tier - a.tier || b.cost - a.cost);
    if (sub[0]) {
      addCandidate(sub[0].id, sub[0].tier >= 2 ? '中件' : '小件', 86 - planExtra * 4);
      planExtra++;
    }
  }

  // 仅当当前方案内候选不足 3 件时，才从“同伤害体系兼容”的其他预设里补位（AD 绝不拉法强，AP 绝不拉物攻）
  if (pool.size < 3) {
    for (let bIdx = 0; bIdx < allBuilds.length; bIdx++) {
      if (bIdx === activeIdx) continue;
      const bItems = allBuilds[bIdx]?.items || [];
      if (!isPresetCompatible(bItems)) continue;
      for (const id of bItems) {
        if (ownedSet.has(id) || pool.has(id)) continue;
        const it = ln[id];
        if (!it || !isCompatibleWithPlan(id) || (it.tier || 1) < 2 || (isConsItem && isConsItem(it) && !atBase)) continue;
        if (it.category === 'boots' && hasTier2Boots) continue;
        if (M1(hero, id)?.ok) {
          addCandidate(id, it.category === 'boots' ? '备选鞋' : '备选', 88);
          break;
        }
        const sub = collectMissingComponents(hero, id, null, helpers)
          .filter((m) => m.canBuy && isCompatibleWithPlan(m.id))
          .sort((a, b) => b.combines - a.combines || b.tier - a.tier || b.cost - a.cost);
        if (sub[0] && !pool.has(sub[0].id)) {
          addCandidate(sub[0].id, '备选', 78);
          break;
        }
      }
    }
  }

  // 5. 若仍在泉水且候选为空，按当前出装体系严格筛选同定位成品兜底
  if (atBase && pool.size === 0) {
    const catOrder =
      activeArch.hasAD && !activeArch.hasAP
        ? ['attack', 'defense']
        : activeArch.hasAP && !activeArch.hasAD
          ? ['magic', 'defense']
          : heroRole === 'mage'
            ? ['magic', 'defense']
            : heroRole === 'support'
              ? ['support', 'defense']
              : heroRole === 'tank'
                ? ['defense', 'support']
                : ['attack', 'defense'];
    for (const cat of catOrder) {
      const cands = IB.filter(
        (it) =>
          it.category === cat &&
          (it.tier || 1) >= 3 &&
          !ownedSet.has(it.id) &&
          isCompatibleWithPlan(it.id),
      ).sort((a, b) => b.cost - a.cost);
      for (const it of cands) {
        const chk = M1(hero, it.id);
        if (chk && (chk.ok || chk.block === 'gold')) {
          addCandidate(it.id, '推荐', chk.ok ? 84 : 42);
          if (pool.size >= 3) break;
        }
      }
      if (pool.size >= 3) break;
    }
  }

  const all = Array.from(pool.values());
  const sortFn = (a, b) =>
    Number(b.ok) - Number(a.ok) ||
    b.score - a.score ||
    b.tier - a.tier ||
    b.cost - a.cost;

  const affordable = all.filter((c) => c.ok).sort(sortFn);
  const upcoming = all.filter((c) => !c.ok).sort(sortFn);

  // 挑选 1~3 件：避免 3 格全被鞋子占满（若有非鞋装可选，鞋子最多占 2 格）
  const pickCapped = (list, maxCount, existing) => {
    const res = [...existing];
    let bootsCount = res.filter((x) => x.isBoots).length;
    const hasNonBootsInList = list.some((x) => !x.isBoots);
    for (const item of list) {
      if (res.length >= maxCount) break;
      if (res.some((x) => x.id === item.id)) continue;
      if (item.isBoots && bootsCount >= 2 && hasNonBootsInList) continue;
      res.push(item);
      if (item.isBoots) bootsCount++;
    }
    if (res.length < maxCount) {
      for (const item of list) {
        if (res.length >= maxCount) break;
        if (res.some((x) => x.id === item.id)) continue;
        res.push(item);
      }
    }
    return res;
  };

  let picked = pickCapped(affordable, 3, []);
  if (atBase && picked.length < 3) {
    picked = pickCapped(upcoming, 3, picked);
  }

  return {
    items: picked.slice(0, 3),
    atBase,
    isRecalling,
  };
}

export {
  SKILL_SLOTS,
  SKILL_SLOT_KEY,
  SKILL_MODE_LABEL,
  SKILL_PRIORITY_PRESETS,
  normalizeSkillMode,
  normalizeSkillPriority,
  skillPriorityKey,
  formatSkillPriority,
  setSkillPriorityRank,
  getSkillCap,
  computeUnspentSkillPoints,
  canUpgradeSkill,
  syncHeroSkillParams,
  initHeroSkills,
  onHeroLevelUpSkill,
  upgradeHeroSkill,
  setHeroSkillMode,
  getBuyMode,
  getQuickBuyCandidates,
};
