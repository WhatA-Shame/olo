// tools/verify-assets.mjs
// 全量体检工具：AST 级未定义变量/漏导入检测 + 全英雄/装备/技能/普攻/受击/跑动特效与配套音效完整度体检
// 用法：node tools/verify-assets.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { parseAst } from 'vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'src');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

const s01 = read('src/01-audio.js');
const s02 = read('src/02-data.js');
const s03 = read('src/03-vfx.js');
const s04 = read('src/04-audio-2.js');
const s17 = read('src/17-three-8.js');
const s18 = read('src/18-core.js');
const s19 = read('src/19-core-2.js');
const s20 = read('src/20-core-3.js');
const s21 = read('src/21-core-4.js');
const s43 = read('src/43-data-3.js');
const s44 = read('src/44-data-4.js');

const errors = [];
const warnings = [];
const err = (cat, msg) => errors.push(`[${cat}] ${msg}`);
const warn = (cat, msg) => warnings.push(`[${cat}] ${msg}`);

// ── 1. ESTree AST 级全模块未定义标识符 / 漏导入检测（彻底杜绝 ReferenceError） ──
const JS_GLOBALS = new Set([
  'undefined', 'NaN', 'Infinity', 'globalThis', 'window', 'self', 'document', 'navigator', 'location',
  'history', 'localStorage', 'sessionStorage', 'console', 'performance', 'requestAnimationFrame',
  'cancelAnimationFrame', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'queueMicrotask',
  'fetch', 'Response', 'Request', 'Headers', 'URL', 'URLSearchParams', 'Blob', 'File', 'FileReader',
  'Image', 'Audio', 'AudioContext', 'webkitAudioContext', 'OfflineAudioContext', 'MediaElementAudioSourceNode',
  'HTMLCanvasElement', 'OffscreenCanvas', 'ImageBitmap', 'createImageBitmap', 'Path2D', 'CanvasRenderingContext2D',
  'WebGLRenderingContext', 'WebGL2RenderingContext', 'ResizeObserver', 'IntersectionObserver', 'MutationObserver',
  'Event', 'CustomEvent', 'MouseEvent', 'PointerEvent', 'KeyboardEvent', 'WheelEvent', 'TouchEvent',
  'AbortController', 'AbortSignal', 'DOMParser', 'XMLSerializer', 'TextEncoder', 'TextDecoder',
  'Object', 'Function', 'Boolean', 'Symbol', 'Error', 'TypeError', 'RangeError', 'ReferenceError', 'SyntaxError',
  'Number', 'BigInt', 'Math', 'Date', 'String', 'RegExp', 'Array', 'Map', 'Set', 'WeakMap', 'WeakSet',
  'Promise', 'Proxy', 'Reflect', 'JSON', 'Intl', 'ArrayBuffer', 'SharedArrayBuffer', 'DataView',
  'Int8Array', 'Uint8Array', 'Uint8ClampedArray', 'Int16Array', 'Uint16Array', 'Int32Array', 'Uint32Array',
  'Float32Array', 'Float64Array', 'BigInt64Array', 'BigUint64Array',
  'isNaN', 'isFinite', 'parseFloat', 'parseInt', 'decodeURI', 'decodeURIComponent', 'encodeURI', 'encodeURIComponent',
  'atob', 'btoa', 'structuredClone', 'crypto', 'screen', 'devicePixelRatio', 'getComputedStyle', 'matchMedia',
  'speechSynthesis', 'SpeechSynthesisUtterance', 'Worker', 'SharedWorker', 'Notification', 'caches',
  'HTMLElement', 'Element', 'Node', 'SVGElement', 'DOMRect', 'CSS', 'eval', 'arguments', 'DOMMatrix',
  'AudioWorkletNode', 'GainNode', 'OscillatorNode', 'BiquadFilterNode', 'DynamicsCompressorNode', 'StereoPannerNode',
  'XRWebGLLayer', 'XRSession', 'MediaStream', 'MediaRecorder', 'CompressionStream', 'DecompressionStream',
  'FinalizationRegistry', 'WeakRef', 'AggregateError', 'SuppressedError', 'ReadableStream', 'WritableStream',
  'TransformStream', 'MessageChannel', 'BroadcastChannel', 'WebSocket', 'XMLHttpRequest', 'FormData',
  'MutationRecord', 'DOMException', 'CSSStyleSheet', 'FontFace', 'ClipboardItem', 'WakeLock',
  'ImageData', 'HTMLImageElement', 'HTMLVideoElement', 'VideoFrame', 'Float16Array', 'XRWebGLBinding',
  '__THREE_DEVTOOLS__', 'HTMLButtonElement', 'HTMLInputElement', 'HTMLTextAreaElement', 'HTMLSelectElement',
]);

