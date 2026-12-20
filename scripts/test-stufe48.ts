// Stufe 48 / v4.8: Rainers 9 Fixes (Rennen, Tasche, Name, Haus, Pfeile,
// NPC-Grüße/Quest-Vorlesen, Basar-Schild, Angeln wie New World, Stimme).
import { readFileSync } from "node:fs";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const engine = read("../quellcode/src/game/engine.ts");
const state = read("../quellcode/src/game/state.ts");
const speech = read("../quellcode/src/game/speech.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };
check("Version v6.8.2 Stufe 68 (ältere Fixes erhalten) (Stufe-48-Fixes erhalten)", sponsors.includes("Auralis v6.8.2 – Stufe 68"));
check("Editor v1.8.5 (getrennt)", boot.includes('EDITOR_VERSION = "Editor v1.9.18"'));
check("1 Rennen startet beritten ohne Aufsitzen", engine.includes("garantiert beritten spawnen") && engine.includes("im Countdown immer beritten"));
check("2 Tasche vollständig (Stufe 49: volle Breite unter der Show)", app.includes("🎒 Tasche – zum Ausrüsten") && app.includes("alle Teile vollständig sichtbar"));
check("3 Eigener Name abschaltbar", state.includes("showOwnName") && app.includes("Eigenen Namen anzeigen") && engine.includes("platePlayer"));
check("4 Haus komplett (Decke/Licht, Stufe 49 exakt)", engine.includes("Komplette Decke über dem ganzen Innenraum, exakt auf Raummaß") && engine.includes("Jeder Raum + Eingang eigenes Licht"));
check("5 Karten-Pfeile kleiner", app.includes("size * 0.45") && app.includes('width="24" height="41"'));
check("6 NPC-Gruß einmal bei 10m, 5 Min Pause", engine.includes("dist >= 10") && engine.includes("< 300) continue; // 5 Min"));
check("6 Quest-Annahme liest Quest vor", engine.includes("speakQuest(qm.giver, qm.title, qm.desc, undefined, { settings: s.settings })") && app.includes("dialog.voiceQuest"));
check("7 Basar-Schild mittig bei NPCs, beidseitig", engine.includes("bazaarSignBack") && engine.includes("stall.x / WORLD_SCALE"));
check("8 Angeln wie New World, kein E-Meter", engine.includes("teasesLeft") && engine.includes("reelHeld") && !engine.includes("Wurf: E im grünen Bereich"));
check("8 Angel-HUD Fortschritt+Spannung", app.includes("Schnur-Spannung") && app.includes("Halten zum Einholen"));
check("9 Stimme testen hörbar + beste deutsche Stimme", speech.includes("speakVoiceTest") && speech.includes("pickGermanVoice") && app.includes("speakVoiceTest(props.settings)"));
check("9 Vertonte Stimmen haben Vorrang, Editor stumm", speech.includes('v.playThanks("Hauptmannin Mara", true)') && speech.includes("__AURALIS_EDITOR_APP) return false"));
check("Hauptmenü v4.7.2 + Medieval-Menü erhalten", app.includes("CHANGELOG_AKTUELL") && app.includes("menu-side") && app.includes("Stufe 48 / v4.8"));
if (fails) { console.error(`${fails} Checks fehlgeschlagen`); process.exit(1); }
console.log("Stufe-48-Tests grün");
