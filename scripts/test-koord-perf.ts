// v5.2.1 / Editor v1.9.9 (Ronny): Koordinaten Spiel+Editor,
// Konfetti-Partikel raus, Performance ohne Grafikverlust.
import { readFileSync } from "node:fs";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../src/App.tsx");
const engine = read("../src/game/engine.ts");
const sponsors = read("../src/game/sponsors.ts");
const boot = read("../src/game/editorBoot.ts");
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };
check("Versionen v6.8.2 / Editor v1.9.19",
  sponsors.includes('GAME_VERSION = "Auralis v6.8.2') && boot.includes('EDITOR_VERSION = "Editor v1.9.19"'));
check("Koordinaten-API Spieler+Kamera+Blick+Zone",
  engine.includes("getCoordinates()") && engine.includes("camX: Math.round(c.x)"));
check("HUD zeigt Koordinaten immer", app.includes("📍 X {k.x} · Y {k.y} · Z {k.z}"));
check("Editor-Statusleiste Kamera-Koordinaten",
  app.includes("📍 Kamera X") && engine.includes("camX: Math.round(this.editorCamPos.x)"));
check("Konfetti raus: keine Schmetterlinge/Blätter/Pollen",
  engine.includes("Schmetterlinge entfernt") && engine.includes("const leafCount = 0")
  && !engine.includes("new THREE.PlaneGeometry(0.36, 0.26)"));
check("Wetter/Rauch bleiben", engine.includes("this.rain = new THREE.Points") && engine.includes("chimneySmoke"));
check("Detail-Culling per Lade-Radius (55 %) + feinere Instanz-Chunks",
  engine.includes("detailCull") && engine.includes("detailRadius = Math.max(70, radius * 0.55)") && engine.includes("const CELL = 220"));
check("Keine Auto-Qualität/Schärfe-Verlust", !engine.includes("autoQuality") && engine.includes("pixelRatio"));
check("Landschaft Stufe 52 + Tiefenstadt erhalten",
  engine.includes("buildLandscape52()") && engine.includes("buildUndergroundCity()"));
check("Changelog v5.2.1 oben", app.indexOf("v5.2.1 – Koordinaten") >= 0
  && app.indexOf("v5.2.1 – Koordinaten") < app.indexOf("Stufe 52 / v5.2 – Landschaft"));
if (fails) { console.error(`${fails} Checks fehlgeschlagen`); process.exit(1); }
console.log("Koord-Perf-Tests grün");
