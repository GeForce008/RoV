// Stufe 61 / v6.1 (Rainer): Getrennte Fraktions-Maps.
// „Man darf nicht von einer Fraktion zur anderen rüberschwimmen ...
// ich möchte nicht, dass die Map geteilt wird, ich möchte nur, dass
// Fraktion 1 nur seine Map sieht, Fraktion 2 seine Map und die
// Unterstadt eine extra Map hat ... nur durch die Unterstadt mit
// einem Zug ... wenn ich Fraktion 1 bin und in Fraktion 2 drinne,
// dann müssen mich die Wachen angreifen ... Fraktion 2 genauso wie
// Fraktion 1 aufgebaut, aber anderer Stil, keine Kopie."
// Basis: main 8ace8c4 (Spiel v6.0 Stufe 60, Editor v1.9.15, Rust).
// Nur Spiel, Editor + welt-overrides.json + rust/** unverändert.
import { readFileSync } from "node:fs";
import {
  DUNGEONS, FERRY_PIERS, INNS, POIS, SAFE_ZONES, SHRINE_POINTS, terrainHeight,
} from "../quellcode/src/game/engine";
import {
  GUARD_ZONES, MAP_DEFS, MOND_TRAIN_PRICE, SEA_BARRIER_X, SERVICE_NPCS,
  SIDE_QUESTS, STATIONS_RAW, VIEWPOINTS_RAW, WAREHOUSES, WORLD_SCALE,
  createCharacter, guardZoneAt, mapIdAt, normalizeState, sameMap,
} from "../quellcode/src/game/state";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const engine = read("../quellcode/src/game/engine.ts");
const state = read("../quellcode/src/game/state.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
const pkg = JSON.parse(read("../quellcode/package.json")) as { version: string };
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };
const W = (v: number) => v * WORLD_SCALE;

check("Version v6.4 Stufe 64 + Package 6.4.0",
  sponsors.includes('GAME_VERSION = "Auralis v6.4 – Stufe 64"') && pkg.version === "6.4.0");
check("Editor v1.9.15 unverändert (getrennt)", boot.includes('EDITOR_VERSION = "Editor v1.9.15"'));

// Getrennte Maps: Grenzen, Westmeer-Sperre, Tiefenstadt extra
check("Map-Defs Auralis/Mondlande/Tiefenstadt, Grenze roh x=-470",
  SEA_BARRIER_X === W(-470)
  && MAP_DEFS.auralis.minX === W(-470) && MAP_DEFS.auralis.maxX === W(980)
  && MAP_DEFS.mondlande.minX === W(-1450) && MAP_DEFS.mondlande.maxX === W(-470)
  && MAP_DEFS.tiefenstadt.minX === 3760 && MAP_DEFS.tiefenstadt.maxX === 4240
  && MAP_DEFS.tiefenstadt.minZ === 1910 && MAP_DEFS.tiefenstadt.maxZ === 2390);
check("mapIdAt/sameMap: Grauwacht≠Noctara, Tiefenstadt eigen, Instanz erkannt",
  mapIdAt(0, W(72)) === "auralis" && mapIdAt(W(-1020), W(-24)) === "mondlande"
  && mapIdAt(4000, 2150) === "tiefenstadt" && mapIdAt(4000, 420) === "instanz"
  && sameMap(0, 0, W(100), W(100)) && !sameMap(0, 0, W(-1020), W(-24))
  && !sameMap(4000, 2150, 0, 0) && sameMap(4000, 2150, 4100, 2200));
check("Westmeer-Sperre in der Bewegung (beide Richtungen, Toast, Admin-Ausnahme)",
  engine.includes("prevX61") && engine.includes("blockedEast") && engine.includes("blockedWest")
  && engine.includes("SEA_BARRIER_X + 1.5") && engine.includes("SEA_BARRIER_X - 1.5")
  && engine.includes("niemand schwimmt zwischen den Fraktions-Maps")
  && engine.includes("!this.adminFly && !this.adminNoClip")
  && engine.includes("buildMondlande61") && engine.includes("Bojen"));

// Kein Schiff mehr, nur Zug durch die Tiefenstadt
check("Kein Schiff Salzhafen↔Mondhafen (Fähren + shipTravelMond weg)",
  !FERRY_PIERS.some((f) => f.id === "salz-mond" || f.id === "mond-salz")
  && !engine.includes("shipTravelMond") && engine.includes("explainNoShipMond()")
  && FERRY_PIERS.length > 0); // übrige Fähren (Pirateninsel/Yumara) bleiben
check("Mondzug Tiefenstadt↔Mondbahnhof Noctara, 60 Gold, Goldprüfung",
  MOND_TRAIN_PRICE === 60
  && engine.includes("rideTrainToMondlande()") && engine.includes("rideTrainToTiefenstadtFromMond()")
  && engine.includes("MOND_TRAIN_PRICE") && engine.includes("this.state.gold -= MOND_TRAIN_PRICE")
  && engine.includes("W(-1020), W(58)") && engine.includes("Abfahrt: Mondlande · Noctara · 60 Gold"));

