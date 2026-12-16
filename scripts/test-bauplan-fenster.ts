// Editor v1.8.1: Bauplan-Fenster muss per Portal an document.body haengen,
// sonst quetscht das Dock-Panel (overflow-hidden + backdrop-blur) das
// fixed-Fenster auf Panelbreite (Ronnys Screenshot 2026-12-16).
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
const dock = readFileSync(new URL("../src/EditorDock.tsx", import.meta.url), "utf8");
let fail = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "OK " : "FEHLER"} ${name}`); if (!ok) fail++; };
check("Dock-Panel hat overflow-hidden+backdrop-blur (Ursache)", dock.includes("overflow-hidden") && dock.includes("backdrop-blur"));
check("createPortal importiert", app.includes('import { createPortal } from "react-dom"'));
check("Bauplan-Fenster per Portal an document.body", app.includes("bauplanOpen && createPortal(") && app.includes("document.body)}"));
check("Fenster breit min 900 / max 94vw", app.includes("w-[min(1100px,94vw)]") && app.includes("min-w-[min(900px,94vw)]"));
check("Kategorien einzeilig nowrap", app.includes("flex-nowrap") && app.includes("whitespace-nowrap"));
check("4 Karten pro Seite grid-cols-4", app.includes("grid grid-cols-4") && app.includes("seite * 4, seite * 4 + 4"));
check("Weiter/Zurueck vorhanden", app.includes("Weiter →") && app.includes("← Zurück"));
check("Kein altes max-w-4xl Inline-Fenster", !app.includes("max-w-4xl flex-col rounded-2xl border border-[#c9a24b]/60 bg-[#101812] p-4"));
check("Button oeffnet Fenster", app.includes("setBauplanOpen(true)") && app.includes("Bauplan wählen"));
if (fail) { console.error(`${fail} Checks fehlgeschlagen`); process.exit(1); }
console.log("Bauplan-Fenster: alle Checks gruen");
