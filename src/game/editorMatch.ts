// Stufe 46.1 (Lösch-Fix): Stabile Editor-IDs + Alt-Match beim Import.
//
// Problem Stufe 46: Editor-IDs waren laufende Zähler (deko:123) in
// Baureihenfolge. Fügt ein Spiel-Update neue Objekte ein, verschieben
// sich die Zähler – Ronnys Löschungen aus welt-overrides.json trafen
// dann andere Objekte und das Gelöschte stand wieder da.
//
// Fix in zwei Teilen:
// 1. Neue Objekte bekommen eine stabile ID aus Typ + gerundeter
//    Position + Name (unabhängig von der Baureihenfolge).
// 2. Beim Import wird ein ID-Treffer gegen die gespeicherte
//    Alt-Position/den Namen verifiziert. Passt er nicht (alte
//    Zähler-ID, verschoben), wird per Typ + Name + Alt-Position das
//    richtige Objekt gesucht. Jeder Kandidat wird pro Import nur
//    einmal vergeben (zwei identische Löschungen an gleicher Stelle
//    treffen zwei verschiedene Objekte, nicht zweimal dasselbe).

export type EditorMatchCandidate = {
  id: string;
  typ: string;
  name: string;
  /** Originalposition (vor Overrides), Weltkoordinaten. */
  x: number;
  z: number;
  rot?: number;
};

export type EditorChangeLike = {
  id: string;
  typ?: string;
  name?: string;
  alt?: { x: number; z: number; rot?: number; scale?: number } | null;
};

export type EditorMatchResult<T extends EditorMatchCandidate> = {
  treffer: T | null;
  /** "id" = ID stimmte auch mit Alt-Position, "alt" = per Alt-Position
   *  gefunden (ID war verschoben), "id-ungeprueft" = kein Alt vorhanden,
   *  "keiner" = nichts gefunden. */
  weg: "id" | "alt" | "id-ungeprueft" | "keiner";
  /** true, wenn die ID auf ein anderes Objekt zeigte als die Alt-Position. */
  idVerschoben: boolean;
};

/** Toleranz für den Alt-Positions-Abgleich (Meter). Alt-Werte sind auf
 *  2 Nachkommastellen gerundet; NPC-Homes können durch freeSpotNear
 *  wenige Meter wandern, deshalb großzügiger als die Rundung. */
export const EDITOR_MATCH_TOLERANZ = 2.5;

function nameHash(name: string): string {
  let h = 7;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/** Stabile ID aus Typ + Position (0,1-m-Raster) + Name. Gleiche Stelle +
 *  gleicher Name + gleicher Typ = gleiche ID, egal wann gebaut. */
export function stableEditorId(typ: string, name: string, x: number, z: number): string {
  const rx = Math.round(x * 10) / 10;
  const rz = Math.round(z * 10) / 10;
  return `${typ}@${rx}_${rz}_${nameHash(name)}`;
}

function dist2(ax: number, az: number, bx: number, bz: number): number {
  const dx = ax - bx;
  const dz = az - bz;
  return dx * dx + dz * dz;
}

/**
 * Das richtige Objekt zu einer gespeicherten Änderung finden.
 * `vergeben` = bereits in diesem Import zugeordnete Kandidaten-IDs
 * (werden nicht doppelt vergeben).
 */
export function matchEditorChange<T extends EditorMatchCandidate>(
  kandidaten: readonly T[],
  change: EditorChangeLike,
  vergeben: ReadonlySet<string> = new Set(),
): EditorMatchResult<T> {
  const perId = kandidaten.find((k) => k.id === change.id && !vergeben.has(k.id)) ?? null;
  const alt = change.alt;
  if (!alt || typeof alt.x !== "number" || typeof alt.z !== "number") {
    // Kein Alt gespeichert (z. B. "neu"): ID ist die einzige Wahrheit.
    return perId
      ? { treffer: perId, weg: "id-ungeprueft", idVerschoben: false }
      : { treffer: null, weg: "keiner", idVerschoben: false };
  }
  const tol2 = EDITOR_MATCH_TOLERANZ * EDITOR_MATCH_TOLERANZ;
  // ID-Treffer nur glauben, wenn er auch an der Alt-Position steht
  // (und Typ/Name nicht widersprechen).
  if (perId && dist2(perId.x, perId.z, alt.x, alt.z) <= tol2
    && (!change.typ || perId.typ === change.typ)
    && (!change.name || perId.name === change.name)) {
    return { treffer: perId, weg: "id", idVerschoben: false };
  }
  // Alt-Match: gleicher Typ, gleicher Name, nächste Position in Toleranz.
  // Name darf nur fehlen, wenn die Änderung keinen trägt; ein anderer
  // Name am selben Fleck ist ein anderes Objekt (z. B. neues Basar-Deko
  // auf altem Platz) und darf NICHT gelöscht werden.
  let best: T | null = null;
  let bestD = Infinity;
  for (const k of kandidaten) {
    if (vergeben.has(k.id)) continue;
    if (change.typ && k.typ !== change.typ) continue;
    if (change.name && k.name !== change.name) continue;
    const d = dist2(k.x, k.z, alt.x, alt.z);
    if (d <= tol2 && d < bestD) { best = k; bestD = d; }
  }
  if (best) return { treffer: best, weg: "alt", idVerschoben: !!perId && perId !== best };
  // Kein Alt-Treffer: ID-Treffer mit falscher Position NICHT anwenden –
  // lieber melden als das falsche Objekt löschen/verschieben.
  return { treffer: null, weg: "keiner", idVerschoben: !!perId };
}

/** Weg-Match: Wege tragen keine Alt-Position, aber ihre Punkte.
 *  Kandidat = Weg-Objekt mit Originalpunkten; Treffer = kleinste
 *  Abweichung der Punktfolge (Mittelpunkt + erster Punkt). */
export function matchEditorWeg<T extends EditorMatchCandidate & { punkte: { x: number; z: number }[] }>(
  kandidaten: readonly T[],
  weg: { id: string; name?: string; punkte: { x: number; z: number }[] },
  vergeben: ReadonlySet<string> = new Set(),
): EditorMatchResult<T> {
  const perId = kandidaten.find((k) => k.id === weg.id && !vergeben.has(k.id)) ?? null;
  const mitte = (pts: { x: number; z: number }[]) => pts.length
    ? { x: pts.reduce((s, p) => s + p.x, 0) / pts.length, z: pts.reduce((s, p) => s + p.z, 0) / pts.length }
    : { x: 0, z: 0 };
  const ziel = mitte(weg.punkte);
  const tol2 = 4 * 4;
  if (perId) {
    const m = mitte(perId.punkte);
    if (dist2(m.x, m.z, ziel.x, ziel.z) <= tol2)
      return { treffer: perId, weg: "id", idVerschoben: false };
  }
  let best: T | null = null;
  let bestD = Infinity;
  for (const k of kandidaten) {
    if (vergeben.has(k.id)) continue;
    if (weg.name && k.name !== weg.name) continue;
    const m = mitte(k.punkte);
    const d = dist2(m.x, m.z, ziel.x, ziel.z);
    if (d <= tol2 && d < bestD) { best = k; bestD = d; }
  }
  if (best) return { treffer: best, weg: "alt", idVerschoben: !!perId && perId !== best };
  return { treffer: null, weg: "keiner", idVerschoben: !!perId };
}
