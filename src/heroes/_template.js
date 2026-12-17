// _template.js — 新英雄单文件样板（复制一份改名为 <英雄编号>.js，再在 index.js 里加一行 import 即可生效）
// 说明：此模板不会被 index.js 自动加载，仅供新建英雄时照着抄写。
import { aiKit, fxKit, poseKit, registerHero, sfxKit, simKit, specKit, svgKit } from '../hero-registry.js';

const { mkHit, mkWhoosh, mkChime, mkBoom, mkSquish, At } = sfxKit;
const { W, Lt, Lr, Mt, qe, sn, Xt } = fxKit;
const { Rs, dn, je, We, xe } = svgKit;
const { bi, ze, Gi, $a } = specKit;
const { wo, oa, ds, my, fW, Wn, Va, Ba, Dh, am, tr, yS, Pr, ia, Cs, Ss } = simKit;
const { se, ye, e5, wn, x0, $s, _s, Bt, tryPeelDash, tryChaseDash, tryLethalSkill, tryLeadSkill, isLethalBlocked } = aiKit;

export function registerTemplateHeroExample() {
  registerHero({
    id: 'demo_hero',

    // 1. 英雄数值、被动与三个技能文案/数值表
    data: {
      name: '示例英雄',
      title: '演示用',
      role: 'mage',
      roleName: '法师',
      lane: 'mid',
      difficulty: 2,
      lore: '这里写英雄背景大白话。',
      tips: '这里写实战玩法大白话。',
      attackType: 'ranged',
      radius: 0.65,
      base: { hp: 2950, mana: 520, ad: 148, armor: 82, mr: 56, moveSpeed: 5.1, attackRange: 8.6, attackSpeed: 0.85 },
      growth: { hp: 225, mana: 42, ad: 8, armor: 16, mr: 10 },
      basicAttack: { windup: 0.2, damageType: 'physical', projectile: 'demo_hero_basic', projectileSpeed: 28 },
      passive: {
        name: '被动名',
        desc: '被动说明，支持 {val} 占位。',
        values: { val: 5 },
      },
      skills: {
        s1: {
          slot: 's1',
          name: '一技能名',
          brief: '一句话说明',
          tags: ['poke'],
          desc: '造成 {damage}(+{apRatio%}法强) 点法术伤害。',
          maxLevel: 6,
          cooldown: [6, 5.6, 5.2, 4.8, 4.4, 4],
          manaCost: [45, 50, 55, 60, 65, 70],
          cast: { type: 'direction', range: 11, width: 1.5 },
          values: { damage: [140, 180, 220, 260, 300, 340], apRatio: 0.75, speed: 24 },
          castTime: 0.14,
        },
        s2: {
          slot: 's2',
          name: '二技能名',
          brief: '一句话说明',
          tags: ['dash'],
          desc: '向前跳出并加速 {dur} 秒。',
          maxLevel: 6,
          cooldown: [11, 10.4, 9.8, 9.2, 8.6, 8],
          manaCost: [55, 55, 55, 55, 55, 55],
          cast: { type: 'direction', range: 6.5, width: 1.6 },
          values: { leapTime: 0.35, dur: 2.5, msBonus: 0.35 },
          castTime: 0.08,
        },
        ult: {
          slot: 'ult',
          name: '大招名',
          brief: '一句话说明',
          tags: ['burst'],
          desc: '轰出一发大炮造成 {damage}(+{apRatio%}法强) 点法术伤害。',
          maxLevel: 3,
          cooldown: [42, 36, 30],
          manaCost: [90, 100, 110],
          cast: { type: 'direction', range: 26, width: 2.2 },
          values: { damage: [320, 460, 600], apRatio: 1.05, speed: 36 },
          castTime: 0.25,
        },
      },
      palette: { primary: '#5bc0eb', secondary: '#223344', accent: '#fde74c', glow: '#9bc53d' },
      look: '一句话外形印象。',
    },

    // 2. 推荐出装（至少一套）
    builds: [
      { name: '常规输出', items: ['spray_can', 'roller_shoes', 'spring_shoes', 'radio', 'ddvp_concentrate', 'baijiu', 'steel_basin'] },
    ],

    // 3. 如果复用现成卡丁车模型，直接写这一行即可转正
    // kart: { id: 'demo_hero', name: '示例英雄', native: true },

    // 4. 图鉴补充信息（可选）
    codex: { tag: '炮台法师', quote: '这里写一句搞怪台词。' },

    // 5. 音效（词条 + 普攻 + 弹道 + 特效映射）
    sfx: {
      lib: {
        atk_demo_hero_launch: mkWhoosh('普攻', '示例·普攻发射', 520, 260, 1800, -14, 0.16),
        atk_demo_hero_hit: mkHit('普攻', '示例·普攻命中', 320, 140, 1400, -14, 0.16, 1.8),
        cast_demo_hero_s1: mkWhoosh('技能施放', '示例·一技能施放', 440, 220, 1600, -12, 0.22),
        cast_demo_hero_s2: mkChime('技能施放', '示例·二技能施放', 420, [1, 1.25], -12, 0.22),
        cast_demo_hero_ult: mkBoom('技能施放', '示例·大招轰出', 190, 60, 1400, -9, 0.45, 2.4),
        fx_demo_hero_hit: mkHit('技能特效', '示例·技能命中', 280, 90, 1300, -11, 0.24, 2.1),
      },
      atkSwing: 'atk_demo_hero_launch',
      atkHit: 'atk_demo_hero_hit',
      projLaunch: { demo_hero_basic: 'atk_demo_hero_launch', demo_hero_s1: 'cast_demo_hero_s1' },
      projHit: { demo_hero_basic: 'atk_demo_hero_hit', demo_hero_s1: 'fx_demo_hero_hit' },
    },

    // 6. 特效与弹道外观
    fx: {
      demo_hero_hit(n, t) {
        const s = t.pos.x,
          i = t.pos.y;
        Lr(n, s, i, 0.2, 1.8, 0.26, Lt(0x5bc0eb), 1.9, 0.9);
      },
    },
    projectiles: {
      demo_hero_basic: { core: 0x5bc0eb, coreScale: 0.24, halo: 0x9bc53d, haloScale: 0.48, trail: Mt.mote, trailCol: 0x5bc0eb, trailCol2: W.white, trailRate: 14, trailSize: 0.2 },
      demo_hero_s1: { core: 0xfde74c, coreScale: 0.34, halo: 0x5bc0eb, haloScale: 0.72, trail: Mt.mote, trailCol: 0xfde74c, trailCol2: W.white, trailRate: 22, trailSize: 0.28 },
    },

    // 6b. 选将界面的五维雷达图（生存/输出/控制/机动/上手，满分10）
    radar: { survive: 4.5, damage: 9.0, control: 6.5, mobility: 7.0, ease: 6.5 },

    // 7. 状态图标、悬浮文案与通用 AI 战术语义标签（可选 ai 字段：复活/无敌/反伤/死亡自爆会自动被全游戏 AI 识别）
    buffs: {
      demo_hero_haste: {
        name: '提速中',
        kind: 'buff',
        icon: 's2',
        tip: (b) => `移动速度提高 ${Math.round((b.value || 0) * 100)}%。`,
        // 示例：若是复活/自爆/无敌类 Buff，直接声明 ai 字段即可零改核心：
        // ai: { targetPriority: -5, effHpMult: 2, ignoreLethal: true, reviveReady: true, deathHazard: { radius: 8, threat: 2 } },
      },
    },

    // 8. 技能图标（passive / s1 / s2 / ult）
    icons: {
      passive: () => dn(Rs('demo_hero'), je('g', '#5bc0eb', 0.9), We('g', 32, 32, 22) + `<circle cx="32" cy="32" r="14" fill="#5bc0eb" stroke="${xe}" stroke-width="2"/>`),
      s1: () => dn(Rs('demo_hero'), je('g', '#fde74c', 0.9), We('g', 32, 32, 22) + `<circle cx="32" cy="32" r="12" fill="#fde74c" stroke="${xe}" stroke-width="2"/>`),
      s2: () => dn(Rs('demo_hero'), je('g', '#9bc53d', 0.9), We('g', 32, 32, 22) + `<polygon points="32,12 48,46 16,46" fill="#9bc53d" stroke="${xe}" stroke-width="2"/>`),
      ult: () => dn(Rs('demo_hero', true), je('g', '#ff7b54', 0.95), We('g', 32, 32, 24) + `<circle cx="32" cy="32" r="16" fill="#ff7b54" stroke="${xe}" stroke-width="2"/>`),
    },

    // 9. 技能规格（供伤害估值与电脑决策使用）
    skillSpecs: () => ({
      s1: bi('demo_hero', 's1', { roles: ['poke', 'waveclear'], damage: Gi('magic', { base: 'damage', ap: 'apRatio' }), dodgeable: true }),
      s2: bi('demo_hero', 's2', { roles: ['dash', 'escape'], duration: ze('demo_hero', 's2', 'dur') }),
      ult: bi('demo_hero', 'ult', { roles: ['burst', 'poke'], damage: Gi('magic', { base: 'damage', ap: 'apRatio' }), dodgeable: true }),
    }),
    levelOrder: ['ult', 's1', 's2'],

    // 10. 局内被动与技能实现
    hooks: {
      // onTick(sim, unit, dt) {},
      // onConsumeItem(sim, unit, itemId) {},
      // onBasicAttackHit(sim, unit, target) {},
    },
    skills: ({ $a }) => ({
      s1: {
        aimSpeed: $a('demo_hero', 's1', 'speed'),
        cast(ctx) {
          const { sim, caster } = ctx;
          const dmg = oa(ctx, 'damage', { ap: 'apRatio' });
          my(sim, {
            owner: caster,
            visual: 'demo_hero_s1',
            from: Cs(caster.pos),
            dir: ctx.dir,
            speed: ctx.val('speed'),
            range: ctx.range,
            radius: 0.75,
            filter: ia(caster.team),
            onHit(s, p, u) {
              wo(ctx, u, dmg, 'magic');
              ds(s, 'demo_hero_hit', u.pos, caster.team, { unitId: caster.id, targetId: u.id });
              return true;
            },
          });
        },
      },
      s2: {
        movement: true,
        cast(ctx) {
          const { sim, caster } = ctx;
          fW(sim, caster, ctx.targetPos.x, ctx.targetPos.y, ctx.val('leapTime'), (res) => {
            if (res === 'arrived' && caster.alive) {
              Wn(sim, caster, 'haste', { duration: ctx.val('dur'), value: ctx.val('msBonus'), sourceId: caster.id, key: 'demo_hero_haste', merge: 'replace' });
            }
          });
        },
      },
      ult: {
        aimSpeed: $a('demo_hero', 'ult', 'speed'),
        cast(ctx) {
          const { sim, caster } = ctx;
          const dmg = oa(ctx, 'damage', { ap: 'apRatio' });
          my(sim, {
            owner: caster,
            visual: 'demo_hero_s1',
            from: Cs(caster.pos),
            dir: ctx.dir,
            speed: ctx.val('speed'),
            range: ctx.range,
            radius: 1.1,
            filter: (u) => (u.kind === 'hero' || u.isHeroClone) && ia(caster.team)(u),
            onHit(s, p, u) {
              wo(ctx, u, dmg, 'magic');
              ds(s, 'demo_hero_hit', u.pos, caster.team, { unitId: caster.id, targetId: u.id });
              return true;
            },
          });
        },
      },
    }),

    // 11. 电脑打法（复用光标走A拉扯 + 喵精准斩杀原语，支持自定义伤害修正与选靶加权）
    ai: {
      profile: { fleeHp: 0.32, recallHp: 0.4, engage: 1.05, initiator: false, diveBackline: 0, support: false },
      engageReach: null,
      threat: 0.85,
      // 可选：接入底层精确伤害估算（让公共斩杀/越塔/补刀自动算准被动增伤）
      // damageMod: { skillMod(caster, slot, target, raw) { return raw; }, attackMod(caster, target, raw) { return raw; } },
      // 可选：动态单位状态评估（非 Buff 的特殊状态如场上分身复活）
      // unitState(unit, viewer, ctx) { return null; },
      fight(n, t, { dist }) {
        if (tryPeelDash(n, 's2', 6.0, 3.5)) return true;
        if (tryLethalSkill(n, t, 'ult', { mode: 'dir', range: 16, delay: 0.25, speed: 36, threshold: 0.92 })) return true;
        if (tryLeadSkill(n, t, 's1', { mode: 'dir', range: 10.5, delay: 0.14, speed: 24 })) return true;
        if (tryChaseDash(n, t, 's2', 6.0, { hpMax: 0.32, minAdv: 1.2 })) return true;
        return false;
      },
      lethal(n, t) {
        return (
          tryLethalSkill(n, t, 's1', { mode: 'dir', range: 10.5, delay: 0.14, speed: 24, threshold: 1.05 }) ||
          tryLethalSkill(n, t, 'ult', { mode: 'dir', range: 18, delay: 0.25, speed: 36, threshold: 1.02 })
        );
      },
      poke(n, t) {
        return tryLeadSkill(n, t, 's1', { mode: 'dir', range: 10.5, delay: 0.14, speed: 24, manaFloor: se.pokeMana });
      },
    },

    // 12. 可选扩展：商店改价 / 动态按钮 / 渲染同步 / 骨架动作
    // shop: { itemPrice(hero, itemDef, baseCost) { return baseCost; } },
    // hud: { skillButton(unit, slot, skState) { return null; }, aimCast(unit, slot, def) { return null; } },
    // renderSync(unit, renderObj, animState, dt) {},
    // pose: { apply(rig, pose) {} },
  });
}
