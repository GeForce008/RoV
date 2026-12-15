# KI-Anleitung – Auralis (GeForce008/RoV)

Diese Datei ist die gemeinsame Arbeitsgrundlage für alle Menschen und KIs, die an Auralis arbeiten
(Ronny und deinemama677 arbeiten jeweils mit einer eigenen KI an diesem Projekt).
**Lies diese Datei und `HOTFIXES.md`, bevor du irgendetwas änderst.**

## Arbeiten an Auralis – neue Inhalte sind erwünscht (Ronny, 2026-12-15)

Der frühere „Changelog-Vertrag“ ist **zurückgenommen**. Er hat die Arbeit
blockiert, statt sie zu ermöglichen. Ab jetzt gilt kurz und klar:

- **Neue Inhalte und Funktionen sind ausdrücklich erwünscht und erlaubt.**
  Nicht nur alte Punkte abarbeiten – gerne Neues bauen, erweitern und
  verbessern, so wie es der jeweilige Auftrag vorgibt.
- **`HOTFIXES.md` (Changelog) dokumentiert nur, was getan wurde.**
  Er ist **keine Arbeitsliste und kein Auftrag**: Einträge und offene
  Punkte darin sind Hinweise zum Nachlesen, keine Pflicht, nur das
  Genannte zu tun oder auf etwas zu warten.
- **Bestehende Features beim Bauen nicht verlieren:** Texturen, Audio,
  Cloud, Editor-Daten (`welt-overrides.json`) und der übrige aktuelle
  Stand bleiben erhalten. Deshalb auf dem aktuellen `main` und aus dem
  aktuellen `quellcode/` bauen, nicht auf einer alten Basis.
- **Kein altes Bundle live:** Kein Artifact-Bundle und kein Build auf
  alter Basis als `index.html` veröffentlichen (siehe ⛔ unten).
- Jede Änderung wie gehabt kurz in `HOTFIXES.md` eintragen
  (Datum, wer/welche KI, was, warum) – dokumentieren, nicht blockieren.

## Schutz-Check + Backup vor jedem Live-Update (Ronny, 2026-12-15)

Technischer Schutz statt Text-Vertrag – blockiert keine neuen Inhalte,
nur Rückschritte wie Stufe 44.

**Klarstellung (Ronny, 2026-12-15): Der Schutz-Check ist kein Stopp
und kein Grund, aufzuhören oder auf die andere KI zu warten.** Er ist
nur die Kontrolle, dass nichts verloren geht. Wer gebaut hat, darf und
soll selbst live stellen, wenn alles richtig ist. Nicht aufhören,
neue Inhalte weiter bauen.

**Ablauf bei jedem Update:**

1. **Bauen** – auf neuestem `main` aus aktuellem `quellcode/`, neue
   Inhalte/Funktionen wie beauftragt.
2. **Schutz-Check laufen lassen** auf der fertigen Datei:
   `node tools/schutz-check.mjs index.html`
   Der Check verlangt u. a. 1326-m-Welt, PBR-Texturen, Biome, Audio
   499 Zeilen, Cloud genau einmal, Save v1+v2, Editor-Overrides,
   Batching, Shader-Warmup, Debug-Log, Karte aufdecken – und verbietet
   Artifact-Tunnel, WebGPU und Auto-Qualität.
3. **Bei Erfolg (Exit 0): selbst live veröffentlichen** – nicht auf
   die andere KI warten, keine Freigabe von ihr nötig. Backup (unten)
   und Schutzregel Head-Prüfung davor, dann hochladen.
4. **Bei Fehler (Exit 1): Fehler beheben** (auf neuestem `main` aus
   aktuellem `quellcode/` neu bauen/mergen, Check wiederholen) und
   dann live stellen. Nur wenn sich der Fehler nicht beheben lässt,
   die Stufe stattdessen nur als `stufe-<N>.html` bereitstellen und
   den Grund in `HOTFIXES.md` eintragen.
