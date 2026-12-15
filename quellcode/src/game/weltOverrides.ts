// Stufe 35: Editor direkt veröffentlichen.
// Sicherheitsregel: KEIN GitHub-Token im Code/Repo/Export. Ronny gibt
// seinen fein abgestuften Token einmalig im Editor ein; er liegt nur
// in localStorage dieses Browsers/Launchers und geht nur an api.github.com.

export const GITHUB_TOKEN_KEY = "auralis-github-token-v1";
export const WELT_OVERRIDES_DATEI = "welt-overrides.json";
export const GITHUB_REPO = "GeForce008/RoV";

export type WeltExport = {
  format?: string;
  version?: number;
  erstellt?: string;
  /** Editor- und Spiel-Version getrennt (aktuell Editor v1.2 / Spiel v4.2,
   *  Stufe 42). Gemeinsame Daten Spiel<->Editor nur diese Datei
   *  (welt-overrides.json), Regeln in KI-ANLEITUNG.md. */
  editorVersion?: string;
  spielVersion?: string;
  aenderungen?: unknown[];
  alleObjekte?: unknown[];
  terrain?: { seg?: number; groesse?: number; zellweite?: number; deltas?: unknown[] };
  wege?: { id: string; geaendert?: boolean; neu?: boolean; geloescht?: boolean }[];
  neueObjekte?: unknown[];
  /** Stufe 41: Collider neu/geändert/gelöscht inkl. eigenständiger und
   *  verwaister Collider (siehe colliderEditor.ts). */
  colliderAenderungen?: unknown[];
  /** Editor v1.4: eigene Texturen (Bilddaten), Boden-Patches, Eigen-Baupläne. */
  texturen?: unknown[];
  bodenPatches?: unknown[];
  eigenBauplaene?: unknown[];
};

/** Aus dem Editor-Export die schlanke Override-Datei für alle Spieler
 *  bauen (ohne die riesige alleObjekte-Liste, nur echte Änderungen). */
export function buildWeltOverrides(data: WeltExport, jetzt = new Date()) {
  const wege = (data.wege ?? []).filter((w) => w.geaendert || w.neu || w.geloescht);
  return {
    format: "auralis-welt-overrides",
    // Stufe 41 (Editor v1.1, Auto-Fix Editor v1.2): colliderAenderungen enthält ALLE
    // Collider-Änderungen (neu/geändert/gelöscht, auch eigenständige
    // und verwaiste). aenderungen/neueObjekte enthalten weiter
    // collider[] je Objekt (Stufe 40). Ältere Dateien (Version <= 3,
    // ohne colliderAenderungen) werden weiter gelesen.
    version: 5, // Editor v1.4: + texturen/bodenPatches/eigenBauplaene, textur/polygon je Änderung
    editorVersion: data.editorVersion ?? null,
    spielVersion: data.spielVersion ?? null,
    quelle: "spiel-editor-veroeffentlichung",
    erstellt: jetzt.toISOString(),
    hinweis:
      "Ronnys Editor-Stand aus dem Spiel. Wird beim Spielstart geladen und auf die Welt angewendet " +
      "(Terrain, Objekte, Wege, Collider) – für alle Spieler sichtbar. Nicht löschen/überschreiben ohne Grund. " +
      "Echte Weltkoordinaten (Welt 1,7x), terrain.deltas = Höhenänderung je Rasterzelle, " +
      "collider[] = absolute Kollision je geändertem/neuem Objekt (wandert mit dem Objekt), " +
      "colliderAenderungen = jede Collider-Änderung einzeln (neu/geändert/gelöscht, auch ohne Besitzer).",
    aenderungen: data.aenderungen ?? [],
    terrain: data.terrain ?? { deltas: [] },
    wege,
    neueObjekte: data.neueObjekte ?? [],
    colliderAenderungen: data.colliderAenderungen ?? [],
    texturen: data.texturen ?? [],
    bodenPatches: data.bodenPatches ?? [],
    eigenBauplaene: data.eigenBauplaene ?? [],
  };
}

export function weltOverridesLeer(data: unknown): boolean {
  if (!data || typeof data !== "object") return true;
  const d = data as WeltExport;
  return !(d.aenderungen?.length || d.terrain?.deltas?.length || d.wege?.length || d.neueObjekte?.length || d.colliderAenderungen?.length || d.bodenPatches?.length);
}

/** UTF-8-sicher Base64 (GitHub Contents-API verlangt Base64). */
export function base64Utf8(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK)
    bin += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  return btoa(bin);
}

export type GithubUploadResult =
  | { ok: true; commitUrl: string; message: string }
  | { ok: false; message: string };

