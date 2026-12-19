// Auralis – Version, Entwickler und Ladebildschirm-Tipps.
// Stufe 62 (Rainer): Sponsoren komplett entfernt – keine Sponsoren-Tafel,
// kein Sponsorenfenster, keine Partner-Seite mehr im Spiel. Der Dateiname
// sponsors.ts bleibt, damit beide KIs GAME_VERSION hier finden
// (KI-ANLEITUNG.md); Start-Intro zeigt die Entwickler (v6.1.1).

export const DEVELOPERS_LABEL = "boses & GeForce008";
export const PRODUCTION_LABEL = "Produktion von boses & GeForce008";
// Spiel-Version (getrennt von der Editor-Version EDITOR_VERSION in
// editorBoot.ts – der Editor aktualisiert sich unabhängig über die
// live geladene editor.html).
export const GAME_VERSION = "Auralis v6.2.1 – Stufe 62";

/** Tipps, die auf dem Ladebildschirm beim Spielstart gezeigt werden. */
export const LOADING_TIPS = [
  "Tipp Stufe 62: Getrennte Fraktions-Maps! Kein Schwimmen, kein Schiff zwischen den Fraktionen – nur Zug durch die neutrale Tiefenstadt (Mondzug 60 Gold zum Mondbahnhof Noctara).",
  "Tipp Stufe 62: Stadtwächter haben jetzt ein Level über dem Kopf – im Anfangsgebiet Level 10, in Noctara 35, in Auralia 40. Fremde Fraktionen warnen sie erst, dann greifen sie sichtbar an. Kein Schaden mehr aus der Luft!",
  "Tipp Stufe 62: Die Mondlande der Nachtwacht sind viel voller – mehr Deko, mehr Gegner und neue Questreihen in Silberküste, Noctara, Mondsee und Schattenlanden.",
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
