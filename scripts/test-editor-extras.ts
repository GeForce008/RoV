// Editor v1.4: Tests für editorExtras.ts (reine Logik, ohne THREE).
// Ausführen: cd quellcode && bun scripts/test-editor-extras.ts
import {
  clampPolygon, deformierePunkt, eigenBauplanId, POLYGON_GRENZEN,
  polygonIstStandard, standardPolygon, TEXTUR_BODEN_STANDARD_RADIUS,
  TEXTUR_MAX_BYTES, TEXTUR_MAX_KANTE, TEXTUR_WARN_BYTES, TEXTUR_WARN_KANTE,
  texturAnwendungNormalisieren, texturBytesAusDataUrl, texturPruefen,
  type BBox3, type EigenBauplan, type EditorTextur, type PolygonDeform,
  type TexturAnwendung,
} from "../src/game/editorExtras";

let fails = 0;
const check = (name: string, ok: boolean) => {
  console.log(`${ok ? "✔" : "✘ FAIL"} ${name}`);
  if (!ok) fails++;
};
const nah = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol;
const punktNah = (
  p: { x: number; y: number; z: number },
  x: number, y: number, z: number,
) => nah(p.x, x, 1e-9) && nah(p.y, y, 1e-9) && nah(p.z, z, 1e-9);

// ── Konstanten ───────────────────────────────────────────────────────────────
check("TEXTUR_MAX_BYTES = 900_000", TEXTUR_MAX_BYTES === 900_000);
check("Warn-Grenze unter Max-Grenze",
  TEXTUR_WARN_BYTES > 0 && TEXTUR_WARN_BYTES < TEXTUR_MAX_BYTES);
check("Kanten-Grenzen sinnvoll",
  TEXTUR_WARN_KANTE > 0 && TEXTUR_WARN_KANTE < TEXTUR_MAX_KANTE);

// ── standardPolygon / polygonIstStandard / clampPolygon ─────────────────────
const std = standardPolygon();
check("Standard: Streckung 1, Rest 0, 8 Ecken",
  std.streckX === 1 && std.streckY === 1 && std.streckZ === 1
  && std.neigungX === 0 && std.neigungZ === 0 && std.verdrehungGrad === 0
  && std.woelbung === 0 && std.ecken.length === 8
  && std.ecken.every((e) => e.dx === 0 && e.dy === 0 && e.dz === 0));
check("Standard ist Standard", polygonIstStandard(std));
check("null/undefined ist Standard",
  polygonIstStandard(null) && polygonIstStandard(undefined));
check("leeres Objekt ist Standard", polygonIstStandard({}));
check("verdreht ist nicht Standard",
  !polygonIstStandard({ ...standardPolygon(), verdrehungGrad: 10 }));
const eckeGeaendert = standardPolygon();
eckeGeaendert.ecken[7] = { dx: 0.5, dy: 0, dz: 0 };
check("eine Ecke versetzt ist nicht Standard", !polygonIstStandard(eckeGeaendert));
check("innerhalb Toleranz ist Standard",
  polygonIstStandard({ ...standardPolygon(), streckX: 1 + 1e-7 }));
// Frische Objekte: Änderung an einem Standard darf den nächsten nicht treffen.
const stdA = standardPolygon();
stdA.ecken[0]!.dx = 99;
check("standardPolygon liefert frische Ecken",
  standardPolygon().ecken[0]!.dx === 0 && stdA.ecken[1]!.dx === 0);

const geclamp = clampPolygon({
  streckX: 99, streckY: 0, streckZ: Number.NaN,
  neigungX: -99, neigungZ: 0.25, verdrehungGrad: 720, woelbung: -99,
  ecken: [{ dx: 99, dy: -99, dz: 1 }],
});
check("Clamp: Streckung an Grenzen",
  geclamp.streckX === POLYGON_GRENZEN.streckMax
  && geclamp.streckY === POLYGON_GRENZEN.streckMin
  && geclamp.streckZ === 1); // NaN -> Standard
check("Clamp: Neigung/Verdrehung/Wölbung an Grenzen",
  geclamp.neigungX === POLYGON_GRENZEN.neigungMin
  && geclamp.neigungZ === 0.25
  && geclamp.verdrehungGrad === POLYGON_GRENZEN.verdrehungMaxGrad
  && geclamp.woelbung === POLYGON_GRENZEN.woelbungMin);
check("Clamp: Ecken auf 8 aufgefüllt und begrenzt",
  geclamp.ecken.length === 8
  && geclamp.ecken[0]!.dx === POLYGON_GRENZEN.eckenMax
  && geclamp.ecken[0]!.dy === POLYGON_GRENZEN.eckenMin
  && geclamp.ecken[0]!.dz === 1
  && geclamp.ecken[7]!.dx === 0);
