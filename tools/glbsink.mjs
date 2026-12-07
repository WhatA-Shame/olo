// 把编辑器里的模型批量导成 GLB 的落地服务器。
//
// 模型类只能用浏览器跑（three + canvas 现场拼几何），而 CDP 一次性取回十几 MB 的 base64 会死锁。
// 所以这里起一个本地 HTTP 服务：静态托管编辑器工程，同时接 POST /save/<id> 把 GLB 直接写盘。
//
// 用法: node tools/glbsink.mjs [--port 8899]
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WEB = path.join(root, '.tmpchar');
const OUT = path.join(root, '.kart', 'glb-all');
const PORT = Number((process.argv.find((a) => a.startsWith('--port=')) || '').split('=')[1]) || 8899;

fs.mkdirSync(OUT, { recursive: true });

const MIME = {
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.ts': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.glb': 'model/gltf-binary',
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const p = decodeURIComponent(url.pathname);

  // 收模型：body 就是裸 GLB 字节
  if (req.method === 'POST' && p.startsWith('/save/')) {
    const id = p.slice('/save/'.length).replace(/[^\w.-]/g, '_');
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      chunks.push(c);
      size += c.length;
    });
    req.on('end', () => {
      const buf = Buffer.concat(chunks);
      if (!buf.length || buf.subarray(0, 4).toString('ascii') !== 'glTF') {
        res.writeHead(400).end('not a glb');
        return;
      }
      fs.writeFileSync(path.join(OUT, `${id}.glb`), buf);
      process.stdout.write(`  ← ${id}.glb  ${(size / 1048576).toFixed(1)}MB\n`);
      res.writeHead(200, { 'content-type': 'text/plain' }).end(String(size));
    });
    return;
  }

  // 已导出清单（驱动脚本用来断点续传）
  if (p === '/list') {
    const ids = fs
      .readdirSync(OUT)
      .filter((f) => f.endsWith('.glb'))
      .map((f) => f.slice(0, -4));
    res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(ids));
    return;
  }

  let file = path.join(WEB, p === '/' ? 'export-all.html' : p);
  if (!file.startsWith(WEB)) {
    res.writeHead(403).end('forbidden');
    return;
  }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404).end('404 ' + p);
    return;
  }
  res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`glbsink http://127.0.0.1:${PORT}/  →  ${OUT}`);
});