type FetchFn = typeof fetch;

/** welt-overrides.json per GitHub Contents-API hochladen (anlegen oder
 *  ersetzen). Token kommt vom Aufrufer, wird hier nie gespeichert/geloggt. */
export async function uploadWeltOverrides(
  token: string,
  overrides: ReturnType<typeof buildWeltOverrides>,
  fetchFn: FetchFn = fetch,
  jetzt = new Date(),
  basisErstellt: string | null = null,
): Promise<GithubUploadResult> {
  const clean = token.trim();
  if (!clean) return { ok: false, message: "Kein GitHub-Token eingetragen." };
  const api = `https://api.github.com/repos/${GITHUB_REPO}/contents/${WELT_OVERRIDES_DATEI}`;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${clean}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  let sha: string | undefined;
  let liveDaten: unknown = null;
  try {
    const getRes = await fetchFn(`${api}?ref=main`, { headers });
    if (getRes.ok) {
      const info = (await getRes.json()) as { sha?: string; content?: string; encoding?: string };
      sha = info.sha;
      // Editor v1.5: aktuelle Live-Datei wirklich lesen und mergen,
      // statt sie aus evtl. alter lokaler Basis komplett zu ersetzen.
      if (info.content) {
        try { liveDaten = JSON.parse(base64Utf8Decode(info.content)); } catch { liveDaten = null; }
      }
    } else if (getRes.status !== 404) {
      return { ok: false, message: githubFehler(getRes.status, "Datei-Stand abfragen") };
    }
  } catch {
    return { ok: false, message: "Keine Verbindung zu GitHub (offline?). Exportdatei ist als Backup gespeichert." };
  }
  const merge = mergeWeltOverrides(liveDaten, overrides, jetzt);
  const basisVeraltet = !!(basisErstellt && merge.liveErstellt && merge.liveErstellt > basisErstellt);
  const datum = jetzt.toLocaleString("de-DE", { timeZone: "Europe/Berlin" });
  try {
    const putRes = await fetchFn(api, {
      method: "PUT",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        message: `Welt-Editor veröffentlicht (${datum})`,
        content: base64Utf8(JSON.stringify(merge.overrides, null, 1)),
        branch: "main",
        ...(sha ? { sha } : {}),
      }),
    });
    if (!putRes.ok) return { ok: false, message: githubFehler(putRes.status, "Hochladen") };
    const info = (await putRes.json()) as { commit?: { html_url?: string } };
    return {
      ok: true,
      commitUrl: info.commit?.html_url ?? `https://github.com/${GITHUB_REPO}/commits/main`,
      message:
        "Veröffentlicht! " +
        (merge.erhalten > 0
          ? `${merge.erhalten} Live-Einträge aus dem aktuellen Stand wurden per Merge erhalten (nicht überschrieben). `
          : "") +
        (basisVeraltet
          ? "Hinweis: Die Live-Datei war neuer als deine Editor-Basis – der Merge hat beides zusammengeführt, bitte „Live-Daten neu laden“ prüfen. "
          : "") +
        "GitHub Pages braucht kurz (meist unter einer Minute). " +
        "Danach Update-Button drücken bzw. Spiel neu starten – dann sehen alle die neue Welt.",
    };
  } catch {
    return { ok: false, message: "Keine Verbindung zu GitHub (offline?). Exportdatei ist als Backup gespeichert." };
  }
}

function githubFehler(status: number, schritt: string): string {
  if (status === 401) return `${schritt} fehlgeschlagen: Token ungültig oder abgelaufen. Neuen Token erstellen und eintragen.`;
  if (status === 403) return `${schritt} fehlgeschlagen: Token hat keine Schreibrechte (Contents: Read and write für GeForce008/RoV nötig) oder GitHub-Limit erreicht.`;
  if (status === 404) return `${schritt} fehlgeschlagen: Repo/Datei nicht gefunden oder Token gilt nicht für GeForce008/RoV.`;
  if (status === 409 || status === 422) return `${schritt} fehlgeschlagen: Datei wurde gerade von jemand anderem geändert. Bitte noch einmal auf Veröffentlichen drücken.`;
  return `${schritt} fehlgeschlagen: GitHub antwortete mit Fehler ${status}. Exportdatei ist als Backup gespeichert.`;
}

