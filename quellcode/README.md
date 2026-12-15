# Auralis – Quellcode als Module

**Auralis v4.3 – Stufe 43 (Sprachausgabe im Spiel)** · **Welt-Editor Editor v1.3** (eigene Version, Bauplan-Katalog) · Open-World-MMORPG im Browser (WebGL, TypeScript) ·
Produktion von Boses

Ab jetzt liegt der vollständige Quellcode als einzelne Module im Repo –
nicht nur das gebündelte `stufe-<N>.html` / die Live-`index.html`.
Beide KIs (Ronnys und deinemama677s) arbeiten ab hier an diesen Modulen
und bauen die Einzeldatei daraus neu, statt ein Bundle zu patchen.

> **Vor jeder Arbeit:** `KI-ANLEITUNG.md` und `HOTFIXES.md` im Repo-Root lesen,
> aktuellen `main`-Stand holen, Basis-SHA notieren und unmittelbar vor dem
> Upload erneut prüfen (Schutzregel gegen gegenseitiges Überschreiben).
> Die Live-`index.html` im Root wird **niemals blind überschrieben**.

## Aufbau

```text
quellcode/
├── index.html              Build-Vorlage (Platzhalter für JS/CSS)
├── package.json            Abhängigkeiten + Skripte
├── build.mjs               Bun-Bundler + Tailwind → dist/
├── scripts/serve.mjs       Lokaler Test-Server (dist/ auf Port 4173)
├── src/
│   ├── main.tsx            Einstiegspunkt (React + QueryClient)
│   ├── App.tsx             Gesamte Spiel-UI: Menüs, HUD, Fenster, Kampf-UI
│   ├── api.ts              Client für die Server-Aktionen (POST ./actions)
│   ├── fields.ts           Formular-Limits (= Server-Schemas, synchron halten!)
│   ├── theme.css           Tailwind + Spiel-Theme (Platten, Buttons, Animationen)
│   ├── globals.d.ts        Typ-Deklarationen (CSS/PNG-Importe)
│   └── game/
│       ├── engine.ts       3D-Welt (Three.js): Gelände, Städte, Wege, Häuser,
│       │                   NPCs/Wegfindung, Dungeons, Raids, Kampf, Wetter …
│       ├── state.ts        Spielstand + alle Spieldaten (Items, Quests, Waffen,
│       │                   Berufe, Fraktionen, Gilden, Endgame …) und Regeln
│       ├── CraftHouseSection.tsx  Persönliches Berufshaus (UI + Server-Anbindung)
│       ├── MaklerPanel.tsx        Maklerhaus „Häuser kaufen“ (Freya, Besichtigung)
│       ├── firebase.ts     Firebase-Spiegel (Auth + Firestore, Projekt auralis-de4e4)
│       ├── debuglog.ts     Debug-Log (F9-Diagnose, Launcher-Endpoint/Download)
│       ├── speech.ts       Deutsche Sprachausgabe der NPC-Dialoge (Browser-Stimmen
│       │                   als Fallback; vertonte Stimme ist pausiert, s. u.)
│       ├── sponsors.ts     Sponsoren, Version, Lade-Tipps
│       └── geforce008Logo.ts  Sponsor-Logo GeForce008 (als Data-URI eingebettet)
├── server/src/
│   ├── actions.ts          Server-Aktionen der Hauptversion (Referenz, s. u.)
│   └── schema.ts           Datenbank-Schema (Drizzle/SQLite)
└── drizzle/                SQL-Migrationen der Server-Datenbank
```

Die zwei großen Module sind bewusst so geschnitten wie bisher:
`engine.ts` = Welt/Rendering, `state.ts` = Daten/Regeln, `App.tsx` = UI.
Wer sie weiter aufteilt, trägt das in `HOTFIXES.md` ein.

## Bauen und testen

Voraussetzung: [Bun](https://bun.sh) (Version siehe `packageManager` in
`package.json`).

