// tools/eve-sim.mjs — 极速无头 EvE（全 AI 对局）平衡性与 AI 诊断测试器
// 严格执行游戏原生固定步长 sim.step()，不改任何 AI 决策与战斗逻辑。
// 用法：
//   node tools/eve-sim.mjs --matches=24 --workers=2 --diff=normal --out=/tmp/eve.jsonl
//   node tools/eve-sim.mjs --report=/tmp/eve.jsonl
//   node tools/eve-sim.mjs --jungle-bench --workers=2 --out=/tmp/eve-jg.jsonl

import fs from 'fs';
import os from 'os';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);

function parseArgs() {
  const args = {
    matches: 24,
    workers: Math.min(2, Math.max(1, os.cpus().length)),
    diff: 'normal',
    maxSec: 1800,
    seedBase: 20261215,
    offset: 0,
    out: '',
    report: '',
    jungleBench: false,
    verbose: false,
  };
  for (const a of process.argv.slice(2)) {
    const m = a.match(/^--([^=]+)(?:=(.*))?$/);
    if (!m) continue;
    const [, k, v] = m;
    if (k === 'matches') args.matches = Math.max(1, parseInt(v, 10) || 24);
    else if (k === 'workers') args.workers = Math.max(1, parseInt(v, 10) || 1);
    else if (k === 'diff') args.diff = v || 'normal';
    else if (k === 'maxSec') args.maxSec = Math.max(120, parseInt(v, 10) || 1800);
    else if (k === 'seedBase') args.seedBase = parseInt(v, 10) || 20261215;
    else if (k === 'offset') args.offset = Math.max(0, parseInt(v, 10) || 0);
    else if (k === 'out') args.out = v || '';
    else if (k === 'report') args.report = v || '';
    else if (k === 'jungle-bench') args.jungleBench = v !== 'false';
    else if (k === 'verbose') args.verbose = v !== 'false';
  }
  return args;
}

function setupHeadlessShims() {
  globalThis.__SF_HEADLESS__ = true;
  globalThis.location = { pathname: '/', href: 'http://localhost:3000/', search: '' };
  globalThis.addEventListener = () => {};
  globalThis.removeEventListener = () => {};
  globalThis.window = globalThis;
  globalThis.devicePixelRatio = 1;
  globalThis.innerWidth = 1280;
  globalThis.innerHeight = 720;
  globalThis.performance = globalThis.performance || { now: () => Date.now() };
  globalThis.requestAnimationFrame = () => 0;
  globalThis.cancelAnimationFrame = () => {};
  globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  globalThis.Image = class { set src(_) {} };

  const noopCtx2d = new Proxy(
    {
      measureText: () => ({ width: 0 }),
      getImageData: () => ({ data: new Uint8ClampedArray(4) }),
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }),
      createPattern: () => ({}),
    },
    {
      get(target, prop) {
        if (prop in target) return target[prop];
        return () => {};
      },
    },
  );

  function makeElem(tag = 'div') {
    return {
      tagName: String(tag).toUpperCase(),
      style: {},
      dataset: {},
      children: [],
      width: 16,
      height: 16,
      textContent: '',
      innerHTML: '',
      setAttribute() {},
      getAttribute() { return null; },
      appendChild(c) { this.children.push(c); return c; },
      removeChild() {},
      remove() {},
      querySelector() { return null; },
      querySelectorAll() { return []; },
      addEventListener() {},
      removeEventListener() {},
      getBoundingClientRect() { return { left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 }; },
      classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
      getContext() { return noopCtx2d; },
    };
  }

  globalThis.document = {
    createElement: (t) => makeElem(t),
    createElementNS: (_ns, t) => makeElem(t),
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    head: makeElem('head'),
    body: makeElem('body'),
    documentElement: makeElem('html'),
    addEventListener() {},
    removeEventListener() {},
  };
}

async function loadGameEngine() {
  setupHeadlessShims();
  const { kr, Se } = await import('../src/02-data.js');
  await import('../src/hero-balance.js');
  await import('../src/33-data-2.js');
  await import('../src/39-ui-7.js');
  await import('../src/41-ai.js');
  await import('../src/42-ai-2.js');
  await import('../src/43-data-3.js');
  await import('../src/heroes/index.js');
  const { wq, lineupOf } = await import('../src/44-data-4.js');
  return { kr, Se, wq, lineupOf };
}

