// 20-fx-lib.js — 统一扩展特效库（缺失技能补全 + 全英雄跑动扬尘步伐特效）
import { Lt, W, Xt, oe, qe, sn, ws } from './17-three-8.js';
import { $n, Lr, Mt, U0, xo } from './18-core.js';

const MagCyan = Lt(0x4cc9f0);
const MagRed = Lt(0xff4d6d);
const MagDeep = Lt(0x1f3a60);

function magnetPullFx(n, t) {
  const s = t.pos.x,
    i = t.pos.y,
    r = t.radius || 3.4,
    rnd = n.rnd;
  Lr(n, s, i, r * 0.9, 0.35, 0.28, MagCyan, 2.0, 0.82);
  n.glow
    .spawn(qe.hoop, sn.hoop, 0.3)
    .at(s, 0.85, i)
    .scale(r * 0.52, 0.35)
    .color(MagCyan, 1.9, 0.85)
    .fade(0.04, 0.5);
  const spk = n.particles.use(Mt.mote).tint(MagCyan, MagRed);
  for (let k = 0; k < n.n(8); k++) {
    const a = rnd.next() * oe,
      d = rnd.range(1.2, r * 0.85);
    spk.spawn(
      s + Math.cos(a) * d,
      0.7 + rnd.range(-0.2, 0.4),
      i + Math.sin(a) * d,
      -Math.cos(a) * 4.2,
      rnd.range(0.3, 1.2),
      -Math.sin(a) * 4.2,
      0.26,
      0.16,
      0.04,
    );
  }
  n.light(s, i, 1.0, MagCyan, 4.2, 6.2, 0.2);
}

function magnetSlamFx(n, t) {
  const s = t.pos.x,
    i = t.pos.y,
    r = t.radius || 2.8,
    rnd = n.rnd;
  Lr(n, s, i, 0.4, r * 1.05, 0.36, MagRed, 2.5, 0.95);
  n.decals.add(Xt.magField, s, i, r * 0.92, 1.4).params(1, 0.22).color(MagRed, 1.85, 0.88).under(MagDeep, 0.5);
  n.glow
    .spawn(qe.hoop, sn.hoop, 0.34)
    .at(s, 0.4, i)
    .vel(0, 2.1, 0)
    .scale(0.55, r * 1.12)
    .color(MagCyan, 2.3, 0.9)
    .fade(0.03, 0.48);
  U0(n, s, 0.7, i, 10, 3.2, 6.4, MagRed, MagCyan, 0.3);
  const deb = n.particles.use(Mt.debris).tint(MagCyan, MagDeep);
  for (let k = 0; k < n.n(8); k++) {
    const a = rnd.next() * oe,
      sp = rnd.range(2.6, 5.8);
    deb.spawn(s, 0.35, i, Math.cos(a) * sp, rnd.range(2.4, 5.2), Math.sin(a) * sp, 0.42, 0.2, 0.06);
  }
  n.light(s, i, 1.0, MagRed, 6.5, 8.5, 0.28);
  n.shake(0.24, s, i);
}

const DbGold = Lt(0xd4a23a);
const DbMud = Lt(0x7c5328);
const DbDeep = Lt(0x3a2410);
const DbGreen = Lt(0x74c64a);
const DbShell = Lt(0x2e6f52);
const DbSlime = Lt(0x9ac42e);
const DbOchre = Lt(0xb87a22);

function dbPoopEatFx(n, t) {
  const sx = t.pos.x,
    sz = t.pos.y,
    tx = t.to ? t.to.x : sx,
    tz = t.to ? t.to.y : sz,
    dx = tx - sx,
    dz = tz - sz,
    tier = t.tier || 0,
    rnd = n.rnd;
  Lr(n, sx, sz, 0.95 + tier * 0.25, 0.18, 0.28, DbMud, 1.9, 0.85);
  Lr(n, tx, tz, 0.3, 1.3 + tier * 0.2, 0.32, DbGreen, 2.2, 0.9);
  const sp = n.particles.use(Mt.mote).tint(DbGold, DbGreen);
  for (let k = 0; k < n.n(9 + tier * 3); k++) {
    const f = rnd.range(0.05, 0.45);
    sp.spawn(
      sx + dx * f + rnd.signed() * 0.35,
      0.28 + rnd.range(0, 0.45),
      sz + dz * f + rnd.signed() * 0.35,
      dx * 2.6 + rnd.signed() * 0.9,
      rnd.range(0.9, 2.2),
      dz * 2.6 + rnd.signed() * 0.9,
      0.34,
      0.2,
      0.06,
    );
  }
  const deb = n.particles.use(Mt.debris).tint(DbMud, DbGold);
  for (let k = 0; k < n.n(5); k++) {
    const a = rnd.next() * oe;
    deb.spawn(sx, 0.25, sz, Math.cos(a) * 2.2, rnd.range(1.6, 3.2), Math.sin(a) * 2.2, 0.32, 0.16, 0.05);
  }
  n.light(tx, tz, 0.9, DbGreen, 4.0, 5.5, 0.22);
}

