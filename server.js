import express from 'express';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { attachMultiplayerServer } from './mp-server.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const httpServer = http.createServer(app);
const PORT = Number(process.env.PORT) || 3000;
const ASSET_UPSTREAM = 'https://raw.githubusercontent.com/WhatA-Shame/olo/master/dist';
const SAFE_ASSET = /^[a-z0-9_-]+\.(bin|png|webp)$/;
const inflight = new Map();
const DIST_INDEX = path.join(__dirname, 'dist', 'index.html');

function ensureDistBuilt() {
  if (fs.existsSync(DIST_INDEX)) return true;
  try {
    console.log('dist/index.html missing, building automatically...');
    execFileSync(process.execPath, [path.join(__dirname, 'tools', 'build.mjs')], {
      cwd: __dirname,
      stdio: 'inherit',
    });
    return fs.existsSync(DIST_INDEX);
  } catch (err) {
    console.error('Auto-build failed:', err);
    return false;
  }
}

ensureDistBuilt();

const noCacheHtml = {
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html') || filePath.endsWith('sw.js')) {
      res.setHeader('Cache-Control', 'no-store');
    }
    if (filePath.endsWith('.webmanifest')) {
      res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
    }
    if (filePath.endsWith('sw.js')) {
      res.setHeader('Service-Worker-Allowed', '/');
    }
  },
};

app.get(['/', '/index.html', '/dist', '/dist/', '/dist/index.html'], (_req, res, next) => {
  if (!fs.existsSync(DIST_INDEX) && !ensureDistBuilt()) {
    return res.status(500).send('Build failed');
  }
  res.setHeader('Cache-Control', 'no-store');
  res.sendFile(DIST_INDEX, (err) => err && next(err));
});

app.use(express.static(path.join(__dirname, 'public'), noCacheHtml));
app.use(express.static(path.join(__dirname, 'dist'), noCacheHtml));
app.use('/dist', express.static(path.join(__dirname, 'dist'), noCacheHtml));
app.use('/kart', express.static(path.join(__dirname, 'kart')));
app.use('/dist/kart', express.static(path.join(__dirname, 'kart')));
app.use('/modular', express.static(path.join(__dirname, 'modular')));
app.use('/src', express.static(path.join(__dirname, 'src')));
app.use('/docs', express.static(path.join(__dirname, 'docs')));
app.use('/images', express.static(path.join(__dirname, 'images')));
app.use('/dist/images', express.static(path.join(__dirname, 'images')));

const BGM_DIR = path.join(__dirname, 'audio', 'bgm');
const BGM_MANIFEST = path.join(BGM_DIR, 'manifest.json');

function loadBgmLibrary() {
  try {
    if (!fs.existsSync(BGM_MANIFEST)) return { tracks: [], marks: {}, byFile: new Map() };
    const raw = JSON.parse(fs.readFileSync(BGM_MANIFEST, 'utf8'));
    const tracks = [];
    const marks = {};
    const byFile = new Map();
    for (const item of raw.tracks || []) {
      if (!item || typeof item.file !== 'string') continue;
      const base = path.basename(item.file);
      if (base !== item.file || !base.endsWith('.m4a')) continue;
      const fullPath = path.resolve(BGM_DIR, base);
      if (!fullPath.startsWith(BGM_DIR + path.sep) || !fs.existsSync(fullPath)) continue;
      byFile.set(base, fullPath);
      tracks.push({
        file: base,
        title: item.title || base.replace(/\.m4a$/i, ''),
        artist: '星陨战纪 BGM',
        album: 'audio/bgm',
        duration: Number(item.dur) || 0,
      });
      marks[base] = Array.isArray(item.tags) && item.tags.length ? item.tags : ['olo'];
    }
    return { tracks, marks, byFile };
  } catch {
    return { tracks: [], marks: {}, byFile: new Map() };
  }
}

app.get('/api/tracks', (_req, res) => {
  const { tracks, marks } = loadBgmLibrary();
  res.json({ tracks, marks });
});

app.get('/audio', (req, res, next) => {
  const f = typeof req.query.f === 'string' ? req.query.f : '';
  if (!f) return next();
  const { byFile } = loadBgmLibrary();
  const safePath = byFile.get(f);
  if (!safePath) return res.status(404).end();
  res.type('audio/mp4');
  res.sendFile(safePath, (err) => err && next(err));
});

app.use('/audio', express.static(path.join(__dirname, 'audio')));
app.use('/dist/audio', express.static(path.join(__dirname, 'audio')));

