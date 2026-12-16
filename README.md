# Auralis v4.8.1 / Editor v1.8.4 – Mauern + Festung Sturmwacht (NICHT veröffentlicht)

Basis: `c3a709f` (Stufe 48/v4.8 live, Editor v1.8.3). Arbeitsbeginn
`d775195`, Head vor Paketbau erneut geprüft und Änderung auf Stufe 48
neu aufgesetzt. **Nichts hiervon ist live.**

## Inhalt
- `index.html` – Spiel v4.8.1, Audio 499 extern (`voice-audio-1..8.js?v=481`), Cloud genau einmal, kein Editor-Button.
- `editor.html` – Editor v1.8.4, ohne Audio.
- `welt-overrides.json` – Firestore-Basis aus Vorarbeit, nur 6 Einträge entfernt (s. u.).
- `quellcode/` – geänderter Quellcode inkl. Test `scripts/test-mauern-festung.ts`.
- `HOTFIXES.md` – mit neuem Eintrag oben.

## Handwerksviertel
Westmauer Süd (roh x40, z82–132) und Südmauer (roh z132, x40–112)
werden im Code nicht mehr gebaut – keine Meshes, keine Kollision.
Bleibende Mauern sind je ein Editor-Objekt (Typ `mauer`):
`mauer:handwerksviertel-nord`, `mauer:handwerksviertel-ost`,
`mauer:handwerksviertel-west-nord`. Kollision gehört zum Objekt.

## Festung Sturmwacht neu
Alter Standort roh (88,14) bleibt leer (Ronny hat ihn eingerissen,
Löschungen in den Overrides bleiben). Neue Festung roh **(88,-38)**,
skaliert (149.6,-64.6), nördlich davon: frei von Handwerksviertel,
Sturmblick, Bergen und neuen Editor-Objekten.
5 Mauern, Westtor, 4 Ecktürme, Bergfried, Banner, Fackeln, Schrein –
alle editor-bearbeitbar, stabile IDs `*:festung-sturmwacht-*`,
Kollision am Objekt. POI/Region/Schrein/Teleport/NPC/Spawn/
Belagerung/Invasion/Straßen/Karte zeigen auf den neuen Standort.

## Overrides-Anpassung (Firestore-Basis sonst unverändert)
Entfernt: `region:sturmwacht`, `ort:festung`, `gegner:27`
(Festungswächter) – sonst löscht der Alt-Match die neue Festung;
`col:392/394/395` – Collider der bleibenden Viertelmauern wieder
am Objekt. West/Süd-Löschungen (`deko:219`, `mauer:342-352`,
`col:393/396`) bleiben.

## Vor Live-Gang (nicht getan)
1. Remote-Head erneut prüfen (Schutzregel), ggf. neu aufsetzen.
2. Ronnys Sichtprüfung: Viertel West/Süd offen, Festung am neuen
   Platz, Mauern/Tor/Türme im Editor anklickbar/verschiebbar.
3. Firestore: Spiel lädt neueren Firestore-Stand vor GitHub-Datei.
   `welt-overrides.json` allein veröffentlicht nichts live – der
   Stand muss in Firestore `welt/live` landen (Editor-Veröffentlichen
   oder gleichwertig), sonst gewinnen die alten Löschungen.
