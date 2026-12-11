// 56-audio-lab-panel.js — 完整版页内「BGM 音频试验台」模块
// 100% 还原 docs/audio-lab.html 的全部能力：
// 曲库搜索/标记筛选、圆形走带/进度/循环、实时频谱+示波器、五档对局状态(1-5快捷键)+强度+过渡、
// 水下并联四档链(0键归干)、迷幻全套湿链(环调+失真+镶边+自动哇音+比特粉碎+颤动+声像+车祸音高坠崖+画面色相滤镜, 6键)、
// 8项手动微调(切自定义)、淡入/淡出/硬切+3种曲线、复制参数 JSON / 录制与导出自动化 / 恢复默认。

const NORMAL = {
  lp: 20000,
  lowShelf: 0,
  shelf: 0,
  drive: 0,
  rev: 0,
  focus: 0,
  duck: 1,
  trem: 0,
};

const STATES = {
  常态: {},
  存活: { lp: 14000, lowShelf: -3.5, shelf: -1.5, rev: 0.07, focus: 0.72, duck: 0.72 },
  濒死: { lp: 700, lowShelf: -4, shelf: -7, rev: 0.62, focus: 0.35, duck: 0.55, trem: 0.22 },
  死亡: {},
  高潮: { shelf: 4.2, drive: 0.34, duck: 1.06 },
};

const STATE_NOTE = {
  常态: '基准：<b>完全不处理</b>，直接放原曲。其他所有状态都是相对它算出来的。',
  存活: '整体<b>退后一层</b>：音量 -3dB，低频收一点，鼓的瞬态被压软，高频略暗 —— 听得到但抢不走注意力。',
  濒死: '音量压到 <b>55%</b>，低通砍到 <b>700Hz</b>，加大混响，再加一点慢速颤动 —— 闷、远、紧。',
  死亡: '对局结束、没有压力，所以<b>不加处理</b>，和常态完全一致（切回来时不会有突兀的变化）。',
  高潮: '高频 +4dB、轻微饱和、音量略抬 —— <b>同一段音乐更亮更厚</b>，用于抢龙、上高地。',
};

const DEFAULTS = {
  state: '常态',
  intensity: 1,
  xition: 1.2,
  water: 0,
  master: 0.85,
  fadeIn: 2.0,
  fadeOut: 3.0,
  curve: 'equal',
  ...NORMAL,
};

const HUE = { 常态: 220, 存活: 158, 濒死: 197, 死亡: 220, 高潮: 24, 自定义: 265 };

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));

const lerp = (a, b, t) => a + (b - a) * t;
const lerpLog = (a, b, t) => Math.exp(lerp(Math.log(a), Math.log(b), t));

function fmtTime(s) {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const x = Math.floor(s % 60);
  return `${m}:${String(x).padStart(2, '0')}`;
}

function makeIR(ctx, seconds, decay, dull) {
  const rate = ctx.sampleRate;
  const len = Math.max(1, Math.floor(rate * seconds));
  const buf = ctx.createBuffer(2, len, rate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let l = 0;
    for (let i = 0; i < len; i++) {
      const x = i / len;
      const n = (Math.random() * 2 - 1) * Math.pow(1 - x, decay);
      if (dull) {
        l += (n - l) * 0.12;
        d[i] = l * 1.6;
      } else {
        d[i] = n;
      }
    }
    const fade = Math.floor(rate * 0.006);
    for (let i = 0; i < Math.min(fade, len); i++) d[i] *= i / fade;
  }
  return buf;
}

function driveCurve(amount) {
  const n = 2048;
  const c = new Float32Array(n);
  const th = 1 - amount * 0.65;
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    const a = Math.abs(x);
    const sgn = x < 0 ? -1 : 1;
    const y = a <= th ? a : th + (1 - th) * Math.tanh((a - th) / (1 - th));
    c[i] = sgn * y;
  }
  return c;
}

function crushCurve(levels) {
  const n = 1024;
  const c = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    c[i] = Math.round(x * levels) / levels;
  }
  return c;
}

