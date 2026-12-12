// 把 .herocheck/codex.json（游戏内图鉴 dump）生成一份纯文本 HTML，方便复制给别的 AI 做平衡评审
// 用法: node tools/codex-text.mjs [输入json] [输出html]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IN = process.argv[2] || path.join(root, '.herocheck', 'codex.json');
const OUT = process.argv[3] || path.join(root, 'docs', 'hero-codex-text.html');

const data = JSON.parse(fs.readFileSync(IN, 'utf8'));

const ROLE_ORDER = ['坦克', '战士', '刺客', '法师', '射手', '辅助'];
const LANE = { top: '上路', mid: '中路', bot: '发育', jungle: '打野', none: '无' };
const DMG = { phys: '物理', mag: '魔法', mix: '混合/真伤', x: '混合/真伤' };
const DIFF = (n) => (n ? '★'.repeat(n) + '☆'.repeat(Math.max(0, 3 - n)) : '—');
const CAST = {
  direction: '指向方向', target: '指定单位', self: '自身', position: '指定地面',
  cone: '前方锥形', area: '指定区域', line: '直线', global: '全图',
};

const n1 = (v) => (Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100));
const pad = (s, n) => {
  const w = [...String(s)].reduce((a, c) => a + (/[\u4e00-\u9fa5]/.test(c) ? 2 : 1), 0);
  return String(s) + ' '.repeat(Math.max(0, n - w));
};

const out = [];
const w = (s = '') => out.push(s);

w('神人联盟 OLO — 英雄图鉴（纯文本导出）');
w('='.repeat(76));
w('');
w('来源：游戏运行时图鉴数据（src/48-codex.js buildCodexEntries → Se / US / f5），');
w('所有数值为引擎真实值，未做任何手工修改。');
w('');
w(`英雄总数 ${data.length}：已实装 ${data.filter((h) => h.live).length} 名，规划中 ${data.filter((h) => !h.live).length} 名。`);
w('');
w('读法说明');
w('  · 技能数值写作 a/b/c/d/e/f，对应技能等级 1→6（大招 1→3）。');
w('  · 冷却、耗蓝同理按等级排列；只有一个值时表示各等级相同。');
w('  · 生命/法力/物攻/护甲/魔抗/攻速/移速/射程 均为「裸装」数值，不含任何装备加成。');
w('  · 成长栏是每升 1 级的增量；攻速成长是百分比，按基础攻速乘算。');
w('  · 难度 ★ 为 1~3 星（3 星最难）；「—」表示规划中未评级。');
w('  · 伤害类型：物理 / 魔法 / 混合·真伤。');
w('  · 模拟频率 30Hz，等级上限 15。');
w('');

const blocks = [];

function skillLine(tag, sk, isPassive) {
  const lines = [];
  const head = `  [${tag}] ${sk.name}`;
  lines.push(head);
  if (sk.brief) lines.push(`      简述：${sk.brief}`);
  if (!isPassive) {
    const cd = Array.isArray(sk.cooldown) ? sk.cooldown.join('/') : sk.cooldown;
    const mp = Array.isArray(sk.manaCost) ? sk.manaCost.join('/') : sk.manaCost;
    const bits = [`冷却 ${cd}s`, `耗蓝 ${mp}`];
    if (sk.castTime) bits.push(`施法前摇 ${n1(sk.castTime)}s`);
    if (sk.cast) {
      if (sk.cast.range) bits.push(`射程 ${n1(sk.cast.range)}`);
      if (sk.cast.radius) bits.push(`半径 ${n1(sk.cast.radius)}`);
      if (sk.cast.type) bits.push(`施放 ${CAST[sk.cast.type] || sk.cast.type}`);
    }
    lines.push(`      ${bits.join('  ·  ')}`);
  }
  lines.push(`      说明：${sk.text || sk.desc || ''}`);
  return lines.join('\n');
}

