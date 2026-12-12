// 从图鉴 dump 生成角色表 docs/HEROES.md
// 用法：
//   node tools/codexdump.mjs "http://127.0.0.1:8787/dist/index.html?skipmenu=1" .herocheck/codex.json
//   node tools/hero-table.mjs
// 说明：codex.json 与游戏内图鉴同源（window.__codexDump()），所以数值不会和游戏里对不上。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, '.herocheck/codex.json');
const out = path.join(root, 'docs/HEROES.md');

if (!fs.existsSync(src)) {
  console.error('找不到 .herocheck/codex.json，先用 tools/codexdump.mjs 从运行中的游戏导一份');
  process.exit(1);
}

const entries = JSON.parse(fs.readFileSync(src, 'utf8'));

const LANE = { top: '上路', mid: '中路', bot: '发育', jungle: '打野' };
// 主位 + 可选副位：引擎 lane 只有 4 个值，下路细分（发育 / 辅助）和副位由 laneText / laneSub 给
const laneText = (e) => e.laneText || LANE[e.lane] || '—';
const laneFull = (e) => (e.laneSub ? `${laneText(e)}（副：${e.laneSub}）` : laneText(e));
const laneMain = (e) => laneText(e).split('/')[0];
const DMG = { phys: '物理', mag: '法术', mix: '混合' };
const ATK = { melee: '近战', ranged: '远程' };
const ROLE_ORDER = ['坦克', '战士', '刺客', '法师', '射手', '辅助', '控制'];

