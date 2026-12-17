// 03-vfx.js — vfx｜8 个顶层语句｜64KB
// 对应 game.pretty.js 第 2683–4843 行
// 关键内容：
//   tg                    技能施放
//   XS                    状态与系统
//   zy                    lowpass
//   fu                    pink
//
// 由 tools/split.mjs 自动生成；手改后若重新生成会被覆盖。
import { At, El, Fc, Hc, It, Jd, NS, Od, Or, Qi, Si, Ti, Tl, Ty, W0, Zm, c5, en, ga, i1, ja, pl, suonaVoice, th, yn, zS, zl } from './01-audio.js';
import { BS, Bd, FS, HS, Iy, Jm, Ly, OS, Se, Uc, Xf, d5, gl, lu, ml, o1, p0 } from './02-data.js';
import { SFX_LIB } from './03-sfx-lib.js';

const tg = [p0, Uc, gl, d5],
  eg = Se.chijin.skills.ult.values.tick,
  Py = typeof eg == "number" && eg > 0.05 ? eg : 0.3,
  Os = { loud: -21, len: 0.5, gap: 0.1, poly: 2, prio: 2, jitter: 0.01, rev: 0.16 },
  ns = { loud: -16, len: 0.7, gap: 0.08, poly: 3, prio: 2, rev: 0.18 },
  Hr = { loud: -24, gap: 0.2, poly: 2, prio: 1, jitter: 0.02, rev: 0.16 },
  Hi = { jitter: 0 },
  // 天冬宝专属：寒霜冰晶 & 冰露原语（清脆冰棱泛音 + 冷风霜裂）
  xlIce = (n, f, t = 0, d = 0.26, g = 0.7) => {
    n.ring(f, [1, 2.28, 3.82], { t, a: 0.001, d, g: g * 0.66 });
    n.osc({ f: f * 1.004, t, a: 0.002, d: d * 0.72, g: g * 0.24 });
    n.noise({ flt: "highpass", fc: 5200, t, a: 0.001, d: Math.min(0.04, d * 0.3), g: g * 0.3 });
  },
  // 转转光标专属：实体机械鼠标微动开关原语
  flSw = (n, t = 0, g = 0.9, s = 1) => {
    n.noise({ flt: "bandpass", fc: 3900 * s, q: 2.8, t, a: 0.0005, d: 0.0055, g: g * 0.95 });
    n.osc({ w: "square", f: 1680 * s, f1: 740 * s, ft: 0.005, t, a: 0.0005, d: 0.006, g: g * 0.36, to: n.filt("bandpass", 2500 * s, 1.8) });
    n.osc({ f: 780 * s, f1: 310 * s, ft: 0.009, t, a: 0.0005, d: 0.014, g: g * 0.42 });
    n.noise({ flt: "highpass", fc: 5400 * s, t: t + 0.0075, a: 0.0005, d: 0.004, g: g * 0.55 });
  },
  GS = {
    cast_panyue_s1: At(
      "技能施放",
      "巨锹神·侧锹开道",
      (n) => {
        (Or(n, 0, 0.6, 1.15), ja(n, ml, 0.005, 0.26, 0.9), ja(n, o1, 0.1, 0.36, 1));
      },
      Os,
    ),
    cast_panyue_s2: At(
      "技能施放",
      "巨锹神·竖锹怒目",
      (n) => {
        (Or(n, 0, 0.55, 1.1),
          ja(n, ml, 0.005, 0.24, 0.8),
          Or(n, 0.12, 0.6, 0.82, 0.5),
          ja(n, Ly, 0.125, 0.5, 1));
      },
      Os,
    ),
    cast_panyue_ult: At(
      "技能施放",
      "巨锹神·跃锹砸阵",
      (n) => {
        (Or(n, 0, 0.5, 0.9, 0.3),
          Or(n, 0.09, 0.55, 1.1, 0.3),
          Or(n, 0.18, 0.65, 1.35, 0.5),
          ja(n, Ly, 0.005, 0.2, 0.5),
          ja(n, ml, 0.185, 0.6, 1.1),
          n.noise({ k: "brown", flt: "lowpass", fc: 260, a: 0.3, d: 0.3, g: 0.5 }));
      },
      { ...Os, len: 0.9, loud: -18 },
    ),
    cast_chijin_s1: At(
      "技能施放",
      "牛伟·寒钢起斧横扫",
      (n) => {
        // 寒钢长斧拔锋铮鸣 + 低沉发力沉吼
        const gr = n.filt("bandpass", 360, 2.4, n.drive(1.8));
        n.fm({ f: 920, ratio: 2.14, idx: 2.2, idx1: 0.25, idt: 0.14, a: 0.002, d: 0.22, g: 0.36 });
        n.osc({ w: "softsaw", f: 148, f1: 88, ft: 0.14, a: 0.008, d: 0.16, g: 0.48, to: gr });
        n.noise({ k: "white", flt: "highpass", fc: 3800, a: 0.002, d: 0.08, g: 0.24 });
      },
      { ...Os, len: 0.34, loud: -17 },
    ),
    cast_chijin_s2: At(
      "技能施放",
      "牛伟·蛮牛鼻息铁蹄",
      (n) => {
        // 暴躁公牛粗重喷鼻气声 + 低频铁蹄蹬地蓄力
        const sn = n.filt("bandpass", 520, 2.2, n.drive(2.1));
        n.osc({ w: "reed", f: 122, f1: 78, ft: 0.16, a: 0.01, d: 0.2, g: 0.54, to: sn });
        n.noise({ k: "white", flt: "bandpass", fc: 1450, fc1: 880, fct: 0.12, q: 2.4, a: 0.004, d: 0.14, g: 0.5 });
        n.osc({ w: "triangle", f: 118, f1: 42, ft: 0.08, t: 0.04, a: 0.002, d: 0.12, g: 0.56 });
      },
      { ...Os, len: 0.34, loud: -17 },
    ),
    cast_chijin_ult: At(
      "技能施放",
      "牛伟·双钢锁刃起旋",
      (n) => {
        // 两声递进寒钢锁刃交鸣 + 涡轮重斧高速提速轰鸣
        const dr = n.drive(2.2),
          bp = n.filt("bandpass", 620, 1.8, dr);
        n.fm({ f: 660, ratio: 2.38, idx: 2.8, idx1: 0.3, idt: 0.2, a: 0.002, d: 0.28, g: 0.36 });
        n.fm({ f: 990, ratio: 2.41, idx: 3.1, idx1: 0.35, idt: 0.24, t: 0.075, a: 0.002, d: 0.34, g: 0.4 });
        n.osc({ w: "softsaw", f: 88, f1: 210, ft: 0.38, t: 0.06, a: 0.06, d: 0.42, g: 0.48, to: bp });
        n.noise({ k: "white", flt: "bandpass", fc: 900, fc1: 2900, fct: 0.36, q: 2.0, t: 0.05, a: 0.05, d: 0.38, g: 0.42 });
      },
      { ...Os, len: 0.62, loud: -16 },
    ),
    cast_niumo_s1: At(
      "技能施放",
      "牛魔·烈焰斩(一声)",
      (n) => {
        (Jm(n, 1), Ti(n, 0, 0.16, 0.28, 520, 2100, 860));
      },
      Os,
    ),
    cast_niumo_s2: At(
      "技能施放",
      "牛魔·烈焰行军(两声)",
      (n) => {
        (Jm(n, 2), Ti(n, 0, 0.3, 0.45, 300, 1200, 700, 0.9, "pink"));
      },
      Os,
    ),
    cast_niumo_ult: At(
      "技能施放",
      "牛魔·烈焰牛魔(三声)",
      (n) => {
        (Jm(n, 3), Ti(n, 0.05, 0.55, 0.45, 340, 1500, 820, 0.9, "pink"));
      },
      { ...Os, len: 0.95, loud: -18 },
    ),
    cast_xingli_s1: At(
      "技能施放",
      "天冬宝·银针凝霜",
      (n) => {
        n.osc({ f: 1320, f1: 3480, ft: 0.08, a: 0.002, d: 0.11, g: 0.36 });
        xlIce(n, 2480, 0.03, 0.22, 0.72);
        n.noise({ flt: "bandpass", fc: 4200, fc1: 7600, fct: 0.12, q: 2.5, a: 0.005, d: 0.12, g: 0.38 });
      },
      { ...Os, rev: 0.24 },
    ),
    cast_xingli_s2: At(
      "技能施放",
      "天冬宝·回环寒阵",
      (n) => {
        n.noise({ flt: "bandpass", fc: 980, fc1: 3600, fct: 0.24, q: 2.2, a: 0.04, d: 0.24, g: 0.46 });
        n.osc({ f: 520, f1: 780, ft: 0.22, a: 0.01, d: 0.28, g: 0.34 });
        xlIce(n, 1540, 0.06, 0.32, 0.65);
      },
      { ...Os, len: 0.52, rev: 0.26 },
    ),
    cast_xingli_ult: At(
      "技能施放",
      "天冬宝·百草寒封",
      (n) => {
        n.noise({ flt: "bandpass", fc: 1400, fc1: 6400, fct: 0.45, q: 1.8, a: 0.14, d: 0.45, g: 0.5 });
        [1180, 1520, 1980, 2560].forEach((f, i) => xlIce(n, f, i * 0.065, i === 3 ? 0.52 : 0.24, 0.62 + i * 0.08));
        n.osc({ f: 165, f1: 72, ft: 0.24, t: 0.18, a: 0.01, d: 0.38, g: 0.42 });
      },
      { ...Os, len: 0.9, loud: -17, rev: 0.3 },
    ),
    cast_fengling_s1: At(
      "技能施放",
      "转转光标·蓄力单击",
      (n) => {
        flSw(n, 0, 0.95, 1.05);
        n.osc({ f: 920, f1: 1840, ft: 0.075, t: 0.01, a: 0.002, d: 0.085, g: 0.36 });
      },
      { ...Os, len: 0.22, rev: 0.05 },
    ),
    cast_fengling_s2: At(
      "技能施放",
      "转转光标·按住拖拽",
      (n) => {
        flSw(n, 0, 1.0, 0.92);
        n.osc({ f: 680, f1: 1480, ft: 0.12, t: 0.012, a: 0.004, d: 0.14, g: 0.38 });
      },
      { ...Os, len: 0.24, rev: 0.05 },
    ),
    cast_fengling_ult: At(
      "技能施放",
      "转转光标·拉框选中",
      (n) => {
        flSw(n, 0, 1.05, 0.95);
        [784, 1046, 1568, 2093].forEach((f, i) =>
          n.osc({ f, t: 0.02 + i * 0.042, a: 0.002, d: i === 3 ? 0.22 : 0.055, g: 0.34 + i * 0.05 }),
        );
        flSw(n, 0.19, 1.15, 1.2);
      },
      { ...Os, len: 0.5, loud: -17, rev: 0.08 },
    ),
    cast_yeque_s1: At(
      "技能施放",
      "心狠手辣喵·猫步突刺",
      (n) => {
        (W0(n, Bd, 0, 0.32, 1),
          n.osc({ f: 73.4, f1: 55, a: 0.01, d: 0.26, g: 0.25 }),
          n.noise({ flt: "bandpass", fc: 900, fc1: 2200, q: 4, a: 0.05, d: 0.2, g: 0.2 }));
      },
      { ...Os, ...Hi },
    ),
    cast_yeque_s2: At(
      "技能施放",
      "心狠手辣喵·三爪掷匕",
      (n) => {
        (W0(n, o1, 0, 0.22, 0.8),
          n.noise({ flt: "bandpass", fc: 2200, fc1: 6800, q: 4, t: 0.01, a: 0.03, d: 0.07, g: 0.5 }),
          n.ring(3300, Tl, { t: 0.05, a: 0.001, d: 0.2, g: 0.14 }));
      },
      { ...Os, ...Hi },
    ),
    cast_yeque_ult: At(
      "技能施放",
      "心狠手辣喵·纸箱伏击",
      (n) => {
        (W0(n, Bd, 0, 0.22, 0.8),
          W0(n, It(68), 0.13, 0.5, 1),
          n.osc({ f: 62, f1: 40, t: 0.02, a: 0.004, d: 0.24, g: 0.4 }),
          n.noise({ flt: "bandpass", fc: 1200, fc1: 500, q: 4, a: 0.05, d: 0.35, g: 0.2 }));
      },
      { ...Os, ...Hi, len: 0.8, loud: -18 },
    ),
    cast_recall: At(
      "技能施放",
      "回城·启动",
      (n) => {
        // 清澈风铃螺旋起阵 + 柔和空灵气流
        n.noise({ flt: "bandpass", fc: 1600, fc1: 4200, fct: 0.24, q: 2.2, a: 0.04, d: 0.26, g: 0.16 });
        [76, 83, 88].forEach((m, i) => {
          n.fm({ f: It(m), ratio: 3.0, idx: 1.3, idx1: 0.05, t: i * 0.055, a: 0.002, d: 0.36, g: 0.24 });
          n.osc({ f: It(m), t: i * 0.055, a: 0.004, d: 0.42, g: 0.18 });
        });
      },
      { ...Os, loud: -23, rev: 0.28 },
    ),
    cast_heal: At(
      "技能施放",
      "疗伤·启动",
      (n) => {
        // 清泉水滴气泡 + 温暖竹木音阶
        n.osc({ f: 420, f1: 780, ft: 0.09, a: 0.004, d: 0.14, g: 0.28 });
        [74, 79, 86].forEach((m, i) => {
          n.osc({ w: "triangle", f: It(m), t: 0.03 + i * 0.05, a: 0.004, d: 0.32, g: 0.24 });
          n.osc({ f: It(m) * 2, t: 0.03 + i * 0.05, a: 0.002, d: 0.12, g: 0.1 });
        });
      },
      { ...Os, loud: -22, rev: 0.24 },
    ),
    cast_flash: At(
      "技能施放",
      "闪现·启动",
      (n) => {
        // 瞬切真空抽吸 + 高频电光闪烁
        n.noise({ flt: "bandpass", fc: 2600, fc1: 9500, fct: 0.055, q: 1.8, a: 0.001, d: 0.055, g: 0.42 });
        n.fm({ f: 1480, f1: 3960, ft: 0.045, ratio: 2.5, idx: 2.2, idx1: 0.1, a: 0.001, d: 0.06, g: 0.32 });
      },
      { ...Os, loud: -24, len: 0.18 },
    ),
    fx_panyue_passive_hit: At(
      "技能特效",
      "巨锹神·覆土震地",
      (n) => {
        const t = n.drive(2);
        (n.osc({ f: 100, f1: 36, ft: 0.14, a: 0.003, d: 0.46, g: 0.5, to: t }),
          n.noise({ k: "pink", flt: "lowpass", fc: 900, fc1: 220, a: 0.003, d: 0.34, g: 0.5, to: t }),
          ja(n, 247, 0, 0.75, 1),
          n.noise({ flt: "bandpass", fc: 1500, q: 0.8, a: 0.001, d: 0.045, g: 0.7 }),
          n.scatter(3, 0.05, 0.2, (e) =>
            n.noise({
              k: "pink",
              flt: "bandpass",
              fc: n.rr(300, 800),
              q: 2,
              t: e,
              a: 0.001,
              d: 0.05,
              g: 0.25,
            }),
          ));
      },
      { ...ns, loud: -15 },
    ),
    fx_panyue_s1_dash: At(
      "技能特效",
      "巨锹神·侧锹起步",
      (n) => {
        ([0, 0.1, 0.19].forEach((t, e) => {
          (n.osc({ f: 120 - e * 8, f1: 50, t, a: 0.002, d: 0.1, g: 0.75 - e * 0.12 }),
            n.noise({ k: "pink", flt: "lowpass", fc: 700, t, a: 0.001, d: 0.04, g: 0.4 }));
        }),
          Ti(n, 0, 0.34, 0.6, 200, 950, 420, 0.9, "brown"),
          n.scatter(4, 0.02, 0.26, (t) => n.ring(n.rr(900, 1500), Jd, { t, a: 0.001, d: 0.035, g: 0.05 })));
      },
      { ...ns, loud: -19, len: 0.5 },
    ),
    fx_panyue_s1_impact: At(
      "技能特效",
      "巨锹神·侧锹撞击",
      (n) => {
        const t = n.drive(2.5);
        (n.osc({ f: 108, f1: 34, ft: 0.15, a: 0.003, d: 0.5, g: 0.6, to: t }),
          n.osc({ w: "triangle", f: 250, f1: 85, ft: 0.1, a: 0.002, d: 0.2, g: 0.4, to: t }),
          n.noise({ k: "pink", flt: "lowpass", fc: 2400, fc1: 220, a: 0.002, d: 0.3, g: 0.8, to: t }),
          n.noise({ flt: "highpass", fc: 2600, a: 0.001, d: 0.014, g: 0.5 }),
          ja(n, 294, 0, 0.7, 1.1),
          n.scatter(4, 0.08, 0.3, (e) =>
            n.osc({ f: n.rr(90, 150), f1: 50, t: e, a: 0.002, d: 0.08, g: n.rr(0.2, 0.35) }),
          ),
          n.ring(1150, Jd, { t: 0.04, a: 0.001, d: 0.12, g: 0.06 }));
      },
      { ...ns, loud: -13, len: 0.9, rev: 0.24 },
    ),
    fx_panyue_s2_cast: At(
      "技能特效",
      "巨锹神·竖锹一喝",
      (n) => {
        (n.osc({ f: 128, f1: 55, a: 0.002, d: 0.2, g: 0.6 }),
          n.noise({ k: "pink", flt: "lowpass", fc: 800, a: 0.001, d: 0.06, g: 0.5 }),
          ja(n, 262, 0, 0.9, 0.9),
          Ty(n, 0.04, 0.3, 0.9),
          n.osc({ f: 440, f1: 660, t: 0.1, a: 0.12, d: 0.5, g: 0.1 }));
      },
      { ...ns, loud: -16, len: 1 },
    ),
    fx_panyue_ult_leap: At(
      "技能特效",
      "巨锹神·腾跃",
      (n) => {
        (n.osc({ f: 115, f1: 55, a: 0.002, d: 0.12, g: 0.7 }),
          Ti(n, 0, 0.45, 0.5, 240, 1700, 900, 1, "pink"),
          Ty(n, 0, 0.22, 0.45, 150),
          n.scatter(3, 0.02, 0.2, (t) => n.ring(n.rr(800, 1300), Jd, { t, a: 0.001, d: 0.05, g: 0.05 })));
      },
      { ...ns, loud: -19, len: 0.6 },
    ),
    fx_panyue_ult_land: At(
      "技能特效",
      "巨锹神·砸地(大鼓 + 震地)",
      (n) => {
        const t = n.drive(3, n.gain(0.8));
        (n.osc({ f: 76, f1: 25, ft: 0.5, a: 0.004, d: 1.5, g: 0.75, to: t }),
          n.osc({ f: 150, f1: 48, ft: 0.2, a: 0.003, d: 0.5, g: 0.35, to: t }),
          n.osc({ f: 56, f1: 30, ft: 0.4, t: 0.07, a: 0.006, d: 1.1, g: 0.3, to: t }),
          n.noise({ k: "pink", flt: "lowpass", fc: 1800, fc1: 160, a: 0.004, d: 1.2, g: 0.9, to: t }),
          n.noise({ k: "pink", flt: "bandpass", fc: 700, q: 0.7, a: 0.01, d: 0.5, g: 0.6 }),
          n.noise({ flt: "bandpass", fc: 1200, q: 0.5, a: 0.001, d: 0.09, g: 1 }),
          n.noise({ flt: "highpass", fc: 3e3, a: 0.001, d: 0.02, g: 0.5 }),
          ja(n, 262, 0, 1.6, 0.8),
          ja(n, 392, 0.02, 1.1, 0.45),
          [0.1, 0.24, 0.4].forEach((e, s) =>
            n.noise({
              k: "pink",
              flt: "bandpass",
              fc: 900 - s * 190,
              q: 0.9,
              t: e,
              a: 0.03,
              d: 0.3,
              g: 0.6 - s * 0.1,
            }),
          ),
          n.scatter(9, 0.15, 1.1, (e) =>
            n.osc({
              f: n.rr(80, 160),
              f1: 50,
              t: e,
              a: 0.002,
              d: n.rr(0.05, 0.1),
              g: n.rr(0.12, 0.3) * (1.4 - e),
            }),
          ));
      },
      { ...ns, loud: -11, len: 2.3, gap: 0.2, poly: 2, prio: 3, rev: 0.3 },
    ),
    fx_chijin_passive_hit: At(
      "技能特效",
      "牛伟·寒钢重劈血搏",
      (n) => {
        // 沉重下劈铁砧级寒钢爆鸣 + 碎铁飞溅 + 两拍深沉嗜血心跳回血
        const t = n.drive(2.8);
        n.osc({ w: "triangle", f: 132, f1: 38, ft: 0.12, a: 0.001, d: 0.24, g: 0.68, to: t });
        n.fm({ f: 580, ratio: 2.76, idx: 3.6, idx1: 0.3, idt: 0.24, a: 0.001, d: 0.34, g: 0.42, to: t });
        n.noise({ k: "white", flt: "bandpass", fc: 2900, fc1: 950, fct: 0.08, q: 1.4, a: 0.001, d: 0.09, g: 0.64, to: t });
        [0.02, 0.065, 0.11].forEach((at, k) =>
          n.fm({ f: 2200 + k * 480, ratio: 1.93, idx: 1.8, idx1: 0.2, idt: 0.05, t: at, a: 0.001, d: 0.07, g: 0.18 }),
        );
        // 嗜血回血双心跳
        [0.11, 0.23].forEach((at, k) => {
          n.osc({ w: "sine", f: 86 - k * 10, f1: 52, ft: 0.07, t: at, a: 0.008, d: 0.11, g: 0.42 - k * 0.08 });
          n.osc({ w: "triangle", f: 988 + k * 260, t: at, a: 0.005, d: 0.11, g: 0.12 });
        });
      },
      { ...ns, loud: -15, len: 0.48 },
    ),
    fx_chijin_s1_slash: At(
      "技能特效",
      "牛伟·寒钢月牙横斩",
      (n) => {
        // 尖锐高音冷刃破风切弧 + 清亮锻钢刃鸣 + 飞溅寒钢刃片声
        const t = n.drive(2.0);
        n.noise({ k: "white", flt: "bandpass", fc: 3200, fc1: 680, fct: 0.22, q: 2.6, a: 0.008, d: 0.26, g: 0.64, to: t });
        n.fm({ f: 840, ratio: 2.41, idx: 2.8, idx1: 0.25, idt: 0.24, t: 0.02, a: 0.004, d: 0.3, g: 0.36 });
        n.osc({ w: "triangle", f: 120, f1: 48, ft: 0.14, a: 0.003, d: 0.2, g: 0.46 });
        [0.05, 0.11, 0.17].forEach((at, k) =>
          n.fm({ f: 1950 + k * 420, ratio: 2.13, idx: 1.6, idx1: 0.2, idt: 0.05, t: at, a: 0.001, d: 0.07, g: 0.18 }),
        );
      },
      { ...ns, loud: -15, len: 0.56 },
    ),
    fx_chijin_s2_dash: At(
      "技能特效",
      "牛伟·音障破空冲锋",
      (n) => {
        // 三道连环音障环穿破爆裂 + 沉重双铁蹄撞击 + 撕裂气流
        const t = n.drive(2.2);
        [0, 0.085, 0.17].forEach((at, k) => {
          n.osc({ w: "triangle", f: 145 + k * 18, f1: 46, ft: 0.065, t: at, a: 0.001, d: 0.09, g: 0.56, to: t });
          n.noise({ k: "white", flt: "bandpass", fc: 1900 + k * 550, q: 2.4, t: at, a: 0.001, d: 0.055, g: 0.44 });
        });
        n.noise({ k: "white", flt: "bandpass", fc: 2800, fc1: 950, fct: 0.24, q: 1.8, a: 0.01, d: 0.26, g: 0.46 });
        n.fm({ f: 1120, ratio: 2.27, idx: 2.0, idx1: 0.2, idt: 0.14, t: 0.17, a: 0.002, d: 0.18, g: 0.24 });
      },
      { ...ns, loud: -16, len: 0.48 },
    ),
    fx_chijin_ult_start: At(
      "技能特效",
      "牛伟·寒钢旋刃起爆",
      (n) => {
        // 炸裂级双刃寒钢共鸣 + 低频震波 + 钢铁旋风瞬间起速
        const t = n.drive(2.5);
        n.osc({ w: "triangle", f: 118, f1: 38, ft: 0.16, a: 0.002, d: 0.3, g: 0.66, to: t });
        n.fm({ f: 720, ratio: 2.41, idx: 3.4, idx1: 0.35, idt: 0.34, a: 0.002, d: 0.42, g: 0.42 });
        n.fm({ f: 1080, ratio: 2.71, idx: 2.8, idx1: 0.3, idt: 0.28, t: 0.04, a: 0.002, d: 0.36, g: 0.34 });
        n.noise({ k: "white", flt: "bandpass", fc: 1100, fc1: 3200, fct: 0.28, q: 2.2, a: 0.015, d: 0.32, g: 0.5 });
      },
      { ...ns, loud: -14, len: 0.64 },
    ),
    fx_chijin_ult_tick: At(
      "技能特效",
      "牛伟·涡轮钢刃一斩",
      (n) => {
        // 干脆锐利的多普勒高速钢刃切风声 + 金属刃锋清啸 + 碎钢火星
        const t = n.drive(1.8);
        n.noise({ k: "white", flt: "bandpass", fc: 2250, fc1: 620, fct: 0.16, q: 2.8, a: 0.006, d: 0.19, g: 0.56, to: t });
        n.fm({ f: 1320, ratio: 2.38, idx: 1.9, idx1: 0.15, idt: 0.12, a: 0.004, d: 0.16, g: 0.26 });
        n.osc({ w: "triangle", f: 96, f1: 58, ft: 0.1, a: 0.008, d: 0.14, g: 0.38 });
        n.noise({ k: "white", flt: "highpass", fc: 5200, t: 0.03, a: 0.001, d: 0.022, g: 0.26 });
      },
      { ...ns, loud: -16, len: 0.32, gap: 0.11, poly: 3, jitter: 0.05 },
    ),
    fx_niumo_s1_slash: At(
      "技能特效",
      "牛魔·烈焰斩",
      (n) => {
        (Ti(n, 0, 0.32, 0.55, 320, 2500, 620, 1.1),
          n.noise({ flt: "bandpass", fc: 900, q: 1.1, a: 0.002, d: 0.3, g: 0.5 }));
      },
      { loud: -20, len: 0.55, gap: 0.08, rev: 0.12 },
    ),
    fx_niumo_s2_spray: At(
      "技能特效",
      "牛魔·喷火",
      (n) => {
        (n.noise({ k: "pink", flt: "bandpass", fc: 1500, q: 0.9, a: 0.01, d: 0.24, g: 0.32 }),
          n.osc({ f: 120, f1: 80, a: 0.02, d: 0.2, g: 0.16 }));
      },
      { loud: -26, len: 0.3, gap: 0.02, rev: 0.08 },
    ),
    fx_niumo_ult_start: At(
      "技能特效",
      "牛魔·变身",
      (n) => {
        (Ti(n, 0, 0.6, 0.6, 260, 1600, 900, 1),
          Hc(n, 196, 0, 0.6, 0.45),
          n.noise({ k: "pink", flt: "lowpass", fc: 700, a: 0.05, d: 0.6, g: 0.4 }));
      },
      { loud: -16, len: 1, gap: 0.2, rev: 0.3 },
    ),
    fx_niumo_burst: At(
      "技能特效",
      "牛魔·引爆火焰",
      (n) => {
        (Ti(n, 0, 0.2, 0.4, 400, 2600, 800, 1),
          n.noise({ flt: "highpass", fc: 2200, a: 0.001, d: 0.14, g: 0.4 }));
      },
      { loud: -20, len: 0.35, gap: 0.04, rev: 0.1 },
    ),
    fx_xingli_passive_burst: At(
      "技能特效",
      "天冬宝·药性三叠冰裂",
      (n) => {
        // 瞬时霜锁 -> 清脆冰晶爆裂 + 碎冰四溅 + 寒气低频震击
        n.osc({ f: 1680, f1: 2620, ft: 0.045, a: 0.002, d: 0.05, g: 0.38 });
        xlIce(n, 2180, 0.045, 0.42, 0.95);
        xlIce(n, 3140, 0.06, 0.32, 0.68);
        n.osc({ f: 175, f1: 52, ft: 0.12, t: 0.045, a: 0.002, d: 0.24, g: 0.62 });
        n.noise({ flt: "highpass", fc: 4200, t: 0.045, a: 0.001, d: 0.11, g: 0.62 });
        n.scatter(6, 0.065, 0.26, (s) =>
          n.ring(n.rr(2400, 4400), [1, 2.15], { t: s, a: 0.001, d: n.rr(0.05, 0.11), g: 0.24 }),
        );
      },
      { ...ns, loud: -15, len: 0.7, rev: 0.26 },
    ),
    fx_xingli_s1_cast: At(
      "技能特效",
      "天冬宝·寒玉银针破出",
      (n) => {
        xlIce(n, 2680, 0, 0.24, 0.9);
        n.osc({ f: 1450, f1: 3900, ft: 0.05, a: 0.001, d: 0.07, g: 0.42 });
        n.noise({ flt: "bandpass", fc: 3200, fc1: 7800, fct: 0.14, q: 2.0, a: 0.004, d: 0.18, g: 0.56 });
        n.osc({ f: 185, f1: 78, ft: 0.07, a: 0.002, d: 0.1, g: 0.38 });
      },
      { ...ns, loud: -16, len: 0.45, rev: 0.22 },
    ),
    fx_xingli_s2_burst: At(
      "技能特效",
      "天冬宝·回环收脉霜爆",
      (n) => {
        // 寒风向心抽吸 -> 冰莲合脉脆响 + 霜震收尾
        n.noise({ flt: "bandpass", fc: 4200, fc1: 650, fct: 0.1, q: 2.2, a: 0.075, d: 0.035, g: 0.72 });
        n.osc({ f: 980, f1: 420, ft: 0.095, a: 0.02, d: 0.09, g: 0.36 });
        xlIce(n, 1620, 0.1, 0.44, 0.92);
        xlIce(n, 2440, 0.115, 0.34, 0.65);
        n.osc({ f: 150, f1: 46, ft: 0.16, t: 0.1, a: 0.002, d: 0.36, g: 0.64 });
        n.noise({ flt: "bandpass", fc: 5200, q: 1.3, t: 0.1, a: 0.001, d: 0.12, g: 0.54 });
      },
      { ...ns, loud: -14, len: 0.8, rev: 0.28 },
    ),
    fx_xingli_ult_cast: At(
      "技能特效",
      "天冬宝·百草冰阵展开",
      (n) => {
        // 极寒冰雾升腾 + 六瓣冰晶铃列依次点亮
        n.noise({ flt: "bandpass", fc: 1800, fc1: 6800, fct: 0.55, q: 1.6, a: 0.16, d: 0.55, g: 0.52 });
        [1240, 1480, 1760, 2120, 2640, 3160].forEach((f, i) =>
          xlIce(n, f, 0.02 + i * 0.068, 0.36, 0.52 + i * 0.06),
        );
        n.osc({ f: 132, f1: 58, ft: 0.35, t: 0.12, a: 0.04, d: 0.52, g: 0.44 });
      },
      { ...ns, loud: -15, len: 0.95, rev: 0.3 },
    ),
    fx_xingli_meteor: At(
      "技能特效",
      "天冬宝·寒针天降印地",
      (n) => {
        // 银针垂直坠落尖啸 -> 冰莲钉地脆碎
        const baseF = [1760, 1980, 2240, 2480][Math.floor(n.rnd() * 4) % 4];
        n.osc({ f: 3600, f1: 1180, ft: 0.11, a: 0.015, d: 0.1, g: 0.28 });
        n.noise({ flt: "bandpass", fc: 5200, fc1: 1600, fct: 0.11, q: 2.8, a: 0.03, d: 0.09, g: 0.38 });
        xlIce(n, baseF, 0.11, 0.34, 0.92);
        n.osc({ f: 162, f1: 52, ft: 0.12, t: 0.11, a: 0.002, d: 0.28, g: 0.56 });
        n.noise({ flt: "highpass", fc: 4800, t: 0.11, a: 0.001, d: 0.09, g: 0.48 });
      },
      { ...ns, loud: -15, len: 0.62, gap: 0.08, poly: 4, rev: 0.25 },
    ),
    fx_fengling_s1_cast: At(
      "技能特效",
      "转转光标·极速双击发射",
      (n) => {
        flSw(n, 0, 1.15, 1.0);
        flSw(n, 0.048, 1.2, 1.24);
        n.osc({ f: 1620, f1: 3180, ft: 0.055, t: 0.045, a: 0.001, d: 0.075, g: 0.42 });
        n.noise({ flt: "bandpass", fc: 3200, fc1: 6400, fct: 0.1, q: 1.8, t: 0.04, a: 0.004, d: 0.12, g: 0.38 });
      },
      { ...ns, loud: -16, len: 0.32, rev: 0.06 },
    ),
    fx_fengling_s2_dash: At(
      "技能特效",
      "转转光标·拖拽松手就绪",
      (n) => {
        // 按下拖动弹性滑音 -> 落地释放咔嗒 -> 双击暴击就绪系统提示双音
        flSw(n, 0, 0.95, 0.94);
        n.osc({ f: 540, f1: 1860, ft: 0.15, t: 0.01, a: 0.008, d: 0.16, g: 0.36 });
        n.noise({ flt: "bandpass", fc: 2200, fc1: 4800, fct: 0.16, q: 2.2, a: 0.01, d: 0.16, g: 0.34 });
        flSw(n, 0.18, 1.05, 1.12);
        n.osc({ f: 1318.5, t: 0.21, a: 0.001, d: 0.09, g: 0.42 });
        n.osc({ f: 1975.5, t: 0.26, a: 0.001, d: 0.16, g: 0.48 });
      },
      { ...ns, loud: -18, len: 0.48, rev: 0.08 },
    ),
    fx_fengling_ult_cast: At(
      "技能特效",
      "转转光标·框选锁定连点",
      (n) => {
        // 框选锁定系统清亮和弦 + 5声加速连点机械咔嗒升空
        [1046.5, 1568, 2093].forEach((f, i) =>
          n.osc({ f, t: i * 0.02, a: 0.003, d: 0.28, g: 0.32 }),
        );
        [0, 0.05, 0.092, 0.13, 0.165].forEach((t, i) => flSw(n, t, 0.95, 0.95 + i * 0.11));
        n.osc({ f: 880, f1: 2960, ft: 0.22, t: 0.04, a: 0.02, d: 0.24, g: 0.26 });
      },
      { ...ns, loud: -16, len: 0.5, rev: 0.08 },
    ),
    fx_fengling_ult_tick: At(
      "技能特效",
      "转转光标·疯狂连点雨",
      (n) => {
        n.scatter(8, 0, 0.26, (t) => {
          const p = n.rr(0.86, 1.34);
          flSw(n, t, n.rr(0.75, 1.15), p);
          n.osc({ f: 1240 * p, f1: 920 * p, ft: 0.02, t, a: 0.001, d: 0.028, g: 0.22 });
        });
      },
      { ...ns, loud: -16, len: 0.42, gap: 0.18, poly: 3, jitter: 0.05, rev: 0.05 },
    ),
    fx_yeque_s1_dash: At(
      "技能特效",
      "心狠手辣喵·猫步突刺",
      (n) => {
        (Ti(n, 0, 0.17, 0.7, 700, 5200, 1600, 2),
          n.noise({
            k: "pink",
            flt: "bandpass",
            fc: 400,
            fc1: 1500,
            fct: 0.12,
            q: 1.2,
            a: 0.02,
            d: 0.14,
            g: 0.5,
          }),
          n.ring(2900, Tl, { t: 0.05, a: 0.001, d: 0.18, g: 0.1 }),
          n.osc({ f: 98, f1: 52, a: 0.004, d: 0.16, g: 0.35 }),
          n.noise({
            flt: "bandpass",
            fc: 700,
            fc1: 1500,
            fct: 0.5,
            q: 5,
            t: 0.08,
            a: 0.15,
            d: 0.4,
            g: 0.16,
          }));
      },
      { ...ns, loud: -17, len: 0.7 },
    ),
    fx_yeque_s2_cast: At(
      "技能特效",
      "心狠手辣喵·三爪掷匕",
      (n) => {
        ([0, 0.035, 0.07].forEach((t, e) =>
          n.noise({
            flt: "bandpass",
            fc: 2800 + e * 300,
            fc1: 5600 + e * 400,
            q: 3,
            t,
            a: 0.004,
            d: 0.045,
            g: 0.7,
          }),
        ),
          n.ring(3500, Tl, { a: 0.001, d: 0.14, g: 0.06 }),
          n.noise({ k: "pink", flt: "lowpass", fc: 600, a: 0.006, d: 0.1, g: 0.35 }));
      },
      { ...ns, loud: -19, len: 0.4 },
    ),
    fx_yeque_ult_vanish: At(
      "技能特效",
      "心狠手辣喵·钻入纸箱",
      (n) => {
        const t = n.gain(1);
        (n.lfo(t.gain, 38, 0.45, 0, 0.45),
          n.noise({ flt: "bandpass", fc: 1400, fc1: 4600, fct: 0.3, q: 1.2, a: 0.05, d: 0.3, g: 0.8, to: t }),
          n.noise({ flt: "highpass", fc: 5500, a: 0.06, d: 0.26, g: 0.1, to: t }),
          W0(n, ml, 0.02, 0.4, 0.5),
          n.osc({ f: 92, f1: 45, a: 0.004, d: 0.24, g: 0.5 }));
      },
      { ...ns, loud: -18, len: 0.6, rev: 0.24 },
    ),
    fx_yeque_ult_strike: At(
      "技能特效",
      "心狠手辣喵·纸箱伏击",
      (n) => {
        const e = n.drive(3, n.gain(0.6));
        (n.noise({ flt: "highpass", fc: 3200, t: 0.045, a: 0.001, d: 0.04, g: 1.1 }),
          n.noise({ flt: "bandpass", fc: 5200, q: 1.5, t: 0.045, a: 0.001, d: 0.06, g: 0.6 }),
          n.noise({ flt: "bandpass", fc: 2600, fc1: 7e3, q: 2, t: 0.045, a: 0.004, d: 0.1, g: 0.5 }),
          n.ring(2500, Tl, { t: 0.045, a: 0.001, d: 0.45, g: 0.2 }),
          n.osc({ f: 110, f1: 36, ft: 0.13, t: 0.045 + 0.01, a: 0.003, d: 0.42, g: 0.4, to: e }),
          n.noise({
            k: "pink",
            flt: "lowpass",
            fc: 1400,
            fc1: 300,
            t: 0.045 + 0.01,
            a: 0.001,
            d: 0.07,
            g: 0.3,
            to: e,
          }),
          W0(n, ml, 0.045 + 0.02, 0.5, 0.6),
          W0(n, It(56), 0.045 + 0.03, 0.5, 0.5));
      },
      { ...ns, loud: -13, len: 0.9, prio: 3, rev: 0.24 },
    ),
    yeque_refresh: At(
      "技能特效",
      "心狠手辣喵·得手(技能刷新)",
      (n) => {
        (n.osc({ f: Uc, a: 0.001, d: 0.6, g: 0.4 }),
          n.osc({ f: Uc * 1.5, t: 0.004, a: 0.001, d: 0.4, g: 0.14 }),
          n.osc({ w: "zhu", f: Bd, a: 0.001, d: 0.12, g: 0.12 }),
          n.noise({ flt: "bandpass", fc: 2600, q: 2, a: 0.001, d: 0.008, g: 0.3 }));
      },
      { ...ns, ...Hi, bus: "ui", loud: -24, len: 0.7, gap: 0.3, poly: 1, rev: 0.26 },
    ),
    area_telegraph: At(
      "区域铺底",
      "预警圈(己方)",
      (n) => {
        // 轻盈玻璃雷达轻点
        n.fm({ f: 784, ratio: 2, idx: 0.8, idx1: 0.05, a: 0.004, d: 0.15, g: 0.26 });
        n.osc({ f: 1175, t: 0.065, a: 0.004, d: 0.18, g: 0.22 });
      },
      { ...Hr, loud: -30, len: 0.35, prio: 0 },
    ),
    area_telegraph_enemy: At(
      "区域铺底",
      "预警圈(敌方)",
      (n) => {
        // 紧迫双脉冲雷达警示音（无刺耳旧方波）
        const t = Math.min(1.1, Math.max(0.28, n.dur));
        n.fm({ f: 370, f1: 311, ft: 0.14, ratio: 1.414, idx: 2.2, idx1: 0.2, a: 0.004, d: 0.18, g: 0.36 });
        n.fm({ f: 415, f1: 554, ft: t * 0.85, ratio: 1.5, idx: 1.5, idx1: 0.1, t: 0.08, a: t * 0.72, d: 0.08, g: 0.28 });
        n.noise({ flt: "bandpass", fc: 1200, fc1: 2800, fct: t, q: 3.2, a: t * 0.75, d: 0.06, g: 0.18 });
      },
      { ...Hr, loud: -24, len: 0.65, prio: 2 },
    ),
    area_panyue_aura: At(
      "区域铺底",
      "竖锹怒目·锹阵",
      (n) => {
        const t = n.dur,
          e = Math.max(0.1, t - 0.8),
          s = n.gain(1);
        (n.lfo(s.gain, 2.2, 0.3, 0, t + 0.5),
          [147, 148.6, 223.5, 225.7, 334].forEach((i, a) =>
            n.osc({ f: i, a: 0.25, h: e, d: 0.6, g: a < 4 ? 0.22 : 0.1, to: s }),
          ),
          n.noise({ k: "brown", flt: "lowpass", fc: 240, a: 0.2, h: e, d: 0.6, g: 0.4, to: s }),
          n.noise({ k: "pink", flt: "bandpass", fc: 420, q: 1, a: 0.2, h: e, d: 0.6, g: 0.3, to: s }));
      },
      { ...Hr, loud: -30, len: 4 },
    ),
    area_panyue_fissure: At(
      "区域铺底",
      "跃盾砸阵·震裂的地面",
      (n) => {
        const t = n.dur,
          e = Math.max(0.1, t - 0.7),
          s = n.gain(1);
        (n.lfo(s.gain, 3.1, 0.25, 0, t + 0.7),
          n.noise({ k: "brown", flt: "lowpass", fc: 190, a: 0.12, h: e, d: 0.6, g: 0.7, to: s }),
          n.noise({ k: "pink", flt: "bandpass", fc: 450, q: 0.9, a: 0.12, h: e, d: 0.6, g: 0.4, to: s }),
          n.scatter(Math.round(t * 3), 0.1, Math.max(0.2, t - 0.3), (i) => {
            (n.osc({ f: n.rr(90, 170), f1: 55, t: i, a: 0.002, d: n.rr(0.04, 0.08), g: n.rr(0.2, 0.4) }),
              n.noise({
                k: "pink",
                flt: "bandpass",
                fc: n.rr(400, 1100),
                q: 2,
                t: i,
                a: 0.001,
                d: 0.04,
                g: n.rr(0.15, 0.3),
              }));
          }));
      },
      { ...Hr, loud: -24, len: 3 },
    ),
    area_chijin_spin: At(
      "区域铺底",
      "寒钢旋刃·金属涡轮啸",
      (n) => {
        // 纯粹高速金属刃片切割空气的涡轮清啸（取代旧版浊风噪音）
        const t = n.dur,
          e = Math.max(0.1, t - 0.38),
          s = 1.35 / Py,
          i = Py * 0.5,
          a = n.gain(0.5);
        n.lfo(a.gain, s, 0.38, i, t + 0.25);
        const o = n.filt("bandpass", 1320, 3.2, a);
        n.lfo(o.frequency, s, 680, i, t + 0.25);
        n.noise({ k: "white", a: 0.1, h: e, d: 0.26, g: 1.5, to: o });
        n.osc({ w: "softsq", f: 68, a: 0.12, h: e, d: 0.26, g: 0.24, to: n.filt("lowpass", 210, 0.9, a) });
        n.scatter(Math.round(t * 4), 0.06, Math.max(0.2, t - 0.15), (r) => {
          n.fm({ f: n.rr(1400, 2400), ratio: 2.38, idx: 1.4, idx1: 0.1, idt: 0.06, t: r, a: 0.001, d: 0.08, g: n.rr(0.08, 0.16) });
        });
      },
      { ...Hr, loud: -22, len: 3 },
    ),
    area_xingli_well: At(
      "区域铺底",
      "回环收脉·寒露聚阵",
      (n) => {
        const t = Math.max(0.25, n.dur);
        n.osc({ f: 520, f1: 1240, ft: t, a: t * 0.65, d: 0.08, g: 0.32 });
        n.osc({ f: 1046, f1: 2490, ft: t, a: t * 0.7, d: 0.08, g: 0.18 });
        n.noise({ flt: "bandpass", fc: 1200, fc1: 5200, fct: t, q: 2.6, a: t * 0.85, d: 0.06, g: 0.48 });
      },
      { ...Hr, loud: -24, len: 0.6, rev: 0.24 },
    ),
    area_xingli_storm: At(
      "区域铺底",
      "百草封疆·冰霜药阵",
      (n) => {
        const t = n.dur,
          e = Math.max(0.1, t - 0.6);
        const f = n.filt("bandpass", 3400, 2.2);
        n.lfo(f.frequency, 1.4, 900, 0, t);
        n.noise({ flt: "highpass", fc: 2200, a: 0.2, h: e, d: 0.45, g: 0.38, to: f });
        n.osc({ f: 587.3, a: 0.25, h: e, d: 0.45, g: 0.1 });
        n.osc({ f: 590.5, a: 0.25, h: e, d: 0.45, g: 0.08 });
        n.scatter(Math.round(t * 5), 0.08, Math.max(0.2, t - 0.2), (s) =>
          xlIce(n, n.rr(1900, 3600), s, n.rr(0.12, 0.24), n.rr(0.22, 0.42)),
        );
      },
      { ...Hr, loud: -26, len: 3, rev: 0.3 },
    ),
    area_fengling_rain: At(
      "区域铺底",
      "框选点雨·连点桌面场",
      (n) => {
        const t = n.dur,
          e = Math.max(0.1, t - 0.5);
        const g = n.gain(0.16);
        n.lfo(g.gain, 6.5, 0.06, 0, t);
        n.osc({ f: 523.25, a: 0.15, h: e, d: 0.35, g: 0.5, to: g });
        n.osc({ f: 784, a: 0.15, h: e, d: 0.35, g: 0.35, to: g });
        n.scatter(Math.round(t * 9), 0.05, Math.max(0.2, t - 0.15), (s) =>
          flSw(n, s, n.rr(0.35, 0.72), n.rr(0.85, 1.35)),
        );
      },
      { ...Hr, loud: -24, len: 3, rev: 0.06 },
    ),
    area_paperboy_suona: At(
      "区域铺底",
      "纸扎弟·真唢呐五秒独奏",
      (n) => {
        // 真实中国民间 D 调高音唢呐 5 秒连续独奏（8 套红白喜事/急板/苦音/号角/戏谑传统曲牌不重样轮换）
        // 包含上滑音、倚音、手指打音、延迟宽幅气颤音、高音花舌滚奏与尾音甩腔下滑
        const D5 = It(74),
          E5 = It(76),
          F5 = It(77),
          Fs5 = It(78),
          G5 = It(79),
          Gs5 = It(80),
          A5 = It(81),
          Bb5 = It(82),
          B5 = It(83),
          C6 = It(84),
          D6 = It(86),
          Eb6 = It(87),
          E6 = It(88),
          F6 = It(89),
          Fs6 = It(90);
        const phrases = [
          // 曲牌 0：百鸟朝凤·开声亮调（高亢上滑开声 + 急促打音 + 高音 E6 花舌爆棚 + 甩腔收尾）
          {
            opts: { g: 0.92, bright: 1.06, drive: 3.25, vr: 6.3 },
            notes: [
              { t: 0.02, d: 0.42, f: A5, scoop: -230, scoopT: 0.068, g: 1.08, swell: 1.14, vib: 52, vd: 0.08 },
              { t: 0.46, d: 0.15, f: B5, grace: D6, g: 0.96, vib: 14 },
              { t: 0.61, d: 0.14, f: D6, tongue: false, g: 1.05, vib: 16 },
              { t: 0.75, d: 0.15, f: B5, g: 0.94, vib: 14 },
              { t: 0.9, d: 0.34, f: A5, flick: { at: 0.12, f: B5, dur: 0.036 }, g: 1.02, vib: 48, vd: 0.07 },
              { t: 1.28, d: 0.14, f: Fs5, scoop: -130, g: 0.9 },
              { t: 1.42, d: 0.16, f: A5, tongue: false, g: 0.98 },
              { t: 1.58, d: 0.14, f: B5, g: 1.02 },
              { t: 1.72, d: 0.48, f: D6, scoop: -165, scoopT: 0.055, flick: { at: 0.17, f: E6, dur: 0.034 }, g: 1.12, swell: 1.14, vib: 54, vd: 0.08 },
              { t: 2.24, d: 0.13, f: D6, g: 1.04 },
              { t: 2.38, d: 0.14, f: E6, scoop: -95, g: 1.12 },
              { t: 2.53, d: 0.56, f: E6, scoop: -120, scoopT: 0.048, g: 1.18, swell: 1.08, flutter: true, vib: 42, vd: 0.12 },
              { t: 3.12, d: 0.13, f: D6, grace: E6, g: 1.04 },
              { t: 3.25, d: 0.13, f: B5, tongue: false, g: 0.98 },
              { t: 3.38, d: 0.14, f: A5, g: 0.96 },
              { t: 3.52, d: 0.14, f: Fs5, tongue: false, g: 0.92 },
              { t: 3.66, d: 0.15, f: E5, g: 0.88 },
              { t: 3.84, d: 0.16, f: A5, scoop: -185, g: 1.06 },
              { t: 4.0, d: 0.17, f: B5, tongue: false, g: 1.08 },
              { t: 4.17, d: 0.66, f: D6, scoop: -160, scoopT: 0.055, g: 1.16, vib: 58, vd: 0.09, slideTo: A5, slideT: 0.19 },
            ],
          },
          // 曲牌 1：闹阵急板·抬花轿（爽利双吐节奏 + 欢腾跳跃 + 最高音 F#6 花舌呐喊）
          {
            opts: { g: 0.92, bright: 1.1, drive: 3.3, vr: 6.6 },
            notes: [
              { t: 0.02, d: 0.13, f: D6, scoop: -150, g: 1.06 },
              { t: 0.16, d: 0.12, f: D6, g: 1.02 },
              { t: 0.29, d: 0.14, f: E6, grace: Fs6, g: 1.12 },
              { t: 0.43, d: 0.15, f: D6, tongue: false, g: 1.04 },
              { t: 0.58, d: 0.16, f: B5, g: 0.98 },
              { t: 0.75, d: 0.36, f: A5, scoop: -135, flick: { at: 0.14, f: B5, dur: 0.036 }, g: 1.04, vib: 48, vd: 0.07 },
              { t: 1.15, d: 0.14, f: B5, g: 0.98 },
              { t: 1.29, d: 0.14, f: D6, tongue: false, g: 1.06 },
              { t: 1.44, d: 0.13, f: B5, g: 0.98 },
              { t: 1.57, d: 0.13, f: A5, tongue: false, g: 0.94 },
              { t: 1.7, d: 0.14, f: Fs5, g: 0.92 },
              { t: 1.85, d: 0.36, f: A5, scoop: -170, g: 1.06, vib: 46, vd: 0.08 },
              { t: 2.25, d: 0.14, f: B5, g: 1.02 },
              { t: 2.39, d: 0.15, f: D6, g: 1.1 },
              { t: 2.55, d: 0.52, f: Fs6, scoop: -180, scoopT: 0.058, g: 1.16, flutter: true, vib: 44, vd: 0.1 },
              { t: 3.1, d: 0.16, f: E6, tongue: false, g: 1.1 },
              { t: 3.26, d: 0.16, f: D6, grace: E6, g: 1.06 },
              { t: 3.43, d: 0.14, f: B5, g: 1.0 },
              { t: 3.57, d: 0.14, f: D6, g: 1.06 },
              { t: 3.72, d: 0.15, f: E6, g: 1.12 },
              { t: 3.88, d: 0.16, f: D6, tongue: false, g: 1.08 },
              { t: 4.05, d: 0.78, f: D6, scoop: -140, flick: { at: 0.18, f: E6, dur: 0.036 }, g: 1.15, vib: 60, vd: 0.09, slideTo: G5, slideT: 0.21 },
            ],
          },
          // 曲牌 2：招魂哭调·西北苦音（纸扎弟本命丧仪高亢悲壮唢呐，带苦音哭腔滑奏与花舌长啸）
          {
            opts: { g: 0.94, bright: 0.98, drive: 3.2, vr: 5.6 },
            notes: [
              { t: 0.02, d: 0.56, f: A5, scoop: -260, scoopT: 0.085, g: 1.08, swell: 1.16, vib: 58, vd: 0.1 },
              { t: 0.61, d: 0.18, f: C6, scoop: -110, g: 1.1 },
              { t: 0.79, d: 0.18, f: Bb5, tongue: false, g: 1.02 },
              { t: 0.97, d: 0.42, f: A5, flick: { at: 0.15, f: C6, dur: 0.038 }, g: 1.04, vib: 54, vd: 0.08, slideTo: G5, slideT: 0.11 },
              { t: 1.44, d: 0.18, f: F5, scoop: -120, g: 0.94 },
              { t: 1.62, d: 0.2, f: E5, tongue: false, g: 0.9 },
              { t: 1.84, d: 0.44, f: A5, scoop: -240, scoopT: 0.072, g: 1.1, vib: 52, vd: 0.08 },
              { t: 2.31, d: 0.16, f: C6, g: 1.1 },
              { t: 2.48, d: 0.62, f: D6, scoop: -175, scoopT: 0.06, g: 1.18, swell: 1.12, flutter: true, vib: 50, vd: 0.11 },
              { t: 3.14, d: 0.17, f: E6, scoop: -95, g: 1.16 },
              { t: 3.31, d: 0.22, f: D6, tongue: false, g: 1.08, slideTo: C6, slideT: 0.09 },
              { t: 3.55, d: 0.18, f: Bb5, g: 1.02 },
              { t: 3.74, d: 0.2, f: A5, tongue: false, g: 1.0 },
              { t: 3.96, d: 0.86, f: A5, scoop: -165, flick: { at: 0.22, f: C6, dur: 0.038 }, g: 1.14, vib: 62, vd: 0.1, slideTo: E5, slideT: 0.26 },
            ],
          },
          // 曲牌 3：喜洋洋·脆亮跳音（欢快五声跳进 + 俏皮连打 + 亮丽上扬收束）
          {
            opts: { g: 0.91, bright: 1.12, drive: 3.15, vr: 6.8 },
            notes: [
              { t: 0.02, d: 0.14, f: A5, scoop: -120, g: 1.02 },
              { t: 0.17, d: 0.14, f: B5, g: 1.04 },
              { t: 0.32, d: 0.15, f: D6, grace: E6, g: 1.1 },
              { t: 0.48, d: 0.14, f: E6, g: 1.12 },
              { t: 0.63, d: 0.28, f: D6, flick: { at: 0.1, f: E6, dur: 0.032 }, g: 1.08, vib: 40, vd: 0.06 },
              { t: 0.94, d: 0.13, f: B5, g: 0.98 },
              { t: 1.08, d: 0.13, f: A5, tongue: false, g: 0.96 },
              { t: 1.22, d: 0.14, f: B5, g: 1.02 },
              { t: 1.37, d: 0.3, f: D6, scoop: -110, g: 1.08, vib: 44, vd: 0.07 },
              { t: 1.72, d: 0.13, f: E6, g: 1.12 },
              { t: 1.86, d: 0.13, f: Fs6, grace: E6, g: 1.15 },
              { t: 2.0, d: 0.14, f: E6, tongue: false, g: 1.1 },
              { t: 2.15, d: 0.14, f: D6, g: 1.06 },
              { t: 2.3, d: 0.34, f: B5, flick: { at: 0.12, f: D6, dur: 0.034 }, g: 1.04, vib: 48, vd: 0.07 },
              { t: 2.68, d: 0.13, f: A5, g: 0.96 },
              { t: 2.82, d: 0.13, f: Fs5, g: 0.92 },
              { t: 2.96, d: 0.14, f: A5, scoop: -130, g: 1.02 },
              { t: 3.11, d: 0.14, f: B5, g: 1.06 },
              { t: 3.26, d: 0.44, f: E6, scoop: -145, g: 1.16, flutter: true, vib: 42, vd: 0.09 },
              { t: 3.74, d: 0.15, f: D6, grace: E6, g: 1.08 },
              { t: 3.9, d: 0.15, f: B5, g: 1.02 },
              { t: 4.06, d: 0.76, f: D6, scoop: -150, flick: { at: 0.18, f: E6, dur: 0.034 }, g: 1.16, vib: 56, vd: 0.08, slideTo: Fs6, slideT: 0.16 },
            ],
          },
          // 曲牌 4：将军令·威武出征调（低八度起势大跳 + 铿锵附点号角 + 高音长鸣压阵）
          {
            opts: { g: 0.95, bright: 1.04, drive: 3.4, vr: 5.9 },
            notes: [
              { t: 0.02, d: 0.24, f: D5, scoop: -120, g: 1.04 },
              { t: 0.28, d: 0.14, f: A5, scoop: -180, g: 1.1 },
              { t: 0.44, d: 0.42, f: A5, flick: { at: 0.14, f: B5, dur: 0.036 }, g: 1.12, swell: 1.1, vib: 44, vd: 0.08 },
              { t: 0.9, d: 0.14, f: B5, g: 1.04 },
              { t: 1.05, d: 0.14, f: A5, g: 1.02 },
              { t: 1.2, d: 0.16, f: Fs5, g: 0.96 },
              { t: 1.38, d: 0.36, f: E5, scoop: -95, g: 0.98, vib: 42, vd: 0.08 },
              { t: 1.78, d: 0.16, f: A5, scoop: -195, g: 1.08 },
              { t: 1.96, d: 0.16, f: B5, g: 1.1 },
              { t: 2.14, d: 0.56, f: D6, scoop: -165, scoopT: 0.055, g: 1.18, swell: 1.14, vib: 50, vd: 0.09 },
              { t: 2.74, d: 0.14, f: D6, g: 1.08 },
              { t: 2.9, d: 0.14, f: E6, g: 1.14 },
              { t: 3.06, d: 0.48, f: E6, scoop: -110, g: 1.18, flutter: true, vib: 46, vd: 0.1 },
              { t: 3.58, d: 0.16, f: D6, g: 1.08 },
              { t: 3.76, d: 0.18, f: B5, g: 1.04 },
              { t: 3.96, d: 0.86, f: A5, scoop: -140, flick: { at: 0.2, f: D6, dur: 0.038 }, g: 1.15, swell: 1.1, vib: 54, vd: 0.09, slideTo: D5, slideT: 0.24 },
            ],
          },
          // 曲牌 5：一枝花·苍凉高腔（豫鲁风格大滑音长腔 + 跌宕婉转哭韵 + 悠长尾音）
          {
            opts: { g: 0.93, bright: 1.0, drive: 3.25, vr: 5.4 },
            notes: [
              { t: 0.02, d: 0.64, f: G5, scoop: -280, scoopT: 0.095, g: 1.06, swell: 1.18, vib: 60, vd: 0.11 },
              { t: 0.7, d: 0.22, f: A5, scoop: -110, g: 1.08, slideTo: G5, slideT: 0.08 },
              { t: 0.95, d: 0.36, f: E5, scoop: -90, g: 0.94, vib: 48, vd: 0.09 },
              { t: 1.36, d: 0.18, f: G5, scoop: -150, g: 1.02 },
              { t: 1.56, d: 0.18, f: A5, tongue: false, g: 1.08 },
              { t: 1.76, d: 0.68, f: D6, scoop: -220, scoopT: 0.08, flick: { at: 0.24, f: E6, dur: 0.038 }, g: 1.18, swell: 1.15, vib: 62, vd: 0.1, slideTo: C6, slideT: 0.14 },
              { t: 2.5, d: 0.22, f: A5, scoop: -95, g: 1.06 },
              { t: 2.74, d: 0.2, f: G5, tongue: false, g: 1.0 },
              { t: 2.96, d: 0.44, f: A5, scoop: -180, g: 1.12, flutter: true, vib: 52, vd: 0.1 },
              { t: 3.44, d: 0.18, f: G5, g: 1.02 },
              { t: 3.64, d: 0.2, f: E5, tongue: false, g: 0.96 },
              { t: 3.88, d: 0.92, f: G5, scoop: -240, scoopT: 0.085, g: 1.14, swell: 1.12, vib: 64, vd: 0.11, slideTo: D5, slideT: 0.28 },
            ],
          },
          // 曲牌 6：闹洞房·戏谑逗趣调（俏皮大滑音甩鞭 + 一问一答急促颤指 + 鬼畜高低跳）
          {
            opts: { g: 0.92, bright: 1.14, drive: 3.35, vr: 7.2 },
            notes: [
              { t: 0.02, d: 0.22, f: E6, scoop: -340, scoopT: 0.08, g: 1.14, slideTo: A5, slideT: 0.11 },
              { t: 0.28, d: 0.12, f: A5, g: 0.98 },
              { t: 0.42, d: 0.12, f: B5, g: 1.02 },
              { t: 0.56, d: 0.12, f: D6, g: 1.08 },
              { t: 0.7, d: 0.24, f: E6, scoop: -140, g: 1.14, slideTo: B5, slideT: 0.11 },
              { t: 1.0, d: 0.13, f: Fs5, scoop: -110, g: 0.94 },
              { t: 1.15, d: 0.13, f: A5, g: 1.0 },
              { t: 1.3, d: 0.13, f: B5, g: 1.04 },
              { t: 1.45, d: 0.13, f: A5, g: 0.98 },
              { t: 1.6, d: 0.26, f: D6, flick: { at: 0.09, f: E6, dur: 0.032 }, g: 1.1, vib: 48, vd: 0.06 },
              { t: 1.92, d: 0.12, f: Fs6, scoop: -220, g: 1.16 },
              { t: 2.06, d: 0.12, f: E6, g: 1.1 },
              { t: 2.2, d: 0.12, f: D6, g: 1.06 },
              { t: 2.34, d: 0.12, f: B5, g: 1.0 },
              { t: 2.48, d: 0.42, f: Fs6, scoop: -320, scoopT: 0.075, g: 1.18, flutter: true, vib: 46, vd: 0.09, slideTo: A5, slideT: 0.16 },
              { t: 2.96, d: 0.14, f: B5, grace: D6, g: 1.04 },
              { t: 3.12, d: 0.14, f: D6, g: 1.08 },
              { t: 3.28, d: 0.14, f: B5, g: 1.02 },
              { t: 3.44, d: 0.14, f: D6, g: 1.08 },
              { t: 3.6, d: 0.15, f: E6, g: 1.14 },
              { t: 3.78, d: 0.16, f: Fs6, scoop: -120, g: 1.16 },
              { t: 3.98, d: 0.84, f: E6, scoop: -180, flick: { at: 0.18, f: Fs6, dur: 0.034 }, g: 1.16, vib: 58, vd: 0.08, slideTo: E5, slideT: 0.26 },
            ],
          },
          // 曲牌 7：大出殡·阴风绕梁（阴森小三度/增二度异域丧乐 + 鬼魅急颤 + 循环换气尖啸）
          {
            opts: { g: 0.94, bright: 0.96, drive: 3.3, vr: 6.0 },
            notes: [
              { t: 0.02, d: 0.48, f: A5, scoop: -210, scoopT: 0.075, g: 1.06, swell: 1.14, vib: 56, vd: 0.09 },
              { t: 0.54, d: 0.18, f: C6, scoop: -95, g: 1.1 },
              { t: 0.74, d: 0.24, f: Eb6, scoop: -140, g: 1.14, slideTo: D6, slideT: 0.1 },
              { t: 1.02, d: 0.34, f: C6, flick: { at: 0.12, f: D6, dur: 0.036 }, g: 1.08, vib: 52, vd: 0.08 },
              { t: 1.4, d: 0.2, f: A5, scoop: -110, g: 1.02 },
              { t: 1.62, d: 0.22, f: Gs5, tongue: false, g: 0.96, vib: 48, vd: 0.06 },
              { t: 1.88, d: 0.42, f: A5, scoop: -190, g: 1.08, swell: 1.12, vib: 58, vd: 0.09 },
              { t: 2.34, d: 0.16, f: C6, g: 1.1 },
              { t: 2.52, d: 0.16, f: D6, g: 1.14 },
              { t: 2.7, d: 0.62, f: F6, scoop: -185, scoopT: 0.06, g: 1.18, swell: 1.1, flutter: true, vib: 54, vd: 0.1 },
              { t: 3.36, d: 0.18, f: Eb6, tongue: false, g: 1.12, slideTo: D6, slideT: 0.08 },
              { t: 3.58, d: 0.18, f: C6, g: 1.06 },
              { t: 3.78, d: 0.18, f: Bb5, tongue: false, g: 1.02 },
              { t: 4.0, d: 0.84, f: A5, scoop: -155, flick: { at: 0.22, f: C6, dur: 0.038 }, g: 1.14, vib: 64, vd: 0.1, slideTo: D5, slideT: 0.27 },
            ],
          },
        ];
        // 连续释放不重样：记录上次曲牌索引，每次必换新曲调
        const prevIdx = globalThis.__pbSuonaLastIdx ?? -1;
        let idx = Math.floor(n.rnd() * phrases.length);
        if (idx === prevIdx) idx = (idx + 1 + Math.floor(n.rnd() * (phrases.length - 1))) % phrases.length;
        globalThis.__pbSuonaLastIdx = idx;
        const chosen = phrases[idx],
          dur = Math.max(1.2, n.dur || 5),
          scale = dur / 4.88,
          scaled = chosen.notes.map((nt) => ({
            ...nt,
            t: nt.t * scale,
            d: nt.d * scale,
            scoopT: nt.scoopT ? nt.scoopT * Math.min(1.15, scale) : undefined,
            slideT: nt.slideT ? nt.slideT * Math.min(1.2, scale) : undefined,
            flick: nt.flick ? { ...nt.flick, at: nt.flick.at * scale } : undefined,
          }));
        suonaVoice(n, scaled, chosen.opts);
      },
      { loud: -13, len: 5, gap: 0.1, poly: 2, prio: 3, jitter: 0, rev: 0.24, range: 30 },
    ),
  },
  VS = {
    atk_panyue_swing: 0.57,
    atk_panyue_hit: 0.797,
    atk_chijin_swing: 0.517,
    atk_chijin_hit: 0.694,
    atk_xingli_charge: 0.85,
    atk_xingli_launch: 0.9,
    atk_xingli_hit: 0.95,
    atk_fengling_draw: 0.8,
    atk_fengling_launch: 0.95,
    atk_fengling_hit: 0.95,
    atk_yeque_swing: 0.446,
    atk_yeque_hit: 1.239,
    minion_swing: 1,
    minion_melee_hit: 1,
    minion_ranged_launch: 1,
    minion_ranged_hit: 1,
    minion_siege_launch: 1,
    minion_siege_hit: 1,
    super_hit: 1,
    monster_swing: 1,
    monster_hit: 1,
    monster_spit_launch: 1,
    monster_spit_hit: 1,
    epic_hit: 1,
    monster_spawn: 1,
    tower_charge: 1,
    tower_launch: 1,
    tower_hit: 1,
    tower_hit_player: 1,
    fx_hit_physical: 1,
    fx_hit_magic: 1,
    fx_hit_crit: 1,
    fx_hit_tower: 1,
    xingli_s1_fly: 0.72,
    xingli_s1_hit: 0.92,
    fengling_s1_fly: 0.68,
    fengling_s1_hit: 0.95,
    yeque_s2_fly: 0.27,
    yeque_s2_hit: 1.289,
    proj_fizzle: 1,
    cast_panyue_s1: 0.539,
    cast_panyue_s2: 0.597,
    cast_panyue_ult: 0.679,
    cast_chijin_s1: 0.713,
    cast_chijin_s2: 0.554,
    cast_chijin_ult: 0.543,
    cast_xingli_s1: 0.85,
    cast_xingli_s2: 0.85,
    cast_xingli_ult: 0.9,
    cast_fengling_s1: 0.9,
    cast_fengling_s2: 0.9,
    cast_fengling_ult: 0.92,
    cast_yeque_s1: 0.75,
    cast_yeque_s2: 0.813,
    cast_yeque_ult: 0.85,
    cast_recall: 1,
    cast_heal: 1,
    cast_flash: 1,
    fx_panyue_passive_hit: 0.677,
    fx_panyue_s1_dash: 0.799,
    fx_panyue_s1_impact: 0.604,
    fx_panyue_s2_cast: 0.799,
    fx_panyue_ult_leap: 0.85,
    fx_panyue_ult_land: 0.555,
    fx_chijin_passive_hit: 0.581,
    fx_chijin_s1_slash: 1.028,
    fx_chijin_s2_dash: 0.831,
    fx_chijin_ult_start: 1.034,
    fx_chijin_ult_tick: 0.849,
    fx_xingli_passive_burst: 0.92,
    fx_xingli_s1_cast: 0.88,
    fx_xingli_s2_burst: 0.92,
    fx_xingli_ult_cast: 0.92,
    fx_xingli_meteor: 0.88,
    fx_fengling_s1_cast: 0.95,
    fx_fengling_s2_dash: 0.95,
    fx_fengling_ult_cast: 0.92,
    fx_fengling_ult_tick: 0.92,
    fx_yeque_s1_dash: 0.995,
    fx_yeque_s2_cast: 1.273,
    fx_yeque_ult_vanish: 0.652,
    fx_yeque_ult_strike: 0.96,
    yeque_refresh: 0.402,
    area_telegraph: 1,
    area_telegraph_enemy: 1,
    area_panyue_aura: 0.162,
    area_panyue_fissure: 0.33,
    area_chijin_spin: 0.269,
    area_xingli_well: 0.72,
    area_xingli_storm: 0.65,
    area_fengling_rain: 0.7,
    area_paperboy_suona: 0.78,
    fx_heal: 1,
    fx_shield_break: 1,
    fx_level_up: 1,
    fx_respawn: 1,
    fx_recall_start: 1,
    fx_recall_done: 1,
    fx_flash: 1,
    fx_gold_gain: 1,
    fx_tower_destroyed: 1,
    fx_core_destroyed: 1,
    fx_monster_slain: 1,
    fx_drake_breath_warn: 0.276,
    fx_drake_breath: 0.543,
    fx_buff_gain: 1,
    player_hurt: 1,
    player_hurt_heavy: 1,
    skill_hit: 1,
    heartbeat: 1,
    death_hero_ally: 1,
    death_hero_enemy: 1,
    death_player: 1,
    death_minion: 1,
    death_minion_big: 1,
    death_monster: 1,
    epic_roar: 1,
    epic_fall: 1,
    kill_player: 1,
    kill_ally: 1,
    kill_enemy: 1,
    levelup_player: 1,
    respawn_player: 1,
    coin: 1,
    coin_big: 1,
    buy: 0.55,
    reject: 0.52,
    recall_channel: 1,
    ann_match_start: 1,
    ann_minions_spawn: 1,
    ann_first_blood: 1,
    ann_double_kill: 1,
    ann_triple_kill: 1,
    ann_quadra_kill: 1,
    ann_penta_kill: 1,
    ann_killing_spree: 1,
    ann_unstoppable: 1,
    ann_legendary: 1,
    ann_shutdown: 1,
    ann_ace: 1,
    ann_tower_destroyed: 1,
    ann_epic_spawn: 1,
    ann_epic_slain: 1,
    ann_super_minions: 1,
    ann_victory: 1,
    ann_defeat: 1,
    ui_click: 0.52,
    ui_hover: 0.42,
    ui_confirm: 0.54,
    ui_back: 0.52,
    ui_select: 0.52,
    ui_buy: 0.55,
    ui_error: 0.52,
    ui_ready: 0.58,
    ui_countdown: 0.52,
  },
  WS = It(57),
  Kl = It(62),
  jS = It(65),
  Zl = It(69),
  Dy = It(72),
  $r = It(74),
  ng = It(79),
  ko = It(81),
  Yf = It(84),
  er = It(86),
  Ql = It(88),
  cu = It(91),
  sg = It(93),
  qS = It(96),
  xn = { loud: -19, len: 0.8, gap: 0.1, poly: 2, prio: 2, jitter: 0.01, rev: 0.2 };

