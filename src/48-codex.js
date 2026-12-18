// 48-codex.js — 游戏内英雄图鉴（实时同步引擎英雄数值、技能、Buff、伤害公式与版本平衡日志）
//
// 设计原则：
//   1. 已实装英雄的全部基础属性、每级成长（f5）、技能冷却/蓝耗/倍率描述（US）、推荐出装（ln）
//      与 Buff 图标/说明（T3 / lH / UB）全部直接读取游戏运行时真实数据，任何加强/削弱/新增英雄自动生效。
//   2. 规划中英雄、3×6 定位矩阵、设计思路与版本更新平衡日志集中维护在本文件顶部，
//      每次新增英雄或调整强度只需同步追加 CODEX_CHANGELOG 条目即可。

import { Se, US, eh, f5 } from './02-data.js';
import { G8, Jn, M0, W8, X8, Zn, _e, ro, z, za } from './32-ui.js';
import { IB, Ia, UB, X1, Y1, ek, ln, u4 } from './33-data-2.js';
import { Ad, Ar, Jx, Ml, Po, S3, T3, T4, Tf, Vt, Zh, ck, dH, descHtml, fH, fk, hH, k3, ks, lH, ty } from './34-ui-2.js';
import { _G, getBuildsInto, getHeroBuilds, renderCraftingTree } from './39-ui-7.js';
import { kartSpec } from './47-kart.js';
import { traitIcon } from './48-item-icons.js';
// 英雄玩法推荐与对抗提示表（未填写时图鉴显示“待补充”，后续可按 heroId 直接补充）
export const HERO_GUIDES = {};
export function getHeroGuide(heroId) {
  const g = HERO_GUIDES[heroId];
  return {
    play: {
      strength: g?.play?.strength || '',
      tips: Array.isArray(g?.play?.tips) ? g.play.tips.filter(Boolean) : [],
    },
    counter: Array.isArray(g?.counter) ? g.counter.filter(Boolean) : [],
  };
}

const ROLE_ORDER = ['fighter', 'tank', 'assassin', 'mage', 'marksman', 'support'];
const ROLE_LABEL = {
  fighter: '战士',
  tank: '坦克',
  assassin: '刺客',
  mage: '法师',
  marksman: '射手',
  support: '辅助',
};
const DMG_ROWS = [
  { id: 'phys', label: '物理', color: '#c2410c', badge: '物理输出' },
  { id: 'mag', label: '魔法', color: '#2563eb', badge: '魔法输出' },
  { id: 'mix', label: '混合 · 真伤', color: '#6d28d9', badge: '混合 / 真伤' },
];
const SLOT_LIST = ['passive', 's1', 's2', 'ult'];
const SLOT_LABEL = { passive: '被动', s1: '一技能', s2: '二技能', ult: '大招' };
const SLOT_SHORT = { passive: 'P', s1: '1', s2: '2', ult: '3' };

// 已实装英雄的补充设计档案（定位矩阵归类、设计一句话、设计思路）
// 注：数值、技能与出装永远直接取自 Se[heroId]，不在此处写死数值。
export const CODEX_EXTRA = {
  chijin: {
    dmgType: 'phys',
    one: '三板斧：技能只为下一刀上膛。',
    why: '用固定节拍做手感锚点：技能 → 重斧 → 技能 → 重斧，让“连招”变成肌肉记忆而不是背顺序。三个技能全是位移或范围，天然逼他进人堆；回血挂在被动而不是技能上——换血有回报，但不给他赖线续航，血线依旧要靠判断。',
  },
  panyue: {
    dmgType: 'phys',
    one: '队伍的门板：怎么把队友挡在身后。',
    why: '四个技能都在回答同一个问题：怎么把队友挡在身后。伤害全部挂最大生命，出装只能往血量和抗性走，避免坦克偷偷变成输出。1 → 3 是两段击飞的开团链，2 是抗压按钮；难度压到最低，让新手也能承担先手。',
  },
  fengling: {
    dmgType: 'phys',
    one: '把站桩输出包装成持续点击节奏。',
    why: '越点越快，满层给移速和额外伤害，形成“停不下来”的正反馈——逼它保持输出节奏，而不是打一枪换一个地方。全身上下唯一的保命是拖拽腾身，所以走位必须靠普攻维持，站桩就会被抓。',
  },
  yeque: {
    dmgType: 'phys',
    one: '低血增伤 + 击杀刷新 = 滚雪球。',
    why: '收割型刺客的教科书：低血增伤 + 击杀刷新构成滚雪球，但不给硬控和长位移，进场时机全靠玩家判断。“纸箱”把不可选中做成有仪式感的入场，而不是无代价的逃生——现身之前，它什么也做不了。',
  },
  xuesong: {
    dmgType: 'phys',
    one: '辅助不靠奶量，靠改地形和控制。',
    why: '四个技能没有一个是直接加血，全部在改地形、改站位：沙坑封路、撑篙给视野、颠勺把人搬走。辅助的价值从“数值”变成“空间”——队友能走的路、能站的位，就是他的输出。代价是自己几乎没有伤害，沙坑挖错还会坑队友。',
  },
  horseman: {
    dmgType: 'phys',
    one: '站着打是废物，跑起来是怪物。',
    why: '唯一“边跑边打”的战士：站桩弱、跑起来强，和牛伟的固定节拍正好相反。被动把移速直接变成伤害倍率，1 技能给启动速度、大招给一段可控的蓄力爆发，三个技能串起来就是“加速—贴脸—蹬飞”。操作核心只有一句：永远在动。',
  },
  monkey: {
    dmgType: 'phys',
    one: '轮椅不是限制，是武器。',
    why: '用“陷阱”换“机动”的战士：跑得慢、没有位移，只能提前把战场铺成滑冰场——香蕉皮既是控制也是它唯一的回复与加速来源。2 技能把棍子变成地形，负责封路和隔阵型；3 技能是长手消耗窗口，且带永久棍长成长。',
  },
  cow: {
    dmgType: 'phys',
    one: '一脚下去，地板都要裂。',
    why: '把“腿长”和“蹲功”绑在一起的坦克：被动让它踩着地形抄近路，1 技能却要求它站着不动练功。深蹲的永久叠层是它唯一的成长来源，练得越贪后期越硬，但每次都要用力竭还债；大招把负面状态一键清零并进入连环跺脚窗口。',
  },
  stone: {
    dmgType: 'phys',
    one: '用机动性换成长性的重装战士。',
    why: '把“坦克的成长”做成了主动选择：1 技能用不能移动和额外承伤换永久属性，练得越久收益越高，但每一次都是给对手的集火窗口。2 技能反过来利用敌人的机动性，敌人跑得越远就把石头拖得越远；3 技能补上远程进场与撤退。',
  },
  scallion: {
    dmgType: 'phys',
    one: '滑得越久，扎得越狠。',
    why: '唯一“远近双形态”的射手：被动让它在非战斗时越滑越快，先靠速度绕出角度，再开 2 技能把射程拉长、把攻速顶上去。1 技能被动把破甲写进普攻节奏；大招是全场最高伤害也最危险的站桩激光，核心难点是“什么时候允许自己停下来”。',
  },
  magnet: {
    dmgType: 'phys',
    one: '磁力棒先粘人，甩臂砸残、大招强行开团。',
    why: '围绕“磁力棒标记 + 强制拉扯 + 外环爆发”构建的重装开团战士：前期对线靠 2 技能抛磁力棒并长按吸近，衔接 1 技能外环超 180° 甩臂打出高额单体爆发与眩晕；中后期只要粘到人就能开大强行升天暴击开团。阵亡后的永动机尸体纯挡路恶心对手；缺点是缺少续航和持续输出。',
  },
  mushroom: {
    dmgType: 'mag',
    one: '哪里要打架，我就能到。',
    why: '唯一“全图支援”的魔法坦克：一技能把移动变成武器，三技能把“到场”本身变成威胁，存在感靠的是随时支援开团。菌丝护盾让他在人堆里越打越厚，但二技能要持续耗蓝——续航是有代价的。',
  },
  xingli: {
    dmgType: 'mag',
    one: '不是爆发，是“持续命中”。',
    why: '三叠才眩晕，意味着强度不在单发爆发，而在持续命中与走位预判。2 技能拉人 + 3 技能铺场是标准连招，但全身没有位移，站位就是操作上限；想打出控制，先得站得住。',
  },
  maggot: {
    dmgType: 'mag',
    one: '百分比魔法伤害，专治坦克。',
    why: '把“射手站桩”换成“铺场型持续输出”：普攻按目标最大生命打魔法伤害，天生克坦克；真正决定上限的是粪污——脚下有没有粪污直接决定攻速与大招倍率。1 技能铺地、2 技能收拢合成、大招远程引爆，边打边改造地形。',
  },
  slime: {
    dmgType: 'mag',
    one: '用身体当控制工具的果冻坦克。',
    why: '纯身体型控制坦克：被动把物理伤害同时变成“持续回血 + 弹性击退”，越被物理砍越滑、撞墙还能白嫖满额弹球，地形就是第二个技能。1 技能贴身锁人（支持主动取消避免被拖入塔下），2 技能远距开团撞飞，大招摊成 4 倍大滩反吸拖走全场敌人。',
  },
  niumo: {
    dmgType: 'mix',
    one: '一剑顶两剑，先记账再引爆。',
    why: '普攻是物理、火焰是魔法，两套伤害吃两种穿透——既怕纯护甲也怕纯魔抗。攻速惩罚把节奏拉到一秒一刀，让每一次普攻都变成决策；火焰层数是延迟结算的账本，大招是提现按钮。',
  },
  paperboy: {
    dmgType: 'mix',
    one: '如果让他在你身边呆太久，迟早会受到惩罚。',
    why: '高仇恨自爆真伤辅助。整套技能围绕“晦气”展开——唢呐持续叠层、点睛按承伤叠层、被动替身碎裂时一次性引爆大范围内所有人的晦气（每层造成最大生命百分比真实伤害）。越拖越强，代价是自保弱且替身锚定己方防御塔。',
  },
  doll: {
    dmgType: 'mag',
    one: '无位移脆皮召唤师，靠发条木娃娃围殴压制，合体砸飞再拧断发条引爆裂娃。',
    why: '典型的无位移脆皮阵地法师：自身身板偏脆、缺乏位移，前期不硬顶兵线对拼，靠 1 技能短冷却在安全距离铺满 3 至 4 只发条木娃娃（每只持续 18 秒）并多给场上木娃娃上发条打消耗，木娃娃倒地掉落废零件可拾取回蓝减冷却。中前期靠木娃娃阵线与 2 技能双娃夹击眩晕或脚下召回护主压制力很强，后期正面混战较弱、独自带线容易被抓死，需要提前依托队友站位并用大招合体砸场。',
  },
  skeleton: {
    dmgType: 'phys',
    one: '高难度轻装复活刺客，四段独立血条分摊承伤，断肢变残躯，捡头五秒无敌还能异地复活。',
    why: '全游戏机制最复杂、上限极高的轻装刺客。头、胸腔、手臂、腿平分四段血条，挨打优先由手脚分摊大头，打断的部件会飞出一秒落地变成各自能干活的残躯（断臂自动砍人、断腿不可选中追着敌人跑当跳板、胸腔原地回血叠盾）。满手时能开一技能拆手横扫再二段砸出，二技能大范围飞跳任意残躯（腿全时距离多一半），大招复制甩出头分身砸满头血伤害——主动捡头给五秒无敌，被打死时有头在场直接借头异地复活。',
  },
  dungbeetle: {
    dmgType: 'phys',
    one: '平时对线像沙包，野区耐心推起四层金色巨球后就能把全场跑得慢的敌人统统卷进去的推球压路机。',
    why: '核心机制是零至四层独立血条粪球。一技能无球时原地刨粪两秒起球，贴着粪污每多一级多花两秒直出高层球；推球时粪球挡正面飞行道具并每半秒按移速长血，涨过阈值自动丝滑升级（二至四层越跑越快但拐弯变沉），挨打跌级就漏粪污；推球按一技能把球沿朝向远距离顶出去，一至三层卷走小兵撞英雄就炸飞，四层金球能把沿途所有敌人含英雄全卷进肚里压制滚到撞墙才炸。二技能展翅抛物线飞跃，带球时弃球留原地当路障并跳出二点五个闪现，跳到另一颗备用粪球上立刻刷新冷却；大招消耗推着的球钻进去拿三成球血护盾，三至五秒自由转向开着巨球碾碎团战。',
  },
};

// 规划中的英雄档案（尚未正式实装，保留定位矩阵与概念技能方案）
export const PLANNED_HEROES = [
  {
    id: 'panda',
    portraitId: 'panda',
    name: '熊猫警察',
    title: '执法记录仪已开启',
    role: 'fighter',
    dmgType: 'phys',
    color: '#e6e6e6',
    one: '先标记，再逮捕。',
    why: '从坦克转战士：标记 → 警棍增伤 → 逮捕收尾，是一条完整的单挑链。二技能留着“挨打”的选项，用来抗爆发和拖冷却。',
    skills: [
      { slot: 'passive', name: '执法', desc: '对被「通缉」的敌人伤害 +15%，并获得 10% 减伤（通缉：攻击过友军者）。' },
      { slot: 's1', name: '警棍', desc: '敲击一名敌人：物理伤害并标记 3 秒；对被标记目标额外造成 50% 伤害。' },
      { slot: 's2', name: '防暴盾', desc: '举盾 2 秒：正面伤害 −60%，期间不能攻击。' },
      { slot: 'ult', name: '逮捕', desc: '冲向被标记的敌人，把它按在地上 1.5 秒（压制），造成物理伤害。' },
    ],
  },
  {
    id: 'coconut',
    portraitId: 'coconut',
    name: '椰子保龄球',
    title: '一颗会滚的椰子',
    role: 'mage',
    dmgType: 'phys',
    color: '#8a6a45',
    one: '玩的是线路，不是数值。',
    why: '保龄球的核心是几何线路：一技能直线、二技能曲线、大招撞墙反弹，上限在“读走位”，下限在“滚空”。',
    skills: [
      { slot: 'passive', name: '滚动惯性', desc: '连续移动 1.5 秒后进入滚动状态，普攻变成撞击（击退 1 码）。' },
      { slot: 's1', name: '直线球', desc: '缩成球直线滚出，撞到的第一个敌人被击退并眩晕 0.6 秒。' },
      { slot: 's2', name: '曲线球', desc: '滚出一道弧线，把路径上的敌人往弧心推。' },
      { slot: 'ult', name: '全中', desc: '滚出一条长直线，沿途所有敌人被撞飞；撞墙反弹一次。' },
    ],
  },
  {
    id: 'kangaroo',
    portraitId: 'kangaroo',
    name: '袋鼠单王',
    title: '一拳一个外卖单',
    role: 'assassin',
    dmgType: 'phys',
    color: '#d98a5a',
    one: '跳进去，打完，再跳出来。',
    why: '高机动拳击手：跳进去、打一套、尾扫弹出来。大招是唯一的站桩连打，用免控换“必须打完”。',
    skills: [
      { slot: 'passive', name: '连击', desc: '两次技能命中同一目标后，下一次普攻变成上勾拳：额外 60% 物攻 + 击飞 0.4 秒。' },
      { slot: 's1', name: '袋鼠跳', desc: '跳跃一段距离，落地对周围造成物理伤害。' },
      { slot: 's2', name: '尾扫', desc: '扫堂腿，减速 40% / 1.5 秒，并把自己向后弹开 2 码。' },
      { slot: 'ult', name: '单王连打', desc: '锁定一名敌人连续出拳 1.2 秒（共 5 拳），期间免疫控制，最后一拳击飞。' },
    ],
  },
  {
    id: 'boxman',
    portraitId: 'boxman',
    name: '多脚纸箱',
    title: '谁都能钻进去',
    role: 'support',
    dmgType: 'phys',
    color: '#d9a441',
    one: '唯一的载具型辅助：保人靠装箱，不靠加血。',
    why: '所有技能都在处理“人在哪”：装进去、运走、放下来。保人方式是剥夺对方的输出目标，代价是自己变成活靶子。',
    skills: [
      { slot: 'passive', name: '纸壳', desc: '受到的第一次伤害减半，每 20 秒刷新。' },
      { slot: 's1', name: '钻箱子', desc: '指定一名友军钻进去：不可选中、不能行动，最多 2.5 秒；期间纸箱移速 −30%。' },
      { slot: 's2', name: '拆箱', desc: '把纸箱拆开铺在地上，形成 4 码掩体区域，友军在内获得 15% 减伤。' },
      { slot: 'ult', name: '快递到家', desc: '把箱子里的友军投送到 8 码内的指定位置，落地对周围敌人造成物理伤害并击退。' },
    ],
  },
  {
    id: 'frog',
    portraitId: 'frog',
    name: '丑黄蛤蟆',
    title: '舌头比脑子快',
    role: 'mage',
    dmgType: 'mag',
    color: '#e8c84a',
    one: '把距离变成资源。',
    why: '用舌头把“射程”变成“位移工具”：普攻就能把远程拽进近战范围。大招吞人是双刃剑，吞期间自己也不能动。',
    skills: [
      { slot: 'passive', name: '黏舌', desc: '普攻改为甩舌（6 码）：减速 25% / 1.5 秒；对同一目标连续命中 3 次拖向自己 2 码。' },
      { slot: 's1', name: '长舌卷', desc: '直线甩舌，命中第一个敌人造成法伤并拉到身前；命中英雄返还 30% 冷却。' },
      { slot: 's2', name: '毒腺', desc: '在原地留下 4 秒毒潭，敌人每秒受到法伤并被减速 30%。' },
      { slot: 'ult', name: '吞天', desc: '吞下一名敌方英雄 1.5 秒（自身不能移动、不可选中），吐出时造成法伤并击退。' },
    ],
  },
  {
    id: 'bighead',
    portraitId: 'bighead',
    name: '漂浮大脑袋',
    title: '脑子就是弹药',
    role: 'marksman',
    dmgType: 'mag',
    color: '#b9a0e0',
    one: '不用瞄准的魔法射手。',
    why: '弹射 + 自动索敌，操作门槛低，但单体爆发也低——靠“人多的时候特别强”换取容错，落单时清兵都吃力。',
    skills: [
      { slot: 'passive', name: '念力', desc: '普攻为念力弹（魔法伤害），命中后弹射到最近的另一个敌人（40% 伤害）。' },
      { slot: 's1', name: '脑波', desc: '直线发射一道脑波，穿透所有敌人。' },
      { slot: 's2', name: '头疼', desc: '对指定区域施加偏头痛：敌人每秒受到法伤并被致盲。' },
      { slot: 'ult', name: '脑暴', desc: '3 秒内向随机敌人发射 12 发念力弹，每发造成法伤。' },
    ],
  },
  {
    id: 'girlhead',
    portraitId: 'girlhead',
    name: '漂浮女脑袋',
    title: '一个头，一整套心理战',
    role: 'support',
    dmgType: 'mag',
    color: '#e8a0c0',
    one: '不挡伤害，专治操作。',
    why: '精神系辅助：洗脑让射手打不出输出，尖叫打乱节奏。数值低但时机价值极高。',
    skills: [
      { slot: 'passive', name: '耳语', desc: '附近友军每秒回复 1% 已损生命；敌人靠近时移速 −10%。' },
      { slot: 's1', name: '尖叫', desc: '锥形声波，造成法伤并使敌人减速 20%、短暂失聪。' },
      { slot: 's2', name: '安抚', desc: '解除友军的减速并回复少量生命。' },
      { slot: 'ult', name: '洗脑', desc: '让一名敌方英雄 1.5 秒内无法普通攻击（仍可移动和施法）。' },
    ],
  },
];

