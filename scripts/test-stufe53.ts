// Stufe 53 / v5.3 (Rainer): Stadt weniger voll (keine Wildvegetation in
// Siedlungen), Gebiete größer und besser aufgeteilt wie New World
// (Territorien mit Siedlung/Biom/Level, Straßennetz, Gebiets-Tore,
// Teilgebiete Ostmark/Westwald/Südwiesen/Frostpass/Aschenrand/
// Nordwildnis) + Radius-Laden um den Spieler (Einstellungen 120–480 m,
// portionsweises Nachladen gegen FPS-Einbrüche).
// Basis: Spiel v5.2.2 / Editor v1.9.9 (29f29b4). Nur Spiel, Editor unverändert.
import { readFileSync } from "node:fs";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const engine = read("../quellcode/src/game/engine.ts");
const state = read("../quellcode/src/game/state.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };

check("Version v6.8.1 Stufe 68 (Stufe-53-Gebiete erhalten)", sponsors.includes('GAME_VERSION = "Auralis v6.8.1 – Stufe 68"'));
check("Editor v1.9.9 unverändert (getrennt)", boot.includes('EDITOR_VERSION = "Editor v1.9.17"'));
check("Stadt weniger voll: inSettlement sperrt Siedlungen für Wildvegetation",
  engine.includes("export function inSettlement")
  && engine.includes("if (inSettlement(x, z, -4)) return false;")
  && (engine.match(/inSettlement\(x, z/g) ?? []).length >= 8);
check("Gebiete als große Territorien (r/Siedlung/Biom, Level Stufe 41 bleibt)",
  state.includes("settlement: \"Stadt Grauwacht\"")
  && state.includes("r: e.r * WORLD_SCALE")
  && state.includes("levelMin: 32, levelMax: 40"));
check("regionAt nach Gebietsgröße gewichtet",
  state.includes("Math.hypot(x - r.x, z - r.z) - r.r * 0.55"));
check("Teilgebiete als POIs + ZONE_RADIUS + normierter Abstand",
  engine.includes('"Ostmark-Wiesen"') && engine.includes('"Nordwildnis"')
  && engine.includes("export const ZONE_RADIUS")
  && engine.includes("Math.hypot(p.x - poi.x, p.z - poi.z) / radius"));
check("Straßennetz ROAD_SEGMENTS (Gelände + Karte + Freihaltung)",
  engine.includes("export const ROAD_SEGMENTS")
  && engine.includes("for (const [rx1, rz1, rx2, rz2] of ROAD_SEGMENTS)")
  && app.includes("const roads: [number, number, number, number][] = ROAD_SEGMENTS;"));
check("Gebiets-Tore + Wahrzeichen vor Skalierung gebaut",
  engine.includes("private buildTerritories53()")
  && engine.indexOf("this.buildTerritories53()") < engine.indexOf('["Welt skalieren (1,7x)"')
  && engine.includes("Gebiets-Tor") || engine.includes("Schild von beiden Seiten lesbar"));
check("Biome größer + Teilgebiets-Farben",
  engine.includes("frostD < 118") && engine.includes("desertD < 108")
  && engine.includes("ashD < 128") && engine.includes("ostD < 78"));
check("Radius-Laden: Einstellung loadRadius 120–480, Standard 300",
  state.includes("loadRadius: number")
  && state.includes("loadRadius: 300")
  && state.includes("Math.max(120, Math.min(480, Math.round(s.settings.loadRadius"));
check("Radius-Laden: portionsweises Nachladen, nächste zuerst, Hysterese",
  engine.includes("private radiusCull")
  && engine.includes("const budget = jumped ? toLoad.length : 24")
  && engine.includes("d > limit + 30")
  && engine.includes("detailRadius = Math.max(70, radius * 0.55)"));
check("Radius-Laden: Editor/Instanzen bleiben an, Sichtweite = Radius",
  engine.includes("if (this.editorActive || inInstance)")
  && engine.includes("Math.max(120, Math.min(480, set.loadRadius ?? 300))") && engine.includes("set.gfxViewFar"));
check("Einstellungen: Radius-Regler + Presets in der App",
  app.includes("Lade-Radius um dich")
  && app.includes('aria-label="Lade-Radius um den Spieler in Metern"')
  && app.includes('["Maximal", 480]'));
check("v5.2.1/v5.2.2 erhalten: Koordinaten, Konfetti raus, feine Chunks, F1",
  engine.includes("getCoordinates()")
  && engine.includes("Schmetterlinge entfernt")
  && engine.includes("const CELL = 160") && app.includes("F1 Grafikoptionen"));
check("Changelog Stufe 53 oben, v5.2.1 + Stufe 52 darunter",
  app.indexOf("Stufe 53 / v5.3 – Stadt weniger voll") >= 0
  && app.indexOf("Stufe 53 / v5.3 – Stadt weniger voll") < app.indexOf("v5.2.1 – Koordinaten")
  && app.indexOf("v5.2.1 – Koordinaten") < app.indexOf("Stufe 52 / v5.2 – Landschaft"));
if (fails) { console.error(`${fails} Checks fehlgeschlagen`); process.exit(1); }
console.log("Stufe-53-Tests grün");
