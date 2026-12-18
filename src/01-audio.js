// 01-audio.js — audio｜47 个顶层语句｜39KB
// 对应 game.pretty.js 第 1–1373 行
// 关键内容：
//   Y6                    近战兵
//   PS                    己方
//   Qi                    lowpass
//   zl                    lowpass
//   Q6                    lowpass
//   Nl                    lowpass
//
// 由 tools/split.mjs 自动生成；手改后若重新生成会被覆盖。
const Y6 = {
    melee: {
      name: "近战兵",
      hp: 1100,
      hpPerMin: 75,
      ad: 58,
      adPerMin: 4,
      armor: 40,
      mr: 40,
      attackSpeed: 0.8,
      attackRange: 1.9,
      moveSpeed: 4,
      radius: 0.5,
      projectileSpeed: 0,
      gold: 56,
      xp: 95,
      towerMult: 0.6,
    },
    ranged: {
      name: "远程兵",
      hp: 720,
      hpPerMin: 45,
      ad: 84,
      adPerMin: 6,
      armor: 20,
      mr: 20,
      attackSpeed: 0.75,
      attackRange: 6.5,
      moveSpeed: 4,
      radius: 0.45,
      projectileSpeed: 18,
      gold: 45,
      xp: 70,
      towerMult: 0.6,
    },
    siege: {
      name: "攻城兵",
      hp: 2e3,
      hpPerMin: 140,
      ad: 150,
      adPerMin: 10,
      armor: 80,
      mr: 80,
      attackSpeed: 0.5,
      attackRange: 8,
      moveSpeed: 3.8,
      radius: 0.8,
      projectileSpeed: 14,
      gold: 104,
      xp: 160,
      towerMult: 1.6,
    },
    super: {
      name: "超级兵",
      hp: 4500,
      hpPerMin: 300,
      ad: 220,
      adPerMin: 14,
      armor: 120,
      mr: 120,
      attackSpeed: 0.85,
      attackRange: 2.3,
      moveSpeed: 4,
      radius: 0.9,
      projectileSpeed: 0,
      gold: 118,
      xp: 180,
      towerMult: 1.2,
    },
  },
  v0 = { firstAt: 10, interval: 30, melee: 2, ranged: 1, siegeEvery: 3, stagger: 0.6 },
  K6 = {
    1: {
      hp: 7200,
      ad: 420,
      armor: 80,
      mr: 80,
      attackSpeed: 1,
      attackRange: 8.5,
      radius: 1.6,
      projectileSpeed: 26,
      teamGold: 120,
      lastHitGold: 100,
    },
    2: {
      hp: 8500,
      ad: 480,
      armor: 110,
      mr: 110,
      attackSpeed: 1,
      attackRange: 8.5,
      radius: 1.6,
      projectileSpeed: 26,
      teamGold: 140,
      lastHitGold: 100,
    },
    3: {
      hp: 12e3,
      ad: 540,
      armor: 140,
      mr: 140,
      attackSpeed: 1,
      attackRange: 8.5,
      radius: 1.6,
      projectileSpeed: 26,
      teamGold: 160,
      lastHitGold: 100,
    },
  },
  yr = { rampPerHit: 0.25, rampMax: 1, backdoorReduction: 0.6, minionMult: 1.4 },
  eo = {
    hp: 19e3,
    ad: 560,
    armor: 150,
    mr: 150,
    attackSpeed: 1,
    attackRange: 9,
    radius: 2.6,
    projectileSpeed: 26,
    regen: 40,
    regenDelay: 8,
  },
  Xm = { regenRatio: 0.12, enemyDamageRatio: 0.2 },
  yn = {
    leash: 9,
    buffDuration: 70,
    frostCdr: 0.2,
    frostManaRegen: 0.015,
    emberBurnBase: 14,
    emberBurnPerLevel: 3,
    emberSlow: 0.15,
    drakeTeamGold: 90,
    drakeTeamXp: 160,
    breathFirst: 4.5,
    breathEvery: 14,
    breathWarn: 0.65,
    breathTime: 3.6,
    breathRecover: 0.45,
    breathRadius: 9.5,
    breathAngle: Math.PI / 3.2,
    breathTicks: 18,
    breathAdRatio: 3.6,
    blessingDuration: 80,
    blessingDamage: 0.15,
    blessingRegen: 0.01,
    blessingMinionBoost: 0.4,
    colossusTeamGold: 120,
  },
  rn = {
    gold_clam: {
      name: "金钱贝贝",
      hp: 1650,
      hpPerMin: 120,
      ad: 0,
      adPerMin: 0,
      armor: 26,
      mr: 26,
      attackSpeed: 0.5,
      attackRange: 0,
      moveSpeed: 3.4,
      radius: 0.85,
      projectileSpeed: 0,
      gold: 55,
      xp: 65,
      epic: !1,
      roaming: !0,
    },
    mossback: {
      name: "穿山甲",
      hp: 2200,
      hpPerMin: 150,
      ad: 70,
      adPerMin: 5,
      armor: 60,
      mr: 40,
      attackSpeed: 0.7,
      attackRange: 2,
      moveSpeed: 4.6,
      radius: 0.9,
      projectileSpeed: 0,
      gold: 54,
      xp: 77,
      epic: !1,
    },
    glimwing: {
      name: "苍蝇队长",
      hp: 1550,
      hpPerMin: 105,
      ad: 58,
      adPerMin: 4,
      armor: 32,
      mr: 32,
      attackSpeed: 0.9,
      attackRange: 5,
      moveSpeed: 4.8,
      radius: 0.72,
      projectileSpeed: 16,
      gold: 34,
      xp: 48,
      epic: !1,
    },
    fly_egg: {
      name: "苍蝇蛋",
      hp: 580,
      hpPerMin: 40,
      ad: 0,
      adPerMin: 0,
      armor: 18,
      mr: 18,
      attackSpeed: 0.85,
      attackRange: 0,
      moveSpeed: 0,
      radius: 0.45,
      projectileSpeed: 0,
      gold: 15,
      xp: 22,
      epic: !1,
    },
    red_mushroom: {
      name: "红豆小蘑菇",
      hp: 1350,
      hpPerMin: 90,
      ad: 46,
      adPerMin: 3.5,
      armor: 28,
      mr: 32,
      attackSpeed: 0.85,
      attackRange: 3.6,
      moveSpeed: 4.7,
      radius: 0.58,
      projectileSpeed: 15,
      gold: 48,
      xp: 68,
      epic: !1,
    },
    skull_buffalo: {
      name: "骷髅野牛",
      hp: 2550,
      hpPerMin: 170,
      ad: 82,
      adPerMin: 5.5,
      armor: 65,
      mr: 45,
      attackSpeed: 0.68,
      attackRange: 2.2,
      moveSpeed: 4.7,
      radius: 1.05,
      projectileSpeed: 0,
      gold: 60,
      xp: 84,
      epic: !1,
    },
    frost_golem: {
      name: "蓝buff",
      alias: "雪花冰箱精",
      reward: `打掉它，${yn.buffDuration} 秒内技能冷却更短、回蓝更快`,
      hp: 4200,
      hpPerMin: 280,
      ad: 110,
      adPerMin: 7,
      armor: 90,
      mr: 60,
      attackSpeed: 0.65,
      attackRange: 2.4,
      moveSpeed: 4.4,
      radius: 1.3,
      projectileSpeed: 0,
      gold: 97,
      xp: 138,
      epic: !1,
    },
    ember_golem: {
      name: "红buff",
      alias: "熔岩油桶怪",
      reward: `打掉它，${yn.buffDuration} 秒内普攻附带灼烧和减速`,
      hp: 4200,
      hpPerMin: 280,
      ad: 110,
      adPerMin: 7,
      armor: 90,
      mr: 60,
      attackSpeed: 0.65,
      attackRange: 2.4,
      moveSpeed: 4.4,
      radius: 1.3,
      projectileSpeed: 0,
      gold: 97,
      xp: 138,
      epic: !1,
    },
    abyss_drake: {
      name: "粪海狂蛆",
      alias: "河道粪蛆",
      reward: `打掉它：全队每人 +${yn.drakeTeamGold} 金币、+${yn.drakeTeamXp} 经验`,
      hp: 9e3,
      hpPerMin: 600,
      ad: 190,
      adPerMin: 12,
      armor: 120,
      mr: 100,
      attackSpeed: 0.62,
      attackRange: 9,
      moveSpeed: 0,
      radius: 2,
      projectileSpeed: 16,
      gold: 80,
      xp: 120,
      epic: !0,
    },
    star_colossus: {
      name: "肥石巨人",
      reward: `打掉它：全队 ${yn.blessingDuration} 秒内伤害 +${Math.round(yn.blessingDamage * 100)}%、持续回血、小兵更强`,
      hp: 16e3,
      hpPerMin: 900,
      ad: 260,
      adPerMin: 16,
      armor: 160,
      mr: 140,
      attackSpeed: 0.55,
      attackRange: 3.6,
      moveSpeed: 3.8,
      radius: 2.4,
      projectileSpeed: 0,
      gold: 120,
      xp: 180,
      epic: !0,
    },
  },
  va = {
    startGold: 300,
    passiveGold: 3.9,
    proximityGoldRatio: 0.35,
    shareRadius: 12,
    xpShare: [1, 0.7, 0.52, 0.42, 0.36],
    killGold: 220,
    killGoldPerStreak: 60,
    killGoldMax: 520,
    killGoldMin: 110,
    firstBloodBonus: 100,
    assistRatio: 0.8,
    assistWindow: 10,
    killXp: 140,
    killXpPerLevel: 28,
    multiKillWindow: 10,
  };

function Z6(n) {
  return n >= 15 ? 0 : 160 + 60 * (n - 1);
}

function wS(n, t) {
  return Math.min(60, 6 + n * 1.5 + Math.max(0, t - 600) / 20);
}

const Qd = { start: 660, structureVulnPerMin: 0.2, minionBoostPerMin: 0.22 },
  ui = { hero: 13, minion: 9, monster: 0, tower: 11, core: 13, bushReveal: 2.2, revealOnAttack: 1.5 };

function Qi(n, t, e, s, i, a = 1, o) {
  const r = n.filt("lowpass", 420, 1.1, o),
    l = 2500 * a * (0.55 + 0.45 * i);
  n.ramp(r.frequency, [
    [e, 420],
    [e + 0.045, l],
    [e + 0.22, l * 0.62],
    [e + Math.max(0.3, s + 0.1), l * 0.45],
  ]);
  const c = Math.max(0, s - 0.06);
  (n.osc({ w: "softsaw", f: t, det: -7, t: e, a: 0.022, h: c, d: 0.16, g: 0.2 * i, to: r }),
    n.osc({ w: "softsaw", f: t, det: 8, t: e + 0.003, a: 0.03, h: c, d: 0.16, g: 0.2 * i, to: r }),
    n.osc({ w: "softsq", f: t / 2, t: e, a: 0.03, h: c, d: 0.14, g: 0.07 * i, to: r }));
}

