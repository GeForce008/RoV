// Editor v1.4: Eigene Texturen, Polygon-Deformierung und Eigen-Baupläne.
//
// Reine, testbare Logik ohne THREE-Abhängigkeit: Dieses Modul kennt nur
// Zahlen, Strings und einfache Objekte. Die Engine (THREE) liest die hier
// normalisierten Werte und wendet sie auf Geometrie/Materialien an, die
// Oberfläche (Editor-UI) nutzt Prüfung und Grenzen für ihre Eingaben.
// Dadurch lassen sich alle Regeln hier mit bun testen
// (scripts/test-editor-extras.ts), ohne Spiel oder Browser zu starten.
//
// Festlegungen, auf die sich UI und Engine verlassen können:
//   - Texturen werden als Data-URL (Base64) gespeichert; die Byte-Größe
//     ist die Größe der dekodierten Bilddatei, nicht der Base64-Text.
//   - PolygonDeform beschreibt eine Verformung relativ zur Bounding-Box
//     (BBox) des Objekts, siehe deformierePunkt für die genaue Reihenfolge.
//   - Alle Normalisierungs-/Clamp-Funktionen geben NEUE Objekte zurück
//     und verändern ihre Eingabe nicht; kaputte Werte (NaN, fehlende
//     Felder aus altem JSON) fallen auf sichere Standardwerte zurück.

/** Eine vom Nutzer hochgeladene Textur (im Editor gespeichert). */
export type EditorTextur = {
  id: string;
  name: string;
  /** Bild als Data-URL, z. B. "data:image/png;base64,…". */
  dataUrl: string;
  /** Bildbreite in Pixeln. */
  breite: number;
  /** Bildhöhe in Pixeln. */
  hoehe: number;
  /** Größe der dekodierten Bilddatei in Bytes (siehe texturBytesAusDataUrl). */
  bytes: number;
};

/** Wie eine Textur auf ein Objekt oder auf den Boden angewendet wird. */
export type TexturAnwendung = {
  texturId: string;
  /** Kachelung: 1 = einmal über die Fläche, 4 = 4×4 Wiederholungen. */
  wiederholung: number;
  /** Drehung der Textur in Grad, normalisiert auf [0, 360). */
  drehungGrad: number;
  ziel: "objekt" | "boden";
  /** Nur bei ziel "boden": Radius des bemalten Bodenbereichs in Metern. */
  radius?: number;
};

/** Verschiebung einer BBox-Ecke in Metern (Polygon-Werkzeug). */
export type EckenVersatz = { dx: number; dy: number; dz: number };

/**
 * Verformung eines Objekts relativ zu seiner Bounding-Box.
 * Standard (keine Verformung) liefert standardPolygon().
 */
export type PolygonDeform = {
  /** Streckung in X um die BBox-Mitte (1 = unverändert). */
  streckX: number;
  /** Streckung in Y ab BBox-Boden/minY (1 = unverändert, Boden bleibt). */
  streckY: number;
  /** Streckung in Z um die BBox-Mitte (1 = unverändert). */
  streckZ: number;
  /** Neigung: X-Verschiebung je Meter Höhe über dem BBox-Boden
   *  (0.5 = oberes Ende eines 4 m hohen Objekts wandert 2 m in +X). */
  neigungX: number;
  /** Neigung: Z-Verschiebung je Meter Höhe über dem BBox-Boden. */
  neigungZ: number;
  /** Verdrehung um die Y-Achse durch die BBox-Mitte in Grad;
   *  unten 0, oben der volle Winkel, dazwischen proportional zur Höhe. */
  verdrehungGrad: number;
  /** Wölbung: relative Aufweitung in X/Z, am stärksten auf halber Höhe
   *  (0.2 = +20 % Abstand zur Mitte in der Mitte, 0 an Boden/Decke). */
  woelbung: number;
  /**
   * Versatz der 8 BBox-Ecken in Metern, trilinear auf alle Punkte
   * verteilt. Reihenfolge: Index = (x?1:0) + (y?2:0) + (z?4:0), also
   * 0 = (minX,minY,minZ), 1 = (maxX,minY,minZ), 2 = (minX,maxY,minZ),
   * 3 = (maxX,maxY,minZ), 4 = (minX,minY,maxZ), 5 = (maxX,minY,maxZ),
   * 6 = (minX,maxY,maxZ), 7 = (maxX,maxY,maxZ).
   */
  ecken: EckenVersatz[];
};

