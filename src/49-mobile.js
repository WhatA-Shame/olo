// 49-mobile.js — 移动端适配：PWA 安装引导、一键全屏横屏、竖屏转横屏提示、离线状态条
import { G8, Jn, X8, Zn, _e, po, z } from './32-ui.js';

const ICON_FULLSCREEN =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
const ICON_EXIT_FULLSCREEN =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>';
const ICON_INSTALL =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0l-4-4m4 4l4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>';
const ICON_ROTATE =
  '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="14" y="6" width="20" height="34" rx="4" opacity="0.45"/><rect x="8" y="16" width="32" height="20" rx="4"/><path d="M36 9a13 13 0 0 1 6 11"/><path d="M40 7l-4 2 2 4"/></svg>';

const TOUCH_SCALE_MAP = {
  compact: 0.88,
  normal: 1,
  large: 1.14,
};

const MOBILE_CSS = Jn(`
/* ── 首页移动端快捷栏（全屏横屏 / 安装到桌面） ── */
.sf-home__mobbar {
  grid-row: 4; align-self: center;
  display: flex; align-items: center; justify-content: center; gap: 8u; margin-top: 2u; flex-wrap: wrap;
}
.sf-home__mobbtn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6u; flex: none; white-space: nowrap;
  min-height: max(32px, 34u); padding: 0 13u; border: 0; border-radius: 99px; cursor: pointer;
  font-family: var(--sf-font); font-size: var(--sf-fs-xs); font-weight: 700; letter-spacing: 0.06em;
  color: var(--sf-c-text-2); background: rgba(12, 22, 54, 0.72);
  box-shadow: inset 0 0 0 1px rgba(150, 178, 235, 0.36), 0 4u 12u rgba(0, 0, 0, 0.35);
  transition: filter 0.15s linear, transform 0.1s ease-out, box-shadow 0.15s linear;
}
.sf-home__mobbtn.is-pwa {
  color: #92400e; background: linear-gradient(180deg, #fffaf0, #fdecc8);
  box-shadow: inset 0 0 0 1px rgba(217, 119, 6, 0.45), 0 4u 12u rgba(28, 36, 78, 0.18);
}
.sf-home__mobbtn .sf-i { width: 1.2em; height: 1.2em; }
/* hidden 属性会被上面的 display:inline-flex 顶掉，得显式关掉（否则不支持安装的浏览器上留一个空壳按钮） */
.sf-home__mobbtn[hidden] { display: none; }
.sf-home__mobbtn:active { transform: scale(0.96); }
@media (hover: hover) {
  .sf-home__mobbtn:hover { filter: brightness(1.16); }
}
@media (max-height: 480px) and (orientation: landscape) {
  .sf-home__mobbar { margin-top: 0; gap: 6u; }
  .sf-home__mobbtn { min-height: 26px; padding: 0 10u; }
}

/* ── 竖屏转横屏引导浮层（不锁死，可一键全屏或继续竖屏） ── */
.sf-orient {
  position: fixed; inset: 0; z-index: 950; display: none; place-items: center; padding: 20px;
  background: radial-gradient(circle at 50% 35%, rgba(18, 32, 72, 0.94), rgba(5, 8, 20, 0.96));
  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
  color: var(--sf-c-text, #eaf0ff); font-family: var(--sf-font, system-ui, sans-serif);
}
.sf-orient.is-on { display: grid; }
.sf-orient__card {
  width: min(100%, 340px); padding: 24px 20px 20px; border-radius: 14px; text-align: center;
  background: linear-gradient(180deg, rgba(22, 36, 80, 0.94), rgba(9, 14, 34, 0.96));
  box-shadow: inset 0 0 0 1px rgba(232, 199, 122, 0.45), 0 18px 40px rgba(0, 0, 0, 0.65);
}
.sf-orient__ico {
  width: 56px; height: 56px; margin: 0 auto 10px; color: #ffe7ad;
  animation: sf-orient-rock 2.2s ease-in-out infinite;
}
.sf-orient__ico svg { width: 100%; height: 100%; display: block; }
@keyframes sf-orient-rock {
  0%, 100% { transform: rotate(0deg); }
  45% { transform: rotate(-16deg); }
  70% { transform: rotate(4deg); }
}
.sf-orient__title { margin: 0 0 6px; font-size: 18px; font-weight: 800; letter-spacing: 0.1em; color: #fff4d6; }
.sf-orient__desc { margin: 0 0 18px; font-size: 13px; line-height: 1.6; color: #b7c6e8; }
.sf-orient__actions { display: flex; flex-direction: column; gap: 10px; }

/* ── iOS 安装引导内容 ── */
.sf-ios-guide { display: flex; flex-direction: column; gap: 10px; font-size: var(--sf-fs-sm); line-height: 1.65; color: var(--sf-c-text-2); }
.sf-ios-guide__step {
  display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; border-radius: 8px;
  background: rgba(8, 14, 34, 0.68); box-shadow: inset 0 0 0 1px rgba(150, 178, 235, 0.25);
}
.sf-ios-guide__num {
  flex: none; width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center;
  font-family: var(--sf-font-num); font-size: 12px; font-weight: 800;
  color: #2b1a04; background: var(--sf-grad-gold, linear-gradient(180deg, #ffe7ad, #d29c44));
}
.sf-ios-guide b { color: var(--sf-c-gold-100); }

/* ── 离线状态条 ── */
.sf-offline {
  position: fixed; left: max(10px, env(safe-area-inset-left, 0px)); bottom: max(10px, env(safe-area-inset-bottom, 0px));
  z-index: 940; display: none; align-items: center; gap: 7px; padding: 6px 12px; border-radius: 99px;
  font-family: var(--sf-font, system-ui, sans-serif); font-size: 12px; font-weight: 700; color: #fff4d6;
  background: rgba(140, 74, 16, 0.92); box-shadow: inset 0 0 0 1px rgba(255, 214, 130, 0.6), 0 6px 18px rgba(0, 0, 0, 0.5);
  pointer-events: none;
}
.sf-offline.is-on { display: inline-flex; }
.sf-offline__dot { width: 7px; height: 7px; border-radius: 50%; background: #ffe7ad; animation: sf-off-pulse 1.4s ease-in-out infinite; }
@keyframes sf-off-pulse { 0%, 100% { opacity: 0.45; } 50% { opacity: 1; } }

/* ── 设置里的移动端工具行 ── */
.sf-settings__mobactions { display: flex; flex-wrap: wrap; gap: 8u; margin-top: 6u; }
.sf-settings__mobbtn {
  display: inline-flex; align-items: center; gap: 6u; min-height: max(32px, 34u); padding: 0 12u; border: 0; border-radius: 8u; cursor: pointer;
  font-family: var(--sf-font); font-size: var(--sf-fs-xs); font-weight: 700; color: var(--sf-c-text);
  background: rgba(34, 58, 120, 0.55); box-shadow: inset 0 0 0 1px rgba(150, 178, 235, 0.45);
}
.sf-settings__mobbtn.is-pwa {
  color: var(--sf-c-gold-100); background: rgba(74, 54, 18, 0.62);
  box-shadow: inset 0 0 0 1px rgba(243, 207, 133, 0.55);
}
.sf-settings__mobbtn .sf-i { width: 1.15em; height: 1.15em; }
`);