function dbBallCatchFx(n, t) {
  const s = t.pos.x,
    i = t.pos.y,
    rnd = n.rnd;
  Lr(n, s, i, 0.35, 1.75, 0.28, DbGold, 2.4, 0.92);
  n.glow
    .spawn(qe.hoop, sn.hoop, 0.28)
    .at(s, 0.55, i)
    .vel(0, 1.5, 0)
    .scale(0.45, 1.85)
    .color(DbGold, 2.2, 0.88)
    .fade(0.03, 0.45);
  const dust = n.particles.use(Mt.puff).tint(DbMud, DbGold);
  for (let k = 0; k < n.n(8); k++) {
    const a = rnd.next() * oe,
      v = rnd.range(1.8, 4.2);
    dust.spawn(s, 0.24, i, Math.cos(a) * v, rnd.range(0.6, 1.8), Math.sin(a) * v, 0.36, 0.22, 0.42);
  }
  n.light(s, i, 0.9, DbGold, 4.5, 6.0, 0.22);
}

function dbBallHitFx(n, t) {
  const s = t.pos.x,
    i = t.pos.y,
    r = t.radius || 1.6,
    rnd = n.rnd;
  Lr(n, s, i, 0.3, r * 1.12, 0.3, DbGold, 2.3, 0.92);
  U0(n, s, 0.55, i, 8, 2.4, 5.2, DbMud, DbGold, 0.28);
  const deb = n.particles.use(Mt.debris).tint(DbMud, DbDeep);
  for (let k = 0; k < n.n(8); k++) {
    const a = rnd.next() * oe,
      v = rnd.range(2.2, 5.4);
    deb.spawn(s, 0.35, i, Math.cos(a) * v, rnd.range(2.2, 4.8), Math.sin(a) * v, 0.38, 0.2, 0.06);
  }
  n.light(s, i, 0.85, DbGold, 5.0, 6.8, 0.22);
  n.shake(0.16, s, i);
}

function dbBallPushFx(n, t) {
  const s = t.pos.x,
    i = t.pos.y,
    dx = t.dir ? t.dir.x : 1,
    dz = t.dir ? t.dir.y : 0,
    rnd = n.rnd;
  Lr(n, s, i, 0.35, 2.1, 0.26, DbGold, 2.2, 0.88);
  const dust = n.particles.use(Mt.puff).tint(DbMud, W.dust);
  for (let k = 0; k < n.n(10); k++) {
    dust.spawn(
      s + dx * rnd.range(0.2, 1.0) + rnd.signed() * 0.45,
      0.22,
      i + dz * rnd.range(0.2, 1.0) + rnd.signed() * 0.45,
      dx * rnd.range(2.5, 6.2) + rnd.signed() * 1.1,
      rnd.range(0.6, 2.1),
      dz * rnd.range(2.5, 6.2) + rnd.signed() * 1.1,
      0.42,
      0.24,
      0.48,
    );
  }
  n.light(s, i, 0.8, DbGold, 4.2, 5.8, 0.2);
}

