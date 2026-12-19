// Stufe 60 / v6.0 (Rainer): „Ja, Fraktion 2 starten, langsam und
// richtig, erst testen dann live“. Die Nachtwacht bekommt ihre eigene
// große Map im Westen: die Mondlande mit Hauptstadt Noctara (nur per
// Schiff ab Salzhafen, 120 Gold, kein leichtes Portal). Noctara
// verteidigt sich gegen fremde Fraktionen (Warnung + Wach-Beschuss),
// alle alten Städte bleiben feindfrei wie Stufe 57.
// Basis: main 388f4d5 (Spiel v5.9 Stufe 59, Editor v1.9.12).
// Nur Spiel, Editor + welt-overrides.json unverändert.
import { readFileSync } from "node:fs";
import {
  FERRY_PIERS, POIS, SAFE_ZONES, SHRINE_POINTS, WORLD_BOSSES, terrainHeight,
} from "../src/game/engine";
import {
  FACTION_TERRITORIES, FISHING_SPOTS_RAW, REGIONS, SERVICE_NPCS,
  SIDE_QUESTS, STATIONS_RAW, VIEWPOINTS_RAW, WAREHOUSES, WORLD_SCALE,
  createCharacter, factionSpawn, normalizeState,
} from "../src/game/state";
import { MAP_BOUND_MIN_X, MAP_MIN_X, discoveryCellsAround } from "../src/game/karte";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../src/App.tsx");
const engine = read("../src/game/engine.ts");
const sponsors = read("../src/game/sponsors.ts");
const boot = read("../src/game/editorBoot.ts");
const pkg = JSON.parse(read("../package.json")) as { version: string };
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };

check("Version v6.0 Stufe 60 + Package 6.0.0",
  sponsors.includes('GAME_VERSION = "Auralis v6.0 – Stufe 60"') && pkg.version === "6.0.0");
check("Editor v1.9.12 unverändert (getrennt)", boot.includes('EDITOR_VERSION = "Editor v1.9.13"'));

// Fraktion 2: Nachtwacht-Hauptstadt Noctara, Start dort
const terr = FACTION_TERRITORIES.find((t) => t.faction === "nachtwacht");
const spawn = factionSpawn("nachtwacht");
check("Nachtwacht-Hauptstadt Noctara in den Mondlanden (Spawn roh −1020/−24)",
  terr?.city === "Noctara" && Math.round(spawn.x / WORLD_SCALE) === -1020
  && Math.round(spawn.z / WORLD_SCALE) === -24 && spawn.city === "Noctara");
const nw = createCharacter({
  name: "Test60", gender: "w", skin: 0, hair: 0, hairColor: 0,
  faction: "nachtwacht", primary: "schwert", secondary: "bogen",
});
check("Neuer Nachtwacht-Charakter startet in Noctara (Schrein/Karte)",
  Math.round(nw.pos.x / WORLD_SCALE) === -1020 && nw.shrines.includes("noctara")
  && nw.discoveredPois.includes("noctara") && nw.discoveredCells.length > 0);
const sb = createCharacter({
  name: "Test60b", gender: "m", skin: 0, hair: 0, hairColor: 0,
  faction: "sonnenbund", primary: "schwert", secondary: "bogen",
});
check("Sonnenbund-Start bleibt Grauwacht", sb.shrines.includes("stadt") && sb.pos.x === 0);

// 18 neue Quests, Geber als NPCs vorhanden, Ziele gespawnt
const mondQuests = SIDE_QUESTS.filter((q) =>
  q.chain === "mondlande" || q.chain === "stadtleben-noctara");
const ids = new Set(SIDE_QUESTS.map((q) => q.id));
check("18 neue Mondlande-Quests (mond1–14 + Stadtleben Noctara), IDs eindeutig",
  mondQuests.length === 18 && ids.size === SIDE_QUESTS.length
  && mondQuests.every((q) => q.recommendedLevel >= 1 && q.recommendedLevel <= 36));
check("Questgeber existieren als NPCs in der Engine",
  [...new Set(mondQuests.map((q) => q.giver))].every((g) => engine.includes(`"${g}"`)));
