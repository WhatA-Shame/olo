// 55-audio-studio.js — 原生页内嵌入式「英雄配音台 + 完整版 BGM 音频试验台」
// 直接挂载在当前页面 DOM 中，规避嵌套 iframe 白屏/SW 拦截，
// 支持 11 槽位台词编辑、可调触发概率与触发机制、大招/死亡强尾音变调预览与 WAV 导出，
// 以及完整版 BGM 音频试验台。

import {
  DEFAULT_TRIGGERS,
  SLOT_META,
  heroVoice,
  normalizeTriggers,
} from './54-hero-voice.js';
import { AUDIO_LAB_STYLES, mountAudioLabPanel } from './56-audio-lab-panel.js';

const getSlotOptions = () => [
  ...SLOT_META.map((m) => [m.key, m.label]),
  ['', '通用'],
];

const TAIL_OPTIONS = [
  ['auto', '尾音:跟随槽位'],
  ['none', '尾音:无'],
  ['ult_surge', '尾音:大招上扬'],
  ['death_fall', '尾音:死亡下坠'],
  ['rise', '尾音:轻上挑'],
  ['drop', '尾音:轻下沉'],
];

const SLOT_TAIL_OPTIONS = [
  ['none', '无'],
  ['ult_surge', '大招激昂上扬 (+6.5st)'],
  ['death_fall', '死亡凄厉下坠 (-10.5st)'],
  ['rise', '轻微上挑 (+4.2st)'],
  ['drop', '轻微下沉 (-5.5st)'],
];

const MODE_OPTIONS = [
  ['prob', '概率触发'],
  ['always', '冷却必发'],
  ['everyN', '每N次触发'],
  ['off', '关闭'],
];

const FX_DEFS = {
  helium: { name: '氮气音', group: '变声' },
  chipmunk: { name: '花栗鼠', group: '变声' },
  buffalo: { name: '水牛音', group: '变声' },
  zombie: { name: '僵尸音', group: '变声' },
  robot: { name: '机器音', group: '音色' },
  phone: { name: '电话音', group: '音色' },
  bit8: { name: '8bit', group: '音色' },
  under: { name: '水下', group: '音色' },
  echo: { name: '回声', group: '空间' },
  reverse: { name: '倒放', group: '结构' },
};
const FX_LIST = Object.keys(FX_DEFS);

const PRESET_OPTIONS = [
  ['peppy', 'peppy · 元气'],
  ['normal', 'normal · 普通'],
  ['snooty', 'snooty · 高冷'],
  ['smug', 'smug · 自恋'],
  ['jock', 'jock · 运动'],
  ['sisterly', 'sisterly · 大姐'],
  ['lazy', 'lazy · 慵懒'],
  ['cranky', 'cranky · 暴躁'],
];

const escHtml = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));

function toBase64(u8) {
  let s = '';
  const CH = 0x8000;
  for (let i = 0; i < u8.length; i += CH) {
    s += String.fromCharCode.apply(null, u8.subarray(i, i + CH));
  }
  return btoa(s);
}