function dbBallRecallFx(n, t) {
  const sx = t.pos.x,
    sz = t.pos.y,
    tx = t.to ? t.to.x : sx,
    tz = t.to ? t.to.y : sz,
    dx = tx - sx,
    dz = tz - sz,
    len = Math.hypot(dx, dz) || 1,
    nx = dx / len,
    nz = dz / len,
    rnd = n.rnd;
  Lr(n, sx, sz, 1.5, 0.35, 0.28, DbGold, 2.1, 0.85);
  const sp = n.particles.use(Mt.mote).tint(DbGold, DbShell);
  for (let k = 0; k < n.n(10); k++) {
    const f = rnd.range(0, 0.7);
    sp.spawn(
      sx + dx * f + rnd.signed() * 0.3,
      0.42 + rnd.range(0, 0.35),
      sz + dz * f + rnd.signed() * 0.3,
      nx * rnd.range(4.5, 8.5),
      rnd.range(0.2, 1.0),
      nz * rnd.range(4.5, 8.5),
      0.32,
      0.18,
      0.05,
    );
  }
  n.light(sx, sz, 0.85, DbGold, 4.0, 5.8, 0.2);
}

function dbWingLeapFx(n, t) {
  const s = t.pos.x,
    i = t.pos.y,
    tx = t.to ? t.to.x : s,
    tz = t.to ? t.to.y : i,
    dx = tx - s,
    dz = tz - i,
    len = Math.hypot(dx, dz) || 1,
    nx = dx / len,
    nz = dz / len,
    rnd = n.rnd;
  Lr(n, s, i, 0.4, 2.2, 0.3, DbShell, 2.3, 0.9);
  n.glow
    .spawn(qe.hoop, sn.hoop, 0.32)
    .at(s, 0.65, i)
    .vel(0, 2.8, 0)
    .scale(0.6, 2.1)
    .color(DbGold, 2.1, 0.85)
    .fade(0.03, 0.48);
  const sp = n.particles.use(Mt.mote).tint(DbGold, DbGreen);
  for (let k = 0; k < n.n(10); k++) {
    sp.spawn(
      s + rnd.signed() * 0.45,
      0.55 + rnd.range(0, 0.6),
      i + rnd.signed() * 0.45,
      nx * rnd.range(3.5, 7.5) + rnd.signed() * 1.1,
      rnd.range(1.6, 3.6),
      nz * rnd.range(3.5, 7.5) + rnd.signed() * 1.1,
      0.34,
      0.16,
      0.05,
    );
  }
  n.light(s, i, 1.0, DbGold, 4.8, 6.6, 0.24);
}

function dbPoopTrailFx(n, t) {
  const s = t.pos.x,
    i = t.pos.y,
    tier = t.tier || 3,
    isGold = tier >= 4,
    r = t.radius || (isGold ? 2.5 : 1.7),
    dur = t.dur || 4.0,
    rnd = n.rnd;
  n.decals
    .add(Xt.ink, s + rnd.signed() * 0.14, i + rnd.signed() * 0.14, r * 0.96, dur)
    .rot(rnd.next() * oe)
    .params(0.85, 0.35)
    .color(isGold ? DbOchre : DbMud, isGold ? 1.55 : 1.35, 0.88)
    .under(DbDeep, 0.62);
  n.decals
    .add(Xt.scorch, s + rnd.signed() * 0.18, i + rnd.signed() * 0.18, r * 0.56, dur * 0.9)
    .rot(rnd.next() * oe)
    .color(isGold ? DbGold : DbDeep, isGold ? 1.45 : 1.15, 0.72);
  const stink = n.particles.use(Mt.puff).tint(DbSlime, DbMud);
  for (let k = 0; k < n.n(isGold ? 4 : 3); k++) {
    stink.spawn(
      s + rnd.signed() * r * 0.5,
      0.16,
      i + rnd.signed() * r * 0.5,
      rnd.signed() * 0.45,
      rnd.range(0.45, 1.15),
      rnd.signed() * 0.45,
      rnd.range(0.65, 1.15),
      0.22,
      0.56,
    );
  }
  const chunk = n.particles.use(Mt.debris).tint(isGold ? DbGold : DbMud, DbDeep);
  for (let k = 0; k < n.n(isGold ? 4 : 2); k++) {
    chunk.spawn(
      s + rnd.signed() * r * 0.45,
      0.14,
      i + rnd.signed() * r * 0.45,
      rnd.signed() * 1.4,
      rnd.range(0.8, 2.0),
      rnd.signed() * 1.4,
      0.34,
      0.16,
      0.06,
    );
  }
}

