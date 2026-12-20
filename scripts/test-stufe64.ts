// Stufe 64 / v6.4 (Rainer): Fraktion 3 fertig – Sturmlande der
// Sturmklinge als eigene Map im Süden, Klingenhafen + 7 Orte,
// 20 Quests, 3 Dungeons, Weltboss Vharra, Sturmzug nur per
// Schaffner durch die neutrale Tiefenstadt, Sturmmeer-Sperre.
// Basis: main 0807a9f (Spiel v6.2.1, Editor v1.9.17). Nur Spiel,
// Editor + welt-overrides.json + rust/** unverändert.
import { readFileSync } from "node:fs";
import { DUNGEONS, SAFE_ZONES, terrainHeight } from "../quellcode/src/game/engine";
import {
  FISHING_SPOTS, GUARD_ZONES, MAP_DEFS, SERVICE_NPCS, SIDE_QUESTS,
  STATIONS, WAREHOUSES, WORLD_SCALE,
  createCharacter, factionHomeMap, factionSpawn, mapIdAt, settlementZoneAt,
  normalizeState,
} from "../quellcode/src/game/state";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const engine = read("../quellcode/src/game/engine.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
const pkg = JSON.parse(read("../quellcode/package.json")) as { version: string };
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };
const W = (v: number) => v * WORLD_SCALE;

check("Version v6.8.1 Stufe 68 + Package 6.8.1, Editor v1.9.17 unverändert",
  sponsors.includes('GAME_VERSION = "Auralis v6.8.1 – Stufe 68"') && pkg.version === "6.8.1"
  && boot.includes('EDITOR_VERSION = "Editor v1.9.17"'));
check("Keine Sponsoren, Intro/Entwickler bleiben, Changelog Stufe 64 oben ehrlich",
  !app.includes("function PartnersScreen") && !sponsors.includes("SPONSOR_SLOTS")
  && sponsors.includes('DEVELOPERS_LABEL = "boses & GeForce008"')
  && app.indexOf("Stufe 64 / v6.4") < app.indexOf("Stufe 62 / v6.2.1")
  && app.includes("Fraktion 4 noch nicht gebaut")
  && app.includes("Mitspieler weiter simuliert"));

// Eigene Map Sturmlande
check("Sturmlande auf einer Map: mapIdAt, Heimat, Spawn Klingenhafen (Stufe 66)",
  mapIdAt(W(-1020), W(980)) === "auralis"
  && mapIdAt(W(-1020), W(-40)) === "auralis"
  && mapIdAt(0, W(72)) === "auralis"
  && factionHomeMap("sturmklinge") === "auralis"
  && factionSpawn("sturmklinge").city === "Klingenhafen"
  && MAP_DEFS.sturmlande.name.includes("Sturmlande")
  && engine.includes("private buildSturmlande64()")
  && engine.includes("sturmTerrainMesh"));
check("Sturmmeer/Westmeer offen: Süddamm, Schwimmen, Tunnel, Grenze (Stufe 66)",
  engine.includes("buildGrenzenTunnel66")
  && engine.includes("Grenze Sturmmeer")
  && engine.includes("explainNoShipSturm")
  && engine.includes("BORDER_Z"));
check("Terrain: Klingenhafen trocken, Sturmsee Becken, Höhen-Memo ohne Kollision",
  terrainHeight(-1020, 980) > 2 && terrainHeight(-900, 1320) < 1.0
  && terrainHeight(-700, 760) > 0.9
  && engine.includes("(qx + 8000) * 20000 + (qz + 8000)"));

// Orte, Dienste, Stationen
const orte = ["Klingenhafen", "Rotsegel", "Sturmacker", "Segelhafen",
  "Mühlenau", "Felsenwacht", "Wrackdorf", "Klingenlager", "Sturmtunnel Klingenhafen"];
check("9 Sturmlande-Orte als Safe-Zonen (feindfrei drinnen)",
  orte.every((n) => SAFE_ZONES.some((z) => z.name === n)));
check("Klingenhafen Dienste (Stall/Barbier/Makler/Lager/Markt) + Lagerhäuser",
  ["stall-klingenhafen", "barbier-klingenhafen", "makler-klingenhafen",
   "lager-klingenhafen", "markt-klingenhafen"]
    .every((id) => SERVICE_NPCS.some((n) => n.id === id))
  && ["klingenhafen", "rotsegel", "sturmacker", "segelhafen",
      "muehlenau", "felsenwacht", "wrackdorf"]
    .every((id) => WAREHOUSES.some((w) => w.id === id)));
check("Stationen Klingenhafen +45 %, Dörfer Werkbank/Schmiede",
  STATIONS.filter((s) => s.place.includes("Klingenhafen") && s.bonus === 0.45).length >= 10
  && STATIONS.some((s) => s.place.includes("Rotsegel")));