function zl(n, t, e, s, i, a) {
  const o = n.filt("lowpass", 380, 0.9, a),
    r = 2100 * (0.6 + 0.4 * i);
  n.ramp(o.frequency, [
    [e, 380],
    [e + 0.09, r],
    [e + Math.max(0.3, s + 0.15), r * 0.6],
  ]);
  const l = Math.max(0, s - 0.1);
  (n.osc({
    w: "softsaw",
    f: t,
    det: -5,
    t: e,
    a: 0.06,
    h: l,
    d: 0.22,
    g: 0.2 * i,
    vib: 7,
    vr: 5,
    vd: 0.25,
    to: o,
  }),
    n.osc({ w: "reed", f: t, det: 6, t: e, a: 0.07, h: l, d: 0.22, g: 0.12 * i, to: o }));
}

function en(n, t, e, s, i, a) {
  (n.fm({
    f: t,
    ratio: 3.01,
    idx: 0.5 + 2.2 * i,
    idx1: 0.04,
    idt: Math.min(0.35, s),
    t: e,
    a: 0.002,
    d: s,
    g: 0.2 * i,
    to: a,
  }),
    n.osc({ f: t * 2, t: e, a: 0.002, d: s * 0.4, g: 0.045 * i, to: a }),
    n.osc({ f: t * 4.2, t: e, a: 0.001, d: 0.04, g: 0.03 * i, to: a }));
}

function Q6(n, t, e, s, i, a) {
  const o = Math.max(0.2, s),
    r = n.filt("lowpass", 400, 2.2, a);
  (n.ramp(r.frequency, [
    [e, 800 + 4200 * i],
    [e + 0.16, 720],
    [e + o + 0.05, 380],
  ]),
    n.osc({ w: "softsaw", f: t, t: e, a: 0.004, d: o, g: 0.22 * i, to: r }),
    n.osc({ w: "triangle", f: t * 2, t: e, a: 0.004, d: o * 0.5, g: 0.06 * i, to: r }));
}

function Nl(n, t, e, s, i, a = 1, o) {
  const r = n.filt("lowpass", 500, 0.6, o);
  n.ramp(r.frequency, [
    [e, 600 * a],
    [e + s * 0.4, 2300 * a],
    [e + s + 1.3, 900 * a],
  ]);
  const l = n.pan(-0.55, r),
    c = n.pan(0.55, r),
    f = Math.min(1, s * 0.35),
    d = Math.max(0, s - f);
  for (let h = 0; h < t.length; h++) {
    const u = (0.085 * i) / (1 + h * 0.12),
      m = e + h * 0.007;
    (n.osc({ w: "softsaw", f: t[h], det: -9, t: m, a: f, h: d, d: 1.4, g: u, to: l }),
      n.osc({ w: "softsaw", f: t[h], det: 9, t: m + 0.011, a: f * 1.1, h: d, d: 1.4, g: u, to: c }));
  }
  n.osc({ f: t[0] / 2, t: e, a: f, h: d, d: 1.2, g: 0.03 * i, to: r });
}

function A0(n, t, e, s, i, a = 0, o) {
  const r = n.filt("lowpass", 300, 1.2, o),
    l = 380 + 800 * a + 300 * i;
  (n.ramp(r.frequency, [
    [e, l],
    [e + 0.12, 280 + 160 * a],
    [e + s + 0.3, 220],
  ]),
    n.osc({ f: t, t: e, a: 0.008, h: s * 0.8, d: 0.14 + s * 0.2, g: 0.22 * i, to: o }),
    n.osc({ w: "softsaw", f: t, t: e, a: 0.006, h: s * 0.7, d: 0.12 + s * 0.2, g: 0.26 * i, to: r }));
}

function J6(n, t, e, s, i, a) {
  (n.osc({
    w: "glass",
    f: t,
    t: e,
    a: 0.05,
    h: Math.max(0, s - 0.1),
    d: 0.2,
    g: 0.2 * i,
    vib: 9,
    vr: 5.2,
    vd: 0.2,
    to: a,
  }),
    n.osc({ w: "triangle", f: t * 2, t: e, a: 0.07, h: Math.max(0, s - 0.12), d: 0.15, g: 0.03 * i, to: a }),
    n.noise({ flt: "bandpass", fc: t * 2, q: 1.5, t: e, a: 0.03, d: 0.12, g: 0.035 * i, to: a }));
}

function wy(n, t, e, s, i, a) {
  const o = n.filt("lowpass", 2200 + 1600 * i, 0.7, a);
  (n.osc({ w: "softsaw", f: t, det: -10, t: e, a: 0.006, h: s * 0.3, d: s, g: 0.13 * i, to: o }),
    n.osc({ w: "softsaw", f: t, det: 11, t: e, a: 0.008, h: s * 0.3, d: s, g: 0.13 * i, to: o }),
    n.noise({ flt: "bandpass", fc: 2600, q: 1, t: e, a: 0.002, d: 0.025, g: 0.03 * i, to: a }));
}

function $3(n, t, e, s, i, a) {
  const o = n.gain(1.6, a),
    r = n.ctx.createGain();
  (r.connect(n.filt("bandpass", 720, 2.2, o)),
    r.connect(n.filt("bandpass", 1150, 2.6, o)),
    r.connect(n.filt("bandpass", 2700, 3, n.gain(0.4, o))));
  const l = Math.min(0.5, s * 0.4),
    c = Math.max(0, s - l);
  for (let f = 0; f < t.length; f++) {
    const d = t[f],
      h = e + f * 0.009;
    (n.osc({
      w: "softsaw",
      f: d,
      det: -8,
      t: h,
      a: l,
      h: c,
      d: 0.7,
      g: 0.16 * i,
      vib: 10,
      vr: 5,
      vd: 0.3,
      to: r,
    }),
      n.osc({ w: "softsaw", f: d, det: 9, t: h + 0.004, a: l, h: c, d: 0.7, g: 0.16 * i, to: r }));
  }
}

function My(n, t, e, s) {
  (n.osc({ f: 150, f1: 46, ft: 0.09, t, a: 0.001, d: 0.26, g: 0.9 * e, to: s }),
    n.noise({ flt: "highpass", fc: 1800, t, a: 0.001, d: 0.012, g: 0.18 * e, to: s }));
}

function Ym(n, t, e, s = 1, i) {
  (n.osc({ f: 118 * s, f1: 58 * s, ft: 0.14, t, a: 0.002, d: 0.5, g: 0.6 * e, to: i }),
    n.osc({ w: "triangle", f: 236 * s, f1: 100 * s, ft: 0.1, t, a: 0.002, d: 0.2, g: 0.35 * e, to: i }),
    n.noise({ k: "pink", flt: "lowpass", fc: 1400, fc1: 300, t, a: 0.001, d: 0.07, g: 0.3 * e, to: i }));
}

function Sl(n, t, e, s) {
  (n.noise({ flt: "bandpass", fc: 2100, q: 0.6, t, a: 0.001, d: 0.15, g: 0.45 * e, to: s }),
    n.osc({ w: "triangle", f: 210, f1: 150, t, a: 0.001, d: 0.08, g: 0.35 * e, to: s }));
}

function MS(n, t, e, s) {
  (n.noise({ flt: "bandpass", fc: 1300, q: 1.1, t, a: 0.001, d: 0.02, g: 0.3 * e, to: s }),
    n.noise({ flt: "bandpass", fc: 1300, q: 1.1, t: t + 0.011, a: 0.001, d: 0.02, g: 0.3 * e, to: s }),
    n.noise({ flt: "bandpass", fc: 1300, q: 1.1, t: t + 0.023, a: 0.001, d: 0.13, g: 0.3 * e, to: s }));
}

function kS(n, t, e, s = !1, i) {
  n.noise({ flt: "highpass", fc: 7200, t, a: 0.001, d: s ? 0.22 : 0.05, g: 0.7 * e, to: i });
}

function SS(n, t, e, s) {
  n.noise({ flt: "bandpass", fc: 5600, q: 1.4, t, a: 0.012, d: 0.05, g: 0.5 * e, to: s });
}

function TS(n, t, e, s) {
  (n.osc({ f: 1650, t, a: 0.001, d: 0.022, g: 0.3 * e, to: s }),
    n.osc({ w: "triangle", f: 430, t, a: 0.001, d: 0.035, g: 0.3 * e, to: s }),
    n.noise({ flt: "highpass", fc: 3e3, t, a: 0.001, d: 0.008, g: 0.15 * e, to: s }));
}

function rm(n, t, e, s = 1.6, i) {
  (n.noise({ flt: "highpass", fc: 4200, t, a: 0.002, d: s, g: 0.3 * e, to: i }),
    n.noise({ flt: "bandpass", fc: 8200, q: 2, t, a: 0.002, d: s * 0.6, g: 0.18 * e, to: i }),
    n.ring(3100, [1, 1.34, 1.72, 2.31], { t, a: 0.002, d: s * 0.5, g: 0.02 * e, to: i }));
}

function tM(n, t, e, s, i) {
  n.noise({ flt: "highpass", fc: 2500, fc1: 7e3, t, a: e, d: 0.08, g: 0.22 * s, to: i });
}

function Lo(n, t, e, s, i) {
  (n.osc({ f: t * 1.12, f1: t, ft: 0.06, t: e, a: 0.002, d: 0.9, g: 0.75 * s, to: i }),
    n.osc({ f: t * 1.5, t: e, a: 0.002, d: 0.4, g: 0.2 * s, to: i }),
    n.osc({ f: t * 2, t: e, a: 0.002, d: 0.25, g: 0.1 * s, to: i }),
    n.noise({ k: "pink", flt: "lowpass", fc: 900, fc1: 200, t: e, a: 0.001, d: 0.06, g: 0.4 * s, to: i }));
}

const It = (n) => 440 * Math.pow(2, (n - 69) / 12),
  Ur = (n) => (n < 16 ? 16 : n > 19e3 ? 19e3 : n),
  ES = 0.5,
  Ud = 20,
  Nc = 2e4,
  ru = 140;

function Km(n, t, e) {
  const s = Math.max(Ud, Math.min(Nc, t)),
    i = Math.max(s * 1.01, Math.min(Nc, e));
  return n === "white"
    ? (i - s) / (Nc - Ud)
    : n === "pink"
      ? Math.log(i / s) / Math.log(Nc / Ud)
      : (Math.atan(i / ru) - Math.atan(s / ru)) / (Math.atan(Nc / ru) - Math.atan(Ud / ru));
}