function dbBallSlamFx(n, t) {
  const s = t.pos.x,
    i = t.pos.y,
    r = t.radius || 3.4,
    tier = t.tier || 2,
    isGold = tier >= 4,
    rnd = n.rnd;
  Lr(n, s, i, 0.45, r * 1.18, 0.4, isGold ? DbGold : DbOchre, 2.9, 0.98);
  Lr(n, s, i, 0.3, r * 0.86, 0.32, DbSlime, 2.5, 0.92);
  n.decals
    .add(Xt.ink, s, i, r * 1.08, 3.2)
    .rot(rnd.next() * oe)
    .params(0.95, 0.3)
    .color(isGold ? DbOchre : DbMud, 1.85, 0.94)
    .under(DbDeep, 0.72);
  n.decals
    .add(Xt.dungSplat, s, i, r * 0.98, 2.5)
    .params(1, 0.25)
    .color(DbSlime, 1.65, 0.92)
    .under(DbDeep, 0.72);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * oe + rnd.signed() * 0.5,
      d = rnd.range(r * 0.38, r * 0.82);
    n.decals
      .add(Xt.ink, s + Math.cos(a) * d, i + Math.sin(a) * d, r * rnd.range(0.28, 0.48), 2.8)
      .rot(rnd.next() * oe)
      .params(0.9, 0.35)
      .color(k % 2 === 0 ? DbMud : DbSlime, 1.55, 0.86)
      .under(DbDeep, 0.55);
  }
  n.glow
    .spawn(qe.hoop, sn.hoop, 0.42)
    .at(s, 0.42, i)
    .vel(0, 2.6, 0)
    .scale(0.65, r * 1.24)
    .color(isGold ? DbGold : DbSlime, 2.6, 0.92)
    .fade(0.03, 0.48);
  U0(n, s, 0.75, i, 16, 3.6, 7.6, isGold ? DbGold : DbOchre, DbMud, 0.38);
  const deb = n.particles.use(Mt.debris).tint(isGold ? DbGold : DbMud, DbDeep);
  for (let k = 0; k < n.n(22); k++) {
    const a = rnd.next() * oe,
      v = rnd.range(2.8, 7.8);
    deb.spawn(s, 0.38, i, Math.cos(a) * v, rnd.range(3.6, 8.2), Math.sin(a) * v, rnd.range(0.5, 0.72), rnd.range(0.24, 0.38), 0.08);
  }
  const stink = n.particles.use(Mt.puff).tint(DbSlime, DbMud);
  for (let k = 0; k < n.n(14); k++) {
    const a = rnd.next() * oe,
      v = rnd.range(1.6, 4.8);
    stink.spawn(s, 0.35, i, Math.cos(a) * v, rnd.range(1.4, 3.6), Math.sin(a) * v, rnd.range(0.62, 0.95), 0.38, 0.92);
  }
  const flies = n.particles.use(Mt.mote).tint(DbSlime, DbDeep);
  for (let k = 0; k < n.n(12); k++) {
    const a = rnd.next() * oe,
      v = rnd.range(1.5, 4.5);
    flies.spawn(s + Math.cos(a) * 0.4, 0.6, i + Math.sin(a) * 0.4, Math.cos(a) * v, rnd.range(1.6, 4.2), Math.sin(a) * v, 0.78, 0.14, 0.07);
  }
  n.light(s, i, 1.25, isGold ? DbGold : DbSlime, 7.8, 10.5, 0.34);
  n.shake(0.36, s, i);
}

function dbDigDashFx(n, t) {
  const s = t.pos.x,
    i = t.pos.y,
    dx = t.dir ? t.dir.x : 1,
    dz = t.dir ? t.dir.y : 0,
    rnd = n.rnd;
  Lr(n, s, i, 0.35, 1.9, 0.28, DbMud, 2.0, 0.86);
  const deb = n.particles.use(Mt.debris).tint(DbMud, DbGold);
  for (let k = 0; k < n.n(10); k++) {
    deb.spawn(
      s + rnd.signed() * 0.4,
      0.24,
      i + rnd.signed() * 0.4,
      -dx * rnd.range(1.6, 4.4) + rnd.signed() * 1.5,
      rnd.range(1.8, 4.2),
      -dz * rnd.range(1.6, 4.4) + rnd.signed() * 1.5,
      0.38,
      0.19,
      0.06,
    );
  }
  const dust = n.particles.use(Mt.puff).tint(DbMud, W.dust);
  for (let k = 0; k < n.n(8); k++) {
    dust.spawn(s, 0.2, i, -dx * rnd.range(1.2, 3.2) + rnd.signed() * 1.2, rnd.range(0.5, 1.5), -dz * rnd.range(1.2, 3.2) + rnd.signed() * 1.2, 0.42, 0.24, 0.48);
  }
  n.light(s, i, 0.85, DbGold, 4.2, 6.0, 0.22);
}

