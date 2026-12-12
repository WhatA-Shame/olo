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

// 蓝方图书馆 + 蘑菇老登商人；红方小卖部 + 仓鼠商人（沿用角色编辑器现成模型）
const SHOPS = [
  ['shop_library', 'mob:shop:0', 5.4],
  ['shop_convenience', 'mob:shop:1', 4.9],
  ['npc_mushroom_old', 'mob:merchant:0', 2.25],
  ['npc_hamster', 'mob:merchant:1', 1.6],
];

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

// 无分配四元数工具：按 Qy(yaw) * Qx(pitch) * Qz(roll) 写入第 j 根骨的局部旋转
function setYXZ(R, j, yaw, pitch, roll) {
  const cy = Math.cos(yaw * 0.5),
    sy = Math.sin(yaw * 0.5),
    cx = Math.cos(pitch * 0.5),
    sx = Math.sin(pitch * 0.5),
    cz = Math.cos(roll * 0.5),
    sz = Math.sin(roll * 0.5),
    p4 = j * 4;
  R.q[p4] = cy * sx * cz + sy * cx * sz;
  R.q[p4 + 1] = sy * cx * cz - cy * sx * sz;
  R.q[p4 + 2] = cy * cx * sz - sy * sx * cz;
  R.q[p4 + 3] = cy * cx * cz + sy * sx * sz;
}

// 在已有旋转上右乘 Qy(yaw) * Qx(pitch) * Qz(roll)，用于在原版微动基础上叠加瞄准/后坐力
function mulYXZ(R, j, yaw, pitch, roll) {
  const cy = Math.cos(yaw * 0.5),
    sy = Math.sin(yaw * 0.5),
    cx = Math.cos(pitch * 0.5),
    sx = Math.sin(pitch * 0.5),
    cz = Math.cos(roll * 0.5),
    sz = Math.sin(roll * 0.5),
    bx = cy * sx * cz + sy * cx * sz,
    by = sy * cx * cz - cy * sx * sz,
    bz = cy * cx * sz - sy * sx * cz,
    bw = cy * cx * cz + sy * sx * sz,
    p4 = j * 4,
    ax = R.q[p4],
    ay = R.q[p4 + 1],
    az = R.q[p4 + 2],
    aw = R.q[p4 + 3],
    rx = aw * bx + ax * bw + ay * bz - az * by,
    ry = aw * by - ax * bz + ay * bw + az * bx,
    rz = aw * bz + ax * by - ay * bx + az * bw,
    rw = aw * bw - ax * bx - ay * by - az * bz,
    len = Math.hypot(rx, ry, rz, rw) || 1;
  R.q[p4] = rx / len;
  R.q[p4 + 1] = ry / len;
  R.q[p4 + 2] = rz / len;
  R.q[p4 + 3] = rw / len;
}

// 商店建筑与商人 NPC 专属待机动画钩子：
//   ① 修正图集烘焙时因 flipY=false 导致倒置/反向的招牌文字 UV（"便利店" / "24H" / 饮料货架 / "图书馆"牌匾）；
//   ② 循环播放编辑器导出的 idle 动画。
function shopIdleRig(id) {
  return (def, ctx) => {
    const uvAttr = def.geometry?.getAttribute?.('uv');
    if (uvAttr && (id === 'shop_convenience' || id === 'shop_library')) {
      const arr = uvAttr.array;
      for (let i = 0; i < arr.length; i += 2) {
        const u = arr[i],
          v = arr[i + 1];
        if (id === 'shop_convenience') {
          if (u > 0.235 && u < 0.71 && v > 0.795 && v < 0.928) {
            // "便利店"招牌：图集子块垂直倒置，翻转 v 即可正立且保持从左到右"便-利-店"
            arr[i + 1] = 1.7207 - v;
          } else if (u >= 0 && u <= 0.235 && v > 0.795 && v <= 1.0) {
            // "24H" 侧灯箱：翻转 v 使其正立
            arr[i + 1] = 1.796 - v;
          } else if (v > 0.398 && v < 0.794) {
            // 橱窗货架饮料瓶：翻转 v 让瓶子正立摆在货架上
            arr[i + 1] = 1.19 - v;
          }
        } else if (id === 'shop_library') {
          if (u > 0.502 && v > 0.798) {
            // "图书馆"牌匾：子块垂直倒置且牌面 u 反向，同时翻转 u/v 使其正立且从左到右读作"图书馆"
            arr[i] = 1.5 - u;
            arr[i + 1] = 1.796 - v;
          } else if (u > 0.502 && v > 0.398 && v < 0.798) {
            // 蓝瓦屋顶鱼鳞瓦：翻转 v 让瓦片顺坡朝下搭接
            arr[i + 1] = 1.198 - v;
          }
        }
      }
      uvAttr.needsUpdate = true;
    }
    const base = def.animate;
    const N = def.rig.parent.length;
    const idle = ctx?.anim?.idle || ctx?.anim?.walk || null;
    const playClip = ctx?.playClip;
    def.animate = (R, I, out) => {
      if (idle && playClip) {
        playClip(R, idle, (I.time || 0) + (I.seed || 0) * 3.1, true, N);
      } else {
        base(R, I, out);
      }
      out.glow = 1.0;
    };
  };
}

