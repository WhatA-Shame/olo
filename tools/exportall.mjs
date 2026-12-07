// 驱动 export-all.html 把「预设模型目录」里的模型逐个导成 GLB。
//
// 用法:
//   node tools/exportall.mjs                 # 导出全部（已有 .glb 的自动跳过）
//   node tools/exportall.mjs --only=a,b,c    # 只导这几个 id
//   node tools/exportall.mjs --force         # 重导已存在的
//
// 前置：先 node tools/glbsink.mjs，再用 esbuild 把 .tmpchar/entry-all.js 打成 bundle-all.js
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const PORT = 8899;
const CDP = Number((argv.find((a) => a.startsWith('--cdp=')) || '').split('=')[1]) || 9401;
const only = ((argv.find((a) => a.startsWith('--only=')) || '').split('=')[1] || '').split(',').filter(Boolean);
const force = argv.includes('--force');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const profile = path.join(root, '.herocheck', 'profile-export');
fs.mkdirSync(profile, { recursive: true });

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    '--disable-gpu',
    '--mute-audio',
    '--hide-scrollbars',
    `--remote-debugging-port=${CDP}`,
    `--user-data-dir=${profile}`,
    '--window-size=800,600',
    'about:blank',
  ],
  { stdio: 'ignore' },
);

let ws;
for (let i = 0; i < 120; i++) {
  await sleep(250);
  try {
    const list = await (await fetch(`http://127.0.0.1:${CDP}/json`)).json();
    const page = list.find((t) => t.type === 'page');
    if (page) {
      ws = new WebSocket(page.webSocketDebuggerUrl);
      break;
    }
  } catch {}
}
if (!ws) {
  console.error('chrome 起不来');
  process.exit(2);
}

let seq = 0;
const pend = new Map();
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) {
    pend.get(m.id)(m);
    pend.delete(m.id);
  }
});
await new Promise((r) => ws.addEventListener('open', r));
const send = (method, params = {}) =>
  new Promise((res) => {
    const id = ++seq;
    pend.set(id, res);
    ws.send(JSON.stringify({ id, method, params }));
  });
const ev = async (expr, timeout = 0) => {
  const p = send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (!timeout) {
    const r = await p;
    if (r.result?.exceptionDetails) return { err: r.result.exceptionDetails.text + ' ' + (r.result.exceptionDetails.exception?.description || '') };
    return { val: r.result?.result?.value };
  }
  const r = await Promise.race([p, sleep(timeout).then(() => null)]);
  if (!r) return { err: 'timeout ' + timeout + 'ms' };
  if (r.result?.exceptionDetails) return { err: r.result.exceptionDetails.text + ' ' + (r.result.exceptionDetails.exception?.description || '') };
  return { val: r.result?.result?.value };
};

await send('Page.enable');
await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/export-all.html` });

let ready = false;
for (let i = 0; i < 240; i++) {
  await sleep(500);
  const r = await ev('!!window.__READY');
  if (r.val) {
    ready = true;
    break;
  }
}
if (!ready) {
  console.error('页面没就绪:', (await ev("document.getElementById('log')?.textContent")).val);
  chrome.kill('SIGTERM');
  process.exit(2);
}

const all = JSON.parse((await ev('JSON.stringify(window.__ALL)')).val);
const existing = new Set(
  fs.existsSync(path.join(root, '.kart', 'glb-all'))
    ? fs.readdirSync(path.join(root, '.kart', 'glb-all')).filter((f) => f.endsWith('.glb')).map((f) => f.slice(0, -4))
    : [],
);

const targets = all.filter((m) => (only.length ? only.includes(m.id) : true) && (force || !existing.has(m.id)));
console.log(`共 ${all.length} 个模型，本次导出 ${targets.length} 个（已有 ${existing.size}）`);

let ok = 0;
let bad = 0;
for (const [i, m] of targets.entries()) {
  const t0 = Date.now();
  const r = await ev(`window.__exportOne(${JSON.stringify(m.id)})`, 180000);
  const dt = ((Date.now() - t0) / 1000).toFixed(1);
  if (r.err) {
    bad++;
    console.log(`✗ [${i + 1}/${targets.length}] ${m.id} ${m.name} — ${r.err}`);
  } else {
    ok++;
    console.log(`✓ [${i + 1}/${targets.length}] ${r.val} (${dt}s)`);
  }
}

console.log(`\n完成: ${ok} 成功 / ${bad} 失败`);
chrome.kill('SIGTERM');
process.exit(bad ? 1 : 0);