function AS(n, t, e, s) {
  let i = 1;
  if (t === "lowpass") i = Km(n, Ud, e * 1.1);
  else if (t === "highpass") i = Km(n, e / 1.1, Nc);
  else if (t === "bandpass") {
    const a = Math.sqrt(1 + 1 / (4 * s * s)),
      o = 1 / (2 * s);
    i = Km(n, e * (a - o), e * (a + o)) * 1.57;
  }
  return Math.min(8, 1 / Math.sqrt(Math.max(0.0156, Math.min(1, i))));
}

class RS {
  ctx;
  canPan;
  noises = new Map();
  curves = new Map();
  waves = new Map();
  seed;
  constructor(t, e = 5370206) {
    ((this.ctx = t), (this.seed = e >>> 0), (this.canPan = typeof t.createStereoPanner == "function"));
  }
  rnd() {
    this.seed = (this.seed + 1831565813) >>> 0;
    let t = this.seed;
    return (
      (t = Math.imul(t ^ (t >>> 15), t | 1)),
      (t ^= t + Math.imul(t ^ (t >>> 7), t | 61)),
      ((t ^ (t >>> 14)) >>> 0) / 4294967296
    );
  }
  reseed(t) {
    this.seed = t >>> 0;
  }
  noise(t) {
    let e = this.noises.get(t);
    if (e) return e;
    const s = this.ctx.sampleRate,
      i = Math.floor(s * 2.5);
    e = this.ctx.createBuffer(1, i, s);
    const a = e.getChannelData(0);
    let o = t === "white" ? 19088743 : t === "pink" ? 38177486 : 20281789;
    const r = () => ((o = (Math.imul(o, 1664525) + 1013904223) >>> 0), o / 2147483648 - 1);
    if (t === "white") for (let d = 0; d < i; d++) a[d] = r();
    else if (t === "pink") {
      let d = 0,
        h = 0,
        u = 0,
        m = 0,
        x = 0,
        p = 0,
        g = 0;
      for (let y = 0; y < i; y++) {
        const v = r();
        ((d = 0.99886 * d + v * 0.0555179),
          (h = 0.99332 * h + v * 0.0750759),
          (u = 0.969 * u + v * 0.153852),
          (m = 0.8665 * m + v * 0.3104856),
          (x = 0.55 * x + v * 0.5329522),
          (p = -0.7616 * p - v * 0.016898),
          (a[y] = (d + h + u + m + x + p + g + v * 0.5362) * 0.16),
          (g = v * 0.115926));
      }
    } else {
      let d = 0,
        h = 0,
        u = 0;
      for (let m = 0; m < i; m++)
        ((d = (d + 0.02 * r()) / 1.02), (h = 0.996 * (h + d - u)), (u = d), (a[m] = h));
    }
    const l = Math.floor(s * 0.02);
    for (let d = 0; d < l; d++) {
      const h = d / l;
      a[d] = a[d] * h + a[i - l + d] * (1 - h);
    }
    let c = 0;
    for (let d = 0; d < i; d++) c += a[d] * a[d];
    const f = ES / Math.sqrt(c / i);
    for (let d = 0; d < i; d++) a[d] *= f;
    return (this.noises.set(t, e), e);
  }
  curve(t) {
    const e = Math.round(t * 10);
    let s = this.curves.get(e);
    if (s) return s;
    const i = 1024;
    s = new Float32Array(i);
    const a = Math.max(0.1, e / 10),
      o = Math.tanh(a);
    for (let r = 0; r < i; r++) {
      const l = (r / (i - 1)) * 2 - 1;
      s[r] = Math.tanh(a * l) / o;
    }
    return (this.curves.set(e, s), s);
  }
  reedCurve(t = 3.2, e = 0.24) {
    const s = `reed_${Math.round(t * 10)}_${Math.round(e * 100)}`;
    let i = this.curves.get(s);
    if (i) return i;
    const a = 1024;
    i = new Float32Array(a);
    const o = Math.max(0.2, t),
      r = Math.tanh(o * e),
      l = Math.max(Math.abs(Math.tanh(o * (1 + e)) - r), Math.abs(Math.tanh(o * (-1 + e)) - r)) || 1;
    for (let c = 0; c < a; c++) {
      const f = (c / (a - 1)) * 2 - 1;
      i[c] = (Math.tanh(o * (f + e)) - r) / l;
    }
    return (this.curves.set(s, i), i);
  }
  wave(t) {
    let e = this.waves.get(t);
    if (e) return e;
    const s = 40,
      i = new Float32Array(s + 1),
      a = new Float32Array(s + 1),
      o = [0, 1, 0.3, 0.09, 0.04, 0.015],
      r = [0, 1, 0.12, 0.55, 0.08, 0.3, 0.05, 0.14, 0.03, 0.06],
      suonaH = [0, 0.36, 0.96, 1.0, 0.91, 0.8, 0.69, 0.58, 0.49, 0.41, 0.35, 0.3, 0.26, 0.22, 0.19, 0.16, 0.14, 0.12];
    for (let l = 1; l <= s; l++)
      if (t === "suona" || t === "suona2") {
        const base =
          l < suonaH.length
            ? suonaH[l]
            : (0.12 * Math.pow(suonaH.length / l, 0.85)) * (1 + 0.16 * Math.sin(l * 0.72));
        const boost = t === "suona2" ? (l >= 3 && l <= 14 ? 1.18 : l === 1 ? 0.55 : 0.92) : 1;
        const amp = base * boost;
        const ph = l * (t === "suona2" ? 0.48 : 0.34);
        i[l] = amp * Math.cos(ph);
        a[l] = amp * Math.sin(ph);
      } else
        t === "softsaw"
          ? (a[l] = (l % 2 ? 1 : -1) / Math.pow(l, 1.45))
          : t === "softsq"
            ? (a[l] = l % 2 ? 1 / Math.pow(l, 1.35) : 0)
            : t === "glass"
              ? (a[l] = o[l] ?? 0)
              : t === "reed"
                ? (a[l] = r[l] ?? 0)
                : t === "string"
                  ? (a[l] = Math.sin(l * Math.PI * 0.13) / Math.pow(l, 1.2))
                  : (a[l] = (Math.sin(l * Math.PI * 0.29) / Math.pow(l, 0.85)) * (l % 2 ? 1 : 0.5));
    return ((e = this.ctx.createPeriodicWave(i, a)), this.waves.set(t, e), e);
  }
  impulse(t, e) {
    const s = this.ctx.sampleRate,
      i = Math.floor(s * t),
      a = this.ctx.createBuffer(2, i, s);
    for (let o = 0; o < 2; o++) {
      const r = a.getChannelData(o);
      let l = o === 0 ? 165902235 : 133474241;
      const c = () => ((l = (Math.imul(l, 1664525) + 1013904223) >>> 0), l / 2147483648 - 1);
      let f = 0;
      const d = Math.floor(s * 0.012);
      for (let x = d; x < i; x++) {
        const p = x / s,
          g = 0.55 - 0.42 * Math.min(1, p / (t * 0.7));
        f += (c() - f) * g;
        const y = Math.min(1, (x - d) / (s * 0.02));
        r[x] = f * Math.exp((-6.91 * p) / e) * y;
      }
      (o === 0 ? [0.011, 0.019, 0.027, 0.041, 0.057] : [0.013, 0.021, 0.031, 0.037, 0.061]).forEach(
        (x, p) => {
          r[Math.floor(x * s)] += (p % 2 ? -0.5 : 0.6) / (1 + p * 0.5);
        },
      );
      let u = 0;
      for (let x = 0; x < i; x++) u += r[x] * r[x];
      const m = 1 / Math.sqrt(u || 1);
      for (let x = 0; x < i; x++) r[x] *= m;
    }
    return a;
  }
}

