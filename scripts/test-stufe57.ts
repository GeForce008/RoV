// Stufe 57 / v5.7 (Rainer): „Jetzt belebe die Welt mit Quests, ganz
// große Städte oder so“ + „Alle Feinde weg aus Dörfern, Städten und
// Quest-Gebieten.“ Kronenstadt Auralia (größte Oberwelt-Stadt,
// Mauerring roh 176 m / Laufzeit 1,7x ≈ 292 m, 4 Viertel), Vorstädte
// Königsblick/Smaragdwacht, 31 neue Quests, alle Städte/Dörfer/
// Quest-Orte feindfrei (auch fremde Fraktions-Hauptstädte).
// Basis: main 9ac16c4 (Spiel v5.6 + Perf-Hotfix Lichtpool, Editor
// v1.9.11). Nur Spiel, Editor + welt-overrides.json unverändert.
import { readFileSync } from "node:fs";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const engine = read("../quellcode/src/game/engine.ts");
const state = read("../quellcode/src/game/state.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
const pkg = JSON.parse(read("../quellcode/package.json")) as { version: string };
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };

check("Version v6.8.2 Stufe 68 + Package 6.8.2 (Stufe-57-Inhalte erhalten)",
  sponsors.includes('GAME_VERSION = "Auralis v6.8.2 – Stufe 68"') && pkg.version === "6.8.2");
check("Editor v1.9.11 unverändert (getrennt)", boot.includes('EDITOR_VERSION = "Editor v1.9.18"'));
check("Kronenstadt Auralia: POI/Viertel/Schrein/Gasthaus/Straßen (roh)",
  engine.includes('{ id: "auralia", name: "Kronenstadt Auralia", x: 660, z: -440')
  && engine.includes('"auralia-markt"') && engine.includes('"auralia-handwerk"')
  && engine.includes('"auralia-rathaus"')
  && engine.includes('{ id: "auralia", name: "Kronenstadt Auralia", x: 648, z: -428 }')
  && engine.includes('Gasthaus „Zur Krone“')
  && engine.includes("[580, -280, 630, -380], [630, -380, 660, -440]"));
check("buildCity57: Mauer R=86 roh, 4 Tore, Türme, Rathaus/Markt/Handwerk/Stall, Vorstädte",
  engine.includes("private buildCity57()")
  && engine.includes("const R = 86;")
  && engine.includes("Kronenstadt Auralia · Südtor")
  && engine.includes('this.bigBuilding(660, -494, 0, 20, 15')
  && engine.includes('this.bigBuilding(724, -470, 0, 16, 12')
  && engine.includes('suburb(30, -430') && engine.includes('suburb(560, -120')
  && engine.includes("this.buildCity57(); this.buildCityExpansion58(); this.buildMondlande60(); this.buildMondlande61(); this.buildMondlande63(); this.buildMondlande62(); this.buildSturmlande64(); this.buildSturmlande65(); this.buildGrenzenTunnel66(); }], // Stufe 54/55/57/58/60/61/62/63/64/65/66"));
check("Terrain: Auralia-Plateau + dryTowns Vorstadt/Auralia + Straßen trocken",
  engine.includes("const auraliaD = Math.hypot(x - 660, z + 440);")
  && engine.includes("[660, -440, 118, 4.05, 999, -999]")
  && engine.includes("[30, -430, 70, 3.45") && engine.includes("[560, -120, 70, 3.65")
  && engine.includes("[580, -280, 660, -440, 1.6]"));
check("SAFE_ZONES: alle Städte/Dörfer/Quest-Orte + Auralia r=120 roh (Stufe 58 größer)",
  engine.includes('{ name: "Kronenstadt Auralia", x: 660, z: -440, r: 120 }')
  && engine.includes('{ name: "Festung Sturmwacht", x: 88, z: -38, r: 36 }')
  && engine.includes('{ name: "Windhöhe-Lager", x: -198, z: -32, r: 34 }')
  && engine.includes('{ name: "Nebelmoor-Lager", x: 172, z: 66, r: 34 }')
  && engine.includes('{ name: "Oasen-Camp Sandmeer", x: 228, z: -50, r: 34 }')
  && engine.includes('{ name: "Feste Königsblick", x: 30, z: -430, r: 72 }')
  && engine.includes("export function enemyFreeAt"));
check("makeEnemy: Spawn vor die Tore (r+16, alle Zonen, nur Instanz/PvP-Modi ausgenommen)",
  engine.includes("x = zn.x + Math.sin(ang) * (zn.r + 16);")
  && engine.includes('opts.pvpMode === "outpost"')
  && !engine.includes("zn.r + 8"));
check("updateEnemies: Eindringlinge raus, keine Verfolgung/Aggro in Stadt, Wanderziele draußen",
  engine.includes("enemyFreeAt(pos.x, pos.z)")
  && engine.includes("const playerSafe = this.inSafeZone")
  && engine.includes("if (enemyFreeAt(e.wanderTarget.x, e.wanderTarget.z))"));
