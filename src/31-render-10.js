// 31-render-10.js — render｜34 个顶层语句｜66KB
// 对应 game.pretty.js 第 61621–63707 行
// 关键内容：
//   qc                    未知模型：${n}
//   t4                    四边形比标称半径大 1.5 倍，留给外发光
//   zp                    绕一圈的 0..1，position.y = 自下而上
//   Ec                    root
//   Xw                    root
//   Yw                    root
//
// 由 tools/split.mjs 自动生成；手改后若重新生成会被覆盖。
import { Se } from './02-data.js';
import { Cr, Fh, Pi, mo, ri, sM } from './04-audio-2.js';
import { dt } from './05-three.js';
import { Ke, Ut, yM } from './06-three-2.js';
import { Ae, An, Bn, Ji, N0, Qs, Sn, Yi, kM, wM } from './07-three-3.js';
import { Cf, DM, Gl, LM, PM, uf, xm } from './08-three-4.js';
import { ee } from './10-render-2.js';
import { Yt, fs } from './14-three-7.js';
import { aa, as, sh, ux, zf } from './15-render-4.js';
import { xo } from './18-core.js';
import { Ct, En, K, Kn, Ux, Wa, Xe, bU, bt, p2, pt, sw } from './25-render-9.js';
import { AU, Ls, bBg, bNm, bNm2, bNw } from './26-core-5.js';
import { PU } from './27-core-6.js';
import { KU, ZU } from './28-core-7.js';
import { JU, QU, fO, lO } from './29-core-8.js';
import { $x, CO, L8, LO, MO, W1, ao, jc, pO, qi, qw, rs, xa, yO } from './30-core-9.js';

// 调试用：?dbg=1 时记下每个单位这一帧喂给动画的输入（见下面 ANIM_DBG.set）。
// 不开就不建这张表，正常对局零开销。herocheck 靠它验"动作档位"这类只在渲染侧成立的逻辑。
const ANIM_DBG =
  typeof location !== 'undefined' && /[?&]dbg=1/.test(location.search) ? new Map() : null;
if (ANIM_DBG) globalThis.__animDbg = ANIM_DBG;

function Ec(n, t) {
  const e = $x[t],
    s = new Wa(),
    i = s.add("root", -1, 0, 0, 0),
    a = n === 3 ? 1.15 : 1,
    o = 4.1 + n * 0.4,
    r = 2.5,
    l = o + 1.35,
    c = s.add("lower", i, 0, 0.35, 0),
    f = s.add("upper", c, 0, r, 0),
    d = s.add("core", i, 0, l, 0),
    h = Array.from({ length: n }, (T, E) => s.add(`ring${E}`, i, 0, l - 0.15 + E * 0.2, 0)),
    u = s.add("tip", i, 0, l + 1.5, 0),
    m = s.add("alert", u, 0, l + 1.9, 0),
    x = [0, 1, 2, 3].map((T) => s.add(`chunk${T}`, T < 2 ? c : f, 0, T < 2 ? 1.7 : 3.2, 0)),
    p = [0, 1, 2].map((T) => s.add(`crack${T}`, T === 0 ? f : c, 0, T === 0 ? 3.2 : 1.6, 0)),
    g = n === 3 ? s.add("flag", f, 0, o - 0.5, 0) : -1,
    y = new Ls();
  y.crease = 30;
  const v = (T) => bt(0.96, 0.62, (T - 0.35) / (o - 0.35)) * a;
  (y.bone(i), L8(y, e, 1.58));
  for (let T = 0; T < 4; T++) {
    const E = (T * Math.PI) / 2 + Math.PI / 4,
      A = Math.cos(E) * 1.36,
      C = Math.sin(E) * 1.36;
    (y.paint(e.stoneDark, { c2: e.stone, ...qi }),
      y.lathe(
        [
          [0.16, 0.13, 0.13, A, C],
          [0.56, 0.09, 0.09, A, C],
          [0.6, 0.13, 0.13, A, C],
        ],
        { seg: 6 },
      ),
      y.paint(e.crystal, { c2: e.crystalHot, glow: 0.5, glow2: 0.8, ...ao, line: 0 }),
      y.g(pt(A, 0.6, C), () => y.crystal(0.085, 0.3 + (n - 1) * 0.08, 4, 0.6, 0.25)));
  }
  (y.bone(c).paint(e.stoneDark, { c2: e.stone, by: (T, E) => (E - 0.35) / (r - 0.35), ...qi }),
    y.lathe(
      [
        [0.35, v(0.35) * 1.16],
        [0.5, v(0.5) * 1.16],
        [0.56, v(0.56) * 1.04],
      ],
      { seg: 8, phase: 22.5, crease: 30, cap0: !1, cap1: !1 },
    ));
  const _ = Ux(e.stoneDark, 0.62);
  (qw(y, 0.56, r, 4, v, !0, _),
    y.bone(f).paint(e.stone, { c2: e.stoneLight, by: (T, E) => (E - r) / (o - r), ...qi }),
    qw(y, r, o - 0.3, 3 + (n > 1 ? 1 : 0), v, !1, _),
    y.paint(e.stone, { c2: e.stoneLight, by: (T, E) => (E - r) / (o - r), ...qi }),
    y.lathe(
      [
        [o - 0.3, v(o - 0.3)],
        [o - 0.1, v(o) * 1.5],
        [o + 0.12, v(o) * 1.62],
        [o + 0.2, v(o) * 1.2],
      ],
      { seg: 8, phase: 22.5, cap0: !1 },
    ),
    y.paint(e.trim, { ...xa }),
    y.lathe(
      [
        [o - 0.12, v(o) * 1.56],
        [o + 0.14, v(o) * 1.68],
        [o + 0.16, v(o) * 1.5],
      ],
      { seg: 8, phase: 22.5, cap0: !1, cap1: !1 },
    ),
    y.lathe(
      [
        [r - 0.07, v(r) * 1.07],
        [r + 0.07, v(r) * 1.07],
      ],
      { seg: 8, phase: 22.5 },
    ));
  for (let T = 0; T < 4; T++) {
    const E = (T * Math.PI) / 2;
    for (const [A, C, R] of [
      [c, 1.25, 2.2],
      [f, r + 0.3, o - 0.55],
    ]) {
      y.bone(A).paint(e.crystal, { c2: e.crystalHot, glow: 0.35, glow2: 0.6, ...ao, line: 0 });
      const I = (C + R) / 2,
        P = (R - C) / 2;
      y.g(
        pt(
          Math.cos(E) * (v(I) * 0.925 + 0.015),
          I,
          Math.sin(E) * (v(I) * 0.925 + 0.015),
          0,
          90 - (E * 180) / Math.PI,
          0,
        ),
        () =>
          y.g(pt(0, 0, 0, -((0.34 * a) / (o - 0.35)) * (180 / Math.PI), 0, 0), () =>
            y.extrude(
              [
                [-0.06, -P],
                [0.06, -P],
                [0.09, 0],
                [0.06, P],
                [0, P + 0.12],
                [-0.06, P],
                [-0.09, 0],
              ],
              0.07,
              0,
            ),
          ),
      );
    }
  }
  (x.forEach((T, E) => {
    const A = (E * Math.PI) / 2 + Math.PI / 4,
      C = E < 2 ? 1.5 + E * 0.5 : r + 0.55 + (E - 2) * 0.6;
    (y.bone(T).paint(e.stone, { c2: e.stoneLight, ...qi }),
      y.g(pt(Math.cos(A) * v(C) * 0.99, C, Math.sin(A) * v(C) * 0.99, 0, 90 - (A * 180) / Math.PI, 0), () => {
        (y.box(0, 0, 0, 0.5 * a, 0.6, 0.16, 0.05),
          y.paint(e.trim, { ...xa }),
          y.box(0, 0, 0.085, 0.1, 0.1, 0.03));
      }));
  }),
    p.forEach((T, E) => {
      y.bone(T).paint(e.crystalHot, { c2: e.crystal, glow: 0.8, ...ao, line: 0 });
      const A = E === 0 ? r + 0.2 : 0.7 + (E - 1) * 0.5,
        C = E === 0 ? o - 0.5 : r - 0.1;
      (W1(y, v, 0.5 + E * 2.2, A, C, 3 + E), W1(y, v, 2.3 + E * 2.2, A + 0.3, C - 0.4, 9 + E));
    }));
  const k = 1.9 + n * 0.2;
  for (let T = 0; T < 4; T++) {
    const E = (T * Math.PI) / 2 + Math.PI / 4;
    (y.bone(f),
      y.g(pt(0, o + 0.1, 0, 0, -(E * 180) / Math.PI + 90, 0), () => {
        y.paint(e.stone, { c2: e.stoneLight, ...qi });
        const A = (e.spiky ? 1.22 : 1.1) * a;
        (y.tube(
          [
            [0, 0, 0.7 * a, 0.2, 0.16],
            [0, k * 0.3, A, 0.19, 0.14],
            [0, k * 0.62, A + 0.08, 0.15, 0.11],
            [0, k * 0.88, A - 0.2, 0.09, 0.07],
            [0, k, A - 0.52, 0.01, 0.01],
          ],
          { seg: 5, up: [1, 0, 0] },
        ),
          y.paint(e.trim, { ...xa }),
          y.g(pt(0, k * 0.3, A + 0.02, 12, 0, 0), () => y.box(0, 0, 0, 0.44, 0.12, 0.34, 0.03)),
          e.spiky &&
            (y.paint(e.stoneDark, { c2: e.stone, ...qi }),
            y.g(pt(0, k * 0.5, A + 0.18, 70, 0, 0), () => y.crystal(0.09, 0.5, 4, 0.8, 0.1))),
          y.paint(e.crystal, { c2: e.crystalHot, glow: 0.35, ...ao }),
          y.g(pt(0, k * 0.62, A + 0.2, 60, 0, 0), () => y.crystal(0.07, 0.24, 4, 0.6, 0.3)));
      }));
  }
  if (
    (n >= 2 &&
      (y.bone(f),
      y.sym(() => {
        (y.paint(e.stone, { c2: e.stoneLight, ...qi }),
          y.g(pt(v(3.2) * 0.9, 3.2, 0), () =>
            y.extrude(
              [
                [0, -0.9],
                [0.46, -0.3],
                [0.78 + (n - 2) * 0.16, 1 + (n - 2) * 0.3],
                [0.34, 0.56],
                [0, 0.8],
              ],
              0.16,
              0.05,
            ),
          ),
          y.paint(e.trim, { ...xa }),
          y.g(pt(v(3.2) * 0.9 + 0.3, 3.3, 0), () => y.box(0, 0, 0, 0.08, 0.6, 0.2, 0.02)),
          y.paint(e.crystal, { c2: e.crystalHot, glow: 0.35, glow2: 0.6, ...ao }),
          y.g(pt(v(3.2) * 0.9 + 0.62 + (n - 2) * 0.14, 3.9 + (n - 2) * 0.3, 0, 0, 0, -22), () =>
            y.crystal(0.09, 0.5, 4, 0.7, 0.2),
          ));
      })),
    n === 3)
  ) {
    for (let T = 0; T < 4; T++) {
      const E = (T * Math.PI) / 2;
      (y.bone(f).paint(e.trim, { ...xa }),
        y.g(
          pt(Math.cos(E) * v(o) * 1.5, o + 0.14, Math.sin(E) * v(o) * 1.5, 0, -(E * 180) / Math.PI, 0),
          () => y.g(pt(0, 0, 0, 0, 0, -24), () => y.crystal(0.11, 1, 4, 0.8, 0.12)),
        ));
    }
    y.bone(g).paint(792624, {
      team: 0.85,
      mat: K.cloth,
      pattern: En.weave,
      patternScale: 8,
      patternAmt: 0.35,
    });
    for (const T of [1, -1])
      y.sheet(2, 3, (E, A) => [
        (E - 0.5) * 0.62 * (1 - A * 0.2),
        o - 0.5 - A * 1.5 + (A > 0.9 ? Math.abs(E - 0.5) * 0.3 : 0),
        T * (v(o - 0.5 - A * 1.5) * 0.93 + 0.06 + 0.05 * Math.sin(A * 3)),
      ]);
    y.bone(f).paint(e.trim, { ...xa });
    for (const T of [1, -1]) y.box(0, o - 0.47, T * (v(o - 0.5) * 0.93 + 0.07), 0.72, 0.07, 0.07, 0.02);
  }
  y.bone(d).paint(e.crystal, {
    c2: e.crystalMid,
    glow: 0.24 * e.glowK,
    glow2: 0.42 * e.glowK,
    ...ao,
    gloss: 0.8,
  });
  const M = 0.5 + n * 0.05;
  (y.g(pt(0, l - 0.85, 0), () => y.crystal(M, 1.7, 6, 0.5, 0.5, 1)),
    y.paint(e.crystalHot, { glow: 0.65 * e.glowK, mat: K.crystal, line: 0 }),
    y.g(pt(0, l - 0.45, 0), () => y.crystal(M * 0.45, 0.9, 4, 0.5, 0.5, 1)),
    h.forEach((T, E) => {
      const A = 1.05 + E * 0.28;
      (y.bone(T).paint(e.trim, { ...xa }),
        y.g(pt(0, l - 0.15 + E * 0.2, 0), () => {
          (y.torus(A, 0.09, 0.035, 20, 4, { crease: 30 }),
            y.paint(e.crystal, { c2: e.crystalHot, glow: 0.5, mat: K.crystal, line: 0 }));
          for (let C = 0; C < 4; C++) {
            const R = (C * Math.PI) / 2 + E * 0.6;
            y.g(pt(Math.cos(R) * A, 0, Math.sin(R) * A, 0, -(R * 180) / Math.PI, 0), () =>
              y.box(0, 0, 0, 0.12, 0.09, 0.22),
            );
          }
        }));
    }),
    y.bone(u).paint(e.crystal, { c2: e.crystalHot, glow: 0.3, glow2: 0.6, ...ao }),
    y.g(pt(0, l + 1.2, 0), () => y.crystal(0.16, 1 + n * 0.25, 4, 0.75, 0.15)));
  const S = 2 + n;
  for (let T = 0; T < S; T++) {
    const E = (T / S) * jc;
    y.g(pt(Math.cos(E) * 0.58, l + 1.3 + (T % 2) * 0.16, Math.sin(E) * 0.58), () =>
      y.g(pt(0, -0.14, 0, rs(T, 1) * 20 - 10, 0, rs(T, 2) * 20 - 10), () =>
        y.crystal(0.085, 0.3 + rs(T, 3) * 0.14, 4, 0.5, 0.4),
      ),
    );
  }
  y.bone(m).paint(LO, { c2: 16777215, glow: 0.95, mat: K.crystal, line: 0 });
  for (let T = 0; T < 4; T++) {
    const E = (T / 4) * jc + 0.4;
    y.g(pt(Math.cos(E) * 0.44, l + 1.9, Math.sin(E) * 0.44, 0, -(E * 180) / Math.PI, 0), () =>
      y.g(pt(0, 0, 0, 0, 0, -90), () => y.crystal(0.07, 0.36, 4, 0.8, 0.2)),
    );
  }
  y.bakeGrounding(8, 0.75, 0.9);
  const b = l + 2.2 + n * 0.25,
    w = (T, E, A) => {
      const C = E.time + E.seed * 10,
        R = 1 - E.hp;
      (x.forEach((G, q) => {
        const et = q < 2 ? 0.25 : q === 2 ? 0.5 : 0.75,
          ct = Ct(R, et - 0.01 + q * 0.03, et + 0.05 + q * 0.03);
        ct > 0 && (T.scale(G, Math.max(0.001, 1 - ct)), T.pos(G, 0, -ct * 1.2, 0));
      }),
        p.forEach((G, q) =>
          T.scale(G, Math.max(0.001, Ct(R, 0.25 * (q + 1) - 0.02, 0.25 * (q + 1) + 0.04))),
        ));
      const I = Ct(R, 0.45, 0.85),
        P = (E.mode & 2) !== 0;
      let F = 0,
        L = 1,
        B = 0;
      if (E.anim === "attack") {
        const G = E.windup;
        ((F = E.p < G ? E.p / G : Math.max(0, 1 - (E.p - G) / 0.25)),
          (B = Xe(E.p, G + 0.04, 0.09)),
          (L = 1 + 3 * F),
          E.p >= G ? (A.glow = 1 + 1.6 * F) : (A.glow = 1 + 1 * F * F));
      } else A.glow = 1 + 0.12 * Math.sin(C * 2);
      if (
        ((A.glow *= 1 - I * (0.35 + 0.25 * Math.sin(C * 17) * Math.sin(C * 7.3))),
        T.pos(d, 0, Math.sin(C * 1.3) * 0.12 - I * 0.25, 0),
        T.rot(d, 0, C * 26 * L, I * 8 * Math.sin(C * 3)),
        T.scale(d, 1 + 0.25 * F + 0.03 * Math.sin(C * 2.6)),
        h.forEach((G, q) => {
          const et = q % 2 === 0 ? 1 : -1;
          (T.rot(
            G,
            16 + q * 14 + I * 16 * Math.sin(C * 2 + q),
            et * C * (34 + q * 12) * L,
            10 - q * 16 + I * 12 * Math.cos(C * 1.7 + q) + R * 14,
          ),
            T.pos(G, 0, Math.sin(C * 1.1 + q * 2) * 0.08 - I * 0.2 * q, 0),
            T.scale(G, 1 + 0.08 * F + 0.28 * B));
        }),
        T.pos(u, 0, Math.sin(C * 1.3 + 1) * 0.14, 0),
        T.rot(u, 0, C * (P ? 160 : 50), 0),
        T.scale(m, P ? 1 + 0.2 * Math.sin(C * 12) : 0.001),
        T.rot(m, 0, P ? C * 220 : 0, 0),
        g >= 0 && T.rot(g, Math.sin(C * 1.4) * 1.5, 0, Math.sin(C * 1.1) * 2),
        E.deathT >= 0)
      ) {
        const G = E.deathT,
          q = Ct(G, 0, 0.35),
          et = Ct(G, 0.2, 1.3),
          ct = Ct(G, 0.9, 2.2),
          rt = E.seed > 0.5 ? 1 : -1;
        (T.scale(d, Math.max(0.001, (1 + q * 0.5) * (1 - Ct(G, 0.25, 0.45)))),
          h.forEach((nt, H) => {
            const st = Ct(G, 0.1, 0.9);
            (T.scale(nt, Math.max(0.001, (1 + st * 0.8) * (1 - Ct(G, 0.6, 1)))),
              T.pos(nt, rt * st * (0.5 + H * 0.4), -st * st * 3.5, st * (H - 0.5) * 0.8),
              T.rot(nt, 16 + st * 120, 0, 10 + st * 80 * rt));
          }),
          T.pos(u, rt * et * 2, -et * et * (l + 1), 0),
          T.rot(u, 0, 0, -rt * et * 140),
          T.scale(u, Math.max(0.001, 1 - Ct(G, 1, 1.5))),
          p.forEach((nt) => T.scale(nt, 1)));
        const mt = et * et;
        (T.rot(f, 0, 0, -rt * mt * 84),
          T.pos(f, rt * mt * 0.3, -mt * 0.9 - ct * 1.2, 0),
          T.scale(f, Math.max(0.001, 1 - ct)),
          T.pos(c, 0, -ct * 1.4, 0),
          T.scale(c, 1 - ct * 0.9),
          T.scale(i, 1 - Ct(G, 1.9, 2.4) * 0.999),
          T.rot(i, 0, 0, Math.sin(G * 50) * 0.6 * (1 - ct)),
          (A.glow = (1 + 3 * Xe(G, 0.3, 0.2)) * (1 - Ct(G, 0.4, 1))));
      }
    };
  return {
    key: `tower:${n}:${t}`,
    geometry: y.build(),
    rig: s,
    height: b,
    radius: 1.7,
    scale: 1,
    stride: 1,
    triangles: y.triangleCount,
    deathDur: 2.4,
    attach: {
      core: { joint: d, x: 0, y: 0, z: 0 },
      muzzle: { joint: d, x: 0, y: 0, z: 0 },
      chest: { joint: i, x: 0, y: 2.6, z: 0 },
      head: { joint: u, x: 0, y: 1, z: 0 },
    },
    blend: () => 0,
    animate: w,
  };
}

function Xw(n) {
  const t = $x[n],
    e = new Wa(),
    s = e.add("root", -1, 0, 0, 0),
    i = e.add("stump", s, 0, 0.35, 0),
    a = new Ls();
  ((a.crease = 28),
    a.bone(s).paint(1709588, { c2: 3813418, mat: K.rock, by: (o, r, l) => Math.hypot(o, l) / 2.9, line: 0 }),
    a.lathe(
      [
        [0.04, 2.9],
        [0.05, 0.02],
      ],
      { seg: 12, cap0: !1, cap1: !1, shape: (o) => 0.78 + 0.22 * Math.sin(o * 3 + 1) * Math.sin(o * 5) },
    ),
    (a.rough = 0.03),
    L8(a, t, 1.58),
    a.bone(i).paint(t.stoneDark, { c2: t.stone, ...qi }),
    a.lathe(
      [
        [0.35, 0.98],
        [1, 0.9],
        [1.5, 0.86],
      ],
      {
        seg: 8,
        phase: 22.5,
        cap1: !1,
        shape: (o, r) => (r === 2 ? 0.75 + 0.3 * rs(Math.round(o * 3), 5) : 1),
      },
    ),
    a.lathe(
      [
        [1.02, 0.02],
        [1.06, 0.84],
      ],
      { seg: 8, phase: 22.5, cap0: !1, cap1: !1 },
    ));
  for (let o = 0; o < 4; o++) {
    const r = o * 1.7 + 0.3;
    a.g(pt(Math.cos(r) * 0.55, 1, Math.sin(r) * 0.55, rs(o, 1) * 30 - 15, o * 80, rs(o, 2) * 30 - 15), () =>
      a.crystal(0.22, 0.7 + rs(o, 3) * 0.6, 4, 0.5, 0.05),
    );
  }
  a.bone(s);
  for (let o = 0; o < 11; o++) {
    const r = o * 2.4 + 0.5,
      l = 1.1 + rs(o, 7) * 1.5,
      c = 0.22 + rs(o, 8) * 0.4;
    (a.paint(o % 3 === 0 ? t.stoneLight : t.stone, { c2: t.stoneDark, ...qi }),
      a.g(
        pt(
          Math.cos(r) * l,
          c * 0.35 + (l < 1.5 ? 0.3 : 0),
          Math.sin(r) * l,
          rs(o, 9) * 60,
          rs(o, 10) * 180,
          rs(o, 11) * 60,
        ),
        () => a.box(0, 0, 0, c * 1.4, c, c * 1.1, c * 0.2),
      ));
  }
  a.rough = 0;
  for (let o = 0; o < 5; o++) {
    const r = o * 1.26 + 1.1,
      l = 0.9 + rs(o, 13) * 1.3;
    (a.paint(Ux(t.crystal, 0.55), { c2: t.crystal, glow: 0.12, ...ao }),
      a.g(
        pt(
          Math.cos(r) * l,
          0.1 + (l < 1.5 ? 0.32 : 0),
          Math.sin(r) * l,
          60 + rs(o, 14) * 40,
          o * 77,
          rs(o, 15) * 60,
        ),
        () => a.crystal(0.14, 0.5 + rs(o, 16) * 0.5, 5, 0.5, 0.2),
      ));
  }
  for (let o = 0; o < 9; o++) {
    const r = o * 2.1 + 0.9,
      l = 0.5 + rs(o, 21) * 2;
    (a.paint(16742956, { c2: 16765562, glow: 0.7, mat: K.crystal, line: 0 }),
      a.ball(Math.cos(r) * l, 0.08 + (l < 1.5 ? 0.34 : 0), Math.sin(r) * l, 0.07, 0.035, 0.06, 0));
  }
  return (
    a.paint(6969932, { mat: K.leather }),
    a.limb([1.05, 0.3, 0.5], [1.5, 1.9, 0.26], 0.04, 0.03, { seg: 5 }),
    a.paint(792624, { team: 0.8, mat: K.cloth, pattern: En.weave, patternScale: 8, patternAmt: 0.35 }),
    a.sheet(3, 2, (o, r) => {
      const l = r > 0.6 ? 0.16 * Math.abs(Math.sin(o * 9)) : 0;
      return [
        bt(1.5, 1.24, r) + o * 0.5,
        1.9 - r * 0.9 - o * 0.2 + l * 0.3 - l * 0.5,
        0.26 + bt(0, 0.14, r) + o * 0.18,
      ];
    }),
    a.bakeGrounding(2.4, 0.7, 0.85),
    {
      key: `ruin:${n}`,
      geometry: a.build(),
      rig: e,
      height: 2.2,
      radius: 2.9,
      scale: 1,
      stride: 1,
      triangles: a.triangleCount,
      attach: {},
      blend: () => 0,
      animate(o, r, l) {
        const c = r.p;
        (o.scale(s, 0.3 + 0.7 * c),
          o.pos(s, 0, -0.3 * (1 - c), 0),
          o.scale(i, 0.4 + 0.6 * c * c),
          (l.glow =
            (0.6 + 0.4 * Math.sin(r.time * 1.3 + r.seed * 6)) * (1 + 1.2 * Math.max(0, 1 - r.t / 12))));
      },
    }
  );
}

