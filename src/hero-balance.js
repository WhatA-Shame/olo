// hero-balance.js — 全英雄统一数值微调表（老英雄与单文件新英雄通用）
//
// 以后要调任何英雄的血量、攻击、移速、冷却、耗蓝、技能伤害或倍率，
// 直接在这里按英雄编号写覆盖项即可，不用翻动几千行的老数据文件。
// 采用“就地深合并”，会保留原对象引用，老代码里提前缓存的数值引用也会同步生效。
//
// 写法参考：
//   dungbeetle: {
//     base: { hp: 3500, moveSpeed: 5.25 },
//     growth: { hp: 300, ad: 12 },
//     basicAttack: { range: 2.35 },
//     passive: { values: { ballHpGrowth: 18 } },
//     skills: {
//       s1: { cooldown: [8, 7.5, 7, 6.5, 6, 5.5], manaCost: [35, 35, 35, 35, 35, 35], values: { damage: [110, 145, 180, 215, 250, 285] } },
//       s2: { cooldown: [10, 9.5, 9, 8.5, 8, 7.5] },
//       ult: { cooldown: [50, 44, 38], values: { damage: [120, 170, 220] } },
//     },
//   },
import { Se } from './02-data.js';

export const HERO_BALANCE = {
  // 按英雄编号填写需要覆盖的数值字段；留空表示沿用默认定义。
};

function mergeInPlace(target, patch) {
  if (!target || !patch || typeof patch !== 'object') return;
  for (const key of Object.keys(patch)) {
    const val = patch[key];
    if (val === undefined) continue;
    const cur = target[key];
    if (
      val &&
      typeof val === 'object' &&
      !Array.isArray(val) &&
      cur &&
      typeof cur === 'object' &&
      !Array.isArray(cur)
    ) {
      mergeInPlace(cur, val);
    } else {
      target[key] = Array.isArray(val) ? val.slice() : val;
    }
  }
}

export function applyHeroBalanceToHero(heroId, overrides = HERO_BALANCE) {
  const def = Se[heroId];
  const patch = overrides && overrides[heroId];
  if (!def || !patch) return false;
  mergeInPlace(def, patch);
  return true;
}

export function applyAllHeroBalance(overrides = HERO_BALANCE) {
  if (!overrides) return;
  for (const heroId of Object.keys(overrides)) {
    applyHeroBalanceToHero(heroId, overrides);
  }
}

// 启动时立刻给所有已加载的老英雄应用数值微调，确保后续技能规格表与电脑打法读到最新数值
applyAllHeroBalance(HERO_BALANCE);
