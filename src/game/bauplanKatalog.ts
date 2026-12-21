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
  "Stationen", "Natur", "Figuren", "Schiffe", "Wege & Kollision", "Hausbau Teile", "Stufe 44", "Stufe 47", "Neu v1.9",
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
  // Schiffe (Stufe 46.2: von der Map entfernt, nur noch hier platzierbar)
  b("schiff", "segelschiff", "Segelschiff", "Schiffe", 4.2, 13, 12.5, "Zweimaster mit A-Segeln, Kabine, Ladung – aufs Wasser oder an Land setzen."),
  b("schiff", "piratenschiff", "Piratenschiff", "Schiffe", 4.6, 14, 13.5, "Dreimaster, dunkle Segel – wie früher in Sturmhafen."),
  b("schiff", "faehrschiff", "Fährschiff", "Schiffe", 4.2, 13, 12.5, "Zweimaster mit grünen Segeln – an Fährsteg setzen."),
  b("schiff", "boot", "Segelboot", "Schiffe", 2.2, 6.5, 5.5, "Kleines Einmast-Boot für Seen und Ufer."),
  // Wege & Kollision
  b("weg", "pfad", "Weg", "Wege & Kollision", 0, 0, 0, "Wegpunkte klicken, Enter = fertig."),
  b("kollider-box", "box", "Box-Collider", "Wege & Kollision", 2, 2, 3, "Eigenständige Kollision (Box)."),
  b("kollider-zylinder", "zylinder", "Zylinder-Collider", "Wege & Kollision", 2, 2, 3, "Eigenständige Kollision (Zylinder)."),

  // Stufe 44 (Rainers große Stufe): neue Gebäude/Objekte/Figuren im Editor.
  // Im Quellcode-Stand ist Stufe 44 noch nicht vollständig gemergt
  // (live nur index.html) – diese Baupläne machen die neuen Sachen im
  // Editor setzbar/editierbar, mit fester Kollision und Vorschau.
  b("station", "basar", "Basarstand", "Stufe 44", 4.2, 2.6, 3.6, "Bunter Basarstand wie im neuen Basar (8 NPC-Stände)."),
  b("haus", "auktion", "Auktionshaus", "Stufe 44", 13, 9.5, 10.5, "Großes Auktionshaus mit Schild, Säulen und Laternen."),
  b("haus", "gildenhalle", "Gildenhalle (groß)", "Stufe 44", 18, 13, 12, "Große Gildenhalle ohne freistehende Tür, Banner und Schild."),
  b("steg", "faehre", "Fährsteg", "Stufe 44", 3.2, 12, 2.6, "Holzsteg ins Wasser mit Pfosten, Laterne und Schild – Kapitän daneben setzen."),
  b("npc", "kapitaen", "Kapitän (Fähre)", "Stufe 44", 0.8, 0.8, 2.2, "Kapitän-Figur für Fährstege."),
  b("npc", "wirtin", "Wirtin (Gasthaus)", "Stufe 44", 0.8, 0.8, 2.2, "Wirtin-Figur für Gasthaus-Respawn."),
  b("npc", "basarhaendler", "Basar-Händler", "Stufe 44", 0.8, 0.8, 2.2, "Händler-Figur für Basarstände."),
  b("deko", "reitring", "Reitrennen-Ring", "Stufe 44", 5, 0.6, 5, "Goldener Ring für die Reitrennen-Instanz."),
  b("deko", "schildtafel", "Schildtafel (gerade)", "Stufe 44", 2.2, 0.4, 2.8, "Gerade Holztafel, vollständig lesbar – neue Schilder Stufe 44."),
  b("deko", "brunnen-wasser", "Brunnen mit Wasser", "Stufe 44", 3.4, 3.4, 3, "Brunnen mit Deko-Wasserfläche."),

  // Stufe 47 (Editor v1.8 auf Spielstand v4.7): Dienstgebäude + NPCs
  b("haus", "barbier", "Barbierhaus", "Stufe 47", 11, 8.5, 9, "Barbierhaus wie in Grauwacht (Lotta) – Schild, Laternen, lila Dach."),
  b("haus", "lager", "Lagerhaus", "Stufe 47", 12, 9, 9.5, "Lagerhaus Markt & Lager wie in Grauwacht (Greta)."),
  b("haus", "stall", "Stall", "Stufe 47", 13, 10, 9.5, "Stall Reittiere & Rennen wie in Grauwacht (Frieda)."),
  b("haus", "jaeger", "Jägerhaus", "Stufe 47", 11, 8.5, 9, "Jägerhaus Begleiter & Haustiere wie in Grauwacht (Wulfhart)."),
  b("npc", "barbierin", "Barbierin (Lotta)", "Stufe 47", 0.8, 0.8, 2.2, "Dienst-NPC Figur Barbierhaus."),
  b("npc", "stallmeisterin", "Stallmeisterin (Frieda)", "Stufe 47", 0.8, 0.8, 2.2, "Dienst-NPC Figur Stall."),
  b("npc", "jaeger", "Jäger (Wulfhart)", "Stufe 47", 0.8, 0.8, 2.2, "Dienst-NPC Figur Jägerhaus."),
  b("npc", "lagerverwalterin", "Lagerverwalterin (Greta)", "Stufe 47", 0.8, 0.8, 2.2, "Dienst-NPC Figur Lagerhaus."),
  // Editor v1.9: neue Gebäude, noch nicht in der Live-Welt verbaut –
  // im Editor setzen, Veröffentlichen bringt sie in den Live-Build
  // (Engine rendert dieselben Varianten im Spiel).
  b("haus", "kapelle", "Kapelle", "Neu v1.9", 9, 12, 13, "Steinkapelle mit Glockenturm, Spitzbogen-Fenstern und Laternen."),
  b("haus", "windmuehle", "Windmühle", "Neu v1.9", 8, 8, 14, "Windmühle mit vier Flügeln, Stein-Sockel und Holzgalerie."),
  b("haus", "leuchtturm", "Leuchtturm", "Neu v1.9", 6, 6, 16, "Rot-weißer Leuchtturm mit Leuchtfeuer – für Häfen und Küsten."),
  b("haus", "badehaus", "Badehaus", "Neu v1.9", 12, 9, 9, "Badehaus mit Ziegeldach, Säulen-Vorbau und Dampf-Schornstein."),
  b("haus", "bibliothek", "Bibliothek", "Neu v1.9", 12, 9, 10, "Bibliothek mit Säulen, großen Fenstern und Schild."),
  b("haus", "rathaus", "Rathaus", "Neu v1.9", 14, 10, 12, "Rathaus mit Uhrturm, Balkon und Bannern."),
  b("haus", "wachhaus", "Wachhaus", "Neu v1.9", 10, 8, 9, "Wachhaus mit Zinnen, Schild und Laternen."),
  b("haus", "teehaus", "Teehaus", "Neu v1.9", 9, 8, 8, "Teehaus mit grünem Dach, Balkon und Blumen."),
  // Editor v1.9 Hausbau: Häuser selbst aus Einzelteilen bauen.
  b("wand", "vorne", "Wand vorne (mit Türöffnung)", "Hausbau Teile", 6, 0.35, 3.2, "Vorderwand Fachwerk mit Türöffnung – drehen für alle Seiten."),
  b("wand", "hinten", "Wand hinten", "Hausbau Teile", 6, 0.35, 3.2, "Rückwand Fachwerk geschlossen."),
  b("wand", "links", "Wand links (Fenster)", "Hausbau Teile", 6, 0.35, 3.2, "Seitenwand links mit zwei Fenstern."),
  b("wand", "rechts", "Wand rechts (Fenster)", "Hausbau Teile", 6, 0.35, 3.2, "Seitenwand rechts mit zwei Fenstern."),
  b("wand", "stein", "Wand Stein", "Hausbau Teile", 6, 0.4, 3.2, "Steinwand für Keller/Erdgeschoss."),
  b("wand", "ziegel", "Wand Ziegel", "Hausbau Teile", 6, 0.35, 3.2, "Ziegelwand."),
  b("dach", "sattel", "Dach Sattel", "Hausbau Teile", 6.8, 6.8, 2.6, "Satteldach Ziegel – auf Wände setzen, Höhe anpassen."),
  b("dach", "flach", "Dach flach / Boden", "Hausbau Teile", 6.4, 6.4, 0.35, "Flachdach oder Zwischendecke/Bodenplatte Holz."),
  b("dach", "giebel", "Giebelwand", "Hausbau Teile", 6, 0.35, 2.4, "Dreieck-Giebel fürs Dachende."),
  b("tuer", "holz", "Tür Holz", "Hausbau Teile", 1.3, 0.18, 2.4, "Holztür mit Rahmen und Knauf – in Wandöffnung setzen."),
  b("tuer", "bogen", "Tür Bogen", "Hausbau Teile", 1.5, 0.2, 2.7, "Bogentür Stein/Holz."),
  b("fenster", "gross", "Fenster groß", "Hausbau Teile", 1.2, 0.16, 1.5, "Fenster mit Läden und Blumenkasten."),
  b("fenster", "klein", "Fenster klein", "Hausbau Teile", 0.8, 0.16, 0.9, "Kleines Fenster."),
  b("fenster", "bogen", "Fenster Bogen", "Hausbau Teile", 1.1, 0.16, 1.8, "Bogenfenster wie Kapelle."),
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
