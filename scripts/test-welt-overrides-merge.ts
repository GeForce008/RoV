// Editor v1.5: Merge + stabile IDs (bun ./scripts/test-welt-overrides-merge.ts)
import { buildWeltOverrides, mergeWeltOverrides, stabileObjektId, base64Utf8, base64Utf8Decode } from "../src/game/weltOverrides";

let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✔" : "✘ FAIL"} ${name}`); if (!ok) fails++; };

check("Stabile ID deterministisch", stabileObjektId("haus", "Haus: Müller", 10.04, -3.26) === stabileObjektId("haus", "Haus: Müller", 10.0, -3.3));
check("Stabile ID unterscheidet Platz", stabileObjektId("haus", "Haus", 10, 0) !== stabileObjektId("haus", "Haus", 30, 0));
check("Base64 Roundtrip Umlaute", base64Utf8Decode(base64Utf8("Grüße 🏰 ß")) === "Grüße 🏰 ß");

const live = {
  format: "auralis-welt-overrides", version: 5, erstellt: "2026-12-15T20:00:00.000Z",
  aenderungen: [
    { id: "haus:1", stabileId: "s:haus:a@0.0,0.0", aktion: "geaendert", neu: { x: 1 } },
    { id: "haus:2", aktion: "geloescht", neu: null },
  ],
  terrain: { deltas: [{ x: 1, z: 2, delta: 0.5 }, { x: 3, z: 4, delta: 1 }] },
  wege: [{ id: "weg:1", geaendert: true }],
  neueObjekte: [{ id: "baum:9", typ: "baum" }],
  colliderAenderungen: [{ id: "col:1", aktion: "neu" }, { id: "col:2", aktion: "geloescht" }],
  texturen: [{ id: "tex-live" }], bodenPatches: [], eigenBauplaene: [{ id: "eigen-live" }],
};
const lokal = buildWeltOverrides({
  editorVersion: "Editor v1.5",
  aenderungen: [
    { id: "haus:99", stabileId: "s:haus:a@0.0,0.0", aktion: "geaendert", neu: { x: 5 } },
    { id: "deko:3", aktion: "geloescht", neu: null },
  ],
  terrain: { deltas: [{ x: 1, z: 2, delta: 2 }] },
  wege: [], neueObjekte: [],
  colliderAenderungen: [{ id: "col:3", aktion: "neu" }],
  texturen: [{ id: "tex-lokal" }], bodenPatches: [{ id: "bp1" }], eigenBauplaene: [],
} as never);
const m = mergeWeltOverrides(live, lokal, new Date("2026-12-15T21:00:00Z"));
const ids = (m.overrides.aenderungen as { id: string }[]).map((a) => a.id).sort();
check("Merge: Live-Änderung haus:2 erhalten", ids.includes("haus:2"));
check("Merge: lokal gewinnt per stabiler ID (haus:99 statt haus:1)", ids.includes("haus:99") && !ids.includes("haus:1"));
check("Merge: neue lokale Änderung drin", ids.includes("deko:3"));
check("Merge: Collider live erhalten", (m.overrides.colliderAenderungen as unknown[]).length === 3);
check("Merge: neues Objekt live erhalten", (m.overrides.neueObjekte as unknown[]).length === 1);
check("Merge: Weg live erhalten", (m.overrides.wege as unknown[]).length === 1);
check("Merge: Texturen/Eigen vereinigt",
  (m.overrides.texturen as unknown[]).length === 2 && (m.overrides.eigenBauplaene as unknown[]).length === 1);
const deltas = (m.overrides.terrain as { deltas: { x: number; delta: number }[] }).deltas;
check("Merge: Terrain lokal gewinnt, Rest bleibt", deltas.length === 2 && deltas.find((d) => d.x === 1)?.delta === 2);
check("Merge: erhalten-Zähler > 0", m.erhalten >= 3);
check("Merge: Live-Stand gemerkt", m.liveErstellt === "2026-12-15T20:00:00.000Z" && m.overrides.basisErstellt === m.liveErstellt);
check("Merge ohne Live = lokal", mergeWeltOverrides(null, lokal).erhalten === 0);

if (fails) { console.error(`${fails} Fehler`); process.exit(1); }
console.log("Welt-Overrides-Merge: alle Tests grün");