check("Clamp: zu viele Ecken werden abgeschnitten",
  clampPolygon({
    ecken: Array.from({ length: 12 }, () => ({ dx: 1, dy: 1, dz: 1 })),
  }).ecken.length === 8);
check("Clamp: null ergibt Standard", polygonIstStandard(clampPolygon(null)));
const eingabe: PolygonDeform = { ...standardPolygon(), streckX: 99 };
clampPolygon(eingabe);
check("Clamp verändert die Eingabe nicht", eingabe.streckX === 99);

// ── texturBytesAusDataUrl ────────────────────────────────────────────────────
// "TWFu" = "Man" (3 Byte), "TWE=" = "Ma" (2), "TQ==" = "M" (1).
check("Base64 ohne Füllung", texturBytesAusDataUrl("data:image/png;base64,TWFu") === 3);
check("Base64 mit einer Füllung", texturBytesAusDataUrl("data:image/png;base64,TWE=") === 2);
check("Base64 mit zwei Füllungen", texturBytesAusDataUrl("data:image/png;base64,TQ==") === 1);
check("Base64 mit Leerraum/Zeilenumbruch",
  texturBytesAusDataUrl("data:image/png;base64,TW\nFu") === 3);
check("keine Data-URL ergibt 0", texturBytesAusDataUrl("https://x.de/a.png") === 0);
check("kaputtes Base64 ergibt 0",
  texturBytesAusDataUrl("data:image/png;base64,!!!") === 0
  && texturBytesAusDataUrl("data:image/png;base64,TW=Fu") === 0
  && texturBytesAusDataUrl("data:image/png;base64,") === 0);
check("Nicht-Base64-Data-URL wird gemessen",
  texturBytesAusDataUrl("data:text/plain,Hallo") === 5
  && texturBytesAusDataUrl("data:text/plain,%C3%A4") === 2); // ä = 2 Byte UTF-8

// ── texturPruefen ────────────────────────────────────────────────────────────
const kleineTextur = "data:image/png;base64," + "A".repeat(400); // 300 Byte
const okPruefung = texturPruefen({
  name: "Steinwand", dataUrl: kleineTextur, breite: 512, hoehe: 512,
});
check("kleine PNG-Textur ok ohne Warnung",
  okPruefung.ok && !okPruefung.warnung && !okPruefung.fehler
  && okPruefung.bytes === 300);
check("leerer Name abgelehnt",
  !texturPruefen({ name: "  ", dataUrl: kleineTextur, breite: 8, hoehe: 8 }).ok);
check("SVG abgelehnt",
  !texturPruefen({
    name: "x", dataUrl: "data:image/svg+xml;base64,PHN2Zz4=", breite: 8, hoehe: 8,
  }).ok);
check("keine Bild-Data-URL abgelehnt",
  !texturPruefen({ name: "x", dataUrl: "Hallo", breite: 8, hoehe: 8 }).ok);
check("unbekannte Bildgröße abgelehnt",
  !texturPruefen({ name: "x", dataUrl: kleineTextur, breite: 0, hoehe: 8 }).ok);
check("zu große Kante abgelehnt",
  !texturPruefen({
    name: "x", dataUrl: kleineTextur,
    breite: TEXTUR_MAX_KANTE + 1, hoehe: 8,
  }).ok);

// Base64-Länge so wählen, dass die Byte-Zahl knapp über der Grenze liegt.
const dataUrlMitBytes = (bytes: number) =>
  "data:image/jpeg;base64," + "A".repeat(Math.ceil(bytes / 3) * 4);
const zuGross = texturPruefen({
  name: "Riesig", dataUrl: dataUrlMitBytes(TEXTUR_MAX_BYTES + 3),
  breite: 512, hoehe: 512,
});
check("über TEXTUR_MAX_BYTES abgelehnt mit Fehlertext",
  !zuGross.ok && !!zuGross.fehler && zuGross.bytes > TEXTUR_MAX_BYTES);
const grossAberOk = texturPruefen({
  name: "Groß", dataUrl: dataUrlMitBytes(TEXTUR_WARN_BYTES + 3),
  breite: 512, hoehe: 512,
});
check("über Warn-Grenze ok mit Warnung",
  grossAberOk.ok && !!grossAberOk.warnung && !grossAberOk.fehler);
const grosseKante = texturPruefen({
  name: "Breit", dataUrl: kleineTextur,
  breite: TEXTUR_WARN_KANTE + 1, hoehe: 64,
});
check("große Kante ok mit Warnung", grosseKante.ok && !!grosseKante.warnung);

