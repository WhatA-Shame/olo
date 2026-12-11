// 58-multiplayer.js — 联机大厅、联机房间、外部账号/游客适配与 WebSocket 帧同步客户端
import { Se, kr, z0 } from './02-data.js';
import { Jn, T0, Zn, po, z } from './32-ui.js';
import { Ar, Ml, Vt, Zh } from './34-ui-2.js';

const MP_GUEST_KEY = "starfall.mp.guest.v1";

// ── 牛蘑网（whatashame.cn）站点账号 ─────────────────────────────
// 游戏和主站同源，主站把 JWT 放在 localStorage['token']，直接读就能免二次登录。
// 注意这两个路径必须是**绝对**的：它们是主站后端的接口，不是游戏自己的 api/。
const SITE_TOKEN_KEY = "token";
const SITE_PROFILE_API = "/api/user/profile";
const SITE_LOGIN_URL = "/login";
const MP_LOGIN_PROMPT_KEY = "starfall.mp.loginPrompted.v1";

function normalizeAvatarUrl(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  if (/^(https?:)?\/\//i.test(s) || s.startsWith("data:") || s.startsWith("blob:")) return s;
  return s.startsWith("/") ? s : "/" + s.replace(/^\.?\//, "");
}

// 读主站登录态并取昵称/头像；没登录或 token 失效一律返回 null（不抛错）。
async function fetchSiteAccount() {
  let token = "";
  try {
    token = localStorage.getItem(SITE_TOKEN_KEY) || "";
  } catch {}
  if (!token) return null;
  try {
    const res = await fetch(SITE_PROFILE_API, {
      headers: { Authorization: "Bearer " + token },
      credentials: "include",
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = await res.json();
    const u = data && data.user;
    if (!data || !data.success || !u || u.id == null) return null;
    const uid = String(u.id);
    return {
      uid,
      // 主站用户表里 display_name 是昵称、username 是登录名，优先用昵称
      name: String(u.nickname || u.display_name || u.username || `玩家_${uid.slice(-4)}`).slice(0, 20),
      avatar: normalizeAvatarUrl(u.avatar_url),
    };
  } catch {
    return null;
  }
}

function goSiteLogin() {
  // 主站 Login.vue 只接受以单个 / 开头的站内路径（会拒绝 // 和绝对 URL），
  // 所以这里传 pathname 而不是 location.href，登录完才能回到游戏。
  const back = location.pathname + location.search + location.hash;
  location.href = SITE_LOGIN_URL + "?redirect=" + encodeURIComponent(back);
}


const MP_DIFFS = [
  { id: "novice", label: "新手" },
  { id: "easy", label: "简单" },
  { id: "normal", label: "普通" },
  { id: "hard", label: "困难" },
];

const MP_GOLD_PRESETS = [
  { val: 500, label: "标准 500" },
  { val: 3000, label: "3000" },
  { val: 99999, label: "满经济" },
];

const MP_ROLE_FILTERS = [
  { id: "all", label: "全部" },
  { id: "tank", label: "坦克" },
  { id: "fighter", label: "战士" },
  { id: "mage", label: "法师" },
  { id: "marksman", label: "射手" },
  { id: "assassin", label: "刺客" },
  { id: "support", label: "辅助" },
];

const MP_CSS = Jn(`
.sf-mp {
  display: flex; flex-direction: column; width: 100%; height: 100%; min-height: 0;
  padding: max(12u, var(--sf-safe-t)) max(20u, var(--sf-safe-r)) max(12u, var(--sf-safe-b)) max(20u, var(--sf-safe-l));
  gap: 10u; box-sizing: border-box; color: #161d36;
}
.sf-mp__head {
  flex: none; display: flex; align-items: center; gap: 10u; min-height: 48u;
  padding: 6u 14u; border-radius: 12u;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(244, 246, 253, 0.94));
  box-shadow: inset 0 1px 0 #ffffff, 0 0 0 1px rgba(30, 44, 96, 0.14), 0 4u 14u rgba(28, 36, 78, 0.1);
}
.sf-mp__title {
  margin: 0; font-size: var(--sf-fs-xl); font-weight: 900; letter-spacing: 0.12em; white-space: nowrap;
}
.sf-mp__code-badge {
  display: inline-flex; align-items: center; gap: 6u; height: 30u; padding: 0 12u; border-radius: 8u;
  background: #ede9fe; border: 1.5px solid rgba(109, 40, 217, 0.45);
  color: #4c1d95; font-size: var(--sf-fs-sm); font-weight: 900; letter-spacing: 0.12em;
}
.sf-mp__spacer { flex: 1 1 auto; }
.sf-mp__profile {
  display: inline-flex; align-items: center; gap: 8u; padding: 4u 10u 4u 5u; border-radius: 10u;
  background: #f3f6fd; border: 1px solid rgba(30, 44, 96, 0.16);
}
.sf-mp__ava {
  width: 30u; height: 30u; border-radius: 50%; flex: none; overflow: hidden;
  display: grid; place-items: center; font-size: var(--sf-fs-xs); font-weight: 900; color: #ffffff;
  background: linear-gradient(135deg, #6d28d9, #2563eb); border: 1.5px solid #ffffff;
  box-shadow: 0 2u 6u rgba(28, 36, 78, 0.18);
}
.sf-mp__ava img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sf-mp__ava--sm { width: 24u; height: 24u; font-size: max(10px, 10.5u); }
.sf-mp__pname { font-size: var(--sf-fs-xs); font-weight: 800; color: #161d36; max-width: 110u; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sf-mp__ptag {
  padding: 1u 6u; border-radius: 5u; font-size: max(9.5px, 10u); font-weight: 800;
  background: #dbeafe; color: #1d4ed8;
}
.sf-mp__ptag.is-auth { background: #d1fae5; color: #047857; }
.sf-mp__ping {
  font-size: var(--sf-fs-xs); font-weight: 800; padding: 3u 9u; border-radius: 8u;
  background: #ecfdf5; border: 1px solid rgba(5, 150, 105, 0.3); color: #047857; white-space: nowrap;
}
.sf-mp__ping.is-warn { background: #fffbeb; border-color: rgba(217, 119, 6, 0.4); color: #b45309; }
.sf-mp__ping.is-off { background: #fef2f2; border-color: rgba(220, 38, 38, 0.35); color: #b91c1c; }

.sf-mp__chip {
  height: 30u; padding: 0 12u; border-radius: 8u; border: 1px solid rgba(30, 44, 96, 0.2);
  background: linear-gradient(180deg, #ffffff, #eef2fb); color: #1e2a4d; font: inherit; font-size: var(--sf-fs-xs);
  font-weight: 800; cursor: pointer; white-space: nowrap;
  box-shadow: inset 0 1px 0 #ffffff, 0 2u 0 #cbd5ec;
  transition: background 0.12s, color 0.12s, border-color 0.12s, transform 0.08s;
}
.sf-mp__chip:hover { color: #5b21b6; border-color: rgba(109, 40, 217, 0.45); background: linear-gradient(180deg, #ffffff, #efeaff); }
.sf-mp__chip:active { transform: translateY(1u); }
.sf-mp__chip.is-on {
  color: #ffffff; background: linear-gradient(180deg, #8b5cf6, #6d28d9);
  border-color: #5b21b6; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 2u 0 #4c1d95;
}
.sf-mp__chip--blue { background: linear-gradient(180deg, #eff6ff, #dbeafe); border-color: rgba(37, 99, 235, 0.4); color: #1d4ed8; }
.sf-mp__chip--green { background: linear-gradient(180deg, #ecfdf5, #d1fae5); border-color: rgba(5, 150, 105, 0.42); color: #047857; }
.sf-mp__chip--red { background: linear-gradient(180deg, #fef2f2, #fee2e2); border-color: rgba(220, 38, 38, 0.4); color: #b91c1c; }

.sf-mp__toast {
  position: fixed; top: max(18u, var(--sf-safe-t)); left: 50%; transform: translateX(-50%);
  z-index: 95; padding: 8u 18u; border-radius: 10u; font-size: var(--sf-fs-sm); font-weight: 800;
  background: #1e2448; color: #ffffff; box-shadow: 0 8u 24u rgba(18, 24, 52, 0.32);
  pointer-events: none; transition: opacity 0.2s;
}
.sf-mp__toast.is-err { background: #dc2626; }

/* ── Hall 布局 ── */
.sf-mp__hall {
  flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: minmax(300u, 390u) minmax(0, 1fr); gap: 12u;
}
.sf-mp__card {
  display: flex; flex-direction: column; min-height: 0; border-radius: 14u; overflow: hidden;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(244, 247, 254, 0.95));
  border: 1.5px solid rgba(30, 44, 96, 0.16);
  box-shadow: inset 0 1px 0 #ffffff, 0 6u 20u rgba(28, 36, 78, 0.1);
}
.sf-mp__card-head {
  flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8u;
  padding: 10u 14u; border-bottom: 1px solid rgba(30, 44, 96, 0.12); background: #f7f9fe;
}
.sf-mp__card-title { font-size: var(--sf-fs-md); font-weight: 900; color: #1b2452; letter-spacing: 0.06em; }
.sf-mp__card-body {
  flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 14u; display: flex; flex-direction: column; gap: 12u;
}
.sf-mp__field { display: flex; flex-direction: column; gap: 5u; }
.sf-mp__label { font-size: var(--sf-fs-xs); font-weight: 800; color: #3b4a74; }
.sf-mp__input {
  height: 36u; padding: 0 12u; border-radius: 9u; border: 1.5px solid rgba(30, 44, 96, 0.22);
  background: #ffffff; color: #161d36; font: inherit; font-size: var(--sf-fs-sm); font-weight: 700;
  outline: none; box-sizing: border-box;
}
.sf-mp__input:focus { border-color: #6d28d9; box-shadow: 0 0 0 2px rgba(109, 40, 217, 0.22); }
.sf-mp__row { display: flex; align-items: center; gap: 8u; flex-wrap: wrap; }
.sf-mp__divider { height: 1px; background: rgba(30, 44, 96, 0.12); margin: 2u 0; }
.sf-mp__hint { font-size: max(11px, 11.5u); color: #4b5a82; line-height: 1.55; margin: 0; }

.sf-mp__rlist { display: flex; flex-direction: column; gap: 8u; }
.sf-mp__ritem {
  display: flex; align-items: center; gap: 10u; padding: 10u 12u; border-radius: 11u;
  background: #ffffff; border: 1.5px solid rgba(30, 44, 96, 0.14);
  box-shadow: 0 2u 8u rgba(28, 36, 78, 0.06);
}
.sf-mp__ritem:hover { border-color: rgba(109, 40, 217, 0.42); background: #faf8ff; }
.sf-mp__rinfo { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2u; }
.sf-mp__rname { font-size: var(--sf-fs-sm); font-weight: 900; color: #161d36; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sf-mp__rmeta { font-size: var(--sf-fs-xs); font-weight: 700; color: #4b5a82; display: flex; align-items: center; gap: 8u; flex-wrap: wrap; }
.sf-mp__rstat { padding: 1u 7u; border-radius: 5u; font-size: max(10px, 10.5u); font-weight: 800; background: #d1fae5; color: #047857; }
.sf-mp__rstat.is-play { background: #fef3c7; color: #b45309; }
.sf-mp__empty {
  padding: 28u 16u; text-align: center; border-radius: 11u;
  border: 1.5px dashed rgba(30, 44, 96, 0.22); background: rgba(255, 255, 255, 0.65);
  color: #4b5a82; font-size: var(--sf-fs-sm); font-weight: 700;
}

/* ── Room 布局 ── */
.sf-mp__bar {
  flex: none; display: flex; align-items: center; gap: 12u; flex-wrap: wrap;
  padding: 8u 14u; border-radius: 12u;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(242, 245, 253, 0.95));
  box-shadow: inset 0 1px 0 #ffffff, 0 0 0 1px rgba(30, 44, 96, 0.14), 0 4u 14u rgba(28, 36, 78, 0.08);
}
.sf-mp__room-grid {
  flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(240u, 300u); gap: 10u;
}
.sf-mp__team {
  display: flex; flex-direction: column; min-height: 0; border-radius: 14u; overflow: hidden;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.95), rgba(244, 247, 254, 0.94));
  box-shadow: inset 0 1px 0 #ffffff, 0 6u 20u rgba(28, 36, 78, 0.1);
}
.sf-mp__team--blue { border: 1.5px solid rgba(37, 99, 235, 0.36); }
.sf-mp__team--red { border: 1.5px solid rgba(220, 38, 38, 0.36); }
.sf-mp__team-hd {
  flex: none; display: flex; align-items: center; justify-content: space-between; padding: 9u 12u;
  border-bottom: 1px solid rgba(30, 44, 96, 0.12);
}
.sf-mp__team--blue .sf-mp__team-hd { background: linear-gradient(90deg, rgba(37, 99, 235, 0.14), rgba(255, 255, 255, 0.7)); }
.sf-mp__team--red .sf-mp__team-hd { background: linear-gradient(90deg, rgba(220, 38, 38, 0.14), rgba(255, 255, 255, 0.7)); }
.sf-mp__team-name { font-size: var(--sf-fs-md); font-weight: 900; letter-spacing: 0.08em; }
.sf-mp__team--blue .sf-mp__team-name { color: #1d4ed8; }
.sf-mp__team--red .sf-mp__team-name { color: #b91c1c; }
.sf-mp__slots {
  flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 8u; display: flex; flex-direction: column; gap: 7u;
}
.sf-mp__seat {
  display: flex; align-items: center; gap: 8u; padding: 7u 9u; border-radius: 10u;
  background: #ffffff; border: 1.5px solid rgba(30, 44, 96, 0.14);
  box-shadow: 0 2u 6u rgba(28, 36, 78, 0.06);
}
.sf-mp__seat.is-human { border-color: rgba(109, 40, 217, 0.38); background: linear-gradient(90deg, #faf7ff, #ffffff); }
.sf-mp__seat.is-me { border-color: #059669; background: linear-gradient(90deg, #ecfdf5, #ffffff); box-shadow: 0 0 0 1px rgba(5, 150, 105, 0.25); }
.sf-mp__seat.is-empty { background: rgba(241, 245, 253, 0.72); border-style: dashed; border-color: rgba(30, 44, 96, 0.22); }

.sf-mp__hero-btn {
  flex: none; width: 42u; height: 42u; padding: 0; border-radius: 9u;
  border: 1.5px solid rgba(30, 44, 96, 0.22); background: #eef1fa; overflow: hidden;
  cursor: pointer; position: relative;
}
.sf-mp__hero-btn:disabled { cursor: default; opacity: 0.92; }
.sf-mp__hero-btn:not(:disabled):hover { border-color: #6d28d9; transform: scale(1.04); }
.sf-mp__hero-btn img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sf-mp__seat-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2u; }
.sf-mp__seat-top { display: flex; align-items: center; gap: 5u; min-width: 0; }
.sf-mp__seat-name { font-size: var(--sf-fs-sm); font-weight: 900; color: #161d36; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sf-mp__seat-sub { font-size: max(10.5px, 11u); font-weight: 700; color: #4b5a82; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sf-mp__badge {
  flex: none; padding: 1u 6u; border-radius: 4u; font-size: max(9.5px, 10u); font-weight: 900;
}
.sf-mp__badge--host { background: #fef3c7; color: #b45309; border: 1px solid rgba(217, 119, 6, 0.35); }
.sf-mp__badge--me { background: #059669; color: #ffffff; }
.sf-mp__badge--ready { background: #d1fae5; color: #047857; }
.sf-mp__badge--ai { background: #e6ebf8; color: #3b4a74; }
.sf-mp__seat-acts { flex: none; display: flex; align-items: center; gap: 5u; }
.sf-mp__mini {
  height: 26u; padding: 0 8u; border-radius: 6u; border: 1px solid rgba(30, 44, 96, 0.22);
  background: #ffffff; color: #1e2a4d; font: inherit; font-size: max(10.5px, 11u); font-weight: 800; cursor: pointer;
}
.sf-mp__mini:hover { border-color: #6d28d9; color: #5b21b6; background: #f5f0ff; }
.sf-mp__mini--del { color: #b91c1c; border-color: rgba(220, 38, 38, 0.32); background: #fef2f2; }
.sf-mp__mini--del:hover { background: #dc2626; color: #ffffff; }
.sf-mp__sel {
  height: 26u; padding: 0 6u; border-radius: 6u; border: 1px solid rgba(30, 44, 96, 0.24);
  background: #ffffff; color: #161d36; font: inherit; font-size: max(10.5px, 11u); font-weight: 800; cursor: pointer;
}

/* ── 聊天与观战边栏 ── */
.sf-mp__side {
  display: flex; flex-direction: column; min-height: 0; gap: 8u;
}
.sf-mp__specs {
  flex: none; padding: 9u 11u; border-radius: 12u;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(244, 247, 254, 0.95));
  border: 1.5px solid rgba(30, 44, 96, 0.14);
}
.sf-mp__specs-hd { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6u; font-size: var(--sf-fs-xs); font-weight: 900; color: #2d3859; }
.sf-mp__specs-list { display: flex; align-items: center; gap: 6u; flex-wrap: wrap; }
.sf-mp__spec-pill {
  display: inline-flex; align-items: center; gap: 5u; padding: 2u 8u 2u 3u; border-radius: 99u;
  background: #eef2fb; border: 1px solid rgba(30, 44, 96, 0.14); font-size: max(10.5px, 11u); font-weight: 800; color: #1e2a4d;
}
.sf-mp__chat {
  flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; border-radius: 12u; overflow: hidden;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(244, 247, 254, 0.95));
  border: 1.5px solid rgba(30, 44, 96, 0.14);
}
.sf-mp__chat-log {
  flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 10u; display: flex; flex-direction: column; gap: 6u;
}
.sf-mp__msg { font-size: var(--sf-fs-xs); line-height: 1.45; color: #1e2a4d; word-break: break-word; }
.sf-mp__msg.is-sys { color: #5b21b6; font-weight: 700; font-size: max(10.5px, 11u); background: #f5f0ff; padding: 3u 8u; border-radius: 6u; }
.sf-mp__msg b { color: #161d36; font-weight: 900; margin-right: 4u; }
.sf-mp__chat-form {
  flex: none; display: flex; gap: 6u; padding: 8u; border-top: 1px solid rgba(30, 44, 96, 0.12); background: #f7f9fe;
}
.sf-mp__chat-form input {
  flex: 1 1 auto; min-width: 0; height: 32u; padding: 0 10u; border-radius: 8u;
  border: 1px solid rgba(30, 44, 96, 0.22); background: #ffffff; color: #161d36; font: inherit; font-size: var(--sf-fs-xs);
}

.sf-mp__foot {
  flex: none; display: flex; align-items: center; justify-content: space-between; gap: 12u;
  padding: 9u 14u; border-radius: 12u;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(244, 246, 253, 0.94));
  box-shadow: inset 0 1px 0 #ffffff, 0 0 0 1px rgba(30, 44, 96, 0.14), 0 4u 14u rgba(28, 36, 78, 0.1);
}
.sf-mp__summary { font-size: var(--sf-fs-sm); font-weight: 700; color: #2d3859; }
.sf-mp__summary b { color: #5b21b6; font-weight: 900; }

/* ── 弹窗（选英雄 / 改名头像） ── */
.sf-mp-modal {
  position: fixed; inset: 0; z-index: 90; display: grid; place-items: center; padding: 16u;
  background: rgba(20, 26, 56, 0.48); backdrop-filter: blur(4px);
}
.sf-mp-modal__box {
  width: min(820u, 94vw); max-height: 86vh; display: flex; flex-direction: column;
  border-radius: 14u; overflow: hidden;
  background: linear-gradient(180deg, #ffffff, #f3f5fc); color: #161d36;
  box-shadow: 0 20u 50u rgba(22, 29, 54, 0.3), 0 0 0 1px rgba(30, 44, 96, 0.16);
}
.sf-mp-modal__box--sm { width: min(440u, 92vw); }
.sf-mp-modal__hd {
  flex: none; display: flex; align-items: center; gap: 8u; flex-wrap: wrap;
  padding: 12u 16u; border-bottom: 1px solid rgba(30, 44, 96, 0.12); background: #f7f9fe;
}
.sf-mp-modal__title { margin: 0; font-size: var(--sf-fs-lg); font-weight: 900; color: #1b2452; margin-right: auto; }
.sf-mp-modal__body {
  flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 14u;
}
.sf-mp-modal__grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(92u, 1fr)); gap: 8u;
}
.sf-mp-hcard {
  display: flex; flex-direction: column; align-items: center; gap: 4u; padding: 8u 6u; border-radius: 10u;
  border: 1.5px solid rgba(30, 44, 96, 0.15); background: #ffffff; color: #161d36;
  font: inherit; cursor: pointer; box-shadow: 0 2u 6u rgba(28, 36, 78, 0.06);
}
.sf-mp-hcard:hover { border-color: #6d28d9; background: #f5f0ff; transform: translateY(-1px); }
.sf-mp-hcard.is-sel { border-color: #6d28d9; box-shadow: 0 0 0 2px rgba(109, 40, 217, 0.35); background: #ede9fe; }
.sf-mp-hcard img { width: 52u; height: 52u; border-radius: 9u; object-fit: cover; }
.sf-mp-hcard__name { font-size: var(--sf-fs-xs); font-weight: 900; color: #161d36; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sf-mp-hcard__role { font-size: max(10px, 10.5u); font-weight: 700; color: #4b5a82; }

@media (max-width: 960px) {
  .sf-mp__hall { grid-template-columns: 1fr; }
  .sf-mp__room-grid { grid-template-columns: 1fr 1fr; }
  .sf-mp__side { grid-column: 1 / -1; max-height: 220u; }
}
@media (max-width: 680px) {
  .sf-mp__room-grid { grid-template-columns: 1fr; }
  /* 顶栏：窄屏允许换行，账号胶囊整块落到第二行右对齐，绝不甩出屏幕 */
  .sf-mp__head { flex-wrap: wrap; row-gap: 5u; gap: 6u; padding: 6u 10u; }
  .sf-mp__title { font-size: max(14px, 18u); letter-spacing: 0.04em; }
  .sf-mp__spacer { display: none; }
  .sf-mp__profile { margin-left: auto; min-width: 0; }
  .sf-mp__pname { max-width: 76u; }
}
`);

function randGuestCode() {
  const s = Math.random().toString(36).slice(2, 6).toUpperCase();
  return s.padEnd(4, "X");
}

function getOrCreateGuestStore() {
  try {
    const raw = localStorage.getItem(MP_GUEST_KEY);
    if (raw) {
      const obj = JSON.parse(raw);
      if (obj && typeof obj.clientId === "string" && obj.clientId.length >= 6) {
        return {
          clientId: obj.clientId,
          name: typeof obj.name === "string" && obj.name.trim() ? obj.name.trim() : `游客_${randGuestCode()}`,
          avatar: typeof obj.avatar === "string" ? obj.avatar.trim() : "",
        };
      }
    }
  } catch {}
  const fresh = {
    clientId: `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    name: `游客_${randGuestCode()}`,
    avatar: "",
  };
  try {
    localStorage.setItem(MP_GUEST_KEY, JSON.stringify(fresh));
  } catch {}
  return fresh;
}

function saveGuestStore(patch) {
  const cur = getOrCreateGuestStore();
  const next = { ...cur, ...patch };
  try {
    localStorage.setItem(MP_GUEST_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

async function resolveUserProfile() {
  const guest = getOrCreateGuestStore();
  // 1. 宿主页面直接注入的用户信息（如 window.__USER_PROFILE__ 或 window.getUserProfile()）
  try {
    let injected = typeof window !== "undefined" ? window.__USER_PROFILE__ : null;
    if (!injected && typeof window !== "undefined" && typeof window.getUserProfile === "function") {
      injected = await window.getUserProfile();
    }
    if (injected && typeof injected === "object" && (injected.uid || injected.id || injected.name || injected.nickname)) {
      const uid = String(injected.uid ?? injected.id ?? "");
      return {
        clientId: uid ? `u_${uid}` : guest.clientId,
        uid,
        name: String(injected.nickname || injected.name || injected.username || guest.name).slice(0, 20),
        avatar: String(injected.avatar || injected.avatarUrl || ""),
        isGuest: !uid,
      };
    }
  } catch {}

  // 2. 牛蘑网站点账号（同源 localStorage.token + /api/user/profile）
  //    优先级高于 URL 参数：真登录了就用真身份，别被分享链接里的 uid 顶掉。
  try {
    const site = await fetchSiteAccount();
    if (site && site.uid) {
      return {
        clientId: `u_${site.uid}`,
        uid: site.uid,
        name: site.name,
        avatar: site.avatar,
        isGuest: false,
        fromSite: true,
      };
    }
  } catch {}

  // 3. URL 参数（方便外部门户 iframe / 跳转直传 ?uid=&name=&avatar=）
  try {
    const sp = new URLSearchParams(location.search);
    const qUid = sp.get("uid");
    const qName = sp.get("name");
    const qAvatar = sp.get("avatar");
    if (qUid || qName) {
      return {
        clientId: qUid ? `u_${qUid}` : guest.clientId,
        uid: qUid || "",
        name: (qName || `玩家_${(qUid || "").slice(-4)}`).slice(0, 20),
        avatar: qAvatar || "",
        isGuest: !qUid,
      };
    }
  } catch {}

  // 4. 服务端账号接口 /api/mp/profile（转发 Cookie / Authorization 到 ACCOUNT_API_URL 或反代头）
  try {
    const res = await fetch("api/mp/profile", { credentials: "include", cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && data.authenticated && data.uid) {
        return {
          clientId: `u_${data.uid}`,
          uid: String(data.uid),
          name: String(data.name || `玩家_${String(data.uid).slice(-4)}`).slice(0, 20),
          avatar: String(data.avatar || ""),
          isGuest: false,
        };
      }
    }
  } catch {}

  // 5. 游客降级
  return {
    clientId: guest.clientId,
    uid: "",
    name: guest.name,
    avatar: guest.avatar,
    isGuest: true,
  };
}

function makeAvatarEl(name, avatarUrl, small = false) {
  const wrap = z("div", `sf-mp__ava${small ? " sf-mp__ava--sm" : ""}`);
  const initial = (name || "游").trim().slice(0, 1).toUpperCase();
  if (avatarUrl) {
    const img = document.createElement("img");
    img.src = avatarUrl;
    img.alt = name || "";
    img.referrerPolicy = "no-referrer";
    img.onerror = () => {
      img.remove();
      wrap.textContent = initial;
    };
    wrap.appendChild(img);
  } else {
    wrap.textContent = initial;
  }
  return wrap;
}

class MpSessionClient {
  ws = null;
  status = "disconnected"; // disconnected | connecting | connected
  peerId = null;
  profile = null;
  rooms = [];
  room = null;
  pingMs = 0;
  listeners = new Set();
  matchTurnListeners = new Set();
  activeMatch = null;
  reconnectTimer = 0;
  pingTimer = 0;
  lastMoveSentAt = 0;
  lastMoveKey = "";
  pendingRoomJoin = null;

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(ev) {
    for (const fn of this.listeners) {
      try {
        fn(ev);
      } catch (err) {
        console.error(err);
      }
    }
  }

  async ensureConnected() {
    if (!this.profile) {
      this.profile = await resolveUserProfile();
      this.emit({ type: "profile" });
    }
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
    this.connect();
  }

  connect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = 0;
    }
    this.status = "connecting";
    this.emit({ type: "status" });

    // 相对路径：产物挂在 /ec/games/olo/ 这类子路径下时也能落到同一个服务端。
    const wsUrl = (() => {
      const u = new URL('ws/mp', location.href);
      u.protocol = u.protocol === 'https:' ? 'wss:' : 'ws:';
      return u.toString();
    })();
    let ws;
    try {
      ws = new WebSocket(wsUrl);
    } catch {
      this.scheduleReconnect();
      return;
    }
    this.ws = ws;

    ws.onopen = () => {
      if (this.ws !== ws) return;
      this.status = "connected";
      this.emit({ type: "status" });
      this.send({
        type: "hello",
        clientId: this.profile.clientId,
        uid: this.profile.uid,
        name: this.profile.name,
        avatar: this.profile.avatar,
        isGuest: this.profile.isGuest,
      });
      if (this.pingTimer) clearInterval(this.pingTimer);
      this.pingTimer = window.setInterval(() => {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
          this.send({ type: "ping", t: performance.now(), rtt: this.pingMs });
        }
      }, 2500);
      this.send({ type: "ping", t: performance.now(), rtt: this.pingMs });
    };

    ws.onmessage = (ev) => {
      let msg;
      try {
        msg = JSON.parse(ev.data);
      } catch {
        return;
      }
      if (!msg || typeof msg !== "object") return;
      this.handleMessage(msg);
    };

    ws.onclose = () => {
      if (this.ws !== ws) return;
      this.ws = null;
      this.status = "disconnected";
      if (this.pingTimer) {
        clearInterval(this.pingTimer);
        this.pingTimer = 0;
      }
      this.emit({ type: "status" });
      this.scheduleReconnect();
    };

    ws.onerror = () => {};
  }

  scheduleReconnect() {
    if (this.reconnectTimer) return;
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = 0;
      if (this.listeners.size > 0 || this.activeMatch || this.room) {
        this.connect();
      }
    }, 1800);
  }

  send(payload) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    try {
      this.ws.send(JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  }

  updateGuestProfile(name, avatar) {
    const cleanName = (name || "").trim().slice(0, 20) || this.profile.name;
    const cleanAvatar = (avatar || "").trim().slice(0, 512);
    saveGuestStore({ name: cleanName, avatar: cleanAvatar });
    this.profile = { ...this.profile, name: cleanName, avatar: cleanAvatar };
    this.send({ type: "profile:update", name: cleanName, avatar: cleanAvatar });
    this.emit({ type: "profile" });
  }

  handleMessage(msg) {
    switch (msg.type) {
      case "pong": {
        const dt = performance.now() - Number(msg.t || 0);
        if (Number.isFinite(dt) && dt >= 0 && dt < 10000) {
          this.pingMs = Math.round(dt);
          this.emit({ type: "ping" });
        }
        return;
      }
      case "welcome": {
        this.peerId = msg.peerId;
        if (Array.isArray(msg.rooms)) this.rooms = msg.rooms;
        this.emit({ type: "welcome" });
        const rejoinCode = this.pendingRoomJoin || this.room?.code;
        if (rejoinCode) {
          this.pendingRoomJoin = null;
          this.send({ type: "room:join", code: rejoinCode });
        }
        return;
      }
      case "rooms:list": {
        this.rooms = Array.isArray(msg.rooms) ? msg.rooms : [];
        this.emit({ type: "rooms" });
        return;
      }
      case "room:state": {
        this.room = msg.room || null;
        this.emit({ type: "room" });
        return;
      }
      case "room:chat": {
        if (this.room && msg.msg) {
          this.room.chat = [...(this.room.chat || []), msg.msg].slice(-60);
          this.emit({ type: "chat", msg: msg.msg });
        }
        return;
      }
      case "room:left":
      case "room:kicked": {
        this.room = null;
        if (Array.isArray(msg.rooms)) this.rooms = msg.rooms;
        if (msg.message) this.emit({ type: "toast", text: msg.message, isErr: msg.type === "room:kicked" });
        this.emit({ type: "room" });
        return;
      }
      case "error": {
        if (msg.roomNotFound && this.room) {
          this.room = null;
          this.send({ type: "rooms:list" });
          this.emit({ type: "room" });
        }
        this.emit({ type: "error", message: msg.message || "操作失败", needForce: !!msg.needForce });
        return;
      }
      case "match:start":
      case "match:rejoin": {
        if (msg.peerId) this.peerId = msg.peerId;
        const adapter = this.createMatchAdapter(msg);
        this.activeMatch = adapter;
        this.emit({ type: "match:launch", msg, adapter });
        return;
      }
      case "match:load_progress": {
        if (this.activeMatch) {
          this.activeMatch._onProgress?.(msg.loaded || 0, msg.total || 1);
        }
        return;
      }
      case "match:begin": {
        if (this.activeMatch && (!msg.matchId || msg.matchId === this.activeMatch.matchId)) {
          this.activeMatch._markStarted();
        }
        return;
      }
      case "match:turn": {
        if (this.activeMatch) {
          this.activeMatch._pushTurn(msg);
        }
        return;
      }
      case "match:ended": {
        if (this.activeMatch) {
          this.activeMatch._markStarted();
        }
        return;
      }
    }
  }

  createMatchAdapter(startMsg) {
    const client = this;
    const matchId = startMsg.matchId;
    const seed = startMsg.seed >>> 0;
    const lockstepStep = startMsg.lockstepStep || 1;
    const initialTurns = Array.isArray(startMsg.turns) ? startMsg.turns.slice() : [];
    const bufferedTurns = [];
    const turnSubs = new Set();
    let started = !!startMsg.started;
    let readyResolver = null;
    let overSent = false;
    let quitSent = false;

    const adapter = {
      matchId,
      seed,
      lockstepStep,
      initialTurns,
      _onProgress: null,
      _markStarted() {
        started = true;
        if (readyResolver) {
          const r = readyResolver;
          readyResolver = null;
          r();
        }
      },
      _pushTurn(turn) {
        if (turnSubs.size === 0) {
          bufferedTurns.push(turn);
          return;
        }
        for (const fn of turnSubs) fn(turn);
      },
      onTurn(fn) {
        turnSubs.add(fn);
        if (bufferedTurns.length > 0) {
          const copy = bufferedTurns.splice(0, bufferedTurns.length);
          for (const t of copy) fn(t);
        }
        return () => turnSubs.delete(fn);
      },
      sendCmd(cmd) {
        if (!cmd || typeof cmd !== "object") return;
        // 移动指令轻量化去重（~33Hz），技能/普攻/购买等指令零延迟立刻发送
        if (cmd.type === "move") {
          const x = Math.round((cmd.dir?.x || 0) * 20) / 20;
          const y = Math.round((cmd.dir?.y || 0) * 20) / 20;
          const key = `${x},${y}`;
          const now = performance.now();
          if (key === client.lastMoveKey && now - client.lastMoveSentAt < 180) return;
          if (x !== 0 || y !== 0) {
            if (now - client.lastMoveSentAt < 30 && client.lastMoveKey !== "0,0") return;
          }
          client.lastMoveKey = key;
          client.lastMoveSentAt = now;
        }
        client.send({ type: "match:cmd", cmd });
      },
      waitReady(onProgress) {
        adapter._onProgress = onProgress || null;
        client.send({ type: "match:loaded", matchId });
        if (started) return Promise.resolve();
        return new Promise((resolve) => {
          readyResolver = resolve;
          // 兜底防永久卡加载
          window.setTimeout(() => {
            if (readyResolver) {
              const r = readyResolver;
              readyResolver = null;
              r();
            }
          }, 13500);
        });
      },
      notifyQuit() {
        if (quitSent || overSent) return;
        quitSent = true;
        client.send({ type: "match:quit", matchId });
      },
      notifyOver(winner) {
        if (overSent) return;
        overSent = true;
        client.send({ type: "match:over", matchId, winner });
      },
      getPing() {
        return client.status === "connected" ? client.pingMs : -1;
      },
      detachMatch() {
        turnSubs.clear();
        adapter._onProgress = null;
        if (client.activeMatch === adapter) client.activeMatch = null;
      },
    };
    return adapter;
  }
}

const mpClient = new MpSessionClient();

function openHeroPickerModal(root, host, currentHeroId, titleText, onPick) {
  let roleFilter = "all";
  const grid = z("div", "sf-mp-modal__grid");
  const filterBtns = {};

  function renderGrid() {
    grid.replaceChildren();
    for (const hid of kr) {
      const def = Se[hid];
      if (!def) continue;
      if (roleFilter !== "all" && def.role !== roleFilter) continue;
      const card = z(
        "button",
        `sf-mp-hcard${hid === currentHeroId ? " is-sel" : ""}`,
        Zh(host, hid),
        z("span", "sf-mp-hcard__name", z0(def)),
        z("span", "sf-mp-hcard__role", Ml[def.role] || def.role),
      );
      card.type = "button";
      card.addEventListener("click", () => {
        host.audio.ui("select");
        close();
        onPick(hid);
      });
      grid.appendChild(card);
    }
  }

  const filterRow = z(
    "div",
    "sf-mp__row",
    ...MP_ROLE_FILTERS.map((rf) => {
      const b = z("button", `sf-mp__chip${rf.id === "all" ? " is-on" : ""}`, rf.label);
      b.type = "button";
      b.addEventListener("click", () => {
        roleFilter = rf.id;
        for (const [k, btn] of Object.entries(filterBtns)) btn.classList.toggle("is-on", k === roleFilter);
        renderGrid();
      });
      filterBtns[rf.id] = b;
      return b;
    }),
  );

  const closeBtn = po({ label: "关闭", size: "sm", onClick: close });
  const modal = z(
    "div",
    "sf-mp-modal",
    z(
      "div",
      "sf-mp-modal__box",
      z("div", "sf-mp-modal__hd", z("h3", "sf-mp-modal__title", titleText), filterRow, closeBtn),
      z("div", "sf-mp-modal__body sf-scroll", grid),
    ),
  );
  modal.addEventListener("click", (ev) => {
    if (ev.target === modal) close();
  });
  function close() {
    modal.remove();
  }
  renderGrid();
  root.appendChild(modal);
}

function openProfileModal(root, host, profile, onSave) {
  const nameIn = document.createElement("input");
  nameIn.className = "sf-mp__input";
  nameIn.maxLength = 20;
  nameIn.placeholder = "输入你的游戏昵称";
  nameIn.value = profile?.name || "";

  const avaIn = document.createElement("input");
  avaIn.className = "sf-mp__input";
  avaIn.maxLength = 512;
  avaIn.placeholder = "可选：头像图片网址（https://...，留空则显示首字头像）";
  avaIn.value = profile?.avatar || "";

  const close = () => modal.remove();
  const saveBtn = po({
    label: "保存资料",
    variant: "primary",
    size: "sm",
    onClick: () => {
      host.audio.ui("confirm");
      onSave(nameIn.value, avaIn.value);
      close();
    },
  });
  const cancelBtn = po({ label: "取消", size: "sm", onClick: close });

  const modal = z(
    "div",
    "sf-mp-modal",
    z(
      "div",
      "sf-mp-modal__box sf-mp-modal__box--sm",
      z("div", "sf-mp-modal__hd", z("h3", "sf-mp-modal__title", "编辑玩家资料"), cancelBtn),
      z(
        "div",
        "sf-mp-modal__body",
        z(
          "div",
          "sf-mp__card-body",
          z("div", "sf-mp__field", z("span", "sf-mp__label", "昵称"), nameIn),
          z("div", "sf-mp__field", z("span", "sf-mp__label", "头像地址（可选）"), avaIn),
          z(
            "p",
            "sf-mp__hint",
            "已登录账号将自动同步昵称与头像；游客可在此自定义。",
          ),
          z("div", "sf-mp__row", saveBtn),
        ),
      ),
    ),
  );
  modal.addEventListener("click", (ev) => {
    if (ev.target === modal) close();
  });
  root.appendChild(modal);
  nameIn.focus();
}

// 未登录牛蘑网时的询问弹窗：去登录 / 游客进入
function openLoginPrompt(root, host, onGuest) {
  const close = (guest) => {
    modal.remove();
    if (guest) onGuest();
  };
  const loginBtn = po({
    label: "去登录",
    variant: "primary",
    size: "sm",
    onClick: () => {
      host.audio.ui("confirm");
      close(false);
      goSiteLogin();
    },
  });
  const guestBtn = po({
    label: "游客进入",
    size: "sm",
    onClick: () => {
      host.audio.ui("click");
      close(true);
    },
  });

  const modal = z(
    "div",
    "sf-mp-modal",
    z(
      "div",
      "sf-mp-modal__box sf-mp-modal__box--sm",
      z("div", "sf-mp-modal__hd", z("h3", "sf-mp-modal__title", "牛蘑网账号")),
      z(
        "div",
        "sf-mp-modal__body",
        z(
          "div",
          "sf-mp__card-body",
          z(
            "p",
            "sf-mp__hint",
            "检测到你还未登录牛蘑网。登录后会自动使用你的昵称和头像，房间里的其他人也能认出你。",
          ),
          z("p", "sf-mp__hint", "选择「游客进入」也能正常联机，只是昵称随机生成。"),
          z("div", "sf-mp__row", loginBtn, guestBtn),
        ),
      ),
    ),
  );
  modal.addEventListener("click", (ev) => {
    if (ev.target === modal) close(true);
  });
  root.appendChild(modal);
}

function createMultiplayerScreen({ host, root, onBack, onLaunchMatch }) {
  Zn("sf-mp-style", MP_CSS);

  let disposed = false;
  let frozen = false;
  let toastTimer = 0;
  let forceStartArmed = false;

  // Hall creation form state
  let createPreset = "5v5";
  let createDiff = "normal";
  let createPublic = true;
  let createTitle = "";
  let joinCodeDraft = "";

  const container = z("div", "sf-screen sf-mp");
  const toastEl = z("div", "sf-mp__toast");
  toastEl.style.display = "none";

  function showToast(text, isErr = false) {
    if (disposed) return;
    toastEl.textContent = text;
    toastEl.classList.toggle("is-err", !!isErr);
    toastEl.style.display = "";
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.style.display = "none";
    }, 2800);
  }

  function clearInviteParam() {
    try {
      const u = new URL(location.href);
      if (u.searchParams.has("room")) {
        u.searchParams.delete("room");
        history.replaceState(null, "", u.toString());
      }
    } catch {}
  }

  function makePingBadge() {
    const cls =
      mpClient.status !== "connected"
        ? "sf-mp__ping is-off"
        : mpClient.pingMs > 120
          ? "sf-mp__ping is-warn"
          : "sf-mp__ping";
    const text =
      mpClient.status === "connected"
        ? `在线 · ${mpClient.pingMs || 1}ms`
        : mpClient.status === "connecting"
          ? "连接服务器中…"
          : "已断开 · 重连中";
    return z("span", cls, text);
  }

  function makeProfileChip() {
    const p = mpClient.profile || { name: "游客", avatar: "", isGuest: true };
    const tagText = p.isGuest ? "游客" : p.fromSite ? "牛蘑网" : "已登录";
    const actions = [];
    if (p.isGuest) {
      const loginBtn = z("button", "sf-mp__mini", "登录");
      loginBtn.type = "button";
      loginBtn.addEventListener("click", () => {
        host.audio.ui("click");
        goSiteLogin();
      });
      const editBtn = z("button", "sf-mp__mini", "改名");
      editBtn.type = "button";
      editBtn.addEventListener("click", () => {
        host.audio.ui("click");
        openProfileModal(root, host, p, (newName, newAvatar) => {
          mpClient.updateGuestProfile(newName, newAvatar);
          showToast("资料已更新");
        });
      });
      actions.push(editBtn, loginBtn);
    } else {
      // 账号身份由牛蘑网决定，昵称头像跟着主站走，不给本地改
      const refreshBtn = z("button", "sf-mp__mini", "同步");
      refreshBtn.type = "button";
      refreshBtn.addEventListener("click", async () => {
        host.audio.ui("click");
        mpClient.profile = await resolveUserProfile();
        mpClient.emit({ type: "profile" });
        render();
        showToast(mpClient.profile.isGuest ? "账号已失效，当前为游客" : "已同步牛蘑网资料");
      });
      actions.push(refreshBtn);
    }
    return z(
      "div",
      "sf-mp__profile",
      makeAvatarEl(p.name, p.avatar, false),
      z("span", "sf-mp__pname", p.name),
      z("span", `sf-mp__ptag${p.isGuest ? "" : " is-auth"}`, tagText),
      ...actions,
    );
  }

  function renderHall() {
    const backBtn = po({
      label: "返回",
      icon: Vt("back"),
      size: "sm",
      onClick: () => {
        clearInviteParam();
        onBack();
      },
    });

    const titleInput = document.createElement("input");
    titleInput.className = "sf-mp__input";
    titleInput.maxLength = 28;
    titleInput.placeholder = `${mpClient.profile?.name || "我"} 的房间`;
    titleInput.value = createTitle;
    titleInput.addEventListener("input", () => {
      createTitle = titleInput.value;
    });

    const presetRow = z(
      "div",
      "sf-mp__row",
      ...[
        { id: "5v5", label: "5v5 补AI" },
        { id: "1v1", label: "1v1 单挑" },
        { id: "rich", label: "满经济乱斗" },
      ].map((pr) => {
        const b = z("button", `sf-mp__chip${createPreset === pr.id ? " is-on" : ""}`, pr.label);
        b.type = "button";
        b.addEventListener("click", () => {
          host.audio.ui("click");
          createPreset = pr.id;
          render();
        });
        return b;
      }),
    );

    const diffRow = z(
      "div",
      "sf-mp__row",
      ...MP_DIFFS.map((df) => {
        const b = z("button", `sf-mp__chip${createDiff === df.id ? " is-on" : ""}`, df.label);
        b.type = "button";
        b.addEventListener("click", () => {
          host.audio.ui("click");
          createDiff = df.id;
          render();
        });
        return b;
      }),
    );

    const pubToggle = z("button", `sf-mp__chip${createPublic ? " is-on" : ""}`, createPublic ? "公开房间（大厅可见）" : "私密房间（仅房号可进）");
    pubToggle.type = "button";
    pubToggle.addEventListener("click", () => {
      host.audio.ui("click");
      createPublic = !createPublic;
      render();
    });

    const createBtn = po({
      label: "创建联机房间",
      variant: "primary",
      size: "md",
      onClick: () => {
        if (mpClient.status !== "connected") {
          showToast("正在连接联机服务器，请稍候…", true);
          mpClient.ensureConnected();
          return;
        }
        mpClient.send({
          type: "room:create",
          title: createTitle.trim() || `${mpClient.profile?.name || "我"} 的房间`,
          preset: createPreset,
          aiDiff: createDiff,
          startGold: createPreset === "rich" ? 99999 : 500,
          isPublic: createPublic,
        });
      },
    });

    const codeInput = document.createElement("input");
    codeInput.className = "sf-mp__input";
    codeInput.style.flex = "1 1 120px";
    codeInput.style.textTransform = "uppercase";
    codeInput.style.letterSpacing = "0.14em";
    codeInput.maxLength = 8;
    codeInput.placeholder = "输入 6 位房号";
    codeInput.value = joinCodeDraft;
    codeInput.addEventListener("input", () => {
      joinCodeDraft = codeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
      codeInput.value = joinCodeDraft;
    });
    const doJoinByCode = () => {
      const code = joinCodeDraft.trim().toUpperCase();
      if (!code) {
        showToast("请先输入房号", true);
        return;
      }
      if (mpClient.status !== "connected") {
        mpClient.pendingRoomJoin = code;
        mpClient.ensureConnected();
        showToast("正在连接服务器…");
        return;
      }
      mpClient.send({ type: "room:join", code });
    };
    codeInput.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") doJoinByCode();
    });
    const joinBtn = po({ label: "加入房间", size: "sm", onClick: doJoinByCode });

    const refreshBtn = z("button", "sf-mp__chip", "刷新列表");
    refreshBtn.type = "button";
    refreshBtn.addEventListener("click", () => {
      host.audio.ui("click");
      mpClient.send({ type: "rooms:list" });
    });

    const roomListEl = z("div", "sf-mp__rlist");
    if (!mpClient.rooms.length) {
      roomListEl.appendChild(
        z("div", "sf-mp__empty", "暂无公开房间，可在左侧创建房间并分享邀请链接。"),
      );
    } else {
      for (const r of mpClient.rooms) {
        const joinRowBtn = po({
          label: r.status === "lobby" ? "加入" : "观战",
          variant: r.status === "lobby" ? "primary" : "ghost",
          size: "sm",
          onClick: () => {
            mpClient.send({ type: "room:join", code: r.code });
          },
        });
        roomListEl.appendChild(
          z(
            "div",
            "sf-mp__ritem",
            makeAvatarEl(r.hostName, r.hostAvatar, false),
            z(
              "div",
              "sf-mp__rinfo",
              z("div", "sf-mp__rname", r.title),
              z(
                "div",
                "sf-mp__rmeta",
                z("span", null, `房号 #${r.code}`),
                z("span", null, `房主 ${r.hostName}`),
                z("span", null, `${r.blueCnt}v${r.redCnt} · 真人 ${r.humans}`),
                z("span", `sf-mp__rstat${r.status !== "lobby" ? " is-play" : ""}`, r.status === "lobby" ? "等待中" : "对局中"),
              ),
            ),
            joinRowBtn,
          ),
        );
      }
    }

    container.replaceChildren(
      z(
        "header",
        "sf-mp__head",
        backBtn,
        z("h2", "sf-mp__title sf-metal", "联机大厅"),
        z("div", "sf-mp__spacer"),
        makePingBadge(),
        makeProfileChip(),
      ),
      z(
        "div",
        "sf-mp__hall",
        z(
          "section",
          "sf-mp__card",
          z("div", "sf-mp__card-head", z("span", "sf-mp__card-title", "创建或加入房间")),
          z(
            "div",
            "sf-mp__card-body sf-scroll",
            z("div", "sf-mp__field", z("span", "sf-mp__label", "房间名称"), titleInput),
            z("div", "sf-mp__field", z("span", "sf-mp__label", "快速模式"), presetRow),
            z("div", "sf-mp__field", z("span", "sf-mp__label", "默认 AI 难度"), diffRow),
            z("div", "sf-mp__row", pubToggle),
            z("div", "sf-mp__row", createBtn),
            z("div", "sf-mp__divider"),
            z("div", "sf-mp__field", z("span", "sf-mp__label", "输入房号快速加入"), z("div", "sf-mp__row", codeInput, joinBtn)),
            z(
              "p",
              "sf-mp__hint",
              "支持多人联机、AI 补位、实时观战与断线重连（掉线 6 秒后由 AI 临时接管）。",
            ),
          ),
        ),
        z(
          "section",
          "sf-mp__card",
          z("div", "sf-mp__card-head", z("span", "sf-mp__card-title", `公开房间 (${mpClient.rooms.length})`), refreshBtn),
          z("div", "sf-mp__card-body sf-scroll", roomListEl),
        ),
      ),
    );
  }

  function renderRoom() {
    const room = mpClient.room;
    if (!room) {
      renderHall();
      return;
    }
    const isHost = room.hostPeerId === mpClient.peerId;
    const mySeatInfo = (() => {
      for (const [tm, arr] of [
        [0, room.seats.blue],
        [1, room.seats.red],
      ]) {
        for (let i = 0; i < arr.length; i++) {
          if (arr[i].kind === "human" && arr[i].peerId === mpClient.peerId) return { team: tm, idx: i, seat: arr[i] };
        }
      }
      return null;
    })();

    const leaveBtn = po({
      label: "离开房间",
      icon: Vt("back"),
      size: "sm",
      onClick: () => {
        clearInviteParam();
        mpClient.send({ type: "room:leave" });
      },
    });

    const copyBtn = z("button", "sf-mp__chip sf-mp__chip--blue", "复制邀请链接");
    copyBtn.type = "button";
    copyBtn.addEventListener("click", async () => {
      host.audio.ui("click");
      const inviteUrl = `${location.origin}${location.pathname}?room=${room.code}`;
      try {
        await navigator.clipboard.writeText(inviteUrl);
        showToast(`已复制邀请链接（房号 ${room.code}）`);
      } catch {
        showToast(`房号：${room.code}（请手动分享链接 ?room=${room.code}）`);
      }
    });

    // 控制条：AI 难度、开局经济、公开开关、观战切换
    const diffCtrl = z(
      "div",
      "sf-mp__row",
      z("span", "sf-mp__label", "AI难度"),
      ...MP_DIFFS.map((df) => {
        const b = z("button", `sf-mp__chip${room.aiDiff === df.id ? " is-on" : ""}`, df.label);
        b.type = "button";
        b.disabled = !isHost;
        b.addEventListener("click", () => {
          if (!isHost) return;
          host.audio.ui("click");
          mpClient.send({ type: "room:settings", aiDiff: df.id });
        });
        return b;
      }),
    );

    const goldCtrl = z(
      "div",
      "sf-mp__row",
      z("span", "sf-mp__label", "开局经济"),
      ...MP_GOLD_PRESETS.map((gp) => {
        const b = z("button", `sf-mp__chip${room.startGold === gp.val ? " is-on" : ""}`, gp.label);
        b.type = "button";
        b.disabled = !isHost;
        b.addEventListener("click", () => {
          if (!isHost) return;
          host.audio.ui("click");
          mpClient.send({ type: "room:settings", startGold: gp.val });
        });
        return b;
      }),
    );

    const pubBtn = z("button", `sf-mp__chip${room.isPublic ? " is-on" : ""}`, room.isPublic ? "公开" : "私密");
    pubBtn.type = "button";
    pubBtn.disabled = !isHost;
    pubBtn.addEventListener("click", () => {
      if (!isHost) return;
      host.audio.ui("click");
      mpClient.send({ type: "room:settings", isPublic: !room.isPublic });
    });

    const specToggleBtn = z(
      "button",
      `sf-mp__chip${!mySeatInfo ? " is-on" : ""}`,
      mySeatInfo ? "切到观战席" : "当前正在观战（点击空位可入座）",
    );
    specToggleBtn.type = "button";
    specToggleBtn.addEventListener("click", () => {
      if (!mySeatInfo) return;
      host.audio.ui("click");
      mpClient.send({ type: "room:sit", team: -1 });
    });

    function buildTeamColumn(teamIdx, seats) {
      const isBlue = teamIdx === 0;
      const activeCnt = seats.filter((s) => s.kind !== "empty").length;
      const slotsEl = z("div", "sf-mp__slots sf-scroll");

      seats.forEach((seat, idx) => {
        const isMe = seat.kind === "human" && seat.peerId === mpClient.peerId;
        const isSeatHost = seat.kind === "human" && seat.peerId === room.hostPeerId;
        const safeHeroId = seat.heroId && seat.heroId in Se ? seat.heroId : kr[0];
        const heroDef = Se[safeHeroId];

        if (seat.kind === "empty") {
          const sitBtn = z("button", "sf-mp__mini", "坐下");
          sitBtn.type = "button";
          sitBtn.addEventListener("click", () => {
            host.audio.ui("select");
            mpClient.send({ type: "room:sit", team: teamIdx, idx });
          });
          const acts = [sitBtn];
          if (isHost) {
            const addAiBtn = z("button", "sf-mp__mini", "+AI");
            addAiBtn.type = "button";
            addAiBtn.addEventListener("click", () => {
              host.audio.ui("click");
              mpClient.send({ type: "room:seat_cfg", team: teamIdx, idx, kind: "ai" });
            });
            acts.push(addAiBtn);
          }
          slotsEl.appendChild(
            z(
              "div",
              "sf-mp__seat is-empty",
              z("div", "sf-mp__seat-main", z("span", "sf-mp__seat-sub", `${idx + 1} 号位 · 空位（不生成英雄）`)),
              z("div", "sf-mp__seat-acts", ...acts),
            ),
          );
          return;
        }

        const canPickHero = isMe || (isHost && seat.kind === "ai");
        const heroBtn = z("button", "sf-mp__hero-btn", Zh(host, safeHeroId));
        heroBtn.type = "button";
        heroBtn.disabled = !canPickHero;
        heroBtn.title = canPickHero ? "点击更换英雄" : z0(heroDef);
        if (canPickHero) {
          heroBtn.addEventListener("click", () => {
            host.audio.ui("click");
            openHeroPickerModal(
              root,
              host,
              safeHeroId,
              isMe ? "选择你的出战英雄" : `为 ${isBlue ? "蓝色方" : "红色方"} AI 选择英雄`,
              (hid) => {
                if (isMe) mpClient.send({ type: "room:hero", heroId: hid });
                else mpClient.send({ type: "room:seat_cfg", team: teamIdx, idx, heroId: hid });
              },
            );
          });
        }

        const badges = [];
        if (seat.kind === "human") {
          if (isSeatHost) badges.push(z("span", "sf-mp__badge sf-mp__badge--host", "房主"));
          if (isMe) badges.push(z("span", "sf-mp__badge sf-mp__badge--me", "我"));
          if (seat.ready || isSeatHost) badges.push(z("span", "sf-mp__badge sf-mp__badge--ready", "已准备"));
        } else {
          badges.push(z("span", "sf-mp__badge sf-mp__badge--ai", "AI 补位"));
        }

        const acts = [];
        if (seat.kind === "human") {
          if (isMe) {
            const pickTxtBtn = z("button", "sf-mp__mini", "换英雄");
            pickTxtBtn.type = "button";
            pickTxtBtn.addEventListener("click", () => heroBtn.click());
            acts.push(pickTxtBtn);
          } else if (isHost) {
            const kickBtn = z("button", "sf-mp__mini sf-mp__mini--del", "踢出");
            kickBtn.type = "button";
            kickBtn.addEventListener("click", () => {
              host.audio.ui("click");
              mpClient.send({ type: "room:kick", peerId: seat.peerId });
            });
            acts.push(kickBtn);
          }
        } else {
          const sitBtn = z("button", "sf-mp__mini", "坐下");
          sitBtn.type = "button";
          sitBtn.addEventListener("click", () => {
            host.audio.ui("select");
            mpClient.send({ type: "room:sit", team: teamIdx, idx });
          });
          acts.push(sitBtn);
          if (isHost) {
            const diffSel = document.createElement("select");
            diffSel.className = "sf-mp__sel";
            for (const d of MP_DIFFS) {
              const opt = document.createElement("option");
              opt.value = d.id;
              opt.textContent = d.label;
              opt.selected = d.id === seat.difficulty;
              diffSel.appendChild(opt);
            }
            diffSel.addEventListener("change", () => {
              mpClient.send({ type: "room:seat_cfg", team: teamIdx, idx, difficulty: diffSel.value });
            });
            const closeBtn = z("button", "sf-mp__mini sf-mp__mini--del", "关闭");
            closeBtn.type = "button";
            closeBtn.title = "关闭此位置（支持 1v1 / 2v2 等）";
            closeBtn.addEventListener("click", () => {
              host.audio.ui("click");
              mpClient.send({ type: "room:seat_cfg", team: teamIdx, idx, kind: "empty" });
            });
            acts.push(diffSel, closeBtn);
          }
        }

        const seatRow = z(
          "div",
          `sf-mp__seat${seat.kind === "human" ? " is-human" : ""}${isMe ? " is-me" : ""}`,
          seat.kind === "human" ? makeAvatarEl(seat.playerName, seat.playerAvatar, true) : null,
          heroBtn,
          z(
            "div",
            "sf-mp__seat-main",
            z("div", "sf-mp__seat-top", z("span", "sf-mp__seat-name", seat.kind === "human" ? seat.playerName : z0(heroDef)), ...badges),
            z(
              "span",
              "sf-mp__seat-sub",
              seat.kind === "human"
                ? `${z0(heroDef)} · ${Ml[heroDef.role] || heroDef.role}`
                : `${Ml[heroDef.role] || heroDef.role} · AI ${MP_DIFFS.find((d) => d.id === seat.difficulty)?.label || "普通"}`,
            ),
          ),
          z("div", "sf-mp__seat-acts", ...acts),
        );
        slotsEl.appendChild(seatRow);
      });

      return z(
        "section",
        `sf-mp__team ${isBlue ? "sf-mp__team--blue" : "sf-mp__team--red"}`,
        z("div", "sf-mp__team-hd", z("span", "sf-mp__team-name", isBlue ? "蓝色方" : "红色方"), z("span", "sf-mp__label", `${activeCnt} / 5 人`)),
        slotsEl,
      );
    }

    // 观战席名单
    const seatedIds = new Set(
      [...room.seats.blue, ...room.seats.red].filter((s) => s.kind === "human" && s.peerId).map((s) => s.peerId),
    );
    const spectators = (room.members || []).filter((m) => !seatedIds.has(m.peerId));
    const specListEl = z("div", "sf-mp__specs-list");
    if (spectators.length === 0) {
      specListEl.appendChild(z("span", "sf-mp__hint", "暂无观战玩家"));
    } else {
      for (const sp of spectators) {
        specListEl.appendChild(z("span", "sf-mp__spec-pill", makeAvatarEl(sp.name, sp.avatar, true), sp.name));
      }
    }

    // 房间聊天室
    const chatLog = z("div", "sf-mp__chat-log sf-scroll");
    for (const m of room.chat || []) {
      if (m.system) {
        chatLog.appendChild(z("div", "sf-mp__msg is-sys", m.text));
      } else {
        chatLog.appendChild(z("div", "sf-mp__msg", z("b", null, `${m.name}:`), m.text));
      }
    }
    requestAnimationFrame(() => {
      chatLog.scrollTop = chatLog.scrollHeight;
    });

    const chatInput = document.createElement("input");
    chatInput.maxLength = 140;
    chatInput.placeholder = "输入聊天消息…";
    const sendChat = (ev) => {
      ev?.preventDefault();
      const txt = chatInput.value.trim();
      if (!txt) return;
      chatInput.value = "";
      mpClient.send({ type: "room:chat", text: txt });
    };
    const sendChatBtn = z("button", "sf-mp__chip sf-mp__chip--blue", "发送");
    sendChatBtn.type = "submit";
    const chatForm = z("form", "sf-mp__chat-form", chatInput, sendChatBtn);
    chatForm.addEventListener("submit", sendChat);

    // 底部行动按钮
    const blueActive = room.seats.blue.filter((s) => s.kind !== "empty").length;
    const redActive = room.seats.red.filter((s) => s.kind !== "empty").length;
    const humanCnt = seatedIds.size;

    const footActions = [];
    if (!isHost && mySeatInfo) {
      const isReady = !!mySeatInfo.seat.ready;
      footActions.push(
        po({
          label: isReady ? "取消准备" : "准备就绪",
          variant: isReady ? "ghost" : "primary",
          size: "md",
          onClick: () => {
            mpClient.send({ type: "room:ready", ready: !isReady });
          },
        }),
      );
    }
    if (isHost) {
      footActions.push(
        po({
          label: forceStartArmed ? "再次点击强制开局" : "开始联机对局",
          variant: "primary",
          size: "md",
          disabled: blueActive + redActive < 1 || room.status !== "lobby",
          onClick: () => {
            const force = forceStartArmed;
            forceStartArmed = false;
            mpClient.send({ type: "room:start", force });
          },
        }),
      );
    } else if (!mySeatInfo) {
      footActions.push(z("span", "sf-mp__label", "等待房主开始（你将以观战视角进入）"));
    }

    container.replaceChildren(
      z(
        "header",
        "sf-mp__head",
        leaveBtn,
        z("h2", "sf-mp__title sf-metal", room.title),
        z("span", "sf-mp__code-badge", `房号 #${room.code}`),
        copyBtn,
        z("div", "sf-mp__spacer"),
        makePingBadge(),
        makeProfileChip(),
      ),
      z("div", "sf-mp__bar", diffCtrl, goldCtrl, pubBtn, z("div", "sf-mp__spacer"), specToggleBtn),
      z(
        "div",
        "sf-mp__room-grid",
        buildTeamColumn(0, room.seats.blue),
        buildTeamColumn(1, room.seats.red),
        z(
          "aside",
          "sf-mp__side",
          z("div", "sf-mp__specs", z("div", "sf-mp__specs-hd", z("span", null, `观战席 (${spectators.length})`)), specListEl),
          z("div", "sf-mp__chat", z("div", "sf-mp__card-head", z("span", "sf-mp__card-title", "房间聊天")), chatLog, chatForm),
        ),
      ),
      z(
        "footer",
        "sf-mp__foot",
        z(
          "div",
          "sf-mp__summary",
          `阵容 `,
          z("b", null, `${blueActive}v${redActive}`),
          ` · 真人 `,
          z("b", null, `${humanCnt}`),
          ` 人 · 观战 `,
          z("b", null, `${spectators.length}`),
          ` 人 · 开局经济 `,
          z("b", null, `${room.startGold}`),
        ),
        z("div", "sf-mp__row", ...footActions),
      ),
    );
  }

  function render() {
    if (disposed || frozen) return;
    if (mpClient.room) renderRoom();
    else renderHall();
  }

  const unsub = mpClient.subscribe((ev) => {
    if (disposed) return;
    if (ev.type === "error") {
      if (ev.needForce) {
        forceStartArmed = true;
        render();
      }
      showToast(ev.message, true);
      return;
    }
    if (ev.type === "toast") {
      showToast(ev.text, ev.isErr);
      return;
    }
    if (ev.type === "match:launch") {
      if (frozen) return;
      const { msg, adapter } = ev;
      const lineup = {
        ...msg.lineup,
        multiplayer: true,
        localPeerId: mpClient.peerId,
      };
      const mySlot =
        (lineup.blueSlots || []).find((s) => s.peerId === mpClient.peerId) ||
        (lineup.redSlots || []).find((s) => s.peerId === mpClient.peerId) ||
        null;
      const firstSlot = mySlot || lineup.blueSlots?.[0] || lineup.redSlots?.[0] || null;
      onLaunchMatch({
        mode: "mp",
        heroId: firstSlot?.heroId || "chijin",
        skin: mySlot?.skin ?? null,
        difficulty: lineup.difficulty || "normal",
        custom: lineup,
        mp: adapter,
      });
      return;
    }
    if (ev.type === "chat") {
      // 聊天到达时避免打断输入框焦点：优先局部追加，或直接刷新
      const activeEl = document.activeElement;
      const isTyping = activeEl && activeEl.tagName === "INPUT" && container.contains(activeEl);
      if (isTyping && ev.msg) {
        const log = container.querySelector(".sf-mp__chat-log");
        if (log) {
          log.appendChild(
            ev.msg.system
              ? z("div", "sf-mp__msg is-sys", ev.msg.text)
              : z("div", "sf-mp__msg", z("b", null, `${ev.msg.name}:`), ev.msg.text),
          );
          log.scrollTop = log.scrollHeight;
          return;
        }
      }
    }
    if (ev.type === "ping") {
      const pEl = container.querySelector(".sf-mp__ping");
      if (pEl) {
        pEl.textContent = `在线 · ${mpClient.pingMs || 1}ms`;
        pEl.className = mpClient.pingMs > 120 ? "sf-mp__ping is-warn" : "sf-mp__ping";
        return;
      }
    }
    forceStartArmed = false;
    render();
  });

  // 自动识别邀请链接 ?room=ABCDEF
  try {
    const inv = new URLSearchParams(location.search).get("room");
    if (inv && !mpClient.room) {
      const code = inv.trim().toUpperCase();
      if (code) {
        if (mpClient.status === "connected") mpClient.send({ type: "room:join", code });
        else mpClient.pendingRoomJoin = code;
      }
    }
  } catch {}

  root.appendChild(toastEl);
  mpClient.ensureConnected().then(() => {
    if (disposed) return;
    if (mpClient.status === "connected" && !mpClient.room) {
      mpClient.send({ type: "rooms:list" });
    }
    render();
    // 没登录牛蘑网就问一次：去登录 / 游客进入（同一次会话只问一次）
    const p = mpClient.profile;
    if (p && p.isGuest) {
      let asked = false;
      try {
        asked = sessionStorage.getItem(MP_LOGIN_PROMPT_KEY) === "1";
      } catch {}
      if (!asked) {
        try {
          sessionStorage.setItem(MP_LOGIN_PROMPT_KEY, "1");
        } catch {}
        openLoginPrompt(root, host, () => {
          showToast(`以游客身份进入：${mpClient.profile?.name || "游客"}`);
        });
      }
    }
  });
  render();

  return {
    el: container,
    freeze() {
      frozen = true;
    },
    dispose() {
      disposed = true;
      if (toastTimer) clearTimeout(toastTimer);
      unsub();
      toastEl.remove();
    },
  };
}

export { createMultiplayerScreen, mpClient };