// 全新 UI 与系统音效合成基元（彻底删除旧版系统/界面音效配方）
function uiKalimba(n, freq, t, dur, gain, bright = 1) {
  n.osc({ w: "triangle", f: freq, t, a: 0.0015, d: dur, g: gain * 0.58 });
  n.fm({ f: freq, ratio: 2.0, idx: 1.4 * bright, idx1: 0.04, idt: Math.min(0.12, dur * 0.5), t, a: 0.001, d: dur * 0.85, g: gain * 0.36 });
  n.osc({ f: freq * 3, t, a: 0.001, d: Math.min(0.032, dur * 0.2), g: gain * 0.14 * bright });
}

function uiWoodTick(n, freq, t, gain, dur = 0.045) {
  n.osc({ w: "triangle", f: freq, f1: freq * 0.62, ft: dur * 0.5, t, a: 0.001, d: dur, g: gain * 0.72 });
  n.noise({ flt: "bandpass", fc: freq * 2.8, q: 3.4, t, a: 0.001, d: 0.014, g: gain * 0.42 });
}

function uiGlassChime(n, freq, t, dur, gain) {
  n.fm({ f: freq, ratio: 3.01, idx: 1.2, idx1: 0.03, idt: dur * 0.4, t, a: 0.0015, d: dur, g: gain * 0.36 });
  n.osc({ f: freq, t, a: 0.002, d: dur * 1.1, g: gain * 0.28 });
}