function checkUndefinedIdentifiers(filePath, relName) {
  const code = fs.readFileSync(filePath, 'utf8');
  const ast = parseAst(code);
  const lineStarts = [0];
  for (let i = 0; i < code.length; i++) if (code.charCodeAt(i) === 10) lineStarts.push(i + 1);
  const offsetToLine = (off) => {
    let lo = 0, hi = lineStarts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (lineStarts[mid] <= off) lo = mid; else hi = mid - 1;
    }
    return lo + 1;
  };

  const scopes = [new Set(JS_GLOBALS)];
  const enter = () => scopes.push(new Set());
  const leave = () => scopes.pop();
  const declare = (name) => { if (name) scopes[scopes.length - 1].add(name); };
  const isDeclared = (name) => {
    for (let i = scopes.length - 1; i >= 0; i--) if (scopes[i].has(name)) return true;
    return false;
  };

  function collectPattern(pat) {
    if (!pat) return;
    switch (pat.type) {
      case 'Identifier': declare(pat.name); break;
      case 'AssignmentPattern': collectPattern(pat.left); break;
      case 'RestElement': collectPattern(pat.argument); break;
      case 'ArrayPattern': for (const e of pat.elements) if (e) collectPattern(e); break;
      case 'ObjectPattern': for (const p of pat.properties) collectPattern(p.type === 'RestElement' ? p.argument : p.value); break;
    }
  }

  function hoistStatements(stmts) {
    if (!stmts) return;
    for (const st of stmts) {
      if (!st) continue;
      if (st.type === 'FunctionDeclaration' && st.id) declare(st.id.name);
      else if (st.type === 'ClassDeclaration' && st.id) declare(st.id.name);
      else if (st.type === 'VariableDeclaration') {
        for (const d of st.declarations) collectPattern(d.id);
      } else if (st.type === 'ImportDeclaration') {
        for (const sp of st.specifiers) declare(sp.local.name);
      } else if (st.type === 'ExportNamedDeclaration' && st.declaration) {
        hoistStatements([st.declaration]);
      } else if (st.type === 'ExportDefaultDeclaration' && st.declaration?.id) {
        declare(st.declaration.id.name);
      }
    }
  }

  function hoistVarsDeep(node) {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression') return;
    if (node.type === 'VariableDeclaration' && node.kind === 'var') {
      for (const d of node.declarations) collectPattern(d.id);
    }
    for (const k of Object.keys(node)) {
      const v = node[k];
      if (Array.isArray(v)) { for (const x of v) hoistVarsDeep(x); }
      else if (v && typeof v.type === 'string') hoistVarsDeep(v);
    }
  }

  const reported = new Set();

  function visitPatternDefaults(pat) {
    if (!pat) return;
    switch (pat.type) {
      case 'AssignmentPattern': visitPatternDefaults(pat.left); visit(pat.right); break;
      case 'RestElement': visitPatternDefaults(pat.argument); break;
      case 'ArrayPattern': for (const e of pat.elements) if (e) visitPatternDefaults(e); break;
      case 'ObjectPattern':
        for (const p of pat.properties) {
          if (p.type === 'RestElement') visitPatternDefaults(p.argument);
          else { if (p.computed) visit(p.key); visitPatternDefaults(p.value); }
        }
        break;
    }
  }

  function visit(node, parent = null) {
    if (!node || typeof node !== 'object') return;
    switch (node.type) {
      case 'Program':
        hoistStatements(node.body);
        for (const st of node.body) visit(st, node);
        return;
      case 'BlockStatement':
        enter();
        hoistStatements(node.body);
        for (const st of node.body) visit(st, node);
        leave();
        return;
      case 'SwitchStatement':
        visit(node.discriminant, node);
        enter();
        for (const c of node.cases) hoistStatements(c.consequent);
        for (const c of node.cases) {
          if (c.test) visit(c.test, c);
          for (const st of c.consequent) visit(st, c);
        }
        leave();
        return;
      case 'ForStatement':
        enter();
        if (node.init) {
          if (node.init.type === 'VariableDeclaration') hoistStatements([node.init]);
          visit(node.init, node);
        }
        if (node.test) visit(node.test, node);
        if (node.update) visit(node.update, node);
        visit(node.body, node);
        leave();
        return;
      case 'ForInStatement':
      case 'ForOfStatement':
        enter();
        if (node.left.type === 'VariableDeclaration') {
          hoistStatements([node.left]);
          for (const d of node.left.declarations) visitPatternDefaults(d.id);
        } else visit(node.left, node);
        visit(node.right, node);
        visit(node.body, node);
        leave();
        return;
      case 'CatchClause':
        enter();
        if (node.param) { collectPattern(node.param); visitPatternDefaults(node.param); }
        visit(node.body, node);
        leave();
        return;
      case 'FunctionDeclaration':
      case 'FunctionExpression':
      case 'ArrowFunctionExpression':
        enter();
        if (node.id) declare(node.id.name);
        for (const p of node.params) { collectPattern(p); visitPatternDefaults(p); }
        if (node.body.type === 'BlockStatement') {
          hoistStatements(node.body.body);
          hoistVarsDeep(node.body);
          for (const st of node.body.body) visit(st, node.body);
        } else {
          visit(node.body, node);
        }
        leave();
        return;
      case 'ClassDeclaration':
      case 'ClassExpression':
        enter();
        if (node.id) declare(node.id.name);
        if (node.superClass) visit(node.superClass, node);
        for (const el of node.body.body) {
          if (el.computed) visit(el.key, el);
          if (el.value) visit(el.value, el);
        }
        leave();
        return;
      case 'ImportDeclaration':
      case 'ExportAllDeclaration':
        return;
      case 'ExportNamedDeclaration':
        if (node.declaration) visit(node.declaration, node);
        else if (!node.source) {
          for (const sp of node.specifiers) visit(sp.local, sp);
        }
        return;
      case 'ExportDefaultDeclaration':
        visit(node.declaration, node);
        return;
      case 'VariableDeclaration':
        for (const d of node.declarations) {
          visitPatternDefaults(d.id);
          if (d.init) visit(d.init, d);
        }
        return;
      case 'Property':
        if (node.computed) visit(node.key, node);
        visit(node.value, node);
        return;
      case 'MemberExpression':
        visit(node.object, node);
        if (node.computed) visit(node.property, node);
        return;
      case 'LabeledStatement':
        visit(node.body, node);
        return;
      case 'BreakStatement':
      case 'ContinueStatement':
        return;
      case 'UnaryExpression':
        if (node.operator === 'typeof' && node.argument.type === 'Identifier') return;
        visit(node.argument, node);
        return;
      case 'Identifier':
        if (!isDeclared(node.name)) {
          const line = offsetToLine(node.start);
          const key = `${relName}:${node.name}`;
          if (!reported.has(key)) {
            reported.add(key);
            err('未定义变量', `${relName}:${line} 使用了未声明/漏导入的标识符 "${node.name}"`);
          }
        }
        return;
      default:
        for (const k of Object.keys(node)) {
          if (k === 'type' || k === 'start' || k === 'end') continue;
          const v = node[k];
          if (Array.isArray(v)) { for (const x of v) visit(x, node); }
          else if (v && typeof v.type === 'string') visit(v, node);
        }
    }
  }

  visit(ast);
}

