// 33-data-2.js — data｜45 个顶层语句｜49KB
// 对应 game.pretty.js 第 65487–66541 行
// 关键内容：
//   ln                    移速草鞋
//   _3                    左上河道
//   zB                    全队
//   NB                    拿到蓝buff：冷却缩减 +${Ps(yn.frost
//   X1                    朝一个方向
//   Y1                    半径 ${n.radius} 米
//
// 由 tools/split.mjs 自动生成；手改后若重新生成会被覆盖。
import { yn, yr } from './01-audio.js';
import { Br, Se, ea } from './02-data.js';

const ln = {
  baton: {
    id: "baton",
    name: "警棍",
    category: "attack",
    tier: 1,
    cost: 300,
    stats: {
      ad: 20,
    },
    color: "#c8ccd4",
  },
  steel_pipe: {
    id: "steel_pipe",
    name: "钢管",
    category: "attack",
    tier: 1,
    cost: 630,
    stats: {
      ad: 42,
    },
    color: "#9aa4b2",
  },
  slingshot: {
    id: "slingshot",
    name: "弹弓",
    category: "attack",
    tier: 1,
    cost: 190,
    stats: {
      attackSpeedPct: 0.12,
    },
    color: "#c9a86a",
  },
  chain_whip: {
    id: "chain_whip",
    name: "铁链",
    category: "attack",
    tier: 1,
    cost: 350,
    stats: {
      attackSpeedPct: 0.22,
    },
    color: "#b08d52",
  },
  knuckle: {
    id: "knuckle",
    name: "指虎",
    category: "attack",
    tier: 1,
    cost: 160,
    stats: {
      critChance: 0.1,
    },
    color: "#b8bcc4",
  },
  red_bull: {
    id: "red_bull",
    name: "红牛",
    category: "attack",
    tier: 1,
    cost: 210,
    stats: {
      lifesteal: 0.07,
    },
    color: "#d8433f",
  },
  steel_nail: {
    id: "steel_nail",
    name: "钢钉",
    category: "attack",
    tier: 1,
    cost: 160,
    stats: {
      armorPen: 0.1,
    },
    color: "#8fa6bb",
  },
  spray_can: {
    id: "spray_can",
    name: "杀虫喷雾",
    category: "magic",
    tier: 1,
    cost: 200,
    stats: {
      ap: 22,
    },
    color: "#7f8cff",
  },
  ddvp: {
    id: "ddvp",
    name: "敌敌畏",
    category: "magic",
    tier: 1,
    cost: 400,
    stats: {
      ap: 44,
    },
    color: "#9ad0c8",
  },
  power_bank: {
    id: "power_bank",
    name: "充电宝",
    category: "magic",
    tier: 1,
    cost: 160,
    stats: {
      mana: 320,
    },
    color: "#5b9bff",
  },
  pepper_spray: {
    id: "pepper_spray",
    name: "防狼喷雾",
    category: "magic",
    tier: 1,
    cost: 160,
    stats: {
      magicPen: 0.1,
    },
    color: "#a86bd8",
  },
  alarm_clock: {
    id: "alarm_clock",
    name: "闹钟",
    category: "magic",
    tier: 1,
    cost: 160,
    stats: {
      cdr: 0.06,
    },
    color: "#7ec8e3",
  },
  padded_coat: {
    id: "padded_coat",
    name: "棉袄",
    category: "defense",
    tier: 1,
    cost: 150,
    stats: {
      armor: 36,
    },
    color: "#b9a07a",
  },
  hard_hat: {
    id: "hard_hat",
    name: "安全帽",
    category: "defense",
    tier: 1,
    cost: 340,
    stats: {
      armor: 80,
    },
    color: "#8d99a8",
  },
  cushion: {
    id: "cushion",
    name: "沙发垫",
    category: "defense",
    tier: 1,
    cost: 260,
    stats: {
      hp: 260,
    },
    color: "#a8794f",
  },
  quilt: {
    id: "quilt",
    name: "棉被",
    category: "defense",
    tier: 1,
    cost: 430,
    stats: {
      hp: 430,
    },
    color: "#a06a44",
  },
  mattress: {
    id: "mattress",
    name: "席梦思",
    category: "defense",
    tier: 1,
    cost: 720,
    stats: {
      hp: 720,
    },
    color: "#d9a441",
  },
  raincoat: {
    id: "raincoat",
    name: "雨衣",
    category: "defense",
    tier: 1,
    cost: 160,
    stats: {
      mr: 40,
    },
    color: "#7f9ad8",
  },
  gas_mask: {
    id: "gas_mask",
    name: "防毒面具",
    category: "defense",
    tier: 1,
    cost: 350,
    stats: {
      mr: 90,
    },
    color: "#6f8fd0",
  },
  milk_powder: {
    id: "milk_powder",
    name: "奶粉罐",
    category: "magic",
    tier: 1,
    cost: 330,
    stats: {
      mana: 260,
      hp: 200,
    },
    color: "#f0d7a0",
  },
  slippers: {
    id: "slippers",
    name: "拖鞋",
    category: "boots",
    tier: 1,
    cost: 250,
    stats: {
      moveSpeed: 0.5,
    },
    color: "#a8794f",
  },
  roller_shoes: {
    id: "roller_shoes",
    name: "轮鞋",
    category: "boots",
    tier: 1,
    cost: 250,
    stats: {
      moveSpeed: 0.5,
    },
    color: "#52c4ff",
  },
  spring_shoes: {
    id: "spring_shoes",
    name: "弹簧鞋",
    category: "boots",
    tier: 2,
    cost: 710,
    from: ["roller_shoes"],
    stats: {
      moveSpeed: 0.6,
    },
    active: {
      name: "猛蹦翻墙",
      cd: 28,
      kind: "spring_jump",
      range: 5.5,
      desc: "脱战状态下向鼠标位置猛蹦出一个闪现的距离，可以直接翻过墙。",
    },
    color: "#6be87a",
  },
  skate_shoes: {
    id: "skate_shoes",
    name: "溜冰鞋",
    category: "boots",
    tier: 2,
    cost: 710,
    from: ["roller_shoes"],
    stats: {
      moveSpeed: 0.6,
    },
    active: {
      name: "直线开溜",
      cd: 16,
      kind: "skate_rush",
      maxSpeedPct: 0.95,
      rampSec: 3.5,
      desc: "脱战状态下朝一个方向一条直线往前溜，速度越来越快，直到撞墙、放技能或再按一次停下来。",
    },
    color: "#69d2ff",
  },
  cleat_shoes: {
    id: "cleat_shoes",
    name: "钉鞋",
    category: "boots",
    tier: 2,
    cost: 710,
    from: ["roller_shoes"],
    stats: {
      moveSpeed: 0.6,
    },
    active: {
      name: "钉死不动",
      cd: 24,
      kind: "cleat_anchor",
      duration: 3,
      desc: "把鞋钉扎进土里，3 秒内没法移动，但免疫所有控制。",
    },
    color: "#d49b54",
  },
  begging_bowl: {
    id: "begging_bowl",
    name: "乞讨碗",
    category: "support",
    tier: 1,
    cost: 300,
    stats: {
      hp: 160,
      manaRegen: 2,
    },
    passive: {
      id: "begging_bowl",
      name: "攒钱进碗",
      desc: "亲手补死小兵拿不到金币，改成把同等数量的金币存成碗里的层数。",
    },
    active: {
      name: "端碗分钱",
      cd: 10,
      kind: "begging_share",
      range: 9.5,
      allyRatio: 0.7,
      selfRatio: 0.4,
      desc: "把碗里层数的七成变成金币送给范围内最近的队友，自己拿到这笔钱的四成，同时清空层数。",
    },
    color: "#c79a63",
  },
  liberation_shoes: {
    id: "liberation_shoes",
    name: "解放鞋",
    category: "boots",
    tier: 2,
    cost: 710,
    from: ["slippers", "padded_coat"],
    stats: {
      moveSpeed: 0.6,
      armor: 110,
    },
    color: "#8d99a8",
  },
  canvas_shoes: {
    id: "canvas_shoes",
    name: "回力鞋",
    category: "boots",
    tier: 2,
    cost: 710,
    from: ["slippers", "alarm_clock"],
    stats: {
      moveSpeed: 0.6,
      cdr: 0.15,
    },
    color: "#7f8cff",
  },
  running_shoes: {
    id: "running_shoes",
    name: "跑鞋",
    category: "boots",
    tier: 2,
    cost: 710,
    from: ["slippers", "slingshot"],
    stats: {
      moveSpeed: 0.6,
      attackSpeedPct: 0.25,
    },
    color: "#56c7a0",
  },
  police_baton: {
    id: "police_baton",
    name: "伸缩警棍",
    category: "attack",
    tier: 2,
    cost: 1000,
    from: ["baton", "steel_pipe"],
    stats: {
      ad: 68,
    },
    color: "#6fa8d8",
  },
  wrench: {
    id: "wrench",
    name: "大扳手",
    category: "attack",
    tier: 2,
    cost: 940,
    from: ["steel_pipe", "steel_nail"],
    stats: {
      ad: 45,
      armorPen: 0.18,
    },
    passive: {
      id: "armor_shred",
      name: "拧松",
      desc: "普攻或物理技能命中敌人时，降低目标 3% 护甲，最多叠加 3 层，持续 3.5 秒。",
      value: 0.03,
      value2: 3,
    },
    color: "#9fb4c9",
  },
  baseball_bat: {
    id: "baseball_bat",
    name: "棒球棍",
    category: "attack",
    tier: 2,
    cost: 940,
    from: ["chain_whip", "knuckle"],
    stats: {
      ad: 15,
      attackSpeedPct: 0.3,
      critChance: 0.16,
    },
    color: "#56c7a0",
  },
  red_bull_pack: {
    id: "red_bull_pack",
    name: "六罐装红牛",
    category: "attack",
    tier: 2,
    cost: 880,
    from: ["red_bull", "baton"],
    stats: {
      ad: 30,
      lifesteal: 0.15,
    },
    passive: {
      id: "overheal_shield",
      name: "提神",
      desc: "普攻吸血溢出的生命值会转化为护盾，护盾上限为 6% 自身最大生命，持续 5 秒。",
      value: 0.06,
      value2: 5,
    },
    color: "#d8433f",
  },
  megaphone: {
    id: "megaphone",
    name: "大喇叭",
    category: "magic",
    tier: 2,
    cost: 980,
    from: ["ddvp", "alarm_clock"],
    stats: {
      ap: 85,
      cdr: 0.09,
    },
    passive: {
      id: "ult_cdr",
      name: "催场",
      desc: "大招冷却时间额外缩短 8%。",
      value: 0.08,
      value2: 0,
    },
    color: "#8b7bff",
  },
  thermos: {
    id: "thermos",
    name: "保温壶",
    category: "magic",
    tier: 2,
    cost: 990,
    from: ["ddvp", "cushion"],
    stats: {
      ap: 70,
      hp: 380,
    },
    color: "#c07ad8",
  },
  firecracker: {
    id: "firecracker",
    name: "二踢脚",
    category: "magic",
    tier: 2,
    cost: 910,
    from: ["pepper_spray", "ddvp"],
    stats: {
      ap: 75,
      magicPen: 0.16,
    },
    color: "#9a6bd8",
  },
  speaker: {
    id: "speaker",
    name: "广场舞音响",
    category: "magic",
    tier: 2,
    cost: 890,
    from: ["power_bank", "padded_coat"],
    stats: {
      ap: 60,
      mana: 420,
      cdr: 0.06,
    },
    color: "#6a86e8",
  },
  iron_door: {
    id: "iron_door",
    name: "防盗门",
    category: "defense",
    tier: 2,
    cost: 880,
    from: ["hard_hat", "cushion"],
    stats: {
      hp: 600,
      armor: 70,
    },
    color: "#98a4b4",
  },
  riot_shield: {
    id: "riot_shield",
    name: "防暴盾牌",
    category: "defense",
    tier: 2,
    cost: 1120,
    from: ["hard_hat", "mattress"],
    stats: {
      hp: 700,
      armor: 90,
    },
    passive: {
      id: "cc_bonus",
      name: "盾顶",
      desc: "对敌方英雄施加硬控（眩晕、定身、击飞、沉默、压制）时，额外造成 45(+2% 自身最大生命) 点法术伤害，对同一目标 8 秒冷却。",
      value: 45,
      value2: 0.02,
    },
    color: "#7fa07a",
  },
  bulletproof_vest: {
    id: "bulletproof_vest",
    name: "防弹衣",
    category: "defense",
    tier: 2,
    cost: 1000,
    from: ["gas_mask", "cushion"],
    stats: {
      hp: 650,
      mr: 95,
    },
    color: "#7fb8d8",
  },
  lunchbox: {
    id: "lunchbox",
    name: "饭盒",
    category: "magic",
    tier: 2,
    cost: 980,
    from: ["power_bank", "cushion"],
    stats: {
      mana: 400,
      hp: 300,
    },
    passive: {
      id: "mana_battery",
      name: "边吃边回",
      desc: "受到伤害的 15% 转化为法力；消耗法力的 20% 转化为生命。",
      value: 0.15,
      value2: 0.2,
      gold: 500,
    },
    color: "#f2b455",
  },
  dumbbell: {
    id: "dumbbell",
    name: "哑铃",
    category: "defense",
    tier: 2,
    cost: 1350,
    from: ["cushion", "steel_pipe"],
    stats: {
      hp: 300,
      hpToAdPct: 0.012,
    },
    color: "#8c93a3",
  },
  first_aid_kit: {
    id: "first_aid_kit",
    name: "急救箱",
    category: "support",
    tier: 2,
    cost: 1030,
    from: ["hard_hat", "cushion"],
    stats: {
      hp: 700,
      shieldPower: 0.25,
      cdr: 0.05,
    },
    color: "#7fd8b8",
  },
  sledgehammer: {
    id: "sledgehammer",
    name: "大铁锤",
    category: "attack",
    tier: 3,
    cost: 2100,
    from: ["police_baton", "steel_pipe"],
    stats: {
      ad: 134,
      cdr: 0.1,
    },
    passive: {
      id: "execute_bonus",
      name: "收割",
      desc: "对生命低于 50% 的敌人，伤害 +15%(对建筑无效)。",
      value: 0.15,
      value2: 0.5,
    },
    color: "#ffb44d",
  },
  nail_gun: {
    id: "nail_gun",
    name: "射钉枪",
    category: "attack",
    tier: 3,
    cost: 1900,
    from: ["baseball_bat", "chain_whip"],
    stats: {
      ad: 35,
      attackSpeedPct: 0.5,
      critChance: 0.3,
      moveSpeed: 0.5,
    },
    passive: {
      id: "onhit_magic",
      name: "附带法伤",
      desc: "普攻额外造成 60 点法术伤害(对建筑无效)。",
      value: 60,
    },
    color: "#ffd76a",
  },
  red_bull_case: {
    id: "red_bull_case",
    name: "红牛整箱",
    category: "attack",
    tier: 3,
    cost: 1900,
    from: ["red_bull_pack", "police_baton"],
    stats: {
      ad: 86,
      lifesteal: 0.25,
    },
    passive: {
      id: "overheal_shield",
      name: "顶劲",
      desc: "普攻吸血溢出的生命值会转化为护盾，护盾上限为 12% 自身最大生命，持续 5 秒；持有该护盾期间物理攻击力提高 12 点。",
      value: 0.12,
      value2: 5,
    },
    color: "#d8433f",
  },
  pry_bar: {
    id: "pry_bar",
    name: "撬棍",
    category: "attack",
    tier: 3,
    cost: 1950,
    from: ["wrench", "police_baton"],
    stats: {
      ad: 98,
      armorPen: 0.4,
    },
    passive: {
      id: "armor_shred",
      name: "撬壳",
      desc: "普攻或物理技能命中敌人时，降低目标 4% 护甲，最多叠加 5 层，持续 3.5 秒。",
      value: 0.04,
      value2: 5,
    },
    color: "#9fb4c9",
  },
  brick: {
    id: "brick",
    name: "板砖",
    category: "attack",
    tier: 3,
    cost: 2150,
    from: ["baseball_bat", "knuckle"],
    stats: {
      ad: 80,
      critChance: 0.4,
      critDamage: 0.4,
    },
    passive: {
      id: "crit_burst",
      name: "拍头",
      desc: "普攻暴击敌方英雄时，额外造成 25(+15% 额外物攻) 点真实伤害并使自身 1.5 秒内移动速度提高 15%，冷却 4 秒。",
      value: 0.15,
      value2: 25,
    },
    color: "#b48cff",
  },
  radio: {
    id: "radio",
    name: "收音机",
    category: "magic",
    tier: 3,
    cost: 2000,
    from: ["megaphone", "power_bank"],
    stats: {
      ap: 170,
      mana: 400,
      cdr: 0.15,
    },
    passive: {
      id: "ult_cdr",
      name: "重播",
      desc: "大招冷却时间额外缩短 18%；施放大招后 2 秒内移动速度提高 20%。",
      value: 0.18,
      value2: 0.2,
    },
    color: "#7f8cff",
  },
  ddvp_concentrate: {
    id: "ddvp_concentrate",
    name: "浓敌敌畏",
    category: "magic",
    tier: 3,
    cost: 2100,
    from: ["firecracker", "ddvp"],
    stats: {
      ap: 180,
      magicPen: 0.4,
    },
    passive: {
      id: "magic_shred",
      name: "腐蚀",
      desc: "技能命中敌人时，降低目标 15% 魔抗（持续 3.5 秒），并使目标在该期间受到你的后续技能伤害提高 6%。",
      value: 0.15,
      value2: 0.06,
    },
    color: "#a86bd8",
  },
  air_cooler: {
    id: "air_cooler",
    name: "冷风机",
    category: "magic",
    tier: 3,
    cost: 2000,
    from: ["thermos", "mattress"],
    stats: {
      ap: 140,
      hp: 900,
    },
    passive: {
      id: "spell_slow",
      name: "技能减速",
      desc: "技能造成伤害时使目标减速 20%，持续 1 秒。",
      value: 0.2,
      value2: 1,
    },
    color: "#8fd8ff",
  },
  baijiu: {
    id: "baijiu",
    name: "二锅头",
    category: "magic",
    tier: 3,
    cost: 2300,
    from: ["ddvp", "spray_can"],
    stats: {
      ap: 220,
      apPct: 0.3,
    },
    passive: {
      id: "ap_echo",
      name: "烈酒",
      desc: "技能命中敌方英雄时在目标周围 3.2 米内爆开，额外造成 75(+20% 法强) 点法术伤害，冷却 8 秒。",
      value: 75,
      value2: 0.2,
    },
    color: "#c9f6ff",
  },
  riot_armor: {
    id: "riot_armor",
    name: "防暴服",
    category: "defense",
    tier: 3,
    cost: 1900,
    from: ["riot_shield", "hard_hat"],
    stats: {
      hp: 1000,
      armor: 250,
    },
    passive: {
      id: "cripple_aura",
      name: "减攻速",
      desc: "用普攻打你的敌人攻速 −20%，持续 2 秒。",
      value: 0.2,
      value2: 2,
    },
    color: "#8d99a8",
  },
  fire_blanket: {
    id: "fire_blanket",
    name: "灭火毯",
    category: "defense",
    tier: 3,
    cost: 1850,
    from: ["bulletproof_vest", "gas_mask"],
    stats: {
      hp: 1000,
      mr: 255,
    },
    passive: {
      id: "spell_shield",
      name: "保命盾",
      desc: "生命低于 35% 时获得 600(+每级 60) 护盾，持续 4 秒，冷却 60 秒。",
      value: 600,
      value2: 60,
    },
    color: "#7f9ad8",
  },
  big_quilt: {
    id: "big_quilt",
    name: "十斤大棉被",
    category: "defense",
    tier: 3,
    cost: 2000,
    from: ["mattress", "quilt"],
    stats: {
      hp: 2100,
    },
    passive: {
      id: "regen_ooc",
      name: "脱战回血",
      desc: "脱离战斗 5 秒后，每秒回复 2% 最大生命。",
      value: 0.02,
    },
    color: "#ff9a9a",
  },
  barbed_fence: {
    id: "barbed_fence",
    name: "铁丝网",
    category: "defense",
    tier: 3,
    cost: 1750,
    from: ["hard_hat", "mattress"],
    stats: {
      hp: 900,
      armor: 235,
    },
    passive: {
      id: "thorns",
      name: "反伤",
      desc: "被普攻打中时，对攻击者造成该次伤害 18% 的法术伤害。",
      value: 0.18,
    },
    color: "#c07a5a",
  },
  demolition_hammer: {
    id: "demolition_hammer",
    name: "拆迁大锤",
    category: "attack",
    tier: 3,
    cost: 3280,
    from: ["police_baton", "wrench"],
    stats: {
      ad: 215,
      cdr: 0.12,
    },
    passive: {
      id: "demolish_smash",
      name: "拆墙",
      desc: "仅限近战英雄生效：对防御塔和水晶的普攻伤害提高 20%；每第 3 次普攻命中敌人时触发重砸，额外造成 35(+20% 额外物攻) 点物理伤害，并对目标周围 2.6 米内其他敌人造成 50% 溅射物理伤害，冷却 2.5 秒。",
      value: 35,
      value2: 0.2,
    },
    color: "#ff8a3c",
  },
  concrete_block: {
    id: "concrete_block",
    name: "水泥墩",
    category: "defense",
    tier: 3,
    cost: 3240,
    from: ["riot_shield", "bulletproof_vest"],
    stats: {
      hp: 1800,
      armor: 220,
      mr: 200,
    },
    passive: {
      id: "cc_bonus",
      name: "重压",
      desc: "对敌方英雄施加硬控（眩晕、定身、击飞、沉默、压制）时，额外造成 90(+4% 自身最大生命) 点法术伤害并回复 3% 自身最大生命，对同一目标 6 秒冷却。",
      value: 90,
      value2: 0.04,
    },
    color: "#5fa88f",
  },
  suona: {
    id: "suona",
    name: "唢呐",
    category: "magic",
    tier: 3,
    cost: 2900,
    from: ["megaphone", "firecracker"],
    stats: {
      ap: 260,
      magicPen: 0.3,
      cdr: 0.12,
    },
    passive: {
      id: "cc_amplify",
      name: "震耳",
      desc: "技能命中处于眩晕、定身、击飞、沉默、致盲或压制状态的敌人时（减速不触发），额外造成 85(+20% 法强) 点法术伤害，对同一目标 6 秒冷却。",
      value: 85,
      value2: 0.2,
    },
    color: "#b48cff",
  },
  gas_tank: {
    id: "gas_tank",
    name: "煤气罐",
    category: "defense",
    tier: 3,
    cost: 3430,
    from: ["quilt", "mattress"],
    stats: {
      hp: 3700,
    },
    passive: {
      id: "immolate_aura",
      name: "漏气炸罐",
      desc: "战斗状态下每秒对周围 4 米内敌人造成 20(+1.2% 自身最大生命) 点法术伤害（对小兵和野怪每秒上限 60 点）；生命值跌破 30% 时爆裂，对周围 5 米内敌人造成 140(+5% 自身最大生命) 点法术伤害，冷却 45 秒。",
      value: 20,
      value2: 0.012,
    },
    color: "#d9a441",
  },
  wild_dog_milk: {
    id: "wild_dog_milk",
    name: "野生狗奶",
    category: "magic",
    tier: 3,
    cost: 2510,
    from: ["lunchbox", "milk_powder"],
    stats: {
      mana: 900,
      hp: 900,
      cdr: 0.1,
    },
    passive: {
      id: "mana_battery",
      name: "野生配方",
      desc: "受到伤害的 25% 转化为法力；消耗法力的 35% 转化为生命。",
      value: 0.25,
      value2: 0.35,
      gold: 1100,
    },
    color: "#f7e3b0",
  },
  herb_jar: {
    id: "herb_jar",
    name: "药酒罐",
    category: "support",
    tier: 2,
    cost: 1150,
    from: ["gas_mask", "alarm_clock"],
    stats: {
      hp: 600,
      mr: 80,
      cdr: 0.1,
    },
    color: "#7fd8b8",
  },
  steel_basin: {
    id: "steel_basin",
    name: "不锈钢大盆",
    category: "support",
    tier: 3,
    cost: 1650,
    from: ["iron_door", "cushion"],
    stats: {
      hp: 700,
      armor: 90,
    },
    active: {
      name: "扣盆",
      desc: "把盆扣在头上一蹲：2 秒内无法被选中、免疫伤害，也不能行动。",
      cd: 75,
      kind: "stasis",
      duration: 2,
      value: 700,
    },
    color: "#ffd76a",
  },
  e_bike: {
    id: "e_bike",
    name: "电动车",
    category: "support",
    tier: 3,
    cost: 1630,
    from: ["cushion", "alarm_clock"],
    stats: {
      hp: 800,
      cdr: 0.12,
    },
    active: {
      name: "骑走",
      desc: "引导 2.5 秒后骑到 30 米内的指定位置。受到控制或主动行动会中断。",
      cd: 90,
      kind: "teleport",
      channel: 2.5,
      range: 30,
      value: 650,
    },
    color: "#8fd8ff",
  },
  big_pot: {
    id: "big_pot",
    name: "大锅菜",
    category: "support",
    tier: 3,
    cost: 1910,
    from: ["megaphone", "cushion"],
    stats: {
      ap: 100,
      cdr: 0.12,
      hp: 300,
    },
    active: {
      name: "开饭",
      desc: "治疗周围 8 米内的友军 220(+施法者 6% 最大生命)。",
      cd: 60,
      kind: "heal",
      radius: 8,
      amount: 220,
      hpRatio: 0.06,
      value: 550,
    },
    color: "#9df5d2",
  },
  huoxiang: {
    id: "huoxiang",
    name: "藿香正气水",
    category: "support",
    tier: 3,
    cost: 1800,
    from: ["bulletproof_vest", "padded_coat"],
    stats: {
      hp: 900,
      mr: 100,
      cdr: 0.08,
    },
    active: {
      name: "灌一瓶",
      desc: "解除自身所有控制，并在 1.5 秒内免疫控制。",
      cd: 70,
      kind: "cleanse",
      duration: 1.5,
      value: 450,
    },
    color: "#c9f6ff",
  },
  fire_hydrant: {
    id: "fire_hydrant",
    name: "消防栓",
    category: "support",
    tier: 3,
    cost: 2310,
    from: ["riot_shield", "iron_door"],
    stats: {
      hp: 1200,
      armor: 200,
      shieldPower: 0.5,
    },
    passive: {
      id: "shield_burst",
      name: "喷水",
      desc: "为自己或友方英雄施加护盾时，使目标 2.5 秒内护甲和魔抗各提高 30 点、移动速度提高 12%（对同一目标 6 秒冷却）；该护盾被击破时向周围 3.5 米喷水，造成 80(+3% 自身最大生命) 点法术伤害并减速 25%，持续 1.5 秒。",
      value: 30,
      value2: 0.12,
    },
    color: "#ff8a3c",
  },
  ginger_tea: {
    id: "ginger_tea",
    name: "红糖姜茶",
    category: "support",
    tier: 3,
    cost: 2270,
    from: ["thermos", "cushion"],
    stats: {
      ap: 130,
      hp: 1000,
      healPower: 0.4,
    },
    passive: {
      id: "heal_haste",
      name: "发汗",
      desc: "通过技能或装备治疗自己或友方英雄时，使目标 2.5 秒内移动速度提高 15%、攻击速度提高 18%，并额外回复 60(+18% 法强) 点生命，对同一目标 6 秒冷却。",
      value: 0.15,
      value2: 0.18,
    },
    color: "#e0a86a",
  },
  // ── 消耗品（分系 + 小中大件 + 仅持续回复，绝不瞬回）──
  // ① 零食补给系：辣条 < 薯片 < 奶茶 < 大瓶可乐
  spicy_strips: {
    id: "spicy_strips",
    name: "辣条",
    category: "consumable",
    group: "零食补给",
    tier: 1,
    cost: 90,
    stack: 4,
    stats: {},
    active: {
      name: "撕包开吃",
      cd: 1,
      kind: "consume",
      desc: "10 秒内每秒回复 2% 最大生命，同时移速提高 8%。",
      buffs: [
        { id: "hp_regen", value: 0.02, duration: 10 },
        { id: "haste", value: 0.08, duration: 10 },
      ],
    },
    color: "#e65232",
  },
  potato_chips: {
    id: "potato_chips",
    name: "薯片",
    category: "consumable",
    group: "零食补给",
    tier: 1,
    cost: 220,
    stack: 3,
    stats: {},
    active: {
      name: "咔嚓嚼完",
      cd: 1,
      kind: "consume",
      desc: "12 秒内每秒回复 2.6% 最大生命，护甲提高 35 点。",
      buffs: [
        { id: "hp_regen", value: 0.026, duration: 12 },
        { id: "armor_up", value: 35, duration: 12 },
      ],
    },
    color: "#f2c138",
  },
  milk_tea: {
    id: "milk_tea",
    name: "奶茶",
    category: "consumable",
    group: "零食补给",
    tier: 2,
    cost: 480,
    stack: 2,
    stats: {},
    active: {
      name: "猛吸一杯",
      cd: 1,
      kind: "consume",
      desc: "14 秒内每秒回复 3% 最大生命和 3.2% 最大法力。",
      buffs: [
        { id: "hp_regen", value: 0.03, duration: 14 },
        { id: "mana_regen", value: 0.032, duration: 14 },
      ],
    },
    color: "#dfa973",
  },
  redbean_milktea: {
    id: "redbean_milktea",
    name: "红豆奶茶",
    category: "consumable",
    group: "野区掉落",
    tier: 1,
    cost: 0,
    noBuy: !0,
    stack: 2,
    stats: {},
    active: {
      name: "吸口红豆奶茶",
      cd: 1,
      kind: "consume",
      instantHealPct: 0.14,
      desc: "击杀红豆小蘑菇掉落（不可购买）。立刻回复 9.4%~14% 最大生命，并在 6 秒内每秒额外回复 2.7%~4% 最大生命（随对局时间从 67% 成长至 100%）；装备栏已满时拾取将直接饮用。",
      buffs: [{ id: "hp_regen", value: 0.04, duration: 6 }],
    },
    color: "#c84a58",
  },
  cola_bottle: {
    id: "cola_bottle",
    name: "大瓶可乐",
    category: "consumable",
    group: "零食补给",
    tier: 3,
    cost: 880,
    stack: 1,
    stats: {},
    active: {
      name: "拧开猛灌",
      cd: 1,
      kind: "consume",
      desc: "16 秒内每秒回复 3.8% 最大生命和 3.8% 最大法力，攻速提高 22%，移速提高 15%。",
      buffs: [
        { id: "hp_regen", value: 0.038, duration: 16 },
        { id: "mana_regen", value: 0.038, duration: 16 },
        { id: "attack_speed", value: 0.22, duration: 16 },
        { id: "haste", value: 0.15, duration: 16 },
      ],
    },
    color: "#cc2b2b",
  },
  // ② 提神烟草系：槟榔干 < 香烟 < 大雪茄
  betel_nut: {
    id: "betel_nut",
    name: "槟榔干",
    category: "consumable",
    group: "提神烟草",
    tier: 1,
    cost: 120,
    stack: 3,
    stats: {},
    active: {
      name: "嚼一颗",
      cd: 1,
      kind: "consume",
      desc: "10 秒内每秒回复 1.8% 最大生命，移速提高 14%。",
      buffs: [
        { id: "hp_regen", value: 0.018, duration: 10 },
        { id: "haste", value: 0.14, duration: 10 },
      ],
    },
    color: "#c94f3d",
  },
  cigarette: {
    id: "cigarette",
    name: "香烟",
    category: "consumable",
    group: "提神烟草",
    tier: 2,
    cost: 460,
    stack: 2,
    stats: {},
    active: {
      name: "点一根",
      cd: 1,
      kind: "consume",
      desc: "12 秒内每秒回复 3.2% 最大法力，法强提高 45 点，但移速降低 6%。",
      buffs: [
        { id: "mana_regen", value: 0.032, duration: 12 },
        { id: "ap_up", value: 45, duration: 12 },
        { id: "slow", value: 0.06, duration: 12 },
      ],
    },
    color: "#d8d2c4",
  },
  big_cigar: {
    id: "big_cigar",
    name: "大雪茄",
    category: "consumable",
    group: "提神烟草",
    tier: 3,
    cost: 960,
    stack: 1,
    stats: {},
    active: {
      name: "深抽一口",
      cd: 1,
      kind: "consume",
      desc: "16 秒内每秒回复 2.8% 最大生命和 3.5% 最大法力，法强提高 90 点，物攻提高 45 点。",
      buffs: [
        { id: "hp_regen", value: 0.028, duration: 16 },
        { id: "mana_regen", value: 0.035, duration: 16 },
        { id: "ap_up", value: 90, duration: 16 },
        { id: "ad_up", value: 45, duration: 16 },
      ],
    },
    color: "#8f562e",
  },
  // ③ 酒水猛灌系：发酵果汁（啤酒） < 伏特加 < 烈酒坛子
  fermented_juice: {
    id: "fermented_juice",
    name: "发酵果汁",
    category: "consumable",
    group: "酒水猛灌",
    tier: 1,
    cost: 150,
    stack: 3,
    stats: {},
    active: {
      name: "喝一口啤酒",
      cd: 1,
      kind: "consume",
      desc: "10 秒内每秒回复 2.2% 最大生命与 1.6% 最大法力。",
      buffs: [
        { id: "hp_regen", value: 0.022, duration: 10 },
        { id: "mana_regen", value: 0.016, duration: 10 },
      ],
    },
    color: "#e2a33c",
  },
  vodka: {
    id: "vodka",
    name: "伏特加",
    category: "consumable",
    group: "酒水猛灌",
    tier: 2,
    cost: 540,
    stack: 2,
    stats: {},
    active: {
      name: "闷一大口",
      cd: 1,
      kind: "consume",
      desc: "12 秒内物攻提高 40 点、法强提高 55 点，且每秒回复 2.8% 最大生命和 2.5% 最大法力。",
      buffs: [
        { id: "ad_up", value: 40, duration: 12 },
        { id: "ap_up", value: 55, duration: 12 },
        { id: "hp_regen", value: 0.028, duration: 12 },
        { id: "mana_regen", value: 0.025, duration: 12 },
      ],
    },
    color: "#8fe6ff",
  },
  white_liquor_jar: {
    id: "white_liquor_jar",
    name: "烈酒坛子",
    category: "consumable",
    group: "酒水猛灌",
    tier: 3,
    cost: 1080,
    stack: 1,
    stats: {},
    active: {
      name: "抱坛狂灌",
      cd: 1,
      kind: "consume",
      desc: "15 秒内物攻提高 75 点、攻速提高 28%、护甲和魔抗各提高 60 点，每秒回复 3.6% 最大生命。",
      buffs: [
        { id: "ad_up", value: 75, duration: 15 },
        { id: "attack_speed", value: 0.28, duration: 15 },
        { id: "armor_up", value: 60, duration: 15 },
        { id: "mr_up", value: 60, duration: 15 },
        { id: "hp_regen", value: 0.036, duration: 15 },
      ],
    },
    color: "#d85936",
  },
  // ④ 猛药针剂系：康力龙 < 群勃龙
  stanozolol: {
    id: "stanozolol",
    name: "康力龙",
    category: "consumable",
    group: "猛药针剂",
    tier: 1,
    cost: 260,
    stack: 2,
    stats: {},
    active: {
      name: "扎一针",
      cd: 1,
      kind: "consume",
      desc: "12 秒内护甲提高 65 点、魔抗提高 45 点，且每秒回复 1.8% 最大生命。",
      buffs: [
        { id: "armor_up", value: 65, duration: 12 },
        { id: "mr_up", value: 45, duration: 12 },
        { id: "hp_regen", value: 0.018, duration: 12 },
      ],
    },
    color: "#ffb44d",
  },
  trenbolone: {
    id: "trenbolone",
    name: "群勃龙",
    category: "consumable",
    group: "猛药针剂",
    tier: 2,
    cost: 620,
    stack: 1,
    stats: {},
    active: {
      name: "扎猛药",
      cd: 1,
      kind: "consume",
      desc: "12 秒内物攻提高 65 点、攻速提高 30%；立刻损失 10% 当前生命（不会把自己扎死）。",
      costHpPct: 0.1,
      buffs: [
        { id: "ad_up", value: 65, duration: 12 },
        { id: "attack_speed", value: 0.3, duration: 12 },
      ],
    },
    color: "#ff6b5a",
  },
  // ⑤ 野区专用：花露水（打野推荐初始装）
  floral_water: {
    id: "floral_water",
    name: "花露水",
    category: "consumable",
    group: "野区专用",
    tier: 1,
    cost: 200,
    stack: 2,
    stats: {},
    active: {
      name: "往身上喷",
      cd: 1,
      kind: "consume",
      desc: "打野推荐：45 秒内打野怪伤害提高 35%，待在野区里每秒持续回复 2.4% 最大生命和 1.8% 最大法力。",
      buffs: [
        { id: "jungle_floral", value: 0.35, duration: 45 },
      ],
    },
    color: "#43d893",
  },
  // ⑥ 致幻野菌：一口换一大截攻击力，代价是十五秒看不清东西
  // screenFx 是给渲染层的信号（src/54-screen-fx.js），只对吃的人生效。
  psychedelic_mushroom: {
    id: "psychedelic_mushroom",
    name: "迷幻菇",
    category: "consumable",
    group: "致幻野菌",
    tier: 2,
    cost: 820,
    stack: 2,
    stats: {},
    active: {
      name: "一口闷",
      cd: 1,
      kind: "consume",
      desc: "15 秒内物攻提高 120 点、法强提高 80 点；代价是接下来 15 秒内每秒施加 1 层迷幻滤镜（3 秒未再叠加后每秒减 1 层，共影响 33 秒；连吃两朵可叠满 30 层逆天中毒状态）。",
      screenFx: { type: "warp_dose", ticks: 15, interval: 1 },
      buffs: [
        { id: "ad_up", value: 120, duration: 15 },
        { id: "ap_up", value: 80, duration: 15 },
      ],
    },
    color: "#b06cf0",
  },
  // ⑦ 眼位视野：涅槃金针菇（常用插眼道具）
  enoki_ward: {
    id: "enoki_ward",
    name: "涅槃金针菇",
    category: "consumable",
    group: "眼位视野",
    tier: 1,
    cost: 35,
    stack: 3,
    stats: {},
    active: {
      name: "拉屎插眼",
      cd: 1,
      kind: "ward_enoki",
      growSec: 3,
      wardDur: 150,
      sight: 12.5,
      desc: "立刻原地拉屎并在 5 秒内每秒回复 1% 最大生命；拉屎处 3 秒内会长出一朵高高的涅槃金针菇，持续 150 秒并提供一片视野。金针菇拥有 3 点血量且只能被普攻攻击（远程每次 1 点、近战每次 2 点、葱仔仔一次普攻直接打掉 3 点）。",
      buffs: [
        { id: "hp_regen", value: 0.01, duration: 5 },
      ],
    },
    color: "#f2d26b",
  },
  // ⑧ 眼位视野：闪光蛋（探草 + 致盲强光）
  flash_egg: {
    id: "flash_egg",
    name: "闪光蛋",
    category: "consumable",
    group: "眼位视野",
    tier: 1,
    cost: 20,
    stack: 3,
    stats: {},
    active: {
      name: "丢闪光蛋",
      cd: 1,
      kind: "flash_egg",
      range: 13.5,
      radius: 5.4,
      revealRadius: 9,
      revealDur: 5,
      blindDur: 1.5,
      desc: "朝鼠标方向丢出一颗闪光蛋炸开，照亮落点及草丛区域 5 秒；被爆炸命中的敌人会吃满 1.5 秒瞬间强白闪光滤镜，屏幕一片白很难看清东西。",
    },
    color: "#fff4b8",
  },
  // ⑨ 袋鼠单王外卖柜 140~80 秒空置保底消耗品：拼好饭（商店不可购买）
  pinhaofan: {
    id: "pinhaofan",
    name: "拼好饭",
    category: "consumable",
    group: "外卖兜底",
    tier: 1,
    cost: 0,
    noBuy: !0,
    stack: 1,
    stats: {},
    active: {
      name: "拼好饭",
      cd: 1,
      kind: "consume",
      instantHealPct: 0.06,
      desc: "立刻回复 6% 最大生命，并在 10 秒内每秒额外回复 2% 最大生命与 1.5% 最大法力。",
      buffs: [
        { id: "hp_regen", value: 0.02, duration: 10 },
        { id: "mana_regen", value: 0.015, duration: 10 },
      ],
    },
    color: "#ff9b26",
  },
  // ── 新增实用市井装备（韧性鞋 / 重伤减疗 / 咒刃电击 / 灼烧火锅 / 技能吸血火罐 / 破肉水枪 / 保命气囊 / 复活除颤仪 / 冲锋大铁哨）──
  rain_boots: {
    id: "rain_boots",
    name: "防滑雨靴",
    category: "boots",
    tier: 2,
    cost: 760,
    stats: {
      moveSpeed: 1.05,
      mr: 110,
      tenacity: 0.3,
    },
    from: ["slippers", "raincoat"],
    color: "#38a3d1",
  },
  rusty_saw: {
    id: "rusty_saw",
    name: "生锈锯条",
    category: "attack",
    tier: 2,
    cost: 800,
    stats: {
      ad: 28,
      attackSpeedPct: 0.1,
    },
    passive: {
      id: "grievous_phys",
      name: "锈口",
      desc: "普攻和物理技能命中敌人后，使其 3 秒内受到的治疗和回血效果降低 40%。",
      value: 0.4,
      value2: 3,
    },
    from: ["steel_nail"],
    color: "#c86d3b",
  },
  chainsaw: {
    id: "chainsaw",
    name: "大电锯",
    category: "attack",
    tier: 3,
    cost: 2250,
    stats: {
      ad: 70,
      attackSpeedPct: 0.2,
      armorPen: 0.15,
    },
    passive: {
      id: "grievous_phys",
      name: "烂口子",
      desc: "普攻和物理技能命中敌人后，使其 4 秒内受到的治疗和回血效果降低 45%，并额外造成 18 点物理流血伤害。",
      value: 0.45,
      value2: 4,
    },
    from: ["rusty_saw", "steel_pipe"],
    color: "#e04f33",
  },
  sour_yogurt: {
    id: "sour_yogurt",
    name: "过期酸奶",
    category: "magic",
    tier: 2,
    cost: 850,
    stats: {
      ap: 50,
      cdr: 0.05,
    },
    passive: {
      id: "grievous_mag",
      name: "拉肚子",
      desc: "技能命中敌人后，使其 3 秒内受到的治疗和回血效果降低 40%。",
      value: 0.4,
      value2: 3,
    },
    from: ["spray_can"],
    color: "#98c95b",
  },
  stinky_tofu: {
    id: "stinky_tofu",
    name: "臭豆腐坛",
    category: "magic",
    tier: 3,
    cost: 2350,
    stats: {
      ap: 125,
      hp: 350,
      cdr: 0.1,
      magicPen: 0.1,
    },
    passive: {
      id: "grievous_mag",
      name: "熏坏胃",
      desc: "技能命中敌人后，使其 4 秒内受到的治疗和回血效果降低 45%。",
      value: 0.45,
      value2: 4,
    },
    from: ["sour_yogurt", "thermos"],
    color: "#7b629e",
  },
  bug_zapper: {
    id: "bug_zapper",
    name: "电蚊拍",
    category: "attack",
    tier: 2,
    cost: 900,
    stats: {
      ad: 22,
      mana: 250,
      cdr: 0.1,
    },
    passive: {
      id: "spellblade",
      name: "拍一下",
      desc: "放完技能后 5 秒内，下一次普攻额外造成 80% 基础物攻的物理伤害（冷却 2 秒）。",
      value: 0.8,
      value2: 0,
    },
    from: ["baton", "power_bank"],
    color: "#f2c138",
  },
  stun_baton: {
    id: "stun_baton",
    name: "高压电棒",
    category: "attack",
    tier: 3,
    cost: 2450,
    stats: {
      ad: 62,
      hp: 380,
      attackSpeedPct: 0.2,
      cdr: 0.15,
    },
    passive: {
      id: "spellblade",
      name: "电麻了",
      desc: "放完技能后 5 秒内，下一次普攻额外造成 130% 基础物攻的物理伤害，并让自己 2 秒内移速 +15%（冷却 1.8 秒）。",
      value: 1.3,
      value2: 0.15,
    },
    from: ["bug_zapper", "baseball_bat"],
    color: "#43b7f5",
  },
  hotpot: {
    id: "hotpot",
    name: "滚烫火锅",
    category: "magic",
    tier: 3,
    cost: 2300,
    stats: {
      ap: 115,
      hp: 420,
      cdr: 0.1,
    },
    passive: {
      id: "maxhp_burn",
      name: "红油烫",
      desc: "技能命中敌人后，使其 3 秒内每秒受到目标 2% 最大生命的魔法灼烧伤害，专打大肉。",
      value: 0.02,
      value2: 3,
    },
    from: ["thermos", "ddvp"],
    color: "#e64a2e",
  },
  cupping_jar: {
    id: "cupping_jar",
    name: "拔罐器",
    category: "magic",
    tier: 2,
    cost: 950,
    stats: {
      ap: 55,
      spellVamp: 0.1,
    },
    passive: {
      id: "vamp_surge",
      name: "拔火",
      desc: "技能命中敌方英雄时叠加 1 层，每层提供 6 点法强与 1% 技能吸血，最多叠加 3 层，持续 4 秒。",
      value: 6,
      value2: 3,
    },
    from: ["ddvp"],
    color: "#d95b7a",
  },
  fire_cupping: {
    id: "fire_cupping",
    name: "大号火罐",
    category: "magic",
    tier: 3,
    cost: 2400,
    stats: {
      ap: 120,
      hp: 450,
      cdr: 0.1,
      spellVamp: 0.18,
    },
    passive: {
      id: "vamp_surge",
      name: "猛拔",
      desc: "技能命中敌方英雄时叠加 1 层，每层提供 12 点法强与 1.5% 技能吸血，最多叠加 5 层，持续 4 秒。",
      value: 12,
      value2: 5,
    },
    from: ["cupping_jar", "thermos"],
    color: "#c93b5e",
  },
  pressure_washer: {
    id: "pressure_washer",
    name: "高压水枪",
    category: "attack",
    tier: 3,
    cost: 2250,
    stats: {
      ad: 45,
      attackSpeedPct: 0.38,
      lifesteal: 0.1,
    },
    passive: {
      id: "onhit_hp_pct",
      name: "冲垮",
      desc: "普攻命中时额外造成目标当前生命 6%（远程英雄为 4%）的物理伤害（对野怪单次上限 60 点），并使自身 1.5 秒内移动速度提高 10%（加速冷却 3 秒）。",
      value: 0.06,
      value2: 0.1,
    },
    from: ["slingshot", "wrench"],
    color: "#2ea8e6",
  },
  airbag: {
    id: "airbag",
    name: "安全气囊",
    category: "defense",
    tier: 3,
    cost: 2300,
    stats: {
      ad: 50,
      hp: 520,
      tenacity: 0.15,
    },
    passive: {
      id: "lifeline_ad",
      name: "弹开保命",
      desc: "血量跌破 35% 时立刻弹出 450(+35/级) 点护盾并获得 25% 加速，持续 4 秒（冷却 55 秒）。",
      value: 450,
      value2: 35,
    },
    from: ["steel_pipe", "mattress"],
    color: "#e6b84c",
  },
  defibrillator: {
    id: "defibrillator",
    name: "除颤仪",
    category: "defense",
    tier: 3,
    cost: 2650,
    stats: {
      ad: 40,
      armor: 120,
      mr: 80,
    },
    passive: {
      id: "revive",
      name: "再抢救一下",
      desc: "受到致命伤害时不死，原地躺平凝滞 2.5 秒后当场复活并回复 45% 最大生命（冷却 180 秒）。",
      value: 0.45,
      value2: 2.5,
    },
    from: ["bulletproof_vest", "power_bank"],
    color: "#3ec99e",
  },
  big_whistle: {
    id: "big_whistle",
    name: "大铁哨",
    category: "support",
    tier: 3,
    cost: 2050,
    stats: {
      hp: 500,
      cdr: 0.15,
      manaRegen: 6,
    },
    active: {
      name: "吹哨冲锋",
      cd: 45,
      kind: "team_haste",
      radius: 9,
      value: 0.4,
      duration: 4,
      desc: "吹响大铁哨，让周围 9 米内自己和友军 4 秒内移速提高 40%。",
    },
    from: ["megaphone", "quilt"],
    color: "#f0a830",
  },
  lighter: {
    id: "lighter",
    name: "打火机",
    category: "attack",
    tier: 2,
    cost: 920,
    stats: {
      ad: 32,
      attackSpeedPct: 0.16,
    },
    passive: {
      id: "aa_burn",
      name: "点火",
      desc: "普攻命中时点燃目标，在 2.5 秒内每秒造成 12(+6% 额外物攻) 点法术伤害（远程英雄伤害为 60%）。",
      value: 12,
      value2: 0.06,
    },
    from: ["baton", "slingshot"],
    color: "#ff7a33",
  },
  blowtorch: {
    id: "blowtorch",
    name: "煤气喷枪",
    category: "attack",
    tier: 3,
    cost: 2280,
    stats: {
      ad: 78,
      attackSpeedPct: 0.25,
      hp: 300,
    },
    passive: {
      id: "aa_burn",
      name: "喷火烤",
      desc: "普攻命中时点燃目标，在 3 秒内每秒造成 26(+14% 额外物攻) 点法术伤害（远程英雄伤害为 60%）；攻击已点燃目标时普攻伤害提高 6%（远程英雄为 3%）。",
      value: 26,
      value2: 0.14,
    },
    from: ["lighter", "steel_pipe"],
    color: "#ff5c26",
  },
},
  IB = Object.values(ln),
  Yh = 0.6,
  PB = {
    cooldown: "技能冷却中",
    mana: "法力不足",
    disabled: "当前无法行动",
    no_target: "没有可用目标",
    no_active: "这件装备没有主动",
    gold: "金币不足",
    full: "装备栏已满",
    fountain: "回泉水才能买消耗品",
    no_stacks: "碗里还没攒够钱",
    combat: "打架的时候用不了",
    summon_active: "召唤物还在场上",
  },
  Ps = (n) => `${Math.round(n * 100)}%`,
  v1 = { top: "上路", mid: "中路", bot: "下路" },
  DB = { 1: "一塔", 2: "二塔", 3: "高地塔" },
  Pl = (n, t) => `${v1[n]}${DB[t]}`;