function runOneMatch(engine, job) {
  const { Se, wq, lineupOf } = engine;
  const { seed, anchorHero, diff, maxSec, forceBlueJg, forceRedJg } = job;
  const lu = lineupOf(seed, anchorHero, { playerTeam: 0 });
  lu.spectator = true;
  lu.playerTeam = -1;
  lu.playerIdx = -1;

  // 打野专项测试：将指定英雄强制放入蓝/红打野位，不干扰其余 8 个分路
  if (forceBlueJg) {
    const jgIdx = lu.blueLanes.indexOf('jungle');
    if (jgIdx >= 0) {
      const existingBlue = lu.blue.indexOf(forceBlueJg);
      if (existingBlue >= 0) {
        const tmp = lu.blue[jgIdx];
        lu.blue[jgIdx] = lu.blue[existingBlue];
        lu.blue[existingBlue] = tmp;
      } else {
        const existingRed = lu.red.indexOf(forceBlueJg);
        if (existingRed >= 0) {
          lu.red[existingRed] = lu.blue[jgIdx];
        }
        lu.blue[jgIdx] = forceBlueJg;
      }
    }
  }
  if (forceRedJg) {
    const jgIdx = lu.redLanes.indexOf('jungle');
    if (jgIdx >= 0) {
      const existingRed = lu.red.indexOf(forceRedJg);
      if (existingRed >= 0) {
        const tmp = lu.red[jgIdx];
        lu.red[jgIdx] = lu.red[existingRed];
        lu.red[existingRed] = tmp;
      } else if (!lu.blue.includes(forceRedJg)) {
        lu.red[jgIdx] = forceRedJg;
      }
    }
  }

  const sim = new wq(
    {
      seed,
      playerHero: anchorHero,
      difficulty: diff,
      lineup: lu,
    },
    {},
  );

  const heroTrack = new Map();
  for (const h of sim.heroes) {
    heroTrack.set(h.id, {
      id: h.id,
      heroId: h.heroId,
      name: Se[h.heroId]?.name || h.heroId,
      role: Se[h.heroId]?.role || '?',
      team: h.team,
      lane: h.lane || '?',
      at300: null,
      at600: null,
      monsterKills: 0,
      monsterKills600: 0,
      minionKills: 0,
      minionKills600: 0,
      deathsToMonster: 0,
      deathsToTower: 0,
      stuckSamples: 0,
      aliveSamples: 0,
      skillCasts: 0,
      lastX: h.pos.x,
      lastY: h.pos.y,
    });
  }

  let snap300Done = false;
  let snap600Done = false;
  let sampleTimer = 0;

  while (!sim.state.over && sim.state.time < maxSec) {
    sim.step();

    if (sim.state.tick % 20 === 0) {
      const evs = sim.drainEvents();
      for (const ev of evs) {
        if (ev.type === 'death') {
          const killer = ev.killerId != null && ev.killerId >= 0 ? sim.byId.get(ev.killerId) : null;
          if (killer && killer.kind === 'hero') {
            const kt = heroTrack.get(killer.id);
            if (kt) {
              if (ev.kind === 'monster') {
                kt.monsterKills++;
                if (sim.state.time <= 600) kt.monsterKills600++;
              } else if (ev.kind === 'minion') {
                kt.minionKills++;
                if (sim.state.time <= 600) kt.minionKills600++;
              }
            }
          }
          if (ev.kind === 'hero') {
            const vt = heroTrack.get(ev.unitId);
            if (vt && killer) {
              if (killer.kind === 'monster') vt.deathsToMonster++;
              else if (killer.kind === 'tower' || killer.kind === 'core') vt.deathsToTower++;
            }
          }
        } else if (ev.type === 'cast' || ev.type === 'skill') {
          const ct = heroTrack.get(ev.unitId);
          if (ct) ct.skillCasts++;
        }
      }

      sampleTimer++;
      if (sampleTimer % 5 === 0) {
        for (const h of sim.heroes) {
          const tr = heroTrack.get(h.id);
          if (!tr) continue;
          if (h.alive && !h.inFountain) {
            tr.aliveSamples++;
            const dx = h.pos.x - tr.lastX;
            const dy = h.pos.y - tr.lastY;
            if (dx * dx + dy * dy < 0.25) tr.stuckSamples++;
          }
          tr.lastX = h.pos.x;
          tr.lastY = h.pos.y;
        }
      }
    }

    if (!snap300Done && sim.state.time >= 300) {
      snap300Done = true;
      for (const h of sim.heroes) {
        const tr = heroTrack.get(h.id);
        if (!tr) continue;
        tr.at300 = {
          level: h.level,
          gold: Math.round(h.goldEarned || 0),
          monsterKills: tr.monsterKills,
          deaths: h.deaths || 0,
        };
      }
    }

    if (!snap600Done && sim.state.time >= 600) {
      snap600Done = true;
      for (const h of sim.heroes) {
        const tr = heroTrack.get(h.id);
        if (!tr) continue;
        tr.at600 = {
          level: h.level,
          gold: Math.round(h.goldEarned || 0),
          kills: h.kills || 0,
          deaths: h.deaths || 0,
          assists: h.assists || 0,
          dmgDealt: Math.round(h.dmgDealt || 0),
          monsterKills: tr.monsterKills,
          minionKills: tr.minionKills,
        };
      }
    }
  }

  for (const h of sim.heroes) {
    const tr = heroTrack.get(h.id);
    if (!tr) continue;
    if (!tr.at300) {
      tr.at300 = { level: h.level, gold: Math.round(h.goldEarned || 0), monsterKills: tr.monsterKills, deaths: h.deaths || 0 };
    }
    if (!tr.at600) {
      tr.at600 = {
        level: h.level,
        gold: Math.round(h.goldEarned || 0),
        kills: h.kills || 0,
        deaths: h.deaths || 0,
        assists: h.assists || 0,
        dmgDealt: Math.round(h.dmgDealt || 0),
        monsterKills: tr.monsterKills,
        minionKills: tr.minionKills,
      };
    }
  }

  let winner = sim.state.winner;
  const timedOut = winner === null;
  if (timedOut) {
    const t0 = sim.state.teams[0], t1 = sim.state.teams[1];
    if (t0.towersDestroyed !== t1.towersDestroyed) winner = t0.towersDestroyed > t1.towersDestroyed ? 0 : 1;
    else winner = t0.gold >= t1.gold ? 0 : 1;
  }

  const players = sim.heroes.map((h) => {
    const tr = heroTrack.get(h.id);
    const gearCount = h.items.slice(0, 6).filter(Boolean).length;
    return {
      heroId: h.heroId,
      name: tr.name,
      role: tr.role,
      team: h.team,
      lane: h.lane || '?',
      won: h.team === winner,
      level: h.level,
      kills: h.kills || 0,
      deaths: h.deaths || 0,
      assists: h.assists || 0,
      goldEarned: Math.round(h.goldEarned || 0),
      dmgDealt: Math.round(h.dmgDealt || 0),
      dmgTower: Math.round(h.dmgTower || 0),
      dmgTaken: Math.round(h.dmgTaken || 0),
      gearCount,
      monsterKills: tr.monsterKills,
      minionKills: tr.minionKills,
      deathsToMonster: tr.deathsToMonster,
      deathsToTower: tr.deathsToTower,
      stuckPct: tr.aliveSamples > 0 ? tr.stuckSamples / tr.aliveSamples : 0,
      at300: tr.at300,
      at600: tr.at600,
    };
  });

  return {
    seed,
    diff,
    jungleBench: !!job.jungleBench,
    duration: Math.round(sim.state.time),
    winner,
    timedOut,
    blueKills: sim.state.teams[0].kills,
    redKills: sim.state.teams[1].kills,
    players,
  };
}

