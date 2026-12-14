# Auralis – Texturen (eigener Ort für beide KIs)

Hier liegen alle Texturen des Spiels an **einem Ort**, damit beide KIs
(Ronnys und deinemama677s) gezielt daran arbeiten können, ohne die große
Spieldatei anzufassen. Ronny hat dazu eine eigene Idee – dieser Ordner ist
die Vorbereitung dafür.

> **Stand Stufe 24:** Die Texturen sind in `src/game/engine.ts`
> verdrahtet (Boden/Wege/Häuser/Dächer/Gras) und werden beim
> Einzeldatei-Build als Data-URI eingebettet (Plugin in `build.mjs`),
> damit Web-Version und PC-Launcher eine Datei bleiben. Prozedurale
> Canvas-Texturen bleiben Fallback. Poliigon-Prüfung Stufe 24: 4 neue
> Gratis-Sets gefunden (Holzschindeln, Sand, Rinde, Leder), Download
> braucht inzwischen ein kostenloses Konto; Lizenz verbietet
> Weitergabe in extrahierbarer Form / Open Source – vor Einbau neuer
> Poliigon-Sets bewusst entscheiden.

## Datei-Index: Welche Textur wofür?

### `boden/` – Wege und Plätze

| Set | Wofür |
|---|---|
| `dirt` | Erdwege, Trampelpfade, Acker |
| `gravel` | Kieswege, Hofplätze |
| `cobble` | Kopfsteinpflaster in Städten/Dörfern |

### `natur/` – Landschaft

| Set | Wofür |
|---|---|
| `grass` | Wiesen und Gelände-Grundfläche |

### `gebaeude/` – Häuser und Bauwerke

| Set | Wofür |
|---|---|
| `brick` | Ziegelwände |
| `plaster` | Verputzte Hauswände (Fachwerk-Füllung) |
| `stone` | Steinmauern, Festung, Keller, Dungeon |
| `planks` | Holzplanken: Türen, Zäune, Stege, Böden |
| `roof` | Dachziegel |
| `metal` | Metall: Tore, Beschläge, Gitter |

Bewusst **nicht** dabei: Asphalt und Beton (passen nicht ins
mittelalterliche Auralis).

## Namensregel

Jedes Set besteht aus drei Dateien (PBR):

```text
<name>_diff.jpg    Farbe (das eigentliche Bild)
<name>_nor.jpg     Normal-Map (Oberflächen-Relief, Licht/Schatten)
<name>_rough.jpg   Roughness-Map (matt oder glänzend)
```

- Größe: **512 × 512 Pixel**, Format **JPG** (Qualität ca. 80).
- Name kleingeschrieben, englisch, ohne Leerzeichen (z. B. `cobble`).
- Ablage im passenden Kategorie-Ordner (`boden/`, `natur/`, `gebaeude/`).

## Quelle und Lizenz

Die ersten Sets stammen aus dem Supernatural-Neubau (Stufe 2, dort
heruntergeladen von **Poliigon Free** bzw. **Poly Haven**), hier auf
512 × 512 verkleinert. Vor dem Live-Einbau die Lizenz je Set noch einmal
prüfen und hier eintragen. Für jede neue Textur gilt: **Quelle und Lizenz
in dieser Datei notieren** (woher, welche Lizenz, Datum).

| Set | Quelle | Lizenz |
|---|---|---|
| alle oben | Poliigon Free / Poly Haven (über Supernatural Stufe 2) | vor Live-Einbau je Set prüfen |

## Neue Textur hinzufügen (Schritt für Schritt)

1. Drei Dateien nach Namensregel erstellen (512 × 512, JPG) und in den
   Kategorie-Ordner legen.
2. Eintrag in `quellcode/src/game/texturen.ts` ergänzen (Manifest:
   Name, Kategorie, Pfade, Wiederholung).
3. Zeile in diesem Datei-Index ergänzen (wofür + Quelle/Lizenz).
4. Eintrag in `HOTFIXES.md` im Repo-Root (Datum, wer, was, warum).
5. Schutzregel beachten: Basis-SHA notieren, Head vor Upload erneut
   prüfen (`KI-ANLEITUNG.md`).

## Offen

- Sichtprüfung im Spiel (Nahtstellen, Skalierung, FPS) durch Ronny.
- Optional neue Sets (Holzschindeln/Sand/Rinde/Leder von Poliigon,
  Konto nötig, Lizenz beachten) oder CC0-Alternativen (Poly Haven).