function _3(n) {
  return n.x + n.y < 0 ? "左上河道" : "右下河道";
}

function zB(n, t) {
  const e = yn,
    s = t ? "全队" : "敌方全队";
  return n === "abyss_drake"
    ? `${s} +${e.drakeTeamGold} 金币 +${e.drakeTeamXp} 经验`
    : n === "star_colossus"
      ? t
        ? `全队 ${e.blessingDuration} 秒内伤害 +${Ps(e.blessingDamage)}、持续回血、小兵更强`
        : `敌方全队 ${e.blessingDuration} 秒内更强，先避一避`
      : t
        ? "全队获得奖励"
        : "敌方获得奖励";
}

const NB = {
    frost_insight: `拿到蓝buff：冷却缩减 +${Ps(yn.frostCdr)}，回蓝更快(${yn.buffDuration} 秒)`,
    ember_might: `拿到红buff：普攻附带灼烧和减速(${yn.buffDuration} 秒)`,
  },
  FB = {
    stun: () => "无法移动、攻击和施放技能。",
    airborne: () => "被击飞：无法移动、攻击和施放技能。",
    root: () => "无法移动，仍可攻击与施放技能。",
    slow: (n) => (n.value > 0 ? `移速降低 ${Ps(n.value)}。` : "移速降低。"),
    silence: () => "无法施放技能。",
    shield: (n) => (n.value > 0 ? `可吸收 ${Math.round(n.value)} 点伤害。` : "吸收即将受到的伤害。"),
    haste: (n) => (n.value > 0 ? `移速提高 ${Ps(n.value)}。` : "移速提高。"),
    attack_speed: (n) => (n.value > 0 ? `攻速提高 ${Ps(n.value)}。` : "攻速提高。"),
    dmg_reduction: (n) => (n.value > 0 ? `受到的伤害降低 ${Ps(n.value)}。` : "受到的伤害降低。"),
    untargetable: () => "不可被选中，免疫一切伤害。",
    unstoppable: () => "免疫控制效果。",
    burn: (n) =>
      n.value > 0 ? `持续灼烧，每跳受到 ${Math.round(n.value)} 点真实伤害。` : "持续受到灼烧伤害。",
    recall: () => "原地站满时间就传送回泉水。移动、攻击或挨打会打断。",
    restore: () => "疗伤中：持续回血回蓝。被英雄或防御塔打到会打断。",
    fountain: () => "在泉水里：快速回血回蓝。",
    respawn_guard: () => "刚刚复活，短时间内免疫伤害。",
    frost_insight: () =>
      `蓝buff：冷却缩减 +${Ps(yn.frostCdr)}(总上限 40%)，回蓝更快。打掉蓝buff 怪获得，持续 ${yn.buffDuration} 秒。`,
    ember_might: () =>
      `红buff：普攻附带灼烧，并让目标减速 ${Ps(yn.emberSlow)}。打掉红buff 怪获得，持续 ${yn.buffDuration} 秒。`,
    star_blessing: () =>
      `肥石buff：伤害 +${Ps(yn.blessingDamage)}，持续回血，我方小兵更强。打掉肥石巨人后全队获得，持续 ${yn.blessingDuration} 秒。`,
    panyue_passive: (n) => `覆土蓄势 ${n.stacks}/3：第 3 次普攻改为重锹砸地，附带额外魔法伤害与减速。`,
    panyue_bulwark: () => "竖锹怒目：护盾生效中，盾破或到期即结束。",
    mushroom_passive: (n) => `菌丝蓄势 ${n.stacks}/6：叠满 7 层时爆开，额外造成最大生命伤害并给自己一层等量护盾。`,
    mushroom_s1_roll: () => "滚菌冲锋：正在带角速度翻滚碾压，撞墙或被控会强制停下；可再按一技能主动取消。",
    chijin_ember: () => "下一次普攻变为重斧，并回复自身生命。",
    chijin_blaze: (n) => (n.value > 0 ? `攻速提高 ${Ps(n.value)}。` : "攻速大幅提高。"),
    chijin_spin: () => "斧影持续劈砍周围敌人；期间免疫减速并获得减伤。",
    // 牛魔这两个以前只登记了名字和图标、漏了说明 —— 鼠标移到状态图标上 UB() 取不到函数，
    // 直接抛 "FB[n.id] is not a function" 把整个界面打断。
    niumo_flame: (n) =>
      n.stacks > 1
        ? `磨砂火焰 ${n.stacks} 层：每秒受到 ${Math.round(n.value * n.stacks)} 点魔法伤害。`
        : `磨砂火焰：每秒受到 ${Math.round(n.value)} 点魔法伤害。`,
    niumo_march: () => "烈焰行军：朝选定方向前进并持续喷火，免疫控制，期间无法转向与攻击。",
    niumo_ult: () => "烈焰牛魔：免疫控制，脚下不断留下火焰，普攻引爆火焰层数；期间击杀敌方英雄可刷新持续时间。",
    xingli_mark: (n) => `药性 ${n.stacks}/3：叠满后药性发作，造成百分比魔法伤害并眩晕。`,
    fengling_gale: (n) => `连点 ${n.stacks}/5：每层提高攻速，满层后移速提高、普攻附带额外伤害。`,
    fengling_crit: () => "下一次点击普攻必定暴击。",
    yeque_shadow: () => "刚刚得手：一、二技能的冷却已刷新。",
    blind: () => "致盲：普通攻击全部落空。",
    flash_blind: () => "强光致盲：被闪光蛋晃到眼睛，屏幕一片白很难看清周围。",
    xuesong_dig: () => "铲沙子中：正在反复撬地铲沙，铲子上的沙子越堆越多。",
    xuesong_sand: () => "一铁锹沙子在手：再次施放一技能可将沙子抛出，造成高额伤害与长时间致盲。",
    xuesong_pole: () => "立定撑篙：铲头插地站在铁锹顶端，处于高空不可选中状态，无法移动，为队友提供大片视野；再次施放二技能选落点跳下并给友军套盾。",
    xuesong_scoop: () => "颠勺铁锹：正用铁锹高举一名敌人；再次施放大招将其投掷到指定位置。",
    xuesong_lifted: () => "被铁锹高高举起压制：无法移动、攻击和施放技能。",
    stone_passive: () => "祖传安全帽就绪：下一次普攻附带额外物理伤害。",
    stone_train: () => "练功中：原地锻炼 7 秒每秒叠 1 层，期间击杀小兵野怪 +1 层、杀英雄 +4 层，受伤 +30%。",
    stone_gains: (n) => `练功底子 ×${n.stacks}：永久提升最大生命、护甲和攻击力，死亡后不清空。`,
    stone_tether: () => "抓起来锤：已锁住敌方英雄并大幅提速，被其带着走并可持续普攻；目标阵亡后可二次施放扔尸体。",
    stone_locked: () => "被小肥石死死抱住：减速 50%，你的移动和传送会把小肥石一起带走。",
    stone_corpse: () => "抓起尸体：再次施放二技能可将尸体投掷出去，砸地造成伤害并击飞。",
    scallion_glide: (n) => `飘逸刺头：脱战滑行加速中，当前移速 +${Math.round((n.value || 0) * 100)}%。`,
    scallion_s1_cnt: (n) => `葱锋计数：已普攻 ${n.stacks} 次，满 4 次自动白送一次无前摇葱锋。`,
    scallion_shred: (n) => `护甲破损：已被葱锋拍碎护甲 ${n.stacks} 层，护甲降低 ${Math.round((n.value || 0) * n.stacks * 100)}%。`,
    scallion_boost: () => "葱能爆发：攻速和普攻抽打射程大幅提升。",
    scallion_beam: () => "葱击波：正在喷射绿色葱能激光，无法移动，可通过移动方向缓慢扫射转向；再次按大招可主动提前中断。",
    paperboy_effigy_ready: () => "纸替身在岗：己方防御塔下正游荡着一个纸替身。受致命伤时立刻引爆大范围内敌人全部晦气，魂魄原地升起 2 秒后飞回替身处复活。",
    paperboy_effigy_cd: () => "纸替身重扎中：仅在非战斗状态继续冷却倒计时，完成后会在最近去过的己方存活防御塔下重新生成替身；无替身时阵亡或触发复活装也会引爆晦气。",
    paperboy_ghost_return: () => "魂归替身：已引爆周围敌人晦气，魂魄正在原地缓缓升起，2 秒后将飞回己方防御塔下的纸替身处复活（期间不可选中且无敌）。",
    paperboy_gloom: (n) => `晦气 ×${n.stacks}：永久附身，只有在爆发后清零或回泉水慢慢消解。引爆时将直接扣除 ${n.stacks}% 最大生命值（血条白色部分）。`,
    paperboy_suona: () => "唢呐齐响：吹响唢呐中，大范围内敌人每秒叠加晦气；护盾被打破会立刻中断。",
    paperboy_crane_guard: () => "纸鹤护体：免疫控制效果并大幅提速。",
    paperboy_bind: (n) =>
      n.value > 0
        ? "扎筋点睛：正用红线绑着一名队友，替其承受 30% 伤害并给打人的敌人自动叠晦气。"
        : "扎筋点睛（自绑）：无免伤，但所有攻击自己的敌人都会按伤害量自动叠加晦气。",
    paperboy_bound: (n) =>
      n.value > 0
        ? "扎筋点睛庇护：受到的 30% 伤害会转给纸札人，攻击你的敌人会被自动叠上晦气。"
        : "扎筋点睛（反噬）：不减伤，但所有打你的人都会按伤害量自动叠加晦气。",
    maggot_digest: () => "消化酝酿：刚吃下消耗品，倒计时结束会伴随响屁在原地拉出一坨小粪污。",
    maggot_aura: (n) => `粪堆加持 ×${n.stacks}：攻速 +${n.stacks * 12}%，普攻多吐碎粑粑；大招伤害按 ${(Math.pow(1.5, n.stacks) * 100).toFixed(0)}% 累乘、蓝耗按 ${(Math.pow(1.8, n.stacks) * 100).toFixed(0)}% 累乘。`,
    maggot_spray: () => "喷吐中：正朝前方持续喷吐散碎粪便，敌人被喷中满 3 秒会在脚下长出一坨小粪污。",
    maggot_coated: (n) => `沾满粪渣：被活蛆喷吐沾染中（${Math.min(100, Math.round((n.stacks / 12) * 100))}%），满 3 秒脚下会生成挡路小粪污。`,
    maggot_vacuum: () => "吸粪机运转：正把大范围内所有粪污猛吸到自己身边合成新大粪污。",
    horseman_momentum: (n) => `助跑蓄势 ${n.stacks}%：持续移动且不普攻累计位移，移速越快充能越快；满 100% 后下一次普攻变为带位移与击退的高伤冲锋。`,
    horseman_charge: () => "人马一体就绪：下一次普攻变为长距离冲锋，沿途撞开所有敌人，移速越快伤害越高且无上限。",
    horseman_dashing: () => "强化冲锋中：高速前冲撞开沿途所有敌人。",
    horseman_kick_charge: () => "后腿蹬蓄力中：原地站定不可移动，松手朝瞄准方向猛蹬出去，造成大量物理伤害并眩晕。",
    horseman_neigh_guard: () => "嘶鸣霸体：免疫所有控制效果，横冲直撞不怕被拦。",
    horseman_weak: (n) => `气势受挫：被半马人嘶鸣震慑，造成的所有伤害降低 ${Math.round((n.value || 0.25) * 100)}%。`,
    horseman_trample: (n) => `践踏狂奔：移速爆发提升 +${Math.round((n.value || 0.5) * 100)}%（持续衰减），击杀敌方英雄可立刻刷新大招冷却。`,
    cow_gains: (n) => `深蹲练腿 ×${n.stacks} 层：永久提升物理攻击力、移动速度与冷却缩减。`,
    cow_squat: () => "深蹲中：原地暴力练腿 3 秒，无法移动但可以普攻与施放技能，每秒永久叠加 1 层。",
    cow_exhaust: () => "力竭：练深蹲腿软了，移动速度降低 40%（深蹲层数越高力竭持续越久），开启大招牛气冲天可立刻解除。",
    cow_giant: () => "牛气冲天：体型大幅变大，获得额外生命值与移动速度。",
    cow_stomp_ready: (n) => `连环跺脚：剩余 ${n.stacks} 次，再次按大招可重重跺地，造成圆形范围物理伤害并眩晕敌人。`,
    cow_flykick: () => "飞踢突进：纵身飞踹目标，落地必定造成物理暴击伤害。",
    cow_stride: () => "大长腿跨步：迈开长腿直接跨越薄墙体或人造障碍。",
    monkey_peel_ammo: (n) => `甩蕉皮存量 ×${n.stacks} 层：可连续朝指定地点扔出香蕉皮（场上最多 8 片）。`,
    monkey_eating: () => "啃香蕉：正在大口吃香蕉，吃完回复生命或满血加速，并顺手往轮椅底下丢香蕉皮。",
    monkey_banana_haste: () => "满血吃蕉爆发：获得大幅爆发加速，轮椅踩出火星子。",
    monkey_stick_out: () => "立棍挡路：铁棍已插在地上变粗挡路，持续结束自动收回。",
    monkey_ult: (n) =>
      `铁棍修行：持续期间普攻全变直线穿透击退横扫、攻击距离大幅延长但移速降低 15%${n.stacks > 0 ? `（剩余 ${n.stacks} 棍必定暴击）` : ""}；杀小兵叠 1 层、杀英雄叠 6 层，每层永久加 0.1 码棍长。`,
    monkey_stick_len: (n) => `棍长修行 ×${n.stacks} 层：铁棍已永久增长 ${(n.stacks * 0.1).toFixed(1)} 码，永久提升攻击距离与外观长度。`,
    slime_regen: () => "弹性回血：刚吃下的物理伤害正在持续反弹回复生命。",
    slime_wall_bounce: () => "撞墙弹射：0.5 秒内按二技能可无视冷却瞬发无需蓄力的满额弹球。",
    slime_cling: () => "吸附贴身：紧贴敌人并跟随其移动，免疫一切击退效果，每 0.25 秒造成魔法伤害；再次按一技能可主动取消脱离。",
    slime_ball_charge: () => "弹球蓄力中：原地压紧蓄力，蓄越久冲得越远、越快、伤害越高，松手或再按立刻弹出。",
    slime_ball_dash: () => "弹球冲撞：高速弹射冲撞，撞飞路径上的敌人。",
    slime_puddle: () => "化整为零：不可选取，摊成 4 倍大滩果冻大量回血并持续灼伤踩到的敌人，期间按一技能可把人全都反吸拖走。",
    slime_absorbed: () => "被果冻吸住：被黄色史莱姆反吸进果冻里，强制跟随其移动，无法自主移动或位移。",
    magnet_red_mark: () => "永动红磁铁：被智慧磁铁的红磁铁粘住，它的尸体正化身阻碍地形的永动机追着你屁股挡路，靠近还会被减速。",
    magnet_s1_spin: () => "扭矩甩臂：吊臂正顺时针加速圆周甩动，外环且转过 180° 命中首个敌方英雄将造成巨额物理伤害与眩晕。",
    magnet_sticks_out: () => "磁力棒就绪：场上存在磁力棒期间二技能高亮且暂不进入冷却，长按二技能可持续回收磁力棒或把黏住的敌方英雄拖向自己。",
    magnet_stick_debuff: () => "磁力棒黏附：身上黏着智慧磁铁的磁力棒；对方长按二技能会把你拉过去，开大更会把你吸上天吃暴击猛砸！",
    magnet_s2_pull: () => "磁力回收：正在强力吸取场上的磁力棒，并把黏住的敌方英雄持续拉向自己。",
    magnet_ult: () => "牛顿也笑了：电力拉满原地升天，1.5 秒后不可选取、4 秒后落地猛砸，被磁力棒黏住的敌方英雄会被一起吸上天吃暴击。",
    magnet_ult_sky: () => "高空充能：已在屏幕外不可选取，移动控制落点准备落地猛砸。",
    magnet_ult_victim: () => "磁力俘获：被智慧磁铁的大招强行吸上天且不可选取，落地将吃暴击猛砸！解控或磁力棒到期可提前脱离。",
    doll_overclock: () => "拧紧发条：发条已拧满并进入超频状态，移动速度提高 32%，攻击速度提高 55%。",
    doll_mega_overdrive: (n) => `发条过载 ×${n.stacks}：巨型木娃娃发条越转越快，移速 +${n.stacks * 4}%、攻速 +${n.stacks * 12}%，引爆时伤害更高。`,
    doll_mega_ready: () => "巨型木娃娃在场：大招持续期间再次按大招可不耗法力立刻拧断发条，引爆巨型木娃娃并裂出多只新木娃娃。",
    doll_antenna_lock: () => "天线锁敌：已被娃娃组装员的天线信号标记，场上全部木娃娃将优先冲向并集火该目标。",
    skeleton_arm_buff: (n) =>
      `拆手狂挥：右手正抡着拆下来的断臂横扫，攻速与普攻范围大幅提升${n.value > 0 ? `（按拆下时 ${Math.round(n.value * 100)}% 臂血大幅增伤）` : ""}；再次按一技能可把断臂砸向目标并生成断臂残躯，到期未丢则自动装回。`,
    skeleton_invuln: () => "捡头无敌：刚捡起头残躯，五秒内免疫一切伤害与控制，随便冲进去硬砍。",
    skeleton_head_roll: () => "只剩脑袋乱滚：移速暴涨，普攻变成远程追踪火球，一技能变成连续吐出火球，且都吃法术强度加成。",
    skeleton_no_arm: () => "断了一只手：普攻伤害与攻击距离下降，捡起断臂残躯、用一技能长骨或回泉水可恢复。",
    skeleton_no_leg: () => "断了一条腿：单腿蹦跳移动变慢，且二技能不吃腿健全的额外跳距，捡起断腿或用一技能可恢复。",
    skeleton_bone_shield: () => "拼骨护盾：捡起高血量残躯时溢出的生命值已转成临时骨盾。",
    dungbeetle_ball_size: (n) => `粪球层数 ×${n.stacks}：当前推着 ${n.stacks} 层体积的粪球，血量越厚体积越大，四层会变成巨型金色粪球。`,
    dungbeetle_pushing: (n) => `推球中：移速提升 ${Math.round((n.value || 0.1) * 100)}%，持续少量耗蓝（空蓝自动停球）；正面粪球可挡飞行道具并随移动长血，期间不能普攻或用二技能外位移。`,
    dungbeetle_dig: () => "原地刨粪：正在卖力搓球，读条结束立刻获得对应层数的粪球进入推球状态。",
    dungbeetle_ult: () => "人球合一：已钻进粪球里顶着巨额护盾自由转向冲撞，再次按大招或时间结束轰然炸裂。",
    dungbeetle_swallowed: () => "被卷进粪球：被巨球吞进肚里压制并持续受到挤压伤害，期间无法被选中。",
    dungbeetle_pickup_slow: (n) => `起步沉重：刚捡起粪球使不上劲，当前减速 ${Math.round((n.value || 0) * 100)}%，三秒内逐渐恢复。`,
    tower_focus: (n) =>
      `塔在打你：塔的伤害越打越疼，现在 +${Ps(Math.min(yr.rampMax, n.stacks * yr.rampPerHit))}。塔下没有小兵就先退出来。`,
    stasis: () => "金身凝滞：不可被选中且免疫一切伤害，期间无法移动、攻击或施放技能。",
    ad_up: (n) => (n.value > 0 ? `物攻提升：物理攻击力 +${Math.round(n.value)}。` : "物攻提升：短时间内提高物理攻击力（来自消耗品或增益）。"),
    ap_up: (n) => (n.value > 0 ? `法强提升：法术强度 +${Math.round(n.value)}。` : "法强提升：短时间内提高法术强度（来自消耗品或增益）。"),
    armor_up: (n) => (n.value > 0 ? `护甲提升：物理护甲 +${Math.round(n.value)}。` : "护甲提升：短时间内提高护甲（来自消耗品或增益）。"),
    mr_up: (n) => (n.value > 0 ? `魔抗提升：法术抗性 +${Math.round(n.value)}。` : "魔抗提升：短时间内提高魔抗（来自消耗品或增益）。"),
    hp_regen: (n) =>
      n.value > 0
        ? `持续回血：每秒回复 ${(n.value * 100).toFixed(1).replace(/\.0$/, "")}% 最大生命。`
        : "持续回血：持续恢复生命值。",
    mana_regen: (n) =>
      n.value > 0
        ? `持续回蓝：每秒回复 ${(n.value * 100).toFixed(1).replace(/\.0$/, "")}% 最大法力。`
        : "持续回蓝：持续恢复法力值。",
    jungle_floral: (n) =>
      `花露水护体：打野怪伤害提高 ${Ps(n.value || 0.35)}，待在野区里每秒持续回复 2.4% 最大生命和 1.8% 最大法力。`,
    psychedelic: (n) =>
      `迷幻 ×${n.stacks || 1} 层：画面随层数剧烈扭曲与色散（最高 30 层，15 层以上进入重度幻觉）；3 秒未再叠加后每秒自然减少 1 层。`,
    skate_rush: () => "直线溜冰：正沿着一条直线越滑越快，撞墙、放技能或再按一次溜冰鞋就停下。",
    cleat_anchor: () => "钉鞋扎地：原地没法动，但免疫一切控制。",
    grievous: (n) => `重伤减疗：受到的所有治疗与回血效果降低 ${Ps(n.value || 0.4)}。`,
    item_spellblade: () => "带电上膛：下一次普通攻击将附带额外的电击物理伤害。",
    item_burn: (n) => `红油灼烧：每秒受到目标 ${Ps(n.value || 0.02)} 最大生命的魔法伤害。`,
    item_revive: () => "抢救中：不可选中且无法行动，倒计时结束后当场复活并恢复生命。",
    item_aa_burn: (n) => `点燃：每秒受到 ${Math.round(n.value || 12)} 点法术伤害。`,
    item_armor_shred: (n) => `护甲破损 ×${n.stacks}：护甲降低 ${Math.round((n.value || 0.03) * n.stacks * 100)}%。`,
    item_mr_shred: (n) => `毒气腐蚀：魔抗降低 ${Math.round((n.value || 0.15) * 100)}%，受到施加者后续技能伤害提高 6%。`,
    item_vamp_stack: (n) => `拔罐叠层 ×${n.stacks}：法强 +${Math.round((n.value || 6) * n.stacks)}，技能吸血 +${(((n.value || 6) >= 10 ? 1.5 : 1) * n.stacks).toFixed(1).replace(/\.0$/, "")}%。`,
    item_shield_buff: (n) => `水压护身：护甲和魔抗各提高 ${Math.round(n.value || 30)} 点。`,
    item_smash_ready: () => "重砸就绪：下一次近战普攻将触发拆迁大锤重砸与溅射伤害。",
  };