function dbUltStartFx(n, t) {
  const s = t.pos.x,
    i = t.pos.y,
    r = t.radius || 2.8,
    rnd = n.rnd;
  Lr(n, s, i, 0.4, r * 1.15, 0.38, DbGold, 2.8, 0.96);
  n.glow
    .spawn(qe.hoop, sn.hoop, 0.38)
    .at(s, 0.55, i)
    .vel(0, 2.8, 0)
    .scale(0.65, r * 1.25)
    .color(DbGold, 2.6, 0.92)
    .fade(0.03, 0.5);
  U0(n, s, 0.8, i, 12, 3.2, 6.8, DbGold, DbShell, 0.36);
  const sp = n.particles.use(Mt.spark).tint(DbGold, W.white);
  for (let k = 0; k < n.n(12); k++) {
    const a = rnd.next() * oe,
      v = rnd.range(2.2, 5.4);
    sp.spawn(s + Math.cos(a) * 0.5, 0.4, i + Math.sin(a) * 0.5, Math.cos(a) * v, rnd.range(2.4, 5.4), Math.sin(a) * v, 0.44, 0.2, 0.05);
  }
  n.light(s, i, 1.2, DbGold, 7.2, 9.5, 0.34);
  n.shake(0.24, s, i);
}

function dbUltBoomFx(n, t) {
  const s = t.pos.x,
    i = t.pos.y,
    r = t.radius || 5.0,
    tier = t.tier || 4,
    isGold = tier >= 4,
    rnd = n.rnd;
  // 中心三层猎奇炸粪冲击波与巨大溅射泥滩
  Lr(n, s, i, 0.55, r * 1.28, 0.52, isGold ? DbGold : DbOchre, 3.3, 0.99);
  Lr(n, s, i, 0.4, r * 0.98, 0.42, DbSlime, 2.9, 0.95);
  Lr(n, s, i, 0.25, r * 0.68, 0.34, DbMud, 2.5, 0.92);
  n.decals
    .add(Xt.ink, s, i, r * 1.18, 4.6)
    .rot(rnd.next() * oe)
    .params(1.0, 0.32)
    .color(isGold ? DbOchre : DbMud, 2.0, 0.96)
    .under(DbDeep, 0.78);
  n.decals
    .add(Xt.dungSplat, s, i, r * 1.08, 3.6)
    .params(1, 0.28)
    .color(isGold ? DbGold : DbSlime, 1.85, 0.94)
    .under(DbDeep, 0.76);
  // 四散溅射的大块屎泥滩
  const splats = isGold ? 8 : 6;
  for (let k = 0; k < splats; k++) {
    const a = (k / splats) * oe + rnd.signed() * 0.38,
      d = rnd.range(r * 0.42, r * 1.04);
    n.decals
      .add(Xt.ink, s + Math.cos(a) * d, i + Math.sin(a) * d, r * rnd.range(0.28, 0.52), rnd.range(3.4, 4.5))
      .rot(rnd.next() * oe)
      .params(0.92, 0.35)
      .color(k % 3 === 0 ? DbSlime : k % 2 === 0 ? (isGold ? DbGold : DbOchre) : DbMud, 1.68, 0.9)
      .under(DbDeep, 0.62);
  }
  // 双层毒气粪浪光环冲天炸开
  n.glow
    .spawn(qe.hoop, sn.hoop, 0.52)
    .at(s, 0.45, i)
    .vel(0, 3.6, 0)
    .scale(0.85, r * 1.35)
    .color(isGold ? DbGold : DbOchre, 3.0, 0.96)
    .fade(0.03, 0.55);
  n.glow
    .spawn(qe.hoop, sn.hoop, 0.44)
    .at(s, 0.95, i)
    .vel(0, 5.2, 0)
    .scale(0.55, r * 0.98)
    .color(DbSlime, 2.6, 0.9)
    .fade(0.03, 0.5);
  U0(n, s, 0.95, i, 24, 4.6, 10.4, isGold ? DbGold : DbOchre, DbSlime, 0.48);
  // 喷泉式高抛大坨屎块漫天飞溅
  const deb = n.particles.use(Mt.debris).tint(isGold ? DbGold : DbMud, DbDeep);
  for (let k = 0; k < n.n(34); k++) {
    const a = rnd.next() * oe,
      v = rnd.range(2.6, 10.6);
    deb.spawn(
      s + rnd.signed() * 0.6,
      0.55,
      i + rnd.signed() * 0.6,
      Math.cos(a) * v,
      rnd.range(4.8, 11.4),
      Math.sin(a) * v,
      rnd.range(0.62, 0.96),
      rnd.range(0.3, 0.52),
      0.1,
    );
  }
  // 翻涌而起的黄绿臭气蘑菇云
  const stink = n.particles.use(Mt.puff).tint(DbSlime, DbMud);
  for (let k = 0; k < n.n(24); k++) {
    const a = rnd.next() * oe,
      v = rnd.range(1.4, 6.6);
    stink.spawn(
      s + rnd.signed() * 0.8,
      0.42,
      i + rnd.signed() * 0.8,
      Math.cos(a) * v,
      rnd.range(1.8, 5.2),
      Math.sin(a) * v,
      rnd.range(0.78, 1.25),
      0.46,
      1.28,
    );
  }
  // 四处乱窜的毒绿苍蝇光点
  const flies = n.particles.use(Mt.mote).tint(DbSlime, isGold ? DbGold : DbDeep);
  for (let k = 0; k < n.n(22); k++) {
    const a = rnd.next() * oe,
      v = rnd.range(2.0, 6.8);
    flies.spawn(
      s + Math.cos(a) * rnd.range(0.3, 1.2),
      0.8 + rnd.range(0, 1.2),
      i + Math.sin(a) * rnd.range(0.3, 1.2),
      Math.cos(a) * v,
      rnd.range(2.2, 5.6),
      Math.sin(a) * v,
      rnd.range(0.75, 1.15),
      0.18,
      0.08,
    );
  }
  n.light(s, i, 1.6, isGold ? DbGold : DbSlime, 10.5, 14.5, 0.46);
  n.shake(isGold ? 0.62 : 0.48, s, i);
}

