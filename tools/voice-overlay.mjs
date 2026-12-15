// Stufe 43: Audio-Overlay NUR für die Spiel-Datei index.html.
// Bettet vorproduzierte MP3s (Pipeline ~/workspace/auralis-voice) als
// Data-URI in die Voice-Runtime ein und hängt sie vor </body> ein.
// editor.html bekommt NIEMALS Audio (Ronnys Regel, Editor-Trennung).
//
// Aufruf: node tools/voice-overlay.mjs <index.html> [pipelineDir]
//   pipelineDir Standard: ~/workspace/auralis-voice
// Erwartet dort: work/lines.json, work/personas.mjs, audio/<hash>.mp3
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const indexPath = process.argv[2];
if (!indexPath) throw new Error('Aufruf: node tools/voice-overlay.mjs <index.html> [pipelineDir]');
if (path.basename(indexPath).toLowerCase().includes('editor')) {
  throw new Error('Audio gehört nicht in den Editor: ' + indexPath);
}
const pipeline = process.argv[3] ?? path.join(os.homedir(), 'workspace/auralis-voice');
const { SPEAKER_PERSONA, THANKS } = await import(pathToFileURL(path.join(pipeline, 'work/personas.mjs')).href);
const lines = JSON.parse(fs.readFileSync(path.join(pipeline, 'work/lines.json'), 'utf8'));

const audioMap = {};
let audioBytes = 0;
for (const line of lines) {
  const buf = fs.readFileSync(path.join(pipeline, 'audio', line.hash + '.mp3'));
  audioBytes += buf.length;
  audioMap[line.hash] = buf.toString('base64');
}
let runtime = fs.readFileSync(new URL('./voice-runtime.js', import.meta.url), 'utf8');
runtime = runtime
  .replace('__AUDIO_MAP__', JSON.stringify(audioMap))
  .replace('__SPEAKER_PERSONA__', JSON.stringify(SPEAKER_PERSONA))
  .replace('__THANKS__', JSON.stringify(THANKS));
if (runtime.includes('__AUDIO_MAP__')) throw new Error('Audio-Map nicht eingebettet');

let html = fs.readFileSync(indexPath, 'utf8');
if (html.includes('window.__auralisVoice = {')) throw new Error('Voice-Overlay schon vorhanden: ' + indexPath);
if (html.includes('name="auralis-app" content="editor"') || html.includes('window.__AURALIS_EDITOR_APP=true')) throw new Error('Editor-Datei erkannt, kein Audio: ' + indexPath);
if (!html.includes('</body>')) throw new Error('</body> nicht gefunden');
html = html.replace('</body>', '<script>\n' + runtime + '\n</script>\n</body>');
fs.writeFileSync(indexPath, html);
console.log('Voice-Overlay eingebettet:', lines.length, 'Zeilen,',
  (audioBytes / 1048576).toFixed(2), 'MiB Audio, index.html',
  (Buffer.byteLength(html) / 1048576).toFixed(2), 'MiB');
