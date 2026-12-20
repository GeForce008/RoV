// Stufe 66 (Rainer): Fraktion 1, 2 und 3 zusammen auf einer ganz
// großen Map, jede spawnt in ihrem Gebiet, Unterstadt per Tunnel,
// klare Grenzen, NPCs/Wachen greifen nicht an, Weltkarte zoombar,
// schwarzer Boden Sturmlanden gefixt. Basis: main 91ca23e (Stufe 65).
import { readFileSync } from "node:fs";
import { POIS, ROAD_SEGMENTS, SAFE_ZONES, terrainHeight } from "../quellcode/src/game/engine";
import {
  BORDER_Z, FACTIONS, GUARD_ZONES, MAP_DEFS, SEA_BARRIER_X, WORLD_SCALE,
  factionHomeMap, mapIdAt, sameMap, settlementZoneAt, territoryAt,
} from "../quellcode/src/game/state";
import { isInPlayableArea } from "../quellcode/src/game/karte";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const engine = read("../quellcode/src/game/engine.ts");
const state = read("../quellcode/src/game/state.ts");
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };
const W = (v: number) => v * WORLD_SCALE;

// Eine große Map
check("MAP_DEFS auralis = ganze Map roh x -1450..980, z -800..1580 (Runtime x1,7)",
  MAP_DEFS.auralis.minX === W(-1450) && MAP_DEFS.auralis.maxX === W(980)
  && MAP_DEFS.auralis.minZ === W(-800) && MAP_DEFS.auralis.maxZ === W(1580));
check("mapIdAt: Oberwelt immer auralis (Grauwacht/Noctara/Klingenhafen/Dämme)",
  mapIdAt(W(0), W(72)) === "auralis" && mapIdAt(W(-1020), W(-40)) === "auralis"
  && mapIdAt(W(-1020), W(980)) === "auralis" && mapIdAt(W(-470), W(-70)) === "auralis"
  && mapIdAt(W(-1020), W(470)) === "auralis" && mapIdAt(4000, 2150) === "tiefenstadt");
check("sameMap Oberwelt überall true, Tiefenstadt getrennt",
  sameMap(W(0), W(72), W(-1020), W(980)) && !sameMap(W(0), W(72), 4000, 2150));
check("factionHomeMap immer auralis (Spawn im eigenen Gebiet)",
  factionHomeMap("sonnenbund") === "auralis" && factionHomeMap("nachtwacht") === "auralis"
  && factionHomeMap("sturmklinge") === "auralis");
check("Grenzen: SEA_BARRIER_X roh -470, BORDER_Z roh 470 (Runtime)",
  SEA_BARRIER_X === W(-470) && BORDER_Z === W(470));
check("territoryAt: Sonnenbund/Mondlande/Sturmlande an klaren Grenzen",
  territoryAt(W(0), W(72)).owner === "sonnenbund"
  && territoryAt(W(-1020), W(-40)).owner === "nachtwacht"
  && territoryAt(W(-1020), W(980)).owner === "sturmklinge"
  && territoryAt(W(-469), W(-70)).owner === "sonnenbund"
  && territoryAt(W(-471), W(-70)).owner === "nachtwacht"
  && territoryAt(W(-1020), W(469)).owner === "nachtwacht"
  && territoryAt(W(-1020), W(471)).owner === "sturmklinge");
check("Fraktionen beschreiben Festland, Straßen, Tunnel, Frieden (Stufe 69)",
  Object.values(FACTIONS).every((f) => /Festland/.test(f.desc))
  && state.includes("Weststraße") && state.includes("Südstraße"));

// Frieden
check("Alle GUARD_ZONES hostileTo leer (Wachen greifen niemanden an)",
  GUARD_ZONES.length >= 30 && GUARD_ZONES.every((z) => z.hostileTo.length === 0));
check("settlementZoneAt findet Siedlungen aller Fraktionen",
  settlementZoneAt(W(0), W(72))?.owner === "sonnenbund"
  && settlementZoneAt(W(-1020), W(-40))?.owner === "nachtwacht"
  && settlementZoneAt(W(-1020), W(980))?.owner === "sturmklinge");
check("Engine: hostilePlayer=false, Gäste werden begrüßt, keine Meeressperre",
  engine.includes("const hostilePlayer = false;")
  && engine.includes("Willkommen in ${zone.place}")
  && !engine.includes("unüberwindbar – niemand schwimmt")
  && engine.includes("Grenze überquert:"));
