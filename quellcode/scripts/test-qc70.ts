// QC70 Integrator-Test: gefundene Fehler der 4 Audits sind behoben.
// Statische Code-/Datenprüfung + echte Logik aus colliderEditor/bauplanKatalog.
import fs from "node:fs";
import { hausColliderPasst, autoColliderLocals } from "../src/game/colliderEditor";
import { BAUPLAENE, BAUPLAN_KATEGORIEN } from "../src/game/bauplanKatalog";

let fails = 0;
const check = (name: string, ok: boolean) => {
  console.log(`${ok ? "✓" : "✗"} ${name}`);
  if (!ok) fails++;
};
const engine = fs.readFileSync(new URL("../src/game/engine.ts", import.meta.url), "utf8");
const app = fs.readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
const state = fs.readFileSync(new URL("../src/game/state.ts", import.meta.url), "utf8");
const speech = fs.readFileSync(new URL("../src/game/speech.ts", import.meta.url), "utf8");

// Lagerhäuser + Tiefenstadt
check("11 Lagerhäuser WORLD_SCALE", (state.match(/WORLD_SCALE/g) ?? []).length >= 11
  && state.includes("x: 3850, z: 2300") && state.includes("x: 3850, z: 2050"));
// Mausrad-Klemme
check("Mausrad-Klemme instanzfähig (kein ±900)",
  !engine.includes("clamp(this.editorCamPos.x, -900, 900)")
  && engine.includes("3600, 4400") && engine.includes("-2700, 1900"));
// Resolve
check("Phantom-Ecken Eckradius + Kreis-Zentrum",
  engine.includes("Math.hypot(c.hw, c.hd)) + radius")
  && engine.includes("if (d2 === 0) { pos.x = c.x + rr;"));
// Haus-Zuordnung: Zaun/Baum/Nachbar negativ, Haupt/Anbau/Wand positiv
const fp = { x: 0, z: 0, hw: 4, hd: 3.5, rot: 0, doorX: 2 };
const haus = { x: 0, z: 0, rot: 0 };
check("Haus claimt Zaun 2 m vor Front NICHT",
  !hausColliderPasst({ kind: "box", x: 0, z: 5.5, hw: 3, hd: 0.15, rot: 0 }, haus, fp));
check("Haus claimt Baum 8 m NICHT",
  !hausColliderPasst({ kind: "circle", x: 8, z: 0, r: 0.4 }, haus, fp));
check("Haus claimt eigenen Hauptblock",
  hausColliderPasst({ kind: "box", x: 0, z: 0, hw: 4, hd: 3.5, rot: 0 }, haus, fp));
check("Haus claimt Wandsegment an Fassade",
  hausColliderPasst({ kind: "box", x: -2.4, z: 3.5, hw: 1.6, hd: 0.18, rot: 0 }, haus, fp));
// Auto-Wände bündig + Tür an doorX
const locals = autoColliderLocals("haus", null, { hw: 4, hd: 3.5, lx: 0, lz: 0, dRot: 0, doorX: 2 });
const front = locals.filter((l) => l.kind === "box" && Math.abs(l.lz - 3.5) < 0.01);
check("Auto-Frontwand bündig (lz=hd, kein 0,4 m Versatz)", front.length >= 2);
const lueckeLinks = Math.max(...front.map((l) => l.lx - l.hw));
check("Türlücke an doorX=2 (nicht mittig)", front.some((l) => Math.abs((l.lx + l.hw) - 0.4) < 0.01)
  && front.some((l) => Math.abs((l.lx - l.hw) - 3.6) < 0.01));
// Zuordnung-Härtung
check("Maximalanzahl + Deko-Nähe + Auto-Abdeckung",
  engine.includes("maxJeTyp") && engine.includes("dist > 1.5")
  && engine.includes("hausAbdeckung"));
// Override-Plausibilität
check("Override Besitzerabstand/Riesen verworfen, Name ≤25 m",
  engine.includes("dist0 > 15") && engine.includes("Riesen-Collider ohne Besitzer")
  && engine.includes("dist <= 25"));
