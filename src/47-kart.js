// 47-kart.js —— 「搞怪卡丁车」原版角色模型接入
//
// 模型来自那个项目的 src/core/entities/*.ts（每个角色一个类，用 three 图元现场拼），
// 由它的 glbExporter 导出成 GLB（带动作），再用 tools/glb2kart.mjs 转成
// dist/kart/<id>.bin —— 一个量化过的自描述数据块，由 47-kart-decode.js 解回来。
//
// 为什么是运行时 fetch 而不是打进 bundle：
//   28 个角色加起来 97MB，全打进来会让首页从 7MB 涨到 100MB 以上。只有玩家选的那个
//   角色需要加载，所以进对局前按需拉一次（0.7~6.5MB），加载完再登记进模型表。
//
// 骨架约定：原版模型的"零件 = three 的 node"，节点层级直接当骨架用，
// 每个零件的顶点刚性绑到自己那根骨（权重 1）。所以这里不需要重算权重，也不会撕裂。
import { Ls } from './26-core-5.js';
import { Vs } from './05-three.js';
import { K } from './25-render-9.js';
import { Zw, registerModel, registerHeroAlias } from './31-render-10.js';
import { kartDecode } from './47-kart-decode.js';
import { getSpecialPose } from './47-kart-poses.js';

// id 就是 .bin 文件名；name 用项目里的原名（"原版"就该原样）
// kit = 借哪个英雄的技能包（技能逻辑按 heroId 注册，这里只换外观）
export const KART_SPECS = [
  { id: 'frog', name: '丑黄蛤蟆', kit: 'yeque' },
  { id: 'mannequin', name: '跑步假人', kit: 'chijin' },
  { id: 'boxman', name: '多脚纸箱', kit: 'panyue' },
  { id: 'scallion', name: '葱仔仔', kit: 'scallion', native: true },
  { id: 'maggot', name: '活蛆', kit: 'maggot', native: true },
  { id: 'slime', name: '黄色史莱姆', kit: 'slime', native: true },
  { id: 'monkey', name: '轮椅大圣', kit: 'monkey', native: true },
  { id: 'mushroom', name: '杯杯菇', kit: 'mushroom' },
  { id: 'cow', name: '大脚牛', kit: 'cow', native: true },
  { id: 'stone', name: '小肥石', kit: 'stone', native: true },
  { id: 'kangaroo', name: '袋鼠单王', kit: 'yeque' },
  { id: 'magnet', name: '智慧磁铁', kit: 'magnet', native: true },
  { id: 'boxtree', name: '雪松老师', kit: 'xuesong', native: true },
  { id: 'bighead', name: '漂浮大脑袋', kit: 'fengling' },
  { id: 'girlhead', name: '漂浮女脑袋', kit: 'fengling' },
  { id: 'horseman', name: '半马人', kit: 'horseman', native: true },
  { id: 'skeleton', name: '暴走骷髅', kit: 'skeleton', native: true },
  { id: 'coconut', name: '椰子保龄球', kit: 'panyue' },
  { id: 'paperboy', name: '纸札人', kit: 'paperboy', native: true },
  { id: 'panda', name: '熊猫警官', kit: 'panda', native: true },
  { id: 'bear', name: '狗熊警官', kit: 'panda', summonOnly: true },
  // 编辑器第二批新增（模型/头像由同一个 glbExporter + kartportrait 流程产出）
  { id: 'doll', name: '娃娃组装员', kit: 'doll', native: true },
  { id: 'blackcat', name: '心狠手辣喵', kit: 'yeque', native: true },
  { id: 'stagbeetle', name: '巨锹神', kit: 'panyue', native: true },
  { id: 'dungbeetle', name: '史太郎', kit: 'dungbeetle', native: true },
  { id: 'tiandongbao', name: '天冬宝', kit: 'xingli', native: true },
  { id: 'spincursor', name: '转转光标', kit: 'fengling', native: true },
  { id: 'wooddoll', name: '木娃娃', kit: 'doll', summonOnly: true },
  { id: 'thunderdragon', name: '电光独龙', kit: 'mushroom' },
];

export const KART_IDS = KART_SPECS.filter((s) => !s.summonOnly).map((s) => s.id);
const BY_ID = new Map(KART_SPECS.map((s) => [s.id, s]));
const NATIVE_KART = new Map();
for (const s of KART_SPECS) {
  if (s.native) {
    NATIVE_KART.set(s.kit, s.id);
    registerHeroAlias(s.kit, s.id);
  }
}
export function kartSpec(id) {
  return (id && BY_ID.get(id)) || null;
}
export function heroKartId(heroId) {
  return (heroId && NATIVE_KART.get(heroId)) || null;
}
export function registerKartHero(spec) {
  if (!spec || !spec.id) return;
  const existing = BY_ID.get(spec.id);
  const target = existing ? Object.assign(existing, spec) : { ...spec };
  if (!existing) {
    KART_SPECS.push(target);
    BY_ID.set(target.id, target);
    if (!target.summonOnly && !KART_IDS.includes(target.id)) KART_IDS.push(target.id);
  }
  if (target.native) {
    const kit = target.kit || target.id;
    NATIVE_KART.set(kit, target.id);
    registerHeroAlias(kit, target.id);
  }
}

const DATA = new Map();

// 立绘/头像的画布尺寸：竖版。选将卡、加载卡都是竖的（约 10:13），
// 方图被 object-fit:cover 裁掉两侧会把蛤蟆裁成一条。3D 渲染仍是方图，合成时按宽度居中放。
export const ART_W = 320,
  ART_H = 416;

// 尺寸：渲染器会按 def.height 把模型归一化到 Np=[3.05,3.55] 的"显示高度"——
// 也就是说最终身高只取决于 height 这个声明值（scale 会被 clamp 约掉），
// 所以 height 不能填真实几何高度，得填"希望它多高"的倒数关系：
//   rendered = 3.05 / declaredHeight   （declaredHeight = 3.05/k，k 是想要的几何缩放）
// 不这么干的话，一只趴着的蛤蟆会被按身高拉满，横向铺成 8 米多宽。
const MAX_H = 3.15; // 别比普通英雄高
const MAX_W = 2.8; // 也别比普通英雄宽太多（横向是这批模型最容易失控的轴）
const MAX_K = 1.6;