check("SAFE_ZONES Tunnelplätze statt Bahnhöfe",
  SAFE_ZONES.some((z) => z.name === "Tiefentunnel Grauwacht")
  && SAFE_ZONES.some((z) => z.name === "Mondtunnel Noctara")
  && SAFE_ZONES.some((z) => z.name === "Sturmtunnel Klingenhafen"));

// Dämme trocken + Straßen
const damMin = (pts: [number, number][]) => Math.min(...pts.map(([x, z]) => terrainHeight(x, z))); // Rohkoordinaten (worldScaled=false im Test)
const west: [number, number][] = [];
for (let x = -620; x <= -260; x += 10) west.push([x, -80 + ((x + 620) / 360) * 25]);
const sued: [number, number][] = [];
for (let z = 200; z <= 750; z += 10) sued.push([-1020, z]);
check(`Westdamm trocken (min h=${damMin(west).toFixed(2)} > 0), Grenztor h=${terrainHeight(-470, -69).toFixed(2)}`,
  damMin(west) > 0.5 && terrainHeight(-470, -69) > 1.5);
check(`Süddamm trocken (min h=${damMin(sued).toFixed(2)} > 0), Grenztor h=${terrainHeight(-1020, 470).toFixed(2)}`,
  damMin(sued) > 0.5 && terrainHeight(-1020, 470) > 1.5);
check("ROAD_SEGMENTS enthalten West-/Süddamm",
  ROAD_SEGMENTS.some(([a, b, c, d]) => a === -470 && b === -70 && c === -290)
  && ROAD_SEGMENTS.some(([a, b, c, d]) => a === -1020 && b === 240 && d === 470));
check("buildGrenzenTunnel66: Grenzpfähle, Grenztore, Damm-Deko, Tunnelportale",
  engine.includes("private buildGrenzenTunnel66()")
  && engine.includes("this.buildGrenzenTunnel66();")
  && engine.includes("Westgrenzland") && engine.includes("Südgrenzland")
  && engine.includes("causewayDecor(-600, -80, -280, -58)")
  && engine.includes("causewayDecor(-1020, 200, -1020, 750)"));

// Schwarzer Boden / Terrain-Merge
check("Terrain: ein gemergtes Mesh, frustumCulled=false, NaN-Schutz, Süddamm-Abdeckung",
  engine.includes("mergeGeometries([geo, sGeo, pGeo], false)")
  && engine.includes('ground.name = "terrain"')
  && engine.includes("ground.frustumCulled = false;")
  && (engine.match(/Number\.isFinite\(hRaw\) \? hRaw : -3\.2/g) ?? []).length >= 2
  && engine.includes("1245 * WORLD_SCALE"));
check("Klingenhafen-Boden trocken (Rainer-Screenshot X -1871/Z 1542 Runtime)",
  terrainHeight(-1871 / WORLD_SCALE, 1542 / WORLD_SCALE) > 0.5 && terrainHeight(-1020, 980) > 0.5);

// Karte
check("isInPlayableArea: ganze Map inkl. Dämme/Südost, Tiefenstadt draußen",
  isInPlayableArea(W(-470), W(-70)) && isInPlayableArea(W(-1020), W(470))
  && isInPlayableArea(W(900), W(1500)) && isInPlayableArea(W(-1400), W(1500))
  && !isInPlayableArea(4000, 2150));
check("Weltkarte: Zoom bis 600 % (Knöpfe/Mausrad/Doppelklick/Pinch), Prozent, ganze Karte",
  app.includes("Math.min(6, next)") && app.includes("onDoubleClick")
  && app.includes("pinchRef") && app.includes("600 %")
  && app.includes("Ganze Karte anzeigen") && app.includes("Auf mich zentrieren"));
check("Karte/Minimap: Grenzlinien + Gebietsnamen, kein Abdunkeln fremder Länder",
  app.includes("Sonnenbund-Land") && app.includes("Westgrenzland")
  && app.includes("Südgrenzland") && app.includes("Weststraße") && app.includes("Südstraße")
  && !app.includes("Fremde Fraktions-Maps werden auf der"));
check("POIS Tunnel statt Bahnhof",
  POIS.some((p) => p.id === "tiefenbahnhof" && p.name.includes("Tiefentunnel Grauwacht"))
  && POIS.some((p) => p.id === "mondbahnhof" && p.name.includes("Mondtunnel Noctara"))
  && POIS.some((p) => p.id === "sturmbahnhof" && p.name.includes("Sturmtunnel Klingenhafen")));

console.log(fails === 0 ? "\nStufe 66: alle Checks grün" : `\nStufe 66: ${fails} FEHLER`);
process.exit(fails === 0 ? 0 : 1);
