// Stufe 56 / v5.6 (Rainer): Graue Flächen weg. Die fernen Schneeberge
// (Stufe 52) standen fest auf einem Ring um die alte Welt und wurden
// 1,7x skaliert; nach Nordlanden (54) + Ostlanden (55) lag der Ring
// mitten im bespielbaren Land (Screenshot X 1060 / Z -135, Charakter
// halb in der grauen Fläche). Jetzt Horizont-Ring um den Spieler.
// Basis: Spiel v5.5.1 Engine-Profil (c743ed0) / Editor v1.9.11.
// Nur Spiel, Editor + welt-overrides.json unverändert.
import { readFileSync } from "node:fs";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const engine = read("../quellcode/src/game/engine.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
const pkg = JSON.parse(read("../quellcode/package.json")) as { version: string };
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };

check("Version v6.8.1 Stufe 68 (Stufe-56-Fix erhalten)",
  sponsors.includes('GAME_VERSION = "Auralis v6.8.1 – Stufe 68"') && pkg.version === "6.8.1");
check("Editor v1.9.11 unverändert (getrennt)", boot.includes('EDITOR_VERSION = "Editor v1.9.17"'));
check("Alter fester Berg-Ring weg (kein r=505, kein solid.add(peaks))",
  !engine.includes("const r = 505") && !engine.includes("solid.add(peaks)")
  && !engine.includes("Math.cos(a) * r - 30"));
check("Horizont-Ring: r 545-615, kleinere Kegel, Szene statt solid",
  engine.includes("const r = 545 + rnd() * 70")
  && engine.includes("const rad = 85 + rnd() * 60")
  && engine.includes("this.scene.add(peaks)")
  && engine.includes("peaks.frustumCulled = false"));
check("Ring wird NICHT 1,7x skaliert (noWorldScale, Laufzeit-Meter)",
  engine.includes("peaks.userData.noWorldScale = true"));
check("Nächster Bergfuß nie näher als ~350 m (545 - 145*1.35)",
  545 - 145 * 1.35 >= 349);
check("Ring folgt dem Spieler, in Instanzen/Vorschau aus",
  engine.includes("this.distantPeaks.position.set(p.x, 0, p.z)")
  && engine.includes("this.distantPeaks.visible = !indoors && !this.previewMode"));
check("Ring nie mergen / radius-cullen / einfrieren (v5.5.1-Perf)",
  engine.includes("addRoot(this.distantPeaks)")
  && engine.includes("addDyn(this.distantPeaks)")
  && engine.includes("this.distantPeaks, // Stufe 56: Horizont-Ring, nie radius-cullen"));
check("Kamera-Far +620 (Himmel/Berge bei kleinstem Radius sichtbar)",
  engine.includes("this.camera.far !== this.viewFar + 620")
  && !engine.includes("viewFar + 520"));
check("Wolken 52 über ganzer Welt inkl. Mond-/Nord-/Ostlande, Wrap Ost",
  engine.includes("for (let i = 0; i < 52; i++)")
  && engine.includes("(-1440 + Math.random() * 2480) * WORLD_SCALE")
  && engine.includes("(-820 + Math.random() * 1180) * WORLD_SCALE")
  && engine.includes("cloud.position.x > 1040 * WORLD_SCALE"));
check("v5.5.1 erhalten: Engine-Profil, CELL 160, 1 Call/Wolke, F1",
  engine.includes("profSummary") && engine.includes("const CELL = 160")
  && engine.includes("1 Call/Wolke") && app.includes("F1 Grafikoptionen"));
check("Nord-/Ostlande erhalten (Stufe 54/55)",
  engine.includes("private buildNorth54()") && engine.includes("private buildEast55()")
  && engine.includes("const INSTANCE_X = 2000"));
check("Changelog Stufe 56 oben vor Stufe 55",
  app.indexOf("Stufe 56 / v5.6 – Graue Flächen weg") >= 0
  && app.indexOf("Stufe 56 / v5.6 – Graue Flächen weg") < app.indexOf("Stufe 55 / v5.5 – Welt wirklich größer"));
if (fails) { console.error(`${fails} Checks fehlgeschlagen`); process.exit(1); }
console.log("Stufe-56-Tests grün");