// 自动循环闭环分析：
//   ① 识别单向匀速旋转骨骼（主水晶光环、塔顶雷达、炮车/轮椅车轮、齿轮发条、粪球等），
//      按真实角速度无限连续旋转，不再到片段末尾强行回弹；
//   ② 在剩余周期骨骼中自动搜索姿态 + 速度方向最重合的完整步态周期 [start, end]，
//      裁掉固定时长录制（1.5s/2.0s）截断的半步与起跑过渡段，并按原帧率保持步速不变；
//   ③ 在接缝处预留 C1 smoothstep 前向重叠融合区，让任意循环动画首尾 0 跳变。
function buildLoopInfo(clip, N) {
  const F = clip.frames | 0;
  const dur = clip.dur || 1;
  const d = clip.data;
  if (F < 6 || !d || N <= 0) {
    return { start0: 0, span: Math.max(1, F - 1), blend: 0, loopDur: dur, spins: null };
  }

  // 1) 识别单向旋转骨骼（同时检查局部轴与父空间轴，兼容倾斜旋转环）
  const spinMask = new Uint8Array(N);
  const spins = [];
  for (let j = 0; j < N; j++) {
    let totalAng = 0,
      minStep = 1e9,
      maxStep = 0,
      valid = 0;
    let lax = 0,
      lay = 0,
      laz = 0;
    let pax = 0,
      pay = 0,
      paz = 0;
    for (let t = 0; t < F - 1; t++) {
      const a = (t * N + j) * 10,
        b = ((t + 1) * N + j) * 10;
      const q0x = d[a + 3],
        q0y = d[a + 4],
        q0z = d[a + 5],
        q0w = d[a + 6];
      const q1x = d[b + 3],
        q1y = d[b + 4],
        q1z = d[b + 5],
        q1w = d[b + 6];
      // 局部增量：conj(q0) * q1
      let lx = q0w * q1x - q0x * q1w - q0y * q1z + q0z * q1y;
      let ly = q0w * q1y + q0x * q1z - q0y * q1w - q0z * q1x;
      let lz = q0w * q1z - q0x * q1y + q0y * q1x - q0z * q1w;
      let lw = q0w * q1w + q0x * q1x + q0y * q1y + q0z * q1z;
      if (lw < 0) ((lx = -lx), (ly = -ly), (lz = -lz), (lw = -lw));
      // 父空间增量：q1 * conj(q0)
      let px = -q1w * q0x + q1x * q0w - q1y * q0z + q1z * q0y;
      let py = -q1w * q0y + q1x * q0z + q1y * q0w - q1z * q0x;
      let pz = -q1w * q0z - q1x * q0y + q1y * q0x + q1z * q0w;
      let pw = q1w * q0w + q1x * q0x + q1y * q0y + q1z * q0z;
      if (pw < 0) ((px = -px), (py = -py), (pz = -pz), (pw = -pw));
      const sl = Math.hypot(lx, ly, lz);
      const sp = Math.hypot(px, py, pz);
      const ang = 2 * Math.atan2(sl, lw);
      if (ang > 0.004) {
        lax += lx / sl;
        lay += ly / sl;
        laz += lz / sl;
        if (sp > 1e-6) {
          pax += px / sp;
          pay += py / sp;
          paz += pz / sp;
        }
        valid++;
      }
      totalAng += ang;
      if (ang < minStep) minStep = ang;
      if (ang > maxStep) maxStep = ang;
    }
    if (valid < (F - 1) * 0.75 || totalAng < 0.5) continue;
    const ll = Math.hypot(lax, lay, laz),
      pl = Math.hypot(pax, pay, paz);
    const al = ll / valid,
      ap = pl / valid;
    const bestA = Math.max(al, ap);
    const pureSpin = bestA > 0.94 && minStep > maxStep * 0.25;
    const gyroSpin = bestA > 0.8 && minStep > maxStep * 0.8 && totalAng > 1.5;
    if (pureSpin || gyroSpin) {
      const isLocal = al >= ap;
      const o0 = j * 10;
      const q0x = d[o0 + 3],
        q0y = d[o0 + 4],
        q0z = d[o0 + 5],
        q0w = d[o0 + 6];
      const ql = Math.hypot(q0x, q0y, q0z, q0w) || 1;
      spinMask[j] = 1;
      spins.push({
        j,
        local: isLocal,
        ax: isLocal ? lax / ll : pax / pl,
        ay: isLocal ? lay / ll : pay / pl,
        az: isLocal ? laz / ll : paz / pl,
        omega: totalAng / dur,
        q0x: q0x / ql,
        q0y: q0y / ql,
        q0z: q0z / ql,
        q0w: q0w / ql,
      });
    }
  }

  // 2) 筛出真正有动作的非旋转骨骼（加速周期匹配，不影响精度）
  const active = [];
  for (let j = 0; j < N; j++) {
    if (spinMask[j]) continue;
    const b0 = j * 10;
    let moved = false;
    for (let t = 1; t < F; t += 2) {
      const bt = (t * N + j) * 10;
      if (
        Math.abs(d[bt] - d[b0]) > 0.002 ||
        Math.abs(d[bt + 1] - d[b0 + 1]) > 0.002 ||
        Math.abs(d[bt + 2] - d[b0 + 2]) > 0.002 ||
        Math.abs(d[bt + 3] - d[b0 + 3]) > 0.004 ||
        Math.abs(d[bt + 4] - d[b0 + 4]) > 0.004 ||
        Math.abs(d[bt + 5] - d[b0 + 5]) > 0.004 ||
        Math.abs(d[bt + 6] - d[b0 + 6]) > 0.004 ||
        Math.abs(d[bt + 7] - d[b0 + 7]) > 0.004 ||
        Math.abs(d[bt + 8] - d[b0 + 8]) > 0.004 ||
        Math.abs(d[bt + 9] - d[b0 + 9]) > 0.004
      ) {
        moved = true;
        break;
      }
    }
    if (moved) active.push(j);
  }

  if (active.length === 0) {
    return { start0: 0, span: F - 1, blend: 0, loopDur: dur, spins: spins.length ? spins : null };
  }

  const dist = (fA, fB) => {
    let err = 0;
    const baseA = fA * N,
      baseB = fB * N;
    for (let k = 0; k < active.length; k++) {
      const j = active[k],
        a = (baseA + j) * 10,
        b = (baseB + j) * 10;
      const dx = d[b] - d[a],
        dy = d[b + 1] - d[a + 1],
        dz = d[b + 2] - d[a + 2];
      err += (dx * dx + dy * dy + dz * dz) * 4;
      let dot = d[a + 3] * d[b + 3] + d[a + 4] * d[b + 4] + d[a + 5] * d[b + 5] + d[a + 6] * d[b + 6];
      if (dot < 0) dot = -dot;
      err += (1 - (dot > 1 ? 1 : dot)) * 6;
      const sx = d[b + 7] - d[a + 7],
        sy = d[b + 8] - d[a + 8],
        sz = d[b + 9] - d[a + 9];
      err += (sx * sx + sy * sy + sz * sz) * 2;
    }
    return err;
  };

  // 3) 寻找最优自然周期 [bestS, bestE]（同时对齐姿态与前后帧速度方向，防止半步反相）
  const origRaw = Math.sqrt(dist(0, F - 1) + 0.5 * dist(1, F - 1) + 0.35 * dist(0, F - 2));
  let bestS = 0,
    bestE = F - 1,
    bestScore = origRaw,
    bestRaw = origRaw;
  if (origRaw > 0.08) {
    const minSpan = Math.max(10, Math.round(F * (F >= 45 ? 0.38 : 0.34)));
    for (let s = 0; s <= F - minSpan - 2; s++) {
      for (let e = s + minSpan; e <= F - 2; e++) {
        const e0 = dist(s, e);
        const e1 = dist(s + 1, e + 1);
        const em = s > 0 ? dist(s - 1, e - 1) : e1;
        const raw = Math.sqrt(e0 + 0.5 * e1 + 0.35 * em);
        const score = raw * (1 - 0.06 * ((e - s) / (F - 1)));
        if (score < bestScore) {
          bestScore = score;
          bestRaw = raw;
          bestS = s;
          bestE = e;
        }
      }
    }
    if (bestRaw >= origRaw * 0.85) {
      bestS = 0;
      bestE = F - 1;
    }
  }

  // 4) 规划 C1 重叠融合区间：保证 start0 >= blend 且 start0 + span <= F - 1
  const L = bestE - bestS;
  const seamErr = Math.sqrt(dist(bestS, bestE));
  let B =
    seamErr < 0.02
      ? Math.min(2, Math.floor(L * 0.1))
      : seamErr < 0.35
        ? Math.min(4, Math.max(2, Math.floor(L * 0.18)))
        : Math.min(7, Math.max(3, Math.floor(L * 0.25)));
  let start0 = bestS,
    span = L;
  if (start0 < B) {
    const need = B - start0;
    if (start0 + span + need <= F - 1) {
      start0 += need;
    } else {
      start0 = Math.min(B, Math.floor((F - 1) * 0.25));
      span = Math.max(start0 + 2, F - 1 - start0);
    }
  }
  const blend = Math.max(0, Math.min(B, start0, Math.floor(span * 0.45)));
  const loopDur = (span / Math.max(1, F - 1)) * dur;
  return { start0, span, blend, loopDur, spins: spins.length ? spins : null };
}

function sampleKartFrame(R, d, N, fpos, maxF) {
  const f0 = Math.max(0, Math.min(maxF, Math.floor(fpos))),
    f1 = Math.min(maxF, f0 + 1),
    w = fpos - f0;
  for (let j = 0; j < N; j++) {
    const o0 = (f0 * N + j) * 10,
      o1 = (f1 * N + j) * 10,
      p3 = j * 3,
      p4 = j * 4;
    R.t[p3] = d[o0] + (d[o1] - d[o0]) * w;
    R.t[p3 + 1] = d[o0 + 1] + (d[o1 + 1] - d[o0 + 1]) * w;
    R.t[p3 + 2] = d[o0 + 2] + (d[o1 + 2] - d[o0 + 2]) * w;
    const q0x = d[o0 + 3],
      q0y = d[o0 + 4],
      q0z = d[o0 + 5],
      q0w = d[o0 + 6];
    let q1x = d[o1 + 3],
      q1y = d[o1 + 4],
      q1z = d[o1 + 5],
      q1w = d[o1 + 6];
    if (q0x * q1x + q0y * q1y + q0z * q1z + q0w * q1w < 0) {
      q1x = -q1x;
      q1y = -q1y;
      q1z = -q1z;
      q1w = -q1w;
    }
    const x = q0x + (q1x - q0x) * w,
      y = q0y + (q1y - q0y) * w,
      z = q0z + (q1z - q0z) * w,
      ww = q0w + (q1w - q0w) * w,
      l = Math.hypot(x, y, z, ww) || 1;
    R.q[p4] = x / l;
    R.q[p4 + 1] = y / l;
    R.q[p4 + 2] = z / l;
    R.q[p4 + 3] = ww / l;
    R.s[p3] = d[o0 + 7] + (d[o1 + 7] - d[o0 + 7]) * w;
    R.s[p3 + 1] = d[o0 + 8] + (d[o1 + 8] - d[o0 + 8]) * w;
    R.s[p3 + 2] = d[o0 + 9] + (d[o1 + 9] - d[o0 + 9]) * w;
  }
}