```bash
cd quellcode
bun install
bun run typecheck          # TypeScript-Prüfung (nur Client, src/)
bun run dev                # bauen + lokal spielen: http://localhost:4173
bun run build              # dist/index.html + main.js + main.css
bun run build:einzeldatei  # dist/auralis-einzeldatei.html + dist/editor.html (Editor-App mit Marker)
bun run test:editor-boot   # Editor-Erkennung/Live-Daten-Logik (Stufe 39)
bun run test:collider      # Collider-Logik/Overrides v4 + Auto-Fix
bun ./scripts/test-bauplan.ts  # Bauplan-Katalog (Editor v1.3)
```

## Neue Stufe veröffentlichen (aus den Modulen)

1. `KI-ANLEITUNG.md` + `HOTFIXES.md` lesen, `main`-Head notieren.
2. Änderung in den Modulen unter `quellcode/src/` machen.
   **Versionen getrennt erhöhen (Entkopplung, KI-ANLEITUNG.md):**
   Spiel-Update = nur `index.html` + Spielcode, Spiel-Version =
   `GAME_VERSION` in `src/game/sponsors.ts` + `version` in
   `package.json`; `editor.html`/`EDITOR_VERSION`/Editor-Verhalten
   dabei nicht anfassen. Editor-Update = nur `editor.html` +
   Editorcode (`editorBoot.ts`, `colliderEditor.ts`,
   `weltOverrides.ts`, Editor-Teile von `App.tsx`/`engine.ts` –
   `engine.ts` ist gemeinsam Spiel+Editor, nur Editor-Teile ändern),
   Editor-Version = `EDITOR_VERSION` in `src/game/editorBoot.ts`
   (`build.mjs` liest die Nummer von dort für Titel/Meta);
   `index.html`/`GAME_VERSION`/Spielversion dabei nicht anfassen,
   keine Spiel-Stufe. Der Editor (`editor.html`) wird von der
   Desktop-App live geladen und aktualisiert sich unabhängig;
   er holt nur `welt-overrides.json` und veröffentlicht nur dorthin
   zurück (kein Login/Cloud/HUD). Gemeinsame Daten Spiel<->Editor
   nur `welt-overrides.json`.
3. `bun run typecheck` und `bun run build:einzeldatei` – die
   Einzeldatei lokal im Browser durchspielen (Login, Charakter,
   Stadt, Kampf), nicht nur den Build ansehen.
4. Auf der Einzeldatei wieder anwenden (wie bisher):
   - **Cloud-Overlay** aus `tools/cloud-overlay.js` vor `</body>`
     anhängen (Marker `__auralisCloud`, genau einmal),
   - **Performance-Patches** aus `tools/perf-patch.mjs` anwenden
     (jeder Anker muss exakt einmal greifen),
   - **Sprachausgabe nicht einbauen** – pausiert seit 2026-12-14,
     Stufe 22/23 ist die letzte mit vertonter Stimme; der
     Schluss-Einbau kommt erst beim fertigen Spiel. Die
     Browser-Stimme in `src/game/speech.ts` (`speechSynthesis`)
     ist nur der Fallback der Hauptversion und muss in der
     Live-Version für NPC-/Quest-Sprache deaktiviert bleiben,
     wie bisher per Patch.
5. Tests aus der Checkliste in `KI-ANLEITUNG.md` fahren
   (`node --check`, `tools/test-cloud.mjs`, `tools/smoke.mjs`).
6. Head auf GitHub erneut prüfen; hat er sich verändert, nicht
   hochladen, sondern auf dem neuen Stand neu bauen.
7. Als `stufe-<N>.html` bereitstellen oder – wenn alle Hotfixes
   angewendet und Tests grün sind – direkt als Live-`index.html`
   auf `main` veröffentlichen. `HOTFIXES.md` aktualisieren und
   danach die Live-Seite prüfen.

