// Stufe 50 / v5.0: Neues Startbild (Rainer: Vorschlag gesehen,
// "mach mal, aber mach Backup"). Basis Stufe 49 / v4.9 (Tasche groß,
// Haus exakt, Dungeon-Teleporter) + Editor v1.8.5, beides erhalten.
// Backup des Standard-Startbilds: Branch backup/stufe-49.
import { readFileSync } from "node:fs";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
const startbild = read("../quellcode/src/game/startbild.ts");
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };
check("Version v6.0 Stufe 60 (ältere Fixes erhalten)", sponsors.includes("Auralis v6.0 – Stufe 60"));
check("Editor v1.9.7 (Sync auf Spiel v5.1)", boot.includes('EDITOR_VERSION = "Editor v1.9.13"'));
check("Startbild eingebettet (WebP-Data-URI)", startbild.includes("STARTBILD_DATA_URI") && startbild.includes("data:image/webp;base64,"));
const splash = app.slice(app.indexOf("function SplashScreen"), app.indexOf("function PartnersScreen"));
check("Splash zeigt Startbild statt leerem Standard",
  splash.includes("STARTBILD_DATA_URI") && splash.includes("Grauwacht mit Marktplatz")
  && !splash.includes("Eine neue Welt wartet auf deine Klinge"));
check("Weiter-Knopf auf der Bild-Plakette", app.includes('aria-label="Weiter zu den Partnern"') && app.includes("clipPath"));
check("Produktion von Boses bleibt", app.includes("PRODUCTION_LABEL") && sponsors.includes('PRODUCTION_LABEL = "Produktion von Boses"'));
check("Basis Stufe 49 erhalten (Tasche/Haus/Teleporter-Changelog)",
  app.includes("Stufe 49 / v4.9 – Tasche groß, Haus exakt, Dungeon-Teleporter"));
check("Changelog Stufe 50 oben", app.includes("Stufe 50 / v5.0 – Neues Startbild"));
if (fails) { console.error(`${fails} Checks fehlgeschlagen`); process.exit(1); }
console.log("Stufe-50-Tests grün");