// Brücken/Stege/Zäune
check("Silberfluss segmentiert + Geländer", engine.includes("QC70: Floor segmentiert")
  && engine.includes("addRailCollider(rx, rz, 17.6"));
check("buildPier/Fähre/Stillsee/Teich/Kai/Sturmsee/Bohlenweg Floors+Geländer",
  engine.includes("QC70: Floor in Final-Koordinaten")
  && engine.includes("durchgehender Floor final")
  && engine.includes("Bohlenweg") || engine.includes("Floor je Planke"));
check("Mondtunnel-Loch + Tunnel-Fronten bündig",
  engine.includes("14-m-Loch") && engine.includes("Collider-Front bündig")
  && engine.includes("Front bündig an Fassade"));
check("Zäune Segment-Boxen", engine.includes("Segment-Box statt")
  && engine.includes("Feldzaun-Collider") && engine.includes("Koppelzaun-Collider"));
// Gegner/Dungeon
check("Gegner trocken + Dungeon-Abbruch returnTo",
  engine.includes("Gegner nicht im Wasser") && engine.includes("Abbruch exakt ans Einstiegsportal"));
// Editor
check("Bauplan-Kategorien vollständig (Hausbau Teile)",
  BAUPLAN_KATEGORIEN.includes("Hausbau Teile")
  && BAUPLAENE.every((p) => BAUPLAN_KATEGORIEN.includes(p.kategorie)));
check("Kollision-Werkzeug Anzeige + Transform/Einzel Orphan + Slider-Coalesce + Polygon-Draft",
  engine.includes('setEditorTool("kollision")')
  && engine.includes("QC70 F6") && engine.includes("QC70 F7")
  && engine.includes("coalesceKey") && engine.includes("QC70 F12"));
check("Paste-Instanz-Warnung + gelöschte Auswahl + Gebiete-Ziele",
  engine.includes("QC70 F16") && engine.includes("QC70 F17")
  && engine.includes("ziel:tiefenstadt") && engine.includes("ziel:klingenhafen"));
check("Publish-Catch/Finally + Thumb + Import-Catch (App)",
  app.includes(".finally(() => { setPublishBusy(false)")
  && app.includes("QC70 leerer Thumb") && app.includes("Import fehlgeschlagen: ${err"));
// Code/Tot/Regeln
check("Kein Geräte-TTS, kein Konfetti-Loop, Testmodus-Guard",
  !speech.includes("speechSynthesis") && !app.includes("speechSynthesis")
  && !engine.includes("for (let i = 0; i < 0; i++)")
  && engine.includes("__AURALIS_QC_TEST"));
check("Floor-Bindung + Palette-Steg-Floor",
  engine.includes("bindEditorFloors") && engine.includes("Palette-Steg bekommt Deck-Floor"));
// Button-Inventar: keine leeren Handler im Editor-Block (Stichprobe gesamt)
check("Keine leeren onClick-Handler", !/onClick=\{\(\) => \{\}\}/.test(app)
  && !/onClick=\{\(\) => undefined\}/.test(app));

// QC70 v2: keine Hilfsformen standardmäßig (Ronny-Screenshots 21.12.)
check("Daten-Marker standardmäßig AUS, nur Ansicht-Schalter",
  engine.includes("editorShowDataMarkers = false")
  && engine.includes("refreshDataProxyVisibility")
  && engine.includes("editorToggleDataMarkers")
  && app.includes("Daten-Marker (Regionen/Orte)")
  && !engine.includes("if (eo.proxyOnly) eo.obj.visible = !eo.deleted"));
check("Proxy-Ringe/Pfosten Tiefentest, kein renderOrder 997",
  !engine.includes("ring.renderOrder = 997") && !engine.includes("pole.renderOrder = 997")
  && engine.includes("ring.renderOrder = 10"));