export function playClip(R, clip, time, loop, N) {
  if (!clip) return;
  const maxF = clip.frames - 1,
    d = clip.data;
  if (!loop) {
    const span = clip.dur || 1;
    const fpos = Math.max(0, Math.min(maxF, (time / span) * maxF));
    sampleKartFrame(R, d, N, fpos, maxF);
    return;
  }
  const info = clip._loop && clip._loopN === N ? clip._loop : ((clip._loopN = N), (clip._loop = buildLoopInfo(clip, N)));
  const loopDur = info.loopDur || 1;
  const tWrap = ((time % loopDur) + loopDur) % loopDur;
  const u = (tWrap / loopDur) * info.span;
  const fA = info.start0 + u;
  sampleKartFrame(R, d, N, fA, maxF);

  // 尾部重叠融合区：与下一周期起点前摇帧做 C1 smoothstep 混合，彻底抹平接缝
  const blend = info.blend;
  if (blend > 0 && u > info.span - blend) {
    const k = (u - (info.span - blend)) / blend;
    const a = k * k * (3 - 2 * k);
    const fB = info.start0 + u - info.span;
    const f0 = Math.max(0, Math.min(maxF, Math.floor(fB))),
      f1 = Math.min(maxF, f0 + 1),
      w = fB - f0;
    for (let j = 0; j < N; j++) {
      const o0 = (f0 * N + j) * 10,
        o1 = (f1 * N + j) * 10,
        p3 = j * 3,
        p4 = j * 4;
      const bt0 = d[o0] + (d[o1] - d[o0]) * w,
        bt1 = d[o0 + 1] + (d[o1 + 1] - d[o0 + 1]) * w,
        bt2 = d[o0 + 2] + (d[o1 + 2] - d[o0 + 2]) * w;
      R.t[p3] += (bt0 - R.t[p3]) * a;
      R.t[p3 + 1] += (bt1 - R.t[p3 + 1]) * a;
      R.t[p3 + 2] += (bt2 - R.t[p3 + 2]) * a;

      const q0x = d[o0 + 3],
        q0y = d[o0 + 4],
        q0z = d[o0 + 5],
        q0w = d[o0 + 6];
      let q1x = d[o1 + 3],
        q1y = d[o1 + 4],
        q1z = d[o1 + 5],
        q1w = d[o1 + 6];
      if (q0x * q1x + q0y * q1y + q0z * q1z + q0w * q1w < 0) {
        q1x = -q1x;
        q1y = -q1y;
        q1z = -q1z;
        q1w = -q1w;
      }
      let bx = q0x + (q1x - q0x) * w,
        by = q0y + (q1y - q0y) * w,
        bz = q0z + (q1z - q0z) * w,
        bw = q0w + (q1w - q0w) * w;
      const bl = Math.hypot(bx, by, bz, bw) || 1;
      ((bx /= bl), (by /= bl), (bz /= bl), (bw /= bl));

      const ax = R.q[p4],
        ay = R.q[p4 + 1],
        az = R.q[p4 + 2],
        aw = R.q[p4 + 3];
      if (ax * bx + ay * by + az * bz + aw * bw < 0) {
        bx = -bx;
        by = -by;
        bz = -bz;
        bw = -bw;
      }
      const rx = ax + (bx - ax) * a,
        ry = ay + (by - ay) * a,
        rz = az + (bz - az) * a,
        rw = aw + (bw - aw) * a,
        rl = Math.hypot(rx, ry, rz, rw) || 1;
      R.q[p4] = rx / rl;
      R.q[p4 + 1] = ry / rl;
      R.q[p4 + 2] = rz / rl;
      R.q[p4 + 3] = rw / rl;

      const bs0 = d[o0 + 7] + (d[o1 + 7] - d[o0 + 7]) * w,
        bs1 = d[o0 + 8] + (d[o1 + 8] - d[o0 + 8]) * w,
        bs2 = d[o0 + 9] + (d[o1 + 9] - d[o0 + 9]) * w;
      R.s[p3] += (bs0 - R.s[p3]) * a;
      R.s[p3 + 1] += (bs1 - R.s[p3 + 1]) * a;
      R.s[p3 + 2] += (bs2 - R.s[p3 + 2]) * a;
    }
  }

  // 单向旋转骨骼按真实时间连续旋转（位移与缩放仍保留上面的平滑循环结果）
  if (info.spins) {
    const spins = info.spins;
    for (let i = 0; i < spins.length; i++) {
      const sp = spins[i],
        half = sp.omega * time * 0.5,
        sa = Math.sin(half),
        ca = Math.cos(half),
        sx = sp.ax * sa,
        sy = sp.ay * sa,
        sz = sp.az * sa,
        sw = ca,
        q0x = sp.q0x,
        q0y = sp.q0y,
        q0z = sp.q0z,
        q0w = sp.q0w,
        p4 = sp.j * 4;
      let rx, ry, rz, rw;
      if (sp.local) {
        rx = q0w * sx + q0x * sw + q0y * sz - q0z * sy;
        ry = q0w * sy - q0x * sz + q0y * sw + q0z * sx;
        rz = q0w * sz + q0x * sy - q0y * sx + q0z * sw;
        rw = q0w * sw - q0x * sx - q0y * sy - q0z * sz;
      } else {
        rx = sw * q0x + sx * q0w + sy * q0z - sz * q0y;
        ry = sw * q0y - sx * q0z + sy * q0w + sz * q0x;
        rz = sw * q0z + sx * q0y - sy * q0x + sz * q0w;
        rw = sw * q0w - sx * q0x - sy * q0y - sz * q0z;
      }
      const rl = Math.hypot(rx, ry, rz, rw) || 1;
      R.q[p4] = rx / rl;
      R.q[p4 + 1] = ry / rl;
      R.q[p4 + 2] = rz / rl;
      R.q[p4 + 3] = rw / rl;
    }
  }
}

// 材质风格。?gloss=1 是 A/B 开关：把上一版"打蜡"的样子还原出来做对比
//（gloss 会乘上默认的 uSpec 0.9 变成高光强度，而 cloth 类别的高光是硬边的）。
const GLOSSY = /[?&]gloss=1/.test(typeof location === 'undefined' ? '' : location.search);