/**
 * Ein vom Nutzer gespeicherter eigener Bauplan: verweist auf einen
 * vorhandenen Bauplan (bauplanId) und merkt sich optional die dafür
 * gewählte Textur-Anwendung und/oder Polygon-Deformierung.
 */
export type EigenBauplan = {
  id: string;
  name: string;
  bauplanId: string;
  textur?: TexturAnwendung;
  polygon?: PolygonDeform;
};

/** Punkt im Objekt-/Welt-Raum (Meter). */
export type Punkt3 = { x: number; y: number; z: number };

/** Achsenparallele Bounding-Box (Meter), min <= max je Achse. */
export type BBox3 = {
  minX: number; minY: number; minZ: number;
  maxX: number; maxY: number; maxZ: number;
};

/** Ergebnis von texturPruefen. */
export type TexturPruefung = {
  ok: boolean;
  /** Grund, warum die Textur abgelehnt wird (nur wenn ok = false). */
  fehler?: string;
  /** Hinweis, die Textur wird trotzdem angenommen (nur wenn ok = true). */
  warnung?: string;
  /** Dekodierte Dateigröße in Bytes (0, wenn nicht ermittelbar). */
  bytes: number;
};

/** Harte Obergrenze je Textur: darüber wird der Upload abgelehnt.
 *  900 KB halten Export/welt-overrides.json und Ladezeit im Rahmen. */
export const TEXTUR_MAX_BYTES = 900_000;

/** Ab hier gibt es eine Warnung (groß, aber noch erlaubt). */
export const TEXTUR_WARN_BYTES = 500_000;

/** Größte erlaubte Kantenlänge (Breite oder Höhe) in Pixeln. */
export const TEXTUR_MAX_KANTE = 4096;

/** Ab dieser Kantenlänge wird gewarnt (groß, aber noch erlaubt). */
export const TEXTUR_WARN_KANTE = 2048;

/** Standard-Radius für Boden-Texturen in Metern (wenn keiner gesetzt ist). */
export const TEXTUR_BODEN_STANDARD_RADIUS = 8;

/** Erlaubte Wertebereiche der Polygon-Deformierung (für UI-Regler + Clamp). */
export const POLYGON_GRENZEN = {
  streckMin: 0.2,
  streckMax: 3,
  neigungMin: -1.5,
  neigungMax: 1.5,
  verdrehungMinGrad: -180,
  verdrehungMaxGrad: 180,
  woelbungMin: -0.9,
  woelbungMax: 2,
  eckenMin: -3,
  eckenMax: 3,
} as const;

// ── Kleine Helfer ────────────────────────────────────────────────────────────

/** Endliche Zahl oder Ersatzwert (fängt NaN/Infinity/undefined ab). */
function endlich(wert: unknown, ersatz: number): number {
  return typeof wert === "number" && Number.isFinite(wert) ? wert : ersatz;
}

function clamp(wert: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, wert));
}

/** Auf 4 Nachkommastellen runden (hält gespeichertes JSON klein), -0 -> 0. */
function r4(wert: number): number {
  const gerundet = Math.round(wert * 10_000) / 10_000;
  return gerundet === 0 ? 0 : gerundet;
}

/** Byte-Zahl lesbar für deutsche Meldungen, z. B. "850 KB" / "1,2 MB". */
function bytesLesbar(bytes: number): string {
  if (bytes < 1000) return `${bytes} Byte`;
  if (bytes < 1_000_000) return `${Math.round(bytes / 1000)} KB`;
  return `${(bytes / 1_000_000).toFixed(1).replace(".", ",")} MB`;
}

// ── Polygon-Deformierung: Standard, Prüfung, Clamp ──────────────────────────

