# Übergabe an Gemini – Auralis weiterbauen

Stand: 2026-12-15, Stufe 32 (v3.2 Welt-Optik & Dörfer) live, Head siehe GitHub main.
Repo: GeForce008/RoV, Live: https://geforce008.github.io/RoV/
Besitzer: Ronny (GitHub GeForce008), Mitarbeiter deinemama677 (eigene KI).
Ronny spricht Deutsch, direkt, diktiert oft. Keine 0815-Lösungen, ehrlich sagen was geht/nicht geht, keine erfundenen FPS/Messwerte. Er möchte nicht „Dicker“ genannt werden.

## Zuerst lesen
1. `KI-ANLEITUNG.md` (Regeln für beide KIs, Schutzregel!)
2. `HOTFIXES.md` (Chronik aller Änderungen, jede eigene Änderung eintragen)
3. `quellcode/README.md` (Datei-Index + Build)

## Architektur
- Gearbeitet wird in Modulen unter `quellcode/`, nie direkt in der großen Live-`index.html`.
  - `quellcode/src/game/engine.ts` – 3D-Welt (Three.js): Terrain, Orte, Häuser, NPCs, Kampf, Wetter, Wasser, Biome
  - `quellcode/src/App.tsx` – UI: Menüs, HUD, Inventar, Einstellungen
  - `quellcode/src/game/state.ts` – Spielstand + Daten/Regeln (Items, Quests, Berufe)
  - `quellcode/assets/texturen/` – PBR-Texturen mit Index-README, Loader `src/game/texturen.ts`
  - `tools/cloud-overlay.js` – Cloud/Update-Button-Overlay, wird in die Live-Datei eingebaut
- Build: `cd quellcode && bun install && bun run typecheck && bun run build:einzeldatei`
  → `dist/auralis-einzeldatei.html`, danach Cloud-Overlay als eigenes Script vor `</body>` einbauen
  (Marker `__auralisCloud` + `__auralisUpdate`, genau einmal), als `index.html` ins Root.
- Tests: `node --check` Bundle, `node tools/test-cloud.mjs`, Smoke wenn möglich.
- Veröffentlichen: nur geänderte Dateien hochladen (Root, quellcode/, quellcode/src/, quellcode/src/game/),
  aussagekräftige Commit-Nachricht, HOTFIXES-Eintrag mitveröffentlichen.
- **Schutzregel:** Basis-Head notieren, vor Upload erneut prüfen. Hat sich main geändert:
  nicht hochladen, neuen Stand holen, KI-ANLEITUNG/HOTFIXES neu lesen, darauf neu bauen, testen, dann hochladen.
  Grund: Stufe 19 wurde einmal live überschrieben.
- Version erhöhen: `quellcode/src/game/sponsors.ts` (GAME_VERSION) + `quellcode/package.json` + READMEs.

## Feste Regeln von Ronny
- **Keine Auto-Qualität** (absichtlich entfernt, Bild wurde unscharf). Schärfe immer voll.
  Performance nur über Architektur (Batching/Instancing/Culling/WebGPU), nicht Auflösung runter.
- **Sprachausgabe erst zum Schluss** komplett einbauen. Bis dahin keine Stimme, kein Browser-TTS
  (`speechSynthesis` für NPC/Quest-Rede verboten, `speakGerman` bleibt aus, kein `__auralisVoice`).
- Meldungen klein links mittig, ~5 Sekunden, nichts Großes unten beim Charakter.
- Cloud: Firebase-Projekt auralis-de4e4, Passwörter nur als gesalzener Hash, jeder Account strikt
  getrennt nur mit eigenen Charakteren, Login-Fallback aus Cloud erhalten, Update-Button erhalten.
- PC-Launcher (Go+WebView2, Release `pc-v<N>`, Asset exakt `Auralis-PC-Windows.zip`, aktuell pc-v6):
  Selbst-Update + Update-Button-Endpoint + Debug-Log `auralis-debug.log` im EXE-Ordner erhalten.