/** Editor v1.5: Stabile Objekt-ID aus Typ + Name + Originalposition.
 *  Die alte ID (`typ:zähler`) hängt an der Registrier-Reihenfolge – fügt
 *  ein Spiel-Update Objekte ein/entfernt welche, verschieben sich alle
 *  folgenden IDs und welt-overrides.json trifft falsche/gar keine
 *  Objekte (Ronnys „Änderungen nach Spiel-Update weg“). Die stabile ID
 *  bleibt gleich, solange Typ/Name/Originalplatz gleich bleiben. Sie wird
 *  zusätzlich zur alten ID exportiert (Spiel bleibt kompatibel), beim
 *  Laden hat sie Vorrang, alte ID + Alt-Position sind Fallback. */
export function stabileObjektId(typ: string, name: string, x: number, z: number): string {
  const slug = name.toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "objekt";
  const r = (v: number) => (Math.round(v * 10) / 10).toFixed(1);
  return `s:${typ}:${slug}@${r(x)},${r(z)}`;
}

type Eintrag = Record<string, unknown> & { id?: unknown; stabileId?: unknown };
const eintragKey = (e: Eintrag) =>
  typeof e.stabileId === "string" && e.stabileId ? e.stabileId
  : typeof e.id === "string" ? e.id : JSON.stringify(e);

/** Listen vereinigen: Live-Einträge bleiben, lokale gewinnen bei
 *  gleichem Schlüssel. So löscht ein Publish aus älterer Basis nie
 *  Änderungen, die inzwischen live dazugekommen sind. */
function mergeListe(live: unknown, lokal: unknown): unknown[] {
  const out = new Map<string, unknown>();
  for (const e of Array.isArray(live) ? live : []) out.set(eintragKey(e as Eintrag), e);
  for (const e of Array.isArray(lokal) ? lokal : []) out.set(eintragKey(e as Eintrag), e);
  return [...out.values()];
}

export type MergeErgebnis = {
  overrides: ReturnType<typeof buildWeltOverrides> & { basisErstellt?: string | null };
  /** Live-Einträge, die nur durch den Merge erhalten blieben. */
  erhalten: number;
  liveErstellt: string | null;
};

/** Editor v1.5 Publish-Merge: aktuelle Live-Datei + lokale Änderungen.
 *  Nie mehr ganze Datei aus (evtl. alter) lokaler Basis überschreiben. */
export function mergeWeltOverrides(
  live: unknown,
  lokal: ReturnType<typeof buildWeltOverrides>,
  jetzt = new Date(),
): MergeErgebnis {
  const l = (live && typeof live === "object" ? live : {}) as WeltExport & {
    terrain?: { seg?: number; groesse?: number; zellweite?: number; deltas?: { x: number; z: number; delta: number }[] };
  };
  const aenderungen = mergeListe(l.aenderungen, lokal.aenderungen);
  const wege = mergeListe(l.wege, lokal.wege);
  const neueObjekte = mergeListe(l.neueObjekte, lokal.neueObjekte);
  const colliderAenderungen = mergeListe(l.colliderAenderungen, lokal.colliderAenderungen);
  const texturen = mergeListe(l.texturen, lokal.texturen);
  const bodenPatches = mergeListe(l.bodenPatches, lokal.bodenPatches);
  const eigenBauplaene = mergeListe(l.eigenBauplaene, lokal.eigenBauplaene);
  const deltaMap = new Map<string, unknown>();
  for (const d of l.terrain?.deltas ?? []) deltaMap.set(`${d.x},${d.z}`, d);
  for (const d of (lokal.terrain as { deltas?: { x: number; z: number }[] })?.deltas ?? [])
    deltaMap.set(`${d.x},${d.z}`, d);
  const lokalKeys = new Set([
    ...(lokal.aenderungen as Eintrag[]).map(eintragKey),
    ...(lokal.colliderAenderungen as Eintrag[]).map(eintragKey),
    ...(lokal.neueObjekte as Eintrag[]).map(eintragKey),
  ]);
  const erhalten = [...(l.aenderungen ?? []), ...(l.colliderAenderungen ?? []), ...(l.neueObjekte ?? [])]
    .filter((e) => !lokalKeys.has(eintragKey(e as Eintrag))).length;
  return {
    overrides: {
      ...lokal,
      erstellt: jetzt.toISOString(),
      basisErstellt: typeof l.erstellt === "string" ? l.erstellt : null,
      aenderungen, wege: wege as typeof lokal.wege, neueObjekte, colliderAenderungen,
      texturen, bodenPatches, eigenBauplaene,
      terrain: { ...(lokal.terrain as object), deltas: [...deltaMap.values()] },
    },
    erhalten,
    liveErstellt: typeof l.erstellt === "string" ? l.erstellt : null,
  };
}

/** Base64 (GitHub Contents-API) UTF-8-sicher zurück in Text. */
export function base64Utf8Decode(b64: string): string {
  const bin = atob(b64.replace(/\s/g, ""));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}
