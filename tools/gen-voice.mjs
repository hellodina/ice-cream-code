#!/usr/bin/env node
// Turns the story lines in art/narration.json into voice clips with ElevenLabs.
//
//   node tools/gen-voice.mjs              make every missing clip
//   node tools/gen-voice.mjs --only prologue,intro-forest
//   node tools/gen-voice.mjs --force      redo clips that already exist
//   node tools/gen-voice.mjs --list       show the lines and which clips exist
//   node tools/gen-voice.mjs --voices     list the voices on your ElevenLabs account
//
// Put ELEVENLABS_API_KEY=... in the .env file in the repo folder (same file as the Gemini key).
// Needs Node 18 or newer. No packages to install.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = name => args.includes(`--${name}`);
const opt = name => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : null; };

loadDotEnv(path.join(ROOT, '.env'));
const KEY = process.env.ELEVENLABS_API_KEY || process.env.XI_API_KEY;
const API = 'https://api.elevenlabs.io/v1';
const OUT = path.join(ROOT, 'assets', 'voice');

const spec = JSON.parse(fs.readFileSync(path.join(ROOT, 'art', 'narration.json'), 'utf8'));
const only = opt('only') ? opt('only').split(',').map(s => s.trim()) : null;
const jobs = spec.lines.filter(l => !only || only.includes(l.id));
const fileFor = id => path.join(OUT, `${id}.mp3`);

if (flag('list')) {
  for (const l of jobs) console.log(`${fs.existsSync(fileFor(l.id)) ? '✓' : '·'} ${l.id.padEnd(20)} ${l.voice.padEnd(10)} ${l.text.slice(0, 60)}…`);
  process.exit(0);
}
if (!KEY) {
  console.error('No ElevenLabs key found. Add this line to the .env file in the ice-cream-code folder:\n\n  ELEVENLABS_API_KEY=your-key\n\nYou can make a key at elevenlabs.io under Developers → API Keys.');
  process.exit(1);
}
if (flag('voices')) {
  const r = await fetch(`${API}/voices`, { headers: { 'xi-api-key': KEY } });
  if (!r.ok) { console.error(`ElevenLabs said ${r.status}: ${await r.text()}`); process.exit(1); }
  for (const v of (await r.json()).voices || []) console.log(`${v.voice_id}  ${v.name}${v.labels ? '  (' + Object.values(v.labels).join(', ') + ')' : ''}`);
  process.exit(0);
}

fs.mkdirSync(OUT, { recursive: true });
let made = 0, skipped = 0, failed = 0;
for (const l of jobs) {
  if (fs.existsSync(fileFor(l.id)) && !flag('force')) { skipped++; console.log(`skip  ${l.id} (already there, use --force to redo)`); continue; }
  const v = spec.voices[l.voice] || spec.voices.narrator;
  process.stdout.write(`say   ${l.id} (${v.name}) … `);
  try {
    let bytes;
    try { bytes = await speak(l.text, v); }
    catch (e) {
      // A voice that isn't in this account: fall back to the narrator so the line still exists.
      if (e.status !== 404 && e.status !== 400 || l.voice === 'narrator') throw e;
      process.stdout.write(`voice not found, using the narrator … `);
      bytes = await speak(l.text, spec.voices.narrator);
    }
    fs.writeFileSync(fileFor(l.id), bytes);
    made++; console.log(`saved assets/voice/${l.id}.mp3 (${Math.round(bytes.length / 1024)} KB)`);
  } catch (e) {
    failed++; console.log(`failed: ${e.message}`);
    if (e.status === 401) { console.error('\nThe key was refused. Check ELEVENLABS_API_KEY in .env.'); process.exit(1); }
  }
}
console.log(`\nDone. ${made} made, ${skipped} skipped, ${failed} failed.`);

async function speak(text, v) {
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(`${API}/text-to-speech/${v.voice_id}?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({
        text,
        model_id: opt('model') || process.env.ELEVENLABS_MODEL || spec.model,
        voice_settings: { stability: v.stability ?? 0.5, similarity_boost: 0.8, style: v.style ?? 0.3, use_speaker_boost: true },
      }),
    });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    const body = await r.text();
    if ((r.status === 429 || r.status >= 500) && attempt < 4) { await new Promise(res => setTimeout(res, 2000 * attempt)); continue; }
    let msg = body; try { const j = JSON.parse(body); msg = j.detail?.message || j.detail || body; } catch (e) {}
    const err = new Error(`${r.status} ${typeof msg === 'string' ? msg : JSON.stringify(msg)}`.slice(0, 300));
    err.status = r.status; throw err;
  }
}

function loadDotEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}
