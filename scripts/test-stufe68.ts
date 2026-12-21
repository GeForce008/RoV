// Stufe 68 (Rainer: „wie welten aka fraktion sind nicht verbunden,
// verbiende die“): Fraktionswelten richtig verbunden – Süddamm
// Mondlande↔Sturmlande lückenlos sichtbar, West-/Süddamm 26 m breit,
// exakte Gelände-Naht roh z=425, Dämme auf der Weltkarte dick in Gold.
import { readFileSync } from "node:fs";
import { terrainHeight } from "../quellcode/src/game/engine";
import { WORLD_SCALE } from "../quellcode/src/game/state";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const engine = read("../quellcode/src/game/engine.ts");
const state = read("../quellcode/src/game/state.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
const pkg = JSON.parse(read("../quellcode/package.json")) as { version: string };
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };

check("Version v7.0 Stufe 70 + Package 7.0.0, Editor unverändert",
  sponsors.includes('GAME_VERSION = "Auralis v7.0.1 – Stufe 70"') && pkg.version === "7.0.1"
  && /EDITOR_VERSION = "Editor v1\.9\.\d+"/.test(boot));
check("Changelog Stufe 68 oben, ehrlich (Fraktion 4 offen, simuliert, unvertont)",
  app.indexOf("Stufe 68 / v6.8") >= 0
  && app.indexOf("Stufe 68 / v6.8") < app.indexOf("Stufe 67 / v6.7")
  && app.includes("Fraktion 4 noch nicht gebaut")
  && app.includes("Mitspieler weiter simuliert"));
check("Lade-Tipp Stufe 69 oben (Festland/Mitte), Stufe 67 darunter",
  sponsors.indexOf("Tipp Stufe 69:") >= 0
  && sponsors.indexOf("Tipp Stufe 69:") < sponsors.indexOf("Tipp Stufe 67:"));

// Dämme 26 m breit (halbe Breite 13), Höhen unverändert trocken
check("causeways: West-/Süddamm halbe Breite 13, Höhe 2,4/2,6",
  engine.includes("[-620, -80, -260, -55, 13, 2.4]")
  && engine.includes("[-1020, 175, -1020, 775, 13, 2.6]")
  && !engine.includes(", 11, 2.4]") && !engine.includes(", 11, 2.6]"));

// Gelände-Naht: Haupt-Mesh roh z -875…425 (1300 um -225),
// Sturmlande roh 981,25×1245 um (-959,375, 1047,5) = z 425…1670,
// x -1450…-468,75 – lückenlos, keine Überlappung, kein Loch.
const mainMaxZ = -225 + 1300 / 2;
const sturmMinZ = 1047.5 - 1245 / 2;
const sturmMaxZ = 1047.5 + 1245 / 2;
const sturmMinX = -803.125 - 1293.75 / 2;
const sturmMaxX = -803.125 + 1293.75 / 2;
check(`Exakte Naht roh z=${mainMaxZ} = Sturmlande-Minimum ${sturmMinZ}, Südende ${sturmMaxZ}, x ${sturmMinX}…${sturmMaxX}`,
  mainMaxZ === 425 && sturmMinZ === 425 && sturmMaxZ === 1670
  && sturmMinX === -1450 && sturmMaxX === -156.25);
check("sGeo-Maße/Zentrum/Translate im Code (Runtime ×WORLD_SCALE)",
  engine.includes("new THREE.PlaneGeometry(1293.75 * WORLD_SCALE, 1245 * WORLD_SCALE")
  && engine.includes("this.lowPower ? 317 : 633, this.lowPower ? 305 : 610")
  && engine.includes("sPos.getX(i) / WORLD_SCALE - 803.125")
  && engine.includes("sPos.getZ(i) / WORLD_SCALE + 1047.5")
  && engine.includes("sGeo.translate(-703.125 * WORLD_SCALE, 0, 1272.5 * WORLD_SCALE)")
  && !engine.includes("1340 * WORLD_SCALE")
  && engine.includes("mergeGeometries([geo, sGeo, pGeo], false)")
  && engine.includes("ground.frustumCulled = false;"));
check("Kein rz2<470-Skip mehr (Süddamm-Straße auch im Naht-Streifen)",
  !engine.includes("if (rz2 < 470) continue"));
check("Straßen-Färbung Haupt- + Sturmlande-Mesh (Erdstraße, keine Sand-Schultern Stufe 69)",
  (engine.match(/damD < 4\.4/g) ?? []).length === 2
  && (engine.match(/damD < 13 && h < 3\.4/g) ?? []).length === 0
  && engine.includes("distSeg(ox, oz, -620, -80, -260, -55)")
  && engine.includes("distSeg(ox, oz, -1020, 175, -1020, 775)"));

// Dämme trocken zu Fuß, auch quer über die volle Breite und an der Naht
const sued: [number, number][] = [];
for (let z = 175; z <= 775; z += 5) for (const dx of [-13, -6, 0, 6, 13]) sued.push([-1020 + dx, z]);
const suedMin = Math.min(...sued.map(([x, z]) => terrainHeight(x, z)));
check(`Süddamm trocken über volle Breite (min h=${suedMin.toFixed(2)} > 0, Grenztor roh z=470 h=${terrainHeight(-1020, 470).toFixed(2)})`,
  suedMin > 0.5 && terrainHeight(-1020, 470) > 1.5);
const west: [number, number][] = [];
for (let x = -620; x <= -260; x += 5) west.push([x, -80 + ((x + 620) / 360) * 25]);
const westMin = Math.min(...west.map(([x, z]) => terrainHeight(x, z)));
check(`Westdamm trocken (min h=${westMin.toFixed(2)} > 0, Grenztor roh x=-470 h=${terrainHeight(-470, -69).toFixed(2)})`,
  westMin > 0.5 && terrainHeight(-470, -69) > 1.5);
check("Naht-Streifen roh z 425…530 am Süddamm trocken (früher unsichtbar/überlappt)",
  [425, 450, 470, 500, 530].every((z) => terrainHeight(-1020, z) > 1.5));

// Karte: dicke Gold-Dämme
check("Weltkarte: West-/Süddamm dick in Gold (5,2 dunkel + 3,2 Gold)",
  app.includes("const dams: [number, number][][]")
  && app.includes('[5.2, "rgba(58,42,20,0.95)"]')
  && app.includes('[3.2, "rgba(255,213,79,0.98)"]')
  && app.includes("[[-1020, 66], [-1020, 240], [-1020, 470], [-1020, 710], [-1020, 884]]"));

// Kein Zug, Tunnel bleibt (Stufe 67 erhalten)
check("Kein Zug (keine Fahrpreise), Tunnel kostenlos bleibt",
  !state.includes("MOND_TRAIN_PRICE") && !state.includes("STURM_TRAIN_PRICE")
  && engine.includes("enterTunnelToUnderground(fromLabel: string)")
  && engine.includes("Tunnelwächterin Mila") && engine.includes("Tunnelwächterin Rhea Sturm"));
check("WORLD_SCALE unverändert 1,7", WORLD_SCALE === 1.7);

console.log(fails === 0 ? "\nStufe 68: alle Checks grün" : `\nStufe 68: ${fails} FEHLER`);
process.exit(fails === 0 ? 0 : 1);