let deferredPrompt = null;
let installed = false;
let initialized = false;
let landscapeHintEnabled = true;
let landscapeDismissed = false;
let orientEl = null;
let offlineEl = null;

const pwaListeners = new Set();
const fsListeners = new Set();

function isStandaloneMode() {
  if (typeof window === 'undefined') return false;
  try {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      window.navigator.standalone === true
    );
  } catch {
    return false;
  }
}

function isIOSDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function isMobileScreen() {
  if (typeof window === 'undefined') return false;
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const touch = 'ontouchstart' in window || (navigator.maxTouchPoints ?? 0) > 0;
  return (coarse && touch) || /Android|iPhone|iPad|iPod|Mobile|HarmonyOS/i.test(navigator.userAgent || '');
}

function getPwaState() {
  return {
    isInstalled: installed || isStandaloneMode(),
    isInstallable: !!deferredPrompt,
    isIOS: isIOSDevice(),
  };
}

function notifyPwa() {
  const state = getPwaState();
  for (const fn of pwaListeners) fn(state);
}

function onPwaChange(fn) {
  pwaListeners.add(fn);
  return () => pwaListeners.delete(fn);
}

function isFullscreen() {
  if (typeof document === 'undefined') return false;
  return !!(document.fullscreenElement || document.webkitFullscreenElement);
}