function liveBlock(h, idx) {
  const b = h.base || {};
  const g = h.growth || {};
  const L = h.levels || [];
  const lv1 = L[0] || b;
  const lv15 = L[L.length - 1] || {};
  const lines = [];
  lines.push('─'.repeat(76));
  lines.push(`【${String(idx).padStart(2, '0')}】${h.name} — ${h.title}`);
  lines.push('─'.repeat(76));
  lines.push(`  定位：${h.role} / ${h.laneText || LANE[h.lane] || h.lane || '—'}${h.laneSub ? `（副：${h.laneSub}）` : ''} / ${DMG[h.dmgType] || h.dmgType} / 难度 ${DIFF(h.difficulty)} / ${h.attackType === 'melee' ? '近战' : '远程'}（碰撞半径 ${n1(h.radius || 0)}）`);
  if (h.origin) lines.push(`  原型：${h.origin}`);
  if (h.one) lines.push(`  一句话：${h.one}`);
  if (h.why) lines.push(`  设计思路：${h.why}`);
  if (h.tips) lines.push(`  操作要点：${h.tips}`);
  if (h.play && (h.play.strength || (h.play.tips && h.play.tips.length))) {
    lines.push('  玩法推荐：');
    if (h.play.strength) lines.push(`    优势：${h.play.strength}`);
    (h.play.tips || []).forEach((tip, i) => lines.push(`    ${i + 1}. ${tip}`));
  }
  if (h.counter && h.counter.length) {
    lines.push('  对抗提示：');
    h.counter.forEach((tip, i) => lines.push(`    ${i + 1}. ${tip}`));
  }
  lines.push('');
  lines.push('  基础属性（1 级裸装）');
  lines.push(`    生命 ${n1(lv1.maxHp)}   法力 ${n1(lv1.maxMana)}   物攻 ${n1(lv1.ad)}   护甲 ${n1(lv1.armor)}   魔抗 ${n1(lv1.mr)}`);
  lines.push(`    攻速 ${n1(lv1.attackSpeed)}   移速 ${n1(lv1.moveSpeed)}   射程 ${n1(lv1.attackRange)}   生命回复 ${n1(lv1.hpRegen)}/s   法力回复 ${n1(lv1.manaRegen)}/s`);
  lines.push(`  每级成长`);
  lines.push(`    生命 +${n1(g.hp)}   法力 +${n1(g.mana)}   物攻 +${n1(g.ad)}   护甲 +${n1(g.armor)}   魔抗 +${n1(g.mr)}   攻速 +${n1((g.attackSpeedPct || 0) * 100)}%`);
  lines.push(`  15 级裸装`);
  lines.push(`    生命 ${n1(lv15.maxHp)}   法力 ${n1(lv15.maxMana)}   物攻 ${n1(lv15.ad)}   护甲 ${n1(lv15.armor)}   魔抗 ${n1(lv15.mr)}`);
  lines.push(`    攻速 ${n1(lv15.attackSpeed)}   移速 ${n1(lv15.moveSpeed)}   射程 ${n1(lv15.attackRange)}   生命回复 ${n1(lv15.hpRegen)}/s   法力回复 ${n1(lv15.manaRegen)}/s`);
  if (h.build && h.build.length) {
    lines.push(`  推荐出装：${h.build.map((x) => `${x.name}(${x.cost})`).join(' → ')}`);
  }
  lines.push('');
  lines.push('  技能');
  if (h.passive) lines.push(skillLine('P', h.passive, true));
  for (const sk of h.skills || []) {
    const tag = sk.slot === 's1' ? '1' : sk.slot === 's2' ? '2' : '3';
    lines.push(skillLine(tag, sk, false));
  }
  lines.push('');
  return lines.join('\n');
}

function plannedBlock(h, idx) {
  const p = h.planned || {};
  const lines = [];
  lines.push('─'.repeat(76));
  lines.push(`【${String(idx).padStart(2, '0')}】${h.name} — ${h.title}   （规划中，无数值）`);
  lines.push('─'.repeat(76));
  lines.push(`  定位：${h.role} / 伤害 ${DMG[h.dmgType] || h.dmgType}`);
  if (h.one) lines.push(`  一句话：${h.one}`);
  if (h.why) lines.push(`  设计思路：${h.why}`);
  if (h.play && (h.play.strength || (h.play.tips && h.play.tips.length))) {
    lines.push('  玩法推荐：');
    if (h.play.strength) lines.push(`    优势：${h.play.strength}`);
    (h.play.tips || []).forEach((tip, i) => lines.push(`    ${i + 1}. ${tip}`));
  }
  if (h.counter && h.counter.length) {
    lines.push('  对抗提示：');
    h.counter.forEach((tip, i) => lines.push(`    ${i + 1}. ${tip}`));
  }
  lines.push('');
  lines.push('  技能（概念方案）');
  for (const sk of p.skills || []) {
    const tag = sk.slot === 'passive' ? 'P' : sk.slot === 's1' ? '1' : sk.slot === 's2' ? '2' : '3';
    lines.push(`  [${tag}] ${sk.name}`);
    lines.push(`      说明：${sk.desc || ''}`);
  }
  lines.push('');
  return lines.join('\n');
}

// 已实装：按定位分组
w('■ 第一部分 · 已实装英雄');
w('');
const live = data.filter((h) => h.live);
const byRole = new Map();
for (const h of live) {
  const r = ROLE_ORDER.includes(h.role) ? h.role : '其他';
  if (!byRole.has(r)) byRole.set(r, []);
  byRole.get(r).push(h);
}
let idx = 0;
for (const role of [...ROLE_ORDER, '其他']) {
  const list = byRole.get(role);
  if (!list || !list.length) continue;
  w(`▍${role}（${list.length} 名）`);
  w('');
  for (const h of list) {
    idx += 1;
    w(liveBlock(h, idx));
  }
}

w('■ 第二部分 · 规划中英雄（只有概念，无数值）');
w('');
const planned = data.filter((h) => !h.live);
for (const h of planned) {
  idx += 1;
  w(plannedBlock(h, idx));
}

const d = new Date();
const pad2 = (x) => String(x).padStart(2, '0');
const stamp = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
w('='.repeat(76));
w(`导出时间 ${stamp}（本地时间）`);
w('生成脚本 tools/codex-text.mjs；数据源为游戏运行时，重跑即可刷新。');

const text = out.join('\n');

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>神人联盟 — 英雄图鉴（纯文本）</title>
<style>
  html,body{margin:0;background:#fff;color:#111}
  pre{
    margin:0;padding:24px;
    font:13px/1.65 "Cascadia Mono","Consolas","Sarasa Mono SC","Microsoft YaHei Mono",monospace;
    white-space:pre-wrap;word-break:break-word;
    tab-size:2;
  }
</style>
</head>
<body>
<pre>${text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
</body>
</html>
`;

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, html, 'utf8');
console.log(`完成: ${path.relative(root, OUT)}  ${(html.length / 1024).toFixed(0)}KB / ${text.length} 字符 / ${text.split('\n').length} 行`);