// 建筑（防御塔 / 主水晶）专属动画钩子：
//   ① 活着时循环原版 walk 片段（雷达旋转、旗帜飘动、火盆微动、悬浮光环/皇冠旋转）；
//   ② 炮台/守卫/悬浮炮口平滑转向追踪目标（aimYaw / aimPitch），闲置时自动巡视扫描；
//   ③ 攻击时做蓄力拉回 + 发射后坐力 / 长矛前刺 + 发光脉冲；
//   ④ 挂点 attach.core 精确绑到炮口/矛尖/浮游发射器，子弹从真实炮口射出；
//   ⑤ 摧毁时保留整座建筑晃动倒塌动画。
function structureRig(kind, team) {
  return (def, ctx) => {
    const base = def.animate;
    const N = def.rig.parent.length;
    const root = Math.max(0, def.rig.parent.indexOf(-1));
    const p3 = root * 3,
      p4 = root * 4;
    const walk = ctx?.anim?.walk || null;
    const playClip = ctx?.playClip;

    // 精确发射挂点：随炮台/守卫/浮游发射器同步旋转
    if (kind === 'tower' && team === 0 && N > 42) {
      def.attach.core = { joint: 42, x: 0, y: 0.08, z: 0.96 };
    } else if (kind === 'tower' && team === 1 && N > 146) {
      def.attach.core = { joint: 146, x: 0, y: 0.05, z: 0.65 };
    } else if (kind === 'core' && team === 0 && N > 158) {
      def.attach.core = { joint: 158, x: 0, y: 0, z: 1.35 };
    } else if (kind === 'core' && team === 1 && N > 151) {
      def.attach.core = { joint: 151, x: 0, y: 0, z: 1.22 };
    }

    def.deathDur = 2.4;
    def.blend = () => 0.08;
    def.animate = (R, I, out) => {
      if (I.anim === 'dead') {
        base(R, I, out);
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
        return;
      }

      const time = (I.time || 0) + (I.seed || 0) * 5;
      const locked = I.aimLocked ? 1 : 0;
      if (walk && playClip) {
        const rate = kind === 'core' ? (locked ? 1.25 : 0.85) : 0.9;
        playClip(R, walk, time * rate, true, N);
      } else {
        base(R, I, out);
      }

      const aimYaw = I.aimYaw || 0;
      const aimPitch = I.aimPitch ?? 0.15;
      const attacking = I.anim === 'attack';
      const w = I.windup || 0.28;
      const p = attacking ? Math.max(0, Math.min(1, I.p || 0)) : 0;
      let charge = 0,
        kick = 0;
      if (attacking) {
        if (p < w) {
          const u = p / Math.max(0.01, w);
          charge = u * u;
        } else {
          const r = (p - w) / Math.max(0.01, 1 - w);
          kick = Math.exp(-r * 6.0) * Math.cos(r * 2.1);
        }
        out.glow = 1 + charge * 0.65 + Math.max(0, kick) * 1.35;
      } else {
        out.glow = 1 + 0.12 * Math.sin(time * 2.4) + locked * 0.16;
      }

      if (kind === 'tower' && team === 0 && N > 42) {
        // 蓝方防御塔：41 号旋转炮塔水平瞄准，42 号炮管俯仰 + 发射后坐力
        R.t[41 * 3] = 0;
        R.t[41 * 3 + 1] = 0;
        R.t[41 * 3 + 2] = 0;
        setYXZ(R, 41, aimYaw, 0, 0);

        const barrelPitch = aimPitch + charge * 0.045 - kick * 0.24;
        setYXZ(R, 42, 0, barrelPitch, 0);
        R.t[42 * 3] = 0;
        R.t[42 * 3 + 1] = 0;
        R.t[42 * 3 + 2] = -charge * 0.05 - kick * 0.3;
        const swell = 1 + charge * 0.04 + Math.max(0, kick) * 0.1;
        R.s[42 * 3] = swell;
        R.s[42 * 3 + 1] = swell;
        R.s[42 * 3 + 2] = 1 - Math.max(0, kick) * 0.08;
      } else if (kind === 'tower' && team === 1 && N > 146) {
        // 红方防御塔：92 号塔顶红长矛手转向目标，蓄力拉矛 + 前刺投掷
        R.t[92 * 3] = 0;
        R.t[92 * 3 + 1] = 0;
        R.t[92 * 3 + 2] = 0;
        setYXZ(R, 92, aimYaw, 0, 0);

        const torsoYaw = -0.36 * charge + 0.34 * kick;
        const torsoPitch = locked * 0.09 - 0.14 * charge + 0.24 * kick;
        setYXZ(R, 95, torsoYaw, torsoPitch, 0);
        setYXZ(R, 105, -torsoYaw * 0.55, aimPitch * 0.65 - torsoPitch * 0.4, 0);

        // 右臂持矛蓄力上扬拉回 → 爆发前刺；左臂反向平衡
        setYXZ(R, 146, -0.18 * charge + 0.12 * kick, -0.26 - 0.88 * charge + 0.78 * kick, 0.08 * charge);
        R.t[146 * 3] = 0;
        R.t[146 * 3 + 1] = 0.04 * charge;
        R.t[146 * 3 + 2] = -0.14 * charge + 0.26 * kick;

        setYXZ(R, 134, 0.25 * charge - 0.2 * kick, -0.15 - 0.38 * charge + 0.42 * kick, -0.06);
      } else if (kind === 'core' && team === 0 && N > 158) {
        // 蓝方主水晶：158 号浮游发射炮围绕水晶转向瞄准 + 蓄能后坐；132 号核心随发射脉动微倾
        R.t[158 * 3] = 0;
        R.t[158 * 3 + 1] = Math.sin(time * 2.6) * 0.05;
        R.t[158 * 3 + 2] = 0;
        setYXZ(R, 158, aimYaw, aimPitch * 0.55 - kick * 0.22, 0);
        // 沿瞄准反方向（世界/父坐标）施加后坐偏移
        const back = -(charge * 0.06 + kick * 0.24);
        R.t[158 * 3] = Math.sin(aimYaw) * back;
        R.t[158 * 3 + 2] = Math.cos(aimYaw) * back;
        const gunSc = 1 + charge * 0.14 + Math.max(0, kick) * 0.18;
        R.s[158 * 3] = gunSc;
        R.s[158 * 3 + 1] = gunSc;
        R.s[158 * 3 + 2] = gunSc;

        const coreSc = 1 + charge * 0.08 + Math.max(0, kick) * 0.12;
        R.s[132 * 3] *= coreSc;
        R.s[132 * 3 + 1] *= coreSc;
        R.s[132 * 3 + 2] *= coreSc;
        if (locked) mulYXZ(R, 132, 0, Math.max(0, kick) * 0.08, 0);
      } else if (kind === 'core' && team === 1 && N > 151) {
        // 红方主水晶：151 号悬浮瞄准眼转向锁敌 + 充能后坐；124 号熔岩核心脉动
        R.t[151 * 3] = 0;
        R.t[151 * 3 + 1] = Math.sin(time * 2.8) * 0.05;
        R.t[151 * 3 + 2] = 0;
        setYXZ(R, 151, aimYaw, aimPitch * 0.55 - kick * 0.2, 0);
        const back = -(charge * 0.06 + kick * 0.22);
        R.t[151 * 3] = Math.sin(aimYaw) * back;
        R.t[151 * 3 + 2] = Math.cos(aimYaw) * back;
        const eyeSc = 1 + charge * 0.15 + Math.max(0, kick) * 0.2;
        R.s[151 * 3] = eyeSc;
        R.s[151 * 3 + 1] = eyeSc;
        R.s[151 * 3 + 2] = eyeSc;

        const coreSc = 1 + charge * 0.07 + Math.max(0, kick) * 0.11;
        R.s[124 * 3] *= coreSc;
        R.s[124 * 3 + 1] *= coreSc;
        R.s[124 * 3 + 2] *= coreSc;
      }
    };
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
    defHook: opts.structure ? structureRig(opts.kind, opts.team) : opts.shop ? shopIdleRig(id) : undefined,
  });
  if (ok) READY.add(id);
  return ok;
}

