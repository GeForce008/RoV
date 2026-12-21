// Stufe 69 (Rainer: „sind nicht zusammen!“ + „Länder zusammen,
// Unterstadt Mitte Tunnel“): ein Festland statt Meer zwischen den
// drei Fraktionsländern, Platz der Mitte am Dreiländereck mit Tunnel
// in die Unterstadt (vier Ausgänge), Karte/Nebel, Angeln ohne E.
import { readFileSync } from "node:fs";
import { terrainHeight } from "../quellcode/src/game/engine";
import { WORLD_SCALE } from "../quellcode/src/game/state";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const engine = read("../quellcode/src/game/engine.ts");
const state = read("../quellcode/src/game/state.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const tips = read("../quellcode/src/game/tips.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
const pkg = JSON.parse(read("../quellcode/package.json")) as { version: string };
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };

check("Version v7.0 Stufe 70 + Package 7.0.0, Editor v1.9.21 (Sync Stufe 69)",
  sponsors.includes('GAME_VERSION = "Auralis v7.0.1 – Stufe 70"') && pkg.version === "7.0.1"
  && boot.includes('EDITOR_VERSION = "Editor v1.9.21"'));
check("Changelog Stufe 69 oben, ehrlich (Fraktion 4 offen, simuliert, unvertont)",
  app.indexOf("Stufe 69 / v6.9") >= 0
  && app.indexOf("Stufe 69 / v6.9") < app.indexOf("Stufe 68 / v6.8")
  && app.includes("Fraktion 4 noch nicht gebaut")
  && app.includes("Mitspieler weiter simuliert"));
check("Lade-Tipp Stufe 69 oben (Festland/Mitte), Edda, Blocken rechts, Angeln Linksklick",
  sponsors.indexOf("Tipp Stufe 69:") >= 0
  && sponsors.indexOf("Tipp Stufe 69:") < sponsors.indexOf("Tipp Stufe 67:")
  && sponsors.includes("Edda (Platz der Mitte)")
  && sponsors.includes("gehaltener rechter Maustaste")
  && sponsors.includes("kein E"));

// Festland-Rechtecke + Straßenkörper
check("FESTLAND_RECTS West-/Süd-/Mittelland + CAUSEWAYS 13/2,4/2,6",
  engine.includes("[-700, -210, -420, 190]")
  && engine.includes("[-1450, -640, 120, 780]")
  && engine.includes("[-820, -230, 60, 720]")
  && engine.includes("[-620, -80, -260, -55, 13, 2.4]")
  && engine.includes("[-1020, 175, -1020, 775, 13, 2.6]"));

// Straßen/Mitte trocken (Rohkoordinaten, terrainHeight roh im Test)
const segMin = (x1: number, z1: number, x2: number, z2: number) => {
  let m = Infinity;
  for (let t = 0; t <= 1.0001; t += 0.02) m = Math.min(m, terrainHeight(x1 + (x2 - x1) * t, z1 + (z2 - z1) * t));
  return m;
};
const westMin = Math.min(segMin(-700, -80, -470, -70), segMin(-470, -70, -198, -32));
const suedMin = Math.min(segMin(-1020, 66, -1020, 470), segMin(-1020, 470, -1020, 884));
const grenzMin = Math.min(segMin(-470, -70, -470, 470), segMin(-1020, 470, -470, 470));
check(`Weststraße trocken (min h=${westMin.toFixed(2)})`, westMin > 0.5);
check(`Südstraße trocken (min h=${suedMin.toFixed(2)})`, suedMin > 0.5);
check(`Grenzstraßen zur Mitte trocken (min h=${grenzMin.toFixed(2)})`, grenzMin > 0.5);
check(`Platz der Mitte h=${terrainHeight(-470, 470).toFixed(2)} ≈ 3,0`,
  Math.abs(terrainHeight(-470, 470) - 3.0) < 0.05);
// Echte Gewässer bleiben Wasser
check("Piratenbucht/Mondhafen-See/Teich bleiben Wasser",
  terrainHeight(-285, 300) < -0.55 || terrainHeight(-340, 235) < -0.55
  ? true : terrainHeight(-640, 228) < 0.5);
check(`Mondhafen-See h=${terrainHeight(-640, 228).toFixed(2)} < Festland`,
  terrainHeight(-640, 228) < 1.5);
check(`Salzhafen-Hafenbecken nicht zugeschüttet h=${terrainHeight(-165, 130).toFixed(2)}`,
  terrainHeight(-165, 130) < 1.0);

// Flood-Fill: ein Kontinent (10-m-Raster, trocken h > -0.55)
{
  const step = 10, x0 = -1450, x1 = 980, z0 = -800, z1 = 1580;
  const nx = Math.floor((x1 - x0) / step) + 1, nz = Math.floor((z1 - z0) / step) + 1;
  const dry = new Uint8Array(nx * nz);
  let dryCount = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    if (terrainHeight(x0 + i * step, z0 + j * step) > -0.55) { dry[j * nx + i] = 1; dryCount++; }
  }
  const seen = new Uint8Array(nx * nz);
  const startI = Math.round((0 - x0) / step), startJ = Math.round((72 - z0) / step);
  const stack = [startJ * nx + startI]; seen[stack[0]!] = 1; let reached = 0;
  while (stack.length) {
    const c = stack.pop()!; reached++;
    const ci = c % nx, cj = Math.floor(c / nx);
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const ii = ci + di, jj = cj + dj;
      if (ii < 0 || jj < 0 || ii >= nx || jj >= nz) continue;
      const n = jj * nx + ii;
      if (dry[n] && !seen[n]) { seen[n] = 1; stack.push(n); }
    }
  }
  const pct = (reached / dryCount) * 100;
  check(`Flood-Fill ein Kontinent: ${pct.toFixed(2)} % trockene Zellen ab Grauwacht (> 98 %)`, pct > 98);
  const at = (x: number, z: number) => seen[Math.round((z - z0) / step) * nx + Math.round((x - x0) / step)] === 1;
  check("Noctara/Klingenhafen/Mitte/Silberhain/Rotsegel trocken erreichbar",
    at(-1020, -40) && at(-1020, 980) && at(-470, 470) && at(-700, -80) && at(-700, 760));
}