function sysSubImpact(n, t, dur, gain, f0 = 115, f1 = 30) {
  const d = n.drive(2.2);
  n.osc({ f: f0, f1, ft: Math.min(0.28, dur * 0.5), t, a: 0.002, d: dur, g: gain * 0.82, to: d });
  n.noise({ k: "pink", flt: "lowpass", fc: 1400, fc1: 180, t, a: 0.002, d: dur * 0.65, g: gain * 0.42, to: d });
}

const XS = {
    fx_heal: At(
      "状态与系统",
      "治疗",
      (n) => {
        // 柔和泉水涟漪 + 暖心竖琴上行三音
        n.osc({ f: 380, f1: 720, ft: 0.11, a: 0.005, d: 0.16, g: 0.24 });
        [76, 81, 88].forEach((m, i) => uiKalimba(n, It(m), i * 0.055, 0.46, 0.54, 0.9));
        n.noise({ flt: "bandpass", fc: 2800, fc1: 5400, fct: 0.24, q: 1.8, a: 0.04, d: 0.24, g: 0.08 });
      },
      { ...xn, loud: -21, gap: 0.35, group: "heal", rev: 0.26 },
    ),
    fx_shield_break: At(
      "状态与系统",
      "护盾破碎",
      (n) => {
        // 脆裂陶瓷玻璃崩碎 + 低频泄压波
        const d = n.drive(2.0);
        n.osc({ f: 240, f1: 68, ft: 0.09, a: 0.001, d: 0.14, g: 0.65, to: d });
        n.noise({ flt: "bandpass", fc: 4200, fc1: 1400, fct: 0.18, q: 1.4, a: 0.001, d: 0.22, g: 0.55 });
        n.scatter(7, 0.005, 0.19, (t) => {
          const f = n.rr(2200, 5600);
          n.fm({ f, ratio: 2.38, idx: 2.4, idx1: 0.1, t, a: 0.001, d: n.rr(0.05, 0.12), g: 0.15 });
        });
      },
      { ...xn, loud: -17, len: 0.5, jitter: 0.04 },
    ),
    fx_level_up: At(
      "状态与系统",
      "升级(他人)",
      (n) => {
        [74, 78, 81, 86].forEach((m, i) => uiKalimba(n, It(m), i * 0.048, 0.48, 0.58, 1.15));
        uiGlassChime(n, It(93), 0.18, 0.55, 0.38);
      },
      { ...xn, loud: -22, gap: 0.2, rev: 0.24 },
    ),
    fx_respawn: At(
      "状态与系统",
      "复活(他人)",
      (n) => {
        // 晨光绽放：柔和气浪上浮 + 温暖晶铃和弦
        n.noise({ flt: "bandpass", fc: 700, fc1: 3800, fct: 0.26, q: 1.6, a: 0.14, d: 0.22, g: 0.24 });
        n.osc({ f: 165, f1: 330, ft: 0.24, a: 0.08, d: 0.32, g: 0.3 });
        [71, 76, 83, 88].forEach((m, i) => uiGlassChime(n, It(m), 0.16 + i * 0.05, 0.72, 0.46));
      },
      { ...xn, loud: -20, len: 1.15, rev: 0.28 },
    ),
    fx_recall_start: At(
      "状态与系统",
      "回城引导开始",
      (n) => {
        n.noise({ flt: "bandpass", fc: 1200, fc1: 3600, fct: 0.26, q: 2.0, a: 0.06, d: 0.26, g: 0.18 });
        uiKalimba(n, It(76), 0, 0.42, 0.48, 1.0);
        uiGlassChime(n, It(83), 0.07, 0.52, 0.44);
      },
      { ...xn, loud: -23, rev: 0.26 },
    ),
    fx_recall_done: At(
      "状态与系统",
      "回城传送完成",
      (n) => {
        // 空间收束“咻啵”瞬移 + 清越落点玉磬双鸣
        n.noise({ flt: "bandpass", fc: 700, fc1: 6800, fct: 0.15, q: 1.8, a: 0.12, d: 0.06, g: 0.55 });
        n.osc({ f: 220, f1: 660, ft: 0.14, a: 0.06, d: 0.08, g: 0.28 });
        sysSubImpact(n, 0.15, 0.26, 0.52, 130, 52);
        [79, 86, 91].forEach((m, i) => uiGlassChime(n, It(m), 0.15 + i * 0.04, 0.68, 0.52));
      },
      { ...xn, loud: -17, len: 0.95, rev: 0.28 },
    ),
    fx_flash: At(
      "状态与系统",
      "闪现",
      (n) => {
        // 干净利落的瞬切电弧闪现（起手抽空 + 落点电晶弹响）
        n.noise({ flt: "bandpass", fc: 2200, fc1: 9200, fct: 0.055, q: 1.6, a: 0.002, d: 0.06, g: 0.62 });
        n.osc({ f: 980, f1: 3400, ft: 0.055, a: 0.002, d: 0.06, g: 0.34 });
        const echo = n.echo(0.075, 0.26, 0.3, 0.35);
        n.osc({ f: 185, f1: 68, ft: 0.07, t: 0.06, a: 0.001, d: 0.11, g: 0.45 });
        uiGlassChime(n, It(91), 0.06, 0.28, 0.46);
        n.fm({ f: 2217, f1: 1108, ft: 0.1, ratio: 2.0, idx: 1.6, idx1: 0.05, t: 0.06, a: 0.001, d: 0.22, g: 0.24, to: echo });
      },
      { ...xn, loud: -17, len: 0.65, jitter: 0.03 },
    ),
    fx_gold_gain: At(
      "状态与系统",
      "金币掉落(他人)",
      (n) => {
        uiGlassChime(n, 2349, 0, 0.14, 0.34);
        uiWoodTick(n, 1760, 0.008, 0.22, 0.02);
      },
      { ...xn, loud: -28, len: 0.22, gap: 0.12, prio: 0, jitter: 0.06, rev: 0.1 },
    ),
    fx_tower_destroyed: At(
      "状态与系统",
      "防御塔倒塌",
      (n) => {
        // 全新巨塔坍塌：石柱断裂爆裂 -> 沉重地动冲击 -> 连串砖石滚落 + 晶核碎裂
        const d = n.drive(2.6);
        n.noise({ flt: "bandpass", fc: 2600, fc1: 420, fct: 0.2, q: 0.9, a: 0.001, d: 0.24, g: 0.85, to: d });
        sysSubImpact(n, 0.02, 1.35, 0.92, 92, 24);
        n.osc({ w: "triangle", f: 175, f1: 44, ft: 0.28, t: 0.02, a: 0.002, d: 0.55, g: 0.52, to: d });
        n.noise({ k: "brown", flt: "lowpass", fc: 380, fc1: 120, t: 0.14, a: 0.12, h: 0.55, d: 1.0, g: 0.72 });
        n.scatter(14, 0.06, 1.35, (t) => {
          uiWoodTick(n, n.rr(160, 520), t, n.rr(0.28, 0.55), n.rr(0.05, 0.12));
          n.noise({ k: "pink", flt: "bandpass", fc: n.rr(420, 1450), q: 1.8, t, a: 0.001, d: n.rr(0.04, 0.11), g: n.rr(0.18, 0.38) });
        });
        n.scatter(8, 0.05, 0.65, (t) => uiGlassChime(n, n.rr(1600, 4400), t, n.rr(0.1, 0.28), 0.18));
      },
      { ...xn, loud: -11, len: 2.3, gap: 0.3, prio: 3, range: 46, rev: 0.32 },
    ),
    fx_core_destroyed: At(
      "状态与系统",
      "水晶爆炸",
      (n) => {
        // 全新水晶大爆发：蓄压内爆抽空 -> 震撼地壳巨爆 -> 漫天晶棱回响
        n.noise({ flt: "bandpass", fc: 420, fc1: 5800, fct: 0.52, q: 1.9, a: 0.46, d: 0.06, g: 0.56 });
        n.osc({ f: 140, f1: 880, ft: 0.52, a: 0.42, d: 0.08, g: 0.32 });
        const t = 0.54;
        sysSubImpact(n, t, 2.2, 1.0, 82, 20);
        sysSubImpact(n, t + 0.14, 1.4, 0.65, 118, 28);
        n.noise({ k: "pink", flt: "lowpass", fc: 2800, fc1: 110, t, a: 0.002, d: 2.0, g: 0.92 });
        n.scatter(20, t + 0.02, 1.65, (s) =>
          uiGlassChime(n, n.rr(1100, 4800), s, n.rr(0.18, 0.48), 0.22),
        );
        n.scatter(12, t + 0.18, 1.9, (s) =>
          uiWoodTick(n, n.rr(140, 460), s, n.rr(0.24, 0.45), n.rr(0.06, 0.14)),
        );
      },
      { ...xn, loud: -10, len: 3.8, gap: 1, poly: 1, prio: 3, range: 400, rev: 0.36 },
    ),
    fx_monster_slain: At(
      "状态与系统",
      "野怪倒地",
      (n) => {
        sysSubImpact(n, 0, 0.3, 0.65, 155, 48);
        n.noise({ k: "pink", flt: "bandpass", fc: 1100, fc1: 320, q: 1.1, t: 0.015, a: 0.003, d: 0.22, g: 0.42 });
      },
      { ...xn, loud: -19, len: 0.5, jitter: 0.05 },
    ),
    fx_drake_breath_warn: At(
      "状态与系统",
      "粪海狂蛆·喷吐预警(蓄力)",
      (n) => {
        const t = Math.min(1.6, Math.max(0.4, n.dur));
        (n.noise({ flt: "bandpass", fc: 350, fc1: 2200, fct: t, q: 1.6, a: t * 0.95, d: 0.06, g: 0.7 }),
          n.noise({ flt: "highpass", fc: 4500, a: t * 0.95, d: 0.05, g: 0.08 }));
        const e = n.drive(3, n.filt("lowpass", 2400, 0.6)),
          s = n.filt("lowpass", 260, 2, e);
        (n.ramp(s.frequency, [
          [0, 260],
          [t, 1100],
        ]),
          n.osc({
            w: "sawtooth",
            f: 58,
            f1: 104,
            ft: t,
            a: t * 0.9,
            d: 0.1,
            g: 0.4,
            vib: 80,
            vr: 26,
            vd: 0,
            to: s,
          }),
          n.osc({
            w: "sawtooth",
            f: 87,
            f1: 156,
            ft: t,
            a: t * 0.9,
            d: 0.1,
            g: 0.25,
            vib: 60,
            vr: 35,
            vd: 0,
            to: s,
          }),
          [0, 3, 7, 10, 14].forEach((a, o) =>
            n.fm({
              f: It(62 + a),
              ratio: 2.4,
              idx: 1.6,
              idx1: 0.1,
              t: t * (0.12 + o * 0.17),
              a: 0.004,
              d: 0.22,
              g: 0.09 + o * 0.02,
            }),
          ));
        const i = n.gain(0.6);
        (n.lfo(i.gain, 9, 0.4, 0, t + 0.1, 22),
          n.osc({
            w: "softsq",
            f: 311,
            f1: 622,
            ft: t,
            a: t * 0.92,
            d: 0.06,
            g: 0.7,
            to: n.filt("lowpass", 2600, 1, i),
          }),
          n.osc({ f: 933, f1: 1866, ft: t, a: t * 0.95, d: 0.05, g: 0.2, to: i }));
      },
      { ...xn, loud: -18, len: 0.95, gap: 0.5, poly: 1, range: 34, rev: 0.26 },
    ),
    fx_drake_breath: At(
      "状态与系统",
      "粪海狂蛆·污液喷吐",
      (n) => {
        const t = Math.min(1.6, Math.max(0.3, n.dur)),
          e = Math.max(0.05, t - 0.12),
          s = n.gain(0.75);
        n.lfo(s.gain, 23, 0.25, 0, t + 0.5);
        const i = n.filt("bandpass", 1500, 0.7, s);
        (n.ramp(i.frequency, [
          [0, 2400],
          [0.12, 1500],
          [t, 800],
        ]),
          n.noise({ a: 0.03, h: e, d: 0.35, g: 2.6, to: i }),
          n.noise({ k: "pink", flt: "lowpass", fc: 520, fc1: 200, a: 0.04, h: e, d: 0.4, g: 0.4, to: s }),
          n.noise({ flt: "bandpass", fc: 5200, q: 2.5, a: 0.05, h: e, d: 0.3, g: 0.25, to: s }));
        const a = n.drive(3, n.filt("lowpass", 1800, 0.6, n.gain(0.4)));
        (n.osc({
          w: "sawtooth",
          f: 74,
          f1: 52,
          ft: t,
          a: 0.03,
          h: e,
          d: 0.3,
          g: 0.35,
          vib: 90,
          vr: 31,
          vd: 0,
          to: n.filt("lowpass", 700, 1.5, a),
        }),
          n.osc({ f: 62, f1: 40, a: 0.05, h: e * 0.8, d: 0.5, g: 0.15 }),
          n.noise({ flt: "bandpass", fc: 1100, q: 0.6, a: 0.004, d: 0.1, g: 0.5 }));
        const o = Math.max(1, Math.round(yn.breathTicks));
        for (let r = 1; r < o; r++)
          n.noise({ k: "pink", flt: "bandpass", fc: 700, q: 1, t: (t * r) / o, a: 0.01, d: 0.12, g: 0.4 });
        n.noise({ flt: "highpass", fc: 3800, t, a: 0.08, d: 0.45, g: 0.07 });
      },
      { ...xn, loud: -14, len: 1.3, gap: 0.5, poly: 1, prio: 3, range: 34, rev: 0.3 },
    ),
    fx_buff_gain: At(
      "状态与系统",
      "主动装备与增益启动",
      (n) => {
        // 全新主动装备/增益激活音：清脆磁吸锁扣 + 能量急速充盈 + 晶澈三和弦绽放
        uiWoodTick(n, 740, 0, 0.55, 0.032);
        n.noise({ flt: "bandpass", fc: 900, fc1: 5200, fct: 0.16, q: 1.8, a: 0.015, d: 0.18, g: 0.3 });
        n.osc({ f: 165, f1: 330, ft: 0.14, a: 0.004, d: 0.22, g: 0.36 });
        [76, 83, 88].forEach((m, i) => uiKalimba(n, It(m), 0.03 + i * 0.042, 0.48, 0.62, 1.25));
        uiGlassChime(n, It(95), 0.14, 0.55, 0.42);
      },
      { ...xn, loud: -17, len: 0.85, rev: 0.24 },
    ),
    player_hurt: At(
      "状态与系统",
      "玩家受击",
      (n, t) => {
        // 紧实闷钝打击体震 + 干脆皮肉摩擦瞬态
        const d = n.drive(1.8);
        n.osc({ w: "triangle", f: 155, f1: 58, ft: 0.065, a: 0.001, d: 0.085 + t * 0.04, g: 0.72, to: d });
        n.noise({ k: "pink", flt: "bandpass", fc: 1250, fc1: 420, q: 1.3, a: 0.001, d: 0.05, g: 0.48 });
      },
      { ...xn, bus: "ui", loud: -21, len: 0.22, gap: 0.1, group: "hurt", jitter: 0.06, rev: 0.04 },
    ),
    player_hurt_heavy: At(
      "状态与系统",
      "玩家受重击",
      (n) => {
        // 沉重胸口撞击 + 低频压迫 + 短促耳鸣余韵
        sysSubImpact(n, 0, 0.34, 0.88, 168, 42);
        n.noise({ flt: "bandpass", fc: 1650, fc1: 380, q: 0.9, a: 0.001, d: 0.11, g: 0.72 });
        n.osc({ f: 2950, t: 0.012, a: 0.008, d: 0.28, g: 0.035 });
      },
      { ...xn, bus: "ui", loud: -16, len: 0.48, gap: 0.12, group: "hurt", prio: 3, jitter: 0.04, rev: 0.08 },
    ),
    skill_hit: At(
      "状态与系统",
      "技能命中确认",
      (n) => {
        // 现代电竞命中标确认声：清脆短促陶瓷点击 + 微光泛音
        uiWoodTick(n, 1680, 0, 0.52, 0.024);
        n.osc({ f: 2217, a: 0.001, d: 0.06, g: 0.24 });
      },
      { ...xn, bus: "ui", loud: -24, len: 0.14, gap: 0.07, jitter: 0.04, rev: 0.06 },
    ),
    heartbeat: At(
      "状态与系统",
      "濒死心跳",
      (n) => {
        // 真实双瓣膜低沉心跳（咚-咚）
        const lp = n.filt("lowpass", 260, 1.1);
        n.osc({ f: 88, f1: 42, ft: 0.08, a: 0.008, d: 0.13, g: 0.95, to: lp });
        n.noise({ k: "brown", flt: "lowpass", fc: 190, a: 0.006, d: 0.07, g: 0.55, to: lp });
        n.osc({ f: 74, f1: 36, ft: 0.09, t: 0.21, a: 0.008, d: 0.15, g: 0.68, to: lp });
        n.noise({ k: "brown", flt: "lowpass", fc: 160, t: 0.21, a: 0.006, d: 0.07, g: 0.38, to: lp });
      },
      { ...xn, bus: "ui", loud: -20, len: 0.52, gap: 0.5, poly: 1, rev: 0 },
    ),
    death_hero_ally: At(
      "状态与系统",
      "友方英雄阵亡",
      (n) => {
        // 失重低钟下坠 + 柔和暗调双音叹息
        sysSubImpact(n, 0, 0.36, 0.58, 120, 44);
        n.fm({ f: It(64), f1: It(59), ft: 0.45, ratio: 1.5, idx: 1.4, idx1: 0.1, t: 0.04, a: 0.01, d: 0.68, g: 0.38 });
        n.osc({ w: "triangle", f: It(55), t: 0.18, a: 0.02, d: 0.72, g: 0.32 });
      },
      { ...xn, loud: -18, len: 1.05, rev: 0.26 },
    ),
    death_hero_enemy: At(
      "状态与系统",
      "敌方英雄阵亡",
      (n) => {
        // 爽快击破爆裂 + 跃动晶铃收尾
        sysSubImpact(n, 0, 0.24, 0.55, 165, 58);
        n.noise({ flt: "bandpass", fc: 3200, fc1: 850, fct: 0.18, q: 1.2, a: 0.001, d: 0.2, g: 0.55 });
        [79, 86, 91].forEach((m, i) => uiGlassChime(n, It(m), 0.02 + i * 0.045, 0.42, 0.48));
      },
      { ...xn, loud: -16, len: 0.75, rev: 0.24 },
    ),
    death_player: At(
      "状态与系统",
      "玩家阵亡",
      (n) => {
        // 全新黑白慢镜阵亡感：真空急刹低坠 + 空谷深磬余震
        sysSubImpact(n, 0, 1.15, 0.92, 86, 22);
        n.noise({ flt: "bandpass", fc: 2800, fc1: 180, fct: 0.75, q: 1.5, a: 0.015, d: 0.85, g: 0.44 });
        n.ring(It(47), [1, 1.38, 1.92, 2.55], { t: 0.06, a: 0.01, d: 1.65, g: 0.28 });
        n.fm({ f: It(62), f1: It(55), ft: 0.9, ratio: 2.0, idx: 1.6, idx1: 0.08, t: 0.12, a: 0.02, d: 1.25, g: 0.28 });
      },
      { ...xn, bus: "ui", loud: -14, len: 1.95, prio: 3, rev: 0.32 },
    ),
    death_minion: At(
      "状态与系统",
      "小兵阵亡",
      (n) => {
        // 轻快干脆的噗嗒消散声
        n.osc({ w: "triangle", f: 280, f1: 110, ft: 0.06, a: 0.001, d: 0.08, g: 0.48 });
        n.noise({ flt: "bandpass", fc: 1900, fc1: 650, q: 1.5, a: 0.001, d: 0.075, g: 0.4 });
      },
      { ...xn, loud: -25, len: 0.22, gap: 0.09, poly: 3, prio: 0, jitter: 0.1, rev: 0.06 },
    ),
    death_minion_big: At(
      "状态与系统",
      "攻城兵/超级兵阵亡",
      (n) => {
        sysSubImpact(n, 0, 0.28, 0.7, 140, 44);
        n.scatter(4, 0.02, 0.2, (t) => uiWoodTick(n, n.rr(320, 780), t, 0.3, 0.05));
      },
      { ...xn, loud: -20, len: 0.48, gap: 0.1, prio: 1, jitter: 0.06 },
    ),
    death_monster: At(
      "状态与系统",
      "野怪·倒下",
      (n, t) => {
        if (t < 0.5) {
          sysSubImpact(n, 0.06, 0.26, 0.65, 130, 46);
          n.osc({ w: "triangle", f: 290, f1: 115, ft: 0.18, a: 0.006, d: 0.22, g: 0.42 });
          n.noise({ k: "pink", flt: "bandpass", fc: 950, fc1: 360, q: 1.4, a: 0.004, d: 0.2, g: 0.38 });
        } else if (t < 1.5) {
          sysSubImpact(n, 0.1, 0.3, 0.62, 125, 42);
          n.scatter(6, 0.02, 0.28, (s) => uiGlassChime(n, n.rr(1800, 4600), s, 0.14, 0.22));
        } else if (t < 2.5) {
          sysSubImpact(n, 0.08, 0.38, 0.78, 108, 34);
          n.noise({ k: "pink", flt: "lowpass", fc: 1600, fc1: 240, a: 0.004, d: 0.34, g: 0.56 });
        } else {
          n.osc({ f: 1650, f1: 520, ft: 0.22, a: 0.004, d: 0.24, g: 0.22 });
          n.noise({ flt: "bandpass", fc: 1800, fc1: 620, q: 2.0, a: 0.004, d: 0.24, g: 0.45 });
        }
      },
      {
        ...xn,
        loud: -19,
        len: 0.6,
        jitter: 0.06,
        variants: [
          { label: "穿山甲", v: 0 },
          { label: "雪花冰箱精", v: 1 },
          { label: "熔岩油桶怪", v: 2 },
          { label: "苍蝇队长", v: 5 },
        ],
      },
    ),
    epic_roar: At(
      "状态与系统",
      "史诗野怪现身",
      (n, t) => {
        if (t < 0.5) {
          // 粪海狂蛆：泥沼翻涌冒泡 + 低频黏液巨吼
          n.noise({ k: "brown", flt: "bandpass", fc: 280, fc1: 920, fct: 0.9, q: 1.4, a: 0.5, d: 0.9, g: 0.72 });
          n.scatter(9, 0.1, 1.2, (s) => {
            const f0 = n.rr(180, 380);
            n.osc({ f: f0, f1: f0 * 1.65, ft: 0.09, t: s, a: 0.005, d: 0.12, g: 0.26 });
          });
          sysSubImpact(n, 0.65, 1.3, 0.85, 90, 26);
          n.fm({ f: 98, f1: 56, ft: 1.1, ratio: 1.73, idx: 4.2, idx1: 0.6, t: 0.65, a: 0.1, d: 1.2, g: 0.46 });
        } else {
          // 肥石巨人：巨岩沉重踏步 + 岩层共振轰鸣
          sysSubImpact(n, 0.02, 0.85, 0.82, 82, 24);
          sysSubImpact(n, 0.62, 1.35, 0.96, 74, 20);
          n.scatter(10, 0.1, 1.4, (s) => uiWoodTick(n, n.rr(120, 360), s, n.rr(0.28, 0.5), 0.09));
          n.ring(146, [1, 1.42, 1.98, 2.65], { t: 0.64, a: 0.01, d: 1.5, g: 0.34 });
        }
      },
      {
        ...xn,
        loud: -14,
        len: 2.4,
        gap: 1,
        poly: 1,
        prio: 3,
        range: 400,
        rev: 0.32,
        variants: [
          { label: "粪海狂蛆", v: 0 },
          { label: "肥石巨人", v: 1 },
        ],
      },
    ),
    epic_fall: At(
      "状态与系统",
      "史诗野怪倒下",
      (n, t) => {
        if (t < 0.5) {
          n.fm({ f: 148, f1: 48, ft: 0.85, ratio: 1.62, idx: 3.6, idx1: 0.2, a: 0.02, d: 0.95, g: 0.48 });
          sysSubImpact(n, 0.55, 1.2, 0.88, 86, 22);
          [74, 79, 86, 91].forEach((m, i) => uiGlassChime(n, It(m), 0.9 + i * 0.08, 0.72, 0.44));
        } else {
          [0, 0.28, 0.56].forEach((s, i) => uiWoodTick(n, 260 - i * 45, s, 0.62, 0.14));
          sysSubImpact(n, 0.78, 1.35, 0.94, 72, 20);
          n.scatter(12, 0.8, 1.1, (s) => uiWoodTick(n, n.rr(160, 480), s, 0.32, 0.08));
          [76, 81, 88, 93].forEach((m, i) => uiGlassChime(n, It(m), 1.1 + i * 0.075, 0.8, 0.46));
        }
      },
      {
        ...xn,
        loud: -13,
        len: 2.5,
        gap: 1,
        poly: 1,
        prio: 3,
        range: 400,
        rev: 0.32,
        variants: [
          { label: "粪海狂蛆", v: 0 },
          { label: "肥石巨人", v: 1 },
        ],
      },
    ),
    kill_player: At(
      "状态与系统",
      "玩家完成击杀",
      (n) => {
        // 爽脆击杀确认：极速咔嚓切响 + 晶亮五声跃升双和弦
        uiWoodTick(n, 1480, 0, 0.56, 0.028);
        sysSubImpact(n, 0.01, 0.24, 0.5, 150, 56);
        [76, 83, 88].forEach((m, i) => uiKalimba(n, It(m), i * 0.048, 0.52, 0.72, 1.3));
        uiGlassChime(n, It(95), 0.11, 0.62, 0.5);
      },
      { ...xn, bus: "ui", loud: -16, len: 0.8, rev: 0.24 },
    ),
    kill_ally: At(
      "状态与系统",
      "友方完成击杀",
      (n) => {
        uiKalimba(n, It(79), 0, 0.34, 0.56, 1.0);
        uiGlassChime(n, It(86), 0.065, 0.48, 0.48);
      },
      { ...xn, bus: "ui", loud: -22, len: 0.65, rev: 0.22 },
    ),
    kill_enemy: At(
      "状态与系统",
      "敌方完成击杀",
      (n) => {
        // 低沉空木警钟下行
        n.fm({ f: It(64), ratio: 1.414, idx: 1.5, idx1: 0.15, a: 0.004, d: 0.24, g: 0.4 });
        n.fm({ f: It(57), ratio: 1.414, idx: 1.5, idx1: 0.15, t: 0.095, a: 0.004, d: 0.42, g: 0.44 });
        n.osc({ f: 118, f1: 68, t: 0.095, a: 0.004, d: 0.28, g: 0.28 });
      },
      { ...xn, bus: "ui", loud: -22, len: 0.65, rev: 0.22 },
    ),
    levelup_player: At(
      "状态与系统",
      "玩家升级",
      (n) => {
        // 升级光耀：清脆竹木马林巴极速上行 + 水晶风铃齐鸣 + 暖润低频托底
        n.osc({ f: 147, f1: 294, ft: 0.24, a: 0.02, d: 0.42, g: 0.34 });
        [74, 78, 81, 86, 90].forEach((m, i) => uiKalimba(n, It(m), i * 0.045, 0.56, 0.66, 1.25));
        [86, 90, 93, 98].forEach((m, i) => uiGlassChime(n, It(m), 0.22 + i * 0.032, 0.88, 0.46));
        n.noise({ flt: "highpass", fc: 5200, t: 0.16, a: 0.03, d: 0.42, g: 0.08 });
      },
      { ...xn, bus: "ui", loud: -15, len: 1.3, rev: 0.28 },
    ),
    respawn_player: At(
      "状态与系统",
      "玩家复活",
      (n) => {
        // 全新复活音效：清风涌入 -> 明朗竖琴五声苏醒 -> 温暖琉璃落地铃（彻底告别旧版嗡鸣）
        n.noise({ flt: "bandpass", fc: 600, fc1: 4400, fct: 0.34, q: 1.5, a: 0.18, d: 0.26, g: 0.28 });
        n.osc({ f: 130.8, f1: 261.6, ft: 0.28, a: 0.04, d: 0.45, g: 0.38 });
        [67, 71, 74, 79, 83].forEach((m, i) => uiKalimba(n, It(m), 0.12 + i * 0.055, 0.72, 0.62, 1.18));
        [79, 83, 86, 91].forEach((m, i) => uiGlassChime(n, It(m), 0.36 + i * 0.042, 0.95, 0.48));
        sysSubImpact(n, 0.36, 0.35, 0.36, 128, 64);
      },
      { ...xn, bus: "ui", loud: -16, len: 1.5, rev: 0.3 },
    ),
    coin: At(
      "状态与系统",
      "补兵金币",
      (n, t) => {
        // 灵动清脆的双响铜币弹跳（非旧版单调双环）
        const s = 1 + t * 0.18;
        uiWoodTick(n, 2400 * s, 0, 0.32, 0.016);
        uiGlassChime(n, 1760 * s, 0, 0.18, 0.42);
        uiGlassChime(n, 2637 * s, 0.052, 0.28, 0.48);
      },
      { ...xn, bus: "ui", loud: -19, len: 0.42, gap: 0.07, poly: 3, group: "coin", jitter: 0.02, rev: 0.14 },
    ),
    coin_big: At(
      "状态与系统",
      "大额金币",
      (n) => {
        // 丰厚赏金瀑布：清脆钱袋落手 + 五连星铃渐高
        uiWoodTick(n, 1180, 0, 0.42, 0.032);
        [81, 85, 88, 93, 97].forEach((m, i) => uiGlassChime(n, It(m), i * 0.045, 0.36, 0.42));
      },
      { ...xn, bus: "ui", loud: -18, len: 0.75, gap: 0.2, rev: 0.18 },
    ),
    buy: At(
      "状态与系统",
      "购买装备",
      (n) => {
        playUiBuyRecipe(n);
      },
      { ...xn, bus: "ui", loud: -22, len: 0.72, gap: 0.22, group: "buy", rev: 0.16 },
    ),
    reject: At(
      "状态与系统",
      "操作被拒绝",
      (n) => {
        playUiErrorRecipe(n);
      },
      { ...xn, bus: "ui", loud: -24, len: 0.26, gap: 0.22, group: "error", rev: 0.04 },
    ),
    recall_channel: At(
      "状态与系统",
      "回城引导(持续)",
      (n) => {
        // 全新空灵风铃旋涡引导：纯净泛音呼吸 + 等距上行玻璃晶点
        const t = Math.max(1, n.dur),
          g = n.gain(1);
        n.lfo(g.gain, 3.6, 0.25, 0, t + 0.2, 8);
        const lp = n.filt("lowpass", 650, 1.1, g);
        n.ramp(lp.frequency, [
          [0, 650],
          [t, 3200],
        ]);
        n.osc({ w: "triangle", f: 196, f1: 293.7, ft: t, a: t * 0.9, d: 0.16, g: 0.42, to: lp });
        n.osc({ f: 293.7, f1: 440, ft: t, a: t * 0.9, d: 0.16, g: 0.28, to: lp });
        n.noise({ flt: "bandpass", fc: 1400, fc1: 5400, fct: t, q: 2.4, a: t * 0.9, d: 0.16, g: 0.14, to: g });
        const scale = [76, 79, 81, 83, 86, 88, 91, 93, 95, 98];
        const cnt = Math.min(scale.length, Math.max(2, Math.floor(t / 0.45)));
        for (let i = 0; i < cnt; i++) {
          uiGlassChime(n, It(scale[i]), 0.2 + i * 0.44, 0.42, 0.18 + i * 0.02);
        }
      },
      { ...xn, bus: "ui", loud: -23, len: 5, gap: 0.5, poly: 1, rev: 0.26 },
    ),
  };

