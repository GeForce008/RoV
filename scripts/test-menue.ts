// v4.7.1 Menü-Test: Kategorien-Spalte, keine Scroll-Leisten, kein Editor-Button
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/theme.css", import.meta.url), "utf8");
let fail = 0;
const check = (name: string, ok: boolean) => { console.log((ok ? "✓ " : "✗ ") + name); if (!ok) fail++; };
check("Kategorien-Spalte menu-side", app.includes('className="menu-side"'));
check("keine menu-tabbar mehr", !app.includes("menu-tabbar"));
check("keine menu-catbar mehr", !app.includes("menu-catbar"));
for (const g of ["Mein Held", "Berufe & Dienste", "Welt & Leute", "System"]) check("Kategorie " + g, app.includes(g));
for (const l of ["Charakter", "Inventar", "Quests", "Karte", "Berufe", "Haus & Wohnen", "Einstellungen", "Hilfe"]) check("Bereich " + l, app.includes(l));
check("Medieval CSS menu-side-btn", css.includes(".menu-side-btn"));
check("kein Editor-Button im Spiel (kein Editor-Panel in MENU_GROUPS)", !/id: "editor"/.test(app));
if (fail) { console.error(fail + " Fehler"); process.exit(1); }
console.log("Menü-Test grün");
