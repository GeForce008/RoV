# Auralis

> **⚠️ Mitarbeiter & KIs: Bitte zuerst [`KI-ANLEITUNG.md`](KI-ANLEITUNG.md) und [`HOTFIXES.md`](HOTFIXES.md) lesen!**
> Niemals `index.html` blind mit einem alten lokalen Stand überschreiben – sonst gehen Sprachausgabe,
> Cloud-Konten, Login-Fix und Performance-Hotfixes verloren. Neue Stufen erst mit wieder
> angewendeten Hotfixes (siehe `tools/`) und bestandenen Tests auf `main` veröffentlichen.


Öffentliches 3D-MMORPG im Browser – Produktion von Boses.

**▶ Spielen:** https://geforce008.github.io/RoV/

Aktuelle Version: **Auralis v3.4 – Stufe 34 (Voll-Editor: Terrain, Mauern, Wege, Palette)** (ESC → 🛠️ Editor: freie Flugkamera WASD/C/Strg, Terrain-Pinsel Heben/Senken/Glätten/Flach/Berg/Tal, alle Objekte editierbar – Mauern/Palisaden/Tore, Wege mit Wegpunkten, Bäume/Felsen/Deko einzeln, Orte/Regionen/SafeZones mit Radius, Palette zum Neu-Setzen, Mehrfachauswahl, Undo/Redo, Objektliste mit Suche, Export v2 + Import als auralis-welt-export.json. WebGPU mit WebGL-Fallback.)

Die spielbare Web-Version ist `index.html` (eine einzige Datei, alles eingebettet).
Die Originaldatei liegt zusätzlich als `auralis` im Repository.

Jeder Spieler erstellt einen eigenen Charakter; der Fortschritt wird lokal im Browser gespeichert.
Mitspieler sind in dieser Version simuliert; echtes Multiplayer kommt mit dem Server-Backend.

Deutsche Sprachausgabe ist pausiert und wird zum Schluss komplett eingebaut (Stufe 22/23 war die letzte mit Stimme). Cloud-Konten: Registrierte Konten werden per Firebase gespeichert, jeder Account getrennt mit nur seinem eigenen Spielfortschritt (Passwort nur als Hash); über den ☁️-Cloud-Button kann ein Konto auf einem anderen Gerät wieder geladen werden.

## ⬇️ PC-Version für Windows (optionaler Download)

**Download:** https://github.com/GeForce008/RoV/releases/latest/download/Auralis-PC-Windows.zip

ZIP entpacken und `Auralis.exe` starten – keine Installation nötig. Der Launcher lädt beim ersten Start das komplette Spiel auf den PC herunter und startet es danach lokal; online läuft nur noch die Cloud-Synchronisierung. Bei jedem Start prüft er, ob eine neue Version da ist, und lädt Updates automatisch mit Fortschrittsbalken herunter. Ohne Internet startet die zuletzt heruntergeladene Version. Vollbild mit F11.

Hinweis: Windows SmartScreen kann beim ersten Start warnen, weil die App nicht signiert ist – dann „Weitere Informationen“ → „Trotzdem ausführen“ wählen.
