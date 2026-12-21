// Stufe 41 / Editor v1.1: Kollision bearbeiten – reine Logik (testbar).
// Editor v1.2: Auto-Kollision-Fix-Analyse/Plan (unten in dieser Datei).
//
// Jeder Collider der Welt bekommt eine stabile ID und einen
// Original-Snapshot (alt). Daraus entstehen die colliderAenderungen
// im Export / in welt-overrides.json (Version 4):
//   - neu:        eigenständiger oder zusätzlicher Collider (alt = null)
//   - geaendert:  bestehender Collider wurde verschoben/gedreht/resized
//   - geloescht:  bestehender Collider wurde entfernt (bleibt gelöscht)
// Besitzer-Collider (Haus/Mauer/Tor/…) speichern zusätzlich besitzerId
// und standard (Lage am Objekt ohne Feinjustierung) für
// „Kollision ans Objekt zurücksetzen“. Ältere Overrides ohne
// colliderAenderungen bleiben lesbar (Stufe-40-Verhalten).

export type ColliderSpec =
  | { kind: "box"; id?: string; x: number; z: number; hw: number; hd: number; rot: number; top?: number; base?: number }
  | { kind: "circle"; id?: string; x: number; z: number; r: number; top?: number; base?: number };

export type ColliderChange = {
  id: string;
  aktion: "neu" | "geaendert" | "geloescht";
  besitzerId?: string | null;
  besitzerName?: string | null;
  alt: ColliderSpec | null;
  neu: ColliderSpec | null;
  /** Lage ohne Feinjustierung (Reset-Ziel), nur bei Besitzer-Collidern. */
  standard?: ColliderSpec | null;
};

export type ColliderLike =
  | { kind: "box"; x: number; z: number; hw: number; hd: number; rot: number; top?: number; base?: number }
  | { kind: "circle"; x: number; z: number; r: number; top?: number; base?: number };

const r2 = (v: number) => Math.round(v * 100) / 100;

export function specOf(c: ColliderLike, id?: string): ColliderSpec {
  return c.kind === "box"
    ? { kind: "box", ...(id ? { id } : {}), x: r2(c.x), z: r2(c.z), hw: r2(c.hw), hd: r2(c.hd), rot: r2(c.rot), top: r2(c.top ?? 0), ...(c.base !== undefined ? { base: r2(c.base) } : {}) }
    : { kind: "circle", ...(id ? { id } : {}), x: r2(c.x), z: r2(c.z), r: r2(c.r), top: r2(c.top ?? 0), ...(c.base !== undefined ? { base: r2(c.base) } : {}) };
}

export function specsEqual(a: ColliderSpec | null | undefined, b: ColliderSpec | null | undefined, tol = 0.06): boolean {
  if (!a || !b) return a == null && b == null;
  if (a.kind !== b.kind) return false;
  if (Math.abs(a.x - b.x) > tol || Math.abs(a.z - b.z) > tol) return false;
  if (Math.abs((a.top ?? 0) - (b.top ?? 0)) > 0.25) return false;
  if (a.kind === "box" && b.kind === "box") {
    // Rotation modulo PI (Box ist nach 180° identisch), auch hw/hd-Tausch
    // bei 90°-Drehung als gleich werten.
    const dRot = Math.abs(((a.rot - b.rot) % Math.PI + Math.PI) % Math.PI);
    const rotNear = dRot < 0.03 || Math.abs(dRot - Math.PI) < 0.03;
    const rot90 = Math.abs(dRot - Math.PI / 2) < 0.03;
    if (rotNear) return Math.abs(a.hw - b.hw) <= tol && Math.abs(a.hd - b.hd) <= tol;
    if (rot90) return Math.abs(a.hw - b.hd) <= tol && Math.abs(a.hd - b.hw) <= tol;
    return false;
  }
  if (a.kind === "circle" && b.kind === "circle") return Math.abs(a.r - b.r) <= tol;
  return false;
}

/** Welt -> lokaler Rahmen des Besitzers (Rotation um Y, wie Engine). */
export function localFromWorld(
  wx: number, wz: number,
  owner: { x: number; z: number; rot: number; scale: number },
): { lx: number; lz: number } {
  const dx = wx - owner.x;
  const dz = wz - owner.z;
  const cos = Math.cos(owner.rot);
  const sin = Math.sin(owner.rot);
  const s = owner.scale || 1;
  return { lx: (dx * cos - dz * sin) / s, lz: (dx * sin + dz * cos) / s };
}

/** Lokaler Rahmen des Besitzers -> Welt. */
export function worldFromLocal(
  lx: number, lz: number,
  owner: { x: number; z: number; rot: number; scale: number },
): { x: number; z: number } {
  const s = owner.scale || 1;
  const cos = Math.cos(owner.rot);
  const sin = Math.sin(owner.rot);
  const ax = lx * s;
  const az = lz * s;
  return { x: owner.x + ax * cos + az * sin, z: owner.z - ax * sin + az * cos };
}

