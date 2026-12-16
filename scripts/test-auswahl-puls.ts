// Editor v1.8.2: Ausgewaehltes Objekt/Kollision blinkt (Fade in/out).
// Ronny: Objektliste -> Kamera springt hin, aber Objekt nicht erkennbar.
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
const engine = readFileSync(new URL("../src/game/engine.ts", import.meta.url), "utf8");
const boot = readFileSync(new URL("../src/game/editorBoot.ts", import.meta.url), "utf8");
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✔" : "✘ FAIL"} ${name}`); if (!ok) fails++; };

check("Version Editor v1.8.3", boot.includes('"Editor v1.8.3"') && boot.includes('"1.8.3"'));
check("Puls-Gruppe vorhanden", engine.includes("editorPulse"));
check("Huelle Fuellung + Kanten", engine.includes("pulseFill") && engine.includes("pulseEdge") && engine.includes("EdgesGeometry"));
check("Fade in/out Sinus", engine.includes("Math.sin(performance.now() / 300)"));
check("Fuellung pulsiert Opacity", engine.includes("mat.opacity = 0.05 + 0.32 * phase"));
check("Kanten pulsieren Opacity", engine.includes("mat.opacity = 0.3 + 0.7 * phase"));
check("Ring pulsiert mit", engine.includes("mat.opacity = 0.45 + 0.55 * phase"));
check("Aktive Kollision pulsiert", engine.includes("pulseBaseScale") && engine.includes("0.12 + 0.55 * phase"));
check("Puls laeuft im Editor-Update", engine.includes("this.updateEditorPulse(); // v1.8.2"));
check("Abwahl entfernt Puls (refresh raeumt auf)", engine.includes("this.editorPulse = null;"));
check("Performance-Deckel 24 Huellen", engine.includes("ordered.slice(0, 24)"));
check("Haupt-Auswahl zuerst/gold", engine.includes("eo === this.editorSelected") && engine.includes("0xffd54f"));
check("Kein Emissive-Eingriff am Objekt (nur Overlay)", !engine.includes("pulseEmissive"));
check("Objektliste-Sprung waehlt aus (Puls greift)", engine.includes("editorJumpTo(id: string)") && engine.includes("this.setEditorSelection([eo], eo);"));
check("Bauplan-Knopf oben in Kopfleiste", app.includes('data-bauplan-button="kopfleiste"') && app.includes("📐 Baupläne</button>"));
check("Bauplan-Fenster Portal body", app.includes('data-bauplan-fenster="portal"') && app.includes(", document.body)}"));
check("Linker Inline-Knopf entfernt", !app.includes("📐 Bauplan wählen …"));
check("Fenster nicht mehr im Dock-Panel (vor Hilfe/oberste Ebene)", app.indexOf('data-bauplan-fenster="portal"') < app.indexOf("{editorHelpOpen && ("));
if (fails) { console.error(`${fails} FAIL`); process.exit(1); }
console.log("AUSWAHL-PULS OK");
