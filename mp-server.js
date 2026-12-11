// mp-server.js — 联机房间与确定性帧同步 WebSocket 服务端（适配 4C4G 服务器与外部账号系统）
import crypto from 'node:crypto';
import { WebSocketServer } from 'ws';

const TICK_HZ = 30;
const LOCKSTEP_STEP = 1; // 30 turns/sec = 33.33ms/turn，最小化帧同步等待延迟
const TURN_MS = (1000 * LOCKSTEP_STEP) / TICK_HZ;
const LOAD_TIMEOUT_MS = 12000;
const DISCONNECT_BOT_GRACE_MS = 6000;
const EMPTY_ROOM_TTL_MS = 30000;
const MAX_CHAT_HISTORY = 60;
const MAX_ROOMS = 200;
// 单局帧数硬上限（60 分钟）：history 会一直累积到对局结束才释放，
// 不设上限的话被挂机的超长对局会一直吃内存。
const MAX_MATCH_TURNS = 60 * 60 * TICK_HZ;

const DEFAULT_BLUE_HEROES = ['chijin', 'yeque', 'xingli', 'fengling', 'xuesong'];
const DEFAULT_RED_HEROES = ['dungbeetle', 'skeleton', 'doll', 'scallion', 'panyue'];

const VALID_DIFFS = new Set(['novice', 'easy', 'normal', 'hard']);
const VALID_CMD_TYPES = new Set([
  'move',
  'moveTo',
  'stop',
  'attack',
  'cast',
  'aim',
  'magnetPull',
  'item',
  'buy',
  'sell',
  'undoShop',
  'swapItem',
  'autoBuy',
  'autoBuyCons',
  'setBuild',
  'emote',
]);

function genId(len = 10) {
  return crypto.randomBytes(Math.ceil(len / 2)).toString('hex').slice(0, len);
}

function genRoomCode(existing) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let tries = 0; tries < 50; tries++) {
    let code = '';
    const bytes = crypto.randomBytes(6);
    for (let i = 0; i < 6; i++) code += chars[bytes[i] % chars.length];
    if (!existing.has(code)) return code;
  }
  return genId(6).toUpperCase();
}

function sanitizeText(v, maxLen = 32, fallback = '') {
  if (typeof v !== 'string') return fallback;
  const cleaned = v.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, maxLen);
  return cleaned || fallback;
}

function sanitizeAvatar(v) {
  if (typeof v !== 'string') return '';
  const s = v.trim().slice(0, 512);
  if (!s) return '';
  if (/^(https?:\/\/|\/|data:image\/(png|jpeg|jpg|webp|gif);base64,)/i.test(s)) return s;
  return '';
}

function sanitizeHeroId(v, fallback = 'chijin') {
  if (typeof v !== 'string') return fallback;
  const s = v.trim();
  return /^[a-z0-9_-]{1,32}$/i.test(s) ? s : fallback;
}

function sanitizeSkin(v) {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v !== 'string') return null;
  const s = v.trim();
  return /^[a-z0-9_-]{1,32}$/i.test(s) ? s : null;
}

function clampInt(v, lo, hi, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(lo, Math.min(hi, Math.floor(n)));
}

