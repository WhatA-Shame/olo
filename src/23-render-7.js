// 23-render-7.js — render｜28 个顶层语句｜60KB
// 对应 game.pretty.js 第 45216–47147 行
// 关键内容：
//   fF                    横向 0..1；vUv.y：沿水流方向的米数。vFal
//   JN                    ridge
//   hF                    position
//   pF                    pillar
//   _F                    beam
//
// 由 tools/split.mjs 自动生成；手改后若重新生成会被覆盖。
import { fi } from './04-audio-2.js';
import { dt } from './05-three.js';
import { Ae, An, Bn, N0, Sn } from './07-three-3.js';
import { ee } from './10-render-2.js';
import { Yt, fs, ke, nn, un } from './14-three-7.js';
import { aa, mf } from './15-render-4.js';
import { Be, Bf, Cx, Er, Fn, Ht, Ir, Lx, Mn, Pt, Px, ci, gs, li, x8, xf, y8, yo, yt } from './21-core-4.js';
import { Ho, KN, O0, Ts, XN, Xo, YN, _8, ae, b8, d3, gn, h3, oh, op, p3, tl, u3, vr, w_, zx } from './22-render-6.js';

function JN(n, t, e, s, i, a) {
  s.forEach((o, r) => {
    const l = new ke(5e3 + r * 31),
      c = o.poly;
    let f = 1 / 0,
      d = -1 / 0,
      h = 1 / 0,
      u = -1 / 0;
    for (const k of c)
      ((f = Math.min(f, k.x)), (d = Math.max(d, k.x)), (h = Math.min(h, k.y)), (u = Math.max(u, k.y)));
    const m = { x: 0, y: 0 },
      x = o.kind === "ridge",
      p = o.inradius > 3.1,
      g = e.baseDist((f + d) / 2, (h + u) / 2, 20) < 10,
      y = p ? 2.3 : 1.8,
      v = [],
      _ = (k, M) => o.niches.some((S) => Math.hypot(S.x - k, S.z - M) < 1.6);
    for (let k = h; k <= u; k += y)
      for (let M = f; M <= d; M += y) {
        if (((m.x = M + l.range(-0.5, 0.5) * y), (m.y = k + l.range(-0.5, 0.5) * y), !yo(m, c))) continue;
        const S = -Er(m, c);
        if (S < (x ? 1.2 : 1.35)) continue;
        const b = m.x,
          w = m.y;
        if (_(b, w)) continue;
        const T = o.topY(S) - 0.04,
          E = l.next(),
          C = Math.min(
            x ? 0.72 : g ? 0.9 : 1.08,
            (p ? l.range(0.82, 1.08) : l.range(0.62, 0.8)) * Math.min(1.1, 0.7 + S * 0.12),
          ),
          R = S >= (p ? 1.9 : 1.55) ? KN(e, b, w, T) : 0;
        if (R >= YN && E < (x ? 0.22 : p ? (g ? 0.5 : 0.64) : 0.45)) {
          let I = !0;
          for (const P of v) Math.hypot(P[0] - b, P[1] - w) < (P[2] + 1) * 1.15 && (I = !1);
          if (I) {
            const P = Math.min(C, R),
              F = P * l.range(0.95, 1.1),
              L = l.next(),
              B = e.riverDist(b, w) < 6;
            (L < 0.09
              ? n.add(t.accentTrees[L < 0.05 ? 0 : 1], ae(b, T, w, l.range(0, 6.28), P, F), {
                  tint: Ht([1, 1, 1], l.range(0.92, 1.04)),
                })
              : B && L < 0.6
                ? n.add(l.pick(t.willows), ae(b, T, w, l.range(0, 6.28), P, F), { tint: op(b, w, l) })
                : p && S > 3 && L > 0.9 && R > 1
                  ? n.add(l.pick(t.pines), ae(b, T, w, l.range(0, 6.28), P * 0.85, F * 0.85), {
                      tint: op(b, w, l),
                    })
                  : n.add(l.pick(t.trees), ae(b, T, w, l.range(0, 6.28), P, F), { tint: op(b, w, l) }),
              v.push([b, w, P]),
              i.aoBlobs.push({ x: b, y: T + 0.06, z: w, r: 2 * P, strength: 0.38 }),
              i.casters.push({ x: b, z: w, height: T + _8 * P, radius: b8 * P * 1.05, strength: 0.72 }));
            continue;
          }
        }
        if (E < 0.86) {
          const I = l.next();
          if (I < 0.3) {
            const P = l.range(0.75, 1.2);
            (n.add(l.pick(t.shrubs), ae(b, T, w, l.range(0, 6.28), P), { tint: op(b, w, l), rank: li }),
              i.aoBlobs.push({ x: b, y: T + 0.06, z: w, r: 0.95 * P, strength: 0.3 }));
          } else if (I < (x ? 0.62 : 0.46)) {
            const P = l.range(0.45, 0.85) * (x ? 1.15 : 1);
            (n.add(l.pick(t.boulders), ae(b, T + 0.05, w, l.range(0, 6.28), P, P * l.range(0.8, 1.2)), {
              tint: Ht([1, 1, 1], l.range(0.9, 1.1)),
              rank: li,
            }),
              i.aoBlobs.push({ x: b, y: T + 0.06, z: w, r: 1.3 * P, strength: 0.34 }));
          } else if (I < 0.6 && S > 0.95 && !x)
            if (a.claim(b, w)) {
              const F = l.range(0.75, 1.15),
                L = p && S > 2.2 && l.chance(0.28);
              (n.add(l.pick(L ? t.bigCrystals : t.crystals), ae(b, T, w, l.range(0, 6.28), F), {
                tint: Ht([1, 0.97, 0.92], l.range(0.9, 1.06)),
                glow: 0,
                rank: li,
              }),
                i.aoBlobs.push({ x: b, y: T + 0.06, z: w, r: L ? 1.5 : 0.95, strength: 0.34 }));
            } else
              n.add(l.pick(t.ferns), ae(b, T, w, l.range(0, 6.28), l.range(1.05, 1.5)), {
                shadow: !1,
                rank: gs(b, w),
              });
          else if (I < 0.68)
            if (a.claim(b, w)) {
              const P = l.range(0.9, 1.3);
              (n.add(l.pick(t.lanterns), ae(b, T, w, l.range(0, 6.28), P), { rank: li }),
                i.glows.push({ x: b, z: w, y: T + 0.05, r: 1.6, color: zx }));
            } else
              n.add(l.pick(t.ferns), ae(b, T, w, l.range(0, 6.28), l.range(1, 1.5)), {
                shadow: !1,
                rank: gs(b, w),
              });
          else if (I < 0.75 && S < 1.9 && !x) {
            const P = l.chance(0.4);
            (n.add(
              l.pick(P ? t.tallPillars : t.pillars),
              ae(
                b,
                T - 0.05,
                w,
                l.range(0, 6.28),
                l.range(0.9, 1.1),
                1,
                l.range(-0.05, 0.05),
                l.range(-0.05, 0.05),
              ),
              { tint: Ht([1, 0.99, 0.95], l.range(0.85, 1)), glow: 0.5 },
            ),
              i.aoBlobs.push({ x: b, y: T + 0.06, z: w, r: 0.85, strength: 0.34 }));
          } else
            I < 0.8
              ? n.add(l.pick(t.flowers), ae(b, T + 0.02, w, l.range(0, 6.28), l.range(1.5, 2.2)), {
                  tint: l.pick(p3),
                  shadow: !1,
                  maskedTint: !0,
                  rank: gs(b, w, 0.55, 0.25),
                })
              : I < 0.92
                ? n.add(l.pick(t.ferns), ae(b, T, w, l.range(0, 6.28), l.range(1, 1.6)), {
                    shadow: !1,
                    rank: gs(b, w),
                  })
                : n.add(l.pick(t.tufts), ae(b, T, w, l.range(0, 6.28), l.range(1.3, 2)), {
                    shadow: !1,
                    rank: gs(b, w),
                  });
        }
      }
    if (!x)
      for (let k = h; k <= u; k += 0.95)
        for (let M = f; M <= d; M += 0.95) {
          if (((m.x = M + l.range(-0.45, 0.45)), (m.y = k + l.range(-0.45, 0.45)), !yo(m, c))) continue;
          const S = -Er(m, c);
          S < 1.35 ||
            !l.chance(0.3) ||
            n.add(l.pick(t.tufts), ae(m.x, o.topY(S) - 0.03, m.y, l.range(0, 6.28), l.range(1.2, 1.9)), {
              shadow: !1,
              tint: [0.95, 1, 0.9],
              rank: gs(m.x, m.y),
            });
        }
    for (const k of o.rim) {
      const M = k.oz,
        S = vr(k.ox, k.oz),
        b = k.x - k.ox * k.inset,
        w = k.z - k.oz * k.inset;
      if (!k.bare && M > -0.75 && !x) {
        const E = l.chance(0.75) ? 2 : 1;
        for (let A = 0; A < E; A++) {
          const C = l.range(-0.45, 0.45);
          n.add(
            l.pick(t.drapes),
            ae(
              b - k.oz * C + k.ox * 0.04,
              k.y - 0.05,
              w + k.ox * C + k.oz * 0.04,
              S + l.range(-0.25, 0.25),
              l.range(0.9, 1.35),
            ),
            {
              shadow: !1,
              tint: Ht([1, 1, 0.94], l.range(0.88, 1.06)),
              rank: gs(b + A * 0.37, w - A * 0.21, 0.5, 0.25),
            },
          );
        }
      }
      const T = M > 0.3 || k.ox < -0.3 ? 0.2 : M > -0.5 ? 0.06 : 0;
      if (!x && l.chance(T)) {
        const E = Math.max(0.02, k.inset - 0.26);
        n.add(
          l.pick(t.vines),
          ae(
            k.x - k.ox * E,
            k.y - 0.12,
            k.z - k.oz * E,
            S,
            l.range(0.9, 1.25),
            l.range(0.7, Math.max(0.8, Math.min(1.7, k.y - 0.9))),
          ),
          { shadow: !1, tint: Ht([1, 1, 1], l.range(0.85, 1.08)), rank: gs(k.x, k.z, 0.5, 0.3) },
        );
      }
      if (M > -0.2 && l.chance(0.07)) {
        n.add(
          l.pick(t.brackets),
          ae(k.x - k.ox * 0.06, l.range(0.28, 0.48), k.z - k.oz * 0.06, S, l.range(0.85, 1.3)),
          { shadow: !1, tint: Ht([1, 0.96, 0.9], l.range(0.84, 1.06)), glow: 0, rank: gs(k.x, k.z) },
        );
      }
      if (l.chance(0.4)) {
        const E = l.range(0.28, 0.5),
          A = l.range(-0.4, 0.4),
          C = k.x - k.ox * 0.22 - k.oz * A,
          R = k.z - k.oz * 0.22 + k.ox * A;
        e.riverDist(C, R) > 0.2 &&
          n.add(l.pick(t.rocks), ae(C, -0.04, R, l.range(0, 6.28), E, E * l.range(0.7, 1.05)), {
            tint: Ht([1, 1, 1], l.range(0.82, 1.05)),
            rank: gs(C, R, 0.5, 0.25),
          });
      }
    }
  });
}

function tF(n, t, e, s, i, a) {
  const o = e.map,
    r = o.bound,
    l = new ke(777),
    c = 1.05;
  for (let v = -r; v <= r; v += c)
    for (let _ = -r; _ <= r; _ += c) {
      const k = _ + l.range(-0.5, 0.5) * c,
        M = v + l.range(-0.5, 0.5) * c,
        S = l.next(),
        b = un(k * 0.11, M * 0.11, 3, 19);
      // 严格避开石板兵线、高地石砖与塔基石座，绝不让草丛长进石砖里
      if (
        !e.clutterOk(k, M, 1.45) ||
        e.baseDist(k, M) < 1.35 ||
        e.padDist(k, M) < 1.15 ||
        e.bushDist(k, M) < 0.35 ||
        e.campDist(k, M) < -0.6
      )
        continue;
      const T = (e.solidDist(k, M, 4) < 1.6 ? 0.55 : 0.16 + Math.max(0, b - 0.45) * 1.5) * s;
      if (S > T) continue;
      const E = e.heightAt(k, M) - 0.02,
        A = l.next(),
        C = un(k * 0.07 + 31, M * 0.07, 2, 23);
      if (A < 0.05 + Math.max(0, C - 0.52) * 0.7)
        n.add(l.pick(t.flowers), ae(k, E, M, l.range(0, 6.28), l.range(1.3, 1.9)), {
          tint: p3[Math.floor(C * 5.99 + l.range(0, 0.8)) % p3.length],
          shadow: !1,
          maskedTint: !0,
          rank: gs(k, M, 0.55, 0.25),
        });
      else {
        const R = 0.88 + b * 0.24;
        n.add(l.pick(t.tufts), ae(k, E, M, l.range(0, 6.28), l.range(0.9, 1.6)), {
          shadow: !1,
          tint: [R * 0.97, R, R * 0.9],
          rank: gs(k, M),
        });
      }
    }
  // 兵线边缘草丛花坛的镶边石块：在草丛与石板路相接处补上几颗半埋苔石，让草丛自然嵌在路边泥床里
  {
    const bk = new ke(6161);
    for (const poly of o.bushes) {
      for (let bi = 0; bi < poly.length; bi++) {
        const p0 = poly[bi],
          p1 = poly[(bi + 1) % poly.length],
          segLen = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        if (segLen < 1.4) continue;
        const nx = (p1.y - p0.y) / segLen,
          nz = -(p1.x - p0.x) / segLen,
          mid = { x: (p0.x + p1.x) * 0.5 + nx * 0.2, y: (p0.y + p1.y) * 0.5 + nz * 0.2 },
          out = yo(mid, poly) ? -1 : 1;
        for (let step = 0.8; step < segLen - 0.5; step += bk.range(1.5, 2.6)) {
          const px = p0.x + ((p1.x - p0.x) * step) / segLen + nx * out * bk.range(0.12, 0.32),
            pz = p0.y + ((p1.y - p0.y) * step) / segLen + nz * out * bk.range(0.12, 0.32);
          if (
            e.solidDist(px, pz) < 0.28 ||
            e.riverDist(px, pz) < 0.8 ||
            e.baseDist(px, pz) < 0.9 ||
            e.laneDist(px, pz) > 1.2
          )
            continue;
          const sc = bk.range(0.22, 0.38);
          n.add(bk.pick(t.rocks), ae(px, e.heightAt(px, pz) - 0.05, pz, bk.range(0, 6.28), sc, sc * 0.62), {
            shadow: !1,
            tint: Ht([0.84, 0.88, 0.78], bk.range(0.88, 1.06)),
            rank: gs(px, pz, 0.45, 0.25),
          });
        }
      }
    }
  }
  e.walls.forEach((v, _) => {
    const k = new ke(8800 + _ * 13),
      M = v.poly;
    for (let S = 0; S < M.length; S++) {
      const b = M[S],
        w = M[(S + 1) % M.length],
        T = Math.hypot(w.x - b.x, w.y - b.y),
        E = (w.y - b.y) / T,
        A = -(w.x - b.x) / T,
        C = { x: (b.x + w.x) / 2 + E * 0.2, y: (b.y + w.y) / 2 + A * 0.2 },
        R = yo(C, M) ? -1 : 1;
      for (let I = k.range(0.3, 1.2); I < T; I += k.range(0.7, 1.9)) {
        const P = k.range(0.05, 0.42),
          F = b.x + ((w.x - b.x) * I) / T + E * R * P,
          L = b.y + ((w.y - b.y) * I) / T + A * R * P;
        if (
          e.solidDist(F, L) < 0.02 ||
          e.laneDist(F, L) < 0.6 ||
          e.riverDist(F, L) < 0.3 ||
          e.baseDist(F, L) < 0.4 ||
          e.padDist(F, L) < 0.4
        )
          continue;
        const B = e.heightAt(F, L),
          G = k.next(),
          onStone = e.laneDist(F, L) < 1.25 || e.baseDist(F, L) < 1.15 || e.padDist(F, L) < 0.95;
        if (G < 0.34 || onStone) {
          if (onStone && G >= 0.42) continue;
          const q = k.range(0.16, 0.34) * (P < 0.2 ? 1.25 : 1);
          n.add(k.pick(t.rocks), ae(F, B, L, k.range(0, 6.28), q, q * k.range(0.7, 1.1)), {
            shadow: !1,
            tint: Ht([1, 1, 1], k.range(0.85, 1.08)),
            rank: gs(F, L, 0.5, 0.25),
          });
        } else if (G < 0.56)
          n.add(k.pick(t.ferns), ae(F, B - 0.02, L, k.range(0, 6.28), k.range(0.8, 1.25)), {
            shadow: !1,
            tint: Ht([1, 1, 1], k.range(0.85, 1.05)),
            rank: gs(F, L),
          });
        else if (G < 0.66) {
          const q = k.chance(0.4) && a.claim(F, L),
            et = q ? Pt(u3(e, F, L, k), [1, 1, 1], 0.2) : k.pick([yt(14182458), yt(14725232), yt(13208170)]);
          (n.add(k.pick(t.mushrooms), ae(F, B, L, k.range(0, 6.28), k.range(1, 1.5)), {
            shadow: !1,
            tint: et,
            maskedTint: !0,
            glow: q ? 1 : 0,
            rank: q ? li : gs(F, L, 0.4, 0.3),
          }),
            q && i.glows.push({ x: F, z: L, y: B + 0.03, r: 1.1, color: et }));
        } else
          G < 0.7 && P > 0.15
            ? a.claim(F, L) &&
              (n.add(k.pick(t.lanterns), ae(F, B, L, k.range(0, 6.28), k.range(0.5, 0.68)), { shadow: !1 }),
              i.glows.push({ x: F, z: L, y: B + 0.03, r: 1.3, color: zx }))
            : G < 0.86 &&
              n.add(k.pick(t.tufts), ae(F, B - 0.02, L, k.range(0, 6.28), k.range(1.3, 2)), {
                shadow: !1,
                rank: gs(F, L),
              });
      }
    }
  });
  // 野猪城河道中段：彻底清除原版荷叶/莲花/发光水晶/风铃花，换为漂流浮木、苔藓涉水礁石、铁箍酿酒桶与河岸木桩
  const f = e.riverLine,
    d = f[0],
    h = f[f.length - 1],
    u = Math.hypot(h.x - d.x, h.y - d.y),
    m = (h.x - d.x) / u,
    x = (h.y - d.y) / u,
    flowAng = Math.atan2(-x, m),
    p = new ke(1212),
    g = o.riverWidth / 2;
  for (let v = 3.2; v < u - 3.2; v += 3.1) {
    const _ = (p.chance(0.5) ? 1 : -1) * p.range(g - 3.4, g - 1.1),
      k = d.x + m * v - x * _,
      M = d.y + x * v + m * _;
    if (e.boundDist(k, M) < 2.4 || e.laneDist(k, M) < 1.8 || e.campDist(k, M) < 1.2) continue;
    const S = p.next();
    if (S < 0.34) {
      // 顺流斜卡在浅滩的漂流圆木 + 偶发一只卡在旁边的铁箍酿酒木桶
      const yaw = flowAng + p.range(-0.65, 0.65),
        sc = p.range(0.88, 1.24);
      n.add(t.lilyPads[1], ae(k, Fn - 0.02, M, yaw, sc, sc * p.range(0.9, 1.15)), {
        tint: Ht([0.96, 0.94, 0.9], p.range(0.86, 1.06)),
      });
      if (p.chance(0.45)) {
        const bx = k + Math.cos(yaw + 1.2) * p.range(0.65, 1.05),
          bz = M + Math.sin(yaw + 1.2) * p.range(0.65, 1.05);
        if (e.heightAt(bx, bz) < Fn - 0.05) {
          n.add(t.lotusBud, ae(bx, Fn - 0.03, bz, p.range(0, 6.28), p.range(0.88, 1.18)), {
            tint: Ht([1, 0.97, 0.92], p.range(0.88, 1.06)),
          });
        }
      }
      p.chance(0.7) && i.ripples.push({ x: k, z: M, r: 1.25 });
    } else if (S < 0.64) {
      // 半浸水面的苔藓玄武岩礁石群 + 激起的水纹
      const sc = p.range(0.82, 1.28);
      n.add(t.lilyPads[0], ae(k, Fn - 0.04, M, p.range(0, 6.28), sc, sc * p.range(0.85, 1.2)), {
        tint: Ht([0.86, 0.9, 0.92], p.range(0.86, 1.08)),
      });
      if (p.chance(0.42)) {
        const bx = k + p.range(-0.9, 0.9),
          bz = M + p.range(-0.9, 0.9),
          rs = p.range(0.28, 0.52);
        n.add(p.pick(t.rocks), ae(bx, e.heightAt(bx, bz) + 0.05, bz, p.range(0, 6.28), rs, rs * 0.85), {
          tint: [0.76, 0.82, 0.84],
        });
      }
      p.chance(0.65) && i.ripples.push({ x: k, z: M, r: 1.05 });
    } else if (S < 0.82) {
      // 湿润黑岩破浪乱石滩
      const b = 2 + p.int(2);
      for (let w = 0; w < b; w++) {
        const T = p.range(0.26, 0.54) * (w === 0 ? 1.25 : 0.78),
          E = k + p.range(-0.75, 0.75) * (w ? 1 : 0.2),
          A = M + p.range(-0.75, 0.75) * (w ? 1 : 0.2);
        n.add(p.pick(t.rocks), ae(E, e.heightAt(E, A) + 0.04, A, p.range(0, 6.28), T, T * 0.85), {
          tint: [0.78, 0.83, 0.86],
        });
      }
      p.chance(0.55) && i.ripples.push({ x: k, z: M, r: 0.95 });
    } else {
      // 孤零零顺水打转的野猪酒桶
      n.add(t.lotusBud, ae(k, Fn - 0.03, M, p.range(0, 6.28), p.range(0.95, 1.25)), {
        tint: Ht([1, 0.96, 0.9], p.range(0.88, 1.05)),
      });
      i.ripples.push({ x: k, z: M, r: 0.9 });
    }
  }
  // 河岸粗糙铁箍木桩界标（彻底取代原版发光蓝风铃花）
  const y = new ke(2323);
  for (let v = 3; v < u - 3; v += 5.4) {
    const k = (y.chance(0.5) ? 1 : -1) * (g + y.range(0.75, 1.35)),
      M = d.x + m * v - x * k,
      S = d.y + x * v + m * k,
      b = y.range(0.85, 1.15),
      w = y.range(0, 6.28);
    if (
      e.boundDist(M, S) < 2.2 ||
      e.laneDist(M, S) < 1.6 ||
      e.solidDist(M, S) < 0.45 ||
      e.bushDist(M, S) < 0.45 ||
      e.campDist(M, S) < 0.7 ||
      !a.claim(M, S, 8.5)
    )
      continue;
    n.add(y.pick(t.bells), ae(M, e.heightAt(M, S) - 0.03, S, w, b), {
      tint: Ht([1, 0.96, 0.9], y.range(0.86, 1.06)),
      glow: 0,
    });
  }
  // 河崖脚野生峡谷荆棘莎草与枯木根（取代香蒲芦苇）
  e.walls.forEach((v, _) => {
    const k = new ke(6100 + _ * 7),
      M = v.poly;
    for (let S = 0; S < M.length; S++) {
      const b = M[S],
        w = M[(S + 1) % M.length],
        T = Math.hypot(w.x - b.x, w.y - b.y),
        E = (w.y - b.y) / T,
        A = -(w.x - b.x) / T,
        C = { x: (b.x + w.x) / 2 + E * 0.2, y: (b.y + w.y) / 2 + A * 0.2 },
        R = yo(C, M) ? 1 : -1;
      for (let I = k.range(0.3, 1.1); I < T; I += k.range(1.0, 1.85)) {
        const P = b.x + ((w.x - b.x) * I) / T + E * R * 0.18,
          F = b.y + ((w.y - b.y) * I) / T + A * R * 0.18;
        e.riverDist(P, F) > 1.1 ||
          e.laneDist(P, F) < 1.3 ||
          (k.chance(0.72) &&
            n.add(
              k.pick(t.reeds),
              ae(P, Math.min(0, e.heightAt(P, F)) - 0.04, F, k.range(0, 6.28), k.range(0.82, 1.2)),
              { shadow: !1, tint: Ht([0.92, 0.96, 0.88], k.range(0.84, 1.05)), rank: gs(P, F, 0.55, 0.25) },
            ));
      }
    }
  });
}

