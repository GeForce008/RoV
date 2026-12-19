import { GEFORCE008_LOGO_DATA_URI } from "./geforce008Logo";

// ─────────────────────────────────────────────────────────────────────────────
// Zentrale Sponsoren-Konfiguration von Auralis.
//
// So kommen später echte Sponsoren ins Spiel:
// 1. Logo-Datei nach client/src/assets/ legen und hier importieren,
//    z. B.  import firmenLogo from "../assets/firmen-logo.png";
// 2. Beim gewünschten Platz `logoUrl: firmenLogo` und `linkUrl: "https://…"`
//    eintragen und headline/subline durch den echten Werbetext ersetzen.
// 3. Für den Kontakt-Button unten SPONSOR_CONTACT_EMAIL eintragen.
//
// Alle Plätze erscheinen automatisch auf dem Partner-Bildschirm nach dem
// Start, rotierend im Sponsorenfenster des Hauptmenüs und im Menübereich
// unter „Hilfe & Einstellungen“. Solange logoUrl null ist, wird ein
// Platzhalter („Hier könnte Ihr Logo stehen“) gezeigt – es werden keine
// Firmen erfunden.
// ─────────────────────────────────────────────────────────────────────────────

export interface SponsorSlot {
  id: string;
  /** Kategorie des Platzes, z. B. Hauptsponsor, Partner, Unterstützer. */
  tier: string;
  /** Werbe-Überschrift bzw. Firmenname, sobald ein Sponsor feststeht. */
  headline: string;
  /** Kurzer Werbetext unter der Überschrift. */
  subline: string;
  /** Logo-Bild (importierte Datei aus client/src/assets) oder null = Platzhalter. */
  logoUrl: string | null;
  /** Ziel-Link der Werbung oder null = kein Link. */
  linkUrl: string | null;
  /** Zweiter Link (z. B. GitHub) mit Beschriftung, optional. */
  secondLinkUrl?: string | null;
  secondLinkLabel?: string;
  /** Akzentfarbe des Platzes (Hex). */
  accent: string;
}

export const DEVELOPERS_LABEL = "boses & GeForce008";
export const PRODUCTION_LABEL = "Produktion von boses & GeForce008";
// Spiel-Version (getrennt von der Editor-Version EDITOR_VERSION in
// editorBoot.ts, aktuell Editor v1.1 – der Editor aktualisiert sich
// unabhängig über die live geladene editor.html).
export const GAME_VERSION = "Auralis v6.1.1 – Stufe 61";

/** Kontakt für Sponsoring-Anfragen. null = Platzhalter-Text wird gezeigt. */
export const SPONSOR_CONTACT_EMAIL: string | null = null;

export const SPONSOR_SLOTS = [
  {
    // Erster echter Sponsor von Auralis (Gold-Paket): GeForce008 (Ronny).
    // Logo vom Nutzer bereitgestellt, Slogan austauschbar.
    id: "hauptsponsor",
    tier: "Hauptsponsor · Gold-Paket",
    headline: "GeForce008",
    subline: "GeForce008 unterstützt Auralis – Ronny auf YouTube: @G3Force008",
    logoUrl: GEFORCE008_LOGO_DATA_URI, // fest eingebettet, lädt überall
    linkUrl: "https://www.youtube.com/@G3Force008",
    secondLinkUrl: "https://github.com/GeForce008/RoV/",
    secondLinkLabel: "Auralis auf GitHub",
    accent: "#c9a24b",
  },
  {
    id: "partner-1",
    tier: "Offizieller Partner",
    headline: "Ihre Marke in Auralis",
    subline: "Sichtbar für jeden Spieler – direkt nach dem Start und im Hauptmenü.",
    logoUrl: null,
    linkUrl: null,
    accent: "#81c784",
  },
  {
    id: "partner-2",
    tier: "Offizieller Partner",
    headline: "Partner der nächsten Stufe",
    subline: "Begleiten Sie den Ausbau von Auralis zur nächsten Ausbaustufe.",
    logoUrl: null,
    linkUrl: null,
    accent: "#64b5f6",
  },
  {
    id: "unterstuetzer-1",
    tier: "Unterstützer",
    headline: "Freier Sponsorenplatz",
    subline: "Ihr Logo auf der Partner-Seite und rotierend im Sponsorenfenster.",
    logoUrl: null,
    linkUrl: null,
    accent: "#ba68c8",
  },
  {
    id: "unterstuetzer-2",
    tier: "Unterstützer",
    headline: "Freier Sponsorenplatz",
    subline: "Werden Sie Teil der Welt von Auralis – Produktion von boses & GeForce008.",
    logoUrl: null,
    linkUrl: null,
    accent: "#ffb74d",
  },
  {
    id: "unterstuetzer-3",
    tier: "Unterstützer",
    headline: "Freier Sponsorenplatz",
    subline: "Platz für Ihr Logo, Ihren Slogan und Ihren Link.",
    logoUrl: null,
    linkUrl: null,
    accent: "#4db6ac",
  },
] as const satisfies readonly SponsorSlot[];

