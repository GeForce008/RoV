// Stufe 42 / Editor v1.2: Collider-Logik-Test (bun run test:collider).
// Reine Logik aus colliderEditor.ts + weltOverrides.ts + editorBoot.ts:
// Specs/Matching (idempotent, Index-Verschiebung), Auto-Collider
// (Haus-Wände mit Tür, Tor-Pfosten mit Durchgang, Mauer-Segment),
// Overrides Version 4 inkl. colliderAenderungen, alte Dateien lesbar,
// Editor-/Spiel-Version getrennt.
import {
  analyzeColliderFix, autoColliderLocals, colliderAbweichung,
  colliderDeckungsgleich, COLLIDER_FIX_STANDARD_OPTIONEN,
  gateColliderLocals, localFromWorld, matchColliderChange,
  planColliderFix, specOf, specsEqual, worldFromLocal,
  type ColliderChange, type ColliderFixObject, type ColliderFixRecord,
} from "../src/game/colliderEditor";
import { buildWeltOverrides, weltOverridesLeer } from "../src/game/weltOverrides";
import { EDITOR_VERSION, weltOverridesInfo, weltOverridesInfoText, LIVE_WELT_OVERRIDES_URL } from "../src/game/editorBoot";
import { GAME_VERSION } from "../src/game/sponsors";

let fails = 0;
const check = (name: string, ok: boolean) => {
  console.log(`${ok ? "✔" : "✘ FAIL"} ${name}`);
  if (!ok) fails++;
};

// Versionen getrennt
check("Editor v1.2", EDITOR_VERSION === "Editor v1.2");
check("Spiel v4.2 Stufe 42", GAME_VERSION.includes("v4.2") && GAME_VERSION.includes("Stufe 42"));

// Specs + Gleichheit (Rotation modulo 180°, 90°-Tausch)
const box = specOf({ kind: "box", x: 10, z: 20, hw: 3, hd: 1, rot: 0.5, top: 8 }, "col:1");
check("specOf Box mit ID", box.kind === "box" && box.id === "col:1" && box.hw === 3);
check("specsEqual rot+PI", specsEqual(box, { ...box, rot: 0.5 + Math.PI }));
check("specsEqual 90° hw/hd-Tausch", specsEqual(box, { kind: "box", x: 10, z: 20, hw: 1, hd: 3, rot: 0.5 + Math.PI / 2, top: 8 }));
check("specsEqual verschoben != ", !specsEqual(box, { ...box, x: 12 }));
check("specsEqual Kreis Radius", specsEqual(
  specOf({ kind: "circle", x: 0, z: 0, r: 2, top: 5 }),
  { kind: "circle", x: 0, z: 0, r: 2.02, top: 5.1 }));

// Lokal <-> Welt (Besitzer-Verankerung, Feinjustierung bleibt relativ)
const owner = { x: 100, z: 50, rot: Math.PI / 3, scale: 2 };
const loc = localFromWorld(110, 44, owner);
const back = worldFromLocal(loc.lx, loc.lz, owner);
check("local/world Roundtrip", Math.abs(back.x - 110) < 1e-9 && Math.abs(back.z - 44) < 1e-9);
const moved = worldFromLocal(loc.lx, loc.lz, { ...owner, x: 120, rot: Math.PI / 2 });
check("Collider wandert mit Besitzer", Math.hypot(moved.x - 110, moved.z - 44) > 5);

// Matching: ID + alt, idempotent, Index-Verschiebung, kein Fremd-Match
const alt = { kind: "box" as const, x: 10, z: 20, hw: 3, hd: 1, rot: 0, top: 8 };
const neu = { ...alt, x: 14 };
const change: ColliderChange = { id: "col:5", aktion: "geaendert", besitzerId: "haus:1", alt, neu };
const cands = [
  { id: "col:4", spec: { kind: "circle" as const, x: 0, z: 0, r: 1, top: 3 }, origSpec: null },
  { id: "col:5", spec: alt, origSpec: alt },
];
check("Match per ID+alt", matchColliderChange(cands, change) === 1);
check("Match idempotent (schon angewendet)",
  matchColliderChange([{ id: "col:5", spec: neu, origSpec: alt }], change) === 0);
check("Match Index verschoben -> alt gewinnt",
  matchColliderChange([
    { id: "col:5", spec: { kind: "circle" as const, x: 500, z: 500, r: 1, top: 3 }, origSpec: { kind: "circle" as const, x: 500, z: 500, r: 1, top: 3 } },
    { id: "col:9", spec: alt, origSpec: alt },
  ], change) === 1);