const nl = yt(Yt.env.rockDark),
  cr = yt(Yt.env.rock),
  e0 = yt(Yt.env.rockLight),
  rp = yt(Yt.env.rockWarm),
  sl = yt(Yt.env.moss),
  eF = yt(0x476832),
  N_ = yt(0x61823c),
  F_ = yt(0x2d3238),
  nF = yt(0x7c744c),
  sF = yt(Yt.env.fog),
  wr = 2.7,
  g1 = wr + 0.2,
  _0 = 0.55,
  w8 = -2.1,
  m3 = 0.9,
  M8 = 0.92;

function iF(n) {
  const t = n.map.bound,
    e = (a, o) => ci(t - 13, t - 1.5, o),
    s = (a, o) => {
      const r = Math.atan2(o, a);
      return 17.5 + un(Math.cos(r) * 2.2 + 5, Math.sin(r) * 2.2 + 5, 3, 91) * 4.5;
    };
  return {
    heightAt: (a, o) => {
      const r = Math.max(Math.abs(a), Math.abs(o)) - t,
        l = e(a, o),
        c = (un(a * 0.07 + 3.1, o * 0.07 + 1.7, 3, 57) - 0.35) * 3.2 * ci(1.5, 8, r),
        f = s(a, o),
        d = ci(f - 5, f, r),
        h = wr + 0.12 + c * (1 - d * 0.7) - d * 0.5,
        u = w8 - 0.045 * r + (un(a * 0.11, o * 0.11, 2, 61) - 0.5) * 0.65;
      let m = Mn(h, u, l);
      const x = n.riverDist(a, o);
      // 左上角入水口与右下角出水口外侧挖出深切峡谷引水槽/跌水河床，水流不悬浮在草皮上
      if (x < 5.5) {
        const ch = ci(5.5, -0.5, x);
        if (a < 0 && o < 0) m -= ch * (1.25 + ci(12, 0, r) * 0.55);
        else if (a > 0 && o > 0) m -= ch * (1.35 + ci(0, 14, r) * 1.15);
        else m -= ch * Mn(0.2, 0.65, l);
      }
      return m;
    },
    southWeight: e,
    edgeDist: s,
  };
}

function aF(n, t) {
  // 蓝方左下角 (-n, +n) 与红方右上角 (+n, -n) 加 45° 倒角后呈圆形墙体向外围住小店
  const s = [],
    i = [],
    ch = 7.2,
    R = 5.35,
    blCx = -n - 1.5,
    blCz = n + 1.5,
    trCx = n + 1.5,
    trCz = -n - 1.5,
    pushSeg = (x0, y0, x1, y1) => {
      const l = Math.hypot(x1 - x0, y1 - y0),
        c = Math.max(1, Math.round(l / t));
      for (let f = 0; f < c; f++) s.push({ x: x0 + ((x1 - x0) * f) / c, y: y0 + ((y1 - y0) * f) / c });
    },
    pushArc = (cx, cy, r, a0, a1) => {
      const l = Math.abs(a1 - a0) * r,
        c = Math.max(3, Math.round(l / (t * 0.85)));
      for (let f = 0; f < c; f++) {
        const a = a0 + ((a1 - a0) * f) / c;
        s.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
      }
    };
  // Side 0: 西墙 (-n,-n) -> (-n, n-ch) -> 倒角 -> 蓝方圆形小店壁前半段 (-120° -> -225°)
  i.push(s.length);
  const blA0 = (-Math.PI * 2) / 3,
    blAmid = (-Math.PI * 5) / 4,
    blA1 = (-Math.PI * 11) / 6;
  pushSeg(-n, -n, -n, n - ch);
  pushSeg(-n, n - ch, blCx + Math.cos(blA0) * R, blCz + Math.sin(blA0) * R);
  pushArc(blCx, blCz, R, blA0, blAmid);
  // Side 1: 蓝方圆形小店壁后半段 (-225° -> -330°) -> 倒角 -> 南墙 (-n+ch, n) -> (n, n)
  i.push(s.length);
  pushArc(blCx, blCz, R, blAmid, blA1);
  pushSeg(blCx + Math.cos(blA1) * R, blCz + Math.sin(blA1) * R, -n + ch, n);
  pushSeg(-n + ch, n, n, n);
  // Side 2: 东墙 (n, n) -> (n, -n+ch) -> 倒角 -> 红方圆形小店壁前半段 (+60° -> -45°)
  i.push(s.length);
  const trA0 = Math.PI / 3,
    trAmid = -Math.PI / 4,
    trA1 = (-Math.PI * 5) / 6;
  pushSeg(n, n, n, -n + ch);
  pushSeg(n, -n + ch, trCx + Math.cos(trA0) * R, trCz + Math.sin(trA0) * R);
  pushArc(trCx, trCz, R, trA0, trAmid);
  // Side 3: 红方圆形小店壁后半段 (-45° -> -150°) -> 倒角 -> 北墙 (n-ch, -n) -> (-n, -n)
  i.push(s.length);
  pushArc(trCx, trCz, R, trAmid, trA1);
  pushSeg(trCx + Math.cos(trA1) * R, trCz + Math.sin(trA1) * R, n - ch, -n);
  pushSeg(n - ch, -n, -n, -n);
  return { pts: s, sideStart: i };
}

const rh = 7,
  oF = rh,
  vl = 8,
  rF = rh + vl + 4;

function lF(n, t, e, s) {
  const i = [],
    a = n.map.bound,
    { pts: o, sideStart: r } = aF(a, 1.25),
    l = Px(o),
    c = l.length,
    f = yt(Yt.blue.stone),
    d = yt(Yt.blue.stoneDark),
    h = yt(6969954),
    u = yt(Yt.red.stoneDark),
    m = (g) => {
      const y = g ? h : f,
        v = g ? u : d,
        _ = g ? 1 : 0.8;
      return {
        top: Ht(Pt(v, y, g ? 0.75 : 0.45), _),
        face: Ht(Pt(v, y, g ? 0.55 : 0.3), _),
        outer: Ht(v, g ? 0.9 : 0.75),
        foot: Ht(v, g ? 0.7 : 0.58),
      };
    },
    x = [m(!1), m(!0)],
    p = (g, y, v) => {
      const _ = t.southWeight(g.x, g.z),
        k = y * 13 + 7,
        M = (nn(k, v, 5) - 0.5) * 0.1,
        S = nn(y, 77, 3) < 0.15 ? 1 : 0,
        dBayBL = Math.hypot(g.x + a + 1.5, g.z - a - 1.5),
        dBayTR = Math.hypot(g.x - a - 1.5, g.z + a + 1.5),
        inShopBay = Math.min(dBayBL, dBayTR) < 9.5,
        b = n.baseDist(g.x - g.nx * 0.5, g.z - g.nz * 0.5) < 0.4 || inShopBay,
        w = ci(0.6, -0.8, n.riverDist(g.x, g.z)),
        T = w * _,
        E = w * (1 - _),
        A = b ? g1 : Mn(wr + (un(g.s * 0.22, 3.3, 3, 15) - 0.5) * 1.15, wr, E),
        C = Mn(0.95 + (un(g.s * 0.48, 8.1, 2, 21) - 0.5) * 1.05, m3, E),
        R = globalThis.__sfFlipTeams ? g.x - g.z <= 0 : g.x - g.z > 0,
        I = x[R ? 1 : 0];
      let P,
        F,
        L,
        B = 1,
        G = 1;
      const q = 0.9 + nn(y, 31, 9) * 0.2,
        et = y % 2 === 0 ? 1.06 : 0.93,
        ct = nn(Math.floor(y / 3), 41, 17) < 0.3;
      if (v < rh) {
        const rt = !b && nn(y, 53, 29) < 0.2 ? 1 : 0,
          mt = b ? 0 : ((nn(y, 19, 77) - 0.5) * 0.6 + rt * 0.3) * (1 - E),
          nt = b
            ? [
                [0, -0.05],
                [0.03, 0.13],
                [_0 - 0.07, 0.15],
                [_0, A * 0.5],
                [_0 + 0.01, A - 0.2],
                [_0 + 0.02, A - 0.03],
                [_0 + 0.12, A],
              ]
            : [
                [0, -0.05 - E * 0.7],
                [Math.max(0.04, 0.08 + M * 0.6 + S * 0.1 + mt * 0.25), C - 0.1],
                [Math.max(0.2, 0.28 + M + S * 0.08 + mt * 0.6), C + 0.06],
                [Math.max(0.26, 0.36 + M + S * 0.14 + mt), Mn(C, A, 0.5)],
                [Math.max(0.34, 0.46 + M + S * 0.12 + mt), Mn(C, A, 0.82)],
                [Math.max(0.42, 0.56 + M + S * 0.1 + mt * 0.8), A - 0.12],
                [0.98 + Math.max(0, mt * 0.4), A],
              ],
          H = (0.18 + un(g.s * 0.24, 9.3, 2, 41) * 0.3) * (1 - T),
          st = [
            [0, -0.06 - T * 0.42],
            [0.08 + M * 0.35, H * 0.86 - T * 0.48],
            [0.26 + M * 0.45, H - T * 0.52],
            [0.54 + M * 0.35, H * 0.85 - 0.08 - T * 0.58],
            [0.72, H * 0.35 - 0.36 - T * 0.78],
            [0.88, -0.68 - T * 0.88],
            [1.12, Mn(-1.18, w8, 0.82) - T * 0.75],
          ];
        ((P = Mn(nt[v][0], st[v][0], _)), (F = Mn(nt[v][1], st[v][1], _)));
        // 蓝方左下角圆形小店围墙：南缘压低为 1.18m 矮石城垛（绝不挡镜头），向西墙自然抬高衔接主城墙
        const blBayM = ci(9.4, 6.2, dBayBL);
        if (blBayM > 0) {
          const westRise = ci(a + 3.2, a - 4.0, g.z),
            blH = Mn(1.18, g1, westRise),
            blProf = [
              [0, -0.05],
              [0.03, 0.13],
              [_0 - 0.07, 0.15],
              [_0, blH * 0.52],
              [_0 + 0.01, blH - 0.15],
              [_0 + 0.02, blH - 0.02],
              [_0 + 0.12, blH],
            ];
          P = Mn(P, blProf[v][0], blBayM);
          F = Mn(F, blProf[v][1], blBayM);
        }
        const tt = ct ? Pt(e0, rp, 0.55) : Pt(sl, N_, 0.5),
          it = 0.92 + nn(y >> 1, 7, 63) * 0.16,
          D = [
            Pt(nl, cr, 0.2),
            Pt(nl, cr, 0.65 - S * 0.3),
            Pt(e0, sl, nn(y, 5, 51) * 0.4),
            Ht(cr, it),
            Ht(Pt(cr, nl, 0.25), 2 - it),
            ct ? Pt(cr, e0, 0.45) : Pt(cr, sl, 0.55),
            tt,
          ],
          Q = [
            I.foot,
            Ht(I.face, et),
            Ht(I.face, 0.9),
            Ht(I.face, et),
            Ht(I.face, et * 1.04),
            Ht(I.top, et),
            I.top,
          ],
          $ = un(g.s * 0.31, 5.7, 2, 19),
          ut = Pt(Pt(e0, rp, 0.6), sl, ci(0.5, 0.75, $) * 0.6),
          N = [
            Ht(cr, 0.8),
            Pt(e0, sl, $ * 0.5),
            ut,
            Ht(ut, 1.04),
            Ht(Pt(e0, rp, 0.7), 0.8),
            Ht(nl, 0.66 * et),
            Ht(nl, 0.5 * et),
          ],
          J = [
            I.foot,
            Ht(I.face, et),
            Ht(I.top, et),
            Ht(I.top, et),
            Ht(I.top, 1.06),
            Ht(I.outer, et),
            Ht(I.foot, et),
          ],
          Z = ci(0.1, 0.6, -(g.nx * mf.x + g.nz * mf.y)),
          ot = v >= 1 && v <= 5,
          j = b ? Q[v] : ot ? Ht(D[v], 0.82 * Mn(1, 0.8, Z) * (1 - rt * 0.2)) : D[v],
          at = b ? J[v] : N[v];
        ((L = Pt(j, at, _ * (1 - blBayM * 0.85))),
          v === 0
            ? (B = Mn(b ? 0.6 : 0.72, 0.72, _))
            : ot && !b
              ? (B = Mn(1 - Z * 0.27 - rt * 0.2, v >= 5 ? 0.7 : 1, _))
              : b && v === 2 && (B = 0.75),
          v === rh - 1 && (B = Mn(B, 0.55, _)),
          b && (G = 0.3),
          E > 0 && v >= 3 && ((F -= E * (v === 3 ? 0.22 : M8)), (L = Pt(L, [0.18, 0.25, 0.24], E * 0.7))),
          E > 0 && v < 3 && (L = Pt(L, [0.12, 0.17, 0.17], E * 0.78)),
          T > 0 && (L = Pt(L, [0.16, 0.23, 0.22], T * 0.72)));
      } else {
        const rt = t.edgeDist(g.x, g.z) * Mn(1, 0.93, _),
          mt = [2, 3.6, 5.6, 8, 10.6, 13.2, rt - 2.2, rt],
          nt = v - oF;
        if (nt < vl) {
          ((P = mt[nt]), nt < vl - 2 && (P = Math.min(P, rt - 3 - (vl - 2 - nt) * 0.4)));
          const H = g.x + g.nx * P * g.miter,
            st = g.z + g.nz * P * g.miter;
          F = t.heightAt(H, st);
          const tt = un(H * 0.16, st * 0.16, 3, 33),
            it = un(H * 0.05 + 4, st * 0.05, 2, 71);
          let D = Pt(eF, N_, tt);
          ((D = Pt(D, nF, ci(0.55, 0.75, it) * 0.6)),
            (D = Ht(D, Mn(1, 0.6, _))),
            (D = Pt(D, sF, ci(4, 40, P) * 0.55)),
            nt === 0 && (D = ct ? Pt(Pt(e0, sl, 0.6 + _ * 0.3), D, 0.5) : Pt(sl, D, 0.6)),
            nt === vl - 1 && (D = Pt(e0, rp, 0.5)),
            b && nt === 0 && (D = Pt(Pt(I.top, D, 0.45), D, _)),
            (L = D),
            (G = nt === vl - 1 ? 1 : nt === 0 ? 0.6 : h3));
        } else {
          const H = nt - vl,
            st = [
              [0.9, -3.5],
              [2.4, -14],
              [3.2, -30],
              [5.5, -52],
            ][H];
          ((P = rt + st[0] + (nn(k, v, 81) - 0.5) * 0.9),
            (F =
              t.heightAt(g.x + g.nx * rt * g.miter, g.z + g.nz * rt * g.miter) +
              st[1] +
              (nn(k, v, 83) - 0.5) * 2.5),
            (L = [cr, Pt(cr, nl, 0.6), Pt(nl, F_, 0.5), F_][H]));
        }
      }
      return { t: P * g.miter, y: F, color: Ht(L, q), ao: B, tex: G };
    };
  for (let g = 0; g < 4; g++) {
    const y = r[g],
      v = g === 3 ? c : r[g + 1],
      _ = [],
      k = [];
    for (let b = y; b <= v; b++) (_.push(l[b % c]), k.push(b % c));
    const M = new Be();
    (y8(
      M,
      _,
      !1,
      rF,
      (b, w, T) => p(b, k[w], T),
      (b) => (b < rh - 1 ? Ir : Lx),
    ),
      M.computeNormals(24));
    const S = new Sn(M.build(), s);
    ((S.name = `border:${g}`),
      (S.castShadow = !0),
      (S.receiveShadow = !0),
      (S.matrixAutoUpdate = !1),
      e.add(S),
      i.push(S));
  }
  return i;
}