function injectStudioStyles() {
  if (typeof document === 'undefined' || document.getElementById('sf-studio-style')) return;
  const st = document.createElement('style');
  st.id = 'sf-studio-style';
  st.textContent = `
.sf-studio-backdrop{
  --st-bg:#0d0a16;--st-panel:#151024;--st-panel2:#1b1430;--st-line:#2c2249;
  --st-txt:#ece7fa;--st-dim:#9b91bd;--st-accent:#a678ff;--st-accent2:#4fe0a8;
  --st-warn:#f5c451;--st-danger:#ff6b81;
  position:fixed;inset:0;z-index:20000;
  display:flex;flex-direction:column;
  background:var(--st-bg);color:var(--st-txt);
  font:13.5px/1.5 system-ui,"PingFang SC","Segoe UI","Microsoft YaHei",sans-serif;
  user-select:text;-webkit-user-select:text;touch-action:auto;pointer-events:auto;
}
.sf-studio-backdrop *{box-sizing:border-box}
.sf-studio-backdrop button{font:inherit;color:inherit;background:none;border:none;cursor:pointer}
.sf-studio-backdrop input,.sf-studio-backdrop textarea,.sf-studio-backdrop select{font:inherit;color:inherit}

.sf-studio-bar{
  flex:0 0 auto;display:flex;align-items:center;gap:10px;flex-wrap:wrap;
  padding:9px 16px;background:var(--st-panel);border-bottom:1px solid var(--st-line);
}
.sf-studio-title{font-weight:700;font-size:14.5px;letter-spacing:.4px;color:#f1ebff;margin-right:4px}
.sf-studio-sub{font-size:11.5px;color:var(--st-dim);margin-right:8px}
.sf-studio-tab{
  padding:5px 12px;border-radius:8px;border:1px solid var(--st-line);
  background:var(--st-panel2);color:var(--st-dim);font-size:12.5px;font-weight:600;
  transition:border-color .15s,color .15s,background .15s;
}
.sf-studio-tab:hover{border-color:#534284;color:#fff}
.sf-studio-tab.is-on{border-color:var(--st-accent);background:rgba(166,120,255,.22);color:#f2ecff}
.sf-studio-grow{flex:1}
.sf-studio-status{font-size:12px;color:#b8acd8;white-space:nowrap}
.sf-studio-close{
  padding:5px 14px;border-radius:8px;border:1px solid rgba(166,120,255,.55);
  background:rgba(166,120,255,.18);color:#f2ecff;font-size:12.5px;font-weight:700;
}
.sf-studio-close:hover{background:rgba(166,120,255,.34);color:#fff}

.sf-st-body{flex:1;min-height:0;display:flex;overflow:hidden;position:relative}
.sf-st-pane{flex:1;min-height:0;display:none}
.sf-st-pane.is-on{display:grid}

/* 配音台三栏 */
.sf-st-voice{grid-template-columns:220px minmax(0,1fr) 304px}
.sf-st-col{display:flex;flex-direction:column;min-height:0;background:var(--st-panel)}
.sf-st-chars{border-right:1px solid var(--st-line)}
.sf-st-chead{
  padding:10px 12px;border-bottom:1px solid var(--st-line);
  display:flex;align-items:center;gap:8px;flex:0 0 auto;
}
.sf-st-chead b{font-size:12px;letter-spacing:.6px;color:#8e82b8}
.sf-st-chead button{
  margin-left:auto;font-size:11.5px;padding:3px 9px;border-radius:6px;
  border:1px solid var(--st-line);color:#cabfe0;background:var(--st-panel2);
}
.sf-st-chead button:hover{border-color:var(--st-accent);color:#fff}
.sf-st-clist{flex:1;overflow-y:auto;padding:5px 0}
.sf-st-citem{
  padding:8px 12px;cursor:pointer;border-left:2px solid transparent;
  display:flex;align-items:center;gap:7px;
}
.sf-st-citem:hover{background:#1f1736}
.sf-st-citem.is-on{background:rgba(166,120,255,.14);border-left-color:var(--st-accent)}
.sf-st-citem .dot{width:6px;height:6px;border-radius:50%;background:var(--st-accent);opacity:0;flex:0 0 auto}
.sf-st-citem.is-on .dot{opacity:1}
.sf-st-citem .cn{flex:1;min-width:0;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sf-st-citem .cm{font-size:11px;color:#7a6fa3;flex:0 0 auto}

.sf-st-mid{background:var(--st-bg)}
.sf-st-mhead{
  padding:10px 16px;border-bottom:1px solid var(--st-line);
  display:flex;align-items:center;gap:8px;flex:0 0 auto;background:var(--st-panel);flex-wrap:wrap;
}
.sf-st-cname{font-size:15px;font-weight:700}
.sf-st-cmeta{font-size:11.5px;color:var(--st-dim)}
.sf-st-subtabs{display:inline-flex;gap:4px;padding:3px;border-radius:9px;background:var(--st-bg);border:1px solid var(--st-line)}
.sf-st-subtab{
  padding:4px 10px;border-radius:6px;font-size:12px;font-weight:600;color:var(--st-dim);
}
.sf-st-subtab:hover{color:#fff}
.sf-st-subtab.is-on{background:rgba(166,120,255,.24);color:#f0e9ff}

.sf-st-lines{flex:1;overflow-y:auto;padding:12px 16px 20px}
.sf-st-line{display:flex;align-items:flex-start;gap:7px;margin-bottom:8px}
.sf-st-line .no{width:22px;flex:0 0 auto;text-align:right;font-size:11px;color:#685d90;padding-top:9px;font-variant-numeric:tabular-nums}
.sf-st-line select.slot{
  width:72px;flex:0 0 auto;margin-top:3px;
  background:var(--st-panel2);border:1px solid var(--st-line);border-radius:7px;
  padding:5px 4px;font-size:12px;color:#d6cbf5;outline:none;
}
.sf-st-line select.tail{
  width:108px;flex:0 0 auto;margin-top:3px;
  background:var(--st-panel2);border:1px solid var(--st-line);border-radius:7px;
  padding:5px 4px;font-size:11.5px;color:#bfb2e8;outline:none;
}
.sf-st-line select.slot:focus,.sf-st-line select.tail:focus{border-color:var(--st-accent)}
.sf-st-line textarea{
  flex:1;min-width:0;resize:none;min-height:36px;
  background:var(--st-panel2);border:1px solid var(--st-line);border-radius:8px;
  padding:7px 10px;font-size:13px;line-height:1.5;outline:none;color:var(--st-txt);
}
.sf-st-line textarea:focus{border-color:var(--st-accent)}
.sf-st-line.is-playing textarea{border-color:var(--st-accent);background:rgba(166,120,255,.12)}
.sf-st-acts{display:flex;gap:5px;padding-top:3px}
.sf-st-ibtn{
  width:30px;height:30px;border-radius:7px;border:1px solid var(--st-line);
  background:var(--st-panel2);display:grid;place-items:center;font-size:12px;color:#b4a9d4;
}
.sf-st-ibtn:hover{border-color:#564589;color:#fff}
.sf-st-ibtn.play{color:var(--st-accent)}
.sf-st-ibtn.play:hover{border-color:var(--st-accent);background:rgba(166,120,255,.16)}
.sf-st-ibtn.del:hover{border-color:rgba(255,107,129,.65);color:#ffa3b1}
.sf-st-addline{
  margin:4px 0 0 30px;padding:8px 12px;border-radius:8px;border:1px dashed #3a2f5e;
  color:#8f84b8;font-size:12.5px;width:calc(100% - 30px);text-align:center;
}
.sf-st-addline:hover{border-color:var(--st-accent);color:#e2d7ff}

/* 触发规则配置面板 */
.sf-st-triggers{flex:1;overflow-y:auto;padding:14px 16px 24px;display:none;flex-direction:column;gap:12px}
.sf-st-triggers.is-on{display:flex}
.sf-st-trig-card{
  background:var(--st-panel);border:1px solid var(--st-line);border-radius:11px;padding:12px 14px;
}
.sf-st-trig-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}
.sf-st-trig-head h4{margin:0;font-size:13px;font-weight:700;color:#e4dcfa}
.sf-st-trig-desc{font-size:11.5px;color:var(--st-dim);line-height:1.55}
.sf-st-trig-list{display:flex;flex-direction:column;gap:7px}
.sf-st-trig-row{
  display:grid;grid-template-columns:64px 104px minmax(115px,1fr) 92px 150px;
  align-items:center;gap:8px;padding:8px 10px;border-radius:9px;
  background:var(--st-panel2);border:1px solid var(--st-line);
}
.sf-st-trig-row.is-off{opacity:.52}
.sf-st-trig-slot{font-size:12.5px;font-weight:700;color:#eae2ff}
.sf-st-trig-slot small{display:block;font-size:10px;font-weight:500;color:#8175ad}
.sf-st-trig-row select,.sf-st-trig-row input[type=number]{
  background:var(--st-panel);border:1px solid var(--st-line);border-radius:6px;
  padding:4px 6px;font-size:11.5px;color:var(--st-txt);outline:none;width:100%;
}
.sf-st-trig-row select:focus,.sf-st-trig-row input:focus{border-color:var(--st-accent)}
.sf-st-trig-ctl{display:flex;align-items:center;gap:6px;min-width:0}
.sf-st-trig-ctl input[type=range]{flex:1;min-width:54px;accent-color:var(--st-accent)}
.sf-st-trig-ctl .tv{font-size:11.5px;color:#d0c4f0;width:40px;text-align:right;font-variant-numeric:tabular-nums;flex:0 0 auto}
.sf-st-trig-cd{display:flex;align-items:center;gap:4px}
.sf-st-trig-cd span{font-size:11px;color:var(--st-dim);flex:0 0 auto}

.sf-st-right{border-left:1px solid var(--st-line);overflow-y:auto;padding:12px 14px 24px}
.sf-st-sec{font-size:11px;font-weight:700;letter-spacing:.9px;color:#897eb4;margin:14px 0 8px}
.sf-st-sec:first-child{margin-top:0}
.sf-st-row{display:flex;align-items:center;gap:8px;margin-bottom:8px}
.sf-st-row label{font-size:12px;color:var(--st-dim);width:48px;flex:0 0 auto}
.sf-st-row .v{font-size:11.5px;color:#cabfe0;width:48px;text-align:right;font-variant-numeric:tabular-nums;flex:0 0 auto}
.sf-st-right select,.sf-st-right input[type=text]{
  flex:1;min-width:0;background:var(--st-panel2);border:1px solid var(--st-line);
  border-radius:7px;padding:5px 8px;font-size:12px;outline:none;color:var(--st-txt);
}
.sf-st-right select:focus,.sf-st-right input[type=text]:focus{border-color:var(--st-accent)}
.sf-st-right select:disabled{opacity:.45;cursor:not-allowed}
.sf-st-right input[type=range]{flex:1;min-width:60px;accent-color:var(--st-accent)}
.sf-st-tgl{display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-size:12px;color:#d6cbf5}
.sf-st-tgl input{width:16px;height:16px;accent-color:var(--st-accent);cursor:pointer}
.sf-st-fxwrap{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}
.sf-st-fx{
  padding:4px 8px;border-radius:6px;border:1px solid var(--st-line);background:var(--st-panel2);
  font-size:11.5px;color:#a89ec6;
}
.sf-st-fx:hover{border-color:#534284;color:#fff}
.sf-st-fx.is-on{border-color:var(--st-accent);background:rgba(166,120,255,.2);color:#eee6ff}
.sf-st-btn{
  padding:6px 11px;border-radius:8px;border:1px solid var(--st-line);background:var(--st-panel2);
  font-size:12px;color:#d4cae9;font-weight:600;
}
.sf-st-btn:hover{border-color:#564589;color:#fff}
.sf-st-btn:disabled{opacity:.42;cursor:not-allowed}
.sf-st-btn.primary{background:rgba(166,120,255,.2);border-color:rgba(166,120,255,.6);color:#ede5ff}
.sf-st-btn.green{background:rgba(74,222,128,.16);border-color:rgba(74,222,128,.45);color:#aaf5cd}
.sf-st-btn.danger{border-color:rgba(255,107,129,.45);color:#ff9dad}
.sf-st-btnrow{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px}
.sf-st-note{font-size:11px;color:#786da1;line-height:1.55;margin-top:6px}
.sf-st-preview-ta{
  width:100%;min-height:52px;resize:vertical;
  background:var(--st-panel2);border:1px solid var(--st-line);border-radius:8px;
  padding:7px 9px;font-size:12.5px;line-height:1.5;outline:none;color:var(--st-txt);
}
.sf-st-preview-ta:focus{border-color:var(--st-accent)}

.sf-st-toast{
  position:absolute;left:50%;bottom:20px;transform:translate(-50%,12px);
  background:#221a3b;border:1px solid #443673;border-radius:9px;padding:8px 16px;
  font-size:12.5px;color:#ece7fa;opacity:0;pointer-events:none;transition:.2s;z-index:20;
  box-shadow:0 10px 28px rgba(0,0,0,.55);
}
.sf-st-toast.is-show{opacity:1;transform:translate(-50%,0)}
.sf-st-toast.is-err{border-color:#8a2c44;color:#ffadb9}

@media (max-width:1100px){
  .sf-st-trig-row{grid-template-columns:60px 96px minmax(90px,1fr) 82px 128px}
}
@media (max-width:960px){
  .sf-st-voice{grid-template-columns:168px minmax(0,1fr) 254px}
  .sf-st-trig-row{grid-template-columns:1fr 1fr;gap:6px}
}
@media (max-width:720px){
  .sf-st-voice{grid-template-columns:1fr;grid-template-rows:120px 1fr 220px}
  .sf-st-chars{border-right:0;border-bottom:1px solid var(--st-line)}
  .sf-st-right{border-left:0;border-top:1px solid var(--st-line)}
}
${AUDIO_LAB_STYLES}
`;
  document.head.appendChild(st);
}

