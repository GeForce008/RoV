# Auralis Stufe 18 – Performance-Bericht

Basis: Commit `95ee237` (Stufe 18 + Sprachausgabe 455 + Cloud), `index.html` 21.454.898 Bytes.
Ergebnis: `publish/index.html` 21.464.998 Bytes (nicht veröffentlicht; enthält auch den parallel gebauten Login-Fix im Cloud-Overlay, `ensureLocalAccount`), Patches in `perf-patch.mjs`
(28 Anker-Patches, jeder exakt 1× gefunden), Cloud-Overlay in `cloud-overlay.js` gedrosselt.
Spielinhalte, Quests, Werte und Grafikqualität wurden nicht verändert.

## Hauptursachen für Lag / Frame-Einbrüche

1. **Kollision ohne räumlichen Index** – `Pz()` lief 2× über alle Collider
   (mehrere hundert bis ~1.000) für jede bewegte Entität, jeden Frame:
   100 Gegner + 52 NPCs + 40 Tiere + Spieler (mit 2–5 Substeps).
   Größenordnung 120.000–200.000 Iterationen/Frame nur für Gegner.
2. **Bodenhöhe `oe()` extrem teuer** – ~5,5 KB Funktion, ~30× `Math.hypot` +
   sin/cos pro Aufruf, tausendfach pro Frame (NPCs 5× über `groundHeightAt`,
   Tiere ~8–10×, Kamera 65×).
3. **Keine Distanz-Gates** – alle Gegner/NPCs/Tiere wurden jeden Frame voll
   simuliert (Bewegung, Animation, Kollision, Bodenhöhe), auch unsichtbar am
   anderen Weltende. Gegner wurden nie ausgeblendet; Sichtbarkeits-Culling
   alle 24 Frames war auf Hoch/Ultra (viewFar 420/560) praktisch wirkungslos.
4. **Effekte ohne Pool/Dispose** – jeder Burst erzeugte Canvas + neue
   CanvasTexture (GPU-Upload) über `softSprite()`; Geometrien/Materialien von
   Bursts, Ringen und Projektilen wurden nie disposed → GPU-Speicher wuchs,
   Hänger im Kampf.
5. **Cloud-Upload alle ~9 s** – Das Spiel speichert alle 9 s; das Overlay lud
   danach (5 s Debounce) den kompletten Stand hoch: JSON-Serialisierung aller
   Charaktere + Firestore-Get/Set pro Account → periodische Frame-Einbrüche.
6. **Minimap/`getMapData`** – Quest-Marker `nf(state)` wurde pro NPC neu
   berechnet (52× pro Aufruf, Minimap alle 200 ms).
7. Kleinkram pro Frame: Boss-Bar `filter+sort` mit `distanceTo` im Comparator,
   `nearestInteractable` über drei Listen, `Object.entries(statuses)` pro
   Gegner, Wachen scannten jeden Frame alle 100 Gegner (2× hypot), Wolken-
   Traverse (16×) + Fackel-Intensität + `new Date` (Jahreszeit) jeden Frame,
   Flash-Traverse pro Frame, Kamera-Kollider ohne Vorfilter, LOS
   (`segmentBlockedAt`) mit `hypot` pro Box-Collider und Aufruf,
   Projektil-Treffer mit `clone()+distanceTo` pro Gegner.

Bereits ok (nicht angefasst): pixelRatio gedeckelt (mittel 1 / hoch 1,5 /
ultra 2) mit Auto-Quality-Skalierung, kein `console.log` im Loop,
React-HUD-Tick 200 ms, lokales Speichern alle 9 s.

## Fixes (alle in `perf-patch.mjs`, außer Cloud in `cloud-overlay.js`)

