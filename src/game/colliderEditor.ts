// Stufe 41 / Editor v1.1: Kollision bearbeiten – reine Logik (testbar).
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
  | { kind: "box"; id?: string; x: number; z: number; hw: number; hd: number; rot: number; top?: number }
  | { kind: "circle"; id?: string; x: number; z: number; r: number; top?: number };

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
  | { kind: "box"; x: number; z: number; hw: number; hd: number; rot: number; top?: number }
  | { kind: "circle"; x: number; z: number; r: number; top?: number };

const r2 = (v: number) => Math.round(v * 100) / 100;

export function specOf(c: ColliderLike, id?: string): ColliderSpec {
  return c.kind === "box"
    ? { kind: "box", ...(id ? { id } : {}), x: r2(c.x), z: r2(c.z), hw: r2(c.hw), hd: r2(c.hd), rot: r2(c.rot), top: r2(c.top ?? 0) }
    : { kind: "circle", ...(id ? { id } : {}), x: r2(c.x), z: r2(c.z), r: r2(c.r), top: r2(c.top ?? 0) };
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
  | { kind: "box"; lx: number; lz: number; hw: number; hd: number; dRot: number; topAbove: number }
  | { kind: "circle"; lx: number; lz: number; r: number; topAbove: number };

export function autoColliderLocals(
  typ: string,
  bbox: { sizeX: number; sizeZ: number; sizeY: number; centerX: number; centerZ: number } | null,
  footprint: { hw: number; hd: number; lx: number; lz: number; dRot: number } | null,
): LocalCollider[] {
  const h = Math.max(1.2, Math.min(14, bbox?.sizeY ?? 4));
  switch (typ) {
    case "haus":
    case "spielerhaus": {
      // Grundfläche: Footprint-Register schlägt BBox (Dach/Schild ragen raus).
      const hw = footprint ? Math.max(1.4, footprint.hw - 0.7)
        : Math.max(1.4, (bbox?.sizeX ?? 8) / 2 - 0.35);
      const hd = footprint ? Math.max(1.4, footprint.hd - 0.7)
        : Math.max(1.4, (bbox?.sizeZ ?? 7) / 2 - 0.35);
      const cx = footprint?.lx ?? bbox?.centerX ?? 0;
      const cz = footprint?.lz ?? bbox?.centerZ ?? 0;
      const dRot = footprint?.dRot ?? 0;
      if (hw < 2.3) {
        return [{ kind: "box", lx: cx, lz: cz, hw, hd, dRot, topAbove: h }];
      }
      // Vier Wände, Türöffnung (3,2 m) vorne (+z lokal) frei lassen –
      // kein Vollblock, der den Eingang zumauert.
      const gapHalf = 1.6;
      const segHw = (hw - gapHalf) / 2;
      const t = 0.2;
      return [
        { kind: "box", lx: cx, lz: cz - hd, hw, hd: t, dRot, topAbove: h },
        { kind: "box", lx: cx - hw, lz: cz, hw: t, hd, dRot, topAbove: h },
        { kind: "box", lx: cx + hw, lz: cz, hw: t, hd, dRot, topAbove: h },
        { kind: "box", lx: cx - (gapHalf + segHw), lz: cz + hd, hw: segHw, hd: t, dRot, topAbove: h },
        { kind: "box", lx: cx + (gapHalf + segHw), lz: cz + hd, hw: segHw, hd: t, dRot, topAbove: h },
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