function UB(n) {
  // 说明表是手写的，漏一个 id 不该把整个界面炸掉（牛魔那两个就漏了）。
  // 没写说明就先空着，至少状态名和图标还能正常显示。
  const f = FB[n.id];
  return f ? f(n) : "";
}

function OB(n) {
  const t = Y1(n);
  return t ? `${X1(n)} · ${t}` : X1(n);
}

function X1(n) {
  switch (n.type) {
    case "direction":
      return "朝一个方向";
    case "cone":
      return "面前一片扇形";
    case "position":
      return "选一块地方";
    case "target":
      return "点一个敌人";
    default:
      return "原地放";
  }
}

function Y1(n) {
  return n.type === "self" ? (n.radius > 0 ? `半径 ${n.radius} 米` : "") : `距离 ${n.range} 米`;
}

const J8 = {
    flash: { type: "direction", range: ea.flash.range, width: 1.2 },
    heal: { type: "self", radius: 0 },
    recall: { type: "self", radius: 0 },
  },
  tk = [
    ["ad", "物攻", (n) => `+${n}`],
    ["ap", "法强", (n) => `+${n}`],
    ["apPct", "法强", (n) => `+${Ps(n)}`],
    ["hp", "生命", (n) => `+${n}`],
    ["mana", "法力", (n) => `+${n}`],
    ["armor", "护甲", (n) => `+${n}`],
    ["mr", "魔抗", (n) => `+${n}`],
    ["attackSpeedPct", "攻速", (n) => `+${Ps(n)}`],
    ["moveSpeed", "移速", (n) => `+${n}`],
    ["cdr", "冷却缩减", (n) => `+${Ps(n)}`],
    ["lifesteal", "吸血", (n) => `+${Ps(n)}(仅普攻)`],
    ["critChance", "暴击", (n) => `+${Ps(n)}`],
    ["critDamage", "暴击伤害", (n) => `+${Ps(n)}`],
    ["armorPen", "物穿", (n) => `+${Ps(n)}`],
    ["magicPen", "法穿", (n) => `+${Ps(n)}`],
    ["hpRegen", "回血", (n) => `+${n}/秒`],
    ["manaRegen", "回蓝", (n) => `+${n}/秒`],
    // 派生属性：哑铃、消防栓、红糖姜茶
    ["hpToAdPct", "生命→物攻", (n) => `+${(n * 100).toFixed(1)}%`],
    ["shieldPower", "护盾效率", (n) => `+${Ps(n)}`],
    ["healPower", "治疗加成", (n) => `+${Ps(n)}`],
    ["spellVamp", "技能吸血", (n) => `+${Ps(n)}`],
    ["tenacity", "韧性", (n) => `+${Ps(n)}`],
  ];