/** Keine Verformung. Jeder Aufruf liefert frische Objekte (kein Teilen). */
export function standardPolygon(): PolygonDeform {
  return {
    streckX: 1,
    streckY: 1,
    streckZ: 1,
    neigungX: 0,
    neigungZ: 0,
    verdrehungGrad: 0,
    woelbung: 0,
    ecken: Array.from({ length: 8 }, () => ({ dx: 0, dy: 0, dz: 0 })),
  };
}

/**
 * Werte in die erlaubten Bereiche zwingen und fehlende/kaputte Felder
 * (z. B. aus altem JSON) mit Standardwerten füllen. Das Ergebnis hat
 * immer genau 8 Ecken. Die Eingabe wird nicht verändert.
 */
export function clampPolygon(
  p: Partial<PolygonDeform> | null | undefined,
): PolygonDeform {
  const g = POLYGON_GRENZEN;
  const eckenEingabe = Array.isArray(p?.ecken) ? p.ecken : [];
  return {
    streckX: r4(clamp(endlich(p?.streckX, 1), g.streckMin, g.streckMax)),
    streckY: r4(clamp(endlich(p?.streckY, 1), g.streckMin, g.streckMax)),
    streckZ: r4(clamp(endlich(p?.streckZ, 1), g.streckMin, g.streckMax)),
    neigungX: r4(clamp(endlich(p?.neigungX, 0), g.neigungMin, g.neigungMax)),
    neigungZ: r4(clamp(endlich(p?.neigungZ, 0), g.neigungMin, g.neigungMax)),
    verdrehungGrad: r4(clamp(
      endlich(p?.verdrehungGrad, 0), g.verdrehungMinGrad, g.verdrehungMaxGrad)),
    woelbung: r4(clamp(endlich(p?.woelbung, 0), g.woelbungMin, g.woelbungMax)),
    ecken: Array.from({ length: 8 }, (_, i) => {
      const e = eckenEingabe[i];
      return {
        dx: r4(clamp(endlich(e?.dx, 0), g.eckenMin, g.eckenMax)),
        dy: r4(clamp(endlich(e?.dy, 0), g.eckenMin, g.eckenMax)),
        dz: r4(clamp(endlich(e?.dz, 0), g.eckenMin, g.eckenMax)),
      };
    }),
  };
}

/**
 * Ist das (bis auf eine kleine Toleranz) die unverformte Standardform?
 * null/undefined zählt als Standard (keine Deformierung gespeichert).
 * Damit kann der Export Standard-Polygone weglassen statt sie zu speichern.
 */
export function polygonIstStandard(
  p: Partial<PolygonDeform> | null | undefined,
  toleranz = 1e-6,
): boolean {
  if (p == null) return true;
  const c = clampPolygon(p);
  const nah = (a: number, b: number) => Math.abs(a - b) <= toleranz;
  return nah(c.streckX, 1) && nah(c.streckY, 1) && nah(c.streckZ, 1)
    && nah(c.neigungX, 0) && nah(c.neigungZ, 0)
    && nah(c.verdrehungGrad, 0) && nah(c.woelbung, 0)
    && c.ecken.every((e) => nah(e.dx, 0) && nah(e.dy, 0) && nah(e.dz, 0));
}

/**
 * Einen Punkt nach der Deformierung verschieben.
 *
 * Reihenfolge (bewusst so festgelegt, damit UI-Vorschau und Engine
 * dasselbe Ergebnis bekommen):
 *   1. Streckung: X/Z um die BBox-Mitte, Y ab dem BBox-Boden (minY),
 *      damit das Objekt auf dem Boden stehen bleibt.
 *   2. Wölbung: Abstand zur BBox-Mitte in X/Z mal
 *      (1 + woelbung * sin(pi * Höhenanteil)) – 0 an Boden und Decke,
 *      maximal auf halber Höhe.
 *   3. Verdrehung um die Y-Achse durch die BBox-Mitte, Winkel
 *      verdrehungGrad * Höhenanteil (unten 0, oben voll).
 *   4. Neigung: X/Z-Verschiebung proportional zur (gestreckten) Höhe
 *      über dem BBox-Boden.
 *   5. Ecken-Versatz trilinear: Jede der 8 Ecken zieht den Punkt mit
 *      ihrem Versatz, gewichtet nach der Lage des Punktes in der BBox
 *      (an einer Ecke wirkt nur diese Ecke, in der Mitte alle zu 1/8).
 *
 * Höhenanteil und Ecken-Gewichte kommen aus der Lage des ORIGINAL-Punkts
 * in der BBox (auf [0,1] begrenzt). Eine entartete BBox (Breite/Höhe 0)
 * liefert trotzdem endliche Werte: Höhenanteil dann 0, X/Z-Anteil 0,5.
 */