export type ColliderCandidate = {
  id: string;
  /** Aktuelle Lage. */
  spec: ColliderSpec;
  /** Original-Lage, falls bekannt (sonst = spec). */
  origSpec?: ColliderSpec | null;
  deleted?: boolean;
};

/**
 * Ziel-Collider für eine Änderung finden (Spiel wendet Overrides an).
 * Reihenfolge: exakte ID mit passendem alt/neu, sonst bestes alt-Match.
 * So bleibt es idempotent (erneutes Anwenden findet denselben) und
 * robust, wenn sich Build-Indizes (col:<n>) verschoben haben: dann
 * gewinnt das alt-Match statt der falschen ID. Kein Match = -1
 * (lieber überspringen als fremden Collider verbiegen).
 */
export function matchColliderChange(
  candidates: readonly ColliderCandidate[],
  change: ColliderChange,
): number {
  const byId = candidates.findIndex((c) => c.id === change.id);
  if (byId >= 0) {
    const cand = candidates[byId]!;
    const orig = cand.origSpec ?? cand.spec;
    if (!change.alt) return byId; // neu: ID ist die Identität
    if (specsEqual(orig, change.alt, 0.35) || specsEqual(cand.spec, change.alt, 0.35)) return byId;
    if (change.neu && specsEqual(cand.spec, change.neu, 0.35)) return byId; // schon angewendet
    if (change.aktion === "geloescht" && cand.deleted) return byId; // schon gelöscht
    // ID zeigt auf etwas anderes (Index verschoben) -> alt-Match suchen.
  }
  if (!change.alt) return byId;
  let best = -1;
  let bestScore = Infinity;
  candidates.forEach((cand, i) => {
    if (cand.deleted && change.aktion !== "geloescht") return;
    const orig = cand.origSpec ?? cand.spec;
    if (!specsEqual(orig, change.alt, 0.6) && !specsEqual(cand.spec, change.alt, 0.6)) return;
    const score = Math.hypot(orig.x - change.alt!.x, orig.z - change.alt!.z)
      + Math.hypot(cand.spec.x - change.alt!.x, cand.spec.z - change.alt!.z);
    if (score < bestScore) { bestScore = score; best = i; }
  });
  return best;
}

/** Lokale Standard-Collider je Objekt-Typ (Auto-Ergänzung, Stufe 41).
 *  Maße in Metern im Objekt-Rahmen; hw/hd = Halbbreiten. */
export type LocalCollider =
  | { kind: "box"; lx: number; lz: number; hw: number; hd: number; dRot: number; topAbove: number; baseAbove?: number }
  | { kind: "circle"; lx: number; lz: number; r: number; topAbove: number; baseAbove?: number };

export function autoColliderLocals(
  typ: string,
  bbox: { sizeX: number; sizeZ: number; sizeY: number; centerX: number; centerZ: number } | null,
  footprint: { hw: number; hd: number; lx: number; lz: number; dRot: number; doorX?: number } | null,
): LocalCollider[] {
  const h = Math.max(1.2, Math.min(14, bbox?.sizeY ?? 4));
  switch (typ) {
    case "haus":
    case "spielerhaus": {
      // QC70: Footprint = echte Wandmaße (engine registerColliderFootprint),
      // Wände bündig an der Fassade statt 0,4 m davor/dahinter.
      const hw = footprint ? Math.max(1.4, footprint.hw)
        : Math.max(1.4, (bbox?.sizeX ?? 8) / 2 - 0.35);
      const hd = footprint ? Math.max(1.4, footprint.hd)
        : Math.max(1.4, (bbox?.sizeZ ?? 7) / 2 - 0.35);
      const cx = footprint?.lx ?? bbox?.centerX ?? 0;
      const cz = footprint?.lz ?? bbox?.centerZ ?? 0;
      const dRot = footprint?.dRot ?? 0;
      if (hw < 2.3) {
        return [{ kind: "box", lx: cx, lz: cz, hw, hd, dRot, topAbove: h }];
      }
      // Vier Wände bündig, Türlücke (3,2 m) an echter doorX-Position
      // (footprint.doorX, sonst Mitte) statt immer mittig.
      const gapHalf = 1.6;
      const doorX = Math.max(-hw + gapHalf, Math.min(hw - gapHalf, footprint?.doorX ?? 0));
      const t = 0.2;
      const leftW = (doorX - gapHalf) - (-hw);
      const rightW = hw - (doorX + gapHalf);
      const front: LocalCollider[] = [];
      if (leftW > 0.15) front.push({ kind: "box", lx: cx - hw + leftW / 2, lz: cz + hd, hw: leftW / 2, hd: t, dRot, topAbove: h });
      if (rightW > 0.15) front.push({ kind: "box", lx: cx + hw - rightW / 2, lz: cz + hd, hw: rightW / 2, hd: t, dRot, topAbove: h });
      return [
        { kind: "box", lx: cx, lz: cz - hd, hw, hd: t, dRot, topAbove: h },
        { kind: "box", lx: cx - hw, lz: cz, hw: t, hd, dRot, topAbove: h },
        { kind: "box", lx: cx + hw, lz: cz, hw: t, hd, dRot, topAbove: h },
        ...front,
      ];
    }
    case "mauer":
      // Ringmauer-Segment: Dicke lokal x, Länge lokal z.
      return [{ kind: "box", lx: 0, lz: 0, hw: 0.85, hd: 1.9, dRot: 0, topAbove: 6.4 }];
    case "palisade":
      return [{ kind: "box", lx: 0, lz: 0, hw: 0.35, hd: 1.8, dRot: 0, topAbove: 3.9 }];
    case "station":
      return [{
        kind: "box", lx: bbox?.centerX ?? 0, lz: bbox?.centerZ ?? 0,
        hw: Math.max(0.5, Math.min(1.6, (bbox?.sizeX ?? 2.6) / 2)),
        hd: Math.max(0.35, Math.min(1.0, (bbox?.sizeZ ?? 1.4) / 2)),
        dRot: 0, topAbove: Math.max(1.2, Math.min(3.2, h)),
      }];
    case "schrein":
      return [{ kind: "circle", lx: 0, lz: 0, r: 0.9, topAbove: 3.8 }];
    case "turm":
      return [{
        kind: "circle", lx: 0, lz: 0,
        r: Math.max(1.2, Math.min(3.0, Math.min(bbox?.sizeX ?? 4.8, bbox?.sizeZ ?? 4.8) / 2 - 0.2)),
        topAbove: h,
      }];
    default:
      return [];
  }
}

