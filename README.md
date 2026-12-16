# Auralis

> **⚠️ Mitarbeiter & KIs: Bitte zuerst [`KI-ANLEITUNG.md`](KI-ANLEITUNG.md) und [`HOTFIXES.md`](HOTFIXES.md) lesen!**
> Niemals `index.html` blind mit einem alten lokalen Stand überschreiben – sonst gehen Sprachausgabe,
> Cloud-Konten, Login-Fix und Performance-Hotfixes verloren. Neue Stufen erst mit wieder
> angewendeten Hotfixes (siehe `tools/`) und bestandenen Tests auf `main` veröffentlichen.


Öffentliches 3D-MMORPG im Browser – Produktion von Boses.

**▶ Spielen:** https://geforce008.github.io/RoV/

Aktuelle Version: **Auralis v4.8 – Stufe 48 (Rainers 9 Fixes: Zeitrennen im Stall startet auch ohne Aufsitzen, Tasche im Charakter-Fenster vollständig sichtbar, eigener Name in Einstellungen abschaltbar, Haus-Erweiterung komplett mit Decke/Licht, Karten-Pfeile deutlich kleiner, NPCs grüßen nur einmal bei 10 m und Quest-Annahme liest die Quest vor, Basar-Schild mittig bei den NPCs, Angeln wie in New World mit Schwimmer/Antäuschen/Biss/Einholen, deutsche Sprachausgabe mit automatisch bester Stimme und hörbarem „Stimme testen“; davor v4.7.2 Hauptmenü/Login neu und v4.7.1 Menüoberfläche Medieval; davor Stufe 47.1 (Menüoberfläche komplett überarbeitet: Medieval-Look, ESC-Menü mit Kategorien-Spalte links statt Scroll-Leisten; davor Stufe 47 Menü nur noch Info und schöner gruppiert, Maklerhaus & Barbier raus aus dem Menü; Craften nur an Stationen bei den Meistern, Markt & Lager nur bei Händler Bero / Lagerverwalterin Greta im Lagerhaus, Reittiere & Rennen nur im Stall – neu Stall von Grauwacht mit Stallmeisterin Frieda –, Begleiter bei Jäger Wulfhart im Jägerhaus, neues Barbierhaus mit Lotta, Häuser nur bei Maklerin Freya; NPC-Händler ohne Kauf-Cap ×1/×10/×50; Rennen-Spawn behoben; Charakter-zurücksetzen-Button 10 m; NPCs grüßen nur beim Näherkommen mit Pause/Abwechslung und sind besser sichtbar – Schilder bis 85 m, Bodenringe)** · **Welt-Editor Editor v1.8.3** (ausgewaehltes Objekt/Kollision blinkt pulsierend Fade in/out, damit man es nach Kamera-Sprung aus der Objektliste sofort erkennt; auf Spielstand Stufe 47: Dienstgebäude/NPCs als Baupläne; Bauplan-Fenster mit Kategorien oben, 4 Karten pro Seite, Weiter/Zurück, kein Scrollen; Objekt-Merge, Dropdown-Menüs, Panels modular). Davor v4.6.2/Stufe 46.2: Schiffe von der Map entfernt, nur Editor-Bauplan; Live-Welt per Firestore ohne GitHub-Token; kein Editor-Button im Spiel.

Davor Stufe 45: **aktuelle Welt/Grafik zurück** (1326 m, PBR-Texturen, Biome, Mauern/Orte, Batching, Shader-Warmup, Debug-Log, Karte aufdecken, Editor-Overrides) mit den Stufe-44-Funktionen (Quests, Levelkurve, Reiten, Basar-/Haus-/Fähr-/Gasthaus-Daten) und **Kollisions-Bereinigung** der ganzen Welt (55 unsichtbare Wände entfernt, 35 Collider fest verankert). Audio 499 Zeilen nur im Spiel, **nicht im Editor**. Davor Stufe 44: **Rainers große Stufe live** (langsamer leveln, viele neue Quests/Kreaturen, Basar/Markt getrennt, Gasthaus-Respawn, Reitrennen-Instanz, Haus markieren/Teleport, Fährstege mit Kapitän, Brunnen-Wasser, Pferd springen, Schilder/Gildenhalle) **mit vertonter deutscher Sprachausgabe** (499 Zeilen aus Stufe 43; Schalter + Sprach-Lautstärke in Hilfe → Einstellungen). Audio nur im Spiel, **nicht im Editor**; MP3-Daten in `voice-audio-1.js` bis `voice-audio-8.js`, die `index.html` lädt (siehe HOTFIXES Stufe 44).
## 🛠️ Welt-Editor (Editor v1.8.3, getrennt vom Spiel v4.8 / Stufe 48)

Der Editor ist eine eigene Anwendung (`editor.html`, nur Desktop-Editor-App – kein Editor im Spiel) mit eigener
Versionsnummer: **Editor v1.5** ≠ Spiel **v4.6 / Stufe 46**. Die Desktop-App lädt `editor.html`
live von GitHub Pages – Editor-Updates kommen deshalb ohne Spiel- und ohne Launcher-Update an.
Der Editor ist komplett unabhängig: kein Spiel-Login, keine Cloud, kein HUD. Er holt nur die
Live-Weltdaten (`welt-overrides.json` von GitHub Pages) und schiebt Änderungen beim
Veröffentlichen nur als `welt-overrides.json` zurück.

Neu in Editor v1.5: **modulares Docking-Layout im New-World-Menü-Look** (nur Editor, Spiel unverändert) – Module Werkzeuge/Bauen/Bearbeiten/Objekte per Kopfzeile ziehen (Rand = andocken, Mitte = frei schwebend), Breite/Höhe an den Kanten ziehen, ein-/ausklappen und ausblenden, Presets Standard/Mapping/Kollision/Bauen + Reset oben über „🧩 Layout“, Layout wird auf dem Gerät gespeichert. Kompakte Kopfleiste + Statusleiste unten, nichts lappt mehr übereinander. Dazu **Änderungen überleben Spiel-Updates**: stabile Objekt-IDs (zusätzlich zur alten ID), Laden mit Fallback über Typ+Name+Alt-Position, Veröffentlichen merged in die aktuelle Live-Datei statt sie aus alter Basis zu überschreiben, Publish-Dialog zeigt Änderungen + Live-Stand + Warnung bei veralteter Basis. Davor Editor v1.4: **🖼️ eigene Texturen** (Bild importieren, Bibliothek, auf Haus/Mauer/Objekt oder als Boden-Bereich anwenden, Wiederholung/Drehung/Radius, max. 900 KB, Export in welt-overrides.json v5), **🔷 Polygon-Editor** (Werkzeug 8: Eckpunkte ziehen, Streckung/Neigung/Verdrehung/Wölbung per Regler, als eigenen Bauplan speichern) und **Stufe-44-Baupläne** im Katalog (Basarstand, Auktionshaus, große Gildenhalle, Fährsteg, Kapitän/Wirtin/Basar-Händler, Reitrennen-Ring, Schildtafel, Brunnen mit Wasser). Davor Editor v1.3: **📐 Bauplan-Katalog** mit 3D-Vorschau (43 echte Baupläne: Häuser wie die Dorfhäuser, Bäume, Felsen, Deko …), Ghost-Vorschau in der Welt (grün = frei, rot = Kollision/Wasser, R drehen, +/− Größe, Esc abbrechen). Davor Editor v1.2: **„🔧 Kollision automatisch reparieren“** in der Editor-Leiste –
Analyse/Vorschau-Bericht (falsch sitzende Collider ans Objekt zurück, fehlende
Haus-/Mauer-/Tor-Kollision ergänzen bzw. gelöschte wiederherstellen, verwaiste/
herumliegende und doppelte Collider nur mit Häkchen löschen, Standard aus),
angewendet erst nach Bestätigung als ein Undo-Schritt; Export/Veröffentlichen wie
gehabt nur als `welt-overrides.json`. Dazu die Entkopplung Spiel/Editor als Regel
in `KI-ANLEITUNG.md`: Spiel-Updates nur `index.html` + Spielcode, Editor-Updates
nur `editor.html` + Editorcode, gemeinsame Daten nur `welt-overrides.json`.

Neu in Editor v1.1: Collider sind eigene editierbare Objekte – anklicken, ziehen, R drehen,
+/− Größe, Maße (Breite/Tiefe/Radius/Höhe/Rotation) per Regler im Kollision-Panel, Entf
löschen, Strg+D duplizieren, neue Box-/Zylinder-Collider per Palette setzen. Besitzer-Collider
(Haus/Mauer/Tor/Station/Schrein …) wandern beim Schieben/Drehen/Skalieren mit, sind relativ
feinjustierbar und per „Kollision ans Objekt zurücksetzen“ wieder standardmäßig verankert.
Verwaiste Collider (hellorange, kein Besitzer) stehen in einer eigenen Liste mit Filter,
Ansprung und Mehrfachauswahl zum Löschen. Häuser/Mauern/Tore ohne Kollision bekommen
automatisch passende eigene Collider (Haus-Wände mit Türöffnung, Mauer-Segment, Tor mit
zwei Pfosten und freiem Durchgang). Export/Overrides (Version 4, `colliderAenderungen`)
enthalten jede Collider-Änderung neu/geändert/gelöscht inkl. eigenständiger/verwaister
Collider; gelöschte bleiben gelöscht, alte Override-Dateien bleiben lesbar.

Die spielbare Web-Version ist `index.html` (eine einzige Datei, alles eingebettet).
Die Originaldatei liegt zusätzlich als `auralis` im Repository.

Jeder Spieler erstellt einen eigenen Charakter; der Fortschritt wird lokal im Browser gespeichert.
Mitspieler sind in dieser Version simuliert; echtes Multiplayer kommt mit dem Server-Backend.

Deutsche Sprachausgabe ist pausiert und wird zum Schluss komplett eingebaut (Stufe 22/23 war die letzte mit Stimme). Cloud-Konten: Registrierte Konten werden per Firebase gespeichert, jeder Account getrennt mit nur seinem eigenen Spielfortschritt (Passwort nur als Hash); über den ☁️-Cloud-Button kann ein Konto auf einem anderen Gerät wieder geladen werden.

## ⬇️ PC-Version für Windows (optionaler Download)

**Download:** https://github.com/GeForce008/RoV/releases/latest/download/Auralis-PC-Windows.zip

ZIP entpacken und `Auralis.exe` starten – keine Installation nötig. Der Launcher lädt beim ersten Start das komplette Spiel auf den PC herunter und startet es danach lokal; online läuft nur noch die Cloud-Synchronisierung. Bei jedem Start prüft er, ob eine neue Version da ist, und lädt Updates automatisch mit Fortschrittsbalken herunter. Ohne Internet startet die zuletzt heruntergeladene Version. Vollbild mit F11.

Hinweis: Windows SmartScreen kann beim ersten Start warnen, weil die App nicht signiert ist – dann „Weitere Informationen“ → „Trotzdem ausführen“ wählen.