function cF(n, t, e, s, i) {
  const a = e.map.bound,
    o = new ke(31415),
    r = a + 26,
    l = 2.8,
    c = [];
  for (let p = -r; p <= r; p += l)
    for (let g = -r; g <= r; g += l) {
      const y = g + o.range(-0.5, 0.5) * l,
        v = p + o.range(-0.5, 0.5) * l,
        _ = Math.max(Math.abs(y), Math.abs(v)) - a;
      if (_ < 1.4) continue;
      const k = s.edgeDist(y, v);
      if (_ > k - 1.6) continue;
      const M = s.southWeight(y, v);
      if (
        e.riverDist(y, v) < 1.6 ||
        (M > 0.5 && _ < 3.6) ||
        (e.baseDist(y, v, 12) < 4.2 && _ < 3.4) ||
        Math.min(Math.hypot(y + a + 1.5, v - a - 1.5), Math.hypot(y - a - 1.5, v + a + 1.5)) < 8.4
      )
        continue;
      const b = s.heightAt(y, v),
        w = o.next(),
        T = 0.5 + un(y * 0.05, v * 0.05, 2, 12) * 0.5;
      if (w < (0.62 * T + 0.16) * (_ < 9 ? 1.3 : 1)) {
        let E = !0;
        for (let L = c.length - 1; L >= Math.max(0, c.length - 60); L--) {
          const B = c[L];
          Math.hypot(B[0] - y, B[1] - v) < 1.7 && (E = !1);
        }
        if (!E) continue;
        c.push([y, v, 1]);
        const A = y < -a && _ < 7 ? Ir : _ > 9 && gs(y, v, 0.6, 0.4) !== li ? x8 : li,
          C = o.chance(0.42 + (v < 0 ? 0.2 : 0)),
          R = un(y * 0.04 + 9, v * 0.04, 2, 88),
          I = o.range(0.85, 1.08) * (M > 0.5 ? 0.72 : 1),
          P = ci(4, 34, _) * 0.5,
          F = [I * (0.95 + R * 0.25) * (1 + P * 0.5), I * (1 + P * 0.62), I * (1 - R * 0.25) * (1 + P * 1.1)];
        if (C) {
          const L = o.range(0.85, 1.35) * (M > 0.5 ? 0.8 : 1);
          n.add(o.pick(t.pines), ae(y, b - 0.1, v, o.range(0, 6.28), L, L * o.range(0.9, 1.2)), {
            tint: F,
            rank: A,
          });
        } else {
          const L = o.range(1, 1.55) * (M > 0.5 ? 0.8 : 1);
          n.add(
            o.pick(_ < 3.2 ? t.trees : t.farTrees),
            ae(y, b - 0.1, v, o.range(0, 6.28), L, L * o.range(0.95, 1.15)),
            { tint: F, rank: A },
          );
        }
      } else if (w < 0.74) {
        const E = o.range(0.7, 1.9);
        n.add(o.pick(t.boulders), ae(y, b - 0.1, v, o.range(0, 6.28), E, E * o.range(0.8, 1.5)), {
          tint: Ht([1, 1, 1], o.range(0.9, 1.1)),
          rank: li,
        });
      } else if (w < 0.8)
        n.add(o.pick(t.shrubs), ae(y, b - 0.05, v, o.range(0, 6.28), o.range(1, 1.7)), { rank: li });
      else if (w < 0.818 && _ > 4 && M < 0.5) {
        const A = o.range(1.4, 2.4);
        n.add(
          o.pick(t.bigCrystals),
          ae(y, b - 0.2, v, o.range(0, 6.28), A, A, o.range(-0.16, 0.16), o.range(-0.16, 0.16)),
          { tint: Ht([0.96, 0.93, 0.86], o.range(0.9, 1.06)), glow: 0, rank: li },
        );
      } else
        w < 0.835 &&
          M < 0.5 &&
          n.add(
            o.pick(t.tallPillars),
            ae(
              y,
              b - 0.12,
              v,
              o.range(0, 6.28),
              o.range(1.2, 1.75),
              o.range(1.2, 1.95),
              o.range(-0.1, 0.1),
              o.range(-0.1, 0.1),
            ),
            { tint: [0.94, 0.9, 0.84], glow: 0, rank: li },
          );
    }
  // ── 地图下边缘(南沿)自然石坎过渡：打破死板直线黄草带，用错落岩块 + 压暗苔蕨自然收口 ──
  const f = new ke(16180);
  for (let p = -a + 1.2; p < a - 1.2; p += f.range(1.15, 2.65)) {
    const g = a + f.range(0.18, 0.56);
    if (e.riverDist(p, g) < 4.2 || e.baseDist(p, a - 0.6) < 0.4) continue;
    const rimH = 0.14 + un(p * 0.24, 9.3, 2, 41) * 0.26,
      y = f.next();
    if (y < 0.42) {
      const rs = f.range(0.28, 0.62);
      n.add(f.pick(t.rocks), ae(p, rimH - 0.1, g, f.range(0, 6.28), rs * 1.15, rs * 0.72), {
        tint: Ht([0.78, 0.76, 0.72], f.range(0.84, 1.06)),
        rank: gs(p, g, 0.5, 0.25),
      });
    } else if (y < 0.74) {
      n.add(f.pick(t.drapes), ae(p, rimH - 0.04, g + 0.16, -Math.PI / 2 + f.range(-0.45, 0.45), f.range(0.68, 1.08)), {
        shadow: !1,
        tint: Ht([0.62, 0.74, 0.52], f.range(0.76, 0.96)),
        rank: gs(p, g, 0.5, 0.25),
      });
    } else if (y < 0.9) {
      n.add(f.pick(t.ferns), ae(p, rimH - 0.06, g - 0.08, f.range(0, 6.28), f.range(0.62, 0.95)), {
        shadow: !1,
        tint: Ht([0.68, 0.78, 0.56], f.range(0.8, 1.0)),
        rank: gs(p, g),
      });
    } else {
      n.add(f.pick(t.vines), ae(p, rimH - 0.06, g + 0.34, -Math.PI / 2, f.range(0.85, 1.18), f.range(0.9, 1.65)), {
        shadow: !1,
        tint: [0.64, 0.74, 0.54],
      });
    }
  }
  const d = new ke(4409);
  for (let p = -a + 1.0; p < a - 1.0; p += d.range(1.1, 2.5)) {
    const g = a + 1.15 + d.range(0, 0.65);
    if (e.riverDist(p, g) < 4.5) continue;
    const y = d.range(0.32, 0.72);
    n.add(d.pick(t.rocks), ae(p, s.heightAt(p, g) + 0.04, g, d.range(0, 6.28), y, y * d.range(0.72, 1.15)), {
      tint: Ht([0.74, 0.73, 0.7], d.range(0.76, 0.96)),
      rank: gs(p, g, 0.55, 0.25),
    });
  }
  // ── 彻底重塑左上角(西北入水口)与右下角(东南出水口)野猪峡谷水闸/石堰建筑与乱石跌水 ──
  {
    const stone0 = yt(Yt.env.rockDark),
      stone1 = yt(Yt.env.rock),
      stoneHi = yt(Yt.env.rockLight),
      moss = yt(Yt.env.moss),
      wood0 = yt(0x3a2a1d),
      wood1 = yt(0x6e5138),
      iron0 = yt(0x23272c),
      iron1 = yt(0x4b5158),
      tusk0 = yt(0xb5a482),
      tusk1 = yt(0xf0e4c8);

    // 1) 左上角入水口：两座横跨跌水峡口的「玄武岩石拱闸墩 + 粗木过梁 + 被急流撞断的锻铁水闸栅栏 + 獠牙破浪石柱」
    const buildInflowSluice = (cx, cz, yaw, span) => {
      const g = new Be(),
        hw = span * 0.5,
        topY = wr + 0.52;
      for (const sgn of [-1, 1]) {
        const px = sgn * hw;
        // 厚重阶梯玄武岩闸墩（深埋河底到崖顶以上，绝不悬空）
        Ts(g, px, 0.55, 0, 1.25, 1.45, 1.4, {
          detail: 1,
          bump: 0.2,
          seed: 910 + sgn,
          bottom: stone0,
          top: stone1,
          flat: !0,
        });
        Ts(g, px, 1.95, -0.05, 1.08, 1.05, 1.18, {
          detail: 1,
          bump: 0.16,
          seed: 920 + sgn,
          bottom: stone0,
          top: stoneHi,
          flat: !0,
        });
        Ts(g, px, topY + 0.28, -0.05, 1.18, 0.42, 1.28, {
          detail: 0,
          bump: 0.14,
          seed: 930 + sgn,
          bottom: stone1,
          top: Pt(stoneHi, moss, 0.42),
          flat: !0,
        });
        // 墩前斜翘向河心的野猪象牙破浪石饰
        gn(
          g,
          [
            [px - sgn * 0.45, 1.35, 0.72, 0.17],
            [px - sgn * 0.82, 1.85, 1.12, 0.11],
            [px - sgn * 0.68, 2.48, 1.24, 0.03],
          ],
          { sides: 6, c0: tusk0, c1: tusk1, cap: !0 },
        );
      }
      // 跨过瀑布崖口的双层粗重原木闸梁 + 黑铁包角箍
      for (const dy of [0, 0.42]) {
        gn(
          g,
          [
            [-hw - 0.6, topY - 0.15 + dy, 0.08, 0.25],
            [0, topY + 0.06 + dy, 0.14, 0.28],
            [hw + 0.6, topY - 0.15 + dy, 0.08, 0.25],
          ],
          { sides: 6, c0: wood0, c1: wood1, cap: !0 },
        );
      }
      for (const fx of [-hw * 0.58, 0, hw * 0.58]) {
        gn(
          g,
          [
            [fx - 0.12, topY + 0.12, 0.12, 0.34],
            [fx + 0.12, topY + 0.12, 0.12, 0.34],
          ],
          { sides: 6, c0: iron0, c1: iron1 },
        );
      }
      // 从木梁下垂但中段被急流冲断弯折的生锈铁栅栏齿（中间留空让瀑布奔涌）
      for (let k = -3; k <= 3; k++) {
        const bx = (k / 3.6) * (hw - 0.55),
          midGap = Math.abs(k) <= 1,
          drop = midGap ? 0.78 : 1.55,
          bendZ = midGap ? 0.58 : 0.22;
        gn(
          g,
          [
            [bx, topY - 0.12, 0.1, 0.065],
            [bx, topY - 0.12 - drop * 0.55, 0.1 + bendZ * 0.45, 0.058],
            [bx + (k > 0 ? 0.08 : -0.08), topY - 0.12 - drop, 0.1 + bendZ, 0.04],
          ],
          { sides: 5, c0: iron0, c1: iron1, cap: !0 },
        );
      }
      // 水口跌水下方的苔藓玄武岩礁石阶
      Ts(g, 0, Fn - 0.08, 1.55, 0.95, 0.52, 0.78, {
        detail: 1,
        bump: 0.24,
        seed: 944,
        bottom: stone0,
        top: Pt(stone1, moss, 0.4),
        flat: !0,
      });
      const built = g.build();
      n.add(built, ae(cx, 0, cz, yaw, 1), { rank: li });
      built.dispose();
    };
    // 北崖口瀑布水闸（面朝 +z）与西崖口瀑布水闸（面朝 +x）
    buildInflowSluice(-a + 3.65, -a - 0.65, 0, 6.4);
    buildInflowSluice(-a - 0.65, -a + 3.65, Math.PI / 2, 6.4);

    // 2) 右下角出水口：「断木铁闸石堰 + 悬崖跌水岩脊 + 冲歪的阻流木桩排」
    const buildOutflowWeir = () => {
      const g = new Be();
      // 东西两侧巨型玄武岩崖咀护岸（深嵌跌水峡口，引导水流冲下深渊）
      const wings = [
        [-4.95, 0.55, 0.35, 1.65, 1.25, 1.95, 951],
        [-5.35, -0.45, 2.25, 1.45, 1.35, 1.7, 952],
        [-4.2, -1.35, 4.4, 1.4, 1.25, 1.85, 953],
        [4.85, 0.25, 0.45, 1.55, 1.2, 1.85, 954],
        [5.25, -0.55, 2.4, 1.4, 1.3, 1.75, 955],
        [4.55, -1.4, 4.6, 1.45, 1.2, 1.8, 956],
      ];
      for (const [wx, wy, wz, rx, ry, rz, sd] of wings) {
        Ts(g, wx, wy, wz, rx, ry, rz, {
          detail: 1,
          bump: 0.24,
          seed: sd,
          bottom: stone0,
          top: Pt(stoneHi, moss, 0.38),
          flat: !0,
        });
      }
      // 跌水唇口中段的分水湿润大岩块（把出水拆成两股奔腾跌水）
      Ts(g, -0.4, Fn - 0.12, 0.55, 1.15, 0.62, 0.95, {
        detail: 1,
        bump: 0.26,
        seed: 960,
        bottom: stone0,
        top: Pt(stone1, moss, 0.45),
        flat: !0,
      });
      Ts(g, 1.85, Fn - 0.32, 1.2, 0.78, 0.48, 0.72, {
        detail: 0,
        bump: 0.24,
        seed: 961,
        bottom: stone0,
        top: stone1,
        flat: !0,
      });
      // 被急流冲歪的铁箍阻流木桩排（拦木坝残骸）
      const pilings = [
        [-3.5, 0.2, 1.15, 0.18, 0.16],
        [-2.35, 0.35, 0.95, 0.24, 0.14],
        [0.45, 0.45, 1.05, 0.28, 0.15],
        [2.75, 0.25, 1.12, 0.2, 0.16],
        [3.65, 0.15, 1.22, 0.12, 0.17],
      ];
      for (const [px, pz, ph, tiltZ, rad] of pilings) {
        gn(
          g,
          [
            [px, Fn - 0.85, pz, rad * 1.1],
            [px, Fn + ph * 0.45, pz + tiltZ * 0.4, rad],
            [px + tiltZ * 0.18, Fn + ph, pz + tiltZ, rad * 0.86],
          ],
          { sides: 6, c0: wood0, c1: wood1, cap: !0 },
        );
        gn(
          g,
          [
            [px + tiltZ * 0.1, Fn + ph * 0.68, pz + tiltZ * 0.65, rad * 1.06],
            [px + tiltZ * 0.13, Fn + ph * 0.8, pz + tiltZ * 0.78, rad * 1.06],
          ],
          { sides: 6, c0: iron0, c1: iron1 },
        );
      }
      // 两根斜卡在木桩与分水石上的断木闸横梁（破坝感拉满）
      gn(
        g,
        [
          [-4.2, Fn + 0.58, 0.22, 0.2],
          [-1.5, Fn + 0.42, 0.52, 0.22],
          [0.25, Fn + 0.12, 0.95, 0.16],
        ],
        { sides: 6, c0: wood0, c1: wood1, cap: !0 },
      );
      gn(
        g,
        [
          [4.3, Fn + 0.62, 0.25, 0.2],
          [2.1, Fn + 0.38, 0.68, 0.18],
          [0.9, Fn + 0.08, 1.12, 0.14],
        ],
        { sides: 6, c0: wood0, c1: wood1, cap: !0 },
      );
      // 峡谷下方阶梯跌水巨石夹道（把外侧跌水稳稳框进深渊岩谷里）
      for (const [bx, bz, sc] of [
        [-4.2, 8.2, 1.45],
        [4.8, 7.6, 1.38],
        [-2.2, 13.5, 1.55],
        [6.4, 12.6, 1.45],
      ]) {
        const wy = s.heightAt(a - 4.2 + bx, a + bz) - 0.15;
        Ts(g, bx, wy + sc * 0.45, bz, sc * 1.15, sc * 0.95, sc * 1.05, {
          detail: 1,
          bump: 0.24,
          seed: Math.round(bx * 17 + bz * 13) & 1023,
          bottom: stone0,
          top: Pt(stone1, moss, 0.35),
          flat: !0,
        });
      }
      const built = g.build();
      n.add(built, ae(a - 4.2, 0, a, 0, 1), { rank: li });
      built.dispose();
    };
    buildOutflowWeir();
  }
  // ── 地图外围草丛分布：南侧低洼悬崖台地大幅降尺度并压暗冷绿，避免亮黄草突兀浮现 ──
  const u = new ke(27182),
    m = 1.85,
    x = [yt(0xd9483b), yt(0xe29732), yt(0xc75476), yt(0xdcc264)];
  for (let p = -r; p <= r; p += m)
    for (let g = -r; g <= r; g += m) {
      const y = g + u.range(-0.5, 0.5) * m,
        v = p + u.range(-0.5, 0.5) * m,
        _ = Math.max(Math.abs(y), Math.abs(v)) - a;
      if (_ < 1.35 || _ > s.edgeDist(y, v) - 1.4 || e.riverDist(y, v) < 2.2) continue;
      const M = s.southWeight(y, v);
      if (M > 0.35 && _ < 2.4) continue;
      if (!u.chance(M > 0.35 ? 0.38 : 0.65)) continue;
      const k = s.heightAt(y, v) - 0.04;
      if (M < 0.35 && u.chance(0.055)) {
        n.add(u.pick(t.flowers), ae(y, k, v, u.range(0, 6.28), u.range(1.25, 1.85)), {
          tint: u.pick(x),
          shadow: !1,
          maskedTint: !0,
          rank: gs(y, v, 0.5, 0.25),
        });
      } else if (u.chance(0.55)) {
        const sc = M > 0.35 ? u.range(0.74, 1.24) : u.range(1.15, 1.92),
          shade = Mn(1.0, 0.58, M);
        n.add(u.pick(t.tufts), ae(y, k, v, u.range(0, 6.28), sc), {
          shadow: !1,
          tint: [0.78 * shade, 0.88 * shade, 0.62 * shade],
          rank: gs(y, v, 0.4, 0.3),
        });
      }
    }
}

