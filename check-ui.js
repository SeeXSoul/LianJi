/* 无浏览器的冒烟测试：用极简 DOM 桩跑一遍 ui.js 的初始化与渲染 */
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const root = __dirname;

function makeEl(id) {
  const el = {
    id: id || '',
    innerHTML: '',
    textContent: '',
    value: '',
    hidden: false,
    style: {},
    children: [],
    classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } },
    appendChild(c) { this.children.push(c); return c; },
    removeChild() {},
    remove() {},
    setAttribute(k, v) { this[k] = v; },
    getAttribute(k) { return this[k] || null; },
    addEventListener() {},
    querySelector(sel) {
      if (sel && sel[0] === '#') return doc.getElementById(sel.slice(1));
      return null;
    },
    querySelectorAll() { return []; },
    scrollIntoView() {},
    click() {},
    focus() {}
  };
  return el;
}

const els = {};
const doc = {
  getElementById(id) { if (!els[id]) els[id] = makeEl(id); return els[id]; },
  querySelector(sel) { return doc.getElementById(sel.replace(/^#/, '')); },
  querySelectorAll() { return []; },
  createElement() { return makeEl(); },
  addEventListener(ev, fn) { if (ev === 'DOMContentLoaded') doc._ready = fn; },
  body: makeEl('body'),
  _ready: null
};

function FakeBlob() {}
function FakeURL() {}

const storage = {};
const ctx = {
  console,
  document: doc,
  window: { scrollTo() {}, print() {} },
  location: { hash: '#plan' },
  history: { replaceState() {} },
  localStorage: {
    getItem(k) { return Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null; },
    setItem(k, v) { storage[k] = String(v); },
    removeItem(k) { delete storage[k]; }
  },
  Blob: FakeBlob,
  URL: { createObjectURL() { return 'blob:x'; }, revokeObjectURL() {} },
  setTimeout, clearTimeout, Date, Math, JSON, encodeURIComponent, Object, Array, String, Number
};
ctx.globalThis = ctx;
vm.createContext(ctx);

// 默认验证多文件版；传入 lianji.html 则验证单文件版内联的脚本
const htmlPath = process.argv[2];
if (htmlPath && htmlPath.endsWith('.html')) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const pick = (marker) => blocks.find((b) => b.includes(marker));
  const parts = [
    ['inline-data.js', pick('var FB_DATA')],
    ['inline-videos.js', pick('var FB_VIDEOS')],
    ['inline-engine.js', pick('var FB_ENGINE')],
    ['inline-ui.js', pick('KEY_PROFILE')]
  ].filter((p) => p[1]);
  if (!parts.length) throw new Error('单文件里缺少内联脚本');
  for (const [name, code] of parts) vm.runInContext(code, ctx, { filename: name });
  console.log('single-file mode: ' + htmlPath);
} else {
  for (const f of ['js/data.js', 'js/videos.js', 'js/engine.js', 'js/ui.js']) {
    vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  }
}

if (!doc._ready) throw new Error('ui.js 没有注册 DOMContentLoaded');
if (process.env.FB_TEST_VIDEO) {
  ctx.FB_VIDEOS = { 'bb-squat': 'BV1test' };
}
doc._ready();
console.log('init ok');

const checks = [
  ['#plan-head', '训练计划头部'],
  ['#plan-days', '训练日列表'],
  ['#plan-volume', '容量表'],
  ['#plan-progress', '进度'],
  ['#diet-meals', '餐单'],
  ['#diet-exchange', '交换表'],
  ['#gear-list', '器械卡'],
  ['#lib-list', '动作库'],
  ['#profile-result', '档案结果']
];
let bad = 0;
for (const [sel, label] of checks) {
  const el = els[sel.replace(/^#/, '')];
  const len = el ? (el.innerHTML ? el.innerHTML.length : 0) + (el.children ? el.children.length * 100 : 0) : 0;
  console.log((len > 50 ? 'OK  ' : 'FAIL') + ' ' + label + ' (' + sel + ') 长度=' + len);
  if (len <= 50) bad++;
}

const planHtml = els['plan-head'].innerHTML + els['plan-days'].innerHTML;
if (planHtml.includes('undefined')) { console.log('FAIL 计划里出现 undefined'); bad++; }
const libHtml = els['lib-list'] && els['lib-list'].innerHTML ? els['lib-list'].innerHTML : '';
if (!libHtml.includes('深蹲')) { console.log('FAIL 动作库没有内容'); bad++; }
if (els['gear-list'].innerHTML.includes('undefined')) { console.log('FAIL 器械卡 undefined'); bad++; }
if (els['diet-meals'].innerHTML.includes('NaN')) { console.log('FAIL 餐单出现 NaN'); bad++; }

const gearHtml = els['gear-list'].innerHTML;
if ((gearHtml.match(/怎么认/g) || []).length < 25) { console.log('FAIL 器械卡数量不足（应 ≥25）'); bad++; }
if (!gearHtml.includes('跑步机') || !gearHtml.includes('腿举机')) { console.log('FAIL 器械卡内容缺失'); bad++; }
if (!els['home-list'].innerHTML.includes('1.5L 矿泉水瓶')) { console.log('FAIL 居家替代清单缺失'); bad++; }
if (!libHtml.includes('没器械可以用')) { console.log('FAIL 动作卡缺少居家替代块'); bad++; }

if (process.env.FB_TEST_VIDEO) {
  if (!libHtml.includes('data-video="bb-squat"')) { console.log('FAIL 登记了 BVID 却没渲染页面内播放按钮'); bad++; }
  if (!libHtml.includes('video-btn')) { console.log('FAIL 缺少视频按钮样式类'); bad++; }
} else if (libHtml.includes('video-btn')) {
  console.log('FAIL 没登记视频却出现了页面内播放按钮'); bad++;
}

console.log(bad === 0 ? 'ALL PASS' : ('FAILED: ' + bad));
process.exit(bad === 0 ? 0 : 1);