/** Tor-Standard: zwei Pfosten, Durchgang frei. postA/postB = lokale
 *  Pfosten-Zentren (aus Mesh-Zentren oder ±x-Fallback). */
export function gateColliderLocals(
  postA: { lx: number; lz: number },
  postB: { lx: number; lz: number },
  topAbove = 8.4,
): LocalCollider[] {
  const dist = Math.hypot(postB.lx - postA.lx, postB.lz - postA.lz);
  // Radius so, dass mindestens ~3,4 m Durchgang frei bleibt.
  const r = Math.max(0.45, Math.min(2.2, dist / 2 - 1.7));
  return [
    { kind: "circle", lx: postA.lx, lz: postA.lz, r, topAbove },
    { kind: "circle", lx: postB.lx, lz: postB.lz, r, topAbove },
  ];
}

// ─────────────────────────────────────────────────────────────────────────────
// Editor v1.2: „🔧 Kollision automatisch reparieren“ – reine Analyse-Logik.
//
// Die Analyse verändert NICHTS. Sie liefert nur einen Bericht (Vorschau)
// mit vier Kategorien; angewendet wird erst nach Bestätigung im Dialog
// (Engine: editorApplyColliderFix, ein einziger Undo-Schritt):
//   1. falschSitzend – Besitzer-Collider, die deutlich von ihrer
//      Standard-Lage am Objekt abweichen (herumliegend/verbogen).
//      Feinjustierung unterhalb der Schwellen bleibt unangetastet.
//      Reparatur: ans Objekt zurücksetzen (Standard-Link).
//   2. fehlend – Häuser/Spielerhäuser/Mauern/Palisaden/Tore ohne (genug)
//      Kollision. Reparatur: Auto-Collider ergänzen (autoColliderLocals/
//      gateColliderLocals über die Engine) bzw. gelöschte Besitzer-
//      Collider wiederherstellen, wenn es welche gibt (kein Doppel-
//      Erzeugen neben einer Löschung, die der Export sonst wieder
//      wegmatchen könnte).
//   3. verwaist – Collider ohne Besitzer, die aus der Originalwelt
//      stammen (origSpec gesetzt) oder deren Besitzer gelöscht ist.
//      Eigenständig neu gesetzte Collider (origSpec = null, Palette)
//      zählen NICHT als verwaist – die hat Ronny bewusst gesetzt.
//      Löschen nur mit Häkchen (Standard aus).
//   4. doppelt – praktisch deckungsgleiche Collider (gleiche Form,
//      Lage, Maße). Behalten wird der „wertvollste“ (Besitzer vor
//      verwaist, Original vor neu). Löschen nur mit Häkchen (Standard aus).
// ─────────────────────────────────────────────────────────────────────────────

/** Schwellen für „falsch sitzend“: darunter gilt es als Feinjustierung. */
export const COLLIDER_FIX_MAX_ABSTAND = 0.75; // m, Zentrum vs. Standard
export const COLLIDER_FIX_MAX_MASS_ABWEICHUNG = 0.3; // 30 % Maß-Abweichung
export const COLLIDER_FIX_MAX_ROT_DEG = 15;

export type ColliderFixRecord = {
  id: string;
  spec: ColliderSpec;
  /** Standard-Lage am Besitzer (ohne Feinjustierung), null = unbekannt. */
  standardSpec?: ColliderSpec | null;
  besitzerId?: string | null;
  besitzerName?: string | null;
  besitzerTyp?: string | null;
  besitzerGeloescht?: boolean;
  /** Original-Lage; null = eigenständig neu gesetzt (Palette/Duplikat). */
  origSpec?: ColliderSpec | null;
  auto?: boolean;
  deleted?: boolean;
};

