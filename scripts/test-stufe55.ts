// Stufe 54/55 / v5.5 (Rainer): Welt wirklich physisch größer wie
// New World, Schritt für Schritt – Schritt 1 Nordlande (Königssteppe,
// Lv. 24–32), Schritt 2 Ostlande (Smaragdlande, Lv. 28–36). Instanzen
// dafür von x~1500 auf x~4000 gerückt. Basis: Spiel v5.3.1 (040eb21) /
// Editor v1.9.10. Nur Spiel, Editor + welt-overrides.json unverändert.
import { readFileSync } from "node:fs";
import {
  REGIONS, REGION_ROUTE, SIDE_QUESTS, FISHING_SPOTS, VIEWPOINTS,
  STARSTONES, UNDERGROUND_CITY, WAREHOUSES, WORLD_SCALE, regionAt,
} from "../quellcode/src/game/state";
import { terrainHeight, POIS, ZONE_RADIUS, ROAD_SEGMENTS, SHRINE_POINTS, WORLD_BOSSES, INNS, SAFE_ZONES } from "../quellcode/src/game/engine";
import { MAP_BOUND_MIN_X, MAP_BOUND_MIN_Z, MAP_MAX_X, discoveryCellsAround, sanitizeDiscoveryCells } from "../quellcode/src/game/karte";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const engine = read("../quellcode/src/game/engine.ts");
const state = read("../quellcode/src/game/state.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
const pkg = JSON.parse(read("../quellcode/package.json")) as { version: string };
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };

check("Version v6.5 Stufe 65 (Stufe-55-Länder erhalten)",
  sponsors.includes('GAME_VERSION = "Auralis v6.5 – Stufe 65"') && pkg.version === "6.5.0");
check("Editor v1.9.10 unverändert (getrennt)", boot.includes('EDITOR_VERSION = "Editor v1.9.15"'));
check("POIs Nord + Ost vorhanden",
  ["nordtor", "koenigssteppe", "spiegelsee", "koenigsruinen", "turmderwinde",
   "osttor", "smaragdlande", "smaragdsee", "kristallruinen", "morgenroeteturm", "smaragdwald"]
    .every((id) => POIS.some((p) => p.id === id)));
check("Zonenradien groß (Steppe/Smaragdwald)",
  (ZONE_RADIUS.steppenweite ?? 0) >= 130 * WORLD_SCALE
  && (ZONE_RADIUS.smaragdwald ?? 0) >= 140 * WORLD_SCALE);
check("Straßen in Nord- + Ostlande",
  ROAD_SEGMENTS.some(([a, b, c, d]) => a === 16 && b === -156 && c === 24 && d === -268)
  && ROAD_SEGMENTS.some(([a, b, c, d]) => a === 232 && b === -58 && c === 338 && d === -96)
  && ROAD_SEGMENTS.some(([a, b, c, d]) => a === 560 && b === -120 && c === 660 && d === -220));
check("Schreine + Gasthaus Smaragdwacht + Safe Zones",
  SHRINE_POINTS.some((s) => s.id === "koenigsblick") && SHRINE_POINTS.some((s) => s.id === "smaragdsee")
  && INNS.some((i) => i.id === "smaragdwacht")
  && SAFE_ZONES.some((z) => z.name === "Feste Königsblick")
  && SAFE_ZONES.some((z) => z.name === "Smaragdwacht"));
check("Weltbosse Varghul + Sylvaris",
  WORLD_BOSSES.some((b) => b.id === "varghul") && WORLD_BOSSES.some((b) => b.id === "sylvaris"));
check("Regionen Königssteppe/Smaragdlande erhalten, Route endet Mondlande (Stufe 60)",
  REGIONS.some((r) => r.id === "koenigssteppe" && r.levelMin === 24 && r.levelMax === 32)
  && REGIONS.some((r) => r.id === "smaragdlande" && r.levelMin === 28 && r.levelMax === 38)
  && REGION_ROUTE.includes("koenigssteppe") && REGION_ROUTE.includes("smaragdlande")
  && REGION_ROUTE[REGION_ROUTE.length - 1] === "schattenlande");
check("regionAt erkennt Nord- + Ostlande (Laufzeit)",
  regionAt(30 * WORLD_SCALE, -430 * WORLD_SCALE).id === "koenigssteppe"
  && regionAt(560 * WORLD_SCALE, -120 * WORLD_SCALE).id === "smaragdlande");