// ── texturAnwendungNormalisieren ─────────────────────────────────────────────
const anwStd = texturAnwendungNormalisieren({ texturId: " tex-1 " });
check("Anwendung Standard: Wiederholung 1, Drehung 0, Ziel objekt, kein Radius",
  anwStd.texturId === "tex-1" && anwStd.wiederholung === 1
  && anwStd.drehungGrad === 0 && anwStd.ziel === "objekt"
  && !("radius" in anwStd));
const anwBoden = texturAnwendungNormalisieren({
  texturId: "t", ziel: "boden", wiederholung: 4, drehungGrad: 370,
});
check("Boden-Anwendung: Drehung 370 -> 10, Standard-Radius",
  anwBoden.ziel === "boden" && anwBoden.wiederholung === 4
  && anwBoden.drehungGrad === 10
  && anwBoden.radius === TEXTUR_BODEN_STANDARD_RADIUS);
check("Drehung -90 -> 270",
  texturAnwendungNormalisieren({ texturId: "t", drehungGrad: -90 }).drehungGrad === 270);
check("Wiederholung/Radius begrenzt, ungültiges Ziel -> objekt",
  (() => {
    const a = texturAnwendungNormalisieren({
      texturId: "t", wiederholung: 10_000, ziel: "boden", radius: 10_000,
    });
    const b = texturAnwendungNormalisieren({
      texturId: "t", wiederholung: -5,
      ziel: "himmel" as TexturAnwendung["ziel"], radius: 5,
    });
    return a.wiederholung === 64 && a.radius === 100
      && b.wiederholung === 1 && b.ziel === "objekt" && !("radius" in b);
  })());
const anwEingabe: TexturAnwendung = {
  texturId: "t", wiederholung: 999, drehungGrad: 999, ziel: "boden", radius: 999,
};
texturAnwendungNormalisieren(anwEingabe);
check("Normalisieren verändert die Eingabe nicht", anwEingabe.wiederholung === 999);

// ── deformierePunkt ──────────────────────────────────────────────────────────
// BBox: x/z von -2..2 (Mitte 0,0), y von 0..4 (Boden 0, Decke 4).
const bbox: BBox3 = { minX: -2, minY: 0, minZ: -2, maxX: 2, maxY: 4, maxZ: 2 };
check("Standard-Deform lässt Punkt unverändert",
  punktNah(deformierePunkt({ x: 1, y: 3, z: -1 }, bbox, standardPolygon()),
    1, 3, -1));
check("null-Deform lässt Punkt unverändert",
  punktNah(deformierePunkt({ x: 1, y: 3, z: -1 }, bbox, null), 1, 3, -1));
check("StreckX um die BBox-Mitte",
  punktNah(deformierePunkt({ x: 2, y: 0, z: 0 }, bbox,
    { ...standardPolygon(), streckX: 2 }), 4, 0, 0)
  && punktNah(deformierePunkt({ x: 0, y: 0, z: 0 }, bbox,
    { ...standardPolygon(), streckX: 2 }), 0, 0, 0));
check("StreckY ab Boden: Boden bleibt, Decke steigt",
  punktNah(deformierePunkt({ x: 0, y: 0, z: 0 }, bbox,
    { ...standardPolygon(), streckY: 2 }), 0, 0, 0)
  && punktNah(deformierePunkt({ x: 0, y: 4, z: 0 }, bbox,
    { ...standardPolygon(), streckY: 2 }), 0, 8, 0));
check("Neigung proportional zur Höhe: Boden fest, Decke versetzt",
  punktNah(deformierePunkt({ x: 0, y: 0, z: 0 }, bbox,
    { ...standardPolygon(), neigungX: 0.5, neigungZ: -0.25 }), 0, 0, 0)
  && punktNah(deformierePunkt({ x: 0, y: 4, z: 0 }, bbox,
    { ...standardPolygon(), neigungX: 0.5, neigungZ: -0.25 }), 2, 4, -1)
  && punktNah(deformierePunkt({ x: 0, y: 2, z: 0 }, bbox,
    { ...standardPolygon(), neigungX: 0.5 }), 1, 2, 0));
check("Verdrehung: Boden fest, Decke um 90° um die Mitte gedreht",
  punktNah(deformierePunkt({ x: 2, y: 0, z: 0 }, bbox,
    { ...standardPolygon(), verdrehungGrad: 90 }), 2, 0, 0)
  && punktNah(deformierePunkt({ x: 2, y: 4, z: 0 }, bbox,
    { ...standardPolygon(), verdrehungGrad: 90 }), 0, 4, 2));
check("Verdrehung halbe Höhe = halber Winkel (45°)",
  (() => {
    const p = deformierePunkt({ x: 2, y: 2, z: 0 }, bbox,
      { ...standardPolygon(), verdrehungGrad: 90 });
    return punktNah(p, Math.SQRT2, 2, Math.SQRT2);
  })());