let activeStudioOverlay = null;

export function openAudioStudio(initialTab = 'voice', audioHost = null) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;
  if (activeStudioOverlay) {
    activeStudioOverlay.setTab(initialTab);
    return activeStudioOverlay;
  }
  injectStudioStyles();

  heroVoice.unlockAudio(audioHost?.ctx || null);

  const backdrop = document.createElement('div');
  backdrop.className = 'sf-studio-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', '音频与配音工作台');

  backdrop.innerHTML = `
    <div class="sf-studio-bar">
      <span class="sf-studio-title">音频工作台</span>
      <span class="sf-studio-sub">神人联盟 · 本地 Animalese 音库 & 对局自适应混音</span>
      <button type="button" class="sf-studio-tab" data-tab="voice">英雄配音台</button>
      <button type="button" class="sf-studio-tab" data-tab="lab">BGM 音频试验台</button>
      <span class="sf-studio-grow"></span>
      <span class="sf-studio-status" data-el="status">载入中…</span>
      <button type="button" class="sf-studio-close" data-el="close">关闭并返回游戏</button>
    </div>
    <div class="sf-st-body">
      <div class="sf-st-pane sf-st-voice" data-pane="voice">
        <div class="sf-st-col sf-st-chars">
          <div class="sf-st-chead">
            <b>英雄角色 (<span data-el="charCount">0</span>)</b>
            <button type="button" data-el="addChar">＋ 新建</button>
          </div>
          <div class="sf-st-clist" data-el="clist"></div>
        </div>

        <div class="sf-st-col sf-st-mid">
          <div class="sf-st-mhead">
            <div>
              <div class="sf-st-cname" data-el="cName">载入角色中…</div>
              <div class="sf-st-cmeta" data-el="cMeta"></div>
            </div>
            <div class="sf-st-subtabs">
              <button type="button" class="sf-st-subtab is-on" data-vview="lines">台词与试听</button>
              <button type="button" class="sf-st-subtab" data-vview="triggers">⚙ 触发概率与机制</button>
            </div>
            <span class="sf-studio-grow"></span>
            <button type="button" class="sf-st-btn primary" data-el="playAll">▶ 顺序播放全部</button>
            <button type="button" class="sf-st-btn" data-el="stopTop">■ 停止</button>
            <button type="button" class="sf-st-btn green" data-el="exportChar">导出本角色 WAV</button>
          </div>
          <div class="sf-st-lines" data-el="lines"></div>
          <div class="sf-st-triggers" data-el="triggers"></div>
        </div>

        <div class="sf-st-col sf-st-right">
          <div class="sf-st-sec">音色参数</div>
          <div class="sf-st-row"><label>音库</label>
            <select data-el="fBank">
              <option value="zh-nova">nova · 女声（偏高）</option>
              <option value="zh-onyx">onyx · 男声（偏低）</option>
            </select>
          </div>
          <div class="sf-st-row"><label>性格</label>
            <select data-el="fPreset">
              ${PRESET_OPTIONS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}
            </select>
          </div>
          <div class="sf-st-row"><label>音高</label><input type="range" data-el="fHz" min="80" max="700" step="5"><span class="v" data-el="fHzV"></span></div>
          <div class="sf-st-row"><label>语速</label><input type="range" data-el="fSpeed" min="3" max="16" step="0.5"><span class="v" data-el="fSpeedV"></span></div>
          <div class="sf-st-row"><label>逐字</label><input type="range" data-el="fRate" min="4" max="24" step="1"><span class="v" data-el="fRateV"></span></div>
          <div class="sf-st-row"><label>音量</label><input type="range" data-el="fVol" min="0.1" max="1" step="0.05"><span class="v" data-el="fVolV"></span></div>
          <div class="sf-st-row"><label>声调</label>
            <label class="sf-st-tgl"><input type="checkbox" data-el="fTone"><span data-el="fToneV">四声</span></label>
          </div>
          <div class="sf-st-row"><label>调幅</label><input type="range" data-el="fToneAmt" min="0" max="1" step="0.05"><span class="v" data-el="fToneAmtV"></span></div>

          <div class="sf-st-sec">搞笑变声特效（可叠加）</div>
          <div class="sf-st-fxwrap" data-el="fxWrap"></div>
          <div class="sf-st-row"><label>强度</label><input type="range" data-el="fFxAmt" min="0" max="1" step="0.05"><span class="v" data-el="fFxAmtV"></span></div>

          <div class="sf-st-sec">自由试听</div>
          <textarea class="sf-st-preview-ta" data-el="previewText">巨锹天降，裂地碎山河！</textarea>
          <div class="sf-st-row" style="margin-top:6px"><label>尾音</label>
            <select data-el="previewTail">
              ${SLOT_TAIL_OPTIONS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}
            </select>
          </div>
          <div class="sf-st-btnrow">
            <button type="button" class="sf-st-btn primary" data-el="btnPreview">▶ 试听这句</button>
            <button type="button" class="sf-st-btn" data-el="btnStop">■ 停止</button>
          </div>
          <div class="sf-st-note" data-el="loadNote">正在预热本地 Animalese 音库…</div>

          <div class="sf-st-sec">角色管理</div>
          <div class="sf-st-row"><label>名字</label><input type="text" data-el="fName"></div>
          <div class="sf-st-btnrow">
            <button type="button" class="sf-st-btn" data-el="btnDup">复制角色</button>
            <button type="button" class="sf-st-btn danger" data-el="btnDelChar">删除角色</button>
          </div>

          <div class="sf-st-sec">批量导出</div>
          <div class="sf-st-btnrow">
            <button type="button" class="sf-st-btn green" data-el="btnExportAll">导出全部角色 WAV</button>
          </div>
          <div class="sf-st-note">导出写入 voice_pack/&lt;角色名&gt;/ 并生成 manifest.json。所有台词、尾音变调与触发规则改动均实时生效并自动保存。</div>
        </div>
      </div>

      <div class="sf-st-pane" data-pane="lab"></div>

      <div class="sf-st-toast" data-el="toast"></div>
    </div>
  `;

  const mountTarget = document.fullscreenElement || document.body;
  mountTarget.appendChild(backdrop);

  const el = (name) => backdrop.querySelector(`[data-el="${name}"]`);

  audioHost?.setStudioMuted?.(true);
  heroVoice.setMuted(true);

  let disposed = false;
  let curTab = '';
  let voiceView = 'lines';
  let data = { characters: [], lines: {}, triggers: normalizeTriggers(heroVoice.getTriggers()) };
  let curChar = null;
  let saveTimer = 0;
  let previewTimer = 0;
  let toastTimer = 0;
  let speakSeq = 0;
  let batchSeq = 0;
  let activePlayHandle = null;
  let delArmedId = null;
  let delArmTimer = 0;

  function showToast(msg, isErr = false) {
    const t = el('toast');
    if (!t) return;
    t.textContent = msg;
    t.className = 'sf-st-toast is-show' + (isErr ? ' is-err' : '');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      if (t) t.className = 'sf-st-toast';
    }, 2800);
  }

  function setStatus(text) {
    const s = el('status');
    if (s) s.textContent = text;
  }

  // 挂载完整版 BGM 音频试验台
  const labPane = backdrop.querySelector('[data-pane="lab"]');
  const labCtl = mountAudioLabPanel(labPane, {
    setStatus,
    showToast,
    getIsActive: () => curTab === 'lab' && !disposed,
  });

  const charById = (id) => data.characters.find((c) => c.id === id) || null;
  const linesOf = (id) => data.lines[id] || (data.lines[id] = []);

  function stopVoicePlayback(cancelBatch = true) {
    speakSeq++;
    if (cancelBatch) batchSeq++;
    if (activePlayHandle) {
      const h = activePlayHandle;
      activePlayHandle = null;
      try {
        h.stop();
      } catch {}
    }
    backdrop.querySelectorAll('.sf-st-line.is-playing').forEach((n) => n.classList.remove('is-playing'));
  }

  async function speakText(text, charObj, onPlayingChange, fromBatch = false, tailKind = 'none') {
    if (!text || !text.trim() || !charObj || disposed) return;
    heroVoice.unlockAudio(audioHost?.ctx || null);
    stopVoicePlayback(!fromBatch);
    const mySeq = speakSeq;
    if (onPlayingChange) onPlayingChange(true);
    setStatus('准备语音引擎…');
    try {
      const ok = await heroVoice.ensureLib((msg) => {
        if (mySeq === speakSeq) {
          el('loadNote').textContent = msg;
          setStatus(msg);
        }
      });
      if (!ok || mySeq !== speakSeq || disposed) {
        if (!ok && mySeq === speakSeq) {
          showToast('音库加载失败，请检查网络连接', true);
          setStatus('音库加载失败');
        }
        return;
      }
      el('loadNote').textContent = '音库已就绪，点击任意台词或调整参数即可试听。';
      const rendered = await heroVoice.synthesizePcm(
        text,
        charObj,
        (a, b) => {
          if (mySeq === speakSeq) setStatus(`合成中 ${a}/${b} 字…`);
        },
        tailKind,
      );
      if (!rendered || !rendered.pcm || !rendered.pcm.length || mySeq !== speakSeq || disposed) {
        if (mySeq === speakSeq) {
          showToast('未合成出有效音频', true);
          setStatus('就绪');
        }
        return;
      }
      setStatus(tailKind && tailKind !== 'none' ? `播放中（尾音：${tailKind}）…` : '播放中…');
      await new Promise((resolve) => {
        const handle = heroVoice.playPcmDirect(rendered.pcm, rendered.sr, {
          gain: Math.max(0.15, Math.min(1.2, charObj.volume ?? 0.9)),
          onEnded: () => {
            if (activePlayHandle === handle) activePlayHandle = null;
            resolve();
          },
        });
        if (!handle) {
          showToast('浏览器拦截了音频播放，请再点一次试听', true);
          resolve();
          return;
        }
        activePlayHandle = handle;
      });
      if (mySeq === speakSeq) setStatus('就绪');
    } catch (err) {
      if (mySeq === speakSeq) {
        showToast('试听失败：' + (err?.message || err), true);
        setStatus('试听失败');
      }
    } finally {
      if (onPlayingChange) onPlayingChange(false);
    }
  }

  function scheduleSave() {
    heroVoice.syncData(data);
    clearTimeout(saveTimer);
    saveTimer = window.setTimeout(async () => {
      try {
        const res = await fetch('/api/voice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data }),
        });
        const j = await res.json();
        setStatus(j?.ok ? `已保存 ${new Date().toLocaleTimeString('zh-CN')}` : '保存失败');
      } catch {
        setStatus('保存失败');
      }
    }, 550);
  }

  function schedulePreview() {
    clearTimeout(previewTimer);
    previewTimer = window.setTimeout(() => {
      const c = charById(curChar);
      if (c && curTab === 'voice' && !disposed) {
        speakText(el('previewText').value, c, null, false, el('previewTail').value || 'none');
      }
    }, 450);
  }

  function setVoiceView(nextView) {
    voiceView = nextView === 'triggers' ? 'triggers' : 'lines';
    backdrop.querySelectorAll('.sf-st-subtab').forEach((b) => {
      b.classList.toggle('is-on', b.dataset.vview === voiceView);
    });
    el('lines').style.display = voiceView === 'lines' ? 'block' : 'none';
    el('triggers').classList.toggle('is-on', voiceView === 'triggers');
    if (voiceView === 'triggers') renderTriggers();
  }

  function renderChars() {
    el('charCount').textContent = String(data.characters.length);
    el('clist').innerHTML = data.characters
      .map((c) => {
        const n = (data.lines[c.id] || []).length;
        return `<div class="sf-st-citem${c.id === curChar ? ' is-on' : ''}" data-cid="${escHtml(c.id)}">
          <span class="dot"></span>
          <span class="cn">${escHtml(c.name)}</span>
          <span class="cm">${n} 句</span>
        </div>`;
      })
      .join('');
  }

  function updateMeta(c) {
    el('cName').textContent = c.name;
    el('cMeta').textContent =
      `${c.bank} · ${c.preset} · ${c.baseHz}Hz · 语速 ${c.speed}` + (c.tone !== false ? ' · 四声' : '');
  }

  function autoGrow(ta) {
    ta.style.height = 'auto';
    ta.style.height = Math.min(200, Math.max(36, ta.scrollHeight)) + 'px';
  }

  function renderLines() {
    const c = charById(curChar);
    if (!c) {
      el('cName').textContent = '未选择角色';
      el('cMeta').textContent = '点击左侧新建或选择一个英雄';
      el('lines').innerHTML = '';
      return;
    }
    updateMeta(c);
    const list = linesOf(c.id);
    if (list[0]?.text) el('previewText').value = list[0].text;
    const slotOptions = getSlotOptions();
    el('lines').innerHTML =
      list
        .map((l, i) => {
          const curSlot = l.slot || '';
          const curTail = l.tail || 'auto';
          const slotOpts = slotOptions.map(
            ([v, label]) => `<option value="${v}"${v === curSlot ? ' selected' : ''}>${label}</option>`,
          ).join('');
          const tailOpts = TAIL_OPTIONS.map(
            ([v, label]) => `<option value="${v}"${v === curTail ? ' selected' : ''}>${label}</option>`,
          ).join('');
          return `<div class="sf-st-line" data-lid="${escHtml(l.id)}">
            <span class="no">${i + 1}</span>
            <select class="slot" data-lid="${escHtml(l.id)}" title="触发条件">${slotOpts}</select>
            <textarea rows="1" data-lid="${escHtml(l.id)}">${escHtml(l.text)}</textarea>
            <select class="tail" data-lid="${escHtml(l.id)}" title="尾音变调（大招上扬/死亡下坠）">${tailOpts}</select>
            <span class="sf-st-acts">
              <button type="button" class="sf-st-ibtn play" data-act="play" title="试听这句（含尾音变调）">▶</button>
              <button type="button" class="sf-st-ibtn del" data-act="del" title="删除">✕</button>
            </span>
          </div>`;
        })
        .join('') + '<button type="button" class="sf-st-addline" data-act="addLine">＋ 添加一句台词</button>';

    el('lines').querySelectorAll('textarea').forEach((ta) => autoGrow(ta));
  }

  function renderTriggers() {
    const trig = (data.triggers = normalizeTriggers(data.triggers));
    const rowsHtml = SLOT_META.map((meta) => {
      const cfg = trig.slots[meta.key];
      const modeOpts = MODE_OPTIONS.map(
        ([v, label]) => `<option value="${v}"${v === cfg.mode ? ' selected' : ''}>${label}</option>`,
      ).join('');
      const tailOpts = SLOT_TAIL_OPTIONS.map(
        ([v, label]) => `<option value="${v}"${v === cfg.tail ? ' selected' : ''}>${label}</option>`,
      ).join('');

      let ctlHtml = '';
      if (cfg.mode === 'prob') {
        const pct = Math.round(cfg.prob * 100);
        ctlHtml = `<div class="sf-st-trig-ctl">
          <input type="range" data-tact="prob" data-slot="${meta.key}" min="0" max="100" step="1" value="${pct}">
          <span class="tv" data-tv="prob-${meta.key}">${pct}%</span>
        </div>`;
      } else if (cfg.mode === 'everyN') {
        ctlHtml = `<div class="sf-st-trig-ctl">
          <span style="font-size:11px;color:var(--st-dim)">每</span>
          <input type="number" data-tact="everyN" data-slot="${meta.key}" min="1" max="50" step="1" value="${cfg.everyN}" style="width:58px">
          <span style="font-size:11px;color:var(--st-dim)">次放1句</span>
        </div>`;
      } else if (cfg.mode === 'always') {
        ctlHtml = `<div class="sf-st-trig-ctl"><span style="font-size:11.5px;color:#8ff0cb">冷却就绪即必发</span></div>`;
      } else {
        ctlHtml = `<div class="sf-st-trig-ctl"><span style="font-size:11.5px;color:#8a7ead">已静音此触发源</span></div>`;
      }

      return `<div class="sf-st-trig-row${cfg.mode === 'off' ? ' is-off' : ''}" data-tslot="${meta.key}">
        <div class="sf-st-trig-slot">${meta.label}<small>${meta.bypassGlobal ? '高优先' : '受全局CD'}</small></div>
        <select data-tact="mode" data-slot="${meta.key}" title="触发机制">${modeOpts}</select>
        ${ctlHtml}
        <div class="sf-st-trig-cd" title="该槽位最小间隔（秒）">
          <span>CD</span>
          <input type="number" data-tact="cd" data-slot="${meta.key}" min="0" max="120" step="0.5" value="${cfg.cd}">
          <span>s</span>
        </div>
        <select data-tact="tail" data-slot="${meta.key}" title="该槽位默认尾音变调">${tailOpts}</select>
      </div>`;
    }).join('');

    el('triggers').innerHTML = `
      <div class="sf-st-trig-card">
        <div class="sf-st-trig-head">
          <h4>全局防刷屏间隔</h4>
          <span class="sf-studio-grow"></span>
          <button type="button" class="sf-st-btn" data-tact="resetDefaults">恢复推荐配置</button>
        </div>
        <div class="sf-st-row" style="margin-bottom:4px">
          <label style="width:96px">全局最小间隔</label>
          <input type="range" data-tact="globalCd" min="0" max="20" step="0.2" value="${trig.globalCd}">
          <span class="v" data-tv="globalCd" style="width:54px">${trig.globalCd.toFixed(1)}s</span>
        </div>
        <div class="sf-st-trig-desc">
          走动、普攻、1技能、2技能、受击 会遵守全局最小间隔，彻底杜绝技能连发刷屏；选人、开局、大招、击杀、死亡、嘲讽、笑话、胜利为高优先级事件，不受全局间隔阻塞（战斗状态下台词严格控制在 8 字以内）。
        </div>
      </div>

      <div class="sf-st-trig-card">
        <div class="sf-st-trig-head">
          <h4>各事件触发概率、机制、冷却与默认尾音变调</h4>
        </div>
        <div class="sf-st-trig-list">${rowsHtml}</div>
      </div>
    `;
  }

  function renderFx(c) {
    const on = new Set((c && c.fx) || []);
    el('fxWrap').innerHTML = FX_LIST.map(
      (k) =>
        `<button type="button" class="sf-st-fx${on.has(k) ? ' is-on' : ''}" data-fx="${k}" title="${FX_DEFS[k].group}">${FX_DEFS[k].name}</button>`,
    ).join('');
  }

  function renderRight() {
    const c = charById(curChar);
    if (!c) return;
    el('fBank').value = c.bank || 'zh-nova';
    el('fPreset').value = c.preset || 'normal';
    el('fHz').value = String(c.baseHz ?? 220);
    el('fHzV').textContent = `${c.baseHz ?? 220}Hz`;
    el('fSpeed').value = String(c.speed ?? 10);
    el('fSpeedV').textContent = String(c.speed ?? 10);
    el('fRate').value = String(c.textRate ?? 12);
    el('fRateV').textContent = String(c.textRate ?? 12);
    el('fVol').value = String(c.volume ?? 0.85);
    el('fVolV').textContent = `${Math.round((c.volume ?? 0.85) * 100)}%`;
    el('fTone').checked = c.tone !== false;
    el('fToneV').textContent = c.tone !== false ? '四声' : '关';
    el('fToneAmt').value = String(c.toneAmt ?? 0.8);
    el('fToneAmtV').textContent = `${Math.round((c.toneAmt ?? 0.8) * 100)}%`;
    el('fPreset').disabled = c.tone !== false;
    el('fFxAmt').value = String(c.fxAmt ?? 0.8);
    el('fFxAmtV').textContent = `${Math.round((c.fxAmt ?? 0.8) * 100)}%`;
    el('fName').value = c.name || '';
    renderFx(c);
  }

  function renderAllVoice() {
    renderChars();
    renderLines();
    renderRight();
    if (voiceView === 'triggers') renderTriggers();
  }

  // ---- 配音台事件绑定 ----
  backdrop.querySelectorAll('.sf-st-subtab').forEach((b) => {
    b.addEventListener('click', () => setVoiceView(b.dataset.vview));
  });

  el('clist').addEventListener('click', (e) => {
    const item = e.target.closest('.sf-st-citem');
    if (!item) return;
    stopVoicePlayback();
    curChar = item.dataset.cid;
    renderAllVoice();
  });

  el('lines').addEventListener('click', async (e) => {
    const addBtn = e.target.closest('[data-act="addLine"]');
    const c = charById(curChar);
    if (addBtn && c) {
      const nl = { id: 'l' + Date.now().toString(36), slot: 'skill1', text: '' };
      linesOf(c.id).push(nl);
      renderAllVoice();
      scheduleSave();
      const ta = el('lines').querySelector(`textarea[data-lid="${nl.id}"]`);
      if (ta) ta.focus();
      return;
    }
    const actBtn = e.target.closest('[data-act]');
    if (!actBtn || !c) return;
    const row = actBtn.closest('.sf-st-line');
    if (!row) return;
    const lid = row.dataset.lid;
    const list = linesOf(c.id);
    const idx = list.findIndex((x) => x.id === lid);
    if (idx < 0) return;
    if (actBtn.dataset.act === 'play') {
      const line = list[idx];
      const tailKind = heroVoice.resolveTail(line, line.slot);
      await speakText(line.text, c, (on) => row.classList.toggle('is-playing', on), false, tailKind);
    } else if (actBtn.dataset.act === 'del') {
      list.splice(idx, 1);
      renderAllVoice();
      scheduleSave();
    }
  });

  el('lines').addEventListener('input', (e) => {
    const ta = e.target.closest('textarea[data-lid]');
    if (!ta) return;
    const l = linesOf(curChar).find((x) => x.id === ta.dataset.lid);
    if (l) {
      l.text = ta.value;
      scheduleSave();
    }
    autoGrow(ta);
  });

  el('lines').addEventListener('change', (e) => {
    const slotSel = e.target.closest('select.slot[data-lid]');
    if (slotSel) {
      const l = linesOf(curChar).find((x) => x.id === slotSel.dataset.lid);
      if (l) {
        if (slotSel.value) l.slot = slotSel.value;
        else delete l.slot;
        scheduleSave();
      }
      return;
    }
    const tailSel = e.target.closest('select.tail[data-lid]');
    if (tailSel) {
      const l = linesOf(curChar).find((x) => x.id === tailSel.dataset.lid);
      if (l) {
        if (tailSel.value && tailSel.value !== 'auto') l.tail = tailSel.value;
        else delete l.tail;
        scheduleSave();
      }
    }
  });

  // 触发规则面板事件
  const onTriggerEdit = (e) => {
    const target = e.target.closest('[data-tact]');
    if (!target) return;
    const act = target.dataset.tact;
    const slot = target.dataset.slot;
    const trig = (data.triggers = normalizeTriggers(data.triggers));

    if (act === 'globalCd') {
      trig.globalCd = Math.max(0, Math.min(60, Number(target.value) || 0));
      const tv = el('triggers').querySelector('[data-tv="globalCd"]');
      if (tv) tv.textContent = `${trig.globalCd.toFixed(1)}s`;
      scheduleSave();
      return;
    }
    if (!slot || !trig.slots[slot]) return;
    const cfg = trig.slots[slot];
    if (act === 'mode') {
      cfg.mode = target.value;
      renderTriggers();
      scheduleSave();
    } else if (act === 'prob') {
      const pct = Math.max(0, Math.min(100, Number(target.value) || 0));
      cfg.prob = +(pct / 100).toFixed(2);
      const tv = el('triggers').querySelector(`[data-tv="prob-${slot}"]`);
      if (tv) tv.textContent = `${pct}%`;
      scheduleSave();
    } else if (act === 'everyN') {
      cfg.everyN = Math.max(1, Math.min(50, Math.round(Number(target.value) || 1)));
      scheduleSave();
    } else if (act === 'cd') {
      cfg.cd = Math.max(0, Math.min(120, Number(target.value) || 0));
      scheduleSave();
    } else if (act === 'tail') {
      cfg.tail = target.value;
      scheduleSave();
    }
  };
  el('triggers').addEventListener('input', onTriggerEdit);
  el('triggers').addEventListener('change', onTriggerEdit);
  el('triggers').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tact="resetDefaults"]');
    if (!btn) return;
    data.triggers = normalizeTriggers(DEFAULT_TRIGGERS);
    renderTriggers();
    scheduleSave();
    showToast('已恢复推荐的触发概率、冷却与尾音变调配置');
  });

  el('playAll').addEventListener('click', async () => {
    const c = charById(curChar);
    if (!c) return;
    setVoiceView('lines');
    heroVoice.unlockAudio(audioHost?.ctx || null);
    stopVoicePlayback(true);
    const myBatch = ++batchSeq;
    const list = linesOf(c.id).filter((l) => l.text && l.text.trim());
    for (const l of list) {
      if (disposed || myBatch !== batchSeq) break;
      const row = el('lines').querySelector(`.sf-st-line[data-lid="${l.id}"]`);
      if (row) row.classList.add('is-playing');
      const tailKind = heroVoice.resolveTail(l, l.slot);
      await speakText(l.text, c, null, true, tailKind);
      if (row) row.classList.remove('is-playing');
    }
  });

  el('stopTop').addEventListener('click', () => {
    stopVoicePlayback();
    setStatus('已停止');
  });
  el('btnStop').addEventListener('click', () => {
    stopVoicePlayback();
    setStatus('已停止');
  });

  el('btnPreview').addEventListener('click', () => {
    const c = charById(curChar);
    if (c) speakText(el('previewText').value, c, null, false, el('previewTail').value || 'none');
  });
  el('previewTail').addEventListener('change', () => schedulePreview());

  const onVoiceParamChange = () => {
    const c = charById(curChar);
    if (!c) return;
    c.bank = el('fBank').value;
    c.preset = el('fPreset').value;
    c.baseHz = Number(el('fHz').value);
    c.speed = Number(el('fSpeed').value);
    c.textRate = Number(el('fRate').value);
    c.volume = Number(el('fVol').value);
    c.tone = el('fTone').checked;
    c.toneAmt = Number(el('fToneAmt').value);
    c.fxAmt = Number(el('fFxAmt').value);
    renderRight();
    updateMeta(c);
    scheduleSave();
    schedulePreview();
  };
  ['fBank', 'fPreset', 'fHz', 'fSpeed', 'fRate', 'fVol', 'fTone', 'fToneAmt', 'fFxAmt'].forEach((k) => {
    el(k).addEventListener('input', onVoiceParamChange);
    el(k).addEventListener('change', onVoiceParamChange);
  });

  el('fxWrap').addEventListener('click', (e) => {
    const btn = e.target.closest('.sf-st-fx');
    if (!btn) return;
    const c = charById(curChar);
    if (!c) return;
    if (!Array.isArray(c.fx)) c.fx = [];
    const k = btn.dataset.fx;
    const i = c.fx.indexOf(k);
    if (i >= 0) c.fx.splice(i, 1);
    else c.fx.push(k);
    btn.classList.toggle('is-on');
    scheduleSave();
    schedulePreview();
  });

  el('fName').addEventListener('input', (e) => {
    const c = charById(curChar);
    if (!c) return;
    c.name = e.target.value;
    renderChars();
    updateMeta(c);
    scheduleSave();
  });

  el('addChar').addEventListener('click', () => {
    const id = 'c' + Date.now().toString(36);
    data.characters.push({
      id,
      name: '新角色 ' + (data.characters.length + 1),
      bank: 'zh-nova',
      preset: 'normal',
      baseHz: 320,
      speed: 9.5,
      textRate: 12,
      volume: 0.88,
      tone: true,
      toneAmt: 0.8,
      fx: [],
      fxAmt: 0.8,
    });
    data.lines[id] = [{ id: 'l' + Date.now().toString(36), slot: 'select', text: '大家好，新角色报到！' }];
    curChar = id;
    renderAllVoice();
    scheduleSave();
  });

  el('btnDup').addEventListener('click', () => {
    const c = charById(curChar);
    if (!c) return;
    const id = 'c' + Date.now().toString(36);
    data.characters.push({ ...c, id, name: c.name + ' 副本', fx: [...(c.fx || [])] });
    data.lines[id] = linesOf(c.id).map((l, idx) => ({
      id: `${id}_${idx}`,
      ...(l.slot ? { slot: l.slot } : {}),
      ...(l.tail ? { tail: l.tail } : {}),
      text: l.text,
    }));
    curChar = id;
    renderAllVoice();
    scheduleSave();
  });

  el('btnDelChar').addEventListener('click', () => {
    const c = charById(curChar);
    if (!c) return;
    const btn = el('btnDelChar');
    if (delArmedId !== c.id) {
      delArmedId = c.id;
      btn.textContent = '再点确认删除';
      clearTimeout(delArmTimer);
      delArmTimer = window.setTimeout(() => {
        delArmedId = null;
        btn.textContent = '删除角色';
      }, 3000);
      return;
    }
    clearTimeout(delArmTimer);
    delArmedId = null;
    btn.textContent = '删除角色';
    data.characters = data.characters.filter((x) => x.id !== c.id);
    delete data.lines[c.id];
    curChar = data.characters[0]?.id || null;
    renderAllVoice();
    scheduleSave();
  });

  async function exportCharWav(c) {
    const ok = await heroVoice.ensureLib();
    if (!ok) throw new Error('音库未加载');
    const list = linesOf(c.id).filter((l) => l.text && l.text.trim());
    if (!list.length) {
      showToast(`「${c.name}」没有台词`, true);
      return 0;
    }
    const files = [];
    for (let i = 0; i < list.length; i++) {
      setStatus(`导出 ${c.name} ${i + 1}/${list.length}`);
      const tailKind = heroVoice.resolveTail(list[i], list[i].slot);
      const rendered = await heroVoice.synthesizePcm(
        list[i].text,
        c,
        (a, b) => {
          setStatus(`导出 ${c.name} ${i + 1}/${list.length} · ${a}/${b} 字`);
        },
        tailKind,
      );
      const wav = heroVoice.encodeWav(rendered.pcm, rendered.sr);
      const stem =
        String(i + 1).padStart(3, '0') +
        '_' +
        (list[i].text.replace(/[\\/:*?"<>|\r\n\t\s]/g, '').slice(0, 12) || 'line');
      files.push({
        name: stem,
        wav: toBase64(wav),
        text: list[i].text,
        voice: c.bank,
        preset: c.preset,
        tone: c.tone !== false,
        fx: (c.fx || []).join(','),
        fxAmt: c.fxAmt ?? 0.8,
        seconds: +(rendered.pcm.length / (rendered.sr || 48000)).toFixed(2),
      });
    }
    const r = await fetch('/api/voice/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ character: c.name, files }),
    }).then((x) => x.json());
    if (!r.ok) throw new Error(r.error || '导出失败');
    return r.count;
  }

  el('exportChar').addEventListener('click', async () => {
    const c = charById(curChar);
    if (!c) return;
    try {
      const n = await exportCharWav(c);
      if (n) showToast(`已导出 ${n} 条到 voice_pack/${c.name}/`);
      setStatus('就绪');
    } catch (e) {
      showToast(e?.message || '导出失败', true);
      setStatus('导出失败');
    }
  });

  el('btnExportAll').addEventListener('click', async () => {
    let total = 0;
    for (const c of data.characters) {
      try {
        total += await exportCharWav(c);
      } catch (e) {
        showToast(e?.message || '导出失败', true);
      }
    }
    showToast(`全部导出完成，共 ${total} 条`);
    setStatus('就绪');
  });

  // ---- Tab 切换与关闭 ----
  const setTab = (tab) => {
    const next = tab === 'lab' ? 'lab' : 'voice';
    curTab = next;
    if (next === 'lab') {
      stopVoicePlayback();
      labCtl.ensureLoaded();
    } else {
      labCtl.pause();
    }
    backdrop.querySelectorAll('.sf-studio-tab').forEach((b) => b.classList.toggle('is-on', b.dataset.tab === next));
    backdrop.querySelectorAll('.sf-st-pane').forEach((p) => p.classList.toggle('is-on', p.dataset.pane === next));
  };

  backdrop.querySelectorAll('.sf-studio-tab').forEach((b) => {
    b.addEventListener('click', () => setTab(b.dataset.tab));
  });

  const close = () => {
    if (disposed) return;
    disposed = true;
    activeStudioOverlay = null;
    clearTimeout(saveTimer);
    clearTimeout(previewTimer);
    clearTimeout(toastTimer);
    clearTimeout(delArmTimer);
    stopVoicePlayback();
    labCtl.dispose();
    window.removeEventListener('keydown', onKey, true);
    backdrop.remove();
    heroVoice.setMuted(false);
    audioHost?.setStudioMuted?.(false);
    heroVoice.reload().catch(() => {});
  };

  const onKey = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (curTab === 'lab' && labCtl.handleKey(e)) {
      return;
    }
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
      e.stopPropagation();
    }
  };

  el('close').addEventListener('click', close);
  window.addEventListener('keydown', onKey, true);

  setTab(initialTab);

  // 拉取最新角色、台词与触发规则并预热音库
  (async () => {
    try {
      const res = await fetch('/api/voice', { cache: 'no-store' });
      const loaded = res.ok ? await res.json() : await heroVoice.ensureData();
      if (disposed) return;
      if (loaded && Array.isArray(loaded.characters)) {
        data = {
          characters: loaded.characters.map((c) => ({
            ...c,
            bank: c.bank === 'ja-nova' ? 'zh-nova' : c.bank || 'zh-nova',
            tone: c.tone !== false,
            toneAmt: c.toneAmt ?? 0.8,
            fx: Array.isArray(c.fx) ? [...c.fx] : [],
            fxAmt: c.fxAmt ?? 0.8,
          })),
          lines: loaded.lines && typeof loaded.lines === 'object' ? loaded.lines : {},
          triggers: normalizeTriggers(loaded.triggers || heroVoice.getTriggers()),
        };
        heroVoice.syncData(data);
      }
      if (!data.characters.length) {
        data.characters.push({
          id: 'c_default',
          name: '默认角色',
          bank: 'zh-nova',
          preset: 'peppy',
          baseHz: 420,
          speed: 10,
          textRate: 12,
          volume: 0.9,
          tone: true,
          toneAmt: 0.8,
          fx: [],
          fxAmt: 0.8,
        });
        data.lines.c_default = [{ id: 'l1', slot: 'select', text: '大家好，欢迎来到神人联盟！' }];
      }
      curChar = data.characters[0].id;
      renderAllVoice();
      setStatus('就绪');
      heroVoice
        .ensureLib((msg) => {
          if (!disposed) el('loadNote').textContent = msg;
        })
        .then((ok) => {
          if (!disposed) {
            el('loadNote').textContent = ok
              ? '本地 Animalese 音库已就绪，点击任意台词或调整参数即可试听。'
              : '音库预热失败，点击试听时将自动重试。';
          }
        })
        .catch(() => {});
    } catch {
      if (!disposed) {
        showToast('读取配音数据失败', true);
        setStatus('载入失败');
      }
    }
  })();

  activeStudioOverlay = { close, setTab };
  return activeStudioOverlay;
}