let currentUiSoundStyle = "kalimba";

function setUiSoundStyle(style) {
  currentUiSoundStyle = style === "trumpet" || style === "guitar" ? style : "kalimba";
}

function getUiSoundStyle() {
  return currentUiSoundStyle;
}

// ── 小号 UI 风格合成器（柔音弱音器小号：温润铜管泛音 + 活塞轻触，不刺耳）──
function uiTrumpet(n, freq, t, dur, gain, bright = 1, bendTo = 1) {
  const lp = n.filt("lowpass", Math.min(4200, freq * (2.5 + bright * 1.3)), 1.35);
  n.ramp(lp.frequency, [
    [t, Math.max(680, freq * 1.4)],
    [t + Math.min(0.032, dur * 0.28), Math.min(4400, freq * (2.8 + bright * 1.4))],
    [t + dur, Math.max(620, freq * 1.3)],
  ]);
  const form = n.filt("bandpass", Math.min(2600, Math.max(850, freq * 1.9)), 1.6);
  const vibOn = dur >= 0.17 ? { vib: 12, vr: 5.6, vd: 0.06 } : {};
  const endF = freq * bendTo;
  const fStart = bendTo < 1 ? freq : freq * 0.972;
  const fTime = bendTo < 1 ? dur * 0.78 : Math.min(0.028, dur * 0.25);
  n.osc({ w: "reed", f: fStart, f1: endF, ft: fTime, t, a: 0.011, h: Math.max(0.01, dur * 0.35), d: dur * 0.65, g: gain * 0.48, ...vibOn, to: lp });
  n.osc({ w: "triangle", f: fStart, f1: endF, ft: fTime, t, a: 0.008, h: Math.max(0.01, dur * 0.3), d: dur * 0.68, g: gain * 0.34, to: lp });
  n.osc({ w: "sawtooth", f: fStart, f1: endF, ft: fTime, t, a: 0.014, d: dur * 0.55, g: gain * 0.16 * bright, to: form });
  n.noise({ k: "pink", flt: "bandpass", fc: 2100, q: 2.2, t, a: 0.002, d: 0.016, g: gain * 0.12 });
}