function Yw(n) {
  const t = $x[n],
    e = new Wa(),
    s = e.add("root", -1, 0, 0, 0),
    i = 3.95,
    a = e.add("star", s, 0, i, 0),
    o = e.add("inner", a, 0, i, 0),
    r = e.add("ringA", s, 0, i, 0),
    l = e.add("ringB", s, 0, i, 0),
    c = e.add("orbit", s, 0, i, 0),
    f = [0, 1, 2].map((x) => e.add(`crack${x}`, a, 0, i, 0)),
    d = [0, 1, 2, 3].map((x) =>
      e.add(
        `pylon${x}`,
        s,
        Math.cos((x * Math.PI) / 2 + Math.PI / 4) * 2.2,
        0.9,
        Math.sin((x * Math.PI) / 2 + Math.PI / 4) * 2.2,
      ),
    ),
    h = new Ls();
  ((h.crease = 30),
    h.bone(s).paint(Ux(t.stoneDark, 0.8), { c2: t.stone, ...qi }),
    h.lathe(
      [
        [0, 2.78],
        [0.28, 2.78],
        [0.3, 2.72],
        [0.3, 2.42],
        [0.6, 2.42],
        [0.62, 2.36],
        [0.62, 2.02],
        [0.92, 2.02],
        [0.95, 1.92],
      ],
      { seg: 8, phase: 22.5 },
    ),
    h.paint(t.trim, { ...xa }),
    h.lathe(
      [
        [0.25, 2.81],
        [0.32, 2.81],
        [0.325, 2.46],
      ],
      { seg: 8, phase: 22.5, cap0: !1, cap1: !1 },
    ),
    h.lathe(
      [
        [0.57, 2.45],
        [0.64, 2.45],
        [0.645, 2.06],
      ],
      { seg: 8, phase: 22.5, cap0: !1, cap1: !1 },
    ),
    h.paint(t.crystal, { c2: t.crystalHot, glow: 0.4 * (0.5 + 0.5 * t.glowK), mat: K.crystal, line: 0 }));
  for (let x = 0; x < 8; x++) {
    const p = (x / 8) * jc;
    h.g(pt(Math.cos(p) * 1.5, 0.96, Math.sin(p) * 1.5, 0, -(p * 180) / Math.PI, 0), () =>
      h.box(0, 0, 0, 0.76, 0.04, x % 2 ? 0.05 : 0.09),
    );
  }
  (h.lathe(
    [
      [0.95, 1],
      [0.97, 0.94],
      [1.02, 0.5],
      [1.03, 0.02],
    ],
    { seg: 8, phase: 22.5, cap0: !1 },
  ),
    h.paint(t.trim, { ...xa }),
    h.g(pt(0, 0.97, 0), () => h.torus(1.08, 0.08, 0.05, 16, 4, { crease: 30 })),
    d.forEach((x, p) => {
      const g = (p * Math.PI) / 2 + Math.PI / 4;
      (h.bone(x),
        h.g(pt(Math.cos(g) * 2.2, 0.9, Math.sin(g) * 2.2, 0, -(g * 180) / Math.PI - 90, 0), () => {
          (h.paint(t.stoneDark, { c2: t.stoneLight, ...qi }),
            h.tube(
              [
                [0, -0.3, 0, 0.42, 0.36],
                [0, 0.5, -0.2, 0.39, 0.31],
                [0, 0.52, -0.2, 0.35, 0.28],
                [0, 1.3, -0.22, 0.32, 0.25],
                [0, 1.32, -0.22, 0.29, 0.23],
                [0, 2.1, -0.04, 0.25, 0.2],
                [0, 2.12, -0.04, 0.22, 0.18],
                [0, 2.9, 0.42, 0.16, 0.14],
                [0, 3.42, 0.94, 0.04, 0.04],
              ],
              { seg: 6, up: [1, 0, 0], crease: 30 },
            ),
            h.paint(t.trim, { ...xa }),
            h.g(pt(0, 0.5, -0.16, -8, 0, 0), () => h.box(0, 0, 0, 0.9, 0.14, 0.78)),
            h.g(pt(0, 2.1, -0.04, 12, 0, 0), () => h.box(0, 0, 0, 0.58, 0.1, 0.48)),
            h.paint(t.crystal, { c2: t.crystalHot, glow: 0.4, mat: K.crystal, line: 0 }),
            h.g(pt(0, 1.3, -0.5, 0, 0, 0), () => h.box(0, 0, 0, 0.08, 1.1, 0.05)),
            t.spiky &&
              (h.paint(t.stoneDark, { c2: t.stone, ...qi }),
              h.g(pt(0, 1.3, -0.36, -70, 0, 0), () => h.crystal(0.14, 0.8, 4, 0.8, 0.1)),
              h.g(pt(0, 2.3, -0.2, -60, 0, 0), () => h.crystal(0.1, 0.6, 4, 0.8, 0.1))),
            h.paint(t.crystal, { c2: t.crystalHot, glow: 0.35, ...ao }),
            h.g(pt(0, 3.3, 0.9, 40, 0, 0), () => h.crystal(0.17, 0.66, 5, 0.6, 0.3)));
        }));
    }),
    h
      .bone(a)
      .paint(t.crystal, { c2: t.crystalMid, glow: 0.16 * t.glowK, glow2: 0.32 * t.glowK, ...ao, gloss: 0.8 }),
    h.g(pt(0, i - 1.8, 0), () => h.crystal(1.25, 3.6, 6, 0.5, 0.5, 1)));
  for (let x = 0; x < 6; x++) {
    const p = (x / 6) * jc;
    h.g(pt(0, i, 0, 0, -(p * 180) / Math.PI, 0), () =>
      h.g(pt(0.9, 0, 0, 0, 0, -90), () => h.crystal(0.36, 1.5, 4, 0.8, 0.05)),
    );
  }
  (h.bone(o).paint(t.crystalHot, { glow: 0.5 * t.glowK, mat: K.crystal, line: 0 }),
    h.g(pt(0, i - 0.85, 0), () => h.crystal(0.56, 1.7, 4, 0.5, 0.5, 1)));
  const u = (x) => 1.25 * (1 - Math.abs(x - i) / 1.85) * 0.98 + 0.06;
  f.forEach((x, p) => {
    (h.bone(x).paint(16777215, { c2: t.crystalHot, glow: 0.95, mat: K.crystal, line: 0 }),
      W1(h, u, 0.4 + p * 2.1, i - 1.1, i + 1, 30 + p, 1.03),
      W1(h, u, 1.5 + p * 2.1, i - 0.5, i + 1.3, 40 + p, 1.03));
  });
  for (const [x, p] of [
    [r, 2.3],
    [l, 2.68],
  ])
    (h.bone(x).paint(t.trim, { ...xa, glow: 0.08 }),
      h.g(pt(0, i, 0), () => {
        h.torus(p, 0.09, 0.13, 32, 4, { crease: 30, phase: 45 });
        for (let g = 0; g < 12; g++) {
          const y = (g / 12) * jc,
            v = g % 3 === 0;
          (v
            ? h.paint(t.crystal, { c2: t.crystalHot, glow: 0.55, mat: K.crystal, line: 0 })
            : h.paint(t.trim, { ...xa }),
            h.g(pt(Math.cos(y) * (p - 0.12), 0, Math.sin(y) * (p - 0.12), 0, -(y * 180) / Math.PI, 0), () =>
              h.box(0, 0, 0, v ? 0.34 : 0.16, v ? 0.18 : 0.22, v ? 0.2 : 0.07),
            ));
        }
      }));
  h.bone(c).paint(t.crystal, { c2: t.crystalHot, glow: 0.3, ...ao });
  for (let x = 0; x < 7; x++) {
    const p = (x / 7) * jc,
      g = i + (rs(x, 3) - 0.5) * 2.6;
    h.g(pt(Math.cos(p) * 1.8, g, Math.sin(p) * 1.8, rs(x, 4) * 40 - 20, 0, rs(x, 5) * 40 - 20), () =>
      h.g(pt(0, -0.2, 0), () => h.crystal(0.12, 0.44 + rs(x, 6) * 0.3, 4, 0.5, 0.4)),
    );
  }
  h.bakeGrounding(6, 0.75, 0.9);
  const m = (x, p, g) => {
    const y = p.time + p.seed * 10,
      v = 1 - p.hp,
      _ = Ct(v, 0.5, 0.9),
      k = p.hp < 0.25 && p.deathT < 0;
    let M = 0;
    if (p.anim === "attack") {
      const b = p.windup;
      ((M = p.p < b ? p.p / b : Math.max(0, 1 - (p.p - b) / 0.25)), (g.glow = 1 + 1.2 * M));
    } else g.glow = 1 + 0.14 * Math.sin(y * 1.8);
    ((g.glow *= 1 + 0.5 * v - _ * (0.3 + 0.3 * Math.sin(y * 19) * Math.sin(y * 6.1))),
      k && (g.glow *= 1 + 0.5 * Math.max(0, Math.sin(y * 7))),
      f.forEach((b, w) => x.scale(b, Math.max(0.001, Ct(v, 0.25 * (w + 1) - 0.02, 0.25 * (w + 1) + 0.04)))),
      x.pos(a, 0, Math.sin(y * 0.9) * 0.16, 0),
      x.rot(a, _ * 6 * Math.sin(y * 2.3), y * 14 * (1 + 2 * M), _ * 6 * Math.cos(y * 1.9)),
      x.scale(a, 1 + 0.1 * M + 0.02 * Math.sin(y * 2.2)),
      x.rot(o, y * 40, y * -60, 0),
      x.scale(o, 1 + 0.2 * Math.sin(y * 3) + 0.5 * M));
    const S = 1 + v * 0.8 * Math.sin(y * 3.1) + _ * 0.8 * Math.sin(y * 7.7);
    if (
      (x.rot(r, 24 + _ * 18 * Math.sin(y * 1.4), y * 30 * S, 12 + _ * 16 * Math.cos(y)),
      x.rot(l, -30 + _ * 18 * Math.cos(y * 1.2), -y * 22 * S, -18 + v * 10 * Math.sin(y * 0.9)),
      x.rot(c, 0, -y * 18, 0),
      x.scale(c, 1 - _ * 0.3),
      p.deathT >= 0)
    ) {
      const b = p.deathT,
        w = Ct(b, 0, 0.6),
        T = Ct(b, 0.6, 0.9),
        E = Ct(b, 0.7, 2.2);
      (x.scale(a, Math.max(0.001, (1 + w * 0.45 + Math.sin(b * 60) * 0.03 * w) * (1 - T))),
        x.scale(o, (1 + w * 1.6) * (1 - T)),
        x.scale(r, Math.max(0.001, (1 + T * 2.2) * (1 - Ct(b, 1, 1.5)))),
        x.scale(l, Math.max(0.001, (1 + T * 2.8) * (1 - Ct(b, 1, 1.5)))),
        x.pos(r, 0, -E * 2.5, 0),
        x.pos(l, 0, -E * 2.8, 0),
        x.scale(c, Math.max(0.001, (1 + T * 3) * (1 - Ct(b, 0.9, 1.4)))),
        d.forEach((A, C) => {
          const R = (C * Math.PI) / 2 + Math.PI / 4,
            I = Kn(E) * E;
          (x.rot(
            A,
            Math.sin(R) * I * 66 * (0.8 + rs(C, 2) * 0.4),
            0,
            -Math.cos(R) * I * 66 * (0.8 + rs(C, 3) * 0.4),
          ),
            x.pos(A, 0, -I * 0.3, 0));
        }),
        x.rot(s, 0, 0, Math.sin(b * 46) * 0.5 * (1 - E)),
        (g.glow = (1 + 4 * w) * (1 - Ct(b, 0.75, 1.3)) + 0.05));
    }
  };
  return {
    key: `core:${n}`,
    geometry: h.build(),
    rig: e,
    height: 6.9,
    radius: 2.9,
    scale: 1,
    stride: 1,
    triangles: h.triangleCount,
    attach: {
      core: { joint: a, x: 0, y: 0, z: 0 },
      muzzle: { joint: a, x: 0, y: 0, z: 0 },
      chest: { joint: s, x: 0, y: 3.2, z: 0 },
      head: { joint: a, x: 0, y: 1.8, z: 0 },
    },
    blend: () => 0,
    animate: m,
  };
}

const IO = {
  "tower:1:0": () => Ec(1, 0),
  "tower:2:0": () => Ec(2, 0),
  "tower:3:0": () => Ec(3, 0),
  "tower:1:1": () => Ec(1, 1),
  "tower:2:1": () => Ec(2, 1),
  "tower:3:1": () => Ec(3, 1),
  "core:0": () => Yw(0),
  "core:1": () => Yw(1),
  "ruin:0": () => Xw(0),
  "ruin:1": () => Xw(1),
};

function PO() {
  return {
    anim: "idle",
    p: 0,
    t: 0,
    time: 0,
    stride: 0,
    speed: 0,
    variant: 0,
    seed: 0,
    hp: 1,
    windup: 0.35,
    mode: 0,
    deathT: -1,
    spawnT: -1,
    hitT: 99,
    team: 0,
    // 被动强化普攻的标记（牛伟的「血怒」：放完技能后下一斧变重斧）。
    // animate 里拿它决定这一斧是普通普攻还是劈砍，见 26-core-5.js 的 attack 分支。
    passive: 0,
    // 防御塔 / 主水晶瞄准转向参数（炮台水平角、俯仰角、是否锁定目标）
    aimYaw: 0,
    aimPitch: 0.15,
    aimLocked: 0,
  };
}

class of {
  constructor(t, e = 0) {
    ((this.def = t),
      (this.pose = new sw(t.rig.count)),
      (this.from = new sw(t.rig.count)),
      (this.skeleton = new bU(t.rig, e)),
      (this.input.seed = e));
  }
  def;
  input = PO();
  output = { glow: 1, tint: 0, tintColor: 16777215 };
  pose;
  skeleton;
  from;
  blendT = 0;
  blendDur = 0;
  lastAnim = null;
  lastKey = NaN;
  snap() {
    ((this.lastAnim = null), (this.blendDur = 0), this.skeleton.resetChains());
  }
  update(t, e, s, i, a, o, r = 1, pitch = 0, roll = 0, pivotY = 0) {
    const l = this.input,
      c = this.def;
    if (
      (l.mgSpinOn || l.tdSegs
        ? ((this.blendDur = 0), (this.blendT = 0))
        : this.lastAnim !== null &&
          (l.anim !== this.lastAnim || t !== this.lastKey) &&
          (this.from.copy(this.pose), (this.blendT = 0), (this.blendDur = c.blend(this.lastAnim, l.anim))),
      (this.lastAnim = l.anim),
      (this.lastKey = t),
      (this.output.glow = 1),
      (this.output.tint = 0),
      this.pose.reset(),
      c.animate(this.pose, l, this.output),
      this.blendT < this.blendDur)
    ) {
      const f = this.blendT / this.blendDur;
      (this.pose.blendFrom(this.from, f * f * (3 - 2 * f)), (this.blendT += e));
    }
    (this.skeleton.solve(this.pose, s, i, a, o, r * c.scale, pitch, roll, pivotY), this.skeleton.simulate(this.pose, e, l.time));
  }
  settle() {
    this.skeleton.settle(this.pose, this.input.time);
  }
  attach(t, e) {
    const s = this.def.attach[t];
    return s ? (this.skeleton.point(s.joint, s.x, s.y, s.z, e), !0) : !1;
  }
}

function bGC() {
  const s = new Wa(),
    root = s.add("root", -1, 0, 0, 0),
    body = s.add("body", root, 0, 0.34, 0),
    lid = s.add("lid", body, 0, 0.44, -0.52),
    pearl = s.add("pearl", body, 0, 0.5, 0.08),
    a = new Ls();
  a.crease = 34;
  // 底部金琥珀扇贝壳
  a.bone(body).paint(0xd89624, { c2: 0x8f5610, mat: K.metal, by: (x0, y0) => (y0 + 0.1) / 0.45, line: 0 });
  a.ball(0, 0.22, 0.02, 0.68, 0.24, 0.62, 0);
  // 扇壳放射状肋纹
  for (let k = -2; k <= 2; k++) {
    const ang = k * 0.34;
    a.paint(0xf5c84c, { c2: 0xab6c12, mat: K.metal, line: 0 });
    a.ball(Math.sin(ang) * 0.42, 0.26, Math.cos(ang) * 0.38, 0.14, 0.13, 0.28, 0);
  }
  // 贝壳内部柔软粉金肉垫 + 一对溜圆萌眼
  a.paint(0xf4b698, { c2: 0xd97d68, mat: K.skin, line: 0 });
  a.ball(0, 0.36, 0.05, 0.48, 0.14, 0.42, 0);
  a.paint(0x161218, { mat: K.gem, line: 0 });
  a.ball(-0.18, 0.46, 0.36, 0.075, 0.085, 0.065, 0);
  a.ball(0.18, 0.46, 0.36, 0.075, 0.085, 0.065, 0);
  a.paint(0xffffff, { mat: K.glow, line: 0 });
  a.ball(-0.16, 0.49, 0.41, 0.028, 0.028, 0.025, 0);
  a.ball(0.2, 0.49, 0.41, 0.028, 0.028, 0.025, 0);
  // 居中发光大珍珠 + 叠放小金币
  a.bone(pearl).paint(0xfff4c2, { c2: 0xffd24c, mat: K.glow, line: 0 });
  a.ball(0, 0.52, 0.08, 0.21, 0.2, 0.21, 0);
  a.paint(0xffcf30, { c2: 0xc9820e, mat: K.metal, line: 0 });
  a.ball(-0.26, 0.43, -0.02, 0.13, 0.055, 0.13, 0);
  a.ball(0.26, 0.44, -0.04, 0.13, 0.055, 0.13, 0);
  a.ball(0.16, 0.47, 0.16, 0.11, 0.05, 0.11, 0);
  // 上方铰链贝盖（游动时一张一合）
  a.bone(lid).paint(0xf6c945, { c2: 0xa66310, mat: K.metal, by: (_x, y0) => (y0 - 0.3) / 0.5, line: 0 });
  a.ball(0, 0.62, 0.04, 0.68, 0.22, 0.62, 0);
  for (let k = -2; k <= 2; k++) {
    const ang = k * 0.34;
    a.paint(0xffe074, { c2: 0xc98212, mat: K.metal, line: 0 });
    a.ball(Math.sin(ang) * 0.44, 0.68, Math.cos(ang) * 0.36, 0.13, 0.11, 0.28, 0);
  }
  a.bakeGrounding(0.9, 0.42, 0.8);
  return {
    key: "monster:gold_clam",
    geometry: a.build(),
    rig: s,
    height: 1.35,
    radius: 0.85,
    scale: 1.05,
    stride: 1.2,
    triangles: a.triangleCount,
    attach: { chest: { joint: pearl, x: 0, y: 0.16, z: 0.08 } },
    blend: () => 0.12,
    animate(pose, inp, out) {
      const t = inp.time || 0,
        spd = inp.moving ? 6.5 : 2.6,
        bob = Math.sin(t * spd) * 0.08,
        flap = 0.26 + Math.abs(Math.sin(t * spd * 0.72)) * (inp.moving ? 0.38 : 0.16);
      pose.move(body, 0, bob, 0);
      pose.rot(body, Math.sin(t * spd * 0.5) * 0.07, 0, Math.cos(t * spd * 0.5) * 0.08);
      pose.rot(lid, -flap, 0, 0);
      pose.move(pearl, 0, Math.sin(t * 4.2) * 0.04, 0);
      out.glow = 1.25 + Math.sin(t * 4.5) * 0.25;
    },
  };
}

const Gx = {
    "hero:chijin": bNw,
    "hero:fengling": PU,
    "hero:mushroom": bBg,
    "hero:niumo": bNm,
    "hero:niumo2": bNm2,
    "minion:melee": KU,
    "minion:ranged": ZU,
    "minion:siege": QU,
    "minion:super": JU,
    ...IO,
    "monster:gold_clam": bGC,
    "monster:mossback": lO,
    "monster:glimwing": pO,
    "monster:fly_egg": pO,
    "monster:red_mushroom": lO,
    "monster:skull_buffalo": lO,
    "monster:frost_golem": CO,
    "monster:ember_golem": yO,
    "monster:abyss_drake": fO,
    "monster:star_colossus": MO,
  },
  Kw = new Map();

function Zw(n) {
  return n in Gx;
}

function qc(n) {
  let t = Kw.get(n);
  if (!t) {
    const e = Gx[n];
    if (!e) throw new Error(`未知模型：${n}`);
    ((t = e()), Kw.set(n, t));
  }
  return t;
}

const Vx = (n) => `hero:${n}`,
  DO = (n) => `minion:${n}`,
  zO = (n, t) => `tower:${n}:${t}`,
  NO = (n) => `core:${n}`,
  FO = (n) => `ruin:${n}`,
  UO = (n) => `monster:${n}`;

function Qw() {
  return Object.keys(Gx);
}

const HERO_ALIAS = Object.create(null);
function registerHeroAlias(heroId, modelId) {
  HERO_ALIAS[heroId] = modelId;
}

// 外部原版模型（.kart 那批）是运行时按需 fetch 的，加载完再登记进来。
// 不能写进 Gx 字面量：那样会被打进 bundle，20 个角色 20MB。
// force：野怪这类"程序化模型已经登记过同名 key"的场合要覆盖掉旧的。
function registerModel(key, build, force = false) {
  if (force || !Gx[key]) Gx[key] = build;
  return Gx[key];
}

const Jw = new Map();

function Md(n, t) {
  const e = `fallback:${n.toFixed(2)}:${t.toFixed(2)}`;
  let s = Jw.get(e);
  if (s) return s;
  const i = new Wa(),
    a = i.add("root", -1, 0, 0, 0),
    o = i.add("body", a, 0, t * 0.4, 0),
    r = new Ls(),
    l = n * 0.8;
  return (
    r.bone(o).paint(10133672, { c2: 13159636 }),
    r.lathe(
      [
        [0, l * 0.9],
        [t * 0.1, l],
        [t * 0.55, l * 0.85],
        [t * 0.8, l * 0.6],
        [t, l * 0.15],
      ],
      { seg: 8, crease: 30 },
    ),
    r.paint(16777215, { team: 1 }),
    r.lathe(
      [
        [t * 0.42, l * 0.95],
        [t * 0.5, l * 0.94],
        [t * 0.52, l * 0.8],
      ],
      { seg: 8, cap0: !1 },
    ),
    r.bakeGrounding(t),
    (s = {
      key: e,
      geometry: r.build(),
      rig: i,
      height: t,
      radius: n,
      scale: 1,
      stride: 2,
      triangles: r.triangleCount,
      attach: { chest: { joint: o, x: 0, y: t * 0.2, z: 0 } },
      blend: () => 0.12,
      animate(c, f) {
        if (f.anim === "dead") {
          const d = Math.min(1, f.t / 0.8);
          (c.rot(a, -80 * d * d, 0, 0), c.scale(a, 1 - 0.5 * d));
        } else
          f.anim === "move"
            ? c.pos(o, 0, Math.abs(Math.sin(f.stride * Math.PI * 2)) * 0.12, 0)
            : f.anim === "attack"
              ? c.rot(o, 30 * Math.sin(Math.min(1, f.p / 0.5) * Math.PI), 0, 0)
              : c.pos(o, 0, Math.sin(f.time * 2 + f.seed * 6) * 0.02, 0);
      },
    }),
    Jw.set(e, s),
    s
  );
}