export function deformierePunkt(
  p: Punkt3,
  bbox: BBox3,
  deform: Partial<PolygonDeform> | null | undefined,
): Punkt3 {
  const d = clampPolygon(deform);

  // BBox säubern: endliche Werte, min <= max je Achse.
  const minX = Math.min(endlich(bbox?.minX, 0), endlich(bbox?.maxX, 0));
  const maxX = Math.max(endlich(bbox?.minX, 0), endlich(bbox?.maxX, 0));
  const minY = Math.min(endlich(bbox?.minY, 0), endlich(bbox?.maxY, 0));
  const maxY = Math.max(endlich(bbox?.minY, 0), endlich(bbox?.maxY, 0));
  const minZ = Math.min(endlich(bbox?.minZ, 0), endlich(bbox?.maxZ, 0));
  const maxZ = Math.max(endlich(bbox?.minZ, 0), endlich(bbox?.maxZ, 0));
  const mitteX = (minX + maxX) / 2;
  const mitteZ = (minZ + maxZ) / 2;

  const px = endlich(p?.x, mitteX);
  const py = endlich(p?.y, minY);
  const pz = endlich(p?.z, mitteZ);

  // Lage des Original-Punkts in der BBox, je Achse 0..1.
  const anteil = (wert: number, min: number, max: number, ersatz: number) =>
    max > min ? clamp((wert - min) / (max - min), 0, 1) : ersatz;
  const u = anteil(px, minX, maxX, 0.5);
  const v = anteil(py, minY, maxY, 0); // Höhenanteil: 0 Boden, 1 Decke
  const w = anteil(pz, minZ, maxZ, 0.5);

  // 1. Streckung (X/Z um die Mitte, Y ab Boden).
  let x = mitteX + (px - mitteX) * d.streckX;
  let y = minY + (py - minY) * d.streckY;
  let z = mitteZ + (pz - mitteZ) * d.streckZ;

  // 2. Wölbung um die Mitte, stärkste Wirkung auf halber Höhe.
  if (d.woelbung !== 0) {
    const faktor = 1 + d.woelbung * Math.sin(Math.PI * v);
    x = mitteX + (x - mitteX) * faktor;
    z = mitteZ + (z - mitteZ) * faktor;
  }

  // 3. Verdrehung um die Y-Achse durch die Mitte, proportional zur Höhe.
  if (d.verdrehungGrad !== 0 && v !== 0) {
    const winkel = (d.verdrehungGrad * v * Math.PI) / 180;
    const cos = Math.cos(winkel);
    const sin = Math.sin(winkel);
    const dx = x - mitteX;
    const dz = z - mitteZ;
    x = mitteX + dx * cos - dz * sin;
    z = mitteZ + dx * sin + dz * cos;
  }

  // 4. Neigung proportional zur gestreckten Höhe über dem Boden.
  const hoehe = y - minY;
  x += d.neigungX * hoehe;
  z += d.neigungZ * hoehe;

  // 5. Ecken-Versatz trilinear (Reihenfolge siehe PolygonDeform.ecken).
  let eckenX = 0;
  let eckenY = 0;
  let eckenZ = 0;
  for (let i = 0; i < 8; i++) {
    const gewicht = ((i & 1) !== 0 ? u : 1 - u)
      * ((i & 2) !== 0 ? v : 1 - v)
      * ((i & 4) !== 0 ? w : 1 - w);
    if (gewicht === 0) continue;
    const ecke = d.ecken[i]!;
    eckenX += gewicht * ecke.dx;
    eckenY += gewicht * ecke.dy;
    eckenZ += gewicht * ecke.dz;
  }

  return { x: x + eckenX, y: y + eckenY, z: z + eckenZ };
}