const fF = `
#include <common>
#include <fog_pars_vertex>
attribute vec2 aFall;
varying vec2 vUv;
varying vec2 vFall;
varying vec3 vWPos;
void main() {
  vUv = uv;
  vFall = aFall;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWPos = wp.xyz;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`,
  dF = `
#include <common>
#include <fog_pars_fragment>
uniform sampler2D tNoise;
uniform float uTime;
varying vec2 vUv;
varying vec2 vFall;
varying vec3 vWPos;
void main() {
  // 全新峡谷碎浪跌水着色器（彻底抛弃原版竖条纹滚动瀑布材质）：
  // 用世界坐标双层扭曲漩涡泡沫模拟水流撞击台阶岩石的翻涌碎浪，边缘羽化自然融入水雾
  float t = uTime;
  vec2 flow = vec2(vUv.x * 1.65, vUv.y * 0.24 - t * 1.15);
  vec2 warp = texture2D(tNoise, vec2(vWPos.x * 0.14 + vWPos.z * 0.14, vWPos.y * 0.22 - t * 0.36)).rg - 0.5;
  float cellA = texture2D(tNoise, flow * 0.65 + warp * 0.42).r;
  float cellB = texture2D(tNoise, vec2(vUv.x * 2.8 - warp.y * 0.55, vUv.y * 0.36 - t * 1.62 + warp.x * 0.35)).g;
  float lace = texture2D(tNoise, vec2(vWPos.x * 0.32 - t * 0.18, vWPos.z * 0.32 + vWPos.y * 0.45 - t * 0.92)).b;
  float churn = cellA * 0.52 + cellB * 0.48;
  // 边缘用泡沫洞口自然打散，不再是硬邦邦的矩形水帘
  float side = smoothstep(0.0, 0.26, vUv.x + (warp.x) * 0.16) * smoothstep(1.0, 0.74, vUv.x + (warp.y) * 0.16);
  float head = smoothstep(0.0, 0.16, vFall.x);
  float footFade = 1.0 - smoothstep(0.84, 1.0, vFall.x);
  float splashPool = smoothstep(0.55, 0.92, vFall.x) * (0.65 + 0.35 * cellB);
  float crestBreak = smoothstep(0.32, 0.06, vFall.x) * smoothstep(0.0, 0.1, vFall.x) * (0.55 + 0.45 * cellA);
  float froth = smoothstep(0.46, 0.78, churn + splashPool * 0.38 + crestBreak * 0.24);
  float sparkle = smoothstep(0.76, 0.94, lace * churn * 1.35);
  vec3 jadeDeep = vec3(0.12, 0.45, 0.54);
  vec3 rapidsMid = vec3(0.34, 0.72, 0.76);
  vec3 foamWhite = vec3(0.92, 0.97, 0.98);
  vec3 col = mix(jadeDeep, rapidsMid, smoothstep(0.24, 0.68, churn));
  col = mix(col, foamWhite, clamp(froth * 0.85 + splashPool * 0.65 + sparkle * 0.45, 0.0, 1.0));
  float holes = smoothstep(0.18, 0.52, churn + splashPool * 0.45 + 0.14);
  float a = side * head * footFade * holes * mix(0.42, 0.88, clamp(froth + splashPool * 0.55, 0.0, 1.0));
  if (a < 0.015) discard;
  gl_FragColor = vec4(col, a);
  ${aa}
}
`;

function hF(n, t, e, s, motes, fogs) {
  const i = n.map.bound,
    a = [],
    o = (b, w, T) => new dt(b, w, T),
    r = wr - M8 + 0.12,
    // 左上角入水口：贴着玄武岩阶梯滑落的碎浪急流（彻底放弃垂挂假水帘，并配套厚实水雾与飞沫）
    l = [
      [2.6, r + 0.22],
      [1.35, r + 0.02],
      [0.72, 1.62],
      [0.32, 1.14],
      [-0.02, 0.52],
      [-0.42, Fn + 0.04],
      [-1.35, Fn + 0.02],
    ],
    c = [0, 0.06, 0.16, 0.28, 0.42, 0.58, 0.82],
    f = { a: -i + 0.95, c: -i + 6.35 },
    d = { a: -i + 6.35, c: -i + 0.95 };
  (a.push({
    rows: l.map(([b, w], T) => {
      const E = -i - b,
        A = T === 0 ? t.heightAt((f.a + f.c) / 2, E) + 0.06 : w;
      return [o(f.a - c[T], A, E), o(f.c + c[T], A, E)];
    }),
    bulge: o(0, 0.1, 0.24),
    fall: 1,
  }),
    a.push({
      rows: l.map(([b, w], T) => {
        const E = -i - b,
          A = T === 0 ? t.heightAt(E, (d.a + d.c) / 2) + 0.06 : w;
        return [o(E, A, d.a + c[T]), o(E, A, d.c - c[T])];
      }),
      bulge: o(0.24, 0.1, 0),
      fall: 1,
    }));
  for (const [b, w, T] of [
    [-i + 2.1, -i + 1.2, 1.55],
    [-i + 4.9, -i + 1.1, 1.45],
    [-i + 1.2, -i + 2.3, 1.5],
    [-i + 1.1, -i + 5.0, 1.35],
    [-i + 3.5, -i + 2.6, 1.35],
    [-i + 4.6, -i + 4.4, 1.2],
  ])
    s.ripples.push({ x: b, z: w, r: T });

  // 左上角滑落跌水区：层叠漂浮水雾 + 持续升腾飞沫云，把水流撞击河潭的真实水汽做足！
  const mistCol = yt(0xe4f5f8),
    mistDeep = yt(0xcbe6ec);
  if (fogs) {
    for (const [mx, my, mz, mw, ma, mc] of [
      [-i + 3.6, Fn + 0.35, -i + 1.2, 7.6, 0.32, mistCol],
      [-i + 3.8, Fn + 0.95, -i + 1.9, 9.2, 0.24, mistDeep],
      [-i + 3.5, Fn + 1.55, -i + 0.9, 6.2, 0.2, mistCol],
      [-i + 1.2, Fn + 0.35, -i + 3.6, 7.6, 0.32, mistCol],
      [-i + 1.9, Fn + 0.95, -i + 3.8, 9.2, 0.24, mistDeep],
      [-i + 0.9, Fn + 1.55, -i + 3.5, 6.2, 0.2, mistCol],
      [-i + 3.6, Fn + 0.55, -i + 3.6, 11.4, 0.22, mistDeep],
      [-i + 5.4, Fn + 0.45, -i + 5.2, 10.5, 0.16, mistCol],
      // 右下角出水口：不再挂假瀑布水帘，改为断木石堰外侧翻涌消失在深谷里的层叠峡谷水雾
      [i - 4.0, Fn + 0.35, i + 1.4, 8.8, 0.28, mistCol],
      [i - 2.6, Fn - 0.35, i + 5.2, 11.5, 0.26, mistDeep],
      [i - 0.5, Fn - 1.15, i + 9.6, 13.8, 0.24, mistDeep],
    ]) {
      fogs.push({ kind: "fog", x: mx, y: my, z: mz, width: mw, color: mc, alpha: ma });
    }
  }
  if (motes) {
    for (const [px, py, pz, pr, cnt, rng, sz] of [
      [-i + 3.6, Fn + 0.25, -i + 0.85, 2.3, 16, 2.8, 1.75],
      [-i + 0.85, Fn + 0.25, -i + 3.6, 2.3, 16, 2.8, 1.75],
      [-i + 2.8, Fn + 0.45, -i + 2.8, 2.8, 12, 3.2, 1.95],
      [i - 4.1, Fn + 0.18, i + 0.4, 2.6, 12, 2.4, 1.65],
    ]) {
      motes.push({
        x: px,
        y: py,
        z: pz,
        radius: pr,
        color: [0.88, 0.96, 0.99],
        count: cnt,
        mode: 1,
        range: rng,
        size: sz,
      });
    }
  }
  for (const [b, w, T] of [
    [i - 6.0, i - 0.5, 1.35],
    [i - 3.6, i - 0.45, 1.45],
    [i - 1.3, i - 0.55, 1.25],
  ])
    s.ripples.push({ x: b, z: w, r: T });

  const u = [],
    m = [],
    x = [],
    p = [],
    g = 8,
    y = new dt(),
    v = new dt(),
    _ = new dt();
  for (const b of a) {
    const w = u.length / 3,
      T = b.rows.length,
      E = [0];
    for (let C = 1; C < T; C++)
      (v.addVectors(b.rows[C][0], b.rows[C][1]).multiplyScalar(0.5),
        _.addVectors(b.rows[C - 1][0], b.rows[C - 1][1]).multiplyScalar(0.5),
        E.push(E[C - 1] + v.distanceTo(_)));
    const A = E[T - 1] || 1;
    for (let C = 0; C < T; C++) {
      const R = E[C] / A,
        I = Math.sin(R * Math.PI) * 0.6 + R * 0.4;
      for (let P = 0; P <= g; P++) {
        const F = P / g;
        (y
          .lerpVectors(b.rows[C][0], b.rows[C][1], F)
          .addScaledVector(b.bulge, I * Math.sin(F * Math.PI) * 1.15),
          u.push(y.x, y.y, y.z),
          m.push(F, E[C]),
          x.push(R, b.fall));
      }
    }
    for (let C = 0; C < T - 1; C++)
      for (let R = 0; R < g; R++) {
        const I = w + C * (g + 1) + R;
        p.push(I, I + g + 1, I + 1, I + 1, I + g + 1, I + g + 2);
      }
  }
  const k = new Bn();
  (k.setAttribute("position", new Ae(u, 3)),
    k.setAttribute("uv", new Ae(m, 2)),
    k.setAttribute("aFall", new Ae(x, 2)),
    k.setIndex(p));
  const M = new An({
      uniforms: { ...N0.clone(ee.fog), tNoise: { value: e }, uTime: fs.uTime },
      vertexShader: fF,
      fragmentShader: dF,
      transparent: !0,
      depthWrite: !1,
      side: fi,
      fog: !0,
    }),
    S = new Sn(k, M);
  return ((S.name = "waterfalls"), (S.renderOrder = 2), (S.frustumCulled = !1), S);
}

function U_(n, t, e, s, i, a, o, r, l) {
  (n.add(t.brazier, ae(s, i, a, 0.4, o), { tint: e.stone }),
    n.add(t.brazierCrystal, ae(s, i, a, 0.9, o), { tint: e.crystalTint, glow: e.crystalGlow * 0.65 }),
    l.push({
      x: s,
      y: i + 2.1 * o,
      z: a,
      radius: 0.4,
      color: [0.95, 0.62, 0.24],
      count: 2,
      mode: 1,
      range: 1.3,
      size: 0.55,
    }));
}

function uF(n, t, e, s, i, a) {
  // 野猪温泉澡堂池沿：粗粝厚重的双层石槽池沿 + 四向朝池心喷水的石雕野猪头出水口
  const o = n.at(t, e, !1),
    r = 36,
    l = s * 0.86,
    c = s * 1.0,
    f = 0.16,
    d = Pt(i.stone, [1, 0.96, 0.88], 0.12),
    h = i.stoneDark,
    tusk0 = yt(0xb5a482),
    tusk1 = yt(0xf0e4c8),
    snoutC = Pt(i.stoneDark, i.stone, 0.72);
  for (let u = 0; u < r; u++) {
    const m = (u / r) * Math.PI * 2,
      x = ((u + 1) / r) * Math.PI * 2,
      p = (m + x) / 2,
      g = Math.cos(m),
      y = Math.sin(m),
      v = Math.cos(x),
      _ = Math.sin(x);
    if (Math.max(Math.abs(t + Math.cos(p) * c), Math.abs(e + Math.sin(p) * c)) > a - 0.05) continue;
    const k = 0.88 + ((u * 7) % 5) * 0.045,
      fh = f + ((u * 13) % 3) * 0.025,
      M = Ht(d, k),
      S = 0.014,
      b = (I, P, F, L, B, G, q, et) => o.vertex(t + P * I, L, e + F * I, B, G, q, et),
      w = Math.cos(m + S),
      T = Math.sin(m + S),
      E = Math.cos(x - S),
      A = Math.sin(x - S);
    o.quad(
      b(l + 0.02, w, T, fh, M, 0, 1, 0),
      b(l + 0.02, E, A, fh, M, 0, 1, 0),
      b(c - 0.02, E, A, fh, M, 0, 1, 0),
      b(c - 0.02, w, T, fh, M, 0, 1, 0),
    );
    const C = Math.cos(p),
      R = Math.sin(p);
    (o.quad(
      b(c + 0.06, g, y, -0.02, h, C, 0.35, R),
      b(c - 0.02, g, y, fh, M, C, 0.35, R),
      b(c - 0.02, v, _, fh, M, C, 0.35, R),
      b(c + 0.06, v, _, -0.02, h, C, 0.35, R),
    ),
      o.quad(
        b(l, v, _, -0.02, h, -C, 0.3, -R),
        b(l + 0.02, v, _, fh, M, -C, 0.3, -R),
        b(l + 0.02, g, y, fh, M, -C, 0.3, -R),
        b(l, g, y, -0.02, h, -C, 0.3, -R),
      ));
  }
  // 四个朝池心喷涌温泉的切面精凿石雕野猪吐水兽首
  const headGeo = new Be();
  Ts(headGeo, 0, 0.36, 0, 0.42, 0.34, 0.44, { detail: 1, bump: 0.1, seed: 701, bottom: h, top: d, flat: !0 });
  Ts(headGeo, 0, 0.28, 0.36, 0.28, 0.19, 0.24, { detail: 0, bump: 0.06, seed: 702, bottom: h, top: snoutC, flat: !0 });
  for (const sgn of [-1, 1]) {
    Ts(headGeo, sgn * 0.11, 0.28, 0.52, 0.05, 0.068, 0.055, {
      detail: 0,
      seed: 703 + sgn,
      bottom: [0.05, 0.06, 0.07],
      top: [0.09, 0.1, 0.11],
    });
    Ts(headGeo, sgn * 0.34, 0.56, -0.08, 0.14, 0.14, 0.1, { detail: 0, seed: 706 + sgn, bottom: h, top: d, flat: !0 });
    gn(
      headGeo,
      [
        [sgn * 0.28, 0.16, 0.22, 0.064],
        [sgn * 0.41, 0.27, 0.42, 0.044],
        [sgn * 0.37, 0.5, 0.48, 0.016],
      ],
      { sides: 6, c0: tusk0, c1: tusk1, cap: !0 },
    );
  }
  const builtHead = headGeo.build();
  for (let u = 0; u < 4; u++) {
    const ang = (u / 4) * Math.PI * 2,
      px = t + Math.cos(ang) * (s * 0.94),
      pz = e + Math.sin(ang) * (s * 0.94);
    if (Math.max(Math.abs(px), Math.abs(pz)) > a - 0.35) continue;
    n.add(builtHead, ae(px, 0.05, pz, vr(-Math.cos(ang), -Math.sin(ang)), 0.92), {});
  }
  builtHead.dispose();
}

