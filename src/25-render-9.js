// 25-render-9.js — render｜73 个顶层语句｜63KB
// 对应 game.pretty.js 第 49122–51324 行
// 关键内容：
//   sU                    云团：亮顶、蓝灰的谷；朝向太阳的一侧镶暖亮边，背光一侧
//   cU                    波纹法线(世界空间 → 视图空间)
//   Wa                    没有关节 ${t}
//   nU                    sky-dome
//   aU                    mountains
//   dU                    position
//
// 由 tools/split.mjs 自动生成；手改后若重新生成会被覆盖。
import { Ee, Ul, fi, pi, ri } from './04-audio-2.js';
import { Ri, dt } from './05-three.js';
import { Ke, Ut, sa } from './06-three-2.js';
import { Ae, An, Bn, Ji, N0, Sn, pm } from './07-three-3.js';
import { ex, xm } from './08-three-4.js';
import { ee } from './10-render-2.js';
import { Yt, fs, ke, nn, un } from './14-three-7.js';
import { Df, Ff, If, KL, Nf, Pf, Qc, Vl, aa, as, cL, hL, jM, mf } from './15-render-4.js';
import { Ah, Be, Bf, Cx, Fn, H1, Ht, Kz, Pt, Yz, Zz, c_, mapHasShopBay, mn, qz, xf, yo, yt } from './21-core-4.js';
import { $N, CN, QN, Ts, ZN, ae, cN, gn, sN, vr } from './22-render-6.js';
import { JN, _F, cF, hF, iF, lF, pF, tF } from './23-render-7.js';
import { GF, Oo, PF, S8, SF, T8, TF, XF, X_, YF, Y_, _f, bf, ef, jF, j_, q_, vf, x3, xs } from './24-render-8.js';
import { addEnrichedMapDetails, createAmbientMapLife } from './61-map-details.js';
import { createMidBridgeMesh } from './62-mid-bridge.js';

function KF() {
  // 威严厚重的玄武岩雕刻野猪战神像（正面朝 +x）：深岩雕像质感、象牙长獠牙、锻造古铜王冠与胸徽
  const n = new Be(),
    t = Pt(Oo, xs, 0.25),
    stoneHi = Pt(xs, ef, 0.35),
    tusk0 = yt(0xb5a482),
    tusk1 = yt(0xf0e4c8),
    bronze0 = yt(0x7c582c),
    bronze1 = yt(0xdcb468),
    holeC = [0.05, 0.05, 0.06];
  // 阶梯状厚重切石基座
  (j_(n, 0, 0.34, 0, 0.92, 0.38, 0.92, xs, t),
    j_(n, 0, 0.46, 0, 0.74, 0.14, 0.74, stoneHi, xs));
  // 雄壮蹲坐石雕野猪战躯
  gn(
    n,
    [
      [0, 0.44, 0, 0.38],
      [0.04, 0.92, 0, 0.44],
      [0.03, 1.38, 0, 0.39],
      [0.01, 1.72, 0, 0.32],
    ],
    { sides: 8, c0: t, c1: xs, cap: !0 },
  );
  // 棱角分明的石雕野猪首
  Ts(n, 0.06, 1.94, 0, 0.37, 0.32, 0.35, {
    detail: 1,
    bump: 0.1,
    seed: 11,
    bottom: t,
    top: stoneHi,
    flat: !0,
  });
  // 粗凿石猪吻部
  Ts(n, 0.4, 1.88, 0, 0.22, 0.16, 0.24, {
    detail: 1,
    bump: 0.06,
    seed: 12,
    bottom: t,
    top: xs,
    flat: !0,
  });
  for (const sgn of [-1, 1]) {
    Ts(n, 0.56, 1.88, sgn * 0.09, 0.045, 0.06, 0.045, { detail: 0, seed: 13 + sgn, bottom: holeC, top: holeC });
    Ts(n, 0.31, 2.07, sgn * 0.17, 0.05, 0.042, 0.05, {
      detail: 0,
      seed: 16 + sgn,
      bottom: bronze0,
      top: bronze1,
      glow: 0.12,
    });
    Ts(n, 0.02, 2.22, sgn * 0.3, 0.11, 0.16, 0.14, { detail: 0, bump: 0.1, seed: 20 + sgn, bottom: t, top: xs, flat: !0 });
    // 上翘雄壮象牙大獠牙
    gn(
      n,
      [
        [0.24, 1.74, sgn * 0.24, 0.062],
        [0.45, 1.84, sgn * 0.35, 0.046],
        [0.52, 2.09, sgn * 0.32, 0.015],
      ],
      { sides: 6, c0: tusk0, c1: tusk1, cap: !0 },
    );
    // 抱胸战臂
    gn(
      n,
      [
        [0.06, 1.44, sgn * 0.37, 0.115],
        [0.22, 1.24, sgn * 0.35, 0.098],
        [0.36, 1.18, sgn * 0.16, 0.078],
      ],
      { sides: 6, c0: t, c1: xs, cap: !0 },
    );
  }
  // 锻造古铜王冠
  gn(
    n,
    [
      [0.05, 2.24, 0.02, 0.15],
      [0.07, 2.4, 0.03, 0.18],
    ],
    { sides: 6, c0: bronze0, c1: bronze1, cap: !0 },
  );
  // 胸前锻造古铜盾徽
  Ts(n, 0.43, 1.18, 0, 0.12, 0.14, 0.16, {
    detail: 1,
    bump: 0.05,
    seed: 2,
    bottom: bronze0,
    top: bronze1,
    flat: !0,
  });
  return n.build();
}

function K_(n) {
  // 路边半埋在泥里的破木猪车轮与断栅栏木条（彻底取代原版发光金纹石弧！）
  const t = new ke(n),
    e = new Be(),
    wood0 = yt(4860190),
    wood1 = yt(8211258),
    iron = yt(3091498),
    r = t.range(0.48, 0.66),
    segs = 8;
  // 破损木车轮外圈（缺 1~2 段轮辋，半陷泥里）
  const rimPts = [];
  for (let d = 0; d <= segs; d++) {
    const h = (d / segs) * Math.PI * 1.45;
    rimPts.push([Math.cos(h) * r, 0.08 + Math.sin(h * 1.3) * 0.04, Math.sin(h) * r, 0.065]);
  }
  gn(e, rimPts, { sides: 5, c0: wood0, c1: wood1, cap: !0 });
  // 中央铁箍轮毂 + 4 根歪斜辐条
  Ts(e, 0, 0.09, 0, 0.14, 0.11, 0.14, { detail: 0, seed: n, bottom: iron, top: Ht(iron, 1.25), flat: !0 });
  for (let d = 0; d < 4; d++) {
    const h = 0.18 + (d / 4) * Math.PI * 1.3;
    gn(
      e,
      [
        [0, 0.09, 0, 0.036],
        [Math.cos(h) * r * 0.92, 0.09, Math.sin(h) * r * 0.92, 0.028],
      ],
      { sides: 4, c0: wood0, c1: wood1 },
    );
  }
  // 旁边再斜插一根断掉的木栅栏残桩
  gn(
    e,
    [
      [-r * 0.8, 0.04, -r * 0.45, 0.06],
      [r * 0.45, 0.14, -r * 0.72, 0.045],
    ],
    { sides: 5, c0: Ht(wood0, 0.8), c1: wood1, cap: !0 },
  );
  return e.build();
}

function ZF() {
  const n = {
      starLamp: XF(),
      steles: [q_(61), q_(67)],
      fallenSteles: [X_(71), X_(73)],
      flag: YF(),
      mooringPosts: [Y_(79), Y_(83)],
      watcher: KF(),
      inlayArcs: [K_(89), K_(97)],
    },
    t = [];
  for (const e of Object.values(n)) Array.isArray(e) ? t.push(...e) : t.push(e);
  return { ...n, dispose: () => t.forEach((e) => e.dispose()) };
}

const QF = 9;

function JF(n) {
  const t = n.map,
    e = [],
    s = t.walls.map(() => []);
  return (
    t.walls.forEach((i, a) => {
      const o = [];
      for (let l = 0; l < i.length; l++) {
        const c = i[l],
          f = i[(l + 1) % i.length],
          d = Math.hypot(f.x - c.x, f.y - c.y);
        if (d < 6.5) continue;
        const h = (f.x - c.x) / d,
          u = (f.y - c.y) / d;
        let m = u,
          x = -h;
        if (
          (yo({ x: (c.x + f.x) / 2 + m * 0.2, y: (c.y + f.y) / 2 + x * 0.2 }, i) && ((m = -m), (x = -x)),
          !(x < -0.35))
        )
          for (let p = 2.6; p <= d - 2.6; p += 1.3) {
            const g = { x: c.x + h * p, y: c.y + u * p },
              y = g.x + m * 1.2,
              v = g.y + x * 1.2;
            if (
              n.riverDist(y, v) < 1.5 ||
              n.baseDist(y, v) < 2 ||
              n.padDist(y, v) < 1 ||
              n.bushDist(y, v) < 0.5 ||
              n.boundDist(g.x, g.y) < 3
            )
              continue;
            const _ = n.laneDist(y, v),
              k = n.campDist(y, v);
            let M = 0;
            (_ > -0.5 && _ < 7 ? (M = 2 - _ * 0.15) : k < 7 && (M = 1 - k * 0.05),
              !(M <= 0) &&
                ((M += x * 0.4 + nn(Math.round(g.x * 3), Math.round(g.y * 3), 17) * 0.3),
                o.push({ p: g, score: M })));
          }
      }
      o.sort((l, c) => c.score - l.score);
      let r = 0;
      for (const l of o) {
        if (r >= 3) break;
        e.some((c) => Math.hypot(c.x - l.p.x, c.y - l.p.y) < QF) || (e.push(l.p), s[a].push(l.p), r++);
      }
    }),
    s
  );
}

function tU(n, t) {
  let e = 1 / 0;
  const s = { x: t.x, y: t.y };
  for (const i of Object.values(n.map.lanes))
    for (let a = 1; a < i.length; a++) {
      const o = i[a - 1],
        r = i[a],
        l = Ah(t, o, r);
      if (l < e) {
        e = l;
        const c = (r.x - o.x) ** 2 + (r.y - o.y) ** 2 || 1,
          f = Math.min(1, Math.max(0, ((t.x - o.x) * (r.x - o.x) + (t.y - o.y) * (r.y - o.y)) / c));
        ((s.x = o.x + (r.x - o.x) * f), (s.y = o.y + (r.y - o.y) * f));
      }
    }
  return s;
}

function eU(n, t, e, s, i, a, o) {
  const r = e.map,
    l = new ke(9091);
  s.forEach((h) => {
    for (const u of h.niches) {
      const m = vr(u.ox, u.oz),
        x = u.x + u.ox * 1.4,
        p = u.z + u.oz * 1.4,
        g = e.campDist(x, p) < 6,
        y = l.next(),
        v = Ht([1, 1, 1], l.range(0.9, 1.04));
      (g && y < 0.55) || y < 0.12
        ? (n.add(
            t.watcher,
            ae(u.x - u.ox * 0.08, u.y - 0.04, u.z - u.oz * 0.08, m + l.range(-0.12, 0.12), 0.92),
            { tint: v },
          ),
          i.aoBlobs.push({ x: u.x, y: u.y + 0.03, z: u.z, r: 0.75, strength: 0.42 }))
        : y < 0.36
          ? (n.add(
              l.pick(t.steles),
              ae(
                u.x - u.ox * 0.12,
                u.y,
                u.z - u.oz * 0.12,
                m + l.range(-0.2, 0.2),
                0.95,
                0.95,
                0,
                l.range(-0.1, 0.02),
              ),
              { tint: v, glow: 1 },
            ),
            i.aoBlobs.push({ x: u.x, y: u.y + 0.03, z: u.z, r: 0.8, strength: 0.4 }))
          : (n.add(t.starLamp, ae(u.x + u.ox * 0.08, u.y - 0.02, u.z + u.oz * 0.08, m + Math.PI / 8, 1.08), {
              tint: v,
              glow: 1,
            }),
            i.aoBlobs.push({ x: u.x, y: u.y + 0.03, z: u.z, r: 0.6, strength: 0.38 }),
            a.reserve(u.x, u.z),
            i.glows.push({ x: x - u.ox * 0.3, z: p - u.oz * 0.3, y: 0.03, r: 1.8, color: x3 }),
            o.push({
              x: u.x,
              y: u.y + 1.2,
              z: u.z,
              radius: 0.5,
              color: x3,
              count: 2,
              mode: 0,
              range: 0.6,
              size: 0.6,
            }));
    }
  });
  const c = [yt(3108832), yt(14169388)];
  for (const h of r.towers) {
    const u = tU(e, h.pos);
    let m = h.pos.x - u.x,
      x = h.pos.y - u.y;
    const p = Math.hypot(m, x);
    p < 0.3 ? ((m = 0.7), (x = 0.7)) : ((m /= p), (x /= p));
    const g = m * 0.8,
      y = x * 0.8 - 0.6,
      v = Math.hypot(g, y) || 1;
    n.add(t.flag, ae(h.pos.x + (g / v) * 1.4, 0, h.pos.y + (y / v) * 1.4, l.range(-0.3, 0.3), 1), {
      tint: c[h.team],
      maskedTint: !0,
    });
  }
  const f = [],
    d = r.bound;
  for (let h = -d + 1; h < d - 1; h += 0.35)
    for (let u = -d + 1; u < d - 1; u += 0.35) {
      const m = e.laneDist(u, h);
      if (m < 0.3 || m > 0.65) continue;
      const x = e.riverDist(u, h);
      x < 0.55 ||
        x > 0.9 ||
        e.solidDist(u, h) < 0.5 ||
        f.some((p) => Math.hypot(p.x - u, p.y - h) < 2.2) ||
        f.push({ x: u, y: h });
    }
  for (const h of f)
    n.add(
      l.pick(t.mooringPosts),
      ae(h.x, 0, h.y, l.range(0, bf), l.range(0.95, 1.1), 1, l.range(-0.06, 0.06), l.range(-0.06, 0.06)),
      { tint: Ht([1, 1, 1], l.range(0.88, 1.02)) },
    );
  for (const h of Object.values(r.lanes)) {
    let u = l.range(4, 9);
    for (let m = 1; m < h.length; m++) {
      const x = h[m - 1],
        p = h[m],
        g = Math.hypot(p.x - x.x, p.y - x.y),
        y = (p.x - x.x) / g,
        v = (p.y - x.y) / g;
      for (; u < g; u += l.range(9, 15)) {
        const _ = l.chance(0.5) ? 1 : -1,
          k = r.laneWidth / 2 + l.range(0.75, 1.3),
          M = x.x + y * u - v * _ * k,
          S = x.y + v * u + y * _ * k,
          b = l.next(),
          w = l.range(0, bf);
        e.laneDist(M, S) < 0.55 ||
          e.riverDist(M, S) < 1.4 ||
          e.baseDist(M, S) < 1 ||
          e.padDist(M, S) < 0.8 ||
          e.solidDist(M, S) < 0.8 ||
          e.bushDist(M, S) < 0.6 ||
          e.campDist(M, S) < 0.5 ||
          (b < 0.45
            ? n.add(l.pick(t.fallenSteles), ae(M, 0, S, w, l.range(0.85, 1)), {
                shadow: !1,
                tint: Ht([1, 1, 1], l.range(0.86, 1)),
              })
            : n.add(l.pick(t.inlayArcs), ae(M, 0, S, w, l.range(0.88, 1.18)), {
                shadow: !1,
                tint: Ht([1, 1, 1], l.range(0.85, 1.05)),
              }));
      }
      u -= g;
    }
  }
}

