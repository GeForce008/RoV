// Editor v1.9.15: Sync auf Spiel v6.2.1 / Stufe 62 (Mondlande voller,
// Stadtwächter mit Level, Sponsoren weg, Menü-Fix, Wachen tötbar).
// Ronny-Regel 2026-12-16: Editor immer auf Stand der aktuellen
// Spielversion halten. Nur Editor neu gebaut, Spiel unverändert.
import { readFileSync } from "node:fs";
let fails = 0;
const check = (n: string, ok: boolean) => { console.log(`${ok ? "✔" : "✘ FAIL"} ${n}`); if (!ok) fails++; };
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");

const boot = read("../quellcode/src/game/editorBoot.ts");
check("Version v1.9.15", boot.includes('EDITOR_VERSION = "Editor v1.9.15"') && boot.includes('EDITOR_VERSION_NUMMER = "1.9.15"'));
const bootMirror = read("../src/game/editorBoot.ts");
check("Root-Spiegel v1.9.15", bootMirror.includes('EDITOR_VERSION = "Editor v1.9.15"'));

const engine = read("../quellcode/src/game/engine.ts");
check("Stufe-62-Inhalte im Quellcode", engine.includes("buildMondlande62") && engine.includes("Stadtwächter Lv.") && engine.includes("Mondlaternen"));

const editor = read("../editor.html");
check("Editor-Marker vorhanden", editor.includes("__AURALIS_EDITOR_APP") && editor.includes('content="editor"'));
check("Editor-Version v1.9.15 in editor.html", editor.includes("1.9.15"));
check("Stufe-62-Inhalte in editor.html (Sync sichtbar)", editor.includes("Stadtwächter Lv.") && editor.includes("Mondlaternen") && editor.includes("Kristalldorf") && editor.includes("Noctara"));
check("Editor ohne Audio (kein voice-audio)", !editor.includes("voice-audio"));
check("Kein Artifact-Tunnel in editor.html", !editor.includes("installTunnel") && !editor.includes("data-hatch-cvm-bundle"));
check("1326-m-Welt in editor.html", editor.includes("scaleWorldPositions"));
check("Editor-Löschungen/Overrides in editor.html", editor.includes("loadWeltOverrides") && editor.includes("editorDeleted"));

const spiel = read("../index.html");
check("Spiel v6.2.1 mit Audio ?v=621 (unverändert)", spiel.includes("voice-audio-1.js?v=621") && spiel.includes("voice-audio-8.js?v=621"));

if (fails) { console.error(`${fails} FAIL`); process.exit(1); }
console.log("ALL PASSED");
