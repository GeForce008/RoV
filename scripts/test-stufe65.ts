// Stufe 65 / v6.5 (Rainer): NPC-Tipps einzeln (250+), Fraktion 3 viel
// voller (57 neue Bewohner, Deko/Leben, 14 Quests, 50 Kreaturen),
// Karte/Minimap Sturmlande, Häuser trocken, rote Kegel weg, leere
// Fläche/Weltgrenze, NPC-Orte richtig, FPS. Basis: main 59d88d3
// (Spiel v6.4/Stufe 64, Editor v1.9.18). Nur Spiel, Editor +
// welt-overrides.json + rust/** unverändert.
import { readFileSync } from "node:fs";
import { SAFE_ZONES, terrainHeight } from "../quellcode/src/game/engine";
import { SIDE_QUESTS, WORLD_SCALE, mapIdAt, zoneLevelLabel } from "../quellcode/src/game/state";
import { TIP_COUNT, npcStoriesFor, npcTipsFor, placeNameAt } from "../quellcode/src/game/tips";
import { discoveryCellsAround, isInPlayableArea, sanitizeDiscoveryCells } from "../quellcode/src/game/karte";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const engine = read("../quellcode/src/game/engine.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
const pkg = JSON.parse(read("../quellcode/package.json")) as { version: string };
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };
const W = (v: number) => v * WORLD_SCALE;

check("Version v7.0 Stufe 70 + Package 7.0.0, Editor v1.9.21 (Sync Stufe 69)",
  sponsors.includes('GAME_VERSION = "Auralis v7.0.1 – Stufe 70"') && pkg.version === "7.0.1"
  && boot.includes('EDITOR_VERSION = "Editor v1.9.21"'));
check("Changelog Stufe 65 oben, ehrlich (Fraktion 4 offen, simuliert, unvertont)",
  app.indexOf("Stufe 65 / v6.5") >= 0
  && app.indexOf("Stufe 65 / v6.5") < app.indexOf("Stufe 64 / v6.4")
  && app.includes("Fraktion 4 noch nicht gebaut")
  && app.includes("Mitspieler weiter simuliert")
  && !app.includes("function PartnersScreen"));

// Tipps einzeln
const sampleNpcs = [
  { name: "Marktfrau Jette Klinge", role: "🛒 Marktfrau · Klingenhafen", x: W(-1008), z: W(952) },
  { name: "Bauer Tam Sturm", role: "🌾 Bauer · Sturmacker", x: W(-800), z: W(1080) },
  { name: "Wache von Rotsegel", role: "🛡️ Stadtwache · Rotsegel", x: W(-700), z: W(760) },
  { name: "Fischerin Lina Sturmsee", role: "🎣 Fischerin · Sturmsee", x: W(-868), z: W(1288) },
  { name: "Schmiedin Jette Sturmacker", role: "🔨 Schmiedin · Sturmacker", x: W(-812), z: W(1116) },
];
const pools = sampleNpcs.map((n) => npcTipsFor(n));
check(`Über 250 Tipps (TIP_COUNT=${TIP_COUNT}), Pools groß und verschieden`,
  TIP_COUNT > 250 && pools.every((p) => p.length >= 12)
  && new Set(pools.map((p) => p[0])).size >= 4);
check("Rotation: kein Tipp zweimal hintereinander im Pool",
  pools.every((p) => p.every((t, i) => i === 0 || t !== p[i - 1])));
check("placeNameAt Runtime: Mühlenau/Klingenhafen/Rotsegel/Tiefenstadt richtig",
  placeNameAt(W(-1004), W(1240)) === "Mühlenau"
  && placeNameAt(W(-1020), W(980)) === "Klingenhafen"
  && placeNameAt(W(-700), W(760)) === "Rotsegel"
  && placeNameAt(4000, 2150) === "Tiefenstadt"
  && placeNameAt(W(-1300), W(900)) === "den Sturmlanden");
check("Ortsgeschichten je NPC vorhanden",
  sampleNpcs.every((n) => npcStoriesFor(n).length >= 2));
check("Dialoge: {place}/{name} statt Grauwacht/Greta, Tipp-/Orts-Optionen",
  engine.includes("Willkommen im Lagerhaus von {place}, {player}! Ich bin {name}.")
  && !engine.includes("Willkommen im Lagerhaus von Grauwacht")
  && !engine.includes("Ich bin Greta")
  && engine.includes('"💡 Noch ein Tipp, bitte."')
  && engine.includes('"🗨️ Erzähl mir was von hier."')
  && engine.includes("nextNpcTip") && engine.includes("nextNpcLine"));

// Quests + Bewohner + Kreaturen
const q65 = SIDE_QUESTS.filter((q) => q.id.startsWith("sq65_"));
check("14 neue Quests Stufe 65, IDs eindeutig, Ziele in Sturmlanden",
  q65.length === 14
  && new Set(SIDE_QUESTS.map((q) => q.id)).size === SIDE_QUESTS.length
  && q65.every((q) => mapIdAt(q.x, q.z) === "auralis" && q.z > 470 * 1.7));