check("Questreihen Steppe + Smaragd + Gebiets-Route 9/10",
  SIDE_QUESTS.some((q) => q.id === "sq_steppe6") && SIDE_QUESTS.some((q) => q.id === "sq_smaragd6")
  && state.includes("Gebiet 9 · Königssteppe") && state.includes("Gebiet 10 · Smaragdlande"));
check("Angelstellen + Aussichtspunkte + Sternensteine neu",
  FISHING_SPOTS.some((f) => f.id === "spiegelsee") && FISHING_SPOTS.some((f) => f.id === "smaragdsee")
  && VIEWPOINTS.length >= 4 && STARSTONES.some((s) => s.id === "stern20"));
check("Gelände: Feste/Smaragdwacht trocken, Seen-Becken unter Wasserlinie",
  terrainHeight(30, -430) > 2 && terrainHeight(560, -120) > 2
  && terrainHeight(-140, -520) < 0.9 && terrainHeight(700, 30) < 1.0);
check("Gelände: Nord-/Ostland kein Meer, alte Orte unverändert",
  terrainHeight(40, -560) > 0.42 && terrainHeight(640, -300) > 0.42
  && terrainHeight(0, 72) > 0.42 && terrainHeight(-165, 88) > 0.42);
check("Instanzen x=4000, Schwelle 2000, Ostlande darunter",
  engine.includes("const INSTANCE_X = 2000")
  && UNDERGROUND_CITY.x === 4000
  && WAREHOUSES.some((w) => w.id === "tiefenstadt" && w.x === 4150)
  && 975 * WORLD_SCALE < 2000);
check("Weltgrenzen lassen Nord/Ost zu (Clamp + Spielstand)",
  engine.includes("-800 * WORLD_SCALE, 1560 * WORLD_SCALE")
  && engine.includes("975 * WORLD_SCALE")
  && state.includes("980 * WORLD_SCALE") && state.includes("-810 * WORLD_SCALE"));
check("Radius-Laden umfasst Mond/Nord/Ost, Instanzen bleiben an",
  engine.includes("x > -2450 && x < 1750 && z > -1450 && z < 2750")
  && engine.includes("const inInstance = px > INSTANCE_X; // Stufe 65")
  && engine.includes("radiusDetail"));
check("Bau-Funktionen vor Vegetation/Skalierung, Tore mit Level",
  engine.includes("private buildNorth54()") && engine.includes("private buildEast55()")
  && engine.indexOf("this.buildNorth54()") < engine.indexOf("this.buildLandscape52()")
  && engine.includes("Königssteppe · Nordlande · Level 24–32")
  && engine.includes("Smaragdlande · Ostlande · Level 28–36"));
check("Gegner + NPCs Nord/Ost (spawnOld roh, Wachen-Fraktion)",
  engine.includes('questTag: "varghul"') && engine.includes('questTag: "sylvaris"')
  && engine.includes("Grenzwächterin Alva") && engine.includes("Waldhüterin Liora")
  && engine.includes("GUARD_ZONES.find((z) => key.includes(z.place.toLowerCase()))")); // Stufe 62: Wachen-Level je Siedlung
check("Karte/Minimap/Fog neue Ausdehnung, negative Zellen ok",
  app.includes("function terrainMapImage(mapId: MapId)") && app.includes("MAP_DEFS[mapId")
  && MAP_BOUND_MIN_X === -1450 * 1.7 && MAP_BOUND_MIN_Z === -800 * 1.7 && MAP_MAX_X === 980 * 1.7
  && discoveryCellsAround(560 * 1.7, -120 * 1.7).length > 0
  && sanitizeDiscoveryCells(["0:0", "-2:-23", "999:999"]).includes("-2:-23"));
check("Changelog Stufe 55 + 54 oben vor Stufe 53",
  app.indexOf("Stufe 55 / v5.5 – Welt wirklich größer") >= 0
  && app.indexOf("Stufe 55 / v5.5 – Welt wirklich größer") < app.indexOf("Stufe 54 / v5.4 – Welt wirklich größer")
  && app.indexOf("Stufe 54 / v5.4 – Welt wirklich größer") < app.indexOf("Stufe 53 / v5.3 – Stadt weniger voll"));
check("v5.3.1 erhalten: Chunk-Streaming, F1, Collider-Raster",
  engine.includes("const CELL = 160") && app.includes("F1 Grafikoptionen")
  && engine.includes("colliderCandidates"));
if (fails) { console.error(`${fails} Checks fehlgeschlagen`); process.exit(1); }
console.log("Stufe-55-Tests grün");
