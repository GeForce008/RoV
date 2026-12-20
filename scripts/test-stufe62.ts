// Stufe 62 / v6.2 (Rainer): Fraktion 2 viel voller (Deko, Gegner,
// Quests wie Fraktion 1, eigener Stil), kein Schaden aus der Luft –
// echte Stadtwächter mit Level je Siedlung (Anfangsgebiet 10, weiter
// draußen höher), Sponsoren-Tafel komplett weg, Start-Intro bleibt,
// Menü überarbeitet. Basis: main c41e06e (v6.1.1 Intro, Editor v1.9.15).
// Nur Spiel, Editor + welt-overrides.json + rust/** unverändert.
import { readFileSync } from "node:fs";
import { SAFE_ZONES, enemyFreeAt, terrainHeight } from "../quellcode/src/game/engine";
import {
  GUARD_ZONES, SIDE_QUESTS, WORLD_SCALE, createCharacter, guardZoneAt,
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

check("Version v6.4 Stufe 64 + Package 6.4.0",
  sponsors.includes('GAME_VERSION = "Auralis v6.4 – Stufe 64"') && pkg.version === "6.4.0");
check("Editor v1.9.15 unverändert (getrennt)", boot.includes('EDITOR_VERSION = "Editor v1.9.15"'));
check("Entwickler/Produktion boses & GeForce008 erhalten",
  sponsors.includes('DEVELOPERS_LABEL = "boses & GeForce008"')
  && sponsors.includes('PRODUCTION_LABEL = "Produktion von boses & GeForce008"'));

// Sponsoren komplett weg, Intro bleibt, Menü Karten
check("Keine Sponsoren/Partner mehr (App + sponsors.ts)",
  !app.includes("function PartnersScreen") && !app.includes("SponsorWindow")
  && !app.includes("SponsorInfoModal") && !app.includes("onShowPartners")
  && !sponsors.includes("SPONSOR_SLOTS") && !sponsors.includes("SPONSOR_PACKAGES"));
check("Start-Intro bleibt, danach direkt Hauptmenü",
  app.includes('IS_EDITOR_APP ? "playing" : "intro"')
  && app.includes('{screen === "intro" && <IntroScreen onNext={() => setScreen("menu")} />}')
  && app.includes("Entwickler") && app.includes("{DEVELOPERS_LABEL}"));
check("Menü wie vorher (Account→Charakter→Server, Liste statt Karten)",
  app.includes('"1 · Account"') && app.includes('"2 · Charakter"') && app.includes('"3 · Server"')
  && !app.includes('grid gap-2 sm:grid-cols-2'));
check("Menü-Hintergrund neu (Wiese/Häuser/Berge, Held größer)",
  engine.includes("Menü-Hintergrund (Rainer, Stufe 62 Fix)")
  && engine.includes("Fachwerkhäuser") && engine.includes("previewDist = wide ? 9.5"));
check("Changelog Stufe 64 oben, Stufe 62 darunter, ehrlich",
  app.indexOf("Stufe 64 / v6.4") >= 0
  && app.indexOf("Stufe 64 / v6.4") < app.indexOf("Stufe 62 / v6.2.1")
  && app.includes("Fraktion 4 noch nicht gebaut")
  && app.includes("neue NPCs nicht eigens vertont"));

// Stadtwächter mit Level je Siedlung
check("36 Guard-Zonen mit Level + zusätzlichen Wächtern (96, Stufe 63/64)",
  GUARD_ZONES.length === 36
  && GUARD_ZONES.every((z) => z.level >= 10 && z.level <= 40 && z.guards >= 2)
  && GUARD_ZONES.reduce((a, z) => a + z.guards, 0) === 96);
const lvl = (place: string) => GUARD_ZONES.find((z) => z.place === place)?.level;
check("Level: Anfangsgebiet 10, Noctara/Kristalldorf 35, Auralia 40, steigend",
  lvl("Grauwacht") === 10 && lvl("Grünau") === 10 && lvl("Silberhain") === 10
  && lvl("Silberdorf") === 15 && lvl("Mondhafen") === 20 && lvl("Salzhafen") === 20
  && lvl("Sternenau") === 30 && lvl("Noctara") === 35 && lvl("Kristalldorf") === 35
  && lvl("Kronenstadt Auralia") === 40);
check("Guard-Zonen beidseitig, Tiefenstadt neutral",
  guardZoneAt(W(-1020), W(-24), "sonnenbund")?.level === 35
  && guardZoneAt(0, W(72), "nachtwacht")?.level === 10
  && guardZoneAt(0, W(72), "sonnenbund") === null
  && guardZoneAt(4000, 2150, "nachtwacht") === null);
check("Kein Schaden aus der Luft (kein territoryShotAt/Wachposten-Schuss)",
  !engine.includes("territoryShotAt")
  && !engine.includes("Schuss vom nächsten Wachposten")
  && engine.includes("guardAttackAnnounced")
  && engine.includes("hostilePlayer")
  && engine.includes("Sichtbarer Schuss aus der Hand des Wächters"));
check("Wächter kommen her, warnen 8 s, greifen selbst an (Nahkampf+Schuss)",
  engine.includes("this.territoryWarnUntil = this.now + 8")
  && engine.includes("Die Stadtwächter (Level ${zone.level}) kommen auf dich zu")
  && engine.includes("this.hurtPlayer(guard.dmg")
  && engine.includes("factionGuard: true, level: guard.level")
  && engine.includes("this.hurtPlayer(pr.dmg, pos.clone().sub(pr.vel), pr.level)"));
check("Level sichtbar über dem Kopf, alle Wächter einer Siedlung identisch",
  engine.includes("`${role} · Lv. ${guardInfo.level}`")
  && engine.includes("GUARD_ZONES.find((z) => key.includes(z.place.toLowerCase()))")
  && engine.includes("Stadtwache · ${zone.place}"));
check("Wachen tötbar (Nahkampf/Schuss/AoE, Tod+Respawn 90 s, Kollegen wehren sich)",
  engine.includes("guardMeleeHits") && engine.includes("damageGuard")
  && engine.includes("killGuard") && engine.includes("deadUntil = this.now + 90")
  && engine.includes("aggroUntil"));
check("63 Zusatz-Wächter + 6 Questgeber + 8 Bewohner Mondlande",
  engine.includes("for (const zone of GUARD_ZONES)")
  && ["Kräuterfrau Sanna Silber", "Hafenwächterin Livia Mond", "Bibliothekarin Noa Mond",
      "Mondsee-Fischerin Runa Stern", "Moorläuferin Fenja Schatten",
      "Kristallschleiferin Mira Kristall", "Laternenputzerin Fia Mond"]
    .every((n) => engine.includes(`"${n}"`)));

// Fraktion 2 voller: Deko + Gegner draußen + Quests
check("buildMondlande62 Deko (Birken/Blumen/Kristalle/Laternen/Schilder)",
  engine.includes("private buildMondlande62()")
  && engine.includes("this.buildMondlande62()")
  && engine.includes("Mondlaternen entlang aller Straßen")
  && engine.includes("Gebiets-Schilder mit Level")
  && engine.includes("radiusChunk"));
const neu62 = SIDE_QUESTS.filter((q) => q.id.startsWith("sq62_"));
check("18 neue Quests Stufe 62, 4 Reihen, IDs eindeutig",
  neu62.length === 18
  && new Set(neu62.map((q) => q.chain)).size === 4
  && new Set(SIDE_QUESTS.map((q) => q.id)).size === SIDE_QUESTS.length);
check("Questgeber Stufe 62 existieren als NPCs",
  [...new Set(neu62.map((q) => q.giver))].every((g) => engine.includes(`"${g}"`)));
check("Quest-Ziele Stufe 62 gespawnt (questTag)",
  ["silberhirsch", "strandpirat-mond", "mondspinne", "schattenlaeufer", "mondbaer",
   "sternenwolf", "schatteneber", "leerengestalt", "moorschatten", "kristallspinne",
   "schattenhexe", "kristallgolem-mond"]
    .every((t) => engine.includes(`questTag: "${t}"`)));
// Neue Gegner-Spawns: draußen (nicht in Safe-Zonen), trocken, Mondlande
const spawnBlock = engine.slice(engine.indexOf("rund 70 weitere"), engine.indexOf("this.buildInns();"));
const pts = [...spawnBlock.matchAll(/\[(-?\d+), (-?\d+)\]/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
check(`Neue Gegner-Spawns draußen+trocken (${pts.length} Punkte)`,
  pts.length >= 65
  && pts.every(([x, z]) => x < -470 && terrainHeight(x, z) > 0.4 && !enemyFreeAt(W(x), W(z)))); // >0,4 = trockener Sand über Meereshöhe
check("Siedlungen weiter feindfrei (Safe-Zonen Mondlande)",
  ["Noctara", "Mondhafen", "Silberdorf", "Sternenau", "Schattenlager",
   "Kristalldorf", "Silberhain", "Mondbahnhof Noctara"]
    .every((n) => SAFE_ZONES.some((z) => z.name === n)));

// Spielstand bleibt heil
const nw = createCharacter({
  name: "Test62", gender: "w", skin: 0, hair: 0, hairColor: 0,
  faction: "nachtwacht", primary: "schwert", secondary: "bogen",
});
const inMond = JSON.parse(JSON.stringify(nw)) as typeof nw;
inMond.pos = { x: W(-1020), z: W(-24) };
check("Spielstand in Noctara lädt an Ort und Stelle",
  Math.round(normalizeState(inMond).pos.x / WORLD_SCALE) === -1020);

console.log(fails === 0 ? "Stufe 62: alle Checks grün" : `Stufe 62: ${fails} Checks ROT`);
process.exit(fails === 0 ? 0 : 1);