export const AUDIO_LAB_STYLES = `
/* 完整版 BGM 音频试验台样式（全部限定在 .sf-lab-root 下） */
.sf-lab-root{
  --lab-amp:0;
  grid-template-columns:252px minmax(0,1fr);
}
.sf-lab-root.is-tripping{
  filter:hue-rotate(calc(var(--lab-amp)*140deg))
         saturate(calc(1 + var(--lab-amp)*2.2))
         contrast(calc(1 + var(--lab-amp)*.28));
  animation:sfLabTripHue 11s linear infinite;
}
@keyframes sfLabTripHue{
  from{filter:hue-rotate(calc(var(--lab-amp)*-70deg)) saturate(calc(1 + var(--lab-amp)*2.2)) contrast(calc(1 + var(--lab-amp)*.28))}
  to  {filter:hue-rotate(calc(var(--lab-amp)*290deg)) saturate(calc(1 + var(--lab-amp)*2.2)) contrast(calc(1 + var(--lab-amp)*.28))}
}

.sf-lab-side{border-right:1px solid var(--st-line);display:flex;flex-direction:column;min-height:0;background:var(--st-panel)}
.sf-lab-shead{padding:10px 12px 8px;border-bottom:1px solid var(--st-line)}
.sf-lab-shead input{
  width:100%;background:var(--st-panel2);border:1px solid var(--st-line);border-radius:7px;
  padding:6px 9px;font-size:12.5px;outline:none;color:var(--st-txt);
}
.sf-lab-shead input:focus{border-color:var(--st-accent)}
.sf-lab-sfilter{display:flex;gap:6px;margin-top:8px}
.sf-lab-sfilter button{
  flex:1;font-size:11.5px;padding:4px 0;border-radius:6px;border:1px solid var(--st-line);
  color:var(--st-dim);background:var(--st-panel2);
}
.sf-lab-sfilter button.is-on{border-color:var(--st-accent);color:#d8c9ff;background:rgba(166,120,255,.14)}
.sf-lab-list{overflow-y:auto;flex:1;padding:4px 0}
.sf-lab-sitem{
  padding:7px 12px;cursor:pointer;border-left:2px solid transparent;
  display:flex;align-items:center;gap:6px;
}
.sf-lab-sitem:hover{background:#1f1736}
.sf-lab-sitem.is-on{background:rgba(166,120,255,.14);border-left-color:var(--st-accent)}
.sf-lab-sitem .tt{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px}
.sf-lab-sitem .al{color:#6b6092;font-size:10.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:74px}
.sf-lab-mk{
  font-size:9.5px;font-weight:700;padding:0 4px;border-radius:3px;border:1px solid rgba(166,120,255,.45);
  line-height:14px;flex:0 0 auto;color:#d8c9ff;background:rgba(166,120,255,.14);
}
.sf-lab-mk[data-m="飞车"]{color:#f7c79a;border-color:rgba(240,138,74,.55);background:rgba(240,138,74,.16)}
.sf-lab-mk[data-m="olo"]{color:#9fe6f5;border-color:rgba(95,216,232,.55);background:rgba(95,216,232,.16)}

.sf-lab-stage{overflow-y:auto;padding:12px 16px 22px;display:flex;flex-direction:column;gap:10px;min-height:0}
.sf-lab-stage > *{flex:0 0 auto}
.sf-lab-card{background:var(--st-panel);border:1px solid var(--st-line);border-radius:12px;padding:11px 14px}
.sf-lab-card h3{font-size:11px;font-weight:700;letter-spacing:1px;color:#7a6fa3;margin:0 0 9px}

.sf-lab-transport{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.sf-lab-play{
  width:40px;height:40px;border-radius:50%;background:var(--st-accent);color:#0d0a16;
  display:grid;place-items:center;flex:0 0 auto;
}
.sf-lab-play:hover{filter:brightness(1.1)}
.sf-lab-play svg{width:17px;height:17px;fill:currentColor}
.sf-lab-now{min-width:0;flex:1}
.sf-lab-now .n1{font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sf-lab-now .n2{font-size:11.5px;color:var(--st-dim);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sf-lab-seek{flex:1 0 210px}
.sf-lab-time{font-size:11.5px;color:var(--st-dim);font-variant-numeric:tabular-nums;white-space:nowrap}
.sf-lab-loop{font-size:11.5px;color:var(--st-dim);display:flex;align-items:center;gap:5px;cursor:pointer}

.sf-lab-scopewrap{position:relative;border-radius:12px;overflow:hidden;background:#0b0813;border:1px solid var(--st-line)}
.sf-lab-scope{display:block;width:100%;height:132px}
.sf-lab-scopetag{position:absolute;left:12px;top:9px;font-size:10.5px;color:#6b6092;letter-spacing:.5px}
.sf-lab-scopetag b{color:#9b91bd;font-weight:600}

.sf-lab-states{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.sf-lab-st{
  position:relative;padding:8px 10px 9px;border-radius:10px;text-align:left;
  border:1px solid var(--st-line);background:var(--st-panel2);transition:.14s;overflow:hidden;
}
.sf-lab-st:hover{border-color:#4a3c78;transform:translateY(-1px)}
.sf-lab-st .sn{font-size:13.5px;font-weight:600;letter-spacing:.5px;display:flex;align-items:center;gap:6px}
.sf-lab-st .sd{font-size:10.5px;color:#7a6fa3;margin-top:3px;line-height:1.45}
.sf-lab-st .key{
  position:absolute;right:8px;top:7px;font-size:9.5px;color:#5a4e84;
  border:1px solid #322852;border-radius:4px;padding:0 4px;line-height:13px;
}
.sf-lab-st.is-on{border-color:var(--st-accent);background:rgba(166,120,255,.15)}
.sf-lab-st.is-on .sn{color:#d8c9ff}
.sf-lab-st.is-on .sd{color:#a89ad0}
.sf-lab-st[data-s="存活"].is-on{border-color:#4fe0a8;background:rgba(79,224,168,.13)}
.sf-lab-st[data-s="存活"].is-on .sn{color:#8ff0cb}
.sf-lab-st[data-s="濒死"].is-on{border-color:#7fb8ff;background:rgba(127,184,255,.14)}
.sf-lab-st[data-s="濒死"].is-on .sn{color:#a8d4ff}
.sf-lab-st[data-s="高潮"].is-on{border-color:#f08a4a;background:rgba(240,138,74,.14)}
.sf-lab-st[data-s="高潮"].is-on .sn{color:#f7c79a}
.sf-lab-st[data-s="死亡"].is-on{border-color:#7a6fa3;background:rgba(122,111,163,.15)}
.sf-lab-st[data-s="死亡"].is-on .sn{color:#cabfe0}

.sf-lab-fader{display:flex;align-items:center;gap:12px}
.sf-lab-fader .lbl{font-size:11.5px;color:var(--st-dim);width:54px;flex:0 0 auto}
.sf-lab-fader .val{font-size:12px;font-variant-numeric:tabular-nums;width:62px;text-align:right;color:#cabfe0;flex:0 0 auto}
.sf-lab-root input[type=range]{-webkit-appearance:none;appearance:none;background:transparent;height:22px;flex:1;min-width:72px}
.sf-lab-root input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:3px;background:#322852}
.sf-lab-root input[type=range]::-webkit-slider-thumb{
  -webkit-appearance:none;width:14px;height:14px;border-radius:50%;
  background:#e3daf7;border:2px solid #0d0a16;margin-top:-5px;box-shadow:0 0 0 1px #4a3c78;
}
.sf-lab-root input[type=range].water::-webkit-slider-runnable-track{
  height:8px;border-radius:4px;background:linear-gradient(90deg,#322852,#2a6b7a 60%,#5fd8e8);
}
.sf-lab-root input[type=range].trip::-webkit-slider-runnable-track{
  height:8px;border-radius:4px;background:linear-gradient(90deg,#322852,#8b5cf6 45%,#c74a86 80%,#e8a94a);
}

.sf-lab-sw{position:relative;width:34px;height:18px;flex:0 0 auto;cursor:pointer}
.sf-lab-sw input{position:absolute;opacity:0;width:0;height:0}
.sf-lab-sw i{position:absolute;inset:0;border-radius:9px;background:#322852;transition:.16s}
.sf-lab-sw i::after{
  content:'';position:absolute;left:2px;top:2px;width:14px;height:14px;
  border-radius:50%;background:#9b91bd;transition:.16s;
}
.sf-lab-sw input:checked + i{background:rgba(166,120,255,.6)}
.sf-lab-sw input:checked + i::after{transform:translateX(16px);background:#f0e9ff}

.sf-lab-snote{
  margin-top:10px;padding:8px 10px;border-radius:8px;background:#120d1d;
  border:1px solid #241c3e;font-size:11.5px;color:#9b91bd;line-height:1.6;
}
.sf-lab-snote b{color:#cabfe0}
.sf-lab-kv4{display:grid;grid-template-columns:repeat(4,1fr);gap:2px 16px}
.sf-lab-kv{display:flex;align-items:center;gap:8px;margin-bottom:6px}
.sf-lab-kv label{font-size:11px;color:var(--st-dim);width:56px;flex:0 0 auto}
.sf-lab-kv .v{font-size:11px;color:#cabfe0;width:48px;text-align:right;font-variant-numeric:tabular-nums;flex:0 0 auto}
.sf-lab-cols{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.sf-lab-sel{
  flex:1;background:var(--st-panel2);border:1px solid var(--st-line);
  border-radius:7px;padding:5px 8px;font-size:12px;outline:none;color:var(--st-txt);
}

@media (max-width:1180px){
  .sf-lab-root{grid-template-columns:210px minmax(0,1fr)}
  .sf-lab-states{grid-template-columns:repeat(3,1fr)}
  .sf-lab-cols{grid-template-columns:1fr}
  .sf-lab-kv4{grid-template-columns:repeat(2,1fr)}
}
@media (max-width:720px){
  .sf-lab-root{grid-template-columns:1fr;grid-template-rows:170px 1fr}
  .sf-lab-side{border-right:0;border-bottom:1px solid var(--st-line)}
  .sf-lab-states{grid-template-columns:repeat(2,1fr)}
}
`;

