#!/usr/bin/env node
// Auralis Schutz-Check (Ronny, 2026-12-15)
//
// Prüft eine fertige index.html VOR dem Live-Gang darauf, dass kein
// bestehendes Feature verloren ging (genau das ist bei Stufe 44 passiert:
// Artifact-Bundle auf alter Basis, Welt/Texturen/Overrides weg).
//
// Aufruf:
//   node tools/schutz-check.mjs [pfad/zur/index.html]
//   (ohne Pfad wird ./index.html geprüft)
//
// Exit 0 = alles da, darf live. Exit 1 = etwas fehlt, NICHT live bringen,
// erst auf aktuellem main/quellcode neu bauen bzw. mergen.
// Neue Inhalte sind ausdrücklich erwünscht – dieser Check blockiert nur
// Rückschritte, keine neuen Funktionen.
import fs from 'node:fs';
import path from 'node:path';

const file = process.argv[2] ?? 'index.html';
if (file === '--help' || file === '-h') {
  console.log('Aufruf: node tools/schutz-check.mjs [pfad/zur/index.html]');
  process.exit(0);
}
if (!fs.existsSync(file)) {
  console.error(`✗ Datei nicht gefunden: ${file}`);
  process.exit(1);
}
const html = fs.readFileSync(file, 'utf8');
const dir = path.dirname(path.resolve(file));
const count = (re) => (html.match(re) ?? []).length;

// Audio: entweder eingebettet (499 Hash-Einträge mit Base64-MP3) oder
// extern als voice-audio-1..8.js daneben (Stufe-44-Weg) – dann müssen
// die Dateien auch wirklich neben der index.html liegen.
const audioEmbedded = count(/"[0-9a-f]{8}":"[A-Za-z0-9+/=]{1000,}"/g);
const audioRefs = [...new Set(html.match(/voice-audio-\d+\.js/g) ?? [])];
const audioFilesOk = audioRefs.length >= 8 &&
  audioRefs.every((f) => fs.existsSync(path.join(dir, f)));

const checks = [
  ['1326-m-Welt (scaleWorldPositions)', html.includes('scaleWorldPositions') && html.includes('1326')],
  ['PBR-Texturen eingebettet (>=10 JPEG-Data-URIs)', count(/data:image\/jpeg/g) >= 10],
  ['Weiche Biome (biomeWeights)', html.includes('biomeWeights')],
  [`Audio 499 Zeilen (eingebettet: ${audioEmbedded}, extern: ${audioRefs.length} Dateien)`,
    (html.includes('__auralisVoice') && audioEmbedded >= 499) || audioFilesOk],
  ['Cloud-Overlay genau einmal (auralis-de4e4)',
    count(/#auralis-cloud-btn\{/g) === 1 && count(/firebasejs\/10\.14\.1/g) === 1 &&
    html.includes('auralis-de4e4')],
  ['Save-Version 1+2 laden/migrieren',
    /version\s*!==\s*1\s*&&[^)]*version\s*!==\s*2/.test(html) ||
    /\.version\s*!==\s*1\s*&&\s*\w+\.version\s*!==\s*2/.test(html) ||
    /n!==1&&n!==2/.test(html)],
  ['Editor-Overrides werden geladen/angewendet (loadWeltOverrides)',
    html.includes('loadWeltOverrides') && html.includes('colliderAenderungen')],
  ['Statisches Batching (mergeStaticMeshes)', html.includes('mergeStaticMeshes')],
  ['Shader-Warmup in Ladephase', html.includes('warmupShaders') && html.includes('Shader werden einmalig vorbereitet')],
  ['Debug-Log (auralis-debug)', html.includes('auralis-debug')],
  ['Karte aufdecken (discoveredCells)', html.includes('discoveredCells')],
  ['KEIN Artifact-Tunnel (installTunnel/data-hatch-cvm-bundle)',
    !html.includes('installTunnel') && !html.includes('data-hatch-cvm-bundle')],
  ['KEIN WebGPU-Renderer', !html.includes('WebGPURenderer') && !html.includes('navigator.gpu')],
  ['KEINE Auto-Qualität', !html.includes('autoQuality') && !html.includes('Auto-Qualität')],
];

console.log(`Schutz-Check: ${file} (${(html.length / 1048576).toFixed(1)} MB)`);
let failed = 0;
for (const [name, ok] of checks) {
  console.log(`  ${ok ? '✓' : '✗ FEHLT:'} ${name}`);
  if (!ok) failed++;
}
console.log('  Hinweis: Editor (editor.html) bei Spiel-Updates unverändert lassen;');
console.log('           Editor-Updates umgekehrt ohne index.html veröffentlichen.');
if (failed > 0) {
  console.error(`\n✗ SCHUTZ-CHECK FEHLGESCHLAGEN: ${failed} Punkt(e) fehlen. NICHT live bringen!`);
  console.error('  Auf neuestem main aus aktuellem quellcode/ neu bauen bzw. mergen, dann erneut prüfen.');
  process.exit(1);
}
console.log('\n✓ Schutz-Check bestanden – alle Features da, darf live.');