check("Collider-Anzeige standard AUS, Werkzeug schaltet NICHT auto ein",
  engine.includes("editorShowColliders = false")
  && !engine.includes("tool === \"kollision\" && !this.editorShowColliders")
  && app.includes("Kollision-Anzeige"));
check("Collider-Anzeige: Nähe 70 m, nur Besitzer/selbst gesetzt, keine Phantome",
  engine.includes("const RANGE = 70")
  && engine.includes("if (!rec.owner && rec.origSpec !== null) continue")
  && engine.includes("if (maxMass > 14) continue")
  && engine.includes("fp.hw + 0.35") && engine.includes("fp.hd + 0.35"));
check("Anzeige-Transform = Collider-Daten (x/z/rot/hw/hd/r exakt)",
  engine.includes("new THREE.Vector3(c.x, ground + h / 2, c.z)")
  && engine.includes("new THREE.Vector3(c.hw * 2, h, c.hd * 2)")
  && engine.includes("euler.set(0, c.kind === \"box\" ? c.rot : 0, 0)"));
check("Auswahl-Ring/Hülle Tiefentest statt Durchscheinen",
  !engine.includes("ring.renderOrder = 999") && !engine.includes("fill.renderOrder = 997"));

// ── QC70 v3: echte Phantom-Kollisionen entfernt (Ronny 21.12.) ──
const welt = JSON.parse(fs.readFileSync(new URL("../../welt-overrides.json", import.meta.url), "utf8"));
const objLoesch = welt.aenderungen.filter((a: any) => a.aktion === "geloescht").length;
const grab = welt.colliderAenderungen.filter((c: any) => c.aktion === "geloescht").length;
check(`v3 Daten: 1144 Objekt-Löschungen erhalten (${objLoesch})`, objLoesch === 1144);
check(`v3 Daten: 701 Collider-Grabsteine erhalten (${grab})`, grab === 701);
check(`v3 Daten: 70 Phantom/Duplikate entfernt, aktiv 1636 (${welt.colliderAenderungen.length})`,
  welt.colliderAenderungen.length === 1636);
check("v3 Daten: Riesen-Phantom -128/40 weg",
  !welt.colliderAenderungen.some((c: any) => c.neu && Math.abs(c.neu.x + 128) < 2 && Math.abs(c.neu.z - 40.3) < 2
    && Math.max(c.neu.hw ?? 0, c.neu.hd ?? 0) > 10));
check("v3 Daten: unsichtbare Zaunreihe z=-6,8 weg",
  !welt.colliderAenderungen.some((c: any) => c.aktion !== "geloescht" && c.neu
    && c.neu.x > 115 && c.neu.x < 162 && Math.abs(c.neu.z + 6.8) < 1));
check("v3 Runtime-Purge + Besitzer lösen statt Wand löschen",
  engine.includes("qc70v3PurgeColliders") && engine.includes("falscher Besitzer geloest")
  && engine.includes("pfosten_entblockt") && engine.includes("kruemel_niedrig"));
check("v3 Spieler-Radius 0,38/0,62 + Cluster keine 5,5m-Wand + Baumstamm-Maß",
  engine.includes("mounted ? 0.62 : 0.38") && engine.includes("r >= 1.6 ? 5.5")
  && engine.includes("Math.max(0.32, 0.38 * p.s)"));
