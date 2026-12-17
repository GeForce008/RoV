// v4.8.1 / Editor v1.8.4: Handwerksviertel-Mauern + Festung Sturmwacht.
// Ausführen: bun run test:mauern-festung (in quellcode/)
import { readFileSync } from "node:fs";

let failures = 0;
function check(name: string, ok: boolean) {
  console.log(`${ok ? "✓" : "✗ FEHLER"} ${name}`);
  if (!ok) failures++;
}
const engine = readFileSync(new URL("../src/game/engine.ts", import.meta.url), "utf8");
const state = readFileSync(new URL("../src/game/state.ts", import.meta.url), "utf8");
const sponsors = readFileSync(new URL("../src/game/sponsors.ts", import.meta.url), "utf8");
const editorBoot = readFileSync(new URL("../src/game/editorBoot.ts", import.meta.url), "utf8");

// Viertelmauern: registriert mit stabiler ID, West-Süd/Süd nicht gebaut
for (const id of ["mauer:handwerksviertel-nord", "mauer:handwerksviertel-ost",
  "mauer:handwerksviertel-west-nord"])
  check(`Viertelmauer ${id} registriert`, engine.includes(`"${id}"`));
check("Keine Südmauer Handwerksviertel (76,132)", !engine.includes("wallSeg(76, 132"));
check("Keine Westmauer Süd (40,107)", !engine.includes("wallSeg(40, 107"));
check("wallSeg registriert Typ mauer", engine.includes('this.registerEditable(g, "mauer", editorName'));

// Festung neu bei roh (88,-38), alle Bauwerke stabile IDs
check("Festung Zentrum 88,-38", engine.includes("const cx = 88;") && engine.includes("const cz = -38;"));
for (const id of [
  "mauer:festung-sturmwacht-nord", "mauer:festung-sturmwacht-sued",
  "mauer:festung-sturmwacht-ost", "mauer:festung-sturmwacht-west-nord",
  "mauer:festung-sturmwacht-west-sued", "tor:festung-sturmwacht-westtor",
  "turm:festung-sturmwacht-nw", "turm:festung-sturmwacht-no",
  "turm:festung-sturmwacht-sw", "turm:festung-sturmwacht-so",
  "haus:festung-sturmwacht-bergfried",
  "deko:festung-sturmwacht-banner-nord", "deko:festung-sturmwacht-fackel-sued",
]) check(`Festung ${id}`, engine.includes(id));
check("Festung Grundriss gesperrt", engine.includes("this.registerFootprint(cx, cz, 64, 64, 0)"));

// Abfragen zeigen auf neuen Standort, nicht auf den eingerissenen
check("POI Festung 88,-38", engine.includes('{ id: "festung", name: "Festung Sturmwacht", x: 88, z: -38'));
check("Schrein Festung 62,-38", engine.includes('{ id: "festung", name: "Festung Sturmwacht", x: 62, z: -38 }'));
check("Region Sturmwacht 88,-38", state.includes('{ id: "sturmwacht", name: "Festung Sturmwacht", x: 88, z: -38'));
check("Teleport Festung W(62),W(-38) zweimal",
  (engine.match(/this\.teleportTo\(W\(62\), W\(-38\),/g) ?? []).length === 2);
check("Kein Teleport zum alten Platz", !engine.includes("this.teleportTo(W(62), W(14),"));
check("Hauptmann Brann an neuer Festung", engine.includes('"Festung Sturmwacht", 82, -32,'));
check("Festungswächter an neuer Festung", engine.includes('spawnOld("elite", 96, -28, { name: "Festungswächter"'));

// Versionen getrennt erhöht, kein Editor-Button im Spiel (Marker-Text)
check("Spiel v5.2 (Mauern/Festung v4.8.1 erhalten)", sponsors.includes("Auralis v5.2"));
check("Editor v1.8.5", editorBoot.includes('EDITOR_VERSION = "Editor v1.8.5"'));

if (failures) { console.error(`\n${failures} Test(s) fehlgeschlagen.`); process.exit(1); }
console.log("\n✓ Mauern/Festung-Tests bestanden");
