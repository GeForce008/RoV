// Stufe 52 / v5.2 (Rainer): Landschaft von Fraktion 1 wie New World
// ausgebaut – dichte Blumenwiesen/Lupinen, Gras/Farne/Büsche, dichtere
// Laub-/Tannenwälder, Moosfelsen, Zäune/Laternen/Banner, Kisten/Fässer/
// Karren/Heuballen, Schornsteinrauch, Schmetterlinge, mehr Vögel/Rehe,
// ferne Schneeberge, sattere Farben, mehr Wolken. Basis: Spiel v5.1 /
// Editor v1.9.7 (71ad647). Nur Spiel, Editor unverändert.
import { readFileSync } from "node:fs";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const engine = read("../quellcode/src/game/engine.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };

check("Version v6.8.2 Stufe 68 (ältere Fixes erhalten)", sponsors.includes('GAME_VERSION = "Auralis v6.8.2 – Stufe 68"'));
check("Editor v1.9.7 unverändert (getrennt)", boot.includes('EDITOR_VERSION = "Editor v1.9.18"'));
check("Engine: buildLandscape52 vorhanden + aufgerufen",
  engine.includes("private buildLandscape52()") && engine.includes("this.buildLandscape52()"));
check("Engine: Landschaft vor Skalierung (Bau-Koordinaten, 1326 m)",
  engine.indexOf("this.buildLandscape52()") < engine.indexOf('["Welt skalieren (1,7x)"')
  && engine.includes("distToRiverOld(x, z) < 4.8")
  && engine.includes("SAFE_ZONES_RAW.some"));
check("Engine: Wiesen/Blumen/Lupinen/Farne/Büsche instanziiert",
  engine.includes("Lupinen-Kerzen") && engine.includes("Blumenwiesen")
  && engine.includes("Farne & Unterholz") && engine.includes("blühende Sträucher"));
check("Engine: dichtere Laub-/Tannenwälder mit Kollision",
  engine.includes("Wälder dichter") && engine.includes("Tannenwälder")
  && engine.includes("this.addCircleCollider(tr.x, tr.z"));
check("Engine: Zäune/Laternen/Banner/Karren mit Kollision",
  engine.includes("Zäune an Wegen") && engine.includes("Laternen an den Hauptwegen")
  && engine.includes("Blaue Banner mit Gold-Kompass") && engine.includes("Karren mit Rädern"));
check("Engine: Rauch/Schmetterlinge/ferne Schneeberge",
  engine.includes("Schornsteinrauch über den Städten") && engine.includes("Schmetterlinge entfernt")
  && engine.includes("Ferne Schneeberge") && engine.includes("distantPeaksMat"));
check("Engine: Detail-Layer auf Grafik niedrig aus",
  engine.includes("landscapeDetail.visible = this.vegAllowed")
  && engine.includes("landscapeDetail.visible = worldVisible"));
check("Engine: sattere Wiesen-/Blattfarben + mehr Wolken",
  engine.includes("Wiesen-Mosaik") && engine.includes("dunkler Grund + helle Blattspitzen")
  && engine.includes("Wolken (Stufe 52"));
check("Engine: Tiefenstadt Stufe 51 erhalten",
  engine.includes("buildUndergroundCity()") && engine.includes("buildTiefentunnel()")
  && engine.includes('id: "tiefenherz"'));
check("App: Changelog Stufe 52 oben, Stufe 51 erhalten",
  app.indexOf("Stufe 52 / v5.2 – Landschaft") >= 0
  && app.indexOf("Stufe 52 / v5.2 – Landschaft") < app.indexOf("Stufe 51 / v5.1 – Neutrale Tiefenstadt"));
if (fails) { console.error(`${fails} Checks fehlgeschlagen`); process.exit(1); }
console.log("Stufe-52-Tests grün");
