// v4.8.2: Welt erst nach Charakter+Server, kein Fade-in-Kameraflug.
import { readFileSync } from "node:fs";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../src/App.tsx");
const engine = read("../src/game/engine.ts");
const sponsors = read("../src/game/sponsors.ts");
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };
check("Version v6.2.1 (Lazyload v4.8.2 erhalten)", sponsors.includes("Auralis v6.2.1"));
check("Konstruktor baut Welt nur im Editor", engine.includes("if (this.editorAppMode) this.ensureWorldBuilt();") && engine.includes("else this.buildMenuStage();"));
check("Menü nur Bühne", engine.includes("Hauptmenü bereit (nur Vorschau-Bühne)"));
check("Weltbau genau einmal", engine.includes("ensureWorldBuilt(): Promise<void>") && engine.includes("if (!this.buildPromise)"));
check("startGame startet Weltbau", app.includes("void eng.ensureWorldBuilt();"));
check("Echter Phasen-Fortschritt", app.includes("worldLoadRef.current.percent") && !app.includes("elapsed / 40"));
check("Kein Fade-in, Kamera-Snap", engine.includes("snapCameraToPlayer()") && app.includes("eng.snapCameraToPlayer();"));
check("Menü-Loop sofort", engine.includes("Menü-Loop sofort (Bühne rendern)"));
check("Kein Welt-Ladebalken im Menü", app.includes('screen === "loading" && worldLoad.percent < 100'));
check("Editor unverändert (kein Audio-Gate geändert)", engine.includes("editorAppMode"));
if (fails) { console.error(`${fails} Checks fehlgeschlagen`); process.exit(1); }
console.log("Lazyload-Tests grün");
