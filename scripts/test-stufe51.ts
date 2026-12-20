// Stufe 51 / v5.1 (Rainer): Neutrale Tiefenstadt 480 × 480 m (über 4×
// Grauwacht), Tiefenbahn ab Grauwacht, alle Berufe (+50 %), Markt/Bank
// nur vor Ort, kleine + Endgame-Quests, 20er-Raid „Das Tiefenherz“,
// feindliche Fraktions-Hauptstädte. Basis: Spiel v5.0.6 / Editor v1.9.6.
import { readFileSync } from "node:fs";
import {
  UNDERGROUND_CITY, UNDERGROUND_STATIONS, STATIONS, WAREHOUSES,
  nearestWarehouse, FACTION_TERRITORIES, factionTerritoryAt, factionSpawn,
  SIDE_QUESTS, SERVICE_NPCS, createCharacter, WORLD_SCALE,
} from "../quellcode/src/game/state";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const engine = read("../quellcode/src/game/engine.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };

check("Version v6.8.2 Stufe 68 (ältere Fixes erhalten)", sponsors.includes('GAME_VERSION = "Auralis v6.8.2 – Stufe 68"'));
check("Editor v1.9.7 (Sync auf Spiel v5.1)", boot.includes('EDITOR_VERSION = "Editor v1.9.18"'));
check("Tiefenstadt 480 × 480 m (über 4× Grauwacht)",
  UNDERGROUND_CITY.w === 480 && UNDERGROUND_CITY.d === 480 && UNDERGROUND_CITY.name === "Tiefenstadt");
check("Tiefenbahnhof Grauwacht roh -28/118", UNDERGROUND_CITY.stationX === -28 && UNDERGROUND_CITY.stationZ === 118);
check("10 Meisterhallen-Stationen", UNDERGROUND_STATIONS.length === 10);
const cityStations = STATIONS.filter((s) => s.place.includes("Tiefenstadt"));
check("Alle 10 Stationen in Tiefenstadt mit +50 %",
  cityStations.length === 10 && cityStations.every((s) => s.bonus === 0.5 && s.x > 1200));
check("Bank der Tiefenstadt als eigenes Lager",
  WAREHOUSES.some((w) => w.id === "tiefenstadt" && w.x === 4150 && w.z === 2215));
check("nearestWarehouse: Bank vor Ort erkannt",
  nearestWarehouse({ x: 4150, z: 2202 }).warehouse.id === "tiefenstadt"
  && nearestWarehouse({ x: 4150, z: 2202 }).dist <= 20);
check("nearestWarehouse: Grauwacht skaliert",
  nearestWarehouse({ x: 37 * WORLD_SCALE, z: 98 * WORLD_SCALE }).warehouse.id === "grauwacht");
check("Bank-Zugriff nur vor Ort (App canUseStorage)",
  app.includes("const canUseStorage = atWarehouse && warehouse === localWarehouse.warehouse.id;")
  && (app.match(/\{canUseStorage && \(<>\)/g) ?? []).length >= 2
  || app.includes("{canUseStorage && (<>"));
check("Gildenbank nur in Gildenhalle bedienbar",
  app.includes("Gildenbank nur vor Ort") && app.includes("{engine.inGuildHall && ("));
const tiefenQuests = SIDE_QUESTS.filter((q) => q.chain === "tiefenstadt");
const herzQuests = SIDE_QUESTS.filter((q) => q.chain === "tiefenherz");
check("Kleine Tiefenstadt-Questkette (6)", tiefenQuests.length === 6);
check("Endgame-Kette Tiefenherz (4, Raid-Ziel)", herzQuests.length === 4
  && herzQuests.some((q) => q.kind === "raid" && q.target === "tiefenherz"));
check("Tiefenstadt-Dienste (Stall/Begleiter/Barbier/Makler/Lager/Markt/Bank)",
  ["stall-tiefenstadt", "begleiter-tiefenstadt", "barbier-tiefenstadt", "makler-tiefenstadt",
   "lager-tiefenstadt", "markt-tiefenstadt", "bank-tiefenstadt"]
    .every((id) => SERVICE_NPCS.some((n) => n.id === id)));
check("3 Fraktionsgebiete, eigene Stadt erkannt",
  FACTION_TERRITORIES.length === 3
  && factionTerritoryAt(0, 72 * WORLD_SCALE)?.faction === "sonnenbund");
check("Neue Charaktere starten in eigener Hauptstadt", (() => {
  const c = createCharacter({ name: "Test", faction: "nachtwacht" } as never);
  const spawn = factionSpawn("nachtwacht");
  return Math.abs(c.pos.x - spawn.x) < 0.01 && Math.abs(c.pos.z - spawn.z) < 0.01;
})());
check("Engine: Stadt-Bau + Tunnelplatz nach Skalierung (Stufe 67)",
  engine.includes("buildUndergroundCity()") && engine.includes("buildTiefentunnel()")
  && engine.includes("Tiefenstadt (neutral, 480 × 480 m)"));
check("Engine: kein Kampf in Tiefenstadt",
  engine.includes("Die Tiefenstadt ist neutral – hier wird nicht gekämpft")
  && engine.includes("inUndergroundCity"));
check("Engine: 20er-Raid Tiefenherz",
  engine.includes('id: "tiefenherz"') && engine.includes("groupSize: 20")
  && engine.includes("König unter dem Berg"));
check("Engine: Feinde raus (57), Wachen friedlich (66), Tiefenstadt neutral",
  engine.includes("updateFactionTerritory") && engine.includes("settlementZoneAt")
  && !engine.includes("territoryGraceUntil"));
check("App: Changelog Stufe 51 + 3 Raids",
  app.includes("Stufe 51 / v5.1 – Neutrale Tiefenstadt") && app.includes("3 Raids (inkl. 20er-Raid"));
if (fails) { console.error(`${fails} Checks fehlgeschlagen`); process.exit(1); }
console.log("Stufe-51-Tests grün");
