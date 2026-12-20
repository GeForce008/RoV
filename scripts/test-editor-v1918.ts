// Spiel v6.8.2 / Editor v1.9.18 (Ronny-Screenshots 2026-12-20):
// 1) Keine Kollisions-„Atombombe“: Anzeige standardmäßig AUS, dezent
//    (opacity 0.13, depthTest, 120 m), Werkzeug Kollision schaltet ein.
// 2) Haus-Kollision exakt am Haus: Zuordnung nur aus eigenem
//    Fußabdruck (hausColliderPasst), Score = absoluter Abstand,
//    Audit aller Häuser (auditHausKollision + Engine-Log).
// 3) Gebiete-Menü statt Button-Leiste; Dungeon-Sprünge funktionieren
//    (Kamera-Klemmung instanzfähig statt x<=1800 aufs Wasser).
import { readFileSync } from "node:fs";
import { hausColliderPasst, auditHausKollision } from "../quellcode/src/game/colliderEditor";
let fails = 0;
const check = (n: string, ok: boolean) => { console.log(`${ok ? "✔" : "✘ FAIL"} ${n}`); if (!ok) fails++; };
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const engine = read("../quellcode/src/game/engine.ts");
const app = read("../quellcode/src/App.tsx");
const boot = read("../quellcode/src/game/editorBoot.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");

// Versionen
check("Editor v1.9.19", boot.includes('EDITOR_VERSION = "Editor v1.9.19"') && boot.includes('EDITOR_VERSION_NUMMER = "1.9.19"'));
check("Spiel v7.0 Stufe 70 (Kollisions-Fix v6.8.2 erhalten)", sponsors.includes("Auralis v7.0 – Stufe 70"));

// 1) Anzeige
check("Collider-Anzeige Standard AUS", engine.includes("private editorShowColliders = false"));
check("UI-Default showColliders false", app.includes("showColliders: false"));
check("Viz dezent: opacity 0.13 + depthTest + 120 m",
  engine.includes("opacity: 0.13") && engine.includes("depthTest: true") && engine.includes("const RANGE = 120"));
check("Keine alte Atombombe (0.26/depthTest false/240)",
  !engine.includes("transparent: true, opacity: 0.26") && !engine.includes("const RANGE = 240"));
check("Werkzeug Kollision schaltet Anzeige ein",
  engine.includes('if (tool === "kollision" && !this.editorShowColliders)'));
check("Viz-Höhe ab base (echte Collider-Maße)", engine.includes("const ground = c.base ?? terrainHeight(c.x, c.z)"));

// 2) Haus-Zuordnung strikt
check("Zuordnung nutzt hausColliderPasst", engine.includes("hausColliderPasst(c, { x: ox, z: oz, rot: eo.orig!.rot }, fp)"));
check("Score absoluter Abstand", engine.includes("score: dist + penalty(eo.typ) * 3"));
check("Audit-Methode + Log", engine.includes("editorHausKollisionAudit()") && engine.includes("Haus-Kollision-Audit:"));
check("Auswahlbox nur Meshes (keine Sprites)",
  engine.includes("nur Meshes – Sprites") && !engine.includes("box.setFromObject(eo.obj)"));

const fp = { x: 100, z: 50, hw: 5, hd: 4, rot: 0 };
const haus = { x: 100, z: 50, rot: 0 };
check("Eigener Haus-Collider passt", hausColliderPasst({ kind: "box", x: 100, z: 50, hw: 4.5, hd: 3.5, rot: 0 }, haus, fp));
check("Anbau-Collider im Fußabdruck passt", hausColliderPasst({ kind: "box", x: 104, z: 49, hw: 1.5, hd: 2, rot: 0 }, haus, fp));
check("Zaun 8 m daneben passt NICHT", !hausColliderPasst({ kind: "box", x: 108, z: 50, hw: 2, hd: 0.3, rot: 0 }, haus, fp));
check("Nachbarhaus-Collider passt NICHT", !hausColliderPasst({ kind: "box", x: 112, z: 50, hw: 4.5, hd: 3.5, rot: 0 }, haus, fp));
check("Übergroßer Collider passt NICHT", !hausColliderPasst({ kind: "box", x: 100, z: 50, hw: 9, hd: 3.5, rot: 0 }, haus, fp));
check("Schräg gedrehter Collider passt NICHT", !hausColliderPasst({ kind: "box", x: 100, z: 50, hw: 4, hd: 3, rot: 0.7 }, haus, fp));
check("Baum-Kreis im Vorgarten passt NICHT (außerhalb Fußabdruck)",
  !hausColliderPasst({ kind: "circle", x: 100, z: 57, r: 0.4 }, haus, fp));