check("Alle Questgeber Stufe 65 als NPCs vorhanden",
  [...new Set(q65.map((q) => q.giver))].every((g) => engine.includes(`"${g}"`)));
check("Kill-Ziele Stufe 65 gespawnt (questTag je Ziel mehrfach)",
  q65.filter((q) => q.kind === "kill").every((q) =>
    (engine.match(new RegExp(`questTag: "${q.target}"`, "g")) ?? []).length >= 2));
const la = engine.indexOf("const life65");
const lb = engine.indexOf("for (const [name, role", la);
const lifeBlock = engine.slice(la, lb);
const lifeNames = [...lifeBlock.matchAll(/\["([^"]+)", "/g)].map((m) => m[1]);
check(`57 neue Bewohner (life65), keine doppelten Namen`,
  lifeNames.length === 57 && new Set(lifeNames).size === 57);
let npcWet = 0;
for (const m of lifeBlock.matchAll(/\["([^"]+)", "[^"]+", (-?\d+), (-?\d+),/g)) {
  if (terrainHeight(Number(m[2]), Number(m[3])) < 0.55) npcWet++;
}
check("Alle life65-NPCs stehen trocken", npcWet === 0);
const ca = engine.indexOf("viel mehr Kreaturen in den Sturmlanden");
const cb = engine.indexOf("Wächter der Sturmlaterne", ca);
const spawns = [...engine.slice(ca, cb).matchAll(/\[(-?\d+),\s*(-?\d+)\]/g)]
  .map((m) => [Number(m[1]), Number(m[2])] as const);
check(`50 neue Kreaturen, alle trocken und außerhalb der Safe-Zonen`,
  spawns.length === 50 && spawns.every(([x, z]) =>
    terrainHeight(x, z) >= 0.55
    && !SAFE_ZONES.some((s) => Math.hypot(x * WORLD_SCALE - s.x, z * WORLD_SCALE - s.z) < s.r)));

// Karte / Fog
const sturmCells = discoveryCellsAround(W(-1020), W(980));
check("Karte deckt in Klingenhafen/Sturmlanden auf und behält Zellen",
  sturmCells.length > 10
  && sanitizeDiscoveryCells(sturmCells).length === sturmCells.length
  && isInPlayableArea(W(-1020), W(980))
  && isInPlayableArea(W(0), W(900)) // eine große Map (Stufe 66)
  && isInPlayableArea(W(-1000), W(470))); // Süddamm/Sturmmeer offen
check("App: Kartenbild/Fog eine Map, Grenzlinien statt Abdunkeln (Stufe 66)",
  app.includes("function terrainMapImage(mapId: MapId)")
  && app.includes("fogMapImage(s.discoveredCells ?? [], currentMap)")
  && app.includes("terrainMapCanvasImage(curMapId)")
  && app.includes("Grenzlinien"));
check("Schrein/Stadt/Dungeon-Listen um Sturmlande ergänzt",
  app.includes('klingenhafen: "klingenhafen"') && app.includes('"wrackhoehle"')
  && app.includes('"sturmbahnhof", "mitte"]')); // Stufe 69: Mitte in cityIds

// Terrain / Wasser / Kegel / Grenze
check("Rotsegel/Klingenhafen/Mühlenau trocken, Mondhafen-Becken nur z<340",
  terrainHeight(-700, 760) > 0.9 && terrainHeight(-1020, 980) > 0.9
  && terrainHeight(-1004, 1240) > 0.9
  && (engine.match(/z > 212 && z < 340/g) ?? []).length === 2);
check("Rote Kegel: Stamm+Krone gepaart (Seed-Reset), Deko in Zellen",
  engine.includes("const treeSeed = seed;") && engine.includes("seed = treeSeed;")
  && engine.includes("private buildSturmlande65()")
  && engine.includes("private addDecoChunked")
  && engine.includes("this.addDecoChunked(deco); // Stufe 65"));
check("FPS: Wasser-Shader ein fbm, Radius-Laden in Sturmlanden an",
  engine.includes("Stufe 65 FPS: ein fbm")
  && engine.includes("const inInstance = px > INSTANCE_X; // Stufe 65")
  && !engine.includes("pz > 1000"));
check("Zone/Rettung: Wildnis der Sturmlande/Mondlande, Rückholung Hauptstadt",
  engine.includes('"Wildnis der Sturmlande"') && engine.includes('"Wildnis der Mondlande"')
  && engine.includes("außerhalb der Welt")
  && zoneLevelLabel("Wildnis der Sturmlande") === "Level 10–30"
  && zoneLevelLabel("Wildnis der Mondlande") === "Level 8–28");

console.log(fails === 0 ? "\nStufe 65: alle Checks bestanden" : `\n${fails} Stufe-65-Check(s) fehlgeschlagen`);
process.exit(fails === 0 ? 0 : 1);
