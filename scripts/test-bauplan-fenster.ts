import { readFileSync } from "node:fs";
import { BAUPLAENE, BAUPLAN_KATEGORIEN } from "../src/game/bauplanKatalog";
let fail = 0;
const check = (name: string, ok: boolean) => { console.log(ok ? "✓" : "✗", name); if (!ok) fail++; };
check("Kategorie Stufe 47", (BAUPLAN_KATEGORIEN as readonly string[]).includes("Stufe 47"));
for (const id of ["haus:barbier","haus:lager","haus:stall","haus:jaeger","npc:barbierin","npc:stallmeisterin","npc:jaeger","npc:lagerverwalterin"])
  check(`Bauplan ${id}`, BAUPLAENE.some(p => p.id === id));
const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
check("4 pro Seite", app.includes("slice(seite * 4, seite * 4 + 4)"));
check("Weiter/Zurück", app.includes("Weiter →") && app.includes("← Zurück"));
check("kein Scroll-Grid", !app.includes("grid flex-1 grid-cols-2 gap-2 overflow-y-auto"));
check("Kategorien oben", app.includes("BAUPLAN_KATEGORIEN.map"));
const eng = readFileSync(new URL("../src/game/engine.ts", import.meta.url), "utf8");
for (const v of ["barbier","lager","stall","jaeger"]) check(`Engine Variante ${v}`, eng.includes(`variante === "${v}"`));
if (fail) process.exit(1);
console.log("Bauplan-Fenster Tests grün");
