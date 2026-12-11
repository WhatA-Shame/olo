// 44-data-4.js — data｜61 个顶层语句｜56KB
// 对应 game.pretty.js 第 82716–84668 行
// 关键内容：
//   kq                    必须为正数
//   Uq                    集结双方英雄…
//   Xq                    重新开始
//   e1                    chijin
//   Ic                    xingli
//   G6                    damage
//
// 由 tools/split.mjs 自动生成；手改后若重新生成会被覆盖。
import { rn, v0 } from './01-audio.js';
import { Nh, Se, kr } from './02-data.js';
import { zT } from './04-audio-2.js';
import { MI } from './16-render-5.js';
import { xo } from './18-core.js';
import { getActiveMapId, u8 } from './21-core-4.js';
import { Hf, gB, q8, vB, xB, yB, zi } from './32-ui.js';
import { pH, vH, yH } from './34-ui-2.js';
import { $H } from './35-ui-3.js';
import { QH, XH } from './36-ui-4.js';
import { $a, E0, FG } from './40-ui-8.js';
import { WG, assignSmartLanes, draftBalancedTeam, rf } from './41-ai.js';
import { Hl, JV, Jh, KV, NV, Oi, QV, RV, Ss, Ui, XV, Xk, Zo, createFogState, createSummonUnit, dy, eu, hW, hy, iu, jV, py, qV, ql, tu, x6 } from './42-ai-2.js';
import { heroKartId, kartSpec, preloadKart } from './47-kart.js';
import { preloadMobModels } from './51-mob-models.js';
import { preloadMonsterModels } from './52-monster-models.js';
import { screenFx } from './54-screen-fx.js';
import { initMobilePwa, setLandscapeHintEnabled } from './49-mobile.js';
import { $j, $m, AW, Aj, Ba, Bo, CW, Cj, Cs, Dh, FW, Fj, Gj, Gm, HW, Hm, Jj, Kj, Lj, O6, Oj, Pr, Qj, Uj, Va, Vf, Vj, Wj, Wm, Wn, Xj, YW, Yj, Zj, _o, addPsychedelicStack, am, aq, by, dW, ds, eq, fW, fj, gS, gy, hj, ia, iq, jW, jj, my, nS, nj, oa, om, qj, sq, tq, tr, vS, wo, xS, yS, zW, zh } from './43-data-3.js';

function applyPoopFilter(sim, target, dmg, minIntensity = 0.22, accum = !1) {
  if (!target || target.id !== sim.state.playerId) return;
  const dealt = Math.max(0, Number(dmg) || 0),
    hpFrac = dealt / Math.max(400, target.stats?.maxHp || 1500),
    raw = 0.16 + Math.pow(Math.min(1, dealt / 650), 0.72) * 0.68 + Math.min(0.45, hpFrac * 1.45),
    intensity = Math.max(minIntensity, Math.min(1.45, raw));
  screenFx.add("poop", { dur: 4.0, intensity, accum });
}

Oi("panyue", "ult", {
  movement: !0,
  noAnim: !0,
  aimLead: $a("panyue", "ult", "leapTime"),
  cast(n) {
    const { sim: t, caster: e } = n,
      s = n.val("leapTime"),
      i = Cs(e.pos),
      a = ia(e.team);
    let o = null;
    fW(t, e, n.targetPos.x, n.targetPos.y, s, (c) => {
      if ((Va(t, e, "unstoppable", "panyue_ult"), c !== "arrived" || !e.alive)) {
        o && Xk(t, o);
        return;
      }
      const f = Cs(e.pos),
        d = oa(n, "damage", { hp: "hpRatio" });
      ds(t, "panyue_ult_land", f, e.team, { unitId: e.id, radius: n.radius });
      for (const h of Pr(t, f, n.radius, a)) (wo(n, h, d, "physical"), yS(t, h, n.val("knockup"), e));
      Zo(t, {
        visual: "panyue_ult_fissure",
        owner: e,
        pos: f,
        radius: n.radius,
        duration: n.val("zoneDur"),
        tickInterval: sq,
        firstTick: 0,
        onTick(h, u) {
          for (const m of Pr(h, u.pos, u.radius, a)) tr(h, m, n.val("slow"), iq, e, "panyue_fissure");
        },
      });
    });
    const r = e.rt.dash,
      l = r ? { x: r.toX, y: r.toY } : Cs(e.pos);
    (Wn(t, e, "unstoppable", { duration: s + aq, sourceId: e.id, key: "panyue_ult", merge: "replace" }),
      ds(t, "panyue_ult_leap", i, e.team, { unitId: e.id, from: i, to: Cs(l) }),
      (o = Zo(t, { visual: "telegraph", owner: e, pos: l, radius: n.radius, duration: s })));
  },
});

const mP = Se.mushroom.passive.values;

// 被动：普攻与技能命中都攒 1 层菌丝，叠满爆开（额外魔法伤害 + 等量护盾）
// 注意 Wn/Va/tr/ds 的第一个参数都是 sim，不是施法上下文；wo 要的是 {sim,caster,slot}
function mushStack(t, e, s) {
  if (!e.alive || !s || !s.alive || Ss(e) || Ss(s)) return;
  const i = am(e, "mushroom_passive");
  if (i < mP.hits - 1) {
    Wn(t, e, "mushroom_passive", { duration: 1 / 0, maxStacks: mP.hits - 1, sourceId: e.id });
    return;
  }
  Va(t, e, "mushroom_passive");
  const a = wo({ sim: t, caster: e, slot: "passive" }, s, e.stats.maxHp * mP.hpRatio, "magic");
  (s.alive && tr(t, s, mP.slow, mP.slowDur, e, "mushroom_passive"),
    a > 0 &&
      // 每层护盾用独立 key，Vf 会把同类护盾的 value 累加，等于"伤害多少盾就多少"
      Wn(t, e, "shield", { duration: mP.shieldDur, value: a, sourceId: e.id }),
    ds(t, "mushroom_passive_burst", e.pos, e.team, { unitId: e.id, targetId: s.id, amount: a }));
}

function mushHasCc(u) {
  if (!u || !u.alive) return !0;
  if (u.rt.stunned || u.rt.silenced || u.rt.airborne || u.rt.rooted) return !0;
  if (Ba(u, "fear") || Ba(u, "charm") || Ba(u, "taunt") || Ba(u, "stasis")) return !0;
  return !1;
}

function mushSteerAngle(cur, want, maxStep) {
  let diff = want - cur;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  if (diff > maxStep) diff = maxStep;
  else if (diff < -maxStep) diff = -maxStep;
  return cur + diff;
}

function mushStopRoll(sim, unit, reason = "arrived") {
  const st = unit?.h?._mushRoll;
  if (!st || st.stopped) return;
  st.stopped = !0;
  unit.h._mushRoll = null;
  Ba(unit, "mushroom_s1_roll") && Va(sim, unit, "mushroom_s1_roll");
  unit.chargeBar = null;
  if (unit.skills?.s1) {
    unit.skills.s1.cdMax = st.cdMax;
    unit.skills.s1.cd = st.cdMax;
  }
  if (unit.rt.dash === st.dash) iu(sim, unit, reason);
  if (reason === "wall" || reason === "cancel" || reason === "mana") unit.rt.path = null;
  if (unit.alive && reason !== "death") {
    vS(sim, unit, "roll_stop", 0.58, !1);
    ds(sim, "mushroom_s1_stop", Cs(unit.pos), unit.team, {
      unitId: unit.id,
      dir: { x: Math.cos(unit.facing), y: Math.sin(unit.facing) },
      wall: reason === "wall",
    });
  }
}

tu("mushroom", {
  // 叠满那一击的额外伤害统一由 mushStack 里的 wo() 结算，这里不再往普攻里加 bonusMagic，否则会算两遍
  onBasicAttackHit(n, t, e) {
    Ss(e) || mushStack(n, t, e);
  },
  onDeath(n, t) {
    if (t.h._mushRoll) mushStopRoll(n, t, "death");
    t.chargeBar = null;
  },
  onTick(n, t, e) {
    const st = t.h._mushRoll;
    if (!st || st.stopped) return;
    const d = t.rt.dash,
      dt = e || 0.05;
    if (!t.alive) return void mushStopRoll(n, t, "death");
    if (!d || d !== st.dash || d.anim !== "roll") return void mushStopRoll(n, t, "interrupted");
    if (mushHasCc(t)) return void mushStopRoll(n, t, "cc");
    const elapsed = n.state.time - st.startAt;
    if (elapsed >= st.rollTime) return void mushStopRoll(n, t, "arrived");

    // 血条下方黄条实时显示 1 技能剩余滚动时间
    const ratio = Math.max(0.02, Math.min(1, 1 - elapsed / Math.max(0.1, st.rollTime)));
    t.chargeBar = { ratio, full: !0 };
    d.speed = Math.min(st.maxSpeed, st.dashSpeed + elapsed * st.accel);

    // 参考史太郎 3 阶推球的角速度平滑转向（支持摇杆/WASD 与鼠标寻路）
    let wantAng = null;
    if (t.rt.moveMode === Jh && t.rt.dirX * t.rt.dirX + t.rt.dirY * t.rt.dirY > 0.01) {
      wantAng = Math.atan2(t.rt.dirY, t.rt.dirX);
    } else if (t.rt.path && t.rt.pathIdx < t.rt.path.length) {
      const p = t.rt.path;
      while (t.rt.pathIdx < p.length - 1 && Math.hypot(p[t.rt.pathIdx].x - t.pos.x, p[t.rt.pathIdx].y - t.pos.y) < 1.1) {
        t.rt.pathIdx++;
      }
      const g = p[t.rt.pathIdx],
        dx = g.x - t.pos.x,
        dy = g.y - t.pos.y;
      if (dx * dx + dy * dy > 0.25) wantAng = Math.atan2(dy, dx);
    }
    if (wantAng !== null) {
      const curAng = Math.atan2(d.dirY, d.dirX),
        nextAng = mushSteerAngle(curAng, wantAng, st.turnRate * dt);
      d.dirX = Math.cos(nextAng);
      d.dirY = Math.sin(nextAng);
      t.facing = nextAng;
    }

    if (elapsed >= st.nextReset) {
      d.hitIds.length = 0;
      st.nextReset = elapsed + st.tickInterval;
    }
    st.trailAcc += dt;
    if (st.trailAcc >= 0.16) {
      st.trailAcc -= 0.16;
      ds(n, "mushroom_s1_trail", t.pos, t.team, { unitId: t.id });
    }
  },
});

Oi("mushroom", "s1", {
  movement: !0,
  noAnim: !0,
  lockTime: 0,
  aimSpeed: $a("mushroom", "s1", "dashSpeed"),
  aimRange: 9,
  cast(n) {
    const { sim: t, caster: e } = n;
    // 二段主动取消：立刻急停并触发停下专属动画，开始进入冷却
    if (n.isRecast || Ba(e, "mushroom_s1_roll") || e.h._mushRoll) {
      mushStopRoll(t, e, "cancel");
      return;
    }
    const s = n.val("rollTime"),
      i = n.val("dashSpeed"),
      a = n.val("maxSpeed"),
      o = n.val("accel"),
      r = oa(n, "damage", { hp: "hpRatio" }),
      l = n.val("impactRadius"),
      c = n.val("tickInterval"),
      weak = n.val("followRatio"),
      knockupDur = n.val("knockup"),
      followStun = n.val("followStun") || 0.35,
      impactManaPct = n.val("impactManaPct") || 0.015,
      turnRate = n.val("turnRate") || 1.35,
      // 冷却从滚动结束后才开始算：先留 0.2 秒防误触，随后可随时再按 1 技能主动取消
      cdMax = e.skills.s1.cdMax,
      hitCount = new Map(),
      foe = ia(e.team),
      hitOk = (u) => u.kind !== "tower" && u.kind !== "core" && foe(u);

    e.skills.s1.cd = 0.2;
    Wn(t, e, "mushroom_s1_roll", {
      duration: s + 0.5,
      sourceId: e.id,
      key: "mushroom_s1_roll",
      merge: "replace",
    });
    e.chargeBar = { ratio: 1, full: !0 };
    ds(t, "mushroom_s1_dash", n.origin, e.team, { unitId: e.id, dir: Cs(n.dir) });
    Hm(t, e, {
      dir: n.dir,
      distance: 9999,
      speed: i,
      hitRadius: e.radius + 0.7,
      filter: hitOk,
      anim: "roll",
      onHit(d) {
        const h = Cs(d.pos),
          manaCost = (e.stats?.maxMana || 0) * impactManaPct;
        if (manaCost > 0) e.mana = Math.max(0, e.mana - manaCost);
        ds(t, "mushroom_s1_impact", h, e.team, { unitId: e.id, radius: l });
        for (const u of Pr(t, d.pos, l, hitOk)) {
          // 每个单位第一次被撞：满额伤害 + 击飞；之后每次 25% 伤害且仅眩晕（不再击飞）
          const m = hitCount.get(u.id) ?? 0;
          hitCount.set(u.id, m + 1);
          const x = m === 0 ? 1 : weak;
          wo(n, u, r * x, "physical");
          if (u.alive) {
            if (m === 0) yS(t, u, knockupDur, e);
            else Gj(t, u, followStun, e);
          }
          mushStack(t, e, u);
        }
        if (manaCost > 0 && e.mana <= 0.01) {
          e.mana = 0;
          mushStopRoll(t, e, "mana");
          return !0;
        }
        return !1;
      },
      onEnd(reason) {
        mushStopRoll(t, e, reason);
      },
    });
    e.h._mushRoll = {
      dash: e.rt.dash,
      startAt: t.state.time,
      rollTime: s,
      dashSpeed: i,
      maxSpeed: a,
      accel: o,
      tickInterval: c,
      turnRate,
      cdMax,
      nextReset: c,
      trailAcc: 0,
      stopped: !1,
    };
    vS(t, e, "roll", s, !1);
  },
});

function stopMushS2(n, t, e) {
  t.rt.mushS2 = null;
  t.skills.s2.cd = e;
}

Oi("mushroom", "s2", {
  lockTime: 0,
  cast(n) {
    const { sim: t, caster: e } = n,
      s = e.rt;
    if (s.mushS2) {
      // 再按一次 = 主动收起（把这次按键的法力退回去）
      return void (n.def && (e.mana = Math.min(e.stats.maxMana, e.mana + n.def.manaCost[n.level - 1])),
      stopMushS2(t, e, 1.2));
    }
    const i = n.val("manaPerSec"),
      a = oa(n, "damage", { ap: "apRatio" }),
      o = n.val("slow"),
      r = n.val("slowDur"),
      l = n.val("channelTime"),
      c = n.val("tickInterval"),
      f = Cs(n.dir);
    (e.skills.s2.cd = 0, (s.mushS2 = { until: t.state.time + l, nextTick: 0, nextFx: 0, dir: f }));
    (e.facing = Math.atan2(f.y, f.x), vS(t, e, "cast_s2", l, !1));
    const d = () => ds(t, "mushroom_s2_spray", e.pos, e.team, {
      unitId: e.id,
      dir: Cs(s.mushS2 ? s.mushS2.dir : f),
      radius: n.range,
      angle: n.angle,
    });
    d();
    const h = () => {
      const u = s.mushS2;
      if (!u) return;
      if (!e.alive || s.stunned || t.state.time >= u.until) return void stopMushS2(t, e, 1.5);
      const m = i * 0.1;
      if (e.mana < m) return void stopMushS2(t, e, 1.5);
      if (
        ((e.mana -= m),
        t.state.time >= u.nextTick &&
          ((u.nextTick = t.state.time + c),
          (() => {
            // 每段（每 tick）最多叠 1 层被动，命中播放软绵孢子泡泡命中特效与音效
            let stacked = !1,
              hitFxCount = 0;
            for (const x of $j(t, e.pos, u.dir, n.range, n.angle, ia(e.team))) {
              wo(n, x, a, "magic");
              tr(t, x, o, r, e, "mushroom_s2");
              x.alive && addPsychedelicStack(t, x, e, 1);
              if (hitFxCount < 2) {
                hitFxCount++;
                ds(t, "mushroom_s2_hit", Cs(x.pos), e.team, { unitId: e.id, targetId: x.id });
              }
              stacked || ((stacked = !0), mushStack(t, e, x));
            }
          })()),
        t.state.time >= u.nextFx)
      ) {
        u.nextFx = t.state.time + 0.3;
        d();
      }
      t.schedule(0.1, h);
    };
    t.schedule(0.1, h);
  },
});

Oi("mushroom", "ult", {
  movement: !0,
  noAnim: !0,
  aimLead: $a("mushroom", "ult", "warnTime"),
  cast(n) {
    const { sim: t, caster: e } = n,
      s = n.val("warnTime"),
      i = n.val("leapTime"),
      a = Cs(n.origin),
      o = { x: n.targetPos.x, y: n.targetPos.y },
      // 全图范围：飞得越远，落地半径越大、伤害越高、滞空越久
      dist = Math.hypot(o.x - a.x, o.y - a.y),
      k = Math.min(1, dist / Math.max(1, n.val("farRange"))),
      radius = n.val("radiusMin") + (n.val("radiusMax") - n.val("radiusMin")) * k,
      dmg = oa(n, "damage", { hp: "hpRatio" }) * (1 + n.val("farDamage") * k),
      leap = i + k * 0.55,
      knock = n.val("knockup");
    (Wn(t, e, "unstoppable", {
      duration: s + leap + 0.1,
      sourceId: e.id,
      key: "mushroom_ult",
      merge: "replace",
    }),
      ds(t, "mushroom_ult_charge", a, e.team, { unitId: e.id }),
      vS(t, e, "channel", s, !1),
      Zo(t, { visual: "telegraph", owner: e, pos: o, radius, duration: s + leap }),
      // 蓄力期间把镜头拉远并把焦点挪到"人—落点"中间，全图跳的时候才看得见落点
      (e.rt.mushUlt = { until: t.state.time + s + leap, x: o.x, y: o.y, fromX: a.x, fromY: a.y, radius }),
      t.schedule(s, () => {
        e.alive &&
          fW(t, e, o.x, o.y, leap, (r) => {
            if (r !== "arrived" || !e.alive) return void (e.rt.mushUlt = null);
            const l = Cs(e.pos);
            ds(t, "mushroom_ult_land", l, e.team, { unitId: e.id, radius });
            for (const f of Pr(t, l, radius, ia(e.team)))
              (wo(n, f, dmg, "magic"), f.alive && yS(t, f, knock, e), mushStack(t, e, f));
            e.rt.mushUlt = null;
          });
      }));
  },
});

const e1 = Se.chijin.passive.values,
  B6 = E0("chijin", "s1");

tu("chijin", {
  onSkillCast(n, t, e) {
    (e !== "s1" && e !== "s2" && e !== "ult") ||
      Wn(n, t, "chijin_ember", { duration: e1.window, sourceId: t.id, merge: "replace" });
  },
  modifyBasicAttack(n, t, e, s) {
    Ss(e) || !Ba(t, "chijin_ember") || (s.bonus += e1.damage + e1.adRatio * t.stats.ad);
  },
  onBasicAttackHit(n, t, e) {
    Ss(e) ||
      !Ba(t, "chijin_ember") ||
      (Va(n, t, "chijin_ember"),
      ds(n, "chijin_passive_hit", e.pos, t.team, { unitId: t.id, targetId: e.id }),
      xS(n, t, t, t.stats.maxHp * e1.healHpRatio));
  },
  statMods(n, t, e) {
    const s = Dh(t, "chijin_blaze");
    s && (e.asPct += s.value);
  },
  onTick(n, t) {
    if (t.rt.act !== null) return;
    const e = Dh(t, "chijin_spin");
    e && vS(n, t, "spin", e.timeLeft, !1);
  },
});

Oi("chijin", "s1", {
  aimLead: B6,
  cast(n) {
    const { sim: t, caster: e } = n;
    Wm(n, B6, () => {
      const s = oa(n, "damage", { ad: "adRatio" });
      ds(t, "chijin_s1_slash", e.pos, e.team, {
        unitId: e.id,
        dir: Cs(n.dir),
        radius: n.range,
        angle: n.angle,
      });
      for (const i of $j(t, e.pos, n.dir, n.range, n.angle, ia(e.team)))
        (wo(n, i, s, "physical"), tr(t, i, n.val("slow"), n.val("slowDur"), e, "chijin_s1"));
    });
  },
});

Oi("chijin", "s2", {
  movement: !0,
  noAnim: !0,
  lockTime: 0,
  aimSpeed: $a("chijin", "s2", "dashSpeed"),
  cast(n) {
    const { sim: t, caster: e } = n,
      s = Cs(e.pos);
    (ds(t, "chijin_s2_dash", s, e.team, {
      unitId: e.id,
      from: s,
      to: by(t, e, n.dir, n.range),
      dir: Cs(n.dir),
    }),
      Wn(t, e, "chijin_blaze", {
        duration: n.val("asDur"),
        value: n.val("asBonus"),
        sourceId: e.id,
        merge: "replace",
      }),
      Hm(t, e, {
        dir: n.dir,
        distance: n.range,
        speed: n.val("dashSpeed"),
        hitRadius: n.width * 0.5,
        filter: ia(e.team),
        onHit(i) {
          wo(n, i, oa(n, "damage", { ad: "adRatio" }), "physical");
        },
      }));
  },
});

Oi("chijin", "ult", {
  noAnim: !0,
  lockTime: 0,
  cast(n) {
    const { sim: t, caster: e } = n,
      s = n.val("duration"),
      i = n.val("tick"),
      a = Math.round(s / i),
      o = ia(e.team);
    let r = 0;
    (ds(t, "chijin_ult_start", e.pos, e.team, { unitId: e.id }),
      Wn(t, e, "chijin_spin", { duration: s, sourceId: e.id, merge: "replace" }),
      qj(t, e, ["slow"]),
      Wn(t, e, "dmg_reduction", {
        duration: s,
        value: n.val("reduction"),
        sourceId: e.id,
        key: "chijin_ult",
        merge: "replace",
      }),
      vS(t, e, "spin", s, !1),
      Zj(t, e, s),
      Zo(t, {
        visual: "chijin_ult_spin",
        owner: e,
        pos: e.pos,
        radius: n.radius,
        duration: s,
        follow: e,
        tickInterval: i,
        firstTick: n.def ? n.def.castTime : 0,
        onTick(l, c) {
          if (r >= a) return;
          r++;
          const f = oa(n, "damage", { ad: "adRatio" });
          ds(l, "chijin_ult_tick", c.pos, e.team, { unitId: e.id, radius: c.radius });
          for (const d of Pr(l, c.pos, c.radius, o)) wo(n, d, f, "physical");
          Jj(l, e);
        },
      }));
  },
});

// ── 牛魔 ────────────────────────────────────────────────────
// 火焰层数「磨砂火焰」是 s2 的被动部分，但 s1 的火路和 ult 的火路也会叠，
// 所以单独抽成 nmFlame() 给三个技能共用。
const NMP = Se.niumo.passive.values,
  NMS1 = Se.niumo.skills.s1,
  NMS2 = Se.niumo.skills.s2,
  NMSU = Se.niumo.skills.ult;

const nmS2Lv = (t) => Math.max(1, t.skills.s2.level),
  nmUltLv = (t) => Math.max(1, t.skills.ult.level),
  nmFlameDps = (t) => Nh(NMS2, "flameDps", nmS2Lv(t));

function nmFlammable(u) {
  return u.kind === "hero" || u.kind === "minion" || u.kind === "monster";
}

// 叠一层火焰：每层每秒掉 dps 点魔法伤害，最多 7 层，重复施加会刷新持续时间并把 dps 更新到当前等级
function nmFlame(sim, src, u, dps) {
  if (!u.alive || !nmFlammable(u)) return;
  Wn(sim, u, "niumo_flame", {
    sourceId: src.id,
    duration: Nh(NMS2, "flameDur", nmS2Lv(src)),
    value: dps,
    maxStacks: Nh(NMS2, "maxStacks", 1),
    stacks: 1,
    tickInterval: 1,
    onTick(s, b) {
      const o = s.byId.get(b.sourceId);
      o && o.alive && u.alive && gS(s, o, u, b.value * b.stacks, "magic", !0);
    },
  });
}

// 直线命中：先按半径粗筛，再算「点到线段」的距离，避免用锥形近似出来的边角误差
function nmLine(sim, from, dir, range, halfW, filter) {
  const out = [],
    seen = new Set();
  for (let i = 0; i <= 6; i++) {
    const k = (i / 6) * range,
      p = { x: from.x + dir.x * k, y: from.y + dir.y * k };
    for (const u of Pr(sim, p, halfW + 1.5, filter)) {
      if (seen.has(u.id)) continue;
      const ex = u.pos.x - from.x,
        ey = u.pos.y - from.y,
        proj = ex * dir.x + ey * dir.y,
        c = proj < 0 ? 0 : proj > range ? range : proj,
        dx = from.x + dir.x * c - u.pos.x,
        dy = from.y + dir.y * c - u.pos.y;
      if (Math.hypot(dx, dy) > halfW + u.radius) continue;
      (seen.add(u.id), out.push(u));
    }
  }
  return out;
}

// 火路：沿线段铺几堆火做视觉，再用一个区域按线段判定伤害（一个区域 tick 一次，不会重叠多打）
function nmTrail(sim, owner, from, dir, range, halfW, dps, dur, tick, fdps) {
  for (let i = 0; i < 4; i++) {
    const k = ((i + 0.5) / 4) * range;
    Zo(sim, {
      visual: "niumo_trail",
      owner,
      pos: { x: from.x + dir.x * k, y: from.y + dir.y * k },
      radius: halfW * 0.95,
      duration: dur,
    });
  }
  Zo(sim, {
    visual: "niumo_trail",
    owner,
    pos: { x: from.x + dir.x * range * 0.5, y: from.y + dir.y * range * 0.5 },
    radius: halfW * 0.6,
    duration: dur,
    tickInterval: tick,
    firstTick: 0.06,
    onTick(s) {
      for (const u of nmLine(s, from, dir, range, halfW, ia(owner.team)))
        u.alive && (zh(s, owner, u, dps, "magic", "s1"), nmFlame(s, owner, u, fdps));
    },
  });
}

tu("niumo", {
  // 被动：攻速 -30%
  statMods(n, t, e) {
    e.asPct -= NMP.asPenalty;
  },
  // 被动：普攻伤害 140%~250%，最大生命越高越接近上限
  modifyBasicAttack(n, t, e, s) {
    const k = Math.min(1, Math.max(0, (t.stats.maxHp - NMP.hpBase) / NMP.hpSpan));
    s.mult *= NMP.dmgMin + (NMP.dmgMax - NMP.dmgMin) * k;
  },
  // 开大状态下普攻带有火焰层数的敌人时，标记本次普攻为消耗层数的致命一击（驱动专属处决动作）
  onBasicAttackStart(n, t, e) {
    const isExec = !!(e && !Ss(e) && Ba(t, "niumo_ult") && (Dh(e, "niumo_flame")?.stacks ?? 0) > 0);
    t.h._nmExecUntil = isExec ? n.state.time + Math.max(0.85, t.animDur || 0.9) : 0;
  },
  // 大招期间：普攻吃掉目标身上所有火焰层数，每层追加伤害并回血
  onBasicAttackHit(n, t, e) {
    if (Ss(e) || !Ba(t, "niumo_ult")) return;
    const b = Dh(e, "niumo_flame");
    if (!b || b.stacks <= 0) return;
    const st = b.stacks,
      lv = nmUltLv(t);
    (Va(n, e, "niumo_flame"),
      ds(n, "niumo_burst", e.pos, t.team, { unitId: t.id, targetId: e.id, stacks: st }),
      zh(n, t, e, st * (Nh(NMSU, "perStack", lv) + Nh(NMSU, "adRatio", lv) * t.stats.ad), "magic", "ult"),
      xS(n, t, t, t.stats.maxHp * Nh(NMSU, "healPerStack", lv) * st));
  },
  // 大招期间击杀敌方英雄：刷新烈焰牛魔变身与免控持续时间
  onKill(n, t, victim) {
    if (!t.alive || !victim || victim.kind !== "hero" || !Ba(t, "niumo_ult")) return;
    const dur = t.h._nmUltDur || Nh(NMSU, "duration", nmUltLv(t));
    (Wn(n, t, "niumo_ult", { duration: dur, sourceId: t.id, merge: "replace" }),
      Wn(n, t, "unstoppable", { duration: dur, sourceId: t.id, key: "niumo_ult", merge: "replace" }),
      ds(n, "niumo_ult_start", t.pos, t.team, { unitId: t.id, duration: dur, refresh: !0 }));
  },
});

Oi("niumo", "s1", {
  noAnim: !0,
  lockTime: 0.38,
  cast(n) {
    const { sim: t, caster: e } = n,
      from = Cs(e.pos),
      dir = Cs(n.dir),
      len = n.range,
      wid = n.width,
      hw = wid * 0.5,
      windup = n.def.castTime || 0.3;
    // 0.3 秒前摇：立刻摆出重劈蓄力并铺直线矩形预警，0.3 秒整劈落
    (vS(t, e, "cast_s1", 0.56, !0),
      ds(t, "niumo_s1_warn", from, e.team, {
        unitId: e.id,
        dir,
        radius: len,
        width: wid,
        duration: windup,
      }));
    Wm(n, windup, () => {
      ds(t, "niumo_s1_slash", from, e.team, {
        unitId: e.id,
        dir,
        radius: len,
        width: wid,
      });
      for (const u of nmLine(t, from, dir, len, hw, ia(e.team)))
        wo(n, u, oa(n, "damage", { ad: "adRatio" }), "physical");
      nmTrail(
        t,
        e,
        from,
        dir,
        len,
        hw,
        n.val("burnDps"),
        n.val("trailDur"),
        n.val("tick"),
        nmFlameDps(e),
      );
    });
  },
});

Oi("niumo", "s2", {
  movement: !0,
  noAnim: !0,
  lockTime: 0,
  cast(n) {
    const { sim: t, caster: e } = n,
      dir = Cs(n.dir),
      dur = n.val("duration"),
      len = n.range,
      hw = n.width * 0.5,
      fdps = nmFlameDps(e),
      // 8 段 → 24 段，总伤害不变：每段 1/3
      segs = Math.max(1, n.val("segments")),
      tick = dur / segs,
      dmg = (n.val("sprayDmg") + n.val("sprayAd") * e.stats.ad) * (8 / segs),
      // 叠层节奏也不变：每 3 段叠一次，整段下来还是 8 次
      stackEvery = segs / 8,
      // 「烈焰行军」边喷边朝锁定方向前进：期间免控、禁止转向与普攻
      march = e.stats.moveSpeed * 0.45,
      // 火锥贴花得跟着人走：每 0.2 秒重铺一张短命锥，靠重叠维持「一直在喷」
      coneEvery = Math.max(1, Math.round(0.2 / tick)),
      lockFacing = Math.atan2(dir.y, dir.x);
    // 立刻清空旧的移动/普攻指令并缴械，挂上 niumo_march（免控 + 禁普攻）并锁死朝向
    ((e.rt.moveMode = 0),
      (e.h.atkOrder = !1),
      (e.targetId = -1),
      Zj(t, e, dur),
      Wn(t, e, "niumo_march", { duration: dur, sourceId: e.id, key: "niumo_march", merge: "replace" }),
      (e.rt.noSteerUntil = t.state.time + dur),
      (e.facing = lockFacing),
      vS(t, e, "cast_s2", dur, !0));
    let left = dur,
      i = 0;
    const step = () => {
      if (!e.alive) return;
      // 先前进，再按新位置喷，锥形和伤害线才跟着人走；撞墙就原地喷
      const nx = e.pos.x + dir.x * march * tick,
        ny = e.pos.y + dir.y * march * tick;
      t.nav.isFree(nx, ny, e.rt.navR) && ((e.pos.x = nx), (e.pos.y = ny));
      const from = Cs(e.pos),
        idx = i++,
        stack = idx % stackEvery === 0,
        cone = idx % coneEvery === 0;
      ((e.facing = lockFacing),
        ds(t, "niumo_s2_spray", from, e.team, {
          unitId: e.id,
          dir,
          radius: len,
          // 只有部分段重铺火锥本体（0.32 秒），其余段只添火星，锥形才会跟着人往前推
          cone,
          duration: 0.32,
          // 视觉角度有个下限：太窄的锥形 decal / 弧光在俯视角度下几乎看不见
          angle: Math.max(0.5, Math.atan2(hw, len) * 2),
        }),
        (left -= tick),
        left > 1e-6 && t.schedule(tick, step));
      for (const u of nmLine(t, from, dir, len, hw, ia(e.team))) {
        if (!u.alive) continue;
        (zh(t, e, u, dmg, "magic", "s2"), stack && nmFlame(t, e, u, fdps));
      }
    };
    step();
  },
});

Oi("niumo", "ult", {
  noAnim: !0,
  lockTime: 0,
  movement: !0,
  cast(n) {
    const { sim: t, caster: e } = n,
      dur = n.val("duration"),
      tick = n.val("trailTick"),
      tdur = n.val("trailDur"),
      tdps = n.val("trailDps"),
      fdps = nmFlameDps(e),
      gen = (e.h._nmUltGen = (e.h._nmUltGen || 0) + 1);
    ((e.h._nmUltDur = dur),
      ds(t, "niumo_ult_start", e.pos, e.team, { unitId: e.id, duration: dur }),
      Wn(t, e, "niumo_ult", { duration: dur, sourceId: e.id, merge: "replace" }),
      Wn(t, e, "unstoppable", { duration: dur, sourceId: e.id, key: "niumo_ult", merge: "replace" }));
    // 只要 niumo_ult 还在（含击杀刷新续期），每隔 trailTick 在脚下留一团火
    const step = () => {
      if (!e.alive || e.h._nmUltGen !== gen || !Ba(e, "niumo_ult")) return;
      const p = Cs(e.pos);
      (Zo(t, {
        visual: "niumo_trail",
        owner: e,
        pos: p,
        radius: 1.55,
        duration: tdur,
        tickInterval: 0.6,
        firstTick: 0.12,
        onTick(s) {
          for (const u of Pr(s, p, 1.55 + 1.5, ia(e.team)))
            u.alive &&
              Math.hypot(u.pos.x - p.x, u.pos.y - p.y) <= 1.55 + u.radius &&
              (zh(s, e, u, tdps, "magic", "ult"), nmFlame(s, e, u, fdps));
        },
      }),
        t.schedule(tick, step));
    };
    step();
  },
});

const XSP = Se.xuesong.passive.values;

tu("xuesong", {
  // 被动「警告铁锹」：攻速减少 70%
  statMods(n, t, e) {
    e.asPct -= XSP.asPenalty;
  },
  // 普攻变为前方锥形范围伤害并眩晕所有命中敌人
  onBasicAttackHit(n, t, e) {
    const dx = e.pos.x - t.pos.x,
      dy = e.pos.y - t.pos.y,
      d = Math.hypot(dx, dy),
      dir = d > 1e-4 ? { x: dx / d, y: dy / d } : { x: Math.cos(t.facing), y: Math.sin(t.facing) },
      coneRad = (XSP.coneAngle * Math.PI) / 180,
      range = Math.max(t.stats.attackRange, d + 0.4);
    ds(n, "xuesong_basic_cone", t.pos, t.team, {
      unitId: t.id,
      dir,
      radius: range,
      angle: coneRad,
    });
    !Ss(e) && e.alive && Gj(n, e, XSP.stunDur, t);
    const splashDmg = t.stats.ad * XSP.aoeRatio;
    for (const u of $j(n, t.pos, dir, range, coneRad, ia(t.team, { exclude: e }))) {
      if (!u.alive) continue;
      (gS(n, t, u, splashDmg, "physical"), Gj(n, u, XSP.stunDur, t));
    }
  },
});

Oi("xuesong", "s1", {
  noAnim: !0,
  lockTime: 0,
  cast(n) {
    const { sim: t, caster: e } = n;
    // 二段：抛沙子（高额法伤 + 强力减速 + 致盲 + 沙暴特效）
    if (n.isRecast) {
      Va(t, e, "xuesong_sand");
      const dst = Cs(n.targetPos),
        rad = n.radius;
      (Qj(e, dst),
        vS(t, e, "cast_s1", 0.32, !1),
        ds(t, "xuesong_sand_throw", e.pos, e.team, { unitId: e.id, to: dst, targetPos: dst, radius: rad }));
      const dmg = oa(n, "damage", { ap: "apRatio" }),
        blindDur = n.val("blindDur"),
        slowVal = n.val("slow"),
        slowDur = n.val("slowDur");
      Wm(n, 0.26, () => {
        ds(t, "xuesong_sand_burst", dst, e.team, { unitId: e.id, radius: rad });
        for (const u of Pr(t, dst, rad, ia(e.team))) {
          if (!u.alive) continue;
          (wo(n, u, dmg, "magic"),
            Wn(t, u, "blind", { duration: blindDur, sourceId: e.id }),
            Wn(t, u, "slow", { duration: slowDur, value: slowVal, sourceId: e.id, key: "xuesong_s1_slow", merge: "replace" }),
            // 被沙子糊脸的本人：整个画面盖一层沙（跟着致盲走，退得比致盲慢半拍）
            u.id === t.state.playerId && screenFx.add("sand", { dur: blindDur + 0.35, intensity: 1 }));
        }
      });
      return;
    }
    // 一段：按选定方位原地花 2 秒反复撬地铲沙，挖出 60 秒阻挡通行的凹陷沙坑
    const digTime = n.val("digTime"),
      pitR = n.val("pitRadius"),
      pitDur = n.val("pitDur"),
      holdDur = n.val("holdDur"),
      pitOffset = pitR + e.radius + 0.15;
    let fx = n.dir ? n.dir.x : Math.cos(e.facing),
      fy = n.dir ? n.dir.y : Math.sin(e.facing),
      dl = Math.hypot(fx, fy);
    if (dl > 1e-4) {
      fx /= dl;
      fy /= dl;
    } else {
      fx = Math.cos(e.facing);
      fy = Math.sin(e.facing);
    }
    let useDist = pitOffset;
    if (n.targetPos) {
      const pdx = n.targetPos.x - e.pos.x,
        pdy = n.targetPos.y - e.pos.y,
        pdist = Math.hypot(pdx, pdy);
      if (pdist > 1e-4) {
        fx = pdx / pdist;
        fy = pdy / pdist;
      }
      useDist = Math.max(pitOffset, Math.min(3.8, pdist));
    }
    e.facing = Math.atan2(fy, fx);
    const pitPos = { x: e.pos.x + fx * useDist, y: e.pos.y + fy * useDist };
    t.nav.nearestFree(pitPos.x, pitPos.y, 0.6, pitPos);
    e.h._xsDigZone && (Xk(t, e.h._xsDigZone), (e.h._xsDigZone = null));
    const digZone = Zo(t, {
      visual: "xuesong_dig_mound",
      owner: e,
      pos: pitPos,
      radius: pitR,
      duration: digTime + 0.08,
    });
    e.h._xsDigZone = digZone;
    const clearDig = (sim, unit) => {
      if (unit.h._xsDigZone === digZone) {
        Xk(sim, digZone);
        unit.h._xsDigZone = null;
      }
    };
    (Wn(t, e, "root", { duration: digTime, sourceId: e.id, key: "xuesong_dig", merge: "replace" }),
      Wn(t, e, "xuesong_dig", {
        duration: digTime,
        sourceId: e.id,
        key: "xuesong_dig",
        merge: "replace",
        onRemove: clearDig,
        onExpire: clearDig,
      }),
      Zj(t, e, digTime),
      (e.rt.lockUntil = t.state.time + digTime),
      vS(t, e, "channel", digTime, !0),
      ds(t, "xuesong_dig_start", pitPos, e.team, { unitId: e.id, duration: digTime, radius: pitR }));
    Wm(
      n,
      digTime,
      () => {
        (Va(t, e, "xuesong_dig"), clearDig(t, e));
        const obsId = `xs_pit_${e.id}_${Math.round(t.state.time * 100)}`;
        t.nav.addObstacle(obsId, pitPos.x, pitPos.y, pitR, "pit");
        // 把坑里站着的活单位安全挤到坑边，避免卡死在不可通行区域里
        for (const u of Pr(t, pitPos, pitR + 1.4)) {
          if (Ss(u) || !u.alive) continue;
          const ox = u.pos.x - pitPos.x,
            oy = u.pos.y - pitPos.y,
            dist = Math.hypot(ox, oy),
            need = pitR + u.radius + 0.2;
          if (dist < need) {
            const nx = dist > 1e-4 ? ox / dist : -fx,
              ny = dist > 1e-4 ? oy / dist : -fy;
            Xj(t, u, { x: pitPos.x + nx * need, y: pitPos.y + ny * need });
          }
        }
        Zo(t, {
          visual: "xuesong_pit",
          owner: e,
          pos: pitPos,
          radius: pitR,
          duration: pitDur,
          onEnd() {
            t.nav.removeObstacle(obsId);
          },
        });
        ds(t, "xuesong_pit_open", pitPos, e.team, { unitId: e.id, radius: pitR });
        const fullCd = e.skills.s1.cdMax;
        Wn(t, e, "xuesong_sand", {
          duration: holdDur,
          sourceId: e.id,
          merge: "replace",
          onExpire(sim, unit) {
            unit.skills.s1.cd = Math.max(unit.skills.s1.cd, fullCd);
          },
        });
        e.skills.s1.cd = 0.15;
      },
      !0,
    );
  },
});

Oi("xuesong", "s2", {
  noAnim: !0,
  lockTime: 0,
  cast(n) {
    const { sim: t, caster: e } = n;
    // 二段：选落点跳下来，落地给周围友军加护盾
    if (n.isRecast) {
      Va(t, e, "xuesong_pole");
      const dst = Cs(n.targetPos),
        leapTime = n.val("leapTime"),
        shieldR = n.val("shieldRadius"),
        shieldVal = n.val("shield") + n.val("hpRatio") * e.stats.maxHp,
        shieldDur = n.val("shieldDur");
      Qj(e, dst);
      fW(t, e, dst.x, dst.y, leapTime, () => {
        if (!e.alive) return;
        const land = Cs(e.pos);
        ds(t, "xuesong_s2_land", land, e.team, { unitId: e.id, radius: shieldR });
        for (const u of Pr(t, land, shieldR, (a) => a.team === e.team && a.kind === "hero"))
          jj(t, u, shieldVal, shieldDur, e, "xuesong_s2");
      });
      return;
    }
    // 一段：原地撑起变为不可选中并开大视野（最多 8 秒）
    const maxDur = n.val("maxDur"),
      fullCd = e.skills.s2.cdMax;
    e.h._xsPoleZone && (Xk(t, e.h._xsPoleZone), (e.h._xsPoleZone = null));
    const ring = Zo(t, {
      visual: "xuesong_pole_ring",
      owner: e,
      pos: Cs(e.pos),
      radius: 2.2,
      duration: maxDur,
    });
    e.h._xsPoleZone = ring;
    ds(t, "xuesong_pole_up", e.pos, e.team, { unitId: e.id, duration: maxDur });
    Wn(t, e, "xuesong_pole", {
      duration: maxDur,
      sourceId: e.id,
      merge: "replace",
      onRemove(sim, unit) {
        unit.h._xsPoleZone && (Xk(sim, unit.h._xsPoleZone), (unit.h._xsPoleZone = null));
      },
      onExpire(sim, unit) {
        (unit.h._xsPoleZone && (Xk(sim, unit.h._xsPoleZone), (unit.h._xsPoleZone = null)),
          (unit.skills.s2.cd = Math.max(unit.skills.s2.cd, fullCd)));
      },
    });
    e.skills.s2.cd = 0.2;
  },
});

function xsUltSlam(sim, caster, landPos, radius, dmg, stunDur) {
  ds(sim, "xuesong_ult_land", landPos, caster.team, { unitId: caster.id, radius });
  for (const u of Pr(sim, landPos, radius, ia(caster.team))) {
    if (!u.alive) continue;
    (zh(sim, caster, u, dmg, "magic", "ult"), Gj(sim, u, stunDur, caster));
  }
}

Oi("xuesong", "ult", {
  noAnim: !0,
  lockTime: 0,
  cast(n) {
    const { sim: t, caster: e } = n;
    // 二段：将举起的敌人投掷到身边任意位置，落地造成伤害和眩晕
    if (n.isRecast) {
      const tid = e.h._xsScoopId ?? -1,
        target = tid >= 0 ? t.byId.get(tid) : null,
        dst = Cs(n.targetPos),
        landR = n.val("landRadius"),
        dmg = oa(n, "damage", { ap: "apRatio" }),
        stunDur = n.val("stunDur");
      ((e.h._xsScoopId = -1),
        Va(t, e, "xuesong_scoop"),
        Qj(e, dst),
        vS(t, e, "cast_ult", 0.34, !1),
        ds(t, "xuesong_ult_throw", e.pos, e.team, { unitId: e.id, targetId: tid, to: dst, targetPos: dst }));
      if (target && target.alive) {
        Va(t, target, "xuesong_lifted");
        fW(t, target, dst.x, dst.y, 0.36, () => {
          const land = target.alive ? Cs(target.pos) : dst;
          xsUltSlam(t, e, land, landR, dmg, stunDur);
        });
      }
      return;
    }
    // 一段：伸长手臂用铁锹铲起一名敌方英雄高举压制 2.5 秒
    const target = n.target;
    if (!target || !target.alive) return;
    const holdDur = n.val("holdDur"),
      landR = n.val("landRadius"),
      dmg = oa(n, "damage", { ap: "apRatio" }),
      stunDur = n.val("stunDur"),
      fullCd = e.skills.ult.cdMax,
      lifted = Wn(t, target, "xuesong_lifted", { duration: holdDur, sourceId: e.id, merge: "replace" });
    if (!lifted) return;
    const tipPos = () => ({
      x: e.pos.x + Math.cos(e.facing) * 1.45,
      y: e.pos.y + Math.sin(e.facing) * 1.45,
    });
    ((e.h._xsScoopId = target.id),
      ds(t, "xuesong_ult_scoop", target.pos, e.team, { unitId: e.id, targetId: target.id }),
      Xj(t, target, tipPos()),
      vS(t, e, "cast_ult", 0.22, !1));
    Wn(t, e, "xuesong_scoop", {
      duration: holdDur,
      sourceId: e.id,
      merge: "replace",
      tickInterval: 0.05,
      onTick(sim, unit) {
        const tgt = sim.byId.get(unit.h._xsScoopId);
        if (!tgt || !tgt.alive || !Ba(tgt, "xuesong_lifted")) {
          ((unit.h._xsScoopId = -1), Va(sim, unit, "xuesong_scoop"), (unit.skills.ult.cd = Math.max(unit.skills.ult.cd, fullCd)));
          return;
        }
        Xj(sim, tgt, {
          x: unit.pos.x + Math.cos(unit.facing) * 1.45,
          y: unit.pos.y + Math.sin(unit.facing) * 1.45,
        });
      },
      onRemove(sim, unit) {
        const id = unit.h._xsScoopId ?? -1;
        if (id >= 0) {
          unit.h._xsScoopId = -1;
          const tgt = sim.byId.get(id);
          tgt && Va(sim, tgt, "xuesong_lifted");
        }
      },
      onExpire(sim, unit) {
        const id = unit.h._xsScoopId ?? -1;
        unit.h._xsScoopId = -1;
        const tgt = id >= 0 ? sim.byId.get(id) : null;
        if (tgt && tgt.alive) {
          Va(sim, tgt, "xuesong_lifted");
          xsUltSlam(sim, unit, Cs(tgt.pos), landR, dmg, stunDur);
        }
        unit.skills.ult.cd = Math.max(unit.skills.ult.cd, fullCd);
      },
    });
    e.skills.ult.cd = 0.2;
  },
});

const STP = Se.stone.passive.values;

function stoneThrowLand(sim, caster, dst, rad, dmg, knockup) {
  ds(sim, "stone_throw_land", dst, caster.team, { unitId: caster.id, radius: rad });
  for (const u of Pr(sim, dst, rad, ia(caster.team))) {
    if (!u.alive) continue;
    wo({ sim, caster, slot: "s2" }, u, dmg, "physical");
    knockup > 0 && yS(sim, u, knockup, caster);
  }
}

function stoneCorpseReady(sim, unit) {
  if (!unit.alive) return;
  const corpseDur = unit.h._stCorpseDur ?? 5,
    fullCd = unit.h._stS2FullCd ?? unit.skills.s2.cdMax;
  unit.h._stLockId = -1;
  Ba(unit, "stone_tether") && Va(sim, unit, "stone_tether");
  Wn(sim, unit, "stone_corpse", {
    duration: corpseDur,
    sourceId: unit.id,
    merge: "replace",
    onExpire(s, u) {
      u.skills.s2.cd = Math.max(u.skills.s2.cd, fullCd);
    },
  });
  unit.skills.s2.cd = 0.15;
  ds(sim, "stone_corpse_ready", unit.pos, unit.team, { unitId: unit.id });
}

function stoneSyncGainsBuff(sim, unit) {
  const g = unit.h.stoneGains;
  if (!g || g.stacks <= 0 || !unit.alive) return;
  const ex = Dh(unit, "stone_gains");
  if (ex) {
    ex.stacks = g.stacks;
    ex.value = g.hp;
    ex.timeLeft = 1 / 0;
  } else {
    const b = Wn(sim, unit, "stone_gains", {
      duration: 1 / 0,
      maxStacks: 999,
      stacks: g.stacks,
      value: g.hp,
      sourceId: unit.id,
      key: "stone_gains",
      merge: "replace",
    });
    b && (b.stacks = g.stacks);
  }
}

function stoneGrantStacks(sim, unit, count, lv) {
  if (!unit || count <= 0) return;
  const vals = Se.stone.skills.s1.values,
    idx = Math.max(0, Math.min(vals.hpPerStack.length - 1, (lv || Math.max(1, unit.skills.s1.level)) - 1)),
    g = unit.h.stoneGains ?? (unit.h.stoneGains = { hp: 0, armor: 0, ad: 0, stacks: 0 });
  g.stacks += count;
  g.hp = Math.round((g.hp + vals.hpPerStack[idx] * count) * 10) / 10;
  g.armor = Math.round((g.armor + vals.armorPerStack[idx] * count) * 10) / 10;
  g.ad = Math.round((g.ad + vals.adPerStack[idx] * count) * 10) / 10;
  stoneSyncGainsBuff(sim, unit);
  _o(sim, unit);
}

tu("stone", {
  statMods(n, t, e) {
    const g = t.h.stoneGains;
    if (!g) return;
    ((e.hp += g.hp), (e.armor += g.armor), (e.ad += g.ad));
  },
  onSpawn(n, t) {
    if (t.h.stoneGains && t.h.stoneGains.stacks > 0) {
      stoneSyncGainsBuff(n, t);
      _o(n, t);
    }
  },
  modifyDamageTaken(n, t, e, s) {
    (s.crit && (s.amount *= 1 - STP.critRed),
      Ba(t, "stone_train") && (s.amount *= 1 + (t.h._stTrainVuln ?? 0.3)));
  },
  modifyBasicAttack(n, t, e, s) {
    !Ss(e) && Ba(t, "stone_passive") && (s.bonus += STP.bonusDmg + STP.adRatio * t.stats.ad);
  },
  onBasicAttackHit(n, t, e) {
    if (Ss(e) || !Ba(t, "stone_passive")) return;
    (Va(n, t, "stone_passive"),
      (t.h._stPassCd = STP.cd),
      ds(n, "stone_passive_hit", e.pos, t.team, { unitId: t.id, targetId: e.id }));
  },
  onTick(n, t, e) {
    if (!t.alive) return;
    if (t.h.stoneGains && t.h.stoneGains.stacks > 0 && !Ba(t, "stone_gains")) stoneSyncGainsBuff(n, t);
    if (!Ba(t, "stone_passive")) {
      const left = (t.h._stPassCd ?? 0) - e;
      if (left <= 0) {
        t.h._stPassCd = 0;
        Wn(n, t, "stone_passive", { duration: 1 / 0, sourceId: t.id, merge: "replace" });
      } else t.h._stPassCd = left;
    }
    if ((t.h._stLockId ?? -1) >= 0 && Ba(t, "stone_tether")) {
      const tgt = n.byId.get(t.h._stLockId);
      (!tgt || !tgt.alive) && stoneCorpseReady(n, t);
    }
  },
  onKill(n, t, victim) {
    if (!t.alive || !victim || !Ba(t, "stone_train")) return;
    const vals = Se.stone.skills.s1.values,
      bonus = victim.kind === "hero" ? vals.killBonusHero : vals.killBonusUnit;
    stoneGrantStacks(n, t, bonus, t.h._stTrainLv || Math.max(1, t.skills.s1.level));
    ds(n, "stone_train_done", t.pos, t.team, { unitId: t.id });
  },
  onTakedown(n, t, e) {
    e && e.id === t.h._stLockId && Ba(t, "stone_tether") && stoneCorpseReady(n, t);
  },
});

Oi("stone", "s1", {
  noAnim: !0,
  lockTime: 0,
  cast(n) {
    const { sim: t, caster: e } = n;
    if (n.isRecast) {
      Va(t, e, "stone_train");
      return;
    }
    const maxDur = n.val("maxDur"),
      vuln = n.val("vuln"),
      fullCd = e.skills.s1.cdMax,
      trainLv = n.level;
    e.h._stTrainVuln = vuln;
    e.h._stTrainLv = trainLv;
    const zone = Zo(t, { visual: "stone_train_ring", owner: e, pos: Cs(e.pos), radius: 1.9, duration: maxDur });
    let settled = !1,
      ticksGiven = 0;
    const finish = (sim, unit, completed) => {
      if (settled) return;
      settled = !0;
      zone && Xk(sim, zone);
      if (completed && unit.alive && ticksGiven < maxDur) {
        const rem = maxDur - ticksGiven;
        ticksGiven = maxDur;
        stoneGrantStacks(sim, unit, rem, trainLv);
      }
      unit.alive && ds(sim, "stone_train_done", unit.pos, unit.team, { unitId: unit.id });
      unit.skills.s1.cd = Math.max(unit.skills.s1.cd, fullCd);
    };
    Wn(t, e, "stone_train", {
      duration: maxDur,
      sourceId: e.id,
      merge: "replace",
      tickInterval: 1,
      onTick(sim, unit) {
        if (!unit.alive || ticksGiven >= maxDur) return;
        ticksGiven++;
        stoneGrantStacks(sim, unit, 1, trainLv);
      },
      onRemove(sim, unit) {
        finish(sim, unit, !1);
      },
      onExpire(sim, unit) {
        finish(sim, unit, !0);
      },
    });
    e.skills.s1.cd = 0.45;
  },
});

Oi("stone", "s2", {
  noAnim: !0,
  lockTime: 0,
  cast(n) {
    const { sim: t, caster: e } = n,
      throwDmg = oa(n, "throwDmg", { ad: "adRatio" }),
      landR = n.val("landRadius"),
      knockup = n.val("knockup");
    // 二段：抓起尸体投掷，范围伤害 + 击飞
    if (n.isRecast) {
      Va(t, e, "stone_corpse");
      const dst = Cs(n.targetPos);
      (Qj(e, dst),
        vS(t, e, "cast_s2", 0.28, !1),
        ds(t, "stone_throw", Cs(e.pos), e.team, { unitId: e.id, to: dst }),
        Wm(n, 0.34, () => {
          stoneThrowLand(t, e, dst, landR, throwDmg, knockup);
        }));
      return;
    }
    const target = n.target;
    if (!target || !target.alive) return;
    (Qj(e, target.pos),
      vS(t, e, "cast_s2", 0.24, !1),
      Wn(t, e, "attack_speed", {
        value: n.val("asBonus"),
        duration: n.val("asDur"),
        sourceId: e.id,
        key: "stone_s2",
        merge: "replace",
      }));
    // 对敌方英雄：减速 50%，3 秒内被其移动或传送带着走，期间持续普攻，阵亡解锁尸体投掷
    if (target.kind === "hero") {
      const lockDur = n.val("lockDur"),
        slowVal = n.val("slow"),
        corpseDur = n.val("corpseDur"),
        fullCd = e.skills.s2.cdMax;
      ((e.h._stLockId = target.id),
        (e.h._stCorpseDur = corpseDur),
        (e.h._stS2FullCd = fullCd),
        tr(t, target, slowVal, lockDur, e, "stone_s2"),
        Wn(t, target, "stone_locked", { duration: lockDur, sourceId: e.id, merge: "replace" }),
        ds(t, "stone_tether", target.pos, e.team, { unitId: e.id, targetId: target.id }),
        (e.targetId = target.id),
        (e.h.atkOrder = !0));
      const cleanup = (sim, unit) => {
        const id = unit.h._stLockId ?? -1;
        if (id < 0) return;
        const tgt = sim.byId.get(id);
        tgt && Va(sim, tgt, "stone_locked");
        if (!tgt || !tgt.alive) {
          stoneCorpseReady(sim, unit);
          return;
        }
        unit.h._stLockId = -1;
      };
      Wn(t, e, "stone_tether", {
        duration: lockDur,
        sourceId: e.id,
        value: target.id,
        merge: "replace",
        tickInterval: 0.05,
        onTick(sim, unit) {
          const id = unit.h._stLockId ?? -1;
          if (id < 0) return;
          const tgt = sim.byId.get(id);
          if (!tgt || !tgt.alive) {
            stoneCorpseReady(sim, unit);
            return;
          }
          if (!unit.alive || unit.rt.dash) return;
          const dx = unit.pos.x - tgt.pos.x,
            dy = unit.pos.y - tgt.pos.y,
            d = Math.hypot(dx, dy),
            maxGap = unit.radius + tgt.radius + 0.55;
          if (d > maxGap) {
            const nx = d > 1e-4 ? dx / d : -Math.cos(tgt.facing),
              ny = d > 1e-4 ? dy / d : -Math.sin(tgt.facing);
            (Xj(sim, unit, { x: tgt.pos.x + nx * maxGap, y: tgt.pos.y + ny * maxGap }), Qj(unit, tgt.pos));
          }
          if (unit.targetId !== tgt.id && !unit.rt.stunned) ((unit.targetId = tgt.id), (unit.h.atkOrder = !0));
        },
        onRemove: cleanup,
        onExpire: cleanup,
      });
      return;
    }
    // 对非英雄单位：史诗野怪原地猛砸，小兵与普通野怪直接抓起投掷
    const isEpic = target.kind === "monster" && !!rn[target.monsterType]?.epic;
    if (isEpic) {
      (stoneThrowLand(t, e, Cs(target.pos), landR, throwDmg, 0),
        tr(t, target, n.val("slow"), 2, e, "stone_s2"));
      return;
    }
    const throwRange = n.val("throwRange");
    let dst = null,
      bestD = 1 / 0;
    for (const h of t.state.heroes) {
      if (h.team === e.team || !h.alive) continue;
      const d = Math.hypot(h.pos.x - e.pos.x, h.pos.y - e.pos.y);
      d <= throwRange && d < bestD && ((bestD = d), (dst = Cs(h.pos)));
    }
    if (!dst) {
      const dist = Math.min(6.2, throwRange);
      dst = { x: e.pos.x + n.dir.x * dist, y: e.pos.y + n.dir.y * dist };
      t.nav.nearestFree(dst.x, dst.y, 0.5, dst);
    }
    ds(t, "stone_throw", Cs(target.pos), e.team, { unitId: e.id, targetId: target.id, to: dst });
    fW(t, target, dst.x, dst.y, 0.34, () => {
      const land = target.alive ? Cs(target.pos) : dst;
      stoneThrowLand(t, e, land, landR, throwDmg, knockup);
    });
  },
});

Oi("stone", "ult", {
  movement: !0,
  noAnim: !0,
  lockTime: 0,
  aimLead: $a("stone", "ult", "leapTime"),
  cast(n) {
    const { sim: t, caster: e } = n;
    Ba(e, "stone_train") && Va(t, e, "stone_train");
    const leapTime = n.val("leapTime"),
      slow = n.val("slow"),
      slowDur = n.val("slowDur"),
      red = n.val("reduction"),
      drDur = n.val("drDur"),
      a = ia(e.team);
    let tele = null;
    fW(t, e, n.targetPos.x, n.targetPos.y, leapTime, (res) => {
      if ((Va(t, e, "unstoppable", "stone_ult"), res !== "arrived" || !e.alive)) {
        tele && Xk(t, tele);
        return;
      }
      const land = Cs(e.pos),
        dmg = oa(n, "damage", { ad: "adRatio", hp: "hpRatio" });
      ds(t, "stone_ult_land", land, e.team, { unitId: e.id, radius: n.radius });
      for (const u of Pr(t, land, n.radius, a)) {
        if (!u.alive) continue;
        (wo(n, u, dmg, "physical"), tr(t, u, slow, slowDur, e, "stone_ult"));
      }
      Wn(t, e, "dmg_reduction", {
        value: red,
        duration: drDur,
        sourceId: e.id,
        key: "stone_ult",
        merge: "replace",
      });
    });
    const d = e.rt.dash,
      dst = d ? { x: d.toX, y: d.toY } : Cs(e.pos);
    (Wn(t, e, "unstoppable", { duration: leapTime + aq, sourceId: e.id, key: "stone_ult", merge: "replace" }),
      (tele = Zo(t, { visual: "telegraph", owner: e, pos: dst, radius: n.radius, duration: leapTime })));
  },
});

const SCP = Se.scallion.passive.values,
  SCS1 = Se.scallion.skills.s1;

function scallionLineUnits(sim, origin, dx, dy, len, halfW, enemyTeam) {
  const mid = { x: origin.x + dx * len * 0.5, y: origin.y + dy * len * 0.5 },
    cand = Pr(sim, mid, len * 0.5 + halfW + 1.5, enemyTeam),
    out = [];
  for (let i = 0; i < cand.length; i++) {
    const u = cand[i];
    if (!u.alive) continue;
    const rx = u.pos.x - origin.x,
      ry = u.pos.y - origin.y,
      proj = rx * dx + ry * dy;
    if (proj < -u.radius || proj > len + u.radius) continue;
    const perp = Math.abs(rx * dy - ry * dx);
    if (perp <= halfW + u.radius) out.push(u);
  }
  return out;
}

function fireScallionSlash(sim, caster, dirX, dirY, isPassive) {
  const lv = Math.max(1, caster.skills.s1.level),
    vals = SCS1.values,
    len = SCS1.cast.range,
    w = SCS1.cast.width,
    l = Math.hypot(dirX, dirY) || 1,
    dx = dirX / l,
    dy = dirY / l,
    rawDmg = (vals.damage[lv - 1] + vals.adRatio * caster.stats.ad) * (isPassive ? vals.passiveRatio : 1),
    shred = vals.shred[lv - 1],
    endPos = { x: caster.pos.x + dx * len, y: caster.pos.y + dy * len },
    ctx = { sim, caster, slot: "s1" },
    hits = scallionLineUnits(sim, caster.pos, dx, dy, len, w * 0.5, ia(caster.team));
  ds(sim, "scallion_s1_slash", caster.pos, caster.team, {
    unitId: caster.id,
    from: Cs(caster.pos),
    to: endPos,
    width: w,
    passive: isPassive,
  });
  for (let i = 0; i < hits.length; i++) {
    const u = hits[i];
    wo(ctx, u, rawDmg, "physical");
    if (u.alive && !Ss(u)) {
      Wn(sim, u, "scallion_shred", {
        duration: vals.shredDur,
        value: shred,
        stacks: 1,
        maxStacks: vals.maxStacks,
        sourceId: caster.id,
        key: "scallion_shred",
      });
    }
  }
}

tu("scallion", {
  statMods(n, t, e) {
    const gl = Dh(t, "scallion_glide");
    gl && (e.movePct += gl.value);
    const boost = Dh(t, "scallion_boost");
    boost && ((e.asPct += boost.value), (e.attackRange += t.h._scBoostRange ?? 1.8));
  },
  onTick(n, t, e) {
    if (!t.alive) return;
    const moved =
      t.rt.moved ||
      (t.pos.x - t.prevPos.x) * (t.pos.x - t.prevPos.x) + (t.pos.y - t.prevPos.y) * (t.pos.y - t.prevPos.y) > 4e-4;
    if (t.inCombat || Ba(t, "scallion_beam")) {
      t.h._scGlide = 0;
    } else if (moved) {
      t.h._scGlide = Math.min(SCP.rampSec, (t.h._scGlide ?? 0) + e);
    } else {
      t.h._scGlide = Math.max(0, (t.h._scGlide ?? 0) - e * 3.2);
    }
    const ratio = (t.h._scGlide ?? 0) / SCP.rampSec,
      lvRatio = Math.min(1, Math.max(0, (t.level - 1) / 14)),
      cap = SCP.minHaste + lvRatio * (SCP.maxHaste - SCP.minHaste),
      haste = ratio * cap;
    if (haste > 0.006) {
      const pct = Math.max(1, Math.round(ratio * 100)),
        ex = Dh(t, "scallion_glide");
      if (ex) {
        ((ex.value = haste), (ex.stacks = pct), (ex.timeLeft = 0.45), (ex.duration = 0.45));
      } else {
        const b = Wn(n, t, "scallion_glide", {
          duration: 0.45,
          value: haste,
          stacks: pct,
          maxStacks: 100,
          sourceId: t.id,
          key: "scallion_glide",
          merge: "replace",
        });
        b && (b.stacks = pct);
      }
      if (Math.abs(haste - (t.h._scGlideLast ?? -1)) >= 0.012) {
        ((t.h._scGlideLast = haste), _o(n, t));
      }
    } else if (Ba(t, "scallion_glide")) {
      (Va(n, t, "scallion_glide"), (t.h._scGlideLast = 0), _o(n, t));
    }
  },
  onBasicAttackHit(n, t, e) {
    if (!t.alive) return;
    e &&
      ds(n, "scallion_basic_whip", t.pos, t.team, {
        unitId: t.id,
        from: Cs(t.pos),
        to: Cs(e.pos),
        range: t.stats.attackRange,
      });
    if (t.skills.s1.level <= 0) return;
    const hitsReq = SCS1.values.hitsToProc,
      cnt = (t.h._scS1Cnt ?? 0) + 1;
    if (cnt < hitsReq) {
      t.h._scS1Cnt = cnt;
      const ex = Dh(t, "scallion_s1_cnt");
      if (ex) {
        ((ex.stacks = cnt), (ex.timeLeft = 8), (ex.duration = 8));
      } else {
        const b = Wn(n, t, "scallion_s1_cnt", {
          duration: 8,
          stacks: cnt,
          maxStacks: hitsReq - 1,
          sourceId: t.id,
          key: "scallion_s1_cnt",
          merge: "replace",
        });
        b && (b.stacks = cnt);
      }
      return;
    }
    ((t.h._scS1Cnt = 0), Va(n, t, "scallion_s1_cnt"));
    const dx = e ? e.pos.x - t.pos.x : Math.cos(t.facing),
      dy = e ? e.pos.y - t.pos.y : Math.sin(t.facing);
    fireScallionSlash(n, t, dx, dy, !0);
  },
});

Oi("scallion", "s1", {
  cast(n) {
    fireScallionSlash(n.sim, n.caster, n.dir.x, n.dir.y, !1);
  },
});

Oi("scallion", "s2", {
  cast(n) {
    const { sim: t, caster: e } = n;
    e.h._scBoostRange = n.val("rangeBonus");
    (Wn(t, e, "scallion_boost", {
      duration: n.val("duration"),
      value: n.val("asBonus"),
      sourceId: e.id,
      key: "scallion_boost",
      merge: "replace",
    }),
      ds(t, "scallion_s2_burst", e.pos, e.team, { unitId: e.id }));
  },
});

Oi("scallion", "ult", {
  movement: !0,
  noAnim: !0,
  lockTime: 0,
  cast(n) {
    const { sim: t, caster: e } = n;
    if (n.isRecast) {
      Va(t, e, "scallion_beam");
      return;
    }
    const from = Cs(e.pos),
      dur = n.val("duration"),
      beamLen = n.val("beamLength"),
      beamW = n.val("beamWidth"),
      tickDmg = oa(n, "tickDamage", { ad: "adRatio" }),
      curHpPct = n.val("curHpPct") || 0,
      slow = n.val("slow"),
      slowDur = n.val("slowDur"),
      turnRate = n.val("turnRate"),
      enemyTeam = ia(e.team),
      fullCd = e.skills.ult.cdMax;
    // 1. 闪现到距离内目标点
    const dx0 = n.targetPos.x - from.x,
      dy0 = n.targetPos.y - from.y,
      dist0 = Math.hypot(dx0, dy0),
      maxR = n.range;
    const rawDst =
        dist0 > maxR && dist0 > 1e-4
          ? { x: from.x + (dx0 / dist0) * maxR, y: from.y + (dy0 / dist0) * maxR }
          : { x: n.targetPos.x, y: n.targetPos.y },
      landed = Cs(Xj(t, e, rawDst));
    ds(t, "scallion_ult_blink", from, e.team, { unitId: e.id, from, to: landed });
    // 2. 确定葱击波初始朝向（优先自动瞄准射程内最近的敌方英雄，否则沿闪现方向）
    let aim = dist0 > 0.25 ? Math.atan2(dy0, dx0) : e.facing,
      bestD = beamLen + 2.5;
    for (let i = 0; i < t.heroes.length; i++) {
      const h = t.heroes[i];
      if (!h.alive || h.team !== enemyTeam || h.rt.untargetable) continue;
      const d = Math.hypot(h.pos.x - landed.x, h.pos.y - landed.y);
      if (d < bestD) {
        bestD = d;
        aim = Math.atan2(h.pos.y - landed.y, h.pos.x - landed.x);
      }
    }
    ((e.facing = aim), (e.h._scBeamAim = aim), (e.rt.disarmUntil = Math.max(e.rt.disarmUntil, t.state.time + dur)));
    const zone = Zo(t, { visual: "scallion_ult_beam", owner: e, pos: landed, radius: 1.85, duration: dur });
    let tickCount = 0,
      settled = !1;
    const emitBeam = (dealDmg) => {
      if (!e.alive) return;
      const bx = Math.cos(e.facing),
        by = Math.sin(e.facing),
        endPos = { x: e.pos.x + bx * beamLen, y: e.pos.y + by * beamLen };
      ds(t, "scallion_beam_tick", e.pos, e.team, {
        unitId: e.id,
        from: Cs(e.pos),
        to: endPos,
        width: beamW,
      });
      if (!dealDmg) return;
      const hits = scallionLineUnits(t, e.pos, bx, by, beamLen, beamW * 0.5, enemyTeam);
      for (let i = 0; i < hits.length; i++) {
        const u = hits[i];
        if (!u.alive) continue;
        const pctDmg = curHpPct > 0 ? (u.kind === "monster" ? Math.min(260, u.hp * curHpPct) : u.hp * curHpPct) : 0;
        (wo(n, u, tickDmg + pctDmg, "physical"), u.alive && tr(t, u, slow, slowDur, e, "scallion_ult"));
      }
    };
    const cleanup = (sim, unit) => {
      if (settled) return;
      settled = !0;
      zone && Xk(sim, zone);
      unit.rt.disarmUntil = Math.min(unit.rt.disarmUntil, sim.state.time);
      unit.skills.ult.cd = Math.max(unit.skills.ult.cd, fullCd);
    };
    Wn(t, e, "scallion_beam", {
      duration: dur,
      sourceId: e.id,
      key: "scallion_beam",
      merge: "replace",
      tickInterval: 0.05,
      onTick(sim, unit) {
        if (!unit.alive) return;
        unit.rt.disarmUntil = Math.max(unit.rt.disarmUntil, sim.state.time + 0.12);
        // 按限速缓慢把激光转向玩家/AI 指定的方向
        let diff = (unit.h._scBeamAim ?? unit.facing) - unit.facing;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const maxStep = turnRate * 0.05;
        unit.facing += Math.max(-maxStep, Math.min(maxStep, diff));
        tickCount++;
        const doDmg = tickCount % 5 === 0,
          doVfx = doDmg || tickCount % 2 === 0;
        doVfx && emitBeam(doDmg);
      },
      onExpire: cleanup,
      onRemove: cleanup,
    });
    // 允许 0.25 秒后再次按大招主动提前中断
    e.skills.ult.cd = 0.25;
    // 落地瞬间立刻喷第一跳激光
    emitBeam(!0);
  },
});

const PBP = Se.paperboy.passive.values,
  PB_CC = ["stun", "airborne", "root", "silence", "slow", "blind", "xuesong_lifted", "magnet_ult_victim"],
  pbTmpPos = { x: 0, y: 0 };

function paperboyFindTower(sim, unit) {
  if (unit.h._pbLastTowerId >= 0) {
    const t = sim.byId.get(unit.h._pbLastTowerId);
    if (t && t.alive && t.kind === "tower" && t.team === unit.team) return t;
  }
  let best = null,
    bestD2 = 1 / 0;
  for (let i = 0; i < sim.units.length; i++) {
    const u = sim.units[i];
    if (!u.alive || u.kind !== "tower" || u.team !== unit.team) continue;
    const dx = u.pos.x - unit.pos.x,
      dy = u.pos.y - unit.pos.y,
      d2 = dx * dx + dy * dy;
    if (d2 < bestD2) {
      bestD2 = d2;
      best = u;
    }
  }
  return best || sim.cores[unit.team] || null;
}

function paperboyOrbitPos(sim, unit, anchor, ang, out) {
  const rad = 3.6,
    tx = anchor.pos.x + Math.cos(ang) * rad,
    ty = anchor.pos.y + Math.sin(ang) * rad;
  sim.nav.nearestFree(tx, ty, unit.rt.navR, out);
  return out;
}

function paperboySpawnEffigy(sim, unit) {
  const anchor = paperboyFindTower(sim, unit);
  if (!anchor) return;
  if (unit.h._pbEffigyZone) {
    Xk(sim, unit.h._pbEffigyZone);
    unit.h._pbEffigyZone = null;
  }
  const ang = unit.h._pbEffigyAng ?? 0,
    start = paperboyOrbitPos(sim, unit, anchor, ang, { x: anchor.pos.x, y: anchor.pos.y }),
    zone = Zo(sim, {
      visual: "paperboy_effigy",
      owner: unit,
      pos: start,
      radius: 1.35,
      duration: 1 / 0,
    });
  ((unit.h._pbEffigyZone = zone),
    (unit.h._pbEffigyAng = ang),
    (unit.h._pbEffigyReadyAt = 0),
    Va(sim, unit, "paperboy_effigy_cd"),
    Wn(sim, unit, "paperboy_effigy_ready", {
      duration: 1 / 0,
      sourceId: unit.id,
      key: "paperboy_effigy_ready",
      merge: "replace",
    }));
}

function paperboyAddGloom(sim, caster, target, stacks) {
  if (!target.alive || Ss(target) || stacks <= 0) return;
  Wn(sim, target, "paperboy_gloom", {
    duration: 1 / 0,
    stacks,
    maxStacks: 99,
    sourceId: caster.id,
    key: "paperboy_gloom",
  });
}

function paperboyDetonateGloom(sim, caster, center, radius, hitSet) {
  const enemyTeam = ia(caster.team),
    ctx = { sim, caster, slot: "passive" };
  for (const u of Pr(sim, center, radius, enemyTeam)) {
    if (!u.alive || hitSet.has(u.id)) continue;
    const gl = Dh(u, "paperboy_gloom");
    if (!gl || gl.stacks <= 0) continue;
    hitSet.add(u.id);
    const dmg = u.stats.maxHp * gl.stacks * PBP.pctPerStack;
    (Va(sim, u, "paperboy_gloom"),
      ds(sim, "paperboy_gloom_burst", u.pos, caster.team, { unitId: caster.id, targetId: u.id }),
      wo(ctx, u, dmg, "true"));
  }
}

tu("paperboy", {
  onSpawn(n, t) {
    t.h._pbEffigyReadyAt === void 0 && (t.h._pbEffigyReadyAt = 0);
    t.h._pbLastTowerId === void 0 && (t.h._pbLastTowerId = -1);
    if (!t.h._pbEffigyZone) {
      const rem = t.h._pbEffigyReadyAt - n.state.time;
      if (rem <= 0) paperboySpawnEffigy(n, t);
      else
        Wn(n, t, "paperboy_effigy_cd", {
          duration: rem,
          sourceId: t.id,
          key: "paperboy_effigy_cd",
          merge: "replace",
        });
    } else if (!Ba(t, "paperboy_effigy_ready")) {
      Wn(n, t, "paperboy_effigy_ready", {
        duration: 1 / 0,
        sourceId: t.id,
        key: "paperboy_effigy_ready",
        merge: "replace",
      });
    }
  },
  onTick(n, t, e) {
    if (t.h._pbEffigyReadyAt === void 0) t.h._pbEffigyReadyAt = 0;
    if (t.alive) {
      let nearId = -1,
        nearD2 = 16 * 16;
      for (let i = 0; i < n.units.length; i++) {
        const u = n.units[i];
        if (!u.alive || u.kind !== "tower" || u.team !== t.team) continue;
        const dx = u.pos.x - t.pos.x,
          dy = u.pos.y - t.pos.y,
          d2 = dx * dx + dy * dy;
        if (d2 < nearD2) {
          nearD2 = d2;
          nearId = u.id;
        }
      }
      nearId >= 0 && (t.h._pbLastTowerId = nearId);
    }
    if (!t.h._pbEffigyZone) {
      if (n.state.time >= t.h._pbEffigyReadyAt) paperboySpawnEffigy(n, t);
    } else {
      const z = t.h._pbEffigyZone,
        anchor = paperboyFindTower(n, t);
      if (anchor) {
        t.h._pbEffigyAng = (t.h._pbEffigyAng ?? 0) + e * 0.75;
        paperboyOrbitPos(n, t, anchor, t.h._pbEffigyAng, pbTmpPos);
        const dx = pbTmpPos.x - z.pos.x,
          dy = pbTmpPos.y - z.pos.y,
          d = Math.hypot(dx, dy),
          step = Math.min(d, 6.5 * e);
        d > 0.02 && ((z.pos.x += (dx / d) * step), (z.pos.y += (dy / d) * step));
      }
    }
    if (Ba(t, "paperboy_suona") && !Dh(t, "shield", "paperboy_s1")) Va(n, t, "paperboy_suona");
  },
  onLethal(n, t) {
    const z = t.h._pbEffigyZone;
    if (!z) return !1;
    const deathPos = Cs(t.pos),
      effigyPos = Cs(z.pos);
    (Xk(n, z), (t.h._pbEffigyZone = null), Va(n, t, "paperboy_effigy_ready"));
    const effCd =
      PBP.effigyCd -
      Math.min(1, Math.max(0, (t.level - 1) / 14)) * (PBP.effigyCd - (PBP.effigyCdMin ?? PBP.effigyCd));
    ((t.h._pbEffigyReadyAt = n.state.time + effCd),
      Wn(n, t, "paperboy_effigy_cd", {
        duration: effCd,
        sourceId: t.id,
        key: "paperboy_effigy_cd",
        merge: "replace",
      }));
    const ratio = PBP.minHeal + Math.min(1, Math.max(0, (t.level - 1) / 14)) * (PBP.maxHeal - PBP.minHeal),
      healed = Math.max(1, t.stats.maxHp * ratio);
    ((t.hp = healed),
      qj(n, t, PB_CC),
      Va(n, t, "paperboy_suona"),
      Va(n, t, "shield", "paperboy_s1"));
    const landed = Cs(Xj(n, t, effigyPos));
    n.emit({ type: "heal", targetId: t.id, amount: healed, pos: landed });
    ds(n, "paperboy_effigy_shatter", deathPos, t.team, { unitId: t.id, to: landed, radius: PBP.radius });
    const hitSet = new Set();
    (paperboyDetonateGloom(n, t, deathPos, PBP.radius, hitSet),
      paperboyDetonateGloom(n, t, landed, PBP.radius, hitSet));
    return !0;
  },
});

Oi("paperboy", "s1", {
  cast(n) {
    const { sim: t, caster: e } = n,
      dur = n.val("duration"),
      rad = n.val("radius"),
      stacksPerSec = n.val("stacksPerSec") + Math.floor((e.level - 1) / 4),
      shieldVal = oa(n, "shield", { hp: "hpRatio" });
    if (e.h._pbSuonaZone) {
      Xk(t, e.h._pbSuonaZone);
      e.h._pbSuonaZone = null;
    }
    const zone = Zo(t, {
      visual: "paperboy_suona_ring",
      owner: e,
      pos: e.pos,
      radius: rad,
      duration: dur,
      follow: e,
    });
    e.h._pbSuonaZone = zone;
    const pulse = (sim, unit) => {
      if (!unit.alive) return;
      ds(sim, "paperboy_suona_pulse", unit.pos, unit.team, { unitId: unit.id, radius: rad });
      for (const u of Pr(sim, unit.pos, rad, ia(unit.team))) paperboyAddGloom(sim, unit, u, stacksPerSec);
    };
    const cleanup = (sim, unit) => {
      if (zone) Xk(sim, zone);
      unit.h._pbSuonaZone === zone && (unit.h._pbSuonaZone = null);
    };
    Wn(t, e, "shield", {
      duration: dur,
      value: shieldVal,
      sourceId: e.id,
      key: "paperboy_s1",
      merge: "replace",
      onRemove(sim, unit) {
        Va(sim, unit, "paperboy_suona");
      },
    });
    Wn(t, e, "paperboy_suona", {
      duration: dur,
      sourceId: e.id,
      key: "paperboy_suona",
      merge: "replace",
      tickInterval: 1,
      onTick(sim, unit) {
        if (!unit.alive || !Dh(unit, "shield", "paperboy_s1")) {
          Va(sim, unit, "paperboy_suona");
          return;
        }
        pulse(sim, unit);
      },
      onExpire: cleanup,
      onRemove: cleanup,
    });
    pulse(t, e);
  },
});

Oi("paperboy", "s2", {
  cast(n) {
    const { sim: t, caster: e } = n,
      tgt = n.target ?? e,
      immuneDur = n.val("immuneDur"),
      hasteVal = n.val("haste"),
      hasteDur = n.val("hasteDur"),
      spd = n.val("speed"),
      applyCrane = (sim, ally) => {
        if (ally && ally.alive) {
          (qj(sim, ally, PB_CC),
            Wn(sim, ally, "paperboy_crane_guard", {
              duration: immuneDur,
              sourceId: e.id,
              key: "paperboy_crane_guard",
              merge: "replace",
            }),
            Vj(sim, ally, hasteVal, hasteDur, e, "paperboy_s2"),
            ds(sim, "paperboy_crane_hit", ally.pos, e.team, { unitId: e.id, targetId: ally.id }));
        }
        if (e.alive && (!ally || ally.id !== e.id)) {
          (Vj(sim, e, hasteVal, hasteDur, e, "paperboy_s2"),
            ds(sim, "paperboy_crane_hit", e.pos, e.team, { unitId: e.id, targetId: e.id }));
        }
      };
    if (tgt.id === e.id) {
      applyCrane(t, e);
      return;
    }
    FW(t, {
      visual: "paperboy_crane",
      owner: e,
      from: e.pos,
      target: tgt,
      speed: spd,
      radius: 0.35,
      onHit(sim, _p, ally) {
        applyCrane(sim, ally);
      },
    });
  },
});

Oi("paperboy", "ult", {
  cast(n) {
    const { sim: t, caster: e } = n,
      tgt = n.target ?? e;
    if (!tgt || !tgt.alive) return;
    const isSelf = tgt.id === e.id,
      dur = n.val("duration"),
      share = isSelf ? 0 : n.val("share"),
      breakRange = n.val("breakRange");
    if (e.h._pbBindTargetId >= 0) {
      const prev = t.byId.get(e.h._pbBindTargetId);
      if (prev) {
        const pb = Dh(prev, "paperboy_bound");
        pb && pb.sourceId === e.id && Va(t, prev, "paperboy_bound");
      }
    }
    e.h._pbBindTargetId = tgt.id;
    Wn(t, tgt, "paperboy_bound", {
      duration: dur,
      value: share,
      sourceId: e.id,
      key: "paperboy_bound",
      merge: "replace",
    });
    const cleanup = (sim, unit) => {
      const ally = sim.byId.get(tgt.id);
      if (ally) {
        const pb = Dh(ally, "paperboy_bound");
        pb && pb.sourceId === unit.id && Va(sim, ally, "paperboy_bound");
      }
      unit.h._pbBindTargetId === tgt.id && (unit.h._pbBindTargetId = -1);
    };
    Wn(t, e, "paperboy_bind", {
      duration: dur,
      value: share,
      sourceId: tgt.id,
      key: "paperboy_bind",
      merge: "replace",
      tickInterval: 0.25,
      onTick(sim, unit) {
        const ally = sim.byId.get(tgt.id);
        if (
          !unit.alive ||
          !ally ||
          !ally.alive ||
          (!isSelf && Math.hypot(ally.pos.x - unit.pos.x, ally.pos.y - unit.pos.y) > breakRange)
        ) {
          Va(sim, unit, "paperboy_bind");
          return;
        }
        ds(sim, "paperboy_bind_tick", unit.pos, unit.team, {
          unitId: unit.id,
          from: Cs(unit.pos),
          to: Cs(ally.pos),
        });
      },
      onExpire: cleanup,
      onRemove: cleanup,
    });
    ds(t, "paperboy_bind_tick", e.pos, e.team, {
      unitId: e.id,
      from: Cs(e.pos),
      to: Cs(tgt.pos),
    });
  },
});

const MGP = Se.maggot.passive.values,
  MG_TIER_R = [0, 1.05, 1.55, 2.15],
  MG_TIER_OBSR = [0, 0.85, 1.32, 1.88],
  MG_TIER_DUR = [0, MGP.smallDur, MGP.medDur, MGP.largeDur],
  MG_TIER_VIS = ["", "maggot_poop_s", "maggot_poop_m", "maggot_poop_l"],
  MG_TIER_W = [0, 1, 2, 4];

function maggotPoopList(sim) {
  return sim._maggotPoops ?? (sim._maggotPoops = []);
}

function maggotEase(u) {
  const c = Math.max(0, Math.min(1, u));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function maggotRemovePoop(sim, rec) {
  if (!rec || rec.removed) return;
  rec.removed = !0;
  if (rec.hasObs) {
    sim.nav.removeObstacle(rec.obsId);
    rec.hasObs = !1;
  }
  const list = maggotPoopList(sim),
    idx = list.indexOf(rec);
  idx >= 0 && list.splice(idx, 1);
  rec.zone && Xk(sim, rec.zone);
}

function maggotPushUnitsOut(sim, pos, obsR) {
  for (const u of Pr(sim, pos, obsR + 1.35)) {
    if (!u.alive || Ss(u) || u.heroId === "maggot") continue;
    const ox = u.pos.x - pos.x,
      oy = u.pos.y - pos.y,
      dist = Math.hypot(ox, oy),
      need = obsR + u.radius + 0.18;
    if (dist < need) {
      const nx = dist > 1e-4 ? ox / dist : 1,
        ny = dist > 1e-4 ? oy / dist : 0;
      Xj(sim, u, { x: pos.x + nx * need, y: pos.y + ny * need });
    }
  }
}

function maggotSetObs(sim, rec, active) {
  if (rec.removed) return;
  if (active && !rec.hasObs) {
    sim.nav.addObstacle(rec.obsId, rec.pos.x, rec.pos.y, rec.obsR, "poop");
    rec.hasObs = !0;
    maggotPushUnitsOut(sim, rec.pos, rec.obsR);
  } else if (!active && rec.hasObs) {
    sim.nav.removeObstacle(rec.obsId);
    rec.hasObs = !1;
  }
}

function maggotTryStartMerges(sim, owner) {
  const list = maggotPoopList(sim);
  // 严格按合成规则发起丝滑融合动画：
  // 1) 金色大粪污吸收靠近的小粪污刷新时长
  // 2) 两坨小粪污 -> 滑向中点合成一坨中粪污
  // 3) 两坨中粪污 -> 滑向中点合成一坨金色大粪污
  for (let i = 0; i < list.length; i++) {
    const p3 = list[i];
    if (p3.removed || p3.state !== "idle" || p3.tier !== 3) continue;
    for (let j = 0; j < list.length; j++) {
      const p1 = list[j];
      if (p1.removed || p1.state !== "idle" || p1.tier !== 1) continue;
      if (Math.hypot(p3.pos.x - p1.pos.x, p3.pos.y - p1.pos.y) <= p3.radius + p1.radius + 1.85) {
        maggotSetObs(sim, p1, !1);
        p1.state = "merging";
        p1.mergeRole = "absorb_into";
        p1.mergeTarget = p3;
        p1.animT = 0;
        p1.animDur = 0.3;
        p1.startX = p1.pos.x;
        p1.startY = p1.pos.y;
        p1.endX = p3.pos.x;
        p1.endY = p3.pos.y;
        p1.mergeOwner = owner;
      }
    }
  }
  const pairMerge = (tier, nextTier, extraDist, dur) => {
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      if (a.removed || a.state !== "idle" || a.tier !== tier) continue;
      let best = null,
        bestD = 1e9;
      for (let j = i + 1; j < list.length; j++) {
        const b = list[j];
        if (b.removed || b.state !== "idle" || b.tier !== tier) continue;
        const d = Math.hypot(a.pos.x - b.pos.x, a.pos.y - b.pos.y);
        if (d <= a.radius + b.radius + extraDist && d < bestD) {
          bestD = d;
          best = b;
        }
      }
      if (!best) continue;
      const mid = { x: (a.pos.x + best.pos.x) * 0.5, y: (a.pos.y + best.pos.y) * 0.5 };
      sim.nav.withNoPoop(!0, () => sim.nav.nearestFree(mid.x, mid.y, 0.7, mid));
      maggotSetObs(sim, a, !1);
      maggotSetObs(sim, best, !1);
      a.state = "merging";
      a.mergeRole = "primary";
      a.mergePartner = best;
      a.mergeNextTier = nextTier;
      a.mergeOwner = owner;
      a.animT = 0;
      a.animDur = dur;
      a.startX = a.pos.x;
      a.startY = a.pos.y;
      a.endX = mid.x;
      a.endY = mid.y;
      best.state = "merging";
      best.mergeRole = "secondary";
      best.mergePartner = a;
      best.animT = 0;
      best.animDur = dur;
      best.startX = best.pos.x;
      best.startY = best.pos.y;
      best.endX = mid.x;
      best.endY = mid.y;
    }
  };
  pairMerge(1, 2, 1.85, 0.34);
  pairMerge(2, 3, 2.05, 0.38);
}

function maggotUpdatePoops(sim, dt) {
  if (sim._mgPoopLastTick === sim.state.time) return;
  sim._mgPoopLastTick = sim.state.time;
  const list = maggotPoopList(sim);
  let needCheckOwner = null;
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    if (p.removed) continue;
    if (p.state === "sucking") {
      p.animT += dt / p.animDur;
      const caster = sim.byId.get(p.suckOwnerId);
      if (caster && caster.alive) {
        p.endX = caster.pos.x + p.suckOffX;
        p.endY = caster.pos.y + p.suckOffY;
      }
      const k = maggotEase(p.animT);
      p.pos.x = p.startX + (p.endX - p.startX) * k;
      p.pos.y = p.startY + (p.endY - p.startY) * k;
      if (p.zone) {
        p.zone.pos.x = p.pos.x;
        p.zone.pos.y = p.pos.y;
      }
      if (p.animT >= 1) {
        sim.nav.withNoPoop(!0, () => sim.nav.nearestFree(p.pos.x, p.pos.y, 0.7, p.pos));
        if (p.zone) {
          p.zone.pos.x = p.pos.x;
          p.zone.pos.y = p.pos.y;
        }
        p.state = "idle";
        maggotSetObs(sim, p, !0);
        if (caster) needCheckOwner = caster;
      }
    } else if (p.state === "merging") {
      if (p.mergeRole === "absorb_into") {
        const tgt = p.mergeTarget;
        if (!tgt || tgt.removed) {
          p.state = "idle";
          maggotSetObs(sim, p, !0);
          continue;
        }
        p.endX = tgt.pos.x;
        p.endY = tgt.pos.y;
        p.animT += dt / p.animDur;
        const k = maggotEase(p.animT);
        p.pos.x = p.startX + (p.endX - p.startX) * k;
        p.pos.y = p.startY + (p.endY - p.startY) * k;
        if (p.zone) {
          p.zone.pos.x = p.pos.x;
          p.zone.pos.y = p.pos.y;
        }
        if (p.animT >= 1) {
          const own = p.mergeOwner ?? sim.byId.get(p.ownerId);
          maggotRemovePoop(sim, p);
          if (tgt.zone) {
            tgt.zone.timeLeft = MGP.largeDur;
            tgt.zone.duration = MGP.largeDur;
          }
          own && ds(sim, "maggot_poop_merge", tgt.pos, own.team, { unitId: own.id, tier: 3 });
        }
      } else {
        p.animT += dt / p.animDur;
        const k = maggotEase(p.animT);
        p.pos.x = p.startX + (p.endX - p.startX) * k;
        p.pos.y = p.startY + (p.endY - p.startY) * k;
        if (p.zone) {
          p.zone.pos.x = p.pos.x;
          p.zone.pos.y = p.pos.y;
        }
        if (p.mergeRole === "primary" && p.animT >= 1) {
          const partner = p.mergePartner,
            mid = { x: p.endX, y: p.endY },
            nextTier = p.mergeNextTier,
            own = p.mergeOwner ?? sim.byId.get(p.ownerId);
          maggotRemovePoop(sim, partner);
          maggotRemovePoop(sim, p);
          if (own) {
            maggotSpawnPoop(sim, own, mid, nextTier, !0);
            ds(sim, "maggot_poop_merge", mid, own.team, { unitId: own.id, tier: nextTier });
            needCheckOwner = own;
          }
        }
      }
    } else if (p.state === "draining") {
      p.animT = Math.min(1, p.animT + dt / Math.max(0.1, p.animDur || 2));
      const k = p.animT,
        caster = sim.byId.get(p.drainOwnerId);
      if (caster && caster.alive) {
        p.pos.x = p.startX + (caster.pos.x - p.startX) * k * 0.55;
        p.pos.y = p.startY + (caster.pos.y - p.startY) * k * 0.55;
      }
      if (p.zone) {
        p.zone.pos.x = p.pos.x;
        p.zone.pos.y = p.pos.y;
        p.zone.radius = Math.max(0.06, p.radius * (1 - k * 0.94));
      }
    }
  }
  needCheckOwner && maggotTryStartMerges(sim, needCheckOwner);
}

function maggotSpawnPoop(sim, owner, rawPos, tier, skipMerge = !1) {
  const t = Math.max(1, Math.min(3, tier | 0)),
    pos = { x: rawPos.x, y: rawPos.y };
  sim.nav.withNoPoop(!0, () => sim.nav.nearestFree(pos.x, pos.y, 0.7, pos));
  const seq = (sim._maggotPoopSeq = (sim._maggotPoopSeq ?? 0) + 1),
    obsId = `mg_poop_${seq}`,
    r = MG_TIER_R[t],
    obsR = MG_TIER_OBSR[t],
    dur = MG_TIER_DUR[t],
    list = maggotPoopList(sim);
  const rec = {
      id: seq,
      ownerId: owner.id,
      team: owner.team,
      tier: t,
      pos: Cs(pos),
      radius: r,
      obsR,
      obsId,
      hasObs: !1,
      state: "idle",
      animT: 0,
      animDur: 0.34,
      startX: pos.x,
      startY: pos.y,
      endX: pos.x,
      endY: pos.y,
      zone: null,
      removed: !1,
    },
    zone = Zo(sim, {
      visual: MG_TIER_VIS[t],
      owner,
      pos,
      radius: r,
      duration: dur,
      tickInterval: 0.05,
      onTick(s) {
        maggotUpdatePoops(s, 0.05);
      },
      onEnd() {
        if (!rec.removed) {
          rec.removed = !0;
          if (rec.hasObs) {
            sim.nav.removeObstacle(obsId);
            rec.hasObs = !1;
          }
          const idx = list.indexOf(rec);
          idx >= 0 && list.splice(idx, 1);
        }
      },
    });
  rec.zone = zone;
  maggotSetObs(sim, rec, !0);
  list.push(rec);
  !skipMerge && maggotTryStartMerges(sim, owner);
  return rec;
}

function maggotSyncUltCost(unit) {
  const u = unit && unit.skills && unit.skills.ult;
  if (!u || u.level <= 0) return;
  const lv = Math.max(0, Math.min(Se.maggot.skills.ult.manaCost.length - 1, u.level - 1)),
    base = Se.maggot.skills.ult.manaCost[lv] ?? 45,
    power = unit.h._mgLastPower || 0,
    manaMult = Se.maggot.skills.ult.values.ultManaMult ?? 1.8;
  u.cost = Math.round(base * Math.pow(manaMult, power));
}

tu("maggot", {
  onConsumeItem(n, t) {
    if (!t.alive) return;
    Wn(n, t, "maggot_digest", {
      duration: MGP.digestDelay,
      sourceId: t.id,
      key: "maggot_digest",
      merge: "replace",
    });
    Kj(n, MGP.digestDelay, () => {
      if (!t.alive) return;
      ds(n, "maggot_fart", t.pos, t.team, { unitId: t.id });
      maggotSpawnPoop(n, t, t.pos, 1);
    });
  },
  onTick(n, t, e) {
    maggotUpdatePoops(n, e || 0.05);
    if (!t.alive) {
      t.h._mgLastPower && ((t.h._mgLastPower = 0), Va(n, t, "maggot_aura"), _o(n, t));
      t.h._mgNearSmall = 0;
      t.h._mgNearMed = 0;
      t.h._mgNearLarge = 0;
      maggotSyncUltCost(t);
      return;
    }
    const list = maggotPoopList(n),
      rad = MGP.auraRadius;
    let power = 0,
      nSmall = 0,
      nMed = 0,
      nLarge = 0;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (p.removed) continue;
      if (Math.hypot(p.pos.x - t.pos.x, p.pos.y - t.pos.y) <= rad + p.radius) {
        power += MG_TIER_W[p.tier] || 1;
        if (p.tier === 1) nSmall++;
        else if (p.tier === 2) nMed++;
        else if (p.tier >= 3) nLarge++;
      }
    }
    t.h._mgNearSmall = nSmall;
    t.h._mgNearMed = nMed;
    t.h._mgNearLarge = nLarge;
    power = Math.min(MGP.maxPower, power);
    const prev = t.h._mgLastPower || 0;
    if (power > 0) {
      const ex = Dh(t, "maggot_aura");
      if (ex && ex.stacks === power) {
        ex.timeLeft = 0.6;
      } else {
        const b = Wn(n, t, "maggot_aura", {
          duration: 0.6,
          value: MGP.asPerPower,
          stacks: power,
          maxStacks: MGP.maxPower,
          sourceId: t.id,
          key: "maggot_aura",
          merge: "replace",
        });
        b && (b.stacks = power);
        t.h._mgLastPower = power;
        _o(n, t);
      }
    } else if (prev > 0 || Ba(t, "maggot_aura")) {
      Va(n, t, "maggot_aura");
      t.h._mgLastPower = 0;
      _o(n, t);
    }
    maggotSyncUltCost(t);
  },
  onBasicAttackLaunch(n, t, e) {
    if (!e || !e.alive) return;
    const nSmall = t.h._mgNearSmall || 0,
      nMed = t.h._mgNearMed || 0,
      nLarge = t.h._mgNearLarge || 0;
    // 身边有小粪污：普攻由1块变成2块（额外+1块小粑粑）；中粪污额外+2块小粑粑；金色大粪污额外+1块金色粑粑
    const extraBrown = Math.min(6, nSmall * 1 + nMed * 2),
      extraGold = Math.min(3, nLarge * 1);
    if (extraBrown + extraGold <= 0) return;
    const dx = e.pos.x - t.pos.x,
      dy = e.pos.y - t.pos.y,
      dl = Math.hypot(dx, dy) || 1,
      px = -dy / dl,
      py = dx / dl,
      spd = t.rt.atk.projSpeed || 28;
    let idx = 0;
    const fireCrumb = (isGold) => {
      const slot = ++idx,
        side = (slot % 2 === 1 ? 1 : -1) * (0.28 + Math.floor((slot - 1) / 2) * 0.14);
      Kj(n, slot * 0.055, () => {
        if (!t.alive || !e.alive) return;
        const from = { x: t.pos.x + px * side, y: t.pos.y + py * side };
        FW(n, {
          visual: isGold ? "maggot_basic_gold" : "maggot_basic",
          owner: t,
          from,
          target: e,
          speed: spd * (isGold ? 1.06 : 0.98),
          radius: 0.25,
          onHit(sim, _p, target) {
            if (!target.alive) return;
            if (Ss(target)) {
              gS(sim, t, target, t.stats.ad * (isGold ? 0.35 : 0.2), "magic");
              return;
            }
            const pct = isGold ? MGP.hpPctPerPower * 3.0 : MGP.hpPctPerPower * 1.15;
            let dmg = target.stats.maxHp * pct;
            if (target.kind === "monster") dmg = Math.min(dmg, MGP.monsterCapPerPower * (isGold ? 2.6 : 1.1));
            gS(sim, t, target, dmg, "magic");
            ds(sim, isGold ? "maggot_onhit_gold" : "maggot_onhit", target.pos, t.team, {
              unitId: t.id,
              targetId: target.id,
            });
          },
        });
      });
    };
    for (let i = 0; i < extraBrown; i++) fireCrumb(!1);
    for (let i = 0; i < extraGold; i++) fireCrumb(!0);
  },
});

Oi("maggot", "s1", {
  cast(n) {
    const { sim: t, caster: e } = n,
      dur = n.val("duration"),
      tickInterval = 0.2,
      tickDmg = oa(n, "tickDamage", { ap: "apRatio" }) * (tickInterval / 0.25),
      coatTicks = Math.max(1, Math.round(n.val("coatSec") / tickInterval)),
      len = n.range,
      halfW = n.width * 0.5,
      enemyTeam = ia(e.team);
    e.facing = Math.atan2(n.dir.y, n.dir.x);
    const sprayTick = (sim, unit) => {
      if (!unit.alive) return;
      // 喷吐方向始终跟随活蛆当前头的朝向实时旋转
      const dirX = Math.cos(unit.facing),
        dirY = Math.sin(unit.facing);
      ds(sim, "maggot_spray_tick", unit.pos, unit.team, {
        unitId: unit.id,
        dir: { x: dirX, y: dirY },
        range: len,
      });
      const hits = scallionLineUnits(sim, unit.pos, dirX, dirY, len, halfW, enemyTeam);
      for (const u of hits) {
        const dealt = wo(n, u, tickDmg, "magic");
        applyPoopFilter(sim, u, dealt || tickDmg, 0.22, !0);
        if (u.alive) {
          const b = Wn(sim, u, "maggot_coated", {
            duration: 4,
            stacks: 1,
            maxStacks: coatTicks,
            sourceId: unit.id,
            key: "maggot_coated",
          });
          if (b && b.stacks >= coatTicks) {
            Va(sim, u, "maggot_coated");
            maggotSpawnPoop(sim, unit, u.pos, 1);
          }
        }
      }
    };
    Wn(t, e, "maggot_spray", {
      duration: dur,
      sourceId: e.id,
      key: "maggot_spray",
      merge: "replace",
      tickInterval,
      onTick: sprayTick,
    });
    sprayTick(t, e);
  },
});

Oi("maggot", "s2", {
  cast(n) {
    const { sim: t, caster: e } = n,
      rad = n.val("radius"),
      poseDur = n.val("poseDur"),
      list = maggotPoopList(t),
      found = [];
    Wn(t, e, "maggot_vacuum", {
      duration: poseDur,
      sourceId: e.id,
      key: "maggot_vacuum",
      merge: "replace",
    });
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (!p.removed && p.state !== "merging" && Math.hypot(p.pos.x - e.pos.x, p.pos.y - e.pos.y) <= rad + p.radius) {
        found.push(p);
      }
    }
    const sources = found.map((p) => Cs(p.pos));
    ds(t, "maggot_vacuum", e.pos, e.team, { unitId: e.id, radius: rad, sources });
    if (found.length === 0) return;
    const baseOffX = Math.cos(e.facing) * 1.4,
      baseOffY = Math.sin(e.facing) * 1.4;
    for (let i = 0; i < found.length; i++) {
      const p = found[i],
        ang = (i / Math.max(1, found.length)) * Math.PI * 2,
        ringR = found.length === 1 ? 0 : 0.45;
      maggotSetObs(t, p, !1);
      p.state = "sucking";
      p.suckOwnerId = e.id;
      p.suckOffX = baseOffX + Math.cos(ang) * ringR;
      p.suckOffY = baseOffY + Math.sin(ang) * ringR;
      p.animT = 0;
      p.animDur = 0.44;
      p.startX = p.pos.x;
      p.startY = p.pos.y;
      p.endX = e.pos.x + p.suckOffX;
      p.endY = e.pos.y + p.suckOffY;
    }
  },
});

Oi("maggot", "ult", {
  aimLead: $a("maggot", "ult", "delay"),
  cast(n) {
    const { sim: t, caster: e } = n,
      dst = Cs(n.targetPos),
      delay = n.val("delay"),
      rad = n.radius,
      power = e.h._mgLastPower || 0,
      dmgMult = Math.pow(n.val("ultDmgMult") || 1.5, power);
    ds(t, "maggot_ult_launch", e.pos, e.team, { unitId: e.id, from: Cs(e.pos), to: dst });
    Zo(t, { visual: "telegraph", owner: e, pos: dst, radius: rad, duration: delay });
    Kj(t, delay, () => {
      const dmg = oa(n, "damage", { ad: "adRatio", ap: "apRatio" }) * dmgMult,
        slow = n.val("slow"),
        slowDur = n.val("slowDur");
      ds(t, "maggot_ult_splat", dst, e.team, { unitId: e.id, radius: rad });
      for (const u of Pr(t, dst, rad, ia(e.team))) {
        const dealt = wo(n, u, dmg, "magic");
        applyPoopFilter(t, u, dealt || dmg, 0.35, !1);
        u.alive && tr(t, u, slow, slowDur, e, "maggot_ult");
      }
      maggotSpawnPoop(t, e, dst, 1);
    });
  },
});

const HMP = Se.horseman.passive.values;

function horsemanClearKickZone(sim, unit) {
  if (unit.h._hmKickZone) {
    Xk(sim, unit.h._hmKickZone);
    unit.h._hmKickZone = null;
  }
}

function horsemanReleaseKick(sim, unit, dir, level, chargeFrac, width) {
  const def = Se.horseman.skills.s1,
    minR = Nh(def, "minRatio", level),
    fullDmg = Nh(def, "damage", level) + unit.stats.ad * Nh(def, "adRatio", level),
    baseDmg = fullDmg * (minR + (1 - minR) * chargeFrac),
    minRange = Nh(def, "minRange", level),
    maxRange = Nh(def, "maxRange", level),
    curRange = minRange + (maxRange - minRange) * chargeFrac,
    curWidth = width || def.cast.width || 2.3,
    minStun = Nh(def, "minStun", level),
    maxStun = Nh(def, "stunDur", level),
    stun = minStun + (maxStun - minStun) * chargeFrac,
    minKnock = Nh(def, "minKnock", level),
    maxKnock = Nh(def, "knockDist", level),
    knock = minKnock + (maxKnock - minKnock) * chargeFrac,
    fullCharged = chargeFrac >= 0.98,
    dl = Math.hypot(dir.x, dir.y) || 1,
    nx = dir.x / dl,
    ny = dir.y / dl,
    ndir = { x: nx, y: ny };
  // 蓄力时屁股已经对准目标方向，松手直接猛蹬；学会大招后给予短暂衔接保护，不因松手僵直清零被动
  if ((unit.skills?.ult?.level || 0) > 0) {
    unit.h._hmKickGraceUntil = sim.state.time + 0.45;
  }
  unit.facing = Math.atan2(-ny, -nx);
  vS(sim, unit, "cast_s1", 0.52, !0);
  ds(sim, "horseman_kick_blast", unit.pos, unit.team, {
    unitId: unit.id,
    dir: ndir,
    range: curRange,
    width: curWidth,
    power: chargeFrac,
  });
  const hits = scallionLineUnits(sim, unit.pos, nx, ny, curRange, curWidth * 0.5, ia(unit.team));
  for (const u of hits) {
    const isCrit = fullCharged && !Ss(u) && unit.stats.critChance > 0 && sim.rng.next() < unit.stats.critChance,
      dmg = isCrit ? baseDmg * unit.stats.critDamage : baseDmg;
    sim.fx(isCrit ? "hit_crit" : "hit_physical", u.pos, unit.team, { unitId: unit.id, targetId: u.id });
    Bo(sim, unit, u, dmg, "physical", "skill", "s1", isCrit);
    if (u.alive && !Ss(u)) {
      Gj(sim, u, stun, unit);
      Yj(sim, u, { x: u.pos.x + nx * 12, y: u.pos.y + ny * 12 }, knock, 16 + chargeFrac * 6);
    }
  }
}

function horsemanChargeImpact(sim, unit, target, dirX, dirY, mult, isPrimary) {
  if (!target || !target.alive) return;
  const st = unit.stats,
    isStruct = Ss(target),
    isCrit = !isStruct && st.critChance > 0 && sim.rng.next() < st.critChance,
    dmg = st.ad * mult * (isCrit ? st.critDamage : 1);
  sim.fx(isCrit ? "hit_crit" : "hit_physical", target.pos, unit.team, { unitId: unit.id, targetId: target.id });
  ds(sim, "horseman_charge_hit", target.pos, unit.team, { unitId: unit.id, targetId: target.id });
  Bo(sim, unit, target, dmg, "physical", "basic", null, isCrit);
  if (target.alive && !isStruct) {
    // 主目标沿冲刺方向狠狠顶飞，侧边沿途敌人往斜前方撞开
    const relX = target.pos.x - unit.pos.x,
      relY = target.pos.y - unit.pos.y,
      cross = dirX * relY - dirY * relX,
      sideSign = cross >= 0 ? 1 : -1,
      px = -dirY * sideSign,
      py = dirX * sideSign,
      kx = isPrimary ? dirX : dirX * 0.58 + px * 0.82,
      ky = isPrimary ? dirY : dirY * 0.58 + py * 0.82,
      kdist = isPrimary ? HMP.knockDist : HMP.sideKnock;
    Yj(sim, target, { x: target.pos.x + kx * 12, y: target.pos.y + ky * 12 }, kdist, 18);
    yS(sim, target, HMP.knockAir, unit);
  }
}

function horsemanNeedDist() {
  return Math.max(1, HMP.runDist || 32.7);
}

function horsemanSyncBar(t) {
  const full = Ba(t, "horseman_charge"),
    ratio = full ? 1 : Math.max(0, Math.min(1, (t.h._hmMoveDist || 0) / horsemanNeedDist()));
  t.chargeBar = { ratio, full };
}

function horsemanAddCharge(sim, unit, distDelta) {
  if (!unit || !unit.alive || distDelta <= 0 || Ba(unit, "horseman_charge")) return;
  const need = horsemanNeedDist();
  unit.h._hmMoveDist = Math.min(need, (unit.h._hmMoveDist || 0) + distDelta);
  if (unit.h._hmMoveDist >= need) {
    Va(sim, unit, "horseman_momentum");
    Wn(sim, unit, "horseman_charge", {
      duration: 1 / 0,
      sourceId: unit.id,
      key: "horseman_charge",
      merge: "replace",
    });
    ds(sim, "horseman_charge_ready", unit.pos, unit.team, { unitId: unit.id });
  } else {
    const pct = Math.min(99, Math.floor((unit.h._hmMoveDist / need) * 100));
    if (pct >= 1) {
      const mb = Dh(unit, "horseman_momentum");
      if (!mb || mb.stacks !== pct) {
        Wn(sim, unit, "horseman_momentum", {
          duration: 1 / 0,
          stacks: pct,
          maxStacks: 100,
          sourceId: unit.id,
          key: "horseman_momentum",
          merge: "replace",
        });
      }
    }
  }
}

tu("horseman", {
  onSpawn(n, t) {
    t.h._hmMoveDist = 0;
    t.h._hmStopT = 0;
    t.h._hmLastX = t.pos.x;
    t.h._hmLastY = t.pos.y;
    t.h._hmStepAcc = 0;
    t.h._hmKickZone = null;
    t.h._hmKickGraceUntil = 0;
    horsemanSyncBar(t);
  },
  statMods(n, t, e) {
    if (Ba(t, "horseman_charge")) e.attackRange += HMP.bonusRange;
  },
  onTick(n, t, e) {
    if (!t.alive) {
      horsemanClearKickZone(n, t);
      t.h._hmMoveDist = 0;
      t.h._hmStopT = 0;
      t.h._hmKickGraceUntil = 0;
      t.chargeBar = { ratio: 0, full: !1 };
      return;
    }
    const lx = t.h._hmLastX ?? t.pos.x,
      ly = t.h._hmLastY ?? t.pos.y,
      dist = Math.hypot(t.pos.x - lx, t.pos.y - ly);
    t.h._hmLastX = t.pos.x;
    t.h._hmLastY = t.pos.y;
    const hasUlt = (t.skills?.ult?.level || 0) > 0,
      kickCharging = Ba(t, "horseman_kick_charge"),
      kickPreserved = hasUlt && (kickCharging || n.state.time < (t.h._hmKickGraceUntil || 0)),
      moving =
        dist > e * 0.65 &&
        !t.rt.rooted &&
        !t.rt.stunned &&
        !t.rt.dash &&
        !Ba(t, "horseman_dashing") &&
        t.rt.windupLeft <= 0 &&
        !kickCharging;
    if (moving) {
      t.h._hmStopT = 0;
      if (!Ba(t, "horseman_charge")) {
        const maxStep = Math.max(t.stats.moveSpeed || 5.95, 5.95) * e * 1.6,
          stepDist = Math.min(dist, maxStep),
          chargeMult = hasUlt ? 1 + (Se.horseman.skills.ult.values.passiveChargeBoost || 0.4) : 1;
        horsemanAddCharge(n, t, stepDist * chargeMult);
      }
      if (Ba(t, "horseman_trample") || Ba(t, "horseman_charge")) {
        t.h._hmStepAcc = (t.h._hmStepAcc || 0) + e;
        const stepGap = Ba(t, "horseman_trample") ? 0.14 : 0.22;
        if (t.h._hmStepAcc >= stepGap) {
          t.h._hmStepAcc = 0;
          ds(n, "horseman_trample_step", t.pos, t.team, { unitId: t.id, big: Ba(t, "horseman_trample") ? 1 : 0 });
        }
      }
    } else if (kickPreserved) {
      // 学会大招后，一技能蓄力及刚松手瞬间不掉被动充能与就绪状态
      t.h._hmStopT = 0;
    } else {
      t.h._hmStopT = (t.h._hmStopT || 0) + e;
      if (Ba(t, "horseman_charge")) {
        if (t.h._hmStopT >= 0.95) {
          Va(n, t, "horseman_charge");
          t.h._hmMoveDist = 0;
        }
      } else if (t.h._hmStopT >= 0.35) {
        t.h._hmMoveDist = 0;
        Ba(t, "horseman_momentum") && Va(n, t, "horseman_momentum");
      }
    }
    horsemanSyncBar(t);
  },
  onBasicAttackStart(n, t, target) {
    t.h._hmMoveDist = 0;
    t.h._hmStopT = 0;
    Ba(t, "horseman_momentum") && Va(n, t, "horseman_momentum");
    if (!Ba(t, "horseman_charge")) {
      horsemanSyncBar(t);
      return;
    }
    Va(n, t, "horseman_charge");
    horsemanSyncBar(t);
    const ms = t.stats.moveSpeed,
      // 移速越快伤害越高，没有上限
      bonus = HMP.minBonus + Math.max(0, ms - HMP.msFloor) * HMP.msScale,
      mult = 1 + bonus;
    const dx = target && target.alive ? target.pos.x - t.pos.x : Math.cos(t.facing),
      dy = target && target.alive ? target.pos.y - t.pos.y : Math.sin(t.facing),
      dist = Math.hypot(dx, dy) || 1,
      nx = dx / dist,
      ny = dy / dist,
      dir = { x: nx, y: ny },
      dashDist = Math.max(HMP.minDash, Math.min(HMP.maxDash, dist + 1.8)),
      dashSpeed = Math.max(HMP.dashSpeed, ms * 3.1),
      dashDur = dashDist / Math.max(1, dashSpeed),
      fromPos = Cs(t.pos),
      toPos = { x: fromPos.x + nx * dashDist, y: fromPos.y + ny * dashDist },
      hitSet = new Set();
    Wn(n, t, "horseman_dashing", {
      duration: dashDur + 0.1,
      sourceId: t.id,
      key: "horseman_dashing",
      merge: "replace",
    });
    ds(n, "horseman_charge_dash", fromPos, t.team, {
      unitId: t.id,
      from: fromPos,
      to: toPos,
    });
    // Hm 会取消普攻前摇，因此冲锋碰撞本身直接完成此次普攻的伤害与撞飞
    Hm(n, t, {
      dir,
      distance: dashDist,
      speed: dashSpeed,
      anim: "dash",
      hitRadius: HMP.hitRadius || t.radius + 1.05,
      filter: ia(t.team),
      onHit(u) {
        if (hitSet.has(u.id)) return !1;
        hitSet.add(u.id);
        horsemanChargeImpact(n, t, u, nx, ny, mult, !!target && u.id === target.id);
        // 返回 false：不停下来，冲刺过程撞开沿途所有敌人
        return !1;
      },
      onEnd() {
        Va(n, t, "horseman_dashing");
        if (target && target.alive && !hitSet.has(target.id)) {
          const rem = Math.hypot(target.pos.x - t.pos.x, target.pos.y - t.pos.y);
          if (rem <= t.radius + target.radius + 1.8) {
            hitSet.add(target.id);
            horsemanChargeImpact(n, t, target, nx, ny, mult, !0);
          }
        }
      },
    });
  },
  onKill(n, t, victim) {
    if (!victim || victim.kind !== "hero" || t.skills.ult.level <= 0) return;
    if (t.skills.ult.cd > 0) {
      O6(t, "ult");
      ds(n, "horseman_trample_reset", t.pos, t.team, { unitId: t.id });
    }
  },
});

Oi("horseman", "s1", {
  lockTime: 0,
  noAnim: !0,
  cast(n) {
    const { sim: t, caster: e } = n,
      fullCharge = n.val("fullCharge"),
      maxCharge = n.val("maxCharge"),
      dl = Math.hypot(n.dir.x, n.dir.y) || 1,
      nx = n.dir.x / dl,
      ny = n.dir.y / dl;
    if (n.isRecast) {
      const elapsed = Math.max(0, t.state.time - (e.h._hmKickStart ?? t.state.time)),
        p = Math.max(0, Math.min(1, elapsed / Math.max(0.1, fullCharge))),
        cdMax = e.h._hmKickCd || e.skills.s1.cdMax;
      e.h._hmKickReleased = !0;
      Va(t, e, "horseman_kick_charge");
      horsemanClearKickZone(t, e);
      horsemanReleaseKick(t, e, { x: nx, y: ny }, n.level, p, n.width);
      e.skills.s1.cd = cdMax;
      return;
    }
    const cdMax = e.skills.s1.cdMax;
    e.skills.s1.cd = 0;
    e.h._hmKickStart = t.state.time;
    e.h._hmKickDir = { x: nx, y: ny };
    e.h._hmKickCd = cdMax;
    e.h._hmKickLvl = n.level;
    e.h._hmKickWidth = n.width || Se.horseman.skills.s1.cast.width;
    e.h._hmKickReleased = !1;
    // 蓄力立刻打断普攻与移动指令，防止边蓄力边扭头平A
    e.h.atkOrder = !1;
    e.targetId = -1;
    e.rt.windupLeft = 0;
    e.rt.windupTarget = -1;
    e.rt.act === "attack" && (e.rt.act = null);
    // 蓄力一开始就把屁股对准技能方向
    e.facing = Math.atan2(-ny, -nx);
    horsemanClearKickZone(t, e);
    e.h._hmKickZone = Zo(t, {
      visual: "horseman_kick_zone",
      owner: e,
      followUnitId: e.id,
      pos: Cs(e.pos),
      radius: 2.2,
      duration: maxCharge,
    });
    Wn(t, e, "horseman_kick_charge", {
      duration: maxCharge,
      sourceId: e.id,
      key: "horseman_kick_charge",
      merge: "replace",
      tickInterval: 0.08,
      onTick(sim, unit) {
        if (!unit.alive || unit.rt.stunned || unit.rt.silenced) {
          unit.h._hmKickReleased = !0;
          Va(sim, unit, "horseman_kick_charge");
          horsemanClearKickZone(sim, unit);
          unit.skills.s1.cd = Math.min(cdMax, 2.2);
          return;
        }
        if (unit.h._hmKickDir) {
          unit.facing = Math.atan2(-unit.h._hmKickDir.y, -unit.h._hmKickDir.x);
        }
      },
      onExpire(sim, unit) {
        horsemanClearKickZone(sim, unit);
        if (unit.h._hmKickReleased || !unit.alive) return;
        unit.h._hmKickReleased = !0;
        const fDir = unit.h._hmKickDir || { x: -Math.cos(unit.facing), y: -Math.sin(unit.facing) };
        horsemanReleaseKick(sim, unit, fDir, unit.h._hmKickLvl || 1, 1, unit.h._hmKickWidth || 2.3);
        unit.skills.s1.cd = unit.h._hmKickCd || cdMax;
      },
      onRemove(sim, unit) {
        horsemanClearKickZone(sim, unit);
        if (!unit.h._hmKickReleased) {
          unit.skills.s1.cd = Math.min(unit.h._hmKickCd || cdMax, 2.2);
        }
      },
    });
  },
});

Oi("horseman", "s2", {
  cast(n) {
    const { sim: t, caster: e } = n,
      rad = n.val("radius"),
      dmg = oa(n, "damage", { ap: "apRatio", ad: "adRatio" }),
      weaken = n.val("weaken"),
      weakDur = n.val("weakDur"),
      immuneDur = n.val("immuneDur"),
      chargeGain = n.val("passiveChargeGain") || 0.2;
    // 立刻解除自身减速、定身与沉默，获得持续霸体控制免疫
    qj(t, e, ["slow", "root", "silence"]);
    Wn(t, e, "horseman_neigh_guard", {
      duration: immuneDur,
      sourceId: e.id,
      key: "horseman_neigh_guard",
      merge: "replace",
    });
    ds(t, "horseman_neigh", e.pos, e.team, { unitId: e.id, radius: rad });
    let hitCount = 0;
    for (const u of Pr(t, e.pos, rad, ia(e.team))) {
      if (!Ss(u)) hitCount++;
      wo(n, u, dmg, "magic");
      u.alive &&
        !Ss(u) &&
        Wn(t, u, "horseman_weak", {
          duration: weakDur,
          value: weaken,
          sourceId: e.id,
          key: "horseman_weak",
          merge: "replace",
        });
    }
    if (hitCount > 0) {
      e.h._hmStopT = 0;
      horsemanAddCharge(t, e, hitCount * chargeGain * horsemanNeedDist());
      horsemanSyncBar(e);
    }
  },
});

Oi("horseman", "ult", {
  cast(n) {
    const { sim: t, caster: e } = n,
      burst = n.val("burstSpeed"),
      endSpd = n.val("endSpeed"),
      dur = n.val("duration");
    ds(t, "horseman_trample_start", e.pos, e.team, { unitId: e.id, radius: 3.2 });
    Vj(t, e, burst, 0.3, e, "horseman_trample");
    Wn(t, e, "horseman_trample", {
      duration: dur,
      value: burst,
      sourceId: e.id,
      key: "horseman_trample",
      merge: "replace",
      tickInterval: 0.15,
      onTick(sim, unit, buff) {
        if (!unit.alive) return;
        const frac = Math.max(0, Math.min(1, buff.timeLeft / Math.max(0.1, dur))),
          cur = endSpd + (burst - endSpd) * Math.pow(frac, 1.25);
        buff.value = cur;
        Vj(sim, unit, cur, 0.28, unit, "horseman_trample");
      },
      onExpire(sim, unit) {
        Va(sim, unit, "haste", "horseman_trample");
      },
      onRemove(sim, unit) {
        Va(sim, unit, "haste", "horseman_trample");
      },
    });
  },
});

const CWP = Se.cow.passive.values;

function cowSyncGainsBuff(sim, unit) {
  const g = unit.h.cowGains;
  if (!g || g.stacks <= 0) return;
  const b = Wn(sim, unit, "cow_gains", {
    duration: 1 / 0,
    sourceId: unit.id,
    maxStacks: 999,
    stacks: 1,
    key: "cow_gains",
    merge: "replace",
  });
  b && (b.stacks = g.stacks);
}

function cowGrantStacks(sim, unit, count, lv) {
  if (!unit.h.cowGains) unit.h.cowGains = { stacks: 0, ad: 0, moveSpeed: 0, cdr: 0 };
  const g = unit.h.cowGains,
    vals = Se.cow.skills.s1.values,
    idx = Math.max(0, Math.min(vals.adPerStack.length - 1, (lv || 1) - 1));
  g.stacks += count;
  g.ad = Math.round((g.ad + vals.adPerStack[idx] * count) * 100) / 100;
  g.moveSpeed = Math.round((g.moveSpeed + vals.msPerStack[idx] * count) * 10000) / 10000;
  g.cdr = Math.round((g.cdr + vals.cdrPerStack[idx] * count) * 10000) / 10000;
  cowSyncGainsBuff(sim, unit);
  _o(sim, unit);
}

function cowClearGiantZone(sim, unit) {
  unit.h._cowGiantZone && (Xk(sim, unit.h._cowGiantZone), (unit.h._cowGiantZone = null));
}

function cowCrossesTower(sim, sx, sy, ex, ey) {
  const dx = ex - sx,
    dy = ey - sy,
    lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-4) return !1;
  for (let i = 0; i < sim.units.length; i++) {
    const u = sim.units[i];
    if (!u.alive || (u.kind !== "tower" && u.kind !== "core")) continue;
    const t = Math.max(0, Math.min(1, ((u.pos.x - sx) * dx + (u.pos.y - sy) * dy) / lenSq)),
      px = sx + dx * t - u.pos.x,
      py = sy + dy * t - u.pos.y,
      r = u.radius + 0.55;
    if (px * px + py * py < r * r) return !0;
  }
  return !1;
}

function cowTryStride(sim, unit) {
  const rt = unit.rt;
  if (rt.rooted || rt.stunned || rt.dash !== null || (unit.h._cowStrideCd || 0) > 0) return;
  let dx = 0,
    dy = 0,
    savedGoal = null;
  if (rt.moveMode === 1) {
    dx = rt.dirX;
    dy = rt.dirY;
  } else if (rt.moveMode === 2) {
    const gx = rt.goalX - unit.pos.x,
      gy = rt.goalY - unit.pos.y,
      gd = Math.hypot(gx, gy);
    if (gd < 0.85) return;
    dx = gx / gd;
    dy = gy / gd;
    savedGoal = { x: rt.goalX, y: rt.goalY };
  } else return;
  const dl = Math.hypot(dx, dy);
  if (dl < 0.1) return;
  dx /= dl;
  dy /= dl;

  const navR = rt.navR,
    sx = unit.pos.x,
    sy = unit.pos.y,
    probe1 = sim.nav.sample(sim.nav.clear, sx + dx * 0.88, sy + dy * 0.88),
    probe2 = sim.nav.sample(sim.nav.clear, sx + dx * 1.32, sy + dy * 1.32);
  if (probe1 >= navR + 0.04 && probe2 >= navR + 0.04) return;

  const ms = unit.stats.moveSpeed || 5.5,
    maxCross = Math.min(CWP.maxCross, Math.max(1.5, CWP.baseCross + Math.max(0, ms - CWP.msFloor) * CWP.msScale));
  let sawBlock = !1,
    landX = 0,
    landY = 0,
    landD = 0;
  for (let d = 0.75; d <= maxCross; d += 0.3) {
    const tx = sx + dx * d,
      ty = sy + dy * d,
      clr = sim.nav.sample(sim.nav.clear, tx, ty);
    if (clr < navR + 0.04) {
      sawBlock = !0;
    } else if (sawBlock && sim.nav.isFree(tx, ty, navR + 0.08)) {
      landX = tx;
      landY = ty;
      landD = d;
      break;
    }
  }
  if (!sawBlock || landD <= 0) return;
  if (cowCrossesTower(sim, sx, sy, landX, landY)) return;

  const fromPos = Cs(unit.pos),
    dur = Math.max(0.18, Math.min(0.38, landD / Math.max(11, ms * 2.3)));
  unit.h._cowStrideCd = CWP.cd;
  Wn(sim, unit, "cow_stride", { duration: dur + 0.08, sourceId: unit.id, key: "cow_stride", merge: "replace" });
  ds(sim, "cow_stride", fromPos, unit.team, { unitId: unit.id, from: fromPos, to: { x: landX, y: landY } });
  fW(sim, unit, landX, landY, dur, () => {
    Va(sim, unit, "cow_stride");
    if (savedGoal && unit.alive && !unit.rt.rooted && !unit.rt.stunned && unit.rt.moveMode === 0) {
      unit.rt.moveMode = 2;
      unit.rt.goalX = savedGoal.x;
      unit.rt.goalY = savedGoal.y;
    }
  });
}

tu("cow", {
  statMods(n, t, e) {
    const g = t.h.cowGains;
    if (g) {
      e.ad += g.ad;
      e.moveFlat += g.moveSpeed;
      e.cdr += g.cdr;
    }
    const ex = Dh(t, "cow_exhaust");
    if (ex) e.movePct -= ex.value || 0.4;
    const gi = Dh(t, "cow_giant");
    if (gi) {
      const lv = Math.max(1, Math.min(3, gi.value || t.skills.ult.level || 1)),
        uv = Se.cow.skills.ult.values;
      e.hp += uv.bonusHp[lv - 1];
      e.movePct += uv.bonusMs[lv - 1];
    }
  },
  onSpawn(n, t) {
    t.h._cowStrideCd = 0;
    cowClearGiantZone(n, t);
    t.chargeBar = null;
    if (t.h.cowGains && t.h.cowGains.stacks > 0) {
      cowSyncGainsBuff(n, t);
      _o(n, t);
    }
  },
  onTick(n, t, e) {
    if (!t.alive) {
      cowClearGiantZone(n, t);
      t.chargeBar = null;
      return;
    }
    if (t.h.cowGains && t.h.cowGains.stacks > 0 && !Ba(t, "cow_gains")) cowSyncGainsBuff(n, t);
    if ((t.h._cowStrideCd || 0) > 0) t.h._cowStrideCd = Math.max(0, t.h._cowStrideCd - e);
    if (t.h._cowGiantZone) {
      if (Ba(t, "cow_giant")) {
        t.h._cowGiantZone.pos.x = t.pos.x;
        t.h._cowGiantZone.pos.y = t.pos.y;
      } else cowClearGiantZone(n, t);
    }
    const sq = Dh(t, "cow_squat");
    if (sq) {
      const ratio = Math.max(0, Math.min(1, (sq.duration - sq.timeLeft) / Math.max(0.1, sq.duration)));
      t.chargeBar = { ratio, full: ratio >= 0.98 };
    } else if (t.chargeBar) {
      t.chargeBar = null;
    }
    cowTryStride(n, t);
  },
});

Oi("cow", "s1", {
  noAnim: !0,
  lockTime: 0,
  cast(n) {
    const { sim: t, caster: e } = n;
    if (n.isRecast) {
      Va(t, e, "cow_squat");
      return;
    }
    const maxDur = n.val("maxDur"),
      exDur = n.val("exhaustDur"),
      exPerStack = n.val("exhaustPerStack") || 0,
      exSlow = n.val("exhaustSlow"),
      fullCd = e.skills.s1.cdMax,
      squatLv = n.level,
      zone = Zo(t, { visual: "cow_squat_ring", owner: e, pos: Cs(e.pos), radius: 2.0, duration: maxDur });
    let settled = !1,
      ticksGiven = 0;
    const finish = (sim, unit, completed) => {
      if (settled) return;
      settled = !0;
      zone && Xk(sim, zone);
      unit.chargeBar = null;
      if (completed && unit.alive && ticksGiven < maxDur) {
        const rem = maxDur - ticksGiven;
        ticksGiven = maxDur;
        cowGrantStacks(sim, unit, rem, squatLv);
      }
      if (unit.alive) {
        ds(sim, "cow_squat_done", unit.pos, unit.team, { unitId: unit.id });
        if (!Ba(unit, "cow_giant")) {
          const curStacks = unit.h.cowGains?.stacks ?? 0,
            totalExDur = Math.round((exDur + curStacks * exPerStack) * 100) / 100;
          Wn(sim, unit, "cow_exhaust", {
            duration: totalExDur,
            value: exSlow,
            sourceId: unit.id,
            key: "cow_exhaust",
            merge: "replace",
          });
        }
      }
      unit.skills.s1.cd = Math.max(unit.skills.s1.cd, fullCd);
    };
    Wn(t, e, "cow_squat", {
      duration: maxDur,
      sourceId: e.id,
      key: "cow_squat",
      merge: "replace",
      tickInterval: 1,
      onTick(sim, unit) {
        if (!unit.alive || ticksGiven >= maxDur) return;
        ticksGiven++;
        cowGrantStacks(sim, unit, 1, squatLv);
      },
      onRemove(sim, unit) {
        finish(sim, unit, !1);
      },
      onExpire(sim, unit) {
        finish(sim, unit, !0);
      },
    });
    e.skills.s1.cd = 0.45;
  },
});

Oi("cow", "s2", {
  movement: !0,
  noAnim: !0,
  cast(n) {
    const { sim: t, caster: e, target: tgt } = n;
    if (!tgt || !tgt.alive) return;
    Ba(e, "cow_squat") && Va(t, e, "cow_squat");
    const fromPos = Cs(e.pos),
      dx = tgt.pos.x - fromPos.x,
      dy = tgt.pos.y - fromPos.y,
      dist = Math.hypot(dx, dy) || 1,
      nx = dx / dist,
      ny = dy / dist,
      stopOff = Math.max(0.4, e.radius + tgt.radius * 0.65),
      travel = Math.max(0.3, dist - stopOff),
      tx = fromPos.x + nx * travel,
      ty = fromPos.y + ny * travel,
      ms = e.stats.moveSpeed || 5.5,
      dur = Math.max(0.16, Math.min(0.42, travel / Math.max(18, ms * 3.1))),
      baseDmg = oa(n, "damage", { ad: "adRatio" }),
      knock = n.val("knockDist");
    Wn(t, e, "cow_flykick", { duration: dur + 0.12, sourceId: e.id, key: "cow_flykick", merge: "replace" });
    ds(t, "cow_flykick_dash", fromPos, e.team, { unitId: e.id, from: fromPos, to: { x: tx, y: ty } });
    fW(t, e, tx, ty, dur, (reason) => {
      Va(t, e, "cow_flykick");
      if (reason !== "arrived" || !e.alive || !tgt.alive || tgt.rt.untargetable) return;
      const critMult = Math.max(1.5, e.stats.critDamage || 1.75),
        finalDmg = baseDmg * critMult;
      t.fx("hit_crit", tgt.pos, e.team, { unitId: e.id, targetId: tgt.id });
      ds(t, "cow_flykick_hit", tgt.pos, e.team, { unitId: e.id, targetId: tgt.id });
      Bo(t, e, tgt, finalDmg, "physical", "skill", "s2", !0);
      if (tgt.alive && !Ss(tgt)) {
        Yj(t, tgt, { x: tgt.pos.x + nx * 8, y: tgt.pos.y + ny * 8 }, knock, 16);
      }
    });
  },
});

Oi("cow", "ult", {
  noAnim: !0,
  lockTime: 0.14,
  cast(n) {
    const { sim: t, caster: e } = n,
      lv = n.level;
    if (n.isRecast) {
      const st = Dh(e, "cow_stomp_ready");
      if (!st) return;
      const rad = n.val("stompRadius"),
        dmg = oa(n, "stompDamage", { ad: "adRatio" }),
        stun = n.val("stompStun");
      vS(t, e, "cast_ult", 0.46, !0);
      ds(t, "cow_ult_stomp", e.pos, e.team, { unitId: e.id, radius: rad });
      const hits = Pr(t, e.pos, rad, ia(e.team));
      for (let i = 0; i < hits.length; i++) {
        const u = hits[i];
        if (!u.alive || Ss(u)) continue;
        Bo(t, e, u, dmg, "physical", "skill", "ult");
        u.alive && Gj(t, u, stun, e);
      }
      st.stacks--;
      if (st.stacks > 0) {
        e.skills.ult.cd = 0.65;
      } else {
        const fullCd = e.h._cowUltFullCd || e.skills.ult.cdMax;
        Va(t, e, "cow_stomp_ready");
        e.skills.ult.cd = Math.max(e.skills.ult.cd, fullCd);
      }
      return;
    }

    const giantDur = n.val("giantDur"),
      bonusHp = n.val("bonusHp"),
      stompWin = n.val("stompWindow"),
      maxStomps = n.val("maxStomps"),
      fullCd = e.skills.ult.cdMax;
    e.h._cowUltFullCd = fullCd;
    // 立刻移除力竭状态
    Ba(e, "cow_exhaust") && Va(t, e, "cow_exhaust");
    vS(t, e, "cast_ult", 0.45, !0);
    Wn(t, e, "cow_giant", {
      duration: giantDur,
      value: lv,
      sourceId: e.id,
      key: "cow_giant",
      merge: "replace",
      onExpire(sim, unit) {
        cowClearGiantZone(sim, unit);
      },
      onRemove(sim, unit) {
        cowClearGiantZone(sim, unit);
      },
    });
    // 获得最大生命值并立刻回复等量生命
    _o(t, e);
    e.hp = Math.min(e.stats.maxHp, e.hp + bonusHp);
    cowClearGiantZone(t, e);
    e.h._cowGiantZone = Zo(t, { visual: "cow_giant_aura", owner: e, pos: Cs(e.pos), radius: 2.35, duration: giantDur });
    ds(t, "cow_ult_grow", e.pos, e.team, { unitId: e.id, radius: n.val("stompRadius") });

    const sb = Wn(t, e, "cow_stomp_ready", {
      duration: stompWin,
      sourceId: e.id,
      maxStacks: maxStomps,
      stacks: maxStomps,
      key: "cow_stomp_ready",
      merge: "replace",
      onExpire(sim, unit) {
        unit.skills.ult.cd = Math.max(unit.skills.ult.cd, unit.h._cowUltFullCd || fullCd);
      },
      onRemove(sim, unit) {
        unit.skills.ult.cd = Math.max(unit.skills.ult.cd, unit.h._cowUltFullCd || fullCd);
      },
    });
    sb && (sb.stacks = maxStomps);
    e.skills.ult.cd = 0.55;
  },
});

const MKP = Se.monkey.passive.values,
  MKS1 = Se.monkey.skills.s1.values,
  MKS2 = Se.monkey.skills.s2.values,
  MKU = Se.monkey.skills.ult.values;

function monkeySyncAmmoBuff(sim, unit) {
  const ch = unit.h._mkS1Charges ?? 0;
  if (ch <= 0 || unit.skills.s1.level <= 0) {
    Ba(unit, "monkey_peel_ammo") && Va(sim, unit, "monkey_peel_ammo");
    return;
  }
  const ex = Dh(unit, "monkey_peel_ammo");
  if (ex) {
    ex.stacks = ch;
    ex.timeLeft = 99999;
    ex.duration = 99999;
  } else {
    const b = Wn(sim, unit, "monkey_peel_ammo", {
      duration: 99999,
      maxStacks: MKS1.maxCharges,
      stacks: ch,
      sourceId: unit.id,
      key: "monkey_peel_ammo",
      merge: "replace",
    });
    b && (b.stacks = ch);
  }
}

function monkeySyncStickLenBuff(sim, unit) {
  const st = unit.h.monkeyStickStacks || 0;
  if (st <= 0) return;
  unit.h.monkeyStickBonus = +(st * MKU.lenPerStack).toFixed(2);
  const ex = Dh(unit, "monkey_stick_len");
  if (ex) {
    ex.stacks = st;
    ex.timeLeft = 99999;
    ex.duration = 99999;
  } else {
    const b = Wn(sim, unit, "monkey_stick_len", {
      duration: 99999,
      maxStacks: 999,
      stacks: st,
      sourceId: unit.id,
      key: "monkey_stick_len",
      merge: "replace",
    });
    b && (b.stacks = st);
  }
}

function monkeySpawnPeel(sim, caster, pos) {
  if (!caster.h._mkPeels) caster.h._mkPeels = [];
  const list = caster.h._mkPeels;
  // 清理已经失效的香蕉皮记录
  for (let i = list.length - 1; i >= 0; i--) {
    if (!list[i].active) list.splice(i, 1);
  }
  while (list.length >= MKP.maxPeels) {
    const oldest = list.shift();
    if (oldest && oldest.active) {
      oldest.active = !1;
      oldest.zone && Xk(sim, oldest.zone);
    }
  }
  const pt = Cs(pos);
  sim.nav.nearestFree(pt.x, pt.y, 0.35, pt);
  const rec = { active: !0, zone: null, armAt: sim.state.time + (MKP.armDur ?? 1) };
  rec.zone = Zo(sim, {
    visual: "monkey_peel",
    owner: caster,
    pos: pt,
    radius: MKP.peelRadius,
    duration: MKP.peelDur,
    tickInterval: 0.06,
    onTick(s, z) {
      if (!rec.active) return;
      const foes = Pr(s, z.pos, z.radius, ia(caster.team));
      let victim = null;
      for (let i = 0; i < foes.length; i++) {
        const u = foes[i];
        if (!u.alive || Ss(u) || u.rt.untargetable) continue;
        if (!victim || (u.kind === "hero" && victim.kind !== "hero")) victim = u;
      }
      if (!victim) return;
      rec.active = !1;
      Xk(s, z);
      const idx = list.indexOf(rec);
      idx >= 0 && list.splice(idx, 1);
      // 落地 1 秒以内还没生效：被敌人踩到直接踩烂消除，不触发眩晕与伤害
      if (s.state.time < rec.armAt) {
        ds(s, "monkey_peel_stomp", z.pos, caster.team, { unitId: caster.id, targetId: victim.id, pos: Cs(z.pos) });
        return;
      }
      // 落地 1 秒后已生效：眩晕 0.8 秒并打断施法/引导
      Gj(s, victim, MKP.stunDur, caster);
      if (victim.rt) {
        victim.rt.act !== null && (victim.rt.act = null);
        victim.kind === "hero" && victim.h && (victim.h.pendingCast = null);
      }
      // 一技能被动：踩到香蕉皮额外造成魔法伤害
      const s1Lv = caster.skills.s1.level;
      if (s1Lv > 0 && victim.alive) {
        const dmg = Nh(Se.monkey.skills.s1, "peelDmg", s1Lv) + caster.stats.ad * MKS1.adRatio;
        zh(s, caster, victim, dmg, "magic", "s1");
      }
      ds(s, "monkey_peel_slip", victim.pos, caster.team, { unitId: caster.id, targetId: victim.id, pos: Cs(z.pos) });
    },
    onEnd() {
      rec.active = !1;
      const idx = list.indexOf(rec);
      idx >= 0 && list.splice(idx, 1);
    },
  });
  rec.zone.armDur = MKP.armDur ?? 1;
  list.push(rec);
}

function monkeyPointSegDist(px, py, ax, ay, bx, by) {
  const vx = bx - ax,
    vy = by - ay,
    lenSq = vx * vx + vy * vy;
  if (lenSq < 1e-6) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / lenSq));
  return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
}

tu("monkey", {
  statMods(n, t, e) {
    const perm = t.h.monkeyStickBonus || 0;
    if (perm > 0) e.attackRange += perm;
    const ub = Dh(t, "monkey_ult");
    if (ub) {
      const lv = Math.max(1, Math.min(3, ub.value || t.skills.ult.level || 1)),
        pct = MKU.rangePct[lv - 1];
      e.attackRange += (Se.monkey.base.attackRange + perm) * pct;
      e.movePct -= MKU.selfSlow;
    }
  },
  onSpawn(n, t) {
    t.h._mkBananaTimer = 0;
    if (t.skills.s1.level > 0 && t.h._mkS1Charges === void 0) {
      t.h._mkS1Charges = MKS1.maxCharges;
      t.h._mkS1Regen = 0;
    }
    monkeySyncAmmoBuff(n, t);
    if ((t.h.monkeyStickStacks || 0) > 0) {
      monkeySyncStickLenBuff(n, t);
      _o(n, t);
    }
    t.chargeBar = { ratio: 0, full: !1 };
  },
  onTick(n, t, e) {
    if (!t.alive) {
      t.chargeBar = null;
      return;
    }
    // 永久棍长增益图标保活
    if ((t.h.monkeyStickStacks || 0) > 0 && !Ba(t, "monkey_stick_len")) monkeySyncStickLenBuff(n, t);

    // 一技能 3 层充能管理
    const s1Lv = t.skills.s1.level;
    if (s1Lv > 0) {
      if (t.h._mkS1Charges === void 0) {
        t.h._mkS1Charges = MKS1.maxCharges;
        t.h._mkS1Regen = 0;
      }
      const regenMax = Math.max(1.5, Nh(Se.monkey.skills.s1, "recharge", s1Lv) * (1 - t.stats.cdr));
      if (t.h._mkS1Charges < MKS1.maxCharges) {
        t.h._mkS1Regen = (t.h._mkS1Regen || 0) + e;
        if (t.h._mkS1Regen >= regenMax) {
          t.h._mkS1Regen -= regenMax;
          t.h._mkS1Charges = Math.min(MKS1.maxCharges, t.h._mkS1Charges + 1);
          if (t.h._mkS1Charges >= MKS1.maxCharges) t.h._mkS1Regen = 0;
          if (t.h._mkS1Charges > 0 && t.skills.s1.cd > 0.45) t.skills.s1.cd = 0;
        }
      } else {
        t.h._mkS1Regen = 0;
      }
      if (t.h._mkS1Charges === 0) {
        const left = Math.max(0.05, regenMax - (t.h._mkS1Regen || 0));
        t.skills.s1.cd = left;
        t.skills.s1.cdMax = regenMax;
      }
      monkeySyncAmmoBuff(n, t);
    }

    // 被动：每 9 秒先吃 1 秒香蕉，吃完回 8% 生命（或满血爆发加速）并顺手往轮椅下丢香蕉皮
    t.h._mkBananaTimer = (t.h._mkBananaTimer || 0) + e;
    if (t.h._mkBananaTimer >= MKP.interval && !Ba(t, "monkey_eating")) {
      t.h._mkBananaTimer -= MKP.interval;
      Wn(n, t, "monkey_eating", {
        duration: 1.0,
        sourceId: t.id,
        key: "monkey_eating",
        merge: "replace",
        onExpire(sim, unit) {
          if (!unit.alive) return;
          const isFull = unit.hp >= unit.stats.maxHp - 1;
          if (isFull) {
            Vj(sim, unit, MKP.hastePct, MKP.hasteDur, unit, "monkey_banana_haste");
            Wn(sim, unit, "monkey_banana_haste", {
              duration: MKP.hasteDur,
              sourceId: unit.id,
              key: "monkey_banana_haste",
              merge: "replace",
            });
          } else {
            xS(sim, unit, unit, unit.stats.maxHp * MKP.healPct, !0);
          }
          ds(sim, "monkey_banana_eat", unit.pos, unit.team, { unitId: unit.id, fullHp: isFull });
          monkeySpawnPeel(sim, unit, unit.pos);
        },
      });
    }

    // 黄条显示：开大期间显示大招剩余时间（前三棍必暴击阶段亮红），吃香蕉期间满格闪亮，平时显示吃香蕉倒计时进度
    const ub = Dh(t, "monkey_ult");
    if (ub) {
      t.chargeBar = { ratio: Math.max(0.05, ub.timeLeft / Math.max(0.1, ub.duration)), full: (ub.stacks || 0) > 0 };
    } else if (Ba(t, "monkey_eating")) {
      t.chargeBar = { ratio: 1, full: !0 };
    } else {
      const r = Math.max(0, Math.min(1, (t.h._mkBananaTimer || 0) / MKP.interval));
      t.chargeBar = { ratio: r, full: r >= 0.96 };
    }
  },
  modifyBasicAttack(n, t, e, s) {
    // 大招前三棍必定暴击（对非建筑目标）
    if (!Ss(e)) {
      const ub = Dh(t, "monkey_ult");
      if (ub && (ub.stacks || 0) > 0) s.forceCrit = !0;
    }
  },
  onBasicAttackHit(n, t, e) {
    if (!t.alive) return;
    const ub = Dh(t, "monkey_ult");
    if (!ub) return;
    const lv = Math.max(1, Math.min(3, ub.value || t.skills.ult.level || 1)),
      extraDmg = MKU.bonusDmg[lv - 1] + t.stats.ad * MKU.adRatio,
      isCritSwing = (ub.stacks || 0) > 0,
      dx = e ? e.pos.x - t.pos.x : Math.cos(t.facing),
      dy = e ? e.pos.y - t.pos.y : Math.sin(t.facing),
      dl = Math.hypot(dx, dy) || 1,
      nx = dx / dl,
      ny = dy / dl,
      sweepLen = Math.max(t.stats.attackRange + 0.8, 3.8),
      halfW = MKU.sweepWidth * 0.5,
      endPos = { x: t.pos.x + nx * sweepLen, y: t.pos.y + ny * sweepLen };

    ds(n, "monkey_ult_sweep", t.pos, t.team, {
      unitId: t.id,
      from: Cs(t.pos),
      to: endPos,
      width: MKU.sweepWidth,
    });

    const foes = Pr(n, { x: t.pos.x + nx * sweepLen * 0.5, y: t.pos.y + ny * sweepLen * 0.5 }, sweepLen * 0.5 + 2.2, ia(t.team));
    for (let i = 0; i < foes.length; i++) {
      const u = foes[i];
      if (!u.alive || u.rt.untargetable) continue;
      if (e && u.id === e.id) {
        if (!Ss(u)) {
          zh(n, t, u, extraDmg, "physical", "ult");
          u.alive && Yj(n, u, { x: u.pos.x + nx * 10, y: u.pos.y + ny * 10 }, MKU.knockDist, 18);
        }
        continue;
      }
      const dist = monkeyPointSegDist(u.pos.x, u.pos.y, t.pos.x, t.pos.y, endPos.x, endPos.y);
      if (dist <= halfW + u.radius) {
        if (Ss(u)) {
          zh(n, t, u, extraDmg * 0.5, "physical", "ult");
        } else {
          const crit = isCritSwing || (t.stats.critChance > 0 && n.rng.next() < t.stats.critChance),
            dmg = t.stats.ad * (crit ? t.stats.critDamage : 1) + extraDmg;
          n.fx(crit ? "hit_crit" : "hit_physical", u.pos, t.team, { unitId: t.id, targetId: u.id });
          Bo(n, t, u, dmg, "physical", "basic", "ult", crit);
          if (u.alive) Yj(n, u, { x: u.pos.x + nx * 10, y: u.pos.y + ny * 10 }, MKU.knockDist, 18);
        }
      }
    }

    // 消耗 1 次必暴击计数，大招持续时间内其余效果继续生效直到时间结束
    if (ub.stacks > 0) ub.stacks--;
  },
  onKill(n, t, victim) {
    if (!t.alive || !victim || !Ba(t, "monkey_ult")) return;
    const gain = victim.kind === "hero" ? MKU.heroStacks : victim.kind === "minion" ? MKU.minionStacks : 0;
    if (gain <= 0) return;
    t.h.monkeyStickStacks = (t.h.monkeyStickStacks || 0) + gain;
    t.h.monkeyStickBonus = +(t.h.monkeyStickStacks * MKU.lenPerStack).toFixed(2);
    monkeySyncStickLenBuff(n, t);
    _o(n, t);
    ds(n, "monkey_stick_grow", t.pos, t.team, {
      unitId: t.id,
      stacks: t.h.monkeyStickStacks,
      bonus: t.h.monkeyStickBonus,
      gain,
    });
  },
});

Oi("monkey", "s1", {
  canCast(n, t) {
    if (t.h._mkS1Charges === void 0) {
      t.h._mkS1Charges = MKS1.maxCharges;
      t.h._mkS1Regen = 0;
    }
    return t.h._mkS1Charges > 0 ? null : "cooldown";
  },
  cast(n) {
    const { sim: t, caster: e, origin: org, targetPos: dst } = n,
      lv = n.level;
    if (e.h._mkS1Charges === void 0) {
      e.h._mkS1Charges = MKS1.maxCharges;
      e.h._mkS1Regen = 0;
    }
    e.h._mkS1Charges = Math.max(0, e.h._mkS1Charges - 1);
    const regenMax = Math.max(1.5, Nh(Se.monkey.skills.s1, "recharge", lv) * (1 - e.stats.cdr));
    if (e.h._mkS1Charges > 0) {
      e.skills.s1.cd = 0.45;
      e.skills.s1.cdMax = 0.45;
    } else {
      e.skills.s1.cd = Math.max(0.05, regenMax - (e.h._mkS1Regen || 0));
      e.skills.s1.cdMax = regenMax;
    }
    monkeySyncAmmoBuff(t, e);

    const land = Cs(dst);
    t.nav.nearestFree(land.x, land.y, 0.35, land);
    const dist = Math.hypot(land.x - org.x, land.y - org.y),
      dur = Math.max(0.14, Math.min(0.5, dist / MKS1.travelSpeed));
    e.h._mkPeelsInFlight = (e.h._mkPeelsInFlight || 0) + 1;
    ds(t, "monkey_peel_throw", org, e.team, { unitId: e.id, from: Cs(org), to: land, dur });
    Kj(t, dur, () => {
      e.h._mkPeelsInFlight = Math.max(0, (e.h._mkPeelsInFlight || 1) - 1);
      monkeySpawnPeel(t, e, land);
    });
  },
});

Oi("monkey", "s2", {
  cast(n) {
    const { sim: t, caster: e, origin: org, targetPos: dst } = n,
      land = Cs(dst);
    t.nav.nearestFree(land.x, land.y, 0.5, land);
    const dx = land.x - org.x,
      dy = land.y - org.y,
      dist = Math.hypot(dx, dy) || 0.01,
      nx = dx / dist,
      ny = dy / dist,
      dur = Math.max(0.14, Math.min(0.46, dist / MKS2.speed)),
      dmg = oa(n, "damage", { ad: "adRatio" }),
      knockup = n.val("knockup"),
      width = n.val("width"),
      pillarR = n.val("pillarRadius"),
      pillarDur = n.val("pillarDur"),
      hitIds = new Set();

    Wn(t, e, "monkey_stick_out", {
      duration: dur + pillarDur,
      sourceId: e.id,
      key: "monkey_stick_out",
      merge: "replace",
    });
    ds(t, "monkey_stick_throw", org, e.team, { unitId: e.id, from: Cs(org), to: land, dur });

    const steps = 4;
    for (let s = 1; s <= steps; s++) {
      const f0 = (s - 1) / steps,
        f1 = s / steps,
        ax = org.x + dx * f0,
        ay = org.y + dy * f0,
        bx = org.x + dx * f1,
        by = org.y + dy * f1;
      Kj(t, dur * f1, () => {
        const mid = { x: (ax + bx) * 0.5, y: (ay + by) * 0.5 },
          rad = Math.hypot(bx - ax, by - ay) * 0.5 + width + 1.0,
          foes = Pr(t, mid, rad, ia(e.team));
        for (let i = 0; i < foes.length; i++) {
          const u = foes[i];
          if (!u.alive || Ss(u) || u.rt.untargetable || hitIds.has(u.id)) continue;
          if (monkeyPointSegDist(u.pos.x, u.pos.y, ax, ay, bx, by) <= width * 0.5 + u.radius) {
            hitIds.add(u.id);
            zh(t, e, u, dmg, "physical", "s2");
            u.alive && yS(t, u, knockup, e);
          }
        }
      });
    }

    // 落到目的地后插地变粗变大，形成阻隔地形
    Kj(t, dur, () => {
      const obsId = `mk_pillar_${e.id}_${Math.round(t.state.time * 100)}_${Math.round(land.x * 10)}`;
      t.nav.addObstacle(obsId, land.x, land.y, pillarR, "pillar");
      // 击飞落点内还没被命中的敌人，并把站柱子里的所有单位安全挤到柱子外圈
      for (const u of Pr(t, land, pillarR + 1.3)) {
        if (!u.alive || Ss(u)) continue;
        if (u.team !== e.team && !u.rt.untargetable && !hitIds.has(u.id)) {
          hitIds.add(u.id);
          zh(t, e, u, dmg, "physical", "s2");
          u.alive && yS(t, u, knockup, e);
        }
        const ox = u.pos.x - land.x,
          oy = u.pos.y - land.y,
          d = Math.hypot(ox, oy),
          need = pillarR + u.radius + 0.18;
        if (d < need) {
          const px = d > 1e-4 ? ox / d : -nx,
            py = d > 1e-4 ? oy / d : -ny;
          Xj(t, u, { x: land.x + px * need, y: land.y + py * need });
        }
      }
      Zo(t, {
        visual: "monkey_pillar",
        owner: e,
        pos: land,
        radius: pillarR,
        duration: pillarDur,
        onEnd() {
          t.nav.removeObstacle(obsId);
        },
      });
      ds(t, "monkey_pillar_slam", land, e.team, { unitId: e.id, radius: pillarR });
    });
  },
});

Oi("monkey", "ult", {
  lockTime: 0.1,
  cast(n) {
    const { sim: t, caster: e } = n,
      lv = n.level,
      dur = n.val("duration"),
      critCount = n.val("critAttacks");
    vS(t, e, "cast_ult", 0.42, !0);
    const ub = Wn(t, e, "monkey_ult", {
      duration: dur,
      value: lv,
      maxStacks: critCount,
      stacks: critCount,
      sourceId: e.id,
      key: "monkey_ult",
      merge: "replace",
    });
    ub && (ub.stacks = critCount);
    _o(t, e);
    ds(t, "monkey_ult_start", e.pos, e.team, { unitId: e.id, radius: e.stats.attackRange });
  },
});

const SLP = Se.slime.passive.values,
  SLS2 = Se.slime.skills.s2.values;

function slimeClearPuddleZone(sim, unit) {
  if (unit.h._slPuddleZone && !unit.h._slPuddleZone.dead) {
    unit.h._slPuddleZone.dead = !0;
  }
  unit.h._slPuddleZone = null;
}

function slimeReleaseAbsorbed(sim, unit) {
  const list = unit.h._slAbsorbed;
  if (!list || list.length === 0) return;
  for (let i = 0; i < list.length; i++) {
    const v = sim.byId.get(list[i].id);
    if (v && v.alive) Va(sim, v, "slime_absorbed");
  }
  list.length = 0;
}

function slimeGrantWallBounce(sim, unit) {
  if (!unit.alive) return;
  Wn(sim, unit, "slime_wall_bounce", {
    duration: SLP.wallWindow,
    sourceId: unit.id,
    key: "slime_wall_bounce",
    merge: "replace",
  });
  ds(sim, "slime_wall_hit", unit.pos, unit.team, { unitId: unit.id });
}

function slimeLaunchBall(sim, unit, dir, lv, chargeP) {
  const p = Math.max(0, Math.min(1, chargeP)),
    dl = Math.hypot(dir.x, dir.y) || 1,
    nx = dir.x / dl,
    ny = dir.y / dl,
    s2Def = Se.slime.skills.s2,
    minDmg = Nh(s2Def, "minDamage", lv),
    maxDmg = Nh(s2Def, "damage", lv),
    dmg = minDmg + (maxDmg - minDmg) * p + unit.stats.ap * SLS2.apRatio + unit.stats.maxHp * SLS2.hpRatio,
    maxRange = Nh(s2Def, "maxRange", lv),
    maxSpeed = Nh(s2Def, "maxSpeed", lv),
    dist = SLS2.minRange + (maxRange - SLS2.minRange) * p,
    speed = SLS2.minSpeed + (maxSpeed - SLS2.minSpeed) * p,
    airDur = SLS2.minAir + (SLS2.maxAir - SLS2.minAir) * p,
    startPos = Cs(unit.pos),
    endPos = { x: startPos.x + nx * dist, y: startPos.y + ny * dist };
  unit.facing = Math.atan2(ny, nx);
  Wn(sim, unit, "slime_ball_dash", {
    duration: dist / Math.max(1, speed) + 0.12,
    sourceId: unit.id,
    key: "slime_ball_dash",
    merge: "replace",
  });
  ds(sim, "slime_ball_launch", startPos, unit.team, {
    unitId: unit.id,
    from: startPos,
    to: endPos,
    charge: p,
  });
  Hm(sim, unit, {
    dir: { x: nx, y: ny },
    distance: dist,
    speed,
    hitRadius: SLS2.hitRadius,
    filter: (u) => Ui(unit, u) && !Ss(u),
    onHit(u) {
      yS(sim, u, airDur, unit);
      Bo(sim, unit, u, dmg, "magic", "skill", "s2");
      ds(sim, "slime_ball_hit", u.pos, unit.team, { unitId: unit.id, targetId: u.id, charge: p });
      return !1;
    },
    onEnd() {
      Va(sim, unit, "slime_ball_dash");
    },
  });
}

function slimeUpdateRegenPool(unit) {
  if (!unit.alive) {
    unit.slimeRegenPool = 0;
    return;
  }
  let total = unit.h._slHealAcc || 0;
  const reg = unit.h._slRegen;
  if (reg && reg.length > 0) {
    for (let i = 0; i < reg.length; i++) {
      if (reg[i].left > 0) total += reg[i].rate * reg[i].left;
    }
  }
  unit.slimeRegenPool = total > 0.5 ? total : 0;
}

function slimeBeginCling(sim, unit, tgt, cfg) {
  unit.h._slClingCd = cfg.cdMax;
  unit.h._slClingStart = sim.state.time;
  unit.h._slClingId = tgt.id;
  if (unit.skills.s1) unit.skills.s1.cd = 0;
  unit.rt.dash && iu(sim, unit, "interrupted");
  Hl(unit);
  unit.pos.x = tgt.pos.x;
  unit.pos.y = tgt.pos.y;
  unit.facing = tgt.facing;
  const firstDmg = cfg.baseTick + unit.stats.ap * cfg.apR + unit.stats.maxHp * cfg.hpR;
  Bo(sim, unit, tgt, firstDmg, "magic", "skill", "s1");
  ds(sim, "slime_cling_start", tgt.pos, unit.team, { unitId: unit.id, targetId: tgt.id });
  Wn(sim, unit, "slime_cling", {
    duration: cfg.dur,
    sourceId: unit.id,
    key: "slime_cling",
    merge: "replace",
    tickInterval: cfg.tick,
    onTick(s, u) {
      const cur = s.byId.get(u.h._slClingId);
      if (!u.alive || !cur || !cur.alive || cur.rt.untargetable) {
        u.h._slClingId = -1;
        Va(s, u, "slime_cling");
        return;
      }
      const dmg = cfg.baseTick + u.stats.ap * cfg.apR + u.stats.maxHp * cfg.hpR;
      Bo(s, u, cur, dmg, "magic", "skill", "s1");
      ds(s, "slime_cling_tick", cur.pos, u.team, { unitId: u.id, targetId: cur.id });
    },
    onRemove(s, u) {
      u.h._slClingId = -1;
      if (u.skills.s1 && u.skills.s1.cd <= 0.01) {
        u.skills.s1.cd = u.h._slClingCd || u.skills.s1.cdMax;
      }
    },
    onExpire(s, u) {
      u.h._slClingId = -1;
      if (u.skills.s1 && u.skills.s1.cd <= 0.01) {
        u.skills.s1.cd = u.h._slClingCd || u.skills.s1.cdMax;
      }
    },
  });
}

tu("slime", {
  onSpawn(n, t) {
    t.h._slRegen = [];
    t.h._slHealAcc = 0;
    t.h._slHealTimer = 0;
    t.h._slClingId = -1;
    t.h._slLatch = null;
    t.h._slAbsorbed = [];
    t.h._slPuddleZone = null;
    t.slimeRegenPool = 0;
  },
  onDamageTaken(n, e, t, p, f) {
    if (!e.alive || !f || f.dtype !== "physical" || p <= 0) return;
    const lvT = Math.max(0, Math.min(1, ((e.level || 1) - 1) / 14)),
      pct = SLP.minPct + (SLP.maxPct - SLP.minPct) * lvT,
      dur = SLP.maxDur - (SLP.maxDur - SLP.minDur) * lvT,
      pool = p * pct;
    if (!e.h._slRegen) e.h._slRegen = [];
    e.h._slRegen.push({ rate: pool / dur, left: dur });
    slimeUpdateRegenPool(e);
    Wn(n, e, "slime_regen", {
      duration: dur,
      sourceId: e.id,
      key: "slime_regen",
      merge: "replace",
    });
    // 吸附/扑向目标期间、大招不可选取或弹球冲撞中不触发被动击退
    if (
      Ba(e, "slime_cling") ||
      e.h._slLatch ||
      Ba(e, "slime_puddle") ||
      Ba(e, "slime_ball_dash") ||
      !t ||
      t.id === e.id
    )
      return;
    const hpPct = pool / Math.max(1, e.stats.maxHp);
    if (t.kind !== "hero" && t.kind !== "tower" && hpPct < 0.012) return;
    let dx = e.pos.x - t.pos.x,
      dy = e.pos.y - t.pos.y,
      dl = Math.hypot(dx, dy);
    if (dl < 1e-4) {
      dx = -Math.cos(e.facing);
      dy = -Math.sin(e.facing);
      dl = 1;
    }
    const nx = dx / dl,
      ny = dy / dl,
      dist = Math.max(t.kind === "hero" || t.kind === "tower" ? SLP.minKnock : 0.45, Math.min(SLP.maxKnock, hpPct * SLP.knockScale));
    // 二技能蓄力弹球不再被被动击退打断，被顶飞时照常保持蓄力
    const pushed = dW(n, e, nx, ny, dist, SLP.knockSpeed, (reason) => {
      if (reason === "wall" && e.alive) slimeGrantWallBounce(n, e);
    });
    if (pushed) {
      ds(n, "slime_bounce", e.pos, e.team, { unitId: e.id });
    }
  },
  onTick(n, t, dt) {
    if (!t.alive) {
      if (t.h._slRegen) t.h._slRegen.length = 0;
      t.h._slHealAcc = 0;
      t.h._slClingId = -1;
      t.h._slLatch = null;
      t.slimeRegenPool = 0;
      slimeReleaseAbsorbed(n, t);
      slimeClearPuddleZone(n, t);
      return;
    }
    // 1. 被动弹性缓回生命池
    const reg = t.h._slRegen;
    if (reg && reg.length > 0) {
      let stepHeal = 0,
        maxLeft = 0;
      for (let i = reg.length - 1; i >= 0; i--) {
        const r = reg[i],
          step = Math.min(dt, r.left);
        stepHeal += r.rate * step;
        r.left -= step;
        if (r.left <= 1e-4) reg.splice(i, 1);
        else if (r.left > maxLeft) maxLeft = r.left;
      }
      t.h._slHealAcc = (t.h._slHealAcc || 0) + stepHeal;
      t.h._slHealTimer = (t.h._slHealTimer || 0) + dt;
      if (t.h._slHealTimer >= 0.45 || reg.length === 0) {
        if (t.h._slHealAcc > 0.5) xS(n, t, t, t.h._slHealAcc);
        t.h._slHealAcc = 0;
        t.h._slHealTimer = 0;
      }
      const rb = Dh(t, "slime_regen");
      if (reg.length === 0) {
        rb && Va(n, t, "slime_regen");
      } else if (rb) {
        rb.timeLeft = maxLeft;
      }
    }
    slimeUpdateRegenPool(t);
    // 2. 1技能【吸附】顺滑扑向目标（不瞬移），贴近后进入吸附状态
    const latch = t.h._slLatch;
    if (latch) {
      const tgt = n.byId.get(latch.targetId);
      latch.timeLeft -= dt;
      if (
        !tgt ||
        !tgt.alive ||
        tgt.rt.untargetable ||
        t.rt.stunned ||
        (t.rt.dash && t.rt.dash.mode === "forced") ||
        latch.timeLeft <= 0
      ) {
        t.h._slLatch = null;
      } else {
        Hl(t);
        const dx = tgt.pos.x - t.pos.x,
          dy = tgt.pos.y - t.pos.y,
          dist = Math.hypot(dx, dy),
          step = 22 * dt;
        if (dist > 1e-4) t.facing = Math.atan2(dy, dx);
        const arriveDist = Math.max(0.32, (t.radius + tgt.radius) * 0.35);
        if (dist <= step + arriveDist) {
          if (dist > 1e-4) n.nav.moveStraight(t.pos, dx / dist, dy / dist, dist, t.rt.navR);
          t.h._slLatch = null;
          slimeBeginCling(n, t, tgt, latch);
        } else {
          const ox = t.pos.x,
            oy = t.pos.y;
          n.nav.moveStraight(t.pos, dx / dist, dy / dist, step, t.rt.navR);
          if (Math.hypot(t.pos.x - ox, t.pos.y - oy) < step * 0.15) {
            latch.stuck = (latch.stuck || 0) + dt;
            if (latch.stuck > 0.14) t.h._slLatch = null;
          } else {
            latch.stuck = 0;
          }
        }
      }
    }
    // 2b. 1技能【吸附】跟随目标重叠移动
    if (Ba(t, "slime_cling")) {
      const tgt = n.byId.get(t.h._slClingId);
      if (!tgt || !tgt.alive || tgt.rt.untargetable) {
        t.h._slClingId = -1;
        Va(n, t, "slime_cling");
      } else {
        Hl(t);
        t.pos.x = tgt.pos.x;
        t.pos.y = tgt.pos.y;
        t.facing = tgt.facing;
      }
    } else if (t.h._slClingId >= 0) {
      t.h._slClingId = -1;
    }
    // 3. 大招【化整为零】期间反吸的敌人强制跟随自身移动
    const abs = t.h._slAbsorbed;
    if (abs && abs.length > 0) {
      if (!Ba(t, "slime_puddle")) {
        slimeReleaseAbsorbed(n, t);
      } else {
        for (let i = abs.length - 1; i >= 0; i--) {
          const item = abs[i],
            v = n.byId.get(item.id);
          if (!v || !v.alive || v.rt.untargetable || !Ba(v, "slime_absorbed")) {
            abs.splice(i, 1);
            continue;
          }
          v.rt.dash && iu(n, v, "interrupted");
          Hl(v);
          const ox = item.ox,
            oy = item.oy,
            od = Math.hypot(ox, oy);
          v.pos.x = t.pos.x;
          v.pos.y = t.pos.y;
          if (od > 0.02) {
            n.nav.moveStraight(v.pos, ox / od, oy / od, od, v.rt.navR);
          }
        }
      }
    }
  },
});

Oi("slime", "s1", {
  cast(n) {
    const { sim: t, caster: e } = n,
      dur = n.val("duration"),
      tick = n.val("tick"),
      baseTick = n.val("tickDmg"),
      apR = n.val("apRatio"),
      hpR = n.val("hpRatio");

    // 大招【化整为零】期间释放：把大滩体积上覆盖到的所有敌人反吸进果冻，强制拖着走
    if (Ba(e, "slime_puddle")) {
      const pb = Dh(e, "slime_puddle"),
        remDur = Math.max(0.35, Math.min(dur, pb ? pb.timeLeft : dur)),
        rad = n.val("absorbRadius"),
        list = [];
      const cnt = t.grid.query(e.pos.x, e.pos.y, rad + 1.5, list);
      if (!e.h._slAbsorbed) e.h._slAbsorbed = [];
      let count = 0;
      for (let i = 0; i < cnt; i++) {
        const u = list[i];
        if (!Ui(e, u) || Ss(u)) continue;
        const d = Math.hypot(u.pos.x - e.pos.x, u.pos.y - e.pos.y);
        if (d > rad + u.radius) continue;
        // 把敌人往果冻中心拉拢并锁死位移
        const pullD = Math.min(1.15, d * 0.45),
          ang = d > 0.02 ? Math.atan2(u.pos.y - e.pos.y, u.pos.x - e.pos.x) : count * 2.1,
          ox = Math.cos(ang) * pullD,
          oy = Math.sin(ang) * pullD;
        const ex = e.h._slAbsorbed.find((a) => a.id === u.id);
        if (ex) {
          ex.ox = ox;
          ex.oy = oy;
        } else {
          e.h._slAbsorbed.push({ id: u.id, ox, oy });
        }
        u.rt.dash && iu(t, u, "interrupted");
        Hl(u);
        u.pos.x = e.pos.x;
        u.pos.y = e.pos.y;
        if (pullD > 0.02) t.nav.moveStraight(u.pos, Math.cos(ang), Math.sin(ang), pullD, u.rt.navR);
        const tickDmg = baseTick + e.stats.ap * apR + e.stats.maxHp * hpR;
        Bo(t, e, u, tickDmg, "magic", "skill", "s1");
        Wn(t, u, "slime_absorbed", {
          duration: remDur,
          sourceId: e.id,
          key: `slime_absorbed_${e.id}`,
          merge: "replace",
          tickInterval: tick,
          onTick(sim, victim) {
            if (!e.alive || !Ba(e, "slime_puddle") || !victim.alive) {
              Va(sim, victim, "slime_absorbed");
              return;
            }
            const d2 = baseTick + e.stats.ap * apR + e.stats.maxHp * hpR;
            Bo(sim, e, victim, d2, "magic", "skill", "s1");
          },
        });
        count++;
      }
      ds(t, "slime_absorb_burst", e.pos, e.team, { unitId: e.id, radius: rad, count });
      return;
    }

    // 吸附期间再次按下 1 技能：主动取消，顺滑滑开脱离（不瞬移）
    if (n.isRecast || Ba(e, "slime_cling")) {
      const cdMax = e.h._slClingCd || e.skills.s1.cdMax;
      if (t.state.time - (e.h._slClingStart ?? -99) < 0.16) {
        e.skills.s1.cd = 0;
        return;
      }
      const curTgt = t.byId.get(e.h._slClingId);
      e.h._slClingId = -1;
      e.h._slLatch = null;
      Va(t, e, "slime_cling");
      let dx = 0,
        dy = 0;
      if (e.rt.moveMode === Jh && Math.hypot(e.rt.dirX, e.rt.dirY) > 0.1) {
        dx = e.rt.dirX;
        dy = e.rt.dirY;
      } else if (curTgt) {
        dx = -Math.cos(curTgt.facing);
        dy = -Math.sin(curTgt.facing);
      } else {
        dx = -Math.cos(e.facing);
        dy = -Math.sin(e.facing);
      }
      const dl = Math.hypot(dx, dy) || 1;
      Hm(t, e, {
        dir: { x: dx / dl, y: dy / dl },
        distance: 1.25,
        speed: 9.5,
        anim: "dash",
      });
      e.skills.s1.cd = cdMax;
      ds(t, "slime_bounce", e.pos, e.team, { unitId: e.id });
      return;
    }

    // 普通释放：顺滑扑向敌人（不瞬移），贴上后进入 3 秒吸附状态
    const tgt = n.target;
    if (!tgt || !tgt.alive) return;
    const cdMax = e.skills.s1.cdMax;
    e.h._slClingCd = cdMax;
    e.rt.dash && iu(t, e, "interrupted");
    Hl(e);
    const cfg = {
      targetId: tgt.id,
      cdMax,
      dur,
      tick,
      baseTick,
      apR,
      hpR,
      timeLeft: 0.75,
      stuck: 0,
    };
    const initDist = Math.hypot(tgt.pos.x - e.pos.x, tgt.pos.y - e.pos.y);
    if (initDist <= Math.max(0.35, (e.radius + tgt.radius) * 0.45)) {
      e.h._slLatch = null;
      slimeBeginCling(t, e, tgt, cfg);
    } else {
      e.h._slLatch = cfg;
      e.facing = Math.atan2(tgt.pos.y - e.pos.y, tgt.pos.x - e.pos.x);
      ds(t, "slime_bounce", e.pos, e.team, { unitId: e.id });
    }
  },
});

Oi("slime", "s2", {
  movement: !0,
  lockTime: 0,
  noAnim: !0,
  cast(n) {
    const { sim: t, caster: e } = n,
      fullCharge = n.val("fullCharge"),
      maxCharge = n.val("maxCharge"),
      dl = Math.hypot(n.dir.x, n.dir.y) || 1,
      nx = n.dir.x / dl,
      ny = n.dir.y / dl;

    // 若在大招或吸附状态下释放弹球，先解除贴身状态
    e.h._slLatch = null;
    if (Ba(e, "slime_cling")) {
      e.h._slClingId = -1;
      Va(t, e, "slime_cling");
    }

    // 被动撞墙触发的 0.5 秒窗口：立刻瞬发无需蓄力的满额弹球
    if (Ba(e, "slime_wall_bounce")) {
      Va(t, e, "slime_wall_bounce");
      if (Ba(e, "slime_ball_charge")) {
        e.h._slBallReleased = !0;
        Va(t, e, "slime_ball_charge");
      }
      slimeLaunchBall(t, e, { x: nx, y: ny }, n.level, 1.0);
      return;
    }

    // 再次按下或松手：按当前蓄力比例弹出
    if (n.isRecast) {
      const elapsed = Math.max(0, t.state.time - (e.h._slBallStart ?? t.state.time)),
        p = Math.max(0, Math.min(1, elapsed / Math.max(0.1, fullCharge))),
        cdMax = e.h._slBallCd || e.skills.s2.cdMax;
      e.h._slBallReleased = !0;
      Va(t, e, "slime_ball_charge");
      slimeLaunchBall(t, e, { x: nx, y: ny }, n.level, p);
      e.skills.s2.cd = cdMax;
      return;
    }

    // 初次按下：原地蓄力最多 3 秒
    const cdMax = e.skills.s2.cdMax;
    e.skills.s2.cd = 0;
    e.h._slBallStart = t.state.time;
    e.h._slBallDir = { x: nx, y: ny };
    e.h._slBallCd = cdMax;
    e.h._slBallLvl = n.level;
    e.h._slBallReleased = !1;
    e.h.atkOrder = !1;
    e.targetId = -1;
    e.rt.windupLeft = 0;
    e.rt.windupTarget = -1;
    e.rt.act === "attack" && (e.rt.act = null);
    e.facing = Math.atan2(ny, nx);

    Wn(t, e, "slime_ball_charge", {
      duration: maxCharge,
      sourceId: e.id,
      key: "slime_ball_charge",
      merge: "replace",
      tickInterval: 0.08,
      onTick(sim, unit) {
        if (!unit.alive || unit.rt.stunned || unit.rt.silenced) {
          unit.h._slBallReleased = !0;
          Va(sim, unit, "slime_ball_charge");
          unit.skills.s2.cd = Math.min(cdMax, 2.2);
          return;
        }
        if (unit.h._slBallDir) {
          unit.facing = Math.atan2(unit.h._slBallDir.y, unit.h._slBallDir.x);
        }
      },
      onExpire(sim, unit) {
        if (unit.h._slBallReleased || !unit.alive) return;
        unit.h._slBallReleased = !0;
        const fDir = unit.h._slBallDir || { x: Math.cos(unit.facing), y: Math.sin(unit.facing) };
        slimeLaunchBall(sim, unit, fDir, unit.h._slBallLvl || 1, 1.0);
        unit.skills.s2.cd = unit.h._slBallCd || cdMax;
      },
      onRemove(sim, unit) {
        if (!unit.h._slBallReleased) {
          unit.skills.s2.cd = Math.min(unit.h._slBallCd || cdMax, 2.2);
        }
      },
    });
  },
});

Oi("slime", "ult", {
  lockTime: 0.08,
  cast(n) {
    const { sim: t, caster: e } = n,
      dur = n.val("duration"),
      rad = n.val("radius"),
      tick = n.val("tick"),
      totalHeal = n.val("healBase") + e.stats.maxHp * n.val("healHp"),
      healPerTick = totalHeal / Math.max(1, dur / tick),
      baseTick = n.val("tickDmg"),
      apR = n.val("apRatio"),
      hpR = n.val("hpRatio");

    e.h._slLatch = null;
    if (Ba(e, "slime_cling")) {
      e.h._slClingId = -1;
      Va(t, e, "slime_cling");
    }
    if (Ba(e, "slime_ball_charge")) {
      e.h._slBallReleased = !0;
      Va(t, e, "slime_ball_charge");
    }
    slimeClearPuddleZone(t, e);
    e.h._slPuddleZone = Zo(t, {
      visual: "slime_puddle_zone",
      owner: e,
      followUnitId: e.id,
      pos: Cs(e.pos),
      radius: rad,
      duration: dur,
    });
    ds(t, "slime_puddle_start", e.pos, e.team, { unitId: e.id, radius: rad });
    const hitsBuf = [];
    Wn(t, e, "slime_puddle", {
      duration: dur,
      sourceId: e.id,
      key: "slime_puddle",
      merge: "replace",
      tickInterval: tick,
      onTick(sim, unit) {
        if (!unit.alive) return;
        xS(sim, unit, unit, healPerTick);
        const cnt = sim.grid.query(unit.pos.x, unit.pos.y, rad + 1.4, hitsBuf),
          dmg = baseTick + unit.stats.ap * apR + unit.stats.maxHp * hpR;
        for (let i = 0; i < cnt; i++) {
          const u = hitsBuf[i];
          if (!Ui(unit, u) || Ss(u)) continue;
          if (Math.hypot(u.pos.x - unit.pos.x, u.pos.y - unit.pos.y) <= rad + u.radius) {
            Bo(sim, unit, u, dmg, "magic", "skill", "ult");
          }
        }
      },
      onExpire(sim, unit) {
        slimeReleaseAbsorbed(sim, unit);
        slimeClearPuddleZone(sim, unit);
      },
      onRemove(sim, unit) {
        slimeReleaseAbsorbed(sim, unit);
        slimeClearPuddleZone(sim, unit);
      },
    });
  },
});

// ═══════════════════════════════════════════════════════════════════════════
// 智慧磁铁 (magnet) — 被动【永动一号】 / 1技能【扭矩甩臂】 / 2技能【watch out磁力棒】 / 3技能【牛顿也笑了】
// ═══════════════════════════════════════════════════════════════════════════
const MAGP = Se.magnet.passive.values,
  mgHitsBuf = [];
let mgStickSeq = 1;

function mgPointSegDist(px, py, ax, ay, bx, by) {
  const vx = bx - ax,
    vy = by - ay,
    lenSq = vx * vx + vy * vy;
  if (lenSq < 1e-6) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / lenSq));
  return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
}

function mgRemoveZone(sim, z) {
  if (!z || z.dead) return;
  z.dead = !0;
}

function mgClearCorpse(sim, unit) {
  const c = unit.h._mgCorpse;
  if (!c) return;
  if (c.hasObs) {
    sim.nav.removeObstacle(c.obsId);
    c.hasObs = !1;
  }
  if (c.zone) {
    mgRemoveZone(sim, c.zone);
    c.zone = null;
  }
  if (c.targetId >= 0) {
    const tgt = sim.byId.get(c.targetId);
    if (tgt) {
      Va(sim, tgt, "magnet_red_mark", `magnet_red_${unit.id}`);
      Va(sim, tgt, "slow", `magnet_corpse_slow_${unit.id}`);
    }
  }
  c.active = !1;
  unit.h._mgCorpse = null;
}

function mgStopSpin(sim, unit) {
  const sp = unit.h._mgSpin;
  if (!sp) return;
  sp.active = !1;
  if (sp.ringZone) {
    mgRemoveZone(sim, sp.ringZone);
    sp.ringZone = null;
  }
  unit.h._mgSpin = null;
  Ba(unit, "magnet_s1_spin") && Va(sim, unit, "magnet_s1_spin");
}

function mgHasStickOn(unit, targetId) {
  const list = unit.h._mgSticks;
  if (!list || list.length === 0) return !1;
  for (let i = 0; i < list.length; i++) {
    const st = list[i];
    if (st.state === "attached" && st.targetId === targetId) return !0;
  }
  return !1;
}

function mgSyncVictimStickDebuff(sim, unit, victim) {
  if (!victim || !victim.alive) return;
  const list = unit.h._mgSticks;
  let maxLeft = 0;
  if (list) {
    for (let i = 0; i < list.length; i++) {
      const st = list[i];
      if (st.state === "attached" && st.targetId === victim.id) {
        const left = st.expireAt - sim.state.time;
        if (left > maxLeft) maxLeft = left;
      }
    }
  }
  const key = `magnet_stick_${unit.id}`;
  if (maxLeft > 0.04) {
    Wn(sim, victim, "magnet_stick_debuff", {
      duration: maxLeft,
      sourceId: unit.id,
      key,
      merge: "replace",
    });
  } else {
    Va(sim, victim, "magnet_stick_debuff", key);
  }
}

function mgSyncSticksOutBuff(sim, unit) {
  const list = unit.h._mgSticks;
  let maxLeft = 0;
  if (list && list.length > 0) {
    const now = sim.state.time;
    for (let i = 0; i < list.length; i++) {
      const left = list[i].expireAt - now;
      if (left > maxLeft) maxLeft = left;
    }
  }
  const hadSticks = Ba(unit, "magnet_sticks_out");
  if (maxLeft > 0.04 && unit.alive) {
    Wn(sim, unit, "magnet_sticks_out", {
      duration: maxLeft,
      sourceId: unit.id,
      key: "magnet_sticks_out",
      merge: "replace",
    });
  } else {
    hadSticks && Va(sim, unit, "magnet_sticks_out");
    Ba(unit, "magnet_s2_pull") && Va(sim, unit, "magnet_s2_pull");
    // 所有磁力棒消失/全部回收后，才按回收返还比例正式进入 2 技能冷却
    if (hadSticks || unit.h._mgS2CdMax > 0) {
      const sk2 = unit.skills.s2;
      if (sk2 && sk2.level > 0) {
        const s2Def = Se.magnet.skills.s2,
          s2Lv = Math.max(1, sk2.level),
          baseCd = unit.h._mgS2CdMax || sk2.cdMax || s2Def.cooldown[s2Lv - 1] * (1 - unit.stats.cdr),
          refund = Math.min(2, unit.h._mgS2RefundCount || 0) * Nh(s2Def, "refundPct", s2Lv),
          finalCd = Math.max(0.5, baseCd * Math.max(0.1, 1 - refund));
        sk2.cdMax = baseCd;
        sk2.cd = finalCd;
      }
      unit.h._mgS2CdMax = 0;
      unit.h._mgS2RefundCount = 0;
    }
  }
}

function mgAttachStick(sim, unit, st, target) {
  const left = st.expireAt - sim.state.time;
  if (left <= 0.02 || !target || !target.alive) return;
  if (st.zone) {
    mgRemoveZone(sim, st.zone);
    st.zone = null;
  }
  st.state = "attached";
  st.targetId = target.id;
  st.pos.x = target.pos.x;
  st.pos.y = target.pos.y;
  zh(sim, unit, target, st.hitDmg, "physical", "s2");
  if (target.alive) {
    mgSyncVictimStickDebuff(sim, unit, target);
    ds(sim, "magnet_stick_attach", target.pos, unit.team, { unitId: unit.id, targetId: target.id });
  }
}

function mgReleaseUltVictim(sim, caster, vid) {
  const v = sim.byId.get(vid);
  if (!v) return;
  Va(sim, v, "magnet_ult_victim", `magnet_ult_${caster.id}`);
  if (v.alive) {
    const ang = (vid * 2.39996) % (Math.PI * 2),
      tx = v.pos.x + Math.cos(ang) * 0.45,
      ty = v.pos.y + Math.sin(ang) * 0.45;
    Xj(sim, v, { x: tx, y: ty });
  }
}

function mgCancelUlt(sim, unit) {
  const u = unit.h._mgUlt;
  if (!u) return;
  u.active = !1;
  for (const vid of u.victimIds) mgReleaseUltVictim(sim, unit, vid);
  u.victimIds.clear();
  if (u.zone) {
    mgRemoveZone(sim, u.zone);
    u.zone = null;
  }
  unit.h._mgUlt = null;
  Ba(unit, "magnet_ult") && Va(sim, unit, "magnet_ult");
  Ba(unit, "magnet_ult_sky") && Va(sim, unit, "magnet_ult_sky");
}

function mgCaptureStuckEnemies(sim, unit, u) {
  const list = unit.h._mgSticks;
  if (!list || list.length === 0) return;
  const remDur = Math.max(0.15, u.landAt - sim.state.time + 0.1);
  for (let i = 0; i < list.length; i++) {
    const st = list[i];
    if (st.state !== "attached" || st.targetId < 0 || u.victimIds.has(st.targetId)) continue;
    const v = sim.byId.get(st.targetId);
    if (!v || !v.alive || v.kind !== "hero" || v.team === unit.team) continue;
    if (v.rt.unstoppable || v.rt.untargetable) continue;
    u.victimIds.add(v.id);
    if (v.rt.dash) iu(sim, v, "interrupted");
    Hl(v);
    Wn(sim, v, "magnet_ult_victim", {
      duration: remDur,
      sourceId: unit.id,
      key: `magnet_ult_${unit.id}`,
      merge: "replace",
    });
    ds(sim, "magnet_stick_attach", v.pos, unit.team, { unitId: unit.id, targetId: v.id });
  }
}

function mgTickSticks(sim, unit, dt, allowPull) {
  const list = unit.h._mgSticks;
  if (!list || list.length === 0) {
    if (Ba(unit, "magnet_sticks_out") || Ba(unit, "magnet_s2_pull") || unit.h._mgS2CdMax > 0) {
      mgSyncSticksOutBuff(sim, unit);
    }
    return;
  }
  const now = sim.state.time,
    s2Def = Se.magnet.skills.s2,
    s2Lv = Math.max(1, unit.skills.s2.level || 1),
    pullPct = Nh(s2Def, "pullPct", s2Lv),
    refundPct = Nh(s2Def, "refundPct", s2Lv),
    pickupR = Nh(s2Def, "pickupRadius", s2Lv),
    pullSpeed = unit.stats.moveSpeed * pullPct,
    pulling =
      allowPull &&
      !!unit.h._mgPullHeld &&
      unit.alive &&
      !unit.rt.stunned &&
      !unit.rt.silenced &&
      !Ba(unit, "magnet_ult");

  if (pulling) {
    Wn(sim, unit, "magnet_s2_pull", {
      duration: 0.18,
      sourceId: unit.id,
      key: "magnet_s2_pull",
      merge: "replace",
    });
    if (now - (unit.h._mgPullSfxAt ?? -99) >= 0.42) {
      unit.h._mgPullSfxAt = now;
      sim.fx("magnet_pull", unit.pos, unit.team, { unitId: unit.id });
    }
  } else if (Ba(unit, "magnet_s2_pull")) {
    Va(sim, unit, "magnet_s2_pull");
  }

  const pulledVictims = new Set();
  let changed = !1;

  for (let i = list.length - 1; i >= 0; i--) {
    const st = list[i];
    if (now >= st.expireAt) {
      if (st.zone) {
        mgRemoveZone(sim, st.zone);
        st.zone = null;
      }
      const oldTid = st.targetId;
      list.splice(i, 1);
      changed = !0;
      if (oldTid >= 0) {
        const v = sim.byId.get(oldTid);
        v && mgSyncVictimStickDebuff(sim, unit, v);
      }
      continue;
    }

    if (st.state === "flying") {
      const step = Math.min(st.travelLeft, st.speed * dt);
      const nx = st.pos.x + st.dir.x * step,
        ny = st.pos.y + st.dir.y * step;
      let blocked = !1;
      if (!sim.nav.isFree(nx, ny, 0.25)) {
        blocked = !0;
      } else {
        st.pos.x = nx;
        st.pos.y = ny;
        st.travelLeft -= step;
        if (st.zone) {
          st.zone.pos.x = st.pos.x;
          st.zone.pos.y = st.pos.y;
        }
      }
      // 飞行途中碰撞首个敌人立刻黏附（英雄优先）
      const cnt = sim.grid.query(st.pos.x, st.pos.y, 1.5, mgHitsBuf);
      let hitHero = null,
        hitOther = null,
        bestHd = 1e9,
        bestOd = 1e9;
      for (let k = 0; k < cnt; k++) {
        const u = mgHitsBuf[k];
        if (!Ui(unit, u) || Ss(u)) continue;
        const d = Math.hypot(u.pos.x - st.pos.x, u.pos.y - st.pos.y);
        if (d <= 0.78 + u.radius) {
          if (u.kind === "hero") {
            if (d < bestHd) ((bestHd = d), (hitHero = u));
          } else if (d < bestOd) {
            ((bestOd = d), (hitOther = u));
          }
        }
      }
      const hit = hitHero || hitOther;
      if (hit) {
        mgAttachStick(sim, unit, st, hit);
        changed = !0;
        continue;
      }
      if (blocked || st.travelLeft <= 0.02) {
        st.state = "ground";
        if (!st.zone) {
          st.zone = Zo(sim, {
            visual: "magnet_stick_zone",
            owner: unit,
            pos: Cs(st.pos),
            radius: 1.15,
            duration: Math.max(0.1, st.expireAt - now),
          });
        } else {
          st.zone.pos.x = st.pos.x;
          st.zone.pos.y = st.pos.y;
        }
      }
      continue;
    }

    if (st.state === "ground") {
      if (pulling) {
        const dx = unit.pos.x - st.pos.x,
          dy = unit.pos.y - st.pos.y,
          dist = Math.hypot(dx, dy);
        if (dist <= pickupR) {
          // 记录回收枚数，待磁力棒全部结束后结算返还冷却
          if (st.zone) {
            mgRemoveZone(sim, st.zone);
            st.zone = null;
          }
          list.splice(i, 1);
          changed = !0;
          unit.h._mgS2RefundCount = (unit.h._mgS2RefundCount || 0) + 1;
          const sk2 = unit.skills.s2;
          if (sk2 && sk2.cd > 0) {
            const baseMax = sk2.cdMax > 0 ? sk2.cdMax : s2Def.cooldown[Math.max(0, s2Lv - 1)];
            sk2.cd = Math.max(0, sk2.cd - baseMax * refundPct);
          }
          ds(sim, "magnet_stick_recover", unit.pos, unit.team, { unitId: unit.id });
          continue;
        }
        const moveStep = Math.min(dist, pullSpeed * dt);
        st.pos.x += (dx / dist) * moveStep;
        st.pos.y += (dy / dist) * moveStep;
      }
      if (st.zone) {
        st.zone.pos.x = st.pos.x;
        st.zone.pos.y = st.pos.y;
      }
      // 地面或被回收途中碰到敌方英雄（静止时也吸附非英雄）都会立刻黏住，且不刷新剩余时间
      const cnt = sim.grid.query(st.pos.x, st.pos.y, 1.65, mgHitsBuf);
      let hitHero = null,
        hitOther = null,
        bestHd = 1e9,
        bestOd = 1e9;
      for (let k = 0; k < cnt; k++) {
        const u = mgHitsBuf[k];
        if (!Ui(unit, u) || Ss(u)) continue;
        const d = Math.hypot(u.pos.x - st.pos.x, u.pos.y - st.pos.y);
        if (d <= 0.85 + u.radius) {
          if (u.kind === "hero") {
            if (d < bestHd) ((bestHd = d), (hitHero = u));
          } else if (!pulling && d < bestOd) {
            ((bestOd = d), (hitOther = u));
          }
        }
      }
      const hit = hitHero || hitOther;
      if (hit) {
        mgAttachStick(sim, unit, st, hit);
        changed = !0;
      }
      continue;
    }

    if (st.state === "attached") {
      const v = sim.byId.get(st.targetId);
      if (!v || !v.alive) {
        list.splice(i, 1);
        changed = !0;
        continue;
      }
      st.pos.x = v.pos.x;
      st.pos.y = v.pos.y;
      // 吸附在敌方英雄身上时，按住 2 技能以吸取速度的 50% 将其拉向自己
      if (
        pulling &&
        v.kind === "hero" &&
        !pulledVictims.has(v.id) &&
        !v.rt.untargetable &&
        !v.rt.unstoppable &&
        v.rt.dash === null
      ) {
        pulledVictims.add(v.id);
        const dx = unit.pos.x - v.pos.x,
          dy = unit.pos.y - v.pos.y,
          dist = Math.hypot(dx, dy),
          minStop = unit.radius + v.radius + 0.35;
        if (dist > minStop) {
          const step = Math.min(dist - minStop, pullSpeed * 0.5 * dt);
          sim.nav.moveStraight(v.pos, dx / dist, dy / dist, step, v.rt.navR);
          st.pos.x = v.pos.x;
          st.pos.y = v.pos.y;
        }
      }
    }
  }

  if (changed || list.length === 0) mgSyncSticksOutBuff(sim, unit);
}

function mgTickSpin(sim, unit, dt) {
  const sp = unit.h._mgSpin;
  if (!sp || !sp.active) return;
  if (!unit.alive || unit.rt.stunned || Ba(unit, "magnet_ult") || !Ba(unit, "magnet_s1_spin")) {
    mgStopSpin(sim, unit);
    return;
  }
  const prevAng = sp.curAng,
    prevVel = sp.angVel;
  sp.angVel += sp.angAcc * dt;
  const dAng = 0.5 * (prevVel + sp.angVel) * dt;
  sp.curAng += dAng;
  sp.swept += dAng;
  if (sp.ringZone) {
    sp.ringZone.pos.x = unit.pos.x;
    sp.ringZone.pos.y = unit.pos.y;
  }

  const midAng = prevAng + dAng * 0.5,
    ax = unit.pos.x,
    ay = unit.pos.y,
    bx1 = ax + Math.cos(midAng) * sp.outerR,
    by1 = ay + Math.sin(midAng) * sp.outerR,
    bx2 = ax + Math.cos(sp.curAng) * sp.outerR,
    by2 = ay + Math.sin(sp.curAng) * sp.outerR;

  const s1Def = Se.magnet.skills.s1,
    baseDmg = Nh(s1Def, "damage", sp.lv),
    adRatio = Nh(s1Def, "adRatio", sp.lv),
    curHpRatio = Nh(s1Def, "curHpRatio", sp.lv),
    stunDur = Nh(s1Def, "stun", sp.lv),
    slowVal = Nh(s1Def, "slow", sp.lv),
    slowDur = Nh(s1Def, "slowDur", sp.lv);

  const cnt = sim.grid.query(ax, ay, sp.outerR + 1.5, mgHitsBuf);
  let heroHit = null,
    heroBestDist = -1;

  for (let i = 0; i < cnt; i++) {
    const u = mgHitsBuf[i];
    if (!Ui(unit, u) || Ss(u)) continue;
    const dist = Math.hypot(u.pos.x - ax, u.pos.y - ay);
    if (dist > sp.outerR + u.radius + 0.35) continue;
    const segD = Math.min(
      mgPointSegDist(u.pos.x, u.pos.y, ax, ay, bx1, by1),
      mgPointSegDist(u.pos.x, u.pos.y, ax, ay, bx2, by2),
    );
    if (segD > 0.78 + u.radius) continue;

    if (u.kind !== "hero") {
      // 小兵与野怪不会使旋转停下，造成减半伤害
      if (!sp.hitNonHeroes.has(u.id)) {
        sp.hitNonHeroes.add(u.id);
        const dmg = (baseDmg + unit.stats.ad * adRatio + Math.min(u.hp, 3600) * curHpRatio) * 0.5;
        zh(sim, unit, u, dmg, "physical", "s1");
        ds(sim, "magnet_s1_light", u.pos, unit.team, { unitId: unit.id, targetId: u.id });
      }
    } else if (dist > heroBestDist) {
      heroBestDist = dist;
      heroHit = u;
    }
  }

  if (heroHit) {
    const dist = heroBestDist,
      fullDmg = baseDmg + unit.stats.ad * adRatio + heroHit.hp * curHpRatio,
      isOuter = dist >= sp.innerR - heroHit.radius * 0.35,
      isHeavy = isOuter && sp.swept >= Math.PI;
    if (isHeavy) {
      zh(sim, unit, heroHit, fullDmg, "physical", "s1");
      heroHit.alive && Gj(sim, heroHit, stunDur, unit);
      ds(sim, "magnet_s1_heavy", heroHit.pos, unit.team, { unitId: unit.id, targetId: heroHit.id });
      sim.fx("magnet_slam", heroHit.pos, unit.team, { unitId: unit.id });
    } else {
      zh(sim, unit, heroHit, fullDmg * 0.5, "physical", "s1");
      heroHit.alive &&
        Wn(sim, heroHit, "slow", { duration: slowDur, value: slowVal, sourceId: unit.id, key: "magnet_s1_slow" });
      ds(sim, "magnet_s1_light", heroHit.pos, unit.team, { unitId: unit.id, targetId: heroHit.id });
    }
    mgStopSpin(sim, unit);
  }
}

function mgTickUlt(sim, unit, dt) {
  const u = unit.h._mgUlt;
  if (!u || !u.active) return;
  if (!unit.alive) {
    mgCancelUlt(sim, unit);
    return;
  }
  const now = sim.state.time;
  if (u.zone) {
    u.zone.pos.x = unit.pos.x;
    u.zone.pos.y = unit.pos.y;
  }
  // 升空阶段也持续捕捉刚被磁力棒黏住的敌方英雄
  if (!u.inSky) {
    mgCaptureStuckEnemies(sim, unit, u);
    if (now >= u.untargetAt) {
      u.inSky = !0;
      Wn(sim, unit, "magnet_ult_sky", {
        duration: Math.max(0.1, u.landAt - now + 0.05),
        sourceId: unit.id,
        key: "magnet_ult_sky",
        merge: "replace",
      });
    }
  }
  // 维护所有被磁力棒吸上天的敌方英雄：解控或磁力棒到期即提前脱离
  for (const vid of Array.from(u.victimIds)) {
    const v = sim.byId.get(vid);
    const escaped =
      !v ||
      !v.alive ||
      v.rt.unstoppable ||
      !Ba(v, "magnet_ult_victim") ||
      !mgHasStickOn(unit, vid);
    if (escaped) {
      u.victimIds.delete(vid);
      if (v) mgReleaseUltVictim(sim, unit, vid);
      continue;
    }
    // 快速吸到智慧磁铁正下方并随落点移动，绝望地被击飞且不可选取
    const dx = unit.pos.x - v.pos.x,
      dy = unit.pos.y - v.pos.y,
      dist = Math.hypot(dx, dy);
    if (dist > 0.08) {
      const pullStep = Math.min(dist, 24 * dt);
      v.pos.x += (dx / dist) * pullStep;
      v.pos.y += (dy / dist) * pullStep;
    }
    v.facing += 9.5 * dt;
  }

  // 4 秒到期：落地猛砸！
  if (now >= u.landAt) {
    const captured = new Set(u.victimIds);
    u.active = !1;
    if (u.zone) {
      mgRemoveZone(sim, u.zone);
      u.zone = null;
    }
    unit.h._mgUlt = null;
    Ba(unit, "magnet_ult") && Va(sim, unit, "magnet_ult");
    Ba(unit, "magnet_ult_sky") && Va(sim, unit, "magnet_ult_sky");

    // 先解除被俘获敌人的不可选取，确保落地猛砸必定命中并触发暴击
    for (const vid of captured) {
      const v = sim.byId.get(vid);
      if (!v) continue;
      Va(sim, v, "magnet_ult_victim", `magnet_ult_${unit.id}`);
      if (v.alive) {
        const ang = (vid * 2.39996) % (Math.PI * 2);
        Xj(sim, v, { x: unit.pos.x + Math.cos(ang) * 0.65, y: unit.pos.y + Math.sin(ang) * 0.65 });
      }
    }

    ds(sim, "magnet_ult_slam", unit.pos, unit.team, { unitId: unit.id, radius: u.radius });
    sim.fx("magnet_slam", unit.pos, unit.team, { unitId: unit.id });

    const slamBase = u.baseDmg + unit.stats.ad * u.adRatio;
    const cnt = sim.grid.query(unit.pos.x, unit.pos.y, u.radius + 1.6, mgHitsBuf);
    const hitDone = new Set();
    for (let i = 0; i < cnt; i++) {
      const foe = mgHitsBuf[i];
      if (!Ui(unit, foe) || Ss(foe) || hitDone.has(foe.id)) continue;
      const d = Math.hypot(foe.pos.x - unit.pos.x, foe.pos.y - unit.pos.y);
      if (d > u.radius + foe.radius && !captured.has(foe.id)) continue;
      hitDone.add(foe.id);
      if (captured.has(foe.id)) {
        // 被磁力棒吸上天的敌方英雄落地吃暴击猛砸
        Bo(sim, unit, foe, slamBase * u.critMult, "physical", "skill", "ult", !0);
        foe.alive && yS(sim, foe, u.victimKnockup, unit);
      } else {
        zh(sim, unit, foe, slamBase, "physical", "ult");
        foe.alive && yS(sim, foe, u.knockup, unit);
      }
    }
    // 消耗被猛砸暴击目标身上的磁力棒
    if (captured.size > 0 && unit.h._mgSticks) {
      const list = unit.h._mgSticks;
      for (let i = list.length - 1; i >= 0; i--) {
        const st = list[i];
        if (st.state === "attached" && captured.has(st.targetId)) {
          const v = sim.byId.get(st.targetId);
          list.splice(i, 1);
          v && mgSyncVictimStickDebuff(sim, unit, v);
        }
      }
      mgSyncSticksOutBuff(sim, unit);
    }
  }
}

function mgTickCorpse(sim, unit, dt) {
  const c = unit.h._mgCorpse;
  if (!c || !c.active) return;
  const tgt = sim.byId.get(c.targetId);
  if (!tgt || !tgt.alive) {
    mgClearCorpse(sim, unit);
    return;
  }
  // 永动一号移速：40% 自身基础移速 + 20% 敌人基础移速
  const selfBaseMs = unit.rt.base?.moveSpeed || unit.h.def.base.moveSpeed || 5.45,
    foeBaseMs = tgt.rt.base?.moveSpeed || tgt.h.def?.base?.moveSpeed || 5.4,
    chaseSpd = selfBaseMs * MAGP.selfPct + foeBaseMs * MAGP.foePct;
  // 追着击杀者屁股贴身挡路
  const aimX = tgt.pos.x - Math.cos(tgt.facing) * 0.95,
    aimY = tgt.pos.y - Math.sin(tgt.facing) * 0.95,
    dx = aimX - unit.pos.x,
    dy = aimY - unit.pos.y,
    dist = Math.hypot(dx, dy);

  if (dist > 0.12) {
    // 暂时移开自己的阻挡圆再沿地图通行网追过去，避免把自己卡住
    if (c.hasObs) {
      sim.nav.removeObstacle(c.obsId);
      c.hasObs = !1;
    }
    const step = Math.min(dist, chaseSpd * dt);
    sim.nav.moveStraight(unit.pos, dx / dist, dy / dist, step, unit.rt.navR);
    unit.facing = Math.atan2(tgt.pos.y - unit.pos.y, tgt.pos.x - unit.pos.x);
  }
  // 重新印上可移动阻碍地形（每隔 3 帧或移动超 0.25m 刷新一次导航障碍，保证寻路和硬挡路都生效）
  c.obsTick = (c.obsTick || 0) + 1;
  if (!c.hasObs || c.obsTick >= 3 || Math.hypot(unit.pos.x - c.obsX, unit.pos.y - c.obsY) >= 0.25) {
    c.obsTick = 0;
    if (c.hasObs) sim.nav.removeObstacle(c.obsId);
    sim.nav.addObstacle(c.obsId, unit.pos.x, unit.pos.y, 0.9, "magnet_corpse");
    c.obsX = unit.pos.x;
    c.obsY = unit.pos.y;
    c.hasObs = !0;
  }
  if (c.zone) {
    c.zone.pos.x = unit.pos.x;
    c.zone.pos.y = unit.pos.y;
  }
  // 继承被追目标的视野可见性，让击杀者与队友清楚看到这台缠人的永动机
  unit.visible[0] = tgt.visible[0];
  unit.visible[1] = tgt.visible[1];

  // 硬体积挡路：把贴近尸体的敌方单位推到尸体阻挡圆外（不造成伤害，纯挡路）
  const bodyR = 0.96,
    cnt = sim.grid.query(unit.pos.x, unit.pos.y, bodyR + 1.5, mgHitsBuf);
  for (let i = 0; i < cnt; i++) {
    const u = mgHitsBuf[i];
    if (!u.alive || Ss(u) || u.team === unit.team || u.rt.untargetable || u.rt.dash !== null) continue;
    const ox = u.pos.x - unit.pos.x,
      oy = u.pos.y - unit.pos.y,
      d = Math.hypot(ox, oy),
      need = bodyR + u.radius + 0.08;
    if (d < need) {
      const nx = d > 1e-4 ? ox / d : Math.cos(tgt.facing),
        ny = d > 1e-4 ? oy / d : Math.sin(tgt.facing),
        push = need - d;
      sim.nav.moveStraight(u.pos, nx, ny, push, u.rt.navR);
    }
  }

  // 击杀者靠近尸体会被减速
  const killerDist = Math.hypot(tgt.pos.x - unit.pos.x, tgt.pos.y - unit.pos.y);
  if (killerDist <= MAGP.slowRadius + tgt.radius) {
    Wn(sim, tgt, "slow", {
      duration: 0.35,
      value: MAGP.slow,
      sourceId: unit.id,
      key: `magnet_corpse_slow_${unit.id}`,
      merge: "replace",
    });
  }
}

tu("magnet", {
  onTick(sim, unit, dt) {
    mgTickSpin(sim, unit, dt);
    mgTickSticks(sim, unit, dt, !0);
    mgTickUlt(sim, unit, dt);
  },
  onDeadTick(sim, unit, dt) {
    mgTickSticks(sim, unit, dt, !1);
    mgTickCorpse(sim, unit, dt);
  },
  onDeath(sim, unit, killer) {
    unit.h._mgPullHeld = !1;
    mgStopSpin(sim, unit);
    mgCancelUlt(sim, unit);
    mgClearCorpse(sim, unit);
    // 死亡后丢出红磁铁粘住击杀者（若击杀者是塔/小兵，则粘住 18 米内最近的敌方英雄）
    let target =
      killer && killer.kind === "hero" && killer.team !== unit.team && killer.alive ? killer : null;
    if (!target) {
      let bestD = 18;
      for (let i = 0; i < sim.heroes.length; i++) {
        const h = sim.heroes[i];
        if (!h.alive || h.team === unit.team) continue;
        const d = Math.hypot(h.pos.x - unit.pos.x, h.pos.y - unit.pos.y);
        if (d < bestD) ((bestD = d), (target = h));
      }
    }
    if (!target) return;
    const dur = Math.max(2, unit.respawnIn || 8),
      obsId = `mg_corpse_${unit.id}`;
    Wn(sim, target, "magnet_red_mark", {
      duration: dur,
      sourceId: unit.id,
      key: `magnet_red_${unit.id}`,
      merge: "replace",
    });
    const zone = Zo(sim, {
      visual: "magnet_corpse_zone",
      owner: unit,
      pos: Cs(unit.pos),
      radius: MAGP.slowRadius,
      duration: dur,
    });
    sim.nav.addObstacle(obsId, unit.pos.x, unit.pos.y, 0.9, "magnet_corpse");
    unit.h._mgCorpse = {
      active: !0,
      targetId: target.id,
      obsId,
      zone,
      obsX: unit.pos.x,
      obsY: unit.pos.y,
      hasObs: !0,
      obsTick: 0,
    };
    ds(sim, "magnet_corpse_start", unit.pos, unit.team, { unitId: unit.id, targetId: target.id });
    ds(sim, "magnet_stick_throw", unit.pos, unit.team, { unitId: unit.id, from: Cs(unit.pos), to: Cs(target.pos) });
  },
  onSpawn(sim, unit) {
    unit.h._mgPullHeld = !1;
    mgClearCorpse(sim, unit);
  },
});

Oi("magnet", "s1", {
  lockTime: 0.08,
  cast(n) {
    const { sim: t, caster: e } = n,
      lv = n.level,
      outerR = n.val("outerRadius"),
      innerR = n.val("innerRadius"),
      dur = n.val("duration"),
      startAng = Math.atan2(n.dir.y, n.dir.x);
    mgStopSpin(t, e);
    // 较慢初角速度 0.65 + 角加速度 5.2 -> 起手厚重，顺时针旋转至 0.98s 时正好转过 180°（与地面警示圈转红同步）
    e.h._mgSpin = {
      active: !0,
      startTime: t.state.time,
      startAng,
      curAng: startAng,
      smoothAng: startAng,
      smoothSwept: 0,
      angVel0: 0.65,
      angVel: 0.65,
      angAcc: 5.2,
      swept: 0,
      innerR,
      outerR,
      lv,
      ringZone: null,
      hitNonHeroes: new Set(),
    };
    Wn(t, e, "magnet_s1_spin", {
      duration: dur,
      sourceId: e.id,
      key: "magnet_s1_spin",
      merge: "replace",
      onExpire(sim, unit) {
        mgStopSpin(sim, unit);
      },
      onRemove(sim, unit) {
        mgStopSpin(sim, unit);
      },
    });
  },
});

Oi("magnet", "s2", {
  aimSpeed: $a("magnet", "s2", "speed"),
  lockTime: 0.08,
  canCast(sim, unit) {
    return unit.h._mgSticks && unit.h._mgSticks.length > 0 ? "disabled" : null;
  },
  cast(n) {
    const { sim: t, caster: e } = n,
      lv = n.level,
      range = n.val("range"),
      speed = n.val("speed"),
      stickDur = n.val("stickDur"),
      hitDmg = n.val("hitDmg") + e.stats.ad * n.val("adRatio"),
      baseAng = Math.atan2(n.dir.y, n.dir.x),
      spread = 0.27;
    if (!e.h._mgSticks) e.h._mgSticks = [];
    // 磁力棒存在期间 2 技能暂不进入冷却，待全部收回或到期后再结算冷却
    e.h._mgS2CdMax = e.skills.s2.cdMax;
    e.h._mgS2RefundCount = 0;
    e.skills.s2.cd = 0;
    const org = { x: e.pos.x + n.dir.x * 0.9, y: e.pos.y + n.dir.y * 0.9 },
      expireAt = t.state.time + stickDur;
    for (const sign of [-1, 1]) {
      const ang = baseAng + sign * spread,
        dx = Math.cos(ang),
        dy = Math.sin(ang);
      const zone = Zo(t, {
        visual: "magnet_stick_zone",
        owner: e,
        pos: Cs(org),
        radius: 1.15,
        duration: stickDur,
      });
      const st = {
        id: mgStickSeq++,
        state: "flying",
        pos: Cs(org),
        dir: { x: dx, y: dy },
        speed,
        travelLeft: range,
        expireAt,
        maxDur: stickDur,
        lv,
        hitDmg,
        targetId: -1,
        zone,
      };
      e.h._mgSticks.push(st);
      ds(t, "magnet_stick_throw", org, e.team, {
        unitId: e.id,
        from: Cs(org),
        to: { x: org.x + dx * range, y: org.y + dy * range },
      });
    }
    mgSyncSticksOutBuff(t, e);
  },
});

Oi("magnet", "ult", {
  lockTime: 0.1,
  cast(n) {
    const { sim: t, caster: e } = n,
      untargetAt = n.val("untargetAt"),
      dur = n.val("duration"),
      rad = n.val("radius"),
      baseDmg = n.val("damage"),
      adRatio = n.val("adRatio"),
      critMult = n.val("critMult"),
      knockup = n.val("knockup"),
      victimKnockup = n.val("victimKnockup");
    mgStopSpin(t, e);
    e.h._mgPullHeld = !1;
    Ba(e, "magnet_s2_pull") && Va(t, e, "magnet_s2_pull");
    mgCancelUlt(t, e);
    Hl(e);

    const ultZone = Zo(t, {
      visual: "magnet_ult_zone",
      owner: e,
      pos: Cs(e.pos),
      radius: rad,
      duration: dur,
    });
    const u = {
      active: !0,
      startTime: t.state.time,
      untargetAt: t.state.time + untargetAt,
      landAt: t.state.time + dur,
      inSky: !1,
      radius: rad,
      baseDmg,
      adRatio,
      critMult,
      knockup,
      victimKnockup,
      zone: ultZone,
      victimIds: new Set(),
    };
    e.h._mgUlt = u;
    Wn(t, e, "magnet_ult", {
      duration: dur + 0.08,
      sourceId: e.id,
      key: "magnet_ult",
      merge: "replace",
    });
    ds(t, "magnet_ult_launch", e.pos, e.team, { unitId: e.id, radius: rad });
    mgCaptureStuckEnemies(t, e, u);
  },
});

// ══════════════════════════════════════════════════════════════════════════════
// 娃娃组装员 (doll) — 召唤师法师｜召唤发条木娃娃作战、拧发条超频、天线集火夹击、合体巨型木娃娃与二段自爆分裂
// ══════════════════════════════════════════════════════════════════════════════
const dlP = Se.doll.passive.values;

function dlLiveDolls(sim, owner, opts = {}) {
  const out = [];
  if (!owner || !owner.h) return out;
  const ids = owner.h._dlDolls;
  if (!ids) return out;
  for (let i = ids.length - 1; i >= 0; i--) {
    const u = sim.byId.get(ids[i]);
    if (!u || !u.alive || !u.summon || u.summon.ownerId !== owner.id) {
      ids.splice(i, 1);
      continue;
    }
    if (opts.onlySmall && u.summon.mega) continue;
    if (opts.onlyMega && !u.summon.mega) continue;
    out.push(u);
  }
  return out;
}

function dlGetMega(sim, owner) {
  if (!owner || !owner.h || !(owner.h._dlMegaId > 0)) return null;
  const u = sim.byId.get(owner.h._dlMegaId);
  if (u && u.alive && u.summon && u.summon.mega && u.summon.ownerId === owner.id) return u;
  owner.h._dlMegaId = -1;
  return null;
}

function dlDropScrap(sim, owner, pos) {
  if (!owner || owner.kind !== "hero") return;
  const dropPos = Cs(pos);
  sim.nav.nearestFree(dropPos.x, dropPos.y, 0.45, dropPos, 4);
  const pickupR = dlP.pickupRadius;
  let picked = !1;
  Zo(sim, {
    visual: "doll_scrap_zone",
    owner,
    pos: dropPos,
    radius: 1.25,
    duration: dlP.scrapLife,
    tickInterval: 0.12,
    firstTick: 0.08,
    onTick(s, z) {
      if (picked || !owner.alive) return;
      const d = Math.hypot(owner.pos.x - z.pos.x, owner.pos.y - z.pos.y);
      if (d <= pickupR) {
        picked = !0;
        owner.mana = Math.min(owner.stats.maxMana, owner.mana + owner.stats.maxMana * dlP.manaPct);
        tq(owner, "s1", dlP.cdRefund);
        tq(owner, "s2", dlP.cdRefund);
        ds(s, "doll_scrap_pickup", z.pos, owner.team, { unitId: owner.id, to: Cs(owner.pos) });
        Xk(s, z);
      }
    },
  });
}

function dlStartUltCd(owner) {
  if (!owner || !owner.skills || !owner.skills.ult) return;
  const u = owner.skills.ult;
  const cdMax = owner.h?._dlUltCdMax || u.cdMax || 38;
  u.cdMax = cdMax;
  if (u.cd <= 0.05) u.cd = cdMax;
  owner.h._dlUltCdMax = 0;
}

function dlDetonateMega(sim, mega) {
  const sm = mega.summon;
  if (!sm || sm.detonated) return;
  sm.detonated = !0;
  const owner = sim.byId.get(sm.ownerId);
  const pos = Cs(mega.pos);
  const ultDef = Se.doll.skills.ult;
  const lv = Math.max(1, sm.ultLv || (owner?.skills?.ult?.level || 1));
  const boomRad = Nh(ultDef, "boomRadius", lv);
  const boomBase = Nh(ultDef, "boomDmg", lv);
  const boomAp = Nh(ultDef, "boomApRatio", lv);
  const boomSlow = Nh(ultDef, "boomSlow", lv);
  const boomSlowDur = Nh(ultDef, "boomSlowDur", lv);
  const maxBonus = Nh(ultDef, "boomOverdriveMax", lv);
  const stacks = am(mega, "doll_mega_overdrive");
  const mult = 1 + Math.min(maxBonus, stacks * 0.06);
  const dmg = (boomBase + (owner ? owner.stats.ap : 0) * boomAp) * mult;

  if (owner) {
    owner.h._dlMegaId = -1;
    Ba(owner, "doll_mega_ready") && Va(sim, owner, "doll_mega_ready");
    dlStartUltCd(owner);
  }

  ds(sim, "doll_mega_boom", pos, mega.team, { unitId: owner ? owner.id : mega.id, radius: boomRad });
  const filter = ia(mega.team);
  for (const foe of Pr(sim, pos, boomRad, filter)) {
    if (owner) {
      zh(sim, owner, foe, dmg, "magic", "ult");
      foe.alive && tr(sim, foe, boomSlow, boomSlowDur, owner, "doll_mega_boom");
    } else {
      Bo(sim, mega, foe, dmg, "magic", "skill");
    }
  }

  // 爆裂后向四周散射出 2~3 只满状态全新小木娃娃
  if (owner && owner.alive) {
    const spawnN = sm.absorbed >= 3 ? 3 : 2;
    const baseAng = sim.rng.next() * Math.PI * 2;
    for (let k = 0; k < spawnN; k++) {
      const ang = baseAng + (k * Math.PI * 2) / spawnN;
      const sp = { x: pos.x + Math.cos(ang) * 2.1, y: pos.y + Math.sin(ang) * 2.1 };
      dlSpawnWooddoll(sim, owner, sp, { mega: !1, facing: ang });
    }
  }

  if (mega.alive) {
    sm.skipScrapOnDeath = !0;
    nj(sim, mega, null);
  }
}

function dlOnWooddollDeath(sim, u) {
  const sm = u.summon;
  if (!sm) return;
  const owner = sim.byId.get(sm.ownerId);
  if (sm.mega) {
    if (!sm.detonated) {
      dlDetonateMega(sim, u);
    } else if (owner) {
      owner.h._dlMegaId = -1;
      Ba(owner, "doll_mega_ready") && Va(sim, owner, "doll_mega_ready");
      dlStartUltCd(owner);
    }
  }
  if (owner && !sm.skipScrapOnDeath) {
    dlDropScrap(sim, owner, u.pos);
  }
}

function dlPickTarget(sim, u, owner) {
  const sm = u.summon;
  const now = sim.state.time;
  if (sm.focusTargetId >= 0 && now <= sm.focusUntil) {
    const f = sim.byId.get(sm.focusTargetId);
    if (f && f.alive && Ui(u, f) && Math.hypot(f.pos.x - u.pos.x, f.pos.y - u.pos.y) <= 13) return f;
  }
  if (owner && owner.alive && owner.targetId >= 0) {
    const ot = sim.byId.get(owner.targetId);
    if (ot && ot.alive && Ui(u, ot) && Math.hypot(ot.pos.x - u.pos.x, ot.pos.y - u.pos.y) <= 10.5) return ot;
  }
  const near = Pr(
    sim,
    u.pos,
    sm.mega ? 10.5 : 8.8,
    (v) =>
      Ui(u, v) &&
      (v.kind !== "monster" ||
        (v.mon &&
          v.mon.state !== 0 &&
          (v.targetId === u.id || (owner && v.targetId === owner.id) || (owner && Math.hypot(v.pos.x - owner.pos.x, v.pos.y - owner.pos.y) <= 9.2)))),
  );
  let best = null,
    bestScore = -1 / 0;
  for (let i = 0; i < near.length; i++) {
    const v = near[i];
    const d = Math.hypot(v.pos.x - u.pos.x, v.pos.y - u.pos.y);
    let score = -d;
    if (v.kind === "hero") {
      score += 8;
      if (Ba(v, "doll_antenna_lock")) score += 10;
      if (owner && v.targetId === owner.id) score += 5;
    } else if (v.kind === "minion") {
      score += 2;
    } else if (v.kind === "monster") {
      score += 3;
    }
    if (score > bestScore) {
      bestScore = score;
      best = v;
    }
  }
  return best;
}

function dlStepCharge(sim, u, dt) {
  const sm = u.summon;
  const ch = sm.chargeObj;
  if (!ch) return !1;
  const owner = sim.byId.get(sm.ownerId);
  if (ch.mode === "recall" && (!owner || !owner.alive)) {
    sm.charging = !1;
    sm.chargeObj = null;
    return !1;
  }
  const tx = ch.mode === "recall" ? owner.pos.x : ch.toX;
  const ty = ch.mode === "recall" ? owner.pos.y : ch.toY;
  const dx = tx - u.pos.x;
  const dy = ty - u.pos.y;
  const dist = Math.hypot(dx, dy);
  const step = Math.min(dist, ch.speed * dt);
  if (dist > 0.05) {
    const nx = dx / dist,
      ny = dy / dist;
    u.facing = Math.atan2(ny, nx);
    const moved = sim.nav.moveStraight(u.pos, nx, ny, step, u.rt.navR);
    u.rt.moved = !0;
    const hitR = sm.mega ? 1.85 : 1.15;
    const foes = Pr(sim, u.pos, hitR, ia(u.team, { structures: !1 }));
    for (let i = 0; i < foes.length; i++) {
      const f = foes[i];
      if (ch.hitSelf.has(f.id)) continue;
      ch.hitSelf.add(f.id);
      const prevCnt = ch.hitCounts.get(f.id) || 0;
      const nextCnt = prevCnt + (sm.mega ? 2 : 1);
      ch.hitCounts.set(f.id, nextCnt);
      const dmg = prevCnt === 0 ? ch.damage : ch.damage * ch.extraMult;
      if (owner) {
        zh(sim, owner, f, dmg, "magic", "s2");
        if (f.alive) {
          tr(sim, f, ch.slow, ch.slowDur, owner, "doll_s2");
          if (ch.mode === "recall") {
            const kdx = f.pos.x - owner.pos.x,
              kdy = f.pos.y - owner.pos.y,
              kl = Math.hypot(kdx, kdy) || 1;
            dW(sim, f, kdx / kl, kdy / kl, ch.knockback, 16);
          } else if (nextCnt >= 2 && !ch.stunnedIds.has(f.id)) {
            ch.stunnedIds.add(f.id);
            Gj(sim, f, ch.stun, owner);
            ds(sim, "doll_surround_stun", f.pos, u.team, { unitId: owner.id, targetId: f.id });
          }
        }
      }
      ds(sim, "doll_charge_hit", f.pos, u.team, { unitId: u.id, targetId: f.id });
    }
    ch.left -= Math.max(moved, step * 0.5);
    if (moved < step * 0.25 && dist > 1.2) ch.stuckT += dt;
    else ch.stuckT = 0;
  }
  const arrived = dist <= (ch.mode === "recall" ? 1.55 : 0.75) || ch.left <= 0 || ch.stuckT >= 0.22;
  if (arrived) {
    sm.charging = !1;
    sm.chargeObj = null;
    if (ch.mode === "recall" && owner && owner.alive) {
      // 护主冲回脚下时撞开贴脸敌人并给主人叠盾提速
      const closeFoes = Pr(sim, owner.pos, 2.7, ia(u.team, { structures: !1 }));
      for (let i = 0; i < closeFoes.length; i++) {
        const f = closeFoes[i];
        if (!ch.hitSelf.has(f.id)) {
          ch.hitSelf.add(f.id);
          const prevCnt = ch.hitCounts.get(f.id) || 0;
          ch.hitCounts.set(f.id, prevCnt + 1);
          zh(sim, owner, f, prevCnt === 0 ? ch.damage : ch.damage * ch.extraMult, "magic", "s2");
        }
        if (f.alive) {
          const kdx = f.pos.x - owner.pos.x,
            kdy = f.pos.y - owner.pos.y,
            kl = Math.hypot(kdx, kdy) || 1;
          dW(sim, f, kdx / kl, kdy / kl, ch.knockback, 16);
        }
      }
      const mult = sm.mega ? 1.5 : 1;
      Wn(sim, owner, "shield", { duration: ch.shieldDur, value: ch.shield * mult, sourceId: owner.id });
      Vj(sim, owner, ch.haste, ch.hasteDur, owner, "doll_s2_recall");
      ds(sim, "doll_recall_shield", owner.pos, owner.team, { unitId: owner.id });
    }
  }
  return !0;
}

function dlStepWooddoll(sim, u, dt) {
  const sm = u.summon;
  const now = sim.state.time;
  const owner = sim.byId.get(sm.ownerId);

  // 正在倒计时自爆（拧断发条）
  if (sm.detonateAt > 0) {
    Hl(u);
    if (now >= sm.detonateAt) dlDetonateMega(sim, u);
    return;
  }

  // 巨型木娃娃每秒叠一层发条过载
  if (sm.mega && now >= sm.overdriveTick) {
    sm.overdriveTick = now + 1.0;
    Wn(sim, u, "doll_mega_overdrive", {
      duration: Math.max(1.5, sm.expiresAt - now + 0.5),
      stacks: 1,
      maxStacks: 8,
      sourceId: sm.ownerId,
      key: "doll_overdrive",
    });
  }

  // 持续时间耗尽
  if (now >= sm.expiresAt) {
    if (sm.mega) dlDetonateMega(sim, u);
    else nj(sim, u, null);
    return;
  }

  // 主人死亡且小木娃娃离得太远时照常打完残余发条，或继续守当前位置
  $m(sim, u, dt);
  if (u.rt.dash) {
    py(sim, u, dt);
    return;
  }
  if (u.rt.stunned || now < u.rt.lockUntil) return;

  if (sm.chargeObj) {
    dlStepCharge(sim, u, dt);
    return;
  }

  // 距主人太远时自动瞬步拉回身边（避免卡死在另一条路）
  if (owner && owner.alive) {
    const od = Math.hypot(owner.pos.x - u.pos.x, owner.pos.y - u.pos.y);
    if (od > 24) {
      const ang = (u.id * 2.1) % (Math.PI * 2);
      hy(sim, u, owner.pos.x + Math.cos(ang) * 2.2, owner.pos.y + Math.sin(ang) * 2.2);
      return;
    }
  }

  const tgt = dlPickTarget(sim, u, owner);
  if (tgt) {
    u.targetId = tgt.id;
    Gm(sim, u, tgt, dt, !0);
    return;
  }

  u.targetId = -1;
  if (owner && owner.alive) {
    const idx = owner.h?._dlDolls ? Math.max(0, owner.h._dlDolls.indexOf(u.id)) : 0;
    const ang = owner.facing + Math.PI * 0.72 + idx * 1.15;
    const gx = owner.pos.x + Math.cos(ang) * (sm.mega ? 2.7 : 2.3);
    const gyPos = owner.pos.y + Math.sin(ang) * (sm.mega ? 2.7 : 2.3);
    if (Math.hypot(gx - u.pos.x, gyPos - u.pos.y) > 1.25 && !u.rt.rooted) {
      dy(sim, u, gx, gyPos, dt);
    } else {
      Hl(u);
    }
  }
}

function dlSpawnWooddoll(sim, owner, rawPos, opts = {}) {
  const pos = Cs(rawPos);
  const mega = !!opts.mega;
  const absorbed = Math.max(1, opts.absorbed || 1);
  const ultLv = Math.max(1, opts.ultLv || owner.skills?.ult?.level || 1);
  const navR = mega ? 0.92 : 0.56;
  sim.nav.nearestFree(pos.x, pos.y, navR, pos, 6);

  if (!owner.h._dlDolls) owner.h._dlDolls = [];
  if (!mega) {
    const smalls = dlLiveDolls(sim, owner, { onlySmall: !0 });
    while (smalls.length >= dlP.maxDolls) {
      const oldest = smalls.shift();
      if (oldest && oldest.alive) {
        const s1Lv = Math.max(1, owner.skills?.s1?.level || 1);
        const s1Def = Se.doll.skills.s1;
        const popDmg = Nh(s1Def, "damage", s1Lv) + owner.stats.ap * Nh(s1Def, "apRatio", s1Lv);
        ds(sim, "doll_assemble", oldest.pos, owner.team, { unitId: owner.id, radius: 2.1 });
        for (const f of Pr(sim, oldest.pos, 2.1, ia(owner.team))) {
          zh(sim, owner, f, popDmg, "magic", "s1");
        }
        nj(sim, oldest, null);
      }
    }
  }

  let maxHp, ad, armor, mr, attackSpeed, attackRange, moveSpeed, life, scale, cleaveRadius, bounty;
  if (mega) {
    const ultDef = Se.doll.skills.ult;
    const extra = absorbed - 1;
    const hpMult = 1 + extra * Nh(ultDef, "perDollHpPct", ultLv);
    const dmgMult = 1 + extra * Nh(ultDef, "perDollDmgPct", ultLv);
    maxHp = (Nh(ultDef, "megaHp", ultLv) + owner.stats.ap * Nh(ultDef, "megaHpApRatio", ultLv)) * hpMult;
    ad = (Nh(ultDef, "megaDmg", ultLv) + owner.stats.ap * Nh(ultDef, "megaDmgApRatio", ultLv)) * dmgMult;
    armor = 58 + owner.level * 5;
    mr = 54 + owner.level * 4;
    attackSpeed = 0.88;
    attackRange = 2.45;
    moveSpeed = 5.15;
    life = Nh(ultDef, "megaDur", ultLv);
    scale = 1.65 + extra * 0.24;
    cleaveRadius = 2.9;
    bounty = 45;
  } else {
    maxHp = dlP.dollBaseHp + dlP.dollHpPerLv * (owner.level - 1) + owner.stats.ap * dlP.dollHpApRatio;
    ad = dlP.dollBaseDmg + dlP.dollDmgPerLv * (owner.level - 1) + owner.stats.ap * dlP.dollDmgApRatio;
    armor = 26 + owner.level * 3;
    mr = 26 + owner.level * 2.5;
    attackSpeed = 0.96;
    attackRange = 1.9;
    moveSpeed = 5.2;
    life = dlP.life;
    scale = 0.74;
    cleaveRadius = 0;
    bounty = 15;
  }

  const u = createSummonUnit(sim, owner, pos, {
    minionType: mega ? "wooddoll_mega" : "wooddoll",
    radius: navR,
    weight: mega ? 3.2 : 1.15,
    maxHp,
    ad,
    armor,
    mr,
    attackSpeed,
    attackRange,
    moveSpeed,
    facing: opts.facing ?? owner.facing,
    dtype: "magic",
    vsStructure: mega ? 0.85 : 0.72,
    summon: {
      ownerId: owner.id,
      modelId: "wooddoll",
      mega,
      absorbed,
      scale,
      maxLife: life,
      expiresAt: sim.state.time + life,
      bounty,
      cleaveRadius,
      charging: !1,
      chargeObj: null,
      focusTargetId: -1,
      focusUntil: 0,
      detonateAt: 0,
      detonated: !1,
      skipScrapOnDeath: !1,
      overdriveTick: sim.state.time + 1.0,
      ultLv,
      step: dlStepWooddoll,
      onDeath: dlOnWooddollDeath,
    },
  });

  sim.addUnit(u);
  owner.h._dlDolls.push(u.id);
  if (mega) owner.h._dlMegaId = u.id;
  return u;
}

tu("doll", {
  onSpawn(sim, owner) {
    owner.h._dlDolls = [];
    owner.h._dlMegaId = -1;
    owner.h._dlUltCdMax = 0;
    owner.h._dlFusingUntil = 0;
    Ba(owner, "doll_mega_ready") && Va(sim, owner, "doll_mega_ready");
  },
  onTick(sim, owner) {
    dlLiveDolls(sim, owner);
    const mega = dlGetMega(sim, owner);
    if (!mega && sim.state.time > (owner.h._dlFusingUntil || 0) && Ba(owner, "doll_mega_ready")) {
      Va(sim, owner, "doll_mega_ready");
      dlStartUltCd(owner);
    }
  },
});

Oi("doll", "s1", {
  aimLead: 0.2,
  cast(n) {
    const { sim: t, caster: e } = n;
    const pos = Cs(n.targetPos);
    const windupR = n.val("windupRadius");
    const dolls = dlLiveDolls(t, e);
    const nearby = dolls.filter((d) => Math.hypot(d.pos.x - pos.x, d.pos.y - pos.y) <= windupR + d.radius * 0.5);

    if (nearby.length > 0) {
      // 拧紧发条：范围内所有木娃娃回血、补满发条、进入超频并朝最近敌人头槌猛扑
      const healPct = n.val("healPct");
      const ocDur = n.val("overclockDur");
      const bonkDmg = oa(n, "bonkDmg", { ap: "bonkApRatio" });
      const slow = n.val("slow");
      const slowDur = n.val("slowDur");
      const filter = ia(e.team, { structures: !1 });
      ds(t, "doll_windup", pos, e.team, { unitId: e.id, radius: windupR, from: Cs(e.pos) });
      for (const d of nearby) {
        if (!d.alive) continue;
        xS(t, e, d, d.stats.maxHp * healPct, !0);
        d.summon.expiresAt = t.state.time + d.summon.maxLife;
        Wn(t, d, "doll_overclock", { duration: ocDur, sourceId: e.id, key: "doll_overclock", merge: "replace" });
        const foes = Pr(t, d.pos, 4.8, filter);
        let best = null,
          bestD = 1 / 0;
        for (const f of foes) {
          const dist = Math.hypot(f.pos.x - d.pos.x, f.pos.y - d.pos.y);
          const score = f.kind === "hero" ? dist - 1.5 : dist;
          if (score < bestD) {
            bestD = score;
            best = f;
          }
        }
        if (best) {
          const dx = best.pos.x - d.pos.x,
            dyPos = best.pos.y - d.pos.y,
            dl = Math.hypot(dx, dyPos) || 1;
          d.facing = Math.atan2(dyPos, dx);
          const stepDist = Math.max(0, dl - (d.radius + best.radius + 0.35));
          if (stepDist > 0.2) {
            sim_moveDollLunge(t, d, dx / dl, dyPos / dl, Math.min(3.4, stepDist));
          }
          zh(t, e, best, bonkDmg, "magic", "s1");
          best.alive && tr(t, best, slow, slowDur, e, "doll_s1_bonk");
          ds(t, "doll_charge_hit", best.pos, e.team, { unitId: d.id, targetId: best.id });
          d.summon.focusTargetId = best.id;
          d.summon.focusUntil = t.state.time + 3.0;
        }
      }
      return;
    }

    // 现拼一个：抛出一包木料零件呈抛物线飞往目标点，落地砸伤并拼出满发条小木娃娃
    const dmg = oa(n, "damage", { ap: "apRatio" });
    const rad = n.val("radius");
    const dx = pos.x - e.pos.x,
      dyPos = pos.y - e.pos.y,
      dist = Math.hypot(dx, dyPos);
    const flyT = dist < 0.8 ? 0.18 : Math.max(0.2, Math.min(0.46, dist / 20));
    const flyRange = Math.max(0.45, dist);
    const dir = dist > 1e-4 ? { x: dx / dist, y: dyPos / dist } : { x: Math.cos(e.facing), y: Math.sin(e.facing) };
    Zo(t, { visual: "telegraph", owner: e, pos, radius: rad, duration: flyT });
    my(t, {
      owner: e,
      visual: "doll_s1_pack",
      from: Cs(e.pos),
      dir,
      speed: flyRange / flyT,
      range: flyRange,
      radius: 0.35,
      filter: () => !1,
      onEnd(s) {
        if (!e.alive) return;
        ds(s, "doll_assemble", pos, e.team, { unitId: e.id, radius: rad });
        for (const f of Pr(s, pos, rad, ia(e.team))) {
          zh(s, e, f, dmg, "magic", "s1");
        }
        dlSpawnWooddoll(s, e, pos, { mega: !1 });
      },
    });
  },
});

function sim_moveDollLunge(sim, u, dx, dyPos, dist) {
  sim.nav.moveStraight(u.pos, dx, dyPos, dist, u.rt.navR);
  u.rt.moved = !0;
}

Oi("doll", "s2", {
  cast(n) {
    const { sim: t, caster: e } = n;
    const pos = Cs(n.targetPos);
    const selfR = n.val("selfRadius");
    const rad = n.val("radius");
    const dmg = oa(n, "damage", { ap: "apRatio" });
    const extraMult = n.val("extraHitMult");
    const slow = n.val("slow");
    const slowDur = n.val("slowDur");
    const stun = n.val("stun");
    const shield = oa(n, "shield", { ap: "shieldApRatio" });
    const shieldDur = n.val("shieldDur");
    const haste = n.val("haste");
    const hasteDur = n.val("hasteDur");
    const knockback = n.val("knockback");
    const chargeSpeed = n.val("chargeSpeed");
    const distToSelf = Math.hypot(pos.x - e.pos.x, pos.y - e.pos.y);
    const isRecall = distToSelf <= selfR;
    const dolls = dlLiveDolls(t, e);

    ds(t, "doll_antenna_pulse", isRecall ? e.pos : pos, e.team, { unitId: e.id, radius: isRecall ? selfR : rad });

    if (dolls.length === 0) {
      // 场上暂无木娃娃时发出一圈微弱天线脉冲，避免完全空按
      if (isRecall) {
        Wn(t, e, "shield", { duration: shieldDur, value: shield * 0.65, sourceId: e.id });
        Vj(t, e, haste * 0.7, hasteDur, e, "doll_s2_recall");
        ds(t, "doll_recall_shield", e.pos, e.team, { unitId: e.id });
      } else {
        for (const f of Pr(t, pos, rad * 0.85, ia(e.team))) {
          zh(t, e, f, dmg * 0.65, "magic", "s2");
          f.alive && tr(t, f, slow, slowDur, e, "doll_s2");
        }
      }
      return;
    }

    // 锁定目标区域内最靠近中心的敌方英雄
    let focusHero = null;
    if (!isRecall) {
      let bestD = 1 / 0;
      for (const f of Pr(t, pos, rad + 1.2, ia(e.team, { heroesOnly: !0 }))) {
        const fd = Math.hypot(f.pos.x - pos.x, f.pos.y - pos.y);
        if (fd < bestD) {
          bestD = fd;
          focusHero = f;
        }
      }
      if (focusHero) {
        Wn(t, focusHero, "doll_antenna_lock", { duration: 3.5, sourceId: e.id, key: "doll_antenna_lock", merge: "replace" });
      }
    }

    const sharedHitCounts = new Map();
    const sharedStunned = new Set();
    for (let i = 0; i < dolls.length; i++) {
      const d = dolls[i];
      if (!d.alive) continue;
      iu(t, d, "interrupted");
      Hl(d);
      const aimX = isRecall ? e.pos.x : focusHero ? focusHero.pos.x : pos.x;
      const aimY = isRecall ? e.pos.y : focusHero ? focusHero.pos.y : pos.y;
      const dist = Math.hypot(aimX - d.pos.x, aimY - d.pos.y);
      d.summon.charging = !0;
      d.summon.chargeObj = {
        mode: isRecall ? "recall" : "attack",
        toX: aimX,
        toY: aimY,
        speed: chargeSpeed,
        left: Math.min(18, dist + 2.2),
        stuckT: 0,
        damage: dmg,
        extraMult,
        slow,
        slowDur,
        stun,
        shield,
        shieldDur,
        haste,
        hasteDur,
        knockback,
        hitSelf: new Set(),
        hitCounts: sharedHitCounts,
        stunnedIds: sharedStunned,
      };
      if (focusHero) {
        d.summon.focusTargetId = focusHero.id;
        d.summon.focusUntil = t.state.time + 4.0;
      }
    }
  },
});

Oi("doll", "ult", {
  aimLead: 0.25,
  cast(n) {
    const { sim: t, caster: e } = n;
    // 二段【拧断发条】：巨型木娃娃存活时立刻不耗蓝引爆
    if (n.isRecast || Ba(e, "doll_mega_ready")) {
      const mega = dlGetMega(t, e);
      Va(t, e, "doll_mega_ready");
      dlStartUltCd(e);
      if (mega && mega.alive && !mega.summon.detonated) {
        mega.summon.detonateAt = t.state.time + 0.3;
        ds(t, "doll_windup", mega.pos, e.team, { unitId: e.id, radius: 3.4 });
      }
      return;
    }

    // 一段【合体大娃娃】：暂挂冷却，待巨型木娃娃引爆或死亡后再进入冷却
    const prevMega = dlGetMega(t, e);
    if (prevMega && prevMega.alive) dlDetonateMega(t, prevMega);

    const pos = Cs(n.targetPos);
    const rad = n.val("radius");
    const slamDmg = oa(n, "slamDmg", { ap: "slamApRatio" });
    const knockup = n.val("knockup");
    const megaDur = n.val("megaDur");
    const lv = n.level;

    e.h._dlUltCdMax = e.skills.ult.cdMax;
    e.h._dlFusingUntil = t.state.time + 0.36;
    e.skills.ult.cd = 0;

    // 吸收场上所有小木娃娃（不掉落废零件）
    const smalls = dlLiveDolls(t, e, { onlySmall: !0 });
    const absorbed = Math.max(1, smalls.length);
    for (const s of smalls) {
      ds(t, "doll_mega_fuse", pos, e.team, { unitId: e.id, from: Cs(s.pos), to: Cs(pos), radius: rad });
      s.summon.skipScrapOnDeath = !0;
      nj(t, s, null);
    }
    if (smalls.length === 0) {
      ds(t, "doll_mega_fuse", pos, e.team, { unitId: e.id, from: Cs(e.pos), to: Cs(pos), radius: rad });
    }

    Zo(t, { visual: "doll_fuse_zone", owner: e, pos, radius: rad, duration: 0.34 });
    Wn(t, e, "doll_mega_ready", { duration: megaDur + 0.65, sourceId: e.id, key: "doll_mega_ready", merge: "replace" });

    Kj(t, 0.3, () => {
      if (!e.alive) {
        Ba(e, "doll_mega_ready") && Va(t, e, "doll_mega_ready");
        dlStartUltCd(e);
        return;
      }
      ds(t, "doll_assemble", pos, e.team, { unitId: e.id, radius: rad });
      for (const f of Pr(t, pos, rad, ia(e.team))) {
        zh(t, e, f, slamDmg, "magic", "ult");
        f.alive && yS(t, f, knockup, e);
      }
      dlSpawnWooddoll(t, e, pos, { mega: !0, absorbed, ultLv: lv });
    });
  },
});

// ============================================================
// 暴走骷髅 (skeleton) — 轻装复活刺客，四段血条 / 四种残躯 / 三技能闭环
// ============================================================
const skP = Se.skeleton.passive.values;
const skS1 = Se.skeleton.skills.s1.values;
const skS2 = Se.skeleton.skills.s2.values;
const skUlt = Se.skeleton.skills.ult.values;

function skRemnantLife(hero) {
  const frac = Math.min(1, Math.max(0, ((hero.level || 1) - 1) / 14));
  return skP.lifeMin + (skP.lifeMax - skP.lifeMin) * frac;
}

function skCaps(hero) {
  const maxHp = hero.stats?.maxHp || Se.skeleton.base.hp;
  const bonus = Math.min(skP.headBonusMax, skP.headBonusBase + Math.max(0, (hero.level || 1) - 1) * skP.headBonusPerLv);
  const cap = Math.max(1, (maxHp - bonus) * 0.25);
  return { cap, headCap: cap + bonus };
}

function skEnsure(hero) {
  const { cap, headCap } = skCaps(hero);
  if (!hero.skel) {
    hero.skel = { head: headCap, body: cap, arm: cap, leg: cap, cap, headCap, state: 0 };
  } else {
    hero.skel.cap = cap;
    hero.skel.headCap = headCap;
  }
  if (!hero.h._skRemnants) {
    hero.h._skRemnants = { arm: [], leg: [], body: [], head: [] };
  }
  return hero.skel;
}

function skLiveRemnants(sim, hero, part = null) {
  const map = hero.h._skRemnants;
  if (!map) return [];
  const parts = part ? [part] : ["arm", "leg", "body", "head"];
  const out = [];
  for (const pk of parts) {
    const arr = map[pk];
    if (!arr) continue;
    const kept = [];
    for (let i = 0; i < arr.length; i++) {
      const u = sim.byId.get(arr[i]);
      if (u && u.alive && u.summon && u.summon.skelPart === pk) {
        kept.push(arr[i]);
        out.push(u);
      }
    }
    map[pk] = kept;
  }
  return out;
}

function skComputeVisualState(sk) {
  const hasBody = sk.body > 0,
    hasArm = sk.arm > 0,
    hasLeg = sk.leg > 0;
  if (!hasBody) return 4; // 胸腔没了必只剩头
  if (!hasArm && !hasLeg) return 3; // 断手断腿有身子
  if (!hasArm) return 1; // 只断一只手
  if (!hasLeg) return 2; // 只断一条腿
  return 0; // 健全
}

function skSyncState(sim, hero) {
  const sk = skEnsure(hero);
  const hasBody = sk.body > 0,
    hasArm = sk.arm > 0,
    hasLeg = sk.leg > 0,
    hasArmBuff = Ba(hero, "skeleton_arm_buff");
  const headOnly = !hasBody;
  const prevState = sk.state;
  sk.state = skComputeVisualState(sk);

  let changed = prevState !== sk.state;
  const setFlagBuff = (id, want) => {
    const has = Ba(hero, id);
    if (want && !has) {
      Wn(sim, hero, id, { duration: 1 / 0, sourceId: hero.id, key: id, merge: "replace" });
      changed = !0;
    } else if (!want && has) {
      Va(sim, hero, id);
      changed = !0;
    }
  };
  setFlagBuff("skeleton_head_roll", headOnly);
  setFlagBuff("skeleton_no_arm", !headOnly && !hasArm && !hasArmBuff);
  setFlagBuff("skeleton_no_leg", !headOnly && !hasLeg);
  // 只剩脑袋形态：普通攻击切换为远程追踪火球，重新拼回胸腔则切回近战
  if (hero.rt && hero.rt.atk) {
    const wantVis = headOnly ? "skeleton_head_fireball" : null;
    if (hero.rt.atk.visual !== wantVis) {
      hero.rt.atk.visual = wantVis;
      hero.rt.atk.projSpeed = headOnly ? skUlt.fireSpeed : 0;
      hero.rt.atk.dtype = headOnly ? "magic" : "physical";
    }
  }
  if (changed && hero.alive) _o(sim, hero);
}

function skStartS1Cd(hero, regrow = !1) {
  const sk = hero.skills.s1;
  const lv = Math.max(1, sk.level || 1);
  const baseCd = regrow ? Nh(Se.skeleton.skills.s1, "regrowCd", lv) : Se.skeleton.skills.s1.cooldown[lv - 1];
  sk.cdMax = baseCd * (1 - hero.stats.cdr);
  sk.cd = sk.cdMax;
}

function skPickupRemnant(sim, owner, rem) {
  if (!rem || !rem.alive || !owner || !owner.alive || !rem.summon) return !1;
  // 所有残躯落地后至少 1.5 秒才能被捡起，防误拾也防无限秒捡不死
  if (sim.state.time < (rem.summon.bornAt || 0) + skP.pickupDelay) return !1;
  const part = rem.summon.skelPart;
  const sk = skEnsure(owner);
  if (part === "head") {
    rem.summon.pickedUp = !0;
    nj(sim, rem, null);
    Wn(sim, owner, "skeleton_invuln", {
      duration: skUlt.invulnDur,
      sourceId: owner.id,
      key: "skeleton_invuln",
      merge: "replace",
    });
    ds(sim, "skeleton_invuln_burst", owner.pos, owner.team, { unitId: owner.id, radius: 2.2 });
    return !0;
  }
  // 没胸腔时不能直接装手脚；拎着拆下来的手臂时不吞地上的手臂残躯
  if ((part === "arm" || part === "leg") && sk.body <= 0) return !1;
  if (part === "arm" && Ba(owner, "skeleton_arm_buff")) return !1;
  if (sk[part] > 0) return !1;
  const remHp = Math.max(1, rem.hp);
  const remShield = Math.max(0, rem.shield || 0);
  rem.summon.pickedUp = !0;
  nj(sim, rem, null);

  const cap = sk.cap;
  const toPart = Math.min(cap, remHp);
  const overflowHp = Math.max(0, remHp - cap);
  sk[part] = toPart;
  owner.hp = sk.head + sk.body + sk.arm + sk.leg;
  toPart >= 1 && sim.emit({ type: "heal", targetId: owner.id, amount: toPart, pos: Cs(owner.pos) });

  const totalShield = remShield + overflowHp;
  if (totalShield > 1) {
    Wn(sim, owner, "shield", {
      duration: skP.overflowShieldDur,
      value: totalShield,
      sourceId: owner.id,
      key: "skeleton_bone_shield",
      merge: "replace",
    });
    Wn(sim, owner, "skeleton_bone_shield", {
      duration: skP.overflowShieldDur,
      sourceId: owner.id,
      key: "skeleton_bone_shield",
      merge: "replace",
    });
  }
  ds(sim, "skeleton_pickup", owner.pos, owner.team, { unitId: owner.id, from: Cs(rem.pos) });
  skSyncState(sim, owner);
  return !0;
}

function skStepRemnant(sim, u, dt) {
  const sm = u.summon;
  const now = sim.state.time;
  if (now >= sm.expiresAt) {
    nj(sim, u, null);
    return;
  }
  // 必须推进攻击前摇与攻速冷却，否则断臂起手第一下就会卡死不动
  $m(sim, u, dt);

  const owner = sim.byId.get(sm.ownerId);
  const part = sm.skelPart;

  if (part === "leg") {
    u.rt.untargetable = !0;
  }

  // 走近自动捡起（所有残躯落地后至少 1.5 秒才能被捡起）
  if (owner && owner.alive && !owner.rt.dash && now >= (sm.bornAt || 0) + skP.pickupDelay) {
    const canPick =
      part === "head" ||
      (owner.skel &&
        owner.skel[part] <= 0 &&
        (part === "body" || owner.skel.body > 0) &&
        !(part === "arm" && Ba(owner, "skeleton_arm_buff")));
    if (canPick) {
      const distToOwner = Math.hypot(owner.pos.x - u.pos.x, owner.pos.y - u.pos.y);
      if (distToOwner <= skP.pickupRadius) {
        if (skPickupRemnant(sim, owner, u)) return;
      }
    }
  }

  if (u.rt.stunned) return;

  if (part === "arm") {
    // 断臂残躯：原地高频猛抽并大范围横扫，脆但输出堪比本体拆手狂挥
    const foes = Pr(sim, u.pos, skP.armRange + 0.8, ia(u.team, { structures: !0 }));
    let best = null,
      bestScore = 1 / 0;
    for (let i = 0; i < foes.length; i++) {
      const f = foes[i];
      if (!f.visible[u.team]) continue;
      const d = Math.hypot(f.pos.x - u.pos.x, f.pos.y - u.pos.y) - f.radius;
      if (d > skP.armRange) continue;
      const score = f.kind === "hero" ? d - 2.4 : d;
      if (score < bestScore) {
        bestScore = score;
        best = f;
      }
    }
    if (best) {
      u.targetId = best.id;
      Gm(sim, u, best, dt, !1);
    } else {
      u.targetId = -1;
    }
    return;
  }

  if (part === "leg") {
    // 断腿残躯：无法选中，一直蹦跳跟随附近最近的敌人（优先敌方英雄）
    const foes = Pr(sim, u.pos, 15.0, ia(u.team, { structures: !1 }));
    let best = null,
      bestScore = 1 / 0;
    for (let i = 0; i < foes.length; i++) {
      const f = foes[i];
      if (!f.visible[u.team]) continue;
      const d = Math.hypot(f.pos.x - u.pos.x, f.pos.y - u.pos.y);
      const score = f.kind === "hero" ? d * 0.72 : d + 3.0;
      if (score < bestScore) {
        bestScore = score;
        best = f;
      }
    }
    if (best) {
      const d = Math.hypot(best.pos.x - u.pos.x, best.pos.y - u.pos.y);
      if (d > best.radius + 0.85) {
        dy(sim, u, best.pos.x, best.pos.y, dt);
      } else {
        u.facing = Math.atan2(best.pos.y - u.pos.y, best.pos.x - u.pos.x);
      }
    }
    return;
  }

  if (part === "body") {
    // 胸腔残躯：原地持续回血叠盾，同时给周围范围内的本体持续回血
    if (now >= (sm.mendAt || 0)) {
      sm.mendAt = now + 0.5;
      const healAmt = u.stats.maxHp * skP.bodyHealPct * 0.5;
      if (u.hp < u.stats.maxHp) gy(sim, u, u, healAmt, !0);
      const shieldCap = u.stats.maxHp * skP.bodyShieldCapPct;
      const curBf = Dh(u, "shield", "skel_body_self");
      const nextShield = Math.min(shieldCap, (curBf ? curBf.value : 0) + u.stats.maxHp * skP.bodyShieldPct * 0.5);
      Wn(sim, u, "shield", {
        duration: 12,
        value: nextShield,
        sourceId: u.id,
        key: "skel_body_self",
        merge: "replace",
      });
      let healedOwner = !1;
      if (owner && owner.alive) {
        const dOwner = Math.hypot(owner.pos.x - u.pos.x, owner.pos.y - u.pos.y);
        if (dOwner <= skP.bodyHealRange) {
          const got = gy(sim, u, owner, owner.stats.maxHp * skP.bodyOwnerHealPct * 0.5);
          if (got > 0.5) healedOwner = !0;
        }
      }
      if (now >= (sm.fxAt || 0)) {
        sm.fxAt = now + (healedOwner ? 0.9 : 1.4);
        ds(sim, "skeleton_body_mend", u.pos, u.team, {
          unitId: u.id,
          radius: 1.2,
          to: healedOwner && owner ? Cs(owner.pos) : null,
        });
      }
    }
    return;
  }

  if (part === "head") {
    // 头残躯：英雄单位分身，原地持续朝附近敌人发射追踪火球
    if (now >= (sm.fxAt || 0)) {
      sm.fxAt = now + 1.6;
      ds(sim, "skeleton_head_beacon", u.pos, u.team, { unitId: u.id, radius: 1.25 });
    }
    const foes = Pr(sim, u.pos, skUlt.fireRange, ia(u.team, { structures: !0 }));
    let best = null,
      bestScore = 1 / 0;
    for (let i = 0; i < foes.length; i++) {
      const f = foes[i];
      if (!f.visible[u.team]) continue;
      const d = Math.hypot(f.pos.x - u.pos.x, f.pos.y - u.pos.y);
      const score = f.kind === "hero" ? d - 4.0 : d;
      if (score < bestScore) {
        bestScore = score;
        best = f;
      }
    }
    if (best) {
      u.facing = Math.atan2(best.pos.y - u.pos.y, best.pos.x - u.pos.x);
      if (now >= (sm.fireAt || 0)) {
        sm.fireAt = now + skUlt.fireInterval;
        const lv = owner ? owner.level : 1;
        const ad = owner ? owner.stats.ad : 160;
        const ap = owner ? owner.stats.ap : 0;
        const dmg = skUlt.fireBaseDmg + skUlt.fireDmgPerLv * lv + ad * skUlt.fireAdRatio + ap * skUlt.fireApRatio;
        FW(sim, {
          visual: "skeleton_head_fireball",
          owner: u,
          from: Cs(u.pos),
          target: best,
          speed: skUlt.fireSpeed,
          radius: 0.34,
          onHit(s, proj, tgt) {
            if (!tgt || !tgt.alive) return;
            const src = owner || u;
            zh(s, src, tgt, dmg, "magic", "ult");
            ds(s, "skeleton_fireball_hit", tgt.pos, u.team, { unitId: u.id, targetId: tgt.id, radius: 1.35 });
          },
        });
      }
    }
  }
}

function skOnRemnantDeath(sim, u) {
  const sm = u.summon;
  if (!sm) return;
  if (!sm.pickedUp) {
    ds(sim, "skeleton_limb_break", u.pos, u.team, { unitId: u.id });
  }
  const owner = sim.byId.get(sm.ownerId);
  if (owner && owner.h && owner.h._skRemnants && owner.h._skRemnants[sm.skelPart]) {
    owner.h._skRemnants[sm.skelPart] = owner.h._skRemnants[sm.skelPart].filter((id) => id !== u.id);
  }
}

function skSpawnRemnant(sim, owner, part, pos) {
  skEnsure(owner);
  const existing = skLiveRemnants(sim, owner, part);
  while (existing.length >= skP.maxPerPart) {
    const oldest = existing.shift();
    if (oldest && oldest.alive) {
      nj(sim, oldest, null);
    }
  }

  const life = skRemnantLife(owner);
  const hpPct = part === "arm" ? skP.armRemHpPct : skP.remHpPct;
  const maxHp = Math.max(120, Math.round(owner.stats.maxHp * hpPct));
  const ad = part === "arm" ? skP.armBaseDmg + skP.armDmgPerLv * owner.level + owner.stats.ad * skP.armAdRatio : 0;
  const navR = part === "body" ? 0.56 : part === "head" ? 0.52 : 0.46;
  const clamped = { x: pos.x, y: pos.y };
  sim.nav.nearestFree(clamped.x, clamped.y, navR, clamped, 6);

  const u = createSummonUnit(sim, owner, clamped, {
    minionType: `skel_${part}`,
    radius: navR,
    weight: part === "leg" ? 0.4 : 1.4,
    maxHp,
    ad,
    armor: part === "arm" ? Math.max(16, owner.stats.armor * 0.42) : Math.max(24, owner.stats.armor * 0.65),
    mr: part === "arm" ? Math.max(16, owner.stats.mr * 0.42) : Math.max(24, owner.stats.mr * 0.65),
    windup: part === "arm" ? 0.22 : 0.3,
    attackSpeed: part === "arm" ? 1 / skP.armInterval : 0.1,
    attackRange: part === "arm" ? skP.armRange : 0,
    moveSpeed: part === "leg" ? skP.legSpeed : 0,
    facing: owner.facing,
    dtype: "physical",
    vsStructure: 1.0,
    summon: {
      ownerId: owner.id,
      modelId: "skeleton",
      skelPart: part,
      scale: 0.96,
      maxLife: life,
      bornAt: sim.state.time,
      expiresAt: sim.state.time + life,
      mendAt: sim.state.time + 0.5,
      fxAt: sim.state.time + 0.6,
      fireAt: sim.state.time + 0.45,
      cleaveRadius: part === "arm" ? skP.armCleaveRadius : 0,
      cleaveMult: 0.85,
      vsNonHero: part === "arm" ? skP.armNonHeroMult : 1,
      onHit:
        part === "arm"
          ? (s, remU, tgt) => {
              const dx = tgt.pos.x - remU.pos.x,
                dy0 = tgt.pos.y - remU.pos.y,
                dl = Math.hypot(dx, dy0) || 1;
              ds(s, "skeleton_arm_cleave", remU.pos, remU.team, {
                unitId: remU.id,
                radius: 2.55,
                dir: { x: dx / dl, y: dy0 / dl },
              });
            }
          : null,
      bounty: part === "head" ? 35 : 15,
      pickedUp: !1,
      step: skStepRemnant,
      onDeath: skOnRemnantDeath,
    },
  });

  if (part === "head") {
    u.isHeroClone = !0;
  }
  if (part === "leg") {
    u.rt.untargetable = !0;
    Wn(sim, u, "untargetable", { duration: life + 2, sourceId: owner.id, key: "skel_leg_untargetable" });
  }

  sim.addUnit(u);
  owner.h._skRemnants[part].push(u.id);
  ds(sim, "skeleton_remnant_land", clamped, owner.team, { unitId: u.id, radius: 1.2 });
  return u;
}

function skDropLimb(sim, owner, part) {
  const angle = sim.rng.next() * Math.PI * 2;
  const dist = 2.2 + sim.rng.next() * 1.9;
  const rawX = owner.pos.x + Math.cos(angle) * dist;
  const rawY = owner.pos.y + Math.sin(angle) * dist;
  const land = { x: rawX, y: rawY };
  sim.nav.nearestFree(land.x, land.y, 0.55, land, 6);
  const dx = land.x - owner.pos.x,
    dyPos = land.y - owner.pos.y,
    d = Math.hypot(dx, dyPos);
  const flyT = skP.dropFlight; // 精确 1 秒落地
  const dir = d > 1e-4 ? { x: dx / d, y: dyPos / d } : { x: Math.cos(owner.facing), y: Math.sin(owner.facing) };
  const range = Math.max(0.4, d);

  ds(sim, "skeleton_limb_break", owner.pos, owner.team, { unitId: owner.id });
  Zo(sim, { visual: "telegraph", owner, pos: land, radius: 0.95, duration: flyT });
  my(sim, {
    owner,
    visual: "skeleton_limb_drop",
    from: Cs(owner.pos),
    dir,
    speed: range / flyT,
    range,
    radius: 0.25,
    filter: () => !1,
    onEnd(s) {
      skSpawnRemnant(s, owner, part, land);
    },
  });
}

function skApplyDamage(sim, hero, dmg, attacker) {
  const sk = skEnsure(hero);
  let rem = dmg;
  const broken = new Set();
  let guard = 0;

  while (rem > 1e-5 && sk.head > 0 && guard++ < 8) {
    const hasArm = sk.arm > 0,
      hasLeg = sk.leg > 0,
      hasBody = sk.body > 0;
    const weights = {};
    if (hasArm && hasLeg) {
      weights.arm = 0.35;
      weights.leg = 0.35;
      if (hasBody) {
        weights.body = 0.25;
        weights.head = 0.05;
      } else {
        weights.head = 0.3;
      }
    } else if (hasArm) {
      weights.arm = 0.7;
      if (hasBody) {
        weights.body = 0.25;
        weights.head = 0.05;
      } else {
        weights.head = 0.3;
      }
    } else if (hasLeg) {
      weights.leg = 0.7;
      if (hasBody) {
        weights.body = 0.25;
        weights.head = 0.05;
      } else {
        weights.head = 0.3;
      }
    } else if (hasBody) {
      weights.body = 0.7;
      weights.head = 0.3;
    } else {
      weights.head = 1.0;
    }

    const keys = Object.keys(weights);
    let minK = 1;
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const share = rem * weights[k];
      if (share > 1e-6 && sk[k] < share) {
        const ratio = sk[k] / share;
        if (ratio < minK) minK = ratio;
      }
    }

    const applied = rem * minK;
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      sk[k] = Math.max(0, sk[k] - applied * weights[k]);
      if (sk[k] <= 1e-4) {
        sk[k] = 0;
        if (k !== "head") broken.add(k);
      }
    }
    // 胸腔一断，身上还留着的手脚一并掉落，不存在没胸腔还有手脚的情况
    if (broken.has("body")) {
      if (sk.arm > 0) {
        sk.arm = 0;
        broken.add("arm");
      } else if (Ba(hero, "skeleton_arm_buff")) {
        Va(sim, hero, "skeleton_arm_buff");
        skStartS1Cd(hero, !1);
        broken.add("arm");
      }
      if (sk.leg > 0) {
        sk.leg = 0;
        broken.add("leg");
      }
    }
    rem -= applied;
    if (sk.head <= 0) {
      rem = 0;
      break;
    }
  }

  hero.hp = sk.head <= 0 ? 0 : sk.head + sk.body + sk.arm + sk.leg;

  if (broken.size > 0) {
    for (const part of broken) {
      if (part === "arm" && Ba(hero, "skeleton_arm_buff")) {
        Va(sim, hero, "skeleton_arm_buff");
        skStartS1Cd(hero, !1);
      }
      skDropLimb(sim, hero, part);
    }
    skSyncState(sim, hero);
  }
}

tu("skeleton", {
  onSpawn(sim, owner) {
    const { cap, headCap } = skCaps(owner);
    owner.skel = { head: headCap, body: cap, arm: cap, leg: cap, cap, headCap, state: 0 };
    owner.hp = owner.stats.maxHp;
    owner.h._skApplyDamage = skApplyDamage;
    owner.h._skSyncState = skSyncState;
    if (!owner.h._skRemnants) owner.h._skRemnants = { arm: [], leg: [], body: [], head: [] };
    Ba(owner, "skeleton_arm_buff") && Va(sim, owner, "skeleton_arm_buff");
    Ba(owner, "skeleton_invuln") && Va(sim, owner, "skeleton_invuln");
    skSyncState(sim, owner);
  },
  statMods(sim, owner, mods) {
    const sk = owner.skel;
    if (!sk) return;
    const armBuff = Ba(owner, "skeleton_arm_buff");
    const headOnly = sk.body <= 0;
    if (headOnly) {
      mods.movePct += skP.headRollMsBonus;
      mods.attackRange += skP.headAtkRangeBonus;
    } else {
      if (sk.arm <= 0 && !armBuff) mods.attackRange -= skP.noArmRangePen;
      if (sk.leg <= 0) mods.movePct -= skP.noLegMsPen;
    }
    if (armBuff) {
      const lv = Math.max(1, owner.skills.s1.level || 1);
      mods.asPct += Nh(Se.skeleton.skills.s1, "asPct", lv);
      mods.attackRange += 0.85;
    }
  },
  modifyBasicAttack(sim, owner, target, atk) {
    const bf = Dh(owner, "skeleton_arm_buff");
    if (bf) {
      const ratio = Math.max(0, Math.min(1, bf.value ?? 1));
      atk.bonusPhysical += owner.stats.ad * (skS1.cleaveBaseAd + skS1.cleaveHpAd * ratio);
    } else if (owner.skel && owner.skel.body <= 0) {
      atk.bonusMagic += owner.stats.ap * skP.headAtkApRatio;
    } else if (owner.skel && owner.skel.arm <= 0) {
      atk.mult *= 1 - skP.noArmDmgPen;
    }
  },
  onBasicAttackHit(sim, owner, target) {
    if (owner.skel && owner.skel.body <= 0) {
      ds(sim, "skeleton_fireball_hit", target.pos, owner.team, {
        unitId: owner.id,
        targetId: target.id,
        radius: 1.15,
      });
      return;
    }
    const bf = Dh(owner, "skeleton_arm_buff");
    if (!bf) return;
    const ratio = Math.max(0, Math.min(1, bf.value ?? 1));
    const cleaveR = skS1.cleaveRange;
    const cleaveDmg = owner.stats.ad * (0.72 + skS1.cleaveHpAd * ratio * 0.65);
    const dirX = Math.cos(owner.facing),
      dirY = Math.sin(owner.facing);
    ds(sim, "skeleton_arm_cleave", owner.pos, owner.team, {
      unitId: owner.id,
      radius: cleaveR,
      dir: { x: dirX, y: dirY },
    });
    const foes = Pr(sim, owner.pos, cleaveR, ia(owner.team, { structures: !1 }));
    for (let i = 0; i < foes.length; i++) {
      const f = foes[i];
      if (f.id === target.id) continue;
      const dx = f.pos.x - owner.pos.x,
        dyPos = f.pos.y - owner.pos.y,
        dl = Math.hypot(dx, dyPos) || 1;
      // 前方约 200 度大弧横扫（贴身目标必中）
      if (dl <= 1.65 || (dx * dirX + dyPos * dirY) / dl >= -0.18) {
        zh(sim, owner, f, cleaveDmg, "physical", "s1");
      }
    }
  },
  onLethal(sim, owner) {
    const heads = skLiveRemnants(sim, owner, "head");
    if (heads.length === 0) return !1;
    let best = heads[0],
      bestD = Math.hypot(heads[0].pos.x - owner.pos.x, heads[0].pos.y - owner.pos.y);
    for (let i = 1; i < heads.length; i++) {
      const d = Math.hypot(heads[i].pos.x - owner.pos.x, heads[i].pos.y - owner.pos.y);
      if (d < bestD) {
        bestD = d;
        best = heads[i];
      }
    }
    const revTarget = Cs(best.pos);
    best.summon.pickedUp = !0;
    nj(sim, best, null);

    // 异地借头还魂
    Hl(owner);
    owner.rt.dash = null;
    owner.rt.act = null;
    owner.h.pendingCast = null;
    Ba(owner, "skeleton_arm_buff") && Va(sim, owner, "skeleton_arm_buff");
    for (let i = owner.buffs.length - 1; i >= 0; i--) {
      const b = owner.buffs[i].id;
      if (b === "stun" || b === "root" || b === "silence" || b === "airborne" || b === "slow" || b === "burn" || b === "grievous") {
        owner.buffs.splice(i, 1);
      }
    }
    Vf(owner);

    const revPos = Cs(hy(sim, owner, revTarget.x, revTarget.y));

    const sk = skEnsure(owner);
    const hCap = sk.headCap || sk.cap;
    sk.head = Math.min(hCap, owner.stats.maxHp * skUlt.reviveHeadPct);
    sk.body = Math.min(sk.cap, owner.stats.maxHp * skUlt.reviveBodyPct);
    sk.arm = 0;
    sk.leg = 0;
    owner.hp = sk.head + sk.body;

    Wn(sim, owner, "respawn_guard", { duration: skUlt.reviveProtectDur, sourceId: owner.id });
    eu(sim, owner, "revive", 0.75, !0);
    ds(sim, "skeleton_revive", revPos, owner.team, { unitId: owner.id, radius: 2.6 });
    skSyncState(sim, owner);
    return !0;
  },
  onTick(sim, owner) {
    skEnsure(owner);
    skSyncState(sim, owner);
  },
});

Oi("skeleton", "s1", {
  aimLead: 0.16,
  canCast() {
    return null;
  },
  cast(n) {
    const { sim: t, caster: e } = n;
    const sk = skEnsure(e);

    // 二段：拆手 4 秒内主动把断臂砸向落点，造成大量伤害并生成断臂残躯
    if (n.isRecast || Ba(e, "skeleton_arm_buff")) {
      const bf = Dh(e, "skeleton_arm_buff");
      const ratio = Math.max(0, Math.min(1, bf?.value ?? 1));
      Va(t, e, "skeleton_arm_buff");
      skStartS1Cd(e, !1);

      sk.arm = 0;
      e.hp = sk.head + sk.body + sk.arm + sk.leg;
      skSyncState(t, e);

      const pos = Cs(n.targetPos);
      const rad = n.val("throwRadius");
      const dmg =
        n.val("throwDmg") +
        e.stats.ad * (n.val("throwAdRatio") + n.val("throwHpAdRatio") * ratio);
      const dx = pos.x - e.pos.x,
        dyPos = pos.y - e.pos.y,
        dist = Math.hypot(dx, dyPos);
      const flyT = dist < 0.8 ? 0.16 : Math.max(0.18, Math.min(0.42, dist / 22));
      const flyRange = Math.max(0.4, dist);
      const dir = dist > 1e-4 ? { x: dx / dist, y: dyPos / dist } : { x: Math.cos(e.facing), y: Math.sin(e.facing) };

      Zo(t, { visual: "telegraph", owner: e, pos, radius: rad, duration: flyT });
      my(t, {
        owner: e,
        visual: "skeleton_arm_throw",
        from: Cs(e.pos),
        dir,
        speed: flyRange / flyT,
        range: flyRange,
        radius: 0.38,
        filter: () => !1,
        onEnd(s) {
          ds(s, "skeleton_arm_smash", pos, e.team, { unitId: e.id, radius: rad });
          for (const f of Pr(s, pos, rad, ia(e.team))) {
            zh(s, e, f, dmg, "physical", "s1");
          }
          skSpawnRemnant(s, e, "arm", pos);
        },
      });
      return;
    }

    // 分支零：只剩脑袋形态（没胸腔）→ 朝目标方向连续吐出多发火球（吃法术强度加成）
    if (sk.body <= 0) {
      const count = n.val("fireCount"),
        interval = n.val("fireInterval"),
        speed = n.val("fireSpeed"),
        range = n.val("fireRange"),
        rad = n.val("fireRadius"),
        splash = n.val("fireSplash");
      const baseDir =
        n.dir && (Math.abs(n.dir.x) > 1e-4 || Math.abs(n.dir.y) > 1e-4)
          ? { x: n.dir.x, y: n.dir.y }
          : { x: Math.cos(e.facing), y: Math.sin(e.facing) };
      const aimPt = { x: e.pos.x + baseDir.x * range, y: e.pos.y + baseDir.y * range };
      const spreads = [0, -0.055, 0.055, -0.03, 0.03];
      for (let i = 0; i < count; i++) {
        t.schedule(i * interval, () => {
          if (!e.alive || !e.skel || e.skel.body > 0) return;
          const dx = aimPt.x - e.pos.x,
            dy0 = aimPt.y - e.pos.y,
            dl = Math.hypot(dx, dy0);
          const bx = dl > 1.2 ? dx / dl : baseDir.x,
            by = dl > 1.2 ? dy0 / dl : baseDir.y;
          const ang = Math.atan2(by, bx) + (spreads[i % spreads.length] || 0);
          const dir = { x: Math.cos(ang), y: Math.sin(ang) };
          e.facing = ang;
          const dmg = n.val("fireDmg") + e.stats.ap * n.val("fireApRatio");
          my(t, {
            owner: e,
            visual: "skeleton_head_fireball",
            from: Cs(e.pos),
            dir,
            speed,
            range,
            radius: rad,
            onHit(s, proj, tgt) {
              zh(s, e, tgt, dmg, "magic", "s1");
              ds(s, "skeleton_fireball_hit", tgt.pos, e.team, { unitId: e.id, targetId: tgt.id, radius: splash });
              for (const f of Pr(s, tgt.pos, splash, ia(e.team))) {
                if (f.id === tgt.id) continue;
                zh(s, e, f, dmg * 0.5, "magic", "s1");
              }
            },
          });
        });
      }
      return;
    }

    // 分支一：缺手或缺腿 → 自扣 5% 最大生命值长出断肢并回复等额血量
    const hasArm = sk.arm > 0,
      hasLeg = sk.leg > 0;
    const costAmt = e.stats.maxHp * n.val("regrowCostPct");
    const payFromBody = () => {
      let paid = Math.min(costAmt, Math.max(0, sk.body - 1));
      sk.body = Math.max(1, sk.body - paid);
      if (paid < costAmt && sk.head > 1) {
        const extra = Math.min(costAmt - paid, sk.head - 1);
        sk.head = Math.max(1, sk.head - extra);
        paid += extra;
      }
      return Math.max(1, paid);
    };

    if (!hasArm) {
      const pay = payFromBody();
      sk.arm = Math.min(sk.cap, pay);
      e.hp = sk.head + sk.body + sk.arm + sk.leg;
      skStartS1Cd(e, !0);
      ds(t, "skeleton_pickup", e.pos, e.team, { unitId: e.id });
      skSyncState(t, e);
      return;
    }
    if (!hasLeg) {
      const pay = payFromBody();
      sk.leg = Math.min(sk.cap, pay);
      e.hp = sk.head + sk.body + sk.arm + sk.leg;
      skStartS1Cd(e, !0);
      ds(t, "skeleton_pickup", e.pos, e.team, { unitId: e.id });
      skSyncState(t, e);
      return;
    }

    // 分支二：全身健全 → 立刻拆下手臂清空手臂血条，握在右手狂挥 4 秒（超时自动装回原血量）
    const savedArmHp = sk.arm;
    const armHpRatio = sk.cap > 0 ? Math.max(0, Math.min(1, savedArmHp / sk.cap)) : 1;
    sk.arm = 0;
    e.hp = sk.head + sk.body + sk.arm + sk.leg;
    e.skills.s1.cd = 0; // 暂挂冷却以允许 4 秒内二次释放
    Wn(t, e, "skeleton_arm_buff", {
      duration: n.val("buffDur"),
      value: armHpRatio,
      sourceId: e.id,
      key: "skeleton_arm_buff",
      merge: "replace",
      onExpire(sim, u) {
        if (u.alive) {
          const s0 = skEnsure(u);
          if (s0.body > 0 && s0.arm <= 0) {
            s0.arm = Math.min(s0.cap, Math.max(1, savedArmHp));
            u.hp = s0.head + s0.body + s0.arm + s0.leg;
          }
          skStartS1Cd(u, !1);
          ds(sim, "skeleton_pickup", u.pos, u.team, { unitId: u.id });
          skSyncState(sim, u);
        }
      },
    });
    ds(t, "skeleton_arm_detach", e.pos, e.team, { unitId: e.id, radius: 1.8 });
    skSyncState(t, e);
    _o(t, e);
  },
});

function skPickLeapRemnant(sim, caster, aimPos) {
  const hasLeg = !!(caster.skel && caster.skel.leg > 0);
  const maxR = hasLeg ? skS2.fullRange : skS2.baseRange;
  const all = skLiveRemnants(sim, caster);
  let best = null,
    bestDist = 1 / 0;
  for (let i = 0; i < all.length; i++) {
    const r = all[i];
    const fromCaster = Math.hypot(r.pos.x - caster.pos.x, r.pos.y - caster.pos.y);
    if (fromCaster > maxR + 0.6) continue;
    const fromAim = aimPos ? Math.hypot(r.pos.x - aimPos.x, r.pos.y - aimPos.y) : fromCaster;
    if (fromAim < bestDist) {
      bestDist = fromAim;
      best = r;
    }
  }
  return best;
}

Oi("skeleton", "s2", {
  movement: !0,
  canCast(sim, caster) {
    return skPickLeapRemnant(sim, caster, null) ? null : "no_target";
  },
  cast(n) {
    const { sim: t, caster: e } = n;
    const rem = skPickLeapRemnant(t, e, n.targetPos);
    if (!rem) return;

    const toX = rem.pos.x,
      toY = rem.pos.y;
    const dx = toX - e.pos.x,
      dyPos = toY - e.pos.y,
      dist = Math.hypot(dx, dyPos);
    const dir = dist > 1e-4 ? { x: dx / dist, y: dyPos / dist } : { x: Math.cos(e.facing), y: Math.sin(e.facing) };
    const stompR = n.val("stompRadius");
    const stompDmg = oa(n, "stompDmg", { ad: "stompAdRatio" });

    const dashDur = Math.max(0.18, dist / 25);
    e.facing = Math.atan2(dir.y, dir.x);
    ds(t, "skeleton_s2_leap", e.pos, e.team, { unitId: e.id, from: Cs(e.pos), to: Cs(rem.pos) });
    eu(t, e, "leap", Math.max(0.24, Math.min(0.55, dist / 24)), !0);

    const onArrive = () => {
      Ba(e, "skeleton_s2_dash") && Va(t, e, "skeleton_s2_dash");
      if (!e.alive) return;
      ds(t, "skeleton_s2_land", e.pos, e.team, { unitId: e.id, radius: stompR });
      for (const f of Pr(t, e.pos, stompR, ia(e.team))) {
        zh(t, e, f, stompDmg, "physical", "s2");
      }
      if (rem.alive) {
        const part = rem.summon.skelPart;
        if (part === "head" || (e.skel && e.skel[part] <= 0)) {
          skPickupRemnant(t, e, rem);
        }
      }
    };

    if (dist < 0.45) {
      onArrive();
      return;
    }

    Wn(t, e, "skeleton_s2_dash", {
      duration: dashDur + 0.14,
      sourceId: e.id,
      key: "skeleton_s2_dash",
      merge: "replace",
    });

    Hm(t, e, {
      dir,
      distance: dist,
      speed: 25,
      ignoreUnits: !0,
      ignoreWalls: !0,
      onEnd() {
        onArrive();
      },
    });
  },
});

Oi("skeleton", "ult", {
  aimLead: 0.2,
  cast(n) {
    const { sim: t, caster: e } = n;
    const sk = skEnsure(e);
    const pos = Cs(n.targetPos);
    const rad = n.val("radius");
    const headDmg = Math.max(1, sk.head * n.val("headDmgMult"));
    const slow = n.val("slow");
    const slowDur = n.val("slowDur");
    const dx = pos.x - e.pos.x,
      dyPos = pos.y - e.pos.y,
      dist = Math.hypot(dx, dyPos);
    const flyT = dist < 0.8 ? 0.22 : Math.max(0.24, Math.min(0.48, dist / 21));
    const flyRange = Math.max(0.45, dist);
    const dir = dist > 1e-4 ? { x: dx / dist, y: dyPos / dist } : { x: Math.cos(e.facing), y: Math.sin(e.facing) };

    Zo(t, { visual: "telegraph", owner: e, pos, radius: rad, duration: flyT });
    my(t, {
      owner: e,
      visual: "skeleton_head_throw",
      from: Cs(e.pos),
      dir,
      speed: flyRange / flyT,
      range: flyRange,
      radius: 0.42,
      filter: () => !1,
      onEnd(s) {
        ds(s, "skeleton_head_boom", pos, e.team, { unitId: e.id, radius: rad });
        for (const f of Pr(s, pos, rad, ia(e.team))) {
          zh(s, e, f, headDmg, "physical", "ult");
          f.alive && tr(s, f, slow, slowDur, e, "skeleton_ult");
        }
        skSpawnRemnant(s, e, "head", pos);
      },
    });
  },
});

const dbP = Se.dungbeetle.passive.values;

function dbTierThresholds(owner) {
  const maxHp = Math.max(200, owner?.stats?.maxHp || 3100),
    t1 = Math.round(maxHp * dbP.t1HpPct),
    t2 = Math.round(t1 * dbP.t2HpMult),
    t3 = Math.round(t2 * dbP.t3HpMult),
    t4 = Math.round(t3 * dbP.t4HpMult);
  return [0, t1, t2, t3, t4];
}

function dbRadiusForTier(tier) {
  return tier >= 4 ? 3.36 : tier === 3 ? 2.3 : tier === 2 ? 1.45 : 0.78;
}

function dbMsForTier(tier) {
  return tier >= 4 ? dbP.t4Ms : tier === 3 ? dbP.t3Ms : tier === 2 ? dbP.t2Ms : tier === 1 ? dbP.t1Ms : 0;
}

function dbTurnForTier(tier) {
  return tier >= 4
    ? dbP.t4TurnRate
    : tier === 3
      ? dbP.t3TurnRate
      : tier === 2
        ? dbP.t2TurnRate
        : tier === 1
          ? dbP.t1TurnRate
          : 0;
}

function dbScaleForHp(owner, hp) {
  const th = dbTierThresholds(owner),
    sc = [0.72, 0.88, 1.65, 2.68, 4.04],
    v = Math.max(0, hp);
  for (let i = 1; i <= 4; i++) {
    if (v <= th[i]) {
      const span = Math.max(1, th[i] - th[i - 1]),
        f = Math.max(0, Math.min(1, (v - th[i - 1]) / span));
      return sc[i - 1] + (sc[i] - sc[i - 1]) * f;
    }
  }
  return sc[4];
}

function dbHasHardCc(u, ignoreDigRoot = !1) {
  if (!u || !u.alive) return !0;
  if (u.rt.stunned || u.rt.silenced || u.rt.airborne) return !0;
  if (u.rt.dash && u.rt.dash.kind === "forced") return !0;
  if (Ba(u, "fear") || Ba(u, "charm") || Ba(u, "taunt")) return !0;
  if (!ignoreDigRoot && u.rt.rooted) return !0;
  if (ignoreDigRoot && u.buffs) {
    for (let i = 0; i < u.buffs.length; i++) {
      const id = u.buffs[i].id;
      if (id === "root" || id === "snare" || id === "stun" || id === "airborne" || id === "silence" || id === "xuesong_lifted" || id === "magnet_ult_victim" || id === "dungbeetle_swallowed") {
        return !0;
      }
    }
  }
  return !1;
}

function dbRearPos(sim, owner, ball) {
  const rearOff = dbExactRearOff(ball?.summon?.dbTargetScale || owner.h?._dbPushScale || 0.88),
    rx = owner.pos.x - Math.cos(owner.facing) * rearOff,
    ry = owner.pos.y - Math.sin(owner.facing) * rearOff,
    out = { x: rx, y: ry };
  sim.nav.withNoPoop(!0, () => sim.nav.nearestFree(rx, ry, owner.rt.navR || 0.72, out, 5));
  return out;
}

function dbPushBall(sim, owner) {
  const id = owner?.h?._dbPushBallId;
  if (!(id >= 0)) return null;
  const u = sim.byId.get(id);
  return u && u.alive && u.summon?.dbBall && u.summon.dbPhase === "pushed" ? u : null;
}

function dbOwnerBalls(sim, ownerId) {
  const out = [];
  for (let i = 0; i < sim.units.length; i++) {
    const u = sim.units[i];
    if (u.alive && u.summon?.dbBall && u.summon.ownerId === ownerId) out.push(u);
  }
  return out;
}

function dbSetObstacle(sim, u, on) {
  const sm = u?.summon;
  if (!sm) return;
  if (sm.obsId) {
    sim.nav.removeObstacle(sm.obsId);
    sm.obsId = null;
  }
  if (on && u.alive) {
    const obsId = `db_ball_${u.id}`;
    sim.nav.addObstacle(obsId, u.pos.x, u.pos.y, Math.max(0.65, Math.min(2.6, u.radius * 0.85)), "poop");
    sm.obsId = obsId;
  }
}

function dbSpawnFreshPoop(sim, owner, pos, skipSec = 0.6) {
  const p = { x: pos.x, y: pos.y };
  sim.nav.withNoPoop(!0, () => sim.nav.nearestFree(pos.x, pos.y, 0.45, p, 4));
  const rec = maggotSpawnPoop(sim, owner, p, 1);
  if (rec) rec.dbSkipUntil = sim.state.time + skipSec;
  return rec;
}

function dbDropPoops(sim, owner, pos, count) {
  const n = Math.max(0, Math.min(4, count | 0));
  if (!owner || n <= 0) return;
  const baseAng = owner.facing || 0;
  for (let k = 0; k < n; k++) {
    const ang = baseAng + (k * Math.PI * 2) / n,
      r = n === 1 ? 0.65 : 1.75,
      pPos = { x: pos.x + Math.cos(ang) * r, y: pos.y + Math.sin(ang) * r };
    dbSpawnFreshPoop(sim, owner, pPos, 0.55);
  }
}

function dbCancelDig(sim, owner, refund = !0) {
  const dg = owner?.h?._dbDig;
  owner && (owner.h._dbDig = null);
  if (dg?.poopRef && !dg.poopRef.removed && dg.poopRef.state === "draining") {
    const p = dg.poopRef;
    p.state = "idle";
    p.pos.x = p.startX;
    p.pos.y = p.startY;
    if (p.zone) {
      p.zone.pos.x = p.pos.x;
      p.zone.pos.y = p.pos.y;
      p.zone.radius = p.radius;
    }
    maggotSetObs(sim, p, !0);
  }
  if (owner) {
    Ba(owner, "dungbeetle_dig") && Va(sim, owner, "dungbeetle_dig");
    owner.chargeBar = null;
    if (refund && owner.skills?.s1) owner.skills.s1.cd = Math.min(owner.skills.s1.cd || 0, 2.5);
    _o(sim, owner);
  }
}

function dbEnforceBallCap(sim, owner, reserve = 1) {
  const maxBalls = dbP.maxBalls || 4,
    limit = Math.max(0, maxBalls - reserve),
    balls = dbOwnerBalls(sim, owner.id);
  while (balls.length > limit) {
    let idx = -1,
      oldestAt = Infinity;
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      if (b.summon.dbPhase === "parked" && b.summon.bornAt < oldestAt) {
        oldestAt = b.summon.bornAt;
        idx = i;
      }
    }
    if (idx < 0) {
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        if (b.summon.dbPhase !== "pushed" && b.summon.bornAt < oldestAt) {
          oldestAt = b.summon.bornAt;
          idx = i;
        }
      }
    }
    if (idx < 0) break;
    const victim = balls.splice(idx, 1)[0];
    victim.summon.evicted = !0;
    dbSetObstacle(sim, victim, !1);
    nj(sim, victim, null);
  }
}

function dbSetBallTierBuff(sim, owner, tier) {
  if (!owner) return;
  const t = Math.max(0, Math.min(4, tier | 0));
  if (t > 0) {
    const bf = Wn(sim, owner, "dungbeetle_ball_size", {
      duration: 9999,
      stacks: t,
      maxStacks: 4,
      sourceId: owner.id,
      key: "dungbeetle_ball_size",
      merge: "replace",
    });
    if (bf) bf.stacks = t;
  } else if (Ba(owner, "dungbeetle_ball_size")) {
    Va(sim, owner, "dungbeetle_ball_size");
  }
}

function dbClearPushingState(sim, owner, keepTierBuff = !1) {
  if (!owner) return;
  owner.h._dbPushBallId = -1;
  owner.h._dbRearOff = 0;
  owner.h._dbPushScale = 0.88;
  owner.h._dbIdleT = 0;
  owner.h._dbPerched = !1;
  owner.h._dbWallStuckT = 0;
  Ba(owner, "dungbeetle_pushing") && Va(sim, owner, "dungbeetle_pushing");
  if (!keepTierBuff) dbSetBallTierBuff(sim, owner, 0);
  if (!Ba(owner, "dungbeetle_ult")) owner.rt.dbTurnRate = 0;
  _o(sim, owner);
}

function dbApplyPushingBuffs(sim, owner, tier) {
  if (!owner || !owner.alive) return;
  const ms = dbMsForTier(tier),
    ex = Dh(owner, "dungbeetle_pushing");
  if (ex) {
    ex.timeLeft = 9999;
    ex.value = ms;
  } else {
    Wn(sim, owner, "dungbeetle_pushing", {
      duration: 9999,
      value: ms,
      sourceId: owner.id,
      key: "dungbeetle_pushing",
      merge: "replace",
    });
  }
  dbSetBallTierBuff(sim, owner, tier);
  owner.rt.dbTurnRate = dbTurnForTier(tier);
  _o(sim, owner);
}

function dbSyncTierFromHp(sim, owner, u) {
  const sm = u.summon;
  if (!sm || !owner) return;
  const th = dbTierThresholds(owner);
  let tier = sm.dbTier || 1;
  while (tier < 4 && u.hp >= th[tier + 1] * 0.998) tier++;
  let dropped = 0;
  while (tier > 1 && u.hp <= th[tier - 1]) {
    tier--;
    dropped++;
  }
  if (dropped > 0) {
    u.stats.maxHp = Math.max(u.hp, th[tier]);
    dbDropPoops(sim, owner, u.pos, dropped);
    ds(sim, "dungbeetle_ball_hit", u.pos, u.team, { unitId: owner.id, radius: 1.6 });
  }
  const changed = tier !== sm.dbTier;
  sm.dbTier = tier;
  sm.dbSize = tier;
  sm.dbTargetScale = dbScaleForHp(owner, u.hp);
  u.radius = dbRadiusForTier(tier);
  if (sm.dbPhase === "pushed" && owner.h._dbPushBallId === u.id) {
    owner.h._dbRearOff = dbExactRearOff(sm.dbTargetScale);
  }
  if (changed) {
    if (sm.dbPhase === "pushed" && owner.h._dbPushBallId === u.id) {
      dbApplyPushingBuffs(sim, owner, tier);
      if (dropped === 0) ds(sim, "dungbeetle_ball_catch", u.pos, owner.team, { unitId: owner.id });
    } else if (sm.dbPhase === "parked") {
      dbSetObstacle(sim, u, !0);
    }
  }
}

function dbAdoptBall(sim, owner, ball, isPickup = !1) {
  if (!owner || !owner.alive || !ball || !ball.alive || !ball.summon?.dbBall) return;
  const sm = ball.summon;
  dbSetObstacle(sim, ball, !1);
  if (isPickup) {
    const dx = ball.pos.x - owner.pos.x,
      dy0 = ball.pos.y - owner.pos.y;
    if (Math.hypot(dx, dy0) > 0.08) owner.facing = Math.atan2(dy0, dx);
    // 粪球成为操控与视觉中心，主体直接定在球心，虫体自然留在球后推球
    owner.pos.x = ball.pos.x;
    owner.pos.y = ball.pos.y;
    owner.prevPos.x = ball.pos.x;
    owner.prevPos.y = ball.pos.y;
    Wn(sim, owner, "dungbeetle_pickup_slow", {
      duration: dbP.pickupSlowDur || 3.0,
      value: dbP.pickupSlow || 0.7,
      sourceId: owner.id,
      key: "dungbeetle_pickup_slow",
      merge: "replace",
    });
  }
  sm.dbPhase = "pushed";
  sm.dbMoving = !1;
  sm.growAcc = 0;
  owner.h._dbPushBallId = ball.id;
  owner.h._dbPushScale = sm.dbTargetScale || 0.88;
  owner.h._dbRearOff = dbExactRearOff(owner.h._dbPushScale);
  owner.h._dbIdleT = 0;
  owner.h._dbPerched = !1;
  owner.h._dbWallStuckT = 0;
  owner.h._dbWallGraceUntil = sim.state.time + 3.0;
  owner.h._dbTrailAcc = 0;
  owner.h._dbPrevX = owner.pos.x;
  owner.h._dbPrevY = owner.pos.y;
  if (Ba(owner, "dungbeetle_dig")) dbCancelDig(sim, owner, !1);
  dbSyncTierFromHp(sim, owner, ball);
  dbApplyPushingBuffs(sim, owner, sm.dbTier);
  if (owner.skills?.s1) owner.skills.s1.cd = Math.min(owner.skills.s1.cd, 0.35);
}

function dbParkBall(sim, owner, ball, lockSec = dbP.dropLockSec || 1.0, moveOwnerToRear = !0) {
  if (!ball || !ball.alive || !ball.summon?.dbBall) return;
  const sm = ball.summon;
  sm.dbPhase = "parked";
  sm.dbMoving = !1;
  sm.pickupAfter = sim.state.time + Math.max(0.45, lockSec);
  sm.expiresAt = 1e9;
  dbSetObstacle(sim, ball, !0);
  if (owner && owner.h._dbPushBallId === ball.id) {
    if (moveOwnerToRear && owner.alive) {
      const rp = dbRearPos(sim, owner, ball);
      owner.pos.x = rp.x;
      owner.pos.y = rp.y;
      owner.prevPos.x = rp.x;
      owner.prevPos.y = rp.y;
      owner.h._dbPrevX = rp.x;
      owner.h._dbPrevY = rp.y;
    }
    dbClearPushingState(sim, owner, !1);
  }
}

function dbDamageUnit(sim, owner, foe, dmg, slot) {
  if (!foe || !foe.alive || dmg <= 0) return 0;
  const wasUntargetable = foe.rt.untargetable;
  if (wasUntargetable && Ba(foe, "dungbeetle_swallowed")) foe.rt.untargetable = !1;
  const dealt = zh(sim, owner, foe, dmg, "physical", slot);
  if (foe.alive && wasUntargetable && Ba(foe, "dungbeetle_swallowed")) foe.rt.untargetable = !0;
  return dealt;
}

function dbSwallowUnit(sim, owner, carrierPos, swallowedSet, foe) {
  if (!foe || !foe.alive || swallowedSet.has(foe.id) || Ss(foe) || foe.rt.weight === 0) return !1;
  if (foe.rt.unstoppable) return !1;
  foe.rt.dash && iu(sim, foe, "interrupted");
  if (foe.rt.windupLeft > 0) {
    foe.rt.windupLeft = 0;
    foe.rt.windupTarget = -1;
    foe.rt.atkCd = 0;
    if (foe.rt.act === "attack") foe.rt.act = null;
  }
  foe.rt.path = null;
  swallowedSet.add(foe.id);
  Wn(sim, foe, "dungbeetle_swallowed", {
    duration: 0.55,
    sourceId: owner.id,
    key: `db_swallow_${owner.id}`,
    merge: "replace",
  });
  _o(sim, foe);
  foe.pos.x = carrierPos.x;
  foe.pos.y = carrierPos.y;
  applyPoopFilter(sim, foe, 160, 0.58, !1);
  return !0;
}

function dbCarrySwallowed(sim, owner, carrierPos, swallowedSet, dt, crushHolder, crushDmg, slot) {
  if (!swallowedSet || swallowedSet.size === 0) return;
  crushHolder.crushAcc = (crushHolder.crushAcc || 0) + dt;
  const doCrush = crushHolder.crushAcc >= 0.35;
  if (doCrush) crushHolder.crushAcc -= 0.35;
  for (const vid of Array.from(swallowedSet)) {
    const v = sim.byId.get(vid);
    if (!v || !v.alive) {
      swallowedSet.delete(vid);
      continue;
    }
    const bf = Dh(v, "dungbeetle_swallowed");
    if (bf) bf.timeLeft = 0.55;
    else {
      Wn(sim, v, "dungbeetle_swallowed", {
        duration: 0.55,
        sourceId: owner.id,
        key: `db_swallow_${owner.id}`,
        merge: "replace",
      });
      _o(sim, v);
    }
    v.rt.dash && iu(sim, v, "interrupted");
    v.rt.path = null;
    v.pos.x = carrierPos.x;
    v.pos.y = carrierPos.y;
    if (doCrush && crushDmg > 0) {
      const dealt = dbDamageUnit(sim, owner, v, crushDmg, slot);
      applyPoopFilter(sim, v, dealt || crushDmg, 0.35, !0);
      if (!v.alive) swallowedSet.delete(vid);
    }
  }
}

function dbReleaseSwallowed(sim, swallowedSet, pos) {
  const released = [];
  if (!swallowedSet || swallowedSet.size === 0) return released;
  const ids = Array.from(swallowedSet);
  swallowedSet.clear();
  for (let i = 0; i < ids.length; i++) {
    const v = sim.byId.get(ids[i]);
    if (!v) continue;
    Ba(v, "dungbeetle_swallowed") && Va(sim, v, "dungbeetle_swallowed");
    _o(sim, v);
    if (v.alive) {
      const ang = (i * Math.PI * 2) / Math.max(1, ids.length),
        r = ids.length === 1 ? 0.55 : 1.35,
        dst = { x: pos.x + Math.cos(ang) * r, y: pos.y + Math.sin(ang) * r };
      sim.nav.nearestFree(dst.x, dst.y, v.rt.navR, dst, 6);
      v.pos.x = dst.x;
      v.pos.y = dst.y;
      released.push(v);
    }
  }
  return released;
}

function dbExplodeBall(sim, owner, pos, tier, ballHp, lv, slot, swallowedSet) {
  const released = dbReleaseSwallowed(sim, swallowedSet, pos);
  if (!owner) return;
  const def = slot === "ult" ? Se.dungbeetle.skills.ult : Se.dungbeetle.skills.s1,
    safeLv = Math.max(1, lv || 1),
    base = Nh(def, "damage", safeLv),
    adR = Nh(def, "adRatio", safeLv),
    hpR = Nh(def, "hpRatio", safeLv),
    ballR = Nh(def, "ballHpRatio", safeLv),
    tierMult = slot === "ult" ? 0.85 + tier * 0.12 : 0.78 + tier * 0.14,
    dmg = (base + owner.stats.ad * adR + owner.stats.maxHp * hpR + ballHp * ballR) * tierMult,
    rad = Nh(def, "boomRadius", safeLv) + (tier - 1) * 0.65,
    knockDur = Nh(def, "knockDur", safeLv) + (tier - 1) * 0.14;
  ds(sim, tier >= 4 || slot === "ult" ? "dungbeetle_ult_boom" : "dungbeetle_ball_slam", pos, owner.team, {
    unitId: owner.id,
    radius: rad,
    tier,
  });
  const hitSet = new Set(),
    targets = Pr(sim, pos, rad, ia(owner.team));
  for (let i = 0; i < released.length; i++) targets.push(released[i]);
  for (let i = 0; i < targets.length; i++) {
    const foe = targets[i];
    if (!foe || !foe.alive || hitSet.has(foe.id)) continue;
    hitSet.add(foe.id);
    const dealt = zh(sim, owner, foe, dmg, "physical", slot);
    applyPoopFilter(sim, foe, dealt || dmg, 0.42, !1);
    if (foe.alive) {
      if (slot === "s1" && tier <= 1) tr(sim, foe, 0.35, 1.8, owner, "dungbeetle_ball_slow");
      else yS(sim, foe, knockDur, owner);
    }
  }
  dbDropPoops(sim, owner, pos, tier);
}

function dbStartS1Cd(owner) {
  if (!owner?.skills?.s1) return;
  const s1 = owner.skills.s1,
    def = Se.dungbeetle.skills.s1,
    lv = Math.max(1, Math.min(def.cooldown.length, s1.level || 1)),
    baseCd = def.cooldown[lv - 1] ?? 8.4,
    cdMax = owner.h._dbS1CdMax || Math.max(0.5, baseCd * (1 - (owner.stats?.cdr || 0)));
  s1.cdMax = cdMax;
  s1.cd = cdMax;
  owner.h._dbS1CdMax = 0;
}

function dbStartUltCd(owner) {
  if (!owner?.skills?.ult) return;
  const u = owner.skills.ult,
    def = Se.dungbeetle.skills.ult,
    lv = Math.max(1, Math.min(def.cooldown.length, u.level || 1)),
    baseCd = def.cooldown[lv - 1] ?? 45,
    cdMax = owner.h._dbUltCdMax || Math.max(1, baseCd * (1 - (owner.stats?.cdr || 0)));
  u.cdMax = cdMax;
  u.cd = cdMax;
  owner.h._dbUltCdMax = 0;
}

function dbOnBallDeath(sim, u) {
  const sm = u.summon;
  if (!sm) return;
  dbSetObstacle(sim, u, !1);
  if (sm.swallowed && sm.swallowed.size > 0) dbReleaseSwallowed(sim, sm.swallowed, u.pos);
  const owner = sim.byId.get(sm.ownerId);
  if (owner && owner.h._dbPushBallId === u.id) {
    if (owner.alive && !sm.consumed) {
      const rp = dbRearPos(sim, owner, u);
      owner.pos.x = rp.x;
      owner.pos.y = rp.y;
      owner.prevPos.x = rp.x;
      owner.prevPos.y = rp.y;
    }
    dbClearPushingState(sim, owner, !1);
    if (!sm.consumed) dbStartS1Cd(owner);
  }
  if (!sm.consumed && !sm.exploded && !sm.evicted) {
    ds(sim, "dungbeetle_ball_hit", u.pos, u.team, { unitId: owner ? owner.id : u.id, radius: 2.1 });
    owner && dbDropPoops(sim, owner, u.pos, Math.max(1, sm.dbTier || 1));
  }
}

function dbExactRearOff(sc) {
  const s = Math.max(0.72, Math.min(4.5, sc || 0.88)),
    Rraw = 0.369 * s,
    cyRaw = 0.385 * s,
    hX = 0.16 + Math.min(0.08, Math.max(0, s - 0.88) * 0.03),
    hY = Math.min(0.76, Math.max(0.32, cyRaw + (s > 1.5 ? -0.1 : 0.08))),
    dz = Math.sqrt(Math.max(0.01, Rraw * Rraw - hX * hX - (hY - cyRaw) * (hY - cyRaw)));
  return (dz + 0.56) * 1.372549;
}

function dbPostStepSync(sim, dt) {
  const units = sim.units;
  for (let i = 0; i < units.length; i++) {
    const u = units[i];
    if (!u.alive || u.kind !== "hero" || u.heroId !== "dungbeetle") continue;
    const dx = u.pos.x - u.prevPos.x,
      dy0 = u.pos.y - u.prevPos.y,
      moved = Math.hypot(dx, dy0),
      instSpd = dt > 1e-4 ? moved / dt : 0;
    u.h._dbFwdSpd = dt > 1e-4 ? (dx * Math.cos(u.facing) + dy0 * Math.sin(u.facing)) / dt : 0;
    u.h._dbRealSpd = moved > 0.008 ? (u.h._dbRealSpd ? u.h._dbRealSpd * 0.6 + instSpd * 0.4 : instSpd) : 0;
    const pb = dbPushBall(sim, u);
    if (!pb || !pb.summon) {
      u.h._dbIdleT = 0;
      u.h._dbPerched = !1;
      continue;
    }
    const sm = pb.summon;
    pb.pos.x = u.pos.x;
    pb.pos.y = u.pos.y;
    pb.facing = u.facing;
    u.h._dbPushScale = sm.dbTargetScale || 0.88;
    u.h._dbRearOff = dbExactRearOff(u.h._dbPushScale);
    sm.dbMoving = moved > 0.012;
    const activeInput = sm.dbMoving || (u.rt.path && u.rt.path.length > 0) || !!u.rt.joyActive || u.rt.moveMode === Jh;
    if (activeInput) {
      u.h._dbIdleT = 0;
      u.h._dbPerched = !1;
    } else {
      u.h._dbIdleT = (u.h._dbIdleT || 0) + dt;
      if (u.h._dbIdleT >= 1.0) u.h._dbPerched = !0;
    }
    if (sm.dbMoving) {
      sm.dbRoll += moved * (2.5 / Math.max(0.75, sm.dbTargetScale || 1));
      if (sm.dbTier >= 3) {
        u.h._dbTrailAcc = (u.h._dbTrailAcc || 0) + moved;
        if (u.h._dbTrailAcc >= 0.92) {
          u.h._dbTrailAcc -= 0.92;
          ds(sim, "dungbeetle_poop_trail", Cs(pb.pos), u.team, {
            unitId: u.id,
            radius: Math.max(1.05, pb.radius * 0.46),
            tier: sm.dbTier,
          });
        }
      }
    }
  }
}

function dbStepBall(sim, u, dt) {
  const sm = u.summon;
  if (!sm || !u.alive) return;
  const owner = sim.byId.get(sm.ownerId),
    now = sim.state.time;
  if (!owner) {
    nj(sim, u, null);
    return;
  }

  if (sm.dbPhase === "pushed") {
    if (!owner.alive || owner.h._dbPushBallId !== u.id) {
      dbParkBall(sim, owner, u, dbP.dropLockSec || 1.0, !1);
      return;
    }
    // 被控制技能打到立刻脱手（1秒内无法捡起）
    if (dbHasHardCc(owner, !1)) {
      ds(sim, "dungbeetle_ball_hit", u.pos, owner.team, { unitId: owner.id, radius: 1.8 });
      dbParkBall(sim, owner, u, dbP.dropLockSec || 1.0, !0);
      return;
    }

    const s1v = Se.dungbeetle.skills.s1.values,
      th = dbTierThresholds(owner),
      manaPerSec = Math.max(0, s1v.pushManaPerSec || 0);
    // 推球期间持续少量耗蓝，蓝空自动停球留在原地，鼓励分批次推球、攒球
    if (manaPerSec > 0 && !Ba(owner, "dungbeetle_ult")) {
      owner.mana = Math.max(0, owner.mana - manaPerSec * dt);
      if (owner.mana <= 0.01) {
        owner.mana = 0;
        dbParkBall(sim, owner, u, dbP.dropLockSec || 1.0, !0);
        return;
      }
    }
    // 粪球位置在每帧 step 末尾统一跟紧 owner（消除随机遍历顺序造成的 0/2x 抖动），这里只同步半径与检查撞墙
    u.pos.x = owner.pos.x;
    u.pos.y = owner.pos.y;
    u.facing = owner.facing;
    owner.h._dbPushScale = sm.dbTargetScale || 0.88;
    owner.h._dbRearOff = dbExactRearOff(owner.h._dbPushScale);

    // 撞墙脱手判定：起球或拾球前 3 秒内免于撞墙脱手，避免在墙角卡死出不来
    const tryingMove = (owner.rt.path && owner.rt.path.length > 0) || !!owner.rt.joyActive || owner.rt.moveMode === Jh;
    if (tryingMove && !owner.rt.dash && now >= (owner.h._dbWallGraceUntil || 0)) {
      const fx = Math.cos(owner.facing),
        fy0 = Math.sin(owner.facing),
        probeDist = Math.min(2.2, u.radius * 0.62 + 0.42),
        wallAhead = !sim.nav.withNoPoop(!0, () => sim.nav.isFree(u.pos.x + fx * probeDist, u.pos.y + fy0 * probeDist, 0.32)),
        fwdSpd = owner.h._dbFwdSpd ?? owner.stats.moveSpeed;
      if (wallAhead && fwdSpd < Math.max(1.1, owner.stats.moveSpeed * 0.45)) {
        owner.h._dbWallStuckT = (owner.h._dbWallStuckT || 0) + dt;
        if (owner.h._dbWallStuckT >= 0.1) {
          owner.rt.path = null;
          ds(sim, "dungbeetle_ball_hit", u.pos, owner.team, { unitId: owner.id, radius: 2.0 });
          dbParkBall(sim, owner, u, dbP.dropLockSec || 1.0, !0);
          return;
        }
      } else {
        owner.h._dbWallStuckT = 0;
      }
    } else {
      owner.h._dbWallStuckT = 0;
    }

    // 只有在主动推动前进时才成长粪球生命值；速度越快涨得越快，静止不动时不涨血
    if (sm.dbMoving) {
      const iv = Math.max(0.05, s1v.growInterval || 0.1);
      sm.growAcc = (sm.growAcc || 0) + dt;
      while (sm.growAcc >= iv) {
        sm.growAcc -= iv;
        const spd = Math.max(0, owner.h._dbRealSpd || owner.h._dbMoveSpeed || owner.stats.moveSpeed || 0),
          baseSpd = Math.max(1, owner.rt?.base?.moveSpeed || 5.5),
          spdRatio = spd / baseSpd,
          spdMult = Math.pow(spdRatio, s1v.growSpeedExp || 1.65),
          gainPerHalfSec = s1v.growBasePct + s1v.growSpeedPct * spdMult,
          addHp = owner.stats.maxHp * gainPerHalfSec * (iv / 0.5);
        if (u.hp < th[4] && addHp > 0) {
          u.stats.maxHp = Math.min(th[4], Math.max(u.stats.maxHp + addHp, u.hp + addHp));
          u.hp = Math.min(th[4], u.hp + addHp);
        }
      }
    }

    // 推球撞到敌方单位：造成小额伤害和击退，同时扣除粪球生命值
    const bumpR = u.radius + 0.32;
    for (const foe of Pr(sim, u.pos, bumpR, ia(owner.team))) {
      if (foe.id === u.id || foe.summon?.dbBall) continue;
      const lastBump = sm.bumpCds.get(foe.id) || -999;
      if (now - lastBump < 0.65) continue;
      sm.bumpCds.set(foe.id, now);
      const bDmg = s1v.bumpDmgBase + u.hp * s1v.bumpBallHpPct,
        dealt = zh(sim, owner, foe, bDmg, "physical", "s1");
      applyPoopFilter(sim, foe, dealt || bDmg, 0.28, !1);
      if (foe.alive) {
        const kx = foe.pos.x - u.pos.x || Math.cos(owner.facing),
          ky = foe.pos.y - u.pos.y || Math.sin(owner.facing);
        dW(sim, foe, kx, ky, s1v.bumpKnock, 12.5);
      }
      ds(sim, "dungbeetle_ball_hit", foe.pos, owner.team, { unitId: owner.id, targetId: foe.id, radius: 1.35 });
      const selfLoss = Math.max(25, u.stats.maxHp * s1v.bumpLossPct);
      u.hp = Math.max(0, u.hp - selfLoss);
      if (u.hp <= 0) {
        nj(sim, u, null);
        return;
      }
    }

    dbSyncTierFromHp(sim, owner, u);
    return;
  }

  if (sm.dbPhase === "rolling") {
    const step = Math.min(sm.left, sm.speed * dt),
      navR = Math.min(1.25, Math.max(0.55, u.radius * 0.45)),
      moved = sim.nav.withNoPoop(!0, () => sim.nav.moveStraight(u.pos, sm.dirX, sm.dirY, step, navR));
    sm.left -= moved;
    sm.dbRoll += moved * (2.6 / Math.max(0.75, sm.dbTargetScale || 1));
    sm.dbMoving = !0;
    u.facing = Math.atan2(sm.dirY, sm.dirX);
    if (sm.dbTier >= 3 && moved > 0.01) {
      sm.trailAcc = (sm.trailAcc || 0) + moved;
      if (sm.trailAcc >= 0.92) {
        sm.trailAcc -= 0.92;
        ds(sim, "dungbeetle_poop_trail", Cs(u.pos), owner.team, {
          unitId: owner.id,
          radius: Math.max(1.05, u.radius * 0.46),
          tier: sm.dbTier,
        });
      }
    }
    const s1v = Se.dungbeetle.skills.s1.values,
      crushDmg = Math.max(16, u.hp * s1v.crushTickDmgPct * 0.38);
    dbCarrySwallowed(sim, owner, u.pos, sm.swallowed, dt, sm, crushDmg, "s1");

    const hitR = u.radius + 0.55;
    for (const foe of Pr(sim, u.pos, hitR, ia(owner.team))) {
      if (sm.swallowed.has(foe.id) || foe.summon?.dbBall) continue;
      if (sm.dbTier < 4) {
        if (foe.kind === "hero") {
          sm.exploded = !0;
          dbExplodeBall(sim, owner, Cs(u.pos), sm.dbTier, u.hp, sm.s1Lv, "s1", sm.swallowed);
          nj(sim, u, null);
          return;
        }
        if (!sm.hitIds.has(foe.id)) {
          sm.hitIds.add(foe.id);
          const hitDmg = 24 + u.hp * 0.09,
            dealt = zh(sim, owner, foe, hitDmg, "physical", "s1");
          applyPoopFilter(sim, foe, dealt || hitDmg, 0.38, !1);
          foe.alive && dbSwallowUnit(sim, owner, u.pos, sm.swallowed, foe);
        }
      } else {
        if (!sm.hitIds.has(foe.id)) {
          sm.hitIds.add(foe.id);
          const hitDmg = 30 + u.hp * 0.06,
            dealt = zh(sim, owner, foe, hitDmg, "physical", "s1");
          applyPoopFilter(sim, foe, dealt || hitDmg, 0.45, !1);
          foe.alive && dbSwallowUnit(sim, owner, u.pos, sm.swallowed, foe);
          ds(sim, "dungbeetle_ball_hit", foe.pos, owner.team, { unitId: owner.id, targetId: foe.id, radius: hitR });
        }
      }
    }

    if (moved < step - 1e-3 || sm.left <= 0.02) {
      sm.exploded = !0;
      dbExplodeBall(sim, owner, Cs(u.pos), sm.dbTier, u.hp, sm.s1Lv, "s1", sm.swallowed);
      nj(sim, u, null);
    }
    return;
  }

  // parked: 一直停在原地阻挡飞行道具与地形，挨打会掉血降层，脱手 1 秒后史太郎走近可回收
  sm.dbMoving = !1;
  dbSyncTierFromHp(sim, owner, u);
  if (!sm.obsId) dbSetObstacle(sim, u, !0);
  if (
    owner.alive &&
    owner.h._dbPushBallId < 0 &&
    !Ba(owner, "dungbeetle_ult") &&
    !Ba(owner, "dungbeetle_dig") &&
    !owner.rt.dash &&
    now >= sm.pickupAfter &&
    owner.mana >= Math.max(10, Se.dungbeetle.skills.s1.values.pushManaPerSec || 15)
  ) {
    if (Math.hypot(owner.pos.x - u.pos.x, owner.pos.y - u.pos.y) <= owner.radius + u.radius + 0.85) {
      dbAdoptBall(sim, owner, u, !0);
      ds(sim, "dungbeetle_ball_catch", owner.pos, owner.team, { unitId: owner.id });
    }
  }
}

function dbSpawnBall(sim, owner, tier, pos = null) {
  dbEnforceBallCap(sim, owner, 1);
  const safeTier = Math.max(1, Math.min(4, tier | 0)),
    th = dbTierThresholds(owner),
    hp = th[safeTier],
    rad = dbRadiusForTier(safeTier),
    start = pos ? { x: pos.x, y: pos.y } : { x: owner.pos.x, y: owner.pos.y };
  sim.nav.withNoPoop(!0, () => sim.nav.nearestFree(start.x, start.y, 0.5, start, 4));
  const now = sim.state.time,
    u = createSummonUnit(sim, owner, start, {
      minionType: "db_ball",
      radius: rad,
      weight: 3.0,
      maxHp: hp,
      ad: 0,
      armor: Math.round(owner.stats.armor * 0.75),
      mr: Math.round(owner.stats.mr * 0.75),
      windup: 0.3,
      attackSpeed: 0.05,
      attackRange: 0,
      moveSpeed: 0,
      facing: owner.facing,
      dtype: "physical",
      vsStructure: 0,
      summon: {
        ownerId: owner.id,
        modelId: "dungbeetle",
        dbBall: !0,
        dbTier: safeTier,
        dbSize: safeTier,
        dbTargetScale: dbScaleForHp(owner, hp),
        dbRoll: 0,
        dbMoving: !1,
        dbPhase: "pushed",
        dirX: Math.cos(owner.facing),
        dirY: Math.sin(owner.facing),
        speed: 9.9,
        left: 0,
        s1Lv: Math.max(1, owner.skills?.s1?.level || 1),
        growAcc: 0,
        crushAcc: 0,
        trailAcc: 0,
        hitIds: new Set(),
        swallowed: new Set(),
        bumpCds: new Map(),
        obsId: null,
        bornAt: now,
        pickupAfter: now + (dbP.dropLockSec || 1.0),
        expiresAt: 1e9,
        bounty: 25,
        consumed: !1,
        exploded: !1,
        evicted: !1,
        step: dbStepBall,
        onDeath: dbOnBallDeath,
      },
    });
  u.rt.sight = 5.0;
  sim.addUnit(u);
  dbAdoptBall(sim, owner, u, !1);
  return u;
}

function dbUltExplode(sim, owner) {
  if (!owner || !owner.h._dbUlt || owner.h._dbUlt.exploded) return;
  const st = owner.h._dbUlt;
  st.exploded = !0;
  owner.h._dbUlt = null;
  Ba(owner, "dungbeetle_ult") && Va(sim, owner, "dungbeetle_ult");
  dbSetBallTierBuff(sim, owner, 0);
  owner.rt.dbTurnRate = 0;
  _o(sim, owner);
  dbStartUltCd(owner);
  if (!owner.alive) {
    dbReleaseSwallowed(sim, st.swallowed, owner.pos);
    return;
  }
  dbExplodeBall(sim, owner, Cs(owner.pos), st.tier, st.ballHp, st.lv, "ult", st.swallowed);
}

tu("dungbeetle", {
  onConsumeItem(n, t) {
    if (!t.alive) return;
    Kj(n, 2.2, () => {
      if (!t.alive) return;
      ds(n, "maggot_fart", t.pos, t.team, { unitId: t.id });
      dbSpawnFreshPoop(n, t, t.pos, 0.55);
    });
  },
  onDeath(n, t) {
    if (t.h._dbUlt) dbUltExplode(n, t);
    const pb = dbPushBall(n, t);
    if (pb) dbParkBall(n, t, pb, dbP.dropLockSec || 1.0, !1);
    if (t.h._dbDig) dbCancelDig(n, t, !1);
    t.chargeBar = null;
    dbClearPushingState(n, t, !1);
  },
  onTick(n, t, e) {
    const dt = e || 0.05;
    maggotUpdatePoops(n, dt);
    if (!t.alive) {
      t.chargeBar = null;
      return;
    }
    const lx = t.h._dbPrevX ?? t.pos.x,
      ly = t.h._dbPrevY ?? t.pos.y,
      stepDist = Math.hypot(t.pos.x - lx, t.pos.y - ly);
    t.h._dbPrevX = t.pos.x;
    t.h._dbPrevY = t.pos.y;
    t.h._dbMoveSpeed = dt > 1e-4 ? stepDist / dt : 0;

    // 拾球后 70% 减速在 3 秒内线性衰减
    const pSlow = Dh(t, "dungbeetle_pickup_slow");
    if (pSlow) {
      const dur = Math.max(0.1, pSlow.duration || dbP.pickupSlowDur || 3.0),
        nextVal = Math.max(0, (dbP.pickupSlow || 0.7) * (pSlow.timeLeft / dur));
      if (Math.abs(nextVal - pSlow.value) > 0.015) {
        pSlow.value = nextVal;
        _o(n, t);
      }
    }

    // 校验推球状态与独立粪球单位同步
    if (Ba(t, "dungbeetle_pushing") && !dbPushBall(n, t)) {
      dbClearPushingState(n, t, !1);
    }

    // 校验原地刨粪引导：被控制技能打中或被迫位移立刻打断并恢复粪污；同步血条底下的专属黄条
    if (t.h._dbDig) {
      if (dbHasHardCc(t, !0) || t.rt.dash || !Ba(t, "dungbeetle_dig")) {
        dbCancelDig(n, t, !0);
      } else if (t.h._dbDig.poopTier === 1) {
        gy(n, t, t, t.stats.maxHp * 0.036 * e, !1);
        t.mana = Math.min(t.stats.maxMana, t.mana + t.stats.maxMana * 0.042 * e);
      }
    }
    const digBuf = Dh(t, "dungbeetle_dig"),
      pushBall = dbPushBall(n, t),
      ultBuf = Dh(t, "dungbeetle_ult");
    if (digBuf) {
      const ratio = Math.max(0, Math.min(1, 1 - digBuf.timeLeft / Math.max(0.1, digBuf.duration || 2)));
      t.chargeBar = { ratio, full: ratio >= 0.98 };
    } else if (pushBall && pushBall.summon) {
      const th = dbTierThresholds(t),
        tier = Math.max(1, Math.min(4, pushBall.summon.dbTier || 1));
      if (tier >= 4) {
        t.chargeBar = { ratio: 1, full: !0 };
      } else {
        const low = th[tier],
          high = th[tier + 1],
          ratio = Math.max(0, Math.min(1, (pushBall.hp - low) / Math.max(1, high - low)));
        t.chargeBar = { ratio, full: !1 };
      }
    } else if (ultBuf) {
      const ratio = Math.max(0.04, Math.min(1, ultBuf.timeLeft / Math.max(0.1, ultBuf.duration || 3)));
      t.chargeBar = { ratio, full: !0 };
    } else if (t.chargeBar) {
      t.chargeBar = null;
    }

    // 大招人球合一持续撞击与卷人
    if (Ba(t, "dungbeetle_ult") && t.h._dbUlt) {
      const st = t.h._dbUlt,
        uv = Se.dungbeetle.skills.ult.values;
      st.roll += stepDist * (2.6 / Math.max(0.8, st.ballScale || 1));
      if (st.tier >= 3 && stepDist > 0.012) {
        st.trailAcc = (st.trailAcc || 0) + stepDist;
        if (st.trailAcc >= 0.92) {
          st.trailAcc -= 0.92;
          ds(n, "dungbeetle_poop_trail", Cs(t.pos), t.team, {
            unitId: t.id,
            radius: Math.max(1.05, (st.ballRadius || 2.0) * 0.46),
            tier: st.tier,
          });
        }
      }
      const crushDmg = Math.max(18, st.ballHp * uv.crushTickDmgPct * 0.38);
      dbCarrySwallowed(n, t, t.pos, st.swallowed, dt, st, crushDmg, "ult");
      const hitR = (st.ballRadius || 1.2) + 0.55;
      for (const foe of Pr(n, t.pos, hitR, ia(t.team))) {
        if (st.swallowed.has(foe.id) || foe.summon?.dbBall) continue;
        if (st.tier < 4) {
          if (foe.kind === "hero") {
            dbUltExplode(n, t);
            return;
          }
          const hitDmg = 28 + st.ballHp * 0.09,
            dealt = zh(n, t, foe, hitDmg, "physical", "ult");
          applyPoopFilter(n, foe, dealt || hitDmg, 0.45, !1);
          foe.alive && dbSwallowUnit(n, t, t.pos, st.swallowed, foe);
        } else {
          const hitDmg = 34 + st.ballHp * 0.06,
            dealt = zh(n, t, foe, hitDmg, "physical", "ult");
          applyPoopFilter(n, foe, dealt || hitDmg, 0.5, !1);
          foe.alive && dbSwallowUnit(n, t, t.pos, st.swallowed, foe);
          ds(n, "dungbeetle_ball_hit", foe.pos, t.team, { unitId: t.id, targetId: foe.id, radius: hitR });
        }
      }
    }
  },
});

Oi("dungbeetle", "s1", {
  canCast(sim, caster) {
    if (Ba(caster, "dungbeetle_dig") || Ba(caster, "dungbeetle_ult")) return "disabled";
    return null;
  },
  cast(n) {
    const { sim: t, caster: e } = n,
      pb = dbPushBall(t, e);
    // 主动 2：推球状态下沿当前朝向顶出去（滚速降低 40%），虫体退回球后
    if (pb && pb.summon) {
      const sm = pb.summon,
        fx = Math.cos(e.facing),
        fy0 = Math.sin(e.facing),
        rp = dbRearPos(t, e, pb);
      sm.dbPhase = "rolling";
      sm.dirX = fx;
      sm.dirY = fy0;
      sm.left = n.val("rollDist");
      sm.speed = n.val("rollSpeed") + (sm.dbTier >= 4 ? 0.8 : sm.dbTier * 0.2);
      sm.s1Lv = n.level;
      sm.hitIds.clear();
      sm.swallowed.clear();
      sm.crushAcc = 0;
      sm.trailAcc = 0;
      sm.dbMoving = !0;
      e.pos.x = rp.x;
      e.pos.y = rp.y;
      e.prevPos.x = rp.x;
      e.prevPos.y = rp.y;
      e.h._dbPrevX = rp.x;
      e.h._dbPrevY = rp.y;
      dbClearPushingState(t, e, !1);
      dbStartS1Cd(e);
      ds(t, "dungbeetle_ball_push", pb.pos, e.team, { unitId: e.id, dir: { x: fx, y: fy0 } });
      return;
    }

    // 主动 1：原地刨粪 2 秒起 1 层球；贴着粪污每高一层多刨 2 秒并将粪污逐渐抽小吸收
    const detectR = n.val("poopDetectR"),
      list = maggotPoopList(t);
    let bestPoop = null,
      bestScore = -1;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (p.removed || p.state !== "idle") continue;
      const dist = Math.hypot(p.pos.x - e.pos.x, p.pos.y - e.pos.y);
      if (dist > detectR + p.radius) continue;
      const score = (p.tier | 0) * 100 - dist;
      if (score > bestScore) {
        bestScore = score;
        bestPoop = p;
      }
    }
    let poopTier = 0;
    const digBase = n.val("digBaseSec");
    if (bestPoop) {
      poopTier = Math.max(1, Math.min(3, bestPoop.tier | 0));
      const pPos = Cs(bestPoop.pos),
        totalDur = digBase + poopTier * n.val("digPerTierSec");
      bestPoop.state = "draining";
      bestPoop.animT = 0;
      bestPoop.animDur = totalDur;
      bestPoop.drainOwnerId = e.id;
      bestPoop.startX = bestPoop.pos.x;
      bestPoop.startY = bestPoop.pos.y;
      maggotSetObs(t, bestPoop, !1);
      ds(t, "dungbeetle_poop_eat", pPos, e.team, { unitId: e.id, to: Cs(e.pos), tier: poopTier });
    }
    const targetTier = Math.min(4, 1 + poopTier),
      digDur = digBase + poopTier * n.val("digPerTierSec");
    e.h._dbS1CdMax = e.skills.s1.cdMax;
    e.skills.s1.cd = digDur + 0.1;
    e.rt.path = null;
    e.h._dbDig = { targetTier, lv: n.level, poopRef: bestPoop, poopTier };
    e.chargeBar = { ratio: 0, full: !1 };
    ds(t, "dungbeetle_dig_dash", e.pos, e.team, { unitId: e.id, dir: { x: Math.cos(e.facing), y: Math.sin(e.facing) } });
    Wn(t, e, "dungbeetle_dig", {
      duration: digDur,
      sourceId: e.id,
      key: "dungbeetle_dig",
      merge: "replace",
      onExpire(s, u) {
        const dg = u.h._dbDig;
        u.h._dbDig = null;
        u.chargeBar = null;
        if (!u.alive || !dg) return;
        if (dg.poopRef && !dg.poopRef.removed) maggotRemovePoop(s, dg.poopRef);
        if (dg.poopTier > 0) gy(s, u, u, u.stats.maxHp * 0.045 * dg.poopTier, !1);
        dbSpawnBall(s, u, dg.targetTier, Cs(u.pos));
        if (u.skills?.s1) u.skills.s1.cd = 0.35;
        ds(s, "dungbeetle_ball_catch", u.pos, u.team, { unitId: u.id });
      },
    });
    _o(t, e);
  },
});

Oi("dungbeetle", "s2", {
  movement: !0,
  noAnim: !0,
  canCast(sim, caster) {
    if (Ba(caster, "dungbeetle_ult")) return "disabled";
    return null;
  },
  cast(n) {
    const { sim: t, caster: e } = n,
      pb = dbPushBall(t, e),
      wasPushing = !!pb,
      leftBallId = pb ? pb.id : -1;
    if (Ba(e, "dungbeetle_dig")) dbCancelDig(t, e, !1);
    if (pb) {
      dbParkBall(t, e, pb, dbP.dropLockSec || 1.0, !0);
    }
    const maxDist = wasPushing ? n.val("pushLeapRange") : n.val("bareLeapRange"),
      tp = n.targetPos,
      aimDist = tp ? Math.hypot(tp.x - e.pos.x, tp.y - e.pos.y) : maxDist,
      leapDist = Math.max(1.8, Math.min(maxDist, aimDist)),
      dst = { x: e.pos.x + n.dir.x * leapDist, y: e.pos.y + n.dir.y * leapDist },
      dur = Math.max(0.32, Math.min(0.82, leapDist / n.val("leapSpeed"))),
      dmg = oa(n, "damage", { ad: "adRatio", hp: "hpRatio" }),
      landR = n.val("landRadius"),
      slowVal = n.val("slow"),
      slowDur = n.val("slowDur");

    e.facing = Math.atan2(n.dir.y, n.dir.x);
    vS(t, e, "leap", dur, !0);
    ds(t, "dungbeetle_wing_leap", e.pos, e.team, { unitId: e.id, to: dst });
    fW(t, e, dst.x, dst.y, dur, () => {
      if (!e.alive) return;
      ds(t, "dungbeetle_ball_slam", e.pos, e.team, { unitId: e.id, radius: landR, tier: 1 });
      for (const foe of Pr(t, e.pos, landR, ia(e.team))) {
        zh(t, e, foe, dmg, "physical", "s2");
        foe.alive && tr(t, foe, slowVal, slowDur, e, "dungbeetle_s2");
      }
      // 落点跳到另一颗己方粪球上：立刻刷新二技能冷却并接手推球
      const balls = dbOwnerBalls(t, e.id);
      let hitBall = null,
        bestD = Infinity;
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        if (b.id === leftBallId || b.summon.dbPhase !== "parked") continue;
        const d = Math.hypot(b.pos.x - e.pos.x, b.pos.y - e.pos.y);
        if (d <= b.radius + 1.9 && d < bestD) {
          bestD = d;
          hitBall = b;
        }
      }
      if (hitBall) {
        if (e.skills?.s2) e.skills.s2.cd = 0;
        dbAdoptBall(t, e, hitBall, !0);
        ds(t, "dungbeetle_ball_catch", e.pos, e.team, { unitId: e.id });
      }
    });
  },
});

Oi("dungbeetle", "ult", {
  canCast(sim, caster) {
    if (Ba(caster, "dungbeetle_ult")) return null;
    return dbPushBall(sim, caster) ? null : "no_target";
  },
  cast(n) {
    const { sim: t, caster: e } = n;
    if (Ba(e, "dungbeetle_ult")) {
      dbUltExplode(t, e);
      return;
    }
    const pb = dbPushBall(t, e);
    if (!pb || !pb.summon) return;
    const sm = pb.summon,
      tier = Math.max(1, sm.dbTier || 1),
      ballHp = Math.max(1, pb.hp),
      ballRadius = pb.radius,
      ballScale = sm.dbTargetScale || dbScaleForHp(e, ballHp),
      dur = n.val("duration"),
      msBonus = n.val("msBonus"),
      shieldVal = ballHp * n.val("shieldBallHpRatio");

    sm.consumed = !0;
    dbSetObstacle(t, pb, !1);
    nj(t, pb, null);

    dbClearPushingState(t, e, !0);
    dbSetBallTierBuff(t, e, tier);
    e.h._dbUltCdMax = e.skills.ult.cdMax;
    e.skills.ult.cd = 0.3;
    e.rt.dbTurnRate = n.val("turnRate");
    e.h._dbUlt = {
      tier,
      ballHp,
      ballRadius,
      ballScale,
      lv: n.level,
      roll: sm.dbRoll || 0,
      crushAcc: 0,
      trailAcc: 0,
      swallowed: new Set(),
      exploded: !1,
    };

    jj(t, e, shieldVal, dur, e, "dungbeetle_ult_shield");
    Wn(t, e, "dungbeetle_ult", {
      duration: dur,
      value: msBonus,
      sourceId: e.id,
      key: "dungbeetle_ult",
      merge: "replace",
      onExpire(s, u) {
        dbUltExplode(s, u);
      },
    });
    _o(t, e);
    ds(t, "dungbeetle_ult_start", e.pos, e.team, { unitId: e.id, radius: ballRadius + 1.4 });
  },
});


const Ic = Se.xingli.passive.values,
  H6 = E0("xingli", "s1"),
  $6 = 3,
  bS = 1.7,
  rq = 0.2;

tu("xingli", {
  onSkillHit(n, t, e) {
    if (!e.alive || Ss(e)) return;
    const s = Wn(n, e, "xingli_mark", { duration: Ic.duration, maxStacks: Ic.stacks, sourceId: t.id });
    if (!s || s.stacks < Ic.stacks) return;
    (fj(n, e, s), ds(n, "xingli_passive_burst", e.pos, t.team, { unitId: t.id, targetId: e.id }));
    let i = e.stats.maxHp * Ic.hpRatio;
    (e.kind !== "hero" && (i = Math.min(i, Ic.cap)), Gj(n, e, Ic.stun, t), gS(n, t, e, i, "magic"));
  },
});

Oi("xingli", "s1", {
  aimSpeed: $a("xingli", "s1", "speed"),
  aimLead: H6,
  cast(n) {
    const { sim: t, caster: e } = n;
    Wm(n, H6, () => {
      const s = oa(n, "damage", { ap: "apRatio" });
      (ds(t, "xingli_s1_cast", e.pos, e.team, { unitId: e.id, dir: Cs(n.dir) }),
        my(t, {
          visual: "xingli_s1",
          owner: e,
          from: e.pos,
          dir: n.dir,
          speed: n.val("speed"),
          range: n.range,
          radius: n.width * 0.5,
          pierce: !0,
          filter: ia(e.team),
          onHit(i, a, o) {
            zh(i, e, o, s, "magic", n.slot);
          },
        }));
    });
  },
});

Oi("xingli", "s2", {
  aimLead: $a("xingli", "s2", "delay"),
  cast(n) {
    const { sim: t, caster: e } = n,
      s = Cs(n.targetPos),
      i = n.val("delay");
    (Zo(t, { visual: "telegraph", owner: e, pos: s, radius: n.radius, duration: i }),
      Zo(t, {
        visual: "xingli_s2_well",
        owner: e,
        pos: s,
        radius: n.radius,
        duration: i,
        onEnd(a, o, r) {
          if (!r) return;
          const l = oa(n, "damage", { ap: "apRatio" });
          ds(a, "xingli_s2_burst", o.pos, e.team, { unitId: e.id, radius: o.radius });
          for (const c of Pr(a, o.pos, o.radius, ia(e.team)))
            (wo(n, c, l, "magic"),
              c.alive &&
                (Yj(a, c, o.pos, n.val("pull")), tr(a, c, n.val("slow"), n.val("slowDur"), e, "xingli_s2")));
        },
      }));
  },
});

function lq(n, t, e) {
  const s = Math.sqrt(n.rng.next()) * Math.max(0, e - bS * 0.5),
    i = n.rng.next() * Math.PI * 2;
  return { x: t.x + Math.cos(i) * s, y: t.y + Math.sin(i) * s };
}

function G6(n, t, e, s, i) {
  const { sim: a } = n,
    o = oa(n, "damage", { ap: "apRatio" });
  for (let r = 0; r < $6; r++) {
    const l = lq(a, e, s),
      c = () => ds(a, "xingli_meteor", l, t.team, { unitId: t.id, radius: bS });
    r === 0 ? c() : Kj(a, (i * r) / $6, c);
  }
  for (const r of Pr(a, e, s, ia(t.team)))
    (wo(n, r, o, "magic"), tr(a, r, n.val("slow"), n.val("slowDur"), t, "xingli_ult"));
}

Oi("xingli", "ult", {
  aimLead: $a("xingli", "ult", "delay") + rq,
  cast(n) {
    const { sim: t, caster: e } = n,
      s = Cs(n.targetPos),
      i = n.val("duration"),
      a = n.val("waves"),
      o = i / a;
    (ds(t, "xingli_ult_cast", e.pos, e.team, { unitId: e.id }),
      Zo(t, {
        visual: "telegraph",
        owner: e,
        pos: s,
        radius: n.radius,
        duration: n.val("delay"),
        onEnd(r, l, c) {
          if (!c) return;
          let f = 1;
          const d = Zo(r, {
            visual: "xingli_ult_storm",
            owner: e,
            pos: s,
            radius: n.radius,
            duration: i,
            tickInterval: o,
            onTick(h, u) {
              f >= a || (f++, G6(n, e, u.pos, u.radius, o));
            },
          });
          G6(n, e, d.pos, d.radius, o);
        },
      }));
  },
});

const u0 = Se.fengling.passive.values,
  V6 = E0("fengling", "s1"),
  cq = 0.2;

tu("fengling", {
  statMods(n, t, e) {
    const s = am(t, "fengling_gale");
    s <= 0 || ((e.asPct += s * u0.asPerStack), s >= u0.maxStacks && (e.movePct += u0.haste));
  },
  modifyBasicAttack(n, t, e, s) {
    Ss(e) ||
      (am(t, "fengling_gale") >= u0.maxStacks && (s.bonus += u0.bonus + u0.bonusPerLevel * t.level),
      Ba(t, "fengling_crit") && (s.forceCrit = !0));
  },
  onBasicAttackHit(n, t, e) {
    (Wn(n, t, "fengling_gale", { duration: u0.duration, maxStacks: u0.maxStacks, sourceId: t.id }),
      Ss(e) || Va(n, t, "fengling_crit"));
  },
});

Oi("fengling", "s1", {
  aimSpeed: $a("fengling", "s1", "speed"),
  aimLead: V6,
  cast(n) {
    const { sim: t, caster: e } = n;
    Wm(n, V6, () => {
      const s = oa(n, "damage", { ad: "adRatio" });
      (ds(t, "fengling_s1_cast", e.pos, e.team, { unitId: e.id, dir: Cs(n.dir) }),
        my(t, {
          visual: "fengling_s1",
          owner: e,
          from: e.pos,
          dir: n.dir,
          speed: n.val("speed"),
          range: n.range,
          radius: n.width * 0.5,
          pierce: !0,
          filter: ia(e.team),
          onHit(i, a, o) {
            return o.kind !== "hero"
              ? (zh(i, e, o, s * n.val("minionRatio"), "physical", n.slot), !1)
              : (zh(i, e, o, s, "physical", n.slot),
                tr(i, o, n.val("slow"), n.val("slowDur"), e, "fengling_s1"),
                !0);
          },
        }));
    });
  },
});

Oi("fengling", "s2", {
  aim: "facing",
  movement: !0,
  noAnim: !0,
  lockTime: 0,
  cast(n) {
    const { sim: t, caster: e } = n,
      s = Cs(e.pos);
    (ds(t, "fengling_s2_dash", s, e.team, {
      unitId: e.id,
      from: s,
      to: by(t, e, n.dir, n.range),
      dir: Cs(n.dir),
    }),
      Hm(t, e, {
        dir: n.dir,
        distance: n.range,
        speed: n.val("dashSpeed"),
        onEnd() {
          e.alive &&
            (Vj(t, e, n.val("haste"), n.val("hasteDur"), e, "fengling_s2"),
            Wn(t, e, "fengling_crit", { duration: n.val("critWindow"), sourceId: e.id, merge: "replace" }));
        },
      }));
  },
});

Oi("fengling", "ult", {
  aimLead: $a("fengling", "ult", "delay") + cq,
  cast(n) {
    const { sim: t, caster: e } = n,
      s = Cs(n.targetPos),
      i = n.val("duration"),
      a = n.val("tick"),
      o = Math.round(i / a);
    (ds(t, "fengling_ult_cast", e.pos, e.team, { unitId: e.id }),
      Zo(t, {
        visual: "telegraph",
        owner: e,
        pos: s,
        radius: n.radius,
        duration: n.val("delay"),
        onEnd(r, l, c) {
          if (!c) return;
          let f = 0;
          const d = (u) => {
              f++;
              const m = oa(n, "damage", { ad: "adRatio" });
              ds(t, "fengling_ult_tick", u.pos, e.team, { unitId: e.id, radius: u.radius });
              for (const x of Pr(t, u.pos, u.radius, ia(e.team)))
                (wo(n, x, m, "physical"), tr(t, x, n.val("slow"), n.val("slowDur"), e, "fengling_ult"));
            },
            h = Zo(r, {
              visual: "fengling_ult_rain",
              owner: e,
              pos: s,
              radius: n.radius,
              duration: i,
              tickInterval: a,
              onTick(u, m) {
                f < o && d(m);
              },
            });
          d(h);
        },
      }));
  },
});

const n1 = Se.yeque.passive.values,
  W6 = E0("yeque", "s2"),
  fq = 3,
  dq = 0.3;

tu("yeque", {
  modifyDamageDealt(n, t, e, s) {
    Ss(e) ||
      (e.hp < e.stats.maxHp * n1.threshold && (s.amount *= 1 + n1.bonus),
      e.kind === "monster" && (s.amount *= 1 + n1.monsterBonus));
  },
  onTakedown(n, t) {
    (O6(t, "s1"),
      O6(t, "s2"),
      t.alive &&
        (xS(n, t, t, t.stats.maxHp * n1.healHpRatio, !0),
        Wn(n, t, "yeque_shadow", { duration: fq, sourceId: t.id, merge: "replace" })));
  },
});

Oi("yeque", "s1", {
  movement: !0,
  noAnim: !0,
  lockTime: 0,
  aimSpeed: $a("yeque", "s1", "dashSpeed"),
  cast(n) {
    const { sim: t, caster: e } = n,
      s = Cs(e.pos);
    let i = !1;
    (ds(t, "yeque_s1_dash", s, e.team, {
      unitId: e.id,
      from: s,
      to: by(t, e, n.dir, n.range),
      dir: Cs(n.dir),
    }),
      Hm(t, e, {
        dir: n.dir,
        distance: n.range,
        speed: n.val("dashSpeed"),
        hitRadius: n.width * 0.5,
        filter: ia(e.team),
        onHit(a) {
          const o = a.kind === "hero";
          (wo(n, a, oa(n, "damage", { ad: "adRatio" }), "physical"),
            o && !i && ((i = !0), tq(e, "s1", n.val("refund"))));
        },
      }));
  },
});

Oi("yeque", "s2", {
  aimSpeed: $a("yeque", "s2", "speed"),
  aimLead: W6,
  cast(n) {
    const { sim: t, caster: e } = n;
    Wm(n, W6, () => {
      const s = oa(n, "damage", { ad: "adRatio" }),
        i = Math.round(n.val("blades")),
        a = n.val("spread"),
        o = Math.atan2(n.dir.y, n.dir.x),
        r = new Set();
      ds(t, "yeque_s2_cast", e.pos, e.team, { unitId: e.id, dir: Cs(n.dir) });
      for (let l = 0; l < i; l++) {
        const c = o + (l - (i - 1) * 0.5) * a;
        my(t, {
          visual: "yeque_s2",
          owner: e,
          from: e.pos,
          dir: { x: Math.cos(c), y: Math.sin(c) },
          speed: n.val("speed"),
          range: n.range,
          radius: n.width * 0.5,
          filter: ia(e.team),
          onHit(f, d, h) {
            const u = r.has(h.id) ? n.val("repeatRatio") : 1;
            (r.add(h.id),
              zh(f, e, h, s * u, "physical", n.slot),
              tr(f, h, n.val("slow"), n.val("slowDur"), e, "yeque_s2"));
          },
        });
      }
    });
  },
});

Oi("yeque", "ult", {
  movement: !0,
  cast(n) {
    const { sim: t, caster: e } = n,
      s = n.target;
    if (!s) return;
    const i = Cs(e.pos);
    (ds(t, "yeque_ult_vanish", i, e.team, { unitId: e.id, targetId: s.id }),
      Wn(t, e, "untargetable", {
        duration: n.val("vanish"),
        sourceId: e.id,
        key: "yeque_ult",
        merge: "replace",
        onExpire() {
          if (!e.alive || !s.alive || t.byId.get(s.id) !== s) return;
          const a = s.facing + Math.PI,
            o = s.radius + e.radius + dq,
            r = Cs(Xj(t, e, { x: s.pos.x + Math.cos(a) * o, y: s.pos.y + Math.sin(a) * o }));
          (Qj(e, s.pos),
            ds(t, "yeque_ult_strike", s.pos, e.team, { unitId: e.id, targetId: s.id, from: i, to: r }));
          const l = oa(n, "damage", { ad: "adRatio" }) + n.val("missingRatio") * (s.stats.maxHp - s.hp);
          wo(n, s, l, "physical");
        },
      }));
  },
});

const hq = 0.35,
  uq = 4,
  pq = 60,
  mq = 5,
  Xl = (n) => n.passive?.value ?? 0,
  jm = (n) => n.passive?.value2 ?? 0;

ql("onhit_magic", (n) => ({
  modifyBasicAttack(t, e, s, i) {
    Ss(s) || (i.bonusMagic += Xl(n));
  },
}));

ql("thorns", (n) => ({
  onDamageTaken(t, e, s, i, a) {
    a.kind !== "basic" || !s || !s.alive || Ss(s) || gS(t, e, s, i * Xl(n), "magic");
  },
}));

ql("spell_slow", (n) => ({
  onSkillHit(t, e, s) {
    s.alive && Wn(t, s, "slow", { duration: jm(n), value: Xl(n), sourceId: e.id, key: "item_frost", _fromItem: !0 });
  },
}));

ql("regen_ooc", (n) => ({
  onTick(t, e, s) {
    e.inCombat ||
      e.hp >= e.stats.maxHp ||
      t.state.time - e.lastHitTime < mq ||
      (e.hp = Math.min(e.stats.maxHp, e.hp + e.stats.maxHp * Xl(n) * s));
  },
}));

ql("cripple_aura", (n) => ({
  onDamageTaken(t, e, s, i, a) {
    a.kind !== "basic" || !s || !s.alive || Ss(s) || Wj(t, s, -Xl(n), jm(n), e, "item_cripple");
  },
}));

ql("execute_bonus", (n) => ({
  modifyDamageDealt(t, e, s, i) {
    Ss(s) || (s.hp < s.stats.maxHp * jm(n) && (i.amount *= 1 + Xl(n)));
  },
}));

ql("spell_shield", (n) => ({
  onDamageTaken(t, e) {
    !e.alive ||
      e.hp >= e.stats.maxHp * hq ||
      (eq(t, e, "item_spell_shield", pq) && jj(t, e, Xl(n) + jm(n) * e.level, uq, e, "item_spell_shield"));
  },
}));

// 饭盒 / 野生狗奶：挨打回蓝，耗蓝回血。两个方向都是"资源互换"，
// 所以被动只跟法力挂钩，不需要额外状态。
ql("mana_battery", (n) => ({
  onDamageTaken(t, e, s, i) {
    e.alive && i > 0 && (e.mana = Math.min(e.stats.maxMana, e.mana + i * Xl(n)));
  },
  onManaSpent(t, e, s) {
    s > 0 && e.alive && e.hp < e.stats.maxHp && xS(t, e, e, s * jm(n));
  },
}));

// ── 新增实用市井装备被动 ──
ql("grievous_phys", (n) => ({
  onBasicAttackHit(t, e, s) {
    if (!s || !s.alive || Ss(s)) return;
    Wn(t, s, "grievous", { duration: jm(n) || 3, value: Xl(n) || 0.4, sourceId: e.id, key: "item_grievous" });
    if (n.tier >= 3) gS(t, e, s, 18, "physical");
  },
  onSkillHit(t, e, s, i, a) {
    if (!s || !s.alive || Ss(s) || a?.dtype !== "physical") return;
    Wn(t, s, "grievous", { duration: jm(n) || 3, value: Xl(n) || 0.4, sourceId: e.id, key: "item_grievous" });
  },
}));

ql("grievous_mag", (n) => ({
  onSkillHit(t, e, s) {
    if (!s || !s.alive || Ss(s)) return;
    Wn(t, s, "grievous", { duration: jm(n) || 3, value: Xl(n) || 0.4, sourceId: e.id, key: "item_grievous" });
  },
}));

ql("spellblade", (n) => ({
  onSkillCast(t, e) {
    const cd = n.tier >= 3 ? 1.8 : 2.0;
    eq(t, e, "item_spellblade_cd", cd) &&
      Wn(t, e, "item_spellblade", { duration: 5, value: Xl(n), sourceId: e.id, key: "item_sb", merge: "replace" });
  },
  modifyBasicAttack(t, e, s, i) {
    if (!Ba(e, "item_spellblade")) return;
    Va(t, e, "item_spellblade");
    const baseAd = e.rt?.base?.ad ?? e.stats.ad;
    i.bonusPhysical += baseAd * Xl(n);
    const ms = jm(n);
    if (ms > 0) Wn(t, e, "haste", { duration: 2, value: ms, sourceId: e.id, key: "item_sb_ms", merge: "replace" });
  },
}));

ql("maxhp_burn", (n) => ({
  onSkillHit(t, e, s) {
    if (!s || !s.alive || Ss(s)) return;
    const rate = Xl(n) || 0.02,
      dur = jm(n) || 3;
    Wn(t, s, "item_burn", {
      duration: dur,
      value: rate,
      sourceId: e.id,
      key: "item_burn",
      merge: "replace",
      tickInterval: 0.5,
      onTick(sim, unit, bf) {
        if (!unit.alive) return;
        const src = sim.byId.get(bf.sourceId) ?? e;
        const cap = unit.kind === "monster" ? 60 : 9999;
        const dmg = Math.min(cap, unit.stats.maxHp * rate * 0.5);
        dmg > 0 && gS(sim, src, unit, dmg, "magic", !0);
      },
    });
  },
}));

const isMeleeHero = (u) => (u.rt?.base?.attackRange ?? u.stats.attackRange) <= 3.5;
const bonusAdOf = (u) => Math.max(0, u.stats.ad - (u.rt?.base?.ad ?? u.stats.ad));

ql("onhit_hp_pct", (n) => ({
  modifyBasicAttack(t, e, s, i) {
    if (!s || !s.alive || Ss(s)) return;
    const basePct = Xl(n) || 0.06;
    const pct = isMeleeHero(e) ? basePct : basePct * (2 / 3);
    const raw = s.hp * pct;
    i.bonusPhysical += s.kind === "monster" ? Math.min(60, raw) : raw;
  },
  onBasicAttackHit(t, e, s) {
    if (!s || !s.alive || Ss(s)) return;
    if (!eq(t, e, "item_washer_ms_cd", 3)) return;
    const ms = jm(n) || 0.1;
    Wn(t, e, "haste", { duration: 1.5, value: ms, sourceId: e.id, key: "item_washer_ms", merge: "replace" });
  },
}));

ql("lifeline_ad", (n) => ({
  onDamageTaken(t, e) {
    if (!e.alive || e.hp >= e.stats.maxHp * 0.35) return;
    if (eq(t, e, "item_lifeline_ad", 55)) {
      jj(t, e, Xl(n) + jm(n) * e.level, 4, e, "item_lifeline_ad");
      Wn(t, e, "haste", { duration: 4, value: 0.25, sourceId: e.id, key: "item_lifeline_ms", merge: "replace" });
    }
  },
}));

ql("revive", (n) => ({
  onLethal(t, e) {
    if (!eq(t, e, "item_revive", 180)) return !1;
    const dur = jm(n) || 2.5,
      healRatio = Xl(n) || 0.45;
    e.hp = 1;
    qj(t, e, ["stun", "root", "silence", "slow", "airborne", "magnet_ult_victim"]);
    Wn(t, e, "stasis", { duration: dur, sourceId: e.id, key: "item_revive_stasis", merge: "replace" });
    Wn(t, e, "item_revive", {
      duration: dur,
      sourceId: e.id,
      key: "item_revive",
      merge: "replace",
      onExpire(sim, unit) {
        if (!unit.alive) return;
        const targetHp = Math.max(unit.hp, unit.stats.maxHp * healRatio);
        unit.hp = Math.min(unit.stats.maxHp, targetHp);
        sim.emit({ type: "heal", targetId: unit.id, amount: Math.round(unit.hp), pos: { x: unit.pos.x, y: unit.pos.y } });
        sim.fx("buff_gain", unit.pos, unit.team, { unitId: unit.id });
      },
    });
    t.fx("buff_gain", e.pos, e.team, { unitId: e.id });
    return !0;
  },
}));

// ── 大件全覆盖唯一被动（小件可升级至大件）──
// 1. 大喇叭 / 收音机：缩短大招冷却，收音机施放大招后获得短时加速
ql("ult_cdr", (n) => ({
  statMods(t, e, s) {
    s.ultCdr += Xl(n);
  },
  onSkillCast(t, e, slot) {
    const ms = jm(n);
    slot === "ult" && ms > 0 && Wn(t, e, "haste", { duration: 2, value: ms, sourceId: e.id, key: "item_ult_ms", merge: "replace" });
  },
}));

// 2. 打火机 / 煤气喷枪：普攻点燃目标（远程伤害 60%，按额外物攻加成）
ql("aa_burn", (n) => ({
  modifyBasicAttack(t, e, s, i) {
    if (n.tier >= 3 && s && !Ss(s) && Ba(s, "item_aa_burn")) {
      i.mult *= isMeleeHero(e) ? 1.06 : 1.03;
    }
  },
  onBasicAttackHit(t, e, s) {
    if (!s || !s.alive || Ss(s)) return;
    const scale = isMeleeHero(e) ? 1 : 0.6;
    const dps = (Xl(n) + bonusAdOf(e) * jm(n)) * scale;
    const dur = n.tier >= 3 ? 3 : 2.5;
    Wn(t, s, "item_aa_burn", {
      duration: dur,
      value: dps,
      sourceId: e.id,
      key: `item_aa_burn_${e.id}`,
      merge: "replace",
      tickInterval: 0.5,
      onTick(sim, unit, bf) {
        if (!unit.alive) return;
        const src = sim.byId.get(bf.sourceId) ?? e;
        const dmg = Math.min(unit.kind === "monster" ? 60 : 9999, (bf.value || dps) * 0.5);
        dmg > 0 && gS(sim, src, unit, dmg, "magic", !0);
      },
    });
  },
}));

// 2b. 拆迁大锤：仅限近战英雄生效，拆塔加伤 + 每第 3 下普攻触发重砸与范围溅射
ql("demolish_smash", (n) => ({
  modifyBasicAttack(t, e, s, i) {
    if (!isMeleeHero(e)) return;
    if (Ss(s)) i.mult *= 1.2;
  },
  onBasicAttackHit(t, e, s) {
    if (!isMeleeHero(e) || !s || !s.alive || Ss(s)) return;
    if (Ba(e, "item_smash_ready")) {
      Va(t, e, "item_smash_ready");
      e.h.itemSmashCnt = 0;
      if (!eq(t, e, "item_demolish_smash", 2.5)) return;
      const bonus = Xl(n) + bonusAdOf(e) * jm(n),
        enemyTeam = ia(e.team);
      gS(t, e, s, bonus, "physical");
      for (const u of Pr(t, s.pos, 2.6, (v) => v.alive && v.id !== s.id && v.team === enemyTeam && !Ss(v))) {
        gS(t, e, u, bonus * 0.5, "physical");
      }
      t.fx("item_smash_hit", s.pos, e.team, { unitId: e.id, targetId: s.id, radius: 2.6 });
      return;
    }
    e.h.itemSmashCnt = (e.h.itemSmashCnt || 0) + 1;
    if (e.h.itemSmashCnt >= 2) {
      e.h.itemSmashCnt = 2;
      Wn(t, e, "item_smash_ready", { duration: 6, sourceId: e.id, key: "item_smash_ready", merge: "replace" });
    }
  },
}));

// 3. 防暴盾牌 / 水泥墩：仅硬控敌方英雄时触发额外法术伤害（水泥墩附带回血）
const hardCCSet = new Set(["stun", "airborne", "root", "silence", "xuesong_lifted", "magnet_ult_victim"]);
ql("cc_bonus", (n) => ({
  onApplyCC(t, e, s, ccId) {
    if (!s || !s.alive || s.kind !== "hero" || !hardCCSet.has(ccId)) return;
    const icd = n.tier >= 3 ? 6 : 8;
    if (!eq(t, e, `item_cc_bonus_${s.id}`, icd)) return;
    const dmg = Xl(n) + e.stats.maxHp * jm(n);
    gS(t, e, s, dmg, "magic");
    t.fx("item_cc_proc", s.pos, e.team, { unitId: e.id, targetId: s.id });
    if (n.tier >= 3 && e.alive) xS(t, e, e, e.stats.maxHp * 0.03, !0);
  },
}));

// 4. 唢呐：技能命中处于硬控或致盲状态的敌人时触发额外法术伤害（普通减速不触发）
const suonaCCIds = ["stun", "airborne", "root", "silence", "blind", "xuesong_lifted", "magnet_ult_victim"];
ql("cc_amplify", (n) => ({
  onSkillHit(t, e, s) {
    if (!s || !s.alive || Ss(s)) return;
    let isCC = !1;
    for (let k = 0; k < suonaCCIds.length; k++) {
      if (Ba(s, suonaCCIds[k])) {
        isCC = !0;
        break;
      }
    }
    if (!isCC || !eq(t, e, `item_cc_amp_${s.id}`, 6)) return;
    const dmg = Xl(n) + e.stats.ap * jm(n);
    gS(t, e, s, dmg, "magic");
    t.fx("item_suona_burst", s.pos, e.team, { unitId: e.id, targetId: s.id });
  },
}));

// 5. 大扳手 / 撬棍：普攻或物理技能叠层降低目标护甲
ql("armor_shred", (n) => ({
  onBasicAttackHit(t, e, s) {
    if (!s || !s.alive || Ss(s)) return;
    Wn(t, s, "item_armor_shred", {
      duration: 3.5,
      value: Xl(n),
      stacks: 1,
      maxStacks: jm(n) || 3,
      sourceId: e.id,
      key: "item_armor_shred",
    });
  },
  onSkillHit(t, e, s, i, a) {
    if (!s || !s.alive || Ss(s) || a?.dtype !== "physical") return;
    Wn(t, s, "item_armor_shred", {
      duration: 3.5,
      value: Xl(n),
      stacks: 1,
      maxStacks: jm(n) || 3,
      sourceId: e.id,
      key: "item_armor_shred",
    });
  },
}));

// 6. 六罐装红牛 / 红牛整箱：普攻吸血溢出转护盾，整箱持盾期间加物攻
ql("overheal_shield", (n) => ({
  statMods(t, e, s) {
    n.tier >= 3 && Dh(e, "shield", "item_overheal_shield") && (s.ad += 12);
  },
  onLifestealOverheal(t, e, over) {
    if (!e.alive || !(over > 0)) return;
    const cap = e.stats.maxHp * Xl(n);
    const cur = Dh(e, "shield", "item_overheal_shield");
    const nextVal = Math.min(cap, (cur ? cur.value : 0) + over);
    nextVal > 0 &&
      Wn(t, e, "shield", {
        duration: jm(n) || 5,
        value: nextVal,
        sourceId: e.id,
        key: "item_overheal_shield",
        merge: "replace",
        _fromItem: !0,
      });
  },
}));

// 7. 板砖：对敌方英雄暴击时附加真实伤害并短时提速（冷却 4 秒）
ql("crit_burst", (n) => ({
  onBasicAttackHit(t, e, s, h, crit) {
    if (!crit || !s || !s.alive || s.kind !== "hero") return;
    if (!eq(t, e, "item_crit_burst", 4)) return;
    Wn(t, e, "haste", { duration: 1.5, value: Xl(n) || 0.15, sourceId: e.id, key: "item_brick_ms", merge: "replace" });
    gS(t, e, s, (jm(n) || 25) + bonusAdOf(e) * 0.15, "true");
    t.fx("item_brick_crit", s.pos, e.team, { unitId: e.id, targetId: s.id });
  },
}));

// 8. 浓敌敌畏：技能降低目标魔抗并提高后续技能伤害（目标环绕绿色毒气）
ql("magic_shred", (n) => ({
  modifyDamageDealt(t, e, s, i) {
    if (i.kind !== "skill" || !s || Ss(s)) return;
    const bf = Dh(s, "item_mr_shred", `mr_${e.id}`);
    bf && (i.amount *= 1 + (jm(n) || 0.06));
  },
  onSkillHit(t, e, s) {
    if (!s || !s.alive || Ss(s)) return;
    Wn(t, s, "item_mr_shred", {
      duration: 3.5,
      value: Xl(n) || 0.15,
      sourceId: e.id,
      key: `mr_${e.id}`,
      merge: "replace",
    });
  },
}));

// 9. 二锅头：技能命中敌方英雄在周围 3.2 米爆开范围法术伤害
ql("ap_echo", (n) => ({
  onSkillHit(t, e, s) {
    if (!s || !s.alive || s.kind !== "hero") return;
    if (!eq(t, e, "item_ap_echo", 8)) return;
    const dmg = Xl(n) + e.stats.ap * jm(n),
      enemyTeam = ia(e.team);
    for (const u of Pr(t, s.pos, 3.2, (v) => v.alive && v.team === enemyTeam && !Ss(v))) {
      gS(t, e, u, dmg, "magic");
    }
    t.fx("item_baijiu_boom", s.pos, e.team, { unitId: e.id, radius: 3.2 });
  },
}));

// 10. 煤气罐：战斗状态下周围 4 米持续灼烧 + 生命值跌破 30% 爆裂
ql("immolate_aura", (n) => ({
  onTick(t, e, dt) {
    if (!e.alive || !e.inCombat) {
      e.h.itemImmolateT = 0;
      return;
    }
    e.h.itemImmolateT = (e.h.itemImmolateT || 0) + dt;
    if (e.h.itemImmolateT < 0.5) return;
    e.h.itemImmolateT -= 0.5;
    const dmg = (Xl(n) + e.stats.maxHp * jm(n)) * 0.5,
      enemyTeam = ia(e.team);
    for (const u of Pr(t, e.pos, 4, (v) => v.alive && v.team === enemyTeam && !Ss(v))) {
      const cap = u.kind === "monster" || u.kind === "minion" ? 30 : 9999;
      gS(t, e, u, Math.min(cap, dmg), "magic", !0);
    }
  },
  onDamageTaken(t, e) {
    if (!e.alive || e.hp >= e.stats.maxHp * 0.3) return;
    if (!eq(t, e, "item_gas_boom", 45)) return;
    const boom = 140 + e.stats.maxHp * 0.05,
      enemyTeam = ia(e.team);
    for (const u of Pr(t, e.pos, 5, (v) => v.alive && v.team === enemyTeam && !Ss(v))) {
      gS(t, e, u, boom, "magic");
    }
    t.fx("item_gas_boom", e.pos, e.team, { unitId: e.id, radius: 5 });
  },
}));

// 11. 消防栓：套盾提供双抗与移速（单目标 6 秒冷却），破盾时向周围喷水减速并造成法术伤害
ql("shield_burst", (n) => ({
  onShieldGiven(t, e, s, shieldBuff) {
    if (!s || !s.alive) return;
    if (eq(t, e, `item_shield_buff_${s.id}`, 6)) {
      Wn(t, s, "item_shield_buff", {
        duration: 2.5,
        value: Xl(n) || 30,
        sourceId: e.id,
        key: "item_shield_buff",
        merge: "replace",
        _fromItem: !0,
      });
      Wn(t, s, "haste", {
        duration: 2.5,
        value: jm(n) || 0.12,
        sourceId: e.id,
        key: "item_shield_ms",
        merge: "replace",
        _fromItem: !0,
      });
    }
    if (shieldBuff && !shieldBuff._onBreak) {
      const casterId = e.id;
      shieldBuff._onBreak = (sim, holder) => {
        if (!holder.alive) return;
        const caster = sim.byId.get(casterId) ?? holder;
        const dmg = 80 + caster.stats.maxHp * 0.03,
          enemyTeam = ia(holder.team);
        for (const u of Pr(sim, holder.pos, 3.5, (v) => v.alive && v.team === enemyTeam && !Ss(v))) {
          gS(sim, caster, u, dmg, "magic");
          Wn(sim, u, "slow", { duration: 1.5, value: 0.25, sourceId: caster.id, key: "item_hydrant_slow", _fromItem: !0 });
        }
        sim.fx("item_hydrant_splash", holder.pos, holder.team, { unitId: holder.id, radius: 3.5 });
      };
    }
  },
}));

// 12. 红糖姜茶：治疗自己或友方英雄时提供移速、攻速与额外生命回复（单目标 6 秒冷却）
ql("heal_haste", (n) => ({
  onHealGiven(t, e, s) {
    if (!s || !s.alive || s.kind !== "hero") return;
    if (!eq(t, e, `item_heal_haste_${s.id}`, 6)) return;
    Wn(t, s, "haste", { duration: 2.5, value: Xl(n) || 0.15, sourceId: e.id, key: "item_tea_ms", merge: "replace" });
    Wn(t, s, "attack_speed", { duration: 2.5, value: jm(n) || 0.18, sourceId: e.id, key: "item_tea_as", merge: "replace" });
    xS(t, e, s, 60 + e.stats.ap * 0.18, !0);
  },
}));

// 13. 拔罐器 / 大号火罐：技能命中敌方英雄叠加法强与技能吸血
ql("vamp_surge", (n) => ({
  onSkillHit(t, e, s) {
    if (!s || s.kind !== "hero") return;
    Wn(t, e, "item_vamp_stack", {
      duration: 4,
      value: Xl(n) || 6,
      stacks: 1,
      maxStacks: jm(n) || 3,
      sourceId: e.id,
      key: "item_vamp_stack",
    });
  },
}));

const Pc = 4,
  Dc = -60,
  La = 30,
  gq = 2.6,
  xq = 1.2;

class yq {
  head = new Int32Array(La * La).fill(-1);
  next = new Int32Array(256);
  items = [];
  index(t, e) {
    let s = ((t - Dc) / Pc) | 0,
      i = ((e - Dc) / Pc) | 0;
    return ((s = s < 0 ? 0 : s >= La ? La - 1 : s), (i = i < 0 ? 0 : i >= La ? La - 1 : i), i * La + s);
  }
  push(t) {
    const e = this.items,
      s = e.length;
    if (s >= this.next.length) {
      const a = new Int32Array(this.next.length * 2);
      (a.set(this.next), (this.next = a));
    }
    e.push(t);
    const i = this.index(t.pos.x, t.pos.y);
    ((this.next[s] = this.head[i]), (this.head[i] = s));
  }
  rebuild(t) {
    (this.head.fill(-1), (this.items.length = 0));
    for (let e = t.length - 1; e >= 0; e--) {
      const s = t[e];
      s.alive && this.push(s);
    }
  }
  insert(t) {
    this.push(t);
  }
  query(t, e, s, i) {
    i.length = 0;
    const a = s + gq + xq;
    let o = ((t - a - Dc) / Pc) | 0,
      r = ((t + a - Dc) / Pc) | 0,
      l = ((e - a - Dc) / Pc) | 0,
      c = ((e + a - Dc) / Pc) | 0;
    ((o = o < 0 ? 0 : o), (l = l < 0 ? 0 : l), (r = r >= La ? La - 1 : r), (c = c >= La ? La - 1 : c));
    const f = this.head,
      d = this.next,
      h = this.items;
    for (let u = l; u <= c; u++)
      for (let m = o; m <= r; m++) for (let x = f[u * La + m]; x >= 0; x = d[x]) i.push(h[x]);
    return i.length;
  }
}

const vq = 6,
  bq = 5e4,
  _q = 0.2;

// 双方阵容：普通模式随机分配玩家到蓝方或红方，双方按职能均衡选人并用最优分路算法配路；
// 自定义模式支持 0~5 任意人数、自由选边/EVE 观战、每单位独立难度/开局经济/禁装。
function buildCustomLineup(customCfg) {
  const isMp = !!customCfg.multiplayer,
    localPeerId = customCfg.localPeerId || null;
  const normSlot = (s) => {
    const isHuman = !!s.isPlayer;
    const isLocal = isMp ? !!s.isLocal || (!!localPeerId && !!s.peerId && s.peerId === localPeerId) : isHuman;
    return {
      heroId: s.heroId && s.heroId in Se ? s.heroId : kr[0],
      skin: s.skin ?? null,
      isPlayer: isHuman,
      isLocal,
      peerId: s.peerId || null,
      playerName: s.playerName || null,
      playerAvatar: s.playerAvatar || null,
      difficulty: s.difficulty || customCfg.difficulty || "normal",
      startGold: Number.isFinite(s.startGold) ? Math.max(0, Math.min(999999, Math.floor(s.startGold))) : 500,
      bannedItems: Array.isArray(s.bannedItems) ? s.bannedItems.slice() : [],
    };
  };
  const blueSlots = (customCfg.blueSlots || []).slice(0, 5).map(normSlot),
    redSlots = (customCfg.redSlots || []).slice(0, 5).map(normSlot),
    blue = blueSlots.map((s) => s.heroId),
    red = redSlots.map((s) => s.heroId),
    blueLanes = assignSmartLanes(blue),
    redLanes = assignSmartLanes(red);
  let playerTeam = -1,
    playerIdx = -1,
    me = blue[0] || red[0] || kr[0];
  blueSlots.forEach((s, i) => {
    if (s.isLocal && playerTeam < 0) {
      playerTeam = 0;
      playerIdx = i;
      me = s.heroId;
    }
  });
  redSlots.forEach((s, i) => {
    if (s.isLocal && playerTeam < 0) {
      playerTeam = 1;
      playerIdx = i;
      me = s.heroId;
    }
  });
  return {
    mode: isMp ? "mp" : "custom",
    multiplayer: isMp,
    me,
    playerTeam,
    playerIdx,
    spectator: playerTeam < 0,
    blue,
    red,
    blueLanes,
    redLanes,
    blueSlots,
    redSlots,
    bpEnabled: !!customCfg.bpEnabled,
  };
}

function lineupOf(seed, playerHero, opts = {}) {
  if (opts && opts.custom) return buildCustomLineup(opts.custom);
  let x = ((seed >>> 0) ^ 0x9e3779b9) >>> 0;
  const rnd = () => ((x = (x * 1664525 + 1013904223) >>> 0), x / 4294967296),
    pool = kr.slice(),
    me = pool.includes(playerHero) ? playerHero : pool[0],
    // 普通模式随机分边（蓝方 0 或 红方 1）
    playerTeam = opts.playerTeam === 0 || opts.playerTeam === 1 ? opts.playerTeam : rnd() < 0.5 ? 0 : 1,
    myTeam = draftBalancedTeam(pool, [me], 5, rnd),
    oppPool = pool.filter((h) => !myTeam.includes(h)),
    oppTeam = draftBalancedTeam(oppPool.length >= 5 ? oppPool : pool, [], 5, rnd),
    blue = playerTeam === 0 ? myTeam : oppTeam,
    red = playerTeam === 0 ? oppTeam : myTeam,
    blueLanes = assignSmartLanes(blue),
    redLanes = assignSmartLanes(red);
  return {
    mode: opts.mode || "normal",
    me,
    playerTeam,
    playerIdx: 0,
    spectator: !1,
    blue,
    red,
    blueLanes,
    redLanes,
    blueSlots: null,
    redSlots: null,
  };
}

class wq {
  state;
  config;
  opts;
  map;
  nav;
  grid = new yq();
  rng;
  scheduler = new Oj();
  units = [];
  heroes = [];
  projectiles = [];
  areas = [];
  cones = [];
  byId = new Map();
  lanes;
  towers;
  cores;
  camps = [];
  lastSeen;
  superAnnounced;
  firstBlood = !1;
  nextWaveAt = v0.firstAt;
  buffSeq = 0;
  events = [];
  nextId = 1;
  frozen = !1;
  views = new Map();
  constructor(t, e = {}) {
    const s = kr.includes(t.playerHero) ? t.playerHero : kr[0];
    ((this.config = { ...t, playerHero: s }),
      (this.opts = e),
      (this.map = u8(t.mapData || t.mapId || getActiveMapId())),
      (this.nav = new NV(this.map)),
      (this.fog = createFogState(this.map, this.nav)),
      (this.rng = new om(t.seed)),
      (this.lanes = {
        top: new rf(this.map.lanes.top),
        mid: new rf(this.map.lanes.mid),
        bot: new rf(this.map.lanes.bot),
      }),
      (this.state = {
        time: 0,
        tick: 0,
        config: this.config,
        map: this.map,
        fog: this.fog,
        units: this.units,
        heroes: this.heroes,
        projectiles: this.projectiles,
        areas: this.areas,
        teams: [
          { kills: 0, towersDestroyed: 0, gold: 0, blessingLeft: 0 },
          { kills: 0, towersDestroyed: 0, gold: 0, blessingLeft: 0 },
        ],
        camps: this.map.camps.map((c) => ({ campId: c.id, alive: !1, respawnIn: c.firstSpawn })),
        playerId: -1,
        spectator: !1,
        spectateTeam: 2,
        spectateUnitId: -1,
        nextWaveIn: v0.firstAt,
        wave: 0,
        over: !1,
        winner: null,
      }));
    const i = () => ({ top: [null, null, null], mid: [null, null, null], bot: [null, null, null] });
    ((this.towers = [i(), i()]),
      (this.superAnnounced = [
        { top: !1, mid: !1, bot: !1 },
        { top: !1, mid: !1, bot: !1 },
      ]));
    // 阵容：加载界面传来的那份优先（保证界面显示的就是真实参战名单），否则按 seed 现算
    const lu =
      t.lineup && Array.isArray(t.lineup.blue) && Array.isArray(t.lineup.red) && t.lineup.blue.length + t.lineup.red.length > 0
        ? t.lineup
        : lineupOf(t.seed, s);
    this.lineup = lu;
    const totalSlots = Math.max(10, lu.blue.length + lu.red.length),
      a = () => Array.from({ length: totalSlots }, () => ({ x: 0, y: 0, time: -999 }));
    this.lastSeen = [a(), a()];
    const heroDiffMap = new Map();
    this.peerToUnit = new Map();
    for (const c of [0, 1]) {
      const list = c === 0 ? lu.blue : lu.red,
        lanes = (c === 0 ? lu.blueLanes : lu.redLanes) || [],
        slots = (c === 0 ? lu.blueSlots : lu.redSlots) || null;
      list.forEach((f, d) => {
        const slotCfg = slots ? slots[d] : null,
          isPlayer = slotCfg
            ? !!slotCfg.isPlayer
            : !lu.spectator && c === (lu.playerTeam ?? 0) && d === (lu.playerIdx ?? 0),
          isLocalHero = lu.multiplayer ? !!slotCfg?.isLocal : isPlayer,
          h = KV(this, c * 5 + d, c, f, isPlayer, lanes[d], slotCfg);
        (this.addUnit(h),
          this.heroes.push(h),
          (this.state.teams[c].gold += h.goldEarned),
          slotCfg?.difficulty && heroDiffMap.set(h.id, slotCfg.difficulty),
          h.peerId && this.peerToUnit.set(h.peerId, h.id),
          isLocalHero && (this.state.playerId = h.id));
      });
    }
    this.state.spectator = this.state.playerId < 0;
    for (const c of this.map.towers) {
      const f = QV(this, c);
      ((this.towers[c.team][c.lane][c.tier - 1] = f),
        this.addUnit(f),
        this.nav.addObstacle(f.id, f.pos.x, f.pos.y, f.radius));
    }
    const r = this.map.bases.map((c) => {
      const f = JV(this, c);
      return (this.addUnit(f), this.nav.addObstacle(f.id, f.pos.x, f.pos.y, f.radius), f);
    });
    ((this.cores = [r[0], r[1]]), nS(this), AW(this));
    for (const c of this.heroes) Lj(this, c);
    const l = new om((t.seed ^ 1540483477) >>> 0),
      pTeam = lu.playerTeam ?? 0;
    for (const c of this.heroes) {
      const explicitDiff = heroDiffMap.get(c.id),
        isOpp = lu.spectator ? !0 : c.team !== pTeam,
        botDiff =
          explicitDiff === "novice" || explicitDiff === "easy" || explicitDiff === "normal" || explicitDiff === "hard"
            ? explicitDiff
            : WG(t.difficulty || "normal", isOpp ? 1 : 0);
      (this.views.set(c.id, new jV(this, c, botDiff, l.fork())),
        !e.noBots && (!c.isPlayer || t.autoPlay) && this.setBotControl(c.id, !0));
    }
    (this.grid.rebuild(this.units), x6(this), this.emit({ type: "announce", key: "match_start", team: 2 }));
  }
  step() {
    const t = this.state;
    if ((t.tick++, (t.time = t.tick * xo), t.over)) {
      this.freeze();
      return;
    }
    const e = xo,
      s = this.units;
    (this.scheduler.run(t.time), Fj(this), CW(this), this.updateBlessing(e));
    const i = this.rng.next(),
      a = i < 0.5,
      o = ((i * 4) | 0) % 2 === 0;
    (this.grid.rebuild(s), this.runBots(o));
    const r = s.length;
    for (let l = 0; l < r; l++) {
      const c = s[l];
      ((c.prevPos.x = c.pos.x), (c.prevPos.y = c.pos.y), (c.rt.moved = !1));
    }
    for (let l = 0; l < r; l++) {
      const c = s[a ? l : r - 1 - l];
      switch ((c.alive && hj(this, c, e), c.kind)) {
        case "hero":
          Cj(this, c, e);
          break;
        case "minion":
          c.alive && Uj(this, c, e);
          break;
        case "monster":
          c.alive && zW(this, c, e);
          break;
        case "tower":
        case "core":
          c.alive && jW(this, c, e);
          break;
      }
      if (t.over) break;
    }
    (this.grid.rebuild(s), HW(this, e), XV(this, e), hW(this), dbPostStepSync(this, e), stepTerrainMechanics(this, e), YW(this, e), t.tick % vq === 0 && x6(this));
    for (let l = 0; l < s.length; l++) qV(this, s[l]);
    this.removeDead();
  }
  command(t, e) {
    const s = this.byId.get(t);
    !s || s.kind !== "hero" || Aj(this, s, e);
  }
  drainEvents() {
    const t = this.events;
    return ((this.events = []), t);
  }
  getUnit(t) {
    return this.byId.get(t);
  }
  get time() {
    return this.state.time;
  }
  allocId() {
    return this.nextId++;
  }
  emit(t) {
    const e = this.events;
    (e.length >= bq && (e.length = 0), e.push(t));
  }
  fx(t, e, s, i) {
    this.emit({ type: "fx", key: t, pos: { x: e.x, y: e.y }, team: s, ...i });
  }
  schedule(t, e) {
    return this.scheduler.at(this.state.time + Math.max(0, t), e);
  }
  addUnit(t) {
    (this.units.push(t), this.byId.set(t.id, t), this.grid.insert(t));
  }
  botView(t) {
    return this.views.get(t);
  }
  setBotControl(t, e) {
    const s = this.byId.get(t),
      i = this.views.get(t);
    if (!(!s || s.kind !== "hero" || !i)) {
      if (!e) {
        s.h.controller = null;
        return;
      }
      ((s.h.controller = (this.opts.botFactory ?? RV)(i)),
        (s.h.nextThink = Math.max(0.5, this.state.time) + (s.h.index % 5) * 0.04));
    }
  }
  runBots(t) {
    const e = this.state.time,
      s = this.heroes;
    for (let i = 0; i < s.length; i++) {
      const a = s[t ? i : s.length - 1 - i],
        o = a.h.controller;
      if (!o || e < a.h.nextThink) continue;
      a.h.nextThink = e + (o.interval ?? _q);
      const r = this.views.get(a.id);
      r && o.think(r);
    }
  }
  updateBlessing(t) {
    for (const e of [0, 1]) {
      const s = this.state.teams[e];
      if (!(s.blessingLeft <= 0) && ((s.blessingLeft -= t), !(s.blessingLeft > 0))) {
        s.blessingLeft = 0;
        for (const i of this.units) i.kind === "minion" && i.team === e && i.alive && _o(this, i);
      }
    }
  }
  removeDead() {
    const t = this.units;
    let e = 0;
    for (let s = 0; s < t.length; s++) {
      const i = t[s];
      if (!i.alive && (i.kind === "minion" || i.kind === "monster" || i.kind === "tower")) {
        this.byId.delete(i.id);
        continue;
      }
      t[e++] = i;
    }
    t.length = e;
  }
  freeze() {
    if (!this.frozen) {
      this.frozen = !0;
      for (const t of this.units) ((t.prevPos.x = t.pos.x), (t.prevPos.y = t.pos.y));
      for (const t of this.projectiles) ((t.prevPos.x = t.pos.x), (t.prevPos.y = t.pos.y));
    }
  }
}

function stepTerrainMechanics(sim, dt) {
  const terrain = sim.nav?.terrain;
  if (!terrain) return;
  const hasConveyors = terrain.conveyors.length > 0,
    hasJumpPads = terrain.jumpPads.length > 0;
  if (!hasConveyors && !hasJumpPads) return;
  const now = sim.state.time,
    units = sim.units;
  for (let i = 0; i < units.length; i++) {
    const u = units[i];
    if (!u.alive || (u.kind !== "hero" && u.kind !== "minion")) continue;
    const rt = u.rt;
    if (!rt) continue;
    // 1. 弹跳板空中飞行状态（无视墙体与高台落差，沿抛物线飞向落点）
    if (rt.jumpPad) {
      const jp = rt.jumpPad;
      jp.t += dt;
      const p = Math.min(1, jp.t / jp.dur);
      u.pos.x = jp.fromX + (jp.toX - jp.fromX) * p;
      u.pos.y = jp.fromY + (jp.toY - jp.fromY) * p;
      u.jumpZ = 4 * jp.arcHeight * p * (1 - p);
      u.anim = "leap";
      u.animStart = jp.startAt;
      u.animDur = jp.dur;
      rt.moved = !0;
      if (p >= 1) {
        const land = { x: jp.toX, y: jp.toY };
        sim.nav.nearestFree(jp.toX, jp.toY, rt.navR || 0.5, land, 4);
        u.pos.x = land.x;
        u.pos.y = land.y;
        u.jumpZ = 0;
        rt.jumpPad = null;
        sim.fx("buff_gain", u.pos, u.team, { unitId: u.id });
      }
      continue;
    }
    if (u.jumpZ) u.jumpZ = 0;
    // 2. 踩中弹跳板触发起跳
    if (hasJumpPads) {
      const pad = terrain.jumpPadAt(u.pos.x, u.pos.y);
      if (pad) {
        if (!rt.jumpPadCd) rt.jumpPadCd = {};
        if (now >= (rt.jumpPadCd[pad.id] ?? 0)) {
          const dx = pad.target.x - u.pos.x,
            dy = pad.target.y - u.pos.y,
            dist = Math.hypot(dx, dy);
          if (dist > 0.5) {
            const dur = Math.max(0.36, Math.min(1.15, dist / 18));
            rt.jumpPad = {
              fromX: u.pos.x,
              fromY: u.pos.y,
              toX: pad.target.x,
              toY: pad.target.y,
              arcHeight: pad.arcHeight || 5.2,
              t: 0,
              dur,
              startAt: now,
            };
            rt.jumpPadCd[pad.id] = now + (pad.cooldown || 5.0);
            u.facing = Math.atan2(dy, dx);
            if (u.h) {
              u.h.path = null;
              u.h.pathIdx = 0;
            }
            sim.fx("buff_gain", pad.pos, u.team, { unitId: u.id });
            continue;
          }
        }
      }
    }
    // 3. 传送带持续定向推动（定身/回城时不强推）
    if (hasConveyors) {
      const cv = terrain.conveyorAt(u.pos.x, u.pos.y);
      if (cv) {
        const rooted = u.buffs && u.buffs.some((b) => b.id === "root" || b.id === "stun" || b.id === "recall");
        if (!rooted) {
          const stepD = cv.speed * dt;
          if (stepD > 1e-4) sim.nav.moveStraight(u.pos, cv.conveyor.ux, cv.conveyor.uy, stepD, rt.navR || 0.5);
          rt.moved = !0;
        }
      }
    }
  }
}

function Mq(n, t) {
  return new wq(n, t);
}

class kq {
  stepDt;
  maxFrameDt;
  maxSteps;
  acc = 0;
  droppedTime = 0;
  constructor(t) {
    if (!(t.stepDt > 0)) throw new Error("stepDt 必须为正数");
    ((this.stepDt = t.stepDt),
      (this.maxFrameDt = t.maxFrameDt ?? 0.25),
      (this.maxSteps = Math.max(1, Math.floor(t.maxSteps ?? 6))));
  }
  advance(t, e = 1) {
    if (!(t > 0) || !(e > 0)) return 0;
    this.acc += Math.min(t, this.maxFrameDt) * e;
    let s = Math.floor(this.acc / this.stepDt + 1e-9);
    const i = this.maxSteps * Math.max(1, Math.ceil(e));
    return (
      s > i
        ? ((this.droppedTime += (s - i) * this.stepDt), (s = i), (this.acc = 0))
        : (this.acc = Math.max(0, this.acc - s * this.stepDt)),
      s
    );
  }
  get alpha() {
    const t = this.acc / this.stepDt;
    return t < 0 ? 0 : t > 0.999999 ? 0.999999 : t;
  }
  reset() {
    this.acc = 0;
  }
}

class Sq {
  stepper;
  speed;
  frames = 0;
  ticks = 0;
  gapResets = 0;
  hooks;
  env;
  gapResetSec;
  simBudgetMs;
  rafId = 0;
  active = !1;
  isPaused = !1;
  last = -1;
  info = { alpha: 0, dt: 0, steps: 0, paused: !1, simMs: 0, now: 0 };
  onRaf = () => {
    ((this.rafId = 0),
      this.active && ((this.rafId = this.env.raf(this.onRaf)), this.runFrame(this.env.now())));
  };
  constructor(t, e, s) {
    ((this.hooks = t),
      (this.env = e),
      (this.stepper = new kq(s)),
      (this.speed = s.speed ?? 1),
      (this.gapResetSec = s.gapResetSec ?? 5),
      (this.simBudgetMs = s.simBudgetMs ?? 80));
  }
  get running() {
    return this.active;
  }
  get paused() {
    return this.isPaused;
  }
  start() {
    this.active || ((this.active = !0), this.resetClock(), (this.rafId = this.env.raf(this.onRaf)));
  }
  stop() {
    ((this.active = !1), this.rafId && this.env.caf(this.rafId), (this.rafId = 0));
  }
  setPaused(t) {
    t !== this.isPaused && ((this.isPaused = t), t || this.stepper.reset());
  }
  resetClock() {
    (this.stepper.reset(), (this.last = -1));
  }
  runFrame(t) {
    const e = this.hooks;
    try {
      let s = this.last < 0 ? 0 : (t - this.last) / 1e3;
      ((this.last = t),
        s < 0 && (s = 0),
        s > this.gapResetSec && ((s = 0), this.stepper.reset(), this.gapResets++),
        s > this.stepper.maxFrameDt && (s = this.stepper.maxFrameDt));
      let i = 0,
        a = 0,
        o = null,
        r = 0;
      if (!this.isPaused) {
        const c = this.stepper.advance(s, this.speed);
        if (c > 0) {
          const f = this.env,
            d = f.now();
          let h = !1;
          for (; i < c;) {
            (e.step(), i++);
            const u = e.drain();
            if (((r = o ? o.length : 0), u.length > 0))
              if (!o) o = u;
              else {
                h || ((o = o.slice()), (h = !0));
                for (let m = 0; m < u.length; m++) o.push(u[m]);
              }
            if ((i & 3) === 0 && i < c && f.now() - d > this.simBudgetMs) {
              ((this.stepper.droppedTime += (c - i) * this.stepper.stepDt), this.stepper.reset());
              break;
            }
          }
          ((a = f.now() - d), (this.ticks += i));
        }
      }
      o && e.events(o, i, r);
      const l = this.info;
      ((l.alpha = this.stepper.alpha),
        (l.dt = s),
        (l.steps = i),
        (l.paused = this.isPaused),
        (l.simMs = a),
        (l.now = t),
        this.frames++,
        e.frame(l));
    } catch (s) {
      if ((this.stop(), e.error)) e.error(s);
      else throw s;
    }
  }
}

// 确定性联机帧同步主循环：严格按服务端确认的 turn 批次推进模拟，客户端 60fps 平滑插值渲染
class LockstepLoop {
  speed = 1;
  frames = 0;
  ticks = 0;
  gapResets = 0;
  hooks;
  env;
  stepDt;
  lockstepStep;
  world;
  rafId = 0;
  active = !1;
  isPaused = !1;
  last = -1;
  acc = 0;
  turns = new Map();
  nextTurnToConfirm = 0;
  confirmedTick = 0;
  appliedTurn = -1;
  info = { alpha: 0, dt: 0, steps: 0, paused: !1, simMs: 0, now: 0 };
  onRaf = () => {
    ((this.rafId = 0),
      this.active && ((this.rafId = this.env.raf(this.onRaf)), this.runFrame(this.env.now())));
  };
  constructor(hooks, env, opts) {
    this.hooks = hooks;
    this.env = env;
    this.stepDt = opts.stepDt || xo;
    this.lockstepStep = Math.max(1, opts.lockstepStep || 2);
    this.world = opts.world;
    if (Array.isArray(opts.initialTurns)) {
      for (const t of opts.initialTurns) this.pushTurn(t);
    }
  }
  get running() {
    return this.active;
  }
  get paused() {
    return !1;
  }
  pushTurn(turn) {
    if (!turn || !Number.isInteger(turn.t) || turn.t < 0) return;
    // 重连时服务端会把历史帧再推一遍，已经应用过的直接丢掉，别在 map 里越堆越多
    if (turn.t <= this.appliedTurn) return;
    if (!this.turns.has(turn.t)) {
      this.turns.set(turn.t, Array.isArray(turn.cmds) ? turn.cmds : []);
    }
    while (this.turns.has(this.nextTurnToConfirm)) {
      this.nextTurnToConfirm++;
    }
    this.confirmedTick = this.nextTurnToConfirm * this.lockstepStep;
  }
  start() {
    this.active || ((this.active = !0), this.resetClock(), (this.rafId = this.env.raf(this.onRaf)));
  }
  stop() {
    ((this.active = !1), this.rafId && this.env.caf(this.rafId), (this.rafId = 0));
  }
  setPaused() {
    // 联机对局不支持单人暂停
  }
  resetClock() {
    this.last = -1;
  }
  applyTurnCommands(turnIdx) {
    const cmds = this.turns.get(turnIdx);
    this.turns.delete(turnIdx);
    if (!cmds || cmds.length === 0) return;
    const w = this.world;
    for (let i = 0; i < cmds.length; i++) {
      const pair = cmds[i];
      if (!Array.isArray(pair) || pair.length < 2) continue;
      const [peerId, cmd] = pair;
      const uid = w.peerToUnit?.get(peerId);
      if (uid === void 0 || !cmd) continue;
      if (cmd.type === "botTakeover") {
        w.setBotControl(uid, !!cmd.enabled);
      } else {
        w.command(uid, cmd);
      }
    }
  }
  runFrame(now) {
    const e = this.hooks;
    try {
      let dt = this.last < 0 ? 0 : (now - this.last) / 1e3;
      this.last = now;
      if (dt < 0 || dt > 1) dt = 0;
      const w = this.world,
        curTick = w.state.tick,
        backlog = this.confirmedTick - curTick;

      let steps = 0,
        simMs = 0,
        evAll = null,
        lastEvOffset = 0;

      if (backlog > 0) {
        // 平滑自适应追帧：轻微抖动 1.12x 柔顺追平，明显落后 1.45x。
        // 断线重连要补的可能是几千帧，24 tick/帧 得跑十几秒，所以欠账特别多时放开到
        // 400 tick/帧（真正兜底的是下面每帧 80ms 的模拟预算），重连大约 2~3 秒追平。
        const catchRate =
          backlog > 12 ? 12 : backlog > 5 ? 1.45 : backlog > 2 ? 1.12 : 1;
        const maxStepsThisFrame =
          backlog > 600 ? 400 : backlog > 12 ? 24 : backlog > 5 ? 4 : 2;
        this.acc += dt * catchRate;
        let want = Math.floor(this.acc / this.stepDt + 1e-9);
        if (want < 1 && backlog >= 4) want = 1;
        if (want > backlog) {
          want = backlog;
          this.acc = 0;
        } else {
          this.acc = Math.max(0, this.acc - want * this.stepDt);
        }
        want = Math.min(want, maxStepsThisFrame);

        if (want > 0) {
          const t0 = this.env.now();
          for (let k = 0; k < want; k++) {
            const tk = w.state.tick;
            if (tk % this.lockstepStep === 0) {
              const turnIdx = Math.floor(tk / this.lockstepStep);
              if (turnIdx > this.appliedTurn) {
                this.appliedTurn = turnIdx;
                this.applyTurnCommands(turnIdx);
              }
            }
            e.step();
            steps++;
            const ev = e.drain();
            lastEvOffset = evAll ? evAll.length : 0;
            if (ev.length > 0) {
              if (!evAll) evAll = ev;
              else for (let j = 0; j < ev.length; j++) evAll.push(ev[j]);
            }
            if (this.env.now() - t0 >= 80) break;
          }
          simMs = this.env.now() - t0;
          this.ticks += steps;
        }
      } else {
        this.acc = Math.min(this.acc + dt * 0.35, this.stepDt * 0.95);
      }

      if (evAll && evAll.length > 0) e.events(evAll, steps, lastEvOffset);
      const alpha = Math.max(0, Math.min(0.999999, this.acc / this.stepDt));
      const l = this.info;
      ((l.alpha = alpha),
        (l.dt = dt),
        (l.steps = steps),
        (l.paused = !1),
        (l.simMs = simMs),
        (l.now = now),
        this.frames++,
        e.frame(l));
    } catch (s) {
      if ((this.stop(), e.error)) e.error(s);
      else throw s;
    }
  }
}

const j6 = "starfall-app-style",
  Tq = '"PingFang SC","HarmonyOS Sans SC","Microsoft YaHei",system-ui,sans-serif',
  Eq = `
.app-match { position: absolute; inset: 0; overflow: hidden; isolation: isolate; background: #070a14; }
.app-stage { position: absolute; inset: 0; overflow: hidden; transition: filter 0.6s linear; }
.app-stage.is-gray { filter: grayscale(0.92) brightness(0.8); }

.app-layer {
  position: absolute; inset: 0; z-index: 900; display: grid; place-items: center; box-sizing: border-box;
  padding: max(16px, env(safe-area-inset-top, 0px)) max(16px, env(safe-area-inset-right, 0px)) max(16px, env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px));
  font-family: ${Tq}; font-size: 14px; line-height: 1.6; color: #eaf0ff;
  background: rgba(3, 6, 16, 0.78); overflow: auto; -webkit-user-select: none; user-select: none;
  animation: app-layer-in 0.25s ease-out both;
}
.app-layer--page { background: radial-gradient(120% 90% at 50% 0%, #16264f 0%, #0a1128 46%, #050814 100%); }
.app-layer * { box-sizing: border-box; }
@keyframes app-layer-in { from { opacity: 0; } to { opacity: 1; } }
.app-card {
  position: relative; width: min(100%, 460px); padding: 22px 24px 20px; border-radius: 10px;
  background: linear-gradient(180deg, rgba(20, 34, 72, 0.96), rgba(10, 17, 40, 0.97));
  box-shadow: 0 0 0 1px rgba(224, 177, 96, 0.55), 0 0 0 4px rgba(8, 13, 31, 0.6), 0 18px 48px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(143, 233, 255, 0.16);
  text-align: center; animation: app-card-in 0.3s cubic-bezier(0.2, 0.9, 0.3, 1.2) both;
}
@keyframes app-card-in { from { opacity: 0; transform: translateY(10px) scale(0.97); } to { opacity: 1; transform: none; } }
.app-card__mark { display: block; width: 56px; height: 56px; margin: 0 auto 6px; filter: drop-shadow(0 0 8px rgba(255, 214, 130, 0.55)); }
.app-card--error .app-card__mark { filter: drop-shadow(0 0 8px rgba(255, 110, 110, 0.5)); }
.app-card__title {
  margin: 0 0 8px; font-size: 20px; font-weight: 800; letter-spacing: 0.16em; margin-right: -0.16em; color: #ffe7ad;
  background: linear-gradient(180deg, #fffbe9 0%, #f3cf85 55%, #b98434 100%); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
}
.app-card--error .app-card__title { background-image: linear-gradient(180deg, #fff1ec 0%, #ff9d8a 55%, #c2473f 100%); }
.app-card__text { margin: 0 0 6px; color: #b3c1e0; }
.app-card__list { margin: 8px 0 4px; padding: 10px 14px 10px 30px; text-align: left; color: #b3c1e0; background: rgba(5, 8, 20, 0.5); border-radius: 6px; }
.app-card__list li { margin: 2px 0; }
.app-card__detail {
  margin: 10px 0 0; padding: 8px 10px; max-height: 96px; overflow: auto; text-align: left; white-space: pre-wrap; word-break: break-all;
  font: 12px/1.5 ui-monospace, Menlo, Consolas, monospace; color: #9fb0d0; background: rgba(5, 8, 20, 0.6); border-radius: 6px;
  -webkit-user-select: text; user-select: text;
}
.app-card__btns { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 16px; }
.app-btn {
  min-width: 124px; min-height: 42px; padding: 0 20px; border: 0; border-radius: 6px; cursor: pointer;
  font: inherit; font-weight: 700; letter-spacing: 0.12em; color: #eaf0ff; background: rgba(40, 64, 124, 0.7);
  box-shadow: inset 0 0 0 1px rgba(143, 233, 255, 0.35); touch-action: manipulation; -webkit-tap-highlight-color: transparent;
  transition: filter 0.12s linear, transform 0.08s linear;
}
.app-btn:hover { filter: brightness(1.15); }
.app-btn:active { transform: translateY(1px) scale(0.98); }
.app-btn:focus-visible { outline: 2px solid #8fe9ff; outline-offset: 2px; }
.app-btn--primary { color: #2a1a04; background: linear-gradient(180deg, #ffe7ad, #e0b160 60%, #c08c3c); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6), 0 0 14px rgba(255, 214, 130, 0.35); }
`,
  Aq =
    '<svg class="app-card__mark" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="app-mk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe9"/><stop offset=".55" stop-color="#f3cf85"/><stop offset="1" stop-color="#a8742c"/></linearGradient></defs><ellipse cx="32" cy="34" rx="26" ry="9" fill="none" stroke="#8fe9ff" stroke-opacity=".7" stroke-width="1.6" transform="rotate(-18 32 34)"/><path d="M32 4Q34.6 26.4 58 32Q34.6 37.6 32 60Q29.4 37.6 6 32Q29.4 26.4 32 4Z" fill="url(#app-mk)"/><circle cx="32" cy="32" r="4" fill="#fffdf2"/></svg>';

function _y() {
  if (document.getElementById(j6)) return;
  const n = document.createElement("style");
  ((n.id = j6), (n.textContent = Eq), (document.head ?? document.documentElement).appendChild(n));
}

function s1() {
  window.__mobaBooted = !0;
  const n = document.getElementById("boot");
  !n ||
    n.classList.contains("is-done") ||
    (n.classList.add("is-done"), window.setTimeout(() => n.remove(), 600));
}

function Rq() {
  try {
    const t = document.createElement("canvas").getContext("webgl2");
    return t ? (t.getExtension("WEBGL_lose_context")?.loseContext(), !0) : !1;
  } catch {
    return !1;
  }
}

function R1(n, t) {
  _y();
  const e = document.createElement("div");
  ((e.className = `app-layer${t.page ? " app-layer--page" : ""}`),
    e.setAttribute("role", "alertdialog"),
    e.setAttribute("aria-modal", "true"),
    e.setAttribute("aria-label", t.title));
  const s = document.createElement("div");
  ((s.className = `app-card${t.tone === "error" ? " app-card--error" : ""}`), (s.innerHTML = Aq));
  const i = document.createElement("h2");
  ((i.className = "app-card__title"), (i.textContent = t.title), s.appendChild(i));
  for (const u of t.lines) {
    const m = document.createElement("p");
    ((m.className = "app-card__text"), (m.textContent = u), s.appendChild(m));
  }
  if (t.list && t.list.length > 0) {
    const u = document.createElement("ul");
    u.className = "app-card__list";
    for (const m of t.list) {
      const x = document.createElement("li");
      ((x.textContent = m), u.appendChild(x));
    }
    s.appendChild(u);
  }
  let a = null;
  const o = (u) => {
      a || ((a = document.createElement("pre")), (a.className = "app-card__detail"), s.insertBefore(a, r));
      const m = a.textContent
        ? a.textContent.split(`
`)
        : [];
      (m.push(u),
        (a.textContent = m.slice(-6).join(`
`)));
    },
    r = document.createElement("div");
  r.className = "app-card__btns";
  let l = !1;
  const c = () => {
    l ||
      ((l = !0),
      window.removeEventListener("keydown", h, !0),
      window.removeEventListener("keyup", h, !0),
      e.remove());
  };
  let f = null;
  for (const u of t.buttons) {
    const m = document.createElement("button");
    ((m.type = "button"),
      (m.className = `app-btn${u.primary ? " app-btn--primary" : ""}`),
      (m.textContent = u.label),
      m.addEventListener("click", () => {
        (c(), u.onClick());
      }),
      r.appendChild(m),
      u.primary && !f && (f = m));
  }
  (s.appendChild(r), t.detail && o(t.detail));
  const d = (u) => u.stopPropagation();
  for (const u of [
    "pointerdown",
    "pointerup",
    "mousedown",
    "mouseup",
    "click",
    "touchstart",
    "touchend",
    "wheel",
    "contextmenu",
    "keydown",
    "keyup",
  ])
    e.addEventListener(u, d);
  const h = (u) => {
    l ||
      !e.isConnected ||
      (u.target instanceof Node && e.contains(u.target)) ||
      (u.stopPropagation(),
      u.type === "keydown" &&
        (u.key === "Tab" || u.key === "Enter" || u.key === " ") &&
        (u.preventDefault(), f?.focus({ preventScroll: !0 })));
  };
  return (
    window.addEventListener("keydown", h, !0),
    window.addEventListener("keyup", h, !0),
    e.appendChild(s),
    n.appendChild(e),
    f?.focus({ preventScroll: !0 }),
    { el: e, addDetail: o, close: c }
  );
}

function o5(n) {
  if (n instanceof Error) return n.message ? `${n.name}: ${n.message}` : n.name;
  if (typeof n == "string") return n;
  try {
    const t = JSON.stringify(n);
    return typeof t == "string" ? t : String(n);
  } catch {
    return String(n);
  }
}

const Cq = 2600,
  Lq = 1200,
  Iq = 0.6,
  Pq = 1500,
  _S = 6,
  Dq = _S + 2,
  zq = new Set([
    "attack",
    "damage",
    "heal",
    "fx",
    "skillCast",
    "projectileHit",
    "gold",
    "itemBought",
    "reject",
  ]);

function Nq(n, t) {
  const e = [];
  for (let s = 0; s < n.length; s++) {
    const i = n[s];
    (s >= t || !zq.has(i.type)) && e.push(i);
  }
  return e;
}

const dl = { world: 0.05, scene: 0.2, warm: 0.5, hud: 0.92 },
  q6 = yB,
  r5 = vB,
  Fq = (n) => n.engine,
  to = () => performance.now();

function zc() {
  return new Promise((n) => {
    let t = !1;
    const e = () => {
      t || ((t = !0), n());
    };
    (requestAnimationFrame(() => window.setTimeout(e, 0)), window.setTimeout(e, 160));
  });
}

const X6 = (n) => new Promise((t) => window.setTimeout(t, n));

async function Uq(n, t, e, s) {
  _y();
  const { app: i, audio: a, perf: o } = n;
  n.setPhase("loading");
  // 阵容先算出来：加载界面按它列人，进对局再把同一份传下去，界面和实际参战不会再对不上
  const lu = t.custom ? buildCustomLineup(t.custom) : lineupOf(e.seed, t.heroId, { mode: t.mode || "normal" }),
    r = XH(i, t, n.menuHost, lu),
    l = to(),
    c = document.createElement("div");
  c.className = "app-match";
  const f = document.createElement("div");
  ((f.className = "app-stage"), c.appendChild(f));
  let d = null,
    h = null,
    u = !1,
    m = !1,
    x = () => {
      m = !0;
      try {
        (h?.dispose(), d?.dispose());
      } catch (g) {
        console.error(g);
      }
      ((d = null), c.remove(), r.close());
    };
  const p = () => (s.cancelled ? (x(), !0) : !1);
  try {
    const needKarts = new Set();
    if (t.skin) needKarts.add(t.skin);
    for (const sl of [...(lu?.blueSlots || []), ...(lu?.redSlots || [])]) {
      if (sl?.skin) needKarts.add(sl.skin);
    }
    for (const hid of [...(lu?.blue || []), ...(lu?.red || []), t.heroId]) {
      if (!hid) continue;
      const kid = heroKartId(hid);
      if (kid) needKarts.add(kid);
    }
    for (const kid of needKarts) {
      // 原版角色模型是运行时拉的（dist/kart/<id>.bin），进对局前先等它到齐，
      // 否则第一帧会拿一个还没登记的模型 key 去取定义。
      r.setProgress(dl.world, `加载 ${kartSpec(kid)?.name ?? '角色'}…`);
      await preloadKart(kid);
      if (p()) return null;
    }
    // 小兵 / 防御塔 / 主水晶 / 野怪：编辑器做的新模型，进对局前一起拉完，免得开局几秒还是旧模型
    r.setProgress(dl.world, "装载小兵与建筑…");
    screenFx.warmUp();
    await Promise.all([preloadMobModels((msg) => r.setProgress(dl.world, msg)), preloadMonsterModels()]);
    if (p()) return null;
    if ((r.setProgress(dl.world, "集结双方英雄…"), await zc(), p())) return null;
    const mp = t.mp || null,
      g = {
        seed: mp ? mp.seed : e.seed,
        mode: t.mode || (t.custom ? "custom" : "normal"),
        playerHero: lu.me,
        // 占位皮：玩家选的角色外观（技能包还是 heroId 那套）
        skin: t.skin ?? null,
        difficulty: t.difficulty || "normal",
        autoPlay: mp ? !1 : e.autoPlay,
        autoBuy: mp ? !1 : n.getSettings().autoBuy,
        lineup: lu,
        mapId: t.mapId ?? t.custom?.mapId ?? getActiveMapId(),
        mapData: t.mapData ?? t.custom?.mapData ?? null,
      },
      y = Mq(g),
      v = y.state;
    if ((r.setProgress(dl.scene, "铺展星陨高原…"), await zc(), p())) return null;
    i.insertBefore(c, i.firstChild);
    const _ = n.getSettings().quality,
      k = (lt, O) => (Y) => r.setProgress(lt + (O - lt) * Math.max(0, Math.min(1, Y)));
    if (typeof r5 == "function") {
      if (((d = await r5(f, v, { quality: _ }, k(dl.scene, dl.warm))), p())) return null;
    } else d = q6(f, v, { quality: _ });
    // 掉帧且分辨率已到底时，引擎会要求再降一档画质（只降不升，避免来回抖）
    const onAutoQuality = (lt) => {
      lt && n.getSettings().quality !== lt && n.updateSettings({ quality: lt });
    };
    d.onAutoQuality = onAutoQuality;
    d.setRenderScale?.(n.getSettings().renderScale);
    if (
      (d.setCameraShake?.(n.getSettings().cameraShake),
      r.setProgress(typeof r5 == "function" ? dl.warm : 0.62, "点亮星辉与光影…"),
      await zc(),
      p())
    )
      return null;
    if ((d.resize(), typeof d.prewarmAsync == "function")) {
      if ((await d.prewarmAsync(k(dl.warm, 0.9)), p())) return null;
      d.render(v, 1, 0);
    } else {
      if ((d.render(v, 1, 0), r.setProgress(0.82, "点亮星辉与光影…"), await zc(), p())) return null;
      d.render(v, 1, 1 / 60);
    }
    if (
      (d.snapCamera?.(),
      r.setProgress(dl.hud, "布置战斗界面…"),
      await Promise.race([
        pH(
          n.menuHost,
          v.heroes.map((lt) => lt.heroId),
        ),
        X6(Pq),
      ]),
      await zc(),
      p())
    )
      return null;
    let M = () => {},
      S = !1;
    const b = new Promise((lt) => {
        M = lt;
      }),
      w = (lt) => {
        S || ((S = !0), M(lt));
      },
      T = new Set();
    let E = !1,
      Q = null;
    const A = () => {
        let lt = !1;
        for (const O of T) O !== "hud" && (lt = !0);
        u || h?.setInputEnabled(E && !lt);
      },
      C = (lt, O) => {
        (O ? T.add(lt) : T.delete(lt), !mp && Q?.setPaused(T.size > 0), A());
      };
    let R = !1,
      I = 0,
      P = -1,
      F = !1,
      L = !1;
    const B = document.createElement("div"),
      G = (lt) => {
        lt !== L && ((L = lt), f.classList.toggle("is-gray", lt));
      },
      q = (lt) => {
        const O = R && !v.over ? 1 : 0;
        if (I !== O) {
          const _t = lt / Iq;
          I = I < O ? Math.min(O, I + _t) : Math.max(O, I - _t);
        }
        const Y = d;
        if (!Y) return;
        if (typeof Y.setDeathTint == "function") {
          (I !== P && (Y.setDeathTint(I), (P = I)), G(!1));
          return;
        }
        const gt = Fq(Y),
          ft = gt?.postEnabled === !0 ? gt.grade : void 0;
        (ft && (I !== P || !F) && ((ft.desaturate = I * 0.9), (ft.dim = I * 0.16), (P = I)),
          (F = !!ft),
          G(!ft && O === 1));
      };
    let et = null;
    const ct = {
        command: (lt) => (mp ? (v.playerId >= 0 ? mp.sendCmd(lt) : void 0) : v.playerId >= 0 ? y.command(v.playerId, lt) : void 0),
        setAim: (lt) => d?.setAim(lt),
        screenToGround: (lt, O) => (d ? d.screenToGround(lt, O) : null),
        worldToScreen: (lt, O) => (d ? d.worldToScreen(lt, O) : { x: 0, y: 0, visible: !1 }),
        pickUnit: (lt, O) => (d ? d.pickUnit(lt, O, v) : -1),
        setCameraPeek: (lt) => d?.setCameraPeek(lt),
        setCameraLocked: (lt) => d?.setCameraLocked?.(lt),
        isCameraLocked: () => (d?.isCameraLocked ? d.isCameraLocked() : !0),
        setCameraHoldCenter: (lt) => d?.setCameraHoldCenter?.(lt),
        setCameraEdgePan: (lt, O) => d?.setCameraEdgePan?.(lt, O),
        setCameraZoom: (lt) => d?.setCameraZoom?.(lt),
        adjustCameraZoom: (lt) => (d?.adjustCameraZoom ? d.adjustCameraZoom(lt) : 1),
        getCameraZoom: () => (d?.getCameraZoom ? d.getCameraZoom() : 1),
        moveFreeCamera: (lt) => d?.moveFreeCamera?.(lt),
        setSimSpeed: (lt) => {
          if (!mp && Q) Q.speed = Math.max(0.5, Math.min(4, Number(lt) || 1));
        },
        getSimSpeed: () => (Q ? Q.speed : e.speed ?? 1),
        isPaused: () => (Q ? Q.paused : !1),
        isMultiplayer: () => !!mp,
        setSpectateTeam: (lt) => {
          v.spectateTeam = lt === 0 || lt === 1 ? lt : 2;
        },
        setSpectateUnit: (lt) => {
          v.spectateUnitId = lt;
          d?.setCameraLocked?.(lt >= 0);
        },
        setPaused: (lt) => C("hud", lt),
        quit: () => {
          mp?.notifyQuit?.();
          w({ kind: "quit" });
        },
        getSettings: n.getSettings,
        updateSettings: n.updateSettings,
        getFps: () => o.fps,
        // 帧耗时分解，配合「显示帧率」开关一起看：哪一项大就是哪一项在拖
        getPerf: () => {
          const st = d?.getStats?.();
          return {
            ...o.recentSnapshot(),
            drawCalls: st?.drawCalls ?? 0,
            triangles: st?.triangles ?? 0,
            preMs: st?.preMs ?? 0,
            mod: st?.mod ?? 0,
            modName: st?.modName ?? "",
            fowMs: st?.fowMs ?? 0,
            gpuMs: st?.gpu?.total ?? 0,
          };
        },
        getPing: () => (mp ? mp.getPing() : null),
        audio: a,
        portrait: n.portrait,
        setOverlayAvoid: (lt) => {
          ((et = lt), d?.setOverlayAvoid?.(lt));
        },
      },
      rt = FG(c, ct, v, {
        dimTarget: B,
        onDeathChange: (lt) => {
          R = lt;
        },
        inputEnabled: !1,
      });
    h = rt;
    let mt = 0,
      nt = 0,
      H = 0,
      st = -1,
      tt = -1,
      it = !1;
    const D = e.speed > 1 || v.spectator,
      loopHooks = {
        step: () => y.step(),
        drain: () => y.drainEvents(),
        events(lt, O, Y) {
          const gt = O > Dq ? Nq(lt, Y) : lt,
            ft = to();
          d?.handleEvents(gt, v);
          const _t = to();
          u || rt.handleEvents(lt, v);
          const Dt = to();
          (a.handleEvents(gt, v), (mt = _t - ft), (nt = Dt - _t), (H = to() - Dt));
        },
        frame(lt) {
          const O = to();
          (it && ((it = !1), d?.resize()),
            // 屏幕滤镜（沙子 / 迷幻扭曲）要在 render 之前推，它写的是这一帧的 uniform
            screenFx.tick(lt.dt, d?.engine),
            v.over && screenFx.clear(),
            q(lt.dt),
            d?.render(v, lt.alpha, lt.dt));
          const Y = to();
          u || rt.update(v, lt.dt);
          const gt = to();
          lt.paused || a.update(v, lt.dt);
          const ft = to(),
            _t = st >= 0 && lt.dt > 0 ? lt.now - st : 0;
          ((st = lt.now),
            o.frame(lt.simMs, mt + (Y - O), nt + (gt - Y), H + (ft - gt), ft - lt.now, _t, lt.steps),
            (mt = nt = H = 0),
            v.over &&
              (tt < 0
                ? ((tt = lt.now), (Q.speed = 1), mp?.notifyOver?.(v.winner))
                : lt.now - tt >= Cq && w({ kind: "finished", state: v, endTime: v.endTime ?? v.time })));
        },
        error(lt) {
          n.onLoopError(lt);
        },
      },
      loopEnv = { now: to, raf: (lt) => requestAnimationFrame(lt), caf: (lt) => cancelAnimationFrame(lt) };
    let unsubMpTurn = null;
    if (mp) {
      Q = new LockstepLoop(loopHooks, loopEnv, {
        stepDt: xo,
        lockstepStep: mp.lockstepStep || 1,
        world: y,
        initialTurns: mp.initialTurns || [],
      });
      unsubMpTurn = mp.onTurn((turn) => Q?.pushTurn(turn));
    } else {
      Q = new Sq(loopHooks, loopEnv, {
        stepDt: xo,
        maxFrameDt: D ? 1 : 0.25,
        maxSteps: D ? 30 : _S,
        speed: e.speed,
        simBudgetMs: D ? 240 : 80,
        gapResetSec: D ? 1 / 0 : 5,
      });
    }
    const $ = () => {
        it = !0;
      },
      ut = typeof ResizeObserver == "function" ? new ResizeObserver($) : null;
    (ut?.observe(f), window.addEventListener("resize", $), window.addEventListener("orientationchange", $));
    const N = () => Q.resetClock();
    document.addEventListener("visibilitychange", N);
    const J = n.onSettings((lt) => {
      (lt.autoBuy !== void 0 && !v.over && v.playerId >= 0 && ct.command({ type: "autoBuy", enabled: lt.autoBuy }),
        (lt.inputMode !== void 0 || lt.touchScale !== void 0 || lt.extraAttackBtns !== void 0) &&
          rt.applySettings?.(n.getSettings()),
        d &&
          (lt.quality !== void 0 && d.setQuality(lt.quality),
          lt.renderScale !== void 0 && d.setRenderScale?.(lt.renderScale),
          lt.cameraShake !== void 0 && d.setCameraShake?.(lt.cameraShake)));
    });
    let Z = null;
    const ot = () => {
        const lt = d;
        d = null;
        try {
          lt?.dispose();
        } catch (O) {
          console.error(O);
        }
        (f.replaceChildren(),
          (d = q6(f, v, { quality: n.getSettings().quality })),
          (d.onAutoQuality = (lt) => {
            lt && n.getSettings().quality !== lt && n.updateSettings({ quality: lt });
          }),
          d.setRenderScale?.(n.getSettings().renderScale),
          d.setCameraShake?.(n.getSettings().cameraShake),
          d.resize(),
          d.render(v, 1, 0),
          d.snapCamera?.(),
          et && d.setOverlayAvoid?.(et),
          (P = -1),
          (F = !1));
      },
      j = (lt) => {
        kt ||
          !d ||
          Z ||
          (lt.preventDefault(),
          C("context", !0),
          (Z = R1(c, {
            title: "渲染已中断",
            lines: ["图形上下文已被系统回收。", "对局已暂停，当前进度已保留。"],
            buttons: [
              {
                label: "恢复画面",
                primary: !0,
                onClick() {
                  if (((Z = null), !kt))
                    try {
                      (ot(), C("context", !1));
                    } catch (O) {
                      n.onLoopError(O);
                    }
                },
              },
              {
                label: "返回主菜单",
                onClick() {
                  ((Z = null), w({ kind: "quit" }));
                },
              },
            ],
          })));
      },
      at = () => {
        kt || !Z || (Z.close(), (Z = null), (it = !0), C("context", !1));
      };
    (f.addEventListener("webglcontextlost", j, !0), f.addEventListener("webglcontextrestored", at, !0));
    const Rt = () => {
      if (!u) {
        u = !0;
        try {
          rt.dispose();
        } catch (lt) {
          console.error(lt);
        }
      }
    };
    let kt = !1;
    const V = () => {
        if (!kt) {
          ((kt = !0),
            Q.stop(),
            unsubMpTurn?.(),
            (unsubMpTurn = null),
            mp?.detachMatch?.(),
            w({ kind: "quit" }),
            ut?.disconnect(),
            window.removeEventListener("resize", $),
            window.removeEventListener("orientationchange", $),
            document.removeEventListener("visibilitychange", N),
            f.removeEventListener("webglcontextlost", j, !0),
            f.removeEventListener("webglcontextrestored", at, !0),
            J(),
            Z?.close(),
            (Z = null),
            Rt());
          try {
            a.update(null, 0);
          } catch (lt) {
            console.error(lt);
          }
          c.remove();
        }
      },
      U = {
        config: g,
        world: y,
        state: v,
        get renderer() {
          return d;
        },
        hud: rt,
        loop: Q,
        stage: f,
        finished: b,
        setPause: C,
        disposeHud: Rt,
        halt: V,
        dispose() {
          if ((V(), !m)) {
            m = !0;
            try {
              d?.dispose();
            } catch (lt) {
              console.error(lt);
            }
            d = null;
          }
        },
      };
    ((x = () => {
      (U.dispose(), r.close());
    }),
      rt.update(v, 0));
    if (mp) {
      r.setProgress(1, "等待其他玩家加载完成…");
      await mp.waitReady((loaded, total) => {
        r.setProgress(1, `同步加载进度 (${loaded}/${total})…`);
      });
      if (p()) return null;
      if (v.playerId >= 0 && n.getSettings().autoBuy) {
        mp.sendCmd({ type: "autoBuy", enabled: !0 });
      }
    } else {
      r.setProgress(1, "进入战场");
      const ht = e.fastLoad ? 0 : Lq - (to() - l);
      if (ht > 0) await X6(ht);
    }
    return (
      await zc(),
      p()
        ? null
        : (o.reset(), a.setMusic("battle"), r.close(), n.setPhase("match"), (E = !0), A(), Q.start(), U)
    );
  } catch (g) {
    throw (x(), g);
  }
}

const Oq = 64,
  C1 = (n) => n !== null && n !== "0" && n !== "false" && n !== "off",
  l5 = (n) => (n === null ? null : C1(n));

function Bq(n) {
  const t = n.replace(/^#/, "");
  if (t === "") return new URLSearchParams();
  if (t.includes("=") || t.includes("&")) return new URLSearchParams(t);
  const e = new URLSearchParams();
  return (t === "demo" ? (e.set("skipmenu", "1"), e.set("auto", "1")) : e.set(t, "1"), e);
}

function Hq(n, t = "") {
  const e = new URLSearchParams(n),
    s = Bq(t),
    i = (h) => e.get(h) ?? s.get(h),
    a = i("hero"),
    o = i("difficulty"),
    r = i("quality");
  let l = null;
  const c = i("seed");
  if (c !== null && c.trim() !== "") {
    const h = Number(c);
    Number.isFinite(h) && (l = Math.floor(Math.abs(h)) >>> 0);
  }
  let f = 1;
  const d = i("speed");
  if (d !== null) {
    const h = Number(d);
    Number.isFinite(h) && h > 0 && (f = Math.min(Oq, Math.max(0.1, h)));
  }
  return {
    hero: a !== null && kr.includes(a) ? a : null,
    // ?skin=frog：直接进对局时用哪个占位皮（调试试玩用）
    skin: i("skin"),
    difficulty: o === "easy" || o === "normal" || o === "hard" ? o : null,
    seed: l,
    skipMenu: C1(i("skipmenu")),
    auto: C1(i("auto")),
    speed: f,
    quality: r === "potato" || r === "eco" || r === "low" || r === "medium" || r === "high" ? r : null,
    showFps: C1(i("fps")),
    autoBuy: l5(i("autobuy")),
    tutorial: l5(i("tutorial")),
    objectiveHints: l5(i("hints")),
  };
}

class hl {
  buf;
  n = 0;
  head = 0;
  sum = 0;
  last = 0;
  peak = 0;
  constructor(t = 240) {
    this.buf = new Float64Array(Math.max(1, Math.floor(t)));
  }
  push(t) {
    const e = this.buf;
    (this.n === e.length ? (this.sum -= e[this.head]) : this.n++,
      (e[this.head] = t),
      (this.sum += t),
      (this.head = (this.head + 1) % e.length),
      (this.last = t),
      t > this.peak && (this.peak = t));
  }
  get count() {
    return this.n;
  }
  get avg() {
    return this.n > 0 ? this.sum / this.n : 0;
  }
  get max() {
    let t = 0;
    for (let e = 0; e < this.n; e++) this.buf[e] > t && (t = this.buf[e]);
    return t;
  }
  percentile(t) {
    if (this.n === 0) return 0;
    const e = Array.from(this.buf.subarray(0, this.n)).sort((i, a) => i - a),
      s = Math.min(this.n - 1, Math.max(0, Math.ceil(t * this.n) - 1));
    return e[s];
  }
  reset() {
    ((this.n = 0), (this.head = 0), (this.sum = 0), (this.last = 0), (this.peak = 0));
  }
}

const ul = (n) => Math.round(n * 1e3) / 1e3;

class y0 {
  sim;
  render;
  hud;
  audio;
  work;
  interval;
  steps;
  frames = 0;
  constructor(t = 240) {
    ((this.sim = new hl(t)),
      (this.render = new hl(t)),
      (this.hud = new hl(t)),
      (this.audio = new hl(t)),
      (this.work = new hl(t)),
      (this.interval = new hl(t)),
      (this.steps = new hl(t)));
  }
  // 最近一小段的滚动累计：诊断条要显示「此刻」的分项，而不是整局平均
  recent = { n: 0, sim: 0, render: 0, hud: 0, audio: 0, interval: 0, worst: 0 };
  frame(t, e, s, i, a, o, r) {
    (this.frames++,
      this.sim.push(t),
      this.render.push(e),
      this.hud.push(s),
      this.audio.push(i),
      this.work.push(a),
      this.steps.push(r),
      o > 0 && this.interval.push(o));
    const R = this.recent;
    ((R.n += 1), (R.sim += t), (R.render += e), (R.hud += s), (R.audio += i));
    if (o > 0) ((R.interval += o), o > R.worst && (R.worst = o));
  }
  recentSnapshot() {
    const R = this.recent,
      n = Math.max(1, R.n),
      per = R.interval / n;
    const out = {
      frames: R.n,
      fps: per > 0 ? 1e3 / per : 0,
      interval: per,
      worst: R.worst,
      sim: R.sim / n,
      render: R.render / n,
      hud: R.hud / n,
      audio: R.audio / n,
    };
    this.recent = { n: 0, sim: 0, render: 0, hud: 0, audio: 0, interval: 0, worst: 0 };
    return out;
  }
  get fps() {
    const t = this.interval.avg;
    return t > 0 ? 1e3 / t : 0;
  }
  static summarize(t) {
    return {
      avg: ul(t.avg),
      p95: ul(t.percentile(0.95)),
      max: ul(t.max),
      peak: ul(t.peak),
      last: ul(t.last),
    };
  }
  snapshot() {
    return {
      fps: ul(this.fps),
      frames: this.frames,
      stepsPerFrame: ul(this.steps.avg),
      sim: y0.summarize(this.sim),
      render: y0.summarize(this.render),
      hud: y0.summarize(this.hud),
      audio: y0.summarize(this.audio),
      work: y0.summarize(this.work),
      interval: y0.summarize(this.interval),
    };
  }
  reset() {
    this.frames = 0;
    for (const t of [this.sim, this.render, this.hud, this.audio, this.work, this.interval, this.steps])
      t.reset();
  }
}

function $q(n, t, e) {
  const s = { ...n },
    i = {};
  for (const o of Object.keys(t)) {
    const r = t[o];
    r !== void 0 && (i[o] = r);
  }
  const a = { ...s, ...i };
  return {
    current: a,
    saved: s,
    update(o) {
      for (const r of Object.keys(o)) {
        const l = o[r];
        l !== void 0 && ((s[r] = l), delete i[r]);
      }
      (Object.assign(a, s, i), e({ ...s }));
    },
  };
}

const Gq = 650,
  Vq = 1100,
  Wq = 50,
  jq = /ResizeObserver loop/i;

function qq() {
  return ((Date.now() & 16777215) * 257 + Math.floor(Math.random() * 2147483647)) >>> 0;
}

function Xq() {
  _y();
  const n = Hq(location.search, location.hash);
  let t = document.getElementById("app");
  t || ((t = document.createElement("div")), (t.id = "app"), document.body.appendChild(t));
  const e = t,
    s = new y0(240),
    i = [];
  // 性能采样出口：控制台里 `__sfPerf.snapshot()` 就能拿到 sim/render/hud/audio 的分项耗时，
  // 手机上排查卡顿不用再改代码重打包。
  typeof window < "u" &&
    (window.__sfPerf = { snapshot: () => s.snapshot(), reset: () => s.reset() });
  let a = "boot",
    o = null,
    r = { cancelled: !1 },
    l = 0,
    c = null,
    f = 0,
    d = !1,
    h = new AbortController(),
    u = null;
  const m = () => {
      const L = u;
      ((u = null), L?.());
    },
    x = (L) => {
      (m(), L.halt());
      let B = !1;
      const G = () => {
        if (!B) {
          ((B = !0), u === G && (u = null));
          try {
            L.dispose();
          } catch (et) {
            console.error(et);
          }
        }
      };
      u = G;
      const q = () => {
        typeof window.requestIdleCallback == "function"
          ? window.requestIdleCallback(G, { timeout: 1500 })
          : window.setTimeout(G, 0);
      };
      window.setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(q)), Vq);
    },
    p = () => {
      if (!d) {
        try {
          location.reload();
        } catch {}
        return;
      }
      (l++, (r.cancelled = !0), c?.close(), (c = null));
      try {
        o?.dispose();
      } catch (L) {
        console.error(L);
      }
      o = null;
      try {
        (m(), h.abort(), q8(), zi());
      } catch (L) {
        console.error(L);
      }
      (e.replaceChildren(), P("title"));
    },
    g = (L, B) => {
      const G = o5(L);
      if (jq.test(G)) return;
      if ((i.length >= Wq && i.shift(), i.push(G), s1(), c)) {
        c.addDetail(G);
        return;
      }
      o?.setPause("error", !0);
      const q = [{ label: "重新开始", primary: !0, onClick: p }];
      (!B &&
        (!o || o.loop.running) &&
        q.push({
          label: o ? "继续游戏" : "继续",
          primary: !1,
          onClick() {
            ((c = null), o?.setPause("error", !1));
          },
        }),
        (c = R1(e, {
          title: "运行异常",
          tone: "error",
          lines: [
            B
              ? "程序遇到无法恢复的错误，请点击「重新开始」返回主菜单。"
              : "程序运行过程中出现异常，可尝试继续或重新开始。",
          ],
          detail: G,
          buttons: q,
        })));
    };
  const isExtErr = (file, err) => {
    const text = `${file || ""}\n${(err && err.stack) || ""}`;
    return /(?:chrome|moz|safari|safari-web|edge)-extension:\/\//i.test(text);
  };
  (window.addEventListener("error", (L) => {
    if (isExtErr(L.filename, L.error)) return;
    (!L.error && !L.message) || g(L.error ?? L.message, !1);
  }),
    window.addEventListener("unhandledrejection", (L) => {
      if (isExtErr("", L.reason)) return;
      g(L.reason, !1);
    }));
  let y, v;
  try {
    Hf();
    const L = {};
    (n.quality && (L.quality = n.quality),
      n.showFps && (L.showFps = !0),
      n.autoBuy !== null && (L.autoBuy = n.autoBuy),
      n.tutorial !== null && (L.tutorial = n.tutorial),
      n.objectiveHints !== null && (L.objectiveHints = n.objectiveHints),
      (y = $q(yH({ quality: MI() }), L, vH)),
      (v = zT()));
  } catch (L) {
    (console.error(L),
      i.push(o5(L)),
      s1(),
      R1(e, {
        title: "启动失败",
        tone: "error",
        page: !0,
        lines: ["游戏初始化时出错，无法继续。请重新载入页面；若问题依旧，换用新版浏览器再试。"],
        detail: o5(L),
        buttons: [
          {
            label: "重新载入",
            primary: !0,
            onClick() {
              try {
                location.reload();
              } catch {}
            },
          },
        ],
      }));
    return;
  }
  d = !0;
  const _ = y.current,
    k = () => v.setVolumes({ master: _.masterVolume, sfx: _.sfxVolume, music: _.musicVolume });
  k();
  initMobilePwa(_);
  const M = new Set(),
    S = () => _,
    b = (L) => {
      (y.update(L), k(), L.landscapeHint !== void 0 && setLandscapeHintEnabled(L.landscapeHint));
      for (const B of M) B(L);
    },
    T = (L) => {
      try {
        return xB(L);
      } catch (G) {
        return (console.warn(G), "");
      }
    },
    E = { getSettings: S, updateSettings: b, audio: v, portrait: T, createHeroPreview: gB },
    A = {
      get phase() {
        return a;
      },
      get world() {
        return o?.world ?? null;
      },
      get state() {
        return o?.state ?? null;
      },
      get renderer() {
        return o?.renderer ?? null;
      },
      get hud() {
        return o?.hud ?? null;
      },
      get loop() {
        return o?.loop ?? null;
      },
      get config() {
        return o?.config ?? null;
      },
      get session() {
        return o;
      },
      audio: v,
      perf: s,
      settings: _,
      params: n,
      get matches() {
        return f;
      },
      errors: i,
      restart: p,
    };
  window.__moba = A;
  const C = {
      app: e,
      audio: v,
      menuHost: E,
      perf: s,
      getSettings: S,
      updateSettings: b,
      onSettings(L) {
        return (M.add(L), () => M.delete(L));
      },
      portrait: T,
      onLoopError: (L) => {
        (console.error(L), g(L, !0));
      },
      setPhase(L) {
        a = L;
      },
    },
    R = (L) => new Promise((B) => window.setTimeout(B, L));
  async function I(L) {
    const B = ++l;
    r = { cancelled: !1 };
    const G = r;
    h = new AbortController();
    const q = h.signal;
    let et = L;
    for (;;) {
      let ct;
      if (et === "direct") ct = { heroId: n.hero ?? "chijin", skin: n.skin ?? null, difficulty: n.difficulty ?? "normal" };
      else if (((a = "menu"), (ct = await $H(e, E, { start: et, signal: q })), B !== l)) return;
      (m(), f++);
      const rt = await Uq(
        C,
        ct,
        { seed: ct.mp ? ct.mp.seed : (n.seed ?? qq()), autoPlay: n.auto, speed: n.speed, fastLoad: et === "direct" },
        G,
      );
      if (B !== l) {
        rt?.dispose();
        return;
      }
      if (!rt) return;
      o = rt;
      const mt = await rt.finished;
      if (B !== l) return;
      if (mt.kind === "quit") {
        (x(rt), (o = null), (et = ct.mode === "mp" ? "mp" : "title"));
        continue;
      }
      ((a = "result"), rt.disposeHud(), _.tutorial && !rt.config.autoPlay && b({ tutorial: !1 }));
      const nt = QH(e, mt.state, E, { signal: q });
      if ((await R(Gq), B !== l)) return;
      (x(rt), (o = null));
      const H = await nt;
      if (B !== l) return;
      et = ct.mode === "mp" ? "mp" : H === "again" ? (ct.mode === "custom" ? "custom" : "select") : "title";
    }
  }
  function P(L) {
    I(L).catch((B) => {
      (console.error(B), g(B, !0));
    });
  }
  const hasRoomInvite = (() => {
    try {
      return !!new URLSearchParams(location.search).get("room");
    } catch {
      return !1;
    }
  })();
  const F = () => {
    if (!Rq()) {
      ((a = "unsupported"),
        s1(),
        R1(e, {
          title: "无法启动神人联盟",
          page: !0,
          lines: ["游戏需要 WebGL2 图形加速，但当前浏览器或设备没有提供。"],
          list: [
            "把浏览器更新到最新版本(Chrome、Edge、Safari 15 以上、Firefox 均可)",
            "在浏览器设置里开启「硬件加速」后重启浏览器",
            "关闭省电模式，或换一台设备再试",
          ],
          buttons: [{ label: "重新检测", primary: !0, onClick: F }],
        }));
      return;
    }
    if ((P(n.skipMenu ? "direct" : hasRoomInvite ? "mp" : "title"), s1(), !n.skipMenu)) {
      const L = () => {
        T("chijin");
      };
      typeof window.requestIdleCallback == "function"
        ? window.requestIdleCallback(L, { timeout: 3e3 })
        : window.setTimeout(L, 1200);
    }
  };
  F();
}

Xq();