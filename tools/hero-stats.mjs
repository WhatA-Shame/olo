// tools/hero-stats.mjs — 英雄数值速查工具
// 用法：
//   node tools/hero-stats.mjs              列出全部英雄编号与名称
//   node tools/hero-stats.mjs dungbeetle   查看指定英雄当前生效的基础/成长/被动/技能全部数值
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const noop = () => {};
const noopCtx = new Proxy({}, { get: () => noop });
globalThis.location = globalThis.location || { pathname: '/' };
globalThis.window = globalThis.window || globalThis;
globalThis.addEventListener = globalThis.addEventListener || noop;
globalThis.removeEventListener = globalThis.removeEventListener || noop;
globalThis.matchMedia = globalThis.matchMedia || (() => ({ matches: false, addEventListener: noop }));
globalThis.document = globalThis.document || {
  createElement: () => ({ getContext: () => noopCtx, style: {}, appendChild: noop, setAttribute: noop, addEventListener: noop, width: 64, height: 64 }),
  documentElement: { style: {} },
  body: { appendChild: noop },
  getElementById: () => null,
  querySelector: () => null,
  addEventListener: noop,
};
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem: noop, removeItem: noop };
globalThis.requestAnimationFrame = globalThis.requestAnimationFrame || (() => 0);

const load = (rel) => import(pathToFileURL(path.join(root, rel)).href);
const { Se, kr } = await load('src/02-data.js');
await load('src/hero-balance.js');
await load('src/heroes/index.js');

const target = process.argv[2];
if (!target) {
  for (const id of kr) {
    const h = Se[id];
    console.log(`${id.padEnd(14)} ${h?.name || '?'}  (${h?.roleName || ''} / ${h?.lane || ''})`);
  }
  process.exit(0);
}

const hero = Se[target];
if (!hero) {
  console.error(`找不到英雄：${target}`);
  process.exit(1);
}

const summary = {
  id: hero.id,
  name: hero.name,
  role: hero.role,
  lane: hero.lane,
  radius: hero.radius,
  base: hero.base,
  growth: hero.growth,
  basicAttack: hero.basicAttack,
  passive: { name: hero.passive?.name, values: hero.passive?.values },
  skills: Object.fromEntries(
    ['s1', 's2', 'ult'].map((slot) => {
      const sk = hero.skills?.[slot];
      return [
        slot,
        sk
          ? {
              name: sk.name,
              maxLevel: sk.maxLevel,
              cooldown: sk.cooldown,
              manaCost: sk.manaCost,
              castTime: sk.castTime,
              cast: sk.cast,
              values: sk.values,
            }
          : null,
      ];
    }),
  ),
};

console.log(JSON.stringify(summary, null, 2));
process.exit(0);