check("Kein Match -> -1 (nichts verbiegen)",
  matchColliderChange([{ id: "col:1", spec: { kind: "circle" as const, x: 9, z: 9, r: 1, top: 2 }, origSpec: null }], change) === -1);
check("Gelöscht schon gelöscht idempotent",
  matchColliderChange([{ id: "col:5", spec: alt, origSpec: alt, deleted: true }],
    { id: "col:5", aktion: "geloescht", alt, neu: null }) === 0);
check("Neu per ID (Reload kein Duplikat)",
  matchColliderChange([{ id: "kollision-neu-1", spec: neu, origSpec: null }],
    { id: "kollision-neu-1", aktion: "neu", alt: null, neu }) === 0);

// Auto-Collider: Haus-Wände mit Türöffnung statt Vollblock
const haus = autoColliderLocals("haus", null, { hw: 6, hd: 5, lx: 0, lz: 0, dRot: 0 });
check("Haus auto: 5 Wandsegmente", haus.length === 5);
const front = haus.filter((l) => l.kind === "box" && l.lz > 4);
check("Haus auto: Front 2 Segmente, Tür 3,2 m frei",
  front.length === 2 && front.every((l) => l.kind === "box" && Math.abs(l.lx) - l.hw >= 1.55));
check("Haus auto: kein Vollblock", haus.every((l) => l.kind !== "box" || Math.min(l.hw, l.hd) <= 0.25));
const mauer = autoColliderLocals("mauer", null, null);
check("Mauer auto: Segment", mauer.length === 1 && mauer[0]!.kind === "box");
const palisade = autoColliderLocals("palisade", null, null);
check("Palisade auto: dünnes Segment", palisade[0]!.kind === "box" && palisade[0]!.hw < 0.5);
const station = autoColliderLocals("station", { sizeX: 2.6, sizeZ: 1.4, sizeY: 3, centerX: 0, centerZ: 0 }, null);
check("Station auto: Box", station.length === 1 && station[0]!.kind === "box");
const schrein = autoColliderLocals("schrein", null, null);
check("Schrein auto: Zylinder", schrein[0]!.kind === "circle");

// Tor: 2 Pfosten, Durchgang frei
const tor = gateColliderLocals({ lx: -4.1, lz: 0 }, { lx: 4.1, lz: 0 });
check("Tor auto: 2 Pfosten", tor.length === 2 && tor.every((l) => l.kind === "circle"));
const gap = 8.2 - 2 * (tor[0]!.kind === "circle" ? tor[0]!.r : 0);
check("Tor auto: Durchgang >= 3,4 m frei", gap >= 3.4);
const torEng = gateColliderLocals({ lx: -3, lz: 0 }, { lx: 3, lz: 0 });
const gapEng = 6 - 2 * (torEng[0]!.kind === "circle" ? torEng[0]!.r : 0);
check("Tor eng: Durchgang bleibt frei", gapEng >= 3.3);

// Overrides Version 4 + colliderAenderungen, alte Dateien lesbar
const overrides = buildWeltOverrides({
  editorVersion: EDITOR_VERSION, spielVersion: GAME_VERSION,
  aenderungen: [], neueObjekte: [], terrain: { deltas: [] }, wege: [],
  colliderAenderungen: [change, { id: "col:7", aktion: "geloescht", alt, neu: null }],
}, new Date("2026-12-15T12:00:00.000Z"));
check("Overrides Version 4", overrides.version === 4);
check("Overrides colliderAenderungen enthalten", overrides.colliderAenderungen.length === 2);
check("Overrides Editor-/Spiel-Version getrennt",
  overrides.editorVersion === "Editor v1.2" && String(overrides.spielVersion).includes("v4.2"));
check("Nur Kollision = nicht leer", !weltOverridesLeer(overrides));
check("Alte Overrides (v3, ohne Feld) lesbar/leer-Erkennung",
  weltOverridesLeer({ version: 3, aenderungen: [], terrain: { deltas: [] }, wege: [], neueObjekte: [] }));
check("Alte Overrides mit Änderungen nicht leer",
  !weltOverridesLeer({ version: 2, aenderungen: [{}] }));