export type ColliderFixObject = {
  id: string;
  name: string;
  typ: string;
  deleted?: boolean;
  isNew?: boolean;
  /** Lebende Besitzer-Collider des Objekts. */
  liveCollider: number;
  /** IDs gelöschter Besitzer-Collider (Wiederherstellungs-Kandidaten). */
  deletedColliderIds?: string[];
};

/** Objekt-Typen, deren fehlende Kollision der Auto-Fix ergänzt. */
export const COLLIDER_FIX_OBJEKT_TYPEN = [
  "haus", "spielerhaus", "mauer", "palisade", "tor",
] as const;

/** Mindest-Collider je Typ (Tor: 2 Pfosten, Durchgang frei). */
export function colliderFixMindestAnzahl(typ: string): number {
  return typ === "tor" ? 2 : 1;
}

export type ColliderAbweichung = {
  abstand: number;
  /** Größte relative Maß-Abweichung (0 = gleich, 0.5 = 50 %). */
  massAbweichung: number;
  rotDeg: number;
  falsch: boolean;
};

/** Wie weit sitzt ein Collider neben seiner Standard-Lage am Objekt? */
export function colliderAbweichung(
  spec: ColliderSpec,
  standard: ColliderSpec,
): ColliderAbweichung {
  const abstand = Math.hypot(spec.x - standard.x, spec.z - standard.z);
  let massAbweichung = 0;
  let rotDeg = 0;
  if (spec.kind === "box" && standard.kind === "box") {
    // 90°-Drehung mit hw/hd-Tausch ist dieselbe Box (wie specsEqual).
    const dRot = Math.abs(((spec.rot - standard.rot) % Math.PI + Math.PI) % Math.PI);
    const rot90 = Math.abs(dRot - Math.PI / 2) < 0.03;
    const aHw = rot90 ? spec.hd : spec.hw;
    const aHd = rot90 ? spec.hw : spec.hd;
    massAbweichung = Math.max(
      Math.abs(aHw - standard.hw) / Math.max(0.1, standard.hw),
      Math.abs(aHd - standard.hd) / Math.max(0.1, standard.hd),
    );
    rotDeg = Math.min(dRot, Math.PI - dRot) * 180 / Math.PI;
    if (rot90) rotDeg = 0;
  } else if (spec.kind === "circle" && standard.kind === "circle") {
    massAbweichung = Math.abs(spec.r - standard.r) / Math.max(0.1, standard.r);
  } else {
    // Formwechsel Box<->Zylinder gibt es im Editor nicht; falls doch,
    // gilt der Collider als falsch sitzend (Reset stellt Standard her,
    // soweit die Form es zulässt).
    massAbweichung = 1;
  }
  return {
    abstand: r2(abstand),
    massAbweichung: r2(massAbweichung),
    rotDeg: Math.round(rotDeg),
    falsch: abstand > COLLIDER_FIX_MAX_ABSTAND
      || massAbweichung > COLLIDER_FIX_MAX_MASS_ABWEICHUNG
      || rotDeg > COLLIDER_FIX_MAX_ROT_DEG,
  };
}

/** Praktisch deckungsgleich? (Fußabdruck; Höhe nur grob, s. o.) */
export function colliderDeckungsgleich(a: ColliderSpec, b: ColliderSpec): boolean {
  if (a.kind !== b.kind) return false;
  if (Math.hypot(a.x - b.x, a.z - b.z) > 0.3) return false;
  if (Math.abs((a.top ?? 0) - (b.top ?? 0)) > 2.5) return false;
  if (a.kind === "box" && b.kind === "box") {
    const dRot = Math.abs(((a.rot - b.rot) % Math.PI + Math.PI) % Math.PI);
    const rotNear = dRot < 0.05 || Math.abs(dRot - Math.PI) < 0.05;
    const rot90 = Math.abs(dRot - Math.PI / 2) < 0.05;
    if (rotNear) return Math.abs(a.hw - b.hw) <= 0.3 && Math.abs(a.hd - b.hd) <= 0.3;
    if (rot90) return Math.abs(a.hw - b.hd) <= 0.3 && Math.abs(a.hd - b.hw) <= 0.3;
    return false;
  }
  if (a.kind === "circle" && b.kind === "circle") return Math.abs(a.r - b.r) <= 0.3;
  return false;
}

