// Stufe 63 / v6.3 (Rainer): Fraktion 2 voller (4 Bauerndörfer,
// 20 Quests, 6 Angel-Teiche, mehr Kreaturen), Zug nur per Schaffner
// mit Geschichte, Unterstadt voll wie Grauwacht + begehbare
// Berufshäuser, Questtext automatisch vorlesen + Vorlesen-Button,
// NPC-Stimmen/Sätze/Tipps, Gesichter, tote Wachen fallen um.
// Basis: main 0807a9f (Spiel v6.2.1, Editor v1.9.15). Nur Spiel,
// Editor + welt-overrides.json + rust/** unverändert.
import { readFileSync } from "node:fs";
import { SAFE_ZONES, enemyFreeAt, terrainHeight } from "../quellcode/src/game/engine";
import {
  FISHING_SPOTS, GUARD_ZONES, SIDE_QUESTS, STATIONS, WAREHOUSES,
  WORLD_SCALE, guardZoneAt,
} from "../quellcode/src/game/state";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const engine = read("../quellcode/src/game/engine.ts");
const speech = read("../quellcode/src/game/speech.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };
const W = (v: number) => v * WORLD_SCALE;

check("Version v6.4 Stufe 64 (Stufe-63-Inhalte enthalten), Editor v1.9.15 unverändert",
  sponsors.includes('GAME_VERSION = "Auralis v6.4 – Stufe 64"')
  && boot.includes('EDITOR_VERSION = "Editor v1.9.15"'));

// Bauerndörfer der Mondlande
const doerfer = ["Silberacker", "Lichterau", "Moorhof", "Sternenfeld"];
check("4 Bauerndörfer: Safe-Zonen, POIs, Schreine, Lager, Werkbänke",
  doerfer.every((n) => SAFE_ZONES.some((z) => z.name === n))
  && ["silberacker", "lichterau", "moorhof", "sternenfeld"].every((id) =>
    engine.includes(`id: "${id}"`) && WAREHOUSES.some((w) => w.id === id))
  && STATIONS.filter((s) => doerfer.some((n) => s.place.includes(n))).length >= 4
  && engine.includes("private buildMondlande63()"));
const lvl = (place: string) => GUARD_ZONES.find((z) => z.place === place)?.level;
check("Wachen-Level Bauerndörfer 12/18/20/25, feindlich gegen Fremde",
  lvl("Silberacker") === 12 && lvl("Lichterau") === 18
  && lvl("Moorhof") === 20 && lvl("Sternenfeld") === 25
  && guardZoneAt(W(-724), W(28), "sonnenbund")?.level === 12
  && guardZoneAt(W(-724), W(28), "nachtwacht") === null);
check("6 neue Angel-Teiche Mondlande (24 Angelplätze gesamt)",
  ["silberacker-teich", "silberdorf-teich", "lichterau-teich",
   "mondwald-teich", "moorhof-teich", "sternenfeld-teich"]
    .every((id) => FISHING_SPOTS.some((f) => f.id === id))
  && FISHING_SPOTS.length === 24
  && engine.includes("MOND_PONDS"));
check("Teich-Becken unter Wasserlinie, Dörfer trocken",
  terrainHeight(-676, 8) < 2.0 && terrainHeight(-724, 28) > 1.5
  && terrainHeight(-1004, -452) > 1.5);

// Quests Stufe 63
const q63 = SIDE_QUESTS.filter((q) => q.id.startsWith("sq63_"));
check("20 neue Quests Stufe 63, IDs eindeutig, Ziele skaliert",
  q63.length === 20
  && new Set(SIDE_QUESTS.map((q) => q.id)).size === SIDE_QUESTS.length
  && q63.every((q) => Math.abs(q.x) > 470 * WORLD_SCALE));
check("Questgeber Stufe 63 existieren als NPCs, Kill-Ziele gespawnt",
  [...new Set(q63.map((q) => q.giver))].every((g) => engine.includes(`"${g}"`))
  && ["silberhirsch", "mondspinne", "mondwolf", "mondbaer",
      "schattenlaeufer", "moorschatten", "schatteneber", "sternenwolf"]
    .every((t) => engine.includes(`questTag: "${t}"`)));
check("Kreaturen-Spawnpunkte draußen+trocken (Block-Check wie Stufe 62)",
  (() => {
    const block = engine.slice(engine.indexOf("rund 70 weitere"), engine.indexOf("this.buildInns();"));
    const pts = [...block.matchAll(/\[(-?\d+), (-?\d+)\]/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
    return pts.length >= 200 && pts.every(([x, z]) => x < -470 && terrainHeight(x, z) > 0.4 && !enemyFreeAt(W(x), W(z)));
  })());

// Zug nur per Schaffner + Geschichte
check("Schaffner-Dialoge Mila/Bram/Nyra mit Geschichte + Fahrt-Aktion",
  engine.includes("schaffnerin: {") && engine.includes("schaffner: {")
  && engine.includes("schaffnerin_mond: {")
  && engine.includes('action: "train-tiefenstadt"')
  && engine.includes('action: "train-mondlande"')
  && engine.includes('action: "train-tiefenstadt-mond"')
  && engine.includes("Geschichte vom Fraktionsland")
  && engine.includes('opt.action?.startsWith("train-")'));
check("Keine Fahrt mehr per E am Posten (Bahnhöfe verweisen auf Schaffner)",
  !engine.includes("action: () => this.enterUndergroundCity()")
  && !engine.includes("action: () => this.exitUndergroundCity()")
  && !engine.includes("action: () => this.rideTrainToMondlande()")
  && !engine.includes("action: () => this.rideTrainToTiefenstadtFromMond()")
  && engine.includes("Abfahrt nur bei Schaffnerin Mila")
  && engine.includes("Abfahrt nur bei Schaffner Bram")
  && engine.includes("Abfahrt nur bei Schaffnerin Nyra Mond"));

// Unterstadt voll + begehbare Berufshäuser
check("Begehbare Berufshäuser: walkableHouse, Meister/Lehrlinge drinnen, Station CZ-196",
  engine.includes("const walkableHouse =")
  && engine.includes("walkableHouse(\n        st.dx, -200, 0, 31, 25, 13")
  && engine.includes("CZ - 192") && engine.includes("Lehrling ${apprenticeNames[i]}")
  && engine.includes("Fischerin Runa Tiefe")
  && STATIONS.some((s) => s.place.includes("Meisterhallen (Berufshaus)")));
check("Unterstadt voll: Marktstände, Familienhäuser, Berufshöfe, Pferde, NPCs",
  engine.includes("Unterstadt voll wie Grauwacht")
  && engine.includes("Familie Kristall") && engine.includes("Wohngebiet · Familien der Tiefenstadt")
  && engine.includes("Schmiedehof") && engine.includes("stableHorses")
  && engine.includes("Brothändlerin Maren") && engine.includes("Stallknecht Piet Tiefenstall")
  && engine.includes("if (h.x <= 1100) { h.x *= S; h.z *= S; }"));

// Vorlesen: automatisch + Button, vertont vorrangig, Editor stumm
check("Questtext automatisch vorlesen (Dialogstart, Quest+Begrüßung)",
  app.includes("d.voiceQuest") && app.includes("extraText: d.voiceQuest.greeting")
  && engine.includes("greeting: fill(node.text)"));
check("Vorlesen-Button force bei allen NPCs + Questlog force",
  app.includes("force: true, settings: eng.state.settings, extraText: dialog.voiceQuest.greeting")
  && app.includes("{ force: true, settings: s.settings }"));
check("Speech: vertonte Zeilen vorrangig, unvertont Browser-Stimme, Editor stumm",
  speech.includes("hasVoicedLine") && speech.includes("voiceProfileFor")
  && speech.includes("__AURALIS_EDITOR_APP") && speech.includes("speakTts")
  && speech.includes("ttsToken"));
check("NPC-Sätze/Stimmen abwechslungsreich (Berufs-Pools + Tipps)",
  engine.includes("NPC-Sätze abwechslungsreicher")
  && engine.includes("tipPool") && engine.includes("Tipp vom Dorf"));

// Gesichter + tote Wachen
check("Gesichter besser geformt (oval, Kiefer, Wangenknochen)",
  engine.includes("Gesichter besser geformt") && engine.includes("const jawW")
  && engine.includes("SphereGeometry(0.245, 20, 16)"));
check("Tote Wachen fallen um, bleiben liegen, reden nicht, Respawn 90 s",
  engine.includes("setGuardDeadLook") && engine.includes("body.rotation.x = -Math.PI / 2 * fallE")
  && engine.includes("deadUntil = this.now + 90")
  && engine.includes("if (npc.guard && npc.guard.deadUntil > this.now) return;")
  && engine.includes("when: () => !(npc.guard && npc.guard.deadUntil > this.now)")
  && engine.includes("Leiche bleibt liegen, wird nicht versetzt")
  && !engine.includes("npc.group.visible = false;\n    npc.bubbleUntil = 0;\n    this.burst"));

console.log(fails === 0 ? "\nStufe 63: alle Checks bestanden" : `\n${fails} Stufe-63-Check(s) fehlgeschlagen`);
process.exit(fails === 0 ? 0 : 1);