function pF(n, t, e, s, i, a, o, r, l, c) {
  const f = s.map,
    d = f.bound,
    h = [w_(0), w_(1)];
  for (const u of f.bases) {
    const vt = globalThis.__sfFlipTeams ? 1 - u.team : u.team,
      m = d3[vt],
      x = h[vt],
      p = new ke(600 + u.team),
      g = [
        { ax: -d, az: -d, dx: 0, dz: 1, nx: -1, nz: 0 },
        { ax: -d, az: d, dx: 1, dz: 0, nx: 0, nz: 1 },
        { ax: d, az: d, dx: 0, dz: -1, nx: 1, nz: 0 },
        { ax: d, az: -d, dx: -1, dz: 0, nx: 0, nz: -1 },
      ];
    // 商店位于泉水后方圆形堡垒凹湾圆心 (±(d+1.5), ∓(d+1.5))，外墙倒角衔接圆形石壁环绕小店
    const isBL = u.fountain.x < 0,
      shopX = isBL ? -d - 1.5 : d + 1.5,
      shopZ = isBL ? d + 1.5 : -d - 1.5,
      nearShop = (px, pz) => Math.hypot(px - shopX, pz - shopZ) < 10.2;
    for (const A of g) {
      const C = (P, F) =>
          s.baseDist(P - A.nx * 0.6, F - A.nz * 0.6) < -0.5 && (u.team === 0 ? P - F < 0 : P - F > 0),
        R = vr(-A.nx, -A.nz);
      for (let P = 0.9; P < d * 2 - 0.5; P += 1.45) {
        const F = A.ax + A.dx * P,
          L = A.az + A.dz * P;
        if (!C(F, L) || i.southWeight(F, L) > 0.3 || nearShop(F, L)) continue;
        const B = _0 + 0.42;
        n.add(x.merlon, ae(F + A.nx * B, g1 - 0.04, L + A.nz * B, R + Math.PI / 2, 1, p.range(0.92, 1.08)), {
          tint: Ht([1, 1, 1], p.range(0.92, 1.04)),
        });
      }
      let I = 0;
      for (let P = 2.2; P < d * 2 - 1; P += 3) {
        const F = A.ax + A.dx * P,
          L = A.az + A.dz * P;
        if (!C(F, L)) continue;
        const B = i.southWeight(F, L);
        if ((I++, B > 0.55)) {
          I % 3 === 0 && !nearShop(F, L) && U_(n, t, m, F + A.nx * 0.3, 0.38, L + A.nz * 0.3, 0.5, o, l);
          continue;
        }
        if (B > 0.3 || nearShop(F, L)) continue;
        const G = F + A.nx * _0,
          q = L + A.nz * _0;
        I % 2 === 0
          ? n.add(x.buttress, ae(G, 0.1, q, R, 1, (g1 - 0.25) / 2.4), {})
          : I % 4 === 1 &&
            n.add(x.emblem, ae(G - A.nx * 0.02, g1 * 0.56, q - A.nz * 0.02, R, 1), { glow: 0.18 });
        const et = F + A.nx * 1.9,
          ct = L + A.nz * 1.9,
          rt = i.heightAt(et, ct) - 0.05;
        I % 4 === 2
          ? U_(n, t, m, et, rt, ct, 1, o, l)
          : I % 4 === 0 &&
            n.add(t.banner, ae(et, rt, ct, R + Math.PI / 2 + p.range(-0.12, 0.12), 1.05, p.range(1, 1.2)), {
              tint: m.cloth,
              maskedTint: !0,
            });
      }
    }
    // 圆形围店堡垒的无缝石板地坪圆盘 + 沿弧形墙顶分布的连续城垛（让小店稳稳嵌在圆形城墙怀抱里）
    if (Math.abs(u.fountain.x) >= 40 && Math.abs(u.fountain.y) >= 40) {
      const bayFloor = new Be(),
        stHi = Pt(m.stone, [1, 0.97, 0.9], 0.08),
        stMid = m.stone,
        stLo = m.stoneDark,
        segs = 28,
        rBay = 5.62;
      const cIdx = bayFloor.vertex(0, 0.014, 0, stHi, 0, 1, 0);
      for (let k = 0; k < segs; k++) {
        const a0 = (k / segs) * Math.PI * 2,
          a1 = ((k + 1) / segs) * Math.PI * 2,
          tone = 0.93 + ((k * 7) % 4) * 0.025,
          col = Ht(k % 2 === 0 ? stHi : stMid, tone),
          v0 = bayFloor.vertex(Math.cos(a0) * rBay, 0.012, Math.sin(a0) * rBay, col, 0, 1, 0),
          v1 = bayFloor.vertex(Math.cos(a1) * rBay, 0.012, Math.sin(a1) * rBay, col, 0, 1, 0),
          v2 = bayFloor.vertex(Math.cos(a1) * (rBay + 0.35), -0.04, Math.sin(a1) * (rBay + 0.35), stLo, 0, 1, 0),
          v3 = bayFloor.vertex(Math.cos(a0) * (rBay + 0.35), -0.04, Math.sin(a0) * (rBay + 0.35), stLo, 0, 1, 0);
        bayFloor.tri(cIdx, v1, v0);
        bayFloor.quad(v0, v1, v2, v3);
      }
      const builtFloor = bayFloor.build();
      n.add(builtFloor, ae(shopX, 0, shopZ, 0, 1), { shadow: !1 });
      builtFloor.dispose();
      // 沿红方圆形墙顶（完整城垛）及倒角段补齐城垛；蓝方西侧高段补齐城垛
      const arcStart = isBL ? (-Math.PI * 2) / 3 : Math.PI / 3,
        arcEnd = isBL ? (-Math.PI * 11) / 6 : (-Math.PI * 5) / 6,
        mCount = 11,
        rMerlon = 5.35 + _0 + 0.34;
      for (let k = 0; k <= mCount; k++) {
        const ang = arcStart + ((arcEnd - arcStart) * k) / mCount,
          mx = shopX + Math.cos(ang) * rMerlon,
          mz = shopZ + Math.sin(ang) * rMerlon;
        if (isBL && mz > d - 2.5) continue;
        const yawM = vr(-Math.cos(ang), -Math.sin(ang)) + Math.PI / 2;
        n.add(x.merlon, ae(mx, g1 - 0.04, mz, yawM, 1, p.range(0.93, 1.06)), {
          tint: Ht([1, 1, 1], p.range(0.92, 1.04)),
        });
      }
      // 倒角两翼补 2 块衔接城垛（仅北/东/西高墙侧）
      const chPairs = isBL
        ? [[[-d, d - 7.2], [shopX + Math.cos(arcStart) * 5.35, shopZ + Math.sin(arcStart) * 5.35]]]
        : [
            [[d, -d + 7.2], [shopX + Math.cos(arcStart) * 5.35, shopZ + Math.sin(arcStart) * 5.35]],
            [[shopX + Math.cos(arcEnd) * 5.35, shopZ + Math.sin(arcEnd) * 5.35], [d - 7.2, -d]],
          ];
      for (const [cp0, cp1] of chPairs) {
        const dxC = cp1[0] - cp0[0],
          dzC = cp1[1] - cp0[1],
          lenC = Math.hypot(dxC, dzC) || 1,
          nxC = -dzC / lenC,
          nzC = dxC / lenC;
        for (const f of [0.28, 0.72]) {
          const mx = Mn(cp0[0], cp1[0], f) + nxC * (_0 + 0.36),
            mz = Mn(cp0[1], cp1[1], f) + nzC * (_0 + 0.36);
          if (isBL && mz > d - 2.5) continue;
          n.add(x.merlon, ae(mx, g1 - 0.04, mz, vr(-nxC, -nzC) + Math.PI / 2, 1, p.range(0.94, 1.05)), {
            tint: Ht([1, 1, 1], p.range(0.92, 1.04)),
          });
        }
      }
    }
    const y = u.fountain.x,
      v = u.fountain.y,
      _ = u.fountainRadius;
    uF(n, y, v, _, m, d);
    for (let A = 0; A < 4; A++) {
      const C = Math.PI / 4 + (A / 4) * Math.PI * 2,
        R = y + Math.cos(C) * _ * 0.93,
        I = v + Math.sin(C) * _ * 0.93;
      Math.max(Math.abs(R), Math.abs(I)) > d - 0.3 ||
        n.add(x.lowLamp, ae(R, 0.08, I, C, 1), { shadow: !1, glow: 0.35 });
    }
    // ── 1) 主水晶八角矮石围沿（和泉水池沿同一建筑语言，把水晶稳稳嵌进高地广场，不再叠双层砖贴图） ──
    {
      const coreCurb = new Be(),
        cx = u.core.x,
        cz = u.core.y,
        stHi = Pt(m.stone, [1, 0.97, 0.9], 0.1),
        stLo = m.stoneDark,
        mossC = yt(0x4c6b36);
      for (let side = 0; side < 8; side++) {
        const a0 = (side / 8) * Math.PI * 2 + Math.PI / 8,
          a1 = ((side + 1) / 8) * Math.PI * 2 + Math.PI / 8,
          rMid = 3.92,
          x0 = Math.cos(a0) * rMid,
          z0 = Math.sin(a0) * rMid,
          x1 = Math.cos(a1) * rMid,
          z1 = Math.sin(a1) * rMid;
        for (let k = 0; k < 3; k++) {
          const t0 = (k + 0.5) / 3,
            bx = Mn(x0, x1, t0),
            bz = Mn(z0, z1, t0),
            hBlock = 0.16 + ((side * 5 + k * 7) % 3) * 0.025,
            tone = 0.88 + ((side * 11 + k * 3) % 5) * 0.04;
          Ts(coreCurb, bx, hBlock * 0.45, bz, 0.56, hBlock, 0.44, {
            detail: 0,
            bump: 0.08,
            seed: 410 + u.team * 50 + side * 7 + k,
            bottom: stLo,
            top: Ht(stHi, tone),
            flat: !0,
          });
        }
        // 八角转角压顶角石
        Ts(coreCurb, x0 * 1.02, 0.14, z0 * 1.02, 0.42, 0.24, 0.42, {
          detail: 0,
          bump: 0.08,
          seed: 460 + u.team * 50 + side,
          bottom: stLo,
          top: Pt(stHi, mossC, side % 3 === 0 ? 0.22 : 0.04),
          flat: !0,
        });
      }
      const coreGeo = coreCurb.build();
      n.add(coreGeo, ae(cx, 0, cz, 0, 1), {});
      coreGeo.dispose();
    }

    // ── 2) 高地与三路兵线交界处的规整三阶石台阶 + 高地外沿方石矮砌挡墙（彻底删除丑陋六边形石块） ──
    if (Array.isArray(u.area) && u.area.length >= 4) {
      const edgeGeo = new Be(),
        stHi = Pt(m.stone, [1, 0.96, 0.88], 0.12),
        stMid = m.stone,
        stLo = m.stoneDark,
        wood0 = yt(0x4a3524),
        wood1 = yt(0x7c5a3a),
        iron0 = yt(0x282b30),
        mossC = yt(0x4a6934),
        addSlab = (cx, y0, y1, cz, halfU, halfO, ux, uz, ox, oz, cTop, cSide) => {
          const P = (su, so, yy, col, nx, ny, nz) =>
              edgeGeo.vertex(cx + ux * su + ox * so, yy, cz + uz * su + oz * so, col, nx, ny, nz),
            cDk = Ht(cSide, 0.82);
          // 顶面
          edgeGeo.quad(
            P(-halfU, -halfO, y1, cTop, 0, 1, 0),
            P(halfU, -halfO, y1, cTop, 0, 1, 0),
            P(halfU, halfO, y1, cTop, 0, 1, 0),
            P(-halfU, halfO, y1, cTop, 0, 1, 0),
          );
          // 外立面 (+o)
          edgeGeo.quad(
            P(-halfU, halfO, y1, cSide, ox, 0, oz),
            P(halfU, halfO, y1, cSide, ox, 0, oz),
            P(halfU, halfO, y0, cDk, ox, 0, oz),
            P(-halfU, halfO, y0, cDk, ox, 0, oz),
          );
          // 内立面 (-o)
          edgeGeo.quad(
            P(halfU, -halfO, y1, cSide, -ox, 0, -oz),
            P(-halfU, -halfO, y1, cSide, -ox, 0, -oz),
            P(-halfU, -halfO, y0, cDk, -ox, 0, -oz),
            P(halfU, -halfO, y0, cDk, -ox, 0, -oz),
          );
          // 两侧面 (+u / -u)
          edgeGeo.quad(
            P(halfU, halfO, y1, cSide, ux, 0, uz),
            P(halfU, -halfO, y1, cSide, ux, 0, uz),
            P(halfU, -halfO, y0, cDk, ux, 0, uz),
            P(halfU, halfO, y0, cDk, ux, 0, uz),
          );
          edgeGeo.quad(
            P(-halfU, -halfO, y1, cSide, -ux, 0, -uz),
            P(-halfU, halfO, y1, cSide, -ux, 0, -uz),
            P(-halfU, halfO, y0, cDk, -ux, 0, -uz),
            P(-halfU, -halfO, y0, cDk, -ux, 0, -uz),
          );
        };
      for (let ei = 0; ei < 3; ei++) {
        const p0 = u.area[ei],
          p1 = u.area[ei + 1],
          segLen = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        if (segLen < 1) continue;
        const ux = (p1.x - p0.x) / segLen,
          uz = (p1.y - p0.y) / segLen,
          nCandX = uz,
          nCandZ = -ux,
          midX = (p0.x + p1.x) * 0.5,
          midZ = (p0.y + p1.y) * 0.5,
          flipN = (midX - u.core.x) * nCandX + (midZ - u.core.y) * nCandZ >= 0 ? 1 : -1,
          ox = nCandX * flipN,
          oz = nCandZ * flipN;
        // 细采样划分兵线台阶开口区间 vs 矮砌条石边区间
        const samples = Math.max(24, Math.round(segLen * 2.5)),
          openSpans = [],
          wallSpans = [];
        let curKind = null,
          spanStart = 0;
        for (let si = 0; si <= samples; si++) {
          const dist = (si / samples) * segLen,
            px = p0.x + ux * dist,
            pz = p0.y + uz * dist,
            outBound = Math.max(Math.abs(px), Math.abs(pz)) > d - 0.55,
            kind = outBound ? "skip" : s.laneDist(px, pz) < 0.7 ? "stair" : "wall";
          if (kind !== curKind) {
            if (curKind === "stair" && dist - spanStart > 1.2) openSpans.push([spanStart, dist]);
            else if (curKind === "wall" && dist - spanStart > 0.6) wallSpans.push([spanStart, dist]);
            curKind = kind;
            spanStart = dist;
          }
        }
        if (curKind === "stair" && segLen - spanStart > 1.2) openSpans.push([spanStart, segLen]);
        else if (curKind === "wall" && segLen - spanStart > 0.6) wallSpans.push([spanStart, segLen]);

        // 2a) 三路兵线开口：规整三阶条石台阶（从高地平缓步下到兵线，带阶面分缝与两侧护坡石沿）
        const treadDefs = [
          { off: -0.18, dep: 0.48, y1: 0.115 },
          { off: 0.34, dep: 0.52, y1: 0.072 },
          { off: 0.88, dep: 0.54, y1: 0.034 },
        ];
        for (const [s0, s1] of openSpans) {
          const spanLen = s1 - s0,
            treadCount = Math.max(4, Math.round(spanLen / 1.35)),
            slabW = spanLen / treadCount;
          for (let ti = 0; ti < treadDefs.length; ti++) {
            const td = treadDefs[ti];
            for (let k = 0; k < treadCount; k++) {
              const dist = s0 + (k + 0.5) * slabW,
                px = p0.x + ux * dist + ox * td.off,
                pz = p0.y + uz * dist + oz * td.off,
                tone = 0.91 + ((ei * 7 + ti * 13 + k * 5) % 5) * 0.032;
              addSlab(
                px,
                -0.02,
                td.y1,
                pz,
                slabW * 0.5 - 0.028,
                td.dep * 0.5,
                ux,
                uz,
                ox,
                oz,
                Ht(ti === 0 ? stHi : stMid, tone),
                stLo,
              );
            }
          }
          // 台阶两侧方正护坡矮边墙 + 门墩（紧贴开口两端，绝不侵入兵线）
          for (const endSign of [-1, 1]) {
            const endDist = endSign < 0 ? s0 - 0.38 : s1 + 0.38,
              ex = p0.x + ux * endDist,
              ez = p0.y + uz * endDist;
            if (Math.max(Math.abs(ex), Math.abs(ez)) > d - 0.95) continue;
            // 阶梯侧沿护坡块
            addSlab(ex + ox * 0.35, -0.02, 0.24, ez + oz * 0.35, 0.34, 0.85, ux, uz, ox, oz, stHi, stLo);
            // 门墩基座 + 压顶方石
            addSlab(ex - ox * 0.12, -0.02, 0.72, ez - oz * 0.12, 0.46, 0.46, ux, uz, ox, oz, stMid, stLo);
            addSlab(ex - ox * 0.12, 0.72, 0.86, ez - oz * 0.12, 0.54, 0.54, ux, uz, ox, oz, Pt(stHi, [1, 1, 0.95], 0.12), stMid);
            // 门墩内侧顺手靠着的一只野猪铁箍补给酒桶
            const kx = ex - ox * 0.92,
              kz = ez - oz * 0.92;
            gn(
              edgeGeo,
              [
                [kx, 0.0, kz, 0.24],
                [kx, 0.3, kz, 0.29],
                [kx, 0.62, kz, 0.24],
              ],
              { sides: 7, c0: wood0, c1: wood1, cap: !0 },
            );
            gn(
              edgeGeo,
              [
                [kx, 0.16, kz, 0.285],
                [kx, 0.22, kz, 0.285],
              ],
              { sides: 7, c0: iron0, c1: iron0 },
            );
            o.aoBlobs.push({ x: ex, y: 0.04, z: ez, r: 1.15, strength: 0.35 });
          }
        }

        // 2b) 非兵线高地边沿：规整错缝方石矮砌挡边墙 + 压顶石条（取代六边形泥团）
        for (const [w0, w1] of wallSpans) {
          const wLen = w1 - w0,
            bCount = Math.max(1, Math.round(wLen / 1.15)),
            bW = wLen / bCount;
          for (let k = 0; k < bCount; k++) {
            const dist = w0 + (k + 0.5) * bW,
              px = p0.x + ux * dist,
              pz = p0.y + uz * dist,
              bh = 0.28 + ((ei * 7 + k * 5) % 3) * 0.025,
              tone = 0.88 + ((ei * 11 + k * 3) % 5) * 0.036,
              topC = Pt(Ht(stHi, tone), mossC, k % 5 === 0 ? 0.18 : 0.03);
            addSlab(px, -0.03, bh, pz, bW * 0.5 - 0.025, 0.28, ux, uz, ox, oz, topC, stLo);
            addSlab(px, bh, bh + 0.07, pz, bW * 0.5 - 0.015, 0.32, ux, uz, ox, oz, Pt(topC, [1, 0.99, 0.94], 0.08), stMid);
          }
        }
        // 高地两个 45° 转角放方正压角石墩
        if (ei < 2) {
          const cp = u.area[ei + 1];
          addSlab(cp.x, -0.02, 0.52, cp.y, 0.52, 0.52, ux, uz, ox, oz, Pt(stHi, mossC, 0.12), stLo);
          addSlab(cp.x, 0.52, 0.64, cp.y, 0.58, 0.58, ux, uz, ox, oz, stHi, stMid);
          o.aoBlobs.push({ x: cp.x, y: 0.04, z: cp.y, r: 1.1, strength: 0.34 });
        }
      }
      const builtEdge = edgeGeo.build();
      n.add(builtEdge, ae(0, 0, 0, 0, 1), {});
      builtEdge.dispose();
    }

    // ── 3) 最深角落商店地面融合小景（无 L 形矮墙：仅铺平石台脚垫 + 两侧自然摆设与温暖吊灯柱） ──
    if (Math.abs(u.fountain.x) >= 40 && Math.abs(u.fountain.y) >= 40) {
      const sg = new Be(),
        stHi = Pt(m.stone, [1, 0.97, 0.9], 0.12),
        stLo = m.stoneDark,
        wood0 = yt(0x4b3320),
        wood1 = yt(0x88603c),
        crateC = yt(0xa4784a),
        sackC = yt(0xc7b088),
        iron0 = yt(0x26292e),
        lanternC = yt(0xffc966),
        mossC = yt(0x4c6e36),
        bookBlue = yt(0x3a6494),
        bookRed = yt(0xa83c34),
        // 蓝方在左下最深角朝东北(135°)望向泉水；红方在右上最深角朝西南(-45°)正对泉水与镜头
        sYaw = isBL ? Math.PI * 0.75 : -Math.PI * 0.25,
        sideSign = isBL ? 1 : -1;
      // 3a) 贴地平石脚垫（与广场平齐无突兀台阶）
      Ts(sg, 0, 0.03, 0.1, 2.95, 0.08, 2.75, {
        detail: 0,
        bump: 0.03,
        seed: 910 + u.team,
        bottom: stLo,
        top: stHi,
        flat: !0,
      });
      // 3b) 商店两翼生活化小摆设（木长凳、书堆/谷物麻袋、货箱酒桶），绝不放 L 形挡壁
      const benchX = -sideSign * 2.75;
      Ts(sg, benchX, 0.28, 0.7, 0.42, 0.08, 1.05, {
        detail: 0,
        bump: 0.04,
        seed: 922 + u.team,
        bottom: wood0,
        top: wood1,
        flat: !0,
      });
      for (const lz of [0.05, 1.35]) {
        Ts(sg, benchX, 0.14, lz, 0.34, 0.28, 0.14, {
          detail: 0,
          bump: 0.05,
          seed: 925 + u.team,
          bottom: stLo,
          top: wood0,
          flat: !0,
        });
      }
      // 另一翼（商人身旁）错落木货箱
      Ts(sg, sideSign * 2.7, 0.32, 0.35, 0.46, 0.44, 0.46, {
        detail: 0,
        bump: 0.06,
        seed: 930 + u.team,
        bottom: wood0,
        top: crateC,
        flat: !0,
      });
      Ts(sg, sideSign * 2.55, 0.68, 0.25, 0.34, 0.32, 0.34, {
        detail: 0,
        bump: 0.05,
        seed: 932 + u.team,
        bottom: wood0,
        top: vt === 0 ? bookBlue : crateC,
        flat: !0,
      });
      if (vt === 0) {
        // 蓝方图书馆特色：长凳上的古书堆 + 卷轴木桶
        Ts(sg, benchX, 0.42, 0.55, 0.24, 0.18, 0.28, { detail: 0, seed: 940, bottom: bookBlue, top: bookRed, flat: !0 });
        Ts(sg, benchX, 0.4, 1.05, 0.22, 0.14, 0.24, { detail: 0, seed: 941, bottom: crateC, top: bookBlue, flat: !0 });
        gn(
          sg,
          [
            [benchX + sideSign * 0.2, 0.06, 1.85, 0.26],
            [benchX + sideSign * 0.2, 0.38, 1.85, 0.31],
            [benchX + sideSign * 0.2, 0.72, 1.85, 0.26],
          ],
          { sides: 7, c0: wood0, c1: wood1, cap: !0 },
        );
      } else {
        // 红方小卖部特色：给小仓鼠准备的坚果麻袋堆 + 饮料桶
        for (const [sx, sy, sz, sr] of [
          [benchX - 0.1, 0.24, 1.8, 0.34],
          [benchX + 0.34, 0.2, 2.02, 0.28],
          [benchX + 0.08, 0.5, 1.9, 0.24],
        ]) {
          Ts(sg, sx, sy, sz, sr, sr * 0.85, sr * 0.92, {
            detail: 1,
            bump: 0.14,
            seed: Math.round(Math.abs(sx) * 31 + sz * 17),
            bottom: wood1,
            top: sackC,
            flat: !0,
          });
        }
        gn(
          sg,
          [
            [benchX, 0.34, 0.75, 0.22],
            [benchX, 0.62, 0.75, 0.26],
            [benchX, 0.88, 0.75, 0.22],
          ],
          { sides: 7, c0: bookRed, c1: crateC, cap: !0 },
        );
      }
      // 3c) 商店门口侧翼温暖锻铁吊灯柱 + 苔石脚垫
      const lpX = sideSign * 2.15,
        lpZ = 1.95;
      gn(
        sg,
        [
          [lpX, 0.05, lpZ, 0.09],
          [lpX, 1.45, lpZ, 0.068],
          [lpX, 2.55, lpZ, 0.052],
          [lpX - sideSign * 0.38, 2.72, lpZ, 0.042],
        ],
        { sides: 6, c0: iron0, c1: iron0, cap: !0 },
      );
      Ts(sg, lpX - sideSign * 0.38, 2.42, lpZ, 0.16, 0.22, 0.16, {
        detail: 0,
        seed: 950 + u.team,
        bottom: lanternC,
        top: lanternC,
        flat: !0,
      });
      Ts(sg, lpX, 0.11, lpZ, 0.38, 0.2, 0.36, {
        detail: 0,
        bump: 0.18,
        seed: 952 + u.team,
        bottom: stLo,
        top: Pt(stHi, mossC, 0.32),
        flat: !0,
      });
      const builtShop = sg.build();
      n.add(builtShop, ae(shopX, 0, shopZ, sYaw, 1), {});
      builtShop.dispose();
      // 吊灯柔和暖光微粒（2 颗微光）
      const lxLocal = lpX - sideSign * 0.38,
        lx = shopX + Math.cos(sYaw) * lxLocal + Math.sin(sYaw) * lpZ,
        lz = shopZ - Math.sin(sYaw) * lxLocal + Math.cos(sYaw) * lpZ;
      l.push({
        x: lx,
        y: 2.38,
        z: lz,
        radius: 0.28,
        color: [1.0, 0.78, 0.38],
        count: 2,
        mode: 0,
        range: 0.45,
        size: 0.62,
      });
    }
    // 彻底删除泉水上方突兀的发光光柱(pillar)，仅保留柔和热气水雾
    r.reserve(y, v);
    const k = Math.sign(y),
      M = Math.sign(v);
    for (const A of [-1, 1]) {
      const C = k * (d + 2.1) - (A < 0 ? k * 5.2 : 0),
        R = M * (d + 2.1) - (A > 0 ? M * 5.2 : 0);
      if (i.southWeight(C, R) > 0.3 || nearShop(C, R)) continue;
      const I = i.heightAt(C, R) - 0.05;
      n.add(e.watcher, ae(C, I, R, vr(y - C, v - R), 1.25), { tint: Pt(m.stone, [1, 1, 1], 0.3) });
    }
    // 温泉澡堂仅保留少量温热白雾升腾（删除 40 颗霓虹粒子与核心粒子）
    l.push({
      x: y,
      y: 0.18,
      z: v,
      radius: _ * 0.68,
      color: [0.92, 0.9, 0.82],
      count: 7,
      mode: 1,
      range: 2.2,
      size: 0.9,
    });
  }
  (a.forEach((u, m) => {
    const x = xf(u.poly),
      p = x.x - x.y < 0 ? 0 : 1,
      vp = globalThis.__sfFlipTeams ? 1 - p : p,
      g = d3[vp],
      y = h[vp],
      v = new ke(900 + m);
    for (const _ of u.poly) {
      if (s.baseDist(_.x, _.y, 12) > 6.5) continue;
      const k = x.x - _.x,
        M = x.y - _.y,
        S = Math.hypot(k, M) || 1,
        b = 1.55,
        w = _.x + (k / S) * b,
        T = _.y + (M / S) * b,
        E = u.height + v.range(1, 1.5),
        A = E / 3.6,
        C = v.range(-0.1, 0.1) + Math.PI / 4;
      (n.add(y.gatePillar, ae(w, 0, T, C, 1, A), { tint: Ht([1, 1, 1], v.range(0.94, 1.03)), glow: 0.45 }),
        n.add(y.gateCrystal, ae(w, E + 0.35 - 3.6, T, C, 0.9), { glow: 0.65 }),
        n.add(e.flag, ae(w - (k / S) * 0.5, E - 1.9, T - (M / S) * 0.5, v.range(-0.3, 0.3), 1.05), {
          tint: g.cloth,
          maskedTint: !0,
        }),
        r.reserve(w, T),
        o.aoBlobs.push({ x: w, y: u.topY(1.2) + 0.06, z: T, r: 1.4, strength: 0.4 }));
    }
  }),
    // ── 4) 防御塔脚下利落立体的 3D 倒角圆环石台基座（彻底取代丑陋泥斑贴纸，绝不改防御塔模型） ──
    (() => {
      if (!Array.isArray(f.towers) || !f.towers.length) return;
      const makePlinth = (vt) => {
        const tm = d3[vt],
          stHi = Pt(tm.stone, [1, 0.98, 0.93], 0.14),
          stLo = tm.stoneDark,
          trimC = Pt(tm.stone, tm.cloth, 0.14),
          g = new Be(),
          segs = 12,
          rIn = 1.46,
          rOut = 2.02,
          hTop = 0.13;
        for (let k = 0; k < segs; k++) {
          const a0 = (k / segs) * Math.PI * 2,
            a1 = ((k + 1) / segs) * Math.PI * 2,
            am = (a0 + a1) * 0.5,
            gap = 0.022,
            c0 = Math.cos(a0 + gap),
            s0 = Math.sin(a0 + gap),
            c1 = Math.cos(a1 - gap),
            s1 = Math.sin(a1 - gap),
            cm = Math.cos(am),
            sm = Math.sin(am),
            tone = 0.91 + ((k * 5) % 4) * 0.032,
            topC = Ht(k % 3 === 0 ? trimC : stHi, tone),
            V = (rad, cs, sn, yy, col, nx, ny, nz) => g.vertex(cs * rad, yy, sn * rad, col, nx, ny, nz);
          // 顶部平滑倒角石面
          g.quad(
            V(rIn, c0, s0, hTop, topC, 0, 1, 0),
            V(rIn, c1, s1, hTop, topC, 0, 1, 0),
            V(rOut - 0.08, c1, s1, hTop, topC, 0, 1, 0),
            V(rOut - 0.08, c0, s0, hTop, topC, 0, 1, 0),
          );
          // 外斜倒角沿，自然嵌入路面石砖
          g.quad(
            V(rOut - 0.08, c0, s0, hTop, topC, cm * 0.72, 0.69, sm * 0.72),
            V(rOut - 0.08, c1, s1, hTop, topC, cm * 0.72, 0.69, sm * 0.72),
            V(rOut + 0.06, c1, s1, -0.02, stLo, cm * 0.72, 0.69, sm * 0.72),
            V(rOut + 0.06, c0, s0, -0.02, stLo, cm * 0.72, 0.69, sm * 0.72),
          );
          // 内侧贴紧塔基
          g.quad(
            V(rIn - 0.06, c1, s1, -0.02, stLo, -cm, 0.25, -sm),
            V(rIn, c1, s1, hTop, topC, -cm, 0.25, -sm),
            V(rIn, c0, s0, hTop, topC, -cm, 0.25, -sm),
            V(rIn - 0.06, c0, s0, -0.02, stLo, -cm, 0.25, -sm),
          );
        }
        return g.build();
      };
      const plinths = [makePlinth(0), makePlinth(1)];
      for (const tw of f.towers) {
        if (!tw?.pos || (tw.team !== 0 && tw.team !== 1)) continue;
        const vt = globalThis.__sfFlipTeams ? 1 - tw.team : tw.team;
        n.add(plinths[vt], ae(tw.pos.x, 0, tw.pos.y, (tw.pos.x * 0.13 + tw.pos.y * 0.09) % Math.PI, 1), {});
      }
      plinths[0].dispose();
      plinths[1].dispose();
    })(),
    // ── 5) 中路河道拱桥（横跨中路与河道交汇处，水流从桥拱下穿过，英雄与小兵从桥面通行） ──
    (() => {
      if (!s.hasMidBridge) return;
      const bg = new Be(),
        stLight = yt(0xb8ae9a),
        stMid = yt(0x968c79),
        stDark = yt(0x635b4f),
        stWet = yt(0x464843),
        capC = yt(0xc9bfa8),
        trimWood = yt(0x6e4e34),
        ironC = yt(0x2a2e34),
        lanternC = yt(0xffcf70),
        L = 8.8,
        W = 4.22,
        segs = 16,
        archY = (al) => {
          const u = Math.min(1, Math.abs(al) / L);
          return 0.56 * Math.pow(Math.max(0, 1 - u * u), 1.15);
        },
        // 桥拱下缘轮廓：中间抬起让河水清晰穿过，两端向下扎进河岸
        underY = (al) => {
          const u = Math.min(1, Math.abs(al) / 6.2);
          return Math.abs(al) < 6.2 ? -0.58 + 0.84 * (1 - u * u) : -0.64;
        },
        V = (al, ac, yy, col, nx, ny, nz) => bg.vertex(al, yy, ac, col, nx, ny, nz);

      // 5a) 拱形切石桥面（横向分 4 条石板带，纵横错缝配色，与中路路面自然融合）
      const lanes = [-W, -2.15, 0, 2.15, W];
      for (let k = 0; k < segs; k++) {
        const a0 = -L + (2 * L * k) / segs,
          a1 = -L + (2 * L * (k + 1)) / segs,
          y0 = archY(a0),
          y1 = archY(a1),
          ny = 0.99,
          nx = (y0 - y1) / (a1 - a0);
        for (let j = 0; j < 4; j++) {
          const c0 = lanes[j],
            c1 = lanes[j + 1],
            tone = 0.91 + (((k * 5 + j * 11) % 5) * 0.036),
            col = Ht((k + j) % 2 === 0 ? stLight : stMid, tone);
          bg.quad(
            V(a0, c0, y0, col, nx, ny, 0),
            V(a0, c1, y0, col, nx, ny, 0),
            V(a1, c1, y1, col, nx, ny, 0),
            V(a1, c0, y1, col, nx, ny, 0),
          );
        }
        // 桥面中线微凹暗木嵌条（增强桥面方向感）
        bg.quad(
          V(a0, -0.09, y0 + 0.008, trimWood, 0, 1, 0),
          V(a0, 0.09, y0 + 0.008, trimWood, 0, 1, 0),
          V(a1, 0.09, y1 + 0.008, trimWood, 0, 1, 0),
          V(a1, -0.09, y1 + 0.008, trimWood, 0, 1, 0),
        );
        // 桥身两侧石拱立面 + 拱腹
        const u0 = underY(a0),
          u1 = underY(a1);
        for (const side of [-1, 1]) {
          const zOut = side * (W + 0.34),
            sTone = 0.88 + ((k * 3) % 4) * 0.04,
            wallTop = Ht(stMid, sTone),
            wallBot = Math.abs((a0 + a1) * 0.5) < 5.6 ? stWet : stDark;
          if (side > 0) {
            bg.quad(
              V(a0, zOut, y0 + 0.06, wallTop, 0, 0, 1),
              V(a1, zOut, y1 + 0.06, wallTop, 0, 0, 1),
              V(a1, zOut, u1, wallBot, 0, 0, 1),
              V(a0, zOut, u0, wallBot, 0, 0, 1),
            );
          } else {
            bg.quad(
              V(a1, zOut, y1 + 0.06, wallTop, 0, 0, -1),
              V(a0, zOut, y0 + 0.06, wallTop, 0, 0, -1),
              V(a0, zOut, u0, wallBot, 0, 0, -1),
              V(a1, zOut, u1, wallBot, 0, 0, -1),
            );
          }
        }
      }

      // 5b) 两侧低矮石护栏 + 桥头四座方正石灯墩（宽敞留出 8.4m 净宽，绝不遮挡视野）
      const railSegs = 12,
        rL = 7.45;
      for (const side of [-1, 1]) {
        const zIn = side * W,
          zOut = side * (W + 0.36);
        for (let k = 0; k < railSegs; k++) {
          const a0 = -rL + (2 * rL * k) / railSegs + 0.03,
            a1 = -rL + (2 * rL * (k + 1)) / railSegs - 0.03,
            y0 = archY(a0),
            y1 = archY(a1),
            hR = 0.36,
            rCol = Ht(k % 2 === 0 ? capC : stLight, 0.94 + (k % 3) * 0.03),
            zLo = Math.min(zIn, zOut),
            zHi = Math.max(zIn, zOut);
          // 栏顶
          bg.quad(
            V(a0, zLo, y0 + hR, rCol, 0, 1, 0),
            V(a0, zHi, y0 + hR, rCol, 0, 1, 0),
            V(a1, zHi, y1 + hR, rCol, 0, 1, 0),
            V(a1, zLo, y1 + hR, rCol, 0, 1, 0),
          );
          // 栏外侧 (+z)
          bg.quad(
            V(a0, zHi, y0 + hR, stMid, 0, 0, 1),
            V(a1, zHi, y1 + hR, stMid, 0, 0, 1),
            V(a1, zHi, y1 - 0.02, stDark, 0, 0, 1),
            V(a0, zHi, y0 - 0.02, stDark, 0, 0, 1),
          );
          // 栏内侧 (-z)
          bg.quad(
            V(a1, zLo, y1 + hR, stMid, 0, 0, -1),
            V(a0, zLo, y0 + hR, stMid, 0, 0, -1),
            V(a0, zLo, y0 - 0.02, stDark, 0, 0, -1),
            V(a1, zLo, y1 - 0.02, stDark, 0, 0, -1),
          );
          // 栏端面
          bg.quad(
            V(a1, zLo, y1 + hR, stDark, 1, 0, 0),
            V(a1, zHi, y1 + hR, stDark, 1, 0, 0),
            V(a1, zHi, y1 - 0.02, stDark, 1, 0, 0),
            V(a1, zLo, y1 - 0.02, stDark, 1, 0, 0),
          );
          bg.quad(
            V(a0, zHi, y0 + hR, stDark, -1, 0, 0),
            V(a0, zLo, y0 + hR, stDark, -1, 0, 0),
            V(a0, zLo, y0 - 0.02, stDark, -1, 0, 0),
            V(a0, zHi, y0 - 0.02, stDark, -1, 0, 0),
          );
        }
        // 桥头两端方正石墩 + 暖色石灯帽
        for (const endS of [-1, 1]) {
          const px = endS * 7.85,
            pz = side * (W + 0.24),
            by = archY(px),
            boxP = (x0, x1, y0, y1, z0, z1, cT, cS) => {
              bg.quad(V(x0, z0, y1, cT, 0, 1, 0), V(x0, z1, y1, cT, 0, 1, 0), V(x1, z1, y1, cT, 0, 1, 0), V(x1, z0, y1, cT, 0, 1, 0));
              bg.quad(V(x0, z1, y1, cS, 0, 0, 1), V(x1, z1, y1, cS, 0, 0, 1), V(x1, z1, y0, stDark, 0, 0, 1), V(x0, z1, y0, stDark, 0, 0, 1));
              bg.quad(V(x1, z0, y1, cS, 0, 0, -1), V(x0, z0, y1, cS, 0, 0, -1), V(x0, z0, y0, stDark, 0, 0, -1), V(x1, z0, y0, stDark, 0, 0, -1));
              bg.quad(V(x1, z1, y1, cS, 1, 0, 0), V(x1, z0, y1, cS, 1, 0, 0), V(x1, z0, y0, stDark, 1, 0, 0), V(x1, z1, y0, stDark, 1, 0, 0));
              bg.quad(V(x0, z0, y1, cS, -1, 0, 0), V(x0, z1, y1, cS, -1, 0, 0), V(x0, z1, y0, stDark, -1, 0, 0), V(x0, z0, y0, stDark, -1, 0, 0));
            };
          boxP(px - 0.44, px + 0.44, -0.35, by + 0.72, pz - 0.44, pz + 0.44, capC, stMid);
          boxP(px - 0.5, px + 0.5, by + 0.72, by + 0.86, pz - 0.5, pz + 0.5, capC, stLight);
          boxP(px - 0.22, px + 0.22, by + 0.86, by + 1.12, pz - 0.22, pz + 0.22, lanternC, lanternC);
          boxP(px - 0.3, px + 0.3, by + 1.12, by + 1.24, pz - 0.3, pz + 0.3, ironC, ironC);
          // 世界坐标下放桥头接影
          const wx = (px + pz) * 0.70710678,
            wz = (-px + pz) * 0.70710678;
          o.aoBlobs.push({ x: wx, y: 0.04, z: wz, r: 1.35, strength: 0.36 });
        }
      }
      const builtBridge = bg.build();
      // local +x 映射到世界 (+1, -1)/√2（中路方向），local +z 映射到 (+1, +1)/√2（河道方向）=> yaw = +PI/4
      n.add(builtBridge, ae(0, 0, 0, Math.PI / 4, 1), {});
      builtBridge.dispose();
    })(),
    h[0].dispose(),
    h[1].dispose());
}

