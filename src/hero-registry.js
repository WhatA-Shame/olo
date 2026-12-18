// hero-registry.js — 单文件英雄统一登记中心
//
// 以后做新英雄只需要在 src/heroes/<英雄编号>.js 新建一个文件，
// 从本文件导入 registerHero 和常用工具包，一次性把数值、技能、特效、
// 音效、图标、状态提示、商店改价、界面按钮、电脑打法、模型与动作全部挂好。
import { HERO_BUILDS, Nh, Se, ea, f5, kr, z0 } from './02-data.js';
import { At, SFX_LIB, mkBoom, mkChime, mkHit, mkSquish, mkWhoosh } from './03-sfx-lib.js';
import { r1 } from './03-vfx.js';
import { AT, CT, ET, FX_SFX_MAP, RT } from './04-audio-2.js';
import { Lt, So, W, Xt, Xu, aP, oe, pa, qe, sn, ws } from './17-three-8.js';
import { $n, Lr, Mt, U0, xo } from './18-core.js';
import { $D, Bb, Ks, To, oi, registerBuffVfx } from './20-core-3.js';
import { EXTRA_FX_LIB, HERO_RUN_FX } from './20-fx-lib.js';
import { registerHeroRenderSync } from './31-render-10.js';
import { B0, FB, Hn, Ia, Ln, Rs, We, XB, dn, fn, hn, je, ln, xe } from './33-data-2.js';
import { T3, hH, rH } from './34-ui-2.js';
import { registerHeroHud } from './37-ui-5.js';
import { registerHeroPriceMod } from './39-ui-7.js';
import {
  $a,
  BG,
  E0,
  Gi,
  Nm,
  OG,
  Oa,
  Pk,
  S1,
  bi,
  getUnitAiState,
  isLethalBlocked,
  registerBuffAiTag,
  registerHeroDamageMod,
  registerUnitAiEvaluator,
  ze,
} from './40-ui-8.js';
import {
  $s,
  Bc,
  Bt,
  Cl,
  D3,
  Dd,
  Ii,
  Kd,
  Zp,
  _s,
  d6,
  e5,
  f6,
  jG,
  pV,
  registerHeroAi,
  se,
  tryChaseDash,
  tryLeadSkill,
  tryLethalSkill,
  tryPeelDash,
  uh,
  wn,
  x0,
  ye,
} from './41-ai.js';
import { Hl, Oi, Ss, Ui, Xk, Zo, createSummonUnit, dy, eu, hy, iu, py, tu } from './42-ai-2.js';
import {
  $m,
  Aj,
  Ba,
  Bo,
  Gm,
  Hm,
  Cj,
  Cs,
  Dh,
  FW,
  Fj,
  Jj,
  Kj,
  Lj,
  Oj,
  Pr,
  Qj,
  Uj,
  Va,
  Vj,
  Wj,
  Wn,
  Xj,
  Yj,
  Zj,
  am,
  aq,
  by,
  dW,
  ds,
  fW,
  fj,
  gS,
  gy,
  hj,
  ia,
  iq,
  jj,
  my,
  nj,
  oa,
  om,
  qj,
  registerBuffStat,
  sq,
  tr,
  vS,
  _o,
  wo,
  xS,
  yS,
  zh,
  lockPandaList,
  triggerPandaWanted,
  isHeroInFountain,
  applyConsumableEffect,
  isKangarooSuppressed,
} from './43-data-3.js';
import { registerKartHero } from './47-kart.js';
import { addEuler, evalChainFK, registerSpecialPose, setEuler, setId, setQ, solveArmIK } from './47-kart-poses.js';
import { CODEX_EXTRA, PLANNED_HEROES } from './48-codex.js';
import { HERO_BALANCE, applyHeroBalanceToHero } from './hero-balance.js';

export const REGISTERED_HEROES = new Map();

function hexToInt(hex, fallback) {
  if (typeof hex === 'number') return hex;
  if (typeof hex === 'string') {
    const clean = hex.trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{6}$/.test(clean)) return parseInt(clean, 16);
  }
  return fallback;
}

/**
 * 统一登记一个独立单文件英雄到全游戏所有子系统。
 *
 * @param {object} spec 英雄完整描述对象
 */
