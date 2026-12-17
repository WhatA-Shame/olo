// 20-core-3.js — core｜26 个顶层语句｜65KB
// 对应 game.pretty.js 第 38374–40647 行
// 关键内容：
//   Fb                    稍微朝相机拉近一点：贴在模型表面的图标不被模型吃掉
//   AD                    dashSpeed
//   VD                    hero
//   WD                    units
//   YD                    position
//   QD                    tower
//
// 由 tools/split.mjs 自动生成；手改后若重新生成会被覆盖。
import { ui } from './01-audio.js';
import { Se } from './02-data.js';
import { Ee, Pi } from './04-audio-2.js';
import { dt } from './05-three.js';
import { Ut } from './06-three-2.js';
import { An, No, Sn } from './07-three-3.js';
import { Cf, Gl, rx } from './08-three-4.js';
import { Bh, DI, Ft, ih, ji } from './16-render-5.js';
import { Fa, Lt, OI, W, XM, Xt, aP, bb, oe, qe, sn, ws } from './17-three-8.js';
import { $n, B1, H0, JM, KM, L0, Lr, Mm, Mt, Ni, QM, Sh, Th, U0, bn, bx, dP, jo, le, mgStickGeo, mkBananaGeo, rP, vs, wm, xo, xsPoleMat } from './18-core.js';
import { $0, ED, Ex, Nr, Pn, UP, YP, _x, bo, eD, ld, xD } from './19-core-2.js';
import { EXTRA_FX_LIB, tickHeroRunFx } from './20-fx-lib.js';

const AD = (n, t, e) => {
    // 天冬宝·药性三叠引爆：凌厉寒霜冲击环 + 3D银针六向齐射 + 冰晶碎裂
    const s = t.pos.x,
      i = t.pos.y,
      a = $0(n, t.targetId, 0.55, 1.1),
      r = n.rnd;
    bn(n, s, i, 2.35, 0.42, Pn.glow, 1.65, 0.15, 0.32);
    n.glow
      .spawn(qe.hoop, sn.hoop, 0.36)
      .at(s, a, i)
      .scale(0.35, 2.1)
      .color(Pn.hot, 1.5, 0.92)
      .fade(0.02, 0.32)
      .opt(0.35, 1, 0.4);
    for (let k = 0; k < 6; k++) {
      const ang = (k * oe) / 6 + 0.25;
      n.glow
        .spawn(qe.needle, sn.solid, 0.32)
        .at(s + Math.cos(ang) * 0.25, a, i + Math.sin(ang) * 0.25)
        .vel(Math.cos(ang) * 9.5, r.range(0.8, 2.1), Math.sin(ang) * 9.5)
        .rot(0, -ang, 0.12)
        .scale3(1.15, 0.9, 0.9, 0.65, 0.45, 0.45)
        .color(k % 2 === 0 ? Pn.hot : Pn.accent, 1.45, 0.96)
        .fade(0.02, 0.32)
        .opt(0.25, 1, 0.7);
    }
    n.particles.use(Mt.hitFlash).tint(Pn.hot, Pn.glow).spawn(s, a, i, 0, 0, 0, le.flashSkill, 1.15, 2.0);
    const fr = n.particles.use(Mt.frost).tint(Pn.hot, Pn.glow),
      sh = n.particles.use(Mt.shard).tint(Pn.hot, Pn.accent);
    for (let k = 0; k < n.n(14); k++) {
      const ang = r.next() * oe,
        sp = r.range(2.4, 5.8);
      (k % 2 === 0 ? sh : fr).spawn(
        s,
        a,
        i,
        Math.cos(ang) * sp,
        r.range(0.6, 3.6),
        Math.sin(ang) * sp,
        r.range(0.32, 0.56),
        0.24,
        0.06,
      );
    }
    n.light(s, i, a, Pn.glow, 6.2, 7.2, 0.32);
    n.shake(bo(t, e) ? le.shakeSkill : 0.06, s, i);
  },
  RD = (n, t) => {
    // 天冬宝·银针穿云出手：竖立3D寒环破风 + 凌厉寒霜喷薄
    const e = t.dir?.x ?? 1,
      s = t.dir?.y ?? 0,
      i = Math.atan2(s, e),
      a = t.pos.x + e * 0.85,
      o = t.pos.y + s * 0.85,
      r = 1.38,
      l = n.rnd;
    n.particles.use(Mt.hitFlash).tint(Pn.hot, Pn.glow).spawn(a, r, o, 0, 0, 0, le.flashBasic, 0.72, 1.2);
    n.glow
      .spawn(qe.hoop, sn.hoop, 0.26)
      .at(a, r, o)
      .vel(e * 2.4, 0, s * 2.4)
      .rot(0, -i, Math.PI / 2)
      .scale(0.22, 1.05)
      .color(Pn.hot, 1.45, 0.92)
      .fade(0.02, 0.24)
      .opt(0.35, 1, 0.5);
    const fr = n.particles.use(Mt.frost).tint(Pn.hot, Pn.glow),
      dr = n.particles.use(Mt.drop).tint(Pn.hot, Pn.accent);
    for (let f = 0; f < 8; f++) {
      (f % 2 === 0 ? fr : dr).spawn(
        a + l.signed() * 0.22,
        r + l.signed() * 0.2,
        o + l.signed() * 0.22,
        e * l.range(7, 14) + l.signed() * 2.0,
        l.range(-0.5, 1.6),
        s * l.range(7, 14) + l.signed() * 2.0,
        l.range(0.22, 0.38),
        0.22,
        0.06,
      );
    }
  },
  CD = (n, t, e) => {
    // 天冬宝·回环收脉爆发：6枚银针向心疾刺锁脉 -> 凌厉冰环震爆
    const s = t.pos.x,
      i = t.pos.y,
      a = t.radius ?? 3.4,
      o = n.rnd,
      l = o.next() * oe;
    for (let c = 0; c < 6; c++) {
      const f = l + (c * oe) / 6,
        spd = (a * 0.9) / 0.1;
      n.glow
        .spawn(qe.needle, sn.solid, 0.12)
        .at(s + Math.cos(f) * a, 0.65, i + Math.sin(f) * a)
        .vel(-Math.cos(f) * spd, 0, -Math.sin(f) * spd)
        .rot(0, -f + Math.PI, 0)
        .scale3(1.25, 0.95, 0.95)
        .color(Pn.hot, 1.5, 0.98)
        .fade(0.01, 0.08)
        .opt(0.3, 1, 1);
    }
    n.after(0.1, () => {
      bn(n, s, i, a * 1.02, 0.4, Pn.glow, 1.65, 0.18, 0.34);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.38)
        .at(s, 0.45, i)
        .vel(0, 1.4, 0)
        .scale(0.4, a * 0.92)
        .color(Pn.hot, 1.5, 0.94)
        .fade(0.02, 0.34)
        .opt(0.35, 1, 0.4);
      n.particles
        .use(Mt.hitFlash)
        .tint(Pn.hot, Pn.glow)
        .spawn(s, 0.95, i, 0, 0, 0, le.flashSkill, a * 0.42, a * 0.78);
      const fr = n.particles.use(Mt.frost).tint(Pn.hot, Pn.glow),
        sh = n.particles.use(Mt.shard).tint(Pn.hot, Pn.accent);
      for (let k = 0; k < n.n(18); k++) {
        const ang = o.next() * oe,
          sp = o.range(2.4, 6.2);
        (k % 2 === 0 ? sh : fr).spawn(
          s + Math.cos(ang) * 0.35,
          o.range(0.3, 1.1),
          i + Math.sin(ang) * 0.35,
          Math.cos(ang) * sp,
          o.range(1.2, 4.2),
          Math.sin(ang) * sp,
          o.range(0.34, 0.58),
          0.26,
          0.07,
        );
      }
      n.light(s, i, 1.6, Pn.glow, le.lightMax, a * 2.3, 0.34);
      n.shake(bo(t, e) ? le.shakeSkill : 0.06, s, i);
    });
  },
  LD = (n, t) => {
    // 天冬宝·百草封疆起阵：干脆寒波扩散 + 6根寒玉银针破空齐升
    const e = t.unitId ?? -1,
      s = n.anchor(e),
      i = s ? n.a.x : t.pos.x,
      a = s ? n.a.z : t.pos.y,
      r = n.rnd;
    bn(n, i, a, 2.5, 0.45, Pn.glow, 1.55, 0.2, 0.28);
    const hoop = n.glow
      .spawn(qe.hoop, sn.hoop, 0.46)
      .at(s ? 0 : i, 1.35, s ? 0 : a)
      .vel(0, 1.2, 0)
      .scale(0.35, 2.2)
      .color(Pn.hot, 1.45, 0.94)
      .fade(0.03, 0.4)
      .opt(0.35, 1, 0.45);
    s && hoop.follow(e);
    for (let k = 0; k < 6; k++) {
      const ang = (k * oe) / 6;
      n.glow
        .spawn(qe.needle, sn.solid, 0.52)
        .at(i + Math.cos(ang) * 1.4, 0.55, a + Math.sin(ang) * 1.4)
        .vel(Math.cos(ang) * 0.85, 5.4, Math.sin(ang) * 0.85)
        .rot(0, -ang, Math.PI * 0.48)
        .scale3(1.45, 1.1, 1.1, 0.85, 0.7, 0.7)
        .color(k % 2 === 0 ? Pn.hot : Pn.accent, 1.45, 0.94)
        .fade(0.04, 0.42)
        .opt(0.28, 1, 0.6)
        .delay(k * 0.03);
    }
    const fr = n.particles.use(Mt.frost).tint(Pn.hot, Pn.glow),
      sh = n.particles.use(Mt.shard).tint(Pn.hot, Pn.accent);
    for (let k = 0; k < 12; k++) {
      const ang = r.next() * oe;
      (k % 2 === 0 ? fr : sh).spawn(
        i + Math.cos(ang) * r.range(0.3, 1.4),
        r.range(0.4, 1.6),
        a + Math.sin(ang) * r.range(0.3, 1.4),
        Math.cos(ang) * 2.2,
        r.range(1.6, 3.6),
        Math.sin(ang) * 2.2,
        0.55,
        0.24,
        0.07,
      );
    }
    n.particles.use(Mt.hitFlash).tint(Pn.hot, Pn.glow).spawn(i, 1.6, a, 0, 0, 0, le.flashSkill, 0.95, 1.65);
    n.light(i, a, 2.0, Pn.glow, 6.2, 8.2, 0.36);
  },
  ID = (n, t) => {
    // 天冬宝·百草封疆每波落点：巨型寒玉银针垂直天降钉地 + 干脆冲击波环 + 碎冰飞溅
    const e = t.pos.x,
      s = t.pos.y,
      i = t.radius ?? 1.7,
      a = n.rnd,
      l = 0.13,
      h0 = 8.8;
    n.glow
      .spawn(qe.needle, sn.solid, l)
      .at(e, h0, s)
      .vel(0, -(h0 - 0.55) / l, 0)
      .rot(0, a.next() * oe, -Math.PI * 0.5)
      .scale3(2.25, 1.7, 1.7)
      .color(Pn.hot, 1.55, 0.98)
      .fade(0.01, 0.08)
      .opt(0.3, 1, 1);
    n.ribbons.trace($n.thin, e, h0 * 0.72, s, e, 0.35, s, l * 0.85, Pn.hot, Pn.glow);
    n.after(l, () => {
      bn(n, e, s, i * 1.05, 0.34, Pn.glow, 1.55, 0.15, 0.28);
      // 落针短暂竖插地面后化霜消散
      n.glow
        .spawn(qe.needle, sn.solid, 0.34)
        .at(e, 0.62, s)
        .rot(0, a.next() * oe, -Math.PI * 0.5)
        .scale3(1.85, 1.3, 1.3, 1.25, 0.68, 0.68)
        .color(Pn.hot, 1.4, 0.94)
        .fade(0, 0.3)
        .opt(0.25, 1, 1);
      n.particles
        .use(Mt.hitFlash)
        .tint(Pn.hot, Pn.glow)
        .spawn(e, 0.55, s, 0, 0, 0, le.flashSkill, i * 0.58, i * 1.08);
      const fr = n.particles.use(Mt.frost).tint(Pn.hot, Pn.glow),
        sh = n.particles.use(Mt.shard).tint(Pn.hot, Pn.accent);
      for (let k = 0; k < n.n(10); k++) {
        const ang = a.next() * oe,
          sp = a.range(2.2, 5.2);
        (k % 2 === 0 ? sh : fr).spawn(
          e,
          0.42,
          s,
          Math.cos(ang) * sp,
          a.range(1.4, 3.8),
          Math.sin(ang) * sp,
          a.range(0.28, 0.5),
          0.22,
          0.05,
        );
      }
      n.light(e, s, 1.2, Pn.glow, 4.4, 6.2, 0.24);
      n.shake(0.08, e, s);
    });
  },
  PD = {
    xingli_passive_burst: AD,
    xingli_s1_cast: RD,
    xingli_s2_burst: CD,
    xingli_ult_cast: LD,
    xingli_meteor: ID,
  },
  Mu = ws.mushroom,
  mSD = (n, t) => {
    const e = t.pos.x,
      s = t.pos.y,
      i = t.dir?.x ?? 1,
      a = t.dir?.y ?? 0,
      o = Math.atan2(a, i),
      r = n.rnd;
    (n.decals.add(Xt.ring, e, s, 1.7, 0.4).params(1, 0.1).color(Mu.glow, 1.8).under(W.shadow, 0.32),
      n.decals.add(Xt.zone, e, s, 2.3, 0.45).params(14, 0).color(Mu.accent, 1.3, 0.7).under(W.shadow, 0.26));
    const l = n.particles.use(Mt.dust);
    for (let c = 0; c < 14; c++) {
      const f = o + Math.PI + (r.next() - 0.5) * 1.5,
        d = r.range(0.3, 1.5);
      l.spawn(
        e + Math.cos(f) * d,
        r.range(0.2, 1),
        s + Math.sin(f) * d,
        Math.cos(f) * r.range(2, 5),
        r.range(0.6, 2.2),
        Math.sin(f) * r.range(2, 5),
        0.45,
        0.6,
        1.5,
      );
    }
    n.light(e, s, 1.2, Mu.glow, 4, 5, 0.3);
  },
  mTD = (n, t) => {
    const e = t.pos.x,
      s = t.pos.y,
      i = n.rnd;
    n.decals.add(Xt.ring, e, s, 1.3, 0.34).params(1, 0.12).color(Mu.accent, 1.2).under(W.shadow, 0.24);
    const a = n.particles.use(Mt.dust);
    for (let o = 0; o < 5; o++) {
      const r = i.next() * Math.PI * 2,
        l = i.range(0.2, 1.1);
      a.spawn(
        e + Math.cos(r) * l,
        i.range(0.15, 0.7),
        s + Math.sin(r) * l,
        Math.cos(r) * i.range(0.8, 2.4),
        i.range(0.4, 1.4),
        Math.sin(r) * i.range(0.8, 2.4),
        0.35,
        0.45,
        1.3,
      );
    }
    n.light(e, s, 0.8, Mu.glow, 3, 3.5, 0.2);
  },
  mQD = (n, t) => {
    const e = t.pos.x,
      s = t.pos.y,
      i = t.radius ?? 2.4;
    (n.decals.add(Xt.ring, e, s, i, 0.32).params(1, 0.1).color(Mu.hot, 1.8).under(W.shadow, 0.35),
      n.decals.add(Xt.zone, e, s, i * 0.8, 0.4).params(14, 0).color(Mu.glow, 1.5, 0.75).under(W.shadow, 0.3));
    const a = n.particles.use(Mt.dust),
      o = n.rnd;
    for (let r = 0; r < 16; r++) {
      const l = o.next() * Math.PI * 2,
        c = o.range(0.4, i);
      a.spawn(
        e + Math.cos(l) * c,
        o.range(0.2, 0.9),
        s + Math.sin(l) * c,
        Math.cos(l) * o.range(1, 3.2),
        o.range(0.6, 2.4),
        Math.sin(l) * o.range(1, 3.2),
        0.5,
        0.7,
        1.5,
      );
    }
    (n.light(e, s, 1, Mu.glow, 6, i * 2.4, 0.35), n.shake(0.16, e, s));
  },
  mPD = (n, t) => {
    const e = t.pos.x,
      s = t.pos.y,
      i = t.dir?.x ?? 1,
      a = t.dir?.y ?? 0,
      o = Math.atan2(a, i),
      r = n.rnd,
      wall = !!t.wall;
    n.decals.add(Xt.ring, e, s, wall ? 2.1 : 1.55, 0.36).params(1, 0.1).color(Mu.accent, wall ? 1.8 : 1.35).under(W.shadow, 0.28);
    const d = n.particles.use(Mt.dust);
    for (let c = 0; c < 10; c++) {
      const f = o + (r.next() - 0.5) * (wall ? 2.6 : 1.8),
        rad = r.range(0.25, 1.0);
      d.spawn(
        e + Math.cos(f) * rad,
        r.range(0.15, 0.65),
        s + Math.sin(f) * rad,
        Math.cos(f) * r.range(1.2, 3.6),
        r.range(0.5, 1.8),
        Math.sin(f) * r.range(1.2, 3.6),
        0.42,
        0.5,
        1.35,
      );
    }
    const b = n.particles.use(Mt.bubble).tint(Mu.accent, Mu.glow);
    for (let c = 0; c < 6; c++) {
      const f = r.next() * Math.PI * 2;
      b.spawn(
        e + Math.cos(f) * r.range(0.2, 0.7),
        r.range(0.8, 1.6),
        s + Math.sin(f) * r.range(0.2, 0.7),
        Math.cos(f) * r.range(0.8, 2.2),
        r.range(0.9, 2.1),
        Math.sin(f) * r.range(0.8, 2.2),
        r.range(0.32, 0.54),
        r.range(0.18, 0.34),
        r.range(0.75, 1.25),
      );
    }
    (n.light(e, s, 1, Mu.accent, 4.2, 4.5, 0.3), n.shake(wall ? 0.2 : 0.07, e, s));
  },
  mJD = (n, t) => {
    // 取消生硬扇形边框，只保留饱满飘散的多层孢子气泡
    const e = t.pos.x,
      s = t.pos.y,
      i = t.dir?.x ?? 1,
      a = t.dir?.y ?? 0,
      o = Math.atan2(a, i),
      r = t.radius ?? 9.2,
      l = t.angle ?? 1.0,
      h = l / 2,
      f = n.rnd;
    const P = n.particles.use(Mt.bubble).tint(Mu.accent, Mu.glow),
      O = n.n(18);
    for (let d = 0; d < O; d++) {
      const m = f.next(),
        x = o + h * 0.94 - l * 0.94 * m,
        p = r * f.range(0.1, 0.92);
      P.spawn(
        e + Math.cos(x) * p,
        f.range(0.5, 1.85),
        s + Math.sin(x) * p,
        Math.cos(x) * f.range(1.4, 4.2),
        f.range(0.25, 1.15),
        Math.sin(x) * f.range(1.4, 4.2),
        f.range(0.38, 0.68),
        f.range(0.22, 0.54),
        f.range(0.95, 1.55),
      );
    }
    const Q = n.particles.use(Mt.bubble).tint(Mu.hot, Mu.accent),
      S = n.n(10);
    for (let d = 0; d < S; d++) {
      const m = f.next(),
        x = o + h * 0.72 - l * 0.72 * m,
        p = r * f.range(0.06, 0.58);
      Q.spawn(
        e + Math.cos(x) * p,
        f.range(0.65, 1.45),
        s + Math.sin(x) * p,
        Math.cos(x) * f.range(2.6, 5.8),
        f.range(0.15, 0.85),
        Math.sin(x) * f.range(2.6, 5.8),
        f.range(0.3, 0.52),
        f.range(0.13, 0.3),
        f.range(0.85, 1.35),
      );
    }
    n.light(e + i * r * 0.42, s + a * r * 0.42, 1.3, Mu.glow, 4.2, r * 1.25, 0.32);
  },
  mHD = (n, t) => {
    // 2 技能孢子气泡软绵命中：目标身边轻柔爆开几颗小孢子泡
    const e = t.pos.x,
      s = t.pos.y,
      f = n.rnd,
      P = n.particles.use(Mt.bubble).tint(Mu.hot, Mu.glow);
    for (let d = 0; d < 4; d++) {
      const ang = f.next() * Math.PI * 2;
      P.spawn(
        e + Math.cos(ang) * f.range(0.12, 0.55),
        f.range(0.65, 1.35),
        s + Math.sin(ang) * f.range(0.12, 0.55),
        Math.cos(ang) * f.range(0.5, 1.6),
        f.range(0.5, 1.4),
        Math.sin(ang) * f.range(0.5, 1.6),
        f.range(0.24, 0.4),
        f.range(0.14, 0.3),
        f.range(0.8, 1.25),
      );
    }
  },
  mZD = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      a = t.radius ?? 4.6,
      o = n.rnd;
    (n.decals.add(Xt.ring, s, i, a, 0.42).params(1, 0.12).color(Mu.hot, 2).under(W.shadow, 0.45),
      n.decals.add(Xt.zone, s, i, a, 0.5).params(16, 0).color(Mu.glow, 1.6, 0.8).under(W.shadow, 0.4),
      n.decals.add(Xt.ring, s, i, a * 0.55, 0.5).params(1, 0.1).color(Mu.accent, 1.6).under(W.shadow, 0.3));
    const r = n.particles.use(Mt.dust);
    for (let l = 0; l < 24; l++) {
      const c = o.next() * Math.PI * 2,
        f = o.range(0.5, a);
      r.spawn(
        s + Math.cos(c) * f,
        o.range(0.2, 1.2),
        i + Math.sin(c) * f,
        Math.cos(c) * o.range(1.5, 4.5),
        o.range(0.8, 3),
        Math.sin(c) * o.range(1.5, 4.5),
        0.6,
        0.8,
        1.8,
      );
    }
    (n.light(s, i, 1, Mu.glow, le.lightMax, a * 2.6, 0.45), n.shake(bo(t, e) ? 0.5 : 0.3, s, i));
  },
  mXD = (n, t) => {
    const e = t.pos.x,
      s = t.pos.y,
      i = n.rnd;
    (n.decals.add(Xt.ring, e, s, 1.5, 1.6).params(1, 0.06).color(Mu.accent, 1.4, 0.7).under(W.shadow, 0.3),
      n.decals.add(Xt.zone, e, s, 1.1, 1.6).params(12, 0.2).color(Mu.glow, 1.2, 0.6).under(W.shadow, 0.25));
    const a = n.particles.use(Mt.dust);
    for (let o = 0; o < 14; o++) {
      const r = i.next() * Math.PI * 2,
        l = i.range(0.5, 1.5);
      a.spawn(
        e + Math.cos(r) * l,
        i.range(0.1, 0.4),
        s + Math.sin(r) * l,
        -Math.cos(r) * i.range(0.4, 1.2),
        i.range(1.6, 3.2),
        -Math.sin(r) * i.range(0.4, 1.2),
        1.3,
        0.5,
        1.4,
      );
    }
    n.light(e, s, 1, Mu.accent, 5, 5, 1.5);
  },
  mBD = (n, t) => {
    // 被动「菌丝缠缚」炸开：目标身上一圈菌丝 + 自己身上一层护盾光
    const e = t.pos.x,
      s = t.pos.y,
      i = n.rnd;
    (n.decals.add(Xt.ring, e, s, 1.9, 0.34).params(1, 0.08).color(Mu.accent, 1.9).under(W.shadow, 0.34),
      n.decals.add(Xt.zone, e, s, 1.1, 0.36).params(10, 0.1).color(Mu.glow, 1.4, 0.7).under(W.shadow, 0.28));
    const a = n.particles.use(Mt.wisp);
    for (let o = 0; o < 12; o++) {
      const r = i.next() * Math.PI * 2,
        l = i.range(0.3, 1.2);
      a.spawn(
        e + Math.cos(r) * l,
        i.range(0.3, 1.4),
        s + Math.sin(r) * l,
        -Math.cos(r) * i.range(0.6, 2),
        i.range(0.8, 2.4),
        -Math.sin(r) * i.range(0.6, 2),
        0.55,
        0.5,
        0.9,
      );
    }
    n.light(e, s, 1, Mu.accent, 4, 4, 0.28);
  },
  mMD = {
    mushroom_s1_dash: mSD,
    mushroom_s1_trail: mTD,
    mushroom_s1_impact: mQD,
    mushroom_s1_stop: mPD,
    mushroom_s2_spray: mJD,
    mushroom_s2_hit: mHD,
    mushroom_passive_burst: mBD,
    mushroom_ult_land: mZD,
    mushroom_ult_charge: mXD,
  },
  Xs = ws.xuesong,
  xBC = (n, t) => {
    const e = t.pos.x,
      s = t.pos.y,
      i = t.dir?.x ?? 1,
      a = t.dir?.y ?? 0,
      o = Math.atan2(a, i),
      r = t.radius ?? 5.8,
      l = t.angle ?? 1.18,
      h = l / 2,
      f = n.rnd;
    (n.decals.add(Xt.cone, e, s, r, 0.42).rot(o).params(h, 0.16).color(Xs.accent, 2.0, 0.92).under(W.shadow, 0.36),
      n.decals.add(Xt.cone, e, s, r * 0.72, 0.34).rot(o).params(h * 0.9, 0.08).color(Xs.hot, 1.6, 0.85).under(W.shadow, 0.2));
    const c = n.particles.use(Mt.dust).tint(W.sand, Xs.accent);
    for (let d = 0; d < 14; d++) {
      const m = f.next(),
        x = o + h - l * m,
        p = r * f.range(0.25, 0.95);
      c.spawn(
        e + Math.cos(x) * p,
        f.range(0.25, 1.1),
        s + Math.sin(x) * p,
        Math.cos(x) * f.range(2.2, 5.2),
        f.range(0.8, 2.2),
        Math.sin(x) * f.range(2.2, 5.2),
        0.48,
        0.55,
        1.3,
      );
    }
    (n.light(e + i * r * 0.45, s + a * r * 0.45, 1.2, Xs.accent, 5, r * 1.4, 0.28), n.shake(0.14, e, s));
  },
  xDG = (n, t) => {
    const e = t.pos.x,
      s = t.pos.y,
      r = t.radius ?? 2.2,
      i = n.rnd;
    (n.decals.add(Xt.ring, e, s, r, 1.9).params(1, 0.1).color(Xs.accent, 1.5, 0.8).under(W.shadow, 0.3),
      n.decals.add(Xt.zone, e, s, r * 0.85, 1.9).params(10, 0.12).color(W.sand, 1.1, 0.55).under(Xs.dark, 0.28));
    const a = n.particles.use(Mt.dust).tint(W.sand, W.dustDark);
    for (let o = 0; o < 16; o++) {
      const l = i.next() * Math.PI * 2,
        c = i.range(0.2, r * 0.8);
      a.spawn(
        e + Math.cos(l) * c,
        0.2,
        s + Math.sin(l) * c,
        Math.cos(l) * i.range(1.0, 2.6),
        i.range(1.6, 3.2),
        Math.sin(l) * i.range(1.0, 2.6),
        0.75,
        0.55,
        1.4,
      );
    }
  },
  xPO = (n, t) => {
    const e = t.pos.x,
      s = t.pos.y,
      r = t.radius ?? 2.2,
      i = n.rnd;
    (n.decals.add(Xt.ring, e, s, r * 1.2, 0.45).params(1, 0.14).color(Xs.hot, 2.0).under(W.shadow, 0.4),
      n.light(e, s, 1, Xs.accent, 5, r * 2.2, 0.35),
      n.shake(0.18, e, s));
    const a = n.particles.use(Mt.dust).tint(W.sand, Xs.accent);
    for (let o = 0; o < 20; o++) {
      const l = i.next() * Math.PI * 2,
        c = i.range(0.3, r);
      a.spawn(
        e + Math.cos(l) * c,
        0.25,
        s + Math.sin(l) * c,
        Math.cos(l) * i.range(1.8, 4.4),
        i.range(1.4, 3.6),
        Math.sin(l) * i.range(1.8, 4.4),
        0.65,
        0.65,
        1.5,
      );
    }
  },
  xST = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      to = t.to ?? t.targetPos ?? t.pos,
      r = n.rnd,
      a = n.particles.use(Mt.dust).tint(W.sand, Xs.hot),
      m = n.particles.use(Mt.mote).tint(Xs.hot, Xs.accent);
    // 抛沙弧线光带与飞溅沙团
    (n.ribbons.trace($n.energy, s, 1.15, i, to.x, 0.9, to.y, 0.34, Xs.hot, W.sand),
      n.ribbons.trace($n.thin, s, 1.35, i, to.x, 1.05, to.y, 0.3, Xs.accent, W.sand),
      n.decals.add(Xt.ring, s, i, 1.6, 0.32).params(1, 0.16).color(W.sand, 1.8).under(Xs.dark, 0.3),
      n.light(s, i, 1.2, Xs.accent, 5, 6, 0.28));
    for (let o = 0; o < 28; o++) {
      const f = o / 27,
        px = s + (to.x - s) * f,
        pz = i + (to.y - i) * f,
        py = 0.75 + 4 * 1.9 * f * (1 - f);
      a.spawn(
        px + r.signed() * 0.36,
        py + r.signed() * 0.18,
        pz + r.signed() * 0.36,
        (to.x - s) * 0.85 + r.signed() * 1.2,
        r.range(0.6, 2.1),
        (to.y - i) * 0.85 + r.signed() * 1.2,
        0.58,
        r.range(0.45, 0.78),
        1.45,
      );
      if (o % 2 === 0)
        m.spawn(
          px + r.signed() * 0.3,
          py,
          pz + r.signed() * 0.3,
          (to.x - s) * 0.9 + r.signed() * 1.5,
          r.range(0.8, 2.6),
          (to.y - i) * 0.9 + r.signed() * 1.5,
          0.42,
          0.26,
          0.12,
        );
    }
    bo(t, e) && n.shake(0.14, s, i);
  },
  xSB = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      r = t.radius ?? 3.0,
      o = n.rnd;
    (n.decals.add(Xt.ring, s, i, r * 1.15, 0.62).params(1, 0.18).color(Xs.hot, 2.6, 0.95).under(W.shadow, 0.45),
      n.decals.add(Xt.swirl, s, i, r * 1.05, 1.35).params(3, 3.8).color(Xs.accent, 2.0, 0.88).under(Xs.dark, 0.38),
      n.decals.add(Xt.zone, s, i, r * 0.98, 1.65).params(14, 0.12).color(W.sand, 1.85, 0.88).under(W.shadow, 0.36));
    const a = n.particles.use(Mt.dust).tint(W.sand, Xs.hot),
      m = n.particles.use(Mt.mote).tint(Xs.hot, Xs.accent);
    for (let l = 0; l < 36; l++) {
      const c = o.next() * Math.PI * 2,
        d = o.range(0.15, r * 0.95);
      a.spawn(
        s + Math.cos(c) * d,
        o.range(0.25, 1.9),
        i + Math.sin(c) * d,
        Math.cos(c) * o.range(1.8, 5.2),
        o.range(0.9, 3.4),
        Math.sin(c) * o.range(1.8, 5.2),
        1.15,
        o.range(0.65, 1.05),
        2.1,
      );
    }
    for (let l = 0; l < 18; l++) {
      const c = o.next() * Math.PI * 2,
        d = o.range(0.2, r * 0.85);
      m.spawn(
        s + Math.cos(c) * d,
        o.range(0.3, 1.6),
        i + Math.sin(c) * d,
        Math.cos(c) * o.range(2.2, 5.8),
        o.range(1.2, 3.6),
        Math.sin(c) * o.range(2.2, 5.8),
        0.55,
        0.32,
        0.14,
      );
    }
    (n.light(s, i, 1.4, Xs.hot, le.lightMax, r * 2.4, 0.45), n.shake(bo(t, e) ? 0.34 : 0.18, s, i));
  },
  xBM = (n, t) => {
    const e = t.pos.x,
      s = t.pos.y,
      i = n.rnd,
      a = n.particles.use(Mt.dust).tint(W.sand, W.white);
    for (let o = 0; o < 6; o++) {
      const l = i.next() * Math.PI * 2;
      a.spawn(e + Math.cos(l) * 0.35, 1.4, s + Math.sin(l) * 0.35, Math.cos(l) * 1.4, i.range(0.6, 1.2), Math.sin(l) * 1.4, 0.35, 0.32, 0.8);
    }
  },
  xPU = (n, t) => {
    const e = t.pos.x,
      s = t.pos.y,
      i = n.rnd;
    (n.decals.add(Xt.ring, e, s, 2.2, 0.45).params(1, 0.1).color(Xs.glow, 2.0).under(Xs.deep, 0.35),
      n.light(e, s, 2.6, Xs.glow, 6, 7, 0.4));
    const a = n.particles.use(Mt.wisp).tint(Xs.glow, Xs.hot);
    for (let o = 0; o < 14; o++) {
      const l = i.next() * Math.PI * 2;
      a.spawn(e + Math.cos(l) * 0.7, 0.3, s + Math.sin(l) * 0.7, Math.cos(l) * 0.8, i.range(2.6, 4.8), Math.sin(l) * 0.8, 0.55, 0.45, 0.8);
    }
  },
  xSL = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      r = t.radius ?? 3.8,
      o = n.rnd;
    (n.decals.add(Xt.ring, s, i, r, 0.52).params(1, 0.14).color(Xs.glow, 2.2).under(Xs.deep, 0.4),
      n.decals.add(Xt.zone, s, i, r * 0.92, 0.6).params(16, 0.1).color(Xs.hot, 1.5, 0.75).under(Xs.deep, 0.3));
    const a = n.particles.use(Mt.wisp).tint(Xs.glow, W.white);
    for (let l = 0; l < 22; l++) {
      const c = o.next() * Math.PI * 2,
        f = o.range(0.4, r);
      a.spawn(s + Math.cos(c) * f, o.range(0.2, 1.2), i + Math.sin(c) * f, Math.cos(c) * 1.4, o.range(1.2, 2.8), Math.sin(c) * 1.4, 0.65, 0.55, 1.0);
    }
    (n.light(s, i, 1.3, Xs.glow, 7, r * 2.4, 0.42), n.shake(bo(t, e) ? 0.28 : 0.15, s, i));
  },
  xUS = (n, t) => {
    const e = t.pos.x,
      s = t.pos.y,
      i = n.rnd;
    (n.decals.add(Xt.ring, e, s, 2.4, 0.42).params(1, 0.14).color(Xs.accent, 2.2).under(W.shadow, 0.38),
      n.light(e, s, 1.8, Xs.accent, 6, 6, 0.36));
    const a = n.particles.use(Mt.spark).tint(Xs.hot, Xs.accent);
    for (let o = 0; o < 14; o++) {
      const l = i.next() * Math.PI * 2;
      a.spawn(e + Math.cos(l) * 0.8, 0.4, s + Math.sin(l) * 0.8, Math.cos(l) * 1.5, i.range(2.4, 4.6), Math.sin(l) * 1.5, 0.4, 0.16, 0.06);
    }
  },
  xUT = (n, t) => {
    const e = t.pos.x,
      s = t.pos.y,
      to = t.to ?? t.pos,
      i = n.rnd,
      a = n.particles.use(Mt.streak).tint(Xs.hot, Xs.glow);
    for (let o = 0; o < 12; o++) {
      const f = o / 11;
      a.spawn(
        e + (to.x - e) * f,
        1.1 + 4 * 2.2 * f * (1 - f),
        s + (to.y - s) * f,
        (to.x - e) * 0.7,
        i.range(0.4, 1.4),
        (to.y - s) * 0.7,
        0.35,
        0.12,
        0.05,
      );
    }
  },
  xUL = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      r = t.radius ?? 2.6,
      o = n.rnd;
    (n.decals.add(Xt.ring, s, i, r, 0.48).params(1, 0.16).color(Xs.hot, 2.4).under(W.shadow, 0.48),
      n.decals.add(Xt.zone, s, i, r * 0.9, 0.55).params(14, 0.08).color(Xs.accent, 1.8, 0.85).under(W.shadow, 0.36));
    const a = n.particles.use(Mt.dust).tint(W.sand, Xs.accent);
    for (let l = 0; l < 24; l++) {
      const c = o.next() * Math.PI * 2,
        f = o.range(0.3, r);
      a.spawn(s + Math.cos(c) * f, o.range(0.2, 1.1), i + Math.sin(c) * f, Math.cos(c) * o.range(2, 5.2), o.range(1.0, 3.2), Math.sin(c) * o.range(2, 5.2), 0.65, 0.75, 1.7);
    }
    (n.light(s, i, 1.2, Xs.hot, le.lightMax, r * 2.6, 0.44), n.shake(bo(t, e) ? 0.46 : 0.26, s, i));
  },
  xMD = {
    xuesong_basic_cone: xBC,
    xuesong_dig_start: xDG,
    xuesong_pit_open: xPO,
    xuesong_sand_throw: xST,
    xuesong_sand_burst: xSB,
    xuesong_blind_miss: xBM,
    xuesong_pole_up: xPU,
    xuesong_s2_land: xSL,
    xuesong_ult_scoop: xUS,
    xuesong_ult_throw: xUT,
    xuesong_ult_land: xUL,
  },
  St = ws.stone,
  sPH = (n, t) => {
    const e = t.pos.x,
      s = t.pos.y,
      i = n.rnd;
    (n.decals.add(Xt.ring, e, s, 2.0, 0.36).params(1, 0.16).color(St.hot, 2.2).under(W.shadow, 0.35),
      n.light(e, s, 1.2, St.accent, 6, 5.5, 0.28),
      n.shake(0.22, e, s));
    const a = n.particles.use(Mt.spark).tint(St.hot, St.accent);
    for (let o = 0; o < 14; o++) {
      const l = i.next() * Math.PI * 2;
      a.spawn(e, 1.0, s, Math.cos(l) * i.range(2.2, 5.5), i.range(1.0, 3.2), Math.sin(l) * i.range(2.2, 5.5), 0.38, 0.18, 0.06);
    }
  },
  sTD = (n, t) => {
    const e = t.pos.x,
      s = t.pos.y,
      i = n.rnd;
    (n.decals.add(Xt.ring, e, s, 2.8, 0.55).params(1, 0.14).color(St.glow, 2.3).under(St.dark, 0.4),
      n.light(e, s, 1.8, St.glow, 7, 7, 0.42));
    const a = n.particles.use(Mt.wisp).tint(St.hot, St.accent);
    for (let o = 0; o < 18; o++) {
      const l = i.next() * Math.PI * 2;
      a.spawn(e + Math.cos(l) * 0.9, 0.3, s + Math.sin(l) * 0.9, Math.cos(l) * 1.1, i.range(2.2, 4.6), Math.sin(l) * 1.1, 0.6, 0.52, 0.8);
    }
  },
  sTE = (n, t) => {
    const e = t.pos.x,
      s = t.pos.y,
      i = n.rnd;
    (n.decals.add(Xt.ring, e, s, 1.9, 0.42).params(1, 0.15).color(St.accent, 2.0).under(W.shadow, 0.35),
      n.light(e, s, 1.2, St.accent, 5, 5, 0.3));
    const a = n.particles.use(Mt.spark).tint(St.hot, W.rock);
    for (let o = 0; o < 12; o++) {
      const l = i.next() * Math.PI * 2;
      a.spawn(e + Math.cos(l) * 0.6, 0.9, s + Math.sin(l) * 0.6, Math.cos(l) * 2.2, i.range(0.8, 2.4), Math.sin(l) * 2.2, 0.35, 0.14, 0.05);
    }
  },
  sCR = (n, t) => {
    const e = t.pos.x,
      s = t.pos.y,
      i = n.rnd;
    (n.decals.add(Xt.ring, e, s, 2.4, 0.48).params(1, 0.14).color(St.hot, 2.2).under(W.shadow, 0.4),
      n.light(e, s, 1.5, St.hot, 6, 6, 0.35));
    const a = n.particles.use(Mt.dust).tint(St.accent, W.rock);
    for (let o = 0; o < 14; o++) {
      const l = i.next() * Math.PI * 2;
      a.spawn(e + Math.cos(l) * 0.7, 0.5, s + Math.sin(l) * 0.7, Math.cos(l) * 1.6, i.range(1.8, 3.6), Math.sin(l) * 1.6, 0.55, 0.48, 0.9);
    }
  },
  sTH = (n, t) => {
    const e = t.pos.x,
      s = t.pos.y,
      to = t.to ?? t.pos,
      i = n.rnd,
      a = n.particles.use(Mt.dust).tint(W.rock, St.accent);
    for (let o = 0; o < 14; o++) {
      const f = o / 13;
      a.spawn(
        e + (to.x - e) * f,
        0.9 + 4 * 2.1 * f * (1 - f),
        s + (to.y - s) * f,
        (to.x - e) * 0.6,
        i.range(0.4, 1.4),
        (to.y - s) * 0.6,
        0.42,
        0.52,
        1.1,
      );
    }
  },
  sTL = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      r = t.radius ?? 2.6,
      o = n.rnd;
    (n.decals.add(Xt.ring, s, i, r, 0.5).params(1, 0.18).color(St.hot, 2.4).under(W.shadow, 0.46),
      n.decals.add(Xt.scorch, s, i, r * 0.88, 1.2).params(0, 0).color(W.rock, 0.9, 0.72).under(St.dark, 0.55));
    const a = n.particles.use(Mt.dust).tint(W.rock, St.accent);
    for (let l = 0; l < 24; l++) {
      const c = o.next() * Math.PI * 2,
        f = o.range(0.3, r);
      a.spawn(s + Math.cos(c) * f, o.range(0.2, 1.0), i + Math.sin(c) * f, Math.cos(c) * o.range(2.2, 5.6), o.range(1.2, 3.6), Math.sin(c) * o.range(2.2, 5.6), 0.68, 0.76, 1.6);
    }
    (n.light(s, i, 1.2, St.hot, le.lightMax, r * 2.5, 0.42), n.shake(bo(t, e) ? 0.45 : 0.24, s, i));
  },
  sUL = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      r = t.radius ?? 3.4,
      o = n.rnd;
    (n.decals.add(Xt.ring, s, i, r * 1.08, 0.6).params(1, 0.2).color(St.hot, 2.6).under(W.shadow, 0.55),
      n.decals.add(Xt.zone, s, i, r * 0.95, 0.9).params(14, 0.1).color(St.accent, 1.9, 0.85).under(St.dark, 0.45),
      n.decals.add(Xt.scorch, s, i, r * 0.85, 2.2).params(0, 0).color(W.rock, 0.95, 0.8).under(St.dark, 0.65));
    const a = n.particles.use(Mt.dust).tint(W.rock, St.accent);
    for (let l = 0; l < 32; l++) {
      const c = o.next() * Math.PI * 2,
        f = o.range(0.4, r);
      a.spawn(s + Math.cos(c) * f, o.range(0.2, 1.2), i + Math.sin(c) * f, Math.cos(c) * o.range(2.8, 6.8), o.range(1.6, 4.4), Math.sin(c) * o.range(2.8, 6.8), 0.78, 0.9, 1.9);
    }
    (n.light(s, i, 1.5, St.hot, le.lightMax, r * 3, 0.52), n.shake(bo(t, e) ? 0.65 : 0.35, s, i));
  },
  sMD = {
    stone_passive_hit: sPH,
    stone_train_done: sTD,
    stone_tether: sTE,
    stone_corpse_ready: sCR,
    stone_throw: sTH,
    stone_throw_land: sTL,
    stone_ult_land: sUL,
  },
  Sc = ws.scallion,
  scS1 = (n, t, e) => {
    const s = t.from ?? t.pos,
      i = t.to ?? t.pos,
      w = t.width ?? 2.3,
      p = t.passive ? 0.72 : 1,
      o = n.rnd;
    let dx = i.x - s.x,
      dz = i.y - s.y;
    const len = Math.hypot(dx, dz) || 1;
    ((dx /= len), (dz /= len));
    const px = -dz,
      pz = dx;
    (n.ribbons.trace($n.energy, s.x, 0.92, s.y, i.x, 0.92, i.y, 0.24, Sc.hot, Sc.glow),
      n.ribbons.trace($n.thin, s.x + px * 0.45, 0.85, s.y + pz * 0.45, i.x + px * 0.55, 0.85, i.y + pz * 0.55, 0.22, Sc.accent, Sc.deep),
      n.ribbons.trace($n.thin, s.x - px * 0.45, 0.85, s.y - pz * 0.45, i.x - px * 0.55, 0.85, i.y - pz * 0.55, 0.22, Sc.accent, Sc.deep),
      JM(n, s.x, s.y, i.x, i.y, w * 0.55 * p, 0.45, 0.28, Sc.glow, 1.9 * p, 0.82),
      n.decals.add(Xt.ring, i.x, i.y, 1.2 * p, 0.32).params(1, 0.14).color(Sc.hot, 1.8 * p).under(Sc.dark, 0.35));
    const a = n.particles.use(Mt.mote).tint(Sc.hot, Sc.glow);
    for (let l = 0; l < (t.passive ? 10 : 18); l++) {
      const f = o.next(),
        lat = o.signed() * w * 0.42;
      a.spawn(
        s.x + dx * len * f + px * lat,
        o.range(0.35, 1.25),
        s.y + dz * len * f + pz * lat,
        dx * o.range(2.5, 6.2) + px * o.signed() * 1.6,
        o.range(0.5, 2.2),
        dz * o.range(2.5, 6.2) + pz * o.signed() * 1.6,
        0.34,
        o.range(0.18, 0.36),
        0.1,
      );
    }
    (n.light((s.x + i.x) * 0.5, (s.y + i.y) * 0.5, 1.1, Sc.glow, le.lightMax * p, 7, 0.24),
      !t.passive && n.shake(bo(t, e) ? 0.22 : 0.1, i.x, i.y));
  },
  scS2 = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    (n.decals.add(Xt.ring, s, i, 2.5, 0.55).params(1, 0.16).color(Sc.hot, 2.4).under(Sc.dark, 0.4),
      n.decals.add(Xt.swirl, s, i, 2.2, 0.65).params(3, 4.2).color(Sc.glow, 1.9, 0.82).under(Sc.deep, 0.3));
    const a = n.particles.use(Mt.mote).tint(Sc.hot, Sc.accent);
    for (let l = 0; l < 22; l++) {
      const c = o.next() * Math.PI * 2,
        r = o.range(0.3, 1.5);
      a.spawn(s + Math.cos(c) * r, o.range(0.2, 1.4), i + Math.sin(c) * r, Math.cos(c) * o.range(2.2, 4.8), o.range(1.6, 3.8), Math.sin(c) * o.range(2.2, 4.8), 0.52, 0.3, 0.08);
    }
    (n.light(s, i, 1.3, Sc.hot, le.lightMax, 8, 0.36), n.shake(bo(t, e) ? 0.2 : 0.08, s, i));
  },
  scUB = (n, t, e) => {
    const s = t.from ?? t.pos,
      i = t.to ?? t.pos,
      o = n.rnd;
    (n.ribbons.trace($n.energy, s.x, 1.0, s.y, i.x, 1.0, i.y, 0.3, Sc.hot, Sc.glow),
      n.decals.add(Xt.ring, s.x, s.y, 1.6, 0.4).params(1, 0.14).color(Sc.accent, 2.0).under(Sc.dark, 0.35),
      n.decals.add(Xt.ring, i.x, i.y, 2.4, 0.55).params(1, 0.18).color(Sc.hot, 2.6).under(Sc.dark, 0.45));
    const a = n.particles.use(Mt.mote).tint(Sc.hot, Sc.glow);
    for (let l = 0; l < 24; l++) {
      const c = o.next() * Math.PI * 2;
      a.spawn(i.x + Math.cos(c) * 0.5, o.range(0.3, 1.6), i.y + Math.sin(c) * 0.5, Math.cos(c) * o.range(2.5, 5.8), o.range(0.8, 3.2), Math.sin(c) * o.range(2.5, 5.8), 0.46, 0.32, 0.1);
    }
    (n.light(i.x, i.y, 1.4, Sc.hot, le.lightMax, 9, 0.36), n.shake(bo(t, e) ? 0.32 : 0.15, i.x, i.y));
  },
  scBT = (n, t, e) => {
    const s = t.from ?? t.pos,
      i = t.to ?? t.pos,
      w = t.width ?? 2.3,
      o = n.rnd;
    let dx = i.x - s.x,
      dz = i.y - s.y;
    const len = Math.hypot(dx, dz) || 1;
    ((dx /= len), (dz /= len));
    const px = -dz,
      pz = dx;
    // 主绿色气功波激光束（外层绿光 + 内层高亮白绿芯 + 地面焦痕光路）
    (n.ribbons.trace($n.energy, s.x + dx * 0.4, 1.05, s.y + dz * 0.4, i.x, 1.05, i.y, 0.16, Sc.glow, Sc.deep),
      n.ribbons.trace($n.white, s.x + dx * 0.4, 1.08, s.y + dz * 0.4, i.x, 1.08, i.y, 0.14, W.white, Sc.hot),
      n.ribbons.trace($n.thin, s.x + dx * 0.5 + px * 0.55, 1.02, s.y + dz * 0.5 + pz * 0.55, i.x + px * 0.65, 1.02, i.y + pz * 0.65, 0.15, Sc.accent, Sc.glow),
      n.ribbons.trace($n.thin, s.x + dx * 0.5 - px * 0.55, 1.02, s.y + dz * 0.5 - pz * 0.55, i.x - px * 0.65, 1.02, i.y - pz * 0.65, 0.15, Sc.accent, Sc.glow),
      JM(n, s.x + dx * 0.4, s.y + dz * 0.4, i.x, i.y, w * 0.54, 0.24, 0.14, Sc.glow, 2.3, 0.88),
      n.decals.add(Xt.ring, s.x + dx * 0.7, s.y + dz * 0.7, 1.15, 0.18).params(1, 0.2).color(Sc.hot, 2.4).under(Sc.dark, 0.25),
      n.decals.add(Xt.ring, i.x, i.y, 1.5, 0.22).params(1, 0.22).color(Sc.glow, 2.1).under(Sc.dark, 0.35));
    const a = n.particles.use(Mt.mote).tint(Sc.hot, Sc.glow);
    for (let l = 0; l < 12; l++) {
      const f = o.next(),
        lat = o.signed() * w * 0.46;
      a.spawn(
        s.x + dx * len * f + px * lat,
        o.range(0.45, 1.55),
        s.y + dz * len * f + pz * lat,
        dx * o.range(6, 12) + px * o.signed() * 2.2,
        o.range(-0.6, 2.0),
        dz * o.range(6, 12) + pz * o.signed() * 2.2,
        0.24,
        o.range(0.18, 0.36),
        0.08,
      );
    }
    (n.light(s.x + dx * len * 0.45, s.y + dz * len * 0.45, 1.2, Sc.glow, le.lightMax, 11, 0.16),
      bo(t, e) && n.shake(0.12, s.x, s.y));
  },
  scBW = (n, t) => {
    const s = t.from ?? t.pos,
      i = t.to ?? t.pos,
      o = n.rnd;
    let dx = i.x - s.x,
      dz = i.y - s.y;
    const len = Math.hypot(dx, dz) || 1;
    ((dx /= len), (dz /= len));
    const px = -dz,
      pz = dx,
      midX = (s.x + i.x) * 0.5 + px * (o.signed() * 0.42),
      midZ = (s.y + i.y) * 0.5 + pz * (o.signed() * 0.42);
    // 绿葱抽打鞭影：长度完全贴合普攻实际抽打距离，不再出现绿色小箭矢
    (n.ribbons.trace($n.energy, s.x + dx * 0.35, 0.95, s.y + dz * 0.35, midX, 0.98, midZ, 0.15, Sc.hot, Sc.glow),
      n.ribbons.trace($n.energy, midX, 0.98, midZ, i.x, 0.9, i.y, 0.15, Sc.hot, Sc.glow),
      n.ribbons.trace($n.thin, s.x + dx * 0.3, 0.9, s.y + dz * 0.3, i.x, 0.88, i.y, 0.14, W.white, Sc.accent),
      JM(n, s.x + dx * 0.3, s.y + dz * 0.3, i.x, i.y, 0.65, 0.22, 0.14, Sc.glow, 1.45, 0.65));
    const a = n.particles.use(Mt.mote).tint(Sc.hot, Sc.accent);
    for (let l = 0; l < 7; l++) {
      const f = o.range(0.3, 1.0);
      a.spawn(
        s.x + dx * len * f + px * o.signed() * 0.32,
        o.range(0.55, 1.25),
        s.y + dz * len * f + pz * o.signed() * 0.32,
        dx * o.range(1.6, 3.8) + px * o.signed() * 1.8,
        o.range(0.4, 1.6),
        dz * o.range(1.6, 3.8) + pz * o.signed() * 1.8,
        0.24,
        o.range(0.14, 0.26),
        0.08,
      );
    }
  },
  scMD = {
    scallion_basic_whip: scBW,
    scallion_s1_slash: scS1,
    scallion_s2_burst: scS2,
    scallion_ult_blink: scUB,
    scallion_beam_tick: scBT,
  },
  PbC = ws.paperboy,
  pbSP = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      r = t.radius ?? 8.5,
      o = n.rnd;
    bn(n, s, i, r, 0.46, PbC.accent, 1.85, 0.14, 0.32);
    for (let k = 0; k < 2; k++) {
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.42 + k * 0.08)
        .at(s, 0.85 + k * 0.52, i)
        .scale3(0.65, 1, 0.65, r * (0.96 - k * 0.14), 1, r * (0.96 - k * 0.14))
        .rot(k === 0 ? 0.08 : -0.1, o.next() * oe, 0)
        .color(k === 0 ? PbC.accent : PbC.glow, 1.95, 0.88)
        .fade(0.05, 0.36)
        .opt(0.48, 2.4)
        .delay(k * 0.06);
    }
    for (let l = 0; l < 8; l++) {
      const c = (l / 8) * oe + o.signed() * 0.22,
        spd = o.range(5.5, 9.2);
      n.glow
        .spawn(qe.talisman, sn.solid, o.range(0.38, 0.56))
        .at(s + Math.cos(c) * 0.7, o.range(0.7, 1.45), i + Math.sin(c) * 0.7)
        .vel(Math.cos(c) * spd, o.range(1.2, 2.8), Math.sin(c) * spd, 4.2)
        .scale(0.86, 0.52)
        .rot(o.next() * oe, -c, o.next() * oe)
        .spin(o.signed() * 10, o.signed() * 12, o.signed() * 10)
        .color(PbC.hot, 1.2, 0.96)
        .fade(0.04, 0.4)
        .opt(0.14, 1);
    }
    const a = n.particles.use(Mt.streak).tint(PbC.accent, PbC.glow);
    for (let l = 0; l < 14; l++) {
      const c = o.next() * oe;
      a.spawn(s + Math.cos(c) * 0.8, o.range(0.75, 1.55), i + Math.sin(c) * 0.8, Math.cos(c) * o.range(8, 13.5), o.range(-0.3, 1.2), Math.sin(c) * o.range(8, 13.5), 0.24, 0.16, 0.04);
    }
    (n.light(s, i, 1.4, PbC.accent, le.lightMax * 0.9, 9.5, 0.28), bo(t, e) && n.shake(0.16, s, i));
  },
  pbCH = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    (bn(n, s, i, 2.35, 0.42, PbC.accent, 1.7, 0.18, 0.3),
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.46)
        .at(s, 0.45, i)
        .vel(0, 2.8, 0, 0)
        .scale3(0.55, 1, 0.55, 1.95, 1, 1.95)
        .color(PbC.hot, 1.8, 0.88)
        .fade(0.06, 0.4)
        .opt(0.45, 2.2));
    for (let l = 0; l < 3; l++) {
      const c = (l / 3) * oe + o.signed() * 0.3;
      n.glow
        .spawn(qe.origamiCrane, sn.solid, 0.56)
        .at(s + Math.cos(c) * 0.65, 0.65 + l * 0.25, i + Math.sin(c) * 0.65)
        .vel(Math.cos(c) * 2.4, 2.4 + l * 0.45, Math.sin(c) * 2.4, -0.4)
        .scale(0.82, 0.42)
        .rot(-0.32, -c + Math.PI * 0.5, 0.24)
        .spin(0, 5.2, 0)
        .color(PbC.hot, 1.24, 0.96)
        .fade(0.06, 0.44)
        .opt(0.14, 1);
    }
    const a = n.particles.use(Mt.shard).tint(PbC.hot, PbC.glow);
    for (let l = 0; l < 14; l++) {
      const c = o.next() * oe;
      a.spawn(s + Math.cos(c) * 0.45, o.range(0.5, 1.4), i + Math.sin(c) * 0.45, Math.cos(c) * o.range(2.2, 5.0), o.range(1.4, 3.4), Math.sin(c) * o.range(2.2, 5.0), 0.44, 0.18, 0.06);
    }
    n.light(s, i, 1.3, PbC.hot, le.lightMax * 0.9, 8, 0.32);
  },
  pbBT = (n, t) => {
    const s = t.from ?? t.pos,
      i = t.to ?? t.pos,
      d = Math.hypot(i.x - s.x, i.y - s.y),
      o = n.rnd,
      redA = 0xdc1e2a,
      redB = 0xff5a52,
      jossC = 0xefe0a8;
    if (d > 0.2) {
      // 持续红线主体由 31-render-10.js 逐帧渲染，这里仅在红线中段轻撒飘落纸钱与微弱朱红流光
      const u = o.range(0.3, 0.7),
        mx = s.x + (i.x - s.x) * u,
        mz = s.y + (i.y - s.y) * u;
      (n.glow
        .spawn(qe.talisman, sn.solid, 0.62)
        .at(mx + o.signed() * 0.22, 1.15 + o.range(-0.12, 0.2), mz + o.signed() * 0.22)
        .vel(o.signed() * 0.65, o.range(0.35, 0.9), o.signed() * 0.65, 1.4)
        .scale(0.56, 0.34)
        .rot(o.range(-0.6, 0.6), o.next() * oe, o.range(-0.5, 0.5))
        .spin(o.signed() * 4.2, o.signed() * 5.6, o.signed() * 3.8)
        .color(jossC, 1.08, 0.92)
        .fade(0.08, 0.42)
        .opt(0.14, 1),
        n.particles.use(Mt.spark).tint(redA, redB).spawn(mx, 1.05, mz, o.signed() * 0.9, 0.75, o.signed() * 0.9, 0.32, 0.1, 0.03));
    } else {
      (n.glow
        .spawn(qe.hoop, sn.hoop, 0.3)
        .at(s.x, 1.05, s.y)
        .scale3(1.45, 1, 1.45, 0.42, 1, 0.42)
        .color(redA, 1.6, 0.88)
        .fade(0.05, 0.35)
        .opt(0.42, 2.0),
        n.glow
          .spawn(qe.talisman, sn.solid, 0.44)
          .at(s.x, 1.38, s.y)
          .vel(o.signed() * 1.1, 1.5, o.signed() * 1.1, 2.2)
          .scale(0.68, 0.4)
          .rot(0.35, o.next() * oe, Math.PI * 0.5)
          .spin(6, 8, 6)
          .color(jossC, 1.12, 0.94)
          .fade(0.06, 0.4)
          .opt(0.14, 1));
    }
  },
  pbCL = (n, t) => {
    const s = t.from ?? t.pos,
      i = t.to ?? t.pos,
      o = n.rnd,
      redA = 0xe0202e,
      redB = 0xff6258,
      jossC = 0xf2e2aa;
    (n.ribbons.trace($n.thin, s.x, 1.12, s.y, i.x, 1.12, i.y, 0.24, redA, redB),
      n.glow
        .spawn(qe.talisman, sn.solid, 0.46)
        .at((s.x + i.x) * 0.5, 1.35, (s.y + i.y) * 0.5)
        .vel(o.signed() * 0.9, 1.1, o.signed() * 0.9, 1.2)
        .scale(0.74, 0.44)
        .rot(0.25, o.next() * oe, Math.PI * 0.45)
        .spin(4.5, 9.5, 5)
        .color(jossC, 1.14, 0.95)
        .fade(0.05, 0.4)
        .opt(0.15, 1),
      n.particles.use(Mt.spark).tint(redA, redB).spawn(i.x, 1.15, i.y, o.signed() * 2.8, 1.8, o.signed() * 2.8, 0.28, 0.14, 0.04));
  },
  pbES = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      to = t.to ?? t.pos,
      r = t.radius ?? 8.5,
      o = n.rnd;
    (n.ribbons.trace($n.bolt, s, 1.15, i, to.x, 1.15, to.y, 0.58, PbC.glow, PbC.accent),
      n.ribbons.trace($n.thin, s, 0.82, i, to.x, 0.82, to.y, 0.28, PbC.hot, PbC.glow),
      bn(n, s, i, r, 0.62, PbC.glow, 2.2, 0.12, 0.42),
      bn(n, to.x, to.y, 2.4, 0.48, PbC.accent, 1.9, 0.18, 0.32),
      n.glow
        .spawn(qe.paperDoll, sn.solid, 0.34)
        .at(s, 0.25, i)
        .vel(0, 1.6, 0, 0)
        .scale(1.18, 2.15)
        .rot(0, o.next() * oe, 0)
        .spin(0, 9.5, 0)
        .color(PbC.hot, 1.45, 0.95)
        .fade(0.04, 0.28)
        .opt(0.32, 1));
    for (let k = 0; k < 2; k++) {
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.52 + k * 0.1)
        .at(s, 0.78 + k * 0.56, i)
        .scale3(0.8, 1, 0.8, r * (0.98 - k * 0.16), 1, r * (0.98 - k * 0.16))
        .rot(k === 0 ? 0.14 : -0.14, k * 1.2, 0)
        .color(k === 0 ? PbC.glow : PbC.accent, 2.1, 0.9)
        .fade(0.05, 0.38)
        .opt(0.48, 2.4)
        .delay(k * 0.05);
    }
    for (let l = 0; l < 14; l++) {
      const c = (l / 14) * oe + o.signed() * 0.22,
        spd = o.range(4.2, 9.6);
      n.glow
        .spawn(qe.talisman, sn.solid, o.range(0.5, 0.78))
        .at(s + Math.cos(c) * o.range(0.3, 1.4), o.range(0.4, 1.6), i + Math.sin(c) * o.range(0.3, 1.4))
        .vel(Math.cos(c) * spd, o.range(2.2, 5.4), Math.sin(c) * spd, 4.8)
        .scale(0.96, 0.55)
        .rot(o.next() * oe, c, o.next() * oe)
        .spin(o.signed() * 11, o.signed() * 14, o.signed() * 11)
        .color(PbC.hot, 1.22, 0.96)
        .fade(0.04, 0.42)
        .opt(0.16, 1);
    }
    const sm = n.particles.use(Mt.smoke).tint(PbC.deep, PbC.dark),
      st = n.particles.use(Mt.streak).tint(PbC.glow, PbC.accent);
    for (let l = 0; l < 16; l++) {
      const c = o.next() * oe;
      (sm.spawn(s + Math.cos(c) * o.range(0.4, 1.8), o.range(0.3, 1.2), i + Math.sin(c) * o.range(0.4, 1.8), Math.cos(c) * o.range(1.6, 4.2), o.range(0.6, 2.0), Math.sin(c) * o.range(1.6, 4.2), 0.72, 0.52, 1.15),
        st.spawn(s + Math.cos(c) * 0.5, o.range(0.5, 1.6), i + Math.sin(c) * 0.5, Math.cos(c) * o.range(7, 12.5), o.range(0.8, 3.2), Math.sin(c) * o.range(7, 12.5), 0.26, 0.16, 0.04));
    }
    (n.light(s, i, 1.6, PbC.glow, le.lightMax * 1.2, r * 2.2, 0.52),
      n.light(to.x, to.y, 1.4, PbC.accent, le.lightMax * 0.95, 9, 0.38),
      n.shake(bo(t, e) ? 0.58 : 0.32, s, i));
  },
  pbGB = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    (bn(n, s, i, 2.45, 0.44, PbC.glow, 2.15, 0.16, 0.38),
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.38)
        .at(s, 1.05, i)
        .scale3(0.42, 1, 0.42, 2.4, 1, 2.4)
        .rot(0.55, o.next() * oe, 0.3)
        .color(PbC.glow, 2.1, 0.92)
        .fade(0.05, 0.34)
        .opt(0.48, 2.4),
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.36)
        .at(s, 1.05, i)
        .scale3(0.4, 1, 0.4, 2.2, 1, 2.2)
        .rot(-0.55, o.next() * oe, -0.3)
        .color(PbC.accent, 1.95, 0.88)
        .fade(0.05, 0.34)
        .opt(0.45, 2.4));
    for (let l = 0; l < 6; l++) {
      const c = (l / 6) * oe + o.signed() * 0.25,
        spd = o.range(3.2, 6.4);
      n.glow
        .spawn(qe.talisman, sn.solid, o.range(0.42, 0.62))
        .at(s, o.range(0.7, 1.4), i)
        .vel(Math.cos(c) * spd, o.range(1.8, 4.0), Math.sin(c) * spd, 4.6)
        .scale(0.84, 0.48)
        .rot(o.next() * oe, c, o.next() * oe)
        .spin(o.signed() * 12, o.signed() * 14, o.signed() * 12)
        .color(PbC.hot, 1.22, 0.96)
        .fade(0.04, 0.4)
        .opt(0.16, 1);
    }
    const sm = n.particles.use(Mt.smoke).tint(PbC.deep, PbC.dark),
      sh = n.particles.use(Mt.shard).tint(PbC.glow, PbC.accent);
    for (let l = 0; l < 12; l++) {
      const c = o.next() * oe;
      (l % 2 === 0 && sm.spawn(s, o.range(0.4, 1.2), i, Math.cos(c) * o.range(1.2, 3.0), o.range(0.8, 2.2), Math.sin(c) * o.range(1.2, 3.0), 0.56, 0.42, 0.92),
        sh.spawn(s, o.range(0.5, 1.4), i, Math.cos(c) * o.range(2.8, 6.2), o.range(1.6, 3.8), Math.sin(c) * o.range(2.8, 6.2), 0.44, 0.2, 0.06));
    }
    (n.light(s, i, 1.4, PbC.glow, le.lightMax, 9, 0.36), n.shake(bo(t, e) ? 0.4 : 0.2, s, i));
  },
  pbER = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    (n.decals.add(Xt.ring, s, i, 2.5, 0.52).params(0.22, 1).color(Lt(0x45e6c8), 1.22, 0.9).under(W.shadow, 0),
      n.glow
        .spawn(qe.paperDoll, sn.solid, 0.28)
        .at(s, 0.28, i)
        .vel(0, 1.4, 0, 0)
        .scale(1.08, 1.85)
        .rot(0, o.next() * oe, 0)
        .spin(0, 8.5, 0)
        .color(PbC.hot, 1.38, 0.94)
        .fade(0.04, 0.24)
        .opt(0.28, 1));
    for (let l = 0; l < 10; l++) {
      const c = (l / 10) * oe + o.signed() * 0.22,
        spd = o.range(3.2, 7.2);
      n.glow
        .spawn(qe.talisman, sn.solid, o.range(0.45, 0.68))
        .at(s + Math.cos(c) * 0.4, o.range(0.4, 1.3), i + Math.sin(c) * 0.4)
        .vel(Math.cos(c) * spd, o.range(1.8, 4.2), Math.sin(c) * spd, 4.6)
        .scale(0.86, 0.48)
        .rot(o.next() * oe, c, o.next() * oe)
        .spin(o.signed() * 10, o.signed() * 12, o.signed() * 10)
        .color(PbC.hot, 1.2, 0.95)
        .fade(0.04, 0.38)
        .opt(0.16, 1);
    }
    const sp = n.particles.use(Mt.spark).tint(0x88f5e0, PbC.hot);
    for (let l = 0; l < 12; l++) {
      const c = o.next() * oe;
      sp.spawn(s + Math.cos(c) * 0.4, o.range(0.4, 1.4), i + Math.sin(c) * 0.4, Math.cos(c) * o.range(2.2, 5.2), o.range(1.4, 3.4), Math.sin(c) * o.range(2.2, 5.2), 0.42, 0.18, 0.04);
    }
    (n.light(s, i, 1.5, 0x6bf5dc, le.lightMax * 0.9, 8.5, 0.4), bo(t, e) && n.shake(0.22, s, i));
  },
  pbSI = (n, t) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    const sm = n.particles.use(Mt.smoke).tint(PbC.hot, PbC.accent),
      sh = n.particles.use(Mt.shard).tint(PbC.accent, PbC.hot);
    for (let l = 0; l < 7; l++) {
      const c = o.next() * oe;
      (l < 4 && sm.spawn(s + Math.cos(c) * 0.25, o.range(1.0, 1.6), i + Math.sin(c) * 0.25, Math.cos(c) * o.range(1.2, 2.8), o.range(1.2, 2.6), Math.sin(c) * o.range(1.2, 2.8), 0.42, 0.26, 0.52),
        sh.spawn(s + Math.cos(c) * 0.2, o.range(1.0, 1.5), i + Math.sin(c) * 0.2, Math.cos(c) * o.range(2.4, 5.0), o.range(1.6, 3.4), Math.sin(c) * o.range(2.4, 5.0), 0.36, 0.16, 0.05));
    }
  },
  pbMD = {
    paperboy_suona_pulse: pbSP,
    paperboy_suona_interrupt: pbSI,
    paperboy_crane_hit: pbCH,
    paperboy_bind_tick: pbBT,
    paperboy_curse_link: pbCL,
    paperboy_effigy_shatter: pbES,
    paperboy_effigy_revive: pbER,
    paperboy_gloom_burst: pbGB,
  },
  MgC = ws.maggot,
  mgFT = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, 2.1, 0.55).params(1, 0.16).color(MgC.glow, 1.9).under(MgC.dark, 0.45);
    const a = n.particles.use(Mt.puff).tint(MgC.glow, MgC.deep);
    for (let l = 0; l < 18; l++) {
      const c = o.next() * Math.PI * 2;
      a.spawn(s + Math.cos(c) * 0.35, o.range(0.4, 1.1), i + Math.sin(c) * 0.35, Math.cos(c) * o.range(1.6, 4.4), o.range(0.8, 2.4), Math.sin(c) * o.range(1.6, 4.4), 0.62, 0.38, 0.14);
    }
    (n.light(s, i, 1.1, MgC.glow, le.lightMax * 0.7, 7, 0.32), bo(t, e) && n.shake(0.12, s, i));
  },
  mgST = (n, t) => {
    const s = t.pos.x,
      i = t.pos.y,
      dx = t.dir?.x ?? 1,
      dz = t.dir?.y ?? 0,
      len = t.range ?? 8.5,
      o = n.rnd;
    const px = -dz,
      pz = dx,
      a = n.particles.use(Mt.debris).tint(MgBrownC.hot, MgBrownC.deep);
    for (let l = 0; l < 16; l++) {
      const spread = o.signed() * 0.32,
        vx = (dx + px * spread) * o.range(10, 19),
        vz = (dz + pz * spread) * o.range(10, 19);
      a.spawn(s + dx * 0.65, o.range(0.55, 1.05), i + dz * 0.65, vx, o.range(0.5, 2.2), vz, 0.34, o.range(0.14, 0.24), 0.08);
    }
    n.decals
      .add(Xt.cone, s, i, len, 0.22)
      .rot(Math.atan2(dz, dx), 0.28)
      .params(0.12, 0)
      .color(MgBrownC.deep, 0.95, 0.44)
      .under(MgC.dark, 0.22);
  },
  mgPM = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      tier = t.tier ?? 2,
      o = n.rnd,
      isGold = tier >= 3;
    (n.decals.add(Xt.ring, s, i, isGold ? 3.4 : 2.2, 0.56).params(1, 0.16).color(isGold ? MgC.hot : MgBrownC.hot, isGold ? 2.5 : 1.5).under(MgC.dark, 0.4),
      n.light(s, i, 1.4, isGold ? MgC.hot : MgC.glow, le.lightMax * (isGold ? 1.15 : 0.65), isGold ? 11 : 6, 0.38));
    const a = n.particles.use(isGold ? Mt.star : Mt.debris).tint(isGold ? MgC.hot : MgBrownC.hot, isGold ? MgC.accent : MgBrownC.deep);
    for (let l = 0; l < (isGold ? 28 : 16); l++) {
      const c = o.next() * Math.PI * 2;
      a.spawn(s, o.range(0.45, 1.5), i, Math.cos(c) * o.range(2.2, 6.2), o.range(1.6, 4.5), Math.sin(c) * o.range(2.2, 6.2), 0.58, isGold ? 0.32 : 0.22, 0.1);
    }
    isGold && n.shake(bo(t, e) ? 0.34 : 0.16, s, i);
  },
  mgVC = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      r = t.radius ?? 13,
      o = n.rnd,
      sources = t.sources ?? [];
    (n.decals.add(Xt.ring, s, i, r, 0.62).params(1, 0.08).color(MgC.accent, 1.85).under(MgC.dark, 0.3),
      n.decals.add(Xt.swirl, s, i, 3.6, 0.68).params(4, -5.2).color(MgC.hot, 2.0, 0.78).under(MgC.deep, 0.35));
    for (let k = 0; k < sources.length; k++) {
      const src = sources[k];
      n.ribbons.trace($n.thin, src.x, 0.65, src.y, s, 0.8, i, 0.42, MgC.hot, MgBrownC.hot);
    }
    const a = n.particles.use(Mt.mote).tint(MgC.hot, MgBrownC.hot);
    for (let l = 0; l < 24; l++) {
      const c = o.next() * Math.PI * 2,
        d = o.range(2.5, Math.min(r, 9));
      a.spawn(s + Math.cos(c) * d, o.range(0.4, 1.5), i + Math.sin(c) * d, -Math.cos(c) * o.range(6, 12), o.range(0.2, 1.4), -Math.sin(c) * o.range(6, 12), 0.44, 0.24, 0.08);
    }
    (n.light(s, i, 1.3, MgC.hot, le.lightMax * 0.85, 9, 0.38), bo(t, e) && n.shake(0.22, s, i));
  },
  mgUL = (n, t) => {
    const s = t.from ?? t.pos,
      i = t.to ?? t.pos,
      dur = 0.62,
      p = n.particles.use(Mt.debris).tint(MgBrownC.hot, MgBrownC.deep);
    n.decals.add(Xt.ring, s.x, s.y, 1.4, 0.32).params(1, 0.16).color(MgBrownC.hot, 1.4).under(MgC.dark, 0.28);
    for (let k = 0; k <= 12; k++) {
      const u = k / 12,
        px = s.x + (i.x - s.x) * u,
        pz = s.y + (i.y - s.y) * u,
        py = 0.7 + 4 * 5.2 * u * (1 - u);
      p.spawn(px, py, pz, (i.x - s.x) * 0.15, 0.4, (i.y - s.y) * 0.15, 0.18, k === 12 ? 0.36 : 0.28, 0.14, u * dur);
    }
  },
  mgUS = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      r = t.radius ?? 2.6,
      o = n.rnd;
    (n.decals.add(Xt.ring, s, i, r, 0.54).params(1, 0.16).color(MgBrownC.hot, 1.9).under(MgC.dark, 0.48),
      n.decals.add(Xt.scorch, s, i, r * 0.9, 0.9).params(0, 0).color(MgBrownC.deep, 1.15, 0.85).under(MgC.dark, 0.6));
    const a = n.particles.use(Mt.debris).tint(MgBrownC.hot, MgBrownC.deep);
    for (let l = 0; l < 26; l++) {
      const c = o.next() * Math.PI * 2;
      a.spawn(s, o.range(0.3, 1.1), i, Math.cos(c) * o.range(2.2, 6.8), o.range(1.6, 4.8), Math.sin(c) * o.range(2.2, 6.8), 0.52, 0.24, 0.1);
    }
    (n.light(s, i, 1.2, MgC.accent, le.lightMax * 0.8, 7, 0.32), n.shake(bo(t, e) ? 0.34 : 0.18, s, i));
  },
  mgOH = (n, t) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd,
      a = n.particles.use(Mt.debris).tint(MgBrownC.hot, MgBrownC.deep);
    for (let l = 0; l < 6; l++) {
      const c = o.next() * Math.PI * 2;
      a.spawn(s, o.range(0.45, 1.1), i, Math.cos(c) * o.range(1.4, 3.4), o.range(0.8, 2.2), Math.sin(c) * o.range(1.4, 3.4), 0.3, 0.16, 0.06);
    }
  },
  mgOHG = (n, t) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, 1.15, 0.28).params(1, 0.18).color(MgGoldC.hot, 2.2).under(MgGoldC.deep, 0.35);
    const a = n.particles.use(Mt.star).tint(MgGoldC.hot, MgGoldC.glow);
    for (let l = 0; l < 10; l++) {
      const c = o.next() * Math.PI * 2;
      a.spawn(s, o.range(0.5, 1.3), i, Math.cos(c) * o.range(1.8, 4.4), o.range(1.0, 2.8), Math.sin(c) * o.range(1.8, 4.4), 0.38, 0.24, 0.08);
    }
  },
  MgBrownC = {
    glow: Lt(0x6b3e1b),
    hot: Lt(0x8e5628),
    deep: Lt(0x361c09),
    accent: Lt(0x9a6434),
    tail: Lt(0x5d3516),
    tail2: Lt(0x2b1607),
  },
  MgGoldC = {
    glow: Lt(0xf6c93b),
    hot: Lt(0xfff4a8),
    deep: Lt(0x9e6608),
    accent: Lt(0xffdc5c),
    tail: Lt(0xf6c93b),
    tail2: Lt(0xb8780c),
  },
  mgMD = {
    maggot_fart: mgFT,
    maggot_spray_tick: mgST,
    maggot_poop_merge: mgPM,
    maggot_vacuum: mgVC,
    maggot_ult_launch: mgUL,
    maggot_ult_splat: mgUS,
    maggot_onhit: mgOH,
    maggot_onhit_gold: mgOHG,
  },
  HmC = ws.horseman,
  hmCR = (n, t) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, 2.2, 0.4).params(1, 0.16).color(HmC.hot, 2.2).under(HmC.deep, 0.4);
    const a = n.particles.use(Mt.spark).tint(HmC.hot, HmC.accent);
    for (let l = 0; l < 16; l++) {
      const c = o.next() * Math.PI * 2;
      a.spawn(s + Math.cos(c) * 0.6, o.range(0.3, 1.1), i + Math.sin(c) * 0.6, Math.cos(c) * o.range(1.8, 4.2), o.range(1.4, 3.4), Math.sin(c) * o.range(1.8, 4.2), 0.42, 0.18, 0.06);
    }
    n.light(s, i, 1.2, HmC.glow, le.lightMax * 0.6, 5.5, 0.28);
  },
  hmCD = (n, t) => {
    const s = t.from ?? t.pos,
      i = t.to ?? t.pos,
      o = n.rnd;
    const dx = i.x - s.x,
      dy = i.y - s.y,
      dist = Math.hypot(dx, dy) || 1,
      nx = dx / dist,
      ny = dy / dist,
      px = -ny,
      py = nx;
    (n.ribbons.trace($n.energy, s.x, 0.92, s.y, i.x, 0.92, i.y, 0.42, HmC.hot, HmC.accent),
      n.ribbons.trace($n.thin, s.x + px * 0.55, 0.72, s.y + py * 0.55, i.x + px * 0.55, 0.72, i.y + py * 0.55, 0.36, W.goldHot, HmC.glow),
      n.ribbons.trace($n.thin, s.x - px * 0.55, 0.72, s.y - py * 0.55, i.x - px * 0.55, 0.72, i.y - py * 0.55, 0.36, W.goldHot, HmC.glow),
      n.decals.add(Xt.ring, s.x, s.y, 1.9, 0.36).params(1, 0.2).color(HmC.hot, 2.4).under(HmC.deep, 0.4));
    const d = n.particles.use(Mt.dust).tint(W.sand, HmC.accent),
      sp = n.particles.use(Mt.spark).tint(W.goldHot, HmC.hot);
    for (let l = 0; l < 18; l++) {
      const u = o.next();
      d.spawn(s.x + dx * u + o.signed() * 0.45, o.range(0.15, 0.75), s.y + dy * u + o.signed() * 0.45, -nx * o.range(1.6, 4.2), o.range(0.8, 2.2), -ny * o.range(1.6, 4.2), 0.46, 0.32, 0.65);
      sp.spawn(s.x + dx * u + o.signed() * 0.55, o.range(0.45, 1.5), s.y + dy * u + o.signed() * 0.55, -nx * o.range(2.2, 5.5), o.range(0.5, 1.8), -ny * o.range(2.2, 5.5), 0.38, 0.2, 0.06);
    }
    n.light(s.x + dx * 0.5, s.y + dy * 0.5, 1.3, HmC.hot, le.lightMax * 0.75, 7.5, 0.32);
  },
  hmCH = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    (n.decals.add(Xt.ring, s, i, 2.8, 0.42).params(1, 0.2).color(HmC.hot, 2.6).under(HmC.deep, 0.48),
      n.decals.add(Xt.scorch, s, i, 1.9, 0.75).params(0, 0).color(HmC.dark, 1.2, 0.8).under(W.dustDark, 0.5));
    const a = n.particles.use(Mt.star).tint(HmC.hot, HmC.accent),
      b = n.particles.use(Mt.dust).tint(W.sand, HmC.deep);
    for (let l = 0; l < 22; l++) {
      const c = o.next() * Math.PI * 2;
      a.spawn(s, o.range(0.4, 1.3), i, Math.cos(c) * o.range(2.6, 7.2), o.range(1.6, 4.6), Math.sin(c) * o.range(2.6, 7.2), 0.44, 0.26, 0.08);
      b.spawn(s, 0.2, i, Math.cos(c) * o.range(2.0, 5.4), o.range(0.9, 2.6), Math.sin(c) * o.range(2.0, 5.4), 0.52, 0.34, 0.72);
    }
    (n.light(s, i, 1.2, HmC.hot, le.lightMax * 0.85, 7, 0.3), n.shake(bo(t, e) ? 0.36 : 0.2, s, i));
  },
  hmKB = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      dir = t.dir ?? { x: 1, y: 0 },
      dl = Math.hypot(dir.x, dir.y) || 1,
      nx = dir.x / dl,
      ny = dir.y / dl,
      px = -ny,
      py = nx,
      rad = t.range ?? 4.8,
      wid = t.width ?? 2.3,
      pow = t.power ?? 1,
      yaw = Math.atan2(ny, nx),
      halfL = rad * 0.5,
      o = n.rnd;
    (n.decals
      .add(Xt.rect, s + nx * halfL, i + ny * halfL, halfL, 0.48)
      .rot(yaw, Math.max(0.28, (wid * 0.5) / Math.max(0.5, halfL)))
      .color(pow >= 0.98 ? W.goldHot : HmC.hot, 2.3 + pow * 0.9, 0.92)
      .under(HmC.deep, 0.55),
      n.decals
        .add(Xt.ring, s + nx * rad * 0.85, i + ny * rad * 0.85, 1.5 + pow * 1.1, 0.44)
        .params(1, 0.2)
        .color(pow >= 0.98 ? W.goldHot : HmC.accent, 2.5)
        .under(HmC.dark, 0.45),
      n.ribbons.trace($n.energy, s, 0.72, i, s + nx * rad, 0.72, i + ny * rad, 0.3, pow >= 0.98 ? W.goldHot : HmC.hot, HmC.accent),
      n.ribbons.trace($n.thin, s + px * 0.55, 0.65, i + py * 0.55, s + nx * rad + px * 0.55, 0.65, i + ny * rad + py * 0.55, 0.26, HmC.accent, W.sand),
      n.ribbons.trace($n.thin, s - px * 0.55, 0.65, i - py * 0.55, s + nx * rad - px * 0.55, 0.65, i + ny * rad - py * 0.55, 0.26, HmC.accent, W.sand));
    const sp = n.particles.use(Mt.star).tint(pow >= 0.98 ? W.goldHot : HmC.hot, HmC.accent),
      du = n.particles.use(Mt.dust).tint(W.sand, W.dustDark);
    const cnt = Math.round(22 + pow * 24);
    for (let l = 0; l < cnt; l++) {
      const dist = o.range(0.4, rad),
        lat = o.signed() * (wid * 0.48),
        spd = o.range(4.5, 11.5 + pow * 5.0),
        bx = s + nx * dist + px * lat,
        bz = i + ny * dist + py * lat;
      sp.spawn(bx, o.range(0.35, 1.15), bz, nx * spd + o.signed() * 1.4, o.range(1.2, 3.8), ny * spd + o.signed() * 1.4, 0.42, 0.22 + pow * 0.12, 0.08);
      du.spawn(bx, 0.2, bz, nx * spd * 0.65 + px * o.signed() * 2.2, o.range(0.8, 2.8), ny * spd * 0.65 + py * o.signed() * 2.2, 0.55, 0.36, 0.75);
    }
    (n.light(s + nx * halfL, i + ny * halfL, 1.2, pow >= 0.98 ? W.goldHot : HmC.hot, le.lightMax * (0.7 + pow * 0.4), 7.5 + rad * 0.4, 0.34),
      n.shake(bo(t, e) ? 0.32 + pow * 0.28 : 0.18, s, i));
  },
  hmNG = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      r = t.radius ?? 5.4,
      o = n.rnd;
    (n.decals.add(Xt.ring, s, i, r, 0.55).params(1, 0.14).color(HmC.glow, 2.3).under(HmC.deep, 0.45),
      n.decals.add(Xt.swirl, s, i, r * 0.92, 0.65).params(3, 2.2).color(HmC.accent, 1.6, 0.72).under(HmC.dark, 0.35));
    const a = n.particles.use(Mt.mote).tint(HmC.hot, HmC.accent);
    for (let l = 0; l < 28; l++) {
      const c = o.next() * Math.PI * 2,
        spd = o.range(3.5, 8.2);
      a.spawn(s + Math.cos(c) * 0.5, o.range(0.7, 1.8), i + Math.sin(c) * 0.5, Math.cos(c) * spd, o.range(0.5, 2.2), Math.sin(c) * spd, 0.54, 0.22, 0.08);
    }
    (n.light(s, i, 1.5, HmC.glow, le.lightMax * 0.75, 8, 0.34), n.shake(bo(t, e) ? 0.24 : 0.12, s, i));
  },
  hmTS = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      r = t.radius ?? 3.2,
      o = n.rnd;
    (n.decals.add(Xt.ring, s, i, r, 0.48).params(1, 0.18).color(HmC.hot, 2.6).under(HmC.accent, 0.5),
      n.decals.add(Xt.swirl, s, i, r * 0.85, 0.52).params(4, -3).color(HmC.glow, 1.8, 0.75).under(HmC.deep, 0.35));
    const a = n.particles.use(Mt.spark).tint(HmC.hot, HmC.accent);
    for (let l = 0; l < 24; l++) {
      const c = o.next() * Math.PI * 2;
      a.spawn(s + Math.cos(c) * 0.7, o.range(0.2, 1.2), i + Math.sin(c) * 0.7, Math.cos(c) * o.range(2.2, 6.2), o.range(2.2, 5.2), Math.sin(c) * o.range(2.2, 6.2), 0.5, 0.24, 0.07);
    }
    (n.light(s, i, 1.2, HmC.hot, le.lightMax * 0.85, 7, 0.34), n.shake(bo(t, e) ? 0.28 : 0.14, s, i));
  },
  hmTP = (n, t) => {
    const s = t.pos.x,
      i = t.pos.y,
      big = !!t.big,
      o = n.rnd,
      d = n.particles.use(Mt.dust).tint(big ? HmC.accent : W.sand, W.dustDark);
    for (let l = 0; l < (big ? 7 : 4); l++) {
      const c = o.next() * Math.PI * 2;
      d.spawn(s + Math.cos(c) * 0.35, 0.14, i + Math.sin(c) * 0.35, Math.cos(c) * o.range(0.9, 2.5), o.range(0.6, 1.9), Math.sin(c) * o.range(0.9, 2.5), 0.38, big ? 0.28 : 0.2, 0.65);
    }
    big && n.particles.use(Mt.spark).tint(HmC.hot, HmC.accent).spawn(s, 0.25, i, o.signed() * 1.4, o.range(1.2, 2.6), o.signed() * 1.4, 0.34, 0.18, 0.06);
  },
  hmTR = (n, t) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    (n.decals.add(Xt.ring, s, i, 3.0, 0.55).params(1, 0.16).color(W.goldHot, 2.8).under(HmC.accent, 0.45),
      n.decals.add(Xt.ring, s, i, 1.8, 0.42).params(1, 0.2).color(HmC.hot, 2.4).under(HmC.deep, 0.35));
    const a = n.particles.use(Mt.star).tint(W.goldHot, HmC.hot);
    for (let l = 0; l < 22; l++) {
      const c = o.next() * Math.PI * 2;
      a.spawn(s, o.range(0.5, 1.8), i, Math.cos(c) * o.range(2.2, 5.8), o.range(1.8, 4.4), Math.sin(c) * o.range(2.2, 5.8), 0.55, 0.26, 0.08);
    }
    n.light(s, i, 1.5, W.goldHot, le.lightMax * 0.85, 7, 0.38);
  },
  hmMD = {
    horseman_charge_ready: hmCR,
    horseman_charge_dash: hmCD,
    horseman_charge_hit: hmCH,
    horseman_kick_blast: hmKB,
    horseman_neigh: hmNG,
    horseman_trample_start: hmTS,
    horseman_trample_step: hmTP,
    horseman_trample_reset: hmTR,
  },
  CwC = ws.cow,
  cwST = (n, t) => {
    const s = t.from ?? t.pos,
      i = t.to ?? t.pos,
      o = n.rnd;
    (n.ribbons.trace($n.thin, s.x, 0.85, s.y, i.x, 0.85, i.y, 0.28, CwC.hot, CwC.accent),
      n.decals.add(Xt.ring, s.x, s.y, 1.5, 0.36).params(1, 0.16).color(CwC.glow, 1.9).under(CwC.dark, 0.35),
      n.decals.add(Xt.ring, i.x, i.y, 1.7, 0.4).params(1, 0.16).color(CwC.hot, 2.1).under(CwC.deep, 0.4));
    const d = n.particles.use(Mt.dust).tint(W.sand, CwC.accent);
    for (let l = 0; l < 12; l++) {
      const c = o.next() * Math.PI * 2;
      d.spawn(i.x + Math.cos(c) * 0.3, 0.16, i.y + Math.sin(c) * 0.3, Math.cos(c) * o.range(1.2, 3.4), o.range(0.7, 2.0), Math.sin(c) * o.range(1.2, 3.4), 0.42, 0.26, 0.68);
    }
  },
  cwSD = (n, t) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    (n.decals.add(Xt.ring, s, i, 2.4, 0.48).params(1, 0.18).color(W.goldHot, 2.4).under(CwC.accent, 0.45),
      n.decals.add(Xt.scorch, s, i, 1.5, 0.6).params(0, 0).color(CwC.dark, 1.0, 0.65).under(W.dustDark, 0.4));
    const sp = n.particles.use(Mt.spark).tint(W.goldHot, CwC.hot);
    for (let l = 0; l < 18; l++) {
      const c = o.next() * Math.PI * 2;
      sp.spawn(s + Math.cos(c) * 0.5, o.range(0.3, 1.4), i + Math.sin(c) * 0.5, Math.cos(c) * o.range(1.5, 4.2), o.range(1.8, 4.4), Math.sin(c) * o.range(1.5, 4.2), 0.48, 0.22, 0.06);
    }
    n.light(s, i, 1.4, CwC.hot, le.lightMax * 0.65, 6, 0.3);
  },
  cwFD = (n, t) => {
    const s = t.from ?? t.pos,
      i = t.to ?? t.pos,
      dx = i.x - s.x,
      dy = i.y - s.y,
      dist = Math.hypot(dx, dy) || 1,
      nx = dx / dist,
      ny = dy / dist,
      o = n.rnd;
    (n.ribbons.trace($n.energy, s.x, 1.05, s.y, i.x, 1.05, i.y, 0.4, CwC.hot, CwC.accent),
      n.decals.add(Xt.ring, s.x, s.y, 1.8, 0.36).params(1, 0.2).color(CwC.hot, 2.3).under(CwC.deep, 0.42));
    const d = n.particles.use(Mt.dust).tint(W.sand, CwC.accent),
      sp = n.particles.use(Mt.spark).tint(W.goldHot, CwC.hot);
    for (let l = 0; l < 16; l++) {
      const u = o.next();
      d.spawn(s.x + dx * u + o.signed() * 0.35, o.range(0.2, 0.9), s.y + dy * u + o.signed() * 0.35, -nx * o.range(1.8, 4.5), o.range(0.7, 2.0), -ny * o.range(1.8, 4.5), 0.42, 0.28, 0.68);
      sp.spawn(s.x + dx * u + o.signed() * 0.45, o.range(0.5, 1.6), s.y + dy * u + o.signed() * 0.45, -nx * o.range(2.2, 5.2), o.range(0.6, 1.8), -ny * o.range(2.2, 5.2), 0.36, 0.2, 0.06);
    }
    n.light(s.x + dx * 0.5, s.y + dy * 0.5, 1.4, CwC.hot, le.lightMax * 0.72, 7, 0.3);
  },
  cwFH = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    (n.decals.add(Xt.ring, s, i, 3.0, 0.46).params(1, 0.22).color(W.goldHot, 2.8).under(CwC.deep, 0.5),
      n.decals.add(Xt.hoofStamp, s, i, 2.5, 1.2).rot(o.next() * Math.PI * 2).params(0, 0).color(CwC.hot, 1.8, 0.9).under(CwC.dark, 0.65));
    const st = n.particles.use(Mt.star).tint(W.goldHot, CwC.hot),
      du = n.particles.use(Mt.dust).tint(W.sand, W.rock);
    for (let l = 0; l < 24; l++) {
      const c = o.next() * Math.PI * 2;
      st.spawn(s, o.range(0.4, 1.4), i, Math.cos(c) * o.range(3.2, 8.2), o.range(1.6, 4.8), Math.sin(c) * o.range(3.2, 8.2), 0.46, 0.28, 0.08);
      du.spawn(s, 0.2, i, Math.cos(c) * o.range(2.2, 5.8), o.range(1.0, 3.0), Math.sin(c) * o.range(2.2, 5.8), 0.54, 0.34, 0.76);
    }
    (n.light(s, i, 1.4, W.goldHot, le.lightMax * 0.92, 8, 0.34), n.shake(bo(t, e) ? 0.42 : 0.22, s, i));
  },
  cwUG = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      r = t.radius ?? 4.8,
      o = n.rnd;
    (n.decals.add(Xt.ring, s, i, r, 0.58).params(1, 0.18).color(CwC.hot, 2.8).under(CwC.deep, 0.52),
      n.decals.add(Xt.hoofStamp, s, i, r * 0.78, 1.4).rot(o.next() * Math.PI * 2).params(0, 0).color(CwC.accent, 1.6, 0.85).under(CwC.dark, 0.6));
    const em = n.particles.use(Mt.ember).tint(W.goldHot, CwC.hot);
    for (let l = 0; l < 30; l++) {
      const c = o.next() * Math.PI * 2;
      em.spawn(s + Math.cos(c) * o.range(0.4, 1.8), o.range(0.2, 1.6), i + Math.sin(c) * o.range(0.4, 1.8), Math.cos(c) * o.range(1.8, 5.2), o.range(2.5, 6.2), Math.sin(c) * o.range(1.8, 5.2), 0.62, 0.26, 0.06);
    }
    (n.light(s, i, 1.8, CwC.hot, le.lightMax * 0.95, 9, 0.42), n.shake(bo(t, e) ? 0.38 : 0.2, s, i));
  },
  cwUS = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      r = t.radius ?? 4.8,
      o = n.rnd;
    (n.decals.add(Xt.ring, s, i, r, 0.52).params(1, 0.22).color(W.goldHot, 3.0).under(CwC.deep, 0.58),
      n.decals.add(Xt.hoofStamp, s, i, r * 0.96, 1.9).rot(o.next() * Math.PI * 2).params(0, 0).color(CwC.hot, 2.2, 0.95).under(CwC.dark, 0.75),
      n.decals.add(Xt.scorch, s, i, r * 0.72, 1.5).params(0, 0).color(CwC.dark, 1.3, 0.82).under(W.dustDark, 0.55));
    const du = n.particles.use(Mt.dust).tint(W.rock, W.dustDark),
      st = n.particles.use(Mt.star).tint(W.goldHot, CwC.accent);
    for (let l = 0; l < 34; l++) {
      const c = o.next() * Math.PI * 2,
        rad = o.range(0.4, r * 0.82);
      du.spawn(s + Math.cos(c) * rad, 0.2, i + Math.sin(c) * rad, Math.cos(c) * o.range(2.6, 7.2), o.range(1.4, 4.4), Math.sin(c) * o.range(2.6, 7.2), 0.62, 0.42, 0.85);
      st.spawn(s + Math.cos(c) * rad * 0.7, o.range(0.3, 1.1), i + Math.sin(c) * rad * 0.7, Math.cos(c) * o.range(3.0, 8.0), o.range(2.0, 5.2), Math.sin(c) * o.range(3.0, 8.0), 0.48, 0.28, 0.08);
    }
    (n.light(s, i, 1.6, CwC.hot, le.lightMax, 10, 0.42), n.shake(bo(t, e) ? 0.55 : 0.3, s, i));
  },
  cwMD = {
    cow_stride: cwST,
    cow_squat_done: cwSD,
    cow_flykick_dash: cwFD,
    cow_flykick_hit: cwFH,
    cow_ult_grow: cwUG,
    cow_ult_stomp: cwUS,
  },
  MkC = ws.monkey,
  mkBE = (n, t) => {
    const s = t.pos.x,
      i = t.pos.y,
      gy = Math.max(0, n.ctx.terrain ? n.ctx.terrain.heightAt(s, i) : 0),
      full = !!t.fullHp,
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, full ? 2.4 : 2.0, 0.42).params(1, 0.16).color(full ? MkC.hot : W.heal, 2.2).under(MkC.dark, 0.35);
    const pt = n.particles.use(full ? Mt.spark : Mt.mote).tint(full ? MkC.hot : W.heal, MkC.accent);
    for (let l = 0; l < 16; l++) {
      const c = o.next() * Math.PI * 2;
      pt.spawn(s + Math.cos(c) * 0.4, gy + o.range(0.3, 1.3), i + Math.sin(c) * 0.4, Math.cos(c) * o.range(1.2, 3.6), o.range(1.4, 3.4), Math.sin(c) * o.range(1.2, 3.6), 0.48, 0.24, 0.08);
    }
    n.light(s, i, gy + 1.3, full ? MkC.hot : W.heal, le.lightMax * 0.65, 6, 0.28);
  },
  mkPT = (n, t) => {
    const s = t.from ?? t.pos,
      i = t.to ?? t.pos,
      gy0 = Math.max(0, n.ctx.terrain ? n.ctx.terrain.heightAt(s.x, s.y) : 0),
      gy1 = Math.max(0, n.ctx.terrain ? n.ctx.terrain.heightAt(i.x, i.y) : 0),
      o = n.rnd;
    n.ribbons.trace($n.thin, s.x, gy0 + 1.1, s.y, i.x, gy1 + 0.25, i.y, Math.max(0.24, t.dur || 0.3), MkC.hot, MkC.accent);
    const sp = n.particles.use(Mt.mote).tint(MkC.hot, MkC.accent);
    for (let l = 0; l < 10; l++) {
      const u = o.next();
      sp.spawn(s.x + (i.x - s.x) * u, gy0 + (gy1 - gy0) * u + 0.35 + Math.sin(u * Math.PI) * 1.4, s.y + (i.y - s.y) * u, o.signed() * 0.8, o.range(0.4, 1.2), o.signed() * 0.8, 0.35, 0.22, 0.1);
    }
  },
  mkPS = (n, t) => {
    const s = t.pos.x,
      i = t.pos.y,
      gy = Math.max(0, n.ctx.terrain ? n.ctx.terrain.heightAt(s, i) : 0),
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, 2.2, 0.42).params(1, 0.18).color(MkC.hot, 2.6).under(MkC.deep, 0.42);
    const st = n.particles.use(Mt.star).tint(MkC.hot, MkC.accent);
    for (let l = 0; l < 20; l++) {
      const c = o.next() * Math.PI * 2;
      st.spawn(s, gy + o.range(0.4, 1.5), i, Math.cos(c) * o.range(2.0, 5.4), o.range(2.0, 5.2), Math.sin(c) * o.range(2.0, 5.4), 0.52, 0.26, 0.08);
    }
    n.light(s, i, gy + 1.3, MkC.hot, le.lightMax * 0.72, 6, 0.3);
  },
  mkPM = (n, t) => {
    const s = t.pos.x,
      i = t.pos.y,
      gy = Math.max(0, n.ctx.terrain ? n.ctx.terrain.heightAt(s, i) : 0),
      o = n.rnd;
    const du = n.particles.use(Mt.dust).tint(MkC.accent, W.sand);
    for (let l = 0; l < 12; l++) {
      const c = o.next() * Math.PI * 2;
      du.spawn(s, gy + 0.14, i, Math.cos(c) * o.range(1.0, 2.8), o.range(0.6, 1.7), Math.sin(c) * o.range(1.0, 2.8), 0.38, 0.24, 0.48);
    }
  },
  mkST = (n, t) => {
    const s = t.from ?? t.pos,
      i = t.to ?? t.pos,
      gy0 = Math.max(0, n.ctx.terrain ? n.ctx.terrain.heightAt(s.x, s.y) : 0),
      gy1 = Math.max(0, n.ctx.terrain ? n.ctx.terrain.heightAt(i.x, i.y) : 0),
      dx = i.x - s.x,
      dy = i.y - s.y,
      o = n.rnd;
    n.ribbons.trace($n.energy, s.x, gy0 + 1.15, s.y, i.x, gy1 + 1.05, i.y, Math.max(0.32, (t.dur || 0.3) + 0.14), MkC.hot, MkC.deep);
    const sp = n.particles.use(Mt.spark).tint(W.goldHot, MkC.deep),
      du = n.particles.use(Mt.dust).tint(W.sand, MkC.accent);
    for (let l = 0; l < 18; l++) {
      const u = o.next(),
        gy = gy0 + (gy1 - gy0) * u;
      sp.spawn(s.x + dx * u + o.signed() * 0.35, gy + o.range(0.5, 1.4), s.y + dy * u + o.signed() * 0.35, o.signed() * 2.2, o.range(0.8, 2.6), o.signed() * 2.2, 0.4, 0.22, 0.06);
      du.spawn(s.x + dx * u, gy + 0.16, s.y + dy * u, o.signed() * 1.6, o.range(0.6, 1.8), o.signed() * 1.6, 0.44, 0.28, 0.68);
    }
    n.light(s.x + dx * 0.5, s.y + dy * 0.5, Math.max(gy0, gy1) + 1.4, MkC.hot, le.lightMax * 0.75, 7, 0.3);
  },
  mkPL = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      gy = Math.max(0, n.ctx.terrain ? n.ctx.terrain.heightAt(s, i) : 0),
      r = t.radius ?? 1.45,
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, r * 2.1, 0.52).params(1, 0.22).color(W.goldHot, 2.9).under(MkC.deep, 0.55);
    n.decals.add(Xt.cloudHalo, s, i, r * 1.6, 1.6).params(0, 0).color(MkC.hot, 2.0, 0.92).under(MkC.dark, 0.65);
    const du = n.particles.use(Mt.dust).tint(W.rock, W.sand),
      st = n.particles.use(Mt.star).tint(W.goldHot, MkC.hot);
    for (let l = 0; l < 28; l++) {
      const c = o.next() * Math.PI * 2;
      du.spawn(s + Math.cos(c) * r * 0.5, gy + 0.2, i + Math.sin(c) * r * 0.5, Math.cos(c) * o.range(2.2, 6.2), o.range(1.4, 4.2), Math.sin(c) * o.range(2.2, 6.2), 0.58, 0.38, 0.8);
      st.spawn(s + Math.cos(c) * r * 0.4, gy + o.range(0.4, 2.2), i + Math.sin(c) * r * 0.4, Math.cos(c) * o.range(2.4, 6.8), o.range(2.0, 5.2), Math.sin(c) * o.range(2.4, 6.8), 0.48, 0.26, 0.08);
    }
    (n.light(s, i, gy + 2.0, W.goldHot, le.lightMax, 9, 0.4), n.shake(bo(t, e) ? 0.46 : 0.24, s, i));
  },
  mkUS = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      gy = Math.max(0, n.ctx.terrain ? n.ctx.terrain.heightAt(s, i) : 0),
      r = t.radius ?? 4.2,
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, r, 0.55).params(1, 0.16).color(W.goldHot, 2.8).under(MkC.deep, 0.5);
    const em = n.particles.use(Mt.ember).tint(W.goldHot, MkC.deep);
    for (let l = 0; l < 28; l++) {
      const c = o.next() * Math.PI * 2;
      em.spawn(s + Math.cos(c) * o.range(0.3, 1.5), gy + o.range(0.2, 1.5), i + Math.sin(c) * o.range(0.3, 1.5), Math.cos(c) * o.range(1.8, 5.0), o.range(2.4, 5.8), Math.sin(c) * o.range(1.8, 5.0), 0.6, 0.26, 0.06);
    }
    (n.light(s, i, gy + 1.8, W.goldHot, le.lightMax * 0.95, 9, 0.4), n.shake(bo(t, e) ? 0.32 : 0.16, s, i));
  },
  mkSW = (n, t, e) => {
    const s = t.from ?? t.pos,
      i = t.to ?? t.pos,
      dx = i.x - s.x,
      dy = i.y - s.y,
      dist = Math.hypot(dx, dy) || 1,
      nx = dx / dist,
      ny = dy / dist,
      px = -ny,
      py = nx,
      o = n.rnd;
    n.ribbons.trace($n.energy, s.x, 1.15, s.y, i.x, 1.15, i.y, 0.36, W.goldHot, MkC.deep);
    n.ribbons.trace($n.thin, s.x + px * 0.45, 1.15, s.y + py * 0.45, i.x + px * 0.45, 1.15, i.y + py * 0.45, 0.3, MkC.hot, MkC.accent);
    n.ribbons.trace($n.thin, s.x - px * 0.45, 1.15, s.y - py * 0.45, i.x - px * 0.45, 1.15, i.y - py * 0.45, 0.3, MkC.hot, MkC.accent);
    const sp = n.particles.use(Mt.star).tint(W.goldHot, MkC.deep),
      du = n.particles.use(Mt.dust).tint(W.sand, MkC.accent);
    for (let l = 0; l < 24; l++) {
      const u = o.next(),
        lat = o.signed() * 0.75;
      sp.spawn(s.x + dx * u + px * lat, o.range(0.5, 1.5), s.y + dy * u + py * lat, nx * o.range(2.5, 6.5) + px * o.signed() * 1.5, o.range(0.8, 2.6), ny * o.range(2.5, 6.5) + py * o.signed() * 1.5, 0.42, 0.24, 0.06);
      du.spawn(s.x + dx * u + px * lat, 0.16, s.y + dy * u + py * lat, nx * o.range(1.6, 4.2), o.range(0.6, 1.8), ny * o.range(1.6, 4.2), 0.46, 0.3, 0.7);
    }
    (n.light(s.x + dx * 0.5, s.y + dy * 0.5, 1.4, W.goldHot, le.lightMax * 0.85, 8, 0.32), n.shake(bo(t, e) ? 0.34 : 0.18, s.x, s.y));
  },
  mkGR = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      big = (t.gain ?? 6) >= 6,
      o = n.rnd;
    n.decals
      .add(Xt.ring, s, i, big ? 3.6 : 2.1, big ? 0.65 : 0.42)
      .params(1, big ? 0.22 : 0.14)
      .color(W.goldHot, big ? 3.2 : 2.2)
      .under(MkC.deep, big ? 0.55 : 0.35);
    const st = n.particles.use(Mt.star).tint(W.goldHot, MkC.hot),
      cnt = big ? 32 : 10;
    for (let l = 0; l < cnt; l++) {
      const c = o.next() * Math.PI * 2;
      st.spawn(
        s + Math.cos(c) * 0.45,
        o.range(0.3, big ? 2.2 : 1.5),
        i + Math.sin(c) * 0.45,
        Math.cos(c) * o.range(big ? 2.4 : 1.2, big ? 7.2 : 3.6),
        o.range(big ? 2.6 : 1.6, big ? 6.5 : 3.6),
        Math.sin(c) * o.range(big ? 2.4 : 1.2, big ? 7.2 : 3.6),
        big ? 0.62 : 0.42,
        big ? 0.3 : 0.2,
        0.06,
      );
    }
    (n.light(s, i, big ? 2.0 : 1.4, W.goldHot, le.lightMax * (big ? 1 : 0.55), big ? 10 : 6, big ? 0.45 : 0.24),
      big && n.shake(bo(t, e) ? 0.4 : 0.2, s, i));
  },
  mkMD = {
    monkey_banana_eat: mkBE,
    monkey_peel_throw: mkPT,
    monkey_peel_slip: mkPS,
    monkey_peel_stomp: mkPM,
    monkey_stick_throw: mkST,
    monkey_pillar_slam: mkPL,
    monkey_ult_start: mkUS,
    monkey_ult_sweep: mkSW,
    monkey_stick_grow: mkGR,
  },
  SlC = ws.slime,
  slBN = (n, t) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, 1.85, 0.34).params(1, 0.18).color(SlC.hot, 2.2).under(SlC.deep, 0.35);
    const p = n.particles.use(Mt.mote).tint(SlC.hot, SlC.accent);
    for (let l = 0; l < 12; l++) {
      const a = o.next() * Math.PI * 2;
      p.spawn(s + Math.cos(a) * 0.4, o.range(0.2, 1.0), i + Math.sin(a) * 0.4, Math.cos(a) * o.range(1.6, 4.4), o.range(0.8, 2.4), Math.sin(a) * o.range(1.6, 4.4), 0.38, 0.22, 0.05);
    }
    n.light(s, i, 1.0, SlC.hot, le.lightMax * 0.55, 5.5, 0.22);
  },
  slWL = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, 3.1, 0.5).params(1, 0.22).color(W.goldHot, 3.0).under(SlC.deep, 0.55);
    const st = n.particles.use(Mt.star).tint(W.goldHot, SlC.hot);
    for (let l = 0; l < 24; l++) {
      const a = o.next() * Math.PI * 2;
      st.spawn(s + Math.cos(a) * 0.45, o.range(0.3, 1.4), i + Math.sin(a) * 0.45, Math.cos(a) * o.range(2.2, 6.4), o.range(1.4, 4.2), Math.sin(a) * o.range(2.2, 6.4), 0.46, 0.26, 0.06);
    }
    (n.light(s, i, 1.5, W.goldHot, le.lightMax * 0.95, 8.5, 0.36), n.shake(bo(t, e) ? 0.36 : 0.18, s, i));
  },
  slCL = (n, t) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, 1.9, 0.36).params(1, 0.16).color(SlC.hot, 2.4).under(SlC.deep, 0.4);
    const p = n.particles.use(Mt.mote).tint(SlC.hot, SlC.glow);
    for (let l = 0; l < 14; l++) {
      const a = o.next() * Math.PI * 2;
      p.spawn(s + Math.cos(a) * 0.85, o.range(0.25, 1.1), i + Math.sin(a) * 0.85, -Math.cos(a) * o.range(1.4, 3.2), o.range(0.6, 1.8), -Math.sin(a) * o.range(1.4, 3.2), 0.34, 0.2, 0.05);
    }
    n.light(s, i, 1.1, SlC.hot, le.lightMax * 0.65, 6, 0.25);
  },
  slCT = (n, t) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    const p = n.particles.use(Mt.mote).tint(SlC.hot, SlC.accent);
    for (let l = 0; l < 6; l++) {
      const a = o.next() * Math.PI * 2;
      p.spawn(s + Math.cos(a) * 0.55, o.range(0.3, 1.1), i + Math.sin(a) * 0.55, Math.cos(a) * o.range(0.8, 2.2), o.range(0.8, 2.0), Math.sin(a) * o.range(0.8, 2.2), 0.26, 0.18, 0.04);
    }
  },
  slBL = (n, t, e) => {
    const s = t.from ?? t.pos,
      i = t.to ?? t.pos,
      full = (t.charge ?? 0) >= 0.85,
      o = n.rnd;
    n.ribbons.trace($n.energy, s.x, 0.75, s.y, i.x, 0.75, i.y, 0.34, full ? W.goldHot : SlC.hot, SlC.deep);
    n.decals.add(Xt.ring, s.x, s.y, full ? 2.8 : 2.0, 0.4).params(1, 0.18).color(full ? W.goldHot : SlC.hot, 2.5).under(SlC.deep, 0.45);
    const p = n.particles.use(full ? Mt.star : Mt.mote).tint(W.goldHot, SlC.accent);
    for (let l = 0; l < (full ? 20 : 12); l++) {
      const a = o.next() * Math.PI * 2;
      p.spawn(s.x + Math.cos(a) * 0.5, o.range(0.2, 1.1), s.y + Math.sin(a) * 0.5, Math.cos(a) * o.range(2.0, 5.2), o.range(0.8, 2.8), Math.sin(a) * o.range(2.0, 5.2), 0.4, 0.24, 0.05);
    }
    (n.light(s.x, s.y, 1.3, SlC.hot, le.lightMax * (full ? 0.9 : 0.6), 7.5, 0.3), full && n.shake(bo(t, e) ? 0.3 : 0.15, s.x, s.y));
  },
  slBH = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, 2.4, 0.42).params(1, 0.2).color(W.goldHot, 2.8).under(SlC.deep, 0.5);
    const st = n.particles.use(Mt.star).tint(W.goldHot, SlC.hot);
    for (let l = 0; l < 18; l++) {
      const a = o.next() * Math.PI * 2;
      st.spawn(s + Math.cos(a) * 0.35, o.range(0.3, 1.3), i + Math.sin(a) * 0.35, Math.cos(a) * o.range(2.0, 5.8), o.range(1.6, 4.6), Math.sin(a) * o.range(2.0, 5.8), 0.44, 0.26, 0.06);
    }
    (n.light(s, i, 1.4, W.goldHot, le.lightMax * 0.85, 7.5, 0.32), n.shake(bo(t, e) ? 0.34 : 0.16, s, i));
  },
  slPD = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      r = t.radius ?? 2.95,
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, r * 1.15, 0.56).params(1, 0.2).color(SlC.hot, 2.6).under(SlC.deep, 0.48);
    const p = n.particles.use(Mt.mote).tint(SlC.hot, W.heal);
    for (let l = 0; l < 28; l++) {
      const a = o.next() * Math.PI * 2,
        d = o.range(0.3, r * 0.9);
      p.spawn(s + Math.cos(a) * d, o.range(0.15, 0.9), i + Math.sin(a) * d, Math.cos(a) * o.range(1.0, 3.2), o.range(1.4, 3.8), Math.sin(a) * o.range(1.0, 3.2), 0.55, 0.26, 0.06);
    }
    (n.light(s, i, 1.5, SlC.hot, le.lightMax * 0.9, 9.5, 0.42), n.shake(bo(t, e) ? 0.28 : 0.14, s, i));
  },
  slAB = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      r = t.radius ?? 2.95,
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, r * 1.1, 0.48).params(1, 0.22).color(W.goldHot, 2.9).under(SlC.deep, 0.55);
    const p = n.particles.use(Mt.star).tint(W.goldHot, SlC.hot);
    for (let l = 0; l < 26; l++) {
      const a = o.next() * Math.PI * 2;
      p.spawn(s + Math.cos(a) * r, o.range(0.2, 1.1), i + Math.sin(a) * r, -Math.cos(a) * o.range(4.0, 7.5), o.range(0.6, 2.2), -Math.sin(a) * o.range(4.0, 7.5), 0.42, 0.24, 0.06);
    }
    (n.light(s, i, 1.4, W.goldHot, le.lightMax * 0.9, 9, 0.36), n.shake(bo(t, e) ? 0.36 : 0.18, s, i));
  },
  slMD = {
    slime_bounce: slBN,
    slime_wall_hit: slWL,
    slime_cling_start: slCL,
    slime_cling_tick: slCT,
    slime_ball_launch: slBL,
    slime_ball_hit: slBH,
    slime_puddle_start: slPD,
    slime_absorb_burst: slAB,
  },
  MagC = ws.magnet,
  DlC = ws.doll,
  DlOverheat = Lt(0xff521b),
  DlWood = Lt(0xd48f48),
  DlBrass = Lt(0xf6c445),
  DlCyan = Lt(0x52e5ff),
  magCS = (n, t) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, 2.3, 0.45).params(1, 0.2).color(MagC.hot, 2.5).under(MagC.deep, 0.45);
    const p = n.particles.use(Mt.star).tint(MagC.hot, MagC.accent);
    for (let l = 0; l < 16; l++) {
      const a = o.next() * Math.PI * 2;
      p.spawn(s + Math.cos(a) * 0.4, o.range(0.3, 1.3), i + Math.sin(a) * 0.4, Math.cos(a) * o.range(1.6, 4.5), o.range(1.2, 3.0), Math.sin(a) * o.range(1.6, 4.5), 0.42, 0.22, 0.05);
    }
    n.light(s, i, 1.2, MagC.hot, le.lightMax * 0.75, 7, 0.28);
  },
  magS1H = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, 3.2, 0.48).params(1, 0.24).color(MagC.hot, 3.1).under(MagC.deep, 0.55);
    n.decals.add(Xt.magField, s, i, 2.6, 1.4).params(0, 0).color(MagC.accent, 1.6, 0.88).under(W.ink, 0.7);
    const st = n.particles.use(Mt.star).tint(W.goldHot, MagC.hot);
    for (let l = 0; l < 28; l++) {
      const a = o.next() * Math.PI * 2;
      st.spawn(s + Math.cos(a) * 0.4, o.range(0.3, 1.5), i + Math.sin(a) * 0.4, Math.cos(a) * o.range(2.6, 7.6), o.range(1.8, 5.4), Math.sin(a) * o.range(2.6, 7.6), 0.52, 0.28, 0.06);
    }
    (n.light(s, i, 1.7, MagC.hot, le.lightMax, 9.5, 0.4), n.shake(bo(t, e) ? 0.46 : 0.24, s, i));
  },
  magS1L = (n, t) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, 1.8, 0.3).params(1, 0.16).color(MagC.glow, 2.0).under(MagC.deep, 0.35);
    const p = n.particles.use(Mt.mote).tint(MagC.glow, MagC.accent);
    for (let l = 0; l < 10; l++) {
      const a = o.next() * Math.PI * 2;
      p.spawn(s + Math.cos(a) * 0.3, o.range(0.3, 1.1), i + Math.sin(a) * 0.3, Math.cos(a) * o.range(1.2, 3.4), o.range(0.8, 2.2), Math.sin(a) * o.range(1.2, 3.4), 0.3, 0.18, 0.05);
    }
    n.light(s, i, 1.0, MagC.glow, le.lightMax * 0.5, 5, 0.18);
  },
  magST = (n, t) => {
    const s = t.from ?? t.pos;
    n.decals.add(Xt.ring, s.x, s.y, 1.35, 0.22).params(1, 0.2).color(MagC.glow, 2.3).under(MagC.hot, 0.45);
    n.light(s.x, s.y, 1.15, MagC.glow, le.lightMax * 0.65, 6.2, 0.22);
  },
  magSA = (n, t) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, 1.7, 0.34).params(1, 0.18).color(MagC.hot, 2.3).under(MagC.deep, 0.4);
    const p = n.particles.use(Mt.star).tint(MagC.glow, MagC.hot);
    for (let l = 0; l < 14; l++) {
      const a = o.next() * Math.PI * 2;
      p.spawn(s + Math.cos(a) * 0.5, o.range(0.3, 1.3), i + Math.sin(a) * 0.5, -Math.cos(a) * 1.8, o.range(0.8, 2.2), -Math.sin(a) * 1.8, 0.34, 0.2, 0.05);
    }
    n.light(s, i, 1.1, MagC.glow, le.lightMax * 0.65, 6, 0.24);
  },
  magSR = (n, t) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, 1.8, 0.32).params(1, 0.16).color(MagC.accent, 2.2).under(MagC.glow, 0.4);
    const p = n.particles.use(Mt.mote).tint(MagC.accent, MagC.glow);
    for (let l = 0; l < 12; l++) {
      const a = o.next() * Math.PI * 2;
      p.spawn(s + Math.cos(a) * 0.8, o.range(0.3, 1.2), i + Math.sin(a) * 0.8, -Math.cos(a) * 2.4, o.range(0.8, 2.0), -Math.sin(a) * 2.4, 0.3, 0.18, 0.05);
    }
  },
  magUL = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, 3.8, 0.58).params(1, 0.22).color(MagC.glow, 2.9).under(MagC.deep, 0.55);
    const st = n.particles.use(Mt.star).tint(MagC.accent, MagC.glow);
    for (let l = 0; l < 30; l++) {
      const a = o.next() * Math.PI * 2;
      st.spawn(s + Math.cos(a) * o.range(0.3, 1.8), o.range(0.2, 1.8), i + Math.sin(a) * o.range(0.3, 1.8), Math.cos(a) * o.range(1.2, 4.0), o.range(5.0, 12.0), Math.sin(a) * o.range(1.2, 4.0), 0.58, 0.26, 0.06);
    }
    (n.light(s, i, 2.0, MagC.glow, le.lightMax, 10, 0.44), n.shake(bo(t, e) ? 0.34 : 0.18, s, i));
  },
  magUS = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      r = t.radius ?? 4.4,
      o = n.rnd;
    n.decals.add(Xt.ring, s, i, r * 1.18, 0.62).params(1, 0.26).color(MagC.hot, 3.4).under(MagC.deep, 0.65);
    n.decals.add(Xt.magField, s, i, r * 0.96, 2.4).params(0, 0).color(MagC.accent, 1.9, 0.92).under(W.ink, 0.82);
    const st = n.particles.use(Mt.star).tint(W.goldHot, MagC.hot);
    for (let l = 0; l < 42; l++) {
      const a = o.next() * Math.PI * 2;
      st.spawn(s + Math.cos(a) * o.range(0.2, 1.6), o.range(0.3, 1.8), i + Math.sin(a) * o.range(0.2, 1.6), Math.cos(a) * o.range(3.5, 10.5), o.range(2.2, 7.8), Math.sin(a) * o.range(3.5, 10.5), 0.64, 0.34, 0.07);
    }
    (n.light(s, i, 2.2, W.goldHot, le.lightMax * 1.15, 12, 0.52), n.shake(bo(t, e) ? 0.62 : 0.34, s, i));
  },
  magMD = {
    magnet_corpse_start: magCS,
    magnet_s1_heavy: magS1H,
    magnet_s1_light: magS1L,
    magnet_stick_throw: magST,
    magnet_stick_attach: magSA,
    magnet_stick_recover: magSR,
    magnet_ult_launch: magUL,
    magnet_ult_slam: magUS,
  },
  Ci = ws.yeque,
  Nb = Se.yeque.skills.s1,
  DD = Se.yeque.skills.s2,
  zD = Se.yeque.skills.ult,
  Vg = { max: 8, width: 0.8, unroll: 0.3 },
  ND = Lt(13483912),
  FD = (n, t, e) => {
    const s = t.from ?? t.pos,
      i = t.to ?? t.pos;
    let a = i.x - s.x,
      o = i.y - s.y;
    const r = Math.hypot(a, o) || 0.01;
    ((a /= r), (o /= r));
    const l = r / Nr(Nb, "dashSpeed"),
      c = n.rnd;
    (n.ribbons.trace($n.ink, s.x, 0.95, s.y, i.x, 0.95, i.y, l),
      n.ribbons.trace($n.thin, s.x, 1.05, s.y, i.x, 1.05, i.y, l, Ci.hot, Ci.accent),
      JM(
        n,
        s.x - a * 0.5,
        s.y - o * 0.5,
        i.x + a * 0.7,
        i.y + o * 0.7,
        _x(Nb) * 0.62,
        1.3,
        l / 1.3,
        Ci.hot,
        1.4,
        0.8,
      ),
      Th(n, s.x, 0.7, s.y, 1.1));
    const f = n.n(10),
      d = n.particles.use(Mt.inkDot);
    for (let u = 0; u < f; u++) {
      const m = c.next(),
        x = c.chance(0.5) ? 1 : -1,
        p = c.range(1.5, 4.5),
        g = c.range(0.09, 0.2);
      d.spawn(
        s.x + a * r * m,
        c.range(0.5, 1.2),
        s.y + o * r * m,
        -o * x * p + a * 2,
        c.range(0.5, 2.5),
        a * x * p + o * 2,
        c.range(0.35, 0.55),
        g,
        g * 0.7,
        m * l,
      );
    }
    const h = n.particles.use(Mt.streak).tint(Ci.hot, Ci.accent);
    for (let u = 0; u < 3; u++) {
      const m = c.range(0.1, 0.7),
        x = (u - 1) * 0.55;
      h.spawn(
        s.x + a * r * m - o * x,
        c.range(0.5, 1.5),
        s.y + o * r * m + a * x,
        a * 13,
        0,
        o * 13,
        0.18,
        0.08,
        0.02,
        m * l,
      );
    }
    (n.after(l, () => {
      (n.particles
        .use(Mt.hitFlash)
        .tint(W.white, Ci.hot)
        .spawn(i.x, 1, i.y, 0, 0, 0, le.flashBasic, 0.7, 1.2),
        Sh(n, i.x, 0.8, i.y, 5, 5, a, o, 0.6));
    }),
      t.unitId === e.playerId && n.shake(0.08, s.x, s.y));
  },
  UD = (n, t) => {
    const e = t.dir?.x ?? 1,
      s = t.dir?.y ?? 0,
      i = Math.atan2(s, e),
      a = t.pos.x + e * 0.7,
      o = t.pos.y + s * 0.7,
      r = 1.2,
      l = Nr(DD, "spread"),
      c = n.particles.use(Mt.streak).tint(W.white, Ci.accent);
    for (let f = -1; f <= 1; f++) {
      const d = i + f * l;
      (c.spawn(a, r, o, Math.cos(d) * 22, 0, Math.sin(d) * 22, 0.13, 0.09, 0.02),
        c.spawn(a, r, o, Math.cos(d) * 14, 0, Math.sin(d) * 14, 0.11, 0.07, 0.02, 0.02));
    }
    (n.particles.use(Mt.hitFlash).tint(W.white, Ci.hot).spawn(a, r, o, 0, 0, 0, le.flashBasic, 0.6, 1),
      Sh(n, a, r, o, 7, 7, e, s, l * 1.6),
      Th(n, t.pos.x + e * 0.3, 0.9, t.pos.y + s * 0.3, 0.7, !1));
  },
  OD = (n, t) => {
    const e = t.pos.x,
      s = t.pos.y,
      i = n.rnd;
    let a = 1,
      o = 0,
      r = 3;
    if (
      (n.anchor(t.unitId) && n.a.unit && ((a = Math.cos(n.a.unit.facing)), (o = Math.sin(n.a.unit.facing))),
      n.anchor(t.targetId))
    ) {
      const d = n.a.x - e,
        h = n.a.z - s,
        u = Math.hypot(d, h);
      u > 0.3 && ((a = d / u), (o = h / u), (r = Math.min(Vg.max, u)));
    }
    const l = Nr(zD, "vanish"),
      c = l + 0.45,
      f = r / 2;
    (n.decals
      .add(Xt.scroll, e + a * f, s + o * f, f, c)
      .rot(Math.atan2(o, a), (Vg.width * 0.5 * 1.8) / f)
      .params(Math.min(Vg.unroll, l) / c, i.next() * oe)
      .color(W.ink, 1)
      .under(ND, n.ctx.terrain.inWater(e + a * f, s + o * f) ? 0.42 : 0.52),
      n.glow
        .spawn(qe.cone, sn.vortex, 0.38)
        .at(e, 0.05, s)
        .scale3(0.85, 1.7, 0.85, 0.3, 2.1, 0.3)
        .color(W.ink, 1, 0.95)
        .fade(0.04, 0.35)
        .opt(0, 5, 1)
        .spin(0, 11, 0),
      Th(n, e, 1.1, s, 1.7),
      Th(n, e + i.signed() * 0.3, 0.6, s + i.signed() * 0.3, 1.2, !0, 0.05),
      Sh(n, e, 1, s, 10, 4.5),
      n.decals.add(Xt.scorch, e, s, 1.35, 1.5).color(W.black, 0).under(W.ink, 0.95),
      n.particles.use(Mt.hitFlash).tint(W.white, Ci.hot).spawn(e, 1.1, s, 0, 0, 0, le.flashBasic, 0.6, 1));
  },
  BD = (n, t, e) => {
    const s = t.pos.x,
      i = t.pos.y,
      a = t.from ?? t.pos,
      o = t.to ?? t.pos,
      r = $0(n, t.targetId, 0.5, 1.1),
      l = n.rnd;
    let c = s - o.x,
      f = i - o.y;
    const d = Math.hypot(c, f) || 1;
    ((c /= d), (f /= d));
    const h = Math.atan2(f, c);
    (n.ribbons.trace($n.thin, a.x, 1.05, a.y, o.x, 1.05, o.y, 0.05, W.white, Ci.accent),
      QM(
        n,
        s - c * 1.7,
        r - 0.1,
        i - f * 1.7 + 0.5,
        h,
        2.1,
        0.24,
        Ci.hot,
        W.white,
        1.25,
        -Math.PI / 2 + 0.4,
        !1,
        2.6,
      ));
    const u = n.particles.use(Mt.streak).tint(W.white, Ci.accent);
    (u.spawn(s, r - 0.6, i, c * 1.5, 16, f * 1.5, 0.14, 0.11, 0.03, 0.03),
      u.spawn(s + c * 0.15, r - 0.3, i + f * 0.15, c * 1.5, 11, f * 1.5, 0.12, 0.08, 0.02, 0.05),
      vs(n, s, r, i, 2.1, Ci.hot, Ci.accent, c, f, 9, le.flashBig, 11));
    for (let x = 0; x < 5; x++) {
      const p = h + (x - 2) * 0.62 + l.signed() * 0.18,
        g = l.range(1.1, 1.9) * (x === 2 ? 1.3 : 1);
      JM(
        n,
        s + Math.cos(p) * (0.3 + g),
        i + Math.sin(p) * (0.3 + g),
        s + Math.cos(p) * 0.2,
        i + Math.sin(p) * 0.2,
        l.range(0.55, 0.8),
        1.5,
        0,
      );
    }
    (Th(n, s, r, i, 1.9), Sh(n, s, r, i, 10, 7, c, f, 1.3), Sh(n, s, r, i, 5, 5, c, f, 1, 0.02, W.cinnabar));
    const m = n.particles.use(Mt.silk);
    for (let x = 0; x < n.n(5); x++) {
      const p = l.range(0.16, 0.3);
      m.spawn(
        o.x + l.signed() * 0.6,
        l.range(1.2, 2.2),
        o.y + l.signed() * 0.6,
        l.signed() * 1.4,
        l.range(0.4, 1.8),
        l.signed() * 1.4,
        l.range(0.8, 1.2),
        p,
        p * 0.9,
        l.next() * 0.1,
      );
    }
    (n.decals.add(Xt.scorch, s, i, 1.25, 2.2).color(W.black, 0).under(W.ink, 0.9),
      n.light(s, i, r, Ci.hot, le.lightMax, 8, 0.3),
      n.shake(bo(t, e) ? 0.4 : 0.25, s, i));
  },
  HD = { yeque_s1_dash: FD, yeque_s2_cast: UD, yeque_ult_vanish: OD, yeque_ult_strike: BD },
  ItemC = {
    elecHot: Lt(13957119),
    elecGlow: Lt(3590399),
    elecDeep: Lt(1007272),
    toxHot: Lt(11075440),
    toxGlow: Lt(3463512),
    toxDeep: Lt(1465894),
    fireHot: Lt(16769428),
    fireGlow: Lt(16739108),
    fireDeep: Lt(12067850),
    watHot: Lt(14219007),
    watGlow: Lt(3061999),
    watDeep: Lt(1072284),
    smHot: Lt(16773296),
    smGlow: Lt(16750632),
    smDeep: Lt(12077068),
    armHot: Lt(15265525),
    armGlow: Lt(10466505),
    armDeep: Lt(4938862),
    vmpHot: Lt(16752312),
    vmpGlow: Lt(14695016),
    vmpDeep: Lt(7344172),
    suoHot: Lt(16774338),
    suoGlow: Lt(16760376),
    suoDeep: Lt(10374164),
    bjHot: Lt(14745599),
    bjGlow: Lt(5431551),
    bjDeep: Lt(1735336),
    ccHot: Lt(14217444),
    ccGlow: Lt(5814422),
    ccDeep: Lt(2645064),
  },
  itMD = {
    item_smash_hit(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius ?? 2.6;
      (n.particles.use(Mt.hitFlash).tint(ItemC.smHot, ItemC.smGlow).spawn(s, 0.9, i, 0, 0, 0, 0.16, 1.4, 2.5),
        Lr(n, s, i, 0.4, r, 0.34, ItemC.smGlow, 1.9, 0.9),
        bn(n, s, i, r * 0.95, 0.3, ItemC.smGlow, 1.5, 0.12, 0.3),
        U0(n, s, 0.8, i, 10, 5.5, 7, ItemC.smHot, ItemC.smGlow, 0.28),
        Ni(n, s, 0.18, i, 6, 0.6, 1.8, W.dust, W.dustDark, 0.55),
        n.decals.add(Xt.scorch, s, i, r * 0.65, 1.8).color(W.black, 0).under(W.ink, 0.65),
        n.light(s, i, 1.1, ItemC.smGlow, 5, 7, 0.25),
        n.shake(bo(t, e) ? 0.24 : 0.1, s, i));
    },
    item_cc_proc(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        a = $0(n, t.targetId, 0.5, 1.0);
      (n.particles.use(Mt.hitFlash).tint(ItemC.ccHot, ItemC.ccGlow).spawn(s, a, i, 0, 0, 0, 0.16, 1.2, 2.1),
        Lr(n, s, i, 0.3, 2.2, 0.36, ItemC.ccGlow, 1.6, 0.85),
        n.particles.use(Mt.ringB).tint(ItemC.ccHot, ItemC.ccGlow).spawn(s, a, i, 0, 0, 0, 0.28, 0.5, 2.1),
        U0(n, s, a, i, 8, 4, 5.5, ItemC.ccHot, ItemC.ccGlow, 0.26),
        n.light(s, i, a, ItemC.ccGlow, 4.5, 6, 0.24),
        n.shake(bo(t, e) ? 0.16 : 0.06, s, i));
    },
    item_suona_burst(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        a = $0(n, t.targetId, 0.6, 1.2);
      const rb = n.particles.use(Mt.ringB).tint(ItemC.suoHot, ItemC.suoGlow);
      (rb.spawn(s, a, i, 0, 0, 0, 0.26, 0.5, 2.4),
        rb.spawn(s, a, i, 0, 0, 0, 0.34, 0.35, 3.0, 0.06),
        n.glow
          .spawn(qe.hoop, sn.hoop, 0.34)
          .at(s, a, i)
          .scale(0.35, 2.3)
          .color(ItemC.suoGlow, 2.1, 0.95)
          .fade(0.05, 0.45),
        U0(n, s, a, i, 9, 4.5, 6, ItemC.suoHot, ItemC.suoGlow, 0.26),
        n.light(s, i, a, ItemC.suoGlow, 5, 7, 0.25),
        n.shake(bo(t, e) ? 0.14 : 0.05, s, i));
    },
    item_baijiu_boom(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius ?? 3.2;
      (vs(n, s, 0.95, i, 1.6, ItemC.bjHot, ItemC.bjGlow, 0, 0, 5, 0.18, 4),
        Lr(n, s, i, 0.4, r, 0.38, ItemC.bjGlow, 1.8, 0.9),
        bn(n, s, i, r, 0.32, ItemC.bjGlow, 1.4, 0.1, 0.35),
        U0(n, s, 0.9, i, 12, 5, 7.5, ItemC.bjHot, ItemC.bjGlow, 0.3),
        n.light(s, i, 1.2, ItemC.bjGlow, 5.5, 8, 0.28),
        n.shake(bo(t, e) ? 0.18 : 0.07, s, i));
    },
    item_gas_boom(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius ?? 5;
      (vs(n, s, 1.1, i, 2.3, ItemC.fireHot, ItemC.fireGlow, 0, 0, 6, 0.22, 5),
        Lr(n, s, i, 0.5, r, 0.45, ItemC.fireGlow, 2.2, 0.95),
        bn(n, s, i, r, 0.4, ItemC.fireGlow, 1.7, 0.1, 0.4),
        U0(n, s, 1.0, i, 16, 6, 9, ItemC.fireHot, ItemC.fireGlow, 0.36));
      const fl = n.particles.use(Mt.flame);
      for (let k = 0; k < n.n(12); k++) {
        const a = n.rnd.next() * oe,
          d = n.rnd.range(0.5, r * 0.72);
        fl.spawn(s + Math.cos(a) * d, n.rnd.range(0.2, 1.1), i + Math.sin(a) * d, Math.cos(a) * 2.5, n.rnd.range(1.6, 3.6), Math.sin(a) * 2.5, 0.55, 1.1, 0.4);
      }
      (n.decals.add(Xt.scorch, s, i, r * 0.55, 2.4).color(W.black, 0).under(W.ink, 0.8),
        n.light(s, i, 1.4, ItemC.fireGlow, 7, 10, 0.35),
        n.shake(bo(t, e) ? 0.34 : 0.16, s, i));
    },
    item_hydrant_splash(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius ?? 3.5;
      (Lr(n, s, i, 0.4, r, 0.38, ItemC.watGlow, 1.8, 0.9),
        bn(n, s, i, r, 0.35, ItemC.watGlow, 1.3, 0.1, 0.35),
        U0(n, s, 0.9, i, 14, 5, 8, ItemC.watHot, ItemC.watGlow, 0.34));
      const pf = n.particles.use(Mt.puff).tint(ItemC.watHot, ItemC.watGlow);
      for (let k = 0; k < n.n(8); k++) {
        const a = n.rnd.next() * oe,
          d = n.rnd.range(0.4, r * 0.7);
        pf.spawn(s + Math.cos(a) * d, n.rnd.range(0.3, 1.0), i + Math.sin(a) * d, Math.cos(a) * 3, n.rnd.range(0.8, 2.2), Math.sin(a) * 3, 0.45, 0.42, 0.95);
      }
      (n.light(s, i, 1.1, ItemC.watGlow, 5, 7, 0.26),
        n.shake(bo(t, e) ? 0.15 : 0.06, s, i));
    },
    item_brick_crit(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        a = $0(n, t.targetId, 0.85, 1.6);
      (n.particles.use(Mt.hitFlash).tint(W.white, ItemC.smGlow).spawn(s, a, i, 0, 0, 0, 0.14, 1.1, 1.9),
        U0(n, s, a, i, 8, 4.5, 6.5, W.white, ItemC.smGlow, 0.24),
        n.particles.use(Mt.star).tint(ItemC.smHot, ItemC.smGlow).spawn(s, a + 0.15, i, 0, 1.2, 0, 0.32, 0.45, 0.08),
        n.light(s, i, a, ItemC.smGlow, 4.5, 5.5, 0.2),
        n.shake(bo(t, e) ? 0.14 : 0.05, s, i));
    },
    ward_enoki_plant(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd,
        dur = (t.growSec ?? 3) + 2.5;
      // 脚下留一小坨棕褐便便底印，金针菇从里头慢慢顶出来
      n.decals.add(Xt.scorch, s, i, 1.15, dur).color(MgBrownC.hot, 0.55).under(MgBrownC.deep, 0.82);
      n.decals.add(Xt.ring, s, i, 1.6, 0.55).params(1, 0.14).color(W.goldHot, 1.8).under(MgGoldC.deep, 0.25);
      const poop = n.particles.use(Mt.debris).tint(MgBrownC.hot, MgBrownC.deep);
      for (let k = 0; k < n.n(10); k++) {
        const a = rnd.next() * oe,
          sp = rnd.range(1.2, 3.0);
        poop.spawn(s, rnd.range(0.18, 0.55), i, Math.cos(a) * sp, rnd.range(1.4, 3.2), Math.sin(a) * sp, 0.46, 0.19, 0.06);
      }
      const spk = n.particles.use(Mt.star).tint(W.goldHot, W.white);
      for (let k = 0; k < n.n(8); k++) {
        const a = rnd.next() * oe;
        spk.spawn(s + Math.cos(a) * 0.45, rnd.range(0.25, 0.75), i + Math.sin(a) * 0.45, Math.cos(a) * 0.6, rnd.range(1.6, 3.1), Math.sin(a) * 0.6, 0.68, 0.22, 0.05);
      }
      n.light(s, i, 0.9, W.goldHot, le.lightMax * 0.45, 5.5, 0.42);
    },
    ward_enoki_die(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      n.decals.add(Xt.ring, s, i, 1.4, 0.32).params(1, 0.16).color(W.goldHot, 1.4).under(W.ink, 0.2);
      const puff = n.particles.use(Mt.puff).tint(W.goldHot, W.dust);
      for (let k = 0; k < n.n(8); k++) {
        const a = rnd.next() * oe;
        puff.spawn(s, rnd.range(0.4, 1.3), i, Math.cos(a) * rnd.range(0.8, 2.2), rnd.range(0.9, 2.2), Math.sin(a) * rnd.range(0.8, 2.2), 0.5, 0.34, 0.8);
      }
    },
    flash_egg_throw(n, t) {
      const a = t.from ?? t.pos,
        b = t.to ?? t.pos,
        dur = Math.max(0.15, t.duration ?? 0.25),
        rnd = n.rnd;
      n.ribbons.trace($n.thin, a.x, 1.25, a.y, b.x, 0.85, b.y, dur + 0.14, W.white, W.goldHot);
      const sp = n.particles.use(Mt.star).tint(W.white, W.goldHot);
      for (let k = 0; k < n.n(10); k++) {
        const u = k / 10,
          arc = Math.sin(u * Math.PI) * 1.65;
        sp.spawn(
          a.x + (b.x - a.x) * u + rnd.signed() * 0.15,
          0.95 + arc,
          a.y + (b.y - a.y) * u + rnd.signed() * 0.15,
          rnd.signed() * 0.5,
          rnd.range(0.4, 1.2),
          rnd.signed() * 0.5,
          0.32,
          0.22,
          0.04,
        );
      }
      n.light(a.x, a.y, 1.2, W.white, le.lightMax * 0.45, 5, 0.18);
    },
    flash_egg_burst(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius ?? 5.4,
        rr = t.revealRadius ?? 9;
      (n.particles.use(Mt.hitFlash).tint(W.white, W.goldHot).spawn(s, 1.1, i, 0, 0, 0, 0.24, 2.6, 5.2),
        vs(n, s, 1.0, i, 2.4, W.white, W.goldHot, 0, 0, 7, 0.26, 6),
        Lr(n, s, i, 0.4, rr, 0.42, W.white, 2.6, 0.95),
        bn(n, s, i, r, 0.36, W.goldHot, 2.2, 0.08, 0.35),
        U0(n, s, 1.05, i, 18, 6.5, 11.5, W.white, W.goldHot, 0.38),
        n.light(s, i, 2.2, W.white, le.lightMax * 1.25, rr * 1.6, 0.45),
        n.shake(bo(t, e) ? 0.22 : 0.09, s, i));
    },
  },
  dlMD = {
    doll_assemble(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius ?? 2.1,
        rnd = n.rnd;
      // 落料拼装：黄铜齿轮冲击环 + 飞溅木屑 + 青色发条闪光
      (vs(n, s, 0.72, i, Math.min(1.65, r * 0.58), DlBrass, DlCyan, 0, 0, 5, 0.16, 4),
        Lr(n, s, i, 0.25, r, 0.32, DlBrass, 1.9, 0.92),
        n.glow
          .spawn(qe.hoop, sn.hoop, 0.34)
          .at(s, 0.55, i)
          .scale(0.32, r * 0.88)
          .color(DlCyan, 2.0, 0.9)
          .fade(0.04, 0.42),
        bn(n, s, i, r * 0.9, 0.26, DlBrass, 1.45, 0.08, 0.28),
        U0(n, s, 0.65, i, 12, 4.4, 7.0, DlBrass, DlCyan, 0.28));
      const wood = n.particles.use(Mt.debris).tint(DlWood, DlC.deep);
      for (let k = 0; k < n.n(10); k++) {
        const a = rnd.next() * oe,
          sp = rnd.range(2.4, 5.2);
        wood.spawn(s, rnd.range(0.25, 0.85), i, Math.cos(a) * sp, rnd.range(2.2, 4.8), Math.sin(a) * sp, 0.44, 0.22, 0.08);
      }
      (Ni(n, s, 0.18, i, 6, 0.6, 1.8, W.dust, W.dustDark, 0.42),
        n.light(s, i, 1.0, DlBrass, 4.8, 6.8, 0.22),
        n.shake(bo(t, e) ? 0.14 : 0.05, s, i));
    },
    doll_windup(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius ?? 2.3,
        fr = t.from;
      // 隔空拧紧发条：双层上升铜环 + 扳手发条连线 + 青金超频火星
      if (fr && Math.hypot(s - fr.x, i - fr.y) > 0.6) {
        n.ribbons.trace($n.energy, fr.x, 1.15, fr.y, s, 0.95, i, 0.36, DlCyan, DlBrass);
      }
      (Lr(n, s, i, 0.28, r, 0.36, DlBrass, 2.1, 0.95),
        n.glow
          .spawn(qe.hoop, sn.hoop, 0.36)
          .at(s, 0.5, i)
          .vel(0, 2.8, 0)
          .scale(0.35, r * 0.86)
          .color(DlBrass, 2.2, 0.95)
          .fade(0.05, 0.45),
        n.glow
          .spawn(qe.hoop, sn.hoop, 0.32)
          .at(s, 0.95, i)
          .vel(0, 2.4, 0)
          .scale(0.28, r * 0.68)
          .color(DlCyan, 2.1, 0.92)
          .fade(0.06, 0.42),
        U0(n, s, 0.95, i, 14, 4.2, 6.8, DlBrass, DlCyan, 0.3),
        n.light(s, i, 1.2, DlBrass, 5.4, 7.5, 0.26),
        n.shake(bo(t, e) ? 0.12 : 0.04, s, i));
    },
    doll_antenna_pulse(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius ?? 2.8;
      // 天线脉冲：双圈青色雷达扩散波 + 高频电弧星点
      (Lr(n, s, i, 0.32, r, 0.38, DlCyan, 2.3, 0.95),
        Lr(n, s, i, 0.18, r * 0.68, 0.28, DlBrass, 1.85, 0.9),
        bn(n, s, i, r, 0.34, DlCyan, 1.55, 0.08, 0.35),
        n.particles.use(Mt.ringB).tint(DlCyan, DlBrass).spawn(s, 1.05, i, 0, 0, 0, 0.3, 0.38, r * 0.96),
        U0(n, s, 1.0, i, 12, 4.6, 7.2, DlCyan, DlBrass, 0.28),
        n.light(s, i, 1.2, DlCyan, 5.6, 8.2, 0.24),
        n.shake(bo(t, e) ? 0.1 : 0.04, s, i));
    },
    doll_charge_hit(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        a = $0(n, t.targetId, 0.65, 1.2),
        rnd = n.rnd;
      (n.particles.use(Mt.hitFlash).tint(DlBrass, DlCyan).spawn(s, a, i, 0, 0, 0, 0.14, 0.92, 1.75),
        U0(n, s, a, i, 8, 4.0, 6.4, DlBrass, DlCyan, 0.22));
      const wood = n.particles.use(Mt.debris).tint(DlWood, DlC.deep);
      for (let k = 0; k < n.n(5); k++) {
        wood.spawn(s, a, i, rnd.signed() * 3.4, rnd.range(1.2, 3.2), rnd.signed() * 3.4, 0.34, 0.16, 0.06);
      }
      (n.light(s, i, a, DlBrass, 4, 5.5, 0.18),
        n.shake(bo(t, e) ? 0.1 : 0.04, s, i));
    },
    doll_surround_stun(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        a = $0(n, t.targetId, 0.9, 1.6);
      (vs(n, s, a, i, 1.25, DlBrass, DlCyan, 0, 0, 6, 0.18, 4),
        Lr(n, s, i, 0.3, 2.5, 0.36, DlBrass, 2.35, 0.96),
        n.glow
          .spawn(qe.hoop, sn.hoop, 0.34)
          .at(s, a, i)
          .scale(0.4, 2.2)
          .color(DlCyan, 2.2, 0.95)
          .fade(0.05, 0.4),
        n.particles.use(Mt.ringB).tint(DlBrass, DlCyan).spawn(s, a, i, 0, 0, 0, 0.3, 0.45, 2.35),
        U0(n, s, a, i, 14, 5.0, 7.8, DlBrass, DlCyan, 0.32),
        n.light(s, i, a, DlBrass, 6, 8.2, 0.28),
        n.shake(bo(t, e) ? 0.22 : 0.08, s, i));
    },
    doll_recall_shield(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y;
      (Lr(n, s, i, 0.4, 3.0, 0.38, DlCyan, 2.1, 0.94),
        n.glow
          .spawn(qe.hoop, sn.hoop, 0.38)
          .at(s, 0.78, i)
          .vel(0, 1.5, 0)
          .scale(0.55, 2.45)
          .color(DlCyan, 2.15, 0.92)
          .fade(0.06, 0.45),
        U0(n, s, 0.9, i, 12, 4.2, 6.6, DlCyan, DlBrass, 0.28),
        n.light(s, i, 1.1, DlCyan, 5.2, 7.2, 0.24),
        n.shake(bo(t, e) ? 0.12 : 0.04, s, i));
    },
    doll_mega_fuse(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius ?? 3.4,
        fr = t.from || t.pos;
      if (Math.hypot(s - fr.x, i - fr.y) > 0.4) {
        n.ribbons.trace($n.energy, fr.x, 0.9, fr.y, s, 1.05, i, 0.48, DlBrass, DlCyan);
      }
      (Lr(n, s, i, 0.4, r, 0.36, DlCyan, 2.25, 0.94),
        U0(n, fr.x, 0.9, fr.y, 12, 4.5, 7.2, DlBrass, DlCyan, 0.32),
        n.particles
          .use(Mt.spark)
          .tint(DlBrass, DlCyan)
          .spawn(fr.x, 1.0, fr.y, (s - fr.x) * 3.2, 2.5, (i - fr.y) * 3.2, 0.34, 0.36, 0.1),
        n.light(s, i, 1.2, DlBrass, 6, 9, 0.28),
        n.shake(bo(t, e) ? 0.2 : 0.08, s, i));
    },
    doll_mega_boom(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius ?? 4.6,
        rnd = n.rnd;
      // 发条崩断炸裂：高温橙红火星 + 木料碎块四散 + 双层冲击环 + 焦痕
      (vs(n, s, 1.15, i, 2.35, DlOverheat, DlBrass, 0, 0, 8, 0.24, 5),
        Lr(n, s, i, 0.5, r, 0.48, DlOverheat, 2.6, 0.98),
        Lr(n, s, i, 0.3, r * 0.72, 0.36, DlBrass, 2.3, 0.94),
        n.glow
          .spawn(qe.hoop, sn.hoop, 0.44)
          .at(s, 0.95, i)
          .scale(0.6, r * 0.96)
          .color(DlOverheat, 2.5, 0.96)
          .fade(0.05, 0.45),
        bn(n, s, i, r, 0.42, DlOverheat, 1.85, 0.1, 0.42),
        U0(n, s, 1.1, i, 24, 6.8, 11.0, DlOverheat, DlBrass, 0.42));
      const emb = n.particles.use(Mt.ember).tint(DlOverheat, DlBrass);
      for (let k = 0; k < n.n(18); k++) {
        const a = rnd.next() * oe,
          d = rnd.range(0.3, r * 0.65);
        emb.spawn(s + Math.cos(a) * d, rnd.range(0.3, 1.4), i + Math.sin(a) * d, Math.cos(a) * rnd.range(3.2, 6.8), rnd.range(2.4, 5.6), Math.sin(a) * rnd.range(3.2, 6.8), 0.56, 0.52, 0.14);
      }
      const wood = n.particles.use(Mt.debris).tint(DlWood, DlC.deep);
      for (let k = 0; k < n.n(16); k++) {
        const a = rnd.next() * oe,
          sp = rnd.range(3.6, 7.8);
        wood.spawn(s, rnd.range(0.5, 1.5), i, Math.cos(a) * sp, rnd.range(3.5, 7.2), Math.sin(a) * sp, 0.62, 0.28, 0.1);
      }
      (n.decals.add(Xt.scorch, s, i, r * 0.62, 2.8).color(W.black, 0).under(W.ink, 0.82),
        n.light(s, i, 1.5, DlOverheat, 8, 12, 0.38),
        n.shake(bo(t, e) ? 0.38 : 0.18, s, i));
    },
    doll_scrap_pickup(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        to = t.to || t.pos,
        rnd = n.rnd;
      // 拾取废零件：亮金青色回收丝带吸向本体 + 零件碎光飞入 + 英雄周身充能光环
      if (Math.hypot(to.x - s, to.y - i) > 0.25) {
        n.ribbons.trace($n.thin, s, 0.48, i, to.x, 1.05, to.y, 0.34, DlBrass, DlCyan);
      }
      const spk = n.particles.use(Mt.spark).tint(DlBrass, DlCyan);
      for (let k = 0; k < n.n(7); k++) {
        const vx = (to.x - s) * 3.8 + rnd.signed() * 1.6,
          vz = (to.y - i) * 3.8 + rnd.signed() * 1.6;
        spk.spawn(s + rnd.signed() * 0.25, 0.45 + rnd.range(0, 0.25), i + rnd.signed() * 0.25, vx, rnd.range(1.8, 3.4), vz, 0.3, 0.22, 0.05);
      }
      (n.glow
        .spawn(qe.hoop, sn.hoop, 0.32)
        .at(to.x, 0.72, to.y)
        .vel(0, 2.1, 0)
        .scale(0.42, 1.38)
        .color(DlCyan, 2.15, 0.92)
        .fade(0.04, 0.45),
        Lr(n, to.x, to.y, 0.25, 1.55, 0.28, DlBrass, 2.0, 0.9),
        U0(n, to.x, 0.95, to.y, 8, 3.2, 5.2, DlBrass, DlCyan, 0.24),
        n.light(to.x, to.y, 1.05, DlCyan, 4.6, 6.2, 0.22));
    },
  },
  SkBone = Lt(0xeaf0f8),
  SkCyan = Lt(0x6cf2d6),
  SkFlame = Lt(0xff6b45),
  SkGold = Lt(0xffd857),
  SkDeep = Lt(0x3a4659),
  skMD = {
    skeleton_limb_break(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      const deb = n.particles.use(Mt.debris).tint(SkBone, SkDeep);
      for (let k = 0; k < n.n(8); k++) {
        const a = rnd.next() * oe,
          sp = rnd.range(2.4, 5.4);
        deb.spawn(s + Math.cos(a) * 0.2, 0.75 + rnd.range(0, 0.4), i + Math.sin(a) * 0.2, Math.cos(a) * sp, rnd.range(2.2, 4.8), Math.sin(a) * sp, 0.46, 0.2, 0.06);
      }
      Lr(n, s, i, 0.3, 1.4, 0.26, SkBone, 1.6, 0.75);
      n.light(s, i, 0.8, SkBone, 3.5, 4.5, 0.2);
    },
    skeleton_remnant_land(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius || 1.2;
      Lr(n, s, i, 0.25, r, 0.3, SkCyan, 1.8, 0.85);
      U0(n, s, 0.35, i, 6, 2.2, 4.2, SkBone, SkCyan, 0.24);
      n.light(s, i, 0.55, SkCyan, 3.2, 4.6, 0.22);
    },
    skeleton_pickup(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        from = t.from || t.pos,
        rnd = n.rnd;
      if (Math.hypot(from.x - s, from.y - i) > 0.25) {
        n.ribbons.trace($n.thin, from.x, 0.5, from.y, s, 1.0, i, 0.34, SkBone, SkCyan);
      }
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.34)
        .at(s, 0.72, i)
        .vel(0, 2.4, 0)
        .scale(0.45, 1.55)
        .color(SkCyan, 2.2, 0.92)
        .fade(0.04, 0.48);
      Lr(n, s, i, 0.3, 1.7, 0.3, SkBone, 2.1, 0.9);
      const spk = n.particles.use(Mt.spark).tint(SkBone, SkCyan);
      for (let k = 0; k < n.n(8); k++) {
        const a = rnd.next() * oe;
        spk.spawn(s + Math.cos(a) * 0.4, 0.65, i + Math.sin(a) * 0.4, Math.cos(a) * 2.4, rnd.range(1.6, 3.6), Math.sin(a) * 2.4, 0.32, 0.18, 0.05);
      }
      n.light(s, i, 1.0, SkCyan, 4.8, 6.4, 0.24);
    },
    skeleton_arm_detach(n, t) {
      const s = t.pos.x,
        i = t.pos.y;
      Lr(n, s, i, 0.35, 2.1, 0.32, SkFlame, 2.2, 0.9);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.3)
        .at(s, 1.05, i)
        .vel(0, 1.2, 0)
        .scale(0.5, 1.85)
        .color(SkFlame, 2.1, 0.88)
        .fade(0.05, 0.5);
      U0(n, s, 1.0, i, 10, 3.2, 6.0, SkFlame, SkBone, 0.28);
      n.light(s, i, 1.1, SkFlame, 5.2, 6.8, 0.24);
    },
    skeleton_arm_cleave(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius || 3.2,
        d = t.dir || { x: 1, y: 0 },
        ang = Math.atan2(d.y, d.x),
        rnd = n.rnd;
      n.glow
        .spawn(qe.slash, sn.slash, 0.22)
        .at(s, 1.0, i)
        .rot(0, -ang + Math.PI * 0.5, 0)
        .scale(r * 0.72, r * 1.04)
        .color(SkFlame, 2.35, 0.92)
        .fade(0.02, 0.45);
      const spk = n.particles.use(Mt.spark).tint(SkFlame, SkBone);
      for (let k = 0; k < n.n(8); k++) {
        const a = ang + rnd.signed() * 1.35,
          dist = rnd.range(r * 0.35, r * 0.95);
        spk.spawn(s + Math.cos(a) * dist, 0.9 + rnd.signed() * 0.25, i + Math.sin(a) * dist, Math.cos(a) * 3.2, rnd.range(0.6, 2.0), Math.sin(a) * 3.2, 0.24, 0.2, 0.05);
      }
      n.light(s + d.x * 1.1, i + d.y * 1.1, 1.0, SkFlame, 4.4, 6.2, 0.16);
    },
    skeleton_arm_smash(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius || 2.3,
        rnd = n.rnd;
      Lr(n, s, i, 0.4, r * 1.08, 0.36, SkFlame, 2.4, 0.95);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.32)
        .at(s, 0.35, i)
        .vel(0, 1.6, 0)
        .scale(0.5, r * 1.1)
        .color(SkBone, 2.1, 0.88)
        .fade(0.04, 0.5);
      const deb = n.particles.use(Mt.debris).tint(SkBone, SkFlame);
      for (let k = 0; k < n.n(11); k++) {
        const a = rnd.next() * oe,
          sp = rnd.range(3.2, 6.8);
        deb.spawn(s, 0.45, i, Math.cos(a) * sp, rnd.range(2.8, 5.8), Math.sin(a) * sp, 0.46, 0.22, 0.06);
      }
      n.light(s, i, 0.95, SkFlame, 6.2, 8.2, 0.28);
      n.shake(bo(t, e) ? 0.3 : 0.14, s, i);
    },
    skeleton_s2_leap(n, t) {
      const from = t.from || t.pos,
        to = t.to || t.pos;
      if (Math.hypot(to.x - from.x, to.y - from.y) > 0.4) {
        n.ribbons.trace($n.energy, from.x, 0.8, from.y, to.x, 0.8, to.y, 0.44, SkCyan, SkBone);
      }
      t.unitId != null && n.trail(t.unitId, $n.energy, 0.45, 0.95, SkCyan, SkBone);
      Lr(n, from.x, from.y, 0.25, 1.45, 0.26, SkCyan, 1.9, 0.85);
      U0(n, from.x, 0.55, from.y, 7, 2.4, 4.8, SkCyan, SkBone, 0.26);
    },
    skeleton_s2_land(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius || 2.2;
      Lr(n, s, i, 0.35, r, 0.32, SkCyan, 2.2, 0.92);
      U0(n, s, 0.4, i, 9, 3.0, 5.8, SkBone, SkCyan, 0.28);
      n.light(s, i, 0.8, SkCyan, 4.8, 6.5, 0.22);
      n.shake(bo(t, e) ? 0.2 : 0.08, s, i);
    },
    skeleton_head_boom(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius || 2.8,
        rnd = n.rnd;
      Lr(n, s, i, 0.4, r * 1.12, 0.44, SkGold, 2.7, 0.96);
      n.glow
        .spawn(qe.pillar, sn.pillar, 0.42)
        .at(s, 0.1, i)
        .scale3(r * 0.45, 4.2, r * 0.45)
        .color(SkGold, 2.2, 0.72)
        .fade(0.05, 0.55);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.4)
        .at(s, 0.55, i)
        .vel(0, 2.2, 0)
        .scale(0.6, r * 1.18)
        .color(SkBone, 2.4, 0.92)
        .fade(0.04, 0.5);
      const spk = n.particles.use(Mt.star).tint(SkGold, SkBone);
      for (let k = 0; k < n.n(12); k++) {
        const a = rnd.next() * oe,
          sp = rnd.range(3.2, 7.2);
        spk.spawn(s, 0.65, i, Math.cos(a) * sp, rnd.range(2.2, 5.5), Math.sin(a) * sp, 0.46, 0.26, 0.06);
      }
      n.light(s, i, 1.3, SkGold, 7.4, 9.6, 0.34);
      n.shake(bo(t, e) ? 0.38 : 0.18, s, i);
    },
    skeleton_invuln_burst(n, t) {
      const s = t.pos.x,
        i = t.pos.y;
      Lr(n, s, i, 0.35, 2.4, 0.4, SkGold, 2.8, 0.95);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.45)
        .at(s, 0.4, i)
        .vel(0, 3.0, 0)
        .scale(0.55, 2.2)
        .color(SkGold, 2.6, 0.94)
        .fade(0.04, 0.55);
      U0(n, s, 1.0, i, 12, 3.6, 6.8, SkGold, SkBone, 0.36);
      n.light(s, i, 1.3, SkGold, 6.8, 8.8, 0.36);
    },
    skeleton_revive(n, t, e) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius || 2.6;
      Lr(n, s, i, 0.35, r * 1.15, 0.52, SkGold, 2.9, 0.98);
      Lr(n, s, i, 0.25, r * 0.8, 0.42, SkCyan, 2.5, 0.92);
      n.glow
        .spawn(qe.pillar, sn.pillar, 0.58)
        .at(s, 0.1, i)
        .scale3(1.15, 6.2, 1.15)
        .color(SkGold, 2.6, 0.85)
        .fade(0.06, 0.6);
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.5)
        .at(s, 0.3, i)
        .vel(0, 3.6, 0)
        .scale(0.5, r * 1.1)
        .color(SkCyan, 2.5, 0.94)
        .fade(0.04, 0.55);
      U0(n, s, 1.0, i, 14, 3.8, 7.2, SkGold, SkCyan, 0.42);
      n.light(s, i, 1.6, SkGold, 8.2, 10.5, 0.45);
      n.shake(bo(t, e) ? 0.36 : 0.18, s, i);
    },
    skeleton_body_mend(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        rnd = n.rnd;
      Lr(n, s, i, 0.25, 1.2, 0.35, SkCyan, 1.6, 0.72);
      if (t.to && Math.hypot(t.to.x - s, t.to.y - i) > 0.35) {
        n.ribbons.trace($n.thin, s, 0.52, i, t.to.x, 1.05, t.to.y, 0.38, SkCyan, SkBone);
        Lr(n, t.to.x, t.to.y, 0.2, 1.15, 0.28, SkCyan, 1.7, 0.72);
      }
      const mt = n.particles.use(Mt.mote).tint(SkCyan, SkBone);
      for (let k = 0; k < n.n(5); k++) {
        const a = rnd.next() * oe;
        mt.spawn(s + Math.cos(a) * 0.5, 0.3, i + Math.sin(a) * 0.5, 0, rnd.range(1.1, 2.2), 0, 0.45, 0.16, 0.05);
      }
    },
    skeleton_head_beacon(n, t) {
      const s = t.pos.x,
        i = t.pos.y;
      Lr(n, s, i, 0.3, 1.35, 0.42, SkGold, 2.0, 0.82);
    },
    skeleton_fireball_hit(n, t) {
      const s = t.pos.x,
        i = t.pos.y,
        r = t.radius || 1.35,
        rnd = n.rnd;
      Lr(n, s, i, 0.2, r, 0.3, SkFlame, 2.4, 0.92);
      n.glow
        .spawn(qe.sphere, sn.core, 0.24)
        .at(s, 0.85, i)
        .scale(0.32, r * 0.62)
        .color(SkGold, 2.5, 0.9)
        .fade(0.02, 0.42);
      const spk = n.particles.use(Mt.spark).tint(SkGold, SkFlame);
      for (let k = 0; k < n.n(9); k++) {
        const a = rnd.next() * oe,
          sp = rnd.range(2.6, 5.8);
        spk.spawn(s, 0.82, i, Math.cos(a) * sp, rnd.range(1.2, 3.6), Math.sin(a) * sp, 0.32, 0.18, 0.05);
      }
      n.light(s, i, 0.95, SkFlame, 5.2, 7.0, 0.22);
    },
  },
  $D = { ...xD, ...UP, ...ED, ...YP, ...PD, ...mMD, ...xMD, ...sMD, ...scMD, ...pbMD, ...mgMD, ...hmMD, ...cwMD, ...mkMD, ...slMD, ...magMD, ...dlMD, ...skMD, ...EXTRA_FX_LIB, ...eD, ...HD, ...itMD };

function GD() {
  return { x: 0, y: 0, z: 0, height: 2, radius: 0.6, visible: !1, opacity: 1, unit: null };
}

function VD(n) {
  switch (n.kind) {
    case "hero":
      return ui.hero;
    case "minion":
      return ui.minion;
    case "tower":
      return ui.tower;
    case "core":
      return ui.core;
    default:
      return 0;
  }
}

function WD(n, t) {
  const e = new Map();
  let s = new Float32Array(192),
    i = 0,
    a = n.frame,
    o;
  const r = { x: 0, y: 0, z: 0, height: 2, opacity: 1 };
  return {
    begin(l) {
      ((a = l), (o = n.getModule("units")), e.clear(), (i = 0));
      const c = l.playerTeam;
      for (const f of l.state.units) {
        if ((e.set(f.id, f), f.team !== c || !f.alive)) continue;
        const d = VD(f);
        if (!(d <= 0)) {
          if (i * 3 + 3 > s.length) {
            const h = new Float32Array(s.length * 2);
            (h.set(s), (s = h));
          }
          ((s[i * 3] = f.pos.x), (s[i * 3 + 1] = f.pos.y), (s[i * 3 + 2] = d * d), i++);
        }
      }
    },
    get(l, c) {
      const f = e.get(l);
      if (!f) return !1;
      const d = a.fullVision || f.team === a.playerTeam || f.visible[a.playerTeam];
      if (((c.radius = f.radius), (c.unit = f), o?.getInfo && o.getInfo(l, r)))
        return (
          (c.x = r.x),
          (c.y = r.y),
          (c.z = r.z),
          (c.height = r.height),
          (c.opacity = r.opacity),
          (c.visible = f.alive && (d || r.opacity > 0.02)),
          !0
        );
      if (!n.unitQuery.getPosition(l, t)) {
        const h = a.alpha;
        t.set(f.prevPos.x + (f.pos.x - f.prevPos.x) * h, 0, f.prevPos.y + (f.pos.y - f.prevPos.y) * h);
      }
      return (
        (c.x = t.x),
        (c.y = t.y),
        (c.z = t.z),
        (c.height = n.unitQuery.getHeight(l)),
        (c.opacity = 1),
        (c.visible = f.alive && d),
        !0
      );
    },
    unit(l) {
      return e.get(l);
    },
    pointVisible(l, c) {
      if (a.fullVision) return !0;
      if (a.state && a.state.fog) return a.state.fog.pointVisible(a.playerTeam, l, c);
      for (let f = 0; f < i; f++) {
        const d = s[f * 3] - l,
          h = s[f * 3 + 1] - c;
        if (d * d + h * h <= s[f * 3 + 2]) return !0;
      }
      return !1;
    },
    attach(l, c, f) {
      const d = o ?? n.getModule("units");
      return d?.getAttach ? d.getAttach(l, c, f) : !1;
    },
    flashTint(l, c, f, d) {
      (o ?? n.getModule("units"))?.flashTint?.(l, c, f, d);
    },
    flashRim(l, c) {
      (o ?? n.getModule("units"))?.flashRim?.(l, c);
    },
  };
}

const Fb = 512,
  jD = 31,
  qD = new Ut(789016),
  Zu = 12,
  XD = `
uniform vec2 uAtlas;
attribute vec4 aP;
attribute vec4 aC;
attribute vec4 aX;
varying vec2 vUv;
varying vec4 vColor;
varying vec2 vMix;
void main() {
  vec2 corner = position.xy;
  float cr = cos(aX.y);
  float sr = sin(aX.y);
  vec4 mv = viewMatrix * vec4(aP.xyz, 1.0);
  mv.xy += vec2(corner.x * cr - corner.y * sr, corner.x * sr + corner.y * cr) * aP.w;
  // 稍微朝相机拉近一点：贴在模型表面的图标不被模型吃掉
  mv.z += aX.w;
  gl_Position = projectionMatrix * mv;
  float cx = mod(aX.x, ${ji}.0);
  float cy = floor(aX.x / ${ji}.0);
  vUv = (vec2(cx, cy) + vec2(corner.x + 0.5, 0.5 - corner.y)) * uAtlas;
  vColor = aC;
  vMix = vec2(aX.z, max(aC.r, max(aC.g, aC.b)) * 0.85);
}
`;

class YD {
  mesh;
  data = new Float32Array(Fb * Zu);
  buffer;
  geo;
  mat;
  n = 0;
  range = { start: 0, count: 0 };
  constructor(t) {
    const e = new Gl(1, 1),
      s = new Cf();
    (s.setIndex(e.getIndex()), s.setAttribute("position", e.getAttribute("position")));
    const i = new rx(this.data, Zu, 1);
    (i.setUsage(Pi),
      ["aP", "aC", "aX"].forEach((a, o) => s.setAttribute(a, new No(i, 4, o * 4))),
      (s.instanceCount = 0),
      (this.geo = s),
      (this.buffer = i),
      (this.mat = new An({
        uniforms: { uAtlas: { value: new Ee(1 / ji, 1 / ih) }, tAtlas: { value: t } },
        vertexShader: XD,
        fragmentShader: KM,
      })),
      Bh(this.mat),
      (this.mesh = new Sn(s, this.mat)),
      (this.mesh.name = "fx.sprites"),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = 10),
      (this.mesh.visible = !1));
  }
  begin() {
    this.n = 0;
  }
  draw(t, e, s, i, a, o, r, l, c, f, d = 0) {
    if (this.n >= Fb || c <= 0) return;
    const h = this.data,
      u = this.n++ * Zu;
    ((h[u] = e),
      (h[u + 1] = s),
      (h[u + 2] = i),
      (h[u + 3] = a),
      (h[u + 4] = r.r * l),
      (h[u + 5] = r.g * l),
      (h[u + 6] = r.b * l),
      (h[u + 7] = c),
      (h[u + 8] = t),
      (h[u + 9] = o),
      (h[u + 10] = f),
      (h[u + 11] = d));
  }
  icon(t, e, s, i, a, o, r, l, c, f, d = 0) {
    (this.draw(jD, e, s, i, a * 1.9, 0, qD, 1, 0.6 * c, 0, d - 0.02),
      this.draw(t, e, s, i, a, o, r, l, c, f, d));
  }
  flush() {
    const t = this.n;
    ((this.geo.instanceCount = t),
      (this.mesh.visible = t > 0),
      t !== 0 &&
        ((this.range.start = 0),
        (this.range.count = t * Zu),
        (this.buffer.updateRanges.length = 0),
        this.buffer.updateRanges.push(this.range),
        (this.buffer.needsUpdate = !0)));
  }
  get count() {
    return this.n;
  }
  dispose() {
    (this.geo.dispose(), this.mat.dispose());
  }
}

const Qu = {
    potato: { cap: 512, scale: 0.18 },
    eco: { cap: 1024, scale: 0.28 },
    low: { cap: 2048, scale: 0.45 },
    medium: { cap: 4096, scale: 0.7 },
    high: { cap: 6144, scale: 1 },
  },
  Wg = new dt();

class l8 {
  ctx;
  atlas;
  particles;
  ribbons;
  decals;
  glow;
  sprites;
  rnd = new XM(2654435769);
  a = GD();
  anchors;
  now = 0;
  dt = 0;
  density = 1;
  hooks = [];
  onClear = [];
  timers = [];
  trackers = [];
  tmp = new dt();
  constructor(t) {
    ((this.ctx = t), (this.atlas = DI()), (window.__fxkit = this));
    const e = Qu[t.settings.name] ?? Qu.high;
    ((this.density = e.scale),
      (this.particles = new rP(this.atlas, e.cap)),
      (this.ribbons = new dP()),
      (this.decals = new OI()),
      this.decals.setFill(bb[t.settings.name] ?? 1),
      (this.glow = new aP()),
      (this.sprites = new YD(this.atlas)),
      (this.anchors = WD(t, new dt())),
      (this.lowQ = t.settings.name === "low" || t.settings.name === "eco" || t.settings.name === "potato"));
    const s = (i, a) => (this.anchors.get(i, this.a) ? (a.set(this.a.x, this.a.y, this.a.z), !0) : !1);
    ((this.decals.resolve = s),
      (this.glow.resolve = s),
      t.layers.fx.add(
        this.decals.mesh,
        this.decals.xrayMesh,
        this.glow.group,
        this.ribbons.mesh,
        this.particles.mesh,
        this.sprites.mesh,
      ));
  }
  setQuality(t) {
    const e = Qu[t.name] ?? Qu.high;
    ((this.density = e.scale),
      this.particles.setCapacity(e.cap),
      this.decals.setFill(bb[t.name] ?? 1),
      (this.lowQ = t.name === "low" || t.name === "eco" || t.name === "potato"));
  }
  lowQ = !1;
  loadScale = 1;
  setLoadScale(t) {
    this.loadScale = Math.max(0.35, Math.min(1, Number(t) || 1));
  }
  n(t) {
    const e = t * this.density * this.loadScale,
      s = Math.floor(e);
    return Math.max(1, s + (this.rnd.next() < e - s ? 1 : 0));
  }
  after(t, e) {
    this.timers.push({ at: this.now + t, fn: e });
  }
  track(t, e, s, i) {
    this.trackers.push({ unitId: t, t0: this.now, dur: e, fn: s, end: i ?? null });
  }
  trail(t, e, s, i, a, o, r = 0, l = 0, c = 0) {
    if (!this.anchors.get(t, this.a)) return;
    const f = -c * r,
      d = l * r,
      h = this.ribbons.start(e, this.a.x + f, this.a.y + i, this.a.z + d, a, o);
    h < 0 ||
      this.track(
        t,
        s,
        (u) => this.ribbons.move(h, u.x + f, u.y + i, u.z + d),
        () => this.ribbons.end(h),
      );
  }
  anchor(t) {
    return t !== void 0 && t >= 0 && this.anchors.get(t, this.a) ? !0 : ((this.a.unit = null), !1);
  }
  light(t, e, s, i, a, o, r) {
    this.ctx.lights.pulse(t, e, s, i, a, o, r);
  }
  focusDist(t, e) {
    return (this.ctx.rig.getFocus(Wg), Math.hypot(t - Wg.x, e - Wg.z));
  }
  shake(t, e, s) {
    const i = this.focusDist(e, s),
      a = i <= 12 ? 1 : i >= 32 ? 0 : 1 - (i - 12) / 20;
    a > 0 && this.ctx.rig.shake(t * a);
  }
  begin(t) {
    const e = t.dt;
    ((this.dt = e), (this.now += e));
    const s = this.now;
    ((this.particles.now = s),
      (this.ribbons.now = s),
      (this.decals.now = s),
      (this.glow.now = s),
      this.anchors.begin(t),
      this.sprites.begin());
    const i = this.timers;
    if (i.length > 0) {
      let o = 0;
      const r = i.length;
      for (let l = 0; l < r; l++) {
        const c = i[l];
        c.at <= s ? c.fn() : (i[o++] = c);
      }
      for (let l = r; l < i.length; l++) i[o++] = i[l];
      i.length = o;
    }
    const a = this.trackers;
    if (a.length > 0) {
      let o = 0;
      const r = a.length;
      for (let l = 0; l < r; l++) {
        const c = a[l],
          f = c.dur > 0 ? (s - c.t0) / c.dur : 1,
          d = this.anchors.get(c.unitId, this.a);
        (d && c.fn(this.a, f > 1 ? 1 : f, e), !d || f >= 1 ? c.end?.() : (a[o++] = c));
      }
      for (let l = r; l < a.length; l++) a[o++] = a[l];
      a.length = o;
    }
  }
  flush(t) {
    for (const e of this.hooks) e(t);
    ((this.decals.terrain = this.ctx.terrain || null),
      this.particles.flush(),
      this.ribbons.flush(),
      this.decals.flush(this.dt),
      this.glow.flush(),
      this.sprites.flush());
  }
  clear() {
    for (const t of this.trackers) t.end?.();
    ((this.trackers.length = 0),
      (this.timers.length = 0),
      this.particles.clear(),
      this.ribbons.clear(),
      this.decals.clear(),
      this.glow.clear());
    for (const t of this.onClear) t();
  }
  get v() {
    return this.tmp;
  }
  dispose() {
    (this.ctx.layers.fx.remove(
      this.decals.mesh,
      this.decals.xrayMesh,
      this.glow.group,
      this.ribbons.mesh,
      this.particles.mesh,
      this.sprites.mesh,
    ),
      this.particles.dispose(),
      this.ribbons.dispose(),
      this.decals.dispose(),
      this.glow.dispose(),
      this.sprites.dispose(),
      this.atlas.dispose(),
      (this.timers.length = 0),
      (this.trackers.length = 0),
      (this.hooks.length = 0),
      (this.onClear.length = 0));
  }
}

const jg = () => {},
  KD = { glow: W.moth, hot: Lt(16773312), deep: Lt(2062962) };

function To(n) {
  return {
    mode: sn.core,
    intensity: 1.8,
    add: 0.6,
    k: 1,
    roll: 0,
    yawSpin: 0,
    ribbon: $n.energy,
    ribbonWidth: 1,
    halo: 0,
    rate: 0,
    arc: 0,
    ground: 0,
    progress: -1,
    echo: 0,
    echoGap: 0.5,
    emit: jg,
    hit: jg,
    end: jg,
    ...n,
  };
}

const Ub = { ...ws.xingli, tail: ws.xingli.hot, tail2: ws.xingli.accent },
  ZD = { ...ws.yeque, tail: ws.yeque.hot, tail2: ws.yeque.deep },
  Ob = { ...ws.fengling, tail: ws.fengling.hot, tail2: ws.fengling.glow };

function Ju(n, t, e, s, i, a, o, r = 0) {
  n.particles
    .use(Mt.ringB)
    .tint(t.hot, t.glow)
    .spawn(e, s, i, 0, 0, 0, o, a * 0.3, a, r);
}

const Bb = {
  xingli_basic: To({
    shape: qe.needle,
    mode: sn.solid,
    scale: [1.05, 0.82, 0.82],
    colors: () => Ub,
    intensity: 1.48,
    add: 0.25,
    roll: 10,
    ribbon: $n.thin,
    ribbonWidth: 0.72,
    halo: 0.45,
    hit(n, t, e, s, i) {
      const r = n.rnd;
      n.particles.use(Mt.hitFlash).tint(t.hot, t.glow).spawn(e, s, i, 0, 0, 0, le.flashBasic, 0.45, 0.85);
      const fr = n.particles.use(Mt.frost).tint(t.hot, t.accent),
        dr = n.particles.use(Mt.drop).tint(t.hot, t.glow);
      for (let k = 0; k < 4; k++) {
        const ang = r.next() * oe;
        (k % 2 === 0 ? fr : dr).spawn(e, s, i, Math.cos(ang) * r.range(1.6, 3.4), r.range(0.5, 2.2), Math.sin(ang) * r.range(1.6, 3.4), 0.32, 0.22, 0.06);
      }
      n.particles.use(Mt.hex).tint(t.hot, t.glow).spawn(e, s, i, 0, 0.6, 0, 0.24, 0.36, 0.08);
    },
  }),
  xingli_s1: To({
    shape: qe.needle,
    mode: sn.solid,
    scale: [2.15, 1.55, 1.55],
    colors: () => Ub,
    intensity: 1.6,
    add: 0.3,
    roll: 12,
    echo: 1,
    echoGap: 0.48,
    ribbon: $n.bolt,
    ribbonWidth: 1.2,
    halo: 0.9,
    rate: 28,
    ground: 0.95,
    emit(n, t, e, s, i, a, o) {
      const r = n.rnd;
      n.particles
        .use(r.chance(0.6) ? Mt.frost : Mt.shard)
        .tint(t.hot, t.glow)
        .spawn(
          e - a * r.range(0.2, 0.9) + r.signed() * 0.18,
          s + r.signed() * 0.12,
          i - o * r.range(0.2, 0.9) + r.signed() * 0.18,
          -a * 2.2 + r.signed() * 1.3,
          r.range(-0.3, 1.1),
          -o * 2.2 + r.signed() * 1.3,
          0.3,
          0.2,
          0.05,
        );
    },
    hit(n, t, e, s, i, a, o, r) {
      const rnd = n.rnd;
      n.particles.use(Mt.hitFlash).tint(t.hot, t.glow).spawn(e, s, i, 0, 0, 0, le.flashSkill, 0.85, 1.45);
      bn(n, e, i, 1.35, 0.28, t.glow, 1.45, 0.18, 0.24);
      // 3枚迷你银针斜刺钉入碎冰消散
      for (let k = 0; k < 3; k++) {
        const ang = Math.atan2(r || 0, o || 1) + (k - 1) * 0.55;
        n.glow
          .spawn(qe.needle, sn.solid, 0.26)
          .at(e, s, i)
          .vel(Math.cos(ang) * 4.5, rnd.range(0.6, 2.2), Math.sin(ang) * 4.5)
          .rot(0, -ang, 0.2)
          .scale3(0.75, 0.65, 0.65, 0.3, 0.25, 0.25)
          .color(t.hot, 1.45, 0.95)
          .fade(0.01, 0.2)
          .opt(0.25, 1, 1);
      }
      const sh = n.particles.use(Mt.shard).tint(t.hot, t.glow),
        fr = n.particles.use(Mt.frost).tint(t.hot, t.accent);
      for (let k = 0; k < n.n(8); k++) {
        const ang = rnd.next() * oe,
          sp = rnd.range(2.2, 5.4);
        (k % 2 === 0 ? sh : fr).spawn(e, s, i, Math.cos(ang) * sp, rnd.range(0.8, 3.2), Math.sin(ang) * sp, 0.36, 0.22, 0.05);
      }
      a && n.shake(0.08, e, i);
    },
    end(n, t, e, s, i) {
      n.glow
        .spawn(qe.hoop, sn.hoop, 0.24)
        .at(e, s, i)
        .scale(0.25, 0.95)
        .color(t.hot, 1.35, 0.85)
        .fade(0.02, 0.22)
        .opt(0.3, 1, 0.5);
      const a = n.particles.use(Mt.shard).tint(t.hot, t.glow);
      for (let o = 0; o < n.n(6); o++)
        a.spawn(e, s, i, n.rnd.signed() * 2.8, n.rnd.range(-0.4, 2.2), n.rnd.signed() * 2.8, 0.36, 0.2, 0.05);
    },
  }),
  bighead_basic: To({
    shape: qe.glob,
    mode: sn.slime,
    scale: [0.54, 0.38, 0.4],
    colors: () => ({ glow: Lt(0xd4d97a), hot: Lt(0xf3f5c4), deep: Lt(0x6d7828), tail: Lt(0xd8e09e), tail2: Lt(0x7d8a32) }),
    intensity: 1.18,
    add: 0.05,
    ribbon: $n.smoke,
    ribbonWidth: 0.42,
    halo: 0.24,
    rate: 22,
    arc: 1.55,
    emit(n, t, e, s, i) {
      const r = n.rnd;
      n.particles
        .use(Mt.debris)
        .tint(t.hot, t.deep)
        .spawn(
          e + r.signed() * 0.14,
          s + r.signed() * 0.12,
          i + r.signed() * 0.14,
          r.signed() * 1.1,
          r.range(-2.2, -0.3),
          r.signed() * 1.1,
          0.3,
          0.14,
          0.04,
        );
      if (r.chance(0.45)) {
        n.particles
          .use(Mt.mote)
          .tint(t.hot, t.glow)
          .spawn(e + r.signed() * 0.12, s, i + r.signed() * 0.12, r.signed() * 0.8, r.range(-1.2, 0.3), r.signed() * 0.8, 0.24, 0.12, 0.03);
      }
    },
    hit(n, t, e, s, i, a, o, r) {
      vs(n, e, s, i, 0.82, t.hot, t.glow, o, r, 5, le.flashBasic, 6);
      n.decals
        .add(Xt.ink, e, i, 0.72, 1.05)
        .rot(n.rnd.next() * oe)
        .params(0.88, 0.34)
        .color(t.glow, 1.15, 0.82)
        .under(t.deep, 0.5);
      const deb = n.particles.use(Mt.debris).tint(t.hot, t.deep);
      for (let k = 0; k < n.n(7); k++) {
        const ang = n.rnd.next() * oe;
        deb.spawn(e, Math.max(0.35, s), i, Math.cos(ang) * n.rnd.range(1.4, 3.4), n.rnd.range(1.2, 3.0), Math.sin(ang) * n.rnd.range(1.4, 3.4), 0.34, 0.16, 0.05);
      }
    },
  }),
  bighead_saliva_clear: To({
    shape: qe.glob,
    mode: sn.slime,
    scale: [0.74, 0.25, 0.28],
    colors: () => ({ glow: Lt(0xcce6ea), hot: Lt(0xf5fbfc), deep: Lt(0x7ca2ab), tail: Lt(0xdcf2f5), tail2: Lt(0x95bcc4) }),
    intensity: 1.14,
    add: 0.08,
    ribbon: $n.thin,
    ribbonWidth: 0.34,
    halo: 0.2,
    rate: 24,
    emit(n, t, e, s, i) {
      const r = n.rnd;
      n.particles
        .use(Mt.mote)
        .tint(t.hot, t.glow)
        .spawn(e + r.signed() * 0.16, s + r.signed() * 0.12, i + r.signed() * 0.16, r.signed() * 1.1, r.range(-1.6, 0.4), r.signed() * 1.1, 0.24, 0.14, 0.03);
    },
    hit(n, t, e, s, i, a, o, r) {
      vs(n, e, s, i, 0.78, t.hot, t.glow, o, r, 5, le.flashBasic, 6);
      n.decals
        .add(Xt.ink, e, i, 0.65, 0.85)
        .rot(n.rnd.next() * oe)
        .params(0.84, 0.38)
        .color(t.glow, 1.0, 0.65);
    },
  }),
  bighead_phlegm_light: To({
    shape: qe.glob,
    mode: sn.slime,
    scale: [1.02, 0.44, 0.48],
    colors: () => ({ glow: Lt(0xd8db70), hot: Lt(0xf2f2b0), deep: Lt(0x747d2a), tail: Lt(0xcfd46a), tail2: Lt(0x6f7826) }),
    intensity: 1.18,
    add: 0.05,
    echo: 1,
    echoGap: 0.42,
    ribbon: $n.smoke,
    ribbonWidth: 0.62,
    halo: 0.28,
    ground: 0.55,
    rate: 30,
    emit(n, t, e, s, i) {
      const r = n.rnd;
      n.particles
        .use(Mt.debris)
        .tint(t.hot, t.deep)
        .spawn(e + r.signed() * 0.22, s + r.signed() * 0.16, i + r.signed() * 0.22, r.signed() * 1.4, r.range(-2.3, 0.4), r.signed() * 1.4, 0.34, 0.18, 0.05);
      if (r.chance(0.45)) {
        n.particles
          .use(Mt.puff)
          .tint(t.glow, t.deep)
          .spawn(e + r.signed() * 0.16, s, i + r.signed() * 0.16, r.signed() * 0.8, r.range(-0.2, 0.6), r.signed() * 0.8, 0.34, 0.18, 0.36);
      }
    },
    hit(n, t, e, s, i, a, o, r) {
      (vs(n, e, s, i, 0.95, t.hot, t.glow, o, r, 6, le.flashSkill, 7),
        n.decals
          .add(Xt.ink, e, i, 1.15, 1.6)
          .rot(n.rnd.next() * oe)
          .params(0.92, 0.34)
          .color(t.glow, 1.2, 0.86)
          .under(t.deep, 0.55));
    },
  }),
  bighead_phlegm_thick: To({
    shape: qe.glob,
    mode: sn.slime,
    scale: [1.4, 0.72, 0.78],
    colors: () => ({ glow: Lt(0x95a322), hot: Lt(0xdde368), deep: Lt(0x414a0c), tail: Lt(0x8c9b1e), tail2: Lt(0x3f470b) }),
    intensity: 1.24,
    add: 0.04,
    roll: 3.5,
    echo: 2,
    echoGap: 0.58,
    ribbon: $n.smoke,
    ribbonWidth: 1.05,
    halo: 0.34,
    rate: 40,
    ground: 1.05,
    emit(n, t, e, s, i) {
      const r = n.rnd;
      n.particles
        .use(Mt.debris)
        .tint(t.hot, t.deep)
        .spawn(e + r.signed() * 0.32, s + r.signed() * 0.22, i + r.signed() * 0.32, r.signed() * 1.9, r.range(-2.6, 0.6), r.signed() * 1.9, 0.42, 0.22, 0.07);
      if (r.chance(0.55)) {
        n.particles
          .use(Mt.puff)
          .tint(t.glow, t.deep)
          .spawn(e + r.signed() * 0.24, s, i + r.signed() * 0.24, r.signed() * 1.0, r.range(-0.3, 0.8), r.signed() * 1.0, 0.45, 0.24, 0.52);
      }
    },
    hit(n, t, e, s, i, a) {
      (n.particles.use(Mt.hitFlash).tint(t.hot, t.glow).spawn(e, s, i, 0, 0, 0, le.flashSkill, 1.15, 1.75),
        a && n.shake(0.12, e, i));
    },
  }),
  bighead_ult_phlegm: To({
    shape: qe.glob,
    mode: sn.slime,
    scale: [2.25, 1.25, 1.38],
    colors: () => ({ glow: Lt(0xa4b526), hot: Lt(0xfff070), deep: Lt(0x3d470a), tail: Lt(0xd4de4a), tail2: Lt(0x4c5910) }),
    intensity: 1.48,
    add: 0.08,
    roll: 5,
    echo: 2,
    echoGap: 1.1,
    ribbon: $n.bolt,
    ribbonWidth: 2.05,
    halo: 0.9,
    rate: 56,
    ground: 1.85,
    emit(n, t, e, s, i) {
      const r = n.rnd;
      n.particles
        .use(Mt.spark)
        .tint(W.white, t.hot)
        .spawn(e + r.signed() * 0.55, s + r.signed() * 0.4, i + r.signed() * 0.55, r.signed() * 4.6, r.range(-1.0, 3.8), r.signed() * 4.6, 0.3, 0.22, 0.04);
      n.particles
        .use(Mt.debris)
        .tint(t.glow, t.deep)
        .spawn(e + r.signed() * 0.45, s + r.signed() * 0.3, i + r.signed() * 0.45, r.signed() * 2.5, r.range(-2.8, 1.2), r.signed() * 2.5, 0.48, 0.28, 0.08);
      if (r.chance(0.6)) {
        n.particles
          .use(Mt.puff)
          .tint(t.glow, t.deep)
          .spawn(e + r.signed() * 0.35, s, i + r.signed() * 0.35, r.signed() * 1.5, r.range(-0.2, 1.2), r.signed() * 1.5, 0.54, 0.34, 0.74);
      }
    },
    hit(n, t, e, s, i, a) {
      (n.particles.use(Mt.hitFlash).tint(W.white, t.hot).spawn(e, s, i, 0, 0, 0, le.flashSkill, 1.9, 2.95),
        a && n.shake(0.36, e, i));
    },
  }),
  fengling_basic: To({
    shape: qe.cursor,
    mode: sn.solid,
    scale: [0.96, 0.96, 0.96],
    colors: () => Ob,
    intensity: 1.32,
    add: 0.12,
    ribbon: $n.thin,
    ribbonWidth: 0.65,
    halo: 0.38,
    hit(n, t, e, s, i) {
      const r = n.rnd;
      n.decals.add(Xt.marqueeBox, e, i, 0.88, 0.22).params(1, 0).color(t.glow, 1.45, 0.88).under(t.dark, 0.35);
      n.particles.use(Mt.hitFlash).tint(t.hot, t.glow).spawn(e, s, i, 0, 0, 0, le.flashBasic, 0.42, 0.82);
      for (let k = 0; k < 3; k++) {
        const ang = r.next() * oe;
        n.glow
          .spawn(qe.pixelCube, sn.solid, 0.22)
          .at(e, s, i)
          .vel(Math.cos(ang) * r.range(2.2, 4.4), r.range(1.4, 3.2), Math.sin(ang) * r.range(2.2, 4.4), 14)
          .spin(r.signed() * 9, r.signed() * 9, r.signed() * 9)
          .scale(0.11, 0.03)
          .color(k === 0 ? t.hot : t.glow, 1.35, 0.95)
          .fade(0.01, 0.18)
          .opt(0.25, 1, 1);
      }
    },
  }),
  scallion_basic: To({
    shape: qe.arrow,
    mode: sn.solid,
    scale: [1.15, 1.15, 1.2],
    colors: () => Sc,
    intensity: 1.45,
    add: 0.25,
    ribbon: $n.thin,
    ribbonWidth: 0.95,
    halo: 0.55,
    hit(n, t, e, s, i, a, o, r) {
      (vs(n, e, s, i, 0.8, Sc.hot, Sc.glow, o, r, 3, le.flashBasic, 6),
        n.particles
          .use(Mt.mote)
          .tint(Sc.hot, Sc.accent)
          .spawn(e, s, i, n.rnd.signed() * 2.4 - o, 1.8, n.rnd.signed() * 2.4 - r, 0.36, 0.26, 0.14));
    },
  }),
  paperboy_basic: To({
    shape: qe.talisman,
    mode: sn.solid,
    scale: [1.18, 1.18, 1.18],
    colors: () => ({ glow: PbC.hot, hot: PbC.hot, deep: PbC.deep, tail: PbC.accent, tail2: PbC.glow }),
    intensity: 1.24,
    add: 0.14,
    roll: 12,
    ribbon: $n.thin,
    ribbonWidth: 0.44,
    halo: 0.24,
    rate: 16,
    emit(n, t, e, s, i) {
      const r = n.rnd;
      r.chance(0.32)
        ? n.particles.use(Mt.ringB).tint(PbC.accent, PbC.glow).spawn(e, s, i, 0, 0, 0, 0.18, 0.16, 0.62)
        : n.particles
            .use(Mt.spark)
            .tint(PbC.accent, PbC.glow)
            .spawn(e + r.signed() * 0.14, s + r.signed() * 0.12, i + r.signed() * 0.14, r.signed() * 1.1, r.range(0.2, 1.1), r.signed() * 1.1, 0.22, 0.12, 0.03);
    },
    hit(n, t, e, s, i, a, o, r) {
      const rnd = n.rnd;
      (n.particles.use(Mt.hitFlash).tint(PbC.hot, PbC.glow).spawn(e, s, i, 0, 0, 0, le.flashBasic, 0.5, 0.95),
        n.particles.use(Mt.ringB).tint(PbC.accent, PbC.glow).spawn(e, s, i, 0, 0, 0, 0.26, 0.28, 1.25));
      for (let k = 0; k < 2; k++) {
        const ang = rnd.next() * oe;
        n.glow
          .spawn(qe.talisman, sn.solid, rnd.range(0.32, 0.48))
          .at(e, s, i)
          .vel(Math.cos(ang) * rnd.range(1.8, 3.8) - o * 0.5, rnd.range(1.2, 2.8), Math.sin(ang) * rnd.range(1.8, 3.8) - r * 0.5, 4.4)
          .scale(0.76, 0.42)
          .rot(rnd.next() * oe, ang, rnd.next() * oe)
          .spin(rnd.signed() * 12, rnd.signed() * 14, rnd.signed() * 12)
          .color(PbC.hot, 1.2, 0.95)
          .fade(0.04, 0.4)
          .opt(0.14, 1);
      }
      n.particles
        .use(Mt.smoke)
        .tint(PbC.deep, PbC.dark)
        .spawn(e, s, i, rnd.signed() * 1.1, 0.9, rnd.signed() * 1.1, 0.36, 0.28, 0.62);
    },
  }),
  doll_basic: To({
    shape: qe.dagger,
    mode: sn.solid,
    scale: [0.42, 0.34, 0.62],
    colors: () => ({ glow: DlBrass, hot: DlBrass, deep: DlWood, tail: DlCyan, tail2: DlBrass }),
    intensity: 1.45,
    add: 0.24,
    roll: 16,
    ribbon: $n.thin,
    ribbonWidth: 0.32,
    halo: 0.22,
    rate: 14,
    emit(n, t, e, s, i) {
      const r = n.rnd;
      n.particles
        .use(Mt.spark)
        .tint(DlBrass, DlCyan)
        .spawn(e + r.signed() * 0.12, s + r.signed() * 0.12, i + r.signed() * 0.12, r.signed() * 0.9, r.range(0.3, 1.1), r.signed() * 0.9, 0.2, 0.14, 0.04);
    },
    hit(n, t, e, s, i, a, o, r) {
      (vs(n, e, s, i, 0.62, DlBrass, DlCyan, o, r, 4, le.flashBasic, 5),
        n.particles
          .use(Mt.spark)
          .tint(DlBrass, DlCyan)
          .spawn(e, s, i, n.rnd.signed() * 2.6 - o, 1.6, n.rnd.signed() * 2.6 - r, 0.26, 0.18, 0.05));
    },
  }),
  doll_s1_pack: To({
    shape: qe.diamond,
    mode: sn.solid,
    scale: [0.46, 0.42, 0.56],
    colors: () => ({ glow: DlWood, hot: DlBrass, deep: DlC.deep, tail: DlBrass, tail2: DlCyan }),
    intensity: 1.4,
    add: 0.2,
    yawSpin: 11,
    arc: 1.05,
    ribbon: $n.thin,
    ribbonWidth: 0.46,
    halo: 0.34,
    ground: 0.85,
    rate: 28,
    emit(n, t, e, s, i) {
      const r = n.rnd;
      n.particles
        .use(r.chance(0.45) ? Mt.debris : Mt.spark)
        .tint(r.chance(0.5) ? DlWood : DlBrass, DlCyan)
        .spawn(e + r.signed() * 0.18, s + r.signed() * 0.14, i + r.signed() * 0.18, r.signed() * 1.4, r.range(0.6, 2.0), r.signed() * 1.4, 0.3, 0.16, 0.05);
    },
  }),
  skeleton_limb_drop: To({
    shape: qe.diamond,
    mode: sn.solid,
    scale: [0.38, 0.32, 0.62],
    colors: () => ({ glow: SkBone, hot: SkBone, deep: SkDeep, tail: SkCyan, tail2: SkBone }),
    intensity: 1.45,
    add: 0.2,
    yawSpin: 12,
    arc: 1.55,
    ribbon: $n.thin,
    ribbonWidth: 0.32,
    halo: 0.24,
    ground: 0.72,
    rate: 18,
    emit(n, t, e, s, i) {
      const r = n.rnd;
      n.particles
        .use(Mt.mote)
        .tint(SkBone, SkCyan)
        .spawn(e + r.signed() * 0.14, s + r.signed() * 0.12, i + r.signed() * 0.14, r.signed() * 0.8, r.range(0.3, 1.1), r.signed() * 0.8, 0.26, 0.14, 0.04);
    },
  }),
  skeleton_arm_throw: To({
    shape: qe.dagger,
    mode: sn.solid,
    scale: [0.46, 0.42, 0.92],
    colors: () => ({ glow: SkBone, hot: SkFlame, deep: SkDeep, tail: SkFlame, tail2: SkBone }),
    intensity: 1.85,
    add: 0.34,
    yawSpin: 18,
    arc: 0.95,
    ribbon: $n.energy,
    ribbonWidth: 0.56,
    halo: 0.42,
    ground: 0.85,
    rate: 28,
    emit(n, t, e, s, i) {
      const r = n.rnd;
      n.particles
        .use(Mt.spark)
        .tint(SkFlame, SkBone)
        .spawn(e + r.signed() * 0.18, s + r.signed() * 0.14, i + r.signed() * 0.18, r.signed() * 1.4, r.range(0.5, 1.8), r.signed() * 1.4, 0.28, 0.18, 0.05);
    },
  }),
  skeleton_head_throw: To({
    shape: qe.sphere,
    mode: sn.solid,
    scale: [0.58, 0.58, 0.58],
    colors: () => ({ glow: SkGold, hot: SkBone, deep: SkDeep, tail: SkGold, tail2: SkCyan }),
    intensity: 2.1,
    add: 0.42,
    roll: 16,
    arc: 1.35,
    ribbon: $n.energy,
    ribbonWidth: 0.68,
    halo: 0.56,
    ground: 0.95,
    rate: 32,
    emit(n, t, e, s, i) {
      const r = n.rnd;
      n.particles
        .use(r.chance(0.5) ? Mt.star : Mt.spark)
        .tint(SkGold, SkBone)
        .spawn(e + r.signed() * 0.22, s + r.signed() * 0.18, i + r.signed() * 0.22, r.signed() * 1.5, r.range(0.6, 2.2), r.signed() * 1.5, 0.32, 0.2, 0.05);
    },
  }),
  skeleton_head_fireball: To({
    shape: qe.sphere,
    mode: sn.core,
    scale: [0.36, 0.36, 0.48],
    colors: () => ({ glow: SkGold, hot: SkFlame, deep: SkFlame, tail: SkFlame, tail2: SkGold }),
    intensity: 2.35,
    add: 0.48,
    roll: 14,
    ribbon: $n.energy,
    ribbonWidth: 0.46,
    halo: 0.44,
    ground: 0.88,
    rate: 28,
    emit(n, t, e, s, i) {
      const r = n.rnd;
      n.particles
        .use(r.chance(0.65) ? Mt.spark : Mt.mote)
        .tint(SkGold, SkFlame)
        .spawn(e + r.signed() * 0.14, s + r.signed() * 0.14, i + r.signed() * 0.14, r.signed() * 1.1, r.range(0.4, 1.6), r.signed() * 1.1, 0.24, 0.16, 0.04);
    },
  }),
  paperboy_crane: To({
    shape: qe.origamiCrane,
    mode: sn.solid,
    scale: [1.38, 1.38, 1.38],
    colors: () => ({ glow: PbC.hot, hot: PbC.hot, deep: PbC.deep, tail: PbC.hot, tail2: PbC.glow }),
    intensity: 1.28,
    add: 0.12,
    ribbon: $n.thin,
    ribbonWidth: 0.72,
    halo: 0.34,
    rate: 20,
    emit(n, t, e, s, i) {
      const r = n.rnd;
      r.chance(0.6)
        ? n.particles
            .use(Mt.shard)
            .tint(PbC.hot, PbC.glow)
            .spawn(e + r.signed() * 0.32, s + r.signed() * 0.18, i + r.signed() * 0.32, r.signed() * 1.2, r.range(0.3, 1.3), r.signed() * 1.2, 0.36, 0.16, 0.05)
        : n.particles
            .use(Mt.spark)
            .tint(PbC.accent, PbC.hot)
            .spawn(e + r.signed() * 0.25, s + r.signed() * 0.16, i + r.signed() * 0.25, r.signed() * 0.9, r.range(0.4, 1.4), r.signed() * 0.9, 0.28, 0.12, 0.03);
    },
    hit(n, t, e, s, i) {
      pbCH(n, { pos: { x: e, y: i } }, -1);
    },
  }),
  maggot_basic: To({
    shape: qe.diamond,
    mode: sn.solid,
    scale: [0.24, 0.19, 0.28],
    colors: () => MgBrownC,
    intensity: 0.88,
    add: 0,
    roll: 6,
    ribbon: $n.thin,
    ribbonWidth: 0.22,
    halo: 0,
    hit(n, t, e, s, i, a, o, r) {
      const rnd = n.rnd,
        p = n.particles.use(Mt.debris).tint(MgBrownC.hot, MgBrownC.deep);
      for (let k = 0; k < 5; k++)
        p.spawn(e, s, i, rnd.signed() * 2.4 - o * 0.5, rnd.range(0.8, 2.2), rnd.signed() * 2.4 - r * 0.5, 0.28, 0.14, 0.05);
    },
  }),
  maggot_basic_gold: To({
    shape: qe.diamond,
    mode: sn.solid,
    scale: [0.3, 0.24, 0.34],
    colors: () => MgGoldC,
    intensity: 1.55,
    add: 0.2,
    roll: 8,
    ribbon: $n.thin,
    ribbonWidth: 0.34,
    halo: 0.22,
    hit(n, t, e, s, i, a, o, r) {
      const rnd = n.rnd,
        p = n.particles.use(Mt.star).tint(MgGoldC.hot, MgGoldC.glow);
      for (let k = 0; k < 8; k++)
        p.spawn(e, s, i, rnd.signed() * 2.8 - o * 0.5, rnd.range(1.0, 2.6), rnd.signed() * 2.8 - r * 0.5, 0.34, 0.2, 0.06);
    },
  }),
  fengling_s1: To({
    shape: qe.cursor,
    mode: sn.solid,
    scale: [1.85, 1.85, 1.85],
    colors: () => Ob,
    intensity: 1.42,
    add: 0.16,
    echo: 2,
    echoGap: 0.54,
    ribbon: $n.bolt,
    ribbonWidth: 1.05,
    halo: 0.82,
    rate: 22,
    emit(n, t, e, s, i, a, o) {
      const r = n.rnd;
      n.particles
        .use(Mt.hex)
        .tint(t.hot, t.glow)
        .spawn(
          e - a * 0.45 + r.signed() * 0.22,
          s + r.signed() * 0.16,
          i - o * 0.45 + r.signed() * 0.22,
          -a * 2.4 + r.signed() * 1.4,
          r.range(0.2, 1.4),
          -o * 2.4 + r.signed() * 1.4,
          0.26,
          0.16,
          0.04,
        );
    },
    hit(n, t, e, s, i, a, o, r) {
      const rnd = n.rnd;
      n.decals.add(Xt.marqueeBox, e, i, 1.65, 0.34).params(1, 0).color(a ? t.accent : t.glow, 1.65, 0.94).under(t.dark, 0.45);
      n.particles.use(Mt.hitFlash).tint(t.hot, t.glow).spawn(e, s, i, 0, 0, 0, le.flashSkill, 0.95, 1.65);
      Ju(n, t, e, s, i, 1.9, 0.24);
      for (let d = 0; d < n.n(7); d++) {
        const h = Math.atan2(r || 0, o || 1) + rnd.signed() * 1.3,
          u = rnd.range(3.2, 7.2);
        n.glow
          .spawn(qe.pixelCube, sn.solid, rnd.range(0.32, 0.48))
          .at(e, s, i)
          .vel(Math.cos(h) * u, rnd.range(2.2, 5.2), Math.sin(h) * u, 16)
          .spin(rnd.signed() * 12, rnd.signed() * 12, rnd.signed() * 12)
          .scale(0.18, 0.04)
          .color(d % 3 === 0 ? t.accent : d % 2 === 0 ? t.hot : t.glow, 1.42, 0.96)
          .fade(0.01, 0.28)
          .opt(0.25, 1, 1);
      }
      a && n.shake(le.shakeSkill, e, i);
    },
    end(n, t, e, s, i, a, o, r) {
      if (!r) return;
      n.decals.add(Xt.marqueeBox, e, i, 1.15, 0.26).params(1, 0).color(t.glow, 1.35, 0.8).under(t.dark, 0.32);
      n.glow
        .spawn(qe.cursor, sn.solid, 0.28)
        .at(e, Math.max(0.55, s), i)
        .rot(0, -Math.atan2(o, a), 0)
        .scale(1.5, 0.2)
        .color(t.hot, 1.35, 0.9)
        .fade(0, 0.24)
        .opt(0.2, 1, 1);
    },
  }),
  yeque_s2: To({
    shape: qe.dagger,
    mode: sn.solid,
    scale: [0.86, 0.86, 0.86],
    colors: () => ZD,
    intensity: 1.55,
    add: 0.2,
    roll: 3,
    ribbon: $n.thin,
    ribbonWidth: 0.85,
    halo: 0.5,
    rate: 14,
    emit(n, t, e, s, i, a, o) {
      const r = n.rnd,
        l = r.range(0.06, 0.13);
      n.particles
        .use(Mt.inkDot)
        .spawn(
          e - a * 0.5,
          s,
          i - o * 0.5,
          -a * 1.5 + r.signed(),
          r.range(0, 0.8),
          -o * 1.5 + r.signed(),
          0.3,
          l,
          l * 0.6,
        );
    },
    hit(n, t, e, s, i, a) {
      (n.particles.use(Mt.hitFlash).tint(W.white, t.hot).spawn(e, s, i, 0, 0, 0, le.flashBasic, 0.6, 1),
        n.particles.use(Mt.glint).tint(t.hot, t.hot).spawn(e, s, i, 0, 0, 0, 0.14, 0.7, 1.5),
        n.particles.use(Mt.ink).spawn(e, s, i, 0, 0.3, 0, 0.36, 0.5, 0.95, 0.02));
      const o = n.particles.use(Mt.inkDot);
      for (let r = 0; r < n.n(5); r++) {
        const l = n.rnd.range(0.07, 0.16);
        o.spawn(e, s, i, n.rnd.signed() * 4, n.rnd.range(0.5, 3), n.rnd.signed() * 4, 0.4, l, l * 0.7);
      }
      a && n.shake(0.06, e, i);
    },
    end(n, t, e, s, i, a, o, r) {
      r &&
        (n.glow
          .spawn(qe.dagger, sn.solid, 0.55)
          .at(e + a * 0.15, 0.3, i + o * 0.15)
          .scale(0.86)
          .rot(0.4, -Math.atan2(o, a), -0.7)
          .color(t.hot, 1.5, 1)
          .fade(0, 0.6)
          .opt(0.2, 1, 0),
        n.particles.use(Mt.inkFlat).spawn(e + a * 0.4, 0.07, i + o * 0.4, 0, 0, 0, 0.7, 0.4, 0.7));
    },
  }),
  minion_ranged: To({
    shape: qe.sphere,
    scale: [0.17, 0.17, 0.17],
    colors: Fa,
    intensity: 1.6,
    ribbon: $n.thin,
    ribbonWidth: 0.75,
    halo: 0.6,
    hit(n, t, e, s, i) {
      vs(n, e, s, i, 0.6, t.hot, t.glow, 0, 0, 2, le.flashBasic, 4);
    },
  }),
  minion_siege: To({
    shape: qe.sphere,
    scale: [0.34, 0.34, 0.34],
    colors: Fa,
    intensity: 2.4,
    ribbon: $n.smoke,
    ribbonWidth: 1,
    halo: 1.3,
    rate: 18,
    arc: 1,
    emit(n, t, e, s, i) {
      n.particles
        .use(Mt.ember)
        .tint(t.hot, t.glow)
        .spawn(e, s, i, n.rnd.signed(), n.rnd.signed(), n.rnd.signed(), 0.4, 0.14, 0.04);
    },
    hit(n, t, e, s, i) {
      (L0(n, e, s, i, 1.7, t.hot, 0.2, !0),
        bn(n, e, i, 1.4, 0.32, t.glow, 1.4, 0.2, 0.3),
        H0(n, e, s, i, 6, 7, t.hot, t.glow, 0, 0, 0, 0.35, 0.13),
        U0(n, e, s, i, 3, 4, 4, t.hot, t.glow, 0.18),
        Ni(n, e, 0.3, i, 3, 0.4, 1.2, W.dust, W.dustDark, 0.6));
    },
  }),
  tower_bolt: To({
    shape: qe.diamond,
    scale: [1.1, 0.72, 0.72],
    colors: Fa,
    intensity: 2.4,
    add: 0.45,
    k: 1.4,
    roll: 10,
    ribbon: $n.bolt,
    ribbonWidth: 1.3,
    halo: 1.7,
    rate: 22,
    emit(n, t, e, s, i) {
      n.particles
        .use(Mt.glint)
        .tint(t.hot, t.glow)
        .spawn(e, s, i, n.rnd.signed() * 1.2, n.rnd.signed() * 1.2, n.rnd.signed() * 1.2, 0.22, 0.26, 0.05);
    },
    hit(n, t, e, s, i) {
      L0(n, e, s, i, 1.1, t.hot, le.flashBasic);
    },
  }),
  core_bolt: To({
    shape: qe.diamond,
    scale: [1.35, 0.9, 0.9],
    colors: Fa,
    intensity: 2.6,
    add: 0.45,
    k: 1.4,
    roll: 10,
    ribbon: $n.bolt,
    ribbonWidth: 1.8,
    halo: 2.3,
    rate: 30,
    emit(n, t, e, s, i) {
      n.particles
        .use(Mt.glint)
        .tint(t.hot, t.glow)
        .spawn(e, s, i, n.rnd.signed() * 2, n.rnd.signed() * 2, n.rnd.signed() * 2, 0.35, 0.36, 0.06);
    },
    hit(n, t, e, s, i) {
      L0(n, e, s, i, 1.9, t.hot, 0.16, !0);
    },
  }),
  monster_spit: To({
    shape: qe.sphere,
    scale: [0.24, 0.22, 0.22],
    colors: () => KD,
    mode: sn.core,
    intensity: 1.7,
    add: 0.5,
    k: 1.2,
    ribbon: $n.dusty,
    ribbonWidth: 1,
    halo: 0.9,
    rate: 26,
    emit(n, t, e, s, i) {
      const a = n.rnd;
      a.chance(0.6)
        ? n.particles
            .use(Mt.puff)
            .tint(t.glow, t.deep)
            .spawn(e, s, i, a.signed() * 0.5, a.range(-0.2, 0.3), a.signed() * 0.5, 0.35, 0.3, 0.6)
        : n.particles
            .use(Mt.glint)
            .tint(t.hot, t.glow)
            .spawn(e, s, i, a.signed() * 0.8, a.range(-0.6, 0.2), a.signed() * 0.8, 0.45, 0.2, 0.05);
    },
    hit(n, t, e, s, i) {
      vs(n, e, s, i, 1, t.hot, t.glow, 0, 0, 3, le.flashBasic, 4);
      const a = n.particles.use(Mt.puff).tint(t.glow, t.deep);
      for (let o = 0; o < n.n(4); o++)
        a.spawn(e, s, i, n.rnd.signed() * 1.6, n.rnd.range(0.2, 1), n.rnd.signed() * 1.6, 0.5, 0.4, 1.1);
      jo(n, e, s, i, 4, 2.2, t.hot, t.glow, 0.5, 0.22);
    },
  }),
};

class QD {
  views = new Map();
  list = [];
  k;
  stamp = 0;
  constructor(t) {
    this.k = t;
  }
  create(t) {
    const e = this.k,
      s = Bb[t.visual] || Bb.xingli_basic,
      i = s.colors(t.team),
      a = t.pos.x - t.dir.x * t.traveled,
      o = t.pos.y - t.dir.y * t.traveled;
    let r = 1.3,
      ox = 0,
      oz = 0;
    if (e.anchor(t.ownerId)) {
      const f = e.a.unit,
        d = f !== null && (f.kind === "tower" || f.kind === "core");
      ((r = d ? e.a.height * 0.82 : Math.min(e.a.height * 0.6, 2.2)),
        e.anchors.attach?.(t.ownerId, d ? "core" : "muzzle", e.v) &&
          ((r = e.v.y), d && ((ox = e.v.x - a), (oz = e.v.z - o))));
    }
    const l = e.glow.hold(s.shape, s.mode);
    (l.color(s.mode === sn.solid ? i.hot : i.glow, s.intensity, 0),
      (l.add = s.add),
      (l.k = s.k),
      (l.progress = s.progress));
    const c = [];
    for (let f = 0; f < s.echo; f++) {
      const d = e.glow.hold(s.shape, s.mode);
      (d.color(f === 0 ? i.glow : i.deep, s.intensity * (f === 0 ? 0.75 : 1.1), 0),
        (d.add = s.add),
        (d.k = s.k),
        (d.progress = s.progress),
        c.push(d));
    }
    return {
      id: t.id,
      def: s,
      colors: i,
      team: t.team,
      seen: 0,
      mesh: l,
      ribbon: -1,
      decal: -1,
      sx: a,
      sz: o,
      ox,
      oz,
      h0: r,
      x: a + ox,
      y: r,
      z: o + oz,
      acc: 0,
      age: 0,
      shown: !1,
      dx: t.dir.x,
      dz: t.dir.y,
      echoes: c,
      hitAt: -1,
    };
  }
  release(t) {
    const e = this.k;
    e.glow.release(t.mesh);
    for (const s of t.echoes) e.glow.release(s);
    (e.ribbons.end(t.ribbon), t.decal >= 0 && e.decals.release(t.decal, 0.15));
  }
  update(t) {
    const e = this.k,
      s = ++this.stamp,
      i = t.alpha,
      a = t.dt;
    for (const r of t.state.projectiles) {
      let l = this.views.get(r.id);
      (l || ((l = this.create(r)), this.views.set(r.id, l), this.list.push(l)), (l.seen = s), (l.age += a));
      const c = l.def,
        mb = l.age < 0.14 ? 1 - l.age / 0.14 : 0,
        f = r.prevPos.x + (r.pos.x - r.prevPos.x) * i + (l.ox || 0) * mb,
        d = r.prevPos.y + (r.pos.y - r.prevPos.y) * i + (l.oz || 0) * mb;
      let h = 1.25;
      if (r.targetId >= 0) {
        let k = f,
          M = d,
          S = 1;
        e.anchor(r.targetId) && ((k = e.a.x), (M = e.a.z), (S = e.a.y + Math.min(e.a.height * 0.5, 3.2)));
        const b = Math.hypot(f - l.sx, d - l.sz),
          w = Math.hypot(k - f, M - d),
          T = b + w > 0.01 ? b / (b + w) : 1;
        ((h = l.h0 + (S - l.h0) * T), c.arc > 0 && (h += 4 * T * (1 - T) * (1.6 + (b + w) * 0.16) * c.arc));
      } else if (c.arc > 0 && r.maxRange > 0.01) {
        const T = Math.max(0, Math.min(1, r.traveled / r.maxRange));
        h = l.h0 * (1 - T) + 0.32 * T + 4 * T * (1 - T) * (1.15 + r.maxRange * 0.16) * c.arc;
      }
      const u = r.team === t.playerTeam || e.anchors.pointVisible(f, d);
      let m = f - l.x,
        x = h - l.y,
        p = d - l.z;
      const g = Math.hypot(m, x, p);
      g < 1e-4 || l.age <= a ? ((m = r.dir.x), (x = 0), (p = r.dir.y)) : ((m /= g), (x /= g), (p /= g));
      const y = l.mesh;
      (y.at(f, h, d), (y.a = u ? 1 : 0));
      const v = Math.min(1, l.age * 12 + 0.3);
      (y.scale3(c.scale[0] * v, c.scale[1] * v, c.scale[2] * v),
        c.yawSpin !== 0
          ? y.rot(0.25, l.age * c.yawSpin, 0)
          : y.rot(l.age * c.roll, -Math.atan2(p, m), Math.atan2(x, Math.hypot(m, p))));
      for (let k = 0; k < l.echoes.length; k++) {
        const M = l.echoes[k],
          S = Math.min(c.echoGap * (k + 1), Math.hypot(f - l.sx, d - l.sz)),
          b = v * (1 - 0.14 * (k + 1));
        (M.at(f - m * S, h - x * S, d - p * S)
          .scale3(c.scale[0] * b, c.scale[1] * b, c.scale[2] * b)
          .rot(y.rx, y.ry, y.rz),
          (M.a = u && S > c.echoGap * (k + 0.5) ? 0.85 - k * 0.25 : 0));
      }
      const _ = Math.hypot(m, p);
      if ((_ > 1e-4 && ((l.dx = m / _), (l.dz = p / _)), u)) {
        if (
          (c.ribbon &&
            (l.ribbon < 0
              ? ((l.ribbon = e.ribbons.start(
                  c.ribbon,
                  f,
                  h,
                  d,
                  l.colors.tail ?? l.colors.glow,
                  l.colors.tail2 ?? l.colors.deep,
                )),
                e.ribbons.setWidth(l.ribbon, c.ribbonWidth))
              : e.ribbons.move(l.ribbon, f, h, d)),
          c.halo > 0 &&
            e.sprites.draw(
              Ft.glow,
              f,
              h,
              d,
              c.halo * (0.9 + 0.1 * Math.sin(l.age * 40)),
              0,
              l.colors.glow,
              1.25,
              0.8,
              0.5,
            ),
          c.ground > 0 &&
            (l.decal < 0 && (l.decal = e.decals.hold(Xt.glow, 0.08)),
            e.decals
              .at(l.decal)
              .at(f, d)
              .radius(c.ground)
              .params(1.5)
              .color(l.colors.glow, 0.9, 0.8)
              .under(W.black, 0)),
          c.rate > 0)
        )
          for (l.acc += a * c.rate * e.density; l.acc >= 1;)
            ((l.acc -= 1), c.emit(e, l.colors, f, h, d, m, p));
      } else l.ribbon >= 0 && (e.ribbons.end(l.ribbon), (l.ribbon = -1));
      ((l.x = f), (l.y = h), (l.z = d), (l.shown = u));
    }
    const o = this.list;
    for (let r = o.length - 1; r >= 0; r--) {
      const l = o[r];
      l.seen !== s && (this.release(l), this.views.delete(l.id), (o[r] = o[o.length - 1]), o.pop());
    }
  }
  handle(t, e, s) {
    const i = this.k,
      a = this.views.get(t.id),
      o = Bb[t.visual],
      r = t.pos.x,
      l = t.pos.y;
    if (!o) return;
    const c = a ? a.colors : o.colors(2);
    let f = a ? a.y : 1.2;
    if (!a?.shown && !i.anchors.pointVisible(r, l)) return;
    const d = a ? a.dx : 1,
      h = a ? a.dz : 0;
    t.type === "projectileHit"
      ? (i.anchor(t.targetId) && (f = i.a.y + Math.min(i.a.height * 0.5, 3.2)),
        a && (a.hitAt = i.now),
        o.hit(
          i,
          c,
          r,
          f,
          l,
          t.targetId === e || (a !== void 0 && a.team === s && i.a.unit !== null && i.a.unit.kind === "hero"),
          d,
          h,
        ))
      : o.end(i, c, r, f, l, d, h, !a || a.hitAt < 0 || i.now - a.hitAt > 0.08);
  }
  get count() {
    return this.views.size;
  }
  reset() {
    for (const t of this.list) this.release(t);
    ((this.list.length = 0), this.views.clear());
  }
}

const Qr = Lt(16765002),
  Vd = Lt(16762910),
  qg = Lt(16773808),
  Xg = ws.panyue,
  JD = Lt(5816575),
  tz = Lt(2780400),
  Yg = Lt(10791150),
  Hb = Lt(5001126),
  ez = Lt(11065599),
  nz = Lt(16760928),
  Kg = Lt(16738858),
  Zg = Lt(16760944),
  tp = Lt(5813503),
  Qg = Lt(5828744),
  sz = Lt(2080864),
  iz = ws.yeque,
  J0 = ws.fengling,
  Jg = ws.chijin,
  t2 = ws.xingli,
  $b = Lt(16726568),
  e2 = Lt(16760928),
  Gb = 1.22;

function Vb(n, t) {
  const e = (n - t) / 0.22;
  return e <= 0 || e >= 1 ? 0 : Math.sin(e * Math.PI);
}

function oi(n, t, e, s) {
  t.acc += e * s * n.density;
  const i = Math.floor(t.acc);
  return ((t.acc -= i), i);
}

function Ks(n, t, e, s = 0.15) {
  const i = n.decals.hold(e, s);
  return (t.slots.push(i), i);
}

const n2 = { frost: 1.6, ember: 1.85, star: 2.1 };

function c8(n, t) {
  return Math.max(n.radius * t, 0.75 + (t - 1.3) * 0.9) + 0.15;
}

function f8(n, t) {
  return t.timeLeft < 5 && Number.isFinite(t.timeLeft) ? 0.55 + 0.45 * Math.cos(n.age * 9) : 1;
}

function Wb(n, t, e, s, i, a) {
  return {
    create(o, r) {
      const l = Ks(o, r, Xt.sigil, 0.3);
      o.decals.at(l).y(0.065).params(n, 1).color(t, 1.7, 0.85).under(W.shadow, 0.3);
    },
    update(o, r, l, c, f) {
      const d = f8(r, c),
        h = c8(l, s);
      o.decals
        .at(r.slots[0])
        .at(l.x, l.z)
        .radius(h)
        .rot(r.age * i)
        .alpha(0.85 * d);
      const u = r.phase + r.age * 2 * Math.sign(i),
        m = l.radius + 0.5;
      if (
        (o.sprites.icon(
          a,
          l.x + Math.cos(u) * m,
          l.y + l.height * 0.42 + Math.sin(r.age * 3) * 0.1,
          l.z + Math.sin(u) * m,
          0.46,
          0,
          e,
          1.2,
          0.85 * d,
          0.25,
          0.2,
        ),
        n === 0)
      )
        for (let x = oi(o, r, f, 1.6); x > 0; x--) {
          const p = o.rnd.next() * oe;
          o.particles
            .use(Mt.puff)
            .tint(W.frostHot, W.frost)
            .spawn(
              l.x + Math.cos(p) * h * 0.8,
              l.y + 0.15,
              l.z + Math.sin(p) * h * 0.8,
              Math.cos(p) * 0.3,
              0.05,
              Math.sin(p) * 0.3,
              1.2,
              0.6,
              1.4,
            );
        }
      else
        for (let x = oi(o, r, f, 3); x > 0; x--) {
          const p = o.rnd.next() * oe;
          o.particles
            .use(Mt.ember)
            .tint(e, t)
            .spawn(
              l.x + Math.cos(p) * h * 0.85,
              l.y + 0.15,
              l.z + Math.sin(p) * h * 0.85,
              0,
              o.rnd.range(0.8, 1.6),
              0,
              0.8,
              0.12,
              0.04,
            );
        }
    },
  };
}

const d8 = {
    stun: {
      create(n, t, e) {
        const s = e.y + e.height * 0.9,
          i = n.particles.use(Mt.bolt).tint(Vd, Qr);
        for (let a = 0; a < 4; a++) {
          const o = (a * oe) / 4 + 0.6;
          i.spawn(
            e.x + Math.cos(o) * 0.5,
            s + 0.2,
            e.z + Math.sin(o) * 0.3,
            Math.cos(o) * 2.5,
            1.5,
            Math.sin(o) * 1.5,
            0.3,
            0.5,
            0.8,
          );
        }
        n.particles.use(Mt.flash).tint(Vd).spawn(e.x, s, e.z, 0, 0, 0, 0.2, 0.8, 1.6);
      },
      update(n, t, e, s, i) {
        const a = e.y + e.height * 0.9,
          o = 0.5 + e.radius * 0.45;
        for (let r = 0; r < 3; r++) {
          const l = t.age * 5.2 + (r * oe) / 3,
            c = Math.sin(l) < 0 ? 0.75 : 1;
          n.sprites.icon(
            Ft.star,
            e.x + Math.cos(l) * o,
            a + Math.sin(l) * 0.14,
            e.z + Math.sin(l) * o * 0.5,
            0.62 * c,
            l * 1.3,
            Vd,
            1.25,
            c,
            0.15,
            0.6,
          );
        }
        for (let r = oi(n, t, i, 5); r > 0; r--)
          n.particles
            .use(Mt.glint)
            .tint(qg, Qr)
            .spawn(e.x + n.rnd.signed() * o, a, e.z + n.rnd.signed() * o * 0.5, 0, 0.5, 0, 0.4, 0.26, 0.06);
      },
    },
    airborne: {
      create(n, t) {
        const e = Ks(n, t, Xt.glow, 0.05);
        n.decals.at(e).params(1.2).color(W.black, 0, 0.9).under(W.shadow, 0.7);
      },
      update(n, t, e, s, i) {
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(e.radius + 0.7);
        for (let a = oi(n, t, i, 16); a > 0; a--) {
          const o = n.rnd.next() * oe;
          n.particles
            .use(Mt.streak)
            .tint(W.white, W.dust)
            .spawn(
              e.x + Math.cos(o) * e.radius,
              0.2,
              e.z + Math.sin(o) * e.radius,
              0,
              n.rnd.range(4, 8),
              0,
              0.25,
              0.1,
              0.04,
            );
        }
      },
    },
    root: {
      create(n, t, e) {
        const s = Ks(n, t, Xt.range, 0.1);
        n.decals.at(s).params(0.05, 8).color(Xg.glow, 1.8, 0.95).under(W.shadow, 0.45);
        for (let i = 0; i < 4; i++) {
          const a = n.glow.hold(qe.spike, sn.plain);
          (a.color(W.white, 1), t.meshes.push(a));
        }
        n.particles.use(Mt.dust);
        for (let i = 0; i < 4; i++)
          n.particles.spawn(
            e.x + n.rnd.signed() * 0.5,
            0.2,
            e.z + n.rnd.signed() * 0.5,
            n.rnd.signed(),
            1,
            n.rnd.signed(),
            0.5,
            0.5,
            1.1,
          );
      },
      update(n, t, e) {
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(e.radius + 0.6);
        const s = Math.min(1, t.age * 7);
        for (let i = 0; i < t.meshes.length; i++) {
          const a = t.phase + (i * oe) / t.meshes.length,
            o = e.radius + 0.25;
          t.meshes[i]
            .at(e.x + Math.cos(a) * o, -0.03, e.z + Math.sin(a) * o)
            .scale3(0.42, (0.85 + (i % 2) * 0.3) * s, 0.42)
            .rot(0, -a, 0.38);
        }
      },
      end(n, t) {
        for (const e of t.meshes) {
          n.particles.use(Mt.debris);
          for (let s = 0; s < 2; s++)
            n.particles.spawn(
              e.x,
              0.5,
              e.z,
              n.rnd.signed() * 2,
              n.rnd.range(1, 3),
              n.rnd.signed() * 2,
              0.6,
              0.2,
              0.16,
            );
        }
      },
    },
    slow: {
      create(n, t) {
        const e = Ks(n, t, Xt.swirl, 0.15);
        n.decals.at(e).params(3, 2.4).color(Yg, 0.9, 0.7).under(Hb, 0.18);
        const s = Ks(n, t, Xt.range, 0.15);
        n.decals.at(s).params(0.05, 12).color(Yg, 1.25, 0.75).under(W.shadow, 0.2);
      },
      update(n, t, e, s, i) {
        const a = Math.min(1, 0.5 + s.value),
          o = e.radius + 0.4 + s.value * 0.5;
        (n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(o)
          .alpha(0.45 + 0.3 * a),
          n.decals.at(t.slots[1]).at(e.x, e.z).radius(o));
        for (let r = oi(n, t, i, 5 + 6 * a); r > 0; r--) {
          const l = n.rnd.next() * oe;
          n.particles
            .use(Mt.streak)
            .tint(Yg, Hb)
            .spawn(
              e.x + Math.cos(l) * o * 0.75,
              e.y + n.rnd.range(0.5, 1),
              e.z + Math.sin(l) * o * 0.75,
              0,
              -1.5,
              0,
              0.4,
              0.16,
              0.05,
            );
        }
      },
    },
    shield: {
      create(n, t, e, s) {
        const i = n.glow.hold(qe.sphere, sn.hex),
          a = n.anchors.unit(s.sourceId),
          o = a !== void 0 && a.kind === "hero" && a.heroId === "panyue";
        (i.color(o ? nz : ez, 1.25, 0), (i.add = 0.4), t.meshes.push(i));
      },
      update(n, t, e, s) {
        const i = t.meshes[0],
          a = Math.min(1, t.age * 8),
          o = s.timeLeft < 0.8 ? 0.6 + 0.4 * Math.sin(t.age * 22) : 1,
          r = (e.radius + 0.75) * (0.6 + 0.4 * a);
        (i.at(e.x, e.y + e.height * 0.46, e.z).scale3(r, Math.max(r, e.height * 0.56), r),
          i.rot(0, t.age * 0.5, 0),
          (i.a = 0.85 * a * o));
      },
    },
    haste: {
      create(n, t) {
        const e = Ks(n, t, Xt.swirl, 0.2);
        n.decals.at(e).params(3, -1.8).color(J0.glow, 0.9, 0.4).under(J0.deep, 0.06);
      },
      update(n, t, e, s, i) {
        const a = e.unit;
        if (!a) return;
        const o = (a.pos.x - a.prevPos.x) / xo,
          r = (a.pos.y - a.prevPos.y) / xo,
          l = Math.hypot(o, r);
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(e.radius + 0.6)
          .alpha(l > 0.5 ? 0.2 : 0.42);
        for (let c = oi(n, t, i, l > 0.5 ? 26 : 16); c > 0; c--) {
          const f = n.rnd,
            d = f.signed() * (e.radius + 0.35),
            h = f.signed() * (e.radius + 0.35);
          l > 0.5
            ? n.particles
                .use(Mt.streak)
                .tint(J0.glow, J0.deep)
                .spawn(
                  e.x + d - (o / l) * 0.4,
                  e.y + f.range(0.2, 1.6),
                  e.z + h - (r / l) * 0.4,
                  -o * 0.7,
                  f.signed() * 0.3,
                  -r * 0.7,
                  0.34,
                  0.2,
                  0.07,
                )
            : n.particles
                .use(Mt.streak)
                .tint(W.white, J0.glow)
                .orbit(
                  e.x,
                  e.y + f.range(0.15, 0.75),
                  e.z,
                  e.radius + 0.3,
                  e.radius + 0.6,
                  f.next() * oe,
                  8,
                  f.range(0.3, 1),
                  0.44,
                  0.24,
                  0.07,
                );
        }
      },
    },
    burn: {
      update(n, t, e, s, i) {
        for (let a = oi(n, t, i, 18); a > 0; a--) {
          const o = n.rnd,
            r = e.x + o.signed() * e.radius * 0.8,
            l = e.z + o.signed() * e.radius * 0.8,
            c = e.y + o.range(0.2, e.height * 0.7);
          o.chance(0.7)
            ? n.particles.use(Mt.flame).spawn(r, c, l, 0, o.range(1, 2.2), 0, o.range(0.35, 0.55), 0.95, 0.4)
            : n.particles
                .use(Mt.ember)
                .tint(Zg, Kg)
                .spawn(r, c, l, o.signed() * 0.5, o.range(1, 2.5), o.signed() * 0.5, 0.6, 0.13, 0.04);
        }
      },
    },
    untargetable: {
      create(n, t) {
        const e = Ks(n, t, Xt.glow, 0.1);
        n.decals.at(e).params(1.2).color(W.black, 0, 0.9).under(W.ink, 0.75);
      },
      update(n, t, e, s, i) {
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(e.radius + 0.8);
        for (let a = oi(n, t, i, 20); a > 0; a--) {
          const o = n.rnd,
            r = o.next() * oe,
            l = e.radius * o.range(0.5, 1.2),
            c = o.range(0.1, 0.22);
          n.particles
            .use(Mt.inkRise)
            .spawn(
              e.x + Math.cos(r) * l,
              e.y + o.range(0.1, 1.5),
              e.z + Math.sin(r) * l,
              o.signed() * 0.4,
              o.range(0.4, 1.2),
              o.signed() * 0.4,
              0.5,
              c,
              c * 1.6,
            );
        }
      },
    },
    unstoppable: {
      create(n, t) {
        const e = Ks(n, t, Xt.range, 0.1);
        n.decals.at(e).params(0.05, 12).color(Qr, 1.6, 0.9).under(W.shadow, 0.3);
      },
      update(n, t, e, s, i) {
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(e.radius + 0.7);
        for (let a = oi(n, t, i, 22); a > 0; a--) {
          const o = n.rnd.next() * oe,
            r = e.radius + 0.35;
          n.particles
            .use(Mt.streak)
            .tint(qg, Qr)
            .spawn(
              e.x + Math.cos(o) * r,
              e.y + 0.1,
              e.z + Math.sin(o) * r,
              0,
              n.rnd.range(3.5, 6.5),
              0,
              0.4,
              0.14,
              0.05,
            );
        }
      },
    },
    recall: {
      create(n, t) {
        const c = Lt(0x36c2ff),
          e = Ks(n, t, Xt.range, 0.25);
        n.decals.at(e).params(2, 0).color(c, 1.18, 0.92).under(W.shadow, 0);
        const s = n.glow.hold(qe.pillar, sn.pillar);
        (s.color(c, 0.78, 0), (s.add = 0.24), (s.k = 1.2), t.meshes.push(s));
      },
      update(n, t, e, s, i) {
        const a = s.duration > 0 ? 1 - s.timeLeft / s.duration : 0,
          o = 1.85 - 0.85 * a,
          c = Lt(0x36c2ff);
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(o + 0.15);
        const r = t.meshes[0];
        (r.at(e.x, 0.05, e.z).scale3(o * 0.45, 2.6 + 4.2 * a, o * 0.45), (r.a = 0.1 + 0.26 * a));
        for (let l = oi(n, t, i, 2.2 + a * 1.8); l > 0; l--) {
          for (let k = 0; k < 2; k++)
            n.particles
              .use(Mt.glint)
              .tint(W.white, c)
              .orbit(e.x, 0.1, e.z, o, o * 0.4, n.rnd.next() * oe, 4.5, n.rnd.range(2, 3.6), 0.75, 0.22, 0.07);
        }
      },
    },
    restore: {
      create(n, t) {
        const e = Ks(n, t, Xt.range, 0.2);
        n.decals.at(e).params(0, 0).color(Lt(0x36eb9c), 1.12, 0.74).under(W.shadow, 0);
      },
      update(n, t, e, s, i) {
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(e.radius + 0.8);
        for (let o = oi(n, t, i, 16); o > 0; o--) {
          const r = n.rnd,
            l = r.next() * oe,
            c = r.range(0.5, e.radius + 0.6);
          r.chance(0.3)
            ? n.particles
                .use(Mt.plus)
                .spawn(
                  e.x + Math.cos(l) * c,
                  e.y + r.range(0.3, 1),
                  e.z + Math.sin(l) * c,
                  0,
                  r.range(1, 1.8),
                  0,
                  0.8,
                  0.26,
                  0.4,
                )
            : n.particles
                .use(Mt.glint)
                .tint(Qg, sz)
                .spawn(
                  e.x + Math.cos(l) * c,
                  e.y + r.range(0.1, 0.8),
                  e.z + Math.sin(l) * c,
                  0,
                  r.range(1.2, 2.4),
                  0,
                  0.8,
                  0.34,
                  0.08,
                );
        }
      },
    },
    fountain: {
      update(n, t, e, s, i) {
        const a = Fa(e.unit ? e.unit.team : 2);
        for (let o = oi(n, t, i, 8); o > 0; o--) {
          const r = n.rnd.next() * oe;
          n.particles
            .use(Mt.glint)
            .tint(a.glow, a.deep)
            .spawn(
              e.x + Math.cos(r) * (e.radius + 0.3),
              e.y + 0.1,
              e.z + Math.sin(r) * (e.radius + 0.3),
              0,
              n.rnd.range(1, 2.2),
              0,
              0.9,
              0.32,
              0.08,
            );
        }
      },
    },
    respawn_guard: {
      create(n, t) {
        const e = n.glow.hold(qe.sphere, sn.rim);
        (e.color(Qr, 1.2, 0), (e.add = 0.4), (e.k = 2.6), t.meshes.push(e));
        const s = Ks(n, t, Xt.range, 0.1);
        n.decals.at(s).params(0.04, 0).color(Qr, 1.7, 0.9).under(W.shadow, 0.25);
      },
      update(n, t, e, s, i) {
        const a = t.meshes[0],
          o = 1 + 0.05 * Math.sin(t.age * 6),
          r = (e.radius + 0.85) * o;
        (a.at(e.x, e.y + e.height * 0.46, e.z).scale3(r, Math.max(r, e.height * 0.58), r),
          (a.a = 0.75),
          n.decals
            .at(t.slots[0])
            .at(e.x, e.z)
            .radius(e.radius + 0.9));
        for (let l = oi(n, t, i, 6); l > 0; l--) {
          const c = n.rnd.next() * oe;
          n.particles
            .use(Mt.glint)
            .tint(qg, Qr)
            .spawn(
              e.x + Math.cos(c) * r,
              e.y + n.rnd.range(0.2, 1.8),
              e.z + Math.sin(c) * r,
              0,
              0.8,
              0,
              0.6,
              0.26,
              0.06,
            );
        }
      },
    },
    frost_insight: Wb(0, tz, JD, n2.frost, 0.35, Ft.frost),
    ember_might: Wb(1, Kg, Zg, n2.ember, -0.45, Ft.flame),
    star_blessing: {
      create(n, t) {
        const e = Ks(n, t, Xt.sigil, 0.3);
        n.decals.at(e).y(0.068).params(2, 1).color(Qr, 1.5, 0.75).under(W.shadow, 0.25);
      },
      update(n, t, e, s) {
        const i = f8(t, s);
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(c8(e, n2.star))
          .rot(t.age * 0.25)
          .alpha(0.75 * i);
        const a = n.lowQ ? 1 : 3,
          o = e.radius + 0.55;
        for (let r = 0; r < a; r++) {
          const l = t.phase + t.age * 1.7 + (r * oe) / 3,
            c = e.y + e.height * (0.45 + 0.18 * Math.sin(l + 0.6));
          n.sprites.icon(
            Ft.star8,
            e.x + Math.cos(l) * o,
            c,
            e.z + Math.sin(l) * o,
            0.42,
            t.age * 0.8,
            Vd,
            1.3,
            0.95 * i,
            0.15,
            0.2,
          );
        }
      },
    },
    xingli_mark: {
      create(n, t) {
        const e = Ks(n, t, Xt.zone, 0.12);
        n.decals.at(e).y(0.07).params(0, 0).color(t2.glow, 1.35, 0.72).under(t2.dark, 0.18);
      },
      update(n, t, e, s) {
        const i = Math.max(1, Math.min(3, s.stacks));
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(e.radius * (1.22 + i * 0.12))
          .alpha(0.38 + i * 0.18);
        const a = Math.min(1, t.age * 8),
          o = e.radius + 0.52;
        for (let r = 0; r < i; r++) {
          const l = t.phase - t.age * 2.6 + (r * oe) / 3,
            c = 0.42 * (r === i - 1 ? 0.65 + 0.35 * a : 1),
            f = e.y + e.height * 0.52 + Math.sin(t.age * 3.8 + r * 2.1) * 0.12;
          n.sprites.icon(
            Ft.diamond,
            e.x + Math.cos(l) * o,
            f,
            e.z + Math.sin(l) * o,
            c * 1.35,
            t.age * 2.4 + r,
            r === 2 ? t2.hot : t2.glow,
            1.7,
            0.96,
            0.4,
            0.2,
          );
        }
      },
    },
    tower_focus: {
      create(n, t) {
        const e = Ks(n, t, Xt.lock, 0.1);
        n.decals.at(e).y(0.075).color($b, 1.8, 0.95).under(W.shadow, 0.45);
      },
      update(n, t, e, s) {
        const i = Math.min(5, Math.max(1, s.stacks));
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(e.radius + 0.55 + 0.06 * i)
          .alpha(0.7 + 0.3 * Math.abs(Math.sin(t.age * (3 + i))));
        const a = e.radius + 0.5;
        for (let o = 0; o < i; o++) {
          const r = t.phase - t.age * 3 + (o * oe) / i;
          n.sprites.icon(
            Ft.diamond,
            e.x + Math.cos(r) * a,
            e.y + 0.4,
            e.z + Math.sin(r) * a,
            0.4,
            0,
            $b,
            1.3,
            1,
            0.2,
            0.2,
          );
        }
      },
    },
    panyue_passive: {
      update(n, t, e, s) {
        if (s.stacks < 2) return;
        const i = e.unit,
          a = i ? i.facing : 0;
        let o = e.x + Math.cos(a) * 0.55 + Math.sin(a) * 0.38,
          r = e.y + e.height * 0.42,
          l = e.z + Math.sin(a) * 0.55 - Math.cos(a) * 0.38;
        i &&
          n.anchors.attach?.(i.id, "handL", n.v) &&
          ((o = n.v.x + Math.cos(a) * 0.12), (r = n.v.y - 0.12), (l = n.v.z + Math.sin(a) * 0.12));
        const c = 0.62 + 0.14 * Math.sin(t.age * 9);
        (n.sprites.icon(Ft.glow, o, r, l, c * 1.25, 0, Xg.hot, 1.9, 0.95, 0.6, 0.45),
          n.sprites.draw(Ft.spark, o, r, l, c * 1.15, t.age * 1.5, Xg.hot, 1.6, 0.9, 0.7, 0.46));
      },
    },
    chijin_ember: {
      update(n, t, e, s, i) {
        const a = e.unit,
          o = a ? a.facing : 0;
        let r = e.x - Math.sin(o) * 0.45,
          l = e.y + e.height * 0.95,
          c = e.z + Math.cos(o) * 0.45;
        a && n.anchors.attach?.(a.id, "weapon", n.v) && ((r = n.v.x), (l = n.v.y), (c = n.v.z));
        const f = 0.68 + 0.18 * Math.sin(t.age * 13);
        (n.sprites.icon(Ft.glow, r, l, c, f * 1.15, 0, Jg.glow, 1.9, 0.9, 0.55, 0.4),
          n.sprites.draw(Ft.spark, r, l, c, f * 1.08, t.age * 3.4, Jg.hot, 2.0, 0.95, 0.72, 0.41));
        for (let d = oi(n, t, i, 8); d > 0; d--) {
          const h = n.rnd;
          n.particles
            .use(Mt.spark)
            .tint(h.chance(0.55) ? Jg.hot : Jg.glow, Jg.deep)
            .spawn(
              r + h.signed() * 0.16,
              l + h.signed() * 0.16,
              c + h.signed() * 0.16,
              h.signed() * 1.9,
              h.range(0.6, 2.6),
              h.signed() * 1.9,
              0.26,
              0.1,
              0.03,
            );
        }
      },
    },
    chijin_blaze: {
      create(n, t) {
        for (let k = 0; k < 2; k++) {
          const sh = n.glow.hold(qe.axeShard, sn.solid);
          (sh.color(Jg.hot, 1.28, 0.92), (sh.add = 0.24), t.meshes.push(sh));
        }
      },
      update(n, t, e, s, i) {
        const rad = e.radius + 0.62;
        for (let k = 0; k < t.meshes.length; k++) {
          const sh = t.meshes[k],
            ang = t.phase - t.age * 7.8 + k * Math.PI;
          (sh
            .at(e.x + Math.cos(ang) * rad, e.y + 0.85 + Math.sin(t.age * 6 + k * 2) * 0.2, e.z + Math.sin(ang) * rad)
            .scale(0.72)
            .rot(0.24, -ang, 0.45),
            (sh.a = 0.92));
        }
        for (let a = oi(n, t, i, 14); a > 0; a--) {
          const o = n.rnd,
            r = o.next() * oe,
            l = e.radius + o.range(0.18, 0.55);
          n.particles
            .use(Mt.streak)
            .tint(o.chance(0.5) ? Jg.hot : Jg.glow, Jg.deep)
            .orbit(
              e.x,
              e.y + o.range(0.35, 1.25),
              e.z,
              l,
              l + 0.35,
              r,
              -13,
              o.range(0.15, 0.9),
              o.range(0.2, 0.3),
              0.28,
              0.08,
            );
        }
      },
    },
    fengling_gale: {
      create(n, t) {
        const e = Ks(n, t, Xt.marqueeBox, 0.18);
        n.decals.at(e).y(0.07).params(0, 0).color(J0.glow, 1.45, 0).under(J0.dark, 0.35);
      },
      update(n, t, e, s) {
        const i = Math.max(1, Math.min(5, s.stacks)),
          a = i >= 5;
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(e.radius * 1.45)
          .color(a ? J0.accent : J0.glow, 1.45, a ? 0.86 : 0);
        const o = e.radius + 0.55;
        for (let r = 0; r < i; r++) {
          const l = t.phase + t.age * (a ? 6.2 : 3.6) + (r * oe) / i;
          n.sprites.icon(
            r % 2 === 0 ? Ft.chevron : Ft.diamond,
            e.x + Math.cos(l) * o,
            e.y + e.height * 0.44 + Math.sin(l * 2.5 + r) * 0.1,
            e.z + Math.sin(l) * o,
            a ? 0.48 : 0.4,
            -l - Math.PI / 2,
            a ? J0.accent : r % 2 === 0 ? J0.hot : J0.glow,
            a ? 1.65 : 1.4,
            0.96,
            0.35,
            0.2,
          );
        }
      },
    },
    fengling_crit: {
      update(n, t, e) {
        const s = e.unit,
          i = s ? s.facing : 0;
        let a = e.x + Math.cos(i) * 0.72,
          o = e.y + e.height * 0.62,
          r = e.z + Math.sin(i) * 0.72;
        s &&
          n.anchors.attach?.(s.id, "muzzle", n.v) &&
          ((a = n.v.x + Math.cos(i) * 0.22), (o = n.v.y), (r = n.v.z + Math.sin(i) * 0.22));
        const l = 0.62 + 0.14 * Math.sin(t.age * 12);
        n.sprites.icon(Ft.lock, a, o, r, l * 1.35, -t.age * 3.8, J0.accent, 1.85, 1, 0.48, 0.32);
        n.sprites.draw(Ft.plus, a, o, r, l * 0.85, t.age * 4.5, J0.hot, 1.9, 0.96, 0.6, 0.34);
      },
    },
    yeque_shadow: {
      create(n, t) {
        const e = Ks(n, t, Xt.glow, 0.2);
        n.decals.at(e).params(1.3).color(W.black, 0, 0.8).under(W.ink, 0.55);
      },
      update(n, t, e, s, i) {
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(e.radius + 0.75);
        const a = Math.max(Vb(t.age, 0.1), Vb(t.age, 0.5)),
          o = e.unit;
        if (a > 0 && o) {
          const r = o.facing;
          let l = e.x + Math.cos(r) * 0.4 - Math.sin(r) * 0.35,
            c = e.y + e.height * 0.5,
            f = e.z + Math.sin(r) * 0.4 + Math.cos(r) * 0.35;
          (n.anchors.attach?.(o.id, "weapon", n.v) && ((l = n.v.x), (c = n.v.y), (f = n.v.z)),
            n.sprites.draw(Ft.spark, l, c, f, 0.4 + a * 0.55, 0.4, iz.hot, 2.1, a, 0.75, 0.45));
        }
        for (let r = oi(n, t, i, 6); r > 0; r--) {
          const l = n.rnd,
            c = l.range(0.08, 0.16);
          n.particles
            .use(Mt.inkRise)
            .spawn(
              e.x + l.signed() * e.radius,
              e.y + l.range(0.1, 0.6),
              e.z + l.signed() * e.radius,
              0,
              l.range(0.5, 1.1),
              0,
              0.6,
              c,
              c * 1.3,
            );
        }
      },
    },
    monkey_eating: {
      create(n, t) {
        const mesh = new Sn(mkBananaGeo(), xsPoleMat());
        mesh.castShadow = !0;
        n.ctx.layers.fx.add(mesh);
        t._mkBanMesh = mesh;
      },
      update(n, t, e, s, i) {
        const mesh = t._mkBanMesh;
        if (!mesh) return;
        const u = Math.max(0, Math.min(1, 1 - s.timeLeft / Math.max(0.1, s.duration))),
          f = e.unit ? e.unit.facing : 0,
          cf = Math.cos(f),
          sf = Math.sin(f),
          lx = -sf,
          lz = cf;
        if (u < 0.72) {
          // 吃香蕉阶段：香蕉举在嘴边一晃一晃地被咬短，并冒出金黄色碎屑
          const chew = Math.sin(u * Math.PI * 10),
            bx = e.x + cf * 0.44 + lx * 0.16,
            by = e.y + e.height * 0.67 + chew * 0.08,
            bz = e.z + sf * 0.44 + lz * 0.16,
            bite = 1.25 * (1 - 0.34 * (u / 0.72));
          mesh.position.set(bx, by, bz);
          mesh.rotation.set(0.25 + chew * 0.22, -f + 0.6, -0.45 + chew * 0.15);
          mesh.scale.set(1.22, bite, 1.22);
          for (let k = oi(n, t, i, 12); k > 0; k--) {
            const o = n.rnd;
            n.particles
              .use(Mt.mote)
              .tint(MkC.hot, MkC.accent)
              .spawn(
                bx + o.signed() * 0.14,
                by + o.signed() * 0.1,
                bz + o.signed() * 0.14,
                o.signed() * 1.4,
                o.range(0.4, 1.6),
                o.signed() * 1.4,
                0.32,
                0.15,
                0.04,
              );
          }
        } else {
          // 丢香蕉皮阶段：从手边划一道小弧线翻转着砸到轮椅底下的地面
          const tu = (u - 0.72) / 0.28,
            arc = Math.sin(tu * Math.PI),
            bx = e.x + cf * (0.44 * (1 - tu)) + lx * (0.16 + 0.42 * arc),
            by = e.y + e.height * 0.67 * (1 - tu) + arc * 0.52 + 0.08 * tu,
            bz = e.z + sf * (0.44 * (1 - tu)) + lz * (0.16 + 0.42 * arc);
          mesh.position.set(bx, by, bz);
          mesh.rotation.set(tu * Math.PI * 2.6, -f + tu * 2.2, tu * Math.PI * 1.8);
          mesh.scale.set(1.15, 0.85, 1.15);
        }
      },
      end(n, t) {
        if (t._mkBanMesh) {
          n.ctx.layers.fx.remove(t._mkBanMesh);
          t._mkBanMesh = null;
        }
      },
    },
    monkey_ult: {
      create(n, t) {
        const ring = Ks(n, t, Xt.range, 0.16);
        n.decals.at(ring).y(0.08).params(0.028, 0).color(W.goldHot, 1.9, 0.92).under(MkC.deep, 0.38);
        const fill = Ks(n, t, Xt.zone, 0.16);
        n.decals.at(fill).y(0.06).params(0, 0).color(MkC.accent, 0.9, 0.2).under(MkC.dark, 0.08);
        t._mkA = new dt();
        t._mkB = new dt();
      },
      update(n, t, e, s, i) {
        const rng = e.unit?.stats?.attackRange ?? 3.6;
        n.decals.at(t.slots[0]).at(e.x, e.z).radius(rng);
        n.decals.at(t.slots[1]).at(e.x, e.z).radius(rng);
        // 大招期间仅在掏出金箍棒时，沿棒身持续迸射金星流光
        const uid = e.unit ? e.unit.id : e.id,
          att = n.anchors?.attach;
        if (att && uid != null && t._mkA && t._mkB && att(uid, "handR", t._mkA) && att(uid, "muzzle", t._mkB)) {
          const dx = t._mkB.x - t._mkA.x,
            dy = t._mkB.y - t._mkA.y,
            dz = t._mkB.z - t._mkA.z,
            len = Math.hypot(dx, dy, dz);
          if (len > 0.28) {
            for (let k = oi(n, t, i, 26); k > 0; k--) {
              const o = n.rnd,
                u = o.range(0.05, 1.05),
                px = t._mkA.x + dx * u + o.signed() * 0.1,
                py = t._mkA.y + dy * u + o.signed() * 0.1,
                pz = t._mkA.z + dz * u + o.signed() * 0.1;
              n.particles
                .use(o.next() < 0.6 ? Mt.spark : Mt.mote)
                .tint(W.goldHot, MkC.glow)
                .spawn(
                  px,
                  py,
                  pz,
                  o.signed() * 1.4,
                  o.range(0.6, 2.2),
                  o.signed() * 1.4,
                  o.range(0.22, 0.38),
                  o.range(0.14, 0.26),
                  0.04,
                );
            }
          }
        }
      },
    },
    slime_regen: {
      create(n, t) {
        const ring = Ks(n, t, Xt.ring, 0.14);
        n.decals.at(ring).y(0.05).params(1, 0.14).color(W.heal, 1.5, 0.65).under(SlC.deep, 0.25);
      },
      update(n, t, e, s, i) {
        n.decals.at(t.slots[0]).at(e.x, e.z).radius(e.radius * (1.35 + 0.1 * Math.sin(t.age * 6)));
        for (let k = oi(n, t, i, 6); k > 0; k--) {
          const o = n.rnd,
            a = o.next() * oe;
          n.particles
            .use(Mt.mote)
            .tint(W.heal, SlC.hot)
            .spawn(e.x + Math.cos(a) * e.radius * 0.9, 0.25, e.z + Math.sin(a) * e.radius * 0.9, 0, o.range(0.9, 1.9), 0, 0.45, 0.18, 0.05);
        }
      },
    },
    slime_wall_bounce: {
      create(n, t) {
        const ring = Ks(n, t, Xt.ring, 0.08);
        n.decals.at(ring).y(0.08).params(1, 0.22).color(W.goldHot, 3.0, 0.95).under(SlC.deep, 0.5);
      },
      update(n, t, e) {
        const pulse = 1.45 + 0.28 * Math.sin(t.age * 28);
        n.decals.at(t.slots[0]).at(e.x, e.z).radius(e.radius * pulse);
      },
    },
    slime_ball_charge: {
      create(n, t) {
        const ring = Ks(n, t, Xt.ring, 0.12);
        n.decals.at(ring).y(0.07).params(1, 0.2).color(SlC.hot, 2.2, 0.88).under(SlC.deep, 0.4);
      },
      update(n, t, e, bf, i) {
        const p = bf ? Math.max(0, Math.min(1, (bf.duration - bf.timeLeft) / Math.max(0.1, bf.duration))) : 0.5;
        n.decals.at(t.slots[0]).at(e.x, e.z).radius(e.radius * (1.2 + 0.75 * p));
        for (let k = oi(n, t, i, 8 + 12 * p); k > 0; k--) {
          const o = n.rnd,
            a = o.next() * oe,
            d = e.radius * (1.3 + 0.6 * p);
          n.particles
            .use(Mt.mote)
            .tint(W.goldHot, SlC.hot)
            .spawn(e.x + Math.cos(a) * d, o.range(0.2, 0.9), e.z + Math.sin(a) * d, -Math.cos(a) * 2.2, o.range(0.3, 1.0), -Math.sin(a) * 2.2, 0.28, 0.18, 0.04);
        }
      },
    },
    slime_cling: {
      create(n, t) {
        const ring = Ks(n, t, Xt.ring, 0.1);
        n.decals.at(ring).y(0.07).params(1, 0.16).color(SlC.hot, 2.1, 0.85).under(SlC.deep, 0.4);
      },
      update(n, t, e) {
        n.decals.at(t.slots[0]).at(e.x, e.z).radius(e.radius * (1.42 + 0.14 * Math.sin(t.age * 24)));
      },
    },
    slime_puddle: {
      create(n, t) {
        const outer = Ks(n, t, Xt.range, 0.16);
        n.decals.at(outer).y(0.07).params(0.04, 0).color(SlC.hot, 2.2, 0.92).under(SlC.deep, 0.45);
        const fill = Ks(n, t, Xt.zone, 0.16);
        n.decals.at(fill).y(0.05).params(0, 0).color(SlC.glow, 1.45, 0.52).under(SlC.deep, 0.3);
        const sw = Ks(n, t, Xt.swirl, 0.16);
        n.decals.at(sw).y(0.06).params(3, 1.5).color(SlC.hot, 1.6, 0.46).under(SlC.dark, 0.2);
      },
      update(n, t, e, s, i) {
        const r = 2.95,
          pulse = 0.97 + 0.04 * Math.sin(t.age * 7.5);
        n.decals.at(t.slots[0]).at(e.x, e.z).radius(r * pulse);
        n.decals.at(t.slots[1]).at(e.x, e.z).radius(r * 0.98);
        n.decals.at(t.slots[2]).at(e.x, e.z).radius(r * 0.88).rot(t.age * 1.1, 1);
        for (let k = oi(n, t, i, 14); k > 0; k--) {
          const o = n.rnd,
            a = o.next() * oe,
            d = o.range(0.3, r * 0.88);
          n.particles
            .use(Mt.mote)
            .tint(k % 2 === 0 ? SlC.hot : W.heal, SlC.accent)
            .spawn(e.x + Math.cos(a) * d, 0.14, e.z + Math.sin(a) * d, o.signed() * 0.4, o.range(1.0, 2.3), o.signed() * 0.4, 0.48, 0.22, 0.06);
        }
      },
    },
    slime_absorbed: {
      create(n, t) {
        const ring = Ks(n, t, Xt.ring, 0.12);
        n.decals.at(ring).y(0.08).params(1, 0.2).color(W.goldHot, 2.5, 0.92).under(SlC.deep, 0.5);
      },
      update(n, t, e) {
        n.decals.at(t.slots[0]).at(e.x, e.z).radius(e.radius * (1.5 + 0.16 * Math.sin(t.age * 18)));
      },
    },
    magnet_red_mark: {
      create(n, t) {
        const ring = Ks(n, t, Xt.ring, 0.14);
        n.decals.at(ring).y(0.07).params(1, 0.18).color(MagC.hot, 2.4, 0.9).under(MagC.deep, 0.45);
      },
      update(n, t, e, s, i) {
        n.decals.at(t.slots[0]).at(e.x, e.z).radius(e.radius * (1.35 + 0.15 * Math.sin(t.age * 10)));
        for (let k = oi(n, t, i, 8); k > 0; k--) {
          const o = n.rnd,
            a = o.next() * oe;
          n.particles
            .use(Mt.mote)
            .tint(MagC.hot, MagC.accent)
            .spawn(e.x + Math.cos(a) * e.radius * 0.9, o.range(0.5, 1.6), e.z + Math.sin(a) * e.radius * 0.9, o.signed() * 0.4, o.range(0.6, 1.5), o.signed() * 0.4, 0.34, 0.18, 0.04);
        }
      },
    },
    magnet_s1_spin: {
      create(n, t) {
        // 透明圆形范围警示：全圆透明底 + 外环边界 + 内圈/外环分界线 + 实心磁铁落点环（全部挂在 60fps 插值锚点上）
        const fill = Ks(n, t, Xt.zone, 0.05);
        n.decals.at(fill).y(0.05).params(0, 0).color(MagC.glow, 1.0, 0.18).under(MagC.dark, 0.1);
        const outer = Ks(n, t, Xt.range, 0.07);
        n.decals.at(outer).y(0.07).params(0.036, 0).color(MagC.accent, 1.85, 0.8).under(MagC.deep, 0.4);
        const inner = Ks(n, t, Xt.range, 0.065);
        n.decals.at(inner).y(0.065).params(0.024, 18).color(MagC.glow, 1.35, 0.64).under(MagC.dark, 0.25);
        const ring = Ks(n, t, Xt.ring, 0.1);
        n.decals.at(ring).y(0.08).params(1, 0.2).color(MagC.accent, 2.0, 0.86).under(MagC.deep, 0.35);
      },
      update(n, t, e) {
        const u = e.unit,
          sp = u?.h?._mgSpin,
          ang = sp ? (sp.smoothAng ?? sp.curAng) : (u?.facing ?? 0),
          swept = sp ? (sp.smoothSwept ?? sp.swept) : 0,
          hot = swept >= Math.PI,
          outerR = sp?.outerR ?? 5.4,
          innerR = sp?.innerR ?? outerR * 0.575,
          tx = e.x + Math.cos(ang) * outerR,
          tz = e.z + Math.sin(ang) * outerR;
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(outerR)
          .color(hot ? MagC.hot : MagC.glow, hot ? 1.4 : 1.0, hot ? 0.25 : 0.18);
        n.decals
          .at(t.slots[1])
          .at(e.x, e.z)
          .radius(outerR * (hot ? 1.0 + 0.014 * Math.sin(t.age * 16) : 1.0))
          .color(hot ? MagC.hot : MagC.accent, hot ? 2.5 : 1.85, hot ? 0.92 : 0.8);
        n.decals
          .at(t.slots[2])
          .at(e.x, e.z)
          .radius(innerR)
          .rot(t.age * (hot ? 2.2 : 1.0), 1)
          .color(hot ? MagC.accent : MagC.glow, hot ? 1.95 : 1.35, 0.64);
        n.decals
          .at(t.slots[3])
          .at(tx, tz)
          .radius(hot ? 1.12 : 0.82)
          .color(hot ? MagC.hot : MagC.accent, hot ? 2.8 : 1.9, 0.9);
      },
    },
    magnet_stick_debuff: {
      create(n, t, e) {
        const ring = Ks(n, t, Xt.ring, 0.12);
        n.decals.at(ring).y(0.07).params(1, 0.18).color(MagC.glow, 2.4, 0.92).under(MagC.hot, 0.48);
        const mesh = new Sn(mgStickGeo(), xsPoleMat());
        mesh.castShadow = !0;
        mesh.position.set(e.x, e.y + Math.max(1.2, e.height * 0.95), e.z);
        mesh.scale.setScalar(1.08);
        n.ctx.layers.fx.add(mesh);
        t._mgAttachedMesh = mesh;
      },
      update(n, t, e) {
        const blink = t.age % 0.4 < 0.2;
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(e.radius * (1.32 + 0.12 * Math.sin(t.age * 14)))
          .color(blink ? MagC.hot : MagC.glow, 2.4, 0.9);
        if (t._mgAttachedMesh) {
          const orbAng = t.age * 3.8 + t.phase,
            orbR = e.radius * 0.55;
          t._mgAttachedMesh.position.set(
            e.x + Math.cos(orbAng) * orbR,
            e.y + Math.max(1.25, e.height * 0.88) + 0.08 * Math.sin(t.age * 7),
            e.z + Math.sin(orbAng) * orbR,
          );
          t._mgAttachedMesh.rotation.set(0.55, orbAng + Math.PI * 0.5, 0.35);
        }
      },
      end(n, t) {
        if (t._mgAttachedMesh) {
          n.ctx.layers.fx.remove(t._mgAttachedMesh);
          t._mgAttachedMesh = null;
        }
      },
    },
    magnet_s2_pull: {
      create(n, t) {
        const sw = Ks(n, t, Xt.swirl, 0.12);
        n.decals.at(sw).y(0.06).params(3, 1.6).color(MagC.glow, 2.2, 0.72).under(MagC.hot, 0.32);
        t._mgAnc = { x: 0, y: 0, z: 0, height: 1.4 };
      },
      update(n, t, e, s, i) {
        n.decals.at(t.slots[0]).at(e.x, e.z).radius(e.radius * 2.3).rot(-t.age * 4.5, 1);
        const sticks = e.unit?.h?._mgSticks;
        if (sticks && sticks.length > 0) {
          const sx = e.x,
            sy = e.y + Math.max(1.05, e.height * 0.58),
            sz = e.z,
            anc = t._mgAnc || (t._mgAnc = { x: 0, y: 0, z: 0, height: 1.4 });
          for (let j = 0; j < sticks.length; j++) {
            const st = sticks[j];
            if (!st) continue;
            const attached = st.state === "attached" && st.targetId >= 0;
            let tx = st.pos.x,
              ty = 0.76,
              tz = st.pos.y;
            if (attached && n.anchors.get(st.targetId, anc)) {
              tx = anc.x;
              ty = anc.y + Math.max(0.95, anc.height * 0.52);
              tz = anc.z;
            }
            const dx = tx - sx,
              dz = tz - sz,
              dist = Math.hypot(dx, dz);
            if (dist > 0.18) {
              const px = -dz / dist,
                pz = dx / dist,
                wobble = Math.sin(t.age * 11 + j * 1.9),
                bow = Math.min(1.55, 0.24 + dist * 0.13) * (attached ? 1.15 : 0.92),
                lift = 0.24 + 0.1 * wobble;
              // 中心强磁核心束 + 左右对称红蓝弯曲磁感线
              n.ribbons.line($n.link, sx, sy, sz, tx, ty, tz, attached ? MagC.accent : MagC.glow, attached ? 1.4 : 1.05);
              n.ribbons.curve($n.link, sx, sy, sz, tx, ty, tz, px * bow, lift, pz * bow, MagC.hot, MagC.glow, attached ? 1.18 : 0.88);
              n.ribbons.curve($n.link, sx, sy, sz, tx, ty, tz, -px * bow, 0.24 - 0.1 * wobble, -pz * bow, MagC.glow, MagC.hot, attached ? 1.18 : 0.88);
              // 沿磁感线飞回智慧磁铁的能量光点
              const flow = (t.age * 2.8 + j * 0.43) % 1,
                u = 1 - flow,
                arc = Math.sin(u * Math.PI);
              n.sprites.draw(
                Ft.glow,
                sx + dx * u + px * bow * arc * (j % 2 === 0 ? 1 : -1),
                sy + (ty - sy) * u + lift * arc,
                sz + dz * u + pz * bow * arc * (j % 2 === 0 ? 1 : -1),
                attached ? 0.56 : 0.42,
                0,
                attached ? MagC.hot : MagC.glow,
                2.5,
                0.92,
                0.85,
              );
            }
          }
        }
        for (let k = oi(n, t, i, 12); k > 0; k--) {
          const o = n.rnd,
            a = o.next() * oe,
            d = o.range(1.6, 3.0);
          n.particles
            .use(Mt.mote)
            .tint(k % 2 === 0 ? MagC.glow : MagC.hot, MagC.accent)
            .spawn(e.x + Math.cos(a) * d, o.range(0.3, 1.3), e.z + Math.sin(a) * d, -Math.cos(a) * 5.2, o.range(0.2, 0.8), -Math.sin(a) * 5.2, 0.3, 0.16, 0.04);
        }
      },
    },
    magnet_ult: {
      create(n, t) {
        const ring = Ks(n, t, Xt.ring, 0.12);
        n.decals.at(ring).y(0.08).params(1, 0.22).color(MagC.glow, 2.8, 0.92).under(MagC.hot, 0.5);
      },
      update(n, t, e, s, i) {
        n.decals.at(t.slots[0]).at(e.x, e.z).radius(e.radius * (1.5 + 0.35 * Math.sin(t.age * 20)));
        for (let k = oi(n, t, i, 20); k > 0; k--) {
          const o = n.rnd,
            a = o.next() * oe;
          n.particles
            .use(Mt.star)
            .tint(k % 2 === 0 ? MagC.accent : MagC.glow, MagC.hot)
            .spawn(e.x + Math.cos(a) * o.range(0.3, 1.4), o.range(0.2, 2.2), e.z + Math.sin(a) * o.range(0.3, 1.4), o.signed() * 0.8, o.range(4.0, 9.5), o.signed() * 0.8, 0.4, 0.22, 0.05);
        }
      },
    },
    magnet_ult_victim: {
      create(n, t) {
        const ring = Ks(n, t, Xt.ring, 0.1);
        n.decals.at(ring).y(0.08).params(1, 0.2).color(MagC.hot, 2.9, 0.94).under(MagC.deep, 0.55);
      },
      update(n, t, e, s, i) {
        n.decals.at(t.slots[0]).at(e.x, e.z).radius(e.radius * (1.4 + 0.22 * Math.sin(t.age * 26)));
        for (let k = oi(n, t, i, 14); k > 0; k--) {
          const o = n.rnd,
            a = o.next() * oe;
          n.particles
            .use(Mt.star)
            .tint(MagC.hot, MagC.accent)
            .spawn(e.x + Math.cos(a) * 0.7, o.range(0.4, 2.4), e.z + Math.sin(a) * 0.7, o.signed() * 1.4, o.range(2.0, 6.0), o.signed() * 1.4, 0.32, 0.2, 0.05);
        }
      },
    },
    // ── 装备被动持续特效（依托英雄头/手掌/腿部挂点）──
    // 电击棒 / 电蚊拍：带电上膛期间双手亮起蓝白色电光与电弧火花
    item_spellblade: {
      update(n, t, e, s, i) {
        const u = e.unit;
        if (!u) return;
        const pulse = 0.85 + 0.25 * Math.sin(t.age * 20),
          spawns = oi(n, t, i, 14);
        for (let side = 0; side < 2; side++) {
          const bone = side === 0 ? "handR" : "handL";
          if (!n.anchors.attach?.(u.id, bone, n.v)) continue;
          const hx = n.v.x,
            hy = n.v.y,
            hz = n.v.z;
          n.sprites.draw(Ft.glow, hx, hy, hz, 0.58 * pulse, 0, ItemC.elecGlow, 2.1, 0.82, 0.75, 0.08);
          n.sprites.draw(Ft.spark, hx, hy, hz, 0.42 * pulse, t.age * (side === 0 ? 7 : -7), ItemC.elecHot, 2.4, 0.9, 0.9, 0.1);
          if (side === 0) {
            for (let k = spawns; k > 0; k--) {
              const o = n.rnd;
              n.particles
                .use(Mt.spark)
                .tint(ItemC.elecHot, ItemC.elecGlow)
                .spawn(hx + o.signed() * 0.14, hy + o.signed() * 0.14, hz + o.signed() * 0.14, o.signed() * 1.5, o.range(0.3, 1.8), o.signed() * 1.5, 0.22, 0.14, 0.04);
            }
          }
        }
      },
    },
    // 拆迁大锤：第 3 击重砸就绪期间双手燃起橙金重击强光
    item_smash_ready: {
      update(n, t, e, s, i) {
        const u = e.unit;
        if (!u) return;
        const pulse = 0.88 + 0.22 * Math.sin(t.age * 16),
          spawns = oi(n, t, i, 12);
        for (let side = 0; side < 2; side++) {
          const bone = side === 0 ? "handR" : "handL";
          if (!n.anchors.attach?.(u.id, bone, n.v)) continue;
          const hx = n.v.x,
            hy = n.v.y,
            hz = n.v.z;
          n.sprites.draw(Ft.glow, hx, hy, hz, 0.64 * pulse, 0, ItemC.smGlow, 2.2, 0.86, 0.7, 0.08);
          n.sprites.draw(Ft.burst, hx, hy, hz, 0.46 * pulse, t.age * (side === 0 ? 5 : -5), ItemC.smHot, 2.3, 0.88, 0.85, 0.1);
          if (side === 0) {
            for (let k = spawns; k > 0; k--) {
              const o = n.rnd;
              n.particles
                .use(Mt.ember)
                .tint(ItemC.smHot, ItemC.smGlow)
                .spawn(hx + o.signed() * 0.16, hy + o.signed() * 0.12, hz + o.signed() * 0.16, o.signed() * 1.1, o.range(0.8, 2.2), o.signed() * 1.1, 0.32, 0.15, 0.04);
            }
          }
        }
      },
    },
    // 浓敌敌畏：被腐蚀的敌人周身环绕绿色毒气烟雾与毒泡
    item_mr_shred: {
      create(n, t) {
        const ring = Ks(n, t, Xt.swirl, 0.18);
        n.decals.at(ring).y(0.06).params(2.5, 1.4).color(ItemC.toxGlow, 1.5, 0.65).under(ItemC.toxDeep, 0.35);
      },
      update(n, t, e, s, i) {
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(e.radius + 0.72)
          .rot(t.age * 1.6);
        for (let k = oi(n, t, i, 20); k > 0; k--) {
          const o = n.rnd,
            ang = o.next() * oe,
            rad = e.radius * o.range(0.55, 1.18),
            cy = e.y + o.range(0.2, Math.max(1.2, e.height * 0.85));
          if (o.chance(0.65)) {
            n.particles
              .use(Mt.puff)
              .tint(ItemC.toxGlow, ItemC.toxDeep)
              .orbit(
                e.x,
                cy,
                e.z,
                rad,
                rad + 0.35,
                ang,
                o.range(2.2, 4.2),
                o.range(0.5, 1.25),
                o.range(0.55, 0.85),
                o.range(0.32, 0.54),
                o.range(0.7, 1.05),
              );
          } else {
            n.particles
              .use(Mt.mote)
              .tint(ItemC.toxHot, ItemC.toxGlow)
              .spawn(
                e.x + Math.cos(ang) * rad,
                cy,
                e.z + Math.sin(ang) * rad,
                o.signed() * 0.45,
                o.range(0.8, 2.0),
                o.signed() * 0.45,
                0.55,
                0.15,
                0.05,
              );
          }
        }
        // 环绕毒气图标粒（贴身慢转，保证低画质下也一眼辨认）
        for (let g = 0; g < 2; g++) {
          const ang = t.phase + t.age * 2.4 + g * Math.PI,
            r = e.radius + 0.42;
          n.sprites.draw(
            Ft.smoke,
            e.x + Math.cos(ang) * r,
            e.y + e.height * (0.35 + g * 0.26) + Math.sin(t.age * 3.5 + g) * 0.12,
            e.z + Math.sin(ang) * r,
            0.55,
            t.age * (g === 0 ? 0.9 : -0.9),
            ItemC.toxGlow,
            1.35,
            0.52,
            0.25,
            0.05,
          );
        }
      },
    },
    doll_overclock: {
      create(n, t) {
        const ring = Ks(n, t, Xt.swirl, 0.18);
        n.decals.at(ring).y(0.06).params(3, 1.6).color(DlC.hot, 2.0, 0.85).under(DlC.deep, 0.4);
      },
      update(n, t, e, s, i) {
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(e.radius + 0.65)
          .rot(t.age * 4.5);
        for (let k = oi(n, t, i, 16); k > 0; k--) {
          const o = n.rnd,
            ang = o.next() * oe,
            rad = e.radius * o.range(0.5, 1.1);
          n.particles
            .use(Mt.star)
            .tint(DlC.hot, DlC.accent)
            .spawn(e.x + Math.cos(ang) * rad, e.y + o.range(0.2, Math.max(1.0, e.height * 0.9)), e.z + Math.sin(ang) * rad, o.signed() * 0.8, o.range(1.2, 2.8), o.signed() * 0.8, 0.36, 0.16, 0.04);
        }
      },
    },
    doll_mega_overdrive: {
      create(n, t) {
        const ring = Ks(n, t, Xt.range, 0.22);
        n.decals.at(ring).y(0.08).params(0.05, 0).color(DlBrass, 2.2, 0.9).under(DlC.deep, 0.45);
      },
      update(n, t, e, s, i) {
        const stacks = Math.max(1, s.stacks || 1);
        const heat = Math.min(1, stacks / 7);
        const hot = heat > 0.55;
        const pulse = hot ? 1 + 0.08 * Math.sin(t.age * 18) : 1;
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius((e.radius + 0.85 + heat * 0.35) * pulse)
          .rot(t.age * (1.8 + heat * 4.5))
          .color(hot ? DlOverheat : DlBrass, 2.0 + heat * 1.4, 0.92);
        for (let k = oi(n, t, i, 10 + stacks * 3); k > 0; k--) {
          const o = n.rnd,
            ang = o.next() * oe,
            rad = e.radius * o.range(0.45, 1.15);
          n.particles
            .use(hot && k % 2 === 0 ? Mt.ember : Mt.spark)
            .tint(hot ? DlOverheat : DlBrass, hot ? DlBrass : DlCyan)
            .spawn(e.x + Math.cos(ang) * rad, e.y + o.range(0.3, Math.max(1.4, e.height * 0.95)), e.z + Math.sin(ang) * rad, o.signed() * (hot ? 1.8 : 1.0), o.range(1.8, 3.8), o.signed() * (hot ? 1.8 : 1.0), 0.4, 0.22 + heat * 0.14, 0.05);
        }
      },
    },
    doll_antenna_lock: {
      create(n, t) {
        const ring = Ks(n, t, Xt.range, 0.18);
        n.decals.at(ring).y(0.08).params(0.055, 0).color(DlC.accent, 2.2, 0.92).under(DlC.deep, 0.4);
      },
      update(n, t, e, s, i) {
        const pulse = 0.94 + 0.08 * Math.sin(t.age * 9);
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius((e.radius + 0.55) * pulse)
          .rot(t.age * 3.0);
        for (let k = oi(n, t, i, 10); k > 0; k--) {
          const o = n.rnd,
            ang = o.next() * oe;
          n.particles
            .use(Mt.mote)
            .tint(DlC.accent, DlC.hot)
            .spawn(e.x + Math.cos(ang) * 0.45, e.y + e.height + 0.35, e.z + Math.sin(ang) * 0.45, o.signed() * 0.4, o.range(0.6, 1.4), o.signed() * 0.4, 0.32, 0.14, 0.04);
        }
      },
    },
    skeleton_arm_buff: {
      create(n, t) {
        const ring = Ks(n, t, Xt.ring, 0.1);
        n.decals.at(ring).y(0.07).params(1, 0.18).color(SkFlame, 2.3, 0.88).under(SkDeep, 0.4);
      },
      update(n, t, e, s, i) {
        n.decals.at(t.slots[0]).at(e.x, e.z).radius(e.radius * (1.48 + 0.12 * Math.sin(t.age * 16)));
        for (let k = oi(n, t, i, 12); k > 0; k--) {
          const o = n.rnd,
            a = o.next() * oe;
          n.particles
            .use(Mt.spark)
            .tint(SkFlame, SkBone)
            .spawn(e.x + Math.cos(a) * e.radius * 0.9, e.y + o.range(0.4, 1.5), e.z + Math.sin(a) * e.radius * 0.9, o.signed() * 0.8, o.range(0.8, 2.2), o.signed() * 0.8, 0.3, 0.16, 0.04);
        }
      },
    },
    skeleton_invuln: {
      create(n, t) {
        const ring = Ks(n, t, Xt.rune, 0.12);
        n.decals.at(ring).y(0.08).params(6, 1.6).color(SkGold, 2.6, 0.95).under(SkDeep, 0.35);
      },
      update(n, t, e, s, i) {
        n.decals.at(t.slots[0]).at(e.x, e.z).radius(e.radius * 1.78).rot(t.age * 2.2, 1);
        for (let k = oi(n, t, i, 18); k > 0; k--) {
          const o = n.rnd,
            a = o.next() * oe;
          n.particles
            .use(Mt.glint)
            .tint(SkGold, SkBone)
            .orbit(e.x, e.y + o.range(0.2, 1.6), e.z, e.radius + 0.25, e.radius + 0.45, a, 6, o.range(1.2, 2.8), 0.45, 0.22, 0.05);
        }
      },
    },
    skeleton_head_roll: {
      update(n, t, e, s, i) {
        for (let k = oi(n, t, i, 14); k > 0; k--) {
          const o = n.rnd;
          n.particles
            .use(Mt.puff)
            .tint(SkBone, SkDeep)
            .spawn(e.x + o.signed() * 0.35, 0.16, e.z + o.signed() * 0.35, o.signed() * 0.9, o.range(0.4, 1.2), o.signed() * 0.9, 0.36, 0.2, 0.42);
        }
      },
    },
    horseman_neigh_guard: {
      create(n, t) {
        const rune = Ks(n, t, Xt.rune, 0.1);
        n.decals.at(rune).y(0.08).params(6, 1.8).color(W.goldHot, 2.7, 0.92).under(HmC.deep, 0.45);
        const outer = Ks(n, t, Xt.ring, 0.1);
        n.decals.at(outer).y(0.09).params(1, 0.22).color(HmC.glow, 2.5, 0.9).under(HmC.accent, 0.4);
        const h1 = n.glow.hold(qe.hoop, sn.hoop);
        h1.color(W.goldHot, 2.35, 0.9);
        h1.add = 0.72;
        t.meshes.push(h1);
        const h2 = n.glow.hold(qe.hoop, sn.hoop);
        h2.color(HmC.hot, 2.0, 0.82);
        h2.add = 0.65;
        t.meshes.push(h2);
      },
      update(n, t, e, s, i) {
        const pulse = 1 + 0.1 * Math.sin(t.age * 13),
          baseR = e.radius + 0.58;
        n.decals.at(t.slots[0]).at(e.x, e.z).radius(baseR * 1.15).rot(t.age * 2.4, 1);
        n.decals.at(t.slots[1]).at(e.x, e.z).radius(baseR * 1.32 * pulse);
        const cy = e.y + Math.max(0.85, e.height * 0.54);
        t.meshes[0]
          .at(e.x, cy, e.z)
          .scale((e.radius + 0.46) * pulse)
          .rot(0.45, t.age * 3.8, 0.22);
        t.meshes[1]
          .at(e.x, cy + 0.14, e.z)
          .scale((e.radius + 0.36) * (2 - pulse * 0.92))
          .rot(-0.55, -t.age * 4.4, -0.35);
        for (let k = oi(n, t, i, 22); k > 0; k--) {
          const o = n.rnd,
            a = o.next() * oe;
          o.chance(0.55)
            ? n.particles
                .use(Mt.glint)
                .tint(W.goldHot, HmC.glow)
                .orbit(e.x, e.y + o.range(0.25, Math.max(1.4, e.height * 0.95)), e.z, e.radius + 0.22, e.radius + 0.55, a, 6.8, o.range(1.4, 3.0), 0.42, 0.22, 0.05)
            : n.particles
                .use(Mt.spark)
                .tint(W.goldHot, HmC.hot)
                .spawn(
                  e.x + Math.cos(a) * (e.radius + 0.25),
                  e.y + o.range(0.15, 0.9),
                  e.z + Math.sin(a) * (e.radius + 0.25),
                  Math.cos(a) * 0.85,
                  o.range(1.6, 3.2),
                  Math.sin(a) * 0.85,
                  0.36,
                  0.17,
                  0.04,
                );
        }
      },
    },
    dungbeetle_pushing: {
      update(n, t, e, s, i) {
        for (let k = oi(n, t, i, 8); k > 0; k--) {
          const o = n.rnd;
          n.particles
            .use(Mt.puff)
            .tint(ws.dungbeetle.glow, ws.dungbeetle.deep)
            .spawn(e.x + o.signed() * 0.45, 0.14, e.z + o.signed() * 0.45, o.signed() * 0.9, o.range(0.3, 0.85), o.signed() * 0.9, 0.32, 0.2, 0.42);
        }
      },
    },
    dungbeetle_dig: {
      update(n, t, e, s, i) {
        for (let k = oi(n, t, i, 18); k > 0; k--) {
          const o = n.rnd,
            a = o.next() * oe;
          n.particles
            .use(Mt.puff)
            .tint(ws.dungbeetle.deep, ws.dungbeetle.glow)
            .spawn(e.x + Math.cos(a) * 0.55, 0.14, e.z + Math.sin(a) * 0.55, Math.cos(a) * 1.4, o.range(0.8, 2.0), Math.sin(a) * 1.4, 0.36, 0.24, 0.46);
        }
      },
    },
    dungbeetle_swallowed: {
      update(n, t, e, s, i) {
        for (let k = oi(n, t, i, 10); k > 0; k--) {
          const o = n.rnd;
          n.particles
            .use(Mt.puff)
            .tint(ws.dungbeetle.glow, ws.dungbeetle.deep)
            .spawn(e.x + o.signed() * 0.65, e.y + o.range(0.2, 1.1), e.z + o.signed() * 0.65, o.signed() * 1.2, o.range(0.4, 1.3), o.signed() * 1.2, 0.3, 0.26, 0.45);
        }
      },
    },
    dungbeetle_ult: {
      create(n, t) {
        const ring = Ks(n, t, Xt.ring, 0.1);
        n.decals.at(ring).y(0.08).params(1, 0.22).color(ws.dungbeetle.glow, 2.4, 0.9).under(ws.dungbeetle.deep, 0.45);
      },
      update(n, t, e, s, i) {
        n.decals.at(t.slots[0]).at(e.x, e.z).radius(e.radius * (2.0 + 0.15 * Math.sin(t.age * 14)));
        for (let k = oi(n, t, i, 20); k > 0; k--) {
          const o = n.rnd,
            a = o.next() * oe;
          o.chance(0.55)
            ? n.particles
                .use(Mt.puff)
                .tint(ws.dungbeetle.glow, ws.dungbeetle.deep)
                .spawn(e.x + Math.cos(a) * 0.7, 0.18, e.z + Math.sin(a) * 0.7, o.signed() * 1.6, o.range(0.5, 1.6), o.signed() * 1.6, 0.4, 0.28, 0.56)
            : n.particles
                .use(Mt.spark)
                .tint(ws.dungbeetle.hot, W.white)
                .spawn(e.x + Math.cos(a) * 0.85, e.y + o.range(0.3, 1.5), e.z + Math.sin(a) * 0.85, o.signed() * 1.1, o.range(1.2, 2.8), o.signed() * 1.1, 0.34, 0.16, 0.05);
        }
      },
    },
    // 打火机 / 煤气喷枪：普攻点燃的敌方目标身上冒火与火星
    item_aa_burn: {
      update(n, t, e, s, i) {
        for (let k = oi(n, t, i, 18); k > 0; k--) {
          const o = n.rnd,
            rx = e.x + o.signed() * e.radius * 0.8,
            rz = e.z + o.signed() * e.radius * 0.8,
            ry = e.y + o.range(0.2, Math.max(1.1, e.height * 0.75));
          o.chance(0.68)
            ? n.particles.use(Mt.flame).spawn(rx, ry, rz, o.signed() * 0.3, o.range(1.1, 2.4), o.signed() * 0.3, o.range(0.32, 0.52), 0.85, 0.32)
            : n.particles
                .use(Mt.ember)
                .tint(ItemC.fireHot, ItemC.fireGlow)
                .spawn(rx, ry, rz, o.signed() * 0.6, o.range(1.2, 2.8), o.signed() * 0.6, 0.55, 0.14, 0.04);
        }
      },
    },
    // 滚烫火锅：红油灼烧目标身上冒深红火舌与热气
    item_burn: {
      update(n, t, e, s, i) {
        for (let k = oi(n, t, i, 16); k > 0; k--) {
          const o = n.rnd,
            rx = e.x + o.signed() * e.radius * 0.85,
            rz = e.z + o.signed() * e.radius * 0.85,
            ry = e.y + o.range(0.2, Math.max(1.1, e.height * 0.72));
          o.chance(0.6)
            ? n.particles.use(Mt.flame).spawn(rx, ry, rz, 0, o.range(1.0, 2.2), 0, 0.45, 0.95, 0.36)
            : n.particles
                .use(Mt.puff)
                .tint(ItemC.fireGlow, ItemC.fireDeep)
                .spawn(rx, ry, rz, o.signed() * 0.4, o.range(0.8, 1.9), o.signed() * 0.4, 0.55, 0.28, 0.65);
        }
      },
    },
    // 大扳手 / 撬棍：护甲破损目标周围环绕金属碎屑与裂甲环
    item_armor_shred: {
      create(n, t) {
        const ring = Ks(n, t, Xt.ring, 0.15);
        n.decals.at(ring).y(0.06).params(1.2, 0.18).color(ItemC.armGlow, 1.3, 0.55).under(ItemC.armDeep, 0.3);
      },
      update(n, t, e, s, i) {
        const st = Math.max(1, s.stacks || 1);
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(e.radius + 0.45 + st * 0.06)
          .alpha(0.38 + st * 0.09);
        for (let k = oi(n, t, i, 5 + st * 2.5); k > 0; k--) {
          const o = n.rnd,
            ang = o.next() * oe,
            rad = e.radius * o.range(0.7, 1.15);
          n.particles
            .use(Mt.shard)
            .tint(ItemC.armHot, ItemC.armGlow)
            .spawn(
              e.x + Math.cos(ang) * rad,
              e.y + o.range(0.35, Math.max(1.2, e.height * 0.75)),
              e.z + Math.sin(ang) * rad,
              Math.cos(ang) * 1.1,
              o.range(-0.4, 0.9),
              Math.sin(ang) * 1.1,
              0.38,
              0.14,
              0.05,
            );
        }
      },
    },
    // 拔罐器 / 大号火罐：头部与肩部升腾暗红热气，随层数增强
    item_vamp_stack: {
      update(n, t, e, s, i) {
        const u = e.unit;
        if (!u) return;
        const st = Math.max(1, s.stacks || 1);
        const hasHead = n.anchors.attach?.(u.id, "head", n.v);
        const hx = hasHead ? n.v.x : e.x,
          hy = hasHead ? n.v.y : e.y + e.height * 0.85,
          hz = hasHead ? n.v.z : e.z;
        n.sprites.draw(Ft.glow, hx, hy + 0.12, hz, 0.35 + st * 0.09, 0, ItemC.vmpGlow, 1.4 + st * 0.2, 0.45 + st * 0.08, 0.55, 0.06);
        for (let k = oi(n, t, i, 5 + st * 2.8); k > 0; k--) {
          const o = n.rnd,
            ang = o.next() * oe,
            rad = 0.25 + o.next() * 0.35;
          n.particles
            .use(Mt.ember)
            .tint(ItemC.vmpHot, ItemC.vmpGlow)
            .spawn(hx + Math.cos(ang) * rad, hy - 0.1 + o.signed() * 0.15, hz + Math.sin(ang) * rad, o.signed() * 0.4, o.range(0.9, 2.2), o.signed() * 0.4, 0.45, 0.12 + st * 0.015, 0.04);
        }
      },
    },
    // 消防栓：水压护身双抗水雾与腿部水花提速纹
    item_shield_buff: {
      update(n, t, e, s, i) {
        const u = e.unit;
        if (!u) return;
        for (let k = oi(n, t, i, 12); k > 0; k--) {
          const o = n.rnd,
            ang = o.next() * oe,
            rad = e.radius * o.range(0.7, 1.15);
          n.particles
            .use(Mt.mote)
            .tint(ItemC.watHot, ItemC.watGlow)
            .spawn(e.x + Math.cos(ang) * rad, e.y + o.range(0.25, e.height * 0.8), e.z + Math.sin(ang) * rad, o.signed() * 0.4, o.range(0.5, 1.5), o.signed() * 0.4, 0.42, 0.16, 0.05);
        }
        for (let side = 0; side < 2; side++) {
          if (n.anchors.attach?.(u.id, side === 0 ? "legL" : "legR", n.v)) {
            n.sprites.draw(Ft.bubble, n.v.x, n.v.y + 0.08, n.v.z, 0.28, 0, ItemC.watHot, 1.5, 0.65, 0.5, 0.05);
          }
        }
      },
    },
    // 漂浮大脑袋 · 淡痰破甲专属特效：裂甲腐蚀纹 + 贴身滴落黄绿淡痰 + 酸雾滋滋冒气
    bighead_shred: {
      create(n, t) {
        const s0 = Ks(n, t, Xt.acidBubble, 0.14);
        n.decals.at(s0).params(0.95, 0.25).color(Lt(0xd9de54), 1.35, 0.88).under(Lt(0x4c5412), 0.58);
        const ring = n.glow.hold(qe.hoop, sn.hoop);
        (ring.color(Lt(0xffe14d), 1.65, 0.85), (ring.add = 0.45), t.meshes.push(ring));
        for (let k = 0; k < 2; k++) {
          const g = n.glow.hold(qe.glob, sn.slime);
          (g.color(Lt(0xd4d952), 1.18, 0.92), (g.add = 0.05), t.meshes.push(g));
        }
      },
      update(n, t, e, s, i) {
        const rad = e.radius + 0.55,
          pulse = 0.88 + 0.14 * Math.sin(t.age * 9);
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(rad)
          .rot(t.age * 0.4)
          .alpha(0.75 * pulse);
        const ring = t.meshes[0];
        ring
          .at(e.x, e.y + e.height * (0.48 + 0.12 * Math.sin(t.age * 4.5)), e.z)
          .scale(e.radius + 0.38)
          .rot(Math.sin(t.age * 3) * 0.18, t.age * 2.2, 0);
        for (let k = 0; k < 2; k++) {
          const ang = t.age * 2.6 + k * Math.PI,
            rr = e.radius + 0.18;
          t.meshes[k + 1]
            .at(e.x + Math.cos(ang) * rr, e.y + e.height * (0.45 + 0.16 * Math.sin(t.age * 5 + k * 2)), e.z + Math.sin(ang) * rr)
            .scale3(0.32, 0.22, 0.24)
            .rot(0.4, -ang, -0.5);
        }
        const hot = Lt(0xf5f59c),
          slime = Lt(0xb8c234),
          deep = Lt(0x4c5412);
        for (let c = oi(n, t, i, 11); c > 0; c--) {
          const r = n.rnd,
            ang = r.next() * oe,
            rr = e.radius * r.range(0.55, 1.05);
          n.particles
            .use(Mt.debris)
            .tint(hot, deep)
            .spawn(e.x + Math.cos(ang) * rr, e.y + r.range(0.45, e.height * 0.85), e.z + Math.sin(ang) * rr, r.signed() * 0.5, r.range(-2.2, -0.8), r.signed() * 0.5, 0.36, 0.15, 0.05);
          if (r.chance(0.4)) {
            n.particles
              .use(Mt.puff)
              .tint(slime, deep)
              .spawn(e.x + Math.cos(ang) * rr, e.y + r.range(0.35, e.height * 0.7), e.z + Math.sin(ang) * rr, r.signed() * 0.45, r.range(0.4, 1.2), r.signed() * 0.45, 0.45, 0.2, 0.44);
          }
        }
      },
    },
    // 漂浮大脑袋 · 浓痰粘脚减速专属特效：脚底黏糊大痰滩 + 扒脚拉丝浓痰块 + 咕嘟冒粘泡
    bighead_thick_slow: {
      create(n, t) {
        const ink = Ks(n, t, Xt.ink, 0.16);
        n.decals.at(ink).params(0.95, 0.32).color(Lt(0x8d9c1f), 1.25, 0.92).under(Lt(0x3a420a), 0.65);
        const rng = Ks(n, t, Xt.rings, 0.16);
        n.decals.at(rng).params(2, 0.26).color(Lt(0xc7d14b), 1.15, 0.68);
        for (let k = 0; k < 3; k++) {
          const g = n.glow.hold(qe.glob, sn.slime);
          (g.color(Lt(0x95a322), 1.2, 0.95), (g.add = 0.04), t.meshes.push(g));
        }
      },
      update(n, t, e, s, i) {
        const st = Math.max(1, Math.min(4, s.stacks || 1)),
          rad = e.radius + 0.52 + st * 0.22;
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(rad)
          .rot(t.phase)
          .alpha(0.78 + st * 0.05);
        n.decals
          .at(t.slots[1])
          .at(e.x, e.z)
          .radius(rad * (0.9 + 0.08 * Math.sin(t.age * 5.5)));
        for (let k = 0; k < 3; k++) {
          const ang = t.phase + (k * oe) / 3 + Math.sin(t.age * 2.2 + k) * 0.12,
            rr = e.radius * 0.72 + 0.14,
            sc = 0.26 + st * 0.055;
          t.meshes[k]
            .at(e.x + Math.cos(ang) * rr, 0.14 + Math.abs(Math.sin(t.age * 4 + k * 2)) * 0.06, e.z + Math.sin(ang) * rr)
            .scale3(sc * 1.25, sc * 0.75, sc * 0.95)
            .rot(0.2, -ang + 0.6, 0.15);
        }
        const hot = Lt(0xdde368),
          deep = Lt(0x414a0c);
        for (let c = oi(n, t, i, 7 + st * 3.5); c > 0; c--) {
          const r = n.rnd,
            ang = r.next() * oe,
            rr = rad * r.range(0.2, 0.82);
          n.particles
            .use(Mt.debris)
            .tint(hot, deep)
            .spawn(e.x + Math.cos(ang) * rr, 0.16, e.z + Math.sin(ang) * rr, r.signed() * 0.65, r.range(0.9, 2.2), r.signed() * 0.65, 0.38, 0.16 + st * 0.02, 0.06);
        }
      },
    },
    // 漂浮大脑袋 · 2技能漂浮加速专属特效：脚下气垫风环 + 升腾浮空双光圈 + 青金疾风拉丝
    bighead_float_haste: {
      create(n, t) {
        const sw = Ks(n, t, Xt.swirl, 0.15);
        n.decals.at(sw).params(3, -3.2).color(Lt(0x78e8ff), 1.35, 0.78).under(Lt(0xffe14d), 0.26);
        for (let k = 0; k < 2; k++) {
          const h = n.glow.hold(qe.hoop, sn.hoop);
          (h.color(k === 0 ? Lt(0x88f0ff) : Lt(0xffe14d), 1.85, 0.86), (h.add = 0.55), t.meshes.push(h));
        }
      },
      update(n, t, e, s, i) {
        const u = e.unit;
        if (!u) return;
        const frac = s.duration > 0 ? Math.max(0.25, Math.min(1, s.timeLeft / s.duration)) : 1,
          vx = (u.pos.x - u.prevPos.x) / xo,
          vz = (u.pos.y - u.prevPos.y) / xo,
          spd = Math.hypot(vx, vz);
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(e.radius + 0.85 * frac)
          .alpha(0.55 * frac + 0.2);
        for (let k = 0; k < 2; k++) {
          const ph = (t.age * 2.8 + k * 0.5) % 1,
            hy = 0.15 + ph * 0.85,
            sc = (e.radius + 0.3 + ph * 0.55) * (0.7 + 0.3 * frac);
          t.meshes[k]
            .at(e.x, e.y + hy, e.z)
            .scale(sc)
            .rot(0, t.age * (k === 0 ? 4 : -3), 0);
          t.meshes[k].a = Math.sin(ph * Math.PI) * 0.9 * frac;
        }
        const cyan = Lt(0x88f0ff),
          gold = Lt(0xffe14d);
        for (let c = oi(n, t, i, spd > 0.4 ? 26 : 14); c > 0; c--) {
          const r = n.rnd,
            ang = r.next() * oe,
            rr = e.radius + 0.3;
          if (spd > 0.4) {
            n.particles
              .use(Mt.streak)
              .tint(r.chance(0.55) ? cyan : gold, W.white)
              .spawn(
                e.x + r.signed() * rr - (vx / spd) * 0.45,
                e.y + r.range(0.2, 1.3),
                e.z + r.signed() * rr - (vz / spd) * 0.45,
                -vx * 0.72,
                r.range(0.2, 1.1),
                -vz * 0.72,
                0.32,
                0.22,
                0.06,
              );
          }
          if (r.chance(0.45)) {
            n.particles
              .use(Mt.mote)
              .tint(gold, cyan)
              .spawn(e.x + Math.cos(ang) * rr * 0.7, 0.12, e.z + Math.sin(ang) * rr * 0.7, r.signed() * 0.5, r.range(1.6, 3.4), r.signed() * 0.5, 0.36, 0.16, 0.04);
          }
        }
      },
    },
    thunderdragon_conductive: {
      create(n, t) {
        const s = Ks(n, t, Xt.rings, 0.12);
        n.decals.at(s).params(2, 0.18).color(Lt(0x28a8ff), 1.4, 0.65).under(Lt(0x0b2c68), 0.35);
        for (let k = 0; k < 2; k++) {
          const h = n.glow.spawn(qe.hoop, sn.hoop, 1e4).color(k === 0 ? Lt(0x28b8ff) : Lt(0x88f4ff), 1.6, 0.45);
          t.meshes.push(h);
        }
      },
      update(n, t, e, s, i) {
        const stacks = Math.max(1, Math.min(100, (s && s.stacks) || 1)),
          // 1~100 层非线性映射：4~8 层即可清楚看到蓝色静电，20~40 层明显涌动电弧，60~100 层高压蓝白雷笼
          p = Math.min(1, Math.pow(stacks / 45, 0.68)),
          blueDeep = Lt(0x1478ff),
          blueMid = Lt(0x2ad0ff),
          blueHot = Lt(0x9cf7ff),
          pulse = 0.85 + 0.25 * Math.sin(t.age * (8 + p * 12) + t.phase);
        if (t.slots[0] !== void 0) {
          n.decals
            .at(t.slots[0])
            .at(e.x, e.z)
            .radius(e.radius + 0.35 + p * 0.58)
            .rot(t.age * (1.2 + p * 2.4))
            .color(p > 0.55 ? blueMid : blueDeep, (0.9 + p * 2.3) * pulse, 0.32 + p * 0.6);
        }
        // 环绕敌人的蓝电环：层数越高转速越快、光环越亮越粗
        const hgt = Math.max(1.1, e.height || 1.4);
        for (let k = 0; k < t.meshes.length; k++) {
          const m = t.meshes[k];
          if (!m) continue;
          const show = k === 0 || stacks >= 12;
          if (!show) {
            m.a = 0;
            continue;
          }
          const ph = (t.age * (1.2 + p * 1.9) + k * 0.5) % 1,
            hy = 0.22 + ph * (hgt * 0.92),
            sc = (e.radius + 0.16 + p * 0.32) * (0.86 + 0.22 * Math.sin(ph * Math.PI));
          m.at(e.x, e.y + hy, e.z)
            .scale(sc)
            .rot(0.18 * (k === 0 ? 1 : -1) * Math.sin(t.age * 7 + k), t.age * (k === 0 ? 3.5 + p * 5 : -(3.0 + p * 4.5)), 0.15 * Math.cos(t.age * 6 + k))
            .color(k === 0 ? blueMid : blueHot, (1.1 + p * 2.4) * pulse, (0.28 + p * 0.62) * Math.sin(ph * Math.PI));
        }
        // 蓝色电火花粒子 + 立体缠身电弧（数量、宽度、跃动频率随层数显著升级）
        const rate = 6 + p * 36;
        for (let c = oi(n, t, i, rate); c > 0; c--) {
          const r = n.rnd,
            ang = r.next() * oe,
            rr = e.radius * r.range(0.55, 1.15 + p * 0.25),
            px = e.x + Math.cos(ang) * rr,
            pz = e.z + Math.sin(ang) * rr,
            py = e.y + r.range(0.15, hgt * 0.95);
          n.particles
            .use(Mt.bolt)
            .tint(p > 0.5 ? blueHot : blueMid, blueDeep)
            .spawn(px, py, pz, r.signed() * (0.8 + p * 2.2), r.range(0.4, 1.6 + p * 1.4), r.signed() * (0.8 + p * 2.2), 0.14 + p * 0.12, 0.16 + p * 0.22, 0.35 + p * 0.35);
          if (r.chance(0.32 + p * 0.45)) {
            n.particles
              .use(Mt.spark)
              .tint(W.white, blueMid)
              .spawn(px, py, pz, r.signed() * (1.8 + p * 3.2), r.range(0.5, 2.2 + p * 1.5), r.signed() * (1.8 + p * 3.2), 0.16 + p * 0.1, 0.1 + p * 0.12, 0.03);
          }
          // 高压缠身锯齿蓝电弧：低层偶发小弧，高层频发跨全身强电弧
          if (r.chance(0.14 + p * 0.56)) {
            const ang2 = ang + r.range(0.9, 2.4) * (r.chance(0.5) ? 1 : -1),
              rr2 = e.radius * r.range(0.5, 1.1 + p * 0.35),
              qx = e.x + Math.cos(ang2) * rr2,
              qz = e.z + Math.sin(ang2) * rr2,
              qy = e.y + r.range(0.18, hgt * 1.05);
            n.ribbons.trace(
              $n.bolt,
              px,
              py,
              pz,
              qx,
              qy,
              qz,
              0.08 + p * 0.12,
              p > 0.6 ? W.white : blueHot,
              p > 0.35 ? blueMid : blueDeep,
              r.signed() * (0.18 + p * 0.25),
            );
          }
        }
      },
    },
    charm: {
      create(n, t) {
        const e = Ks(n, t, Xt.rings, 0.14);
        n.decals.at(e).y(0.06).params(2, 0.25).color(Lt(0xff74c6), 1.8, 0.9).under(W.black, 0.25);
      },
      update(n, t, e, s, i) {
        const fade = f8(t, s),
          r = e.radius + 0.52;
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(r)
          .rot(t.age * 1.4)
          .alpha(0.85 * fade);
        const topY = e.y + e.height * 0.92;
        for (let k = 0; k < 3; k++) {
          const ang = t.age * 3.6 + (k * oe) / 3,
            bob = Math.sin(t.age * 5 + k * 2) * 0.14;
          n.sprites.icon(
            Ft.star,
            e.x + Math.cos(ang) * r * 0.72,
            topY + bob,
            e.z + Math.sin(ang) * r * 0.48,
            0.5,
            ang * 0.6,
            Lt(k === 0 ? 0xffe65c : 0xff74c6),
            1.45,
            0.92 * fade,
            0.22,
            0.45,
          );
        }
        for (let c = oi(n, t, i, 8); c > 0; c--) {
          const rd = n.rnd,
            ang = rd.next() * oe;
          n.particles
            .use(Mt.mote)
            .tint(Lt(0xffc2eb), Lt(0xff4eb8))
            .spawn(
              e.x + Math.cos(ang) * e.radius * 0.75,
              e.y + rd.range(0.3, e.height * 0.95),
              e.z + Math.sin(ang) * e.radius * 0.75,
              Math.cos(ang) * 0.5,
              rd.range(0.9, 2.2),
              Math.sin(ang) * 0.5,
              0.38,
              0.18,
              0.03,
            );
        }
      },
    },
    girlhead_fury_mark: {
      create(n, t) {
        const e = Ks(n, t, Xt.sigil, 0.18);
        n.decals.at(e).y(0.07).params(1, 1).color(Lt(0xffa62b), 1.9, 0.92).under(Lt(0x3a1c00), 0.35);
      },
      update(n, t, e, s, i) {
        const fade = f8(t, s),
          r = c8(e, 1.48);
        n.decals
          .at(t.slots[0])
          .at(e.x, e.z)
          .radius(r)
          .rot(-t.age * 2.2)
          .alpha(0.9 * fade);
        const cnt = n.lowQ ? 2 : 3,
          orbR = e.radius + 0.52;
        for (let k = 0; k < cnt; k++) {
          const ang = t.phase + t.age * 3.1 + (k * oe) / cnt,
            hy = e.y + e.height * 0.58 + Math.sin(t.age * 4.5 + k * 2.1) * 0.15;
          n.sprites.icon(
            Ft.star8,
            e.x + Math.cos(ang) * orbR,
            hy,
            e.z + Math.sin(ang) * orbR,
            0.52,
            t.age * 2.4,
            Lt(k === 0 ? 0xffd25c : 0xff8c1a),
            1.7,
            0.95 * fade,
            0.35,
            0.2,
          );
        }
        for (let c = oi(n, t, i, 5); c > 0; c--) {
          const rd = n.rnd,
            ang = rd.next() * oe;
          n.particles
            .use(Mt.spark)
            .tint(Lt(0xffd25c), Lt(0xff8c1a))
            .spawn(
              e.x + Math.cos(ang) * e.radius * 0.7,
              e.y + rd.range(0.25, e.height * 0.9),
              e.z + Math.sin(ang) * e.radius * 0.7,
              rd.signed() * 1.2,
              rd.range(0.8, 2.0),
              rd.signed() * 1.2,
              0.24,
              0.14,
              0.03,
            );
        }
      },
    },
  },
  az = Object.keys(d8),
  oz = new Map(az.map((n, t) => [n, t]));

// 单文件英雄自己画 BUFF 表现（蛤蟆背上鼓毒包、脚下跳跃范围圈）用。
// 登记后 rz 那条渲染循环会自动带上它，不用改这里的任何分支。
function registerBuffVfx(id, def) {
  d8[id] = def;
  if (!oz.has(id)) {
    oz.set(id, az.length);
    az.push(id);
  }
}

class rz {
  views = new Map();
  list = [];
  k;
  stamp = 0;
  phaseN = 0;
  itemAcc = 0;
  constructor(t) {
    this.k = t;
  }
  release(t) {
    const e = this.k;
    t.def.end?.(e, t);
    for (const s of t.slots) e.decals.release(s, 0.2);
    for (const s of t.meshes) e.glow.release(s);
    ((t.slots.length = 0), (t.meshes.length = 0));
  }
  update(t) {
    const e = this.k,
      s = ++this.stamp,
      i = t.dt;
    for (const o of t.state.units) {
      if (o.buffs.length === 0 || !o.alive || (!t.fullVision && o.team !== t.playerTeam && !o.visible[t.playerTeam])) continue;
      let r = !1;
      for (const l of o.buffs) {
        const c = oz.get(l.id);
        if (c === void 0) continue;
        const f = o.id * 256 + c;
        let d = this.views.get(f);
        if (d && d.seen === s) continue;
        if (!r) {
          if (!e.anchors.get(o.id, e.a)) break;
          r = !0;
        }
        const h = lz(o.buffs, l.id);
        (d ||
          ((this.phaseN = (this.phaseN + 2.399) % oe),
          (d = { key: f, def: d8[l.id], seen: s, slots: [], meshes: [], acc: 0, age: 0, phase: this.phaseN }),
          this.views.set(f, d),
          this.list.push(d),
          d.def.create?.(e, d, e.a, h)),
          (d.seen = s),
          (d.age += i),
          d.def.update(e, d, e.a, h, i));
      }
    }
    this.blessedMinions(t);
    this.itemPassives(t);
    const a = this.list;
    for (let o = a.length - 1; o >= 0; o--) {
      const r = a[o];
      r.seen !== s && (this.release(r), this.views.delete(r.key), (a[o] = a[a.length - 1]), a.pop());
    }
  }
  // 装备常驻外观特效：手掌附魔光效（打火机/煤气喷枪/高压水枪）、腿部加速拖尾、煤气罐战斗灼烧环
  itemPassives(t) {
    const e = this.k,
      pt = t.playerTeam,
      now = e.now;
    this.itemAcc += t.dt * e.density;
    const tickPart = this.itemAcc >= 0.085;
    if (tickPart) this.itemAcc = 0;
    tickHeroRunFx(e, t, tickPart);
    for (const o of t.state.units) {
      if (o.kind !== "hero" || !o.alive || (o.team !== pt && !o.visible[pt])) continue;
      if (e.focusDist(o.pos.x, o.pos.y) > 34 || !e.anchors.get(o.id, e.a)) continue;
      const items = o.items;
      let fireLv = 0,
        hasWater = !1,
        hasGas = !1;
      if (items) {
        for (let k = 0; k < items.length; k++) {
          const id = items[k];
          if (id === "blowtorch") fireLv = 2;
          else if (id === "lighter" && fireLv < 1) fireLv = 1;
          else if (id === "pressure_washer") hasWater = !0;
          else if (id === "gas_tank") hasGas = !0;
        }
      }
      // 打火机 / 煤气喷枪：双手掌附魔火光
      if (fireLv > 0) {
        const sz = fireLv === 2 ? 0.48 : 0.34,
          br = fireLv === 2 ? 1.85 : 1.35,
          pulse = 0.88 + 0.16 * Math.sin(now * 14 + o.id);
        for (let side = 0; side < 2; side++) {
          if (!e.anchors.attach?.(o.id, side === 0 ? "handR" : "handL", e.v)) continue;
          const hx = e.v.x,
            hy = e.v.y,
            hz = e.v.z;
          e.sprites.draw(Ft.glow, hx, hy, hz, sz * pulse, 0, ItemC.fireGlow, br, 0.7, 0.65, 0.06);
          e.sprites.draw(Ft.flame, hx, hy + 0.05, hz, sz * 0.72 * pulse, 0, ItemC.fireHot, br * 1.1, 0.72, 0.8, 0.08);
          if (tickPart && e.rnd.chance(fireLv === 2 ? 0.65 : 0.38)) {
            e.particles
              .use(Mt.ember)
              .tint(ItemC.fireHot, ItemC.fireGlow)
              .spawn(hx + e.rnd.signed() * 0.1, hy, hz + e.rnd.signed() * 0.1, e.rnd.signed() * 0.4, e.rnd.range(0.6, 1.5), e.rnd.signed() * 0.4, 0.32, 0.11, 0.03);
          }
        }
      }
      // 高压水枪：双手掌附魔水压流光
      if (hasWater) {
        const pulse = 0.9 + 0.14 * Math.sin(now * 11 + o.id * 1.7);
        for (let side = 0; side < 2; side++) {
          if (!e.anchors.attach?.(o.id, side === 0 ? "handR" : "handL", e.v)) continue;
          const hx = e.v.x,
            hy = e.v.y,
            hz = e.v.z;
          e.sprites.draw(Ft.glow, hx, hy, hz, 0.44 * pulse, 0, ItemC.watGlow, 1.7, 0.68, 0.6, 0.06);
          e.sprites.draw(Ft.bubble, hx, hy, hz, 0.3 * pulse, now * (side === 0 ? 3 : -3), ItemC.watHot, 1.85, 0.78, 0.75, 0.08);
          if (tickPart && e.rnd.chance(0.55)) {
            e.particles
              .use(Mt.mote)
              .tint(ItemC.watHot, ItemC.watGlow)
              .spawn(hx + e.rnd.signed() * 0.12, hy + e.rnd.signed() * 0.08, hz + e.rnd.signed() * 0.12, e.rnd.signed() * 0.55, e.rnd.range(0.2, 0.9), e.rnd.signed() * 0.55, 0.28, 0.11, 0.03);
          }
        }
      }
      // 煤气罐：战斗状态下周围 4 米热浪火星环
      if (hasGas && o.inCombat && tickPart) {
        const rnd = e.rnd;
        for (let k = 0; k < 2; k++) {
          const ang = rnd.next() * oe,
            rad = rnd.range(1.2, 3.8);
          e.particles
            .use(Mt.ember)
            .tint(ItemC.fireHot, ItemC.fireGlow)
            .spawn(e.a.x + Math.cos(ang) * rad, 0.18 + rnd.next() * 0.35, e.a.z + Math.sin(ang) * rad, rnd.signed() * 0.4, rnd.range(0.8, 1.9), rnd.signed() * 0.4, 0.42, 0.14, 0.04);
        }
      }
      // 加速状态：从左/右腿脚挂点拖出疾风尾迹
      if (tickPart && o.buffs.length > 0) {
        let hasHaste = !1;
        for (let k = 0; k < o.buffs.length; k++) {
          if (o.buffs[k].id === "haste") {
            hasHaste = !0;
            break;
          }
        }
        if (hasHaste) {
          const vx = (o.pos.x - o.prevPos.x) / xo,
            vz = (o.pos.y - o.prevPos.y) / xo,
            spd = Math.hypot(vx, vz);
          if (spd > 0.6) {
            for (let side = 0; side < 2; side++) {
              if (!e.anchors.attach?.(o.id, side === 0 ? "legL" : "legR", e.v)) continue;
              e.particles
                .use(Mt.streak)
                .tint(W.white, J0.glow)
                .spawn(e.v.x, Math.max(0.08, e.v.y), e.v.z, -vx * 0.45, 0.2, -vz * 0.45, 0.24, 0.16, 0.05);
            }
          }
        }
      }
    }
  }
  blessedMinions(t) {
    const e = this.k,
      s = t.state.teams;
    if (!(s[0].blessingLeft > 0) && !(s[1].blessingLeft > 0)) return;
    const i = t.playerTeam;
    for (const a of t.state.units) {
      if (a.kind !== "minion" || !a.alive || (a.team !== 0 && a.team !== 1)) continue;
      const o = s[a.team].blessingLeft;
      if (
        !(o > 0) ||
        (a.team !== i && !a.visible[i]) ||
        e.focusDist(a.pos.x, a.pos.y) > 30 ||
        !e.anchors.get(a.id, e.a)
      )
        continue;
      const r = o < 5 ? 0.55 + 0.45 * Math.cos(e.now * 9) : 1;
      e.sprites.icon(
        Ft.star8,
        e.a.x,
        e.a.y + e.a.height + 0.35 + Math.sin(e.now * 3 + a.id) * 0.06,
        e.a.z,
        0.36,
        e.now * 0.8,
        Vd,
        1.25,
        0.9 * r,
        0.15,
        0.1,
      );
    }
  }
  get count() {
    return this.views.size;
  }
  reset() {
    for (const t of this.list) this.release(t);
    ((this.list.length = 0), this.views.clear());
  }
}

function lz(n, t) {
  let e = null;
  for (const s of n)
    s.id === t && (!e || s.value > e.value || (s.value === e.value && s.stacks > e.stacks)) && (e = s);
  return e;
}

const Jr = 46;
export { $D, l8, QD, rz, Jr, Bb, To, Ks, oi, registerBuffVfx };