// 进对局前调用一次；重复调用共用同一个 Promise
export function preloadMobModels(onStep) {
  if (started) return started;
  started = (async () => {
    // 16 个模型全部并发拉取 + 解码：串行批次会让"等网络→等解码"反复重叠，
    // 实测比全部并发慢一倍以上（本地服务器带宽足够，瓶颈是解析）。
    onStep?.('装载小兵、建筑与商人…');
    const jobs = [];
    for (const [type, h, blue, red] of MINIONS) {
      jobs.push(load(blue, `mob:minion:${type}:0`, h / Z.minion));
      jobs.push(load(red, `mob:minion:${type}:1`, h / Z.minion));
    }
    jobs.push(load(TOWERS[0], 'mob:tower:0', TOWER_H / Z.tower, { structure: true, kind: 'tower', team: 0 }));
    jobs.push(load(TOWERS[1], 'mob:tower:1', TOWER_H / Z.tower, { structure: true, kind: 'tower', team: 1 }));
    jobs.push(load(CORES[0], 'mob:core:0', CORE_H / Z.core, { structure: true, kind: 'core', team: 0 }));
    jobs.push(load(CORES[1], 'mob:core:1', CORE_H / Z.core, { structure: true, kind: 'core', team: 1 }));
    for (const [id, key, h] of SHOPS) {
      jobs.push(load(id, key, h, { shop: true }));
    }
    await Promise.all(jobs);
    return true;
  })();
  return started;
}