| Fix | Wirkung |
|---|---|
| Kollisions-Raster (16-m-Zellen, Originalreihenfolge, Rebuild bei Längenänderung) in `Pz()` | nur noch Collider in der Zelle statt alle; im Unit-Test identisches Ergebnis (max. Abweichung 0 bei 20.000 Zufallsfällen, 800 Collider), 40.000 Aufrufe 1.137 ms → 11 ms (~100×) |
| `oe()` Memoization auf 0,25-m-Raster | 200.000 Aufrufe 746 ms → 28 ms (~26×); Höhe wird auf Rasterpunkt berechnet (Abweichung im cm-Bereich an Hängen) |
| Distanz-Gates >110 m für idle Gegner, NPCs ohne Wachen-Ziel, Wildtiere | ferne Entitäten kosten nichts mehr; Aggro-Reichweite max. 26 m, also kein Gameplay-Effekt; ferne Wanderer frieren ein, bis man näher kommt |
| `softSprite`-Textur gecacht, Ring-Geometrie geteilt, `dispose()` für Bursts/Ringe/Projektile | kein Canvas/GPU-Upload pro Treffer, kein GPU-Leck mehr |
| Cloud-Uploads höchstens alle 60 s + Flush bei `pagehide`/`visibilitychange` | statt Upload alle ~9 s; Daten gehen beim Schließen nicht verloren (best effort) |
| `nf()` in `getMapData` einmal statt pro NPC | Minimap ~52× weniger Marker-Berechnung |
| Boss-Bar Ein-Pass-Minimum (Quadratdistanz) | keine Allokationen/Sorts pro Frame |
| Interaktions-Label alle 6 Frames (E-Taste sucht weiterhin frisch) | Label max. ~100 ms verzögert |
| `for..in` statt `Object.entries` bei Gegner-Status | keine Array-Allokation pro Gegner/Frame |
| Wachen-Zielscan alle 0,3 s statt jeden Frame | 3.000 hypot/Frame entfallen; Reaktion max. 0,3 s später |
| Wolken-Material/Fackel-Intensität nur bei Wetter-/Tag-Nacht-Wechsel, Jahreszeit minütlich | Traverses/`new Date` pro Frame entfallen |
| Flash-Materialliste gecacht | kein Baum-Scan pro Frame bei Treffern |
| Kamera- + LOS-Bounding-Box-Vorfilter, Collider-Radius + cos/sin gecacht | keine Vollscans mit Trigonometrie pro Aufruf |
| Projektil-Treffer per Quadratdistanz | keine Vektor-Allokationen pro Gegner |

## Messung

Kein Headless-Browser mit GPU verfügbar (nur jsdom), daher keine FPS-Messung.
Stattdessen Unit-Messungen (s. o.): Kollision ~100× schneller und
ergebnisidentisch, Bodenhöhe ~26× schneller. Entitäten aus Spawn-Code:
100 Gegner, 52 NPCs, 40 Wildtiere, mehrere hundert bis ~1.000 Collider,
20 Fackel-Lichter, insgesamt grob ~100 PointLights in der Szene.

## Tests

- `node --check publish/bundle-perf.js` ok, `node --check cloud-overlay.js` ok
- `test-voice.mjs`: Coverage 469, ALL VOICE TESTS OK (455 Zeilen erhalten)
- `test-cloud.mjs`: ALL CLOUD TESTS PASSED (Test an 60-s-Drosselung angepasst,
  Flush geprüft; Konten-Trennung/Hash unverändert)
- Smoke (jsdom) vorher/nachher: Titel ok, Voice 455, Cloud vorhanden,
  0 Fehler in beiden Versionen

## Bewusst NICHT angefasst (Risiko/Optik)

- **~100 PointLights permanent in der Szene** (Forward-Renderer: jedes Licht
  kostet in jedem Fragment). Distanz-Abschalten ändert die Lichtanzahl →
  Shader-Neukompilierung = neue Hänger. Braucht eigenen Test auf echter GPU.
- **Shadow-Map jeden Frame neu** (Sonne folgt Spieler, bis 4096² auf Ultra).
  `autoUpdate=false` würde Schatten animierter Figuren einfrieren (Optik).
- **Ultra-Autoerkennung** stellt starke GPUs auf pixelRatio 2 + 4096er
  Schatten + viewFar 560 – Einstellung des Spiels, nicht geändert.
- **`updatePlayer`-Substeps** (2–5× pro Frame inkl. Animation/Status):
  Umbau berührt Bewegungs-/Status-Timing, mittleres Risiko.
- **Material-Cache für `J()`**: Jedes Mesh hat eigenes Material; Teilen wäre
  schneller, aber Emissive-/Opacity-Mutationen (Treffer-Flash) würden dann
  andere Meshes mitverändern.
- Regen/Blattfall CPU-Partikel-Updates, Party-LOS-Throttle, Nameplate-Scan:
  kleinere Gewinne, mehr Verhaltensrisiko.

## Risiken der Fixes

- Kollisions-Raster: Collider-Positionen werden als statisch angenommen
  (Raster-Rebuild nur bei geänderter Collider-Anzahl). Bewegliche Collider
  mit gleicher Anzahl würden veralten – im Code nicht gefunden.
