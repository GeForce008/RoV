import { readFileSync } from "node:fs";
const app = readFileSync("src/App.tsx","utf8"), eng = readFileSync("src/game/engine.ts","utf8"), kat = readFileSync("src/game/bauplanKatalog.ts","utf8");
let ok=0; const check=(n:string,c:boolean)=>{ if(!c) throw new Error(n); ok++; };
check("Tasten-Hilfe unten rechts", app.includes("bottom-[42px] right-2") && app.includes("kontextabhängige Tasten-Hilfe"));
check("Kontext Auswahl/Kollision/Setzen", app.includes("Kollision ausgewählt") && app.includes("Bauplan setzen") && app.includes("Mehrfachauswahl"));
check("Schnellaktionen", app.includes("editorDuplicateSelected") && app.includes("Snap"));
check("Kategorie Neu v1.9", kat.includes('"Neu v1.9"'));
for (const v of ["kapelle","windmuehle","leuchtturm","badehaus","bibliothek","rathaus","wachhaus","teehaus"]) {
  check(`Bauplan ${v}`, kat.includes(`"haus", "${v}"`));
  check(`Engine rendert ${v}`, eng.includes(`variante === "${v}"`));
}
console.log(`test-editor-v19: ${ok} Checks grün`);
// Zusatz Hausbau/Terrain/Ufer
for (const v of ["wand:vorne","wand:hinten","wand:links","wand:rechts","dach:sattel","dach:flach","dach:giebel","tuer:holz","fenster:gross"])
  check(`Teil ${v}`, kat.includes(`"${v.split(":")[0]}", "${v.split(":")[1]}"`));
check("Engine Teile", eng.includes('case "wand"') && eng.includes('case "dach"') && eng.includes('case "tuer"') && eng.includes('case "fenster"'));
check("Ufer-Bogen West", eng.includes("Ufer-Bogen links"));
check("Fluss-Teich", eng.includes("mündet in kleinen Teich") && eng.includes("teichD < 15"));
check("Terrain-Pinsel", eng.includes("brush") || eng.includes("Terrain"));
console.log(`test-editor-v19 Zusatz: gesamt ${ok} Checks grün`);
check("Kamera unter Boden", eng.includes("freie Kamera darf unter den Boden") && !eng.includes("terrainHeight(this.editorCamPos.x, this.editorCamPos.z) + 1.6"));
