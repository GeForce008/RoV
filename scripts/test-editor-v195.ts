// Editor v1.9.5: Kollision-Audit aller Bauobjekte.
import { BAUPLAENE } from "../src/game/bauplanKatalog";
import { BAUPLAN_OHNE_KOLLISION, paletteColliderLocals } from "../src/game/colliderEditor";
import { readFileSync } from "node:fs";
let fails = 0;
const check = (n: string, ok: boolean) => { console.log(`${ok ? "✔" : "✘ FAIL"} ${n}`); if (!ok) fails++; };
const ohne: string[] = [];
for (const plan of BAUPLAENE) {
  const locals = paletteColliderLocals(plan.id);
  if (BAUPLAN_OHNE_KOLLISION.has(plan.typ)) {
    check(`${plan.id} bewusst ohne Kollision`, locals.length === 0);
  } else {
    if (locals.length === 0) ohne.push(plan.id);
    check(`${plan.id} hat Kollision (${locals.length})`, locals.length > 0
      && locals.every((l) => l.topAbove > 0 && (l.kind === "box" ? l.hw > 0 && l.hd > 0 : l.r > 0)));
  }
}
check(`Alle ${BAUPLAENE.length} Bauplaene geprueft, keiner ohne Kollision`, ohne.length === 0);
const wandVorne = paletteColliderLocals("wand:vorne");
check("Wand vorne Tueröffnung frei (2 Segmente, Mitte offen)",
  wandVorne.length === 2 && wandVorne.every((l) => Math.abs(l.lx) - (l.kind === "box" ? l.hw : 0) >= 0.7));
const haus = paletteColliderLocals("haus:fachwerk");
check("Haus Waende statt Vollblock + Tueröffnung", haus.length === 5);
check("Steg Pfosten", paletteColliderLocals("steg:faehre").length === 6);
check("NPC/Gegner Kollision", paletteColliderLocals("npc:dorf").length === 1 && paletteColliderLocals("gegner:monster").length === 1);
check("Dach/Tuer/Fenster Kollision", ["dach:sattel", "dach:flach", "tuer:holz", "fenster:gross"].every((id) => paletteColliderLocals(id).length === 1));
const boot = paletteColliderLocals("schiff:boot")[0]!;
check("Boot kleiner als Segelschiff", boot.kind === "box" && boot.hd < 3.5);
const torHolz = paletteColliderLocals("tor:holz");
check("Holztor Pfosten am Tor", torHolz.length === 2 && torHolz.every((l) => Math.abs(Math.abs(l.lx) - 3.1) < 0.01));
const engine = readFileSync(new URL("../src/game/engine.ts", import.meta.url), "utf8");
check("Engine nutzt paletteColliderLocals", engine.includes("paletteColliderLocals(typ)"));
check("Unter Dach durch (base-Check)", engine.includes("pos.y + 1.7 < c.base"));
const boot2 = readFileSync(new URL("../src/game/editorBoot.ts", import.meta.url), "utf8");
check("Version v1.9.5", boot2.includes("Editor v1.9.5"));
if (fails) { console.error(`${fails} FAIL`); process.exit(1); }
console.log("ALL PASSED");
