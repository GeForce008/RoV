// Hauptmenü v4.7.2: Ablauf Account -> Charakter -> Server + Fenster.
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
const sponsors = readFileSync(new URL("../src/game/sponsors.ts", import.meta.url), "utf8");
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };
check("Version v6.2.1 Stufe 62 (ältere Fixes erhalten) (Hauptmenü v4.7.2 erhalten)", sponsors.includes("Auralis v6.2.1 – Stufe 62"));
check("Schritte Account/Charakter/Server", app.includes('"1 · Account"') && app.includes('"2 · Charakter"') && app.includes('"3 · Server"'));
check("Kein Account = Anmelde-Maske zuerst", app.includes("Erst Account anmelden"));
check("Server erst nach Charakter (Weiter-Button)", app.includes("weiter zur Serverauswahl"));
check("Server-Schritt nur mit Charakter/Create", app.includes('step === "server" && account && (char || pendingCreate)'));
check("Hilfe-Fenster mit Tutorial+Changelog", app.includes("HilfeFenster") && app.includes("So geht es los (Tutorial)") && app.includes("Aktueller Changelog"));
check("Changelog-Banner prominent Stufe 49", app.includes("NEU:") && app.includes("CHANGELOG_AKTUELL[0]!.titel"));
check("Einstellungen-Fenster Tabs", app.includes('"allgemein", "Allgemein"') && app.includes('"steuerung", "Steuerung"'));
check("Account-Tab nur wenn angemeldet", app.includes('...(account ? [["account", "Account"]'));
check("Steuerung Tastatur-Grafik", app.includes("KEYBOARD_ROWS") && app.includes("Tastatur-Grafik"));
check("Tastenbelegung speicherbar + Anwendung beim Start", app.includes("DEVICE_KEYBINDS_KEY") && app.includes("applyDeviceMenuSettings(state"));
check("Über uns ohne Sponsoren (Stufe 62), mit Install/Credits/Vollbild", app.includes("Über uns") && !app.includes("<SponsorWindow />") && app.includes("Als Anwendung installieren") && !app.includes("Unsere Partner") && app.includes("Credits"));
check("Alte Stufe-22-Wand raus aus Hauptmenü", !app.includes("Stufe 22 (v2.3): 🛣️"));
check("Kein Editor-Button im Hauptmenü", !app.slice(app.indexOf("function MenuScreen"), app.indexOf("const EYE_SWATCHES")).includes("Editor öffnen"));
if (fails) { console.error(`${fails} Checks fehlgeschlagen`); process.exit(1); }
console.log("Hauptmenü-Tests grün");
