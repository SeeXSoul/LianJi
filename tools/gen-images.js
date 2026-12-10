#!/usr/bin/env node
/**
 * 练己 · 器械图批量生成
 *
 * 用法：
 *   ARK_API_KEY=xxx ARK_IMAGE_MODEL=ep-xxxx node tools/gen-images.js --dry-run
 *   ARK_API_KEY=xxx ARK_IMAGE_MODEL=ep-xxxx node tools/gen-images.js --only push-machine
 *   ARK_API_KEY=xxx ARK_IMAGE_MODEL=ep-xxxx node tools/gen-images.js --set action --only bb-squat
 *
 * 说明：
 * - --set gear（默认）读 assets/prompts/gear.json，输出到 assets/gear/
 * - --set action 读 assets/prompts/action.json，输出到 assets/action/
 * - 只调用「图片生成」接口，一次一张，失败重试 3 次（指数退避）。
 * - 输出 PNG 到 assets/gear/，并写一份 assets/gear/manifest.json 记录模型、提示词、日期，
 *   用于生成 docs/CREDITS.md。
 * - 不记录、不打印 API Key。
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

const ENDPOINT = process.env.ARK_ENDPOINT || 'https://ark.cn-beijing.volces.com/api/v3/images/generations';
const API_KEY = process.env.ARK_API_KEY || '';
const MODEL = process.env.ARK_IMAGE_MODEL || '';

const args = process.argv.slice(2);
const DRY = args.includes('--dry-run');
const ONLY = (() => {
  const i = args.indexOf('--only');
  return i >= 0 ? args[i + 1] : '';
})();
const FORCE = args.includes('--force');
const SET = (() => {
  const i = args.indexOf('--set');
  return i >= 0 ? args[i + 1] : 'gear';
})();

const PROMPT_FILE = path.join(ROOT, 'assets', 'prompts', SET + '.json');
const OUT_DIR = path.join(ROOT, 'assets', SET === 'gear' ? 'gear' : 'action');
const MANIFEST = path.join(OUT_DIR, 'manifest.json');

function log(...a) { console.log(...a); }

function loadPrompts() {
  const raw = fs.readFileSync(PROMPT_FILE, 'utf8').replace(/^\uFEFF/, ''); // 容错：被编辑器写入 BOM 也能读
  const list = JSON.parse(raw);
  if (!Array.isArray(list) || !list.length) throw new Error('gear.json 为空或格式不对');
  return list;
}

async function requestImage(item) {
  const body = {
    model: MODEL,
    prompt: item.prompt,
    size: item.size || '1536x1024',
    response_format: 'b64_json',
    watermark: false,
    seed: item.seed || 20261209,
    guidance_scale: item.guidance_scale || 3
  };

  // 参考图（图生图 / 编辑）：把本地图片转成 base64 data URL 一起提交
  if (item.ref) {
    const refPath = path.join(ROOT, item.ref);
    const buf = fs.readFileSync(refPath);
    const ext = detectExt(buf);
    const mime = ext === 'jpg' ? 'jpeg' : ext;
    body.image = 'data:image/' + mime + ';base64,' + buf.toString('base64');
  }

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: 'Bearer ' + API_KEY
    },
    body: JSON.stringify(body)
  });

  const text = await res.text();
  if (!res.ok) throw new Error('HTTP ' + res.status + ' ' + text.slice(0, 400));

  let data;
  try { data = JSON.parse(text); } catch (e) { throw new Error('返回不是 JSON: ' + text.slice(0, 200)); }

  const first = data.data && data.data[0];
  if (!first) throw new Error('返回里没有图片数据: ' + text.slice(0, 300));
  if (first.b64_json) return Buffer.from(first.b64_json, 'base64');
  if (first.url) {
    const r = await fetch(first.url);
    if (!r.ok) throw new Error('下载图片失败 HTTP ' + r.status);
    return Buffer.from(await r.arrayBuffer());
  }
  throw new Error('返回里既没有 b64_json 也没有 url');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 接口返回的实际格式并不总等于请求的格式（实测 Seedream 返回 JPEG），按文件头判断后缀
function detectExt(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
  if (buf.length > 12 && buf.slice(0, 4).toString('ascii') === 'RIFF' &&
      buf.slice(8, 12).toString('ascii') === 'WEBP') return 'webp';
  return 'bin';
}

function existingFile(base) {
  for (const ext of ['png', 'jpg', 'webp']) {
    const p = base + '.' + ext;
    if (fs.existsSync(p)) return p;
  }
  return '';
}

async function withRetry(fn, label) {
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try { return await fn(); } catch (e) {
      lastErr = e;
      log(`  ! ${label} 第 ${attempt} 次失败：${e.message}`);
      if (attempt < 3) await sleep(1500 * attempt);
    }
  }
  throw lastErr;
}

async function main() {
  if (!fs.existsSync(PROMPT_FILE)) throw new Error('找不到 ' + PROMPT_FILE);
  const all = loadPrompts();
  const list = ONLY ? all.filter((x) => x.id === ONLY) : all;
  if (!list.length) throw new Error('没有匹配的条目：' + ONLY);

  log(`共 ${list.length} 张待生成${DRY ? '（dry-run，不调用接口）' : ''}`);

  if (!DRY) {
    if (!API_KEY) throw new Error('缺少环境变量 ARK_API_KEY');
    if (!MODEL) throw new Error('缺少环境变量 ARK_IMAGE_MODEL（方舟控制台里的模型 ID 或推理接入点 ep-xxx）');
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  let manifest = [];
  if (fs.existsSync(MANIFEST)) {
    try { manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8')); } catch (e) { manifest = []; }
  }

  for (const item of list) {
    const base = path.join(OUT_DIR, item.id + '-' + item.view);
    const already = existingFile(base);
    if (already && !FORCE) { log(`- 跳过（已存在）${path.basename(already)}`); continue; }

    if (DRY) {
      log(`- [dry] ${item.id}-${item.view}.*  size=${item.size || '1536x1024'}`);
      log(`    prompt: ${item.prompt.slice(0, 60)}...`);
      continue;
    }

    log(`- 生成 ${item.id}-${item.view} ...`);
    const buf = await withRetry(() => requestImage(item), item.id + '-' + item.view);
    const ext = detectExt(buf);
    const out = base + '.' + ext;
    fs.writeFileSync(out, buf);
    manifest.push({
      file: path.basename(out),
      id: item.id,
      view: item.view,
      model: MODEL,
      prompt: item.prompt,
      size: item.size || '1536x1024',
      generatedAt: new Date().toISOString().slice(0, 10)
    });
    fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
    log(`  ✓ ${path.basename(out)}  ${Math.round(buf.length / 1024)} KB`);
    await sleep(800); // 温和限速
  }

  log('完成。');
}

main().catch((e) => {
  console.error('失败：' + e.message);
  process.exit(1);
});