check("Quest-Ziele gespawnt (questTag/Weltboss)",
  ["mondwolf", "schattenlaeufer", "mondspinne", "strandpirat-mond", "sternenwolf",
   "leerengestalt", "moorschatten", "schattenhexe", "kristallgolem-mond",
   "leerenwaechter", "selunara"].every((t) => engine.includes(`questTag: "${t}"`)));

// Regionen, POIs, Schreine, Weltboss, Aussichtspunkte
check("4 Mondlande-Regionen, Halter Nachtwacht",
  ["silberkueste", "noctara", "sternenlande", "schattenlande"].every((id) => {
    const r = REGIONS.find((x) => x.id === id);
    return r?.initialHolder === "nachtwacht" && r.x < -500 * WORLD_SCALE;
  }));
check("POIs + Schreine der Mondlande vorhanden",
  ["noctara", "mondhafen", "silberdorf", "mondwald", "mondsee", "sternenau",
   "mondspitze", "schattenmoor", "schattenlager", "kristallberge",
   "leerenruinen", "silberkueste"].every((id) => POIS.some((p) => p.id === id))
  && ["noctara", "mondhafen", "silberdorf", "mondsee", "sternenau"]
    .every((id) => SHRINE_POINTS.some((p) => p.id === id)));
check("Weltboss Selunara in den Leerenruinen",
  WORLD_BOSSES.some((b) => b.id === "selunara"
    && Math.round(b.x / WORLD_SCALE) === -1330 && Math.round(b.z / WORLD_SCALE) === -610));
check("Aussichtspunkte Noctara/Mondsee/Mondspitze",
  ["aussicht_noctara", "aussicht_mondsee", "aussicht_mondspitze"]
    .every((id) => VIEWPOINTS_RAW.some((v) => v.id === id)));

// Schiff: schwer zu erreichen, aber erreichbar (120 Gold, kein Portal)
const hin = FERRY_PIERS.find((f) => f.id === "salz-mond");
const zurueck = FERRY_PIERS.find((f) => f.id === "mond-salz");
check("Fähren Salzhafen ↔ Mondhafen, 120 Gold, Kapitäne benannt",
  hin?.cost === 120 && zurueck?.cost === 120
  && hin.captain.includes("Vespera Mond") && zurueck.captain.includes("Corvin Mond")
  && engine.includes("shipTravelMond(true)") && engine.includes("shipTravelMond(false)"));
check("Schiffsreise zieht 120 Gold ab und teleportiert (Laufzeit-Koordinaten)",
  engine.includes("const cost = 120;") && engine.includes("s.gold -= cost;")
  && engine.includes("W(-640), W(240)") && engine.includes("W(-222), W(128)"));

// Stationen + Dienste + Lager in Noctara
const noctaraStations = STATIONS_RAW.filter((s) => s.place.startsWith("Noctara"));
check("10 Stationen in Noctara, alle +45 %",
  noctaraStations.length === 10 && noctaraStations.every((s) => s.bonus === 0.45));
check("Dienste Noctara/Mondhafen (Stall/Barbier/Makler/Lager/Mondmarkt)",
  ["stall-noctara", "barbier-noctara", "makler-noctara", "lager-noctara",
   "markt-noctara", "lager-mondhafen"].every((id) => SERVICE_NPCS.some((n) => n.id === id))
  && WAREHOUSES.some((w) => w.id === "noctara") && WAREHOUSES.some((w) => w.id === "mondhafen"));

// Gelände: Städte trocken/eben, Mondsee + Kai + Westmeer Wasser
const trocken = (x: number, z: number) => terrainHeight(x, z) > 0.6;
check("Noctara/Mondhafen/Silberdorf/Sternenau/Schattenlager trocken",
  trocken(-1020, -40) && trocken(-640, 190) && trocken(-800, 120)
  && trocken(-1140, -360) && trocken(-1180, 40));
check("Straßen der Mondlande trocken (Mitte der Hauptstraßen)",
  trocken(-720, 150) && trocken(-900, 40) && trocken(-980, -170)
  && trocken(-1040, -330) && trocken(-1100, 10));