export type ColliderFixBericht = {
  falschSitzend: {
    id: string; besitzerId: string | null; besitzerName: string | null;
    x: number; z: number; abstand: number; massAbweichung: number; rotDeg: number;
  }[];
  fehlend: {
    objectId: string; name: string; typ: string;
    liveCollider: number; mindestAnzahl: number;
    /** "ergaenzen" = Auto-Collider neu erzeugen,
     *  "wiederherstellen" = gelöschte Besitzer-Collider zurückholen. */
    modus: "ergaenzen" | "wiederherstellen";
    wiederherstellenIds: string[];
  }[];
  verwaist: {
    id: string; x: number; z: number;
    grund: "kein-besitzer" | "besitzer-geloescht";
    besitzerName: string | null;
  }[];
  doppelt: {
    id: string; behaltenId: string; x: number; z: number;
    besitzerName: string | null;
  }[];
  /** Eigenständig neu gesetzte Collider (bewusst, nie Auto-Fix-Ziel). */
  eigenstaendig: number;
  /** Objekte mit genug Kollision, aber einzelnen gelöschten Collidern
   *  (bewusste Löschung, wird nicht angefasst). */
  bewusstGeloeschtUebersprungen: number;
  /** Alle offenen Punkte, wenn man alles (inkl. Häkchen) reparieren würde. */
  offenGesamt: number;
};

export type ColliderFixOptionen = {
  verwaisteLoeschen: boolean;
  doppelteLoeschen: boolean;
};

/** Sichere Vorauswahl: Löschen ist immer Opt-in. */
export const COLLIDER_FIX_STANDARD_OPTIONEN: ColliderFixOptionen = {
  verwaisteLoeschen: false,
  doppelteLoeschen: false,
};

