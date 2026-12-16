# Auralis v4.9 / Stufe 49 – Tasche groß, Haus exakt, Dungeon-Teleporter

Basis: `3814223` (Spiel v4.8.3 Ladebildschirm, Editor v1.8.5).
Rainers Freigabe 2026-12-16: „Ja, mit frischem GitHub-Code Stufe 49
live bringen“. Backup `backup/stufe-48.3`, Staging `stufe-49`.

## Inhalt
- `index.html` – Spiel v4.9/Stufe 49, Audio 499 Zeilen extern
  (`voice-audio-1..8.js?v=49`), Cloud-Overlay genau einmal.
- `editor.html` – Editor v1.8.5, unverändert, ohne Audio.
- `welt-overrides.json` – Rainers Editor-Stand, unverändert.
  (Spiel lädt neueren Firestore-Stand vor der GitHub-Datei.)
- `quellcode/` – Spiel-Quellcode inkl. `scripts/test-stufe49.ts`;
  Root-`src/App.tsx`/`game/engine.ts`/`game/sponsors.ts` daraus
  synchronisiert.
- `HOTFIXES.md` – Stufe-49-Eintrag oben mit Tests/Offenem.

## Stufe 49
1. Charakter-Fenster: große Show oben, Tasche darunter volle
   Breite, nichts gequetscht/abgeschnitten.
2. Haus-Innenraum je Ausbaustufe exakt neu gebaut: Wände bündig,
   Boden/Decke exakt, Kollision auf sichtbarer Wand, keine
   unsichtbaren Wände.
3. Teleporter am Dungeon-/Raid-Ende zurück zum Einstiegspunkt.

Erhalten: v4.8.1 Mauern/Festung, Editor v1.8.5, v4.8.2 Lazyload,
v4.8.3 Ladebildschirm, Mapping/Overrides, Cloud, Sprachausgabe.
Offen: Rainers Sicht-/Hörprüfung; neue NPCs unvertont;
Mitspieler simuliert.