const Zs = Math.PI * 2,
  x1 = Yt.env;

function O_(n) {
  // 冻猪窖挂钩冰架：冻满冰霜的弯曲屠宰木架 + 垂挂大弯钩与冰冻獠牙冰柱
  const t = new ke(n),
    e = new Be(),
    wood = yt(5397866),
    ice = yt(13493503),
    iron = yt(3488324),
    a = t.range(1.4, 1.85),
    o = t.range(-0.22, 0.22);
  gn(
    e,
    [
      [0, -0.18, 0, 0.16],
      [o * 0.45, a * 0.55, 0.05, 0.12],
      [o, a, 0.1, 0.08],
      [o + 0.42, a + 0.06, 0.12, 0.06],
    ],
    { sides: 6, c0: Ht(wood, 0.78), c1: Pt(wood, ice, 0.55), cap: !0 },
  );
  // 垂挂冰霜大铁钩
  gn(
    e,
    [
      [o + 0.34, a + 0.02, 0.12, 0.032],
      [o + 0.34, a - 0.36, 0.12, 0.028],
      [o + 0.48, a - 0.5, 0.14, 0.024],
      [o + 0.56, a - 0.34, 0.15, 0.012],
    ],
    { sides: 5, c0: iron, c1: ice, cap: !0 },
  );
  // 底座冻肉块与四散冰獠牙
  Ts(e, 0, 0.04, 0, 0.36, 0.16, 0.34, { detail: 0, bump: 0.24, seed: n, bottom: wood, top: ice, flat: !0 });
  const r = 3 + t.int(2);
  for (let l = 0; l < r; l++) {
    const c = (l / r) * Zs + t.range(-0.35, 0.35),
      d = t.range(0.28, 0.48);
    Xo(
      e,
      Math.cos(c) * d,
      0.06,
      Math.sin(c) * d,
      t.range(0.42, 0.75),
      0.075,
      Math.sin(c) * 0.5,
      -Math.cos(c) * 0.5,
      [0.56, 0.8, 0.98],
      [0.9, 0.98, 1],
      0.55,
      n + l,
    );
  }
  return e.build();
}

