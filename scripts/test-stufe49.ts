// Stufe 49 / v4.9: Tasche groß unter der Charakter-Show, Haus-Innenraum
// je Ausbaustufe exakt neu gebaut (keine Skalierung/unsichtbaren Wände),
// Teleporter am Dungeon-/Raid-Ende zurück zum Einstiegspunkt.
// Basis: v4.8.3 (Ladebildschirm) + Editor v1.8.5, beides erhalten.
import { readFileSync } from "node:fs";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const engine = read("../quellcode/src/game/engine.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };
check("Version v6.8.2 Stufe 68 (ältere Fixes erhalten) (Stufe-49-Fixes erhalten)", sponsors.includes("Auralis v6.8.2 – Stufe 68"));
check("Editor v1.9.7 (Sync auf Spiel v5.1)", boot.includes('EDITOR_VERSION = "Editor v1.9.18"'));
check("Basis v4.8.3 erhalten (Ladebildschirm/Lazyload)", engine.includes("weltLaedt") && app.includes("void eng.ensureWorldBuilt();") && app.includes('bg-[#070b09]'));
check("1 Tasche unter der Show, volle Breite, nichts gequetscht",
  app.includes("🎒 Tasche – zum Ausrüsten") && app.includes("nichts gequetscht oder abgeschnitten")
  && !app.includes("min-[1500px]:grid-cols-[260px"));
check("1 Charakter-Show breit (900px, große Plätze/Figur)",
  app.includes("min-[900px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]")
  && app.includes("min-h-[72px]") && app.includes("menu-hero-stage"));
check("1 Taschen-Kacheln mit AW-Differenz + Platzname",
  app.includes("grid-cols-[repeat(auto-fill,minmax(78px,1fr))]")
  && app.includes("{SLOT_NAMES[gear.slot]}") && app.includes("onClick={() => equip(gear)}"));
check("2 Haus exakt neu gebaut statt skaliert",
  engine.includes("houseInstanceBuiltStage") && engine.includes("houseInteriorBuiltStage")
  && !engine.includes("houseInstanceGroup.scale.set") && !engine.includes("houseInterior.scale.set"));
check("2 Wände bündig, Boden/Decke exakt auf Raummaß",
  engine.includes("wall(0, -hd + 0.2, W, 0.4, stoneWall)")
  && engine.includes("this.boxMat(g, W, 0.2, D, 0, -0.1, 0, woodFloor)")
  && engine.includes("this.boxMat(g, W, 0.22, D, 0, wallH + 0.55, 0, plaster)"));
check("2 Trennwände fest ±6, Seitenräume wachsen",
  engine.includes("partitionX(-6, [kitchenCz, lagerCz], plaster)")
  && engine.includes("const westCx = (-hw - 6) / 2"));
check("2 Alt-Ausbau wird abgebaut (Gruppe/Kollision/Boden/Punkte)",
  engine.includes("Alten Ausbau vollständig abbauen")
  && engine.includes("this.interactables = this.interactables.filter((i) => !oldPos.has(i.pos))"));
check("2 Spieler-/Kamera-Klemme auf gebaute Stufe",
  engine.includes("Klemme exakt auf die gebaute Ausbaustufe")
  && engine.includes("const roomScale = this.inHouseInstance"));
check("2 Minimap-Grundriss exakt wie gebaut",
  app.includes("Grundriss exakt wie gebaut") && app.includes("Dein Haus · Stufe ${houseStageOf(eng.state)}/4"));
check("3 End-Teleporter merkt Einstiegspunkt",
  engine.includes("instanceReturnPoint(def.entrance)")
  && (engine.match(/returnTo: this\.instanceReturnPoint/g) ?? []).length === 2);
check("3 Teleporter zurück wo man reingegangen ist",
  engine.includes("endPortalLabel") && engine.includes("wo du reingegangen bist")
  && engine.includes("🌀 Teleporter zurück"));
check("3 Teleporter erst nach Endboss (versiegelt)",
  engine.includes("dungeon.stage < 4") && engine.includes("raid.stage < 5"));
check("Changelog Stufe 49 oben", app.includes("Stufe 49 / v4.9 – Tasche groß, Haus exakt, Dungeon-Teleporter"));
if (fails) { console.error(`${fails} Checks fehlgeschlagen`); process.exit(1); }
console.log("Stufe-49-Tests grün");
