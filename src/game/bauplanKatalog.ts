// Editor v1.3: Bauplan-Katalog. Jede Variante ist ein echtes Modell
// (kein Platzhalter). Die ID "typ:variante" wird als paletteTyp im
// Export/Overrides gespeichert, damit das Spiel exakt dasselbe Modell
// darstellt. Alte paletteTyp-Werte ohne ":" bleiben gültig (Standard-
// variante des Typs).
export interface Bauplan {
  id: string; // "haus:fachwerk"
  typ: string;
  variante: string;
  name: string;
  kategorie: string;
  groesse: string;
  beschreibung: string;
  /** Grundfläche für Ghost-Prüfung + Standard-Kollision (Meter). */
  breite: number;
  tiefe: number;
  hoehe: number;
}

export const BAUPLAN_KATEGORIEN = [
  "Häuser", "Bäume", "Felsen", "Mauern & Tore", "Deko",
  "Stationen", "Natur", "Figuren", "Wege & Kollision",
] as const;

const b = (
  typ: string, variante: string, name: string, kategorie: string,
  breite: number, tiefe: number, hoehe: number, beschreibung: string,
): Bauplan => ({
  id: `${typ}:${variante}`, typ, variante, name, kategorie,
  groesse: `${breite} × ${tiefe} m · ${hoehe} m hoch`,
  beschreibung, breite, tiefe, hoehe,
});

