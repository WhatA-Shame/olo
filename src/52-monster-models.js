// 52-monster-models.js —— 野怪换成「角色编辑器」里的新模型。
//
// 游戏里有 6 种野怪（frost_golem / ember_golem / mossback / glimwing / abyss_drake / star_colossus），
// 模型 key 是 `monster:<type>`，原来由 29-core-8 / 30-core-9 里的程序化模型注册。
// 这里在进对局前把同名 key 重新登记成 kart 模型（Map.set 后注册的覆盖先注册的），
// 加载失败就不登记，游戏自然退回原来那套程序化模型。
//
// 编辑器的野怪叫法（肥石巨人 / 粪海狂蛆 / 熔岩油桶怪 / 雪花冰箱精 / 苍蝇组长 / 穿山甲）
// 和游戏里的抽象名不是一一对应的，按体型和语义对：
//   star_colossus(7)  ← 肥石巨人      abyss_drake(4.9) ← 粪海狂蛆
//   frost_golem(3.95) ← 雪花冰箱精    ember_golem(2.95) ← 熔岩油桶怪
//   glimwing(1.9)     ← 苍蝇组长      mossback(1.6)    ← 穿山甲
import { preloadKartAs } from './47-kart.js';

// 渲染器给野怪的整体缩放（31-render-10.js 的 qO.monster）
const Z = 1.17;

// [类型, 程序化模型身高, kart 文件]
const MONSTERS = [
  ['mossback', 1.6, 'monster_mossback'],
  ['glimwing', 1.9, 'monster_glimwing'],
  ['fly_egg', 1.1, 'monster_fly_egg'],
  ['red_mushroom', 1.35, 'monster_red_mushroom'],
  ['gold_clam', 1.45, 'monster_gold_clam'],
  ['skull_buffalo', 2.25, 'monster_skull_buffalo'],
  ['ember_golem', 2.95, 'monster_ember_golem'],
  ['frost_golem', 3.95, 'monster_frost_golem'],
  ['abyss_drake', 4.9, 'monster_abyss_drake'],
  ['star_colossus', 7, 'monster_star_colossus'],
];

const READY = new Set();
let started = null;

export function monsterModelKey(type) {
  return READY.has(type) ? `monster:${type}` : null;
}

export function preloadMonsterModels(onStep) {
  if (started) return started;
  started = (async () => {
    onStep?.('装载野怪…');
    await Promise.all([
      ...MONSTERS.map(async ([type, h, file]) => {
        const ok = await preloadKartAs(file, {
          key: `monster:${type}`,
          height: h / Z,
          maxH: h / Z,
          maxW: 1e3,
          maxK: 1e3,
          // 程序化模型已经登记过同名 key，必须覆盖
          override: true,
        });
        if (ok) READY.add(type);
      }),
      // 涅槃金针菇眼位模型（直接复用角色编辑器里的 npc_enoki）
      preloadKartAs('npc_enoki', {
        key: 'hero:npc_enoki',
        height: 2.35,
        maxH: 2.6,
        maxW: 1e3,
        maxK: 1e3,
        override: true,
      }),
    ]);
    return true;
  })();
  return started;
}