function ek(n) {
  const t = [];
  for (const [e, s, i] of tk) {
    const a = n[e];
    // key 要带出去：详情面板按 key 取属性小图标（48-item-icons.js 的 traitIcon）
    a !== void 0 && t.push({ key: e, label: s, value: i(a) });
  }
  return t;
}

function BB(n, t = 3) {
  const e = [];
  for (const [s, i, a] of tk) {
    const o = n[s];
    o !== void 0 && e.length < t && e.push(`${i}${a(o).replace(/\(.*\)$/, "")}`);
  }
  return e.join("  ");
}

const w3 = {
    dash: { name: Br.dash, short: "位移", color: "#5cd6f7" },
    control: { name: Br.control, short: "控制", color: "#b9a2ff" },
    slow: { name: Br.slow, short: "减速", color: "#8fc7ff" },
    burst: { name: Br.burst, short: "爆发", color: "#ff8a7a" },
    dot: { name: Br.dot, short: "持续", color: "#ffb454" },
    shield: { name: Br.shield, short: "护盾", color: "#dfe8ff" },
    heal: { name: Br.heal, short: "回复", color: "#6fe3a1" },
    buff: { name: Br.buff, short: "增益", color: "#f3cf85" },
    defense: { name: Br.defense, short: "防身", color: "#9fd6ff" },
    channel: { name: Br.channel, short: "引导", color: "#d5b8ff" },
  },
  u4 = { recommend: "推荐", attack: "攻击", magic: "法术", defense: "防御", support: "辅助", boots: "鞋", consumable: "消耗品" },
  p4 = {
    match_start: 1,
    minions_spawn: 1,
    super_minions: 2,
    epic_spawn: 2,
    first_blood: 3,
    double_kill: 3,
    triple_kill: 3,
    quadra_kill: 4,
    penta_kill: 4,
    killing_spree: 2,
    unstoppable: 3,
    legendary: 4,
    shutdown: 2,
    ace: 4,
    tower_destroyed: 2,
    epic_slain: 3,
    panda_list: 3,
    panda_wanted: 3,
    victory: 4,
    defeat: 4,
  },
  E2 = {
    first_blood: "首杀",
    double_kill: "双杀",
    triple_kill: "三杀",
    quadra_kill: "四杀",
    penta_kill: "五杀·神人降临",
    killing_spree: "大杀特杀",
    unstoppable: "无人可挡",
    legendary: "神人传说",
    shutdown: "终结",
  };

function m4(n) {
  const t = n.replace("#", ""),
    e =
      t.length === 3
        ? t
            .split("")
            .map((i) => i + i)
            .join("")
        : t,
    s = parseInt(e, 16);
  return [(s >> 16) & 255, (s >> 8) & 255, s & 255];
}

function B0(n, t, e) {
  const [s, i, a] = m4(n),
    [o, r, l] = m4(t),
    c = (f, d) =>
      Math.round(f + (d - f) * e)
        .toString(16)
        .padStart(2, "0");
  return `#${c(s, o)}${c(i, r)}${c(a, l)}`;
}

const Hn = (n, t) => B0(n, "#ffffff", t),
  Ln = (n, t) => B0(n, "#000000", t),
  nk = (n) =>
    n
      .map(
        ([t, e, s]) => `<stop offset="${t}" stop-color="${e}"${s === void 0 ? "" : ` stop-opacity="${s}"`}/>`,
      )
      .join(""),
  fn = (n, t, e, s, i, a) =>
    `<linearGradient id="@${n}" gradientUnits="userSpaceOnUse" x1="${t}" y1="${e}" x2="${s}" y2="${i}">${nk(a)}</linearGradient>`,
  Vo = (n, t, e, s, i) =>
    `<radialGradient id="@${n}" gradientUnits="userSpaceOnUse" cx="${t}" cy="${e}" r="${s}">${nk(i)}</radialGradient>`;

let HB = 0;

function Kh(n, t, e = "sf-ico", vb = null) {
  const s = `sfi${(HB++).toString(36)}-`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb ?? `0 0 ${n} ${n}`}" class="${e}" aria-hidden="true" focusable="false">${t.replace(/@/g, s)}</svg>`;
}

