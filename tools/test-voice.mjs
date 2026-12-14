import fs from 'node:fs';
import assert from 'node:assert';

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

const runtime = fs.readFileSync(new URL('./voice-runtime-built.js', import.meta.url), 'utf8');
eval(runtime);
const V = globalThis.__auralisVoice;
assert(V, 'voice runtime present');

const raw = JSON.parse(fs.readFileSync(new URL('./inventory-raw.json', import.meta.url), 'utf8'));
const lines = JSON.parse(fs.readFileSync(new URL('./lines.json', import.meta.url), 'utf8'));
assert.equal(V._test.audioCount, lines.length, 'audio map count');

// Coverage: every dialog text for every NPC using that key, greetings, quests, story, thanks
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
for (const q of [...raw.Ns, ...raw.gi, ...(raw.zo ?? [])]) { assert(V._test.has(q.giver, `${q.title}. ${q.desc}`), `quest ${q.id}`); checked++; }
for (const q of raw.gi) for (const d of q.dialogue ?? []) {
  const m = d.match(/^([^:]+):\s*(.*)$/s);
  assert(V._test.has(m[1].trim(), m[2]), `story dialogue ${d}`); checked++;
}
console.log('coverage checked', checked);

// Behavior
V.setSettings({ voice: true, voiceVolume: 0.9, muted: false });
V.playDialog('Hauptmannin Mara', raw.pb.mara.start.text);
assert.equal(audios.length, 1, 'dialog plays');
assert(audios[0].src.startsWith('data:audio/mpeg;base64,'), 'data uri');
// greeting must not play over dialog
V.playGreeting('Wache Bram', 'Für Grauwacht!', 5);
assert.equal(audios.length, 1, 'greeting blocked during dialog');
// new dialog interrupts old
V.playDialog('Schmiedin Edda', raw.pb.edda.start.text);
assert.equal(audios.length, 2, 'second dialog plays');
assert(audios[0].paused, 'first dialog stopped');
// toggle off stops immediately and blocks
V.setSettings({ voice: false, voiceVolume: 0.9, muted: false });
assert(audios[1].paused, 'toggle off stops current');
V.playDialog('Hauptmannin Mara', raw.pb.mara.start.text);
assert.equal(audios.length, 2, 'toggle off blocks dialog');
// master mute blocks
V.setSettings({ voice: true, voiceVolume: 0.9, muted: true });
V.playDialog('Hauptmannin Mara', raw.pb.mara.start.text);
assert.equal(audios.length, 2, 'master mute blocks');
// quest queue: desc then dialogue lines
V.setSettings({ voice: true, voiceVolume: 0.9, muted: false });
const story = raw.gi[0];
V.playQuest(story.giver, story.title, story.desc, story.dialogue);
assert.equal(audios.length, 3, 'quest line plays');
audios[2].end();
assert.equal(audios.length, 4, 'story dialogue 1 queued');
audios[3].end();
assert.equal(audios.length, 5, 'story dialogue 2 queued');
// quest toggle stop
V.playQuest(story.giver, story.title, story.desc, story.dialogue);
assert(audios[4].paused, 'quest button toggles stop');
// thanks
V.playThanks('Hauptmannin Mara');
assert.equal(audios.length, 6, 'thanks plays');
V.stop();
// greeting plays when idle, o7 silent
V.playGreeting('Kaelith', 'o7', 5);
assert.equal(audios.length, 6, 'o7 silent');
V.playGreeting('Wache Bram', 'Für Grauwacht!', 5);
assert.equal(audios.length, 7, 'greeting plays when idle');
assert(audios[6].volume < 0.9, 'greeting volume scaled');
V.stop();
// voiceEnabled settings shape (Stufe 15) + force replay while off
V.setSettings({ voiceEnabled: false, voiceVolume: 0.9, muted: false });
V.playDialog('Hauptmannin Mara', raw.pb.mara.start.text);
assert.equal(audios.length, 7, 'voiceEnabled off blocks dialog');
V.replayOrStop(true);
assert.equal(audios.length, 8, 'force replay plays while off');
audios[7].end();
V.playDialog('Hauptmannin Mara', raw.pb.mara.start.text);
assert.equal(audios.length, 8, 'force does not stay enabled');
V.setSettings({ voiceEnabled: true, voiceVolume: 0.9, muted: false });
console.log('ALL VOICE TESTS OK');
