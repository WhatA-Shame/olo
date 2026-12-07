// 把 .kart/glb-all/ 里导出的全部 GLB 批量烘焙成 kart/*.bin。
//
// 用法: node tools/bakeall.mjs [--only=a,b] [--force]
//   默认跳过 kart/ 下已存在且比 glb 新的 .bin（--force 全量重烘）。
//
// 命名映射表在下面 MAP：左边是编辑器的模型 id（预设模型目录里的 id），右边是游戏里用的 kart id。
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, '.kart', 'glb-all');
const OUT = path.join(root, 'kart');
const argv = process.argv.slice(2);
const only = ((argv.find((a) => a.startsWith('--only=')) || '').split('=')[1] || '').split(',').filter(Boolean);
const force = argv.includes('--force');
// --weld：顶点焊接（体积砍一半以上，三角不变）；--no-atlas：贴图已是 webp，别再写 png
const fpsArg = argv.find((a) => a.startsWith('--fps='));
const EXTRA = [
  ...(argv.includes('--weld') ? ['--weld'] : []),
  ...(argv.includes('--no-atlas') ? ['--no-atlas'] : []),
  ...(fpsArg ? ['--fps', fpsArg.split('=')[1]] : []),
];

// 编辑器 id → 游戏 kart id。没列进来的用原 id。
const MAP = {
  // 小兵（编辑器按兵种命名，游戏按"阵营+兵种"）
  npc_blue_shield: 'mob_blue_melee',
  npc_blue_tesla: 'mob_blue_ranged',
  npc_blue_gunship: 'mob_blue_siege',
  npc_blue_gundam: 'mob_blue_super',
  npc_red_axe: 'mob_red_melee',
  npc_red_spear: 'mob_red_ranged',
  npc_red_ballista: 'mob_red_siege',
  npc_red_rex: 'mob_red_super',
  // 建筑
  npc_blue_tower: 'mob_blue_tower',
  npc_blue_nexus: 'mob_blue_core',
  npc_red_tower: 'mob_red_tower',
  npc_red_nexus: 'mob_red_core',
  npc_canteen_shop: 'shop_canteen',
  npc_library_shop: 'shop_library',
  npc_delivery_station: 'shop_delivery',
  npc_convenience_store: 'shop_convenience',
  // 野怪：游戏里是 6 种抽象名，按体型/语义对到编辑器的新模型
  npc_stone_golem: 'monster_star_colossus',
  npc_dung_wyrm: 'monster_abyss_drake',
  npc_frost_fridge: 'monster_frost_golem',
  npc_lava_barrel: 'monster_ember_golem',
  npc_fly_boss: 'monster_glimwing',
  npc_pangolin: 'monster_mossback',
  npc_red_mushroom: 'monster_red_mushroom',
  npc_gold_clam: 'monster_gold_clam',
  npc_fly_egg: 'monster_fly_egg',
  npc_skull_buffalo: 'monster_skull_buffalo',
  // NPC
  npc_hamster_shopkeeper: 'npc_hamster',
  npc_mushroom_librarian: 'npc_mushroom_old',
  // 角色：多脚纸箱在游戏里一直叫 boxman
  box: 'boxman',
};

const files = fs.readdirSync(SRC).filter((f) => f.endsWith('.glb'));
let ok = 0,
  skip = 0,
  bad = 0;
const t0 = Date.now();

for (const f of files) {
  const id = f.slice(0, -4);
  if (only.length && !only.includes(id)) continue;
  const kartId = MAP[id] || id;
  const glb = path.join(SRC, f);
  const bin = path.join(OUT, `${kartId}.bin`);
  if (!force && fs.existsSync(bin) && fs.statSync(bin).mtimeMs > fs.statSync(glb).mtimeMs) {
    skip++;
    continue;
  }
  const r = spawnSync(process.execPath, ['tools/glb2kart.mjs', glb, bin, ...EXTRA], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 1 << 28,
  });
  if (r.status !== 0) {
    bad++;
    console.log(`✗ ${id} → ${kartId}  ${(r.stderr || r.stdout || '').split('\n').slice(-2).join(' ')}`);
    continue;
  }
  ok++;
  const kb = (fs.statSync(bin).size / 1024).toFixed(0);
  console.log(`✓ ${id} → kart/${kartId}.bin  ${kb}KB`);
}

console.log(`\n烘焙完成: ${ok} 新烘 / ${skip} 跳过 / ${bad} 失败，用时 ${((Date.now() - t0) / 1000).toFixed(0)}s`);
process.exit(bad ? 1 : 0);
