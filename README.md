# Auralis v5.0 / Stufe 50 – Neues Startbild

Basis: `e9c039d` (Stufe 49 / v4.9 live, Editor v1.8.5).
Rainers Freigaben 2026-12-16: Startbild-Vorschlag „mach mal, aber
mach Backup“, danach „Repo-Build und Tests ausführen und Stufe 50
live bringen“. Backup `backup/stufe-49`, Staging `stufe-50`.

## Inhalt
- `index.html` – Spiel v5.0/Stufe 50, frisch aus `quellcode/`
  gebaut, Audio 499 Zeilen extern (`voice-audio-1..8.js?v=50`),
  Cloud-Overlay genau einmal, Schutz-Check 17/17.
- `editor.html` – Editor v1.8.5, unverändert, ohne Audio.
- `welt-overrides.json` – Rainers Editor-Stand, unverändert.
  (Spiel lädt neueren Firestore-Stand vor der GitHub-Datei.)
- `quellcode/` – Spiel-Quellcode inkl. `src/game/startbild.ts`
  und `scripts/test-stufe50.ts`; Root-`src/` daraus synchronisiert.
- `HOTFIXES.md` – Stufe-50-Eintrag oben mit Tests/Offenem.

## Stufe 50
Neuer erster Startbildschirm statt leer/dunkel: Grauwacht/
Marktplatz bei Sonnenaufgang, Berge/Schloss, Held mit Schwert &
Schild, „AURALIS“ + „Produktion von Boses“ im Bild, echter
Weiter-Knopf exakt auf der Bild-Plakette. Gefällt es Rainer nicht,
liegt der Standard als Backup `backup/stufe-49` bereit.

Erhalten: Stufe 49 (Tasche groß, Haus exakt, Dungeon-Teleporter),
Editor v1.8.5, Mapping/Overrides, Cloud, Sprachausgabe.
Offen: Rainers Sichtprüfung Startbild; neue NPCs unvertont;
Mitspieler simuliert.