function collectJsFiles(dir, prefix = 'src') {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, ent.name);
    const rel = `${prefix}/${ent.name}`;
    if (ent.isDirectory()) out.push(...collectJsFiles(full, rel));
    else if (ent.isFile() && ent.name.endsWith('.js')) out.push({ full, rel, name: ent.name });
  }
  return out;
}

const allSrcFiles = collectJsFiles(srcDir);
for (const f of allSrcFiles) {
  checkUndefinedIdentifiers(f.full, f.rel);
}
const heroModuleFiles = collectJsFiles(path.join(srcDir, 'heroes'), 'src/heroes').filter(
  (f) => f.name !== 'index.js' && !f.name.startsWith('_'),
);
const heroModuleSources = heroModuleFiles.map((f) => [f.rel, fs.readFileSync(f.full, 'utf8')]);

// ── 2. 图形枚举校验（qe / sn / Xt / Mt / Ft / $n） ──
function extractObjKeys(src, name) {
  const m = src.match(new RegExp(`\\b${name}\\s*=\\s*\\{([\\s\\S]*?)\\n\\s*\\}`));
  if (!m) return new Set();
  return new Set([...m[1].matchAll(/^\s*([A-Za-z0-9_$]+)\s*:/gm)].map((x) => x[1]));
}

