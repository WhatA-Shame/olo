// 从 dist/index.html 抓取「原版 UI」快照，生成 docs/ui-kit.html
// 用法: node tools/uikit.mjs
//
// 产物是一个可切换页面的单文件 HTML：
//   主界面 / 设置 / 操作说明 / 选人 / 图鉴（英雄 · 矩阵 · 装备 · 状态 · 公式 · 日志）
// 样式直接取自运行时注入的 <style>（已经过 u→calc(var(--sf-u)*n) 与 color-mix 降级处理），
// 因此和游戏里的观感一致。改完把文件发回来，用 tools/uikit-apply.mjs 回灌。
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// ────────────────────────────────────────────────────────────
// 3D 质感参考页：不是游戏界面，是给改版方的「手感样本」。
// 硬编码在这里，重跑抓取不会丢。
const PAGE_3D = `
<div class="k3">
  <header class="k3__head">
    <p class="k3__eyebrow">DESIGN SPEC</p>
    <h1 class="k3__title">3D 质感参考</h1>
    <p class="k3__lead">这一页不是游戏界面，是给改版用的<b>手感样本</b>。三组示范分别对应按钮、卡片、图标键的立体做法，改版时把同样的结构套到原有类名上即可。本页尺寸用 px 便于阅读，正式改版请换回 <code>u</code> 单位。</p>
  </header>

  <section class="k3__sec">
    <div class="k3__sechead"><h2>按钮</h2><span>顶面渐变 + 侧壁挤出 + 落地投影</span></div>
    <div class="k3__stage">
      <button class="k3-btn" type="button">开始对战</button>
      <button class="k3-btn k3-btn--side" type="button">操作说明</button>
      <button class="k3-btn k3-btn--ghost" type="button">恢复默认</button>
    </div>
    <p class="k3__note">静止时 6px 侧壁。悬停整体抬起 2px、投影拉长；按下压回 4px、侧壁收到 2px。手感来自<b>厚度变化</b>，不是缩放——缩放会让文字发虚。</p>
  </section>

  <section class="k3__sec">
    <div class="k3__sechead"><h2>卡片</h2><span>跟随指针倾斜 + 移动高光</span></div>
    <div class="k3__stage k3__stage--cards">
      <article class="k3-card" data-k3-tilt>
        <span class="k3-card__glow"></span>
        <h3>巨锹神</h3>
        <p class="k3-card__sub">坦克 · 下路</p>
        <dl class="k3-card__stats">
          <div><dt>生命</dt><dd>3650</dd></div>
          <div><dt>护甲</dt><dd>120</dd></div>
          <div><dt>魔抗</dt><dd>70</dd></div>
        </dl>
      </article>
      <article class="k3-card" data-k3-tilt>
        <span class="k3-card__glow"></span>
        <h3>心狠手辣喵</h3>
        <p class="k3-card__sub">刺客 · 打野</p>
        <dl class="k3-card__stats">
          <div><dt>生命</dt><dd>3120</dd></div>
          <div><dt>物攻</dt><dd>182</dd></div>
          <div><dt>移速</dt><dd>5.70</dd></div>
        </dl>
      </article>
      <article class="k3-card" data-k3-tilt>
        <span class="k3-card__glow"></span>
        <h3>天冬宝</h3>
        <p class="k3-card__sub">法师 · 中路</p>
        <dl class="k3-card__stats">
          <div><dt>生命</dt><dd>2980</dd></div>
          <div><dt>法强</dt><dd>96</dd></div>
          <div><dt>射程</dt><dd>6.20</dd></div>
        </dl>
      </article>
    </div>
    <p class="k3__note">倾角上限 8°，指针位置同时驱动高光圆心。移出立即回正，<b>不要做弹性回弹</b>——对局里会显得飘，也拖慢下一次读数。</p>
  </section>

  <section class="k3__sec">
    <div class="k3__sechead"><h2>图标键</h2><span>方形、有键程、可按</span></div>
    <div class="k3__stage">
      <button class="k3-key" type="button" aria-label="图鉴"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A1.5 1.5 0 015.5 4H10v16H5.5A1.5 1.5 0 014 18.5z"/><path d="M20 5.5A1.5 1.5 0 0018.5 4H14v16h4.5a1.5 1.5 0 001.5-1.5z"/></svg></button>
      <button class="k3-key" type="button" aria-label="设置"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M4.5 4.5l1.7 1.7M17.8 17.8l1.7 1.7M2.8 12h2.4M18.8 12h2.4M4.5 19.5l1.7-1.7M17.8 6.2l1.7-1.7"/></svg></button>
      <button class="k3-key" type="button" aria-label="商店"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16l-1.4 11.2a1.6 1.6 0 01-1.6 1.4H7a1.6 1.6 0 01-1.6-1.4z"/><path d="M8.5 8V6a3.5 3.5 0 017 0v2"/></svg></button>
      <button class="k3-key" type="button" aria-label="表情"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1 1.4 2.2 2 3.5 2s2.5-.6 3.5-2"/><circle cx="9" cy="9.6" r=".9" fill="currentColor" stroke="none"/><circle cx="15" cy="9.6" r=".9" fill="currentColor" stroke="none"/></svg></button>
    </div>
    <p class="k3__note">键程 5px，按下沉 3px。方形圆角 16px 和按钮的 14px 保持同一套圆角节奏，别每个组件一个数。</p>
  </section>

  <section class="k3__sec">
    <div class="k3__sechead"><h2>实现要点</h2><span>照这个抄，不要引新依赖</span></div>
    <ul class="k3__rules">
      <li><b>厚度用 box-shadow 堆</b>：<code>0 6px 0 侧壁色</code>。不要用 translateZ 叠几十层伪元素做侧面，节点数和重绘都吃不消。</li>
      <li><b>只动 transform 和 box-shadow</b>，别动 width / height / margin。游戏是 30Hz 逻辑 + 逐帧渲染，触发布局的动画会掉帧。</li>
      <li><b>倾斜必须判指针类型</b>：<code>pointerType === 'touch'</code> 直接返回，否则手指划动会一边滚一边歪。</li>
      <li><b>对比度优先于质感</b>：立体阴影压暗的是边缘，不是文字。正文颜色别低于 <code>#93a7cc</code> 这个亮度。</li>
      <li><b>回灌友好</b>：3D 效果写在新类名上叠加旧类名（<code>class="sf-btn k3d-btn"</code>），不要直接改 <code>.sf-btn</code> 的原有声明，否则我在源码里对不上。</li>
    </ul>
  </section>
</div>
`;

