// 51-mob-models.js —— 小兵 / 防御塔 / 主水晶换成「角色编辑器」里新做的模型
//
// 这些模型和英雄用的是同一套 .bin 流程（编辑器 glbExporter → tools/glb2kart.mjs → kart/*.bin），
// 区别只有两点：
//   ① 登记到 mob:* 的 key 上，渲染器 nB() 优先用这些 key，没加载完就退回原来那套程序化模型；
//   ② 身高要按"渲染出来多高"给（渲染器对 minion 乘 1.28、塔和水晶乘 1），
//      所以 def.height 直接写 目标高度 / Z，不走英雄那套 3.05/k 归一化。
import { preloadKartAs } from './47-kart.js';

// 渲染器给每类单位的整体缩放（31-render-10.js 的 qO）
const Z = { minion: 1.28, tower: 1, core: 1 };

// 目标渲染高度：近战/远程 1.45，炮车 1.75，超级兵 2.15；塔 7.4，水晶 6.9（和原版一致）
const MINIONS = [
  ['melee', 1.45, 'mob_blue_melee', 'mob_red_melee'],
  ['ranged', 1.45, 'mob_blue_ranged', 'mob_red_ranged'],
  ['siege', 1.75, 'mob_blue_siege', 'mob_red_siege'],
  ['super', 2.15, 'mob_blue_super', 'mob_red_super'],
];
const TOWERS = ['mob_blue_tower', 'mob_red_tower'];
const CORES = ['mob_blue_core', 'mob_red_core'];
const TOWER_H = 7.4;
const CORE_H = 6.9;

const READY = new Set();
let started = null;

export function mobMinionKey(type, team) {
  const spec = MINIONS.find((m) => m[0] === type);
  if (!spec) return null;
  const id = spec[team === 1 ? 3 : 2];
  return READY.has(id) ? `mob:minion:${type}:${team}` : null;
}
export function mobTowerKey(team) {
  return READY.has(TOWERS[team === 1 ? 1 : 0]) ? `mob:tower:${team}` : null;
}
export function mobCoreKey(team) {
  return READY.has(CORES[team === 1 ? 1 : 0]) ? `mob:core:${team}` : null;
}

// 建筑没有骨骼动画，但塔/水晶被打掉时得塌：在根骨上补一段"晃 → 整块倒下去"。
function structureDeath(def) {
  const base = def.animate;
  const root = Math.max(0, def.rig.parent.indexOf(-1));
  const p3 = root * 3,
    p4 = root * 4;
  def.deathDur = 2.4;
  def.animate = (R, I, out) => {
    base(R, I, out);
    if (I.anim !== 'dead') return;
    const t = Math.max(0, Math.min(1, (I.t || 0) / 2.4));
    const shake = Math.sin(t * 42) * 0.05 * Math.max(0, 1 - t * 3);
    const fall = Math.max(0, (t - 0.12) / 0.88);
    const ang = shake + fall * fall * 1.2;
    R.q[p4] = 0;
    R.q[p4 + 1] = 0;
    R.q[p4 + 2] = Math.sin(ang / 2);
    R.q[p4 + 3] = Math.cos(ang / 2);
    R.t[p3 + 1] = -fall * 1.4;
    const k = 1 - 0.12 * fall;
    R.s[p3] = k;
    R.s[p3 + 1] = k;
    R.s[p3 + 2] = k;
    out.glow = Math.max(0.1, 1 - fall * 0.9);
  };
}

async function load(id, key, height, opts = {}) {
  // height 是"渲染高 / Z"（逻辑身高，渲染器会再乘一次 Z）。
  // 几何缩放 k = min(maxH/rawH, maxW/rawW, maxK)，所以要让它落在 maxH/rawH 上，
  // 渲染高才正好等于目标高 —— maxW/maxK 给足，否则会被 1.6 的默认上限卡住、模型偏大。
  const ok = await preloadKartAs(id, {
    key,
    height,
    maxH: height,
    maxW: 1e3,
    maxK: 1e3,
    defHook: opts.structure ? structureDeath : undefined,
  });
  if (ok) READY.add(id);
  return ok;
}

// 进对局前调用一次；重复调用共用同一个 Promise
export function preloadMobModels(onStep) {
  if (started) return started;
  started = (async () => {
    // 12 个模型全部并发拉取 + 解码：串行批次会让"等网络→等解码"反复重叠，
    // 实测比全部并发慢一倍以上（本地服务器带宽足够，瓶颈是解析）。
    onStep?.('装载小兵与建筑…');
    const jobs = [];
    for (const [type, h, blue, red] of MINIONS) {
      jobs.push(load(blue, `mob:minion:${type}:0`, h / Z.minion));
      jobs.push(load(red, `mob:minion:${type}:1`, h / Z.minion));
    }
    jobs.push(load(TOWERS[0], 'mob:tower:0', TOWER_H / Z.tower, { structure: true }));
    jobs.push(load(TOWERS[1], 'mob:tower:1', TOWER_H / Z.tower, { structure: true }));
    jobs.push(load(CORES[0], 'mob:core:0', CORE_H / Z.core, { structure: true }));
    jobs.push(load(CORES[1], 'mob:core:1', CORE_H / Z.core, { structure: true }));
    await Promise.all(jobs);
    return true;
  })();
  return started;
}
