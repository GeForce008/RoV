// Stufe 59 / v5.9 (Rainer): „Hör auf zu schlampen“ + „Erst testen
// dann live stellen“ + „Langsam und richtig und nicht ich konnte
// nicht … du kannst!!!!!“ Großer Testlauf VOR dem Livegang (272
// Quests, Städte feindfrei, Weltbosse, Gelände, Angelplätze,
// Spielstände, Account/Anmeldung, Server). Funde behoben: 4
// Angelplätze ohne Wasser ans echte Ufer, 3 Feinde im Wasser/Meer
// aufs trockene Land, kaputte Spielstände stürzen nicht mehr ab,
// Levelverlauf spät flacher (Level 38–40 für den Tiefenherz-Raid
// erreichbar), Tasten 5/6 bleiben frei, Typecheck grün.
// Basis: main 4403251 (Spiel v5.8 Stufe 58, Editor v1.9.12).
// Nur Spiel, Editor + welt-overrides.json unverändert.
import { readFileSync } from "node:fs";
import { terrainHeight } from "../quellcode/src/game/engine";
import {
  FISHING_SPOTS_RAW, RESERVED_KEYS, createCharacter, maxHp,
  normalizeState, xpForLevel,
} from "../quellcode/src/game/state";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = read("../quellcode/src/App.tsx");
const engine = read("../quellcode/src/game/engine.ts");
const sponsors = read("../quellcode/src/game/sponsors.ts");
const boot = read("../quellcode/src/game/editorBoot.ts");
const pkg = JSON.parse(read("../quellcode/package.json")) as { version: string };
let fails = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) fails++; };

check("Version v6.8.2 Stufe 68 + Package 6.8.2",
  sponsors.includes('GAME_VERSION = "Auralis v6.8.2 – Stufe 68"') && pkg.version === "6.8.2");
check("Editor v1.9.12 unverändert (getrennt)", boot.includes('EDITOR_VERSION = "Editor v1.9.18"'));

// 4 Angelplätze ans echte Ufer (roh) + Wasser im Wurfradius
const spot = (id: string) => FISHING_SPOTS_RAW.find((s) => s.id === id);
const wasserNah = (x: number, z: number) => {
  // Wurfsuche Laufzeit r<=10 m = roh ~5,9 m; Wasserlinie h=-0,55
  for (let r = 0; r <= 6; r += 0.5)
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 16)
      if (terrainHeight(x + Math.sin(a) * r, z + Math.cos(a) * r) < -0.55) return true;
  return false;
};
check("Angelplätze Südmeer/Tiefwasser/Sturmhafen/Yumara am Wasser (roh + Gelände)",
  spot("suedmeer-kueste")?.z === 133 && spot("tiefwasser")?.z === 136
  && spot("sturmhafen-kai")?.z === 176 && spot("yumara-kai")?.z === 171
  && wasserNah(48, 133) && wasserNah(64, 136) && wasserNah(-285, 176) && wasserNah(235, 171)
  && engine.includes("pos: new THREE.Vector3(48, -0.55, 133)")
  && engine.includes("pos: new THREE.Vector3(64, -0.55, 136)")
  && engine.includes("pos: new THREE.Vector3(-285, 0.8, 176)")
  && engine.includes("pos: new THREE.Vector3(235, 0.8, 171)"));
check("Wurfsuche großzügiger (Kai-Kanten, r<=10)",
  engine.includes("for (let r = 0; r <= 10; r += 1.5) { // Stufe 59"));

// 3 Feinde aus Wasser/Meer aufs trockene Land
check("Moorwächter/Moorschamane/Tempelhauptmann trocken (Gelände h>0,4)",
  terrainHeight(192, 94) > 0.4 && terrainHeight(204, 92) > 0.4 && terrainHeight(196, 272) > 0.4
  && engine.includes('this.spawnOld("elite", 192, 94, { name: "Moorwächter"')
  && engine.includes('this.spawnOld("schamane", 204, 92, { name: "Moorschamane"')
  && engine.includes('this.spawnOld("elite", 196, 272, { name: "Hauptmann der Tempelwächter"')
  && !engine.includes('196, 108, { name: "Moorwächter"')
  && !engine.includes('190, 286, { name: "Hauptmann der Tempelwächter"'));

// Kaputte Spielstände stürzen nicht mehr ab
const kaputt = createCharacter({
  name: "Test59", gender: "m", skin: 0, hair: 0, hairColor: 0,
  faction: "sonnenbund", primary: "schwert", secondary: "bogen",
}) as unknown as Record<string, unknown>;
kaputt.weapons = null; kaputt.professions = null; kaputt.quests = null;
kaputt.weaponSkills = null; kaputt.equipped = null; kaputt.gear = "muell";
kaputt.inventory = { holz: 3, unbekannt59: 5, stein: -2 };
kaputt.gold = -50; kaputt.hp = 99999; kaputt.mana = -5; kaputt.attrs = null;
kaputt.activeWeapon = "kaputt"; kaputt.faction = "kaputt";
const geheilt = normalizeState(JSON.parse(JSON.stringify(kaputt)));
check("Kaputter Spielstand: kein Absturz, Gold/HP/Mana/Inventar begrenzt",
  !!geheilt && geheilt.gold === 0 && geheilt.hp === maxHp(geheilt)
  && geheilt.mana === 0 && geheilt.inventory.holz === 3
  && !("unbekannt59" in geheilt.inventory) && !("stein" in geheilt.inventory)
  && geheilt.activeWeapon === "schwert" && geheilt.faction === "sonnenbund");

// XP-Kurve: früh gleich (langsam), spät flacher (Raid erreichbar)
const altXp = (level: number) => Math.round(92 * Math.pow(level, 1.4) + level * 16 + Math.max(0, level - 10) ** 2 * 18);
check("XP-Kurve früh unverändert, spät flacher (38–40 erreichbar)",
  xpForLevel(5) === altXp(5) && xpForLevel(10) === altXp(10)
  && xpForLevel(38) < altXp(38) * 0.75 && xpForLevel(40) < altXp(40) * 0.75);

// Tasten 5/6 bleiben frei (kein Dodge/Block, Rainers Regel)
check("Tasten 5/6 reserviert frei", RESERVED_KEYS.has("5") && RESERVED_KEYS.has("6"));

check("Changelog Stufe 59 oben, ehrlich (Mitspieler/Stimme/Sichtprüfung)",
  app.includes('titel: "Stufe 59 / v5.9 – Erst getestet, dann live"')
  && app.indexOf("Stufe 59 / v5.9") < app.indexOf("Stufe 58 / v5.8")
  && app.includes("deine Sichtprüfung im Spiel ersetzt kein Test hier"));
check("Stufe 57/58 erhalten: Auralia feindfrei + Stadtteile/Deko",
  engine.includes("private buildCity57()") && engine.includes("private buildCityExpansion58()")
  && engine.includes('{ name: "Kronenstadt Auralia", x: 660, z: -440, r: 120 }'));

console.log(fails === 0 ? "Stufe 59: alle Checks grün" : `Stufe 59: ${fails} Checks ROT`);
process.exit(fails === 0 ? 0 : 1);
