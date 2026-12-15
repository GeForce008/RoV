// Stufe 41: Logiktests für Karte-aufdecken, Altstand-Migration und
// Gebiets-Questfolge. Ausführen: bun run test:stufe41
import {
  DISCOVERY_CELL, discoveryCellsAround, isDiscoveredAt,
  sanitizeDiscoveryCells, seedDiscoveryCells,
} from "../src/game/karte";
import {
  REGIONS, REGION_ROUTE, SIDE_QUESTS, createCharacter, normalizeState,
} from "../src/game/state";

let failures = 0;
function check(name: string, ok: boolean) {
  console.log(`${ok ? "✓" : "✗ FEHLER"} ${name}`);
  if (!ok) failures++;
}

// Entdeckung: Radius deckt Zellen auf, ferne Orte bleiben dunkel.
const cells = discoveryCellsAround(0, 72 * 1.7, 95);
check("Entdeckung erzeugt Zellen", cells.length > 10);
check("Startgebiet entdeckt", isDiscoveredAt(cells, 0, 72 * 1.7));
check("Frostmark bleibt dunkel", !isDiscoveredAt(cells, -150 * 1.7, -185 * 1.7));
check("Zellgröße plausibel", DISCOVERY_CELL >= 20 && DISCOVERY_CELL <= 60);
check("Kaputte Zellen werden verworfen",
  sanitizeDiscoveryCells(["1:2", "x:y", "999:999", 42, null]).join() === "1:2");

// Neuer Charakter: Startgebiet + Grauwacht entdeckt, Rest dunkel.
const fresh = createCharacter({
  name: "Test", gender: "m", skin: 0, hair: 0, hairColor: 0,
  faction: "sonnenbund", primary: "schwert", secondary: "bogen",
} as never);
check("Neuer Charakter hat entdeckte Zellen", fresh.discoveredCells.length > 10);
check("Neuer Charakter kennt Grauwacht", fresh.discoveredPois.includes("stadt"));
check("Neuer Charakter kennt Salzhafen noch nicht", !fresh.discoveredPois.includes("salzhafen"));

// Altstand ohne Stufe-41-Felder: Schreine entdeckt, Rest dunkel.
const alt = JSON.parse(JSON.stringify(fresh)) as Record<string, unknown>;
delete alt.discoveredCells;
delete alt.discoveredPois;
alt.shrines = ["stadt", "salzhafen"];
const migrated = normalizeState(alt);
check("Altstand migriert", !!migrated);
check("Altstand: Salzhafen-Schrein entdeckt",
  !!migrated && isDiscoveredAt(migrated.discoveredCells, -165 * 1.7, 92 * 1.7));
check("Altstand: Frostmark dunkel",
  !!migrated && !isDiscoveredAt(migrated.discoveredCells, -150 * 1.7, -185 * 1.7));
check("Altstand: POIs aus Schreinen", !!migrated
  && migrated.discoveredPois.includes("salzhafen")
  && !migrated.discoveredPois.includes("frostmark"));
check("Seed deckt Startgebiet auf",
  isDiscoveredAt(seedDiscoveryCells([]), 0, 72 * 1.7));

// Gebietsreise: Reihenfolge, Levelbereiche, gültige visit-Ziele.
const route = SIDE_QUESTS.filter((q) => q.chain === "gebietsreise");
check("Gebietsreise hat 10 Quests", route.length === 10);
check("Gebietsreise startet Lv. 10 nach Salzhafen",
  route[0]?.target === "salzhafen" && route[0]?.levelMin === 10);
check("Gebietsreise endet in Yumara",
  route[route.length - 1]?.target === "dschungel");
check("Alle Gebietsquests sind visit mit Levelbereich",
  route.every((q) => q.kind === "visit" && q.levelMin && q.levelMax && q.levelMax > q.levelMin));
check("Levelbereiche steigen", route.every((q, i) => i === 0 || (q.levelMin ?? 0) >= (route[i - 1]?.levelMin ?? 0)));
const poiIds = new Set([
  "stadt", "salzhafen", "rebenhain", "hochland", "frostmark", "festung",
  "moor", "wueste", "aschenlande", "pirateninsel", "dschungel",
]);
check("Alle Ziele sind echte POI-IDs", route.every((q) => poiIds.has(q.target)));
check("Alle Geber gesetzt", route.every((q) => q.giver.length > 2));

// Regionen: Levelbereiche + Route vollständig.
check("Grauwacht Lv. 1–10",
  REGIONS.find((r) => r.id === "grauwacht")?.levelMin === 1
  && REGIONS.find((r) => r.id === "grauwacht")?.levelMax === 10);
check("Alle Regionen haben Levelbereich",
  REGIONS.every((r) => r.levelMin >= 1 && r.levelMax > r.levelMin));
check("Route enthält alle Regionen",
  REGION_ROUTE.length === REGIONS.length
  && REGION_ROUTE.every((id) => REGIONS.some((r) => r.id === id)));

if (failures > 0) {
  console.error(`\n${failures} Test(s) fehlgeschlagen.`);
  process.exit(1);
}
console.log("\nAlle Stufe-41-Logiktests bestanden.");