const auditOk = auditHausKollision([
  { id: "haus:1", x: 100, z: 50, rot: 0, fp, collider: [{ kind: "box", x: 100, z: 50, hw: 4.5, hd: 3.5, rot: 0 }] },
  { id: "haus:2", x: 130, z: 50, rot: 0, fp: { ...fp, x: 130 }, collider: [{ kind: "box", x: 130, z: 50, hw: 4, hd: 3, rot: 0 }] },
]);
check("Audit sauber: 2 Häuser, 0 ohne, 0 Ausreißer",
  auditOk.haeuser === 2 && auditOk.ohneKollision === 0 && auditOk.ausreisser.length === 0 && auditOk.maxAbstand === 0);
const auditBad = auditHausKollision([
  { id: "haus:3", x: 0, z: 0, rot: 0, fp: { x: 0, z: 0, hw: 5, hd: 4, rot: 0 }, collider: [] },
  { id: "haus:4", x: 0, z: 0, rot: 0, fp: { x: 0, z: 0, hw: 5, hd: 4, rot: 0 },
    collider: [{ kind: "box", x: 500, z: 0, hw: 20, hd: 3, rot: 0 }] },
]);
check("Audit findet fehlend + 500-m-Ausreißer + übergroß",
  auditBad.ohneKollision === 1 && auditBad.maxAbstand === 500 && auditBad.uebergross === 1 && auditBad.ausreisser.length >= 3);

// 3) Gebiete-Menü + Sprünge
check("Gebiete-Menü in Kopfleiste", app.includes('["gebiete","Gebiete"]') && app.includes('id==="gebiete"'));
check("Keine Dungeon-Button-Leiste mehr oben",
  !app.includes('className="btn-dark min-h-10 rounded-lg px-2 text-xs font-bold" onClick={()=>engine.editorJumpToDungeon'));
check("Menü-Einträge rufen editorJumpToDungeon", app.includes("engine.editorJumpToDungeon(d.id)"));
check("Liste: Oberwelt + Innenraum + Eingang je Dungeon",
  engine.includes('"oberwelt"') && engine.includes("– Innenraum") && engine.includes("– Eingang"));
check("Klemmung instanzfähig (3600..4400 / Oberwelt groß)",
  engine.includes("clamp(this.editorCamPos.x, 3600, 4400)") &&
  engine.includes("clamp(this.editorCamPos.x, -2700, 1900)") &&
  engine.includes("clamp(this.editorCamPos.z, -1600, 3000)"));
check("Alte Wasser-Klemmung weg", !engine.includes("clamp(this.editorCamPos.x, -900, 1800)"));
// Dungeon-Ziele aus DUNGEONS_RAW parsen: jeder Innenraum x=4000,
// Eingang in Oberwelt, Sprungziel = center bzw. entrance.
const raw = engine.slice(engine.indexOf("const DUNGEONS_RAW"), engine.indexOf("export const DUNGEONS:"));
const eintraege = [...raw.matchAll(/id: "([^"]+)", name: "([^"]+)"[\s\S]*?entrance: \{ x: (-?[\d.]+), z: (-?[\d.]+)[\s\S]*?center: \{ x: (-?[\d.]+), z: (-?[\d.]+) \}/g)];
check(`12 Dungeons geparst (${eintraege.length})`, eintraege.length === 12);
for (const m of eintraege) {
  const [, id, name, ex, ez, cx, cz] = m;
  const clampOk = Number(cx) >= 3600 && Number(cx) <= 4400 && Number(cz) >= -2400 && Number(cz) <= 4200;
  const eingangOk = Math.abs(Number(ex) * 1.7) <= 2700 && Number(ez) * 1.7 >= -1600 && Number(ez) * 1.7 <= 3000;
  check(`Ziel ${name} (${id}): Innenraum x=${cx} z=${cz} in Klemmung, Eingang roh ${ex}/${ez} in Oberwelt`,
    clampOk && eingangOk);
}
check("Sprung setzt Kamera auf center/entrance",
  engine.includes("this.editorCamPos.set(d.center.x, 6.5, d.center.z + 38)") &&
  engine.includes("const { x, z } = d.entrance"));

if (fails) { console.error(`\n${fails} FAIL`); process.exit(1); }
console.log("\nALL PASSED");