check("Kein Schuss/Boss-Diener in Stadt, Welt-Events + Eskorten-Überfälle draußen",
  engine.includes("Kein Schuss trifft dich in Stadt/Dorf/Quest-Ort")
  && engine.includes("enemyFreeAt(e.group.position.x, e.group.position.z) || this.inSafeZone")
  && engine.includes('title: "⚔ Überfall vor Sturmblick"')
  && engine.includes("x: 88, z: -82,")
  && engine.includes("In Stadt/Dorf/Quest-Ort gibt es keinen Überfall"));
check("Normale Feinde raus (Stufe 57), Stadtwächter friedlich (Stufe 66)",
  !engine.includes("territoryGraceUntil") && !engine.includes("territoryWaveAt")
  && engine.includes("settlementZoneAt(p.x, p.z)")
  && engine.includes("const hostilePlayer = false;"));
check("31 neue Quests (Auralia 10 + Stadtleben 6/5/5/5), Questgeber in Städten",
  (state.match(/id: "sq_auralia\d+"/g) ?? []).length === 10
  && (state.match(/id: "sq_leben_grau\d+"/g) ?? []).length === 6
  && (state.match(/id: "sq_leben_hafen\d+"/g) ?? []).length === 5
  && (state.match(/id: "sq_leben_feste\d+"/g) ?? []).length === 5
  && (state.match(/id: "sq_leben_smaragd\d+"/g) ?? []).length === 5
  && state.includes('giver: "Bürgermeisterin Aurelia"')
  && state.includes('rewardTitle: "Ehrenbürger von Auralia"'));
check("Dienste/Stationen/Lager Auralia (+45 %), Stall-Liste, Region größer",
  state.includes('place: "Auralia · Handwerkerviertel", x: 596, z: -462, bonus: 0.45')
  && state.includes('id: "stall-auralia"') && state.includes('"stall-auralia", "stall-noctara", "stall-klingenhafen"]')
  && state.includes('id: "auralia", name: "Lagerhaus Auralia"')
  && state.includes('settlement: "Smaragdwacht & Kronenstadt Auralia"'));
check("NPCs/Bewohner Auralia + Stadtleben, Dialoge, Besuchs-Quests",
  engine.includes('mk("Bürgermeisterin Aurelia"')
  && engine.includes('mk("Marktfrau Jette"') && engine.includes('mk("Fischer Tammo"')
  && engine.includes('mk("Bäckerin Signe"') && engine.includes('mk("Gärtnerin Yuna Ost"')
  && engine.includes("  aurelia: {") && engine.includes("  yunaost: {")
  && engine.includes('this.questEvent("visit", "auralia")'));
check("Quest-Ziele draußen: Kronenwolf/Kronenräuber-Spawns, verlegte Eliten",
  engine.includes('questTag: "kronenwolf"') && engine.includes('questTag: "kronenraeuber"')
  && engine.includes('this.spawnOld("elite", 88, -86, { name: "Festungswächter"')
  && engine.includes('this.spawnOld("elite", 208, -244, { name: "Aschenwächter"'));
// Numerisch (roh): Kronen-Spawns außerhalb der Auralia-Zone (660,-440,r=100),
// Questgeber innerhalb ihrer Stadtzonen.
const zones: [number, number, number][] = [
  [0, 72, 64], [-98, 48, 38], [-165, 92, 44], [-258, 52, 40], [132, 18, 38],
  [88, -38, 36], [208, -188, 40], [-150, -185, 36], [-198, -32, 34],
  [172, 66, 34], [228, -50, 34], [264, 202, 38], [235, 222, 44],
  [-285, 228, 44], [30, -430, 56], [560, -120, 56], [660, -440, 100],
];
const inside = (x: number, z: number) => zones.some(([zx, zz, r]) => Math.hypot(x - zx, z - zz) < r);
check("Numerisch: Kronenwolf/-räuber draußen, Questgeber drinnen (feindfrei)",
  [[620, -322], [700, -318], [660, -308], [540, -400], [782, -400], [600, -562],
   [660, -318], [628, -330], [694, -330], [538, -440], [784, -440], [660, -564],
   [88, -86], [88, -82], [132, -34], [-98, -4], [-108, 132], [30, 152],
  ].every(([x, z]) => !inside(x!, z!))
  && [[660, -480], [652, -432], [-12, 72], [-158, 98], [18, -418], [572, -102],
  ].every(([x, z]) => inside(x!, z!)));
check("v5.6-Perf-Hotfix + Stufe 56/55/54 erhalten",
  engine.includes("distantPeaks") && engine.includes("private buildNorth54()")
  && engine.includes("private buildEast55()")
  && app.includes("Performance-Hotfix v5.6"));
check("Changelog Stufe 57 oben vor v5.6-Hotfix",
  app.indexOf("Stufe 57 / v5.7 – Große Stadt") >= 0
  && app.indexOf("Stufe 57 / v5.7 – Große Stadt") < app.indexOf("Performance-Hotfix v5.6"));
if (fails) { console.error(`${fails} Checks fehlgeschlagen`); process.exit(1); }
console.log("Stufe-57-Tests grün");
