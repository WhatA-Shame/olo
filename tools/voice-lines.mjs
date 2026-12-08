// tools/voice-lines.mjs — 生成 voice/lines.json 的**骨架**（20 个英雄 × 6 条）
//
// 用法：node tools/voice-lines.mjs --force
// 现在仓库里的 voice/lines.json 是扩充过的正式台词表（21 个角色 / 189 条），
// 这个脚本只用来在数据丢了之后重建骨架，默认**不覆盖**已有文件。
// 台词本身在配音台里改（docs/voice-console.html → 保存写回 voice/lines.json）。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'voice', 'lines.json');
const FORCE = process.argv.includes('--force');
if (fs.existsSync(OUT) && !FORCE) {
  console.log('voice/lines.json 已存在，跳过。要重建骨架请加 --force（会覆盖现有台词）。');
  process.exit(0);
}

// 20 个英雄的配音种子：bank 按音色分，preset 走动物森系性格
const R = [
  ['panyue',   '巨锹神',     'zh-onyx', 'jock',     170, ['选好了？铲子在这儿', '开工', '埋了', '挖地三尺', '哎哟', '收工']],
  ['chijin',   '牛伟',       'zh-onyx', 'normal',   150, ['牛伟来了', '走吧', '一个', '顶你', '疼', '牛']],
  ['xingli',   '天冬宝',     'zh-onyx', 'smug',     200, ['认识我吗', '看着办', '太弱了', '试试这个', '不可能', '意料之中']],
  ['fengling', '李广',       'zh-onyx', 'cranky',   140, ['老将出马', '都让开', '射中了', '别跑', '老了', '还早十年']],
  ['yeque',    '心狠手辣喵', 'zh-nova', 'snooty',   360, ['喵', '手很痒', '下一个', '接招', '你完了', '早说过了']],
  ['mushroom', '杯杯菇',     'zh-nova', 'lazy',     330, ['好困', '慢慢来', '嗯', '尝尝', '别吵', '睡吧']],
  ['niumo',    '牛魔',       'zh-onyx', 'cranky',   120, ['牛魔在此', '上', '碾碎', '看招', '没感觉', '不值一提']],
  ['xuesong',  '雪松老师',   'zh-onyx', 'snooty',   180, ['同学们好', '上课', '记过', '一把沙', '咳咳', '下课']],
  ['stone',    '小肥石',     'zh-onyx', 'lazy',     160, ['石头', '滚', '压扁', '砸', '硬', '不动']],
  ['scallion', '葱仔仔',     'zh-nova', 'peppy',    400, ['葱仔仔', '冲呀', '耶', '辣眼睛', '好疼', '赢啦']],
  ['paperboy', '纸札人',     'zh-onyx', 'smug',     220, ['纸做的', '轻一点', '撕了', '别碰我', '皱了', '完好无损']],
  ['maggot',   '活蛆',       'zh-onyx', 'lazy',     260, ['蛆来了', '蠕动', '吃干净', '粘住你', '恶心', '慢慢吃']],
  ['horseman', '半马人',     'zh-onyx', 'jock',     190, ['半马人', '跑起来', '追上了', '踢', '腿麻', '快']],
  ['cow',      '大脚牛',     'zh-onyx', 'jock',     110, ['大脚牛', '踩过去', '踩扁', '一脚', '不痛', '让路']],
  ['monkey',   '轮椅大圣',   'zh-onyx', 'smug',     240, ['大圣到', '推我', '挡路', '加速', '轮子', '齐天']],
  ['slime',    '黄色史莱姆', 'zh-nova', 'peppy',    380, ['咕噜', '弹', '融了', '粘粘', '波', '咕噜咕噜']],
  ['magnet',   '智慧磁铁',   'zh-onyx', 'normal',   300, ['磁铁', '吸引', '吸过来', '排斥', '消磁', '物理']],
  ['doll',     '娃娃组装员', 'zh-nova', 'sisterly', 340, ['组装完成', '零件', '拆开', '缝上', '掉了', '拼好了']],
  ['skeleton', '暴走骷髅',   'zh-onyx', 'cranky',   200, ['骷髅', '骨头响', '散架', '骨头飞', '又断了', '拼回去']],
  ['dungbeetle','史太郎',    'zh-onyx', 'jock',     170, ['史太郎', '推球', '滚', '大球', '臭', '推回家']],
];

// 角色专属音效（和 fx 系统里的 id 对齐）
const FX = {
  paperboy: ['phone'], maggot: ['zombie'], slime: ['under'],
  magnet: ['robot'], doll: ['bit8'], skeleton: ['zombie'], xuesong: ['echo'],
};

const out = { characters: [], lines: {} };
for (const [id, name, bank, preset, baseHz, texts] of R) {
  const cid = 'h_' + id;
  out.characters.push({
    id: cid, name, hero: id, bank, preset, baseHz,
    speed: 10, textRate: 12, volume: 0.85,
    tone: true, toneAmt: 0.8,
    fx: FX[id] || [], fxAmt: 0.8,
  });
  out.lines[cid] = texts.map((t, i) => ({
    id: cid + '_' + i,
    slot: ['select', 'start', 'kill', 'skill', 'hurt', 'win'][i],
    text: t,
  }));
}

fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n', 'utf8');
const n = out.characters.reduce((a, c) => a + out.lines[c.id].length, 0);
console.log('characters', out.characters.length, 'lines', n,
  'bytes', fs.statSync(OUT).size);
