// Stufe 39: Editor-Boot + Live-Daten (reine Logik, testbar ohne Browser).
//
// Ursache Stufe 38 „Editor funktioniert überhaupt gar nicht“ (Hauptfehler):
// Die Erkennung war `pathname.endsWith("editor.html")` – die an Ronny
// ausgelieferte Datei heißt aber „Auralis-Editor.html“ (großes E), der
// Browser meldet Downloads außerdem oft als „editor (1).html“. Dann war
// IS_EDITOR_APP=false und die Datei startete als normales Spiel mit
// Splash/Login/Menü statt im Editor. Darum hier: Marker aus dem Build
// (window.__AURALIS_EDITOR_APP / <meta name="auralis-app" content="editor">)
// + großzügige, case-insensitive Dateinamen-Erkennung + ?editor.

export const LIVE_WELT_OVERRIDES_URL =
  "https://geforce008.github.io/RoV/welt-overrides.json";
export const LIVE_EDITOR_URL = "https://geforce008.github.io/RoV/editor.html";

/** Stufe 41: Der Editor hat eine EIGENE Versionsnummer, unabhängig vom
 *  Spiel (GAME_VERSION in sponsors.ts, aktuell v4.7 / Stufe 47).
 *  Editor v1.1 = Kollision bearbeiten, Editor v1.2 = Auto-Kollision-Fix, v1.3 = Bauplan-Katalog, v1.4 = eigene Texturen + Polygon-Editor + Stufe-44-Baupläne, v1.8 = Stufe-47-Baupläne + Bauplan-Fenster 4/Seite, v1.7 = Objekt-Merge, v1.5 = modulares Docking-Layout (Panels ziehen/resizen/Presets, Layout gespeichert)
 *  („🔧 Kollision automatisch reparieren“) + Entkopplung Spiel/Editor.
 *  Die Desktop-App lädt editor.html live von GitHub Pages, Editor-Updates
 *  kommen also ohne Spiel-Update und ohne Launcher-Update an. Der Editor
 *  holt nur die Live-Weltdaten (welt-overrides.json) und veröffentlicht
 *  Änderungen nur dorthin zurück – kein Spiel-Login, keine Cloud, kein
 *  HUD. Regeln zur Entkopplung: KI-ANLEITUNG.md („Spiel und Editor
 *  entkoppelt“). Spiel-Updates ändern diese Version NICHT, Editor-Updates
 *  ändern GAME_VERSION/package.json-Spielversion NICHT. */
export const EDITOR_VERSION = "Editor v1.9.11";
export const EDITOR_VERSION_NUMMER = "1.9.11";