function uiTrumpetValve(n, t, gain = 0.32) {
  n.osc({ w: "triangle", f: 520, f1: 280, ft: 0.016, t, a: 0.001, d: 0.02, g: gain * 0.45 });
  n.noise({ k: "white", flt: "bandpass", fc: 2600, q: 2.8, t, a: 0.001, d: 0.014, g: gain * 0.32 });
}

// ── 吉他 UI 风格合成器（原声指弹木吉他：弦拨瞬态 + 自然高音衰减 + 琴箱共鸣）──
function uiGuitar(n, freq, t, dur, gain, bright = 1) {
  const lp = n.filt("lowpass", Math.min(5800, freq * (4.0 + bright * 2.0)), 1.0);
  n.ramp(lp.frequency, [
    [t, Math.min(5800, freq * (4.2 + bright * 2.0))],
    [t + Math.min(0.24, dur * 0.65), Math.max(380, freq * 1.25)],
  ]);
  n.osc({ w: "string", f: freq, t, a: 0.0015, d: dur, g: gain * 0.56, to: lp });
  n.osc({ w: "triangle", f: freq, t, a: 0.0015, d: dur * 0.88, g: gain * 0.34, to: lp });
  n.osc({ w: "sine", f: freq * 2, t, a: 0.001, d: Math.min(0.14, dur * 0.42), g: gain * 0.16 * bright, to: lp });
  // 指尖拨弦微噪与木箱温暖共鸣
  n.noise({ k: "white", flt: "bandpass", fc: 3200, q: 2.4, t, a: 0.001, d: 0.01, g: gain * 0.16 });
  n.osc({ w: "sine", f: 195, f1: 145, ft: 0.022, t, a: 0.001, d: 0.032, g: gain * 0.12 });
}

