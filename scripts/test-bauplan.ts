// Editor v1.3: Bauplan-Katalog-Tests (IDs, Kategorien, Varianten-Parsing).
import { BAUPLAENE, BAUPLAN_KATEGORIEN, bauplanById, bauplanFuerPaletteTyp, parsePaletteTyp } from "../src/game/bauplanKatalog";

let fehler = 0;
const check = (name: string, ok: boolean) => {
  if (!ok) { fehler++; console.error("FEHLER:", name); }
};

const ids = new Set(BAUPLAENE.map((p) => p.id));
check("IDs eindeutig", ids.size === BAUPLAENE.length);
check("mindestens 35 Baupläne", BAUPLAENE.length >= 35);
for (const kat of BAUPLAN_KATEGORIEN)
  check(`Kategorie ${kat} hat Baupläne`, BAUPLAENE.some((p) => p.kategorie === kat));
check("mindestens 8 Häuser", BAUPLAENE.filter((p) => p.typ === "haus").length >= 8);
check("Fischerhaus vorhanden", !!bauplanById("haus:fischer"));
check("Bäume/Felsen Varianten", BAUPLAENE.filter((p) => p.typ === "baum").length >= 5
  && BAUPLAENE.filter((p) => p.typ === "felsen").length >= 4);
for (const plan of BAUPLAENE) {
  check(`${plan.id} Name/Größe`, !!plan.name && !!plan.groesse && !!plan.beschreibung);
  check(`${plan.id} ID-Format`, plan.id === `${plan.typ}:${plan.variante}`);
  const parsed = parsePaletteTyp(plan.id);
  check(`${plan.id} Parse`, parsed.typ === plan.typ && parsed.variante === plan.variante);
  check(`${plan.id} Lookup`, bauplanFuerPaletteTyp(plan.id)?.id === plan.id);
}
// Alte paletteTyp-Werte ohne Variante bleiben gültig (Alt-Exporte).
check("Alt 'haus' -> Standardhaus", bauplanFuerPaletteTyp("haus")?.typ === "haus");
check("Alt 'baum' -> Standardbaum", bauplanFuerPaletteTyp("baum")?.typ === "baum");
check("Unbekannt -> undefined", bauplanFuerPaletteTyp("gibtsnicht") === undefined);

if (fehler > 0) { console.error(`${fehler} Bauplan-Test(s) fehlgeschlagen`); process.exit(1); }
console.log(`Bauplan-Tests bestanden (${BAUPLAENE.length} Baupläne, ${BAUPLAN_KATEGORIEN.length} Kategorien)`);