const qeKeys = extractObjKeys(s17, 'qe');
const snKeys = extractObjKeys(s17, 'sn');
const xtKeys = extractObjKeys(s17, 'Xt');
const mtKeys = new Set([...s18.matchAll(/^\s{4}([A-Za-z0-9_$]+):\s*\$e\(/gm)].map((x) => x[1]));
const ftKeys = extractObjKeys(s17, 'Ft');
const ribKeys = extractObjKeys(s17, '\\$n');

const s20libPre = fs.existsSync(path.join(srcDir, '20-fx-lib.js')) ? fs.readFileSync(path.join(srcDir, '20-fx-lib.js'), 'utf8') : '';
for (const [fname, src] of [['src/19-core-2.js', s19], ['src/20-core-3.js', s20], ['src/20-fx-lib.js', s20libPre], ['src/21-core-4.js', s21], ...heroModuleSources]) {
  for (const [label, set, re] of [
    ['qe', qeKeys, /\bqe\.([A-Za-z0-9_$]+)/g],
    ['sn', snKeys, /\bsn\.([A-Za-z0-9_$]+)/g],
    ['Xt', xtKeys, /\bXt\.([A-Za-z0-9_$]+)/g],
    ['Mt', mtKeys, /\bMt\.([A-Za-z0-9_$]+)/g],
    ['Ft', ftKeys, /\bFt\.([A-Za-z0-9_$]+)/g],
    ['$n', ribKeys, /\$n\.([A-Za-z0-9_$]+)/g],
  ]) {
    if (set.size === 0) continue;
    for (const m of src.matchAll(re)) {
      if (!set.has(m[1])) {
        const line = src.slice(0, m.index).split('\n').length;
        err('图形枚举', `${fname}:${line} 使用了不存在的 ${label}.${m[1]}`);
      }
    }
  }
}

// ── 3. 寻路与空间网格接口校验 ──
const navMethods = new Set(['nearestFree', 'isFree', 'moveStraight', 'addObstacle', 'removeObstacle', 'withNoPoop', 'sample', 'clear', 'findPath', 'raycast']);
const gridMethods = new Set(['query', 'insert', 'rebuild', 'clear']);
for (const [fname, src] of [['src/43-data-3.js', s43], ['src/44-data-4.js', s44], ...heroModuleSources]) {
  for (const m of src.matchAll(/\b(?:sim|n|t)\.nav\.([A-Za-z0-9_$]+)\s*\(/g)) {
    if (!navMethods.has(m[1])) {
      const line = src.slice(0, m.index).split('\n').length;
      err('寻路接口', `${fname}:${line} 调用了不存在的 nav.${m[1]}(...)`);
    }
  }
  for (const m of src.matchAll(/\b(?:sim|n|t)\.grid\.([A-Za-z0-9_$]+)\s*\(/g)) {
    if (!gridMethods.has(m[1])) {
      const line = src.slice(0, m.index).split('\n').length;
      err('空间网格', `${fname}:${line} 调用了不存在的 grid.${m[1]}(...)`);
    }
  }
}

// ── 4. 英雄资产完整度体检（配色 / 普攻音效 / 受击音效 / 三技能施法音效） ──
const krM = s02.match(/\bkr\s*=\s*\[([^\]]+)\]/);
const heroIds = krM ? [...krM[1].matchAll(/["']([a-z0-9_]+)["']/g)].map((m) => m[1]) : [];

// 收集全部已登记的音效 key（zS / FS / GS / XS / YS + 扩展音效库）
const sfxLibFile = path.join(srcDir, '03-sfx-lib.js');
const s03lib = fs.existsSync(sfxLibFile) ? fs.readFileSync(sfxLibFile, 'utf8') : '';
const sfxSources = [s01, s02, s03, s03lib];
const sfxKeys = new Set();
for (const src of sfxSources) {
  for (const m of src.matchAll(/^\s{2,6}([a-z][a-z0-9_]*)\s*:\s*(?:At|mkHit|mkWhoosh|mkChime|mkBoom|mkSquish)\(/gm)) sfxKeys.add(m[1]);
  for (const m of src.matchAll(/^\s{2,6}["']([a-z][a-z0-9_]*)["']\s*:\s*(?:At|mkHit|mkWhoosh|mkChime|mkBoom|mkSquish)\(/gm)) sfxKeys.add(m[1]);
}
// 同时把 04-audio-2.js / 03-sfx-lib.js 里的别名映射也算进去
for (const m of s03lib.matchAll(/["']([a-z][a-z0-9_]*)["']\s*:\s*["']([a-z][a-z0-9_]*)["']/g)) {
  sfxKeys.add(m[1]);
}

const wsStart = s17.indexOf('ws = {');
const wsEnd = s17.indexOf('W = {', wsStart);
const wsBlock = s17.slice(wsStart, wsEnd);
const wsHeroes = new Set([...wsBlock.matchAll(/^\s{4}([a-z0-9_]+)\s*:\s*\{/gm)].map((m) => m[1]));

const etBlock = s04.slice(s04.indexOf('ET = {'), s04.indexOf('AT = {'));
const etMap = new Map([...etBlock.matchAll(/([a-z0-9_]+)\s*:\s*["']([^"']+)["']/g)].map((m) => [m[1], m[2]]));

const atBlock = s04.slice(s04.indexOf('AT = {'), s04.indexOf('RT = {'));
const atMap = new Map([...atBlock.matchAll(/([a-z0-9_]+)\s*:\s*["']([^"']+)["']/g)].map((m) => [m[1], m[2]]));

const rtBlock = s04.slice(s04.indexOf('RT = {'), s04.indexOf('CT = {'));
const rtMap = new Map([...rtBlock.matchAll(/([a-z0-9_]+)\s*:\s*["']([^"']+)["']/g)].map((m) => [m[1], m[2]]));

const ctBlock = s04.slice(s04.indexOf('CT = {'), s04.indexOf('LT = {'));
const ctMap = new Map([...ctBlock.matchAll(/([a-z0-9_]+)\s*:\s*["']([^"']+)["']/g)].map((m) => [m[1], m[2]]));

for (const hid of heroIds) {
  if (!wsHeroes.has(hid)) err('英雄配色', `src/17-three-8.js 的 ws 缺少英雄 ${hid}`);
  if (!etMap.has(hid)) err('英雄普攻音效', `src/04-audio-2.js 的 ET 缺少英雄 ${hid}`);
  else if (!sfxKeys.has(etMap.get(hid))) err('英雄普攻音效', `ET.${hid} -> ${etMap.get(hid)} 在音效库不存在`);
  if (atMap.has(hid) && !sfxKeys.has(atMap.get(hid))) err('英雄命中音效', `AT.${hid} -> ${atMap.get(hid)} 在音效库不存在`);
  for (const slot of ['s1', 's2', 'ult']) {
    const ck = `cast_${hid}_${slot}`;
    if (!sfxKeys.has(ck)) err('英雄施法音效', `音效库缺少 ${ck}`);
  }
}

for (const [k, v] of rtMap) {
  if (!sfxKeys.has(v)) err('弹道发射音效', `RT.${k} -> ${v} 在音效库不存在`);
}
for (const [k, v] of ctMap) {
  if (!sfxKeys.has(v)) err('弹道命中音效', `CT.${k} -> ${v} 在音效库不存在`);
}

// ── 5. 收集全部已登记的特效 key（19-core-2.js + 20-core-3.js + 扩展特效库） ──
const fxLibFile = path.join(srcDir, '20-fx-lib.js');
const s20lib = fs.existsSync(fxLibFile) ? fs.readFileSync(fxLibFile, 'utf8') : '';
const fxDefKeys = new Set();
const fxScanSources = [
  s19,
  s20.slice(0, s20.indexOf('function GD()')),
  s20lib,
];
for (const src of fxScanSources) {
  for (const m of src.matchAll(/(?:^|\n|\{)\s*([a-z][a-z0-9_]*)\s*(?::\s*[\w($]|\([^)]*\)\s*\{)/g)) {
    fxDefKeys.add(m[1]);
  }
  for (const m of src.matchAll(/,\s*([a-z][a-z0-9_]*)\s*:\s*[A-Za-z_$][\w$]*/g)) {
    fxDefKeys.add(m[1]);
  }
}

const onFxStart = s04.indexOf('onFx(t, e, s, i, a)');
const onFxEnd = s04.indexOf('onBreath(', onFxStart);
const onFxBlock = s04.slice(onFxStart, onFxEnd);
const onFxMapped = new Map();
let pendingCases = [];
for (const line of onFxBlock.split('\n')) {
  const cm = line.match(/case\s+["']([^"']+)["']\s*:/);
  if (cm) pendingCases.push(cm[1]);
  const om = line.match(/o\s*=\s*["']([^"']+)["']/);
  if (om) {
    for (const c of pendingCases) onFxMapped.set(c, om[1]);
    pendingCases = [];
  }
  if (/break;|return;/.test(line)) pendingCases = [];
}

const emittedFx = new Map();
for (const [fname, src] of [['src/43-data-3.js', s43], ['src/44-data-4.js', s44], ...heroModuleSources]) {
  for (const m of src.matchAll(/\b(?:ds\([^,]+,|(?:sim|n|t)\.fx\()\s*["']([a-z0-9_]+)["']/g)) {
    const key = m[1];
    if (!emittedFx.has(key)) {
      const line = src.slice(0, m.index).split('\n').length;
      emittedFx.set(key, `${fname}:${line}`);
    }
  }
}

// ── 6. 弹道外观与发射音效（先收集发射点，待第 8 步连同单文件英雄一起按运行时表校验） ──
const projBlockStart = s20.indexOf('const Bb = {');
const projBlockEnd = s20.indexOf('class QD', projBlockStart);
const projSrc = projBlockStart > 0 && projBlockEnd > projBlockStart ? s20.slice(projBlockStart, projBlockEnd) : s20;
const projKeys = new Set([...projSrc.matchAll(/^\s{2,4}([a-z][a-z0-9_]*)\s*:\s*To\(/gm)].map((m) => m[1]));

const emittedProj = new Map();
for (const [fname, src] of [['src/43-data-3.js', s43], ['src/44-data-4.js', s44], ...heroModuleSources]) {
  for (const m of src.matchAll(/\b(?:my|FW)\([^)]*\{[\s\S]{0,280}?visual\s*:\s*["']([a-z0-9_]+)["']/g)) {
    const key = m[1];
    if (!emittedProj.has(key)) {
      const line = src.slice(0, m.index).split('\n').length;
      emittedProj.set(key, `${fname}:${line}`);
    }
  }
}

// ── 7. 试跑 esbuild 打包 ──
try {
  await build({
    entryPoints: [path.join(root, 'src', 'entry.js')],
    bundle: true,
    format: 'esm',
    target: 'es2022',
    write: false,
    logLevel: 'silent',
  });
} catch (e) {
  err('打包失败', e.message);
}

// ── 8. 全英雄（含单文件解耦英雄 + 数值微调表）运行时资产与技能伤害全量体检 ──
let runtimeHeroCount = heroIds.length;
let runtimeSfxCount = sfxKeys.size;
try {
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

  const { Se, kr } = await import(path.join(root, 'src', '02-data.js'));
  await import(path.join(root, 'src', 'hero-balance.js'));
  const { r1 } = await import(path.join(root, 'src', '03-vfx.js'));
  const { ET, AT, RT, CT, FX_SFX_MAP } = await import(path.join(root, 'src', '04-audio-2.js'));
  const { ws } = await import(path.join(root, 'src', '17-three-8.js'));
  const { $D, Bb } = await import(path.join(root, 'src', '20-core-3.js'));
  const { XB } = await import(path.join(root, 'src', '33-data-2.js'));
  const { hH } = await import(path.join(root, 'src', '34-ui-2.js'));
  const { Oa, OG, Pk, Nm } = await import(path.join(root, 'src', '40-ui-8.js'));
  const { jG, pV } = await import(path.join(root, 'src', '41-ai.js'));
  await import(path.join(root, 'src', 'heroes', 'index.js'));

  runtimeHeroCount = kr.length;
  runtimeSfxCount = Object.keys(r1).length;

  // 校验所有发射点特效与弹道（覆盖老文件 + src/heroes/*.js）
  for (const [key, loc] of emittedFx) {
    if (!fxDefKeys.has(key) && !$D[key]) {
      err('特效缺失', `${loc} 触发了特效 "${key}"，但在特效库里没定义`);
    }
    const mapped = Object.prototype.hasOwnProperty.call(FX_SFX_MAP, key) ? FX_SFX_MAP[key] : onFxMapped.get(key);
    if (mapped !== false) {
      const sfxName = mapped || `fx_${key}`;
      if (!sfxKeys.has(sfxName) && !r1[sfxName]) {
        err('特效缺音效', `${loc} 特效 "${key}" 缺少配套音效 "${sfxName}"`);
      }
    }
  }
  for (const [key, loc] of emittedProj) {
    if (!projKeys.has(key) && !Bb[key]) {
      err('弹道特效缺失', `${loc} 发射了弹道 "${key}"，但在特效库里没定义`);
    }
    if (!rtMap.has(key) && !RT[key]) {
      err('弹道缺发射音效', `${loc} 弹道 "${key}" 未配发射音效`);
    }
  }

  const dummyTarget = { kind: 'hero', hp: 500, shield: 0, stats: { maxHp: 1000, armor: 50, mr: 50, ad: 100, ap: 100 }, buffs: [] };

  for (const hid of kr) {
    if (!ws[hid]) err('英雄配色', `ws 缺少英雄 ${hid}`);
    if (!ET[hid]) err('英雄普攻音效', `ET 缺少英雄 ${hid}`);
    else if (!r1[ET[hid]]) err('英雄普攻音效', `ET.${hid} -> ${ET[hid]} 在音效库不存在`);
    if (AT[hid] && !r1[AT[hid]]) err('英雄命中音效', `AT.${hid} -> ${AT[hid]} 在音效库不存在`);
    if (!XB[hid]) err('英雄图标', `XB 缺少英雄 ${hid} 的技能图标表`);
    else {
      for (const ik of ['passive', 's1', 's2', 'ult']) {
        if (typeof XB[hid][ik] !== 'function') err('英雄图标', `XB.${hid} 缺少 ${ik} 图标`);
      }
    }
    if (!hH[hid]) err('英雄雷达图缺失', `hH 缺少英雄 ${hid} 的五维数据`);
    else {
      for (const rk of ['survive', 'damage', 'control', 'mobility', 'ease']) {
        if (!Number.isFinite(hH[hid][rk])) err('英雄雷达图缺失', `hH.${hid} 缺少数值字段 ${rk}`);
      }
    }
    if (!jG[hid]) err('电脑性格缺失', `jG 缺少英雄 ${hid}`);
    if (!pV[hid]) err('电脑施法映射缺失', `pV 缺少英雄 ${hid}`);
    if (!OG[hid]) err('加点顺位缺失', `OG 缺少英雄 ${hid}`);

    const basicVis = Se[hid]?.basicAttack?.visual;
    if (basicVis) {
      if (!Bb[basicVis]) err('普攻弹道缺失', `${hid} 的普攻弹道 "${basicVis}" 未在 Bb 定义`);
      if (!RT[basicVis]) err('普攻弹道缺音效', `${hid} 的普攻弹道 "${basicVis}" 未在 RT 配置发射音效`);
    }

    for (const slot of ['s1', 's2', 'ult']) {
      const ck = `cast_${hid}_${slot}`;
      if (!r1[ck]) err('英雄施法音效', `音效库缺少 ${ck}`);
      const spec = Oa[hid]?.[slot];
      const skDef = Se[hid]?.skills?.[slot];
      if (!spec) { err('技能配置缺失', `Oa 缺少 ${hid}.${slot}`); continue; }
      if (!skDef) { err('技能配置缺失', `Se 缺少 ${hid}.skills.${slot}`); continue; }
      if (spec.damage && typeof spec.damage !== 'object') {
        err('技能伤害配置错误', `Oa.${hid}.${slot}.damage 应为 Gi(...) 对象，当前是 ${typeof spec.damage}`);
        continue;
      }
      if (spec.damage) {
        const vals = skDef.values || {};
        for (const f of ['base', 'ad', 'ap', 'hp', 'missing']) {
          const k = spec.damage[f];
          if (typeof k === 'string' && !(k in vals)) {
            err('技能字段缺失', `Oa.${hid}.${slot}.damage.${f} 引用了不存在的字段 "${k}"`);
          }
        }
      }
      for (let lv = 1; lv <= skDef.maxLevel; lv++) {
        const dummyHero = {
          kind: 'hero', heroId: hid, hp: 800, shield: 0, mana: 500,
          stats: { maxHp: 1000, ad: 150, ap: 150, armor: 60, mr: 50, armorPen: 0, magicPen: 0, critChance: 0.2, critDamage: 1.75 },
          skills: { s1: { level: lv, cd: 0, cost: 30 }, s2: { level: lv, cd: 0, cost: 30 }, ult: { level: lv, cd: 0, cost: 50 } },
          buffs: [],
        };
        try {
          const p = Pk(dummyHero, slot, dummyTarget);
          const n = Nm(dummyHero, slot, dummyTarget);
          if (!Number.isFinite(p) || !Number.isFinite(n)) {
            err('技能伤害异常', `${hid}.${slot} lv${lv} 计算结果非有限数字 (Pk=${p}, Nm=${n})`);
            break;
          }
        } catch (e) {
          err('技能伤害报错', `${hid}.${slot} lv${lv}: ${e.message}`);
          break;
        }
      }
    }
  }
} catch (e) {
  err('技能体检异常', e.message);
}

console.log(`=== 全量资产与代码体检 ===`);
console.log(`英雄: ${runtimeHeroCount} (单文件模块: ${heroModuleFiles.length}) | 特效发射点: ${emittedFx.size} | 弹道: ${emittedProj.size} | 音效库词条: ${runtimeSfxCount}`);
console.log(`致命错误: ${errors.length} | 音效/缺漏提醒: ${warnings.length}`);
if (errors.length) {
  console.log('\n【致命错误】');
  for (const e of errors) console.log('  ✗ ' + e);
}
if (warnings.length) {
  console.log('\n【缺漏提醒】');
  for (const w of warnings) console.log('  ! ' + w);
}
process.exit(errors.length > 0 ? 1 : 0);