function canFullscreen() {
  if (typeof document === 'undefined') return false;
  const el = document.documentElement;
  return !!(el && (el.requestFullscreen || el.webkitRequestFullscreen));
}

async function lockLandscapeBestEffort() {
  try {
    if (screen.orientation && typeof screen.orientation.lock === 'function') {
      await screen.orientation.lock('landscape');
    }
  } catch {}
}

async function enterLandscapeFullscreen() {
  const el = document.documentElement;
  try {
    if (!isFullscreen()) {
      if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    }
  } catch {}
  await lockLandscapeBestEffort();
}

async function toggleFullscreen() {
  try {
    if (isFullscreen()) {
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      try {
        screen.orientation?.unlock?.();
      } catch {}
    } else {
      await enterLandscapeFullscreen();
    }
  } catch {}
}

function notifyFullscreen() {
  const on = isFullscreen();
  for (const fn of fsListeners) fn(on);
}

function onFullscreenChange(fn) {
  fsListeners.add(fn);
  return () => fsListeners.delete(fn);
}

function showIosInstallGuide(hostRoot) {
  const root = hostRoot || document.getElementById('app') || document.body;
  const body = z(
    'div',
    'sf-ios-guide',
    z(
      'div',
      'sf-ios-guide__step',
      z('span', 'sf-ios-guide__num', '1'),
      z('span', null, '在 Safari 底部工具栏点击', z('b', null, '「分享」'), '按钮（方框带向上箭头图标）。'),
    ),
    z(
      'div',
      'sf-ios-guide__step',
      z('span', 'sf-ios-guide__num', '2'),
      z('span', null, '向下滑动菜单，选择', z('b', null, '「添加到主屏幕」'), '并点击右上角「添加」。'),
    ),
    z(
      'div',
      'sf-ios-guide__step',
      z('span', 'sf-ios-guide__num', '3'),
      z('span', null, '从手机桌面打开', z('b', null, '《神人联盟》'), '，即可无地址栏全屏游玩。'),
    ),
  );
  let dlg = null;
  const foot = po({
    label: '知道了',
    variant: 'primary',
    sound: 'confirm',
    onClick: () => dlg?.close(),
  });
  dlg = X8(root, {
    title: '添加到主屏幕（iPhone / iPad）',
    content: body,
    footer: foot,
    width: G8(440),
  });
  return dlg;
}

async function promptPwaInstall(hostRoot) {
  const st = getPwaState();
  if (st.isInstalled) return false;
  if (deferredPrompt) {
    try {
      await deferredPrompt.prompt();
      const res = await deferredPrompt.userChoice;
      if (res && res.outcome === 'accepted') {
        installed = true;
        deferredPrompt = null;
        notifyPwa();
        return true;
      }
    } catch {}
    return false;
  }
  if (st.isIOS) {
    showIosInstallGuide(hostRoot);
    return false;
  }
  return false;
}

function syncLandscapeOverlay() {
  if (!orientEl) return;
  const portrait = window.innerHeight > window.innerWidth * 1.08;
  const shouldShow = landscapeHintEnabled && !landscapeDismissed && isMobileScreen() && portrait;
  orientEl.classList.toggle('is-on', shouldShow);
}

function setLandscapeHintEnabled(enabled) {
  landscapeHintEnabled = !!enabled;
  if (landscapeHintEnabled) landscapeDismissed = false;
  syncLandscapeOverlay();
}

