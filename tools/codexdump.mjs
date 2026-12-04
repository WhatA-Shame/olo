// 一次性：把游戏内图鉴数据 dump 成 JSON（分块取回，避免大 payload 卡死）
// 用法: node tools/_codexdump.mjs <url> <out.json>
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const url = process.argv[2];
const outFile = process.argv[3];
const CDP = 9446;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find((p) => fs.existsSync(p));
const profile = path.join(root, '.herocheck', 'profile-cdp');
fs.mkdirSync(profile, { recursive: true });
const ch = spawn(CHROME, ['--headless=new', '--disable-gpu', '--mute-audio', `--remote-debugging-port=${CDP}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });

for (let i = 0; i < 60; i++) {
  await sleep(250);
  try {
    if (await fetch(`http://127.0.0.1:${CDP}/json/version`)) break;
  } catch {}
}
const list = await (await fetch(`http://127.0.0.1:${CDP}/json`)).json();
const page = list.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  else if (m.method === 'Runtime.exceptionThrown') console.log('EXCEPTION:', JSON.stringify(m.params.exceptionDetails).slice(0, 500));
});
await new Promise((r) => ws.addEventListener('open', r));
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 600));
  return r.result?.result?.value;
};

await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.navigate', { url });
await sleep(9000);

const total = await ev(`(() => { window.__dump = JSON.stringify(window.__codexDump()); return window.__dump.length; })()`);
if (typeof total !== 'number') throw new Error('__codexDump 不可用');
console.log('JSON 长度', total);

const CH = 40000;
let text = '';
for (let i = 0; i < total; i += CH) {
  const part = await ev(`window.__dump.slice(${i}, ${i + CH})`);
  text += part;
  process.stdout.write(`\r取回 ${Math.min(i + CH, total)}/${total}`);
}
console.log('');
fs.writeFileSync(outFile, text, 'utf8');
console.log('SAVED', outFile, (fs.statSync(outFile).size / 1024).toFixed(0) + 'KB');
ws.close();
ch.kill('SIGTERM');
process.exit(0);