// 版本更新与英雄平衡日志（每次新增英雄、加强、削弱、重做均在此追加，倒序展示）
export const CODEX_CHANGELOG = [
  {
    date: '2026-12-18',
    ver: '2.2',
    type: 'new',
    typeLabel: '实装',
    heroId: 'kangaroo',
    heroName: '袋鼠单王',
    text: '正式上线（极速外卖柜 / 极速发货 / 超载 / 极速空投）：被动「极速外卖柜」开局 60 秒后开启接单取货，外卖柜 5 格对应 4 名队友与自己，队友在泉水购买消耗品进入 6 秒制作并自动装袋，格位空置 80~140 秒未补充则刷新 1 份「拼好饭」；发给队友或点击格位偷吃的外卖均享原消耗品 200% 加成，每层「外卖勋章」再额外提高 10%（偷吃不叠勋章）。一技能「极速发货」展开 3 秒双回补给光环（每秒回复生命与法力），并向 4.8 米内队友一键发单，每发一单永久叠加 1 层无上限的「外卖勋章」（每层 +4% 治疗、+36 普攻伤害、+24 护甲、+24 魔抗）。二技能「超载」获得 2 秒 60% 爆发移速并敞开后座 6~8 秒，范围内队友可点击独立按钮上车（眩晕 / 定身 / 减速 / 沉默下仍可点击并立即解控），全程未载人返还 50% 冷却。大招「极速空投」可点选队友格位携后座友军蓄力 3 秒全图空投，落地对 4.8 米内敌军造成物理伤害与击飞并自动发单；无货时蓄力 2 秒回泉补单并解锁二段全图空投。',
  },
  {
    date: '2026-12-18',
    ver: '2.2',
    type: 'new',
    typeLabel: '实装',
    heroId: 'panda',
    heroName: '熊猫警官',
    text: '正式上线（双持警棍 / 严查通缉 / 光速出警 / 召唤狗熊警官）：被动「通缉」开局在巡逻小本本的三种规矩（禁止击杀指定野怪 / 禁止进入指定草丛 / 禁止购买指定消耗品）里勾选两条，勾好后敌方全队可见红叉禁令提示，任意敌方英雄触发禁令或击杀熊猫警官、狗熊警官犯下袭警罪即记上一层可无限叠加的通缉标记，直到下次真实阵亡才消案；一技能「警棍连打」立即重置普攻，4.5 秒内下一棍必定暴击并附带物理伤害与 4%~8% 最大生命真实伤害，敲到通缉犯进入 5 秒双持状态每下普攻连打两次；二技能「光速出警」鸣哨暴露自身视野并每秒叠加移速（最高 135%），撞飞沿途敌人且见到通缉犯可二段飞扑眩晕；大招召唤狗熊警官并肩作战 10~15 秒，同步释放技能且殴打通缉犯伤害大幅提升。',
  },
  {
    date: '2026-12-18',
    ver: '2.2',
    type: 'new',
    typeLabel: '新玩法',
    heroId: null,
    heroName: '抢野大乱斗',
    text: '新增小游戏模式「抢野大乱斗」：主菜单「小游戏」入口进入专用大厅，四片野区四个独立阵营（蓝 / 红 / 金 / 紫）从 4 级开局四方混战，1 玩家 + 3 AI 或 4 AI 观战；小野怪与红蓝 Buff 击杀后会再刷新一轮（共两轮），粪海狂蛆与肥石巨人不刷新；击杀野怪回复 10% 最大生命、击杀英雄回复 25% 最大生命且死者不扣分；积分规则为苍蝇 / 蛋 1 分、金钱贝贝每枚金币 2 分、普通野怪 3 分、击杀英雄 5 分、红蓝 Buff 6 分、粪海狂蛆 12 分、肥石巨人 18 分；清光全场所有轮次野怪即结算（或 10 分钟倒计时结束），总分最高者称王，AI 会按局势发嘲讽互动语。',
  },
  {
    date: '2026-12-18',
    ver: '2.2',
    type: 'new',
    typeLabel: '新系统',
    heroId: null,
    heroName: '投降与赏金',
    text: '新增投降投票与赏金 / 三冠王系统：对局中可发起投降，前 8 分钟需 4 票、8 分钟后需 3 票，单次投票 30 秒、发起后 4 分钟内不可再次发起，投票条实时显示同意 / 反对票数；前 10 分钟被单杀有 10% 概率触发我方摆烂哥发起投降，10 分钟后我方被打出 1 换 5 / 0 换 5 有 30% 概率发起，敌方全是人机且我方经济领先超过 1 万并打出 1 换 5 / 0 换 5 时敌方有 10% 概率投降；击杀赏金按连死次数贬值（300 → 100）、连杀额外赏金最高 700，对位经济差每 500 追加 50 赏金（最高 400），击杀时提示终结赏金；8 分钟起每 2 分钟刷新一次全局三冠王标识（击杀最多 / 承伤最多 / 经济最高）。',
  },
  {
    date: '2026-12-18',
    ver: '2.2',
    type: 'new',
    typeLabel: '新系统',
    heroId: null,
    heroName: '加点与快捷出装',
    text: '新增技能加点模式与快捷出装推荐：技能加点支持手动（点技能上方「+」或按 Ctrl+Q / E / R 自行加点）、半自动（按 R > Q > E、R > E > Q、Q > R > E 等六种优先序自动分配）与全自动（按系统默认节奏分配）；左侧实时推荐 1~3 件待选装备，优先鞋子与合成散件、优先吃掉背包已有小件，回城与泉水各有一套推荐，点一下即买；出装辅助模式可切换快捷推荐 / 全自动 / 全手动，出售推荐装备后本局自动出装暂停并可重新开启；装备触发音效全套重制。',
  },
  {
    date: '2026-12-18',
    ver: '2.2',
    type: 'rework',
    typeLabel: '场景与表现',
    heroId: null,
    heroName: '全系统',
    text: '野猪城场景与表现继续加料：中路古石拱桥整体重做，桥面与中路共用同一套世界空间石砖贴图与法线、桥头八字外展石翼墙衔接桥宽与路宽；新增路标 / 锻铁提灯 / 里程碑、防御塔前哨军需与盾牌栅栏、河道破木舢板与木栈码头、涉水垫脚石、高地补给推车与盾牌架、城墙角楼烽火台、野区晾肉架 / 篝火铁锅 / 獠牙石堆、外围瞭望哨塔与悬崖木栈道、古獠牙巨石阵、西北瀑布水车与高空飞鸟；动作系统新增循环动画自动寻优步态周期与首尾融合，消除任意循环动作的接缝跳变；重做多名角色的普攻 / 施法 / 待机动作与一批道具模型；音频新增柔音小号、原声指弹木吉他、木琴等音色；纸扎人「纸替身」重做为引爆晦气后魂魄升起 2 秒飞回替身复活，红豆小蘑菇回血随对局时间成长。',
  },
  {
    date: '2026-12-12',
    ver: '2.1',
    type: 'rework',
    typeLabel: '地图重制',
    heroId: null,
    heroName: '野猪城',
    text: '战场全面重制为「野猪城」：高地要塞改用四十五度精凿错缝巨石大板，三路兵线与高地交界换成规整三阶条石台阶与方石矮砌挡墙，草丛让出石板改成嵌在路缘的泥土苔藓花坛床，防御塔脚下补上立体倒角圆环石座；中路与河道交汇处架起横跨水面的石拱桥，两侧矮护栏与桥头石灯墩留出八点四米净宽不挡视野；西北入水口重建玄武岩石拱闸墩、粗木过梁与撞断的锻铁水闸栅栏，东南出水口换成断木铁闸石堰与冲歪的阻流木桩；野区营地从发光符文改成湿润翻土泥窝、冰霜岩洼与烧烤炭灰焦坑，史诗坑改为深岩泉池泥，另加野猪山泉热汤浴池、獠牙战旗、猪鼻灯笼、铁笼火盆等一批生活化小景；地形补上屏幕空间程序化微法线与石板 / 锻铁 / 水面高光，山体、崖壁与草丛吃出真实光影。',
  },
  {
    date: '2026-12-12',
    ver: '2.1',
    type: 'rework',
    typeLabel: '野怪重做',
    heroId: null,
    heroName: '全系统',
    text: '野区全面改名并重做：苔背獾改「穿山甲」、霜晶巨鹿改「雪花冰箱精」、炽焰巨熊改「熔岩油桶怪」、河道巨龙改「粪海狂蛆」、星陨巨灵改「肥石巨人」、荧翅蛾改「苍蝇队长」，红蓝 buff 与精英野怪数值同步调整；新增游荡型野怪「金钱贝贝」，沿河道上下游来回游动，越往尽头游赏金越高，提前折返与游到底的赏金不同，可被双方争抢；粪海狂蛆重做吐息，改为持续三点六秒、十八段判定、半径九点五米的长时间喷吐，并会在战场沿途留下粪潭，周围叠满粪潭时自身获得减伤层数；肥石巨人新增抓人投掷，被它抓住会被直接扔回自己半场二塔。',
  },
  {
    date: '2026-12-09',
    ver: '2.0',
    type: 'new',
    typeLabel: '实装',
    heroId: 'frog',
    heroName: '丑黄蛤蟆',
    text: '正式上线（蹦跳位移 / 长舌勾人 / 毒包震飞的近战战士）：被动「憋劲大蹦」平时不迈步，改为按节奏朝方向蹦跳、直接跨过单位与矮墙，移速越快跳得越勤，原地蹲着不动会越憋跳得越远，脚下小圈实时标出这一跳能到的范围；一技能「粘舌硬拽」朝指定方向甩出长舌，穿过沿途小兵野怪勾中敌方英雄直接控住往怀里拽，二段顺舌头平滑贴脸，勾中墙体则把自己拉上墙边并退还七成半冷却；二技能「急了撒腿跑」站起来爆发加速狂跑并暂时取消蹦跳，背上长脓包持续四秒，碰到友军双方套盾、碰到敌人炸伤并染上持续掉血毒液；大招「毒包大跳震」六到八秒内移速多加四成且浑身挂满毒包，期间无法普攻、只能蹦跳撞人，撞到谁就毒谁，每次落地震飞周围敌人并流下一滩持续伤害的毒潭。',
  },
  {
    date: '2026-12-09',
    ver: '2.0',
    type: 'new',
    typeLabel: '实装',
    heroId: 'girlhead',
    heroName: '漂浮女脑袋',
    text: '正式上线（多形态变脸输出 / 控制 / 团队治疗）：被动「碎碎念」每次切换不同形态（全局 1.5 秒内冷）触发 4 秒爆发式碎碎念弹幕（每 0.5 秒自动朝 7.5 米内最近敌方英雄发射慢速飞弹，3.0 米内满额耗蓝与伤害、3.0~7.5 米线性衰减至 35%，无蓝条目标视为耐心极好免疫耗蓝），普攻按嘲讽/笑话/跳舞/庆祝不连续重复轮换动作并附带双修伤害；一技能「尖啸」音量暴增 80%、撕裂大白字全屏尖叫且将耗蓝全额转为精神法伤，累计造成伤害后获得「释放压力」强化下一次变脸并在切出前禁用一技能防真抑郁；二技能「飞吻」粉黄涂鸦字幕且可对友方普攻与弹幕纯奶不伤，对敌累计造成伤害（携带释放压力减半）解锁 5 秒强力二段直线飞吻技能（命中碎魔抗并魅惑 2 秒，施放不重置基础冷却）；三技能「怒容」脏话台词实音输出、字幕自动屏蔽为 ~￥%*#@ 狂暴红字并切高额单体物伤，携带「释放压力」触发降 25% 基础但全额暴击的怒容形态绑定暴击（切走立即失效）。',
  },
  {
    date: '2026-12-01',
    ver: '1.9',
    type: 'new',
    typeLabel: '实装',
    heroId: 'skeleton',
    heroName: '暴走骷髅',
    text: '正式上线（高难度轻装复活刺客）：头、胸腔、手臂、腿四段独立血条均分总生命值并按部位分摊承伤，断肢一秒抛飞落地化作独立残躯召唤物（存在四十五至六十秒、每种最多两只：断臂原地砍敌、断腿不可选中追敌、胸腔自奶叠盾，缺件捡起继承满额余血与护盾），实装健全、断手、断腿、断手断腿剩身、只剩头高速翻滚五种局内立体骨架形态与四种残躯模型；一技能缺件自残长骨、满手拆臂四秒横扫且二段可砸出断臂残躯；二技能大范围飞跃己方残躯（腿全加一半距离）；大招甩出头分身砸出百分百当前头血伤害，主动捡头五秒无敌，致死时场上有头直接异地复活。',
  },
  {
    date: '2026-12-01',
    ver: '1.8',
    type: 'new',
    typeLabel: '实装',
    heroId: 'doll',
    heroName: '娃娃组装员',
    text: '正式上线并完成手感与特效升级（无位移脆皮召唤师法师，木娃娃为其专属召唤物）：被动「发条工坊」最多同时维护 4 只发条木娃娃（每只持续 18 秒），倒地掉落 3D 齿轮木块废零件，拾取带回收光带、光环与清脆音效并返蓝减冷却；1 技能「现拼一个」远距离抛料新增抛物线零件弹道与落料木屑特效，点在已有木娃娃上可隔空拧紧发条回血超频并头槌猛扑；2 技能「天线集火」向外发令全员冲撞触发夹击眩晕，点在脚下召回护主撞退叠盾；大招「合体大娃娃」磁吸合体砸飞并叠过载，修复高过载黑框与普攻大黄球问题，重做全套铜青工坊特效；野怪改为优先攻击最近的木娃娃，电脑娃娃组装员以自身安全为先、前期不顶兵线对点并保持 3 只以上木娃娃与勤上发条。',
  },
  {
    date: '2026-11-30',
    ver: '1.7',
    type: 'adjust',
    typeLabel: '装备',
    heroId: null,
    heroName: '全系统',
    text: '对全套装备被动完成数值平衡与限制条件补充：拆迁大锤改为仅限近战英雄生效，重砸改按额外物攻加成并增加 2.5 秒冷却；打火机、煤气喷枪与高压水枪对远程英雄施加比例削减并改用额外物攻与野怪上限；防暴盾牌与水泥墩改为仅由硬控触发，唢呐改为减速不触发，煤气罐改为仅战斗状态灼烧；下调大喇叭/收音机、撬棍/大扳手、板砖、浓敌敌畏、二锅头、红牛整箱、消防栓、红糖姜茶与火罐系列数值并补充冷却。同时为全部英雄模型标定头部、双手掌与双腿骨骼挂点，实装电击棒/电蚊拍/拆迁大锤/煤气喷枪/高压水枪手掌光效、浓敌敌畏绿色毒气环绕、点燃与破甲持续特效、加速腿部风痕以及大件触发专属特效。',
  },
  {
    date: '2026-11-30',
    ver: '1.6',
    type: 'optimize',
    typeLabel: '装备',
    heroId: null,
    heroName: '全系统',
    text: '全部 34 件大件现已补齐唯一被动或主动效果：新增打火机与煤气喷枪（普攻点火燃烧附魔，小件升级大件增强）；拆迁大锤改为拆塔增伤与每三下重锤震地溅射；补齐大喇叭/收音机缩短大招冷却、防暴盾牌/水泥墩控人重压补伤、唢呐打被控敌人震耳炸伤、大扳手/撬棍叠层撬护甲、六罐装红牛/红牛整箱吸血溢出存盾、板砖暴击拍头真伤提速、浓敌敌畏腐蚀削魔抗、二锅头烈酒范围爆伤、煤气罐漏气烤人与残血炸罐、消防栓套盾加抗破盾喷水、红糖姜茶奶人发汗提速、拔罐器/大号火罐技能叠层拔火；同时修复高压电棒与高压水枪普攻额外物理伤害未生效的问题。',
  },
  {
    date: '2026-11-30',
    ver: '1.5',
    type: 'buff',
    typeLabel: '加强',
    heroId: 'xuesong',
    heroName: '雪松老师',
    text: '一技能「挖土」一段挖坑现可自由选定方位，二段抛沙基础伤害翻倍至 440~1090 并附加 35%~55% 减速（持续 2.5 秒）；电脑雪松老师大招逻辑全面阴险化，有大招时会主动蹲草卡墙、先撒沙减速再抓人，线上抓住人后优先往自家塔下狂奔并尽量朝自家水晶方向满距扔，野区则朝队友最密集的方向扔。',
  },
  {
    date: '2026-11-30',
    ver: '1.4',
    type: 'adjust',
    typeLabel: '调整',
    heroId: 'slime',
    heroName: '黄色史莱姆',
    text: '被动待回复的血量现以灰绿色血条直接显示在血条上，回复比例由 35%~60% 下调至 25%~50%；二技能「弹球」蓄力不再被自身被动的弹性击退打断；大招「化整为零」持续时间由全等级 4 秒下调至 2.5/3/3.5 秒；一技能「吸附」改为顺滑扑向目标、主动取消改为滑开脱离，不再瞬移上去或瞬移下来。',
  },
  {
    date: '2026-11-30',
    ver: '1.3',
    type: 'optimize',
    typeLabel: '装备',
    heroId: null,
    heroName: '全系统',
    text: '主界面按钮更名为「图鉴」并开启「装备图鉴」；新增 14 件实用装备（含韧性雨靴、物理法术重伤、电蚊拍/高压电棒咒刃、滚烫火锅灼烧、火罐技能吸血、高压水枪打肉、安全气囊保命盾、除颤仪复活甲、大铁哨全队加速）；全部 82 件装备图标重绘为漫画贴纸风格；商店与图鉴上线交互式合成树，自动出装与电脑对手支持按合成树先买小件，全体已实装英雄扩展为 3 套可选出装方案。',
  },
  {
    date: '2026-11-29',
    ver: 'V1.2',
    type: 'optimize',
    typeLabel: '图鉴',
    heroId: null,
    heroName: '全系统',
    text: '新增游戏内「英雄图鉴」，主菜单、选人界面与对局顶栏均可随时打开；已实装英雄的数值、等级成长、技能公式、Buff 与推荐出装实时同步游戏引擎数据。',
  },
  {
    date: '2026-11-29',
    ver: 'V1.2',
    type: 'buff',
    typeLabel: '加强',
    heroId: 'slime',
    heroName: '黄色史莱姆',
    text: '1 技能「吸附」贴身期间再次按下可主动取消并朝摇杆方向脱离（不再被强行拖进敌方塔下）；2 技能「弹球」最远冲撞距离提升至 13.5~21.0 米且随技能等级成长；模型升级为原版编辑器模型。',
  },
  {
    date: '2026-11-29',
    ver: 'V1.2',
    type: 'adjust',
    typeLabel: '优化',
    heroId: 'magnet',
    heroName: '智慧磁铁',
    text: '2 技能「watch out磁力棒」场上存在磁力棒期间高亮且暂不进入冷却，全部回收或到期后再按回收返还结算冷却；长按拉取磁力棒或敌人时显示红蓝磁感线连线；1 技能甩臂与地面范围圈改为渲染帧平滑插值，去除烟花状残影并优化初始转速；磁力棒弹道视觉更醒目。',
  },
  {
    date: '2026-11-29',
    ver: 'V1.0',
    type: 'new',
    typeLabel: '实装',
    heroId: 'magnet',
    heroName: '智慧磁铁',
    text: '正式上线（物理战士）：被动「永动一号」阵亡挡路永动机、1 技能「扭矩甩臂」外环满 180° 巨额物伤与眩晕、2 技能「watch out磁力棒」双抛粘附与长按回收拖拽、3 技能「牛顿也笑了」升天不可选取与磁力俘获暴击猛砸。',
  },
  {
    date: '2026-11-29',
    ver: 'V1.0',
    type: 'new',
    typeLabel: '实装',
    heroId: 'slime',
    heroName: '黄色史莱姆',
    text: '正式上线（魔法坦克）：被动「究极弹性生物」物伤转回血与弹性击退、1 技能「吸附」、2 技能「弹球」蓄力撞飞与撞墙瞬发、3 技能「化整为零」4 倍大滩不可选取与群体反吸拖走。',
  },
  {
    date: '2026-11-28',
    ver: 'V1.0',
    type: 'adjust',
    typeLabel: '数值',
    heroId: null,
    heroName: '全体英雄',
    text: '15 名已实装英雄的基础属性与每级成长全部统一对齐游戏内真实数值。',
  },
  {
    date: '2026-11-27',
    ver: 'V1.0',
    type: 'new',
    typeLabel: '实装',
    heroId: 'cow',
    heroName: '大脚牛',
    text: '点名定稿并实装：大长腿 / 深蹲 / 飞踢 / 牛气冲天。',
  },
  {
    date: '2026-11-25',
    ver: 'V1.1',
    type: 'rework',
    typeLabel: '重做',
    heroId: 'monkey',
    heroName: '轮椅大圣',
    text: '技能重做：香蕉回血与满血加速、香蕉皮改魔法伤害、2 技能改为扔棍阻隔地形、3 技能横扫带永久棍长成长。',
  },
  {
    date: '2026-11-25',
    ver: 'V1.1',
    type: 'adjust',
    typeLabel: '调整',
    heroId: 'paperboy',
    heroName: '纸札人',
    text: '定位修正为混合·真伤辅助（「晦气」引爆为目标最大生命百分比真实伤害）。',
  },
  {
    date: '2026-11-25',
    ver: 'V1.0',
    type: 'new',
    typeLabel: '定稿',
    heroId: 'xuesong',
    heroName: '雪松老师',
    text: '点名定稿：警告铁锹 / 挖土 / 立定撑篙 / 颠勺铁锹。',
  },
  {
    date: '2026-11-25',
    ver: 'V1.0',
    type: 'new',
    typeLabel: '定稿',
    heroId: 'horseman',
    heroName: '半马人',
    text: '点名定稿：人马一体 / 践踏 / 嘶鸣 / 后腿蹬。',
  },
  {
    date: '2026-11-25',
    ver: 'V1.0',
    type: 'new',
    typeLabel: '定稿',
    heroId: 'stone',
    heroName: '小肥石',
    text: '点名定稿：祖传安全帽 / 练功 / 抓起来锤 / 自重跳。',
  },
  {
    date: '2026-11-25',
    ver: 'V1.0',
    type: 'new',
    typeLabel: '定稿',
    heroId: 'scallion',
    heroName: '葱仔仔',
    text: '点名定稿：飘逸刺头 / 葱锋 / 葱能爆发 / 葱击波。',
  },
  {
    date: '2026-11-25',
    ver: 'V1.0',
    type: 'new',
    typeLabel: '定稿',
    heroId: 'maggot',
    heroName: '活蛆',
    text: '点名定稿：分解者 / 喷吐 / 吸粪机 / 噗叽啪。',
  },
];