const t4 = 0,
  e4 = 1,
  OO = 2,
  BO = 3,
  HO = `
#include <common>
#include <fog_pars_vertex>
attribute vec4 aPosR;
attribute vec4 aCol;
attribute vec4 aStyle;
varying vec2 vUv;
varying vec4 vCol;
varying vec4 vStyle;
void main() {
  vUv = position.xz;
  vCol = aCol;
  vStyle = aStyle;
  vec4 mvPosition = viewMatrix * vec4(aPosR.xyz + position * aPosR.w * 1.5, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`,
  $O = `
#include <common>
#include <fog_pars_fragment>
uniform float uTime;
varying vec2 vUv;
varying vec4 vCol;
varying vec4 vStyle;
void main() {
  // 四边形比标称半径大 1.5 倍，留给外发光
  vec2 p = vUv * 1.5;
  float r = length(p);
  float style = vStyle.x;
  float aa = fwidth(r) * 1.2 + 1e-4;
  vec3 col = vec3(0.0);
  float alpha = 0.0;
  vec3 glow = vec3(0.0);
  if (style < 0.5) {
    // 接触阴影：vStyle.z > 1 时是沿 vStyle.y 方向拉长的椭圆(长轴 = 标称半径，短轴 = 半径 / z)
    float cs0 = cos(vStyle.y);
    float sn0 = sin(vStyle.y);
    vec2 e = vec2(p.x * cs0 + p.y * sn0, (-p.x * sn0 + p.y * cs0) * max(1.0, vStyle.z));
    r = length(e);
    float a = 1.0 - smoothstep(0.15, 1.05, r);
    alpha = a * a * vCol.a;
    col = vCol.rgb;
  } else if (style > 3.5) {
    // 涉水轻柔水波涟漪：双层细薄扩开的水纹 + 微微断续波光（无任何发光光环）
    float prog = clamp(vStyle.y, 0.0, 1.0);
    float ang = atan(p.y, p.x);
    float shimmer = 0.72 + 0.28 * sin(ang * 3.0 + vStyle.z * 6.2831853) * cos(ang * 2.0 - uTime * 2.2);
    float w1 = mix(0.068, 0.032, prog);
    float rMain = 1.0 - smoothstep(w1 * 0.38, w1 + aa, abs(r - 0.92));
    float rSub = (1.0 - smoothstep(w1 * 0.32, w1 * 0.88 + aa, abs(r - 0.62))) * 0.52 * (1.0 - prog * 0.45);
    float fade = smoothstep(0.0, 0.14, prog) * pow(1.0 - prog, 1.35);
    alpha = saturate((rMain + rSub) * shimmer) * fade * vCol.a;
    col = vCol.rgb;
    glow = vec3(0.0);
  } else {
    // 已移除单位脚底塑料荧光环、朝向三角与虚线圈，仅保留柔和接触阴影与水面涟漪
    discard;
  }
  if (alpha + glow.r + glow.g + glow.b < 0.004) discard;
  gl_FragColor = vec4(col * alpha + glow, alpha);
  ${aa}
}
`;

class GO {
  mesh;
  geo;
  posR;
  col;
  style;
  capacity;
  count = 0;
  material;
  constructor(t = 160) {
    ((this.capacity = t),
      (this.geo = new Cf()),
      this.geo.setAttribute("position", new Ae([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)),
      this.geo.setIndex([0, 2, 1, 0, 3, 2]),
      (this.posR = new Qs(new Float32Array(t * 4), 4)),
      (this.col = new Qs(new Float32Array(t * 4), 4)),
      (this.style = new Qs(new Float32Array(t * 4), 4)));
    for (const e of [this.posR, this.col, this.style]) e.setUsage(Pi);
    (this.geo.setAttribute("aPosR", this.posR),
      this.geo.setAttribute("aCol", this.col),
      this.geo.setAttribute("aStyle", this.style),
      (this.material = new An({
        uniforms: { ...N0.clone(ee.fog), uTime: fs.uTime },
        vertexShader: HO,
        fragmentShader: $O,
        transparent: !0,
        depthWrite: !1,
        fog: !0,
        blending: Fh,
        blendSrc: Cr,
        blendDst: mo,
        blendSrcAlpha: Cr,
        blendDstAlpha: mo,
        polygonOffset: !0,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })),
      (this.mesh = new Sn(this.geo, this.material)),
      (this.mesh.name = "unit-rings"),
      (this.mesh.frustumCulled = !1),
      (this.mesh.matrixAutoUpdate = !1),
      (this.mesh.renderOrder = 4),
      (this.mesh.visible = !1));
  }
  begin() {
    this.count = 0;
  }
  push(t, e, s, i, a, o, r, l = 0, c = 1) {
    if (this.count >= this.capacity) return;
    const f = this.count++,
      d = this.posR.array;
    ((d[f * 4] = t), (d[f * 4 + 1] = e), (d[f * 4 + 2] = s), (d[f * 4 + 3] = i));
    const h = this.col.array;
    ((h[f * 4] = a.r), (h[f * 4 + 1] = a.g), (h[f * 4 + 2] = a.b), (h[f * 4 + 3] = o));
    const u = this.style.array;
    ((u[f * 4] = r), (u[f * 4 + 1] = l), (u[f * 4 + 2] = c));
  }
  end() {
    ((this.geo.instanceCount = this.count),
      (this.mesh.visible = this.count > 0),
      this.count !== 0 &&
        ((this.posR.needsUpdate = !0), (this.col.needsUpdate = !0), (this.style.needsUpdate = !0)));
  }
  dispose() {
    (this.geo.dispose(), this.material.dispose());
  }
}

const zp = 32,
  VO = `
#include <common>
attribute vec4 aPosR;
attribute vec4 aDim;
attribute vec3 aCol;
varying vec2 vCell;
varying vec3 vN;
varying vec3 vW;
varying vec3 vCol;
varying vec3 vT;
void main() {
  // position.x = 绕一圈的 0..1，position.y = 自下而上的 0..1
  float a = position.x * 6.2831853;
  float t = position.y;
  float crack = aDim.w;
  // 略微收顶；解除时整圈外扩
  float R = aPosR.w * (1.0 - 0.12 * t * t) * (1.0 + 0.22 * crack);
  vec3 n = vec3(cos(a), 0.0, sin(a));
  vec3 w = vec3(aPosR.x, aPosR.y + t * aDim.x, aPosR.z) + n * R;
  // 六边格坐标：周向 aDim.y 格，纵向按格宽换算(格子保持正六边形)
  float cellW = 6.2831853 * aPosR.w / aDim.y;
  vCell = vec2(position.x * aDim.y, t * aDim.x / cellW);
  vN = n;
  vW = w;
  vCol = aCol;
  vT = vec3(t, aDim.z, crack);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}
`,
  WO = `
#include <common>
${zf}
uniform float uTime;
varying vec2 vCell;
varying vec3 vN;
varying vec3 vW;
varying vec3 vCol;
varying vec3 vT;
void main() {
  // 到最近格心的六边形距离 d：格心 0，格边 0.5
  const vec2 s = vec2(1.0, 1.7320508);
  vec2 p = vCell;
  vec4 hc = floor(vec4(p, p - vec2(0.5, 1.0)) / s.xyxy) + 0.5;
  vec4 h = vec4(p - hc.xy * s, p - (hc.zw + 0.5) * s);
  vec2 q = abs(dot(h.xy, h.xy) < dot(h.zw, h.zw) ? h.xy : h.zw);
  float d = max(dot(q, s * 0.5), q.x);
  float t = vT.x;
  float crack = vT.z;
  // 格线：离格边 1.3 个像素以内(总宽两三个像素)；解除时线向格心收拢变粗
  float aa = fwidth(d) + 1e-4;
  float edge = 0.5 - d;
  float lw = aa * 1.0 + crack * 0.3;
  float line = 1.0 - smoothstep(lw, lw + aa, edge);
  // 填充：薄玻璃，靠近格边略浓
  float fill = 0.5 + 0.5 * smoothstep(0.1, 0.5, d);
  float fres = pow(1.0 - abs(dot(normalize(vN), normalize(cameraPosition - vW))), 1.6);
  // 扫光：自下而上，两秒一次
  float sweep = fract(uTime * 0.5);
  float band = exp(-pow((t - sweep) * 5.0, 2.0)) * smoothstep(0.0, 0.1, sweep) * (1.0 - smoothstep(0.85, 1.0, sweep));
  // 上下两端渐隐
  float fade = smoothstep(0.0, 0.07, t) * (1.0 - smoothstep(0.84, 1.0, t)) * vT.y * (1.0 - crack);
  float glow = (line * (0.3 + 0.8 * band + 0.4 * fres + 1.6 * crack) + fill * (0.035 + 0.16 * band + 0.1 * fres)) * fade;
  float alpha = (line * 0.3 + fill * 0.1) * fade;
  if (glow + alpha < 0.004) discard;
  // 填充的本色(预乘) + 叠加的发光
  gl_FragColor = vec4(vCol * alpha * 0.45 + kitAdditive(vCol * glow), alpha);
  ${aa}
}
`;

class jO {
  mesh;
  geo;
  posR;
  dim;
  col;
  capacity;
  count = 0;
  material;
  constructor(t = 16) {
    this.capacity = t;
    const e = new Cf(),
      s = [],
      i = [];
    for (let a = 0; a <= zp; a++) s.push(a / zp, 0, 0, a / zp, 1, 0);
    for (let a = 0; a < zp; a++) {
      const o = a * 2;
      i.push(o, o + 1, o + 2, o + 2, o + 1, o + 3);
    }
    (e.setAttribute("position", new Ae(s, 3)),
      e.setIndex(i),
      (this.posR = new Qs(new Float32Array(t * 4), 4)),
      (this.dim = new Qs(new Float32Array(t * 4), 4)),
      (this.col = new Qs(new Float32Array(t * 3), 3)));
    for (const a of [this.posR, this.dim, this.col]) a.setUsage(Pi);
    (e.setAttribute("aPosR", this.posR),
      e.setAttribute("aDim", this.dim),
      e.setAttribute("aCol", this.col),
      (e.instanceCount = 0),
      (this.geo = e),
      (this.material = new An({
        uniforms: { uTime: fs.uTime },
        vertexShader: VO,
        fragmentShader: WO,
        transparent: !0,
        depthWrite: !1,
        blending: Fh,
        blendSrc: Cr,
        blendDst: mo,
        blendSrcAlpha: Cr,
        blendDstAlpha: mo,
      })),
      (this.mesh = new Sn(e, this.material)),
      (this.mesh.name = "unit-shields"),
      (this.mesh.frustumCulled = !1),
      (this.mesh.matrixAutoUpdate = !1),
      (this.mesh.renderOrder = 5),
      (this.mesh.visible = !1));
  }
  begin() {
    this.count = 0;
  }
  push(t, e, s, i, a, o, r, l, c) {
    if (this.count >= this.capacity) return;
    const f = this.count++,
      d = this.posR.array;
    ((d[f * 4] = t), (d[f * 4 + 1] = e), (d[f * 4 + 2] = s), (d[f * 4 + 3] = i));
    const h = this.dim.array;
    ((h[f * 4] = a), (h[f * 4 + 1] = o), (h[f * 4 + 2] = l), (h[f * 4 + 3] = c));
    const u = this.col.array;
    ((u[f * 3] = r.r), (u[f * 3 + 1] = r.g), (u[f * 3 + 2] = r.b));
  }
  end() {
    ((this.geo.instanceCount = this.count),
      (this.mesh.visible = this.count > 0),
      this.count !== 0 &&
        ((this.posR.needsUpdate = !0), (this.dim.needsUpdate = !0), (this.col.needsUpdate = !0)));
  }
  dispose() {
    (this.geo.dispose(), this.material.dispose());
  }
}

const f0 = { hero: !1, minion: !1, monster: !1, tower: !0, core: !0 },
  qO = { hero: 1.32, minion: 1.28, monster: 1.17, tower: 1, core: 1 },
  Np = [3.05, 3.55],
  XO = { panyue: 1.07, chijin: 0.97, mushroom: 1.02, thunderdragon: 0.8625 },
  n4 = 20,
  s4 = 0.16,
  YO = 0.25,
  KO = 0.85,
  ZO = 0.1,
  QO = 0.04,
  JO = new Ut(1, 1, 1),
  tB = 0.45,
  eB = {
    high: { shadow: 0.14, xray: 0.2 },
    medium: { shadow: 0.25, xray: 0.25 },
    low: { shadow: 0.25, xray: 0.25 },
    eco: { shadow: 0.25, xray: 0.25 },
  };

function nB(n) {
  switch (n.kind) {
    case "hero": {
      // 牛魔开大换成变身形态的模型（骨架一样，只是网格/贴图不同）
      // 占位皮：单位上带 skin 就优先用 skin 的模型（技能包还是原英雄的）
      const k = n.skin
        ? `hero:${n.skin}`
        : n.heroId === "niumo" && n.buffs && n.buffs.some((b) => b.id === "niumo_ult")
          ? "hero:niumo2"
          : Vx(HERO_ALIAS[n.heroId] || n.heroId);
      // 场上可能同时有多个牛魔（玩家 + AI），钩子按单位 id 分开记，
      // 否则后渲染的那个会把前一个的值覆盖掉，测试读到的永远是 AI 的普通形态。
      n.heroId === "niumo" && ((globalThis.__niumoKey ??= {})[n.id] = k);
      return k;
    }
    case "minion": {
      if (n.summon) return `hero:${n.summon.modelId || "wooddoll"}`;
      // 编辑器做的新小兵：模型还没拉完就先用原来的程序化模型顶着
      const vt = (n.team === 0 || n.team === 1) && globalThis.__sfFlipTeams ? 1 - n.team : n.team,
        k = `mob:minion:${n.minionType}:${vt}`;
      return Zw(k) ? k : DO(n.minionType);
    }
    case "tower": {
      const vt = (n.team === 0 || n.team === 1) && globalThis.__sfFlipTeams ? 1 - n.team : n.team,
        k = `mob:tower:${vt}`;
      return Zw(k) ? k : zO(n.tier, vt);
    }
    case "core": {
      const vt = (n.team === 0 || n.team === 1) && globalThis.__sfFlipTeams ? 1 - n.team : n.team,
        k = `mob:core:${vt}`;
      return Zw(k) ? k : NO(vt);
    }
    case "monster":
      return UO(n.monsterType);
  }
}

function sB(n) {
  switch (n.kind) {
    case "hero":
      return Md(n.radius, 2.2);
    case "minion":
      return Md(n.radius, n.minionType === "super" ? 2 : 1.2);
    case "tower":
      return Md(n.radius, 8);
    case "core":
      return Md(n.radius, 6);
    case "monster":
      return Md(n.radius, 1 + n.radius * 1.4);
  }
}

function iB(n) {
  if (n.kind === "core") return 1 / 0;
  if (n.kind === "hero") return 0;
  if (n.def.deathDur !== void 0) return n.def.deathDur;
  switch (n.kind) {
    case "minion":
      return 1.2;
    case "monster":
      return n.radius >= 1.8 ? 2.8 : 1.5;
    default:
      return 2.4;
  }
}

function aB(n) {
  return n.outline !== void 0 ? n.outline : n.key.includes(":minion:") ? 1.2 : 1.5;
}

function oB(n) {
  return n === "hero:horseman"
    ? 12
    : n === "hero:wooddoll"
      ? 18
    : n === "hero:skeleton"
      ? 24
    : n === "hero:dungbeetle"
      ? 8
    : n === "hero:thunderdragon"
      ? 14
    : n === "hero:bear"
      ? 4
    : n.startsWith("hero:")
      ? 2
    : n === "minion:melee" || n === "mob:minion:melee:0" || n === "mob:minion:melee:1"
      ? 24
      : n.startsWith("minion:") || n.startsWith("mob:minion:")
        ? 12
        : n.startsWith("tower:") || n.startsWith("mob:tower:")
          ? 3
          : n.startsWith("monster:red_mushroom")
            ? 8
            : n.startsWith("monster:fly_egg")
              ? 6
              : n.startsWith("monster:glimwing") ||
                  n.startsWith("monster:mossback") ||
                  n.startsWith("monster:skull_buffalo")
                ? 4
                : 2;
}

const kd = new dt(),
  Sd = new dt(),
  Td = { x: 0, y: 0, z: 0 },
  Ed = { x: 0, y: 0, visible: !1 },
  i4 = { x: 0, y: 0, visible: !1 },
  rB = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];