const BLOCK = new Set(
  'div nav header aside section article footer ul ol li table thead tbody tr td th h1 h2 h3 h4 h5 h6 p button label form'.split(' '),
);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9501;
process.on('uncaughtException', (e) => { console.error('UNCAUGHT', e); process.exit(9); });
process.on('unhandledRejection', (e) => { console.error('REJECT', e); process.exit(8); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const profile = path.join(root, '.herocheck', 'profile-uikit');
fs.mkdirSync(profile, { recursive: true });

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    '--disable-gpu',
    '--allow-file-access-from-files',
    '--hide-scrollbars',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    '--window-size=1440,900',
    'about:blank',
  ],
  { stdio: 'ignore' },
);

let ws;
try {
  for (let i = 0; i < 80; i++) {
    await sleep(250);
    try {
      if (await fetch(`http://127.0.0.1:${PORT}/json/version`)) break;
    } catch {}
  }
  const targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
  const page = targets.find((t) => t.type === 'page');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  let seq = 0;
  const pending = new Map();
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m);
      pending.delete(m.id);
    }
  });
  await new Promise((r) => ws.addEventListener('open', r));
  const send = (method, params = {}) =>
    new Promise((res) => {
      const id = ++seq;
      pending.set(id, res);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const ev = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 800));
    return r.result.result.value;
  };

  const boot = async () => {
    await send('Page.navigate', { url: 'file:///G:/github/olo/dist/index.html' });
    for (let i = 0; i < 60; i++) {
      await sleep(500);
      if (await ev("!!document.querySelector('.sf-home')")) break;
    }
    await sleep(2200);
  };

  console.log('[1] cdp connected');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await boot();

  console.log('[2] home ready');
  const backdrop = await ev(`(() => {
    const c = document.querySelector('canvas.sf-backdrop');
    return c ? c.toDataURL('image/webp', 0.82) : '';
  })()`);

  const home = await ev(`(() => {
    const el = document.querySelector('.sf-screen.sf-home');
    const c = el.cloneNode(true);
    c.querySelectorAll('.has-gb').forEach((n) => n.classList.remove('has-gb'));
    c.querySelectorAll('.sf-btn--gb-entry, .sf-home__stats, .sf-gb-pill').forEach((n) => n.remove());
    c.querySelectorAll('[data-sf-gb-enhanced]').forEach((n) => n.removeAttribute('data-sf-gb-enhanced'));
    // hidden 的设备辅助按钮（安装到桌面等）在原版里不显示，但它的 display 被 CSS 覆盖了，直接摘掉
    c.querySelectorAll('.sf-home__mobbtn[hidden], .sf-settings__mobbtn[hidden]').forEach((n) => n.remove());
    // 设备辅助按钮的图标槽在 headless 里退化成了文字，和旁边的文字标签重复，摘掉
    c.querySelectorAll('.sf-home__mobbtn .sf-i, .sf-settings__mobbtn .sf-i').forEach((n) => {
      if (!n.querySelector('svg')) n.remove();
    });
    return c.outerHTML;
  })()`);
  console.log('[3] home', home.length);

  // ── 设置 ────────────────────────────────────────────────
  await ev(`(() => { [...document.querySelectorAll('.sf-home button')].find((b) => b.textContent.includes('设置')).click(); return true; })()`);
  await sleep(900);
  const settings = await ev(`(() => {
    const d = document.querySelector('.sf-dialog-scrim');
    if (!d) return '';
    d.querySelectorAll('.sf-settings__mobbtn[hidden], .sf-home__mobbtn[hidden]').forEach((n) => n.remove());
    return d.outerHTML;
  })()`);
  await ev(`(() => { document.querySelector('.sf-dialog-scrim .sf-iconbtn--quiet').click(); return true; })()`);
  await sleep(600);
  console.log('[4] settings', settings.length);

  // ── 操作说明 ────────────────────────────────────────────
  await ev(`(() => { [...document.querySelectorAll('.sf-home button')].find((b) => b.textContent.includes('操作说明')).click(); return true; })()`);
  await sleep(900);
  const guidePanels = [];
  for (let i = 0; i < 3; i++) {
    await ev(`(() => {
      const tabs = [...document.querySelectorAll('.sf-dialog .sf-tab')];
      if (tabs[${i}]) tabs[${i}].click();
      return true;
    })()`);
    await sleep(350);
    guidePanels.push(
      await ev(`(() => {
        const howto = document.querySelector('.sf-dialog .sf-howto');
        return howto ? howto.lastElementChild.innerHTML : '';
      })()`),
    );
  }
  const guide = await ev(`(() => {
    const howto = document.querySelector('.sf-dialog .sf-howto');
    document.querySelectorAll('.sf-dialog .sf-tab')[0]?.click();
    howto.lastElementChild.outerHTML = '<div class="kit-tabpanels" data-kit-panels="1"></div>';
    return document.querySelector('.sf-dialog-scrim').outerHTML;
  })()`);
  await ev(`(() => { document.querySelector('.sf-dialog-scrim .sf-iconbtn--quiet').click(); return true; })()`);
  await sleep(600);
  console.log('[5] guide', guide.length, 'panels', guidePanels.map((x) => x.length).join('/'));

  // ── 选人 ────────────────────────────────────────────────
  await ev(`(() => { [...document.querySelectorAll('.sf-home button')].find((b) => b.textContent.includes('开始对战')).click(); return true; })()`);
  for (let i = 0; i < 40; i++) {
    await sleep(400);
    if (await ev("!!document.querySelector('.sf-select')")) break;
  }
  await sleep(2400);
  console.log('[6] select ready');

  // 立绘缩到 2 倍显示尺寸再转 webp，分块跑避免一次 evaluate 卡住渲染进程
  let portraitInfo = { count: 0, bytes: 0 };
  for (let from = 0; from < 40; from += 7) {
    const part = await ev(`(async () => {
      const imgs = [...document.querySelectorAll('.sf-hcard img')].slice(${from}, ${from + 7});
      const ready = (img) => (img.complete && img.naturalWidth)
        ? Promise.resolve()
        : new Promise((r) => {
            const t = setTimeout(r, 1200);
            img.addEventListener('load', () => { clearTimeout(t); r(); }, { once: true });
            img.addEventListener('error', () => { clearTimeout(t); r(); }, { once: true });
          });
      for (const img of imgs) {
        await ready(img);
        const c = document.createElement('canvas');
        c.width = c.height = 128;
        c.getContext('2d').drawImage(img, 0, 0, 128, 128);
        img.src = c.toDataURL('image/webp', 0.86);
      }
      return { count: imgs.length, bytes: imgs.reduce((n, i) => n + i.src.length, 0) };
    })()`);
    portraitInfo.count += part.count;
    portraitInfo.bytes += part.bytes;
  }
  console.log('[7] portraits', JSON.stringify(portraitInfo));

  const select = await ev(`(() => {
    const el = document.querySelector('.sf-select');
    const c = el.cloneNode(true);
    const cv = c.querySelector('.sf-select__canvas');
    if (cv) {
      const ph = document.createElement('div');
      ph.className = 'kit-slot';
      ph.dataset.slot = '3d';
      ph.innerHTML = '<b>3D 立绘</b><small>576 × 684 · 实时渲染，非 UI</small>';
      cv.replaceWith(ph);
    }
    return c.outerHTML;
  })()`);
  console.log('[8] select', select.length);

  // 样式要分两次抓：sf-menu-select 进过选人页才有，sf-codex / sf-hud-shop 开过图鉴才有
  const grabStyles = () => ev(`(() => {
    const out = [];
    document.querySelectorAll('style').forEach((s) => {
      if (s.id === 'sf-community-style') return;      // 留言板扩展，不属于原版 UI
      if (!s.id && !out.length) return;                // 第一条无 id 的是启动占位样式
      if (!s.textContent.trim()) return;
      out.push({ id: s.id || 'inline', css: s.textContent });
    });
    return out;
  })()`);
  const stylesEarly = await grabStyles();
  console.log('[8b] styles early', stylesEarly.length);

  // ── 图鉴 ────────────────────────────────────────────────
  // 选人页状态复杂，重新载入回主界面再进图鉴最稳
  await boot();
  console.log('[9] back home for codex');
  await ev(`(() => { [...document.querySelectorAll('.sf-home button')].find((b) => b.textContent.includes('图鉴')).click(); return true; })()`);
  for (let i = 0; i < 40; i++) {
    await sleep(300);
    if (await ev("!!document.querySelector('.sf-cdx')")) break;
  }
  await sleep(1500);

  // 图鉴内所有 <img> 转 data URI：列表 96²、大图 256²
  const inlineImgs = async () => {
    let n = 0;
    for (let round = 0; round < 8; round++) {
      const r = await ev(`(async () => {
        const imgs = [...document.querySelectorAll('.sf-dialog--codex img')].filter((i) => !i.src.startsWith('data:'));
        if (!imgs.length) return 0;
        for (const img of imgs.slice(0, 10)) {
          if (!(img.complete && img.naturalWidth)) {
            await new Promise((res) => {
              const t = setTimeout(res, 900);
              img.addEventListener('load', () => { clearTimeout(t); res(); }, { once: true });
              img.addEventListener('error', () => { clearTimeout(t); res(); }, { once: true });
            });
          }
          if (!(img.naturalWidth)) { img.removeAttribute('src'); continue; }
          const box = Math.round(img.getBoundingClientRect().width) || 96;
          const side = Math.min(256, Math.max(64, box * 2));
          const c = document.createElement('canvas');
          c.width = c.height = side;
          c.getContext('2d').drawImage(img, 0, 0, side, side);
          img.src = c.toDataURL('image/webp', 0.86);
        }
        return imgs.length;
      })()`);
      if (!r) break;
      n += Math.min(r, 10);
    }
    return n;
  };

  const codexTabs = await ev(`(() => [...document.querySelectorAll('.sf-cdx__bar [role=tab]')].map((t) => t.textContent.trim()))()`);
  console.log('[10] codex tabs', JSON.stringify(codexTabs));

  const codex = {};
  const grabCodex = () => ev(`(() => {
    // 抓之前把所有滚动容器归零，否则截出来的是中间某一段
    document.querySelectorAll('.sf-cdx__detail, .sf-cdx__scroll, .sf-cdx__list, .sf-cdx__pane')
      .forEach((el) => { el.scrollTop = 0; });
    const d = document.querySelector('.sf-dialog-scrim');
    return d ? d.outerHTML : '';
  })()`);

  // 英雄详情
  await inlineImgs();
  codex['codex-hero'] = await grabCodex();
  console.log('[11] codex-hero', codex['codex-hero'].length);

  // 定位矩阵
  await ev(`(() => {
    const chip = [...document.querySelectorAll('.sf-cdx__chip')].find((c) => c.textContent.includes('定位矩阵'));
    if (chip) chip.click();
    return !!chip;
  })()`);
  await sleep(700);
  await inlineImgs();
  codex['codex-matrix'] = await grabCodex();
  console.log('[12] codex-matrix', codex['codex-matrix'].length);

  // 切回详情，再走其余四个标签
  await ev(`(() => {
    const chip = [...document.querySelectorAll('.sf-cdx__chip')].find((c) => c.textContent.includes('英雄详情') || c.textContent.includes('卡片'));
    if (chip) chip.click();
    return true;
  })()`);
  await sleep(400);

  const tabSnaps = [
    ['codex-items', 1, `(() => {
        // 97 件装备的 DOM 有 1.4MB，只留前 14 件做版式样本
        const list = document.querySelector('.sf-cdx__list');
        let total = 0;
        if (list) {
          const items = [...list.querySelectorAll('.sf-cdx__item')];
          total = items.length;
          items.slice(14).forEach((n) => n.remove());
          const note = document.createElement('p');
          note.className = 'kit-note';
          note.textContent = '（示例截取前 14 / ' + total + ' 件，完整数据在游戏里）';
          list.insertBefore(note, list.firstChild);
        }
        return total;
      })()`],
    ['codex-buffs', 2, `(() => {
        // 132 个状态按分组渲染，只留前两组做版式样本
        const wrap = document.querySelector('.sf-cdx__scroll');
        let total = 0;
        if (wrap) {
          const grids = [...wrap.querySelectorAll('.sf-cdx__bgrid')];
          total = grids.reduce((n, g) => n + g.querySelectorAll('.sf-cdx__bcard').length, 0);
          grids.slice(2).forEach((g) => g.remove());
          [...wrap.querySelectorAll('.sf-heading')].slice(2).forEach((h) => h.remove());
          const note = document.createElement('p');
          note.className = 'kit-note';
          note.textContent = '（示例截取前 2 组 / 共 ' + total + ' 个状态，完整数据在游戏里）';
          wrap.insertBefore(note, wrap.firstChild);
        }
        return total;
      })()`],
    ['codex-stats', 3, null],
    ['codex-log', 4, null],
  ];
  for (const [key, idx, trim] of tabSnaps) {
    await ev(`(() => {
      const tabs = [...document.querySelectorAll('.sf-cdx__bar [role=tab]')];
      if (tabs[${idx}]) tabs[${idx}].click();
      return true;
    })()`);
    await sleep(800);
    if (trim) console.log(`     ${key} trim ->`, await ev(trim));
    await inlineImgs();
    codex[key] = await grabCodex();
    console.log(`[13] ${key}`, codex[key].length);
  }

  // ── 对局内：HUD / 商店 / 战况 / 结算 ──────────────────────────
  // 这几块样式是进对局才注入的（sf-hud-*），所以必须在这里重新抓一次 style
  await send('Page.navigate', { url: 'file:///G:/github/olo/dist/index.html?skipmenu=1&auto=1&hero=panyue' });
  let hudReady = false;
  for (let i = 0; i < 160; i++) {
    await sleep(500);
    if (await ev("!!document.querySelector('.sf-hud') && !document.querySelector('.sf-loading-root')")) { hudReady = true; break; }
  }
  console.log('[14a] match ready', hudReady);
  await sleep(2600);

  // 克隆一块对局内 UI：画布换成占位块、头像先就地压到 96px（克隆体是离屏的，图片还没加载）
  const cloneHud = (sel, opts = {}) => ev(`(async () => {
    const src = document.querySelector(${JSON.stringify(sel)});
    if (!src) return '';
    for (const img of [...src.querySelectorAll('img')]) {
      if (!img.getAttribute('src')) { img.remove(); continue; }
      if (!(img.complete && img.naturalWidth)) { img.remove(); continue; }
      const side = 96;
      const cv = document.createElement('canvas');
      cv.width = cv.height = side;
      cv.getContext('2d').drawImage(img, 0, 0, side, side);
      try { img.src = cv.toDataURL('image/webp', 0.8); } catch (e) { img.remove(); }
    }
    const c = src.cloneNode(true);
    c.querySelectorAll('canvas').forEach((cv) => {
      const ph = document.createElement('div');
      ph.className = 'kit-slot kit-slot--fill';
      ph.innerHTML = '<b>3D 画面</b><small>实时渲染，非 UI</small>';
      cv.replaceWith(ph);
    });
    ${
      opts.dropHidden
        ? "['.sf-hud__shop', '.sf-hud__sb', '.sf-result-root'].forEach((s) => c.querySelectorAll(s).forEach((n) => n.remove()));"
        : ''
    }
    return c.outerHTML;
  })()`);

  const match = {};
  match.hud = await cloneHud('.sf-hud', { dropHidden: true });
  console.log('[14b] hud', match.hud.length);

  await ev('window.__moba.hud.setShopOpen(true)');
  await sleep(900);
  match.shop = await cloneHud('.sf-hud__shop');
  console.log('[14c] shop', match.shop.length);
  await ev('window.__moba.hud.setShopOpen(false)');
  await sleep(400);

  await ev('window.__moba.hud.setScoreboardOpen(true)');
  await sleep(900);
  match.board = await cloneHud('.sf-hud__sb');
  console.log('[14d] board', match.board.length);
  await ev('window.__moba.hud.setScoreboardOpen(false)');
  await sleep(300);

  // 结算：直接把对局判成结束，让引擎自己走结算流程
  await ev("(() => { const s = window.__moba.session.state; s.over = true; s.winner = 'blue'; return true; })()");
  for (let i = 0; i < 24; i++) {
    await sleep(500);
    if (await ev("!!document.querySelector('.sf-result')")) break;
  }
  await sleep(2200);
  match.result = await cloneHud('.sf-result-root');
  console.log('[14e] result', match.result.length);

  // ── 样式（图鉴打开后再抓一次，补上 sf-codex / sf-hud-shop）────────────
  const stylesLate = await grabStyles();
  const styleMap = new Map();
  for (const s of [...stylesEarly, ...stylesLate]) styleMap.set(s.id, s);
  const styles = [...styleMap.values()];
  console.log('[14] styles', styles.length, styles.map((s) => s.id || 'inline').join(','));

  const html = build({ styles, home, settings, guide, guidePanels, select, backdrop, codex, match });
  const out = path.join(root, 'docs', 'ui-kit.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  try { fs.unlinkSync(out); } catch {}
  fs.writeFileSync(out, html);
  console.log(`完成 docs/ui-kit.html  ${(html.length / 1024).toFixed(0)} KB`);
  process.exit(0);
} finally {
  try { ws?.close(); } catch {}
  chrome.kill('SIGTERM');
}


