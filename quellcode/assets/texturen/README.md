# Auralis – Texturen (eigener Ort für beide KIs)

Hier liegen alle Texturen des Spiels an **einem Ort**, damit beide KIs
(Ronnys und deinemama677s) gezielt daran arbeiten können, ohne die große
Spieldatei anzufassen. Ronny hat dazu eine eigene Idee – dieser Ordner ist
die Vorbereitung dafür.

> **Stand:** Die Texturen sind hier nur **bereitgelegt**, noch nicht in
> `src/game/engine.ts` eingebaut. Die Live-Version (`index.html` im
> Repo-Root) ist unverändert. Der Einbau kommt in einer nächsten Stufe:
> Dann lädt `src/game/texturen.ts` die Sets und die Engine nutzt sie
> statt der bisherigen Farbflächen. Beim Einzeldatei-Build
> (`bun run build:einzeldatei`) werden die Texturen in die eine
> Spieldatei eingebettet, damit die Web-Version und der PC-Launcher
> weiter ohne Zusatzdateien laufen.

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

## Was zum Verdrahten noch fehlt (nächste Stufe)

- `engine.ts`: Materialien der Welt/Häuser auf die Sets aus
  `texturen.ts` umstellen (Boden, Wege, Wände, Dächer), Wiederholung
  (Repeat) je Fläche abstimmen.
- Build: Texturen in die Einzeldatei einbetten (Data-URI oder
  Bun-Loader), damit Live-Seite und Launcher eine Datei bleiben.
- Sichtprüfung im Spiel (Nahtstellen, Skalierung, FPS) vor Live.