export function registerHero(spec) {
  if (!spec || !spec.id) throw new Error('registerHero: 缺少英雄编号 id');
  const id = spec.id;

  // 1. 英雄基础数据与名单
  if (spec.data) {
    Se[id] = { ...spec.data, id };
    if (!kr.includes(id)) kr.push(id);
    // 立刻合并外部数值微调表（确保后续技能规格与数值查询拿到微调后的结果）
    applyHeroBalanceToHero(id, HERO_BALANCE);
  }

  // 2. 推荐出装方案
  if (Array.isArray(spec.builds) && spec.builds.length > 0) {
    HERO_BUILDS[id] = spec.builds;
    if (Se[id]) {
      Se[id].builds = spec.builds;
      Se[id].build = spec.builds[0].items;
    }
  }

  // 3. 三维特效主题配色（统一转成 Lt 颜色对象，补齐 glow/hot/deep/accent/dark 五项）
  const toCol = (v, fb) => (v && typeof v === 'object' && typeof v.r === 'number' ? v : Lt(hexToInt(v, fb)));
  if (spec.vfxPalette) {
    const vp = spec.vfxPalette;
    ws[id] = {
      glow: toCol(vp.glow ?? vp.primary, 0x88ccff),
      hot: toCol(vp.hot ?? vp.accent ?? vp.glow ?? vp.primary, 0xffe066),
      deep: toCol(vp.deep ?? vp.dark ?? vp.primary, 0x224466),
      accent: toCol(vp.accent ?? vp.glow ?? vp.primary, 0xffe066),
      dark: toCol(vp.dark ?? vp.deep, 0x222633),
    };
  } else if (!ws[id] && Se[id]?.palette) {
    const p = Se[id].palette;
    ws[id] = {
      glow: toCol(p.glow ?? p.primary, 0x88ccff),
      hot: toCol(p.accent ?? p.glow ?? p.primary, 0xffe066),
      deep: toCol(p.primary ?? p.secondary, 0x224466),
      accent: toCol(p.accent ?? p.primary, 0xffe066),
      dark: toCol(p.secondary, 0x222633),
    };
  }

  // 4. 模型外观（卡丁车原生模型转正或登记）
  if (spec.kart) {
    registerKartHero({ id, kit: id, native: true, name: Se[id]?.name || id, ...spec.kart });
  }

  // 5. 图鉴补充与移出待做名单
  if (spec.codex) {
    CODEX_EXTRA[id] = spec.codex;
  }
  const plannedIdx = PLANNED_HEROES.findIndex((p) => p.id === id);
  if (plannedIdx >= 0) PLANNED_HEROES.splice(plannedIdx, 1);

  // 6. 音效（词条库 + 普攻/受击/弹道/特效映射）
  if (spec.sfx) {
    if (spec.sfx.lib) {
      for (const [k, v] of Object.entries(spec.sfx.lib)) {
        SFX_LIB[k] = v;
        r1[k] = v;
      }
    }
    if (spec.sfx.atkSwing) ET[id] = spec.sfx.atkSwing;
    if (spec.sfx.atkHit) AT[id] = spec.sfx.atkHit;
    if (spec.sfx.projLaunch) Object.assign(RT, spec.sfx.projLaunch);
    if (spec.sfx.projHit) Object.assign(CT, spec.sfx.projHit);
    if (spec.sfx.fxMap) Object.assign(FX_SFX_MAP, spec.sfx.fxMap);
  }

  // 7. 特效（技能特效 + 跑动特效 + 弹道外观）
  if (spec.fx) {
    for (const [k, fn] of Object.entries(spec.fx)) {
      EXTRA_FX_LIB[k] = fn;
      $D[k] = fn;
    }
  }
  if (spec.runFx) {
    HERO_RUN_FX[id] = spec.runFx;
  }
  if (spec.projectiles) {
    for (const [k, projCfg] of Object.entries(spec.projectiles)) {
      Bb[k] = typeof projCfg === 'function' ? projCfg : To(projCfg);
    }
  }

  // 1b. 选将雷达五维图（缺省按定位自动兜底，避免选将界面的五维图报错）
  if (spec.radar) {
    hH[id] = { survive: 6, damage: 7, control: 6, mobility: 6, ease: 6, ...spec.radar };
  } else if (!hH[id]) {
    const role = Se[id]?.role || 'fighter';
    const defRadar =
      role === 'tank'
        ? { survive: 9.2, damage: 5.8, control: 8.2, mobility: 5.8, ease: 7.8 }
        : role === 'mage'
          ? { survive: 4.5, damage: 9.2, control: 7.2, mobility: 5.5, ease: 6.4 }
          : role === 'marksman'
            ? { survive: 4.2, damage: 9.5, control: 4.8, mobility: 6.8, ease: 6.5 }
            : role === 'assassin'
              ? { survive: 5.4, damage: 9.2, control: 4.2, mobility: 9.2, ease: 4.5 }
              : role === 'support'
                ? { survive: 7.6, damage: 5.4, control: 8.8, mobility: 6.4, ease: 7.6 }
                : { survive: 7.6, damage: 7.8, control: 6.2, mobility: 7.0, ease: 7.0 };
    hH[id] = defRadar;
  }

  // 8. 状态词条（角标名称/正负属性 + 悬浮说明文案 + 图标 + 属性修正）
  if (spec.buffs) {
    for (const [bid, bDef] of Object.entries(spec.buffs)) {
      if (bDef.name) {
        T3[bid] = { name: bDef.name, kind: bDef.kind || 'buff' };
      }
      if (typeof bDef.tip === 'function') {
        FB[bid] = bDef.tip;
      } else if (typeof bDef.tip === 'string') {
        const text = bDef.tip;
        FB[bid] = () => text;
      }
      if (typeof bDef.icon === 'function') {
        rH[bid] = bDef.icon;
      } else if (typeof bDef.icon === 'string') {
        const iconSlot = bDef.icon;
        rH[bid] = () => Ia(id, iconSlot);
      }
      if (typeof bDef.stat === 'function') {
        registerBuffStat(bid, bDef.stat);
      }
      // 通用 AI 战术语义标签（如复活、无敌、反伤、死亡自爆等）
      if (bDef.ai) {
        registerBuffAiTag(bid, bDef.ai);
      }
    }
  }
  // 自定义 BUFF 的 3D 表现：单文件英雄可以自己画（蛤蟆的背上毒包、脚下跳跃范围圈）
  if (spec.buffVfx) {
    for (const [bid, vDef] of Object.entries(spec.buffVfx)) {
      registerBuffVfx(bid, vDef);
    }
  }

  // 9. 技能图标
  if (spec.icons) {
    XB[id] = spec.icons;
  }

  // 10. 界面按钮动态切换与施法指示器
  if (spec.hud) {
    registerHeroHud(id, spec.hud);
  }

  // 11. 商店改价被动（例如小卖部批发价）
  if (spec.shop?.itemPrice) {
    registerHeroPriceMod(id, spec.shop.itemPrice);
  }

  // 12. 技能伤害估算规格、加点顺位与区域警示类型
  if (spec.skillSpecs) {
    const built = typeof spec.skillSpecs === 'function' ? spec.skillSpecs({ bi, ze, Gi, E0, $a, Se }) : spec.skillSpecs;
    Oa[id] = built;
  }
  if (spec.levelOrder) {
    OG[id] = spec.levelOrder;
  } else if (!OG[id]) {
    OG[id] = ['ult', 's1', 's2'];
  }
  if (spec.zoneKinds) {
    Object.assign(BG, spec.zoneKinds);
  }

  // 13. 局内被动/每帧循环/普攻/击杀/吃消耗品钩子
  if (spec.hooks) {
    tu(id, spec.hooks);
  }

  // 14. 主动技能实现（s1 / s2 / ult；支持传对象或工厂函数以便读取已合并微调表的数值）
  if (spec.skills) {
    const builtSkills = typeof spec.skills === 'function' ? spec.skills({ $a, E0, Se, Nh }) : spec.skills;
    for (const [slot, impl] of Object.entries(builtSkills)) {
      Oi(id, slot, impl);
    }
  }

  // 15. 电脑打法（基础性格、施法动作表、开团距离、威胁度与五大决策钩子）
  if (spec.ai) {
    if (spec.ai.profile) jG[id] = spec.ai.profile;
    pV[id] = spec.ai.castMap || { cast_s1: 's1', cast_s2: 's2', cast_ult: 'ult' };
    if ('engageReach' in spec.ai) {
      const er = spec.ai.engageReach;
      f6[id] = typeof er === 'number' ? { slot: 's2', reach: er } : er;
    }
    if (typeof spec.ai.threat === 'number') d6[id] = spec.ai.threat;
    if (spec.ai.damageMod || spec.ai.skillMod || spec.ai.attackMod || spec.ai.dpsMod) {
      const dm = typeof spec.ai.damageMod === 'object' && spec.ai.damageMod ? spec.ai.damageMod : {};
      registerHeroDamageMod(id, {
        skillMod: dm.skillMod || spec.ai.skillMod,
        attackMod: dm.attackMod || spec.ai.attackMod,
        dpsMod: dm.dpsMod || spec.ai.dpsMod,
      });
    }
    if (typeof spec.ai.unitState === 'function') {
      const evalFn = spec.ai.unitState;
      registerUnitAiEvaluator((unit, viewer, ctx, out) => {
        if (unit.heroId !== id) return;
        const piece = evalFn(unit, viewer, ctx, out);
        if (piece && typeof piece === 'object') {
          if (typeof piece.targetPriority === 'number') out.targetPriority += piece.targetPriority;
          if (typeof piece.effHpMult === 'number' && piece.effHpMult > 0) out.effHpMult *= piece.effHpMult;
          if (piece.ignoreLethal) out.ignoreLethal = true;
          if (piece.invuln) ((out.invuln = true), (out.ignoreLethal = true));
          if (piece.reviveReady) ((out.reviveReady = true), (out.ignoreLethal = true));
          if (typeof piece.reflect === 'number' && piece.reflect > 0) out.reflect += piece.reflect;
          if (typeof piece.selfAggroMult === 'number' && piece.selfAggroMult > 0) out.selfAggroMult *= piece.selfAggroMult;
          if (typeof piece.selfFleeHp === 'number') {
            out.selfFleeHp = out.selfFleeHp === null ? piece.selfFleeHp : Math.min(out.selfFleeHp, piece.selfFleeHp);
          }
          if (typeof piece.selfFleeAdv === 'number') {
            out.selfFleeAdv = out.selfFleeAdv === null ? piece.selfFleeAdv : Math.min(out.selfFleeAdv, piece.selfFleeAdv);
          }
          if (piece.deathHazard && piece.deathHazard.radius > 0) {
            if (!out.deathHazard || piece.deathHazard.threat > out.deathHazard.threat) out.deathHazard = piece.deathHazard;
          }
        }
      });
    }
    if (
      spec.ai.fight ||
      spec.ai.lethal ||
      spec.ai.poke ||
      spec.ai.clear ||
      spec.ai.flee ||
      spec.ai.preAct ||
      spec.ai.kite ||
      spec.ai.combatAggro ||
      spec.ai.engageDist ||
      spec.ai.bully ||
      spec.ai.pokeRange ||
      spec.ai.targetScore
    ) {
      registerHeroAi(id, {
        fight: spec.ai.fight,
        lethal: spec.ai.lethal,
        poke: spec.ai.poke,
        clear: spec.ai.clear,
        flee: spec.ai.flee,
        preAct: spec.ai.preAct,
        kite: spec.ai.kite,
        combatAggro: spec.ai.combatAggro,
        engageDist: spec.ai.engageDist,
        bully: spec.ai.bully,
        pokeRange: spec.ai.pokeRange,
        targetScore: spec.ai.targetScore,
      });
    }
  }

  // 16. 渲染状态同步与骨架动作姿态
  if (spec.renderSync) {
    registerHeroRenderSync(id, spec.renderSync);
  }
  if (spec.pose) {
    registerSpecialPose(spec.kart?.id || id, spec.pose);
  }

  REGISTERED_HEROES.set(id, spec);
  return spec;
}

