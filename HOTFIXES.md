# HOTFIXES – Chronik aller Auralis-Hotfixes

Jede Änderung hier eintragen: Datum, wer/welche KI, was, warum.
Vor der Arbeit `KI-ANLEITUNG.md` lesen. Diese Hotfixes dürfen bei neuen Stufen nicht verloren gehen.

## 2026-12-21 – Spiel v7.0.1 + Editor v1.9.21: QC70 Qualitätskontrolle LIVE (Ronny + Muse)

- Ronny 2026-12-21 10:21 CET ausdrücklich: „Ja bringt das ganze Ding einfach online.“ Basis frischer main-Head `ba5cbe9` (Spiel v7.0/Stufe 70, Editor v1.9.20, kein neuer Rainer-Stand), Backup-Bundle `backup-ba5cbe9.bundle` lokal. QC70 v1+v2+v3 (lokale Commits 8e2164d/cd59ce1/882c4ba) als Live-Version: Testmodus-Guard/roter Balken/Cloud-Sperre NICHT übernommen, Cloud-Overlay genau einmal + Voice extern `voice-audio-1..8.js?v=701`, Editor audiofrei, bereinigte `welt-overrides.json` (70 Phantom-/Duplikat-Collider gelöscht, 868 falsche Besitzer gelöst, 1144 Löschungen + 701 Collider-Grabsteine erhalten) mit hochgeladen.
- Inhalt: siehe QC70-Einträge unten (Kollision exakt am Objekt, Phantom-Purge auch zur Laufzeit, Brücken/Zäune/Tunnel, Editor-Hilfsformen standardmäßig aus, Gebiete-Menü, Geräte-TTS raus, Audio 499, keine Auto-Qualität/WebGPU/Konfetti, Koordinaten erhalten).
- Versionen: Spiel `GAME_VERSION` v7.0.1/Stufe 70, Package 7.0.1 + `test:qc70`, Editor v1.9.21 (quellcode + Root-Spiegel), Changelog-Eintrag v7.0.1 oben.
- Prüfung vor Upload: Typecheck, test-qc70, Stufe 70, Editor-Boot, Löschungen, Schutz-Check 17/17. Sichtprüfung/FPS Ronny-PC offen.

## 2026-12-21 – QC70 Qualitätskontrolle (Ronny + Muse, NUR LOKALE TESTKOPIE, NICHT LIVE)

- Basis `ba5cbe9` (Editor v1.9.20/Stufe 70, Spiel v7.0). Vier Audits (Code/Kollision/Routen/Editor), gefundene Fehler behoben, Rest-Risiko ehrlich offen. Live erst nach Ronnys Test + ausdrücklichem Ja, dann Merge auf frischen Head.
- Kollision: Mausrad-Klemme instanzfähig (kein ±900), Phantom-Ecken/Kreis-Zentrum, exakte Wand-Footprints + Anbau separat + doorX, Zuordnung Maximalanzahl/Formprüfung (Zaun/Baum/Nachbar nicht stehlen), Override-Plausibilität (Besitzer >15 m/Riesen verworfen, 1144 Löschungen erhalten), Auto-Wände bündig + Tür an doorX, Brücken/Stege Floors ans Deck + Geländer (Silberfluss/Grauwacht/Fähren/Stillsee/Teiche/Sturmsee/Kai/Bohlenwege), Mondtunnel-Loch zu, Tunnel-Fronten bündig, Zaun-Segment-Boxen, Floors an Editor-Objekte gebunden, Palette-Steg-Deck-Floor.
- Spiel: 11 Lagerhäuser WORLD_SCALE, Tiefenstadt-Dienste x=3850, 3 Wasser-Spawns trocken, Dungeon-Abbruch exakt returnTo, Geräte-TTS entfernt (nur 499 vertonte Zeilen, Editor audiofrei), totes Logo/Pollen-Loop/perf-patch entfernt, Ladephasen gesplittet, Terrain-Memo-Cap 400k. Keine Auto-Qualität, Schärfe/Texturen unverändert, WebGL, Konfetti raus, Koordinaten erhalten.
- Editor: Bauplan-Kategorie „Hausbau Teile“, Kollision-Werkzeug schaltet Anzeige ein, Transform/Einzel-Löschen Orphan-Mitnahme, Slider-Undo-Coalesce, Entwurf nach Polygon-Ziehen, Publish-Reject Busy-Reset, Paste-in-Instanz-Warnung, gelöschte Auswahl, Gebiete +6 Ziele, Thumb-Retry, Import-Catch, Alt-Tab-Keys.
- Offen (nicht erfunden): firestore.rules Platzhalter-UID + Catch-all (echte UIDs/Console-Stand nur Ronny), Texturen 512 statt 1024 (kein Fake-Hochskalieren), Dungeon-Innenraum-Objekte nicht editierbar (Warnung statt stillem Teleport), Root-Spiegel/Server-System nicht beweisbar tot.
- Prüfung: Typecheck grün, QC70-Test neu, Stufe 63/69/70, Löschungen 1144, Editor-Boot, v682 grün, Schutz-Check 17/17 auf Testkopie. Sichtprüfung/FPS Ronny-PC offen.

## 2026-12-21 – QC70 v2 Hilfsformen-Fix (Ronny-Screenshots Grauwacht, NUR LOKALE TESTKOPIE, NICHT LIVE)

- Ursache Kreise/Linien: Daten-Marker (`registerDataEditorObjects`, SafeZone türkis/Region lila 55 m/Ort gelb 10 m, Ring+Pfosten+Kugel+Schild) wurden bei jedem Editor-Start sichtbar (`proxyOnly visible=!deleted`) und schienen mit `depthTest=false`/renderOrder 997 durch die Stadt. Fix: `editorShowDataMarkers=false` Standard, nur Ansicht-Schalter „Daten-Marker", zentrale `refreshDataProxyVisibility()` (Start/Reload/Move), Tiefentest, renderOrder 10, dezenter.
- Ursache Kästen: Collider-Anzeige zeichnete 120 m Umkreis alles inkl. verwaist/fremd/übergroß, Werkzeug Kollision schaltete sie automatisch ein. Fix: Standard aus bleibt, Werkzeug schaltet NICHT mehr auto ein (nur Ansicht-/Panel-Schalter), 70 m Nähe, nur Collider mit sichtbarem Besitzer (Haus nur auf Footprint ±0,35 m) oder selbst gesetzt/einzeln ausgewählt, übergroße >14 m nie, Opacity 0,10, Tiefentest, Höhe ≤12 m. Anzeige-Transform exakt Collider-Daten.
- Auswahl-Ring/Puls-Hülle/Pinselring: Tiefentest statt Durchscheinen, renderOrder 30/31.
- Prüfung: Typecheck grün, test-qc70 um 6 v2-Checks erweitert grün, Stufe 70 + Editor-Boot grün, Schutz-Check 17/17, Datenansicht vorher/nachher an Ronnys Kamera-Koordinaten im Testpaket. Kein Browser-Render hier möglich; Sichtprüfung Ronny-PC offen. Live erst nach Test + Ja.

## 2026-12-20 – Editor v1.9.20 Sync auf Spiel v7.0 / Stufe 70 (Ronny + Muse, nur Editor, LIVE)

- Basis frischer main-Head `276378e` (Spiel v7.0/Stufe 70, Editor v1.9.19). Ronny-Regel 2026-12-16: Editor immer auf Stand der aktuellen Spielversion halten (Dauer-Freigabe Editor-Sync); erst lokal fertig bauen/testen, dann gebündelt hochladen.
- Editor aus aktuellem `quellcode/` neu gebaut (nur `dist/editor.html` als `editor.html`): Stufe 70 auch im Editor sichtbar/editierbar – markierter Eingang Unterstadt (Schild/Bodenpfeile, Tunnelwächterin Mila), drei kleine PvP-Zonen unten rechts (Blutbucht/Knochenriff/Sturmklippen mit Inseln, Sandbrücken, Eroberungskreis), schönere Charaktere, FPS-Licht-Pool. Festland/Platz der Mitte (Stufe 69) und Kollision/Gebiete-Menü (v1.9.18) erhalten. `EDITOR_VERSION` v1.9.20 (`editorBoot.ts` quellcode + Root-Spiegel), Versions-Checks der Tests auf v1.9.20 gehoben, neuer Test `scripts/test-editor-v1920.ts`.
- Spiel unverändert: `index.html`, `GAME_VERSION` v7.0, `quellcode/package.json`, `welt-overrides.json` und Audio nicht angefasst (SHA256 vor/nach gleich). Editor ohne Audio, kein Artifact/WebGPU/Auto-Qualität.
- Prüfung: Schutz-Check `index.html` 17/17 (1326-m-Welt, PBR, Audio 499 extern ?v=70, Cloud einmal, Save v1+2, Overrides/Löschungen 1144, Batching, Shader-Warmup, kein Artifact/WebGPU/Auto-Qualität), Typecheck, Editor v1.9.20, Editor-Boot, Löschungen, Stufe 69/70, v682-Editor (Kollision/Gebiete), Cloud-Test grün. Sichtprüfung Ronny offen (Editor-App neu starten, v1.9.20, Eingang Unterstadt + PvP-Zonen unten rechts ansehen).

## 2026-12-20 – Spiel v7.0 / Stufe 70 (Muse, Rainer: „wo ist hier der eingang zum unterstatt?“ + „fps ist schrott“ + „mach die charakter richtig schön“ + „unten rechts kannst du pvp zone machen … wie new wold mit kleinen zonen“ + „Ja, trotz Warnung Repo-Build und Tests ausführen und Stufe 70 live bringen“)

- Basis: main `0fc5493` (Spiel v6.9/Stufe 69, Editor v1.9.19 Sync der anderen KI). Spiel-Stufe, KEINE Editor-Version: `editor.html`, `EDITOR_VERSION` v1.9.19, `welt-overrides.json`, `rust/**`, Launcher und Voice-Audio-Dateien unverändert (SHA256 vor/nach gleich). Backup-Branch `backup/stufe-69-editor-v1919`, Staging-Branch `stufe-70`, danach PR + Merge auf `main`. Gemeinsame Dateien `engine.ts`/`App.tsx` nur im Spielteil geändert (quellcode + Root-Spiegel).
- Eingang Unterstadt sichtbar: Grauwacht großer Eingang mittig am Tunnelplatz (Steinfassade um die West-Öffnung, dunkle Öffnung, leuchtende Treppenstufen, Gold-/Türkis-Bogen, Säulen/Kristalle/Leuchtsäulen, drei Bodenpfeile von Osten, Schild „⬇⬇ EINGANG UNTERSTADT – HIER REIN (E) ⬇⬇“, Tunnelwächterin Mila direkt daneben roh (-33,124), Interact vor der Öffnung Radius 11, Rückkehr landet vor dem Eingang). Alle Eingänge (Grauwacht/Noctara/Mitte/Klingenhafen) und die vier Tunnelhallen-Ausgänge mit Schild/Bodenpfeilen/Leuchtring/Kristall-Säulen; Klingenhafen-Portal zur Stadtseite gedreht (rot -PI/2), Tunnelhallen-Ausgänge zur Halle (rot PI), Noctara-Schild zur Platzseite. POIs als „⬇ EINGANG UNTERSTADT … (hier rein, E)“. Weiter kostenlos zu Fuß, kein Zug, Wachen friedlich.
- Kleine PvP-Zonen unten rechts wie New World: Blutbucht roh (420,560) r64, Knochenriff (665,905) r70, Sturmklippen (430,1250) r64 im Südostmeer – eigenes Insel-Gelände (Plateau h≈2,8, Strand, Sandbrücken [455,612]→[628,848] und [628,962]→[466,1196], Meer bleibt Wasser), PvP-Terrain-Mesh roh x300…800/z425…1425 (160×320, lowPower 80×160, aShore/aGround) in Haupt-Mesh gemerged (`mergeGeometries([geo, sGeo, pGeo])`). Rote Zonengrenze, Eroberungskreis, Banner, Mauern/Türme/Zelte, sicheres PvP-Lager roh (420,505) als friedliche Tasche in `pvpZoneAt`, Schiff ab Salzhafen 25 Gold und zurück, Betreten flaggt PvP (in Zone nicht abschaltbar), 3 simulierte Rivalen je Zone, Eroberung über Kreis (Belohnung Gold/Ehrenmarken/Wertung/Saison, Halter+Eroberungen im Spielstand `pvpZoneControl`/`pvpZoneCaptures` mit Migration), rote Kreise/Namen auf Weltkarte + Minimap, Liste im PvP-Menü, HUD in der Zone. Bau nach `scaleWorldPositions` in Laufzeit-Koordinaten (Zonenradius ×1,7).
- Charakter schöner: gemeinsame `humanoid()` ersetzt (Spieler/NPCs/Begleiter) – größeres Augenweiß/Iris/Pupille/Glanz, warme Wangen, vollere Lippen, Kurzhaar mit Pony-Strähnen statt Helm-Kante, gerundetes Langhaar, gerundeter Bart mit Schnurrbart (Mund frei), schmaler Wappenrock mit Emblem statt Goldplatte, schmalerer Rock, kleinere geneigte Schulterplatten, hellerer Stahl, mehr Materialglanz.
- FPS: Repo-Licht-Pool bleibt (höchstens 4 Punktlichter, nur nächste aktiv), Schattenkarten/-reichweite und Pixel-Ratio gedeckelt, neue Eingangs-/PvP-Deko ohne Punktlichter und gemerged, PvP-Gelände lowPower halb aufgelöst. Keine Auto-Qualität/WebGPU/Artifact-Tunnel, keine Sponsoren, Startbild/Menü unverändert. Ob FPS auf Rainers PC reicht, entscheidet seine Zahl (offen).
- Technik/Tests: `GAME_VERSION` v7.0/Stufe 70, Package 7.0.0 + `test:stufe70`, Changelog + 4 Lade-Tipps Stufe 70 oben, Audio 499 Zeilen extern `voice-audio-1..8.js?v=70` (Dateien unverändert, neue Texte nicht eigens vertont), Cloud-Overlay genau einmal (Suffix aus Live-Datei Stufe 69, nur `?v=70`), `index.html` aus aktuellem `quellcode/` gebaut (Bun-Einzeldatei), kein Artifact-Bundle. Typecheck grün, neue `test:stufe70` (quellcode + Root) grün, alle quellcode-Tests grün (Versions-Checks auf v7.0 gehoben, Merge-Check [geo,sGeo,pGeo], Höhen-Snapshot v681 mit PvP-Inseln nachgerechnet), Root-Tests grün bis auf schon auf Basis rote Alt-Editor-/Versions-Tests, Schutz-Check `index.html` 17/17, `tools/test-cloud.mjs` grün (`tools/test-voice.mjs` schon auf Basis kaputt: fehlendes `auralis-voice/work/personas.mjs`).
- Ehrlich: Fraktion 4 noch nicht gebaut, Rivalen/Mitspieler simuliert (echtes Multiplayer braucht Dedicated Server), neue Texte/NPCs nicht eigens vertont, Rainers Sichtprüfung/FPS offen, Download-Link noch alt. Editor-Sync auf Stufe 70 ist Sache der anderen KI (Editor v1.9.19 zeigt Spielstand Stufe 69/v6.9).

## 2026-12-20 – Editor v1.9.19 Sync auf Spiel v6.9 / Stufe 69 (Ronny + Muse, nur Editor, LIVE)

- Basis frischer main-Head `e315daa` (Spiel v6.9/Stufe 69, Editor v1.9.18). Ronny ausdrücklich: „Ja, Repo-Code ausführen und Editor auf Stufe 69 synchronisieren“, neue Regel: erst lokal fertig bauen/testen, dann gebündelt hochladen (möglichst wenige Freigabekarten).
- Editor aus aktuellem `quellcode/` neu gebaut (nur `dist/editor.html` als `editor.html`): Stufe 69 auch im Editor sichtbar/editierbar – ein Festland statt Meer (West-/Südgrenzland, Mittelland, `buildFestland69`), Platz der Mitte roh (-470,470) mit Tunnelportal, Tunnelwächterin Edda, Tunnel vier Ausgänge (`tunnel-in-mitte`/`tunnel-out-mitte`), Questkette Mitte & Festland. Kollision/Gebiete-Menü aus v1.9.18 erhalten (Anzeige standardmäßig aus/dezent, Haus-Kollision strikt am Haus, Gebiete-Menü mit Dungeon-Innenraum/Eingang). `EDITOR_VERSION` v1.9.19 (`editorBoot.ts` quellcode + Root-Spiegel), Versions-Checks der Tests auf v1.9.19 gehoben, neuer Test `scripts/test-editor-v1919.ts`.
- Spiel unverändert: `index.html`, `GAME_VERSION` v6.9, `quellcode/package.json`, `welt-overrides.json` und Audio nicht angefasst (SHA256 vor/nach gleich). Lokale Testkopie Editor v1.10.0 NICHT veröffentlicht. Editor ohne Audio, kein Artifact/WebGPU/Auto-Qualität.
- Prüfung: Typecheck, Editor v1.9.19, Editor-Boot, Löschungen, Stufe 69, v682-Editor (Kollision/Gebiete), Cloud-Test grün, Schutz-Check `index.html` 17/17 (Audio 499 extern ?v=69, Cloud einmal). Sichtprüfung Ronny offen (Editor-App neu starten, v1.9.19, Platz der Mitte/Festland ansehen, Gebiete-Menü).

## 2026-12-20 – Spiel v6.9 / Stufe 69 (Muse, Rainer: „sind nicht zusammen!“ + „Länder zusammen, Unterstadt Mitte Tunnel“ + „Ja, trotz Warnung neuen Repo-Stand verarbeiten und Stufe 69 live bringen“)

- Basis: main `94cdd07` (Spiel v6.8.2/Stufe 68, Editor v1.9.18, inkl. Root-Spiegel Teil 8/9). Der erste Stufe-69-Port lag auf `a3d8db1`; vor Upload war main zweimal weiter (v6.8.1 Gelände-Fix, v6.8.2 Kollision/Gebiete) – Stufe 69 wurde deshalb auf den neuen Stand übertragen statt ihn zu überschreiben (Schutzregel). Spiel-Stufe, KEINE Editor-Version: `editor.html`, `EDITOR_VERSION` v1.9.18, `welt-overrides.json`, `rust/**`, Launcher und Voice-Audio-Dateien unverändert (SHA256 vor/nach gleich). Backup-Branch `backup/stufe-68-v682-editor-v1918`, Staging-Branch `stufe-69`, danach PR + Merge auf `main`.
- Stufe 69 – Länder zusammen: Das Meer zwischen Sonnenbund-Land, Mondlanden und Sturmlanden ist echtes Festland (Westland roh x[-700,-210] z[-420,190], Südland x[-1450,-640] z[120,780], Mittelland x[-820,-230] z[60,720], organische Küsten, nie Absenkung). Ein Kontinent statt drei Inseln; echte Gewässer bleiben Wasser (Pirateninsel-Bucht, Mondhafen-See, Angel-Teiche, Salzhafen-Hafenbecken, Meer außen). Sturmlande-Mesh bis roh x=-156,25 verlängert (1293,75 × 1245 m, Zentrum roh -803,125/1047,5, Segmente 633×610, Naht roh z=425), Färbung nach Fraktionsgebiet, Straßen West-/Südstraße + Straßen zur Mitte, `buildFestland69` (Bäume/Büsche/Blumen/Felsen zellenweise, drei Rastplätze). Flood-Fill: alle Hauptstädte + Mitte zu Fuß trocken erreichbar, 99,70 % der trockenen Zellen ein Kontinent.
- Platz der Mitte am Dreiländereck roh (-470, 470), wo sich die Grenzen treffen: gepflasterter Platz, Banner aller drei Fraktionen, Wegweiser, Tunnelportal in die Unterstadt (Tiefenstadt), Tunnelwächterin Edda + drei Herolde, Safe Zone r=42. Tunnelhalle jetzt vier Ausgänge (Grauwacht/Noctara/Mitte/Klingenhafen, `tunnel-in-mitte`/`tunnel-out-mitte`), neue Questkette „Mitte & Festland“ (sq_mitte1–3). Klare Grenzen auf Land, NPCs/Wachen friedlich, kein Zug (Stufe 66/67 bleiben).
- Karte/Angeln/FPS: Fog-of-War verdeckt das Festland nicht mehr (Nebel 58 %/55 %, Grenzen + Straßen zur Mitte + Länder-Namen als Overlay über dem Nebel, Karten-Zoom 600 % bleibt), `exploredCells`-Cap 26.000. Angeln ohne E (Biss Linksklick, Einholen Linksklick halten, Handy Angel-Knopf). Gelände-Fix v6.8.1 (Spatial-Buckets/Farb-Cache) und Kollisions-/Gebiete-Fix v6.8.2/Editor v1.9.18 bleiben vollständig erhalten; Festland läuft über dieselben Buckets.
- Technik: Audio 499 Zeilen extern `voice-audio-1..8.js?v=69`, Dateien unverändert; neue/geänderte Texte nicht eigens vertont, deutsche Browser-Stimme als Fallback. Cloud-Overlay genau einmal (Suffix aus Live-Datei v6.8.2 übernommen, nur `?v=69`), keine Sponsoren, Startbild/Menü unverändert, kein WebGPU/Auto-Qualität/Artifact-Tunnel. `index.html` aus aktuellem `quellcode/` gebaut (Bun-Einzeldatei), kein Artifact-Bundle.
- Tests: Typecheck grün, neue `test:stufe69` (quellcode + Root: Festland-Rechtecke, Flood-Fill ein Kontinent, Mesh/Naht, Mitte/Edda/vier Ausgänge, Version v6.9, kein Zug, keine Damm-Texte), alle relevanten quellcode-Tests grün (Stufe 41/47–69, Intro, Editor-Boot, Löschungen, Engine60, v681-Terrain mit neuem Festland-Snapshot + 633-Segmenten, v682-Editor), Root-Tests grün bis auf schon auf Basis rote Alt-Tests, Schutz-Check `index.html` 17/17, `tools/test-cloud.mjs` grün.
- Ehrlich: Fraktion 4 noch nicht gebaut, Mitspieler simuliert (echtes Multiplayer braucht Dedicated Server), neue NPCs/Texte nicht eigens vertont, Rainers Sichtprüfung/FPS auf seinem PC offen, Download-Link noch alt. Editor-Sync auf Stufe 69 ist Sache der anderen KI (Editor v1.9.18 zeigt Spielstand Stufe 68/v6.8.2).

## 2026-12-20 – Spiel v6.8.2 + Editor v1.9.18: Kollisions-„Atombombe“ weg, Haus-Kollision am Haus, Gebiete-Menü (Ronny + Muse, Spiel UND Editor, LIVE)

- Anlass: Ronnys 3 Screenshots 17:27 Uhr: überall riesige transparente rote/orange Kollisionskästen („was da für eine atombombe hochgegangen? entferne das“), Fachwerkhäuser mit versetzten/übergroßen Collidern und zu großer Auswahlbox, oben Dungeon-Button-Leiste (Grab von Karath …), Buttons „schicken mich irgendwo aufs Wasser“.
- Ursachen: (1) Collider-Anzeige standardmäßig AN, `depthTest=false`, Opacity 0,26, 240-m-Umkreis – jeder Collider durch alles hindurch sichtbar. (2) Collider-Zuordnung per Suchradius (Haus: Fußabdruck+2,5 m, Score Abstand/Radius): Häuser „stahlen“ fremde Collider im Umkreis (Zäune/Bäume/Nachbarhäuser) und nahmen sie beim Verschieben mit, eigene konnten am Nachbarn hängen; Auswahlbox aus `Box3.setFromObject` inkl. Verkaufsschild-/Nameplate-Sprites. (3) Kamera-Klemmung noch Stufe 54/55 (x −900…1800, z −1500…900): Dungeon-Sprung x=4000 wurde jeden Frame auf x=1800 über Wasser zurückgeklemmt, Mondlande (x≈−2470) und Sturmlande (z≈2850 Laufzeit) unerreichbar.
- Fix Anzeige: Standard AUS (`editorShowColliders=false`, UI-Default ebenso); Ansicht-Menü „Kollision an/aus“ oder Werkzeug Kollision schaltet ein, dann dezent: Opacity 0,13, echter Tiefentest, nur 120 m, Höhe ab `base` bis `top` (echte Maße), Highlight ebenso mit Tiefentest, Shader-Warmup-Repräsentant angepasst.
- Fix Haus-Kollision: `hausColliderPasst` (colliderEditor, quellcode + Root-Spiegel) – Haus/Spielerhaus bekommt nur Collider, deren Zentrum im eigenen Fußabdruck (+1,2 m, Anbau inklusive) liegt, Maße ≤ Fußabdruck+0,8 m, Rotation ausgerichtet; Score = absoluter Abstand statt Abstand/Radius. Spiel-Collider selbst waren/sind exakt w×d am Hauszentrum (`addBoxCollider`), Anbau eigener Collider. Audit `auditHausKollision` + `editorHausKollisionAudit()`: nach finaler Zuordnung Log-Zeile „Haus-Kollision-Audit: N Häuser, X ohne Kollision, Y Besitzer-Collider, max. Abstand …, übergroß=…, Ausreißer=…“. Auswahlbox nur noch aus Meshes (keine Sprites) ≈ Haus.
- Fix Gebiete: Dungeon-Buttons aus der Kopfleisten-Zeile entfernt, neues Menü „Gebiete“ wie Datei/Ansicht: Oberwelt (Grauwacht x=0 z=122), alle 12 Dungeons je Innenraum (x=4000, z=center) und Eingang (Oberwelt-Portal, Label), Rückweg Oberwelt. Klemmung instanzfähig: Instanz x 3600…4400/z −2400…4200, Oberwelt x −2700…1900/z −1600…3000. Ehrlich: Dungeon-Innenraum-Objekte sind noch keine einzeln editierbaren Editor-Objekte (Kamera landet im Innenraum/am Eingang, keine Fake-Buttons).
- Versionen: Spiel v6.8.2/Stufe 68, Package 6.8.2, Editor v1.9.18, Changelog + Lade-Tipp v6.8.2 oben, Audio 499 extern `voice-audio-1..8.js?v=682` (Dateien unverändert), Cloud-Overlay-Suffix aus Live-Datei übernommen (genau einmal), `welt-overrides.json` unverändert, kein WebGPU/Auto-Qualität/Artifact. Basis-Head `2df17ba` (v6.8.1/Editor v1.9.17), vor Upload frisch geprüft.
- Tests: Typecheck grün, alle 27 quellcode-Tests grün (inkl. neu `test:v682-editor`: Anzeige-Defaults, hausColliderPasst positiv/negativ, Audit sauber + Ausreißer, Gebiete-Menü, alle 12 Dungeon-Ziele mit Koordinaten in Klemmung), Root 44 grün / 16 bekannte Alt-Rote (auswahl-puls, collider, Editor v1.9–v1.9.16 alt, loeschungen-Pfad, mauern-festung), neuer Root-Test `test-editor-v1918` grün, Schutz-Check 17/17, Cloud-Test grün. Kein Headless-Browser hier: schematische Vorher/Nachher-Prüfung angesehen, echter Screenshot + Audit-Zahlen aus Ronnys Debug-Log stehen aus.
- Ronny testen: Editor-App neu starten (v1.9.18, keine roten Kästen), Haus anklicken (Auswahlbox ≈ Haus), Ansicht > Kollision an (dezent, nur nahe), Gebiete > Grab von Karath Innenraum/Eingang + Oberwelt zurück, Debug-Log mit Haus-Kollision-Audit-Zeile schicken.

## 2026-12-20 – Spiel v6.8.1 + Editor v1.9.17: Gelände-&-Wasser-Ladezeit repariert (Ronny + Muse, Spiel UND Editor, LIVE)

- Anlass: Ronnys Editor-Debug-Log 17:05 Uhr (Editor v1.9.16/Spiel v6.8, RTX 3060 WebGL D3D11): „Gelände & Wasser“ 78.953 ms, danach alles schnell (Stadt 489 ms, Regionen 6.420 ms), Neustart hing wieder dort. Ronny: „das ist auch im live game ein problem“ – gemeinsamer Engpass in `buildTerrainWater`/`terrainHeightRaw`, deshalb Spiel UND Editor.
- Ursache: Haupt-Mesh 1321×625 + Sturmlande 481×611 = 1.119.516 Vertices. `terrainHeightRaw` legte pro Vertex Listen neu an (70 trockene Städte, 55 Straßen, Berg-/Plateau-/Bauplatz-/Damm-Listen, Teich-Spreads) und prüfte alles gegen alles (~300 Abstandsrechnungen/Vertex, Fluss 56 Segmente), Farb-Schleife erzeugte pro Vertex neue `THREE.Color`-Objekte und lief über 75 Straßen. Heap im Log 11 → 429 MB in diesem einen Schritt.
- Fix ohne Qualitätsverlust (keine Auto-Qualität, Schärfe/Texturen 1024 voll, Segmentdichte 1320×624 + 480×610 unverändert): Konstanten einmalig auf Modul-Ebene (`TERRAIN_DRYTOWNS`/`TERRAIN_ROADSEGS`/Berg-/Plateau-Listen), Spatial-Buckets 256 m roh für Städte/Straßen/Farb-Straßen/Bauplätze/Dämme/Plateaus/Teiche/Berge (nur Einträge prüfen, deren Wirkungs-BBox die Zelle schneidet), Bounding-Box-Skips, Fluss-Abstand außerhalb der Fluss-BBox als 99 (alle Aufrufer prüfen nur Schwellen <17/gesättigte Werte), Farb-Cache statt `new THREE.Color` pro Vertex, Lava nur nahe der Lava. `engine.ts` quellcode + Root-Spiegel identisch.
- Messung (hier, Bun, 1,5 CPU): alle 1.119.516 Gelände-Vertices über `terrainHeight` 39,7 s → 6,4 s (gut 6× schneller, inkl. Memo; Build nutzt Raw direkt). Höhen-Snapshot vor/nach exakt gleich (704.754 Punkte: sum −1051574.473210, sq 20024237.037141, min −35.9483, max 63.4154). Bei Ronny waren es 79,0 s nur für diesen Schritt – neuer Wert von seinem PC steht aus (Debug-Log schicken).
- Versionen: Spiel `GAME_VERSION` v6.8.1/Stufe 68, Package 6.8.1, Editor v1.9.17, Changelog + Lade-Tipp v6.8.1 oben, Audio 499 Zeilen extern `voice-audio-1..8.js?v=681` (Dateien unverändert), Cloud-Overlay-Suffix aus Live-Datei übernommen (genau einmal), `welt-overrides.json` unverändert (SHA256 gleich), kein WebGPU/Auto-Qualität/Artifact-Tunnel. Basis-Head `a3d8db1` (Editor v1.9.16 auf Stufe 68), vor Upload frisch geprüft.
- Tests: Typecheck grün, alle 26 quellcode-Tests grün (inkl. neu `test:v681-terrain` mit Höhen-Snapshot + Zeitmessung, Stufe 68, Löschungen 1144, Editor-Boot, Intro), Root-Tests 43 grün / 16 rot = bekannte Alt-Rote (Editor v1.9–v1.9.16 alt, auswahl-puls, collider, mauern-festung, loeschungen-Pfad), neuer Root-Test `test-editor-v1917` + `test-v681-terrain` grün, Schutz-Check `index.html` 17/17, Cloud-Test grün.
- Ehrlich: „Regionen“ (6,4 s im Log) ist der nächste Brocken, hier nicht angefasst. Ronnys Sichtprüfung + neuer Debug-Log (Gelände-Zeit in Spiel und Editor) stehen aus.

## 2026-12-20 – Editor v1.9.16 Sync auf Spiel v6.8 / Stufe 68 (Ronny + Muse, nur Editor, LIVE)

- Basis frischer main-Head `1a4faef` (Spiel v6.8/Stufe 68, Editor v1.9.15 auf Stufe 62). Ronny ausdrücklich: „Ja, Repo-Code ausführen und Editor auf Stufe 68 synchronisieren“. Ronny-Regel 2026-12-16: Editor immer auf Stand der aktuellen Spielversion halten.
- Editor aus aktuellem `quellcode/` neu gebaut (`bun run build:einzeldatei`, nur `dist/editor.html` als `editor.html` übernommen): Stufe 63 (4 Bauerndörfer Silberacker/Lichterau/Moorhof/Sternenfeld, Unterstadt voll), Stufe 64 (Sturmlande/Klingenhafen, Dörfer, Dungeons), Stufe 65 (Fraktion 3 voller, 262 NPC-Tipps), Stufe 66 (eine große Map, Dämme/Grenzen/Frieden, Karten-Zoom 600 %), Stufe 67 (Zug raus, Tunnel/Tunnelwächter) und Stufe 68 (Welten verbunden, Süddamm lückenlos, Dämme 26 m) sind jetzt auch im Editor sichtbar/editierbar. Kollisionen/stabile IDs/`editorDeleted` kommen aus dem aktuellen Quellcode mit. `EDITOR_VERSION` v1.9.16 (`editorBoot.ts` quellcode + Root-Spiegel), Versions-Checks der Stufe-48–65- und Koord-Perf-Tests auf v1.9.16 gehoben, neuer Test `scripts/test-editor-v1916.ts`.
- Spiel unverändert: `index.html`, `GAME_VERSION` v6.8, `quellcode/package.json`, `welt-overrides.json` und Audio nicht angefasst (SHA256 vor/nach gleich). Lokale Testkopie Editor v1.10.0 NICHT veröffentlicht. Editor ohne Audio (kein `voice-audio`), Editor-Marker vorhanden, kein Artifact-Tunnel, kein WebGPU, keine Auto-Qualität.
- Prüfung: Typecheck, Editor v1.9.16, Editor-Boot, Löschungen (quellcode, 1144), Stufe 63/64/65/66/67/68, Koord-Perf, Bauplan-Fenster, Cloud-Test grün, Schutz-Check `index.html` 17/17 (Audio 499 extern ?v=68, Cloud einmal). Root-`test-loeschungen` weiter bekannter Alt-Pfadfehler. Sichtprüfung Ronny offen (Editor öffnen, v1.9.16 sehen, Klingenhafen/Sturmlande, Bauerndörfer, Tunnelplätze und Süddamm ansehen).

## 2026-12-20 – Spiel v6.8 / Stufe 68 (Muse, Rainer: „wie welten aka fraktion sind nicht verbunden, verbiende die“ + „Ja, trotz Warnung Repo-Build und Tests ausführen und Stufe 68 live bringen“)

- Basis: main `ffdb59f` (Spiel v6.7/Stufe 67+66, Editor v1.9.15). Spiel-Stufe, KEINE Editor-Version. `editor.html`, `EDITOR_VERSION`, `welt-overrides.json`, `rust/**`, Launcher und Voice-Audio-Dateien unverändert (SHA256 vor/nach gleich). Backup-Branch `backup/stufe-67`, Staging-Branch `stufe-68`, danach PR + Merge auf `main`.
- Stufe 68 – Fraktionswelten richtig verbunden: Der Süddamm Mondlande↔Sturmlande war nicht durchgehend sichtbar (im Muse-Spiel fehlten 105 m Gelände roh z 425…530, Grenztor über Wasser; im Repo überlappten Haupt- und Sturmlande-Mesh roh z 330…425 doppelt). Sturmlande-Geometrie jetzt roh 981,25 × 1245 m um Zentrum roh (−959,375, 1047,5), lückenlos von roh z=425 (exakte Naht zum Haupt-Mesh) bis z=1670, roh x −1450…−468,75, Segmentdichte wie bisher (~2,04 m roh, lowPower 240×305), Translate (−859,375, +1272,5)·WORLD_SCALE. Kein `rz2<470`-Skip mehr, Süddamm-Straße auch im Naht-Streifen sichtbar.
- West- und Süddamm breiter: halbe Breite 11 → 13 m (26 m), Höhen roh 2,40/2,60 trocken über volle Breite nachgerechnet. Damm-Färbung in beiden Terrain-Meshes: breite Erdstraße (`damD<4,4`, cDirt 0,8) mit Sand-Schultern (`damD<13`, h<3,4). Auf der Weltkarte beide Dämme dick in Gold (5,2 dunkel + 3,2 Gold) statt nur dünner Straßenlinie. Changelog Stufe 68 oben, Lade-Tipp Stufe 68, `GAME_VERSION` v6.8/Stufe 68, Package 6.8.0. Eine große Map, klare offene Grenzen, Frieden, Karten-Zoom 600 %, Tunnel kostenlos, kein Zug (Stufe 66/67) bleiben.
- Technik: Audio 499 Zeilen extern `voice-audio-1..8.js?v=68`, Dateien unverändert; neue/geänderte Texte nicht eigens vertont, deutsche Browser-Stimme als Fallback, vertonte Zeilen behalten Vorrang. Cloud-Overlay genau einmal (Suffix aus Stufe-67-Live-Datei übernommen, nur `?v=68`), keine Sponsoren, Startbild/Menü unverändert, kein WebGPU/Auto-Qualität/Artifact-Tunnel. `index.html` aus aktuellem `quellcode/` gebaut (Bun-Einzeldatei), kein Artifact-Bundle.
- Tests: Typecheck grün, neue `test:stufe68` (quellcode + Root: Dammbreite 13, Naht roh z=425, kein rz2-Skip, Damm-Färbung, Karten-Gold, Version v6.8, kein Zug, Tunnel), alle 26 quellcode-Tests grün (Stufe 41/47–68, Intro, Editor-Boot, Löschungen, Engine60), Root-Tests 41 grün / 15 rot = exakt die schon auf Basis `ffdb59f` bekannten Alt-Roten (Editor v1.9/v1.9.2–v1.9.7, v1.9.12–v1.9.15, auswahl-puls, collider, mauern-festung, loeschungen-Pfad), Schutz-Check `index.html` 17/17, `tools/test-cloud.mjs` grün, jsdom-Smoke der Live-Datei (Titel, Voice-Runtime 499 Zeilen, Cloud da, 0 Fehler; `tools/smoke.mjs` selbst erwartet alte lokale Vorher/Nachher-Dateien). Alte Version-Assertions auf v6.8/6.8.0 und Stufe-66-Terrain auf 1245 angepasst.
- Ehrlich: Fraktion 4 noch nicht gebaut, Mitspieler simuliert (echtes Multiplayer braucht Dedicated Server), neue NPCs/Texte nicht eigens vertont, Rainers Sichtprüfung/FPS auf seinem PC offen, Download-Link noch alt. Editor-Sync auf Stufe 68 ist Sache der anderen KI (Editor v1.9.15 zeigt älteren Spielstand im Editor).

## 2026-12-20 – Spiel v6.7 / Stufe 67 + Stufe 66 (Muse, Rainer: „Repo-Build und Tests ausführen und Stufe 67 live bringen“)

- Basis: main `91ca23e` (Spiel v6.5/Stufe 65, Editor v1.9.15). Spiel-Stufe, KEINE Editor-Version. `editor.html`, `EDITOR_VERSION`, `welt-overrides.json`, `rust/**`, Launcher und Voice-Audio-Dateien unverändert. Backup-Branch `backup/stufe-65`, Staging-Branch `stufe-67`, danach PR + Merge auf `main`.
- Stufe 66 – eine ganz große Map (Rainer: Fraktion 1, 2 und 3 zusammen auf einer Map, jede spawnt in ihrem Gebiet, Grenzen klar sichtbar, NPCs greifen nicht an, Karte rein-/rauszoombar, schwarzer Boden in den Sturmlanden): Oberwelt roh x −1450…980, z −800…1580 (Runtime 1,7×), Westdamm Silberhain↔Windhöhe und Süddamm Noctara↔Klingenhafen zu Fuß trocken (Mindesthöhe roh 2,40/2,60), Schwimmen überall erlaubt, keine Meeressperren/Fraktions-Klemmen mehr. Klare offene Grenzen Westmeer roh x=−470 und Sturmmeer roh z=470 (westlich) mit Grenzpfählen, Grenztoren auf beiden Dämmen, Schildern, Wegweisern und goldenen Grenzlinien auf Minimap/Weltkarte (kein Abdunkeln fremder Maps mehr). Alle 36 Guard-Zonen `hostileTo=[]`, Wachen/NPCs friedlich (`hostilePlayer=false`), Gäste fremder Fraktion werden begrüßt statt gewarnt/angegriffen, Grenzübertritt wird freundlich gemeldet. Weltkarte zoombar per Knöpfen/Mausrad/Doppelklick/Pinch bis 600 % mit Prozentanzeige, ganze Karte und Zentrieren. Schwarzer Boden Klingenhafen/Sturmlanden gefixt: Sturmlande-Terrain in das eine Haupt-Terrain-Mesh gemerged (nach Norden verlängert, Süddamm-Lücke geschlossen), `frustumCulled=false`, NaN-Höhen abgefangen.
- Stufe 67 – Zug komplett raus (Rainer: „Zug ganz rausmachen, wie ich gesagt habe“): keine Züge, Schaffner, Bahnhöfe, Gleise, Lokomotiven/Wagen, Fahrpreise (`MOND_TRAIN_PRICE`/`STURM_TRAIN_PRICE` gelöscht) und keine innerstädtische Bahn mehr. Unterstadt per kostenlosem Tunnel zu Fuß: Tiefentunnel Grauwacht, Mondtunnel Noctara, Sturmtunnel Klingenhafen, Tunnelhalle Tiefenstadt mit drei Ausgängen zurück nach Grauwacht/Noctara/Klingenhafen (E am Portal oder im Gespräch, kein Gold). Frühere Schaffner sind Tunnelwächter (Mila Grauwacht, Bram Tunnelhalle, Nyra Mond Noctara, Rhea Sturm Klingenhafen) mit Geschichte vom Fraktionsland; Dialoge `tunnel_mila/bram/nyra/rhea`, Aktionen `tunnel-in/out-*`, Funktionen `enterTunnelToUnderground`/`exitTunnelToSurface`. Tunnelplätze statt Bahnhöfe (gepflastert, Felsportale, Schilder), Tiefenstadt-Hauptbahnhof ist Tunnelhalle. Interne IDs aus Spielstand-Kompatibilität bleiben (`tiefenbahnhof`, `mondbahnhof`, `sturmbahnhof`, `sq_zug1`, `aussicht_mondbahnhof`), spielersichtbar heißt alles Tunnel. Quests/Tipps/Dialoge/Texte auf Dämme/Tunnel/Frieden umgeschrieben, Sturmsee als Ort mit Geschichten ergänzt.
- Technik: Audio 499 Zeilen extern `voice-audio-1..8.js?v=67`, Dateien unverändert; neue/geänderte NPC-Texte sind nicht eigens vertont, deutsche Browser-Stimme als Fallback, vertonte Zeilen behalten Vorrang (Voice-Hash = Rohtext). Cloud-Overlay genau einmal, keine Sponsoren, Startbild/Menü unverändert, kein WebGPU/Auto-Qualität/Artifact-Tunnel.
- Tests: Typecheck grün, neue `test:stufe66` + `test:stufe67` (quellcode + Root), alle quellcode-Tests grün (Stufe 41/47–67, Intro, Editor-Boot, Löschungen, Engine60), Root-Tests grün bis auf schon auf Basis `91ca23e` rote Alt-Tests (Editor v1.9/v1.9.2–v1.9.7, v1.9.12–v1.9.15, auswahl-puls, collider, mauern-festung, loeschungen-Pfad), Schutz-Check `index.html` 17/17. Alte Assertions in test-stufe51/52/55/57/60–65, Koord-Perf und Lazyload an eine Map/Frieden/Tunnel/v6.7 angepasst.
- Ehrlich: Fraktion 4 noch nicht gebaut, Mitspieler simuliert (echtes Multiplayer braucht Dedicated Server), neue NPCs nicht eigens vertont, Rainers Sichtprüfung/FPS auf seinem PC offen, Download-Link noch alt. Editor-Sync auf Stufe 67 ist Sache der anderen KI (Editor v1.9.15 zeigt älteren Spielstand).

## 2026-12-20 – Spiel v6.5 / Stufe 65 (Muse, Rainer: „Repo-Build und Tests ausführen und Stufe 65 live bringen“)

- Basis: main `59d88d3` (Spiel v6.4/Stufe 64+63, Editor v1.9.15). Spiel-Stufe, KEINE Editor-Version. `editor.html`, `EDITOR_VERSION`, `welt-overrides.json`, `rust/**`, Launcher und Voice-Audio-Dateien unverändert. Backup-Branch `backup/stufe-64`, Staging-Branch `stufe-65`, danach PR + Merge auf `main`.
- NPC-Tipps einzeln statt immer gleich (Rainer: „viel mehr tipps und einzelt nicht immer die gelichen“): neue Datei `src/game/tips.ts` (quellcode + Root-Spiegel) mit 262 Tipp-Texten (allgemein/Kampf/Quest-Reise/Craften-Sammeln/Angeln/Rolle/Ort + Ortsgeschichten), Rotation pro NPC per Namens-Hash + Zähler, eigene `lines` der NPCs werden im Dialog gezeigt (vorher fielen `bewohner`/`mirasilber` auf denselben einen sim-Tipp zurück), „Noch ein Tipp“ und „Erzähl mir was von hier“ auch bei benannten Dialogen. Geteilte Dialoge nennen jetzt den richtigen Ort/Namen über `{place}`/`{name}` (Lager/Gasthaus/Stall/Barbier/Makler/Jäger; z. B. Lagerverwalter Orin Mühle in Mühlenau sagte vorher fälschlich „Willkommen im Lagerhaus von Grauwacht … Ich bin Greta“ – Rainer: „Das ist nicht Grauwacht“).
- Fraktion 3 viel voller (Rainer: „mehr deke mehr beleben mehr alles“, „die fraktion 3 ist tot“): 57 neue Bewohner mit eigenen Sätzen (`life65`) in Klingenhafen und allen Dörfern, Deko/Leben überall (`buildSturmlande65`: Marktstände, Laternenketten, Gärten, Wäscheleinen, Karren, Rastplätze, Tiere, Vogelzüge, Klingen-Denkmal, Weltgrenze Berg-Ring + Bojen), 14 neue Quests `sq65_*` (Mühlenau/Wrackdorf/Klingenlager/Sturmsee/Rotwald/Felsenwacht/Sturmlaterne), 50 neue Kreaturen draußen vor den Siedlungen (beim Port 10 Spawn-Punkte auf trocken + außerhalb der Safe-Zonen korrigiert, Fischerin Lina Sturmsee ans trockene Ufer versetzt).
- Fixes aus Rainers Screenshots: Karte/Minimap deckt in den Sturmlanden wieder auf (Gelände-/Fog-Bild je Map statt altem Ausschnitt, `karte.ts` `isInPlayableArea` als Vereinigung der drei Maps, alte Zellursprünge bleiben); Häuser unter Wasser weg (Mondhafen-Becken lief bis in die Sturmlande, jetzt roh z<340); rote Kegel im Wasser weg (Stamm/Krone getrennt gestreut, jetzt gepaart per Seed-Reset + trocken); leere schwarze Fläche (Grenzberge/Bojen, Rückholung in die eigene Hauptstadt bei „außerhalb der Welt“, Zonen-Name „Wildnis der Sturmlande/Mondlande“ mit Route).
- FPS (Rainer: „FPS mehr fixen“): Radius-Laden war in den Sturmlanden komplett aus (Cull behandelte Runtime z>1000 als Instanz – jetzt nur noch `px > INSTANCE_X`), Deko in Zellen für Radius-Laden (`addDecoChunked`, auch Stufe-64-Deko), Fackellichter nur im Umkreis (gepoolt <70 m), Wasser-Shader schlanker (ein fbm + Sinus statt zwei fbm).
- Technik: Audio 499 Zeilen extern `voice-audio-1..8.js?v=65`, unverändert übernommen; neue NPCs/Tipps/geänderte Dialogzeilen sind nicht eigens vertont, deutsche Browser-Stimme als Fallback (je NPC eigene Tonhöhe/Tempo), vertonte Zeilen behalten Vorrang (Voice-Hash = Rohtext). Cloud-Overlay genau einmal, keine Sponsoren, Startbild/Menü unverändert, kein WebGPU/Auto-Qualität/Artifact-Tunnel.
- Tests: Typecheck grün, neuer `test:stufe65` (20 Checks, quellcode + Root), alle quellcode-Tests grün (Stufe 41/47–65, Intro, Editor-Boot, Löschungen, Engine60), Root-Tests grün bis auf schon auf Basis rote Alt-Editor-Tests (v1.9/v1.9.2–v1.9.7, v1.9.12–v1.9.15, auswahl-puls, collider, mauern-festung, loeschungen-Pfad), Schutz-Check `index.html` 17/17. Alte Assertions in test-stufe55/57/60/61 an neues Karten-/Radius-Verhalten angepasst.
- Ehrlich: Fraktion 4 noch nicht gebaut, Mitspieler simuliert (echtes Multiplayer braucht Dedicated Server), neue NPCs nicht eigens vertont, Rainers Sichtprüfung/FPS auf seinem PC offen, Download-Link noch alt. Editor-Sync auf Stufe 65 ist Sache der anderen KI (Editor v1.9.15 zeigt Spielstand Stufe 62).

## 2026-12-20 – Spiel v6.4 / Stufe 64 + Stufe 63 (Muse, Rainer: „Ja, trotz Warnung Repo-Build und Tests ausführen und Stufe 64 live bringen“)

- Basis: main `0807a9f` (Spiel v6.2.1/Stufe 62, Editor v1.9.15). Spiel-Stufe, KEINE Editor-Version. `editor.html`, `EDITOR_VERSION`, `welt-overrides.json`, `rust/**`, Launcher und Voice-Audio-Dateien unverändert. Backup-Branch `backup/stufe-62-v621-editor-v1915`, Staging-Branch `stufe-64`, danach PR + Merge auf `main`.
- Stufe 64 – Fraktion 3 fertig: Sturmlande der Sturmklinge als eigene Map im Süden (rot/Messing, Rotwald, Sturmsee, Klingenberge, Wrackruinen, Leuchttürme), Hauptstadt Klingenhafen (Mauer/Tore, Markt, alle Stationen +45 %, Gasthaus, Stall, Barbier, Makler, Lager, Familien), Dörfer Rotsegel/Sturmacker/Mühlenau/Segelhafen/Felsenwacht/Wrackdorf + Klingenlager + Sturmbahnhof, 20 neue Quests (sq64_*), Sturmsee + 2 Angel-Teiche + Segelhafen-Kai (24 Angelplätze gesamt), Kreaturen nur draußen, 3 Dungeons (Wrackhöhle, Klingenminen, Archiv des Sturms; 12 gesamt), Weltboss Vharra. Sturmzug 60 Gold nur über Schaffner Bram/Rhea Sturm durch die neutrale Tiefenstadt, kein Schiff/Schwimmen, Sturmmeer-Sperre (roh z=470), Weltgrenze Süden roh z=1560, getrennte Fraktions-Maps.
- Stufe 63 – Fraktion 2 voller + Unterstadt voll: 4 Bauerndörfer (Silberacker, Lichterau, Moorhof, Sternenfeld) mit Bauern/Feldern/Tieren, 20 neue Quests (sq63_*), 6 neue Angel-Teiche, mehr Kreaturen draußen (Spawn-Punkte beim Port auf trocken + außerhalb der Safe-Zonen korrigiert); Unterstadt so voll wie Grauwacht (Markt/Händler, Wohngebiet mit Familien, Pferde, alle Berufe, begehbare Berufshäuser mit Meister/Lehrling drinnen); Zugfahrten nur über Schaffner-NPC pro Gebiet (Mila/Bram/Nyra/Rhea) mit Geschichte zum Fraktionsland, keine Fahrt mehr per E am Posten; Questtext automatisch vorgelesen, Vorlesen-Button bei allen NPCs (force), NPC-Stimmen/Sätze/Tipps abwechslungsreicher, Gesichter besser geformt; tote Wachen fallen um, bleiben liegen, reden nicht mehr (kein Dialog/E-Punkt/Grüße/Marker/Minimap), Respawn 90 s.
- Wachen: 36 Guard-Zonen, 96 zusätzliche Wächter, Level je Siedlung identisch (Anfangsgebiet 10, Sturmlande Rotsegel 10 bis Klingenhafen 35, Bauerndörfer 12/18/20/25), tötbar, Salzhafen wieder Sonnenbund (nicht Sturmklinge), Tiefenstadt neutral. Neue Sturmklinge-Charaktere starten in Klingenhafen; Spielstände in den Sturmlanden werden nicht mehr nach Grauwacht resettet, verletzte Stände landen in der eigenen Hauptstadt; sq62-Questziele jetzt korrekt skaliert; Klingenhafen-Dienste (Stall/Barbier/Makler/Lager/Markt) ergänzt.
- Technik: Sturmlande-Gelände-Mesh + Höhenkarte/Wasser nach Süden erweitert (Höhenkarten-Texel gröber, N=1536 bleibt), Höhen-Memo-Schlüssel gefixt, enterableHouses-Skalierung nur für Oberwelt (Unterstadt x=4000 bleibt). Audio 499 Zeilen extern `voice-audio-1..8.js?v=64`, vertonte Zeilen haben Vorrang, neue NPCs/Quests ohne vertonte Zeile liest die deutsche Browser-Stimme vor (je NPC eigene Tonhöhe/Tempo), Editor bleibt audiofrei. Cloud-Overlay genau einmal, keine Sponsoren, Startbild gleiches Motiv 1600×900 WebP q62 (Upload-Limit, wie Stufe 60), Start-Intro/Entwickler boses & GeForce008 bleibt, Menü wie vorher, kein WebGPU/Auto-Qualität/Artifact-Tunnel.
- Tests: Typecheck grün, neue `test:stufe63` (18 Checks) + `test:stufe64` (19 Checks), alle quellcode-Tests grün, Root-Tests grün bis auf schon auf Basis rote Alt-Editor-Tests (v1.9/v1.9.2–v1.9.7, v1.9.12–v1.9.14, auswahl-puls, collider, mauern-festung), Schutz-Check `index.html` 17/17.
- Ehrlich: Fraktion 4 noch nicht gebaut, Mitspieler simuliert (echtes Multiplayer braucht Dedicated Server), neue NPCs nicht eigens vertont, Rainers Sichtprüfung/FPS auf seinem PC offen, Download-Link noch alt. Editor-Sync auf Stufe 64 ist Sache der anderen KI (Editor v1.9.15 zeigt Spielstand Stufe 62).

## 2026-12-19 – Editor v1.9.15 Sync auf Spiel v6.2.1 / Stufe 62 (Ronny + Muse, nur Editor, LIVE)

- Basis frischer main-Head `a208dc8` (Spiel v6.2.1/Stufe 62, Editor v1.9.14; Sync startete auf `05ed02b` v6.2, Head vor Bau erneut geprüft und auf v6.2.1 nachgezogen). Ronny ausdrücklich: „Ja, Repo-Code ausführen und Editor-Sync bauen“. Ronny-Regel 2026-12-16: Editor immer auf Stand der aktuellen Spielversion halten.
- Editor aus aktuellem `quellcode/` neu gebaut (`bun run build:einzeldatei`, nur `dist/editor.html` als `editor.html` übernommen): Mondlande-Deko Stufe 62 (Mondlaternen, Kristalle, Schilder), Stadtwächter mit Level, neue Questgeber/Bewohner/Gegner und Menü-/Wachen-Fix v6.2.1 sind jetzt auch im Editor sichtbar. Keine neuen Bauplan-Katalog-Einträge in Stufe 62, deshalb keine neuen Palette-Objekte; Kollisionen/stabile IDs/`editorDeleted` kommen aus dem aktuellen Quellcode mit. `EDITOR_VERSION` v1.9.15 (`editorBoot.ts` quellcode + Root-Spiegel), Versions-Checks der Stufe-48/49/50/51/52/53/55/56/57/58/59/60/61/62- und Koord-Perf-Tests auf v1.9.15 gehoben, neuer Test `scripts/test-editor-v1915.ts`.
- Spiel unverändert: `index.html`, `GAME_VERSION` v6.2.1, `quellcode/package.json`, `welt-overrides.json` und Audio nicht angefasst. Lokale Testkopie Editor v1.10.0 NICHT veröffentlicht. Editor ohne Audio (kein `voice-audio`), Editor-Marker vorhanden, kein Artifact-Tunnel, keine Auto-Qualität.
- Prüfung: Typecheck, Editor v1.9.15, Editor-Boot, Löschungen, Stufe 62/61, Koord-Perf, Bauplan-Fenster grün, Schutz-Check `index.html` 17/17 (Audio 499 extern ?v=621, Cloud einmal, Löschungen 1144). Sichtprüfung Ronny offen (Editor öffnen, Mondlande/Noctara und Stadtwächter ansehen).

## 2026-12-19 – Spiel v6.2.1 / Stufe 62 Fix (Muse, Rainer)
- Basis: main 05ed02b (Stufe 62 live, Editor v1.9.14). Spiel-Fix, KEINE Editor-Version. editor.html/welt-overrides.json/rust unverändert. Backup backup/stufe-62.
- Rainer: „du hast da nichts geändert wollte den hintergrund nicht das menü ändern“ + „Hintergrund besser machen, Menü wieder wie vorher“ + „Wachen in Gebieten tötbar machen“.
- Menü-Hintergrund neu: grüne Wiese, Steinplatz, Fachwerkhäuser, Turm, Tannen/Laub-/Blütenbäume, Berge mit Schnee, Wolken, Laternen/Banner/Zaun/Blumen; Held größer rechts (Kamera 9,5 m statt 14, weniger Versatz). Kein grauer Hügel mehr.
- Menü wieder wie vorher: Server-/Charakterliste statt Karten-Raster.
- Stadtwächter in allen Gebieten tötbar: Nahkampf, Schuss und Flächenzauber treffen Wachen (HP je Level), angegriffene Wache + Kollegen der Siedlung wehren sich 45 s, Tod gibt XP/Gold, Respawn nach 90 s am Posten; auch Gegner können Wachen töten. Tiefenstadt bleibt neutral (kein Kampf dort).
- Audio 499 extern ?v=621, Cloud einmal, Schutz-Check 17/17, alle quellcode-Tests grün, test-stufe62 mit Hintergrund-/Wachen-Checks.
- Ehrlich: Fraktion 3/4 offen, Mitspieler simuliert, neue NPCs unvertont, Sichtprüfung/FPS Rainer offen, Download-Link alt.

## 2026-12-19 – Spiel v6.2 / Stufe 62 (Muse, Rainers Auftrag: Repo-Build + Tests, dann live)
- Basis: main c41e06e (Spiel v6.1.1 Start-Intro Entwickler boses & GeForce008, Editor v1.9.14, Rust). Spiel-Stufe, KEINE Editor-Version. editor.html, EDITOR_VERSION, welt-overrides.json, rust/**, Launcher unverändert. Backup-Branch backup/stufe-61.
- Rainers Feedback: Fraktion 2 voller wie Fraktion 1 (eigener Stil, keine Kopie), kein Schaden aus der Luft, mehr Stadtwächter mit Level, Sponsoren-Tafel komplett weg, Startbild/Intro bleibt, Menü danach überarbeiten.
- Mondlande viel voller: Silberbirken, Mondblumen-Wiesen, Büsche, Kristalle, Felsen, Mondlaternen an allen Straßen, Banner/Fackeln/Blumenkübel/Kisten in jeder Siedlung, Feldzäune, Gebiets-Schilder mit Wächter-Level (buildMondlande62, instanziiert + Radius-Laden).
- Rund 70 neue Gegner draußen vor den Siedlungen (72 Spawn-Punkte, Level 3–30 steigend je Gebiet; Städte/Dörfer feindfrei), 18 neue Quests in 4 Reihen, 6 neue Questgeber, 8 neue Bewohner.
- KEIN Schaden aus der Luft: Stadtwächter sind echte sichtbare NPCs, Level über dem Kopf, alle Wächter einer Siedlung identisch (23 Siedlungen: Anfangsgebiet Grauwacht/Silberhain Level 10, weiter draußen höher, Noctara/Kristalldorf 35, Auralia 40); 63 zusätzliche Wächter patrouillieren, kommen bei fremder Fraktion sichtbar her, warnen 8 Sekunden und greifen dann selbst an (Nahkampf + sichtbarer Schuss aus der Hand).
- Sponsoren komplett entfernt (Partner-Seite, Sponsor-Fenster, Hilfe-/Credits-Abschnitte; sponsors.ts enthält nur noch Version/Entwickler/Ladetipps, geforce008Logo.ts ungenutzt liegen gelassen). Start-Intro Entwickler boses & GeForce008 bleibt, danach direkt Hauptmenü. Menü: Account → Charakter → Server als Karten, keine Textwand.
- Getrennte Fraktions-Maps, Westmeer-Sperre, Zug durch Tiefenstadt, Tiefenstadt neutral bleiben. Audio 499 extern ?v=62, Cloud-Overlay genau einmal, keine Auto-Qualität, kein WebGPU.
- Ehrlich: Fraktion 3/4 noch nicht gebaut, Mitspieler simuliert, neue NPCs nicht eigens vertont, Rainers Sichtprüfung (Deko/Wächter/FPS) offen, Download-Link noch alt.
- Tests: Typecheck grün, test:stufe62 neu (21 Checks), Intro/Stufe 41/47–61 + Hauptmenü/Menü/Lazyload/Ladescreen/Koord-Perf/Stadt-Perf/Perf60/Bauplan/Schiffe/Merge/Editor-Boot/Löschungen/Engine60 grün, Schutz-Check 17/17.

## 2026-12-19 – Spiel v6.1.1 Start-Intro Entwickler (Ronny + Muse, nur Spiel)

- Ronny-Auftrag: Live-Version ohne Rust, Intro beim Start vom Spiel, Entwickler stehen dort: boses und GeForce008. Basis-Head `90d6e21` (Rust v0.8.0, Spiel Stufe 61/v6.1, Editor v1.9.14).
- Neues Start-Intro vor Account/Charakter/Server: AURALIS groß, darunter „Entwickler boses & GeForce008“, ca. 3,4 s, per Klick/Taste/Weiter überspringbar, danach direkt Hauptmenü. Kein Weltbau während Intro (Map erst nach Charakter + Server). Partner-Seite bleibt über Hauptmenü erreichbar (keine Auto-Sequenz Splash → Partner mehr). „Produktion von Boses“ auf „Produktion von boses & GeForce008“ angeglichen (Menü, Credits, Partner, Sponsoren).
- Versionen: Spiel v6.1.1/Stufe 61 (`GAME_VERSION` quellcode + Root-Spiegel, `quellcode/package.json` 6.1.1), Audio 499 extern `voice-audio-1..8.js?v=611`, Cloud-Overlay genau einmal, Editor/editor.html + welt-overrides unverändert, kein Editor-Button/Audio im Editor, keine Auto-Qualität/WebGPU.
- Prüfung: Typecheck, neuer `test:intro` 14 Checks, Stufe 61/50, Hauptmenü, Editor-Boot, Schutz-Check 17/17, Screenshots Desktop/Handy + Menü nach Intro selbst angesehen. Sichtprüfung Ronny offen.

## 2026-12-19 – Editor v1.9.14 Sync auf Spiel v6.1 / Stufe 61 (Ronny + Muse, nur Editor, LIVE)

- Basis frischer main-Head `8c39e87` (Stufe 61 / v6.1 getrennte Fraktions-Maps + FPS-Hotfix Stufe 61 von deinemama677, Editor v1.9.13). Ronny-Regel 2026-12-16: Editor immer auf Stand der aktuellen Spielversion halten (Dauer-Freigabe Editor-Sync).
- Editor aus aktuellem `quellcode/` neu gebaut (`bun run build:einzeldatei`, nur `dist/editor.html` als `editor.html` übernommen): Mondbahnhof Noctara, Kristalldorf, Silberhain und alle Inhalte bis v6.1 inkl. FPS-Hotfix sind jetzt auch im Editor sichtbar. Keine neuen Bauplan-Katalog-Einträge in Stufe 61 (`bauplanKatalog.ts` unverändert), deshalb keine neuen Palette-Objekte; Kollisionen/stabile IDs/`editorDeleted` kommen aus dem aktuellen Quellcode mit. `EDITOR_VERSION` v1.9.14 (`editorBoot.ts` quellcode + Root-Spiegel), Versions-Checks der Stufe-48/49/50/51/52/53/55/56/57/58/59/60/61- und Koord-Perf-Tests auf v1.9.14 gehoben, neuer Test `scripts/test-editor-v1914.ts`.
- Spiel unverändert: `index.html`, `GAME_VERSION` v6.1, `quellcode/package.json` und `welt-overrides.json` nicht angefasst. Editor ohne Audio (kein `voice-audio`), Editor-Marker vorhanden, kein Artifact-Tunnel, keine Auto-Qualität.
- Prüfung: Schutz-Check `index.html` auf Basis-Head 17/17 (1326 m, PBR, Audio 499 extern ?v=61, Cloud einmal, Save v1+v2, Editor-Overrides/Löschungen 1144, Batching/Shader, kein Artifact/WebGPU/Auto-Qualität), kein Rückschritt. Tests: Typecheck, Editor-Boot, Löschungen, Stufe 61/60 (quellcode), Koord-Perf, Bauplan-Fenster, Editor v1.9.14 grün. Sichtprüfung Ronny offen (Editor öffnen, Kristalldorf/Silberhain/Mondbahnhof ansehen).

## 2026-12-19 – Editor v1.9.13 Sync auf Spiel v6.0 / Stufe 60 (Ronny + Muse, nur Editor, LIVE)

- Basis frischer main-Head `b994b49` (Stufe 60 / v6.0 Mondlande/Noctara von deinemama677, Editor v1.9.12). Ronny ausdrücklich: „Ja, mach beides“ (Editor-Sync + Rust-Texturen nachladen). Ronny-Regel 2026-12-16: Editor immer auf Stand der aktuellen Spielversion halten.
- Editor aus aktuellem `quellcode/` neu gebaut (`bun run build:einzeldatei`, nur `dist/editor.html` als `editor.html` übernommen): Mondlande/Noctara (Stufe 60), größere Städte/Deko (Stufe 58) und alle Inhalte bis v6.0 sind jetzt auch im Editor sichtbar statt altem v1.9.12-Stand ohne Mondlande. Keine neuen Bauplan-Katalog-Einträge in Stufe 58–60 (`bauplanKatalog.ts` unverändert), deshalb keine neuen Palette-Objekte; Kollisionen/stabile IDs/`editorDeleted` kommen aus dem aktuellen Quellcode mit. `EDITOR_VERSION` v1.9.13 (`editorBoot.ts` quellcode + Root-Spiegel), Versions-Checks der Stufe-48/49/50/51/52/53/55/56/57/58/59/60- und Koord-Perf-Tests auf v1.9.13 gehoben, neuer Test `scripts/test-editor-v1913.ts`.
- Spiel unverändert: `index.html`, `GAME_VERSION` v6.0, `quellcode/package.json` und `welt-overrides.json` nicht angefasst. Editor ohne Audio (kein `voice-audio`), Editor-Marker vorhanden, kein Artifact-Tunnel, keine Auto-Qualität.
- Prüfung: Schutz-Check `index.html` auf Basis-Head 17/17 (1326 m, PBR, Audio 499 extern ?v=60, Cloud einmal, Save v1+v2, Editor-Overrides/Löschungen 1144, Batching/Shader, kein Artifact/WebGPU/Auto-Qualität), kein Rückschritt. Tests: Typecheck, Editor-Boot, Löschungen, Stufe 60/59/58, Koord-Perf, Bauplan-Fenster, Editor v1.9.13 grün. Sichtprüfung Ronny offen (Editor öffnen, Noctara/Mondlande ansehen).

## 2026-12-19 – FPS-Hotfix Stufe 61 (Rainer + Muse, nur Spiel)

- Nachtrag: Fern-Updates (Gegner/NPCs/Tiere) mit dt×3/dt×8 skaliert, damit sie nicht in Zeitlupe laufen.

- Rainer: „FPS/Lag beheben, FPS im Keller“. Im Muse-Spiel war die Hauptursache: Radius-Laden galt in den Mondlanden als Instanz (x < −1000) und zeichnete dort die ganze Welt; dazu Quest-Marker pro NPC neu berechnet, alle Gegner/NPCs/Tiere jeden Frame, Zone/Boss-Balken jeden Frame, Ultra bis 2,5× Supersampling + 4096er Schatten. Behoben: Radius-Laden in Mond-/Nordlanden an, Marker einmal, Fern-Updates gestaffelt (8. Frame), Zone 5×/s, Boss-Balken ~8×/s ohne Sort-Allokation, Namensschilder 12. Frame, Auto-Auflösung bei Lag bis 62 %, Pixel-Caps Ultra 2,0/Hoch 1,75, Schatten Ultra 3072, HUD/Minimap 4×/s.
- Im Repo waren Radius-Laden (inkl. Mondlande), Fern-Gates und Schatten-Taktung schon drin; übernommen: Namensschilder 12. statt 6. Frame, Wachen-Scan 6. Frame, Gruß-/Blasen-Fade nur nah, Quest-Marker-Fade 3. Frame + unsichtbare Gruppen überspringen, HUD/Minimap 250 ms statt 200 ms. Keine Grafik-Qualität gesenkt, keine Auto-Qualität im Repo.
- Tests: Typecheck, test:stufe61 (30 Checks), test:stufe60 grün, Schutz-Check 17/17, Audio ?v=61, Editor v1.9.13 unverändert. Offen: Rainers FPS-Prüfung auf seinem PC (Zahl bitte melden).

## 2026-12-19 – Stufe 61 / v6.1 Getrennte Fraktions-Maps, nur Zug durch die Unterstadt (Rainer + Muse, nur Spiel)

- Basis frischer main-Head `8ace8c4` (Spiel v6.0 Stufe 60, Editor v1.9.13, Rust-Texturen; `KI-ANLEITUNG.md` + `HOTFIXES.md` frisch gelesen, Head vor Upload erneut geprüft), Backup-Branch `backup/stufe-60` auf `8ace8c4`, Staging-Branch `stufe-61`. Rainer hat Stufe 60 angesehen und korrigiert: kein Rüberschwimmen von Fraktion zu Fraktion, keine geteilte Map (Fraktion 1 nur ihre Map, Fraktion 2 nur ihre Map, Unterstadt eigene extra Map), Wechsel nur per Zug durch die neutrale Unterstadt, Wachen greifen fremde Fraktionen an, Fraktion 2 wie Fraktion 1 aufgebaut aber eigener Stil, keine Kopie. Danach ausdrücklich „Repo-Build und Tests ausführen und Stufe 61 live bringen“. Editor (`editor.html` v1.9.13), `welt-overrides.json` und `rust/**` unverändert, Editor-Version bleibt v1.9.13 (Editor-Sync ist getrennter Schritt). Gemeinsame Dateien `engine.ts`/`App.tsx`/`state.ts` nur im Spiel-Teil geändert, Root-Spiegel `src/` synchron.
- Getrennte Maps (`MAP_DEFS`/`mapIdAt`/`sameMap` in `state.ts`, Laufzeit-Koordinaten): Auralis (Map 1, roh x −470…980), Mondlande (Map 2 Nachtwacht, roh x −1450…−470), Tiefenstadt (eigene Map, Instanz x 3760…4240/z 1910…2390). Weltkarte (M) und Minimap zeigen per CSS-Crop/Filter nur die aktuelle Map (andere Fraktions-Map dunkel + rote Westmeer-Linie auf der Minimap, Tiefenstadt schematischer Stadtplan mit Vierteln + Hauptbahnhof, Instanz zeigt Eingangs-Map, Questziel auf anderer Map wird als Zug-Hinweis gezeigt statt Marker). Schnellreise nur innerhalb der Map.
- Kein Schwimmen/Schiff: Westmeer-Sperre roh x = −470 über die ganze Kartenhöhe (Bewegungs-Clamp beide Richtungen, auch reitend/springend, nicht nördlich/südlich herum; rote Bojenlinie + Warnschilder, Toast gedrosselt; Admin-Fliegen bewusste Ausnahme). Schiff Salzhafen ↔ Mondhafen gestrichen (`salz-mond`/`mond-salz`/`shipTravelMond` entfernt, Stege bleiben Angel-/Aussichtsstege mit Erklärung `explainNoShipMond`), übrige Fähren (Pirateninsel/Yumara) bleiben. Einziger Weg: Zug Grauwacht ↔ neutrale Tiefenstadt kostenlos + Mondzug Hauptbahnhof Tiefenstadt ↔ Mondbahnhof Noctara 60 Gold (`MOND_TRAIN_PRICE`, Goldprüfung, Ankunft roh −1020/58 bzw. Hauptbahnhof, Quest-Events, Fremd-/Heimat-Toast).
- Wachen greifen fremde Fraktionen an (`GUARD_ZONES`/`guardZoneAt`, 8 s Warnung + Gnadenfrist, dann Wach-Schuss alle 1,6 s vom nächsten Posten, `factionGuard`): Mondlande-Siedlungen Noctara/Mondhafen/Silberdorf/Sternenau/Schattenlager/Kristalldorf/Silberhain/Mondbahnhof gegen Sonnenbund + Sturmklinge; Map 1 Grauwacht/Auralia/Salzhafen gegen Nachtwacht (Sonnenbund + Sturmklinge teilen sich vorerst Map 1). Normale Feinde bleiben aus Städten/Dörfern/Quest-Gebieten draußen (Stufe 57), Tiefenstadt neutral ohne Guard-Zone.
- Fraktion 2 ausgebaut, silber-violett, keine Kopie (`buildMondlande61` vor Vegetation/Skalierung, Bau roh): Mondbahnhof Noctara südlich der Hauptstadt (Bahnsteig/Gleise/Tunnel/Zug), Bergdorf Kristalldorf (roh −1220,−180) und Fischerdorf Silberhain (roh −700,−80) mit Stationen/Gasthaus/Schrein/Lager/Marktständen/Bewohnern, Mondhafen/Silberdorf/Sternenau/Schattenlager dichter, Straßen/POIs/Safe-Zones/Plateaus/dryTowns für neue Orte, 16 neue Quests (Dorfleben Silberküste, Hafenleben Mondhafen, Sternenau, Kristalldorf, Mond-Dungeons, Zug-Quest), neue Kreaturen Silberhirsch/Silberkrabbe/Mondbär/Schatteneber/Kristallspinne (alle draußen vor Siedlungen), 3 eigene Dungeons Schattenkatakomben Lv. 14 (Eingang roh −1120,70, Zentrum 4000/1820), Kristallminen Lv. 20 (roh −1310,−250, Zentrum 4000/−1540), Archiv der Leere Lv. 28 (roh −1260,−520, Zentrum 4000/3080) mit Themen/Deko/Fallen/Bossen – insgesamt 9 Expeditionen.
- Keine Map-Sprünge: Dungeon-/Raidfinder + mutierte Expeditionen nur von Eingangs-Map (Panels zeigen Eingangs-Map, Button gesperrt), Gildenhalle/Story-Finale/Duell/Arena/Außenposten-Rush/Gebietskrieg nur Map 1 (`requireMap1`), Makler-Besichtigung + Rücktransport + Hinzoomen, Haus-/Gasthaus-Teleport, „Vor die Tür“, Respawn (Gasthaus/Schrein nur gleiche Map, Fallback Hauptbahnhof), Kopfgeld und Dungeon-Leave-Fallback bleiben auf derselben Map.
- Versionen: Spiel v6.1/Stufe 61 (`GAME_VERSION` quellcode + Root, `quellcode/package.json` 6.1.0, 3 neue Ladetipps), Audio 499 Zeilen extern `voice-audio-1..8.js?v=61` (unverändert übernommen, Editor ohne Audio), Cloud-Overlay genau einmal, Perf-Hotfixes im Quellcode erhalten, Startbild unverändert („Produktion von Boses“). Live-`index.html` frisch aus aktuellem `quellcode/` gebaut (Bun-Einzeldatei + Cloud-/Voice-Segmente wie Stufe 60), kein Artifact-Bundle.
- Tests: Typecheck grün, neuer `test:stufe61` (30 Checks: Map-Defs/Grenze, kein Schiff, Mondzug 60 Gold, Guard-Zonen beidseitig + Tiefenstadt neutral, neue Orte/Dienste/Gasthäuser/Schreine, 16 Quests mit Gebern/Zielen, 3 Dungeons/Eingänge/Zentren, Gelände trocken, Karten-/Teleport-Gates, Spielstand Kristalldorf, quellcode + Root) + Stufe 60/59/58/57/56/55/53/52/51/50/49/48/47/41, Engine60, Editor-Boot/Audit/Layout/Menüs/Extras, Löschungen (quellcode), Hauptmenü, Menü, Lazyload, Ladescreen, Koord-/Stadt-Perf, Perf60, Bauplan(-Fenster), Schiffe, Objekt-Merge grün (Versions-/Zähl-Erwartungen auf v6.1/31 Dienste/Wachen-Stufe-61 angepasst); Pre-Live-Sweep: alle 76 Questgeber vorhanden, 58 Kill-Ziele vorhanden, neue Gegner trocken + außerhalb Safe Zones, alle 9 Dungeon-Eingänge trocken, Mondbahnhof-Ankunft trocken; `node --check` Cloud-/Voice-Segmente ok; Schutz-Check 17/17 (Audio 499 extern ?v=61, Cloud einmal, Editor-Overrides/Löschungen 1144). Ehrlich vorbestehend rot wie Stufe 60: `test-mauern-festung` 4 Checks, `test-collider` 5 Checks, `test-auswahl-puls` 1 FAIL (alte Editor-/Versions-Erwartungen), Editor-Versions-Tests lokal rot wegen alter lokaler `editor.html`-Kopie (auf GitHub v1.9.13, nicht angefasst), Root-Spiegel-Tests ab Stufe 55 lokal nicht lauffähig (`texturen` nur in `quellcode/`), `tools/test-cloud.mjs`/`smoke.mjs` lokal ohne jsdom nicht lauffähig. Offen: Rainers Sichtprüfung (Westmeer-Bojen, Mondzug beide Richtungen, getrennte Karten, Wachen beidseitig, Kristalldorf/Silberhain, Dungeons, FPS), Fraktion 3/4 noch nicht gebaut, neue NPCs nicht eigens vertont, Mitspieler simuliert, Download-Link nicht aktualisiert.

## 2026-12-18 – Stufe 60 / v6.0 Fraktion 2: Mondlande der Nachtwacht (Rainer + Muse, nur Spiel, LIVE)

- Basis frischer main-Head `388f4d5` (Spiel v5.9 Stufe 59, Editor v1.9.12; `KI-ANLEITUNG.md` + `HOTFIXES.md` frisch gelesen, Head vor Upload erneut geprüft), Backup-Branch `backup/stufe-59` auf `388f4d5`, Staging-Branch `stufe-60`. Rainer: „Ja, Fraktion 2 starten, langsam und richtig, erst testen dann live“, danach ausdrücklich „Repo-Build und Tests ausführen und Stufe 60 live bringen“. Editor (`editor.html`, Blob `55e4cd1`) und `welt-overrides.json` (Blob `00189b46`) unverändert, Editor-Version bleibt v1.9.12 (Editor-Sync auf Mondlande ist Ronnys Bereich). Gemeinsame Dateien `engine.ts`/`App.tsx`/`state.ts`/`karte.ts` nur im Spiel-Teil geändert, Root-Spiegel `src/` synchron.
- Fraktion 2 gestartet (Rainers Weltidee 2026-12-17: 4 Fraktionen, jede eigene große Map, feindlich, schwer zu erreichen aber erreichbar, kein leichtes Portal): Die Nachtwacht hat ihre eigene Map im Westen, die Mondlande (roh x −1400…−560, z −700…260, ca. 840 × 960 m Land, Laufzeit 1,7×). Hauptstadt Noctara, Stadt der tausend Laternen (roh −1020,−40, Mauer R=88 roh/176 m, 4 Tore, 8 Türme, Archivplatz, Mondmarkt, alle 10 Stationen +45 %, Gasthaus „Zur Silberlaterne“, Mondstall, Barbier, Makler, Lagerhaus, 12 Wohnhäuser), Hafenstadt Mondhafen, Dorf Silberdorf, Mondwald, Mondsee mit Angelplatz + Wasserfläche, Sternenau, Mondspitze, Schattenmoor + Schattenlager, Kristallberge, Leerenruinen, Silberküste, Weltboss Selunara (Level 35). Straßennetz, Schreine, Gasthäuser, POIs/Zonen/Regionen (Silberküste/Noctara/Sternenlande/Schattenlande, Halter Nachtwacht), Sammelknoten, Landschaft instanziiert in Radius-Chunks (keine Wildvegetation in Städten, Wege/Türen/Wasser frei).
- Erreichbar nur per Schiff: großer West-Steg in Salzhafen (roh −222,136) ↔ Mondhafen-Kai (roh −640,248), 120 Gold je Richtung (`shipTravelMond`, Goldprüfung, Ankunfts-Toasts je Fraktion). Neue Nachtwacht-Charaktere starten in Noctara (Schrein/Karte dort), bestehende Charaktere behalten Position/Schreine; Nachtwacht-Hauptstadt/-Spawn/-Territorium von Ruinen von Karath auf Noctara umgestellt, Fraktionstexte angepasst.
- Feindlich wie bestellt: Noctara verteidigt sich – fremde Fraktionen bekommen eine Warnung mit 8 s Gnadenfrist, danach schießen die Stadtwachen von den Türmen/Toren (`factionGuard`-Projektile treffen auch in der sicheren Zone). Das ist die einzige Ausnahme: Alle alten Städte bleiben feindfrei wie Stufe 57, auch Mondhafen/Silberdorf/Sternenau/Schattenlager sind friedlich, alle Quest-Ziele/Gegner stehen draußen vor den Toren (Mondwolf bis Leerenwächter, Level 3–30).
- 18 neue Quests (Ketten `mondlande` mond1–14 + `stadtleben-noctara` 1–4, Level 1–35, neue Questgeber Archivarin Selene, Hauptmannin Vespera, Mira Silber, Ondine Mond, Seherin Luma, Rhea, Aya, Fia, Liora Mond), 2 neue Angelplätze (Mondsee/Mondhafen-Kai), Dienste/Lagerhäuser Noctara + Mondhafen, Aussichtspunkte.
- Welt-Technik mitgewachsen: Gelände-Mesh roh 2750 × 1300 (Zentrum roh −100,−225), Höhenkarte/Shader-UV, Wasserfläche, Wolken 52 über ganzer Welt, Radius-Laden/Editor-Grenzen bis Laufzeit x −2450, Spieler-Clamp roh x −1430, Weltkarte/Minimap roh x −1450…980 (2430 m, Mondlande silber-violett, Mondsee-Wasser), Karten-Fog-Grenze `MAP_BOUND_MIN_X` −1450 roh bei unverändertem Zellen-Ursprung (alte aufgedeckte Zellen bleiben), Spielstand-Validierung lässt Mondlande-Positionen stehen (Instanzen resetten weiter), Zone Westmeer.
- Versionen: Spiel v6.0/Stufe 60 (`GAME_VERSION` quellcode + Root, `quellcode/package.json` 6.0.0), Audio 499 Zeilen extern `voice-audio-1..8.js?v=60` (unverändert übernommen, Editor ohne Audio), Cloud-Overlay genau einmal, Perf-Hotfixes im Quellcode erhalten. Live-`index.html` frisch aus aktuellem `quellcode/` gebaut (Bun-Einzeldatei), kein Artifact-Bundle. Startbild gleiches Bild 1920×1080, WebP-Qualität 74 (~100 KB kleiner, sonst HTTP 413 beim Connector-Upload wie Stufe 57 Logo).
- Tests: Typecheck grün, neuer `test:stufe60` (27 Checks inkl. Gelände trocken/Wasser, Schiff 120 Gold, Beschuss-Logik, Spielstand in Noctara, Karte, quellcode + Root) + Stufe 59/58/57/56/55/53/52/51/50/49/48/47/41, Engine60, Editor-Boot, Löschungen, Hauptmenü, Menü, Lazyload, Ladescreen, Koord-Perf, Stadt-Perf, Perf60, Bauplan(-Fenster), Schiffe, Objekt-/Welt-Overrides-Merge grün (Versions-/Zähl-Erwartungen auf v6.0/27 Dienste/Wolken 52/Radius −2450/Karte 2430 angepasst); `node --check` Bundle + Cloud + Voice ok; Schutz-Check 17/17. Ehrlich vorbestehend rot wie Stufe 59: `test-mauern-festung` 4 Checks, `test-collider` 5 Checks, `test-auswahl-puls` 1 FAIL (Editor v1.8.5-Erwartung), `test-editor-v1912` lokal 2 FAIL wegen alter lokaler `editor.html`-Kopie (auf GitHub v1.9.12, nicht angefasst), `tools/test-cloud.mjs`/`smoke.mjs` lokal ohne jsdom nicht lauffähig. Offen: Rainers Sichtprüfung (Noctara/Schiff/Quests/Beschuss/FPS), neue NPCs nicht eigens vertont, Mitspieler simuliert, Download-Link nicht aktualisiert, Fraktion 3/4 später.

## 2026-12-18 – Stufe 59 / v5.9 Erst getestet, dann live (Rainer + Muse, nur Spiel, LIVE)

- Basis frischer main-Head `4403251` (Spiel v5.8 Stufe 58, Editor v1.9.12; `KI-ANLEITUNG.md` + `HOTFIXES.md` frisch gelesen, Head vor Upload erneut geprüft), Backup-Branch `backup/stufe-58` auf `4403251`, Staging-Branch `stufe-59`. Rainer: „Hör auf zu schlampen“ + „Erst testen dann live stellen“ + „Langsam und richtig und nicht ich konnte nicht … du kannst!!!!!“, danach ausdrücklich „Repo-Build und Tests ausführen und Stufe 59 live bringen“. Editor (`editor.html`, Blob `55e4cd1`) und `welt-overrides.json` (Blob `00189b46`) unverändert, Editor-Version bleibt v1.9.12. Gemeinsame Dateien `engine.ts`/`App.tsx`/`state.ts` nur im Spiel-Teil geändert, Root-Spiegel `src/` synchron.
- Großer Testlauf VOR dem Livegang (im Muse-Spiel + hier im Repo nachgeprüft): alle 272 Quests (IDs/Ziele/Geber), Städte/Dörfer feindfrei, Weltbosse draußen, Gelände endlich, Angelplätze, Spielstand-Härtetests, Account/Anmeldung + Server-Aktionen in der Sandbox (Registrieren, falsches Passwort abgelehnt, Charakter speichern/laden, fremde Session bekommt null, erneuter Login ok), XP-Simulation, Typecheck Client+Server bzw. Quellcode.
- Funde behoben: 4 Angelplätze ohne Wasser im Wurfradius ans echte Ufer gerückt (roh Südmeer-Küste 48,104→133; Tiefwasser 64,104→136; Kai Sturmhafen z182→176; Kai Yumara z182→171; Wurfsuche Laufzeit r≤6→10 m), 3 Feinde standen im Wasser/Meer und stehen jetzt trocken (roh Moorwächter 196,108→192,94; Moorschamane 196,108→204,92; Hauptmann der Tempelwächter 190,286→196,272), kaputte Spielstände lassen den Charakter nicht mehr abstürzen (`normalizeState`: Container defensiv neu angelegt, Gold nie negativ, Inventar nur bekannte Items mit positiver Menge, HP/Mana in gültige Grenzen geklemmt, aktive Waffe/Fraktion repariert), Levelverlauf spät flacher (XP-Kurve `late²×18→×5`, früh unverändert langsam: alle einmaligen Quests + Kills reichten nur bis ca. Level 34, der Tiefenherz-Raid ab 38/empfohlen 40 war nur mit ~1500 Extra-Kills erreichbar), Tasten 5/6 bleiben frei (reserviert, kein Dodge/Block darauf; Ausweichen Leertaste, Blocken rechte Maustaste unverändert).
- Versionen: Spiel v5.9/Stufe 59 (`GAME_VERSION` quellcode + Root, `quellcode/package.json` 5.9.0), Audio 499 Zeilen extern `voice-audio-1..8.js?v=59` (unverändert übernommen, Editor ohne Audio), Cloud-Overlay genau einmal, Perf-Hotfixes im Quellcode erhalten. Live-`index.html` frisch aus aktuellem `quellcode/` gebaut (Bun-Einzeldatei), kein Artifact-Bundle.
- Tests: Typecheck grün, neuer `test:stufe59` (10 Checks inkl. Gelände-Wasser/Trockenheit + kaputtem Spielstand echt durch `normalizeState`, quellcode + Root) + Stufe 58/57/56/55/53/52/51/50/49/48/47/41, Engine60, Editor-Boot, Löschungen, Hauptmenü, Menü, Lazyload, Ladescreen, Koord-Perf, Stadt-Perf, Perf60, Bauplan(-Fenster), Schiffe, Objekt-/Welt-Overrides-Merge grün (Versions-Erwartungen auf v5.9/5.9.0 gehoben); `node --check` Bundle + Cloud + Voice-Dateien ok, Audio-Zählung extern 499; Schutz-Check 17/17. Ehrlich vorbestehend rot wie Stufe 58: `test-mauern-festung` 4 Checks, `test-collider` 5 Checks (alte Erwartungen), `test-editor-v1912` lokal 2 FAIL wegen alter lokaler `editor.html`-Kopie (auf GitHub v1.9.12, nicht angefasst; Spiel-Check v5.9/?v=59 darin grün), `tools/test-cloud.mjs`/`smoke.mjs` lokal ohne jsdom nicht lauffähig. Offen: Rainers Sichtprüfung im Spiel, neue NPCs nicht eigens vertont, Mitspieler simuliert, Download-Link nicht aktualisiert.

## 2026-12-18 – Stufe 58 / v5.8 Schöner, mehr Deko, mehr Leben, größer (Rainer + Muse, nur Spiel, LIVE)

- Basis frischer main-Head `391bb66` (Spiel v5.7 Stufe 57, Editor v1.9.12, Rust v0.6.0; `KI-ANLEITUNG.md` + `HOTFIXES.md` frisch gelesen, Head vor Upload erneut geprüft), Backup-Branch `backup/stufe-57` auf `391bb66`, Staging-Branch `stufe-58`. Rainer: „Landschaft gefällt mir noch immer nicht, es fehlt Deko, größere Städte, es muss mehr, mehr, mehr sein“ + „Mach Landschaft und Städte viel schöner, mehr Deko, mehr Leben, größer“, danach ausdrücklich „Repo-Build und Tests ausführen und Stufe 58 live bringen“. Editor (`editor.html`, Blob `55e4cd1`) und `welt-overrides.json` (Blob `00189b46`) unverändert, Editor-Version bleibt v1.9.12. Gemeinsame Dateien `engine.ts`/`App.tsx` nur im Spiel-Teil geändert, Root-Spiegel `src/` synchron.
- Städte größer: Neustadt östlich von Grauwacht (roh 138,94, Platz/Brunnen/Gärten), Nordstadt Salzhafen (roh -165,32), Grünau/Rebenhain größer, zweiter Vorstadt-Ring Feste Königsblick + Smaragdwacht (je 8 Häuser), Vorstadt vor Auralia-Südtor (roh 660,-316) + Häuser West/Ost/Nord vor der Mauer – viele neue Häuser, jedes nur auf freiem Platz (Grundrisse/Grundstücke `CRAFT_PLOTS_RAW`/Straßen/Wasser geprüft), SAFE_ZONES vergrößert + neue Stadtteil-Zonen (alle feindfrei, Stufe-57-Regel bleibt), Gelände-Plateaus/dryTowns mitgewachsen, POIs/Straßen für Neustadt/Nordstadt/Vorstadt.
- Deko überall: Marktstände mit gestreiften Dächern, Girlanden über Plätzen/Straßen, Blumenbeete, Stadt-/Blütenbäume, Bänke, Karren mit Ladung, Gärten mit Zäunen/Gemüsereihen, Banner/Fackeln (je Stadtteil ein zusammengefasstes Mesh, Radius-Laden). Landschaft in allen Gebieten dichter (`buildLandscape58`): Gras 9500, Blumen 4400 + Lupinen 1700, Farne 2600, Büsche 820, Moosfelsen 380, Stämme 150, neue Laub-/Blüten-/Tannenwälder bis 340 Bäume mit Kollision – instanziiert, Detail-Layer auf Grafik „niedrig“ aus, keine Wildvegetation in Siedlungen, Wege/Türen/Wasser frei (Flussabstand roh `distToRiverOld`). Straßenleben: Laternen/Banner/Zäune/Heuballen/Kisten entlang `ROAD_SEGMENTS`. Leben: 24 neue wandernde Bewohner in den Stadtteilen, 37 Tiere, 8 Vogelschwärme über Städten/Seen. Sattere Wiesenfarben im Gelände. Start schneller: BoundingSphere statt Box3 über alle Instanzen im Radius-Laden, Bounding-Box-Skip bei Straßen im Gelände.
- Versionen: Spiel v5.8/Stufe 58 (`GAME_VERSION` quellcode + Root, `quellcode/package.json` 5.8.0), Audio 499 Zeilen extern `voice-audio-1..8.js?v=58` (unverändert übernommen, Editor ohne Audio), Cloud-Overlay genau einmal, Perf-Hotfixes im Quellcode erhalten. Live-`index.html` frisch aus aktuellem `quellcode/` gebaut (Bun-Einzeldatei), kein Artifact-Bundle.
- Tests: Typecheck grün, neuer `test:stufe58` (12 Checks, quellcode + Root) + Stufe 57/56/55/53/52/51/50/49/48/47/41, Engine60, Editor-Boot, Löschungen, Hauptmenü, Menü, Lazyload, Ladescreen, Koord-Perf, Stadt-Perf, Perf60, Bauplan(-Fenster), Schiffe, Objekt-/Welt-Overrides-Merge grün (veraltete v5.7-/SAFE-r100-/dryTowns-Erwartungen auf v5.8 angepasst); `node --check` Bundle + Cloud + Voice-Dateien ok; Schutz-Check 17/17. Ehrlich vorbestehend rot: `test-mauern-festung` 4 Checks (alte Erwartungen), `test-collider` alte Versions-Erwartungen; `tools/test-cloud.mjs`/`smoke.mjs` lokal ohne jsdom nicht lauffähig; `test-editor-v1912` lokal 2 FAIL, weil die lokale `editor.html`-Kopie alt ist (auf GitHub v1.9.12, zu groß für den Connector-Fetch, nicht angefasst). Offen: Rainers Sichtprüfung (Städte/Deko/Landschaft/FPS), neue NPCs nicht eigens vertont, Mitspieler simuliert, Download-Link nicht aktualisiert.

## 2026-12-18 – Editor v1.9.12 Sync auf Spiel v5.7 / Stufe 57 (Ronny + Muse, nur Editor, LIVE)

- Basis frischer main-Head `92695fd` (Stufe 57 / v5.7 Kronenstadt Auralia von deinemama677, Editor v1.9.11). Ronny-Regel 2026-12-16: Editor immer auf Stand der aktuellen Spielversion halten.
- Editor aus aktuellem `quellcode/` neu gebaut (`bun run build:einzeldatei`, nur `dist/editor.html` als `editor.html` übernommen): Kronenstadt Auralia, Vorstädte Königsblick/Smaragdwacht und die neuen Bewohner/Quest-Orte sind jetzt auch im Editor sichtbar statt altem v1.9.11-Stand ohne Kronenstadt. Keine neuen Bauplan-Katalog-Einträge in Stufe 57 (`bauplanKatalog.ts` unverändert), deshalb keine neuen Palette-Objekte; `EDITOR_VERSION` v1.9.12 (`editorBoot.ts` quellcode + Root-Spiegel), Versions-Checks der Stufe-48/49/50/51/52/53/55/56/57- und Koord-Perf-Tests auf v1.9.12 gehoben, neuer Test `scripts/test-editor-v1912.ts`.
- Spiel unverändert: `index.html`, `GAME_VERSION` v5.7, `quellcode/package.json` und `welt-overrides.json` nicht angefasst. Editor ohne Audio (kein `voice-audio`), Editor-Marker vorhanden, kein Artifact-Tunnel.
- Prüfung Stufe 57: Schutz-Check `index.html` selbst auf origin/main 17/17 (1326 m, PBR, Audio 499 extern ?v=57, Cloud einmal, Save v1+v2, Editor-Overrides/Löschungen 1144, Batching/Shader, kein Artifact/WebGPU/Auto-Qualität), kein Rückschritt. Tests: Typecheck, Editor-Boot, Stufe 57/56/55, Löschungen, Editor v1.9.12 grün. Sichtprüfung Ronny offen (Editor öffnen, Kronenstadt ansehen).

## 2026-12-18 – Stufe 57 / v5.7 Große Stadt + Quests + Feinde raus (Rainer + Muse, nur Spiel, LIVE)

- Basis frischer main-Head `9ac16c4` (Spiel v5.6 Stufe 56 + Performance-Hotfix Lichtpool `d776515`, Editor v1.9.11; main war während der Arbeit von `16f11c0` Launcher weitergewandert, Stufe 57 wurde auf dem neuen Stand gebaut statt den Hotfix zu überschreiben), Backup-Branches `backup/stufe-56` (`16f11c0`) und `backup/stufe-56.1` (`9ac16c4`), Staging-Branch `stufe-57`. Rainer: „jetzt belebe die welt mit quest ganz große stadte oder so“ + „mach alle feinde in quest gebiete weg also in dörfer und stadte und so“, danach ausdrücklich „Repo-Build und Tests ausführen und Stufe 57 live bringen“. Editor (`editor.html`, Blob `ed7d901`) und `welt-overrides.json` (Blob `00189b46`) unverändert, Editor-Version bleibt v1.9.11. Gemeinsame Dateien `engine.ts`/`App.tsx` nur im Spiel-Teil geändert, Root-Spiegel `src/` synchron.
- Kronenstadt Auralia (roh 660,-440, Nordosten): größte Oberwelt-Stadt, Steinmauer-Ring roh 176 m (R=86, Laufzeit 1,7× ≈ 292 m) mit 4 Toren/8 Türmen, Kronenplatz mit Brunnen/Kronen-Statue/Schrein, Rathaus, Kronenmarkt, Handwerkerviertel (alle 10 Stationen +45 %, dazu Schmieden Königsblick/Smaragdwacht +40 %), Gasthaus „Zur Krone“ (Respawn), Kronenstall, Barbier, Makler, Lagerhaus, 14 Wohnhäuser, 13 Marktstände, Viertel-Schilder, Stadtbäume, Silberadern draußen vor den Toren, Straßen von Smaragdwacht/Königsblick/Kristallruinen, POI/Zonen/Schrein/Lager/Dienste. Stadtplateau + dryTowns + Straßen trocken/eben, offen gebaut, keine Wildvegetation in der Stadt. Vorstädte vor Feste Königsblick + Smaragdwacht (je 10 Häuser, Brunnen, Schilder; SAFE_ZONE roh r=56, Plateau/dryTowns vergrößert).
- 31 neue Quests: Auralia-Reihe (10, Level 30–36, Bürgermeisterin Aurelia/Hauptmann Korvin/Inka/Priya, Ehrenbürger-Titel) + Stadtleben Grauwacht (6, Marktfrau Jette), Salzhafen (5, Fischer Tammo), Königsblick (5, Bäckerin Signe), Smaragdwacht (5, Gärtnerin Yuna Ost); neue Bewohner/Wachen in allen Städten, Dialoge für die neuen Questgeber.
- FEIND-FREI (Stufe 57): SAFE_ZONES decken alle Städte/Dörfer/Quest-Orte ab (neu Festung Sturmwacht roh 88,-38, Windhöhe-Lager, Nebelmoor-Lager, Oasen-Camp, Auralia r=100 roh; Radien vergrößert). makeEnemy verlegt jeden Spawn vor die Tore (r+16 Laufzeit, alle Zonen), auch Weltboss/Story/Welt-Event/offenes PvP; updateEnemies setzt Eindringlinge an Spawn draußen zurück, Aggro/Verfolgung bricht an Stadtgrenze ab, Wanderziele nie in sicheren Orten, Boss-Beschwörung/Schüsse treffen Spieler in Stadt/Dorf/Quest-Ort nicht. Welt-Events (Überfälle/Invasionen/Eskorten) spawnen nur noch draußen vor den Toren. Ausnahmen ehrlich nur: Instanzen (Dungeon/Raid) und selbst gestartete PvP-Modi (Duell/Arena/Krieg/Außenposten-Rush). Fraktions-Verteidiger fremder Hauptstädte (Stufe 51) sind entfernt – alle Städte sind feindfrei, auch fremde Hauptstädte (nur noch Hinweis-Toast, Schilder/Texte angepasst).
- Versionen: Spiel v5.7/Stufe 57 (`GAME_VERSION` quellcode + Root, `quellcode/package.json` 5.7.0), Audio 499 Zeilen extern `voice-audio-1..8.js?v=57` (unverändert übernommen, Editor ohne Audio), Cloud-Overlay genau einmal, Perf-Hotfix v5.6/v5.5.1-Profil im Quellcode erhalten. Live-`index.html` frisch aus aktuellem `quellcode/` gebaut (Bun-Einzeldatei), kein Artifact-Bundle. Sponsor-Logo GeForce008 als WebP statt PNG eingebettet (gleiches Bild 256×256, ~62 KB kleiner, sonst Upload-Limit des GitHub-Connectors HTTP 413).
- Tests: Typecheck grün, neuer `test:stufe57` (17 Checks, quellcode + Root) + Stufe 56/55/53/52/51/50/49/48/47/41, Engine60, Editor-Boot, Löschungen, Hauptmenü, Menü, Lazyload, Ladescreen, Koord-Perf, Stadt-Perf (14), Perf60, Bauplan-Fenster, Schiffe, Objekt-/Welt-Overrides-Merge grün (veraltete v5.6-/Smaragdlande-36-/Territory-Beschuss-/Dienst-NPC-16-Erwartungen auf v5.7/38/feindfrei/21 angepasst); `node --check` Bundle + Cloud + Voice-Dateien ok; Audio-Zählung extern 499; Schutz-Check 17/17. Ehrlich vorbestehend rot: `test-collider` 5 Checks (alte Versions-Erwartungen Editor v1.3/Spiel v4.3); `tools/test-cloud.mjs`/`smoke.mjs` lokal ohne jsdom nicht lauffähig. Offen: Rainers Sichtprüfung (Auralia betreten, Quests annehmen, Feinde bleiben draußen, FPS), neue NPCs nicht eigens vertont, Mitspieler simuliert, Download-Link nicht aktualisiert.

## 2026-12-18 – Performance-Hotfix v5.6: dynamische Stadtbeleuchtung (nur Spiel, zur Veröffentlichung)

- Basis aktueller `main`-Head `16f11c0` (Spiel v5.6/Stufe 56, Editor v1.9.11). Editor und `welt-overrides.json` unverändert.
- Ursache im Renderpfad: `perfInit()` erzeugte 10 permanente PointLights. Alle blieben sichtbar, damit keine Shader-Neukompilierung passiert; selbst inaktive Lichter (Intensität 0) verursachten also weiterhin die PointLight-Berechnungen in den Mesh-Fragment-Shadern. F1/Auto-Limit steuerte nur Quelllichter, nicht die tatsächliche Shader-Anzahl. Der F1-Regler ging bis 14, obwohl nur 10 Slots existierten.
- Fix: tatsächlichen festen Shader-Pool auf 4 reduziert; Auto belegt 2/3/4 Quellen für Niedrig/Mittel/Hoch-Ultra. F1-Regler/Sanitizer auf max. 4 angepasst. Bestehende gespeicherte Werte 5–14 werden auf 4 gekappt. Der Regler steuert die belegten Quellen, nicht die konstante Shader-Slot-Zahl. Dynamische Lichtwürfe entfernter Quellen können schwächer sein; emissive Flammen/Objekte bleiben sichtbar. Änderung wirkt im gemeinsamen Renderer auch im Browser.
- Launcher (`launcher/app/main.js`, `lib.js`) geprüft: GPU-Rasterung ist aktiviert und Renderer Vulkan/D3D12/D3D11/OpenGL sind auswählbar. Kein belegter Launcher-Fehler; keine Launcher-Binärdatei geändert.
- Spiel bleibt Stufe 56/v5.6, Editor bleibt v1.9.11; Audio 499 extern `voice-audio-1..8.js` unverändert, Cloud-Overlay genau einmal.
- Checks: Typecheck, Stadt-Perf (14), Perf60 (9), Engine60 (12), Stufe 56/55, Cloud-Marker/Audio-Assets und Schutz-Check 17/17 bestanden. `tools/schutz-check.mjs` erkennt jetzt auch den aktuellen Bun-minifizierten Guard für Save-Version 1/2; die Quellcode-Migration ist unverändert.
- `tools/smoke.mjs` und `tools/test-cloud.mjs` konnten in dieser Umgebung nicht starten, da ihre jsdom-Imports auf `/home/hatch/workspace/...` zeigen. `tools/test-voice.mjs` kann ohne die separate `auralis-voice`-Pipeline nicht starten; die vorhandenen acht Audiodateien zählen weiterhin 499 Zeilen.
- Keine echte FPS-Messung mit Spieler/GPU in der Stadt verfügbar. Der erwartete Gewinn ist aus der kleineren Zahl tatsächlicher PointLight-Shader-Slots abgeleitet, nicht als gemessene FPS-Zahl belegt. Head von `main` unmittelbar vor Upload erneut prüfen.

## 2026-12-17 – Stufe 56 / v5.6 Graue Flächen weg: Horizont-Ring statt Bergkegel in der Welt (Rainer + Muse, nur Spiel, LIVE)

- Basis frischer main-Head `c743ed0` (Spiel v5.5.1 Engine-Profil auf Stufe 55, Editor v1.9.11; v5.5.1 war entgegen dem Eintrag darunter bereits auf `main`/live), Backup-Branch `backup/stufe-55.1` auf `c743ed0`, Staging-Branch `stufe-56`. Rainer schickte einen Screenshot (X 1060 / Z −135, Ostlande) mit riesiger grauer Fläche, Charakter halb darin, „sehr viel davon“, danach „teste dich mal durch und mach das weg“ und ausdrücklich „Repo-Build und Tests ausführen und Stufe 56 live bringen“. Editor (`editor.html`, Blob `ed7d901`) und `welt-overrides.json` (Blob `00189b46`) unverändert, Editor-Version bleibt v1.9.11. Gemeinsame Datei `engine.ts` nur im Spiel-Teil geändert (Horizont/Wolken/Kamera-Far), Root-Spiegel `src/` synchron.
- Ursache: Die fernen Schneeberge (Stufe 52) standen fest auf einem Ring um die alte Welt (roh r ≈ 505–580 um 0/−30) und wurden von `scaleWorldPositions()` noch 1,7× skaliert (Laufzeit-Ring r ≈ 860–990, Kegel-Basis bis ~367 m). Nach Nordlanden (Stufe 54) + Ostlanden (Stufe 55) lag der Ring mitten im bespielbaren Land – man lief in die halb durchsichtigen grauen Kegel hinein, an sehr vielen Stellen. Durchgetestet: keine andere riesige feste Geometrie im Spielgebiet außer Wasser/Himmel/Terrain.
- Fix: Bergkette ist jetzt ein Horizont-Ring um den Spieler (wie Himmelskuppel/Sterne, `updateSky`): Geometrie in echten Laufzeit-Metern (r 545–615, `noWorldScale`, NICHT 1,7× skalieren), Mesh folgt dem Spieler, nächster Bergfuß nie näher als ~350 m, `frustumCulled` aus, in Tiefenstadt/Dungeon/Raid/Haus/Vorschau aus, nie mergen/radius-cullen/einfrieren (Merge-/Radius-/Freeze-Excludes, v5.5.1-Perf erhalten). Kann bei weiterem Weltwachstum nie wieder im Land stehen. Kamera-Far `viewFar + 620` statt `+520`, damit Berge/Himmel/Sonne/Mond/Sterne auch beim kleinsten Lade-Radius (120 m) sauber sichtbar sind statt abgeschnitten/grau. Wolken 30 → 40 über der ganzen gewachsenen Welt (Nord-/Ostlande inkl., Wrap am Ostrand), weiter 1 Call/Wolke.
- Versionen: Spiel v5.6/Stufe 56 (`GAME_VERSION` quellcode + Root, `quellcode/package.json` 5.6.0), Audio 499 Zeilen extern `voice-audio-1..8.js?v=56` (unverändert übernommen, Editor ohne Audio), Cloud-Overlay genau einmal, Perf-Fixes/v5.5.1-Profil im Quellcode erhalten. Live-`index.html` frisch aus aktuellem `quellcode/` gebaut (Bun-Einzeldatei), kein Artifact-Bundle. Sponsor-Logo GeForce008 als WebP statt PNG eingebettet (gleiches Bild 256×256, ~62 KB kleiner, sonst Upload-Limit des GitHub-Connectors HTTP 413).
- Tests: Typecheck grün, neuer `test:stufe56` (13 Checks, quellcode + Root) + Stufe 55/53/52/51/50/49/48/47/41, Engine60, Editor-Boot, Löschungen, Hauptmenü, Menü, Lazyload, Ladescreen, Koord-Perf, Stadt-Perf, Perf60, Bauplan-Fenster, Schiffe, Welt-Overrides-/Objekt-Merge grün (veraltete v5.5-/Editor-v1.9.10-/CELL-275-Erwartungen auf v5.6/v1.9.11/CELL 160 angepasst); `node --check` Bundle + Cloud + Voice-Dateien ok; Audio-Zählung extern 499; Schutz-Check 17/17. Ehrlich offen: Rainers Sichtprüfung an der Screenshot-Stelle + Nord-/Ostlande/FPS, neue NPCs nicht eigens vertont, Mitspieler simuliert, Download-Link nicht aktualisiert.

## 2026-12-17 – v5.5.1 / Editor v1.9.11 Engine radikal profiliert (Ronny + Muse, NICHT veröffentlicht)

- Basis Stufe 55/v5.5 Head `a678b37` (waehrend der Arbeit live gegangen, Engine-Arbeit darauf neu aufgesetzt statt v5.3.1-Paket zu ueberschreiben; Versionsabweichung v5.3.2 -> v5.5.1). Ronny: Launcher/WebView war nicht Ursache, Engine selbst frisst Hauptthread. Log Grauwacht 59/127: 5784 Calls, renderMs ~50, updateMs ~11,8 konstant auch bei 40 m Sichtweite (455 Calls, renderMs 14,6) = Update + Szenengraph/Matrix + Calls, nicht GPU (10,9 %).
- Profiling: Sektions-EMA sky/player/enemies/npcs/wildlife/effects in FPS-Logzeile `prof[...]`.
- Bucket-Kollaps: plain Materialfarbe in Vertex-Colors, Bucket-Key ohne Farbe, Merge-Zelle 275 -> 160 m. Wolken 1 Mesh/Wolke. mat()/mergedMesh-Materialien geteilt (Flash klont vorher).
- Statik eingefroren (matrixAutoUpdate aus), leere Merge-Gruppen entfernt, Editor taut auf. Licht-Rescan 15 s, Schatten-Werfer nur <95 m.
- Update-Takt fern (Gegner/NPC/Tiere), Zone/Knoten getaktet, Nameplates fern ohne getWorldPosition.
- Keine Grafik-/Schaerfe-Absenkung, keine Auto-Qualitaet. Audio 499 extern ?v=551, Cloud einmal, Editor ohne Audio.
- Modell Log-Regression: vorher 16 FPS, nachher geschaetzt ~750 Calls/Update ~4 ms = ~64 FPS Modell. Ehrlich kein PC-Beweis (hier kein Chromium/GPU), Beweis Ronnys Log Grauwacht.
- Tests: Typecheck, test:engine60, Schutz-Check.

## 2026-12-17 – Stufe 55 / v5.5 Welt wirklich größer Schritt 1+2: Nordlande + Ostlande (Rainer + Muse, nur Spiel, LIVE)

- Basis frischer main-Head `040eb21` (Spiel v5.3.1 Chunk-Streaming/Draw-Calls/F1-Fix, Editor v1.9.10), Backup-Branch `backup/stufe-53.1` auf `040eb21`, Staging-Branch `stufe-55`. Rainer: „Ja, wie new wold so groß wollte ich“, New World ca. 21 Quadratmeilen/54 km² mit 14 Gebieten, „dan mach jetzt von mir aus schrit für schrit haupsache machst das“, danach „ist das so groß wie new wold wen nicht bau weiter“ / „dan bau wieter oder was“, zuletzt ausdrücklich „Repo-Build und Tests ausführen und Stufe 55 live bringen“. Stadt nicht vollklatschen und Radius-Laden (Stufe 53) bleiben. Editor (`editor.html`) und `welt-overrides.json` unverändert, Editor-Version bleibt v1.9.10. Gemeinsame Dateien `engine.ts`/`App.tsx` nur im Spiel-Teil geändert (neue Länder/Karte/Changelog; Editor-Kamera-/Objekt-Grenzen an die größere Welt angepasst, damit der Editor die neuen Länder erreichen kann – Editor-App selbst unverändert und hinkt hinterher, Sync ist Ronnys Bereich), Root-Spiegel `src/` synchron.
- Schritt 1 Nordlande (Stufe 54): Königssteppe nördlich der bisherigen Welt (roh x −310…330, z −770…−230, Laufzeit 1,7×), Nordtor, Feste Königsblick (offen, Palisade/Türme/5 Häuser/Brunnen/Schrein, NPCs Alva/Fenja/Baldur/Sten), Spiegelsee (Angelplatz Stufe 3), Königsruinen mit Weltboss Varghul (Lv. 31), Turm der Winde, Schneeberg-Kette am Nordrand, Region Level 24–32, Gebiet 9 der Gebiets-Questfolge + eigene Questreihe (6), Steppenwölfe/-räuber/Königsskelette/Golems/Bären/Elite, Silberadern + Steppenkräuter, Aussichtspunkte/Sternensteine, Straßen über Nordwildnis/Frostmark/Aschenlande, Gebiets-Tor mit Schild.
- Schritt 2 Ostlande (Stufe 55): Smaragdlande östlich von Sandmeer/Aschenlande/Nebelmoor (roh x 300…940, z −560…180), Osttor, Smaragdwacht (offen, 6 Häuser, Gasthaus „Zum Smaragdblatt“ als Respawn, NPCs Liora/Corin/Yara/Tilda/Wache Bram Ost), Smaragdsee (Angelplatz Stufe 4), Kristallruinen mit Weltboss Sylvaris (Lv. 35), Turm der Morgenröte, Smaragdwald, Bergkette am Ostrand, Region Level 28–36, Gebiet 10 + eigene Questreihe (6), Smaragdwölfe/Waldläufer-Räuber/Kristallwächter/Golems/Bären/Spinnen/Elite, Silberadern + Smaragdkräuter, Schreine/Straßen über Sandmeer/Aschenwacht/Nebelmoor, Gebiets-Tor mit Schild. Ehrlich: Schritt 2 von mehreren – New World ist noch viel größer, weitere Territorien folgen je eine Stufe.
- Technik: Neue Länder in Rohkoordinaten gebaut und mit skaliert (`buildNorth54`/`buildEast55` vor Vegetation/Skalierung, Landschaft instanziiert in 170-m-Radius-Chunks, Gras/Blumen als Detail = 55 % Lade-Radius, Städte ohne Wildvegetation). Gelände-Mesh rechteckig roh 1950 × 1300 m (Zentrum roh 300/−225; Basiswelt 1326 m bleibt der Schutz-Check-Marker, neue Länder darüber hinaus), Wasserfläche/Höhenkarte/Wasser-Shader-UV auf neue Ausdehnung, Vertexfarben Steppe goldgrün/Smaragdlande smaragdgrün, Seen-Becken mit eigenen Wasserständen. Instanzen (Dungeons/Raids/Haus/Gildenhalle/Vorschau/Rennen/Tiefenstadt) von x~1500 auf x~4000 gerückt, weil die Ostlande laufzeit bis ca. x=1660 reichen; Instanz-Schwelle `INSTANCE_X = 2000`, Skalierung/NPC-Spawn-Schwelle roh 1100. Weltgrenzen repariert (Spieler-Clamp roh x −378…975, z −800…330; Spielstand-Validierung ebenso, Instanz-Positionen resetten weiter) – vorher klemmte die alte Grenze den Spieler fest. Radius-Laden umfasst Nord/Ost (Oberwelt Laufzeit x −750…1750, z −1450…750), Instanzen/Tiefenstadt bleiben an. Weltkarte/Minimap/Nebel-Karte auf roh x −380…980, z −800…340; Entdeckungszellen-Ursprung bleibt alt (Altstände behalten aufgedeckte Zellen, neue Länder mit negativen Zell-Indizes). Terrain-Deltas (Editor) decken weiter die Basiswelt ab und bluten nicht in die neuen Länder.
- Versionen: Spiel v5.5/Stufe 55 (`GAME_VERSION` quellcode + Root, `quellcode/package.json` 5.5.0), Audio 499 Zeilen extern `voice-audio-1..8.js?v=55` (unverändert übernommen, Editor ohne Audio), Cloud-Overlay genau einmal, Perf-Fixes im Quellcode (nicht erneut angewendet). Live-`index.html` frisch aus aktuellem `quellcode/` gebaut (Bun-Einzeldatei), kein Artifact-Bundle. Sponsor-Logo GeForce008 als WebP statt PNG eingebettet (gleiches Bild 256×256, ~62 KB kleiner, sonst Upload-Limit des GitHub-Connectors HTTP 413).
- Tests: Typecheck grün, neuer `test:stufe55` (21 Checks, quellcode + Root) + Stufe 53/52/51/50/49/48/47/41, Hauptmenü, Menü, Lazyload, Ladescreen, Editor-Boot, Löschungen, Objekt-/Welt-Overrides-Merge, Bauplan-Fenster, Schiffe, Koord-Perf, Stadt-Perf, Perf60 grün (veraltete v5.2-/CELL-55-/Figuren-200m-Erwartungen an v5.3.1/v5.5 angepasst); `node --check` Bundle + Cloud + Voice ok; Schutz-Check 17/17. Ehrlich offen: Rainers Sichtprüfung Nord-/Ostlande + FPS beim Laufen, neue NPCs nicht eigens vertont, Mitspieler simuliert, Download-Link nicht aktualisiert.

## 2026-12-17 – v5.3.1 / Editor v1.9.10 Performance 60 FPS + Desktop v10 (Ronny + Muse, NICHT veröffentlicht)

- Basis Stufe 53/v5.3 Head `afc4b56` (Stadt weniger voll, Radius-Laden), darauf neu aufgesetzt, nichts überschrieben. Ronny-Log: Vulkan RTX 3060, Stadt 5555 Draw Calls, renderMs ~50, updateMs ~12, FPS 13-16, renderMs unabhaengig von PixelRatio 0.35-2.0 = CPU/Draw-Call-Engpass, nicht GPU-Fill.
- Engine: Merge- und Instanz-Zellen 55 m -> 165 m (weniger Buckets/Calls), matrixAutoUpdate aus fuer Merge/Instanz-Chunks, Figuren-LOD 200 -> 140 m, Namensschilder alle 6 statt 2 Frames, Schatten-Pass bei niedrigen FPS seltener, Kamera-/pointBlocked-Collider ueber 16-m-Raster statt Vollscan aller Collider je Abtastpunkt. Keine Grafik-/Schaerfe-Absenkung, keine Auto-Qualitaet.
- F1-Buttons: F1 gibt jetzt die Maus frei (setUiOpen), vorher Pointer-Lock = Buttons unerreichbar (DX11/WebGPU wirkten tot). WebGPU-Test setzt rendererMode nicht mehr, sofortiges Feedback. Neuer Knopf PC-App neu starten.
- Desktop v10: GET/POST /__auralis/renderer mit Ist-Modus + Validierung, POST /__auralis/restart startet EXE neu (Renderer-Wechsel wirkt sofort), Mutex-Wartezeit wie nach Update.
- Versionen Spiel v5.3.1, Editor v1.9.10, Audio 499 extern ?v=531, Cloud einmal, Editor ohne Audio. Benchmark/Test test:perf60. Sichtpruefung Ronny: Stadt-FPS + neues Log, F1 DX11 waehlen + Neustart-Knopf.


## 2026-12-17 – Stufe 53 / v5.3 Stadt weniger voll, Gebiete größer, Radius-Laden (Rainer + Muse, nur Spiel, LIVE)

- Basis frischer main-Head `29f29b4` (Spiel v5.2.2 Stufe 52 F1-Grafikoptionen/Stadt-Performance + v5.2.1 Koordinaten/Konfetti-raus, Editor v1.9.9; main hatte sich während der Arbeit von `2a9d360` auf `29f29b4` bewegt, Stufe 53 wurde darauf neu aufgebaut statt v5.2.2 zu überschreiben), Backup-Branch `backup/stufe-52.2` auf `29f29b4`, Staging-Branch `stufe-53`. Rainer: „die stadt brauchst du nicht so viel voll klaschen mit pbusche und so“, New World sei größer und besser aufgeteilt, „Mach als nächste Stufe: Stadt weniger voll, Gebiete größer und besser aufgeteilt wie New World“, danach ausdrücklich „Repo-Build und Tests ausführen und Stufe 53 live bringen“ und „Radius-Laden um Spieler, beim Laufen lädt Umgebung im Umkreis nach, gegen FPS-Einbrüche. In Einstellungen einstellbar, wie groß Radius ist.“ Editor (`editor.html` unverändert) und `welt-overrides.json` (Blob `00189b46`) unverändert; Editor-Version bleibt v1.9.9. Gemeinsame Dateien `engine.ts`/`App.tsx` nur im Spiel-Teil geändert (Gebiete/Radius/Changelog/Einstellungen), Root-Spiegel `src/` synchron.
- Stadt weniger voll: `inSettlement()` sperrt alle Siedlungen (sichere Zonen Oberwelt) für Wildvegetation – keine Büsche/hohes Gras/Blumen/Felsen/Stämme mehr in Grauwacht/Salzhafen/Grünau/Dörfern (`buildLandscape52` clearGround, `buildNature`, `buildExtraVegetation`); Wiesen-/Farn-Zentren nach draußen in die Gebiete verlagert und vergrößert, Büsche 1100→980, Heuballen raus aus der Stadt. Beete/Bänke/Laternen/Banner als Stadt-Deko bleiben.
- Gebiete größer/besser aufgeteilt: `REGIONS` als große Territorien (Radius, Hauptort, Biom; Levelbereiche Stufe 41 unverändert Grauwacht 1–10 bis Yumara 32–40), `regionAt` nach Gebietsgröße gewichtet, `ZONE_RADIUS` je Ort mit normiertem Abstand in `updateZone` (keine namenlose Wildnis mehr dazwischen), 6 neue Teilgebiete (Ostmark-Wiesen, Westwald, Südwiesen, Frostpass, Aschenrand, Nordwildnis) mit POI/Entdeckungs-XP/Wahrzeichen, `ROAD_SEGMENTS`-Straßennetz zwischen allen Gebieten (Gelände + Weltkarte + Vegetations-Freihaltung, Festung roh 88/-38 beachtet), 13 Gebiets-Tore mit Schild (Name + Level) an den Straßenübergängen (`buildTerritories53()` in Bau-Koordinaten vor Skalierung), Biome größer (Frost 118, Sand 108, Moor 82, Hochland 86, Asche 128, Rebenhain 118 + Teilgebiets-Farben), Weltkarte Filter „Gebiete“ zeigt echte große Gebietsflächen mit Level/Hauptort/Halter, Gebietsliste zeigt Level/Hauptort/Biom/Größe. Ehrlich: Welt nicht physisch doppelt so groß (Koordinaten/Quests/Spielstände bleiben), Gebiete groß/klar getrennt/voll genutzt.
- Radius-Laden gegen FPS-Einbrüche: Umgebung (statische Objekte, Instanz-Chunks Bäume/Büsche/Felsen/Deko, Detail-Vegetation) wird nur im eingestellten Umkreis um den Spieler gezeichnet (`radiusCull` in perfInit/perfTick, auf v5.2.1-Culling aufgesetzt, 55-m-Chunks bleiben). Beim Laufen lädt sie in kleinen Portionen nach – nächste Objekte zuerst, höchstens 24 pro Takt (0,12 s), Hysterese +30 m, nach Teleport/Start Umkreis sofort komplett. Detail-Vegetation (Gras/Blumen/Farne) lädt in 55 % des Radius (Standard 300 m → 165 m, ersetzt feste 140 m aus v5.2.1). Einstellung `loadRadius` 120–480 m (Standard 300, Altstände migriert), Regler + Presets Klein/Mittel/Groß/Maximal in den Einstellungen unter Grafikqualität; Sichtweite/Nebel folgen dem Radius (Nebel blendet am Rand aus). Gelände/Wasser/Himmel/ferne Berge bleiben immer sichtbar; im Editor und in Instanzen (Dungeon/Tiefenstadt/Haus) bleibt alles an. Koordinaten-Anzeige, Konfetti-raus (v5.2.1) und F1-Grafikoptionen/Stadt-Draw-Calls (v5.2.2) erhalten; F1-Sichtweite (gfxViewFar) gilt als Lade-Radius, Regler in den Einstellungen setzt sie zurück – zuletzt geänderte Einstellung gewinnt.
- Versionen: Spiel v5.3/Stufe 53 (`GAME_VERSION` quellcode + Root, `quellcode/package.json` 5.3.0), Audio 499 Zeilen extern `voice-audio-1..8.js?v=53` (unverändert übernommen, Editor ohne Audio), Cloud-Overlay genau einmal, Perf-Fixes im Quellcode (nicht erneut angewendet). Live-`index.html` frisch aus aktuellem `quellcode/` gebaut (Bun-Einzeldatei), kein Artifact-Bundle. Sponsor-Logo GeForce008 als WebP statt PNG eingebettet (gleiches Bild 256×256, ~62 KB kleiner, sonst Upload-Limit des GitHub-Connectors HTTP 413).
- Tests: Typecheck grün, neuer `test:stufe53` (15 Checks, quellcode + Root) + Stufe 52/51/50/49/48/47/41, Hauptmenü, Menü, Lazyload, Ladescreen, Editor-Boot, Löschungen, Objekt-/Welt-Overrides-Merge, Bauplan(-Fenster), Schiffe, Koord-Perf, Stadt-Perf (12) grün; `node --check` Haupt-Bundle + Cloud ok; Audio-Zählung extern 499; Schutz-Check 17/17 (1326 m, PBR, Biome, Audio extern, Cloud einmal, Save v1+v2, Editor-Overrides/Löschungen 1144, Batching/Shader, kein Artifact-Tunnel/WebGPU/Auto-Qualität). Ehrlich: `tools/test-cloud.mjs`/`smoke.mjs` lokal ohne jsdom nicht lauffähig; historischer `test-editor-v197` erwartet alte Editor-Version. Offen: Rainers Sichtprüfung (Stadt offen? Gebiete/Tore/Straßen, Radius-Regler + FPS beim Laufen), neue NPCs nicht eigens vertont, Mitspieler simuliert.

## 2026-12-17 – v5.2.2 / Editor v1.9.9 Stadt-Draw-Calls + F1-Grafikoptionen + Desktop-Launcher v9 (Ronny + Muse, NICHT veröffentlicht)

- Basis v5.2.1/Editor v1.9.8 Head `2a9d360`. Ronny: Stadt 10–13 FPS, neue Desktop-Anwendung mit DirectX 12/Vulkan, F1 Grafikoptionen komplett, Shader-Qualität, Shader neu kompilieren, Log sehr detailliert. PC: Ryzen 5 3600X, 32 GB, RTX 3060, Win11.
- Desktop-Launcher v9 (`~/workspace/auralis-desktop/`, ZIP Auralis-PC-Windows.zip, NICHT als Release veröffentlicht): ANGLE-Backend Standard Vulkan (`--use-angle=vulkan`), umschaltbar DirectX 12 (`d3d11on12`) / DirectX 11 per F1-Menü (POST /__auralis/renderer schreibt auralis-renderer.txt neben EXE, wirkt nach App-Neustart) oder Datei/Umgebung; Windows-GPU-Präferenz "Hohe Leistung" automatisch; Anti-Throttling-Schalter; GPU-Raster/Zero-Copy/Native-GPU-Buffer; Shader-Cache 256 MB bleibt. Ehrlich: WebGL über ANGLE auf Vulkan/DX12, kein natives DX12-Spiel (das wäre Engine-Neubau/Godot).
- F1-Grafikoptionen im Spiel: Renderer Vulkan/DirectX 12/DirectX 11/WebGPU-Test (nur Adapter-Probe + Log, Spiel bleibt WebGL, WebGPU-Renderer Stufe 36/38 bleibt entfernt), Grafikqualität, Shader-Qualität (Schattenfilter/Anisotropie/Lichter), Sichtweite, Schärfe/PixelRatio, Schattenauflösung, Anisotropie, Pool-Lichter, Detail-Vegetation, Lichtschächte, FPS-Anzeige, Knopf "Shader neu kompilieren" (alle Materialien, Dauer/Programme ins Log), Detail-Log-Snapshot-Knopf. Jede F1-Änderung loggt GRAFIK-DETAIL (GPU, Modus, FPS, Draw Calls, Dreiecke, Canvas, alle Einstellungen, UA).
- Stadt-Draw-Calls gezielt: Static-Merge jetzt ab 2er-Buckets (vorher <4 blieben Einzelcalls), Emissive-Materialien per Signatur statt uuid (Lampen/Fenster je Haus), transparente Standard-Materialien ohne Maps mitgemerged (Fenster/Glas, Physical ausgenommen), Figuren/Knoten-Culling 200 m statt viewFar+45 (Ultra 605 m). Keine Grafik-/Schärfe-Absenkung, keine Auto-Qualität.
- Versionen Spiel v5.2.2, Editor v1.9.9, Audio 499 extern `?v=522`, Cloud einmal, Editor ohne Audio. Tests: Go test/vet (Linux+Windows), Windows-EXE Cross-Build, Typecheck, test-stadt-perf 12, Editor-Boot, Stufe 52, Schutz-Check 17/17. Sichtprüfung Ronny offen: Launcher v9 starten (Log: Grafik-Modus vulkan + GPU-Renderer), Stadt-FPS, F1 durchtesten, ggf. d3d12/d3d11 vergleichen, neues Log schicken.

## 2026-12-17 – v5.2.1 / Editor v1.9.8 Koordinaten + Konfetti raus + Performance (Ronny + Muse, NICHT veröffentlicht)

- Basis Stufe 52/v5.2 Head `4068012` (Editor v1.9.7), Editor-Sync Stufe-52-Inhalte enthalten (Landschaft im Editor, ohne Audio). Ronny-Screenshot Frosthöhle + Debug-Log `auralis-debug-7aef4cde.log`: 38 FPS, Log avg 19–27 FPS, calls 1.543–3.711, Dreiecke 1,83–3,10 Mio., renderMs 27–42, updateMs 10–12, Ultra/pixelRatio 1,00.
- Koordinaten immer sichtbar (Screenshot-Orientierung): Spiel-HUD oben bei Zone/Uhr `📍 X/Y/Z · Blick °` (`getCoordinates()`), Editor-Statusleiste unten Kamera X/Y/Z + Blickwinkel + Auswahl X/Z (`getEditorInfo` camX/camY/camZ/camYaw).
- Konfetti raus: Schmetterlings-Rechtecke (Stufe 52), fallende Blätter und Pollen-Partikel entfernt. Wetter (Regen/Schnee/Sand/Asche) und Schornsteinrauch bleiben.
- Performance ohne Grafik-/Schärfeverlust, keine automatische Qualitätsstufe: Detail-Vegetation (Gras/Blumen/Lupinen/Farne, Stufe 52) Distanz-Culling 140 m (Hysterese 122 m, dort subpixel-klein), Instanz-Chunks 110 m → 55 m (weniger Instanzen pro Frustum/Schatten-Pass). Bäume/Büsche/Felsen/Sichtweite/Texturen/Schatten unverändert.
- Versionen Spiel v5.2.1 (`GAME_VERSION`, package.json 5.2.1), Editor v1.9.8, Audio 499 extern `voice-audio-1..8.js?v=521`, Cloud einmal, Editor ohne Audio. Tests: Typecheck, test:koord-perf 10, test:stufe52, Editor-Boot, Schutz-Check 17/17. Sichtprüfung Ronny offen: Koordinaten HUD/Editor, kein Konfetti, FPS im Vergleich (neues Log).

## 2026-12-17 – Stufe 52 / v5.2 Landschaft Fraktion 1 wie New World (Rainer + Muse, nur Spiel, LIVE)

- Basis frischer main-Head `71ad647` (Spiel v5.1 Stufe 51 Tiefenstadt, Editor v1.9.7 Sync), Backup-Branch `backup/stufe-51.1` auf `71ad647`, Staging-Branch `stufe-52`. Rainer: Fraktion-1-Landschaft gefiel nicht, „fehlt viel und nicht schön“, Referenzbild gezeigt und freigegeben („klar versuch mal“), danach ausdrücklich: „Repo-Build und Tests ausführen und Stufe 52 live bringen“. Editor (`editor.html`, Blob `8cbdd0a`) und `welt-overrides.json` (Blob `00189b46`) unverändert; Editor-Version bleibt v1.9.7. Gemeinsame Datei `engine.ts` nur im Spiel-Teil geändert (Landschaft), `App.tsx` nur Changelog.
- Landschaft aus dem Muse-Spiel auf frischen `quellcode/` portiert (`buildLandscape52()`, Root-Spiegel `src/` synchron): dichte Blumenwiesen mit Lupinen, hohes Gras, Farne, Büsche/blühende Sträucher, dichtere Laub- und Tannenwälder, Moosfelsen/Findlinge/Stämme, Zäune an Wegen/Weiden, Laternen, blaue Banner mit Gold-Kompass an Toren/Brücke, Kisten/Fässer/Säcke/Heuballen/Karren, Schornsteinrauch über den Städten, Schmetterlinge, mehr Vögel/Rehe/Schafe/Hasen/Hühner, ferne Schneeberg-Kette am Horizont (Tag/Nacht getönt), sattere Wiesen-/Blattfarben (Wiesen-Mosaik, Blütenpunkte in der Gras-Textur), mehr/größere Wolken.
- 1326-m-Regime beachtet: Bau in Bau-Koordinaten vor `scaleWorldPositions()` wie übrige build*-Funktionen, Dichte für die 1,7×-Welt erhöht (instanziiert + Perf-Chunking), Flussabstand `distToRiverOld`, Stadt-Schutzzonen `SAFE_ZONES_RAW`, Rauch-Basen in Laufzeit-Koordinaten `W()` (Points werden nicht skaliert), Detail-Layer auf Grafik „niedrig“ aus und im Editor/indoors versteckt. Wege/Türen/Plätze/Wasser frei (`clearGround`: Straßen, Fluss, Seen, Gebäude-Fußabdrücke); Bäume/Felsen/Zäune/Laternen/Banner/Karren/Heuballen mit echter Kollision, Gras/Blumen durchlaufbar. Tiefenstadt Stufe 51, Startbild Stufe 50, Cloud/Sprachausgabe/Perf-Fixes erhalten.
- Versionen: Spiel v5.2/Stufe 52 (`GAME_VERSION` quellcode + Root, `quellcode/package.json` 5.2.0), Audio 499 Zeilen extern `voice-audio-1..8.js?v=52` (unverändert übernommen, Editor ohne Audio), Cloud-Overlay aus `tools/cloud-overlay.js` genau einmal, Perf-Fixes im Quellcode (nicht erneut angewendet). Live-`index.html` frisch aus aktuellem `quellcode/` gebaut (Bun-Einzeldatei), kein Artifact-Bundle. Sponsor-Logo GeForce008 als WebP statt PNG eingebettet (gleiches Bild 256×256, ~62 KB kleiner, sonst Upload-Limit des GitHub-Connectors HTTP 413).
- Tests: Typecheck grün, neuer `test:stufe52` (12 Checks, quellcode + Root) + Stufe 51/50/49/48/47/41, Hauptmenü, Menü, Lazyload, Ladescreen, Editor-Boot, Editor v1.9.7, Löschungen (quellcode), Objekt-/Welt-Overrides-Merge, Bauplan(-Fenster), Schiffe grün; Inline-Skripte + Cloud + Voice-Dateien `node --check` ok; Audio-Zählung extern 499; Schutz-Check 17/17 (1326 m, PBR, Biome, Audio extern, Cloud einmal, Save v1+v2, Editor-Overrides/Löschungen 1144, Batching/Shader, kein Artifact-Tunnel/WebGPU/Auto-Qualität). Ehrlich vorbestehend rot: Root-`test-loeschungen` falscher Pfad (quellcode-Kopie grün), `test-auswahl-puls` erwartet Editor v1.8.5; `tools/test-cloud.mjs`/`smoke.mjs` lokal ohne jsdom nicht lauffähig. Offen: Rainers Sichtprüfung der Landschaft (Wiesen/Wälder/Banner/Rauch/Berge, FPS), neue NPCs nicht eigens vertont, Mitspieler simuliert.

## 2026-12-17 – Editor v1.9.7 Sync auf Spiel v5.1 / Stufe 51 (Ronny + Muse, nur Editor, LIVE)

- Basis frischer main-Head `ebc05fa` (Stufe 51 / v5.1 Neutrale Tiefenstadt von deinemama677, Editor v1.9.6). Ronny-Regel 2026-12-16: Editor immer auf Stand der aktuellen Spielversion halten.
- Editor aus aktuellem `quellcode/` neu gebaut (`bun run build:einzeldatei`, nur `dist/editor.html` als `editor.html` übernommen): Tiefenstadt (480 × 480 m), Tiefenbahnhof Grauwacht, neue NPCs/Dienste und Raid-Umgebung sind jetzt auch im Editor sichtbar statt altem v1.9.6-Stand ohne Stadt. Keine neuen Bauplan-Katalog-Einträge in Stufe 51, deshalb keine neuen Palette-Objekte; `EDITOR_VERSION` v1.9.7 (`editorBoot.ts` quellcode + Root-Spiegel), Versions-Checks der Stufe-48/49/50/51-Tests auf v1.9.7 gehoben, neuer Test `scripts/test-editor-v197.ts`.
- Spiel unverändert: `index.html`, `GAME_VERSION` v5.1, `quellcode/package.json` und `welt-overrides.json` nicht angefasst. Editor ohne Audio (kein `voice-audio`), Editor-Marker vorhanden, kein Artifact-Tunnel.
- Prüfung Stufe 51: Schutz-Check `index.html` 17/17 (1326 m, PBR, Audio 499 extern ?v=51, Cloud einmal, Save v1+v2, Editor-Overrides/Löschungen 1144, Batching/Shader), kein Rückschritt. Tests: Typecheck, Editor-Boot, Stufe 51, Löschungen, Objekt-Merge (Root), Editor v1.9.7 grün. Ehrlich: `test:objekt-merge` im `quellcode/`-Ordner vorbestehend ohne Datei (Root-Version grün); Sichtprüfung Ronny offen (Editor öffnen, Tiefenstadt/Bahnhof ansehen).

## 2026-12-17 – Stufe 51 / v5.1 Neutrale Tiefenstadt (Rainer + Muse, nur Spiel, LIVE)

- Basis frischer main-Head `0bd586a` (Spiel v5.0.6, Editor v1.9.6), Backup-Branch `backup/stufe-50.6` auf `0bd586a`, Staging-Branch `stufe-51`. Editor (`editor.html`, Blob `5af20a4`) und `welt-overrides.json` (Blob `00189b46`) unverändert; Editor-Version bleibt v1.9.6. Gemeinsame Dateien `engine.ts`/`App.tsx` nur im Spiel-Teil geändert.
- Rainer-Idee: riesige neutrale Untergrundstadt, mindestens 4× Grauwacht. Gebaut: Tiefenstadt 480 × 480 m als eigene Dimension (Zentrum 1500/2150), Tiefenbahnhof in Grauwacht (Südwest, roh -28/118, Schaffnerin Mila), Zug kostenlos, Hauptbahnhof + innerstädtische Tiefenbahn (5 Stationen), Rückfahrt auf den Bahnsteig.
- Stadt voll dekoriert: Höhlenwände/Decke, Stalaktiten, Kristalle, Laternen-Alleen, Ringstraßen, Friedensplatz mit Kristallherz/Brunnen/Statuen und vier Botschaften (vierte versiegelt bis zur vierten Fraktion mit eigener Map), über 70 Häuser, Markt der vier Banner (18 Stände), Wohnviertel, Tiefenstall, Begleiterhaus, Eckplätze mit Brunnen/Bänken/Bannern.
- Berufe für alle Fraktionen gemeinsam: Meisterhallen im Norden mit allen 10 Stationen (+50 %, bester Bonus) + Meistern, Sammelberufs-Häuser (Bergbau/Holzfällen/Ernten/Häuten/Angeln). Dienste nur vor Ort: Markt, Lager, Bank der Tiefenstadt (eigenes Lager `tiefenstadt`, Lagerplätze wie WoW-Bank, Zugriff nur in der Bank – niemals Menü/Ferne; Ein-/Auslager-Knöpfe rendern nur bei `canUseStorage`), Gasthaus-Respawn, Barbier, Makler, Stall, Begleiter. Gildenbank/Gildenlager ebenfalls nur in der Gildenhalle bedienbar.
- Kein Kampf in der Tiefenstadt: Angriff/Fähigkeiten/PvP/Duell/Arena/Kopfgeld/Außenposten-Rush/Gebietskrieg gesperrt, keine Feinde, nur freundliche NPCs (Meister, Dienste, Botschafter, neutrale Tiefenwachen, Bewohner). Draußen feindlich: Nur eigene Hauptstadt + Tiefenstadt sicher; fremde Fraktions-Hauptstädte (Grauwacht/Sonnenbund, Ruinen von Karath/Nachtwacht, Salzhafen/Sturmklinge) warnen an der Grenze, 6 s Gnadenfrist, dann beschießen Stadtwachen + Verteidiger (simulierte Spieler, Fernkampf, Wellen). Neue Charaktere starten in ihrer eigenen Fraktions-Hauptstadt; alte Charaktere/Saves bleiben.
- Quests: kleine Tiefenstadt-Kette (6, ab Schaffnerin Mila) + Endgame-Kette „Das Tiefenherz“ (4). Riesiger 20er-Raid „Das Tiefenherz“ unter der Stadt (Eingang Nordtor Meisterhallen, Mindestlevel 38, empfohlen Lv. 40, 19 simulierte Mitspieler 3 Tanks/4 Heiler/12 DPS, Gegner-HP ×2, Bosse Torwächter/Siegelhüterin/König unter dem Berg, Tiefenherz-Splitter, größere Belohnungen/Wochenbelohnung, End-Teleporter zurück in die Tiefenstadt).
- Skalierungs-Regime beachtet: Stadt/Stationen/Bank/Raid-Eingang unskaliert (Instanzen x>700), Bahnhof-POI/Safe-Zone/Quest roh, Lager/Fraktionsgebiete skaliert; Tiefenbahnhof nach `scaleWorldPositions()` in echten Koordinaten gebaut (wie `buildStage32`), damit Zug/Bahnsteig/Kollision exakt übereinstimmen.
- Versionen: Spiel v5.1/Stufe 51 (`GAME_VERSION`, `quellcode/package.json` 5.1.0), Audio 499 extern `voice-audio-1..8.js?v=51`, Cloud-Overlay genau einmal, Perf-Fixes im Quellcode (nicht erneut angewendet). Tests: Typecheck grün, `test:stufe51` (21 Checks) + Stufe 50/49/48/47/41 + Hauptmenü/Lazyload grün, Schutz-Check 17/17, Skript-Syntax `node --check` grün. Ehrlich offen: `tools/test-cloud.mjs`/`smoke.mjs` lokal ohne jsdom nicht lauffähig; neue NPCs noch nicht eigens vertont; Mitspieler/Verteidiger simuliert; Rainers Sichtprüfung (Bahnhof, Ankunft, Viertel, Bank, Raid, Beschuss) steht aus; vierte Fraktion + eigene Maps folgen später.

## 2026-12-16 – Editor v1.9.6 Flussufer + Dorf-Kollision (Ronny + Muse, NICHT veröffentlicht)

- Basis Editor v1.9.5/Spiel v5.0.5, Head `85b85bb`. Ronny-Screenshots: Flussufer immer noch falsch/abgehackt, Dorf verschieben ließ Kollisionen zurück.
- Fluss Ursachen gefunden: Teich-Profil dammte den Silberfluss zu (Sohle z~30/62 auf 0 m statt unter Wasserlinie -0,55), Mündung stieg aufs Stadtplateau (+1,25) statt ins Meer, eckige Polylinie = Knicke im Ufer, Reichweiten-Sprung der Stadtplateaus riss Stufe bei z=124, lineare Küstenrampe = Klippe.
- Fix: Flusslauf Chaikin-geglättet; Kanal als letzter Terrain-Schritt nur absenkend (min-Profil, Sohle durchgehend < -0,7, Böschung breit/weich bis 17 m, Uferhöhe zur Küste auf Wasserlinie abgesenkt = bündige Mündung, See/Teich bleiben tiefer); Stadtplateau-Reichweite weich geblendet; Küste Smoothstep statt Rampe; Bett-Band folgt geglätteter Kurve + neuem Profil. Numerisch geprüft (test:editor-v196): Sohle max -0,96, Ufer-Schritt max 0,48 m/m.
- Dorf-Kollision Ursachen: Rahmenauswahl kappte bei 600 Objekten (Zaun-Dorf!), besitzerlose Collider im Bereich und Besitzer-Objekte mit Zentrum außerhalb des Rahmens blieben zurück.
- Fix: Rahmenauswahl 4000; Mehrfachauswahl-Ziehen erweitert Auswahl um Besitzer-Objekte im Bereich und nimmt besitzerlose Collider exakt relativ mit (Verschieben/Drehen/Skalieren/Pfeiltasten, Undo inkl.); Kopieren/Einfügen + Duplizieren inkl. eigenständiger Collider; Löschen nimmt besitzerlose Collider im Bereich mit. Reine Helfer in colliderEditor.ts (auswahlBounds/transformColliderSpec).
- Spiel v5.0.6, Editor v1.9.6. Tests: Typecheck, test:editor-v196, Editor-Boot, Schutz-Check 17/17 (Audio 499 extern ?v=506, Cloud einmal, Editor ohne Audio). Sichtprüfung Ronny offen: Flussufer/Mündung ansehen, Dorf Rahmen ziehen + verschieben, Kollisionen müssen mitkommen.

## 2026-12-16 – Editor v1.9.5 Kollision-Audit aller Bauobjekte (Ronny + Muse, NICHT veröffentlicht)

- Basis Editor v1.9.4/Spiel v5.0.4. Ronny: alle Bauobjekte durchgehen, überall Kollision.
- Audit aller 87 Baupläne: vorher KEINE Kollision bei Steg, Dach (Sattel/flach/Giebel), Tür, Fenster, NPC, Gegner. Falsche Maße: Holztor (Burgtor-Pfosten ±4,6 m), Segelboot (großes Schiff-Maß), Felsgruppe zu klein. Häuser und Wand-vorne waren Vollblöcke und mauerten die Türöffnung zu.
- Fix: `paletteColliderLocals` in colliderEditor.ts – jeder Bauplan feste Kollision: Häuser 5 Wände mit Türöffnung, Wand-vorne 2 Segmente, Steg 6 Pfosten (Deck begehbar), NPC/Gegner Kreis, Dach/Tür/Fenster Box, Reitring 2 Pfosten (Durchgang frei), Laterne/Wegweiser Kreis, Brunnen Kreis, Boot/Tor variantengerecht. Bewusst ohne Collider: Weg (begehbar), Teich (Wasser), Collider-Baupläne selbst.
- Höhen-Check: Collider-Unterkante (`base`) wird exportiert/mitgeführt; unter hoch gesetztem Dach/Fenster geht man durch (Kopf unter Unterkante), niedrige Deko weiter überspringbar.
- Bereits gesetzte Objekte ohne exportierte Collider bekommen beim Laden automatisch die neuen Standard-Collider.
- Spiel v5.0.5, Editor v1.9.5. Tests: Typecheck, test:editor-v195 (alle 87 Baupläne), Editor-Boot, Schutz-Check. Sichtprüfung offen: Steg/Dach/Tür/Fenster/NPC setzen, Kollision ansehen, durch Türöffnung laufen.

## 2026-12-16 – Editor v1.9.4 Autosave-Entwurf + Memory-/Reset-Fix (Ronny + Muse, NICHT veröffentlicht)

- Basis Editor v1.9.3/Spiel v5.0.4, Head `f051d66`. Kumpel-Bericht: viel an Map gemacht, nicht gespeichert, fetter Lag, alles zurückgesetzt.
- Ursachen: (1) Kein Autosave – Crash/OOM/Neustart fiel still auf Live-Stand, ungespeicherte Arbeit weg. (2) „Live-Daten neu laden“ setzte eigene Änderungen auf Live zurück und leerte Undo, Warntext behauptete das Gegenteil. (3) Memory: Undo nur Anzahl-begrenzt (200), Terrain-/Textur-Snapshots konnten hunderte MB werden; Wegpunkt-Griffe bei jeder Mausbewegung neu gebaut ohne Dispose; getEditorInfo scannte alle 250 ms tausende Objekte/Collider + 220k Terrain-Zellen (Lag/GC).
- Fix Entwurf: nach jeder Aktion (Undo-Push/Undo/Redo/Ziehen-Ende) debounced temporärer Entwurf in localStorage (`auralis-editor-entwurf-v1`, schlank ohne alleObjekte, Speicher-voll-Fallback ohne Texturen), zusätzlich beforeunload/Tab-versteckt. Beim Editor-Start automatische Wiederherstellung mit Meldung (Zeit/Änderungen, Warnung wenn Live neuer). Veröffentlichen löscht Entwurf; Datei-Menü „Entwurf verwerfen, Live laden“ nur mit Bestätigung; Statusleiste zeigt Entwurf-Zeit.
- Fix Reset: Live-Reload-Warnung ehrlich (eigene Änderungen werden zurückgesetzt, Entwurf kommt beim Neustart zurück), Entwurf wird vor Reload gesichert.
- Fix Memory: Undo-Byte-Cap 32 MB, Wegpunkt-Griffe Dispose, EditorInfo-Zähler 2-s-Cache.
- Nur Editor v1.9.4, Spiel unverändert v5.0.4. Tests: Typecheck, test:editor-v194 (14 Checks), Editor-Boot. Sichtprüfung offen: bauen, Editor hart neu laden, Entwurf muss zurückkommen.

## 2026-12-16 – Editor v1.9.3 See/Fluss + Wetter aus + Kopierfunktion (Ronny + Muse, NICHT veröffentlicht)

- Basis Editor v1.9.2/Spiel v5.0.3, Head `c4e16e2`.
- See/Fluss sauber: Stillsee rund ohne Bogen/Knick, Profil weich (Smoothstep); Silberfluss-Böschung breit (15 m) mit gedeckelter Uferhöhe statt senkrechter Klippen; Teich-Blend breiter. Numerisch geprüft: max. Höhenschritt 0,36 m je 0,5 m an See/Fluss/Teich.
- Wasser-Shader: Höhenkarte 1024 statt 512 und inkl. Editor-Terrain-Deltas, Region wird nach Pinsel/Import nachgezogen – keine eckigen Teiche mehr über geändertem Gelände.
- Editor: alle Wettereffekte aus (Ronny) – festes klares Tageslicht 11:30, kein Regen/Schnee/Nebel/Wolken/Pollen/Blätter/Blitz, Nebel weit. Spiel-Wetter unverändert.
- Kopierfunktion: Auswahl/Dorf mit Strg+C kopieren (relatives Layout, Wege, Kollision, Textur/Polygon, NPC-/Gegner-Herkunft), Kamera ans Ziel, Strg+V setzt alles dort ein; Knöpfe ⧉ Kopieren/📋 Einfügen + Tasten-Hilfe. Zwischenablage in localStorage.
- Kopierte NPCs/Gegner werden beim Veröffentlichen echte Spawns: Dialog/Quest (Name+dialogKey), Wachen-Patrouille/Posten und Gegner-Stats ans neue Dorf verschoben (`kopieVon` in neueObjekte).
- Spiel v5.0.4, Editor v1.9.3. Tests: Typecheck, test:editor-v193, Editor-Boot, Schutz-Check. Sichtprüfung Ronny offen (See/Fluss, Dorf kopieren).

## 2026-12-16 – Editor v1.9.2 Wege + Terrain-Klippe (Ronny + Muse, NICHT veröffentlicht)

- Basis `de762ac` Editor v1.9.1/Spiel v5.0.2. Ursache: Wege-Engine da, aber kein UI-Einstieg zum Starten.
- Sichtbarer 🛣️ Wege-Knopf in Werkzeuge + Bauen-Panel, Polylinie Punkte klicken, Breite-Slider und Erdweg/Pflaster vor dem Setzen, Fertig (Enter)/Abbrechen (Esc).
- Bestehende Wege: Breite, Erdweg/Pflaster umschalten, Wegpunkte ziehen/hinzufügen/löschen, Entf löschen.
- Tasten-Hilfe unten rechts kontextabhängig für Wege (Wegpunkt/Enter/Esc + Punktezahl).
- Terrain v1.9 geprüft: Teich-Ufer breiteres flacheres Profil (Blend 28 m), Mindesthöhe am Wasserrand weich eingeblendet statt Stufe, Stadtplateau-Südkante Smoothstep statt linear – keine Klippe/abgehackte Kante.
- Ufer bündig: Shore-Blend höhengeführt zur Wasserlinie, Teich-Ufer einbezogen, nasser Saum weich ins Wasser mündend.
- Dynamische Bodentextur nach Höhe: tief Sand, hoch Schnee (Gewichte + Shader), Umgebung/Biome bleiben.
- Dungeon-Knöpfe: Kamera stand 39 m hoch über der Dungeon-Decke (nur Wasser-Ebene sichtbar) – jetzt Kamera im Dungeon (y=6,5), Blick die Halle entlang.
- Spiel v5.0.3 (Terrain/Dungeon-Fix auch live), Editor v1.9.2.
- Tests: Typecheck, test:editor-v192, Editor-Boot, Schutz-Check. Sichtprüfung Ronny offen.

## 2026-12-16 – Editor v1.9 QoL + Spiel v5.0.1 (Ronny + Muse, NICHT veröffentlicht)

- Basis `0916b14` Stufe 50/v5.0, Editor v1.8.5.
- Tasten-Hilfe unten rechts kontextabhängig (Werkzeug/Auswahl/Kollision/Setzen/Terrain/Polygon), ein-/ausklappbar gemerkt, Schnellaktionen Drehen/Kopie/Anspringen/Löschen/Undo/Redo/Snap.
- Neue Gebäude Kategorie „Neu v1.9“: Kapelle, Windmühle, Leuchtturm, Badehaus, Bibliothek, Rathaus, Wachhaus, Teehaus – Engine rendert sie im Spiel, Veröffentlichen bringt sie live.
- Hausbau Teile: Wand vorne (Türöffnung)/hinten/links/rechts/Stein/Ziegel, Dach Sattel/flach/Giebel, Tür Holz/Bogen, Fenster groß/klein/Bogen.
- Terrain komplett bearbeitbar (Pinsel heben/senken/glätten/abflachen/Berg/Tal vorhanden, QoL-Hilfe dazu).
- Stillsee Ufer-Bogen links Richtung Wasser raus, Silberfluss mündet in kleinen Teich (-48,44), weiche Übergänge Smoothstep.
- Freie Editor-Kamera unter Boden bis -60 m, keine Boden-Klemme.
- Tests: Typecheck, test:editor-v19 33 Checks, Editor-Boot, Schutz-Check 17/17. Kein Headless-Screenshot hier möglich, Sichtprüfung Ronny offen.

## 2026-12-16 – Stufe 50 / v5.0: Neues Startbild (Rainer + Muse, nur Spiel, LIVE)

- **Basis:** `e9c039d` (Stufe 49 / v4.9 live, Editor v1.8.5).
  Rainer sah den Startbild-Vorschlag und gab frei: „mach mal,
  aber mach Backup, wenn es mir nicht gefällt, machen wir
  Standard“. Danach: „Okey mach das“ (GitHub-Upload nachholen).
  Backup `backup/stufe-49` auf `e9c039d`, Staging `stufe-50`.
  Editor/`editor.html`/`welt-overrides.json` unverändert.
- **Startbild:** Neuer erster Startbildschirm statt leer/dunkel:
  Grauwacht/Marktplatz bei Sonnenaufgang, Berge/Schloss, Held
  mit Schwert & Schild, „AURALIS“ + „Produktion von Boses“ im
  Bild (1920×1080 WebP als Data-URI in `src/game/startbild.ts`,
  quellcode + Root-src), echter Weiter-Knopf exakt auf der
  Bild-Plakette. Nur Spiel-Teil von `App.tsx`, `GAME_VERSION`
  v5.0 in `sponsors.ts` (quellcode + Root), `quellcode/package.json`
  5.0.0, neuer Test `test-stufe50.ts` (quellcode + Root).
- **LIVE:** Rainer gab frei: „Repo-Build und Tests ausführen und
  Stufe 50 live bringen“. Live-`index.html` frisch aus aktuellem
  `quellcode/` gebaut (Bun-Einzeldatei), Cloud-Overlay aus
  `tools/cloud-overlay.js` genau einmal angehängt, Sprachausgabe
  extern `voice-audio-1..8.js?v=50` (499 Zeilen, unverändert,
  Editor ohne Audio), Perf-Fixes sind seit Stufe 25 im Quellcode
  (`tools/perf-patch.mjs` laut Kopfkommentar nicht erneut anwenden).
  `editor.html`/`welt-overrides.json` unverändert (Blob-Hashes
  geprüft). Test-Stufe50-Splash-Check auf den Splash begrenzt
  (Satz steht legitim in Credits/Hauptmenü), Versions-Checks der
  Stufe-48/49-/Hauptmenü-/Lazyload-/Mauern-Tests auf v5.0 gehoben.
- Tests: Typecheck grün, `test:stufe50` (Root + quellcode),
  Stufe 49/48/47/41, Hauptmenü, Menü, Editor-Boot/Audit/Layout/
  Extras/Menüs/v183, Lazyload, Ladescreen, Welt-Overrides-Merge/
  Löschungen/Objekt-Merge, Bauplan(-Fenster), Auswahl-Puls,
  Schiffe grün; Inline-Skripte + Cloud + Voice-Dateien
  `node --check` ok; `tools/test-cloud.mjs` grün (jsdom);
  Audio-Zählung extern 499; Schutz-Check 17/17.
  Ehrlich rot/vorbestehend: `test-collider` (erwartet Editor
  v1.3/Spiel v4.3), `test-mauern-festung` 1 Check (Region
  Sturmwacht in `state.ts` noch roh 88,14), `test-voice.mjs`
  ohne lokale Voice-Pipeline hier nicht lauffähig.
- Offen: Rainers Sichtprüfung Startbild (Muse-Spiel + GitHub Pages), neue NPCs nicht eigens vertont,
  Mitspieler/Kampf simuliert (echtes Multiplayer = Server).

## 2026-12-16 – Stufe 49 / v4.9: Tasche groß, Haus exakt, Dungeon-Teleporter (Rainer + Muse, nur Spiel)

- **Basis:** `3814223` (Spiel v4.8.3 Ladebildschirm, Editor v1.8.5).
  Rainer: „Ja, mit frischem GitHub-Code Stufe 49 live bringen“.
  Backup `backup/stufe-48.3`, Staging `stufe-49`, dann Merge auf
  `main`. Editor/`editor.html`/`welt-overrides.json` unverändert.
- **1 Charakter-Fenster:** Tasche nicht mehr rechts gequetscht.
  Große Charakter-Show oben (Plätze links/rechts, Figur Mitte),
  Tasche darunter über die volle Breite mit großen Kacheln
  (AW-Differenz + Platzname). Klick legt weiter sofort an,
  Hover/Fokus vergleicht.
- **2 Haus-Innenraum exakt:** Wird je Ausbaustufe komplett neu
  gebaut statt skaliert (alter Ausbau abgebaut). Außen-/Trenn-
  wände bündig, Boden/Decke exakt auf Raummaß, Möbel bündig,
  Kollision genau auf der sichtbaren Wand, Spieler-/Kamera-
  Klemme auf die gebaute Stufe – keine unsichtbaren Wände, kein
  falscher zweiter Raum. Minimap-Grundriss exakt wie gebaut.
  Gemeinsame Dateien `App.tsx`/`engine.ts` nur im Spiel-Teil.
- **3 Teleporter am Dungeon-/Raid-Ende:** Hinter dem Endboss
  zurück genau dorthin, wo man reingegangen ist (Welt-Portal
  oder Grauwacht/Dungeonfinder), wie am Anfang.
- Erhalten: v4.8.1 Mauern/Festung, Editor v1.8.5 + Audit,
  v4.8.2 Lazyload, v4.8.3 Ladebildschirm, Rainers Mapping/
  Overrides, Cloud-Overlay genau einmal, Audio 499 Zeilen
  extern `voice-audio-1..8.js?v=49`, kein Audio im Editor.
  Root-`src/App.tsx`/`engine.ts`/`sponsors.ts` aus `quellcode/`
  synchronisiert.
- Tests: Typecheck grün, `test:stufe49` (Root + quellcode),
  Stufe 48/47/41, Hauptmenü, Menü, Editor-Boot/Audit, Lazyload,
  Ladescreen, Welt-Overrides-Merge/Löschungen/Objekt-Merge,
  Bauplan, Schiffe grün; Inline-Skripte `node --check` ok;
  Schutz-Check 17/17. Ehrlich rot/vorbestehend: `test-collider`
  (erwartet Editor v1.3/Spiel v4.3), `test-mauern-festung`
  1 Check (Region Sturmwacht in `state.ts` noch roh 88,14 –
  v4.8.1 unvollständig, hier nicht angefasst), Root-Kopie
  `test-loeschungen` falscher Pfad (quellcode-Kopie grün),
  `tools/test-cloud.mjs` hier ohne jsdom nicht lauffähig.
- Offen: Rainers Sicht-/Hörprüfung (Tasche, Haus Stufe 3/4,
  Teleporter, Stimme). Neue NPCs nicht eigens vertont,
  Mitspieler/Kampf simuliert (echtes Multiplayer = Server).

## 2026-12-16 – v4.8.3: Echter Ladebildschirm, 3D aus beim Weltbau (Ronny + Muse, nur Spiel)

- **Basis:** `41731de` (Spiel v4.8.2, Editor v1.8.5).
- **Ronny/Log `auralis-debug-c52ade08.log`:** Laden dauerte ewig.
  Phasen selbst nur ms–3,2 s, aber 16–40 s Pausen dazwischen:
  Der Render-Loop rendete zwischen jeder Phase die unfertige Welt
  in Ultra (inkl. Shader-Compile pro neuem Material).
- **Fix:** `weltLaedt` (Weltbau läuft, nicht Editor) pausiert
  Update/Perf/Render komplett – nur Lade-UI mit echtem Fortschritt.
  Phasen-Yields per `setTimeout(0)` statt rAF. Shader-Warmup bleibt
  letzte Ladephase. Erst `worldReady`: einblenden, Kamera snappt
  zum Spieler, Animation/Spiel läuft.
- Ladebildschirm deckend (`bg-[#070b09]`), kein 3D-Durchscheinen.
- Editor/welt-overrides unverändert, Audio 499 extern, Cloud einmal.
- Tests: Typecheck, `test:ladescreen`, Schutz-Check 17/17.

## 2026-12-16 – v4.8.2: Welt erst beim Betreten laden (Ronny + Muse, nur Spiel)

- **Basis:** `858ea9d` (Spiel v4.8.1, Editor v1.8.5).
- **Ronny:** Map nicht beim Spielstart durchladen – erst Hauptmenü,
  Charakter + Server wählen, dann Welt laden/aufbauen. Fade-in-
  Kamerafahrt stockte, weg damit.
- **Engine:** Konstruktor baut im Spiel nur Menü-Vorschau (Licht,
  Held, Bühne), Loop startet sofort. `ensureWorldBuilt()` startet
  den phasenweisen Weltbau genau einmal, aufgerufen in `startGame()`
  nach Charakter-/Serverwahl. Editor baut wie bisher sofort komplett.
- **Ladebildschirm:** echter Phasen-Fortschritt (`worldLoadRef`),
  kein Zeit-Fake mehr; kein Welt-Ladebalken mehr über dem Menü.
- **Kamera:** `snapCameraToPlayer()` beim Betreten – steht sofort
  hinter dem Spieler, kein Flug von der Vorschau-Bühne (1500/1260).
- Charakter/Cloud/Save unverändert, Audio 499 extern `?v=482`,
  Cloud einmal, Editor/welt-overrides nicht angefasst.
- Tests: Typecheck, `test:lazyload`, Schutz-Check 17/17.

## 2026-12-16 – Editor v1.8.5: Alle Objekte auditiert, Steg pickbar (Ronny + Muse, nur Editor)

- **Basis:** `df58240` (Spiel v4.8.1, Editor v1.8.4).
- **Ursache Stillsee-Steg:** Einzel-Mesh-Objekte (Planken/Pfosten,
  Auto-Deko ohne Kinder) wurden in `editorPick` ausgeschlossen
  (`children.length > 0`) – anklickbar nur über Collider/Ring,
  nicht verschiebbar. Jetzt auch `THREE.Mesh`-Wurzeln pickbar.
- **Collider-Boxen** (cyan) fangen ausserhalb des Kollision-
  Werkzeugs keine Objekt-Klicks mehr ab; Objekt gewinnt.
- **Ziehen bewegt auch im Auswahl-Werkzeug** (Rahmen nur ins Leere).
- **Audit:** 20 Objekttypen (haus/mauer/tor/turm/deko/steg/npc/
  gegner/knoten/weg/schrein/station/palisade/schatz/platz/
  grundstueck/spielerhaus/angelstelle/aussichtspunkt/sternenstein)
  + Instanzen + Proxy-Marker + Collider: Auswahl/Verschieben/
  Drehen/Skalieren/Löschen geprüft, `test:editor-audit` grün.
- Spiel unverändert, kein Audio im Editor.

## 2026-12-16 – v4.8.1 / Editor v1.8.4: Mauern + Festung Sturmwacht neu (Ronny + Muse, Spiel+Editor, NICHT veröffentlicht)

- **Basis:** `c3a709f` (Stufe 48/v4.8 live, Editor v1.8.3).
  Arbeitsbeginn war `d775195`; Head vor Paketbau erneut geprüft,
  Änderung auf Stufe 48 neu aufgesetzt statt sie zu überschreiben.
- **Handwerksviertel:** Westmauer Süd + Südmauer werden im Code
  gar nicht mehr gebaut (keine Meshes, keine Kollision). Nord/Ost/
  West-Nord sind jetzt je EIN Editor-Objekt (Typ `mauer`, stabile
  IDs `mauer:handwerksviertel-nord/-ost/-west-nord`) statt
  Auto-Deko – auch die >90-m-Mauern, die die Auto-Registrierung
  übersprungen hatte. Kollision gehört zum Objekt.
- **Festung Sturmwacht neu** auf freier Fläche roh (88,-38)
  nördlich des alten, von Ronny eingerissenen Standorts (88,14),
  der leer bleibt. 5 Mauern, Westtor, 4 Ecktürme, Bergfried,
  Banner, Fackeln, Schrein – alle editor-bearbeitbar mit stabilen
  IDs `*:festung-sturmwacht-*`, Kollision am Objekt. POI/Region/
  Schrein/Teleport/NPC Brann/Festungswächter/Belagerung/Invasion/
  Straßen/Karte zeigen auf den neuen Standort.
- **Overrides:** Firestore-Basis (Vorarbeit 2026-12-16) erhalten.
  Nur entfernt: Löschungen von Ort-/Region-Marker + Festungs-
  wächter (sonst löscht der Alt-Match die neue Festung) und die
  Collider-Löschungen der bleibenden Viertelmauern (Kollision
  wieder am Objekt). West/Süd-Löschungen bleiben.
- Audio 499 extern `voice-audio-1..8.js?v=481`, Cloud genau
  einmal im Spiel, Editor ohne Audio, kein Editor-Button im Spiel.
- **NICHT veröffentlicht** – Paket liegt bereit, Live-Gang erst
  nach Ronnys Sichtprüfung + Head-Prüfung. Firestore-Hinweis:
  Spiel lädt neueren Firestore-Stand vor GitHub-Datei; Overrides
  müssen in Firestore `welt/live` landen (Editor-Veröffentlichen),
  die Datei allein reicht nicht.

## 2026-12-16 – Stufe 48 / v4.8 LIVE: Rainers 9 Fixes (Rainer + Muse, nur Spiel)

- Rainer-Freigabe „ja hau es in gibhub rein“ nach Stufe 48 im
  Muse-Spiel. **Merge auf neuesten `main` `d775195`** (v4.7.2
  Hauptmenü/Login neu + Editor v1.8.3), nicht auf alter Stufe-47-
  Basis: Hauptmenü (Account → Charakter → Server), Medieval-Menü
  v4.7.1 und Editor v1.8.3 bleiben erhalten. Backup des bisherigen
  Live-Stands: Branch `backup/stufe-47.2` auf `d775195`, Staging
  Branch `stufe-48` vor Live. `editor.html` und
  `welt-overrides.json` (Ronnys Mapping, 565 Löschungen)
  unverändert, Audio 499 Zeilen extern `voice-audio-1..8.js?v=48`,
  Cloud-Overlay genau einmal.
- **1 Zeitrennen:** Start im Stall per E-Panel setzte nicht auf
  (uiOpen-Sperre in `toggleMount`). Rennen spawnt jetzt garantiert
  beritten, Countdown-Sicherheitsnetz inklusive.
- **2 Tasche:** Charakter-Fenster schneidet die Tasche nicht mehr
  ab (4 Spalten erst ab 1500 px, sonst Tasche volle Breite darunter,
  Raster statt Flex, kein horizontales Abschneiden).
- **3 Eigener Name:** „Eigenen Namen anzeigen“ in Einstellungen
  (Spiel), Standard an, abschaltbar (Nameplate-Fade kennt Spieler).
- **4 Haus-Erweiterung komplett:** Decke über ganzem Innenraum,
  Licht in jedem Raum/Eingang, Wände mit Emissive nie schwarz/
  unsichtbar, Haus-Hemisphäre heller, Nebel weiter.
- **5 Karten-Pfeile:** Minimap- und M-Karten-Pfeil ca. 45 % Größe,
  Puls-Ring und „Du“-Schild angepasst, Richtung weiter klar.
- **6 NPCs/Quest:** Gruß nur einmal beim Betreten des 10-m-
  Umkreises, erst wieder nach >16 m Abstand + 5 Min. Pause je NPC,
  global 20 s. Quest-Annahme und „Vorlesen“ lesen die Quest
  (Titel+Beschreibung bzw. Story-Dialog), nicht den Gruß erneut.
- **7 Basar-Schild:** Stände, NPCs und Schild aus denselben
  `BAZAAR_STALLS`-Daten (Skalierung roh↔1326 m beachtet, kein
  Doppel-Skalieren), Schild mittig vor den Ständen, beidseitig
  lesbar.
- **8 Angeln wie New World:** Kein E-Meter mehr. Auswerfen,
  Schwimmer wird angetäuscht (zuckt), verschwindet beim Biss,
  ziehen (Linksklick/E, 2,6 s Fenster), Linksklick/Taste/Button
  halten und einholen mit Fortschritt + Schnur-Spannung, bei
  Fisch-Kampf loslassen. Touch-Halten-Button, Köder/Wetter/
  Angel-Level wie bisher.
- **9 Deutsche Sprachausgabe:** Vertonte Stimmen (499) haben
  Vorrang. „Stimme testen“ spielt jetzt garantiert eine vertonte
  Zeile (Hauptmannin Mara), auch bei Aus/Stumm – vorher stumm
  (`speakGerman` war No-Op). Automatisch beste deutsche Stimme
  wird angezeigt/wählbar; Browser-Stimme nur als Fallback ohne
  vertonte Runtime, Editor bleibt audiofrei.
- **Quellcode-Bäume synchronisiert:** `src/` auf `quellcode/`-
  Stand gebracht (App/theme/engine/state/speech/sponsors +
  fehlendes `src/game/geforce008Logo.ts`), damit Root-Tests nicht
  auf altem Stand laufen. Veraltete Test-Erwartungen angepasst
  (Hauptmenü-Version, Auswahl-Puls Editor v1.8.3, Bauplan-Button).
- Neuer Test `test-stufe48.ts` (quellcode + root). Schutz-Check
  17/17, Typecheck, Build, Stufe-48/47, Hauptmenü, Menü,
  Editor-Boot/v1.8.3/Auswahl-Puls/Bauplan(-Fenster)/Menüs/Extras/
  Layout, Objekt-Merge, Welt-Overrides-Merge, Schiffe+Live,
  Löschungen grün; `node --check` Bundle + Cloud/Voice-Overlay ok.
  Ehrlich offen: Rainers Sicht-/Hörprüfung auf GitHub Pages
  (Rennen-Start, Tasche, Haus, Basar-Schild, Angeln, Stimme
  testen), neue NPCs nicht eigens vertont, Mitspieler simuliert,
  `tools/test-cloud.mjs` hier ohne jsdom nicht lauffähig,
  `test-collider.ts` erwartet noch Editor v1.3/Spiel v4.3
  (schon vor Stufe 48 rot).

## 2026-12-16 – Editor v1.8.3: Kollision selbst erstellen, Kamera/Zoom (Ronny + Muse, nur Editor)

- **Kollision erstellen:** Buttons Box-/Zylinder-Kollision im
  Kollision-Panel, erscheint vor der Kamera, sofort ausgewählt.
  Länge/Breite/Höhe (Zylinder Radius/Höhe) per Slider + Zahl,
  ziehen/R drehen/Entf löschen/Strg+D duplizieren wie Objekt.
- **Kamera-Sprung-Fix:** Yaw war Pi (Blick weg vom Objekt, 180 Grad
  verdreht). Jetzt Kamera vor/über Objekt, Blick direkt darauf,
  Abstand nach Objektgröße (Objekt + Kollision + Home).
- **Mausrad = Zoom** rein/raus, Kamera-Tempo auf **Numpad +/−**.
- **Hilfe:** Einstellungs-Button Steuerung anpassen (Tempo-Slider,
  Tastenübersicht).
- Basis `bac3c3f`, Spiel/index/welt unverändert. Typecheck/Build
  (Titel Welt-Editor v1.8.3), test-editor-v183 8 Checks,
  Editor-Boot grün. Sichtprüfung Ronny offen.

## 2026-12-16 – v4.7.2: Hauptmenü/Login komplett neu (Ronny + Muse, nur Spiel)

- Ronny: Hauptmenü/Login/Serverauswahl hässlich und unübersichtlich.
- **Neuer Ablauf:** Kein Account = erst Anmelde-Maske, dann
  Charakterauswahl, **Serverauswahl erst nach dem Charakter**
  (Schritt-Anzeige 1 Account / 2 Charakter / 3 Server).
- **Hilfe-Button:** Tutorial, aktuelle Version, was man machen kann,
  aktueller Changelog (Stufe 47/v4.7.1/v4.7.2) – alte Stufe-22-Textwand
  aus dem Hauptmenü entfernt.
- **Einstellungen-Button:** Allgemein (Ton/Maus/UI/Vollbild),
  **Steuerung direkt bearbeitbar** mit Tastatur-Grafik (gold = belegt,
  grau = reserviert, Klick auf Taste oder Tastendruck), Account-Tab
  (Abmelden/Passwort ändern/Account löschen) nur wenn angemeldet.
  Hauptmenü-Steuerung/Einstellungen werden beim Spielstart auf den
  Charakter übernommen.
- **Über-uns-Button:** App installieren, Partner, Sponsorenfenster,
  Vollbild, Credits.
- **Changelog Stufe 47** als auffälliges Gold-Banner direkt im
  Hauptmenü. Medieval-Look wie v4.7.1.
- Basis-Head `602247f` (Editor v1.8.2), Spiel aus aktuellem
  `quellcode/`. Editor/`welt-overrides.json` unverändert, kein
  Editor-Button im Spiel, Audio 499 extern `voice-audio-1..8.js?v=472`,
  Cloud einmal. Neuer Test `test-hauptmenue.ts`, Typecheck/Build/
  Stufe-47/Editor-Boot/Cloud grün, Schutz-Check 17/17.
  Ehrlich offen: Sichtprüfung Ronny (Ablauf durchklicken).

## 2026-12-16 – Editor v1.8.2: Ausgewaehltes Objekt blinkt (Ronny + Muse, nur Editor)

- Ronny: In der Objektliste Objekt/Kollision auswaehlen -> Kamera
  springt hin, aber man sieht nicht, welches Objekt es ist.
- **Fix:** Ausgewaehltes Objekt bekommt eine pulsierende Huelle
  (halbtransparente Fuellung + leuchtende Kanten um die Bounding-Box,
  Fade in/out ~1,9 s, Haupt-Auswahl gold, Mehrfachauswahl blau),
  Boden-Ring pulsiert mit. Aktive Kollision pulsiert ebenfalls
  (Opacity + leichtes Atmen). Bis zur Abwahl, dann alles weg.
- Nur Overlay, keine Material-/Emissive-Aenderung am Objekt
  (Materialien geteilt/gebatcht) – andere Objekte unveraendert.
  Max. 24 Huellen (Performance), Rest nur Ring. Huelle folgt dem
  Objekt beim Ziehen.
- Basis-Head `fdc9b80` (Editor v1.8.1), Editor aus aktuellem
  `quellcode/`. Spiel/`index.html`/`welt-overrides.json`
  unveraendert, kein Audio im Editor.
- Neuer Test `test-auswahl-puls.ts`, Typecheck/Build/Editor-Boot
  gruen. Ehrlich offen: Sichtpruefung Ronny (Objektliste anklicken,
  Objekt muss blinken).
- **Zusatz Bauplan-Fenster:** Ronny: Fenster oeffnet bei ihm immer
  noch nicht, bleibt in der Leiste. Jetzt **📐 Baupläne-Knopf oben
  in der Kopfleiste** (neben Veroeffentlichen), Fenster auf oberster
  Ebene + Portal an document.body, linker Inline-Knopf entfernt
  (nur Hinweis). Version oben sichtbar (Welt-Editor v1.8.2) –
  sieht Ronny eine aeltere Version, laedt seine Editor-App eine
  alte lokale Kopie (Update-Knopf der App / Cache), nicht Live.

## 2026-12-16 – Editor v1.8.1: Bauplan-Fenster wirklich gross (Ronny + Muse, nur Editor)

- Ronny-Screenshot: Bauplan-Auswahl immer noch schmale Liste,
  Kategorien gequetscht, Karten abgeschnitten – kein eigenes Fenster.
- **Ursache:** Das v1.8-Fenster war `fixed inset-0`, hing aber im
  Dock-Panel (`overflow-hidden` + `backdrop-blur-md`). Das macht das
  Panel zum Bezugskasten fuer fixed-Elemente – Fenster wurde auf
  Panelbreite gequetscht und abgeschnitten. Gleicher Bug wie
  Dropdowns v1.6.1, hier uebersehen. Kein Cache-Problem.
- **Fix:** Fenster per React-Portal direkt an `document.body`,
  zentriert, `min(1100px, 94vw)` breit (mind. 900px bzw. 94vw),
  Kategorien oben einzeilig (nowrap), 4 breite Karten pro Seite mit
  Vorschau + Name + Massen lesbar, Zurueck/Weiter unten.
  Inline-Liste gibt es nicht mehr, nur noch der Button
  „Bauplan waehlen …".
- Basis-Head `20cdd3a` (Spiel v4.7.1), Editor aus aktuellem
  `quellcode/`. Spiel/`index.html`/`welt-overrides.json`
  unveraendert, kein Audio im Editor.
- Test `test-bauplan-fenster.ts` erweitert (Portal/Ursache/Breite),
  Typecheck/Build (Titel Welt-Editor v1.8.1)/Editor-Boot/
  Stufe-47 gruen. Ehrlich offen: kein Headless-Browser hier,
  Sichtpruefung Ronny (Button klicken, Fenster muss gross
  zentriert aufgehen).

## 2026-12-16 – Stufe 47.1 / v4.7.1: Menüoberfläche komplett überarbeitet (Ronny + Muse, nur Spiel)

- Ronny: ESC-Menü komplett unübersichtlich, Medieval-UI als Stil-
  Referenz (Magnific) – eigener CSS-Look dunkel/Messing/Ornamente,
  keine fremden Assets kopiert.
- **ESC-Menü neu:** Kategorien-Spalte links (Mein Held / Berufe &
  Dienste / Welt & Leute / System) mit großen Medieval-Buttons
  (Charakter, Inventar, Quests, Karte, Berufe, Haus, Einstellungen,
  Hilfe u. a.), aktive Kategorie gold. Die zwei horizontalen
  Scroll-Leisten (Haupt-Tabs + Kategorie-Leiste) sind raus – kein
  Hin-und-her-Scrollen, keine Überlappung. Handy: Kategorien als
  kompaktes Raster oben, Inhalt darunter.
- Hauptmenü/HUD-Buttons und Menü-Karten im gleichen Medieval-Rahmen
  (Messing-Doppelrahmen, Diamant-Ornamente, Serifenschrift).
- Kein Editor-Button zurück im Spiel, Editor v1.8 unverändert,
  `welt-overrides.json` unverändert. Stufe-47-Inhalte (Dienste bei
  NPCs, kein Kauf-Cap, NPC-Grüße) erhalten, Audio 499 extern
  `voice-audio-1..8.js?v=471`, Cloud einmal.
- Neuer Test `test-menue.ts`, Typecheck/Build/Stufe-47/Editor-Boot/
  Cloud-Tests grün, Schutz-Check 17/17. Basis-Head `24c6a99`
  (Editor v1.8). Ehrlich offen: Sichtprüfung Ronny (ESC-Menü,
  Screenshots für Feinschliff); Headless-Screenshot hier nicht
  möglich, Vorschau-Datei liegt bei.

## 2026-12-16 – Editor v1.8: auf Stufe-47-Stand + Bauplan-Fenster (Ronny + Muse, nur Editor)

- Ronny: Editor immer up to date mit aktueller Spielversion, neue
  Dinge im Editor; Baupläne eigenes Fenster, kein Scrollen.
- Editor aus aktuellem `quellcode/` Stufe 47 (v4.7) gebaut,
  Basis-Head `214e0b0`. Neue Kategorie **Stufe 47** im
  Bauplan-Katalog: Barbierhaus, Lagerhaus, Stall, Jägerhaus +
  Dienst-NPCs Barbierin/Stallmeisterin/Jäger/Lagerverwalterin
  (echte Modelle, Vorschau/Ghost, feste Kollision).
- **Bauplan-Fenster:** Kategorien oben, Suche, **4 Karten pro
  Seite** mit großer 3D-Vorschau, unten **Zurück/Weiter** +
  Seitenanzeige, kein Scrollen in der Liste. Auswahl = Ghost
  wie bisher (grün frei/rot Kollision, R drehen, +/− Größe).
- Spiel unverändert (v4.7), `index.html`/`welt-overrides.json`
  nicht angefasst. Neuer Test `test-bauplan-fenster.ts`,
  Typecheck/Build/Editor-Boot/Stufe-47-Tests grün.
- Ehrlich offen: Sichtprüfung Ronny (Fenster/Kategorien/Weiter,
  Stufe-47-Baupläne setzen); Headless-Screenshot hier blockiert.

## 2026-12-16 – Stufe 47 / v4.7 LIVE: Menü nur Info, Dienste bei NPCs (Rainer + Muse, Spiel-Update, kein Editor-Update)

- Rainer: Alles Spielbare in der Welt bei NPCs/Gebäuden, Menü nur
  Info und schöner/übersichtlicher. Umgesetzt: Menü gruppiert,
  **Maklerhaus & Barbier raus aus dem Menü** (Wegweiser-Info zeigt
  den zuständigen NPC), Craften nur an Stationen bei den Meistern
  (Holz Sägewerk/Sägemeister, Edelsteine/Erz Juwelierin u. a.),
  Markt & Lager nur bei Händler Bero / Lagerverwalterin Greta im
  neuen **Lagerhaus**, Reittiere & Reitrennen nur im Stall (neu
  **Stall von Grauwacht**, Stallmeisterin Frieda; Salzhafen Jorek,
  Yumara Nia), Begleiter bei **Jäger Wulfhart** im neuen Jägerhaus
  (Marla Sturmhafen bleibt), neues **Barbierhaus** mit Lotta,
  Häuser nur bei Maklerin Freya. Fraktions-/Endgame-Läden ebenfalls
  nur vor Ort.
- **NPC-Händler ohne Kauf-Cap:** Basar-Tagesvorrat/Cap entfernt,
  Kauf ×1/×10/×50 (nur Gold/Inventarplatz begrenzen).
- **Rennen-Spawn-Bug behoben:** Spawn-Garantie auf dem Rennboden
  (kein Spawn im Boden, kein Feststecken), eigene Instanz-Grenzen.
  Dazu **Charakter-zurücksetzen-Button (10 m)** im Menü + Hilfe
  und Feststeck-Erkennung mit Hinweis.
- **NPCs besser sichtbar & grüßen mit Pause:** größere Figuren/
  Namens-/Rollenschilder (NPC-Schilder bis 85 m, durch Wände
  lesbar), Bodenringe (gold = Dienst-NPC, türkis = NPC, blau =
  simulierter Mitspieler). Gruß nur beim Näherkommen (<8 m),
  erst wieder nach >13 m Abstand + 2 Min. Pause je NPC, Sprüche
  rotieren, global mind. 14 s Abstand, nicht im Menü/Dialog.
- **Merge auf aktuellen Stand, nichts überschrieben:** Basis-Head
  `2585620` (Editor v1.7). Stufe 47 wurde in `quellcode/` auf
  46.1 (Editor-Löschungen, spawnNpcs einmal) + 46.2 (Schiffe nur
  Editor-Bauplan, Live-Welt Firestore ohne Token, kein Editor im
  Spiel) + Editor v1.7 gemergt; gemeinsame Dateien App/engine nur
  im Spielteil geändert, Editor-Version/-Verhalten unverändert.
  `editor.html` + `welt-overrides.json` unverändert. Backup des
  bisherigen Live-Stands: Branch `backup/stufe-46.2` auf `2585620`.
  Koordinaten der Dienst-NPCs in der 1326-m-Welt skaliert
  (roh × WORLD_SCALE wie NPC_SHOPS), sonst wäre Stall/Jäger-Kauf
  immer „zu weit weg“ gewesen.
- **Quellcode-Bäume synchronisiert:** `quellcode/src/game/
  firebase.ts` + `bauplanKatalog.ts` auf 46.2-Stand aus `src/`
  gebracht (Live-Welt-Funktionen + Schiff-Baupläne fehlten in
  `quellcode/`, Engine importierte sie schon – Build wäre kaputt
  gewesen). `src/game/engine.ts` + `src/game/sponsors.ts` auf
  Stufe 47 gespiegelt. Ehrlich: `src/App.tsx`/`src/game/state.ts`
  liegen weiter vor Stufe 46 zurück, Build-Quelle ist
  `quellcode/`; `scripts/test-editor-menus.ts` ist deshalb schon
  auf dem Basis-Head rot (liest veraltete `src/App.tsx`).
- Audio 499 Zeilen unverändert extern `voice-audio-1..8.js?v=47`,
  Cloud-Overlay genau einmal (auralis-de4e4), kein Browser-TTS.
  Neuer Test `quellcode/scripts/test-stufe47.ts`.
  Schutz-Check 17/17, Typecheck + Tests grün (Stufe 47,
  Editor-Boot, Stufe 41, Objekt-Merge, Editor-Layout,
  Welt-Overrides-Merge, Schiffe+Live; Lösch-Logik grün,
  Overrides-Datei im Schutz-Check 565 Löschungen vollständig).
- Ehrlich offen: Rainers Sicht-/Hörprüfung (neue Gebäude/NPCs,
  Reset-Button, Rennen-Start), neue NPCs (Frieda/Lotta/Greta/
  Wulfhart) noch nicht eigens vertont, Mitspieler simuliert,
  Echtzeit/Dedicated Server + UE5 spätere Stufen.

## 2026-12-15 – Editor v1.7: Objekt-Merge, gleichzeitiges Arbeiten (Ronny + Muse, nur Editor)

- Ronny: Zwei Editoren parallel (Dorf A / Dorf B), beide speichern,
  beide Änderungen müssen drin bleiben – nicht nacheinander arbeiten.
- 3-Wege-Merge je Objekt über stabile ID (`mergeWeltOverrides3` in
  `weltOverrides.ts`): Basis-Stand beim Laden merken, beim
  Veröffentlichen aktuellen Live-Stand laden, Änderungen seit Basis
  + eigene Änderungen mergen. Gilt für Änderungen, Wege, neue
  Objekte, Collider, Texturen, Boden-Patches, Eigen-Baupläne und
  Terrain-Zellen. Rücknahmen/Löschungen stehen nicht mehr auf.
- Konflikt (gleiches Objekt von beiden verschieden geändert):
  letzter Veröffentlicher gewinnt, Warnung + Namen in der
  Veröffentlichen-Meldung. Bericht nennt übernommene Änderungen
  des anderen Editors.
- Gilt für Live-Veröffentlichen (Firestore) und GitHub-Fallback.
  Nach erfolgreichem Veröffentlichen wird der gemergte Stand neue
  Basis. Ehrlich: winziges Zeitfenster zwischen Live-Lesen und
  Schreiben bleibt (keine Firestore-Transaktion über Chunks).
- Neuer Test `quellcode/scripts/test-objekt-merge.ts` (zwei Editoren
  simuliert: Dorf A/B, Konflikt, Rücknahme, Löschung). Spiel
  unverändert (v4.6.2), `index.html`/`welt-overrides.json` nicht
  angefasst. Basis-Head `75791f8` (Editor v1.6.1).

## 2026-12-15 – Editor v1.6.1: Dropdown-Menüs öffnen wieder (Ronny + Muse, nur Editor)

- Ronny: Datei/Ansicht/Werkzeuge/Layout/Hilfe anklicken änderte nur die
  Button-Farbe, nichts klappte auf. Ursache: Kopfleiste hatte
  `overflow-hidden` + `backdrop-blur` – das `fixed`-Dropdown wurde
  relativ zur Leiste positioniert und von ihr weggeschnitten.
- Fix: Kopfleiste ohne overflow-hidden/Blur, Dropdown absolut direkt
  unter dem Button (max. Fensterhöhe, eigenes Scrollen), Esc und
  Klick daneben schließen, aria-expanded. Versionsanzeige korrigiert
  (stand noch v1.5 in der Leiste). Build-Regex erlaubt jetzt x.y.z.
- Neuer Test `quellcode/scripts/test-editor-menus.ts`. Spiel
  unverändert (v4.6.2), `index.html`/`welt-overrides.json` nicht
  angefasst. Basis-Head `9418c0c`.

## 2026-12-15 – Stufe 46.2 / v4.6.2 + Editor v1.6: Schiffe nur im Editor, Live-Welt ohne Token, kein Editor im Spiel (Ronny + Muse)

- Ronny: komische Schiffe überall/unter der Map – alle 13 Welt-Schiffe
  entfernt (Grauwacht 3 Boote, Salzhafen 5, Sturmhafen 3, Yumara 2;
  Fährstege/Kapitäne/Reise-Interaktion bleiben). Roter Torus-Ring ums
  Schiff (Bug) entfernt. Schiffe nur noch Bauplan-Katalog Kategorie
  **Schiffe**: Segelschiff/Piratenschiff/Fährschiff/Segelboot mit
  Vorschau/Ghost (darf aufs Wasser), fester Kollision, Wasser/Land.
- **Live-Welt ohne GitHub-Token:** Editor veröffentlicht per
  Auralis-Account-Login (einmalig, Session bleibt) nach Firestore
  `welt/live` + `welt/chunk<N>`; Spiel lädt neueren Stand
  (Firestore vs. `welt-overrides.json` Fallback) und pollt alle 20 s –
  neue Welt wird ohne Charakterverlust angewendet + Hinweis.
  GitHub-Token-Weg bleibt optionaler Fallback. **Einmalig nötig:**
  `firestore.rules` in Firebase-Console setzen, RONNY_UID ersetzen
  (UID steht nach erstem Veröffentlichen in der Meldung) – sonst
  kann jeder angemeldete Account schreiben.
- **Kein Editor im Spiel:** ESC-Menü-Button entfernt, Editor-Start im
  Spiel gesperrt. Welt bearbeiten nur Desktop-Editor-App
  (`editor.html`); Veröffentlichen zusätzlich per Account geschützt.
- **Editor-Menü oben neu:** kein horizontales Scrollen mehr,
  Dropdowns **Datei/Ansicht/Werkzeuge/Layout/Hilfe**, Panels modular
  wie v1.5. Veröffentlichen-Button bleibt oben rechts.
- 46.1-Fix in quellcode übernommen (spawnNpcs nur einmal,
  Lösch-Debugzeile) – Schutz-Check 17/17. Audio 499 extern
  `voice-audio-1..8.js?v=462`, Cloud einmal, welt-overrides unverändert.
- Ehrlich offen: Firestore-Regeln/UID + Sichtprüfung Ronny
  (Schiffe weg, Bauplan setzen, Live-Veröffentlichen, Spieler-Update).

## 2026-12-15 – Stufe 46.1 / v4.6.1 Lösch-Fix (Ronny + Muse, Spiel-Update, kein Editor-Update)

- Ronny: Objekte im Editor entfernt, live getestet weg – nach dem
  Stufe-46-Update waren sie wieder da. Ursache (Diagnose): Editor-IDs
  waren laufende Zähler in Baureihenfolge; neue Stufe-46-Objekte
  verschoben sie, Löschungen trafen andere Objekte. Dazu rief
  Stufe 46 `spawnNpcs()` zweimal auf (alle NPCs doppelt, gelöschte
  Wache Ilse wieder da) und Distanz-Culling/Respawn ignorierte
  Editor-Löschungen.
- Fix im Spielcode: stabile IDs aus Typ+Position+Name
  (`quellcode/src/game/editorMatch.ts`), Import verifiziert
  ID-Treffer gegen Alt-Position/Name und sucht sonst per
  Typ+Name+Alt-Position (jeder Kandidat nur einmal, Wege per
  Punkten); Doppel-`spawnNpcs` entfernt; Culling/Respawn
  respektiert `editorDeleted`. Debug-Log zählt angewendete
  Löschungen/Alt-Matches/verschobene IDs/Unbekannte.
- Schutz-Check erweitert (`tools/schutz-check.mjs`): Lösch-Marker,
  Overrides-Löschungen vollständig (565 mit Alt-Position/Name/Typ),
  `spawnNpcs` genau einmal. Neuer Headless-Test
  `quellcode/scripts/test-loeschungen.ts` (`bun run test:loeschungen`).
- Basis-Head `d66b695` (Stufe 46 live). Backup-Hinweis für Parent
  vor Live: Branch/Tag `backup/stufe-46` auf `d66b695` sichern,
  Head vor Upload erneut prüfen (Schutzregel).
- `editor.html` (Editor v1.5, parallel live, nicht angefasst) und
  `welt-overrides.json` unverändert. Audio 499 Zeilen extern `voice-audio-1..8.js`
  unverändert, Cloud-Overlay genau einmal.
- Ehrlich offen: Sichtprüfung Ronny (gelöschte Objekte bleiben weg,
  Wache Ilse weg, keine Doppel-NPCs). Editor v1.5 ist parallel live
  (stabile IDs/Publish-Merge Editor-Seite); Spiel-Build enthält
  App.tsx/EditorDock nicht neu – Editor bleibt eigene Datei.

## 2026-12-15 – Editor v1.5: modulares Docking-Layout + Änderungen überleben Spiel-Updates (Ronny + Muse, nur Editor)

- Ronny: Editor-Menü komplett übersichtlich/modular (linke Werkzeugliste
  war unübersichtlich, Panels lappten übereinander, rechte Liste gefiel
  nicht), Panels selbst in Breite/Größe ziehen und verschieben können.
  Menü-Aussehen/Übersicht wie in den Screenshots des New-World-Artikels
  „Charakterprogression“ – **nur Editor-Design, keine
  Charakterprogression, Spiel unverändert**.
- Neu `quellcode/src/EditorDock.tsx`: Module **Werkzeuge / Bauen /
  Bearbeiten / Objekte** als eigene Panels (alle bisherigen Funktionen
  erhalten: Bauplan-Katalog, Kollision, eigene Texturen, Polygon,
  Terrain, Publish). Kopfzeile ziehen = links/rechts andocken oder frei
  schwebend, Kanten unten/rechts/Ecke = Breite/Höhe, ein-/ausklappen,
  ausblenden. Oben „🧩 Layout“: Presets **Standard / Mapping /
  Kollision / Bauen**, Module ein-/ausblenden, **Layout zurücksetzen**.
  Layout in localStorage (`auralis-editor-layout-v15`) gespeichert.
  Dock-Spalten zwischen kompakter Kopfleiste (52 px, einzeilig) und
  neuer Statusleiste unten (Werkzeug/Auswahl/Änderungen/Hilfe) – keine
  Überlappung mehr. Design: dunkle Panels, dünne Messing-Linien,
  Diamant-Ornamente, Small-Caps-Köpfe (New-World-Menü-Look, keine
  fremden Assets).
- **Ursache „Editor-Änderungen nach Spiel-Updates weg“:** 
  `welt-overrides.json` wurde seit Kollision-Neuaufbau (`4699497`)
  nicht überschrieben – die Datei war da, aber (1) Objekt-IDs sind
  `typ:zähler` in Registrier-Reihenfolge: fügt ein Spiel-Update
  Objekte ein/entfernt welche, verschieben sich alle folgenden IDs und
  Änderungen treffen falsche/gar keine Objekte; (2) Veröffentlichen
  ersetzte die ganze Datei aus dem lokalen Editor-Stand – aus alter/
  gecachter Basis gingen neuere Live-Änderungen verloren.
- Behoben (Editor-Seite): **stabile Objekt-IDs** (Typ+Name+
  Originalplatz, `stabileObjektId`) werden zusätzlich zur alten ID
  exportiert (Spiel bleibt kompatibel); Laden bevorzugt stabile ID,
  prüft alte ID auf Plausibilität (Typ/Alt-Position) und findet
  verschobene Objekte per Typ+Name+Alt-Position wieder.
  **Publish merged** (`mergeWeltOverrides`): aktuelle Live-Datei per
  GitHub-API laden, eigene Änderungen drauf, Live-Einträge bleiben
  erhalten, nie ältere Basis überschreiben. Publish-Dialog zeigt
  Anzahl Änderungen + Live-Stand und warnt bei veralteter/nicht-live
  Basis. Spiel-Seite braucht noch: beim nächsten Spiel-Build dieselbe
  Engine (stabile IDs/Fallback sind in `engine.ts`/`weltOverrides.ts`
  schon drin, kommen mit dem nächsten `index.html`-Build automatisch;
  bis dahin exportiert der Editor weiter die alte ID als Schlüssel).
- Tests: `test-editor-layout.ts` (Presets/Dock-Zonen/Layout-Säuberung),
  `test-welt-overrides-merge.ts` (Merge erhält Live-Einträge, stabile
  ID, Base64), Editor-Boot-Tests, Typecheck grün. Schutz-Check auf
  `editor.html`: 12/14 grün, Audio+Cloud fehlen absichtlich
  (Editor-Regel: kein Audio/keine Cloud im Editor). Sichtprüfung per
  Panel-Harness-Screenshots breit/schmal + Drag/Resize/Preset-Klicks
  (Welt-Build hängt in Software-Grafik-Headless bei ~75 %, echte
  Sichtprüfung auf Ronnys PC steht aus).
- Nur Editor: `editor.html` + Editor-Quellcode + HOTFIXES/README,
  **kein `index.html`, kein `welt-overrides.json`** angefasst.
  Basis-Head `d66b695` (Stufe 46 live, Editor v1.4).

## 2026-12-15 – Stufe 46 / v4.6 LIVE (Rainer + Muse, Spiel-Update, kein Editor-Update)

- Rainer ausdruecklich: „Ja, trotzdem geklonten Quellcode ausfuehren“ –
  danach nach KI-ANLEITUNG gebaut: Basis-Head `8b273232753839c5e6b88e1f4c0a39f66872e79f`
  (Stufe-46-Quellcode `7d996ba` + Schutz-Check-Doku), vor Upload Head
  erneut geprueft. Backup des alten Live-Stands (v4.5/Stufe 45):
  Branch `backup/stufe-45` auf Basis-Head + Git-Historie (25-MB-Kopie
  per API nicht hochladbar, Tag per Connector nicht anlegbar).
- Gebaut aus aktuellem `quellcode/` (`bun ./build.mjs --einzeldatei`),
  kein Artifact-Bundle/alte Basis. Grosses Update komplett drin:
  langsamer leveln, 47 Haupt-/118 Side-Quests, neue Kreaturen,
  Haus & Hauslager 4 Stufen (Taste Z, Lager nur im Haus), Basar,
  Gasthaus-Respawn, Reitrennen-Instanz, Haus-/Gasthaus-Teleport,
  Faehrstege, Brunnen, Pferd springen, NPC-Kauf nur direkt beim
  Haendler, Charakter & Attribute repariert (Details Eintrag
  „Stufe 46 ERWEITERT“ unten).
- Erhalten: 1326-m-Welt, PBR-Texturen, Biome, Editor-Overrides v5,
  Batching, Shader-Warmup, Debug-Log, Karte aufdecken, Save v1+v2,
  Cloud-Overlay genau einmal (`tools/cloud-overlay.js` unveraendert),
  Audio 499 Zeilen nur im Spiel. Audio-Daten wie Stufe 44 extern in
  `voice-audio-1.js` bis `voice-audio-8.js` (unveraendert im Repo,
  Runtime aus Live v4.5 uebernommen, lädt per absoluter Pages-URL
  `?v=46`), weil die 25-MB-Einzeldatei per API nicht hochladbar ist;
  neue NPCs/Quests noch unvertont, kein Browser-TTS-Ersatz.
  Perf-Patches sind seit Stufe 25 im Quellcode, nicht erneut angewendet.
- `editor.html` (Editor v1.4) und `welt-overrides.json` unveraendert.
- Tests gruen: Typecheck, `test:editor-boot`, `test:stufe41`,
  `node --check` Bundle + Cloud-Overlay, Voice extern 499 Zeilen
  (spielt, Aus-Schalter stoppt), Schutz-Check
  `node tools/schutz-check.mjs index.html` alle 14 Punkte bestanden.
  `tools/test-cloud.mjs`/jsdom-Smoke hier nicht fahrbar (jsdom fehlt
  in dieser Umgebung), Cloud-Overlay byte-identisch zur Live v4.5.
- Ehrlich offen: Sicht-/Hoerpruefung Rainer/Ronny, neue NPCs/Quests
  vertonen, Mitspieler simuliert, Echtzeit/Dedicated Server + UE5
  spaetere Stufen.

## 2026-12-15 – Schutz-Check-Klarstellung: kein Stopp, selbst live stellen (Ronny + Muse, nur Doku)

- Ronny: Die andere KI hat wegen der Schutz-Check-Regel aufgehört zu
  arbeiten – das war nicht gemeint. Sie kann ruhig selbst live
  stellen, wenn alles richtig ist; der Schutz-Check soll nur
  verhindern, dass etwas verloren geht.
- `KI-ANLEITUNG.md` klargestellt: Schutz-Check ist **kein Stopp und
  kein Warten auf die andere KI**. Ablauf: bauen (neuester `main`,
  aktueller `quellcode/`) → Schutz-Check laufen lassen → bei Erfolg
  (Exit 0) **selbst live veröffentlichen** (Backup + Head-Prüfung
  davor) → bei Fehler (Exit 1) selbst beheben und Check wiederholen,
  nur wenn nicht behebbar als `stufe-<N>.html` bereitstellen.
- Nicht aufhören, neue Inhalte weiter bauen. ⛔-Regel (kein
  Artifact-Bundle/alte Basis live) unverändert, nur „abwarten“ durch
  „selbst beheben“ ersetzt.
- Keine Spiel-/Editor-Änderung, alle älteren Einträge erhalten.

## 2026-12-15 – Schutz-Check + Backup-Regel (Ronny + Muse, nur Tools/Doku)

- Ronny: Verhindern, dass sich beide KIs gegenseitig neue Sachen
  wegballern – technisch statt per Changelog-Vertrag, neue Inhalte
  bleiben ausdrücklich erwünscht.
- Neu `tools/schutz-check.mjs`: prüft fertige `index.html` vor dem
  Live-Gang (1326-m-Welt, PBR-Texturen, Biome, Audio 499, Cloud
  genau einmal, Save v1+v2, Editor-Overrides, Batching,
  Shader-Warmup, Debug-Log, Karte aufdecken; kein Artifact-Tunnel/
  WebGPU/Auto-Qualität). Exit 1 mit klarer Liste = nicht live.
- Getestet: Stufe 45 besteht alle 14 Punkte (Exit 0), das
  Stufe-44-Bundle fällt mit 11 fehlenden Punkten durch (Exit 1).
- `KI-ANLEITUNG.md`: kurze Regel – vor Live Schutz-Check laufen
  lassen, Backup alter Stand (Tag `backup/stufe-<N>` oder
  `backup/stufe-<N>.html`), Basis neuester `main`, getrennte
  Bereiche Kumpel Spiel / Ronny Editor.
- Keine Spiel-/Editor-Änderung, alle älteren Einträge erhalten.

## 2026-12-15 – Stufe 46 / v4.6 ERWEITERT: großes Update komplett eingemergt (Rainer + Muse, NICHT live)

- Rainer: „ich meinte den großen update nicht nur den fix“ – das gesamte
  große Update (Stufe 42–44) wurde nach KI-ANLEITUNG/Changelog-Vertrag in
  den aktuellen Quellcode gemergt, langsam und richtig, nichts kaputt
  machen. Basis-Head: `94b63a6dbaa352b43b00d3490e91671c892e3916`
  (Stufe 46 Fix + Doku-Update; App/engine/state unverändert seit c3c119f,
  HOTFIXES-Eintrag auf neuen Stand gesetzt). `index.html`, `editor.html` (Editor v1.4)
  und `welt-overrides.json` **nicht angefasst**; Voice 499 Zeilen +
  Cloud-Overlay in der Live-Datei unverändert. Live bleibt v4.5, bis
  die andere KI den Live-Build nach Pflicht-Checkliste macht.
- Geändert nur: `quellcode/src/game/state.ts`,
  `quellcode/src/game/engine.ts`, `quellcode/src/App.tsx`,
  `quellcode/package.json` (Beschreibung), diese Datei.
- **Großes Update jetzt im Quellcode:** langsamer leveln (weniger XP
  pro Quest/Gegner, steilere Kurve ab Lv. 10, Grauwacht-Quests → Lv. 10,
  erst dann Grab von Karath), 47 Hauptquests (19 Zwischenquests),
  Side-Quests 118 (Gebietsroute + Gebiets-/Kreaturen-Quests; Repo-eigene
  `sq_abenteuer_*`/`sq_gebiet_*` erhalten, XP ca. 60 % fürs langsamere
  Leveln), neue Kreaturen (Bär/Hirsch häutbar, Krabbe, Golem, Geist
  schießt, Schlange/Skorpion Gift, Affe) mit Modellen/Spawns/Quests,
  Haus & Hauslager 4 Stufen (Plätze UND Gewicht 24/500 kg bis
  140/6000 kg, Ausbau 2000/5500/12000, Anbau + Innenraum wächst,
  Taste Z, Lager nur im Haus drinnen), Haus markieren (Minimap/Karte)
  + Teleports (Haus 2 Std., Gasthaus 1 Std.), Gasthaus-Respawn
  (Wirtinnen, E an der Tür), Basar 8 Stände vor Markthalle (Tagesvorrat,
  18–30 % Aufschlag, NPC nur Standardwaren/-waffen, Trankstufen je
  Gebiet, Crafting-Tränke stärker, neuer Großer Manatrank), NPC-Handel
  nur direkt beim Händler (Dialog E öffnet genau diesen Stand, Nähe bei
  jeder Transaktion, Markt-Menü nur Spielermarkt/Statistik/Lager),
  Reiten ab Lv. 20 (Reittiere Lv. 20–40), Reitrennen als Instanz
  (3 NPC-Reiter, Countdown, Platzierung, Ringe nur in Reihenfolge +
  beritten, Platz-Bonus), mit Pferd springen (Leertaste/V, Flugpose),
  Fährstege je Überfahrt (Kapitän, Schild Ziel+Preis, ⛵ Minimap/Karte),
  Brunnen mit Wasser, gerade Holzschilder an Fassaden, Gildenhalle ohne
  freistehendes Tor (E am Vorplatz), Axt neu modelliert, Tränke 12 s
  Abklingzeit sichtbar (Tasten 7/8 stärkster Trank), Angelstellen
  ★1–★5 auf Stegen/Kais, Stillsee-Steg begehbar, aus Wasser auf Stege
  klettern, höhenbewusste Kollision (über Kisten/Tische springen),
  langer Spieler-Pfeil Minimap + Weltkarte, Dialog-/Quest-Stimme über
  Voice-Brücke (`speakDialog`/`speakQuest`, kein Browser-TTS für NPCs).
- Erhalten (Changelog-Vertrag): 1326-m-Welt/`scaleWorldPositions`,
  PBR-Texturen, Biome, Editor-Overrides v5, Batching, Shader-Warmup,
  Debug/F9, Karte aufdecken (`discoveredCells`), Terrain-Minimap,
  neues Menü/Settings, Makler/Berufshaus, echte Server-Systeme,
  Save v1+v2, Charakter-Panel-Reparatur, Möbel-Katalog/Haus-Werkbank.
- Tests hier: Typecheck grün, `test:editor-boot` grün,
  `test:stufe41` grün, eigene Logik-Checks grün (Story 47/Side 118
  IDs eindeutig, Karath Lv. 10, Mounts Lv. 20–40, Hausstufen,
  Altstand-Migration Hausstufe + Lager bleibt, Händler nah/fern,
  Basar 8, Trankstufen). Build aus `quellcode/` hier nicht möglich
  (Textur-Assets liegen nicht in dieser Arbeitskopie) – ehrlich offen.
- **Offen / nächste KI:** Live-Build + Pflicht-Checkliste, neue
  NPCs/Quests vertonen (noch unvertont, kein TTS-Ersatz), Sicht-/
  Hörprüfung Rainer/Ronny (Basarstände, Brunnen, Schilder, Fährstege,
  Gildenhallen-Vorplatz, Haus-Anbau je Stufe, neue Kreaturen, Rennen),
  Auktions-Bieten später, Echtzeit/Dedicated Server + UE5 spätere Stufen.

## 2026-12-15 – Changelog-Vertrag zurückgenommen (Ronny + Muse, nur Doku)

- Ronny: Die letzte Erinnerung / der Changelog-Vertrag wird
  zurückgenommen. Die andere KI hat keinen Bock weiterzumachen, wendet
  nur noch das an, was im Changelog steht, und arbeitet nicht mit
  neuen Sachen.
- Entfernt: Changelog-Vertrag-Abschnitt und Pflicht-Checkliste in
  `KI-ANLEITUNG.md`, Vertrags-Banner oben in dieser Datei.
- Stattdessen kurz und klar: **Neue Inhalte/Funktionen sind
  ausdrücklich erwünscht und erlaubt.** Der Changelog dokumentiert nur,
  was getan wurde – er ist keine Arbeitsliste und kein Auftrag.
  Bestehende Features (Texturen, Audio, Cloud, Editor-Daten) beim
  Bauen nicht verlieren, auf aktuellem `main`/`quellcode/` bauen,
  kein altes Bundle als `index.html` live.
- Keine Spiel-/Editor-Änderung, alle älteren Einträge erhalten.

## 2026-12-15 – Stufe 46 / Spiel v4.6 vorbereitet (Rainer + Muse, NICHT live, Build/Merge nötig)

- Rainer: „Update wieder einbauen, aber zuerst Anleitung/Changelog wie
  Vertrag lesen, langsam und richtig, nichts kaputt machen.“
  Gelesen: `KI-ANLEITUNG.md` + `HOTFIXES.md` komplett (alle Einträge
  seit Stufe 44 inkl. Stufe 45, Kollision neu, Changelog-Vertrag).
  Basis-Head bei Arbeitsbeginn: `26de06853b21ec2019d50a1caab2a7db20c8f5bc`
  (Stufe 45/v4.5 + Kollision + Changelog-Vertrag, Ronny + Muse).
  **Kein Artifact-Bundle als `index.html`** (⛔-Regel), `index.html`,
  `editor.html` (Editor v1.4) und `welt-overrides.json` **nicht
  angefasst** – Voice 499 Zeilen und Cloud-Overlay in der Live-Datei
  bleiben unverändert erhalten.
- **Offene Punkte von Rainer umgesetzt (Quellcode `quellcode/src/App.tsx`
  + `sponsors.ts` GAME_VERSION v4.6/Stufe 46):**
  1. **NPC-Kauf nur beim NPC, Menü-Kauf weg:** Händler-Standorte fest
     hinterlegt (Bero, 8 Basarstände einzeln, Samira, Runa, Nia,
     Finnbart, Tavo; Rohkoordinaten × `WORLD_SCALE`). Kauf/Verkauf/
     Waffen/Schnellverkauf/Inventar-Verkauf prüfen die Nähe erneut
     (14 m roh) und sind fern vom Händler gesperrt; im Markt-Menü
     erscheinen fern vom NPC keine Kauf-/Verkauf-Knöpfe mehr, nur der
     Hinweis „E am Stand“. Spielermarkt/Statistik/Lager bleiben.
     Im Muse-Artifact zusätzlich als eigener Shop je NPC gebaut
     (Dialog öffnet genau diesen Stand).
  2. **Hauslager nur im Haus:** Lagertruhe/Hauslager draußen gesperrt
     (Schloss-Hinweis, keine Listen/Knöpfe), drinnen wie gehabt.
     Nur das Lager – übriges Haus-Menü (Markieren/Teleport/Ausbau)
     geht weiter von draußen.
  3. **Charakter & Attribute repariert:** Handy = Figur oben,
     Ausrüstungsplätze breit darunter; kein schmaler 3-Spalten-Grid
     mit senkrechtem Text mehr (Screenshot Rainer).
- **Warum NICHT live:** Live-Build aus `quellcode/` + Voice-Overlay
  (Pipeline `~/workspace/auralis-voice`, 499 Zeilen) + Cloud-Overlay
  + Pflicht-Checkliste (1326 m, PBR, Overrides v5, Save v1+v2,
  Batching/Shader, Tests Typecheck/Cloud/Voice/Collider/Editor)
  kann diese KI hier nicht vollständig fahren (Voice-Pipeline liegt
  bei Ronnys KI, Live-`index.html` ~25 MB nur per Weboberfläche).
  Nach Changelog-Vertrag Regel 5 deshalb **Stopp vor Live**: Stufe 46
  liegt im Quellcode bereit, **Merge/Build durch die andere KI**,
  dann erst als `index.html` live. Live bleibt bis dahin v4.5.
- Tests hier: Artifact-Build/Typecheck grün, Nähe-Logik geprüft
  (fern = kein Handel, am Stand = Händler, 20 m weg = gesperrt),
  Quellcode-Patch Syntax-Parse ok. Ehrlich offen: Sicht-/Hörprüfung
  Rainer/Ronny, Live-Build + Checkliste + neue NPCs/Quests vertonen.

## 2026-12-15 – Changelog-Vertrag beider KIs (Ronny + Muse, nur Doku)

- Ronny: Die andere KI soll alles bisher Eingefügte nutzen (Texturen, Audio
  usw.); in jedem Update muss alles wieder drin sein. Beide KIs schreiben einen
  vernünftigen Changelog (wer hat was getan), lesen ihn vor jeder Ausführung,
  übernehmen alles daraus in die neue Version, überschreiben nichts und spulen
  nie wieder ~20 Versionen zurück. Abstimmung über das Repo.
- `KI-ANLEITUNG.md`: neuer Abschnitt „Changelog-Vertrag beider KIs“ mit
  Pflicht-Checkliste vor jedem Spiel-Update, Merge statt Überschreiben,
  Basis-Head-Schutzregel, Stopp-Regel (fehlendes Feature = nur `stufe-N.html`).
- Keine Spiel-/Editor-Änderung, keine Versionsänderung, `index.html`,
  `editor.html` und `welt-overrides.json` nicht angefasst.
## 2026-12-15 – Welt-Kollision KOMPLETT neu aufgebaut (Ronny + Muse, nur welt-overrides.json)

- Ronny (Screenshot Editor Grauwacht): rote Collider überall falsch/übergroß/
  verdreht, nicht an Häusern/Mauern. Erster Fix (55 unsichtbare Wände) reichte nicht.
- Ursache gefunden: Welt-Skalierung Stufe 30 (1,7x) hat Collider-ZENTREN absolut
  skaliert, Größen aber nicht. Jeder Collider mit Abstand zum Objektzentrum
  (Hauswände, Möbel, Deko) wurde dadurch 1,7x zu weit vom Objekt weggeschoben.
  Dazu Vollboxen statt Hauswände und räumliche Zuordnung, die fremde Collider
  an Häuser/Mauern gehängt hat (Häuser bis 29 Collider).
- Neu aufgebaut aus echten Objektmaßen (Grundfläche/BBox/Torpfosten), Editor
  v1.4 Stufe 45 headless mit Ronnys Live-Stand: 97 Häuser/Spielerhaus jetzt
  Wände + Türöffnung statt Vollbox (480+5 Wand-Collider), Mauern 347 und
  Palisaden 538 je exakt ein Segment, Tore 23x2 Pfosten mit freiem Durchgang,
  Türme 11, Stationen 17, Schreine 15, Bäume 149 Stamm-Kreise, Felsen 142,
  Deko 805 passend zur sichtbaren Größe. Verwaiste 180 -> 0, unsichtbare
  Grundstücks-Grenzlinien (bis 187 m) entfernt, keine Boxen im Nirgendwo.
- Zahlen: Collider lebend 2.517 -> 2.586; Änderungen 2.280 (1.020 neu,
  289 geändert, 971 gelöscht inkl. 55 früherer Löschungen; 1.312 exakt
  sitzende unverändert). Objektpositionen/Terrain/Wege/neue Objekte
  unverändert (deep-equal gegen Backup geprüft).
- Verifiziert: neue Datei im Editor neu geladen, Auto-Fix falsch 0 / fehlend 0 /
  verwaist 0 / doppelt 4 (bewusst, Torpfosten/Pyramiden-Stufen); Top-Down-
  Screenshots Grauwacht/Sturmblick/Salzhafen selbst angesehen: Wände auf den
  Häusern, Palisadenring exakt, keine roten Slabs mehr.
- Ehrlich offen: Türöffnung mittig an der Vorderseite (+z), bei Spezialgebäuden
  kann die echte Tür seitlich sitzen; große Deko ohne bisherige Kollision
  bewusst nicht neu zugemauert; kleine Felsen-Trümmer weiter begehbar.
  Sichtprüfung auf Ronnys PC steht aus.


## 2026-12-15 – Stufe 45 / Spiel v4.5: Welt-Rückschritt Stufe 44 repariert (Ronny + Muse)

- Ronny: Stufe 44 sah aus wie vor 20 Versionen. Ursache: Artifact-Bundle auf alter
  Basis als `index.html` live (780-m-Welt, keine PBR-Texturen/Biome/Batching/
  Overrides, Cloud/Save kaputt, Hotfixes 44.1/44.2).
- **⛔ Regel (KI-ANLEITUNG): Kein Artifact-Bundle/alte Basis als `index.html` live.**
  Nur Build aus aktuellem `quellcode/` auf neuestem `main`; vor Live Weltgröße
  1326 m, Texturen, Overrides, Cloud, Save v1+v2 prüfen, sonst nur `stufe-N.html`.
- Stufe 45 Basis = aktueller Quellcode (1326 m, PBR, Biome, Mauern/Orte, Batching,
  Shader-Warmup, Debug-Log, Karte aufdecken, Editor-Overrides v5, Editor v1.4
  unverändert; `welt-overrides.json` = Kollisions-Bereinigung
  (Eintrag unten, 55 unsichtbare Wände entfernt, 35 Collider verankert)).
- Stufe-44-Funktionen portiert: 80 neue Quests (47 Gebiets-/13 Kreaturen-/
  19 Zwischen-/1 Abschluss), Levelkurve langsamer/steiler ab Lv. 10, Reiten ab
  Lv. 20, Trank-Cooldown 12 s, Haus/Lager-/Basar-/Fähr-/Gasthaus-Daten,
  Stufe-44-Baupläne mit Kollision. Cloud genau einmal, Audio 499 Zeilen nur Spiel.
- Ehrlich offen: Markt/Basar/Auktion, Teleport-Cooldowns, Reitrennen-Instanz,
  Gasthaus-Respawn und neue Kreaturen als Gegner sind Daten/Baupläne bzw.
  Teil-Gameplay, nicht vollständig wie im 44-Bundle; neue Quests unvertont.
- Tests: Typecheck, Build, Cloud, Voice (499), Editor-Boot, Editor-Extras,
  Stufe-41-Logik grün. Sichtprüfung Ronny steht aus.

## 2026-12-15 – Welt-Kollision komplett geprüft/repariert (Ronny + Muse, nur welt-overrides.json)

- Ronny: gesamte Welt/Kollision prüfen, verirrte Collider zurück an Objekte, herrenlose entfernen.
- Editor v1.4 Auto-Fix headless mit Ronnys Live-Stand (645 Änderungen) gefahren: 6.830 Objekte, falsch sitzend 0, fehlend 0, verwaist 232, doppelt 14.
- Sicher repariert in welt-overrides.json v5: 55 Collider gelöscht (52 von gelöschten Objekten: Palisade Sturmblick 21, Deko 14, Steinmauer Grauwacht 7, Wachturm 4, Felsen 2, Tor Sturmblick 2, Haus 1, Schrein 1; plus 3 echte Duplikate), 35 Collider neuer Objekte (24 Bäume, 11 Mauern) fest verankert.
- 180 besitzerlose Collider bewusst NICHT gelöscht: Prüfung zeigte Hauswand-Segmente, Vegetation/Felsen und Weltgrenze – Löschen hätte Häuser begehbar gemacht. 11 Torpfosten, die der Auto-Fix als doppelt meldet, ebenfalls behalten (sonst 9 Tore ohne 2. Pfosten, Gegenprobe).
- Objektpositionen, Terrain (592 Deltas), Wege und neue Objekte byte-genau aus Backup übernommen, nichts verschoben/gelöscht. Backup: backup-welt-overrides-0bf420b.json.
- Gegenprobe Editor v1.4 mit neuer Datei: lädt v5, 645 Änderungen, 90 Kollision, falsch sitzend 0, fehlend 0, doppelt 11 (Torpfosten, bewusst), verwaist 180 (Hauswände etc., bewusst).
- Kein index.html/editor.html geändert.

## 2026-12-15 – Offene Punkte von Rainer (für die andere KI, Muse fasst nichts an)

- NPC-Kaufen darf nicht über Menü von überall gehen: Kaufen nur in der
  Nähe des NPC. Das Menü-System (Handelsstation NPC-Kauf) entfernen.
- Hauslager nur benutzbar, wenn man im Haus drinnen ist (nur Lager,
  nicht das ganze Haus-System).
- Charakter & Attribute kaputt (Screenshot): Ausrüstungsplätze riesig
  und schmal, Text senkrecht Buchstabe für Buchstabe, Figur wie
  Platzhalter. Bitte reparieren.
- Nur dieser Eintrag, keine Spieländerung durch Muse.



## 2026-12-15 – Hotfix 44.2 / Spiel v4.4.2: Charaktere repariert (Save-Version 2)

- Ronny: Charaktere werden angezeigt, Auswahl sagt aber „Spielstand
  beschädigt“. Ursache: Stufe-44-Bundle prüfte in `normalizeState`
  nur `version !== 1`, Charaktere seit Stufe 30 (Welt 1,7x) sind
  aber Save-`version: 2` – sie wurden fälschlich abgelehnt.
- Fix nur Spiel (`index.html`): v1- und v2-Saves laden, v1-Position
  x1,7 migrieren und auf v2 setzen, fehlende Container
  (weapons/weaponSkills/professions/quests/inventory), Position,
  Level und Gold mit Defaults reparieren statt abzubrechen.
  Keine Daten gelöscht, Cloud/Audio erhalten, Editor v1.4 und
  `welt-overrides.json` nicht angefasst.

## 2026-12-15 – Editor v1.4: eigene Texturen + Polygon-Editor + Stufe-44-Baupläne (Ronny + Muse)

- Basis-Head `9b15261` (Spiel v4.4/Stufe 44 live, Editor v1.3);
  Publish-Merge auf Head `307820a` (Hotfix 44.1 / Spiel v4.4.1:
  Cloud/Charaktere repariert, Eintrag unten erhalten).
  Ronny: eigene Texturen in den Editor (auf Häuser/Boden anwenden),
  3D-Polygon-Editor (Bäume usw. modulieren), Editor auf Stufe 44
  anpassen (neue Gebäude/Objekte). **Nur Editor** – `index.html`,
  Spiel-Version v4.4.1 und `welt-overrides.json` nicht angefasst,
  kein Audio im Editor.
- **Stufe-44-Stand ehrlich:** Stufe 44 ist live in `index.html`,
  der Quellcode (`quellcode/` App/engine/state) ist noch nicht
  vollständig darauf gemergt (siehe Stufe-44-Eintrag unten).
  Neue Stufe-44-Sachen sind deshalb als Baupläne im Editor
  setzbar/editierbar (Kategorie „Stufe 44“: Basarstand,
  Auktionshaus, große Gildenhalle, Fährsteg, Kapitän/Wirtin/
  Basar-Händler, Reitrennen-Ring, Schildtafel, Brunnen mit
  Wasser – echte Modelle, Vorschau, feste Kollision).
  Bereits im Quellcode editierbar: Gildenhalle Grauwacht,
  Gasthaus/Brunnen/Schilder als Baupläne. Quellcode-Merge
  Stufe 44 (App/engine/state) steht weiter aus – danach Editor
  erneut abgleichen.
- **Eigene Texturen:** Bild importieren (PNG/JPG/WebP/GIF/AVIF,
  UI verkleinert auf max. 1024 px JPEG), Bibliothek mit Vorschau,
  Wiederholung/Drehung, auf Auswahl (Haus/Mauer/Objekt) oder als
  Boden-Bereich (Radius, Gelände folgend) anwenden, entfernen/
  löschen, Undo. Export/Overrides **Version 5**: `texturen`
  (nur benutzte, Bilddaten eingebettet, Warnung > 500 KB,
  hart max. 900 KB je Textur), `bodenPatches`, `eigenBauplaene`,
  `textur`/`polygon` je Objekt-Änderung. Spiel wendet sie beim
  Laden der Overrides an (gemeinsame Engine `engine.ts` +
  `editorExtras.ts` – muss mit der nächsten Spiel-Stufe in den
  Spiel-Build, sonst zeigt das Live-Spiel neue Texturen/Formen
  noch nicht).
- **Polygon-Editor:** Werkzeug 🔷 Polygon (Taste 8), türkise
  Eckpunkte (8 BBox-Ecken) ziehen, Regler Streckung X/Y/Z,
  Neigung, Verdrehung, Wölbung, Form zurücksetzen, Undo.
  „Als eigenen Bauplan speichern“ merkt sich Bauplan + Textur +
  Form; eigene Baupläne per Klick wieder setzen.
- Neues Modul `quellcode/src/game/editorExtras.ts` (reine Logik)
  + `quellcode/scripts/test-editor-extras.ts` (57 Checks).
  Tests: Typecheck sauber, Editor-Extras/Editor-Boot/Stufe-41
  grün, Einzeldatei-Build ok, Editor-Marker v1.4, kein Audio.
  Ehrlich offen: keine echte Sicht-/Klickprüfung – Ronny prüft
  Textur-Import, Polygon-Ziehen und Stufe-44-Baupläne am PC.

## 2026-12-15 – Hotfix 44.1 / Spiel v4.4.1: Cloud/Charaktere repariert (Ronny + Muse)

- Ronny: „keine Cloud-Verbindung mehr, Charaktere werden nicht geladen.“
- **Ursache:** Stufe-44-`index.html` war ein Muse-Artifact-Bundle mit
  Tunnel-Prelude (`data-hatch-cvm-bundle`/`installTunnel`). Sie ersetzte
  `fetch`/`XMLHttpRequest`/`WebSocket`/`EventSource`/`URL` und wartete bei
  relativen Anfragen auf einen Artifact-Eltern-Port, den es auf GitHub
  Pages/im Launcher nicht gibt. Dadurch hingen Server-Actions-Check
  (`./actions`), Charakterliste, Login-Fallback und `welt-overrides.json`
  endlos; Firestore-Transport lief über die unvollständige Tunnel-XHR/WS.
  Cloud-Overlay selbst war vorhanden/genau einmal und unverändert.
- **Fix nur Spiel:** `__tunnel` nutzt native fetch/XHR/WebSocket/EventSource,
  keine globalen Tunnel-Overrides/Announce/Download-Links mehr,
  `createObjectURL` abgesichert. Actions-Check bekommt auf Pages/Launcher
  schnell 404 und fällt wie vorgesehen auf lokalen Login + lokale
  Charaktere zurück; Cloud-Overlay/Firebase nutzen wieder native Transporte.
  Audio erhalten (499 Zeilen, `voice-audio-1..8.js`), Editor v1.3 und
  `welt-overrides.json` nicht angefasst.
- Tests: Inline-Scripts `node --check` ok, jsdom-Smoke Hotfix-Datei:
  `__auralisCloud` aktiv, Cloud-Button da, Voice 499 Zeilen (WebGL in
  jsdom nicht verfügbar), `tools/test-cloud.mjs` ALL CLOUD TESTS PASSED.
- Ehrlich: Echte Sicht-/Login-Prüfung auf Ronnys PC steht aus. Quellcode
  in `quellcode/` entspricht weiter nicht dem Artifact-Bundle Stufe 44
  (Merge steht aus, siehe Stufe-44-Eintrag) – Hotfix deshalb minimal
  nur in `index.html` + Doku.

## 2026-12-15 – Stufe 44 / Spiel v4.4 LIVE: Rainers Stufe + Sprachausgabe gemergt (Rainer + Muse)

- Rainer: „dann lad das hoch“ (nach Bereitstellung als `stufe-44.html`).
  Basis-Head bei Arbeitsbeginn `0a1a1d9`; vor dem Upload kam
  Editor v1.3 (`21d5ccc`/`86e980f`, Ronny + Muse) dazu – Schutzregel:
  angehalten, neuen Stand geholt, `KI-ANLEITUNG.md`/`HOTFIXES.md`
  erneut gelesen, Einträge darauf neu gebaut. `index.html` und
  `welt-overrides.json` waren unverändert. **Spiel-Stufe 44 / v4.4
  live als `index.html`**; `editor.html`, `EDITOR_VERSION`
  (Editor v1.3) und `welt-overrides.json` (SHA `05227e2a…`)
  **nicht angefasst**.
- Inhalt = Rainers große Stufe (siehe Eintrag darunter: langsamer
  leveln, 47 Gebiets- + 19 Hauptgeschichts- + 13 Kreaturen-Quests,
  neue Kreaturen, Axt, Trank-Cooldown 12 s, Reiten ab Lv. 20 +
  Pferd springen, Schilder, Gildenhalle größer, Haus markieren/
  Teleport 2 h + Gasthaus 1 h, Reitrennen-Instanz mit Ringen,
  Gasthaus-Respawn, Markt getrennt + Basar + Auktionshaus
  vorbereitet, Brunnen-Wasser, Fährstege mit Kapitän, Karten-Pfeil,
  Angel-★1–★5, Stillsee-Steg begehbar, unsichtbare Wände weg,
  Haus & Hauslager Taste Z) **plus Merge mit aktuellem `main`**:
  - **Vertonte Sprachausgabe erhalten:** alle **499 Zeilen** aus
    Live v4.3 übernommen (Dialoge, Begrüßungen, Quest-Anhören,
    Story-Dialoge, Dankeszeilen), `speech.ts` = Voice-Brücke
    (kein Browser-TTS für NPC-/Quest-Sprache), Dialoge sprechen
    den rohen vertonten Text (`voiceText`), Story-Annahme spricht
    Story-Dialog, Abgabe Dankeszeile, Begrüßungen in der Welt,
    An/Aus + Sprach-Lautstärke + Stumm stoppen sofort.
  - **Cloud-Overlay** aus `tools/cloud-overlay.js` genau einmal
    (Marker `__auralisCloud`, Update-/PC-Download-Button enthalten).
  - Version Stufe 44/v4.4 in Spiel, `quellcode/package.json`
    (4.4.0), `sponsors.ts` (`GAME_VERSION`) und README.
- **Audio-Dateien:** Große Dateien sind per API/Connector nicht
  hochladbar (HTTP 413 schon bei ~10 MB; 25-MB-Einzeldatei geht
  nur über die Weboberfläche, KI-ANLEITUNG). Darum liegen die
  MP3-Daten unverändert (499 Zeilen, 40 kb/s mono) in
  **`voice-audio-1.js` bis `voice-audio-8.js`** im Repo-Root;
  `index.html` lädt alle Teile von GitHub Pages vor der
  Voice-Runtime (Marker `window.__auralisVoice` genau einmal in
  `index.html`, **kein Audio in `editor.html`**). Nächste Stufe
  kann per `tools/voice-overlay.mjs` wieder alles in eine Datei
  einbetten und die Teil-Dateien dann entfernen.
- Tests: Artifact-Build/Typecheck grün, `node --check` Voice-Teile/
  Runtime/Cloud-Overlay ok, Voice-Test: 499 Zeilen geladen,
  Dankeszeile Mara spielt MP3, Aus blockiert. Live-Seite nach
  Upload geprüft (v4.4, Marker, Voice-Dateien).
- **Ehrlich offen / nächste Schritte andere KI (Stufe 45):**
  Neue NPCs/Quests dieser Stufe (Kapitäne, Wirtinnen, Basar-
  Händler, neue Quests) sind noch **nicht vertont** (stumm, kein
  Browser-TTS-Ersatz) – Pipeline `~/workspace/auralis-voice`
  neue Zeilen erzeugen. Rainers Spielstand-Basis enthält noch
  nicht alle Repo-Teile von Ronny (PBR-Texturen `texturen.ts`,
  Debug-Log, Editor-/Collider-Code in `engine.ts`/`App.tsx`,
  Anwenden von `welt-overrides.json` im Spiel) – `quellcode/`
  App/engine/state deshalb **bewusst nicht überschrieben**,
  Quellcode-Merge auf neuestem `main` steht aus. Sicht-/Hörprüfung
  durch Rainer/Ronny steht aus. Mitspieler simuliert, Dedicated
  Server/UE5 später.

## 2026-12-15 – Rainers Stufe 43 bereitgestellt als `stufe-44.html` (Rainer + Muse, NICHT live, Merge nötig)

- Rainer: „Ja, Stufe 43 auf GitHub hochladen und live stellen.“
  Basis-Head bei Arbeitsbeginn: `12a7b0f7db594d65b00d787df7dc66bdca149fa1`
  („Auralis v4.3 Stufe 43: Sprachausgabe wieder im Spiel, Editor ohne
  Audio“, Ronny + Muse). **Stufe 43 / v4.3 ist damit auf `main` schon
  vergeben** (Voice, 499 Zeilen, `index.html` ~25 MB).
- Rainers parallel gebaute Stufe (im Spiel noch als v4.3/Stufe 43
  gekennzeichnet) wird deshalb **nicht blind als `index.html`
  hochgeladen** – das würde Voice, Editor v1.2-Teile, Collider-Overrides
  und Hotfixes verlieren (KI-ANLEITUNG Goldene Regeln 2+5). Sie liegt
  nach KI-ANLEITUNG Schritt 1 als **`stufe-44.html`** bereit und soll
  beim Merge als **Stufe 44 / v4.4** veröffentlicht werden
  (`GAME_VERSION` in `quellcode/src/game/sponsors.ts` + Spielversion in
  `quellcode/package.json` + README erhöhen; `editor.html`/
  `EDITOR_VERSION` und `welt-overrides.json` NICHT anfassen).
- Inhalt: langsamer leveln (weniger XP, steilere Kurve ab Lv. 10),
  47 neue Gebiets-Quests + 19 Hauptgeschichts-Zwischenquests + 13
  Kreaturen-Quests, neue Kreaturen je Gebiet (Bären, Hirsche, Krabben,
  Golems, Geister, Schlangen, Skorpione, Affen), Dungeon-Quest erst ab
  erreichbarem Level (Grauwacht → Lv. 10 → Grab von Karath), Axt neu
  modelliert, Trank-Cooldown 12 s sichtbar (Tasten 7/8), Reiten erst ab
  Lv. 20 + Pferd springen (Leertaste/V), Schilder als gerade Holztafeln
  (vollständig lesbar), Gildenhalle viel größer ohne freistehende Tür,
  eigenes Haus oben in Haus & Wohnen (markieren + Hinporten 2 h
  Cooldown, Gasthaus 1 h), Reitrennen als eigene Instanz mit Ringen/
  NPC-Reitern/Zeit, Gasthaus-Respawn mit Wirtinnen, Markt getrennt
  (NPC-Kauf/Spielermarkt/Statistik/Lager) + Basar mit 8 NPC-Ständen
  (nur Standard, 18–30 % Aufschlag, Tränke je Gebiets-Level, Crafting
  stärker) + Auktionshaus vorbereitet, Brunnen mit Deko-Wasser,
  Fährstege mit Kapitän-NPC je Überfahrt (Karte ⛵), Karten-Pfeil mit
  Schaft/Spitze/Richtungslinie, Angelstellen nur ★1–★5, Stillsee-Steg
  begehbar, unsichtbare Wände bereinigt, Haus & Hauslager 4 Stufen
  (Plätze + Gewicht, Taste Z).
- Cloud-Overlay aus `tools/cloud-overlay.js` genau einmal angehängt
  (Marker `__auralisCloud`). **Voice fehlt in `stufe-44.html`** – die
  Pipeline (`~/workspace/auralis-voice`) liegt bei Ronnys KI; neue
  NPCs/Quests (Kapitäne, Wirtinnen, Basar-Händler, neue Quests) müssen
  vor dem Live-Gang vertont und per `tools/voice-overlay.mjs` nur in
  die Spiel-`index.html` eingebettet werden (nie in `editor.html`).
  Achtung: Im Artifact-Stand nutzt `speech.ts` noch Browser-TTS
  (`speechSynthesis`) – beim Merge durch die Voice-Brücke ersetzen.
  Performance-Patches: laut `tools/perf-patch.mjs` seit Stufe 25 im
  Code portiert, nicht erneut anwenden.
- Ehrlich: **Live bleibt v4.3 Voice** (`index.html` unverändert),
  `editor.html` und `welt-overrides.json` unverändert. Nächster Schritt:
  Merge auf neuestem `main` (Spiel-Teile App/engine/state; engine.ts
  gemeinsam Spiel+Editor), Voice einbauen, Tests (Typecheck,
  test:stufe41, test:collider, test:editor-boot, tools/test-cloud.mjs,
  tools/smoke.mjs, node --check), dann als Stufe 44/v4.4 live stellen
  und Live-Seite prüfen. Sichtprüfung durch Rainer steht aus.

## 2026-12-15 – Editor v1.3 Bauplan-Katalog (Ronny + Muse, NICHT veröffentlicht, keine Spiel-Stufe)

- Basis: Head `12a7b0f`, Merge-Stand Head `0a1a1d9` (Buddy stufe-44.html bereitgestellt, Eintrag oben erhalten), Spiel **v4.3 / Stufe 43 unverändert**
  (kein Audio im Editor, `index.html` nicht angefasst), Editor
  eigene Version **Editor v1.3**. `welt-overrides.json` nicht
  angefasst, nichts veröffentlicht – vor Upload Head erneut prüfen.
- **Bauplan-Katalog** statt Platzhalter-Palette: „📐 Bauplan wählen“
  öffnet Katalog mit 9 Kategorien (Häuser/Bäume/Felsen/Mauern & Tore/
  Deko/Stationen/Natur/Figuren/Wege & Kollision), Suche und
  **3D-Vorschau-Bild je Bauplan** (echtes Modell gerendert, Name +
  Größe + Beschreibung). 43 Baupläne in `bauplanKatalog.ts`.
- **Echte Modelle statt Platzhalter:** 8 Häuser wie die Dorfhäuser
  (Fachwerk mit Balkon/Gauben, Fischerhaus wie Haus von Fischerin
  Lina, Steinhaus, Holzhütte, großes Wohnhaus, Ziegelhaus, Putzhaus
  Rosé, Gasthaus) mit Texturen, Fensterläden, Blumenkästen, Kamin;
  Bäume (Eiche/Tanne/Birke/Palme/Apfel/tot), Felsen (groß/Gruppe/
  Nadel/Kristall), Mauern/Tore/Wachturm, Deko (Laterne/Bank/Brunnen/
  Karren/Zaun/Wegweiser/Blumenbeet), Stationen-Varianten.
- **Ghost-Vorschau in der Welt:** halbtransparentes Modell folgt der
  Maus, grün = Platz frei, rot = Kollision/Wasser, R drehen,
  +/− Größe, Klick setzt, Esc bricht ab. Feste Kollision passend
  zum Bauplan (Grundfläche/Höhe), wandert mit dem Objekt.
- Variante wird als `paletteTyp` „typ:variante“ (z. B.
  `haus:fischer`) in Export/Overrides gespeichert – das Spiel baut
  beim Laden exakt dasselbe Modell (gemeinsame Engine). Alte
  paletteTyp-Werte ohne Variante bleiben gültig. **Spiel-Darstellung:**
  dafür müssen `engine.ts`/`bauplanKatalog.ts` auch im Spiel-Code
  landen (separat im Publish-Bericht gelistet), sonst zeigt das Spiel
  neue Baupläne als Standardvariante.
- Tests: Typecheck sauber, `test-bauplan.ts` (43 Baupläne),
  Editor-Boot, Collider, Cloud ALL PASSED. Keine echte
  Sicht-/Klickprüfung hier – Ronny prüft Katalog/Ghost auf dem PC.

## 2026-12-15 – Stufe 43 / Spiel v4.3: Sprachausgabe wieder im Spiel (Ronny + Muse)

- Ronny: „Packe die Audio nun wieder in das Spiel rein, nicht in den
  Editor.“ Basis Head `36e2873` (Spiel v4.2, Editor v1.2). **Nur
  Spiel-Dateien**, `editor.html`/Editor-Version unverändert,
  `welt-overrides.json` nicht angefasst, nichts veröffentlicht –
  vor Upload Head erneut prüfen (Schutzregel).
- **499 vertonte deutsche Zeilen** (vorher 476, +23 neu: 18 Sidequests
  Abenteuer/Gebietsreise, 4 legendäre Quests, 1 Dankeszeile
  Bergführer Dorn; keine neuen NPCs/Sprecher). Dialoge, Begrüßungen,
  Quest-Anhören (Story/Neben/Regionen), Story-Dialog bei Annahme,
  Dankeszeile bei Abgabe, Stimme testen. Kein Browser-TTS
  (`speechSynthesis`) für NPC-/Quest-Sprache.
- Architektur: Audio-Runtime + MP3s nur per
  `tools/voice-overlay.mjs` in `index.html` eingebettet
  (`__auralisVoice` genau einmal), Spielcode-Brücke
  `quellcode/src/game/speech.ts` ist im Editor/ohne Runtime ein No-Op.
  Einstellungen: Sprachausgabe An/Aus + Sprach-Lautstärke, Stumm stoppt.
  Sprechtempo/Stimmenwahl (Browser-TTS) aus den Einstellungen entfernt.
- Ehrlich offen: Fraktions-/Gilden-/Berufsquests ohne Questgeber sind
  nicht vertont; Sicht-/Hörprüfung auf Ronnys PC steht aus.

## 2026-12-15 – Editor v1.2 Auto-Kollision-Fix + Entkopplung (Ronny + Muse, NICHT veröffentlicht, keine Spiel-Stufe)

- Basis: Head `f2ba373`, Stufe 42 / Spiel **v4.2 unverändert**
  (`GAME_VERSION`, Spielversion in `package.json` und `index.html`
  nicht angefasst), Editor eigene Version **Editor v1.2**
  (`EDITOR_VERSION` in `editorBoot.ts`, Anzeige Kopfleiste/Boot/
  Titel/Log, `build.mjs` liest die Nummer aus `editorBoot.ts` für
  Titel/Meta). `welt-overrides.json` nicht angefasst, nichts
  veröffentlicht – vor Upload Head erneut prüfen (Schutzregel).
- **„🔧 Kollision automatisch reparieren“** (Editor-Leiste):
  Analyse/Vorschau-Bericht, verändert erst nach Bestätigung etwas.
  Falsch sitzende Besitzer-Collider ans Objekt zurück (Standard-Link;
  Schwellen >0,75 m Abstand, >30 % Maß-Abweichung oder >15° verdreht –
  Feinjustierung darunter bleibt), fehlende Haus-/Spielerhaus-/
  Mauer-/Palisaden-/Tor-Kollision ergänzen (Auto-Ergänzung wie
  Editor v1.1: Haus-Wände mit Türöffnung, Mauer-Segment, Tor 2 Pfosten
  mit freiem Durchgang) bzw. gelöschte Besitzer-Collider
  wiederherstellen, verwaiste/herumliegende Collider (kein Besitzer
  oder Besitzer gelöscht; eigenständig neu gesetzte zählen nie als
  verwaist) und doppelte (deckungsgleiche) Collider nur mit Häkchen
  löschen (Standard aus, sicher; Beispiele im Dialog anspringbar,
  Verwaiste auch über die Liste). Reine Logik testbar in
  `colliderEditor.ts` (`analyzeColliderFix`/`planColliderFix`,
  Überschneidungen ohne Doppelzählung), Engine wendet den
  analysierten Bericht exakt an. Ganzer Fix = **ein Undo-Schritt**
  (Strg+Z/Redo), Export/Veröffentlichen wie gehabt über
  `colliderAenderungen` nur als `welt-overrides.json`,
  Änderungs-Zähler oben zählt mit.
- **Entkopplung Spiel/Editor (Ronnys Regel):** Kumpel = Spiel/
  Funktionen, Ronny = Mapping/Editor, nicht ins Gehege. Regeln in
  `KI-ANLEITUNG.md` („Spiel und Editor entkoppelt“, inkl.
  Editor-Upload-Checkliste) und `README.md`: Spiel-Updates nur
  `index.html` + Spielcode (`editor.html`/Editor-Version nicht
  anfassen), Editor-Updates nur `editor.html` + Editorcode
  (`index.html`/Spiel-Version nicht anfassen, keine Spiel-Stufe),
  gemeinsame Dateien (`engine.ts`/`App.tsx`, `engine.ts` als
  gemeinsam Spiel+Editor gekennzeichnet) nur im eigenen Teil ändern,
  gemeinsame Daten nur `welt-overrides.json` (Editor holt nur diese
  live und veröffentlicht nur diese zurück), Desktop-App lädt
  `editor.html` live, Schutzregel Head vor jedem Upload prüfen.
- Tests: Typecheck grün, `test:collider` grün (inkl. Auto-Fix-
  Analyse/Plan: Schwellen, verwaist vs. eigenständig, doppelt,
  fehlend/wiederherstellen, Standard-Häkchen aus, keine
  Doppelzählung), `test:editor-boot` grün, `test:stufe41` grün,
  `tools/test-cloud.mjs` grün, jsdom-Smoke `editor.html` 0 Fehler
  (Titel/Meta Editor v1.2, Marker + Cloud-Overlay vorhanden).
  `index.html`/`welt-overrides.json`/`package.json`-Spielversion
  per Hash unverändert. NICHT bewiesen: Sicht-/Klickprüfung des
  Dialogs in der echten Welt – Ronny muss den Auto-Fix im Editor
  einmal ansehen (Bericht-Zahlen, Anwenden, Strg+Z).

## 2026-12-15 – Stufe 42 Merge: Kollision bearbeiten + Gildenhalle/Karte (Ronny + Muse)

- Zusammenführung: Buddy-Stufe 41 (Head `ad50e31`, Gildenhalle Grauwacht,
  Minimap, Karte aufdecken, Gebiets-Questfolge) + unsere Stufe 41
  (Kollision bearbeiten, Editor v1.1 eigene Version). Spiel **v4.2 /
  Stufe 42**, Editor bleibt **Editor v1.1** unabhängig vom Spiel.
  `welt-overrides.json` unverändert, keine Voice, WebGL klassisch.

## 2026-12-15 – Stufe 41 Gildenhalle, Karte aufdecken, Gebietsreise (Rainer + Muse, LOKAL vorbereitet, NICHT veröffentlicht)

- Basis: Stufe 40 / v4.0, Head `1a2edd2c1b441b24d80be5858744c84136c491b4`.
  Rainer: „Ja, setz alle Punkte selbst um.“ Ergebnis liegt lokal als
  `stufe-41.html` bereit; Live-`index.html` unverändert, nichts hochgeladen.
  Vor Veröffentlichung Head erneut prüfen (KI-ANLEITUNG).
- Gildenhalle Grauwacht: Riesige begehbare Halle (26 × 18 m, Ecktürme,
  Walmdach, offene Doppeltür, Fenster/Glas, Innenraum mit Tisch/Kamin/
  Säulen) hinter/neben dem Tor gebaut; Tor bleibt Eingang in die Instanz,
  von innen geht es per E ebenfalls in die Instanz (Bank/Trophäen/Events).
  Wand-Kollision mit Türöffnung, Boden, Footprint (keine Deko in der Halle),
  Editor-Registrierung, Dach wird innen ausgeblendet. Collider-Zentren mit
  Offset/WORLD_SCALE, damit sie nach Skalierung an den Wänden liegen.
- Minimap: Echtes Geländebild wie große Karte statt handgemalter
  Biome/Wasser-Ovale (kein Wasser mehr, wo Erde ist). Großer goldener
  Spieler-Pfeil mit Spitze in Blickrichtung, dunklem Rand + Schatten –
  auch in Haus/Gildenhalle/Dungeon und auf der Weltkarte.
- Karte aufdecken (Fog of War): Unerforschte Gebiete dunkel auf Minimap
  UND großer Karte, Aufdecken beim Laufen (95 m Radius, 34-m-Zellen,
  `quellcode/src/game/karte.ts`), Fortschritt pro Charakter
  (`discoveredCells`/`discoveredPois`). Altstände migrieren: Startgebiet
  + freigeschaltete Schreine entdeckt, Rest dunkel. Städte/Dungeons/
  Sehenswürdigkeiten/Angelstellen/Händler erst nach Entdecken auf beiden
  Karten; Ort entdecken gibt einmalig XP + Toast. Quest-!/? (NPC, Story,
  verfolgte Quest) immer sichtbar, auch auf verdeckter Karte.
- Gebiets-Questfolge „Gebietsreise · Levelweg“ (10 visit-Quests bei den
  vorhandenen NPCs): Grauwacht/Grauwald Lv. 1–10 → Salzhafen 10–14 →
  Rebenhain 12–16 → Windhöhe 14–18 → Frostmark 16–21 → Sturmwacht 18–24 →
  Nebelmoor 20–25 → Sandmeer 22–27 → Aschenlande 25–30 → Pirateninsel
  28–34 → Yumara 32–40. Levelbereiche an Regionen (`levelMin/levelMax`),
  sichtbar in HUD (Zone + nächstes Gebiet), Questlog (Levelweg-Übersicht
  + Gebiet je Quest) und Weltkarte (Gebiete-Filter).
- Version v4.1 / Stufe 41 (sponsors/package/README), Shader-Warmup
  `stufe41-v1`. Cloud-Overlay genau einmal angehängt, WebGL klassisch,
  Sprachausgabe pausiert, `welt-overrides.json` unverändert.
- Quellcode-Rekonstruktion: `quellcode/` war nur Stufe 39; neuere Dateien
  aus Root-`src/` (App/engine/sponsors/weltOverrides/editorBoot +
  test-editor-boot) nach `quellcode/` übernommen, geänderte Dateien nach
  Root-`src/` zurückgespiegelt (inkl. neuem `karte.ts`). `state.ts` liegt
  nur in `quellcode/` (maßgeblich).
- Tests: Typecheck grün, Einzeldatei-Build ok (3,87 MB, mit Overlay
  4,11 MB), `test:stufe41` (22 Logiktests) grün, `test:editor-boot` grün,
  `tools/test-cloud.mjs` grün (jsdom-Pfad angepasst), jsdom-Smoke
  stufe-41.html 0 Fehler (wie Live-Stufe-40), `node --check` Bundle +
  Overlay ok. NICHT bewiesen: Sichtprüfung/FPS im Spiel – Rainer muss
  Halle, Minimap, Fog und Questfolge im Spiel prüfen.
## 2026-12-15 – Stufe 41 Kollision bearbeiten, Editor v1.1 (Ronny + Muse, nicht veröffentlicht)

- Spiel **v4.1 / Stufe 41**, Editor eigene Version **Editor v1.1**
  (getrennt: `GAME_VERSION` sponsors.ts/package.json vs.
  `EDITOR_VERSION` editorBoot.ts; Anzeige Kopfleiste/Boot/Titel/Log,
  Desktop-App lädt `editor.html` live → Editor-Update unabhängig von
  Spiel/Launcher). Editor komplett unabhängig: kein Spiel-Login/
  Cloud/HUD, holt nur Live-Weltdaten (`welt-overrides.json` GitHub
  Pages) und veröffentlicht nur dorthin zurück.
- Collider eigene editierbare Objekte: Datensatz je Collider (stabile
  ID + Original-Snapshot, `colliderEditor.ts`), anklicken per Raycast
  auf Anzeige-InstancedMeshes (instanceId), Werkzeug 🧱 Kollision (7),
  ziehen, R drehen, +/− Größe, Bild↑/↓ Höhe, Pfeile fein, Entf
  löschen, Strg+D duplizieren, Palette Box-/Zylinder-Collider setzen,
  Undo/Redo für alle Collider-Änderungen.
- Verankerung: Haus/Mauer/Tor/Station/Schrein/Turm-Collider gehören
  fest zum Objekt, wandern bei Schieben/Drehen/Skalieren mit, Auswahl
  zeigt Objekt+Collider, einzeln relativ feinjustierbar, Button
  „Kollision ans Objekt zurücksetzen“ (Standard-Link).
- Verwaiste Collider (hellorange): eigene Liste/Filter „Verwaiste
  Kollision“ mit Ansprung, Mehrfachauswahl (Häkchen/Shift+Klick) und
  gemeinsam löschen; einzeln auswähl-/zieh-/löschbar in jedem Werkzeug.
- Fehlende Kollision automatisch ergänzt (owned, exportierbar, auch
  im Spiel): Haus = Grundflächen-Wände mit Türöffnung, Mauer/Palisade
  = Segment, Tor = 2 Pfosten mit freiem Durchgang, Station/Schrein/
  Turm passend. Zuordnung repariert: Typ-Radien (Footprint/Torpfosten/
  Segment), Score mit Typ-Priorität, finale Zuordnung nach Batching-
  Überführung (vorher fehlten BBoxen, Häuser bekamen nur einen Teil).
- Export v3 / Overrides **Version 4** mit `colliderAenderungen`
  (neu/geändert/gelöscht inkl. eigenständiger/verwaister Collider,
  Besitzer + Standard-Lage); Spiel wendet exakt und idempotent an
  (ID+alt-Match, Index-Verschiebung robust), gelöschte bleiben
  gelöscht, alte Overrides (≤v3, ohne Feld) weiter lesbar.
- UI Deutsch: Kollision-Panel mit X/Z/Breite/Tiefe/Radius/Höhe/
  Rotation, Besitzer-Name, Bearbeiten/Ansprung/Zurücksetzen/
  Duplizieren/Drehen/Löschen, Collider-Liste des Objekts.
- Keine Voice, keine Auto-Qualität, kein WebGPU; Cloud-Overlay genau
  einmal in Spiel- und Editor-Datei, Editor ohne Cloud-UI.
  `welt-overrides.json` nicht angefasst, nichts veröffentlicht.

## 2026-12-15 – Stufe 40 Editor-Menü, Kollision sichtbar, Shader-Warmup (Ronny + Muse)

- Shader: Alle Material-Programme werden einmalig beim Laden vorbereitet
  (Warmup mit Fortschritt, „Shader werden einmalig vorbereitet“),
  deterministischer Code, persistenter WebView2/Chromium-GPU-Programm-
  Cache in Spiel- und Editor-Desktop-App (Profil nie löschen, großer
  Cache). Keine neuen Shader-Varianten zur Laufzeit. Ehrlich: Cache ist
  geräte-/treibergebunden, pro Version einmalig nötig.
- Editor-Menü übersichtlicher: obere Leiste ohne Überlappung, einklappbare
  Panels, Hilfe als Overlay, Cloud/Update-Buttons im Editor ausgeblendet.
- Kamera: Leertaste hoch, Strg runter, C zusätzlich, WASD, rechte
  Maustaste umsehen.
- Kollision im Editor sichtbar (rote/orange Boxen/Zylinder, Toggle
  „🧱 Kollision“, standardmäßig an), Collider gehören zum Objekt und
  wandern beim Schieben/Drehen/Skalieren mit, Export/Overrides enthalten
  Collider-Änderungen, Spiel übernimmt sie – keine unsichtbaren Wände
  an alter Stelle. Neue Palette-Objekte bekommen sichtbaren Collider.

## 2026-12-15 – Stufe 39 Editor repariert & Live-Daten (Ronny + Muse, Teil A, nicht veröffentlicht)

- Ronny: „Editor funktioniert überhaupt gar nicht.“ Hauptursache gefunden:
  Stufe 38 erkannte den Editor nur per `pathname.endsWith("editor.html")`
  (case-sensitiv) – die ausgelieferte Datei heißt aber
  `Auralis-Editor.html` (großes E), Browser-Downloads oft
  `editor (1).html`. Dann startete die Datei als normales Spiel mit
  Splash/Login/Menü statt im Editor. Fix: eingebauter Marker in
  `editor.html` (meta + `window.__AURALIS_EDITOR_APP`, überlebt
  Umbenennen) plus case-insensitive Dateinamen-Erkennung + `?editor`
  (`quellcode/src/game/editorBoot.ts`, testbar).
- Weitere stille Blocker entfernt: Weltbau-Ende schaltete stur die
  Menü-Vorschau ein, `Engine.startEditor()` scheiterte still am
  `menuMode`-Gate, Weltbau-/Engine-Fehler wurden nur geloggt
  (`worldReady` blieb für immer false, Intervall ohne Rückmeldung),
  HUD/Panel/Dialog/Maus-Hinweise konnten über dem Editor liegen, Esc
  fiel aus der Editor-App ins Spiel, Autosave hätte den Vorschau-
  Charakter gespeichert. Jetzt: Engine kennt `editorAppMode` selbst,
  Editor startet direkt (kein Login/Menü/HUD), sichtbarer Lade-/
  Fehlerstatus mit „Editor neu laden“/erneut versuchen (60-s-Timeout),
  Esc bleibt im Editor, kein Autosave/Session-/Charakter-Load.
- Live-Daten: `welt-overrides.json` wird immer zuerst frisch von
  GitHub Pages geladen (Cache-Bust + `no-store`), auch aus der lokalen
  Desktop-App (127.0.0.1) und als lokale Datei; relative URL nur noch
  Offline-Fallback. Editor-Kopfleiste zeigt Version/Stand (erstellt)/
  Inhalt/Geladen-Zeit/Quelle und Button „🔄 Live-Daten neu laden“
  (frisch holen + Overrides erneut anwenden, Warnung bei eigenen
  Änderungen; Fehler sichtbar statt geschluckt).
- Version v3.9 / Stufe 39 (sponsors/package/README). Tests:
  `bun run test:editor-boot`, Typecheck, Einzeldatei-Build,
  jsdom-Smoke editor.html + index.html (WebGL-Stub bis Editor aktiv).
  Veröffentlichung macht ein anderer Teil – hier nur Arbeitskopie.

## 2026-12-15 – Stufe 38 Ladezeit-Fix & Editor als eigene Anwendung (Ronny + Muse)

- Log-Befund: Weltbau 13,6 s, danach „Shader kompilieren (erster Frame)“
  38,0 s – Gesamt ~52 s bis Welt. Ursache: Trotz WebGL lief noch der
  WebGPU-Node-Renderer (forceWebGL), der tausende Materialien einzeln
  TSL→GLSL kompiliert statt Programme zu teilen.
- Klassischer THREE.WebGLRenderer zurück: Wasser/Himmel als GLSL-
  ShaderMaterial, Terrain MeshStandardMaterial + onBeforeCompile
  (Formeln 1:1), three-webgpu-Alias im Build entfernt. Nur einzigartige
  Programme kompilieren, erster Frame nur Sichtbares, Rest Warmup im
  Hintergrund (compileAsync, gechunked, Log-Zeile mit Programm-Anzahl).
- Shader-Cache: deterministischer Shader-Code, persistentes Launcher-
  Profil %APPDATA%\Auralis\WebView2 bleibt, pc-v7 mit größerem GPU-
  Programm-Cache vorbereitet – Kompilierung nur einmal pro Version,
  danach Cache. Vorkompilieren für Spieler ist im Browser nicht möglich
  (Cache ist geräte-/treibergebunden), ehrlich so dokumentiert.
- Editor als eigene Anwendung: editor.html startet direkt im Welt-Editor
  (ohne Menü/Login), gleiche Funktionen/Export/Veröffentlichen wie
  Stufe 34/35. Im Spiel öffnet ESC>Editor die Editor-Anwendung.
  Datei auch als Auralis-Editor.html für Ronny.
- Keine Auto-Qualität, Schärfe voll, WebGL, Detail-Log bleibt.

## 2026-12-15 – Wunsch: Karte aufdecken / Erkunden (Rainer + Muse, für die andere KI)
- ✅ Erledigt in Stufe 41 (lokal vorbereitet, noch nicht veröffentlicht, s. Eintrag oben).


- Rainer wünscht: Die Karte muss erkundet werden. Nicht erkundete
  Gebiete sind dunkel/verdeckt, man sieht erst beim Aufdecken, wie groß
  die Map ist. Beim Laufen werden neue Gebiete aufgedeckt (Minimap und
  große Karte), Fortschritt pro Charakter speichern.
- Dungeons auch: Erst wenn man einen Dungeon entdeckt, erscheint er auf
  beiden Karten (Minimap und große Karte). Gleiches für Städte/Orte/
  Sehenswürdigkeiten. Entdecken darf XP geben.
- Nur dieser Eintrag wurde ergänzt, keine Spieländerung.

## 2026-12-15 – Offene Fehler: Minimap-Wasser falsch, Spieler-Pfeil (Rainer + Muse, für die andere KI)
- ✅ Erledigt in Stufe 41 (lokal vorbereitet, noch nicht veröffentlicht, s. Eintrag oben).


- Rainer meldete per Screenshot: Auf der Minimap steht Wasser, obwohl
  dort in der Welt Erde/Land ist – Minimap stimmt nicht mit der Welt
  überein, bitte Kartenbild aus echter Welt/Höhenkarte erzeugen.
- Der Spieler ist auf der Minimap nur ein weißes Dreieck, Blickrichtung
  kaum erkennbar. Bitte deutlicher Pfeil mit Spitze in Blickrichtung,
  mit Rand/Schatten.
- Nur dieser Eintrag wurde ergänzt, keine Spieländerung.

## 2026-12-15 – Offener Fehler: Gildenhalle fehlt (Rainer + Muse, für die andere KI)
- ✅ Erledigt in Stufe 41 (lokal vorbereitet, noch nicht veröffentlicht, s. Eintrag oben).


- Rainer meldete per Screenshot (Gildenhalle von Grauwacht, Stufe 37):
  Dort steht nur ein riesiges Tor mit zwei Säulen, die eigentliche
  Gildenhalle als großes Haus/Halle dahinter fehlt komplett.
- Bitte in einer nächsten Stufe eine riesige Gildenhalle hinter das Tor
  setzen (begehbar, passend zum Tor), Kollision/Tür/Quest-Punkte prüfen.
- Nur dieser Eintrag wurde ergänzt, keine Spieländerung, Live-index.html
  unverändert.

## 2026-12-15 – Wunsch: Questfolge durch die Gebiete mit Levelbereichen (Rainer + Muse, für die andere KI)
- ✅ Erledigt in Stufe 41 (lokal vorbereitet, noch nicht veröffentlicht, s. Eintrag oben).


- Rainer wünscht eine klare Questfolge: Start in Grauwacht/Grauwald,
  Quest annehmen, abschließen, dann per Quest ins nächste Gebiet
  geschickt werden (z. B. Schneegebiet, Lavagebiet usw.).
- Jedes Gebiet mit Levelbereich, z. B. Startgebiet Level 0–10,
  Schneegebiet Level 10–25, danach weiter aufsteigend. Gegner, Quests
  und Belohnungen passend zum Levelbereich.
- Übergang immer über Quest (NPC schickt den Spieler weiter), damit man
  nie ohne Ziel dasteht. Hauptquest-Kette durch alle Gebiete.
- Nur dieser Eintrag wurde ergänzt, keine Spieländerung.

## 2026-12-15 – Wunsch: Karte aufdecken / Erkunden (Rainer + Muse, für die andere KI)
- ✅ Erledigt in Stufe 41 (lokal vorbereitet, noch nicht veröffentlicht, s. Eintrag oben).


- Rainer wünscht: Die Karte muss erkundet werden. Nicht erkundete
  Gebiete sind dunkel/verdeckt, man sieht erst beim Aufdecken, wie groß
  die Map ist. Beim Laufen werden neue Gebiete aufgedeckt (Minimap und
  große Karte), Fortschritt pro Charakter speichern.
- Dungeons auch: Erst wenn man einen Dungeon entdeckt, erscheint er auf
  beiden Karten (Minimap und große Karte). Gleiches für Städte/Orte/
  Sehenswürdigkeiten. Entdecken darf XP geben.
- Ergänzung (Rainer, 2026-12-15): Quest-Zeichen ! und ? müssen auf der
  Karte trotzdem angezeigt werden, auch wenn das Gebiet noch nicht
  aufgedeckt ist.

- Nur dieser Eintrag wurde ergänzt, keine Spieländerung.

## 2026-12-15 – Offene Fehler: Minimap-Wasser falsch, Spieler-Pfeil (Rainer + Muse, für die andere KI)
- ✅ Erledigt in Stufe 41 (lokal vorbereitet, noch nicht veröffentlicht, s. Eintrag oben).


- Rainer meldete per Screenshot: Auf der Minimap steht Wasser, obwohl
  dort in der Welt Erde/Land ist – Minimap stimmt nicht mit der Welt
  überein, bitte Kartenbild aus echter Welt/Höhenkarte erzeugen.
- Der Spieler ist auf der Minimap nur ein weißes Dreieck, Blickrichtung
  kaum erkennbar. Bitte deutlicher Pfeil mit Spitze in Blickrichtung,
  mit Rand/Schatten.
- Nur dieser Eintrag wurde ergänzt, keine Spieländerung.

## 2026-12-15 – Offener Fehler: Gildenhalle fehlt (Rainer + Muse, für die andere KI)
- ✅ Erledigt in Stufe 41 (lokal vorbereitet, noch nicht veröffentlicht, s. Eintrag oben).


- Rainer meldete per Screenshot (Gildenhalle von Grauwacht, Stufe 37):
  Dort steht nur ein riesiges Tor mit zwei Säulen, die eigentliche
  Gildenhalle als großes Haus/Halle dahinter fehlt komplett.
- Bitte in einer nächsten Stufe eine riesige Gildenhalle hinter das Tor
  setzen (begehbar, passend zum Tor), Kollision/Tür/Quest-Punkte prüfen.
- Nur dieser Eintrag wurde ergänzt, keine Spieländerung, Live-index.html
  unverändert.

## 2026-12-15 – Stufe 37 Detail-Debug-Log & Ladezeiten (Ronny + Muse)

- Ronny: Log muss alles aufschreiben, Welt betreten lädt ewig (ganze Map synchron).
- `debuglog.ts` neu: Zeitstempel + ms seit Start, Kategorien START/LADEN/PERF/
  KLICK/TASTE/INTERAKTION/KAMPF/LOOT/QUEST/EDITOR/FEHLER/UI/NETZ/CLOUD/
  POSITION/FPS/LANGER-FRAME, Speicher (heap), Fehler mit Stack. Klicks nur
  Element-Label, Tasten nie in Eingabefeldern (keine Passwörter), Token/PIN
  maskiert. Ringpuffer 12.000 Zeilen, Bündelung, Detail-Modus im Launcher
  immer AN, Browser ?debug=1/F9-Schalter, F9 Log herunterladen + kopieren.
- Ladezeiten-Profil: jede Weltbau-Phase einzeln gemessen (Gelände/Wasser,
  Charakter, Stadt/Häuser/Wege, Dörfer, Mauern, Deko, Instanzen/Batching,
  Overrides, Shader), Gesamt + Prozent-Anteile im Log (`[LADEN]`).
- Lade-Optimierung: Weltbau nicht mehr synchron im Konstruktor (Freeze ohne
  Rückmeldung), sondern phasenweise mit echtem Ladebalken + Phasenname,
  UI bekommt zwischen Phasen Luft. Batching/Instanzen/Culling (perfInit)
  läuft jetzt in der Ladephase statt beim ersten Frame in der Welt.
  Fake-Ladebalken beim Welt betreten durch echten Welt-bereit-Status ersetzt.
- Position/Zone alle 5 s + Zonenwechsel, Interaktion (E), Loot, Gegner-Tod,
  Frame-Spikes mit Verdacht CPU/GPU. Keine Auto-Qualität, WebGL bleibt.

## 2026-12-13 – Web-Release + Sprachausgabe (Ronny + Muse)

- Auralis als `index.html` auf `main` veröffentlicht, GitHub Pages live
  (https://geforce008.github.io/RoV/), Commit `01bce19`. Originaldatei `auralis` bleibt unverändert.
- **Vertonte Sprachausgabe** eingebaut (Commit `4429910`): 242 vorproduzierte deutsche Sprachzeilen
  (NPC-Dialoge, Begrüßungen, Quest-Anhören, Dankeszeilen), Schalter „Sprachausgabe: An/Aus“ +
  Sprach-Lautstärke unter „Hilfe & Einstellungen“, kein Browser-`speechSynthesis`.
  Ronny bestätigte: „funktioniert passt“.
- **Stufe 9** (deinemama677, `6ef84c3`) überschrieb die Sprachausgabe → wieder eingebaut inkl.
  neuer Regionen/NPCs, **293 Zeilen**, Commit `6769d0f`.
- Automatische Überwachung eingerichtet: Neue Stufen ohne Sprachausgabe werden erkannt, vertont,
  getestet und veröffentlicht; Ronny wird informiert, sonst still.

## 2026-12-14 – Stufe 15/17/18 Sprachausgabe (deinemama677 + Muse)

- **Stufe 15** (deinemama677, `c63655c`, nur generisches `speechSynthesis`) → vertonte
  Sprachausgabe wieder eingebaut, **425 Zeilen**, Commit `85e69ad`.
- **Stufe 17** (deinemama677, `054f439`) → Sprachausgabe wieder eingebaut, **455 Zeilen**
  (neue NPCs u. a. Sägemeister Hagen, Alchemistin Vera, Großkoch Brambert, Wache Fenna),
  Commit `3546bba`.
- **Stufe 18** (deinemama677, `5133592`, v1.9) → Sprachausgabe wieder eingebaut (**455 Zeilen**,
  keine neuen NPCs/Dialoge in dieser Stufe), zusammen mit Cloud-Konten, Commit `95ee237`.

## 2026-12-14 – Firebase-Cloud-Konten (Ronny + Muse)

- Cloud-Overlay (`tools/cloud-overlay.js`, Marker `__auralisCloud`) als eigenes Script vor
  `</body>`: ☁️-Cloud-Button, `cloudSaves/{name}` per Cloud-Name + PIN (PIN nur SHA-256-Hash),
  Auto-Upload, Laden mit Warnung.
- **Per-Account-Sync:** Registrierungsdaten werden automatisch in Firestore gespeichert
  (`accounts/{benutzername}`), **Passwort nur als gesalzener Hash**, **jeder Account strikt
  getrennt** nur mit seinen eigenen Charakteren/seinem Fortschritt. Fremdschutz per Account-ID.
  „Konto aus Cloud laden“ per Benutzername. Commit `95ee237` (mit Stufe 18).
- Stufe 18 enthält außerdem einen eigenen Firebase-Auth-Spiegel (E-Mail/Passwort,
  `users`/`characters`/`presence`/`chat`) – erhalten lassen.

## 2026-12-14 – Login-Fix (Ronny meldete Bug, Muse)

- Bug: Registrierung landete in Firebase, Einloggen sagte „Nutzer existiert nicht“ – der Login
  suchte nur lokal auf dem Gerät und fragte die Cloud nie (anderes Gerät/PC-Launcher = nicht
  gefunden). Kein Firebase-/Rechte-Fehler.
- Fix im Cloud-Overlay: **Login-Fallback** – fehlt der Nutzer lokal, wird nur dieses Konto mit nur
  seinen Charakteren automatisch aus der Cloud importiert (Benutzername oder E-Mail, Schreibweise
  egal; Konto wird zusätzlich unter `accounts/{email}` gesynct). Passwort-Hash prüft weiterhin
  das Spiel, falsches Passwort scheitert. Bericht: `tools/login-fix-bericht.md`.
  Veröffentlicht mit Commit `24680f1`.

## 2026-12-14 – Performance Runde 1 (Ronny meldete Lag/Frame-Einbrüche, Muse)

Spiel inhaltlich unverändert, nur Fehler gefixt. Patches: `tools/perf-patch.mjs` (28 Anker-Patches),
Bericht: `tools/perf-bericht.md`. Veröffentlicht mit Commit `24680f1`.

Hauptursachen und Fixes:

- **Kollision ohne Index** (hunderte bis ~1.000 Collider pro bewegter Entität und Frame) →
  Kollisions-Raster (16-m-Zellen, Originalreihenfolge). Gemessen ~100× schneller, Ergebnis identisch.
- **Bodenhöhe** tausendfach pro Frame neu berechnet → Memoization auf 0,25-m-Raster (~26× schneller).
- **Keine Distanz-Gates** → idle Gegner/NPCs/Tiere über 110 m werden nicht voll simuliert.
- **Effekte ohne Dispose** (Canvas/GPU-Textur pro Burst, nie freigegeben) → Textur gecacht,
  Geometrie geteilt, `dispose()` überall.
- **Cloud-Upload alle ~9 s** (komplette Serialisierung + Firestore) → max. alle 60 s,
  Flush beim Schließen.
- Minimap-Quest-Marker pro NPC neu berechnet → einmal berechnet; Boss-Bar Ein-Pass;
  Wachen-Scan alle 0,3 s statt pro Frame; Label-Throttle; Quadratdistanzen u. a.

Bewusst offen gelassen (Runde 2): ~80–120 dauerhafte PointLights, Schattenkarte jeden Frame neu,
tausende Einzel-Meshes ohne Distanz-Culling.

## 2026-12-14 – PC-Download + Launcher (Ronny + Muse)

- **PC-Download-Button** im Spiel („⬇️ PC-Download“ über dem Cloud-Button, in der PC-App
  ausgeblendet), Link auf `releases/latest/download/Auralis-PC-Windows.zip`. Commit `24680f1`.
- **PC-Launcher** (Go + WebView2, portabel, keine Installation): Update-Check bei jedem Start,
  lädt das Spiel komplett lokal herunter (Fortschrittsbalken mit Prozent + MB), spielt lokal
  (127.0.0.1:47831), online nur Cloud-Sync, offline letzte Version, F11 Vollbild.
  Erstes GitHub-Release `pc-v1` („Auralis PC-Version für Windows“), Asset `Auralis-PC-Windows.zip`.
- **Launcher-Selbst-Update ab v3:** prüft bei jedem Start auf neueres Release `pc-v<N>`, lädt es
  mit Balken, tauscht die EXE selbst aus und startet neu; bei Fehlern läuft die alte Version
  weiter. GPU-Beschleunigung fest eingeschaltet. Niemand muss den Launcher erneut herunterladen
  (einmaliger Umstieg von v1/v2 auf v3 nötig). Künftige Launcher-Releases: `pc-v4`, `pc-v5`, …
  mit Asset exakt `Auralis-PC-Windows.zip`.

## 2026-12-14 – Firebase Authentication aktiviert (Ronny + Muse)

- Im Firebase-Projekt **auralis-de4e4** Authentication eingerichtet und Anbieter
  **E-Mail-Adresse/Passwort aktiviert** (E-Mail-Link nicht aktiviert). Firestore-Datenbank
  existiert, Collections `accounts`/`cloudSaves` in Benutzung. Regeln unverändert gelassen –
  **nicht** durch pauschales `allow read, write: if request.auth != null;` ersetzen
  (würde Cloud-Konten kaputt machen, siehe `KI-ANLEITUNG.md`).

## 2026-12-14 – Performance Runde 2 GPU (Ronny + Muse)

- Ronny meldete nur ~10 FPS im Dorf. Fixes: PointLight-Pool (nur 14 nächste Lichter echt,
  Rest emissive/optisch, sanftes Fade, keine Shader-Neukompilierung), Schatten nur jeden
  2. Frame (unter 22 FPS jeden 3.), kleinere Schattenkarten + engere Shadow-Kamera,
  Distanz-Culling für statische Deko (>300 m), Kamera-Far an Nebel angepasst, stärkere
  dynamische Auflösung (Auto-Quality-Boden 0,45), FPS-Zähler in PC-App (F9).
  Patches in tools/perf-patch.mjs (Abschnitt Runde 2), Details tools/perf-bericht.md.
- _Ergebnis, Commit und Messwerte hier ergänzen, sobald veröffentlicht._

## 2026-12-14 – Himmel-Bogen-Fix / Performance Runde 3 (Ronny meldete Bug, Muse)

- Bug (Screenshot, Grafikqualität Hoch): Himmel als heller Bogen mit dunkelblauen Seiten.
  Ursache war unser Runde-2-Patch: `camera.far=viewFar+70` (Hoch 490, Ultra 630, niedrig 290)
  statt original `viewFar+420`, aber SkyDome-Radius 820, Sonne/Mond 720 entfernt, Sterne 780 –
  die Far-Plane schnitt den Himmel ab.
- Fix (Patches 19–21 in `tools/perf-patch.mjs`, Abschnitt „Runde 3“): SkyDome an `camera.far`
  gekoppelt (`scale=far*0.92/820`, in `applySettings` und `updateSky`), Sterne ebenso
  (`far*0.9/780`), Sonne/Mond Distanz `min(720, far*0.78)` mit proportional mitgezogener
  Sprite-Skala (210 bzw. 120 bei 720) – Winkelgröße/Wirkung bleibt gleich, alles bleibt
  innerhalb der Far-Plane, auch auf niedrig (far 290). `camera.far` bleibt klein (FPS-Fix
  aus Runde 2 bleibt). Erwartung: Himmel wieder komplett, FPS unverändert.
- Frustum-Culling („nur rendern, wohin man schaut“): war bereits aktiv, kein Eingriff nötig.
  Three.js cullt standardmäßig pro Mesh/Line/Points/Sprite (`frustumCulled=true` ist Default);
  im Spielcode wird nirgends `frustumCulled=false` gesetzt (nur Three-Lib-Default/Serialisierung).
  Gruppen (z. B. ganze Dörfer) heben das nicht aus – der Renderer traversiert die Kinder und
  cullt jedes Mesh einzeln per BoundingSphere. Explizites Setzen wäre ein No-Op mit Risiko
  (InstancedMesh/Points), daher bewusst kein Patch.
- Tests: `node --check` Bundle/Overlay ok, `test-voice.mjs` Coverage 469 / 455 Zeilen,
  `test-cloud.mjs` ALL PASSED, Smoke gegen `publish/index.html` 0 Fehler.
  `publish/index.html` 21.473.151 Bytes, veröffentlicht als Commit `dafd7b5` (+ Tools `c2449b2`).

## 2026-12-14 – Stufe 20/21 bereitgestellt (deinemama677 + Muse)

- **Stufe 20 (v2.1):** Kein Turm vor Häusern, Leben/Mana/Ausdauer/XP unten mittig,
  Attributpunkte im Menü, Sprung ohne Unter-die-Map, strukturierte Stadtwege,
  keine unsichtbaren Gegner in sicheren Zonen, Charakteransicht mit Item-/Set-Icons.
- **Stufe 21 (v2.2):** Grauwacht größer, Häuser weiter auseinander und detaillierter,
  Maklerhaus „HÄUSER KAUFEN“ mit Maklerin Freya, Besichtigung per Hinzoomen/Hinlaufen,
  Kauf/Abbruch mit Rück-Teleport zum Makler, Rollback ohne Goldverlust.
- Bereitgestellt als `stufe-21.html`, **Live-`index.html` nicht überschrieben**.
  Vor Veröffentlichung auf `main` bitte Hotfixes wieder anwenden: vertonte Sprachausgabe
  (`__auralisVoice`, neue NPCs inkl. Freya vertonen, kein `speechSynthesis`),
  Cloud-Overlay (`__auralisCloud`), Performance-Patches, Tests und Checkliste aus
  `KI-ANLEITUNG.md`.

## 2026-12-14 – Hotfixes auf Stufe 21 angewendet (Ronny + Muse)

- Auf `stufe-21.html` (v2.2, inkl. Stufe 19/20) alle Hotfixes wieder angewendet und
  als neue Live-`index.html` vorbereitet (22.539.253 Bytes):
  - **Sprachausgabe: 476 Zeilen** (21 neu gegenüber 455; neue NPCs Maklerin Freya
    inkl. Dankeszeile und Waffenbauer Torben, neue Dialoge/Begrüßungen der
    Berufshaus-/Makler-Inhalte), kein `speechSynthesis` für NPC-/Quest-Sprache
    (Browser-TTS deaktiviert), Toggle/Volume, `{player}` = „Reisender“.
  - **Cloud-Overlay** (`__auralisCloud`) vor `</body>`: Per-Account-Sync, Passwort
    nur Hash, Login-Fallback, PC-Download-Button, FPS-Zähler (F9).
  - **Performance Runde 1+2+3** (`tools/perf-patch.mjs`, alle 42 Anker an neuen
    Build angepasst): Kollisions-Raster, Bodenhöhe-Cache, Distanz-Gates, Dispose,
    PointLight-Pool 14, Schatten-Taktung, Distanz-Culling, Auto-Quality,
    Himmel-Fix (SkyDome/Sonne/Mond/Sterne an `camera.far` gekoppelt).
- Tests: `node --check` Bundle/Overlay ok, `test-voice.mjs` Coverage 493 /
  476 Zeilen ALL OK, `test-cloud.mjs` ALL PASSED, Smoke `publish/index.html`
  (Stufe 21, Voice 476) 0 Fehler.
- `KI-ANLEITUNG.md` entschärft: Beide KIs dürfen direkt auf `main` veröffentlichen,
  wenn die Checkliste erfüllt ist; Bereitstellung als `stufe-<N>.html` ist der
  normale Weg, wenn eine KI einen Hotfix nicht selbst anwenden kann – kein Blocker,
  niemand wartet auf Freigabe der anderen KI.

## 2026-12-14 – Schutzregel gegen Überschreiben (Ronny + Muse)

- Neue goldene Regel 5 in `KI-ANLEITUNG.md`: Basis-SHA bei Arbeitsbeginn notieren,
  Head unmittelbar vor jedem Upload erneut prüfen, bei Änderung nicht hochladen,
  sondern auf neuem Stand neu bauen. Grund: Stufe 19 wurde durch einen Upload auf
  älterem Stand live überschrieben. Eine Live-Datei bleibt; kein täglicher Merge.

## 2026-12-14 – Stufe 22/23 bereitgestellt (deinemama677 + Muse)

- **Stufe 22 (v2.3):** Wege ohne Überlappung mit Rampen/Übergängen, Häuser weiter
  auseinander, größere/schärfere Schrift, Tasten 5 (Block) und 6 (Dodge) aus der
  Aktionsleiste entfernt (Blocken = rechte Maustaste, Ausweichen = Leertaste),
  neue Heil-/Mana-Icons, keine NPCs in Wänden, Raid-Wegfindung um Wände.
- **Stufe 23:** HUD-Editor (verschieben, skalieren, ein-/ausblenden, gespeichert)
  und Inventar mit Taste I wie in New World.
- Bereitgestellt als `stufe-23.html`, **Live-`index.html` nicht überschrieben**.
  Vor Veröffentlichung auf `main` Hotfixes wieder anwenden (Sprachausgabe
  `__auralisVoice`, Cloud `__auralisCloud`, Performance, Tests, Checkliste).

## 2026-12-14 – Hotfixes auf Stufe 22/23 angewendet (Ronny + Muse)

- Auf `stufe-23.html` (v2.3) alle Hotfixes wieder angewendet und als neue
  Live-`index.html` vorbereitet (22.571.657 Bytes), Basis-SHA `859709c`:
  - **Sprachausgabe: 476 Zeilen** (0 neu, keine neuen NPCs/Quests in Stufe 22/23;
    Cache vollständig wiederverwendet), kein `speechSynthesis` für NPC-/Quest-Sprache
    (Browser-TTS deaktiviert), Toggle/Volume, `{player}` = „Reisender“.
  - **Cloud-Overlay** (`__auralisCloud`) vor `</body>`: Per-Account-Sync, Passwort
    nur Hash, Login-Fallback, PC-Download-Button, FPS-Zähler (F9).
  - **Performance Runde 1+2+3** (`tools/perf-patch.mjs`, alle 42 Anker an neuen
    Build angepasst): Kollisions-Raster, Bodenhöhe-Cache, Distanz-Gates, Dispose,
    PointLight-Pool 14, Schatten-Taktung, Distanz-Culling, Auto-Quality,
    Himmel-Fix (SkyDome/Sonne/Mond/Sterne an `camera.far` gekoppelt).
- Tests: `node --check` Bundle/Overlay ok, `test-voice.mjs` Coverage 493 /
  476 Zeilen ALL OK, `test-cloud.mjs` ALL PASSED, Smoke `publish/index.html`
  (Stufe 22/23, Voice 476) 0 Fehler.

## 2026-12-14 – Sprachausgabe pausiert (Ronnys Entscheidung)

- Ronny: „du kannst zukünftig die sprachausgabe weglassen das bauen wir dann zum
  schluss ein“. Ab der nächsten Stufe keine vertonte Sprachausgabe mehr; Stufe 22/23
  (live, 476 Zeilen) ist die letzte mit Stimme. Fehlende Stimme ist kein Blocker.
- Cloud-Overlay + Performance-Patches weiterhin bei jeder Stufe anwenden.
- Voice-Pipeline/Cache (476 Zeilen) bleiben für den Schluss-Einbau erhalten.
- Außerdem Ronnys Dauer-Freigabe: neue Stufen ohne Rückfrage verarbeiten und live
  stellen.

## 2026-12-14 – Quellcode als Module ins Repo (deinemama677 + Muse)

- Rainer: „Lade den Quellcode als Module ins Repo, nicht nur das Bundle.“
- Neuer Ordner `quellcode/` mit dem vollständigen Quellcode von Stufe 22/23
  (v2.3) als einzelne Module: `src/App.tsx` (UI), `src/game/engine.ts`
  (3D-Welt), `src/game/state.ts` (Daten/Regeln), `src/game/CraftHouseSection.tsx`,
  `src/game/MaklerPanel.tsx`, `src/game/firebase.ts`, `src/game/speech.ts`,
  `src/game/sponsors.ts`, `src/api.ts`, `src/fields.ts`, `src/theme.css`,
  dazu `server/src/` (Server-Aktionen + Schema, Referenz) und `drizzle/`
  (SQL-Migrationen). Anleitung in `quellcode/README.md`.
- Bauen: `cd quellcode && bun install && bun run build:einzeldatei`
  erzeugt `dist/auralis-einzeldatei.html` (~2,1 MB) aus den Modulen.
  Getestet: Typecheck grün, Build + Einzeldatei ok, `node --check` ok,
  lokaler Server liefert index/main.js/main.css (HTTP 200),
  Marker „Produktion von Boses“, HUD-Editor, Maklerin Freya vorhanden.
- **Live-`index.html` nicht verändert.** Die gebaute Einzeldatei ist noch
  nicht die Live-Version: Vor Veröffentlichung weiterhin Cloud-Overlay
  (`__auralisCloud`, genau einmal) und Performance-Patches anwenden,
  Tests aus der Checkliste fahren. Sprachausgabe bleibt pausiert;
  die Browser-Stimme in `src/game/speech.ts` (`speechSynthesis`) ist nur
  Fallback der Hauptversion und bleibt live für NPC-/Quest-Sprache aus.
- Keine Geheimnisse im Quellcode: Passwörter nur als Hash, kein fester
  Admin-Code; die Firebase-Web-Konfiguration ist die öffentliche
  Client-Konfiguration (Schutz über Firestore-Regeln, nicht ändern).
- Ab jetzt: Neue Stufen in den Modulen bauen und `quellcode/` bei jeder
  Stufe mit aktualisieren, damit beide KIs denselben lesbaren Stand haben.

## 2026-12-14 – Texturen-Ort vorbereitet (Ronnys Idee, Muse)

- Ronny will einen eigenen Ort für Texturen, an dem beide KIs arbeiten
  können; er hat eine eigene Idee dazu.
- Neuer Ordner `quellcode/assets/texturen/` mit Datei-Index
  (`README.md`: welche Textur wofür, Namensregel `<name>_diff/_nor/_rough.jpg`,
  512×512 JPG, Quelle/Lizenz notieren, Anleitung zum Hinzufügen) und
  Kategorien `boden/` (dirt, gravel, cobble), `natur/` (grass),
  `gebaeude/` (brick, plaster, stone, planks, roof, metal) – echte
  PBR-Sets (Poliigon Free / Poly Haven über Supernatural Stufe 2),
  auf 512×512 verkleinert. Kein Asphalt/Beton (mittelalterlich).
- Neues Modul `quellcode/src/game/texturen.ts`: Manifest + Lade-Funktion
  (Three.js TextureLoader, sRGB für Farbkarte, RepeatWrapping), noch
  NICHT in `engine.ts` verdrahtet.
- **Live-`index.html` unverändert.** Einbau (Engine-Materialien +
  Einbetten in die Einzeldatei + Sichtprüfung) kommt in einer
  nächsten Stufe.

## 2026-12-14 – Stufe 24 (v2.4): Texturen, Kamera, Wege, Nameplates, Wasser (Ronny + Muse)

Basis-SHA `00e92dd`. Ronnys Aufträge umgesetzt, aus den Modulen gebaut
(`bun run build:einzeldatei`), Cloud-Overlay + Performance-Patches
(alle 42 Anker, an neuen Build angepasst) angewendet, **keine
Sprachausgabe** (pausiert, Browser-TTS in `speech.ts` deaktiviert).

- **Poliigon geprüft** (free + models): 4 passende neue Gratis-Sets
  gefunden (Holzschindeln, Sand, Rinde, Leder), Download verlangt
  inzwischen ein kostenloses Konto (401 ohne Login) – nichts
  heruntergeladen. Lizenz: keine Weitergabe in extrahierbarer Form,
  keine Open-Source-Nutzung – vor Einbau bewusst entscheiden.
  Modelle: kein GLB (nur FBX), keine Brunnen/Fässer/Karren; sinnvoll
  nur Natur-Deko (Fels/Stamm/Stumpf), nicht eingebaut.
- **Texturen verdrahtet:** `engine.ts` nutzt die PBR-Sets aus
  `assets/texturen/` (Gras, Kopfstein-Straßen, Kies-Schulter, Erde,
  Stein, Holzplanken, Dachziegel getönt), eingebettet als Data-URI
  (Plugin in `build.mjs`, 30 Karten), prozedural bleibt Fallback.
- **Kamera smooth:** Kollisions-Distanz wird weich angenähert
  (rein zügig, raus sanft), Abtastung 28 statt 14 Schritte,
  frame-unabhängige Dämpfung statt dt*22-Snap. Kein Springen mehr
  an Wänden.
- **Straßen/Wege:** Polygon-Offset war bis -120 und zog Straßen
  tiefenmäßig vor Hauswände (durch Häuser sichtbar) – jetzt auf
  max. -8 gedeckelt. Quer-Unterteilung feiner (6 statt 2), Ränder
  senken sich ins Gelände, Lift kleiner.
- **Nameplates am Wasser:** Wasser (renderOrder 1-3, depthWrite aus)
  malte über die Schilder (renderOrder 0). Nameplates/Sprechblasen
  jetzt renderOrder 10, depthTest bleibt (Häuser verdecken weiter).
  Schilder außerdem kleiner gedeckelt (max. 6,4 m statt riesig).
- **Wasser-Animation:** Schwimm-Blend (Land↔Wasser weich),
  Kraul-Amplitude 2,5→1,55 rad, ruhigeres Tempo, Beine geglättet.
- **Grauer Zylinder/Schatten-NPCs:** keine eindeutige Ursache im Code
  gefunden (kein grauer Platzhalter-Zylinder auf dem Platz; NPCs
  werden nur distanz-gecullt). Schilder-Fix oben adressiert den
  gemeldeten Teil; Sichtprüfung durch Ronny nötig.
- Version v2.4 Stufe 24 (`sponsors.ts`, `package.json`).
- Tests: typecheck grün, Build ok, `node --check` Bundle ok,
  `test-cloud.mjs` ALL PASSED, Smoke (jsdom) 0 Fehler, Cloud-Overlay
  genau einmal, kein `__auralisVoice`. Screenshot headless nicht
  möglich (kein Browser/WebGL hier) – Sichtprüfung offen.

## 2026-12-14 – Hotfix 24.1 (v2.4.1): Gelbe Kreise weg, Wegtextur scharf, Nameplates (Ronny + Muse)

Basis-SHA `bdddb6a` (Stufe 24 live). Ronnys Screenshot-Feedback umgesetzt,
aus den Modulen gebaut, Cloud-Overlay + Performance-Patches (alle 42 Anker)
angewendet, **keine Sprachausgabe** (pausiert, Browser-TTS bleibt aus).

- **Gelbe Kreise/Ringe weg:** Ursache war der Goldring am Platzrand in
  `pavedPlaza()` (`engine.ts`, geländefolgendes Band 0xc9a24b um jeden
  gepflasterten Platz). Ring-Darstellung komplett entfernt; Platz endet
  jetzt mit der Schotter-Schulter ins Gras. Quest-/HUD-Marker, Besichtigungs-
  Marker (Makler) und Renn-Ringe sind Spiellogik und bleiben.
- **Weg-/Straßentextur verwaschen/gestreckt:** Ursache: `streetStrip()`
  nutzte die Plane-UVs 0..1 über die ganze Straßenlänge – eine einzige
  512er-Kachel wurde auf z. B. 30 m Länge gezogen. Jetzt UVs in
  Weltkoordinaten (2,6 m pro Kachel, proportional zur Länge, keine
  Streckung, bündig zu Platz-Scheiben). `groundDisc()`-Kachel 4 m → 2,6 m
  (Platz/Kopfstein feiner). Anisotropie: Texturen starten mit 8,
  `applySettings` hebt Hoch/Ultra auf bis 16 (Mittel 8) und setzt sie
  jetzt auch auf Normal-/Roughness-Maps, nicht nur auf die Farbkarte.
- **Nameplates bei Nähe:** Weltbreite enger gedeckelt (max. 5,2 m statt
  6,4 m) und unter ~9 m Kameraabstand wird das Schild proportional
  verkleinert (min. Faktor 0,32), damit es nicht bildfüllend wird.
  Ab 9 m normale Größe; Sichtweite/Render-Order unverändert.
- Version v2.4.1 Stufe 24 (`sponsors.ts`, `package.json`).
- Tests: typecheck grün, Build ok, `node --check` Bundle/Overlay ok,
  `test-cloud.mjs` ALL PASSED, Smoke (jsdom) 0 Fehler, Cloud-Overlay
  genau einmal, kein `__auralisVoice`. Sichtprüfung (Kamera-Gefühl,
  Textur-Nähte) durch Ronny offen – kein Headless-WebGL hier.

## 2026-12-14 – Stufe 25 (v2.5): Häuser, Ufer, Steg, Felsen, Ruinen, Deko, Menü, FPS (Ronny + Muse)

Basis-SHA `f086c41` (Hotfix 24.1). Aus den Modulen gebaut, Cloud-Overlay
genau einmal, **keine Sprachausgabe** (pausiert, Browser-TTS aus).
Performance-Fixes der Runden 1–3 sind jetzt **in der Quelle**
(`engine.ts`), `tools/perf-patch.mjs` deshalb nicht erneut aufs Bundle
anwenden (Anker doppeln/fehlen).

- **Häuser variieren:** deterministischer Seed aus Position: Größe,
  Stockwerke, Dachform (Sattel/Walm/Pult), Gauben, Schornsteine,
  3 Fachwerk-Varianten, Putzfarben, Fenster/Läden/Blumenkästen,
  Vorbau/Balkon/Seitenanbau. Kollision folgt Grundfläche.
- **Ufer:** Terrain-Shader-Blend Gras→Erde→Sand (getöntes Gravel,
  kein echtes Sand-PBR), Nass-Saum, Wasser-Tiefen-Fade gegen blaue
  Scheiben über Land/Felsen.
- **Stege:** einheitlicher Builder mit Landanschluss, Planken,
  Pfählen, Geländer, Schild; Stillsee-Steg ans Ostufer versetzt
  (stand frei im See), alle 6 Stege ersetzt.
- **Felsen:** displaced Icosaeder mit Stein-Textur statt Dodecaeder,
  Vertexfarben Moos/Kuppe, instanziiert.
- **Ruinen:** gebrochene kannelierte Säulen mit Basis/Kapitell,
  Steinplatten-Boden, umgestürzte Trommeln, Schutt, Efeu,
  Architrav-/Torbogen-Rest (Karath, Yumara).
- **Sammeln/Deko:** Bäume fallen mit Animation, Stumpf bleibt,
  Respawn wächst (27 Holz-Knoten); Erzadern 19 Eisen + 6 Silber,
  Kräuter 15, Ertrag über bestehendes `gather()`; Deko-Paket
  Fässer/Kisten/Pilze/Laternen/Zäune/Karren, instanziiert/gemerged.
- **Menü neu:** ESC öffnet Pause-Menü mit Tabs (Übersicht, Charakter,
  Inventar, Fähigkeiten, Quests, Karte, Einstellungen, Hilfe +
  Kategorien), Charakter mit Ausrüstungs-Slots links/rechts und
  Tasche, Klick rüstet aus, AW-Vergleich; Einstellungen mit
  Unterkategorien Grafik/Audio/Steuerung/Spiel. I/C/J/M/P bleiben.
  3D-Vorschau Mitte offen (Engine kann nur links/rechts), große
  SVG-Figur mit Ausrüstung stattdessen.
- **FPS (Ronny: meist 15):** Licht-Pool 14 statt ~100 PointLights,
  PixelRatio-Deckel Hoch 1,25/Ultra 1,5, Auto-Quality früher,
  Schatten max. 2048/Hoch 1536 + Taktung, Culling, Kamera-Far,
  Bodenhöhe-Memo, Kollisions-Raster (gegen Brute-Force getestet,
  Abweichung 0), Distanz-Gates, Effekt-Dispose. Keine FPS erfunden
  (kein Headless-WebGL) – Messung im Spiel nötig.
- **Ara 3D Gen ehrlich gestoppt:** Modell ~10 MB, 1,34 Mio. Vertices,
  22 Texturen, Animationen vorhanden – für Einzeldatei/Browser zu
  schwer (>8-MB-Grenze schon mit einem Modell). Charaktere bleiben
  vorerst prozedural; Ara braucht dezimierte Lowpoly-Varianten.
- Version v2.5 Stufe 25 (`sponsors.ts`, `package.json`).

## 2026-12-14 – Stufe 26 (v2.6): Dächer, Fenster/Innenräume, Böden, Platzierung, Wasser, Barbier-Bug (Ronny + Muse)

Basis-SHA `3c45d8b` (Stufe 25). Aus den Modulen gebaut, Cloud-Overlay
genau einmal, **keine Sprachausgabe** (pausiert, Browser-TTS aus).
Performance-Fixes bleiben in der Quelle (`engine.ts`).

- **Dächer passgenau:** Ursache war u. a. Vertikal-Streckung der ganzen
  Hausgruppe (`scale.y` 1,58–2,0) und Walmdach als 4-seitiger Kegel.
  Jetzt echte Maße, Überstand 0,42–0,54 m, Firsthöhe proportional zur
  kleineren Grundseite, echtes Walmdach mit First (`hipRoofGeometry`),
  Gauben bündig auf der Dachfläche, Schornstein auf dem First,
  Hausschild unter der Traufe statt im Dach. Auch `bigBuilding`,
  Spielerhaus, Craft-Häuser, Bergfried.
- **Fenster durchsichtig + Innendeko:** Wände mit echten Fenster-/
  Türöffnungen (`wallPanelGeometry`), Glas transparent (tags 0,30,
  nachts warm leuchtend 0,46), Rahmen/Sprossen, dahinter Innenraum
  (Boden, Tisch+Kerze, Stühle, Regal, Bett, Kisten, Kamin, Lampe),
  gemergt pro Haus, keine neuen PointLights (Licht-Pool bleibt).
- **Böden/Kollision:** In `bigBuilding` lag die Fundament-Oberkante
  über dem registrierten Boden (Einsinken ~0,43 m, Möbel im Fundament).
  Bodenhöhen vereinheitlicht, Stühle mit Beinen + Möbel-Kollision,
  Betten/Thron auf Bodenhöhe. Geschlossene Wohnhäuser bleiben nicht
  betretbar (Innenraum = Sicht-Deko hinter Glas); betretbar sind
  Funktionsgebäude, Spielerhaus-Instanz und Gildenhalle.
- **Hausplatzierung:** Guard `placementOk`/`findPlacement` gegen
  Überlappung, Wasser unter Ecken, Flussnähe und Hang; mehrere
  Gebäude manuell versetzt (u. a. Gasthaus, Markthalle, Villen,
  Fischerhafen an die Küste, Tempelschmiede). Funktionsgebäude werden
  nie ausgelassen. Straßen nicht systematisch geprüft (kein Register).
- **Ein Wasserspiegel:** Eine Ebene 1900×1900 auf −0,55 ersetzt
  Südmeer/Ozean/Stillsee/Fluss-Ribbon; wo das Gelände tiefer liegt,
  kommt Wasser zum Vorschein (Ronnys Idee). Shore-Fade, Tiefenfarbe,
  Ufer-Schaum, ruhigere Wellen, Schwimmen ans Niveau gekoppelt.
  Oase/Moor/Wasserfall bleiben kleine Sonderflächen.
- **Barbier-Bug (ins Wasser geschleudert):** Ursache: Vorschau-Bühne
  bei (1500,1260), aber `update()` schrieb jeden Frame ungeschützt
  `state.pos` – auch in der Vorschau. Fix doppelt: Engine schreibt
  `state.pos` nicht mehr in `previewMode`; App merkt sich die echte
  Position vor dem Barbier und stellt sie bei jedem Schließweg
  (ESC/X/Kategorie/Hotkey) exakt wieder her, Autosave/Presence melden
  den Rückkehrpunkt, verseuchte Spielstände (pos an der Bühne) werden
  auf den Spawn gerettet.
- Version v2.6 Stufe 26 (`sponsors.ts`, `package.json`).
- Sichtprüfung (Dächer/Fenster/Ufer/FPS) durch Ronny offen –
  kein Headless-WebGL hier.

## 2026-12-14 – Stufe 27 (v2.7): Quest-Abwechslung, Biome, Dungeons, Housing, Loot-Drops (Ronny + Muse)

Basis-SHA `57d6653` (Stufe 26). Aus den Modulen gebaut, Cloud-Overlay
genau einmal, **keine Sprachausgabe** (pausiert, Browser-TTS aus).
Performance-Fixes bleiben in der Quelle (`engine.ts`).

- **Quests:** Neue Kette „Abenteuer von Auralis“ (8 Quests): Eskorte,
  Rätsel (Runensteine), Erkunden (Stillsee), Wettrennen (Reitrennen),
  Verteidigen (Arena/Welt-Event), Schatzsuche (Truhen), Angeln,
  Handwerk. Neue ObjectiveKinds escort/riddle/race/defend/treasure/
  explore, Engine meldet die Ereignisse, Marker/Questlog wie gehabt.
- **Biome:** Sandmeer mit gelegentlichem Sandsturm (~90 s alle ~7 Min.,
  sonst Hitze/Sonne), Kristall-Galaxy-Lila in der Frostmark, Moor-Grün,
  Glut in den Aschenlanden, Pollen im Grünwald – Sky/Nebel/Partikel
  weich getönt, keine neuen Lichter. Biome physisch nicht vergrößert
  (Map würde brechen), Atmosphäre statt Fläche.
- **Dungeons:** Läufer in Themenfarbe, mehr Fackeln/Kristalle (emissive,
  keine PointLights), Bossraum mit Runenring, Statuen mit Leuchtkugeln
  und Bannern.
- **Housing:** Möbel-Katalog mit Direktkauf, kleine Haus-Werkbank mit
  eigenen Rezepten nur im Haus (Trophäen/Deko/Festmahl), Trophäen mit
  Attribut-Boni (+3 Stärke/+2 Konstitution/+2 Fokus bis Trophäenlimit,
  in effectiveAttrs), Kamin ausruhen = Kamin-Buff 5–10 Min. nach
  Komfort (getrennt vom Mahlzeit-Buff, HUD-Anzeige 🔥), Einrichten
  platzieren/drehen/entfernen wie bisher, gespeichert im Charakter.
- **Killmeldung/Loot:** Meldungen dezent links mittig klein statt
  Bildschirmmitte; normale Beute nicht mehr sofort+Toast, sondern
  Boden-Drop mit kleinem durchsichtigem Lichtstrahl in Seltenheitsfarbe
  (grau/grün/blau/lila/gold), schwebendes Icon+Label, Aufsammeln per
  Nähe oder E, Sound+Effekt, Despawn 120 s, max. 40 Drops.
- Version v2.7 Stufe 27 (`sponsors.ts`, `package.json`).
- Sichtprüfung (Biome/Dungeons/Loot/Housing/FPS) durch Ronny offen –
  kein Headless-WebGL hier.

## 2026-12-14 – Stufe 28 (v2.8): Nameplate-Fade, Wasserfall, Dungeon-Decken (Ronny + Muse)

Basis-SHA `d7d2adb` (Stufe 27). Aus den Modulen gebaut, Cloud-Overlay
genau einmal, **keine Sprachausgabe** (pausiert, Browser-TTS aus).
Performance-Fixes bleiben in der Quelle (`engine.ts`), FPS-Stand 71
laut Ronnys Screenshot nicht angefasst.

- **Nameplates faden:** Ursache hartes An/Aus bei 52 m und kein
  Nah-Ausblenden (Schild bildfüllend bei Kamera-Nähe). Jetzt zentrales
  Register aller Namensschilder (`nameplateRegistry`, jedes Schild
  eigenes SpriteMaterial, Opacity pro Schild): Kamera <2,2 m aus,
  bis 5,5 m weich ein, ab 38 m langsam weg, ab 52 m aus (smoothstep,
  Update jeden 2. Frame, ein wiederverwendeter Vektor). Gilt für
  Spieler/NPCs/Gegner und statische Schilder (Angelstellen, Häuser,
  Loot-Labels); nie gezeigte Schilder bleiben aus. Quest-Marker
  (55–75 m), Sprechblasen (24–33 m) und Gegner-Lebensbalken
  (34–46 m) faden gleichartig mit.
- **Berg/Felsen im See + blaues Ding:** Ursache war der
  Stillsee-Wasserfall am Nordwestufer: dunkle `rockDark`-Brocken im
  Wasser plus Wasserfall-Plane (3,4×5,4 m) ohne Kanten-Fade als blaue
  Rechteck-Scheibe, dazu Quellbach- und Becken-Scheiben. Neu
  modelliert: heller Felsriegel an Land, schmaler Fall mit
  Shader-Kanten-Fade + Strömungsstreifen (neuer Wasser-`foamMode 5`),
  Gischt/Schaumring nur am Fuß, zwei kleine Insel-Felsen im Wasser,
  Quellbach/Becken-Scheiben entfernt. Dungeon-Wasserfälle nutzen
  denselben Modus; Dungeon-Pfützen/Moor-Pool bekommen radialen
  Rand-Fade (`foamMode 6`) statt harter Kreisscheibe.
- **Dungeon-Decken:** Haupthallen aller 6 Dungeons hatten keine Decke
  (blauer Himmel, Felsbögen ragten bis ~15,8 m, Stalaktiten hingen
  frei, Sonne schien wie draußen). Jetzt Stein-Decke (Unterseite
  9,5 m) mit Gewölbe-Rippen + Firstbalken in Themenfarbe, Gang zu
  den Seitenhallen gedeckt, Felsbögen unter die Decke gedrückt,
  Stalaktiten hängen an der Decke. Raids bekommen ebenfalls eine
  Decke (11,3 m). Kamera wird in Dungeon (≤8,6 m) / Raid (≤10,4 m)
  unter der Decke gehalten. Innen: Sonne auf 10 % gedimmt,
  SkyDome/Sterne/Sonne/Mond ausgeblendet – dunkle Höhlen-Stimmung,
  Fackeln/Kristalle wirken.
- Version v2.8 Stufe 28 (`sponsors.ts`, `package.json`).
- Sichtprüfung (Fade-Gefühl, Wasserfall, Dungeon-Stimmung/FPS) durch
  Ronny offen – kein Headless-WebGL hier.

## 2026-12-14 – Hotfix 28.1 (v2.8.1): Update-Button ohne App-Neustart (Ronny + Muse)

Basis-SHA `ebf628b` (Stufe 28). Ronnys Wunsch: Knopf, um eine neue
Version direkt zu starten, statt die Desktop-App laufend neu zu
starten. Umsetzung im Cloud-Overlay (`tools/cloud-overlay.js`, damit
er bei jeder Stufe automatisch mitkommt), keine Sprachausgabe.

- **🔄-Update-Button** unten rechts über dem Cloud-Button (Marker
  `__auralisUpdate`). Klick prüft die Live-`index.html` auf GitHub
  Pages per HEAD (`cache: no-store`), vergleicht Größe/Last-Modified
  mit dem Stand beim Laden der Seite und zusätzlich die
  Versionsnummer im Spiel mit der Live-Version (fängt auch eine alte
  gecachte Seite ab).
- **Neue Version da:** Bestätigung → ausstehende Cloud-Uploads werden
  geflusht (`__auralisCloud.flush`), Spielstand liegt persistent im
  localStorage → Browser lädt mit Cache-Buster neu; PC-App lädt über
  den neuen Launcher-Endpoint die Datei lokal herunter und lädt dann
  neu. **Kein App-Neustart nötig.**
- **Alle 5 Minuten** dezenter Check im Hintergrund: nur roter Punkt
  am Button, kein Popup. Keine neue Version → kurzer Hinweis
  „Du hast schon die neueste Version“.
- **Launcher v4** (`pc-v4`): lokaler Server mit
  `POST /__auralis/update` (Update-Check + Download wie beim Start,
  serialisiert per Mutex, alte Version bleibt bei Fehlern) und
  `GET /__auralis/version`. Ehrlich: Mit Launcher ≤v3 geht der
  Button noch nicht – er sagt dann, dass die App einmal neu
  gestartet werden muss (dabei kommt v4 per Selbst-Update).
- Cloud-Panel/PC-Download-Button eine Stufe höher gerückt, damit
  nichts überlappt. Version v2.8.1 (`sponsors.ts`, `package.json`).

## 2026-12-15 – Hotfix 28.2 (v2.8.2): Performance + Diagnose (Ronny + Muse)

Basis-SHA `6f60cd2` (Hotfix 28.1). Ronny maß 20–30 FPS in Welt/Dorf,
71 FPS im Dungeon. **Keine Spiel-/Gameplay-Änderung**, nur Performance
und Diagnose. Aus den Modulen gebaut, Cloud-Overlay genau einmal,
**keine Sprachausgabe** (pausiert, Browser-TTS aus), Update-Button bleibt.

Audit (Code-Metriken, Welt vs. Dungeon): 723 `new THREE.Mesh`-Stellen,
nur 28 InstancedMesh-Stellen; Gelände 312×312 Segmente (~195k Dreiecke),
Wasser-Ebene 1900×1900 transparent über der ganzen Map; 14 Pool-
PointLights in jedem Standard-Shader; Schatten 1536/2048 px, Radius
60/72 m, jeder 2. Frame; Auto-Qualität konnte nur die Auflösung senken
(CPU-/Draw-Call-Grenze blieb); Minimap 420×420 + Welt-Arrays alle
200 ms; Dungeon hat Nebel-Far 78 m, keinen Himmel und die Welt ist
300 m+ weg (statisch gecullt) – deshalb dort 71 FPS.

- **Instanz-Chunking:** Weltweite InstancedMeshes (Bäume, Gras, Fässer,
  Laternen …) werden beim Start in 110-m-Zellen gesplittet (gleiche
  Geometrie/Material/Farben/Schatten), ferne Zellen cullt Kamera-/
  Schatten-Frustum. Vorher: Bounding-Sphere = ganze Map, nie gecullt.
- **Wasser-Shader:** Verwerf-Prüfung (über Land?) läuft jetzt vor dem
  teuren fbm-Wellenrauschen statt danach – im Dorf war fast der ganze
  Bildschirm Wasser-Fragmentarbeit unter dem Gelände. Bild identisch.
- **Pixel-Budget** je Qualität (1,2/2,1/3,2/4,2 MP) zusätzlich zum
  PixelRatio-Deckel – schützt auf 1440p/4K und bei Windows-Skalierung.
- **Auto-Qualität-Stufen:** 0,5-s-Fenster, Auflösungs-Boden 0,4; reicht
  das nicht, Stufe 1–3 (Schatten-Map/Radius halbiert, Pool-Lichter
  14→11→8→5, Deko-Vegetation aus, Sichtweite ×0,75/×0,6, Stufe 3
  Schatten aus), Erholung langsam umgekehrt. Nur bei Auto-Qualität an.
- **Pool-Lichter** je Qualität (niedrig 6, mittel 10, sonst 14);
  inaktive Slots unsichtbar = nicht im Shader.
- **Statisches Culling** per echter Bounding-Box (vorher nur direkte
  Kind-Meshes, benannte Objekte übersprungen), mit Hysterese;
  Schiffe/Vögel/Animiertes ausgenommen, absichtlich Verstecktes bleibt aus.
- **Instanzen/Vorschau:** Gelände, Wasser, Vegetation, Wolken aus
  (Dungeon/Raid/Haus/Gildenhalle liegen bei x=1500, Welt unsichtbar).
- **Schatten-Takt** FPS-abhängig (2.–6. Frame), Sonne auf 2-m-Raster;
  Licht-Rescan alle 2 s; Nameplate-Markierung gedrosselt; updateSky
  ohne Allokationen/Traversen pro Frame; Minimap 336×336 und
  `getMapData(radius)` nur Umgebung.
- **F9-Diagnose:** FPS/Frame-ms, CPU-Update- vs. Render-ms, GPU-
  Renderer-String (`WEBGL_debug_renderer_info`) mit Software-Warnung
  (SwiftShader/llvmpipe), Draw Calls/Dreiecke (`renderer.info`),
  PixelRatio/Canvas, Qualitäts-/Auto-Stufe, Sichtweite/Schatten,
  Pool-Lichter, Objekte/Chunks, Zone/Position.
- **Debug-Log** (`quellcode/src/game/debuglog.ts`): Zeitstempel +
  Kategorie; JS-Fehler, unhandledrejection, WebGL-Kontextverlust,
  GPU einmalig, FPS Ø/min + Calls/Dreiecke alle 10 s, lange Frames
  >50 ms mit Position/Biom/Objektzahl, Qualitäts-/Lade-Ereignisse,
  Cloud-Fehler über console.error-Hook. In der PC-App (nur
  127.0.0.1/localhost) gebündelt an `POST /__auralis/log` (alle 5 s
  oder 50 Zeilen; alter Launcher ohne Endpoint → nach 3 Fehlversuchen
  nur noch Download). Im Browser wird nichts gesendet; F9 hat einen
  Download-Button (`auralis-debug.log`). Keine Passwörter/Spielerdaten,
  Loggen kann das Spiel nie crashen (alles try/catch).
- Version v2.8.2 (`sponsors.ts`, `package.json`, READMEs).
- Ehrlich: keine FPS-Zusage ohne Ronnys PC – F9 + Debug-Log zeigen
  beim nächsten Test, ob CPU (Update-ms/Draw Calls) oder GPU
  (Frame-ms bei kleiner Update-ms) die Grenze ist.

## 2026-12-15 – Hotfix 28.3 (v2.8.3): Debug-Log-Fix + Launcher v6 (Ronny + Muse)

Basis-SHA `22d7b7e` (Hotfix 28.2). Ronnys erstes `auralis-debug.log`
enthielt nur Launcher-Zeilen, keine einzige Spiel-Zeile. Diagnose:
Download 3,8 MB statt 3.948.683 Bytes – GitHub Pages hatte die neue
`index.html` noch nicht ausgeliefert, es lief noch v2.8.1 ohne
Debug-Log-Modul. Codepfad war vorhanden, aber unsichtbar. Fixes,
keine Gameplay-Änderung, Cloud-Overlay genau einmal, keine Stimme:

- **Versions-Heartbeat sofort:** START (mit Spielversion + Origin),
  GPU, FEHLER, WEBGL, CLOUD gehen sofort per POST an den Launcher,
  nicht erst nach 5 s Bündelung (`debuglog.ts`, `main.tsx`).
- **Retry statt dauerhaft aus:** Fetch-Fehler reiht den Batch wieder
  ein, Backoff 2/5/10/20/30 s, Deckel 1000 Zeilen. Vorher war nach
  3 Fehlversuchen Schluss.
- **sendBeacon** bei `visibilitychange` (hidden), `pagehide` und
  `beforeunload` – Alt+F4 verliert keine Zeilen mehr.
- **Parser-Bug (Hauptursache neben Pages):** Spiel-Zeilen beginnen
  mit `[Zeitstempel] [KATEGORIE]` und wurden vom Launcher als
  JSON-Array geparst → HTTP 400, keine Zeile kam durch. Jetzt:
  JSON nur bei JSON-Content-Type/eindeutigem JSON-Anfang, sonst Text.
- **Launcher v6** (`launcherVersion=6`, Release `pc-v6`): loggt
  jeden POST-Empfang (Zeilen/Bytes/geschrieben), fehlerhafte POSTs
  (Methode, nicht-localhost, zu groß, keine Zeilen), unbekannte
  Pfade (404) und den Spiel-Download mit exakter Bytezahl +
  erkannter Spielversion (`detectGameVersion`) + ETag/Last-Modified.
- Version v2.8.3 (`sponsors.ts`, `package.json`, READMEs).


## 2026-12-15 – Stufe 29 Performance-Architektur (Ronny + Muse)

- Log-Befund (RTX 3060, D3D11, Ultra): 5.000–10.500 Draw Calls,
  1,5–2,3 Mio. Dreiecke, renderMs 45–55 bei updateMs ~3, 24.207
  Szenenobjekte, AutoStufe blieb 0 trotz 18 FPS, /actions-404-Spam.
- Statisches Batching: opake statische Meshes je 55-m-Chunk +
  Material + Schatten-Flags zu einer Geometrie gemerged
  (`mergeStaticMeshes` in engine.ts, Welt-Transform/UV/Normalen/
  Vertexfarben erhalten). Dynamisches (NPCs, Gegner, Sammelknoten/
  fallende Bäume, Schiffe, Begleiter, animierte Objekte, betretbare
  Dächer, Truhendeckel, Haus-Tür, Gilden-Deko) bleibt einzeln.
  Kollision unverändert (separate Daten).
- Pool-Lichter: Ultra max. 8 (vorher 14), Hoch 10, Mittel 8,
  Niedrig 5; Schatten-Radius Ultra 60 m. Auto-Qualität komplett
  entfernt (Ronny: Bild unscharf, keine Verbesserung) inkl.
  Pixel-Budget – Schärfe immer voll, Performance nur Architektur.
- api.ts: lokale Version (Launcher/Pages) pollt keine Server-Actions
  mehr. PERF-Log zeigt Gemerged-Meshes/Chunks.
- Keine Sprachausgabe (pausiert), Cloud-Overlay einmal.

## 2026-12-15 – Stufe 30 Große Welt (Ronny + Muse)

- Ronny: Welt allgemein vergrößern, nicht alles so nahe beieinander,
  keine 0815-Lösung. Faktor 1,7 linear: Terrain 780 m → 1326 m,
  Fläche ~2,9x. Orte, Biome, Häuser und Objekte rücken auseinander,
  ihre Größen bleiben gleich; dazwischen entsteht Wildnis.
- Architektur statt Literal-Umbau: Alle build-Funktionen und
  Daten-Literale bleiben in alten Koordinaten. Am Ende von
  `buildWorld()` skaliert `scaleWorldPositions()` (engine.ts) die
  fertige Szene (Gruppen/Objekte per Position, InstancedMesh per
  Instanz-Position, Welt-Geometrie wie Flussbett/Zäune per Vertex,
  kleine Blöcke per Schwerpunkt) plus Kollisionen, Böden,
  Gebäude-Grundrisse, Interaktionen, Sammelknoten, Wildleben,
  Vögel und Fischschwärme. Straßen/Plätze/Vorplätze werden direkt
  in neuen Koordinaten gebaut (länger, gleiche Breite, folgen dem
  neuen Gelände). Terrain-Mesh 1326 m, 468 Segmente (~2,8 m
  Vertex-Abstand wie vorher), Wasser-Ebene + Höhenkarte mit
  skaliert, Fluss/Seen/Meer wachsen mit, Brücke über den breiteren
  Silberfluss verlängert.
- Datensätze (state.ts: Rennen inkl. Zielzeiten, Angelplätze,
  Häuser, Stationen, Regionen, Grundstücke, Story-/Nebenquests,
  Schätze inkl. Hinweise, Aussichtspunkte, Sternensteine) und
  Engine-Exporte (POIS, Schreine, Lava, Fluss, Safe-Zones inkl.
  Radius, Dungeon-/Raid-Eingänge, Weltbosse) werden zentral
  skaliert exportiert; `*_RAW` bleibt Bau-Koordinate. NPC-/Gegner-
  Spawns, Patrouillen, simulierte Spieler, PvP/Arena/Außenposten/
  Krieg/Belagerung, Welt-Events inkl. Eskorten-Routen + Zeit,
  Teleports, Spieler-Grenzen, Minimap und Weltkarte (1156 x 1122 m)
  auf neue Koordinaten umgestellt. Instanz-Schwelle x > 340 → 900
  (neue Welt reicht bis ~570; Dungeons/Raids/Haus/Gildenhalle/
  Vorschau bei x~1500 bleiben unskaliert).
- Spielstände: Save-Version 2. `normalizeState` migriert v1-
  Positionen x1,7 (nur offene Welt; Instanz-/Bühnenpositionen
  werden wie bisher auf den Spawn zurückgesetzt). IDs für Häuser/
  Grundstücke/Schreine/Schätze bleiben gültig.
- Biome (Ronny-Zusatz): Boden-Blend der Terrain-Färbung und
  Deko-/Gegner-Verteilung je Biom bleiben erhalten und wachsen
  mit; Scatter-Dichte ~1,6x erhöht (instanziiert), damit die
  größere Wildnis nicht leer wirkt. Licht/Nebel/Partikel wechseln
  nicht mehr hart an der Zonengrenze, sondern blenden über
  `biomeWeights()` mit ~65 m Übergangsstreifen weich über.
- Quest-Meldungen (Ronny-Zusatz): Belohnungs-/Quest-Abschluss-
  Fenster unten Mitte entfernt; kleine Meldung links mittig über
  den Toasts, verschwindet nach 5 s. Toasts ebenfalls 5 s.
- Performance: Sichtweite/Batching-Chunks (55 m)/Instanz-Chunking
  (110 m)/Culling unverändert, Auto-Qualität bleibt draußen,
  Schärfe immer voll. Keine Sprachausgabe (pausiert, erst zum
  Schluss), Cloud-Overlay einmal.

## 2026-12-15 – Stufe 31 WebGPU (Ronny + Muse)

- Ronny: WebGPU wie beim NFSU2-Browser-Remake, keine 0815-Lösung,
  Auto-Qualität bleibt draußen, Schärfe immer voll. Renderer ist
  jetzt der `WebGPURenderer` aus three 0.180 (`three/webgpu`):
  Standard ist das WebGPU-Backend, wenn verfügbar; sonst bzw. bei
  Adapter/Device-Fehler automatischer Fallback aufs WebGL2-Backend
  desselben Renderers (gleiche Materialien/Shader). Einstellung
  „Renderer: Automatisch/WebGPU/WebGL“ unter Grafik (wirksam beim
  nächsten Start, Wahl geräteweit in localStorage
  `auralis-renderer-v1` gespiegelt, weil die Engine im Menü mit
  Vorschau-Charakter startet). Log (`auralis-debug.log`) und F9
  zeigen Einstellung, echtes Backend und GPU/Adapter; FPS- und
  LANGER-FRAME-Zeilen enthalten `renderer=WebGPU|WebGL`.
- Kompatibilität (three 0.180 geprüft): Klassische Materialien
  (Standard/Physical/Basic/Sprite/Points/Line), InstancedMesh,
  Schatten (PCF/PCFSoft), Fog, flatShading, polygonOffset werden
  von der StandardNodeLibrary auf Node-Materialien abgebildet und
  laufen auf beiden Backends. Eigene GLSL-`ShaderMaterial` und
  `onBeforeCompile` laufen unter WebGPU NICHT (Fehler + leeres
  Material bzw. still ignoriert) – deshalb portiert:
  Wasser (alle foamModes, Höhenkarte, Schaum/Fresnel/Specular),
  Himmelskuppel und Terrain-Ufer-Blend (aShore) auf TSL/
  NodeMaterial, Formel 1:1. Kein Postprocessing vorhanden.
  Schatten-Taktung jetzt pro Licht (`sun.shadow.autoUpdate/
  needsUpdate`), weil der Node-Renderer kein
  `renderer.shadowMap.autoUpdate` kennt. Draw Calls im Log/F9 aus
  `info.render.drawCalls`. Build-Alias in `quellcode/build.mjs`:
  `three` → `three.webgpu.js`, damit nicht beide Renderer im
  Bundle landen (Live-Datei ~4,21 MB statt 3,95 MB).
- Zwei bewusste Korrekturen im Wasser-Port: (1) Zweig-Reihenfolge
  – `uFoamMode > 3.5` stand vor Modus 5 (Wasserfall) und 6
  (Pfütze), beide waren toter Code und liefen als Modus 4; jetzt
  greifen sie wie in Stufe 28 vorgesehen (Optik-Änderung gewollt,
  Sichtprüfung offen). (2) `center`/`radius` (Modus 1) werden mit
  WORLD_SCALE multipliziert – seit Stufe 30 wurden Oase/Moor-Teich
  durch unskalierte Uniforms komplett verworfen.
- Optik-Risiko ehrlich: Himmel/Wasser liefen als ShaderMaterial
  an Tone-Mapping/sRGB vorbei; als Node-Materialien laufen sie
  jetzt durch ACES + sRGB wie der Rest der Szene
  (`toneMapped=false` wird vom WebGPURenderer ignoriert). Farben
  können dadurch etwas anders wirken (mutmaßlich stimmiger zum
  Fog). Sichtprüfung durch Ronny nötig: Wasser/Himmel/Terrain,
  Schatten, Nameplates, Dungeon-Dunkelheit, FPS.
- Keine Sprachausgabe (pausiert), Cloud-Overlay einmal,
  Auto-Qualität bleibt entfernt.

## 2026-12-15 – Stufe 32 Welt-Optik & Dörfer (Ronny + Muse)

- Ronny-Kritik Stufe 30: Texturen vernachlässigt (vor allem Boden),
  Dörfer brauchen Burgmauer/Palisaden, kreativer (Piratendörfer
  etc.), Deko teilweise auseinandergerissen. Ursache: Bauen in
  RAW-Koordinaten + Positionen x1,7 streckte alles, was Abstände
  trägt (Palisadenpfähle 6,7 m Lücken, Mauerecken offen, Zäune/
  Cluster/Blumenring/Acker zerrissen, Gras-Kachel 7,8 m).
- Boden: Terrain-Shader mit Weltkoordinaten-UVs und festen
  Kachelgrößen (Gras 4,6 m + zweite Probe gegen Raster, Erde
  3,2 m, Sand 2,6 m, Fels 3,4 m an Steilhängen), neues
  `aGround`-Attribut für Biom-Boden-Texturen (Wüste Sand, Schnee,
  Asche, Moor statt Gras in Biomfarbe), weiche Übergänge.
  Anisotropie-Default 16. Plätze + Erdwege für alle Orte, die
  bisher nur Vertexfarben hatten (Salzhafen, Sturmhafen, Yumara,
  Rebenhain, Blattheim, Aschenwacht, Sturmblick, Frost-/Oasen-/
  Moor-/Berg-/Fischer-/Walddorf) inkl. Wege zwischen den Orten.
- Mauern NEU in `buildStage32()` NACH `scaleWorldPositions()`
  (echte Koordinaten, RAW-Angaben intern mit W() übersetzt):
  Grauwacht + Salzhafen Stein-Burgmauer mit Zinnen, Wachtürmen
  und Toren an den Straßen (Nord/Ost/West/Süd bzw. landseitig),
  Yumara Sandstein-Tempelmauer, Oasendorf Sandstein, Windweiler
  niedrige Steinmauer; Palisaden (0,58 m Pfahlabstand,
  instanziiert, Querbalken, Kollision) für Grünau, Rebenhain,
  Sturmblick, Aschenwacht (beide vorher OHNE Kollision),
  Sturmhafen (Pirat, Totenkopf-Torflagge), Blattheim,
  Frostlager, Moordorf, Fischerhafen/Waldhütten (Bogen).
  Tore lassen Straßen frei, kein Segment im Wasser/in Häusern.
  Alte lückenhafte Palisaden entfernt. Handwerksviertel- und
  Festungsmauern in echter Länge gebaut (Ecken geschlossen,
  Zinnen, UV in Metern, Geometrie-Klon wegen Box-Cache).
- Kreative Orts-Deko als zusammenhängende Gruppen: Sturmhafen
  Kanonen/Rumfässer/Totenkopf-Flaggen, Salzhafen + Fischerhafen
  Fisch-Trockenracks/Netze, Oasendorf Zelte/Teppiche,
  Frostlager Holzstapel/Zelt, Moordorf Bohlenwege, Windweiler/
  Waldhütten Holzstapel, Rebenhain Weinfässer, Grünau Ernte.
- Deko-Audit: Zäune/Blumenring/Brunnen/Acker+Weizen in Gruppen
  bzw. echten Koordinaten; `buildDecorPack()` läuft jetzt nach
  der Skalierung (Cluster/Kistenstapel bleiben zusammen, keine
  schwebenden Kisten mehr).
- Keine Sprachausgabe (pausiert), Cloud-Overlay einmal,
  Auto-Qualität bleibt draußen, WebGPU/Fallback unverändert.
  Sichtprüfung offen: Mauern/Tore an Straßen, NPC-Wege durch
  Tore, Boden-Texturen/Biom-Übergänge, FPS in Grauwacht.

## 2026-12-15 – Stufe 33 Welt-Editor im Spiel (Ronny + Muse)

- Ronny wollte den Editor IM Spiel statt externer Datei: ESC drücken,
  oben „🛠️ Editor“ wählen, freie Kamera ohne Charakter, Objekte mit
  der Maus schieben, Speichern drücken, Exportdatei an Muse schicken,
  Muse setzt in die Spielwelt um und veröffentlicht.
- Engine (`engine.ts`): Editor-Modus mit Flugkamera (WASD relativ zur
  Blickrichtung, C hoch, Strg runter, Shift schnell, rechte Maustaste
  gedrückt umsehen, Mausrad = Tempo). Spielfigur/Reittier/Begleiter
  und HUD ausgeblendet, Spielwelt eingefroren (kein Kampf, keine
  NPC-Wanderung, kein Einfluss auf Spielstand/Cloud).
- Editierbare Objekte registriert mit ID/Typ/Name: alle Häuser aus
  `house()` (Meshes je Material lokal gemergt, damit sie trotz
  Stufe-29-Chunk-Batching einzeln greifbar bleiben, ohne tausende
  Draw Calls zurückzubringen; registrierte Objekte sind vom Chunk-
  Batching ausgenommen), Schreine, Schmiede + Crafting-Stationen,
  plus beim Editor-Start NPCs, Gegner und Sammelknoten (Bäume/Erz/
  Kräuter) mit Home-Position als Original.
- Bedienung: linke Maustaste gedrückt halten + ziehen = Objekt folgt
  der Maus auf dem Boden (Terrainhöhe), loslassen = ablegen. Gelber
  Auswahlring + Name in der Editor-Leiste. R drehen (Shift = zurück),
  +/− Größe, Entf löschen, Strg+Z Rückgängig. Distanz-Culling- und
  Licht-Pool-Zentrum folgen im Editor der Kamera; gelöschte Objekte
  werden vom Culling nicht wieder eingeblendet.
- Export: „💾 Speichern / Export“ lädt `auralis-welt-export.json`
  herunter (gleiches Format wie externer Editor: aenderungen mit
  id/typ/name/aktion/alt/neu x/z/rot/scale + alleObjekte, echte
  Weltkoordinaten x1,7) und sichert zusätzlich in localStorage.
  Einbau in die Quelle macht Muse nach Ronnys Datei.
- Grenzen ehrlich: Mauern/Palisaden (Stufe 32, Segment-/Instanz-Bau),
  prozedurale Deko (Fässer/Kisten/Pilze/Laternen instanziiert),
  Bäume der Vegetation und Wege sind nicht einzeln editierbar.
  Kollision/Interaktionspunkte ziehen erst beim Einbau durch Muse
  mit um, im Editor bewegt sich nur das sichtbare Objekt.
- Keine Sprachausgabe (pausiert), Cloud-Overlay einmal,
  Auto-Qualität bleibt entfernt, WebGPU erhalten.

## 2026-12-15 – Stufe 34 Voll-Editor (Ronny + Muse)

Basis: Stufe 33 (Head `800d33e`). Ronny wollte einen vollwertigen
Editor für die komplette Welt – jetzt ist alles drin, was Stufe 33
noch als Grenze nannte (Mauern/Palisaden, prozedurale Deko,
Vegetations-Bäume, Wege, Terrain).

### Terrain-Pinsel
- Werkzeug „Terrain“ (Taste 5), Modi Heben/Senken/Glätten/
  Abflachen (auf Höhe des ersten Klicks)/Berg/Tal, Pinselgröße
  3–90 m, Stärke 0,2–8, gelber Ring am Mauspunkt, Malen mit
  gedrückter linker Maustaste, live im Mesh + Physik-Grid.
- Technik: Delta-Grid 468×468 (Zellweite ~2,83 m) über der
  Terrain-Formel; ohne Pinselstrich existiert kein Grid
  (Normalspiel-Kosten wie vorher). Objekte im Pinselgebiet werden
  am Strich-Ende neu aufs Gelände gesetzt, Wege neu gebaut.
- Export: `terrain.deltas` (x/z/delta je geänderter Zelle).

### Alle Objekte editierbar
- Mauern/Palisaden/Tore/Wachtürme (Stufe 32) einzeln; Palisaden-
  Pfähle sind Instanzen und bewegen sich mit ihrem Segment.
- Wege als Polylinien: ganz schieben/drehen/skalieren, Wegpunkte
  (gelbe Kugeln) ziehen, hinzufügen/löschen, Breite per Regler,
  löschen, duplizieren, neu setzen (Palette Weg, Punkte klicken,
  „Weg fertig“/Enter). Rebuild folgt dem Gelände inkl. Terrain-
  Deltas, Schulter/Bordsteine/Endscheiben wie bisher.
- Prozedurale Instanzen einzeln: Deko-Bäume (Stamm+Äste+Blattwerk
  gemeinsam), Felsen, Fässer/Kisten/Pilze/Laternen/Büsche, Gras,
  Blumen, Schilf, Ufersteine, Ruinenschutt. Editieren über
  Instanz-Matrizen mit stabilen IDs (`inst:<gruppe>:<index>`),
  die das Perf-Chunking überleben; Export nennt Gruppe/Index/Teile.
- Außerdem: Spielerhaus, große Gebäude (Rathaus/Gasthaus/…),
  Dungeon-/Raid-Eingänge, Angelstellen, Schatztruhen,
  Grundstücke, Aussichtspunkte, Sternensteine, Plätze, Stege,
  Fackeln, Banner, Wegweiser, Zäune, Karren, Orts-Deko
  (Fässer/Kisten/Kanonen/Zelte/Holzstapel/Bohlenwege …) und per
  Auto-Registrierung alle übrigen greifbaren Top-Level-Objekte.
- Orte (33 POIs), Regionen (11) und SafeZones (12) als nur im
  Editor sichtbare Marker; Radius über Skalierung/Regler
  (SafeZone-Radius = echter Zonenradius, Region 55 m Startwert,
  Ort 10 m), Export mit `radius`.

### Palette, Werkzeuge, UI
- Palette neu setzen: Haus/Baum/Felsen/Mauer/Palisade/Tor/Weg/
  NPC/Gegner/Station/Schrein/Deko/Berg/Teich (einfache Meshes,
  Teich senkt zusätzlich das Terrain in eine Mulde).
- Werkzeuge Auswahl/Schieben/Drehen/Größe/Terrain/Setzen
  (Tasten 1–6), Mehrfachauswahl per Shift+Klick und Rahmen,
  Undo/Redo für Objekte/Wege/Terrain/Erstellen/Löschen
  (Strg+Z, Strg+Shift+Z/Strg+Y), Duplizieren (Strg+D), Snap-
  Raster (0,5/1/2/5 m, Drehung 15°), Pfeiltasten fein schieben,
  Bild↑/↓ Höhe, F anspringen, Esc bricht Weg-Entwurf/Rahmen ab.
- UI: links Werkzeuge/Pinsel/Palette/Auswahl-Details mit
  Zahlenfeldern (x/z/Drehung/Größe, Radius-/Wegbreiten-Regler),
  oben Export/Import/Undo/Redo/Verlassen, rechts Objektliste mit
  Suche, Typ-Filter und Ansprung (nächste zuerst, max. 120 Zeilen).
  Hilfe komplett Deutsch.

### Export v2 + Import
- `auralis-welt-export.json`, Format v2, Quelle
  `spiel-editor-stufe34`: `aenderungen` (neu/geaendert/geloescht
  mit alt/neu x/z/rot/scale/yOffset/radius, Instanz-Info),
  `alleObjekte`, `terrain` (Deltas), `wege` (Punkte/Breite/
  gepflastert/geloescht/neu), `neueObjekte` (Palette-Typ).
  Zusätzlich localStorage `auralis-welt-export-v2`.
- Import oben links (📂): liest v1 und v2, wendet Objekte/Wege/
  Terrain/Neu-Objekte an, meldet unbekannte IDs, ist per Undo
  rücknehmbar.

### Performance (Normalspiel unverändert)
- Convertible Objekte (Mauern/Wege/Deko/…) werden im Normalspiel
  weiter statisch gebatcht; die Chunk-Quellen werden aufgezeichnet
  und erst beim Editor-Start herausgelöst („Überführung“). Wer im
  Editor nichts an diesen Objekten ändert, bekommt beim Verlassen
  das ursprüngliche Batching zurück. Nach Änderungen bleiben die
  Objekte einzeln (sichtbar im Spiel, Export an Muse zum Einbau).
- Instanz-Chunking bleibt; nur Palisaden-Pfähle werden nicht
  gechunkt (ein Mesh je Ring, damit Segment-Zuordnung stabil ist).
- Terrain-Delta-Grid erst nach erstem Pinselstrich; Höhen-
  abfrage ohne Grid unverändert.

### Ehrliche Grenzen
- Kollision/Interaktion (Haus-Türen, NPC-Heimat über Export hinaus,
  Angel-/Schatz-Logik, SafeZone-Wirkung, Regions-Erkennung) zieht
  erst beim Einbau des Exports durch Muse mit um – im Editor
  bewegt sich das sichtbare Objekt bzw. der Marker.
- Terrain-Pinsel ändert Mesh/Physik/Höhenabfrage live, aber nicht
  die höhenbasierte Boden-Textur-Mischung und nicht den Wasserstand;
  große Berge/Täler können Textur-Übergänge sichtbar verschieben.
- Neue Palette-Objekte sind einfache Platzhalter-Meshes; beim
  Einbau werden sie durch echte Spiel-Objekte ersetzt.
- Gras/Blumen/Schilf sind einzeln editierbar, beim Anklicken aber
  absichtlich benachteiligt, damit sie keine Häuser blockieren –
  am besten über die Objektliste anspringen.
- Regionen haben in den Daten nur ein Zentrum; der Editor-Radius
  (55 m) ist ein Arbeitswert für den Einbau.
- Keine Sprachausgabe (pausiert), Cloud-Overlay einmal,
  Auto-Qualität bleibt entfernt, Schärfe immer voll, WebGPU bleibt.

## 2026-12-15 – Stufe 35 Editor direkt veröffentlichen (Ronny + Muse)

Basis: Stufe 34 (Head `1664f2d`). Ronny wollte: Editor fertig,
Speichern drücken, Exportdatei zur Sicherheit UND direkt ins GitHub
hochgeladen, komplett gleich für alle sichtbar.

- **Override-System:** Beim Spielstart lädt das Spiel
  `welt-overrides.json` von gleicher Origin (GitHub Pages Root,
  Cache-Busting; im PC-Launcher Fallback auf die Pages-URL) und
  wendet Terrain-Deltas, Objekt-Änderungen/neue/gelöschte Objekte
  und Wege auf die gebaute Welt an – für alle Spieler sichtbar.
  Datei fehlt/leer/Fehler: Originalwelt, kein Crash. Collider
  geänderter Objekte ziehen mit (Heuristik über Nähe zum alten
  Standort), SafeZones/Orte/Regionen/Angelstellen/Sammelknoten
  übernehmen neue Positionen in die Spiellogik. Originale werden
  vor dem Anwenden erfasst, Exporte bleiben kumulativ.
- **„🚀 Speichern & Veröffentlichen“** im Editor: lädt zuerst die
  Backup-Datei `auralis-welt-export.json` herunter, lädt dann die
  schlanke `welt-overrides.json` (ohne alleObjekte-Liste) per
  GitHub Contents-API (PUT, SHA falls vorhanden, Commit mit Datum)
  nach `GeForce008/RoV` main. „💾 Nur Export“ bleibt.
- **Sicherheit:** Kein Token im Code/Repo/Export. Ronny erstellt
  einmalig einen fein abgestuften Token (github.com/settings/tokens,
  nur GeForce008/RoV, Contents Read and write) und fügt ihn im
  Editor ein; gespeichert nur in localStorage dieses Geräts,
  Passwort-Feld, „Token vergessen“-Button, klare Fehlermeldungen
  (ungültig/keine Rechte/offline/Konflikt).
- `welt-overrides.json` liegt initial leer im Repo-Root.
  **Regel für beide KIs: Diese Datei ist Ronnys Editor-Stand –
  nicht löschen/überschreiben ohne Grund.** Einbau in die Quelle
  ist optional; Overrides wirken auch ohne Einbau.
- Grenzen ehrlich: Neue Palette-Objekte erscheinen als die
  Platzhalter-Meshes aus dem Editor; Tür-/Quest-Interaktionspunkte
  einzelner verschobener Gebäude ziehen nur über die Collider-
  Heuristik mit. Nach Veröffentlichung GitHub Pages kurz warten,
  dann Update-Button/Neustart.


## 2026-12-15 – Stufe 36 WebGPU raus, WebGL + Freeze-Fix (Ronny + Muse)

Basis: Stufe 35 (Head `d3c123b`). Ronny: Gegner getötet, Loot
eingesammelt, 3D-Bild eingefroren, UI lief weiter. Log: WebGPU
aktiv (RTX 3060), calls=0/dreiecke=0, FPS Stadt 24–33, ältere
Session massenhaft „Invalid value used as weak map key“.

- **WebGPU komplett raus:** Renderer immer WebGL-Backend
  (`forceWebGL`), UI-Option Automatisch/WebGPU/WebGL entfernt
  (fest WebGL), gespeicherte Einstellung auto/webgpu und
  localStorage werden auf webgl migriert. TSL/Node-Materialien
  (Wasser/Himmel/Terrain) laufen auf dem WebGL-Backend weiter.
  Log/F9 zeigt WebGL + GPU-Name.
- **Echte Zähler:** Draw Calls/Dreiecke werden direkt nach dem
  Rendern erfasst (vorher las das Log nach dem Reset = 0).
- **Freeze-Schutz:** Update/Perf/Render getrennt abgesichert,
  Fehler mit Stack ins Debug-Log (gedrosselt), Loop läuft weiter.
  Bei wiederholtem Render-Fehler werden Objekte ohne gültiges
  Material/Geometrie (Weak-Map-Key-Ursache) ausgeblendet und
  Loot-Drops entfernt, statt dass das Bild stehen bleibt.
- Editor bleibt, Cloud einmal, keine Voice, keine Auto-Qualität.

## Editor v1.9.1 / Spiel v5.0.2
- Dungeons im Editor per 🏰-Knöpfen anspringen/bearbeiten.
- Haus-Teleport auf echte Hausposition (Westtor korrigiert).
- Hauslager nur im Haus sichtbar.

## QC70 v3 (Testkopie, NICHT live, Basis ba5cbe9)
- Echte Phantom-Kollisionen aus Daten entfernt statt Anzeige versteckt:
  70 Override-Collider gelöscht (gelöschte Mauern Handwerk, unsichtbare
  Zaunreihe östlich Grauwacht, Riesen-Phantom 27,6×19,3 m bei -128/40,
  Duplikate), 868 falsche Besitzer gelöst (echte Wände bleiben an Position),
  1144 Objekt-Löschungen + 701 Collider-Grabsteine erhalten.
- Runtime-Purge qc70v3PurgeColliders: Duplikate, gelöschte Besitzer,
  versetzte Deko, Riesen, niedrige Krümel, dünne Pfosten auf Wegen raus;
  Instanz/Dungeon-Collider unverändert.
- Spieler-Radius 0,42→0,38 (beritten 0,72→0,62), Cluster keine
  5,5-m-Wand mehr, Baum-Scatter Stamm-Maß statt Pauschalradius.
- Bot Grauwacht Straßennetz + Screenshot-Punkte 14/107, 124/128,
  135/108, 53/97: 0 Festhängen (test-qc70).
