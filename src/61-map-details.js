// 61-map-details.js — 野猪城立体地图细节丰富模块
// 涵盖：路标/锻铁提灯/里程碑、防御塔前哨军需与盾牌栅栏、河道破木舢板/木栈码头/涉水垫脚石、
// 双方高地补给推车/盾牌架/城墙角楼烽火台、野区猎人晾肉架/篝火铁锅/獠牙石堆、
// 外围峡谷瞭望哨塔/悬崖木栈道/古獠牙巨石阵，以及西北瀑布动态旋转木水车与高空盘旋峡谷飞鸟。
import { Ji, Sn } from "./07-three-3.js";
import { ke } from "./14-three-7.js";
import { Be, Fn, Ht, Pt, gs, li, yt } from "./21-core-4.js";
import { Ts, ae, d3, gn, vr } from "./22-render-6.js";
import { Oo, bf, ef, j_, xs } from "./24-render-8.js";

// 通用野猪城暖朴色调板
const PAL = {
  wood0: yt(0x452d1b),
  wood1: yt(0x7a5435),
  wood2: yt(0x9b7148),
  plank: yt(0x88613d),
  iron0: yt(0x24282e),
  iron1: yt(0x4a525c),
  bronze0: yt(0x745026),
  bronze1: yt(0xd4a95d),
  stone0: Pt(Oo, xs, 0.28),
  stone1: xs,
  stoneHi: Pt(xs, ef, 0.36),
  moss: yt(0x4a6b35),
  tusk0: yt(0xb5a482),
  tusk1: yt(0xf0e4c8),
  sack0: yt(0x98825d),
  sack1: yt(0xc7b189),
  rope: yt(0xb69562),
  amber: yt(0xffc75c),
  ember: yt(0xff6b2b),
  meat0: yt(0x6e2a22),
  meat1: yt(0x9c4632),
  herb: yt(0x436e38),
  bird0: yt(0x242126),
  bird1: yt(0x3a353d),
};

// ── 工具：添加带旋转的小方木/箱体 ────────────────────────────────────────
function addBox(g, cx, cy, cz, sx, sy, sz, cTop, cBot, seed = 1, bump = 0.04) {
  Ts(g, cx, cy, cz, sx, sy, sz, {
    detail: 0,
    bump,
    seed,
    bottom: cBot,
    top: cTop,
    flat: !0,
  });
}

