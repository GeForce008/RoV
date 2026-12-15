// Stufe 43: Voice-Runtime-Test gegen das aktuelle Inventar.
// Baut die Runtime wie tools/voice-overlay.mjs aus der Pipeline
// (~/workspace/auralis-voice) und prüft Abdeckung + Verhalten.
// Aufruf: node tools/test-voice.mjs [pipelineDir]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert';
import { pathToFileURL } from 'node:url';

const pipeline = process.argv[2] ?? path.join(os.homedir(), 'workspace/auralis-voice');
const { SPEAKER_PERSONA, THANKS } = await import(pathToFileURL(path.join(pipeline, 'work/personas.mjs')).href);
const lines = JSON.parse(fs.readFileSync(path.join(pipeline, 'work/lines.json'), 'utf8'));
const raw = JSON.parse(fs.readFileSync(path.join(pipeline, 'work/inventory-raw-stufe43.json'), 'utf8'));

const audioMap = {};
for (const line of lines) {
  const p = path.join(pipeline, 'audio', line.hash + '.mp3');
  assert(fs.existsSync(p) && fs.statSync(p).size > 500, 'audio fehlt: ' + line.hash);
  audioMap[line.hash] = fs.readFileSync(p).toString('base64');
}
let runtime = fs.readFileSync(new URL('./voice-runtime.js', import.meta.url), 'utf8');
runtime = runtime
  .replace('__AUDIO_MAP__', JSON.stringify(audioMap))
  .replace('__SPEAKER_PERSONA__', JSON.stringify(SPEAKER_PERSONA))
  .replace('__THANKS__', JSON.stringify(THANKS));

// --- Audio / window stubs ---
const audios = [];
globalThis.Audio = class {
  constructor(src) { this.src = src; this.volume = 1; this.paused = false; audios.push(this); }
  play() { this.playing = true; return Promise.resolve(); }
  pause() { this.playing = false; this.paused = true; }
  removeAttribute() {}
  end() { this.playing = false; this.onended?.(); }
};
globalThis.window = globalThis;
eval(runtime);
const V = globalThis.__auralisVoice;
assert(V, 'voice runtime present');
assert.equal(V._test.audioCount, lines.length, 'audio map count');

// Abdeckung: Dialoge, Begrüßungen, Quests, Sidequests, Story, Legendary, Thanks
let checked = 0;
const keySpeakers = {};
for (const n of raw.npcs) (keySpeakers[n.dialogKey] ??= []).push(n.name);
for (const [key, nodes] of Object.entries(raw.pb))
  for (const sp of keySpeakers[key])
    for (const node of Object.values(nodes)) { assert(V._test.has(sp, node.text), `dialog ${key} ${sp}: ${node.text}`); checked++; }
for (const n of raw.npcs) for (const g of n.greetings) {
  if (g === 'o7') continue;
  assert(V._test.has(n.name, g), `greeting ${n.name}: ${g}`); checked++;
}
for (const q of [...raw.Ns, ...raw.gi, ...(raw.zo ?? []), ...(raw.leg ?? [])]) {
  assert(V._test.has(q.giver, `${q.title}. ${q.desc}`), `quest ${q.id}`); checked++;
}
for (const q of raw.gi) for (const d of q.dialogue ?? []) {
  const m = d.match(/^([^:]+):\s*(.*)$/s);
  assert(V._test.has(m[1].trim(), m[2]), `story dialogue ${d}`); checked++;
}
for (const [giver, text] of Object.entries(THANKS)) { assert(V._test.has(giver, text), `thanks ${giver}`); checked++; }
console.log('coverage checked', checked, 'lines', lines.length);

// Verhalten
V.setSettings({ voiceEnabled: true, voiceVolume: 0.9, muted: false });
V.playDialog('Hauptmannin Mara', raw.pb.mara.start.text);
assert.equal(audios.length, 1, 'dialog plays');
assert(audios[0].src.startsWith('data:audio/mpeg;base64,'), 'data uri');
V.playGreeting('Wache Bram', 'Für Grauwacht!', 5);
assert.equal(audios.length, 1, 'greeting blocked during dialog');
V.setSettings({ voiceEnabled: false, voiceVolume: 0.9, muted: false });
assert(audios[0].paused, 'toggle off stops current');
V.playDialog('Hauptmannin Mara', raw.pb.mara.start.text);
assert.equal(audios.length, 1, 'toggle off blocks dialog');
V.replayOrStop(true);
assert.equal(audios.length, 2, 'force replay plays while off');
audios[1].end();
V.setSettings({ voiceEnabled: true, voiceVolume: 0.9, muted: true });
V.playDialog('Hauptmannin Mara', raw.pb.mara.start.text);
assert.equal(audios.length, 2, 'master mute blocks');
V.setSettings({ voiceEnabled: true, voiceVolume: 0.9, muted: false });
const story = raw.gi[0];
V.playQuest(story.giver, story.title, story.desc, story.dialogue);
assert.equal(audios.length, 3, 'quest line plays');
audios[2].end(); assert.equal(audios.length, 4, 'story dialogue queued');
V.playQuest(story.giver, story.title, story.desc, story.dialogue);
assert(audios[3].paused, 'quest button toggles stop');
V.playThanks('Bergführer Dorn');
assert.equal(audios.length, 5, 'thanks (neu Stufe 43) plays');
V.stop();
console.log('ALL VOICE TESTS OK');