function printReport(matches, wallSec = 0) {
  if (!matches.length) {
    console.log('无对局数据');
    return;
  }
  const totalSimSec = matches.reduce((s, m) => s + m.duration, 0);
  const blueWins = matches.filter((m) => !m.timedOut && m.winner === 0).length;
  const redWins = matches.filter((m) => !m.timedOut && m.winner === 1).length;
  const timeouts = matches.filter((m) => m.timedOut).length;

  const heroAgg = new Map();
  const jgAgg = new Map();

  function ensure(map, id, name, role) {
    let o = map.get(id);
    if (!o) {
      o = {
        heroId: id, name, role,
        games: 0, wins: 0,
        kills: 0, deaths: 0, assists: 0,
        gold: 0, dmgDealt: 0, dmgTower: 0, dmgTaken: 0, level: 0,
        lvl300: 0, mk300: 0,
        lvl600: 0, gold600: 0, mk600: 0, cs600: 0, dmg600: 0,
        mkTotal: 0, csTotal: 0,
        deathsToMonster: 0, deathsToTower: 0, stuckPctSum: 0,
        lanes: {},
      };
      map.set(id, o);
    }
    return o;
  }

  for (const m of matches) {
    for (const p of m.players) {
      const add = (a) => {
        a.games++;
        if (p.won) a.wins++;
        a.kills += p.kills;
        a.deaths += p.deaths;
        a.assists += p.assists;
        a.gold += p.goldEarned;
        a.dmgDealt += p.dmgDealt;
        a.dmgTower += p.dmgTower;
        a.dmgTaken += p.dmgTaken;
        a.level += p.level;
        a.lvl300 += p.at300?.level || 0;
        a.mk300 += p.at300?.monsterKills || 0;
        a.lvl600 += p.at600.level;
        a.gold600 += p.at600.gold;
        a.mk600 += p.at600.monsterKills;
        a.cs600 += p.at600.minionKills;
        a.dmg600 += p.at600.dmgDealt || 0;
        a.mkTotal += p.monsterKills;
        a.csTotal += p.minionKills;
        a.deathsToMonster += p.deathsToMonster;
        a.deathsToTower += p.deathsToTower;
        a.stuckPctSum += p.stuckPct;
        a.lanes[p.lane] = (a.lanes[p.lane] || 0) + 1;
      };
      add(ensure(heroAgg, p.heroId, p.name, p.role));
      if (p.lane === 'jungle') add(ensure(jgAgg, p.heroId, p.name, p.role));
    }
  }

  console.log('\n================ EvE 极速平衡测试报告 ================');
  const speedInfo = wallSec > 0 ? ` | 真实耗时: ${wallSec.toFixed(1)}s (${(totalSimSec / wallSec).toFixed(0)}x 极速)` : '';
  console.log(`场次: ${matches.length} | 模拟总时长: ${(totalSimSec / 60).toFixed(1)} 分钟${speedInfo}`);
  console.log(`平均时长: ${(totalSimSec / matches.length / 60).toFixed(1)} 分钟 | 蓝胜 ${blueWins} / 红胜 ${redWins} / 超时 ${timeouts}`);

  const rows = [...heroAgg.values()].sort((a, b) => (b.wins / b.games) - (a.wins / a.games) || b.games - a.games);
  console.log('\n--- 全部英雄 AI 胜率排行 ---');
  console.log('英雄(ID)                定位     场次  胜率     K/D/A         场均伤害  推塔伤  10m级 10m钱   野怪死 塔死  发呆%  分路');
  for (const r of rows) {
    const g = r.games;
    const wr = ((r.wins / g) * 100).toFixed(1).padStart(5) + '%';
    const kda = `${(r.kills / g).toFixed(1)}/${(r.deaths / g).toFixed(1)}/${(r.assists / g).toFixed(1)}`.padEnd(13);
    const topLane = Object.entries(r.lanes).sort((a, b) => b[1] - a[1]).map(([l, c]) => `${l}:${c}`).slice(0, 2).join(',');
    const label = `${r.name}(${r.heroId})`.padEnd(22);
    console.log(
      `${label} ${r.role.padEnd(8)} ${String(g).padStart(3)}  ${wr}  ${kda} ${String(Math.round(r.dmgDealt / g)).padStart(7)} ${String(Math.round(r.dmgTower / g)).padStart(6)}   ${(r.lvl600 / g).toFixed(1).padStart(4)}  ${String(Math.round(r.gold600 / g)).padStart(5)}   ${(r.deathsToMonster / g).toFixed(2).padStart(5)} ${(r.deathsToTower / g).toFixed(2).padStart(4)}  ${((r.stuckPctSum / g) * 100).toFixed(0).padStart(3)}%   ${topLane}`,
    );
  }

  const jgRows = [...jgAgg.values()].sort((a, b) => (a.lvl600 / a.games) - (b.lvl600 / b.games));
  console.log('\n--- 打野位 AI 专项诊断（按 10 分钟等级从低到高排序）---');
  console.log('英雄(ID)                场次  胜率    5m级 5m野  10m级 10m野 10m兵 10m经济  野怪死  K/D/A         发呆%');
  for (const r of jgRows) {
    const g = r.games;
    const wr = ((r.wins / g) * 100).toFixed(1).padStart(5) + '%';
    const kda = `${(r.kills / g).toFixed(1)}/${(r.deaths / g).toFixed(1)}/${(r.assists / g).toFixed(1)}`.padEnd(13);
    const label = `${r.name}(${r.heroId})`.padEnd(22);
    console.log(
      `${label} ${String(g).padStart(3)}  ${wr}   ${(r.lvl300 / g).toFixed(1).padStart(4)} ${(r.mk300 / g).toFixed(1).padStart(4)}   ${(r.lvl600 / g).toFixed(1).padStart(4)} ${(r.mk600 / g).toFixed(1).padStart(5)} ${(r.cs600 / g).toFixed(1).padStart(5)}  ${String(Math.round(r.gold600 / g)).padStart(6)}   ${(r.deathsToMonster / g).toFixed(2).padStart(5)}  ${kda} ${((r.stuckPctSum / g) * 100).toFixed(0).padStart(3)}%`,
    );
  }
}