const SpGreen = Lt(0x6be87a);
const SpBright = Lt(0x8fffa0);
const SpLime = Lt(0xd8ff66);
const SpPale = Lt(0xb5f5bc);

function springShoesJumpFx(n, t) {
  const s = t.pos.x,
    i = t.pos.y,
    rnd = n.rnd;
  Lr(n, s, i, 0.35, 1.55, 0.34, SpGreen, 1.8, 0.85);
  n.decals.add(Xt.rings, s, i, 1.55, 0.42).params(3, 0.22).color(SpGreen, 1.6);
  for (let k = 0; k < 3; k++) {
    n.glow
      .spawn(qe.hoop, sn.hoop, 0.28 + k * 0.06)
      .at(s, 0.18 + k * 0.28, i)
      .vel(0, 2.2 + k * 0.6, 0)
      .scale(0.55 + k * 0.18, 1.6)
      .color(k % 2 === 0 ? SpBright : SpLime, 1.8, 0.88)
      .fade(0.03, 0.48);
  }
  const p = n.particles.use(Mt.mote).tint(SpLime, SpGreen);
  for (let k = 0; k < n.n(10); k++) {
    const a = (k / 10) * oe + rnd.signed() * 0.3;
    p.spawn(s + Math.cos(a) * 0.35, 0.2, i + Math.sin(a) * 0.35, Math.cos(a) * 2.4, rnd.range(1.8, 4.2), Math.sin(a) * 2.4, 0.32, 0.22, 0.04);
  }
}