check("Angelplätze Sturmlande: Sturmsee, Kai, 2 Teiche",
  ["sturmsee", "segelhafen-kai", "rotsegel-teich", "sturmacker-teich"]
    .every((id) => FISHING_SPOTS.some((f) => f.id === id)));

// Wachen
const lvl = (place: string) => GUARD_ZONES.find((z) => z.place === place)?.level;
check("36 Guard-Zonen, 96 Zusatzwachen, Sturmlande-Level 10–35 steigend",
  GUARD_ZONES.length === 36
  && GUARD_ZONES.reduce((a, z) => a + z.guards, 0) === 96
  && lvl("Rotsegel") === 10 && lvl("Sturmacker") === 15 && lvl("Mühlenau") === 18
  && lvl("Segelhafen") === 20 && lvl("Klingenlager") === 25
  && lvl("Sturmtunnel Klingenhafen") === 25 && lvl("Felsenwacht") === 30
  && lvl("Wrackdorf") === 30 && lvl("Klingenhafen") === 35);
check("Wachen friedlich, Tiefenstadt neutral (Stufe 66)",
  settlementZoneAt(W(-1020), W(980))?.level === 35
  && settlementZoneAt(4000, 2150) === null
  && settlementZoneAt(0, W(72))?.level === 10
  && GUARD_ZONES.every((z) => z.hostileTo.length === 0));

// Quests, Dungeons, Weltboss
const q64 = SIDE_QUESTS.filter((q) => q.id.startsWith("sq64_"));
check("20 neue Quests Stufe 64, IDs eindeutig, Ziele in Sturmlanden skaliert",
  q64.length === 20
  && new Set(SIDE_QUESTS.map((q) => q.id)).size === SIDE_QUESTS.length
  && q64.every((q) => mapIdAt(q.x, q.z) === "auralis" || q.kind === "visit"));
check("Questgeber Stufe 64 als NPCs, Mara/Edda/Rhea je einmal, Kill-Ziele gespawnt",
  [...new Set(q64.map((q) => q.giver))].every((g) => engine.includes(`"${g}"`))
  && (engine.match(/mk\("Tunnelwächterin Rhea Sturm"/g) ?? []).length === 1
  && (engine.match(/"Kapitänin Mara Sturm"/g) ?? []).length >= 1
  && ["rotwolf", "sturmkrabbe", "klippeneber", "segelpirat", "wrackgeist", "sturmbaer"]
    .every((t) => engine.includes(`questTag: "${t}"`)));
check("3 Sturmlande-Dungeons (12 gesamt), Eingänge auf Sturmlande-Map, Zentren x=4000",
  DUNGEONS.length === 12
  && ["wrackhoehle", "klingenminen", "sturmarchiv"].every((id) => {
    const d = DUNGEONS.find((x) => x.id === id)!;
    return mapIdAt(d.entrance.x, d.entrance.z) === "auralis" && d.center.x === 4000;
  })
  && engine.includes('id === "wrackhoehle"') && engine.includes('id === "sturmarchiv"'));
check("Weltboss Vharra in den Wrackruinen",
  engine.includes('worldBossId: "vharra"') && engine.includes("Vharra, Herrin der Sturmlande"));

// Sturmzug nur per Schaffner
check("Sturmtunnel kostenlos zu Fuß, Tunnelwächterin Rhea mit Geschichte (Stufe 67)",
  engine.includes("tunnel_rhea: {")
  && engine.includes('action: "tunnel-out-klingenhafen"')
  && engine.includes('action: "tunnel-in-klingenhafen"')
  && engine.includes("enterTunnelToUnderground")
  && !engine.includes("STURM_TRAIN_PRICE"));

// Spielstände
const init = {
  name: "Test", gender: "m", skin: 0, hair: 0, hairColor: 0,
  faction: "sturmklinge", primary: "schwert", secondary: "donnerbuechse",
} as Parameters<typeof createCharacter>[0];
const c = createCharacter(init);
check("Neuer Sturmklinge-Charakter startet Klingenhafen + Schrein",
  mapIdAt(c.pos.x, c.pos.z) === "auralis" && c.pos.z > 470 * WORLD_SCALE && c.shrines.includes("klingenhafen"));
const alt = normalizeState({ ...c, pos: { x: W(-1020), z: W(980) } } as never);
check("Spielstand in Sturmlanden bleibt (kein Reset nach Grauwacht)",
  mapIdAt(alt.pos.x, alt.pos.z) === "auralis" && alt.pos.z > 470 * WORLD_SCALE);
const kaputt = normalizeState({ ...c, pos: { x: 99999, z: 99999 } } as never);
check("Verletzter Spielstand landet in eigener Hauptstadt",
  mapIdAt(kaputt.pos.x, kaputt.pos.z) === "auralis" && kaputt.pos.z > 470 * WORLD_SCALE);

console.log(fails === 0 ? "\nStufe 64: alle Checks bestanden" : `\n${fails} Stufe-64-Check(s) fehlgeschlagen`);
process.exit(fails === 0 ? 0 : 1);
