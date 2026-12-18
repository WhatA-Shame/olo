// panda-rules.js — 熊猫警官「严查名单」与通缉规则（无外部依赖，避免循环引用）

export const PANDA_ATTACK_OPTIONS = [
  {
    id: 'fungus_fly',
    label: '红豆小蘑菇和苍蝇队长',
    types: ['red_mushroom', 'glimwing', 'fly_egg'],
  },
  {
    id: 'gold_clam',
    label: '金钱贝贝',
    types: ['gold_clam'],
  },
  {
    id: 'bull_pangolin',
    label: '骷髅牛和穿山甲',
    types: ['skull_buffalo', 'mossback'],
  },
];

export const PANDA_BUY_OPTIONS = [
  {
    id: 'potion',
    label: '药剂类',
    items: ['stanozolol', 'trenbolone', 'floral_water'],
  },
  {
    id: 'smoke_alcohol',
    label: '烟酒类',
    items: ['betel_nut', 'cigarette', 'big_cigar', 'fermented_juice', 'vodka', 'white_liquor_jar'],
  },
];

export function getAttackOption(id) {
  return PANDA_ATTACK_OPTIONS.find((o) => o.id === id) || null;
}

export function getBuyOption(id) {
  return PANDA_BUY_OPTIONS.find((o) => o.id === id) || null;
}

export function doesMonsterMatchPandaRule(monsterType, attackRuleId) {
  if (!monsterType || !attackRuleId) return !1;
  const opt = getAttackOption(attackRuleId);
  return !!(opt && opt.types.includes(monsterType));
}

export function doesItemMatchPandaRule(itemId, buyRuleId) {
  if (!itemId || !buyRuleId) return !1;
  const opt = getBuyOption(buyRuleId);
  return !!(opt && opt.items.includes(itemId));
}

export function getBushCentroid(poly) {
  if (!poly || !poly.length) return { x: 0, y: 0 };
  let x = 0,
    y = 0;
  for (let i = 0; i < poly.length; i++) {
    x += poly[i].x;
    y += poly[i].y;
  }
  return { x: x / poly.length, y: y / poly.length };
}

function describeBushArea(cx, cy, team) {
  const s = team === 0 ? -cx + cy : cx - cy;
  const sum = cx + cy;
  if (s > 36) return '野区边草';
  if (Math.abs(sum) <= 18) return '河道草丛';
  return (team === 0 ? sum < 0 : sum > 0) ? '上路草丛' : '下路草丛';
}

export function getPandaBushOptions(map) {
  const bushes = map?.bushes || [];
  const blue = [];
  const red = [];
  for (let i = 0; i < bushes.length; i++) {
    const c = getBushCentroid(bushes[i]);
    const diff = c.x - c.y;
    if (diff < -1) {
      blue.push({ id: i, team: 0, cx: c.x, cy: c.y, area: describeBushArea(c.x, c.y, 0) });
    } else if (diff > 1) {
      red.push({ id: i, team: 1, cx: c.x, cy: c.y, area: describeBushArea(c.x, c.y, 1) });
    }
  }
  const sortFn = (a, b) => a.cx + a.cy - (b.cx + b.cy);
  blue.sort(sortFn);
  red.sort(sortFn);
  for (let i = 0; i < blue.length; i++) {
    blue[i].label = `蓝方${blue[i].area}${i + 1}`;
  }
  for (let i = 0; i < red.length; i++) {
    red[i].label = `红方${red[i].area}${i + 1}`;
  }
  return [...blue, ...red];
}

export function getPandaBushOption(map, bushId) {
  if (bushId === null || bushId === void 0 || bushId < 0) return null;
  const all = getPandaBushOptions(map);
  return all.find((b) => b.id === bushId) || null;
}

export function ensurePandaRules(state) {
  if (!state) return [];
  if (!Array.isArray(state.pandaRules)) state.pandaRules = [];
  return state.pandaRules;
}

export function getPandaRuleFor(state, pandaId) {
  const list = state?.pandaRules;
  if (!Array.isArray(list)) return null;
  for (let i = 0; i < list.length; i++) {
    if (list[i].pandaId === pandaId) return list[i];
  }
  return null;
}

export function upsertPandaRule(state, pandaId, team) {
  const list = ensurePandaRules(state);
  let rule = getPandaRuleFor(state, pandaId);
  if (!rule) {
    rule = {
      pandaId,
      team,
      locked: !1,
      attackRule: null,
      bushRule: null,
      buyRule: null,
      lockedAt: -1,
    };
    list.push(rule);
  }
  return rule;
}

export function getEnemyLockedPandaRules(state, myTeam) {
  const list = state?.pandaRules;
  if (!Array.isArray(list) || !list.length) return [];
  const out = [];
  for (let i = 0; i < list.length; i++) {
    const r = list[i];
    if (r && r.locked && r.team !== myTeam) out.push(r);
  }
  return out;
}

export function getAllLockedPandaRules(state) {
  const list = state?.pandaRules;
  if (!Array.isArray(list) || !list.length) return [];
  const out = [];
  for (let i = 0; i < list.length; i++) {
    if (list[i]?.locked) out.push(list[i]);
  }
  return out;
}

export function countSelectedPandaRules(rule) {
  if (!rule) return 0;
  let n = 0;
  if (rule.attackRule) n++;
  if (rule.bushRule !== null && rule.bushRule !== void 0 && rule.bushRule >= 0) n++;
  if (rule.buyRule) n++;
  return n;
}

export function describePandaRuleSummary(rule, map) {
  if (!rule) return '';
  const parts = [];
  if (rule.attackRule) {
    const o = getAttackOption(rule.attackRule);
    if (o) parts.push(`不许打${o.label}`);
  }
  if (rule.bushRule !== null && rule.bushRule !== void 0 && rule.bushRule >= 0) {
    const b = getPandaBushOption(map, rule.bushRule);
    parts.push(b ? `不许进${b.label}` : '不许进标记草丛');
  }
  if (rule.buyRule) {
    const o = getBuyOption(rule.buyRule);
    if (o) parts.push(`不许买${o.label}`);
  }
  return parts.join('，');
}