function initMobilePwa(initialSettings) {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  Zn('sf-mobile-pwa', MOBILE_CSS);
  installed = isStandaloneMode();
  if (initialSettings && typeof initialSettings.landscapeHint === 'boolean') {
    landscapeHintEnabled = initialSettings.landscapeHint;
  }

  window.addEventListener('beforeinstallprompt', (ev) => {
    ev.preventDefault();
    deferredPrompt = ev;
    notifyPwa();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    deferredPrompt = null;
    notifyPwa();
  });
  document.addEventListener('fullscreenchange', notifyFullscreen);
  document.addEventListener('webkitfullscreenchange', notifyFullscreen);

  // 竖屏横屏引导浮层
  const ico = z('div', 'sf-orient__ico');
  ico.innerHTML = ICON_ROTATE;
  const fsBtn = po({
    label: '一键全屏横屏',
    icon: ICON_FULLSCREEN,
    variant: 'primary',
    sound: 'confirm',
    onClick: async () => {
      await enterLandscapeFullscreen();
      window.setTimeout(syncLandscapeOverlay, 250);
    },
  });
  const skipBtn = po({
    label: '继续竖屏玩',
    variant: 'ghost',
    sound: 'click',
    onClick: () => {
      landscapeDismissed = true;
      syncLandscapeOverlay();
    },
  });
  orientEl = z(
    'div',
    'sf-orient',
    z(
      'div',
      'sf-orient__card',
      ico,
      z('h3', 'sf-orient__title', '建议横屏游玩'),
      z('p', 'sf-orient__desc', '旋转手机至横屏，可获得更宽广的三路视野与更顺手的王者荣耀式技能轮盘操作。'),
      z('div', 'sf-orient__actions', fsBtn, skipBtn),
    ),
  );
  document.body.appendChild(orientEl);

  // 离线状态提示条
  offlineEl = z(
    'div',
    'sf-offline',
    z('span', 'sf-offline__dot'),
    z('span', null, '离线模式 · 正在使用本地缓存游玩'),
  );
  document.body.appendChild(offlineEl);
  const syncOnline = () => {
    offlineEl.classList.toggle('is-on', navigator.onLine === false);
  };
  window.addEventListener('online', syncOnline);
  window.addEventListener('offline', syncOnline);
  syncOnline();

  window.addEventListener('resize', syncLandscapeOverlay);
  window.addEventListener('orientationchange', () => {
    window.setTimeout(syncLandscapeOverlay, 120);
  });
  syncLandscapeOverlay();
}

function createInstallActionButton({ cls = 'sf-home__mobbtn is-pwa', root = null, compactLabel = false } = {}) {
  // 文字单独给个类：按钮里第一个 <span> 是图标槽，用 querySelector('span') 会把图标覆盖成文字
  const btn = z('button', cls, _e(ICON_INSTALL), z('span', 'sf-mobbtn-label', compactLabel ? '安装应用' : '安装到桌面'));
  btn.type = 'button';
  btn.dataset.sfSnd = 'confirm';
  const sync = (st) => {
    const show = !st.isInstalled && (st.isInstallable || st.isIOS);
    btn.hidden = !show;
    const span = btn.querySelector('.sf-mobbtn-label');
    if (span) span.textContent = st.isIOS ? (compactLabel ? '添加到主屏' : '添加到主屏幕') : compactLabel ? '安装应用' : '安装到桌面';
  };
  btn.addEventListener('click', () => {
    promptPwaInstall(root);
  });
  sync(getPwaState());
  const off = onPwaChange(sync);
  return { el: btn, dispose: off };
}

function createFullscreenActionButton({ cls = 'sf-home__mobbtn' } = {}) {
  const iconHost = z('span', 'sf-fs-ico', _e(ICON_FULLSCREEN));
  const label = z('span', null, '全屏横屏');
  const btn = z('button', cls, iconHost, label);
  btn.type = 'button';
  btn.dataset.sfSnd = 'click';
  btn.hidden = !canFullscreen();
  const sync = (on) => {
    iconHost.innerHTML = '';
    iconHost.appendChild(_e(on ? ICON_EXIT_FULLSCREEN : ICON_FULLSCREEN));
    label.textContent = on ? '退出全屏' : '全屏横屏';
  };
  btn.addEventListener('click', () => {
    toggleFullscreen();
  });
  sync(isFullscreen());
  const off = onFullscreenChange(sync);
  return { el: btn, dispose: off };
}

export {
  ICON_FULLSCREEN,
  ICON_EXIT_FULLSCREEN,
  ICON_INSTALL,
  TOUCH_SCALE_MAP,
  initMobilePwa,
  setLandscapeHintEnabled,
  isFullscreen,
  canFullscreen,
  toggleFullscreen,
  enterLandscapeFullscreen,
  onFullscreenChange,
  getPwaState,
  onPwaChange,
  promptPwaInstall,
  createInstallActionButton,
  createFullscreenActionButton,
};
