#!/usr/bin/env node
// Generates the game's artwork with the Gemini API.
//
//   GEMINI_API_KEY=your-key node tools/gen-art.mjs            make every missing image
//   node tools/gen-art.mjs --only bg-forest,char-gnome          make just these
//   node tools/gen-art.mjs --force                              redo images that already exist
//   node tools/gen-art.mjs --list                               show what will be made
//   node tools/gen-art.mjs --model gemini-3-pro-image           pick a different model
//
// The key can also live in a .env file next to this repo's README (GEMINI_API_KEY=...).
// Needs Node 18 or newer. No packages to install.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = name => args.includes(`--${name}`);
const opt = name => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : null; };

// ---------- settings ----------
loadDotEnv(path.join(ROOT, '.env'));
const KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
const MODEL = opt('model') || process.env.GEMINI_IMAGE_MODEL || 'gemini-nano-banana-2.1';
const SIZE = opt('size') || '2K';
// Models to try with the older generateContent API if the newer Interactions API refuses.
const FALLBACK_MODELS = ['gemini-3.1-flash-image', 'gemini-3-pro-image', 'gemini-2.5-flash-image'];

const spec = JSON.parse(fs.readFileSync(path.join(ROOT, 'art', 'prompts.json'), 'utf8'));
const only = opt('only') ? opt('only').split(',').map(s => s.trim()) : null;
const jobs = spec.assets.filter(a => !only || only.includes(a.id));

if (flag('list')) {
  for (const a of jobs) {
    const there = fs.existsSync(path.join(ROOT, a.file));
    console.log(`${there ? '✓' : '·'} ${a.id.padEnd(16)} ${a.aspect.padEnd(5)} ${a.file}`);
  }
  process.exit(0);
}
if (!KEY) {
  console.error('No API key found. Run it like this:\n\n  GEMINI_API_KEY=your-key node tools/gen-art.mjs\n\nor put GEMINI_API_KEY=your-key in a .env file in the repo folder.');
  process.exit(1);
}

let workingRoute = null; // remembers which API + model worked, so later images skip the misses

let made = 0, skipped = 0, failed = 0;
for (const a of jobs) {
  const out = path.join(ROOT, a.file);
  if (fs.existsSync(out) && !flag('force')) { skipped++; console.log(`skip  ${a.id} (already there, use --force to redo)`); continue; }
  const prompt = [spec.styles[a.style], spec.world, a.prompt].join('\n\n');
  process.stdout.write(`make  ${a.id} … `);
  try {
    const { bytes, route } = await generate(prompt, a.aspect);
    // Keep the full-size original (git-ignored), then save a web-sized copy for the game.
    const original = path.join(ROOT, 'art', 'originals', `${a.id}.jpg`);
    fs.mkdirSync(path.dirname(original), { recursive: true });
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(original, bytes);
    const resized = a.size && shrink(original, out, a.size);
    if (!resized) fs.writeFileSync(out, bytes);
    made++;
    console.log(`saved ${a.file} (${Math.round(fs.statSync(out).size / 1024)} KB via ${route})`);
  } catch (e) {
    failed++;
    console.log('failed');
    console.error(`      ${e.message}`);
  }
}
console.log(`\nDone. ${made} made, ${skipped} skipped, ${failed} failed.`);
if (made) console.log('Reload the game to see the new art.');
process.exit(failed ? 1 : 0);

// ---------- API calls ----------
async function generate(prompt, aspect) {
  const routes = workingRoute ? [workingRoute] : [
    { api: 'interactions', model: MODEL },
    ...[MODEL, ...FALLBACK_MODELS].filter((m, i, all) => all.indexOf(m) === i).map(model => ({ api: 'generateContent', model })),
  ];
  const errors = [];
  for (const route of routes) {
    try {
      const bytes = await withRetry(() => route.api === 'interactions'
        ? callInteractions(route.model, prompt, aspect)
        : callGenerateContent(route.model, prompt, aspect));
      workingRoute = route;
      return { bytes, route: `${route.api} / ${route.model}` };
    } catch (e) {
      errors.push(`${route.api} / ${route.model}: ${e.message}`);
      if (e.fatal) break;
    }
  }
  throw new Error(errors.join('\n      '));
}

async function callInteractions(model, prompt, aspect) {
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
    body: JSON.stringify({ model, input: prompt, response_format: { type: 'image', aspect_ratio: aspect, image_size: SIZE } }),
  });
  return readImage(res);
}

async function callGenerateContent(model, prompt, aspect) {
  const imageConfig = { aspectRatio: aspect };
  if (!model.startsWith('gemini-2.5')) imageConfig.imageSize = SIZE;
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseModalities: ['IMAGE'], imageConfig },
    }),
  });
  return readImage(res);
}

async function readImage(res) {
  const text = await res.text();
  if (!res.ok) {
    let msg = text;
    try { const j = JSON.parse(text); msg = (Array.isArray(j) ? j[0] : j).error?.message || text; } catch {}
    const err = new Error(`HTTP ${res.status}: ${msg.slice(0, 300)}`);
    err.status = res.status;
    // A bad key fails the same way on every model, so stop instead of trying the others.
    err.fatal = res.status === 401 || res.status === 403 || /api key/i.test(msg);
    throw err;
  }
  const b64 = findImageData(JSON.parse(text));
  if (!b64) throw new Error('The response had no image in it (the prompt may have been blocked). ' + text.slice(0, 200));
  return Buffer.from(b64, 'base64');
}

// Both APIs bury the base64 image somewhere different, so search the whole response for it.
function findImageData(node) {
  if (!node || typeof node !== 'object') return null;
  if (node.inlineData?.data) return node.inlineData.data;
  if (node.inline_data?.data) return node.inline_data.data;
  const kind = String(node.mimeType || node.mime_type || node.type || '');
  if (typeof node.data === 'string' && node.data.length > 1000 && /image/.test(kind)) return node.data;
  for (const v of Object.values(node)) {
    const hit = Array.isArray(v) ? v.map(findImageData).find(Boolean) : findImageData(v);
    if (hit) return hit;
  }
  return null;
}

async function withRetry(fn) {
  for (let attempt = 1; ; attempt++) {
    try { return await fn(); }
    catch (e) {
      const retryable = e.status === 429 || e.status >= 500;
      if (!retryable || attempt >= 4) throw e;
      const wait = 2000 * 2 ** attempt;
      process.stdout.write(`(busy, retrying in ${wait / 1000}s) `);
      await new Promise(r => setTimeout(r, wait));
    }
  }
}

// Resize with macOS's built-in sips. On other systems the full-size image is used as-is.
function shrink(src, dest, maxPx) {
  if (process.platform !== 'darwin') return false;
  const r = spawnSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', '-Z', String(maxPx), src, '--out', dest], { stdio: 'ignore' });
  return r.status === 0;
}

function loadDotEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}
