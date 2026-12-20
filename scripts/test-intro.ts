// v6.1.1 Start-Intro (Ronny): Entwickler boses & GeForce008 beim Spielstart,
// ueberspringbar, danach Hauptmenue. Kein Weltbau waehrend Intro.
import { readFileSync } from "node:fs";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const css = read("../quellcode/src/theme.css");
const pkg = JSON.parse(read("../quellcode/package.json"));
let fails = 0;
const check = (n: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${n}`); if (!ok) fails++; };
check("Version v6.8.2 Stufe 68 + Package 6.8.2", sponsors.includes('GAME_VERSION = "Auralis v6.8.2 – Stufe 68"') && pkg.version === "6.8.2");
check("Entwickler-Label exakt boses & GeForce008", sponsors.includes('DEVELOPERS_LABEL = "boses & GeForce008"'));
check("Produktion auf beide Entwickler angeglichen", sponsors.includes('PRODUCTION_LABEL = "Produktion von boses & GeForce008"') && !sponsors.includes('"Produktion von Boses"'));
check("Start ist Intro (Editor startet weiter direkt)", app.includes('IS_EDITOR_APP ? "playing" : "intro"'));
check("Intro 3,4 s automatisch ins Hauptmenue", app.includes('const ms = 3400') && app.includes('setTimeout(() => setScreen("menu"), ms)'));
check("Intro per Taste ueberspringbar", app.includes('window.addEventListener("keydown", onKey)') && app.includes('Klicken oder Taste drücken zum Überspringen'));
check("Intro Weiter-Knopf ins Hauptmenue", app.includes('aria-label="Weiter zum Hauptmenü"') && app.includes('{screen === "intro" && <IntroScreen onNext={() => setScreen("menu")} />}'));
const intro = app.slice(app.indexOf("function IntroScreen"), app.indexOf("function LoadingScreen"));
check("Intro zeigt AURALIS + Entwickler gross", intro.includes("AURALIS") && intro.includes("Entwickler") && intro.includes("{DEVELOPERS_LABEL}"));
check("Intro nutzt Startbild, kein Weltbau", intro.includes("STARTBILD_DATA_URI") && !intro.includes("ensureWorldBuilt") && !intro.includes("startGame"));
check("Sponsoren/Partner komplett weg (Stufe 62)", !app.includes("function PartnersScreen") && !app.includes("SponsorWindow") && !app.includes("onShowPartners") && !sponsors.includes("SPONSOR_SLOTS"));
check("Credits nennen beide Entwickler", app.includes("Entwickler</div>") && app.includes("{DEVELOPERS_LABEL}</div>"));
check("Changelog Stufe 64 oben, Stufe 62/v6.1.1 darunter", app.indexOf("Stufe 64 / v6.4") >= 0 && app.indexOf("Stufe 64 / v6.4") < app.indexOf("Stufe 62 / v6.2.1") && app.indexOf("Stufe 62 / v6.2.1") < app.indexOf("v6.1.1 – Start-Intro") && app.indexOf("v6.1.1 – Start-Intro") < app.indexOf("Stufe 61 / v6.1"));
check("Intro-Animation Fade/Glow + Reduced Motion", css.includes("@keyframes intro-in") && css.includes(".intro-glow") && css.includes(".reduce-motion .intro-in"));
check("Kein Konfetti im Intro", !intro.toLowerCase().includes("konfetti"));
if (fails) { console.error(`${fails} Checks fehlgeschlagen`); process.exit(1); }
console.log("Intro-Tests grün");