function B_(n) {
  // 野猪烧烤烟熏泥炉：敦实熏黑的泥砖烤炉 + 弧形滚烫炭火炉口 + 歪斜烟囱
  const t = new ke(n),
    e = new Be(),
    brick0 = yt(3614238),
    brick1 = yt(7357504),
    soot = yt(2169628),
    a = t.range(0.95, 1.35);
  gn(
    e,
    [
      [0, -0.15, 0, 0.56],
      [0, a * 0.32, 0, 0.54],
      [0.03, a * 0.65, 0.02, 0.36],
      [0.07, a * 0.95, 0.04, 0.22],
      [0.08, a * 1.12, 0.05, 0.25],
    ],
    { sides: 7, c0: brick0, c1: brick1, cap: !0 },
  );
  // 炉口滚烫红炭堆
  Ts(e, 0.34, 0.2, 0, 0.24, 0.18, 0.28, {
    detail: 0,
    bump: 0.2,
    seed: n + 2,
    bottom: [1, 0.3, 0.06],
    top: [1, 0.72, 0.22],
    glow: 0.95,
  });
  // 烟囱顶冒出的暗红余烬口
  Ts(e, 0.08, a * 1.1, 0.05, 0.14, 0.06, 0.14, {
    detail: 0,
    seed: n + 5,
    bottom: [1, 0.38, 0.08],
    top: [1, 0.78, 0.26],
    glow: 0.9,
  });
  // 斜插在一旁的粗铁烤肉签
  const o = t.range(0, Zs);
  gn(
    e,
    [
      [Math.cos(o) * 0.45, 0.1, Math.sin(o) * 0.45, 0.028],
      [Math.cos(o) * 0.72, a * 0.88, Math.sin(o) * 0.72, 0.018],
    ],
    { sides: 4, c0: soot, c1: [0.45, 0.42, 0.4] },
  );
  return e.build();
}

function mF(n) {
  // 炭火烧烤地坑：焦黑石圈 + 滚烫炭堆 + 三根黑铁烧烤篦子横条
  const t = new ke(n),
    e = new Be(),
    s = yt(2365980),
    i = yt(6308412),
    iron = yt(2630694);
  gn(
    e,
    [
      [0, -0.06, 0, 0.52],
      [0, 0.14, 0, 0.42],
      [0, 0.24, 0, 0.32],
      [0, 0.18, 0, 0.24],
    ],
    { sides: 8, c0: s, c1: i },
  );
  Ts(e, 0, 0.16, 0, 0.24, 0.07, 0.24, {
    detail: 0,
    bump: 0.25,
    seed: n,
    bottom: [1, 0.34, 0.06],
    top: [1, 0.76, 0.24],
    glow: 1,
  });
  for (let b = -1; b <= 1; b++) {
    gn(
      e,
      [
        [-0.32, 0.26, b * 0.11, 0.022],
        [0.32, 0.26, b * 0.11, 0.022],
      ],
      { sides: 4, c0: iron, c1: iron },
    );
  }
  for (let a = 0; a < 4; a++) {
    const o = (a / 4) * Zs + t.range(-0.3, 0.3);
    Ts(e, Math.cos(o) * 0.46, 0.06, Math.sin(o) * 0.46, 0.15, 0.11, 0.13, {
      detail: 0,
      bump: 0.25,
      seed: n + a,
      bottom: s,
      top: i,
      flat: !0,
    });
  }
  return e.build();
}

function gF(n) {
  // 翻倒的巨型木猪食槽：粗木槽身 + 铁箍 + 洒出来的野菇与巨型啃剩大骨头
  const t = new ke(n),
    e = new Be(),
    wood0 = yt(5257518),
    wood1 = yt(8281912),
    iron = yt(3091756),
    bone = yt(15654346),
    a = t.range(2.0, 2.5);
  // 粗壮长方形木槽（带两侧铁箍）
  gn(
    e,
    [
      [-a / 2, 0.32, 0, 0.4],
      [-a * 0.16, 0.35, 0.04, 0.42],
      [a * 0.2, 0.31, -0.03, 0.41],
      [a / 2, 0.28, 0, 0.38],
    ],
    { sides: 4, c0: wood0, c1: wood1, cap: !0 },
  );
  for (const r of [-0.36, 0.36]) {
    gn(
      e,
      [
        [r * a - 0.06, 0.33, 0, 0.44],
        [r * a + 0.06, 0.33, 0, 0.44],
      ],
      { sides: 4, c0: iron, c1: Ht(iron, 1.3) },
    );
  }
  // 槽上与槽边溢出的苔藓泥渣、肥大蘑菇与巨骨
  Ts(e, t.range(-0.35, 0.35), 0.64, 0.05, 0.56, 0.14, 0.34, {
    detail: 0,
    bump: 0.22,
    seed: n,
    bottom: yt(5926196),
    top: yt(9608780),
  });
  Ts(e, a * 0.25, 0.7, 0.08, 0.16, 0.1, 0.16, {
    detail: 0,
    seed: n + 1,
    bottom: yt(13400148),
    top: yt(16165752),
  });
  // 一根斜靠在猪槽边的巨型大骨头
  gn(
    e,
    [
      [-a * 0.32, 0.12, 0.46, 0.075],
      [0.05, 0.48, 0.38, 0.062],
      [a * 0.24, 0.72, 0.28, 0.075],
    ],
    { sides: 6, c0: Ht(bone, 0.85), c1: bone, cap: !0 },
  );
  Ts(e, -a * 0.34, 0.12, 0.48, 0.12, 0.11, 0.12, { detail: 0, seed: n + 4, bottom: Ht(bone, 0.85), top: bone });
  Ts(e, a * 0.26, 0.74, 0.28, 0.12, 0.11, 0.12, { detail: 0, seed: n + 5, bottom: Ht(bone, 0.85), top: bone });
  return e.build();
}

function xF(n, t) {
  const e = new ke(n),
    s = new Be(),
    i = yt(4864556),
    a = yt(8020552),
    o = 3;
  for (let r = 0; r < o; r++) {
    const l = (r - 1) * e.range(0.45, 0.7),
      c = l + e.range(-0.35, 0.35),
      f = e.range(0.09, 0.14);
    gn(
      s,
      [
        [-0.75, t + 0.05, l * 0.6, f * 0.8],
        [-0.25, t + 0.22, l * 0.8, f],
        [-0.02, t - 0.25, l, f],
        [-0.08, t * 0.5, (l + c) / 2, f * 0.9],
        [-0.05, 0.3, c, f * 0.8],
        [-0.02, -0.1, c + e.range(-0.15, 0.15), f * 0.55],
      ],
      { sides: 5, c0: a, c1: i },
    );
  }
  return s.build();
}

function H_(n) {
  // 发酵酸瓜灯笼：扭曲藤茎托着一只鼓胀发亮的条纹发酵酸瓜罐，瓶口垂出琥珀汁珠
  const t = new ke(n),
    e = new Be(),
    s = yt(5070398),
    i = t.range(0.62, 0.88),
    a = 0.3;
  gn(
    e,
    [
      [0, -0.1, 0, 0.075],
      [0.08, i * 0.55, 0, 0.058],
      [a, i * 0.95, 0, 0.045],
      [a + 0.08, i * 0.78, 0, 0.032],
    ],
    { sides: 5, c0: Ht(s, 0.72), c1: s, sway1: 0.32 },
  );
  for (const l of [-1, 1]) {
    const c = e.vertex(0, 0, 0, Ht(s, 0.8), 0, 1, 0, 0),
      f = e.vertex(0.12, 0.24, l * 0.32, s, 0, 1, 0, 0.3),
      d = e.vertex(0.32, 0.1, l * 0.44, yt(8163918), 0, 1, 0, 0.5);
    (e.tri(c, f, d), e.tri(c, d, f));
  }
  // 鼓胀发光的发酵瓜身（带 maskedTint 染出粉/白/黄野果色）
  Ts(e, a + 0.08, i * 0.58, 0, 0.21, 0.25, 0.21, {
    detail: 1,
    bump: 0.14,
    seed: n,
    bottom: [0.92, 0.82, 0.78],
    top: [1, 1, 1],
    glow: 0.35,
    mask: 1,
    swayBottom: 0.35,
    swayTop: 0.42,
  });
  // 底部滴落的荧光琥珀发酵液滴
  Ts(e, a + 0.08, i * 0.3, 0, 0.095, 0.11, 0.095, {
    detail: 0,
    seed: n + 3,
    bottom: [1, 0.68, 0.18],
    top: [1, 0.92, 0.45],
    glow: 1,
    swayBottom: 0.42,
    swayTop: 0.42,
  });
  return e.build();
}

function $_(n) {
  // 渊龙泥沼白骨肋骨拱门：从岩崖破土弯出的远古巨猪化石肋骨与大獠牙 + 荧光紫沼藤壶
  const t = new ke(n),
    e = new Be(),
    boneDark = yt(9074030),
    boneMid = yt(13483692),
    boneTip = yt(15918796),
    mudRock = yt(4865338),
    a = t.range(1.75, 2.35),
    o = t.range(1.25, 1.6),
    r = 6,
    l = [];
  for (let c = 0; c <= r; c++) {
    const f = -0.18 + (o * c) / r,
      u = c / r;
    l.push([
      Math.sin(u * 2.4) * 0.14,
      Math.sin(f) * a,
      -Math.cos(f) * a + a * 0.78,
      0.24 * (1 - u * 0.72) + 0.03,
    ]);
  }
  gn(e, l, { sides: 6, c0: boneDark, c1: boneTip, cap: !0 });
  // 伴生小弯獠牙
  const sPts = [];
  for (let c = 0; c <= 4; c++) {
    const u = c / 4,
      f = -0.1 + u * 1.15;
    sPts.push([0.42 + u * 0.15, Math.sin(f) * a * 0.56, -Math.cos(f) * a * 0.56 + a * 0.44, 0.13 * (1 - u * 0.72)]);
  }
  gn(e, sPts, { sides: 5, c0: boneDark, c1: boneMid, cap: !0 });
  // 贴附在肋骨上的发光紫沼泽毒泡/藤壶
  for (let c = 1; c < r; c += 2) {
    const p = l[c];
    Ts(e, p[0] + 0.16, p[1], p[2] + 0.08, 0.13, 0.11, 0.13, {
      detail: 0,
      bump: 0.18,
      seed: n + c,
      bottom: [0.55, 0.25, 0.92],
      top: [0.85, 0.65, 1],
      glow: 0.9,
    });
  }
  Ts(e, 0.12, 0.06, -a * 0.22, 0.54, 0.24, 0.46, {
    detail: 0,
    bump: 0.26,
    seed: n,
    bottom: Ht(mudRock, 0.75),
    top: mudRock,
    flat: !0,
  });
  return e.build();
}

function G_(n) {
  // 野猪霸主台祭坛：奇数种子生成「翻滚炖肉大铁锅」，偶数种子生成「巨岩插大屠刀+交叉獠牙碑」
  const t = new ke(n),
    e = new Be(),
    iron0 = yt(2301728),
    iron1 = yt(4736068),
    rock0 = yt(4207406),
    rock1 = yt(7363406),
    bone = yt(16116434);
  if (n % 2 === 1) {
    const r = t.range(0.75, 0.96);
    // 粗犷大铁锅身
    gn(
      e,
      [
        [0, 0.04, 0, r * 0.58],
        [0, r * 0.35, 0, r * 0.95],
        [0, r * 0.72, 0, r * 0.9],
        [0, r * 0.92, 0, r * 0.76],
        [0, r * 1.0, 0, r * 0.86],
      ],
      { sides: 9, c0: iron0, c1: iron1, cap: !0 },
    );
    // 锅底三足 + 滚烫红炭火床
    for (let k = 0; k < 3; k++) {
      const ang = (k / 3) * Zs + 0.4;
      gn(
        e,
        [
          [Math.cos(ang) * r * 0.62, -0.14, Math.sin(ang) * r * 0.62, r * 0.14],
          [Math.cos(ang) * r * 0.55, r * 0.26, Math.sin(ang) * r * 0.55, r * 0.12],
        ],
        { sides: 5, c0: iron0, c1: iron1 },
      );
    }
    Ts(e, 0, 0.05, 0, r * 0.6, 0.14, r * 0.6, {
      detail: 0,
      bump: 0.2,
      seed: n + 1,
      bottom: [1, 0.3, 0.05],
      top: [1, 0.7, 0.18],
      glow: 0.95,
    });
    // 锅里沸腾发亮的黄金浓汤 + 探出来的巨骨棒
    Ts(e, 0, r * 0.94, 0, r * 0.72, 0.12, r * 0.72, {
      detail: 1,
      bump: 0.12,
      seed: n + 2,
      bottom: [1, 0.56, 0.12],
      top: [1, 0.88, 0.36],
      glow: 1,
    });
    gn(
      e,
      [
        [-r * 0.22, r * 0.82, 0.05, r * 0.11],
        [r * 0.42, r * 1.48, -0.08, r * 0.09],
      ],
      { sides: 6, c0: Ht(bone, 0.85), c1: bone, cap: !0 },
    );
    Ts(e, r * 0.46, r * 1.54, -0.1, r * 0.18, r * 0.15, r * 0.16, {
      detail: 0,
      seed: n + 4,
      bottom: Ht(bone, 0.85),
      top: bone,
    });
    return e.build();
  }
  // 变体 B：焦裂巨岩底座 + 斜劈入石的超大铁杀猪刀 + 两侧翘起巨型野猪獠牙
  const a = t.range(0.62, 0.88);
  Ts(e, 0, a * 0.32, 0, a * 1.05, a * 0.68, a * 0.92, {
    detail: 0,
    bump: 0.3,
    seed: n,
    bottom: Ht(rock0, 0.72),
    top: rock1,
    flat: !0,
  });
  // 超大杀猪刀刃（宽厚带刀背）
  gn(
    e,
    [
      [0, a * 0.45, 0, a * 0.24],
      [0.06, a * 1.25, 0.03, a * 0.34],
      [0.12, a * 1.58, 0.05, a * 0.28],
    ],
    { sides: 4, c0: iron1, c1: yt(12302520), cap: !0 },
  );
  // 木刀柄
  gn(
    e,
    [
      [0.14, a * 1.52, 0.05, a * 0.09],
      [0.24, a * 2.02, 0.08, a * 0.08],
    ],
    { sides: 6, c0: yt(5914166), c1: yt(9066564), cap: !0 },
  );
  // 两侧交叉刺出的发光金热巨獠牙
  for (const sgn of [-1, 1]) {
    gn(
      e,
      [
        [sgn * a * 0.55, a * 0.3, 0.15, a * 0.17],
        [sgn * a * 0.92, a * 0.72, 0.24, a * 0.11],
        [sgn * a * 0.84, a * 1.28, 0.18, a * 0.035],
      ],
      { sides: 5, c0: [1, 0.65, 0.22], c1: [1, 0.92, 0.55], glow: 0.85, cap: !0 },
    );
  }
  return e.build();
}