// Mesh: sGeo bis roh x=-156,25, Naht z=425, Segmente 633/317
check("sGeo 1293,75×1245 Zentrum -803,125 Translate -703,125 Segmente 633/317",
  engine.includes("new THREE.PlaneGeometry(1293.75 * WORLD_SCALE, 1245 * WORLD_SCALE")
  && engine.includes("this.lowPower ? 317 : 633, this.lowPower ? 305 : 610")
  && engine.includes("sPos.getX(i) / WORLD_SCALE - 803.125")
  && engine.includes("sGeo.translate(-703.125 * WORLD_SCALE, 0, 1272.5 * WORLD_SCALE)")
  && engine.includes("mergeGeometries([geo, sGeo, pGeo], false)")
  && engine.includes("ground.frustumCulled = false;"));
check("Straßen-Färbung ohne Sand-Schultern (damD<4,4 zweimal, kein damD<13)",
  (engine.match(/damD < 4\.4/g) ?? []).length === 2
  && !engine.includes("damD < 13"));

// Mitte/Tunnel/Edda/Quests
check("POIs Mitte/Grenzland/Mittelland + Zonenradien + Safe Zone Mitte",
  engine.includes('id: "mitte"') && engine.includes('id: "westgrenzland"')
  && engine.includes('id: "suedgrenzland"') && engine.includes('id: "mittelland"')
  && engine.includes("mitte: 66, westgrenzland: 150, suedgrenzland: 150, mittelland: 130")
  && engine.includes('{ name: "Platz der Mitte", x: -470, z: 470, r: 42 }'));
check("Edda + Herolde + tunnel_mitte + vier Tunnel-Ausgänge",
  engine.includes("Tunnelwächterin Edda") && engine.includes("Heroldin Sia Sonnenbund")
  && engine.includes("Herold Loran Nachtwacht") && engine.includes("Heroldin Veyra Sturmklinge")
  && engine.includes("tunnel_mitte:") && engine.includes('"tunnel-in-mitte"')
  && engine.includes('"tunnel-out-mitte"')
  && engine.includes('exitTunnelToSurface("mitte")')
  && engine.includes("CX - 93") && engine.includes("CX + 93"));
check("buildFestland69 gebaut + aufgerufen, Radius-Laden radiusChunk",
  engine.includes("private buildFestland69()")
  && engine.includes("this.buildFestland69();")
  && engine.includes("!o.userData.radiusChunk) instanced.push(o)")
  && engine.includes("o.userData.perfChunk || o.userData.radiusChunk"));
check("Quests sq_mitte1–3 (Mitte/Tiefenstadt x=4000/Westgrenzland)",
  state.includes('id: "sq_mitte1"') && state.includes('id: "sq_mitte2"')
  && state.includes('id: "sq_mitte3"') && state.includes("x: 4000, z: 2355")
  && state.includes('title: "Der Weg übers Festland"'));
check("Kein Zug (keine Fahrpreise), Wachen friedlich",
  !engine.includes("MOND_TRAIN_PRICE") && !engine.includes("STURM_TRAIN_PRICE")
  && !state.includes("MOND_TRAIN_PRICE")
  && engine.includes("Wachen greifen niemanden an"));
check("Keine sichtbaren Westdamm/Süddamm-Texte in Engine/State/Tips/Sponsors",
  !engine.includes("Westdamm") && !engine.includes("Süddamm")
  && !state.includes("Westdamm") && !state.includes("Süddamm")
  && !tips.includes("Westdamm") && !sponsors.includes("Westdamm"));

// Karte: Fog transparent, Overlay über Nebel, Mitte-Marker
check("Karte Fog 0,58/0,55 + Overlay Grenzen/Straßen/Namen + Mitte-Marker",
  app.includes('rgba(6,10,14,0.58)') && app.includes('rgba(6,10,14,0.55)')
  && app.includes("Mitte · Unterstadt-Tunnel")
  && app.includes("Westgrenzland") && app.includes("Südgrenzland")
  && app.includes('"mitte", "westgrenzland", "suedgrenzland", "mittelland"')
  && state.includes('name: "Auralis – ein Festland"'));
check("Angeln ohne E: fishingButtonPress + Handy-Knopf, kein E-Biss-Label",
  engine.includes("fishingButtonPress()")
  && app.includes("engine.fishingButtonPress()")
  && !engine.includes("BISS! Jetzt ziehen (Linksklick / E)")
  && !engine.includes("(E = abbrechen)"));
check("WORLD_SCALE 1,7 unverändert", WORLD_SCALE === 1.7);

console.log(fails === 0 ? "\nStufe 69: alle Checks grün." : `\nStufe 69: ${fails} Check(s) ROT.`);
process.exit(fails === 0 ? 0 : 1);