// 核心战斗与属性公式（与 src/02-data.js f5()、src/43-data-3.js 属性聚合与 Bo() 伤害结算保持一致）
const STAT_FORMULAS = [
  {
    title: '生命值',
    expr: '<i class="t-hp">生命值</i> = (基础生命 + 成长 × (等级 − 1) + 装备生命) × (1 + 生命%)',
    note: '等级上限 15 级，成长取英雄自己的 growth.hp。生命上限同时是许多技能与装备的放大系数（护盾、生命转攻、灼烧等）。',
    refs: [],
  },
  {
    title: '法力值与回蓝',
    expr: '<i class="t-mag">法力值</i> = 基础法力 + 成长 × (等级 − 1) + 装备法力<br><i class="t-mag">每秒回蓝</i> = (基础回蓝 + 0.2 × (等级 − 1)) × (1 + 回蓝%)',
    note: '蓝 buff 会额外大幅提升法力回复速度与冷却缩减。',
    refs: ['frost_insight'],
  },
  {
    title: '物理攻击',
    expr: '<i class="t-phys">物攻</i> = (基础物攻 + 成长 × (等级 − 1) + 装备物攻 + 最大生命 × 生命转攻%) × (1 + 物攻%)',
    note: '引擎先算最大生命再算物攻——「哑铃」这类生命转攻击的装备依赖该结算顺序。',
    refs: ['ad_up'],
  },
  {
    title: '法术强度',
    expr: '<i class="t-mag">法强</i> = 装备法强 × (1 + 法强%)',
    note: '裸装法强为 0，所有法强均来自装备、技能被动或消耗品。',
    refs: ['ap_up'],
  },
  {
    title: '护甲 / 魔抗',
    expr: '<i class="t-armor">护甲</i> = 基础护甲 + 成长 × (等级 − 1) + 装备护甲<br><i class="t-armor">魔抗</i> = 基础魔抗 + 成长 × (等级 − 1) + 装备魔抗',
    note: '双抗不参与百分比放大，直接参与核心减伤公式分母。',
    refs: ['armor_up', 'mr_up'],
  },
  {
    title: '攻击速度',
    expr: '<i class="t-ms">攻速</i> = min(2.5, 基础攻速 × (1 + 攻速成长 × (等级 − 1)) × max(0.2, 1 + 攻速加成))',
    note: '最低压到 20%，上限 2.5 次 / 秒。攻击间隔 = 1 / 攻速。',
    refs: ['attack_speed'],
  },
  {
    title: '移动速度',
    expr: '<i class="t-ms">移速</i> = max(1.2, (基础移速 + 固定移速) × max(0.1, 1 + 移速%) × (1 − 减速 × (1 − 减速抵抗)))',
    note: '减速按乘法结算，移速下限为 1.2 码/秒。',
    refs: ['slow', 'haste'],
  },
  {
    title: '暴击结算',
    expr: '<i class="t-crit">暴击率</i> = min(100%, 基础暴击率 + 装备暴击率)<br><i class="t-crit">暴击伤害</i> = 200% + 暴击伤害加成',
    note: '防御塔与小兵不吃暴击；必暴类效果（如大脚牛飞踢、智慧磁铁大招磁力俘获）会跳过概率判定。',
    refs: ['fengling_crit'],
  },
  {
    title: '普攻与技能伤害',
    expr: '<i class="t-phys">普攻</i> = 物攻 × 倍率 × (暴击 ? 暴伤 : 100%) + 附加伤害<br><i class="t-skill">技能</i> = 基础值 + 物攻% × 物攻 + 法强% × 法强 + 生命% × 生命',
    note: '附加物理 / 魔法 / 真实伤害作为独立事件各自结算减伤。',
    refs: [],
  },
  {
    title: '伤害减免（核心）',
    expr: '<i class="t-phys">物理伤害</i> × 600 / (600 + 护甲 × (1 − 物穿))<br><i class="t-mag">魔法伤害</i> × 600 / (600 + 魔抗 × (1 − 法穿))<br><i class="t-true">真实伤害</i> —— 无视双抗，不减免',
    note: '穿透上限 80%。抗性达到 600 时减伤恰好 50%，纯堆单抗边际递减明显，面对百分比穿透会大幅缩水。',
    refs: [],
  },
  {
    title: '减伤与护盾',
    expr: '<i class="t-dmg">实际伤害</i> = 抗性结算后伤害 × ∏(1 − 减伤)<br><i class="t-shield">护盾值</i> = 基础护盾 × (1 + 护盾效率)',
    note: '多条减伤连乘，上限 80%。护盾优先抵扣伤害，多面护盾按先到期先消耗顺序抵扣。',
    refs: ['dmg_reduction', 'shield'],
  },
  {
    title: '治疗、吸血与重伤',
    expr: '<i class="t-hp">实际治疗</i> = (基础值 + 最大生命 × 生命%) × (1 + 治疗加成) × (1 − 重伤)<br><i class="t-mag">技能吸血</i> = 技能实际伤害 × 技能吸血%',
    note: '重伤效果会直接压低目标的技能、装备与回复回血量；技能吸血对群体伤害同样生效，方便法系持续作战。',
    refs: ['hp_regen', 'grievous', 'fountain'],
  },
  {
    title: '韧性（缩短受控）',
    expr: '<i class="t-armor">实际控制时长</i> = 原始时长 × (1 − min(60%, 韧性))',
    note: '韧性对眩晕、定身、沉默与减速生效（上限 60%），但不能缩短击飞和压制时长。',
    refs: ['stun', 'root', 'slow'],
  },
];

// 辅助函数：推断 Buff 所属分类与所属英雄
const CC_BUFFS = new Set(['stun', 'airborne', 'root', 'slow', 'silence', 'blind']);
const JUNGLE_BUFFS = new Set(['frost_insight', 'ember_might', 'star_blessing']);
const ITEM_BUFFS = new Set([
  'ad_up', 'ap_up', 'armor_up', 'mr_up', 'hp_regen', 'mana_regen',
  'grievous', 'item_spellblade', 'item_burn', 'item_revive',
]);
const SYSTEM_BUFFS = new Set([
  'shield', 'haste', 'attack_speed', 'dmg_reduction', 'untargetable',
  'unstoppable', 'stasis', 'burn', 'recall', 'restore', 'fountain',
  'respawn_guard', 'tower_focus',
]);

const BUFF_HERO_PREFIX = [
  ['panyue_', 'panyue'],
  ['chijin_', 'chijin'],
  ['niumo_', 'niumo'],
  ['xingli_', 'xingli'],
  ['fengling_', 'fengling'],
  ['yeque_', 'yeque'],
  ['mushroom_', 'mushroom'],
  ['xuesong_', 'xuesong'],
  ['stone_', 'stone'],
  ['scallion_', 'scallion'],
  ['paperboy_', 'paperboy'],
  ['maggot_', 'maggot'],
  ['horseman_', 'horseman'],
  ['cow_', 'cow'],
  ['monkey_', 'monkey'],
  ['slime_', 'slime'],
  ['magnet_', 'magnet'],
  ['doll_', 'doll'],
  ['skeleton_', 'skeleton'],
  ['thunderdragon_', 'thunderdragon'],
  ['kangaroo_', 'kangaroo'],
];

function inferBuffMeta(id) {
  if (CC_BUFFS.has(id)) return { cat: 'cc', catLabel: '控制效果', heroId: null };
  if (JUNGLE_BUFFS.has(id)) return { cat: 'jungle', catLabel: '野区增益', heroId: null };
  if (ITEM_BUFFS.has(id)) return { cat: 'item', catLabel: '装备与消耗品', heroId: null };
  if (SYSTEM_BUFFS.has(id)) return { cat: 'system', catLabel: '通用增益与状态', heroId: null };
  for (const [pref, hid] of BUFF_HERO_PREFIX) {
    if (id.startsWith(pref)) return { cat: 'hero', catLabel: '英雄专属', heroId: hid };
  }
  return { cat: 'system', catLabel: '通用增益与状态', heroId: null };
}

function getBuffDescForCodex(id) {
  const sample = { id, stacks: 1, value: 0 };
  const raw = UB(sample);
  if (raw) return raw;
  return '战斗状态效果。';
}

function fmtRange(arr) {
  if (!Array.isArray(arr) || !arr.length) return String(arr ?? '');
  const a = arr[0];
  const b = arr[arr.length - 1];
  return a === b ? String(a) : `${a}~${b}`;
}

function formatSkillRich(text) {
  // 统一走 34-ui-2 的 descHtml：属性词上色挂图标、数字继承属性色。
  // 早先这里只把裸数字包 <b>，(+) 派生项按物攻/法强/生命三选一染色，和图鉴公式页不是一套读法。
  return descHtml(text);
}

