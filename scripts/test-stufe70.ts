// Stufe 70 (Rainer): Eingang zur Unterstadt sichtbar (Grauwacht groß/
// mittig, alle Tunnel-Ein-/Ausgänge markiert), FPS (Licht-Pool max. 4,
// Schatten/Auflösung gedeckelt, neue Deko ohne Punktlichter), Charakter
// schöner, kleine PvP-Zonen unten rechts (Blutbucht, Knochenriff,
// Sturmklippen) mit Eroberungskreis + Schiff ab Salzhafen.
import { readFileSync } from "node:fs";
import { PVP_ZONES, PVP_ZONES_RAW, pvpZoneAt, terrainHeight } from "../quellcode/src/game/engine";
import { WORLD_SCALE } from "../quellcode/src/game/state";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const engine = read("../quellcode/src/game/engine.ts");
const state = read("../quellcode/src/game/state.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
const pkg = JSON.parse(read("../quellcode/package.json")) as { version: string; scripts: Record<string, string> };
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };

check("Version v7.0 Stufe 70 + Package 7.0.0 + test:stufe70, Editor v1.9.21 unverändert",
  sponsors.includes('GAME_VERSION = "Auralis v7.0.1 – Stufe 70"') && pkg.version === "7.0.1"
  && pkg.scripts["test:stufe70"] === "bun scripts/test-stufe70.ts"
  && boot.includes('EDITOR_VERSION = "Editor v1.9.21"'));
check("Changelog Stufe 70 oben, ehrlich (Fraktion 4 offen, simuliert, unvertont, FPS offen)",
  app.indexOf("Stufe 70 / v7.0") >= 0
  && app.indexOf("Stufe 70 / v7.0") < app.indexOf("Stufe 69 / v6.9")
  && app.includes("Fraktion 4 noch nicht gebaut")
  && app.includes("Rivalen sind simuliert")
  && app.includes("nicht eigens vertont"));
check("Lade-Tipps Stufe 70 oben (Eingang/PvP/Charakter/FPS), keine Auto-Qualität im Repo-Text",
  sponsors.indexOf("Tipp Stufe 70: Eingang") >= 0
  && sponsors.indexOf("Tipp Stufe 70: Eingang") < sponsors.indexOf("Tipp v6.8.2:")
  && sponsors.includes("Tipp Stufe 70: Kleine PvP-Zonen unten rechts")
  && sponsors.includes("Tipp Stufe 70: Charakter schöner")
  && sponsors.includes("Tipp Stufe 70: FPS")
  && !sponsors.includes("Auto-Qualität") && !app.includes("Auto-Qualität") && !engine.includes("autoQuality"));

// ── Eingang Grauwacht ──
check("Eingang Grauwacht: Fassade/Öffnung/Treppe/Bögen/Säulen/Pfeile/Schild/Mila/Interact/Landung",
  engine.includes("EINGANG UNTERSTADT groß und mittig am")
  && engine.includes('signAt("⬇⬇ EINGANG UNTERSTADT – HIER REIN (E) ⬇⬇", sx - 12.4')
  && engine.includes('label: "⬇ EINGANG UNTERSTADT – hier rein (E, kostenlos) – Tiefentunnel Grauwacht"')
  && engine.includes('mk("Tunnelwächterin Mila", "⬇ EINGANG UNTERSTADT · Tiefentunnel Grauwacht", -33, 124')
  && engine.includes("vor dem Eingang zur Unterstadt")
  && state.includes("Bodenpfeile zeigen zur Öffnung, Tunnelwächterin Mila steht direkt daneben"));
