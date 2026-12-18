// 54-hero-voice.js — 游戏内英雄 Animalese 语音引擎（可调触发规则 + 大招/死亡强尾音变调）
// 使用真实 ES 模块 voice/animalese.js、voice/banks/index.json、voice/tone_map.json 与 api/voice，
// 统一经由持久化 Web Audio AudioContext 直接播放合成 PCM。
//
// 路径一律相对（相对 index.html 所在目录），这样同一份产物既能由 `node server.js`
// 挂在根上跑，也能直接扔到 /ec/games/olo/ 这种子路径下跑。

const VOICE_MODULE_URL = 'voice/animalese.js';
const BANKS_INDEX_URL = 'voice/banks/index.json';
const TONE_MAP_URL = 'voice/tone_map.json';
const API_VOICE_URL = 'api/voice';
const FALLBACK_VOICE_URL = 'voice/lines.json';

const SPEECH_OPT = { chinese: 'syllables' };
const hasKana = (t) => /[\u3040-\u30ff]/.test(t);

const TONE_SHAPE = {
  1: { start: 0.0, delta: 0.0 },
  2: { start: -2.0, delta: 4.0 },
  3: { start: -4.5, delta: -2.2 },
  4: { start: 2.5, delta: -5.5 },
  0: { start: -1.0, delta: 0.0 },
};

const PUNCT_MS = {
  '，': 170, ',': 170, '、': 140, '。': 280, '.': 280, '！': 240, '!': 240,
  '？': 280, '?': 280, '；': 210, ';': 210, '：': 180, ':': 180, '…': 360,
  '—': 180, '~': 140, '～': 140, '(': 110, ')': 110, '（': 110, '）': 110,
};

const FX_DEFS = {
  helium: { st: 7 },
  chipmunk: { st: 12 },
  buffalo: { st: -8 },
  zombie: { st: -5 },
};
const PITCH_FX = ['helium', 'chipmunk', 'buffalo', 'zombie'];

export const SLOT_META = [
  { key: 'select', label: '选人', prio: 4, bypassGlobal: true },
  { key: 'start', label: '开局', prio: 4, bypassGlobal: true },
  { key: 'move', label: '走动', prio: 1, bypassGlobal: false },
  { key: 'attack', label: '普攻', prio: 1, bypassGlobal: false },
  { key: 'skill1', label: '1技能', prio: 2, bypassGlobal: false },
  { key: 'skill2', label: '2技能', prio: 2, bypassGlobal: false },
  { key: 'ult', label: '大招', prio: 4, bypassGlobal: true },
  { key: 'kill', label: '击杀', prio: 3, bypassGlobal: true },
  { key: 'hurt', label: '受击', prio: 2, bypassGlobal: false },
  { key: 'death', label: '死亡', prio: 4, bypassGlobal: true },
  { key: 'taunt', label: '嘲讽', prio: 3, bypassGlobal: true },
  { key: 'joke', label: '笑话', prio: 3, bypassGlobal: true },
  { key: 'win', label: '胜利', prio: 5, bypassGlobal: true },
];

const COMBAT_SLOTS = new Set(['attack', 'skill1', 'skill2', 'ult', 'kill', 'hurt', 'death', 'medal']);
const EMOTE_SLOTS = new Set(['taunt', 'joke']);
const COMBAT_MAX_CHARS = 8;

function clampCombatText(text) {
  const clean = String(text || '').trim();
  const chars = Array.from(clean);
  if (chars.length <= COMBAT_MAX_CHARS) return clean;
  return chars.slice(0, COMBAT_MAX_CHARS).join('').replace(/[，,、；;：:\s]+$/, '');
}

const SLOT_META_MAP = new Map(SLOT_META.map((m) => [m.key, m]));

export const DEFAULT_TRIGGERS = {
  globalCd: 4.2,
  slots: {
    select: { mode: 'always', prob: 1.0, cd: 0.3, everyN: 1, tail: 'none' },
    start: { mode: 'always', prob: 1.0, cd: 1.5, everyN: 1, tail: 'rise' },
    move: { mode: 'prob', prob: 0.12, cd: 22.0, everyN: 6, tail: 'none' },
    attack: { mode: 'prob', prob: 0.08, cd: 14.0, everyN: 8, tail: 'none' },
    skill1: { mode: 'prob', prob: 0.18, cd: 10.0, everyN: 4, tail: 'none' },
    skill2: { mode: 'prob', prob: 0.22, cd: 10.0, everyN: 3, tail: 'none' },
    ult: { mode: 'prob', prob: 0.85, cd: 6.0, everyN: 1, tail: 'ult_surge' },
    kill: { mode: 'prob', prob: 0.72, cd: 5.0, everyN: 1, tail: 'rise' },
    hurt: { mode: 'prob', prob: 0.22, cd: 12.0, everyN: 4, tail: 'drop' },
    death: { mode: 'prob', prob: 0.90, cd: 3.5, everyN: 1, tail: 'death_fall' },
    taunt: { mode: 'always', prob: 1.0, cd: 2.0, everyN: 1, tail: 'rise' },
    joke: { mode: 'always', prob: 1.0, cd: 2.0, everyN: 1, tail: 'none' },
    win: { mode: 'always', prob: 1.0, cd: 2.0, everyN: 1, tail: 'ult_surge' },
  },
};