// 把解码出来的数据做成一个英雄模型定义（和 bNm/bBg 那些返回同一种结构）
function kartDef(id, opts = {}) {
  const d = DATA.get(id);
  if (!d) throw new Error(`角色模型没加载: ${id}`);
  const HR = d.rig,
    N0 = HR.names.length,
    BIND = HR.bindSpace,
    tdExtra = id === 'thunderdragon' && !BIND && N0 >= 164 ? 9 : 0,
    N = N0 + tdExtra;
  // 小兵/建筑要的是"渲染出来多高"，不是英雄那套归一化：Z 由渲染器按 kind 给（minion 1.28），
  // 所以这里直接用 opts.height 覆盖声明身高，别走 3.05/k 的换算。
  const MAX_H = opts.maxH ?? 3.15,
    MAX_W = opts.maxW ?? 2.8,
    MAX_K = opts.maxK ?? 1.6;

  // 骨架：外部骨架直接当 rig 用，local 存父坐标系下的位移（solve 用）。
  // 两种顶点空间：
  //   · 纯节点动画（大多数）：顶点预变换到骨骼局部空间，蒙皮退化成 wp + R(wq)·S(s)·v_local
  //   · 带蒙皮网格（大肥蛆/杯杯菇/大脚牛…）：顶点必须留在**绑定世界空间**，
  //     否则同一根骨的两个权重没法共用一份顶点坐标 —— 这是 LBS 的硬性要求
  let names = HR.names,
    parent = HR.parent,
    localPos = HR.localPos;
  let tdBoneSeg = null;
  if (tdExtra > 0) {
    names = HR.names.slice();
    parent = new Int32Array(N);
    parent.set(HR.parent);
    localPos = new Float32Array(N * 3);
    localPos.set(HR.localPos);
    for (let m = 0; m < tdExtra; m++) {
      names.push(`接肢组织_${m}`);
      parent[N0 + m] = 2; // 直挂电光独龙体枢，和 10 节躯干同级便于精确沿曲线扭转定位
    }
    tdBoneSeg = new Uint8Array(N).fill(255);
    const pivotSeg = new Map([
      [3, 0],
      [61, 0],
      [162, 0],
      [67, 1],
      [95, 1],
      [101, 2],
      [129, 2],
      [135, 2],
      [143, 3],
      [149, 3],
      [155, 3],
    ]);
    for (let j = 0; j < N0; j++) {
      let cur = j;
      while (cur >= 0 && parent[cur] !== 2) cur = parent[cur];
      if (cur >= 0 && pivotSeg.has(cur)) tdBoneSeg[j] = pivotSeg.get(cur);
    }
    for (let m = 0; m < tdExtra; m++) {
      tdBoneSeg[N0 + m] = 4 + Math.floor(m / 3); // 4: 头↔胸, 5: 胸↔腹, 6: 腹↔尾
    }
  }
  const rig = {
    names,
    parent,
    bind: new Float32Array(N * 3),
    localVerts: !BIND,
    bindWorld: BIND ? HR.bindWorld : null,
    bindQW: BIND ? HR.bindWQ : null,
    local: localPos,
    chains: [],
    tdConnBase: tdExtra > 0 ? N0 : -1,
    tdConnCount: tdExtra,
    tdBoneSeg,
    get count() {
      return N;
    },
  };

  const rootJ = Math.max(0, HR.parent.indexOf(-1));

  // 包围盒定缩放：这些模型原点是脚底（minY≈0），所以不用额外落地下移
  const P = d.mesh.pos;
  let minY = Infinity,
    maxY = -Infinity,
    minX = Infinity,
    maxX = -Infinity,
    minZ = Infinity,
    maxZ = -Infinity;
  for (let i = 0; i < P.length; i += 3) {
    if (P[i + 1] < minY) minY = P[i + 1];
    if (P[i + 1] > maxY) maxY = P[i + 1];
    if (P[i] < minX) minX = P[i];
    if (P[i] > maxX) maxX = P[i];
    if (P[i + 2] < minZ) minZ = P[i + 2];
    if (P[i + 2] > maxZ) maxZ = P[i + 2];
  }
  const rawH = Math.max(0.2, maxY - minY),
    rawW = Math.max(0.2, Math.max(maxX - minX, maxZ - minZ));
  // k = 几何最终缩放；height 声明成 3.05/k，渲染器算出来就是 k
  // 史莱姆尾部拖尾占了大部分深度（rawW=4.87），放宽横向限宽让本体大眼睛与大嘴清晰可辨
  const maxW = id === 'slime' ? 3.55 : id === 'thunderdragon' ? 6.4 : MAX_W;
  const k = Math.min(MAX_H / rawH, maxW / rawW, MAX_K);

  // 纯节点动画的模型：顶点从"绑定世界空间"搬到各自骨骼的局部空间
  // v_local = R(bindQW[j])⁻¹ · (v_bind − bindWorld[j])。
  // 好处有两个：
  //   ① pack() 不用再减 bindWorld，蒙皮退化成 wp + R(wq)·S(s)·v_local，少一次矩阵折返；
  //   ② 三轴缩放正好作用在**骨骼自己的轴**上 —— 原版 node.scale 就是这个语义。
  // 每个顶点只绑一根骨（权重 1），所以这个"逐顶点反解"是精确的，不是近似。
  // 有蒙皮顶点的模型不能搬：同一根骨下不同权重的顶点得共用一份绑定世界坐标。
  const mesh = {
      pos: new Float32Array(d.mesh.pos),
      nor: new Float32Array(d.mesh.nor),
      uv: d.mesh.uv,
      col: d.mesh.col,
      idx: d.mesh.idx,
      skin: d.mesh.skin,
      // 第三、四根骨（只有真蒙皮网格才有；其余模型全零，走两骨路径）
      skin2: d.mesh.skin2,
    },
    BW = HR.bindWorld,
    BQ = HR.bindWQ,
    o3 = [0, 0, 0];
  if (!BIND)
    for (let v = 0; v < mesh.pos.length / 3; v++) {
      const j = mesh.skin[v * 3],
        qx = -BQ[j * 4],
        qy = -BQ[j * 4 + 1],
        qz = -BQ[j * 4 + 2],
        qw = BQ[j * 4 + 3];
      // 用共轭四元数把世界向量转回骨骼局部（两次旋转，写开省一次函数调用）
      for (let k = 0; k < 2; k++) {
        const src = k === 0 ? mesh.pos : mesh.nor,
          off = k === 0 ? 1 : 0, // 位置要减 bindWorld，法线不用
          x = src[v * 3] - (off ? BW[j * 3] : 0),
          y = src[v * 3 + 1] - (off ? BW[j * 3 + 1] : 0),
          z = src[v * 3 + 2] - (off ? BW[j * 3 + 2] : 0),
          tx = 2 * (qy * z - qz * y),
          ty = 2 * (qz * x - qx * z),
          tz = 2 * (qx * y - qy * x);
        ((o3[0] = x + qw * tx + (qy * tz - qz * ty)),
          (o3[1] = y + qw * ty + (qz * tx - qx * tz)),
          (o3[2] = z + qw * tz + (qx * ty - qy * tx)),
          (src[v * 3] = o3[0]),
          (src[v * 3 + 1] = o3[1]),
          (src[v * 3 + 2] = o3[2]));
      }
    }

  // 大脚牛原版 85 号胸腔零件是一个上宽下窄、顶面平切的倒扣圆桶，会盖住胸肌并切穿肩膀；
  // 在骨骼局部空间把桶口柔和收窄压圆，顺滑衔接 84 号腰部和 86 号圆肩胸廓，让胸肌与双臂露出来。
  if (id === 'cow') {
    for (let v = 0; v < mesh.pos.length / 3; v++) {
      if (mesh.skin[v * 3] !== 85) continue;
      let x = mesh.pos[v * 3],
        y = mesh.pos[v * 3 + 1],
        z = mesh.pos[v * 3 + 2];
      const u = Math.max(0, Math.min(1, (y + 0.165) / 0.33)),
        arc = Math.sin(u * Math.PI),
        sx = 0.9 * (1 - u) + 0.66 * u + 0.08 * arc,
        sz = 0.88 * (1 - u) + 0.64 * u + 0.07 * arc;
      x *= sx;
      z *= sz;
      if (u > 0.82) {
        const rad = Math.min(1, Math.hypot(x, z) / 0.34);
        y -= 0.028 * ((u - 0.82) / 0.18) * rad * rad;
      }
      mesh.pos[v * 3] = x;
      mesh.pos[v * 3 + 1] = y;
      mesh.pos[v * 3 + 2] = z;
      const nx = x * 2.3,
        ny = y * 1.5,
        nz = z * 2.6,
        nl = Math.hypot(nx, ny, nz) || 1;
      mesh.nor[v * 3] = nx / nl;
      mesh.nor[v * 3 + 1] = ny / nl;
      mesh.nor[v * 3 + 2] = nz / nl;
    }
  }

  const t = new Ls();
  t.crease = 42;
  t.bone(rootJ);
  // 黄色史莱姆：外层果冻穹顶（骨 2）与中层凝胶（骨 3）是半透明果冻壳，必须拆到 shellGeometry 走半透明渲染，
  // 否则不透明渲染会盖住里面的黑亮大眼、大嘴牙齿、内部发光核心和悬浮气泡。
  let shellGeometry = null,
    shellAlpha = void 0;
  if (id === 'slime') {
    const innerIdx = [],
      shellIdx = [],
      srcIdx = mesh.idx;
    for (let i = 0; i < srcIdx.length; i += 3) {
      const b0 = mesh.skin[srcIdx[i] * 3];
      if (b0 === 2 || b0 === 3) shellIdx.push(srcIdx[i], srcIdx[i + 1], srcIdx[i + 2]);
      else innerIdx.push(srcIdx[i], srcIdx[i + 1], srcIdx[i + 2]);
    }
    t.rawMesh({ ...mesh, idx: new Uint32Array(innerIdx) }, { mat: K.cloth, gloss: 0.24, ao: 1, line: 1 });
    const ts = new Ls();
    ts.crease = 50;
    ts.bone(rootJ);
    ts.rawMesh({ ...mesh, idx: new Uint32Array(shellIdx) }, { mat: K.crystal, gloss: 0.72, ao: 0.9, line: 1 });
    shellGeometry = ts.build();
    shellAlpha = 0.34;
  } else {
    // 轮椅大圣（monkey）原模型左右手各带一根铁棍（左棍 202~207，右棍 223~228），
    // 游戏内大圣只有右手一根金箍棒：直接剔除左手铁棍三角面，彻底杜绝任何状态下双手长棍的穿帮。
    let mainMesh = mesh;
    if (id === 'monkey' && N > 207) {
      const keptIdx = [],
        srcIdx = mesh.idx;
      for (let i = 0; i < srcIdx.length; i += 3) {
        const b0 = mesh.skin[srcIdx[i] * 3];
        if (b0 >= 202 && b0 <= 207) continue;
        keptIdx.push(srcIdx[i], srcIdx[i + 1], srcIdx[i + 2]);
      }
      mainMesh = { ...mesh, idx: new Uint32Array(keptIdx) };
    }
    // 顶点色只放 baseColorFactor，颜色细节由贴图图集给（.bin 同目录的 .webp）。
    // gloss 必须给 0：它是 aFx.x，片元里会乘上 uSpec.x 变成高光强度（默认 0.9），
    // 而材质类别 cloth 的 mp.x 是 0 → 走 `hard = 0.08` 的硬边高光。两者叠起来就是
    // 一块又圆又亮的白斑，整只模型看着像打了蜡 —— 原版是平涂，这里要哑光。
    t.rawMesh(mainMesh, { mat: K.cloth, gloss: GLOSSY ? 0.34 : 0, ao: 1, line: 1 });
    // 电光独龙：在头-胸-腹-尾（2-2-3-3）四块躯干之间插入 3 组可弯曲扭动的软组织电脉接肢（每组 3 节）
    if (tdExtra > 0) {
      const cPos = [],
        cNor = [],
        cCol = [],
        cUv = [],
        cSkin = [],
        cSkin2 = [],
        cIdx = [];
      const radSeg = 10;
      const zRings = [-0.56, -0.28, 0.0, 0.28, 0.56];
      const rProf = [0.88, 0.74, 1.08, 0.74, 0.88];
      const colProf = [
        [0.03, 0.07, 0.18],
        [0.05, 0.14, 0.32],
        [0.2, 0.72, 0.99], // 中央鼓起的电脉软组织环，扭动时清晰可见
        [0.05, 0.14, 0.32],
        [0.03, 0.07, 0.18],
      ];
      for (let m = 0; m < tdExtra; m++) {
        const bone = N0 + m;
        const gIdx = Math.floor(m / 3);
        const kIdx = m % 3;
        const rBase = (gIdx === 0 ? 0.23 : gIdx === 1 ? 0.21 : 0.165) * (kIdx === 1 ? 0.86 : 0.98);
        const vStart = cPos.length / 3;
        for (let ri = 0; ri < zRings.length; ri++) {
          const zz = zRings[ri];
          const rr = rBase * rProf[ri];
          // 微椭圆横截面，让轴向扭转（roll）在视觉上更明显
          const rx = rr * 1.14;
          const ry = rr * 0.86;
          const cc = colProf[ri];
          for (let si = 0; si < radSeg; si++) {
            const ang = (si / radSeg) * Math.PI * 2;
            const ca = Math.cos(ang),
              sa = Math.sin(ang);
            cPos.push(ca * rx, sa * ry, zz);
            const nx = ca / 1.14,
              ny = sa / 0.86,
              nl = Math.hypot(nx, ny) || 1;
            cNor.push(nx / nl, ny / nl, 0);
            cCol.push(cc[0], cc[1], cc[2]);
            // (0.008, 0.008) 是 thunderdragon.webp 的纯白基准像素，顶点色直接生效
            cUv.push(0.008, 0.008);
            cSkin.push(bone, 0, 1);
            cSkin2.push(0, 0, 0, 0);
          }
        }
        for (let ri = 0; ri < zRings.length - 1; ri++) {
          const row0 = vStart + ri * radSeg;
          const row1 = row0 + radSeg;
          for (let si = 0; si < radSeg; si++) {
            const s1 = (si + 1) % radSeg;
            cIdx.push(row0 + si, row0 + s1, row1 + s1);
            cIdx.push(row0 + si, row1 + s1, row1 + si);
          }
        }
        // 两端封口，避免大角度扭转时看到中空截面
        const capB = cPos.length / 3;
        cPos.push(0, 0, zRings[0]);
        cNor.push(0, 0, -1);
        cCol.push(0.02, 0.05, 0.14);
        cUv.push(0.008, 0.008);
        cSkin.push(bone, 0, 1);
        cSkin2.push(0, 0, 0, 0);
        const capF = capB + 1;
        cPos.push(0, 0, zRings[zRings.length - 1]);
        cNor.push(0, 0, 1);
        cCol.push(0.02, 0.05, 0.14);
        cUv.push(0.008, 0.008);
        cSkin.push(bone, 0, 1);
        cSkin2.push(0, 0, 0, 0);
        const lastRow = vStart + (zRings.length - 1) * radSeg;
        for (let si = 0; si < radSeg; si++) {
          const s1 = (si + 1) % radSeg;
          cIdx.push(capB, vStart + s1, vStart + si);
          cIdx.push(capF, lastRow + si, lastRow + s1);
        }
      }
      t.rawMesh(
        {
          pos: new Float32Array(cPos),
          nor: new Float32Array(cNor),
          col: new Float32Array(cCol),
          uv: new Float32Array(cUv),
          skin: new Float32Array(cSkin),
          skin2: new Float32Array(cSkin2),
          idx: new Uint32Array(cIdx),
        },
        { mat: K.cloth, gloss: 0.24, ao: 1, line: 1 },
      );
    }
  }
  const geometry = t.build();

  // 贴图：占位图必须和真实图集同尺寸（three 的 texStorage2D 是不可变存储，
  // 尺寸对不上之后换图只会走 texSubImage2D，整张被丢弃 = 白模）。
  // 占位色取顶点色的均值，解码完成前也不会突兀。
  let map = null;
  if (d.tex && d.tex.w > 0) {
    map = new Vs();
    // glTF 的 UV 原点在左上，three 默认 flipY=true 会把它上下翻过来
    map.flipY = false;
    const c = document.createElement('canvas');
    (c.width = d.tex.w), (c.height = d.tex.h);
    const g = c.getContext('2d'),
      n = mesh.col.length / 3;
    let cr = 0,
      cg = 0,
      cb = 0;
    for (let i = 0; i < n; i++) ((cr += mesh.col[i * 3]), (cg += mesh.col[i * 3 + 1]), (cb += mesh.col[i * 3 + 2]));
    const q = (v) => Math.round(Math.min(255, Math.max(0, Math.sqrt(v / n) * 255))); // 顶点色是线性的，画布要 sRGB
    g.fillStyle = `rgb(${q(cr)},${q(cg)},${q(cb)})`;
    g.fillRect(0, 0, d.tex.w, d.tex.h);
    map.image = c;
    map.needsUpdate = !0;
    if (d.texUrl) {
      const img = new Image();
      img.onload = () => {
        ((map.image = img), (map.needsUpdate = !0));
        // 解码是异步的：先渲染出来的立绘/头像会是占位色，通知界面重画
        globalThis.__sfTextureReady?.();
      };
      img.src = d.texUrl;
    }
  }

  // 二十一段标准动作，一个状态一段，全是原版片段，不叠加任何程序化动作：
  //   idle   → 待机（新包已经拆出真正的原地待机，含 3.6 秒环视）
  //   move   → 小加速；被减速 → 行走（新包的真行走）；有加速 buff → 中加速 / 大加速
  //   attack → 普通攻击   attack2 → 右攻击
  //   s1 → 左攻击   s2 → 右攻击   ult/channel → 吟唱
  //   airborne → 滞空   stunned/hit → 眩晕   roll → 失控
  //   dead → 死亡   revive → 复活   stop → 急停   turnL/turnR → 左拐/右拐
  //   emote_* → 嘲讽/笑话/跳舞   胜利 → 庆祝
  // 缺哪段就退回同类的另一段（半马人/椰子保龄球是蒙皮网格，片段可能不全）。
  const A = d.anim,
    pick = (...keys) => {
      for (const k of keys) if (A[k]) return A[k];
      return null;
    };
  const resetExtra = (R) => {
    for (let j = N0; j < N; j++) {
      const p3 = j * 3,
        p4 = j * 4;
      R.t[p3] = 0;
      R.t[p3 + 1] = 0;
      R.t[p3 + 2] = 0;
      R.q[p4] = 0;
      R.q[p4 + 1] = 0;
      R.q[p4 + 2] = 0;
      R.q[p4 + 3] = 1;
      // 非对局态（如立绘/图鉴）隐藏接肢组织，进局由姿态回调展开到真实位置
      R.s[p3] = 0.0001;
      R.s[p3 + 1] = 0.0001;
      R.s[p3 + 2] = 0.0001;
    }
  };
  const playN = (R, clip, time, isLoop) => {
    if (clip) playClip(R, clip, time, isLoop, N0);
    if (tdExtra > 0) resetExtra(R);
  };
  // 一次性动作按状态时长铺满整段：片段时间 = p × 片段时长。
  // 写死秒数的话，状态比片段短就会播不完、定在末帧，看着像卡住再弹回去。
  const once = (R, clip, p) =>
      clip && playN(R, clip, Math.max(0, Math.min(1, p)) * (clip.dur || 1), false),
    loop = (R, clip, t) => clip && playN(R, clip, t, true),
    // 按"已经过了多少秒"播一次性动作：急停/转向/表情这三类是引擎按真实秒数驱动的，
    // 用 p 的话会被状态的时长拉伸，动作就不是原速了。超过片长就停在末帧。
    hold = (R, clip, t) => clip && playN(R, clip, Math.min(clip.dur || 1, Math.max(0, t)), false),
    playByName = (R, key, t, isLoop = true) => {
      const c = A[key];
      if (!c) return false;
      playN(R, c, t, isLoop);
      return true;
    };

  const specialPose = getSpecialPose(id),
    resetPose = (R, t) => {
      if (A.idle) playN(R, A.idle, t ?? 0, t != null);
      else {
        R.t.fill(0);
        R.s.fill(1);
        for (let j = 0; j < N; j++) {
          R.q[j * 4] = 0;
          R.q[j * 4 + 1] = 0;
          R.q[j * 4 + 2] = 0;
          R.q[j * 4 + 3] = 1;
        }
        if (tdExtra > 0) resetExtra(R);
      }
    },
    // 姿态回调的第 6 个参数。早先只传 playByName（函数），而丑黄蛤蟆那套动作是按
    // 「一个带 pick/once/loop/hold 的工具对象」写的（h.pick(...) / h.once(...)）。
    // 这里做成「既能当函数调用、又挂着四个方法」：老写法的 playByName(R, key, t) 照旧，
    // 新写法 h.pick(...) 也能用，两边都不用改。对象只建一次，不进每帧热路径。
    poseH = Object.assign((R, key, t, isLoop = true) => playByName(R, key, t, isLoop), {
      pick,
      once,
      loop,
      hold,
    });

  const animate = (R, I, out) => {
    const st = I.anim;
    out.glow = 1;
    // 这一帧实际选了哪段（?dbg=1 时 herocheck 读它验档位）。没标到的分支留 null。
    I.clip = null;
    if (st === 'dead') {
      const c = pick('die');
      if (c) playN(R, c, Math.min(c.dur || 1, I.t), false);
      I.clip = 'die';
      out.glow = Math.max(0.15, 1 - I.t * 1.2);
      specialPose?.always?.(R, I, out, rig);
      return;
    }
    // 滞空：被打飞腾空那段，循环着放
    if (st === 'airborne') {
      loop(R, pick('air', 'spin', 'stun'), I.time);
      I.clip = 'air';
      out.glow = 1.2;
      specialPose?.always?.(R, I, out, rig);
      return;
    }
    // 眩晕 / 受击
    if (st === 'stunned' || st === 'hit' || st === 'hurt') {
      loop(R, pick('stun', 'spin'), I.time);
      I.clip = 'stun';
      specialPose?.always?.(R, I, out, rig);
      return;
    }
    // 滚动 / 失控
    if (st === 'roll' || st === 'spin') {
      loop(R, pick('spin', 'accelL', 'walk'), I.time);
      I.clip = 'spin';
      out.glow = 2.2;
      specialPose?.always?.(R, I, out, rig);
      return;
    }
    // 角色专属全身动作覆盖（如小肥石做俯卧撑练功、电光独龙钻地态播编辑器内置钻地动画）
    if (specialPose?.override?.(R, I, out, rig, resetPose, poseH)) {
      specialPose.post?.(R, I, out, rig);
      return;
    }
    const finish = () => {
      specialPose?.post?.(R, I, out, rig);
    };
    if (st === 'attack') {
      const c = specialPose?.pickAttackClip?.(I, pick) || pick('attack', 'attackL', 'attackR');
      once(R, c, I.p);
      out.glow = 1 + 1.2 * Math.sin(Math.min(1, I.p) * Math.PI);
      finish();
      return;
    }
    if (st === 'attack2') {
      const c = specialPose?.pickAttackClip?.(I, pick) || pick('attackR', 'attack', 'attackL');
      once(R, c, I.p);
      out.glow = 1 + 1.2 * Math.sin(Math.min(1, I.p) * Math.PI);
      finish();
      return;
    }
    if (st === 'cast_s1') {
      // 角色专属施法姿态（蛤蟆甩舌要自己按「前摇进度」截 attack 的 0~2.3 帧）
      if (specialPose?.castS1?.(R, I, out, rig, poseH)) {
        finish();
        return;
      }
      const c1 = specialPose?.pickCastClip?.(I, pick) || pick('attackL', 'attack', 'attackR');
      once(R, c1, I.p);
      out.glow = 1 + 1.6 * Math.sin(Math.min(1, I.p) * Math.PI);
      finish();
      return;
    }
    if (st === 'cast_s2') {
      once(R, pick('attackR', 'attack', 'attackL'), I.p);
      out.glow = 1 + 1.6 * Math.sin(Math.min(1, I.p) * Math.PI);
      finish();
      return;
    }
    if (I.mode & 4) {
      loop(R, pick('cheer', 'idle'), I.time);
      out.glow = 1.65 + 0.35 * Math.sin(I.time * 4);
      finish();
      return;
    }
    if (st === 'leap') {
      if (specialPose?.leap?.(R, I, out, rig, poseH)) {
        finish();
        return;
      }
      once(R, pick('air', 'attackR', 'attack'), I.p);
      out.glow = 1.6 + 0.8 * Math.min(1, I.p);
      finish();
      return;
    }
    if (st === 'cast_ult') {
      once(R, pick('chant', 'attack'), I.p);
      out.glow = 1 + 2 * Math.sin(Math.min(1, I.p) * Math.PI);
      finish();
      return;
    }
    if (st === 'channel') {
      loop(R, pick('chant', 'attack'), I.time);
      out.glow = 1.5 + 0.4 * Math.sin(I.time * 6);
      finish();
      return;
    }
    // 表情：嘲讽 / 笑话 / 跳舞 / 庆祝。引擎给的是真实秒数，按原速放完停在末帧
    if (st.startsWith('emote_')) {
      hold(R, pick(st.slice(6), 'taunt', 'joke'), I.t);
      I.clip = st;
      out.glow = 1.3;
      finish();
      return;
    }
    // 胜利庆祝：循环跳到对局结束
    if (st === 'cheer') {
      loop(R, pick('cheer', 'dance'), I.time);
      I.clip = 'cheer';
      out.glow = 1.6;
      finish();
      return;
    }
    // 复活：复活那一下的起身动作，放完接待机
    if (st === 'revive') {
      once(R, pick('revive', 'cheer'), I.p);
      I.clip = 'revive';
      finish();
      return;
    }
    if (st === 'stop') {
      once(R, pick('stop', 'stun'), I.p);
      I.clip = 'stop';
      finish();
      return;
    }
    if (st === 'turnL' || st === 'turnR') {
      once(R, pick(st, 'stop', 'walk'), I.p);
      I.clip = st;
      finish();
      return;
    }
    if (st === 'move' || st === 'run') {
      // 左拐 / 右拐：移动中航向转得快，就先播转向动作（按真实秒数推进）。
      // 只占开头一小段 —— 这批转向片段有 1.2 秒，整段播完人还在往前走，会看着像在原地打转。
      if (I.turn) {
        const k = I.turn > 0 ? 'turnL' : 'turnR',
          c = pick(k, 'stop', 'walk');
        if (c && I.turnT < Math.min(c.dur || 1, 0.45)) {
          (hold(R, c, I.turnT), (I.clip = k));
          finish();
          return;
        }
      }
      // 常规行走一律用"小加速"；只有被减速效果影响时才用"行走"（新包拆出来的真行走）
      // 角色专属移动片段可覆盖（例如电光独龙地面行走用 walk，潜地游走才用 accelL）
      const customMove = specialPose?.pickMoveClip?.(I, pick);
      if (customMove) {
        (loop(R, customMove.clip, I.time), (I.clip = customMove.key));
        finish();
        return;
      }
      const k = I.slow
          ? 'walk'
          : I.tier >= 2
            ? 'accelL'
            : I.tier >= 1
              ? 'accelM'
              : 'accelS',
        c = pick(k, 'accelS', 'walk');
      (loop(R, c, I.time), (I.clip = k));
      finish();
      return;
    }
    // 急停：从走到停的那一下播一次，播完（或超过片长）就回待机。
    // 同样只取开头一小段 —— 每次松手都甩一整套 1.2 秒的刹车动作太吵。
    if (I.stopT >= 0) {
      const c = pick('stop', 'stun');
      if (c && I.stopT < Math.min(c.dur || 1, 0.6)) {
        (hold(R, c, I.stopT), (I.clip = 'stop'));
        finish();
        return;
      }
    }
    if (I.mode & 16) {
      loop(R, pick('chant', 'taunt', 'idle'), I.time);
      out.glow = 1.45 + 0.35 * Math.sin(I.time * 6);
      finish();
      return;
    }
    // 待机：新包已经带上真正的待机片段（3.6 秒环视），直接循环。
    // 万一老包没有 idle，这里就停在绑定姿势。
    const idleClip = specialPose?.pickIdleClip?.(I, pick) || A.idle;
    if (idleClip) loop(R, idleClip, I.time + (I.seed ?? 0) * 3);
    out.glow = 1 + 0.1 * Math.sin(I.time * 2);
    finish();
  };

  // 28 个角色模型的人体部位挂点标定（绑定到真实骨骼索引，随动作实时摆动）：
  // head: 头部；handL / handR: 左/右手掌（或前爪/钳口/磁极）；legL / legR: 左/右腿脚（或滚轮）
  const KART_JOINTS = {
    bear: { head: 47, handL: 55, handR: 68, legL: 159, legR: 157 },
    bighead: { head: 25, handL: 68, handR: 72, legL: 64, legR: 65 },
    blackcat: { head: 7, handL: 12, handR: 20, legL: 27, legR: 30 },
    boxman: { head: 32, handL: 292, handR: 166, legL: 233, legR: 107 },
    boxtree: { head: 156, handL: 57, handR: 162, legL: 12, legR: 7 },
    coconut: { head: 54, handL: 68, handR: 69, legL: 77, legR: 78 },
    cow: { head: 137, handL: 127, handR: 135, legL: 14, legR: 50 },
    doll: { head: 29, handL: 141, handR: 107, legL: 186, legR: 163 },
    dungbeetle: { head: 45, handL: 97, handR: 112, legL: 127, legR: 142 },
    frog: { head: 19, handL: 45, handR: 27, legL: 94, legR: 70 },
    girlhead: { head: 19, handL: 109, handR: 116, legL: 101, legR: 102 },
    horseman: { head: 45, handL: 61, handR: 130, legL: 201, legR: 249 },
    kangaroo: { head: 45, handL: 55, handR: 80, legL: 19, legR: 12 },
    maggot: { head: 22, handL: 18, handR: 16, legL: 12, legR: 9 },
    magnet: { head: 70, handL: 86, handR: 91, legL: 14, legR: 18 },
    mannequin: { head: 12, handL: 24, handR: 17, legL: 61, legR: 40 },
    monkey: { head: 141, handL: 193, handR: 214, legL: 32, legR: 48 },
    mushroom: { head: 9, handL: 34, handR: 37, legL: 39, legR: 44 },
    panda: { head: 49, handL: 55, handR: 68, legL: 159, legR: 157 },
    paperboy: { head: 77, handL: 51, handR: 67, legL: 10, legR: 20 },
    scallion: { head: 34, handL: 30, handR: 33, legL: 89, legR: 87 },
    skeleton: { head: 79, handL: 103, handR: 87, legL: 139, legR: 117 },
    slime: { head: 14, handL: 18, handR: 23, legL: 28, legR: 25 },
    spincursor: { head: 27, handL: 67, handR: 74, legL: 81, legR: 99 },
    stagbeetle: { head: 33, handL: 62, handR: 69, legL: 114, legR: 131 },
    stone: { head: 8, handL: 47, handR: 116, legL: 180, legR: 186 },
    thunderdragon: { head: 3, handL: 75, handR: 85, legL: 109, legR: 119 },
    tiandongbao: { head: 42, handL: 53, handR: 55, legL: 5, legR: 70 },
    wooddoll: { head: 36, handL: 68, handR: 60, legL: 90, legR: 79 },
  };
  // 挂点：优先绑到对应真实骨骼；若骨骼越界则回退到根骨比例坐标
  const at = (y, z = 0, x = 0) => ({ joint: rootJ, x: rawW * x, y: rawH * y, z: rawH * z });
  const kj = KART_JOINTS[id];
  const atJ = (j, fbY, fbZ = 0, fbX = 0, oy = 0) =>
    j !== void 0 && j >= 0 && j < N ? { joint: j, x: 0, y: oy, z: 0 } : at(fbY, fbZ, fbX);
  // 立绘取景：正式英雄那套 fB 是按人形身高调的（bust 特写），套到这些奇形怪状的角色上
  // 会直接怼到脸上。这里改成"整只入画"：相机距离按模型自己的最大尺寸算，视点压在腰/胸。
  // fov 24° → 距离 D 处可见高度 ≈ 0.425D，留 10% 余量就是 2.6×最大尺寸。
  const wh = rawH * k,
    ww = rawW * k,
    // 越扁的模型（蛤蟆/椰子球）视觉重心越靠下，视点要跟着压低，不然上方一片空白
    wide = Math.min(1, Math.max(0, ww / Math.max(0.01, wh) - 1));
  const portrait = {
    dist: 2.63 * Math.max(wh, ww),
    drop: wh * (0.45 + 0.12 * wide), // head 挂点在头顶附近
    yaw: -16,
    x: 0,
    anim: 'idle',
    p: 0,
  };
  const handR = atJ(kj?.handR, 0.5, 0.18, -0.32),
    handL = atJ(kj?.handL, 0.5, 0.18, 0.32),
    legR = atJ(kj?.legR, 0.14, 0, -0.22),
    legL = atJ(kj?.legL, 0.14, 0, 0.22);
  return {
    key: opts.key ?? `hero:${id}`,
    geometry,
    shellGeometry,
    shellAlpha,
    rig,
    map,
    // 图集是 sRGB 编码的（glTF baseColorTexture 就是这么定义的），顶点色是线性的，
    // 所以片元里要把贴图转一次线性，否则会比以前的顶点色版亮一截
    mapSRGB: map ? 1 : 0,
    // 原版这批是平涂卡通，不要硬边高光（见上面 rawMesh 的注释）
    specular: id === 'slime' ? 0.45 : GLOSSY ? void 0 : 0,
    height: opts.height ?? 3.05 / k,
    radius: Math.min(rawW * 0.42, 1.15),
    scale: 1,
    stride: 3.0,
    triangles: t.triangleCount,
    portrait,
    attach: {
      head: atJ(kj?.head, 0.92, 0, 0, id === 'slime' ? 0.22 : 0.08),
      chest: at(0.58),
      handR,
      handL,
      legR,
      legL,
      weapon:
        id === 'paperboy' && N > 133
          ? { joint: 133, x: 0, y: 0, z: 0.24 }
          : id === 'spincursor' && N > 32
            ? { joint: 32, x: 0.14, y: 0, z: 0 }
            : id === 'monkey' && N > 223
              ? { joint: 223, x: 0, y: 0.56, z: 0 }
              : handR.joint !== rootJ
                ? { joint: handR.joint, x: 0, y: 0, z: 0.1 }
                : at(0.5, 0.28),
      muzzle:
        id === 'paperboy' && N > 133
          ? { joint: 133, x: 0, y: 0, z: 0.38 }
          : id === 'spincursor' && N > 32
            ? { joint: 32, x: 0.44, y: 0, z: 0 }
            : id === 'monkey' && N > 223
              ? { joint: 223, x: 0, y: 1.32, z: 0 }
              : handR.joint !== rootJ
                ? { joint: handR.joint, x: 0, y: 0, z: 0.16 }
                : at(0.5, 0.34),
      // 蛤蟆背上那串毒包：二技能/大招期间在这些位置长出会鼓动的脓疱。
      // 全部挂在躯干骨（joint 2）上，跟身体一起晃，不会在蹦跳时飘走。
      ...(id === 'frog' && N > 2
        ? {
            frog_boil_core: { joint: 2, x: 0, y: 0.56, z: -0.05 },
            frog_boil_center: { joint: 2, x: 0, y: 0.94, z: -0.08 },
            frog_boil_0: { joint: 2, x: 0.0, y: 0.955, z: -0.072 },
            frog_boil_1: { joint: 2, x: -0.256, y: 0.875, z: 0.16 },
            frog_boil_2: { joint: 2, x: 0.256, y: 0.885, z: 0.16 },
            frog_boil_3: { joint: 2, x: -0.32, y: 0.942, z: -0.155 },
            frog_boil_4: { joint: 2, x: 0.32, y: 0.932, z: -0.155 },
            frog_boil_5: { joint: 2, x: 0.0, y: 0.848, z: -0.312 },
          }
        : null),
    },
    blend:
      id === 'spincursor'
        ? (from, to) =>
            to === 'attack' || to === 'attack2' || to === 'cast_s1' || to === 'cast_ult' || to === 'channel'
              ? 0.045
              : from === 'attack' || from === 'attack2' || from === 'cast_s1' || from === 'cast_ult'
                ? 0.08
                : 0.13
        : id === 'monkey'
          ? (from, to) =>
              to === 'attack' || to === 'attack2' || to === 'cast_s2' || to === 'cast_ult'
                ? 0.05
                : from === 'attack' || from === 'attack2' || from === 'cast_s2' || from === 'cast_ult'
                  ? 0.06
                  : 0.13
          : () => 0.14,
    animate,
    // 某段动作的原始时长（秒）。表情按钮要按原速播完，得知道播多久。
    animDur: (name) => A[name]?.dur ?? 0,
  };
}