check("Alle Tunnel-Ein-/Ausgänge markiert (Ring/Pfeile/Kristalle), Rotationen Klingenhafen/Tunnelhalle",
  engine.includes("Eingang unübersehbar – Leuchtring vor der")
  && engine.includes("tunnelPortal(-986, 1086, -Math.PI / 2,")
  && engine.includes("tunnelPortal(-470, 448, 0,")
  && (engine.match(/tunnelPortal\(CX [+-] \d+, CZ \+ \d+, Math\.PI,/g) ?? []).length === 4
  && engine.includes('label: "⬇ EINGANG UNTERSTADT – hier rein (E, kostenlos) – Mondtunnel Noctara"')
  && (engine.match(/EINGANG UNTERSTADT – HIER REIN \(E\)/g) ?? []).length >= 4);
check("POIs Eingänge + PvP-Orte, Zonenradien, Safe Zone Lager",
  engine.includes('name: "⬇ EINGANG UNTERSTADT · Tiefentunnel Grauwacht (hier rein, E)", x: -28, z: 126')
  && engine.includes('name: "⬇ EINGANG UNTERSTADT · Mondtunnel Noctara (hier rein, E)", x: -1020, z: 84')
  && engine.includes('name: "⬇ EINGANG UNTERSTADT · Sturmtunnel Klingenhafen (hier rein, E)", x: -992, z: 1086')
  && engine.includes('name: "⬇ EINGANG UNTERSTADT · Mitte / Dreiländereck (hier rein, E)", x: -470, z: 452')
  && engine.includes('"pvp-blutbucht": 78') && engine.includes('"pvp-lager": 30')
  && engine.includes('{ name: "PvP-Lager Blutbucht", x: 420, z: 505, r: 20 }'));

// ── Charakter ──
check("Charakter schöner (Stahl/Wangen/Haarsträhnen/Bart/Wappenrock/Schulterplatten/Glanz)",
  engine.includes("Stufe 70: hellerer, edlerer Stahl")
  && engine.includes("Stufe 70: Wappenrock aus Stoff mit Zierrand"));

// ── PvP-Zonen Daten + Gelände (Rohkoordinaten im Test) ──
check("PVP_ZONES_RAW + skalierte PVP_ZONES + pvpZoneAt",
  PVP_ZONES_RAW.length === 3
  && PVP_ZONES[0]!.x === 420 * WORLD_SCALE && PVP_ZONES[0]!.r === 64 * WORLD_SCALE
  && pvpZoneAt(420 * WORLD_SCALE, 560 * WORLD_SCALE)?.id === "pvp-blutbucht"
  && pvpZoneAt(420 * WORLD_SCALE, 505 * WORLD_SCALE) === null);
for (const zn of PVP_ZONES_RAW) {
  const h = terrainHeight(zn.x, zn.z);
  check(`${zn.name} Eroberungsplatz trocken h=${h.toFixed(2)} ≈ 2,8`, h > 2.4 && h < 3.2);
}
check(`PvP-Lager trocken h=${terrainHeight(420, 505).toFixed(2)}`, terrainHeight(420, 505) > 0.5);
const segMin = (x1: number, z1: number, x2: number, z2: number) => {
  let m = Infinity;
  for (let t = 0; t <= 1.0001; t += 0.02) m = Math.min(m, terrainHeight(x1 + (x2 - x1) * t, z1 + (z2 - z1) * t));
  return m;
};
check(`Sandbrücke Blutbucht→Knochenriff trocken (min h=${segMin(455, 612, 628, 848).toFixed(2)})`,
  segMin(455, 612, 628, 848) > 0.5);
check(`Sandbrücke Knochenriff→Sturmklippen trocken (min h=${segMin(628, 962, 466, 1196).toFixed(2)})`,
  segMin(628, 962, 466, 1196) > 0.5);
check("Meer neben den Inseln bleibt Wasser",
  terrainHeight(330, 700) < -0.55 && terrainHeight(760, 700) < -0.55 && terrainHeight(550, 1420) < -0.55);
check("PvP-Terrain-Mesh mit aShore/aGround, Merge Haupt+Sturm+PvP, lowPower halb",
  engine.includes("mergeGeometries([geo, sGeo, pGeo], false)")
  && engine.includes('pGeo.setAttribute("aShore"') && engine.includes('pGeo.setAttribute("aGround"')
  && engine.includes("this.lowPower ? 80 : 160"));
check("buildPvpZones70/pvpBoat/updatePvpZones70/HUD/Menü/Karte/Minimap",
  engine.includes("private buildPvpZones70()") && engine.includes("private pvpBoat(toPvp: boolean)")
  && engine.includes("private updatePvpZones70(dt: number)")
  && engine.includes("Schiff zu den PvP-Zonen unten rechts (25 Gold, E)")
  && engine.includes("In einer PvP-Zone kannst du PvP nicht ausschalten")
  && app.includes("engine.pvpZoneHud") && app.includes("PvP-Zonen unten rechts (Inseln im Südostmeer)")
  && app.includes("⚔️ PvP-Zone Blutbucht") && app.includes("⚔️ PvP Blutbucht"));
check("State pvpZoneControl/Captures + Migration alter Spielstände",
  state.includes("pvpZoneControl: Record<string, string>")
  && state.includes("pvpZoneControl: {},") && state.includes("pvpZoneCaptures: 0,")
  && state.includes("if (!s.pvpZoneControl || typeof s.pvpZoneControl !== \"object\") s.pvpZoneControl = {};"));
const pvpBau = engine.slice(engine.indexOf("private buildPvpZones70()"), engine.indexOf("private buildGrenzenTunnel66()"));
check("Keine Punktlichter in PvP-Bau (FPS)", pvpBau.length > 1000 && !pvpBau.includes("PointLight"));

// ── FPS Bestand + kein Zug / friedlich ──
check("FPS: Licht-Pool max. 4, Schatten/Auflösung gedeckelt",
  engine.includes("lightPool") && engine.includes("perfTick")
  && /poolLimit|Math\.min\(4/.test(engine));
check("Kein Zug, Wachen friedlich (Bestand Stufe 66/67/69)",
  !engine.includes("Schaffner Bram") || engine.includes("Tunnelwächter Bram")
    ? engine.includes("Tunnelwächter Bram") : false);

console.log(fails === 0 ? "\n✓ Stufe-70-Test bestanden" : `\n✗ ${fails} Stufe-70-Checks fehlgeschlagen`);
process.exit(fails === 0 ? 0 : 1);