class L1 {
  ctx;
  kit;
  out;
  t0;
  end;
  pm = 1;
  dur = 1;
  oscs = [];
  constructor(t, e, s) {
    ((this.kit = t), (this.ctx = t.ctx), (this.out = e), (this.t0 = s), (this.end = s));
  }
  rnd() {
    return this.kit.rnd();
  }
  rr(t, e) {
    return t + (e - t) * this.kit.rnd();
  }
  env(t, e, s) {
    const i = e.g ?? 1,
      a = Math.max(0.001, e.a ?? 0.002),
      o = e.h !== void 0 && e.h > 0 ? e.h : 0,
      r = Math.max(0.004, e.d);
    (t.setValueAtTime(0, s), t.linearRampToValueAtTime(i, s + a));
    const l = s + a + o;
    return (
      o > 0 && t.setValueAtTime(i, l),
      e.lin
        ? (t.linearRampToValueAtTime(0, l + r), l + r)
        : (t.setTargetAtTime(0, l, r / 5),
          t.setValueAtTime(i * 0.00674, l + r),
          t.linearRampToValueAtTime(0, l + r + 0.008),
          l + r + 0.008)
    );
  }
  setWave(t, e) {
    !e ||
      e === "sine" ||
      (e === "square" || e === "sawtooth" || e === "triangle"
        ? (t.type = e)
        : t.setPeriodicWave(this.kit.wave(e)));
  }
  total(t) {
    return Math.max(0.001, t.a ?? 0.002) + (t.h ?? 0) + t.d;
  }
  osc(t) {
    const e = this.ctx,
      s = this.t0 + (t.t ?? 0),
      i = e.createOscillator();
    (this.setWave(i, t.w),
      i.frequency.setValueAtTime(Ur(t.f * this.pm), s),
      t.f1 !== void 0 &&
        i.frequency.exponentialRampToValueAtTime(Ur(t.f1 * this.pm), s + (t.ft ?? this.total(t))),
      t.det && i.detune.setValueAtTime(t.det, s));
    const a = e.createGain(),
      o = this.env(a.gain, t, s) + 0.005;
    if (t.vib) {
      const r = e.createOscillator();
      r.frequency.value = t.vr ?? 5.5;
      const l = e.createGain();
      (l.gain.setValueAtTime(0, s + (t.vd ?? 0.12)),
        l.gain.linearRampToValueAtTime(t.vib, s + (t.vd ?? 0.12) + 0.15),
        r.connect(l),
        l.connect(i.detune),
        r.start(s),
        r.stop(o));
    }
    return (
      i.connect(a),
      a.connect(t.to ?? this.out),
      i.start(s),
      i.stop(o),
      this.oscs.push({ osc: i, det: t.det ?? 0 }),
      o > this.end && (this.end = o),
      i
    );
  }
  fm(t) {
    const e = this.ctx,
      s = this.t0 + (t.t ?? 0),
      i = this.osc(t),
      a = this.total(t),
      o = Ur(t.f * this.pm),
      r = e.createOscillator();
    (r.frequency.setValueAtTime(Ur(o * t.ratio), s),
      t.f1 !== void 0 &&
        r.frequency.exponentialRampToValueAtTime(Ur(t.f1 * this.pm * t.ratio), s + (t.ft ?? a)));
    const l = e.createGain(),
      c = o * t.ratio;
    return (
      l.gain.setValueAtTime(Math.max(0.01, t.idx * c), s),
      t.idx1 !== void 0 && l.gain.exponentialRampToValueAtTime(Math.max(0.01, t.idx1 * c), s + (t.idt ?? a)),
      r.connect(l),
      l.connect(i.frequency),
      r.start(s),
      r.stop(s + a + 0.02),
      this.oscs.push({ osc: r, det: 0 }),
      i
    );
  }
  noise(t) {
    const e = this.ctx,
      s = this.t0 + (t.t ?? 0),
      i = this.kit.noise(t.k ?? "white"),
      a = e.createBufferSource();
    ((a.buffer = i), (a.loop = !0), t.rate && (a.playbackRate.value = t.rate));
    const o = e.createGain(),
      r = t.k ?? "white",
      l = t.fc ?? 1e3,
      c = t.fc1 !== void 0 ? Math.sqrt(l * t.fc1) : l,
      f = AS(r, t.flt, c, t.q ?? 0.8),
      d = this.env(o.gain, { ...t, g: (t.g ?? 1) * f }, s) + 0.005;
    if (t.flt) {
      const h = e.createBiquadFilter();
      ((h.type = t.flt),
        (h.Q.value = t.q ?? 0.8),
        h.frequency.setValueAtTime(Ur(l * this.pm), s),
        t.fc1 !== void 0 &&
          h.frequency.exponentialRampToValueAtTime(Ur(t.fc1 * this.pm), s + (t.fct ?? this.total(t))),
        a.connect(h),
        h.connect(o));
    } else a.connect(o);
    return (
      o.connect(t.to ?? this.out),
      a.start(s, this.kit.rnd() * (i.duration - 0.3)),
      a.stop(d),
      d > this.end && (this.end = d),
      a
    );
  }
  ring(t, e, s) {
    const i = s.g ?? 1;
    for (let a = 0; a < e.length; a++)
      this.osc({ ...s, f: t * e[a], d: s.d / (1 + a * 0.45), g: i / (1 + a * 0.7) });
  }
  scatter(t, e, s, i) {
    for (let a = 0; a < t; a++) i(e + this.kit.rnd() * s, a);
  }
  filt(t, e, s = 0.8, i) {
    const a = this.ctx.createBiquadFilter();
    return (
      (a.type = t),
      (a.frequency.value = Ur(e * this.pm)),
      (a.Q.value = s),
      a.connect(i ?? this.out),
      a
    );
  }
  gain(t, e) {
    const s = this.ctx.createGain();
    return ((s.gain.value = t), s.connect(e ?? this.out), s);
  }
  drive(t, e) {
    const s = this.ctx.createWaveShaper();
    return ((s.curve = this.kit.curve(t)), s.connect(e ?? this.out), s);
  }
  pan(t, e) {
    if (!this.kit.canPan) return this.gain(1, e);
    const s = this.ctx.createStereoPanner();
    return ((s.pan.value = t), s.connect(e ?? this.out), s);
  }
  ramp(t, e, s = !0) {
    for (let i = 0; i < e.length; i++) {
      const a = this.t0 + e[i][0],
        o = e[i][1];
      i === 0
        ? t.setValueAtTime(o, a)
        : s && o > 0 && e[i - 1][1] > 0
          ? t.exponentialRampToValueAtTime(o, a)
          : t.linearRampToValueAtTime(o, a);
    }
  }
  lfo(t, e, s, i, a, o) {
    const r = this.ctx,
      l = this.t0 + i,
      c = r.createOscillator();
    (c.frequency.setValueAtTime(e, l), o !== void 0 && c.frequency.linearRampToValueAtTime(o, l + a));
    const f = r.createGain();
    ((f.gain.value = s), c.connect(f), f.connect(t), c.start(l), c.stop(l + a + 0.05));
  }
  echo(t, e, s, i, a) {
    const o = this.ctx,
      r = o.createGain(),
      l = o.createDelay(Math.max(0.05, t * 1.5));
    l.delayTime.value = t;
    const c = o.createGain();
    c.gain.value = e;
    const f = o.createGain();
    return (
      (f.gain.value = s),
      r.connect(a ?? this.out),
      r.connect(l),
      l.connect(c),
      c.connect(l),
      l.connect(f),
      f.connect(a ?? this.out),
      i > this.tail && (this.tail = i),
      r
    );
  }
  sub(t, e) {
    const s = new L1(this.kit, this.gain(t), this.t0);
    ((s.pm = this.pm), (s.dur = this.dur), e(s), s.finish(), s.end > this.end && (this.end = s.end));
  }
  tail = 0;
  finish() {
    ((this.end += this.tail), (this.tail = 0));
  }
}

function At(n, t, e, s = {}) {
  return {
    fn: e,
    label: t,
    cat: n,
    bus: "sfx",
    loud: -20,
    rev: 0.12,
    gap: 0.045,
    poly: 3,
    prio: 1,
    jitter: 0.03,
    len: 0.6,
    range: 26,
    ...s,
  };
}

const i1 = [1, 2.31, 3.87, 5.2],
  CS = [1, 1.48, 2.36, 3.2],
  Tl = [1, 1.34, 1.87, 2.6],
  ga = [1, 1.5, 2.5, 3.76],
  pl = [1, 2.01, 3.03, 4.2];
// 全新现代播报音效引擎（完全替换并移除旧铜管/号角模板）：
// 融合清脆晶体 FM 钟琴、竹木马林巴拨奏、太鼓/低频冲压、竖琴琶音与深铜锣预警
const LS = 64;

function annPluck(n, freq, t, dur, gain, bright = 1, to) {
  const f = n.filt("lowpass", 1800 + 2400 * bright, 1.1, to);
  n.ramp(f.frequency, [
    [t, 2400 + 2800 * bright],
    [t + Math.min(0.28, dur * 0.7), 650 + 500 * bright],
  ]);
  n.fm({ f: freq, ratio: 2, idx: 2.2 * bright, idx1: 0.08, idt: Math.min(0.18, dur * 0.5), t, a: 0.002, d: dur, g: gain * 0.42, to: f });
  n.osc({ w: "triangle", f: freq, t, a: 0.002, d: dur * 0.82, g: gain * 0.34, to: f });
  n.osc({ f: freq * 2, t, a: 0.001, d: Math.min(0.06, dur * 0.25), g: gain * 0.14 * bright, to: f });
}

function annCrystal(n, freq, t, dur, gain, to) {
  n.fm({ f: freq, ratio: 3.01, idx: 1.6, idx1: 0.04, idt: dur * 0.45, t, a: 0.001, d: dur, g: gain * 0.36, to });
  n.osc({ f: freq, t, a: 0.002, d: dur * 1.08, g: gain * 0.26, to });
  n.osc({ f: freq * 1.5, t: t + 0.006, a: 0.002, d: dur * 0.65, g: gain * 0.11, to });
}

function annTaiko(n, t, pitch = 1, gain = 0.85, to) {
  const d = n.drive(2.1, to);
  n.osc({ f: 132 * pitch, f1: 42 * pitch, ft: 0.16, t, a: 0.002, d: 0.38, g: gain * 0.78, to: d });
  n.osc({ w: "triangle", f: 210 * pitch, f1: 86 * pitch, ft: 0.06, t, a: 0.001, d: 0.12, g: gain * 0.38, to: d });
  n.noise({ k: "pink", flt: "bandpass", fc: 1450 * pitch, fc1: 380, q: 1.1, t, a: 0.001, d: 0.09, g: gain * 0.55, to: d });
}

function annRim(n, t, pitch = 1, gain = 0.45, to) {
  n.osc({ w: "triangle", f: 680 * pitch, f1: 420 * pitch, ft: 0.025, t, a: 0.001, d: 0.055, g: gain * 0.65, to });
  n.noise({ flt: "bandpass", fc: 3100 * pitch, q: 2.8, t, a: 0.001, d: 0.022, g: gain * 0.55, to });
}

function annGong(n, freq, t, dur, gain, dark = !1, to) {
  const ratios = dark ? [1, 1.37, 1.89, 2.53] : [1, 1.49, 2.02, 2.98];
  const flt = n.filt("lowpass", dark ? 1400 : 3800, 0.9, to);
  n.ring(freq, ratios, { t, a: 0.004, d: dur, g: gain * 0.32, to: flt });
  n.osc({ f: freq * 0.5, f1: freq * (dark ? 0.44 : 0.5), ft: dur * 0.6, t, a: 0.006, d: dur * 0.95, g: gain * 0.46, to: flt });
  n.noise({ k: "pink", flt: "bandpass", fc: dark ? 650 : 2200, fc1: dark ? 220 : 900, q: 1.2, t, a: 0.004, d: dur * 0.55, g: gain * 0.28, to: flt });
}

function annSubDrop(n, t, dur, gain, f0 = 96, f1 = 30) {
  const d = n.drive(1.8);
  n.osc({ f: f0, f1, ft: dur * 0.72, t, a: 0.004, d: dur, g: gain * 0.85, to: d });
  n.noise({ k: "pink", flt: "lowpass", fc: 920, fc1: 140, t, a: 0.002, d: dur * 0.55, g: gain * 0.36, to: d });
}

function annShimmer(n, notes, t0, step, dur, gain) {
  for (let i = 0; i < notes.length; i++) {
    annCrystal(n, It(notes[i]), t0 + i * step, dur, gain * (0.85 + 0.05 * i));
  }
}

function annDarkPulse(n, notes, t0, step, dur, gain) {
  const flt = n.filt("lowpass", 1100, 1.2);
  for (let i = 0; i < notes.length; i++) {
    const f = It(notes[i]);
    const ti = t0 + i * step;
    n.fm({ f, ratio: 1.414, idx: 2.1, idx1: 0.25, idt: dur * 0.6, t: ti, a: 0.006, d: dur, g: gain * 0.42, to: flt });
    n.osc({ w: "triangle", f: f * 0.5, t: ti, a: 0.008, d: dur * 1.05, g: gain * 0.45, to: flt });
  }
}

