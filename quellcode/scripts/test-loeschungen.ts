// Stufe 46.1 Lösch-Fix: Headless-Test für stabile IDs + Alt-Match.
// Ausführen: bun run test:loeschungen
// Simuliert Stufe 46: neue Objekte verschieben alte Zähler-IDs,
// Ronnys Löschungen müssen trotzdem das richtige Objekt treffen.
import { readFileSync } from "node:fs";
import { matchEditorChange, matchEditorWeg, stableEditorId } from "../../src/game/editorMatch";

let failures = 0;
function check(name: string, ok: boolean) {
  console.log(`${ok ? "✓" : "✗ FEHLER"} ${name}`);
  if (!ok) failures++;
}

// Stabile ID: gleiche Stelle+Name+Typ = gleiche ID, Reihenfolge egal.
check("Stabile ID deterministisch",
  stableEditorId("deko", "Banner", 117.3, 15.3) === stableEditorId("deko", "Banner", 117.32, 15.28));
check("Stabile ID unterscheidet Position",
  stableEditorId("deko", "Banner", 117.3, 15.3) !== stableEditorId("deko", "Banner", 120, 15.3));
check("Stabile ID unterscheidet Name",
  stableEditorId("deko", "Banner", 117.3, 15.3) !== stableEditorId("deko", "Fackel", 117.3, 15.3));

// Szenario: Editor v1.4 exportierte deko:38 = Banner bei (117.3, 15.3).
// Stufe 46 fügt Basar-Deko ein, deko:38 ist jetzt ein Fass woanders,
// das Banner heißt jetzt deko:51. Löschung muss das Banner treffen.
const kandidaten = [
  { id: "deko:38", typ: "deko", name: "Fass-Cluster", x: -40, z: 170 },
  { id: "deko:51", typ: "deko", name: "Banner", x: 117.3, z: 15.3 },
  { id: "npc:42", typ: "npc", name: "Wache Ilse", x: 214.2, z: 20.4 },
];
const loeschBanner = {
  id: "deko:38", typ: "deko", name: "Banner", aktion: "geloescht",
  alt: { x: 117.3, z: 15.3, rot: -1.57, scale: 1 },
};
const r1 = matchEditorChange(kandidaten, loeschBanner);
check("Verschobene ID: Löschung trifft Banner, nicht Fass",
  r1.treffer?.id === "deko:51" && r1.weg === "alt" && r1.idVerschoben);

// ID stimmt noch (kein Update dazwischen): direkter Treffer.
const r2 = matchEditorChange(kandidaten, {
  id: "npc:42", typ: "npc", name: "Wache Ilse",
  alt: { x: 214.2, z: 20.4 },
});
check("Stimmende ID: direkter Treffer (Wache Ilse)",
  r2.treffer?.id === "npc:42" && r2.weg === "id" && !r2.idVerschoben);

// Objekt existiert nicht mehr: lieber unbekannt als falsches löschen.
const r3 = matchEditorChange(kandidaten, {
  id: "deko:38", typ: "deko", name: "Banner",
  alt: { x: 500, z: 500 },
});
check("Kein Alt-Treffer: nichts wird gelöscht", r3.treffer === null && r3.idVerschoben);

// Anderes Objekt am selben Fleck (neues Basar-Deko) darf nicht sterben.
const r4 = matchEditorChange(
  [{ id: "deko:99", typ: "deko", name: "Basarstand", x: 117.3, z: 15.3 }],
  loeschBanner,
);
check("Anderer Name am selben Fleck bleibt stehen", r4.treffer === null);

// Zwei identische Löschungen an gleicher Stelle (echter Fall deko:553/554
// bei 159.8/23.8): müssen zwei verschiedene Objekte treffen.
const zwillinge = [
  { id: "deko:600", typ: "deko", name: "Deko-Objekt", x: 159.8, z: 23.8 },
  { id: "deko:601", typ: "deko", name: "Deko-Objekt", x: 159.8, z: 23.8 },
];
const vergeben = new Set<string>();
const z1 = matchEditorChange(zwillinge,
  { id: "deko:553", typ: "deko", name: "Deko-Objekt", alt: { x: 159.8, z: 23.8 } }, vergeben);
if (z1.treffer) vergeben.add(z1.treffer.id);
const z2 = matchEditorChange(zwillinge,
  { id: "deko:554", typ: "deko", name: "Deko-Objekt", alt: { x: 159.8, z: 23.8 } }, vergeben);
check("Zwillings-Löschungen treffen zwei Objekte",
  !!z1.treffer && !!z2.treffer && z1.treffer.id !== z2.treffer.id);

// Weg-Match per Punkten statt verschobener ID.
const wege = [
  { id: "weg:2", typ: "weg", name: "Pflasterstraße", x: 0, z: 0, punkte: [{ x: 300, z: 300 }, { x: 310, z: 300 }] },
  { id: "weg:9", typ: "weg", name: "Pflasterstraße", x: 0, z: 0, punkte: [{ x: 47.6, z: 127.07 }, { x: 55, z: 127 }] },
];
const rw = matchEditorWeg(wege, {
  id: "weg:2", name: "Pflasterstraße",
  punkte: [{ x: 47.6, z: 127.07 }, { x: 55, z: 127 }],
});
check("Weg-Löschung trifft per Punkten den richtigen Weg",
  rw.treffer?.id === "weg:9" && rw.idVerschoben);

// Echte welt-overrides.json: jede Löschung trägt Alt-Position+Name+Typ,
// damit der Alt-Match überhaupt arbeiten kann.
try {
  const ov = JSON.parse(readFileSync(new URL("../../welt-overrides.json", import.meta.url), "utf8"));
  const geloescht = (ov.aenderungen ?? []).filter((c: { aktion: string }) => c.aktion === "geloescht");
  check(`Overrides: ${geloescht.length} Löschungen, alle mit Alt-Position/Name/Typ`,
    geloescht.length >= 500
    && geloescht.every((c: { alt?: unknown; name?: unknown; typ?: unknown }) =>
      !!c.alt && !!c.name && !!c.typ));
} catch (e) {
  check(`Overrides lesbar (${(e as Error).message})`, false);
}

if (failures > 0) {
  console.error(`\n${failures} Test(s) fehlgeschlagen.`);
  process.exit(1);
}
console.log("\nAlle Lösch-Fix-Tests bestanden.");