Die Quellcode-Module selbst gehören bei jeder Stufe mit ins Repo
(Ordner `quellcode/` aktualisieren), damit beide KIs denselben
lesbaren Stand haben und niemand ein Bundle rückwärts zerlegen muss.

## Was echt ist und was simuliert (ehrlich)

- **Hauptversion (Muse-Space):** Accounts, Charaktere, Freunde,
  Gilden, Gruppenfinder, Markt, Chat, Rangliste, Berufshaus-Besitz
  und sichtbare Mitspieler (Position per Abruf alle 2,5 s) laufen
  über echte Server-Aktionen (`server/src/actions.ts`).
- **GitHub Pages / Download:** Kein eigener Server. Accounts und
  Charaktere liegen lokal im Browser, dazu Firebase-Spiegel
  (`src/game/firebase.ts`) und Cloud-Overlay
  (`tools/cloud-overlay.js`, Firestore `accounts`/`cloudSaves`).
  Der Client erkennt das automatisch (`serverReachable()` in
  `App.tsx`): Schlägt `POST ./actions` fehl, gilt der lokale Modus.
- **Simuliert:** Kampfgegner, Raid-/Gruppen-Mates, NPC-Kundschaft
  und Markt-Gegenpartei in der Download-Version. Echtzeit-Kampf
  mit anderen Spielern braucht den Dedicated Server (spätere Stufe,
  ebenso UE5-Produktion).

## Sicherheit

- Keine Passwörter im Klartext – nirgends (Code, Firestore, Logs).
  Server: gesalzener PBKDF2-Hash; Cloud-Overlay: gesalzener Hash;
  PINs nur als SHA-256-Hash; Sitzungstokens nur gehasht gespeichert.
- Die Firebase-Web-Konfiguration in `src/game/firebase.ts` ist die
  öffentliche Client-Konfiguration des Projekts `auralis-de4e4`
  (kein Geheimnis). Der Schutz läuft über die Firestore-Regeln –
  diese **nicht** durch ein pauschales `allow read, write` ersetzen
  (siehe `KI-ANLEITUNG.md`).
- Der Admin-Code wird vom Spieler selbst festgelegt und nur als
  Hash im Spielstand gespeichert; im Code steht kein fester Code.

## Stand dieser Module

- Editor v1.2 (Spiel unverändert v4.2 / Stufe 42, keine Spiel-Stufe):
  „🔧 Kollision automatisch reparieren“ – Analyse/Vorschau-Bericht
  (reine Logik `analyzeColliderFix`/`planColliderFix` in
  `src/game/colliderEditor.ts`, Tests in `scripts/test-collider.ts`):
  falsch sitzende Besitzer-Collider ans Objekt zurück (Schwellen
  0,75 m / 30 % Maß / 15°, Feinjustierung bleibt), fehlende
  Haus-/Mauer-/Palisaden-/Tor-Kollision ergänzen bzw. gelöschte
  Besitzer-Collider wiederherstellen, verwaiste/herumliegende und
  doppelte Collider nur mit Häkchen löschen (Standard aus,
  eigenständig neu gesetzte zählen nie als verwaist). Anwenden erst
  nach Bestätigung als ein Undo-Schritt, Export/Veröffentlichen wie
  gehabt (`colliderAenderungen`, nur `welt-overrides.json`).
  Entkopplung Spiel/Editor als Regel in `KI-ANLEITUNG.md` +
  Root-`README.md`.