// =========================================================================
// 配音台（/voice）与音频试验台（/lab）+ Animalese 音库与台词 API
// =========================================================================
const VOICE_DIR = path.resolve(__dirname, 'voice');
const VOICE_LINES_FILE = path.resolve(VOICE_DIR, 'lines.json');
const VOICE_PACK_DIR = path.resolve(__dirname, 'voice_pack');
const VOICE_CONSOLE_HTML = path.resolve(__dirname, 'docs', 'voice-console.html');
const AUDIO_LAB_HTML = path.resolve(__dirname, 'docs', 'audio-lab.html');
const SAFE_CHAR_DIR = /^[\p{L}\p{N}_-]{1,64}$/u;
const SAFE_WAV_NAME = /^[\p{L}\p{N}_-]{1,64}\.wav$/u;
const MAX_WAV_BYTES = 10 * 1024 * 1024;
const ALLOWED_FX = new Set([
  'helium', 'chipmunk', 'buffalo', 'zombie', 'robot',
  'phone', 'bit8', 'under', 'echo', 'reverse',
]);

app.get(['/voice', '/voice/'], (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  res.sendFile(VOICE_CONSOLE_HTML, (err) => err && next(err));
});

app.get(['/lab', '/lab/'], (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  res.sendFile(AUDIO_LAB_HTML, (err) => err && next(err));
});

app.use('/voice', express.static(VOICE_DIR));
app.use('/dist/voice', express.static(VOICE_DIR));
app.use('/voice_pack', express.static(VOICE_PACK_DIR));

function loadVoiceData() {
  if (!fs.existsSync(VOICE_LINES_FILE)) return { characters: [], lines: {}, triggers: null };
  const raw = JSON.parse(fs.readFileSync(VOICE_LINES_FILE, 'utf8'));
  return {
    characters: Array.isArray(raw?.characters) ? raw.characters : [],
    lines: raw && typeof raw.lines === 'object' && raw.lines !== null && !Array.isArray(raw.lines) ? raw.lines : {},
    ...(raw && raw.triggers && typeof raw.triggers === 'object' && !Array.isArray(raw.triggers)
      ? { triggers: raw.triggers }
      : {}),
  };
}

function sanitizeVoicePayload(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  if (!Array.isArray(data.characters) || data.characters.length > 200) return null;
  if (!data.lines || typeof data.lines !== 'object' || Array.isArray(data.lines)) return null;

  const clamp = (v, lo, hi, def) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : def;
  };
  const characters = [];
  const validIds = new Set();
  for (const c of data.characters) {
    if (!c || typeof c !== 'object') continue;
    const id = String(c.id || '').trim().slice(0, 64);
    if (!id || !/^[a-zA-Z0-9_-]+$/.test(id) || validIds.has(id)) continue;
    validIds.add(id);
    const fx = Array.isArray(c.fx)
      ? [...new Set(c.fx.filter((x) => typeof x === 'string' && ALLOWED_FX.has(x)))]
      : [];
    const entry = {
      id,
      name: String(c.name || id).trim().slice(0, 64),
      bank: /^[a-z0-9_-]{1,32}$/i.test(String(c.bank || '')) ? String(c.bank) : 'zh-nova',
      preset: /^[a-z0-9_-]{1,32}$/i.test(String(c.preset || '')) ? String(c.preset) : 'normal',
      baseHz: clamp(c.baseHz, 60, 800, 220),
      speed: clamp(c.speed, 1, 40, 10),
      textRate: clamp(c.textRate, 1, 40, 12),
      volume: clamp(c.volume, 0, 1, 0.85),
      tone: Boolean(c.tone),
      toneAmt: clamp(c.toneAmt, 0, 1.5, 0.8),
      fx,
      fxAmt: clamp(c.fxAmt, 0, 1, 0.8),
    };
    if (typeof c.hero === 'string' && /^[a-z0-9_-]{1,32}$/i.test(c.hero)) {
      entry.hero = c.hero;
    }
    characters.push(entry);
  }

  const lines = {};
  const lineKeys = Object.keys(data.lines).slice(0, 200);
  for (const key of lineKeys) {
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(key)) continue;
    const arr = data.lines[key];
    if (!Array.isArray(arr)) continue;
    lines[key] = arr.slice(0, 200).map((item, idx) => {
      const id =
        item && typeof item.id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(item.id)
          ? item.id
          : `${key}_${idx}`;
      const text = item && typeof item.text === 'string' ? item.text.slice(0, 500) : '';
      const out = { id, text };
      if (item && typeof item.slot === 'string' && /^[a-z0-9_-]{1,32}$/i.test(item.slot)) {
        out.slot = item.slot;
      }
      if (item && typeof item.tail === 'string' && /^(auto|none|ult_surge|death_fall|rise|drop)$/.test(item.tail)) {
        out.tail = item.tail;
      }
      return out;
    });
  }

  let triggers;
  if (data.triggers && typeof data.triggers === 'object' && !Array.isArray(data.triggers)) {
    const allowedModes = new Set(['prob', 'always', 'everyN', 'off']);
    const allowedTails = new Set(['none', 'ult_surge', 'death_fall', 'rise', 'drop']);
    const rawSlots = data.triggers.slots && typeof data.triggers.slots === 'object' ? data.triggers.slots : {};
    const slots = {};
    for (const sk of Object.keys(rawSlots).slice(0, 32)) {
      if (!/^[a-z0-9_-]{1,24}$/i.test(sk)) continue;
      const cfg = rawSlots[sk];
      if (!cfg || typeof cfg !== 'object') continue;
      slots[sk] = {
        mode: allowedModes.has(cfg.mode) ? cfg.mode : 'prob',
        prob: clamp(cfg.prob, 0, 1, 0.2),
        cd: clamp(cfg.cd, 0, 120, 8),
        everyN: Math.round(clamp(cfg.everyN, 1, 50, 3)),
        tail: allowedTails.has(cfg.tail) ? cfg.tail : 'none',
      };
    }
    triggers = {
      globalCd: clamp(data.triggers.globalCd, 0, 60, 4.2),
      slots,
    };
  }
  return triggers ? { characters, lines, triggers } : { characters, lines };
}