// ── 1) 十字路口野猪城木牌路标 ──────────────────────────────────────────
function buildSignpost() {
  const g = new Be();
  // 石块压脚基座
  addBox(g, 0, 0.14, 0, 0.34, 0.2, 0.34, Pt(PAL.stone1, PAL.moss, 0.3), PAL.stone0, 101, 0.12);
  addBox(g, 0.18, 0.09, -0.1, 0.18, 0.14, 0.18, PAL.stoneHi, PAL.stone0, 102, 0.14);
  // 略微倾斜的粗原木立柱
  gn(
    g,
    [
      [0, -0.05, 0, 0.11],
      [0.02, 0.9, 0.01, 0.095],
      [0.04, 1.88, -0.01, 0.082],
    ],
    { sides: 6, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
  );
  // 铁箍加固圈
  for (const h of [0.42, 1.54]) {
    gn(
      g,
      [
        [0.01, h - 0.03, 0, 0.108],
        [0.01, h + 0.03, 0, 0.108],
      ],
      { sides: 6, c0: PAL.iron0, c1: PAL.iron1 },
    );
  }
  // 上方指路木牌（朝 +x 偏上）
  addBox(g, 0.32, 1.62, 0.04, 0.44, 0.13, 0.045, PAL.wood2, PAL.wood0, 103, 0.03);
  gn(
    g,
    [
      [0.72, 1.62, 0.04, 0.13],
      [0.92, 1.62, 0.04, 0.01],
    ],
    { sides: 4, c0: PAL.wood1, c1: PAL.wood2, cap: !0 },
  );
  // 下方反向木牌（朝 -z 偏斜）
  addBox(g, -0.03, 1.32, -0.28, 0.045, 0.12, 0.38, PAL.plank, PAL.wood0, 104, 0.03);
  gn(
    g,
    [
      [-0.03, 1.32, -0.62, 0.12],
      [-0.03, 1.32, -0.82, 0.01],
    ],
    { sides: 4, c0: PAL.wood1, c1: PAL.wood2, cap: !0 },
  );
  // 柱顶野猪小獠牙装饰
  for (const s of [-1, 1]) {
    gn(
      g,
      [
        [0.04, 1.84, s * 0.06, 0.03],
        [0.09, 1.94, s * 0.16, 0.02],
        [0.07, 2.04, s * 0.18, 0.006],
      ],
      { sides: 5, c0: PAL.tusk0, c1: PAL.tusk1, cap: !0 },
    );
  }
  return g.build();
}

// ── 2) 路边锻铁鹅颈暖光提灯柱 ──────────────────────────────────────────
function buildIronLanternPost() {
  const g = new Be();
  // 八角切石底座
  j_(g, 0, 0.18, 0, 0.38, 0.24, 0.38, Pt(PAL.stone1, PAL.moss, 0.25), PAL.stone0);
  // 锻铁立杆与弯曲鹅颈悬臂
  gn(
    g,
    [
      [0, 0.18, 0, 0.068],
      [0, 1.35, 0, 0.052],
      [0.04, 2.1, 0, 0.044],
      [0.24, 2.36, 0, 0.038],
      [0.54, 2.28, 0, 0.032],
    ],
    { sides: 6, c0: PAL.iron0, c1: PAL.iron1, cap: !0 },
  );
  // 铁链垂钩
  gn(
    g,
    [
      [0.54, 2.26, 0, 0.018],
      [0.54, 2.02, 0, 0.016],
    ],
    { sides: 5, c0: PAL.iron0, c1: PAL.iron1 },
  );
  // 提灯铁顶盖
  gn(
    g,
    [
      [0.54, 1.94, 0, 0.17],
      [0.54, 2.09, 0, 0.02],
    ],
    { sides: 6, c0: PAL.iron0, c1: PAL.iron1, cap: !0 },
  );
  // 暖光灯芯（仅微弱自发光，不洒地光斑）
  Ts(g, 0.54, 1.82, 0, 0.11, 0.14, 0.11, {
    detail: 0,
    bump: 0.02,
    seed: 112,
    bottom: PAL.ember,
    top: PAL.amber,
    glow: 0.85,
  });
  // 提灯底托
  addBox(g, 0.54, 1.66, 0, 0.13, 0.04, 0.13, PAL.iron1, PAL.iron0, 113, 0.02);
  return g.build();
}

// ── 3) 苔藓古石里程碑 ──────────────────────────────────────────────────
function buildMilestone() {
  const g = new Be();
  // 扁平垫石
  addBox(g, 0, 0.07, 0, 0.44, 0.12, 0.34, PAL.stone0, PAL.stone0, 121, 0.12);
  // 碑身
  gn(
    g,
    [
      [0, 0.06, 0, 0.32],
      [0, 0.62, 0, 0.28],
      [0, 1.02, 0, 0.21],
    ],
    { sides: 5, c0: PAL.stone0, c1: PAL.stoneHi, cap: !0 },
  );
  // 碑顶青苔帽
  Ts(g, 0.02, 1.04, 0, 0.22, 0.09, 0.19, {
    detail: 0,
    bump: 0.14,
    seed: 122,
    bottom: PAL.stone1,
    top: PAL.moss,
    flat: !0,
  });
  // 碑面镶嵌的微型古铜猪徽条
  addBox(g, 0.21, 0.62, 0, 0.04, 0.18, 0.12, PAL.bronze1, PAL.bronze0, 123, 0.02);
  return g.build();
}

// ── 4) 防御塔/高地武器架（长矛 + 战斧 + 阵营小旗带）────────────────────
function buildWeaponRack(team) {
  const g = new Be(),
    cloth = d3[team]?.cloth || PAL.amber;
  // 左右 A 字木支架
  for (const s of [-1, 1]) {
    const x = s * 0.66;
    gn(
      g,
      [
        [x, -0.04, -0.28, 0.052],
        [x, 0.65, -0.1, 0.046],
        [x, 1.24, 0, 0.042],
      ],
      { sides: 5, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
    );
    gn(
      g,
      [
        [x, -0.04, 0.28, 0.052],
        [x, 0.65, 0.1, 0.046],
        [x, 1.24, 0, 0.042],
      ],
      { sides: 5, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
    );
  }
  // 上下两道横撑
  for (const h of [0.36, 1.02]) {
    gn(
      g,
      [
        [-0.78, h, 0, 0.045],
        [0.78, h, 0, 0.045],
      ],
      { sides: 5, c0: PAL.wood0, c1: PAL.wood2, cap: !0 },
    );
  }
  // 三杆斜靠的长矛
  for (const [sx, tilt, hTop] of [
    [-0.36, 0.08, 1.82],
    [-0.04, -0.04, 1.94],
    [0.24, 0.05, 1.76],
  ]) {
    gn(
      g,
      [
        [sx, -0.02, 0.14, 0.025],
        [sx + tilt, hTop - 0.28, -0.04, 0.022],
      ],
      { sides: 5, c0: PAL.wood1, c1: PAL.wood2, cap: !0 },
    );
    // 铁矛尖
    gn(
      g,
      [
        [sx + tilt * 1.0, hTop - 0.28, -0.04, 0.052],
        [sx + tilt * 1.12, hTop + 0.04, -0.06, 0.008],
      ],
      { sides: 4, c0: PAL.iron1, c1: PAL.stoneHi, cap: !0 },
    );
    // 矛颈阵营布带
    addBox(g, sx + tilt * 0.92, hTop - 0.34, -0.02, 0.05, 0.1, 0.04, cloth, Ht(cloth, 0.65), 140, 0.02);
  }
  // 右侧一把厚重野猪双刃斧
  gn(
    g,
    [
      [0.48, 0.02, 0.12, 0.032],
      [0.44, 1.38, -0.04, 0.028],
    ],
    { sides: 5, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
  );
  addBox(g, 0.44, 1.24, -0.04, 0.22, 0.16, 0.04, PAL.iron1, PAL.iron0, 141, 0.04);
  return g.build();
}

// ── 5) 军需补给箱堆（木货箱 + 倾斜酒桶 + 谷物麻袋）──────────────────────
function buildSupplyStack() {
  const g = new Be();
  // 大方木箱
  addBox(g, -0.26, 0.3, -0.1, 0.4, 0.34, 0.4, PAL.wood2, PAL.wood0, 151, 0.03);
  // 铁包边条
  addBox(g, -0.26, 0.3, -0.1, 0.42, 0.06, 0.42, PAL.iron1, PAL.iron0, 152, 0.02);
  // 叠在上面的小箱子
  addBox(g, -0.32, 0.78, -0.16, 0.26, 0.22, 0.26, PAL.plank, PAL.wood0, 153, 0.03);
  // 旁边的立式铁箍酒桶
  gn(
    g,
    [
      [0.36, -0.03, 0.14, 0.24],
      [0.36, 0.32, 0.14, 0.3],
      [0.36, 0.68, 0.14, 0.24],
    ],
    { sides: 8, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
  );
  for (const h of [0.16, 0.52]) {
    gn(
      g,
      [
        [0.36, h - 0.025, 0.14, 0.295],
        [0.36, h + 0.025, 0.14, 0.295],
      ],
      { sides: 8, c0: PAL.iron0, c1: PAL.iron1 },
    );
  }
  // 靠在箱前的两个饱满谷物麻袋
  Ts(g, 0.06, 0.2, 0.44, 0.28, 0.22, 0.22, {
    detail: 1,
    bump: 0.12,
    seed: 154,
    bottom: PAL.sack0,
    top: PAL.sack1,
    flat: !0,
  });
  Ts(g, -0.34, 0.16, 0.46, 0.24, 0.18, 0.2, {
    detail: 1,
    bump: 0.12,
    seed: 155,
    bottom: PAL.sack0,
    top: PAL.sack1,
    flat: !0,
  });
  return g.build();
}

// ── 6) 塔侧原木拒马护栏（带阵营圆盾）───────────────────────────────────
function buildFieldBarricade(team) {
  const g = new Be(),
    cloth = d3[team]?.cloth || PAL.amber;
  // 两块压底挡石
  addBox(g, -0.58, 0.16, 0.06, 0.34, 0.2, 0.28, Pt(PAL.stone1, PAL.moss, 0.2), PAL.stone0, 161, 0.12);
  addBox(g, 0.58, 0.18, -0.04, 0.36, 0.22, 0.3, PAL.stone1, PAL.stone0, 162, 0.12);
  // 粗横木梁
  gn(
    g,
    [
      [-0.95, 0.42, 0, 0.11],
      [0.95, 0.42, 0, 0.11],
    ],
    { sides: 6, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
  );
  // 交叉削尖拒木桩
  for (const x of [-0.55, 0, 0.55]) {
    gn(
      g,
      [
        [x, -0.04, -0.32, 0.062],
        [x, 0.42, 0, 0.056],
        [x, 0.96, 0.34, 0.015],
      ],
      { sides: 5, c0: PAL.wood0, c1: PAL.wood2, cap: !0 },
    );
    gn(
      g,
      [
        [x, -0.04, 0.3, 0.058],
        [x, 0.42, 0, 0.052],
        [x, 0.88, -0.3, 0.015],
      ],
      { sides: 5, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
    );
  }
  // 挂在中间横梁前的阵营野猪铁边圆盾
  Ts(g, 0, 0.46, 0.16, 0.32, 0.32, 0.06, {
    detail: 1,
    bump: 0.03,
    seed: 163,
    bottom: Ht(cloth, 0.65),
    top: cloth,
    flat: !0,
  });
  Ts(g, 0, 0.46, 0.21, 0.1, 0.1, 0.05, {
    detail: 0,
    bump: 0.02,
    seed: 164,
    bottom: PAL.bronze0,
    top: PAL.bronze1,
  });
  return g.build();
}

// ── 7) 河道浅滩半沉破木舢板 ────────────────────────────────────────────
function buildRiverSkiff() {
  const g = new Be();
  // 船底龙骨与两舷弧形木壳（沿 x 轴长约 2.7m，宽约 1.0m，略微向一侧倾覆半沉）
  for (const s of [-1, 1]) {
    gn(
      g,
      [
        [-1.32, 0.18, s * 0.06, 0.09],
        [-0.75, 0.1, s * 0.44, 0.14],
        [0, 0.08, s * 0.52, 0.15],
        [0.75, 0.12, s * 0.42, 0.14],
        [1.3, 0.24, s * 0.06, 0.09],
      ],
      { sides: 6, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
    );
  }
  // 船底舱板
  addBox(g, 0, -0.02, 0, 1.05, 0.07, 0.42, PAL.wood0, PAL.wood0, 171, 0.04);
  // 两条船舱坐板
  for (const tx of [-0.42, 0.44]) {
    addBox(g, tx, 0.14, 0, 0.14, 0.045, 0.44, PAL.plank, PAL.wood0, 172, 0.03);
  }
  // 斜搭在船舷上的断桨
  gn(
    g,
    [
      [-0.65, 0.14, -0.18, 0.032],
      [0.45, 0.28, 0.36, 0.028],
      [0.92, 0.32, 0.62, 0.025],
    ],
    { sides: 5, c0: PAL.wood1, c1: PAL.wood2, cap: !0 },
  );
  addBox(g, 1.06, 0.33, 0.7, 0.22, 0.03, 0.11, PAL.wood2, PAL.wood0, 173, 0.02);
  // 舱内一只歪倒的铁箍运酒桶
  gn(
    g,
    [
      [-0.22, 0.24, -0.18, 0.2],
      [-0.02, 0.28, 0.02, 0.24],
      [0.18, 0.32, 0.22, 0.2],
    ],
    { sides: 7, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
  );
  return g.build();
}

// ── 8) 河岸简朴断木栈桥小码头 ──────────────────────────────────────────
function buildRiverJetty() {
  const g = new Be();
  // 4 根打入河泥的粗木桩（+z 朝向河心）
  for (const [px, pz, topY] of [
    [-0.68, 0.18, 0.72],
    [0.68, 0.18, 0.68],
    [-0.68, 1.48, 0.62],
    [0.68, 1.48, 0.78],
  ]) {
    gn(
      g,
      [
        [px, -0.65, pz, 0.125],
        [px, topY * 0.5, pz, 0.11],
        [px, topY, pz, 0.095],
      ],
      { sides: 6, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
    );
    // 桩头黑铁箍
    gn(
      g,
      [
        [px, topY - 0.12, pz, 0.106],
        [px, topY - 0.05, pz, 0.106],
      ],
      { sides: 6, c0: PAL.iron0, c1: PAL.iron1 },
    );
  }
  // 两侧纵梁
  for (const sx of [-0.58, 0.58]) {
    gn(
      g,
      [
        [sx, 0.26, -0.35, 0.07],
        [sx, 0.24, 1.68, 0.068],
      ],
      { sides: 5, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
    );
  }
  // 7 块参差错落的旧木踏板（有一块略歪，有沧桑感）
  for (let i = 0; i < 7; i++) {
    const pz = -0.18 + i * 0.29,
      jitter = ((i * 7) % 3 - 1) * 0.035;
    addBox(g, jitter, 0.34, pz, 0.78, 0.048, 0.115, i % 2 ? PAL.plank : PAL.wood2, PAL.wood0, 180 + i, 0.03);
  }
  // 码头角落盘起的粗麻绳圈
  gn(
    g,
    [
      [0.42, 0.38, 0.96, 0.16],
      [0.42, 0.48, 0.96, 0.15],
    ],
    { sides: 8, c0: PAL.rope, c1: PAL.sack1, cap: !0 },
  );
  // 最外侧高桩挂一只暖色小马灯
  Ts(g, 0.68, 0.88, 1.48, 0.09, 0.12, 0.09, {
    detail: 0,
    bump: 0.02,
    seed: 189,
    bottom: PAL.ember,
    top: PAL.amber,
    glow: 0.78,
  });
  gn(
    g,
    [
      [0.68, 0.99, 1.48, 0.13],
      [0.68, 1.11, 1.48, 0.015],
    ],
    { sides: 6, c0: PAL.iron0, c1: PAL.iron1, cap: !0 },
  );
  return g.build();
}

// ── 9) 河岸苔藓涉水垫脚石组 ────────────────────────────────────────────
function buildSteppingStones() {
  const g = new Be();
  const stones = [
    [-0.52, -0.02, -0.18, 0.38, 0.14, 0.32, 191],
    [0.06, 0.01, 0.14, 0.44, 0.15, 0.34, 192],
    [0.64, -0.03, -0.08, 0.34, 0.13, 0.3, 193],
    [0.24, -0.04, -0.46, 0.24, 0.11, 0.22, 194],
  ];
  for (const [x, y, z, rx, ry, rz, sd] of stones) {
    Ts(g, x, y, z, rx, ry, rz, {
      detail: 1,
      bump: 0.16,
      seed: sd,
      bottom: PAL.stone0,
      top: Pt(PAL.stoneHi, PAL.moss, 0.28),
      flat: !0,
    });
  }
  return g.build();
}

// ── 10) 高地双轮木制军需推车 ───────────────────────────────────────────
function buildSupplyCart(team) {
  const g = new Be(),
    cloth = d3[team]?.cloth || PAL.amber;
  // 车厢底板与四面挡板（车辕朝 +x）
  addBox(g, 0, 0.46, 0, 0.68, 0.07, 0.46, PAL.wood1, PAL.wood0, 201, 0.03);
  for (const s of [-1, 1]) {
    addBox(g, 0, 0.64, s * 0.44, 0.68, 0.18, 0.045, PAL.wood2, PAL.wood0, 202, 0.03);
    // 两侧木轮（带铁箍轮毂）
    gn(
      g,
      [
        [0, 0.4, s * 0.52, 0.38],
        [0, 0.4, s * 0.6, 0.38],
      ],
      { sides: 10, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
    );
    gn(
      g,
      [
        [0, 0.4, s * 0.51, 0.11],
        [0, 0.4, s * 0.63, 0.11],
      ],
      { sides: 6, c0: PAL.iron0, c1: PAL.iron1, cap: !0 },
    );
    // 前伸双车辕与落地支腿
    gn(
      g,
      [
        [0.58, 0.46, s * 0.3, 0.045],
        [1.22, 0.34, s * 0.34, 0.038],
      ],
      { sides: 5, c0: PAL.wood0, c1: PAL.wood2, cap: !0 },
    );
    gn(
      g,
      [
        [0.64, 0.44, s * 0.3, 0.04],
        [0.66, -0.02, s * 0.3, 0.036],
      ],
      { sides: 5, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
    );
  }
  addBox(g, -0.66, 0.64, 0, 0.045, 0.18, 0.44, PAL.wood2, PAL.wood0, 203, 0.03);
  addBox(g, 0.66, 0.6, 0, 0.045, 0.14, 0.44, PAL.wood2, PAL.wood0, 204, 0.03);
  // 车内装载：货箱 + 麻袋 + 盖着一角阵营帆布
  addBox(g, -0.22, 0.72, -0.1, 0.3, 0.24, 0.28, PAL.plank, PAL.wood0, 205, 0.03);
  Ts(g, 0.24, 0.68, 0.12, 0.28, 0.2, 0.24, {
    detail: 1,
    bump: 0.12,
    seed: 206,
    bottom: PAL.sack0,
    top: PAL.sack1,
    flat: !0,
  });
  addBox(g, -0.14, 0.96, -0.06, 0.34, 0.06, 0.3, cloth, Ht(cloth, 0.7), 207, 0.05);
  return g.build();
}

// ── 11) 双方高地城防圆盾展示架 ─────────────────────────────────────────
function buildShieldRack(team) {
  const g = new Be(),
    cloth = d3[team]?.cloth || PAL.amber;
  // 矮石条底座
  addBox(g, 0, 0.12, 0, 0.86, 0.14, 0.26, PAL.stoneHi, PAL.stone0, 211, 0.06);
  // 三面并排铁边阵营圆盾
  for (let i = -1; i <= 1; i++) {
    const sx = i * 0.54;
    gn(
      g,
      [
        [sx, 0.14, -0.08, 0.042],
        [sx, 0.94, -0.12, 0.038],
      ],
      { sides: 5, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
    );
    // 盾面
    Ts(g, sx, 0.56, 0.02, 0.28, 0.34, 0.06, {
      detail: 1,
      bump: 0.03,
      seed: 212 + i,
      bottom: Ht(cloth, 0.68),
      top: cloth,
      flat: !0,
    });
    // 盾心古铜铆钉
    Ts(g, sx, 0.56, 0.08, 0.09, 0.09, 0.04, {
      detail: 0,
      bump: 0.02,
      seed: 215 + i,
      bottom: PAL.bronze0,
      top: PAL.bronze1,
    });
  }
  return g.build();
}

// ── 12) 高地城墙顶角楼烽火台 ───────────────────────────────────────────
function buildWallWatchBeacon(team) {
  const g = new Be(),
    cloth = d3[team]?.cloth || PAL.amber;
  // 切石角座
  j_(g, 0, 0.36, 0, 0.88, 0.44, 0.88, PAL.stoneHi, PAL.stone0);
  // 四根锻铁支架托起火盆
  for (const [sx, sz] of [
    [-0.36, -0.36],
    [0.36, -0.36],
    [0.36, 0.36],
    [-0.36, 0.36],
  ]) {
    gn(
      g,
      [
        [sx, 0.4, sz, 0.055],
        [sx * 1.12, 1.18, sz * 1.12, 0.045],
      ],
      { sides: 5, c0: PAL.iron0, c1: PAL.iron1, cap: !0 },
    );
  }
  // 铁盆圈与炽热炭火芯
  gn(
    g,
    [
      [0, 1.02, 0, 0.44],
      [0, 1.24, 0, 0.54],
      [0, 1.32, 0, 0.48],
    ],
    { sides: 8, c0: PAL.iron0, c1: PAL.iron1, cap: !0 },
  );
  Ts(g, 0, 1.36, 0, 0.36, 0.24, 0.36, {
    detail: 1,
    bump: 0.24,
    seed: 221,
    bottom: PAL.ember,
    top: PAL.amber,
    glow: 0.92,
    flat: !0,
  });
  // 外侧一对小獠牙饰 + 垂下阵营短旗
  for (const s of [-1, 1]) {
    gn(
      g,
      [
        [0.42, 0.88, s * 0.34, 0.05],
        [0.64, 1.04, s * 0.44, 0.032],
        [0.58, 1.28, s * 0.42, 0.01],
      ],
      { sides: 5, c0: PAL.tusk0, c1: PAL.tusk1, cap: !0 },
    );
  }
  addBox(g, 0.46, 0.62, 0, 0.04, 0.36, 0.24, cloth, Ht(cloth, 0.65), 222, 0.04);
  return g.build();
}

// ── 13) 野区猎人晾晒木架（熏肉/草药束）─────────────────────────────────
function buildHunterRack() {
  const g = new Be();
  for (const s of [-1, 1]) {
    gn(
      g,
      [
        [s * 0.68, -0.05, 0.04, 0.068],
        [s * 0.62, 0.72, 0, 0.058],
        [s * 0.58, 1.44, -0.02, 0.05],
      ],
      { sides: 5, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
    );
  }
  // 横梁
  gn(
    g,
    [
      [-0.82, 1.32, -0.02, 0.052],
      [0.82, 1.32, -0.02, 0.052],
    ],
    { sides: 5, c0: PAL.wood0, c1: PAL.wood2, cap: !0 },
  );
  // 悬挂的熏肉腿与干草药捆
  for (const [hx, isHerb, len] of [
    [-0.34, !1, 0.46],
    [0.02, !0, 0.38],
    [0.34, !1, 0.42],
  ]) {
    gn(
      g,
      [
        [hx, 1.3, -0.02, 0.015],
        [hx, 1.3 - len * 0.42, -0.02, 0.014],
      ],
      { sides: 4, c0: PAL.rope, c1: PAL.rope },
    );
    Ts(g, hx, 1.3 - len * 0.72, -0.02, isHerb ? 0.1 : 0.13, len * 0.38, isHerb ? 0.1 : 0.11, {
      detail: 1,
      bump: 0.18,
      seed: 230 + Math.round(hx * 20),
      bottom: isHerb ? PAL.herb : PAL.meat0,
      top: isHerb ? PAL.moss : PAL.meat1,
      flat: !0,
    });
  }
  return g.build();
}

// ── 14) 野区篝火三脚铁锅灶 ─────────────────────────────────────────────
function buildCampPot() {
  const g = new Be();
  // 围成一圈的焦黑河石
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    Ts(g, Math.cos(a) * 0.44, 0.08, Math.sin(a) * 0.44, 0.16, 0.11, 0.14, {
      detail: 0,
      bump: 0.18,
      seed: 240 + i,
      bottom: PAL.stone0,
      top: PAL.stone1,
      flat: !0,
    });
  }
  // 灶心暗红余烬
  Ts(g, 0, 0.08, 0, 0.28, 0.09, 0.28, {
    detail: 0,
    bump: 0.16,
    seed: 248,
    bottom: PAL.iron0,
    top: PAL.ember,
    glow: 0.72,
    flat: !0,
  });
  // 三根交叉树枝吊架
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    gn(
      g,
      [
        [Math.cos(a) * 0.64, -0.04, Math.sin(a) * 0.64, 0.044],
        [Math.cos(a) * 0.3, 0.68, Math.sin(a) * 0.3, 0.036],
        [0, 1.34, 0, 0.03],
      ],
      { sides: 5, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
    );
  }
  // 铁链与吊挂黑铁汤锅
  gn(
    g,
    [
      [0, 1.28, 0, 0.016],
      [0, 0.72, 0, 0.016],
    ],
    { sides: 4, c0: PAL.iron0, c1: PAL.iron1 },
  );
  Ts(g, 0, 0.56, 0, 0.28, 0.22, 0.28, {
    detail: 1,
    bump: 0.04,
    seed: 249,
    bottom: PAL.iron0,
    top: PAL.iron1,
    flat: !0,
  });
  return g.build();
}

// ── 15) 野区獠牙引路石堆 ───────────────────────────────────────────────
function buildTotemCairn() {
  const g = new Be();
  // 三层错叠扁石
  Ts(g, 0, 0.14, 0, 0.46, 0.18, 0.42, { detail: 1, bump: 0.16, seed: 251, bottom: PAL.stone0, top: PAL.stone1, flat: !0 });
  Ts(g, 0.03, 0.38, -0.02, 0.34, 0.16, 0.32, {
    detail: 1,
    bump: 0.15,
    seed: 252,
    bottom: PAL.stone0,
    top: Pt(PAL.stoneHi, PAL.moss, 0.34),
    flat: !0,
  });
  Ts(g, -0.02, 0.6, 0.02, 0.22, 0.14, 0.21, { detail: 0, bump: 0.14, seed: 253, bottom: PAL.stone1, top: PAL.moss, flat: !0 });
  // 顶部一对斜冲向上的象牙獠牙
  for (const s of [-1, 1]) {
    gn(
      g,
      [
        [s * 0.14, 0.54, 0, 0.05],
        [s * 0.32, 0.78, 0.04, 0.034],
        [s * 0.28, 1.06, 0.06, 0.01],
      ],
      { sides: 5, c0: PAL.tusk0, c1: PAL.tusk1, cap: !0 },
    );
  }
  return g.build();
}

// ── 16) 外围峡谷野猪城木制瞭望哨塔 ─────────────────────────────────────
function buildWatchTower() {
  const g = new Be();
  // 厚重玄武岩基台
  j_(g, 0, 0.45, 0, 1.65, 0.55, 1.65, Pt(PAL.stone1, PAL.moss, 0.28), PAL.stone0);
  // 四根粗壮立柱（高约 5.2m）
  const corners = [
    [-1.08, -1.08],
    [1.08, -1.08],
    [1.08, 1.08],
    [-1.08, 1.08],
  ];
  for (const [cx, cz] of corners) {
    gn(
      g,
      [
        [cx, 0.6, cz, 0.18],
        [cx * 0.94, 3.0, cz * 0.94, 0.15],
        [cx * 0.9, 5.15, cz * 0.9, 0.13],
      ],
      { sides: 6, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
    );
  }
  // X 形交叉斜撑
  gn(
    g,
    [
      [-1.02, 1.1, 1.02, 0.08],
      [1.0, 2.9, 1.0, 0.08],
    ],
    { sides: 5, c0: PAL.wood0, c1: PAL.wood1 },
  );
  gn(
    g,
    [
      [1.02, 1.1, 1.02, 0.08],
      [-1.0, 2.9, 1.0, 0.08],
    ],
    { sides: 5, c0: PAL.wood0, c1: PAL.wood1 },
  );
  // 悬挑瞭望木平台 + 四周矮护栏
  addBox(g, 0, 3.35, 0, 1.56, 0.14, 1.56, PAL.wood2, PAL.wood0, 261, 0.04);
  for (const s of [-1, 1]) {
    addBox(g, 0, 3.92, s * 1.46, 1.52, 0.1, 0.08, PAL.plank, PAL.wood0, 262, 0.03);
    addBox(g, s * 1.46, 3.92, 0, 0.08, 0.1, 1.52, PAL.plank, PAL.wood0, 263, 0.03);
  }
  // 尖顶木瓦屋檐
  gn(
    g,
    [
      [0, 5.05, 0, 2.15],
      [0, 5.65, 0, 1.15],
      [0, 6.45, 0, 0.06],
    ],
    { sides: 4, c0: PAL.wood0, c1: PAL.wood2, cap: !0 },
  );
  // 平台下方吊挂的一盏暖色哨塔提灯
  Ts(g, 1.42, 3.02, 0, 0.16, 0.22, 0.16, {
    detail: 0,
    bump: 0.02,
    seed: 264,
    bottom: PAL.ember,
    top: PAL.amber,
    glow: 0.85,
  });
  return g.build();
}

// ── 17) 外围峡谷古巨型獠牙石门残垣 ─────────────────────────────────────
function buildTuskMonolith() {
  const g = new Be();
  for (const s of [-1, 1]) {
    Ts(g, s * 1.35, 0.7, 0, 0.95, 1.05, 0.88, {
      detail: 1,
      bump: 0.22,
      seed: 270 + s,
      bottom: PAL.stone0,
      top: Pt(PAL.stoneHi, PAL.moss, 0.38),
      flat: !0,
    });
    // 冲天弯曲巨型古象牙
    gn(
      g,
      [
        [s * 1.35, 1.25, 0, 0.34],
        [s * 1.65, 2.55, 0.15, 0.24],
        [s * 1.1, 3.95, 0.2, 0.13],
        [s * 0.45, 4.75, 0.18, 0.04],
      ],
      { sides: 7, c0: PAL.tusk0, c1: PAL.tusk1, cap: !0 },
    );
  }
  // 底部散落断石块
  Ts(g, 0.1, 0.28, 0.45, 0.65, 0.34, 0.48, {
    detail: 1,
    bump: 0.22,
    seed: 274,
    bottom: PAL.stone0,
    top: PAL.stone1,
    flat: !0,
  });
  return g.build();
}

// ── 18) 外围悬崖栈道木构段 ─────────────────────────────────────────────
function buildCliffWalkway() {
  const g = new Be();
  for (const x of [-1.7, 0, 1.7]) {
    for (const z of [-0.65, 0.65]) {
      gn(
        g,
        [
          [x, -1.4, z, 0.13],
          [x, 0.95, z, 0.11],
        ],
        { sides: 6, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
      );
    }
  }
  // 纵梁 + 桥面板 + 单侧栏杆
  for (const z of [-0.6, 0.6]) {
    gn(
      g,
      [
        [-2.2, 0.25, z, 0.1],
        [2.2, 0.25, z, 0.1],
      ],
      { sides: 5, c0: PAL.wood0, c1: PAL.wood1 },
    );
  }
  for (let i = -5; i <= 5; i++) {
    addBox(g, i * 0.4, 0.38, 0, 0.17, 0.06, 0.82, i % 2 ? PAL.plank : PAL.wood2, PAL.wood0, 280 + i, 0.03);
  }
  gn(
    g,
    [
      [-2.1, 0.92, 0.65, 0.06],
      [2.1, 0.92, 0.65, 0.06],
    ],
    { sides: 5, c0: PAL.wood1, c1: PAL.wood2 },
  );
  return g.build();
}

// ── 19) 西北瀑布旋转木水车（静态支架 + 动态旋转轮盘）────────────────────
function buildWaterwheelFrame() {
  const g = new Be();
  // 崖壁侧粗木引水槽与双支柱
  for (const z of [-0.95, 0.95]) {
    gn(
      g,
      [
        [1.15, -2.2, z, 0.22],
        [1.15, 0.95, z, 0.19],
        [1.15, 2.45, z, 0.16],
      ],
      { sides: 6, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
    );
  }
  // 跨过轮轴的承重横梁
  gn(
    g,
    [
      [-0.65, 0.0, -1.05, 0.16],
      [1.35, 0.0, -1.05, 0.18],
    ],
    { sides: 6, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
  );
  gn(
    g,
    [
      [-0.65, 0.0, 1.05, 0.16],
      [1.35, 0.0, 1.05, 0.18],
    ],
    { sides: 6, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
  );
  // 顶部引水木槽（将悬崖溪水导至水车顶叶片）
  addBox(g, 0.65, 2.02, 0, 1.45, 0.12, 0.54, PAL.wood1, PAL.wood0, 291, 0.04);
  for (const s of [-1, 1]) {
    addBox(g, 0.65, 2.24, s * 0.5, 1.45, 0.18, 0.08, PAL.wood2, PAL.wood0, 292, 0.03);
  }
  // 崖脚压重苔石
  Ts(g, 1.25, -0.75, 0, 1.05, 0.95, 1.45, {
    detail: 1,
    bump: 0.2,
    seed: 293,
    bottom: PAL.stone0,
    top: Pt(PAL.stoneHi, PAL.moss, 0.45),
    flat: !0,
  });
  return g.build();
}

function buildWaterwheelRotor() {
  const g = new Be();
  const R = 1.68;
  // 粗壮中心铁箍主轴（沿 z 轴横卧，绕 z 轴旋转）
  gn(
    g,
    [
      [0, 0, -1.02, 0.22],
      [0, 0, 1.02, 0.22],
    ],
    { sides: 8, c0: PAL.wood0, c1: PAL.wood1, cap: !0 },
  );
  for (const sz of [-0.72, 0.72]) {
    gn(
      g,
      [
        [0, 0, sz - 0.06, 0.26],
        [0, 0, sz + 0.06, 0.26],
      ],
      { sides: 8, c0: PAL.iron0, c1: PAL.iron1 },
    );
  }
  // 双侧 12 边形大木轮辋 + 辐条 + 12 块舀水木桨板
  const spokes = 12;
  for (let i = 0; i < spokes; i++) {
    const a0 = (i / spokes) * Math.PI * 2,
      a1 = ((i + 1) / spokes) * Math.PI * 2,
      c0 = Math.cos(a0),
      s0 = Math.sin(a0),
      c1 = Math.cos(a1),
      s1 = Math.sin(a1);
    // 两侧木轮辋弦段
    for (const wz of [-0.56, 0.56]) {
      gn(
        g,
        [
          [c0 * R, s0 * R, wz, 0.11],
          [c1 * R, s1 * R, wz, 0.11],
        ],
        { sides: 5, c0: PAL.wood0, c1: PAL.wood1 },
      );
    }
    // 隔一根做粗辐条（6 根主辐条穿过圆心）
    if (i % 2 === 0) {
      for (const wz of [-0.54, 0.54]) {
        gn(
          g,
          [
            [0, 0, wz, 0.09],
            [c0 * (R - 0.06), s0 * (R - 0.06), wz, 0.08],
          ],
          { sides: 5, c0: PAL.wood0, c1: PAL.wood2 },
        );
      }
    }
    // 外沿横向舀水木桨板（略微带苔藓湿润色）
    const pr = R + 0.18,
      px = c0 * pr,
      py = s0 * pr;
    gn(
      g,
      [
        [px, py, -0.66, 0.095],
        [px, py, 0.66, 0.095],
      ],
      { sides: 4, c0: Pt(PAL.wood0, PAL.moss, 0.25), c1: PAL.plank, cap: !0 },
    );
  }
  return g.build();
}

// ── 20) 高空盘旋峡谷飞鸟几何（单翼展开极简剪影，低面数）────────────────
function buildCanyonBirdGeo() {
  const g = new Be();
  // 纤细鸟身
  gn(
    g,
    [
      [0, 0, 0.34, 0.05],
      [0, 0.02, 0.02, 0.1],
      [0, 0.01, -0.38, 0.035],
    ],
    { sides: 5, c0: PAL.bird0, c1: PAL.bird1, cap: !0 },
  );
  // 舒展双翼（微上扬 V 型滑翔姿）
  for (const s of [-1, 1]) {
    gn(
      g,
      [
        [s * 0.06, 0.02, 0.06, 0.065],
        [s * 0.42, 0.09, 0.0, 0.055],
        [s * 0.88, 0.13, -0.14, 0.02],
      ],
      { sides: 4, c0: PAL.bird0, c1: PAL.bird1, cap: !0 },
    );
  }
  return g.build();
}

// ══════════════════════════════════════════════════════════════════════════
// 主布置函数：将所有野猪城静态细节批量写入空间合批器 I（零额外 draw call）
// ══════════════════════════════════════════════════════════════════════════
function addEnrichedMapDetails(I, r, E, S, P, F, L, B) {
  const map = r.map,
    bound = map.bound,
    rng = new ke(51829);

  // 构建可复用模板几何体（函数结束时全部 dispose，避免内存残留）
  const tmpl = {
    signpost: buildSignpost(),
    lanternPost: buildIronLanternPost(),
    milestone: buildMilestone(),
    weaponRack0: buildWeaponRack(0),
    weaponRack1: buildWeaponRack(1),
    supplyStack: buildSupplyStack(),
    barricade0: buildFieldBarricade(0),
    barricade1: buildFieldBarricade(1),
    skiff: buildRiverSkiff(),
    jetty: buildRiverJetty(),
    stepping: buildSteppingStones(),
    cart0: buildSupplyCart(0),
    cart1: buildSupplyCart(1),
    shieldRack0: buildShieldRack(0),
    shieldRack1: buildShieldRack(1),
    beacon0: buildWallWatchBeacon(0),
    beacon1: buildWallWatchBeacon(1),
    hunterRack: buildHunterRack(),
    campPot: buildCampPot(),
    cairn: buildTotemCairn(),
    watchTower: buildWatchTower(),
    monolith: buildTuskMonolith(),
    walkway: buildCliffWalkway(),
    wheelFrame: buildWaterwheelFrame(),
  };

  // 通用安全落点检测（绝不挡兵线、塔基、草丛、野怪营地、泉水或墙体）
  const isSafeOpen = (x, z, opts = {}) => {
    const {
      minLane = 0.85,
      minRiver = 1.9,
      minSolid = 0.85,
      minBush = 0.85,
      minCamp = 1.6,
      minPad = 1.25,
      minBase = 1.6,
      minBound = 2.0,
    } = opts;
    if (r.boundDist(x, z) < minBound) return !1;
    if (r.laneDist(x, z) < minLane) return !1;
    if (r.riverDist(x, z) < minRiver) return !1;
    if (r.solidDist(x, z) < minSolid) return !1;
    if (r.bushDist(x, z) < minBush) return !1;
    if (r.campDist(x, z) < minCamp) return !1;
    if (r.padDist(x, z) < minPad) return !1;
    if (minBase > 0 && r.baseDist(x, z) < minBase) return !1;
    if (r.fountainDist(x, z) < 1.5) return !1;
    return !0;
  };

  // ── A. 三路沿线与野区路口：木牌路标、锻铁提灯柱、古石里程碑 ──────────
  for (const [laneName, pts] of Object.entries(map.lanes)) {
    let acc = rng.range(6, 10);
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1],
        p1 = pts[i],
        segLen = Math.hypot(p1.x - p0.x, p1.y - p0.y);
      if (segLen < 1) continue;
      const dx = (p1.x - p0.x) / segLen,
        dz = (p1.y - p0.y) / segLen,
        nx = -dz,
        nz = dx;

      for (; acc < segLen; acc += rng.range(10.5, 15.0)) {
        const firstSide = rng.chance(0.5) ? 1 : -1;
        let placed = !1;
        for (const side of [firstSide, -firstSide]) {
          for (const extra of [0.58, 0.95, 1.45]) {
            const offset = map.laneWidth * 0.5 + extra,
              x = p0.x + dx * acc + nx * side * offset,
              z = p0.y + dz * acc + nz * side * offset;
            if (
              !isSafeOpen(x, z, {
                minLane: 0.42,
                minRiver: 1.6,
                minSolid: 0.46,
                minBush: 0.72,
                minCamp: 1.5,
                minPad: 1.1,
                minBase: 1.4,
                minBound: 0.9,
              })
            )
              continue;
            if (!F.claim(x, z, 5.4)) continue;
            const y = r.heightAt(x, z) - 0.03;
            const faceYaw = vr(-nx * side, -nz * side) + rng.range(-0.2, 0.2);
            const roll = rng.next();
            if (roll < 0.36) {
              I.add(tmpl.lanternPost, ae(x, y, z, faceYaw, rng.range(0.95, 1.08)), {
                rank: li,
                tint: Ht([1, 1, 1], rng.range(0.92, 1.04)),
              });
              P.aoBlobs.push({ x, y: y + 0.04, z, r: 0.9, strength: 0.3 });
              L.push({ x: x + Math.cos(faceYaw) * 0.5, y: y + 1.85, z: z - Math.sin(faceYaw) * 0.5, color: PAL.amber, r: 0.35 });
            } else if (roll < 0.7) {
              I.add(tmpl.signpost, ae(x, y, z, faceYaw + rng.range(-0.32, 0.32), rng.range(0.94, 1.08)), {
                rank: gs(x, z, 0.25, 0.25),
                tint: Ht([1, 1, 1], rng.range(0.9, 1.04)),
              });
              P.aoBlobs.push({ x, y: y + 0.04, z, r: 0.85, strength: 0.28 });
            } else {
              I.add(tmpl.milestone, ae(x, y, z, faceYaw, rng.range(0.9, 1.14)), {
                rank: gs(x, z, 0.35, 0.3),
                tint: Ht([1, 1, 1], rng.range(0.88, 1.04)),
              });
              P.aoBlobs.push({ x, y: y + 0.04, z, r: 0.72, strength: 0.26 });
            }
            placed = !0;
            break;
          }
          if (placed) break;
        }
      }
      acc -= segLen;
    }
    void laneName;
  }

  // ── B. 防御塔侧战备前哨小景（武器架、补给箱堆、原木拒马护栏）──────────
  for (const tw of map.towers) {
    const team = tw.team === 1 ? 1 : 0,
      tx = tw.pos.x,
      tz = tw.pos.y,
      rackGeo = team === 0 ? tmpl.weaponRack0 : tmpl.weaponRack1,
      barGeo = team === 0 ? tmpl.barricade0 : tmpl.barricade1;
    let placed = 0;
    const baseAngle = tw.team === 0 ? Math.PI * 0.75 : -Math.PI * 0.25;
    for (const dist of [3.2, 4.1, 5.0]) {
      for (let k = 0; k < 16 && placed < 2; k++) {
        const ang = baseAngle + (k / 16) * bf,
          x = tx + Math.cos(ang) * dist,
          z = tz + Math.sin(ang) * dist;
        if (
          !isSafeOpen(x, z, {
            minLane: 0.38,
            minRiver: 1.8,
            minSolid: 0.5,
            minBush: 0.75,
            minCamp: 1.4,
            minPad: 0.25,
            minBase: tw.tier === 3 ? -99 : 0.4,
            minBound: 0.9,
          })
        )
          continue;
        if (!F.claim(x, z, 2.4)) continue;
        const y = r.heightAt(x, z) - 0.03,
          yawOut = vr(x - tx, z - tz) + Math.PI * 0.5 + rng.range(-0.22, 0.22);
        if (placed === 0) {
          const useBarricade = tw.tier <= 2 && rng.chance(0.45);
          I.add(useBarricade ? barGeo : rackGeo, ae(x, y, z, yawOut, rng.range(0.92, 1.05)), {
            rank: li,
            tint: Ht([1, 1, 1], rng.range(0.92, 1.04)),
          });
          P.aoBlobs.push({ x, y: y + 0.04, z, r: 1.1, strength: 0.32 });
        } else {
          I.add(tmpl.supplyStack, ae(x, y, z, rng.range(0, bf), rng.range(0.9, 1.06)), {
            rank: gs(x, z, 0.25, 0.25),
            tint: Ht([1, 1, 1], rng.range(0.9, 1.04)),
          });
          P.aoBlobs.push({ x, y: y + 0.04, z, r: 1.0, strength: 0.3 });
        }
        placed++;
      }
      if (placed >= 2) break;
    }
  }

  // ── C. 双方高地城防细节（双轮补给推车、圆盾架、高墙角楼烽火台）────────
  for (const base of map.bases) {
    const team = base.team === 1 ? 1 : 0,
      isBL = base.fountain.x < 0,
      cartGeo = team === 0 ? tmpl.cart0 : tmpl.cart1,
      shieldGeo = team === 0 ? tmpl.shieldRack0 : tmpl.shieldRack1,
      beaconGeo = team === 0 ? tmpl.beacon0 : tmpl.beacon1;

    // 1) 基地广场侧翼（泉水旁安全角位 & 主水晶两翼非兵线空地）停放补给推车与圆盾架
    const bluePts = [
      { x: -65.2, z: 50.8, kind: "cart", yaw: 0.45 },
      { x: -50.8, z: 65.2, kind: "cart", yaw: 1.15 },
      { x: -53.8, z: 44.2, kind: "shield", yaw: -0.78 },
      { x: -44.2, z: 53.8, kind: "shield", yaw: -0.78 },
      { x: -65.6, z: 45.8, kind: "supply", yaw: 0.8 },
      { x: -45.8, z: 65.6, kind: "supply", yaw: 2.1 },
    ];
    const courtyardCandidates = isBL
      ? bluePts
      : bluePts.map((pt) => ({ x: pt.z, z: pt.x, kind: pt.kind, yaw: pt.yaw + Math.PI }));

    for (const cand of courtyardCandidates) {
      if (
        r.boundDist(cand.x, cand.z) < 1.3 ||
        r.baseDist(cand.x, cand.z) > -0.6 ||
        r.laneDist(cand.x, cand.z) < 0.35 ||
        r.padDist(cand.x, cand.z) < 1.2 ||
        r.fountainDist(cand.x, cand.z) < 1.8 ||
        r.solidDist(cand.x, cand.z) < 0.9
      )
        continue;
      if (!F.claim(cand.x, cand.z, 2.2)) continue;
      const y = r.heightAt(cand.x, cand.z) - 0.02;
      const geo = cand.kind === "cart" ? cartGeo : cand.kind === "shield" ? shieldGeo : tmpl.supplyStack;
      I.add(geo, ae(cand.x, y, cand.z, cand.yaw, 1.04), {
        rank: li,
        tint: Ht([1, 1, 1], 0.98),
      });
      P.aoBlobs.push({ x: cand.x, y: y + 0.04, z: cand.z, r: 1.15, strength: 0.34 });
    }

    // 2) 高墙顶部的角楼烽火台（只放在北/东/西高墙上，绝不遮挡南侧低前景镜头）
    if (Math.abs(base.fountain.x) >= 40 && Math.abs(base.fountain.y) >= 40) {
      const beaconSpots = isBL
        ? [
            { x: -bound - 0.55, z: bound - 12.5, yaw: 0 },
            { x: -bound - 0.55, z: bound - 24.0, yaw: 0 },
          ]
        : [
            { x: bound + 0.55, z: -bound + 12.5, yaw: Math.PI },
            { x: bound - 12.5, z: -bound - 0.55, yaw: -Math.PI * 0.5 },
            { x: bound - 24.0, z: -bound - 0.55, yaw: -Math.PI * 0.5 },
          ];
      for (const bsp of beaconSpots) {
        if (E.southWeight(bsp.x, bsp.z) > 0.35) continue;
        const wy = E.heightAt(bsp.x, bsp.z) - 0.06;
        I.add(beaconGeo, ae(bsp.x, wy, bsp.z, bsp.yaw, 1.05), { rank: li });
        L.push({ x: bsp.x, y: wy + 1.5, z: bsp.z, color: PAL.amber, r: 0.55 });
      }
    }
  }

  // ── D. 河道与两岸工艺细节（半沉破木舢板、木栈码头、涉水垫脚石）──────
  if (map.river && map.river.length >= 2) {
    // 1) 三只半沉破木舢板，搁浅在河道浅滩边沿（避开中路石桥、龙坑和兵线）
    const skiffSpots = [
      { x: -16.5, z: -13.2, yaw: 0.55, pitch: 0.08, roll: -0.14 },
      { x: 13.8, z: 16.8, yaw: -2.45, pitch: -0.07, roll: 0.13 },
      { x: -38.5, z: -35.2, yaw: 1.02, pitch: 0.06, roll: -0.11 },
    ];
    for (const sk of skiffSpots) {
      if (
        r.boundDist(sk.x, sk.z) < 6 ||
        r.riverDist(sk.x, sk.z) > -0.6 ||
        r.laneDist(sk.x, sk.z) < 2.2 ||
        r.campDist(sk.x, sk.z) < 3.0 ||
        r.solidDist(sk.x, sk.z) < 1.2
      )
        continue;
      if (!F.claim(sk.x, sk.z, 3.4)) continue;
      I.add(tmpl.skiff, ae(sk.x, Fn - 0.06, sk.z, sk.yaw, 1.08, 1.0, sk.pitch, sk.roll), {
        rank: li,
        tint: Ht([1, 1, 1], 0.94),
      });
      P.ripples.push({ x: sk.x, z: sk.z, r: 1.55 });
    }

    // 2) 河岸简朴木栈小码头（沿河岸线贴岸探出，绝不阻挡英雄通行）
    const riverPts = map.river;
    let jettiesPlaced = 0;
    for (let i = 1; i < riverPts.length; i++) {
      const a = riverPts[i - 1],
        b = riverPts[i],
        len = Math.hypot(b.x - a.x, b.y - a.y);
      if (len < 6) continue;
      const dx = (b.x - a.x) / len,
        dz = (b.y - a.y) / len,
        nx = -dz,
        nz = dx;
      for (let t = 12; t < len - 12 && jettiesPlaced < 4; t += 13) {
        const cx = a.x + dx * t,
          cz = a.y + dz * t;
        if (Math.hypot(cx, cz) < 12) continue;
        for (const side of [-1, 1]) {
          const bankOff = map.riverWidth * 0.5 + 0.45,
            jx = cx + nx * side * bankOff,
            jz = cz + nz * side * bankOff;
          if (
            r.boundDist(jx, jz) < 5.0 ||
            r.laneDist(jx, jz) < 3.0 ||
            r.campDist(jx, jz) < 3.0 ||
            r.bushDist(jx, jz) < 0.9 ||
            r.solidDist(jx, jz) < 0.55 ||
            r.solidDist(jx, jz) > 4.2
          )
            continue;
          if (!F.claim(jx, jz, 8.5)) continue;
          const yawToRiver = Math.atan2(-nx * side, -nz * side);
          I.add(tmpl.jetty, ae(jx, Fn + 0.02, jz, yawToRiver, 1.0), {
            rank: li,
            tint: Ht([1, 1, 1], rng.range(0.9, 1.02)),
          });
          P.ripples.push({ x: jx - nx * side * 1.15, z: jz - nz * side * 1.15, r: 1.05 });
          jettiesPlaced++;
          break;
        }
      }
    }

    // 3) 河滩湿润边缘的苔藓涉水垫脚石组（贴近水面，不挡视野，提升河岸层次）
    for (let i = 1; i < riverPts.length; i++) {
      const a = riverPts[i - 1],
        b = riverPts[i],
        len = Math.hypot(b.x - a.x, b.y - a.y);
      if (len < 4) continue;
      const dx = (b.x - a.x) / len,
        dz = (b.y - a.y) / len,
        nx = -dz,
        nz = dx;
      for (let t = 7; t < len - 7; t += rng.range(8.5, 13.0)) {
        const side = rng.chance(0.5) ? 1 : -1,
          off = map.riverWidth * 0.5 - rng.range(0.2, 1.25),
          sx = a.x + dx * t + nx * side * off,
          sz = a.y + dz * t + nz * side * off;
        if (
          r.boundDist(sx, sz) < 5 ||
          Math.hypot(sx, sz) < 9 ||
          r.laneDist(sx, sz) < 2.2 ||
          r.campDist(sx, sz) < 2.4 ||
          r.solidDist(sx, sz) < 0.7
        )
          continue;
        if (!F.claim(sx, sz, 4.0)) continue;
        I.add(tmpl.stepping, ae(sx, Fn + 0.02, sz, rng.range(0, bf), rng.range(0.88, 1.18)), {
          shadow: !1,
          rank: gs(sx, sz, 0.3, 0.3),
          tint: Ht([1, 1, 1], rng.range(0.86, 1.04)),
        });
        P.ripples.push({ x: sx, z: sz, r: 0.82 });
      }
    }
  }

  // ── E. 野区崖脚故事细节（猎人晾晒木架、篝火铁锅灶、獠牙引路石堆）────
  const step = 4.6;
  for (let gx = -bound + 7; gx <= bound - 7; gx += step) {
    for (let gz = -bound + 7; gz <= bound - 7; gz += step) {
      const x = gx + rng.range(-1.6, 1.6),
        z = gz + rng.range(-1.6, 1.6);
      const sd = r.solidDist(x, z, 4);
      if (sd < 0.58 || sd > 1.95) continue;
      if (
        !isSafeOpen(x, z, {
          minLane: 2.2,
          minRiver: 2.2,
          minSolid: 0.58,
          minBush: 1.05,
          minCamp: 1.85,
          minPad: 1.8,
          minBase: 2.6,
          minBound: 4.0,
        })
      )
        continue;
      if (!rng.chance(0.55)) continue;
      if (!F.claim(x, z, 6.2)) continue;

      const y = r.heightAt(x, z) - 0.03,
        yaw = rng.range(0, bf),
        pick = rng.next();
      if (pick < 0.34) {
        I.add(tmpl.campPot, ae(x, y, z, yaw, rng.range(0.92, 1.08)), {
          rank: gs(x, z, 0.25, 0.28),
          tint: Ht([1, 1, 1], rng.range(0.92, 1.04)),
        });
        P.aoBlobs.push({ x, y: y + 0.04, z, r: 0.95, strength: 0.32 });
        L.push({ x, y: y + 0.55, z, color: PAL.ember, r: 0.32 });
      } else if (pick < 0.66) {
        I.add(tmpl.hunterRack, ae(x, y, z, yaw, rng.range(0.94, 1.1)), {
          rank: gs(x, z, 0.3, 0.3),
          tint: Ht([1, 1, 1], rng.range(0.9, 1.04)),
        });
        P.aoBlobs.push({ x, y: y + 0.04, z, r: 1.05, strength: 0.3 });
      } else {
        I.add(tmpl.cairn, ae(x, y, z, yaw, rng.range(0.9, 1.18)), {
          rank: gs(x, z, 0.35, 0.32),
          tint: Ht([1, 1, 1], rng.range(0.88, 1.04)),
        });
        P.aoBlobs.push({ x, y: y + 0.04, z, r: 0.82, strength: 0.28 });
      }
    }
  }

  // ── F. 外围峡谷远景建筑（瞭望哨塔、悬崖木栈道、古獠牙巨石阵）────────
  // 严格避开南侧低洼前景（southWeight < 0.28），确保镜头视野清爽开阔
  const outerRimSpots = [
    // 北崖外侧高地
    { x: -bound + 18, z: -bound - 7.5, kind: "tower", yaw: 0.2 },
    { x: -10, z: -bound - 8.2, kind: "monolith", yaw: 0.15 },
    { x: 14, z: -bound - 7.2, kind: "walkway", yaw: 0.08 },
    { x: bound - 28, z: -bound - 8.8, kind: "tower", yaw: -0.25 },
    // 西崖外侧高地
    { x: -bound - 7.8, z: -bound + 20, kind: "walkway", yaw: Math.PI * 0.52 },
    { x: -bound - 8.5, z: -6, kind: "tower", yaw: Math.PI * 0.48 },
    { x: -bound - 7.4, z: 16, kind: "monolith", yaw: Math.PI * 0.44 },
    // 东崖外侧高地
    { x: bound + 8.0, z: -bound + 22, kind: "monolith", yaw: -Math.PI * 0.5 },
    { x: bound + 7.6, z: -4, kind: "walkway", yaw: -Math.PI * 0.48 },
    { x: bound + 8.4, z: 18, kind: "tower", yaw: -Math.PI * 0.55 },
  ];
  for (const sp of outerRimSpots) {
    if (E.southWeight(sp.x, sp.z) > 0.28) continue;
    if (r.riverDist(sp.x, sp.z) < 4.5) continue;
    const edge = E.edgeDist(sp.x, sp.z),
      out = Math.max(Math.abs(sp.x), Math.abs(sp.z)) - bound;
    if (out < 4.5 || out > edge - 2.2) continue;
    const y = E.heightAt(sp.x, sp.z) - 0.15;
    if (sp.kind === "tower") {
      I.add(tmpl.watchTower, ae(sp.x, y, sp.z, sp.yaw, 1.08), { rank: li });
      L.push({ x: sp.x, y: y + 3.4, z: sp.z, color: PAL.amber, r: 0.5 });
    } else if (sp.kind === "monolith") {
      I.add(tmpl.monolith, ae(sp.x, y, sp.z, sp.yaw, 1.05), { rank: gs(sp.x, sp.z, 0.2, 0.2) });
    } else {
      I.add(tmpl.walkway, ae(sp.x, y, sp.z, sp.yaw, 1.05), { rank: gs(sp.x, sp.z, 0.25, 0.25) });
    }
  }

  // ── G. 西北瀑布水车静态木架与引水槽（位于北崖水闸外侧崖壁边缘）────────
  let waterwheelAnchor = null;
  if (map.river && map.river.length >= 2 && bound >= 40) {
    const wx = -bound + 7.45,
      wz = -bound - 1.35,
      wy = Fn + 1.52;
    I.add(tmpl.wheelFrame, ae(wx, wy, wz, 0, 1.0), { rank: li });
    P.ripples.push({ x: wx - 0.15, z: wz + 0.85, r: 1.55 });
    waterwheelAnchor = { x: wx, y: wy, z: wz };
  }

  // 释放所有临时模板几何体
  for (const geo of Object.values(tmpl)) geo.dispose();

  return { waterwheelAnchor };
}

// ══════════════════════════════════════════════════════════════════════════
// 动态环境景观：旋转木水车 + 高空盘旋峡谷飞鸟（每帧零 GC，极低 Draw Call）
// ══════════════════════════════════════════════════════════════════════════
function createAmbientMapLife(r, parentGroup, sceneryMat, info) {
  const grp = new Ji();
  grp.name = "map-ambient-life";
  parentGroup.add(grp);

  let wheelMesh = null;
  if (info?.waterwheelAnchor) {
    const { x, y, z } = info.waterwheelAnchor;
    const rotorGeo = buildWaterwheelRotor();
    wheelMesh = new Sn(rotorGeo, sceneryMat);
    wheelMesh.position.set(x, y, z);
    wheelMesh.castShadow = !0;
    wheelMesh.receiveShadow = !0;
    grp.add(wheelMesh);
  }

  // 6 只高空盘旋的峡谷飞鸟（沿河谷与外围群山悠闲滑翔，高度 17~24m 不干扰视野）
  const birdGeo = buildCanyonBirdGeo();
  const bound = r.map.bound;
  const birds = [];
  const birdDefs = [
    { cx: -bound * 0.42, cz: -bound * 0.45, rx: 16, rz: 12, y: 18.5, speed: 0.22, phase: 0.3, scale: 1.15 },
    { cx: -bound * 0.36, cz: -bound * 0.38, rx: 19, rz: 14, y: 20.2, speed: 0.2, phase: 1.15, scale: 0.98 },
    { cx: 4, cz: -6, rx: 24, rz: 16, y: 22.0, speed: 0.17, phase: 2.6, scale: 1.08 },
    { cx: bound * 0.38, cz: bound * 0.32, rx: 18, rz: 14, y: 19.2, speed: -0.21, phase: 4.1, scale: 1.12 },
    { cx: bound * 0.44, cz: -bound * 0.36, rx: 15, rz: 13, y: 21.0, speed: 0.19, phase: 5.0, scale: 1.0 },
    { cx: -bound * 0.4, cz: bound * 0.36, rx: 17, rz: 12, y: 20.5, speed: -0.18, phase: 3.4, scale: 0.96 },
  ];
  for (const bd of birdDefs) {
    const m = new Sn(birdGeo, sceneryMat);
    m.castShadow = !1;
    m.receiveShadow = !1;
    m.frustumCulled = !1;
    m.scale.setScalar(bd.scale);
    grp.add(m);
    birds.push({ mesh: m, ...bd });
  }

  let elapsed = 0;
  return {
    group: grp,
    update(dtSec) {
      const step = Math.min(0.1, Math.max(0, dtSec || 0));
      elapsed += step;
      if (wheelMesh) {
        // 顺水流方向匀速旋转
        wheelMesh.rotation.z -= step * 0.82;
      }
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i],
          ang = b.phase + elapsed * b.speed,
          c = Math.cos(ang),
          s = Math.sin(ang),
          x = b.cx + c * b.rx,
          z = b.cz + s * b.rz,
          vx = -s * b.rx * b.speed,
          vz = c * b.rz * b.speed;
        b.mesh.position.set(x, b.y + Math.sin(elapsed * 1.4 + b.phase * 2) * 0.55, z);
        b.mesh.rotation.y = Math.atan2(vx, vz);
        b.mesh.rotation.z = (b.speed > 0 ? -0.18 : 0.18) + Math.sin(elapsed * 4.2 + i) * 0.08;
      }
    },
    setQuality(q) {
      const showBirds = (q?.sceneryRank ?? 1) > 0.35;
      for (let i = 0; i < birds.length; i++) birds[i].mesh.visible = showBirds;
    },
    dispose() {
      // jM(d) 会统一回收父节点内几何体，此处仅显式清空引用
      birds.length = 0;
      wheelMesh = null;
    },
  };
}

export { addEnrichedMapDetails, createAmbientMapLife };