export function mountAudioLabPanel(rootEl, { setStatus, showToast, getIsActive }) {
  rootEl.classList.add('sf-lab-root');
  rootEl.innerHTML = `
    <div class="sf-lab-side">
      <div class="sf-lab-shead">
        <input type="text" data-lab="q" placeholder="搜索标题 / 专辑 / 标记…">
        <div class="sf-lab-sfilter">
          <button type="button" data-f="marked" class="is-on">只看标记</button>
          <button type="button" data-f="all">全部</button>
        </div>
      </div>
      <div class="sf-lab-list" data-lab="list"></div>
    </div>

    <div class="sf-lab-stage">
      <div class="sf-lab-card sf-lab-transport">
        <button type="button" class="sf-lab-play" data-lab="btnPlay" title="播放 / 暂停 (空格)">
          <svg data-lab="icoPlay" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
        </button>
        <div class="sf-lab-now">
          <div class="n1" data-lab="nowTitle">未载入曲目</div>
          <div class="n2" data-lab="nowSub">从左侧选一首，支持五档对局状态 / 水下 / 迷幻 / 实时频谱</div>
        </div>
        <input type="range" class="sf-lab-seek" data-lab="seek" min="0" max="1000" value="0" step="1" disabled>
        <span class="sf-lab-time" data-lab="time">0:00 / 0:00</span>
        <label class="sf-lab-loop"><input type="checkbox" data-lab="loop" checked> 循环</label>
      </div>

      <div class="sf-lab-scopewrap">
        <canvas class="sf-lab-scope" data-lab="scope"></canvas>
        <div class="sf-lab-scopetag">实时频谱 · <b data-lab="scopeMode">常态</b></div>
      </div>

      <div class="sf-lab-card">
        <h3>对局状态（数字键 1–5 切换 · 6 迷幻 · 0 水面）</h3>
        <div class="sf-lab-states" data-lab="states">
          <button type="button" class="sf-lab-st" data-s="常态"><span class="key">1</span>
            <div class="sn">常态</div><div class="sd">不加任何特效，原样播放</div></button>
          <button type="button" class="sf-lab-st" data-s="存活"><span class="key">2</span>
            <div class="sn">存活</div><div class="sd">整体退后，压掉鼓点瞬态，留出专注空间</div></button>
          <button type="button" class="sf-lab-st" data-s="濒死"><span class="key">3</span>
            <div class="sn">濒死</div><div class="sd">音量变小、声音发闷，紧张压抑</div></button>
          <button type="button" class="sf-lab-st" data-s="死亡"><span class="key">4</span>
            <div class="sn">死亡</div><div class="sd">没有对局压力，原样放音乐</div></button>
          <button type="button" class="sf-lab-st" data-s="高潮"><span class="key">5</span>
            <div class="sn">高潮</div><div class="sd">抢龙 / 上高地，提亮加厚</div></button>
        </div>

        <div class="sf-lab-fader" style="margin-top:11px">
          <span class="lbl">强度</span>
          <input type="range" data-lab="intensity" min="0" max="1" step="0.01" value="1">
          <span class="val" data-lab="intensityV">100%</span>
        </div>
        <div class="sf-lab-fader" style="margin-top:5px">
          <span class="lbl">过渡</span>
          <input type="range" data-lab="xition" min="0.1" max="8" step="0.1" value="1.2">
          <span class="val" data-lab="xitionV">1.2s</span>
        </div>
        <div class="sf-lab-snote" data-lab="stateNote"></div>
      </div>

      <div class="sf-lab-card">
        <h3>环境特效（可与任意状态叠加）</h3>
        <div class="sf-lab-fader">
          <span class="lbl">水下</span>
          <input type="range" class="water" data-lab="water" min="0" max="1" step="0.01" value="0">
          <span class="val" data-lab="waterV">0%</span>
        </div>
        <div class="sf-st-btnrow">
          <button type="button" class="sf-st-btn" data-w="0">干</button>
          <button type="button" class="sf-st-btn" data-w="0.55">入水</button>
          <button type="button" class="sf-st-btn" data-w="0.9">水下</button>
          <button type="button" class="sf-st-btn" data-w="1">溺水</button>
        </div>

        <div class="sf-lab-fader" style="margin-top:11px">
          <span class="lbl">迷幻</span>
          <label class="sf-lab-sw"><input type="checkbox" data-lab="tripOn"><i></i></label>
          <input type="range" class="trip" data-lab="trippy" min="0" max="1" step="0.01" value="0">
          <span class="val" data-lab="trippyV">0%</span>
        </div>
      </div>

      <div class="sf-lab-card">
        <h3>手动微调（改动自动切为「自定义」）</h3>
        <div class="sf-lab-kv4">
          <div class="sf-lab-kv"><label>低通</label><input type="range" data-lab="lp" min="200" max="20000" step="10" value="20000"><span class="v" data-lab="lpV">20kHz</span></div>
          <div class="sf-lab-kv"><label>低频搁架</label><input type="range" data-lab="lowShelf" min="-9" max="9" step="0.1" value="0"><span class="v" data-lab="lowShelfV">0dB</span></div>
          <div class="sf-lab-kv"><label>高频搁架</label><input type="range" data-lab="shelf" min="-9" max="9" step="0.1" value="0"><span class="v" data-lab="shelfV">0dB</span></div>
          <div class="sf-lab-kv"><label>饱和</label><input type="range" data-lab="drive" min="0" max="1" step="0.01" value="0"><span class="v" data-lab="driveV">0%</span></div>
          <div class="sf-lab-kv"><label>混响</label><input type="range" data-lab="rev" min="0" max="1" step="0.01" value="0"><span class="v" data-lab="revV">0%</span></div>
          <div class="sf-lab-kv"><label>瞬态压制</label><input type="range" data-lab="focus" min="0" max="1" step="0.01" value="0"><span class="v" data-lab="focusV">0%</span></div>
          <div class="sf-lab-kv"><label>音量</label><input type="range" data-lab="duck" min="0.2" max="1.2" step="0.01" value="1"><span class="v" data-lab="duckV">0dB</span></div>
          <div class="sf-lab-kv"><label>颤动</label><input type="range" data-lab="trem" min="0" max="0.6" step="0.01" value="0"><span class="v" data-lab="tremV">0%</span></div>
        </div>
      </div>

      <div class="sf-lab-cols">
        <div class="sf-lab-card">
          <h3>淡入 / 淡出</h3>
          <div class="sf-lab-fader">
            <span class="lbl">淡入</span>
            <input type="range" data-lab="fadeIn" min="0.2" max="12" step="0.1" value="2">
            <span class="val" data-lab="fadeInV">2.0s</span>
          </div>
          <div class="sf-lab-fader" style="margin-top:5px">
            <span class="lbl">淡出</span>
            <input type="range" data-lab="fadeOut" min="0.2" max="12" step="0.1" value="3">
            <span class="val" data-lab="fadeOutV">3.0s</span>
          </div>
          <div class="sf-lab-fader" style="margin-top:5px">
            <span class="lbl">曲线</span>
            <select class="sf-lab-sel" data-lab="curve">
              <option value="equal">等功率（推荐，听感最匀）</option>
              <option value="linear">线性</option>
              <option value="exp">指数（尾巴更长）</option>
            </select>
          </div>
          <div class="sf-st-btnrow">
            <button type="button" class="sf-st-btn" data-lab="btnFadeIn">淡入</button>
            <button type="button" class="sf-st-btn" data-lab="btnFadeOut">淡出</button>
            <button type="button" class="sf-st-btn" data-lab="btnCut">硬切</button>
          </div>
          <div class="sf-st-note">淡入淡出走主音量包络，与状态切换互不干扰。</div>
        </div>

        <div class="sf-lab-card">
          <h3>带走 / 复现</h3>
          <div class="sf-st-btnrow">
            <button type="button" class="sf-st-btn primary" data-lab="btnCopy">复制参数 JSON</button>
            <button type="button" class="sf-st-btn" data-lab="btnRec">● 开始录制</button>
            <button type="button" class="sf-st-btn" data-lab="btnRecExport" disabled>导出录制</button>
            <button type="button" class="sf-st-btn" data-lab="btnReset">恢复默认</button>
          </div>
          <div class="sf-st-note">
            <b>实现方式：</b>单条信号链，状态 = 一组参数目标，切换时所有参数按「过渡」时长一起插值，无相位抵消与音量跳变；支持叠加水下并联链、迷幻湿链与事件录制导出。
          </div>
        </div>
      </div>
    </div>
  `;

  const $ = (k) => rootEl.querySelector(`[data-lab="${k}"]`);

  let P = { ...DEFAULTS };
  try {
    const saved = JSON.parse(localStorage.getItem('lab_params2') || '{}');
    P = { ...P, ...saved };
  } catch {}
  const saveParams = () => {
    try {
      localStorage.setItem('lab_params2', JSON.stringify(P));
    } catch {}
  };

  function resolveState(name, intensity) {
    const s = STATES[name] || {};
    const k = intensity === undefined ? P.intensity : intensity;
    const g = (key) => (s[key] === undefined ? NORMAL[key] : s[key]);
    return {
      lp: lerpLog(NORMAL.lp, g('lp'), k),
      lowShelf: lerp(NORMAL.lowShelf, g('lowShelf'), k),
      shelf: lerp(NORMAL.shelf, g('shelf'), k),
      drive: lerp(NORMAL.drive, g('drive'), k),
      rev: lerp(NORMAL.rev, g('rev'), k),
      focus: lerp(NORMAL.focus, g('focus'), k),
      duck: lerp(NORMAL.duck, g('duck'), k),
      trem: lerp(NORMAL.trem, g('trem'), k),
    };
  }

  let disposed = false;
  let loaded = false;
  let tracks = [];
  let marks = {};
  let filter = 'marked';
  let q = '';
  let cur = -1;
  let subBase = '';
  let seeking = false;
  let fadeOutPauseTimer = 0;

  // 独立 Audio 实例与专用 AudioContext（关闭工作台时完整释放所有振荡器与连接）
  const au = new Audio();
  au.crossOrigin = 'anonymous';
  au.preload = 'auto';
  au.loop = true;

  let ctx = null;
  let srcNode = null;
  let lp, lowShelf, highShelf, shaper, comp, tremGain, tremAmt, tremLfo;
  let dryGain, revSend, revHall, bus, duckGain;
  let waterLp, waterTrem, waterDry, waterWet, revWater, wLfo, wAmt;
  let tripSend, ringIn, ringOsc, ringDepth, flange, flangeLfo, flangeAmt, flangeFb;
  let wah, wahLfo, wahAmt, tripPan, panLfo, panAmt, tripWet;
  let crush, crushPre, crushPost, tripDrive, tripTrem, trem2Lfo, trem2Amt;
  let master, limiter, analyser;
  let masterTarget = P.master;

  let scopeRaf = 0;
  let scopeRo = null;
  let sctx = null;
  let W = 0;
  let H = 0;
  const freqData = new Uint8Array(1024);
  const timeData = new Uint8Array(2048);

  // 迷幻状态
  let trippy = 0;
  let trippyTarget = 0;
  let tripRaf = 0;
  let tripLast = 0;
  const TRIP_RISE = 6;
  const TRIP_FALL = 3;
  let tripClock = 0;
  let tripTick = 0;
  let glitchAt = 0;
  let glitchT = 0;
  let glitchLen = 0;
  let glitchPow = 0;
  let crashAt = 0;
  let crashT = 0;
  let crashLen = 0;
  let crushLvl = 512;
  let driveLvl = 0;
  let tripAmp = -1;
  let tripPainted = -1;

  // 录制自动化
  let rec = null;
  let lastRec = null;
  const recEvent = (kind, payload) => {
    if (!rec) return;
    rec.events.push({ t: +((performance.now() - rec.t0) / 1000).toFixed(2), kind, ...payload });
  };

  function setParam(param, v, sec) {
    if (!ctx || !param) return;
    const t = ctx.currentTime;
    const tau = Math.max(0.01, sec / 3.2);
    param.cancelScheduledValues(t);
    param.setTargetAtTime(v, t, tau);
  }

  function startScope() {
    const sc = $('scope');
    if (!sc || sctx) return;
    sctx = sc.getContext('2d');
    const fit = () => {
      if (disposed) return;
      const r = sc.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const dpr = window.devicePixelRatio || 1;
      W = r.width;
      H = r.height;
      sc.width = Math.round(W * dpr);
      sc.height = Math.round(H * dpr);
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    scopeRo = new ResizeObserver(fit);
    scopeRo.observe(sc);

    const drawLoop = () => {
      if (disposed) return;
      scopeRaf = requestAnimationFrame(drawLoop);
      if (!sctx || !W || !H) return;
      sctx.clearRect(0, 0, W, H);

      const hue = HUE[P.state] === undefined ? 220 : HUE[P.state];
      const g = sctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, `hsla(${hue} 60% 22% / .5)`);
      g.addColorStop(1, 'rgba(10,8,18,.2)');
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, W, H);

      if (!analyser) return;
      analyser.getByteFrequencyData(freqData);
      analyser.getByteTimeDomainData(timeData);

      const bars = 96;
      const step = Math.max(1, Math.floor((freqData.length * 0.62) / bars));
      const bw = W / bars;
      for (let i = 0; i < bars; i++) {
        let v = 0;
        for (let j = 0; j < step; j++) v = Math.max(v, freqData[i * step + j]);
        const h = (v / 255) * (H * 0.72);
        sctx.fillStyle = `hsla(${hue} 70% ${42 + (v / 255) * 26}% / ${0.28 + (v / 255) * 0.5})`;
        sctx.fillRect(i * bw + 0.6, H - h, bw - 1.2, h);
      }

      sctx.beginPath();
      sctx.lineWidth = 1.4;
      sctx.strokeStyle = `hsla(${hue} 85% 72% / .85)`;
      for (let i = 0; i < timeData.length; i += 4) {
        const x = (i / timeData.length) * W;
        const y = H / 2 + ((timeData[i] - 128) / 128) * (H * 0.3);
        if (i === 0) sctx.moveTo(x, y);
        else sctx.lineTo(x, y);
      }
      sctx.stroke();

      sctx.fillStyle = 'rgba(255,255,255,.12)';
      sctx.fillRect(0, 0, W * Math.min(1, masterTarget || 0), 2);
    };
    scopeRaf = requestAnimationFrame(drawLoop);
  }

  function ensureGraph() {
    if (ctx || disposed) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    ctx = new Ctx();
    srcNode = ctx.createMediaElementSource(au);

    master = ctx.createGain();
    master.gain.value = 0;
    limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -6;
    limiter.knee.value = 8;
    limiter.ratio.value = 8;
    limiter.attack.value = 0.004;
    limiter.release.value = 0.15;
    analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.82;
    master.connect(limiter);
    limiter.connect(analyser);
    analyser.connect(ctx.destination);

    // 主链
    lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 20000;
    lp.Q.value = 0.9;
    lowShelf = ctx.createBiquadFilter();
    lowShelf.type = 'lowshelf';
    lowShelf.frequency.value = 120;
    lowShelf.gain.value = 0;
    highShelf = ctx.createBiquadFilter();
    highShelf.type = 'highshelf';
    highShelf.frequency.value = 3200;
    highShelf.gain.value = 0;
    shaper = ctx.createWaveShaper();
    shaper.curve = driveCurve(0);
    shaper.oversample = '2x';

    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -6;
    comp.knee.value = 8;
    comp.ratio.value = 1;
    comp.attack.value = 0.001;
    comp.release.value = 0.12;

    tremGain = ctx.createGain();
    tremGain.gain.value = 1;
    tremLfo = ctx.createOscillator();
    tremLfo.frequency.value = 0.9;
    tremAmt = ctx.createGain();
    tremAmt.gain.value = 0;
    tremLfo.connect(tremAmt);
    tremAmt.connect(tremGain.gain);
    tremLfo.start();

    dryGain = ctx.createGain();
    dryGain.gain.value = 1;
    revSend = ctx.createGain();
    revSend.gain.value = 0;
    revHall = ctx.createConvolver();
    revHall.buffer = makeIR(ctx, 3.6, 0.55, true);
    bus = ctx.createGain();
    bus.gain.value = 1;
    duckGain = ctx.createGain();
    duckGain.gain.value = 1;

    srcNode.connect(lp);
    lp.connect(lowShelf);
    lowShelf.connect(highShelf);
    highShelf.connect(shaper);
    shaper.connect(comp);
    comp.connect(tremGain);
    tremGain.connect(dryGain);
    dryGain.connect(bus);
    tremGain.connect(revSend);
    revSend.connect(revHall);
    revHall.connect(bus);
    bus.connect(duckGain);
    duckGain.connect(master);

    // 水下并联链
    waterLp = ctx.createBiquadFilter();
    waterLp.type = 'lowpass';
    waterLp.frequency.value = 520;
    waterLp.Q.value = 1.1;
    waterTrem = ctx.createGain();
    waterTrem.gain.value = 1;
    wLfo = ctx.createOscillator();
    wLfo.frequency.value = 0.17;
    wAmt = ctx.createGain();
    wAmt.gain.value = 0.15;
    wLfo.connect(wAmt);
    wAmt.connect(waterTrem.gain);
    wLfo.start();
    waterDry = ctx.createGain();
    waterDry.gain.value = 0;
    waterWet = ctx.createGain();
    waterWet.gain.value = 0;
    revWater = ctx.createConvolver();
    revWater.buffer = makeIR(ctx, 1.8, 1.1, true);
    srcNode.connect(waterLp);
    waterLp.connect(waterTrem);
    waterTrem.connect(waterDry);
    waterDry.connect(bus);
    waterTrem.connect(waterWet);
    waterWet.connect(revWater);
    revWater.connect(bus);

    // 迷幻并联湿链
    tripSend = ctx.createGain();
    tripSend.gain.value = 0;
    ringIn = ctx.createGain();
    ringIn.gain.value = 0.55;
    ringOsc = ctx.createOscillator();
    ringOsc.type = 'sine';
    ringOsc.frequency.value = 70;
    ringDepth = ctx.createGain();
    ringDepth.gain.value = 0;
    ringOsc.connect(ringDepth);
    ringDepth.connect(ringIn.gain);
    ringOsc.start();

    crushPre = ctx.createGain();
    crushPre.gain.value = 3.5;
    crush = ctx.createWaveShaper();
    crush.curve = crushCurve(512);
    crush.oversample = '4x';
    crushPost = ctx.createGain();
    crushPost.gain.value = 1 / 3.5;

    tripDrive = ctx.createWaveShaper();
    tripDrive.curve = driveCurve(0);
    tripDrive.oversample = '2x';

    flange = ctx.createDelay(0.08);
    flange.delayTime.value = 0.013;
    flangeLfo = ctx.createOscillator();
    flangeLfo.type = 'sine';
    flangeLfo.frequency.value = 0.2;
    flangeAmt = ctx.createGain();
    flangeAmt.gain.value = 0;
    flangeLfo.connect(flangeAmt);
    flangeAmt.connect(flange.delayTime);
    flangeLfo.start();
    flangeFb = ctx.createGain();
    flangeFb.gain.value = 0;
    flange.connect(flangeFb);
    flangeFb.connect(flange);

    wah = ctx.createBiquadFilter();
    wah.type = 'peaking';
    wah.frequency.value = 1200;
    wah.Q.value = 3;
    wah.gain.value = 0;
    wahLfo = ctx.createOscillator();
    wahLfo.type = 'sine';
    wahLfo.frequency.value = 0.3;
    wahAmt = ctx.createGain();
    wahAmt.gain.value = 0;
    wahLfo.connect(wahAmt);
    wahAmt.connect(wah.frequency);
    wahLfo.start();

    tripTrem = ctx.createGain();
    tripTrem.gain.value = 1;
    trem2Lfo = ctx.createOscillator();
    trem2Lfo.type = 'sine';
    trem2Lfo.frequency.value = 1.4;
    trem2Amt = ctx.createGain();
    trem2Amt.gain.value = 0;
    trem2Lfo.connect(trem2Amt);
    trem2Amt.connect(tripTrem.gain);
    trem2Lfo.start();

    tripPan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (tripPan) {
      panLfo = ctx.createOscillator();
      panLfo.type = 'sine';
      panLfo.frequency.value = 0.25;
      panAmt = ctx.createGain();
      panAmt.gain.value = 0;
      panLfo.connect(panAmt);
      panAmt.connect(tripPan.pan);
      panLfo.start();
    }
    tripWet = ctx.createGain();
    tripWet.gain.value = 0;

    tremGain.connect(tripSend);
    tripSend.connect(ringIn);
    ringIn.connect(tripDrive);
    tripDrive.connect(flange);
    flange.connect(wah);
    wah.connect(crushPre);
    crushPre.connect(crush);
    crush.connect(crushPost);
    crushPost.connect(tripTrem);
    if (tripPan) {
      tripTrem.connect(tripPan);
      tripPan.connect(tripWet);
    } else {
      tripTrem.connect(tripWet);
    }
    tripWet.connect(duckGain);

    applyAll(0.001);
    startScope();
  }

  function applyAll(sec) {
    if (!ctx) return;
    const s = Math.max(0.001, sec || P.xition);
    setParam(lp.frequency, P.lp, s);
    setParam(lowShelf.gain, P.lowShelf, s);
    setParam(highShelf.gain, P.shelf, s);
    shaper.curve = driveCurve(P.drive);
    setParam(comp.threshold, -6 - P.focus * 20, s);
    setParam(comp.ratio, 1 + P.focus * 3.2, s);
    setParam(tremGain.gain, 1 - P.trem * 0.5, s);
    setParam(tremAmt.gain, P.trem * 0.5, s);
    const dryW = 1 - P.water;
    setParam(dryGain.gain, dryW * (1 - P.rev) * P.duck * (1 - trippy * 0.55), s);
    setParam(revSend.gain, dryW * P.rev * P.duck, s);
    setParam(duckGain.gain, 1, s);
    setParam(waterLp.frequency, 520, s);
    setParam(waterDry.gain, P.water * 0.78 * P.duck, s);
    setParam(waterWet.gain, P.water * 0.26 * P.duck, s);
  }

  function fadeTo(target, sec) {
    if (!ctx || !master) return;
    const now = ctx.currentTime;
    const from = master.gain.value;
    const dur = Math.max(0.02, sec);
    const n = 32;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(from, now);
    for (let i = 1; i <= n; i++) {
      const x = i / n;
      const k =
        P.curve === 'linear' ? x : P.curve === 'exp' ? Math.pow(x, 3) : Math.sin((Math.PI / 2) * x);
      master.gain.linearRampToValueAtTime(from + (target - from) * k, now + dur * x);
    }
    masterTarget = target;
  }

  function setCrush(levels) {
    if (!crush || levels === crushLvl) return;
    crushLvl = levels;
    crush.curve = crushCurve(levels);
  }

  function applyTrippy(t) {
    if (!ctx || !tripSend) return;
    const clk = tripClock;
    if (t > 0.28 && clk > glitchAt) {
      glitchPow = 0.55 + Math.random() * 0.45;
      glitchLen = 0.1 + Math.random() * 0.34;
      glitchT = clk;
      glitchAt = clk + 0.45 + Math.random() * Math.max(0.35, 2.2 - t * 1.5);
    }
    const gLive = glitchT > 0 && clk - glitchT < glitchLen;
    const gk = gLive ? glitchPow : 0;

    const tide = 0.62 + 0.38 * Math.sin(clk * (0.5 + t * 1.6) - 1.2);
    tripSend.gain.value = t * (0.26 + 0.74 * tide) * (1 + gk * 0.5);
    tripWet.gain.value = t * 0.58;
    dryGain.gain.value = (1 - P.water) * (1 - P.rev) * P.duck * (1 - t * 0.55);

    ringOsc.frequency.value = 55 + t * 640 + Math.sin(clk * 0.83) * 130 * t;
    ringDepth.gain.value = t * (0.58 + 0.24 * Math.sin(clk * 1.9));

    const dv = Math.round(Math.min(1, t + gk * 0.3) * 20) / 20;
    if (dv !== driveLvl) {
      driveLvl = dv;
      tripDrive.curve = driveCurve(dv * 0.95);
    }
    setCrush(Math.max(12, Math.round(256 - Math.min(1, t + gk * 0.5) * 240)));

    flangeAmt.gain.value = t * 0.005;
    flangeFb.gain.value = Math.min(0.16, t * 0.14 + gk * 0.02);
    flangeLfo.frequency.value = 0.12 + t * 0.55;

    wah.frequency.value = 700 + t * 1800;
    wah.Q.value = 1.4 + t * 4.5;
    wah.gain.value = t * 18;
    wahAmt.gain.value = t * 900;
    wahLfo.frequency.value = 0.22 + t * 2.4;

    trem2Lfo.frequency.value = 0.9 + t * 5.6;
    trem2Amt.gain.value = t * (0.42 + 0.3 * t);

    if (tripPan) {
      panAmt.gain.value = Math.min(1, t * 0.95 + gk * 0.8);
      panLfo.frequency.value = 0.18 + t * 0.85;
    }

    if (t > 0.4 && clk > crashAt) {
      crashLen = 0.45 + Math.random() * 0.55;
      crashT = clk;
      crashAt = clk + 2.6 + Math.random() * 3.4;
    }
    let dip = 0;
    if (crashT > 0 && clk - crashT < crashLen) {
      dip = Math.sin((Math.PI * (clk - crashT)) / crashLen) * (0.5 + 0.4 * t);
    }

    if (t > 0.0005) {
      let rate = 1 - t * 0.2 + Math.sin(clk * 2.4) * 0.085 * t;
      rate *= 1 - dip;
      au.playbackRate = Math.max(0.26, Math.min(2, rate));
    } else if (au.playbackRate !== 1) {
      au.playbackRate = 1;
    }
  }

  function applyTripVisual(t) {
    const qVal = Math.round(Math.max(0, Math.min(1, t)) * 50) / 50;
    if (qVal === tripAmp) return;
    tripAmp = qVal;
    const on = qVal > 0.004;
    rootEl.classList.toggle('is-tripping', on);
    rootEl.style.setProperty('--lab-amp', on ? qVal.toFixed(2) : '0');
  }

  function paintTrip(force = false) {
    if (!force && Math.abs(trippy - tripPainted) < 0.005) return;
    tripPainted = trippy;
    const rangeEl = $('trippy');
    const valEl = $('trippyV');
    const onEl = $('tripOn');
    if (rangeEl && document.activeElement !== rangeEl) rangeEl.value = trippy.toFixed(2);
    if (valEl) valEl.textContent = `${Math.round(trippy * 100)}%`;
    if (onEl) onEl.checked = trippyTarget > 0;
  }

  function tripLoop(ms) {
    if (disposed) return;
    if (!tripLast) tripLast = ms;
    const dt = Math.min(0.12, (ms - tripLast) / 1000);
    tripLast = ms;
    tripClock += dt;
    if (trippy < trippyTarget) trippy = Math.min(trippyTarget, trippy + dt / TRIP_RISE);
    else if (trippy > trippyTarget) trippy = Math.max(trippyTarget, trippy - dt / TRIP_FALL);

    if (ms - tripTick < 80) {
      tripRaf = requestAnimationFrame(tripLoop);
      return;
    }
    tripTick = ms;

    applyTrippy(trippy);
    applyTripVisual(trippy);
    paintTrip();

    if (trippy === 0 && trippyTarget === 0) {
      tripRaf = 0;
      tripLast = 0;
      tripTick = 0;
      glitchAt = crashAt = glitchT = crashT = 0;
      return;
    }
    tripRaf = requestAnimationFrame(tripLoop);
  }

  function startTrip() {
    ensureGraph();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (!tripRaf) {
      tripLast = 0;
      tripRaf = requestAnimationFrame(tripLoop);
    }
  }

  function setTrip(v, instant = false) {
    v = Math.max(0, Math.min(1, Number(v) || 0));
    trippyTarget = v;
    if (instant) trippy = v;
    if (v > 0) startTrip();
    paintTrip(true);
    if (instant) {
      applyTrippy(trippy);
      applyTripVisual(trippy);
    }
  }

  // ---- UI 同步 ----
  const manualFormatters = {
    lp: (v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}kHz` : `${Math.round(v)}Hz`),
    lowShelf: (v) => `${v > 0 ? '+' : ''}${v.toFixed(1)}dB`,
    shelf: (v) => `${v > 0 ? '+' : ''}${v.toFixed(1)}dB`,
    drive: (v) => `${Math.round(v * 100)}%`,
    rev: (v) => `${Math.round(v * 100)}%`,
    focus: (v) => `${Math.round(v * 100)}%`,
    duck: (v) => `${v <= 0.001 ? '-∞' : (20 * Math.log10(v)).toFixed(1)}dB`,
    trem: (v) => `${Math.round(v * 100)}%`,
  };

  function syncSliders() {
    for (const k of Object.keys(manualFormatters)) {
      const inp = $(k);
      const out = $(k + 'V');
      if (inp) inp.value = String(P[k]);
      if (out) out.textContent = manualFormatters[k](P[k]);
    }
  }

  function syncStateButtons() {
    rootEl.querySelectorAll('.sf-lab-st').forEach((b) => {
      b.classList.toggle('is-on', b.dataset.s === P.state);
    });
  }

  function syncUI() {
    syncStateButtons();
    syncSliders();
    $('intensity').value = String(P.intensity);
    $('intensityV').textContent = `${Math.round(P.intensity * 100)}%`;
    $('xition').value = String(P.xition);
    $('xitionV').textContent = `${P.xition.toFixed(1)}s`;
    $('water').value = String(P.water);
    $('waterV').textContent = `${Math.round(P.water * 100)}%`;
    $('fadeIn').value = String(P.fadeIn);
    $('fadeInV').textContent = `${P.fadeIn.toFixed(1)}s`;
    $('fadeOut').value = String(P.fadeOut);
    $('fadeOutV').textContent = `${P.fadeOut.toFixed(1)}s`;
    $('curve').value = P.curve;
    const label =
      P.water > 0.75 ? `${P.state} + 溺水` : P.water > 0.15 ? `${P.state} + 水下` : P.state;
    $('scopeMode').textContent = label;
    $('stateNote').innerHTML =
      P.state === '自定义'
        ? '当前是<b>手动微调</b>的结果，点上面任一状态可以回到预设。'
        : STATE_NOTE[P.state] || '';
  }

  // ---- 曲库 ----
  function renderList() {
    const box = $('list');
    const key = q.trim().toLowerCase();
    const list = tracks.filter((t) => {
      if (filter === 'marked' && !(marks[t.file] || []).length) return false;
      if (!key) return true;
      return `${t.title || ''} ${t.artist || ''} ${t.album || ''} ${t.file} ${(marks[t.file] || []).join(' ')}`
        .toLowerCase()
        .includes(key);
    });
    if (!list.length) {
      box.innerHTML =
        filter === 'marked'
          ? '<div style="padding:16px 14px;font-size:12px;color:#786da1;line-height:1.7">暂无标记曲目，可切到「全部」查看。</div>'
          : '<div style="padding:16px 14px;font-size:12px;color:#786da1">没有匹配的曲目</div>';
      return;
    }
    const curFile = cur >= 0 ? tracks[cur].file : '';
    box.innerHTML = list
      .map((t) => {
        const mk = (marks[t.file] || [])
          .map((m) => `<span class="sf-lab-mk" data-m="${esc(m)}">${esc(m)}</span>`)
          .join('');
        return `<div class="sf-lab-sitem${t.file === curFile ? ' is-on' : ''}" data-f="${esc(t.file)}" title="${esc(t.file)}">
          ${mk}<span class="tt">${esc(t.title || t.file)}</span>
          <span class="al">${esc(t.duration ? fmtTime(t.duration) : t.album || '')}</span>
        </div>`;
      })
      .join('');
  }

  async function ensureLoaded() {
    if (loaded) return;
    loaded = true;
    try {
      const d = await fetch('/api/tracks', { cache: 'no-store' }).then((r) => r.json());
      if (disposed) return;
      tracks = Array.isArray(d.tracks) ? d.tracks : [];
      marks = d.marks || {};
      renderList();
      startScope();
    } catch {
      $('list').innerHTML = '<div style="padding:16px;font-size:12px;color:#ff9dad">曲库加载失败</div>';
    }
  }

  async function play(fadeSec) {
    clearTimeout(fadeOutPauseTimer);
    ensureGraph();
    if (ctx && ctx.state === 'suspended') await ctx.resume().catch(() => {});
    if (!au.src) {
      if (tracks[0]) {
        load(tracks[0].file);
      }
      return;
    }
    try {
      await au.play();
      if (subBase) $('nowSub').textContent = subBase;
      fadeTo(P.master, fadeSec === undefined ? P.fadeIn : fadeSec);
      recEvent('play', { fade: fadeSec === undefined ? P.fadeIn : fadeSec });
      if (cur >= 0) setStatus(`正在试听：${tracks[cur].title || tracks[cur].file}`);
    } catch (e) {
      showToast('播放失败：' + (e?.message || e), true);
    }
  }

  function pause(immediate = false) {
    clearTimeout(fadeOutPauseTimer);
    if (ctx && !immediate) {
      fadeTo(0.0001, 0.07);
      fadeOutPauseTimer = window.setTimeout(() => {
        if (!au.paused) au.pause();
      }, 85);
    } else {
      au.pause();
    }
    recEvent('pause', {});
  }

  function load(file) {
    ensureGraph();
    const i = tracks.findIndex((t) => t.file === file);
    if (i < 0) return;
    cur = i;
    const t = tracks[i];
    au.src = '/audio?f=' + encodeURIComponent(file);
    $('nowTitle').textContent = t.title || t.file;
    subBase = [t.artist, t.album, t.duration ? fmtTime(t.duration) : ''].filter(Boolean).join(' · ') || t.file;
    $('nowSub').textContent = subBase;
    $('seek').disabled = false;
    renderList();
    recEvent('load', { file, title: t.title });
    play(P.fadeIn);
  }

  function setState(name, sec) {
    if (!STATES[name]) return;
    ensureGraph();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    P.state = name;
    Object.assign(P, resolveState(name, P.intensity));
    const dur = sec === undefined ? P.xition : sec;
    applyAll(dur);
    syncUI();
    saveParams();
    recEvent('state', { state: name, intensity: P.intensity, sec: dur });
    showToast(`切到「${name}」${sec === undefined ? `，过渡 ${P.xition.toFixed(1)}s` : ''}`);
  }

  // ---- 事件绑定 ----
  $('q').addEventListener('input', (e) => {
    q = e.target.value;
    renderList();
  });
  rootEl.querySelectorAll('.sf-lab-sfilter button').forEach((b) => {
    b.addEventListener('click', () => {
      filter = b.dataset.f;
      rootEl.querySelectorAll('.sf-lab-sfilter button').forEach((x) => x.classList.toggle('is-on', x === b));
      renderList();
    });
  });
  $('list').addEventListener('click', (e) => {
    const it = e.target.closest('.sf-lab-sitem');
    if (it) load(it.dataset.f);
  });

  $('btnPlay').addEventListener('click', () => {
    if (au.paused) play(P.fadeIn);
    else pause();
  });
  au.addEventListener('play', () => {
    $('icoPlay').innerHTML = '<path d="M7 5h4v14H7zm6 0h4v14h-4z"/>';
  });
  au.addEventListener('pause', () => {
    $('icoPlay').innerHTML = '<path d="M8 5v14l11-7z"/>';
  });
  au.addEventListener('ended', () => {
    $('icoPlay').innerHTML = '<path d="M8 5v14l11-7z"/>';
    if (ctx) fadeTo(0.0001, 0.5);
    recEvent('ended', {});
  });
  au.addEventListener('timeupdate', () => {
    if (!au.duration || !Number.isFinite(au.duration)) return;
    if (!seeking) $('seek').value = String(Math.round((au.currentTime / au.duration) * 1000));
    $('time').textContent = `${fmtTime(au.currentTime)} / ${fmtTime(au.duration)}`;
  });
  au.addEventListener('loadedmetadata', () => {
    $('time').textContent = `0:00 / ${fmtTime(au.duration)}`;
  });
  $('loop').addEventListener('change', (e) => {
    au.loop = e.target.checked;
  });
  $('seek').addEventListener('input', (e) => {
    seeking = true;
    if (au.duration && Number.isFinite(au.duration)) {
      au.currentTime = (Number(e.target.value) / 1000) * au.duration;
    }
  });
  $('seek').addEventListener('change', () => {
    seeking = false;
  });

  $('states').addEventListener('click', (e) => {
    const b = e.target.closest('.sf-lab-st');
    if (b) setState(b.dataset.s);
  });

  $('intensity').addEventListener('input', (e) => {
    P.intensity = parseFloat(e.target.value);
    $('intensityV').textContent = `${Math.round(P.intensity * 100)}%`;
    if (P.state !== '自定义') {
      Object.assign(P, resolveState(P.state, P.intensity));
      applyAll(0.15);
      syncSliders();
    }
    saveParams();
  });

  $('xition').addEventListener('input', (e) => {
    P.xition = parseFloat(e.target.value);
    $('xitionV').textContent = `${P.xition.toFixed(1)}s`;
    saveParams();
  });

  $('water').addEventListener('input', (e) => {
    P.water = parseFloat(e.target.value);
    $('waterV').textContent = `${Math.round(P.water * 100)}%`;
    ensureGraph();
    applyAll(0.1);
    syncUI();
    saveParams();
  });

  rootEl.querySelectorAll('[data-w]').forEach((b) => {
    b.addEventListener('click', () => {
      P.water = parseFloat(b.dataset.w);
      ensureGraph();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      applyAll(0.35);
      syncUI();
      saveParams();
      recEvent('water', { v: P.water });
      showToast(P.water === 0 ? '回到水面' : `水下 ${Math.round(P.water * 100)}%`);
    });
  });

  $('tripOn').addEventListener('change', (e) => {
    if (e.target.checked) setTrip(trippy > 0.02 ? trippy : 1, false);
    else setTrip(0, false);
  });
  $('trippy').addEventListener('input', (e) => {
    const v = parseFloat(e.target.value) || 0;
    trippy = trippyTarget = v;
    if (v > 0) startTrip();
    else paintTrip(true);
    applyTrippy(v);
    applyTripVisual(v);
    $('tripOn').checked = v > 0;
    $('trippyV').textContent = `${Math.round(v * 100)}%`;
  });

  for (const key of Object.keys(manualFormatters)) {
    const inp = $(key);
    if (!inp) continue;
    inp.addEventListener('input', (e) => {
      P[key] = parseFloat(e.target.value);
      P.state = '自定义';
      $(key + 'V').textContent = manualFormatters[key](P[key]);
      ensureGraph();
      applyAll(0.08);
      syncStateButtons();
      $('scopeMode').textContent = '自定义';
      $('stateNote').innerHTML = '当前是<b>手动微调</b>的结果，点上面任一状态可以回到预设。';
      saveParams();
    });
  }

  $('fadeIn').addEventListener('input', (e) => {
    P.fadeIn = parseFloat(e.target.value);
    $('fadeInV').textContent = `${P.fadeIn.toFixed(1)}s`;
    saveParams();
  });
  $('fadeOut').addEventListener('input', (e) => {
    P.fadeOut = parseFloat(e.target.value);
    $('fadeOutV').textContent = `${P.fadeOut.toFixed(1)}s`;
    saveParams();
  });
  $('curve').addEventListener('change', (e) => {
    P.curve = e.target.value;
    saveParams();
  });

  $('btnFadeIn').addEventListener('click', () => {
    ensureGraph();
    if (au.paused) play(P.fadeIn);
    else fadeTo(P.master, P.fadeIn);
    recEvent('fadein', { sec: P.fadeIn });
  });

  $('btnFadeOut').addEventListener('click', () => {
    ensureGraph();
    fadeTo(0.0001, P.fadeOut);
    recEvent('fadeout', { sec: P.fadeOut });
    clearTimeout(fadeOutPauseTimer);
    fadeOutPauseTimer = window.setTimeout(() => {
      if (!au.paused) au.pause();
    }, P.fadeOut * 1000 + 30);
  });

  $('btnCut').addEventListener('click', () => {
    clearTimeout(fadeOutPauseTimer);
    ensureGraph();
    if (ctx && master) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(0, ctx.currentTime);
    }
    masterTarget = 0;
    au.pause();
    recEvent('cut', {});
    showToast('硬切：直接掐断，对比一下与淡出的听感差异');
  });

  function buildSpec() {
    const statesOut = {};
    for (const n of Object.keys(STATES)) {
      const r = resolveState(n, 1);
      r.lp = Math.round(r.lp);
      for (const k of Object.keys(r)) {
        if (typeof r[k] === 'number') r[k] = +r[k].toFixed(3);
      }
      statesOut[n] = r;
    }
    return {
      source: cur >= 0 ? tracks[cur].file : null,
      title: cur >= 0 ? tracks[cur].title : null,
      generated: new Date().toISOString(),
      model: '单链：源 → 低通 → 低频搁架 → 高频搁架 → 软削波 → 瞬态压缩 → 颤动 → 干/混响 → 总线',
      xition: P.xition,
      water: P.water,
      trippy: +trippy.toFixed(2),
      master: { limiter: { threshold: -6, ratio: 8 } },
      states: statesOut,
      current: {
        state: P.state,
        intensity: P.intensity,
        lp: Math.round(P.lp),
        lowShelf: +P.lowShelf.toFixed(2),
        shelf: +P.shelf.toFixed(2),
        drive: +P.drive.toFixed(3),
        rev: +P.rev.toFixed(3),
        focus: +P.focus.toFixed(3),
        duck: +P.duck.toFixed(3),
        trem: +P.trem.toFixed(3),
      },
    };
  }

  $('btnCopy').addEventListener('click', async () => {
    const txt = JSON.stringify(buildSpec(), null, 2);
    try {
      await navigator.clipboard.writeText(txt);
      showToast('参数 JSON 已复制到剪贴板');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast('参数 JSON 已复制');
    }
  });

  $('btnRec').addEventListener('click', () => {
    if (rec) {
      lastRec = rec;
      rec = null;
      $('btnRec').textContent = '● 开始录制';
      $('btnRec').classList.remove('danger');
      $('btnRecExport').disabled = false;
      showToast(`录制结束：共 ${lastRec.events.length} 个事件`);
      return;
    }
    rec = { t0: performance.now(), events: [], source: cur >= 0 ? tracks[cur].file : null };
    $('btnRec').textContent = '■ 停止录制';
    $('btnRec').classList.add('danger');
    showToast('开始录制：切状态 / 拖推子都会按时间记下来');
  });

  $('btnRecExport').addEventListener('click', () => {
    if (!lastRec) return;
    const blob = new Blob([JSON.stringify(lastRec, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `automation_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });

  $('btnReset').addEventListener('click', () => {
    P = { ...DEFAULTS };
    saveParams();
    ensureGraph();
    applyAll(0.15);
    syncUI();
    if (trippy > 0 || trippyTarget > 0) setTrip(0, true);
    showToast('已恢复默认（常态）');
  });

  function handleKey(e) {
    if (!getIsActive() || disposed) return false;
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return false;
    if (e.code === 'Space') {
      e.preventDefault();
      e.stopPropagation();
      $('btnPlay').click();
      return true;
    }
    if (e.key === 'ArrowLeft' && au.duration) {
      e.preventDefault();
      au.currentTime = Math.max(0, au.currentTime - 5);
      return true;
    }
    if (e.key === 'ArrowRight' && au.duration) {
      e.preventDefault();
      au.currentTime = Math.min(au.duration, au.currentTime + 5);
      return true;
    }
    const map = { 1: '常态', 2: '存活', 3: '濒死', 4: '死亡', 5: '高潮' };
    if (map[e.key]) {
      e.preventDefault();
      e.stopPropagation();
      setState(map[e.key]);
      return true;
    }
    if (e.key === '6') {
      e.preventDefault();
      e.stopPropagation();
      setTrip(trippyTarget > 0.02 ? 0 : 1, false);
      return true;
    }
    if (e.key === '0') {
      e.preventDefault();
      e.stopPropagation();
      P.water = 0;
      ensureGraph();
      applyAll(0.2);
      saveParams();
      syncUI();
      showToast('回到水面');
      return true;
    }
    return false;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    clearTimeout(fadeOutPauseTimer);
    cancelAnimationFrame(scopeRaf);
    cancelAnimationFrame(tripRaf);
    scopeRo?.disconnect();
    rootEl.classList.remove('is-tripping');
    rootEl.style.removeProperty('--lab-amp');
    try {
      au.pause();
      au.playbackRate = 1;
      au.src = '';
    } catch {}
    for (const osc of [tremLfo, wLfo, ringOsc, flangeLfo, wahLfo, trem2Lfo, panLfo]) {
      try {
        osc?.stop?.();
        osc?.disconnect?.();
      } catch {}
    }
    if (ctx) {
      const c = ctx;
      ctx = null;
      c.close().catch(() => {});
    }
  }

  syncUI();

  return {
    ensureLoaded,
    pause: () => pause(true),
    handleKey,
    dispose,
  };
}