- Bodenhöhe auf 0,25-m-Raster: cm-Abweichungen an steilen Hängen möglich.
- Ferne NPCs/Gegner/Tiere frieren ein (>110 m) und laufen bei Annäherung
  weiter; ihre Positionen können minimal vom alten Verhalten abweichen.
- Cloud-Sync kann bis 60 s hinterherhinken (Flush beim Schließen).

## Runde 2: GPU (Dorf nur 10 FPS)

Basis: Commit `24680f1` live. Ergebnis `publish/index.html` 21.472.571 Bytes
(nicht veröffentlicht), Patches in `perf-patch.mjs` Abschnitt „Runde 2“,
FPS-Zähler in `cloud-overlay.js`. Spielinhalte unverändert.

| Fix | Wirkung / Kompromiss |
|---|---|
| **PointLight-Pool**: alle ~100 echten PointLights werden beim Start in virtuelle Quellen überführt (Position/Farbe/Intensität/Distanz, Fackeln mit Tag/Nacht-Wert + Flicker), nur **14 Pool-Lichter** bleiben dauerhaft in der Szene und werden alle 0,12 s auf die nächsten Quellen gelegt, Intensität sanft gefadet. Neue Lichter (Dungeon/Haus) werden sekündlich nachgesammelt (Dedupe per Position). | Größter Hebel: Forward-Shader iteriert pro Pixel über 14 statt ~100 Lichter. Keine Shader-Neukompilierung, da Pool-Anzahl konstant. Kompromiss: ferne/überzählige Lichtquellen leuchten nur noch emissive (Flamme sichtbar, kein Lichtwurf) – im Dorf sind die 14 nächsten aktiv, praktisch kaum sichtbar. |
| **Schatten**: `shadowMap.autoUpdate=false`, `needsUpdate` jeden 2. Frame (unter 22 FPS jeden 3.), Map Ultra 4096→2048, Hoch 2048→1536, Schatten-Kamera Ultra 110→72 m, Hoch 82→60, Mittel 58→48; Kleinteile (Bounding-Radius <0,3 m) werfen keine Schatten mehr. | Schatten-Pass halbiert + deutlich kleiner; durch engere Kamera bleibt die Texeldichte ähnlich. Kompromiss: Schatten bewegter Figuren aktualisieren mit halber Framerate (bei 60 FPS unmerklich, bei 10 FPS sichtbares Nachziehen – dafür mehr FPS). |
| **Distanz-Culling**: statische Top-Level-Objekte (Gebäude/Props/Bäume, Radius <160 m; Spieler/NPCs/Gegner/Tiere/Nodes/Wolken/Himmel/Wasser ausgenommen) werden alle 0,3 s jenseits `min(viewFar,300)` m ausgeblendet und bei Annäherung wieder eingeblendet (nur selbst versteckte Objekte werden restauriert). Kamera-Far `viewFar+420` → `viewFar+70`. | Andere Regionen/Dungeons kosten keine Draw Calls mehr. Kompromiss: Pop-in ferner Objekte bei ~300 m im Nebel möglich; nach Teleport max. 0,3 s Verzögerung. |
| **Dynamische Auflösung stärker**: Basis-pixelRatio Ultra 2→1,5, Hoch 1,5→1,25; Auto-Quality-Boden 0,65→0,45, Schritte schneller (unter 25 FPS −0,18 alle 2 s), Hochskalieren langsamer. | Garantiert Spielbarkeit auch auf schwacher GPU: effektive Auflösung sinkt notfalls auf ~0,56–0,68×. Kompromiss: Bild wird bei anhaltend niedrigen FPS sichtbar weicher, bis es flüssig läuft. |
| **FPS-Zähler** im Overlay: nur PC-App (127.0.0.1/localhost) oder `?fps=1`, klein unten links, F9 schaltet um. | Ronny kann Dorf-FPS direkt ablesen; im Browser für Besucher unsichtbar. |

Nicht gemacht: Instancing (großer Umbau an Spawn-Code, Risiko), matrixAutoUpdate
für Statik (animierte Teile könnten einfrieren).

Tests Runde 2: `node --check` Bundle + Overlay ok; `test-voice.mjs` Coverage 469,
455 Zeilen; `test-cloud.mjs` ALL PASSED; jsdom-Smoke gegen `publish/index.html`
(URL 127.0.0.1): Voice 455, Cloud da, FPS-Div da, 0 Fehler.
Echte GPU/FPS hier nicht messbar – Dorf-FPS muss Ronny per FPS-Zähler bestätigen.
Erwartung: Licht-Pool + Schatten + Auflösung sollten die Dorf-FPS vervielfachen;
falls immer noch <30, nächster Hebel Instancing/Draw-Call-Reduktion im Dorf.

