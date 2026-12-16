// Editor v1.9.6: Flussufer + Dorf-Kollision mitnehmen.
import { auswahlBounds, colliderInBounds, transformColliderSpec } from "../quellcode/src/game/colliderEditor";
import { terrainHeight, RIVER_PATH } from "../quellcode/src/game/engine";
import { readFileSync } from "node:fs";
let fails = 0;
const check = (n: string, ok: boolean) => { console.log(`${ok ? "✔" : "✘ FAIL"} ${n}`); if (!ok) fails++; };

// Mitnahme-Transform exakt relativ
const box = { kind: "box" as const, x: 110, z: 50, hw: 2, hd: 1, rot: 0.3, top: 5 };
const moved = transformColliderSpec(box, { cx: 100, cz: 40, dx: 30, dz: -12 });
check("Verschieben exakt relativ", moved.x === 140 && moved.z === 38 && moved.kind === "box" && moved.rot === 0.3);
const rot = transformColliderSpec(box, { cx: 100, cz: 40, dRot: Math.PI / 2 });
check("Drehen um Schwerpunkt exakt", Math.abs(rot.x - 110) < 0.01 && Math.abs(rot.z - 30) < 0.01 && rot.kind === "box" && Math.abs(rot.rot - (0.3 + Math.PI / 2)) < 0.01);
const scaled = transformColliderSpec(box, { cx: 100, cz: 40, positionScale: 2, sizeScale: 2 });
check("Skalieren Lage+Maße", scaled.x === 120 && scaled.z === 60 && scaled.kind === "box" && scaled.hw === 4);
const bounds = auswahlBounds([{ x: 0, z: 0, r: 4 }, { x: 40, z: 20, r: 4 }], 6)!;
check("Bounds inkl. Radius+Pad", bounds.minX === -10 && bounds.maxX === 50 && colliderInBounds(box, { minX: 100, maxX: 120, minZ: 40, maxZ: 60 }));
check("Bounds leer = null", auswahlBounds([], 6) === null);

// Fluss: Sohle durchgehend unter Wasserlinie (-0,55), kein Damm.
// terrainHeight hier in Bau-Koordinaten (worldScaled noch aus),
// RIVER_PATH ist Laufzeit (x1,7) -> zurückrechnen.
let maxCenter = -Infinity, maxSlope = 0;
for (const [rx, rz] of RIVER_PATH) {
  const x = rx / 1.7, z = rz / 1.7;
  maxCenter = Math.max(maxCenter, terrainHeight(x, z));
}
check(`Fluss-Sohle überall unter Wasserlinie (max ${maxCenter.toFixed(2)} < -0.7)`, maxCenter < -0.7);
// Böschung: Querschnitte, kein Schritt > 0,45 m je 1 m (Bau-Maß)
const RAW: [number, number][] = [[-30, -24], [-24, -2], [-34, 20], [-48, 44], [-54, 70], [-56, 96], [-36, 116], [-12, 126]];
for (let i = 0; i < RAW.length - 1; i++) {
  const [x1, z1] = RAW[i]!, [x2, z2] = RAW[i + 1]!;
  const len = Math.hypot(x2 - x1, z2 - z1), ux = (x2 - x1) / len, uz = (z2 - z1) / len;
  for (let s = 0; s <= len; s += 3) {
    const cx = x1 + ux * s, cz = z1 + uz * s;
    let prev = terrainHeight(cx + uz * 11, cz - ux * 11);
    for (let o = -10; o <= 11; o++) {
      const h = terrainHeight(cx - uz * o, cz + ux * o);
      // Nur Uferzone über/nahe Wasserlinie zählt (Unterwasser-
      // Küstenhang westlich der Mündung ist Meeresboden).
      if (h > -0.9 && prev > -0.9) maxSlope = Math.max(maxSlope, Math.abs(h - prev));
      prev = h;
    }
  }
}
check(`Ufer-Böschung weich (max Schritt ${maxSlope.toFixed(2)} m/m < 0.5)`, maxSlope < 0.5);
// Mündung: Flussende unter Wasser, Ufer bündig (nicht +1,25 Plateau)
check("Mündung unter Wasserlinie", terrainHeight(-12, 126) < -0.7 && terrainHeight(-20, 122) < -0.7);
// Damm-Stellen von früher (Teich-Zu-/Abfluss)
check("Kein Damm bei z=30/62", terrainHeight(-40, 30) < -0.7 && terrainHeight(-52, 62) < -0.7);

const engine = readFileSync(new URL("../quellcode/src/game/engine.ts", import.meta.url), "utf8");
check("Mitnahme beim Ziehen", engine.includes("applyMitnahme(drag.mitnahme"));
check("Mitnahme Kopieren/Einfügen", engine.includes("createStandaloneColliderCopies") && engine.includes("orphanSpecs"));
check("Rahmenauswahl 4000 statt 600", engine.includes("picked.length >= 4000"));
check("Geglätteter Flusslauf", engine.includes("chaikinPath(RIVER_PATH_RAW, 3)"));
const boot = readFileSync(new URL("../quellcode/src/game/editorBoot.ts", import.meta.url), "utf8");
check("Version v1.9.6", boot.includes("Editor v1.9.6"));
if (fails) { console.error(`${fails} FAIL`); process.exit(1); }
console.log("ALL PASSED");
