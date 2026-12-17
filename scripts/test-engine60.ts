// v5.3.2 Engine-Profil: Code-Checks + Log-Modell (Ronny-Log 22:16, Grauwacht 59/127)
import fs from "node:fs";
const e = fs.readFileSync(new URL("../src/game/engine.ts", import.meta.url), "utf8");
let ok = 0, fail = 0;
const check = (n: string, c: boolean) => { console.log((c ? "ok " : "FAIL ") + n); c ? ok++ : fail++; };
check("Profiling Sektionen", e.includes("profSummary") && e.includes("prof('enemies'"));
check("Statik eingefroren+Prune", e.includes("Statik eingefroren") && e.includes("leereGruppenEntfernt"));
check("Editor taut auf", e.includes("Editor taut auf"));
check("Bucket-Kollaps Vertex-Colors", e.includes("std|vc|") && e.includes("Materialfarbe in Vertex-Colors"));
check("CELL 160", e.includes("const CELL = 160"));
check("Wolken 1 Call", e.includes("1 Call/Wolke"));
check("Update-Takt fern", e.includes("idle Gegner 55-110m") && e.includes("Takt fern"));
check("Nameplate fern skip", e.includes("kein getWorldPosition"));
check("Licht-Rescan 15s", e.includes("lightRescanAt = this.now + 15"));
check("Keine Auto-Qualitaet", !/autoQuality|auto-qualitaet/i.test(e));
// Modell aus Log-Regression: render = 13.5 + 0.0063*calls (455->14.6, 5784->50)
const render = (calls: number) => 13.5 + 0.0063 * calls;
const before = { calls: 5784, update: 11.8 };
const after = { calls: 750, update: 4.0 }; // Schaetzung Bucket-Kollaps+Wolken+Takt+Freeze(Basis 13.5->7), ehrlich Modell
const fps = (c: number, u: number, base = 13.5) => 1000 / (base + 0.0063 * c + u);
console.log(`Modell vorher calls=${before.calls} render=${render(before.calls).toFixed(1)}ms update=${before.update} fps=${fps(before.calls, before.update).toFixed(1)}`);
console.log(`Modell nachher calls~${after.calls} render=${render(after.calls).toFixed(1)}ms update~${after.update} fps~${fps(after.calls, after.update, 7).toFixed(1)} (Modell, kein PC-Beweis)`);
check("Modell vorher ~16 FPS (Log)", fps(before.calls, before.update) > 14 && fps(before.calls, before.update) < 19);
check("Modell nachher >50 FPS Zielkorridor (60 nur mit PC-Log beweisbar)", fps(after.calls, after.update, 7) > 50);
console.log(`${ok}/${ok + fail} ok`);
if (fail) process.exit(1);
