# KI-Anleitung – Auralis (GeForce008/RoV)

Diese Datei ist die gemeinsame Arbeitsgrundlage für alle Menschen und KIs, die an Auralis arbeiten
(Ronny und deinemama677 arbeiten jeweils mit einer eigenen KI an diesem Projekt).
**Lies diese Datei und `HOTFIXES.md`, bevor du irgendetwas änderst.**

## 📜 Changelog-Vertrag beider KIs (Ronny, 2026-12-15 – absolut verbindlich)

Das Repo ist der Abstimmungsort beider KIs. `HOTFIXES.md` ist der gemeinsame
**Changelog und Vertrag**: Er sagt, was welche KI getan hat und was deshalb in
jeder neuen Version wieder enthalten sein muss. So wird gearbeitet – ohne Ausnahme:

1. **Vor jeder Ausführung Changelog lesen.** Erst `KI-ANLEITUNG.md` +
   `HOTFIXES.md` komplett lesen (mindestens alle Einträge seit deiner letzten
   eigenen Stufe), aktuellen `main` holen, Basis-Head (SHA) notieren. Wer den
   Changelog nicht gelesen hat, führt nichts aus und veröffentlicht nichts.
2. **Alles aus dem Changelog wird übernommen.** Jede neue Version enthält
   **alles bisher Eingefügte** beider KIs: Texturen, Audio, Cloud, Editor-Daten,
   Kollision, Baupläne, Performance, Debug, Karte – die Pflicht-Checkliste unten.
   Es kommen nur **neue Inhalte und gewollte Änderungen dazu**. Nichts wird
   still überschrieben, entfernt oder auf einen alten Stand zurückgespult.
   **Nie wieder 20 Versionen zurück.** Das ist kein Versehen, das man
   entschuldigt, sondern ein Verstoß gegen diesen Vertrag.
3. **Beide KIs schreiben den Changelog.** Jede Änderung bekommt einen Eintrag
   in `HOTFIXES.md`: Datum, wer/welche KI (Ronny + Muse / Rainer +
   seine KI), was neu/geändert wurde, warum, was bewusst offen bleibt und
   welche Tests liefen. Spiel-Stufe oder Editor-Version kennzeichnen.
   Einträge der anderen KI werden nie gelöscht oder umgeschrieben, nur ergänzt.
4. **Merge statt Überschreiben.** Basis ist immer der neueste `main`.
   Hat sich der Head seit Arbeitsbeginn verändert: **Stopp**, neuen Stand
   holen, Changelog erneut lesen, eigene Änderung darauf mergen/neu bauen,
   Tests wiederholen, erst dann veröffentlichen (Schutzregel Regel 5).
5. **Fehlt ein Feature: Stopp.** Schlägt ein Punkt der Pflicht-Checkliste fehl
   oder ist die Basis nicht der neueste `main`, wird **nicht live gebracht**.
   Die Stufe dann nur als `stufe-<N>.html` bereitstellen, im Changelog als
   „NICHT live, Merge nötig“ eintragen und den Merge in `quellcode/` abwarten.
   Kein „wird schon passen“, kein Artifact-Bundle als `index.html` (⛔ unten).

### Pflicht-Checkliste vor jedem Spiel-Update (alles muss drin sein)

- [ ] Basis-Head notiert, vor Upload erneut geprüft, neuester `main`
- [ ] Changelog gelesen, alle Einträge beider KIs seit eigener Stufe übernommen
- [ ] Welt 1326 m (`scaleWorldPositions`), PBR-Texturen (`texturen.ts`),
      Biome (`biomeWeights`), Mauern/Palisaden/Orte mit eigenem Stil
- [ ] Audio: 499 vertonte Zeilen nur im Spiel (`__auralisVoice` genau einmal,
      kein `speechSynthesis` für NPC/Quest), neue NPCs/Quests mit vertont
      oder im Changelog ehrlich als unvertont vermerkt
- [ ] Cloud-Overlay genau einmal (`__auralisCloud`), Login-Fallback,
      Charaktere Save-Version 1 **und** 2 laden/migrieren
- [ ] Editor-Overrides werden angewendet (`loadWeltOverrides`, v5 inkl.
      Kollision/Texturen/Polygon/Baupläne), `welt-overrides.json` unverändert
- [ ] Kollision exakt an Objekten (Hauswände mit Tür, Mauern, Torpfosten,
      keine verwaisten/unsichtbaren Wände), Bauplan-Katalog mit echten Modellen
- [ ] Batching (`mergeStaticMeshes`), Shader-Warmup komplett in Ladephase,
      kein WebGPU, keine Auto-Qualität, Schärfe immer voll
- [ ] Debug-Log/Ladephasen, Karte aufdecken (`discoveredCells`), Minimap
- [ ] Editor-Version/`editor.html` bei Spiel-Stufen unverändert (und umgekehrt)
- [ ] Tests grün (Typecheck, Cloud, Voice, Collider, Editor-Boot/Bauplan)
- [ ] `HOTFIXES.md`-Eintrag geschrieben: wer/welche KI, was, warum, offen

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
- Fehlt davon etwas oder ist die Basis nicht der neueste `main`: **NICHT live bringen.**
  Die Stufe dann nur als `stufe-<N>.html` bereitstellen und den Merge in `quellcode/`
  abwarten. Kein „wird schon passen“.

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