// ── 分门别类打包的常用工具，单文件英雄只需一行 import 就能全拿到 ──────────
export const sfxKit = { At, mkHit, mkWhoosh, mkChime, mkBoom, mkSquish };
export const fxKit = { ws, W, Lt, oe, Lr, U0, qe, sn, Xt, Mt, $n, aP, So, Xu, pa, xo, To, Ks, oi };
export const svgKit = { Rs, dn, je, We, fn, xe, hn, Hn, Ln, B0 };
export const specKit = { bi, ze, Gi, $a, E0, Nm, Pk, Nh, Se, ea, f5, z0, ln };
export const simKit = {
  _o,
  Hm,
  wo,
  zh,
  Bo,
  oa,
  ds,
  my,
  FW,
  fW,
  dW,
  Wn,
  Va,
  Ba,
  Dh,
  am,
  tr,
  yS,
  Pr,
  ia,
  Cs,
  Ss,
  Ui,
  Zo,
  Xk,
  Hl,
  createSummonUnit,
  eu,
  iu,
  sq,
  iq,
  aq,
  by,
  nj,
  gy,
  gS,
  xS,
  vS,
  hj,
  fj,
  Vj,
  Wj,
  jj,
  qj,
  Xj,
  Yj,
  Kj,
  Zj,
  Qj,
  Jj,
  om,
  Oj,
  Aj,
  Cj,
  Lj,
  Fj,
  Uj,
  lockPandaList,
  triggerPandaWanted,
  $m,
  Gm,
  py,
  dy,
  hy,
  isHeroInFountain,
  applyConsumableEffect,
  isKangarooSuppressed,
};
export const aiKit = {
  se,
  ye,
  e5,
  wn,
  x0,
  $s,
  _s,
  Bc,
  Cl,
  Kd,
  Ii,
  Bt,
  Dd,
  Zp,
  uh,
  D3,
  Nm,
  S1,
  xo,
  getUnitAiState,
  isLethalBlocked,
  registerBuffAiTag,
  registerHeroDamageMod,
  registerUnitAiEvaluator,
  tryPeelDash,
  tryChaseDash,
  tryLethalSkill,
  tryLeadSkill,
};
export const poseKit = { evalChainFK, solveArmIK, setEuler, addEuler, setQ, setId, registerSpecialPose };
