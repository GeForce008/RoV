// Stufe 41: Karte aufdecken (Fog of War) – reine, testbare Logik.
// Koordinaten sind Runtime-Meter (nach WORLD_SCALE), wie Spielerposition,
// POIS und die große Weltkarte sie verwenden. Keine Three.js-Abhängigkeit,
// damit Migration, Engine und UI dieselben Regeln teilen.

// Stufe 54/55/60: Welt physisch größer (Nordlande z roh bis −800,
// Ostlande x roh bis 980, Mondlande x roh bis −1450). MAP_MIN_X/Z
// bleiben der alte Zellen-Ursprung, damit bereits aufgedeckte Zellen
// alter Spielstände an ihrem Ort bleiben; die neuen Länder bekommen
// negative Zell-Indizes.
export const MAP_MIN_X = -340 * 1.7;
export const MAP_MAX_X = 980 * 1.7;
export const MAP_MIN_Z = -340 * 1.7;
export const MAP_MAX_Z = 340 * 1.7;
/** Echte West-/Nordgrenze der Spielfläche (Rohkoordinaten × 1,7). */
export const MAP_BOUND_MIN_X = -1450 * 1.7; // Stufe 60: Mondlande
export const MAP_BOUND_MIN_Z = -800 * 1.7;
/** Stufe 65: Südgrenze der Sturmlande (Fraktion 3, roh z bis 1580).
 *  Vorher endete die Karte bei roh z=340 – in den Sturmlanden deckte
 *  die Karte nichts auf und Zellen wurden beim Laden verworfen. */
export const MAP_BOUND_MAX_Z = 1580 * 1.7;

/**
 * Spielfläche als Vereinigung der drei Fraktions-Maps (Runtime-Meter).
 * Kein Gesamt-Rechteck: Die leere Südost-Fläche (x > -470 roh,
 * z > 340 roh) und das Sturmmeer-Band (z 340..620 roh) zählen nicht.
 */
export function isInPlayableArea(x: number, z: number): boolean {
  const rx = x / 1.7;
  const rz = z / 1.7;
  if (rx >= -470 && rx <= 980 && rz >= -800 && rz <= 340) return true; // Auralis
  if (rx >= -1450 && rx < -470 && rz >= -800 && rz <= 340) return true; // Mondlande
  if (rx >= -1450 && rx < -470 && rz >= 620 && rz <= 1580) return true; // Sturmlande
  return false;
}

/** Kantenlänge einer Entdeckungszelle in Metern. */
export const DISCOVERY_CELL = 34;
/** Radius, der beim Laufen um den Spieler aufgedeckt wird. */
export const DISCOVERY_RADIUS = 95;
/** Nähe, ab der ein Ort (Stadt/Dungeon/Sehenswürdigkeit) als entdeckt gilt. */
export const POI_DISCOVERY_RADIUS = 100;

export function discoveryCellKey(cx: number, cz: number): string {
  return `${cx}:${cz}`;
}

export function discoveryCellAt(x: number, z: number): { cx: number; cz: number } {
  return {
    cx: Math.floor((x - MAP_MIN_X) / DISCOVERY_CELL),
    cz: Math.floor((z - MAP_MIN_Z) / DISCOVERY_CELL),
  };
}

export function discoveryCellCenter(key: string): { x: number; z: number } | null {
  const [a, b] = key.split(":");
  const cx = Number(a);
  const cz = Number(b);
  if (!Number.isInteger(cx) || !Number.isInteger(cz)) return null;
  return {
    x: MAP_MIN_X + (cx + 0.5) * DISCOVERY_CELL,
    z: MAP_MIN_Z + (cz + 0.5) * DISCOVERY_CELL,
  };
}

/** Alle Zell-Schlüssel, deren Mitte im Radius um (x,z) liegt. */
export function discoveryCellsAround(x: number, z: number, radius = DISCOVERY_RADIUS): string[] {
  const out: string[] = [];
  if (!Number.isFinite(x) || !Number.isFinite(z)) return out;
  const min = discoveryCellAt(x - radius, z - radius);
  const max = discoveryCellAt(x + radius, z + radius);
  for (let cx = min.cx; cx <= max.cx; cx++) {
    for (let cz = min.cz; cz <= max.cz; cz++) {
      const centerX = MAP_MIN_X + (cx + 0.5) * DISCOVERY_CELL;
      const centerZ = MAP_MIN_Z + (cz + 0.5) * DISCOVERY_CELL;
      if (!isInPlayableArea(centerX, centerZ)) continue; // Stufe 65: inkl. Sturmlande
      if (Math.hypot(centerX - x, centerZ - z) <= radius) out.push(discoveryCellKey(cx, cz));
    }
  }
  return out;
}

export function isDiscoveredAt(cells: readonly string[] | undefined, x: number, z: number): boolean {
  if (!cells || cells.length === 0) return false;
  const { cx, cz } = discoveryCellAt(x, z);
  return cells.includes(discoveryCellKey(cx, cz));
}

/**
 * Start-Entdeckung für neue Charaktere und Altstand-Migration:
 * Grauwacht (Startgebiet) plus jeder bereits freigeschaltete Schrein.
 * `points` sind Runtime-Koordinaten der Schreine.
 */
export function seedDiscoveryCells(points: readonly { x: number; z: number }[]): string[] {
  const set = new Set<string>();
  // Startgebiet Grauwacht/Grauwald großzügig aufdecken.
  for (const key of discoveryCellsAround(0, 72 * 1.7, 150)) set.add(key);
  for (const p of points) {
    for (const key of discoveryCellsAround(p.x, p.z, DISCOVERY_RADIUS)) set.add(key);
  }
  return [...set];
}

/** Nur gültige Zell-Schlüssel behalten (defensiv gegen kaputte Spielstände). */
export function sanitizeDiscoveryCells(list: unknown): string[] {
  if (!Array.isArray(list)) return [];
  const maxCx = Math.ceil((MAP_MAX_X - MAP_MIN_X) / DISCOVERY_CELL);
  const maxCz = Math.ceil((MAP_BOUND_MAX_Z - MAP_MIN_Z) / DISCOVERY_CELL); // Stufe 65
  const minCx = Math.floor((MAP_BOUND_MIN_X - MAP_MIN_X) / DISCOVERY_CELL);
  const minCz = Math.floor((MAP_BOUND_MIN_Z - MAP_MIN_Z) / DISCOVERY_CELL);
  const out = new Set<string>();
  for (const item of list) {
    if (typeof item !== "string") continue;
    const [a, b] = item.split(":");
    const cx = Number(a);
    const cz = Number(b);
    const center = Number.isInteger(cx) && Number.isInteger(cz)
      ? { x: MAP_MIN_X + (cx + 0.5) * DISCOVERY_CELL, z: MAP_MIN_Z + (cz + 0.5) * DISCOVERY_CELL }
      : null;
    if (center && cx >= minCx && cz >= minCz && cx < maxCx && cz < maxCz && isInPlayableArea(center.x, center.z)) {
      out.add(discoveryCellKey(cx, cz));
    }
  }
  return [...out];
}