// 小兵 / 防御塔 / 主水晶也用同一套 kart 数据块，只是 key 和声明身高由调用方给。
export function kartModelDef(id, opts = {}) {
  return kartDef(id, opts);
}

// 表情按钮用：这个外观的某个动作有多长。没有模型/没有该动作就返回 0。
export function kartAnimDur(id, name) {
  const d = DATA.get(id);
  return (d && d.anim && d.anim[name] && d.anim[name].dur) || 0;
}

const DATA_INFLIGHT = new Map();
const PRELOAD_INFLIGHT = new Map();

// 加载并登记。返回 true 表示现在就能用。
// 拉一个 .bin（+ 同名贴图）进 DATA，不登记模型 —— 英雄和小兵/建筑共用这一步。
async function loadKartData(id) {
  if (DATA.has(id)) return DATA.get(id);
  if (DATA_INFLIGHT.has(id)) return DATA_INFLIGHT.get(id);
  const task = (async () => {
    // dist/ 下是 kart/xxx.bin；modular/ 开发入口下要往上一级找；同时兜底根路径 /kart/
    for (const p of [`kart/${id}.bin`, `/kart/${id}.bin`, `../kart/${id}.bin`, `../dist/kart/${id}.bin`]) {
      try {
        const r = await fetch(p);
        if (!r.ok) continue;
        const d = kartDecode(await r.arrayBuffer());
        // 贴图图集是同目录的同名 .webp（原来是 .png，转 webp 后省掉八成体积；
        // 尺寸必须和 .bin 里记的 texW/texH 一致，否则 texStorage2D 那张图永远上不去）
        if (d.tex && d.tex.w > 0) d.texUrl = p.replace(/\.bin$/, '.webp');
        DATA.set(id, d);
        return d;
      } catch {}
    }
    return null;
  })().finally(() => {
    DATA_INFLIGHT.delete(id);
  });
  DATA_INFLIGHT.set(id, task);
  return task;
}

