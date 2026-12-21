// Editor v1.9.21 Sync auf Spiel v7.0 / Stufe 70 (Ronny Dauer-Freigabe Editor-Sync):
// Eingang Unterstadt + PvP-Zonen Blutbucht/Knochenriff/Sturmklippen auch im Editor,
// Kollision/Gebiete-Menü aus v1.9.18 und Festland Stufe 69 erhalten, Editor ohne Audio.
import { readFileSync } from "node:fs";
let fails = 0;
const check = (n: string, ok: boolean) => { console.log(`${ok ? "✔" : "✘ FAIL"} ${n}`); if (!ok) fails++; };
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const engine = read("../quellcode/src/game/engine.ts");
const app = read("../quellcode/src/App.tsx");
const boot = read("../quellcode/src/game/editorBoot.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const editorHtml = read("../editor.html");

check("Editor v1.9.21", boot.includes('EDITOR_VERSION = "Editor v1.9.21"') && boot.includes('EDITOR_VERSION_NUMMER = "1.9.21"'));
check("Spiel v7.0 Stufe 70", sponsors.includes("Auralis v7.0 – Stufe 70"));
for (const m of ["EINGANG UNTERSTADT", "Blutbucht", "Knochenriff", "Sturmklippen", "pvpZoneAt", "Tunnelwächterin Mila"])
  check(`Stufe-70-Marker im Quellcode: ${m}`, engine.includes(m) || app.includes(m));
for (const m of ["Welt-Editor v1.9.21", "EINGANG UNTERSTADT", "Blutbucht", "Sturmklippen", "Platz der Mitte", "buildFestland69"])
  check(`Stufe-70/69-Marker in editor.html: ${m}`, editorHtml.includes(m));
check("Editor ohne Audio", !editorHtml.includes("voice-audio"));
check("Kein Artifact/WebGPU/Auto-Qualität in editor.html",
  !editorHtml.includes("artifact") && !editorHtml.includes("WebGPURenderer") && !editorHtml.includes("autoQuality"));
// v1.9.18 erhalten
check("Kollisions-Anzeige Standard AUS", engine.includes("private editorShowColliders = false"));
check("Haus-Kollision strikt am Haus", engine.includes("hausColliderPasst(c, { x: ox, z: oz, rot: eo.orig!.rot }, fp)"));
check("Gebiete-Menü erhalten", app.includes('["gebiete","Gebiete"]') && engine.includes("editorJumpToDungeon"));
check("Kamera-Klemmung instanzfähig", engine.includes("clamp(this.editorCamPos.x, 3600, 4400)"));

if (fails) { console.error(`\n${fails} FAIL`); process.exit(1); }
console.log("\nALL PASSED");