function V_(n) {
  // 猪鼻警告界石：粗凿风化石块 + 发光双鼻孔猪鼻符文
  const t = new ke(n),
    e = new Be(),
    s = yt(10919828),
    i = yt(6510924),
    a = t.range(0.32, 0.44);
  Ts(e, 0, a * 0.44, 0, 0.3, a * 0.66, 0.22, {
    detail: 0,
    bump: 0.16,
    seed: n,
    bottom: i,
    top: s,
    flat: !0,
  });
  for (const sgn of [-1, 1]) {
    Ts(e, sgn * 0.075, a * 0.48, 0.19, 0.038, 0.062, 0.03, {
      detail: 0,
      seed: n + sgn + 3,
      bottom: [1, 1, 1],
      top: [1, 1, 1],
      glow: 0.95,
      mask: 1,
    });
  }
  return e.build();
}

function yF(n) {
  const t = new Be();
  return (
    Ho(t, 0, 0.22, 0, 0.58, {
      lobes: 5,
      dark: yt(4616012),
      mid: yt(8824972),
      light: yt(14675188),
      seed: n,
      sway0: 0.05,
      sway1: 0.2,
      thick: 0.62,
    }),
    Ho(t, 0.42, 0.15, 0.2, 0.38, {
      lobes: 5,
      dark: yt(4616012),
      mid: yt(9877408),
      light: yt(15596024),
      seed: n + 3,
      sway0: 0.05,
      sway1: 0.2,
      thick: 0.62,
    }),
    t.build()
  );
}

function vF(n, t, e, s) {
  const i = [];
  for (const a of n)
    for (const o of a.rim) {
      const r = t - o.x,
        l = e - o.z,
        c = Math.hypot(r, l);
      c > s || c < 0.5 || (r / c) * o.ox + (l / c) * o.oz < 0.35 || i.push({ rp: o, cliff: a, dist: c });
    }
  return (i.sort((a, o) => a.dist - o.dist), i);
}

function dd(n, t, e, s) {
  const i = [];
  for (const a of n) {
    if (i.length >= t) break;
    i.some((o) => Math.hypot(o.rp.x - a.rp.x, o.rp.z - a.rp.z) < e) || s.chance(0.25) || i.push(a);
  }
  return i;
}

const bF = {
  1: yt(10477823),
  2: yt(16747068),
  3: yt(13490512),
  4: yt(x1.amber),
  5: yt(12354815),
  6: yt(16763200),
};

function _F(n, t, e, s, i, a, o, r) {
  const l = {
      frostBranch: [O_(401), O_(409)],
      frostShrub: yF(419),
      charStump: [B_(421), B_(431)],
      vent: mF(433),
      log: gF(439),
      lampFlower: [H_(443), H_(449)],
      starArc: [$_(457), $_(461)],
      meteor: [G_(463), G_(466)],
      rune: [V_(479), V_(487)],
      // 骷髅野牛营地专属靠墙装饰：巨型恐龙肋骨脊椎化石 + 巨兽带角骸骨头颅
      dinoFossil: (() => {
        const g = new Be(),
          b0 = yt(0x9b9078),
          b1 = yt(0xd8cfb8),
          b2 = yt(0xe6decb);
        // 弯曲恐龙脊椎主干（沿局部 X 倾斜嵌入崖壁）
        gn(
          g,
          [
            [-1.55, 0.12, -0.1, 0.16],
            [-0.75, 0.42, 0.04, 0.18],
            [0.1, 0.54, 0.08, 0.17],
            [0.95, 0.38, 0.02, 0.14],
            [1.65, 0.14, -0.08, 0.1],
          ],
          { sides: 7, c0: b0, c1: b1, cap: !0 },
        );
        // 5 对弧形巨型恐龙肋骨从崖壁破岩弯出
        for (let k = 0; k < 5; k++) {
          const rx = -1.15 + k * 0.56,
            baseY = 0.28 + Math.sin(((k + 0.5) / 5) * Math.PI) * 0.25,
            arcH = 0.85 + Math.sin(((k + 0.5) / 5) * Math.PI) * 0.52,
            reach = 0.82 + Math.sin(((k + 0.5) / 5) * Math.PI) * 0.45;
          gn(
            g,
            [
              [rx, baseY, -0.04, 0.085],
              [rx + 0.04, baseY + arcH * 0.72, reach * 0.42, 0.068],
              [rx + 0.08, baseY + arcH, reach * 0.88, 0.048],
              [rx + 0.1, baseY + arcH * 0.58, reach * 1.08, 0.024],
            ],
            { sides: 6, c0: b0, c1: b2, cap: !0 },
          );
          // 脊椎棘突
          Ts(g, rx, baseY + 0.18, -0.06, 0.1, 0.2, 0.08, { detail: 0, seed: 300 + k, bottom: b0, top: b2, flat: !0 });
        }
        return g.build();
      })(),
      boneSkull: (() => {
        const g = new Be(),
          b0 = yt(0x8e836d),
          b1 = yt(0xdad1bc),
          b2 = yt(0xebe4d4),
          eyeC = yt(0x1f1b18);
        // 巨兽/恐龙头盖骨 + 吻部
        Ts(g, 0, 0.44, 0, 0.48, 0.36, 0.52, { detail: 1, bump: 0.12, seed: 340, bottom: b0, top: b2, flat: !0 });
        Ts(g, 0, 0.32, 0.48, 0.34, 0.22, 0.46, { detail: 1, bump: 0.1, seed: 342, bottom: b0, top: b1, flat: !0 });
        // 深陷黑眼窝 + 鼻腔
        for (const sg of [-1, 1]) {
          Ts(g, sg * 0.24, 0.44, 0.24, 0.13, 0.14, 0.14, { detail: 0, seed: 345 + sg, bottom: eyeC, top: eyeC, flat: !0 });
          // 弯角
          gn(
            g,
            [
              [sg * 0.36, 0.58, -0.1, 0.11],
              [sg * 0.72, 0.78, 0.05, 0.075],
              [sg * 0.94, 1.08, 0.32, 0.025],
            ],
            { sides: 6, c0: b0, c1: b2, cap: !0 },
          );
        }
        Ts(g, 0, 0.34, 0.84, 0.12, 0.09, 0.12, { detail: 0, seed: 349, bottom: eyeC, top: eyeC, flat: !0 });
        // 散落在头骨旁的粗大股骨
        gn(
          g,
          [
            [-0.78, 0.1, 0.32, 0.11],
            [-0.2, 0.09, 0.62, 0.07],
            [0.42, 0.11, 0.92, 0.11],
          ],
          { sides: 6, c0: b0, c1: b1, cap: !0 },
        );
        return g.build();
      })(),
    },
    c = new Map(),
    f = [],
    d = (h, u) => {
      const m = h.rp.inset + u;
      return [h.rp.x - h.rp.ox * m, h.cliff.topY(m) - 0.03, h.rp.z - h.rp.oz * m];
    };
  for (const h of e.map.camps) {
    if (h.monsterType === "gold_clam") continue;
    const u = Cx[h.monsterType] ?? 3,
      m = new ke(4400 + h.id * 7),
      x = Bf(h.monsterType),
      p = h.pos.x,
      g = h.pos.y,
      y = bF[u] ?? bF[3],
      v = u >= 5,
      _ = vF(s, p, g, x + (v ? 9 : 7));
    a.reserve(p, g);
    // 彻底删除围着每个野区营地摆一圈的规整石头/符文祭坛圆环！
    // 改为在窝边随机靠墙/靠边缘零散扔 2~3 块粗糙碎石，像自然野兽巢穴而不是魔法召唤阵
    const clutterN = v ? 4 : 2;
    for (let M = 0; M < clutterN; M++) {
      const S = m.range(0, Zs),
        b = x * m.range(0.95, 1.28),
        w = p + Math.cos(S) * b,
        T = g + Math.sin(S) * b;
      if (e.solidDist(w, T) < 0.35 || e.laneDist(w, T) < 0.85) continue;
      const E = e.heightAt(w, T),
        A = m.range(0.55, 1.05) * (v ? 1.15 : 1);
      n.add(
        m.pick(t.rocks),
        ae(w, E - 0.04, T, m.range(0, Zs), A, A * m.range(0.7, 1.15), m.range(-0.2, 0.2), m.range(-0.2, 0.2)),
        { shadow: !1, tint: u === 2 ? [0.42, 0.34, 0.3] : [0.86, 0.8, 0.72] },
      );
    }
    switch (u) {
      case 1: {
        for (const M of dd(_, 4, 2.6, m)) {
          const [S, b, w] = d(M, m.range(0.5, 1.1)),
            T = m.next();
          if (T < 0.65)
            (n.add(m.pick(l.frostBranch), ae(S, b, w, m.range(0, Zs), m.range(0.95, 1.2)), { glow: 0.25 }),
              i.aoBlobs.push({ x: S, y: b + 0.06, z: w, r: 0.85, strength: 0.3 }));
          else n.add(l.frostShrub, ae(S, b, w, m.range(0, Zs), m.range(0.9, 1.3)));
        }
        r.push({ kind: "fog", x: p, y: 0.32, z: g, width: 9, color: tl.cold, alpha: 0.09 });
        break;
      }
      case 2: {
        for (const M of dd(_, 3, 2.8, m)) {
          const [S, b, w] = d(M, m.range(0.5, 1));
          (n.add(m.pick(l.charStump), ae(S, b, w, m.range(0, Zs), m.range(0.95, 1.25)), { glow: 0.75 }),
            i.aoBlobs.push({ x: S, y: b + 0.06, z: w, r: 0.9, strength: 0.34 }));
        }
        for (let M = 0; M < 3; M++) {
          const S = m.range(0, Zs),
            b = x * m.range(0.84, 1.05),
            w = p + Math.cos(S) * b,
            T = g + Math.sin(S) * b;
          e.solidDist(w, T) < 0.5 ||
            e.laneDist(w, T) < 0.8 ||
            (n.add(l.vent, ae(w, 0, T, m.range(0, Zs), m.range(0.85, 1.05)), { shadow: !1, glow: 0.75 }),
            o.push({ x: w, y: 0.24, z: T, radius: 0.22, color: [1, 0.52, 0.16], count: 2, mode: 1, range: 1.8, size: 0.55 }));
        }
        break;
      }
      case 3: {
        const M = _[0];
        if (M) {
          const S = Math.round(M.rp.y * 10) / 10;
          let b = c.get(S);
          (b || ((b = xF(491 + S * 10, M.rp.y)), c.set(S, b), f.push(b)),
            n.add(
              b,
              ae(
                M.rp.x - M.rp.ox * (M.rp.inset - 0.12),
                0,
                M.rp.z - M.rp.oz * (M.rp.inset - 0.12),
                vr(M.rp.ox, M.rp.oz),
                1,
              ),
            ));
          const w = _.find((C) => Math.hypot(C.rp.x - M.rp.x, C.rp.z - M.rp.z) > 2.5) ?? M,
            [T, E, A] = d(w, 1);
          (n.add(l.log, ae(T, E, A, vr(w.rp.ox, w.rp.oz) + Math.PI / 2 + m.range(-0.3, 0.3), 1.02)),
            i.aoBlobs.push({ x: T, y: E + 0.06, z: A, r: 1.3, strength: 0.36 }));
        }
        if (h.monsterType === "skull_buffalo") {
          // 骷髅野牛营地专属靠墙骸骨/恐龙化石群
          const wallPts = dd(_, 4, 2.2, m);
          if (wallPts[0]) {
            const fp = wallPts[0],
              [fx, , fz] = d(fp, 0.15);
            n.add(
              l.dinoFossil,
              ae(
                fp.rp.x - fp.rp.ox * (fp.rp.inset - 0.18),
                0.08,
                fp.rp.z - fp.rp.oz * (fp.rp.inset - 0.18),
                vr(fp.rp.ox, fp.rp.oz),
                1.18,
              ),
              {},
            );
            i.aoBlobs.push({ x: fx, y: 0.06, z: fz, r: 1.8, strength: 0.38 });
          }
          if (wallPts[1]) {
            const sp = wallPts[1];
            n.add(
              l.boneSkull,
              ae(
                sp.rp.x - sp.rp.ox * (sp.rp.inset - 0.38),
                0.02,
                sp.rp.z - sp.rp.oz * (sp.rp.inset - 0.38),
                vr(sp.rp.ox, sp.rp.oz) + m.range(-0.35, 0.35),
                1.12,
              ),
              {},
            );
            i.aoBlobs.push({
              x: sp.rp.x - sp.rp.ox * (sp.rp.inset - 0.38),
              y: 0.05,
              z: sp.rp.z - sp.rp.oz * (sp.rp.inset - 0.38),
              r: 1.2,
              strength: 0.36,
            });
          }
          if (wallPts[2]) {
            const sp2 = wallPts[2];
            n.add(
              l.dinoFossil,
              ae(
                sp2.rp.x - sp2.rp.ox * (sp2.rp.inset - 0.12),
                0.1,
                sp2.rp.z - sp2.rp.oz * (sp2.rp.inset - 0.12),
                vr(sp2.rp.ox, sp2.rp.oz) + 0.2,
                0.86,
              ),
              {},
            );
          }
          if (wallPts[3]) {
            const sp3 = wallPts[3];
            n.add(
              l.boneSkull,
              ae(
                sp3.rp.x - sp3.rp.ox * (sp3.rp.inset - 0.32),
                0.02,
                sp3.rp.z - sp3.rp.oz * (sp3.rp.inset - 0.32),
                vr(sp3.rp.ox, sp3.rp.oz) - 0.3,
                0.78,
              ),
              {},
            );
          }
        } else {
          for (let S = 0; S < 4; S++) {
            const b = m.range(0, Zs),
              w = p + Math.cos(b) * x * m.range(0.85, 1.08),
              T = g + Math.sin(b) * x * m.range(0.85, 1.08);
            e.solidDist(w, T) < 0.3 ||
              e.laneDist(w, T) < 0.6 ||
              n.add(m.pick(t.mushrooms), ae(w, 0, T, m.range(0, Zs), m.range(0.85, 1.25)), {
                shadow: !1,
                tint: m.pick([yt(14182458), yt(14725232)]),
                maskedTint: !0,
                glow: 0,
              });
          }
        }
        break;
      }
      case 4: {
        for (const M of dd(_, 4, 1.7, m)) {
          const [S, b, w] = d(M, m.range(0.1, 0.35)),
            T = Pt(yt(x1.petalPink), yt(x1.petalWhite), m.next());
          (n.add(
            m.pick(l.lampFlower),
            ae(S, b, w, vr(M.rp.ox, M.rp.oz) + m.range(-0.4, 0.4), m.range(0.9, 1.25)),
            { tint: T, maskedTint: !0, glow: 0.4 },
          ),
            a.reserve(S, w));
        }
        break;
      }
      case 5: {
        for (const M of dd(_, 4, 4.2, m)) {
          const [S, b, w] = d(M, m.range(0.7, 1.2));
          (n.add(
            m.pick(l.starArc),
            ae(S, b, w, vr(M.rp.ox, M.rp.oz) + m.range(-0.4, 0.4), m.range(0.9, 1.15)),
            { glow: 0.35 },
          ),
            i.aoBlobs.push({ x: S, y: b + 0.06, z: w, r: 0.9, strength: 0.32 }));
        }
        r.push({
          kind: "fog",
          x: p,
          y: Fn + 0.35,
          z: g,
          width: 11,
          color: Pt(tl.cold, tl.violet, 0.2),
          alpha: 0.09,
        });
        break;
      }
      default: {
        for (const M of dd(_, 4, 3.6, m)) {
          const [S, b, w] = d(M, m.range(0.6, 1.2));
          (n.add(
            m.pick(l.meteor),
            ae(
              S,
              b - 0.22,
              w,
              m.range(0, Zs),
              m.range(0.95, 1.35),
              void 0,
              m.range(-0.18, 0.18),
              m.range(-0.18, 0.18),
            ),
            { glow: 0.65 },
          ),
            a.reserve(S, w),
            i.aoBlobs.push({ x: S, y: b + 0.06, z: w, r: 1.1, strength: 0.34 }));
        }
        (r.push({ kind: "fog", x: p, y: Fn + 0.32, z: g, width: 10, color: tl.steam, alpha: 0.09 }),
          o.push({
            x: p,
            y: Fn + 0.12,
            z: g,
            radius: x * 0.65,
            color: [0.95, 0.88, 0.72],
            count: 6,
            mode: 1,
            range: 2.2,
            size: 0.75,
          }));
      }
    }
  }
  for (const h of Object.values(l)) Array.isArray(h) ? h.forEach((u) => u.dispose()) : h.dispose();
  f.forEach((h) => h.dispose());
}
export { JN, tF, iF, lF, cF, hF, pF, _F };