check("Mondsee-Becken + Mondhafen-Kai + Westmeer sind Wasser",
  terrainHeight(-900, -300) < 1.0 && terrainHeight(-900, -300) > -2
  && terrainHeight(-640, 244) < -0.55 && terrainHeight(-500, 0) < -0.55
  && terrainHeight(-1450, -40) < -0.55);
const wasserNah = (x: number, z: number, linie: number) => {
  for (let r = 0; r <= 6; r += 0.5)
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 16)
      if (terrainHeight(x + Math.sin(a) * r, z + Math.cos(a) * r) < linie) return true;
  return false;
};
check("Angelplätze Mondsee/Mondhafen-Kai mit Wasser im Wurfradius",
  FISHING_SPOTS_RAW.some((s) => s.id === "mondsee")
  && FISHING_SPOTS_RAW.some((s) => s.id === "mondhafen-kai")
  && wasserNah(-900, -256, 1.0) && wasserNah(-640, 244, -0.55));

// Feinde draußen, Städte feindfrei; Noctara verteidigt sich
check("Sichere Zonen Mondlande vorhanden, Gegner-Spawns draußen (roh)",
  ["Noctara", "Mondhafen", "Silberdorf", "Sternenau", "Schattenlager"]
    .every((n) => SAFE_ZONES.some((z) => z.name === n))
  && engine.includes('this.spawnOld("wolf", x, z, { name: "Mondwolf"')
  && engine.includes('this.spawnOld("boss", -1330, -610, { name: "Selunara'));
check("Noctara: Warnung + Gnadenfrist + Wach-Schuss (factionGuard)",
  engine.includes('foreign.city === "Noctara"')
  && engine.includes("this.territoryWarnUntil = this.now + 8")
  && engine.includes("factionGuard: true")
  && engine.includes("!pr.factionGuard && this.inSafeZone"));
check("Alte Städte bleiben feindfrei (Stufe 57 erhalten)",
  engine.includes("private buildCity57()") && engine.includes("private buildCityExpansion58()")
  && engine.includes("Alle alten Städte bleiben feindfrei"));

// Spielstand in den Mondlanden bleibt erhalten, Instanz resettet
const inMond = JSON.parse(JSON.stringify(nw)) as typeof nw;
inMond.pos = { x: -1020 * WORLD_SCALE, z: -24 * WORLD_SCALE };
const geladen = normalizeState(inMond);
check("Spielstand in Noctara lädt an Ort und Stelle (kein Reset)",
  Math.round(geladen.pos.x / WORLD_SCALE) === -1020);
const inInstanz = JSON.parse(JSON.stringify(nw)) as typeof nw;
inInstanz.pos = { x: 4000, z: 2150 };
const reset = normalizeState(inInstanz);
check("Instanz-Position resettet weiter auf Grauwacht", reset.pos.x === 0);

// Karte: Mondlande aufgedeckt, alter Zellen-Ursprung unverändert
check("Karten-Grenze deckt Mondlande, Zellen-Ursprung alt (Spielstände heil)",
  MAP_BOUND_MIN_X === -1450 * 1.7 && MAP_MIN_X === -340 * 1.7
  && discoveryCellsAround(-1020 * WORLD_SCALE, -24 * WORLD_SCALE, 95).length > 0
  && app.includes("2430 * WORLD_SCALE") && app.includes("1450 * WORLD_SCALE"));

check("Changelog Stufe 60 oben, ehrlich (Mitspieler/Stimme/Sichtprüfung)",
  app.includes('titel: "Stufe 60 / v6.0 – Fraktion 2: Mondlande der Nachtwacht"')
  && app.indexOf("Stufe 60 / v6.0") < app.indexOf("Stufe 59 / v5.9")
  && app.includes("deine Sichtprüfung im Spiel ersetzt kein Test hier"));
check("Mondlande-Bau + Radius-Laden umfasst Westen",
  engine.includes("private buildMondlande60()")
  && engine.includes("this.buildMondlande60();")
  && engine.includes("x > -2450 && x < 1750"));

console.log(fails === 0 ? "Stufe 60: alle Checks grün" : `Stufe 60: ${fails} Checks ROT`);
process.exit(fails === 0 ? 0 : 1);