export function normalizeTriggers(raw) {
  const clamp = (v, lo, hi, def) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : def;
  };
  const modes = new Set(['prob', 'always', 'everyN', 'off']);
  const tails = new Set(['none', 'ult_surge', 'death_fall', 'rise', 'drop']);
  const out = {
    globalCd: clamp(raw?.globalCd, 0, 60, DEFAULT_TRIGGERS.globalCd),
    slots: {},
  };
  for (const m of SLOT_META) {
    const def = DEFAULT_TRIGGERS.slots[m.key];
    const src = raw?.slots?.[m.key] || {};
    out.slots[m.key] = {
      mode: modes.has(src.mode) ? src.mode : def.mode,
      prob: clamp(src.prob, 0, 1, def.prob),
      cd: clamp(src.cd, 0, 120, def.cd),
      everyN: Math.round(clamp(src.everyN, 1, 50, def.everyN)),
      tail: tails.has(src.tail) ? src.tail : def.tail,
    };
  }
  return out;
}

const HERO_VOICE_ALIAS = {
  spincursor: 'fengling',
  stagbeetle: 'panyue',
  tiandongbao: 'xingli',
  blackcat: 'yeque',
  boxtree: 'xuesong',
};

// =========================================================================
// PCM 解码、搞笑变声 FX 与强尾音变调弯音
// =========================================================================
function wavToFloat(u8) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let pos = 12;
  let off = 0;
  let len = 0;
  let bits = 16;
  let sr = 48000;
  while (pos + 8 <= u8.byteLength) {
    const id = String.fromCharCode(
      dv.getUint8(pos),
      dv.getUint8(pos + 1),
      dv.getUint8(pos + 2),
      dv.getUint8(pos + 3),
    );
    const sz = dv.getUint32(pos + 4, true);
    if (id === 'fmt ') {
      sr = dv.getUint32(pos + 12, true);
      bits = dv.getUint16(pos + 22, true);
    }
    if (id === 'data') {
      off = pos + 8;
      len = sz;
      break;
    }
    pos += 8 + sz + (sz & 1);
  }
  const bps = bits / 8;
  const n = Math.floor(len / bps);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = off + i * bps;
    out[i] =
      bits === 16
        ? dv.getInt16(p, true) / 32768
        : bits === 24
          ? (dv.getUint8(p) | (dv.getUint8(p + 1) << 8) | (dv.getInt8(p + 2) << 16)) / 8388608
          : dv.getFloat32(p, true);
  }
  return { pcm: out, sr };
}

function resample(pcm, ratio) {
  const n = Math.max(1, Math.floor(pcm.length / ratio));
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = i * ratio;
    const i0 = Math.floor(p);
    const f = p - i0;
    const a = pcm[i0] || 0;
    const b = pcm[i0 + 1] !== undefined ? pcm[i0 + 1] : a;
    out[i] = a + (b - a) * f;
  }
  return out;
}

// 强尾音变调：对句子末尾段落做平滑变速率弯音（大招激昂拉高 / 死亡凄厉下坠拖长）
function applyTailBend(pcm, sr, tailKind) {
  if (!pcm || pcm.length < 400 || !tailKind || tailKind === 'none') return pcm;

  // 找到实际有效音频尾端（跳过末尾静音）
  let endIdx = pcm.length - 1;
  while (endIdx > 0 && Math.abs(pcm[endIdx]) < 0.008) endIdx--;
  if (endIdx < 300) return pcm;

  let frac = 0.28;
  let targetSemi = 0;
  let fadeTail = false;
  let boostTail = 1.0;

  if (tailKind === 'ult_surge') {
    frac = 0.30;
    targetSemi = 6.5; // 强烈上扬 +6.5 半音
    boostTail = 1.16;
  } else if (tailKind === 'death_fall') {
    frac = 0.38;
    targetSemi = -10.5; // 强烈下坠 -10.5 半音，拉长衰减像倒下/断气
    fadeTail = true;
  } else if (tailKind === 'rise') {
    frac = 0.24;
    targetSemi = 4.2;
    boostTail = 1.06;
  } else if (tailKind === 'drop') {
    frac = 0.28;
    targetSemi = -5.5;
    fadeTail = true;
  } else {
    return pcm;
  }

  const headLen = Math.max(0, Math.floor(endIdx * (1 - frac)));
  const tailSrcLen = endIdx - headLen + 1;
  if (tailSrcLen < 120) return pcm;

  // 变速率扫频重采样尾段
  const outSamples = [];
  let pos = 0;
  while (pos < tailSrcLen - 1 && outSamples.length < tailSrcLen * 2.8) {
    const progress = Math.min(1, pos / Math.max(1, tailSrcLen - 1));
    // S 曲线加速变调，尾音收束感更强
    const shaped = progress * progress * (3 - 2 * progress);
    const semis = targetSemi * shaped;
    const rate = Math.pow(2, semis / 12);

    const srcPos = headLen + pos;
    const i0 = Math.floor(srcPos);
    const f = srcPos - i0;
    const s0 = pcm[i0] || 0;
    const s1 = pcm[i0 + 1] !== undefined ? pcm[i0 + 1] : s0;
    let sample = s0 + (s1 - s0) * f;

    if (fadeTail) {
      sample *= 1 - 0.62 * progress * progress;
    } else if (boostTail !== 1) {
      sample *= 1 + (boostTail - 1) * shaped;
    }
    outSamples.push(sample);
    pos += rate;
  }

  const out = new Float32Array(headLen + outSamples.length);
  out.set(pcm.subarray(0, headLen), 0);
  for (let i = 0; i < outSamples.length; i++) {
    out[headLen + i] = outSamples[i];
  }
  return normalize(out, 0.94);
}

