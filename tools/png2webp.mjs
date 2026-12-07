// 把 kart/*.png 贴图批量转 webp（浏览器 canvas 编码，不依赖 sharp/PIL）。
//
// 为什么不用有损压缩工具：kart 的 .bin 里记着图集尺寸（texW/texH），
// 加载端用 texStorage2D 做不可变存储，**尺寸差一个像素就永远是白模**。
// 所以这里只换编码，宽高原样不动。
//
// 用法: node tools/png2webp.mjs [--quality=0.92] [--lossless] [--only=a,b]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KART = path.join(root, 'kart');
const argv = process.argv.slice(2);
const quality = Number((argv.find((a) => a.startsWith('--quality=')) || '').split('=')[1]) || 0.92;
const lossless = argv.includes('--lossless');
const only = ((argv.find((a) => a.startsWith('--only=')) || '').split('=')[1] || '').split(',').filter(Boolean);
const PORT = 8901;
const CDP = 9411;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const names = fs
  .readdirSync(KART)
  .filter((f) => f.endsWith('.png'))
  .filter((f) => (only.length ? only.includes(f.slice(0, -4)) : true));

const HTML = `<!doctype html><meta charset="utf-8"><pre id=log></pre><script type=module>
const log=(s)=>{document.getElementById('log').textContent+=s+'\\n';};
const list = await (await fetch('/list')).json();
for (const name of list) {
  try {
    const r = await fetch('/kart/' + name + '.png');
    const blob = await r.blob();
    const bmp = await createImageBitmap(blob);
    const c = new OffscreenCanvas(bmp.width, bmp.height);
    const g = c.getContext('2d');
    g.drawImage(bmp, 0, 0);
    const out = await c.convertToBlob({ type: 'image/webp', quality: ${lossless ? 1 : quality} });
    const buf = await out.arrayBuffer();
    const res = await fetch('/save/' + name, { method: 'POST', body: buf });
    log(name + ' ' + bmp.width + 'x' + bmp.height + ' ' + Math.round(blob.size/1024) + 'K -> ' + Math.round(buf.byteLength/1024) + 'K ' + res.status);
  } catch (e) { log('ERR ' + name + ' ' + e.message); }
}
log('DONE');
window.__done = true;
</script>`;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const p = decodeURIComponent(url.pathname);
  if (p === '/') return res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(HTML);
  if (p === '/list') return res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(names.map((n) => n.slice(0, -4))));
  if (req.method === 'POST' && p.startsWith('/save/')) {
    const id = p.slice(6).replace(/[^\w.-]/g, '_');
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const buf = Buffer.concat(chunks);
      if (buf.subarray(8, 12).toString('ascii') !== 'WEBP') {
        res.writeHead(400).end('not webp');
        return;
      }
      fs.writeFileSync(path.join(KART, `${id}.webp`), buf);
      res.writeHead(200).end('ok');
    });
    return;
  }
  if (p.startsWith('/kart/')) {
    const f = path.join(KART, p.slice(6));
    if (!f.startsWith(KART) || !fs.existsSync(f)) return res.writeHead(404).end('404');
    return res.writeHead(200, { 'content-type': 'image/png' }).end(fs.readFileSync(f));
  }
  res.writeHead(404).end('404');
});
server.listen(PORT, '127.0.0.1');

const profile = path.join(root, '.herocheck', 'profile-webp');
fs.mkdirSync(profile, { recursive: true });
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--mute-audio', '--hide-scrollbars', `--remote-debugging-port=${CDP}`, `--user-data-dir=${profile}`, '--window-size=400,300', 'about:blank'], { stdio: 'ignore' });
let ws;
for (let i = 0; i < 100; i++) {
  await sleep(250);
  try {
    const list2 = await (await fetch(`http://127.0.0.1:${CDP}/json`)).json();
    const page = list2.find((t) => t.type === 'page');
    if (page) { ws = new WebSocket(page.webSocketDebuggerUrl); break; }
  } catch {}
}
if (!ws) { console.error('chrome 起不来'); process.exit(2); }
let seq = 0;
const pend = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
await new Promise((r) => ws.addEventListener('open', r));
const send = (method, params = {}) => new Promise((res) => { const id = ++seq; pend.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (x) => { const r = await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); return r.result?.result?.value; };
await send('Page.enable');
await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/` });

let done = false;
for (let i = 0; i < 400; i++) {
  await sleep(500);
  if (await ev('!!window.__done')) { done = true; break; }
}
const logText = await ev("document.getElementById('log').textContent");
console.log(logText || '(无输出)');

// 汇总
let before = 0, after = 0, n = 0;
for (const f of names) {
  const png = path.join(KART, f);
  const webp = path.join(KART, f.replace(/\.png$/, '.webp'));
  if (fs.existsSync(webp)) { before += fs.statSync(png).size; after += fs.statSync(webp).size; n++; }
}
console.log(`\n${n}/${names.length} 个转换完成：${(before / 1048576).toFixed(1)}MB → ${(after / 1048576).toFixed(1)}MB（省 ${(((before - after) / before) * 100).toFixed(0)}%）`);
chrome.kill('SIGTERM');
server.close();
process.exit(done ? 0 : 1);