// Live-Stand-Anzeige zählt Kollision
const info = weltOverridesInfo(overrides, LIVE_WELT_OVERRIDES_URL, new Date("2026-12-15T13:00:00.000Z"));
check("Info Kollision gezählt", info.kollision === 2 && !info.leer && info.version === 4);
check("Info-Text mit Kollision", weltOverridesInfoText(info).includes("2 Kollision"));


// ── Editor v1.2: Auto-Kollision-Fix (Analyse + Plan, reine Logik) ────
const stdBox = { kind: "box" as const, x: 100, z: 50, hw: 3, hd: 0.2, rot: 0, top: 56 };
check("Abweichung klein = Feinjustierung, nicht falsch",
  !colliderAbweichung({ ...stdBox, x: 100.4 }, stdBox).falsch);
check("Abweichung weit weg = falsch sitzend",
  colliderAbweichung({ ...stdBox, x: 104 }, stdBox).falsch);
check("Abweichung Maß verbogen = falsch",
  colliderAbweichung({ ...stdBox, hw: 1 }, stdBox).falsch);
check("Abweichung verdreht = falsch",
  colliderAbweichung({ ...stdBox, rot: 0.6 }, stdBox).falsch);
check("Abweichung 90°-Tausch = nicht falsch",
  !colliderAbweichung({ ...stdBox, hw: 0.2, hd: 3, rot: Math.PI / 2 }, stdBox).falsch);
check("Deckungsgleich exakt", colliderDeckungsgleich(stdBox, { ...stdBox, x: 100.1 }));
check("Nicht deckungsgleich (versetzt)", !colliderDeckungsgleich(stdBox, { ...stdBox, x: 102 }));
check("Nicht deckungsgleich (andere Form)",
  !colliderDeckungsgleich(stdBox, { kind: "circle", x: 100, z: 50, r: 3, top: 56 }));

const fixRecords: ColliderFixRecord[] = [
  // falsch sitzend (4 m neben Standard)
  { id: "col:falsch", spec: { ...stdBox, x: 104 }, standardSpec: stdBox,
    besitzerId: "haus:1", besitzerName: "Haus A (haus)", origSpec: stdBox },
  // feinjustiert (0,4 m) -> bleibt
  { id: "col:fein", spec: { ...stdBox, x: 200.4, z: 50 },
    standardSpec: { ...stdBox, x: 200 }, besitzerId: "haus:2",
    besitzerName: "Haus B (haus)", origSpec: { ...stdBox, x: 200 } },
  // verwaist (Original ohne Besitzer)
  { id: "col:verwaist", spec: { kind: "circle", x: 300, z: 80, r: 1, top: 10 },
    besitzerId: null, origSpec: { kind: "circle", x: 300, z: 80, r: 1, top: 10 } },
  // eigenständig neu gesetzt -> NICHT verwaist
  { id: "kollision-neu-1", spec: { kind: "box", x: 320, z: 80, hw: 1, hd: 1, rot: 0, top: 10 },
    besitzerId: null, origSpec: null },
  // Besitzer gelöscht -> verwaist
  { id: "col:besitzer-weg", spec: { kind: "circle", x: 340, z: 80, r: 2, top: 12 },
    besitzerId: "haus:weg", besitzerName: "Altes Haus (haus)",
    besitzerGeloescht: true, origSpec: { kind: "circle", x: 340, z: 80, r: 2, top: 12 } },
  // doppelt: Besitzer-Original bleibt, verwaiste Kopie ist doppelt+verwaist
  { id: "col:original", spec: { kind: "box", x: 400, z: 90, hw: 0.85, hd: 1.9, rot: 0.3, top: 16 },
    standardSpec: { kind: "box", x: 400, z: 90, hw: 0.85, hd: 1.9, rot: 0.3, top: 16 },
    besitzerId: "mauer:1", besitzerName: "Mauer (mauer)",
    origSpec: { kind: "box", x: 400, z: 90, hw: 0.85, hd: 1.9, rot: 0.3, top: 16 } },
  { id: "col:kopie", spec: { kind: "box", x: 400.1, z: 90, hw: 0.85, hd: 1.9, rot: 0.3, top: 16 },
    besitzerId: null, origSpec: { kind: "box", x: 400.1, z: 90, hw: 0.85, hd: 1.9, rot: 0.3, top: 16 } },
  // gelöscht -> nirgends gezählt
  { id: "col:geloescht", spec: { kind: "circle", x: 500, z: 90, r: 1, top: 10 },
    besitzerId: null, origSpec: { kind: "circle", x: 500, z: 90, r: 1, top: 10 },
    deleted: true },
];
const fixObjects: ColliderFixObject[] = [
  { id: "haus:ohne", name: "Haus ohne Kollision", typ: "haus", liveCollider: 0 },
  { id: "tor:halb", name: "Tor halb", typ: "tor", liveCollider: 1 },
  { id: "mauer:geloescht", name: "Mauer gelöscht", typ: "mauer",
    liveCollider: 0, deletedColliderIds: ["col:mauer-alt"] },
  { id: "haus:ok", name: "Haus ok", typ: "haus", liveCollider: 5,
    deletedColliderIds: ["col:wand-alt"] },
  { id: "baum:ohne", name: "Baum", typ: "baum", liveCollider: 0 },
  { id: "haus:weg", name: "Gelöschtes Haus", typ: "haus", liveCollider: 0, deleted: true },
];
const bericht = analyzeColliderFix(fixRecords, fixObjects);
check("Auto-Fix: 1 falsch sitzend (Feinjustierung bleibt)",
  bericht.falschSitzend.length === 1 && bericht.falschSitzend[0]!.id === "col:falsch");