function biquad(pcm, sr, type, f0, q) {
  const w = (2 * Math.PI * f0) / sr;
  const cw = Math.cos(w);
  const sw = Math.sin(w);
  const alpha = sw / (2 * q);
  let b0;
  let b1;
  let b2;
  const a0 = 1 + alpha;
  const a1 = -2 * cw;
  const a2 = 1 - alpha;
  if (type === 'lp') {
    b0 = (1 - cw) / 2;
    b1 = 1 - cw;
    b2 = b0;
  } else if (type === 'hp') {
    b0 = (1 + cw) / 2;
    b1 = -(1 + cw);
    b2 = b0;
  } else {
    b0 = alpha;
    b1 = 0;
    b2 = -alpha;
  }
  const out = new Float32Array(pcm.length);
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < pcm.length; i++) {
    const x = pcm[i];
    const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    out[i] = y;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
  }
  return out;
}

function ringmod(pcm, sr, hz, depth) {
  const out = new Float32Array(pcm.length);
  const w = (2 * Math.PI * hz) / sr;
  for (let i = 0; i < pcm.length; i++) {
    out[i] = pcm[i] * (1 - depth + depth * Math.sin(w * i));
  }
  return out;
}

function bitcrush(pcm, bits, hold) {
  const step = Math.pow(2, bits - 1);
  const out = new Float32Array(pcm.length);
  let v = 0;
  for (let i = 0; i < pcm.length; i++) {
    if (i % hold === 0) v = Math.round(pcm[i] * step) / step;
    out[i] = v;
  }
  return out;
}

function tremolo(pcm, sr, hz, depth) {
  const out = new Float32Array(pcm.length);
  const w = (2 * Math.PI * hz) / sr;
  for (let i = 0; i < pcm.length; i++) {
    out[i] = pcm[i] * (1 - depth / 2 + (depth / 2) * Math.sin(w * i));
  }
  return out;
}

function softClip(pcm, drive) {
  const out = new Float32Array(pcm.length);
  const k = Math.tanh(drive);
  for (let i = 0; i < pcm.length; i++) out[i] = Math.tanh(pcm[i] * drive) / k;
  return out;
}

function applyEcho(pcm, sr, delaySec, fb, mix) {
  const d = Math.max(1, Math.round(delaySec * sr));
  const n = pcm.length + d * 3;
  const wet = new Float32Array(n);
  wet.set(pcm);
  for (let i = d; i < n; i++) wet[i] += wet[i - d] * fb;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = (pcm[i] || 0) * (1 - mix) + wet[i] * mix;
  return out;
}

function normalize(pcm, target = 0.92) {
  let peak = 0;
  for (let i = 0; i < pcm.length; i++) {
    const a = pcm[i] < 0 ? -pcm[i] : pcm[i];
    if (a > peak) peak = a;
  }
  if (peak < 1e-6 || peak <= target) return pcm;
  const g = target / peak;
  const out = new Float32Array(pcm.length);
  for (let i = 0; i < pcm.length; i++) out[i] = pcm[i] * g;
  return out;
}

function matchLoudness(pcm, refRms, peakCap = 0.95) {
  let s = 0;
  let peak = 0;
  for (let i = 0; i < pcm.length; i++) {
    const v = pcm[i];
    s += v * v;
    const a = v < 0 ? -v : v;
    if (a > peak) peak = a;
  }
  const rms = Math.sqrt(s / Math.max(1, pcm.length));
  if (rms < 1e-6 || refRms < 1e-6 || peak < 1e-6) return pcm;
  let g = refRms / rms;
  if (peak * g > peakCap) g = peakCap / peak;
  if (Math.abs(g - 1) < 0.02) return pcm;
  const out = new Float32Array(pcm.length);
  for (let i = 0; i < pcm.length; i++) out[i] = pcm[i] * g;
  return out;
}

function applyFx(pcm, sr, ids, amt) {
  const on = new Set(ids || []);
  const a = Math.max(0, Math.min(1, amt === undefined ? 0.8 : amt));
  if (!on.size || a <= 0) return pcm;
  let s0 = 0;
  for (let i = 0; i < pcm.length; i++) s0 += pcm[i] * pcm[i];
  const refRms = Math.sqrt(s0 / Math.max(1, pcm.length));
  let out = pcm;

  const pid = PITCH_FX.find((k) => on.has(k));
  if (pid) {
    const d = FX_DEFS[pid];
    out = resample(out, Math.pow(2, (d.st * a) / 12));
    if (pid === 'buffalo') {
      out = biquad(out, sr, 'lp', 900, 0.9);
      out = tremolo(out, sr, 3.2, 0.18 * a);
    }
    if (pid === 'zombie') {
      out = tremolo(out, sr, 5.5, 0.4 * a);
      out = biquad(out, sr, 'lp', 1500, 0.9);
      out = softClip(out, 1 + 2.2 * a);
    }
  }
  if (on.has('robot')) {
    out = ringmod(out, sr, 68, 0.7 * a);
    out = bitcrush(out, 7, 2);
  }
  if (on.has('phone')) {
    out = biquad(out, sr, 'hp', 430, 0.8);
    out = biquad(out, sr, 'lp', 3000, 0.8);
    out = softClip(out, 1 + 2.6 * a);
  }
  if (on.has('bit8')) {
    out = bitcrush(out, 5, Math.max(1, Math.round(6 * a)));
    out = biquad(out, sr, 'lp', 5200, 0.7);
  }
  if (on.has('under')) {
    out = biquad(out, sr, 'lp', 480, 0.9);
    out = tremolo(out, sr, 0.8, 0.35 * a);
  }
  if (on.has('echo')) out = applyEcho(out, sr, 0.17, 0.42, 0.2 + 0.45 * a);
  if (on.has('reverse')) out = Float32Array.from(out).reverse();
  return normalize(matchLoudness(out, refRms));
}