app.get('/api/voice', (_req, res) => {
  try {
    res.setHeader('Cache-Control', 'no-store');
    res.json(loadVoiceData());
  } catch {
    res.status(500).json({ ok: false, error: 'Failed to read voice data' });
  }
});

app.post('/api/voice', express.json({ limit: '2mb' }), (req, res) => {
  try {
    const clean = sanitizeVoicePayload(req.body?.data);
    if (!clean) {
      return res.status(400).json({ ok: false, error: 'Invalid voice payload' });
    }
    fs.mkdirSync(VOICE_DIR, { recursive: true });
    fs.writeFileSync(VOICE_LINES_FILE, JSON.stringify(clean, null, 1) + '\n', 'utf8');
    res.json({ ok: true });
  } catch {
    res.status(500).json({ ok: false, error: 'Failed to save voice data' });
  }
});

app.post('/api/voice/export', express.json({ limit: '50mb' }), (req, res) => {
  try {
    const rawChar = String(req.body?.character || '').trim();
    const safeChar = rawChar.replace(/[^\p{L}\p{N}_-]/gu, '_').slice(0, 64);
    if (!safeChar || !SAFE_CHAR_DIR.test(safeChar)) {
      return res.status(400).json({ ok: false, error: 'Invalid character name' });
    }
    const files = req.body?.files;
    if (!Array.isArray(files) || files.length === 0 || files.length > 100) {
      return res.status(400).json({ ok: false, error: 'Invalid files list' });
    }

    const targetDir = path.resolve(VOICE_PACK_DIR, safeChar);
    if (!targetDir.startsWith(VOICE_PACK_DIR + path.sep)) {
      return res.status(400).json({ ok: false, error: 'Invalid export path' });
    }
    fs.mkdirSync(targetDir, { recursive: true });

    const manifest = [];
    for (let idx = 0; idx < files.length; idx++) {
      const item = files[idx];
      if (!item || typeof item.name !== 'string' || typeof item.wav !== 'string') {
        return res.status(400).json({ ok: false, error: 'Malformed file entry' });
      }
      const rawStem = item.name.replace(/\.wav$/i, '').replace(/[^\p{L}\p{N}_-]/gu, '_').slice(0, 60) || `line_${idx + 1}`;
      const baseName = path.basename(`${rawStem}.wav`);
      if (!SAFE_WAV_NAME.test(baseName)) {
        return res.status(400).json({ ok: false, error: 'Invalid WAV filename' });
      }
      const buf = Buffer.from(item.wav, 'base64');
      if (
        buf.length < 44 ||
        buf.length > MAX_WAV_BYTES ||
        buf.subarray(0, 4).toString('ascii') !== 'RIFF' ||
        buf.subarray(8, 12).toString('ascii') !== 'WAVE'
      ) {
        return res.status(400).json({ ok: false, error: 'Invalid WAV binary data' });
      }
      const destPath = path.resolve(targetDir, baseName);
      if (!destPath.startsWith(targetDir + path.sep)) {
        return res.status(400).json({ ok: false, error: 'Invalid destination path' });
      }
      fs.writeFileSync(destPath, buf);
      const fxList = Array.isArray(item.fx)
        ? item.fx
        : typeof item.fx === 'string'
          ? item.fx.split(',').map((s) => s.trim()).filter(Boolean)
          : [];
      manifest.push({
        name: baseName,
        text: typeof item.text === 'string' ? item.text.slice(0, 500) : '',
        voice: typeof item.voice === 'string' ? item.voice.slice(0, 32) : '',
        preset: typeof item.preset === 'string' ? item.preset.slice(0, 32) : '',
        tone: Boolean(item.tone),
        fx: fxList.filter((x) => typeof x === 'string' && ALLOWED_FX.has(x)),
        fxAmt: Number.isFinite(Number(item.fxAmt)) ? Number(item.fxAmt) : 0,
        seconds: Number.isFinite(Number(item.seconds)) ? Number(item.seconds) : 0,
      });
    }

    const manifestPath = path.resolve(targetDir, 'manifest.json');
    if (!manifestPath.startsWith(targetDir + path.sep)) {
      return res.status(400).json({ ok: false, error: 'Invalid manifest path' });
    }
    fs.writeFileSync(
      manifestPath,
      JSON.stringify({ character: safeChar, exportedAt: new Date().toISOString(), files: manifest }, null, 2) + '\n',
      'utf8',
    );
    res.json({ ok: true, count: manifest.length, dir: `voice_pack/${safeChar}` });
  } catch {
    res.status(500).json({ ok: false, error: 'Export failed' });
  }
});