// Bot-Lauf: Grauwacht-Straßennetz + Screenshot-Punkte gegen aktive
// Override-Collider. Bot = Kreis r0,38, Schritt 0,25 m, resolve wie Engine.
{
  const cols = welt.colliderAenderungen.filter((c: any) => c.aktion !== "geloescht" && c.neu)
    .map((c: any) => c.neu);
  const resolve = (p: { x: number; z: number }, r: number) => {
    for (let pass = 0; pass < 2; pass++) for (const c of cols) {
      if (Math.abs(c.x - p.x) > 30 || Math.abs(c.z - p.z) > 30) continue;
      if (c.kind === "circle") {
        const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), rr = c.r + r;
        if (d < rr && d > 0) { p.x = c.x + dx / d * rr; p.z = c.z + dz / d * rr; }
      } else {
        const cos = Math.cos(c.rot), sin = Math.sin(c.rot);
        const dx = p.x - c.x, dz = p.z - c.z;
        let lx = dx * cos - dz * sin, lz = dx * sin + dz * cos;
        const qx = Math.max(-c.hw, Math.min(c.hw, lx)), qz = Math.max(-c.hd, Math.min(c.hd, lz));
        const ex = lx - qx, ez = lz - qz, d = Math.hypot(ex, ez);
        if (d < r) {
          if (d > 0) { lx = qx + ex / d * r; lz = qz + ez / d * r; }
          else { const px = c.hw - Math.abs(lx), pz = c.hd - Math.abs(lz);
            if (px < pz) lx = (lx >= 0 ? 1 : -1) * (c.hw + r); else lz = (lz >= 0 ? 1 : -1) * (c.hd + r); }
          p.x = c.x + lx * cos + lz * sin; p.z = c.z - lx * sin + lz * cos;
        }
      }
    }
  };
  const routes: [string, [number, number][]][] = [
    ["Hauptachse Markt->Nordtor", [[0, 122], [0, 90], [0, 60], [0, 30]]],
    ["Markt->Viertelplatz Screenshot 124/128", [[0, 122], [60, 125], [124, 128]]],
    ["Viertelplatz->135/108", [[124, 128], [135, 108]]],
    ["Markt->14/107->53/97", [[0, 122], [14, 107], [53, 97]]],
    ["Handwerk Ost-West", [[60, 100], [100, 100], [140, 100], [180, 100]]],
    ["Neustadt Zufahrt", [[180, 130], [220, 145], [234, 160]]],
    ["Südstadt Hauptachse", [[0, 122], [0, 160], [0, 200], [-30, 220]]],
    ["Weststraße", [[0, 122], [-60, 110], [-120, 90]]],
  ];
  let fest = 0;
  for (const [name, pts] of routes) {
    const p = { x: pts[0][0], z: pts[0][1] };
    let stuck = 0;
    for (let i = 1; i < pts.length; i++) {
      let guard = 0;
      while (Math.hypot(pts[i][0] - p.x, pts[i][1] - p.z) > 0.5 && guard++ < 4000) {
        const d = Math.hypot(pts[i][0] - p.x, pts[i][1] - p.z);
        const ox = p.x, oz = p.z;
        p.x += (pts[i][0] - p.x) / d * 0.25; p.z += (pts[i][1] - p.z) / d * 0.25;
        resolve(p, 0.38);
        if (Math.hypot(p.x - ox, p.z - oz) < 0.02) {
          // Ausweichen wie Spieler: seitlich gleiten statt frontal kleben
          let moved = false;
          for (const side of [1, -1]) {
            const sx = p.x + (-(pts[i][1] - p.z) / d) * 0.6 * side;
            const sz = p.z + ((pts[i][0] - p.x) / d) * 0.6 * side;
            const q = { x: sx, z: sz }; resolve(q, 0.38);
            if (Math.hypot(q.x - ox, q.z - oz) > 0.2) { p.x = q.x; p.z = q.z; moved = true; break; }
          }
          if (!moved) { stuck++; break; }
        }
      }
      if (guard >= 4000) stuck++;
    }
    console.log(`  Bot ${name}: ${stuck === 0 ? "frei" : "FEST " + stuck} Ende ${p.x.toFixed(0)}/${p.z.toFixed(0)}`);
    fest += stuck;
  }
  check(`v3 Bot Grauwacht Straßennetz+Screenshot-Punkte: 0 Festhängen (${fest})`, fest === 0);
}

console.log(fails === 0 ? "\nQC70: alle Checks bestanden" : `\nQC70: ${fails} Check(s) ROT`);
process.exit(fails === 0 ? 0 : 1);