// ── Texturen: Größe, Prüfung, Anwendung ─────────────────────────────────────

/**
 * Dekodierte Dateigröße einer Data-URL in Bytes, ohne sie zu dekodieren:
 * Base64 braucht 4 Zeichen für 3 Bytes, "=" am Ende ist Füllung.
 * Nicht-Base64-Data-URLs werden prozent-dekodiert gemessen.
 * Alles andere (keine Data-URL, kaputtes Base64) ergibt 0.
 */
export function texturBytesAusDataUrl(dataUrl: string): number {
  if (typeof dataUrl !== "string") return 0;
  const komma = dataUrl.indexOf(",");
  if (!dataUrl.startsWith("data:") || komma < 0) return 0;
  const kopf = dataUrl.slice(5, komma).toLowerCase();
  const daten = dataUrl.slice(komma + 1);

  if (kopf.split(";").includes("base64")) {
    const bereinigt = daten.replace(/\s+/g, "");
    // Nur gültiges Base64 (inkl. URL-sicherer Zeichen - und _) zählen.
    if (bereinigt.length === 0 || !/^[A-Za-z0-9+/=_-]+$/.test(bereinigt)) return 0;
    const fuellung = bereinigt.endsWith("==") ? 2
      : bereinigt.endsWith("=") ? 1 : 0;
    // "=" darf nur als Füllung am Ende stehen.
    if (bereinigt.slice(0, bereinigt.length - fuellung).includes("=")) return 0;
    return Math.max(0, Math.floor((bereinigt.length * 3) / 4) - fuellung);
  }

  try {
    return new TextEncoder().encode(decodeURIComponent(daten)).length;
  } catch {
    return 0;
  }
}

/** Erlaubte Bildformate für Editor-Texturen (kein SVG: Skript-Risiko). */
const TEXTUR_MIME_TYPEN = new Set([
  "image/png", "image/jpeg", "image/webp", "image/gif", "image/avif",
]);

/**
 * Eine hochgeladene Textur prüfen, bevor sie gespeichert wird.
 * Liefert entweder ok=true (ggf. mit Warnung) oder ok=false mit
 * deutschem Fehlertext für die Oberfläche.
 */
export function texturPruefen(eingabe: {
  name: string;
  dataUrl: string;
  breite: number;
  hoehe: number;
}): TexturPruefung {
  const name = typeof eingabe?.name === "string" ? eingabe.name.trim() : "";
  const dataUrl = typeof eingabe?.dataUrl === "string" ? eingabe.dataUrl : "";
  const bytes = texturBytesAusDataUrl(dataUrl);
  const fehler = (text: string): TexturPruefung => ({ ok: false, fehler: text, bytes });

  if (!name) return fehler("Bitte einen Namen für die Textur eingeben.");
  if (name.length > 80) {
    return fehler("Der Name ist zu lang (höchstens 80 Zeichen).");
  }

  const komma = dataUrl.indexOf(",");
  const mime = komma >= 0 && dataUrl.startsWith("data:")
    ? dataUrl.slice(5, komma).split(";")[0]!.trim().toLowerCase()
    : "";
  if (!TEXTUR_MIME_TYPEN.has(mime)) {
    return fehler("Nur Bilder als PNG, JPG, WebP, GIF oder AVIF sind erlaubt.");
  }
  if (bytes <= 0) {
    return fehler("Die Bilddatei konnte nicht gelesen werden.");
  }
  if (bytes > TEXTUR_MAX_BYTES) {
    return fehler(
      `Die Textur ist zu groß (${bytesLesbar(bytes)}). `
      + `Erlaubt sind höchstens ${bytesLesbar(TEXTUR_MAX_BYTES)} – `
      + "bitte kleiner exportieren (z. B. JPG/WebP oder weniger Pixel).",
    );
  }

  const breite = endlich(eingabe?.breite, 0);
  const hoehe = endlich(eingabe?.hoehe, 0);
  if (breite < 1 || hoehe < 1) {
    return fehler("Die Bildgröße konnte nicht ermittelt werden.");
  }
  if (breite > TEXTUR_MAX_KANTE || hoehe > TEXTUR_MAX_KANTE) {
    return fehler(
      `Das Bild ist zu groß (${Math.round(breite)}×${Math.round(hoehe)} Pixel). `
      + `Erlaubt sind höchstens ${TEXTUR_MAX_KANTE}×${TEXTUR_MAX_KANTE} Pixel.`,
    );
  }

  const warnungen: string[] = [];
  if (bytes > TEXTUR_WARN_BYTES) {
    warnungen.push(
      `Die Textur ist recht groß (${bytesLesbar(bytes)}) und macht `
      + "Export und Ladezeit schwerer.");
  }
  if (breite > TEXTUR_WARN_KANTE || hoehe > TEXTUR_WARN_KANTE) {
    warnungen.push(
      `Das Bild ist sehr groß (${Math.round(breite)}×${Math.round(hoehe)} Pixel); `
      + `${TEXTUR_WARN_KANTE} Pixel Kantenlänge reichen meist völlig.`);
  }
  return warnungen.length > 0
    ? { ok: true, warnung: warnungen.join(" "), bytes }
    : { ok: true, bytes };
}