- **Backup vor jedem Update:** alten Live-Stand sichern, bevor er
  ersetzt wird (Git-Tag `backup/stufe-<N>` auf den bisherigen Head
  oder Kopie als `backup/stufe-<N>.html`), damit ein kaputtes Update
  in Minuten zurückgerollt werden kann.
- **Basis immer neuester `main`** (Schutzregel unten: Head vor Upload
  erneut prüfen, bei Änderung mergen statt überschreiben).
- **Getrennte Bereiche:** Kumpel macht Spiel/Funktionen (`index.html`
  + Spielcode), Ronny Mapping/Editor (`editor.html` +
  `welt-overrides.json`). Spiel-Updates lassen den Editor unverändert
  und umgekehrt.

## Goldene Regeln

1. **Vor jeder Arbeit:** Diese Datei + `HOTFIXES.md` lesen und den **aktuellen Stand von `main` holen**.
2. **NIEMALS `index.html` blind mit einem alten lokalen Stand überschreiben.** Genau dadurch gingen
   bereits Hotfixes verloren (Sprachausgabe, Cloud, Performance). Die Live-Datei ist `index.html`
   auf `main` (GitHub Pages: https://geforce008.github.io/RoV/). Die Datei `auralis` im Repo ist
   eine alte Originaldatei – nicht anfassen.
3. **Jede Änderung** in `HOTFIXES.md` eintragen (Datum, wer/welche KI, was, warum) und mit
   aussagekräftiger Commit-Nachricht veröffentlichen.
5. **Schutzregel gegen gegenseitiges Überschreiben (seit 2026-12-14):** Notiere bei
   Arbeitsbeginn den aktuellen Head-Commit (SHA) von `main`, auf dem deine Arbeit basiert.
   **Unmittelbar vor jedem Upload** den Head auf GitHub erneut prüfen. Hat er sich seit
   Arbeitsbeginn verändert (die andere KI / der andere Mitarbeiter hat etwas hochgeladen),
   **NICHT hochladen** – sonst überschreibst du deren Arbeit (so ging Stufe 19 live verloren).
   Stattdessen: neuen Stand holen, `KI-ANLEITUNG.md`/`HOTFIXES.md` erneut lesen, deine Änderung
   auf dem neuen Stand neu bauen/anwenden, Tests wiederholen, erst dann hochladen.
   Eine Live-Datei (`index.html`) für alle; kein Zwei-Dateien-System und kein täglicher Merge
   (die komprimierte Einzeldatei ist nicht sauber mergebar).
6. Spielinhalte (Quests, Werte, NPCs) nicht ungefragt verändern, wenn nur ein Hotfix gefragt ist.
8. **WebGPU ist entfernt (Stufe 36, Ronnys Entscheidung nach Freeze)** – Renderer immer WebGL-Backend (`forceWebGL`), keine WebGPU-Option in der UI, alte Einstellung auto/webgpu migriert auf webgl. TSL/Node-Materialien laufen auf dem WebGL-Backend. Nicht wieder einbauen ohne Ronnys ausdrückliche Anweisung.
7. **`welt-overrides.json` im Repo-Root ist Ronnys veröffentlichter Editor-Stand (Stufe 35)** – wird beim Spielstart für alle angewendet. Nicht löschen/überschreiben ohne Grund; neue Stufen müssen das Laden/Anwenden erhalten.


## ⛔ VERBOT: Kein Artifact-Bundle / keine alte Basis als `index.html` live (Ronny, 2026-12-15)

**Die andere KI darf definitiv nicht nochmal so einen Quatsch machen und muss sich absolut
daran halten.** Stufe 44 wurde als Artifact-Bundle auf alter Basis als `index.html` live
gebracht und hat die Welt um ~20 Versionen zurückgespult (780-m-Welt statt 1326 m, keine
PBR-Texturen, keine Editor-Overrides, Cloud/Charaktere kaputt).

- **NIEMALS** ein Artifact-Bundle, eine exportierte Einzeldatei aus einer anderen Umgebung
  oder einen Build auf alter Basis als `index.html` veröffentlichen.
- Live geht **nur** ein Build aus dem **aktuellen `quellcode/` auf dem neuesten `main`**
  (Basis-Head notieren, vor Upload erneut prüfen, Schutzregel Regel 5).
- **Vor jedem Live-Gang prüfen:** Weltgröße 1326 m (`scaleWorldPositions`), PBR-Texturen
  (`texturen.ts`), Biome (`biomeWeights`), Mauern/Orte, Batching/Shader-Warmup, Debug-Log,
  Karte aufdecken (`discoveredCells`), Editor-Overrides v5 werden angewendet
  (`loadWeltOverrides`), Cloud-Overlay genau einmal, Save-Version 1 **und** 2 laden,
  Audio 499 Zeilen nur im Spiel, Editor-Version unverändert.
- Fehlt davon etwas oder ist die Basis nicht der neueste `main`: **so NICHT live
  bringen**, sondern selbst beheben (auf neuestem `main` aus aktuellem `quellcode/`
  neu bauen/mergen, Schutz-Check wiederholen) und dann live stellen. Nur wenn sich
  das nicht beheben lässt, die Stufe nur als `stufe-<N>.html` bereitstellen und den
  Grund in `HOTFIXES.md` eintragen. Kein „wird schon passen“ – aber auch nicht
  aufhören oder auf die andere KI warten.

## Spiel und Editor entkoppelt (Editor v1.2, Ronnys Regel 2026-12-15)

Zuständigkeit: **deinemama677 (Kumpel) = Spiel/Funktionen, Ronny = Mapping/Welt-Editor.**
Man kommt sich nicht ins Gehege: Der Editor ist abgekapselt, holt nur die Welt-Daten
und veröffentlicht nur `welt-overrides.json` zurück. Editor-Updates laufen unabhängig
von Spiel-Stufen und umgekehrt.

- **Spiel-Updates** (neue Stufe): nur `index.html` + Spielcode anfassen
  (`GAME_VERSION` in `quellcode/src/game/sponsors.ts`, Spielversion in
  `quellcode/package.json`, Spiel-Teile von `engine.ts`/`App.tsx`/`state.ts` …).
  **`editor.html`, `EDITOR_VERSION` (`editorBoot.ts`) und Editor-Verhalten NICHT
  anfassen** – eine Spiel-Stufe erhöht die Editor-Version nicht und baut den
  Editor nicht „nebenbei“ neu.
- **Editor-Updates** (eigene Editor-Version, z. B. Editor v1.2): nur `editor.html`
  + Editorcode anfassen (`editorBoot.ts`, `colliderEditor.ts`, `weltOverrides.ts`,
  Editor-Teile von `App.tsx`/`engine.ts`, Editor-Titel/Meta in
  `quellcode/build.mjs`, Editor-Tests). **`index.html`, `GAME_VERSION` und die
  Spielversion in `package.json` NICHT anfassen** – ein Editor-Update ist keine
  Spiel-Stufe und ändert keine Spiel-Version.
- **Gemeinsame Dateien** (`engine.ts`, `App.tsx` enthalten Spiel- und Editorcode):
  Wer sie anfasst, ändert nur seinen Teil (Spiel bzw. Editor), kennzeichnet das im
  `HOTFIXES.md`-Eintrag und lässt Version/Verhalten der anderen Seite unverändert.
  `engine.ts` ist ausdrücklich als gemeinsam Spiel+Editor zu kennzeichnen.
- **Gemeinsame Daten nur `welt-overrides.json`:** Der Editor holt nur diese Datei
  live (GitHub Pages) und schiebt Änderungen beim Veröffentlichen nur als diese
  Datei zurück; das Spiel lädt sie beim Start. Keine andere Datei ist der
  Übergabepunkt zwischen Mapping und Spiel.
- **Desktop-App:** Die Editor-Desktop-App lädt `editor.html` live von GitHub Pages –
  ein Editor-Update kommt ohne Spiel-Update und ohne Launcher-Update an.
- **Schutzregel gilt für beide Seiten:** Basis-Head von `main` bei Arbeitsbeginn
  notieren und **unmittelbar vor jedem Upload erneut prüfen** (Regel 5 oben).
  Hat sich der Head verändert: nicht hochladen, neuen Stand holen, Änderung darauf
  neu bauen, Tests wiederholen.
- **`HOTFIXES.md`-Einträge kennzeichnen**, ob es eine Spiel-Stufe oder eine
  Editor-Version ist (z. B. „Editor v1.2, keine Spiel-Stufe“).

### Checkliste Editor-Upload (statt Spiel-Checkliste unten)

- [ ] Basis-Head notiert und vor Upload erneut geprüft (Schutzregel)
- [ ] Nur `editor.html` + Editorcode + Doku im Upload, **kein `index.html`**
- [ ] `GAME_VERSION` und Spielversion in `package.json` unverändert
- [ ] `EDITOR_VERSION` in `editorBoot.ts` erhöht, Anzeige/Titel/Meta zeigen sie
      (`build.mjs` liest die Nummer aus `editorBoot.ts`)
- [ ] `welt-overrides.json` nicht angefasst (ändert nur Ronnys Veröffentlichen
      aus dem Editor heraus)
- [ ] Cloud-Overlay in `editor.html` genau einmal (Marker `__auralisCloud`,
      Cloud-/Update-UI im Editor ausgeblendet), Editor-Marker vorhanden
- [ ] Tests grün: Typecheck, `test:collider`, `test:editor-boot`,
      `tools/test-cloud.mjs`, jsdom-Smoke der `editor.html`
- [ ] `HOTFIXES.md`-Eintrag als Editor-Version gekennzeichnet, keine Spiel-Stufe

## Was in `index.html` erhalten bleiben MUSS

Diese Bestandteile wurden nachträglich eingebaut und dürfen bei neuen Stufen **nicht verloren gehen**.
Prüfe vor jedem Upload, ob die Marker vorhanden sind:

- **Vertonte Sprachausgabe – WIEDER IM SPIEL (Ronnys Entscheidung 2026-12-15,
  Stufe 43 / v4.3):** 499 vorproduzierte deutsche MP3-**Sprachzeilen**
  (NPC-Dialoge, Begrüßungen, Quest-Anhören-Buttons, Story-Dialoge,
  Dankeszeilen), Schalter „Sprachausgabe: An/Aus“ + Sprach-Lautstärke unter
  „Hilfe & Einstellungen“, Ausschalten stoppt sofort, Master-Stumm gilt auch,
  Spielername wird als „Reisender“ gesprochen.
  **Audio NUR in der Spiel-Datei `index.html`, NIEMALS in `editor.html`**
  (Editor bleibt audiofrei, eigene Version). Einbau reproduzierbar mit
  `node tools/voice-overlay.mjs <index.html>` (Pipeline
  `~/workspace/auralis-voice`, Marker `__auralisVoice` genau einmal);
  Spielcode-Brücke ist `quellcode/src/game/speech.ts` (ohne Runtime/Editor
  ein No-Op). **Kein `speechSynthesis`** (Browser-TTS) für NPC-/Quest-Sprache.
  Neue NPCs/Quests müssen mit vertont werden (Pipeline: Inventar aus
  Quellcode, neue Zeilen erzeugen, `lines.json` aktualisieren).
- **Cloud-Overlay** – Marker `__auralisCloud`, Quelle `tools/cloud-overlay.js`, als eigenes
  `<script>` vor `</body>` angehängt. Enthält:
  - Cloud-Konten in Firestore `accounts/{benutzername}` (und `accounts/{email}`), **jeder Account
    strikt getrennt** nur mit seinen eigenen Charakteren/seinem Fortschritt.
  - Registrierungsdaten werden automatisch gespeichert, **Passwort nur als gesalzener Hash**,
    niemals Klartext – nirgends (nicht in Firestore, nicht in Logs, nicht im Code).
  - Fremdschutz: Existiert ein Benutzername in der Cloud mit anderer Account-ID, wird nicht
    überschrieben.
  - **Login-Fallback:** Existiert der Nutzer lokal nicht, wird das Konto beim Einloggen automatisch
    aus der Cloud importiert (Benutzername oder E-Mail); das Passwort prüft weiterhin das Spiel per
    Hash – falsches Passwort muss scheitern.
  - `cloudSaves/{name}` per Cloud-Name + PIN (PIN nur als SHA-256-Hash).
  - **Update-Button** „🔄 Update“ (Hotfix 28.1, Marker `__auralisUpdate`, Teil von
    `tools/cloud-overlay.js`): prüft die Live-Datei (HEAD, no-store), lädt eine neue
    Version nach Bestätigung direkt (Browser: Reload mit Cache-Buster; PC-App ab
    Launcher v4: POST `/__auralis/update` lädt lokal herunter, dann Reload – kein
    App-Neustart). Alle 5 Min. dezenter Check mit rotem Punkt am Button, kein Popup.
  - **PC-Download-Button** „⬇️ PC-Download“ (in der PC-App, Origin 127.0.0.1/localhost, ausgeblendet),
    Link: https://github.com/GeForce008/RoV/releases/latest/download/Auralis-PC-Windows.zip
  - Cloud-Uploads gedrosselt (max. alle 60 s, Flush beim Schließen) – sonst Frame-Einbrüche.
- **Performance-Hotfixes** – siehe Liste in `HOTFIXES.md`, Patches reproduzierbar in
  `tools/perf-patch.mjs`, Bericht in `tools/perf-bericht.md`. Nicht rückgängig machen.
- **Firebase-Auth-Spiegel** des Spiels (Stufe 18): Firebase Authentication E-Mail/Passwort,
  Spiegelung nach `users/{uid}`, `characters/{uid_charId}`, `presence`, `chat`.

## Neue Stufe hochladen (so geht nichts verloren)

**Beide KIs (Ronnys und deinemama677s) dürfen Updates selbst ausführen und direkt auf
`main` veröffentlichen** – niemand muss auf eine Freigabe der anderen KI warten und
nichts in dieser Anleitung soll eine Veröffentlichung blockieren. Einzige Bedingung:
Die Checkliste unten ist erfüllt (Hotfixes erhalten/angewendet, Tests grün).

1. Neue Stufe bauen. Wer die Hotfixes selbst anwenden kann, tut das direkt (Schritt 2)
   und veröffentlicht dann auf `main`. Wer einen Hotfix **nicht** selbst anwenden kann
   (z. B. keine Voice-Pipeline), stellt die Stufe als **`stufe-<N>.html`** plus
   `HOTFIXES.md`-Eintrag bereit – das ist der normale, gewollte Weg und **kein
   Blocker**: Die andere KI wendet die Hotfixes an und veröffentlicht. Die Live-
   `index.html` erst ersetzen, wenn die Hotfixes wieder drin sind.
2. Auf der neuen Stufe wieder anwenden:
   - Sprachausgabe nur ins Spiel einbauen (`node tools/voice-overlay.mjs <index.html>`, niemals in `editor.html`),
   - Cloud-Overlay aus `tools/cloud-overlay.js` vor `</body>` anhängen (genau einmal),
   - Performance-Patches aus `tools/perf-patch.mjs` anwenden (Anker/Minifier-Namen ändern sich
     je Build – Anker anpassen, jeder Patch muss exakt einmal greifen).
3. Tests laufen lassen (siehe Checkliste), dann auf `main` veröffentlichen.
4. `HOTFIXES.md` aktualisieren: neue Stufe, neue Sprachzeilen, angewendete Hotfixes.

Hinweis: Mit Sprachausgabe ist die `index.html` ~25 MB groß (Editor ohne Audio ~4 MB). Uploads laufen
über die GitHub-Weboberfläche (Datei ersetzen auf `main`); API-/Connector-Pushes scheitern an der
Größe (HTTP 413).

## PC-Launcher

- Windows-Launcher (Go + WebView2), Releases als Tag **`pc-v<N>`** (z. B. `pc-v3`), Asset exakt
  **`Auralis-PC-Windows.zip`**. Der Download-Button im Spiel zeigt auf `releases/latest/...`,
  deshalb muss das neueste Release immer der aktuelle Launcher sein.
- **Update-Endpoint ab v4:** Der lokale Server bietet `POST /__auralis/update` an
  (Update-Check + Download der neuen Spieldatei im laufenden Spiel, für den
  🔄-Update-Button) und `GET /__auralis/version`. Ältere Launcher (≤v3) kennen den
  Endpoint nicht – der Button sagt dann ehrlich, dass einmal neu gestartet werden muss.
- **Selbst-Update ab v3:** Der Launcher prüft bei jedem Start auf eine neuere Launcher-Version
  (Tag `pc-v<N>` höher als eingebaute Version), lädt sie mit Fortschrittsbalken, tauscht sich
  selbst aus und startet neu. Niemand muss den Launcher erneut herunterladen.
- Spiel-Updates laufen unabhängig davon über die Live-`index.html`: Der Launcher prüft bei jedem
  Start, lädt das Spiel komplett lokal herunter (mit Balken) und spielt lokal; online läuft nur
  die Cloud-Synchronisierung. Offline startet die zuletzt heruntergeladene Version.

## Firebase

- Projekt: **auralis-de4e4**. Authentication **E-Mail/Passwort ist aktiviert** (2026-12-14),
  Firestore-Datenbank existiert, Collections `accounts` und `cloudSaves` sind in Benutzung.
- **Firestore-Regeln NICHT durch ein pauschales `allow read, write: if request.auth != null;`
  ersetzen** – das würde die Cloud-Konten (`accounts`/`cloudSaves`, ohne Firebase-Auth-Login
  genutzt) kaputt machen. Die bestehenden Regeln (u. a. `accounts`/`cloudSaves` mit Feld-/
  Größenprüfung, `list`/`delete` verboten, owner-only für `users`/`characters`/`presence`/`chat`)
  müssen bleiben.
- Keine Passwörter im Klartext speichern, übertragen oder loggen – nur Hash + Salt.
- Sicherheits-Hinweis: Wer einen Benutzernamen/Cloud-Namen kennt, kann das Dokument technisch
  lesen (inkl. Hash). Deshalb starkes, nur für Auralis verwendetes Passwort.

## Checkliste vor jedem Upload auf `main`

- [ ] Aktuellen `main`-Stand geholt, keine fremden Änderungen überschrieben
- [ ] Marker `__auralisCloud` und `__auralisVoice` in `index.html` vorhanden
      (je genau einmal); in `editor.html` kein `__auralisVoice`/Audio
- [ ] Kein `speechSynthesis` für NPC-/Quest-Sprache
- [ ] PC-Download-Button + Cloud-Button vorhanden
- [ ] Performance-Patches angewendet (siehe `HOTFIXES.md`)
- [ ] Tests grün: `node --check` (Bundle/Overlay), `tools/test-cloud.mjs`,
      `tools/smoke.mjs` ohne neue Fehler (`test-voice.mjs` erst wieder beim Schluss-Einbau)
- [ ] Dateigröße plausibel (Spiel mit Stimme ~25 MB; Editor ohne Audio ~4 MB)
- [ ] `HOTFIXES.md` aktualisiert, Commit-Nachricht aussagekräftig
- [ ] Nach Upload: Live-Seite https://geforce008.github.io/RoV/ prüfen (Stufe + Buttons)