function uiGuitarMute(n, freq, t, gain = 0.42) {
  const lp = n.filt("lowpass", 1250, 1.3);
  n.osc({ w: "triangle", f: freq, f1: freq * 0.82, ft: 0.025, t, a: 0.001, d: 0.042, g: gain * 0.55, to: lp });
  n.osc({ w: "string", f: freq * 1.5, t, a: 0.001, d: 0.028, g: gain * 0.25, to: lp });
  n.noise({ k: "pink", flt: "bandpass", fc: 1900, q: 2.0, t, a: 0.001, d: 0.016, g: gain * 0.28 });
}

function playUiBuyRecipe(n) {
  if (currentUiSoundStyle === "trumpet") {
    uiTrumpetValve(n, 0, 0.3);
    uiTrumpet(n, It(72), 0.018, 0.11, 0.44, 0.9);
    uiTrumpet(n, It(76), 0.09, 0.12, 0.46, 1.0);
    uiTrumpet(n, It(79), 0.165, 0.26, 0.52, 1.15);
    return;
  }
  if (currentUiSoundStyle === "guitar") {
    [67, 71, 74, 78, 81].forEach((m, i) => uiGuitar(n, It(m), i * 0.026, 0.36 - i * 0.02, 0.42 + i * 0.02, 1.05));
    return;
  }
  uiWoodTick(n, 640, 0, 0.46, 0.034);
  uiKalimba(n, It(79), 0.038, 0.24, 0.54, 1.15);
  uiGlassChime(n, It(86), 0.09, 0.36, 0.44);
  uiGlassChime(n, It(91), 0.14, 0.44, 0.34);
}