function pickBuildItems(heroDef) {
  const hasTier2Boots = heroDef.build.some((id) => ln[id]?.category === 'boots' && ln[id]?.tier === 2);
  return heroDef.build.filter((id) => ln[id] && !(hasTier2Boots && id === 'boots')).slice(0, 6);
}

// 汇总全部图鉴条目（已实装从 Se 自动发现，规划中从 PLANNED_HEROES 读取）
function buildCodexEntries() {
  const liveIds = Ml.filter((id) => id in Se);
  // 防止有新英雄加入了 Se 但尚未写入 Ml 时遗漏
  for (const id of Object.keys(Se)) {
    if (!liveIds.includes(id)) liveIds.push(id);
  }
  const liveEntries = liveIds.map((id) => {
    const def = Se[id];
    const ex = CODEX_EXTRA[id] || {};
    // 若新英雄未在 CODEX_EXTRA 标明 dmgType，按基础攻击与技能定位自动推断
    const autoDmg = def.role === 'mage' ? 'mag' : 'phys';
    const baseGuide = getHeroGuide(id);
    const guide = {
      play: {
        strength: ex.play?.strength ?? baseGuide.play.strength,
        tips: Array.isArray(ex.play?.tips) ? ex.play.tips : baseGuide.play.tips,
      },
      counter: Array.isArray(ex.counter) ? ex.counter : baseGuide.counter,
    };
    return {
      id,
      live: true,
      name: def.name,
      title: def.title,
      role: def.role,
      roleName: def.roleName || ROLE_LABEL[def.role] || def.role,
      lane: def.lane,
      laneText: def.laneText || '',
      laneSub: def.laneSub || '',
      dmgType: ex.dmgType || autoDmg,
      origin: ex.origin || '',
      color: def.palette?.glow || '#8fe9ff',
      difficulty: def.difficulty || 2,
      one: ex.one || def.lore || '',
      why: ex.why || '',
      guide,
      def,
      portraitId: id,
    };
  });
  const liveSet = new Set(liveEntries.map((e) => e.id));
  const plannedEntries = PLANNED_HEROES.filter((p) => !liveSet.has(p.id)).map((p) => ({
    id: p.id,
    live: false,
    name: p.name,
    title: p.title,
    role: p.role,
    roleName: ROLE_LABEL[p.role] || p.role,
    lane: null,
    dmgType: p.dmgType,
    origin: '',
    color: p.color || '#8fb8ff',
    difficulty: 0,
    one: p.one,
    why: p.why,
    guide: getHeroGuide(p.id),
    def: null,
    planned: p,
    portraitId: p.portraitId || p.id,
  }));
  return [...liveEntries, ...plannedEntries];
}