function dn(n, t, e) {
  // 背景那团发光圆要留在投影外面：它本来只是"让物件从底色里浮起来"的一层柔光，
  // 一起进 filter 的话会被 feDropShadow 再糊一次，特写下能看见一圈脏雾。
  const gw = (e.match(/<circle[^>]*url\(#@gw\)[^>]*\/>/) || [""])[0],
    bd = gw ? e.replace(gw, "") : e;
  return Kh(
    64,
    `<defs>${Vo("bg", 32, 27, 48, [
      [0, n[0]],
      [0.5, n[1]],
      [1, n[2]],
    ])}${Vo("vg", 32, 32, 46, [
      [0.62, "#000", 0],
      [1, "#000", 0.44],
    ])}${fn("gl", 0, 0, 0, 30, [
      [0, "#fff", 0.22],
      [1, "#fff", 0],
    ])}<filter id="@ds" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="2" stdDeviation="1" flood-color="#04070e" flood-opacity=".62"/></filter>${Vo("fs", 32, 54, 19, [
      [0, "#04070e", 0.46],
      [0.55, "#04070e", 0.16],
      [1, "#04070e", 0],
    ])}${t}</defs><rect width="64" height="64" fill="url(#@bg)"/><ellipse cx="32" cy="54" rx="19" ry="5" fill="url(#@fs)"/>${gw}<g filter="url(#@ds)">${bd}</g><rect width="64" height="64" fill="url(#@vg)"/><path d="M0 0H64V19Q32 31 0 19Z" fill="url(#@gl)"/>`,
    "sf-ico",
    "4 4 56 56",
  );
}

const Is = (n) => Math.round(n * 100) / 100;

function hn(n, t, e, s = 0.18) {
  const i = Is(e * s);
  return `M${n} ${Is(t - e)}Q${Is(n + i)} ${Is(t - i)} ${Is(n + e)} ${t}Q${Is(n + i)} ${Is(t + i)} ${n} ${Is(t + e)}Q${Is(n - i)} ${Is(t + i)} ${Is(n - e)} ${t}Q${Is(n - i)} ${Is(t - i)} ${n} ${Is(t - e)}Z`;
}

function Mr(n, t, e, s, i, a = -90) {
  let o = "";
  for (let r = 0; r < e * 2; r++) {
    const l = ((a + (r * 180) / e) * Math.PI) / 180,
      c = r % 2 === 0 ? s : i;
    o += `${r === 0 ? "M" : "L"}${Is(n + Math.cos(l) * c)} ${Is(t + Math.sin(l) * c)}`;
  }
  return `${o}Z`;
}

function Wo(n, t, e, s) {
  const i = (s * Math.PI) / 180;
  return [Is(n + Math.cos(i) * e), Is(t + Math.sin(i) * e)];
}

function wl(n, t, e, s, i) {
  const [a, o] = Wo(n, t, e, s),
    [r, l] = Wo(n, t, e, i),
    c = (((i - s) % 360) + 360) % 360 > 180 ? 1 : 0;
  return `M${a} ${o}A${e} ${e} 0 ${c} 1 ${r} ${l}`;
}

const je = (n, t, e = 0.85) =>
    `<radialGradient id="@${n}"><stop offset="0" stop-color="${t}" stop-opacity="${e}"/><stop offset="0.45" stop-color="${t}" stop-opacity="${Is(e * 0.35)}"/><stop offset="1" stop-color="${t}" stop-opacity="0"/></radialGradient>`,
  We = (n, t, e, s) => `<circle cx="${t}" cy="${e}" r="${s}" fill="url(#@${n})"/>`,
  xe = "#070b16";

function Rs(n, t = !1) {
  const e = Se[n].palette,
    s = n === "yeque" ? Hn(e.primary, 0.12) : e.primary;
  return t ? [B0(s, e.glow, 0.45), Ln(s, 0.35), Ln(s, 0.82)] : [B0(s, e.glow, 0.18), Ln(s, 0.5), Ln(s, 0.86)];
}

function b1(n, t, e, s, i) {
  let a = "";
  for (let o = 0; o < e; o++) {
    const r = Math.round((n + o * 4.8) * 10) / 10,
      l = `M${r} ${t}L${r + 2.2} ${t - 8.5}`;
    a += `<path d="${l}" stroke="${xe}" stroke-width="4.6" stroke-linecap="round"/><path d="${l}" stroke="${i && o === e - 1 ? i : s}" stroke-width="2.3" stroke-linecap="round"/>`;
  }
  return a;
}

const g4 = (n, t, e = 1.8) =>
    `<path d="${n}" fill="none" stroke="#150e05" stroke-width="${e + 2.8}" stroke-linejoin="round" stroke-linecap="round"/><path d="${n}" fill="none" stroke="${t}" stroke-width="${e}" stroke-linejoin="round" stroke-linecap="round"/>`,
  on = {
    goldL: "#fff3c4",
    gold: "#f2b838",
    amber: "#d48418",
    carapace: "#73420e",
    dark: "#2d1a08",
    glow: "#ffcf70",
    hot: "#fff6d6",
    orange: "#ff8c2e",
    dust: "#c89b62",
    steel: "#eef3f8",
  },
  Up =
    fn("sg", 0, -24, 16, 24, [
      [0, on.goldL],
      [0.45, on.gold],
      [1, on.carapace],
    ]) +
    fn("sb", -16, -16, 16, 18, [
      [0, "#ffe49c"],
      [0.5, on.amber],
      [1, on.dark],
    ]);

function Op(n, flip = !1) {
  // 巨锹神锯齿金色大锹钳
  return `<g transform="${n}${flip ? " scale(-1 1)" : ""}"><path d="M-2 22Q-12 12 -12 -3Q-12 -16 2 -23Q6 -24.5 7.5 -20Q-2 -14 -2 -3Q-2 1 3 3L1 7L6 9L4 14Q1 18 -2 22Z" fill="url(#@sg)" stroke="${xe}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-8 10Q-9 -5 -1 -16" fill="none" stroke="${on.hot}" stroke-width="1.3" stroke-linecap="round" opacity=".88"/></g>`;
}

function y4(n, t, e) {
  // 巨锹神怒目甲壳头冠
  return `<g transform="translate(${n} ${t}) scale(${e})"><path d="M-12 5Q-14 -7 0 -10Q14 -7 12 5Q6 11 0 11Q-6 11 -12 5Z" fill="url(#@sb)" stroke="${xe}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-8 -5Q0 -8 8 -5" fill="none" stroke="${on.goldL}" stroke-width="1.3" stroke-linecap="round" opacity=".8"/><path d="M-9 -1L-2.5 2L-8.5 4.2Z" fill="${on.hot}" stroke="${xe}" stroke-width=".9" stroke-linejoin="round"/><path d="M9 -1L2.5 2L8.5 4.2Z" fill="${on.hot}" stroke="${xe}" stroke-width=".9" stroke-linejoin="round"/><circle cx="-5.5" cy="1.8" r="1.1" fill="${on.orange}"/><circle cx="5.5" cy="1.8" r="1.1" fill="${on.orange}"/></g>`;
}

const $B = {
    passive: () =>
      dn(
        Rs("panyue"),
        je("g", on.glow, 0.95) + Up,
        `<ellipse cx="32" cy="52" rx="24" ry="5.8" fill="none" stroke="${on.gold}" stroke-width="1.8" opacity=".88"/><ellipse cx="32" cy="52" rx="14.5" ry="3.3" fill="none" stroke="${on.hot}" stroke-width="1.1" opacity=".55"/>` +
          We("g", 32, 49, 18) +
          g4(
            "M32 50L22 53L12 50.5L6 53.5M32 50L42 54L52 51.5L59 54.5M32 50L29 58L22 60M32 50L38 59",
            on.glow,
            1.7,
          ) +
          `<g transform="translate(27 27) rotate(132)"><path d="M-5 -20H5L8 -3Q8 10 0 19Q-8 10 -8 -3Z" fill="url(#@sb)" stroke="${xe}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-4 -15V6M4 -15V6" stroke="${on.goldL}" stroke-width="1.1" stroke-linecap="round" opacity=".75"/></g>` +
          Op("translate(24 27) rotate(150) scale(.95)") +
          Op("translate(37 25) rotate(132) scale(.86)", !0) +
          `<path d="M16 46L11 39.5L19.5 42Z" fill="${on.dust}" stroke="${xe}" stroke-width=".9" stroke-linejoin="round"/><path d="M47 46.5L53 40.5L51.5 48.5Z" fill="${on.dust}" stroke="${xe}" stroke-width=".9" stroke-linejoin="round"/><path d="${hn(32, 49.5, 5.8, 0.14)}" fill="#fffdf2"/>` +
          b1(43, 21.5, 3, on.gold, on.hot),
      ),
    s1: () =>
      dn(
        Rs("panyue"),
        je("g", on.glow, 0.95) +
          Up +
          fn("st", 4, 0, 26, 0, [
            [0, on.glow, 0],
            [1, on.hot, 0.95],
          ]),
        '<path d="M5 19H23M2 31H20M6 43H22" fill="none" stroke="url(#@st)" stroke-width="3" stroke-linecap="round"/>' +
          We("g", 40, 32, 20) +
          `<path d="M14 25Q22 17 34 21L41 31L34 43Q22 47 14 39Z" fill="url(#@sb)" stroke="${xe}" stroke-width="1.5" stroke-linejoin="round"/>` +
          Op("translate(36 22) rotate(72) scale(1.02)") +
          Op("translate(36 42) rotate(108) scale(1.02)", !0) +
          `<path d="M44 12Q56 32 44 52" fill="none" stroke="${on.orange}" stroke-width="3.2" stroke-linecap="round" opacity=".92"/><path d="M47 17Q56 32 47 47" fill="none" stroke="${on.hot}" stroke-width="1.6" stroke-linecap="round"/><path d="M48 16L54 10L53 19ZM51 44L57 48L49 49Z" fill="${on.goldL}" stroke="${xe}" stroke-width=".8" stroke-linejoin="round"/><path d="${hn(50, 32, 5.6, 0.14)}" fill="#fffdf2"/>`,
      ),
    s2: () =>
      dn(
        Rs("panyue"),
        je("g", on.glow, 0.95) + Up,
        We("g", 32, 33, 28) +
          `<polygon points="32,7 53,19 53,45 32,57 11,45 11,19" fill="${on.amber}" fill-opacity=".18" stroke="${on.gold}" stroke-width="2.1" stroke-linejoin="round"/><polygon points="32,12 48,21.5 48,42.5 32,52 16,42.5 16,21.5" fill="none" stroke="${on.hot}" stroke-width="1.1" stroke-dasharray="5 3" opacity=".75"/>` +
          Op("translate(21 31) rotate(-8) scale(1.04)") +
          Op("translate(43 31) rotate(8) scale(1.04)", !0) +
          y4(32, 41, 0.96) +
          `<path d="${hn(32, 18, 4.4, 0.16)}" fill="#fffdf2"/>`,
      ),
    ult: () =>
      dn(
        Rs("panyue", !0),
        je("g", on.glow, 1) +
          Up +
          fn("fall", 0, 4, 0, 30, [
            [0, on.hot, 0],
            [1, on.orange, 0.95],
          ]),
        `<ellipse cx="32" cy="53" rx="26" ry="6.2" fill="none" stroke="${on.gold}" stroke-width="1.8" opacity=".82"/>` +
          We("g", 32, 51, 22) +
          g4(
            "M32 51L21 48L11 53L4 50.5M32 51L26 58.5L17 60.5M32 51L43 55L53 51L60 54M32 51L38 60",
            on.glow,
            1.9,
          ) +
          `<path d="M11 4V26M53 4V26M19 2V15M45 2V15" fill="none" stroke="url(#@fall)" stroke-width="2.4" stroke-linecap="round"/>` +
          `<path d="M21 20Q20 11 32 10Q44 11 43 20L46 31Q32 36 18 31Z" fill="url(#@sb)" stroke="${xe}" stroke-width="1.5" stroke-linejoin="round"/><path d="M32 10V33" stroke="${xe}" stroke-width="1.4"/><path d="M24 15Q32 12.5 40 15" fill="none" stroke="${on.goldL}" stroke-width="1.2" stroke-linecap="round"/>` +
          Op("translate(22 39) rotate(165) scale(.92)") +
          Op("translate(42 39) rotate(-165) scale(.92)", !0) +
          `<path d="${hn(32, 51.5, 7.2, 0.14)}" fill="#fffdf2"/>`,
      ),
  },
  pn = {
    red: "#b8442c",
    deep: "#4a2317",
    dark: "#241a15",
    iron: "#4a4447",
    steel: "#c9ced6",
    edge: "#fff4e2",
    gold: "#c8a05a",
    goldL: "#f0d79b",
    glow: "#ff8a3c",
    hot: "#ffd9a0",
    wood: "#6b4a2e",
    heal: "#6fe3a1",
    skull: "#cfc4b2",
    horn: "#e8dfcc",
    muzzle: "#8d7b68",
    crack: "#ffb066",
    speed: "#ffcf8f",
  },
  Bp = fn("ax", 1, 0, 23, 0, [
    [0, pn.iron],
    [0.45, "#8d9299"],
    [0.82, pn.steel],
    [1, pn.edge],
  ]);

function Hp(n, t = 26) {
  const e =
    t > 0
      ? `<path d="M0 -10V${t}" stroke="${xe}" stroke-width="5.600" stroke-linecap="round"/><path d="M0 -10V${t}" stroke="${pn.wood}" stroke-width="3.200" stroke-linecap="round"/><path d="M-1.600 5.500H1.600M-1.600 ${t - 4}H1.600" stroke="${pn.gold}" stroke-width="2.200"/>`
      : "";
  return (
    `<g transform="${n}">` +
    e +
    `<path d="M-1.500 -13L-9.500 -8L-1.500 -2Z" fill="${pn.iron}" stroke="${xe}" stroke-width="1.200" stroke-linejoin="round"/><path d="M1 -15Q10 -15 16 -22Q27.500 -6.500 16 9Q10 2 1 1Z" fill="url(#@ax)" stroke="${xe}" stroke-width="1.500" stroke-linejoin="round"/><path d="M16 -22Q27.500 -6.500 16 9" fill="none" stroke="${pn.edge}" stroke-width="1.600" stroke-linecap="round"/><path d="M5.500 -10.500Q13 -7 5.500 -3.500" fill="none" stroke="${pn.gold}" stroke-width="1.400" stroke-linecap="round"/><rect x="-2.800" y="-16" width="5.600" height="18" rx="1.600" fill="${pn.gold}" stroke="${xe}" stroke-width="1.100"/><path d="M0 -23.500L-2.600 -16H2.600Z" fill="${pn.steel}" stroke="${xe}" stroke-width="1" stroke-linejoin="round"/><path d="M-2.600 2Q-7.500 7 -4.500 13Q-1 8 -.6 2Z" fill="${pn.red}" stroke="${xe}" stroke-width=".8" stroke-linejoin="round"/></g>`
  );
}

// 牛魔：牛头人 + 十字巨剑 + 火焰。图标母题是「牛头 / 火 / 剑」，
// 被动和三个技能各取一个组合，跟牛伟那套斧头图标区分开。
const niumoPal = {
    red: "#c0331c",
    deep: "#4a1a10",
    dark: "#241110",
    iron: "#4a4447",
    steel: "#d8d2c8",
    edge: "#fff2df",
    gold: "#e0a04a",
    goldL: "#ffd28a",
    glow: "#ff5a1f",
    hot: "#ffb066",
    wood: "#5c3a24",
  },
  niumoBlade = fn("swd", -7, 0, 7, 0, [
    [0, niumoPal.iron],
    [0.45, "#8d9299"],
    [0.82, niumoPal.steel],
    [1, niumoPal.edge],
  ]);

// 十字巨剑：细长剑身 + 横格 + 柄，默认朝上
function niumoSword(n) {
  return (
    `<g transform="${n}">` +
    `<path d="M0 -30L4.6 -23V4H-4.6V-23Z" fill="url(#@swd)" stroke="${xe}" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<path d="M0 -26V2" stroke="${niumoPal.hot}" stroke-width="1.6" stroke-linecap="round"/>` +
    `<path d="M-13.5 4H13.5V10.5H-13.5Z" fill="${niumoPal.gold}" stroke="${xe}" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="M-3.6 10.5H3.6V21H-3.6Z" fill="${niumoPal.wood}" stroke="${xe}" stroke-width="1"/>` +
    `<path d="M0 21L-3.4 26.5H3.4Z" fill="${niumoPal.gold}" stroke="${xe}" stroke-width="1" stroke-linejoin="round"/>` +
    `</g>`
  );
}

const niumoIcons = {
    passive: () =>
      dn(
        Rs("niumo"),
        je("g", niumoPal.glow) + je("gh", niumoPal.hot, 0.9) + niumoBlade,
        We("g", 32, 38, 22) +
          `<path d="M32 4Q38 10 36 15Q40 13 41 9Q46 17 38 23Q34 26 32 23Q26 26 22 22Q17 16 21 10Q23 15 27 15Q25 9 32 4Z" fill="${niumoPal.hot}" stroke="${xe}" stroke-width="1.300" stroke-linejoin="round"/>` +
          `<path d="M18 27Q7 23 5 13Q13 19 21 22Z" fill="${niumoPal.gold}" stroke="${xe}" stroke-width="1.400" stroke-linejoin="round"/><path d="M46 27Q57 23 59 13Q51 19 43 22Z" fill="${niumoPal.gold}" stroke="${xe}" stroke-width="1.400" stroke-linejoin="round"/>` +
          `<path d="M32 23Q45 23 47 37Q48 49 38 55H26Q16 49 17 37Q19 23 32 23Z" fill="${niumoPal.steel}" stroke="${xe}" stroke-width="1.600" stroke-linejoin="round"/>` +
          `<path d="M25 44Q32 40.500 39 44Q39 52.500 32 54Q25 52.500 25 44Z" fill="${niumoPal.wood}" stroke="${xe}" stroke-width="1.300" stroke-linejoin="round"/>` +
          `<ellipse cx="28.500" cy="47.500" rx="1.700" ry="2.300" fill="${xe}"/><ellipse cx="35.500" cy="47.500" rx="1.700" ry="2.300" fill="${xe}"/>` +
          `<path d="M22.500 35L28.500 37.500M41.500 35L35.500 37.500" stroke="${xe}" stroke-width="2.200" stroke-linecap="round"/>` +
          `<path d="${hn(47.500, 18, 3.4)}" fill="${niumoPal.edge}"/>`,
      ),
    s1: () =>
      dn(
        Rs("niumo"),
        je("g", niumoPal.glow) +
          niumoBlade +
          fn("fire", 0, 0, 62, 0, [
            [0, niumoPal.deep, 0],
            [0.4, niumoPal.glow, 0.9],
            [1, niumoPal.hot],
          ]),
        We("g", 30, 32, 24) +
          `<path d="M2 47Q16 40 32 45Q48 50 62 40" fill="none" stroke="url(#@fire)" stroke-width="7.500" stroke-linecap="round" opacity=".85"/><path d="M2 47Q16 40 32 45Q48 50 62 40" fill="none" stroke="${niumoPal.hot}" stroke-width="2.400" stroke-linecap="round"/>` +
          niumoSword("translate(32 31) rotate(36) scale(1.020)") +
          b1(51, 21, 2, niumoPal.gold),
      ),
    s2: () =>
      dn(
        Rs("niumo"),
        je("g", niumoPal.glow) +
          niumoBlade +
          fn("jet", 0, 0, 62, 0, [
            [0, niumoPal.glow, 0.95],
            [1, niumoPal.hot, 0],
          ]),
        We("g", 26, 32, 22) +
          `<path d="M24 21Q46 26 63 32Q46 38 24 43Z" fill="url(#@jet)" opacity=".9"/><path d="M27 27Q46 29 58 32" fill="none" stroke="${niumoPal.hot}" stroke-width="2" stroke-linecap="round"/>` +
          `<path d="M9 19Q21 15 27 24Q31 33 24 41Q16 47 9 43Q3 32 9 19Z" fill="${niumoPal.steel}" stroke="${xe}" stroke-width="1.500" stroke-linejoin="round"/>` +
          `<path d="M11 19Q8 9 15 5Q15 14 19 18Z" fill="${niumoPal.gold}" stroke="${xe}" stroke-width="1.200" stroke-linejoin="round"/>` +
          `<path d="M8 30L16 32" stroke="${xe}" stroke-width="2.200" stroke-linecap="round"/>` +
          b1(48, 48, 2, niumoPal.gold),
      ),
    ult: () =>
      dn(
        Rs("niumo", !0),
        je("g", niumoPal.glow, 1) +
          niumoBlade +
          fn("ring", 0, 0, 0, 34, [
            [0, niumoPal.hot, 0],
            [1, niumoPal.glow, 0.9],
          ]),
        We("g", 32, 32, 30) +
          `<circle cx="32" cy="32" r="26" fill="none" stroke="url(#@ring)" stroke-width="2.200" stroke-dasharray="7 4" opacity=".8"/>` +
          `<path d="M32 5Q38 11 36 16Q40 14 41 10Q46 18 38 24Q34 27 32 24Q26 27 22 23Q17 17 21 11Q23 16 27 16Q25 9 32 5Z" fill="${niumoPal.hot}" stroke="${xe}" stroke-width="1.200" stroke-linejoin="round"/>` +
          `<path d="M32 24Q44 24 46 36Q47 47 38 54H26Q17 47 18 36Q20 24 32 24Z" fill="${niumoPal.steel}" stroke="${xe}" stroke-width="1.500" stroke-linejoin="round"/>` +
          `<path d="M26 44Q32 41 38 44Q38 52 32 53.500Q26 52 26 44Z" fill="${niumoPal.wood}" stroke="${xe}" stroke-width="1.200" stroke-linejoin="round"/>` +
          `<path d="M23 36L29 38.500M41 36L35 38.500" stroke="${xe}" stroke-width="2.200" stroke-linecap="round"/>` +
          b1(23, 19, 2, niumoPal.gold),
      ),
  };

// 牛伟：牛头人巨斧战士。图标统一走「牛头 + 斧」两个母题，
// 被动/冲撞用牛头骨，横扫/旋风用斧刃轨迹。
const GB = {
    passive: () =>
      dn(
        Rs("chijin"),
        je("g", pn.glow) + je("gh", pn.heal, 0.9) + Bp,
        We("g", 32, 34, 23) +
          `<path d="M18 21Q7 17 5 5Q13 12 21 15Z" fill="${pn.horn}" stroke="${xe}" stroke-width="1.400" stroke-linejoin="round"/><path d="M46 21Q57 17 59 5Q51 12 43 15Z" fill="${pn.horn}" stroke="${xe}" stroke-width="1.400" stroke-linejoin="round"/>` +
          `<path d="M32 13Q45 13 47 29Q48 42 38 50H26Q16 42 17 29Q19 13 32 13Z" fill="${pn.skull}" stroke="${xe}" stroke-width="1.600" stroke-linejoin="round"/>` +
          `<path d="M25 38Q32 34.500 39 38Q39 48 32 49.500Q25 48 25 38Z" fill="${pn.muzzle}" stroke="${xe}" stroke-width="1.300" stroke-linejoin="round"/>` +
          `<ellipse cx="28.500" cy="42" rx="1.700" ry="2.300" fill="${xe}"/><ellipse cx="35.500" cy="42" rx="1.700" ry="2.300" fill="${xe}"/>` +
          `<path d="M22.500 30L28.500 32.500M41.500 30L35.500 32.500" stroke="${xe}" stroke-width="2.200" stroke-linecap="round"/>` +
          `<path d="M45.400 40H50.600V45.400H56V50.600H50.600V56H45.400V50.600H40V45.400H45.400Z" fill="#effff5" stroke="#12603a" stroke-width="1.400" stroke-linejoin="round"/><path d="M47 41.800H49V47H54.200" fill="none" stroke="${pn.heal}" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="${hn(47.5, 13, 3.4)}" fill="${pn.edge}"/>`,
      ),
    s1: () =>
      dn(
        Rs("chijin"),
        je("g", pn.glow) +
          Bp +
          fn("sw", 60, 0, 8, 0, [
            [0, pn.deep, 0],
            [0.35, pn.glow, 0.85],
            [0.8, pn.gold],
            [1, pn.edge],
          ]),
        We("g", 26, 30, 23) +
          `<path d="M58 28A26 26 0 0 0 8 32L21 35A23 23 0 0 1 58 28Z" fill="url(#@sw)"/><path d="M45 14A26 26 0 0 0 8 32" fill="none" stroke="${pn.edge}" stroke-width="1.700" stroke-linecap="round"/>` +
          `<path d="M6 53L14 49L19 54L26 48L32 53" fill="none" stroke="${pn.crack}" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/>` +
          Hp("translate(21 31) rotate(8) matrix(0 .8 .8 0 0 0)", 0) +
          b1(38.5, 55, 2, pn.gold),
      ),
    s2: () =>
      dn(
        Rs("chijin"),
        je("g", pn.glow) + Bp,
        '<g transform="rotate(-8 32 32)">' +
          We("g", 40, 31, 21) +
          `<path d="M1 17H19M-1 27H13M3 39H17" fill="none" stroke="${pn.speed}" stroke-width="2.800" stroke-linecap="round"/>` +
          `<path d="M27 17Q24 7 31 3Q31 11 35 16Z" fill="${pn.horn}" stroke="${xe}" stroke-width="1.300" stroke-linejoin="round"/><path d="M41 17Q45 6 54 3Q48 12 47 18Z" fill="${pn.horn}" stroke="${xe}" stroke-width="1.300" stroke-linejoin="round"/>` +
          `<path d="M25 20Q38 14 47 23Q54 31 48 41Q42 50 30 49Q20 46 19 35Q19 25 25 20Z" fill="${pn.skull}" stroke="${xe}" stroke-width="1.500" stroke-linejoin="round"/>` +
          `<path d="M45 33Q54 33 55 39.500Q54 46 45 46Z" fill="${pn.muzzle}" stroke="${xe}" stroke-width="1.200" stroke-linejoin="round"/>` +
          `<ellipse cx="50" cy="37" rx="1.500" ry="2" fill="${xe}"/>` +
          `<path d="M31 28L40 30.500" stroke="${xe}" stroke-width="2.200" stroke-linecap="round"/>` +
          `<path d="${hn(50, 22, 4)}" fill="#fffdf2"/>` +
          "</g>" +
          b1(15, 55.5, 2, pn.gold),
      ),
    ult: () => {
      const n = `<path d="M52.500 20A24 24 0 0 0 9.400 23.800L15.500 27A18.500 18.500 0 0 1 52.500 20Z" fill="url(#@sw)"/><path d="M41 9.800A24 24 0 0 0 9.400 23.800" fill="none" stroke="${pn.edge}" stroke-width="1.400" stroke-linecap="round"/>`,
        t = Hp("translate(13 30.500) rotate(-70) matrix(0 .62 .62 0 0 0)", 0);
      return dn(
        Rs("chijin", !0),
        je("g", pn.glow, 1) +
          Bp +
          fn("sw", 52, 0, 9, 0, [
            [0, pn.deep, 0],
            [0.4, pn.glow, 0.9],
            [0.85, pn.gold],
            [1, pn.edge],
          ]),
        We("g", 32, 32, 30) +
          `<circle cx="32" cy="32" r="26.500" fill="none" stroke="${pn.hot}" stroke-width="1.100" stroke-dasharray="9 5" opacity=".65"/><g>${n}${t}</g><g transform="rotate(180 32 32)">${n}${t}</g>` +
          `<circle cx="32" cy="32" r="12" fill="${pn.dark}" fill-opacity=".72" stroke="${pn.gold}" stroke-width="1"/>` +
          `<path d="M25.500 27Q20 24 19 16.500Q25 21 29 23.500Z" fill="${pn.horn}" stroke="${xe}" stroke-width="1"/><path d="M38.500 27Q44 24 45 16.500Q39 21 35 23.500Z" fill="${pn.horn}" stroke="${xe}" stroke-width="1"/>` +
          `<path d="M32 24.500Q39 24.500 39.500 32Q39 38.500 32 39.500Q25 38.500 24.500 32Q25 24.500 32 24.500Z" fill="${pn.skull}" stroke="${xe}" stroke-width="1.200" stroke-linejoin="round"/>` +
          `<path d="M29 34H35" stroke="${xe}" stroke-width="1.400" stroke-linecap="round"/>` +
          b1(26.1, 36.5, 3, pn.gold),
      );
    },
  },
  an = {
    ice: "#6be5ff",
    frost: "#e8fbff",
    deep: "#124269",
    glow: "#9ceeff",
    mint: "#6cf0c2",
    mintD: "#238f73",
    blush: "#ff9fc6",
    gold: "#ffe596",
  };

function R2(n, t, r) {
  // 六角雪花晶簇（天冬宝头顶触角与百草法阵徽记）
  let s = "";
  for (let a = 0; a < 180; a += 60) {
    const [x1, y1] = Wo(n, t, r, a),
      [x2, y2] = Wo(n, t, r, a + 180);
    s += `M${x1} ${y1}L${x2} ${y2}`;
  }
  return `<path d="${s}" fill="none" stroke="${xe}" stroke-width="3" stroke-linecap="round"/><path d="${s}" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/><circle cx="${n}" cy="${t}" r="${Is(r * 0.28)}" fill="${an.ice}" stroke="#ffffff" stroke-width=".9"/>`;
}

function v4(n, t, e, s, i, a) {
  let r = "";
  for (let l = 0; l <= 30; l++) {
    const c = l / 30,
      [f, d] = Wo(n, t, e + (s - e) * c, i + a * 360 * c);
    r += `${l === 0 ? "M" : "L"}${f} ${d}`;
  }
  return r;
}

const VB = {
    passive: () =>
      dn(
        Rs("xingli"),
        je("g", an.glow, 0.95) +
          je("gm", an.mint, 0.9) +
          Vo("orb", 27, 29, 19, [
            [0, "#ffffff"],
            [0.45, an.glow],
            [1, "#2a7cb5"],
          ]),
        We("g", 32, 34, 26) +
          `<circle cx="32" cy="35" r="21.5" fill="none" stroke="${an.ice}" stroke-width="1.3" stroke-dasharray="4 3" opacity=".68"/>` +
          `<path d="M32 23V14" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>` +
          R2(32, 13, 5.2) +
          `<circle cx="32" cy="36" r="14.5" fill="url(#@orb)" stroke="${xe}" stroke-width="1.5"/><ellipse cx="26.5" cy="30" rx="4.5" ry="2.6" transform="rotate(-24 26.5 30)" fill="#ffffff" opacity=".72"/><circle cx="27" cy="36" r="2.2" fill="${an.deep}"/><circle cx="37" cy="36" r="2.2" fill="${an.deep}"/><circle cx="26.3" cy="35.2" r=".8" fill="#ffffff"/><circle cx="36.3" cy="35.2" r=".8" fill="#ffffff"/><ellipse cx="23.5" cy="39.5" rx="2.4" ry="1.3" fill="${an.blush}" opacity=".75"/><ellipse cx="40.5" cy="39.5" rx="2.4" ry="1.3" fill="${an.blush}" opacity=".75"/>` +
          `<circle cx="13" cy="43" r="4.2" fill="${an.mint}" stroke="${xe}" stroke-width="1.2"/><circle cx="51" cy="43" r="4.2" fill="${an.ice}" stroke="${xe}" stroke-width="1.2"/>` +
          We("gm", 49, 17, 10) +
          `<circle cx="49" cy="17" r="4.8" fill="${an.gold}" stroke="${xe}" stroke-width="1.2"/><path d="${hn(49, 17, 5.5, 0.16)}" fill="#ffffff"/>`,
      ),
    s1: () =>
      dn(
        Rs("xingli"),
        je("g", an.ice, 1) +
          fn("nd", 8, 56, 56, 8, [
            [0, an.mint],
            [0.35, an.frost],
            [1, "#ffffff"],
          ]),
        `<g transform="rotate(-45 32 32)">` +
          `<path d="M34 21Q36 14 43 15Q47 10 54 14Q60 14 59 21Q61 25 56 26H37Q33 26 34 21Z" fill="${an.frost}" fill-opacity=".38" stroke="${an.glow}" stroke-width="1.2" stroke-linejoin="round"/><path d="M32 43Q34 50 41 49Q45 54 52 50Q58 50 57 43Q59 39 54 38H35Q31 38 32 43Z" fill="${an.frost}" fill-opacity=".38" stroke="${an.glow}" stroke-width="1.2" stroke-linejoin="round"/>` +
          `<path d="M12 32H64" stroke="${an.ice}" stroke-width="9" stroke-linecap="round" opacity=".28"/><path d="M29 24Q34 32 29 40M39 26Q43 32 39 38" fill="none" stroke="${an.frost}" stroke-width="1.6" stroke-linecap="round" opacity=".88"/>` +
          We("g", 52, 32, 13) +
          `<path d="M4 32H58" stroke="${xe}" stroke-width="5.2" stroke-linecap="round"/><path d="M5 32L51 29.4L63 32L51 34.6Z" fill="url(#@nd)" stroke="${xe}" stroke-width="1.1" stroke-linejoin="round"/><circle cx="11" cy="32" r="3.4" fill="${an.mint}" stroke="${xe}" stroke-width="1.2"/><circle cx="11" cy="32" r="1.4" fill="${an.deep}"/><path d="M16 32H55" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round"/><path d="${hn(56, 32, 5.2, 0.14)}" fill="#ffffff"/></g>`,
      ),
    s2: () => {
      const leaf = (ang) => {
        const [x, y] = Wo(32, 32, 22, ang);
        return `<g transform="translate(${x} ${y}) rotate(${ang + 130})"><path d="M0 -6Q5 -1 0 6Q-5 -1 0 -6Z" fill="${an.mint}" stroke="${xe}" stroke-width="1.1" stroke-linejoin="round"/><path d="M0 -4V4" stroke="#ffffff" stroke-width=".9" stroke-linecap="round"/></g>`;
      };
      return dn(
        Rs("xingli"),
        je("g", an.ice, 1) +
          Vo("sp", 32, 32, 26, [
            [0.15, "#ffffff"],
            [0.55, an.ice],
            [1, an.mint, 0.65],
          ]),
        `<circle cx="32" cy="32" r="25.5" fill="none" stroke="${an.glow}" stroke-width="1.4" stroke-dasharray="3 3.5" opacity=".78"/><path d="${v4(32, 32, 23, 6.5, 200, 1.25)}" fill="none" stroke="url(#@sp)" stroke-width="3" stroke-linecap="round"/><path d="${v4(32, 32, 23, 6.5, 20, 1.25)}" fill="none" stroke="url(#@sp)" stroke-width="3" stroke-linecap="round"/>` +
          [40, 130, 220, 310].map(leaf).join("") +
          We("g", 32, 32, 14) +
          R2(32, 32, 6.2),
      );
    },
    ult: () => {
      const drops = [
        [15, 29, 0.88],
        [26, 22, 0.95],
        [38, 24, 1.05],
        [49, 30, 0.88],
        [22, 42, 0.85],
        [42, 41, 0.9],
      ];
      return dn(
        Rs("xingli", !0),
        je("g", an.ice, 0.95) + je("gm", an.mint, 0.85),
        We("g", 32, 16, 18) +
          R2(32, 14, 7.2) +
          `<ellipse cx="32" cy="52" rx="25" ry="7.2" fill="url(#@gm)"/><ellipse cx="32" cy="52" rx="24.5" ry="6.8" fill="none" stroke="${an.ice}" stroke-width="1.9"/><ellipse cx="32" cy="52" rx="15" ry="3.8" fill="none" stroke="${an.mint}" stroke-width="1.3" stroke-dasharray="4 3"/>` +
          drops
            .map(
              ([x, y, sc]) =>
                `<g transform="translate(${x} ${y}) scale(${sc})"><path d="M0 -9L2.2 0L0 9L-2.2 0Z" fill="#ffffff" stroke="${an.deep}" stroke-width=".9"/><path d="M0 -3Q4.5 -5 5 -1Q3 2 0 1Z" fill="${an.mint}" stroke="${xe}" stroke-width=".75"/></g>`,
            )
            .join("") +
          `<path d="${hn(32, 52, 6, 0.16)}" fill="#ffffff"/>`,
      );
    },
  },
  Ge = {
    cyan: "#5ce1ff",
    cyanD: "#166882",
    ink: "#0c1829",
    white: "#ffffff",
    shade: "#cde3f5",
    mint: "#9df5d2",
    gold: "#ffd86b",
  };

function b4(n, fill = "url(#@cu)") {
  // 转转光标经典 3D 白色鼠标箭头
  return `<g transform="${n}"><path d="M0 0L0 26L6.8 19.6L12 30.2L16.4 28L11.2 17.6L20 17.4Z" fill="${fill}" stroke="${xe}" stroke-width="1.7" stroke-linejoin="round"/><path d="M2 3.6L2 21.4L6.8 17L12 27.6L14.2 26.5L9.2 16L16.4 15.8Z" fill="none" stroke="#ffffff" stroke-width=".9" opacity=".82"/></g>`;
}

const WB = `<path d="M0 -11V-5" stroke="${Ge.cyan}" stroke-width="1.3" stroke-linecap="round" opacity=".68"/><path d="M0 -4L-4.2 5.5L-1 4.2L0.6 9.5L2.8 8.4L1.1 3.4L4.8 3.2Z" fill="#ffffff" stroke="${xe}" stroke-width="1.1" stroke-linejoin="round"/>`;

const jB = {
    passive: () => {
      let bars = "";
      for (let t = 0; t < 5; t++) {
        const e = 13 + t * 8.2,
          h = 5.5 + t * 2.2;
        bars += `<rect x="${e}" y="${57 - h}" width="4.8" height="${h}" rx="1.6" fill="${t === 4 ? Ge.gold : Ge.cyan}" stroke="${xe}" stroke-width="1.1"/>`;
      }
      return dn(
        Rs("fengling"),
        je("g", Ge.cyan, 0.95) +
          je("gg", Ge.gold, 0.9) +
          fn("cu", 0, 0, 20, 30, [
            [0, "#ffffff"],
            [0.68, "#eaf5ff"],
            [1, Ge.shade],
          ]),
        We("g", 26, 20, 20) +
          `<path d="${wl(26, 14, 11, 205, 345)}" fill="none" stroke="${Ge.mint}" stroke-width="2.1" stroke-linecap="round"/><path d="${wl(26, 14, 17.5, 210, 340)}" fill="none" stroke="${Ge.cyan}" stroke-width="1.6" stroke-linecap="round" opacity=".78"/>` +
          b4("translate(26 14) scale(1.06)") +
          We("gg", 47.5, 39, 10) +
          `<path d="${hn(26, 14, 4.8, 0.14)}" fill="#ffffff"/>` +
          bars,
      );
    },
    s1: () =>
      dn(
        Rs("fengling"),
        je("g", Ge.cyan, 1) +
          fn("cu", 0, 0, 20, 30, [
            [0, "#ffffff"],
            [0.7, "#eaf5ff"],
            [1, Ge.shade],
          ]) +
          fn("bm", 6, 56, 54, 12, [
            [0, Ge.cyan, 0.15],
            [0.5, Ge.mint, 0.85],
            [1, "#ffffff", 1],
          ]),
        `<path d="M8 54L46 18" stroke="${Ge.cyan}" stroke-width="9" stroke-linecap="round" opacity=".26"/><path d="M8 54L46 18" stroke="url(#@bm)" stroke-width="3.6" stroke-linecap="round"/>` +
          `<g transform="translate(42 26) rotate(12)"><rect x="-11" y="-15" width="22" height="30" rx="3" fill="${Ge.cyanD}" fill-opacity=".65" stroke="${Ge.cyan}" stroke-width="1.5"/><path d="M-11 -9H11" stroke="${Ge.cyan}" stroke-width="1.3"/><path d="M-4 -4L5 4M4 -5L-3 6" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round"/></g>` +
          We("g", 44, 20, 15) +
          b4("translate(53 11) rotate(134) scale(1.06)") +
          `<path d="M35 12L31 7L38 9ZM52 29L58 31L53 35ZM27 25L21 24L25 29Z" fill="${Ge.mint}" stroke="${xe}" stroke-width=".85" stroke-linejoin="round"/><path d="${hn(44, 20, 5.8, 0.14)}" fill="#ffffff"/>`,
      ),
    s2: () =>
      dn(
        Rs("fengling"),
        je("g", Ge.mint, 0.95) +
          je("gg", Ge.gold, 1) +
          fn("cu", 0, 0, 20, 30, [
            [0, "#ffffff"],
            [0.7, "#eaf5ff"],
            [1, Ge.shade],
          ]),
        `<path d="M9 50Q27 32 51 48" fill="none" stroke="${Ge.gold}" stroke-width="2.1" stroke-linecap="round" stroke-dasharray="3.5 3.5"/><rect x="7" y="47.5" width="4.8" height="4.8" rx=".8" fill="${Ge.cyan}" stroke="${xe}" stroke-width="1"/><rect x="49" y="46" width="4.8" height="4.8" rx=".8" fill="${Ge.gold}" stroke="${xe}" stroke-width="1"/>` +
          `<g opacity=".34">` +
          b4("translate(13 24) rotate(28) scale(.78)", Ge.cyan) +
          `</g><g opacity=".6">` +
          b4("translate(24 17) rotate(22) scale(.88)", Ge.mint) +
          `</g>` +
          We("g", 39, 17, 17) +
          b4("translate(37 12) rotate(16) scale(1.02)") +
          We("gg", 37, 12, 10) +
          `<path d="${hn(37, 12, 6.2, 0.14)}" fill="#fff6d2"/>`,
      ),
    ult: () => {
      const rain = [
        [16, 22, 0.88],
        [27, 14, 0.96],
        [39, 20, 1.06],
        [50, 15, 0.88],
        [22, 36, 0.92],
        [45, 35, 0.96],
        [33, 41, 0.84],
      ];
      return dn(
        Rs("fengling", !0),
        je("g", Ge.cyan, 0.85),
        `<polygon points="10,48 54,48 59,57 5,57" fill="${Ge.cyan}" fill-opacity=".2" stroke="${Ge.cyan}" stroke-width="1.8" stroke-dasharray="4.5 2.5" stroke-linejoin="round"/><rect x="8.2" y="46.2" width="3.6" height="3.6" fill="#ffffff" stroke="${xe}" stroke-width=".9"/><rect x="52.2" y="46.2" width="3.6" height="3.6" fill="#ffffff" stroke="${xe}" stroke-width=".9"/><rect x="3.8" y="55" width="3.6" height="3.6" fill="#ffffff" stroke="${xe}" stroke-width=".9"/><rect x="56.6" y="55" width="3.6" height="3.6" fill="#ffffff" stroke="${xe}" stroke-width=".9"/>` +
          We("g", 32, 52, 20) +
          rain.map(([x, y, s]) => `<g transform="translate(${x} ${y}) rotate(12) scale(${s})">${WB}</g>`).join("") +
          `<ellipse cx="23" cy="52.5" rx="5.5" ry="1.6" fill="none" stroke="#ffffff" stroke-width="1.1" opacity=".8"/><ellipse cx="42" cy="53" rx="6" ry="1.7" fill="none" stroke="${Ge.mint}" stroke-width="1.1" opacity=".85"/>`,
      );
    },
  },
  Cn = {
    ink: "#120d1d",
    dark: "#1f1833",
    mid: "#58429e",
    accent: "#b48cff",
    glow: "#a886ff",
    steel: "#edf4ff",
    scarf: "#e63956",
    scarfL: "#ff6b84",
    eye: "#ffe169",
    boxL: "#e4b87c",
    box: "#c79353",
    boxD: "#7d5324",
    hp: "#f0504a",
  },
  $p = fn("dg", 0, -4, 0, 4, [
    [0, "#ffffff"],
    [0.5, Cn.steel],
    [0.5, "#b8c7eb"],
    [1, "#7d8cc7"],
  ]);

function Gp(n, t = !0) {
  const e = t
    ? `<path d="M-2.5 -1.8H-11.5V1.8H-2.5Z" fill="${Cn.dark}" stroke="${xe}" stroke-width="1"/><path d="M-5 -1.8V1.8M-8 -1.8V1.8" stroke="${Cn.scarf}" stroke-width="1"/><path d="M-.4 -5.8Q-2.2 0 -.4 5.8L-2.8 5.8Q-4.6 0 -2.8 -5.8Z" fill="${Cn.accent}" stroke="${xe}" stroke-width="1" stroke-linejoin="round"/>`
    : "";
  return (
    `<g transform="${n}"><path d="M21 0Q9.5 -4.8 -.5 -3.4V3.4Q9.5 4.8 21 0Z" fill="url(#@dg)" stroke="${xe}" stroke-width="1.2" stroke-linejoin="round"/><path d="M1 0H19" stroke="#ffffff" stroke-width=".85" stroke-linecap="round" opacity=".9"/>` +
    e +
    "</g>"
  );
}

const qB = {
    passive: () =>
      dn(
        Rs("yeque"),
        je("g", Cn.glow, 0.95) +
          je("gr", Cn.scarf, 0.95) +
          $p +
          fn("hp", 0, 45, 0, 54, [
            [0, "#ffb5ad"],
            [0.4, Cn.hp],
            [1, "#9c1b29"],
          ]),
        We("g", 32, 23, 22) +
          `<path d="M18 33L16 14L25 20Q32 18 39 20L48 14L46 33Q39 39 32 39Q25 39 18 33Z" fill="${Cn.ink}" stroke="${Cn.accent}" stroke-width="1.3" stroke-linejoin="round"/><circle cx="25.5" cy="28" r="5" fill="#171226" stroke="#ffffff" stroke-width="1.4"/><circle cx="38.5" cy="28" r="5" fill="#171226" stroke="#ffffff" stroke-width="1.4"/><path d="M30.5 28H33.5" stroke="#ffffff" stroke-width="1.4"/><ellipse cx="25.5" cy="28" rx="1.3" ry="3.2" fill="${Cn.eye}"/><ellipse cx="38.5" cy="28" rx="1.3" ry="3.2" fill="${Cn.eye}"/><path d="M19 36Q32 41 45 36L49 41Q32 45 15 41Z" fill="${Cn.scarf}" stroke="${xe}" stroke-width="1.1" stroke-linejoin="round"/>` +
          We("gr", 18, 50, 12) +
          `<rect x="8.5" y="45" width="47" height="9.6" rx="3" fill="#090611" stroke="${xe}" stroke-width="1.4"/><rect x="10.2" y="46.7" width="14.5" height="6.2" rx="1.6" fill="url(#@hp)"/><path d="M27.5 45.8V53.8" stroke="#ffffff" stroke-width="1.1" stroke-dasharray="1.6 1.4" opacity=".75"/>` +
          Gp("translate(44 37) rotate(138) scale(.92)") +
          `<path d="M15 56L41 37" stroke="${Cn.scarfL}" stroke-width="2.2" stroke-linecap="round"/><path d="${hn(27, 47.5, 5, 0.14)}" fill="#ffffff"/>`,
      ),
    s1: () =>
      dn(
        Rs("yeque"),
        je("g", Cn.glow, 1) + je("gr", Cn.scarf, 0.85) + $p,
        `<path d="M5 55Q14 44 26 40Q37 36 44 24L49 29Q40 44 25 51Q13 57 5 55Z" fill="${Cn.ink}" stroke="${Cn.accent}" stroke-width="1.2" stroke-linejoin="round"/><path d="M8 52Q22 46 37 34" fill="none" stroke="${Cn.scarf}" stroke-width="2.8" stroke-linecap="round"/><path d="M10 38L16 32L20 35L25 28" fill="none" stroke="${Cn.accent}" stroke-width="1.4" stroke-linecap="round" opacity=".75"/>` +
          `<circle cx="24" cy="41.5" r="1.6" fill="${Cn.eye}"/><circle cx="29.5" cy="39" r="1.6" fill="${Cn.eye}"/>` +
          We("g", 49, 17, 15) +
          `<path d="M31 14Q46 13 57 25M28 21Q42 20 52 31M36 9Q48 10 58 19" fill="none" stroke="${Cn.scarfL}" stroke-width="2" stroke-linecap="round" opacity=".88"/>` +
          Gp("translate(41 25) rotate(-42) scale(1.04)", !1) +
          `<path d="${hn(55, 13, 5.8, 0.14)}" fill="#ffffff"/>`,
      ),
    s2: () => {
      const fan = (ang, dist, sc) => {
        const [i, a] = Wo(10, 54, dist, ang),
          [o, r] = Wo(10, 54, dist - 14, ang - 6.5),
          [l, c] = Wo(10, 54, dist - 14, ang + 6.5);
        return (
          `<path d="M10 54L${o} ${r}L${l} ${c}Z" fill="url(#@tr)"/>` +
          Gp(`translate(${i} ${a}) rotate(${ang}) scale(${sc})`)
        );
      };
      return dn(
        Rs("yeque"),
        je("g", Cn.glow, 0.95) +
          $p +
          Vo("tr", 10, 54, 38, [
            [0, Cn.scarfL, 0.85],
            [0.45, Cn.accent, 0.55],
            [1, Cn.accent, 0],
          ]),
        We("g", 36, 28, 25) +
          `<path d="${wl(10, 54, 34, 286, 350)}" fill="none" stroke="${Cn.accent}" stroke-width="1.6" stroke-dasharray="4 3" opacity=".75"/>` +
          fan(-70, 32, 0.82) +
          fan(-16, 32, 0.82) +
          fan(-43, 37, 0.96) +
          `<circle cx="10.5" cy="53.5" r="5.2" fill="${Cn.ink}" stroke="${Cn.scarf}" stroke-width="1.6"/><circle cx="9.5" cy="51.5" r="1.4" fill="${Cn.scarfL}"/><circle cx="12.8" cy="52.5" r="1.4" fill="${Cn.scarfL}"/>`,
      );
    },
    ult: () =>
      dn(
        Rs("yeque", !0),
        je("g", Cn.glow, 0.95) +
          je("gr", Cn.scarf, 0.85) +
          $p +
          fn("bx", 12, 26, 52, 58, [
            [0, Cn.boxL],
            [0.55, Cn.box],
            [1, Cn.boxD],
          ]),
        We("g", 32, 24, 22) +
          `<path d="M15 30L49 30L46 56L18 56Z" fill="url(#@bx)" stroke="${xe}" stroke-width="1.6" stroke-linejoin="round"/><path d="M15 30L8 21L26 23L32 30Z" fill="${Cn.boxL}" stroke="${xe}" stroke-width="1.4" stroke-linejoin="round"/><path d="M49 30L56 21L38 23L32 30Z" fill="${Cn.box}" stroke="${xe}" stroke-width="1.4" stroke-linejoin="round"/><path d="M17 30H47L45 38H19Z" fill="${Cn.ink}"/>` +
          `<circle cx="26.5" cy="34" r="3.4" fill="#171226" stroke="#ffffff" stroke-width="1.2"/><circle cx="37.5" cy="34" r="3.4" fill="#171226" stroke="#ffffff" stroke-width="1.2"/><path d="M30 34H34" stroke="#ffffff" stroke-width="1.2"/><ellipse cx="26.5" cy="34" rx="1" ry="2.2" fill="${Cn.eye}"/><ellipse cx="37.5" cy="34" rx="1" ry="2.2" fill="${Cn.eye}"/>` +
          `<path d="M18 39Q29 44 43 38Q52 35 56 41Q49 46 38 45Q26 46 17 42Z" fill="${Cn.scarf}" stroke="${xe}" stroke-width="1.2" stroke-linejoin="round"/><path d="M29 44H35V55H29Z" fill="${Cn.boxL}" opacity=".55"/>` +
          Gp("translate(37 26) rotate(-52) scale(1.06)") +
          `<path d="${hn(49, 10, 5.8, 0.14)}" fill="#ffffff"/>`,
      ),
  },
  mB = {
    passive: () =>
      dn(
        Rs("mushroom"),
        je("g", "#c4a2ff"),
        `<ellipse cx="32" cy="55" rx="17" ry="4.5" fill="none" stroke="#c4b5fd" stroke-width="1.4" opacity=".55"/><path d="M23 53V38Q23 31 32 31Q41 31 41 38V53Q32 57 23 53Z" fill="#f3e7d0" stroke="#070b16" stroke-width="1.6" stroke-linejoin="round"/><path d="M11 35Q13 15 32 15Q51 15 53 35Q42 30 32 30Q22 30 11 35Z" fill="#7c3aed" stroke="#070b16" stroke-width="1.6" stroke-linejoin="round"/><circle cx="24" cy="24" r="2.7" fill="#f7efdd"/><circle cx="38" cy="22" r="2.1" fill="#f7efdd"/><circle cx="27" cy="43" r="1.7" fill="#2b1b3f"/><circle cx="37" cy="43" r="1.7" fill="#2b1b3f"/><path d="M28.5 48Q32 50 35.5 48" fill="none" stroke="#6b1d2a" stroke-width="1.5" stroke-linecap="round"/><path d="M47 44q4.5 2 5.5 6M17 44q-4.5 2-5.5 6" fill="none" stroke="#c4b5fd" stroke-width="1.4" stroke-linecap="round"/>`,
      ),
    s1: () =>
      dn(
        Rs("mushroom", !0),
        je("g", "#c4a2ff", 1),
        `<circle cx="32" cy="32" r="19" fill="#7c3aed" stroke="#070b16" stroke-width="1.8"/><path d="M13 30Q22 21 32 21Q42 21 51 30Q42 26 32 26Q22 26 13 30Z" fill="#a78bfa" opacity=".92"/><circle cx="26" cy="30" r="2.1" fill="#f3e7d0"/><circle cx="38" cy="37" r="1.7" fill="#f3e7d0"/><path d="M52 17q8 7 4 15M56 40q-2 8-9 11M12 47q-6-7-4-15" fill="none" stroke="#c4a2ff" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>`,
      ),
    s2: () =>
      dn(
        Rs("mushroom"),
        je("g", "#c4a2ff"),
        `<path d="M8 41Q10 24 26 24Q42 24 44 41Q34 36 26 36Q18 36 8 41Z" fill="#7c3aed" stroke="#070b16" stroke-width="1.6" stroke-linejoin="round"/><path d="M17 41V51Q17 56 26 56Q35 56 35 51V41" fill="#f3e7d0" stroke="#070b16" stroke-width="1.5" stroke-linejoin="round"/><g fill="#c4b5fd"><circle cx="44" cy="30" r="2.3"/><circle cx="50" cy="25" r="1.6"/><circle cx="50" cy="36" r="1.9"/><circle cx="56" cy="31" r="2.5"/><circle cx="45" cy="43" r="1.5"/><circle cx="52" cy="45" r="2"/></g>`,
      ),
    ult: () =>
      dn(
        Rs("mushroom", !0),
        je("g", "#c4a2ff", 1),
        `<ellipse cx="32" cy="55" rx="19" ry="4.5" fill="none" stroke="#c4b5fd" stroke-width="1.5" stroke-dasharray="5 3"/><path d="M26 21v10M32 21v15M38 21v10" stroke="#c4a2ff" stroke-width="2.1" stroke-linecap="round" opacity=".8"/><path d="M18 20Q19 7 32 7Q45 7 46 20Q39 16 32 16Q25 16 18 20Z" fill="#7c3aed" stroke="#070b16" stroke-width="1.6" stroke-linejoin="round"/><circle cx="27" cy="14" r="2.2" fill="#f7efdd"/><circle cx="38" cy="13" r="1.6" fill="#f7efdd"/><path d="M32 40l-7 8h4v6h6v-6h4z" fill="#f3e7d0" stroke="#070b16" stroke-width="1.4" stroke-linejoin="round"/>`,
      ),
  },
  xB = {
    passive: () =>
      dn(
        Rs("xuesong"),
        je("g", "#7ee8c0") +
          fn("shv", 0, -20, 0, 20, [
            [0, "#eef5f2"],
            [0.55, "#aebbc2"],
            [1, "#4f626a"],
          ]),
        We("g", 36, 30, 22) +
          `<path d="M12 52L54 14A34 34 0 0 1 58 46Z" fill="#7ee8c0" fill-opacity=".22" stroke="#d9a24b" stroke-width="1.6" stroke-dasharray="4 3"/>` +
          `<g transform="translate(31 32) rotate(-40)"><path d="M-24 0H6" stroke="${xe}" stroke-width="5.2" stroke-linecap="round"/><path d="M-24 0H6" stroke="#855a34" stroke-width="2.8" stroke-linecap="round"/><rect x="4" y="-3.2" width="5" height="6.4" rx="1.2" fill="#d9a24b" stroke="${xe}" stroke-width="1"/><path d="M8 -10.5L23 -8.5Q27 0 23 8.5L8 10.5Z" fill="url(#@shv)" stroke="${xe}" stroke-width="1.5" stroke-linejoin="round"/><path d="M11 0H21" stroke="#d9a24b" stroke-width="1.4" stroke-linecap="round"/></g>` +
          `<path d="${hn(49, 17, 4.5, 0.16)}" fill="#fff6d6"/>`,
      ),
    s1: () =>
      dn(
        Rs("xuesong"),
        je("g", "#d9a24b") +
          fn("sd", 0, 36, 0, 58, [
            [0, "#e8c47a"],
            [1, "#6f5328"],
          ]),
        We("g", 32, 42, 22) +
          `<ellipse cx="32" cy="49" rx="22" ry="7.5" fill="#1b140c" stroke="#d9a24b" stroke-width="2"/><ellipse cx="32" cy="49" rx="14" ry="4.2" fill="none" stroke="#8c6d3b" stroke-width="1.3" stroke-dasharray="4 3"/>` +
          `<g fill="url(#@sd)" stroke="${xe}" stroke-width="1"><circle cx="24" cy="24" r="3.4"/><circle cx="34" cy="17" r="4.2"/><circle cx="44" cy="25" r="3.2"/><circle cx="32" cy="28" r="2.6"/><circle cx="19" cy="34" r="2.5"/></g>` +
          `<g transform="translate(42 37) rotate(132)"><path d="M-16 0H6" stroke="${xe}" stroke-width="4.4" stroke-linecap="round"/><path d="M-16 0H6" stroke="#855a34" stroke-width="2.3" stroke-linecap="round"/><path d="M6 -8L19 -6Q22 0 19 6L6 8Z" fill="#c7d4da" stroke="${xe}" stroke-width="1.3" stroke-linejoin="round"/></g>`,
      ),
    s2: () =>
      dn(
        Rs("xuesong"),
        je("g", "#7ee8c0", 0.95),
        We("g", 32, 22, 24) +
          `<ellipse cx="32" cy="54" rx="21" ry="5.5" fill="none" stroke="#7ee8c0" stroke-width="1.8" stroke-dasharray="5 3" opacity=".85"/>` +
          `<path d="M32 54V24" stroke="${xe}" stroke-width="5.2" stroke-linecap="round"/><path d="M32 54V24" stroke="#855a34" stroke-width="2.8" stroke-linecap="round"/><path d="M26 53L32 58L38 53L36 45H28Z" fill="#c7d4da" stroke="${xe}" stroke-width="1.3" stroke-linejoin="round"/>` +
          `<path d="M12 20Q32 6 52 20Q32 34 12 20Z" fill="#17443b" fill-opacity=".85" stroke="#7ee8c0" stroke-width="2" stroke-linejoin="round"/><circle cx="32" cy="20" r="6.2" fill="#7ee8c0" stroke="${xe}" stroke-width="1.2"/><circle cx="32" cy="20" r="2.5" fill="#0d2a25"/>`,
      ),
    ult: () =>
      dn(
        Rs("xuesong", !0),
        je("g", "#ffd27a", 1),
        We("g", 32, 28, 26) +
          `<path d="M12 46Q32 10 54 24" fill="none" stroke="#ffd27a" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="4 3"/><path d="M49 18L57 24.5L47.5 27.5Z" fill="#ffd27a"/>` +
          `<g transform="translate(27 42) rotate(-22)"><path d="M-20 0H8" stroke="${xe}" stroke-width="5.2" stroke-linecap="round"/><path d="M-20 0H8" stroke="#855a34" stroke-width="2.8" stroke-linecap="round"/><path d="M7 -10L24 -7.5Q28 0 24 7.5L7 10Z" fill="#dce6ea" stroke="${xe}" stroke-width="1.5" stroke-linejoin="round"/></g>` +
          `<circle cx="40" cy="22" r="5.5" fill="#ff9f68" stroke="${xe}" stroke-width="1.4"/><path d="M33 32Q40 27 47 32" fill="none" stroke="#ff9f68" stroke-width="3.2" stroke-linecap="round"/>` +
          `<path d="${hn(40, 14, 4, 0.16)}" fill="#fff6d6"/>`,
      ),
  },
  stB = {
    passive: () =>
      dn(
        Rs("stone"),
        je("g", "#ffcf66"),
        We("g", 32, 32, 24) +
          `<path d="M14 38Q14 14 32 14Q50 14 50 38Z" fill="#e8b93c" stroke="${xe}" stroke-width="2" stroke-linejoin="round"/>` +
          `<path d="M29 14H35V35H29Z" fill="#ffd977" stroke="${xe}" stroke-width="1.2"/>` +
          `<path d="M10 38H54Q55 43 49 44H15Q9 43 10 38Z" fill="#c79524" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<path d="${hn(44, 22, 4.5, 0.16)}" fill="#fff8d6"/>`,
      ),
    s1: () =>
      dn(
        Rs("stone"),
        je("g", "#e8b93c"),
        We("g", 32, 34, 24) +
          `<ellipse cx="32" cy="50" rx="20" ry="6" fill="none" stroke="#ffcf66" stroke-width="1.8" stroke-dasharray="4 3"/>` +
          `<path d="M16 32H48" stroke="${xe}" stroke-width="6.5" stroke-linecap="round"/><path d="M16 32H48" stroke="#c8c2b8" stroke-width="3.2" stroke-linecap="round"/>` +
          `<rect x="11" y="21" width="8" height="22" rx="2.5" fill="#7c776e" stroke="${xe}" stroke-width="1.6"/>` +
          `<rect x="45" y="21" width="8" height="22" rx="2.5" fill="#7c776e" stroke="${xe}" stroke-width="1.6"/>` +
          `<path d="M32 11L37 19H34V25H30V19H27Z" fill="#ffcf66" stroke="${xe}" stroke-width="1.2" stroke-linejoin="round"/>`,
      ),
    s2: () =>
      dn(
        Rs("stone"),
        je("g", "#ffcf66"),
        We("g", 32, 30, 24) +
          `<path d="M12 46Q30 12 52 24" fill="none" stroke="#ffcf66" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="4 3"/><path d="M47 18L55 24.5L46 27.5Z" fill="#ffcf66"/>` +
          `<circle cx="24" cy="36" r="11" fill="#8b857a" stroke="${xe}" stroke-width="1.8"/>` +
          `<path d="M19 33L29 39M29 33L19 39" stroke="#e8b93c" stroke-width="2.2" stroke-linecap="round"/>` +
          `<circle cx="44" cy="34" r="6.5" fill="#d97757" stroke="${xe}" stroke-width="1.5"/>`,
      ),
    ult: () =>
      dn(
        Rs("stone", !0),
        je("g", "#ffcf66", 1),
        We("g", 32, 30, 26) +
          `<ellipse cx="32" cy="51" rx="22" ry="6.5" fill="#2d2722" stroke="#ffcf66" stroke-width="2"/>` +
          `<path d="M22 14Q32 6 42 14L46 32Q32 41 18 32Z" fill="#8e887d" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<path d="M24 14Q32 9 40 14L38 19H26Z" fill="#e8b93c" stroke="${xe}" stroke-width="1.2"/>` +
          `<path d="M32 37V48M25 43L32 50L39 43" fill="none" stroke="#ffcf66" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
      ),
  },
  scB = {
    passive: () =>
      dn(
        Rs("scallion"),
        je("g", "#6bff78"),
        We("g", 32, 32, 24) +
          `<path d="M16 44Q24 22 46 14Q34 26 42 30Q30 34 38 42Q24 40 16 44Z" fill="#6bff78" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<path d="M12 49H44M16 54H38" stroke="#eef7e6" stroke-width="2.4" stroke-linecap="round"/>`,
      ),
    s1: () =>
      dn(
        Rs("scallion"),
        je("g", "#a6f052"),
        We("g", 32, 32, 24) +
          `<path d="M12 48L44 16L52 24L20 52Z" fill="#2ea843" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<path d="M18 42L44 16" stroke="#c8ff8c" stroke-width="3" stroke-linecap="round"/>` +
          `<path d="M40 34L52 46M52 34L40 46" stroke="#ffcf66" stroke-width="2.4" stroke-linecap="round"/>`,
      ),
    s2: () =>
      dn(
        Rs("scallion"),
        je("g", "#6bff78"),
        We("g", 32, 32, 25) +
          `<circle cx="32" cy="32" r="18" fill="none" stroke="#a6f052" stroke-width="2.2" stroke-dasharray="5 3"/>` +
          `<path d="M32 10V54M10 32H54" stroke="#6bff78" stroke-width="2.2" stroke-linecap="round"/>` +
          `<path d="M32 18L39 32L32 46L25 32Z" fill="#eef7e6" stroke="${xe}" stroke-width="1.6" stroke-linejoin="round"/>`,
      ),
    ult: () =>
      dn(
        Rs("scallion", !0),
        je("g", "#6bff78", 1),
        We("g", 32, 32, 26) +
          `<path d="M10 38L54 18V38L10 46Z" fill="#2ea843" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<path d="M12 41L54 25V32L12 43Z" fill="#dcff9e"/>` +
          `<circle cx="15" cy="41" r="7" fill="#eef7e6" stroke="#2ea843" stroke-width="2"/>`,
      ),
  },
  pbB = {
    passive: () =>
      dn(
        Rs("paperboy"),
        je("g", "#c9f7ff"),
        We("g", 32, 32, 24) +
          `<circle cx="32" cy="18" r="8" fill="#eef6fc" stroke="${xe}" stroke-width="1.8"/>` +
          `<path d="M18 52L24 28H40L46 52H36L32 41L28 52Z" fill="#dceaf5" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<path d="M29 20H35" stroke="#e84a5f" stroke-width="2.2" stroke-linecap="round"/>` +
          `<path d="M22 36L42 28M24 44L40 38" stroke="#e84a5f" stroke-width="1.6" stroke-dasharray="3 2"/>`,
      ),
    s1: () =>
      dn(
        Rs("paperboy"),
        je("g", "#e84a5f"),
        We("g", 32, 32, 24) +
          `<path d="M12 46L36 26L48 14L52 28L38 34L16 50Z" fill="#f0c85c" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<ellipse cx="48" cy="21" rx="4.5" ry="9" transform="rotate(-32 48 21)" fill="#e84a5f" stroke="${xe}" stroke-width="1.6"/>` +
          `<path d="M18 18Q28 12 36 16M14 26Q22 22 28 24" fill="none" stroke="#c9f7ff" stroke-width="2.2" stroke-linecap="round"/>`,
      ),
    s2: () =>
      dn(
        Rs("paperboy"),
        je("g", "#c9f7ff"),
        We("g", 32, 32, 24) +
          `<path d="M10 38L30 28L22 14L40 24L54 16L42 36L48 50L30 38Z" fill="#f5fbff" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<path d="M30 28L42 36M22 14L30 38" stroke="#8fb8d6" stroke-width="1.4"/>` +
          `<circle cx="48" cy="20" r="2.2" fill="#e84a5f"/>`,
      ),
    ult: () =>
      dn(
        Rs("paperboy", !0),
        je("g", "#e84a5f", 1),
        We("g", 32, 32, 25) +
          `<circle cx="18" cy="38" r="8" fill="#dceaf5" stroke="${xe}" stroke-width="1.8"/>` +
          `<circle cx="46" cy="26" r="8" fill="#c9f7ff" stroke="${xe}" stroke-width="1.8"/>` +
          `<path d="M25 35Q32 24 39 29" fill="none" stroke="#e84a5f" stroke-width="3.2" stroke-linecap="round"/>` +
          `<circle cx="46" cy="26" r="2.6" fill="#e84a5f"/>`,
      ),
  },
  mgB = {
    passive: () =>
      dn(
        Rs("maggot"),
        je("g", "#b8e04b"),
        We("g", 32, 32, 24) +
          `<path d="M16 48C16 38 48 38 48 48Z" fill="#7a5226" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<path d="M21 39C21 31 43 31 43 39Z" fill="#946430" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<path d="M27 31C27 25 37 25 37 31Z" fill="#f5c842" stroke="${xe}" stroke-width="1.6" stroke-linejoin="round"/>` +
          `<path d="M24 20Q28 14 24 10M34 18Q38 12 34 8M42 22Q46 16 42 12" fill="none" stroke="#b8e04b" stroke-width="2.2" stroke-linecap="round"/>`,
      ),
    s1: () =>
      dn(
        Rs("maggot"),
        je("g", "#b8e04b"),
        We("g", 32, 32, 24) +
          `<path d="M10 34L48 16L52 48Z" fill="#7a5226" fill-opacity="0.72" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<circle cx="30" cy="32" r="4" fill="#b8e04b" stroke="${xe}" stroke-width="1.4"/>` +
          `<circle cx="42" cy="24" r="3.5" fill="#946430" stroke="${xe}" stroke-width="1.4"/>` +
          `<circle cx="44" cy="39" r="4.2" fill="#f5c842" stroke="${xe}" stroke-width="1.4"/>`,
      ),
    s2: () =>
      dn(
        Rs("maggot"),
        je("g", "#f5c842"),
        We("g", 32, 32, 24) +
          `<circle cx="32" cy="32" r="18" fill="none" stroke="#f5c842" stroke-width="2.6" stroke-dasharray="6 4"/>` +
          `<circle cx="32" cy="32" r="10" fill="#f5c842" stroke="${xe}" stroke-width="1.8"/>` +
          `<path d="M12 18L24 26M52 18L40 26M12 46L24 38M52 46L40 38" stroke="#b8e04b" stroke-width="2.4" stroke-linecap="round"/>`,
      ),
    ult: () =>
      dn(
        Rs("maggot", !0),
        je("g", "#f5c842", 1),
        We("g", 32, 32, 25) +
          `<path d="M12 46Q26 10 46 26" fill="none" stroke="#b8e04b" stroke-width="3" stroke-linecap="round"/>` +
          `<circle cx="46" cy="30" r="10" fill="#7a5226" stroke="${xe}" stroke-width="1.8"/>` +
          `<path d="M40 30C40 24 52 24 52 30Z" fill="#f5c842"/>` +
          `<path d="M36 46H54" stroke="#f5c842" stroke-width="2.8" stroke-linecap="round"/>`,
      ),
  },
  hmB = {
    passive: () =>
      dn(
        Rs("horseman"),
        je("g", "#ffae3d"),
        We("g", 32, 32, 24) +
          `<path d="M10 40H26M14 31H30M10 22H24" stroke="#ffe08a" stroke-width="2.8" stroke-linecap="round"/>` +
          `<path d="M26 24L48 20L52 36L36 46L24 38Z" fill="#c46c2d" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<path d="M42 20L54 28L46 38" fill="none" stroke="#ffe08a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
      ),
    s1: () =>
      dn(
        Rs("horseman"),
        je("g", "#ffae3d"),
        We("g", 32, 32, 24) +
          `<path d="M14 44L34 26L46 30L30 48Z" fill="#c46c2d" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<path d="M36 24L48 16L52 26L42 32Z" fill="#4f2a14" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<path d="M44 12L54 10M50 20L58 18M48 30L56 34" stroke="#ffe08a" stroke-width="2.6" stroke-linecap="round"/>`,
      ),
    s2: () =>
      dn(
        Rs("horseman"),
        je("g", "#ffe08a"),
        We("g", 32, 32, 24) +
          `<circle cx="32" cy="32" r="9" fill="#c46c2d" stroke="${xe}" stroke-width="1.8"/>` +
          `<circle cx="32" cy="32" r="16" fill="none" stroke="#ffae3d" stroke-width="2.6" stroke-dasharray="6 4"/>` +
          `<circle cx="32" cy="32" r="23" fill="none" stroke="#ffe08a" stroke-width="2" stroke-dasharray="5 5" opacity=".85"/>`,
      ),
    ult: () =>
      dn(
        Rs("horseman", !0),
        je("g", "#ffae3d", 1),
        We("g", 32, 32, 25) +
          `<path d="M12 46L26 20L36 32L52 14" fill="none" stroke="#ffe08a" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="M42 14H52V24" fill="none" stroke="#ffe08a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="M14 48H50" stroke="#ffae3d" stroke-width="2.8" stroke-linecap="round"/>`,
      ),
  },
  cwB = {
    passive: () =>
      dn(
        Rs("cow"),
        je("g", "#ff9b38"),
        We("g", 32, 32, 24) +
          `<rect x="24" y="34" width="16" height="16" rx="2" fill="#4d2712" stroke="${xe}" stroke-width="1.8"/>` +
          `<path d="M12 46L26 18L44 26L52 44" fill="none" stroke="#ffdf78" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<ellipse cx="52" cy="46" rx="6" ry="3.5" fill="#b85c28" stroke="${xe}" stroke-width="1.6"/>`,
      ),
    s1: () =>
      dn(
        Rs("cow"),
        je("g", "#ff9b38"),
        We("g", 32, 32, 24) +
          `<path d="M18 22H46" stroke="#ffdf78" stroke-width="3.6" stroke-linecap="round"/>` +
          `<rect x="12" y="16" width="6" height="12" rx="2" fill="#b85c28" stroke="${xe}" stroke-width="1.6"/>` +
          `<rect x="46" y="16" width="6" height="12" rx="2" fill="#b85c28" stroke="${xe}" stroke-width="1.6"/>` +
          `<path d="M24 28L18 42L24 50M40 28L46 42L40 50" fill="none" stroke="#ffdf78" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`,
      ),
    s2: () =>
      dn(
        Rs("cow"),
        je("g", "#ffdf78"),
        We("g", 32, 32, 24) +
          `<path d="M10 38L36 26L46 32L20 46Z" fill="#b85c28" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<path d="M38 22L54 18L56 32L44 36Z" fill="#4d2712" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<path d="M10 24H24M14 18H28" stroke="#ffdf78" stroke-width="2.6" stroke-linecap="round"/>`,
      ),
    ult: () =>
      dn(
        Rs("cow", !0),
        je("g", "#ff9b38", 1),
        We("g", 32, 32, 25) +
          `<path d="M26 12H38V34L44 40H20L26 34Z" fill="#b85c28" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<path d="M10 46L22 42L32 50L42 42L54 46" fill="none" stroke="#ffdf78" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="M16 52H48" stroke="#ff9b38" stroke-width="2.6" stroke-linecap="round"/>`,
      ),
  },
  mkB = {
    passive: () =>
      dn(
        Rs("monkey"),
        je("g", "#ffe042"),
        We("g", 32, 32, 24) +
          `<path d="M32 16C26 24 18 32 14 44C21 43 26 39 30 34C32 41 37 47 46 48C42 38 38 30 35 22C42 26 48 31 52 38C50 28 43 20 35 16Z" fill="#ffe042" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<rect x="29" y="12" width="6" height="6" rx="2" fill="#5c3614" stroke="${xe}" stroke-width="1.4"/>`,
      ),
    s1: () =>
      dn(
        Rs("monkey"),
        je("g", "#ffe042"),
        We("g", 32, 32, 24) +
          `<path d="M12 46Q22 24 38 22" fill="none" stroke="#ffae24" stroke-width="2.6" stroke-dasharray="4 3" stroke-linecap="round"/>` +
          `<path d="M38 14C34 22 28 28 24 36C31 35 35 32 39 28C41 34 45 39 52 40C49 32 45 25 42 18Z" fill="#ffe042" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<circle cx="48" cy="18" r="3" fill="#fff2a6"/>`,
      ),
    s2: () =>
      dn(
        Rs("monkey"),
        je("g", "#ffae24"),
        We("g", 32, 32, 24) +
          `<rect x="26" y="10" width="12" height="36" rx="4" fill="#b8281c" stroke="${xe}" stroke-width="1.8"/>` +
          `<rect x="24" y="10" width="16" height="7" rx="2" fill="#ffd23f" stroke="${xe}" stroke-width="1.6"/>` +
          `<rect x="24" y="39" width="16" height="7" rx="2" fill="#ffd23f" stroke="${xe}" stroke-width="1.6"/>` +
          `<path d="M12 48L22 44L32 52L42 44L52 48" fill="none" stroke="#ffe042" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
      ),
    ult: () =>
      dn(
        Rs("monkey", !0),
        je("g", "#ffe042", 1),
        We("g", 32, 32, 25) +
          `<path d="M10 46L52 14" stroke="#b8281c" stroke-width="8" stroke-linecap="round"/>` +
          `<path d="M10 46L52 14" stroke="#ffe042" stroke-width="3" stroke-linecap="round"/>` +
          `<path d="M14 26Q32 18 50 32" fill="none" stroke="#fff2a6" stroke-width="3.2" stroke-linecap="round"/>` +
          `<path d="M16 50Q34 38 54 44" fill="none" stroke="#ffae24" stroke-width="2.6" stroke-linecap="round"/>`,
      ),
  },
  slB = {
    passive: () =>
      dn(
        Rs("slime"),
        je("g", "#ffe842"),
        We("g", 32, 32, 24) +
          `<path d="M16 44C14 30 22 18 32 18C42 18 50 30 48 44C42 48 22 48 16 44Z" fill="#ffd92e" stroke="${xe}" stroke-width="1.8"/>` +
          `<path d="M24 26Q28 22 33 24" fill="none" stroke="#fffce0" stroke-width="2.6" stroke-linecap="round"/>` +
          `<path d="M10 30L18 30M13 24L20 27M54 30L46 30M51 24L44 27" stroke="#fff38a" stroke-width="2.4" stroke-linecap="round"/>`,
      ),
    s1: () =>
      dn(
        Rs("slime"),
        je("g", "#ffe842"),
        We("g", 32, 32, 24) +
          `<circle cx="32" cy="34" r="14" fill="#ffd92e" stroke="${xe}" stroke-width="1.8"/>` +
          `<circle cx="32" cy="34" r="6" fill="#ff9e1c" stroke="${xe}" stroke-width="1.4"/>` +
          `<path d="M12 16L22 24M52 16L42 24M12 50L22 42M52 50L42 42" stroke="#fff38a" stroke-width="2.6" stroke-linecap="round"/>`,
      ),
    s2: () =>
      dn(
        Rs("slime"),
        je("g", "#ffc624"),
        We("g", 32, 32, 24) +
          `<path d="M10 46Q22 34 30 30" fill="none" stroke="#fff38a" stroke-width="3.2" stroke-linecap="round"/>` +
          `<path d="M12 36Q22 28 28 26" fill="none" stroke="#ffae24" stroke-width="2.4" stroke-linecap="round"/>` +
          `<circle cx="39" cy="25" r="13" fill="#ffd92e" stroke="${xe}" stroke-width="1.8"/>` +
          `<ellipse cx="35" cy="20" rx="4.5" ry="2.6" transform="rotate(-24 35 20)" fill="#ffffff" opacity=".88"/>`,
      ),
    ult: () =>
      dn(
        Rs("slime", !0),
        je("g", "#ffe842", 1),
        We("g", 32, 32, 25) +
          `<ellipse cx="32" cy="40" rx="23" ry="11" fill="#ffd92e" stroke="${xe}" stroke-width="1.8"/>` +
          `<ellipse cx="32" cy="38" rx="15" ry="6" fill="#fff066" opacity=".85"/>` +
          `<circle cx="20" cy="30" r="3.5" fill="#fff8a8" stroke="${xe}" stroke-width="1.2"/>` +
          `<circle cx="42" cy="27" r="4.2" fill="#fff8a8" stroke="${xe}" stroke-width="1.2"/>` +
          `<circle cx="32" cy="22" r="2.8" fill="#ffffff"/>`,
      ),
  },
  magB = {
    passive: () =>
      dn(
        Rs("magnet"),
        je("g", "#e63946"),
        We("g", 32, 32, 24) +
          `<path d="M18 22V34A14 14 0 0 0 46 34V22H38V34A6 6 0 0 1 26 34V22Z" fill="#e63946" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<rect x="18" y="16" width="8" height="7" fill="#d9e4f5" stroke="${xe}" stroke-width="1.5"/>` +
          `<rect x="38" y="16" width="8" height="7" fill="#3b82f6" stroke="${xe}" stroke-width="1.5"/>` +
          `<path d="M22 10Q32 4 42 10" fill="none" stroke="#ffdc4a" stroke-width="2.4" stroke-linecap="round"/>` +
          `<path d="M25 14Q32 10 39 14" fill="none" stroke="#4cc9f0" stroke-width="2" stroke-linecap="round"/>`,
      ),
    s1: () =>
      dn(
        Rs("magnet"),
        je("g", "#ffdc4a"),
        We("g", 32, 32, 24) +
          `<circle cx="32" cy="32" r="22" fill="none" stroke="#4cc9f0" stroke-width="2.2" stroke-dasharray="6 4" opacity=".85"/>` +
          `<path d="M32 10A22 22 0 1 1 11 38" fill="none" stroke="#ff595e" stroke-width="4.2" stroke-linecap="round"/>` +
          `<line x1="32" y1="32" x2="15" y2="21" stroke="#ffdc4a" stroke-width="4" stroke-linecap="round"/>` +
          `<circle cx="32" cy="32" r="5" fill="#ffdc4a" stroke="${xe}" stroke-width="1.6"/>` +
          `<path d="M10 15L19 19L15 27L7 22Z" fill="#e63946" stroke="${xe}" stroke-width="1.5" stroke-linejoin="round"/>`,
      ),
    s2: () =>
      dn(
        Rs("magnet"),
        je("g", "#4cc9f0"),
        We("g", 32, 32, 24) +
          `<g transform="rotate(-28 22 24)"><rect x="18" y="11" width="8" height="14" rx="3" fill="#e63946" stroke="${xe}" stroke-width="1.5"/><rect x="18" y="25" width="8" height="14" rx="3" fill="#2563eb" stroke="${xe}" stroke-width="1.5"/></g>` +
          `<g transform="rotate(28 42 24)"><rect x="38" y="11" width="8" height="14" rx="3" fill="#e63946" stroke="${xe}" stroke-width="1.5"/><rect x="38" y="25" width="8" height="14" rx="3" fill="#2563eb" stroke="${xe}" stroke-width="1.5"/></g>` +
          `<path d="M22 46Q32 54 42 46" fill="none" stroke="#ffdc4a" stroke-width="2.6" stroke-linecap="round"/>` +
          `<path d="M32 36V52M27 46L32 52L37 46" fill="none" stroke="#4cc9f0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
      ),
    ult: () =>
      dn(
        Rs("magnet", !0),
        je("g", "#4cc9f0", 1),
        We("g", 32, 32, 25) +
          `<path d="M32 8L24 26H31L26 42L42 22H34L39 8Z" fill="#ffdc4a" stroke="${xe}" stroke-width="1.6" stroke-linejoin="round"/>` +
          `<ellipse cx="32" cy="49" rx="19" ry="7" fill="none" stroke="#e63946" stroke-width="2.8"/>` +
          `<ellipse cx="32" cy="49" rx="11" ry="4" fill="none" stroke="#4cc9f0" stroke-width="2"/>` +
          `<path d="M14 26L14 14M10 18L14 14L18 18M50 26L50 14M46 18L50 14L54 18" fill="none" stroke="#4cc9f0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
      ),
  },
  dlB = {
    passive: () =>
      dn(
        Rs("doll"),
        je("g", "#f0a24a"),
        We("g", 32, 32, 24) +
          `<circle cx="32" cy="34" r="14" fill="none" stroke="#ffc95c" stroke-width="5" stroke-dasharray="6 4"/>` +
          `<circle cx="32" cy="34" r="8" fill="#d97b29" stroke="${xe}" stroke-width="1.8"/>` +
          `<circle cx="32" cy="34" r="3" fill="#fff2cc"/>` +
          `<path d="M23 14A5 5 0 1 1 31 19V24H33V19A5 5 0 1 1 41 14" fill="none" stroke="#ffe194" stroke-width="2.6" stroke-linecap="round"/>`,
      ),
    s1: () =>
      dn(
        Rs("doll"),
        je("g", "#ffc95c"),
        We("g", 32, 32, 24) +
          `<circle cx="32" cy="24" r="9.5" fill="#e6a256" stroke="${xe}" stroke-width="1.8"/>` +
          `<rect x="23" y="34" width="18" height="15" rx="4" fill="#c77a32" stroke="${xe}" stroke-width="1.8"/>` +
          `<circle cx="28.5" cy="23.5" r="1.8" fill="${xe}"/><circle cx="35.5" cy="23.5" r="1.8" fill="${xe}"/>` +
          `<path d="M32 14V8M29 8H35" stroke="#5ad8ff" stroke-width="2.4" stroke-linecap="round"/>` +
          `<path d="M46 28L52 24V34L46 30Z" fill="#ffd966" stroke="${xe}" stroke-width="1.4" stroke-linejoin="round"/>`,
      ),
    s2: () =>
      dn(
        Rs("doll"),
        je("g", "#5ad8ff"),
        We("g", 32, 32, 24) +
          `<path d="M32 48V24" stroke="#ffc95c" stroke-width="3.6" stroke-linecap="round"/>` +
          `<circle cx="32" cy="21" r="4.5" fill="#5ad8ff" stroke="${xe}" stroke-width="1.6"/>` +
          `<path d="M21 15A15 15 0 0 1 43 15M15 24A22 22 0 0 1 49 24" fill="none" stroke="#5ad8ff" stroke-width="2.6" stroke-linecap="round"/>` +
          `<path d="M16 44L26 36M48 44L38 36" stroke="#ffc95c" stroke-width="2.6" stroke-linecap="round"/>` +
          `<circle cx="15" cy="46" r="3.5" fill="#e6a256" stroke="${xe}" stroke-width="1.4"/><circle cx="49" cy="46" r="3.5" fill="#e6a256" stroke="${xe}" stroke-width="1.4"/>`,
      ),
    ult: () =>
      dn(
        Rs("doll", !0),
        je("g", "#ff8c2e", 1),
        We("g", 32, 32, 25) +
          `<circle cx="32" cy="23" r="11" fill="#f0a24a" stroke="${xe}" stroke-width="2"/>` +
          `<rect x="19" y="34" width="26" height="17" rx="5" fill="#cc6b24" stroke="${xe}" stroke-width="2"/>` +
          `<path d="M26 22L29 24M38 22L35 24" stroke="${xe}" stroke-width="2" stroke-linecap="round"/>` +
          `<path d="M32 12V6M27 7L32 4L37 7" fill="none" stroke="#ffef7a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="M12 18L18 24M52 18L46 24M10 38L16 36M54 38L48 36" stroke="#ff5e36" stroke-width="2.6" stroke-linecap="round"/>`,
      ),
  },
  skB = {
    passive: () =>
      dn(
        Rs("skeleton"),
        je("g", "#e2e6ee"),
        We("g", 32, 32, 24) +
          `<circle cx="32" cy="18" r="8" fill="#eef2f7" stroke="${xe}" stroke-width="1.8"/>` +
          `<circle cx="29" cy="17.5" r="1.6" fill="${xe}"/><circle cx="35" cy="17.5" r="1.6" fill="${xe}"/>` +
          `<rect x="25" y="29" width="14" height="12" rx="3" fill="#cfd8e6" stroke="${xe}" stroke-width="1.8"/>` +
          `<path d="M13 31L22 33M51 31L42 33M25 45L20 53M39 45L44 53" stroke="#6cf2d6" stroke-width="3.2" stroke-linecap="round"/>`,
      ),
    s1: () =>
      dn(
        Rs("skeleton"),
        je("g", "#ff8e72"),
        We("g", 32, 32, 24) +
          `<path d="M16 44L44 16" stroke="#eef2f7" stroke-width="6" stroke-linecap="round"/>` +
          `<circle cx="15" cy="45" r="4" fill="#eef2f7" stroke="${xe}" stroke-width="1.6"/>` +
          `<circle cx="46" cy="15" r="4.5" fill="#eef2f7" stroke="${xe}" stroke-width="1.6"/>` +
          `<path d="M14 22A22 22 0 0 1 46 28" fill="none" stroke="#ff7a59" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 3"/>`,
      ),
    s1_regrow: () =>
      dn(
        Rs("skeleton"),
        je("g", "#5cf2c8"),
        We("g", 32, 32, 24) +
          `<path d="M18 47L30 33" stroke="#eef2f7" stroke-width="6.5" stroke-linecap="round"/>` +
          `<circle cx="16" cy="48" r="4.2" fill="#eef2f7" stroke="${xe}" stroke-width="1.6"/>` +
          `<path d="M32 31L46 16" stroke="#5cf2c8" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="4 3"/>` +
          `<circle cx="48" cy="14" r="4.2" fill="#5cf2c8" stroke="${xe}" stroke-width="1.5"/>` +
          `<path d="M36 44H48M42 38V50" stroke="#7bffd8" stroke-width="3.6" stroke-linecap="round"/>`,
      ),
    s1_throw: () =>
      dn(
        Rs("skeleton"),
        je("g", "#ff5e36"),
        We("g", 32, 32, 24) +
          `<path d="M13 46Q28 16 49 20" fill="none" stroke="#ff7a59" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="5 3"/>` +
          `<path d="M24 38L48 18" stroke="#eef2f7" stroke-width="6" stroke-linecap="round"/>` +
          `<circle cx="22" cy="40" r="4" fill="#eef2f7" stroke="${xe}" stroke-width="1.6"/>` +
          `<circle cx="50" cy="17" r="4.8" fill="#ffd466" stroke="${xe}" stroke-width="1.6"/>`,
      ),
    s1_fire: () =>
      dn(
        Rs("skeleton"),
        je("g", "#ff7a2e"),
        We("g", 32, 32, 24) +
          `<circle cx="20" cy="34" r="10" fill="#eef2f7" stroke="${xe}" stroke-width="1.8"/>` +
          `<circle cx="22" cy="32" r="2.2" fill="${xe}"/><circle cx="22" cy="32" r="0.9" fill="#ffd466"/>` +
          `<circle cx="38" cy="24" r="4.5" fill="#ff7a2e" stroke="#ffd466" stroke-width="1.6"/>` +
          `<circle cx="48" cy="32" r="5.2" fill="#ff5520" stroke="#ffe07a" stroke-width="1.6"/>` +
          `<circle cx="39" cy="42" r="4" fill="#ff9436" stroke="#ffe07a" stroke-width="1.4"/>` +
          `<path d="M28 33L34 26M29 35L42 32M28 37L35 41" stroke="#ffd466" stroke-width="2.2" stroke-linecap="round"/>`,
      ),
    s2: () =>
      dn(
        Rs("skeleton"),
        je("g", "#6cf2d6"),
        We("g", 32, 32, 24) +
          `<path d="M14 46Q32 10 50 42" fill="none" stroke="#6cf2d6" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="6 4"/>` +
          `<circle cx="50" cy="44" r="6" fill="#eef2f7" stroke="${xe}" stroke-width="1.8"/>` +
          `<path d="M44 44L50 44L50 38" fill="none" stroke="#ffd466" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
      ),
    ult: () =>
      dn(
        Rs("skeleton", !0),
        je("g", "#ffd466", 1),
        We("g", 32, 32, 25) +
          `<circle cx="32" cy="29" r="14" fill="#f5f8fc" stroke="${xe}" stroke-width="2"/>` +
          `<rect x="25" y="40" width="14" height="7" rx="2.5" fill="#dce3ee" stroke="${xe}" stroke-width="1.8"/>` +
          `<circle cx="26.5" cy="28" r="3" fill="${xe}"/><circle cx="37.5" cy="28" r="3" fill="${xe}"/>` +
          `<circle cx="26.5" cy="28" r="1.1" fill="#ffd466"/><circle cx="37.5" cy="28" r="1.1" fill="#ffd466"/>` +
          `<circle cx="32" cy="31" r="20" fill="none" stroke="#ffd466" stroke-width="2.2" stroke-dasharray="6 4"/>`,
      ),
  },
  dbB = {
    passive: () =>
      dn(
        Rs("dungbeetle"),
        je("g", "#d8a446"),
        We("g", 32, 32, 24) +
          `<circle cx="32" cy="36" r="15" fill="#7c5228" stroke="${xe}" stroke-width="2"/>` +
          `<circle cx="27" cy="33" r="3.4" fill="#fff7e6" stroke="${xe}" stroke-width="1.3"/><circle cx="27.6" cy="33" r="1.4" fill="${xe}"/>` +
          `<circle cx="37" cy="33" r="3.4" fill="#fff7e6" stroke="${xe}" stroke-width="1.3"/><circle cx="37.6" cy="33" r="1.4" fill="${xe}"/>` +
          `<path d="M25 41Q32 46 39 41" fill="none" stroke="${xe}" stroke-width="2" stroke-linecap="round"/>` +
          `<path d="M18 18Q32 10 46 18" fill="none" stroke="#8de068" stroke-width="3.2" stroke-linecap="round"/>` +
          `<path d="M40 12L48 18L41 22" fill="none" stroke="#8de068" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
      ),
    s1: () =>
      dn(
        Rs("dungbeetle"),
        je("g", "#e3a64b"),
        We("g", 32, 32, 24) +
          `<path d="M12 36H26M14 27H24M14 45H25" stroke="#ffd466" stroke-width="3" stroke-linecap="round"/>` +
          `<circle cx="40" cy="35" r="13" fill="#825529" stroke="${xe}" stroke-width="2"/>` +
          `<circle cx="37" cy="32" r="2.8" fill="#fff7e6"/><circle cx="44" cy="32" r="2.8" fill="#fff7e6"/>` +
          `<circle cx="37.8" cy="32" r="1.2" fill="${xe}"/><circle cx="44.8" cy="32" r="1.2" fill="${xe}"/>` +
          `<path d="M36 39Q41 43 46 39" fill="none" stroke="${xe}" stroke-width="2" stroke-linecap="round"/>`,
      ),
    s1_recall: () =>
      dn(
        Rs("dungbeetle"),
        je("g", "#7fe678"),
        We("g", 32, 32, 24) +
          `<path d="M52 34H36M44 26L35 34L44 42" fill="none" stroke="#7fe678" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<circle cx="24" cy="34" r="12" fill="#825529" stroke="${xe}" stroke-width="2"/>` +
          `<circle cx="21" cy="31" r="2.6" fill="#fff7e6"/><circle cx="27" cy="31" r="2.6" fill="#fff7e6"/>` +
          `<circle cx="20.4" cy="31" r="1.1" fill="${xe}"/><circle cx="26.4" cy="31" r="1.1" fill="${xe}"/>`,
      ),
    s2: () =>
      dn(
        Rs("dungbeetle"),
        je("g", "#b6d85a"),
        We("g", 32, 32, 24) +
          `<path d="M14 48Q24 38 34 48Z" fill="#7c5228" stroke="${xe}" stroke-width="1.8"/>` +
          `<path d="M24 30L48 22L42 36Z" fill="#ffd466" stroke="${xe}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<path d="M16 30Q30 16 46 20" fill="none" stroke="#8de068" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="5 3"/>`,
      ),
    s2_leap: () =>
      dn(
        Rs("dungbeetle"),
        je("g", "#8de068"),
        We("g", 32, 32, 24) +
          `<path d="M13 44Q28 8 46 34" fill="none" stroke="#8de068" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="6 3"/>` +
          `<circle cx="45" cy="41" r="10" fill="#825529" stroke="${xe}" stroke-width="2"/>` +
          `<path d="M22 18L30 24L20 26Z" fill="#ffd466" stroke="${xe}" stroke-width="1.5"/>` +
          `<path d="M35 16L29 24L38 25Z" fill="#ffd466" stroke="${xe}" stroke-width="1.5"/>`,
      ),
    ult: () =>
      dn(
        Rs("dungbeetle", !0),
        je("g", "#f5be48", 1),
        We("g", 32, 32, 25) +
          `<circle cx="32" cy="34" r="17" fill="#8a5926" stroke="#ffd466" stroke-width="2.4"/>` +
          `<circle cx="26" cy="31" r="3.6" fill="#fff7e6" stroke="${xe}" stroke-width="1.3"/><circle cx="26.8" cy="31" r="1.5" fill="${xe}"/>` +
          `<circle cx="38" cy="31" r="3.6" fill="#fff7e6" stroke="${xe}" stroke-width="1.3"/><circle cx="38.8" cy="31" r="1.5" fill="${xe}"/>` +
          `<path d="M23 39Q32 47 41 39" fill="#3a1c0c" stroke="${xe}" stroke-width="1.8"/>` +
          `<path d="M10 22L18 26M54 22L46 26M12 46L18 42M52 46L46 42" stroke="#ffd466" stroke-width="2.8" stroke-linecap="round"/>`,
      ),
    ult_boom: () =>
      dn(
        Rs("dungbeetle", !0),
        je("g", "#ff7836", 1),
        We("g", 32, 32, 25) +
          `<polygon points="32,10 38,22 52,18 44,31 54,42 40,42 36,54 28,43 14,48 21,35 11,24 25,24" fill="#ffb84d" stroke="${xe}" stroke-width="2" stroke-linejoin="round"/>` +
          `<circle cx="32" cy="33" r="8" fill="#7c5228" stroke="${xe}" stroke-width="1.8"/>`,
      ),
  },
  XB = { panyue: $B, chijin: GB, xingli: VB, fengling: jB, yeque: qB, mushroom: mB, niumo: niumoIcons, xuesong: xB, stone: stB, scallion: scB, paperboy: pbB, maggot: mgB, horseman: hmB, cow: cwB, monkey: mkB, slime: slB, magnet: magB, doll: dlB, skeleton: skB, dungbeetle: dbB };

function Ia(n, t) {
  return XB[n][t]();
}

// 离线烘焙技能图标用（tools/heroart.mjs）：把某个英雄某个槽位的图标取成 SVG 字符串。
// 和 __sfPortrait 一样，只是给导出工具留的口子，运行时用不到。
globalThis.__sfIcon = (n, t) => Ia(n, t);

const YB = {
  recall: () =>
    dn(
      ["#3c86e6", "#143a86", "#050d26"],
      je("g", "#8fe9ff", 0.9) +
        fn("bm", 0, 4, 0, 52, [
          [0, "#c9f6ff", 0],
          [1, "#5cd6f7", 0.55],
        ]),
      '<path d="M21 51L26.5 4H37.5L43 51Z" fill="url(#@bm)"/><ellipse cx="32" cy="51" rx="23" ry="6.6" fill="url(#@g)"/><ellipse cx="32" cy="51" rx="22" ry="6.3" fill="none" stroke="#8fe9ff" stroke-width="2"/><ellipse cx="32" cy="42" rx="15.5" ry="4.5" fill="none" stroke="#8fe9ff" stroke-width="1.6" opacity=".8"/><ellipse cx="32" cy="34" rx="10.5" ry="3" fill="none" stroke="#c9f6ff" stroke-width="1.3" opacity=".6"/>' +
        We("g", 32, 24, 18) +
        `<path d="M32 5L40.5 24L32 46L23.5 24Z" fill="#2f8fd8" stroke="${xe}" stroke-width="1.3" stroke-linejoin="round"/><path d="M32 5L23.5 24L32 28.5Z" fill="#f2feff"/><path d="M32 5L40.5 24L32 28.5Z" fill="#9aeaff"/><path d="M23.5 24L32 28.5V46Z" fill="#5cd6f7"/><path d="M11 31L15.5 25.5L20 31M11 38.5L15.5 33L20 38.5M44 31L48.5 25.5L53 31M44 38.5L48.5 33L53 38.5" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`,
    ),
  heal: () =>
    dn(
      ["#46c98a", "#14744a", "#04241a"],
      je("g", "#c9ffe0", 0.9) +
        fn("pl", 0, 14, 0, 50, [
          [0, "#ffffff"],
          [1, "#9dffc8"],
        ]),
      We("g", 32, 32, 28) +
        `<path d="${wl(32, 32, 24, 205, 335)}" fill="none" stroke="#c9ffe0" stroke-width="3.2" stroke-linecap="round"/><path d="M57.5 20.5L55.5 30.5L47.5 24Z" fill="#c9ffe0"/><path d="${wl(32, 32, 24, 25, 155)}" fill="none" stroke="#8fd8ff" stroke-width="3.2" stroke-linecap="round"/><path d="M6.5 43.5L8.5 33.5L16.5 40Z" fill="#8fd8ff"/><path d="M27 16H37V27H48V37H37V48H27V37H16V27H27Z" fill="url(#@pl)" stroke="${xe}" stroke-width="1.4" stroke-linejoin="round"/><path d="M29.5 18.5H34.5V29.5H45.5" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><path d="M51 9V15M48 12H54M12 49V55M9 52H15" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>`,
    ),
  flash: () =>
    dn(
      ["#f5b84a", "#a25f17", "#2a1405"],
      je("g", "#fff6dc", 1) +
        fn("st", 14, 48, 46, 18, [
          [0, "#ffffff", 0],
          [1, "#ffffff", 0.95],
        ]),
      '<path d="M16 37L24.5 48L16 59L7.5 48Z" fill="#ffffff" fill-opacity=".1" stroke="#fff6dc" stroke-width="1.5" stroke-dasharray="2.6 2.4" stroke-linejoin="round" opacity=".8"/><path d="M13 43.5L44 15.5L48 20L19.5 50Z" fill="url(#@st)"/><path d="M9 36L33 14M24 54L51 30" stroke="#fff6dc" stroke-width="1.3" stroke-linecap="round" opacity=".5"/>' +
        We("g", 45, 19, 19) +
        `<path d="${hn(45, 19, 16, 0.13)}" fill="#ffffff"/><path d="${hn(45, 19, 10, 0.16)}" transform="rotate(45 45 19)" fill="#fff3cf"/><circle cx="45" cy="19" r="3.8" fill="#ffffff"/><path d="${hn(52, 46, 3)}" fill="#fff6dc"/><circle cx="24" cy="14" r="1.2" fill="#fff6dc"/>`,
    ),
};

function K1(n) {
  return YB[n]();
}

const Mi = (n) => [B0(n, "#182246", 0.55), B0(n, "#0b1128", 0.8), "#050914"],
  sk = "#f4f7fb",
  ik = "#aeb8c6",
  ak = "#56627a",
  _4 = "#8a5a34",
  KB = "#3d2817",
  w4 = (n, t, e, s, i) =>
    fn(n, t, e, s, i, [
      [0, sk],
      [0.5, ik],
      [1, ak],
    ]),
  ok = (n, t, e, s, i, a) =>
    fn(n, e, s, i, a, [
      [0, Hn(t, 0.55)],
      [0.5, t],
      [1, Ln(t, 0.5)],
    ]),
  Pe = (n = 1.3) => `stroke="${xe}" stroke-width="${n}" stroke-linejoin="round"`,
  ZB = "M15 7H30V28Q30 33 35 35.5L44 40Q49 42.5 49 48V51H15Z",
  QB = "M14 51H50V55Q50 57 48 57H16Q14 57 14 55Z",
  JB = "M13.5 6H31.5V13H13.5Z";

function C2(n, t, e, s) {
  return dn(
    Mi(n),
    ok("bt", n, 14, 6, 46, 54) + je("g", Hn(n, 0.3), 0.6) + t,
    We("g", 32, 32, 28) +
      e +
      `<path d="${ZB}" fill="url(#@bt)" ${Pe()}/><path d="M30 28Q30 33 35 35.5L44 40" fill="none" stroke="${Ln(n, 0.45)}" stroke-width="1.1" opacity=".7"/><path d="M17.5 13V49" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity=".35"/><path d="${QB}" fill="${Ln(n, 0.72)}" ${Pe(1.2)}/><path d="${JB}" fill="${Hn(n, 0.35)}" ${Pe(1.2)}/>` +
      s,
  );
}
export { ln, IB, Yh, PB, v1, Pl, _3, zB, NB, UB, OB, X1, Y1, J8, ek, FB, XB, Rs, BB, w3, u4, p4, E2, B0, Hn, Ln, fn, Vo, Kh, dn, hn, Mr, Wo, je, We, xe, Ia, K1, Mi, sk, ik, ak, _4, KB, w4, ok, Pe, C2 };