function tonePlan(text, map) {
  const chars = Array.from(text);
  const tones = chars.map((ch) => {
    const t = map.get(ch);
    return t === undefined ? -1 : t;
  });
  for (let i = 0; i < chars.length; i++) {
    if (chars[i] === '一' && tones[i] === 1) {
      const n = tones[i + 1];
      tones[i] = n === 4 ? 2 : n >= 1 && n <= 3 ? 4 : 1;
    }
    if (chars[i] === '不' && tones[i] === 4 && tones[i + 1] === 4) tones[i] = 2;
  }
  for (let i = 0; i < chars.length - 1; i++) {
    if (tones[i] === 3 && tones[i + 1] === 3) tones[i] = 2;
  }
  const items = [];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (tones[i] >= 0) {
      items.push({ type: 'char', ch, tone: tones[i] });
      continue;
    }
    const ms = PUNCT_MS[ch];
    if (ms !== undefined) {
      items.push({ type: 'pause', ms });
      continue;
    }
    if (/[\s\u3000]/.test(ch)) {
      items.push({ type: 'pause', ms: 70 });
      continue;
    }
    items.push({ type: 'char', ch, tone: 0 });
  }
  return items;
}

// =========================================================================
// 核心英雄语音引擎（ES 模块 animalese + 可调触发器 + 强尾音变调）
// =========================================================================
class HeroVoiceEngine {
  mod = null;
  banks = null;
  toneMap = null;
  libPromise = null;
  dataPromise = null;
  data = { characters: [], lines: {} };
  triggers = normalizeTriggers(null);
  byHero = new Map();
  charToneCache = new Map();
  pcmCache = new Map();
  slotCursor = new Map();
  slotHits = new Map();
  lastPlayedAt = new Map();
  lastUnitVoiceAt = new Map();
  lastAnyVoiceAt = 0;
  lastNpcVoiceAt = 0;
  speechListeners = new Set();
  audioCtx = null;
  gainNode = null;
  activeSrc = null;
  activePrio = 0;
  activeUntil = 0;
  activeIsPlayer = false;
  volume = 0.72;
  muted = false;
  playToken = 0;

  onSpeech(fn) {
    if (typeof fn !== 'function') return () => {};
    this.speechListeners.add(fn);
    return () => this.speechListeners.delete(fn);
  }

  emitSpeech(evt) {
    if (!this.speechListeners.size) return;
    for (const fn of this.speechListeners) {
      try {
        fn(evt);
      } catch {}
    }
  }

  resetMatchState() {
    this.slotHits.clear();
    this.lastPlayedAt.clear();
    this.lastUnitVoiceAt.clear();
    this.lastAnyVoiceAt = 0;
    this.lastNpcVoiceAt = 0;
    this.ensureData().catch(() => {});
  }

  constructor() {
    if (typeof window !== 'undefined') {
      const onGesture = () => this.unlockAudio();
      for (const ev of ['pointerdown', 'touchend', 'keydown']) {
        window.addEventListener(ev, onGesture, { capture: true, passive: true });
      }
    }
  }