// Wachen greifen fremde Fraktionen an (beidseitig), Tiefenstadt neutral
check("Guard-Zonen Mondlande gegen Sonnenbund+Sturmklinge",
  ["Noctara", "Mondhafen", "Silberdorf", "Sternenau", "Schattenlager",
   "Kristalldorf", "Silberhain", "Mondbahnhof Noctara"]
    .every((n) => GUARD_ZONES.some((z) => z.place === n && z.owner === "nachtwacht"))
  && guardZoneAt(W(-1020), W(-24), "sonnenbund")?.place === "Noctara"
  && guardZoneAt(W(-1220), W(-180), "sturmklinge")?.place === "Kristalldorf"
  && guardZoneAt(W(-1020), W(-24), "nachtwacht") === null);
check("Guard-Zonen Map 1 gegen Nachtwacht+Sturmklinge, eigene Fraktion sicher",
  GUARD_ZONES.some((z) => z.place === "Grauwacht" && z.owner === "sonnenbund")
  && GUARD_ZONES.some((z) => z.place === "Kronenstadt Auralia" && z.owner === "sonnenbund")
  && GUARD_ZONES.some((z) => z.place === "Salzhafen" && z.owner === "sonnenbund")
  && guardZoneAt(0, W(72), "nachtwacht")?.place === "Grauwacht"
  && guardZoneAt(0, W(72), "sonnenbund") === null
  && guardZoneAt(0, W(72), "sturmklinge")?.place === "Grauwacht");
check("Tiefenstadt neutral (keine Guard-Zone), Warnung 8 s + Wächter-Schuss",
  guardZoneAt(4000, 2150, "sonnenbund") === null
  && guardZoneAt(4000, 2150, "nachtwacht") === null
  && engine.includes("guardZoneAt(p.x, p.z, this.state.faction)")
  && engine.includes("this.territoryWarnUntil = this.now + 8")
  && engine.includes("factionGuard: true"));

// Fraktion 2 ausgebaut: Mondbahnhof, Kristalldorf, Silberhain
check("POIs Mondbahnhof/Kristalldorf/Silberhain + 3 Dungeon-Eingänge + Tiefenstadt",
  ["mondbahnhof", "kristalldorf", "silberhain", "schattenkatakomben",
   "kristallminen", "archiv-der-leere", "tiefenstadt"]
    .every((id) => POIS.some((p) => p.id === id))
  && POIS.find((p) => p.id === "tiefenstadt")?.x === 4000);
check("Stationen Kristalldorf/Silberhain/Silberdorf/Sternenau/Mondhafen",
  STATIONS_RAW.some((s) => s.place.startsWith("Kristalldorf"))
  && STATIONS_RAW.some((s) => s.place === "Silberhain")
  && STATIONS_RAW.filter((s) => s.place === "Silberdorf").length >= 1
  && STATIONS_RAW.some((s) => s.place === "Sternenau")
  && STATIONS_RAW.some((s) => s.place === "Mondhafen"));
check("Dienste + Lager Kristalldorf/Silberhain/Silberdorf/Sternenau",
  ["lager-kristalldorf", "lager-silberhain", "lager-silberdorf", "lager-sternenau"]
    .every((id) => SERVICE_NPCS.some((n) => n.id === id))
  && ["kristalldorf", "silberhain", "silberdorf", "sternenau"]
    .every((id) => WAREHOUSES.some((w) => w.id === id)));
check("Gasthäuser + Schreine der neuen Dörfer",
  ["sternenau", "kristalldorf", "silberhain", "silberdorf"]
    .every((id) => INNS.some((i) => i.id === id))
  && ["kristalldorf", "silberhain"].every((id) => SHRINE_POINTS.some((p) => p.id === id)));
check("Aussichtspunkte Kristalldorf/Silberhain/Mondbahnhof",
  ["aussicht_kristalldorf", "aussicht_silberhain", "aussicht_mondbahnhof"]
    .every((id) => VIEWPOINTS_RAW.some((v) => v.id === id)));

// 16 neue Quests, Geber + Ziele vorhanden
const neu61 = SIDE_QUESTS.filter((q) =>
  ["dorfleben-silberkueste", "hafenleben-mondhafen", "sternenau",
   "kristalldorf", "mond-dungeons", "zug-unterstadt"].includes(q.chain));
const ids = new Set(SIDE_QUESTS.map((q) => q.id));
check("16 neue Quests Stufe 61, IDs eindeutig",
  neu61.length === 16 && ids.size === SIDE_QUESTS.length);
check("Questgeber Stufe 61 existieren als NPCs",
  [...new Set(neu61.map((q) => q.giver))].every((g) => engine.includes(`"${g}"`)));
check("Quest-Ziele Stufe 61 gespawnt (questTag)",
  ["silberhirsch", "kuestenkrabbe-mond", "mondbaer", "schatteneber",
   "kristallspinne"].every((t) => engine.includes(`questTag: "${t}"`)));