function springShoesLandFx(n, t) {
  const s = t.pos.x,
    i = t.pos.y,
    rnd = n.rnd;
  Lr(n, s, i, 0.45, 2.2, 0.28, SpBright, 1.7, 0.85);
  n.decals.add(Xt.rings, s, i, 1.8, 0.38).params(2, 0.26).color(SpGreen, 1.45);
  n.glow
    .spawn(qe.hoop, sn.hoop, 0.26)
    .at(s, 0.14, i)
    .scale(0.45, 2.4)
    .color(SpBright, 1.6, 0.84)
    .fade(0.03, 0.45);
  const d = n.particles.use(Mt.dust).tint(SpPale, W.dust);
  for (let k = 0; k < n.n(8); k++) {
    const a = (k / 8) * oe;
    d.spawn(s + Math.cos(a) * 0.3, 0.12, i + Math.sin(a) * 0.3, Math.cos(a) * 2.8, rnd.range(0.7, 1.7), Math.sin(a) * 2.8, 0.34, 0.22, 0.42);
  }
}

export const EXTRA_FX_LIB = {
  magnet_pull: magnetPullFx,
  magnet_slam: magnetSlamFx,
  fx_magnet_pull: magnetPullFx,
  fx_magnet_slam: magnetSlamFx,
  dungbeetle_poop_eat: dbPoopEatFx,
  dungbeetle_ball_catch: dbBallCatchFx,
  dungbeetle_ball_hit: dbBallHitFx,
  dungbeetle_ball_push: dbBallPushFx,
  dungbeetle_ball_recall: dbBallRecallFx,
  dungbeetle_wing_leap: dbWingLeapFx,
  dungbeetle_ball_slam: dbBallSlamFx,
  dungbeetle_dig_dash: dbDigDashFx,
  dungbeetle_ult_start: dbUltStartFx,
  dungbeetle_ult_boom: dbUltBoomFx,
  dungbeetle_poop_trail: dbPoopTrailFx,
  spring_shoes_jump: springShoesJumpFx,
  spring_shoes_land: springShoesLandFx,
};

export const HERO_RUN_FX = {};

// 全英雄跑动扬尘：贴着左右脚挂点轻量起尘，跑得越快尘点越干脆，不挡视线
export function tickHeroRunFx(e, t, tickRun) {
  if (!tickRun) return;
  const pt = t.playerTeam,
    rnd = e.rnd;
  for (const o of t.state.units) {
    if (o.kind !== 'hero' || !o.alive || (o.team !== pt && !o.visible[pt])) continue;
    if (e.focusDist(o.pos.x, o.pos.y) > 30 || !e.anchors.get(o.id, e.a)) continue;
    const vx = (o.pos.x - o.prevPos.x) / xo,
      vz = (o.pos.y - o.prevPos.y) / xo,
      spd = Math.hypot(vx, vz);
    const customRun = HERO_RUN_FX[o.heroId];
    if (customRun && customRun(e, t, o, { vx, vz, spd }) === !0) continue;
    if (spd < 1.8) continue;
    if (!rnd.chance(spd > 6.2 ? 0.65 : 0.38)) continue;
    const foot = rnd.chance(0.5) ? 'legL' : 'legR';
    let fx = e.a.x,
      fy = 0.09,
      fz = e.a.z;
    if (e.anchors.attach?.(o.id, foot, e.v)) {
      fx = e.v.x;
      fy = Math.max(0.06, Math.min(0.28, e.v.y));
      fz = e.v.z;
    }
    e.particles
      .use(Mt.dust)
      .tint(W.dust, W.dustDark)
      .spawn(
        fx + rnd.signed() * 0.14,
        fy,
        fz + rnd.signed() * 0.14,
        -vx * 0.22 + rnd.signed() * 0.45,
        rnd.range(0.35, 0.85),
        -vz * 0.22 + rnd.signed() * 0.45,
        0.34,
        0.18,
        0.36,
      );
    if (spd > 6.6) {
      const pal = ws[o.heroId] ?? ws.panyue;
      e.particles
        .use(Mt.mote)
        .tint(pal.glow, W.white)
        .spawn(
          fx + rnd.signed() * 0.12,
          fy + 0.16,
          fz + rnd.signed() * 0.12,
          -vx * 0.35,
          rnd.range(0.2, 0.6),
          -vz * 0.35,
          0.22,
          0.11,
          0.04,
        );
    }
  }
}