check("Auto-Fix: verwaist = ohne Besitzer + Besitzer gelöscht + Kopie",
  bericht.verwaist.length === 3
  && bericht.verwaist.some((v) => v.grund === "besitzer-geloescht"));
check("Auto-Fix: eigenständig zählt nicht als verwaist",
  bericht.eigenstaendig === 1
  && !bericht.verwaist.some((v) => v.id === "kollision-neu-1"));
check("Auto-Fix: doppelt erkennt Kopie, Original bleibt",
  bericht.doppelt.length === 1 && bericht.doppelt[0]!.id === "col:kopie"
  && bericht.doppelt[0]!.behaltenId === "col:original");
check("Auto-Fix: fehlend Haus + Tor(1/2) + Mauer(wiederherstellen)",
  bericht.fehlend.length === 3
  && bericht.fehlend.find((f) => f.objectId === "tor:halb")?.mindestAnzahl === 2
  && bericht.fehlend.find((f) => f.objectId === "mauer:geloescht")?.modus === "wiederherstellen"
  && bericht.fehlend.find((f) => f.objectId === "haus:ohne")?.modus === "ergaenzen");
check("Auto-Fix: Baum/gelöschtes Haus nicht fehlend, bewusst gelöscht übersprungen",
  bericht.bewusstGeloeschtUebersprungen === 1);
check("Auto-Fix: offen gesamt ohne Doppelzählung",
  bericht.offenGesamt === 1 + 3 + 3); // falsch + verwaist(inkl. Kopie) + fehlend

const planStandard = planColliderFix(bericht, COLLIDER_FIX_STANDARD_OPTIONEN);
check("Auto-Fix-Plan Standard: Löschen aus (sicher)",
  COLLIDER_FIX_STANDARD_OPTIONEN.verwaisteLoeschen === false
  && COLLIDER_FIX_STANDARD_OPTIONEN.doppelteLoeschen === false
  && planStandard.deleteIds.length === 0);
check("Auto-Fix-Plan Standard: reset+restore+ergänzen",
  planStandard.resetIds.join() === "col:falsch"
  && planStandard.restoreIds.join() === "col:mauer-alt"
  && planStandard.ergaenzenObjectIds.length === 2
  && planStandard.gesamt === 4);
const planAlles = planColliderFix(bericht,
  { verwaisteLoeschen: true, doppelteLoeschen: true });
check("Auto-Fix-Plan alles: Kopie nur einmal gelöscht (verwaist schlägt doppelt)",
  planAlles.deleteIds.length === 3
  && planAlles.loeschenVerwaist === 3 && planAlles.loeschenDoppelt === 0
  && planAlles.gesamt === 4 + 3);
const planNurDoppelt = planColliderFix(bericht,
  { verwaisteLoeschen: false, doppelteLoeschen: true });
check("Auto-Fix-Plan nur doppelt löschen",
  planNurDoppelt.deleteIds.join() === "col:kopie" && planNurDoppelt.gesamt === 5);
check("Auto-Fix: leere Welt = nichts offen",
  analyzeColliderFix([], []).offenGesamt === 0
  && planColliderFix(analyzeColliderFix([], []),
    { verwaisteLoeschen: true, doppelteLoeschen: true }).gesamt === 0);

if (fails) { console.error(`\n${fails} Test(s) fehlgeschlagen`); process.exit(1); }
console.log("\nAlle Collider-Tests bestanden.");
