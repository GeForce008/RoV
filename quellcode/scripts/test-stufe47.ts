// Stufe 47: Menü nur Info, Dienste bei NPCs/Gebäuden in der Welt.
// Ausführen: bun run test:stufe47 (in quellcode/)
import { readFileSync } from "node:fs";
import {
  COMPANION_NPC_IDS, SERVICE_NPCS, STALL_NPC_IDS, STATION_MASTERS,
  WORLD_SCALE, nearestServiceNpc, nearestStationFor, serviceNpc,
  stationBonusAt,
} from "../src/game/state";

let failures = 0;
function check(name: string, ok: boolean) {
  console.log(`${ok ? "✓" : "✗ FEHLER"} ${name}`);
  if (!ok) failures++;
}

// Dienst-NPCs existieren (Stall/Jäger/Barbier/Makler/Lager/Markt)
for (const id of ["stall-grauwacht", "jaeger-grauwacht", "barbier-grauwacht",
  "makler-grauwacht", "lager-grauwacht", "markt-bero"]) {
  check(`Dienst-NPC ${id}`, !!serviceNpc(id));
}
check("31 Dienst-NPCs (27 bis Stufe 60 + 4 Lager Kristalldorf/Silberhain/Silberdorf/Sternenau Stufe 61)", SERVICE_NPCS.length === 31);

// Koordinaten in der 1326-m-Welt (roh × WORLD_SCALE): Wer bei Frieda
// steht (skalierte Position), ist in Kauf-/Rennen-Reichweite (22 m),
// wer am Marktplatz steht, ist es nicht.
const frieda = serviceNpc("stall-grauwacht")!;
check("Frieda skaliert (40/117 roh)",
  frieda.x === 40 * WORLD_SCALE && frieda.z === 117 * WORLD_SCALE);
const beiFrieda = nearestServiceNpc(STALL_NPC_IDS, { x: frieda.x, z: frieda.z });
check("Beim Stall: Rennen/Kauf erlaubt (dist < 22)",
  !!beiFrieda && beiFrieda.dist < 22 && beiFrieda.npc.id === "stall-grauwacht");
const amMarkt = nearestServiceNpc(STALL_NPC_IDS, { x: 0, z: 72 * WORLD_SCALE });
check("Am Marktplatz: Stall zu weit (Menü nur Info)",
  !!amMarkt && amMarkt.dist > 22);
const wulfhart = serviceNpc("jaeger-grauwacht")!;
const beiJaeger = nearestServiceNpc(COMPANION_NPC_IDS, { x: wulfhart.x, z: wulfhart.z });
check("Beim Jäger: Begleiter adoptieren erlaubt",
  !!beiJaeger && beiJaeger.dist < 22 && beiJaeger.npc.id === "jaeger-grauwacht");

// Craften nur an der passenden Station beim Meister
check("Meister: Holz → Sägewerk", (STATION_MASTERS["Sägewerk"] ?? "").includes("Sägemeister"));
check("Meister: Edelsteine → Juwelierin", (STATION_MASTERS["Juwelierbank"] ?? "").includes("Juwelierin"));
const saege = nearestStationFor(0, 72 * WORLD_SCALE, "Sägewerk");
check("Nächste Sägewerk-Station gefunden", !!saege && saege.station.name === "Sägewerk");
check("Fern der Station kein Craft-Bonus",
  stationBonusAt(0, 0, "Sägewerk").bonus === 0);

// Quellcode-Marker: kein Kauf-Cap, Reset, Nähe-Gruß, Menü ohne Makler/Barbier
const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
const engine = readFileSync(new URL("../src/game/engine.ts", import.meta.url), "utf8");
check("NPC-Händler ohne Kauf-Cap (×50)", app.includes("ohne Kauf-Cap") && app.includes("×50"));
check("Kein Basar-Tagesvorrat mehr im Kauf", !app.includes("bazaarBought.counts[key]"));
check("Charakter zurücksetzen im Menü", app.includes("Charakter zurücksetzen (10 m)"));
check("Reset-Logik in Engine", engine.includes("resetCharacter()"));
check("Rennen-Spawn-Garantie", engine.includes("Spawn-Garantie"));
check("NPC-Gruß nur beim Näherkommen (2 Min. Pause)",
  engine.includes("greetNear") && engine.includes("< 120"));
check("NPC-Schilder bis 85 m", engine.includes("68, 85"));
check("Makler/Barbier nicht im Menü (nur Info-Panel)",
  !app.includes('{ id: "makler", label:') && !app.includes('{ id: "barbier", label:'));
check("spawnNpcs genau einmal (46.1)", (engine.match(/this\.spawnNpcs\(\);/g) ?? []).length === 1);
check("Editor-Löschungen erhalten (46.1)", engine.includes("Editor-Löschungen angewendet"));

if (failures > 0) {
  console.error(`\n✗ ${failures} Stufe-47-Check(s) fehlgeschlagen`);
  process.exit(1);
}
console.log("\n✓ Stufe-47-Tests bestanden");
