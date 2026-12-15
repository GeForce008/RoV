// Editor v1.6.1: Dropdown-Menüs dürfen nicht von der Kopfleiste
// weggeschnitten werden (overflow-hidden + backdrop-blur klemmten das
// fixed-Dropdown ein – Klick änderte nur die Button-Farbe).
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
let fail = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✔" : "✗"} ${name}`); if (!ok) fail++; };
const header = app.slice(app.indexOf("Welt-Editor v{EDITOR_VERSION_NUMMER}") - 600, app.indexOf("Welt-Editor v{EDITOR_VERSION_NUMMER}"));
check("Kopfleiste ohne overflow-hidden", !header.includes("overflow-hidden"));
check("Kopfleiste ohne backdrop-blur", !header.includes("backdrop-blur"));
check("Dropdown absolut unter Button", app.includes('absolute left-0 top-[calc(100%+6px)]'));
check("Kein fixed-Dropdown mehr", !app.includes('fixed top-[56px]'));
check("Esc schließt Menü", app.includes('e.key === "Escape"'));
check("Außenklick schließt Menü", app.includes('closest("[data-editor-menu]")'));
check("aria-expanded gesetzt", app.includes("aria-expanded={editorMenu===id}"));
if (fail) { console.error(`${fail} Fehler`); process.exit(1); }
console.log("Alle Editor-Menü-Tests bestanden.");