  unlockAudio(externalCtx = null) {
    if (typeof window === 'undefined') return null;
    if (externalCtx && !this.audioCtx) {
      this.audioCtx = externalCtx;
    }
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      try {
        this.audioCtx = new Ctx();
      } catch {
        return null;
      }
    }
    if (!this.gainNode && this.audioCtx) {
      this.gainNode = this.audioCtx.createGain();
      this.gainNode.gain.value = this.muted ? 0 : this.volume;
      this.gainNode.connect(this.audioCtx.destination);
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, Number(v) || 0));
    if (this.gainNode && this.audioCtx) {
      this.gainNode.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.audioCtx.currentTime, 0.02);
    }
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    if (this.gainNode && this.audioCtx) {
      this.gainNode.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.audioCtx.currentTime, 0.015);
    }
    if (this.muted) this.stop();
  }

  stop() {
    this.playToken++;
    this.activePrio = 0;
    this.activeUntil = 0;
    if (this.activeSrc) {
      const s = this.activeSrc;
      this.activeSrc = null;
      try {
        s.onended = null;
        s.stop();
        s.disconnect();
      } catch {}
    }
  }

  clearCache() {
    this.pcmCache.clear();
    this.charToneCache.clear();
  }

  getTriggers() {
    return this.triggers;
  }

  getSlotRule(slot) {
    const key = slot === 'skill' ? 'skill1' : slot;
    return this.triggers.slots[key] || DEFAULT_TRIGGERS.slots[key] || { mode: 'prob', prob: 0.2, cd: 8, everyN: 3, tail: 'none' };
  }

  resolveTail(line, slot) {
    if (line && line.tail && line.tail !== 'auto') return line.tail;
    return this.getSlotRule(slot || line?.slot || '').tail || 'none';
  }

  async reload() {
    this.clearCache();
    this.dataPromise = null;
    await this.ensureData();
  }

  async ensureData() {
    if (this.dataPromise) return this.dataPromise;
    this.dataPromise = (async () => {
      let json = null;
      try {
        const res = await fetch(API_VOICE_URL, { cache: 'no-store' });
        if (res.ok) json = await res.json();
      } catch {}
      if (!json) {
        try {
          const res = await fetch(FALLBACK_VOICE_URL, { cache: 'no-store' });
          if (res.ok) json = await res.json();
        } catch {}
      }
      if (json) this.syncData(json);
      return this.data;
    })();
    return this.dataPromise;
  }

  syncData(json) {
    if (!json || typeof json !== 'object') return;
    if (Array.isArray(json.characters)) {
      this.data = {
        characters: json.characters,
        lines: json.lines && typeof json.lines === 'object' ? json.lines : {},
      };
      this.byHero.clear();
      for (const c of this.data.characters) {
        if (c.hero) this.byHero.set(String(c.hero).toLowerCase(), c);
        if (c.id) {
          const stripped = String(c.id).replace(/^h_/, '').toLowerCase();
          if (!this.byHero.has(stripped)) this.byHero.set(stripped, c);
        }
      }
    }
    if (json.triggers) {
      this.triggers = normalizeTriggers(json.triggers);
    }
    this.clearCache();
  }

  async ensureLib(onStatus = null) {
    if (this.mod && this.banks) return true;
    if (this.libPromise) return this.libPromise;
    this.libPromise = (async () => {
      onStatus?.('正在加载 animalese 引擎…');
      const modUrl = new URL(VOICE_MODULE_URL, window.location.href).href;
      const idxUrl = new URL(BANKS_INDEX_URL, window.location.href).href;
      const mod = await import(modUrl);
      onStatus?.('正在读取本地音库索引…');
      const banks = await mod.loadBanks(idxUrl);
      let map = null;
      try {
        const d = await fetch(TONE_MAP_URL).then((r) => (r.ok ? r.json() : null));
        if (d && typeof d.map === 'string') {
          map = new Map();
          const s = d.map;
          for (let i = 0; i + 1 < s.length; i += 2) map.set(s[i], Number(s[i + 1]));
        }
      } catch {}
      this.mod = mod;
      this.banks = banks;
      this.toneMap = map;
      return true;
    })().catch(() => {
      this.libPromise = null;
      return false;
    });
    return this.libPromise;
  }

  resolveChar(heroId) {
    if (!heroId) return null;
    const key = String(heroId).toLowerCase();
    const mapped = HERO_VOICE_ALIAS[key] || key;
    return this.byHero.get(key) || this.byHero.get(mapped) || null;
  }

  pickLine(charObj, slot, strictShort = false) {
    const list = (this.data.lines[charObj.id] || []).filter(
      (l) => l && typeof l.text === 'string' && l.text.trim(),
    );
    if (!list.length) return null;
    let matched = slot ? list.filter((l) => l.slot === slot) : list;
    if (!matched.length && (slot === 'skill1' || slot === 'skill2' || slot === 'ult')) {
      matched = list.filter((l) => l.slot === 'skill');
    }
    let pool = matched.length ? matched : list;
    if (strictShort) {
      const shortPool = pool.filter((l) => Array.from(l.text.trim()).length <= COMBAT_MAX_CHARS);
      if (shortPool.length) pool = shortPool;
    }
    const cursorKey = `${charObj.id}|${slot || '*'}`;
    const idx = this.slotCursor.get(cursorKey) || 0;
    this.slotCursor.set(cursorKey, (idx + 1) % pool.length);
    return pool[idx % pool.length];
  }

  bankName(c, text) {
    const raw = String(c.bank || 'zh-nova');
    let b = raw === 'ja-nova' ? 'nova' : raw.includes('-') ? raw.split('-')[1] : raw;
    if (hasKana(text) && this.banks && this.banks.missing(b, ['ja']).length) b = 'nova';
    return b || 'nova';
  }

  async renderPcm(text, c, onProgress = null, tailKind = 'none') {
    const A = this.mod;
    const banks = this.banks;
    if (!A || !banks) return null;
    let pcm;
    let sr = 48000;
    const useTone = c.tone !== false && this.toneMap && this.toneMap.size > 0;
    if (useTone) {
      const items = tonePlan(text, this.toneMap);
      const nChar = items.filter((it) => it.type === 'char').length || 1;
      const amt = c.toneAmt ?? 0.8;
      const parts = [];
      let total = 0;
      let seen = 0;
      for (const it of items) {
        if (it.type === 'pause') {
          const n = Math.round((it.ms / 1000) * sr);
          parts.push({ sil: n });
          total += n;
          continue;
        }
        const remainFromEnd = nChar - 1 - seen; // 0 = 最后一个字, 1 = 倒数第二个字
        const decl = -1.5 * (seen / Math.max(1, nChar - 1));
        let tailSemiBoost = 0;
        let tailGlideAdd = 0;
        let speedMul = 1;
        if (tailKind === 'ult_surge') {
          if (remainFromEnd === 1) {
            tailSemiBoost = 3.0;
            tailGlideAdd = 3.5;
            speedMul = 0.9;
          } else if (remainFromEnd === 0) {
            tailSemiBoost = 6.5;
            tailGlideAdd = 6.5;
            speedMul = 0.74;
          }
        } else if (tailKind === 'death_fall') {
          if (remainFromEnd === 1) {
            tailSemiBoost = -2.8;
            tailGlideAdd = -4.5;
            speedMul = 0.84;
          } else if (remainFromEnd === 0) {
            tailSemiBoost = -6.0;
            tailGlideAdd = -9.0;
            speedMul = 0.64;
          }
        } else if (tailKind === 'rise' && remainFromEnd === 0) {
          tailSemiBoost = 3.5;
          tailGlideAdd = 4.5;
          speedMul = 0.86;
        } else if (tailKind === 'drop' && remainFromEnd === 0) {
          tailSemiBoost = -4.0;
          tailGlideAdd = -5.5;
          speedMul = 0.8;
        }
        seen++;

        const sh = TONE_SHAPE[it.tone] ?? TONE_SHAPE[0];
        const semis = sh.start * amt + decl + tailSemiBoost;
        const hz = Math.max(60, Math.min(920, (c.baseHz || 220) * Math.pow(2, semis / 12)));
        const charSpeed = Math.max(2.5, Math.min(18, (c.speed || 10) * speedMul));
        const charGlide = sh.delta * amt + tailGlideAdd;

        const k = [
          it.ch,
          c.bank,
          hz.toFixed(1),
          charSpeed.toFixed(2),
          c.textRate,
          c.volume,
          charGlide.toFixed(1),
        ].join('|');
        let cp = this.charToneCache.get(k);
        if (!cp) {
          const voice = A.createVoice(
            banks,
            {
              preset: 'normal',
              baseHz: hz,
              speed: charSpeed,
              textRate: c.textRate || 12,
              volume: c.volume ?? 0.85,
              range: 0,
              liveliness: 0,
              declination: 0,
              questionRise: 0,
              exclaimLift: 0,
              glide: charGlide,
              timingJitter: 0.04,
            },
            { bank: this.bankName(c, it.ch) },
          );
          const wav = await A.generateSpeech(it.ch, voice, SPEECH_OPT);
          const dec = wavToFloat(wav);
          sr = dec.sr || 48000;
          cp = dec.pcm;
          if (this.charToneCache.size > 700) this.charToneCache.clear();
          this.charToneCache.set(k, cp);
        }
        onProgress?.(seen, nChar);
        parts.push({ pcm: cp });
        total += cp.length;
      }
      pcm = new Float32Array(total);
      let off = 0;
      for (const p of parts) {
        if (p.sil) {
          off += p.sil;
          continue;
        }
        pcm.set(p.pcm, off);
        off += p.pcm.length;
      }
    } else {
      const voice = A.createVoice(
        banks,
        {
          preset: c.preset || 'normal',
          baseHz: c.baseHz || 220,
          speed: c.speed || 10,
          textRate: c.textRate || 12,
          volume: c.volume ?? 0.85,
        },
        { bank: this.bankName(c, text) },
      );
      const wav = await A.generateSpeech(text, voice, SPEECH_OPT);
      const dec = wavToFloat(wav);
      pcm = dec.pcm;
      sr = dec.sr || 48000;
    }

    if (tailKind && tailKind !== 'none') {
      pcm = applyTailBend(pcm, sr, tailKind);
    }
    if (Array.isArray(c.fx) && c.fx.length) {
      pcm = applyFx(pcm, sr, c.fx, c.fxAmt);
    }
    return { pcm, sr };
  }

  async synthesizePcm(text, c, onProgress = null, tailKind = 'none') {
    const ok = await this.ensureLib();
    if (!ok) return null;
    return this.renderPcm(text, c, onProgress, tailKind);
  }

  playPcmDirect(pcm, sr = 48000, opts = {}) {
    const ctx = this.unlockAudio();
    if (!ctx || !pcm || !pcm.length) return null;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const buf = ctx.createBuffer(1, pcm.length, sr || 48000);
    buf.copyToChannel(pcm, 0);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = Math.max(0.05, Math.min(1.5, opts.gain ?? 0.9));
    src.connect(g);
    g.connect(ctx.destination);
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      try {
        g.disconnect();
      } catch {}
      opts.onEnded?.();
    };
    src.onended = finish;
    try {
      src.start(0);
    } catch {
      finish();
      return null;
    }
    return {
      stop: () => {
        try {
          src.onended = null;
          src.stop();
          src.disconnect();
        } catch {}
        finish();
      },
    };
  }

  encodeWav(samples, sr = 48000) {
    const n = samples.length;
    const buf = new ArrayBuffer(44 + n * 2);
    const dv = new DataView(buf);
    const str = (o, s) => {
      for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i));
    };
    str(0, 'RIFF');
    dv.setUint32(4, 36 + n * 2, true);
    str(8, 'WAVE');
    str(12, 'fmt ');
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);
    dv.setUint16(22, 1, true);
    dv.setUint32(24, sr, true);
    dv.setUint32(28, sr * 2, true);
    dv.setUint16(32, 2, true);
    dv.setUint16(34, 16, true);
    str(36, 'data');
    dv.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) {
      const v = Math.max(-1, Math.min(1, samples[i]));
      dv.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true);
    }
    return new Uint8Array(buf);
  }

  async play(heroId, slot = 'select', opts = {}) {
    if (typeof window === 'undefined') return false;
    const hasUnit = opts.unitId !== undefined && opts.unitId !== null;
    const isPlayer = opts.isPlayer !== false;
    const gainVal = opts.gain !== undefined ? Math.max(0, Math.min(1.5, Number(opts.gain) || 0)) : 1;
    const wantAudio = !this.muted && this.volume > 0.01 && gainVal > 0.02 && opts.speechOnly !== true;
    if (!wantAudio && !hasUnit) return false;

    const meta = SLOT_META_MAP.get(slot) || { prio: slot === 'medal' ? 3 : 2, bypassGlobal: false };
    const cfg = this.getSlotRule(slot);
    const force = Boolean(opts.force);
    const now = performance.now();

    if (!force && cfg.mode === 'off') return false;

    const globalCdMs = (this.triggers.globalCd ?? 4.2) * 1000;
    if (isPlayer) {
      // 玩家正在播更高优先级台词时，低优先级绝不打断
      if (!force && now < this.activeUntil && this.activeIsPlayer && meta.prio < this.activePrio) {
        return false;
      }
      // 玩家全局说话冷却
      if (!force && !meta.bypassGlobal && globalCdMs > 0 && now - this.lastAnyVoiceAt < globalCdMs) {
        return false;
      }
    } else {
      // 队友/敌人单位各自独立全局冷却，避免单英雄刷屏，同时大招/击杀/死亡立即触发
      const unitLast = this.lastUnitVoiceAt.get(opts.unitId) || 0;
      const npcUnitCdMs = Math.max(4600, globalCdMs * 1.25);
      if (!force && !meta.bypassGlobal && now - unitLast < npcUnitCdMs) {
        return false;
      }
      // 跨 NPC 常规台词防并发节流（1.1s），避免 4 个队友同帧刷出日常对话
      if (!force && !meta.bypassGlobal && now - this.lastNpcVoiceAt < 1100) {
        return false;
      }
    }

    const cdKey = hasUnit ? `u${opts.unitId}|${slot}` : `${heroId}|${slot}`;
    const prev = this.lastPlayedAt.get(cdKey) || 0;
    const isRoutineSlot = slot === 'move' || slot === 'attack' || slot === 'skill1' || slot === 'skill2' || slot === 'hurt';
    const baseCdMs = opts.cooldown !== undefined ? opts.cooldown : (cfg.cd ?? 8) * 1000;
    const cdMs = !isPlayer && isRoutineSlot && opts.cooldown === undefined ? baseCdMs * 1.3 : baseCdMs;
    if (!force && now - prev < cdMs) return false;

    if (!force) {
      if (cfg.mode === 'everyN') {
        const hits = (this.slotHits.get(cdKey) || 0) + 1;
        this.slotHits.set(cdKey, hits);
        const n = Math.max(1, cfg.everyN || 3);
        if (hits % n !== 0) return false;
      } else if (cfg.mode === 'prob') {
        const rawProb = opts.prob ?? cfg.prob ?? 0.2;
        const prob = !isPlayer && isRoutineSlot && opts.prob === undefined ? rawProb * 0.8 : rawProb;
        if (prob <= 0) return false;
        if (prob < 1 && Math.random() > prob) {
          // 未中签也给一段短防抖冷却，避免高频事件每帧刷随机数
          this.lastPlayedAt.set(cdKey, now - cdMs * 0.65);
          return false;
        }
      }
      // mode === 'always' 直接通过冷却门控
    }

    this.lastPlayedAt.set(cdKey, now);
    if (isPlayer) {
      this.lastAnyVoiceAt = now;
    } else {
      this.lastUnitVoiceAt.set(opts.unitId, now);
      this.lastNpcVoiceAt = now;
    }

    try {
      await this.ensureData();
      const c = this.resolveChar(heroId);
      if (!c) return false;
      const isCombatShort = COMBAT_SLOTS.has(slot) || (Boolean(opts.inCombat) && !EMOTE_SLOTS.has(slot));
      const line = this.pickLine(c, slot, isCombatShort);
      if (!line || !line.text.trim()) return false;
      const text = isCombatShort ? clampCombatText(line.text) : line.text.trim();
      const tailKind = opts.tailKind || this.resolveTail(line, slot);

      // 只要在局内触发台词（无论玩家/队友/敌人），立即通知头顶逐字气泡层显示
      if (hasUnit) {
        const spd = Math.max(4, Math.min(18, Number(c.speed) || 10));
        const charMs = Math.max(48, Math.min(96, Math.round(760 / spd)));
        this.emitSpeech({
          unitId: opts.unitId,
          heroId,
          charId: c.id,
          team: opts.team ?? 0,
          isPlayer,
          slot,
          text,
          tailKind,
          charMs,
          pos: opts.pos || null,
          at: performance.now(),
        });
      }

      if (!wantAudio) return true;

      // NPC 语音绝不打断正在播放的玩家语音或更高优先级语音（头顶字幕照常显示）
      const playNow = performance.now();
      if (!isPlayer && playNow < this.activeUntil && (this.activeIsPlayer || meta.prio < this.activePrio)) {
        return true;
      }

      const ctx = this.unlockAudio();
      if (!ctx) return hasUnit;

      const token = ++this.playToken;
      const ok = await this.ensureLib();
      if (!ok || token !== this.playToken || this.muted) return hasUnit;

      const cacheKey = JSON.stringify([
        c.id,
        text,
        tailKind,
        c.bank,
        c.preset,
        c.baseHz,
        c.speed,
        c.textRate,
        c.volume,
        c.tone,
        c.toneAmt,
        c.fx,
        c.fxAmt,
      ]);
      let cached = this.pcmCache.get(cacheKey);
      if (!cached) {
        cached = await this.renderPcm(text, c, null, tailKind);
        if (!cached || !cached.pcm || !cached.pcm.length || token !== this.playToken || this.muted) {
          return hasUnit;
        }
        if (this.pcmCache.size >= 100) {
          const oldest = this.pcmCache.keys().next().value;
          if (oldest !== undefined) this.pcmCache.delete(oldest);
        }
        this.pcmCache.set(cacheKey, cached);
      }

      if (token !== this.playToken || this.muted) return hasUnit;
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      if (this.activeSrc) {
        try {
          this.activeSrc.onended = null;
          this.activeSrc.stop();
          this.activeSrc.disconnect();
        } catch {}
        this.activeSrc = null;
      }

      const buf = ctx.createBuffer(1, cached.pcm.length, cached.sr || 48000);
      buf.copyToChannel(cached.pcm, 0);
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const slotGain = ctx.createGain();
      slotGain.gain.value = gainVal;
      src.connect(slotGain);
      slotGain.connect(this.gainNode || ctx.destination);

      this.activeSrc = src;
      this.activePrio = meta.prio;
      this.activeIsPlayer = isPlayer;
      this.activeUntil = performance.now() + (cached.pcm.length / (cached.sr || 48000)) * 1000;
      src.onended = () => {
        if (this.activeSrc === src) {
          this.activeSrc = null;
          this.activePrio = 0;
          this.activeIsPlayer = false;
          this.activeUntil = 0;
        }
        try {
          slotGain.disconnect();
        } catch {}
      };
      src.start(0);
      return true;
    } catch {
      return hasUnit;
    }
  }
  async speakCustom(heroId, audioText, opts = {}) {
    if (typeof window === 'undefined') return false;
    const hasUnit = opts.unitId !== undefined && opts.unitId !== null;
    const isPlayer = opts.isPlayer !== false;
    const gainVal = opts.gain !== undefined ? Math.max(0, Math.min(1.85, Number(opts.gain) || 0)) : 1;
    const wantAudio = !this.muted && this.volume > 0.01 && gainVal > 0.02 && opts.speechOnly !== true;
    const cleanAudio = String(audioText || '').trim();
    const displayText = String(opts.displayText ?? cleanAudio).trim();
    if (!cleanAudio && !displayText) return false;

    try {
      await this.ensureData();
      const baseChar = this.resolveChar(heroId);
      if (!baseChar) return false;
      const c = opts.charPatch ? { ...baseChar, ...opts.charPatch } : baseChar;
      const tailKind = opts.tailKind || 'none';
      const slot = opts.slot || 'passive';

      if (hasUnit && displayText) {
        const spd = Math.max(4, Math.min(18, Number(c.speed) || 10));
        const charMs = opts.charMs ?? Math.max(42, Math.min(84, Math.round(700 / spd)));
        this.emitSpeech({
          unitId: opts.unitId,
          heroId,
          charId: c.id,
          team: opts.team ?? 0,
          isPlayer,
          slot,
          text: displayText,
          style: opts.style || '',
          scaleBoost: opts.scaleBoost || 1,
          holdMs: opts.holdMs,
          pauseMs: opts.pauseMs,
          speechSeq: opts.speechSeq ?? 0,
          emote: opts.emote || '',
          emoteSeq: opts.emoteSeq ?? 0,
          tailKind,
          charMs,
          pos: opts.pos || null,
          at: performance.now(),
        });
      }

      if (!wantAudio || !cleanAudio) return true;
      const playNow = performance.now();
      if (!isPlayer && playNow < this.activeUntil && this.activeIsPlayer) return true;

      const ctx = this.unlockAudio();
      if (!ctx) return hasUnit;

      const token = ++this.playToken;
      const ok = await this.ensureLib();
      if (!ok || token !== this.playToken || this.muted) return hasUnit;

      const cacheKey = JSON.stringify([
        'custom',
        c.id,
        cleanAudio,
        tailKind,
        c.baseHz,
        c.speed,
        c.fx,
        c.fxAmt,
      ]);
      let cached = this.pcmCache.get(cacheKey);
      if (!cached) {
        cached = await this.renderPcm(cleanAudio, c, null, tailKind);
        if (!cached || !cached.pcm || !cached.pcm.length || token !== this.playToken || this.muted) {
          return hasUnit;
        }
        if (gainVal > 1.25) {
          cached = { ...cached, pcm: normalize(softClip(cached.pcm, 2.35), 0.98) };
        }
        if (this.pcmCache.size >= 100) {
          const oldest = this.pcmCache.keys().next().value;
          if (oldest !== undefined) this.pcmCache.delete(oldest);
        }
        this.pcmCache.set(cacheKey, cached);
      }

      if (token !== this.playToken || this.muted) return hasUnit;
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      if (this.activeSrc) {
        try {
          this.activeSrc.onended = null;
          this.activeSrc.stop();
          this.activeSrc.disconnect();
        } catch {}
        this.activeSrc = null;
      }

      const buf = ctx.createBuffer(1, cached.pcm.length, cached.sr || 48000);
      buf.copyToChannel(cached.pcm, 0);
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const slotGain = ctx.createGain();
      slotGain.gain.value = gainVal;
      src.connect(slotGain);
      slotGain.connect(this.gainNode || ctx.destination);

      this.activeSrc = src;
      this.activePrio = 4;
      this.activeIsPlayer = isPlayer;
      this.activeUntil = performance.now() + (cached.pcm.length / (cached.sr || 48000)) * 1000;
      src.onended = () => {
        if (this.activeSrc === src) {
          this.activeSrc = null;
          this.activePrio = 0;
          this.activeIsPlayer = false;
          this.activeUntil = 0;
        }
        try {
          slotGain.disconnect();
        } catch {}
      };
      src.start(0);
      return true;
    } catch {
      return hasUnit;
    }
  }
}

export const heroVoice = new HeroVoiceEngine();
export { openAudioStudio } from './55-audio-studio.js';