async function fetchAndCacheAsset(subPath, localDirs) {
  if (inflight.has(subPath)) return inflight.get(subPath);
  const p = (async () => {
    const res = await fetch(`${ASSET_UPSTREAM}/${subPath}`);
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    for (const dir of localDirs) {
      try {
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, path.basename(subPath)), buf);
      } catch {}
    }
    return buf;
  })().finally(() => inflight.delete(subPath));
  inflight.set(subPath, p);
  return p;
}

function assetMime(file) {
  if (file.endsWith('.webp')) return 'image/webp';
  if (file.endsWith('.png')) return 'image/png';
  return 'application/octet-stream';
}

for (const prefix of ['/kart', '/dist/kart']) {
  app.get(`${prefix}/:file`, async (req, res, next) => {
    const file = req.params.file;
    if (!SAFE_ASSET.test(file)) return next();
    try {
      const buf = await fetchAndCacheAsset(`kart/${file}`, [
        path.join(__dirname, 'kart'),
        path.join(__dirname, 'dist', 'kart'),
      ]);
      if (!buf) return res.status(404).end();
      res.type(assetMime(file)).send(buf);
    } catch {
      res.status(502).end();
    }
  });
}

for (const prefix of ['/images/portrait', '/dist/images/portrait']) {
  app.get(`${prefix}/:file`, async (req, res, next) => {
    const file = req.params.file;
    if (!SAFE_ASSET.test(file)) return next();
    try {
      const buf = await fetchAndCacheAsset(`images/portrait/${file}`, [
        path.join(__dirname, 'images', 'portrait'),
        path.join(__dirname, 'dist', 'images', 'portrait'),
      ]);
      if (!buf) return res.status(404).end();
      res.type(assetMime(file)).send(buf);
    } catch {
      res.status(502).end();
    }
  });
}

for (const prefix of ['/images/hero', '/dist/images/hero']) {
  app.get(`${prefix}/:file`, async (req, res, next) => {
    const file = req.params.file;
    if (!SAFE_ASSET.test(file)) return next();
    try {
      const buf = await fetchAndCacheAsset(`images/hero/${file}`, [
        path.join(__dirname, 'images', 'hero'),
        path.join(__dirname, 'dist', 'images', 'hero'),
      ]);
      if (!buf) return res.status(404).end();
      res.type(assetMime(file)).send(buf);
    } catch {
      res.status(502).end();
    }
  });
}

app.get('/play.html', (_req, res) => {
  res.sendFile(path.join(__dirname, 'play.html'));
});

app.get('/api/comments', (_req, res) => {
  res.json({ data: [], total: 0 });
});

app.post('/api/track', (_req, res) => {
  res.status(204).end();
});

attachMultiplayerServer(app, httpServer);

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${PORT} (WS: /ws/mp)`);
});
