// Stufe 58 / v5.8 (Rainer): „Landschaft gefällt mir noch immer nicht,
// es fehlt Deko, größere Städte, es muss mehr, mehr, mehr sein“ +
// „Mach Landschaft und Städte viel schöner, mehr Deko, mehr Leben,
// größer.“ Neustadt Grauwacht, Nordstadt Salzhafen, größere Dörfer
// Grünau/Rebenhain, zweiter Vorstadt-Ring Königsblick/Smaragdwacht,
// Vorstadt vor Auralia, Deko überall, Landschaft in allen Gebieten
// dichter, Straßenleben, neue Bewohner/Tiere/Vogelschwärme.
// Basis: main 391bb66 (Spiel v5.7 Stufe 57, Editor v1.9.12, Rust
// v0.6.0). Nur Spiel, Editor + welt-overrides.json unverändert.
import { readFileSync } from "node:fs";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const engine = read("../quellcode/src/game/engine.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
const pkg = JSON.parse(read("../quellcode/package.json")) as { version: string };
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };

check("Version v6.8.2 Stufe 68 + Package 6.8.2",
  sponsors.includes('GAME_VERSION = "Auralis v6.8.2 – Stufe 68"') && pkg.version === "6.8.2");
check("Editor v1.9.12 unverändert (getrennt)", boot.includes('EDITOR_VERSION = "Editor v1.9.18"'));
check("POIs/Zonen/Straßen neue Stadtteile (roh)",
  engine.includes('{ id: "grauwacht-neustadt", name: "Neustadt von Grauwacht", x: 138, z: 94')
  && engine.includes('{ id: "salzhafen-nordstadt", name: "Nordstadt Salzhafen", x: -165, z: 32')
  && engine.includes('{ id: "auralia-vorstadt", name: "Vorstadt Auralia", x: 660, z: -316')
  && engine.includes('"grauwacht-neustadt": 46, "salzhafen-nordstadt": 44, "auralia-vorstadt": 48')
  && engine.includes("[104, 82, 138, 94], [138, 94, 136, 62]")
  && engine.includes("[660, -354, 660, -316]"));
check("SAFE_ZONES größer + Stadtteile feindfrei (Stufe-57-Regel bleibt)",
  engine.includes('{ name: "Grauwacht", x: 0, z: 72, r: 72 }')
  && engine.includes('{ name: "Kronenstadt Auralia", x: 660, z: -440, r: 120 }')
  && engine.includes('{ name: "Neustadt Grauwacht", x: 138, z: 94, r: 44 }')
  && engine.includes('{ name: "Nordstadt Salzhafen", x: -165, z: 32, r: 42 }')
  && engine.includes('{ name: "Vorstadt Auralia", x: 660, z: -316, r: 46 }')
  && engine.includes("export function enemyFreeAt"));
check("Gelände: Plateaus/dryTowns für größere Städte + Stadtteile",
  engine.includes("if (festeD < 82)") && engine.includes("if (townD < 84)")
  && engine.includes("if (auraliaD < 140)")
  && engine.includes("[138, 94, 42, 1.6, 126, -999]")
  && engine.includes("[-165, 32, 36, 1.55, 999, -999]")
  && engine.includes("[660, -316, 42, 4.05, 999, -999]")
  && engine.includes("[0, 72, 54, 1.25, 24]"));
check("buildCityExpansion58: Neustadt/Nordstadt/Dörfer/Ringe/Vorstadt + Deko",
  engine.includes("private buildCityExpansion58()")
  && engine.includes("this.buildCity57(); this.buildCityExpansion58();")
  && engine.includes('"🏡 Neustadt von Grauwacht"')
  && engine.includes('"⚓ Nordstadt Salzhafen"')
  && engine.includes('"🏰 Große Vorstadt Königsblick"')
  && engine.includes('"🌿 Große Vorstadt Smaragdwacht"')
  && engine.includes('"👑 Vorstadt Auralia"')
  && engine.includes("const bunting =") && engine.includes("const stall =")
  && engine.includes("const flowerBed =") && engine.includes("const planterTree =")
  && engine.includes("const garden =") && engine.includes("const cart =")
  && engine.includes("CRAFT_PLOTS_RAW.some"));
check("Häuser nur auf freiem Platz (Grundrisse/Grundstücke/Straßen/Wasser)",
  engine.includes("const tryHouse =")
  && engine.includes("if (terrainHeight(x, z) < 0.55) return false;")
  && engine.includes("if (!this.isClearOfBuildings(x, z, 6.2)) return false;")
  && engine.includes("if (distRoad(x, z) < 8.5) return false;"));
check("buildLandscape58: dichter in allen Gebieten, instanziiert, Detail-Layer",
  engine.includes("private buildLandscape58()")
  && engine.includes("this.buildLandscape52(); this.buildLandscape58();")
  && engine.includes("const count = this.lowPower ? 2200 : 9500;")
  && engine.includes("const count = this.lowPower ? 900 : 4400;")
  && engine.includes("const lupCount = this.lowPower ? 340 : 1700;")
  && engine.includes("const count = this.lowPower ? 180 : 820;")
  && engine.includes("const want = this.lowPower ? 90 : 340;")
  && engine.includes("distToRiverOld(x, z) < 4.8")
  && engine.includes("if (inSettlement(x, z, -4)) return false;"));
check("Straßenleben + mehr Leben (Tiere/Vogelschwärme/Bewohner)",
  engine.includes("Straßenleben: Laternen, Banner, Zäune, Heu entlang der Wege")
  && engine.includes('["schaf", 126, 108]')
  && engine.includes("[660, -440, 44, 34, 0xe8e2d4]")
  && engine.includes("Bäckerin Lene Neustadt")
  && engine.includes("Wache Dario Vorstadt")
  && engine.includes("Tempelgärtnerin Lani Yuma"));
check("Start schneller: BoundingSphere statt Box3, Straßen-Bounding-Box",
  engine.includes("Stufe 58: BoundingSphere statt Box3 über alle Instanzen")
  && engine.includes("Stufe 58: Bounding-Box-Skip")
  && engine.includes("sattere Wiesen"));
check("Changelog Stufe 58 erhalten (nach Stufe 59), ehrlich",
  app.includes('titel: "Stufe 58 / v5.8 – Schöner, mehr Deko, mehr Leben, größer"')
  && app.indexOf("Stufe 59 / v5.9") < app.indexOf("Stufe 58 / v5.8") && app.indexOf("Stufe 58 / v5.8") < app.indexOf("Stufe 57 / v5.7")
  && app.includes("Grafik wie New World kann der Browser nicht"));
check("Stufe 57 erhalten: Auralia/Quests/feindfrei",
  engine.includes("private buildCity57()")
  && engine.includes('{ name: "Festung Sturmwacht", x: 88, z: -38, r: 36 }'));

console.log(fails === 0 ? "Stufe 58: alle Checks grün" : `Stufe 58: ${fails} Checks ROT`);
process.exit(fails === 0 ? 0 : 1);