function sanitizeVec2(v) {
  if (!v || typeof v !== 'object') return null;
  const x = Number(v.x);
  const y = Number(v.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return { x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000 };
}

function sanitizeCommand(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const type = raw.type;
  if (typeof type !== 'string' || !VALID_CMD_TYPES.has(type)) return null;
  switch (type) {
    case 'move': {
      const dir = sanitizeVec2(raw.dir);
      return dir ? { type, dir } : { type, dir: { x: 0, y: 0 } };
    }
    case 'moveTo': {
      const pos = sanitizeVec2(raw.pos);
      return pos ? { type, pos } : null;
    }
    case 'stop':
    case 'undoShop':
      return { type };
    case 'attack': {
      const out = { type };
      if (Number.isInteger(raw.targetId) && raw.targetId >= -1 && raw.targetId < 100000) out.targetId = raw.targetId;
      if (raw.prefer === 'hero' || raw.prefer === 'minion' || raw.prefer === 'tower') out.prefer = raw.prefer;
      return out;
    }
    case 'cast': {
      const slot = raw.slot;
      if (typeof slot !== 'string' && typeof slot !== 'number') return null;
      const out = { type, slot: typeof slot === 'string' ? slot.slice(0, 16) : clampInt(slot, 0, 10, 0) };
      const pos = sanitizeVec2(raw.pos);
      if (pos) out.pos = pos;
      const dir = sanitizeVec2(raw.dir);
      if (dir) out.dir = dir;
      if (Number.isInteger(raw.targetId) && raw.targetId >= -1 && raw.targetId < 100000) out.targetId = raw.targetId;
      return out;
    }
    case 'aim': {
      const dir = sanitizeVec2(raw.dir);
      return dir ? { type, dir } : null;
    }
    case 'magnetPull':
      return { type, active: !!raw.active };
    case 'item': {
      const index = clampInt(raw.index, 0, 6, -1);
      if (index < 0) return null;
      const pos = sanitizeVec2(raw.pos);
      return pos ? { type, index, pos } : { type, index, pos: null };
    }
    case 'buy': {
      const itemId = typeof raw.itemId === 'string' ? raw.itemId.trim().slice(0, 48) : '';
      return itemId ? { type, itemId } : null;
    }
    case 'sell': {
      const index = clampInt(raw.index, 0, 6, -1);
      return index >= 0 ? { type, index } : null;
    }
    case 'swapItem': {
      const from = clampInt(raw.from, 0, 6, -1);
      const to = clampInt(raw.to, 0, 6, -1);
      return from >= 0 && to >= 0 ? { type, from, to } : null;
    }
    case 'autoBuy':
    case 'autoBuyCons':
      return { type, enabled: !!raw.enabled };
    case 'setBuild':
      return { type, index: clampInt(raw.index, 0, 10, 0) };
    case 'emote': {
      const name = typeof raw.name === 'string' ? raw.name.trim().slice(0, 32) : '';
      if (!name) return null;
      const dur = Number.isFinite(Number(raw.dur)) ? Math.max(0.2, Math.min(10, Number(raw.dur))) : 2.4;
      return { type, name, dur: Math.round(dur * 100) / 100 };
    }
    default:
      return null;
  }
}

/**
 * 外部账号系统适配接口：
 * 1. 若配置了环境变量 ACCOUNT_API_URL（如 https://your-site.com/api/me），转发 Cookie / Authorization 获取昵称与头像
 * 2. 若反代（Nginx/Caddy/网关）透传了 x-user-id / x-user-name / x-user-avatar，直接读取
 * 3. 否则返回 authenticated: false，前端自动使用游客模式或页面注入的 window.__USER_PROFILE__
 */
async function resolveExternalProfile(req) {
  const hdrUid = req.headers['x-user-id'];
  const hdrName = req.headers['x-user-name'];
  const hdrAvatar = req.headers['x-user-avatar'];
  if (typeof hdrUid === 'string' && hdrUid.trim()) {
    let decodedName = typeof hdrName === 'string' ? hdrName : '';
    try {
      decodedName = decodeURIComponent(decodedName);
    } catch {}
    return {
      authenticated: true,
      uid: sanitizeText(hdrUid, 64, ''),
      name: sanitizeText(decodedName, 20, `玩家_${hdrUid.slice(-4)}`),
      avatar: sanitizeAvatar(typeof hdrAvatar === 'string' ? hdrAvatar : ''),
    };
  }

  const apiUrl = process.env.ACCOUNT_API_URL;
  if (apiUrl && /^https?:\/\//i.test(apiUrl)) {
    try {
      const headers = { accept: 'application/json' };
      if (req.headers.cookie) headers.cookie = req.headers.cookie;
      if (req.headers.authorization) headers.authorization = req.headers.authorization;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 2500);
      const res = await fetch(apiUrl, { headers, signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        const u = json?.user || json?.data || json;
        const uid = u?.uid ?? u?.id ?? u?.userId ?? u?.user_id;
        const name = u?.nickname ?? u?.name ?? u?.username ?? u?.displayName;
        const avatar = u?.avatar ?? u?.avatarUrl ?? u?.avatar_url ?? u?.headimgurl ?? '';
        if (uid !== undefined && uid !== null && String(uid).trim()) {
          return {
            authenticated: true,
            uid: sanitizeText(String(uid), 64, ''),
            name: sanitizeText(String(name || ''), 20, `玩家_${String(uid).slice(-4)}`),
            avatar: sanitizeAvatar(String(avatar || '')),
          };
        }
      }
    } catch {
      // 外部账号接口超时或不可用时静默降级为游客
    }
  }

  return { authenticated: false };
}

function makeDefaultSeats(preset, aiDiff) {
  const diff = VALID_DIFFS.has(aiDiff) ? aiDiff : 'normal';
  const mkAi = (heroId) => ({
    kind: 'ai',
    heroId,
    skin: null,
    difficulty: diff,
    peerId: null,
    clientId: null,
    ready: false,
  });
  const mkEmpty = (heroId) => ({
    kind: 'empty',
    heroId,
    skin: null,
    difficulty: diff,
    peerId: null,
    clientId: null,
    ready: false,
  });

  if (preset === '1v1') {
    return {
      blue: DEFAULT_BLUE_HEROES.map((h, i) => (i === 0 ? mkEmpty(h) : mkEmpty(h))),
      red: DEFAULT_RED_HEROES.map((h, i) => (i === 0 ? mkAi(h) : mkEmpty(h))),
    };
  }
  return {
    blue: DEFAULT_BLUE_HEROES.map((h) => mkAi(h)),
    red: DEFAULT_RED_HEROES.map((h) => mkAi(h)),
  };
}

export function attachMultiplayerServer(app, httpServer) {
  const rooms = new Map(); // code -> room
  const peers = new Map(); // peerId -> peer

  app.get('/api/mp/profile', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const profile = await resolveExternalProfile(req);
      res.json(profile);
    } catch {
      res.json({ authenticated: false });
    }
  });

  app.get('/api/mp/rooms', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ rooms: listPublicRooms() });
  });

  function listPublicRooms() {
    const out = [];
    for (const r of rooms.values()) {
      if (!r.isPublic) continue;
      let humans = 0;
      let blueCnt = 0;
      let redCnt = 0;
      for (const s of r.seats.blue) {
        if (s.kind !== 'empty') blueCnt++;
        if (s.kind === 'human') humans++;
      }
      for (const s of r.seats.red) {
        if (s.kind !== 'empty') redCnt++;
        if (s.kind === 'human') humans++;
      }
      const host = r.members.get(r.hostPeerId);
      out.push({
        code: r.code,
        title: r.title,
        status: r.status,
        hostName: host?.name || '房主',
        hostAvatar: host?.avatar || '',
        humans,
        members: r.members.size,
        blueCnt,
        redCnt,
        startGold: r.startGold,
        aiDiff: r.aiDiff,
        createdAt: r.createdAt,
      });
    }
    out.sort((a, b) => b.createdAt - a.createdAt);
    return out;
  }

  function send(ws, payload) {
    if (!ws || ws.readyState !== 1) return;
    try {
      ws.send(JSON.stringify(payload));
    } catch {}
  }

  function sendPeer(peer, payload) {
    if (peer?.ws) send(peer.ws, payload);
  }

  function broadcastRoom(room, payload, excludePeerId = null) {
    const raw = JSON.stringify(payload);
    for (const p of room.members.values()) {
      if (excludePeerId && p.peerId === excludePeerId) continue;
      if (p.ws && p.ws.readyState === 1) {
        try {
          p.ws.send(raw);
        } catch {}
      }
    }
  }

  function serializeRoom(room) {
    const members = [];
    for (const m of room.members.values()) {
      members.push({
        peerId: m.peerId,
        uid: m.uid,
        name: m.name,
        avatar: m.avatar,
        isGuest: m.isGuest,
        online: m.online,
        isHost: m.peerId === room.hostPeerId,
        ping: m.ping || 0,
      });
    }
    const mapSeat = (s) => {
      const m = s.peerId ? room.members.get(s.peerId) : null;
      return {
        kind: s.kind,
        heroId: s.heroId,
        skin: s.skin,
        difficulty: s.difficulty,
        peerId: s.peerId,
        ready: !!s.ready,
        playerName: m?.name || null,
        playerAvatar: m?.avatar || null,
        isGuest: m ? !!m.isGuest : false,
        online: m ? !!m.online : false,
      };
    };
    return {
      code: room.code,
      title: room.title,
      isPublic: room.isPublic,
      status: room.status,
      hostPeerId: room.hostPeerId,
      aiDiff: room.aiDiff,
      startGold: room.startGold,
      seats: {
        blue: room.seats.blue.map(mapSeat),
        red: room.seats.red.map(mapSeat),
      },
      members,
      chat: room.chat.slice(-MAX_CHAT_HISTORY),
    };
  }

  function pushRoomState(room) {
    broadcastRoom(room, { type: 'room:state', room: serializeRoom(room) });
  }

  function addSystemChat(room, text) {
    const msg = {
      id: genId(8),
      system: true,
      text,
      at: Date.now(),
    };
    room.chat.push(msg);
    if (room.chat.length > MAX_CHAT_HISTORY) room.chat.shift();
    broadcastRoom(room, { type: 'room:chat', msg });
  }

  function findPeerSeat(room, peerId) {
    for (const [teamIdx, list] of [
      [0, room.seats.blue],
      [1, room.seats.red],
    ]) {
      for (let idx = 0; idx < list.length; idx++) {
        if (list[idx].kind === 'human' && list[idx].peerId === peerId) {
          return { team: teamIdx, idx, seat: list[idx] };
        }
      }
    }
    return null;
  }

  function clearPeerSeat(room, peerId, fallbackKind = 'ai') {
    const found = findPeerSeat(room, peerId);
    if (!found) return;
    found.seat.kind = fallbackKind;
    found.seat.peerId = null;
    found.seat.clientId = null;
    found.seat.ready = false;
  }

  function autoSeatPeer(room, peer) {
    // 优先选人少的阵营中的空位或 AI 位置
    const countHumans = (list) => list.filter((s) => s.kind === 'human').length;
    const blueH = countHumans(room.seats.blue);
    const redH = countHumans(room.seats.red);
    const order = blueH <= redH ? [room.seats.blue, room.seats.red] : [room.seats.red, room.seats.blue];
    for (const preferKind of ['empty', 'ai']) {
      for (const list of order) {
        const seat = list.find((s) => s.kind === preferKind);
        if (seat) {
          seat.kind = 'human';
          seat.peerId = peer.peerId;
          seat.clientId = peer.clientId;
          seat.ready = false;
          return true;
        }
      }
    }
    return false;
  }

  function stopMatchTimers(room) {
    if (!room.match) return;
    if (room.match.loadTimer) {
      clearTimeout(room.match.loadTimer);
      room.match.loadTimer = null;
    }
    if (room.match.turnTimer) {
      clearTimeout(room.match.turnTimer);
      room.match.turnTimer = null;
    }
    for (const timer of room.match.disconnectTimers.values()) clearTimeout(timer);
    room.match.disconnectTimers.clear();
  }

  function destroyRoom(room) {
    stopMatchTimers(room);
    if (room.emptyTimer) {
      clearTimeout(room.emptyTimer);
      room.emptyTimer = null;
    }
    rooms.delete(room.code);
  }

  function scheduleEmptyCleanup(room) {
    const anyOnline = [...room.members.values()].some((m) => m.online);
    if (anyOnline) {
      if (room.emptyTimer) {
        clearTimeout(room.emptyTimer);
        room.emptyTimer = null;
      }
      return;
    }
    if (!room.emptyTimer) {
      room.emptyTimer = setTimeout(() => {
        const stillEmpty = ![...room.members.values()].some((m) => m.online);
        if (stillEmpty) destroyRoom(room);
      }, EMPTY_ROOM_TTL_MS);
    }
  }

  function transferHostIfNeeded(room) {
    const curHost = room.members.get(room.hostPeerId);
    if (curHost && curHost.online) return;
    const next = [...room.members.values()].find((m) => m.online);
    if (next) {
      room.hostPeerId = next.peerId;
      addSystemChat(room, `${next.name} 已成为新房主`);
    }
  }

  function leaveRoom(peer, reason = 'leave') {
    if (!peer.roomCode) return;
    const room = rooms.get(peer.roomCode);
    peer.roomCode = null;
    if (!room) return;

    if (room.status === 'playing' || room.status === 'loading') {
      // 对局中主动退出：如果还有其他在线玩家，则交给 AI 接管，允许断线重连
      const member = room.members.get(peer.peerId);
      if (member) {
        member.online = false;
        member.ws = null;
      }
      if (room.match && room.match.humanPeerIds.has(peer.peerId)) {
        room.match.pendingCmds.push([peer.peerId, { type: 'botTakeover', enabled: true }]);
        addSystemChat(room, `${peer.name} 离开了战场，AI 已接管其英雄`);
      }
      if (reason === 'leave') {
        // 主动点退出则从在线成员移除，但保留 seat.clientId 便于同房间重连或直接清掉
        if (room.match && !room.match.humanPeerIds.has(peer.peerId)) {
          room.members.delete(peer.peerId);
        }
      }
      const anyOnline = [...room.members.values()].some((m) => m.online);
      if (!anyOnline) {
        stopMatchTimers(room);
        room.match = null;
        room.status = 'lobby';
        destroyRoom(room);
      } else {
        transferHostIfNeeded(room);
        pushRoomState(room);
      }
      return;
    }

    // 大厅状态退出
    clearPeerSeat(room, peer.peerId, 'ai');
    room.members.delete(peer.peerId);
    if (room.members.size === 0) {
      destroyRoom(room);
      return;
    }
    transferHostIfNeeded(room);
    addSystemChat(room, `${peer.name} 离开了房间`);
    pushRoomState(room);
  }

  // autoBot=true 表示是被 12 秒超时强开的：这时还没上报加载完成的在线玩家
  // 会先由 AI 接管，等他加载完再交还控制（见 match:loaded）。
  function startLockstepLoop(room, autoBot = false) {
    const match = room.match;
    if (!match || match.started) return;
    match.started = true;
    if (match.loadTimer) {
      clearTimeout(match.loadTimer);
      match.loadTimer = null;
    }
    room.status = 'playing';
    if (autoBot) {
      for (const pid of match.humanPeerIds) {
        if (match.loadedPeers.has(pid)) continue;
        const m = room.members.get(pid);
        if (!m || !m.online) continue; // 掉线的人走 6 秒宽限期那套
        match.autoBotPeers.add(pid);
        match.pendingCmds.push([pid, { type: 'botTakeover', enabled: true }]);
        addSystemChat(room, `${m.name} 加载较慢，先由 AI 接管`);
      }
    }
    broadcastRoom(room, { type: 'match:begin', matchId: match.matchId });

    let nextDue = performance.now();
    const emitTurn = () => {
      if (!room.match || room.match !== match) return;
      const cmds = match.pendingCmds;
      match.pendingCmds = [];
      const turn = { t: match.turnIndex++, cmds };
      match.history.push(turn);
      broadcastRoom(room, { type: 'match:turn', t: turn.t, cmds: turn.cmds });
      if (match.turnIndex > MAX_MATCH_TURNS) {
        addSystemChat(room, '对局超过时长上限，已自动结束');
        finishMatch(room, null);
        return;
      }
      nextDue += TURN_MS;
      const now = performance.now();
      if (nextDue < now - TURN_MS * 3) nextDue = now;
      match.turnTimer = setTimeout(emitTurn, Math.max(1, Math.round(nextDue - now)));
    };

    // 立即推送第 0 帧，避免首帧等待
    emitTurn();
  }

  function finishMatch(room, winner) {
    if (!room.match) return;
    stopMatchTimers(room);
    const matchId = room.match.matchId;
    room.match = null;
    room.status = 'lobby';
    // 移除已掉线成员，保留在线成员并重置准备状态
    for (const [pid, m] of [...room.members.entries()]) {
      if (!m.online) {
        clearPeerSeat(room, pid, 'ai');
        room.members.delete(pid);
      }
    }
    for (const s of [...room.seats.blue, ...room.seats.red]) {
      s.ready = false;
    }
    if (room.members.size === 0) {
      destroyRoom(room);
      return;
    }
    transferHostIfNeeded(room);
    addSystemChat(room, winner === 0 ? '对局结束：蓝色方获胜！' : winner === 1 ? '对局结束：红色方获胜！' : '对局已结束');
    broadcastRoom(room, { type: 'match:ended', matchId, winner: winner ?? null });
    pushRoomState(room);
  }

  const wss = new WebSocketServer({ noServer: true, maxPayload: 128 * 1024, perMessageDeflate: false });

  httpServer.on('upgrade', (req, socket, head) => {
    try {
      const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
      if (url.pathname !== '/ws/mp') return;
      socket.setNoDelay?.(true);
      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit('connection', ws, req);
      });
    } catch {
      socket.destroy();
    }
  });

  const heartbeat = setInterval(() => {
    for (const ws of wss.clients) {
      if (ws.isAlive === false) {
        try {
          ws.terminate();
        } catch {}
        continue;
      }
      ws.isAlive = false;
      try {
        ws.ping();
      } catch {}
    }
  }, 25000);
  wss.on('close', () => clearInterval(heartbeat));

  wss.on('connection', (ws) => {
    ws.isAlive = true;
    ws.on('pong', () => {
      ws.isAlive = true;
    });

    const peer = {
      peerId: genId(10),
      clientId: genId(12),
      uid: '',
      name: `游客_${genId(4).toUpperCase()}`,
      avatar: '',
      isGuest: true,
      online: true,
      ping: 0,
      roomCode: null,
      ws,
      lastMsgAt: 0,
      msgCount: 0,
    };
    peers.set(peer.peerId, peer);

    ws.on('message', (rawBuf) => {
      const now = Date.now();
      if (now - peer.lastMsgAt > 1000) {
        peer.lastMsgAt = now;
        peer.msgCount = 0;
      }
      if (++peer.msgCount > 120) return; // 防刷包限流

      let msg;
      try {
        msg = JSON.parse(String(rawBuf));
      } catch {
        return;
      }
      if (!msg || typeof msg !== 'object') return;

      switch (msg.type) {
        case 'ping': {
          const t = Number(msg.t) || 0;
          if (Number.isFinite(Number(msg.rtt))) {
            peer.ping = clampInt(msg.rtt, 0, 9999, 0);
          }
          send(ws, { type: 'pong', t, serverTime: now });
          return;
        }

        case 'hello': {
          if (typeof msg.clientId === 'string' && /^[a-z0-9_-]{6,48}$/i.test(msg.clientId)) {
            peer.clientId = msg.clientId;
          }
          const uid = sanitizeText(msg.uid, 64, '');
          const isGuest = msg.isGuest !== false && !uid;
          peer.uid = uid;
          peer.isGuest = isGuest;
          peer.name = sanitizeText(msg.name, 20, peer.name);
          peer.avatar = sanitizeAvatar(msg.avatar);
          send(ws, {
            type: 'welcome',
            peerId: peer.peerId,
            profile: { uid: peer.uid, name: peer.name, avatar: peer.avatar, isGuest: peer.isGuest },
            rooms: listPublicRooms(),
          });
          return;
        }

        case 'profile:update': {
          if (typeof msg.name === 'string') {
            peer.name = sanitizeText(msg.name, 20, peer.name);
          }
          if (typeof msg.avatar === 'string') {
            peer.avatar = sanitizeAvatar(msg.avatar);
          }
          send(ws, {
            type: 'profile:ok',
            profile: { uid: peer.uid, name: peer.name, avatar: peer.avatar, isGuest: peer.isGuest },
          });
          if (peer.roomCode) {
            const room = rooms.get(peer.roomCode);
            if (room) pushRoomState(room);
          }
          return;
        }

        case 'rooms:list': {
          send(ws, { type: 'rooms:list', rooms: listPublicRooms() });
          return;
        }

        case 'room:create': {
          if (peer.roomCode) leaveRoom(peer, 'switch');
          if (rooms.size >= MAX_ROOMS) {
            send(ws, { type: 'error', message: '服务器房间数已达上限，请稍后再试' });
            return;
          }
          const code = genRoomCode(rooms);
          const preset = typeof msg.preset === 'string' ? msg.preset : '5v5';
          const aiDiff = VALID_DIFFS.has(msg.aiDiff) ? msg.aiDiff : 'normal';
          const startGold = clampInt(msg.startGold, 0, 999999, preset === 'rich' ? 99999 : 500);
          const title = sanitizeText(msg.title, 28, `${peer.name} 的房间`);
          const isPublic = msg.isPublic !== false;
          const seats = makeDefaultSeats(preset, aiDiff);
          seats.blue[0].kind = 'human';
          seats.blue[0].peerId = peer.peerId;
          seats.blue[0].clientId = peer.clientId;
          seats.blue[0].ready = true;

          const room = {
            code,
            title,
            isPublic,
            status: 'lobby',
            hostPeerId: peer.peerId,
            aiDiff,
            startGold,
            seats,
            members: new Map([[peer.peerId, peer]]),
            chat: [],
            match: null,
            emptyTimer: null,
            createdAt: Date.now(),
          };
          rooms.set(code, room);
          peer.roomCode = code;
          addSystemChat(room, `${peer.name} 创建了房间（房号 ${code}）`);
          pushRoomState(room);
          return;
        }

        case 'room:join': {
          const code = sanitizeText(msg.code, 12, '').toUpperCase();
          const room = rooms.get(code);
          if (!room) {
            send(ws, { type: 'error', roomNotFound: true, message: `未找到房号 ${code || '（空）'}，请核对后重试` });
            return;
          }
          if (peer.roomCode && peer.roomCode !== code) leaveRoom(peer, 'switch');

          // 若该房间正在对局中：优先尝试按 clientId 断线重连
          if (room.status === 'playing' || room.status === 'loading') {
            let reclaimedPeerId = null;
            for (const s of [...room.seats.blue, ...room.seats.red]) {
              if (s.kind === 'human' && s.clientId === peer.clientId) {
                reclaimedPeerId = s.peerId;
                break;
              }
            }
            if (reclaimedPeerId && room.match) {
              const oldMember = room.members.get(reclaimedPeerId);
              if (oldMember && oldMember !== peer) {
                // 把旧 peerId 的席位绑定回当前新 socket
                if (oldMember.ws && oldMember.ws.readyState === 1) {
                  try {
                    oldMember.ws.close(4001, 'reconnected elsewhere');
                  } catch {}
                }
                room.members.delete(reclaimedPeerId);
                peers.delete(peer.peerId);
                peer.peerId = reclaimedPeerId;
                peers.set(peer.peerId, peer);
              }
              peer.online = true;
              peer.roomCode = code;
              room.members.set(peer.peerId, peer);
              const timer = room.match.disconnectTimers.get(peer.peerId);
              if (timer) {
                clearTimeout(timer);
                room.match.disconnectTimers.delete(peer.peerId);
              }
              room.match.pendingCmds.push([peer.peerId, { type: 'botTakeover', enabled: false }]);
              scheduleEmptyCleanup(room);
              addSystemChat(room, `${peer.name} 已重连回到战场！`);
              send(ws, {
                type: 'match:rejoin',
                matchId: room.match.matchId,
                seed: room.match.seed,
                lineup: room.match.lineup,
                lockstepStep: LOCKSTEP_STEP,
                started: room.match.started,
                peerId: peer.peerId,
                turns: room.match.history,
              });
              pushRoomState(room);
              return;
            }

            // 否则作为实时观战者加入进行中的对局
            peer.roomCode = code;
            room.members.set(peer.peerId, peer);
            scheduleEmptyCleanup(room);
            addSystemChat(room, `${peer.name} 进入了实时观战`);
            send(ws, {
              type: 'match:rejoin',
              matchId: room.match.matchId,
              seed: room.match.seed,
              lineup: room.match.lineup,
              lockstepStep: LOCKSTEP_STEP,
              started: room.match.started,
              peerId: peer.peerId,
              turns: room.match.history,
            });
            pushRoomState(room);
            return;
          }

          // 大厅加入
          if (!room.members.has(peer.peerId)) {
            peer.roomCode = code;
            room.members.set(peer.peerId, peer);
            autoSeatPeer(room, peer);
            scheduleEmptyCleanup(room);
            addSystemChat(room, `${peer.name} 加入了房间`);
          }
          pushRoomState(room);
          return;
        }

        case 'room:leave': {
          leaveRoom(peer, 'leave');
          send(ws, { type: 'room:left', rooms: listPublicRooms() });
          return;
        }

        case 'room:sit': {
          const room = peer.roomCode ? rooms.get(peer.roomCode) : null;
          if (!room || room.status !== 'lobby') return;
          const team = Number(msg.team);
          if (team === -1) {
            clearPeerSeat(room, peer.peerId, 'ai');
            pushRoomState(room);
            return;
          }
          if (team !== 0 && team !== 1) return;
          const idx = clampInt(msg.idx, 0, 4, -1);
          if (idx < 0) return;
          const list = team === 0 ? room.seats.blue : room.seats.red;
          const target = list[idx];
          if (!target) return;
          if (target.kind === 'human' && target.peerId !== peer.peerId) {
            send(ws, { type: 'error', message: '该位置已有其他玩家' });
            return;
          }
          const prev = findPeerSeat(room, peer.peerId);
          const keepHero = prev ? prev.seat.heroId : target.heroId;
          const keepSkin = prev ? prev.seat.skin : null;
          if (prev) {
            prev.seat.kind = 'ai';
            prev.seat.peerId = null;
            prev.seat.clientId = null;
            prev.seat.ready = false;
          }
          target.kind = 'human';
          target.peerId = peer.peerId;
          target.clientId = peer.clientId;
          target.heroId = keepHero;
          target.skin = keepSkin;
          target.ready = peer.peerId === room.hostPeerId;
          pushRoomState(room);
          return;
        }

        case 'room:hero': {
          const room = peer.roomCode ? rooms.get(peer.roomCode) : null;
          if (!room || room.status !== 'lobby') return;
          const found = findPeerSeat(room, peer.peerId);
          if (!found) return;
          found.seat.heroId = sanitizeHeroId(msg.heroId, found.seat.heroId);
          if (msg.skin !== undefined) found.seat.skin = sanitizeSkin(msg.skin);
          pushRoomState(room);
          return;
        }

        case 'room:ready': {
          const room = peer.roomCode ? rooms.get(peer.roomCode) : null;
          if (!room || room.status !== 'lobby') return;
          const found = findPeerSeat(room, peer.peerId);
          if (!found) return;
          found.seat.ready = !!msg.ready;
          pushRoomState(room);
          return;
        }

        case 'room:seat_cfg': {
          const room = peer.roomCode ? rooms.get(peer.roomCode) : null;
          if (!room || room.status !== 'lobby' || room.hostPeerId !== peer.peerId) return;
          const team = Number(msg.team);
          const idx = clampInt(msg.idx, 0, 4, -1);
          if ((team !== 0 && team !== 1) || idx < 0) return;
          const seat = (team === 0 ? room.seats.blue : room.seats.red)[idx];
          if (!seat || seat.kind === 'human') return;
          if (msg.kind === 'ai' || msg.kind === 'empty') seat.kind = msg.kind;
          if (typeof msg.heroId === 'string') seat.heroId = sanitizeHeroId(msg.heroId, seat.heroId);
          if (typeof msg.difficulty === 'string' && VALID_DIFFS.has(msg.difficulty)) seat.difficulty = msg.difficulty;
          pushRoomState(room);
          return;
        }

        case 'room:settings': {
          const room = peer.roomCode ? rooms.get(peer.roomCode) : null;
          if (!room || room.status !== 'lobby' || room.hostPeerId !== peer.peerId) return;
          if (typeof msg.title === 'string') room.title = sanitizeText(msg.title, 28, room.title);
          if (typeof msg.isPublic === 'boolean') room.isPublic = msg.isPublic;
          if (typeof msg.aiDiff === 'string' && VALID_DIFFS.has(msg.aiDiff)) {
            room.aiDiff = msg.aiDiff;
            for (const s of [...room.seats.blue, ...room.seats.red]) {
              if (s.kind !== 'human') s.difficulty = msg.aiDiff;
            }
          }
          if (msg.startGold !== undefined) room.startGold = clampInt(msg.startGold, 0, 999999, room.startGold);
          pushRoomState(room);
          return;
        }

        case 'room:kick': {
          const room = peer.roomCode ? rooms.get(peer.roomCode) : null;
          if (!room || room.status !== 'lobby' || room.hostPeerId !== peer.peerId) return;
          const targetPeerId = typeof msg.peerId === 'string' ? msg.peerId : '';
          if (!targetPeerId || targetPeerId === peer.peerId) return;
          const target = room.members.get(targetPeerId);
          if (!target) return;
          clearPeerSeat(room, targetPeerId, 'ai');
          room.members.delete(targetPeerId);
          target.roomCode = null;
          sendPeer(target, { type: 'room:kicked', message: '你已被房主请出房间', rooms: listPublicRooms() });
          addSystemChat(room, `${target.name} 被房主移出了房间`);
          pushRoomState(room);
          return;
        }

        case 'room:chat': {
          const room = peer.roomCode ? rooms.get(peer.roomCode) : null;
          if (!room) return;
          const text = sanitizeText(msg.text, 140, '');
          if (!text) return;
          const chatMsg = {
            id: genId(8),
            peerId: peer.peerId,
            name: peer.name,
            avatar: peer.avatar,
            isGuest: peer.isGuest,
            text,
            at: Date.now(),
          };
          room.chat.push(chatMsg);
          if (room.chat.length > MAX_CHAT_HISTORY) room.chat.shift();
          broadcastRoom(room, { type: 'room:chat', msg: chatMsg });
          return;
        }

        case 'room:start': {
          const room = peer.roomCode ? rooms.get(peer.roomCode) : null;
          if (!room || room.status !== 'lobby' || room.hostPeerId !== peer.peerId) return;

          const buildTeamSlots = (list) => {
            const out = [];
            for (const s of list) {
              if (s.kind === 'empty') continue;
              const member = s.peerId ? room.members.get(s.peerId) : null;
              const isHuman = s.kind === 'human' && !!member;
              out.push({
                heroId: s.heroId,
                skin: s.skin ?? null,
                isPlayer: isHuman,
                difficulty: VALID_DIFFS.has(s.difficulty) ? s.difficulty : room.aiDiff,
                startGold: room.startGold,
                bannedItems: [],
                peerId: isHuman ? member.peerId : null,
                playerName: isHuman ? member.name : null,
                playerAvatar: isHuman ? member.avatar : null,
              });
            }
            return out;
          };

          const blueSlots = buildTeamSlots(room.seats.blue);
          const redSlots = buildTeamSlots(room.seats.red);
          if (blueSlots.length + redSlots.length < 1) {
            send(ws, { type: 'error', message: '至少需要 1 名参战英雄才能开局' });
            return;
          }

          // 若有其他已入座玩家未准备且未强开，可提示；房主二次点或开启 force 直接开
          const unready = [...room.seats.blue, ...room.seats.red].filter(
            (s) => s.kind === 'human' && s.peerId !== room.hostPeerId && !s.ready,
          );
          if (unready.length > 0 && !msg.force) {
            send(ws, { type: 'error', message: `还有 ${unready.length} 位玩家未准备（再次点击可强制开局）`, needForce: true });
            return;
          }

          const seed = crypto.randomBytes(4).readUInt32BE(0) >>> 0;
          const matchId = genId(10);
          const humanPeerIds = new Set();
          for (const sl of [...blueSlots, ...redSlots]) {
            if (sl.peerId) humanPeerIds.add(sl.peerId);
          }

          const lineup = {
            blueSlots,
            redSlots,
            difficulty: room.aiDiff,
            bpEnabled: false,
            multiplayer: true,
          };

          room.status = 'loading';
          room.match = {
            matchId,
            seed,
            lineup,
            humanPeerIds,
            loadedPeers: new Set(),
            autoBotPeers: new Set(),
            started: false,
            turnIndex: 0,
            pendingCmds: [],
            history: [],
            loadTimer: null,
            turnTimer: null,
            disconnectTimers: new Map(),
          };

          room.match.loadTimer = setTimeout(() => startLockstepLoop(room, true), LOAD_TIMEOUT_MS);
          addSystemChat(room, '房主开启了联机对局，正在同步加载…');
          pushRoomState(room);
          broadcastRoom(room, {
            type: 'match:start',
            matchId,
            seed,
            lineup,
            lockstepStep: LOCKSTEP_STEP,
          });
          return;
        }

        case 'match:loaded': {
          const room = peer.roomCode ? rooms.get(peer.roomCode) : null;
          if (!room || !room.match) return;
          if (msg.matchId && msg.matchId !== room.match.matchId) return;
          room.match.loadedPeers.add(peer.peerId);
          // 超时强开时被 AI 接管的，加载完立刻把操作权交还
          if (room.match.autoBotPeers.delete(peer.peerId)) {
            room.match.pendingCmds.push([peer.peerId, { type: 'botTakeover', enabled: false }]);
            addSystemChat(room, `${peer.name} 加载完成，已交还操作权`);
          }
          const onlinePeers = [...room.members.values()].filter((m) => m.online);
          const loadedCount = onlinePeers.filter((m) => room.match.loadedPeers.has(m.peerId)).length;
          broadcastRoom(room, {
            type: 'match:load_progress',
            loaded: loadedCount,
            total: onlinePeers.length,
          });
          if (loadedCount >= onlinePeers.length) {
            startLockstepLoop(room);
          }
          return;
        }

        case 'match:cmd': {
          const room = peer.roomCode ? rooms.get(peer.roomCode) : null;
          if (!room || !room.match || !room.match.humanPeerIds.has(peer.peerId)) return;
          const clean = sanitizeCommand(msg.cmd);
          if (!clean) return;
          // 严格绑定当前 socket 的 peerId；同帧重复 move 指令直接覆盖，减少冗余包体
          const q = room.match.pendingCmds;
          if (clean.type === 'move') {
            for (let i = q.length - 1; i >= 0; i--) {
              if (q[i][0] === peer.peerId && q[i][1]?.type === 'move') {
                q[i][1] = clean;
                return;
              }
            }
          }
          q.push([peer.peerId, clean]);
          return;
        }

        case 'match:quit': {
          const room = peer.roomCode ? rooms.get(peer.roomCode) : null;
          if (!room || !room.match) return;
          if (msg.matchId && msg.matchId !== room.match.matchId) return;
          if (room.match.humanPeerIds.has(peer.peerId)) {
            room.match.pendingCmds.push([peer.peerId, { type: 'botTakeover', enabled: true }]);
            addSystemChat(room, `${peer.name} 退出了当前对局，AI 已接管其英雄`);
          }
          return;
        }

        case 'match:over': {
          const room = peer.roomCode ? rooms.get(peer.roomCode) : null;
          if (!room || !room.match) return;
          if (msg.matchId && msg.matchId !== room.match.matchId) return;
          const winner = msg.winner === 0 || msg.winner === 1 ? msg.winner : null;
          finishMatch(room, winner);
          return;
        }
      }
    });

    ws.on('close', () => {
      peer.online = false;
      peer.ws = null;
      const code = peer.roomCode;
      if (code) {
        const room = rooms.get(code);
        if (room) {
          if (room.status === 'playing' || room.status === 'loading') {
            addSystemChat(room, `${peer.name} 断开了连接（6 秒后由 AI 临时接管，随时可重连）`);
            if (room.match && room.match.humanPeerIds.has(peer.peerId)) {
              const t = setTimeout(() => {
                if (!room.match || peer.online) return;
                room.match.pendingCmds.push([peer.peerId, { type: 'botTakeover', enabled: true }]);
                addSystemChat(room, `AI 已临时接管 ${peer.name} 的英雄`);
              }, DISCONNECT_BOT_GRACE_MS);
              room.match.disconnectTimers.set(peer.peerId, t);
            }
            transferHostIfNeeded(room);
            pushRoomState(room);
            scheduleEmptyCleanup(room);
          } else {
            leaveRoom(peer, 'disconnect');
          }
        }
      }
      peers.delete(peer.peerId);
    });
  });

  return { wss, rooms };
}