const PS = [
    { label: "己方", v: 0 },
    { label: "敌方", v: 1 },
  ],
  a1 = { bus: "ui", loud: -14, gap: 0.38, poly: 1, prio: 3, jitter: 0, rev: 0.28 },
  zS = {
    ann_match_start: At(
      "播报",
      "战斗开始",
      (n) => {
        // 现代竞技开局：两下紧促木梆引拍 -> 太鼓重击 + 琉璃竖琴五声音阶绽放
        annRim(n, 0, 0.92, 0.42);
        annRim(n, 0.14, 1.15, 0.52);
        annTaiko(n, 0.28, 0.95, 0.92);
        annSubDrop(n, 0.28, 0.95, 0.52, 88, 36);
        [64, 67, 71, 74, 76, 79].forEach((m, i) => {
          annPluck(n, It(m), 0.28 + i * 0.075, 0.95 - i * 0.05, 0.72, 1.15);
        });
        annShimmer(n, [83, 86, 88, 91], 0.72, 0.065, 1.05, 0.46);
        annGong(n, It(52), 0.74, 1.75, 0.5, !1);
        n.noise({ flt: "bandpass", fc: 900, fc1: 4800, fct: 0.3, q: 1.5, t: 0.02, a: 0.24, d: 0.18, g: 0.22 });
      },
      { ...a1, len: 2.5, loud: -13 },
    ),
    ann_minions_spawn: At(
      "播报",
      "小兵出击",
      (n) => {
        // 清脆行军节拍：双敲木鱼竹板 + 轻快跳跃马林巴三连音
        annRim(n, 0, 1.05, 0.48);
        annRim(n, 0.11, 1.22, 0.52);
        annTaiko(n, 0.22, 1.25, 0.75);
        annPluck(n, It(69), 0.0, 0.26, 0.66, 1.0);
        annPluck(n, It(72), 0.11, 0.26, 0.72, 1.1);
        annPluck(n, It(76), 0.22, 0.55, 0.85, 1.25);
        annCrystal(n, It(81), 0.24, 0.65, 0.45);
        annCrystal(n, It(88), 0.34, 0.55, 0.34);
      },
      { ...a1, len: 1.25, loud: -16 },
    ),
    ann_first_blood: At(
      "播报",
      "首杀",
      (n, v) => {
        const enemy = v > 0.5;
        if (!enemy) {
          // 锐利电晶破空抽击 + 燃感上升和弦
          n.noise({ flt: "bandpass", fc: 1400, fc1: 6800, fct: 0.12, q: 1.8, a: 0.004, d: 0.14, g: 0.42 });
          annTaiko(n, 0.04, 1.05, 0.95);
          annSubDrop(n, 0.04, 0.65, 0.55, 110, 38);
          annPluck(n, It(71), 0.04, 0.32, 0.78, 1.3);
          annPluck(n, It(76), 0.15, 0.38, 0.85, 1.35);
          annPluck(n, It(83), 0.27, 0.9, 0.95, 1.4);
          annShimmer(n, [83, 88, 91, 95], 0.27, 0.045, 0.95, 0.52);
        } else {
          annSubDrop(n, 0, 0.75, 0.7, 90, 28);
          annGong(n, It(49), 0.02, 1.25, 0.72, !0);
          annDarkPulse(n, [66, 63, 59], 0.04, 0.14, 0.62, 0.72);
        }
      },
      { ...a1, len: 1.7, loud: -13, variants: PS },
    ),
    ann_double_kill: At(
      "播报",
      "双杀",
      (n, v) => {
        const enemy = v > 0.5;
        if (!enemy) {
          annRim(n, 0, 1.2, 0.44);
          annTaiko(n, 0.12, 1.18, 0.82);
          annPluck(n, It(74), 0, 0.28, 0.76, 1.2);
          annPluck(n, It(79), 0.12, 0.68, 0.92, 1.35);
          annShimmer(n, [86, 91], 0.13, 0.06, 0.75, 0.52);
        } else {
          annTaiko(n, 0, 0.82, 0.72);
          annDarkPulse(n, [64, 59], 0, 0.16, 0.55, 0.68);
        }
      },
      { ...a1, len: 1.2, loud: -14, variants: PS },
    ),
    ann_triple_kill: At(
      "播报",
      "三杀",
      (n, v) => {
        const enemy = v > 0.5;
        if (!enemy) {
          annRim(n, 0, 1.1, 0.42);
          annRim(n, 0.11, 1.28, 0.48);
          annTaiko(n, 0.22, 1.12, 0.9);
          annPluck(n, It(74), 0, 0.24, 0.74, 1.2);
          annPluck(n, It(78), 0.11, 0.24, 0.8, 1.3);
          annPluck(n, It(81), 0.22, 0.75, 0.94, 1.4);
          annShimmer(n, [86, 90, 93], 0.23, 0.055, 0.85, 0.56);
        } else {
          annTaiko(n, 0, 0.8, 0.78);
          annDarkPulse(n, [66, 62, 57], 0, 0.13, 0.62, 0.72);
          annGong(n, It(45), 0.26, 0.95, 0.52, !0);
        }
      },
      { ...a1, len: 1.45, loud: -13, variants: PS },
    ),
    ann_quadra_kill: At(
      "播报",
      "四杀",
      (n, v) => {
        const enemy = v > 0.5;
        if (!enemy) {
          [0, 0.1, 0.2].forEach((t, i) => annRim(n, t, 1.05 + i * 0.15, 0.45));
          annTaiko(n, 0.3, 1.04, 0.96);
          annSubDrop(n, 0.3, 0.8, 0.58, 105, 36);
          [74, 78, 81, 86].forEach((m, i) =>
            annPluck(n, It(m), i * 0.1, i === 3 ? 0.95 : 0.26, 0.76 + i * 0.06, 1.25 + i * 0.08),
          );
          annShimmer(n, [86, 90, 93, 98], 0.31, 0.05, 1.05, 0.58);
          annGong(n, It(62), 0.31, 1.25, 0.44, !1);
        } else {
          annSubDrop(n, 0, 0.95, 0.72, 88, 28);
          annDarkPulse(n, [67, 64, 60, 55], 0, 0.12, 0.72, 0.75);
          annGong(n, It(43), 0.36, 1.25, 0.65, !0);
        }
      },
      { ...a1, len: 1.85, loud: -12, variants: PS },
    ),
    ann_penta_kill: At(
      "播报",
      "五杀",
      (n, v) => {
        const enemy = v > 0.5;
        if (!enemy) {
          // 史诗连击升阶：疾速五连晶琴冲顶 + 巨鼓轰鸣 + 星雨大琶音
          [0, 0.09, 0.18, 0.27].forEach((t, i) => annRim(n, t, 1.0 + i * 0.16, 0.5));
          annTaiko(n, 0.36, 0.96, 1.0);
          annTaiko(n, 0.52, 1.15, 0.72);
          annSubDrop(n, 0.36, 1.2, 0.68, 112, 32);
          [74, 78, 81, 86, 90].forEach((m, i) =>
            annPluck(n, It(m), i * 0.09, i === 4 ? 1.4 : 0.28, 0.78 + i * 0.06, 1.3 + i * 0.08),
          );
          annShimmer(n, [86, 90, 93, 98, 102, 105], 0.38, 0.055, 1.35, 0.62);
          annGong(n, It(50), 0.36, 2.1, 0.62, !1);
          n.noise({ flt: "highpass", fc: 5200, t: 0.36, a: 0.02, d: 1.1, g: 0.14 });
        } else {
          annSubDrop(n, 0, 1.4, 0.85, 84, 24);
          annDarkPulse(n, [69, 66, 62, 57, 50], 0, 0.11, 0.95, 0.78);
          annGong(n, It(38), 0.44, 1.9, 0.78, !0);
        }
      },
      { ...a1, len: 2.6, loud: -11, variants: PS },
    ),
    ann_killing_spree: At(
      "播报",
      "连杀 3",
      (n, v) => {
        const enemy = v > 0.5;
        if (!enemy) {
          annRim(n, 0, 1.3, 0.4);
          annPluck(n, It(76), 0, 0.2, 0.72, 1.25);
          annPluck(n, It(79), 0.09, 0.2, 0.78, 1.3);
          annPluck(n, It(83), 0.18, 0.58, 0.88, 1.35);
          annCrystal(n, It(91), 0.2, 0.62, 0.46);
        } else {
          annDarkPulse(n, [63, 60, 56], 0, 0.11, 0.48, 0.65);
        }
      },
      { ...a1, len: 1.15, loud: -15, variants: PS },
    ),
    ann_unstoppable: At(
      "播报",
      "连杀 5",
      (n, v) => {
        const enemy = v > 0.5;
        if (!enemy) {
          annTaiko(n, 0, 1.18, 0.75);
          annTaiko(n, 0.26, 1.0, 0.9);
          [76, 79, 83, 88].forEach((m, i) =>
            annPluck(n, It(m), i * 0.085, i === 3 ? 0.85 : 0.24, 0.76 + i * 0.05, 1.35),
          );
          annShimmer(n, [88, 91, 95], 0.27, 0.05, 0.88, 0.52);
        } else {
          annSubDrop(n, 0, 0.75, 0.65, 86, 30);
          annDarkPulse(n, [64, 61, 57, 52], 0, 0.1, 0.62, 0.7);
        }
      },
      { ...a1, len: 1.5, loud: -14, variants: PS },
    ),
    ann_legendary: At(
      "播报",
      "连杀 7+",
      (n, v) => {
        const enemy = v > 0.5;
        if (!enemy) {
          annTaiko(n, 0, 1.15, 0.8);
          annTaiko(n, 0.18, 1.08, 0.85);
          annTaiko(n, 0.36, 0.92, 1.0);
          annSubDrop(n, 0.36, 1.1, 0.62, 102, 34);
          [76, 80, 83, 88, 92].forEach((m, i) =>
            annPluck(n, It(m), i * 0.09, i === 4 ? 1.25 : 0.26, 0.76 + i * 0.05, 1.4),
          );
          annShimmer(n, [88, 92, 95, 100, 104], 0.38, 0.055, 1.2, 0.58);
          annGong(n, It(52), 0.38, 1.7, 0.52, !1);
        } else {
          annSubDrop(n, 0, 1.15, 0.78, 82, 26);
          annDarkPulse(n, [67, 64, 60, 55, 52], 0, 0.1, 0.82, 0.75);
          annGong(n, It(40), 0.4, 1.6, 0.72, !0);
        }
      },
      { ...a1, len: 2.3, loud: -12, variants: PS },
    ),
    ann_shutdown: At(
      "播报",
      "终结",
      (n, v) => {
        const enemy = v > 0.5;
        // 刀锋断流感：高频速降切音 + 沉稳落地钟声
        n.noise({ flt: "bandpass", fc: 5600, fc1: 720, fct: 0.16, q: 1.8, a: 0.002, d: 0.18, g: 0.48 });
        annTaiko(n, 0.12, enemy ? 0.82 : 1.08, 0.9);
        if (!enemy) {
          annPluck(n, It(88), 0, 0.22, 0.8, 1.35);
          annPluck(n, It(76), 0.12, 0.72, 0.92, 1.2);
          annCrystal(n, It(83), 0.14, 0.75, 0.54);
        } else {
          annDarkPulse(n, [72, 60], 0, 0.14, 0.65, 0.76);
          annGong(n, It(48), 0.14, 1.0, 0.55, !0);
        }
      },
      { ...a1, len: 1.35, loud: -14, variants: PS },
    ),
    ann_ace: At(
      "播报",
      "团灭",
      (n, v) => {
        const enemy = v > 0.5;
        if (!enemy) {
          annSubDrop(n, 0, 1.1, 0.68, 96, 30);
          annTaiko(n, 0, 0.9, 1.0);
          annTaiko(n, 0.22, 1.06, 0.86);
          annTaiko(n, 0.42, 0.96, 1.0);
          [64, 71, 76, 79, 83, 88].forEach((m, i) =>
            annPluck(n, It(m), 0.04 + i * 0.075, 1.1, 0.75 + i * 0.04, 1.35),
          );
          annShimmer(n, [83, 88, 91, 95, 100], 0.44, 0.06, 1.45, 0.6);
          annGong(n, It(52), 0.44, 2.2, 0.62, !1);
        } else {
          annSubDrop(n, 0, 1.5, 0.85, 78, 24);
          annGong(n, It(38), 0.02, 2.3, 0.82, !0);
          annDarkPulse(n, [62, 58, 55, 50], 0.06, 0.18, 0.95, 0.76);
        }
      },
      { ...a1, len: 2.7, loud: -12, variants: PS },
    ),
    ann_tower_destroyed: At(
      "播报",
      "摧毁防御塔",
      (n, v) => {
        const enemy = v > 0.5;
        // 塔掉了：沉重石崩低频震落 + 己方明朗捷报钟 / 敌方低沉警世铜锣
        annSubDrop(n, 0, 0.85, 0.72, 92, 28);
        n.noise({ k: "pink", flt: "lowpass", fc: 1400, fc1: 200, a: 0.004, d: 0.62, g: 0.45 });
        if (!enemy) {
          annTaiko(n, 0.04, 1.05, 0.88);
          annPluck(n, It(69), 0.06, 0.35, 0.78, 1.2);
          annPluck(n, It(76), 0.2, 0.85, 0.92, 1.35);
          annShimmer(n, [81, 85, 88], 0.22, 0.065, 1.0, 0.52);
          annGong(n, It(57), 0.22, 1.35, 0.46, !1);
        } else {
          annGong(n, It(45), 0.04, 1.65, 0.78, !0);
          annDarkPulse(n, [64, 60, 55], 0.08, 0.18, 0.75, 0.74);
        }
      },
      { ...a1, len: 2.0, loud: -14, variants: PS },
    ),
    ann_epic_spawn: At(
      "播报",
      "史诗野怪出现",
      (n) => {
        // 神秘低频地脉脉动 + 双重深铜锣回响 + 诡谲晶铃
        n.noise({ k: "brown", flt: "lowpass", fc: 260, fc1: 680, fct: 0.7, a: 0.45, d: 0.85, g: 0.48 });
        annSubDrop(n, 0.02, 0.9, 0.65, 76, 28);
        annGong(n, It(43), 0.06, 1.85, 0.68, !0);
        annTaiko(n, 0.58, 0.78, 0.95);
        annGong(n, It(50), 0.6, 1.65, 0.58, !1);
        annCrystal(n, It(79), 0.62, 0.95, 0.38);
        annCrystal(n, It(85), 0.78, 1.05, 0.34);
      },
      { ...a1, len: 2.3, loud: -14 },
    ),
    ann_epic_slain: At(
      "播报",
      "史诗野怪被击杀",
      (n, v) => {
        const enemy = v > 0.5;
        if (!enemy) {
          annTaiko(n, 0, 0.92, 0.95);
          annSubDrop(n, 0, 0.85, 0.62, 100, 34);
          [67, 72, 74, 79].forEach((m, i) =>
            annPluck(n, It(m), i * 0.095, i === 3 ? 1.05 : 0.32, 0.78 + i * 0.05, 1.3),
          );
          annShimmer(n, [84, 86, 91, 96], 0.3, 0.06, 1.15, 0.55);
          annGong(n, It(55), 0.3, 1.6, 0.52, !1);
        } else {
          annSubDrop(n, 0, 1.0, 0.75, 82, 26);
          annGong(n, It(43), 0.04, 1.7, 0.76, !0);
          annDarkPulse(n, [67, 62, 58, 53], 0.06, 0.14, 0.76, 0.72);
        }
      },
      { ...a1, len: 2.1, loud: -13, variants: PS },
    ),
    ann_super_minions: At(
      "播报",
      "超级兵出击",
      (n, v) => {
        const enemy = v > 0.5;
        // 沉稳重装战鼓三连 + 金属锁扣明响
        annTaiko(n, 0, 0.9, 0.76);
        annTaiko(n, 0.18, 0.96, 0.82);
        annTaiko(n, 0.36, 0.84, 0.96);
        if (!enemy) {
          [69, 72, 76, 81].forEach((m, i) => annPluck(n, It(m), i * 0.12, 0.55, 0.76, 1.25));
          annCrystal(n, It(88), 0.38, 0.85, 0.5);
        } else {
          annDarkPulse(n, [62, 60, 57, 53], 0, 0.12, 0.6, 0.72);
          annGong(n, It(45), 0.36, 1.15, 0.58, !0);
        }
      },
      { ...a1, len: 1.65, loud: -15, variants: PS },
    ),
    ann_victory: At(
      "播报",
      "胜利(冲击音)",
      (n) => {
        // 盛大凯旋：深鼓定音 + 阳光大调竖琴波浪 + 琉璃星尘满天
        annTaiko(n, 0, 0.88, 1.0);
        annSubDrop(n, 0, 1.2, 0.7, 94, 34);
        annGong(n, It(50), 0.02, 2.4, 0.65, !1);
        [62, 66, 69, 74, 78, 81, 86].forEach((m, i) =>
          annPluck(n, It(m), 0.04 + i * 0.065, 1.45, 0.76, 1.35),
        );
        annShimmer(n, [86, 90, 93, 98, 102], 0.48, 0.075, 1.55, 0.58);
        n.noise({ flt: "highpass", fc: 5400, t: 0.1, a: 0.08, d: 1.5, g: 0.12 });
      },
      { ...a1, len: 2.7, loud: -11 },
    ),
    ann_defeat: At(
      "播报",
      "失败(冲击音)",
      (n) => {
        // 失落余韵：沉重真空低频下坠 + 幽暗大铜锣 + 缓缓下行的孤寂钟琴
        annSubDrop(n, 0, 1.5, 0.88, 78, 22);
        annGong(n, It(38), 0.02, 2.5, 0.82, !0);
        n.noise({ k: "pink", flt: "lowpass", fc: 1400, fc1: 160, a: 0.01, d: 1.6, g: 0.42 });
        annDarkPulse(n, [69, 65, 62, 57], 0.08, 0.24, 1.15, 0.72);
        annCrystal(n, It(74), 0.95, 1.45, 0.22);
      },
      { ...a1, len: 2.8, loud: -12 },
    ),
  },
  Sy = [1, 1.52, 2.27, 3.05],
  Jd = [1, 2.76, 5.4];

