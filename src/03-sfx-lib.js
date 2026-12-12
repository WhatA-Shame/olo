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
      n.osc({ f: 118, f1: 58, ft: 0.045, a: 0.002, d: 0.055, g: 0.38 });
      n.noise({ k: 'pink', flt: 'bandpass', fc: 1150, Q: 1.8, a: 0.002, d: 0.045, g: 0.26 });
    },
    { loud: -26, len: 0.08, gap: 0.16, prio: 0, jitter: 0.08, rev: 0.06 },
  ),

  // ── 装备触发全套音效 ───────────────────────────────────────────────
  fx_item_smash_hit: mkBoom('装备', '大锤重砸震地', 210, 44, 1500, -10, 0.38, 2.5),
  fx_item_cc_proc: mkChime('装备', '控场装备触发震鸣', 920, [1, 1.33, 1.78], -13, 0.26),
  fx_item_suona_burst: At(
    '装备',
    '唢呐破阵高音',
    (n) => {
      const t = n.drive(2.4);
      n.osc({ w: 'sawtooth', f: 660, f1: 880, ft: 0.12, a: 0.006, d: 0.3, g: 0.56, to: t });
      n.osc({ w: 'triangle', f: 1320, f1: 1760, ft: 0.14, a: 0.008, d: 0.24, g: 0.32, to: t });
    },
    { loud: -12, len: 0.34, gap: 0.08, prio: 2, rev: 0.22 },
  ),
  fx_item_brick_crit: mkHit('装备', '板砖拍头暴击', 480, 92, 1850, -10, 0.24, 2.6),
  fx_item_baijiu_boom: mkBoom('装备', '二锅头烈酒爆燃', 260, 58, 2200, -10, 0.42, 2.4),
  fx_item_gas_boom: mkBoom('装备', '煤气罐轰然炸裂', 180, 32, 1750, -8, 0.56, 3.0),
  fx_item_hydrant_splash: At(
    '装备',
    '消防栓水柱喷溅',
    (n) => {
      const t = n.drive(1.5);
      n.noise({ k: 'white', flt: 'bandpass', fc: 2100, Q: 0.9, a: 0.006, d: 0.34, g: 0.68, to: t });
      n.osc({ f: 380, f1: 140, ft: 0.22, a: 0.004, d: 0.26, g: 0.45, to: t });
    },
    { loud: -11, len: 0.38, gap: 0.07, prio: 2, rev: 0.2 },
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
  fx_paperboy_curse_link: mkChime('技能特效', '纸札人·晦气牵线', 780, [1, 1.18, 1.62], -15, 0.22),
  fx_paperboy_bind_tick: mkChime('技能特效', '纸札人·纸绳勒痛', 920, [1, 1.41], -16, 0.18),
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
    '弹簧鞋·嘎嘣弹跳起飞',
    (n) => {
      const t = n.drive(1.5);
      n.osc({ w: 'triangle', f: 165, f1: 590, ft: 0.19, a: 0.003, d: 0.25, g: 0.72, to: t });
      n.osc({ w: 'sine', f: 310, f1: 760, ft: 0.16, a: 0.012, d: 0.22, g: 0.44, to: t });
      n.ring(420, [1, 1.48, 2.02], { a: 0.004, d: 0.2, g: 0.28, to: t });
    },
    { loud: -11, len: 0.28, gap: 0.06, prio: 2, rev: 0.14 },
  ),
  fx_spring_shoes_land: At(
    '装备特效',
    '弹簧鞋·回弹落地嗡响',
    (n) => {
      const t = n.drive(1.4);
      n.osc({ w: 'triangle', f: 340, f1: 150, ft: 0.11, a: 0.002, d: 0.17, g: 0.56, to: t });
      n.osc({ w: 'sine', f: 190, f1: 295, ft: 0.14, a: 0.05, d: 0.16, g: 0.34, to: t });
      n.noise({ k: 'pink', flt: 'bandpass', fc: 920, Q: 1.5, a: 0.002, d: 0.09, g: 0.3, to: t });
    },
    { loud: -13, len: 0.22, gap: 0.06, prio: 1, rev: 0.12 },
  ),
};