export async function preloadKart(id) {
  if (!id || !BY_ID.has(id)) return false;
  if (DATA.has(id) && Zw(`hero:${id}`)) {
    if (id === 'doll' && !(DATA.has('wooddoll') && Zw('hero:wooddoll'))) await preloadKart('wooddoll');
    if (id === 'panda' && !(DATA.has('bear') && Zw('hero:bear'))) await preloadKart('bear');
    return true;
  }
  if (PRELOAD_INFLIGHT.has(id)) return PRELOAD_INFLIGHT.get(id);
  const task = (async () => {
    const d = await loadKartData(id);
    if (!d) {
      console.warn('角色模型加载失败', id);
      return false;
    }
    registerModel(`hero:${id}`, () => kartDef(id));
    // 娃娃组装员的召唤物使用木娃娃模型，进对局/预览时同步预加载木娃娃
    if (id === 'doll' && !(DATA.has('wooddoll') && Zw('hero:wooddoll'))) await preloadKart('wooddoll');
    // 熊猫警官大招召唤狗熊警官，进对局/预览时同步预加载狗熊模型
    if (id === 'panda' && !(DATA.has('bear') && Zw('hero:bear'))) await preloadKart('bear');
    return true;
  })().finally(() => {
    PRELOAD_INFLIGHT.delete(id);
  });
  PRELOAD_INFLIGHT.set(id, task);
  return task;
}

