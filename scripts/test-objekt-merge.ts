// Editor v1.7: Zwei Editoren parallel (Dorf A / Dorf B) simulieren.
import { buildWeltOverrides, mergeBericht, mergeWeltOverrides3 } from "../src/game/weltOverrides";

let fails = 0;
const check = (name: string, cond: boolean) => {
  console.log(`${cond ? "✓" : "✗"} ${name}`);
  if (!cond) fails++;
};
const ov = (x: Record<string, unknown>) => buildWeltOverrides(x as never);
// stabileId = Originalplatz (ändert sich beim Verschieben nicht)
const haus = (id: string, name: string, x: number) =>
  ({ id, stabileId: `s:haus:${name}@orig,0`, name, aktion: "verschoben", neu: { x, z: 0, rot: 0, scale: 1 } });

// Basis: beide laden denselben Stand
const basis = ov({ aenderungen: [haus("haus:1", "dorf-a", 10), haus("haus:2", "dorf-b", 100)],
  terrain: { deltas: [{ x: 1, z: 1, delta: 0.5 }] }, neueObjekte: [], colliderAenderungen: [] });
// Kumpel: Dorf B verschoben + neues Objekt + Terrain-Zelle geändert, veröffentlicht zuerst
const kumpel = ov({ aenderungen: [haus("haus:1", "dorf-a", 10), haus("haus:2", "dorf-b", 120)],
  terrain: { deltas: [{ x: 1, z: 1, delta: 0.5 }, { x: 5, z: 5, delta: 1 }] },
  neueObjekte: [{ id: "neu:1", stabileId: "s:baum:neu@50,50", typ: "baum", x: 50, z: 50 }],
  colliderAenderungen: [{ id: "col:1", aktion: "geaendert", neu: { kind: "box", x: 120, z: 0 } }] });
const liveNachKumpel = mergeWeltOverrides3(basis, basis, kumpel).overrides;
// Ronny (noch alte Basis): Dorf A verschoben + Weg neu + Textur, veröffentlicht danach
const ronny = ov({ aenderungen: [haus("haus:1", "dorf-a", 15), haus("haus:2", "dorf-b", 100)],
  terrain: { deltas: [{ x: 1, z: 1, delta: 0.9 }] },
  wege: [{ id: "weg:1", stabileId: "s:weg:pfad@0,0", name: "Pfad", geaendert: true, punkte: [{ x: 0, z: 0 }] }],
  texturen: [{ id: "tex:1", name: "Ronny-Textur" }], neueObjekte: [], colliderAenderungen: [] });
const m = mergeWeltOverrides3(basis, liveNachKumpel, ronny);
const aend = m.overrides.aenderungen as { name: string; neu: { x: number } }[];
check("Dorf A (Ronny) drin", aend.find((a) => a.name === "dorf-a")?.neu.x === 15);
check("Dorf B (Kumpel) bleibt", aend.find((a) => a.name === "dorf-b")?.neu.x === 120);
check("Neues Objekt Kumpel bleibt", (m.overrides.neueObjekte as unknown[]).length === 1);
check("Collider Kumpel bleibt", (m.overrides.colliderAenderungen as unknown[]).length === 1);
check("Weg + Textur Ronny drin", (m.overrides.wege as unknown[]).length === 1 && (m.overrides.texturen as unknown[]).length === 1);
const deltas = (m.overrides.terrain as { deltas: { x: number; delta: number }[] }).deltas;
check("Terrain beide Zellen", deltas.length === 2 && deltas.find((d) => d.x === 1)?.delta === 0.9);
check("Keine Konflikte Dorf A/B", m.konflikte.length === 0);
check("Übernommen gezählt", m.uebernommen >= 3);

// Konflikt: beide ändern dasselbe Haus verschieden
const ronnyKonflikt = ov({ aenderungen: [haus("haus:1", "dorf-a", 10), haus("haus:2", "dorf-b", 130)] });
const mk = mergeWeltOverrides3(basis, liveNachKumpel, ronnyKonflikt);
check("Konflikt erkannt", mk.konflikte.length === 1 && mk.konflikte[0]!.name === "dorf-b");
check("Konflikt: letzter gewinnt", (mk.overrides.aenderungen as { name: string; neu: { x: number } }[])
  .find((a) => a.name === "dorf-b")?.neu.x === 130);
check("Bericht nennt Konflikt", mergeBericht(mk).includes("Konflikt"));

// Rücknahme: Ronny nimmt eigene alte Änderung zurück, Kumpel hat nichts getan
const ruecknahme = ov({ aenderungen: [haus("haus:2", "dorf-b", 100)] });
const mr = mergeWeltOverrides3(basis, basis, ruecknahme);
check("Rücknahme bleibt weg (kein Auferstehen)",
  (mr.overrides.aenderungen as { name: string }[]).every((a) => a.name !== "dorf-a"));
// Kumpel löscht Eintrag, Ronny ändert anderes Objekt
const kumpelLoescht = mergeWeltOverrides3(basis, basis, ruecknahme).overrides;
const ml = mergeWeltOverrides3(basis, kumpelLoescht, ronny);
check("Löschung Kumpel + Änderung Ronny beide drin",
  (ml.overrides.aenderungen as { name: string; neu: { x: number } }[])
    .find((a) => a.name === "dorf-a")?.neu.x === 15);

console.log(fails ? `\n${fails} FEHLER` : "\nALLE TESTS GRÜN");
process.exit(fails ? 1 : 0);
