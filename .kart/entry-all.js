// 批量导出「预设模型目录」里全部模型的浏览器入口。
// 按 id（不是序号）索引，导出后直接 POST 给 tools/glbsink.mjs 写盘。
import { 预设模型目录 } from './src/core/baseEntities.ts';
import { 导出带动画模型字节 } from './src/core/glbExporter.ts';

// 游戏里真正会播的动作，和 47-kart.js 的 animate 映射表一一对应：
//   idle→待机  move→小加速（被减速→行走）  加速 buff→中/大加速
//   attack→普通攻击  attack2→右攻击  s1→左攻击  s2→右攻击  ult/channel→吟唱
//   airborne→滞空  stunned/hit→眩晕  roll→失控  dead→死亡  revive→复活
//   stop→急停  turnL/turnR→左拐/右拐  emote→嘲讽/笑话/跳舞  胜利→庆祝
// 「倒车」「特殊攻击」只有卡丁车模式用，不导。
const 核心动作 = [
  '待机',
  '行走',
  '小加速',
  '中加速',
  '大加速',
  '普通攻击',
  '右攻击',
  '左攻击',
  '吟唱',
  '滞空',
  '眩晕',
  '失控',
  '死亡',
  '复活',
  '急停',
  '左拐',
  '右拐',
  '嘲讽',
  '笑话',
  '跳舞',
  '庆祝',
];

// 按分组裁剪动作集：建筑不会走路，导 21 段纯属浪费（水晶单个就 5MB，进对局全要拉）。
const 小兵动作 = ['待机', '行走', '小加速', '普通攻击', '眩晕', '死亡'];
const 建筑动作 = ['待机'];
const 动作表 = (group) => {
  if (group === '建筑') return 建筑动作;
  if (group === '蓝小兵' || group === '红小兵') return 小兵动作;
  if (group === '野怪') return 小兵动作;
  return 核心动作;
};

window.__ALL = 预设模型目录.map((m) => ({ id: m.id, name: m.名称, group: m.分组 }));

// 返回一句话结果；失败抛异常（驱动脚本据此跳过）
window.__exportOne = async (id) => {
  const item = 预设模型目录.find((m) => m.id === id);
  if (!item) throw new Error('未知模型 ' + id);
  const r = await 导出带动画模型字节(item.创建, undefined, 动作表(item.分组));
  const res = await fetch('/save/' + encodeURIComponent(id), { method: 'POST', body: r.字节 });
  if (!res.ok) throw new Error('上传失败 ' + res.status);
  return `${id} | ${r.名称} | ${(r.字节.length / 1048576).toFixed(2)}MB | ${r.动画数} 动作`;
};

window.__READY = true;