function playUiErrorRecipe(n) {
  if (currentUiSoundStyle === "trumpet") {
    // 俏皮柔弱音器小号下行双叹（wa-wa）
    uiTrumpet(n, It(64), 0, 0.1, 0.44, 0.7, 0.94);
    uiTrumpet(n, It(61), 0.11, 0.16, 0.48, 0.65, 0.9);
    return;
  }
  if (currentUiSoundStyle === "guitar") {
    // 低音弦闷拨两下
    uiGuitarMute(n, It(52), 0, 0.5);
    uiGuitarMute(n, It(49), 0.085, 0.54);
    return;
  }
  uiWoodTick(n, 275, 0, 0.54, 0.055);
  uiWoodTick(n, 205, 0.078, 0.58, 0.072);
}

const nr = { bus: "ui", loud: -25, len: 0.26, gap: 0.03, poly: 2, prio: 2, jitter: 0, rev: 0.08 },
  YS = {
    ui_click: At(
      "界面",
      "点击",
      (n) => {
        if (currentUiSoundStyle === "trumpet") {
          uiTrumpetValve(n, 0, 0.34);
          uiTrumpet(n, It(74), 0.004, 0.055, 0.42, 0.85);
          return;
        }
        if (currentUiSoundStyle === "guitar") {
          uiGuitarMute(n, It(67), 0, 0.46);
          uiGuitar(n, It(74), 0.004, 0.09, 0.34, 0.9);
          return;
        }
        uiWoodTick(n, 920, 0, 0.54, 0.028);
        n.osc({ f: 1840, f1: 1220, ft: 0.015, a: 0.001, d: 0.02, g: 0.18 });
      },
      { ...nr, len: 0.12 },
    ),
    ui_hover: At(
      "界面",
      "悬停",
      (n) => {
        if (currentUiSoundStyle === "trumpet") {
          uiTrumpet(n, It(79), 0, 0.038, 0.24, 0.65);
          return;
        }
        if (currentUiSoundStyle === "guitar") {
          uiGuitar(n, It(83), 0, 0.065, 0.24, 0.75);
          return;
        }
        n.osc({ w: "triangle", f: 1568, f1: 1760, ft: 0.014, a: 0.002, d: 0.018, g: 0.24 });
        n.noise({ flt: "bandpass", fc: 4800, q: 3.0, a: 0.001, d: 0.01, g: 0.11 });
      },
      { ...nr, loud: -36, len: 0.08, gap: 0.05, prio: 0, rev: 0.03 },
    ),
    ui_confirm: At(
      "界面",
      "确认",
      (n) => {
        if (currentUiSoundStyle === "trumpet") {
          uiTrumpetValve(n, 0, 0.26);
          uiTrumpet(n, It(74), 0.008, 0.11, 0.46, 0.95);
          uiTrumpet(n, It(79), 0.085, 0.24, 0.52, 1.1);
          return;
        }
        if (currentUiSoundStyle === "guitar") {
          uiGuitar(n, It(67), 0, 0.26, 0.46, 0.95);
          uiGuitar(n, It(74), 0.034, 0.3, 0.48, 1.05);
          uiGuitar(n, It(79), 0.072, 0.36, 0.5, 1.12);
          return;
        }
        uiWoodTick(n, 780, 0, 0.3, 0.022);
        uiKalimba(n, It(79), 0, 0.22, 0.56, 1.1);
        uiKalimba(n, It(86), 0.055, 0.36, 0.62, 1.25);
      },
      { ...nr, loud: -23, len: 0.48, gap: 0.08, rev: 0.14 },
    ),
    ui_back: At(
      "界面",
      "返回",
      (n) => {
        if (currentUiSoundStyle === "trumpet") {
          uiTrumpet(n, It(74), 0, 0.095, 0.42, 0.8, 0.97);
          uiTrumpet(n, It(69), 0.07, 0.16, 0.44, 0.72, 0.95);
          return;
        }
        if (currentUiSoundStyle === "guitar") {
          uiGuitar(n, It(71), 0, 0.18, 0.42, 0.85);
          uiGuitar(n, It(64), 0.052, 0.24, 0.44, 0.78);
          return;
        }
        uiKalimba(n, It(79), 0, 0.16, 0.46, 0.9);
        uiKalimba(n, It(72), 0.048, 0.24, 0.44, 0.8);
        n.noise({ flt: "bandpass", fc: 2200, fc1: 800, fct: 0.07, q: 2.2, a: 0.005, d: 0.065, g: 0.08 });
      },
      { ...nr, loud: -24, len: 0.36, gap: 0.08, rev: 0.1 },
    ),
    ui_select: At(
      "界面",
      "选中",
      (n) => {
        if (currentUiSoundStyle === "trumpet") {
          uiTrumpetValve(n, 0, 0.26);
          uiTrumpet(n, It(76), 0.008, 0.11, 0.46, 0.95);
          return;
        }
        if (currentUiSoundStyle === "guitar") {
          uiGuitar(n, It(76), 0, 0.22, 0.46, 1.05);
          return;
        }
        uiWoodTick(n, 1080, 0, 0.38, 0.024);
        uiKalimba(n, It(83), 0.012, 0.22, 0.52, 1.15);
      },
      { ...nr, loud: -24, len: 0.3, gap: 0.05, rev: 0.12 },
    ),
    ui_buy: At(
      "界面",
      "购买",
      (n) => {
        playUiBuyRecipe(n);
      },
      { ...nr, loud: -22, len: 0.72, gap: 0.22, group: "buy", rev: 0.16 },
    ),
    ui_error: At(
      "界面",
      "错误",
      (n) => {
        playUiErrorRecipe(n);
      },
      { ...nr, loud: -24, len: 0.3, gap: 0.22, group: "error", rev: 0.05 },
    ),
    ui_ready: At(
      "界面",
      "就绪",
      (n) => {
        if (currentUiSoundStyle === "trumpet") {
          uiTrumpetValve(n, 0, 0.28);
          uiTrumpet(n, It(69), 0.01, 0.09, 0.44, 0.9);
          uiTrumpet(n, It(74), 0.095, 0.095, 0.48, 1.0);
          uiTrumpet(n, It(78), 0.18, 0.105, 0.5, 1.05);
          uiTrumpet(n, It(81), 0.27, 0.36, 0.56, 1.2);
          return;
        }
        if (currentUiSoundStyle === "guitar") {
          [62, 69, 74, 78, 81].forEach((m, i) => uiGuitar(n, It(m), i * 0.032, 0.54, 0.46 + i * 0.02, 1.1));
          uiGuitar(n, It(86), 0.18, 0.56, 0.38, 1.2);
          return;
        }
        sysSubImpact(n, 0, 0.24, 0.34, 136, 62);
        [74, 79, 83, 86].forEach((m, i) => uiKalimba(n, It(m), i * 0.045, 0.56, 0.54, 1.2));
        uiGlassChime(n, It(93), 0.17, 0.64, 0.36);
      },
      { ...nr, loud: -22, len: 0.9, gap: 0.2, rev: 0.2 },
    ),
    ui_countdown: At(
      "界面",
      "倒计时",
      (n) => {
        if (currentUiSoundStyle === "trumpet") {
          uiTrumpetValve(n, 0, 0.26);
          uiTrumpet(n, It(79), 0.005, 0.075, 0.44, 1.0);
          return;
        }
        if (currentUiSoundStyle === "guitar") {
          uiGuitar(n, It(81), 0, 0.14, 0.44, 1.15);
          return;
        }
        uiWoodTick(n, 1480, 0, 0.42, 0.022);
        uiGlassChime(n, 1175, 0.002, 0.14, 0.36);
      },
      { ...nr, loud: -24, len: 0.2, gap: 0.2, rev: 0.1 },
    ),
  },
  r1 = { ...FS, ...GS, ...XS, ...zS, ...YS, ...SFX_LIB };

function KS(n) {
  return VS[n] ?? 1;
}

const ZS = 28,
  QS = 0.8,
  JS = 1.13,
  Kf = { threshold: -9, knee: 6, ratio: 8, attack: 0.003, release: 0.2 };

const Jl = (n) => (n < 0 ? 0 : n > 1 ? 1 : n);

function tT() {
  const t = new Float32Array(4097),
    e = 0.72;
  for (let s = 0; s < 4097; s++) {
    const i = ((s / 4096) * 2 - 1) * 2,
      a = Math.abs(i),
      o = a <= e ? a : e + (1 - e) * Math.tanh((a - e) / (1 - e));
    t[s] = Math.sign(i) * o * 0.985;
  }
  return t;
}
export { r1, KS, ZS, QS, JS, Kf, Jl, tT, setUiSoundStyle, getUiSoundStyle };