if (!isMainThread) {
  const engine = await loadGameEngine();
  for (const job of workerData.jobs) {
    const res = runOneMatch(engine, job);
    parentPort.postMessage(res);
  }
  process.exit(0);
}

const args = parseArgs();

if (args.report) {
  const lines = fs.readFileSync(args.report, 'utf8').split('\n').filter(Boolean);
  const matches = lines.map((l) => JSON.parse(l));
  printReport(matches, 0);
  process.exit(0);
}

// 主线程：先读英雄列表用来均衡排赛
setupHeadlessShims();
const { kr } = await import('../src/02-data.js');
await import('../src/heroes/index.js');

const jobs = [];
if (args.jungleBench) {
  // 让全部 24 个英雄每人强制打野 1 局（每局蓝红各放 1 个，共 12 局，每局跑满 10 分钟 = 600s）
  const maxSec = Math.min(args.maxSec, 610);
  for (let i = 0; i < kr.length; i += 2) {
    const hBlue = kr[i];
    const hRed = kr[(i + 1) % kr.length];
    jobs.push({
      seed: (args.seedBase + i * 7919) >>> 0,
      anchorHero: hBlue,
      diff: args.diff,
      maxSec,
      forceBlueJg: hBlue,
      forceRedJg: hRed,
      jungleBench: true,
    });
  }
} else {
  for (let i = 0; i < args.matches; i++) {
    jobs.push({
      seed: (args.seedBase + (i + args.offset) * 7919) >>> 0,
      anchorHero: kr[(i + args.offset) % kr.length],
      diff: args.diff,
      maxSec: args.maxSec,
      jungleBench: false,
    });
  }
}

const t0 = Date.now();
const results = [];
const numWorkers = Math.min(args.workers, jobs.length);
const buckets = Array.from({ length: numWorkers }, () => []);
jobs.forEach((j, idx) => buckets[idx % numWorkers].push(j));

await Promise.all(
  buckets.map(
    (b) =>
      new Promise((resolve, reject) => {
        const w = new Worker(__filename, { workerData: { jobs: b } });
        w.on('message', (m) => {
          results.push(m);
          if (args.out) fs.appendFileSync(args.out, JSON.stringify(m) + '\n');
          const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
          if (args.verbose || results.length % 4 === 0 || results.length === jobs.length) {
            console.error(
              `[${results.length}/${jobs.length}] ${elapsed}s | last=${m.duration}s ${m.timedOut ? 'TIMEOUT' : m.winner === 0 ? 'BLUE' : 'RED'} (${m.blueKills}:${m.redKills})`,
            );
          }
        });
        w.on('error', reject);
        w.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`Worker exited ${code}`))));
      }),
  ),
);

const wallSec = (Date.now() - t0) / 1000;
printReport(results, wallSec);
process.exit(0);