/**
 * Stufe 7: Sponsoren-Mappe – Pakete für Firmen. Preise sind bewusst
 * Platzhalter („auf Anfrage“), bis echte Konditionen feststehen.
 */
export interface SponsorPackage {
  id: string;
  name: string;
  accent: string;
  priceNote: string;
  perks: string[];
}
export const SPONSOR_PACKAGES: SponsorPackage[] = [
  {
    id: "bronze",
    name: "Bronze – Unterstützer",
    accent: "#cd7f32",
    priceNote: "Preis auf Anfrage",
    perks: [
      "Logo auf der Partner-Seite nach dem Startbildschirm",
      "Rotierender Platz im Sponsorenfenster des Hauptmenüs",
      "Nennung in den Credits als Unterstützer",
    ],
  },
  {
    id: "silber",
    name: "Silber – Offizieller Partner",
    accent: "#c0c8d0",
    priceNote: "Preis auf Anfrage",
    perks: [
      "Alles aus Bronze",
      "Größerer Logo-Platz mit Werbetext und Link zur eigenen Seite",
      "Nennung im Hilfe- & Einstellungsmenü",
      "Logo auf der Sponsoren-Mappe und in Update-Ankündigungen",
    ],
  },
  {
    id: "gold",
    name: "Gold – Hauptsponsor",
    accent: "#c9a24b",
    priceNote: "Preis auf Anfrage · nur 1 Platz",
    perks: [
      "Alles aus Silber",
      "Der große Hauptsponsor-Platz: Startbildschirm, Partner-Seite und Hauptmenü",
      "„Präsentiert von …“ auf dem Ladebildschirm",
      "Eigenes Banner im Spiel (z. B. am Markt von Grauwacht) – dezent, nie im Kampf",
      "Erste Wahl bei neuen Werbeflächen jeder Ausbaustufe",
    ],
  },
];

