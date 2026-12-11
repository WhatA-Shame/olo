// 把 src/ 模块重新打包成单文件 dist/index.html
// 用法: node tools/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

console.log('打包 src/entry.js …');
const result = await build({
  entryPoints: [path.join(root, 'src', 'entry.js')],
  bundle: true,
  format: 'esm',
  target: 'es2022',
  write: false,
  logLevel: 'warning',
});

const bundle = result.outputFiles[0].text;
const shell = fs.readFileSync(path.join(root, 'modular', 'index.html'), 'utf8');

const marker = /<script type="module" src="\.\.\/src\/entry\.js"><\/script>/;
if (!marker.test(shell)) throw new Error('modular/index.html 里找不到外链脚本标签');

let html = shell.replace(marker, () => `<script type="module" crossorigin>${bundle}</script>`);
html = html.replace('src="../images/beian-gongan.png"', 'src="images/beian-gongan.png"');

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.mkdirSync(path.join(root, 'dist', 'images'), { recursive: true });
// dist 里的产物经常被预览面板/本地服务器以共享读方式打开：这种句柄在 Windows 上
// 允许删除、但拒绝覆盖写（open-for-write 直接 EPERM）。所以一律"先删后写"，
// 别指望 writeFileSync 能覆盖一个被外部打开的文件。
const drop = (p) => {
  try {
    fs.unlinkSync(p);
  } catch {}
};
const out = path.join(root, 'dist', 'index.html');
drop(out);
fs.writeFileSync(out, html);
const png = path.join(root, 'dist', 'images', 'beian-gongan.png');
drop(png);
fs.copyFileSync(path.join(root, 'images', 'beian-gongan.png'), png);

const syncDir = (srcDir, dstDir) => {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(dstDir, { recursive: true });
  for (const name of fs.readdirSync(srcDir)) {
    const s = path.join(srcDir, name);
    const d = path.join(dstDir, name);
    const st = fs.statSync(s);
    if (!st.isFile()) continue;
    if (fs.existsSync(d) && fs.statSync(d).size === st.size) continue;
    drop(d);
    fs.copyFileSync(s, d);
  }
};
// 递归版：voice/ 有 banks/<音色>/ 两层，只同步一层会漏掉音库本体。
const syncTree = (srcDir, dstDir) => {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(dstDir, { recursive: true });
  for (const name of fs.readdirSync(srcDir)) {
    const s = path.join(srcDir, name);
    const d = path.join(dstDir, name);
    const st = fs.statSync(s);
    if (st.isDirectory()) {
      syncTree(s, d);
      continue;
    }
    if (fs.existsSync(d) && fs.statSync(d).size === st.size) continue;
    drop(d);
    fs.copyFileSync(s, d);
  }
};
syncDir(path.join(root, 'kart'), path.join(root, 'dist', 'kart'));
syncDir(path.join(root, 'images', 'portrait'), path.join(root, 'dist', 'images', 'portrait'));
syncDir(path.join(root, 'images', 'hero'), path.join(root, 'dist', 'images', 'hero'));
// Animalese 音库：游戏内英雄语音（54-hero-voice）按 /voice/ 取，bank 按需下载，
// 所以整包进 dist 不影响首屏；漏同步就是进对局没声音。
syncTree(path.join(root, 'voice'), path.join(root, 'dist', 'voice'));
// BGM：04-audio-2 的 BgmPlayer 按 audio/bgm/*.m4a 取，漏同步就是进对局没背景音乐。
syncTree(path.join(root, 'audio'), path.join(root, 'dist', 'audio'));

for (const pwaFile of [
  'manifest.webmanifest',
  'sw.js',
  'icon.svg',
  'apple-touch-icon.png',
  'pwa-192x192.png',
  'pwa-512x512.png',
  'pwa-maskable-512x512.png',
]) {
  const srcFile = path.join(root, 'public', pwaFile);
  const dstFile = path.join(root, 'dist', pwaFile);
  if (fs.existsSync(srcFile)) {
    drop(dstFile);
    fs.copyFileSync(srcFile, dstFile);
  }
}

console.log(`完成: dist/index.html (${(html.length / 1024 / 1024).toFixed(2)} MB)`);