- Stufe 41 (Spiel v4.1, Editor v1.1): Kollision bearbeiten. Jeder
  Collider ist ein eigenes editierbares Objekt mit stabiler ID +
  Original-Snapshot (`src/game/colliderEditor.ts`, Datensätze in
  `engine.ts`): anklicken (Raycast auf Anzeige-InstancedMeshes),
  ziehen, R drehen, +/− Größe, Bild↑/↓ Höhe, Entf löschen, Strg+D
  duplizieren, Palette Box-/Zylinder-Collider, Kollision-Panel mit
  Maßen/Besitzer/Zurücksetzen. Besitzer-Collider verankert (wandert
  mit, relative Feinjustierung, Reset auf Standard-Link). Verwaiste
  Collider: Liste/Filter/Ansprung/Mehrfachauswahl löschen. Fehlende
  Kollision automatisch ergänzt (Haus-Grundflächen-Wände mit Tür,
  Mauer/Palisade-Segment, Tor 2 Pfosten mit freiem Durchgang,
  Station/Schrein/Turm), Zuordnung mit Typ-Radien + Score und
  finaler Runde nach Batching-Überführung. Export v3 /
  Overrides v4 mit `colliderAenderungen` (neu/geändert/gelöscht,
  auch eigenständig/verwaist, idempotent angewendet, alte Dateien
  lesbar). Editor-Version getrennt vom Spiel, Anzeige in
  Kopfleiste/Boot/Titel/Log.

- Stufe 34 (v3.4): Vollwertiger Welt-Editor (ESC → 🛠️ Editor).
  Terrain-Pinsel (Heben/Senken/Glätten/Abflachen/Berg/Tal, Größe/
  Stärke, Ring, live Mesh+Physik über Delta-Grid 468² über der
  Terrain-Formel, Export als Deltas). Alle Objekte editierbar:
  Häuser/Spielerhaus, Mauern/Palisaden (Pfahl-Instanzen)/Tore/Türme,
  Wege als Polylinien (Wegpunkte ziehen/hinzufügen/löschen, Breite,
  neu per Palette, löschen), prozedurale Deko/Bäume/Felsen/Gras/
  Blumen/Schilf einzeln über Instanz-Matrizen (stabile Instanz-IDs
  überleben das Perf-Chunking), NPCs/Gegner/Knoten, Stationen,
  Schreine, Dungeon-/Raid-Eingänge, Angelstellen, Schätze,
  Grundstücke, Aussichtspunkte, Sternensteine, Plätze, Stege,
  Fackeln/Banner plus Auto-Registrierung aller übrigen Top-Level-
  Objekte als Deko. Orte/Regionen/SafeZones als Editor-Marker mit
  Radius (Skalierung = Radius). Palette: Haus/Baum/Felsen/Mauer/
  Palisade/Tor/Weg/NPC/Gegner/Station/Schrein/Deko/Berg/Teich
  (Teich senkt Terrain). Werkzeuge Auswahl/Schieben/Drehen/Größe/
  Terrain/Setzen (Tasten 1–6), Mehrfachauswahl Shift+Klick+Rahmen,
  Undo/Redo (Objekte/Wege/Terrain/Erstellen), Snap-Raster,
  Objektliste Suche/Typ-Filter/Ansprung, Zahlenfelder x/z/Drehung/
  Größe, Radius-/Wegbreiten-Regler. UI links Werkzeuge, oben
  Export/Import/Verlassen, Hilfe Deutsch. Export v2
  (aenderungen/alleObjekte/terrain-Deltas/wege/neueObjekte) +
  Import (v1+v2). Normalspiel-Perf unverändert: convertible
  Objekte werden weiter gebatcht und erst im Editor aus den
  Chunks überführt; ohne Mauer-/Weg-Änderung wird das Batching
  beim Verlassen wiederhergestellt. Delta-Grid existiert erst
  nach erstem Pinselstrich.

- Stufe 22 (v2.3): Wege ohne Überlappung mit Rampen, Häuser weiter
  auseinander, größere/schärfere Schrift, Tasten 5/6 aus der
  Aktionsleiste entfernt (Blocken = rechte Maustaste, Ausweichen =
  Leertaste), neue Heil-/Mana-Icons, keine NPCs in Wänden,
  Raid-Wegfindung um Wände.
- Stufe 23: HUD-Editor (verschieben, skalieren, ein-/ausblenden,
  gespeichert) und Inventar mit Taste I wie in New World.
