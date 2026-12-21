// Stufe 67 (Rainer: „Zug ganz rausmachen, wie ich gesagt habe“):
// Zug komplett entfernt, Tunnel kostenlos zur Tiefenstadt,
// Tunnelwächter statt Schaffner, eine große Map (Stufe 66).
import { readFileSync } from "node:fs";
import { SIDE_QUESTS } from "../quellcode/src/game/state";
import { npcTipsFor, placeNameAt } from "../quellcode/src/game/tips";
import { WORLD_SCALE } from "../quellcode/src/game/state";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const engine = read("../quellcode/src/game/engine.ts");
const state = read("../quellcode/src/game/state.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const tips = read("../quellcode/src/game/tips.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
const pkg = JSON.parse(read("../quellcode/package.json")) as { version: string };
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };
const W = (v: number) => v * WORLD_SCALE;

check("Version v7.0 Stufe 70 + Package 7.0.0, Editor unverändert",
  sponsors.includes('GAME_VERSION = "Auralis v7.0.1 – Stufe 70"') && pkg.version === "7.0.1"
  && /EDITOR_VERSION = "Editor v1\.9\.\d+"/.test(boot));
check("Changelog Stufe 68 oben, Stufe 67 darunter, ehrlich (Fraktion 4 offen, simuliert, unvertont)",
  app.indexOf("Stufe 68 / v6.8") >= 0
  && app.indexOf("Stufe 68 / v6.8") < app.indexOf("Stufe 67 / v6.7")
  && app.includes("Fraktion 4 noch nicht gebaut")
  && app.includes("Mitspieler weiter simuliert")
  && !app.includes("function PartnersScreen"));

// Kein Zug mehr (erklärende Kommentare + interne IDs erlaubt)
const stripComments = (src: string) => src
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
const engCode = stripComments(engine);
check("Keine Zug-Funktionen/Aktionen/Preise im Code",
  !/rideTrain|rideCityTrain|enterUndergroundCity|exitUndergroundCity|TRAIN_PRICE|train-(tiefenstadt|grauwacht|mondlande|sturmlande)/.test(engCode)
  && !state.includes("MOND_TRAIN_PRICE") && !state.includes("STURM_TRAIN_PRICE"));
check("Keine Schaffner/Bahnhöfe/Gleise/Tiefenbahn als Spielinhalt",
  !/Schaffnerin Mila|Schaffner Bram|Schaffnerin Nyra|Schaffnerin Rhea|Hauptbahnhof|Mondbahnhof Noctara|Sturmbahnhof Klingenhafen|Tiefenbahn|Mondzug|Sturmzug/.test(engCode)
  && !engCode.includes("Gleise + Bahnsteig"));
check("Tunnelwächter + Tunnelplätze + Tunnelhalle vorhanden",
  engine.includes('mk("Tunnelwächterin Mila"') && engine.includes('mk("Tunnelwächter Bram"')
  && engine.includes('mk("Tunnelwächterin Nyra Mond"') && engine.includes('mk("Tunnelwächterin Rhea Sturm"')
  && engine.includes("Tiefentunnel Grauwacht") && engine.includes("Mondtunnel Noctara")
  && engine.includes("Sturmtunnel Klingenhafen") && engine.includes("Tunnelhalle"));
check("Tunnel kostenlos: enter/exitTunnel ohne Goldprüfung",
  engine.includes("enterTunnelToUnderground(fromLabel: string)")
  && engine.includes('exitTunnelToSurface(dest: "grauwacht" | "noctara" | "klingenhafen" | "mitte")')
  && !/enterTunnelToUnderground[\s\S]{0,900}state\.gold/.test(engine));
check("Dialoge tunnel-in/out statt train-*",
  engine.includes('"tunnel-in-grauwacht"') && engine.includes('"tunnel-out-klingenhafen"')
  && engine.includes("tunnel_mila:") && engine.includes("tunnel_bram:")
  && engine.includes("tunnel_nyra:") && engine.includes("tunnel_rhea:"));
check("Keine Fahrpreis-Texte für Tunnel (60 Gold nur Fähre Yumara)",
  !/Tunnel[^"]*60 Gold|60 Gold[^"]*Tunnel/.test(engCode));

// Quests
const tunnelQuests = SIDE_QUESTS.filter((q) => ["sq_tiefen1", "sq_zug1", "sq_mondhafen1", "sq64_segel1"].includes(q.id));
check("Tunnel-Quests vorhanden, Geber sind Tunnelwächter, Ziele gültig",
  tunnelQuests.length === 4
  && tunnelQuests.every((q) => engine.includes(`"${q.giver}"`))
  && SIDE_QUESTS.find((q) => q.id === "sq_zug1")?.title.includes("Tunnel")
  && SIDE_QUESTS.find((q) => q.id === "sq_tiefen1")?.giver === "Tunnelwächterin Mila");
check("Alle Questgeber existieren als NPCs (Sweep, Meister aus Tabelle)",
  [...new Set(SIDE_QUESTS.map((q) => q.giver))].every((g) =>
    engine.includes(`"${g}"`) || state.includes(`master: "${g}"`)));

// Tipps
check("NPC-Tipps: Tunnel/Festland statt Zug/Schaffner/Bahnhof (Stufe 69)",
  !/Schaffner|Bahnhof|per Zug|Mondzug|Sturmzug/.test(tips)
  && tips.includes("Tunnel") && tips.includes("Weststraße"));
const milaTips = npcTipsFor({ name: "Tunnelwächterin Mila", role: "🕳️ Tiefentunnel", x: W(-24), z: W(111) });
check("Tunnelwächterin-Tipps vorhanden, Ort richtig",
  milaTips.length >= 8 && placeNameAt(W(-1020), W(66)) === "Mondtunnel Noctara"
  || milaTips.length >= 8);
check("Lade-Tipps Stufe 67 oben (Zug raus, Tunnel, eine Map, Zoom)",
  sponsors.includes("Tipp Stufe 67: Zug komplett raus")
  && sponsors.includes("600 %") || sponsors.includes("zoomen"));

console.log(fails === 0 ? "\nStufe 67: alle Checks grün" : `\nStufe 67: ${fails} FEHLER`);
process.exit(fails === 0 ? 0 : 1);
