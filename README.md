# Auralis

> **⚠️ Mitarbeiter & KIs: Bitte zuerst [`KI-ANLEITUNG.md`](KI-ANLEITUNG.md) und [`HOTFIXES.md`](HOTFIXES.md) lesen!**
> Niemals `index.html` blind mit einem alten lokalen Stand überschreiben – sonst gehen Sprachausgabe,
> Cloud-Konten, Login-Fix und Performance-Hotfixes verloren. Neue Stufen erst mit wieder
> angewendeten Hotfixes (siehe `tools/`) und bestandenen Tests auf `main` veröffentlichen.


Öffentliches 3D-MMORPG im Browser – Produktion von Boses.

**▶ Spielen:** https://geforce008.github.io/RoV/

Aktuelle Version: **Auralis v4.3 – Stufe 43 (Sprachausgabe wieder im Spiel)** · **Welt-Editor Editor v1.2** (eigene Versionsnummer, unabhängig vom Spiel, ohne Audio).

Neu in Stufe 43: **Deutsche Sprachausgabe wieder im Spiel** (499 vertonte Zeilen: NPC-Dialoge, Begrüßungen, Quest-Anhören-Buttons, Story-Dialoge, Dankeszeilen), Schalter + Sprach-Lautstärke in Hilfe → Einstellungen. Audio steckt nur in der Spiel-Datei `index.html`, **nicht im Editor**.

## 🛠️ Welt-Editor (Editor v1.2, getrennt vom Spiel v4.2)

Der Editor ist eine eigene Anwendung (`editor.html`, im Spiel über ESC → Editor) mit eigener
Versionsnummer: **Editor v1.2** ≠ Spiel **v4.2 / Stufe 42**. Die Desktop-App lädt `editor.html`
live von GitHub Pages – Editor-Updates kommen deshalb ohne Spiel- und ohne Launcher-Update an.
Der Editor ist komplett unabhängig: kein Spiel-Login, keine Cloud, kein HUD. Er holt nur die
Live-Weltdaten (`welt-overrides.json` von GitHub Pages) und schiebt Änderungen beim
Veröffentlichen nur als `welt-overrides.json` zurück.

Neu in Editor v1.2: **„🔧 Kollision automatisch reparieren“** in der Editor-Leiste –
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
