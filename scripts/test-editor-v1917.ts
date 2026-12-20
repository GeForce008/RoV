// Editor v1.9.17: Gelände-Ladezeit-Fix wie Spiel v6.8.1 (Stufe 63-68:
// Bauerndörfer, Sturmlande/Klingenhafen, Fraktion 3 voller, eine
// große Map, Tunnel statt Zug, Welten verbunden/Süddamm).
// Ronny-Regel 2026-12-16: Editor immer auf Stand der aktuellen
// Spielversion halten. Spiel v6.8.1 + Editor, gleicher Gelände-Fix.
import { readFileSync } from "node:fs";
let fails = 0;
const check = (n: string, ok: boolean) => { console.log(`${ok ? "✔" : "✘ FAIL"} ${n}`); if (!ok) fails++; };
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");

const boot = read("../quellcode/src/game/editorBoot.ts");
check("Version v1.9.17", boot.includes('EDITOR_VERSION = "Editor v1.9.17"') && boot.includes('EDITOR_VERSION_NUMMER = "1.9.17"'));
const bootMirror = read("../src/game/editorBoot.ts");
check("Root-Spiegel v1.9.17", bootMirror.includes('EDITOR_VERSION = "Editor v1.9.17"'));

const engine = read("../quellcode/src/game/engine.ts");
check("Stufe-63/64-Inhalte im Quellcode", engine.includes("Silberacker") && engine.includes("buildSturmlande64") && engine.includes("Klingenhafen"));
check("Stufe-65/66/67/68-Inhalte im Quellcode", engine.includes("buildSturmlande65") && engine.includes("Tunnelwächter") && engine.includes("Süddamm") && engine.includes("Westdamm"));

const editor = read("../editor.html");
check("Editor-Marker vorhanden", editor.includes("__AURALIS_EDITOR_APP") && editor.includes('content="editor"'));
check("Editor-Version v1.9.17 in editor.html", editor.includes("1.9.17"));
check("Stufe-63-68-Inhalte in editor.html (Sync sichtbar)", editor.includes("Klingenhafen") && editor.includes("Silberacker") && editor.includes("Tunnelwächter") && editor.includes("Süddamm") && editor.includes("Sturmsee"));
check("Editor ohne Audio (kein voice-audio)", !editor.includes("voice-audio"));
check("Kein Artifact-Tunnel in editor.html", !editor.includes("installTunnel") && !editor.includes("data-hatch-cvm-bundle"));
check("Kein WebGPU/Auto-Qualität in editor.html", !editor.includes("forceWebGPU") && !editor.includes("autoQuality"));
check("1326-m-Welt in editor.html", editor.includes("scaleWorldPositions"));
check("Editor-Löschungen/Overrides in editor.html", editor.includes("loadWeltOverrides") && editor.includes("editorDeleted"));

const spiel = read("../index.html");
check("Spiel v6.8.1 mit Audio ?v=681", spiel.includes("voice-audio-1.js?v=681") && spiel.includes("voice-audio-8.js?v=681"));

if (fails) { console.error(`${fails} FAIL`); process.exit(1); }
console.log("ALL PASSED");
