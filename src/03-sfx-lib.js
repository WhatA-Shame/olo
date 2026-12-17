// 03-sfx-lib.js — 统一补全音效库（装备特效、英雄跑动脚步、缺失技能施法与全英雄技能触发配套音效）
import { At } from './01-audio.js';

const mkHit = (cat, desc, f0, f1, fc, loud = -12, len = 0.24, drive = 2.0) =>
  At(
    cat,
    desc,
    (n) => {
      const t = n.drive(drive);
      n.osc({ f: f0, f1, ft: len * 0.45, a: 0.001, d: len * 0.8, g: 0.78, to: t });
      n.noise({ k: 'pink', flt: 'bandpass', fc, Q: 1.6, a: 0.002, d: len * 0.65, g: 0.52, to: t });
    },
    { loud, len, gap: 0.05, prio: 2, rev: 0.14 },
  );

const mkWhoosh = (cat, desc, f0, f1, fc, loud = -13, len = 0.26) =>
  At(
    cat,
    desc,
    (n) => {
      const t = n.drive(1.5);
      n.osc({ f: f0, f1, ft: len * 0.7, a: 0.004, d: len * 0.85, g: 0.56, to: t });
      n.noise({ k: 'white', flt: 'bandpass', fc, Q: 1.5, a: 0.006, d: len * 0.8, g: 0.52, to: t });
    },
    { loud, len, gap: 0.05, prio: 2, rev: 0.15 },
  );

const mkChime = (cat, desc, base, ratios, loud = -14, len = 0.28) =>
  At(
    cat,
    desc,
    (n) => {
      const t = n.drive(1.4);
      n.ring(base, ratios, { a: 0.002, d: len * 0.82, g: 0.58, to: t });
      n.osc({ f: base * 0.5, f1: base * 0.72, ft: len * 0.6, a: 0.004, d: len * 0.72, g: 0.36, to: t });
    },
    { loud, len, gap: 0.05, prio: 1, rev: 0.18 },
  );

const mkBoom = (cat, desc, f0, f1, fc, loud = -9, len = 0.48, drive = 2.6) =>
  At(
    cat,
    desc,
    (n) => {
      const t = n.drive(drive);
      n.osc({ f: f0, f1, ft: len * 0.55, a: 0.001, d: len * 0.9, g: 0.92, to: t });
      n.noise({ k: 'pink', flt: 'lowpass', fc, a: 0.002, d: len * 0.85, g: 0.78, to: t });
      n.ring(f0 * 2.4, [1, 1.38, 1.85], { a: 0.002, d: len * 0.45, g: 0.32, to: t });
    },
    { loud, len, gap: 0.07, prio: 2, rev: 0.24 },
  );

const mkSquish = (cat, desc, f0, f1, loud = -14, len = 0.24) =>
  At(
    cat,
    desc,
    (n) => {
      const t = n.drive(1.4);
      n.osc({ f: f0, f1, ft: len * 0.6, a: 0.004, d: len * 0.78, g: 0.62, to: t });
      n.noise({ k: 'pink', flt: 'bandpass', fc: 980, Q: 2.4, a: 0.005, d: len * 0.6, g: 0.44, to: t });
    },
    { loud, len, gap: 0.06, prio: 1, rev: 0.12 },
  );

export { At, mkHit, mkWhoosh, mkChime, mkBoom, mkSquish };