/**
 * Eine Textur-Anwendung in sichere Werte bringen (UI-Eingaben und
 * gespeichertes JSON gleichermaßen):
 *   - wiederholung auf [0.1, 64] begrenzt, Standard 1
 *   - drehungGrad auf [0, 360) normalisiert (370 -> 10, -90 -> 270)
 *   - ziel nur "boden" oder (sonst) "objekt"
 *   - radius nur bei "boden" vorhanden, auf [0.5, 100] begrenzt,
 *     Standard TEXTUR_BODEN_STANDARD_RADIUS; bei "objekt" weggelassen
 * Die Eingabe wird nicht verändert.
 */
export function texturAnwendungNormalisieren(
  a: Partial<TexturAnwendung> | null | undefined,
): TexturAnwendung {
  const ziel: TexturAnwendung["ziel"] = a?.ziel === "boden" ? "boden" : "objekt";
  const wiederholungRoh = endlich(a?.wiederholung, 1);
  const drehungRoh = endlich(a?.drehungGrad, 0);
  const ergebnis: TexturAnwendung = {
    texturId: typeof a?.texturId === "string" ? a.texturId.trim() : "",
    wiederholung: r4(clamp(wiederholungRoh > 0 ? wiederholungRoh : 1, 0.1, 64)),
    drehungGrad: r4(((drehungRoh % 360) + 360) % 360),
    ziel,
  };
  if (ziel === "boden") {
    const radiusRoh = endlich(a?.radius, TEXTUR_BODEN_STANDARD_RADIUS);
    ergebnis.radius = r4(clamp(
      radiusRoh > 0 ? radiusRoh : TEXTUR_BODEN_STANDARD_RADIUS, 0.5, 100));
  }
  return ergebnis;
}

// ── Eigen-Baupläne: eindeutige ID aus dem Namen ─────────────────────────────

/**
 * Aus einem Namen eine freie ID für einen Eigen-Bauplan bauen:
 * "eigen-" + kleingeschriebener Name mit Umlauten ausgeschrieben
 * (ä->ae, ö->oe, ü->ue, ß->ss), alles andere wird zu "-".
 * Ist die ID schon vergeben (vorhandenIds, Groß-/Kleinschreibung egal),
 * wird -2, -3, … angehängt. Leerer Name ergibt "eigen-bauplan".
 * Die ID ist höchstens 56 Zeichen lang.
 */
export function eigenBauplanId(
  name: string,
  vorhandenIds: Iterable<string>,
): string {
  const slug = (typeof name === "string" ? name : "")
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // übrige Akzente entfernen (é -> e)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/g, "");
  const basis = `eigen-${slug || "bauplan"}`;

  const vorhanden = new Set<string>();
  for (const id of vorhandenIds ?? []) {
    if (typeof id === "string") vorhanden.add(id.toLowerCase());
  }
  if (!vorhanden.has(basis)) return basis;
  for (let n = 2; ; n++) {
    const kandidat = `${basis}-${n}`;
    if (!vorhanden.has(kandidat)) return kandidat;
  }
}