const CODEX_CSS = Jn(`
.sf-dialog--codex {
  --sf-dialog-w: min(1160px, 96vw);
  height: min(88vh, 820px);
  max-height: 92vh;
}
.sf-dialog--codex .sf-dialog__body {
  display: flex; flex-direction: column; padding: 0; overflow: hidden; min-height: 0;
  background: #f5f7fd; color: #161d36;
}

.sf-cdx { display: flex; flex-direction: column; flex: 1; min-height: 0; overflow: hidden; color: #161d36; }
.sf-cdx__bar {
  display: flex; align-items: center; justify-content: space-between; gap: 10u;
  padding: 0 18u; flex: none;
  background: #ffffff;
  box-shadow: inset 0 -1px 0 rgba(30, 44, 96, 0.14);
}
.sf-cdx__bar .sf-tabs { box-shadow: none; flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; }
.sf-cdx__bar .sf-tabs::-webkit-scrollbar { display: none; }
.sf-cdx__sync {
  flex: none; display: inline-flex; align-items: center; gap: 6u;
  font-size: var(--sf-fs-xs); font-weight: 700; color: #4b5a82; letter-spacing: 0.04em; white-space: nowrap;
}
.sf-cdx__sync i { width: 7px; height: 7px; border-radius: 50%; background: #059669; box-shadow: 0 0 0 2px rgba(5, 150, 105, 0.18); }

.sf-cdx__pane { flex: 1; min-height: 0; overflow: hidden; display: flex; flex-direction: column; background: #f5f7fd; }

/* ── 顶部筛选工具条 ── */
.sf-cdx__tools {
  display: flex; flex-wrap: wrap; align-items: center; gap: 8u 10u;
  padding: 10u 18u; flex: none;
  background: #eef2fb;
  box-shadow: inset 0 -1px 0 rgba(30, 44, 96, 0.12);
}
.sf-cdx__search {
  flex: 1 1 180px; min-width: 140px; max-width: 260px; height: max(32px, 34u);
  padding: 0 11u; border-radius: 7u; border: 1.5px solid rgba(30, 44, 96, 0.22);
  background: #ffffff; color: #161d36;
  font: inherit; font-size: var(--sf-fs-sm); font-weight: 600; outline: none;
  transition: border-color 0.14s linear, box-shadow 0.14s linear;
}
.sf-cdx__search:focus { border-color: #6d28d9; box-shadow: 0 0 0 2px rgba(109, 40, 217, 0.16); }
.sf-cdx__search::placeholder { color: #7584a8; }

.sf-cdx__chips { display: flex; flex-wrap: wrap; align-items: center; gap: 5u; }
.sf-cdx__chip {
  height: max(28px, 30u); padding: 0 11u; border-radius: 6u;
  border: 1px solid rgba(30, 44, 96, 0.2); background: #ffffff;
  color: #2d3859; font: inherit; font-size: var(--sf-fs-xs); font-weight: 700;
  letter-spacing: 0.04em; cursor: pointer; white-space: nowrap;
  transition: color 0.12s, background 0.12s, border-color 0.12s;
}
.sf-cdx__chip:hover { color: #5b21b6; border-color: rgba(109, 40, 217, 0.45); background: #f5f0ff; }
.sf-cdx__chip.is-on {
  color: #ffffff; background: linear-gradient(180deg, #7c3aed, #5b21b6); border-color: #4c1d95;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);
}

.sf-cdx__viewbtn { margin-left: auto; display: flex; gap: 4u; }

/* ── 英雄主视图：左列表 + 右详情 ── */
.sf-cdx__split {
  flex: 1; min-height: 0; display: grid;
  grid-template-columns: clamp(206px, 260u, 30%) minmax(0, 1fr);
}
.sf-cdx__list {
  min-height: 0; overflow-y: auto; padding: 10u 10u 14u 14u;
  display: flex; flex-direction: column; gap: 6u;
  background: #eaeff9;
  box-shadow: inset -1px 0 0 rgba(30, 44, 96, 0.12);
}
.sf-cdx__item {
  --hc: #6d28d9;
  position: relative; display: flex; align-items: center; gap: 10u;
  padding: 7u 10u; border: 1px solid rgba(30, 44, 96, 0.14); border-radius: 8u;
  background: #ffffff;
  color: #161d36; text-align: left; cursor: pointer;
  box-shadow: 0 1px 3px rgba(22, 29, 54, 0.05);
  transition: border-color 0.14s, background 0.14s, box-shadow 0.14s;
}
.sf-cdx__item::before {
  content: ''; position: absolute; left: 0; top: 5u; bottom: 5u; width: 3.5px; border-radius: 2px;
  background: var(--hc); opacity: 0.78;
}
.sf-cdx__item:hover { border-color: rgba(109, 40, 217, 0.4); background: #faf8ff; }
.sf-cdx__item.is-active {
  border-color: #6d28d9;
  background: linear-gradient(90deg, #f3eeff, #ffffff);
  box-shadow: 0 0 0 1px rgba(109, 40, 217, 0.2), 0 3px 10px rgba(91, 33, 182, 0.1);
}
.sf-cdx__item.is-active::before { opacity: 1; width: 4px; background: #6d28d9; }
.sf-cdx__item.is-plan { border-style: dashed; background: #f8fafe; opacity: 0.92; }
.sf-cdx__item-pic { width: max(36px, 40u); height: max(36px, 40u); flex: none; border-radius: 7u; }
.sf-cdx__item-ph {
  width: max(36px, 40u); height: max(36px, 40u); flex: none; border-radius: 7u;
  display: grid; place-items: center; font-weight: 800; font-size: var(--sf-fs-md);
  color: color-mix(in srgb, var(--hc) 55%, #161d36);
  background: color-mix(in srgb, var(--hc) 14%, #eef2fa);
  border: 1px solid color-mix(in srgb, var(--hc) 40%, rgba(30, 44, 96, 0.18));
}
.sf-cdx__item-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2u; }
.sf-cdx__item-row { display: flex; align-items: center; gap: 6u; min-width: 0; }
.sf-cdx__item-name { font-weight: 800; font-size: var(--sf-fs-md); color: #161d36; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sf-cdx__item.is-active .sf-cdx__item-name { color: #4c1d95; }
.sf-cdx__item-sub { font-size: var(--sf-fs-xs); font-weight: 600; color: #54638a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sf-cdx__dot { width: 7px; height: 7px; border-radius: 50%; flex: none; margin-left: auto; background: #059669; }
.sf-cdx__dot.is-plan { background: transparent; border: 1.5px solid #d97706; }

/* ── 右侧英雄完整档案 ── */
.sf-cdx__detail {
  min-height: 0; overflow-y: auto; padding: 16u 20u 24u;
  display: flex; flex-direction: column; gap: 14u;
  background: #f6f8fe;
}
.sf-cdx__herohead {
  --hc: #6d28d9;
  position: relative; display: grid; grid-template-columns: max(74px, 86u) minmax(0, 1fr); gap: 14u 16u;
  padding: 15u 18u; border-radius: 12u; overflow: hidden;
  background: linear-gradient(135deg, color-mix(in srgb, var(--hc) 12%, #ffffff), #ffffff 65%);
  border: 1.5px solid color-mix(in srgb, var(--hc) 34%, rgba(30, 44, 96, 0.16));
  box-shadow: 0 4px 14px rgba(22, 29, 54, 0.06);
}
.sf-cdx__herohead::before {
  content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4.5px; background: var(--hc);
}
.sf-cdx__heropic { width: max(74px, 86u); height: max(74px, 86u); border-radius: 10u; box-shadow: 0 0 0 2px color-mix(in srgb, var(--hc) 55%, rgba(30, 44, 96, 0.25)); }
.sf-cdx__heroph {
  width: max(74px, 86u); height: max(74px, 86u); border-radius: 10u;
  display: grid; place-items: center; font-size: 32px; font-weight: 900;
  color: color-mix(in srgb, var(--hc) 58%, #161d36);
  background: color-mix(in srgb, var(--hc) 15%, #eef2fa);
  border: 1.5px solid color-mix(in srgb, var(--hc) 42%, rgba(30, 44, 96, 0.2));
}
.sf-cdx__herometa { display: flex; flex-direction: column; gap: 6u; min-width: 0; }
.sf-cdx__heroname { display: flex; align-items: baseline; flex-wrap: wrap; gap: 6u 10u; margin: 0; }
.sf-cdx__heroname b { font-size: max(20px, 26u); font-weight: 900; letter-spacing: 0.06em; color: #161d36; }
.sf-cdx__heroname span { font-size: var(--sf-fs-sm); color: color-mix(in srgb, var(--hc) 52%, #24194a); letter-spacing: 0.1em; font-weight: 800; }
.sf-cdx__heroname small { font-size: var(--sf-fs-xs); font-weight: 600; color: #54638a; }
.sf-cdx__badges { display: flex; flex-wrap: wrap; align-items: center; gap: 5u; }
.sf-cdx__state {
  display: inline-flex; align-items: center; height: 22px; padding: 0 8px; border-radius: 5px;
  font-size: 11px; font-weight: 800; letter-spacing: 0.04em;
  color: #047857; background: #d1fae5; border: 1px solid rgba(5, 150, 105, 0.32);
}
.sf-cdx__state.is-plan { color: #b45309; background: #fef3c7; border-color: rgba(217, 119, 6, 0.35); }
.sf-cdx__dmgtag {
  display: inline-flex; align-items: center; height: 22px; padding: 0 8px; border-radius: 5px;
  font-size: 11px; font-weight: 800; letter-spacing: 0.04em;
  color: var(--dc); background: color-mix(in srgb, var(--dc) 11%, #ffffff);
  border: 1px solid color-mix(in srgb, var(--dc) 34%, transparent);
}
.sf-cdx__one { margin: 2u 0 0; font-size: var(--sf-fs-md); font-weight: 700; color: #243056; line-height: 1.5; }

/* ── 等级属性试算与能力条 ── */
.sf-cdx__statbox {
  padding: 13u 15u; border-radius: 10u;
  background: #ffffff; border: 1px solid rgba(30, 44, 96, 0.14);
  box-shadow: 0 2px 8px rgba(22, 29, 54, 0.04);
  display: flex; flex-direction: column; gap: 10u;
}
.sf-cdx__lvbar { display: flex; align-items: center; gap: 10u; flex-wrap: wrap; }
.sf-cdx__lvbar b { font-family: var(--sf-font-num); font-size: var(--sf-fs-md); font-weight: 900; color: #5b21b6; min-width: 56px; }
.sf-cdx__lvbar input[type='range'] { flex: 1; min-width: 120px; accent-color: #6d28d9; cursor: pointer; }
.sf-cdx__lvbar small { font-size: var(--sf-fs-xs); font-weight: 600; color: #54638a; }
.sf-cdx__statgrid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(128px, 1fr)); gap: 6u 10u;
}
.sf-cdx__statcell {
  display: flex; flex-direction: column; gap: 1u; padding: 7u 10u; border-radius: 7u;
  background: #f4f6fc; border: 1px solid rgba(30, 44, 96, 0.1);
}
.sf-cdx__statcell span { font-size: var(--sf-fs-xs); font-weight: 700; color: #54638a; }
.sf-cdx__statcell b { font-family: var(--sf-font-num); font-size: var(--sf-fs-md); font-weight: 900; color: #161d36; }
.sf-cdx__statcell em { font-style: normal; font-family: var(--sf-font-num); font-size: 11px; font-weight: 600; color: #64749c; }

.sf-cdx__dims {
  display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8u;
  padding-top: 10u; border-top: 1px solid rgba(30, 44, 96, 0.1);
}
.sf-cdx__dim { display: flex; flex-direction: column; gap: 4u; }
.sf-cdx__dim-top { display: flex; justify-content: space-between; font-size: var(--sf-fs-xs); font-weight: 700; color: #3b4a74; }
.sf-cdx__dim-top b { font-family: var(--sf-font-num); color: #5b21b6; font-weight: 900; }
.sf-cdx__dim-bar { height: 6px; border-radius: 3px; background: #e2e8f6; overflow: hidden; }
.sf-cdx__dim-bar i { display: block; height: 100%; background: linear-gradient(90deg, #8b5cf6, #5b21b6); }

/* ── 全部技能一览 ── */
.sf-cdx__sklist { display: flex; flex-direction: column; gap: 8u; }
.sf-cdx__sk {
  display: grid; grid-template-columns: max(42px, 46u) minmax(0, 1fr); gap: 12u;
  padding: 11u 13u; border-radius: 9u;
  background: #ffffff; border: 1px solid rgba(30, 44, 96, 0.14);
  box-shadow: 0 2px 6px rgba(22, 29, 54, 0.04);
}
.sf-cdx__sk-ico { width: max(42px, 46u); height: max(42px, 46u); flex: none; }
.sf-cdx__sk-ico .sf-slot { --sf-slot: max(42px, 46u); }
.sf-cdx__sk-ico.is-passive .sf-slot { border-radius: 50%; }
.sf-cdx__sk-ph {
  width: max(42px, 46u); height: max(42px, 46u); border-radius: 8u;
  display: grid; place-items: center; font-family: var(--sf-font-num); font-weight: 800;
  color: #5b21b6; border: 1.5px dashed rgba(109, 40, 217, 0.42);
  background: #f5f0ff;
}
.sf-cdx__sk-body { min-width: 0; display: flex; flex-direction: column; gap: 4u; }
.sf-cdx__sk-head { display: flex; align-items: center; flex-wrap: wrap; gap: 6u 8u; }
.sf-cdx__sk-slot {
  font-size: 11px; font-weight: 800; padding: 1px 7px; border-radius: 4px;
  color: #5b21b6; background: #ede9fe;
  border: 1px solid rgba(109, 40, 217, 0.3);
}
.sf-cdx__sk-name { font-weight: 900; font-size: var(--sf-fs-md); color: #161d36; letter-spacing: 0.04em; }
.sf-cdx__sk-cast { margin-left: auto; font-size: var(--sf-fs-xs); font-weight: 700; color: #54638a; }
.sf-cdx__sk-meta { display: flex; flex-wrap: wrap; gap: 5u; }
.sf-cdx__sk-brief { margin: 2u 0 0; font-size: var(--sf-fs-sm); font-weight: 700; color: #1b2452; line-height: 1.55; }
.sf-cdx__sk-desc { margin: 0; font-size: var(--sf-fs-sm); color: #36446b; line-height: 1.65; }
.sf-cdx__sk-desc b { font-family: var(--sf-font-num); font-weight: 800; color: #4c1d95; }
.sf-cdx__sk-desc i { font-style: normal; font-weight: 800; white-space: nowrap; }
.sf-cdx__sk-desc i[data-k='ad'] { color: #c2410c; }
.sf-cdx__sk-desc i[data-k='ap'] { color: #2563eb; }
.sf-cdx__sk-desc i[data-k='hp'] { color: #047857; }

/* ── 设计思路 & 出装 & 单英雄改动 ── */
.sf-cdx__why {
  padding: 11u 15u; border-radius: 9u;
  background: #ffffff; border: 1px solid rgba(30, 44, 96, 0.14); border-left: 3.5px solid #6d28d9;
  font-size: var(--sf-fs-sm); color: #2d3859; line-height: 1.7;
}
.sf-cdx__why b { display: block; margin-bottom: 4u; font-size: var(--sf-fs-xs); font-weight: 900; letter-spacing: 0.14em; color: #5b21b6; }
.sf-cdx__tips {
  padding: 10u 13u; border-radius: 9u; display: flex; gap: 8u; align-items: flex-start;
  background: #f0f4ff; border: 1px solid rgba(37, 99, 235, 0.22);
  font-size: var(--sf-fs-sm); font-weight: 600; color: #1e2a4d; line-height: 1.6;
}
.sf-cdx__tips .sf-i { flex: none; margin-top: 2px; color: #2563eb; }

/* ── 玩法推荐 & 对抗提示 ── */
.sf-cdx__guides {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10u;
}
.sf-cdx__guide {
  padding: 12u 14u; border-radius: 10u;
  display: flex; flex-direction: column; gap: 7u;
  background: #ffffff; border: 1px solid rgba(30, 44, 96, 0.14);
  border-top: 3px solid var(--gc, #6d28d9);
}
.sf-cdx__guide--play { --gc: #047857; }
.sf-cdx__guide--counter { --gc: #dc2626; }
.sf-cdx__guide-h {
  display: flex; align-items: center; gap: 6u;
  font-size: var(--sf-fs-xs); font-weight: 900; letter-spacing: 0.12em; color: var(--gc);
}
.sf-cdx__guide-sum {
  margin: 0; padding: 6u 9u; border-radius: 6u;
  background: color-mix(in srgb, var(--gc) 9%, #ffffff); border-left: 2.5px solid var(--gc);
  font-size: var(--sf-fs-sm); font-weight: 700; color: #161d36; line-height: 1.5;
}
.sf-cdx__guide-sum em {
  font-style: normal; font-size: var(--sf-fs-xs); font-weight: 800;
  color: var(--gc); margin-right: 6u;
}
.sf-cdx__guide-list {
  margin: 0; padding: 0; list-style: none;
  display: flex; flex-direction: column; gap: 5u;
}
.sf-cdx__guide-list li {
  display: flex; align-items: baseline; gap: 7u;
  font-size: var(--sf-fs-sm); color: #2d3859; line-height: 1.55;
}
.sf-cdx__guide-list li i {
  flex: none; font-style: normal; font-family: var(--sf-font-num);
  font-size: 11px; font-weight: 800; color: var(--gc);
  width: 18px; height: 18px; border-radius: 4px;
  display: inline-grid; place-items: center;
  background: color-mix(in srgb, var(--gc) 14%, #ffffff);
}
.sf-cdx__guide-empty {
  margin: 2u 0 0; font-size: var(--sf-fs-xs); color: #7584a8;
}
@media (max-width: 780px) {
  .sf-cdx__guides { grid-template-columns: 1fr; }
}

/* ── 3×6 定位矩阵 ── */
.sf-cdx__matwrap { flex: 1; min-height: 0; overflow: auto; padding: 14u 18u 24u; background: #f5f7fd; }
.sf-cdx__matrix {
  display: grid; grid-template-columns: 96px repeat(6, minmax(126px, 1fr)); gap: 1px;
  background: rgba(30, 44, 96, 0.16); border: 1px solid rgba(30, 44, 96, 0.18); border-radius: 10u; overflow: hidden;
  box-shadow: 0 4px 16px rgba(22, 29, 54, 0.06);
}
.sf-cdx__mh {
  background: #e9eefb; padding: 10u 6u; text-align: center;
  font-size: var(--sf-fs-xs); font-weight: 900; color: #1b2452; letter-spacing: 0.1em;
  display: flex; align-items: center; justify-content: center; gap: 5u;
}
.sf-cdx__mr {
  background: #f2f5fc; padding: 10u 6u;
  display: grid; place-items: center; text-align: center;
  font-size: var(--sf-fs-sm); font-weight: 900; color: var(--dc); letter-spacing: 0.06em;
}
.sf-cdx__mc {
  background: #ffffff; padding: 7u; display: flex; flex-direction: column; gap: 4u;
  min-height: 70px; justify-content: center;
}
.sf-cdx__mc.is-empty { align-items: center; color: #94a3c4; font-size: var(--sf-fs-xs); background: #fafbfe; }
.sf-cdx__mrow {
  --hc: #6d28d9;
  display: flex; align-items: center; gap: 6u; padding: 4u 6u; border-radius: 6u;
  border: 1px solid rgba(30, 44, 96, 0.1); background: #f8faff;
  color: #161d36; cursor: pointer; text-align: left; font: inherit;
  transition: background 0.12s, border-color 0.12s;
}
.sf-cdx__mrow:hover { background: #f3eeff; border-color: #6d28d9; color: #4c1d95; }
.sf-cdx__mrow-pic { width: 22px; height: 22px; border-radius: 5px; flex: none; }
.sf-cdx__mrow-ph {
  width: 22px; height: 22px; border-radius: 5px; flex: none; display: grid; place-items: center;
  font-size: 10px; font-weight: 800; color: #4c1d95; background: #ede9fe;
}
.sf-cdx__mrow b { font-size: 12px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sf-cdx__mlegend {
  display: flex; flex-wrap: wrap; gap: 14u; margin-top: 10u; font-size: var(--sf-fs-xs); font-weight: 700; color: #4b5a82;
}
.sf-cdx__mlegend span { display: inline-flex; align-items: center; gap: 6u; }

/* ── Buff 总表 ── */
.sf-cdx__scroll { flex: 1; min-height: 0; overflow-y: auto; padding: 14u 18u 24u; display: flex; flex-direction: column; gap: 16u; background: #f5f7fd; }
.sf-cdx__bgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 9u; }
.sf-cdx__bcard {
  --bk: #2563eb;
  display: grid; grid-template-columns: 40px minmax(0, 1fr); gap: 10u;
  padding: 11u 13u; border-radius: 9u;
  background: #ffffff; border: 1px solid rgba(30, 44, 96, 0.14); border-left: 3.5px solid var(--bk);
  box-shadow: 0 2px 6px rgba(22, 29, 54, 0.04);
  transition: box-shadow 0.2s, border-color 0.2s;
}
.sf-cdx__bcard.is-flash { box-shadow: 0 0 0 2px #6d28d9, 0 6px 18px rgba(109, 40, 217, 0.2); }
.sf-cdx__bico { width: 40px; height: 40px; border-radius: 8u; overflow: hidden; flex: none; background: #17203d; }
.sf-cdx__bico svg { width: 100%; height: 100%; display: block; }
.sf-cdx__bhead { display: flex; align-items: center; gap: 6u; flex-wrap: wrap; }
.sf-cdx__bhead b { font-size: var(--sf-fs-md); font-weight: 800; color: #161d36; }
.sf-cdx__bkind {
  font-size: 10px; font-weight: 800; padding: 1px 6px; border-radius: 4px;
  color: color-mix(in srgb, var(--bk) 62%, #161d36);
  background: color-mix(in srgb, var(--bk) 13%, #ffffff);
  border: 1px solid color-mix(in srgb, var(--bk) 35%, transparent);
}
.sf-cdx__bhero {
  margin-left: auto; border: 1px solid rgba(109, 40, 217, 0.28); border-radius: 5px;
  background: #f5f0ff; color: #5b21b6; font: inherit; font-size: 11px; font-weight: 800;
  padding: 1px 7px; cursor: pointer;
}
.sf-cdx__bhero:hover { border-color: #6d28d9; background: #ede9fe; }
.sf-cdx__beff { margin: 5u 0 0; font-size: var(--sf-fs-sm); color: #36446b; line-height: 1.55; }

/* ── 属性与公式 + 减伤速算器 ── */
.sf-cdx__calc {
  padding: 13u 16u; border-radius: 10u;
  background: linear-gradient(135deg, #f5f0ff, #ffffff);
  border: 1.5px solid rgba(109, 40, 217, 0.28);
  box-shadow: 0 3px 12px rgba(91, 33, 182, 0.07);
  display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 10u 16u; align-items: center;
}
.sf-cdx__calc-ctl { display: flex; flex-direction: column; gap: 4u; font-size: var(--sf-fs-xs); font-weight: 700; color: #3b4a74; }
.sf-cdx__calc-ctl b { font-family: var(--sf-font-num); color: #5b21b6; margin-left: 6u; font-size: var(--sf-fs-sm); font-weight: 900; }
.sf-cdx__calc-ctl input { accent-color: #6d28d9; cursor: pointer; }
.sf-cdx__calc-out {
  display: flex; flex-wrap: wrap; gap: 10u 16u; align-items: baseline;
  padding: 9u 13u; border-radius: 8u; background: #eef3ff; border: 1px solid rgba(37, 99, 235, 0.24);
}
.sf-cdx__calc-out span { font-size: var(--sf-fs-xs); font-weight: 700; color: #3b4a74; }
.sf-cdx__calc-out strong { font-family: var(--sf-font-num); font-size: var(--sf-fs-lg); font-weight: 900; color: #1d4ed8; margin-left: 4u; }

.sf-cdx__fgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 10u; }
.sf-cdx__fcard {
  padding: 13u 15u; border-radius: 10u;
  background: #ffffff; border: 1px solid rgba(30, 44, 96, 0.14);
  box-shadow: 0 2px 6px rgba(22, 29, 54, 0.04);
  display: flex; flex-direction: column; gap: 8u;
}
.sf-cdx__fcard h4 { margin: 0; font-size: var(--sf-fs-md); font-weight: 900; color: #1b2452; letter-spacing: 0.04em; }
.sf-cdx__expr {
  font-family: ui-monospace, Consolas, monospace; font-size: 12px; line-height: 1.85;
  padding: 9u 11u; border-radius: 7u; background: #17203d;
  border: 1px solid rgba(30, 44, 96, 0.25); color: #e2e8f8; overflow-wrap: anywhere;
}
.sf-cdx__expr i { font-style: normal; font-weight: 700; }
.sf-cdx__fnote { margin: 0; font-size: var(--sf-fs-xs); color: #36446b; line-height: 1.6; }
.sf-cdx__frefs { display: flex; flex-wrap: wrap; gap: 6u; }
.sf-cdx__bref {
  display: inline-flex; align-items: center; gap: 5u; padding: 3px 9px 3px 4px;
  border-radius: 6px; border: 1px solid rgba(30, 44, 96, 0.18); background: #f4f6fc;
  color: #2d3859; font: inherit; font-size: 11px; font-weight: 700; cursor: pointer;
}
.sf-cdx__bref:hover { border-color: #6d28d9; background: #f5f0ff; color: #4c1d95; }
.sf-cdx__bref i { width: 18px; height: 18px; border-radius: 4px; overflow: hidden; display: block; flex: none; background: #17203d; }
.sf-cdx__bref svg { width: 100%; height: 100%; display: block; }

/* 深色公式块内的语义高亮色 */
.sf-cdx .t-phys { color: #fb923c; }
.sf-cdx .t-mag { color: #60a5fa; }
.sf-cdx .t-true { color: #ffffff; }
.sf-cdx .t-hp { color: #4ade80; }
.sf-cdx .t-shield { color: #fcd34d; }
.sf-cdx .t-armor { color: #cbd5e1; }
.sf-cdx .t-ms { color: #5eead4; }
.sf-cdx .t-crit { color: #fdba74; }
.sf-cdx .t-dmg { color: #fda4af; }
.sf-cdx .t-skill { color: #e2e8f8; }

/* ── 更新日志 ── */
.sf-cdx__loglist { display: flex; flex-direction: column; gap: 8u; }
.sf-cdx__logrow {
  display: grid; grid-template-columns: 86px 56px 104px minmax(0, 1fr); gap: 8u 12u; align-items: baseline;
  padding: 10u 13u; border-radius: 9u;
  background: #ffffff; border: 1px solid rgba(30, 44, 96, 0.14);
  font-size: var(--sf-fs-sm);
}
.sf-cdx__logdate { font-family: var(--sf-font-num); font-size: var(--sf-fs-xs); font-weight: 700; color: #54638a; white-space: nowrap; }
.sf-cdx__logtag {
  display: inline-flex; align-items: center; justify-content: center; padding: 1px 6px; border-radius: 4px;
  font-size: 11px; font-weight: 800; letter-spacing: 0.04em;
  color: var(--lt); background: color-mix(in srgb, var(--lt) 12%, #ffffff);
  border: 1px solid color-mix(in srgb, var(--lt) 36%, transparent);
}
.sf-cdx__loghero {
  border: 0; background: none; padding: 0; text-align: left; font: inherit; font-weight: 800;
  color: #5b21b6; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.sf-cdx__loghero:hover { text-decoration: underline; }
.sf-cdx__loghero.is-static { color: #2d3859; cursor: default; }
.sf-cdx__loghero.is-static:hover { text-decoration: none; }
.sf-cdx__logtext { margin: 0; color: #2d3859; line-height: 1.6; }

/* ── 装备图鉴与多套出装方案 ── */
.sf-cdx__iico { flex: none; }
.sf-cdx__iico .sf-slot { --sf-slot: max(36px, 40u); border-radius: 7u; }
.sf-cdx__icost {
  margin-left: auto; flex: none; display: inline-flex; align-items: center; gap: 3u;
  font-family: var(--sf-font-num); font-size: var(--sf-fs-xs); font-weight: 800; color: #b45309;
}
.sf-cdx__icost .sf-i { width: 12px; height: 12px; }

.sf-cdx__ithead {
  --hc: #6d28d9;
  position: relative; display: grid; grid-template-columns: max(70px, 80u) minmax(0, 1fr) auto; gap: 12u 16u;
  align-items: center; padding: 14u 16u; border-radius: 12u;
  background: linear-gradient(135deg, color-mix(in srgb, var(--hc) 10%, #ffffff), #ffffff 68%);
  border: 1.5px solid color-mix(in srgb, var(--hc) 34%, rgba(30, 44, 96, 0.16));
  box-shadow: 0 4px 14px rgba(22, 29, 54, 0.06);
}
.sf-cdx__ithead::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4.5px; background: var(--hc); }
.sf-cdx__itpic .sf-slot { --sf-slot: max(68px, 78u); border-radius: 10u; }
.sf-cdx__itprice {
  display: inline-flex; align-items: center; gap: 5u; padding: 6u 12u; border-radius: 8u;
  background: #fffbeb; border: 1.5px solid rgba(217, 119, 6, 0.42);
  font-family: var(--sf-font-num); font-size: max(16px, 20u); font-weight: 900; color: #b45309;
}
.sf-cdx__itprice .sf-i { width: 18px; height: 18px; }

.sf-cdx__itstats { display: grid; grid-template-columns: repeat(auto-fill, minmax(156px, 1fr)); gap: 7u 10u; }
.sf-cdx__itstat {
  display: flex; align-items: center; gap: 7u; padding: 7u 10u; border-radius: 7u;
  background: #ffffff; border: 1px solid rgba(30, 44, 96, 0.14); font-size: var(--sf-fs-sm); color: #2d3859; font-weight: 600;
}
.sf-cdx__itstat .sf-dt-ico { width: 16px; height: 16px; flex: none; }
.sf-cdx__itstat b { margin-left: auto; font-family: var(--sf-font-num); font-weight: 900; color: #1d4ed8; }

.sf-cdx__itbox {
  padding: 11u 14u; border-radius: 9u;
  background: #ffffff; border: 1px solid rgba(30, 44, 96, 0.14);
  display: flex; flex-direction: column; gap: 5u;
}
.sf-cdx__itbox.is-passive { background: #fffbeb; border-color: rgba(217, 119, 6, 0.34); }
.sf-cdx__itbox.is-active { background: #f0f9ff; border-color: rgba(2, 132, 199, 0.34); }
.sf-cdx__itbox-h { display: flex; align-items: center; gap: 8u; font-weight: 900; font-size: var(--sf-fs-md); color: #161d36; }
.sf-cdx__itbox.is-passive .sf-cdx__itbox-h { color: #b45309; }
.sf-cdx__itbox.is-active .sf-cdx__itbox-h { color: #0369a1; }
.sf-cdx__itbox-cd { margin-left: auto; font-family: var(--sf-font-num); font-size: var(--sf-fs-xs); font-weight: 700; color: #54638a; }
.sf-cdx__itbox p { margin: 0; font-size: var(--sf-fs-sm); color: #2d3859; line-height: 1.6; }

.sf-cdx__itree {
  padding: 13u 14u; border-radius: 10u;
  background: #ffffff; border: 1px solid rgba(37, 99, 235, 0.22);
}
.sf-cdx__itree .sf-ctree__node {
  background: #f5f7fd; border-color: rgba(30, 44, 96, 0.18); color: #161d36;
}
.sf-cdx__itree .sf-ctree__node:hover { border-color: #6d28d9; background: #f3eeff; }
.sf-cdx__itree .sf-ctree__node.is-sel { border-color: #6d28d9; box-shadow: 0 0 0 1.5px rgba(109, 40, 217, 0.35); background: #ede9fe; }
.sf-cdx__itree .sf-ctree__name { color: #161d36; }
.sf-cdx__itree .sf-ctree__cost { color: #b45309; }
.sf-cdx__itree .sf-ctree__kids::before,
.sf-cdx__itree .sf-ctree__kids > .sf-ctree__branch::before,
.sf-cdx__itree .sf-ctree__kids > .sf-ctree__branch::after { background: rgba(37, 99, 235, 0.38); }
.sf-cdx .sf-into__btn {
  background: #ffffff; border-color: rgba(30, 44, 96, 0.18); color: #1e2a4d;
}
.sf-cdx .sf-into__btn:hover { background: #f3eeff; border-color: #6d28d9; color: #4c1d95; }
.sf-cdx .sf-into__btn b { color: #b45309; }

.sf-cdx__iheroes { display: flex; flex-wrap: wrap; gap: 7u; }
.sf-cdx__ihbtn {
  --hc: #6d28d9;
  display: inline-flex; align-items: center; gap: 6u; padding: 4u 10u 4u 5u; border-radius: 7u;
  border: 1px solid rgba(30, 44, 96, 0.18);
  background: #ffffff; color: #161d36; font: inherit; font-size: var(--sf-fs-xs); font-weight: 700;
  cursor: pointer; transition: border-color 0.12s, background 0.12s;
}
.sf-cdx__ihbtn:hover { border-color: #6d28d9; background: #f5f0ff; color: #4c1d95; }
.sf-cdx__ihbtn-pic { width: 24px; height: 24px; border-radius: 5px; flex: none; }
.sf-cdx__ihbtn-ph {
  width: 24px; height: 24px; border-radius: 5px; flex: none; display: grid; place-items: center;
  font-size: 12px; font-weight: 800; color: #4c1d95; background: #ede9fe;
}
.sf-cdx__ihbtn small { color: #54638a; font-weight: 600; }

.sf-cdx__builds { display: flex; flex-direction: column; gap: 8u; }
.sf-cdx__bpreset {
  display: flex; flex-direction: column; gap: 6u; padding: 10u 13u; border-radius: 9u;
  background: #ffffff; border: 1px solid rgba(30, 44, 96, 0.14);
}
.sf-cdx__bpreset-name {
  display: flex; align-items: center; justify-content: space-between; gap: 8u;
  font-size: var(--sf-fs-sm); font-weight: 800; color: #1b2452;
}
.sf-cdx__bpreset-name small { font-weight: 600; font-size: var(--sf-fs-xs); color: #54638a; }
.sf-cdx__bpreset .sf-build .sf-slot { cursor: pointer; transition: transform 0.12s, box-shadow 0.12s; }
.sf-cdx__bpreset .sf-build .sf-slot:hover { transform: translateY(-2px); box-shadow: 0 0 0 2px #6d28d9; }

/* 顶部「已实装 22 英雄 · 100 件装备 · 实时同步」在 844 宽的手机横屏上会被
   .sf-cdx__bar 的 overflow 直接切掉半句——宁可整条不显示，也不留半截字。 */
@media (max-width: 900px) {
  .sf-cdx__sync { display: none; }
}
@media (max-width: 780px) {
  .sf-cdx__split { grid-template-columns: 1fr; grid-template-rows: auto minmax(0, 1fr); }
  .sf-cdx__list {
    flex-direction: row; overflow-x: auto; overflow-y: hidden; padding: 8u 10u;
    box-shadow: inset 0 -1px 0 rgba(30, 44, 96, 0.12);
  }
  .sf-cdx__item { flex: none; width: 148px; padding: 6u 8u; }
  .sf-cdx__dims { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .sf-cdx__logrow { grid-template-columns: auto auto 1fr; }
  .sf-cdx__logtext { grid-column: 1 / -1; }
  .sf-cdx__ithead { grid-template-columns: 60px minmax(0, 1fr); }
  .sf-cdx__itprice { grid-column: 1 / -1; justify-self: start; }
}
`);

