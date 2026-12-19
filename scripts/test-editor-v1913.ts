// Editor v1.9.13: Sync auf Spiel v6.0 / Stufe 60 (Mondlande/Noctara,
// größere Städte/Deko Stufe 58). Ronny-Regel 2026-12-16: Editor immer
// auf Stand der aktuellen Spielversion halten. Nur Editor neu gebaut,
// Spiel unverändert.
import { readFileSync } from "node:fs";
let fails = 0;
const check = (n: string, ok: boolean) => { console.log(`${ok ? "✔" : "✘ FAIL"} ${n}`); if (!ok) fails++; };
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");

const boot = read("../quellcode/src/game/editorBoot.ts");
check("Version v1.9.13", boot.includes('EDITOR_VERSION = "Editor v1.9.13"') && boot.includes('EDITOR_VERSION_NUMMER = "1.9.13"'));
const bootMirror = read("../src/game/editorBoot.ts");
check("Root-Spiegel v1.9.13", bootMirror.includes('EDITOR_VERSION = "Editor v1.9.13"'));

const engine = read("../quellcode/src/game/engine.ts");
check("Mondlande/Noctara im Quellcode (Stufe 60)", engine.includes("Noctara") && engine.includes("Mondlande"));

const editor = read("../editor.html");
check("Editor-Marker vorhanden", editor.includes("__AURALIS_EDITOR_APP") && editor.includes('content="editor"'));
check("Editor-Version v1.9.13 in editor.html", editor.includes("1.9.13"));
check("Noctara/Mondlande in editor.html (Sync sichtbar)", editor.includes("Noctara") && editor.includes("Mondlande"));
check("Kronenstadt Auralia weiter in editor.html", editor.includes("Kronenstadt") && editor.includes("Auralia"));
check("Editor ohne Audio (kein voice-audio)", !editor.includes("voice-audio"));
check("Kein Artifact-Tunnel in editor.html", !editor.includes("installTunnel") && !editor.includes("data-hatch-cvm-bundle"));
check("1326-m-Welt in editor.html", editor.includes("scaleWorldPositions"));
check("Editor-Löschungen/Overrides in editor.html", editor.includes("loadWeltOverrides") && editor.includes("editorDeleted"));

const spiel = read("../index.html");
check("Spiel v6.0 mit Audio ?v=60 (Stufe 60, Editor unverändert)", spiel.includes("voice-audio-1.js?v=60") && spiel.includes("voice-audio-8.js?v=60"));

if (fails) { console.error(`${fails} FAIL`); process.exit(1); }
console.log("ALL PASSED");