const Nx = -46;

function nU() {
  const n = new xm(820, 24, 12),
    t = new An({
      uniforms: {
        cHorizon: { value: new Ut(Yt.env.horizon) },
        cZenith: { value: new Ut(Yt.env.zenith) },
        cFog: { value: new Ut(Yt.env.fog) },
      },
      vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }
    `,
      fragmentShader: `
      uniform vec3 cHorizon;
      uniform vec3 cZenith;
      uniform vec3 cFog;
      varying vec3 vDir;
      void main() {
        float h = normalize(vDir).y;
        vec3 col = mix(cHorizon, cZenith, smoothstep(0.0, 0.55, h));
        col = mix(col, cFog, smoothstep(0.06, -0.12, h));
        gl_FragColor = vec4(col, 1.0);
        ${aa}
      }
    `,
      side: pi,
      depthWrite: !1,
      fog: !1,
    }),
    e = new Sn(n, t);
  return ((e.name = "sky-dome"), (e.renderOrder = -10), (e.frustumCulled = !1), e);
}

function sU() {
  const n = new ex(900, 48);
  n.rotateX(-Math.PI / 2);
  const t = new An({
      uniforms: {
        ...N0.clone(ee.fog),
        uTime: fs.uTime,
        uSunXZ: { value: new Ee(as.x, as.z).normalize() },
        cLight: { value: new Ut(Yt.env.cloud) },
        cShade: { value: new Ut(Yt.env.cloudShade) },
        cDeep: { value: new Ut(9466224) },
      },
      vertexShader: `
      #include <common>
      #include <fog_pars_vertex>
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }
    `,
      fragmentShader: `
      #include <common>
      #include <fog_pars_fragment>
      ${Vl}
      uniform float uTime;
      uniform vec2 uSunXZ;
      uniform vec3 cLight;
      uniform vec3 cShade;
      uniform vec3 cDeep;
      varying vec3 vWorldPos;
      void main() {
        vec2 p = vWorldPos.xz * 0.012;
        vec2 drift = vec2(uTime * 0.006, uTime * 0.0035);
        float n = fbm(p + drift);
        float n2 = fbm(p * 2.7 - drift * 1.6 + 7.3);
        float c = n * 0.65 + n2 * 0.35;
        // 荒原暮色尘云海：暖杏顶、赭紫谷
        float lit = n - fbm(p + drift + uSunXZ * 0.045);
        vec3 col = mix(cDeep, cShade, smoothstep(0.25, 0.5, c));
        col = mix(col, cLight, smoothstep(0.45, 0.72, c));
        col += vec3(1.0, 0.86, 0.68) * clamp(lit * 3.4, -0.1, 0.24);
        float sh = fbm(p * 0.35 - drift * 0.6 + 3.1);
        col *= 1.0 - 0.16 * smoothstep(0.5, 0.72, sh);
        gl_FragColor = vec4(col * 1.05, 1.0);
        ${aa}
      }
    `,
      fog: !0,
    }),
    e = new Sn(n, t);
  return (
    (e.position.y = Nx),
    (e.name = "cloud-sea"),
    (e.frustumCulled = !1),
    e.updateMatrix(),
    (e.matrixAutoUpdate = !1),
    e
  );
}

function iU(n, t, e, s, i, a, o, r) {
  const f = [];
  for (let d = 0; d <= 4; d++) {
    const h = d / 4,
      u = [],
      m = Nx - 12 + (i + 12) * h,
      x = s * Math.pow(1 - h, 0.85) + (d === 4 ? 0 : s * 0.03);
    for (let p = 0; p < 9; p++) {
      const g = (p / 9) * Math.PI * 2 + a,
        y = x * (0.78 + nn(p + d * 13, a * 100, 7) * 0.5),
        v = m + (d > 0 && d < 4 ? (nn(p, d + a * 50, 9) - 0.5) * i * 0.16 : 0),
        _ = Math.min(1, Math.max(0, (h - 0.52) * 3.5 + (nn(p, d, 11) - 0.5) * 0.4)),
        k = Pt(Ht(o, 0.8 + h * 0.35), r, _);
      u.push(n.vertex(t + Math.cos(g) * y, v, e + Math.sin(g) * y, k));
    }
    f.push(u);
  }
  for (let d = 0; d < 4; d++)
    for (let h = 0; h < 9; h++) {
      const u = (h + 1) % 9;
      n.quad(f[d][h], f[d + 1][h], f[d + 1][u], f[d][u]);
    }
}

function aU() {
  const n = Qc({
      vertexColors: !0,
      flat: !0,
      steps: 2,
      softness: 0.14,
      rim: 0,
      lightTint: !1,
      glowBoost: 1.1,
    }),
    t = new Be(),
    e = new ke(8086),
    s = yt(8083556),
    i = yt(16176316),
    a = 34;
  for (let f = 0; f < a; f++) {
    const d = (f / a) * Math.PI * 2 + e.range(-0.06, 0.06),
      h = e.range(240, 430),
      u = e.range(72, 195) * (0.7 + 0.5 * un(Math.cos(d) * 2, Math.sin(d) * 2, 2, 5));
    iU(t, Math.cos(d) * h, Math.sin(d) * h, u * e.range(0.55, 0.85), u, e.next() * 6.28, s, i);
  }
  // 扎根于云海深处的荒野赤岩尖柱与獠牙状怪峰（彻底取代突兀浮空岛）
  const o = yt(8609892),
    r = yt(5324854),
    l = yt(13481896);
  for (let f = 0; f < 10; f++) {
    const d = (f / 10) * Math.PI * 2 + e.range(-0.22, 0.22),
      h = e.range(125, 215),
      u = Math.cos(d) * h,
      m = Math.sin(d) * h,
      rad = e.range(9, 18),
      topY = e.range(-4, 24);
    gn(
      t,
      [
        [u, Nx - 24, m, rad * 1.45],
        [u + Math.cos(d) * 4, Nx + (topY - Nx) * 0.45, m + Math.sin(d) * 4, rad * 0.95],
        [u + Math.cos(d) * 10, topY, m + Math.sin(d) * 10, rad * 0.25],
      ],
      { sides: 7, c0: r, c1: f % 3 === 0 ? l : o, cap: !0 },
    );
  }
  // 远景超现实奇观：从东北方云海拔地而起的「巨型野猪火山峰」（巨大山体猪鼻 + 两个冒熔光的鼻孔火山口 + 两根破云巨獠牙峰）
  {
    const bx = 155,
      bz = -210,
      by = Nx - 18,
      rock0 = yt(6111054),
      rock1 = yt(10122862),
      tusk0 = yt(13083520),
      tusk1 = yt(16444624);
    iU(t, bx, bz, 88, 138, 0.8, rock0, rock1);
    // 突向峡谷的巨大猪鼻山脊
    Ts(t, bx - 36, by + 64, bz + 44, 34, 26, 30, {
      detail: 1,
      bump: 0.14,
      seed: 801,
      bottom: rock0,
      top: yt(12358524),
      flat: !0,
    });
    // 两个透出暗红熔岩微光的巨型山体鼻孔火山口
    for (const sgn of [-1, 1]) {
      Ts(t, bx - 52 + sgn * 14, by + 66, bz + 60 + sgn * 12, 8.5, 11, 8.5, {
        detail: 0,
        seed: 805 + sgn,
        bottom: [0.95, 0.34, 0.08],
        top: [1, 0.72, 0.22],
        glow: 0.8,
      });
      // 两根直插云霄的超巨弯曲象牙山峰
      gn(
        t,
        [
          [bx + sgn * 48, by + 18, bz + 12 + sgn * 18, 22],
          [bx + sgn * 72 - 14, by + 84, bz + 34 + sgn * 22, 15],
          [bx + sgn * 66 - 24, by + 148, bz + 42 + sgn * 18, 7],
          [bx + sgn * 50 - 26, by + 192, bz + 38 + sgn * 12, 1.8],
        ],
        { sides: 7, c0: tusk0, c1: tusk1, cap: !0 },
      );
    }
  }
  t.computeNormals();
  const c = new Sn(t.build(), n);
  return ((c.name = "mountains"), (c.matrixAutoUpdate = !1), (c.frustumCulled = !1), c);
}

function oU() {
  const n = new Ji();
  return ((n.name = "sky"), n.add(nU(), sU(), aU()), n);
}

const rU = { 1: 9427199, 2: 16742956, 3: 12114040, 4: Yt.env.amber, 5: Yt.env.violet, 6: 16764768 },
  Z_ = new Ut();

function lU(n, t, e) {
  const s = t.map;
  n.clear();
  for (const a of s.bases) {
    const vt = globalThis.__sfFlipTeams ? 1 - a.team : a.team,
      o = vt === 0 ? Yt.blue.glow : Yt.red.glow,
      r = xf(a.area);
    (n.stamp(r.x, r.y, 16, o, 0.05), n.stamp(a.fountain.x, a.fountain.y, 5, o, 0.07));
  }
  for (const a of s.towers) {
    const vt = globalThis.__sfFlipTeams ? 1 - a.team : a.team;
    n.stamp(a.pos.x, a.pos.y, 4.5, vt === 0 ? Yt.blue.glow : Yt.red.glow, 0.05);
  }
  const i = s.river;
  for (let a = 0; a < i.length - 1; a++) {
    const o = i[a],
      r = i[a + 1],
      l = Math.hypot(r.x - o.x, r.y - o.y);
    for (let c = 0; c <= l; c += 3)
      n.stamp(o.x + ((r.x - o.x) * c) / l, o.y + ((r.y - o.y) * c) / l, 5.5, Yt.env.waterShallow, 0.09);
  }
  for (const a of s.camps) {
    if (a.monsterType === "gold_clam") continue;
    const o = Cx[a.monsterType] ?? 3,
      r = Bf(a.monsterType);
    n.stamp(a.pos.x, a.pos.y, o >= 5 ? 7 : o <= 2 ? 6 : 5, rU[o] ?? rU[3], o === 3 ? 0.04 : 0.08 * (r > 5 ? 1 : 0.9));
  }
  for (const a of s.bushes) {
    const o = xf(a);
    n.stamp(o.x, o.y, 3, 12111706, 0.08);
  }
  for (const a of e.casters) n.occlude(a.x, a.z, a.radius * 1.5, 0.25);
  for (const a of t.walls) {
    const o = a.poly;
    for (let r = 0; r < o.length; r++) {
      const l = o[r],
        c = o[(r + 1) % o.length],
        f = Math.hypot(c.x - l.x, c.y - l.y);
      for (let d = 1; d < f; d += 2.2) {
        const h = l.x + ((c.x - l.x) * d) / f + mf.x * 1.3,
          u = l.y + ((c.y - l.y) * d) / f + mf.y * 1.3;
        t.wallDist(h, u, 3) > 0.2 && n.occlude(h, u, 2.2, 0.25);
      }
    }
  }
  n.bake();
}

const cU = `
${Pf}
varying vec3 vWorldPos;
varying vec3 vViewPosition;
void main() {
  vec3 objectNormal = vec3(0.0, 1.0, 0.0);
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPosition.xyz;
  ${Df}
}
`,
  fU = `
${If}
${Nf}
uniform sampler2D tNoise;
uniform sampler2D tSplatA;
uniform float uTime;
uniform float uSplatScale;
uniform vec2 uFlow;
uniform vec3 uShadeTintGround;
uniform vec3 cShallow;
uniform vec3 cDeep;
uniform vec3 cPit;
uniform vec3 cSky;
uniform vec3 cFoam;
uniform vec3 uPits[2];
varying vec3 vWorldPos;
varying vec3 vViewPosition;
const float TAU = 6.2831853;
void main() {
  vec2 wp = vWorldPos.xz;
  vec4 sa = texture2D(tSplatA, wp * uSplatScale + 0.5);
  float shore = -(sa.g - 0.5) * ${(H1.river * 2).toFixed(1)};
  float dLane = (sa.r - 0.5) * ${(H1.lane * 2).toFixed(1)};
  float t = uTime;
  vec4 n1 = texture2D(tNoise, wp * 0.061 - uFlow * t * 0.022);
  vec4 n2 = texture2D(tNoise, wp * 0.113 - uFlow * t * 0.041 + vec2(0.37, 0.71));
  // 波纹法线(世界空间 → 视图空间)
  vec3 Nw = normalize(vec3((n1.g - 0.5) * 0.4 + (n2.b - 0.5) * 0.3, 1.0, (n1.b - 0.5) * 0.4 + (n2.g - 0.5) * 0.3));
  vec3 N = normalize((viewMatrix * vec4(Nw, 0.0)).xyz);
  vec3 V = normalize(vViewPosition);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);

  float ford = 1.0 - smoothstep(-1.2, 0.8, dLane);
  float depthF = smoothstep(0.1, 2.8, shore) * (1.0 - 0.32 * ford);
  // 河水清亮通透且具有足够水体遮盖感，角色涉水时脚部被河水清晰没过
  vec3 tint = mix(cShallow, cDeep, depthF * 0.88);
  float alpha = mix(0.36, 0.68, depthF);

  // 两个史诗潭：水色加深(河底几乎看不见，突出潭的深)
  float pit = 0.0;
  vec2 pq = vec2(0.0);
  for (int i = 0; i < 2; i++) {
    vec2 d = wp - uPits[i].xy;
    float k = 1.0 - smoothstep(uPits[i].z * 0.72, uPits[i].z * 1.22, length(d));
    if (k > pit) {
      pit = k;
      pq = d;
    }
  }
  tint = mix(tint, cPit, pit * 0.88);
  alpha = mix(alpha, 0.78, pit * 0.85);

  float shadow = kitShadow();
  vec3 sun = kitSunColor();
  vec3 L = kitSunDir();
  vec3 amb = kitTintAmbient(kitAmbient(N), kitLightTint(wp));
  vec3 irr = amb + sun * max(dot(N, L), 0.0) * shadow;
  vec3 col = tint * RECIPROCAL_PI * irr;
  // 顺流奔涌的峡谷急流亮纹与柔和白沫涡流
  float swirl = texture2D(tNoise, vec2(dot(wp, vec2(-uFlow.y, uFlow.x)) * 0.055, dot(wp, uFlow) * 0.02 - t * 0.016)).r;
  float swirl2 = texture2D(tNoise, vec2(dot(wp, vec2(-uFlow.y, uFlow.x)) * 0.12 + 0.4, dot(wp, uFlow) * 0.044 - t * 0.026)).g;
  float band = smoothstep(0.46, 0.68, swirl * 0.6 + swirl2 * 0.4);
  col = mix(col, col * 1.28 + vec3(0.02, 0.045, 0.048), band * 0.48 * depthF);
  alpha += band * 0.08 * depthF;
  // 极克制的河面温泉翻涌微环
  vec2 bCell = floor(wp * 0.45);
  vec2 bFrac = fract(wp * 0.45) - 0.5;
  float bSeed = fract(sin(dot(bCell, vec2(127.1, 311.7))) * 43758.5453);
  float bPhase = fract(t * (0.28 + bSeed * 0.25) + bSeed * 6.3);
  float bDist = length(bFrac - (vec2(bSeed, fract(bSeed * 17.3)) - 0.5) * 0.45);
  float bubble = smoothstep(0.026, 0.006, abs(bDist - bPhase * 0.2)) * (1.0 - bPhase) * step(0.84, bSeed) * depthF;
  col += cFoam * 0.22 * bubble;
  alpha = max(alpha, bubble * 0.3);
  #if WATER >= 2
  if (pit > 0.01) {
    // 潭内沸腾炖锅旋涡
    float pr = length(pq);
    float pa = atan(pq.y, pq.x) / TAU;
    float sw = texture2D(tNoise, vec2(pa * 2.0 + pr * 0.11 - t * 0.024, pr * 0.085 + t * 0.014)).g;
    float streak = smoothstep(0.48, 0.62, sw) * (1.0 - smoothstep(0.62, 0.78, sw));
    col += tint * RECIPROCAL_PI * irr * streak * pit * 1.18;
    alpha += streak * pit * 0.12;
  }
  #endif
  // 天光反射与波峰通透感
  col = mix(col, cSky * (0.58 + 0.42 * shadow), fres * 0.54);
  alpha = mix(alpha, 0.88, fres * 0.62);

  // 太阳碎闪与宽角波光（全水体画质档均呈现清亮立体水光！）
  vec3 H = normalize(L + V);
  float ndh = max(dot(N, H), 0.0);
  float spBroad = pow(ndh, 38.0) * 0.28 * shadow;
  float spSharp = pow(ndh, 160.0);
  float glint = smoothstep(0.24, 0.78, spSharp) * shadow * (0.35 + 0.65 * band);
  col += sun * (glint * 1.05 + spBroad * 0.55);
  alpha = max(alpha, glint * 0.92);

  // ── 泡沫 ──
  float fn = n1.r * 0.6 + n2.r * 0.4;
  float lap = 0.125 + 0.125 * sin(t * (TAU / 3.5) + fn * 5.0 + dot(wp, vec2(0.23, 0.17)));
  float edgeW = 0.14 + 0.26 * fn + lap * 0.88;
  float edge = 1.0 - smoothstep(edgeW * 0.42, edgeW, shore - 0.3);
  float foam = edge * (0.58 + 0.42 * n2.b);
  foam += smoothstep(0.72, 0.93, sin((shore - t * 0.3) * 5.0 + fn * 8.0) * 0.5 + 0.5) * (1.0 - smoothstep(0.45, 1.5, shore)) * 0.36;
  #if WATER >= 1
  vec2 fuv = vec2(dot(wp, vec2(-uFlow.y, uFlow.x)) * 0.36, dot(wp, uFlow) * 0.06 - t * 0.021);
  vec4 fl = texture2D(tNoise, fuv);
  float clump = smoothstep(0.5, 0.7, n1.r * 0.7 + (1.0 - smoothstep(0.4, 2.2, shore)) * 0.32);
  float streak = (1.0 - smoothstep(0.016, 0.052, abs(fl.b - 0.5))) * smoothstep(0.48, 0.64, fl.g);
  foam += streak * clump * 0.46 * (1.0 - pit * 0.68);
  #endif
  foam = clamp(foam, 0.0, 1.0);
  vec3 foamCol = cFoam * RECIPROCAL_PI * (amb + sun * shadow * 0.9);
  col = mix(col, foamCol, foam);
  alpha = max(alpha, foam * 0.8);
  col *= mix(uShadeTintGround, vec3(1.0), shadow);
  alpha *= smoothstep(-0.9, -0.3, shore);
  col = kitApplyFow(col, wp);

  gl_FragColor = vec4(col, alpha);
  ${aa}
}
`;

function dU(n, t, e, s) {
  const i = n.riverLine,
    a = n.map.riverWidth / 2 + 0.6,
    o = n.map.bound,
    r = [],
    l = [];
  for (let m = 0; m < i.length - 1; m++) {
    const x = i[m],
      p = i[m + 1],
      g = Math.hypot(p.x - x.x, p.y - x.y),
      y = (p.x - x.x) / g,
      v = (p.y - x.y) / g,
      _ = Math.ceil(g / 3);
    for (let k = 0; k < _; k++) {
      const M = (k / _) * g,
        S = ((k + 1) / _) * g,
        b = x.x + (y * (M + S)) / 2,
        w = x.y + (v * (M + S)) / 2;
      if (Math.max(Math.abs(b), Math.abs(w)) > o + 3) continue;
      const T = r.length / 3;
      for (const E of [M, S])
        for (const A of [-1, 1]) {
          const C = x.x + y * E - v * a * A,
            R = x.y + v * E + y * a * A;
          r.push(Math.max(-o - 0.35, Math.min(o, C)), Fn, Math.max(-o - 0.35, Math.min(o, R)));
        }
      l.push(T, T + 2, T + 1, T + 1, T + 2, T + 3);
    }
  }
  const c = new Bn();
  (c.setAttribute("position", new Ae(r, 3)), c.setIndex(l), c.computeBoundingSphere());
  const f = Yt.env,
    d = n.map.camps
      .filter((m) => m.monsterType === "abyss_drake" || m.monsterType === "star_colossus")
      .map((m) => new dt(m.pos.x, m.pos.y, Bf(m.monsterType)));
  for (; d.length < 2;) d.push(new dt(9999, 9999, 1));
  const h = new An({
      uniforms: Ff({
        tNoise: { value: e },
        tSplatA: { value: t.a },
        uTime: fs.uTime,
        uSplatScale: { value: 1 / (mn * 2) },
        uFlow: { value: S8(n) },
        cShallow: { value: new Ut(f.waterShallow) },
        cDeep: { value: new Ut(f.water) },
        cPit: { value: new Ut(0x09354a) },
        cSky: { value: new Ut(0xaad4f6) },
        cFoam: { value: new Ut(f.foam) },
        uPits: { value: d.slice(0, 2) },
      }),
      defines: { WATER: s.waterDetail },
      vertexShader: cU,
      fragmentShader: fU,
      lights: !0,
      fog: !0,
      transparent: !0,
      depthWrite: !1,
      side: fi,
    }),
    u = new Sn(c, h);
  return (
    (u.name = "water"),
    (u.receiveShadow = !0),
    (u.renderOrder = 1),
    (u.frustumCulled = !1),
    {
      mesh: u,
      setQuality(m) {
        h.defines.WATER !== m.waterDetail && ((h.defines.WATER = m.waterDetail), (h.needsUpdate = !0));
      },
    }
  );
}

function buildTerrainMechanics3D(terrain, parent) {
  const map = terrain.map,
    hasAny =
      (map.platforms && map.platforms.length > 0) ||
      (map.ramps && map.ramps.length > 0) ||
      (map.jumpPads && map.jumpPads.length > 0) ||
      (map.conveyors && map.conveyors.length > 0);
  if (!hasAny) return null;
  const grp = new Ji();
  grp.name = "terrain-mechanics";
  parent.add(grp);

  // 1. 高低差高台（顶面石台 + 斜坡感崖壁 + 清晰可辨的星辉悬崖镶边）
  if (map.platforms?.length) {
    const pos = [],
      col = [],
      idx = [];
    const topCol = yt(12304568),
      topEdgeCol = yt(14673638),
      cliffTop = yt(7368834),
      cliffBot = yt(4212562);
    const pushTri = (a, b, c, ca, cb, cc) => {
      const base = pos.length / 3;
      pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
      col.push(ca[0], ca[1], ca[2], cb[0], cb[1], cb[2], cc[0], cc[1], cc[2]);
      idx.push(base, base + 1, base + 2);
    };
    const pushQuad = (a, b, c, d, ca, cb, cc, cd) => {
      pushTri(a, b, c, ca, cb, cc);
      pushTri(a, c, d, ca, cc, cd);
    };
    for (const pl of map.platforms) {
      const poly = pl.poly;
      if (!poly || poly.length < 3) continue;
      // 确保逆时针绕序（XZ 平面上 signedArea > 0）以使法线朝上
      let area = 0;
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i],
          b = poly[(i + 1) % poly.length];
        area += a.x * b.y - b.x * a.y;
      }
      const pts = area < 0 ? [...poly].reverse() : poly;
      const h = Number(pl.height) || 2.0;
      let cx = 0,
        cy = 0;
      for (const p of pts) ((cx += p.x), (cy += p.y));
      cx /= pts.length;
      cy /= pts.length;
      const centerTop = [cx, h + 0.02, cy];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i],
          b = pts[(i + 1) % pts.length];
        // 顶面扇形铺设
        pushTri(centerTop, [b.x, h + 0.02, b.y], [a.x, h + 0.02, a.y], topCol, topEdgeCol, topEdgeCol);
        // 外扩崖脚裙边（带微斜坡立体感）
        const ax = a.x - cx,
          ay = a.y - cy,
          al = Math.hypot(ax, ay) || 1,
          bx = b.x - cx,
          by = b.y - cy,
          bl = Math.hypot(bx, by) || 1,
          skirt = 0.55;
        const aTop = [a.x, h + 0.02, a.y],
          bTop = [b.x, h + 0.02, b.y],
          aBot = [a.x + (ax / al) * skirt, -0.35, a.y + (ay / al) * skirt],
          bBot = [b.x + (bx / bl) * skirt, -0.35, b.y + (by / bl) * skirt];
        pushQuad(aTop, bTop, bBot, aBot, cliffTop, cliffTop, cliffBot, cliffBot);
        // 顶部紫金高亮崖沿（让玩家一眼分辨哪些边界不可直接走上）
        const aIn = [a.x - (ax / al) * 0.34, h + 0.04, a.y - (ay / al) * 0.34],
          bIn = [b.x - (bx / bl) * 0.34, h + 0.04, b.y - (by / bl) * 0.34];
        pushQuad(aIn, bIn, bTop, aTop, topEdgeCol, topEdgeCol, topEdgeCol, topEdgeCol);
      }
    }
    const geo = new Bn();
    geo.setAttribute("position", new Ae(pos, 3));
    geo.setAttribute("color", new Ae(col, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mat = Qc({ vertexColors: !0, ramp: [0.08, 0.48, 0.68], softness: 0.14, rim: 0.14, kicker: 0.14, side: fi });
    const mesh = new Sn(geo, mat);
    mesh.name = "platforms";
    mesh.receiveShadow = !0;
    mesh.castShadow = !0;
    grp.add(mesh);
  }

  // 2. 上坡斜坡（带石阶纹理与两侧护沿）
  if (map.ramps?.length) {
    const pos = [],
      col = [],
      idx = [];
    const deckA = yt(14668484),
      deckB = yt(12892056),
      curbCol = yt(9081762);
    const pushQuad = (a, b, c, d, ca, cb, cc, cd) => {
      const base = pos.length / 3;
      pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]);
      col.push(ca[0], ca[1], ca[2], cb[0], cb[1], cb[2], cc[0], cc[1], cc[2], cd[0], cd[1], cd[2]);
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    };
    for (const r of map.ramps) {
      const dx = r.to.x - r.from.x,
        dy = r.to.y - r.from.y,
        len = Math.hypot(dx, dy) || 1,
        ux = dx / len,
        uy = dy / len,
        nx = -uy,
        ny = ux,
        hw = (Number(r.width) || 4.8) * 0.5,
        h0 = Number(r.h0) || 0,
        h1 = Number(r.h1) || 2.0,
        segs = Math.max(4, Math.round(len / 1.1));
      for (let i = 0; i < segs; i++) {
        const u0 = i / segs,
          u1 = (i + 1) / segs,
          x0 = r.from.x + ux * (len * u0),
          z0 = r.from.y + uy * (len * u0),
          y0 = h0 + (h1 - h0) * u0 + 0.05,
          x1 = r.from.x + ux * (len * u1),
          z1 = r.from.y + uy * (len * u1),
          y1 = h0 + (h1 - h0) * u1 + 0.05,
          dc = i % 2 === 0 ? deckA : deckB;
        const p0L = [x0 + nx * hw, y0, z0 + ny * hw],
          p0R = [x0 - nx * hw, y0, z0 - ny * hw],
          p1R = [x1 - nx * hw, y1, z1 - ny * hw],
          p1L = [x1 + nx * hw, y1, z1 + ny * hw];
        pushQuad(p0L, p0R, p1R, p1L, dc, dc, dc, dc);
        // 左右两侧护石边沿与侧裙
        for (const sgn of [-1, 1]) {
          const ox0 = x0 + nx * hw * sgn,
            oz0 = z0 + ny * hw * sgn,
            ox1 = x1 + nx * hw * sgn,
            oz1 = z1 + ny * hw * sgn;
          pushQuad(
            [ox0, y0 + 0.16, oz0],
            [ox1, y1 + 0.16, oz1],
            [ox1, -0.25, oz1],
            [ox0, -0.25, oz0],
            curbCol,
            curbCol,
            curbCol,
            curbCol,
          );
        }
      }
    }
    const geo = new Bn();
    geo.setAttribute("position", new Ae(pos, 3));
    geo.setAttribute("color", new Ae(col, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mat = Qc({ vertexColors: !0, ramp: [0.1, 0.5, 0.72], softness: 0.15, rim: 0.1, side: fi });
    const mesh = new Sn(geo, mat);
    mesh.name = "ramps";
    mesh.receiveShadow = !0;
    grp.add(mesh);
  }

  // 3. 传送带（带滚动发光箭头的动态着色器履带）
  const animUniforms = [];
  if (map.conveyors?.length) {
    const convVert = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
    const convFrag = `
      uniform float uTime;
      uniform float uSpeed;
      uniform float uLen;
      varying vec2 vUv;
      void main() {
        float along = vUv.y * (uLen * 0.42) - uTime * (uSpeed * 0.42);
        float across = abs(vUv.x - 0.5) * 2.0;
        float rail = smoothstep(0.82, 0.94, across);
        float chev = fract(along - across * 0.45);
        float arrow = smoothstep(0.18, 0.30, chev) * (1.0 - smoothstep(0.42, 0.54, chev)) * (1.0 - smoothstep(0.72, 0.84, across));
        vec3 base = vec3(0.08, 0.14, 0.24);
        vec3 cyan = vec3(0.24, 0.86, 1.0);
        vec3 rim = vec3(0.55, 0.72, 0.96);
        vec3 col = mix(base, cyan, arrow * 0.92);
        col = mix(col, rim, rail * 0.65);
        gl_FragColor = vec4(col, 0.88);
      }
    `;
    for (const c of map.conveyors) {
      const dx = c.to.x - c.from.x,
        dy = c.to.y - c.from.y,
        len = Math.hypot(dx, dy) || 1,
        ux = dx / len,
        uy = dy / len,
        nx = -uy,
        ny = ux,
        hw = (Number(c.width) || 4.2) * 0.5,
        segs = Math.max(3, Math.round(len / 2));
      const pos = [],
        uvs = [],
        idx = [];
      for (let i = 0; i <= segs; i++) {
        const u = i / segs,
          cx = c.from.x + ux * (len * u),
          cz = c.from.y + uy * (len * u),
          lx = cx + nx * hw,
          lz = cz + ny * hw,
          rx = cx - nx * hw,
          rz = cz - ny * hw;
        pos.push(lx, Math.max(0, terrain.heightAt(lx, lz)) + 0.08, lz);
        pos.push(rx, Math.max(0, terrain.heightAt(rx, rz)) + 0.08, rz);
        uvs.push(0, u, 1, u);
        if (i < segs) {
          const b = i * 2;
          idx.push(b, b + 1, b + 3, b, b + 3, b + 2);
        }
      }
      const geo = new Bn();
      geo.setAttribute("position", new Ae(pos, 3));
      geo.setAttribute("uv", new Ae(uvs, 2));
      geo.setIndex(idx);
      const uTime = { value: 0 };
      animUniforms.push(uTime);
      const mat = new An({
        uniforms: { uTime, uSpeed: { value: Number(c.speed) || 4.6 }, uLen: { value: len } },
        vertexShader: convVert,
        fragmentShader: convFrag,
        transparent: !0,
        depthWrite: !1,
        side: fi,
      });
      const mesh = new Sn(geo, mat);
      mesh.renderOrder = 2;
      grp.add(mesh);
    }
  }

  // 4. 弹跳板（发光脉冲圆盘 + 指向落点的箭头 + 落点虚线环）
  if (map.jumpPads?.length) {
    const padVert = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
    const padFrag = `
      uniform float uTime;
      uniform float uIsTarget;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        if (uIsTarget > 0.5) {
          float ring = smoothstep(0.76, 0.84, r) * (1.0 - smoothstep(0.92, 1.0, r));
          float ang = atan(p.y, p.x);
          float dash = step(0.0, sin(ang * 10.0 + uTime * 2.5));
          float alpha = ring * (0.28 + 0.42 * dash);
          gl_FragColor = vec4(1.0, 0.82, 0.34, alpha);
          return;
        }
        float outer = smoothstep(0.78, 0.88, r) * (1.0 - smoothstep(0.94, 1.0, r));
        float wave = fract(r * 1.4 - uTime * 0.9);
        float pulse = smoothstep(0.05, 0.16, wave) * (1.0 - smoothstep(0.22, 0.34, wave)) * (1.0 - r * 0.7);
        // 前向箭头（沿 +vUv.y 指向落点）
        float arrow = step(abs(p.x), 0.38 - (p.y + 0.15) * 0.55) * step(-0.22, p.y) * step(p.y, 0.45);
        vec3 base = vec3(0.08, 0.18, 0.24);
        vec3 gold = vec3(1.0, 0.84, 0.32);
        vec3 teal = vec3(0.24, 0.94, 0.82);
        vec3 col = mix(base, teal, pulse * 0.85 + 0.18);
        col = mix(col, gold, max(outer, arrow * 0.9));
        gl_FragColor = vec4(col, 0.9);
      }
    `;
    const makeDisc = (x, z, r, yaw, isTarget) => {
      const y = Math.max(0, terrain.heightAt(x, z)) + 0.09,
        c = Math.cos(yaw),
        s = Math.sin(yaw);
      const corner = (lx, lz) => [x + lx * c - lz * s, y, z + lx * s + lz * c];
      const p0 = corner(-r, -r),
        p1 = corner(r, -r),
        p2 = corner(r, r),
        p3 = corner(-r, r);
      const geo = new Bn();
      geo.setAttribute("position", new Ae([...p0, ...p1, ...p2, ...p3], 3));
      geo.setAttribute("uv", new Ae([0, 0, 1, 0, 1, 1, 0, 1], 2));
      geo.setIndex([0, 1, 2, 0, 2, 3]);
      const uTime = { value: 0 };
      animUniforms.push(uTime);
      const mat = new An({
        uniforms: { uTime, uIsTarget: { value: isTarget ? 1 : 0 } },
        vertexShader: padVert,
        fragmentShader: padFrag,
        transparent: !0,
        depthWrite: !1,
        side: fi,
      });
      const mesh = new Sn(geo, mat);
      mesh.renderOrder = 3;
      grp.add(mesh);
    };
    for (const jp of map.jumpPads) {
      const dx = jp.target.x - jp.pos.x,
        dz = jp.target.y - jp.pos.y,
        yaw = Math.atan2(-dx, dz);
      makeDisc(jp.pos.x, jp.pos.y, jp.radius || 2.2, yaw, !1);
      makeDisc(jp.target.x, jp.target.y, (jp.radius || 2.2) * 0.85, 0, !0);
    }
  }

  return {
    group: grp,
    update(dt) {
      for (let i = 0; i < animUniforms.length; i++) animUniforms[i].value += dt;
    },
  };
}

const hU = 10,
  Q_ = 3.6,
  J_ = 4.6,
  uU = 35,
  tw = new pm(),
  ew = new Ke(),
  pU = 11,
  hd = new dt(),
  ud = new dt();

function* nw(n) {
  const t = {},
    e = {};
  let s = performance.now();
  const i = (j) => {
      const at = performance.now();
      ((t[j] = Math.round((t[j] ?? 0) + at - s)), (s = at));
    },
    a = () => {
      s = performance.now();
    },
    o = n.map,
    r = new qz(o),
    l = n.renderer.capabilities.getMaxAnisotropy(),
    c = Kz(r, 768, as);
  (i("splat"), yield 0.2, a());
  const f = cL(256, 7);
  i("noise");
  const d = n.layers.terrain,
    h = n.settings,
    u = T8(l);
  let m = null;
  for (let j = 1; !m; j++) {
    const at = u.next();
    at.done ? (m = at.value) : (i("ground"), yield 0.2 + 0.05 * j, a());
  }
  const x = GF(r, c, f, h, l, m);
  d.add(x.mesh);
  const p = dU(r, c, f, h);
  (d.add(p.mesh), i("ground"), yield 0.45, a());
  const g = hL(),
    y = Qc({
      vertexColors: !0,
      ramp: [0.02, 0.44, 0.54],
      softness: 0.11,
      map: g,
      triplanar: 0.28,
      mapGain: 1.84,
      mapMask: !0,
      specular: 0.22,
      gloss: 26,
      rim: 0.16,
      rimPower: 2.8,
      kicker: 0.22,
      shadeTint: Yt.env.shadeRock,
      mapTop: x.grassTexture,
      mapTopScale: 0.1,
      mapTopGain: h.groundDetail > 0 ? J_ : Q_,
      mapTopNoise: f,
      mapTopDetail: h.groundDetail > 0,
      mapTopPatch: 0.6,
    }),
    v = Qc({
      vertexColors: !0,
      ramp: [-0.02, 0.46, 0.56],
      softness: 0.13,
      map: g,
      triplanar: 0.42,
      mapGain: 1.92,
      specular: 0.26,
      gloss: 28,
      rim: 0.22,
      rimPower: 2.8,
      kicker: 0.24,
      wind: 0.42,
      glowBoost: 1.4,
      shadeTint: Yt.env.shadeRock,
    }),
    _ = Qc({ vertexColors: !0, steps: 1, rim: 0, wind: 0.3, glowBoost: 1.5, side: fi, flipBackNormals: !1 }),
    k = JF(r),
    M = new c_(32),
    S = [];
  for (let j = 0; j < o.walls.length; j++) {
    const at = o.walls[j],
      Rt = xf(at);
    (S.push($N(M.at(Rt.x, Rt.y, !0), at, 100 + j * 7, { niches: k[j] })),
      j % 8 === 7 &&
        j < o.walls.length - 1 &&
        (i("cliffs"), yield 0.45 + 0.1 * ((j + 1) / o.walls.length), a()));
  }
  e.cliffs = M.triangleCount;
  const b = new Ji();
  ((b.name = "cliffs"), d.add(b));
  const w = [],
    T = (j) => {
      for (const at of j) {
        at.frustumCulled = !1;
        const Rt = at.geometry.boundingBox.clone();
        if (at.castShadow) {
          const kt = hU * KL,
            V = mf.x * kt,
            U = mf.y * kt;
          (V > 0 ? (Rt.max.x += V) : (Rt.min.x += V), U > 0 ? (Rt.max.z += U) : (Rt.min.z += U));
        }
        (Rt.expandByScalar(0.8), w.push({ mesh: at, box: Rt }));
      }
    };
  (i("cliffs"), yield 0.56, a(), T(M.build(y, y, b, "cliff", uU)), i("cliffs"), yield 0.58, a());
  const E = iF(r),
    A = new Ji();
  ((A.name = "border"), d.add(A), T(lF(r, E, A, y)), i("border"), yield 0.6, a());
  const C = CN(),
    R = ZF();
  (i("props"), yield 0.62, a());
  const I = new c_(32),
    P = ZN(),
    F = new QN(8),
    L = [],
    B = [],
    G = SF(r);
  (_F(I, C, r, S, P, F, L, B),
    pF(I, C, R, r, E, S, P, F, L, B),
    (e.campsBases = I.triangleCount),
    i("props"),
    yield 0.64,
    a(),
    eU(I, R, r, S, P, F, L),
    (e.props = I.triangleCount - e.campsBases),
    (e.curbs = cN(I, r)),
    i("props"),
    yield 0.66,
    a());
  const q = I.triangleCount;
  (JN(I, C, r, S, P, F),
    i("scatter"),
    yield 0.72,
    a(),
    tF(I, C, r, 1, P, F),
    i("scatter"),
    yield 0.78,
    a(),
    cF(I, C, r, E, P));
  const detailInfo = addEnrichedMapDetails(I, r, E, S, P, F, L, B);
  const midBridge = createMidBridgeMesh(r, m, f, c, d, P, L, h);
  ((e.scatter = I.triangleCount - q), i("scatter"), yield 0.84, a());
  const et = new Ji();
  ((et.name = "scenery"),
    d.add(et),
    T(I.build(v, _, et, "scenery")),
    C.dispose(),
    R.dispose(),
    d.add(hF(r, E, f, P, L, B)),
    i("merge"));
  const ct = (j) => {
    for (const at of w) Zz(at.mesh, j.sceneryRank, j.shadowRank);
  };
  (ct(h), yield 0.9, a(), Yz(c, P.casters, as));
  // 彻底删除满地图发光柔光斑(type 6)与浮空魔法亮斑粒子，保持野猪城粗粝真实的泥土/木栈质感
  const rt = yt(15458778);
  for (const j of P.ripples)
    G.push({
      type: 8,
      x: j.x,
      y: Fn + 0.02,
      z: j.z,
      radius: j.r * 1.6,
      colorA: rt,
      colorB: [0, 0, 0],
      seed: Math.abs(j.x * 0.731 + j.z * 0.377) % 1,
    });
  for (const j of o.towers) P.aoBlobs.push({ x: j.pos.x, y: 0.04, z: j.pos.y, r: 2.6, strength: 0.42 });
  for (const j of o.bases) {
    P.aoBlobs.push({ x: j.core.x, y: 0.04, z: j.core.y, r: 4.2, strength: 0.42 });
    if (j.fountain && Math.abs(j.fountain.x) >= 40 && Math.abs(j.fountain.y) >= 40) {
      const isBL = j.fountain.x < 0,
        bx = isBL ? -o.bound - 1.5 : o.bound + 1.5,
        bz = isBL ? o.bound + 1.5 : -o.bound - 1.5,
        sYaw = isBL ? Math.PI * 0.75 : -Math.PI * 0.25,
        sideSign = isBL ? 1 : -1,
        mx = bx + Math.cos(sYaw) * (sideSign * 2.6) + Math.sin(sYaw) * 2.1,
        mz = bz - Math.sin(sYaw) * (sideSign * 2.6) + Math.cos(sYaw) * 2.1;
      P.aoBlobs.push({ x: bx, y: 0.04, z: bz, r: 3.9, strength: 0.44 });
      P.aoBlobs.push({ x: mx, y: 0.04, z: mz, r: 1.25, strength: 0.36 });
    }
  }
  for (const j of P.aoBlobs)
    G.push({
      type: 7,
      x: j.x,
      y: j.y,
      z: j.z,
      radius: j.r,
      colorA: [0, 0, 0],
      colorB: [0, 0, 0],
      w: j.strength,
    });
  const mt = TF(G, o.bound, mapHasShopBay(o));
  (d.add(mt.mesh), (e.decals = G.length), (e.aoBlobs = P.aoBlobs.length), (e.glows = 0));
  const nt = PF(r, h);
  (d.add(nt.group), i("bushes"), lU(n.lightTint, r, P));
  const it = jF(L, h);
  d.add(it.points);
  const D = sN(r, S, B, f, h);
  (d.add(D.mesh), (e.atmos = D.count));
  const Q = oU();
  (d.add(Q), i("misc"));
  const mech3d = buildTerrainMechanics3D(r, d);
  const ambientLife = createAmbientMapLife(r, d, v, detailInfo);
  ambientLife.setQuality(h);
  const $ = {
    heightAt: (j, at) => r.heightAt(j, at),
    waterLevel: Fn,
    inWater: (j, at) => r.inWater(j, at),
    hasMidBridge: !!r.hasMidBridge,
    hasElevation: !!r.hasElevation,
    elevationAt: (j, at) => (r.hasElevation ? r.elevationAt(j, at) : 0),
  };
  n.terrain = $;
  const ut = new Float32Array(vf * 4),
    N = new dt(),
    J = () => it.resize(n.viewport.height * n.viewport.dpr, n.camera.fov);
  J();
  const Z = [0, 0],
    ot = o.bases.map((j) => ({
      team: j.team,
      x: j.fountain.x,
      y: j.fountain.y,
      r2: j.fountainRadius * j.fountainRadius,
    }));
  return {
    name: "terrain",
    timings: t,
    counts: e,
    update(j) {
      mech3d?.update(j.dt);
      ambientLife?.update(j.dt);
      (ew.multiplyMatrices(n.camera.projectionMatrix, n.camera.matrixWorldInverse),
        tw.setFromProjectionMatrix(ew));
      for (const O of w) O.mesh.visible = tw.intersectsBox(O.box);
      let at = n.rig.isDebugView;
      if (!at) {
        const O = n.camera,
          Y = o.bound + pU;
        ud.setFromMatrixPosition(O.matrixWorld);
        for (let gt = 0; gt < 4 && !at; gt++)
          if (
            (hd
              .set(gt & 1 ? 1 : -1, gt & 2 ? 1 : -1, 0.5)
              .unproject(O)
              .sub(ud),
            hd.y > -1e-4)
          )
            at = !0;
          else {
            const ft = -ud.y / hd.y;
            at = Math.max(Math.abs(ud.x + hd.x * ft), Math.abs(ud.z + hd.z * ft)) > Y;
          }
      }
      Q.visible = at;
      const Rt = j.state;
      let kt = 0,
        V = !1,
        U = 0,
        ht = 0;
      for (const O of Rt.units)
        if (!(!O.alive || !(j.fullVision || O.team === j.playerTeam || O.visible[j.playerTeam]))) {
          if (O.kind === "hero")
            for (const gt of ot) {
              if (O.team === gt.team) continue;
              const ft = O.pos.x - gt.x,
                _t = O.pos.y - gt.y;
              ft * ft + _t * _t < gt.r2 && (gt.team === 0 ? (U = 1) : (ht = 1));
            }
          O.bushId < 0 ||
            (n.unitQuery.getPosition(O.id, N) &&
              (O.id === Rt.playerId && (nt.setReveal(N.x, N.z, 3.4, 1), (V = !0)),
              kt < vf &&
                ((ut[kt * 4] = N.x),
                (ut[kt * 4 + 1] = N.z),
                (ut[kt * 4 + 2] = O.radius + 0.95),
                (ut[kt * 4 + 3] = 1),
                kt++)));
        }
      (nt.setPushers(ut, kt), V || nt.setReveal(0, 0, 1, 0));
      const lt = Math.min(1, j.dt * 4);
      ((Z[0] += (U - Z[0]) * lt),
        (Z[1] += (ht - Z[1]) * lt),
        mt.setFountainAlert(0, Z[0]),
        mt.setFountainAlert(1, Z[1]));
    },
    setQuality(j) {
      (x.setQuality(j), p.setQuality(j));
      const at = j.groundDetail > 0;
      (y.setMapTopDetail(at),
        (y.uniforms.uMapTop.value.y = at ? J_ : Q_),
        nt.setQuality(j),
        it.setQuality(j),
        D.setQuality(j),
        midBridge?.setQuality(j),
        ambientLife?.setQuality(j),
        ct(j));
    },
    resize: J,
    dispose() {
      (ambientLife?.dispose(), jM(d), d.clear(), c.a.dispose(), c.b.dispose(), f.dispose(), n.lightTint.clear());
    },
  };
}

const mU = Object.assign(
    (n) => {
      const t = nw(n);
      for (;;) {
        const e = t.next();
        if (e.done) return e.value;
      }
    },
    { staged: nw },
  ),
  ch = Math.PI / 180;

class Wa {
  names = [];
  parent = [];
  bind = [];
  local = [];
  chains = [];
  get count() {
    return this.names.length;
  }
  add(t, e, s, i, a) {
    const o = this.names.length;
    return (
      this.names.push(t),
      this.parent.push(e),
      this.bind.push(s, i, a),
      e >= 0
        ? this.local.push(s - this.bind[e * 3], i - this.bind[e * 3 + 1], a - this.bind[e * 3 + 2])
        : this.local.push(s, i, a),
      o
    );
  }
  addChain(t, e, s) {
    const i = [];
    let a = e;
    return (
      s.forEach((o, r) => {
        ((a = this.add(`${t}${r}`, a, o[0], o[1], o[2])), i.push(a));
      }),
      i
    );
  }
  chain(t) {
    this.chains.push(t);
  }
  id(t) {
    const e = this.names.indexOf(t);
    if (e < 0) throw new Error(`rig: 没有关节 ${t}`);
    return e;
  }
  bx(t) {
    return this.bind[t * 3];
  }
  by(t) {
    return this.bind[t * 3 + 1];
  }
  bz(t) {
    return this.bind[t * 3 + 2];
  }
}

const fp = [0, 0, 0, 1];

function y1(n, t, e, s, i) {
  const a = n * ch * 0.5,
    o = t * ch * 0.5,
    r = e * ch * 0.5,
    l = Math.cos(a),
    c = Math.cos(o),
    f = Math.cos(r),
    d = Math.sin(a),
    h = Math.sin(o),
    u = Math.sin(r);
  ((s[i] = d * c * f + l * h * u),
    (s[i + 1] = l * h * f - d * c * u),
    (s[i + 2] = l * c * u - d * h * f),
    (s[i + 3] = l * c * f + d * h * u));
}

function Ua(n, t, e, s, i, a) {
  const o = n[t],
    r = n[t + 1],
    l = n[t + 2],
    c = n[t + 3],
    f = e[s],
    d = e[s + 1],
    h = e[s + 2],
    u = e[s + 3];
  ((i[a] = o * u + c * f + r * h - l * d),
    (i[a + 1] = r * u + c * d + l * f - o * h),
    (i[a + 2] = l * u + c * h + o * d - r * f),
    (i[a + 3] = c * u - o * f - r * d - l * h));
}

function Da(n, t, e, s, i, a, o, r = 1) {
  const l = n[t] * r,
    c = n[t + 1] * r,
    f = n[t + 2] * r,
    d = n[t + 3],
    h = 2 * (c * i - f * s),
    u = 2 * (f * e - l * i),
    m = 2 * (l * s - c * e);
  ((a[o] = e + d * h + (c * m - f * u)),
    (a[o + 1] = s + d * u + (f * h - l * m)),
    (a[o + 2] = i + d * m + (l * u - c * h)));
}

function gU(n, t, e, s, i, a, o, r, l, c, f) {
  const d = n + i + l;
  if (d > 0) {
    const h = 0.5 / Math.sqrt(d + 1);
    ((c[f + 3] = 0.25 / h), (c[f] = (a - r) * h), (c[f + 1] = (o - e) * h), (c[f + 2] = (t - s) * h));
  } else if (n > i && n > l) {
    const h = 2 * Math.sqrt(1 + n - i - l);
    ((c[f + 3] = (a - r) / h), (c[f] = 0.25 * h), (c[f + 1] = (s + t) / h), (c[f + 2] = (o + e) / h));
  } else if (i > l) {
    const h = 2 * Math.sqrt(1 + i - n - l);
    ((c[f + 3] = (o - e) / h), (c[f] = (s + t) / h), (c[f + 1] = 0.25 * h), (c[f + 2] = (r + a) / h));
  } else {
    const h = 2 * Math.sqrt(1 + l - n - i);
    ((c[f + 3] = (t - s) / h), (c[f] = (o + e) / h), (c[f + 1] = (r + a) / h), (c[f + 2] = 0.25 * h));
  }
}

function xU(n, t, e, s, i, a, o, r) {
  const l = n * s + t * i + e * a;
  if (l < -0.9999) {
    let m = -e,
      x = 0,
      p = n;
    Math.abs(n) < 0.1 && Math.abs(e) < 0.1 && ((m = 0), (x = e), (p = -t));
    const g = Math.hypot(m, x, p) || 1;
    ((o[r] = m / g), (o[r + 1] = x / g), (o[r + 2] = p / g), (o[r + 3] = 0));
    return;
  }
  const c = t * a - e * i,
    f = e * s - n * a,
    d = n * i - t * s,
    h = 1 + l,
    u = Math.hypot(c, f, d, h) || 1;
  ((o[r] = c / u), (o[r + 1] = f / u), (o[r + 2] = d / u), (o[r + 3] = h / u));
}

class sw {
  constructor(t) {
    ((this.n = t),
      (this.q = new Float32Array(t * 4)),
      (this.t = new Float32Array(t * 3)),
      // 每骨三个缩放分量。原版卡丁车那批的挤压/拉长是**三轴独立的节点 scale**，
      // 只留一个统一缩放会把"压扁同时横向变宽"抹平成几何平均，动作看着就不形变了。
      (this.s = new Float32Array(t * 3)),
      (this.r = new Float32Array(t)),
      this.reset());
  }
  n;
  q;
  t;
  s;
  r;
  reset() {
    (this.q.fill(0), this.t.fill(0), this.s.fill(1), this.r.fill(0));
    for (let t = 0; t < this.n; t++) this.q[t * 4 + 3] = 1;
    return this;
  }
  rot(t, e, s = 0, i = 0) {
    return (y1(e, s, i, this.q, t * 4), this);
  }
  add(t, e, s = 0, i = 0) {
    return (y1(e, s, i, fp, 0), Ua(this.q, t * 4, fp, 0, this.q, t * 4), this);
  }
  pre(t, e, s = 0, i = 0) {
    return (y1(e, s, i, fp, 0), Ua(fp, 0, this.q, t * 4, this.q, t * 4), this);
  }
  pos(t, e, s, i) {
    return ((this.t[t * 3] = e), (this.t[t * 3 + 1] = s), (this.t[t * 3 + 2] = i), this);
  }
  move(t, e, s, i) {
    return ((this.t[t * 3] += e), (this.t[t * 3 + 1] += s), (this.t[t * 3 + 2] += i), this);
  }
  // 统一缩放（老接口，内部英雄/小兵全用这个，等价于三轴同值）
  scale(t, e) {
    return ((this.s[t * 3] = e), (this.s[t * 3 + 1] = e), (this.s[t * 3 + 2] = e), this);
  }
  // 三轴缩放：外部原版模型用（GLB 里的 node.scale 就是三轴的）
  scale3(t, e, s, i) {
    return ((this.s[t * 3] = e), (this.s[t * 3 + 1] = s), (this.s[t * 3 + 2] = i), this);
  }
  copy(t) {
    return (this.q.set(t.q), this.t.set(t.t), this.s.set(t.s), this.r.set(t.r), this);
  }
  blendFrom(t, e) {
    const s = t.q,
      i = this.q,
      a = 1 - e;
    for (let o = 0; o < this.n * 4; o += 4) {
      const l = s[o] * i[o] + s[o + 1] * i[o + 1] + s[o + 2] * i[o + 2] + s[o + 3] * i[o + 3] < 0 ? -a : a,
        c = s[o] * l + i[o] * e,
        f = s[o + 1] * l + i[o + 1] * e,
        d = s[o + 2] * l + i[o + 2] * e,
        h = s[o + 3] * l + i[o + 3] * e,
        u = Math.hypot(c, f, d, h) || 1;
      ((i[o] = c / u), (i[o + 1] = f / u), (i[o + 2] = d / u), (i[o + 3] = h / u));
    }
    for (let o = 0; o < this.n * 3; o++) this.t[o] = t.t[o] * a + this.t[o] * e;
    for (let o = 0; o < this.n * 3; o++) this.s[o] = t.s[o] * a + this.s[o] * e;
    for (let o = 0; o < this.n; o++) this.r[o] = t.r[o] * a + this.r[o] * e;
    return this;
  }
}

const Aa = [0, 0, 0],
  pb = [0, 0, 0, 0],
  qb = [0, 0, 0, 0],
  dp = [0, 0, 0],
  no = [0, 0, 0, 1],
  _l = [0, 0, 0, 1],
  iw = [0, 0, 0, 1],
  yU = 0.82,
  vU = -0.57;

class bU {
  constructor(t, e = 0) {
    this.rig = t;
    const s = t.count;
    ((this.wp = new Float32Array(s * 3)),
      (this.wq = new Float32Array(s * 4)),
      (this.ws = new Float32Array(s * 3)),
      (this.wr = new Float32Array(s)),
      (this.chains = t.chains.map((i) => ({
        p: new Float32Array(i.joints.length * 3),
        prev: new Float32Array(i.joints.length * 3),
        ready: !1,
      }))),
      (this.phase = e * 6.283));
  }
  rig;
  wp;
  wq;
  ws;
  wr;
  chains;
  lastX = 0;
  lastY = 0;
  lastZ = 0;
  phase;
  solve(t, e, s, i, a, o, pitch = 0, roll = 0, pivotY = 0) {
    const r = this.rig,
      l = r.count,
      c = this.wp,
      f = this.wq,
      d = this.ws,
      h = r.local,
      u = r.parent,
      m = Math.sin(a * 0.5),
      x = Math.cos(a * 0.5),
      hasTumble = pitch !== 0 || roll !== 0;
    let qx = 0,
      qy = m,
      qz = 0,
      qw = x;
    if (hasTumble) {
      const sp = Math.sin(pitch * 0.5),
        cp = Math.cos(pitch * 0.5),
        sr = Math.sin(roll * 0.5),
        cr = Math.cos(roll * 0.5),
        px = sp * cr,
        py = -sp * sr,
        pz = cp * sr,
        pw = cp * cr;
      qx = x * px + m * pz;
      qy = x * py + m * pw;
      qz = x * pz - m * px;
      qw = x * pw - m * py;
    }
    t.r ? this.wr.set(t.r) : this.wr.fill(0);
    for (let p = 0; p < l; p++) {
      const g = u[p],
        y = h[p * 3] + t.t[p * 3],
        v = h[p * 3 + 1] + t.t[p * 3 + 1],
        _ = h[p * 3 + 2] + t.t[p * 3 + 2];
      if (g < 0)
        ((no[0] = qx),
          (no[1] = qy),
          (no[2] = qz),
          (no[3] = qw),
          Da(no, 0, y * o, hasTumble ? v * o - pivotY : v * o, _ * o, c, p * 3),
          (c[p * 3] += e),
          (c[p * 3 + 1] += hasTumble ? s + pivotY : s),
          (c[p * 3 + 2] += i),
          Ua(no, 0, t.q, p * 4, f, p * 4),
          (d[p * 3] = o * t.s[p * 3]),
          (d[p * 3 + 1] = o * t.s[p * 3 + 1]),
          (d[p * 3 + 2] = o * t.s[p * 3 + 2]));
      else {
        const k = d[g * 3],
          k1 = d[g * 3 + 1],
          k2 = d[g * 3 + 2];
        (Da(f, g * 4, y * k, v * k1, _ * k2, c, p * 3),
          (c[p * 3] += c[g * 3]),
          (c[p * 3 + 1] += c[g * 3 + 1]),
          (c[p * 3 + 2] += c[g * 3 + 2]),
          Ua(f, g * 4, t.q, p * 4, f, p * 4),
          (d[p * 3] = k * t.s[p * 3]),
          (d[p * 3 + 1] = k1 * t.s[p * 3 + 1]),
          (d[p * 3 + 2] = k2 * t.s[p * 3 + 2]));
      }
    }
  }
  resetChains() {
    for (const t of this.chains) t.ready = !1;
  }
  simulate(t, e, s) {
    const i = this.rig;
    if (i.chains.length === 0) return;
    const a = this.wp,
      o = this.wq,
      r = this.ws,
      l = a[0] - this.lastX,
      c = a[1] - this.lastY,
      f = a[2] - this.lastZ,
      d = l * l + c * c + f * f > 4;
    ((this.lastX = a[0]), (this.lastY = a[1]), (this.lastZ = a[2]));
    const h = Math.min(e, 1 / 24);
    for (let u = 0; u < i.chains.length; u++) {
      const m = i.chains[u],
        x = this.chains[u],
        p = m.joints.length;
      if (d && x.ready)
        for (let M = 0; M < p; M++)
          ((x.p[M * 3] += l),
            (x.p[M * 3 + 1] += c),
            (x.p[M * 3 + 2] += f),
            (x.prev[M * 3] += l),
            (x.prev[M * 3 + 1] += c),
            (x.prev[M * 3 + 2] += f));
      const g = Math.pow(m.drag, h * 60),
        y = 1 - Math.exp(-m.stiffness * h),
        v = Math.cos(m.maxAngle * ch),
        _ = Math.sin(m.maxAngle * ch),
        k =
          (m.wind ?? 0) * (0.55 + 0.45 * Math.sin(s * 2.3 + this.phase + u * 1.7)) +
          (m.wind ?? 0) * 0.25 * Math.sin(s * 7.1 + this.phase * 2 + u);
      for (let M = 0; M < p; M++) {
        const S = m.joints[M],
          b = i.parent[S],
          // 摆动链只关心"这根骨大概多粗"，三轴取几何平均就够（链子只挂在内部英雄上，缩放恒为 1）
          w = Math.cbrt(Math.max(1e-6, r[S * 3] * r[S * 3 + 1] * r[S * 3 + 2]));
        (M > 0 &&
          ((a[S * 3] = x.p[(M - 1) * 3]),
          (a[S * 3 + 1] = x.p[(M - 1) * 3 + 1]),
          (a[S * 3 + 2] = x.p[(M - 1) * 3 + 2])),
          Ua(o, b * 4, t.q, S * 4, no, 0));
        let T, E, A;
        if (M < p - 1) {
          const $ = m.joints[M + 1];
          ((T = i.local[$ * 3] + t.t[$ * 3]),
            (E = i.local[$ * 3 + 1] + t.t[$ * 3 + 1]),
            (A = i.local[$ * 3 + 2] + t.t[$ * 3 + 2]));
        } else ((T = m.tip[0]), (E = m.tip[1]), (A = m.tip[2]));
        const C = Math.hypot(T, E, A) || 1e-4;
        Da(no, 0, T / C, E / C, A / C, Aa, 0);
        const R = Aa[0],
          I = Aa[1],
          P = Aa[2],
          F = C * w,
          L = a[S * 3],
          B = a[S * 3 + 1],
          G = a[S * 3 + 2],
          q = L + R * F,
          et = B + I * F,
          ct = G + P * F,
          rt = M * 3;
        let mt, nt, H;
        if (!x.ready)
          ((mt = q), (nt = et), (H = ct), (x.prev[rt] = mt), (x.prev[rt + 1] = nt), (x.prev[rt + 2] = H));
        else if (((mt = x.p[rt]), (nt = x.p[rt + 1]), (H = x.p[rt + 2]), h > 0)) {
          const $ = (mt - x.prev[rt]) * g,
            ut = (nt - x.prev[rt + 1]) * g,
            N = (H - x.prev[rt + 2]) * g;
          ((x.prev[rt] = mt), (x.prev[rt + 1] = nt), (x.prev[rt + 2] = H));
          const J = h * h;
          ((mt += $ + yU * k * J),
            (nt += ut - m.gravity * J),
            (H += N + vU * k * J),
            (mt += (q - mt) * y),
            (nt += (et - nt) * y),
            (H += (ct - H) * y));
        }
        let st = mt - L,
          tt = nt - B,
          it = H - G,
          D = Math.hypot(st, tt, it);
        (D < 1e-5 && ((st = R), (tt = I), (it = P), (D = 1)), (st /= D), (tt /= D), (it /= D));
        const Q = st * R + tt * I + it * P;
        if (Q < v) {
          let $ = st - R * Q,
            ut = tt - I * Q,
            N = it - P * Q;
          const J = Math.hypot($, ut, N) || 1;
          (($ /= J), (ut /= J), (N /= J), (st = R * v + $ * _), (tt = I * v + ut * _), (it = P * v + N * _));
        }
        if (((mt = L + st * F), (nt = B + tt * F), (H = G + it * F), m.colliders)) {
          let $ = !1;
          for (const ut of m.colliders) {
            const N = r[ut.joint];
            Da(o, ut.joint * 4, ut.x * N, ut.y * N, ut.z * N, dp, 0);
            const J = a[ut.joint * 3] + dp[0],
              Z = a[ut.joint * 3 + 1] + dp[1],
              ot = a[ut.joint * 3 + 2] + dp[2],
              j = ut.r * N,
              at = mt - J,
              Rt = nt - Z,
              kt = H - ot,
              V = Math.hypot(at, Rt, kt);
            V < j &&
              V > 1e-5 &&
              ((mt = J + (at / V) * j), (nt = Z + (Rt / V) * j), (H = ot + (kt / V) * j), ($ = !0));
          }
          $ &&
            ((st = mt - L),
            (tt = nt - B),
            (it = H - G),
            (D = Math.hypot(st, tt, it) || 1),
            (st /= D),
            (tt /= D),
            (it /= D),
            (mt = L + st * F),
            (nt = B + tt * F),
            (H = G + it * F));
        }
        ((x.p[rt] = mt),
          (x.p[rt + 1] = nt),
          (x.p[rt + 2] = H),
          xU(R, I, P, st, tt, it, _l, 0),
          Ua(_l, 0, no, 0, o, S * 4));
      }
      x.ready = !0;
    }
  }
  settle(t, e, s = 40) {
    for (let i = 0; i < s; i++) this.simulate(t, 1 / 30, e);
  }
  pack(t, e) {
    const s = this.rig,
      i = s.count,
      a = this.wp,
      o = this.wq,
      r = this.ws,
      l = s.bind,
      // 外部导入的骨架：顶点留在绑定世界空间，这里现算
      // M = T(worldPos)·R(worldQ·bindQW⁻¹)·T(-bindWorld)，等价于标准 LBS，双骨骼天然可用
      BW = s.bindWorld,
      BQ = s.bindQW;
    // 每根骨 16 个数 = 4 个 texel：
    //   (ps.xyz, 0) / 四元数 q / (三轴缩放, 0) / 逆绑定四元数 q2
    // 顶点位置按 `ps + qrot(q, qrot(q2, position) * sc)` 算，等价于完整 LBS：
    //   M = R(wq)·S(s)·R(bindQW)⁻¹，ps = wp − M·bindWorld
    // q2 是这轮加的：没有它就只能把缩放乘在**绑定世界轴**上，转过 90° 的零件会往错方向压（"拉断"）。
    // 纯节点动画的模型（localVerts）把顶点预变换过了，q2 直接用单位四元数。
    const wr = this.wr;
    for (let c = 0; c < i; c++) {
      const sx = r[c * 3],
        sy = r[c * 3 + 1],
        sz = r[c * 3 + 2],
        rd = wr ? wr[c] : 0,
        d = e + c * 16;
      if (s.localVerts) {
        ((t[d] = a[c * 3]),
          (t[d + 1] = a[c * 3 + 1]),
          (t[d + 2] = a[c * 3 + 2]),
          (t[d + 3] = 0),
          (t[d + 4] = o[c * 4]),
          (t[d + 5] = o[c * 4 + 1]),
          (t[d + 6] = o[c * 4 + 2]),
          (t[d + 7] = o[c * 4 + 3]),
          (t[d + 8] = sx),
          (t[d + 9] = sy),
          (t[d + 10] = sz),
          (t[d + 11] = rd),
          (t[d + 12] = 0),
          (t[d + 13] = 0),
          (t[d + 14] = 0),
          (t[d + 15] = 1));
        continue;
      }
      // 绑定世界空间：先把绑定位置转到骨骼局部（逆绑定旋转）→ 缩放 → 用当前世界旋转转回去
      const bx = BW ? BW[c * 3] : l[c * 3],
        by = BW ? BW[c * 3 + 1] : l[c * 3 + 1],
        bz = BW ? BW[c * 3 + 2] : l[c * 3 + 2];
      if (BQ) {
        ((pb[0] = -BQ[c * 4]), (pb[1] = -BQ[c * 4 + 1]), (pb[2] = -BQ[c * 4 + 2]), (pb[3] = BQ[c * 4 + 3]));
        Da(pb, 0, bx, by, bz, qb, 0);
        Da(o, c * 4, qb[0] * sx, qb[1] * sy, qb[2] * sz, Aa, 0);
      } else Da(o, c * 4, bx * sx, by * sy, bz * sz, Aa, 0);
      ((t[d] = a[c * 3] - Aa[0]),
        (t[d + 1] = a[c * 3 + 1] - Aa[1]),
        (t[d + 2] = a[c * 3 + 2] - Aa[2]),
        (t[d + 3] = 0),
        (t[d + 4] = o[c * 4]),
        (t[d + 5] = o[c * 4 + 1]),
        (t[d + 6] = o[c * 4 + 2]),
        (t[d + 7] = o[c * 4 + 3]),
        (t[d + 8] = sx),
        (t[d + 9] = sy),
        (t[d + 10] = sz),
        (t[d + 11] = rd));
      if (BQ) ((t[d + 12] = pb[0]), (t[d + 13] = pb[1]), (t[d + 14] = pb[2]), (t[d + 15] = pb[3]));
      else ((t[d + 12] = 0), (t[d + 13] = 0), (t[d + 14] = 0), (t[d + 15] = 1));
    }
  }
  point(t, e, s, i, a) {
    const ox = this.ws[t * 3],
      oy = this.ws[t * 3 + 1],
      oz = this.ws[t * 3 + 2];
    (Da(this.wq, t * 4, e * ox, s * oy, i * oz, Aa, 0),
      (a.x = this.wp[t * 3] + Aa[0]),
      (a.y = this.wp[t * 3 + 1] + Aa[1]),
      (a.z = this.wp[t * 3 + 2] + Aa[2]));
  }
}

const hp = [0, 0, 0],
  Za = [0, 0, 0, 1],
  up = [];

function Tm(n, t, e, s, i) {
  up.length = 0;
  for (let l = e; l > 0; l = n.parent[l]) up.push(l);
  let a = 0,
    o = 0,
    r = 0;
  ((Za[0] = 0), (Za[1] = 0), (Za[2] = 0), (Za[3] = 1));
  for (let l = up.length - 1; l >= 0; l--) {
    const c = up[l];
    (Da(
      Za,
      0,
      n.local[c * 3] + t.t[c * 3],
      n.local[c * 3 + 1] + t.t[c * 3 + 1],
      n.local[c * 3 + 2] + t.t[c * 3 + 2],
      hp,
      0,
    ),
      (a += hp[0]),
      (o += hp[1]),
      (r += hp[2]),
      Ua(Za, 0, t.q, c * 4, Za, 0));
  }
  ((s[0] = a), (s[1] = o), (s[2] = r), (i[0] = Za[0]), (i[1] = Za[1]), (i[2] = Za[2]), (i[3] = Za[3]));
}

const pp = [0, 0, 0],
  pd = [0, 0, 0, 1],
  si = [0, 0, 0],
  Qa = [0, 0, 0],
  ii = [0, 0, 0, 1],
  mp = [0, 0, 0, 1],
  s0 = [0, 0, 0, 1],
  vc = [0, 0, 0],
  fr = [0, 0, 0];

function u2(n, t, e, s, i, a, o) {
  const r = i * e - a * t,
    l = a * n - s * e,
    c = s * t - i * n;
  gU(n, t, e, r, l, c, s, i, a, o, 0);
}

function Fx(n, t, e, s, i, a, o, r, l, c, f, d = 1, h) {
  const u = n.parent[e];
  (Tm(n, t, u, pp, pd),
    Da(
      pd,
      0,
      n.local[e * 3] + t.t[e * 3],
      n.local[e * 3 + 1] + t.t[e * 3 + 1],
      n.local[e * 3 + 2] + t.t[e * 3 + 2],
      si,
      0,
    ));
  const m = pp[0] + si[0],
    x = pp[1] + si[1],
    p = pp[2] + si[2];
  (Da(pd, 0, a - m, o - x, r - p, si, 0, -1), Da(pd, 0, l, c, f, Qa, 0, -1));
  const g = n.local[s * 3],
    y = n.local[s * 3 + 1],
    v = n.local[s * 3 + 2],
    _ = n.local[i * 3],
    k = n.local[i * 3 + 1],
    M = n.local[i * 3 + 2],
    S = Math.hypot(g, y, v),
    b = Math.hypot(_, k, M);
  let w = Math.hypot(si[0], si[1], si[2]);
  w < 1e-5 && ((si[1] = -1), (w = 1e-5));
  const T = si[0] / w,
    E = si[1] / w,
    A = si[2] / w;
  w = Math.min(Math.max(w, Math.abs(S - b) + 0.001), S + b - 0.001);
  const C = Math.min(1, Math.max(-1, (S * S + w * w - b * b) / (2 * S * w))),
    R = Math.sqrt(1 - C * C);
  let I = Qa[0] * T + Qa[1] * E + Qa[2] * A,
    P = Qa[0] - T * I,
    F = Qa[1] - E * I,
    L = Qa[2] - A * I,
    B = Math.hypot(P, F, L);
  (B < 1e-4 && ((I = A), (P = -T * I), (F = -E * I), (L = 1 - A * I), (B = Math.hypot(P, F, L) || 1)),
    (P /= B),
    (F /= B),
    (L /= B),
    (fr[0] = E * L - A * F),
    (fr[1] = A * P - T * L),
    (fr[2] = T * F - E * P));
  const G = T * C + P * R,
    q = E * C + F * R,
    et = A * C + L * R;
  ((vc[0] = (T * w - G * S) / b), (vc[1] = (E * w - q * S) / b), (vc[2] = (A * w - et * S) / b));
  const ct = (rt, mt, nt, H) => {
    const st = Math.hypot(rt, mt, nt) || 1,
      tt = rt / st,
      it = mt / st,
      D = nt / st;
    let Q = it * d,
      $ = -tt * d,
      ut = 0;
    const N = Math.hypot(Q, $, ut);
    (N < 1e-4 ? ((Q = 1), ($ = 0), (ut = 0)) : ((Q /= N), ($ /= N), (ut /= N)), u2(tt, it, D, Q, $, ut, H));
  };
  (ct(g, y, v, ii),
    u2(G, q, et, fr[0], fr[1], fr[2], mp),
    (ii[0] = -ii[0]),
    (ii[1] = -ii[1]),
    (ii[2] = -ii[2]),
    Ua(mp, 0, ii, 0, s0, 0),
    (t.q[e * 4] = s0[0]),
    (t.q[e * 4 + 1] = s0[1]),
    (t.q[e * 4 + 2] = s0[2]),
    (t.q[e * 4 + 3] = s0[3]),
    Da(s0, 0, vc[0], vc[1], vc[2], si, 0, -1),
    Da(s0, 0, fr[0], fr[1], fr[2], Qa, 0, -1),
    ct(_, k, M, ii),
    u2(si[0], si[1], si[2], Qa[0], Qa[1], Qa[2], mp),
    (ii[0] = -ii[0]),
    (ii[1] = -ii[1]),
    (ii[2] = -ii[2]),
    Ua(mp, 0, ii, 0, t.q, s * 4),
    h && (Ua(pd, 0, s0, 0, iw, 0), Ua(iw, 0, t.q, s * 4, h, 0)));
}

function Em(n, t, e, s, i, a) {
  (y1(s, i, a, no, 0),
    (_l[0] = -e[0]),
    (_l[1] = -e[1]),
    (_l[2] = -e[2]),
    (_l[3] = e[3]),
    Ua(_l, 0, no, 0, n.q, t * 4));
}

const _U = (n) => (n < 0 ? 0 : n > 1 ? 1 : n),
  Ct = (n, t, e) => _U((n - t) / (e - t)),
  Xe = (n, t, e) => {
    const s = Math.abs(n - t) / e;
    return s >= 1 ? 0 : 1 - s * s * (3 - 2 * s);
  },
  Gn = (n) => n * n * (3 - 2 * n),
  Kn = (n) => 1 - (1 - n) * (1 - n),
  wf = (n) => n * n;

function Qo(n, t) {
  const e = Math.min(0.6, Math.max(0.15, t));
  return n < e ? (n / e) * 0.35 : 0.35 + ((n - e) / (1 - e)) * 0.65;
}

function Di(n, t, e = 0.6, s) {
  const i = t.length,
    a = t.map((l) => [n.bx(l), n.by(l), n.bz(l)]);
  s && a.push(s);
  const o = a.length - 2,
    r = Math.max(0.001, e * 0.5);
  return (l, c, f) => {
    if (o < 0) return [t[0], t[0], 1];
    let d = 0,
      h = 0,
      u = 1 / 0;
    for (let p = 0; p <= o; p++) {
      const g = a[p],
        y = a[p + 1],
        v = y[0] - g[0],
        _ = y[1] - g[1],
        k = y[2] - g[2],
        M = v * v + _ * _ + k * k || 1e-9,
        S = ((l - g[0]) * v + (c - g[1]) * _ + (f - g[2]) * k) / M,
        b = S < 0 ? 0 : S > 1 ? 1 : S,
        w = g[0] + v * b - l,
        T = g[1] + _ * b - c,
        E = g[2] + k * b - f,
        A = w * w + T * T + E * E;
      A < u && ((u = A), (d = p), (h = p === o ? Math.max(0, S) : b));
    }
    const m = d,
      x = h;
    if (x > 1 - r && m + 1 < i) {
      const p = (x - 1) / r;
      return p >= 0 ? [t[m + 1], t[m], Math.min(1, 0.5 + 0.5 * p)] : [t[m], t[m + 1], 0.5 - 0.5 * p];
    }
    return x < r && m > 0 ? [t[m], t[m - 1], 0.5 + (0.5 * x) / r] : [t[m], t[m], 1];
  };
}

const Am = {
  ankleY: 0.09,
  kneeY: 0.45,
  hipY: 0.82,
  hipX: 0.125,
  pelvisY: 0.86,
  spineY: 1,
  chestY: 1.17,
  neckY: 1.42,
  headY: 1.47,
  clavX: 0.09,
  shoulderX: 0.3,
  shoulderY: 1.37,
  elbowY: 1.09,
  wristY: 0.83,
  handY: 0.75,
};

function Gh(n) {
  const t = new Wa(),
    e = t.add("root", -1, 0, 0, 0),
    s = t.add("hips", e, 0, n.pelvisY, 0),
    i = t.add("spine", s, 0, n.spineY, 0),
    a = t.add("chest", i, 0, n.chestY, 0),
    o = t.add("neck", a, 0, n.neckY, 0),
    r = t.add("head", o, 0, n.headY, 0),
    l = (T, E) => {
      const A = t.add(`clav${E}`, a, T * n.clavX, n.shoulderY - 0.02, 0),
        C = t.add(`arm${E}`, A, T * n.shoulderX, n.shoulderY, 0),
        R = t.add(`fore${E}`, C, T * n.shoulderX, n.elbowY, 0),
        I = t.add(`hand${E}`, R, T * n.shoulderX, n.wristY, 0),
        P = t.add(`prop${E}`, I, T * n.shoulderX, n.handY, 0);
      return [A, C, R, I, P];
    },
    [c, f, d, h, u] = l(1, "L"),
    [m, x, p, g, y] = l(-1, "R"),
    v = (T, E) => {
      const A = t.add(`thigh${E}`, s, T * n.hipX, n.hipY, 0),
        C = t.add(`shin${E}`, A, T * n.hipX, n.kneeY, 0),
        R = t.add(`foot${E}`, C, T * n.hipX, n.ankleY, 0);
      return [A, C, R];
    },
    [_, k, M] = v(1, "L"),
    [S, b, w] = v(-1, "R");
  return {
    rig: t,
    d: n,
    J: {
      root: e,
      hips: s,
      spine: i,
      chest: a,
      neck: o,
      head: r,
      clavL: c,
      armL: f,
      foreL: d,
      handL: h,
      propL: u,
      clavR: m,
      armR: x,
      foreR: p,
      handR: g,
      propR: y,
      thighL: _,
      shinL: k,
      footL: M,
      thighR: S,
      shinR: b,
      footR: w,
    },
  };
}

const he = {
    lin: (n) => n,
    in: (n) => n * n,
    out: (n) => 1 - (1 - n) * (1 - n),
    io: (n) => n * n * (3 - 2 * n),
    in3: (n) => n * n * n,
  },
  hi = (n) => (n < 0 ? 0 : n > 1 ? 1 : n),
  ma = (n, t, e) => hi((n - t) / (e - t)),
  Fi = (n, t, e) => n + (t - n) * e,
  ho = (n, t, e) => {
    const s = hi(1 - Math.abs(n - t) / e);
    return s * s * (3 - 2 * s);
  };

function Vh(n, t) {
  const e = Math.min(0.6, Math.max(0.15, t));
  return n < e ? (n / e) * 0.35 : 0.35 + ((n - e) / (1 - e)) * 0.65;
}

function jl(n) {
  const t = n.d;
  return {
    e: new Float32Array(n.rig.count * 3),
    hips: new Float32Array(3),
    footL: new Float32Array([t.hipX + 0.04, t.ankleY, 0, 0, 0]),
    footR: new Float32Array([-t.hipX - 0.04, t.ankleY, 0, 0, 0]),
    root: new Float32Array(3),
  };
}

function nf(n, t) {
  return (
    n.e.set(t.e),
    n.hips.set(t.hips),
    n.footL.set(t.footL),
    n.footR.set(t.footR),
    n.root.set(t.root),
    n
  );
}

function ge(n, t, e) {
  const s = jl(n);
  t && nf(s, t);
  for (const i in e) {
    const a = e[i];
    if (i === "hipsPos") s.hips.set(a);
    else if (i === "rootPos") s.root.set(a);
    else if (i === "footL" || i === "footR") {
      const o = i === "footL" ? s.footL : s.footR;
      for (let r = 0; r < a.length; r++) o[r] = a[r];
    } else {
      const o = n.rig.id(i);
      ((s.e[o * 3] = a[0] ?? 0), (s.e[o * 3 + 1] = a[1] ?? 0), (s.e[o * 3 + 2] = a[2] ?? 0));
    }
  }
  return s;
}

function md(n, t, e, s) {
  for (let i = 0; i < n.length; i++) n[i] = t[i] + (e[i] - t[i]) * s;
}

function A8(n, t, e, s) {
  return (
    md(n.e, t.e, e.e, s),
    md(n.hips, t.hips, e.hips, s),
    md(n.footL, t.footL, e.footL, s),
    md(n.footR, t.footR, e.footR, s),
    md(n.root, t.root, e.root, s),
    n
  );
}

function zs(n) {
  return n.map(([t, e, s]) => ({ t, k: e, ease: s ?? he.io }));
}

function ta(n, t, e) {
  if (t <= n[0].t) return nf(e, n[0].k);
  for (let s = 1; s < n.length; s++) {
    const i = n[s];
    if (t <= i.t) {
      const a = n[s - 1];
      return A8(e, a.k, i.k, i.ease((t - a.t) / (i.t - a.t)));
    }
  }
  return nf(e, n[n.length - 1].k);
}

const aw = [0, 0, 0, 1],
  gp = [0, 0, 0],
  gd = [0, 0, 0, 1];

function G1(n, t, e, s, i, a, o = 0, r = 0) {
  const l = n.J,
    c = e > 0 ? l.thighL : l.thighR,
    f = e > 0 ? l.shinL : l.shinR,
    d = e > 0 ? l.footL : l.footR,
    h = (r * Math.PI) / 180;
  (Fx(n.rig, t, c, f, d, s, i, a, Math.sin(h) + e * 0.12, 0.1, Math.cos(h), 1, aw), Em(t, d, aw, o, r, 0));
}

function P0(n, t, e, s, i, a, o, r = e * 0.6, l = -0.6, c = -0.5) {
  const f = n.J;
  Tm(n.rig, t, s, gp, gd);
  const d = gd[0],
    h = gd[1],
    u = gd[2],
    m = gd[3],
    x = 2 * (h * o - u * a),
    p = 2 * (u * i - d * o),
    g = 2 * (d * a - h * i),
    y = gp[0] + i + m * x + (h * g - u * p),
    v = gp[1] + a + m * p + (u * x - d * g),
    _ = gp[2] + o + m * g + (d * p - h * x);
  Fx(
    n.rig,
    t,
    e > 0 ? f.armL : f.armR,
    e > 0 ? f.foreL : f.foreR,
    e > 0 ? f.handL : f.handR,
    y,
    v,
    _,
    r,
    l,
    c,
    -1,
  );
}

function S0(n, t, e, s, i) {
  const a = n[t] * e[s] + n[t + 1] * e[s + 1] + n[t + 2] * e[s + 2] + n[t + 3] * e[s + 3],
    o = (1 - i) * (a < 0 ? -1 : 1),
    r = e[s] * o + n[t] * i,
    l = e[s + 1] * o + n[t + 1] * i,
    c = e[s + 2] * o + n[t + 2] * i,
    f = e[s + 3] * o + n[t + 3] * i,
    d = Math.hypot(r, l, c, f) || 1;
  ((n[t] = r / d), (n[t + 1] = l / d), (n[t + 2] = c / d), (n[t + 3] = f / d));
}

function Un(n, t, e, s) {
  const a = n.rig.count,
    o = e.e;
  for (let r = 0; r < a; r++) {
    const l = o[r * 3],
      c = o[r * 3 + 1],
      f = o[r * 3 + 2];
    (l !== 0 || c !== 0 || f !== 0) && t.rot(r, l, c, f);
  }
  (t.pos(n.J.hips, e.hips[0], e.hips[1], e.hips[2]),
    t.pos(n.J.root, e.root[0], e.root[1], e.root[2]),
    s && s(),
    G1(n, t, 1, e.footL[0], e.footL[1], e.footL[2], e.footL[3], e.footL[4]),
    G1(n, t, -1, e.footR[0], e.footR[1], e.footR[2], e.footR[3], e.footR[4]));
}

const Rm = {
    stride: 2.6,
    stance: 0.36,
    lift: 0.26,
    bob: 0.045,
    drop: 0.07,
    lean: 12,
    sway: 0.03,
    twist: 9,
    width: 0.13,
    arm: 38,
    elbow: 70,
  },
  xp = Math.PI * 2;

function ow(n, t, e, s) {
  const i = t.stance,
    a = t.stride * i,
    o = a * 0.42,
    r = -a * 0.58;
  if (n < i) {
    const l = n / i;
    ((s[0] = Fi(o, r, l)), (s[1] = e + 0.03 * l * l), (s[2] = Fi(-14, 26, l * l)));
  } else {
    const l = (n - i) / (1 - i),
      c = l * l * (3 - 2 * l);
    ((s[0] = Fi(r, o, c)),
      (s[1] =
        e + t.lift * Math.sin(Math.PI * Math.pow(l, 0.8)) + t.lift * 0.55 * Math.sin(Math.PI * l) * (1 - l)),
      (s[2] = Fi(26, -14, c) + 34 * Math.sin(Math.PI * l) * (1 - l)));
  }
}

const i0 = [0, 0, 0];

function Mf(n, t, e, s, i) {
  const a = n.J,
    o = n.d,
    r = s.stance,
    l = Math.cos(xp * e),
    c = e - r * 0.5,
    f = -s.bob * Math.cos(2 * xp * c);
  (t.pos(a.hips, s.sway * Math.cos(xp * c), -s.drop + f, 0),
    t.rot(a.hips, s.lean * 0.45, -s.twist * l, -2.5 * Math.cos(xp * c)),
    t.rot(a.spine, s.lean * 0.35, s.twist * 0.9 * l, 0),
    t.rot(a.chest, s.lean * 0.2, s.twist * 0.9 * l, 0),
    t.rot(a.neck, -s.lean * 0.3, -s.twist * 0.4 * l, 0),
    t.rot(a.head, -s.lean * 0.3, -s.twist * 0.3 * l, 0),
    s.arm > 0 &&
      (t.rot(a.armL, s.arm * l + 8, 0, 8),
      t.rot(a.foreL, -s.elbow + 18 * l, 0, 0),
      t.rot(a.armR, -s.arm * l + 8, 0, -8),
      t.rot(a.foreR, -s.elbow - 18 * l, 0, 0)),
    i && i(),
    ow(e % 1, s, o.ankleY, i0),
    G1(n, t, 1, s.width, i0[1], i0[0], i0[2], 0),
    ow((e + 0.5) % 1, s, o.ankleY, i0),
    G1(n, t, -1, -s.width, i0[1], i0[0], i0[2], 0));
}

function Wh(n, t, e = {}) {
  const s = n.d,
    i = s.hipY - s.ankleY,
    a = e.limp ?? {},
    o = ge(n, t, {
      hipsPos: [0, -0.12 * i, 0],
      hips: [6, 0, 0],
      spine: [10, 0, 0],
      chest: [8, 0, 0],
      neck: [14, 0, 0],
      head: [18, 0, 0],
      armL: [6, 0, 14],
      foreL: [-14, 0, 0],
      armR: [6, 0, -14],
      foreR: [-14, 0, 0],
      ...a,
    }),
    r = ge(n, null, {
      hips: [-24, 0, 0],
      spine: [-10, 0, 0],
      chest: [-12, 0, 0],
      head: [-16, 0, 0],
      footL: [s.hipX + 0.04, s.ankleY + 0.3 * i, 0.34 * i, 30, 10],
      footR: [-s.hipX - 0.04, s.ankleY + 0.16 * i, 0.16 * i, 40, -10],
      armL: [-30, 0, 70],
      foreL: [-30, 0, 0],
      armR: [-20, 0, -80],
      foreR: [-40, 0, 0],
      ...a,
    }),
    l = ge(n, t, {
      hipsPos: [0, -0.4 * i, -0.12 * i],
      hips: [-20, 0, 0],
      spine: [-14, 0, 0],
      chest: [-12, 0, 0],
      head: [-24, 0, 0],
      armL: [-10, 0, 50],
      armR: [-10, 0, -50],
      ...a,
    }),
    c = e.lieY ?? 0.17,
    f = ge(n, null, {
      hipsPos: [0, c - s.pelvisY, -0.5 * i],
      hips: [-84, 0, 0],
      spine: [-4, 0, 0],
      chest: [-2, 6, 0],
      neck: [0, 10, 0],
      head: [0, 24, 0],
      footL: [s.hipX + 0.08, s.ankleY + 0.03, 0.55 * i, 50, 24],
      footR: [-s.hipX - 0.05, s.ankleY + 0.25 * i, 0.3 * i, 20, -20],
      armL: [-6, 0, 62],
      foreL: [-30, 0, 0],
      armR: [-4, 0, -74],
      foreR: [-14, 0, 0],
      ...a,
      ...(e.lying ?? {}),
    }),
    d = zs([
      [0, t],
      [0.16, l, he.out],
      [0.42, f, he.in],
      [1, f, he.lin],
    ]);
  return { stance: t, stun: o, air: r, dead: d, tmp: jl(n) };
}

function jh(n, t, e, s, i, a, o) {
  const r = n.J;
  switch (e) {
    case "stunned":
      return (
        Un(n, t, o.stun, () => {
          const l = a * 5.2;
          (t.add(r.hips, Math.sin(l) * 4, 0, Math.cos(l) * 5),
            t.add(r.chest, Math.cos(l) * 3, 0, Math.sin(l) * 3),
            t.add(r.head, Math.cos(l * 1.1) * 6, 0, Math.sin(l * 1.1) * 8));
        }),
        !0
      );
    case "airborne":
      return (
        Un(n, t, o.air, () => {
          t.add(r.hips, -14 * Math.sin(i * Math.PI) + 10 * i, 0, 6 * Math.sin(i * 9));
        }),
        !0
      );
    case "dead":
      return (ta(o.dead, hi(s / 1.5), o.tmp), Un(n, t, o.tmp), !0);
    default:
      return !1;
  }
}

function Yo(n, t, e, s, i = 1) {
  const a = n.J,
    o = Math.sin(e * 2.1 + s * 6.28);
  return (
    t.add(a.chest, o * 1.4 * i, 0, 0),
    t.add(a.spine, o * 0.6 * i, 0, 0),
    t.move(a.hips, 0, o * 0.006 * i, 0),
    t.add(a.head, -o * 0.8 * i, Math.sin(e * 0.7 + s * 9) * 3 * i, 0),
    t.add(a.armL, 0, 0, o * 1.2 * i),
    t.add(a.armR, 0, 0, -o * 1.2 * i),
    o
  );
}

const sf = Math.PI / 180,
  yp = new Ut();

function Lh(n) {
  return Array.isArray(n) ? n : (yp.set(n), [yp.r, yp.g, yp.b]);
}

function fh(n, t, e) {
  const s = Lh(n),
    i = Lh(t);
  return [s[0] + (i[0] - s[0]) * e, s[1] + (i[1] - s[1]) * e, s[2] + (i[2] - s[2]) * e];
}

function Ux(n, t) {
  const e = Lh(n);
  return [e[0] * t, e[1] * t, e[2] * t];
}

const Xi = (n) => (n < 0 ? 0 : n > 1 ? 1 : n),
  bt = (n, t, e) => n + (t - n) * e,
  Qn = (n, t, e) => {
    const s = Xi((e - n) / (t - n));
    return s * s * (3 - 2 * s);
  };

function pt(n = 0, t = 0, e = 0, s = 0, i = 0, a = 0, o = 1, r = o, l = o) {
  const c = new Ke(),
    f = new Ri().setFromEuler(new sa(s * sf, i * sf, a * sf, "YXZ"));
  return c.compose(new dt(n, t, e), f, new dt(o, r, l));
}

const K = { cloth: 0, skin: 1, leather: 2, metal: 3, crystal: 4, fur: 5, rock: 6 },
  En = { scale: 1, strata: 2, fur: 3, weave: 4, bark: 5, lava: 6, vein: 7, meteor: 8 },
  rw = new Map();

function wU(n) {
  let t = rw.get(n);
  if (t) return t;
  const e = (1 + Math.sqrt(5)) / 2,
    s = [
      -1,
      e,
      0,
      1,
      e,
      0,
      -1,
      -e,
      0,
      1,
      -e,
      0,
      0,
      -1,
      e,
      0,
      1,
      e,
      0,
      -1,
      -e,
      0,
      1,
      -e,
      e,
      0,
      -1,
      e,
      0,
      1,
      -e,
      0,
      -1,
      -e,
      0,
      1,
    ];
  for (let a = 0; a < s.length; a += 3) {
    const o = Math.hypot(s[a], s[a + 1], s[a + 2]);
    ((s[a] /= o), (s[a + 1] /= o), (s[a + 2] /= o));
  }
  let i = [
    0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4,
    3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1,
  ];
  for (let a = 0; a < n; a++) {
    const o = new Map(),
      r = (c, f) => {
        const d = c < f ? c * 65536 + f : f * 65536 + c;
        let h = o.get(d);
        if (h === void 0) {
          const u = s[c * 3] + s[f * 3],
            m = s[c * 3 + 1] + s[f * 3 + 1],
            x = s[c * 3 + 2] + s[f * 3 + 2],
            p = Math.hypot(u, m, x);
          ((h = s.length / 3), s.push(u / p, m / p, x / p), o.set(d, h));
        }
        return h;
      },
      l = [];
    for (let c = 0; c < i.length; c += 3) {
      const f = i[c],
        d = i[c + 1],
        h = i[c + 2],
        u = r(f, d),
        m = r(d, h),
        x = r(h, f);
      l.push(f, u, x, d, m, u, h, x, m, u, m, x);
    }
    i = l;
  }
  return ((t = { v: s, t: i }), rw.set(n, t), t);
}

const lw = (n, t) => {
    const e = Math.cos(n);
    return t === 2 ? e : Math.sign(e) * Math.pow(Math.abs(e), 2 / t);
  },
  cw = (n, t) => {
    const e = Math.sin(n);
    return t === 2 ? e : Math.sign(e) * Math.pow(Math.abs(e), 2 / t);
  };

function vp(n, t, e, s) {
  let i =
    (Math.imul(n, 374761393) +
      Math.imul(t, 668265263) +
      Math.imul(e, 2147483647) +
      Math.imul(s, 1274126177)) |
    0;
  return ((i = Math.imul(i ^ (i >>> 13), 1274126177)), (i ^= i >>> 16), (i >>> 0) / 4294967296);
}

function p2(n, t) {
  const e = n.userData.lod;
  if (!e) return 1 / 0;
  if (t <= 0) return e.outlined;
  let s = 0,
    i = e.sizes.length;
  for (; s < i;) {
    const a = (s + i) >> 1;
    e.sizes[a] >= t ? (s = a + 1) : (i = a);
  }
  return s > 0 ? e.ends[s - 1] : 0;
}
export { mU, Wa, sw, bU, Tm, Fx, Em, Ct, Xe, Gn, Kn, wf, Qo, Di, Am, Gh, he, hi, ma, Fi, ho, Vh, jl, nf, ge, A8, zs, ta, P0, S0, Un, Rm, Mf, Wh, jh, Yo, sf, Lh, fh, Ux, Xi, bt, Qn, pt, K, En, wU, lw, cw, vp, p2 };