const stars = (n) => '★'.repeat(Math.max(0, Math.min(3, n || 0))) + '☆'.repeat(Math.max(0, 3 - (n || 0)));
const num = (v) => (typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(+v.toFixed(2))) : '—');
const arr = (a) => (Array.isArray(a) ? a.map(num).join(' / ') : num(a));
// markdown 里只有 * 需要转义（\† 会原样显示反斜杠）
const esc = (m) => (m === '*' ? '\\*' : m);
const cell = (s) => String(s == null || s === '' ? '—' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');

// 分部位血量模型：这几个英雄的 base.hp 不是「一条单体血条」的意思，
// 直接和别的英雄横向比会得出「刺客比坦克还肉」的错误结论。
const HP_MODEL = {
  thunderdragon: {
    mark: '*',
    note:
      '生命值是**头 / 胸 / 腹 / 尾四条共享血条的总池**（约 270% 单体血量），不是一条单体血条 —— ' +
      '横向比较要按「总池 ÷ 2.7」折成等效单体看，否则会误判成比坦克还肉。' +
      '头部受击 +40%、尾部 −40%，胸腹尾免疫控制与减速；长身体露在草丛外还会暴露视野。',
  },
  skeleton: {
    mark: '†',
    note:
      '生命值是**头 / 胸腔 / 手臂 / 腿四段独立血条的总和**，只有头血条归零才算死：' +
      '挨打时手脚优先分摊 70% 伤害、胸腔 25%、头 5%，随等级获得的额外血量全加在头上。',
  },
};

const live = entries.filter((e) => e.live);
const planned = entries.filter((e) => !e.live);

// 顺序跟游戏内图鉴一致（引擎 kr 名单顺序），不做二次排序

const L = [];
const w = (s = '') => L.push(s);

w('# 角色表');
w();
w(`共 **${entries.length}** 名：已实装 **${live.length}**、规划中 **${planned.length}**。`);
w();
w('数值取自游戏内图鉴（`window.__codexDump()`），与实机同源，不是另一套表。');
w('属性列写「基础 + 每级成长」，详情页给 Lv1 / 每级 / Lv15 三档。');
w();
w('> 重新生成：`node tools/codexdump.mjs <url> .herocheck/codex.json` 再 `node tools/hero-table.mjs`');
w('> 相关：[装备系统与定价模型](ITEMS.md) · [英雄设计表](hero-design.html) · [新增英雄手册](ADD-HERO.md)');
w('> 单页纯文本导出见 [hero-codex-text.html](hero-codex-text.html)（供外部评审，含全部数值表）。');
w();

/* ── 总览 ── */
w('## 一、总览');
w();
w('| # | 英雄 | 称号 | 定位 | 主位 | 副位 | 伤害 | 难度 | 生命 | 物攻 | 护甲 | 魔抗 | 移速 | 射程 |');
w('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
live.forEach((e, i) => {
  const b = e.base || {};
  const g = e.growth || {};
  w(
    `| ${i + 1} | [${cell(e.name)}](#${i + 1}-${String(e.name).replace(/\s+/g, '')}) | ${cell(e.title)} | ${cell(
      e.role,
    )} | ${laneText(e)} | ${e.laneSub || '—'} | ${DMG[e.dmgType] || '—'} | ${stars(e.difficulty)} | ${num(b.hp)} +${num(
      g.hp,
    )} | ${num(b.ad)} +${num(g.ad)} | ${num(b.armor)} +${num(g.armor)} | ${num(b.mr)} +${num(
      g.mr,
    )} | ${num(b.moveSpeed)} | ${num(b.attackRange)} |`.replace(
      `${num(b.hp)} +${num(g.hp)} |`,
      `${num(b.hp)} +${num(g.hp)}${HP_MODEL[e.id]?.mark || ''} |`,
    ),
  );
});
w();
// 生命列的脚注：分部位血量模型
const hpNotes = live.filter((e) => HP_MODEL[e.id]);
if (hpNotes.length) {
  for (const e of hpNotes) {
    const m = HP_MODEL[e.id];
    w(`${esc(m.mark)} **${e.name}**：${m.note}`);
    w();
  }
}

// 分布小结
const byRole = ROLE_ORDER.map((r) => [r, live.filter((e) => e.role === r).length]).filter((x) => x[1]);
const LANE_ORDER = ['上路', '打野', '中路', '发育', '辅助'];
const byLane = LANE_ORDER.map((l) => [l, live.filter((e) => laneMain(e) === l).length]).filter((x) => x[1]);
w(`**定位分布**：${byRole.map(([r, n]) => `${r} ${n}`).join(' · ')}`);
w();
w(`**分路分布**：${byLane.map(([r, n]) => `${r} ${n}`).join(' · ')}`);
w();

/* ── 详情 ── */
w('## 二、英雄详情');
w();
live.forEach((e, i) => {
  const b = e.base || {};
  const g = e.growth || {};
  const lv = Array.isArray(e.levels) && e.levels.length ? e.levels[e.levels.length - 1] : null;

  w(`### ${i + 1} ${e.name}`);
  w();
  w(
    `**${e.role}** · ${laneFull(e)} · ${DMG[e.dmgType] || '—'} · ${
      ATK[e.attackType] || '—'
    } · 难度 ${stars(e.difficulty)}${e.origin ? ` · ${e.origin}` : ''}`,
  );
  w();
  if (e.title) {
    w(`> ${e.title}`);
    w();
  }
  if (e.one) {
    w(e.one);
    w();
  }

  // 属性
  w('| 属性 | Lv1 | 每级 | Lv15 |');
  w('| --- | --- | --- | --- |');
  const rows = [
    ['生命', b.hp, g.hp, lv && lv.maxHp],
    ['法力', b.mana, g.mana, lv && lv.maxMana],
    ['物攻', b.ad, g.ad, lv && lv.ad],
    ['护甲', b.armor, g.armor, lv && lv.armor],
    ['魔抗', b.mr, g.mr, lv && lv.mr],
    ['攻速', b.attackSpeed, g.attackSpeedPct, lv && lv.attackSpeed],
    ['移速', b.moveSpeed, null, lv && lv.moveSpeed],
    ['射程', b.attackRange, null, lv && lv.attackRange],
    ['生命回复', b.hpRegen, null, lv && lv.hpRegen],
    ['法力回复', b.manaRegen, null, lv && lv.manaRegen],
  ];
  for (const [label, base, grow, top] of rows) {
    let gs = '—';
    if (typeof grow === 'number') gs = grow > 0 && grow < 1 ? `+${(grow * 100).toFixed(1)}%` : `+${num(grow)}`;
    w(`| ${label} | ${num(base)} | ${gs} | ${num(top)} |`);
  }
  w();
  if (HP_MODEL[e.id]) {
    w(`> ${esc(HP_MODEL[e.id].mark)} ${HP_MODEL[e.id].note}`);
    w();
  }

  // 被动
  if (e.passive && (e.passive.name || e.passive.text)) {
    w(`**被动 · ${e.passive.name || ''}**`);
    w();
    if (e.passive.text) {
      w(e.passive.text);
      w();
    }
  }

  // 技能
  if (Array.isArray(e.skills) && e.skills.length) {
    w('| 技能 | 冷却 | 耗蓝 |');
    w('| --- | --- | --- |');
    const label = { s1: '1 技能', s2: '2 技能', ult: '大招' };
    for (const s of e.skills) {
      w(`| **${label[s.slot] || s.slot}** ${cell(s.name)} | ${arr(s.cooldown)} | ${arr(s.manaCost)} |`);
    }
    w();
    for (const s of e.skills) {
      w(`**${label[s.slot] || s.slot} · ${s.name}**`);
      w();
      if (s.brief) {
        w(`*${s.brief}*`);
        w();
      }
      if (s.text) {
        w(s.text);
        w();
      }
    }
  }

  // 出装
  if (Array.isArray(e.build) && e.build.length) {
    w(`**推荐出装**：${e.build.map((it) => `${it.name}（${it.cost}）`).join(' · ')}`);
    w();
  }

  // 上手
  if (e.tips) {
    w(`**上手**：${e.tips}`);
    w();
  }
  if (e.why) {
    w(`**设计意图**：${e.why}`);
    w();
  }
  if (e.play && e.play.strength) {
    w(`**强项**：${e.play.strength}`);
    w();
  }
  if (Array.isArray(e.play?.tips) && e.play.tips.length) {
    w(`**细节**：${e.play.tips.join('；')}`);
    w();
  }
  if (Array.isArray(e.counter) && e.counter.length) {
    w(`**克制**：${e.counter.join('；')}`);
    w();
  }
  w('---');
  w();
});

/* ── 规划中 ── */
if (planned.length) {
  w('## 三、规划中');
  w();
  w('只有设计稿，还没有实装；数值与技能以设计表为准。');
  w();
  w('| 英雄 | 称号 | 定位 | 伤害 | 一句话 |');
  w('| --- | --- | --- | --- | --- |');
  for (const e of planned) {
    w(
      `| ${cell(e.name)} | ${cell(e.title)} | ${cell(e.role)} | ${DMG[e.dmgType] || '—'} | ${cell(e.one)} |`,
    );
  }
  w();
  for (const e of planned) {
    w(`### ${e.name}${e.title ? ` —— ${e.title}` : ''}`);
    w();
    const sk = e.planned?.skills || [];
    if (sk.length) {
      for (const s of sk) {
        const label = { passive: '被动', s1: '1 技能', s2: '2 技能', ult: '大招' }[s.slot] || s.slot;
        w(`- **${label} · ${s.name}**：${s.desc || ''}`);
      }
      w();
    }
    if (e.why) {
      w(`设计意图：${e.why}`);
      w();
    }
  }
}

fs.writeFileSync(out, L.join('\n').replace(/\n/g, '\r\n'), 'utf8');
console.log(
  `SAVED ${path.relative(root, out)}  ${(fs.statSync(out).size / 1024).toFixed(1)}KB  ` +
    `${live.length} 实装 + ${planned.length} 规划 · ${L.length} 行`,
);