/** Tipps, die auf dem Ladebildschirm beim Spielstart gezeigt werden. */
export const LOADING_TIPS = [
  "Tipp Stufe 61: Getrennte Fraktions-Maps! Kein Schwimmen, kein Schiff zwischen den Fraktionen – nur Zug durch die neutrale Tiefenstadt (Mondzug 60 Gold zum Mondbahnhof Noctara).",
  "Tipp Stufe 61: Fremde Fraktion in einer Siedlung? Die Wachen warnen dich und greifen nach 8 Sekunden an – in den Mondlanden wie in Grauwacht, Auralia und Salzhafen.",
  "Tipp Stufe 61: Fraktion 2 hat jetzt Kristalldorf, Silberhain und 3 eigene Dungeons: Schattenkatakomben, Kristallminen und Archiv der Leere.",
  "Tipp: Gegner blinken vor ihrem Angriff kurz auf – weiche mit der Leertaste aus oder blocke mit F.",
  "Tipp: Mit X wechselst du blitzschnell zwischen deinen zwei Waffen, z. B. Muskete auf Distanz und Donnerbüchse im Nahkampf.",
  "Tipp: In der Frostmark im Norden schneit es – dort warten Frostwölfe und Frostkristalle auf dich.",
  "Tipp: Sprich NPCs mit E an. Questgeber, Händler und Wachen haben dir einiges zu erzählen.",
  "Tipp: Dein eigenes Haus ist von innen viel größer als von außen – öffne die Tür mit E und tritt ein.",
  "Tipp: Jede der 14 Waffen hat zwei Skilltrees. Im Waffen-Menü (P) verteilst du deine Punkte neu.",
  "Tipp: Entdeckte Schreine erlauben Schnellreise für 10 Gold – aktiviere sie mit E.",
  "Tipp: Die Minimap zoomst du mit + und − oder dem Mausrad direkt über der Karte.",
  "Tipp: Im Dungeonfinder (L) startest du 6 Expeditionen – Normal, Schwer oder Mutiert, mit simulierter Gruppe.",
  "Tipp: Rote Kreise sind Boss-Warnzonen. Rauslaufen oder mit Leertaste ausweichen!",
  "Tipp: Wirkt ein Boss einen Zauber, brich ihn mit 3 Treffern ab, bevor er fertig wird.",
  "Tipp: Weltbosse leben in Frostmark, Nebelmoor, Sandmeer und nördlich von Grauwacht.",
  "Tipp: Nordöstlich des Sandmeers glühen die Aschenlande mit Vulkan und Lavaflüssen – Pyrothar wartet dort. Die Lava brennt, also nicht reinlaufen!",
  "Tipp: Westlich von Salzhafen liegt Rebenhain im Hügelland – Weinberge, Honig und der beste Wein von Auralis.",
  "Tipp: Schatzkarten fallen von Elitegegnern und Bossen. Das Rätsel steht im Questlog unter Schätze.",
  "Tipp: Bei Regen beißen Fische schneller und Kräuter geben mehr Ertrag. Im Herbst lohnt sich die Ernte besonders.",
  "Tipp: Acht Ausrüstungs-Sets geben Boni ab 2 und 4 Teilen – fehlende Teile stellst du im Endgame-Menü (N) gezielt her.",
  "Tipp: Beim Angeln zählt Timing – drücke E genau beim Biss, dann beißen Karpfen und sogar der legendäre Goldkarpfen.",
  "Tipp: Silbererz glitzert silbern in den Eisenzähnen, Hartholz wächst an alten Eichen, Mondblumen im Nebelmoor.",
  "Tipp: An der passenden Handwerksstation in Grauwacht gibt es +35 % Berufs-XP und bessere Ausrüstungs-Qualität.",
  "Tipp: Mit Verkaufsaufträgen an der Handelsstation verkaufst du automatisch zum Wunschpreis, sobald der Kurs stimmt.",
  "Tipp: Vier Häuser in Grauwacht – richte deins mit Möbeln und Trophäen ein. Trophäen geben +3 % Berufs-XP.",
  "Tipp: Die Hauptgeschichte „Die Stimme der Leere“ startest du im Questlog (J) – der violette Wegpunkt zeigt dein Ziel.",
  "Tipp: Fraktionsquests geben Marken, Ruf und Einfluss. Hält deine Fraktion eine Region, gibt es dort +10 % XP und Tribut.",
  "Tipp: Umbral-Splitter aus Expeditionen und Weltbossen werten deine Ausrüstung im Endgame-Fenster (N) auf.",
  "Tipp: Mutierte Expeditionen haben jede Woche einen anderen Modifikator – und die beste Beute.",
  "Tipp: Gründe deine eigene Gilde mit Wappen und Farbe oder tritt einer simulierten Gilde bei.",
  "Tipp: Westlich von Grauwacht liegt die Hafenstadt Salzhafen mit Schiffen, Markt, Gasthaus und Stall.",
  "Tipp: In den Ställen von Grauwacht, Salzhafen und Yumara kaufst du Reittiere – vom Pferd bis zum Dschungelpanther. Auf- und absteigen mit Taste T, Galopp mit Shift.",
  "Tipp: Dynamische Welt-Events werden angekündigt: Außenposten verteidigen, Karawanen retten, Invasionen abwehren – mit Belohnung.",
  "Tipp: NPCs haben Tagesabläufe: Wachen patrouillieren, Händler stehen am Markt, nachts kehren Bewohner heim.",
  "Tipp: In Hilfe & Einstellungen stellst du Grafikqualität, Musik- und Sound-Lautstärke und Mausempfindlichkeit ein.",
  "Tipp: Der Raid „Thron der Leere“ (Expeditionen-Menü, Taste L) ist für 10 Spieler – deine Raidgruppe ist simuliert, die Bosse sind es nicht.",
  "Tipp: Im Online-Menü (Taste O) findest du Gruppenfinder, Freundesliste, Gildenbrowser und die Server-Übersicht – Vorbereitung aufs echte Multiplayer.",
  "Tipp: Einmal pro Woche gibt es für den Raid-Abschluss eine große Wochenbelohnung mit legendärer Beutechance.",
  "Tipp: Du kannst jetzt schwimmen und tauchen – einfach ins tiefe Wasser laufen, V taucht ab, Leertaste taucht auf.",
  "Tipp: Angeln hat ein Levelsystem bis 200 (Taste Y): Köder, Rekorde und seltene Fische wie Mondfisch und Goldkarpfen.",
  "Tipp: Neu in Stufe 10: Pirateninsel Sturmhafen – Schiff ab Salzhafen, Kapitänin Sable und der Krakenkapitän warten!",
  "Tipp: Der zweite Raid „Sturmthron von Veyra“ wartet bei Sturmblick – drei Bosse, Sturmsiegel-Mechanik, eigene Wochenbelohnung.",
  "Tipp: Deine Gildenhalle steht in Grauwacht: Bank, Trophäenwand, Versammlungstisch und wöchentliche Gilden-Events.",
  "Tipp: Neu in Stufe 11: Deutsche Sprachausgabe – NPC-Dialoge werden vorgelesen. Stimme, Lautstärke und Tempo stellst du in Hilfe & Einstellungen ein.",
  "Tipp: Neu in Stufe 11: Dschungelinsel Yumara im Südostmeer – Schiff ab Salzhafen (60 Gold), Tempelstadt, Sonnentempel und der Sonnenjaguar warten!",
  "Tipp: Pflege dein Reittier im Reittiere-Menü (U): Füttern und Bürsten geben bis zu +9 % Tempo – und bei Reitrennen zählt jede Sekunde.",
  "Tipp: Berufs-Meisterquests im Questlog (J) → Aufträge: Meisterprüfung ab Berufslevel 5, mit Titel und Ausrüstung als Belohnung.",
  "Tipp: Welt-Events sind jetzt vielfältiger: Karawanen-Eskorte, Festungs-Invasion, Angel-Turnier, Handwerks-Fest und Saison-Events.",
  "Tipp: Berufs-Meisterschaften bei Level 10/25/50 geben Titel – Sammlungen für Fische, Schätze und Aussichtspunkte stehen im Endgame-Menü.",
  "Tipp: Neu in Stufe 13: Arenen 1v1, 3v3 und 5v5 im PvP-Menü – mit Saison-Rangliste, Ehrenmarken und Duell-Turnier (Gegner simuliert).",
  "Tipp: Kopfgelder auf geflaggte Rivalen geben viel Gold – nimm sie im PvP-Menü an und jage das Ziel in seiner Region.",
  "Tipp: Baue Belagerungsgeräte im Krieg-Menü: Katapult und Balliste schwächen Verteidiger, der Rammbock beschleunigt die Eroberung, die Palisade schützt dich.",
  "Tipp: Erkläre einer Region den Krieg (30 Minuten Zeitfenster) oder nutze Strategie-Befehle auf der Fraktions-Strategiekarte, um Einfluss zu sammeln.",
  "Tipp: Mutierte Expeditionen gibt es jetzt in 3 Stufen mit Affixen wie Wut, Giftnebel und Frostgriff – höhere Stufe, bessere Belohnung und Leerenessenz.",
  "Tipp: Legendäre Waffenquests im Endgame-Menü (N): Aufgabe erfüllen, mit Leerenessenz vollenden und die besondere Waffe erhalten.",
] as const;