function Or(n, t, e, s = 1, i = 0.42, a) {
  (n.osc({ f: 128 * s, f1: 56 * s, ft: 0.13, t, a: 0.002, d: i, g: e * 0.8, to: a }),
    n.osc({ w: "triangle", f: 250 * s, f1: 110 * s, ft: 0.08, t, a: 0.002, d: i * 0.4, g: e * 0.4, to: a }),
    n.noise({ k: "pink", flt: "lowpass", fc: 1500, fc1: 320, t, a: 0.001, d: 0.06, g: e * 0.35, to: a }));
}

function ja(n, t, e, s, i, a) {
  (n.osc({ w: "triangle", f: 210, f1: 120, ft: 0.05, t: e, a: 0.001, d: 0.09, g: i * 0.55, to: a }),
    n.noise({ k: "pink", flt: "bandpass", fc: 520, q: 1.4, t: e, a: 0.001, d: 0.045, g: i * 0.6, to: a }));
  for (let o = 0; o < Sy.length; o++) {
    const r = t * Sy[o],
      l = (i * 0.45) / (1 + o * 0.6),
      c = s / (1 + o * 0.4);
    (n.osc({ f: r, t: e, a: 0.002, d: c, g: l, to: a }),
      o < 2 && n.osc({ f: r * 1.013, t: e, a: 0.004, d: c * 0.9, g: l * 0.6, to: a }));
  }
  (n.osc({ f: t * 5.3, t: e, a: 0.001, d: Math.min(0.2, s * 0.3), g: i * 0.12, to: a }),
    n.noise({
      flt: "bandpass",
      fc: Math.min(4200, t * 4.2),
      q: 3,
      t: e,
      a: 0.001,
      d: 0.03,
      g: i * 0.3,
      to: a,
    }));
}

function Ty(n, t, e, s, i = 135, a) {
  const o = n.gain(1.5, a),
    r = n.ctx.createGain();
  (r.connect(n.filt("bandpass", 700, 3, o)),
    r.connect(n.filt("bandpass", 1150, 3.5, o)),
    r.connect(n.filt("bandpass", 2600, 3, n.gain(0.35, o))),
    n.osc({
      w: "sawtooth",
      f: i * 1.18,
      f1: i * 0.8,
      ft: e,
      t,
      a: 0.02,
      h: e * 0.3,
      d: e * 0.7,
      g: s,
      vib: 60,
      vr: 31,
      vd: 0,
      to: r,
    }),
    n.noise({ k: "pink", t, a: 0.015, h: e * 0.2, d: e * 0.8, g: s * 0.5, to: r }));
}

function Hc(n, t, e, s, i = 0.2, a) {
  (n.osc({ w: "triangle", f: 190, f1: 75, ft: 0.07, t: e, a: 0.001, d: 0.12, g: s * 0.35, to: a }),
    n.noise({ flt: "bandpass", fc: 2100, q: 0.9, t: e, a: 0.001, d: 0.035, g: s * 0.6, to: a }));
  for (let o = 0; o < Jd.length; o++)
    n.osc({ f: t * Jd[o], t: e, a: 0.001, d: i / (1 + o * 0.5), g: (s * 0.55) / (1 + o * 0.5), to: a });
  n.osc({ w: "triangle", f: t * 1.47, t: e, a: 0.001, d: i * 0.5, g: s * 0.2, to: a });
}

function Ti(n, t, e, s, i, a, o, r = 1.2, l = "white", c) {
  const f = n.filt("bandpass", i, r, c);
  (n.ramp(f.frequency, [
    [t, i],
    [t + e * 0.45, a],
    [t + e, o],
  ]),
    n.noise({ k: l, t, a: e * 0.4, d: e * 0.6, g: s * 2.4, to: f }));
}