const LOG_TYPE_COLOR = {
  new: '#047857',
  buff: '#0284c7',
  nerf: '#dc2626',
  rework: '#7c3aed',
  adjust: '#b45309',
  optimize: '#2563eb',
};

function makeAvatar(host, entry, picCls, phCls) {
  if (entry.live && host) return Zh(host, entry.id, picCls);
  // 规划中英雄如果已有卡丁车编辑器头像，也尝试渲染
  if (host && entry.portraitId) {
    let url = '';
    try {
      url = host.portrait(entry.portraitId);
    } catch {
      url = '';
    }
    if (url) {
      const wrap = z('span', `sf-portrait is-loaded ${picCls}`);
      wrap.style.setProperty('--sf-hero-c', entry.color);
      const img = document.createElement('img');
      img.src = url;
      img.alt = entry.name;
      img.draggable = false;
      img.addEventListener('error', () => {
        wrap.replaceChildren(z('span', null, entry.name.slice(0, 1)));
      });
      wrap.appendChild(img);
      return wrap;
    }
  }
  return z('span', phCls, entry.name.slice(0, 1));
}

export function openCodex(root, opts = {}) {
  Zn('sf-codex', CODEX_CSS);
  Zn('sf-hud-shop', _G);
  Jx();
  const host = opts.host || null;
  const entries = buildCodexEntries();
  const entryMap = new Map(entries.map((e) => [e.id, e]));
  const liveCount = entries.filter((e) => e.live).length;
  const planCount = entries.length - liveCount;

  // 若传入的是占位皮 id，优先定位到该皮对应的规划英雄，否则定位到它的技能包英雄
  let initId = opts.initialHeroId || entries[0]?.id || 'chijin';
  if (!entryMap.has(initId)) {
    const sp = kartSpec(initId);
    initId = sp && entryMap.has(sp.kit) ? sp.kit : entries[0]?.id || 'chijin';
  }

  let activeTab = opts.initialTab || 'heroes';
  let heroView = 'detail'; // 'detail' | 'matrix'
  let selectedId = initId;
  let heroSearch = '';
  let statusFilter = 'all'; // 'all' | 'live' | 'plan'
  let roleFilter = 'all';
  let previewLv = 1;
  let selectedItemId = opts.initialItemId && ln[opts.initialItemId] ? opts.initialItemId : IB[0]?.id || 'steel_nail';
  let itemSearch = '';
  let itemCat = 'all';
  let itemTier = 'all';
  let itemSpecial = false;
  let buffSearch = '';
  let buffCat = 'all';
  let logFilter = 'all';

  const cleanups = [];
  const clearTips = () => {
    for (const fn of cleanups.splice(0)) fn();
  };

  const pane = z('div', 'sf-cdx__pane');
  const tabs = W8({
    tabs: [
      { id: 'heroes', label: `英雄图鉴 (${entries.length})`, icon: Vt('codex') },
      { id: 'items', label: `装备图鉴 (${IB.length})`, icon: Vt('shop') },
      { id: 'buffs', label: `状态效果 (${Object.keys(T3).length})`, icon: Vt('spark') },
      { id: 'stats', label: '属性公式', icon: Vt('info') },
      { id: 'changelog', label: '更新日志', icon: Vt('clock') },
    ],
    value: activeTab,
    onChange: (id) => {
      activeTab = id;
      renderPane();
    },
  });

  const syncBadge = z(
    'span',
    'sf-cdx__sync',
    z('i'),
    `已实装 ${liveCount} 英雄 · ${IB.length} 件装备 · 实时同步游戏数值`,
  );

  const shell = z('div', 'sf-cdx', z('div', 'sf-cdx__bar', tabs.el, syncBadge), pane);

  function jumpToHero(id) {
    if (!entryMap.has(id)) return;
    selectedId = id;
    heroView = 'detail';
    statusFilter = 'all';
    roleFilter = 'all';
    heroSearch = '';
    activeTab = 'heroes';
    tabs.set('heroes');
    renderPane();
  }

  function jumpToItem(id) {
    if (!ln[id]) return;
    selectedItemId = id;
    itemCat = 'all';
    itemTier = 'all';
    itemSpecial = false;
    itemSearch = '';
    activeTab = 'items';
    tabs.set('items');
    renderPane();
  }

  function jumpToBuff(buffId) {
    activeTab = 'buffs';
    buffCat = 'all';
    buffSearch = '';
    tabs.set('buffs');
    renderPane();
    requestAnimationFrame(() => {
      const card = pane.querySelector(`[data-buff="${buffId}"]`);
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.add('is-flash');
        window.setTimeout(() => card.classList.remove('is-flash'), 1400);
      }
    });
  }

  function renderHeroDetail(container, entry) {
    clearTips();
    container.textContent = '';
    if (!entry) {
      container.appendChild(z('p', 'sf-dim', '没有符合筛选条件的英雄。'));
      return;
    }
    container.style.setProperty('--hc', entry.color);
    const dmgInfo = DMG_ROWS.find((r) => r.id === entry.dmgType) || DMG_ROWS[0];

    // 1. 头部档案卡片
    const pic = makeAvatar(host, entry, 'sf-cdx__heropic', 'sf-cdx__heroph');
    const stateEl = z('span', `sf-cdx__state${entry.live ? '' : ' is-plan'}`, entry.live ? '已实装' : '规划中');
    const dmgEl = z('span', 'sf-cdx__dmgtag', dmgInfo.badge);
    dmgEl.style.setProperty('--dc', dmgInfo.color);

    const badges = z(
      'div',
      'sf-cdx__badges',
      stateEl,
      dmgEl,
      za(entry.roleName, 'gold', Ar(entry.role)),
      entry.lane ? za(entry.laneText || S3[entry.lane], 'cyan', k3(entry.lane)) : null,
      entry.laneSub ? za(`副 ${entry.laneSub}`, 'mute') : null,
      entry.live
        ? za(
            entry.def.attackType === 'both' ? '远程 / 近战' : entry.def.attackType === 'melee' ? '近战' : '远程',
            'mute',
          )
        : null,
      entry.live ? T4(entry.difficulty) : null,
    );

    const head = z(
      'div',
      'sf-cdx__herohead',
      pic,
      z(
        'div',
        'sf-cdx__herometa',
        z(
          'h3',
          'sf-cdx__heroname',
          z('b', null, entry.name),
          z('span', null, entry.title),
          entry.origin ? z('small', null, `(${entry.origin})`) : null,
        ),
        badges,
        entry.one ? z('p', 'sf-cdx__one', entry.one) : null,
      ),
    );
    head.style.setProperty('--hc', entry.color);
    container.appendChild(head);

    // 2. 已实装英雄：互动等级属性试算 + 五维能力条
    if (entry.live) {
      const def = entry.def;
      const lvLabel = z('b', null, `Lv.${previewLv}`);
      const lvInput = document.createElement('input');
      lvInput.type = 'range';
      lvInput.min = '1';
      lvInput.max = String(eh);
      lvInput.step = '1';
      lvInput.value = String(previewLv);
      lvInput.setAttribute('aria-label', '预览英雄等级');

      const statGrid = z('div', 'sf-cdx__statgrid');
      const renderStats = (lv) => {
        lvLabel.textContent = `Lv.${lv}`;
        const st = f5(def, lv);
        const g = def.growth;
        const rows = [
          ['最大生命', Math.round(st.maxHp), `+${g.hp}/级`],
          ['最大法力', Math.round(st.maxMana), `+${g.mana}/级`],
          ['物理攻击', Math.round(st.ad), `+${g.ad}/级`],
          ['护甲', Math.round(st.armor), `+${g.armor}/级`],
          ['魔抗', Math.round(st.mr), `+${g.mr}/级`],
          ['攻击速度', st.attackSpeed.toFixed(2), `+${Math.round(g.attackSpeedPct * 100)}%/级`],
          ['移动速度', st.moveSpeed.toFixed(2), '基础移速'],
          ['普攻射程', st.attackRange.toFixed(2), def.attackType === 'melee' ? '近战' : '远程'],
          ['生命回复', `${st.hpRegen.toFixed(1)}/s`, '+0.6/级'],
          ['法力回复', `${st.manaRegen.toFixed(1)}/s`, '+0.2/级'],
        ];
        statGrid.textContent = '';
        for (const [k, v, delta] of rows) {
          statGrid.appendChild(z('div', 'sf-cdx__statcell', z('span', null, k), z('b', null, String(v)), z('em', null, delta)));
        }
      };
      lvInput.addEventListener('input', () => {
        previewLv = Number(lvInput.value) || 1;
        renderStats(previewLv);
      });
      renderStats(previewLv);

      const dimsWrap = z('div', 'sf-cdx__dims');
      const radar = hH[entry.id];
      if (radar) {
        for (const key of Ad) {
          const val = radar[key] ?? 5;
          const barFill = z('i');
          barFill.style.width = `${Math.max(8, Math.min(100, val * 10))}%`;
          dimsWrap.appendChild(
            z(
              'div',
              'sf-cdx__dim',
              z('div', 'sf-cdx__dim-top', z('span', null, fH[key]), z('b', null, val.toFixed(1))),
              z('div', 'sf-cdx__dim-bar', barFill),
            ),
          );
        }
      }

      container.appendChild(z('h4', 'sf-heading', '实时属性与等级成长'));
      container.appendChild(
        z(
          'div',
          'sf-cdx__statbox',
          z('div', 'sf-cdx__lvbar', lvLabel, lvInput, z('small', null, '拖动查看 1~15 级真实数值（裸装）')),
          statGrid,
          radar ? dimsWrap : null,
        ),
      );
    }

    // 3. 全部技能一览（已实装从 Se 实时格式化，规划中展示概念方案）
    container.appendChild(z('h4', 'sf-heading', entry.live ? '技能详表（实时数值）' : '概念技能方案（规划中）'));
    const skList = z('div', 'sf-cdx__sklist');

    if (entry.live) {
      const def = entry.def;
      for (const slot of SLOT_LIST) {
        const isPassive = slot === 'passive';
        const sk = isPassive ? def.passive : def.skills[slot];
        const icoWrap = z('div', `sf-cdx__sk-ico${isPassive ? ' is-passive' : ''}`, ro(Ia(entry.id, slot)));
        const tagsHtml = ty(slot, sk.tags);
        const tagSpan = z('span');
        tagSpan.innerHTML = tagsHtml;

        const metaRow = z('div', 'sf-cdx__sk-meta');
        if (!isPassive) {
          const rangeText = Y1(sk.cast);
          metaRow.append(
            za(`冷却 ${fmtRange(sk.cooldown)} 秒`, 'cyan', Vt('clock')),
            za(`消耗 ${fmtRange(sk.manaCost)}`, 'blue', Vt('mana')),
            rangeText ? za(rangeText, 'mute') : null,
          );
        } else {
          const tagInfo = ck(slot, sk.tags);
          if (tagInfo) metaRow.append(za(dH[entry.role] ? '英雄被动' : '被动', 'cyan'));
        }

        const descP = z('p', 'sf-cdx__sk-desc');
        const fullText = sk.values ? US(sk) : sk.desc;
        descP.innerHTML = formatSkillRich(fullText);

        skList.appendChild(
          z(
            'div',
            'sf-cdx__sk',
            icoWrap,
            z(
              'div',
              'sf-cdx__sk-body',
              z(
                'div',
                'sf-cdx__sk-head',
                z('span', 'sf-cdx__sk-slot', SLOT_LABEL[slot]),
                z('span', 'sf-cdx__sk-name', sk.name),
                tagSpan,
                !isPassive ? z('span', 'sf-cdx__sk-cast', X1(sk.cast)) : null,
              ),
              sk.brief ? z('p', 'sf-cdx__sk-brief', sk.brief) : null,
              metaRow.childNodes.length ? metaRow : null,
              descP,
            ),
          ),
        );
      }
    } else {
      for (const sk of entry.planned.skills) {
        skList.appendChild(
          z(
            'div',
            'sf-cdx__sk',
            z('div', 'sf-cdx__sk-ph', SLOT_SHORT[sk.slot] || '?'),
            z(
              'div',
              'sf-cdx__sk-body',
              z(
                'div',
                'sf-cdx__sk-head',
                z('span', 'sf-cdx__sk-slot', SLOT_LABEL[sk.slot] || sk.slot),
                z('span', 'sf-cdx__sk-name', sk.name),
              ),
              (() => {
                const dp = z('p', 'sf-cdx__sk-desc');
                dp.innerHTML = formatSkillRich(sk.desc);
                return dp;
              })(),
            ),
          ),
        );
      }
    }
    container.appendChild(skList);

    // 4. 玩法推荐 & 对抗提示（仅在有实际内容时展示，避免无意义的空占位块）
    {
      const g = entry.guide || { play: { strength: '', tips: [] }, counter: [] };
      const hasPlay = !!(g.play.strength || g.play.tips.length);
      const hasCounter = g.counter.length > 0;
      if (hasPlay || hasCounter) {
        const cards = [];
        if (hasPlay) {
          const playCard = z('div', 'sf-cdx__guide sf-cdx__guide--play', z('div', 'sf-cdx__guide-h', '玩法推荐'));
          if (g.play.strength) {
            playCard.appendChild(z('p', 'sf-cdx__guide-sum', z('em', null, '优势'), g.play.strength));
          }
          if (g.play.tips.length) {
            const ul = z('ol', 'sf-cdx__guide-list');
            g.play.tips.forEach((tip, idx) => {
              ul.appendChild(z('li', null, z('i', null, String(idx + 1)), z('span', null, tip)));
            });
            playCard.appendChild(ul);
          }
          cards.push(playCard);
        }
        if (hasCounter) {
          const counterCard = z('div', 'sf-cdx__guide sf-cdx__guide--counter', z('div', 'sf-cdx__guide-h', '对抗提示'));
          const ul = z('ol', 'sf-cdx__guide-list');
          g.counter.forEach((tip, idx) => {
            ul.appendChild(z('li', null, z('i', null, String(idx + 1)), z('span', null, tip)));
          });
          counterCard.appendChild(ul);
          cards.push(counterCard);
        }
        container.appendChild(z('h4', 'sf-heading', '玩法推荐与对抗提示'));
        container.appendChild(z('div', 'sf-cdx__guides', ...cards));
      }
    }

    // 5. 设计思路 & 对局心得
    if (entry.why || (entry.live && entry.def.tips)) {
      container.appendChild(z('h4', 'sf-heading', '设计思路与上手提示'));
      if (entry.why) {
        container.appendChild(z('div', 'sf-cdx__why', z('b', null, 'DESIGN · 设计定位'), entry.why));
      }
      if (entry.live && entry.def.tips) {
        container.appendChild(z('div', 'sf-cdx__tips', _e(Vt('info')), z('span', null, entry.def.tips)));
      }
    }

    // 5. 推荐出装方案（仅已实装，展示全部可选方案，点装备直接跳到装备图鉴）
    if (entry.live) {
      const presets = getHeroBuilds(entry.id);
      if (presets.length) {
        container.appendChild(z('h4', 'sf-heading', `推荐出装方案 (${presets.length} 套 · 点装备看合成树)`));
        const buildsWrap = z('div', 'sf-cdx__builds');
        presets.forEach((preset, idx) => {
          const hasT2Boots = preset.items.some((id) => ln[id]?.category === 'boots' && ln[id]?.tier === 2);
          const list = preset.items.filter((id) => ln[id] && !(hasT2Boots && ln[id].category === 'boots' && ln[id].tier === 1)).slice(0, 6);
          const buildRow = z('div', 'sf-build');
          let cost = 0;
          for (const itemId of list) {
            const item = ln[itemId];
            cost += item.cost;
            const slotEl = ro(Po(itemId), { button: true, label: `${item.name}（点击看合成树）` });
            slotEl.dataset.sfSnd = 'select';
            slotEl.addEventListener('click', () => jumpToItem(itemId));
            cleanups.push(M0(slotEl, () => fk(item)));
            buildRow.appendChild(slotEl);
          }
          buildRow.appendChild(z('span', 'sf-build__cost sf-num', _e(Vt('gold')), String(cost)));
          buildsWrap.appendChild(
            z(
              'div',
              'sf-cdx__bpreset',
              z('div', 'sf-cdx__bpreset-name', z('span', null, `方案 ${idx + 1}：${preset.name}`), z('small', null, '对局商店内可随时切换')),
              buildRow,
            ),
          );
        });
        container.appendChild(buildsWrap);
      }
    }

    // 6. 该英雄的历史更新与平衡记录
    const heroLogs = CODEX_CHANGELOG.filter((l) => l.heroId === entry.id);
    if (heroLogs.length) {
      container.appendChild(z('h4', 'sf-heading', '改动与平衡记录'));
      const logBox = z('div', 'sf-cdx__loglist');
      for (const l of heroLogs) {
        const tag = z('span', 'sf-cdx__logtag', l.typeLabel);
        tag.style.setProperty('--lt', LOG_TYPE_COLOR[l.type] || '#f3cf85');
        logBox.appendChild(
          z(
            'div',
            'sf-cdx__logrow',
            z('span', 'sf-cdx__logdate', `${l.date} ${l.ver}`),
            tag,
            z('span', 'sf-cdx__loghero is-static', entry.name),
            z('p', 'sf-cdx__logtext', l.text),
          ),
        );
      }
      container.appendChild(logBox);
    }
  }

  function renderHeroesTab() {
    clearTips();
    pane.textContent = '';

    // 顶部筛选条
    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'sf-cdx__search';
    searchInput.placeholder = '搜索英雄名、技能、定位...';
    searchInput.value = heroSearch;

    const statusChips = z('div', 'sf-cdx__chips');
    const roleChips = z('div', 'sf-cdx__chips');
    const viewBtns = z('div', 'sf-cdx__viewbtn');

    const bodyWrap = z('div', 'sf-cdx__pane');

    const makeChip = (label, active, onClick) => {
      const b = z('button', `sf-cdx__chip${active ? ' is-on' : ''}`, label);
      b.type = 'button';
      b.dataset.sfSnd = 'click';
      b.addEventListener('click', onClick);
      return b;
    };

    const rebuildContent = () => {
      statusChips.textContent = '';
      for (const [val, label] of [
        ['all', `全部 (${entries.length})`],
        ['live', `已实装 (${liveCount})`],
        ['plan', `规划中 (${planCount})`],
      ]) {
        statusChips.appendChild(
          makeChip(label, statusFilter === val, () => {
            statusFilter = val;
            rebuildContent();
          }),
        );
      }

      roleChips.textContent = '';
      roleChips.appendChild(
        makeChip('全部职业', roleFilter === 'all', () => {
          roleFilter = 'all';
          rebuildContent();
        }),
      );
      for (const r of ROLE_ORDER) {
        roleChips.appendChild(
          makeChip(ROLE_LABEL[r], roleFilter === r, () => {
            roleFilter = r;
            rebuildContent();
          }),
        );
      }

      viewBtns.textContent = '';
      viewBtns.append(
        makeChip('详细档案', heroView === 'detail', () => {
          heroView = 'detail';
          rebuildContent();
        }),
        makeChip('3×6 定位矩阵', heroView === 'matrix', () => {
          heroView = 'matrix';
          rebuildContent();
        }),
      );

      const q = heroSearch.trim().toLowerCase();
      const filtered = entries.filter((e) => {
        if (statusFilter === 'live' && !e.live) return false;
        if (statusFilter === 'plan' && e.live) return false;
        if (roleFilter !== 'all' && e.role !== roleFilter) return false;
        if (!q) return true;
        const hay = [
          e.name,
          e.title,
          e.roleName,
          e.origin,
          e.one,
          e.live ? e.def.passive.name : '',
          e.live ? e.def.skills.s1.name : '',
          e.live ? e.def.skills.s2.name : '',
          e.live ? e.def.skills.ult.name : '',
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });

      bodyWrap.textContent = '';
      if (heroView === 'matrix') {
        const grid = z('div', 'sf-cdx__matrix');
        grid.appendChild(z('div', 'sf-cdx__mh', '伤害 \\ 定位'));
        for (const r of ROLE_ORDER) {
          grid.appendChild(z('div', 'sf-cdx__mh', _e(Ar(r)), ROLE_LABEL[r]));
        }
        for (const row of DMG_ROWS) {
          const rh = z('div', 'sf-cdx__mr', row.label);
          rh.style.setProperty('--dc', row.color);
          grid.appendChild(rh);
          for (const r of ROLE_ORDER) {
            const cellList = filtered.filter((e) => e.dmgType === row.id && e.role === r);
            if (!cellList.length) {
              grid.appendChild(z('div', 'sf-cdx__mc is-empty', '空缺'));
              continue;
            }
            const cell = z('div', 'sf-cdx__mc');
            for (const item of cellList) {
              const btn = z(
                'button',
                'sf-cdx__mrow',
                makeAvatar(host, item, 'sf-cdx__mrow-pic', 'sf-cdx__mrow-ph'),
                z('b', null, item.name),
                z('i', `sf-cdx__dot${item.live ? '' : ' is-plan'}`),
              );
              btn.type = 'button';
              btn.dataset.sfSnd = 'select';
              btn.style.setProperty('--hc', item.color);
              btn.title = `${item.name} · ${item.live ? '已实装' : '规划中'}（点击查看详情）`;
              btn.addEventListener('click', () => jumpToHero(item.id));
              cell.appendChild(btn);
            }
            grid.appendChild(cell);
          }
        }
        const legend = z(
          'div',
          'sf-cdx__mlegend',
          z('span', null, z('i', 'sf-cdx__dot'), '绿点：游戏内已实装（数据实时同步）'),
          z('span', null, z('i', 'sf-cdx__dot is-plan'), '橙圈：规划中英雄方案'),
          z('span', null, '点击矩阵中任意英雄即可打开完整技能与成长表'),
        );
        bodyWrap.appendChild(z('div', 'sf-cdx__matwrap sf-scroll', grid, legend));
        return;
      }

      if (!filtered.some((e) => e.id === selectedId) && filtered.length) {
        selectedId = filtered[0].id;
      }

      const listEl = z('div', 'sf-cdx__list sf-scroll');
      const detailEl = z('div', 'sf-cdx__detail sf-scroll');

      for (const item of filtered) {
        const btn = z(
          'button',
          `sf-cdx__item${item.id === selectedId ? ' is-active' : ''}${item.live ? '' : ' is-plan'}`,
          makeAvatar(host, item, 'sf-cdx__item-pic', 'sf-cdx__item-ph'),
          z(
            'div',
            'sf-cdx__item-info',
            z(
              'div',
              'sf-cdx__item-row',
              z('span', 'sf-cdx__item-name', item.name),
              z('i', `sf-cdx__dot${item.live ? '' : ' is-plan'}`),
            ),
            z('span', 'sf-cdx__item-sub', `${item.roleName} · ${item.title}`),
          ),
        );
        btn.type = 'button';
        btn.dataset.sfSnd = 'select';
        btn.style.setProperty('--hc', item.color);
        btn.addEventListener('click', () => {
          selectedId = item.id;
          listEl.querySelectorAll('.sf-cdx__item').forEach((el) => el.classList.remove('is-active'));
          btn.classList.add('is-active');
          renderHeroDetail(detailEl, item);
          detailEl.scrollTop = 0;
        });
        listEl.appendChild(btn);
      }

      renderHeroDetail(detailEl, filtered.find((e) => e.id === selectedId) || null);
      bodyWrap.appendChild(z('div', 'sf-cdx__split', listEl, detailEl));
    };

    searchInput.addEventListener('input', () => {
      heroSearch = searchInput.value;
      rebuildContent();
    });

    pane.append(z('div', 'sf-cdx__tools', searchInput, statusChips, roleChips, viewBtns), bodyWrap);
    rebuildContent();
  }

  function renderItemsTab() {
    clearTips();
    pane.textContent = '';

    const TIER_LABEL = { 1: '小件', 2: '中件', 3: '大件' };
    const CAT_COLOR = {
      attack: '#ff9666',
      magic: '#8aaeff',
      defense: '#6fe3a1',
      support: '#f3cf85',
      boots: '#5cd6f7',
      consumable: '#ff8ec7',
    };
    const CAT_ORDER = ['attack', 'magic', 'defense', 'support', 'boots', 'consumable'];

    // 反查每件装备被哪些已实装英雄的出装方案推荐
    const itemHeroMap = new Map();
    for (const e of entries) {
      if (!e.live) continue;
      for (const preset of getHeroBuilds(e.id)) {
        for (const iid of preset.items) {
          if (!ln[iid]) continue;
          let arr = itemHeroMap.get(iid);
          if (!arr) {
            arr = [];
            itemHeroMap.set(iid, arr);
          }
          if (!arr.some((x) => x.entry.id === e.id)) {
            arr.push({ entry: e, presetName: preset.name });
          }
        }
      }
    }

    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'sf-cdx__search';
    searchInput.placeholder = '搜索装备名、属性、被动或主动...';
    searchInput.value = itemSearch;

    const catChips = z('div', 'sf-cdx__chips');
    const tierChips = z('div', 'sf-cdx__chips');
    const bodyWrap = z('div', 'sf-cdx__pane');

    const makeChip = (label, active, onClick) => {
      const b = z('button', `sf-cdx__chip${active ? ' is-on' : ''}`, label);
      b.type = 'button';
      b.dataset.sfSnd = 'click';
      b.addEventListener('click', onClick);
      return b;
    };

    let listEl = null;
    let detailEl = null;

    const selectItem = (id) => {
      if (!ln[id]) return;
      selectedItemId = id;
      if (listEl) {
        const targetBtn = listEl.querySelector(`[data-item="${id}"]`);
        if (targetBtn) {
          listEl.querySelectorAll('.sf-cdx__item').forEach((el) => el.classList.remove('is-active'));
          targetBtn.classList.add('is-active');
          targetBtn.scrollIntoView({ block: 'nearest' });
          renderItemDetail(detailEl, ln[id]);
          detailEl.scrollTop = 0;
          return;
        }
      }
      // 如果被当前筛选条件挡住了，清筛选再跳过去
      itemCat = 'all';
      itemTier = 'all';
      itemSpecial = false;
      itemSearch = '';
      searchInput.value = '';
      rebuildItems();
    };

    const renderItemDetail = (container, it) => {
      clearTips();
      container.textContent = '';
      if (!it) {
        container.appendChild(z('p', 'sf-dim', '没有符合筛选条件的装备。'));
        return;
      }
      const hc = CAT_COLOR[it.category] || '#f3cf85';
      const tierText =
        it.category === 'consumable'
          ? `消耗品 · 最多叠 ${it.stack} 个`
          : it.category === 'boots'
            ? it.tier === 2
              ? '进阶鞋'
              : '基础鞋'
            : TIER_LABEL[it.tier] || '装备';

      const head = z(
        'div',
        'sf-cdx__ithead',
        z('div', 'sf-cdx__itpic', ro(Po(it.id))),
        z(
          'div',
          'sf-cdx__herometa',
          z('h3', 'sf-cdx__heroname', z('b', null, it.name)),
          z(
            'div',
            'sf-cdx__badges',
            za(u4[it.category] || it.category, 'gold'),
            za(tierText, 'cyan'),
            it.passive ? za(`被动：${it.passive.name}`, 'mute') : null,
            it.active ? za(`主动：${it.active.name}`, 'blue') : null,
          ),
        ),
        z('span', 'sf-cdx__itprice', _e(Vt('gold')), String(it.cost)),
      );
      head.style.setProperty('--hc', hc);
      container.appendChild(head);

      // 1. 基础属性
      const statRows = ek(it.stats);
      if (statRows.length) {
        container.appendChild(z('h4', 'sf-heading', '装备属性'));
        const stGrid = z('div', 'sf-cdx__itstats');
        for (const r of statRows) {
          const ico = z('i', 'sf-dt-ico');
          ico.innerHTML = traitIcon(r.key);
          stGrid.appendChild(z('div', 'sf-cdx__itstat', ico, z('span', null, r.label), z('b', null, r.value)));
        }
        container.appendChild(stGrid);
      }

      // 2. 被动 / 主动
      if (it.passive) {
        container.appendChild(z('h4', 'sf-heading', '唯一被动'));
        container.appendChild(
          z(
            'div',
            'sf-cdx__itbox is-passive',
            z('div', 'sf-cdx__itbox-h', it.passive.name),
            (() => {
              const dp = z('p');
              dp.innerHTML = descHtml(it.passive.desc);
              return dp;
            })(),
          ),
        );
      }
      if (it.active) {
        container.appendChild(z('h4', 'sf-heading', it.category === 'consumable' ? '使用效果' : '主动技能'));
        container.appendChild(
          z(
            'div',
            'sf-cdx__itbox is-active',
            z(
              'div',
              'sf-cdx__itbox-h',
              z('span', null, it.active.name),
              it.stack > 1 ? null : z('span', 'sf-cdx__itbox-cd', `冷却 ${it.active.cd} 秒`),
            ),
            (() => {
              const dp = z('p');
              dp.innerHTML = descHtml(it.active.desc);
              return dp;
            })(),
          ),
        );
      }

      // 3. 交互式合成树（点任意小件/中件直接切换查看）
      if (it.from && it.from.length) {
        container.appendChild(z('h4', 'sf-heading', '合成路线（点击任意小件跳转查看）'));
        const treeEl = renderCraftingTree(it.id, null, (cid) => selectItem(cid), it.id);
        treeEl && container.appendChild(z('div', 'sf-cdx__itree', treeEl));
      }

      // 4. 向上可合成
      const intoIds = getBuildsInto(it.id);
      if (intoIds.length) {
        container.appendChild(z('h4', 'sf-heading', `可合成以下装备 (${intoIds.length})`));
        const intoWrap = z('div', 'sf-into');
        for (const upId of intoIds) {
          const up = ln[upId];
          if (!up) continue;
          const btn = z(
            'button',
            'sf-into__btn',
            ro(Po(upId)),
            z('span', null, up.name),
            z('b', null, String(up.cost)),
          );
          btn.type = 'button';
          btn.dataset.sfSnd = 'select';
          btn.addEventListener('click', () => selectItem(upId));
          intoWrap.appendChild(btn);
        }
        container.appendChild(intoWrap);
      }

      // 5. 推荐出此装的英雄
      const recHeroes = itemHeroMap.get(it.id) || [];
      if (recHeroes.length) {
        container.appendChild(z('h4', 'sf-heading', `推荐此装的英雄 (${recHeroes.length})`));
        const heroWrap = z('div', 'sf-cdx__iheroes');
        for (const { entry, presetName } of recHeroes) {
          const btn = z(
            'button',
            'sf-cdx__ihbtn',
            makeAvatar(host, entry, 'sf-cdx__ihbtn-pic', 'sf-cdx__ihbtn-ph'),
            z('span', null, entry.name),
            z('small', null, presetName),
          );
          btn.type = 'button';
          btn.dataset.sfSnd = 'select';
          btn.style.setProperty('--hc', entry.color);
          btn.title = `查看 ${entry.name} 图鉴`;
          btn.addEventListener('click', () => jumpToHero(entry.id));
          heroWrap.appendChild(btn);
        }
        container.appendChild(heroWrap);
      }
    };

    const rebuildItems = () => {
      catChips.textContent = '';
      catChips.appendChild(
        makeChip(`全部 (${IB.length})`, itemCat === 'all', () => {
          itemCat = 'all';
          rebuildItems();
        }),
      );
      for (const cat of CAT_ORDER) {
        catChips.appendChild(
          makeChip(u4[cat], itemCat === cat, () => {
            itemCat = cat;
            rebuildItems();
          }),
        );
      }

      tierChips.textContent = '';
      for (const [val, lbl] of [
        ['all', '全部阶位'],
        [1, '小件'],
        [2, '中件'],
        [3, '大件'],
      ]) {
        tierChips.appendChild(
          makeChip(lbl, itemTier === val, () => {
            itemTier = val;
            rebuildItems();
          }),
        );
      }
      tierChips.appendChild(
        makeChip('带被动/主动', itemSpecial, () => {
          itemSpecial = !itemSpecial;
          rebuildItems();
        }),
      );

      const q = itemSearch.trim().toLowerCase();
      const filtered = IB.filter((it) => {
        if (itemCat !== 'all' && it.category !== itemCat) return false;
        if (itemTier !== 'all' && it.tier !== itemTier) return false;
        if (itemSpecial && !it.passive && !it.active) return false;
        if (!q) return true;
        const statStr = ek(it.stats)
          .map((r) => `${r.label}${r.value}`)
          .join(' ');
        const hay = [
          it.name,
          u4[it.category] || '',
          TIER_LABEL[it.tier] || '',
          statStr,
          it.passive?.name || '',
          it.passive?.desc || '',
          it.active?.name || '',
          it.active?.desc || '',
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      }).sort((a, b) => (b.tier || 0) - (a.tier || 0) || b.cost - a.cost);

      if (!filtered.some((it) => it.id === selectedItemId) && filtered.length) {
        selectedItemId = filtered[0].id;
      }

      bodyWrap.textContent = '';
      listEl = z('div', 'sf-cdx__list sf-scroll');
      detailEl = z('div', 'sf-cdx__detail sf-scroll');

      for (const it of filtered) {
        const hc = CAT_COLOR[it.category] || '#f3cf85';
        const sub =
          it.category === 'consumable'
            ? `消耗品 · 叠${it.stack}`
            : `${u4[it.category]} · ${it.category === 'boots' ? (it.tier === 2 ? '进阶鞋' : '基础鞋') : TIER_LABEL[it.tier] || ''}`;
        const btn = z(
          'button',
          `sf-cdx__item${it.id === selectedItemId ? ' is-active' : ''}`,
          z('div', 'sf-cdx__iico', ro(Po(it.id))),
          z(
            'div',
            'sf-cdx__item-info',
            z(
              'div',
              'sf-cdx__item-row',
              z('span', 'sf-cdx__item-name', it.name),
              z('span', 'sf-cdx__icost', _e(Vt('gold')), String(it.cost)),
            ),
            z('span', 'sf-cdx__item-sub', it.passive ? `${sub} · ${it.passive.name}` : it.active ? `${sub} · ${it.active.name}` : sub),
          ),
        );
        btn.type = 'button';
        btn.dataset.sfSnd = 'select';
        btn.dataset.item = it.id;
        btn.style.setProperty('--hc', hc);
        btn.addEventListener('click', () => selectItem(it.id));
        listEl.appendChild(btn);
      }

      renderItemDetail(detailEl, filtered.find((it) => it.id === selectedItemId) || null);
      bodyWrap.appendChild(z('div', 'sf-cdx__split', listEl, detailEl));
    };

    searchInput.addEventListener('input', () => {
      itemSearch = searchInput.value;
      rebuildItems();
    });

    pane.append(z('div', 'sf-cdx__tools', searchInput, catChips, tierChips), bodyWrap);
    rebuildItems();
  }

  function renderBuffsTab() {
    clearTips();
    pane.textContent = '';

    const allBuffs = Object.keys(T3).map((id) => {
      const info = T3[id];
      const meta = inferBuffMeta(id);
      return {
        id,
        name: info.name,
        kind: info.kind,
        ...meta,
        desc: getBuffDescForCodex(id),
      };
    });

    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'sf-cdx__search';
    searchInput.placeholder = '搜索 Buff 名称、效果或所属英雄...';
    searchInput.value = buffSearch;

    const catChips = z('div', 'sf-cdx__chips');
    const scrollWrap = z('div', 'sf-cdx__scroll sf-scroll');

    const CATS = [
      ['all', `全部 (${allBuffs.length})`],
      ['cc', '控制效果'],
      ['system', '通用增益与状态'],
      ['jungle', '野区增益'],
      ['hero', '英雄专属'],
      ['item', '装备与消耗品'],
    ];

    const rebuild = () => {
      catChips.textContent = '';
      for (const [id, label] of CATS) {
        const b = z('button', `sf-cdx__chip${buffCat === id ? ' is-on' : ''}`, label);
        b.type = 'button';
        b.dataset.sfSnd = 'click';
        b.addEventListener('click', () => {
          buffCat = id;
          rebuild();
        });
        catChips.appendChild(b);
      }

      const q = buffSearch.trim().toLowerCase();
      const matched = allBuffs.filter((b) => {
        if (buffCat !== 'all' && b.cat !== buffCat) return false;
        if (!q) return true;
        const heroName = b.heroId && Se[b.heroId] ? Se[b.heroId].name : '';
        return `${b.name} ${b.id} ${b.desc} ${b.catLabel} ${heroName}`.toLowerCase().includes(q);
      });

      scrollWrap.textContent = '';
      if (!matched.length) {
        scrollWrap.appendChild(z('p', 'sf-dim', '没有匹配的 Buff 条目。'));
        return;
      }

      const groups = new Map();
      for (const b of matched) {
        if (!groups.has(b.catLabel)) groups.set(b.catLabel, []);
        groups.get(b.catLabel).push(b);
      }

      for (const [groupName, items] of groups) {
        scrollWrap.appendChild(z('h4', 'sf-heading', `${groupName} (${items.length})`));
        const grid = z('div', 'sf-cdx__bgrid');
        for (const b of items) {
          const ico = z('div', 'sf-cdx__bico');
          ico.innerHTML = lH(b.id);
          const kindColor = b.kind === 'debuff' ? '#ff7a90' : b.kind === 'buff' ? '#5cd6f7' : '#f3cf85';
          const kindLabel = b.kind === 'debuff' ? '减益' : b.kind === 'buff' ? '增益' : '状态';

          let heroBtn = null;
          if (b.heroId && Se[b.heroId]) {
            heroBtn = z('button', 'sf-cdx__bhero', Se[b.heroId].name);
            heroBtn.type = 'button';
            heroBtn.dataset.sfSnd = 'select';
            heroBtn.title = `查看 ${Se[b.heroId].name} 图鉴`;
            heroBtn.addEventListener('click', () => jumpToHero(b.heroId));
          }

          const card = z(
            'div',
            'sf-cdx__bcard',
            ico,
            z(
              'div',
              null,
              z('div', 'sf-cdx__bhead', z('b', null, b.name), z('span', 'sf-cdx__bkind', kindLabel), heroBtn),
              (() => {
                const dp = z('p', 'sf-cdx__beff');
                dp.innerHTML = descHtml(b.desc);
                return dp;
              })(),
            ),
          );
          card.dataset.buff = b.id;
          card.style.setProperty('--bk', kindColor);
          grid.appendChild(card);
        }
        scrollWrap.appendChild(grid);
      }
    };

    searchInput.addEventListener('input', () => {
      buffSearch = searchInput.value;
      rebuild();
    });

    pane.append(z('div', 'sf-cdx__tools', searchInput, catChips), scrollWrap);
    rebuild();
  }

  function renderStatsTab() {
    clearTips();
    pane.textContent = '';

    // 交互式抗性减伤速算器
    let armorVal = 300;
    let penVal = 0;
    const armorNum = z('b', null, `${armorVal}`);
    const penNum = z('b', null, `${penVal}%`);
    const redOut = z('strong', null, '');
    const effOut = z('strong', null, '');

    const armorRange = document.createElement('input');
    armorRange.type = 'range';
    armorRange.min = '0';
    armorRange.max = '1500';
    armorRange.step = '25';
    armorRange.value = String(armorVal);

    const penRange = document.createElement('input');
    penRange.type = 'range';
    penRange.min = '0';
    penRange.max = '80';
    penRange.step = '5';
    penRange.value = String(penVal);

    const updateCalc = () => {
      const effArmor = armorVal * (1 - penVal / 100);
      const mult = 600 / (600 + effArmor);
      const reducePct = (1 - mult) * 100;
      armorNum.textContent = String(armorVal);
      penNum.textContent = `${penVal}%`;
      redOut.textContent = `${reducePct.toFixed(1)}%`;
      effOut.textContent = `${(1 / mult).toFixed(2)}×`;
    };
    armorRange.addEventListener('input', () => {
      armorVal = Number(armorRange.value);
      updateCalc();
    });
    penRange.addEventListener('input', () => {
      penVal = Number(penRange.value);
      updateCalc();
    });
    updateCalc();

    const calcBox = z(
      'div',
      'sf-cdx__calc',
      z('label', 'sf-cdx__calc-ctl', z('span', null, '目标护甲 / 魔抗', armorNum), armorRange),
      z('label', 'sf-cdx__calc-ctl', z('span', null, '攻击方百分比穿透', penNum), penRange),
      z(
        'div',
        'sf-cdx__calc-out',
        z('span', null, '实际减伤', redOut),
        z('span', null, '等效坦度倍率', effOut),
      ),
    );

    const fGrid = z('div', 'sf-cdx__fgrid');
    for (const f of STAT_FORMULAS) {
      const expr = z('div', 'sf-cdx__expr');
      expr.innerHTML = f.expr;
      const refsWrap = f.refs.length ? z('div', 'sf-cdx__frefs') : null;
      if (refsWrap) {
        for (const bid of f.refs) {
          if (!T3[bid]) continue;
          const ico = z('i');
          ico.innerHTML = lH(bid);
          const btn = z('button', 'sf-cdx__bref', ico, T3[bid].name);
          btn.type = 'button';
          btn.dataset.sfSnd = 'click';
          btn.addEventListener('click', () => jumpToBuff(bid));
          refsWrap.appendChild(btn);
        }
      }
      fGrid.appendChild(z('div', 'sf-cdx__fcard', z('h4', null, f.title), expr, z('p', 'sf-cdx__fnote', f.note), refsWrap));
    }

    pane.appendChild(
      z(
        'div',
        'sf-cdx__scroll sf-scroll',
        z('h4', 'sf-heading', '护甲 / 魔抗减伤速算器'),
        calcBox,
        z('h4', 'sf-heading', '核心属性与伤害结算公式'),
        fGrid,
      ),
    );
  }

  function renderChangelogTab() {
    clearTips();
    pane.textContent = '';

    const chips = z('div', 'sf-cdx__chips');
    const scrollWrap = z('div', 'sf-cdx__scroll sf-scroll');

    const TYPES = [
      ['all', '全部记录'],
      ['new', '新英雄 / 定稿'],
      ['buff', '加强'],
      ['nerf', '削弱'],
      ['rework', '重做'],
      ['adjust', '数值 / 调整'],
      ['optimize', '系统优化'],
    ];

    const rebuild = () => {
      chips.textContent = '';
      for (const [id, label] of TYPES) {
        const b = z('button', `sf-cdx__chip${logFilter === id ? ' is-on' : ''}`, label);
        b.type = 'button';
        b.dataset.sfSnd = 'click';
        b.addEventListener('click', () => {
          logFilter = id;
          rebuild();
        });
        chips.appendChild(b);
      }

      scrollWrap.textContent = '';
      const rows = CODEX_CHANGELOG.filter((l) => logFilter === 'all' || l.type === logFilter);
      if (!rows.length) {
        scrollWrap.appendChild(z('p', 'sf-dim', '该分类暂无平衡调整记录。'));
        return;
      }

      const list = z('div', 'sf-cdx__loglist');
      for (const l of rows) {
        const tag = z('span', 'sf-cdx__logtag', l.typeLabel);
        tag.style.setProperty('--lt', LOG_TYPE_COLOR[l.type] || '#f3cf85');
        const hasHero = l.heroId && entryMap.has(l.heroId);
        const heroEl = z('button', `sf-cdx__loghero${hasHero ? '' : ' is-static'}`, l.heroName);
        heroEl.type = 'button';
        if (hasHero) {
          heroEl.dataset.sfSnd = 'select';
          heroEl.title = `查看 ${l.heroName} 图鉴`;
          heroEl.addEventListener('click', () => jumpToHero(l.heroId));
        }
        list.appendChild(
          z(
            'div',
            'sf-cdx__logrow',
            z('span', 'sf-cdx__logdate', `${l.date} ${l.ver}`),
            tag,
            heroEl,
            z('p', 'sf-cdx__logtext', l.text),
          ),
        );
      }
      scrollWrap.appendChild(list);
    };

    pane.append(z('div', 'sf-cdx__tools', chips), scrollWrap);
    rebuild();
  }

  function renderPane() {
    if (activeTab === 'heroes') renderHeroesTab();
    else if (activeTab === 'items') renderItemsTab();
    else if (activeTab === 'buffs') renderBuffsTab();
    else if (activeTab === 'stats') renderStatsTab();
    else renderChangelogTab();
  }

  renderPane();

  return X8(root, {
    title: '图鉴',
    content: shell,
    width: G8(1160),
    cls: 'sf-dialog--codex',
    onClose: () => {
      clearTips();
      opts.onClose?.();
    },
  });
}

// 离线导出钩子：把图鉴全部条目（含已格式化的技能文案与 1~15 级裸装属性）
// 原样吐成 JSON，供 tools/codex-text.mjs 生成纯文本版图鉴。
// 和 __sfIcon / __sfPortrait 同一套思路：只在被显式调用时才算，不影响运行时。
if (typeof window !== 'undefined') {
  window.__codexDump = () => {
    const entries = buildCodexEntries();
    return entries.map((e) => {
      const d = e.def;
      const out = {
        id: e.id, name: e.name, title: e.title, role: e.roleName, lane: e.lane,
        laneText: e.laneText, laneSub: e.laneSub, laneAlt: e.def?.laneAlt || '',
        dmgType: e.dmgType, difficulty: e.difficulty, origin: e.origin,
        one: e.one, why: e.why, play: e.guide?.play, counter: e.guide?.counter, live: e.live,
      };
      if (d) {
        out.attackType = d.attackType;
        out.radius = d.radius;
        out.base = d.base;
        out.growth = d.growth;
        out.tips = d.tips;
        out.build = pickBuildItems(d).map((id) => ({ id, name: ln[id]?.name || id, cost: ln[id]?.cost ?? null }));
        out.passive = d.passive
          ? { name: d.passive.name, brief: d.passive.brief, text: US(d.passive), values: d.passive.values }
          : null;
        out.skills = Object.values(d.skills || {}).map((s) => ({
          slot: s.slot, name: s.name, brief: s.brief, text: US(s),
          maxLevel: s.maxLevel, cooldown: s.cooldown, manaCost: s.manaCost,
          values: s.values, cast: s.cast, castTime: s.castTime,
        }));
        out.levels = [];
        for (let lv = 1; lv <= eh; lv++) out.levels.push(f5(d, lv));
      } else if (e.planned) {
        out.planned = e.planned;
      }
      return out;
    });
  };
}