// 小兵 / 防御塔 / 主水晶：同一个 .bin 流程，但登记到自定义 key，并可指定渲染身高。
export async function preloadKartAs(id, opts = {}) {
  const d = await loadKartData(id);
  if (!d) {
    console.warn('单位模型加载失败', id);
    return false;
  }
  const key = opts.key || `kart:${id}`;
  registerModel(
    key,
    () => {
      const def = kartModelDef(id, opts);
      opts.defHook?.(def, { anim: d.anim, playClip });
      return def;
    },
    !!opts.override,
  );
  return true;
}

export function kartReady(id) {
  return DATA.has(id) && Zw(`hero:${id}`);
}

// ── 展示层（头像 / 立绘 / 名牌）──────────────────────────────
// 只有真人玩家会带皮，AI 不会。所以"这个英雄该显示成什么外观"只用一个全局变量就够了，
// 不用把 skin 顺着阵容、战绩表、结算数据一层层传下去。
let playerSkin = null;
export function setPlayerSkin(id) {
  playerSkin = id && BY_ID.has(id) ? id : null;
  return playerSkin;
}
export function getPlayerSkin() {
  return playerSkin;
}
// heroId + 是不是玩家 → 展示用的外观 id（玩家手选皮优先，其次原生原版模型）
export function lookId(heroId, isPlayer) {
  return (isPlayer && playerSkin) || heroKartId(heroId) || heroId;
}