function Si(n, t, e, s, i, a, o) {
  const r = n.filt("lowpass", 2e3, 1.3, o),
    l = Math.min(9e3, t * 7 + 1500);
  if (
    (n.ramp(r.frequency, [
      [e, l],
      [e + 0.045, Math.max(1500, t * 3.5)],
      [e + Math.max(0.1, s), Math.max(800, t * 1.6)],
    ]),
    a === void 0)
  )
    n.osc({ w: "string", f: t * 1.014, f1: t, ft: 0.035, t: e, a: 0.001, d: s, g: i * 1.5, to: r });
  else {
    const c = Math.min(0.12, s * 0.3);
    n.osc({ w: "string", f: t, f1: a, ft: c, t: e, a: 0.001, h: c * 0.6, d: s, g: i * 1.5, to: r });
  }
  (n.osc({ w: "string", f: (a ?? t) * 2.003, t: e + 0.002, a: 0.001, d: s * 0.4, g: i * 0.25, to: r }),
    n.noise({ flt: "bandpass", fc: 3400, q: 1.1, t: e, a: 0.001, d: 0.011, g: i * 0.6, to: o }),
    n.osc({ w: "triangle", f: 330, f1: 250, t: e, a: 0.001, d: 0.04, g: i * 0.25, to: o }));
}

function Zm(n, t, e, s, i, a, o) {
  (n.osc({ w: "string", f: t, t: e, a: 0.001, d: s, g: i * 1.5, to: o }),
    a && n.noise({ flt: "bandpass", fc: 3400, q: 1.1, t: e, a: 0.001, d: 0.008, g: i * 0.4, to: o }));
}

function NS(n, t, e, s) {
  const i = n.filt("bandpass", 1250, 2.2, s);
  (n.osc({ w: "reed", f: 500, f1: 430, t, a: 0.015, h: 0.05, d: 0.07, g: e, to: i }),
    n.osc({ w: "reed", f: 610, f1: 470, t: t + 0.15, a: 0.02, h: 0.08, d: 0.14, g: e * 1.1, to: i }));
}

function W0(n, t, e, s, i, a) {
  const o = n.filt("lowpass", 3e3, 0.9, a);
  (n.ramp(o.frequency, [
    [e, Math.min(12e3, t * 12)],
    [e + 0.03, Math.max(1800, t * 4)],
    [e + Math.max(0.08, s), Math.max(900, t * 2)],
  ]),
    n.osc({ w: "zhu", f: t, det: -6, t: e, a: 0.001, d: s, g: i * 1, to: o }),
    n.osc({ w: "zhu", f: t, det: 7, t: e + 0.003, a: 0.001, d: s * 0.85, g: i * 0.75, to: o }),
    n.noise({ flt: "bandpass", fc: 2600, q: 2, t: e, a: 0.001, d: 0.008, g: i * 0.5, to: a }),
    n.osc({ f: 1250, f1: 800, t: e, a: 0.001, d: 0.012, g: i * 0.15, to: a }));
}

function Od(n, t, e, s, i, a) {
  const o = n.filt("lowpass", 2600, 1.2, a);
  (n.ramp(o.frequency, [
    [e, 2600],
    [e + s * 0.8, 420],
  ]),
    n.osc({ w: "triangle", f: t * 1.16, f1: t, ft: 0.045, t: e, a: 0.001, d: s, g: i * 0.7, to: o }),
    n.osc({ w: "softsaw", f: t * 2.32, f1: t * 2, ft: 0.045, t: e, a: 0.001, d: s * 0.5, g: i * 0.3, to: o }),
    n.noise({ flt: "bandpass", fc: 1900, q: 1.6, t: e, a: 0.001, d: 0.012, g: i * 0.45, to: a }));
}

function c5(n, t, e, s, i) {
  const a = n.filt("bandpass", 600, 5, i);
  n.ramp(a.frequency, [
    [t, 600],
    [t + e, 1100],
  ]);
  const o = n.gain(0.5, a);
  (n.lfo(o.gain, 34, 0.5, t, e, 52),
    n.osc({ w: "sawtooth", f: 92, f1: 150, ft: e, t, a: e * 0.5, d: e * 0.5, g: s * 4, to: o }),
    n.noise({ k: "pink", t, a: e * 0.5, d: e * 0.5, g: s * 1.6, to: o }));
}

function th(n, t, e, s = 1, i) {
  (n.osc({ f: 520 * s, f1: 300 * s, t, a: 0.001, d: 0.045, g: e * 0.7, to: i }),
    n.osc({ w: "triangle", f: 1040 * s, f1: 600 * s, t, a: 0.001, d: 0.02, g: e * 0.3, to: i }),
    n.noise({ flt: "bandpass", fc: 1700 * s, q: 1.8, t, a: 0.001, d: 0.016, g: e * 0.5, to: i }),
    n.osc({ f: 180 * s, f1: 120 * s, t, a: 0.001, d: 0.05, g: e * 0.25, to: i }));
}

function El(n, t, e, s, i, a, o) {
  const r = Math.min(0.03, e * 0.3);
  (n.noise({ flt: "bandpass", fc: i, fc1: a, q: 7, t, a: r, d: e, g: s, to: o }),
    n.osc({ f: i * 0.98, f1: a * 0.98, t, a: r, d: e * 0.9, g: s * 0.07, to: o }));
}