function lB(n) {
  const t = new Ji();
  ((t.name = "unit-views"), n.layers.units.add(t));
  const e = new Map(),
    s = new Map(),
    i = [],
    a = new Map(),
    o = [],
    r = [],
    ghosts = [],
    waterRipples = [],
    clamTears = [],
    l = new GO(440),
    c = new jO(16),
    f = Math.hypot(as.x, as.z) || 1,
    d = -as.x / f,
    h = -as.z / f,
    u = Math.atan2(h, d);
  // 金钱贝贝惊慌逃跑时的 3D 泪珠池（单次 InstancedMesh 合批，零 GC，水滴头部圆润尾部尖细）
  const TEAR_MAX = 64,
    tearGeo = new xm(0.12, 8, 6);
  {
    const tp = tearGeo.attributes.position;
    for (let vi = 0; vi < tp.count; vi++) {
      let tx = tp.getX(vi),
        ty = tp.getY(vi),
        tz = tp.getZ(vi);
      const ny = ty / 0.12;
      if (ny < 0) {
        // 尾端向 -Y 顺滑拉尖成漫画泪滴尾巴
        const k = 1 + ny;
        const pinch = Math.max(0.08, k * k);
        tx *= pinch;
        tz *= pinch;
        ty *= 1.95;
      } else {
        tx *= 1.08;
        tz *= 1.08;
        ty *= 1.15;
      }
      tp.setXYZ(vi, tx, ty, tz);
    }
    tearGeo.computeVertexNormals();
  }
  const tearMat = new yM({ color: 0x7ef2ff, transparent: !0, opacity: 0.9, depthWrite: !1 }),
    tearMesh = new kM(tearGeo, tearMat, TEAR_MAX),
    _tearMat = new Ke(),
    _tearEyeR = new dt(),
    _tearEyeL = new dt();
  ((tearMesh.count = 0), (tearMesh.visible = !1), (tearMesh.frustumCulled = !1), (tearMesh.renderOrder = 14));
  (t.add(l.mesh), t.add(c.mesh), t.add(tearMesh));
  // 纸札人吹唢呐专属 3D 组合模型（朴素传统造型：芦苇哨 + 小气牌 + 铜芯子 + 暗红木杆 + 哑光铜碗，严格沿嘴-双手心连线定位）
  const suonaMat = (hex, metal = 0, rough = 0.65, doubleSide = !1) =>
      new An({
        side: doubleSide ? 2 : 0,
        uniforms: {
          uCol: { value: new Ut(hex) },
          uMetal: { value: metal },
          uRough: { value: rough },
        },
        vertexShader: `
          varying vec3 vN;
          varying vec3 vW;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vW = wp.xyz;
            vN = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 uCol;
          uniform float uMetal;
          uniform float uRough;
          varying vec3 vN;
          varying vec3 vW;
          void main() {
            vec3 N = normalize(gl_FrontFacing ? vN : -vN);
            vec3 L = normalize(vec3(0.42, 0.86, 0.32));
            vec3 V = normalize(cameraPosition - vW);
            vec3 H = normalize(L + V);
            float ndl = dot(N, L) * 0.5 + 0.5;
            float specPow = mix(10.0, 36.0, 1.0 - uRough);
            float spec = pow(max(dot(N, H), 0.0), specPow) * mix(0.06, 0.34, uMetal);
            vec3 col = uCol * (0.46 + 0.56 * ndl) + mix(vec3(0.95, 0.92, 0.85), uCol * 1.15, uMetal) * spec;
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    suonaGeos = {
      reed: new uf(0.008, 0.006, 0.04, 8),
      disc: new uf(0.034, 0.034, 0.008, 12),
      staple: new uf(0.016, 0.012, 0.052, 10),
      wood: new uf(0.032, 0.016, 0.295, 12),
      bellMid: new uf(0.064, 0.032, 0.095, 16, 1, !0),
      bellFlare: new uf(0.114, 0.064, 0.082, 18, 1, !0),
      bellRim: new uf(0.118, 0.112, 0.012, 18, 1, !0),
      throat: new uf(0.106, 0.024, 0.155, 14, 1, !0),
    },
    suonaMats = {
      reed: suonaMat(0xdcc89a, 0.02, 0.82),
      brass: suonaMat(0xc89a42, 0.34, 0.42, !0),
      wood: suonaMat(0x5a2318, 0.04, 0.72),
      dark: suonaMat(0x21110b, 0.04, 0.9, !0),
    },
    suonaProps = new Map(),
    _suoP0 = new dt(),
    _suoP1 = new dt(),
    _suoHandL = new dt(),
    _suoHandR = new dt(),
    _suoMid = new dt(),
    _suoX = new dt(),
    _suoY = new dt(),
    _suoZ = new dt(),
    _suoMat = new Ke(),
    getSuonaProp = (uid) => {
      let item = suonaProps.get(uid);
      if (item) return item;
      const gRoot = new Ji(),
        body = new Ji(),
        addPart = (geo, mat, z) => {
          const ms = new Sn(geo, mat);
          ms.position.set(0, 0, z);
          ms.rotation.x = Math.PI * 0.5;
          ms.frustumCulled = !1;
          ms.renderOrder = 11;
          body.add(ms);
          return ms;
        };
      // 沿 +Z 方向从嘴部（z=0）经双手握持段（z=0.175 / 0.295，中点 z=0.235）延伸至前方铜碗（z=0.56）
      addPart(suonaGeos.reed, suonaMats.reed, 0.015);
      addPart(suonaGeos.disc, suonaMats.brass, 0.04);
      addPart(suonaGeos.staple, suonaMats.brass, 0.068);
      addPart(suonaGeos.wood, suonaMats.wood, 0.238);
      addPart(suonaGeos.bellMid, suonaMats.brass, 0.432);
      addPart(suonaGeos.bellFlare, suonaMats.brass, 0.518);
      addPart(suonaGeos.bellRim, suonaMats.brass, 0.562);
      addPart(suonaGeos.throat, suonaMats.dark, 0.482);
      gRoot.add(body);
      gRoot.visible = !1;
      gRoot.frustumCulled = !1;
      t.add(gRoot);
      item = { group: gRoot, body, blend: 0, seen: !1 };
      suonaProps.set(uid, item);
      return item;
    },
    // 纸札人大招「替身牵魂」：红线贯连本体与队友 + 线身中段串挂翻飞的传统方孔黄纸钱
    PB_CORD_SEGS = 20,
    PB_PAPER_CNT = 6,
    pbCordMat = new An({
      transparent: !0,
      depthWrite: !1,
      side: 2,
      uniforms: {},
      vertexShader: `
        varying float vU;
        varying vec3 vN;
        varying vec3 vW;
        void main() {
          vU = uv.x;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vW = wp.xyz;
          vN = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying float vU;
        varying vec3 vN;
        varying vec3 vW;
        void main() {
          vec3 N = normalize(gl_FrontFacing ? vN : -vN);
          vec3 V = normalize(cameraPosition - vW);
          float core = 0.55 + 0.45 * abs(dot(N, V));
          float twist = 0.92 + 0.08 * sin(vU * 56.0);
          vec3 col = mix(vec3(0.68, 0.04, 0.07), vec3(0.95, 0.14, 0.16), core) * twist;
          gl_FragColor = vec4(col, 0.95);
        }
      `,
    }),
    pbPaperMat = new An({
      transparent: !0,
      depthWrite: !1,
      side: 2,
      uniforms: {},
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vN;
        void main() {
          vUv = uv;
          vN = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        varying vec3 vN;
        void main() {
          vec2 d = abs(vUv - 0.5);
          // 传统方孔纸钱：正中镂空方孔供红线穿过
          if (max(d.x, d.y) < 0.115) discard;
          // 纸边略作自然毛糙剪纸感
          float edge = max(d.x, d.y);
          float grain = fract(sin(dot(floor(vUv * 42.0), vec2(12.9898, 78.233))) * 43758.5453);
          vec3 base = mix(vec3(0.89, 0.78, 0.48), vec3(0.96, 0.89, 0.65), 0.55 + 0.3 * grain);
          // 纸钱内圈传统印框与方孔朱印边
          float innerFrame = smoothstep(0.39, 0.415, edge) * (1.0 - smoothstep(0.435, 0.455, edge));
          float holeRing = smoothstep(0.115, 0.132, max(d.x, d.y)) * (1.0 - smoothstep(0.148, 0.168, max(d.x, d.y)));
          vec3 ink = vec3(0.76, 0.16, 0.12);
          vec3 col = mix(base, ink, innerFrame * 0.42 + holeRing * 0.62);
          // 柔和纸面漫反射明暗
          vec3 N = normalize(gl_FrontFacing ? vN : -vN);
          float lit = 0.68 + 0.34 * (dot(N, normalize(vec3(0.35, 0.88, 0.32))) * 0.5 + 0.5);
          col *= lit;
          float alpha = smoothstep(0.5, 0.475, edge) * 0.94;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    }),
    pbPaperGeo = new Gl(0.34, 0.42),
    pbKnotGeo = new xm(0.08, 8, 6),
    pbBindProps = new Map(),
    _pbA = new dt(),
    _pbB = new dt(),
    _pbPt = new dt(),
    _pbTan = new dt(),
    _pbSide = new dt(),
    _pbBin = new dt(),
    getPbBindProp = (uid) => {
      let item = pbBindProps.get(uid);
      if (item) return item;
      const grp = new Ji(),
        vCnt = (PB_CORD_SEGS + 1) * 4,
        pos = new Float32Array(vCnt * 3),
        nrm = new Float32Array(vCnt * 3),
        uvs = new Float32Array(vCnt * 2),
        idx = [];
      for (let si = 0; si <= PB_CORD_SEGS; si++) {
        const u = si / PB_CORD_SEGS;
        for (let k = 0; k < 4; k++) {
          const vi = si * 4 + k;
          uvs[vi * 2] = u;
          uvs[vi * 2 + 1] = k / 4;
        }
      }
      for (let si = 0; si < PB_CORD_SEGS; si++) {
        const b0 = si * 4,
          b1 = (si + 1) * 4;
        for (let k = 0; k < 4; k++) {
          const kn = (k + 1) & 3;
          idx.push(b0 + k, b1 + k, b1 + kn, b0 + k, b1 + kn, b0 + kn);
        }
      }
      const cordGeo = new Bn();
      cordGeo.setAttribute("position", new Ae(pos, 3));
      cordGeo.setAttribute("normal", new Ae(nrm, 3));
      cordGeo.setAttribute("uv", new Ae(uvs, 2));
      cordGeo.setIndex(idx);
      const cordMesh = new Sn(cordGeo, pbCordMat);
      cordMesh.frustumCulled = !1;
      cordMesh.renderOrder = 12;
      grp.add(cordMesh);
      const knotA = new Sn(pbKnotGeo, pbCordMat),
        knotB = new Sn(pbKnotGeo, pbCordMat);
      knotA.frustumCulled = !1;
      knotB.frustumCulled = !1;
      knotA.renderOrder = 12;
      knotB.renderOrder = 12;
      grp.add(knotA);
      grp.add(knotB);
      const papers = [];
      for (let pi = 0; pi < PB_PAPER_CNT; pi++) {
        const pm = new Sn(pbPaperGeo, pbPaperMat);
        pm.frustumCulled = !1;
        pm.renderOrder = 13;
        grp.add(pm);
        papers.push(pm);
      }
      grp.visible = !1;
      grp.frustumCulled = !1;
      t.add(grp);
      item = { group: grp, cordGeo, pos, nrm, knotA, knotB, papers, seen: !1 };
      pbBindProps.set(uid, item);
      return item;
    },
    // 轮椅大圣大招「铁棍修行」：大招期间掏出金箍棒挥击/立棍时，棒身缠绕流光金辉与两端金环光晕
    mkStickCoreGeo = new uf(0.088, 0.088, 1.0, 14, 1, !0).translate(0, 0.5, 0),
    mkStickAuraGeo = new uf(0.185, 0.185, 1.06, 16, 1, !0).translate(0, 0.5, 0),
    mkStickCapGeo = new xm(0.165, 12, 8),
    mkStickCoreMat = new An({
      transparent: !0,
      depthWrite: !1,
      blending: 2,
      side: 2,
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vN = normalize(mat3(modelMatrix) * normal);
          vV = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          float endFade = smoothstep(0.0, 0.1, vUv.y) * smoothstep(1.0, 0.9, vUv.y);
          float ndv = abs(dot(normalize(vN), normalize(vV)));
          float rim = pow(clamp(1.0 - ndv, 0.0, 1.0), 0.75);
          float pulse = 0.78 + 0.22 * sin(uTime * 11.0 - vUv.y * 10.0);
          float bands = 0.55 + 0.45 * sin(vUv.y * 22.0 - uTime * 15.0 + vUv.x * 6.2831);
          float caps = exp(-pow((vUv.y - 0.08) * 9.5, 2.0)) + exp(-pow((vUv.y - 0.92) * 9.5, 2.0));
          vec3 col = mix(vec3(1.0, 0.74, 0.14), vec3(1.0, 0.97, 0.72), clamp(0.45 + 0.35 * ndv + 0.35 * caps, 0.0, 1.0));
          float alpha = (0.34 + 0.38 * rim + 0.22 * bands + 0.38 * caps) * pulse * endFade;
          gl_FragColor = vec4(col * alpha, alpha);
        }
      `,
    }),
    mkStickAuraMat = new An({
      transparent: !0,
      depthWrite: !1,
      blending: 2,
      side: 2,
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vN = normalize(mat3(modelMatrix) * normal);
          vV = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          float endFade = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
          float ndv = abs(dot(normalize(vN), normalize(vV)));
          float edge = pow(clamp(ndv, 0.0, 1.0), 1.35);
          float w1 = 0.5 + 0.5 * sin(vUv.y * 16.0 - uTime * 13.0 + vUv.x * 12.566);
          float w2 = 0.5 + 0.5 * sin(vUv.y * 28.0 - uTime * 19.0 - vUv.x * 6.2831);
          float flame = 0.45 + 0.55 * (w1 * 0.65 + w2 * 0.35);
          vec3 col = mix(vec3(1.0, 0.56, 0.06), vec3(1.0, 0.91, 0.45), w1);
          float alpha = edge * flame * endFade * 0.52;
          gl_FragColor = vec4(col * alpha, alpha);
        }
      `,
    }),
    mkStickProps = new Map(),
    _mkP0 = new dt(),
    _mkP1 = new dt(),
    _mkX = new dt(),
    _mkY = new dt(),
    _mkZ = new dt(),
    _mkMat = new Ke(),
    getMkStickProp = (uid) => {
      let item = mkStickProps.get(uid);
      if (item) return item;
      const grp = new Ji(),
        core = new Sn(mkStickCoreGeo, mkStickCoreMat),
        aura = new Sn(mkStickAuraGeo, mkStickAuraMat),
        capA = new Sn(mkStickCapGeo, mkStickCoreMat),
        capB = new Sn(mkStickCapGeo, mkStickCoreMat);
      core.frustumCulled = !1;
      aura.frustumCulled = !1;
      capA.frustumCulled = !1;
      capB.frustumCulled = !1;
      core.renderOrder = 12;
      aura.renderOrder = 13;
      capA.renderOrder = 13;
      capB.renderOrder = 13;
      capA.position.set(0, 0.06, 0);
      capB.position.set(0, 0.94, 0);
      capA.scale.set(1, 0.14, 1);
      capB.scale.set(1, 0.14, 1);
      grp.add(core, aura, capA, capB);
      grp.visible = !1;
      grp.frustumCulled = !1;
      t.add(grp);
      item = { group: grp, capA, capB, seen: !1 };
      mkStickProps.set(uid, item);
      return item;
    };
  let m = n.settings.name,
    x = m !== "low" && m !== "eco" && m !== "potato",
    p = n.settings.shadows,
    g = 0,
    y = 0,
    v = -1;
  const _ = [0, 0, 0, 0, 0];
  let k = !1,
    M = !1,
    S = !1;
  const b = sh(),
    w = new dt();
  let T = -1 / 0,
    E = 1 / 0,
    A = -1 / 0,
    C = 1 / 0;
  const R = {
    blue: new Ut(Yt.blue.main),
    red: new Ut(Yt.red.main),
    gold: new Ut(0xf5b83d),
    violet: new Ut(0xc074ff),
    neutral: new Ut(Yt.neutral.main),
    player: new Ut(Yt.player.main),
    shadow: new Ut(659488),
    ripple: new Ut(0.84, 0.96, 0.98),
    redIron: new Ut(0.4, 0.2, 0.15),
    deadTint: new Ut(8949920),
    xSelf: new Ut(10354522),
    blessRing: new Ut(16764768),
    shield: [new Ut(5813503), new Ut(16738882), new Ut(15911008), new Ut(0xf5b83d), new Ut(0xc074ff)],
    xAlly: new Ut(5810943),
    xEnemy: new Ut(16734792),
    xNeutral: new Ut(15911008),
  };
  const wadeY = (gh) => {
    if (gh >= 0) return gh;
    const wl = n.terrain.waterLevel;
    // 平滑涉水下沉：过水面后多没入一小截，让脚和小腿下半段自然浸在河水下
    const sub = Math.max(0, Math.min(1, (wl - gh) / 0.16));
    return Math.max(wl - 0.5, gh - sub * 0.14);
  };
  let I = n.frame.playerTeam;
  const visT = (D) => ((D === 0 || D === 1) && globalThis.__sfFlipTeams ? 1 - D : D),
    P = (D) => {
      const vt = visT(D);
      return vt === 0 ? R.blue : vt === 1 ? R.red : vt === 3 ? R.gold : vt === 4 ? R.violet : R.neutral;
    },
    F = new Map(),
    L = (D, Q) => {
      const $ = eB[m] ?? eB.low,
        ut = Math.max(0.001, D.scale);
      ((Q.outline = p2(D.geometry, 0)),
        (Q.shadow = p2(D.geometry, $.shadow / ut)),
        (Q.xray = p2(D.geometry, $.xray / ut)));
    },
    B = (D, Q) => {
      const $ = { outline: 1 / 0, shadow: 1 / 0, xray: 1 / 0 };
      (L(Q, $), F.set(D, { def: Q, range: $ }));
      const ut = (N, J, Z, ot) => {
        ot.setDrawRange(0, 1 / 0);
      };
      (D.outline &&
        ((D.outline.onBeforeRender = (N, J, Z, ot) => {
          ot.setDrawRange(0, $.outline);
        }),
        (D.outline.onAfterRender = ut)),
        D.xray &&
          ((D.xray.onBeforeRender = (N, J, Z, ot) => {
            ot.setDrawRange(0, $.xray);
          }),
          (D.xray.onAfterRender = ut)),
        (D.mesh.onBeforeShadow = (N, J, Z, ot, j) => {
          j.setDrawRange(0, $.shadow);
        }),
        (D.mesh.onAfterShadow = (N, J, Z, ot, j) => {
          j.setDrawRange(0, 1 / 0);
        }));
    },
    G = (D) => {
      let Q = a.get(D.key);
      if (!Q) {
        const $ = D.key.startsWith("hero:") || D.key.startsWith("minion:") || D.key.startsWith("monster:");
        ((Q = new ux(D.geometry, D.rig.count, oB(D.key), { outline: aB(D), xray: $, map: D.map, mapSRGB: D.mapSRGB, specular: D.specular, shellGeometry: D.shellGeometry, shellAlpha: D.shellAlpha }, D.key)),
          Q.setShadows(p),
          Q.setOutlineVisible(x),
          B(Q, D),
          Q.addTo(t),
          a.set(D.key, Q),
          o.push(Q));
      }
      return Q;
    },
    q = (D, Q) => {
      const $ = nB(D),
        ut = Zw($) ? qc($) : sB(D),
        N = (D.id * 0.618034) % 1,
        J = sh();
      (J.team.copy(P(D.team)), D.kind === "minion" && !D.summon && visT(D.team) === 1 && J.body.copy(R.redIron));
      let Z = qO[D.kind];
      if (D.kind === "hero") {
        const j = ut.height * ut.scale * Z;
        Z *= (j > Np[1] ? Np[1] / j : j < Np[0] ? Np[0] / j : 1) * (XO[D.heroId] ?? 1);
      } else if (D.summon) {
        const j = ut.height * ut.scale * qO.hero;
        Z = qO.hero * (j > Np[1] ? Np[1] / j : j < Np[0] ? Np[0] / j : 1) * (D.summon.scale ?? 0.72);
      }
      const ot = {
        id: D.id,
        kind: D.kind,
        heroId: D.heroId || "",
        team: D.team,
        def: ut,
        puppet: new of(ut, N),
        batch: G(ut),
        look: J,
        seen: !0,
        isPlayer: D.id === Q.playerId,
        // 单位 id 留一份：tt() 里只有视觉对象，没有单位，?dbg=1 的调试表要靠它做键
        unitId: D.id,
        alive: !0,
        x: D.pos.x,
        y: 0,
        z: D.pos.y,
        lift: 0,
        yaw: 0,
        hasYaw: !1,
        opacity: 0,
        targetOpacity: 1,
        flash: 0,
        flashBoost: 0,
        flashStart: -999,
        flashSeen: D.lastHitTime,
        sx: D.pos.x,
        sz: D.pos.y,
        stride: N,
        speed: 0,
        variant: 0,
        lastStart: D.animStart,
        lastAnim: D.anim,
        dying: -1,
        deathDur: 0,
        scale: Z,
        culled: !1,
        fresh: !0,
        pop: !k,
        radius: Math.max(D.radius, ut.radius * ut.scale * Z),
        height: ut.height * ut.scale * Z,
        hp: 1,
        ring: -1,        tintAmount: 0,
        tintColor: new Ut(1, 1, 1),
        pulseColor: new Ut(1, 1, 1),
        pulseAmount: 0,
        pulseDur: 0,
        pulseLeft: 0,
        rimDur: 0,
        rimLeft: 0,
        spawnT: k && D.kind === "monster" && (ut.spawnDur ?? 0) > 0 && D.alive ? 0 : -1,
        hitT: 99,
        mode: 0,
        special: !1,
        shield: f0[D.kind] && D.invulnerable && D.alive ? 1 : 0,
        shieldBreak: -1,
        windup: D.kind === "hero" ? Se[D.heroId].basicAttack.windup : D.summon ? 0.3 : f0[D.kind] ? 0.3 : 0.35,
        isSummon: !!D.summon,
        scaleMul: 1,
      };
      return ((ot.deathDur = iB(ot)), ot);
    },
    et = (D, Q, $, ut) => {
      const vt = visT($),
        N = FO(vt);
      if (!Zw(N)) return;
      const J = qc(N),
        Z = new of(J, (((D * 12.9898 + Q * 78.233) % 1) + 1) % 1),
        ot = sh();
      (ot.team.copy(P($)), r.push({ puppet: Z, batch: G(J), look: ot, x: D, z: Q, age: ut }));
    },
    ct = (D) => {
      for (const Q of D.map.towers) {
        let $ = !1;
        for (const ut of D.units)
          if (
            ut.kind === "tower" &&
            Math.abs(ut.pos.x - Q.pos.x) < 0.5 &&
            Math.abs(ut.pos.y - Q.pos.y) < 0.5
          ) {
            $ = !0;
            break;
          }
        $ || et(Q.pos.x, Q.pos.y, Q.team, 10);
      }
    };
  ct(n.frame.state);
  const dirtMoundDef = (() => {
      const rg = new Wa(),
        rtB = rg.add("root", -1, 0, 0, 0),
        a = new Ls();
      a.crease = 34;
      a.bone(rtB).paint(0x6e5134, { c2: 0x3f2d1c, mat: K.rock, by: (x0, y0, z0) => y0 / 0.85, line: 0 });
      a.lathe(
        [
          [0.0, 1.18],
          [0.24, 1.02],
          [0.54, 0.72],
          [0.74, 0.36],
          [0.82, 0.08],
        ],
        {
          seg: 11,
          cap0: !1,
          cap1: !0,
          shape: (ang, r) => 0.88 + 0.14 * Math.sin(ang * 3 + r * 1.4) + 0.08 * Math.cos(ang * 5),
        },
      );
      // 堆口外围零散翻出的泥块碎土
      for (let k = 0; k < 7; k++) {
        const ang = (k / 7) * Math.PI * 2 + 0.25,
          dist = 0.88 + (k % 3) * 0.14,
          rad = 0.16 + (k % 2) * 0.06;
        a.paint(k % 2 === 0 ? 0x7b5c3c : 0x56402a, { c2: 0x3b2a19, mat: K.rock, line: 0 });
        a.ball(Math.cos(ang) * dist, rad * 0.48, Math.sin(ang) * dist, rad * 1.15, rad * 0.68, rad, 0);
      }
      a.bakeGrounding(1.15, 0.45, 0.82);
      return {
        key: "fx:pangolin_mound",
        geometry: a.build(),
        rig: rg,
        height: 0.9,
        radius: 1.25,
        scale: 1,
        stride: 1,
        triangles: a.triangleCount,
        attach: {},
        blend: () => 0,
        animate(pose, inp, out) {
          const shAmt = inp.p || 0,
            wob = shAmt > 0.01 ? Math.sin(inp.time * 28) * 0.08 * shAmt : 0;
          pose.scale(rtB, 1 + wob, 1 - wob * 0.7, 1 + wob);
          out.glow = 0;
        },
      };
    })(),
    burrowMounds = new Map(),
    baseShops = new Map(),
    syncShops = (Q) => {
      const mp = Q?.map;
      if (!mp?.bases) return;
      const d = mp.bound;
      for (const b of mp.bases) {
        if (!b?.fountain || Math.abs(b.fountain.x) < 40 || Math.abs(b.fountain.y) < 40) continue;
        const vt = visT(b.team),
          isBL = b.fountain.x < 0,
          bx = isBL ? -d - 1.5 : d + 1.5,
          bz = isBL ? d + 1.5 : -d - 1.5,
          bYaw = isBL ? Math.PI * 0.75 : -Math.PI * 0.25,
          sideSign = isBL ? 1 : -1,
          mx = bx + Math.cos(bYaw) * (sideSign * 2.6) + Math.sin(bYaw) * 2.1,
          mz = bz - Math.sin(bYaw) * (sideSign * 2.6) + Math.cos(bYaw) * 2.1,
          mYaw = bYaw - sideSign * 0.18;
        const specs = [
          [`shop:${b.team}`, `mob:shop:${vt}`, bx, 0.08, bz, bYaw, 4.0, 5.6, 0.17 + b.team * 0.37],
          [`merchant:${b.team}`, `mob:merchant:${vt}`, mx, 0.05, mz, mYaw, 1.8, 2.5, 0.43 + b.team * 0.41],
        ];
        for (const [slotId, key, sx, sy, sz, yaw, rad, h, seed] of specs) {
          const cur = baseShops.get(slotId);
          if (cur && cur.key === key) continue;
          if (!Zw(key)) continue;
          const def = qc(key),
            look = sh();
          look.team.copy(P(b.team));
          look.opacity = 1;
          look.xrayAmount = 0;
          look.glow = 1;
          baseShops.set(slotId, {
            key,
            x: sx,
            y: sy,
            z: sz,
            yaw,
            radius: rad,
            height: h,
            puppet: new of(def, seed),
            batch: G(def),
            look,
          });
        }
      }
    };
  syncShops(n.frame.state);
  const rt = () => {
      (e.clear(),
        (i.length = 0),
        (r.length = 0),
        (ghosts.length = 0),
        (waterRipples.length = 0),
        (clamTears.length = 0),
        ((tearMesh.count = 0), (tearMesh.visible = !1)),
        suonaProps.forEach((sp) => ((sp.group.visible = !1), (sp.blend = 0), (sp.seen = !1))),
        pbBindProps.forEach((bp) => ((bp.group.visible = !1), (bp.seen = !1))),
        mkStickProps.forEach((mp) => ((mp.group.visible = !1), (mp.seen = !1))),
        burrowMounds.clear(),
        baseShops.clear(),
        (k = !1),
        (M = !0));
    },
    mt = () => {
      const D = n.camera;
      Sd.setFromMatrixPosition(D.matrixWorld);
      let Q = 1 / 0,
        $ = -1 / 0,
        ut = 1 / 0,
        N = -1 / 0;
      for (const [J, Z] of rB) {
        if ((kd.set(J, Z, 0.5).unproject(D).sub(Sd), kd.y > -1e-4)) {
          ((T = A = -1 / 0), (E = C = 1 / 0));
          return;
        }
        const ot = -Sd.y / kd.y,
          j = Sd.x + kd.x * ot,
          at = Sd.z + kd.z * ot;
        (j < Q && (Q = j), j > $ && ($ = j), at < ut && (ut = at), at > N && (N = at));
      }
      ((T = Q), (E = $), (A = ut), (C = N));
    },
    nt = (D, Q, $, ut) => {
      const N = $ + 1.5;
      return D > T - N - ut * 0.9 && D < E + N && Q > A - N && Q < C + N + ut * 1.3;
    },
    H = (D, Q, $) => {
      const ut = $.state,
        N = $.alpha;
      ((D.seen = !0), (D.isPlayer = Q.id === ut.playerId));
      const J = Q.prevPos.x + (Q.pos.x - Q.prevPos.x) * N,
        Z = Q.prevPos.y + (Q.pos.y - Q.prevPos.y) * N,
        ot = D.alive;
      const gh = n.terrain.heightAt(J, Z);
      ((D.alive = Q.alive),
        (D.x = J),
        (D.z = Z),
        (D.y = f0[Q.kind] ? Math.max(0, gh) : wadeY(gh)),
        (D.hp = Q.stats.maxHp > 0 ? Q.hp / Q.stats.maxHp : 1),
        Q.alive && !ot && ((D.fresh = !0), (D.opacity = 0)));
      const isTdUnit = Q.heroId === "thunderdragon" || !!Q.summon?.tdMini;
      let j = f0[Q.kind] ? 0 : Math.PI / 2 - Q.facing;
      if (isTdUnit && Q.prevFacing !== void 0) {
        let df = Q.facing - Q.prevFacing;
        df -= Math.round(df / (Math.PI * 2)) * Math.PI * 2;
        j = Math.PI / 2 - (Q.prevFacing + df * N);
      }
      if (!D.hasYaw || D.fresh) ((D.yaw = j), (D.hasYaw = !0));
      else {
        let ft = j - D.yaw;
        ft -= Math.round(ft / (Math.PI * 2)) * Math.PI * 2;
        const _t = isTdUnit ? 26 : Q.kind === "hero" ? 18 : Q.kind === "minion" ? 12 : 9;
        D.yaw += ft * (1 - Math.exp(-_t * $.dt));
      }
      // 转向角速度：给"左拐/右拐"用。
      // yaw = π/2 - facing，而世界 +y 在屏幕上朝下（相机从 +Y 往下看，屏幕右 = +X、屏幕下 = +Z = 世界 +y），
      // 所以 facing 变大 = 屏幕上顺时针 = 右拐，即 yaw 变小是右拐、yaw 变大是左拐。
      {
        let ft = D.yaw - (D.prevYaw ?? D.yaw);
        ft -= Math.round(ft / (Math.PI * 2)) * Math.PI * 2;
        D.yawRate = $.dt > 1e-4 ? ft / $.dt : 0;
        D.prevYaw = D.yaw;
      }
      if (Q.kind === "hero" && Q.heroId === "dungbeetle") {
        const pushing = Q.alive && Q.buffs.some((bf) => bf.id === "dungbeetle_pushing"),
          perched = pushing && !!Q.h?._dbPerched,
          tgtSc = pushing ? (Q.h?._dbPushScale || 0.88) : 0.88,
          tgtOff = pushing ? (Q.h?._dbRearOff ?? 1.14) : 0,
          dtDb = Math.min(0.1, Math.max(0.001, $.dt || 0.016)),
          kS = 1 - Math.exp(-8 * dtDb);
        if (pushing !== !!D.dbWasPushing) {
          D.dbWasPushing = pushing;
          D.dbRearSmooth = tgtOff;
          D.dbPushScSmooth = tgtSc;
          D.dbPerchT = perched ? 1 : 0;
        } else if (pushing) {
          D.dbRearSmooth = (D.dbRearSmooth ?? tgtOff) + (tgtOff - (D.dbRearSmooth ?? tgtOff)) * kS;
          D.dbPushScSmooth = (D.dbPushScSmooth ?? tgtSc) + (tgtSc - (D.dbPushScSmooth ?? tgtSc)) * kS;
          // 飞上球顶稍慢更舒展（0.68s），移动起身跳回球后利落跟手（0.38s）
          D.dbPerchT = perched
            ? Math.min(1, (D.dbPerchT ?? 0) + dtDb / 0.68)
            : Math.max(0, (D.dbPerchT ?? 0) - dtDb / 0.38);
        } else {
          D.dbRearSmooth = 0;
          D.dbPerchT = 0;
        }
        const pt = D.dbPerchT || 0,
          pb = pt * pt * (3 - 2 * pt),
          effOff = (D.dbRearSmooth || 0) * (1 - pb);
        D.dbPerchBlend = pb;
        D.dbRearRaw = effOff / 1.372549;
        if (effOff > 0.005) {
          D.x = J - Math.sin(D.yaw) * effOff;
          D.z = Z - Math.cos(D.yaw) * effOff;
        }
        const bgRaw = n.terrain.heightAt(D.x, D.z),
          baseGround = wadeY(bgRaw);
        if (pb > 0.002) {
          const ballSc = D.dbPushScSmooth || tgtSc,
            uSc = Math.max(0, Math.min(1, (ballSc - 0.88) / 3.16)),
            perchBodyY = 0.752 * ballSc + 0.24 + uSc * 0.1,
            hopArcRaw = Math.sin(pb * Math.PI) * (0.68 + 0.1 * ballSc),
            liftRaw = pb * (perchBodyY - 0.52) + hopArcRaw;
          D.dbLiftRaw = liftRaw;
          D.y = baseGround + liftRaw * 1.372549;
        } else {
          D.dbLiftRaw = 0;
          if (effOff > 0.005) D.y = baseGround;
        }
      }
      if (Q.kind === "hero" && Q.alive) {
        const rideBf = Q.buffs.find((bf) => bf.id === "kangaroo_riding");
        if (rideBf && rideBf.sourceId >= 0) {
          const cr = e.get(rideBf.sourceId);
          if (cr) {
            D.x = cr.x - Math.sin(cr.yaw) * 0.92;
            D.z = cr.z - Math.cos(cr.yaw) * 0.92;
            D.y = cr.y + 1.05;
            D.yaw = cr.yaw;
          }
        }
      }
      const Rt = $.fullVision || Q.team === $.playerTeam || f0[Q.kind] || Q.visible[$.playerTeam];
      let kt = Rt ? 1 : 0;
      let hasStasis = !1,
        hasPbGhost = !1;
      if (Rt) {
        Q.bushId >= 0 && (kt = 0.62);
        for (let ft = 0; ft < Q.buffs.length; ft++) {
          const bid = Q.buffs[ft].id;
          if (bid === "stasis") hasStasis = !0;
          else if (bid === "paperboy_ghost_return") hasPbGhost = !0;
          else if (bid === "untargetable" && !Q.summon?.tdMini) kt = Math.min(kt, 0.42);
        }
        if (hasStasis) kt = 1;
        else if (hasPbGhost) kt = Math.min(kt, 0.56);
      }
      D.stasisGold = Q.alive && hasStasis;
      D.pbGhost = Q.alive && hasPbGhost;
      const V = ut.time - (1 - N) * xo;
      let pandaEnterLift = 0,
        pandaEnterP = -1;
      if (Q.summon?.enterDur > 0 && Q.summon?.enterFrom) {
        const enterAge = V - (Q.summon.bornAt ?? V);
        const ep = Math.max(0, Math.min(1, enterAge / Q.summon.enterDur));
        if (ep < 1) {
          pandaEnterP = ep;
          const ef = Q.summon.enterFrom,
            moveT = Math.min(1, ep / 0.92),
            easeMove = 1 - Math.pow(1 - moveT, 1.45);
          D.x = ef.x + (J - ef.x) * easeMove;
          D.z = ef.y + (Z - ef.y) * easeMove;
          D.y = wadeY(n.terrain.heightAt(D.x, D.z));
          pandaEnterLift = Math.pow(1 - ep, 1.35) * 14.5 + Math.sin(ep * Math.PI) * 2.4;
          D.yaw = Math.PI / 2 - Math.atan2(Z - ef.y, J - ef.x);
          D.hasYaw = !0;
          D.pop = !0;
          kt = Rt ? 1 : 0;
          D.opacity = kt;
        } else if (enterAge < Q.summon.enterDur + 0.28) {
          pandaEnterP = 1 + (enterAge - Q.summon.enterDur) / 0.28;
        }
      }
      if (Q.kind === "hero" && !Q.alive) {
        const ft = V - Q.animStart,
          mgChase = Q.heroId === "magnet" && !!Q.h?._mgCorpse?.active;
        kt = Math.min(kt, mgChase ? 0.94 : ft < 2.2 ? 1 : 0);
      }
      D.targetOpacity = kt;
      const U = V - Q.lastHitTime;
      Q.lastHitTime !== D.flashSeen &&
        ((D.flashSeen = Q.lastHitTime),
        (Q.lastHitTime - D.flashStart >= YO || Q.lastHitTime < D.flashStart) &&
          (D.flashStart = Q.lastHitTime));
      const ht = V - D.flashStart,
        lt = ht >= 0 && ht < s4 && Q.alive ? (1 - ht / s4) ** 2 : 0;
      const tdFlashMul = Q.heroId === "thunderdragon" ? 0.1 : 1;
      ((D.flashBoost = lt * KO * tdFlashMul),
        (D.flash = lt * (f0[Q.kind] || (Q.kind === "monster" && Q.radius >= 1.2) ? QO : ZO) * tdFlashMul));
      const O = D.puppet.input,
        prevAnim = D.lastAnim,
        Y = Q.anim === "attack" && (Q.animStart !== D.lastStart || D.lastAnim !== "attack");
      (Y && (D.variant++, (D.special = !1)),
        (D.lastStart = Q.animStart),
        (D.lastAnim = Q.anim),
        (O.anim = Q.anim));
      const gt = Math.max(0, V - Q.animStart);
      // 卡丁车那套标准动作按"当前移速 / 基础移速"挑档位：
      //   被减速 → 行走（walk）    正常 → 小加速    提速 → 中加速 / 大加速
      // h.base 只有英雄有，小兵野怪算出来恒为 1，一律走小加速。
      const slowNow = Q.buffs.some((ft) => ft.id === "slow" && ft.value > 0) ? 1 : 0;
      let speedTier = 0;
      {
        // 基础移速在 rt.base 上（43-data-3.js 的属性重算写进去的），不是 h.base
        const base = Q.rt?.base?.moveSpeed ?? 0;
        const ratio = base > 0 ? Q.stats.moveSpeed / base : 1;
        speedTier = ratio >= 1.55 ? 2 : ratio >= 1.2 ? 1 : 0;
      }
      // 急停：从"走"切到"不动"那一刻开始计时，超过片长就不再播（由 animate 自己比时长）
      if (isTdUnit) D.stopT = -1;
      else if (Q.anim === "idle" && prevAnim === "move") D.stopT = 0;
      else if (D.stopT >= 0) D.stopT = D.stopT + $.dt > 1.5 ? -1 : D.stopT + $.dt;
      // 左拐 / 右拐：移动中航向转得够快就换成转向动作，进度跟着转的持续时间走。
      // 电光独龙（含大招小龙）由四节 IK 独立驱动转向，禁止 turnL/turnR 片段切入导致抖动。
      let turn = 0;
      if (!isTdUnit && Q.anim === "move" && Math.abs(D.yawRate) > 5) {
        turn = D.yawRate > 0 ? 1 : -1;
        if (D.turnSign !== turn) ((D.turnSign = turn), (D.turnT = 0));
        D.turnT += $.dt;
      } else ((D.turnSign = 0), (D.turnT = 0));
      if (
        ((O.t = gt),
        (O.p = Q.animDur > 0 ? Math.min(1, gt / Q.animDur) : 0),
        (O.hp = D.hp),
        (O.windup = D.windup),
        (O.deathT = -1),
        (O.variant = D.variant),
        (O.team = visT(D.team)),
        (O.mode = 0),
        // 身上挂着「血怒」= 这一斧是重斧，动画那边换成劈砍
        (O.passive = Q.kind === "hero" && Q.buffs.length > 0 && Q.buffs.some((ft) => ft.id === "chijin_ember") ? 1 : 0),
        (D.hitT = U >= 0 ? U : 99),
        (O.hitT = D.hitT),
        // 被减速就只走"行走"，加速档一律不用
        // 注意字段名不能叫 speed —— 下面 1706 行会用真实移速(m/s)覆盖 input.speed，那是步幅用的
        (O.slow = slowNow),
        (O.tier = slowNow ? 0 : speedTier),
        (O.turn = turn),
        (O.turnT = D.turnT),
        (O.stopT = D.stopT),
        D.spawnT >= 0)
      ) {
        const ft = D.def.spawnDur ?? 0;
        (D.spawnT >= ft || U < D.spawnT || !Q.alive) && (D.spawnT = -1);
      }
      O.spawnT = D.spawnT;
      if (Q.kind === "monster") {
        Y && (D.special = D.variant % 3 === 0);
        D.special && Q.anim === "attack" && (O.mode |= 1);
        Q.targetId >= 0 && (O.mode |= 2);
        D.monsterType = Q.monsterType || "";
        D.heroId = Q.heroId || "";
        const hDir = Q.lastHitDir ?? (Q.facing || 0) + Math.PI,
          hwx = Math.cos(hDir),
          hwz = Math.sin(hDir),
          cyH = Math.cos(D.yaw),
          syH = Math.sin(D.yaw);
        D.hitWx = hwx;
        D.hitWz = hwz;
        D.hitPow = Q.lastHitPow || 1;
        O.hitPow = D.hitPow;
        O.hitLocalX = cyH * hwx - syH * hwz;
        O.hitLocalZ = syH * hwx + cyH * hwz;
        O.clamFlee = Q.monsterType === "gold_clam" ? Q.clamFlee || 0 : 0;
        D.clamFlee = O.clamFlee;
        D.monDive = Q.monDive || 0;
      } else if (Q.kind === "tower" || Q.kind === "core") {
        Q.invulnerable && (O.mode |= 1);
        Q.targetId >= 0 && e.get(Q.targetId)?.kind === "hero" && (O.mode |= 2);
        const tgt = Q.targetId >= 0 ? e.get(Q.targetId) : null;
        let wantYaw = Math.PI / 2 - Q.facing,
          wantPitch = 0.15,
          locked = 0;
        if (tgt && tgt.alive) {
          const dx = tgt.x - D.x,
            dz = tgt.z - D.z,
            dist = Math.hypot(dx, dz);
          if (dist > 0.05) wantYaw = Math.atan2(dx, dz);
          const muzzleH = Q.kind === "tower" ? 5.6 : 4.2,
            tgtH = Math.min(tgt.height || 2, 3.4) * 0.45;
          wantPitch = Math.max(0.06, Math.min(0.42, Math.atan2(muzzleH - tgtH, Math.max(2.5, dist))));
          locked = 1;
        } else if (Q.targetId >= 0) {
          wantPitch = 0.2;
          locked = 1;
        } else if (Q.kind === "core") {
          wantYaw = V * 0.42 + (D.seed || 0) * 6.283;
          wantPitch = 0.14;
        } else {
          wantYaw = Math.PI / 2 - Q.facing + Math.sin(V * 0.58 + (D.seed || 0) * 6.283) * 0.5;
          wantPitch = 0.14;
        }
        if (!D.hasAim || D.fresh) {
          D.aimYaw = wantYaw;
          D.aimPitch = wantPitch;
          D.hasAim = !0;
        } else {
          let dYaw = wantYaw - D.aimYaw;
          dYaw -= Math.round(dYaw / (Math.PI * 2)) * Math.PI * 2;
          const rate = locked ? (Q.kind === "tower" ? 11.5 : 9) : 3.2,
            kAim = 1 - Math.exp(-rate * Math.min(0.1, $.dt));
          D.aimYaw += dYaw * kAim;
          D.aimPitch += (wantPitch - D.aimPitch) * kAim;
        }
        O.aimYaw = D.aimYaw;
        O.aimPitch = D.aimPitch;
        O.aimLocked = locked;
        if (Q.invulnerable && Q.alive) {
          D.shield = Math.min(1, D.shield + $.dt * 2.5);
          D.shieldBreak = -1;
        } else if (D.shield > 0) {
          D.shieldBreak = Math.max(0, D.shieldBreak) + $.dt / tB;
          D.shieldBreak >= 1 && ((D.shield = 0), (D.shieldBreak = -1));
        }
      }
      let xsPole = !1,
        xsLifted = !1,
        xsDigP = 0;
      D.grabId = -1;
      D.pbBindId = -1;
      let cowGiant = !1,
        mkEatP = 0,
        slPuddle = !1,
        slChargeP = 0,
        mgSpinOn = !1,
        mgPullOn = !1,
        mgUltP = -1,
        mgUltVictimP = -1;
      for (let ft = 0; ft < Q.buffs.length; ft++) {
        const _t = Q.buffs[ft];
        _t.id === "xuesong_lifted" && (xsLifted = !0);
        if (Q.kind === "hero") {
          Y &&
          ((_t.id === "panyue_passive" && _t.stacks >= 2) ||
            _t.id === "fengling_crit" ||
            _t.id === "chijin_ember" ||
            _t.id === "stone_passive" ||
            _t.id === "scallion_boost" ||
            _t.id === "paperboy_effigy_ready" ||
            _t.id === "maggot_aura" ||
            _t.id === "horseman_charge" ||
            (_t.id === "niumo_ult" &&
              (((Q.h?._nmExecUntil ?? 0) > V) ||
                !!e.get(Q.targetId)?.buffs?.some((bf) => bf.id === "niumo_flame" && bf.stacks > 0))))
            ? (D.special = !0)
            : _t.id === "panyue_bulwark"
              ? (O.mode |= 2)
              : _t.id === "xuesong_pole"
                ? ((O.mode |= 4), (xsPole = !0))
                : _t.id === "xuesong_scoop"
                  ? (O.mode |= 8)
                  : _t.id === "xuesong_dig"
                    ? ((O.mode |= 4096),
                      (xsDigP = Math.max(0, Math.min(1, 1 - _t.timeLeft / Math.max(0.1, _t.duration)))))
                    : _t.id === "xuesong_sand"
                      ? (O.mode |= 8192)
                      : _t.id === "stone_train"
                        ? (O.mode |= 16)
                        : _t.id === "stone_tether"
                          ? ((O.mode |= 32), (D.grabId = _t.value ?? -1))
                          : _t.id === "stone_corpse"
                            ? (O.mode |= 64)
                            : _t.id === "scallion_beam"
                              ? (O.mode |= 128)
                              : _t.id === "scallion_glide" && _t.stacks >= 40
                                ? (O.mode |= 256)
                                : _t.id === "paperboy_suona"
                                  ? (O.mode |= 512)
                                  : _t.id === "paperboy_bind"
                                    ? (D.pbBindId = _t.sourceId ?? -1)
                                    : _t.id === "maggot_spray"
                                    ? (O.mode |= 1024)
                                    : _t.id === "maggot_vacuum"
                                      ? (O.mode |= 2048)
                                      : _t.id === "horseman_kick_charge"
                                        ? (O.mode |= 16384)
                                        : _t.id === "horseman_trample"
                                          ? (O.mode |= 32768)
                                          : _t.id === "horseman_neigh_guard"
                                            ? (O.mode |= 65536)
                                            : _t.id === "horseman_dashing" || _t.id === "skeleton_s2_dash"
                                              ? (O.mode |= 131072)
                                              : _t.id === "cow_giant"
                                                ? ((O.mode |= 262144), (cowGiant = !0))
                                                : _t.id === "cow_squat"
                                                  ? (O.mode |= 524288)
                                                  : _t.id === "cow_flykick"
                                                    ? (O.mode |= 1048576)
                                                    : _t.id === "cow_stride"
                                                      ? (O.mode |= 2097152)
                                                      : _t.id === "cow_exhaust"
                                                        ? (O.mode |= 4194304)
                                                        : _t.id === "niumo_march" && (O.mode |= 8388608);
          _t.id === "monkey_ult" && ((O.mode |= 16777216), Y && (D.special = !0));
          _t.id === "monkey_stick_out" && (O.mode |= 33554432);
          _t.id === "monkey_eating" &&
            ((O.mode |= 67108864), (mkEatP = Math.max(0, Math.min(1, 1 - _t.timeLeft / Math.max(0.1, _t.duration)))));
          _t.id === "slime_puddle" && ((O.mode |= 134217728), (slPuddle = !0));
          _t.id === "slime_ball_charge" &&
            ((O.mode |= 268435456), (slChargeP = Math.max(0, Math.min(1, (_t.duration - _t.timeLeft) / Math.max(0.1, _t.duration)))));
          _t.id === "slime_ball_dash" && (O.mode |= 268435456);
          _t.id === "slime_wall_bounce" && (O.mode |= 536870912);
          _t.id === "slime_cling" && (O.mode |= 1073741824);
          _t.id === "magnet_s1_spin" && (mgSpinOn = !0);
          _t.id === "magnet_s2_pull" && (mgPullOn = !0);
          _t.id === "magnet_ult" &&
            (mgUltP = Math.max(0, Math.min(1, (_t.duration - _t.timeLeft) / Math.max(0.1, _t.duration))));
        }
        _t.id === "magnet_ult_victim" &&
          (mgUltVictimP = Math.max(0, Math.min(1, (_t.duration - _t.timeLeft) / Math.max(0.1, _t.duration))));
      }
      Q.kind === "hero" && D.special && Q.anim === "attack" && (O.mode |= 1);
      const colThrown = Q.buffs && Q.buffs.some((bf) => bf.id === "colossus_thrown");
      (xsLifted || mgUltVictimP >= 0 || colThrown) && (O.anim = "airborne");
      D.tumblePitch = colThrown ? Q.throwPitch || 0 : 0;
      D.tumbleRoll = colThrown ? Q.throwRoll || 0 : 0;
      D.tumblePivotY = colThrown ? Math.max(0.85, D.height * 0.48) : 0;
      if (Q.kind === "monster" && Q.monsterType === "star_colossus" && Q.throwGrabId >= 0) {
        D.grabId = Q.throwGrabId;
      }
      const dtPole = Math.min(0.1, Math.max(0.001, $.dt || 0.016));
      D.poleT = xsPole ? Math.min(1, (D.poleT ?? 0) + dtPole / 0.38) : Math.max(0, (D.poleT ?? 0) - dtPole / 0.22);
      D.giantT = cowGiant ? Math.min(1, (D.giantT ?? 0) + dtPole / 0.35) : Math.max(0, (D.giantT ?? 0) - dtPole / 0.35);
      D.slPuddleT = slPuddle ? Math.min(1, (D.slPuddleT ?? 0) + dtPole / 0.24) : Math.max(0, (D.slPuddleT ?? 0) - dtPole / 0.28);
      const poleEase = 1 - Math.pow(1 - D.poleT, 3),
        mgSpin = Q.heroId === "magnet" ? Q.h?._mgSpin : null,
        mgCorpseOn = Q.heroId === "magnet" && !Q.alive && !!Q.h?._mgCorpse?.active;
      let mgLift = 0;
      if (mgUltP >= 0) {
        // 0~1.5s(0~0.375) 原地升天出屏幕，1.5~3.72s(0.375~0.93) 悬停屏幕外，最后 0.28s 猛砸落地
        if (mgUltP < 0.375) {
          const u = mgUltP / 0.375;
          mgLift = 28 * u * u;
        } else if (mgUltP < 0.93) {
          mgLift = 28;
        } else {
          const u = (mgUltP - 0.93) / 0.07;
          mgLift = 28 * (1 - u * u);
        }
      } else if (mgUltVictimP >= 0) {
        const u = Math.min(1, mgUltVictimP / 0.25);
        mgLift = 24 * u * u;
      }
      let mgSpinRel = 0,
        mgSpinHot = !1,
        mgSpinT = 0;
      const mgSpinActive = !!(mgSpinOn && mgSpin?.active);
      if (mgSpinActive) {
        const dtSpin = Math.max(0, V - (mgSpin.startTime ?? V)),
          sweptSmooth = (mgSpin.angVel0 ?? 0.65) * dtSpin + 0.5 * (mgSpin.angAcc ?? 5.2) * dtSpin * dtSpin,
          smoothAng = (mgSpin.startAng ?? mgSpin.curAng) + sweptSmooth;
        mgSpin.smoothAng = smoothAng;
        mgSpin.smoothSwept = sweptSmooth;
        mgSpinRel = smoothAng - (Math.PI / 2 - D.yaw);
        mgSpinHot = sweptSmooth >= Math.PI;
        mgSpinT = dtSpin;
        O.turn = 0;
        O.stopT = -1;
      }
      ((O.digP = xsDigP),
        (O.poleP = poleEase),
        (O.stickBonus = Q.heroId === "monkey" ? (Q.h?.monkeyStickBonus ?? 0) : 0),
        (O.eatP = mkEatP),
        (O.slimePuddleT = D.slPuddleT),
        (O.slimeChargeP = slChargeP),
        (O.mgCorpse = mgCorpseOn),
        (O.mgSpinOn = mgSpinActive),
        (O.mgSpinRel = mgSpinRel),
        (O.mgSpinHot = mgSpinHot),
        (O.mgSpinT = mgSpinT),
        (O.mgPullOn = mgPullOn),
        (O.mgUltP = mgUltP),
        (D.mode = O.mode));
      if (Q.summon) {
        const sm = Q.summon,
          oc = Q.buffs.some((bf) => bf.id === "doll_overclock"),
          odBuf = Q.buffs.find((bf) => bf.id === "doll_mega_overdrive"),
          odStacks = odBuf ? odBuf.stacks : 0,
          lifeFrac = sm.maxLife > 0 ? Math.max(0, Math.min(1, (sm.expiresAt - V) / sm.maxLife)) : 1,
          detP = sm.detonateAt > 0 ? Math.max(0, Math.min(1, 1 - (sm.detonateAt - V) / 0.35)) : 0;
        O.wdWindup = lifeFrac;
        O.wdOverclock = oc;
        O.wdCharge = !!sm.charging;
        O.wdMega = !!sm.mega;
        O.wdOverdrive = odStacks;
        O.wdDetonate = detP;
        O.skelRemnant = sm.skelPart || null;
        O.skelState = 0;
        O.skelArmBuff = !1;
        O.skelInvuln = !1;
        O.skelMoving = !1;
        O.dbInMatch = !0;
        O.dbBallOnly = !!sm.dbBall;
        O.dbUltMode = !1;
        O.dbPushing = !1;
        O.dbBallTier = sm.dbTier ?? sm.dbSize ?? 1;
        O.dbBallRoll = sm.dbRoll ?? 0;
        O.dbBallMoving = !!sm.dbMoving;
        O.dbLeaping = !1;
        O.dbDigging = !1;
        O.dbMoving = !1;
        if (sm.dbBall) {
          const tgtSc = sm.dbTargetScale ?? 0.88;
          D.dbScaleSmooth = D.dbScaleSmooth == null ? tgtSc : D.dbScaleSmooth + (tgtSc - D.dbScaleSmooth) * (1 - Math.exp(-7.5 * Math.min(0.1, dtPole || 0.016)));
          O.dbBallScale = D.dbScaleSmooth;
        } else {
          O.dbBallScale = 1;
        }
        D.tdAlpha = N;
        D.tdSegs = sm.tdMini ? Q.tdSegs || null : null;
        D.tdMini = !!sm.tdMini;
        O.tdSegs = sm.tdMini ? Q.tdSegs || null : null;
        O.tdMini = !!sm.tdMini;
        O.tdAlpha = N;
        O.tdDt = dtPole;
        O.tdUnitX = J;
        O.tdUnitZ = Z;
        O.tdUnitYaw = D.yaw;
        O.tdUnitScale = D.scale * (1 + 0.42 * (D.giantT ?? 0)) * (D.scaleMul ?? 1);
        O.tdBurrowed = !!sm.tdMini;
        O.tdShock = !!sm.tdMini;
        D.tdExtraR = sm.tdMini ? 3.5 : 0;
        const swallowed = Q.buffs && Q.buffs.some((bf) => bf.id === "dungbeetle_swallowed");
        const wardGrowthMul = sm.isWard
          ? (() => {
              const p = Math.max(0, Math.min(1, (sm.wardAge || 0) / Math.max(0.1, sm.wardGrowDur || 3)));
              return 0.16 + 1.02 * (1 - (1 - p) * (1 - p));
            })()
          : 1;
        const targetMul = swallowed
          ? 0.52
          : sm.isWard
            ? wardGrowthMul
            : sm.skelPart
              ? sm.scale ?? 0.96
              : sm.dbBall || sm.tdMini
                ? 1
                : (oc ? 1.15 : 1) * (1 + 0.03 * odStacks) * (1 + 0.16 * detP);
        D.scaleMul =
          D.scaleMul == null && sm.isWard
            ? wardGrowthMul
            : (D.scaleMul ?? 1) + (targetMul - (D.scaleMul ?? 1)) * Math.min(1, dtPole * 10);
        O.pandaEnterP = pandaEnterP;
        D.simSummon = sm;
        if (sm.renderHeroId) {
          const _srs = HERO_RENDER_SYNC.get(sm.renderHeroId);
          if (_srs) _srs(Q, D, O, dtPole);
        }
      } else {
        D.simSummon = null;
        O.pandaEnterP = -1;
        O.skelRemnant = null;
        O.dbInMatch = !0;
        O.dbBallOnly = !1;
        D.tdAlpha = N;
        D.tdSegs = null;
        D.tdMini = !1;
        O.tdSegs = null;
        O.tdAlpha = N;
        O.tdBurrowed = !1;
        O.tdShock = !1;
        D.tdExtraR = Q.heroId === "thunderdragon" ? 8.5 : 0;
        if (Q.heroId === "skeleton") {
          O.skelState = Q.skel ? Q.skel.state : 0;
          O.skelArmBuff = Q.buffs.some((bf) => bf.id === "skeleton_arm_buff");
          O.skelInvuln = Q.buffs.some((bf) => bf.id === "skeleton_invuln");
          O.skelMoving = Q.anim === "move" || Q.anim === "run" || Math.hypot(Q.pos.x - Q.prevPos.x, Q.pos.y - Q.prevPos.y) > 0.01;
          D.ghostTint = "skel";
        } else {
          O.skelState = 0;
          O.skelArmBuff = !1;
          O.skelInvuln = !1;
          O.skelMoving = !1;
          D.ghostTint = Q.heroId === "paperboy" ? "skel" : "fire";
        }
        if (Q.heroId === "dungbeetle") {
          const szBuf = Q.buffs.find((bf) => bf.id === "dungbeetle_ball_size"),
            inUlt = Q.buffs.some((bf) => bf.id === "dungbeetle_ult"),
            pushing = Q.buffs.some((bf) => bf.id === "dungbeetle_pushing"),
            digging = Q.buffs.some((bf) => bf.id === "dungbeetle_dig"),
            ultSt = Q.h?._dbUlt,
            stepMoved = Math.hypot(Q.pos.x - Q.prevPos.x, Q.pos.y - Q.prevPos.y),
            pb = pushing ? D.dbPerchBlend || 0 : 0,
            turningPush = pushing && pb < 0.05 && Math.abs(D.yawRate || 0) > 0.25,
            movingNow = Q.anim === "move" || Q.anim === "run" || stepMoved > 0.01 || turningPush;
          D.dbMoveMix = (D.dbMoveMix ?? 0) + ((movingNow ? 1 : 0) - (D.dbMoveMix ?? 0)) * (1 - Math.exp(-10 * dtPole));
          const phaseInc = stepMoved > 0.004 ? stepMoved * 2.55 : turningPush ? Math.abs(D.yawRate) * dtPole * 3.2 : movingNow ? dtPole * 9.5 : 0;
          D.dbStridePhase = ((D.dbStridePhase ?? 0) + phaseInc) % (Math.PI * 200);
          D.dbPoseTag = (pushing ? 1 : 0) + (digging ? 2 : 0) + (inUlt ? 4 : 0) + (Q.anim === "leap" ? 8 : 0);
          O.dbPushing = pushing;
          O.dbPerched = pushing && pb > 0.5;
          O.dbPerchBlend = pb;
          O.dbLiftRaw = pushing ? D.dbLiftRaw || 0 : 0;
          O.dbRearRaw = pushing ? D.dbRearRaw || 0 : 0;
          O.dbMoveMix = D.dbMoveMix || 0;
          O.dbStridePhase = D.dbStridePhase || 0;
          O.dbDigging = digging;
          O.dbUltMode = inUlt;
          O.dbLeaping = Q.anim === "leap";
          O.dbMoving = movingNow;
          O.dbBallTier = inUlt && ultSt ? ultSt.tier : szBuf ? szBuf.stacks : 0;
          O.dbBallRoll = inUlt && ultSt ? ultSt.roll : 0;
          O.dbBallMoving = inUlt && movingNow;
          const tgtSc = inUlt && ultSt ? ultSt.ballScale : pushing ? (Q.h?._dbPushScale || 0.88) : 1.0;
          D.dbScaleSmooth = D.dbScaleSmooth == null ? tgtSc : D.dbScaleSmooth + (tgtSc - D.dbScaleSmooth) * (1 - Math.exp(-8.5 * Math.min(0.1, dtPole || 0.016)));
          O.dbBallScale = D.dbScaleSmooth;
        } else {
          D.dbPoseTag = 0;
          O.dbPushing = !1;
          O.dbPerched = !1;
          O.dbPerchBlend = 0;
          O.dbLiftRaw = 0;
          O.dbRearRaw = 0;
          O.dbMoveMix = 0;
          O.dbStridePhase = 0;
          O.dbDigging = !1;
          O.dbUltMode = !1;
          O.dbLeaping = !1;
          O.dbMoving = !1;
          O.dbBallTier = 0;
          O.dbBallRoll = 0;
          O.dbBallMoving = !1;
          O.dbBallScale = 1;
        }
        if (Q.heroId === "bighead") {
          const heS1 = Q.buffs.find((bf) => bf.id === "bighead_he_s1"),
            heUlt = Q.buffs.find((bf) => bf.id === "bighead_he_ult"),
            heatBf = Q.buffs.find((bf) => bf.id === "bighead_heat");
          O.bhHeat = heatBf ? heatBf.stacks : 0;
          O.bhRapid = Q.buffs.some((bf) => bf.id === "bighead_rapid");
          O.bhRecoil = Q.h?._bhSpitRecoil || 0;
          if (heUlt) {
            O.bhHeMode = 2;
            O.bhHeProg = Math.max(0, Math.min(1, 1 - heUlt.timeLeft / Math.max(0.1, heUlt.duration || 0.7)));
          } else if (heS1) {
            O.bhHeMode = 1;
            O.bhHeProg = Math.max(0, Math.min(1, 1 - heS1.timeLeft / Math.max(0.1, heS1.duration || 0.5)));
          } else {
            O.bhHeMode = 0;
            O.bhHeProg = 0;
          }
        } else {
          O.bhHeat = 0;
          O.bhRapid = !1;
          O.bhRecoil = 0;
          O.bhHeMode = 0;
          O.bhHeProg = 0;
        }
        const _rs = HERO_RENDER_SYNC.get(Q.heroId);
        if (_rs) _rs(Q, D, O, dtPole);
        D.mode = O.mode;
        D.scaleMul = Q.buffs && Q.buffs.some((bf) => bf.id === "dungbeetle_swallowed") ? 0.52 : 1;
      }
      // 穿山甲打洞视觉：钻地3秒逐渐下沉并堆起土堆；钻地后完全藏入小土堆（不可攻击），最后2秒土堆剧烈抖动提示憋不住气即将钻出
      if (Q.kind === "monster" && Q.monsterType === "mossback") {
        const mb = Q.monBurrow || 0,
          mp0 = Q.monBurrowP || 0;
        if (mb === 1) {
          D.y -= Math.pow(mp0, 1.3) * 1.15;
          D.yaw += Math.sin(g * 26) * 0.12;
          let mObj = burrowMounds.get(Q.id);
          if (!mObj) {
            const lk = sh();
            lk.opacity = 1;
            lk.xrayAmount = 0;
            lk.glow = 0;
            mObj = { puppet: new of(dirtMoundDef, (Q.id % 17) * 0.19), batch: G(dirtMoundDef), look: lk };
            burrowMounds.set(Q.id, mObj);
          }
          mObj.seen = !0;
          mObj.x = D.x;
          mObj.y = Math.max(0, gh);
          mObj.z = D.z;
          mObj.scale = 0.38 + mp0 * 0.72;
          mObj.shake = 0.55;
        } else if (mb === 2) {
          D.y -= 2.45;
          D.targetOpacity = 0;
          let mObj = burrowMounds.get(Q.id);
          if (!mObj) {
            const lk = sh();
            lk.opacity = 1;
            lk.xrayAmount = 0;
            lk.glow = 0;
            mObj = { puppet: new of(dirtMoundDef, (Q.id % 17) * 0.19), batch: G(dirtMoundDef), look: lk };
            burrowMounds.set(Q.id, mObj);
          }
          mObj.seen = !0;
          mObj.x = D.x;
          mObj.y = Math.max(0, gh);
          mObj.z = D.z;
          mObj.scale = 1.08;
          mObj.shake = mp0 < 0.2 ? (0.2 - mp0) / 0.2 : 0.08;
        }
      }
      // 苍蝇蛋孵化视觉：苍蝇队长挨打后4秒内蛋体膨胀摇晃并泛暖橘脉动光晕
      if (Q.kind === "monster" && Q.monsterType === "fly_egg") {
        if (Q.monHatch > 0) {
          const hp0 = Q.monHatch;
          D.scaleMul = 1 + hp0 * 0.34 + Math.sin(g * (10 + hp0 * 22)) * 0.075 * hp0;
          D.yaw += Math.sin(g * (14 + hp0 * 18)) * 0.24 * hp0;
          D.tintColor.setRGB(1.0, 0.55, 0.18);
          D.tintAmount = 0.18 + 0.42 * hp0 * (0.55 + 0.45 * Math.sin(g * (12 + hp0 * 18)));
        } else {
          D.tintAmount = 0;
        }
      }
      // 金钱贝贝视觉：使用编辑器原生游动动画，接近中路石桥底时顺滑潜水半隐入河水
      if (Q.kind === "monster" && Q.monsterType === "gold_clam") {
        const dv = Q.monDive || 0;
        if (dv > 0.01) {
          D.y -= dv * 1.48;
        }
        if (dv > 0.15) {
          D.targetOpacity = Math.max(0.06, 1 - dv * 0.94);
        }
        const shine = Math.min(0.24, 0.05 + ((Q.goldCoins || 1) - 1) * 0.025);
        D.tintColor.setRGB(1.0, 0.88, 0.36);
        D.tintAmount = shine * (0.65 + 0.35 * Math.sin(g * 4.2));
      }
      let pbGhostLift = 0;
      if (D.pbGhost && Q.heroId === "paperboy" && Q.h?._pbGhost?.active) {
        const gh = Q.h._pbGhost,
          riseDur = gh.riseDur || 2.0,
          flyDur = gh.flyDur || 0.45;
        if (gh.elapsed < riseDur) {
          const u = Math.max(0, Math.min(1, gh.elapsed / riseDur)),
            ease = 1 - Math.pow(1 - u, 2.2);
          pbGhostLift = 0.18 + ease * 1.92 + Math.sin(g * 5.4) * 0.14;
          D.targetOpacity = 0.42 + 0.14 * Math.sin(g * 6.8);
          D.pbGhostFly = !1;
        } else {
          const fp = Math.max(0, Math.min(1, (gh.elapsed - riseDur) / flyDur));
          pbGhostLift = 2.1 + Math.sin(fp * Math.PI) * 2.15;
          D.targetOpacity = 0.62;
          D.pbGhostFly = !0;
          D.mode |= 131072;
        }
      } else {
        D.pbGhostFly = !1;
      }
      pandaEnterLift > 0.001
        ? (D.lift = pandaEnterLift)
        : pbGhostLift > 0.001
          ? (D.lift = pbGhostLift)        : mgLift > 0.001
          ? (D.lift = mgLift)
          : D.poleT > 0.001
            ? (D.lift = 2.65 * poleEase)
            : xsLifted
              ? (D.lift = 2.45)
              : Q.jumpZ > 0.01
                ? (D.lift = Q.jumpZ)
                : Q.anim === "leap"
                  ? (D.lift = 4 * 3.4 * O.p * (1 - O.p))
                  : Q.anim === "airborne"
                    ? (D.lift = 4 * Math.min(2.2, Math.max(0.8, Q.animDur * 1.7)) * O.p * (1 - O.p))
                    : (D.lift = 0);
    },
    st = (D) => {
      if (D.simSummon?._expiredExit) {
        D.pandaDriveExit = !0;
        D.deathDur = 0.72;
        D.ring = -1;
        D.targetOpacity = 1;
      } else {
        D.pandaDriveExit = !1;
      }
      ((D.dying = 0), (D.alive = !1), D.kind === "tower" && D.team !== 2 && et(D.x, D.z, D.team, 0));
    },
    tt = (D, Q) => {
      const $ = Q.dt,
        ut = D.targetOpacity - D.opacity;
      (D.pop ? (D.opacity = D.targetOpacity) : (D.opacity += ut * (1 - Math.exp(-(ut > 0 ? 9 : 6) * $))),
        (D.pop = !1),
        Math.abs(D.targetOpacity - D.opacity) < 0.01 && (D.opacity = D.targetOpacity));
      const N = D.x - D.sx,
        J = D.z - D.sz,
        Z = Math.hypot(N, J);
      if (
        ((D.sx = D.x),
        (D.sz = D.z),
        Z < 3 &&
          $ > 0 &&
          ((D.stride = (D.stride + Z / (D.def.stride * D.scale)) % 1),
          (D.speed += (Z / $ - D.speed) * Math.min(1, $ * 12))),
        D.spawnT >= 0 && (D.spawnT += $),
        D.opacity <= 0.01 || !nt(D.x, D.z, D.radius + (D.tdExtraR || 0), D.height + D.lift))
      ) {
        ((D.culled = !0), (D.fresh = !1));
        return;
      }
      const ot = D.puppet.input;
      // ?dbg=1 时把 puppet 的输入对象本身挂到表上。动作档位（走/小加速/中加速/行走）是纯渲染逻辑，
      // 从 state 里看不出来，herocheck 就靠这张表验。存的是活对象，读的时候拿到的就是当前帧的值。
      if (ANIM_DBG) ((ot.modelKey = D.def && D.def.key), ANIM_DBG.set(D.unitId, ot));
      if (D.grabId >= 0) {
        const gtgt = e.get(D.grabId);
        if (gtgt && gtgt.alive) {
          const sc = Math.max(0.01, D.scale),
            cy = Math.cos(D.yaw),
            sy = Math.sin(D.yaw),
            dx = gtgt.x - D.x,
            dy = gtgt.y + gtgt.lift + Math.min(1.5, Math.max(0.85, gtgt.height * 0.45)) - (D.y + D.lift),
            dz = gtgt.z - D.z;
          ((ot.grabOn = !0),
            (ot.grabX = (cy * dx - sy * dz) / sc),
            (ot.grabY = dy / sc),
            (ot.grabZ = (sy * dx + cy * dz) / sc));
        } else ot.grabOn = !1;
      } else ot.grabOn = !1;
      const isHitShakeMon = D.kind === "monster" && (D.monsterType === "gold_clam" || D.monsterType === "abyss_drake");
      let renderTime = g,
        shakeX = 0,
        shakeY = 0,
        shakeZ = 0;
      if (isHitShakeMon && D.alive && D.dying < 0) {
        // 卡肉顿挫：受击前 48ms 瞬间定帧，叠加高频衰减的模型晃动与受击方向微退
        if (D.hitT >= 0 && D.hitT < 0.06 && D.hitStopSeen !== D.flashSeen) {
          D.hitStopSeen = D.flashSeen;
          D.hitFreezeLeft = 0.048;
          D.hitFreezeTime = g;
        }
        if (D.hitFreezeLeft > 0) {
          D.hitFreezeLeft = Math.max(0, D.hitFreezeLeft - $);
          renderTime = D.hitFreezeTime ?? g;
        }
        if (D.hitT >= 0 && D.hitT < 0.24) {
          const ht = D.hitT,
            uHit = ht / 0.24,
            env = Math.exp(-ht * 14.5) * (1 - uHit * uHit) * (D.hitPow || 1),
            amp = D.monsterType === "abyss_drake" ? 0.34 : 0.25,
            knock = (ht < 0.048 ? 1 : Math.cos((ht - 0.048) * 62)) * amp * env,
            jitter = Math.sin(ht * 92 + (D.id || 0)) * amp * 0.65 * env,
            wx = D.hitWx || 0,
            wz = D.hitWz || 1;
          shakeX = wx * knock - wz * jitter;
          shakeZ = wz * knock + wx * jitter;
          shakeY = -Math.abs(env) * (D.monsterType === "gold_clam" ? 0.08 : 0.05);
        }
      }
      if (D.stasisGold && D.alive && D.dying < 0) {
        if (D.stasisFreezeTime == null) D.stasisFreezeTime = g;
        renderTime = D.stasisFreezeTime;
      } else {
        D.stasisFreezeTime = null;
      }
      ((ot.time = renderTime),
        (ot.stride = D.stride),
        (ot.speed = D.speed),
        D.dying >= 0 &&
          (D.pandaDriveExit
            ? (() => {
                const vExit = 15 + 26 * Math.min(1, D.dying / 0.35);
                D.x += Math.sin(D.yaw) * vExit * $;
                D.z += Math.cos(D.yaw) * vExit * $;
                D.y = wadeY(n.terrain.heightAt(D.x, D.z));
                D.lift = 0;
                D._pdWheelAng = ((D._pdWheelAng ?? 0) + vExit * 2.85 * $) % (Math.PI * 200);
                ot.anim = "move";
                ot.t = g;
                ot.p = 0;
                ot.hp = 1;
                ot.spawnT = -1;
                ot.hitT = 99;
                ot.pandaEnterP = -1;
                ot.pandaS2 = !1;
                ot.pandaDual = !1;
                ot.pandaAtkDual = !1;
                ot.pandaS1 = !1;
                ot.pandaAtkS1 = !1;
                ot.pandaWhistleP = 0;
                ot.pandaMoveMix = 1;
                ot.pandaWheelAng = D._pdWheelAng;
                ot.pandaSteer = 0;
                ot.pandaWheelie = Math.min(1, D.dying / 0.16) * 0.92;
                ot.pandaS1Mix = 0;
                ot.pandaDualMix = 0;
              })()
            : ((ot.anim = "dead"),
              (ot.t = D.dying),
              (ot.p = Number.isFinite(D.deathDur) ? Math.min(1, D.dying / D.deathDur) : Math.min(1, D.dying / 3)),
              (ot.deathT = D.dying),
              (ot.hp = 0),
              (ot.spawnT = -1),
              (ot.hitT = 99))),
        (D.culled || D.fresh) && D.puppet.snap(),
        (D.culled = !1),
        (D.fresh = !1),
        D.puppet.update(
          D.lastStart + D.mode * 1e-4 + (ot.spawnT >= 0 ? 5e-4 : 0) + (D.dbPoseTag || 0) * 1e-3,
          $,
          D.x + shakeX,
          D.y + D.lift + shakeY,
          D.z + shakeZ,
          D.yaw,
          D.scale * (1 + 0.42 * (D.giantT ?? 0)) * (D.scaleMul ?? 1),
          D.tumblePitch || 0,
          D.tumbleRoll || 0,
          D.tumblePivotY || 0,
        ));
      // 金钱贝贝挨打惊慌逃跑时，从左右哭眼实时飙出漫画感 3D 泪珠流
      if (
        D.kind === "monster" &&
        D.monsterType === "gold_clam" &&
        D.alive &&
        D.dying < 0 &&
        D.clamFlee > 0.04 &&
        (D.monDive || 0) < 0.35
      ) {
        const sk = D.puppet.skeleton,
          hasEyes = sk && sk.rig && sk.rig.count > 31,
          cy = Math.cos(D.yaw),
          sy = Math.sin(D.yaw),
          // 角色本地 +Z(前) = (sy, 0, cy)，本地 +X(左) = (cy, 0, -sy)
          fwdX = sy,
          fwdZ = cy,
          leftX = cy,
          leftZ = -sy;
        if (hasEyes) {
          sk.point(27, -0.02, 0.02, 0.07, _tearEyeR);
          sk.point(31, 0.02, 0.02, 0.07, _tearEyeL);
        } else {
          _tearEyeR.set(D.x - leftX * 0.22 + fwdX * 0.36, D.y + 0.72, D.z - leftZ * 0.22 + fwdZ * 0.36);
          _tearEyeL.set(D.x + leftX * 0.22 + fwdX * 0.36, D.y + 0.72, D.z + leftZ * 0.22 + fwdZ * 0.36);
        }
        const spawnTearPair = (burst) => {
          for (let side = -1; side <= 1; side += 2) {
            if (clamTears.length >= TEAR_MAX) break;
            const ep = side < 0 ? _tearEyeR : _tearEyeL,
              rnd1 = ((Math.sin(g * 73.1 + side * 19.7 + clamTears.length * 11.3) + 1) * 0.5),
              rnd2 = ((Math.cos(g * 51.9 + side * 31.3 + clamTears.length * 7.1) + 1) * 0.5),
              outSpd = (burst ? 3.2 : 2.35) + rnd1 * 1.45,
              backSpd = (burst ? 1.85 : 1.55) + rnd2 * 1.35,
              upSpd = (burst ? 3.45 : 2.45) + rnd1 * 1.35;
            clamTears.push({
              x: ep.x,
              y: ep.y,
              z: ep.z,
              vx: leftX * side * outSpd - fwdX * backSpd,
              vy: upSpd,
              vz: leftZ * side * outSpd - fwdZ * backSpd,
              age: 0,
              dur: burst ? 0.68 : 0.56,
              sc: (burst ? 1.28 : 0.92) + rnd2 * 0.34,
            });
          }
        };
        if (D.hitT >= 0 && D.hitT < 0.12 && D.tearBurstSeen !== D.flashSeen) {
          D.tearBurstSeen = D.flashSeen;
          spawnTearPair(!0);
          spawnTearPair(!0);
        }
        D.tearAcc = (D.tearAcc || 0) + $;
        if (D.tearAcc >= 0.048) {
          D.tearAcc = 0;
          spawnTearPair(!1);
        }
      }
      const j = D.look,
        at = D.puppet.output;
      ((j.opacity = D.opacity), (j.flash = D.flash), (j.glow = at.glow));
      const Rt = 1 + D.flashBoost;
      (j.body.copy(D.kind === "minion" && !D.isSummon && visT(D.team) === 1 ? R.redIron : JO).multiplyScalar(Rt),
        j.team.copy(P(D.team)).multiplyScalar(Rt));
      let kt = D.tintAmount,
        V = D.tintColor;
      if (D.pulseLeft > 0) {
        D.pulseLeft -= $;
        const lt = D.pulseLeft > 0 ? D.pulseAmount * (D.pulseLeft / D.pulseDur) : 0;
        lt > kt && ((kt = lt), (V = D.pulseColor));
      }
      at.tint > kt
        ? (j.tint.setHex(at.tintColor), (j.tintAmount = at.tint))
        : (j.tint.copy(V), (j.tintAmount = kt));
      let U = 0;
      const ht =
        D.alive && D.dying < 0 && D.team !== 2 && (D.kind === "hero" || D.kind === "minion") ? (_[D.team] || 0) : 0;
      if (D.stasisGold && D.alive && D.dying < 0) {
        // 金身水桶（凝滞）：整个人化为纯粹亮金雕像并带流光金边
        const gp = 0.9 + 0.1 * Math.sin(g * 7.2);
        j.body.setRGB(1.26 * gp, 1.04 * gp, 0.44 * gp);
        j.team.setRGB(1.3 * gp, 0.98 * gp, 0.24 * gp);
        j.tint.setRGB(1.0, 0.78, 0.14);
        j.tintAmount = 0.96;
        j.glow = Math.max(j.glow, 1.42);
        U = Math.max(U, 0.88 + 0.12 * Math.sin(g * 7.2));
      } else if (D.pbGhost && D.alive && D.dying < 0) {
        // 纸札人鬼魂离体：半透明青白幽魂泛灵光，2 秒后凌空飞回替身
        const gp = 0.88 + 0.12 * Math.sin(g * 6.5);
        j.body.setRGB(0.62 * gp, 1.18 * gp, 1.12 * gp);
        j.team.setRGB(0.55 * gp, 1.24 * gp, 1.14 * gp);
        j.tint.setRGB(0.45, 0.96, 0.88);
        j.tintAmount = 0.76;
        j.glow = Math.max(j.glow, 1.55);
        U = Math.max(U, 0.92);
      }
      // 纸札人吹唢呐时，严格沿「嘴巴(105) -> 左右手心(54/70)中点」连线渲染传统 3D 唢呐
      if (D.kind === "hero" && D.heroId === "paperboy") {
        const sp = getSuonaProp(D.id),
          curAnim = D.puppet?.input?.anim || D.lastAnim,
          blowingQ = !!(D.mode & 512) || curAnim === "cast_s1",
          blowingAtk = curAnim === "attack" || curAnim === "attack2",
          wantSuona = D.alive && D.dying < 0 && !D.pbGhost && D.opacity > 0.12 && (blowingQ || blowingAtk);
        sp.seen = !0;
        sp.blend += ((wantSuona ? 1 : 0) - sp.blend) * (1 - Math.exp(-(wantSuona ? 36 : 16) * $));
        if (sp.blend > 0.03) {
          const sk = D.puppet.skeleton,
            hasBone = sk && sk.rig && sk.rig.count > 105;
          if (hasBone) {
            sk.point(105, 0, 0, 0, _suoP0);
            sk.point(105, 0, 0, 0.5, _suoP1);
            sk.point(54, 0, 0, 0, _suoHandL);
            sk.point(70, 0, 0, 0, _suoHandR);
            const boneScale = _suoP1.distanceTo(_suoP0) * 2;
            _suoMid.addVectors(_suoHandL, _suoHandR).multiplyScalar(0.5);
            _suoZ.subVectors(_suoMid, _suoP0);
            const dMid = _suoZ.length();
            if (boneScale > 0.01 && dMid > 0.04) {
              _suoZ.multiplyScalar(1 / dMid);
              // 以世界竖直向上为参考构造稳定正交基
              if (Math.abs(_suoZ.y) < 0.96) _suoX.set(_suoZ.z, 0, -_suoZ.x).normalize();
              else _suoX.set(1, 0, 0);
              _suoY.crossVectors(_suoZ, _suoX).normalize();
              const ratio = Math.max(0.88, Math.min(1.22, dMid / Math.max(0.01, boneScale * 0.235))),
                sc = boneScale * ratio * sp.blend,
                me = _suoMat.elements;
              me[0] = _suoX.x * sc;
              me[1] = _suoX.y * sc;
              me[2] = _suoX.z * sc;
              me[3] = 0;
              me[4] = _suoY.x * sc;
              me[5] = _suoY.y * sc;
              me[6] = _suoY.z * sc;
              me[7] = 0;
              me[8] = _suoZ.x * sc;
              me[9] = _suoZ.y * sc;
              me[10] = _suoZ.z * sc;
              me[11] = 0;
              me[12] = _suoP0.x;
              me[13] = _suoP0.y;
              me[14] = _suoP0.z;
              me[15] = 1;
              sp.group.matrixAutoUpdate = !1;
              sp.group.matrix.copy(_suoMat);
              sp.group.matrixWorldNeedsUpdate = !0;
              sp.group.visible = !0;
            }
          }
        } else {
          sp.group.visible = !1;
        }
      }
      // 轮椅大圣大招期间，掏出右手金箍棒（骨 223）时附着流光金辉光鞘与两端金光晕
      if (D.kind === "hero" && D.heroId === "monkey") {
        const curAnim = D.puppet?.input?.anim || D.lastAnim,
          inUlt = !!(D.mode & 16777216) || curAnim === "cast_ult",
          sk = D.puppet.skeleton,
          hasBone = sk && sk.rig && sk.rig.count > 223;
        if (inUlt && hasBone && D.alive && D.dying < 0 && D.opacity > 0.12) {
          sk.point(223, 0, -0.26, 0, _mkP0);
          sk.point(223, 0, 1.38, 0, _mkP1);
          _mkY.subVectors(_mkP1, _mkP0);
          const stickLen = _mkY.length();
          if (stickLen > 0.16) {
            const mp = getMkStickProp(D.id);
            mp.seen = !0;
            _mkY.multiplyScalar(1 / stickLen);
            if (Math.abs(_mkY.y) < 0.96) _mkX.set(_mkY.z, 0, -_mkY.x).normalize();
            else _mkX.set(1, 0, 0);
            _mkZ.crossVectors(_mkX, _mkY).normalize();
            const radSc = Math.max(0.18, Math.hypot(sk.ws[223 * 3], sk.ws[223 * 3 + 2]) * 0.7071),
              pulse = 1 + 0.1 * Math.sin(g * 14),
              r = radSc * pulse,
              me = _mkMat.elements;
            me[0] = _mkX.x * r;
            me[1] = _mkX.y * r;
            me[2] = _mkX.z * r;
            me[3] = 0;
            me[4] = _mkY.x * stickLen;
            me[5] = _mkY.y * stickLen;
            me[6] = _mkY.z * stickLen;
            me[7] = 0;
            me[8] = _mkZ.x * r;
            me[9] = _mkZ.y * r;
            me[10] = _mkZ.z * r;
            me[11] = 0;
            me[12] = _mkP0.x;
            me[13] = _mkP0.y;
            me[14] = _mkP0.z;
            me[15] = 1;
            const capY = Math.min(0.24, Math.max(0.04, (radSc * 0.22) / stickLen));
            mp.capA.scale.set(1.05, capY, 1.05);
            mp.capB.scale.set(1.12, capY * 1.1, 1.12);
            mp.group.matrixAutoUpdate = !1;
            mp.group.matrix.copy(_mkMat);
            mp.group.matrixWorldNeedsUpdate = !0;
            mp.group.visible = !0;
          }
        }
      }
      if (
        (ht > 0 &&
          ((U = ht < 5 ? 0.3 + 0.22 * Math.cos(g * 9) : 0.52), D.kind === "minion" && (j.glow *= 1.3)),
        D.rimLeft > 0 &&
          ((D.rimLeft -= $), D.rimLeft > 0 && (U = Math.max(U, Math.min(1, (D.rimLeft / D.rimDur) * 3)))),
        (j.rim = U),
        (j.xrayAmount = D.alive && D.dying < 0 && D.spawnT < 0 ? 1 : 0),
        j.xray.copy(D.isPlayer ? R.xSelf : D.team === 2 ? R.xNeutral : D.team === I ? R.xAlly : R.xEnemy),
        D.dying >= 0 && Number.isFinite(D.deathDur))
      ) {
        const lt = D.deathDur - D.dying;
        const fadeSpan = D.pandaDriveExit ? 0.24 : 0.4;
        lt < fadeSpan && (j.opacity = Math.max(0, D.opacity * (lt / fadeSpan)));
      }
      const loadK = Q.loadScale ?? 1,
        lowTier = m === "low" || m === "eco" || m === "potato";
      if ((D.batch.push(D.puppet.skeleton, j), y++, (D.mode & 131072) && D.alive && D.dying < 0 && D.opacity > 0.15)) {
        const isSkelG = D.ghostTint === "skel",
          isKgG = D.ghostTint === "kangaroo",
          ghostCap = lowTier || loadK < 0.72 ? 10 : 18,
          ghostStep = (isSkelG ? 0.024 : isKgG ? 0.026 : 0.032) * (loadK < 0.72 || lowTier ? 1.85 : 1);
        D.ghostAcc = (D.ghostAcc ?? 0.04) + $;
        if (D.ghostAcc >= ghostStep && ghosts.length < ghostCap) {
          D.ghostAcc = 0;
          const packed = new Float32Array(D.batch.bones * 16);
          D.puppet.skeleton.pack(packed, 0);
          const gl = sh();
          gl.body.copy(j.body);
          gl.team.copy(j.team);
          const kgAlt = isKgG && ((D._kgGhostSeq = ((D._kgGhostSeq || 0) + 1) & 1) === 1);
          gl.tint.setHex(isSkelG ? 0x6cf2d6 : isKgG ? (kgAlt ? 0xffbe3b : 0x52dcff) : 0xff381c);
          gl.tintAmount = 0.86;
          gl.xrayAmount = 0;
          ghosts.push({
            batch: D.batch,
            skel: {
              pack(out, off) {
                out.set(packed, off);
              },
            },
            look: gl,
            tintMode: isSkelG ? "skel" : isKgG ? "kangaroo" : "fire",
            alt: kgAlt,
            age: 0,
            dur: isSkelG ? 0.44 : isKgG ? 0.38 : 0.34,
            x: D.x,
            z: D.z,
            radius: D.radius,
            height: D.height,
          });
        }
      } else {
        D.ghostAcc = 0.04;
      }
      // 已彻底移除防御塔与主水晶的护盾屏障特效（仅保留机制无敌）
      if (!f0[D.kind] && D.dying < 0) {
        const inWat = n.terrain.inWater(D.x, D.z);
        const rippleCap = loadK < 0.72 ? 28 : lowTier ? 44 : 96;
        if (inWat && D.alive && D.lift < 0.16 && D.opacity > 0.15) {
          // 涉水移动时在水面激起轻柔细密的水波涟漪，站立时偶发极轻水纹
          if (Z < 3 && Z > 0.004) {
            D.rippleDist = (D.rippleDist || 0) + Z;
            const stepD = (D.kind === "hero" ? 0.62 : 0.85) * (loadK < 0.75 ? 1.55 : 1);
            if (D.rippleDist >= stepD) {
              D.rippleDist = 0;
              if (waterRipples.length < rippleCap) {
                waterRipples.push({
                  x: D.x,
                  z: D.z,
                  age: 0,
                  dur: 0.92,
                  r0: Math.max(0.26, D.radius * 0.42),
                  r1: Math.max(1.08, D.radius * 1.65),
                  alpha: D.kind === "hero" ? 0.56 : 0.42,
                  seed: (D.id * 0.37 + g * 1.7) % 1,
                });
              }
            }
          } else if (loadK >= 0.78) {
            D.rippleIdle = (D.rippleIdle || 0) + $;
            if (D.rippleIdle >= 1.65) {
              D.rippleIdle = 0;
              if (waterRipples.length < rippleCap) {
                waterRipples.push({
                  x: D.x,
                  z: D.z,
                  age: 0,
                  dur: 1.15,
                  r0: Math.max(0.24, D.radius * 0.38),
                  r1: Math.max(0.86, D.radius * 1.28),
                  alpha: 0.32,
                  seed: (D.id * 0.53 + g * 0.9) % 1,
                });
              }
            }
          }
        } else {
          D.rippleDist = 0.45;
        }
        const O = inWat ? n.terrain.waterLevel + 0.03 : n.terrain.heightAt(D.x, D.z) + 0.05,
          Y = D.opacity * (p ? 1 : 1.4),
          gt = 1 / (1 + D.lift * 0.35),
          ft = D.radius * 0.25 + D.lift * 0.5;
        (l.push(D.x, O, D.z, D.radius * 0.62 * gt, R.shadow, 0.45 * Y * gt, t4),
          l.push(D.x + d * ft, O, D.z + h * ft, D.radius * 1.5 * gt, R.shadow, 0.3 * Y * gt, t4, u, 1.45));
        if (D.alive && D.tdSegs && D.tdSegs.length === 4 && !D.tdMini) {
          // 电光独龙胸/腹/尾三节仅保留贴地柔和接触阴影，不叠加塑料脚环
          const tdA = D.tdAlpha ?? 1;
          const segScales = [1, 0.88, 0.82, 0.68];
          for (let si = 1; si < 4; si++) {
            const sg = D.tdSegs[si];
            const sb = (sg.prevBurrow ?? sg.burrow ?? 0) + ((sg.burrow || 0) - (sg.prevBurrow ?? sg.burrow ?? 0)) * tdA;
            const vis = 1 - sb * 0.72;
            if (vis <= 0.08) continue;
            const sx = (sg.prevX ?? sg.x) + (sg.x - (sg.prevX ?? sg.x)) * tdA;
            const sz = (sg.prevY ?? sg.y) + (sg.y - (sg.prevY ?? sg.y)) * tdA;
            const sy = n.terrain.inWater(sx, sz) ? n.terrain.waterLevel + 0.03 : n.terrain.heightAt(sx, sz) + 0.05;
            const sr = D.radius * segScales[si];
            const sft = sr * 0.25 + D.lift * 0.5;
            l.push(sx, sy, sz, sr * 0.6 * gt, R.shadow, 0.42 * Y * gt * vis, t4);
            l.push(sx + d * sft, sy, sz + h * sft, sr * 1.38 * gt, R.shadow, 0.26 * Y * gt * vis, t4, u, 1.45);
          }
        }
        if (D.tdSegs && D.tdSegs.length === 4 && D.tdMini && D.alive) {
          const tdA = D.tdAlpha ?? 1;
          const segScales = [1, 0.88, 0.82, 0.68];
          for (let si = 1; si < 4; si++) {
            const sg = D.tdSegs[si];
            const sx = (sg.prevX ?? sg.x) + (sg.x - (sg.prevX ?? sg.x)) * tdA;
            const sz = (sg.prevY ?? sg.y) + (sg.y - (sg.prevY ?? sg.y)) * tdA;
            const sy = n.terrain.inWater(sx, sz) ? n.terrain.waterLevel + 0.03 : n.terrain.heightAt(sx, sz) + 0.05;
            const sr = D.radius * segScales[si];
            l.push(sx, sy, sz, sr * 0.58 * gt, R.shadow, 0.34 * Y * gt, t4);
          }
        }
      }
    },
    it = {
      name: "units",
      get instanceCount() {
        return y;
      },
      update(D) {
        const Q = D.state;
        ((g += D.dt),
          (I = D.playerTeam),
          (_[0] = Q.teams[0]?.blessingLeft || 0),
          (_[1] = Q.teams[1]?.blessingLeft || 0),
          (_[3] = Q.teams[3]?.blessingLeft || 0),
          (_[4] = Q.teams[4]?.blessingLeft || 0),
          Q.time < v - 0.5 && rt(),
          (v = Q.time),
          M && ((M = !1), ct(Q)),
          mt());
        for (let ut = 0; ut < i.length; ut++) i[ut].seen = !1;
        for (const mObj of burrowMounds.values()) mObj.seen = !1;
        s.clear();
        const $ = Q.units;
        for (let ut = 0; ut < $.length; ut++) {
          const N = $[ut];
          s.set(N.id, N);
          let J = e.get(N.id);
          // 形态变了（牛魔开大/变身结束）就把视图拆掉重建，否则会一直用旧网格
          if (J && J.def && J.def.key !== nB(N)) {
            const oi = i.indexOf(J);
            oi >= 0 && i.splice(oi, 1);
            (e.delete(N.id), (J = void 0));
          }
          (J ? J.dying >= 0 && ((J.dying = -1), (J.fresh = !0)) : ((J = q(N, Q)), e.set(N.id, J), i.push(J)),
            H(J, N, D));
        }
        k = !0;
        for (let ut = 0; ut < o.length; ut++) o[ut].begin();
        (l.begin(), c.begin(), (y = 0));
        for (let ut = i.length - 1; ut >= 0; ut--) {
          const N = i[ut];
          if (!N.seen) {
            if (N.dying < 0) {
              if (N.kind === "hero" || N.deathDur <= 0) {
                (e.delete(N.id), i.splice(ut, 1));
                continue;
              }
              st(N);
            }
            if (((N.dying += D.dt), (N.flash = 0), (N.flashBoost = 0), N.dying >= N.deathDur)) {
              (e.delete(N.id), i.splice(ut, 1));
              continue;
            }
          }
          tt(N, D);
        }
        for (let ut = 0; ut < r.length; ut++) {
          const N = r[ut];
          if (((N.age += D.dt), !nt(N.x, N.z, 3, 3))) continue;
          const J = N.puppet.input;
          ((J.anim = "idle"),
            (J.time = g),
            (J.t = N.age),
            (J.p = Math.min(1, N.age / 1.2)),
            N.puppet.update(0, D.dt, N.x, 0, N.z, 0, 1),
            (N.look.glow = N.puppet.output.glow),
            N.batch.push(N.puppet.skeleton, N.look),
            y++);
        }
        for (let ut = ghosts.length - 1; ut >= 0; ut--) {
          const G = ghosts[ut];
          G.age += D.dt;
          if (G.age >= G.dur) {
            ghosts.splice(ut, 1);
            continue;
          }
          if (!nt(G.x, G.z, G.radius, G.height)) continue;
          const f = G.age / G.dur,
            rem = 1 - f;
          G.look.opacity = (G.tintMode === "kangaroo" ? 0.74 : 0.68) * rem * Math.sqrt(rem);
          G.look.glow = 2.6 * (0.55 + 0.45 * rem);
          G.look.rim = (G.tintMode === "kangaroo" ? 0.95 : 0.9) * rem;
          G.tintMode === "skel"
            ? G.look.tint.setRGB(0.32 + 0.56 * f, 0.96 - 0.08 * f, 0.86 + 0.12 * f)
            : G.tintMode === "kangaroo"
              ? G.alt
                ? G.look.tint.setRGB(1.0, 0.72 - 0.16 * f, 0.22 + 0.18 * f)
                : G.look.tint.setRGB(0.32 + 0.48 * f, 0.88 - 0.08 * f, 1.0)
              : G.look.tint.setRGB(1.0, 0.22 + 0.42 * f, 0.1 + 0.08 * f);
          G.look.tintAmount = 0.88;
          G.look.xrayAmount = 0;
          G.batch.push(G.skel, G.look);
          y++;
        }
        syncShops(Q);
        for (const shItem of baseShops.values()) {
          if (!nt(shItem.x, shItem.z, shItem.radius, shItem.height)) continue;
          const inp = shItem.puppet.input;
          inp.anim = "idle";
          inp.time = g;
          inp.t = g;
          inp.p = 0;
          shItem.puppet.update(0, D.dt, shItem.x, shItem.y, shItem.z, shItem.yaw, 1);
          shItem.look.glow = shItem.puppet.output.glow;
          shItem.batch.push(shItem.puppet.skeleton, shItem.look);
          y++;
        }
        for (const [mId, mObj] of burrowMounds) {
          if (!mObj.seen) {
            burrowMounds.delete(mId);
            continue;
          }
          if (!nt(mObj.x, mObj.z, 1.8, 1.2)) continue;
          const inp = mObj.puppet.input;
          inp.anim = "idle";
          inp.time = g;
          inp.t = g;
          inp.p = mObj.shake || 0;
          mObj.puppet.update(0, D.dt, mObj.x, mObj.y, mObj.z, (mId * 1.37) % 6.28, mObj.scale || 1);
          mObj.batch.push(mObj.puppet.skeleton, mObj.look);
          y++;
        }
        for (let ut = waterRipples.length - 1; ut >= 0; ut--) {
          const rp = waterRipples[ut];
          rp.age += D.dt;
          if (rp.age >= rp.dur) {
            waterRipples.splice(ut, 1);
            continue;
          }
          if (!nt(rp.x, rp.z, rp.r1 + 0.4, 0.2)) continue;
          const pf = rp.age / rp.dur,
            ease = 1 - (1 - pf) * (1 - pf),
            rad = rp.r0 + (rp.r1 - rp.r0) * ease;
          l.push(rp.x, n.terrain.waterLevel + 0.024, rp.z, rad, R.ripple, rp.alpha, 4, pf, rp.seed);
        }
        // 更新金钱贝贝 3D 泪珠物理轨迹与朝向（零 GC，入水自动溅起细小水花涟漪）
        let tearCount = 0;
        const wlT = n.terrain.waterLevel + 0.03;
        for (let ut = clamTears.length - 1; ut >= 0; ut--) {
          const tr = clamTears[ut];
          tr.age += D.dt;
          tr.vy -= 11.8 * D.dt;
          tr.x += tr.vx * D.dt;
          tr.y += tr.vy * D.dt;
          tr.z += tr.vz * D.dt;
          if (tr.age >= tr.dur || tr.y <= wlT) {
            if (tr.y <= wlT && waterRipples.length < 96 && n.terrain.inWater(tr.x, tr.z)) {
              waterRipples.push({
                x: tr.x,
                z: tr.z,
                age: 0,
                dur: 0.52,
                r0: 0.1,
                r1: 0.46,
                alpha: 0.45,
                seed: (ut * 0.29 + g) % 1,
              });
            }
            clamTears.splice(ut, 1);
            continue;
          }
          if (tearCount >= TEAR_MAX) continue;
          const spd = Math.hypot(tr.vx, tr.vy, tr.vz) || 1,
            ux = tr.vx / spd,
            uy = tr.vy / spd,
            uz = tr.vz / spd;
          let ax = 0,
            ay = 1,
            az = 0;
          if (Math.abs(uy) > 0.9) ((ax = 1), (ay = 0));
          let rx = ay * uz - az * uy,
            ry = az * ux - ax * uz,
            rz = ax * uy - ay * ux;
          const rl = Math.hypot(rx, ry, rz) || 1;
          ((rx /= rl), (ry /= rl), (rz /= rl));
          const zx = uy * rz - uz * ry,
            zy = uz * rx - ux * rz,
            zz = ux * ry - uy * rx,
            life = 1 - tr.age / tr.dur,
            sFade = tr.sc * Math.min(1, life * 2.4),
            sxz = sFade * 0.92,
            sy = sFade * (1.08 + Math.min(0.85, spd * 0.14)),
            me = _tearMat.elements;
          ((me[0] = rx * sxz),
            (me[1] = ry * sxz),
            (me[2] = rz * sxz),
            (me[3] = 0),
            (me[4] = ux * sy),
            (me[5] = uy * sy),
            (me[6] = uz * sy),
            (me[7] = 0),
            (me[8] = zx * sxz),
            (me[9] = zy * sxz),
            (me[10] = zz * sxz),
            (me[11] = 0),
            (me[12] = tr.x),
            (me[13] = tr.y),
            (me[14] = tr.z),
            (me[15] = 1));
          tearMesh.setMatrixAt(tearCount++, _tearMat);
        }
        ((tearMesh.count = tearCount), (tearMesh.visible = tearCount > 0));
        if (tearCount > 0) tearMesh.instanceMatrix.needsUpdate = !0;
        suonaProps.forEach((sp) => {
          if (!sp.seen) sp.group.visible = !1;
          sp.seen = !1;
        });
        mkStickCoreMat.uniforms.uTime.value = g;
        mkStickAuraMat.uniforms.uTime.value = g;
        mkStickProps.forEach((mp) => {
          if (!mp.seen) mp.group.visible = !1;
          mp.seen = !1;
        });
        // 纸札人大招红线 + 纸钱实时更新（在所有单位位置更新完后统一连线）
        for (let bi = 0; bi < i.length; bi++) {
          const U0 = i[bi];
          if (
            U0.kind !== "hero" ||
            U0.heroId !== "paperboy" ||
            !U0.seen ||
            !U0.alive ||
            U0.dying >= 0 ||
            U0.pbGhost ||
            U0.opacity < 0.08 ||
            !(U0.pbBindId >= 0) ||
            U0.pbBindId === U0.id
          )
            continue;
          const U1 = e.get(U0.pbBindId);
          if (!U1 || !U1.seen || !U1.alive || U1.dying >= 0 || U1.opacity < 0.08) continue;
          if (!U0.culled && U0.puppet.attach("chest", _pbA)) {
            // already in _pbA
          } else {
            _pbA.set(U0.x, U0.y + U0.lift + U0.height * 0.52, U0.z);
          }
          if (!U1.culled && U1.puppet.attach("chest", _pbB)) {
            // already in _pbB
          } else {
            _pbB.set(U1.x, U1.y + U1.lift + U1.height * 0.52, U1.z);
          }
          const dx = _pbB.x - _pbA.x,
            dy = _pbB.y - _pbA.y,
            dz = _pbB.z - _pbA.z,
            dist = Math.hypot(dx, dy, dz);
          if (dist < 0.15) continue;
          const bp = getPbBindProp(U0.id);
          bp.seen = !0;
          bp.group.visible = !0;
          bp.knotA.position.copy(_pbA);
          bp.knotB.position.copy(_pbB);
          const sag = Math.min(1.25, Math.max(0.22, dist * 0.13)),
            invHz = 1 / Math.max(0.01, Math.hypot(dx, dz)),
            perpX = -dz * invHz,
            perpZ = dx * invHz,
            rad = 0.044,
            pos = bp.pos,
            nrm = bp.nrm,
            evalPt = (u, out) => {
              const arc = 4 * u * (1 - u),
                sway = Math.sin(g * 2.8 + u * 5.2) * 0.14 * arc;
              out.set(
                _pbA.x + dx * u + perpX * sway,
                _pbA.y + dy * u - sag * arc + Math.sin(g * 3.6 + u * 4.0) * 0.045 * arc,
                _pbA.z + dz * u + perpZ * sway,
              );
            };
          for (let si = 0; si <= PB_CORD_SEGS; si++) {
            const u = si / PB_CORD_SEGS;
            evalPt(u, _pbPt);
            const uNext = Math.min(1, u + 0.02),
              uPrev = Math.max(0, u - 0.02);
            evalPt(uNext, _pbTan);
            evalPt(uPrev, _pbSide);
            _pbTan.sub(_pbSide).normalize();
            if (Math.abs(_pbTan.y) < 0.96) _pbSide.set(_pbTan.z, 0, -_pbTan.x).normalize();
            else _pbSide.set(1, 0, 0);
            _pbBin.crossVectors(_pbTan, _pbSide).normalize();
            const twist = u * 6.0 + g * 1.4;
            for (let k = 0; k < 4; k++) {
              const ang = twist + k * (Math.PI * 0.5),
                ca = Math.cos(ang),
                sa = Math.sin(ang),
                nx = _pbSide.x * ca + _pbBin.x * sa,
                ny = _pbSide.y * ca + _pbBin.y * sa,
                nz = _pbSide.z * ca + _pbBin.z * sa,
                vi = (si * 4 + k) * 3;
              pos[vi] = _pbPt.x + nx * rad;
              pos[vi + 1] = _pbPt.y + ny * rad;
              pos[vi + 2] = _pbPt.z + nz * rad;
              nrm[vi] = nx;
              nrm[vi + 1] = ny;
              nrm[vi + 2] = nz;
            }
          }
          bp.cordGeo.attributes.position.needsUpdate = !0;
          bp.cordGeo.attributes.normal.needsUpdate = !0;
          // 在红线中段（u = 0.22 ~ 0.78）串挂 6 张传统方孔黄纸钱随风轻摆
          const yawLine = Math.atan2(dx, dz);
          for (let pi = 0; pi < PB_PAPER_CNT; pi++) {
            const u = 0.22 + (pi / (PB_PAPER_CNT - 1)) * 0.56,
              pm = bp.papers[pi];
            evalPt(u, _pbPt);
            pm.position.copy(_pbPt);
            pm.rotation.set(
              Math.sin(g * 4.1 + pi * 1.35) * 0.42 + 0.16,
              yawLine + Math.PI * 0.5 + Math.sin(g * 2.5 + pi * 1.7) * 0.55,
              Math.cos(g * 3.4 + pi * 1.1) * 0.34,
            );
            const ps = 0.92 + 0.12 * Math.sin(pi * 2.3);
            pm.scale.set(ps, ps, ps);
          }
        }
        pbBindProps.forEach((bp) => {
          if (!bp.seen) bp.group.visible = !1;
          bp.seen = !1;
        });
        if (S) {
          n.rig.getFocus(w);
          for (const ut of Qw()) {
            const N = qc(ut),
              J = G(N);
            if (J.count > 0) continue;
            const Z = new of(N, 0);
            (Z.update(0, 0, w.x, 0, w.z, 0, 1), J.push(Z.skeleton, b));
          }
        }
        const effOutline = x && (D.loadScale ?? 1) >= 0.55;
        for (let ut = 0; ut < o.length; ut++) (o[ut].setOutlineVisible(effOutline), o[ut].end());
        (l.end(), c.end());
      },
      prewarm() {
        for (const D of Qw()) G(qc(D));
        return (
          (S = !0),
          () => {
            S = !1;
          }
        );
      },
      setQuality(D) {
        ((m = D.name), (x = D.name !== "low" && D.name !== "eco" && D.name !== "potato"), (p = D.shadows));
        for (const Q of o) {
          (Q.setShadows(p), Q.setOutlineVisible(x));
          const $ = F.get(Q);
          $ && L($.def, $.range);
        }
      },
      pickUnit(D, Q, $) {
        let ut = -1,
          N = 1 / 0;
        for (let J = 0; J < i.length; J++) {
          const Z = i[J];
          if (!Z.seen || !Z.alive || Z.id === $.playerId || Z.opacity < 0.3 || Z.culled) continue;
          const ot = Math.min(1.6, Z.height * 0.45);
          const pickPts =
            Z.tdSegs && Z.tdSegs.length === 4 && !Z.tdMini ? 4 : 1;
          const tdA = Z.tdAlpha ?? 1;
          for (let pi = 0; pi < pickPts; pi++) {
            let px = Z.x,
              pz = Z.z,
              pr = Z.radius;
            if (pi > 0) {
              const sg = Z.tdSegs[pi];
              if (!sg || sg.burrow >= 0.85) continue;
              px = (sg.prevX ?? sg.x) + (sg.x - (sg.prevX ?? sg.x)) * tdA;
              pz = (sg.prevY ?? sg.y) + (sg.y - (sg.prevY ?? sg.y)) * tdA;
              pr = sg.r ?? Z.radius * 0.85;
            }
            if ((n.worldToScreen(px, Z.y + Z.lift + ot * (pi === 0 ? 1 : 0.72), pz, Ed), !Ed.visible)) continue;
            n.worldToScreen(px + pr + 0.3, Z.y + Z.lift + ot * (pi === 0 ? 1 : 0.72), pz, i4);
            const j = Math.max(24, Math.abs(i4.x - Ed.x) * 1.2),
              at = Math.max(j, j * Math.min(2.2, Z.height / (pr * 2.6 + 0.4))),
              Rt = Ed.x - D,
              kt = Ed.y - Q,
              V = Z.team !== I;
            let U = (Rt / j) ** 2 + (kt / at) ** 2;
            if (U > 1) {
              if (!V) continue;
              const lt = (Rt / (j + n4)) ** 2 + (kt / (at + n4)) ** 2;
              if (lt > 1) continue;
              U = 2 + lt;
            }
            let ht = V ? (Z.kind === "hero" ? 0.5 : 0.8) : 1.6;
            (V && f0[Z.kind] && s.get(Z.id)?.invulnerable && (ht = 1.5),
              U * ht < N && ((N = U * ht), (ut = Z.id)));
          }
        }
        return ut;
      },
      getInfo(D, Q) {
        const $ = e.get(D);
        return $
          ? ((Q.id = D),
            (Q.kind = $.kind),
            (Q.x = $.x),
            (Q.y = $.y + $.lift),
            (Q.z = $.z),
            (Q.height = $.height),
            (Q.radius = $.radius),
            (Q.opacity = $.opacity),
            (Q.facing = Math.PI / 2 - $.yaw),
            (Q.alive = $.dying < 0 && $.alive),
            (Q.variant = $.variant),
            (Q.spawning = $.spawnT >= 0 && $.dying < 0),
            !0)
          : !1;
      },
      getAttach(D, Q, $) {
        const ut = e.get(D);
        return ut
          ? (!ut.culled && (ut.puppet.attach(Q, Td) || ut.puppet.attach("chest", Td))
              ? $.set(Td.x, Td.y, Td.z)
              : $.set(
                  ut.x,
                  ut.y + ut.lift + ut.height * (Q === "head" ? 0.9 : Q === "legL" || Q === "legR" ? 0.14 : 0.56),
                  ut.z,
                ),
            !0)
          : !1;
      },
      setTint(D, Q, $) {
        const ut = e.get(D);
        ut && (ut.tintColor.set(Q), (ut.tintAmount = $));
      },
      flashTint(D, Q, $, ut) {
        const N = e.get(D);
        !N || !(ut > 0) || (N.pulseColor.set(Q), (N.pulseAmount = $), (N.pulseDur = ut), (N.pulseLeft = ut));
      },
      flashRim(D, Q) {
        const $ = e.get(D);
        !$ || !(Q > 0) || (($.rimDur = Q), ($.rimLeft = Q));
      },
      reset() {
        (rt(), (v = -1));
      },
      dispose() {
        n.layers.units.remove(t);
        for (const D of o) D.dispose();
        (F.clear(),
          l.dispose(),
          c.dispose(),
          tearGeo.dispose(),
          tearMat.dispose(),
          (clamTears.length = 0),
          suonaProps.forEach((sp) => t.remove(sp.group)),
          suonaProps.clear(),
          Object.values(suonaGeos).forEach((g0) => g0.dispose()),
          Object.values(suonaMats).forEach((m0) => m0.dispose()),
          pbBindProps.forEach((bp) => (t.remove(bp.group), bp.cordGeo.dispose())),
          pbBindProps.clear(),
          pbCordMat.dispose(),
          pbPaperMat.dispose(),
          pbPaperGeo.dispose(),
          pbKnotGeo.dispose(),
          mkStickProps.forEach((mp) => t.remove(mp.group)),
          mkStickProps.clear(),
          mkStickCoreGeo.dispose(),
          mkStickAuraGeo.dispose(),
          mkStickCapGeo.dispose(),
          mkStickCoreMat.dispose(),
          mkStickAuraMat.dispose(),
          e.clear(),
          s.clear(),
          (i.length = 0),
          (r.length = 0),
          a.clear(),
          (o.length = 0));
      },
    };
  return (
    n.setUnitQuery({
      getPosition(D, Q) {
        const $ = e.get(D);
        return $ ? (Q.set($.x, $.y + $.lift, $.z), !0) : !1;
      },
      getHeight(D) {
        const Q = e.get(D);
        return Q ? Q.height : 2;
      },
    }),
    it
  );
}

const cB = {
    panyue: { cast_s1: ["dash", 0.7], cast_s2: ["cast_s2", 1.1], cast_ult: ["leap", 1] },
    chijin: { cast_s1: ["cast_s1", 0.9], cast_s2: ["dash", 0.55], cast_ult: ["spin", 1.7] },
    xingli: { cast_s1: ["cast_s1", 0.9], cast_s2: ["cast_s2", 1], cast_ult: ["cast_ult", 1.5] },
    fengling: { cast_s1: ["cast_s1", 1], cast_s2: ["dash", 0.5], cast_ult: ["cast_ult", 1.2] },
    yeque: { cast_s1: ["dash", 0.45], cast_s2: ["cast_s2", 0.8], cast_ult: ["cast_ult", 1] },
    mushroom: { cast_s1: ["spin", 1.6], cast_s2: ["cast_s2", 0.9], cast_ult: ["cast_ult", 1.2] },
    niumo: { cast_s1: ["cast_s1", 0.9], cast_s2: ["dash", 2], cast_ult: ["cast_ult", 1.2] },
    xuesong: { cast_s1: ["channel", 1.1], cast_s2: ["leap", 0.7], cast_ult: ["cast_ult", 0.9] },
    stone: { cast_s1: ["channel", 1.2], cast_s2: ["cast_s2", 0.9], cast_ult: ["leap", 0.95] },
    scallion: { cast_s1: ["cast_s1", 0.75], cast_s2: ["cast_s2", 0.75], cast_ult: ["channel", 1.4] },
    paperboy: { cast_s1: ["cast_s1", 0.9], cast_s2: ["cast_s2", 0.8], cast_ult: ["cast_ult", 0.9] },
    maggot: { cast_s1: ["cast_s1", 0.85], cast_s2: ["cast_s2", 0.75], cast_ult: ["cast_ult", 0.85] },
    horseman: { cast_s1: ["cast_s1", 0.5], cast_s2: ["cast_s2", 0.75], cast_ult: ["cast_ult", 0.65] },
    cow: { cast_s1: ["channel", 1.1], cast_s2: ["leap", 0.65], cast_ult: ["cast_ult", 0.75] },
    monkey: { cast_s1: ["cast_s1", 0.45], cast_s2: ["cast_s2", 0.55], cast_ult: ["cast_ult", 0.6] },
    slime: { cast_s1: ["cast_s1", 0.4], cast_s2: ["dash", 0.6], cast_ult: ["cast_ult", 0.65] },
    magnet: { cast_s1: ["cast_s1", 0.5], cast_s2: ["cast_s2", 0.45], cast_ult: ["cast_ult", 0.7] },
    doll: { cast_s1: ["cast_s1", 0.45], cast_s2: ["cast_s2", 0.42], cast_ult: ["cast_ult", 0.65] },
    skeleton: { cast_s1: ["cast_s1", 0.35], cast_s2: ["leap", 0.55], cast_ult: ["cast_ult", 0.55] },
  },
  Ac = { side: 0.07, top: 0.06, bottom: 0.12 },
  a4 = { top: 3.2, halfW: 1.2 },
  fB = {
    panyue: { drop: 0.3, dist: 3.8, yaw: -14, x: 0.06, anim: "channel" },
    chijin: { drop: 0.26, dist: 3, yaw: -12, x: -0.08 },
    xingli: { drop: 0.26, dist: 2.75, yaw: -18, x: 0.04 },
    fengling: { drop: 0.24, dist: 2.75, yaw: 26, x: 0.06, anim: "channel" },
    yeque: { drop: 0.24, dist: 2.7, yaw: -22, x: 0, anim: "attack", p: 0.17, variant: 0 },
    mushroom: { drop: 0.12, dist: 3.2, yaw: 0, x: 0 },
    niumo: { drop: 0.24, dist: 3, yaw: -12, x: -0.06 },
    xuesong: { drop: 0.25, dist: 3.15, yaw: -16, x: 0.04 },
    stone: { drop: 0.2, dist: 3.1, yaw: -16, x: 0 },
    scallion: { drop: 0.22, dist: 3.05, yaw: -18, x: 0 },
    paperboy: { drop: 0.24, dist: 3.05, yaw: -14, x: 0 },
    maggot: { drop: 0.18, dist: 3.0, yaw: -14, x: 0 },
    horseman: { drop: 0.24, dist: 3.35, yaw: -16, x: 0 },
    cow: { drop: 0.22, dist: 3.3, yaw: -14, x: 0 },
    monkey: { drop: 0.22, dist: 3.35, yaw: -16, x: 0 },
    slime: { drop: 0.14, dist: 2.75, yaw: -12, x: 0 },
    magnet: { drop: 0.2, dist: 3.35, yaw: -18, x: 0 },
    doll: { drop: 0.22, dist: 3.2, yaw: -16, x: 0 },
    skeleton: { drop: 0.22, dist: 3.25, yaw: -16, x: 0 },
  },
  o4 = new Map(),
  r4 = new Float32Array(1024);

function dB(n, t, e) {
  const s = n.rig.count,
    i = s * 16 <= r4.length ? r4 : new Float32Array(s * 16);
  t.skeleton.pack(i, 0);
  const a = n.geometry.attributes.position,
    o = n.geometry.attributes.aSkin,
    r = a.array,
    l = o.array,
    c = [0, 0, 0],
    f = [0, 0, 0],
    d = (h, u, m, x, p) => {
      const g = h * 16,
        q2x = i[g + 12],
        q2y = i[g + 13],
        q2z = i[g + 14],
        q2w = i[g + 15],
        t2x = 2 * (q2y * x - q2z * m),
        t2y = 2 * (q2z * u - q2x * x),
        t2z = 2 * (q2x * m - q2y * u),
        lu = (u + q2w * t2x + (q2y * t2z - q2z * t2y)) * i[g + 8],
        lm = (m + q2w * t2y + (q2z * t2x - q2x * t2z)) * i[g + 9],
        lx = (x + q2w * t2z + (q2x * t2y - q2y * t2x)) * i[g + 10],
        y = i[g + 4],
        v = i[g + 5],
        _ = i[g + 6],
        k = i[g + 7],
        M = v * lx - _ * lm + k * lu,
        S = _ * lu - y * lx + k * lm,
        b = y * lm - v * lu + k * lx;
      ((p[0] = i[g] + (lu + 2 * (v * b - _ * S))),
        (p[1] = i[g + 1] + (lm + 2 * (_ * M - y * b))),
        (p[2] = i[g + 2] + (lx + 2 * (y * S - v * M))));
    };
  for (let h = 0; h < a.count; h += 3) {
    const u = r[h * 3],
      m = r[h * 3 + 1],
      x = r[h * 3 + 2];
    d(l[h * 3], u, m, x, f);
    const p = l[h * 3 + 2];
    (p < 0.999 &&
      (d(l[h * 3 + 1], u, m, x, c),
      (f[0] = c[0] + (f[0] - c[0]) * p),
      (f[1] = c[1] + (f[1] - c[1]) * p),
      (f[2] = c[2] + (f[2] - c[2]) * p)),
      f[0] < e.minX && (e.minX = f[0]),
      f[0] > e.maxX && (e.maxX = f[0]),
      f[1] < e.minY && (e.minY = f[1]),
      f[1] > e.maxY && (e.maxY = f[1]),
      f[2] > e.maxZ && (e.maxZ = f[2]));
  }
}

const v3 = {
    panyue: [-0.44, 0.44],
    chijin: [-0.38, 0.44],
    niumo: [-0.42, 0.44],
    xingli: [0.25, 0.8],
    fengling: [0.25, 0.8],
    yeque: [0.25, 0.8],
    mushroom: [0, 0],
    xuesong: [-0.32, 0.52],
    stone: [-0.28, 0.45],
    scallion: [0.15, 0.65],
    paperboy: [0.2, 0.72],
    maggot: [0.1, 0.45],
    horseman: [-0.36, 0.48],
    cow: [-0.34, 0.46],
    monkey: [-0.36, 0.48],
    slime: [0, 0.25],
    magnet: [-0.34, 0.46],
    doll: [0.15, 0.58],
    skeleton: [0.18, 0.62],
  },
  hB = 48;

function uB(n, t) {
  const ck = `${n}|${t.key}`,
    e = o4.get(ck);
  if (e) return e;
  const s = { minX: 1 / 0, maxX: -1 / 0, minY: 0, maxY: -1 / 0, maxZ: -1 / 0 },
    i = { minX: 1 / 0, maxX: -1 / 0, minY: 0, maxY: -1 / 0, maxZ: -1 / 0 },
    a = new of(t, 0.37),
    o = a.input;
  o.windup = 0.35;
  const r = (h, u, m, x, p) => {
      ((o.anim = h),
        (o.p = u),
        (o.t = h === "idle" ? 1.3 : u * 0.8),
        (o.time = 1.3),
        (o.variant = m),
        a.snap(),
        a.update(0, 0, 0, 0, 0, x, 1),
        a.settle(),
        dB(t, a, p));
    },
    [l, c] = v3[n] || v3.chijin;
  for (let h = 0; h <= 8; h++) r("idle", 0, 0, l + c * Math.sin(((h / 8) * 2 - 1) * Math.PI * 0.5), s);
  for (const h of [0, 1])
    for (const u of [0.2, 0.35, 0.5]) for (const m of [l - c, l, l + c]) r("attack", u, h, m, i);
  const f = (s.maxX - s.minX) * 0.25,
    d = {
      minX: Math.min(s.minX, Math.max(i.minX, s.minX - f)),
      maxX: Math.max(s.maxX, Math.min(i.maxX, s.maxX + f)),
      minY: 0,
      maxY: Math.max(s.maxY, Math.min(i.maxY, s.maxY * 1.12)),
      maxZ: s.maxZ,
    };
  return (o4.set(ck, d), d);
}

function I8(n) {
  const t = new wM(),
    e = new Yi(28, 1, 0.3, 80),
    s = new DM(Yt.env.sun, 2.9);
  if ((s.position.set(-3.2, 6.5, 5.5), n)) {
    ((s.castShadow = !0), s.shadow.mapSize.set(1024, 1024));
    const a = s.shadow.camera;
    ((a.left = a.bottom = -4.5),
      (a.right = a.top = 4.5),
      (a.near = 1),
      (a.far = 24),
      (s.shadow.bias = -6e-4),
      (s.shadow.normalBias = 0.04));
  }
  (t.add(s, s.target), t.add(new LM(14674175, 7170176, 1.9)));
  const i = new PM(16777215, 26, 14, 1.4);
  return (i.position.set(2.6, 3.4, -3.4), t.add(i), { scene: t, camera: e, key: s, rim: i });
}

function P8(n) {
  ((n.outputColorSpace = ri), (n.toneMapping = sM), (n.toneMappingExposure = 1.2), n.setClearColor(0, 0));
}

function pB(n, t) {
  const e = new Ls();
  ((e.crease = 30),
    e.paint(1317946, { c2: 2898544 }),
    e.lathe(
      [
        [-0.36, t * 0.84],
        [-0.16, t * 1],
        [-0.08, t * 1],
        [-0.06, t * 0.95],
        [0, t * 0.93],
      ],
      { seg: 24 },
    ),
    e.paint(14198856, { gloss: 1 }),
    e.lathe(
      [
        [-0.125, t * 1.015],
        [-0.085, t * 1.015],
        [-0.08, t * 0.97],
      ],
      { seg: 24, cap0: !1, cap1: !1 },
    ),
    e.g(pt(0, 0.002, 0), () => e.torus(t * 0.66, 0.018, 0.01, 32, 4, { crease: 30 })));
  const s = [n.r, n.g, n.b];
  (e.paint(s, { glow: 0.5 }),
    e.g(pt(0, 0.004, 0), () => e.torus(t * 0.8, 0.03, 0.01, 40, 4, { crease: 30 })));
  const i = [];
  for (let a = 0; a < 16; a++) {
    const o = (a / 16) * Math.PI * 2,
      r = (a % 2 === 0 ? 0.56 : 0.3) * t;
    i.push([Math.cos(o) * r, Math.sin(o) * r]);
  }
  return (
    e.paint([s[0] * 0.5, s[1] * 0.5, s[2] * 0.5], { glow: 0.12 }),
    e.g(pt(0, 0.004, 0, -90, 0, 0), () => e.extrude(i, 0.006, 0)),
    e.build()
  );
}

function D8(n, t, e, s, i) {
  const a = Se[s];
  if (i) {
    const l = n.createLinearGradient(0, 0, 0, e);
    (l.addColorStop(0, a.palette.secondary),
      l.addColorStop(1, "#0b1020"),
      (n.fillStyle = l),
      n.fillRect(0, 0, t, e));
  } else n.clearRect(0, 0, t, e);
  const o = t / 2,
    r = Math.min(t, e);
  ((n.fillStyle = a.palette.primary),
    n.beginPath(),
    n.ellipse(o, e * (i ? 0.98 : 0.9), r * 0.36, r * 0.34, 0, Math.PI, 0),
    n.fill(),
    (n.fillStyle = a.palette.accent),
    n.beginPath(),
    n.arc(o, e * (i ? 0.46 : 0.42), r * 0.17, 0, Math.PI * 2),
    n.fill(),
    (n.fillStyle = a.palette.glow),
    (n.font = `bold ${Math.round(r * 0.2)}px "PingFang SC","Microsoft YaHei",sans-serif`),
    (n.textAlign = "center"),
    (n.textBaseline = "middle"),
    n.fillText(a.name.slice(0, 1), o, e * (i ? 0.47 : 0.43)));
}

function mB(n, t) {
  let e = t;
  const s = () => {
    const i = Math.max(1, n.clientWidth || n.width),
      a = Math.max(1, n.clientHeight || n.height);
    (n.width !== i && (n.width = i), n.height !== a && (n.height = a));
    const o = n.getContext("2d");
    o && D8(o, i, a, e, !1);
  };
  return (
    s(),
    {
      setHero(i) {
        ((e = i), s());
      },
      play() {},
      resize: s,
      dispose() {},
    }
  );
}
const HERO_RENDER_SYNC = new Map();
function registerHeroRenderSync(heroId, fn) {
  HERO_RENDER_SYNC.set(heroId, fn);
}
export { of, qc, Zw, Vx, lB, cB, Ac, a4, fB, v3, hB, uB, I8, P8, pB, D8, mB, registerModel, registerHeroAlias, registerHeroRenderSync };