const PAL = new Map();
const s2hex = (v) => {
  const s = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  return Math.round(Math.min(1, Math.max(0, s)) * 255);
};
const hx = (r, g, b) =>
  '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

// 从模型自己的顶点色里取一套配色（立绘底板、轮廓光、名牌渐变用）。
// 这些模型基本是单色系（黄蛤蟆/橙纸箱/白熊猫），按亮度加权平均就够准。
export function kartPalette(id) {
  const hit = PAL.get(id);
  if (hit) return hit;
  const d = DATA.get(id);
  if (!d) return null;
  const C = d.mesh.col;
  let r = 0,
    g = 0,
    b = 0,
    w = 0;
  for (let i = 0; i < C.length; i += 3) {
    // 亮的顶点权重大：深色描边/阴影不该把代表色压黑
    const k = 0.12 + (0.2126 * C[i] + 0.7152 * C[i + 1] + 0.0722 * C[i + 2]) * 2.4;
    r += C[i] * k;
    g += C[i + 1] * k;
    b += C[i + 2] * k;
    w += k;
  }
  if (!(w > 0)) return null;
  const R = s2hex(r / w),
    G = s2hex(g / w),
    B = s2hex(b / w);
  const p = {
    primary: hx(R, G, B),
    secondary: hx(R * 0.4, G * 0.4, B * 0.5),
    accent: hx(R * 1.2 + 22, G * 1.12 + 16, B * 1.06 + 10),
    glow: hx(R * 1.25 + 46, G * 1.25 + 46, B * 1.2 + 54),
  };
  PAL.set(id, p);
  return p;
}