export function analyzeColliderFix(
  records: readonly ColliderFixRecord[],
  objects: readonly ColliderFixObject[],
): ColliderFixBericht {
  const live = records.filter((r) => !r.deleted);
  const falschSitzend: ColliderFixBericht["falschSitzend"] = [];
  const verwaist: ColliderFixBericht["verwaist"] = [];
  let eigenstaendig = 0;

  for (const rec of live) {
    if (rec.besitzerId && rec.besitzerGeloescht) {
      verwaist.push({
        id: rec.id, x: r2(rec.spec.x), z: r2(rec.spec.z),
        grund: "besitzer-geloescht", besitzerName: rec.besitzerName ?? null,
      });
      continue;
    }
    if (!rec.besitzerId) {
      if (rec.origSpec === null) eigenstaendig++;
      else verwaist.push({
        id: rec.id, x: r2(rec.spec.x), z: r2(rec.spec.z),
        grund: "kein-besitzer", besitzerName: null,
      });
      continue;
    }
    if (rec.standardSpec) {
      const abw = colliderAbweichung(rec.spec, rec.standardSpec);
      if (abw.falsch) {
        falschSitzend.push({
          id: rec.id, besitzerId: rec.besitzerId,
          besitzerName: rec.besitzerName ?? null,
          x: r2(rec.spec.x), z: r2(rec.spec.z),
          abstand: abw.abstand, massAbweichung: abw.massAbweichung,
          rotDeg: abw.rotDeg,
        });
      }
    }
  }

  // Doppelte: räumliches Raster statt O(n²) (Welt hat tausende Collider).
  // Reihenfolge = Wertigkeit: Besitzer vor verwaist, Original vor neu,
  // nicht-auto vor auto; der erste einer deckungsgleichen Gruppe bleibt.
  const wert = (r: ColliderFixRecord) =>
    (r.besitzerId && !r.besitzerGeloescht ? 0 : 4)
    + (r.origSpec === null ? 2 : 0)
    + (r.auto ? 1 : 0);
  const sortiert = [...live].sort((a, b) =>
    wert(a) - wert(b) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const CELL = 1;
  const grid = new Map<string, ColliderFixRecord[]>();
  const doppelt: ColliderFixBericht["doppelt"] = [];
  for (const rec of sortiert) {
    const cx = Math.floor(rec.spec.x / CELL);
    const cz = Math.floor(rec.spec.z / CELL);
    let behalten: ColliderFixRecord | null = null;
    for (let i = cx - 1; i <= cx + 1 && !behalten; i++) {
      for (let j = cz - 1; j <= cz + 1 && !behalten; j++) {
        for (const cand of grid.get(`${i}:${j}`) ?? []) {
          if (colliderDeckungsgleich(rec.spec, cand.spec)) { behalten = cand; break; }
        }
      }
    }
    if (behalten) {
      doppelt.push({
        id: rec.id, behaltenId: behalten.id,
        x: r2(rec.spec.x), z: r2(rec.spec.z),
        besitzerName: rec.besitzerName ?? null,
      });
    } else {
      const key = `${cx}:${cz}`;
      const arr = grid.get(key);
      if (arr) arr.push(rec); else grid.set(key, [rec]);
    }
  }

  const fehlend: ColliderFixBericht["fehlend"] = [];
  let bewusstGeloeschtUebersprungen = 0;
  const typen = new Set<string>(COLLIDER_FIX_OBJEKT_TYPEN);
  for (const eo of objects) {
    if (eo.deleted || !typen.has(eo.typ)) continue;
    const mindest = colliderFixMindestAnzahl(eo.typ);
    const deletedIds = eo.deletedColliderIds ?? [];
    if (eo.liveCollider >= mindest) {
      if (deletedIds.length > 0) bewusstGeloeschtUebersprungen++;
      continue;
    }
    fehlend.push({
      objectId: eo.id, name: eo.name, typ: eo.typ,
      liveCollider: eo.liveCollider, mindestAnzahl: mindest,
      modus: deletedIds.length > 0 ? "wiederherstellen" : "ergaenzen",
      wiederherstellenIds: deletedIds,
    });
  }

  falschSitzend.sort((a, b) => b.abstand - a.abstand);
  const offenIds = new Set<string>([
    ...falschSitzend.map((f) => f.id),
    ...verwaist.map((v) => v.id),
    ...doppelt.map((d) => d.id),
  ]);
  return {
    falschSitzend, fehlend, verwaist, doppelt,
    eigenstaendig, bewusstGeloeschtUebersprungen,
    offenGesamt: offenIds.size + fehlend.length,
  };
}

export type ColliderFixPlan = {
  /** Ans Objekt zurücksetzen (Standard-Link). */
  resetIds: string[];
  /** Gelöschte Besitzer-Collider wiederherstellen (+ zurücksetzen). */
  restoreIds: string[];
  /** Objekte, die Auto-Collider ergänzt bekommen. */
  ergaenzenObjectIds: string[];
  /** Zu löschende Collider (verwaist/doppelt, nur mit Häkchen). */
  deleteIds: string[];
  loeschenVerwaist: number;
  loeschenDoppelt: number;
  /** Ausgewählte Aktionen gesamt (ohne Doppelzählung). */
  gesamt: number;
};

/**
 * Aus Bericht + Häkchen den ausführbaren Plan bauen. Überschneidungen
 * werden einmal gezählt: Löschen schlägt Zurücksetzen (ein doppelt
 * liegender, falsch sitzender Collider wird gelöscht, nicht erst
 * zurückgesetzt), Wiederherstellen schlägt alles andere.
 */
export function planColliderFix(
  bericht: ColliderFixBericht,
  optionen: ColliderFixOptionen,
): ColliderFixPlan {
  const restoreIds = [...new Set(
    bericht.fehlend.flatMap((f) => f.wiederherstellenIds))];
  const restoreSet = new Set(restoreIds);
  const deleteVerwaist = optionen.verwaisteLoeschen
    ? bericht.verwaist.map((v) => v.id).filter((id) => !restoreSet.has(id))
    : [];
  const deleteDoppelt = optionen.doppelteLoeschen
    ? bericht.doppelt.map((d) => d.id)
      .filter((id) => !restoreSet.has(id) && !deleteVerwaist.includes(id))
    : [];
  const deleteIds = [...deleteVerwaist, ...deleteDoppelt];
  const deleteSet = new Set(deleteIds);
  const resetIds = bericht.falschSitzend.map((f) => f.id)
    .filter((id) => !deleteSet.has(id) && !restoreSet.has(id));
  const ergaenzenObjectIds = bericht.fehlend
    .filter((f) => f.modus === "ergaenzen").map((f) => f.objectId);
  return {
    resetIds, restoreIds, ergaenzenObjectIds, deleteIds,
    loeschenVerwaist: deleteVerwaist.length,
    loeschenDoppelt: deleteDoppelt.length,
    gesamt: resetIds.length + restoreIds.length
      + ergaenzenObjectIds.length + deleteIds.length,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Editor v1.9.5: Kollision für ALLE Bauobjekte (Ronny-Audit 2026-12-16).
// Jeder Bauplan aus dem Katalog bekommt hier seine feste Kollision –
// vorher fehlten Steg, Dach, Tür, Fenster, NPC und Gegner komplett,
// Holztor/Schiff/Boot hatten falsche Maße und Häuser/Wand-vorne waren
// Vollblöcke, die die Türöffnung zumauerten. Ausnahmen bewusst ohne
// Collider: Weg (begehbar), Teich (Wasser/Schwimmen) und die beiden
// Collider-Baupläne selbst (sie SIND die Kollision).
import { bauplanFuerPaletteTyp, parsePaletteTyp } from "./bauplanKatalog";

export const BAUPLAN_OHNE_KOLLISION = new Set(["weg", "teich", "kollider-box", "kollider-zylinder"]);

export function paletteColliderLocals(paletteTyp: string): LocalCollider[] {
  const { typ, variante } = parsePaletteTyp(paletteTyp);
  const plan = bauplanFuerPaletteTyp(paletteTyp);
  const B = plan?.breite ?? 2, T = plan?.tiefe ?? 2, H = plan?.hoehe ?? 3;
  const box = (lx: number, lz: number, hw: number, hd: number, topAbove: number, baseAbove = 0): LocalCollider =>
    ({ kind: "box", lx, lz, hw, hd, dRot: 0, topAbove, baseAbove });
  const circ = (lx: number, lz: number, r: number, topAbove: number, baseAbove = 0): LocalCollider =>
    ({ kind: "circle", lx, lz, r, topAbove, baseAbove });
  switch (typ) {
    case "haus": {
      // Wände mit Türöffnung vorne (+z) statt Vollblock.
      const hw = Math.max(1.4, B / 2), hd = Math.max(1.4, T / 2); // QC70 bündig an Fassade
      const gap = Math.min(1.6, hw * 0.45), seg = (hw - gap) / 2, t = 0.22;
      return [
        box(0, -hd, hw, t, H), box(-hw, 0, t, hd, H), box(hw, 0, t, hd, H),
        box(-(gap + seg), hd, seg, t, H), box(gap + seg, hd, seg, t, H),
      ];
    }
    case "baum": return [circ(0, 0, 0.42, Math.max(3, H * 0.7))];
    case "felsen":
      return variante === "gruppe"
        ? [circ(-1.3, 0.4, 1.15, H), circ(1.25, -0.5, 1.0, H), circ(0.1, 1.15, 0.85, H)]
        : [circ(0, 0, Math.max(0.5, Math.min(B, T) * 0.38), H)];
    case "mauer": case "palisade": return [box(0, 0, B / 2, Math.max(0.28, T / 2), H)];
    case "tor":
      return variante === "holz"
        ? [circ(-3.1, 0, 0.45, H), circ(3.1, 0, 0.45, H)]
        : [circ(-4.6, 0, 2.1, H), circ(4.6, 0, 2.1, H)];
    case "turm": return [circ(0, 0, Math.max(1.2, Math.min(B, T) / 2 - 0.2), H)];
    case "deko":
      if (variante === "reitring") return [circ(-2.3, 0, 0.25, H), circ(2.3, 0, 0.25, H)];
      if (variante === "laterne" || variante === "schild") return [circ(0, 0, 0.28, H)];
      if (variante === "brunnen" || variante === "brunnen-wasser") return [circ(0, 0, B / 2 - 0.15, 1.25)];
      if (variante === "blumen") return [box(0, 0, B / 2, T / 2, 0.6)];
      return [box(0, 0, B / 2 * 0.92, Math.max(0.16, T / 2 * 0.92), H)];
    case "station": return [box(0, 0, B / 2 * 0.92, Math.max(0.3, T / 2 * 0.92), Math.min(H, 3.2))];
    case "schrein": return [circ(0, 0, 0.9, H)];
    case "berg": return [circ(0, 0, 11, 14)];
    case "npc": return [circ(0, 0, 0.38, 2.2)];
    case "gegner": return [circ(0, 0, 0.45, 2.4)];
    case "schiff": return [box(0, 0, Math.max(0.7, B / 2 - 0.2), Math.max(1.2, T / 2 - 0.4), 3.2)];
    case "steg": // Deck begehbar, Pfosten kollidieren
      return [-5, 0, 5].flatMap((lz) => [circ(-1.35, lz, 0.22, H), circ(1.35, lz, 0.22, H)]);
    case "wand": {
      if (variante === "vorne") { // Türöffnung frei
        const gap = 0.75, seg = (B / 2 - gap) / 2;
        return [box(-(gap + seg), 0, seg, 0.2, H), box(gap + seg, 0, seg, 0.2, H)];
      }
      return [box(0, 0, B / 2, Math.max(0.18, T / 2), H)];
    }
    case "dach": // baseAbove 0 am Objekt: auf Wänden gesetzt blockiert
      // es nicht den Innenraum darunter (Höhen-Check in resolveCollisions)
      return [box(0, 0, B / 2 * 0.95, T / 2 * 0.95, H)];
    case "tuer": return [box(0, 0, B / 2, 0.14, H)];
    case "fenster": return [box(0, 0, B / 2, 0.12, H)];
    default: return [];
  }
}

// ── Editor v1.9.6: Dorf verschieben/kopieren – Kollision mitnehmen ──
// Besitzerlose Collider im Auswahlbereich (z. B. Zaun-/Mauerstücke
// ohne Objekt, eigenständig gesetzte Kollision) blieben beim
// Verschieben eines Dorfes zurück (Ronnys Screenshot: rote Boxen am
// alten Ort). Diese reinen Helfer bestimmen den Auswahlbereich und
// transformieren Collider-Specs exakt relativ zur Auswahl.
export interface AuswahlBounds { minX: number; maxX: number; minZ: number; maxZ: number }
export function auswahlBounds(
  punkte: { x: number; z: number; r?: number }[], pad: number,
): AuswahlBounds | null {
  if (punkte.length === 0) return null;
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const p of punkte) {
    const r = Math.max(0, p.r ?? 0) + pad;
    minX = Math.min(minX, p.x - r); maxX = Math.max(maxX, p.x + r);
    minZ = Math.min(minZ, p.z - r); maxZ = Math.max(maxZ, p.z + r);
  }
  return { minX, maxX, minZ, maxZ };
}
export function colliderInBounds(spec: ColliderSpec, b: AuswahlBounds): boolean {
  return spec.x >= b.minX && spec.x <= b.maxX && spec.z >= b.minZ && spec.z <= b.maxZ;
}
/** Spec exakt relativ transformieren: um center drehen/skalieren
 *  (positionScale) + verschieben, Maße mit sizeScale, Box-Rotation
 *  folgt der Drehung. top/base bleiben (Gelände folgt beim Anwenden
 *  über die Engine, hier nur Lage/Maße). */
export function transformColliderSpec(
  spec: ColliderSpec,
  t: { cx: number; cz: number; dx?: number; dz?: number; dRot?: number; positionScale?: number; sizeScale?: number },
): ColliderSpec {
  const dRot = t.dRot ?? 0;
  const ps = t.positionScale ?? 1;
  const ss = t.sizeScale ?? ps;
  const cos = Math.cos(dRot); const sin = Math.sin(dRot);
  const lx = (spec.x - t.cx) * ps;
  const lz = (spec.z - t.cz) * ps;
  const x = t.cx + lx * cos + lz * sin + (t.dx ?? 0);
  const z = t.cz - lx * sin + lz * cos + (t.dz ?? 0);
  return spec.kind === "box"
    ? { ...spec, x: r2(x), z: r2(z), hw: r2(spec.hw * ss), hd: r2(spec.hd * ss), rot: r2(spec.rot + dRot) }
    : { ...spec, x: r2(x), z: r2(z), r: r2(spec.r * ss) };
}

// ── Editor v1.9.18: Haus-Kollision strikt am Haus (Ronny-Screenshots:
// „Atombombe“ + Collider neben den Häusern). Ursache war die
// Zuordnung per Suchradius: Ein Haus (Radius = Fußabdruck + 2,5 m,
// Score = Abstand/Radius) „stahl“ fremde Collider im Umkreis
// (Zäune, Bäume, Nachbarhäuser) und nahm sie beim Verschieben mit;
// der eigene Haus-Collider konnte umgekehrt am Nachbarn hängen.
// Jetzt gilt: Haus-Collider nur, wenn sein Zentrum im eigenen
// Fußabdruck (+1,2 m Toleranz, Anbau inklusive) liegt, Maße zum
// Fußabdruck passen und die Rotation ausgerichtet ist.
export type HausFussabdruck = { x: number; z: number; hw: number; hd: number; rot: number };
export function hausColliderPasst(
  c: ColliderLike, haus: { x: number; z: number; rot: number },
  fp: HausFussabdruck | null,
): boolean {
  const hw = fp ? fp.hw : 4.5; // QC70: ohne Footprint kein 14-m-Claim mehr
  const hd = fp ? fp.hd : 4;
  const loc = localFromWorld(c.x, c.z, { x: haus.x, z: haus.z, rot: haus.rot, scale: 1 });
  if (Math.abs(loc.lx) > hw + 0.35 || Math.abs(loc.lz) > hd + 0.35) return false; // QC70: exakt statt +1,2 (Zaun/Baum/Nachbar nicht stehlen)
  if (c.kind === "box") {
    if (c.hw > hw + 0.35 || c.hd > hd + 0.35) return false;
    const dRot = Math.abs(((c.rot - haus.rot) % Math.PI + Math.PI) % Math.PI);
    const ausgerichtet = dRot < 0.12 || Math.abs(dRot - Math.PI) < 0.12
      || Math.abs(dRot - Math.PI / 2) < 0.12;
    if (!ausgerichtet) return false;
  } else if (c.r > Math.max(hw, hd) + 0.35) return false;
  return true;
}

export type HausKollisionAudit = {
  haeuser: number; ohneKollision: number; colliderGesamt: number;
  maxAbstand: number; uebergross: number; ausreisser: string[];
};
/** Audit aller Häuser: jedes Haus braucht >=1 eigenen Collider,
 *  kein Besitzer-Collider darf weit vom Hauszentrum liegen oder
 *  deutlich größer als der Fußabdruck sein. */
export function auditHausKollision(
  haeuser: readonly { id: string; x: number; z: number; rot: number;
    fp: HausFussabdruck | null; collider: readonly ColliderLike[] }[],
): HausKollisionAudit {
  let ohne = 0, gesamt = 0, maxAbstand = 0, uebergross = 0;
  const ausreisser: string[] = [];
  for (const h of haeuser) {
    const live = h.collider;
    gesamt += live.length;
    if (live.length === 0) { ohne++; ausreisser.push(`${h.id}: keine Kollision`); }
    for (const c of live) {
      const d = Math.hypot(c.x - h.x, c.z - h.z);
      maxAbstand = Math.max(maxAbstand, d);
      const grenze = (h.fp ? Math.hypot(h.fp.hw, h.fp.hd) : 9) + 1.5;
      if (d > grenze) ausreisser.push(`${h.id}: Collider ${d.toFixed(1)} m vom Hauszentrum`);
      const zuGross = c.kind === "box"
        ? c.hw > (h.fp?.hw ?? 7) + 0.8 || c.hd > (h.fp?.hd ?? 6) + 0.8
        : c.r > Math.max(h.fp?.hw ?? 7, h.fp?.hd ?? 6) + 0.8;
      if (zuGross) { uebergross++; ausreisser.push(`${h.id}: Collider übergroß`); }
    }
  }
  return { haeuser: haeuser.length, ohneKollision: ohne, colliderGesamt: gesamt,
    maxAbstand: r2(maxAbstand), uebergross, ausreisser };
}