/** Editor-Anwendung? Marker (Build) schlägt alles, sonst Dateiname/?editor. */
export function isEditorAppLocation(
  pathname: string,
  search: string,
  hasMarker = false,
): boolean {
  if (hasMarker) return true;
  try {
    const params = new URLSearchParams(search);
    if (params.has("editor")) {
      const v = (params.get("editor") ?? "").toLowerCase();
      if (v !== "0" && v !== "false" && v !== "nein") return true;
    }
  } catch { /* kaputte Query ignorieren */ }
  let base = pathname;
  try { base = decodeURIComponent(pathname); } catch { /* roh weiter */ }
  base = (base.split(/[\\/]/).pop() ?? "").toLowerCase();
  // editor.html, Auralis-Editor.html, welt-editor.html, editor (1).html,
  // editor-kopie.html – aber nicht z. B. „hudeditor.html“ ohne Trenner
  // mitten im Wort und nicht index.html.
  return /(^|[-_ ])editor(?:[ _(-].*)?\.html?$/.test(base);
}

/** Marker, den build.mjs in editor.html einbaut (überlebt Umbenennen). */
export function hasEditorMarker(win: unknown, doc: unknown): boolean {
  try {
    const w = win as { __AURALIS_EDITOR_APP?: unknown } | null;
    if (w && w.__AURALIS_EDITOR_APP === true) return true;
  } catch { /* egal */ }
  try {
    const d = doc as { querySelector?: (s: string) => { getAttribute?: (n: string) => string | null } | null } | null;
    const meta = d?.querySelector?.('meta[name="auralis-app"]');
    if (meta?.getAttribute?.("content") === "editor") return true;
  } catch { /* egal */ }
  return false;
}

export function isLocalOrigin(hostname: string, protocol = ""): boolean {
  const h = hostname.toLowerCase();
  return protocol === "file:" || h === "" || h === "127.0.0.1" ||
    h === "localhost" || h === "[::1]" || h === "::1";
}

/**
 * Reihenfolge für welt-overrides.json: IMMER zuerst frisch von GitHub
 * Pages (Live-Stand, Änderungen anderer sichtbar) – auch und gerade aus
 * der lokalen Desktop-App (127.0.0.1), wo eine relative URL nur eine
 * eventuell alte lokale Kopie liefern würde. Relative URL nur noch als
 * Offline-Fallback danach (nicht bei file://, dort geht fetch eh nicht).
 */
export function weltOverridesUrls(href: string): string[] {
  const urls = [LIVE_WELT_OVERRIDES_URL];
  try {
    const u = new URL(href);
    if (u.protocol === "http:" || u.protocol === "https:") {
      const rel = new URL("welt-overrides.json", u.href).href;
      if (!urls.includes(rel)) urls.push(rel);
    }
  } catch { /* nur Live-URL */ }
  return urls;
}

export function cacheBustUrl(url: string, now = Date.now()): string {
  return `${url}${url.includes("?") ? "&" : "?"}t=${now}`;
}

export type WeltOverridesInfo = {
  /** Quelle, aus der wirklich geladen wurde (Live-URL oder Fallback). */
  sourceUrl: string;
  live: boolean;
  /** version-Feld der Datei (null = fehlt). */
  version: number | null;
  /** erstellt-Zeitstempel der Datei (ISO) oder null. */
  erstellt: string | null;
  /** Wann wir sie geholt haben (ISO). */
  fetchedAt: string;
  aenderungen: number;
  terrainZellen: number;
  wege: number;
  neueObjekte: number;
  /** Stufe 41: colliderAenderungen in der Datei (0 bei alten Ständen). */
  kollision: number;
  bodenTexturen: number;
  leer: boolean;
  fehler?: string;
};

export function weltOverridesInfo(
  data: unknown,
  sourceUrl: string,
  fetchedAt = new Date(),
): WeltOverridesInfo {
  const d = (data && typeof data === "object" ? data : {}) as {
    version?: unknown; erstellt?: unknown;
    aenderungen?: unknown[]; terrain?: { deltas?: unknown[] };
    wege?: unknown[]; neueObjekte?: unknown[]; colliderAenderungen?: unknown[]; bodenPatches?: unknown[];
  };
  const aenderungen = Array.isArray(d.aenderungen) ? d.aenderungen.length : 0;
  const terrainZellen = Array.isArray(d.terrain?.deltas) ? d.terrain.deltas.length : 0;
  const wege = Array.isArray(d.wege) ? d.wege.length : 0;
  const neueObjekte = Array.isArray(d.neueObjekte) ? d.neueObjekte.length : 0;
  const kollision = Array.isArray(d.colliderAenderungen) ? d.colliderAenderungen.length : 0;
  const bodenTexturen = Array.isArray(d.bodenPatches) ? d.bodenPatches.length : 0;
  return {
    sourceUrl,
    live: sourceUrl.startsWith(LIVE_WELT_OVERRIDES_URL),
    version: typeof d.version === "number" ? d.version : null,
    erstellt: typeof d.erstellt === "string" && d.erstellt ? d.erstellt : null,
    fetchedAt: fetchedAt.toISOString(),
    aenderungen, terrainZellen, wege, neueObjekte, kollision, bodenTexturen,
    leer: aenderungen + terrainZellen + wege + neueObjekte + kollision + bodenTexturen === 0,
  };
}

/** Kurzer deutscher Stand-Text für die Editor-Kopfleiste. */
export function weltOverridesInfoText(info: WeltOverridesInfo | null): string {
  if (!info) return "Live-Daten: noch nicht geladen";
  if (info.fehler) return `Live-Daten: Fehler – ${info.fehler}`;
  const stand = info.erstellt
    ? new Date(info.erstellt).toLocaleString("de-DE", { timeZone: "Europe/Berlin" })
    : "ohne Zeitstempel";
  const geholt = new Date(info.fetchedAt).toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin" });
  const inhalt = info.leer
    ? "leer (Originalwelt)"
    : `${info.aenderungen} Änderungen · ${info.terrainZellen} Terrain · ${info.wege} Wege · ${info.neueObjekte} neu${info.kollision ? ` · ${info.kollision} Kollision` : ""}`;
  return `Live-Daten ${info.live ? "(GitHub Pages)" : "(Fallback, nicht live!)"}` +
    `${info.version !== null ? ` v${info.version}` : ""} · Stand ${stand} · ${inhalt} · geladen ${geholt}`;
}

/** Seite mit Cache-Bust neu laden (Retry / Live-Daten hart neu holen).
 *  editor=1 bleibt gesetzt, damit auch umbenannte Dateien im Editor landen. */
export function reloadUrlWithCacheBust(href: string, now = Date.now()): string {
  try {
    const u = new URL(href);
    u.searchParams.set("editor", "1");
    u.searchParams.set("live", String(now));
    return u.href;
  } catch {
    return cacheBustUrl(href, now);
  }
}