export const SFX_LIB = {
  // ── 通用英雄跑动脚步 ───────────────────────────────────────────────
  hero_footstep: At(
    '移动',
    '英雄跑动脚步',
    (n) => {
      n.osc({ w: 'triangle', f: 165, f1: 72, ft: 0.028, a: 0.001, d: 0.036, g: 0.34 });
      n.noise({ k: 'white', flt: 'bandpass', fc: 1950, fc1: 1100, q: 2.2, a: 0.001, d: 0.032, g: 0.24 });
    },
    { loud: -27, len: 0.065, gap: 0.16, prio: 0, jitter: 0.1, rev: 0.05 },
  ),

  // ── 装备触发全套音效（全量重制）──────────────────────────────────
  fx_item_smash_hit: At(
    '装备',
    '大锤重砸铁砧震地',
    (n) => {
      const d = n.drive(2.5);
      n.osc({ w: 'sine', f: 145, f1: 38, ft: 0.18, a: 0.001, d: 0.3, g: 0.86, to: d });
      n.osc({ w: 'triangle', f: 380, f1: 115, ft: 0.075, a: 0.001, d: 0.11, g: 0.46, to: d });
      n.ring(740, [1, 1.47, 2.28], { a: 0.001, d: 0.24, g: 0.26 });
      n.scatter(4, 0.015, 0.18, (s) =>
        n.noise({ k: 'pink', flt: 'bandpass', fc: n.rr(900, 2600), q: 1.8, t: s, a: 0.001, d: 0.045, g: 0.3 }),
      );
    },
    { loud: -11, len: 0.42, gap: 0.07, prio: 2, rev: 0.2 },
  ),
  fx_item_cc_proc: At(
    '装备',
    '控场装备锁扣定身',
    (n) => {
      n.noise({ k: 'white', flt: 'bandpass', fc: 3800, q: 2.4, a: 0.001, d: 0.025, g: 0.42 });
      n.osc({ w: 'triangle', f: 660, f1: 1320, ft: 0.045, a: 0.001, d: 0.08, g: 0.38 });
      n.ring(1568, [1, 1.25, 1.88], { t: 0.018, a: 0.001, d: 0.22, g: 0.28 });
    },
    { loud: -13, len: 0.28, gap: 0.06, prio: 2, rev: 0.16 },
  ),
  fx_item_suona_burst: At(
    '装备',
    '唢呐破阵甩腔高音',
    (n) => {
      const f = n.filt('bandpass', 1550, 2.4);
      const d = n.drive(2.1, f);
      // Crisp grace-note flick into piercing nasal vibrato high note
      n.osc({ w: 'reed', f: 784, f1: 1046, ft: 0.045, a: 0.004, h: 0.04, d: 0.06, g: 0.58, to: d });
      n.osc({ w: 'reed', f: 1046, f1: 1174, ft: 0.18, t: 0.055, a: 0.005, h: 0.14, d: 0.16, g: 0.66, vib: 28, vr: 9, vd: 0.03, to: d });
      n.osc({ w: 'triangle', f: 2093, f1: 2349, ft: 0.18, t: 0.055, a: 0.006, d: 0.22, g: 0.22 });
    },
    { loud: -12, len: 0.4, gap: 0.08, prio: 2, rev: 0.2 },
  ),
  fx_item_brick_crit: At(
    '装备',
    '红砖拍头脆响暴击',
    (n) => {
      const d = n.drive(2.2);
      // Hollow terracotta brick knock + comic bonk + crumbling grit
      n.osc({ w: 'triangle', f: 640, f1: 245, ft: 0.042, a: 0.001, d: 0.075, g: 0.68, to: d });
      n.osc({ w: 'sine', f: 185, f1: 88, ft: 0.065, a: 0.001, d: 0.1, g: 0.56, to: d });
      n.ring(1120, [1, 1.56, 2.42], { a: 0.001, d: 0.09, g: 0.24 });
      n.noise({ k: 'white', flt: 'bandpass', fc: 2800, q: 1.5, a: 0.001, d: 0.045, g: 0.52 });
      n.scatter(3, 0.025, 0.13, (s) =>
        n.noise({ k: 'pink', flt: 'bandpass', fc: n.rr(1400, 3200), q: 2.2, t: s, a: 0.001, d: 0.028, g: 0.24 }),
      );
    },
    { loud: -11, len: 0.26, gap: 0.06, prio: 2, rev: 0.14 },
  ),
  fx_item_baijiu_boom: At(
    '装备',
    '二锅头碎瓶烈焰爆燃',
    (n) => {
      const d = n.drive(2.2);
      // Glass bottle shatter first
      n.scatter(4, 0, 0.055, (s) =>
        n.ring(n.rr(2600, 5200), [1, 1.38], { t: s, a: 0.001, d: 0.07, g: 0.22 }),
      );
      // Alcohol ignition whoosh-pop
      n.osc({ w: 'sine', f: 170, f1: 54, ft: 0.16, t: 0.025, a: 0.003, d: 0.26, g: 0.72, to: d });
      n.noise({ k: 'pink', flt: 'bandpass', fc: 620, fc1: 2400, q: 1.0, t: 0.02, a: 0.014, d: 0.3, g: 0.76, to: d });
    },
    { loud: -10, len: 0.44, gap: 0.07, prio: 2, rev: 0.22 },
  ),
  fx_item_gas_boom: At(
    '装备',
    '煤气罐泄压轰裂',
    (n) => {
      const d = n.drive(2.8);
      // Brief valve hiss before steel tank detonation
      n.noise({ k: 'white', flt: 'highpass', fc: 3600, a: 0.002, d: 0.045, g: 0.36 });
      n.osc({ w: 'sine', f: 128, f1: 28, ft: 0.28, t: 0.032, a: 0.001, d: 0.46, g: 0.94, to: d });
      n.noise({ k: 'brown', flt: 'lowpass', fc: 2200, fc1: 190, t: 0.03, a: 0.002, d: 0.44, g: 0.86, to: d });
      // Metallic steel cylinder clang
      n.ring(520, [1, 1.62, 2.38], { t: 0.032, a: 0.001, d: 0.34, g: 0.26 });
    },
    { loud: -9, len: 0.58, gap: 0.08, prio: 2, rev: 0.26 },
  ),
  fx_item_hydrant_splash: At(
    '装备',
    '消防栓开阀高压水柱',
    (n) => {
      // Brass valve clank
      n.ring(1280, [1, 1.52], { a: 0.001, d: 0.065, g: 0.22 });
      // Pressurized foam jet surge
      n.noise({ k: 'white', flt: 'bandpass', fc: 1200, fc1: 3600, q: 1.1, t: 0.012, a: 0.015, d: 0.3, g: 0.68 });
      n.osc({ w: 'sine', f: 240, f1: 520, ft: 0.14, t: 0.01, a: 0.005, d: 0.18, g: 0.34 });
      n.scatter(4, 0.06, 0.28, (s) =>
        n.osc({ w: 'sine', f: n.rr(700, 1500), f1: n.rr(1100, 2100), t: s, a: 0.002, d: 0.04, g: 0.14 }),
      );
    },
    { loud: -11, len: 0.38, gap: 0.07, prio: 2, rev: 0.18 },
  ),

  // ── 轮椅大圣补全三技能施法 + 全部特效音效 ──────────────────────────
  cast_monkey_s1: mkWhoosh('技能施放', '轮椅大圣·丢香蕉皮', 320, 620, 1800, -12, 0.24),
  cast_monkey_s2: mkWhoosh('技能施放', '轮椅大圣·甩棍撑跳', 260, 740, 2100, -11, 0.28),
  cast_monkey_ult: mkBoom('技能施放', '轮椅大圣·轮椅大风车', 240, 82, 1900, -9, 0.44, 2.5),
  fx_monkey_peel_stomp: mkSquish('技能特效', '轮椅大圣·踩扁香蕉皮', 340, 120, -13, 0.2),
  fx_monkey_peel_slip: mkWhoosh('技能特效', '轮椅大圣·滑倒摔跤', 520, 1240, 2600, -12, 0.26),
  fx_monkey_banana_eat: mkSquish('技能特效', '轮椅大圣·啃香蕉回血', 280, 440, -14, 0.22),
  fx_monkey_ult_sweep: mkWhoosh('技能特效', '轮椅大圣·抡棍横扫', 420, 170, 1650, -12, 0.24),
  fx_monkey_stick_grow: mkChime('技能特效', '轮椅大圣·铁棍变长', 460, [1, 1.5, 2.0], -13, 0.28),
  fx_monkey_peel_throw: mkWhoosh('技能特效', '轮椅大圣·甩出蕉皮', 360, 680, 1950, -14, 0.2),
  fx_monkey_stick_throw: mkWhoosh('技能特效', '轮椅大圣·飞棍掷出', 440, 190, 2150, -12, 0.26),
  fx_monkey_pillar_slam: mkBoom('技能特效', '轮椅大圣·棍柱砸地', 210, 48, 1600, -10, 0.4, 2.4),
  fx_monkey_ult_start: mkBoom('技能特效', '轮椅大圣·大招起转', 280, 110, 2100, -10, 0.36, 2.2),

  // ── 暴走骷髅补全特效音效 ───────────────────────────────────────────
  fx_skeleton_body_mend: mkChime('技能特效', '暴走骷髅·胸腔回血叠盾', 620, [1, 1.25, 1.5], -16, 0.24),
  fx_skeleton_head_beacon: mkChime('技能特效', '暴走骷髅·头骨分身闪光', 1040, [1, 1.5], -17, 0.24),
  fx_skeleton_remnant_land: mkHit('技能特效', '暴走骷髅·残躯咔哒落地', 540, 140, 2000, -13, 0.2, 2.0),
  fx_skeleton_arm_cleave: mkWhoosh('技能特效', '暴走骷髅·拆手骨棒横扫', 580, 190, 2300, -11, 0.22),
  fx_skeleton_s2_leap: mkWhoosh('技能特效', '暴走骷髅·飞扑起跳', 260, 820, 2100, -12, 0.26),
  fx_skeleton_fireball_launch: mkWhoosh('技能特效', '暴走骷髅·头骨吐追踪火球', 640, 290, 2400, -12, 0.24),
  fx_skeleton_fireball_hit: mkBoom('技能特效', '暴走骷髅·追踪火球炸裂', 290, 82, 2200, -11, 0.28, 2.2),

  // ── 娃娃组装员补全特效音效 ─────────────────────────────────────────
  fx_doll_surround_stun: mkChime('技能特效', '娃娃组装员·围殴夹晕', 880, [1, 1.35, 1.88], -11, 0.3),
  fx_doll_charge_hit: mkHit('技能特效', '娃娃组装员·木娃冲撞闷响', 360, 110, 1550, -12, 0.22, 2.1),
  fx_doll_recall_shield: mkChime('技能特效', '娃娃组装员·召回套盾', 720, [1, 1.25, 1.62], -12, 0.28),
  fx_doll_antenna_pulse: mkChime('技能特效', '娃娃组装员·天线发信号', 1240, [1, 1.5], -14, 0.2),
  fx_doll_mega_fuse: mkBoom('技能特效', '娃娃组装员·合体巨娃', 240, 68, 1950, -9, 0.48, 2.3),

  // ── 智慧磁铁补全特效音效 ───────────────────────────────────────────
  fx_magnet_stick_attach: mkChime('技能特效', '智慧磁铁·磁棒吸上目标', 1120, [1, 1.44], -12, 0.22),
  fx_magnet_pull: mkWhoosh('技能特效', '智慧磁铁·磁力拉扯嗡鸣', 220, 480, 1400, -13, 0.28),
  fx_magnet_stick_recover: mkChime('技能特效', '智慧磁铁·磁棒回手', 960, [1, 1.26, 1.68], -13, 0.22),
  fx_magnet_s1_light: mkHit('技能特效', '智慧磁铁·甩臂轻抽', 420, 150, 1750, -13, 0.2, 1.9),
  fx_magnet_s1_heavy: mkBoom('技能特效', '智慧磁铁·满圈重甩砸晕', 230, 52, 1700, -9, 0.38, 2.6),
  fx_magnet_slam: mkBoom('技能特效', '智慧磁铁·强磁重砸', 195, 44, 1600, -10, 0.36, 2.5),
  fx_magnet_ult_slam: mkBoom('技能特效', '智慧磁铁·大招飞天落地砸', 165, 36, 1450, -8, 0.52, 2.9),
  fx_magnet_corpse_start: mkWhoosh('技能特效', '智慧磁铁·永动机追屁股启动', 180, 560, 1500, -12, 0.34),
  fx_magnet_stick_throw: mkWhoosh('技能特效', '智慧磁铁·扔出磁力棒', 460, 210, 2100, -12, 0.24),
  fx_magnet_ult_launch: mkWhoosh('技能特效', '智慧磁铁·磁力起飞升空', 210, 920, 1900, -10, 0.36),

  // ── 黄色史莱姆补全特效音效 ─────────────────────────────────────────
  fx_slime_ball_launch: mkSquish('技能特效', '黄色史莱姆·弹球射出', 240, 620, -11, 0.26),
  fx_slime_cling_start: mkSquish('技能特效', '黄色史莱姆·黏脸贴住', 320, 160, -12, 0.22),
  fx_slime_cling_tick: mkSquish('技能特效', '黄色史莱姆·吮吸吸血', 410, 250, -16, 0.16),
  fx_slime_absorb_burst: mkBoom('技能特效', '黄色史莱姆·吞噬爆开', 230, 74, 1400, -10, 0.38, 2.0),
  fx_slime_puddle_start: mkSquish('技能特效', '黄色史莱姆·化滩摊开', 210, 92, -11, 0.36),

  // ── 大脚牛 / 半马人 / 活蛆 / 纸札人 / 牛魔 / 葱仔仔补全特效音效 ───
  fx_cow_squat_done: mkHit('技能特效', '大脚牛·深蹲充能完成', 220, 88, 1200, -12, 0.26, 2.2),
  fx_cow_flykick_dash: mkWhoosh('技能特效', '大脚牛·飞踢踹出', 280, 680, 1750, -11, 0.28),
  fx_cow_ult_grow: mkBoom('技能特效', '大脚牛·大招变巨牛', 175, 58, 1300, -9, 0.46, 2.4),
  fx_horseman_charge_ready: mkChime('技能特效', '半马人·冲锋蓄满提示', 680, [1, 1.5], -13, 0.24),
  fx_horseman_trample_step: mkHit('技能特效', '半马人·践踏马蹄闷震', 165, 62, 950, -15, 0.16, 1.8),
  fx_horseman_charge_dash: mkWhoosh('技能特效', '半马人·猛冲撞飞', 240, 640, 1600, -11, 0.3),
  fx_horseman_neigh: At(
    '技能特效',
    '半马人·嘶鸣解控',
    (n) => {
      const t = n.drive(2.0);
      n.osc({ w: 'sawtooth', f: 520, f1: 860, ft: 0.14, a: 0.006, d: 0.28, g: 0.52, to: t });
      n.osc({ w: 'triangle', f: 780, f1: 420, ft: 0.22, t: 0.1, a: 0.005, d: 0.22, g: 0.42, to: t });
    },
    { loud: -11, len: 0.36, gap: 0.08, prio: 2, rev: 0.2 },
  ),
  fx_horseman_trample_start: mkBoom('技能特效', '半马人·万马奔腾开启', 210, 66, 1450, -10, 0.42, 2.3),
  fx_maggot_onhit: mkSquish('技能特效', '活蛆·粪团糊脸', 440, 210, -15, 0.16),
  fx_maggot_spray_tick: mkSquish('技能特效', '活蛆·喷毒飞溅', 520, 260, -16, 0.15),
  fx_maggot_vacuum: mkWhoosh('技能特效', '活蛆·大口吸粪回血', 180, 520, 1250, -12, 0.32),
  fx_maggot_ult_launch: mkSquish('技能特效', '活蛆·大招甩坨飞出', 260, 540, -11, 0.28),
  fx_paperboy_curse_link: At(
    '技能特效',
    '纸扎弟·朱砂丝线牵魂',
    (n) => {
      n.osc({ w: 'string', f: 622, f1: 698, ft: 0.07, a: 0.002, d: 0.18, g: 0.48 });
      n.osc({ w: 'string', f: 932, f1: 880, ft: 0.09, t: 0.025, a: 0.002, d: 0.16, g: 0.3 });
      n.noise({ k: 'white', flt: 'bandpass', fc: 3800, q: 2.5, a: 0.001, d: 0.022, g: 0.34 });
    },
    { loud: -15, len: 0.24, gap: 0.07, prio: 1, rev: 0.16 },
  ),
  fx_paperboy_bind_tick: At(
    '技能特效',
    '纸扎弟·傀儡丝紧绷刺扣',
    (n) => {
      n.osc({ w: 'string', f: 988, f1: 740, ft: 0.06, a: 0.001, d: 0.12, g: 0.46 });
      n.fm({ f: 1680, ratio: 1.72, idx: 2.1, idx1: 0.15, idt: 0.04, a: 0.001, d: 0.055, g: 0.28 });
      n.noise({ k: 'white', flt: 'bandpass', fc: 4200, q: 2.8, a: 0.001, d: 0.016, g: 0.32 });
    },
    { loud: -16, len: 0.18, gap: 0.07, prio: 1, rev: 0.12 },
  ),
  fx_niumo_s1_warn: mkHit('技能特效', '牛魔·举斧蓄力警示', 190, 96, 1100, -14, 0.22, 1.8),
  fx_scallion_basic_whip: mkWhoosh('普攻', '葱仔仔·甩葱鞭抽', 540, 210, 2400, -14, 0.18),

  // ── 史太郎（屎壳郎）普攻 + 三技能施法 + 全部特效音效 ──────────────
  atk_dungbeetle_swing: mkWhoosh('普攻', '史太郎·硬角前顶挥拍', 240, 120, 1350, -14, 0.18),
  atk_dungbeetle_hit: mkHit('普攻', '史太郎·硬壳撞击闷响', 290, 88, 1450, -12, 0.2, 2.1),
  cast_dungbeetle_s1: mkWhoosh('技能施放', '史太郎·猛推粪球滚出', 190, 420, 1250, -11, 0.28),
  cast_dungbeetle_s2: mkWhoosh('技能施放', '史太郎·扒拉拱地或展翅扑球', 240, 660, 1650, -11, 0.28),
  cast_dungbeetle_ult: mkBoom('技能施放', '史太郎·巨球碾压轰鸣启动', 175, 52, 1300, -9, 0.46, 2.5),
  fx_dungbeetle_poop_eat: mkSquish('技能特效', '史太郎·滚球吸吃粪坨回血', 260, 480, -13, 0.24),
  fx_dungbeetle_ball_catch: mkChime('技能特效', '史太郎·重新骑回粪球', 520, [1, 1.33, 1.67], -12, 0.24),
  fx_dungbeetle_ball_hit: mkHit('技能特效', '史太郎·粪球保龄撞飞', 240, 74, 1350, -11, 0.24, 2.3),
  fx_dungbeetle_ball_push: mkWhoosh('技能特效', '史太郎·推球呼啸起步', 180, 380, 1180, -12, 0.26),
  fx_dungbeetle_ball_recall: mkWhoosh('技能特效', '史太郎·招手收球回滚', 360, 175, 1480, -12, 0.26),
  fx_dungbeetle_wing_leap: At(
    '技能特效',
    '史太郎·振翅嗡鸣飞扑接球',
    (n) => {
      const t = n.drive(1.7);
      n.osc({ w: 'sawtooth', f: 160, f1: 360, ft: 0.22, a: 0.005, d: 0.28, g: 0.44, to: t });
      n.noise({ k: 'white', flt: 'bandpass', fc: 1900, Q: 1.4, a: 0.006, d: 0.26, g: 0.48, to: t });
    },
    { loud: -11, len: 0.3, gap: 0.06, prio: 2, rev: 0.16 },
  ),
  fx_dungbeetle_ball_slam: mkBoom('技能特效', '史太郎·飞扑落球重砸震飞', 185, 44, 1450, -9, 0.42, 2.6),
  fx_dungbeetle_dig_dash: mkSquish('技能特效', '史太郎·扒拉拉坨拱地短冲', 220, 110, -12, 0.24),
  fx_dungbeetle_ult_start: mkBoom('技能特效', '史太郎·巨型粪球碾压发动', 165, 48, 1250, -9, 0.46, 2.5),
  fx_dungbeetle_ult_boom: mkBoom('技能特效', '史太郎·巨球砸碎四处炸粪', 145, 32, 1350, -8, 0.56, 2.9),
  fx_dungbeetle_poop_trail: mkSquish('技能特效', '史太郎·巨球碾地粑粑轨迹', 150, 95, -22, 0.14),
  // ── 弹簧鞋专属弹簧起跳与落地音效 ──────────────────────────────
  fx_spring_shoes_jump: At(
    '装备特效',
    '弹簧鞋·金属卷簧弹射',
    (n) => {
      // Crisp sole snap + metallic coil boing with pitch wobble
      n.noise({ k: 'white', flt: 'bandpass', fc: 2600, q: 2.0, a: 0.001, d: 0.025, g: 0.36 });
      n.osc({ w: 'sine', f: 195, f1: 720, ft: 0.17, a: 0.002, d: 0.24, g: 0.68, vib: 52, vr: 24, vd: 0.01 });
      n.osc({ w: 'triangle', f: 390, f1: 1120, ft: 0.14, t: 0.015, a: 0.003, d: 0.18, g: 0.3, vib: 38, vr: 26, vd: 0.01 });
      n.ring(620, [1, 1.56, 2.34], { t: 0.004, a: 0.002, d: 0.16, g: 0.2 });
    },
    { loud: -11, len: 0.28, gap: 0.06, prio: 2, rev: 0.14 },
  ),
  fx_spring_shoes_land: At(
    '装备特效',
    '弹簧鞋·压缩回弹落地',
    (n) => {
      n.osc({ w: 'sine', f: 280, f1: 115, ft: 0.075, a: 0.001, d: 0.11, g: 0.54 });
      n.osc({ w: 'triangle', f: 165, f1: 310, ft: 0.11, t: 0.045, a: 0.004, d: 0.14, g: 0.36, vib: 36, vr: 22, vd: 0.01 });
      n.noise({ k: 'pink', flt: 'bandpass', fc: 1350, q: 1.8, a: 0.001, d: 0.06, g: 0.28 });
    },
    { loud: -13, len: 0.22, gap: 0.06, prio: 1, rev: 0.12 },
  ),
};