check("Wölbung: Mitte geweitet, Boden/Decke unverändert",
  punktNah(deformierePunkt({ x: 2, y: 2, z: 0 }, bbox,
    { ...standardPolygon(), woelbung: 0.5 }), 3, 2, 0)
  && punktNah(deformierePunkt({ x: 2, y: 0, z: 0 }, bbox,
    { ...standardPolygon(), woelbung: 0.5 }), 2, 0, 0)
  && punktNah(deformierePunkt({ x: 2, y: 4, z: 0 }, bbox,
    { ...standardPolygon(), woelbung: 0.5 }), 2, 4, 0));
// Ecke 7 = (maxX, maxY, maxZ): an dieser Ecke wirkt nur ihr Versatz.
const eckenDeform = standardPolygon();
eckenDeform.ecken[7] = { dx: 1, dy: 0.5, dz: -1 };
check("Ecken-Versatz an der Ecke selbst voll wirksam",
  punktNah(deformierePunkt({ x: 2, y: 4, z: 2 }, bbox, eckenDeform),
    3, 4.5, 1));
check("Ecken-Versatz gegenüberliegende Ecke unberührt",
  punktNah(deformierePunkt({ x: -2, y: 0, z: -2 }, bbox, eckenDeform),
    -2, 0, -2));
check("Ecken-Versatz in der Mitte trilinear zu 1/8",
  punktNah(deformierePunkt({ x: 0, y: 2, z: 0 }, bbox, eckenDeform),
    0.125, 2.0625, -0.125));
// Entartete BBox (alles ein Punkt) darf keine NaN liefern.
const entartet = deformierePunkt(
  { x: 1, y: 1, z: 1 },
  { minX: 1, minY: 1, minZ: 1, maxX: 1, maxY: 1, maxZ: 1 },
  { ...standardPolygon(), verdrehungGrad: 90, neigungX: 1, woelbung: 1 },
);
check("entartete BBox liefert endliche Werte",
  Number.isFinite(entartet.x) && Number.isFinite(entartet.y)
  && Number.isFinite(entartet.z));
check("kaputte Deform-Werte (NaN) verhalten sich wie Standard",
  punktNah(deformierePunkt({ x: 1, y: 2, z: 1 }, bbox,
    { streckX: Number.NaN, verdrehungGrad: Number.NaN }), 1, 2, 1));

// ── eigenBauplanId ───────────────────────────────────────────────────────────
check("einfacher Name", eigenBauplanId("Steinhaus", []) === "eigen-steinhaus");
check("Umlaute und ß ausgeschrieben",
  eigenBauplanId("Großes Übungshaus für Öl", [])
    === "eigen-grosses-uebungshaus-fuer-oel");
check("Sonderzeichen/Leerzeichen zu Bindestrichen, Ränder sauber",
  eigenBauplanId("  Haus!! (neu) -- v2 ", []) === "eigen-haus-neu-v2");
check("leerer Name ergibt eigen-bauplan",
  eigenBauplanId("", []) === "eigen-bauplan"
  && eigenBauplanId("!!!", ["eigen-bauplan"]) === "eigen-bauplan-2");
check("Kollision hängt -2, -3 an (Groß-/Kleinschreibung egal)",
  eigenBauplanId("Haus", ["eigen-haus"]) === "eigen-haus-2"
  && eigenBauplanId("Haus", ["EIGEN-HAUS", "eigen-haus-2"]) === "eigen-haus-3");
check("vorhandene IDs auch als Set",
  eigenBauplanId("Haus", new Set(["eigen-haus"])) === "eigen-haus-2");
check("sehr langer Name wird begrenzt",
  eigenBauplanId("a".repeat(200), []).length <= 56);

// ── Typen zusammen benutzen (wie UI/Engine es speichern würden) ─────────────
const textur: EditorTextur = {
  id: "tex-1", name: "Steinwand", dataUrl: kleineTextur,
  breite: 512, hoehe: 512, bytes: texturBytesAusDataUrl(kleineTextur),
};
const eigen: EigenBauplan = {
  id: eigenBauplanId("Mein Steinhaus", []),
  name: "Mein Steinhaus",
  bauplanId: "haus-stein",
  textur: texturAnwendungNormalisieren({ texturId: textur.id, ziel: "objekt" }),
  polygon: clampPolygon({ streckY: 1.2 }),
};
check("EigenBauplan mit Textur + Polygon zusammengebaut",
  eigen.id === "eigen-mein-steinhaus" && eigen.textur?.texturId === "tex-1"
  && eigen.polygon?.streckY === 1.2 && textur.bytes === 300);

if (fails) { console.error(`\n${fails} Test(s) fehlgeschlagen`); process.exit(1); }
console.log("\nAlle Editor-Extras-Tests bestanden.");