- Poliigon-Texturen: Downloads brauchen Konto, Lizenz verbietet Weitergabe im öffentlichen Repo –
  nichts von dort einpacken. Vorhandene Texturen siehe Texturen-Index (Lizenz je Set prüfen).
- Ara 3D Gen (MakeHuman) baut nur Menschen, keine Häuser. Modell ~10 MB/1,34 Mio. Punkte –
  Charaktere bleiben prozedural, bis stark verkleinerte Modelle als eigene Stufe gebaut werden.

## Stand der Stufen (kurz)
- 24/24.1 Texturen, Kamera, Wege, Nameplates. 25 FPS in Quelle, Häuser-Variation, ESC-Menü, Deko/Interaktionen.
- 26 Dächer/Fenster, Barbier-Bug, ein Wasserspiegel. 27 Quest-Abwechslung, Biome, Dungeons, Housing-Buffs, Loot-Drop.
- 28 Nameplate-Fade, Wasserfall, Dungeon-Decken (71 FPS im Dungeon gemessen).
- 28.1 Update-Button + Launcher v4. 28.2 Launcher-Perf + Debug-Log + F9. 28.3 Log-Parser-Fix + Launcher v6.
- 29 Statisches Batching (Draw Calls Stadt ~7.000 → Ziel <1.000), Auto-Qualität entfernt.
- 30 Welt 1,7x größer (780→1.326 m), Biom-Übergänge weich, Quest-Meldung links. Save-Version 2 (Positionen ×1,7).
- 31 WebGPU-Renderer mit WebGL-Fallback, Einstellung Automatisch/WebGPU/WebGL, Log zeigt Backend.
- 32 Welt-Optik: Boden-Texturen Weltkoordinaten, Burgmauern/Palisaden mit Toren, Piraten-/Fischer-/Wüsten-/Frost-Deko, Deko-Positionen repariert.

## Performance-Fakten (Ronnys PC, RTX 3060, Direct3D 11, Ultra)
- Log 2026-12-15: Stadt 18 FPS, 5.000–10.500 Draw Calls, 1,5–2,3 Mio. Dreiecke, renderMs 45–55, updateMs ~3.
- Engpass ist Grafik/Draw Calls, nicht Spiellogik. Debug-Log + F9 zur Diagnose nutzen, Ronny schickt Log/Screenshots.
- Offen: Log-Vergleich nach Stufe 29/30/31 (Batching + WebGPU), Sichtprüfung Wasser/Himmel/Schatten unter WebGPU.

## Offene Liste (Ronnys Aufträge, Reihenfolge)
1. Stufe 33 Tutorial-Insel: Charakter kennenlernen, Klasse ausprobieren/wechseln, dann per Schiff/Portal in die große Welt.
2. Stufe 34 Menüs modern: Hauptmenü beim Start aufgeräumt/modern, Ingame-Menü übersichtlich mit Kategorien.
3. Sichtprüfungen aus Screenshots/Log abarbeiten, FPS weiter Richtung stabile 60+.
4. Später: Ara-Charaktere verkleinert, Sprachausgabe komplett zum Schluss (476 Zeilen Stand Stufe 22/23, Pipeline war lokal bei Muse).

## Start-Prompt für Gemini (Ronny kopiert das)
„Du baust am Browser-MMORPG Auralis weiter (Repo GeForce008/RoV). Lies zuerst UEBERGABE-GEMINI.md,
KI-ANLEITUNG.md, HOTFIXES.md und quellcode/README.md im Repo. Arbeite in den Modulen unter quellcode/,
nie direkt in der Live-index.html. Halte die Schutzregel ein, trage jede Änderung in HOTFIXES.md ein,
keine Auto-Qualität, keine Sprachausgabe bis zum Schluss, Meldungen klein links. Nächste Stufe ist die
Tutorial-Insel (Stufe 33), danach Menüs modern (Stufe 34). Ehrlich berichten, keine erfundenen Messwerte.“