function Fc(n, t, e, s, i, a, o, r, l) {
  const c = n.drive(3, n.filt("lowpass", 3e3, 0.6, l)),
    f = n.filt("lowpass", o, 2.2, c);
  (n.ramp(f.frequency, [
    [t, o],
    [t + e * 0.3, r],
    [t + e, o],
  ]),
    n.osc({
      w: "sawtooth",
      f: i,
      f1: a,
      ft: e,
      t,
      a: e * 0.12,
      h: e * 0.45,
      d: e * 0.45,
      g: s * 0.55,
      vib: 80,
      vr: 27,
      vd: 0,
      to: f,
    }),
    n.osc({
      w: "sawtooth",
      f: i * 1.49,
      f1: a * 1.45,
      ft: e,
      t,
      a: e * 0.15,
      h: e * 0.4,
      d: e * 0.4,
      g: s * 0.3,
      vib: 60,
      vr: 37,
      vd: 0,
      to: f,
    }),
    n.noise({
      k: "pink",
      flt: "bandpass",
      fc: r * 0.8,
      fc1: o,
      q: 1.5,
      t,
      a: e * 0.15,
      h: e * 0.35,
      d: e * 0.5,
      g: s * 0.5,
      to: l,
    }));
}
// 物理建模中国民间唢呐合成器（双簧芦苇哨非对称饱和 + 连续气柱滑音/打音/花舌/气颤音 + 木杆铜碗多共振峰滤波阵列）
function suonaVoice(n, notes, opts = {}) {
  if (!notes || !notes.length) return;
  const ctx = n.ctx,
    t0 = n.t0,
    pm = n.pm,
    masterGain = opts.g ?? 0.85,
    bellBright = opts.bright ?? 1,
    driveAmt = opts.drive ?? 3.1,
    vibRate = opts.vr ?? 6.2;

  let minT = Infinity,
    maxT = 0;
  for (const nt of notes) {
    const st = nt.t ?? 0,
      en = st + Math.max(0.025, nt.d ?? 0.15);
    if (st < minT) minT = st;
    if (en > maxT) maxT = en;
  }
  const tStart = t0 + Math.max(0, minT),
    tStop = t0 + maxT + 0.09,
    safeFreq = (hz) => Math.max(60, Ur(hz * pm)),
    centsRatio = (c) => Math.pow(2, c / 1200);

  // 1. 输出总控 & 高频柔化（压掉 >8.8kHz 数码毛刺，保留铜碗金属高频）
  const outGain = ctx.createGain();
  outGain.gain.setValueAtTime(0, tStart);
  outGain.gain.linearRampToValueAtTime(masterGain, tStart + 0.008);
  outGain.gain.setValueAtTime(masterGain, Math.max(tStart + 0.01, t0 + maxT + 0.03));
  outGain.gain.linearRampToValueAtTime(0, tStop);
  outGain.connect(opts.to ?? n.out);

  const airTrim = ctx.createBiquadFilter();
  airTrim.type = "lowpass";
  airTrim.frequency.value = Math.min(11000, 8600 * (0.85 + 0.25 * bellBright));
  airTrim.Q.value = 0.7;
  airTrim.connect(outGain);

  // 2. 木杆 + 铜碗并联四共振峰阵列（固定乐器体共振峰赋予唢呐极强的“人声哭嚎/呐喊”质感）
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 430;
  hp.Q.value = 0.75;

  const addFormant = (fc, q, g) => {
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = Ur(fc * (0.92 + 0.08 * bellBright));
    f.Q.value = q;
    const gn = ctx.createGain();
    gn.gain.value = g;
    hp.connect(f);
    f.connect(gn);
    gn.connect(airTrim);
  };
  addFormant(1120, 3.0, 1.02); // F1: 芦苇哨鼻腔挤压核心
  addFormant(1760, 1.15, 0.36); // 过渡桥接，避免空心感
  addFormant(2480, 4.1, 1.42 * bellBright); // F2: 铜碗高亢穿透主峰（唢呐标志性听感）
  addFormant(4180, 3.0, 0.74 * bellBright); // F3: 强吹金属炸音毛刺
  addFormant(6150, 2.1, 0.22 * bellBright); // F4: 户外空气亮泽

  // 3. 双簧芦苇哨非对称饱和（气息强时自动爆出偶次+奇次炸音谐波）
  const shaper = ctx.createWaveShaper();
  shaper.curve = n.kit.reedCurve(driveAmt, 0.23);
  shaper.oversample = "2x";
  shaper.connect(hp);

  // 4. 连续气柱呼吸包络（置于 shaper 之前，实现真实的吹气力度 -> 音色明暗/炸音联动）
  const breath = ctx.createGain();
  breath.gain.setValueAtTime(0.0001, tStart);
  breath.connect(shaper);

  // 5. 双耦合连续振荡器（单一气柱连续振动，杜绝电子琴式断音）
  const osc1 = ctx.createOscillator(),
    osc2 = ctx.createOscillator(),
    g1 = ctx.createGain(),
    g2 = ctx.createGain();
  n.setWave(osc1, "suona");
  n.setWave(osc2, "suona2");
  osc2.detune.setValueAtTime(5.5, tStart);
  g1.gain.value = 0.76;
  g2.gain.value = 0.32;
  osc1.connect(g1);
  osc2.connect(g2);
  g1.connect(breath);
  g2.connect(breath);

  // 6. 气颤音 LFO（音高颤音 + 同步气息响度颤动）
  const vibLfo = ctx.createOscillator(),
    vibPitch = ctx.createGain(),
    vibAmp = ctx.createGain();
  vibLfo.frequency.setValueAtTime(vibRate, tStart);
  vibPitch.gain.setValueAtTime(0, tStart);
  vibAmp.gain.setValueAtTime(0, tStart);
  vibLfo.connect(vibPitch);
  vibLfo.connect(vibAmp);
  vibPitch.connect(osc1.detune);
  vibPitch.connect(osc2.detune);
  vibAmp.connect(breath.gain);

  // 7. 花舌 LFO（25.5Hz 舌尖高频滚奏，仅在标有 flutter 的高潮长音激活）
  const flutLfo = ctx.createOscillator(),
    flutAmp = ctx.createGain(),
    flutPitch = ctx.createGain();
  flutLfo.frequency.setValueAtTime(25.5, tStart);
  flutAmp.gain.setValueAtTime(0, tStart);
  flutPitch.gain.setValueAtTime(0, tStart);
  flutLfo.connect(flutAmp);
  flutLfo.connect(flutPitch);
  flutAmp.connect(breath.gain);
  flutPitch.connect(osc1.detune);

  // 8. 持续哨片气流嘶声（随气息包络注入铜碗）
  const airSrc = ctx.createBufferSource();
  airSrc.buffer = n.kit.noise("white");
  airSrc.loop = true;
  const airFlt = ctx.createBiquadFilter();
  airFlt.type = "bandpass";
  airFlt.frequency.value = 3200;
  airFlt.Q.value = 2.4;
  const airGain = ctx.createGain();
  airGain.gain.setValueAtTime(0, tStart);
  airSrc.connect(airFlt);
  airFlt.connect(airGain);
  airGain.connect(hp);

  // 9. 逐音编排连续气柱轨迹（上滑音、倚音/打音、吐音气口、延迟气颤、花舌、甩腔下滑）
  const initF = safeFreq(notes[0].grace ?? notes[0].f * centsRatio(notes[0].scoop ?? 0));
  osc1.frequency.setValueAtTime(initF, tStart);
  osc2.frequency.setValueAtTime(initF, tStart);

  for (let idx = 0; idx < notes.length; idx++) {
    const nt = notes[idx],
      st = t0 + (nt.t ?? 0),
      dur = Math.max(0.028, nt.d ?? 0.16),
      en = st + dur,
      next = notes[idx + 1],
      nextSt = next ? t0 + (next.t ?? 0) : en + 0.08,
      tongue = nt.tongue !== false,
      amp = Math.max(0.15, Math.min(1.45, nt.g ?? 0.95)),
      targetF = safeFreq(nt.f);

    // 音高曲线：倚音 -> 上滑音 -> 主音稳定 -> 音中打音 -> 尾音甩腔
    let cursor = st;
    if (nt.grace) {
      const gf = safeFreq(nt.grace),
        gd = Math.min(0.042, dur * 0.25);
      osc1.frequency.setValueAtTime(gf, st);
      osc2.frequency.setValueAtTime(gf, st);
      osc1.frequency.exponentialRampToValueAtTime(targetF, st + gd);
      osc2.frequency.exponentialRampToValueAtTime(targetF, st + gd);
      cursor = st + gd;
    } else if (nt.scoop) {
      const sf = safeFreq(nt.f * centsRatio(nt.scoop)),
        sd = Math.min(nt.scoopT ?? 0.052, dur * 0.45);
      osc1.frequency.setValueAtTime(sf, st);
      osc2.frequency.setValueAtTime(sf, st);
      osc1.frequency.exponentialRampToValueAtTime(targetF, st + sd);
      osc2.frequency.exponentialRampToValueAtTime(targetF, st + sd);
      cursor = st + sd;
    } else if (idx > 0 && !tongue) {
      const gl = Math.min(nt.glide ?? 0.022, dur * 0.3);
      osc1.frequency.exponentialRampToValueAtTime(targetF, st + gl);
      osc2.frequency.exponentialRampToValueAtTime(targetF, st + gl);
      cursor = st + gl;
    } else {
      osc1.frequency.setValueAtTime(targetF, st);
      osc2.frequency.setValueAtTime(targetF, st);
    }

    // 音中快速手指打音（装饰音抖指）
    if (nt.flick) {
      const ft = st + Math.max(cursor - st + 0.01, nt.flick.at ?? dur * 0.42),
        fd = Math.min(nt.flick.dur ?? 0.036, Math.max(0.018, en - ft - 0.025)),
        ff = safeFreq(nt.flick.f);
      if (ft + fd < en - 0.015) {
        osc1.frequency.setValueAtTime(targetF, ft);
        osc2.frequency.setValueAtTime(targetF, ft);
        osc1.frequency.exponentialRampToValueAtTime(ff, ft + fd * 0.35);
        osc2.frequency.exponentialRampToValueAtTime(ff, ft + fd * 0.35);
        osc1.frequency.exponentialRampToValueAtTime(targetF, ft + fd);
        osc2.frequency.exponentialRampToValueAtTime(targetF, ft + fd);
        cursor = ft + fd;
      }
    }

    // 尾音甩腔下滑 / 上挑
    if (nt.slideTo) {
      const slideDur = Math.min(nt.slideT ?? 0.12, Math.max(0.03, en - cursor - 0.01)),
        sStart = Math.max(cursor, en - slideDur),
        endF = safeFreq(nt.slideTo);
      osc1.frequency.setValueAtTime(targetF, sStart);
      osc2.frequency.setValueAtTime(targetF, sStart);
      osc1.frequency.exponentialRampToValueAtTime(endF, en);
      osc2.frequency.exponentialRampToValueAtTime(endF, en);
    } else {
      osc1.frequency.setValueAtTime(targetF, Math.max(cursor, en - 0.008));
      osc2.frequency.setValueAtTime(targetF, Math.max(cursor, en - 0.008));
    }

    // 气息力度包络（含吐音顿挫、强吹起势与收尾）
    const atk = tongue ? Math.min(0.016, dur * 0.18) : Math.min(0.024, dur * 0.2),
      gap = next ? Math.max(0, nextSt - en) : 0.04,
      rel = gap > 0.015 ? Math.min(0.038, dur * 0.24) : 0.012;
    if (tongue && idx > 0) {
      breath.gain.setValueAtTime(Math.max(0.06, amp * 0.22), Math.max(tStart, st - 0.004));
    }
    breath.gain.linearRampToValueAtTime(amp * (tongue ? 1.12 : 1.0), st + atk);
    breath.gain.linearRampToValueAtTime(amp, st + Math.min(dur * 0.45, atk + 0.055));
    const holdEnd = Math.max(st + atk + 0.01, en - rel);
    if (nt.swell) {
      breath.gain.linearRampToValueAtTime(amp * nt.swell, holdEnd);
    } else {
      breath.gain.setValueAtTime(amp * (nt.slideTo ? 0.88 : 0.96), holdEnd);
    }
    if (!next || gap > 0.012) {
      const dropEnd = next ? Math.min(en + 0.04, nextSt - 0.006) : en + 0.045;
      breath.gain.linearRampToValueAtTime(0.001, Math.max(holdEnd + 0.004, dropEnd));
    }

    // 气流嘶声跟随
    airGain.gain.setValueAtTime(0.045 * amp, st + atk);
    if (!next || gap > 0.012) {
      airGain.gain.linearRampToValueAtTime(0.0005, en + 0.025);
    }

    // 吐音哨片喷气瞬态（真正穿过铜碗共振峰的“吐/嗒”起音）
    if (tongue) {
      n.noise({
        k: "white",
        flt: "bandpass",
        fc: 3400 + (idx % 3) * 260,
        q: 2.6,
        t: Math.max(0, nt.t ?? 0),
        a: 0.001,
        d: 0.022,
        g: 0.26 * amp,
        to: hp,
      });
    }

    // 气颤音调度（起音直吹 -> 延迟展开宽幅情感颤音）
    const vibDepth = nt.vib ?? (dur >= 0.22 ? 44 : dur >= 0.14 ? 22 : 8),
      vibDelay = Math.min(nt.vd ?? 0.075, dur * 0.42);
    vibPitch.gain.setValueAtTime(0, st);
    vibAmp.gain.setValueAtTime(0, st);
    if (vibDepth > 2 && dur > vibDelay + 0.04) {
      vibPitch.gain.setValueAtTime(0, st + vibDelay);
      vibPitch.gain.linearRampToValueAtTime(vibDepth, st + Math.min(dur * 0.8, vibDelay + 0.12));
      vibAmp.gain.setValueAtTime(0, st + vibDelay);
      vibAmp.gain.linearRampToValueAtTime(amp * 0.14, st + Math.min(dur * 0.8, vibDelay + 0.12));
    }
    vibPitch.gain.setValueAtTime(0, Math.max(st + 0.005, en - 0.015));
    vibAmp.gain.setValueAtTime(0, Math.max(st + 0.005, en - 0.015));

    // 花舌滚奏调度
    if (nt.flutter && dur >= 0.14) {
      const fOn = st + Math.min(0.04, dur * 0.2);
      flutAmp.gain.setValueAtTime(0, st);
      flutAmp.gain.linearRampToValueAtTime(amp * 0.26, fOn + 0.03);
      flutPitch.gain.setValueAtTime(0, st);
      flutPitch.gain.linearRampToValueAtTime(16, fOn + 0.03);
      flutAmp.gain.setValueAtTime(amp * 0.24, Math.max(fOn + 0.04, en - 0.03));
      flutAmp.gain.linearRampToValueAtTime(0, en);
      flutPitch.gain.linearRampToValueAtTime(0, en);
    } else {
      flutAmp.gain.setValueAtTime(0, st);
      flutPitch.gain.setValueAtTime(0, st);
    }
  }

  osc1.start(tStart);
  osc2.start(tStart);
  vibLfo.start(tStart);
  flutLfo.start(tStart);
  airSrc.start(tStart, n.kit.rnd() * (airSrc.buffer.duration - 0.3));
  osc1.stop(tStop);
  osc2.stop(tStop);
  vibLfo.stop(tStop);
  flutLfo.stop(tStop);
  airSrc.stop(tStop);
  if (tStop > n.end) n.end = tStop;
}

export { Y6, v0, K6, yr, eo, Xm, yn, rn, va, Z6, wS, Qd, ui, Qi, zl, en, Q6, Nl, A0, J6, wy, $3, My, Ym, Sl, MS, kS, SS, TS, rm, tM, Lo, It, RS, L1, At, i1, CS, Tl, ga, pl, zS, Jd, Or, ja, Ty, Hc, Ti, Si, Zm, NS, W0, Od, c5, th, El, Fc, suonaVoice };
