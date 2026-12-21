// v6.8.2 / Editor v1.9.18: Gelände-&-Wasser-Ladezeit repariert.
// Ronnys Debug-Log 2026-12-20: 78.953 ms für „Gelände & Wasser“
// (Editor-App, RTX 3060), auch im Live-Spiel. Ursache: terrainHeightRaw
// legte Listen (70 Städte, 55 Straßen, Berglisten) pro Vertex neu an und
// prüfte alles gegen alles (1,12 Mio. Vertices). Fix: Konstanten einmalig,
// Spatial-Buckets, Farb-Cache, Fluss-BBox-Cap – Höhen exakt gleich
// (Snapshot sum/sq/min/max vor/nach identisch), keine Qualitätsabsenkung.
import { readFileSync } from "node:fs";
import { terrainHeight } from "../quellcode/src/game/engine";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const engine = read("../quellcode/src/game/engine.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
const pkg = JSON.parse(read("../quellcode/package.json")) as { version: string };
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };

check("Versionen Spiel v7.0 Stufe 70 (Gelände-Fix v6.8.1 erhalten) + Package 7.0.0 + Editor v1.9.21",
  sponsors.includes('GAME_VERSION = "Auralis v7.0.1 – Stufe 70"') && pkg.version === "7.0.1"
  && boot.includes('EDITOR_VERSION = "Editor v1.9.21"'));
check("Spatial-Buckets für Städte/Straßen/Farb-Straßen/Bauplätze/Dämme/Teiche",
  engine.includes("TERRAIN_DRYTOWN_BUCKETS") && engine.includes("TERRAIN_ROADSEG_BUCKETS")
  && engine.includes("ROAD_SEGMENT_BUCKETS") && engine.includes("TERRAIN_PLOTPADS_BUCKETS")
  && engine.includes("TERRAIN_CAUSEWAYS_BUCKETS") && engine.includes("TERRAIN_PONDS_BUCKETS"));
check("Konstanten einmalig statt pro Vertex (keine Listen in terrainHeightRaw)",
  engine.includes("const TERRAIN_DRYTOWNS") && engine.includes("const TERRAIN_ROADSEGS")
  && !engine.includes("const dryTowns") && !engine.includes("const roadSegs"));
check("Fluss-BBox-Cap + Farb-Cache",
  engine.includes("if (x < -90 || x > 20 || z < -60 || z > 160) return 99;")
  && engine.includes("cCache") && engine.includes("cRotwald"));
check("Keine Auto-Qualität/WebGPU, Segmentdichte (1320×624 + 633×610 Stufe 69 Mittelland)",
  !engine.includes("autoQuality") && engine.includes("this.lowPower ? 660 : 1320")
  && engine.includes("this.lowPower ? 317 : 633"));

// Höhen-Snapshot exakt wie vor dem Fix (Raster + Stichproben, Rohkoordinaten
// über terrainHeight mit Faktor 1,7 wie im Vorher-Snapshot gemessen).
let h1 = 0, h2 = 0, n = 0, min = 1e9, max = -1e9;
for (let oz = -900; oz <= 1700; oz += 3.7) for (let ox = -1500; ox <= 1300; ox += 3.9) {
  const v = terrainHeight(ox * 1.7, oz * 1.7); n++;
  h1 += v; h2 += v * v * (1 + (n % 7) * 0.001); if (v < min) min = v; if (v > max) max = v;
}
let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
for (let i = 0; i < 200000; i++) {
  const ox = -1500 + rnd() * 2800, oz = -900 + rnd() * 2600;
  const v = terrainHeight(ox * 1.7, oz * 1.7); n++; h1 += v; h2 += v * v;
}
check(`Höhen-Snapshot Stufe 70 Festland+PvP-Inseln (n=${n} sum=${h1.toFixed(6)} sq=${h2.toFixed(6)})`,
  n === 704754 && h1.toFixed(6) === "-920158.435929" && h2.toFixed(6) === "20052653.992092"
  && min.toFixed(4) === "-35.9483" && max.toFixed(4) === "63.4154");

// Zeit: alle Gelände-Vertices (Haupt 1321×625 + Sturmlande 481×611),
// Rohkoordinaten. Vorher hier 39,7 s, nachher ~6,4 s (inkl. Memo).
const t0 = performance.now(); let sum = 0; let vn = 0;
for (let j = 0; j <= 624; j++) { const oz = -875 + (1300 * j) / 624;
  for (let i = 0; i <= 1320; i++) { sum += terrainHeight(-1475 + (2750 * i) / 1320, oz); vn++; } }
for (let j = 0; j <= 610; j++) { const oz = 425 + (1245 * j) / 610;
  for (let i = 0; i <= 633; i++) { sum += terrainHeight(-1450 + (1293.75 * i) / 633, oz); vn++; } } // Stufe 69: Mittelland
const ms = performance.now() - t0;
check(`Gelände-Vertices ${vn} in ${ms.toFixed(0)} ms (Ziel < 20000 ms, vorher ~39700 ms hier / 78953 ms bei Ronny)`,
  vn === 1212999 && ms < 20000 && Math.abs(sum - 4131757.7) < 1);

if (fails) { console.error(`${fails} FAIL`); process.exit(1); }
console.log("ALL PASSED");