function build({ styles, home, settings, guide, guidePanels, select, backdrop, codex, match }) {
  const css = styles
    .map((s) => `<style id="ui-${s.id.replace(/[^a-z0-9-]/gi, '')}">\n${s.css.trim()}\n</style>`)
    .join('\n');

  const SOURCE = {
    home: 'src/35-ui-3.js · BH()',
    settings: 'src/34-ui-2.js · wH() / ny()',
    guide: 'src/35-ui-3.js · zH()',
    select: 'src/35-ui-3.js · RH()',
    'codex-hero': 'src/48-codex.js · openCodex() 英雄详情',
    'codex-matrix': 'src/48-codex.js · openCodex() 定位矩阵',
    'codex-items': 'src/48-codex.js · renderItemsTab()',
    'codex-buffs': 'src/48-codex.js · renderBuffsTab()',
    'codex-stats': 'src/48-codex.js · renderStatsTab()',
    'codex-log': 'src/48-codex.js · renderChangelogTab()',
    hud: 'src/36~40 · 对局内 HUD（比分牌 / 小地图 / 状态栏 / 技能键 / 播报）',
    shop: 'src/39-ui-7.js · 商店面板',
    board: 'src/39-ui-7.js · 战况面板（Tab）',
    result: 'src/36-ui-4.js · 结算面板',
  };

  // 这几页没有菜单背景图：对局界面本来就叠在 3D 画面上，用纯色底更干净
  const PLAIN = new Set(['kit-3d', 'hud', 'shop', 'board', 'result']);

  const card = (id, body) => {
    const isDialog = id === 'settings' || id === 'guide' || id.startsWith('codex-');
    const underlay = isDialog ? '        <div class="kit-underlay" data-underlay="home"></div>\n' : '';
    const bg = PLAIN.has(id)
      ? ''
      : `        <div class="kit-backdrop" style="background-image:url('${backdrop}')"></div>\n`;
    // 对局页：HUD 是叠在 3D 画面上的，这里用一层渐变代表那部分画面
    const bg3d = ['hud', 'shop', 'board', 'result'].includes(id)
      ? '        <div class="kit-bg3d"><span>3D 对局画面 · 实时渲染</span></div>\n'
      : '';
    return `<!-- ${id} ← ${SOURCE[id]} -->
    <section class="kit-screen" data-screen="${id}"${id === 'home' ? '' : ' hidden'}>
      <div class="sf-root">
${bg}${bg3d}${underlay}${body}
      </div>
    </section>`;
  };

  const panelNames = ['keys', 'touch', 'win'];
  const panelsHTML =
    '<div class="kit-tabpanels" data-kit-panels>' +
    guidePanels
      .map((h, i) => `<div class="kit-tabpanel" data-tab="${panelNames[i]}"${i ? ' hidden' : ''}>${h}</div>`)
      .join('') +
    '</div>';
  const guideWithPanels = guide.replace('<div class="kit-tabpanels" data-kit-panels="1"></div>', panelsHTML);

  const NAV = [
    ['home', '主界面'],
    ['settings', '设置'],
    ['guide', '操作说明'],
    ['select', '选人'],
    ['codex-hero', '图鉴 · 英雄'],
    ['codex-matrix', '矩阵'],
    ['codex-items', '装备'],
    ['codex-buffs', '状态'],
    ['codex-stats', '公式'],
    ['codex-log', '日志'],
    ['hud', '对局 HUD'],
    ['shop', '商店'],
    ['board', '战况'],
    ['result', '结算'],
    ['kit-3d', '3D 参考'],
  ];

  const screens = [
    ['home', home],
    ['settings', settings],
    ['guide', guideWithPanels],
    ['select', select],
    ...Object.keys(codex).map((k) => [k, codex[k]]),
    ['hud', match.hud],
    ['shop', match.shop],
    ['board', match.board],
    ['result', match.result],
    ['kit-3d', PAGE_3D],
  ];

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>星陨战纪 · UI Kit（原版快照）</title>
<!--
  ════════════════════════════════════════════════════════════════
  星陨战纪 Starfall · UI Kit
  ────────────────────────────────────────────────────────────────
  这是从游戏运行时抓下来的「原版 UI」静态快照，用于改版设计。

  结构：
    1. <style id="ui-*">      原版样式，按注入顺序排列，可直接改
    2. <nav class="kit-nav">  页面切换器（右下角，按 H 隐藏）
    3. <section class="kit-screen" data-screen="...">  各页面

  十五个页面：
    home          主界面（logo / 开始对战 / 新手引导 / 图鉴 / 操作说明 / 设置）
    settings      设置弹窗
    guide         操作说明弹窗（三个标签页）
    select        选人界面（花名册 / 立绘舞台 / 详情面板）
    codex-hero    图鉴 · 英雄详情
    codex-matrix  图鉴 · 3×6 定位矩阵
    codex-items   图鉴 · 装备（示例 14 件）
    codex-buffs   图鉴 · 状态效果（示例 24 个）
    codex-stats   图鉴 · 属性公式
    codex-log     图鉴 · 更新日志
    hud           对局内 HUD（比分牌 / 小地图 / 状态栏 / 技能键 / 击杀播报）
    shop          对局内商店面板
    board         对局内战况面板（Tab）
    result        对局结算面板
    kit-3d        3D 质感参考（按钮 / 卡片 / 图标键的立体做法，改版时照抄）

  交互：
    · 右下角切换器，或按 1~9 / 0 / - / =；按 H 隐藏切换器
    · 主界面的按钮可直接跳到对应页面，弹窗右上角 × 回主界面
    · 操作说明的三个标签页可以点，内容都是真的

  约定：
    · 尺寸基准 --sf-u = 视口 / 1280×720，所有 12u 之类都换算成 calc(var(--sf-u)*12)
      改尺寸时请沿用 u，别写死 px，否则不同分辨率会错位
    · 3D 部分已替换成 <div class="kit-slot" data-slot="3d">，不属于 UI 范围
    · 背景是抓下来的一张静态图（.kit-backdrop），可随时替换
    · 页面标记来自源码，改的时候尽量保留类名，回灌时才好对位：
        home          src/35-ui-3.js  BH()
        settings      src/34-ui-2.js  wH() / ny()
        guide         src/35-ui-3.js  zH()
        select        src/35-ui-3.js  RH()
        codex-*       src/48-codex.js openCodex() 与各 render*Tab()
  改完直接发回 docs/ui-kit.html，我会把差异回灌到 src/ 里。
  ════════════════════════════════════════════════════════════════
-->
<style>
/* ===== 仅用于本页：重置 + 页面切换器 ===== */
html,body{margin:0;height:100%;background:#070a14;overflow:hidden}
body{font-family:"PingFang SC","HarmonyOS Sans SC","Microsoft YaHei",system-ui,sans-serif;
     -webkit-font-smoothing:antialiased;-webkit-user-select:none;user-select:none}
.kit-screen{position:fixed;inset:0 0 44px 0;overflow:hidden}
.kit-screen[hidden]{display:none}
.kit-backdrop{position:absolute;inset:0;background-position:center;background-size:cover;background-repeat:no-repeat}
.kit-backdrop::after{content:"";position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 0%,rgba(6,10,22,.25),rgba(4,7,16,.72))}
/* 对局页的背景：代替实时 3D 画面，只是一层渐变，别当 UI 改 */
.kit-bg3d{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;
  background:radial-gradient(120% 90% at 50% 18%,#1b2c56 0%,#0b1224 52%,#05070f 100%)}
.kit-bg3d span{font-size:12px;letter-spacing:.34em;color:rgba(150,178,235,.28)}
.kit-slot{position:absolute;left:50%;top:52%;transform:translate(-50%,-50%);display:grid;place-items:center;gap:4px;
  width:min(34%,330px);aspect-ratio:576/684;border:1px dashed rgba(150,178,235,.24);border-radius:22px;
  background:rgba(8,13,31,.2);color:rgba(196,214,245,.6);text-align:center;pointer-events:none}
.kit-tabpanel[hidden]{display:none}
.kit-slot b{font-size:13px;font-weight:600;letter-spacing:.16em}
.kit-slot small{font-size:11px;letter-spacing:.08em;opacity:.7}
/* 对局页里的画布占位：铺满原画布的位置，不要居中缩成一张卡 */
.kit-slot--fill{inset:0;transform:none;width:auto;height:auto;aspect-ratio:auto;
  border:0;border-radius:inherit;background:radial-gradient(120% 100% at 50% 30%,rgba(30,48,92,.55),rgba(6,10,24,.75))}
.kit-note{margin:6u 0 0;padding:6u 2u;font-size:var(--sf-fs-xs);color:var(--sf-c-text-4);letter-spacing:.04em}
/* 首页那两个设备辅助按钮在桌面宽度下会被 flex 压扁成竖排，抓取环境里补一条不换行 */
.kit-screen .sf-home__mobbtn,.kit-screen .sf-settings__mobbtn{flex:none;white-space:nowrap}
/* 图鉴详情面板是 flex column + overflow-y:auto，视口不够高时子项会被压缩成一条；
   原版靠 dialog 固定 820px 高度掩盖了这点，这里显式禁止收缩，让它正常滚动 */
.kit-screen .sf-cdx__detail > *{flex:none}
.kit-nav{position:fixed;right:14px;bottom:14px;z-index:9999;display:flex;align-items:center;gap:2px;flex-wrap:wrap;
  justify-content:flex-end;max-width:calc(100vw - 28px);
  padding:4px;border-radius:18px;background:rgba(10,16,34,.82);backdrop-filter:blur(12px);
  box-shadow:0 6px 24px rgba(0,0,0,.5),inset 0 0 0 1px rgba(150,178,235,.18);transition:opacity .18s;opacity:.5}
.kit-nav:hover{opacity:1}
.kit-nav.is-hidden{opacity:0;pointer-events:none}
.kit-nav__b{appearance:none;border:0;background:transparent;color:#8fa0c4;font:inherit;font-size:12px;
  letter-spacing:.06em;padding:6px 11px;border-radius:999px;cursor:pointer;white-space:nowrap;transition:.15s}
.kit-nav__b:hover{color:#dbe6ff;background:rgba(150,178,235,.1)}
.kit-nav__b[aria-current="true"]{color:#2b1a04;background:linear-gradient(180deg,#ffe7ad,#e0b160);font-weight:700}
.kit-nav__tag{padding:0 8px 0 10px;font-size:10px;letter-spacing:.14em;color:#56648a}
.kit-nav__sep{width:1px;height:16px;margin:0 4px;background:rgba(150,178,235,.2)}
@media (max-width:900px){.kit-nav__b{padding:5px 8px;font-size:11px}.kit-nav__tag{display:none}}

/* ===== 3D 质感参考页（kit-3d）===== */
.k3{position:absolute;inset:0;overflow-y:auto;padding:54px 64px 140px;color:#dfe9ff;
  background:radial-gradient(120% 90% at 50% -10%,#16224a 0%,#0a1024 46%,#05070f 100%)}
.k3__head{max-width:780px}
.k3__eyebrow{margin:0 0 10px;font-size:11px;letter-spacing:.34em;color:#5f7bb5}
.k3__title{margin:0 0 14px;font-size:42px;font-weight:900;letter-spacing:.06em;color:#fff}
.k3__lead{margin:0;font-size:14px;line-height:1.85;color:#93a7cc}
.k3__lead b{color:#ffd98a}
.k3__lead code{padding:1px 6px;border-radius:5px;font-family:ui-monospace,Consolas,monospace;font-size:12px;color:#ffd98a;background:rgba(255,217,138,.1)}
.k3__sec{margin-top:54px}
.k3__sechead{display:flex;align-items:baseline;gap:14px;padding-bottom:12px;border-bottom:1px solid rgba(120,160,235,.14)}
.k3__sechead h2{margin:0;font-size:18px;font-weight:800;letter-spacing:.16em;color:#eaf2ff}
.k3__sechead span{font-size:12px;letter-spacing:.08em;color:#6b82b0}
.k3__stage{display:flex;align-items:center;gap:22px;flex-wrap:wrap;margin-top:26px;padding:34px 30px;border-radius:16px;
  background:radial-gradient(120% 140% at 20% 0%,rgba(30,48,92,.55),rgba(8,13,30,.5));
  box-shadow:inset 0 0 0 1px rgba(120,160,235,.12)}
.k3__stage--cards{gap:26px}
.k3__note{margin:14px 0 0;font-size:12.5px;line-height:1.8;color:#7b90b8;max-width:860px}
.k3__note b{color:#c8d8f5}

.k3-btn{--edge:#8a5a12;--f1:#ffeeb8;--f2:#ecbe66;--f3:#cf9a35;--ink:#3b2504;
  position:relative;display:inline-flex;align-items:center;justify-content:center;
  min-width:206px;height:60px;padding:0 32px;border:0;border-radius:14px;cursor:pointer;
  font-family:var(--sf-font);font-size:17px;font-weight:800;letter-spacing:.16em;color:var(--ink);
  background:linear-gradient(180deg,var(--f1),var(--f2) 54%,var(--f3));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.9),inset 0 -4px 7px rgba(90,50,0,.32),
             0 6px 0 var(--edge),0 13px 22px rgba(0,0,0,.5);
  transition:transform .13s cubic-bezier(.2,.8,.3,1),box-shadow .13s cubic-bezier(.2,.8,.3,1)}
.k3-btn::before{content:"";position:absolute;left:3px;right:3px;top:2px;height:42%;border-radius:12px 12px 70% 70%/12px 12px 100% 100%;
  background:linear-gradient(180deg,rgba(255,255,255,.6),rgba(255,255,255,0));pointer-events:none}
.k3-btn:hover{transform:translateY(-2px);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -4px 7px rgba(90,50,0,.3),
             0 8px 0 var(--edge),0 20px 30px rgba(0,0,0,.55)}
.k3-btn:active{transform:translateY(4px);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.6),inset 0 -3px 6px rgba(90,50,0,.45),
             0 2px 0 var(--edge),0 5px 10px rgba(0,0,0,.45)}
.k3-btn--side{--edge:#1b2a52;--f1:#4d6ba8;--f2:#33487a;--f3:#22325a;--ink:#e6efff;
  box-shadow:inset 0 1px 0 rgba(200,225,255,.45),inset 0 -4px 7px rgba(0,10,40,.5),
             0 6px 0 var(--edge),0 13px 22px rgba(0,0,0,.5)}
.k3-btn--side:hover{box-shadow:inset 0 1px 0 rgba(210,232,255,.5),inset 0 -4px 7px rgba(0,10,40,.45),
             0 8px 0 var(--edge),0 20px 30px rgba(0,0,0,.55)}
.k3-btn--side:active{box-shadow:inset 0 1px 0 rgba(180,210,250,.35),inset 0 -3px 6px rgba(0,10,40,.6),
             0 2px 0 var(--edge),0 5px 10px rgba(0,0,0,.45)}
.k3-btn--ghost{--edge:#0d1526;--f1:#2a3a5e;--f2:#1d2942;--f3:#151f33;--ink:#a9c0e8;
  box-shadow:inset 0 1px 0 rgba(180,205,255,.22),inset 0 -3px 6px rgba(0,0,0,.5),
             0 4px 0 var(--edge),0 10px 18px rgba(0,0,0,.45)}
.k3-btn--ghost:hover{box-shadow:inset 0 1px 0 rgba(195,218,255,.3),inset 0 -3px 6px rgba(0,0,0,.45),
             0 6px 0 var(--edge),0 16px 26px rgba(0,0,0,.5)}
.k3-btn--ghost:active{box-shadow:inset 0 1px 0 rgba(170,200,245,.2),inset 0 -2px 5px rgba(0,0,0,.55),
             0 1px 0 var(--edge),0 4px 8px rgba(0,0,0,.4)}

.k3-card{--tx:0deg;--ty:0deg;--mx:50%;--my:50%;position:relative;width:236px;padding:22px 22px 18px;
  border-radius:18px;cursor:pointer;
  background:linear-gradient(158deg,rgba(36,54,102,.96),rgba(9,15,34,.97));
  box-shadow:inset 0 1px 0 rgba(170,205,255,.22),inset 0 -14px 26px rgba(0,0,0,.45),
             0 18px 34px rgba(0,0,0,.55),0 0 0 1px rgba(120,160,235,.2);
  transform:perspective(900px) rotateX(var(--tx)) rotateY(var(--ty));
  transform-style:preserve-3d;
  transition:transform .16s ease-out,box-shadow .16s ease-out}
.k3-card:hover{box-shadow:inset 0 1px 0 rgba(190,220,255,.4),inset 0 -14px 26px rgba(0,0,0,.4),
  0 22px 42px rgba(0,0,0,.62),0 0 0 1px rgba(150,195,255,.42),0 0 46px rgba(90,150,255,.22)}
.k3-card__glow{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .16s;
  background:radial-gradient(240px 170px at var(--mx) var(--my),rgba(175,215,255,.3),transparent 72%)}
.k3-card:hover .k3-card__glow{opacity:1}
.k3-card h3{margin:0;font-size:20px;font-weight:900;letter-spacing:.08em;color:#fff}
.k3-card__sub{margin:5px 0 16px;font-size:12px;letter-spacing:.14em;color:#7d95c4}
.k3-card__stats{margin:0;display:flex;flex-direction:column;gap:7px}
.k3-card__stats div{display:flex;justify-content:space-between;font-size:12.5px;padding-top:7px;border-top:1px solid rgba(120,160,235,.13)}
.k3-card__stats dt{color:#7d95c4}
.k3-card__stats dd{margin:0;font-weight:800;color:#e7f0ff;font-variant-numeric:tabular-nums}

.k3-key{position:relative;display:grid;place-items:center;width:64px;height:64px;border:0;border-radius:16px;cursor:pointer;
  color:#cfe2ff;background:linear-gradient(180deg,#33487a,#1b2744);
  box-shadow:inset 0 1px 0 rgba(190,220,255,.5),inset 0 -4px 8px rgba(0,8,28,.55),
             0 5px 0 #0c1424,0 12px 20px rgba(0,0,0,.5);
  transition:transform .12s cubic-bezier(.2,.8,.3,1),box-shadow .12s}
.k3-key svg{width:26px;height:26px}
.k3-key:hover{transform:translateY(-2px);
  box-shadow:inset 0 1px 0 rgba(200,228,255,.6),inset 0 -4px 8px rgba(0,8,28,.5),0 7px 0 #0c1424,0 16px 26px rgba(0,0,0,.55)}
.k3-key:active{transform:translateY(3px);
  box-shadow:inset 0 1px 0 rgba(160,195,240,.4),inset 0 -2px 5px rgba(0,8,28,.6),0 2px 0 #0c1424,0 4px 8px rgba(0,0,0,.4)}

.k3__rules{margin:22px 0 0;padding:0;list-style:none;display:grid;gap:12px;max-width:900px}
.k3__rules li{position:relative;padding:14px 18px 14px 44px;border-radius:12px;font-size:13px;line-height:1.8;color:#93a7cc;
  background:rgba(16,26,52,.6);box-shadow:inset 0 0 0 1px rgba(120,160,235,.12)}
.k3__rules li::before{content:"";position:absolute;left:18px;top:20px;width:9px;height:9px;border-radius:3px;
  background:linear-gradient(180deg,#ffd98a,#c9922f);box-shadow:0 2px 0 #7a4d0c}
.k3__rules b{color:#e8f1ff}
.k3__rules code{padding:1px 6px;border-radius:5px;font-family:ui-monospace,Consolas,monospace;font-size:12px;color:#ffd98a;background:rgba(255,217,138,.1)}
@media (max-width:760px){.k3{padding:36px 22px 130px}.k3__title{font-size:30px}.k3__stage{padding:22px 16px}}
</style>
${css}
</head>
<body>

${screens.map(([id, body]) => card(id, pretty(body))).join('\n')}

<nav class="kit-nav" id="kit-nav" aria-label="页面切换">
  <span class="kit-nav__tag">UI KIT</span>
${NAV.map(([id, label], i) => `  ${i === 4 ? '<span class="kit-nav__sep"></span>' : ''}<button class="kit-nav__b" data-go="${id}"${id === 'home' ? ' aria-current="true"' : ''}>${label}</button>`).join('\n')}
</nav>

<script>
(() => {
  const nav = document.getElementById('kit-nav');
  const screens = [...document.querySelectorAll('.kit-screen')];
  const btns = [...nav.querySelectorAll('[data-go]')];
  const go = (id) => {
    screens.forEach((s) => (s.hidden = s.dataset.screen !== id));
    btns.forEach((b) => b.setAttribute('aria-current', String(b.dataset.go === id)));
    if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id);
  };
  btns.forEach((b) => b.addEventListener('click', () => go(b.dataset.go)));

  // 主界面按钮直接跳页
  document.querySelectorAll('.sf-screen.sf-home button').forEach((b) => {
    const t = b.textContent;
    if (t.includes('设置')) b.addEventListener('click', () => go('settings'));
    else if (t.includes('操作说明')) b.addEventListener('click', () => go('guide'));
    else if (t.includes('图鉴')) b.addEventListener('click', () => go('codex-hero'));
    else if (t.includes('开始对战')) b.addEventListener('click', () => go('select'));
  });
  // 弹窗关闭按钮回主界面
  document.querySelectorAll('.kit-screen:not([data-screen="home"]) .sf-dialog-scrim .sf-iconbtn--quiet')
    .forEach((b) => b.addEventListener('click', () => go('home')));

  // 设置/说明/图鉴背后的主界面：运行时克隆一份，避免同一段标记复制多遍
  const homeHTML = document.querySelector('.sf-screen.sf-home').outerHTML;
  document.querySelectorAll('[data-underlay="home"]').forEach((el) => (el.innerHTML = homeHTML));

  // 操作说明的三个标签页
  document.querySelectorAll('.kit-screen[data-screen="guide"] .sf-howto').forEach((howto) => {
    const tabs = [...howto.querySelectorAll('.sf-tab')];
    const panels = [...howto.querySelectorAll('.kit-tabpanel')];
    tabs.forEach((tab, i) =>
      tab.addEventListener('click', () => {
        tabs.forEach((t, j) => {
          t.classList.toggle('is-active', i === j);
          t.setAttribute('aria-selected', String(i === j));
        });
        panels.forEach((p, j) => (p.hidden = i !== j));
      }),
    );
  });

  // 3D 参考页：卡片跟随指针倾斜。触屏直接跳过，否则手指滑动会一边滚一边歪
  document.querySelectorAll('[data-k3-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const b = el.getBoundingClientRect();
      const px = (e.clientX - b.left) / b.width;
      const py = (e.clientY - b.top) / b.height;
      el.style.setProperty('--ty', ((px - 0.5) * 16).toFixed(2) + 'deg');
      el.style.setProperty('--tx', ((0.5 - py) * 16).toFixed(2) + 'deg');
      el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--tx', '0deg');
      el.style.setProperty('--ty', '0deg');
    });
  });

  const keys = '1234567890-=[]';
  window.addEventListener('keydown', (e) => {
    if (e.key === 'h' || e.key === 'H') nav.classList.toggle('is-hidden');
    const i = keys.indexOf(e.key);
    if (i >= 0 && screens[i]) go(screens[i].dataset.screen);
  });
  // 直接改 hash 也能切页（外链指到某一页时用得上）
  window.addEventListener('hashchange', () => {
    const id = (location.hash.slice(1) || 'home').replace(/[^a-z0-9-]/g, '');
    if (id && screens.some((s) => s.dataset.screen === id)) go(id);
  });
  go((location.hash.slice(1) || 'home').replace(/[^a-z0-9-]/g, '') || 'home');
})();
</script>
</body>
</html>
`;
}

// 只对块级标签换行缩进；内联标签（span/i/b/small/svg…）一律保持在同一行，
// 否则会在文字之间插入空白，改变排版。
function pretty(html) {
  const tokens = html.replace(/>\s+</g, '><').match(/<[^>]*>|[^<]+/g) || [];
  let depth = 0;
  const out = [];
  for (const tok of tokens) {
    if (!tok) continue;
    const name = (tok.match(/^<\/?([a-zA-Z0-9-]+)/) || [])[1]?.toLowerCase() || '';
    const close = /^<\//.test(tok);
    const selfClose = /\/>$/.test(tok);
    const block = BLOCK.has(name);
    if (block && close) depth = Math.max(0, depth - 1);
    if (block) out.push('  '.repeat(depth) + tok);
    else if (out.length) out[out.length - 1] += tok;
    else out.push(tok);
    if (block && !close && !selfClose) depth++;
  }
  return out.join('\n');
}