- Hotfix 28.2 (v2.8.2): Performance + Diagnose, kein Gameplay:
  InstancedMesh-Chunking (110-m-Zellen), Wasser-Shader verwirft vor
  dem Rauschen, Pixel-Budget je Qualität, Auto-Qualität-Stufen
  (Schatten/Lichter/Deko/Sichtweite), statisches Culling per
  Bounding-Box, Welt-Meshes in Instanzen aus, F9-Diagnose
  (GPU/Draw Calls/Dreiecke/PixelRatio) + Debug-Log
  (`src/game/debuglog.ts`, POST /__auralis/log nur lokal).
- Stufe 31 (v3.1): WebGPU-Renderer (three 0.180, `three/webgpu`)
  mit WebGL2-Backend-Fallback; Einstellung Renderer
  Automatisch/WebGPU/WebGL (localStorage `auralis-renderer-v1`,
  wirksam beim nächsten Start), Backend/GPU in Log + F9.
  Wasser/Himmel/Terrain-Ufer-Blend von GLSL-ShaderMaterial/
  onBeforeCompile auf TSL/NodeMaterial portiert (läuft sonst
  unter WebGPU nicht); klassische Materialien bleiben klassisch.
  Build-Alias `three` → `three.webgpu.js` in build.mjs.
  Schatten-Taktung pro Licht (`sun.shadow.needsUpdate`).
- Stufe 30 (v3.0): Welt 1,7x linear (780 m → 1326 m, Fläche ~2,9x).
  Bau-Regime: build-Funktionen + Daten-Literale bleiben in alten
  Koordinaten, `scaleWorldPositions()` in engine.ts zieht Szene/
  Kollision/Böden/Interaktionen um den Ursprung auseinander (Größen
  bleiben), Straßen/Plätze werden direkt neu gebaut, Terrain-Formel
  rechnet Laufzeit-Koordinaten intern zurück. Datensätze in state.ts
  werden zentral skaliert exportiert (`WORLD_SCALE`, `*_RAW` = Bau-
  Koordinaten). Instanz-Schwelle x > 900 (Instanzen x~1500 nie
  skalieren). Save-Version 2: v1-Positionen werden in
  `normalizeState` skaliert migriert. Biom-Atmosphäre (Licht/Nebel/
  Partikel) blendet über `biomeWeights()` weich über. Quest-/
  Belohnungs-Meldungen klein links mittig, 5 s.
- Stufe 29 (v2.9): Debug-Log-Fix, kein Gameplay:
  START/GPU/FEHLER sofort senden (Versions-Heartbeat mit Origin),
  Fetch-Fehler → Retry mit Backoff statt dauerhaft aus,
  sendBeacon bei visibilitychange/pagehide/beforeunload.
  Launcher v6 loggt POST-Empfang/Fehler, unbekannte Pfade,
  Download-Bytes + erkannte Spielversion.
- Stufe 24 (v2.4): PBR-Texturen verdrahtet + eingebettet, Kamera
  smooth (Distanz-Glaettung), Wege-Offset gedeckelt (nicht mehr durch
  Haeuser sichtbar), Nameplates ueber Wasser (renderOrder), Schwimm-
  Animation geglaettet, Schilder kleiner.

## Texturen

Alle Texturen liegen an einem Ort: `assets/texturen/` mit den
Kategorien `boden/`, `natur/`, `gebaeude/` und einem Datei-Index in
`assets/texturen/README.md` (welche Textur wofür, Namensregel,
Quelle/Lizenz, Anleitung zum Hinzufügen). Das Modul
`src/game/texturen.ts` kennt das Manifest und lädt die Sets
(Three.js, sRGB, RepeatWrapping); es ist noch nicht in `engine.ts`
verdrahtet – der Einbau kommt in einer nächsten Stufe, dann werden
die Texturen beim Einzeldatei-Build eingebettet.