## Runde 3: Himmel-Bogen-Fix (Far-Plane vs. SkyDome)

Bug (Ronny, Screenshot Hoch): heller Bogen + dunkelblaue Seiten. Ursache
Runde 2: `camera.far=viewFar+70` (niedrig 290 / mittel 370 / hoch 490 /
ultra 630), aber SkyDome-Radius 820 (`ue(820,24,14)`), Sonne/Mond
`multiplyScalar(720)`, Sterne Radius 780 -> Far-Plane schnitt Himmel ab.

Fix (Patches 19-21, Abschnitt "Runde 3" in `perf-patch.mjs`), far bleibt
klein: SkyDome `scale=far*0.92/820` (applySettings + updateSky), Sterne
`far*0.9/780`, Sonne/Mond Distanz `min(720, far*0.78)` + Sprite-Skala
proportional (210/120 bei 720). Winkelgroesse bleibt gleich; 0,78 statt
0,85, damit Sprite-Ecken + Kamera-Offset auch auf niedrig (far 290)
innerhalb der Far-Plane bleiben. Werte: niedrig Dome-R 266,8 / Sonne
226,2 (Skala 66), hoch Dome-R 450,8 / Sonne 382,2 (Skala 111,5),
ultra Dome-R 579,6 / Sonne 491,4 (Skala 143,3).

Frustum-Culling ("nur rendern, wohin man schaut"): bereits aktiv, kein
Patch. Three-Default `frustumCulled=true` pro Mesh/Line/Points/Sprite,
im Spielcode kein `frustumCulled=false` (nur Lib-Default/Serialisierung).
Gruppen (Doerfer) heben es nicht aus: Renderer traversiert Kinder und
cullt jedes Mesh einzeln per BoundingSphere. Explizites Setzen = No-Op
mit Risiko bei InstancedMesh/Points, daher bewusst kein Eingriff.
Zusaetzlich Distanz-Culling aus Runde 2 (statische Deko >300 m aus).

Tests Runde 3: `node --check` Bundle + Overlay ok; `test-voice.mjs`
Coverage 469, 455 Zeilen ALL OK; `test-cloud.mjs` ALL PASSED; Smoke
gegen `publish/index.html`: Voice 455, 0 Fehler. Ergebnis
`publish/index.html` 21.473.151 Bytes (+580), Voice 455 + Cloud-Overlay
erhalten, kein `speechSynthesis`. Nicht veroeffentlicht.
Erwartung: Himmel wieder komplett auf allen Stufen, FPS unveraendert
(gleiche Draw Calls, nur Skalierung/Position der Himmel-Objekte).

## Runde 4: Fester Vier-Licht-Shader-Pool (v5.6 Hotfix)

Code-Audit des aktuellen Renderpfads ergab, dass `lightPool` weiterhin
zehn permanente `PointLight`-Objekte erzeugte. Three.js nimmt sichtbare
Lichter in jeden passenden Mesh-Shader auf, auch wenn ihre Intensität 0
ist. Der bisherige Qualitäts-/F1-Wert änderte nur, welche Quellen leuchten;
er reduzierte nicht die zehn Lichtberechnungen pro Fragment. Der Regler
bot außerdem 14 an, obwohl nur zehn Slots existierten.

Fix: maximal vier permanente Pool-Lichter; Auto nutzt zwei bei Niedrig,
drei bei Mittel und vier bei Hoch/Ultra. F1-Regler und Settings-Sanitizer
sind ebenfalls auf vier begrenzt. Bestehende Werte 5–14 werden beim Laden
auf vier gekappt. Leuchtende Flammen/Objekte bleiben sichtbar, aber
entfernte dynamische Lichtwürfe fehlen. Das reduziert die dynamische
PointLight-Arbeit pro Fragment gegenüber zehn Slots um 60 Prozent; das ist
eine Shader-Kostenreduktion, keine gemessene FPS-Garantie.

Launcher-Audit: Electron aktiviert GPU-Rasterung und lässt Vulkan, D3D12,
D3D11 sowie OpenGL wählen; kein konkreter Launcher-Fehler im Renderpfad
gefunden. Der Spiel-Fix wirkt im Browser wie im Launcher.