export const BAUPLAENE: Bauplan[] = [
  // Häuser – wie die Dorfhäuser (Fachwerk/Putz/Stein, Balkon, Blumen)
  b("haus", "fachwerk", "Fachwerkhaus", "Häuser", 9, 7.5, 8.5, "Zweistöckig, Fachwerk, Balkon, Blumenkästen – wie in Grauwacht."),
  b("haus", "fischer", "Fischerhaus", "Häuser", 8, 7, 7.5, "Helles Putzhaus mit Schieferdach und Netz-Deko – Stil Haus von Fischerin Lina."),
  b("haus", "stein", "Steinhaus", "Häuser", 8.5, 7, 8, "Massives Steinhaus mit rotem Ziegeldach und Kamin."),
  b("haus", "huette", "Holzhütte", "Häuser", 6, 5, 5, "Kleine Holzbohlen-Hütte mit Pultdach."),
  b("haus", "villa", "Großes Wohnhaus", "Häuser", 12, 9, 10, "Großes zweistöckiges Wohnhaus mit Gauben und Balkon."),
  b("haus", "ziegel", "Ziegelhaus", "Häuser", 8, 6.5, 7.5, "Rotes Ziegelhaus mit grünen Fensterläden."),
  b("haus", "putz-rose", "Putzhaus Rosé", "Häuser", 7.5, 6.5, 7, "Rosé verputzt, dunkles Dach, Blumen vor den Fenstern."),
  b("haus", "gasthaus", "Gasthaus", "Häuser", 11, 8.5, 9.5, "Großes Gasthaus mit Schild, Laternen und Sitzbänken."),
  // Bäume
  b("baum", "eiche", "Eiche", "Bäume", 4, 4, 7, "Große Eiche mit dichter Krone."),
  b("baum", "tanne", "Tanne", "Bäume", 3.5, 3.5, 9, "Hohe Tanne, dunkelgrün."),
  b("baum", "birke", "Birke", "Bäume", 3, 3, 7.5, "Birke mit hellem Stamm."),
  b("baum", "palme", "Palme", "Bäume", 4, 4, 7, "Palme für Strand und Süden."),
  b("baum", "apfel", "Apfelbaum", "Bäume", 3.5, 3.5, 5, "Obstbaum mit roten Äpfeln."),
  b("baum", "tot", "Toter Baum", "Bäume", 3, 3, 6, "Kahler, knorriger Baum für Moor und Ruinen."),
  // Felsen
  b("felsen", "gross", "Großer Felsen", "Felsen", 3.5, 3, 2.5, "Massiver Felsbrocken."),
  b("felsen", "gruppe", "Felsgruppe", "Felsen", 5, 4, 2.5, "Mehrere Felsen zusammen."),
  b("felsen", "spitz", "Felsnadel", "Felsen", 2.5, 2.5, 5, "Spitzer Fels wie eine Nadel."),
  b("felsen", "kristall", "Kristallfelsen", "Felsen", 3, 3, 3.5, "Felsen mit leuchtenden Kristallen."),
  // Mauern & Tore
  b("mauer", "stein", "Steinmauer", "Mauern & Tore", 3.6, 1.5, 5.6, "Burgmauer-Segment mit Zinnen."),
  b("mauer", "ziegel", "Ziegelmauer", "Mauern & Tore", 3.6, 1.2, 4, "Niedrigere Ziegelmauer."),
  b("palisade", "holz", "Palisade", "Mauern & Tore", 3.6, 0.6, 4.4, "Holzpalisade mit Spitzen."),
  b("tor", "burg", "Burgtor", "Mauern & Tore", 13, 4.5, 10, "Zwei Türme, Durchgang frei."),
  b("tor", "holz", "Holztor", "Mauern & Tore", 7, 1, 5, "Einfaches Holztor mit Querbalken."),
  b("turm", "wach", "Wachturm", "Mauern & Tore", 4.5, 4.5, 10, "Runder Wachturm mit Spitzdach."),
  // Deko
  b("deko", "fass-kiste", "Fass & Kiste", "Deko", 1.8, 1.2, 1.1, "Fass neben Holzkiste."),
  b("deko", "laterne", "Straßenlaterne", "Deko", 0.6, 0.6, 3.4, "Laterne mit warmem Licht."),
  b("deko", "bank", "Bank", "Deko", 2, 0.8, 1, "Holzbank zum Sitzen."),
  b("deko", "brunnen", "Brunnen", "Deko", 3, 3, 2.8, "Steinbrunnen mit Dach und Eimer."),
  b("deko", "karren", "Handkarren", "Deko", 2.4, 1.4, 1.4, "Karren mit Fässern."),
  b("deko", "zaun", "Holzzaun", "Deko", 3.6, 0.3, 1.2, "Niedriger Holzzaun."),
  b("deko", "schild", "Wegweiser", "Deko", 0.8, 0.8, 2.6, "Wegweiser mit Holzschildern."),
  b("deko", "blumen", "Blumenbeet", "Deko", 2.5, 1.5, 0.6, "Beet mit bunten Blumen."),
  // Stationen
  b("station", "schmiede", "Schmiede-Station", "Stationen", 3, 1.8, 3.2, "Amboss, Werkbank, Dach."),
  b("station", "alchemie", "Alchemie-Tisch", "Stationen", 3, 1.8, 3.2, "Tisch mit Flaschen und Kessel."),
  b("station", "marktstand", "Marktstand", "Stationen", 3.4, 2, 3.2, "Stand mit Stoffdach und Waren."),
  b("schrein", "kristall", "Kristallschrein", "Stationen", 2.2, 2.2, 4.6, "Schrein mit leuchtendem Kristall."),
  // Natur
  b("berg", "gipfel", "Berg", "Natur", 28, 28, 16, "Großer Berg mit Schneekappe."),
  b("teich", "rund", "Teich", "Natur", 15, 15, 0.5, "Runder Teich, Gelände wird abgesenkt."),
  // Figuren
  b("npc", "dorf", "NPC", "Figuren", 0.8, 0.8, 2.2, "Dorfbewohner-Figur."),
  b("gegner", "monster", "Gegner", "Figuren", 0.9, 0.9, 2.4, "Monster-Figur mit Hörnern."),
  // Wege & Kollision
  b("weg", "pfad", "Weg", "Wege & Kollision", 0, 0, 0, "Wegpunkte klicken, Enter = fertig."),
  b("kollider-box", "box", "Box-Collider", "Wege & Kollision", 2, 2, 3, "Eigenständige Kollision (Box)."),
  b("kollider-zylinder", "zylinder", "Zylinder-Collider", "Wege & Kollision", 2, 2, 3, "Eigenständige Kollision (Zylinder)."),
];

export function bauplanById(id: string): Bauplan | undefined {
  return BAUPLAENE.find((p) => p.id === id);
}

/** "haus:fachwerk" -> {typ, variante}; "haus" -> Standardvariante. */
export function parsePaletteTyp(paletteTyp: string): { typ: string; variante: string } {
  const [typ, variante] = paletteTyp.split(":");
  if (variante) return { typ: typ!, variante };
  const standard = BAUPLAENE.find((p) => p.typ === typ);
  return { typ: typ!, variante: standard?.variante ?? "standard" };
}

export function bauplanFuerPaletteTyp(paletteTyp: string): Bauplan | undefined {
  const { typ, variante } = parsePaletteTyp(paletteTyp);
  return bauplanById(`${typ}:${variante}`) ?? BAUPLAENE.find((p) => p.typ === typ);
}