// 3 eigene Mondlande-Dungeons, Eingänge auf Map 2, Zentren Instanz
check("12 Expeditionen, 3 Mondlande-Dungeons Lv. 14/20/28 (Stufe 64: +3 Sturmlande)",
  DUNGEONS.length === 12
  && DUNGEONS.find((d) => d.id === "schattenkatakomben")?.recommendedLevel === 14
  && DUNGEONS.find((d) => d.id === "kristallminen")?.recommendedLevel === 20
  && DUNGEONS.find((d) => d.id === "archiv-der-leere")?.recommendedLevel === 28);
check("Dungeon-Eingänge Mondlande, Zentren x=4000 ohne Kollision",
  ["schattenkatakomben", "kristallminen", "archiv-der-leere"].every((id) => {
    const d = DUNGEONS.find((x) => x.id === id)!;
    return mapIdAt(d.entrance.x, d.entrance.z) === "mondlande" && d.center.x === 4000;
  })
  && new Set(DUNGEONS.map((d) => `${d.center.x}/${d.center.z}`)).size === DUNGEONS.length);
check("Dungeon/Raid nur von Eingangs-Map (Engine-Gates)",
  engine.includes("sameMap(this.player.position.x, this.player.position.z, def.entrance.x, def.entrance.z)")
  && app.includes("dungeonHere") && app.includes("raidHere") && app.includes("mutHere"));

// Neue Kreaturen draußen + trocken, Siedlungen feindfrei
check("Sichere Zonen Kristalldorf/Silberhain/Mondbahnhof",
  ["Kristalldorf", "Silberhain", "Mondbahnhof Noctara"]
    .every((n) => SAFE_ZONES.some((z) => z.name === n)));
const trocken = (x: number, z: number) => terrainHeight(x, z) > 0.6;
check("Kristalldorf/Silberhain/Mondbahnhof + Dungeon-Eingänge trocken",
  trocken(-1220, -180) && trocken(-700, -80) && trocken(-1020, 66)
  && trocken(-1120, 70) && trocken(-1310, -250) && trocken(-1260, -520));
check("Neue Kreaturen gespawnt (Silberhirsch/-krabbe, Mondbär, Schatteneber, Kristallspinne)",
  ["Silberhirsch", "Silberkrabbe", "Mondbär", "Schatteneber", "Kristallspinne"]
    .every((n) => engine.includes(`name: "${n}"`)));

// Getrennte Kartenanzeige + keine Teleport-Abkürzungen
check("Weltkarte/Minimap nur aktuelle Map (bounds/crop/onMap/Tiefenstadt-Plan)",
  app.includes("MAP_DEFS[currentMap]") && app.includes("cropStyle")
  && app.includes("onMap(poi.x, poi.z)") && app.includes("Getrennte Maps (Stufe 6")
  && app.includes("Tiefenstadt · neutral") && app.includes("Westmeer-Linie"));
check("Keine Map-Sprünge: Makler/Haus/Gasthaus/Respawn/PvP/Story/Kopfgeld",
  app.includes("Besichtigung nur auf derselben Map")
  && app.includes("Haus-Teleport nur auf derselben Map")
  && engine.includes("requireMap1") && engine.includes("Respawn nur auf derselben Map")
  && engine.includes("Kopfgeld-Teleport nicht über die Fraktions-Maps")
  && engine.includes("Die Gildenhalle steht in Grauwacht"));
check("Changelog Stufe 61 erhalten, ehrlich (Fraktion 3/4, simuliert, Stimme)",
  app.indexOf("Stufe 62 / v6.2.1") >= 0
  && app.indexOf("Stufe 62 / v6.2.1") < app.indexOf("Stufe 61 / v6.1")
  && app.indexOf("Stufe 61 / v6.1") < app.indexOf("Stufe 60 / v6.0")
  && app.includes("Fraktion 3/4 noch nicht gebaut")
  && app.includes("neue NPCs noch nicht eigens vertont"));

// Spielstand bleibt heil
const nw = createCharacter({
  name: "Test61", gender: "w", skin: 0, hair: 0, hairColor: 0,
  faction: "nachtwacht", primary: "schwert", secondary: "bogen",
});
const inMond = JSON.parse(JSON.stringify(nw)) as typeof nw;
inMond.pos = { x: W(-1220), z: W(-180) };
check("Spielstand in Kristalldorf lädt an Ort und Stelle",
  Math.round(normalizeState(inMond).pos.x / WORLD_SCALE) === -1220);
check("State: Map-System + Guard-Zonen definiert",
  state.includes("export const MAP_DEFS") && state.includes("export const GUARD_ZONES")
  && state.includes("MOND_TRAIN_PRICE = 60"));

console.log(fails === 0 ? "Stufe 61: alle Checks grün" : `Stufe 61: ${fails} Checks ROT`);
process.exit(fails === 0 ? 0 : 1);
